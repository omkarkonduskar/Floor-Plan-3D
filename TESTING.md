# Testing v0.0.1

Install locked dependencies and Playwright browsers, then run the same checks used by CI.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install
pnpm check
```

On Linux CI use `pnpm exec playwright install --with-deps`. Set `TEST_BRANDED_BROWSERS=1` to include locally installed Chrome and Edge. Run `pnpm test` for the domain and component suites. To run `pnpm test:e2e` separately, build production and staging first. Browser tests reserve ports 4173 and 4174. Open `playwright-report/index.html` for the local report.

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

No hands-on manual tests or visual regression comparisons were executed. An initial jsdom run failed because jsdom lacks `showModal`, which the component test now substitutes. An initial restricted browser run could not launch four browser channels. An unrestricted run exposed WebKit's default Tab behavior. Both Tab and Alt+Tab skipped the link in the Windows WebKit runner. The final WebKit test focuses the skip link directly before testing Enter and modal keyboard behavior. Sequential tab order is covered by the other four targets. [Playwright WebKit keyboard navigation](https://github.com/microsoft/playwright/issues/5609)

## Manual verification

| ID  | Starting conditions and actions                                                                                                                                                        | Expected result                                                                                                                         | Failure examples                                  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| M01 | From a frozen install run `pnpm dev` and open http://localhost:5173 in Chrome or Edge                                                                                                  | Workspace, About button and footer version v0.0.1 appear                                                                                | Blank page, incorrect version or missing styles   |
| M02 | On a freshly loaded workspace, press Tab then Enter. Tab to About, press Enter, then Escape. Reopen About and select Close                                                             | Skip link appears and focuses Workspace. Dialog opens and both dismissal methods close it. Keyboard focus returns to About after Escape | Hidden focus, failure to open/close or lost focus |
| M03 | Stop the dev server. Run `pnpm build` and `pnpm preview --host 127.0.0.1 --port 4173 --strictPort`. Open http://127.0.0.1:4173 and repeat M02. Use a 390 px responsive viewport        | Same shell and interactions, without horizontal scrolling or console errors                                                             | Asset 404, layout clips or About fails            |
| M04 | Run `pnpm build:staging` and `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort`. Load http://127.0.0.1:4174/staging/ with the Network panel open | Styled workspace and local static asset requests under the staging origin                                                               | Missing CSS, blank page or external request       |
