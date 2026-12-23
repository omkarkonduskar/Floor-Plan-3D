import { z } from "zod";
import { architecturalFields, emptyArchitecture } from "./architecturalSchema";
import { emptyInterior, interiorFields } from "./interior";

export const PROJECT_SCHEMA_VERSION = 3;
export const displayUnitSchema = z.enum([
  "metric",
  "metres",
  "imperial",
  "feet",
]);

const id = z.uuid();
const finite = z.number().finite();
const positive = finite.positive();

export const coordinateSystem = {
  lengthUnit: "mm",
  planXAxis: "right",
  planYAxis: "down",
  worldUpAxis: "y",
  worldUnit: "m",
} as const;

const point = z.strictObject({ x: finite, y: finite });
const node = point.extend({ id });
const wall = z.strictObject({
  id,
  startNodeId: id,
  endNodeId: id,
  thicknessMm: positive,
  heightMm: positive.optional(),
});

const floor = z.strictObject({
  id,
  name: z.string().trim().min(1),
  elevationMm: finite,
  defaultWallHeightMm: positive,
  slabThicknessMm: positive,
  nodes: z.array(node),
  walls: z.array(wall),
});

const projectBase = z.strictObject({
  applicationVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  id,
  name: z.string().trim().min(1),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  displayUnits: displayUnitSchema,
  coordinates: z.strictObject({
    lengthUnit: z.literal(coordinateSystem.lengthUnit),
    planXAxis: z.literal(coordinateSystem.planXAxis),
    planYAxis: z.literal(coordinateSystem.planYAxis),
    worldUpAxis: z.literal(coordinateSystem.worldUpAxis),
    worldUnit: z.literal(coordinateSystem.worldUnit),
  }),
  buildingSettings: z.strictObject({ defaultWallThicknessMm: positive }),
  floors: z.array(floor).min(1),
});

function validateIds(
  project: z.infer<typeof projectBase>,
  ctx: z.RefinementCtx,
) {
  const seen = new Set([project.id]);
  project.floors.forEach((level, floorIndex) => {
    const checkId = (value: string, path: (string | number)[]) => {
      if (seen.has(value)) {
        ctx.addIssue({
          code: "custom",
          path: ["floors", floorIndex, ...path],
          message: "Duplicate identifier",
        });
      }
      seen.add(value);
    };
    checkId(level.id, ["id"]);
    const nodes = new Set<string>();
    level.nodes.forEach((endpoint, index) => {
      checkId(endpoint.id, ["nodes", index, "id"]);
      nodes.add(endpoint.id);
    });
    level.walls.forEach((segment, index) => {
      checkId(segment.id, ["walls", index, "id"]);
      if (
        segment.startNodeId === segment.endNodeId ||
        !nodes.has(segment.startNodeId) ||
        !nodes.has(segment.endNodeId)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["floors", floorIndex, "walls", index],
          message: "A wall must connect two distinct nodes on its floor",
        });
      }
    });
  });
}

export const legacyProjectSchema = projectBase
  .extend({ schemaVersion: z.literal(1) })
  .superRefine(validateIds);

const architecturalBase = projectBase.extend({
  schemaVersion: z.literal(2),
  floors: z.array(floor.extend(architecturalFields)).min(1),
});

function validateArchitecture(
  project: Omit<z.infer<typeof architecturalBase>, "schemaVersion">,
  ctx: z.RefinementCtx,
) {
  validateIds(project, ctx);
  const seen = new Set([
    project.id,
    ...project.floors.flatMap((level) => [
      level.id,
      ...level.nodes.map((node) => node.id),
      ...level.walls.map((wall) => wall.id),
    ]),
  ]);
  for (const [floorIndex, level] of project.floors.entries()) {
    const wallIds = new Set(level.walls.map((wall) => wall.id));
    for (const field of ["openings", "annotations", "references"] as const) {
      level[field].forEach((item, index) => {
        const path = ["floors", floorIndex, field, index];
        if (seen.has(item.id))
          ctx.addIssue({
            code: "custom",
            path,
            message: "Duplicate identifier",
          });
        seen.add(item.id);
        if ("wallId" in item && !wallIds.has(item.wallId))
          ctx.addIssue({
            code: "custom",
            path,
            message: "Missing host wall",
          });
      });
    }
    if (
      new Set(level.roomStyles.map((style) => style.key)).size !==
      level.roomStyles.length
    )
      ctx.addIssue({
        code: "custom",
        path: ["floors", floorIndex, "roomStyles"],
        message: "Duplicate room preference",
      });
  }
}

const architecturalProject =
  architecturalBase.superRefine(validateArchitecture);

export const projectSchema = projectBase
  .extend({
    schemaVersion: z.literal(PROJECT_SCHEMA_VERSION),
    floors: z
      .array(floor.extend(architecturalFields).extend(interiorFields))
      .min(1),
  })
  .superRefine((project, ctx) => {
    validateArchitecture(project, ctx);
    const seen = new Set([
      project.id,
      ...project.floors.flatMap((level) => [
        level.id,
        ...level.nodes.map((node) => node.id),
        ...level.walls.map((wall) => wall.id),
        ...level.openings.map((item) => item.id),
        ...level.annotations.map((item) => item.id),
        ...level.references.map((item) => item.id),
      ]),
    ]);
    project.floors.forEach((level, i) => {
      for (const [j, item] of level.furniture.entries()) {
        if (seen.has(item.id))
          ctx.addIssue({
            code: "custom",
            path: ["floors", i, "furniture", j, "id"],
            message: "Duplicate identifier",
          });
        seen.add(item.id);
      }
      if (
        new Set(level.finishes.map((item) => item.target)).size !==
        level.finishes.length
      )
        ctx.addIssue({
          code: "custom",
          path: ["floors", i, "finishes"],
          message: "Duplicate surface finish",
        });
    });
  });

export const previousProjectSchema = architecturalProject.transform(
  (project): ProjectDocument => ({
    ...project,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    floors: project.floors.map((level) => ({ ...level, ...emptyInterior() })),
  }),
);

export function migrateLegacy(
  project: z.infer<typeof legacyProjectSchema>,
): ProjectDocument {
  return {
    ...project,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    floors: project.floors.map((level) => ({
      ...level,
      ...emptyArchitecture(),
      ...emptyInterior(),
    })),
  };
}

export type ProjectDocument = z.infer<typeof projectSchema>;
