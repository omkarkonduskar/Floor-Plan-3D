# Project status

| Item            | State                                                                                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current version | [v0.4.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.4.0), published prerelease                                                                     |
| Current phase   | Phase 4 — Furniture and Interior Design, release complete                                                                                                               |
| Release source  | Protected main, annotated tag at `c50e7bcce1b0d7e12f7078ea2dbd7175c742f2d5`                                                                                             |
| Verification    | Local 51 Vitest and 80 Playwright cases passed. Hosted CI: 51 Vitest and 46 Playwright tests passed. Hosted Firefox skipped two WebGL 2 scene cases that passed locally |
| Public sites    | [Production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/) serve v0.4.0                       |
| Project schema  | Version 3. Schema 1 and 2 open as copies and their local records remain available                                                                                       |
| Rollback        | [Verified v0.4.0 and prior v0.3.0 checkpoints](ROLLBACK.md#current-checkpoints)                                                                                         |
| Next phase      | Phase 5 — Advanced 3D and Multi-Floor Design. Awaiting authorization                                                                                                    |

## Release milestone ledger — Phase 4, v0.4.0

| Milestone                         | Status | Evidence                                                                                                                                                                                                                                                                      |
| --------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation completed          | PASS   | Furniture library and editing in both views, material finishes and local textures, lighting, and placement warnings                                                                                                                                                           |
| Automated testing completed       | PASS   | Local quality checks, both builds, 51 Vitest and 80 Playwright cases. [Exact main CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/51370235785): 51 Vitest and 46 Playwright tests passed. Hosted Firefox skipped two WebGL 2 scene cases that passed locally |
| Manual acceptance completed       | PASS   | The owner accepted `55f74a1` on 2026-12-23. [Acceptance record](https://github.com/omkarkonduskar/Floor-Plan-3D/blob/c50e7bcce1b0d7e12f7078ea2dbd7175c742f2d5/PROJECT_STATUS.md#phase-4-manual-acceptance)                                                                    |
| Source code committed and pushed  | PASS   | The accepted tree was promoted through [PR #12](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/12) and [PR #13](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/13) to the tagged source                                                                           |
| GitHub Release published          | PASS   | The [prerelease](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.4.0) includes the annotated tag, exact Pages archive, Playwright report and SHA-256 manifest                                                                                                 |
| Production deployment completed   | PASS   | [Pages run 51370873452](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/51370873452) succeeded with required owner approval. Deployment record `8795543083`. Both paths use the same archive                                                                     |
| Production verification completed | PASS   | Both paths passed HTTP and Chrome 159.0.8154.113 smoke checks. Production covered furniture placement and rendering, material and lighting changes, save and reload. Staging covered narrow layout and storage isolation                                                      |
| Rollback checkpoint established   | PASS   | Both release archives matched the SHA-256 manifest. Both extracted paths passed an isolated Chrome rehearsal. [Rollback record](ROLLBACK.md#current-checkpoints)                                                                                                              |

See the [testing evidence](TESTING.md), [user guide](USER_GUIDE.md), [known limitations](KNOWN_ISSUES.md) and [rollback procedure](ROLLBACK.md).

## Phase 4 manual acceptance

On 2026-12-23 the user reported manually verifying and accepting Phase 4 v0.4.0 at candidate `55f74a1` and authorized publication and production deployment. The sign-off did not specify a browser, URL or exceptions.

## Release milestone ledger — Phase 3, v0.3.0

| Milestone                         | Status | Evidence                                                                                                                                                                                                                                                                           |
| --------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation completed          | PASS   | Shared-model 3D preview, split view, wall solids and opening voids, room slabs and ceilings, lighting, orbit controls, cutaways and WebGL fallback                                                                                                                                 |
| Automated testing completed       | PASS   | Local quality gates, both builds, 48 Vitest and 65 Playwright cases. [Exact main CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50617713457): 48 Vitest and 38 Playwright cases passed, with the Firefox 3D scene test skipped. Both hosted static builds passed |
| Manual acceptance completed       | PASS   | The user accepted candidate `baf3699` on 2026-12-20. [Acceptance record](https://github.com/omkarkonduskar/Floor-Plan-3D/blob/f50d76203cae2bf689937eed78b3694c49ff1166/PROJECT_STATUS.md#phase-3-manual-acceptance)                                                                |
| Source code committed and pushed  | PASS   | Accepted tree promoted through [PR #9](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/9) and [PR #10](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/10) to the tagged revision above                                                                                  |
| GitHub Release published          | PASS   | [v0.3.0 prerelease](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.3.0) contains an annotated tag, Pages archive, Playwright report and SHA-256 manifest                                                                                                          |
| Production deployment completed   | PASS   | [Pages run 50617885024](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50617885024) succeeded with the recorded required owner approval. Deployment record `8703543821`. The same artifact serves both paths                                                         |
| Production verification completed | PASS   | Both paths matched the release metadata and passed HTTP and Chrome 159.0.8154.112 checks. Production covered 3D preview, cutaway, openings and save/reload. Staging covered narrow layout and storage isolation.                                                                   |
| Rollback checkpoint established   | PASS   | Both archives matched the published checksum manifest. Both extracted paths passed isolated Chrome rehearsal. [Checkpoint](ROLLBACK.md#current-checkpoints)                                                                                                                        |

See [testing](TESTING.md), the [user guide](USER_GUIDE.md), [known limitations](KNOWN_ISSUES.md) and the [rollback procedure](ROLLBACK.md).

## Phase 3 manual acceptance

On 2026-12-20 the user reported manually verifying and accepting v0.3.0 and authorized publication and production deployment. The accepted candidate is `baf369903504d10392dd965b08fbbdd99fa2ee8b`. The sign-off did not specify a browser, URL or exceptions.

## Release milestone ledger — Phase 2, v0.2.0

| Milestone                         | Status | Evidence                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation completed          | PASS   | Wall junctions and split/join, hosted openings, usable room areas and labels, dimensions and notes, raster import and calibration                                                                                                                                                                                                                              |
| Automated testing completed       | PASS   | Local quality gates, both builds, 45 Vitest and 55 browser cases. [Exact main CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50084904350) passed quality checks, both builds, 45 Vitest and 33 browser cases                                                                                                                                 |
| Manual acceptance completed       | PASS   | Explicit user acceptance on 2026-12-17. [Acceptance record](https://github.com/omkarkonduskar/Floor-Plan-3D/blob/1bdec1c0063426228117ef756808c0505136a2cf/PROJECT_STATUS.md#phase-2-manual-acceptance)                                                                                                                                                         |
| Source code committed and pushed  | PASS   | The accepted tree was promoted through [PR #6](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/6) and [PR #7](https://github.com/omkarkonduskar/Floor-Plan-3D/pull/7) to the tagged revision above                                                                                                                                                        |
| GitHub Release published          | PASS   | [v0.2.0 prerelease](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.2.0), annotated tag, Pages archive, Playwright report and SHA-256 manifest                                                                                                                                                                                                 |
| Production deployment completed   | PASS   | [Pages run 50085781185](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50085781185) succeeded with required owner approval. Environment deployment record 8636326593. Both paths use the same artifact. The [first attempt](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50085281618) failed to find the uploaded Pages artifact |
| Production verification completed | PASS   | Live HTTP and Chrome checks passed on both paths. Production covered legacy-save preservation, room area, openings, linked dimension and save/reload. Staging covered narrow layout and storage isolation. An optional host-root favicon returned 404                                                                                                          |
| Rollback checkpoint established   | PASS   | Both downloaded archives matched the release checksum manifest. Both extracted paths passed isolated Chrome rehearsal. [Checkpoint and data compatibility](ROLLBACK.md#current-checkpoints)                                                                                                                                                                    |

See the [user guide](USER_GUIDE.md), [known limitations](KNOWN_ISSUES.md), and [rollback procedure](ROLLBACK.md).

## Phase 2 manual acceptance

On 2026-12-17 the user reported manually verifying and accepting the Phase 2 v0.2.0 candidate at `5f25a14` and authorized publication and production deployment. No browser, test URL or exceptions were specified. The candidate passed 45 Vitest tests and 55 browser tests locally.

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

The previous Phase 1 record is retained for continuity.
