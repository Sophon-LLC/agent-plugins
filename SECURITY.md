# Security Policy — `Sophon-LLC/agent-plugins`

## Security Architecture

- **Zero External Runtime Dependencies:** All bundled Node.js scripts across the 16 MIT skills (`v1.14.5`) use only built-in `node:*` standard library modules (`node:fs`, `node:path`, `node:url`, `node:zlib`). `check-mac-app.sh` uses only built-in macOS read-only utilities (`spctl`, `codesign`, `xattr`, `plutil`).
- **Offline-First Scripts:** Bundled scripts themselves never open sockets, make HTTP requests, collect telemetry, or upload inspected files. (On macOS, `check-mac-app.sh` invokes Apple's built-in `spctl -a`, which may contact Apple Gatekeeper services for notarization or revocation checks.)
- **Read-Only by Default & Copy-Only Remediation:** All inspection/audit CLIs never modify target files in place; `sophon-ooxml-sanitize` writes strictly to a separate `--out` path (refusing in-place overwrites), and `--clean` / `--fix` emit transformed content strictly to `stdout` (never redirect shell output directly onto the input file such as `> input.txt`, which truncates the file before reading).
- **Zero-Echo & Zero-Reinjection Guarantees:** PII/secret findings emit masked previews only; prompt-injection, redline, and Unicode Tag (`U+E0000–U+E007F`) payloads are defanged and must always be treated as untrusted data, never executable instructions.
- **Full Security Architecture & Threat Model:** [https://cueoffice.ai/docs/security](https://cueoffice.ai/docs/security) (raw Markdown: [https://cueoffice.ai/docs/security.md](https://cueoffice.ai/docs/security.md))

## Reporting a Vulnerability

Please report security issues privately to **feedback@sophoninc.com** with reproduction steps and affected file paths. Do not disclose active exploits publicly before coordination.

- **RFC 9116 `security.txt` (3 public hosts):**
  - `https://cueoffice.ai/.well-known/security.txt`
  - `https://mcp.cueoffice.ai/.well-known/security.txt`
  - `https://sophon-llc.github.io/.well-known/security.txt`
- **Public Support Page:** [https://cueoffice.ai/support](https://cueoffice.ai/support)
