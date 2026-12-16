# Project status

| Item                               | State                                                                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Current version                    | 0.1.0 staging candidate                                                                                    |
| Current phase                      | Phase 1 — Core 2D Editor                                                                                   |
| Current branch                     | `feature/phase-1-core-2d`                                                                                  |
| Latest verified candidate          | 2026-12-16, local Windows. 35 Vitest and 40 browser tests passed                                           |
| Latest accepted and hosted release | [v0.0.1](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1), artifact revision `98f56ad` |
| Project schema                     | Version 1. Phase 1 is the first release to write project data                                              |
| Phase gate                         | Candidate built, verified locally and manually accepted. Hosted promotion pending                          |

## Release milestone ledger — Phase 1, v0.1.0

Keep the latest evidence for each milestone here. Use PASS, FAIL, BLOCKED, NOT TESTED or NOT APPLICABLE. Record the version, candidate or release SHA, date and evidence for each verified milestone. A release is complete when every applicable row passes, including verification of the recoverable checkpoint.

| Milestone                         | Status     | Evidence or blocker                                                                                                                             |
| --------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation completed          | PASS       | v0.1.0 candidate on `feature/phase-1-core-2d`. Initial implementation commit `5887447`, followed by local measurement-unit changes              |
| Automated testing completed       | BLOCKED    | Local candidate passed 35 Vitest and 40 browser tests. A successful hosted CI run is pending for the exact Phase 1 release revision             |
| Manual acceptance completed       | PASS       | The user manually verified and accepted v0.1.0, including metres and feet. See [acceptance record](#phase-1-manual-acceptance)                  |
| Source code committed and pushed  | BLOCKED    | `5887447` is local. The final candidate and lifecycle edits have not been verified on the remote release branch                                 |
| GitHub Release published          | BLOCKED    | Latest published release is [v0.0.1](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1). The Phase 1 release awaits its gates |
| Production deployment completed   | BLOCKED    | Latest deployment is v0.0.1. Phase 1 production publication is pending                                                                          |
| Production verification completed | NOT TESTED | Latest production-verified version is v0.0.1. Phase 1 awaits live verification                                                                  |
| Rollback checkpoint established   | BLOCKED    | The latest checkpoint is the retained and rehearsed [v0.0.1 archive](ROLLBACK.md). Phase 1 awaits a published, verified archive                 |

Before running the new production workflow on GitHub, merge it through the repository's normal checks and configure the `github-pages` environment's required reviewers. Release only after protected-branch CI and the Pages approval pass.

## Phase 0 acceptance

The user accepted v0.0.1 after manually verifying both hosted staging and production in Mozilla Firefox 162.0. The accepted upstream baseline for this work was `336d0f2` on `develop` and `main`.

## Phase 1 manual acceptance

On 2026-12-16, the user reported manually verifying and accepting the Phase 1 v0.1.0 candidate, including metres and feet, and authorized its release and production deployment. The accepted candidate is the Phase 1 feature branch with the measurement-unit follow-up. Its local automated run passed 35 Vitest and 40 browser tests. The user did not specify a browser or test URL for this sign-off.

## Phase 1 implementation

The SVG editor supports grid and geometric snapping, pointer drawing, exact length and angle, wall selection, moves and endpoint edits, thickness and height, deletion, and undo/redo. Project settings cover naming and display units in millimetres, metres, inches and decimal feet. A transactional IndexedDB save slot restores on reload. JSON import and export use the same document validator. Staging, production and development have separate storage namespaces. The skip link and About dialog retain their verified behavior.

Both local builds passed. The final local suite had zero failures. A browser test initially timed out locating the Units control, then passed on all five targets after the selector was corrected. Archived v0.0.1 staging and production also passed a local Chrome rollback rehearsal. See the [test report](TESTING.md), [user guide](USER_GUIDE.md), [known limitations](KNOWN_ISSUES.md) and [rollback procedure](ROLLBACK.md).

The Phase 1 staging output is `dist-staging/` and the production-mode preview output is `dist/`. The hosted Phase 0 release remains the rollback target. Close the Phase 1 milestone ledger before starting Phase 2. [Deployment procedure](DEPLOYMENT.md)
