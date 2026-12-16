# Changelog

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
