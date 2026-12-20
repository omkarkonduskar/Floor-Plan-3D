import { useEffect, useMemo, useRef, useState } from "react";
import type { Floor, WallSegment } from "../../domain/project/walls";
import type { Room } from "../../domain/geometry/rooms";
import { previewSurfaces, previewWalls } from "../../domain/geometry/preview";
import type { CameraAction, createPreview, Cutaway } from "./scene";

const cameraButtons: [CameraAction, string][] = [
  ["fit", "Fit building"],
  ["top", "Top view"],
  ["left", "Orbit left"],
  ["right", "Orbit right"],
  ["in", "Zoom 3D in"],
  ["out", "Zoom 3D out"],
];

export function Preview({
  floor,
  segments,
  rooms,
}: {
  floor: Floor;
  segments: WallSegment[];
  rooms: Room[];
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [runtime, setRuntime] = useState<ReturnType<typeof createPreview>>();
  const [failure, setFailure] = useState("");
  const [contextLost, setContextLost] = useState(false);
  const [cutaway, setCutaway] = useState<Cutaway>("roof-off");
  const {
    defaultWallHeightMm,
    elevationMm,
    openings,
    roomStyles,
    slabThicknessMm,
  } = floor;
  const solids = useMemo(
    () =>
      previewWalls({ defaultWallHeightMm, elevationMm, openings }, segments),
    [defaultWallHeightMm, elevationMm, openings, segments],
  );
  const surfaces = useMemo(
    () =>
      previewSurfaces(
        { defaultWallHeightMm, elevationMm, roomStyles, slabThicknessMm },
        rooms,
      ),
    [defaultWallHeightMm, elevationMm, roomStyles, slabThicknessMm, rooms],
  );

  useEffect(() => {
    let disposed = false;
    let preview: ReturnType<typeof createPreview> | undefined;
    const element = canvas.current;
    if (!element) return;
    const lost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const restored = () => setContextLost(false);
    element.addEventListener("webglcontextlost", lost);
    element.addEventListener("webglcontextrestored", restored);
    void import("./scene")
      .then(({ createPreview }) => {
        if (disposed) return;
        preview = createPreview(element);
        setRuntime(preview);
      })
      .catch(() => {
        if (!disposed)
          setFailure(
            "3D preview is unavailable. Enable WebGL 2 and reopen the preview, or continue in 2D.",
          );
      });
    return () => {
      disposed = true;
      preview?.dispose();
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", restored);
    };
  }, []);

  useEffect(() => {
    runtime?.updateGeometry(solids, surfaces, elevationMm / 1000);
  }, [runtime, solids, surfaces, elevationMm]);

  useEffect(() => runtime?.updateCutaway(cutaway), [runtime, cutaway]);

  const ready = !!runtime && !contextLost && !failure;
  return (
    <section className="preview-panel" aria-label="3D preview">
      <div
        className="tool-strip preview-tools"
        role="group"
        aria-label="3D camera controls"
      >
        {cameraButtons.map(([action, label]) => (
          <button
            key={action}
            type="button"
            disabled={!ready}
            onClick={() => runtime?.moveCamera(action)}
          >
            {label}
          </button>
        ))}
        <label>
          Cutaway
          <select
            disabled={!ready}
            value={cutaway}
            onChange={(event) =>
              setCutaway(event.currentTarget.value as Cutaway)
            }
          >
            <option value="roof-off">Roof off</option>
            <option value="low-walls">Low walls</option>
            <option value="full">Full building</option>
          </select>
        </label>
      </div>
      <div className="canvas-frame preview-frame">
        <canvas
          ref={canvas}
          className="preview-canvas"
          aria-label="3D floor plan canvas"
          role="img"
          tabIndex={ready ? 0 : -1}
        />
        {!ready && (
          <p
            className="preview-message"
            role={failure || contextLost ? "alert" : "status"}
          >
            {failure ||
              (contextLost
                ? "3D graphics context interrupted. Reopen the preview if it does not recover."
                : "Loading 3D preview…")}
          </p>
        )}
        {ready && !solids.length && (
          <p className="preview-message">
            Draw walls in 2D to preview the building.
          </p>
        )}
      </div>
      <p className="preview-hint">
        Drag to orbit. Right-drag or use two fingers to pan. Scroll or pinch to
        zoom. {segments.length} {segments.length === 1 ? "wall" : "walls"} ·{" "}
        {rooms.length} {rooms.length === 1 ? "room" : "rooms"}
      </p>
    </section>
  );
}
