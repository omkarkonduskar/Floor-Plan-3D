import { z } from "zod";

export const PROJECT_SCHEMA_VERSION = 1;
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

export const projectSchema = z
  .strictObject({
    schemaVersion: z.literal(PROJECT_SCHEMA_VERSION),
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
  })
  .superRefine((project, ctx) => {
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
  });

export type ProjectDocument = z.infer<typeof projectSchema>;
