export interface PlanPoint {
  x: number;
  y: number;
}

export interface WorldPoint {
  x: number;
  y: number;
  z: number;
}

const millimetresPerMetre = 1000;

export function planToWorld(point: PlanPoint, elevationMm: number): WorldPoint {
  return {
    x: point.x / millimetresPerMetre,
    y: elevationMm / millimetresPerMetre,
    z: point.y / millimetresPerMetre,
  };
}

export function worldToPlan(
  point: WorldPoint,
): PlanPoint & { elevationMm: number } {
  return {
    x: point.x * millimetresPerMetre,
    y: point.z * millimetresPerMetre,
    elevationMm: point.y * millimetresPerMetre,
  };
}
