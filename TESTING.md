# Testing

Install locked dependencies and Playwright browsers, then run the same checks used by CI.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install
pnpm check
```

GitHub CI uses the official Playwright image pinned to the test package version. For Linux hosts outside that image, use `pnpm exec playwright install --with-deps`. Set `TEST_BRANDED_BROWSERS=1` to include locally installed Chrome and Edge. Run `pnpm test` for the domain and component suites. To run `pnpm test:e2e` separately, build production and staging first. Browser tests reserve ports 43173 and 43174. Open `playwright-report/index.html` for the local report.

## Phase 4 local results — v0.4.0

The 2026-12-20 Windows run passed formatting, ESLint, TypeScript, 51 Vitest cases, both static builds and 80 Playwright cases. Chromium, Firefox, WebKit, Chrome and Edge each passed 16 cases. All 65 inherited browser regressions passed. There were no failures or skips in the final run.

The new tests cover drag-and-drop placement, 3D mesh selection and shared edits, material and lighting persistence, placement warning geometry, and migration from schema 2. The migration browser case saved to `current-v3` and confirmed that `current-v2` remained byte-for-byte unchanged. A separate isolated Chrome check uploaded a synthetic PNG texture, applied it, saved and reloaded, and opened the WebGL viewport without page errors.

The frozen install succeeded. Staging output is in `dist-staging/` and production-mode output is in `dist/`. Vite reported the 599.69 kB minified lazy 3D chunk, 151.03 kB gzip. Hosted exact-revision CI and manual acceptance are pending.

## Phase 4 manual acceptance — v0.4.0

Use a clean browser profile or export an existing staging plan before replacing it. Run the following from the repository root, open [local staging](http://127.0.0.1:4174/staging/) and confirm **About** shows v0.4.0 and Phase 4.

```powershell
pnpm install --frozen-lockfile
pnpm build:staging
pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort --bypass-lock
```

| ID  | Actions                                                                                                                                                    | Expected result                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| M41 | Draw a closed 4000 × 3000 mm room and add a door. Filter Living room, favourite Sofa, and drag it into the 2D plan. Open Split view                        | The selected asset appears at the same location in 2D and 3D. Favourite and category filters show the intended assets                  |
| M42 | In the 3D view select the sofa and change rotation and width in Placed furniture. Align and duplicate it, then undo and redo. Return to 2D to drag a piece | Both views update from the same edit. Editing, moving and duplicate operations follow history                                          |
| M43 | Move a piece into the door, wall or another piece. Try elevating and repositioning it                                                                      | Warnings explain the overlap, doorway, boundary or floor elevation. The intentional operation remains editable                         |
| M44 | Apply Brick to a wall face and Wood to a room floor. Upload a small local PNG as a furniture texture, vary repetition and rotation, then save              | The finish appears on its target in 3D, with floor colour also visible in the plan. Local textures persist after reload                |
| M45 | Place a floor lamp. Switch lighting presets, change brightness and toggle Furniture lights, then save and reload                                           | Illumination changes. Reopening preserves furniture, finishes and lighting                                                             |
| M46 | Import a known v0.3.0 schema 2 backup. Save and export the candidate, then open that backup again                                                          | The original backup remains unchanged. The candidate writes schema 3 and preserves the existing walls, openings, rooms and annotations |

Record the candidate revision or build identity, URL, browsers, device and check results when signing off.

## Phase 3 local results — v0.3.0

Run date 2026-12-17. Windows, Node 24.24.0, pnpm 11.25.0 and Playwright 1.66.0. The final `pnpm check` passed with 48 Vitest cases and 65 Playwright cases. All 55 inherited browser regressions passed. Chromium, Firefox, WebKit, Chrome and Edge each ran 13 browser cases, including a real WebGL scene and a separate forced WebGL 2 failure test. No cases were skipped.

| Check                                                           | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frozen install, formatting, ESLint and TypeScript               | PASS                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Geometry regression and new numeric fixtures                    | PASS. Tests check door and window apertures at multiple depths, under-window and over-opening solids, rotated coincident hosts, nested room holes, and slab and ceiling elevations                                                                                                                                                                                                                                                                               |
| Preview and editing integration                                 | PASS. Tests use the staging build to switch with Tab, draw in Split view, change cutaways, add and undo a door, redo, and reopen the saved plan                                                                                                                                                                                                                                                                                                                  |
| Fallback and existing editor                                    | PASS. Blocking WebGL 2 leaves the editor usable at 390 px. Units, wall editing, storage, legacy migration, JSON, architecture and reference-image coverage passed                                                                                                                                                                                                                                                                                                |
| Cross-release JSON compatibility                                | PASS in isolated Chrome. A plan with a 4200 mm wall and hosted door exported from published v0.2.0 opened in local v0.3.0. The v0.3.0 export retained schema 2 and structurally identical floor data and opened back in published v0.2.0                                                                                                                                                                                                                         |
| Static output                                                   | PASS. `dist/` and `dist-staging/` built. Vite warned about the lazy 584.69 kB minified 3D chunk, 146.35 kB gzip                                                                                                                                                                                                                                                                                                                                                  |
| Hosted exact-release CI, manual acceptance and production smoke | PASS. [Exact main CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50617713457): 48 Vitest and 38 Playwright cases passed, with the Firefox 3D scene test skipped because hosted Firefox lacked WebGL 2. The same case passed in local Firefox. The owner accepted the candidate. Both public paths passed HTTP and Chrome smoke tests after the [approved deployment](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50617885024) |

## Phase 3 manual acceptance — v0.3.0

From the repository root, run the following commands and open [local staging](http://127.0.0.1:4174/staging/). Use a clean browser profile or export the existing staging plan before replacing it. Confirm the About dialog shows v0.3.0 and Phase 3.

```powershell
pnpm install --frozen-lockfile
pnpm build:staging
pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort --bypass-lock
```

| ID  | Actions                                                                                                                                                      | Expected result                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| M31 | Set Metric (mm). Draw a closed rectangle from (0, 0) using 4000 mm at 0°, 3000 mm at 90°, 4000 mm at 180° and 3000 mm at −90°. Finish and choose Split view  | 2D shows one room of 10.97 m². 3D shows four wall runs and a floor slab in the same orientation                                                    |
| M32 | Add a door to wall 1 and a window to wall 2. Use Roof off, orbit toward the openings, then change the window sill or width in the inspector                  | The door breaks the wall down to the floor. The window retains its sill and wall above. Both gaps update with the 2D edits                         |
| M33 | Select Full building, Roof off and Low walls. Change the room ceiling height to 3000 mm and inspect Full building from the side                              | The ceiling becomes visible only in Full building. Low walls truncates walls at 1.2 m. Full building uses the edited ceiling height                |
| M34 | Try drag, right-drag, scroll, Fit building and Top view. Focus the 2D canvas and press Tab. Return to Split view and edit wall thickness, then Undo and Redo | Camera controls frame and navigate the model. Tab switches views and moves focus to the view button. Both views follow committed edits and history |
| M35 | Save locally, reload and reopen 3D. Import a v0.2.0 JSON backup and inspect it in Split view. Repeat a view switch at 390 px or on a phone                   | Saved and imported geometry matches the 2D plan. Narrow split view stacks without horizontal scrolling                                             |
| M36 | In a browser profile or environment without WebGL 2, open 3D, return to 2D and add a wall                                                                    | The preview shows an explanation and the 2D editor remains usable                                                                                  |

Record the URL, version, browser and device, check IDs and any accepted limitations when signing off. [User guide](USER_GUIDE.md) · [Known limitations](KNOWN_ISSUES.md)

## Phase 2 results — v0.2.0

Windows, Node 24.24.0, pnpm 11.25.0, Playwright 1.66.0. The final run passed 45 Vitest cases and 55 browser cases, with zero failures. The five browser targets were Playwright Chromium, Firefox and WebKit and installed Chrome and Edge. Each browser ran three new architecture workflows and eight shell/core editor regressions. See the local `playwright-report/index.html` for individual results.

| ID    | Feature and expected result                                                            | Actual evidence                                                                                                                                                                                                                                                                          | Status | Severity |
| ----- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| P2-01 | Quality checks and both static builds succeed                                          | Formatting, ESLint, TypeScript and production-mode and staging-mode builds passed                                                                                                                                                                                                        | PASS   | High     |
| P2-02 | T/X, overlaps, angled, concave, nested and partitioned fixtures calculate usable space | Graph and known area/perimeter fixtures passed. The 4 × 3 m, 150 mm outline measured 10.9725 m² and 13.4 m of usable perimeter                                                                                                                                                           | PASS   | High     |
| P2-03 | Openings follow walls and invalid fits are rejected                                    | Unit fixtures covered host edits, splits/joins, same-host and coincident-host overlaps, and deletion. Browser cases verified opening controls and save/reload                                                                                                                            | PASS   | High     |
| P2-04 | Room labels and wall dimensions update after edit                                      | Browser cases named a room, added a wall dimension, changed a wall from 4000 to 4200 mm and restored the updated plan                                                                                                                                                                    | PASS   | High     |
| P2-05 | Raster import, locking, calibration and storage work                                   | Each browser imported a real PNG, calibrated the reference from 6000 to 12000 mm wide, locked it and restored it. Invalid embedded formats and oversized raster headers were rejected in Vitest                                                                                          | PASS   | High     |
| P2-06 | Phase 1 saves and regressions remain compatible                                        | All five browsers migrated a schema 1 IndexedDB save and verified the previous record was byte-for-byte unchanged. All 40 inherited browser checks passed                                                                                                                                | PASS   | High     |
| P2-07 | Previous release can be restored                                                       | Downloaded v0.1.0, checked its published Pages checksum and opened both archived paths in isolated Chrome                                                                                                                                                                                | PASS   | High     |
| P2-08 | Production dependency advisory check completes                                         | Registry audit reported no known vulnerabilities                                                                                                                                                                                                                                         | PASS   | Medium   |
| P2-09 | Hands-on candidate acceptance                                                          | The user reported manually verifying and accepting v0.2.0 on 2026-12-17. Browser and device details were unspecified. Safari and assistive technology remain unverified                                                                                                                  | PASS   | Medium   |
| P2-10 | Hosted CI and public v0.2.0 release                                                    | [Exact main CI](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50084904350) passed 45 Vitest and 33 browser cases. Both live paths passed HTTP and Chrome checks after the [approved deployment](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50085781185) | PASS   | High     |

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
