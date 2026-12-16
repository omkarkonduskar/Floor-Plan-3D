# Project status

| Item                  | State                                                              |
| --------------------- | ------------------------------------------------------------------ |
| Current version       | 0.0.1                                                              |
| Current phase         | Phase 0 — Architecture and Development Foundation                  |
| Branches              | `develop` for integration and protected `main` for production      |
| Latest verified build | `98f56ad6423960ed8bdd50b1264402c84b3277d7` on 2026-12-16           |
| Release               | `v0.0.1` Phase 0 prerelease on 2026-12-16. No prior stable release |
| Project schema        | Version 1 foundation contract. No persisted user projects          |
| Phase gate            | Local verification, hosted CI and both deployments passed          |

The shell, renderer-neutral model, geometry conventions, development tooling and CI are implemented. Windows PowerShell 5.1 verified the frozen install and build using Node 24.24.0 and pnpm 11.25.0. The final local suite passed 13 Vitest and 10 browser tests. Hands-on manual verification remains pending. See [testing](TESTING.md) and [known issues](KNOWN_ISSUES.md).

## Hosted verification

| Gate              | Evidence                                                                                                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub Actions    | [Verified artifact source](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49796489128). Ubuntu passed 13 unit/component and 6 browser tests and uploaded the builds and Playwright report                                                           |
| Staging           | [Live staging](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/) passed its Chrome smoke test before promotion. [Staging deployment](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49796888906)                                             |
| Production        | [Live production](https://omkarkonduskar.github.io/Floor-Plan-3D/) and staging both passed the final Chrome smoke test and reported the same artifact revision. [Production deployment](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49798417830) |
| Release archive   | [v0.0.1 Pages archive](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1)                                                                                                                                                                       |
| Production branch | `main` requires a pull request and a passing `verify` check                                                                                                                                                                                                       |

After the authorized switch to public repository visibility, Pages was enabled. The first production workflow reused the staging dispatch SHA and the public root still served the staging landing page. The successful promotion used deployment commit `9299f26` and reused the original CI artifacts. The two paths share one origin. Phase 0 stores no browser data, and separate storage namespaces are required before introducing hosted persistence.

Phase 1 has not started and requires acceptance. Its proposed goal is to draw and edit dimensioned walls with snapping, undo and redo, local save and restore, and validated JSON exchange.
