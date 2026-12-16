import type { FormEvent } from "react";
import { distance } from "../../domain/geometry/plan";
import type { WallSegment } from "../../domain/project/walls";

interface Props {
  wall: WallSegment;
  segments: WallSegment[];
  unit: string;
  factor: number;
  disabled: boolean;
  split: (offsetMm: number) => void;
  join: (wallId: string) => void;
}

export function WallOperations({
  wall,
  segments,
  unit,
  factor,
  disabled,
  split,
  join,
}: Props) {
  const neighbours = segments
    .map((segment, index) => ({ segment, index }))
    .filter(
      ({ segment }) =>
        segment.wall.id !== wall.wall.id &&
        [segment.start.id, segment.end.id].some(
          (id) => id === wall.start.id || id === wall.end.id,
        ),
    );
  function onSplit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    split(Number(new FormData(event.currentTarget).get("distance")) * factor);
  }
  function onJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    join(String(new FormData(event.currentTarget).get("wall") ?? ""));
  }
  return (
    <fieldset disabled={disabled} className="wall-operations">
      <form
        onSubmit={onSplit}
        key={`${wall.wall.id}-${unit}-${wall.start.x}-${wall.start.y}-${wall.end.x}-${wall.end.y}`}
      >
        <label>
          Split distance ({unit})
          <input
            name="distance"
            type="number"
            step="any"
            required
            defaultValue={Number(
              (distance(wall.start, wall.end) / (2 * factor)).toFixed(8),
            )}
          />
        </label>
        <button type="submit">Split wall</button>
      </form>
      {neighbours.length > 0 && (
        <form onSubmit={onJoin} key={wall.wall.id}>
          <label>
            Join with
            <select name="wall" required>
              {neighbours.map(({ segment, index }) => (
                <option key={segment.wall.id} value={segment.wall.id}>
                  Wall {index + 1}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Join walls</button>
        </form>
      )}
    </fieldset>
  );
}
