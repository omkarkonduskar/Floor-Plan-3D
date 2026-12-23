# Changelog

## 0.4.0 — Phase 4 furniture and interior design, released 2026-12-23

- Added a searchable furniture library with eight categories, thumbnails, favourites and recent items.
- Added placement from either canvas, drag-and-drop, 2D repositioning, 3D selection and shared numeric furniture editing.
- Added surface and furniture materials, embedded local textures, placement warnings and lighting presets with furniture lamps.
- Added schema 3 with copy migration from schema 1 and 2, and a separate save slot that retains earlier records.

## 0.3.0 — Phase 3 basic 3D visualization, released 2026-12-20

- Added 2D plan, 3D preview and split workspace views backed by the same project.
- Added walls with through-wall door and window voids, room floor slabs, ceiling surfaces and basic lighting.
- Added orbit, pan, zoom, fit, top view and three cutaway modes.
- Added a WebGL 2 fallback that keeps the 2D workspace usable. Phase 2 JSON and local saves continue to use schema 2.

## 0.2.0 — Phase 2 architectural tools, released 2026-12-17

- Added derived T, X and collinear wall junctions, editable split/join and usable room areas with thickness-aware boundaries.
- Added host-linked doors and windows with editable styles, dimensions, swing and frame settings.
- Added room properties, wall-linked and free measurements, labels, drawing titles and reference lines.
- Added local reference image upload, paste and drop, layer controls and two-point calibration.
- Added schema 1 import migration and a separate schema 2 IndexedDB slot that preserves the Phase 1 save.

## 0.1.0 — Phase 1 core 2D editor, released 2026-12-16

- Added a 2D wall canvas with grid, snapping, pointer panning and zoom, fit and reset.
- Added connected wall drawing, numeric coordinates and dimensions, selecting, dragging, deletion and undo/redo.
- Added metres and decimal feet alongside millimetres and inches for numeric input and display.
- Added local IndexedDB save and restore, independent environment save slots, and validated JSON import/export with safe replacement prompts.
- Added a user guide, browser coverage of the drawing and recovery flows, and geometry and history tests. Schema version 1 is retained.

## 0.0.1 — Phase 0 foundation

- Added the responsive workspace shell, About dialog and keyboard skip link.
- Defined and tested the renderer-neutral project contract and coordinate mapping.
- Added pinned dependencies, verification commands, static builds and GitHub Actions workflow definitions.
- Added development, release and architecture documentation.
- Phase 0 accepted after both hosted environments were manually verified by the user in Mozilla Firefox 162.0.
