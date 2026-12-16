import type { PlanPoint } from "../geometry/coordinates";
import {
  distance,
  isPlanPoint,
  MIN_WALL_MM,
  PLAN_LIMIT_MM,
  samePoint,
} from "../geometry/plan";
import { coordinateSystem, PROJECT_SCHEMA_VERSION } from "./schema";
import type { ProjectDocument } from "./schema";

export const MAX_WALLS = 1000;
export const MAX_NODES = 2000;
export const MAX_FLOORS = 20;
export type Floor = ProjectDocument["floors"][number];
export type Wall = Floor["walls"][number];
type Node = Floor["nodes"][number];
export type WallSegment = { wall: Wall; start: Node; end: Node };

export function createProject(version: string): ProjectDocument {
  const now = new Date().toISOString();
  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    applicationVersion: version,
    id: crypto.randomUUID(),
    name: "Untitled plan",
    createdAt: now,
    updatedAt: now,
    displayUnits: "metric",
    coordinates: { ...coordinateSystem },
    buildingSettings: { defaultWallThicknessMm: 150 },
    floors: [
      {
        id: crypto.randomUUID(),
        name: "Ground floor",
        elevationMm: 0,
        defaultWallHeightMm: 2700,
        slabThicknessMm: 200,
        nodes: [],
        walls: [],
      },
    ],
  };
}

export function wallSegments(floor: Floor): WallSegment[] {
  const nodes = new Map(floor.nodes.map((node) => [node.id, node]));
  return floor.walls.flatMap((wall) => {
    const start = nodes.get(wall.startNodeId);
    const end = nodes.get(wall.endNodeId);
    return start && end ? [{ wall, start, end }] : [];
  });
}

export function validateFloor(floor: Floor) {
  if (floor.nodes.length > MAX_NODES || floor.walls.length > MAX_WALLS)
    throw new Error(
      "This floor exceeds the editor limit of 1,000 walls or 2,000 nodes.",
    );
  if (floor.nodes.some((node) => !isPlanPoint(node)))
    throw new Error("Wall coordinates must be within ±10,000,000 mm.");
  const pairs = new Set<string>();
  for (const { wall, start, end } of wallSegments(floor)) {
    if (distance(start, end) < MIN_WALL_MM - 1e-6)
      throw new Error("Walls must be at least 1 mm long.");
    if (
      !validDimension(wall.thicknessMm) ||
      (wall.heightMm !== undefined && !validDimension(wall.heightMm))
    )
      throw new Error(
        "Wall thickness and height must be positive and at most 10,000,000 mm.",
      );
    const pair = [start.id, end.id].sort().join("/");
    if (pairs.has(pair))
      throw new Error("A wall already connects these endpoints.");
    pairs.add(pair);
  }
}

export function validDimension(value: number) {
  return value > 0 && value <= PLAN_LIMIT_MM;
}

export function addWall(
  floor: Floor,
  start: PlanPoint,
  end: PlanPoint,
  thicknessMm: number,
) {
  if (!isPlanPoint(start) || !isPlanPoint(end))
    throw new Error("Wall coordinates must be within ±10,000,000 mm.");
  if (distance(start, end) < MIN_WALL_MM - 1e-6)
    throw new Error("Walls must be at least 1 mm long.");
  const nodes = [...floor.nodes];
  function getNode(point: PlanPoint) {
    const existing = nodes.find((node) => samePoint(node, point));
    if (existing) return existing.id;
    const id = crypto.randomUUID();
    nodes.push({ x: point.x, y: point.y, id });
    return id;
  }
  const wall: Wall = {
    id: crypto.randomUUID(),
    startNodeId: getNode(start),
    endNodeId: getNode(end),
    thicknessMm,
  };
  const result = { ...floor, nodes, walls: [...floor.walls, wall] };
  validateFloor(result);
  return result;
}

export function editWall(
  floor: Floor,
  segment: WallSegment,
  start: PlanPoint,
  end: PlanPoint,
  dimensions?: { thicknessMm: number; heightMm: number },
): Floor {
  const updates = new Map([
    [segment.start.id, start],
    [segment.end.id, end],
  ]);
  const stationary = floor.nodes.filter((node) => !updates.has(node.id));
  const merged = new Map<string, string>();
  const nodes = [...stationary];
  for (const original of [segment.start, segment.end]) {
    const point = updates.get(original.id);
    if (!point) continue;
    const existing = nodes.find((node) => samePoint(node, point));
    if (existing) merged.set(original.id, existing.id);
    else nodes.push({ id: original.id, x: point.x, y: point.y });
  }
  const walls = floor.walls.map((wall) => ({
    ...wall,
    ...(wall.id === segment.wall.id ? dimensions : undefined),
    startNodeId: merged.get(wall.startNodeId) ?? wall.startNodeId,
    endNodeId: merged.get(wall.endNodeId) ?? wall.endNodeId,
  }));
  const result = { ...floor, nodes, walls };
  validateFloor(result);
  return result;
}

export function deleteWall(floor: Floor, wall: Wall): Floor {
  const walls = floor.walls.filter((item) => item.id !== wall.id);
  const remaining = new Set(
    walls.flatMap((item) => [item.startNodeId, item.endNodeId]),
  );
  const nodes = floor.nodes.filter(
    (node) =>
      remaining.has(node.id) ||
      (node.id !== wall.startNodeId && node.id !== wall.endNodeId),
  );
  return { ...floor, nodes, walls };
}
