import { useEffect, useReducer, useState } from "react";
import { loadLocalProject, saveLocalProject } from "../data/projectStorage";
import {
  PROJECT_FILE_LIMIT,
  readProject,
  writeProject,
} from "../domain/project/json";
import type { ProjectDocument } from "../domain/project/schema";
import { createProject } from "../domain/project/walls";
import { newHistory, projectHistory } from "./history";

function messageOf(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useProject(version: string, resetView: () => void) {
  const [history, dispatch] = useReducer(projectHistory, version, (value) =>
    newHistory(createProject(value)),
  );
  const [clean, setClean] = useState<ProjectDocument | null>(history.project);
  const [stored, setStored] =
    useState<Awaited<ReturnType<typeof loadLocalProject>>>(null);
  const [busy, setBusy] = useState<"loading" | "saving" | "importing" | null>(
    "loading",
  );
  const [storageIssue, setStorageIssue] = useState("");
  const [saved, setSaved] = useState<ProjectDocument | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const dirty = history.project !== clean;
  const report = (value: string, issue = "") => {
    setMessage(value);
    setError(issue);
  };

  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const raw = await loadLocalProject();
        if (!current || raw === null) return;
        const project = readProject(raw.raw);
        setStored(raw);
        dispatch({ type: "replace", project });
        setSaved(project);
        setClean(project);
        setMessage(
          raw.expected === null
            ? raw.source === "current-v2"
              ? "Opened a copy of your schema 2 save."
              : "Opened a copy of your Phase 1 save."
            : "Opened your local save.",
        );
        resetView();
      } catch (reason) {
        if (current)
          setStorageIssue(
            messageOf(reason, "Local browser storage is unavailable."),
          );
      } finally {
        if (current) setBusy(null);
      }
    })();
    return () => {
      current = false;
    };
  }, [resetView]);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function replace(
    project: ProjectDocument,
    state: "saved" | "new" | "imported",
  ) {
    dispatch({ type: "replace", project });
    setSaved(state === "saved" ? project : null);
    setClean(state === "imported" ? null : project);
    resetView();
  }

  function edit(update: (project: ProjectDocument) => ProjectDocument) {
    if (busy) return false;
    try {
      const next = update(history.project);
      if (next === history.project) return true;
      dispatch({
        type: "edit",
        project: {
          ...next,
          applicationVersion: version,
          updatedAt: new Date().toISOString(),
        },
      });
      report("");
      return true;
    } catch (reason) {
      report("", messageOf(reason, "The edit could not be applied."));
      return false;
    }
  }

  function step(type: "undo" | "redo") {
    if (busy) return;
    dispatch({ type });
    report("");
  }

  async function prepareEdit(
    prepare: () => Promise<(project: ProjectDocument) => ProjectDocument>,
  ) {
    if (busy) return false;
    setBusy("importing");
    try {
      return edit(await prepare());
    } catch (reason) {
      report("", messageOf(reason, "The import could not be completed."));
      return false;
    } finally {
      setBusy(null);
    }
  }

  function canReplace() {
    return (
      !dirty ||
      window.confirm(
        "Replace the current unsaved plan? Export JSON first to keep a copy.",
      )
    );
  }

  function newProject() {
    if (busy || !canReplace()) return;
    replace(createProject(version), "new");
    report("New plan ready.");
  }

  async function importFile(file: File) {
    if (busy) return;
    report("");
    setBusy("importing");
    try {
      if (file.size > PROJECT_FILE_LIMIT)
        throw new Error("Project JSON is larger than 12 MiB.");
      const project = readProject(await file.text());
      if (!canReplace()) return;
      replace(project, "imported");
      report("JSON imported. Save locally to restore it after reload.");
    } catch (reason) {
      report("", messageOf(reason, "The project file could not be imported."));
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    if (busy || storageIssue) return;
    const project = history.project;
    if (
      stored &&
      !saved &&
      !window.confirm(
        "Replace the existing local save with this plan? Export a JSON backup first if you need both.",
      )
    )
      return;
    report("");
    setBusy("saving");
    try {
      const raw = writeProject(project, version);
      await saveLocalProject(stored?.expected ?? null, raw);
      setStored({ raw, expected: raw });
      setSaved(project);
      setClean(project);
      report("Project saved locally.");
    } catch (reason) {
      report("", messageOf(reason, "The project could not be saved."));
    } finally {
      setBusy(null);
    }
  }

  async function openSaved() {
    if (busy || storageIssue || !canReplace()) return;
    setBusy("loading");
    report("");
    try {
      const raw = await loadLocalProject();
      if (raw === null) {
        setStored(null);
        setSaved(null);
        report("", "There is no local save to open.");
        return;
      }
      const project = readProject(raw.raw);
      setStored(raw);
      replace(project, "saved");
      report("Opened your local save.");
    } catch (reason) {
      report("", messageOf(reason, "The local save could not be opened."));
    } finally {
      setBusy(null);
    }
  }

  function exportFile() {
    try {
      const blob = new Blob([writeProject(history.project, version)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const name = history.project.name
        .replace(/[^\p{L}\p{N}_-]+/gu, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
      link.download = `${name || "floor-plan"}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      report("Project JSON exported.");
    } catch (reason) {
      report("", messageOf(reason, "The project could not be exported."));
    }
  }

  return {
    history,
    busy,
    storageIssue,
    stored,
    dirty,
    saved: saved === history.project,
    message,
    error,
    edit,
    prepareEdit,
    step,
    newProject,
    importFile,
    save,
    openSaved,
    exportFile,
    report,
  };
}
