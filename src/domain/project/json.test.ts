import { expect, it } from "vitest";
import { PROJECT_FILE_LIMIT, readProject, writeProject } from "./json";
import { createProject } from "./walls";

it("round-trips the existing schema including writer version, units and project identity", () => {
  const foundation = createProject("0.0.1");
  expect(readProject(JSON.stringify(foundation))).toEqual(foundation);
  expect(readProject(writeProject(foundation, "0.1.0"))).toEqual({
    ...foundation,
    applicationVersion: "0.1.0",
  });
});

it.each([
  ["{", "valid JSON"],
  ['{"schemaVersion":2}', "schema version is unsupported"],
  ['{"schemaVersion":1,"name":"No geometry"}', "Invalid project"],
  [" ".repeat(PROJECT_FILE_LIMIT + 1), "larger than 2 MiB"],
])("rejects untrusted JSON with a useful error (%#)", (text, message) => {
  expect(() => readProject(text)).toThrow(message);
});
