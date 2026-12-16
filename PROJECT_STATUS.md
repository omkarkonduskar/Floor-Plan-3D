# Project status

| Item                               | State                                                                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Current version                    | 0.1.0 staging candidate                                                                                    |
| Current phase                      | Phase 1 — Core 2D Editor                                                                                   |
| Current branch                     | `feature/phase-1-core-2d`                                                                                  |
| Latest verified candidate          | 2026-12-16, local Windows. 31 Vitest and 35 browser tests passed                                           |
| Latest accepted and hosted release | [v0.0.1](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1), artifact revision `98f56ad` |
| Project schema                     | Version 1. Phase 1 is the first release to write project data                                              |
| Phase gate                         | Candidate built and verified locally. Phase 1 hands-on acceptance and hosted promotion pending             |

## Phase 0 acceptance

The user accepted v0.0.1 after manually verifying both hosted staging and production in Mozilla Firefox 162.0. The accepted upstream baseline for this work was `336d0f2` on `develop` and `main`.

## Phase 1 implementation

The SVG editor supports grid and geometric snapping, pointer drawing, exact length and angle, wall selection, moves and endpoint edits, thickness and height, deletion, and undo/redo. Project settings cover naming and display units. A transactional IndexedDB save slot restores on reload. JSON import and export use the same document validator. Staging, production and development have separate storage namespaces. The skip link and About dialog retain their verified behavior.

Both local builds passed. The final local suite had zero failures. A browser test initially timed out locating the Units control, then passed on all five targets after the selector was corrected. Archived v0.0.1 staging and production also passed a local Chrome rollback rehearsal. See the [test report](TESTING.md), [user guide](USER_GUIDE.md), [known limitations](KNOWN_ISSUES.md) and [rollback procedure](ROLLBACK.md).

The Phase 1 staging output is `dist-staging/`; the production-mode preview output is `dist/`. No Phase 1 hosted workflow, publication or tag has been created. The hosted Phase 0 release remains the rollback target. After Phase 1 acceptance, proceed with the release process. Phase 2 has not started.
