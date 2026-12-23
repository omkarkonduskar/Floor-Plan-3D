import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { PlanPoint } from "../domain/geometry/coordinates";
import { distance, isPlanPoint } from "../domain/geometry/plan";
import { displayUnitSchema } from "../domain/project/schema";
import type { ProjectDocument } from "../domain/project/schema";
import {
  addWall,
  deleteWall,
  editWall,
  joinWalls,
  splitWall,
  wallSegments,
} from "../domain/project/walls";
import type { Floor, WallSegment } from "../domain/project/walls";
import { fitCamera, initialCamera, zoomAt } from "./camera";
import { PlanCanvas } from "./PlanCanvas";
import type { Tool } from "./PlanCanvas";
import { WallControls } from "./WallControls";
import { useProject } from "./useProject";
import { ArchitecturePanels } from "./architectural/ArchitecturePanels";
import { useArchitecture } from "./architectural/useArchitecture";
import { WallOperations } from "./architectural/WallOperations";
import { Preview } from "./preview/Preview";
import { FurnitureLibrary, InteriorPanels, useInterior } from "./Interior";

const workspaceViews = [
  ["plan", "2D plan"],
  ["preview", "3D preview"],
  ["split", "Split view"],
] as const;
type WorkspaceView = (typeof workspaceViews)[number][0];

const displayUnits = {
  metric: { unit: "mm", label: "Metric (mm)", factor: 1, decimals: 2 },
  metres: { unit: "m", label: "Metres (m)", factor: 1000, decimals: 3 },
  imperial: { unit: "in", label: "Imperial (in)", factor: 25.4, decimals: 2 },
  feet: { unit: "ft", label: "Feet (ft)", factor: 304.8, decimals: 3 },
} satisfies Record<
  ProjectDocument["displayUnits"],
  { unit: string; label: string; factor: number; decimals: number }
>;

function firstFloor(project: ProjectDocument): Floor {
  const floor = project.floors[0];
  if (!floor) throw new Error("A plan needs a ground floor.");
  return floor;
}

export function Editor({ version }: { version: string }) {
  const [view, setView] = useState<WorkspaceView>("plan");
  const viewButtons = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [draft, setDraft] = useState<PlanPoint | null>(null);
  const [session, setSession] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [camera, setCamera] = useState(initialCamera);
  const [grid, setGrid] = useState(true);
  const [snap, setSnap] = useState(true);
  const [gridMm, setGridMm] = useState(500);
  const canvas = useRef<SVGSVGElement>(null);
  const upload = useRef<HTMLInputElement>(null);

  const resetView = useCallback(() => {
    setTool("select");
    setDraft(null);
    setSelected(null);
    setCamera(initialCamera);
    setSession((value) => value + 1);
  }, []);

  const model = useProject(version, resetView);
  const { project, past, future } = model.history;
  const floor = firstFloor(project);
  const { nodes, walls } = floor;
  const segments = useMemo(
    () => wallSegments({ nodes, walls }),
    [nodes, walls],
  );
  const active = segments.find((segment) => segment.wall.id === selected);
  const { factor, unit, decimals } = displayUnits[project.displayUnits];
  const formatLength = (value: number) =>
    `${Number((value / factor).toFixed(decimals))} ${unit}`;
  const disabled = model.busy !== null;

  function applyFloor(update: (floor: Floor) => Floor) {
    return model.edit((current) => {
      const [first, ...other] = current.floors;
      if (!first) return current;
      return { ...current, floors: [update(first), ...other] };
    });
  }

  const architecture = useArchitecture({
    session,
    tool,
    floor,
    segments,
    selectedWall: active,
    busy: disabled,
    version: { unit, factor },
    setTool,
    commit: applyFloor,
    prepareEdit: model.prepareEdit,
    report: model.report,
  });
  const interior = useInterior(
    floor,
    segments,
    session,
    applyFloor,
    model.report,
    snap ? gridMm : 0,
    disabled,
  );

  function chooseTool(next: Tool) {
    interior.cancel();
    setTool(next);
    setDraft(null);
    architecture.cancel();
    const hints: Partial<Record<Tool, string>> = {
      door: "Click a wall to place a door.",
      window: "Click a wall to place a window.",
      dimension: "Pick two points for a dimension.",
      "reference-line": "Pick two points for a reference line.",
      text: "Click the plan to place text.",
      title: "Click the plan to place a title.",
    };
    model.report(hints[next] ?? "");
  }

  function draw(point: PlanPoint) {
    if (disabled) return;
    if (!isPlanPoint(point)) {
      model.report("", "Wall coordinates must be within ±10,000,000 mm.");
      return;
    }
    if (!draft) {
      setDraft(point);
      setSelected(null);
      model.report("");
      return;
    }
    addExact(draft, point);
  }

  function addExact(start: PlanPoint, end: PlanPoint) {
    if (
      !applyFloor((current) =>
        addWall(
          current,
          start,
          end,
          project.buildingSettings.defaultWallThicknessMm,
        ),
      )
    )
      return;
    setDraft(end);
    setSelected(null);
    model.report("Wall added. Continue from its endpoint or finish the chain.");
  }

  function move(segment: WallSegment, start: PlanPoint, end: PlanPoint) {
    if (applyFloor((current) => editWall(current, segment, start, end)))
      model.report("Wall moved.");
  }

  function remove() {
    if (!active || !applyFloor((current) => deleteWall(current, active.wall)))
      return;
    setSelected(null);
    model.report("Wall deleted.");
  }

  function step(type: "undo" | "redo") {
    if (
      (type === "undo" && !past.length) ||
      (type === "redo" && !future.length)
    )
      return;
    setDraft(null);
    architecture.cancel();
    model.step(type);
  }

  function zoom(factor: number) {
    const rect = canvas.current?.getBoundingClientRect();
    if (rect)
      setCamera((current) =>
        zoomAt(current, { x: rect.width / 2, y: rect.height / 2 }, factor),
      );
  }

  function fit() {
    const rect = canvas.current?.getBoundingClientRect();
    if (rect)
      setCamera(
        fitCamera(
          segments.flatMap((segment) => [segment.start, segment.end]),
          rect.width,
          rect.height,
        ),
      );
  }

  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector("dialog[open]"))
        return;
      const target = event.target;
      const editing =
        target instanceof HTMLElement &&
        (target.matches("input, textarea, select") || target.isContentEditable);
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.altKey && key === "s") {
        event.preventDefault();
        void model.save();
        return;
      }
      if (editing || disabled) return;
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        (key === "z" || key === "y")
      ) {
        event.preventDefault();
        step(event.shiftKey || key === "y" ? "redo" : "undo");
      } else if (key === "escape" && draft) {
        setDraft(null);
        model.report("Wall chain finished.");
      } else if (key === "escape" && architecture.points.length) {
        architecture.cancel();
        model.report("Point selection cleared.");
      } else if (key === "escape" && interior.pending) {
        interior.cancel();
        model.report("Furniture placement cancelled.");
      } else if (key === "escape" && interior.selected) {
        interior.cancel();
      } else if (key === "delete" && interior.selected) {
        event.preventDefault();
        interior.remove();
      } else if (key === "delete" && active) {
        event.preventDefault();
        remove();
      }
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  });

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(
      new FormData(event.currentTarget).get("name") ?? "",
    ).trim();
    if (name.length === 0) {
      model.report("", "Enter a project name.");
      return;
    }
    if (
      model.edit((current) =>
        current.name === name ? current : { ...current, name },
      )
    )
      model.report("Project name set.");
  }

  const saveState =
    model.busy === "loading"
      ? "Loading local project"
      : model.busy === "saving"
        ? "Saving locally"
        : model.storageIssue
          ? "Local save unavailable"
          : model.dirty
            ? "Unsaved changes"
            : model.saved
              ? "Saved locally"
              : "Ready to edit";

  return (
    <div
      className="editor"
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) void architecture.upload(file);
      }}
      onPaste={(event) => {
        const file = Array.from(event.clipboardData.files).find((item) =>
          item.type.startsWith("image/"),
        );
        if (file) {
          event.preventDefault();
          void architecture.upload(file);
        }
      }}
    >
      <div className="project-bar">
        <div className="project-identity">
          <h2>{project.name}</h2>
          <span
            role="status"
            className={model.dirty ? "save-state dirty" : "save-state"}
          >
            {saveState}
          </span>
        </div>
        <div
          className="project-actions"
          role="group"
          aria-label="Project actions"
        >
          <button type="button" onClick={model.newProject} disabled={disabled}>
            New
          </button>
          <button
            type="button"
            onClick={() => void model.openSaved()}
            disabled={disabled || !model.stored || !!model.storageIssue}
          >
            Open saved
          </button>
          <button
            type="button"
            className="primary-control"
            onClick={() => void model.save()}
            disabled={disabled || !!model.storageIssue}
          >
            Save locally
          </button>
          <button
            type="button"
            onClick={() => upload.current?.click()}
            disabled={disabled}
          >
            Import JSON
          </button>
          <button type="button" onClick={model.exportFile} disabled={disabled}>
            Export JSON
          </button>
          <input
            hidden
            ref={upload}
            type="file"
            accept=".json,application/json"
            aria-label="Project JSON file"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void model.importFile(file);
            }}
          />
        </div>
      </div>

      <div className="editor-layout">
        <section
          className="drawing-panel"
          aria-label="Drawing tools and canvas"
        >
          <div
            className="tool-strip workspace-views"
            role="group"
            aria-label="Workspace view"
            ref={viewButtons}
          >
            {workspaceViews.map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                data-view={mode}
                aria-pressed={view === mode}
                onClick={() => setView(mode)}
              >
                {label}
              </button>
            ))}
            <a className="furniture-jump" href="#furniture-library">
              Furniture library
            </a>
          </div>
          <div
            className={view === "split" ? "workspace-views-split" : undefined}
            onKeyDown={(event) => {
              if (
                event.key !== "Tab" ||
                event.shiftKey ||
                (event.target !== canvas.current &&
                  !(event.target instanceof HTMLCanvasElement))
              )
                return;
              event.preventDefault();
              const target =
                event.target === canvas.current ? "preview" : "plan";
              setView(target);
              viewButtons.current
                ?.querySelector<HTMLButtonElement>(
                  `button[data-view="${target}"]`,
                )
                ?.focus();
            }}
          >
            <div hidden={view === "preview"} className="plan-panel">
              <div className="tool-strip">
                <div role="group" aria-label="Drawing tools">
                  <button
                    type="button"
                    aria-pressed={tool === "select"}
                    onClick={() => chooseTool("select")}
                  >
                    Select
                  </button>
                  <button
                    type="button"
                    aria-pressed={tool === "wall"}
                    onClick={() => chooseTool("wall")}
                  >
                    Draw wall
                  </button>
                  <button
                    type="button"
                    aria-pressed={tool === "pan"}
                    onClick={() => chooseTool("pan")}
                  >
                    Pan
                  </button>
                </div>
                <div role="group" aria-label="Edit history">
                  <button
                    type="button"
                    onClick={() => step("undo")}
                    disabled={disabled || !past.length}
                  >
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => step("redo")}
                    disabled={disabled || !future.length}
                  >
                    Redo
                  </button>
                </div>
              </div>

              <div
                className="tool-strip architectural-toolbar"
                role="group"
                aria-label="Architectural tools"
              >
                {(
                  [
                    ["door", "Door"],
                    ["window", "Window"],
                    ["dimension", "Dimension"],
                    ["reference-line", "Reference line"],
                    ["text", "Text"],
                    ["title", "Title"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={tool === value}
                    onClick={() => chooseTool(value)}
                    disabled={disabled}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <PlanCanvas
                canvasRef={canvas}
                camera={camera}
                setCamera={setCamera}
                segments={segments}
                tool={tool}
                grid={grid}
                snap={snap}
                gridMm={gridMm}
                draft={draft}
                selected={selected}
                formatLength={formatLength}
                pick={setSelected}
                draw={draw}
                move={move}
                architecture={architecture.layers}
                interior={interior}
              />

              <div className="view-strip">
                <div role="group" aria-label="View controls">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => zoom(1 / 1.25)}
                  >
                    −
                  </button>
                  <span aria-label="Zoom level">
                    {Math.round((100 * camera.scale) / initialCamera.scale)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => zoom(1.25)}
                  >
                    +
                  </button>
                  <button type="button" onClick={fit}>
                    Fit plan
                  </button>
                  <button
                    type="button"
                    onClick={() => setCamera(initialCamera)}
                  >
                    Reset view
                  </button>
                </div>
                <div role="group" aria-label="Grid and snapping">
                  <label>
                    <input
                      type="checkbox"
                      checked={grid}
                      onChange={(event) => setGrid(event.currentTarget.checked)}
                    />{" "}
                    Grid
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={snap}
                      onChange={(event) => setSnap(event.currentTarget.checked)}
                    />{" "}
                    Snap
                  </label>
                  <select
                    aria-label="Grid spacing"
                    value={gridMm}
                    onChange={(event) =>
                      setGridMm(Number(event.currentTarget.value))
                    }
                  >
                    {[250, 500, 1000].map((value) => (
                      <option key={value} value={value}>
                        {formatLength(value)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div
                className="view-strip architecture-visibility"
                role="group"
                aria-label="Architectural layers"
              >
                <label>
                  <input
                    type="checkbox"
                    checked={architecture.visibility.showRooms}
                    onChange={(event) =>
                      architecture.visibility.setShowRooms(
                        event.currentTarget.checked,
                      )
                    }
                  />{" "}
                  Room labels
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={architecture.visibility.showAnnotations}
                    onChange={(event) =>
                      architecture.visibility.setShowAnnotations(
                        event.currentTarget.checked,
                      )
                    }
                  />{" "}
                  Dimensions and notes
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={architecture.visibility.showReferences}
                    onChange={(event) =>
                      architecture.visibility.setShowReferences(
                        event.currentTarget.checked,
                      )
                    }
                  />{" "}
                  Reference images
                </label>
              </div>
            </div>
            {view !== "plan" && (
              <Preview
                key={session}
                floor={floor}
                segments={segments}
                rooms={architecture.layers.rooms}
                selected={interior.selected?.id}
                select={interior.select}
                pending={interior.pending}
                place={interior.place}
                drag={interior}
              />
            )}
          </div>
        </section>

        <aside className="inspector" aria-label="Editor panels">
          <FurnitureLibrary controls={interior} disabled={disabled} />
          <section aria-labelledby="wall-panel-title">
            <h3 id="wall-panel-title">
              {tool === "wall" ? "Draw wall" : "Wall properties"}
            </h3>
            {tool === "wall" ? (
              <>
                <p>
                  {draft
                    ? "Click the next point or enter a length and angle."
                    : "Click the plan to start, or enter exact dimensions."}
                </p>
                <fieldset disabled={disabled}>
                  <WallControls
                    key={`draw-${draft?.x}-${draft?.y}-${unit}`}
                    anchor={draft}
                    unit={unit}
                    factor={factor}
                    defaultHeight={floor.defaultWallHeightMm}
                    defaultThickness={
                      project.buildingSettings.defaultWallThicknessMm
                    }
                    submit={({ start, end }) => addExact(start, end)}
                  />
                </fieldset>
                {draft && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(null);
                      model.report("Wall chain finished.");
                    }}
                  >
                    Finish wall chain
                  </button>
                )}
              </>
            ) : active ? (
              <>
                <fieldset disabled={disabled}>
                  <WallControls
                    key={JSON.stringify([active, unit])}
                    segment={active}
                    anchor={null}
                    unit={unit}
                    factor={factor}
                    defaultHeight={floor.defaultWallHeightMm}
                    defaultThickness={
                      project.buildingSettings.defaultWallThicknessMm
                    }
                    submit={({ start, end, thicknessMm, heightMm }) => {
                      if (
                        applyFloor((current) =>
                          editWall(current, active, start, end, {
                            thicknessMm,
                            heightMm,
                          }),
                        )
                      )
                        model.report("Wall updated.");
                    }}
                  />
                </fieldset>
                <WallOperations
                  wall={active}
                  segments={segments}
                  unit={unit}
                  factor={factor}
                  disabled={disabled}
                  split={(offset) => {
                    if (
                      applyFloor((current) =>
                        splitWall(current, active, offset),
                      )
                    )
                      model.report("Wall split.");
                  }}
                  join={(other) => {
                    if (
                      applyFloor((current) => joinWalls(current, active, other))
                    )
                      model.report("Walls joined.");
                  }}
                />
                <button
                  type="button"
                  className="delete-control"
                  onClick={remove}
                  disabled={disabled}
                >
                  Delete wall
                </button>
              </>
            ) : (
              <p>
                Select a wall on the plan or in the list to edit its dimensions.
              </p>
            )}
          </section>
          <section aria-labelledby="walls-title">
            <h3 id="walls-title">
              Walls <span className="wall-count">{segments.length}</span>
            </h3>
            {segments.length === 0 ? (
              <p>No walls drawn.</p>
            ) : (
              <ol className="wall-list">
                {segments.map(({ wall, start, end }, index) => (
                  <li key={wall.id}>
                    <button
                      type="button"
                      aria-pressed={wall.id === selected}
                      onClick={() => {
                        chooseTool("select");
                        setSelected(wall.id);
                      }}
                    >
                      <span>Wall {index + 1}</span>
                      <span>{formatLength(distance(start, end))}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <ArchitecturePanels {...architecture.panels} />
          <section aria-labelledby="settings-title">
            <h3 id="settings-title">Project settings</h3>
            <p>{floor.name}</p>
            <fieldset disabled={disabled}>
              <form
                className="rename-form"
                key={project.name}
                onSubmit={rename}
              >
                <label>
                  Project name
                  <input
                    name="name"
                    maxLength={100}
                    required
                    defaultValue={project.name}
                  />
                </label>
                <button type="submit">Rename</button>
              </form>
              <label>
                Units
                <select
                  value={project.displayUnits}
                  onChange={(event) => {
                    const value = displayUnitSchema.safeParse(
                      event.currentTarget.value,
                    );
                    if (!value.success) return;
                    model.edit((current) => ({
                      ...current,
                      displayUnits: value.data,
                    }));
                  }}
                >
                  {displayUnitSchema.options.map((value) => (
                    <option key={value} value={value}>
                      {displayUnits[value].label}
                    </option>
                  ))}
                </select>
              </label>
            </fieldset>
          </section>
          <InteriorPanels
            floor={floor}
            rooms={architecture.layers.rooms}
            segments={segments}
            controls={interior}
            commit={applyFloor}
            report={model.report}
            unit={unit}
            factor={factor}
            disabled={disabled}
          />
        </aside>
      </div>
      <div className="editor-status">
        {architecture.roomIssue && (
          <span role="alert">
            Room calculation unavailable. {architecture.roomIssue}
          </span>
        )}
        <span>
          {floor.name} · {segments.length}{" "}
          {segments.length === 1 ? "wall" : "walls"}
        </span>
        {model.message && <span role="status">{model.message}</span>}
        {(model.error || model.storageIssue) && (
          <span role="alert">
            {model.error ||
              `Local save unavailable. ${model.storageIssue} You can still export JSON.`}
          </span>
        )}
      </div>
    </div>
  );
}
