# Security

The shell requires only static files and bundles its dependencies. There are no accounts, remote services, project imports or project storage. Report issues privately through the repository's security advisory channel once configured.

When introducing import, treat metadata and assets as untrusted. Validate schema and content, enforce decoded-size and resource limits, reject unsafe paths and external references, and test failure recovery. Avoid leaking project content in diagnostics.
