# Project status

| Item                  | State                                                              |
| --------------------- | ------------------------------------------------------------------ |
| Current version       | 0.0.1                                                              |
| Current phase         | Phase 0 — Architecture and Development Foundation                  |
| Branch                | `develop`, tracking `origin/develop`                               |
| Source identity       | Phase 0 baseline `25167b1` in `omkarkonduskar/Floor-Plan-3D`       |
| Latest verified build | 2026-12-16 local Windows build. See [testing](TESTING.md)          |
| Latest stable release | None. No release date or tag                                       |
| Project schema        | Version 1 foundation contract. No persisted user projects          |
| Phase gate            | Local verification complete. Hosted Actions and deployment pending |

Completed the responsive shell, renderer-neutral model and geometry conventions, dependency lock, quality and test tooling, staged static builds, GitHub Actions definitions and project documentation.

Verified the frozen install and production build in Windows PowerShell 5.1 using the user-scoped Node 24.24.0 and pnpm 11.25.0 installation. All 20 direct dependencies matched their pinned versions. Hands-on manual verification is pending.

The final local suite passed, with test limitations recorded in [testing](TESTING.md). [Hosted baseline CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49795768391) passed. GitHub Pages initially rejected the private repository under the current plan. After the approved change to public visibility, Actions-based Pages publishing was enabled. Browser and feature limitations are in [known issues](KNOWN_ISSUES.md).

Next tasks are to verify the Pages workflow revision in CI and smoke-test staging and production when published. Phase 1 has not started and requires acceptance after the Phase 0 gates. Its proposed goal is to draw and edit dimensioned walls with snapping, undo/redo, local save/restore and validated JSON exchange.
