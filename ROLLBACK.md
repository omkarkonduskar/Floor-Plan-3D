# Rollback

Application rollback and project-data recovery are separate operations. Retain the exact deployed artifact, its checksum and a verified source/lockfile reference for every release. Establish and record the checkpoint before closing a phase.

## Per-release checkpoint template

| Milestone                         | Evidence to carry into the checkpoint                                                                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Implementation completed          | Application version, development phase and changelog                                                                                                       |
| Automated testing completed       | Verified source CI run and build report                                                                                                                    |
| Manual acceptance completed       | Sign-off evidence and accepted candidate identity                                                                                                          |
| Source code committed and pushed  | Protected branch, release SHA, annotated tag and lockfile                                                                                                  |
| GitHub Release published          | Published release URL, artifact and SHA-256                                                                                                                |
| Production deployment completed   | Workflow run, deployment ID, URL and artifact revision                                                                                                     |
| Production verification completed | Live smoke record for this revision                                                                                                                        |
| Rollback checkpoint established   | Archive retrieval and verification, previous version and checkpoint, schema and storage/cache compatibility, rehearsal result or reason it was impractical |

Use PASS, FAIL, BLOCKED, NOT TESTED or NOT APPLICABLE in the active milestone ledger. Checkpoints should retain the tag, artifact, checksum and tested rollback or recovery procedure independently of CI artifact retention.

## Restore an application version

1. Identify the desired published release and compare its project schema, storage and cache compatibility with the live version. Export project backups through a compatible app before taking any storage or migration action.
2. Download the exact archive to an empty directory. For a checksummed release, download both `floor-plan-3d-<tag>-pages.tar` and its `.sha256` file, then compare the SHA-256 of the archive with the published checksum. For the legacy v0.0.1 archive, retrieve the asset from its original GitHub Release and record verification against the GitHub asset digest if available. Preserve the archived root and `staging/` folder together.
3. Extract the archive into a fresh `site/` directory. Rehearse locally on an isolated origin with `pnpm exec vite preview --outDir rollback/site --host 127.0.0.1 --port 4180 --strictPort --bypass-lock` when the archive was extracted to `rollback/site`. Open the root and `/staging/` and check the version, assets and basic functionality.
4. For hosted Pages restoration, use a new approved deployment commit on protected `main`. Use the existing Pages publishing workflow and its concurrency group to carry the archive through the `github-pages` review gate. The normal promotion job expects an exact current CI run, so restoring a historical archive requires a reviewed recovery change to that workflow. Have the recovery path download and verify the selected release asset, extract it to the Pages directory, then use `actions/upload-pages-artifact` and `actions/deploy-pages` with `pages: write` and `id-token: write`. Use a distinct dispatch SHA and preserve normal approval and branch protection. Keep the previous tag, source history and archive intact.
5. Verify both hosted URLs and their release metadata, assets and browser behavior. Record the restore run and verification separately from the original deployment.

## Data safety

v0.4.0 writes schema 3 to `current-v3`. v0.3.0 reads its original `current-v2` on the same origin and build mode. Preserve both slots and export a schema 3 backup before rolling back. v0.3.0 cannot read the newer export. Reopen it with v0.4.0 or a compatible editor to recover furniture and other edits made after migration.

Leave browser data intact during an application rollback. Check project schema, IndexedDB versions, and service-worker and cache compatibility independently. Preserve project exports and pre-migration backups. Return to a compatible app or use a proven recovery path for newer schemas. Preserve original data when a downgrade is unavailable.

Before rolling back Phase 2 v0.2.0, export the current plan as schema 2 JSON and retain it. v0.1.0 reads its existing `current` record. Phase 2 writes `current-v2` in the same build-mode database and leaves `current` intact. A schema 2 export cannot be imported into v0.1.0. Returning to v0.2.0 exposes the newer saved copy again. To rehearse, download the [v0.1.0 archive](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.1.0), verify the published checksum and follow the isolated preview steps above.

## Current checkpoints

The current checkpoint is [v0.4.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.4.0), annotated source `c50e7bcce1b0d7e12f7078ea2dbd7175c742f2d5`. [Hosted CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/51370235785) verified its source and lockfile. The [approved Pages run](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/51370873452) deployed the exact archive to [production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/).

| Release asset                         | SHA-256                                                            |
| ------------------------------------- | ------------------------------------------------------------------ |
| `floor-plan-3d-v0.4.0-pages.tar`      | `e84659aa5d05eb9c92039a6a4d2403effabdf6140e6ecfc0c51114def949a805` |
| `floor-plan-3d-v0.4.0-playwright.tar` | `ccd60101cd59f9ee2a5b322a9f9c46fc6250521cec620dece3f2c1f230a07e2c` |

Both archives matched the release checksum manifest, and both extracted sites passed isolated Chrome rehearsal. Phase 4 uses schema 3 and preserves the Phase 3 schema 2 slot.

The preceding Phase 3 checkpoint is [v0.3.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.3.0), annotated source `f50d76203cae2bf689937eed78b3694c49ff1166`. [Hosted CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50617713457) verified its source and lockfile. The [approved Pages run](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50617885024) deployed the archived site to [production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/).

| Release asset                         | SHA-256                                                            |
| ------------------------------------- | ------------------------------------------------------------------ |
| `floor-plan-3d-v0.3.0-pages.tar`      | `6a45e95f4498000787a95c627e8bdde11b934c5ccff71d67dd3b4fe429b3de61` |
| `floor-plan-3d-v0.3.0-playwright.tar` | `c95aef0bfa916b8053cb08942cbb0ffedbfe0b9a2a5240c7d2cdcdbfdfe7a207` |

Both downloaded archives matched the published SHA-256 manifest. The extracted root and staging sites passed an isolated Chrome rehearsal. Schema 2 and the `current-v2` storage key are shared with v0.2.0. Preserve browser storage and export JSON before changing application versions.

For a Phase 3 rollback, v0.2.0 is the previous verified release. Phase 3 uses the same schema 2 JSON and `current-v2` IndexedDB record as Phase 2, with no database migration. A rollback on the same origin and build mode can read the current plan in v0.2.0. A Chrome check round-tripped project JSON between the local candidate and published v0.2.0. Export a JSON backup before restoring and leave browser storage intact. A local staging rollback uses the v0.2.0 archive with the isolated preview procedure above.

The preceding Phase 2 checkpoint is [v0.2.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.2.0), annotated source `1bdec1c0063426228117ef756808c0505136a2cf`. [Hosted CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50084904350) verified its source and lockfile. The [approved Pages run](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50085781185) published the archive to [production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/).

| Release asset                         | SHA-256                                                            |
| ------------------------------------- | ------------------------------------------------------------------ |
| `floor-plan-3d-v0.2.0-pages.tar`      | `33ff65425a954c1030bc2c833348ac5af0b25dcf0c401d5f62d83d5d2b8cad6c` |
| `floor-plan-3d-v0.2.0-playwright.tar` | `f9844bf764e60588c157a660026440b90fda2f384de0a27fb637cc6c5305ad72` |

Both archives matched the published SHA-256 manifest. Both extracted paths passed isolated Chrome rehearsal. Phase 2 uses schema 2 and the new save slot described above. The Phase 1 save remains recoverable in the same origin and build mode.

The preceding checkpoint is [v0.1.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.1.0), source commit `eb6e45eab2b37d278831849916afa5b2334e78f9`. [CI 49823537228](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49823537228) verified its source and pinned lockfile. [Pages run 49823871233](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49823871233) published the same archived files to [production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/). User acceptance and production verification are recorded in [PROJECT_STATUS.md](PROJECT_STATUS.md).

| Release asset                         | SHA-256                                                            |
| ------------------------------------- | ------------------------------------------------------------------ |
| `floor-plan-3d-v0.1.0-pages.tar`      | `8e5939031afa5c30ca7edc1f0313727f88103df00c3ec0ed8dd99b7c5553bc94` |
| `floor-plan-3d-v0.1.0-playwright.tar` | `b9add85ab3045a46d5d7758bef6591322f22c8601df7627fcf5739b3a4576e33` |

The published checksum file covers both archives. Both downloads matched it. The extracted production and staging sites passed a local Chrome rehearsal on a separate origin. Schema version 1 and the independent build-mode namespaces remain in use. No service worker or database migration applies to this release.

The Phase 0 checkpoint is [v0.0.1](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1). Its `floor-plan-3d-v0.0.1-pages.tar` archive includes the root and staging sites and passed the local restore smoke test. Its GitHub asset SHA-256 is `cc8e73d1a378e471599711e3eab2f14da2815f76fe7e07f6a6a7a373a258e961`. This release predates the separate checksum-file requirement. The v0.0.1 shell has no project UI and leaves the v0.1.0 IndexedDB save slot intact. To recover Phase 1 projects, return to v0.1.0 or a compatible later release on the same origin and build mode, or import the JSON backup in a compatible editor.
