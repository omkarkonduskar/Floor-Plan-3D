# Geometry conventions

Document distances are millimetres. Plan X points right and plan Y points down. The right-handed world is Y-up and uses metres. Plan (x, y) at absolute elevation h maps to world (x / 1000, h / 1000, y / 1000). The plan origin maps to world origin at zero elevation. Metric and imperial display settings leave canonical values unchanged.

Keep geometry pure and renderer-neutral. Wall endpoints will reference floor-owned nodes. Define explicit snapping, intersection and degeneracy tolerances separately when their algorithms arrive. Do not quantize every intermediate calculation. Validate near-coincident points, collinearity and overlapping segments with fixtures before relying on derived room polygons. Keep render-space transforms at adapter boundaries.
