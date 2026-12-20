import { z } from "zod";
import { rasterDimensions } from "./raster";

const id = z.uuid();
const coord = z.number().min(-10_000_000).max(10_000_000);
const size = z.number().positive().max(10_000_000);
const point = z.strictObject({ x: coord, y: coord });
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const label = z.string().trim().min(1).max(120);

export const doorTypes = [
  "single-hinged",
  "double-hinged",
  "sliding",
  "pocket",
  "bi-fold",
  "french",
] as const;
export const windowTypes = [
  "fixed",
  "sliding",
  "casement",
  "double-casement",
  "bay",
  "picture",
  "awning",
] as const;

const opening = z.strictObject({
  id,
  wallId: id,
  offsetMm: z.number().nonnegative().max(30_000_000),
  widthMm: size,
  heightMm: size,
  frameMm: size,
  sillMm: z.number().nonnegative().max(10_000_000),
  side: z.union([z.literal(1), z.literal(-1)]),
  hinge: z.enum(["left", "right"]),
  material: label,
  color,
});
const openingSchema = z.discriminatedUnion("kind", [
  opening.extend({ kind: z.literal("door"), style: z.enum(doorTypes) }),
  opening.extend({ kind: z.literal("window"), style: z.enum(windowTypes) }),
]);

const mark = z.strictObject({
  id,
  visible: z.boolean(),
  size: z.number().min(8).max(48),
});
const annotationSchema = z.discriminatedUnion("kind", [
  mark.extend({
    kind: z.literal("wall-dimension"),
    wallId: id,
    offsetMm: coord,
    decimals: z.number().int().min(0).max(4),
  }),
  mark.extend({
    kind: z.literal("dimension"),
    start: point,
    end: point,
    offsetMm: coord,
    decimals: z.number().int().min(0).max(4),
  }),
  mark.extend({ kind: z.literal("reference-line"), start: point, end: point }),
  mark.extend({ kind: z.enum(["text", "title"]), point, text: label }),
]);

const roomStyleSchema = z.strictObject({
  key: z.string().min(1).max(38_000),
  name: label,
  category: label,
  color,
  floorMaterial: label,
  ceilingMaterial: label,
  ceilingHeightMm: size.optional(),
  labelPoint: point.optional(),
});

export const REFERENCE_URL_LIMIT = 1_500_000;
export const REFERENCE_LIMIT = 4;
export const REFERENCE_PIXEL_LIMIT = 1800;
export const referenceUrl = z
  .string()
  .max(REFERENCE_URL_LIMIT)
  .refine((value) => {
    // Only embedded, signature-checked PNG/JPEG. Browser imports are re-encoded.
    const [header, body, extra] = value.split(",");
    if (
      !body ||
      extra !== undefined ||
      body.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(body)
    )
      return false;
    if (
      header !== "data:image/png;base64" &&
      header !== "data:image/jpeg;base64"
    )
      return false;
    const raster = rasterDimensions(
      Uint8Array.from(atob(body), (char) => char.charCodeAt(0)),
    );
    return (
      !!raster &&
      header === `data:image/${raster.format};base64` &&
      raster.width > 0 &&
      raster.height > 0 &&
      Math.max(raster.width, raster.height) <= REFERENCE_PIXEL_LIMIT
    );
  }, "Expected an embedded PNG or JPEG image.");

const referenceSchema = z.strictObject({
  id,
  name: label,
  url: referenceUrl,
  origin: point,
  widthMm: size,
  heightMm: size,
  rotation: z.number().min(-360).max(360),
  opacity: z.number().min(0).max(1),
  visible: z.boolean(),
  locked: z.boolean(),
});

export const architecturalFields = {
  openings: z.array(openingSchema).max(2000),
  annotations: z.array(annotationSchema).max(2000),
  roomStyles: z.array(roomStyleSchema).max(1000),
  references: z.array(referenceSchema).max(REFERENCE_LIMIT),
};

export function emptyArchitecture() {
  return { openings: [], annotations: [], roomStyles: [], references: [] };
}

export type Opening = z.infer<typeof openingSchema>;
export type Annotation = z.infer<typeof annotationSchema>;
export type RoomStyle = z.infer<typeof roomStyleSchema>;
export type ReferenceImage = z.infer<typeof referenceSchema>;
