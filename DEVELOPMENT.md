# Development

Use Git, Node 24.24.0 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile` from the repository root. Run `pnpm dev` for hot reload, `pnpm format` to format project files, and `pnpm check` for all verification after installing Playwright browsers. Dependency updates must preserve exact direct versions and update the lockfile together.

On Windows, open a new terminal after installing Node and pnpm so it picks up your updated PATH. Check with `node --version` and `pnpm --version`. If PowerShell reports that scripts are disabled when launching `pnpm.ps1`, use `pnpm.cmd` to run the same commands under the existing execution policy.

Development defaults to port 5173. Production preview uses 4173, and staging uses 4174. Playwright starts separate previews on 43173 and 43174 so it can run while a manual preview is open. Project storage is origin-local and additionally namespaced by build mode.

The 3D preview needs WebGL 2. The Playwright Chromium target allows software graphics for the required scene smoke test. Unit tests exercise the geometry independently of the graphics driver. [Phase 3 testing](TESTING.md#phase-3-manual-acceptance--v030)

Keep commits focused. Add feature code within the module that owns it and keep renderer dependencies out of the domain layer. Update the status and test evidence before ending an iteration.
