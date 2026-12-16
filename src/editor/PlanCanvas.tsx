import { useEffect, useId, useRef, useState } from "react";
import type { PointerEvent, RefObject } from "react";
import type { PlanPoint } from "../domain/geometry/coordinates";
import { distance, samePoint, snapPoint } from "../domain/geometry/plan";
import type { SnapKind } from "../domain/geometry/plan";
import type { WallSegment } from "../domain/project/walls";
import { screenToPlan, zoomAt } from "./camera";
import type { Camera } from "./camera";

export type Tool = "select" | "wall" | "pan";

type Drag =
  | { kind: "pan"; pointer: number; screen: PlanPoint; camera: Camera }
  | {
      kind: "wall" | "start" | "end";
      pointer: number;
      screen: PlanPoint;
      segment: WallSegment;
    };

interface Props {
  canvasRef: RefObject<SVGSVGElement | null>;
  camera: Camera;
  setCamera: React.Dispatch<React.SetStateAction<Camera>>;
  segments: WallSegment[];
  tool: Tool;
  grid: boolean;
  snap: boolean;
  gridMm: number;
  draft: PlanPoint | null;
  selected: string | null;
  formatLength: (value: number) => string;
  pick: (id: string | null) => void;
  draw: (point: PlanPoint) => void;
  move: (segment: WallSegment, start: PlanPoint, end: PlanPoint) => void;
}

function localPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const rect = svg.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

export function PlanCanvas({
  canvasRef,
  camera,
  setCamera,
  segments,
  tool,
  grid,
  snap,
  gridMm,
  draft,
  selected,
  formatLength,
  pick,
  draw,
  move,
}: Props) {
  const gridId = useId();
  const drag = useRef<Drag | null>(null);
  const space = useRef(false);
  const [hover, setHover] = useState<{
    point: PlanPoint;
    kind?: SnapKind;
  } | null>(null);
  const [preview, setPreview] = useState<{
    segment: WallSegment;
    start: PlanPoint;
    end: PlanPoint;
  } | null>(null);

  useEffect(() => {
    const svg = canvasRef.current;
    if (!svg) return;
    function wheel(event: WheelEvent) {
      if (!svg || drag.current) return;
      event.preventDefault();
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
      const anchor = localPoint(svg, event.clientX, event.clientY);
      setHover(null);
      setCamera((current) =>
        zoomAt(
          current,
          anchor,
          Math.exp(-Math.max(-1000, Math.min(1000, delta)) * 0.0015),
        ),
      );
    }
    svg.addEventListener("wheel", wheel, { passive: false });
    return () => svg.removeEventListener("wheel", wheel);
  }, [canvasRef, setCamera]);

  function snapAt(point: PlanPoint, candidates = segments) {
    return snap
      ? snapPoint(point, candidates, gridMm, 10 / camera.scale)
      : { point };
  }

  function previewMove(
    active: Exclude<Drag, { kind: "pan" }>,
    screen: PlanPoint,
  ) {
    const { segment, kind } = active;
    const delta = {
      x: (screen.x - active.screen.x) / camera.scale,
      y: (screen.y - active.screen.y) / camera.scale,
    };
    const translate = (point: PlanPoint) => ({
      x: point.x + delta.x,
      y: point.y + delta.y,
    });
    const excluded = new Set(
      kind === "start"
        ? [segment.start.id]
        : kind === "end"
          ? [segment.end.id]
          : [segment.start.id, segment.end.id],
    );
    const fixed = segments.filter(
      (item) => !excluded.has(item.start.id) && !excluded.has(item.end.id),
    );
    if (kind === "end")
      return {
        start: segment.start,
        end: snapAt(translate(segment.end), fixed).point,
      };
    const start = snapAt(translate(segment.start), fixed).point;
    if (kind === "start") return { start, end: segment.end };
    return {
      start,
      end: {
        x: segment.end.x + start.x - segment.start.x,
        y: segment.end.y + start.y - segment.start.y,
      },
    };
  }

  function down(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || (event.button !== 0 && event.button !== 1)) return;
    const svg = event.currentTarget;
    const screen = localPoint(svg, event.clientX, event.clientY);
    svg.focus();
    if (tool === "pan" || event.button === 1 || space.current) {
      event.preventDefault();
      drag.current = { kind: "pan", pointer: event.pointerId, screen, camera };
    } else if (tool === "wall") {
      const resolved = snapAt(screenToPlan(screen, camera));
      setHover(resolved);
      draw(resolved.point);
      return;
    } else {
      const target = event.target;
      const hit =
        target instanceof Element ? target.closest("[data-wall]") : null;
      const id = hit?.getAttribute("data-wall");
      const segment = segments.find((item) => item.wall.id === id);
      pick(segment?.wall.id ?? null);
      if (!segment) return;
      const handle = hit?.getAttribute("data-handle");
      drag.current = {
        kind: handle === "start" || handle === "end" ? handle : "wall",
        pointer: event.pointerId,
        screen,
        segment,
      };
    }
    svg.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<SVGSVGElement>) {
    const screen = localPoint(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    const active = drag.current;
    if (active && active.pointer !== event.pointerId) return;
    if (active?.kind === "pan") {
      setCamera({
        ...active.camera,
        x: active.camera.x + screen.x - active.screen.x,
        y: active.camera.y + screen.y - active.screen.y,
      });
    } else if (active && distance(screen, active.screen) >= 3) {
      setPreview({ segment: active.segment, ...previewMove(active, screen) });
    } else if (active) {
      setPreview(null);
    } else if (tool === "wall" && event.isPrimary) {
      setHover(snapAt(screenToPlan(screen, camera)));
    }
  }

  function clearPointer(pointer: number) {
    if (drag.current?.pointer !== pointer) return;
    drag.current = null;
    setPreview(null);
  }

  function up(event: PointerEvent<SVGSVGElement>) {
    const active = drag.current;
    if (!active || active.pointer !== event.pointerId) return;
    clearPointer(event.pointerId);
    if (active.kind === "pan") return;
    const screen = localPoint(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    if (distance(screen, active.screen) < 3) return;
    const { start, end } = previewMove(active, screen);
    if (
      !samePoint(start, active.segment.start) ||
      !samePoint(end, active.segment.end)
    )
      move(active.segment, start, end);
  }

  const activeWall = preview?.segment;
  const showDraft =
    tool === "wall" && draft && hover && !samePoint(draft, hover.point);
  const gridPixels = gridMm * camera.scale;
  const visibleGrid =
    gridPixels < 12 ? gridPixels * Math.ceil(12 / gridPixels) : gridPixels;

  return (
    <div className="canvas-frame" data-tool={tool}>
      <svg
        ref={canvasRef}
        className="plan-canvas"
        role="region"
        aria-label="Floor plan canvas"
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={pointerMove}
        onPointerUp={up}
        onPointerCancel={(event) => clearPointer(event.pointerId)}
        onLostPointerCapture={(event) => clearPointer(event.pointerId)}
        onPointerLeave={() => setHover(null)}
        onKeyDown={(event) => {
          if (event.code === "Space") {
            event.preventDefault();
            space.current = true;
          } else if (event.key === "Escape" && drag.current) {
            const pointer = drag.current.pointer;
            clearPointer(pointer);
            if (event.currentTarget.hasPointerCapture(pointer))
              event.currentTarget.releasePointerCapture(pointer);
          }
        }}
        onKeyUp={(event) => {
          if (event.code === "Space") space.current = false;
        }}
        onBlur={() => {
          space.current = false;
        }}
      >
        <defs>
          <pattern
            id={gridId}
            patternUnits="userSpaceOnUse"
            width={visibleGrid}
            height={visibleGrid}
            x={camera.x % visibleGrid}
            y={camera.y % visibleGrid}
          >
            <path
              d={`M ${visibleGrid} 0 H 0 V ${visibleGrid}`}
              className="grid-line"
            />
          </pattern>
        </defs>
        {grid && (
          <rect
            width="100%"
            height="100%"
            fill={`url(#${gridId})`}
            pointerEvents="none"
          />
        )}
        <g
          transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}
        >
          {segments.map((segment) => {
            const { wall } = segment;
            const isSelected = selected === wall.id;
            const { start, end } =
              activeWall && preview
                ? {
                    start:
                      segment.start.id === activeWall.start.id
                        ? preview.start
                        : segment.start.id === activeWall.end.id
                          ? preview.end
                          : segment.start,
                    end:
                      segment.end.id === activeWall.start.id
                        ? preview.start
                        : segment.end.id === activeWall.end.id
                          ? preview.end
                          : segment.end,
                  }
                : segment;
            const line = { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
            return (
              <g key={wall.id}>
                <line
                  {...line}
                  className={
                    isSelected ? "wall-stroke selected" : "wall-stroke"
                  }
                  strokeWidth={Math.max(2 / camera.scale, wall.thicknessMm)}
                />
                <line
                  {...line}
                  data-wall={wall.id}
                  className="wall-hit"
                  strokeWidth={Math.max(16 / camera.scale, wall.thicknessMm)}
                />
                {isSelected && (
                  <>
                    <text
                      className="wall-label"
                      x={(start.x + end.x) / 2}
                      y={
                        (start.y + end.y) / 2 -
                        Math.max(
                          16 / camera.scale,
                          wall.thicknessMm / 2 + 8 / camera.scale,
                        )
                      }
                      fontSize={13 / camera.scale}
                    >
                      {formatLength(distance(start, end))}
                    </text>
                  </>
                )}
              </g>
            );
          })}
          {segments
            .filter((segment) => segment.wall.id === selected)
            .flatMap((segment) =>
              (["start", "end"] as const).map((handle) => {
                const point = preview?.[handle] ?? segment[handle];
                return (
                  <circle
                    key={handle}
                    data-wall={segment.wall.id}
                    data-handle={handle}
                    className="wall-handle"
                    cx={point.x}
                    cy={point.y}
                    r={7 / camera.scale}
                    strokeWidth={2 / camera.scale}
                  />
                );
              }),
            )}
          {showDraft && (
            <line
              x1={draft.x}
              y1={draft.y}
              x2={hover.point.x}
              y2={hover.point.y}
              className="draft-wall"
              strokeWidth={2 / camera.scale}
              strokeDasharray={`${7 / camera.scale} ${5 / camera.scale}`}
            />
          )}
          {tool === "wall" && draft && (
            <circle
              className="draft-anchor"
              cx={draft.x}
              cy={draft.y}
              r={5 / camera.scale}
            />
          )}
          {tool === "wall" && hover?.kind && (
            <circle
              className="snap-marker"
              cx={hover.point.x}
              cy={hover.point.y}
              r={6 / camera.scale}
              strokeWidth={2 / camera.scale}
            />
          )}
        </g>
      </svg>
      {tool === "wall" && hover && (hover.kind || showDraft) && (
        <div className="canvas-readout">
          {hover.kind && `${hover.kind} snap`}
          {hover.kind && showDraft && " · "}
          {showDraft && formatLength(distance(draft, hover.point))}
        </div>
      )}
    </div>
  );
}
