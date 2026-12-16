# Deployment

| Environment | Build or server      | Location                                             |
| ----------- | -------------------- | ---------------------------------------------------- |
| Development | `pnpm dev`           | http://localhost:5173                                |
| Staging     | `pnpm build:staging` | `dist-staging/`, served on a separate staging origin |
| Production  | `pnpm build`         | `dist/`, served by a static host                     |

Use `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort` to verify a subpath locally. Production preview uses `pnpm preview`. Asset references are relative.

CI uploads both builds when verification passes. For hosted staging on Pages, use a separate repository configured with the Actions repository variable `DEPLOYMENT_TARGET=staging` and a distinct site origin. Enable Pages with GitHub Actions and dispatch the same workflow on `main` in that repository. Alternatively, publish the `floor-plan-staging` artifact to any separate static staging origin. For production on GitHub Pages, enable GitHub Actions in the Pages settings and dispatch **Publish verified build to GitHub Pages** on `main` after staging approval. The workflow verifies and publishes the same production artifact. Record the deployed URL, check the workspace and About dialog there, and archive the artifact and report with the version tag. For another static host, upload the contents of the verified production artifact.

Two project sites under the same GitHub owner use the same default hostname and therefore share an origin. Use different GitHub owners, a separate hostname for one site, or a different staging host. Configure Pages and the staging variable with a maintainer or administrator account. The account running the release also needs permission to push workflows and dispatch Actions. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

See the [Vite static deployment guide](https://vite.dev/guide/static-deploy).
