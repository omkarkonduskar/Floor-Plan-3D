import { expect, it } from "vitest";
import { detectRooms } from "./rooms";
import { buildTopology } from "./topology";
import { addWall, createProject, wallSegments } from "../project/walls";
import type { Floor } from "../project/walls";

type Coordinate = [number, number];

function empty(): Floor {
  const floor = createProject("0.2.0").floors[0];
  if (!floor) throw new Error("Missing floor");
  return floor;
}
function wall(
  floor: Floor,
  [x, y]: Coordinate,
  [endX, endY]: Coordinate,
  thickness = 150,
) {
  return addWall(floor, { x, y }, { x: endX, y: endY }, thickness);
}
function outline(points: Coordinate[], thickness = 150, floor = empty()) {
  return points.reduce((current, a, index) => {
    const b = points[(index + 1) % points.length];
    return b ? wall(current, a, b, thickness) : current;
  }, floor);
}
const rectangle: Coordinate[] = [
  [0, 0],
  [4000, 0],
  [4000, 3000],
  [0, 3000],
];

it("splits intersecting, T and partially overlapping collinear walls into unique graph edges", () => {
  let floor = wall(empty(), [0, 0], [4000, 0]);
  floor = wall(floor, [1000, -2000], [1000, 2000]);
  floor = wall(floor, [2000, 0], [2000, 2000]);
  floor = wall(floor, [3000, 0], [5000, 0]);
  const result = buildTopology(wallSegments(floor));
  expect(result.edges).toHaveLength(8);
  expect(result.edges.filter((edge) => edge.wallIds.length === 2)).toHaveLength(
    1,
  );
  expect(detectRooms(wallSegments(floor))).toHaveLength(0);
});

it("subtracts wall thickness from a rectangular room and detects an added partition", () => {
  const room = outline(rectangle);
  const roomResult = detectRooms(wallSegments(room));
  expect(roomResult).toHaveLength(1);
  expect(roomResult[0]?.areaMm2).toBeCloseTo(10_972_500, 4);
  expect(roomResult[0]?.perimeterMm).toBeCloseTo(13_400, 4);
  const split = wall(room, [2000, 0], [2000, 3000]);
  const detected = detectRooms(wallSegments(split));
  expect(detected).toHaveLength(2);
  for (const part of detected) expect(part.areaMm2).toBeCloseTo(5_272_500, 4);
});

it("handles concave and angled rooms with known inset areas", () => {
  const concave = outline(
    [
      [0, 0],
      [4000, 0],
      [4000, 2000],
      [2000, 2000],
      [2000, 4000],
      [0, 4000],
    ],
    200,
  );
  expect(detectRooms(wallSegments(concave))[0]?.areaMm2).toBeCloseTo(
    10_440_000,
    4,
  );
  const triangle = outline(
    [
      [0, 0],
      [4000, 0],
      [0, 3000],
    ],
    200,
  );
  expect(detectRooms(wallSegments(triangle))[0]?.areaMm2).toBeCloseTo(
    4_860_000,
    4,
  );
});

it("subtracts a disconnected nested room from its parent and keeps the child", () => {
  const outer = outline(
    [
      [0, 0],
      [6000, 0],
      [6000, 6000],
      [0, 6000],
    ],
    200,
  );
  const nested = outline(
    [
      [2000, 2000],
      [4000, 2000],
      [4000, 4000],
      [2000, 4000],
    ],
    200,
    outer,
  );
  const areas = detectRooms(wallSegments(nested))
    .map((room) => room.areaMm2)
    .sort((a, b) => a - b);
  expect(areas).toEqual([3_240_000, 28_800_000]);
});
