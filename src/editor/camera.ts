import type { PlanPoint } from "../domain/geometry/coordinates";

export interface Camera {
  x: number;
  y: number;
  scale: number;
}

export const initialCamera: Camera = { x: 56, y: 54, scale: 0.12 };

export function screenToPlan(point: PlanPoint, camera: Camera): PlanPoint {
  return {
    x: (point.x - camera.x) / camera.scale,
    y: (point.y - camera.y) / camera.scale,
  };
}

export function zoomAt(
  camera: Camera,
  anchor: PlanPoint,
  multiplier: number,
): Camera {
  const scale = Math.min(1.5, Math.max(0.002, camera.scale * multiplier));
  const plan = screenToPlan(anchor, camera);
  return { x: anchor.x - plan.x * scale, y: anchor.y - plan.y * scale, scale };
}

export function fitCamera(
  nodes: PlanPoint[],
  width: number,
  height: number,
): Camera {
  if (!nodes.length) return initialCamera;
  const xs = nodes.map((node) => node.x);
  const ys = nodes.map((node) => node.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const scale = Math.min(
    1.5,
    Math.max(
      0.002,
      Math.min(
        Math.max(20, width - 96) / Math.max(1, right - left),
        Math.max(20, height - 96) / Math.max(1, bottom - top),
      ),
    ),
  );
  return {
    scale,
    x: width / 2 - ((left + right) * scale) / 2,
    y: height / 2 - ((top + bottom) * scale) / 2,
  };
}
