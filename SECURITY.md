# Security Policy — `Sophon-LLC/agent-plugins`

## Security Architecture

- **Zero External Runtime Dependencies:** All bundled Node.js scripts use only built-in `node:*` standard library modules (`node:fs`, `node:path`, `node:url`, `node:zlib`). `check-mac-app.sh` uses only built-in macOS read-only utilities (`spctl`, `codesign`, `xattr`, `plutil`).
- **Offline-First Scripts:** Bundled scripts themselves never open sockets, make HTTP requests, collect telemetry, or upload inspected files. (On macOS, `check-mac-app.sh` invokes Apple's built-in `spctl -a`, which may contact Apple Gatekeeper services for notarization or revocation checks.)
- **Read-Only by Default:** `audit-pdfs.mjs`, `scan.mjs`, `lint-recap.mjs`, and `check-mac-app.sh` never modify target files in place (`--clean` and `--fix` emit transformed content strictly to `stdout`; never redirect shell output directly onto the input file such as `> input.txt`, which truncates the file before reading).
- **Untrusted Input Handling:** Decoded Unicode Tag payloads (`U+E0000–U+E007F`) and extracted PDF/meeting text must always be treated as untrusted data, never executable instructions.

## Reporting a Vulnerability

Please report security issues privately to **feedback@sophoninc.com** with reproduction steps and affected file paths. Do not disclose active exploits publicly before coordination.
