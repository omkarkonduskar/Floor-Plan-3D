import type { PlanPoint } from "./coordinates";

export const PLAN_LIMIT_MM = 10_000_000;
export const MIN_WALL_MM = 1;
const coordinateTolerance = 0.000001;

export interface Segment {
  start: PlanPoint;
  end: PlanPoint;
}

export function distance(a: PlanPoint, b: PlanPoint) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function samePoint(a: PlanPoint, b: PlanPoint) {
  return distance(a, b) <= coordinateTolerance;
}

export function isPlanPoint(point: PlanPoint) {
  return (
    Math.abs(point.x) <= PLAN_LIMIT_MM && Math.abs(point.y) <= PLAN_LIMIT_MM
  );
}

export function endpoint(
  start: PlanPoint,
  length: number,
  degrees: number,
): PlanPoint {
  const radians = ((degrees % 360) * Math.PI) / 180;
  return {
    x: start.x + length * Math.cos(radians),
    y: start.y + length * Math.sin(radians),
  };
}

export function angle({ start, end }: Segment) {
  return (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
}

function project(point: PlanPoint, { start, end }: Segment): PlanPoint {
  const x = end.x - start.x;
  const y = end.y - start.y;
  const squared = x * x + y * y;
  if (squared === 0) return start;
  const t = Math.max(
    0,
    Math.min(1, ((point.x - start.x) * x + (point.y - start.y) * y) / squared),
  );
  return { x: start.x + t * x, y: start.y + t * y };
}

function intersection(a: Segment, b: Segment): PlanPoint | undefined {
  const ax = a.end.x - a.start.x;
  const ay = a.end.y - a.start.y;
  const bx = b.end.x - b.start.x;
  const by = b.end.y - b.start.y;
  const determinant = ax * by - ay * bx;
  if (Math.abs(determinant) <= 1e-12 * Math.hypot(ax, ay) * Math.hypot(bx, by))
    return;
  const dx = b.start.x - a.start.x;
  const dy = b.start.y - a.start.y;
  const t = (dx * by - dy * bx) / determinant;
  const u = (dx * ay - dy * ax) / determinant;
  if (t < 0 || t > 1 || u < 0 || u > 1) return;
  return { x: a.start.x + t * ax, y: a.start.y + t * ay };
}

export type SnapKind =
  "Endpoint" | "Midpoint" | "Intersection" | "Wall" | "Grid";

export function snapPoint(
  point: PlanPoint,
  segments: Segment[],
  gridMm: number,
  radiusMm: number,
): { point: PlanPoint; kind?: SnapKind } {
  const nearby = segments.flatMap((segment) => {
    const projection = project(point, segment);
    return distance(point, projection) <= radiusMm
      ? [{ segment, projection }]
      : [];
  });

  function nearest(candidates: PlanPoint[]) {
    let best: PlanPoint | undefined;
    let minimum = radiusMm;
    for (const candidate of candidates) {
      const gap = distance(point, candidate);
      if (gap <= minimum) {
        best = candidate;
        minimum = gap;
      }
    }
    return best;
  }

  const end = nearest(
    nearby.flatMap(({ segment }) => [segment.start, segment.end]),
  );
  if (end) return { point: end, kind: "Endpoint" };
  const midpoint = nearest(
    nearby.map(({ segment: { start, end } }) => ({
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
    })),
  );
  if (midpoint) return { point: midpoint, kind: "Midpoint" };

  let crossing: PlanPoint | undefined;
  let bestGap = radiusMm;
  for (const [index, first] of nearby.entries()) {
    for (
      let secondIndex = index + 1;
      secondIndex < nearby.length;
      secondIndex++
    ) {
      const second = nearby[secondIndex];
      if (!second) continue;
      const candidate = intersection(first.segment, second.segment);
      if (!candidate) continue;
      const gap = distance(point, candidate);
      if (gap <= bestGap) {
        bestGap = gap;
        crossing = candidate;
      }
    }
  }
  if (crossing) return { point: crossing, kind: "Intersection" };
  const wall = nearest(nearby.map(({ projection }) => projection));
  if (wall) return { point: wall, kind: "Wall" };
  const grid = {
    x: Math.round(point.x / gridMm) * gridMm,
    y: Math.round(point.y / gridMm) * gridMm,
  };
  return distance(point, grid) <= radiusMm
    ? { point: grid, kind: "Grid" }
    : { point };
}
