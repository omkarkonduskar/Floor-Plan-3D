import type { PlanPoint } from "./coordinates";
import { distance, MIN_WALL_MM } from "./plan";
import type { WallSegment } from "../project/walls";

export const JUNCTION_EPSILON = 0.00001;
interface Edge {
  a: number;
  b: number;
  wallIds: string[];
}
interface Graph {
  vertices: PlanPoint[];
  edges: Edge[];
}
interface Vector {
  x: number;
  y: number;
}

function between(a: PlanPoint, b: PlanPoint): Vector {
  return { x: b.x - a.x, y: b.y - a.y };
}
function cross(a: Vector, b: Vector) {
  return a.x * b.y - a.y * b.x;
}
function dot(a: Vector, b: Vector) {
  return a.x * b.x + a.y * b.y;
}
export function interpolate(a: PlanPoint, b: PlanPoint, t: number): PlanPoint {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function intersectsBounds(a: WallSegment, b: WallSegment) {
  return (["x", "y"] as const).every(
    (axis) =>
      Math.max(a.start[axis], a.end[axis]) + JUNCTION_EPSILON >=
        Math.min(b.start[axis], b.end[axis]) &&
      Math.max(b.start[axis], b.end[axis]) + JUNCTION_EPSILON >=
        Math.min(a.start[axis], a.end[axis]),
  );
}

export function buildTopology(segments: WallSegment[]): Graph {
  const walls = segments
    .map((segment) => ({
      segment,
      vector: between(segment.start, segment.end),
      length: distance(segment.start, segment.end),
      parameters: [0, 1],
    }))
    .filter((wall) => wall.length >= MIN_WALL_MM - 1e-6);
  function record(wall: (typeof walls)[number], parameter: number) {
    const tolerance = JUNCTION_EPSILON / wall.length;
    if (parameter >= -tolerance && parameter <= 1 + tolerance)
      wall.parameters.push(Math.max(0, Math.min(1, parameter)));
  }

  for (const [i, a] of walls.entries()) {
    for (let j = i + 1; j < walls.length; j++) {
      const b = walls[j];
      if (!b || !intersectsBounds(a.segment, b.segment)) continue;
      const difference = between(a.segment.start, b.segment.start);
      const determinant = cross(a.vector, b.vector);
      if (Math.abs(determinant) > 1e-12 * a.length * b.length) {
        const t = cross(difference, b.vector) / determinant;
        const u = cross(difference, a.vector) / determinant;
        if (
          t < -JUNCTION_EPSILON / a.length ||
          t > 1 + JUNCTION_EPSILON / a.length ||
          u < -JUNCTION_EPSILON / b.length ||
          u > 1 + JUNCTION_EPSILON / b.length
        )
          continue;
        record(a, t);
        record(b, u);
      } else if (
        Math.abs(cross(difference, a.vector)) / a.length <=
        JUNCTION_EPSILON
      ) {
        for (const point of [b.segment.start, b.segment.end]) {
          record(
            a,
            dot(between(a.segment.start, point), a.vector) / a.length ** 2,
          );
        }
        for (const point of [a.segment.start, a.segment.end]) {
          record(
            b,
            dot(between(b.segment.start, point), b.vector) / b.length ** 2,
          );
        }
      }
    }
  }

  const vertices: PlanPoint[] = [];
  const buckets = new Map<string, number[]>();
  const edges = new Map<string, Edge>();
  function vertex(point: PlanPoint) {
    const x = Math.floor(point.x / JUNCTION_EPSILON);
    const y = Math.floor(point.y / JUNCTION_EPSILON);
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        const match = buckets.get(`${x + dx}/${y + dy}`)?.find((index) => {
          const existing = vertices[index];
          return existing && distance(existing, point) <= JUNCTION_EPSILON;
        });
        if (match !== undefined) return match;
      }
    const index = vertices.length;
    vertices.push(point);
    const key = `${x}/${y}`;
    buckets.set(key, [...(buckets.get(key) ?? []), index]);
    return index;
  }

  for (const { segment, parameters, length } of walls) {
    parameters.sort((a, b) => a - b);
    let previous = 0;
    for (const next of parameters) {
      if ((next - previous) * length <= JUNCTION_EPSILON) continue;
      const a = vertex(interpolate(segment.start, segment.end, previous));
      const b = vertex(interpolate(segment.start, segment.end, next));
      previous = next;
      if (a === b) continue;
      const key = a < b ? `${a}:${b}` : `${b}:${a}`;
      const edge = edges.get(key);
      if (edge) edge.wallIds.push(segment.wall.id);
      else edges.set(key, { a, b, wallIds: [segment.wall.id] });
      if (edges.size > 40_000)
        throw new Error(
          "Too many intersections to calculate rooms on this floor.",
        );
    }
  }
  return { vertices, edges: [...edges.values()] };
}

export function signedArea(points: PlanPoint[]) {
  const origin = points[0];
  if (!origin) return 0;
  return points.reduce((area, a, index) => {
    const b = points[(index + 1) % points.length];
    return b ? area + cross(between(origin, a), between(origin, b)) / 2 : area;
  }, 0);
}

export function boundedFaces(graph: Graph) {
  const { edges, vertices } = graph;
  const neighbours: { to: number; edge: number }[][] = vertices.map(() => []);
  edges.forEach(({ a, b }, edge) => {
    neighbours[a]?.push({ to: b, edge });
    neighbours[b]?.push({ to: a, edge });
  });
  // Tarjan bridge pass. Open branches cannot create room faces.
  const bridges = new Set<number>();
  const entered = vertices.map(() => -1);
  const low = [...entered];
  let clock = 0;
  function visit(start: number) {
    const stack = [{ node: start, parent: -1, parentEdge: -1, next: 0 }];
    entered[start] = low[start] = clock++;
    while (stack.length) {
      const head = stack[stack.length - 1];
      if (!head) break;
      const link = neighbours[head.node]?.[head.next++];
      if (!link) {
        stack.pop();
        if (head.parent < 0) continue;
        if ((low[head.node] ?? 0) > (entered[head.parent] ?? 0))
          bridges.add(head.parentEdge);
        low[head.parent] = Math.min(low[head.parent] ?? 0, low[head.node] ?? 0);
      } else if (link.edge !== head.parentEdge) {
        if (entered[link.to] === -1) {
          entered[link.to] = low[link.to] = clock++;
          stack.push({
            node: link.to,
            parent: head.node,
            parentEdge: link.edge,
            next: 0,
          });
        } else {
          low[head.node] = Math.min(low[head.node] ?? 0, entered[link.to] ?? 0);
        }
      }
    }
  }
  vertices.forEach((_, index) => {
    if (entered[index] === -1) visit(index);
  });

  const rings = neighbours.map((links, index) => {
    const center = vertices[index] as PlanPoint;
    const bearing = (to: number) => {
      const point = vertices[to] as PlanPoint;
      return Math.atan2(point.y - center.y, point.x - center.x);
    };
    return links
      .filter((link) => !bridges.has(link.edge))
      .sort((a, b) => bearing(a.to) - bearing(b.to));
  });
  const orders = rings.map(
    (links) => new Map(links.map((link, order) => [link.to, order])),
  );
  const visited = new Set<string>();
  const faces: { points: PlanPoint[]; wallIds: string[]; area: number }[] = [];
  rings.forEach((links, from) =>
    links.forEach((link) => {
      let a = from,
        b = link.to;
      const points: PlanPoint[] = [];
      const ids = new Set<string>();
      const first = `${a}:${b}`;
      while (!visited.has(`${a}:${b}`)) {
        visited.add(`${a}:${b}`);
        const point = vertices[a];
        const order = orders[b]?.get(a);
        const nextRing = rings[b];
        if (!point || order === undefined || !nextRing) break;
        const reverse = nextRing[order];
        const next = nextRing[(order + nextRing.length - 1) % nextRing.length];
        if (!reverse || !next) break;
        points.push(point);
        edges[reverse.edge]?.wallIds.forEach((id) => ids.add(id));
        [a, b] = [b, next.to];
        if (`${a}:${b}` === first) {
          const area = signedArea(points);
          if (points.length >= 3 && area > 1)
            faces.push({ points, wallIds: [...ids].sort(), area });
          break;
        }
      }
    }),
  );
  return faces;
}
