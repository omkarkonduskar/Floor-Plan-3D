# Project document

Phase 3 reads and writes schema version 2. Schema 1 plans from v0.0.1 and v0.1.0 migrate on open by adding empty architectural collections to every floor. The project ID, walls, nodes, dimensions, writer metadata and display preferences survive migration. The writer stamps `applicationVersion: "0.3.0"` when saving or exporting. Migration changes the in-memory copy. Version 2 is first written when the user saves or exports. 3D geometry, camera and cutaway state are derived or transient.

The base document contains schema and application versions, UUIDs, names, UTC timestamps, canonical coordinate conventions and ordered floors with wall nodes and walls. Wall geometry remains millimetres. Display preferences use `metric` (mm), `metres` (m), `imperial` (in), or `feet` (decimal ft).

| Floor collection | Data                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openings`       | Door/window type, host wall UUID, center offset from the host start, width, height, window sill, frame thickness, direction, hinge, frame material name and colour  |
| `roomStyles`     | Preferences keyed by the room's sorted boundary wall IDs. Name, category, colour, optional label position, floor/ceiling material names and optional ceiling height |
| `annotations`    | Wall-linked or free linear dimensions, reference lines, text and titles. Position or wall host, visibility, size and dimension format                               |
| `references`     | Embedded raster image, orientation, origin, physical width and height, opacity, visibility and lock                                                                 |

Rooms and junctions are derived. Opening and dimension references point to editable source walls. Invalid host references, unsupported schema versions, unsupported raster encodings and invalid opening geometry are rejected without replacing the open document. Limits include 20 floors, 1,000 walls and 2,000 nodes per floor, four references per floor and 12 MiB per v2 JSON file. Embedded raster headers must advertise dimensions within 1,800 pixels per side. Schema 1 retains its 2 MiB input limit.

IndexedDB stays at database version 1. Within each build-mode database, v0.2.0 and v0.3.0 use the same `current-v2` key. If absent, they open a migrated copy of the Phase 1 `current` key. Saving the copy leaves the original intact. Phase 1 only reads `current` and cannot open schema 2 JSON. There is no downward schema conversion. Back up schema 2 data with Export JSON and return to a compatible application if needed. [Rollback](ROLLBACK.md)
