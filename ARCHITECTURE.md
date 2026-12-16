# Architecture

Floor Plan 3D is a static, local-first React application. TypeScript provides strict domain and UI types. Vite produces a portable static bundle. The development server is tooling only.

```mermaid
flowchart LR
  UI[2D controls and inspector] --> Commands[Validated project edits]
  Commands --> Project[Authoritative project document]
  Project --> History[Undo and redo snapshots]
  Project --> Geometry[Derived wall segments]
  Geometry --> Plan[SVG plan viewport]
  Project --> Storage[IndexedDB and JSON]
  Geometry -.-> Scene[Future 3D adapter]
```

- `src/app` owns shell composition, About, Guide and responsive styling.
- `src/editor` owns tools, the SVG viewport and camera, numeric wall controls, the session and in-memory history.
- `src/domain/project` owns schema validation, project creation, wall transactions and JSON exchange.
- `src/domain/geometry` owns renderer-neutral coordinates, distances and snapping.
- `src/data` owns the IndexedDB save slot. Read and compare in the same read-write transaction to prevent stale cross-tab overwrites.
- Unit tests sit beside source, browser tests live under `tests/e2e`, and automation lives under `.github/workflows`.

Both renderers will read the same project when 3D arrives. Camera, selection and transient drawing state stay in the UI. Committed geometry, settings and metadata stay in the document. History stores up to 60 immutable pre-edit snapshots for the current editing session. Open, import and New reset history. The current save slot persists the document and reloads it on startup. Mode-specific database names isolate builds on the same origin.

Native SVG fits the wall-scale editor with geometric vector lines and hit targets. Native IndexedDB needs a single object store and avoids a dependency for this release. Later attachment, migration and higher-complexity rendering requirements may justify Dexie or a canvas adapter. Changes at those boundaries can preserve the project contract.

Numerical degeneracy, complex intersections, storage quota and future service-worker coordination are tracked in the [geometry conventions](GEOMETRY_ENGINE.md), [project schema](PROJECT_SCHEMA.md) and [roadmap](ROADMAP.md). [IndexedDB transactions](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) · [Pointer capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)
