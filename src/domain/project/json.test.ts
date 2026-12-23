import { expect, it } from "vitest";
import { PROJECT_FILE_LIMIT, readProject, writeProject } from "./json";
import { addWall, createProject } from "./walls";

it("round-trips the existing schema including writer version, units and project identity", () => {
  const foundation = createProject("0.0.1");
  const legacy = {
    ...foundation,
    schemaVersion: 1,
    floors: foundation.floors.map((floor) => ({
      id: floor.id,
      name: floor.name,
      elevationMm: floor.elevationMm,
      defaultWallHeightMm: floor.defaultWallHeightMm,
      slabThicknessMm: floor.slabThicknessMm,
      nodes: floor.nodes,
      walls: floor.walls,
    })),
  };
  expect(readProject(JSON.stringify(legacy))).toEqual(foundation);
  expect(readProject(writeProject(foundation, "0.1.0"))).toEqual({
    ...foundation,
    applicationVersion: "0.1.0",
  });
});

it.each(["metric", "imperial", "metres", "feet"] as const)(
  "round-trips the %s display preference without converting canonical dimensions",
  (displayUnits) => {
    const blank = createProject("0.1.0");
    const floor = blank.floors[0];
    if (!floor) throw new Error("Missing test floor");
    const project = {
      ...blank,
      displayUnits,
      floors: [addWall(floor, { x: 0, y: 0 }, { x: 3048, y: 0 }, 150)],
    };
    expect(readProject(writeProject(project, "0.1.0"))).toEqual(project);
  },
);

it.each([
  ["{", "valid JSON"],
  ['{"schemaVersion":4}', "schema version is unsupported"],
  ['{"schemaVersion":1,"name":"No geometry"}', "Invalid project"],
  [" ".repeat(PROJECT_FILE_LIMIT + 1), "larger than 12 MiB"],
])("rejects untrusted JSON with a useful error (%#)", (text, message) => {
  expect(() => readProject(text)).toThrow(message);
});
