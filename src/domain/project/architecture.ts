import type { PlanPoint } from "../geometry/coordinates";
import { distance, isPlanPoint } from "../geometry/plan";
import type {
  Annotation,
  Opening,
  ReferenceImage,
  RoomStyle,
} from "./architecturalSchema";
import type { Floor, WallSegment } from "./walls";

const EPSILON = 1e-5;

export function updateEntity<T extends { id: string }>(items: T[], item: T) {
  return items.some((value) => value.id === item.id)
    ? items.map((value) => (value.id === item.id ? item : value))
    : [...items, item];
}

export function openingOffset(wall: WallSegment, point: PlanPoint) {
  const length = distance(wall.start, wall.end);
  return (
    ((point.x - wall.start.x) * (wall.end.x - wall.start.x) +
      (point.y - wall.start.y) * (wall.end.y - wall.start.y)) /
    length
  );
}

export function newOpening(
  kind: Opening["kind"],
  wall: WallSegment,
  offsetMm: number,
): Opening {
  const length = distance(wall.start, wall.end);
  const widthMm = Math.min(kind === "door" ? 900 : 1200, length - 20);
  if (widthMm < 100) throw new Error("This wall is too short for an opening.");
  const common = {
    id: crypto.randomUUID(),
    wallId: wall.wall.id,
    widthMm,
    offsetMm: Math.max(widthMm / 2, Math.min(length - widthMm / 2, offsetMm)),
    frameMm: 25,
    side: 1 as const,
    hinge: "left" as const,
    material: "Painted frame",
    color: "#285a72",
  };
  return kind === "door"
    ? { ...common, kind, style: "single-hinged", heightMm: 2100, sillMm: 0 }
    : { ...common, kind, style: "fixed", heightMm: 1200, sillMm: 900 };
}

export function validateArchitecturalGeometry(floor: Floor) {
  const walls = new Map(floor.walls.map((wall) => [wall.id, wall]));
  const nodes = new Map(floor.nodes.map((node) => [node.id, node]));
  const placed: { center: PlanPoint; direction: PlanPoint; widthMm: number }[] =
    [];
  for (const opening of floor.openings) {
    const host = walls.get(opening.wallId);
    const start = host && nodes.get(host.startNodeId);
    const end = host && nodes.get(host.endNodeId);
    if (!host || !start || !end)
      throw new Error("An opening needs a host wall.");
    const length = distance(start, end);
    if (
      opening.offsetMm - opening.widthMm / 2 < -EPSILON ||
      opening.offsetMm + opening.widthMm / 2 > length + EPSILON
    )
      throw new Error("The opening must fit between the wall endpoints.");
    if (
      opening.heightMm + opening.sillMm >
      (host.heightMm ?? floor.defaultWallHeightMm) + EPSILON
    )
      throw new Error("The opening and sill must fit within the wall height.");
    if (opening.kind === "door" && opening.sillMm !== 0)
      throw new Error("Doors use a sill height of zero.");
    if (opening.frameMm * 2 >= Math.min(opening.widthMm, opening.heightMm))
      throw new Error("The frame is too thick for this opening.");
    const direction = {
      x: (end.x - start.x) / length,
      y: (end.y - start.y) / length,
    };
    const center = {
      x: start.x + direction.x * opening.offsetMm,
      y: start.y + direction.y * opening.offsetMm,
    };
    if (
      placed.some((other) => {
        if (
          Math.abs(
            direction.x * other.direction.y - direction.y * other.direction.x,
          ) > 1e-12
        )
          return false;
        const x = other.center.x - center.x;
        const y = other.center.y - center.y;
        return (
          Math.abs(direction.x * y - direction.y * x) <= EPSILON &&
          Math.abs(direction.x * x + direction.y * y) <
            (opening.widthMm + other.widthMm) / 2 - EPSILON
        );
      })
    )
      throw new Error("Openings on coincident wall spans cannot overlap.");
    placed.push({ center, direction, widthMm: opening.widthMm });
  }
  for (const item of floor.annotations) {
    if ("start" in item && distance(item.start, item.end) < 1 - EPSILON)
      throw new Error("The annotation needs two points at least 1 mm apart.");
  }
}

export function putOpening(floor: Floor, opening: Opening) {
  const next = { ...floor, openings: updateEntity(floor.openings, opening) };
  validateArchitecturalGeometry(next);
  return next;
}

export function putAnnotation(floor: Floor, item: Annotation) {
  const next = { ...floor, annotations: updateEntity(floor.annotations, item) };
  validateArchitecturalGeometry(next);
  return next;
}

export function putRoomStyle(floor: Floor, style: RoomStyle) {
  return {
    ...floor,
    roomStyles: [
      ...floor.roomStyles.filter((old) => old.key !== style.key),
      style,
    ],
  };
}

export function calibrateReference(
  image: ReferenceImage,
  start: PlanPoint,
  end: PlanPoint,
  actualMm: number,
): ReferenceImage {
  if (image.locked)
    throw new Error("Unlock the reference image before calibrating it.");
  const measured = distance(start, end);
  if (measured < 1 - EPSILON || !Number.isFinite(actualMm) || actualMm <= 0)
    throw new Error(
      "Choose distinct calibration points and a positive distance.",
    );
  const ratio = actualMm / measured;
  const origin = {
    x: start.x + (image.origin.x - start.x) * ratio,
    y: start.y + (image.origin.y - start.y) * ratio,
  };
  const widthMm = image.widthMm * ratio;
  const heightMm = image.heightMm * ratio;
  if (
    !isPlanPoint(origin) ||
    Math.max(widthMm, heightMm) > 10_000_000 ||
    Math.min(widthMm, heightMm) <= 0
  )
    throw new Error(
      "The calibrated reference is outside the supported size or coordinate range.",
    );
  return { ...image, origin, widthMm, heightMm };
}

export function onReference(image: ReferenceImage, point: PlanPoint) {
  const radians = (image.rotation * Math.PI) / 180;
  const dx = point.x - image.origin.x;
  const dy = point.y - image.origin.y;
  const x = dx * Math.cos(radians) + dy * Math.sin(radians);
  const y = -dx * Math.sin(radians) + dy * Math.cos(radians);
  return (
    x >= -EPSILON &&
    y >= -EPSILON &&
    x <= image.widthMm + EPSILON &&
    y <= image.heightMm + EPSILON
  );
}
