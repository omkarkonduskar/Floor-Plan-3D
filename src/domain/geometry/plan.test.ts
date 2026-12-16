import { describe, expect, it } from "vitest";
import { angle, distance, endpoint, snapPoint } from "./plan";

const horizontal = { start: { x: 0, y: 0 }, end: { x: 4000, y: 0 } };
const vertical = { start: { x: 1000, y: -400 }, end: { x: 1000, y: 1600 } };

describe("plan geometry", () => {
  it("constructs exact lengths and clockwise plan angles", () => {
    const start = { x: -250, y: 100 };
    const end = endpoint(start, 2250, 45);
    expect(distance(start, end)).toBeCloseTo(2250, 8);
    expect(angle({ start, end })).toBeCloseTo(45, 8);
    expect(end.y).toBeGreaterThan(start.y);
  });

  it.each([
    [{ x: 11, y: 9 }, "Endpoint", { x: 0, y: 0 }],
    [{ x: 1990, y: 12 }, "Midpoint", { x: 2000, y: 0 }],
    [{ x: 1013, y: 9 }, "Intersection", { x: 1000, y: 0 }],
    [{ x: 1515, y: -10 }, "Wall", { x: 1515, y: 0 }],
    [{ x: 2490, y: 505 }, "Grid", { x: 2500, y: 500 }],
  ] as const)("snaps %j to the nearby %s", (point, kind, expected) => {
    const result = snapPoint(point, [horizontal, vertical], 500, 30);
    expect(result.kind).toBe(kind);
    expect(result.point.x).toBeCloseTo(expected.x, 8);
    expect(result.point.y).toBeCloseTo(expected.y, 8);
  });

  it("leaves a point outside the snap radius unchanged", () => {
    expect(snapPoint({ x: 1450, y: 113 }, [horizontal], 500, 30)).toEqual({
      point: { x: 1450, y: 113 },
    });
  });
});
