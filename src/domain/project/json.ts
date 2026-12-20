import {
  legacyProjectSchema,
  migrateLegacy,
  previousProjectSchema,
  PROJECT_SCHEMA_VERSION,
  projectSchema,
} from "./schema";
import type { ProjectDocument } from "./schema";
import {
  MAX_FLOORS,
  MAX_NODES,
  MAX_WALLS,
  validateFloor,
  validDimension,
} from "./walls";

export const PROJECT_FILE_LIMIT = 12 * 1024 * 1024;

export function readProject(text: string): ProjectDocument {
  if (
    text.length > PROJECT_FILE_LIMIT ||
    new TextEncoder().encode(text).byteLength > PROJECT_FILE_LIMIT
  )
    throw new Error("Project JSON is larger than 12 MiB.");
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("The file does not contain valid JSON.");
  }
  if (
    typeof data === "object" &&
    data !== null &&
    "schemaVersion" in data &&
    data.schemaVersion !== 1 &&
    data.schemaVersion !== 2 &&
    data.schemaVersion !== PROJECT_SCHEMA_VERSION
  )
    throw new Error(
      "This project schema version is unsupported. Keep the original file and use a compatible version.",
    );
  if (
    typeof data === "object" &&
    data !== null &&
    "floors" in data &&
    Array.isArray(data.floors)
  ) {
    const oversized =
      data.floors.length > MAX_FLOORS ||
      data.floors.some(
        (floor: unknown) =>
          typeof floor === "object" &&
          floor !== null &&
          (("walls" in floor &&
            Array.isArray(floor.walls) &&
            floor.walls.length > MAX_WALLS) ||
            ("nodes" in floor &&
              Array.isArray(floor.nodes) &&
              floor.nodes.length > MAX_NODES)),
      );
    if (oversized)
      throw new Error(
        "Project exceeds the editor limits for floors, walls or nodes.",
      );
  }
  const legacy =
    typeof data === "object" &&
    data !== null &&
    "schemaVersion" in data &&
    data.schemaVersion === 1;
  if (legacy && new TextEncoder().encode(text).byteLength > 2 * 1024 * 1024)
    throw new Error("Legacy project JSON is larger than 2 MiB.");
  const parsed = legacy
    ? legacyProjectSchema.transform(migrateLegacy).safeParse(data)
    : typeof data === "object" &&
        data !== null &&
        "schemaVersion" in data &&
        data.schemaVersion === 2
      ? previousProjectSchema.safeParse(data)
      : projectSchema.safeParse(data);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const location = issue?.path.join(".");
    throw new Error(
      issue && location
        ? `Invalid project at ${location}. ${issue.message}`
        : "The JSON is not a valid floor plan project.",
    );
  }
  const project = parsed.data;
  if (!validDimension(project.buildingSettings.defaultWallThicknessMm))
    throw new Error("Default wall thickness is outside the supported range.");
  for (const floor of project.floors) {
    if (!validDimension(floor.defaultWallHeightMm))
      throw new Error("Default wall height is outside the supported range.");
    validateFloor(floor);
  }
  return project;
}

export function writeProject(project: ProjectDocument, version: string) {
  const document = { ...project, applicationVersion: version };
  const encoder = new TextEncoder();
  const readable = JSON.stringify(document, null, 2);
  if (encoder.encode(readable).byteLength <= PROJECT_FILE_LIMIT)
    return readable;
  const compact = JSON.stringify(document);
  if (encoder.encode(compact).byteLength > PROJECT_FILE_LIMIT)
    throw new Error("Project exceeds the 12 MiB JSON limit.");
  return compact;
}
