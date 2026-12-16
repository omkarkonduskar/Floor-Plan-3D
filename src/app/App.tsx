import { useRef } from "react";
import { version } from "../../package.json";

export function App() {
  const about = useRef<HTMLDialogElement>(null);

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
        <button type="button" onClick={() => about.current?.showModal()}>
          About
        </button>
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
        <div className="workspace-body">
          <div className="empty-state">
            <span className="plan-mark" aria-hidden="true" />
            <h2>The editor starts here</h2>
            <p>Drawing and project saving are planned for the next phase.</p>
          </div>
        </div>
      </main>

      <footer className="statusbar">
        <span>Architecture foundation</span>
        <span>v{version}</span>
      </footer>

      <dialog ref={about} aria-labelledby="about-title">
        <h2 id="about-title">About Floor Plan 3D</h2>
        <p>Version {version} · Phase 0</p>
        <p>
          Floor Plan 3D is a local-first floor plan editor in development,
          licensed under MIT.
        </p>
        <form method="dialog">
          <button type="submit">Close</button>
        </form>
      </dialog>
    </div>
  );
}
