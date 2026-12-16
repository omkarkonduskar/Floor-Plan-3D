import { expect, it } from "vitest";
import { projectDatabaseName } from "../data/projectStorage";
import { createProject } from "../domain/project/walls";
import { initialCamera, screenToPlan, zoomAt } from "./camera";
import { newHistory, projectHistory } from "./history";

it("preserves the plan point under the wheel anchor at bounded zoom", () => {
  const pointer = { x: 125, y: 165 };
  const before = screenToPlan(pointer, initialCamera);
  const next = zoomAt(initialCamera, pointer, 200);
  expect(next.scale).toBe(1.5);
  expect(screenToPlan(pointer, next)).toMatchObject({
    x: expect.closeTo(before.x),
    y: expect.closeTo(before.y),
  });
});

it("undoes and redoes snapshots and clears redo after a new edit", () => {
  const starting = createProject("0.1.0");
  const edited = { ...starting, name: "Changed" };
  const state = projectHistory(newHistory(starting), {
    type: "edit",
    project: edited,
  });
  const undone = projectHistory(state, { type: "undo" });
  expect(undone.project).toBe(starting);
  expect(projectHistory(undone, { type: "redo" }).project).toBe(edited);
  expect(
    projectHistory(undone, { type: "edit", project: starting }).future,
  ).toEqual([]);
  expect(
    projectHistory(state, { type: "replace", project: starting }).past,
  ).toEqual([]);
});

it("has distinct storage names for shared-origin staging, production and development", () => {
  expect(
    new Set(["staging", "production", "development"].map(projectDatabaseName))
      .size,
  ).toBe(3);
});
