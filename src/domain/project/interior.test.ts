import { expect, it } from "vitest";
import { addWall, createProject, wallSegments } from "./walls";
import {
  catalog,
  categories,
  defaultFinish,
  footprint,
  furnishingSchema,
  placementWarnings,
} from "./interior";
import type { Furnishing } from "./interior";
import { readProject, writeProject } from "./json";
import { newOpening } from "./architecture";
import { detectRooms } from "../geometry/rooms";

function piece(overrides: Partial<Furnishing> = {}): Furnishing {
  return {
    id: crypto.randomUUID(),
    asset: "sofa",
    x: 2000,
    y: 1500,
    angle: 0,
    width: 1200,
    depth: 600,
    height: 850,
    elevation: 0,
    finish: defaultFinish("Fabric"),
    ...overrides,
  };
}

it("provides positive-sized procedural pieces in every furniture category", () => {
  for (const category of categories)
    expect(
      Object.values(catalog).some((item) => item.category === category),
    ).toBe(true);
  for (const asset of Object.values(catalog)) {
    expect(asset.parts.length).toBeGreaterThan(0);
    expect(
      furnishingSchema.safeParse(
        piece({
          asset: asset.id,
          width: asset.width,
          depth: asset.depth,
          height: asset.height,
        }),
      ).success,
    ).toBe(true);
  }
  expect(
    furnishingSchema.safeParse(piece({ asset: "constructor" })).success,
  ).toBe(false);
  expect(
    furnishingSchema.safeParse(
      piece({
        finish: { ...defaultFinish(), image: "https://example.com/unsafe.png" },
      }),
    ).success,
  ).toBe(false);
});

it("uses rotated dimensions and warns about overlaps, elevations, walls and doorways", () => {
  const placed = piece({ angle: 90 });
  expect(footprint(placed)[0]?.[0]).toBeCloseTo(2300);
  expect(footprint(placed)[0]?.[1]).toBeCloseTo(900);
  let floor = createProject("0.4.0").floors[0]!;
  const corners = [
    { x: 0, y: 0 },
    { x: 4000, y: 0 },
    { x: 4000, y: 3000 },
    { x: 0, y: 3000 },
  ];
  corners.forEach((point, index) => {
    floor = addWall(floor, point, corners[(index + 1) % 4]!, 150);
  });
  const walls = wallSegments(floor),
    rooms = detectRooms(walls);
  const doors = [newOpening("door", walls[0]!, 2000)];
  expect(placementWarnings(placed, [], walls, rooms, doors)).toEqual([]);
  expect(
    placementWarnings(
      piece({ y: 100, elevation: 100 }),
      [piece({ y: 100 })],
      walls,
      rooms,
      doors,
    ),
  ).toEqual(
    expect.arrayContaining([
      "Intersects a wall.",
      "Overlaps furniture.",
      "Extends outside a room.",
      "Check elevation above the floor.",
      "Obstructs a doorway clearance zone.",
    ]),
  );
  expect(
    placementWarnings(
      piece({ y: 1500, elevation: 860 }),
      [placed],
      walls,
      rooms,
      doors,
    ),
  ).not.toContain("Overlaps furniture.");
});

it("migrates an unchanged schema 2 fixture and round trips furniture, materials and lights", () => {
  const fresh = createProject("0.3.0");
  const floor = addWall(
    fresh.floors[0]!,
    { x: 0, y: 0 },
    { x: 4000, y: 0 },
    150,
  );
  const v2 = JSON.stringify({
    ...fresh,
    schemaVersion: 2,
    floors: [
      {
        id: floor.id,
        name: floor.name,
        elevationMm: floor.elevationMm,
        defaultWallHeightMm: floor.defaultWallHeightMm,
        slabThicknessMm: floor.slabThicknessMm,
        nodes: floor.nodes,
        walls: floor.walls,
        openings: floor.openings,
        roomStyles: floor.roomStyles,
        annotations: floor.annotations,
        references: floor.references,
      },
    ],
  });
  const migrated = readProject(v2);
  expect(migrated.schemaVersion).toBe(3);
  expect(migrated.floors[0]?.walls).toEqual(floor.walls);
  const decorated = {
    ...migrated,
    floors: [
      {
        ...migrated.floors[0]!,
        furniture: [piece()],
        finishes: [{ target: "walls", finish: defaultFinish("Brick") }],
        lighting: { preset: "warm" as const, brightness: 1.4, lamps: true },
      },
    ],
  };
  expect(readProject(writeProject(decorated, "0.4.0"))).toEqual({
    ...decorated,
    applicationVersion: "0.4.0",
  });
  expect(() =>
    readProject(
      writeProject(
        {
          ...decorated,
          floors: [
            {
              ...decorated.floors[0]!,
              furniture: [
                decorated.floors[0]!.furniture[0]!,
                decorated.floors[0]!.furniture[0]!,
              ],
            },
          ],
        },
        "0.4.0",
      ),
    ),
  ).toThrow("Duplicate identifier");
});
