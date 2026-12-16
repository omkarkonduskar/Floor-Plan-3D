# Deployment

| Environment | Build or server      | Location                                     |
| ----------- | -------------------- | -------------------------------------------- |
| Development | `pnpm dev`           | http://localhost:5173                        |
| Staging     | `pnpm build:staging` | `dist-staging/`, published under `/staging/` |
| Production  | `pnpm build`         | `dist/`, served by a static host             |

Use `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort` to verify a subpath locally. Production preview uses `pnpm preview`. Asset references are relative.

CI uploads both builds when verification passes. Enable GitHub Actions as the Pages source. For the initial release, dispatch **Publish verified build to GitHub Pages** on `develop` with target `initial-staging` and the successful verification run ID. Verify the shell at `/staging/`. Promote that commit to `main` and dispatch again with target `production` and the same verification run ID. The workflow checks the run and commit before downloading the original artifacts. Production publication includes both builds. Each published build exposes its commit and environment in `release.json`.

Both builds share a Pages origin. The shell stores no browser data. When adding persistence, separate storage namespaces for staging and production before publishing that feature. Configure Pages with a maintainer or administrator account. The account running the release also needs permission to push workflows and dispatch Actions. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

See the [Vite static deployment guide](https://vite.dev/guide/static-deploy).
