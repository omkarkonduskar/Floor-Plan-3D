# Known issues in v0.0.1

- GitHub Actions emits runner warnings for actions that still declare Node.js 20. The runner executed those actions on Node.js 24. Track their upgrades before GitHub removes compatibility.
- The Pages builds share an origin. Introduce separate storage namespaces before exposing project persistence on either hosted build.
- Safari, screen-reader behavior and visual regression are unverified. Playwright WebKit provides engine coverage on Windows.
- The shell has no editor, project persistence or offline installation. These are scheduled in the [roadmap](ROADMAP.md).
- The initial pnpm install recorded a version-specific minimum-release-age exception for Vite 8.4.4. The version remains locked. Revisit the exception after the age window.
