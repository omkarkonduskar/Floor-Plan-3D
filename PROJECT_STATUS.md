# Project status

| Item                               | State                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| Current version                    | v0.1.0                                                                        |
| Current phase                      | Phase 1 — Core 2D Editor, released 2026-12-16                                 |
| Current branch                     | `develop` for integration and protected `main` for production                 |
| Release source                     | `eb6e45eab2b37d278831849916afa5b2334e78f9`                                    |
| Latest accepted and hosted release | [v0.1.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.1.0) |
| Project schema                     | Version 1. Phase 1 is the first release to write project data                 |
| Phase gate                         | All eight Phase 1 release milestones passed                                   |

## Release milestone ledger — Phase 1, v0.1.0

| Milestone                         | Status | Evidence                                                                                                                                                                                                                                                                                             |
| --------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation completed          | PASS   | 2D editor, wall geometry and history, isolated local saves, JSON exchange, and display in mm, m, in and ft. [Changelog](CHANGELOG.md)                                                                                                                                                                |
| Automated testing completed       | PASS   | Exact release source passed [protected main CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49823537228) with 35 Vitest tests and 24 browser tests. The local run passed 35 Vitest and 40 browser tests                                                                             |
| Manual acceptance completed       | PASS   | [User acceptance at the release revision](https://github.com/omkarkonduskar/Floor-Plan-3D/blob/eb6e45eab2b37d278831849916afa5b2334e78f9/PROJECT_STATUS.md#phase-1-manual-acceptance) explicitly includes metres and feet                                                                             |
| Source code committed and pushed  | PASS   | `eb6e45eab2b37d278831849916afa5b2334e78f9` merged through [integration PR #3](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/3) and [production PR #4](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/4)                                                                                 |
| GitHub Release published          | PASS   | Annotated tag `v0.1.0` resolves to the release source. [Published prerelease and checksummed archives](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.1.0)                                                                                                                          |
| Production deployment completed   | PASS   | Pages deployment `8603199422` through [run 49823871233](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49823871233) with recorded owner approval and administrator bypass disabled                                                                                                     |
| Production verification completed | PASS   | Automated HTTP checks and live Chrome browser smoke tests on [production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/). The optional host-root favicon returned 404. All app assets and functionality in the smoke passed |
| Rollback checkpoint established   | PASS   | Both archive checksums verified independently. Production and staging served from the extracted archive in an isolated local Chrome rehearsal. [Checkpoint](ROLLBACK.md#current-checkpoints)                                                                                                         |

## Phase 1 manual acceptance

On 2026-12-16, the user reported manually verifying and accepting Phase 1 v0.1.0, including metres and feet, and authorized its release and production deployment. The accepted application changes are in `b946c3b`. The follow-up `72c146f` changed only the hosted test runner setup and its documentation. The user's acceptance did not specify a browser or URL.

## Phase 0 acceptance

The user accepted v0.0.1 after manually verifying both hosted sites in Mozilla Firefox 162.0. The [v0.0.1 release](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1) remains the previous rollback checkpoint.

There were no failures in the final hosted or local release test suites. The initial hosted PR run passed after a slow browser dependency installation. Subsequent release checks used the pinned Playwright image. [Testing](TESTING.md) · [Known limitations](KNOWN_ISSUES.md) · [Deployment](DEPLOYMENT.md)

Phase 2 has not started.
