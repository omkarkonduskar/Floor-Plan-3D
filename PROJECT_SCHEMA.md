# Project document

The editor reads and writes schema version 1, introduced as a foundation contract in v0.0.1. Phase 1 keeps the same JSON shape. Exports identify their writer as application version `0.1.0`. A valid v0.0.1 foundation document can be imported. The v0.0.1 shell has no project open, export or save UI.

The JSON root contains `schemaVersion`, `applicationVersion`, UUID `id`, project name, UTC ISO timestamps, display units, explicit coordinates, building defaults and ordered floors. Floors have UUIDs, names, elevation, default wall height, slab thickness, nodes and wall segments. Each wall uses distinct floor-owned endpoint IDs and carries thickness and an optional height override. IDs are unique within a document. Lengths use millimetres. Axis conventions are defined in [Geometry](GEOMETRY_ENGINE.md).

The `displayUnits` preference uses `metric` for millimetres, `metres` for metres, `imperial` for inches, or `feet` for decimal feet. Existing `metric` and `imperial` saves open without migration. To exchange a plan with a Phase 1 candidate from before metres and feet were added, choose millimetres or inches before exporting.

The editor validates structure, IDs, references, wall dimensions, minimum length and duplicate walls sharing an endpoint pair. A JSON file may contain up to 20 floors and 1,000 walls or 2,000 nodes per floor and be up to 2 MiB. X and Y are bounded to ±10,000,000 mm. Phase 1 edits the first floor and preserves the other validated floors. Unknown fields and unsupported schema versions are rejected without replacing the open project. There are no binary attachments.

IndexedDB database version 1 stores the complete JSON string under the current-project key. Database and project schema versions are independent. Development, staging and production build modes select separate database names. No migration is needed for this release because v0.0.1 wrote no projects. Future migrations should read the schema version first, migrate copies stepwise and keep the original recoverable.
