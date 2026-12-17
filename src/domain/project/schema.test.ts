import { describe, expect, it } from "vitest";
import {
  coordinateSystem,
  legacyProjectSchema as projectSchema,
} from "./schema";

const projectId = "f76dc6ca-3553-4662-a78f-b338f446389d";
const floorId = "81bdd5ed-d732-4fa2-a8f5-3673bd309420";
const firstNodeId = "b79904f3-7036-44ca-b92a-a727113034ec";
const secondNodeId = "dc80324e-1a19-4a68-a37e-3e45c2abc8d0";
const wallId = "fd9066e1-7691-4738-a711-79604f432924";
const floor = {
  id: floorId,
  name: "Ground",
  elevationMm: 0,
  defaultWallHeightMm: 2700,
  slabThicknessMm: 200,
  nodes: [
    { id: firstNodeId, x: 0, y: 0 },
    { id: secondNodeId, x: 4500, y: 0 },
  ],
  walls: [
    {
      id: wallId,
      startNodeId: firstNodeId,
      endNodeId: secondNodeId,
      thicknessMm: 150,
    },
  ],
};
const project = {
  schemaVersion: 1,
  applicationVersion: "0.0.1",
  id: projectId,
  name: "House",
  createdAt: "2026-12-16T00:00:00Z",
  updatedAt: "2026-12-16T00:00:00Z",
  displayUnits: "metric",
  coordinates: coordinateSystem,
  buildingSettings: { defaultWallThicknessMm: 150 },
  floors: [floor],
};

describe("project document", () => {
  it("round-trips a renderer-neutral document", () => {
    expect(projectSchema.parse(JSON.parse(JSON.stringify(project)))).toEqual(
      project,
    );
  });

  it.each([
    { schemaVersion: 2 },
    { floors: [] },
    { coordinates: { ...coordinateSystem, lengthUnit: "in" } },
    { renderer: {} },
    { floors: [{ ...floor, id: projectId }] },
    { floors: [{ ...floor, nodes: [] }] },
    {
      floors: [
        { ...floor, walls: [{ ...floor.walls[0], endNodeId: firstNodeId }] },
      ],
    },
    { floors: [{ ...floor, slabThicknessMm: 0 }] },
  ])("rejects an incompatible or invalid document (%j)", (change) => {
    expect(projectSchema.safeParse({ ...project, ...change }).success).toBe(
      false,
    );
  });
});
