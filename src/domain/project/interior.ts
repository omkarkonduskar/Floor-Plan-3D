import { z } from "zod";
import clipping from "polygon-clipping";
import type { Polygon, Ring } from "polygon-clipping";
import { wallFootprint } from "../geometry/rooms";
import type { Room } from "../geometry/rooms";
import type { WallSegment } from "./walls";
import { referenceUrl } from "./architecturalSchema";

export const categories = [
  "Living room",
  "Bedroom",
  "Kitchen",
  "Bathroom",
  "Dining",
  "Office",
  "Outdoor",
  "Decor and lighting",
] as const;
// Each part is a normalized box or cylinder in the same local space as its plan symbol.
type Part = [
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  shape?: "round",
];
const slab: Part[] = [
  [0, 0.96, 0, 1, 0.08, 1],
  ...[-0.38, 0.38].flatMap((x) =>
    [-0.38, 0.38].map((z): Part => [x, 0.46, z, 0.11, 0.92, 0.11]),
  ),
];
const seat: Part[] = [
  [0, 0.38, 0, 0.96, 0.22, 0.92],
  [0, 0.69, 0.39, 0.96, 0.62, 0.2],
  [-0.44, 0.54, 0, 0.12, 0.33, 0.95],
  [0.44, 0.54, 0, 0.12, 0.33, 0.95],
  ...[-0.36, 0.36].flatMap((x) =>
    [-0.34, 0.34].map((z): Part => [x, 0.135, z, 0.11, 0.27, 0.11]),
  ),
];
const casework: Part[] = [
  [0, 0.49, 0, 0.98, 0.94, 0.96],
  [0, 0.97, 0, 1, 0.06, 1],
  [0, 0.52, -0.49, 0.17, 0.025, 0.04],
];
const shelf: Part[] = [
  [-0.46, 0.5, 0, 0.08, 1, 1],
  [0.46, 0.5, 0, 0.08, 1, 1],
  ...[0.05, 0.35, 0.65, 0.95].map((y): Part => [0, y, 0, 0.91, 0.07, 1]),
];
const bed: Part[] = [
  [0, 0.21, 0, 1, 0.38, 0.99],
  [0, 0.49, -0.04, 0.95, 0.18, 0.88],
  [0, 0.6, 0.3, 0.72, 0.08, 0.25],
  [0, 0.56, 0.46, 1, 0.88, 0.08],
];
const basin: Part[] = [
  [0, 0.22, 0, 0.65, 0.43, 0.64, "round"],
  [0, 0.51, 0, 0.98, 0.13, 0.96, "round"],
  [-0.42, 0.73, 0, 0.12, 0.55, 0.88],
  [0.42, 0.56, 0, 0.12, 0.19, 0.88],
  [0, 0.56, 0.43, 0.85, 0.19, 0.1],
  [0, 0.56, -0.43, 0.85, 0.19, 0.1],
];
const lamp: Part[] = [
  [0, 0.025, 0, 0.82, 0.05, 0.82, "round"],
  [0, 0.44, 0, 0.12, 0.85, 0.12, "round"],
  [0, 0.87, 0, 1, 0.26, 1, "round"],
];
type Entry = [
  name: string,
  category: number,
  width: number,
  depth: number,
  height: number,
  parts: Part[],
  surface?: "floor" | "wall" | "ceiling",
  lit?: boolean,
];
const entries: Record<string, Entry> = {
  sofa: ["Sofa", 0, 2200, 900, 900, seat],
  sectional: [
    "Sectional sofa",
    0,
    2800,
    1700,
    900,
    [...seat, [0.24, 0.34, -0.29, 0.48, 0.27, 0.41]],
  ],
  armchair: ["Armchair", 0, 880, 850, 950, seat],
  coffee: ["Coffee table", 0, 1100, 600, 450, slab],
  tv: ["TV unit", 0, 1600, 420, 540, casework],
  bookcase: ["Bookshelf", 0, 850, 320, 1900, shelf],
  side: ["Side table", 0, 470, 470, 620, slab],
  single: ["Single bed", 1, 1000, 2050, 1050, bed],
  double: ["Double bed", 1, 1420, 2050, 1050, bed],
  queen: ["Queen bed", 1, 1630, 2150, 1100, bed],
  king: ["King bed", 1, 1900, 2150, 1150, bed],
  wardrobe: ["Wardrobe", 1, 1450, 610, 2100, casework],
  dresser: ["Dressing table", 1, 1100, 500, 800, slab],
  bedside: ["Bedside table", 1, 470, 450, 580, casework],
  cabinet: ["Base cabinet", 2, 600, 650, 900, casework],
  wallcab: ["Wall cabinet", 2, 600, 350, 670, casework, "wall"],
  counter: ["Countertop", 2, 1400, 620, 65, [[0, 0.5, 0, 1, 1, 1]], "wall"],
  island: ["Kitchen island", 2, 1700, 900, 920, casework],
  sink: ["Sink", 2, 620, 510, 320, basin, "wall"],
  fridge: ["Refrigerator", 2, 760, 710, 1900, casework],
  oven: ["Oven", 2, 600, 600, 630, casework],
  cooktop: [
    "Cooktop",
    2,
    600,
    520,
    80,
    [
      [0, 0.4, 0, 1, 0.8, 1],
      [-0.23, 0.85, 0.22, 0.28, 0.3, 0.29, "round"],
      [0.23, 0.85, -0.22, 0.31, 0.3, 0.33, "round"],
    ],
    "wall",
  ],
  dishwasher: ["Dishwasher", 2, 600, 620, 850, casework],
  toilet: ["Toilet", 3, 430, 690, 790, basin],
  washbasin: ["Washbasin", 3, 580, 490, 890, basin],
  bath: ["Bathtub", 3, 1690, 750, 590, basin],
  shower: [
    "Shower enclosure",
    3,
    900,
    900,
    2050,
    [
      [0, 0.02, 0, 1, 0.04, 1],
      [-0.48, 0.5, 0, 0.04, 1, 1],
      [0, 0.5, 0.48, 1, 1, 0.04],
      [0.48, 0.5, 0, 0.04, 1, 1],
    ],
  ],
  vanity: ["Bathroom cabinet", 3, 730, 480, 870, casework],
  mirror: ["Mirror", 3, 610, 50, 740, [[0, 0.5, 0, 1, 1, 0.8]], "wall"],
  dining: ["Dining table", 4, 1600, 860, 760, slab],
  chair: ["Dining chair", 4, 490, 510, 930, seat],
  bench: ["Bench", 4, 1400, 420, 460, slab],
  sideboard: ["Sideboard", 4, 1500, 450, 820, casework],
  stool: ["Bar stool", 4, 420, 420, 760, slab],
  desk: ["Desk", 5, 1400, 650, 760, slab],
  office: ["Office chair", 5, 640, 640, 1050, seat],
  shelves: ["Shelving unit", 5, 910, 370, 1750, shelf],
  filing: ["Filing cabinet", 5, 455, 560, 980, casework],
  computer: ["Computer table", 5, 1180, 640, 750, slab],
  patio: ["Patio chair", 6, 590, 610, 910, seat],
  garden: ["Garden table", 6, 1200, 1200, 740, slab],
  planter: [
    "Planter",
    6,
    530,
    530,
    610,
    [
      [0, 0.39, 0, 0.96, 0.78, 0.96, "round"],
      [0, 0.71, 0, 0.77, 0.07, 0.77, "round"],
    ],
  ],
  gardenbench: ["Garden bench", 6, 1600, 570, 830, seat],
  sculpture: [
    "Garden sculpture",
    6,
    480,
    480,
    1200,
    [
      [0, 0.12, 0, 1, 0.24, 1],
      [0, 0.57, 0, 0.68, 0.82, 0.64, "round"],
    ],
  ],
  plant: [
    "Indoor plant",
    7,
    580,
    580,
    1000,
    [
      [0, 0.18, 0, 0.67, 0.36, 0.67, "round"],
      [0, 0.52, 0, 0.13, 0.63, 0.13, "round"],
      [-0.17, 0.72, 0, 0.52, 0.25, 0.63, "round"],
      [0.16, 0.86, 0.09, 0.59, 0.22, 0.54, "round"],
    ],
  ],
  rug: ["Rug", 7, 1800, 1200, 18, [[0, 0.5, 0, 1, 1, 1]]],
  curtain: [
    "Curtains",
    7,
    1500,
    155,
    2200,
    [-0.42, -0.25, -0.08, 0.08, 0.25, 0.42].map((x) => [
      x,
      0.5,
      0,
      0.14,
      1,
      0.9,
      "round",
    ]),
    "wall",
  ],
  floorlamp: ["Floor lamp", 7, 380, 380, 1620, lamp, "floor", true],
  tablelamp: ["Table lamp", 7, 250, 250, 510, lamp, "wall", true],
  ceilinglight: [
    "Ceiling light",
    7,
    420,
    420,
    150,
    [[0, 0.5, 0, 1, 1, 1, "round"]],
    "ceiling",
    true,
  ],
  art: [
    "Wall art",
    7,
    700,
    55,
    540,
    [
      [0, 0.5, 0, 1, 1, 1],
      [0, 0.5, -0.08, 0.84, 0.78, 0.85],
    ],
    "wall",
  ],
};
export const catalog = Object.fromEntries(
  Object.entries(entries).map(
    ([
      id,
      [
        name,
        category,
        width,
        depth,
        height,
        parts,
        surface = "floor",
        lit = false,
      ],
    ]) => [
      id,
      {
        id,
        name,
        category: categories[category]!,
        width,
        depth,
        height,
        parts,
        surface,
        lit,
      },
    ],
  ),
);
const range = z.number().finite().min(-10_000_000).max(10_000_000);
const size = z.number().min(1).max(30_000);
export const materialKinds = [
  "Wood",
  "Marble",
  "Ceramic tile",
  "Porcelain tile",
  "Carpet",
  "Concrete",
  "Brick",
  "Stone",
  "Plaster",
  "Paint",
  "Metal",
  "Glass",
  "Fabric",
  "Laminate",
] as const;
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const finishSchema = z.strictObject({
  kind: z.enum(materialKinds),
  color,
  roughness: z.number().min(0).max(1),
  metalness: z.number().min(0).max(1),
  opacity: z.number().min(0.1).max(1),
  repeat: z.number().min(0.1).max(32),
  rotation: z.number().min(-360).max(360),
  image: referenceUrl.optional(),
});
export type Finish = z.infer<typeof finishSchema>;
const colors = [
  "#95673f",
  "#e4e6e8",
  "#849d9a",
  "#dfd3ba",
  "#987e78",
  "#99a1a2",
  "#ab6251",
  "#969283",
  "#e9e3d7",
  "#d7ddc9",
  "#b1bbbe",
  "#c3e3ed",
  "#8d9d87",
  "#bc9b76",
];
export function defaultFinish(kind: Finish["kind"] = "Wood"): Finish {
  return {
    kind,
    color: colors[materialKinds.indexOf(kind)]!,
    roughness: kind === "Glass" ? 0.15 : 0.72,
    metalness: kind === "Metal" ? 0.8 : 0,
    opacity: kind === "Glass" ? 0.5 : 1,
    repeat: 2,
    rotation: 0,
  };
}
export const furnishingSchema = z.strictObject({
  id: z.uuid(),
  asset: z
    .string()
    .refine((id) => Object.hasOwn(catalog, id), "Unknown furniture asset"),
  x: range,
  y: range,
  angle: z.number().min(-360).max(360),
  width: size,
  depth: size,
  height: size,
  elevation: range,
  finish: finishSchema,
});
export type Furnishing = z.infer<typeof furnishingSchema>;
const surfaceKey = z
  .string()
  .min(1)
  .max(38_100)
  .regex(/^(walls|wall\/.+|floor\/.+|ceiling\/.+)$/);
export const interiorFields = {
  furniture: z.array(furnishingSchema).max(300),
  finishes: z
    .array(z.strictObject({ target: surfaceKey, finish: finishSchema }))
    .max(300),
  lighting: z.strictObject({
    preset: z.enum(["daylight", "warm", "overcast"]),
    brightness: z.number().min(0.1).max(3),
    lamps: z.boolean(),
  }),
};
export const emptyInterior = () => ({
  furniture: [],
  finishes: [],
  lighting: { preset: "daylight" as const, brightness: 1, lamps: true },
});
export type Lighting = z.infer<typeof interiorFields.lighting>;
export function footprint(item: Furnishing): Ring {
  const t = (item.angle * Math.PI) / 180,
    cos = Math.cos(t),
    sin = Math.sin(t);
  return [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ].map(([u, v]) => {
    const x = u! * item.width,
      y = v! * item.depth;
    return [item.x + x * cos - y * sin, item.y + x * sin + y * cos];
  });
}
export function placementWarnings(
  item: Furnishing,
  furniture: Furnishing[],
  walls: WallSegment[],
  rooms: Room[],
  doors: { wallId: string; offsetMm: number; widthMm: number; kind: string }[],
): string[] {
  const shape: Polygon = [footprint(item)];
  const intersects = (ring: Ring) =>
    ring.length > 0 && clipping.intersection(shape, [ring]).length > 0;
  const asset = catalog[item.asset]!;
  const warnings: string[] = [];
  if (walls.some((wall) => intersects(wallFootprint(wall))))
    warnings.push("Intersects a wall.");
  if (
    item.asset !== "rug" &&
    furniture.some(
      (other) =>
        other.id !== item.id &&
        other.asset !== "rug" &&
        item.elevation < other.elevation + other.height &&
        other.elevation < item.elevation + item.height &&
        intersects(footprint(other)),
    )
  )
    warnings.push("Overlaps furniture.");
  if (
    rooms.length &&
    !rooms.some((room) => !clipping.difference(shape, room.polygons).length)
  )
    warnings.push("Extends outside a room.");
  if (item.elevation < 0 || (asset.surface === "floor" && item.elevation > 0))
    warnings.push("Check elevation above the floor.");
  if (
    item.elevation < 2100 &&
    doors.some((door) => {
      const host = walls.find((wall) => wall.wall.id === door.wallId);
      if (!host || door.kind !== "door") return false;
      const dx = host.end.x - host.start.x,
        dy = host.end.y - host.start.y,
        len = Math.hypot(dx, dy);
      return intersects(
        footprint({
          ...item,
          x: host.start.x + (dx * door.offsetMm) / len,
          y: host.start.y + (dy * door.offsetMm) / len,
          angle: (Math.atan2(dy, dx) * 180) / Math.PI,
          width: door.widthMm,
          depth: 1000,
        }),
      );
    })
  )
    warnings.push("Obstructs a doorway clearance zone.");
  return warnings;
}
