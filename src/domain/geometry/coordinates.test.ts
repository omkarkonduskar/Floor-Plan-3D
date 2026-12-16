import { expect, it } from "vitest";
import { planToWorld, worldToPlan } from "./coordinates";

it("maps signed plan coordinates and floor elevation to the documented axes in metres", () => {
  expect(planToWorld({ x: -1250, y: 2750 }, 3300)).toEqual({
    x: -1.25,
    y: 3.3,
    z: 2.75,
  });
});

it("round-trips fractional millimetres and negative elevation", () => {
  const point = { x: 25.4, y: -42.7 };
  const result = worldToPlan(planToWorld(point, -125.25));
  expect(result.x).toBeCloseTo(point.x, 9);
  expect(result.y).toBeCloseTo(point.y, 9);
  expect(result.elevationMm).toBeCloseTo(-125.25, 9);
});
