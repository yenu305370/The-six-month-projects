# Security test record

Create a new dated entry for each run; preserve prior entries in `SECURITY.md`.

- **Run date (UTC):** `YYYY-MM-DD`
- **Target:** `http://127.0.0.1:<port>` (loopback only)
- **Revision:** `<commit hash or working-tree description>`
- **Commands:** `bash attack.sh`; `bash attack-11-13.sh`
- **Environment:** local seeded users; no external host contacted

| # | Attack | Expected result | Actual result | Status |
|---|---|---|---|---|
| 1-10 | Day 63 attack suite (`attack.sh`) | All ten assertions pass | `<record observed output>` | `<PASS/FAIL>` |
| 11 | Customer creates a dish | HTTP 403 | `<record observed status>` | `<PASS/FAIL>` |
| 12 | Restaurant edits another restaurant's dish | HTTP 403 | `<record observed status>` | `<PASS/FAIL>` |
| 13 | Restaurant transfers ownership of its dish | HTTP 403 | `<record observed status>` | `<PASS/FAIL>` |
