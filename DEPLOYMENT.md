# Deployment

| Environment | Build or server      | Location                                     |
| ----------- | -------------------- | -------------------------------------------- |
| Development | `pnpm dev`           | http://localhost:5173                        |
| Staging     | `pnpm build:staging` | `dist-staging/`, published under `/staging/` |
| Production  | `pnpm build`         | `dist/`, served by a static host             |

Use `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort` to verify a subpath locally. Production preview uses `pnpm preview`. Asset references are relative.

CI uploads both builds when verification passes. Enable GitHub Actions as the Pages source. For the initial release, dispatch **Publish verified build to GitHub Pages** on `develop` with target `initial-staging` and the successful verification run ID. Verify the shell at `/staging/`. Promote through a distinct deployment commit on `main` and dispatch with target `production` and the same verification run ID. Pages identifies deployments by the dispatch commit, so staging and production require different dispatch commits when publishing different site contents. The workflow verifies that the artifact source is an ancestor of the production dispatch commit and that only the listed deployment or reporting files changed. Production publication includes both builds. Each published build exposes its artifact source revision and environment in `release.json`.

Both published Phase 0 builds share a Pages origin. Phase 1 isolates future hosted saves with separate IndexedDB database names selected at build time. Keep the staging and production build commands distinct. The Phase 1 staging candidate is prepared locally in `dist-staging/`. The publicly hosted sites still serve v0.0.1. Configure Pages with a maintainer or administrator account. The account running the release also needs permission to push workflows and dispatch Actions. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

See the [Vite static deployment guide](https://vite.dev/guide/static-deploy).
