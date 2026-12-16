# Project document

Phase 0 defines a version-1 foundation contract in `src/domain/project/schema.ts`. The shell has no project read/write entry point. The contract can evolve before the first version writes user data.

The JSON root contains `schemaVersion`, the writer's `applicationVersion`, UUID `id`, project name, UTC ISO timestamps, display units, explicit coordinates, building defaults and ordered floors. Floors have UUIDs, names, elevation, default wall height, slab thickness, nodes and wall segments. Walls reference two distinct node identifiers on their own floor and carry thickness and an optional height override. IDs are unique within the document. Lengths are millimetres and dimensions are positive where required. Coordinates and elevations may be signed.

The validator checks structure, IDs and references. Geometric validity such as coincident endpoints and intersection topology belongs to the future geometry engine. Unknown fields and schema versions are rejected. Renderers never own serialized state.

Future expansions add host-linked doors and windows, persistent room properties, stairs, furniture instances, materials, lights, dimensions, annotations, reference images, asset references and portable view preferences. Preserve IDs when migrating, read the schema version before full validation, migrate one revision at a time and keep the original recoverable. No migration is needed for the current contract because there is no earlier stored version.
