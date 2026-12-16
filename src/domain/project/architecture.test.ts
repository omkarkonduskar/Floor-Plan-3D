import { expect, it } from "vitest";
import {
  calibrateReference,
  newOpening,
  onReference,
  putOpening,
} from "./architecture";
import type { ReferenceImage } from "./architecturalSchema";
import {
  addWall,
  createProject,
  deleteWall,
  editWall,
  joinWalls,
  splitWall,
  wallSegments,
} from "./walls";
import { readProject, writeProject } from "./json";

function fixture() {
  const project = createProject("0.2.0");
  const blank = project.floors[0];
  if (!blank) throw new Error("Missing floor");
  const floor = addWall(blank, { x: 0, y: 0 }, { x: 4000, y: 0 }, 150);
  const segment = wallSegments(floor)[0];
  if (!segment) throw new Error("Missing wall");
  return { project, floor, segment };
}

it("validates hosted openings, retains them on a valid move, and removes them with their host", () => {
  const { floor, segment, project } = fixture();
  const door = newOpening("door", segment, 1000);
  const withDoor = putOpening(floor, door);
  expect(() =>
    putOpening(withDoor, newOpening("window", segment, 1000)),
  ).toThrow("cannot overlap");
  expect(() => putOpening(withDoor, { ...door, widthMm: 3000 })).toThrow(
    "between the wall endpoints",
  );
  expect(() => putOpening(withDoor, { ...door, heightMm: 5000 })).toThrow(
    "wall height",
  );
  const moved = editWall(
    withDoor,
    segment,
    { x: 0, y: 500 },
    { x: 4000, y: 500 },
  );
  expect(moved.openings[0]).toEqual(door);
  expect(
    readProject(writeProject({ ...project, floors: [moved] }, "0.2.0"))
      .floors[0]?.openings,
  ).toEqual([door]);
  expect(deleteWall(moved, segment.wall).openings).toHaveLength(0);
});

it("transfers a hosted opening when splitting and joining collinear walls", () => {
  const { floor, segment } = fixture();
  const window = newOpening("window", segment, 3000);
  const withWindow = putOpening(floor, window);
  expect(() => splitWall(withWindow, segment, 3000)).toThrow(
    "through an opening",
  );
  const split = splitWall(withWindow, segment, 2000);
  const [first, second] = wallSegments(split);
  if (!first || !second) throw new Error("Split must produce two segments");
  expect(split.openings[0]).toMatchObject({
    wallId: second.wall.id,
    offsetMm: 1000,
  });
  const joined = joinWalls(split, first, second.wall.id);
  expect(joined.openings[0]).toEqual(window);
  expect(joined.walls).toHaveLength(1);
});

it("rejects two openings that occupy coincident source walls", () => {
  const { floor, segment } = fixture();
  const door = newOpening("door", segment, 2000);
  const overlap = addWall(
    putOpening(floor, door),
    { x: 3500, y: 0 },
    { x: 500, y: 0 },
    150,
  );
  const reversed = wallSegments(overlap)[1];
  if (!reversed) throw new Error("Missing coincident host");
  expect(() =>
    putOpening(overlap, newOpening("window", reversed, 1500)),
  ).toThrow("cannot overlap");
});

it("calibrates a rotated reference around the first point, retaining the lock", () => {
  const image: ReferenceImage = {
    id: crypto.randomUUID(),
    name: "Plan",
    origin: { x: 0, y: 0 },
    widthMm: 1000,
    heightMm: 500,
    rotation: 90,
    opacity: 0.5,
    locked: false,
    visible: true,
    url: "data:image/jpeg;base64,/9j/",
  };
  const a = { x: -200, y: 100 },
    b = { x: -200, y: 600 };
  expect(onReference(image, a)).toBe(true);
  expect(onReference(image, { x: 5, y: 25 })).toBe(false);
  expect(calibrateReference(image, a, b, 1000)).toMatchObject({
    origin: { x: 200, y: -100 },
    widthMm: 2000,
    heightMm: 1000,
    rotation: 90,
  });
  expect(() =>
    calibrateReference({ ...image, locked: true }, a, b, 1000),
  ).toThrow("Unlock");
});

it("rejects external and active SVG references in interchange", () => {
  const { floor, project } = fixture();
  const raw = {
    ...project,
    floors: [
      {
        ...floor,
        references: [
          {
            id: crypto.randomUUID(),
            name: "bad",
            origin: { x: 0, y: 0 },
            widthMm: 1000,
            heightMm: 1000,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            url: "data:image/svg+xml;base64,PHN2Zz4=",
          },
        ],
      },
    ],
  };
  expect(() => readProject(JSON.stringify(raw))).toThrow(
    "embedded PNG or JPEG",
  );
});

it("rejects embedded raster metadata above the reference pixel limit", () => {
  const { floor, project } = fixture();
  const header = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 7, 9, 0,
    0, 0, 10,
  ]);
  const url = `data:image/png;base64,${btoa(String.fromCharCode(...header))}`;
  const raw = {
    ...project,
    floors: [
      {
        ...floor,
        references: [
          {
            id: crypto.randomUUID(),
            name: "large",
            origin: { x: 0, y: 0 },
            widthMm: 1000,
            heightMm: 1000,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            url,
          },
        ],
      },
    ],
  };
  expect(() => readProject(JSON.stringify(raw))).toThrow(
    "embedded PNG or JPEG",
  );
});
