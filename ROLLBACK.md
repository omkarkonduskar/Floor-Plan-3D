# Rollback

## Revert the application

The accepted predecessor is [v0.0.1](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.0.1). Its archived Pages bundle contains both the root and the staging folder. Restore both together if rolling back the entire site.

1. Download and extract the prior archive into an empty folder. From PowerShell with GitHub CLI signed in, run:

   ```powershell
   New-Item -ItemType Directory -Path .\rollback-v0.0.1
   gh release download v0.0.1 --repo omkarkonduskar/Floor-Plan-3D --pattern floor-plan-3d-v0.0.1-pages.tar --dir .\rollback-v0.0.1
   New-Item -ItemType Directory -Path .\rollback-v0.0.1\site
   tar -xf .\rollback-v0.0.1\floor-plan-3d-v0.0.1-pages.tar -C .\rollback-v0.0.1\site
   ```

2. For a local preview, run `pnpm exec vite preview --outDir rollback-v0.0.1/site --host 127.0.0.1 --port 4180 --strictPort --bypass-lock`. Open the root and `/staging/` to verify both show `v0.0.1` and that About works.
3. For hosted GitHub Pages rollback, use a new approved deployment commit on protected `main` with a workflow that downloads the tagged release asset, extracts it to `site/` and runs `actions/upload-pages-artifact` and `actions/deploy-pages` for that folder. Give the job `pages: write` and `id-token: write`, then dispatch it through the `github-pages` environment. Use a new dispatch commit because Pages previously reused deployment IDs when staging and production shared a commit. The existing build promotion workflow expects a verification run ID and does not ingest release archives.
4. Verify both hosted URLs and their `release.json` files after the deployment. Record the rollback run and original archive. Rolling back this way preserves Git history.

## Preserve project data

Export JSON from v0.1.0 before rolling back. Keep browser site data intact. The v0.0.1 shell has no project UI and does not access the v0.1.0 IndexedDB save slot. Return to v0.1.0 or a compatible later release on the same origin and build mode to open the slot. JSON backups can also be imported on a different origin. Phase 1 has no database migration or service-worker cache to reverse.
