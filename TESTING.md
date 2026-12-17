# Testing

Install locked dependencies and Playwright browsers, then run the same checks used by CI.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install
pnpm check
```

GitHub CI uses the official Playwright image pinned to the test package version. For Linux hosts outside that image, use `pnpm exec playwright install --with-deps`. Set `TEST_BRANDED_BROWSERS=1` to include locally installed Chrome and Edge. Run `pnpm test` for the domain and component suites. To run `pnpm test:e2e` separately, build production and staging first. Browser tests reserve ports 43173 and 43174. Open `playwright-report/index.html` for the local report.

## Phase 2 results — v0.2.0 staging candidate

Windows, Node 24.24.0, pnpm 11.25.0, Playwright 1.66.0. The final run passed 45 Vitest cases and 55 browser cases, with zero failures. The five browser targets were Playwright Chromium, Firefox and WebKit and installed Chrome and Edge. Each browser ran three new architecture workflows and eight shell/core editor regressions. See the local `playwright-report/index.html` for individual results.

| ID    | Feature and expected result                                                            | Actual evidence                                                                                                                                                                                 | Status     | Severity |
| ----- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------- |
| P2-01 | Quality checks and both static builds succeed                                          | Formatting, ESLint, TypeScript and production-mode and staging-mode builds passed                                                                                                               | PASS       | High     |
| P2-02 | T/X, overlaps, angled, concave, nested and partitioned fixtures calculate usable space | Graph and known area/perimeter fixtures passed. The 4 × 3 m, 150 mm outline measured 10.9725 m² and 13.4 m of usable perimeter                                                                  | PASS       | High     |
| P2-03 | Openings follow walls and invalid fits are rejected                                    | Unit fixtures covered host edits, splits/joins, same-host and coincident-host overlaps, and deletion. Browser cases verified opening controls and save/reload                                   | PASS       | High     |
| P2-04 | Room labels and wall dimensions update after edit                                      | Browser cases named a room, added a wall dimension, changed a wall from 4000 to 4200 mm and restored the updated plan                                                                           | PASS       | High     |
| P2-05 | Raster import, locking, calibration and storage work                                   | Each browser imported a real PNG, calibrated the reference from 6000 to 12000 mm wide, locked it and restored it. Invalid embedded formats and oversized raster headers were rejected in Vitest | PASS       | High     |
| P2-06 | Phase 1 saves and regressions remain compatible                                        | All five browsers migrated a schema 1 IndexedDB save and verified the previous record was byte-for-byte unchanged. All 40 inherited browser checks passed                                       | PASS       | High     |
| P2-07 | Previous release can be restored                                                       | Downloaded v0.1.0, checked its published Pages checksum and opened both archived paths in isolated Chrome                                                                                       | PASS       | High     |
| P2-08 | Production dependency advisory check completes                                         | Registry audit reported no known vulnerabilities                                                                                                                                                | PASS       | Medium   |
| P2-09 | Hands-on candidate acceptance, Safari and assistive technology                         | Pending. A screenshot of the actual local staging build is in the user guide. Playwright WebKit provides engine coverage only                                                                   | NOT TESTED | Medium   |
| P2-10 | Hosted CI and public v0.2.0 release                                                    | Candidate built and served locally. Production and hosted staging remain v0.1.0                                                                                                                 | NOT TESTED | High     |

### Phase 2 manual acceptance

Run `pnpm install --frozen-lockfile`, `pnpm build:staging`, then `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort --bypass-lock`. Open http://127.0.0.1:4174/staging/. Use a clean browser profile or back up any existing test plan.

| ID  | Actions                                                                                                                                                    | Expected result                                                                                                | Failure example                                                               |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| M21 | Use Metric (mm), start at (0, 0), and draw exact walls of 4000 at 0°, 3000 at 90°, 4000 at 180°, and 3000 at −90°. Finish. Rename Room 1 to Living room    | One room shows 10.97 m² and perimeter 13400 mm. The edited name appears on the plan                            | Wrong area or no enclosed room                                                |
| M22 | In the same plan, start a new exact wall at (2000, 0), length 3000 at 90°                                                                                  | Two rooms show about 5.27 m² each. Undo returns the single outline                                             | Duplicate/phantom room or no partition                                        |
| M23 | Undo the partition. Select Wall 1 and add a door. Select Wall 2 and add a window. Change door type, flip it, and try entering a width exceeding its host   | Gaps and symbols appear and respond to edits. The invalid width shows an error and does not change the opening | Floating opening, overlap accepted, or invalid edit replaces the old geometry |
| M24 | Select Wall 1 and choose Dimension selected wall. Change length to 4200 mm. Add a free Dimension and Text annotation through their toolbar tools           | The attached measurement updates to 4200 mm and free annotations can be edited or hidden                       | Detached measurement or annotation missing after save                         |
| M25 | Import a small PNG, JPEG, or WebP. Calibrate image by selecting two points, then enter twice the displayed known distance. Lock the layer. Save and reload | The image doubles in width about the first point; persisted size and lock are restored                         | Wrong scale, lost reference, or calibration still enabled while locked        |
| M26 | Import a backup exported by v0.1.0. Save and export. Open the new file in this candidate. Check the shell at 390 px                                        | Old walls and unit preference survive. Schema 2 opens here. The layout fits without horizontal overflow        | Legacy file rejected, lost geometry or clipped controls                       |

## Phase 1 results — v0.1.0

Run date 2026-12-16. Windows, Node 24.24.0, pnpm 11.25.0 and Playwright 1.66.0. All 35 Vitest cases passed (33 domain and editor logic cases, 2 shell component cases). All 40 browser cases passed (8 each on Playwright Chromium, Firefox and WebKit, and installed Chrome and Edge). The 40 include 10 shell regression cases. See the local `playwright-report/index.html` for individual browser runs.

| ID    | Feature and expected result                                         | Actual result                                                                                                                                                       | Status     | Severity |
| ----- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------- |
| P1-01 | Frozen install and code quality gates succeed                       | Lockfile install, formatting, lint and strict type checks passed                                                                                                    | PASS       | High     |
| P1-02 | Coordinate, snap, wall and history invariants hold                  | Pure tests passed for screen transforms, snap ordering and tolerance, topology, geometry validation and snapshots                                                   | PASS       | High     |
| P1-03 | Existing skip link, About dialog and responsive loading work        | All 10 shell browser cases and both shell component cases passed. WebKit starts the keyboard case with direct skip-link focus                                       | PASS       | High     |
| P1-04 | Users can draw and edit a precise closed wall outline               | Four exact walls created, a shared endpoint updated a neighboring wall, undo and redo worked, and deletion and reload restored the expected wall set                | PASS       | High     |
| P1-05 | Pointer controls and display units work                             | Pointer snapped to grid, drag changed the selected endpoint, panning and zoom kept walls intact and the imperial length matched                                     | PASS       | High     |
| P1-06 | JSON exchanges a real project and rejects malformed files safely    | Downloaded JSON imported with the original wall, malformed JSON left the current plan intact, and cancelling replacement retained the saved plan                    | PASS       | High     |
| P1-07 | Saves persist and concurrent or shared-origin sessions are isolated | Reload restored the save, a stale tab got a conflict, and production and staging kept different plans on one origin                                                 | PASS       | High     |
| P1-08 | Static builds and subpath hosting work                              | Both modes built and served. Staging loaded under /staging/ at 390 px without horizontal overflow or external requests                                              | PASS       | High     |
| P1-09 | Accepted rollback artifact can be served locally                    | Downloaded the published v0.0.1 Pages archive and checked both environments, revision metadata and About in Chrome                                                  | PASS       | High     |
| P1-10 | Phase 1 hands-on candidate acceptance                               | The user manually verified and accepted v0.1.0 including metres and feet                                                                                            | PASS       | High     |
| P1-13 | Safari and assistive technology                                     | Safari and assistive technology checks remain pending. Playwright WebKit is included in the automated matrix                                                        | NOT TESTED | Medium   |
| P1-11 | Hosted CI, release and public deployment                            | Protected main CI passed 35 Vitest and 24 browser tests. The public staging and production smoke checks passed                                                      | PASS       | High     |
| P1-12 | All four display units preserve geometry and round-trip             | Browser checks drew 3.048 m, displayed 10 ft, edited to 12.5 ft, verified 3810 mm and 150 in, and restored feet after reload. JSON round-trips all four preferences | PASS       | High     |

An initial Phase 0 baseline browser run found an existing local preview using the default port. Browser tests now use dedicated preview ports. In the first Phase 1 browser run, one Units selector timed out on each of five targets. The final suite passed after selecting the combobox by accessible role and name.

### Hosted release evidence

[Main CI 49823537228](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49823537228) passed for `eb6e45eab2b37d278831849916afa5b2334e78f9`, with 35 Vitest and 24 Playwright tests in the pinned Linux browser image. [Pages run 49823871233](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49823871233) recorded owner approval, published the archive, deployed production and staging, and passed the separate HTTP checks.

Chrome 159.0.8154.60 verified both live pages at 390 px, the About and Guide dialogs, drawing a 3.048 m wall and displaying it as 10 ft, reload recovery, and independent staging and production save slots on the same origin. Chrome emitted an unrelated HTTP 404 for the optional site-root favicon. The remaining application network and console checks passed. The two published archives matched their SHA-256 values and the extracted site passed a local Chrome restore rehearsal.

### Manual candidate acceptance

In the repository root, run `pnpm build:staging` and then `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort --bypass-lock`. Open http://127.0.0.1:4174/staging/. Use a separate browser profile or export any existing test plan before replacing the staging save slot.

| ID  | Starting conditions and actions                                                                                                                                        | Expected result                                                                                                                            | Failure examples                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| M11 | Open the candidate from a fresh page. Verify v0.1.0, Tab to Skip to workspace, activate it, then open About and dismiss with Escape                                    | Workspace takes focus. About opens, shows the version, closes, and returns focus                                                           | Blank page, stale version, trapped or lost focus                        |
| M12 | Choose New, then Draw wall. With start X and Y at 0, add exact walls with length/angle pairs 4000/0, 3000/90, 4000/180, 3000/−90. Finish the chain                     | Four walls form a rectangle. The list shows alternating 4000 and 3000 mm                                                                   | Missing walls, wrong angles, or a visibly open outline                  |
| M13 | Select Wall 1, change Length to 4200 mm and Thickness to 180 mm, and apply. Undo and redo. Drag a selected endpoint. Pan, zoom, toggle Grid and Snap, and use Fit plan | Wall 2 follows the shared endpoint. Undo restores the previous dimensions and redo re-applies them. Camera operations leave geometry alone | Detached endpoint, ignored input, or a view action changes a wall       |
| M14 | Save locally and reload. Export JSON, create a New plan and import the downloaded file. Then try importing a file containing only a left brace                         | The saved plan reopens. A valid import restores dimensions. Invalid JSON shows an error and leaves the current plan intact                 | Lost save, changed dimensions, or invalid import replaces the plan      |
| M15 | In a fresh view use a 390 px responsive viewport and reload. Open Guide and select a wall using its list button                                                        | No horizontal page overflow, Guide opens, and the numeric wall controls remain reachable                                                   | Clipped project controls, styles missing or wall selection inaccessible |

| M16 | Choose Metres, draw an exact 3.048 m wall, then switch to Feet. Edit its length to 12.5 ft, switch to millimetres and inspect the length, then save in Feet and reload | The same wall first reads 10 ft, then 3810 mm after the edit. The saved plan reopens in Feet | Unit changes resize the wall, the numeric edit converts incorrectly, or the saved unit preference is lost |

## Phase 0 acceptance evidence

Run date 2026-12-16. Local environment Windows, Node 24.24.0, pnpm 11.25.0, Vite 8.4.4, Vitest 5.1.2 and Playwright 1.66.0.

| ID    | Feature and expected result                                                 | Actual result                                                                                       | Status         | Severity |
| ----- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------- | -------- |
| P0-01 | Frozen installation resolves the locked graph                               | pnpm frozen installation and supply-chain checks succeeded                                          | PASS           | High     |
| P0-02 | Formatting, lint and strict type checks succeed                             | Prettier, ESLint and TypeScript exited successfully                                                 | PASS           | Medium   |
| P0-03 | Units and axes map correctly, and invalid project structures are rejected   | 11 domain tests passed                                                                              | PASS           | High     |
| P0-04 | Shell exposes semantic controls and requests the modal                      | 2 component tests passed. The native dialog call is substituted in jsdom                            | PASS           | Medium   |
| P0-05 | Dev app responds and renders Workspace and About                            | Automated Chrome smoke reached all three checks                                                     | PASS           | High     |
| P0-06 | Both static outputs build and include local assets                          | Vite emitted `dist/` and `dist-staging/`                                                            | PASS           | High     |
| P0-07 | Production shell supports skip navigation, About dismissal and focus return | See browser matrix                                                                                  | PASS           | High     |
| P0-08 | Staging subpath loads CSS, fits 390 px and makes zero external requests     | See browser matrix                                                                                  | PASS           | High     |
| P0-09 | Dependency audit reports known advisories                                   | `pnpm audit` reported no known vulnerabilities                                                      | PASS           | High     |
| P0-10 | Hosted GitHub Actions and artifact upload run successfully                  | Ubuntu passed 13 Vitest and 6 Playwright tests, built both targets and uploaded all three artifacts | PASS           | High     |
| P0-11 | Hosted staging and production serve the verified artifacts                  | Chrome smoke checks passed on both public URLs with matching source revision                        | PASS           | High     |
| P0-12 | Verify real Safari and manual assistive technology use                      | No Safari environment or manual accessibility session                                               | NOT TESTED     | Medium   |
| P0-13 | Verify persistence, imports and editing                                     | These capabilities begin in later phases                                                            | NOT APPLICABLE | High     |

## Hosted evidence

[CI run 49796489128](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49796489128) passed on GitHub-hosted Ubuntu with Chromium, Firefox and WebKit. It archived both builds and the Playwright report. The initial [staging deployment](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49796888906) passed a live Chrome smoke test before promotion. The first production run reported success while the root still served the staging landing page. After using a distinct Pages dispatch commit, [production deployment 49798417830](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/49798417830) passed live Chrome 159.0.8154.60 checks on both URLs. The checks covered revision metadata, styled rendering at 390 px, network and page errors, keyboard skip navigation and About dismissal with focus return.

## Browser results

| Browser                           | P0-07 and P0-08 |
| --------------------------------- | --------------- |
| Playwright Chromium 160.0.8195.19 | 2 passed        |
| Playwright Firefox 162.0          | 2 passed        |
| Playwright WebKit 27.2            | 2 passed        |
| Google Chrome 158.0.8127.108      | 2 passed        |
| Microsoft Edge 159.0.4402.55      | 2 passed        |

No hands-on manual tests were executed in that engineering run. The user later accepted v0.0.1 after manually verifying the two hosted sites in Firefox 162.0. No visual regression comparisons were executed. An initial jsdom run failed because jsdom lacks `showModal`, which the component test now substitutes. An initial restricted browser run could not launch four browser channels. An unrestricted run exposed WebKit's default Tab behavior. Both Tab and Alt+Tab skipped the link in the Windows WebKit runner. The final WebKit test focuses the skip link directly before testing Enter and modal keyboard behavior. Sequential tab order is covered by the other four targets. [Playwright WebKit keyboard navigation](https://github.com/microsoft/playwright/issues/5609)

## Manual verification

| ID  | Starting conditions and actions                                                                                                                                                        | Expected result                                                                                                                         | Failure examples                                  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| M01 | From a frozen install run `pnpm dev` and open http://localhost:5173 in Chrome or Edge                                                                                                  | Workspace, About button and footer version v0.0.1 appear                                                                                | Blank page, incorrect version or missing styles   |
| M02 | On a freshly loaded workspace, press Tab then Enter. Tab to About, press Enter, then Escape. Reopen About and select Close                                                             | Skip link appears and focuses Workspace. Dialog opens and both dismissal methods close it. Keyboard focus returns to About after Escape | Hidden focus, failure to open/close or lost focus |
| M03 | Stop the dev server. Run `pnpm build` and `pnpm preview --host 127.0.0.1 --port 4173 --strictPort`. Open http://127.0.0.1:4173 and repeat M02. Use a 390 px responsive viewport        | Same shell and interactions, without horizontal scrolling or console errors                                                             | Asset 404, layout clips or About fails            |
| M04 | Run `pnpm build:staging` and `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort`. Load http://127.0.0.1:4174/staging/ with the Network panel open | Styled workspace and local static asset requests under the staging origin                                                               | Missing CSS, blank page or external request       |
