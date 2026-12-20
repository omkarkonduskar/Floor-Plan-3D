import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { PlanPoint } from "../domain/geometry/coordinates";
import type { Room } from "../domain/geometry/rooms";
import {
  catalog,
  categories,
  defaultFinish,
  furnishingSchema,
  finishSchema,
  materialKinds,
  placementWarnings,
} from "../domain/project/interior";
import type { Finish, Furnishing, Lighting } from "../domain/project/interior";
import type { Floor, WallSegment } from "../domain/project/walls";
import { decodeReference } from "./architectural/referenceFiles";

export const FURNITURE_DRAG = "application/x-floor-plan-furniture";
const DRAG_PREFIX = "floor-plan-furniture:";

function useAssetPreference(name: string) {
  const key = `floor-plan-3d-${import.meta.env.MODE}-${name}`;
  const [items, setItems] = useState<string[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(value)
        ? value.filter(
            (id): id is string =>
              typeof id === "string" && Object.hasOwn(catalog, id),
          )
        : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      /* Preferences stay available for this session. */
    }
  }, [key, items]);
  return [items, setItems] as const;
}

type Commit = (update: (floor: Floor) => Floor) => boolean;
type Report = (message: string, error?: string) => void;

export function useInterior(
  floor: Floor,
  segments: WallSegment[],
  session: number,
  commit: Commit,
  report: Report,
  snap: number,
  disabled: boolean,
) {
  const [selection, setSelection] = useState<{ id: string; session: number }>();
  const [placement, setPlacement] = useState<{ id: string; session: number }>();
  const [wallSnap, setWallSnap] = useState(false);
  const dragged = useRef<string | null>(null);
  const selected = floor.furniture.find(
    (item) => selection?.session === session && selection.id === item.id,
  );
  const pending = placement?.session === session ? placement.id : undefined;
  function select(id: string) {
    setSelection({ id, session });
    setPlacement(undefined);
  }
  function save(input: Furnishing) {
    if (disabled) return;
    const parsed = furnishingSchema.safeParse(input);
    if (!parsed.success) {
      report("", "Check the furniture dimensions, position and finish.");
      return;
    }
    if (
      commit((level) => {
        const exists = level.furniture.some((item) => item.id === input.id);
        if (!exists && level.furniture.length >= 300)
          throw Error("The floor already has 300 furniture pieces.");
        return {
          ...level,
          furniture: exists
            ? level.furniture.map((item) =>
                item.id === input.id ? parsed.data : item,
              )
            : [...level.furniture, parsed.data],
        };
      })
    )
      select(input.id);
  }
  function place(id: string, point: PlanPoint) {
    if (!Object.hasOwn(catalog, id) || disabled) return;
    const asset = catalog[id]!;
    const item: Furnishing = {
      id: crypto.randomUUID(),
      asset: id,
      x: point.x,
      y: point.y,
      angle: 0,
      width: asset.width,
      depth: asset.depth,
      height: asset.height,
      elevation:
        asset.surface === "ceiling"
          ? Math.max(0, floor.defaultWallHeightMm - asset.height)
          : asset.surface === "wall"
            ? 850
            : 0,
      finish: defaultFinish(),
    };
    if (snap) {
      item.x = Math.round(item.x / snap) * snap;
      item.y = Math.round(item.y / snap) * snap;
    }
    if (wallSnap) {
      let nearest = 450;
      for (const { start, end, wall } of segments) {
        const dx = end.x - start.x,
          dy = end.y - start.y,
          len = Math.hypot(dx, dy);
        if (!len) continue;
        const along = Math.max(
          0,
          Math.min(
            len,
            ((point.x - start.x) * dx + (point.y - start.y) * dy) / len,
          ),
        );
        const x = start.x + (dx * along) / len,
          y = start.y + (dy * along) / len;
        const distance = Math.hypot(point.x - x, point.y - y);
        if (distance >= nearest) continue;
        nearest = distance;
        const side = (point.x - x) * -dy + (point.y - y) * dx < 0 ? -1 : 1;
        const offset = (wall.thicknessMm + asset.depth) / 2 + 1;
        item.x = x - (dy / len) * offset * side;
        item.y = y + (dx / len) * offset * side;
        item.angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      }
    }
    save(item);
  }
  function remove() {
    if (
      selected &&
      !disabled &&
      commit((level) => ({
        ...level,
        furniture: level.furniture.filter((item) => item.id !== selected.id),
      }))
    )
      setSelection(undefined);
  }
  return {
    selected,
    pending,
    wallSnap,
    setWallSnap,
    select,
    save,
    place,
    remove,
    beginDrag(data: DataTransfer, id: string) {
      dragged.current = id;
      data.setData(FURNITURE_DRAG, id);
      data.setData("text/plain", DRAG_PREFIX + id);
      data.effectAllowed = "copy";
    },
    endDrag() {
      dragged.current = null;
    },
    acceptsDrag(data: DataTransfer) {
      return !!dragged.current || data.types.includes(FURNITURE_DRAG);
    },
    dragAsset(data: DataTransfer) {
      const text = data.getData("text/plain");
      return (
        data.getData(FURNITURE_DRAG) ||
        dragged.current ||
        (text.startsWith(DRAG_PREFIX) ? text.slice(DRAG_PREFIX.length) : "")
      );
    },
    move(item: Furnishing, point: PlanPoint) {
      const x = snap ? Math.round(point.x / snap) * snap : point.x;
      const y = snap ? Math.round(point.y / snap) * snap : point.y;
      if (x !== item.x || y !== item.y) save({ ...item, x, y });
    },
    arm(id: string) {
      setPlacement({ id, session });
      report("Click a canvas to place the item, or drag it from the library.");
    },
    cancel() {
      setPlacement(undefined);
      setSelection(undefined);
    },
  };
}

function FinishFields({
  value,
  onChange,
}: {
  value: Finish;
  onChange: (value: Finish) => void;
}) {
  const [issue, setIssue] = useState("");
  return (
    <>
      <label>
        Material
        <select
          aria-label="Material"
          value={value.kind}
          onChange={(event) =>
            onChange(defaultFinish(event.currentTarget.value as Finish["kind"]))
          }
        >
          {materialKinds.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Base colour
        <input
          type="color"
          value={value.color}
          onChange={(event) =>
            onChange({ ...value, color: event.currentTarget.value })
          }
        />
      </label>
      {(
        [
          ["roughness", "Roughness", 0, 1],
          ["metalness", "Metalness", 0, 1],
          ["opacity", "Opacity", 0.1, 1],
          ["repeat", "Texture repetition", 0.1, 32],
          ["rotation", "Texture rotation (°)", -360, 360],
        ] as const
      ).map(([key, label, min, max]) => (
        <label key={key}>
          {label}
          <input
            type="number"
            min={min}
            max={max}
            step="any"
            value={value[key]}
            onChange={(event) => {
              const valueAsNumber = event.currentTarget.valueAsNumber;
              if (Number.isFinite(valueAsNumber))
                onChange({ ...value, [key]: valueAsNumber });
            }}
            required
          />
        </label>
      ))}
      <label>
        Local texture
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={async (event) => {
            const input = event.currentTarget,
              file = input.files?.[0];
            if (!file) return;
            input.value = "";
            setIssue("");
            try {
              const { url } = await decodeReference(file);
              onChange({ ...value, image: url });
            } catch (error) {
              setIssue(
                error instanceof Error
                  ? error.message
                  : "Could not load the texture.",
              );
            }
          }}
        />
      </label>
      {value.image && (
        <button
          type="button"
          onClick={() => {
            const next = { ...value };
            delete next.image;
            onChange(next);
          }}
        >
          Remove local texture
        </button>
      )}
      {issue && <p role="alert">{issue}</p>}
    </>
  );
}

function FurnitureForm({
  item,
  unit,
  factor,
  save,
  remove,
  warnings,
  others,
}: {
  item: Furnishing;
  unit: string;
  factor: number;
  save: (item: Furnishing) => void;
  remove: () => void;
  warnings: string[];
  others: Furnishing[];
}) {
  const [finish, setFinish] = useState(item.finish);
  const [alignment, setAlignment] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key: string) => Number(data.get(key)) * factor;
    save({
      ...item,
      x: read("x"),
      y: read("y"),
      width: read("width"),
      depth: read("depth"),
      height: read("height"),
      elevation: read("elevation"),
      angle: Number(data.get("angle")),
      finish,
    });
  }
  return (
    <form onSubmit={submit} className="interior-form">
      <h4>{catalog[item.asset]?.name}</h4>
      {(
        [
          ["x", "Position X"],
          ["y", "Position Y"],
          ["width", "Furniture width"],
          ["depth", "Furniture depth"],
          ["height", "Furniture height"],
          ["elevation", "Furniture elevation"],
        ] as const
      ).map(([key, label]) => (
        <label key={key}>
          {label} ({unit})
          <input
            name={key}
            type="number"
            step="any"
            min={
              ["width", "depth", "height"].includes(key)
                ? 1 / factor
                : undefined
            }
            defaultValue={Number((item[key] / factor).toFixed(6))}
            required
          />
        </label>
      ))}
      <label>
        Furniture rotation (°)
        <input
          name="angle"
          type="number"
          step="any"
          min="-360"
          max="360"
          defaultValue={item.angle}
          required
        />
      </label>
      <FinishFields value={finish} onChange={setFinish} />
      {warnings.length > 0 && (
        <ul className="placement-warnings" aria-label="Placement warnings">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
      <button type="submit">Apply furniture changes</button>
      {others.length > 0 && (
        <>
          <label>
            Align with
            <select
              value={alignment}
              onChange={(event) => setAlignment(event.currentTarget.value)}
            >
              <option value="">Choose furniture</option>
              {others.map((other, index) => (
                <option key={other.id} value={other.id}>
                  {catalog[other.asset]?.name} · {index + 1}
                </option>
              ))}
            </select>
          </label>
          {(["x", "y"] as const).map((axis) => (
            <button
              type="button"
              key={axis}
              disabled={!alignment}
              onClick={() => {
                const anchor = others.find((other) => other.id === alignment);
                if (anchor) save({ ...item, [axis]: anchor[axis] });
              }}
            >
              Align {axis.toUpperCase()}
            </button>
          ))}
        </>
      )}
      <button
        type="button"
        onClick={() =>
          save({
            ...item,
            id: crypto.randomUUID(),
            x: item.x + item.width + 100,
          })
        }
      >
        Duplicate furniture
      </button>
      <button type="button" onClick={remove}>
        Delete furniture
      </button>
    </form>
  );
}

function SurfaceForm({
  target,
  initial,
  apply,
}: {
  target: string;
  initial: Finish;
  apply: (target: string, value: Finish) => void;
}) {
  const [finish, setFinish] = useState(initial);
  return (
    <form
      className="interior-form"
      onSubmit={(event) => {
        event.preventDefault();
        apply(target, finish);
      }}
    >
      <FinishFields value={finish} onChange={setFinish} />
      <button type="submit">Apply surface material</button>
    </form>
  );
}

export function FurnitureLibrary({
  controls,
  disabled,
}: {
  controls: ReturnType<typeof useInterior>;
  disabled: boolean;
}) {
  const [filter, setFilter] = useState("All categories");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useAssetPreference("favourites");
  const [recent, setRecent] = useAssetPreference("recent-furniture");
  const assets = Object.values(catalog).filter(
    (item) =>
      (filter === "All categories" ||
        (filter === "Favourites" && favorites.includes(item.id)) ||
        (filter === "Recently used" && recent.includes(item.id)) ||
        item.category === filter) &&
      item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function remember(id: string) {
    setRecent((items) =>
      [id, ...items.filter((item) => item !== id)].slice(0, 12),
    );
  }
  return (
    <section
      id="furniture-library"
      tabIndex={-1}
      aria-label="Furniture library"
    >
      <h3>Furniture library</h3>
      <fieldset disabled={disabled}>
        <label>
          Search furniture
          <input
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
        <label>
          Furniture category
          <select
            value={filter}
            onChange={(event) => setFilter(event.currentTarget.value)}
          >
            {[
              "All categories",
              ...categories,
              "Favourites",
              "Recently used",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={controls.wallSnap}
            onChange={(event) =>
              controls.setWallSnap(event.currentTarget.checked)
            }
          />{" "}
          Snap furniture to walls
        </label>
        <div className="asset-list">
          {assets.map((asset) => (
            <div className="asset-row" key={asset.id}>
              <button
                type="button"
                draggable
                onDragStart={(event) =>
                  controls.beginDrag(event.dataTransfer, asset.id)
                }
                onDragEnd={() => {
                  controls.endDrag();
                  remember(asset.id);
                }}
                onClick={() => {
                  controls.arm(asset.id);
                  remember(asset.id);
                }}
                aria-pressed={controls.pending === asset.id}
              >
                <svg
                  width="36"
                  height="24"
                  viewBox="-0.56 -0.56 1.12 1.12"
                  aria-hidden="true"
                >
                  {asset.parts.map(([x, , z, w, , d], i) => (
                    <rect
                      key={i}
                      x={x - w / 2}
                      y={z - d / 2}
                      width={w}
                      height={d}
                      fill="#d5bf9c"
                      stroke="#66533e"
                      strokeWidth=".025"
                    />
                  ))}
                </svg>
                {asset.name}
              </button>
              <button
                type="button"
                aria-label={`Favourite ${asset.name}`}
                aria-pressed={favorites.includes(asset.id)}
                onClick={() =>
                  setFavorites((items) =>
                    items.includes(asset.id)
                      ? items.filter((id) => id !== asset.id)
                      : [...items, asset.id],
                  )
                }
              >
                ☆
              </button>
            </div>
          ))}
          {!assets.length && <p>No matching furniture.</p>}
        </div>
      </fieldset>
    </section>
  );
}

export function InteriorPanels({
  floor,
  rooms,
  segments,
  controls,
  commit,
  report,
  unit,
  factor,
  disabled,
}: {
  floor: Floor;
  rooms: Room[];
  segments: WallSegment[];
  controls: ReturnType<typeof useInterior>;
  commit: Commit;
  report: Report;
  unit: string;
  factor: number;
  disabled: boolean;
}) {
  const [target, setTarget] = useState("walls");
  const [warnings, setWarnings] = useState(true);
  const options = [
    ["walls", "All walls"],
    ...segments.flatMap(({ wall }, index) => [
      ["wall/" + wall.id, `Wall ${index + 1}`],
      ["wall/" + wall.id + "/left", `Wall ${index + 1} left face`],
      ["wall/" + wall.id + "/right", `Wall ${index + 1} right face`],
    ]),
    ...rooms.flatMap(({ key }, index) => [
      ["floor/" + key, `Room ${index + 1} floor`],
      ["ceiling/" + key, `Room ${index + 1} ceiling`],
    ]),
  ];
  const activeTarget = options.some(([key]) => key === target)
    ? target
    : "walls";
  const finish = floor.finishes.find(
    (item) => item.target === activeTarget,
  )?.finish;
  function apply(target: string, value: Finish) {
    if (!finishSchema.safeParse(value).success) {
      report("", "Check material values.");
      return;
    }
    if (
      commit((level) => {
        const remaining = level.finishes.filter(
          (item) => item.target !== target,
        );
        if (remaining.length >= 300)
          throw Error("The floor already has 300 surface finishes.");
        return {
          ...level,
          finishes: [...remaining, { target, finish: value }],
        };
      })
    )
      report("Surface material applied.");
  }
  function lighting(values: Lighting) {
    commit((level) => ({ ...level, lighting: values }));
  }
  return (
    <>
      <section aria-label="Placed furniture">
        <h3>Placed furniture</h3>
        <fieldset disabled={disabled}>
          <label>
            <input
              type="checkbox"
              checked={warnings}
              onChange={(event) => setWarnings(event.currentTarget.checked)}
            />{" "}
            Placement warnings
          </label>
          {floor.furniture.map((item, index) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={controls.selected?.id === item.id}
              onClick={() => controls.select(item.id)}
            >
              {catalog[item.asset]?.name} {index + 1}
            </button>
          ))}
          {controls.selected && (
            <FurnitureForm
              key={JSON.stringify(controls.selected)}
              item={controls.selected}
              save={controls.save}
              remove={controls.remove}
              unit={unit}
              factor={factor}
              others={floor.furniture.filter(
                (item) => item.id !== controls.selected?.id,
              )}
              warnings={
                warnings
                  ? placementWarnings(
                      controls.selected,
                      floor.furniture,
                      segments,
                      rooms,
                      floor.openings,
                    )
                  : []
              }
            />
          )}
        </fieldset>
      </section>
      <section aria-label="Materials and lighting">
        <h3>Materials and lighting</h3>
        <fieldset disabled={disabled}>
          <label>
            Surface
            <select
              value={activeTarget}
              onChange={(event) => setTarget(event.currentTarget.value)}
            >
              {options.map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <SurfaceForm
            key={activeTarget + JSON.stringify(finish)}
            target={activeTarget}
            initial={finish ?? defaultFinish("Paint")}
            apply={apply}
          />
          <label>
            Lighting preset
            <select
              value={floor.lighting.preset}
              onChange={(event) =>
                lighting({
                  ...floor.lighting,
                  preset: event.currentTarget.value as Lighting["preset"],
                })
              }
            >
              <option value="daylight">Daylight</option>
              <option value="warm">Warm evening</option>
              <option value="overcast">Overcast</option>
            </select>
          </label>
          <label>
            Scene brightness
            <input
              type="range"
              min=".1"
              max="3"
              step=".1"
              value={floor.lighting.brightness}
              onChange={(event) =>
                lighting({
                  ...floor.lighting,
                  brightness: Number(event.currentTarget.value),
                })
              }
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={floor.lighting.lamps}
              onChange={(event) =>
                lighting({
                  ...floor.lighting,
                  lamps: event.currentTarget.checked,
                })
              }
            />{" "}
            Furniture lights
          </label>
        </fieldset>
      </section>
    </>
  );
}
