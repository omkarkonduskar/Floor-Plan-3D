# Architecture

Floor Plan 3D is a static, local-first React application. TypeScript provides strict domain and UI types. Vite produces a portable static bundle. Native semantic controls and CSS keep the shell small and accessible. The development server is tooling only.

```mermaid
flowchart LR
  UI[Tools and inspectors] --> Commands[Validated project transactions]
  Commands --> Project[Authoritative project document]
  Project --> Geometry[Derived geometry]
  Geometry --> Plan[2D adapter]
  Geometry --> Scene[3D adapter]
  Project --> Storage[Persistence and export adapters]
```

Only the shell and project contract exist in Phase 0. `src/app` owns composition and UI state, `src/domain/project` owns renderer-neutral serialization, and `src/domain/geometry` owns coordinate math. Add feature modules when functionality arrives. Separate 2D and 3D adapters, tools, history, persistence, validation/migrations, import/export, furniture, materials and lighting at their first use. Unit tests sit beside source, browser tests live under `tests/e2e`, and automation lives under `.github/workflows`.

Both editors will dispatch transactions against a single document. Stable entity IDs and changed-entity sets will drive render invalidation. UI-only selection, active tool and camera state belong outside the project unless explicitly included as portable preferences. Drag previews remain transient and a completed drag commits once. Derived room boundaries, topology indexes and meshes are rebuildable.

IndexedDB will hold project records and Blob attachments keyed by stable IDs. A repository interface will isolate Dexie. Keep database versions independent of project schema versions. Validate and migrate copies before committing changes, retain pre-migration backups, and reject unsupported newer documents with a clear compatibility error. Autosave will serialize writes and track revisions to avoid acknowledging stale snapshots.

Major risks include numerical degeneracy at wall junctions, stable room identity after topology changes, imported attachment resource limits, browser quota and service-worker update coordination. Address these with geometry fixtures, stable IDs, explicit input limits, recovery snapshots and versioned caches.

See [technology decisions](TECHNOLOGY.md), [project schema](PROJECT_SCHEMA.md) and [roadmap](ROADMAP.md).
