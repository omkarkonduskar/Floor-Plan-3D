# Known issues in v0.0.1

- Hosted CI and staging/production deployment require a configured GitHub repository or another static host. The workspace has no Git remote or configured commit identity.
- Safari, screen-reader behavior and visual regression are unverified. Playwright WebKit provides engine coverage on Windows.
- The shell has no editor, project persistence or offline installation. These are scheduled in the [roadmap](ROADMAP.md).
- The initial pnpm install recorded a version-specific minimum-release-age exception for Vite 8.4.4. The version remains locked. Revisit the exception after the age window.
