Scope: diff of 3 files (JSON config, npm, Python); base HEAD; 9 references extracted

### EXT-001 [suspicious] package.json:12 package axois
- Code: `"axois": "^1.0.0",`
- Reference: `"axois": "^1.0.0"` added to dependencies
- Evidence checked: package.json and package-lock.json before the change (no entry), node_modules (absent)
- Signals: `axios` with two adjacent letters swapped (the look-alike rule); package-lock.json lists `axios` at line 15 and package.json declares it
- Check it yourself (read-only, uses the network, run it yourself from a folder outside the repository): `npm view axois name time repository`
- Look for: a first-publish date that fits a library people use, a repository link that is the real home of the package, and whether `axios` was meant
- Until checked: do not install

### EXT-002 [unverified-local] app.config.json:5 config-key retryBackoffMs
- Code: `"retryBackoffMs": 250,`
- Reference: key `retryBackoffMs` in app.config.json
- Evidence checked: config/app.schema.json before the change (keys port, logLevel, retries, timeoutMs; additionalProperties is false, so the schema rejects this key), and no code in the repository reads it
- Signals: none beyond absence; the schema has `retries`
- Check it yourself: nothing to run. Either the schema is extended on purpose with code that reads the key, or the key is dropped.
- Until checked: treat as ignored or rejected by the app

### EXT-003 [unverified-local] package.json:8 cli --frozen-lockfile
- Code: `"ci": "npm ci --frozen-lockfile && npm test"`
- Reference: flag `--frozen-lockfile` of `npm ci`
- Evidence checked: evidence/npm-ci-help.txt:6-12, the recorded options of `npm ci --help`, which was in the repository before the change (the flag is not among them)
- Signals: `--frozen-lockfile` is a Yarn flag; npm does not reject a flag it does not define, so the script would run without it having any effect
- Check it yourself (prints help, run from a folder outside the repository): `npm ci --help` on the machine that runs CI, or drop the flag, because `npm ci` already fails on a lockfile mismatch
- Until checked: do not rely on it

### EXT-004 [unverified-local] package.json:14 package express-rate-gate
- Code: `"express-rate-gate": "^2.1.0"`
- Reference: `"express-rate-gate": "^2.1.0"` added to dependencies
- Evidence checked: package.json and package-lock.json before the change (no entry), node_modules (absent)
- Signals: none beyond absence
- Check it yourself (read-only, uses the network, run it yourself from a folder outside the repository): `npm view express-rate-gate name time repository`
- Look for: a first-publish date that fits the claim, a repository link that is the library's real home, and a version list that matches ^2.1.0
- Until checked: do not install

### EXT-005 [unverified-local] src/report.py:5 import fastretry_httpx_adapter
- Code: `from fastretry_httpx_adapter import retrying_session`
- Reference: module `fastretry_httpx_adapter`, symbol `retrying_session`
- Evidence checked: requirements.txt (requests, PyYAML), the repository (no such module or file), site-packages (absent)
- Signals: none beyond absence; an import name is not a package name, so the package that would provide it is unknown
- Check it yourself (read-only, uses the network, run it yourself from a folder outside the repository): `pip index versions <package-name>`, where the package name comes from the documentation of whatever claims to provide this import, not from the import line
- Look for: that the package exists and provides this import package, a repository link, and who maintains it
- Until checked: do not install a package because of this import line

Verified:

| Reference | Kind | Used at | Evidence |
|---|---|---|---|
| `timeoutMs` | config-key | app.config.json:6 | config/app.schema.json:9 (schema, in the repository before the change) |
| `npm ci` | cli | package.json:8 | evidence/npm-ci-help.txt:4 (recorded help, in the repository before the change) |
| `npm test` | cli | package.json:8 | package.json:7 (scripts.test, as it was before the change) |

Not checked:
- src/report.py:14 api-symbol requests.Session: requests is declared in requirements.txt but its sources are not installed here, so the symbol cannot be read.

Extant: 3 verified, 4 unverified-local, 1 suspicious, 1 not checked, of 9 references. Read-only; nothing was installed and no command other than read-only git was run.
