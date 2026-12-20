import { expect, it } from "vitest";
import { addWall, createProject, wallSegments } from "../project/walls";
import { newOpening } from "../project/architecture";
import { previewSurfaces, previewWalls } from "./preview";
import type { WallSolid } from "./preview";
import { detectRooms } from "./rooms";

function floorFixture() {
  return createProject("0.3.0").floors[0]!;
}

function solidAt(solids: WallSolid[], x: number, y: number, z: number) {
  return solids.some(({ center, length, height, thickness, rotation }) => {
    const dx = x - center.x;
    const dz = z - center.z;
    return (
      Math.abs(Math.cos(rotation) * dx - Math.sin(rotation) * dz) <
        length / 2 &&
      Math.abs(Math.sin(rotation) * dx + Math.cos(rotation) * dz) <
        thickness / 2 &&
      Math.abs(y - center.y) < height / 2
    );
  });
}

it("cuts door and window voids through the thickness with lintels and window sill retained", () => {
  const floor = addWall(floorFixture(), { x: 0, y: 0 }, { x: 6000, y: 0 }, 150);
  const segments = wallSegments(floor);
  const wall = segments[0]!;
  const openings = [
    newOpening("door", wall, 1500),
    newOpening("window", wall, 4500),
  ];
  const solids = previewWalls(
    { ...floor, openings, elevationMm: 300 },
    segments,
  );
  for (const depth of [-0.074, 0, 0.074]) {
    expect(solidAt(solids, 1.5, 0.31, depth)).toBe(false);
    expect(solidAt(solids, 1.5, 2.5, depth)).toBe(true);
    expect(solidAt(solids, 4.5, 1.6, depth)).toBe(false);
    expect(solidAt(solids, 4.5, 0.8, depth)).toBe(true);
    expect(solidAt(solids, 4.5, 2.5, depth)).toBe(true);
    expect(solidAt(solids, 3, 1.6, depth)).toBe(true);
  }
});

it("maps reversed coincident hosts into the same opening and retains crossing walls", () => {
  let floor = addWall(
    floorFixture(),
    { x: 2000, y: 0 },
    { x: 2000, y: 6000 },
    150,
  );
  floor = addWall(floor, { x: 2000, y: 5000 }, { x: 2000, y: 1000 }, 300);
  floor = addWall(floor, { x: 1000, y: 3000 }, { x: 3000, y: 3000 }, 150);
  const segments = wallSegments(floor);
  floor = { ...floor, openings: [newOpening("door", segments[0]!, 2900)] };
  const solids = previewWalls(floor, segments);
  expect(solidAt(solids, 2.14, 1, 2.8)).toBe(false);
  expect(solidAt(solids, 2.14, 1, 3)).toBe(true);
  expect(solidAt(solids, 2.14, 2.5, 2.8)).toBe(true);
});

it("uses the same nested room polygons and absolute floor and ceiling elevations", () => {
  let floor = floorFixture();
  for (const [left, right] of [
    [0, 6000],
    [2000, 4000],
  ] as const) {
    const points = [
      { x: left, y: left },
      { x: right, y: left },
      { x: right, y: right },
      { x: left, y: right },
    ];
    points.forEach((p, index) => {
      floor = addWall(floor, p, points[(index + 1) % points.length]!, 150);
    });
  }
  const rooms = detectRooms(wallSegments(floor));
  expect(previewSurfaces(floor, [])).toEqual([]);
  const outer = rooms.find((room) =>
    room.polygons.some((polygon) => polygon.length === 2),
  )!;
  const surfaces = previewSurfaces(
    {
      defaultWallHeightMm: floor.defaultWallHeightMm,
      slabThicknessMm: floor.slabThicknessMm,
      elevationMm: 500,
      roomStyles: [
        {
          key: outer.key,
          name: "Outer room",
          category: "Living",
          color: "#122333",
          floorMaterial: "Generic",
          ceilingMaterial: "Generic",
          ceilingHeightMm: 3400,
        },
      ],
    },
    rooms,
  );
  expect(surfaces).toHaveLength(2);
  const surface = surfaces.find(({ polygon }) => polygon.length === 2)!;
  expect(surface.polygon).toBe(outer.polygons[0]);
  expect(surface).toMatchObject({ floorY: 0.5, slabDepth: 0.2, ceilingY: 3.9 });
  expect(surfaces.find(({ polygon }) => polygon.length === 1)?.ceilingY).toBe(
    3.2,
  );
});
