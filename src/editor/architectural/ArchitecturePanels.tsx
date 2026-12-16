import { useRef } from "react";
import type { FormEvent } from "react";
import { distance } from "../../domain/geometry/plan";
import type { Room } from "../../domain/geometry/rooms";
import type { PlanPoint } from "../../domain/geometry/coordinates";
import {
  doorTypes,
  windowTypes,
} from "../../domain/project/architecturalSchema";
import type {
  Annotation,
  Opening,
  ReferenceImage,
  RoomStyle,
} from "../../domain/project/architecturalSchema";
import type { Floor, WallSegment } from "../../domain/project/walls";
import { formatArea, roomAreaUnit } from "./ArchitecturalLayers";

type Target = "opening" | "annotation" | "reference";
interface Props {
  floor: Floor;
  rooms: Room[];
  selectedWall: WallSegment | undefined;
  factor: number;
  unit: string;
  selection: Record<Target, string | null>;
  select: (kind: Target, id: string) => void;
  createOpening: (kind: Opening["kind"]) => void;
  updateOpening: (item: Opening) => void;
  dimensionWall: () => void;
  updateAnnotation: (item: Annotation) => void;
  updateRoom: (item: RoomStyle) => void;
  updateReference: (item: ReferenceImage) => void;
  remove: (kind: Target, id: string) => void;
  upload: (file: File) => void;
  beginCalibration: () => void;
  calibration: PlanPoint[];
  applyCalibration: (actual: number) => void;
  busy: boolean;
}

const words = (value: string) => value.replaceAll("-", " ");
const number = (data: FormData, key: string) => Number(data.get(key));
const text = (data: FormData, key: string) =>
  String(data.get(key) ?? "").trim();

function submit(
  event: FormEvent<HTMLFormElement>,
  commit: (data: FormData) => void,
) {
  event.preventDefault();
  commit(new FormData(event.currentTarget));
}

function Measure({
  name,
  label,
  value,
  factor,
  unit,
  min,
}: {
  name: string;
  label: string;
  value: number;
  factor: number;
  unit: string;
  min?: number;
}) {
  return (
    <label>
      {label} ({unit})
      <input
        type="number"
        name={name}
        step="any"
        required
        defaultValue={Number((value / factor).toFixed(8))}
        min={min === undefined ? undefined : min / factor}
      />
    </label>
  );
}

function measure(data: FormData, key: string, current: number, factor: number) {
  const entered = number(data, key);
  return entered === Number((current / factor).toFixed(8))
    ? current
    : entered * factor;
}

export function ArchitecturePanels(props: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const { floor, rooms, selectedWall, factor, unit, selection, select, busy } =
    props;
  const opening = floor.openings.find((item) => item.id === selection.opening);
  const annotation = floor.annotations.find(
    (item) => item.id === selection.annotation,
  );
  const reference = floor.references.find(
    (item) => item.id === selection.reference,
  );
  const area = roomAreaUnit(unit);
  return (
    <>
      <section aria-labelledby="openings-title">
        <h3 id="openings-title">
          Doors and windows{" "}
          <span className="wall-count">{floor.openings.length}</span>
        </h3>
        <p>
          Use a placement tool and click a wall, or add to the selected wall.
        </p>
        <div className="inline-controls">
          <button
            type="button"
            disabled={!selectedWall || busy}
            onClick={() => props.createOpening("door")}
          >
            Add door to wall
          </button>
          <button
            type="button"
            disabled={!selectedWall || busy}
            onClick={() => props.createOpening("window")}
          >
            Add window to wall
          </button>
        </div>
        <ul className="wall-list">
          {floor.openings.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === opening?.id}
                onClick={() => select("opening", item.id)}
              >
                {item.kind === "door" ? "Door" : "Window"} {index + 1} ·{" "}
                {words(item.style)}
              </button>
            </li>
          ))}
        </ul>
        {opening && (
          <fieldset disabled={busy}>
            <form
              className="wall-form"
              key={JSON.stringify([opening, unit])}
              onSubmit={(event) =>
                submit(event, (data) => {
                  const dimensions = {
                    offsetMm: measure(data, "offset", opening.offsetMm, factor),
                    widthMm: measure(data, "width", opening.widthMm, factor),
                    heightMm: measure(data, "height", opening.heightMm, factor),
                    frameMm: measure(data, "frame", opening.frameMm, factor),
                    material: text(data, "material"),
                    color: text(data, "color"),
                    side:
                      number(data, "side") === 1 ? (1 as const) : (-1 as const),
                    hinge:
                      text(data, "hinge") === "left"
                        ? ("left" as const)
                        : ("right" as const),
                  };
                  props.updateOpening(
                    opening.kind === "door"
                      ? {
                          ...opening,
                          ...dimensions,
                          style: text(
                            data,
                            "style",
                          ) as (typeof doorTypes)[number],
                        }
                      : {
                          ...opening,
                          ...dimensions,
                          style: text(
                            data,
                            "style",
                          ) as (typeof windowTypes)[number],
                          sillMm: measure(data, "sill", opening.sillMm, factor),
                        },
                  );
                })
              }
            >
              <div className="dimension-fields">
                <label>
                  {opening.kind === "door" ? "Door type" : "Window type"}
                  <select name="style" defaultValue={opening.style}>
                    {(opening.kind === "door" ? doorTypes : windowTypes).map(
                      (value) => (
                        <option key={value} value={value}>
                          {words(value)}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <Measure
                  name="offset"
                  label="Centre from wall start"
                  factor={factor}
                  unit={unit}
                  value={opening.offsetMm}
                  min={0}
                />
                <Measure
                  name="width"
                  label="Opening width"
                  factor={factor}
                  unit={unit}
                  value={opening.widthMm}
                  min={0}
                />
                <Measure
                  name="height"
                  label="Opening height"
                  factor={factor}
                  unit={unit}
                  value={opening.heightMm}
                  min={0}
                />
                <Measure
                  name="frame"
                  label="Frame thickness"
                  factor={factor}
                  unit={unit}
                  value={opening.frameMm}
                  min={0}
                />
                {opening.kind === "window" && (
                  <Measure
                    name="sill"
                    label="Sill height"
                    factor={factor}
                    unit={unit}
                    value={opening.sillMm}
                    min={0}
                  />
                )}
                <label>
                  Opening direction
                  <select name="side" defaultValue={opening.side}>
                    <option value={1}>Inside / right of wall</option>
                    <option value={-1}>Outside / left of wall</option>
                  </select>
                </label>
                <label>
                  Hinge orientation
                  <select name="hinge" defaultValue={opening.hinge}>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </label>
                <label>
                  Frame material
                  <input
                    name="material"
                    defaultValue={opening.material}
                    maxLength={120}
                    required
                  />
                </label>
                <label>
                  Frame colour
                  <input
                    name="color"
                    type="color"
                    defaultValue={opening.color}
                  />
                </label>
              </div>
              <button type="submit" className="primary-control">
                Apply opening changes
              </button>
            </form>
            <div className="inline-controls">
              <button
                type="button"
                onClick={() =>
                  props.updateOpening({
                    ...opening,
                    side: opening.side === 1 ? -1 : 1,
                  })
                }
              >
                Flip opening
              </button>
              <button
                type="button"
                onClick={() =>
                  props.updateOpening({
                    ...opening,
                    hinge: opening.hinge === "left" ? "right" : "left",
                  })
                }
              >
                Mirror opening
              </button>
              <button
                type="button"
                onClick={() => props.remove("opening", opening.id)}
              >
                Delete opening
              </button>
            </div>
          </fieldset>
        )}
      </section>

      <section aria-labelledby="rooms-title">
        <h3 id="rooms-title">
          Rooms <span className="wall-count">{rooms.length}</span>
        </h3>
        {!rooms.length && (
          <p>Close a wall outline to detect a room automatically.</p>
        )}
        {rooms.map((room, index) => {
          const style = floor.roomStyles.find((item) => item.key === room.key);
          const name = style?.name ?? `Room ${index + 1}`;
          const position = style?.labelPoint ?? room.anchor;
          return (
            <details key={room.key} className="room-details">
              <summary>
                {name} · {formatArea(room.areaMm2, area.factor)} {area.unit}
              </summary>
              <p>
                Perimeter {Number((room.perimeterMm / factor).toFixed(2))}{" "}
                {unit}
              </p>
              <fieldset disabled={busy}>
                <form
                  className="wall-form"
                  key={JSON.stringify([style, unit, position])}
                  onSubmit={(event) =>
                    submit(event, (data) => {
                      const labelPoint = {
                        x: measure(data, "x", position.x, factor),
                        y: measure(data, "y", position.y, factor),
                      };
                      const next: RoomStyle = {
                        key: room.key,
                        name: text(data, "name"),
                        category: text(data, "category"),
                        color: text(data, "color"),
                        floorMaterial: text(data, "floor"),
                        ceilingMaterial: text(data, "ceiling"),
                        ceilingHeightMm: measure(
                          data,
                          "height",
                          style?.ceilingHeightMm ?? floor.defaultWallHeightMm,
                          factor,
                        ),
                        ...(data.has("custom") ? { labelPoint } : {}),
                      };
                      props.updateRoom(next);
                    })
                  }
                >
                  <div className="dimension-fields">
                    <label>
                      Room name
                      <input
                        name="name"
                        defaultValue={name}
                        required
                        maxLength={120}
                      />
                    </label>
                    <label>
                      Category
                      <input
                        name="category"
                        defaultValue={style?.category ?? "General"}
                        required
                        maxLength={120}
                      />
                    </label>
                    <label>
                      Floor material
                      <input
                        name="floor"
                        defaultValue={style?.floorMaterial ?? "Default"}
                        required
                        maxLength={120}
                      />
                    </label>
                    <label>
                      Ceiling material
                      <input
                        name="ceiling"
                        defaultValue={style?.ceilingMaterial ?? "Default"}
                        required
                        maxLength={120}
                      />
                    </label>
                    <Measure
                      name="height"
                      label="Ceiling height"
                      factor={factor}
                      unit={unit}
                      value={
                        style?.ceilingHeightMm ?? floor.defaultWallHeightMm
                      }
                      min={0}
                    />
                    <label>
                      Room colour
                      <input
                        name="color"
                        defaultValue={style?.color ?? "#86c8b3"}
                        type="color"
                      />
                    </label>
                    <Measure
                      name="x"
                      label="Label X"
                      factor={factor}
                      unit={unit}
                      value={position.x}
                    />
                    <Measure
                      name="y"
                      label="Label Y"
                      factor={factor}
                      unit={unit}
                      value={position.y}
                    />
                  </div>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="custom"
                      defaultChecked={!!style?.labelPoint}
                    />
                    Use custom label position
                  </label>
                  <button type="submit" className="primary-control">
                    Apply room changes
                  </button>
                </form>
              </fieldset>
            </details>
          );
        })}
      </section>

      <section aria-labelledby="annotations-title">
        <h3 id="annotations-title">
          Dimensions and annotations{" "}
          <span className="wall-count">{floor.annotations.length}</span>
        </h3>
        <button
          type="button"
          disabled={!selectedWall || busy}
          onClick={props.dimensionWall}
        >
          Dimension selected wall
        </button>
        <ul className="wall-list">
          {floor.annotations.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={annotation?.id === item.id}
                onClick={() => select("annotation", item.id)}
              >
                {words(item.kind)} {index + 1}
              </button>
            </li>
          ))}
        </ul>
        {annotation && (
          <fieldset disabled={busy}>
            <form
              className="wall-form"
              key={JSON.stringify([annotation, unit])}
              onSubmit={(event) =>
                submit(event, (data) => {
                  const next = {
                    ...annotation,
                    visible: data.has("visible"),
                    size: number(data, "size"),
                  };
                  if ("text" in next) next.text = text(data, "text");
                  if ("offsetMm" in next) {
                    next.offsetMm = measure(
                      data,
                      "offset",
                      next.offsetMm,
                      factor,
                    );
                    next.decimals = number(data, "decimals");
                  }
                  props.updateAnnotation(next);
                })
              }
            >
              <div className="dimension-fields">
                {"text" in annotation && (
                  <label>
                    Annotation text
                    <input
                      name="text"
                      defaultValue={annotation.text}
                      required
                      maxLength={120}
                    />
                  </label>
                )}
                <label>
                  Annotation size
                  <input
                    name="size"
                    type="number"
                    min={8}
                    max={48}
                    required
                    defaultValue={annotation.size}
                  />
                </label>
                {"offsetMm" in annotation && (
                  <>
                    <Measure
                      name="offset"
                      label="Signed dimension offset"
                      factor={factor}
                      unit={unit}
                      value={annotation.offsetMm}
                    />
                    <label>
                      Decimals
                      <input
                        name="decimals"
                        type="number"
                        min={0}
                        max={4}
                        required
                        defaultValue={annotation.decimals}
                      />
                    </label>
                  </>
                )}
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="visible"
                  defaultChecked={annotation.visible}
                />
                Show annotation
              </label>
              <button type="submit" className="primary-control">
                Apply annotation changes
              </button>
            </form>
            <button
              type="button"
              onClick={() => props.remove("annotation", annotation.id)}
            >
              Delete annotation
            </button>
          </fieldset>
        )}
      </section>

      <section aria-labelledby="reference-title">
        <h3 id="reference-title">
          Reference images{" "}
          <span className="wall-count">{floor.references.length}</span>
        </h3>
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
        >
          Import reference image
        </button>
        <input
          ref={fileInput}
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Reference image file"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) props.upload(file);
          }}
        />
        <p>Upload, paste or drop a raster image to trace.</p>
        <ul className="wall-list">
          {floor.references.map((image) => (
            <li key={image.id}>
              <button
                type="button"
                aria-pressed={reference?.id === image.id}
                onClick={() => select("reference", image.id)}
              >
                {image.name}
              </button>
            </li>
          ))}
        </ul>
        {reference && (
          <>
            <fieldset disabled={busy || reference.locked}>
              <form
                className="wall-form"
                key={JSON.stringify([
                  reference.id,
                  reference.origin,
                  reference.widthMm,
                  reference.rotation,
                  reference.opacity,
                  unit,
                ])}
                onSubmit={(event) =>
                  submit(event, (data) => {
                    const widthMm = measure(
                      data,
                      "width",
                      reference.widthMm,
                      factor,
                    );
                    props.updateReference({
                      ...reference,
                      widthMm,
                      heightMm:
                        (reference.heightMm * widthMm) / reference.widthMm,
                      origin: {
                        x: measure(data, "x", reference.origin.x, factor),
                        y: measure(data, "y", reference.origin.y, factor),
                      },
                      rotation: number(data, "rotation"),
                      opacity: number(data, "opacity") / 100,
                    });
                  })
                }
              >
                <div className="dimension-fields">
                  <Measure
                    name="x"
                    label="Image X"
                    factor={factor}
                    unit={unit}
                    value={reference.origin.x}
                  />
                  <Measure
                    name="y"
                    label="Image Y"
                    factor={factor}
                    unit={unit}
                    value={reference.origin.y}
                  />
                  <Measure
                    name="width"
                    label="Image width"
                    factor={factor}
                    unit={unit}
                    value={reference.widthMm}
                    min={0}
                  />
                  <label>
                    Rotation (°)
                    <input
                      type="number"
                      name="rotation"
                      defaultValue={reference.rotation}
                      min={-360}
                      max={360}
                      step="any"
                      required
                    />
                  </label>
                  <label>
                    Opacity (%)
                    <input
                      type="number"
                      name="opacity"
                      defaultValue={Math.round(reference.opacity * 100)}
                      min={0}
                      max={100}
                      required
                    />
                  </label>
                </div>
                <button type="submit" className="primary-control">
                  Apply reference changes
                </button>
              </form>
            </fieldset>
            <div className="inline-controls">
              <button
                type="button"
                disabled={
                  busy ||
                  reference.locked ||
                  !reference.visible ||
                  !props.floor.references.length
                }
                onClick={props.beginCalibration}
              >
                Calibrate image
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  props.updateReference({
                    ...reference,
                    visible: !reference.visible,
                  })
                }
              >
                {reference.visible ? "Hide image" : "Show image"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  props.updateReference({
                    ...reference,
                    locked: !reference.locked,
                  })
                }
              >
                {reference.locked ? "Unlock image" : "Lock image"}
              </button>
              <button
                type="button"
                disabled={busy || reference.locked}
                onClick={() => props.remove("reference", reference.id)}
              >
                Delete image
              </button>
            </div>
            {props.calibration.length === 2 && (
              <form
                className="wall-form"
                onSubmit={(event) =>
                  submit(event, (data) =>
                    props.applyCalibration(number(data, "distance") * factor),
                  )
                }
              >
                <Measure
                  name="distance"
                  label="Known distance"
                  unit={unit}
                  factor={factor}
                  value={distance(
                    props.calibration[0] as PlanPoint,
                    props.calibration[1] as PlanPoint,
                  )}
                  min={0}
                />
                <button type="submit" className="primary-control">
                  Apply calibration
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </>
  );
}
