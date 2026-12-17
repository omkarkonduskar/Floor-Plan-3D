import polygonClipping from "polygon-clipping";
import type { MultiPolygon, Pair, Polygon, Ring } from "polygon-clipping";
import type { PlanPoint } from "./coordinates";
import { distance } from "./plan";
import { boundedFaces, buildTopology, signedArea } from "./topology";
import type { WallSegment } from "../project/walls";

const pair = ({ x, y }: PlanPoint): Pair => [x, y];
const point = ([x, y]: Pair): PlanPoint => ({ x, y });

export interface Room {
  key: string;
  polygons: MultiPolygon;
  areaMm2: number;
  perimeterMm: number;
  anchor: PlanPoint;
}

export function wallFootprint({ start, end, wall }: WallSegment): Ring {
  const length = distance(start, end);
  if (length === 0) return [];
  const half = wall.thicknessMm / 2;
  const x = ((end.x - start.x) / length) * half;
  const y = ((end.y - start.y) / length) * half;
  // Square caps fill joins even when a neighboring segment ends at this wall.
  return [
    [start.x - x + y, start.y - y - x],
    [end.x + x + y, end.y + y - x],
    [end.x + x - y, end.y + y + x],
    [start.x - x - y, start.y - y + x],
  ];
}

function inRing(needle: Pair, ring: Ring) {
  const [x, y] = needle;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j];
    if (
      a &&
      b &&
      a[1] > y !== b[1] > y &&
      x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]
    )
      inside = !inside;
  }
  return inside;
}

function box(ring: Ring) {
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const [x, y] of ring) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return { left, right, top, bottom };
}

function anchorFor(polygon: Polygon): PlanPoint {
  const outline = polygon[0] ?? [];
  const { left, right, top, bottom } = box(outline);
  const center: Pair = [(left + right) / 2, (top + bottom) / 2];
  const isInside = (candidate: Pair) =>
    inRing(candidate, outline) &&
    !polygon.slice(1).some((hole) => inRing(candidate, hole));
  if (isInside(center)) return point(center);
  for (let density = 8; density <= 32; density *= 2) {
    for (let row = 0; row < density; row++)
      for (let column = 0; column < density; column++) {
        const candidate: Pair = [
          left + ((right - left) * (column + 0.5)) / density,
          top + ((bottom - top) * (row + 0.5)) / density,
        ];
        if (isInside(candidate)) return point(candidate);
      }
  }
  return outline[0] ? point(outline[0]) : { x: 0, y: 0 };
}

function areaOf(polygon: Polygon) {
  return polygon.reduce(
    (area, ring, index) =>
      area + Math.abs(signedArea(ring.map(point))) * (index === 0 ? 1 : -1),
    0,
  );
}

export function detectRooms(walls: WallSegment[]): Room[] {
  const faces = boundedFaces(buildTopology(walls)).map((face) => {
    const ring = face.points.map(pair);
    return { ...face, ring, bounds: box(ring) };
  });
  const footprints = walls.map((wall) => {
    const ring = wallFootprint(wall);
    return { ring, bounds: box(ring) };
  });
  const parents = faces.map((face, index) => {
    let parent = -1;
    let area = Infinity;
    faces.forEach((other, candidate) => {
      if (
        candidate === index ||
        other.area <= face.area ||
        other.area >= area ||
        face.bounds.left <= other.bounds.left ||
        face.bounds.right >= other.bounds.right ||
        face.bounds.top <= other.bounds.top ||
        face.bounds.bottom >= other.bounds.bottom ||
        !face.ring.every((vertex) => inRing(vertex, other.ring))
      )
        return;
      parent = candidate;
      area = other.area;
    });
    return parent;
  });
  return faces.flatMap((face, index) => {
    const nested: Polygon[] = faces.flatMap((child, childIndex) =>
      parents[childIndex] === index ? [[child.ring]] : [],
    );
    const candidates: Polygon[] = footprints
      .filter(
        ({ bounds }) =>
          bounds.right >= face.bounds.left &&
          bounds.left <= face.bounds.right &&
          bounds.bottom >= face.bounds.top &&
          bounds.top <= face.bounds.bottom,
      )
      .map(({ ring }) => [ring]);
    const polygons = polygonClipping.difference(
      [face.ring],
      ...nested,
      ...candidates,
    );
    const areaMm2 = polygons.reduce(
      (area, polygon) => area + areaOf(polygon),
      0,
    );
    if (areaMm2 <= 1) return [];
    const perimeterMm = polygons.reduce(
      (total, polygon) =>
        total +
        polygon.reduce(
          (length, ring) =>
            length +
            ring.slice(1).reduce((sum, end, i) => {
              const start = ring[i];
              return sum + (start ? distance(point(start), point(end)) : 0);
            }, 0),
          0,
        ),
      0,
    );
    const largest = polygons.reduce<Polygon>(
      (current, polygon) =>
        areaOf(polygon) > areaOf(current) ? polygon : current,
      [],
    );
    return [
      {
        key: face.wallIds.join("/"),
        polygons,
        areaMm2,
        perimeterMm,
        anchor: anchorFor(largest),
      },
    ];
  });
}
