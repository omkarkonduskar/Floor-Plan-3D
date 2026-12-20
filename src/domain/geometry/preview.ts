import type { Polygon } from "polygon-clipping";
import { planToWorld } from "./coordinates";
import type { WorldPoint } from "./coordinates";
import type { Room } from "./rooms";
import type { Floor, WallSegment } from "../project/walls";

export interface WallSolid {
  wallId: string;
  center: WorldPoint;
  length: number;
  height: number;
  thickness: number;
  rotation: number;
}

interface Aperture {
  from: number;
  to: number;
  bottom: number;
  top: number;
}

export function previewWalls(
  floor: Pick<Floor, "openings" | "elevationMm" | "defaultWallHeightMm">,
  segments: WallSegment[],
): WallSolid[] {
  const axes = segments.flatMap(({ wall, start, end }) => {
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    return length > 0
      ? [
          {
            wall,
            start,
            length,
            dx: (end.x - start.x) / length,
            dy: (end.y - start.y) / length,
          },
        ]
      : [];
  });
  const byId = new Map(axes.map((axis) => [axis.wall.id, axis]));
  const openings = floor.openings.flatMap((opening) => {
    const host = byId.get(opening.wallId);
    return host
      ? [
          {
            host,
            x: host.start.x + host.dx * opening.offsetMm,
            y: host.start.y + host.dy * opening.offsetMm,
            halfWidth: opening.widthMm / 2,
            bottom: opening.sillMm,
            top: opening.sillMm + opening.heightMm,
          },
        ]
      : [];
  });

  return axes.flatMap(({ wall, start, length, dx, dy }) => {
    const half = wall.thicknessMm / 2;
    const height = wall.heightMm ?? floor.defaultWallHeightMm;
    const apertures: Aperture[] = [];
    for (const opening of openings) {
      const x = opening.x - start.x;
      const y = opening.y - start.y;
      // Coincident walls contribute to the same physical wall run.
      if (
        opening.host.wall.id !== wall.id &&
        (Math.abs(dx * opening.host.dy - dy * opening.host.dx) > 1e-12 ||
          Math.abs(dx * y - dy * x) > 1e-5)
      )
        continue;
      const offset = x * dx + y * dy;
      const from = Math.max(-half, offset - opening.halfWidth);
      const to = Math.min(length + half, offset + opening.halfWidth);
      if (to > from && opening.bottom < height)
        apertures.push({
          from,
          to,
          bottom: opening.bottom,
          top: Math.min(height, opening.top),
        });
    }
    const cuts = [
      ...new Set([
        -half,
        length + half,
        ...apertures.flatMap(({ from, to }) => [from, to]),
      ]),
    ].sort((a, b) => a - b);
    apertures.sort((a, b) => a.from - b.from);
    const run: WallSolid[] = [];
    function solid(from: number, to: number, bottom: number, top: number) {
      const middle = (from + to) / 2;
      run.push({
        wallId: wall.id,
        center: planToWorld(
          { x: start.x + middle * dx, y: start.y + middle * dy },
          floor.elevationMm + (bottom + top) / 2,
        ),
        length: (to - from) / 1000,
        height: (top - bottom) / 1000,
        thickness: wall.thicknessMm / 1000,
        rotation: -Math.atan2(dy, dx),
      });
    }
    let next = 0;
    let active: Aperture[] = [];
    for (let i = 1; i < cuts.length; i++) {
      const from = cuts[i - 1]!;
      const to = cuts[i]!;
      active = active.filter((opening) => opening.to > from);
      while (apertures[next] && apertures[next]!.from < to) {
        active.push(apertures[next]!);
        next++;
      }
      let bottom = 0;
      for (const aperture of active.sort((a, b) => a.bottom - b.bottom)) {
        if (bottom < aperture.bottom) solid(from, to, bottom, aperture.bottom);
        bottom = Math.max(bottom, aperture.top);
      }
      if (bottom < height) solid(from, to, bottom, height);
    }
    return run;
  });
}

export interface RoomSurface {
  roomKey: string;
  polygon: Polygon;
  floorY: number;
  slabDepth: number;
  ceilingY: number;
}

export function previewSurfaces(
  floor: Pick<
    Floor,
    "roomStyles" | "elevationMm" | "slabThicknessMm" | "defaultWallHeightMm"
  >,
  rooms: Room[],
): RoomSurface[] {
  const styles = new Map(floor.roomStyles.map((style) => [style.key, style]));
  return rooms.flatMap((room) =>
    room.polygons.map((polygon) => ({
      roomKey: room.key,
      polygon,
      floorY: floor.elevationMm / 1000,
      slabDepth: floor.slabThicknessMm / 1000,
      ceilingY:
        (floor.elevationMm +
          (styles.get(room.key)?.ceilingHeightMm ??
            floor.defaultWallHeightMm)) /
        1000,
    })),
  );
}
