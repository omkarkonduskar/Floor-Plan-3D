import { useMemo, useState } from "react";
import type { PlanPoint } from "../../domain/geometry/coordinates";
import { distance, isPlanPoint } from "../../domain/geometry/plan";
import { detectRooms } from "../../domain/geometry/rooms";
import {
  calibrateReference,
  newOpening,
  onReference,
  openingOffset,
  putAnnotation,
  putOpening,
  putRoomStyle,
  updateEntity,
} from "../../domain/project/architecture";
import {
  architecturalFields,
  REFERENCE_LIMIT,
} from "../../domain/project/architecturalSchema";
import type {
  Annotation,
  Opening,
  ReferenceImage,
  RoomStyle,
} from "../../domain/project/architecturalSchema";
import type { ProjectDocument } from "../../domain/project/schema";
import type { Floor, WallSegment } from "../../domain/project/walls";
import type { Tool } from "../PlanCanvas";
import { decodeReference } from "./referenceFiles";

type Target = "opening" | "annotation" | "reference";
type Selection = Record<Target, string | null>;
const initialSelection: Selection = {
  opening: null,
  annotation: null,
  reference: null,
};

interface Options {
  session: number;
  tool: Tool;
  floor: Floor;
  segments: WallSegment[];
  selectedWall: WallSegment | undefined;
  busy: boolean;
  version: { unit: string; factor: number };
  setTool: (value: Tool) => void;
  commit: (update: (current: Floor) => Floor) => boolean;
  prepareEdit: (
    prepare: () => Promise<(project: ProjectDocument) => ProjectDocument>,
  ) => Promise<boolean>;
  report: (message: string, error?: string) => void;
}

export function useArchitecture(options: Options) {
  const {
    session,
    segments,
    floor,
    tool,
    busy,
    report,
    commit,
    selectedWall,
    setTool,
    version,
  } = options;
  const [ui, setUi] = useState<{
    session: number;
    selection: Selection;
    points: PlanPoint[];
  }>({ session, selection: initialSelection, points: [] });
  const [showRooms, setShowRooms] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showReferences, setShowReferences] = useState(true);
  const selection = ui.session === session ? ui.selection : initialSelection;
  const points = ui.session === session ? ui.points : [];
  const { rooms, roomIssue } = useMemo(() => {
    try {
      return { rooms: detectRooms(segments), roomIssue: "" };
    } catch (error) {
      return {
        rooms: [],
        roomIssue:
          error instanceof Error ? error.message : "Unable to calculate rooms.",
      };
    }
  }, [segments]);

  function setPoints(next: PlanPoint[]) {
    setUi({ session, selection, points: next });
  }
  function select(kind: Target, id: string) {
    setUi({ session, selection: { ...selection, [kind]: id }, points: [] });
  }
  function cancel() {
    setPoints([]);
  }

  function handle(operation: () => void) {
    if (busy) return;
    try {
      operation();
    } catch (error) {
      report(
        "",
        error instanceof Error
          ? error.message
          : "The architectural edit could not be applied.",
      );
    }
  }

  function updateOpening(item: Opening) {
    return commit((current) => {
      const next = putOpening(current, item);
      architecturalFields.openings.parse(next.openings);
      return next;
    });
  }

  function updateAnnotation(item: Annotation) {
    return commit((current) => {
      const next = putAnnotation(current, item);
      architecturalFields.annotations.parse(next.annotations);
      return next;
    });
  }

  function updateRoom(item: RoomStyle) {
    commit((current) => {
      const next = putRoomStyle(current, item);
      architecturalFields.roomStyles.parse(next.roomStyles);
      return next;
    });
  }

  function updateReference(item: ReferenceImage) {
    return commit((current) => {
      const references = updateEntity(current.references, item);
      architecturalFields.references.parse(references);
      return { ...current, references };
    });
  }

  const reference = floor.references.find(
    (item) => item.id === selection.reference,
  );

  function createOpening(
    kind: Opening["kind"],
    wall = selectedWall,
    point?: PlanPoint,
  ) {
    handle(() => {
      if (!wall) throw new Error("Select or click a host wall.");
      const offset = point
        ? openingOffset(wall, point)
        : distance(wall.start, wall.end) / 2;
      const item = newOpening(kind, wall, offset);
      if (updateOpening(item)) {
        select("opening", item.id);
        report(kind === "door" ? "Door added." : "Window added.");
      }
    });
  }

  function dimensionWall() {
    if (!selectedWall) return;
    const item: Annotation = {
      id: crypto.randomUUID(),
      kind: "wall-dimension",
      wallId: selectedWall.wall.id,
      offsetMm: -350,
      size: 13,
      visible: true,
      decimals: 2,
    };
    if (updateAnnotation(item)) select("annotation", item.id);
  }

  function pointer(
    point: PlanPoint,
    wall: WallSegment | undefined,
    openingId: string | null,
  ) {
    if (tool === "select") {
      if (openingId) select("opening", openingId);
      return;
    }
    if (tool === "door" || tool === "window") {
      const host =
        wall ??
        (openingId
          ? segments.find(
              (segment) =>
                segment.wall.id ===
                floor.openings.find((item) => item.id === openingId)?.wallId,
            )
          : undefined);
      if (host) createOpening(tool, host, point);
      else report("", "Click a wall to place the opening.");
      return;
    }
    handle(() => {
      if (!isPlanPoint(point))
        throw new Error("Point is outside the supported coordinate range.");
      if (tool === "calibrate") {
        if (
          !reference ||
          reference.locked ||
          !reference.visible ||
          !onReference(reference, point)
        )
          throw new Error(
            "Pick two points inside the unlocked reference image.",
          );
        if (points.length !== 1) {
          setPoints([point]);
          report("Pick the second calibration point.");
        } else {
          if (distance(points[0] as PlanPoint, point) < 1)
            throw new Error("Choose a different second point.");
          setPoints([points[0] as PlanPoint, point]);
          report("Enter the known distance in Reference images.");
        }
        return;
      }
      const base = {
        id: crypto.randomUUID(),
        visible: true,
        size: tool === "title" ? 22 : 13,
      };
      if (tool === "text" || tool === "title") {
        if (
          updateAnnotation({
            ...base,
            kind: tool,
            point,
            text: tool === "title" ? "Plan title" : "Note",
          })
        )
          select("annotation", base.id);
      } else if (tool === "dimension" || tool === "reference-line") {
        const start = points[0];
        if (!start) {
          setPoints([point]);
          report("Pick the second point.");
          return;
        }
        const item: Annotation =
          tool === "dimension"
            ? {
                ...base,
                kind: tool,
                start,
                end: point,
                offsetMm: -250,
                decimals: 2,
              }
            : { ...base, kind: tool, start, end: point };
        if (updateAnnotation(item)) select("annotation", item.id);
      }
    });
  }

  function applyCalibration(actual: number) {
    const [a, b] = points;
    if (!reference || !a || !b) return;
    handle(() => {
      if (updateReference(calibrateReference(reference, a, b, actual))) {
        setTool("select");
        setPoints([]);
        report("Reference image calibrated.");
      }
    });
  }

  async function upload(file: File) {
    if (busy) return;
    if (floor.references.length >= REFERENCE_LIMIT) {
      report("", "A floor can contain up to four reference images.");
      return;
    }
    let image: ReferenceImage | undefined;
    const success = await options.prepareEdit(async () => {
      const decoded = await decodeReference(file);
      image = decoded;
      return (project) => ({
        ...project,
        floors: project.floors.map((level, index) =>
          index === 0
            ? { ...level, references: [...level.references, decoded] }
            : level,
        ),
      });
    });
    if (success && image) {
      setTool("select");
      select("reference", image.id);
      report("Reference image imported.");
    }
  }

  function remove(kind: Target, id: string) {
    const field =
      kind === "opening"
        ? "openings"
        : kind === "reference"
          ? "references"
          : "annotations";
    commit((current) => ({
      ...current,
      [field]: current[field].filter((item) => item.id !== id),
    }));
  }

  return {
    cancel,
    points,
    upload,
    roomIssue,
    visibility: {
      showRooms,
      setShowRooms,
      showAnnotations,
      setShowAnnotations,
      showReferences,
      setShowReferences,
    },
    layers: {
      floor,
      rooms,
      points,
      ...version,
      showRooms,
      showAnnotations,
      showReferences,
      click: pointer,
    },
    panels: {
      floor,
      rooms,
      selectedWall,
      ...version,
      selection,
      select,
      createOpening: (kind: Opening["kind"]) => createOpening(kind),
      updateOpening,
      dimensionWall,
      updateAnnotation,
      updateRoom,
      updateReference,
      remove,
      upload: (file: File) => void upload(file),
      beginCalibration: () => {
        setTool("calibrate");
        setPoints([]);
        report("Pick two points inside the reference image.");
      },
      calibration: tool === "calibrate" ? points : [],
      applyCalibration,
      busy,
    },
  };
}
