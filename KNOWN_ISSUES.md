# Known limitations in v0.1.0

- GitHub Actions emits runner warnings for actions that still declare Node.js 20. The runner executed those actions on Node.js 24. Track their upgrades before GitHub removes compatibility.
- Each build mode keeps one locally saved plan per browser origin. Manual JSON backups cover additional plans. Browser site-data deletion removes the local save slot.
- Safari, screen-reader behavior and visual regression are unverified. Playwright WebKit provides engine coverage on Windows.
- Editing operates on the first floor. Other validated floors are preserved on save and export. Intersections and wall-surface snaps place endpoints but do not split existing walls. Automated join resolution, rooms, openings and 3D remain on the [roadmap](ROADMAP.md).
- Touch drawing and keyboard numeric entry share the same controls. Pinch zoom, screen-reader testing and dedicated tablet acceptance are pending.
- The initial pnpm install recorded a version-specific minimum-release-age exception for Vite 8.4.4. The version remains locked. Revisit the exception after the age window.

- Chrome requests the optional site-root favicon from GitHub Pages and receives HTTP 404. The app bundle, styles and editor smoke checks pass.
