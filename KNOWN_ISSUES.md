# Known limitations in v0.4.0

- GitHub Actions emits runner warnings for actions that still declare Node.js 20. The runner executed those actions on Node.js 24. Track their upgrades before GitHub removes compatibility.
- Each build mode keeps one locally saved plan per browser origin. Manual JSON backups cover additional plans. Browser site-data deletion removes the local save slot.
- Safari, screen-reader behavior and visual regression are unverified. Playwright WebKit provides engine coverage on Windows.
- Editing operates on the first floor. Other validated floors are preserved on save and export. Automatically derived intersection edges do not split editable source walls. Use Split wall and Join walls to change editing granularity. Consolidate coincident source walls before adding openings so each opening has the intended host.
- Room preferences persist while the same source walls enclose the room. A topology change that replaces a boundary wall or splits a room can create a new identity. Dense or numerically degenerate arrangements can exceed the room calculation limit. Room boundaries use square-ended wall strips, so unusual angled joins can differ from a CAD miter.
- Reference imports are flattened to a single raster frame. Cropping and direct pointer dragging of images are unavailable; use numeric position, width and rotation controls.
- The preview needs WebGL 2 and shows the first floor. Door and window voids use the saved dimensions. Door leaves, glazing, material appearance and 3D object editing are outside Phase 3. Coincident wall faces or unusual intersections can show seams. The top view uses a perspective camera. [Roadmap](ROADMAP.md)
- Vite warns that the lazy-loaded 3D chunk exceeds 500 kB minified. The 2D entry does not fetch that chunk until the user opens the preview. Performance on low-power GPUs and physical touch devices awaits testing.
- Furniture uses a fixed procedural catalog with simplified geometry. 3D selection and placement use the shared inspector for transformations. Imported models, photometric lighting, dynamic shadows and normal maps are outside this candidate. The first eight placed lamps emit point lights.
- Placement warnings use rotated rectangular footprints and a doorway clearance box. They are advisory and cannot identify every collision or support surface.
- Phase 4 opens schema 1 and 2 as copies. Phase 3 cannot read new schema 3 exports. Browser-local favourite and recent lists are separate from portable project content.
- Touch drawing and keyboard numeric entry share the same controls. Pinch zoom, screen-reader testing and dedicated tablet acceptance are pending.
- The initial pnpm install recorded a version-specific minimum-release-age exception for Vite 8.4.4. The version remains locked. Revisit the exception after the age window.

- Chrome requests the optional site-root favicon from GitHub Pages and receives HTTP 404. The app bundle, styles and editor smoke checks pass.
