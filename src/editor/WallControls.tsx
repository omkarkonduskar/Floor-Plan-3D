import { angle, distance, endpoint } from "../domain/geometry/plan";
import type { PlanPoint } from "../domain/geometry/coordinates";
import type { WallSegment } from "../domain/project/walls";
import type { FormEvent } from "react";

export function displayLength(mm: number, factor: number) {
  return Number((mm / factor).toFixed(6));
}

interface Fields {
  start: PlanPoint;
  end: PlanPoint;
  thicknessMm: number;
  heightMm: number;
}

interface Props {
  segment?: WallSegment;
  anchor: PlanPoint | null;
  unit: string;
  factor: number;
  defaultHeight: number;
  defaultThickness: number;
  submit: (fields: Fields) => void;
}

export function WallControls({
  segment,
  anchor,
  unit,
  factor,
  defaultHeight,
  defaultThickness,
  submit,
}: Props) {
  const start = segment?.start ?? anchor ?? { x: 0, y: 0 };
  const length = segment ? distance(segment.start, segment.end) : 3000;
  const degrees = segment ? angle(segment) : 0;
  const dimension = (value: number) => displayLength(value, factor);
  const initial = {
    x: dimension(start.x),
    y: dimension(start.y),
    length: dimension(length),
    angle: Number(degrees.toFixed(6)),
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    function number(
      key: string,
      original: number,
      shown: number,
      scale = factor,
    ) {
      if (!data.has(key)) return original;
      const value = Number(data.get(key));
      return value === shown ? original : value * scale;
    }
    const origin = {
      x: number("x", start.x, initial.x),
      y: number("y", start.y, initial.y),
    };
    const wallLength = number("length", length, initial.length);
    const direction = number("angle", degrees, initial.angle, 1);
    let end = endpoint(origin, wallLength, direction);
    if (segment && wallLength === length && direction === degrees) {
      end = {
        x: segment.end.x + origin.x - start.x,
        y: segment.end.y + origin.y - start.y,
      };
    }
    submit({
      start: origin,
      end,
      thicknessMm: number(
        "thickness",
        segment?.wall.thicknessMm ?? defaultThickness,
        dimension(segment?.wall.thicknessMm ?? defaultThickness),
      ),
      heightMm: number(
        "height",
        segment?.wall.heightMm ?? defaultHeight,
        dimension(segment?.wall.heightMm ?? defaultHeight),
      ),
    });
  }

  return (
    <form className="wall-form" onSubmit={onSubmit}>
      <div className="dimension-fields">
        <label>
          Start X ({unit})
          <input
            name="x"
            type="number"
            step="any"
            required
            readOnly={!!anchor}
            defaultValue={initial.x}
          />
        </label>
        <label>
          Start Y ({unit})
          <input
            name="y"
            type="number"
            step="any"
            required
            readOnly={!!anchor}
            defaultValue={initial.y}
          />
        </label>
        <label>
          Length ({unit})
          <input
            name="length"
            type="number"
            step="any"
            min={0}
            required
            defaultValue={initial.length}
          />
        </label>
        <label>
          Angle (°)
          <input
            name="angle"
            type="number"
            step="any"
            required
            defaultValue={initial.angle}
          />
        </label>
        {segment && (
          <>
            <label>
              Thickness ({unit})
              <input
                name="thickness"
                type="number"
                step="any"
                min={0}
                required
                defaultValue={dimension(segment.wall.thicknessMm)}
              />
            </label>
            <label>
              Height ({unit})
              <input
                name="height"
                type="number"
                step="any"
                min={0}
                required
                defaultValue={dimension(segment.wall.heightMm ?? defaultHeight)}
              />
            </label>
          </>
        )}
      </div>
      <button className="primary-control" type="submit">
        {segment ? "Apply wall changes" : "Add exact wall"}
      </button>
    </form>
  );
}
