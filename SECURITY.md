# Security

The editor requires static files and bundles its dependencies. Project operations stay in the browser. Local saves use IndexedDB on the current origin and build namespace. Report issues privately through the repository's security advisory channel once configured.

JSON import checks file size, schema version, structure, references and numeric limits before it opens a document. Project text is rendered through React as text. The current format contains no remote asset references or executable content. Local save replacement is confirmed, and a transactional comparison rejects writes from stale tabs. Keep exported JSON files private if the plans contain sensitive information. Future attachment imports will need decoded resource limits, path checks and content validation.
