# Deployment

| Environment | Build or server      | Location                                                     |
| ----------- | -------------------- | ------------------------------------------------------------ |
| Development | `pnpm dev`           | http://localhost:5173                                        |
| Staging     | `pnpm build:staging` | `dist-staging/`, published under `/staging/` with production |
| Production  | `pnpm build`         | `dist/`, published at the Pages root                         |

Use `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort --bypass-lock` to verify a candidate locally. Production preview uses `pnpm preview`. Asset references are relative. The public Pages paths share an origin. Keep staging and production build modes distinct so their IndexedDB namespaces stay isolated.

## Required release sequence

1. Finish implementation, update the version, changelog and guide, and run the local checks. Push the candidate to the development branch and verify hosted CI and the staging artifact. The existing verify workflow builds both modes, runs tests and uploads both static builds and the Playwright report.
2. Obtain explicit manual acceptance for the candidate. Record the approver, version, tested revision or build, date, environments, results and limitations in [PROJECT_STATUS.md](PROJECT_STATUS.md). Keep a permalink to the record in this GitHub repository, such as a PR comment. When the accepted behavior changes materially, rerun the affected tests and renew acceptance.
3. Add release notes at `docs/releases/v<version>.md` before merging. Include the phase, changes, limitations, tests, acceptance, compatibility, usage, deployment and rollback. Review the Git diff for credentials, private project files and local output. Merge to protected `main` through the required PR and checks. Confirm the intended release commit and the successful **Verify static builds** push run on that exact `main` commit. Record how it corresponds to the manually accepted candidate.
4. Dispatch the existing Pages workflow. For example, replace the two placeholder values and run:

   ```powershell
   gh workflow run deploy.yml --ref main -f target=production -f 'run_id=<main-ci-run-id>' -f 'acceptance_url=<acceptance-permalink>'
   ```

   A required reviewer compares the accepted candidate to the verified release and approves the `github-pages` environment job. The workflow checks approval before publishing, creates or verifies the annotated version tag, publishes the release archive, Playwright report and checksums, and deploys the verified bytes downloaded from that release. Development versions below v1.0.0 are prereleases.

5. Record the published release/tag and the Pages deployment result separately. After the HTTP smoke checks pass, open production and staging in a supported browser and verify version, base paths, assets, console, help and basic use. Check compatible save and reopen behavior with a test project where applicable. Check service workers and migrations when applicable. Record production verification independently of deployment success.
6. Verify the durable artifact and checksum, record the rollback checkpoint, and commit and push the closing evidence through the normal branch process. Keep the already published tag at the original release source. The next phase starts only after all applicable milestones below are verified.

## Repository setup and recovery

A maintainer must configure **Settings → Pages → Source → GitHub Actions** and **Settings → Environments → github-pages → Required reviewers**. Restrict Pages production workflows to protected `main`, and disable administrator bypass of environment protection. Preserve the initial-staging branch allowance only where the first unpublished site needs it. Without required reviewers or recorded approval, the production workflow stops before publication. [GitHub environment protection](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

The `initial-staging` target is available on `develop` for an unpublished Pages site. For an existing site, verify candidates locally or on an isolated staging host. The production workflow publishes both paths as one Pages deployment. A Pages dispatch commit should be distinct from an earlier staging-only dispatch commit because Pages can reuse deployment IDs for the same commit.

If a published release already exists, retries require the matching annotated tag and a byte-identical archived build. Stop on conflicts or drafts and inspect the existing records. After a deployment or smoke failure, leave the relevant milestone open and recover through the approved workflow or [rollback procedure](ROLLBACK.md). Preserve the working release, source history and project storage.

## Per-release milestone template

Use PASS, FAIL, BLOCKED, NOT TESTED or NOT APPLICABLE with evidence or a reason for each row.

| Milestone                         | Status | Evidence                                                |
| --------------------------------- | ------ | ------------------------------------------------------- |
| Implementation completed          |        | Version, phase, candidate SHA and changelog             |
| Automated testing completed       |        | Local results, staging artifact and exact main CI run   |
| Manual acceptance completed       |        | Approver, date, tested candidate and permalink          |
| Source code committed and pushed  |        | Remote release SHA, branch and merged PR                |
| GitHub Release published          |        | Annotated tag, release URL, archived build and checksum |
| Production deployment completed   |        | Pages run, deployment ID, URL and artifact revision     |
| Production verification completed |        | Automated HTTP results and browser smoke record         |
| Rollback checkpoint established   |        | Archive verification and compatibility from ROLLBACK.md |

## Current public baseline

Phase 2 [v0.2.0](https://github.com/omkarkonduskar/Floor-Plan-3D/releases/tag/v0.2.0) serves the [production root](https://omkarkonduskar.github.io/Floor-Plan-3D/) and [staging path](https://omkarkonduskar.github.io/Floor-Plan-3D/staging/), with distinct database namespaces. The [approved Pages run](https://github.com/omkarkonduskar/Floor-Plan-3D/actions/runs/50085781185) published both paths from the same release archive. See the [project status](PROJECT_STATUS.md) and [rollback checkpoint](ROLLBACK.md#current-checkpoints).

The v0.3.0 candidate is prepared in local `dist-staging/`. Follow [Phase 3 manual acceptance](TESTING.md#phase-3-manual-acceptance--v030) before any protected-main promotion or Pages dispatch.
