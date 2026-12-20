# Floor Plan 3D

Floor Plan 3D is a browser-based, local-first floor plan editor. The v0.3.0 candidate adds a 3D preview of walls, openings, floor slabs and ceilings, with camera and cutaway controls and a synchronized split view.

## Run locally

Install Node 24.24.0 and pnpm 11.25.0, then run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:5173. For a production preview, run `pnpm build` and then `pnpm preview`. For the full verification sequence, see [Testing](TESTING.md).

| Topic              | Documentation                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope and progress | [Specification](PROJECT_SPECIFICATION.md), [Status](PROJECT_STATUS.md), [Roadmap](ROADMAP.md), [Changelog](CHANGELOG.md)                                       |
| Development        | [Development](DEVELOPMENT.md), [Contributing](CONTRIBUTING.md), [Testing](TESTING.md)                                                                          |
| Design             | [Architecture](ARCHITECTURE.md), [Technology](TECHNOLOGY.md), [Schema](PROJECT_SCHEMA.md), [Geometry](GEOMETRY_ENGINE.md), [Package format](PACKAGE_FORMAT.md) |
| Operations         | [Deployment](DEPLOYMENT.md), [Rollback](ROLLBACK.md), [Security](SECURITY.md), [Known issues](KNOWN_ISSUES.md)                                                 |
| Use and licensing  | [User guide](USER_GUIDE.md), [MIT licence](LICENSE), [Third-party licences](ASSET_LICENCES.md)                                                                 |
