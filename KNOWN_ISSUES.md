# Known limitations in v0.2.0

- GitHub Actions emits runner warnings for actions that still declare Node.js 20. The runner executed those actions on Node.js 24. Track their upgrades before GitHub removes compatibility.
- Each build mode keeps one locally saved plan per browser origin. Manual JSON backups cover additional plans. Browser site-data deletion removes the local save slot.
- Safari, screen-reader behavior and visual regression are unverified. Playwright WebKit provides engine coverage on Windows.
- Editing operates on the first floor. Other validated floors are preserved on save and export. Automatically derived intersection edges do not split editable source walls. Use Split wall and Join walls to change editing granularity. Consolidate coincident source walls before adding openings so each opening has the intended host.
- Room preferences persist while the same source walls enclose the room. A topology change that replaces a boundary wall or splits a room can create a new identity. Dense or numerically degenerate arrangements can exceed the room calculation limit. Room boundaries use square-ended wall strips, so unusual angled joins can differ from a CAD miter.
- Reference imports are flattened to a single raster frame. Cropping and direct pointer dragging of images are unavailable; use numeric position, width and rotation controls.
- Door/window gaps and symbols are 2D. 3D openings are a later phase. Material names and ceiling height are stored as metadata for later rendering. [Roadmap](ROADMAP.md)
- Touch drawing and keyboard numeric entry share the same controls. Pinch zoom, screen-reader testing and dedicated tablet acceptance are pending.
- The initial pnpm install recorded a version-specific minimum-release-age exception for Vite 8.4.4. The version remains locked. Revisit the exception after the age window.

- Chrome requests the optional site-root favicon from GitHub Pages and receives HTTP 404. The app bundle, styles and editor smoke checks pass.
