# Geometry conventions

Document distances are millimetres. Plan X points right and plan Y points down. The right-handed world is Y-up and uses metres. Plan (x, y) at absolute elevation h maps to world (x / 1000, h / 1000, y / 1000). The plan origin maps to world origin at zero elevation. Numeric angles are clockwise from positive plan X. Display conversion uses 1000 mm per metre, 25.4 mm per inch, and 304.8 mm per foot.

Walls use floor-owned endpoint IDs. A new segment reuses an endpoint within 0.000001 mm. Moving a shared node moves all its incident walls. A move onto a coincident node rewires the affected walls before validation. A transaction that collapses a wall below the minimum length of 1 mm or duplicates an existing endpoint pair is rejected. Length checks allow 0.000001 mm for floating-point error.

Snapping uses a 10 CSS-pixel radius converted through the camera scale. Priority is endpoint, midpoint, segment intersection, closest position on a wall, then grid. Exact entries bypass snapping. Segment intersection ignores nearly parallel directions using a relative determinant threshold of 1e-12. Snaps to a point inside a wall or a crossing place a node at that coordinate. Splitting existing wall topology, collinear overlap resolution and room detection belong to Phase 2.

Geometry and camera transforms are pure TypeScript. The SVG renderer draws model-space segments, a view-space grid, and transient drag previews. A drag commits once at pointer release. Each committed update remains serializable without view state.
