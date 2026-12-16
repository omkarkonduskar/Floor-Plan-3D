# Rollback

Redeploy a retained, previously verified production artifact through the configured static host. Verify the workspace, assets and reported version on the public origin. Keep the release tag and preserve its lockfile. If the artifact is unavailable, rebuild the tagged source under its pinned toolchain and verify before deployment. Phase 0 has no previous stable artifact.

Project rollback is independent of application rollback. Once persistence exists, retain pre-migration backups, reject unsupported newer schemas and preserve the source data. Document each release's database and service-worker compatibility before promoting it.
