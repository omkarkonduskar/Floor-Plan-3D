import { expect, it } from "vitest";
import {
  addWall,
  createProject,
  deleteWall,
  editWall,
  wallSegments,
} from "./walls";

function blank() {
  const floor = createProject("0.1.0").floors[0];
  if (!floor) throw new Error("Missing floor");
  return floor;
}

const origin = { x: 0, y: 0 };
const corner = { x: 2000, y: 0 };
const end = { x: 2000, y: 1000 };

it("reuses a shared endpoint, updates connected walls and leaves the old snapshot intact", () => {
  const connected = addWall(
    addWall(blank(), origin, corner, 150),
    corner,
    end,
    250,
  );
  const [first, second] = wallSegments(connected);
  if (!first || !second) throw new Error("Missing walls");
  expect(connected.nodes).toHaveLength(3);
  expect(first.end.id).toBe(second.start.id);

  const changed = editWall(
    connected,
    first,
    origin,
    { x: 2500, y: 0 },
    { thicknessMm: 175, heightMm: 2600 },
  );
  expect(wallSegments(changed)[1]?.start.x).toBe(2500);
  expect(wallSegments(connected)[1]?.start.x).toBe(2000);
  expect(changed.walls[0]).toMatchObject({ thicknessMm: 175, heightMm: 2600 });
  expect(deleteWall(changed, first.wall).nodes).toHaveLength(2);
});

it("rejects zero and submillimetre geometry, duplicates and out-of-bounds endpoints", () => {
  const floor = addWall(blank(), origin, corner, 150);
  expect(() => addWall(floor, origin, origin, 150)).toThrow("at least 1 mm");
  expect(() => addWall(floor, origin, { x: 0.9, y: 0 }, 150)).toThrow(
    "at least 1 mm",
  );
  expect(() => addWall(floor, corner, origin, 150)).toThrow("already connects");
  expect(() => addWall(floor, origin, { x: 10_000_001, y: 0 }, 150)).toThrow(
    "coordinates",
  );
});

it("rejects a move that collapses a connected wall", () => {
  const floor = addWall(
    addWall(blank(), origin, corner, 150),
    corner,
    end,
    150,
  );
  const segment = wallSegments(floor)[0];
  if (!segment) throw new Error("Missing segment");
  expect(() => editWall(floor, segment, origin, end)).toThrow("at least 1 mm");
  expect(wallSegments(floor)[0]?.end).toMatchObject(corner);
});
