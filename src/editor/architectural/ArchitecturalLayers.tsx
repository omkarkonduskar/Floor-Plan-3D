import { angle, distance, endpoint } from "../../domain/geometry/plan";
import type { PlanPoint } from "../../domain/geometry/coordinates";
import { wallFootprint } from "../../domain/geometry/rooms";
import type { Room } from "../../domain/geometry/rooms";
import type { Opening } from "../../domain/project/architecturalSchema";
import type { Floor, WallSegment } from "../../domain/project/walls";

interface Layers {
  floor: Floor;
  segments: WallSegment[];
  rooms: Room[];
  scale: number;
  unit: string;
  factor: number;
  showRooms: boolean;
  showAnnotations: boolean;
  showReferences: boolean;
  points: PlanPoint[];
}

export function formatArea(area: number, factor: number) {
  return Number((area / factor ** 2).toFixed(2));
}

export function roomAreaUnit(unit: string) {
  return unit === "in" || unit === "ft"
    ? { unit: "ft²", factor: 304.8 }
    : { unit: "m²", factor: 1000 };
}

export function ArchitecturalUnderlay({
  floor,
  rooms,
  showRooms,
  showReferences,
}: Pick<Layers, "floor" | "rooms" | "showRooms" | "showReferences">) {
  const styles = new Map(floor.roomStyles.map((style) => [style.key, style]));
  const finishes = new Map(
    floor.finishes.map(({ target, finish }) => [target, finish]),
  );
  return (
    <>
      {showReferences &&
        floor.references
          .filter((image) => image.visible)
          .map((image) => (
            <image
              key={image.id}
              data-reference={image.id}
              href={image.url}
              x={image.origin.x}
              y={image.origin.y}
              width={image.widthMm}
              height={image.heightMm}
              transform={`rotate(${image.rotation} ${image.origin.x} ${image.origin.y})`}
              opacity={image.opacity}
              preserveAspectRatio="none"
              pointerEvents="none"
            />
          ))}
      {showRooms &&
        rooms.map((room) => (
          <path
            key={room.key}
            d={room.polygons
              .flatMap((polygon) =>
                polygon.map(
                  (ring) =>
                    `M ${ring.map((pair) => pair.join(" ")).join(" L ")} Z`,
                ),
              )
              .join(" ")}
            fill={
              finishes.get("floor/" + room.key)?.color ??
              styles.get(room.key)?.color ??
              "#86c8b3"
            }
            fillOpacity={0.3}
            fillRule="evenodd"
            pointerEvents="none"
          />
        ))}
    </>
  );
}

export function WallBody({
  segment,
  start,
  end,
}: {
  segment: WallSegment;
  start: PlanPoint;
  end: PlanPoint;
}) {
  const polygon = wallFootprint({
    ...segment,
    start: { ...segment.start, ...start },
    end: { ...segment.end, ...end },
  });
  return (
    <polygon
      className="architectural-wall"
      points={polygon.map((point) => point.join(",")).join(" ")}
    />
  );
}

export function OpeningCuts({
  floor,
  segments,
  maskId,
}: {
  floor: Floor;
  segments: WallSegment[];
  maskId: string;
}) {
  const walls = new Map(segments.map((segment) => [segment.wall.id, segment]));
  return (
    <mask
      id={maskId}
      maskUnits="userSpaceOnUse"
      x={-30_000_000}
      y={-30_000_000}
      width={60_000_000}
      height={60_000_000}
    >
      <rect
        x={-30_000_000}
        y={-30_000_000}
        width={60_000_000}
        height={60_000_000}
        fill="white"
      />
      {floor.openings.map((item) => {
        const segment = walls.get(item.wallId);
        if (!segment) return null;
        const degrees = angle(segment);
        const center = endpoint(segment.start, item.offsetMm, degrees);
        return (
          <rect
            key={item.id}
            x={-item.widthMm / 2}
            y={-segment.wall.thicknessMm / 2 - 1e-4}
            width={item.widthMm}
            height={segment.wall.thicknessMm + 2e-4}
            fill="black"
            transform={`translate(${center.x} ${center.y}) rotate(${degrees})`}
          />
        );
      })}
    </mask>
  );
}

function openingSymbol(item: Opening, thickness: number) {
  const width = item.widthMm,
    half = width / 2;
  const depth = thickness / 2;
  const rail = Math.min(depth, Math.max(item.frameMm / 2, 10));
  const frame = `M ${-half} ${-depth} V ${depth} M ${half} ${-depth} V ${depth}`;
  if (item.kind === "door") {
    switch (item.style) {
      case "double-hinged":
      case "french":
        return (
          frame +
          ` M ${-half} 0 V ${half} A ${half} ${half} 0 0 0 0 0 M ${half} 0 V ${half} A ${half} ${half} 0 0 1 0 0` +
          (item.style === "french"
            ? ` M ${-half} ${half * 0.65} h ${half * 0.2} M ${half} ${half * 0.65} h ${-half * 0.2}`
            : "")
        );
      case "sliding":
        return (
          frame +
          ` M ${-half} ${-rail} H ${half * 0.25} M ${-half * 0.25} ${rail} H ${half}`
        );
      case "pocket":
        return (
          frame + ` M ${-half} 0 H 0 M 0 ${-rail} H ${half} V ${rail} H 0 Z`
        );
      case "bi-fold":
        return (
          frame +
          ` M ${-half} 0 L ${-half * 0.3} ${half * 0.6} 0 0 ${half * 0.3} ${half * 0.6} ${half} 0`
        );
      default:
        return (
          frame + ` M ${-half} 0 V ${width} A ${width} ${width} 0 0 0 ${half} 0`
        );
    }
  }
  const glass =
    frame + ` M ${-half} ${-rail} H ${half} M ${-half} ${rail} H ${half}`;
  switch (item.style) {
    case "sliding":
      return (
        frame + ` M ${-half} ${-rail} H ${rail} M ${-rail} ${rail} H ${half}`
      );
    case "casement":
      return glass + ` M ${-half} 0 L ${-half * 0.3} ${half * 0.45} ${half} 0`;
    case "double-casement":
      return (
        glass +
        ` M ${-half} 0 L ${-half * 0.55} ${half * 0.35} 0 0 ${half * 0.55} ${half * 0.35} ${half} 0`
      );
    case "bay":
      return (
        glass +
        ` M ${-half} ${rail} L ${-half * 0.65} ${half * 0.55} ${half * 0.65} ${half * 0.55} ${half} ${rail}`
      );
    case "awning":
      return glass + ` M ${-half * 0.7} 0 L 0 ${half * 0.45} ${half * 0.7} 0`;
    case "picture":
      return glass + ` M ${-half} 0 H ${half}`;
    default:
      return glass;
  }
}

export function ArchitecturalOverlay({
  floor,
  segments,
  rooms,
  scale,
  unit,
  factor,
  points,
  showAnnotations,
  showRooms,
}: Layers) {
  const walls = new Map(segments.map((segment) => [segment.wall.id, segment]));
  const roomStyles = new Map(
    floor.roomStyles.map((style) => [style.key, style]),
  );
  const areaUnit = roomAreaUnit(unit);
  return (
    <>
      {floor.openings.map((item) => {
        const host = walls.get(item.wallId);
        if (!host) return null;
        const degrees = angle(host);
        const center = endpoint(host.start, item.offsetMm, degrees);
        return (
          <g
            key={item.id}
            data-opening={item.id}
            transform={`translate(${center.x} ${center.y}) rotate(${degrees}) scale(${item.hinge === "right" ? -1 : 1} ${item.side})`}
          >
            <path
              fill="none"
              stroke={item.color}
              strokeWidth={1.65 / scale}
              d={openingSymbol(item, host.wall.thicknessMm)}
              pointerEvents="none"
            />
            <rect
              x={-item.widthMm / 2}
              y={-Math.max(host.wall.thicknessMm / 2, 7 / scale)}
              width={item.widthMm}
              height={Math.max(host.wall.thicknessMm, 14 / scale)}
              fill="transparent"
            />
          </g>
        );
      })}
      {showRooms &&
        rooms.map((room, index) => {
          const style = roomStyles.get(room.key);
          const location = style?.labelPoint ?? room.anchor;
          return (
            <text
              key={room.key}
              className="architectural-label"
              x={location.x}
              y={location.y}
              fontSize={13 / scale}
              textAnchor="middle"
            >
              <tspan x={location.x}>{style?.name ?? `Room ${index + 1}`}</tspan>
              <tspan x={location.x} dy={15 / scale}>
                {formatArea(room.areaMm2, areaUnit.factor)} {areaUnit.unit}
              </tspan>
            </text>
          );
        })}
      {showAnnotations &&
        floor.annotations
          .filter((item) => item.visible)
          .map((item) => {
            if ("text" in item)
              return (
                <text
                  key={item.id}
                  className="architectural-label"
                  x={item.point.x}
                  y={item.point.y}
                  fontSize={item.size / scale}
                >
                  {item.text}
                </text>
              );
            const segment =
              item.kind === "wall-dimension" ? walls.get(item.wallId) : item;
            if (!segment) return null;
            const { start, end } = segment;
            if (item.kind === "reference-line")
              return (
                <line
                  key={item.id}
                  className="reference-line"
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  strokeWidth={1 / scale}
                  strokeDasharray={`${5 / scale} ${4 / scale}`}
                />
              );
            const degrees = angle(segment);
            const a = endpoint(start, item.offsetMm, degrees + 90);
            const b = endpoint(end, item.offsetMm, degrees + 90);
            return (
              <g key={item.id} className="dimension-mark">
                <path
                  fill="none"
                  strokeWidth={1.1 / scale}
                  d={`M ${start.x} ${start.y} L ${a.x} ${a.y} L ${b.x} ${b.y} L ${end.x} ${end.y}`}
                />
                <circle cx={a.x} cy={a.y} r={2 / scale} />
                <circle cx={b.x} cy={b.y} r={2 / scale} />
                <text
                  className="architectural-label"
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 5 / scale}
                  textAnchor="middle"
                  fontSize={item.size / scale}
                >
                  {(distance(start, end) / factor).toFixed(item.decimals)}{" "}
                  {unit}
                </text>
              </g>
            );
          })}
      {points.map((point, index) => (
        <circle
          key={index}
          className="draft-anchor"
          cx={point.x}
          cy={point.y}
          r={5 / scale}
        />
      ))}
    </>
  );
}
