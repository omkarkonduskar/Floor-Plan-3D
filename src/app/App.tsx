import { useRef } from "react";
import { version } from "../../package.json";
import { Editor } from "../editor/Editor";

export function App() {
  const about = useRef<HTMLDialogElement>(null);
  const guide = useRef<HTMLDialogElement>(null);

  return (
    <div className="shell">
      <a className="skip-link" href="#workspace">
        Skip to workspace
      </a>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>Floor Plan 3D</span>
        </div>
        <div className="topbar-actions">
          <button type="button" onClick={() => guide.current?.showModal()}>
            Guide
          </button>
          <button type="button" onClick={() => about.current?.showModal()}>
            About
          </button>
        </div>
      </header>

      <main
        id="workspace"
        className="workspace"
        tabIndex={-1}
        aria-labelledby="workspace-title"
      >
        <div className="workspace-header">
          <h1 id="workspace-title">Workspace</h1>
        </div>
        <Editor version={version} />
      </main>

      <footer className="statusbar">
        <span>2D editor and 3D preview</span>
        <span>v{version}</span>
      </footer>

      <dialog ref={about} aria-labelledby="about-title">
        <h2 id="about-title">About Floor Plan 3D</h2>
        <p>Version {version} · Phase 4</p>
        <p>
          Floor Plan 3D is a local-first floor plan editor in development,
          licensed under MIT.
        </p>
        <form method="dialog">
          <button type="submit">Close</button>
        </form>
      </dialog>
      <dialog ref={guide} className="guide" aria-labelledby="guide-title">
        <h2 id="guide-title">Floor plan guide</h2>
        <h3>Draw and edit</h3>
        <p>
          Choose Draw wall and click the canvas to place connected endpoints.
          Use the exact wall form for typed coordinates, length and clockwise
          angle. Finish the chain with Escape or Finish wall chain.
        </p>
        <p>
          Choose Select, then click a wall or choose it from the wall list. Drag
          the wall or an endpoint, or use the properties form. Undo and Redo
          step through committed edits.
        </p>
        <h3>Navigate the plan</h3>
        <p>
          Use the wheel or the zoom buttons. Drag with the Pan tool, middle
          mouse button, or Space held while the canvas has focus. Grid controls
          visibility and Snap controls alignment.
        </p>
        <h3>Architectural tools</h3>
        <p>
          Use Door or Window and click a host wall. Closed outlines show room
          labels and usable areas. Select a room in the sidebar to rename it.
          Use Dimension for two points or Dimension selected wall for a
          measurement linked to the wall.
        </p>
        <p>
          Import a reference image, choose Calibrate image, pick two visible
          points and enter their real distance. The calibration rescales the
          image around the first point.
        </p>
        <h3>Inspect in 3D</h3>
        <p>
          Choose 3D preview or Split view. Drag to orbit, right-drag to pan and
          scroll to zoom. Use Fit building or Top view to reframe. Cutaway can
          hide ceilings or lower walls to reveal the interior. Edit the 2D plan
          or inspector to update the preview.
        </p>
        <h3>Furnish and decorate</h3>
        <p>
          Search the Furniture library, then click a piece and place it in
          either view, or drag it onto a canvas. Edit the piece in Placed
          furniture. Use Materials and lighting to change surfaces and lighting.
        </p>
        <h3>Save and share</h3>
        <p>
          Save locally writes one plan in this browser. It opens on reload.
          Export JSON to keep a backup or move a plan between browsers. Import
          JSON opens a file for review before you save it.
        </p>
        <p>
          Use Ctrl/Cmd + S to save, Ctrl/Cmd + Z to undo, Ctrl/Cmd + Shift + Z
          to redo, and Delete to remove the selected wall. Export a backup
          before clearing browser site data.
        </p>
        <form method="dialog">
          <button type="submit">Close</button>
        </form>
      </dialog>
    </div>
  );
}
