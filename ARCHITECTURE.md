# Architecture

Floor Plan 3D is a static, local-first React application. TypeScript provides strict domain and UI types. Vite produces a portable static bundle. The development server is tooling only.

```mermaid
flowchart LR
  UI[2D controls and inspector] --> Commands[Validated project edits]
  Commands --> Project[Authoritative project document]
  Project --> History[Undo and redo snapshots]
  Project --> Geometry[Derived wall segments]
  Geometry --> Rooms[Planar junction graph and usable room polygons]
  Geometry --> Plan[SVG plan viewport]
  Rooms --> Plan
  Project --> Storage[IndexedDB and JSON]
  Geometry --> Scene[Three.js preview]
  Rooms --> Scene
```

- `src/app` owns shell composition, About, Guide and responsive styling.
- `src/editor` owns tools, the SVG viewport and camera, numeric wall controls, the session and in-memory history.
- `src/editor/architectural` owns architectural controls, opening symbols and annotation/reference render layers.
- `src/editor/preview` owns the lazy WebGL scene and viewport controls. The renderer-independent solids and room surfaces come from `src/domain/geometry/preview.ts`.
- `src/domain/project/interior.ts` owns the procedural catalog, finish and furniture validation, and placement checks. `src/editor/Interior.tsx` owns the asset library and the shared furniture, finish and lighting inspector. Both canvases feed placement and selection into the same editor commands.
- `src/domain/project` owns schema validation, project creation, wall transactions and JSON exchange.
- `src/domain/geometry` owns renderer-neutral coordinates, distances and snapping.
- The derived topology pass resolves T, X and overlapping collinear centerlines. The room pass walks bounded faces, then uses polygon clipping to subtract wall footprints and nested outlines. Openings and annotations keep stable source wall references.
- `src/data` owns the IndexedDB save slot. Read and compare in the same read-write transaction to prevent stale cross-tab overwrites.
- Unit tests sit beside source, browser tests live under `tests/e2e`, and automation lives under `.github/workflows`.

Both renderers read the same first-floor geometry. In split view an edit or undo updates both views from the same snapshot. The 3D adapter reuses wall meshes with identical dimensions and transforms, shares a unit box and materials, and redraws on demand. Opening the 2D workspace alone does not initialize WebGL. The preview releases its controls, geometries and materials when closed. Camera, selection, view mode and transient drawing state stay in the UI. Committed geometry, settings and metadata stay in the document. History stores up to 60 immutable pre-edit snapshots for the current editing session. Open, import and New reset history. Mode-specific database names isolate builds on the same origin. Phase 3 retains the schema 2 save key and the schema 1 rollback copy. JSON embeds local raster reference images. Saved room preferences are serialized without storing derived rooms.

Native SVG fits the wall-scale editor with geometric vector lines and hit targets. Native IndexedDB needs a single object store and avoids a dependency for this release. Later attachment, migration and higher-complexity rendering requirements may justify Dexie or a canvas adapter. Changes at those boundaries can preserve the project contract.

Phase 4 keeps coordinates, dimensions and angles in canonical plan units. The 3D adapter transforms furniture parts to metres, picks visible meshes with a ray, and projects placements onto the floor plane. It uses shared box and cylinder geometry, caches finish materials, and disposes removed textures and materials. Finishes use the room identity or wall UUID. Phase 4 saves schema 3 separately from earlier copies.

Numerical degeneracy, complex intersections, storage quota and future service-worker coordination are tracked in the [geometry conventions](GEOMETRY_ENGINE.md), [project schema](PROJECT_SCHEMA.md) and [roadmap](ROADMAP.md). [IndexedDB transactions](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) · [Pointer capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)
