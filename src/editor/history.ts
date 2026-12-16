import type { ProjectDocument } from "../domain/project/schema";

interface History {
  past: ProjectDocument[];
  project: ProjectDocument;
  future: ProjectDocument[];
}

type Action =
  | { type: "replace" | "edit"; project: ProjectDocument }
  | { type: "undo" | "redo" };

export function newHistory(project: ProjectDocument): History {
  return { past: [], project, future: [] };
}

export function projectHistory(state: History, action: Action): History {
  switch (action.type) {
    case "replace":
      return newHistory(action.project);
    case "edit":
      return {
        project: action.project,
        past: [...state.past.slice(-59), state.project],
        future: [],
      };
    case "undo": {
      const previous = state.past.at(-1);
      return previous
        ? {
            project: previous,
            past: state.past.slice(0, -1),
            future: [state.project, ...state.future],
          }
        : state;
    }
    case "redo": {
      const next = state.future[0];
      return next
        ? {
            project: next,
            past: [...state.past, state.project],
            future: state.future.slice(1),
          }
        : state;
    }
  }
}
