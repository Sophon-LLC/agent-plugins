# Sophon Agent Plugins & Skills (`Sophon-LLC/agent-plugins`)

Fifteen zero-dependency, local **MIT** security, safe sanitization, contract redline/comment audit, safe LLM document ingestion, prompt-injection firewall, layer-aware PII/secret scanning, progressive context, semantic diff, quality-gate, lineage-tracing, cross-document reconciliation, and hygiene Agent Skills plus a Cue Office Desktop CLI workflow skill (**16 MIT skills total**) by **Sophon LLC** (Sheridan, Wyoming) for coding and autonomous agents across Claude Code, OpenAI Codex, Cursor, Antigravity, Gemini CLI, Windsurf, GitHub Copilot, OpenCode, and OpenClaw.

Every bundled Node.js script in this repository runs locally with **zero external npm dependencies** (`Node.js >= 20` stdlib), makes **zero network calls**, and never mutates input files in place (14 audit skills are strictly read-only; `ooxml-safe-sanitize` writes only to an explicit distinct `--out` copy path). (`mac-app-trust-check` runs built-in read-only macOS utilities; note that macOS `spctl -a` may query Apple Gatekeeper services online. `cueoffice-cli-starter` is a workflow skill for the separate Freemium Cue Office Desktop app.)

---

## Included Skills (16 Live MIT Skills)

| Skill | What It Does | Self-Contained Local Runner (Relative to Skill Dir) | Upstream Repo |
| :--- | :--- | :--- | :--- |
| **`ooxml-safe-sanitize`** | Copy-only deterministic **OOXML (`.docx`/`.xlsx`/`.pptx`) Safe Sanitizer & Outbound Remediator** (Engine `v1.12.0`): never overwrites originals; resolves tracked redlines (`accept_all`/`reject_all`/`keep`), strips vanished text, hidden/`veryHidden` sheets (with `sharedStrings` compaction, `localSheetId`/`activeTab` remapping, `calcChain.xml` pruning & Never-Stale `fullCalcOnLoad="1"`), hidden slides, speaker notes, comments, VBA/ActiveX/XLM macros, DDE/web formulas, external beacons, DTD/XXE, residual metadata, and invisible Unicode with closed-loop Before→After verification | `scripts/ooxml-sanitize-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`doc-redline-audit`** | Offline zero-dependency **Document Redline, Track-Changes & Review-Comment Auditor** (`SOPHON-REDLINE-001`–`006`, SARIF 2.1.0, Engine `v1.12.0`): audits unaccepted Word tracked changes (`<w:ins>`, `<w:del>`, moves, field instructions, table cell & formatting changes), DOCX/XLSX/PPTX threaded comments, Excel revision logs, and PDF review `/Annots` + incremental `%%EOF` saves; flags material commercial currency/duration/day-basis shifts (`SOPHON-REDLINE-003`), EN/ZH legal obligation polarity flips (`SOPHON-REDLINE-004`), and PII/secret or prompt-injection payloads (`SOPHON-REDLINE-006`) with **Zero-Echo + Zero-Reinjection** defanged output, objective review-hygiene verdicts (`NO_REVIEW_ARTIFACTS_DETECTED` / `REVIEW_REQUIRED` / `REVIEW_BLOCKERS_DETECTED`; static hygiene check only, manual review required), and zero-mutation `accept_all` vs `reject_all` previews | `scripts/doc-redline-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`doc-safe-ingest`** | Offline zero-dependency **Safe LLM Document Ingestion & Unified Pre-Flight Firewall** (`SOPHON-GATE-001` + `SOPHON-INJ-001`–`006` + `SOPHON-PII-001`–`008`, SARIF 2.1.0): runs security audit + prompt-injection firewall + layer-aware PII/secret scan in one read-only call across `.docx`/`.xlsx`/`.pptx`/`.pdf`, drops hidden & visually concealed layers (`<w:del>`, `<w:vanish>`, `veryHidden` sheets, hidden/orphaned slides/charts, formulas, metadata, PDF `3 Tr` & cross-stream fake black-box overlays), strips invisible Unicode, simultaneously neutralizes visible injections & masks PII/secrets (Zero-Echo + Zero-Reinjection), enforces `rag_ingest` / `strict_zero_trust` / `external_share_gate` verdicts, and emits token-budgeted anchor-cited `safe_chunks[]`, `redaction_ledger`, and fenced `safe_markdown` | `scripts/doc-prepare-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`doc-prompt-injection-guard`** | Offline zero-dependency **Layer-Aware OOXML & PDF Prompt-Injection & Steganographic Concealment Firewall** (`SOPHON-INJ-001`–`006`, SARIF 2.1.0): catches multilingual instruction overrides, tool/shell/secret exfiltration & Markdown beacons, visually concealed text (`3 Tr` invisible PDF text with benign OCR exemption, white-on-white & matching-background text, `<=2pt` micro-font, PPTX off-slide shapes/tables, opaque overlays), invisible Unicode Tags (`U+E0000..U+E007F`), Variation Selectors & Bidi Trojan Source, chat-template spoofing, and ATS/LLM-judge bias across visible + hidden layers with guaranteed **Zero-Reinjection Defanged Output (`defanged_output: true`)** | `scripts/doc-injection-scan-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`doc-pii-secret-scan`** | Offline zero-dependency **Layer-Aware OOXML & PDF PII, Secret & Credential Scanner** (`SOPHON-PII-001`–`008`, SARIF 2.1.0): scans visible surfaces AND hidden/residual layers (`<w:del>`, `<w:vanish>`, nested textboxes, footnotes/endnotes, `veryHidden`/hidden sheets & tab names, `definedNames`, `connections.xml`, orphaned `sharedStrings`, speaker notes, legacy & modern O365 comments, `customXml`, external `.rels`, `docProps`, and PDF text under dark redaction overlays + `/Info` + XMP + `/URI` + `/Annots` + `/AcroForm`) for PEM/PGP keys, cloud/AI tokens, credentialed URIs, Luhn PANs, SSNs, Mod 11-2 China IDs, Mod-97 IBANs, JWTs, emails, phones & local paths with guaranteed **Zero-Echo Masked Output** | `scripts/doc-pii-scan-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`pdf-redaction-audit`** | Offline unified `O(N)` CTM-aware PDF black-box pseudo-redaction leak (`SOPHON-PDF-001`), annotation (`SOPHON-PDF-005`), and `/Info` + XMP metadata (`SOPHON-PDF-003`) auditor with ISO 32000-1 `/ToUnicode` CMap decoding and RFC 3986 OASIS SARIF 2.1.0 output | `scripts/audit-pdfs.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`ooxml-leak-audit`** | Offline zero-dependency DOCX/XLSX/PPTX security & outbound leak auditor (`SOPHON-OOXML-001`–`006`, SARIF 2.1.0): macros/ActiveX/XLM, Word/Excel DDE & web formulas, redacted external beacons, XML XXE, Zip-Slip & duplicate shadowing, tracked deletions, vanished text, `veryHidden` sheets, comments, speaker notes, metadata/`customXml`, and hidden Unicode prompt injections | `scripts/audit-ooxml.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`ooxml-progressive-context`** | Offline zero-dependency Progressive OOXML Context Protocol (`L0 Manifest` / `L1 Outline & Sheet Schema` / `L2 Targeted Anchor Slice`) for reading `.docx`/`.xlsx`/`.pptx` inside strict AI agent token budgets with fail-closed Zip-Slip/duplicate-ZIP protection, strict hidden-anchor fencing, and automatic invisible-Unicode sanitization | `scripts/ooxml-context-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`ooxml-semantic-diff`** | Offline zero-dependency **`L3` Structural & Semantic OOXML Diff Engine** comparing two `.docx`/`.xlsx`/`.pptx` revisions without RSID/XML noise — detecting DOCX paragraph/table/comment edits, Excel `formula_hardcoded_override` & error regressions, PPTX slide/notes diffs, and inline `security_delta` escalations | `scripts/ooxml-diff-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`ooxml-quality-gate`** | Offline zero-dependency **Deterministic OOXML Quality & Excel Formula-Graph Gate** (`SOPHON-VERIFY-001`–`014`, SARIF 2.1.0): Excel circular reference cycles, missing cached `<v>` values, dangling/3D worksheet refs, R1C1 hardcoded numeric plugs & pattern breaks, broken `<definedNames>` & redacted external links, cached formula errors, DOCX unresolved placeholders, broken bookmarks & `REF`/`PAGEREF` fields, duplicate defined terms, and PPTX placeholders, WCAG alt-text, `<10pt` micro-text, `>3` font families, broken slide jumps & slide density overflow | `scripts/ooxml-verify-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`ooxml-lineage-tracer`** | Offline zero-dependency **Deterministic OOXML Lineage & Impact Tracer**: multi-hop Excel formula precedents, downstream impact blast radius, `<definedName>` bindings & cross-sheet graphs; Word defined terms, cross-references & footnotes/endnotes; PowerPoint slide-jump graph, WCAG alt-text & font diagnostics | `scripts/ooxml-trace-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`ooxml-number-reconcile`** | Offline zero-dependency **Cross-Document OOXML Numeric, Chart & KPI Reconciler** (`SOPHON-RECONCILE-001`–`003`, SARIF 2.1.0): deterministically reconciles currency figures, percentages, basis points, tables, and embedded `<c:chart>` series between a source model (`.xlsx`/`.docx`/`.pptx`) and a target deck or memo (`.pptx`/`.docx`/`.xlsx`) with Excel `xl/styles.xml` `%`/currency parsing, period-conflict isolation, and mixed ASCII-CJK tokenization | `scripts/ooxml-reconcile-cli.mjs` | [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (`io.github.Sophon-LLC/sophon-mcp` v1.14.5) |
| **`unicode-invisible-scanner`** | Scans files or `stdin` (`-`) for zero-width traps (`U+200B`), bidi overrides (`U+202E`), and hidden Unicode Tag prompt injections (`U+E0000–U+E007F`) | `scripts/scan.mjs` | [`Sophon-LLC/unicode-invisible-scanner`](https://github.com/Sophon-LLC/unicode-invisible-scanner) |
| **`meeting-notes-protocol`** | Lints AI meeting recaps for commitment slippage (invented owners/dates or hedged ideas promoted to action items) and splits safely into 3 buckets | `scripts/lint-recap.mjs` | [`Sophon-LLC/meeting-notes-protocol`](https://github.com/Sophon-LLC/meeting-notes-protocol) |
| **`mac-app-trust-check`** | Read-only macOS `.app` bundle preflight: Gatekeeper/notarization, `codesign` Hardened Runtime, quarantine `xattr`, and `Info.plist` privacy permissions | `scripts/check-mac-app.sh` | [`Sophon-LLC/mac-app-trust-check`](https://github.com/Sophon-LLC/mac-app-trust-check) |
| **`cueoffice-cli-starter`** | Workflow skill for the shipped Cue Office Desktop CLI (`install-cli`, `guide <docs\|sheets\|slides> --json`, `--dry-run`, `--out`, `mcp install <agent\|all> --compact-schemas`, exit codes `0–4`; requires Cue Office Desktop app, Freemium per [`cueoffice.ai/terms`](https://cueoffice.ai/terms)) | Desktop binary (`cueoffice`) | [Cue Office Agent Docs](https://cueoffice.ai/docs) |

---

## Installation

### 1. Claude Code Plugin Marketplace

```bash
claude plugin marketplace add Sophon-LLC/agent-plugins
claude plugin install sophon-office-security@sophon-agent-plugins
```

### 2. Local Skill Directory Install (Per-Harness Paths)

Clone this repository once and copy `skills/*` (each skill directory bundles its own MIT `LICENSE`) into the directory scanned by your coding agent:

- **Shared `.agents/skills` harnesses** (OpenAI Codex CLI, Cursor, Gemini CLI / Antigravity, GitHub Copilot, OpenCode): `~/.agents/skills/`
- **Claude Code (manual copy without plugin CLI):** `~/.claude/skills/`
- **Windsurf:** `~/.codeium/windsurf/skills/`
- **OpenClaw:** `~/.openclaw/skills/`

```bash
git clone --depth 1 https://github.com/Sophon-LLC/agent-plugins.git /tmp/sophon-agent-plugins
TARGET_DIR="${HOME}/.agents/skills"   # or ~/.claude/skills, ~/.codeium/windsurf/skills, ~/.openclaw/skills
mkdir -p "${TARGET_DIR}"
cp -R /tmp/sophon-agent-plugins/skills/* "${TARGET_DIR}/"
rm -rf /tmp/sophon-agent-plugins
```

### 3. Direct Local Execution (Zero `npm install`)

From a local checkout (or replacing `<skill-dir>` with your installed skill directory such as `~/.agents/skills/<skill-name>`):

```bash
node skills/pdf-redaction-audit/scripts/audit-pdfs.mjs path/to/file.pdf
node skills/ooxml-leak-audit/scripts/audit-ooxml.mjs path/to/file.docx
node skills/ooxml-progressive-context/scripts/ooxml-context-cli.mjs path/to/report.xlsx --level L0
node skills/ooxml-progressive-context/scripts/ooxml-context-cli.mjs path/to/report.xlsx --level L1 --max-tokens 1200
node skills/ooxml-semantic-diff/scripts/ooxml-diff-cli.mjs before.xlsx after.xlsx --max-tokens 2000
node skills/ooxml-quality-gate/scripts/ooxml-verify-cli.mjs path/to/model.xlsx --fail-on error --json
node skills/ooxml-lineage-tracer/scripts/ooxml-trace-cli.mjs path/to/model.xlsx --target "Summary!B4" --max-depth 4
node skills/ooxml-number-reconcile/scripts/ooxml-reconcile-cli.mjs path/to/model.xlsx path/to/board-deck.pptx --sarif reconcile.sarif
node skills/doc-pii-secret-scan/scripts/doc-pii-scan-cli.mjs path/to/board-pack.docx --fail-on high --sarif pii-audit.sarif
node skills/doc-prompt-injection-guard/scripts/doc-injection-scan-cli.mjs path/to/resume.pdf --fail-on high --sarif injection-audit.sarif
node skills/doc-safe-ingest/scripts/doc-prepare-cli.mjs --policy rag_ingest --fail-on block --sarif prepare.sarif path/to/file.docx
node skills/doc-redline-audit/scripts/doc-redline-cli.mjs --policy signoff_gate --fail-on block --sarif redline.sarif path/to/contract.docx
node skills/ooxml-safe-sanitize/scripts/ooxml-sanitize-cli.mjs path/to/contract.docx --out path/to/contract.sanitized.docx --preset external_share --fail-on-remaining
node skills/unicode-invisible-scanner/scripts/scan.mjs path/to/transcript.txt
git diff | node skills/unicode-invisible-scanner/scripts/scan.mjs -
node skills/meeting-notes-protocol/scripts/lint-recap.mjs path/to/recap.md
bash skills/mac-app-trust-check/scripts/check-mac-app.sh "/Applications/SomeApp.app"
```

---

## Verification & Automated Tests

Run the zero-dependency Node.js test suite (`Node.js >= 20`) verifying all plugin manifests, `SKILL.md` YAML frontmatter, symlink-safe CLI execution, read-only SHA-256 file immutability, SARIF 2.1.0 PDF leak reporting, Unicode Tag prompt-injection decoding (`stdin` & file), 3-bucket meeting recap splitting, and macOS `.app` verification:

```bash
npm test
```

---

## Related Official Resources

- **Cue Office Antigravity Partner Plugin (Bundled Offline MCP + `<140 KiB` Interactive SEP-1865 MCP App UI):** [https://github.com/Sophon-LLC/cue-office-antigravity](https://github.com/Sophon-LLC/cue-office-antigravity) (`git clone --depth 1 https://github.com/Sophon-LLC/cue-office-antigravity.git /tmp/cue-office-antigravity && agy plugin install /tmp/cue-office-antigravity && rm -rf /tmp/cue-office-antigravity`)
- **Hosted Stateless Remote MCP Endpoint (ChatGPT Apps SDK / Claude / Antigravity / Remote Agents, zero persistence):** `https://mcp.cueoffice.ai/mcp?toolset=core` *(recommended Core profile, 8 flagship tools)* · `https://mcp.cueoffice.ai/mcp` *(full 17 tools)* ([SEP-1649 Server Card](https://mcp.cueoffice.ai/.well-known/mcp/server-card.json))
- **Zero-Upload Browser Tools Hub (15 Locales, CSP `connect-src 'none'`):** [https://cueoffice.ai/tools](https://cueoffice.ai/tools)
- **Security Architecture & Real-World Benchmark Evidence:** [https://cueoffice.ai/docs/security](https://cueoffice.ai/docs/security) (Markdown: [`/docs/security.md`](https://cueoffice.ai/docs/security.md)) · RFC 9116 `security.txt`: [cueoffice.ai](https://cueoffice.ai/.well-known/security.txt) · [mcp.cueoffice.ai](https://mcp.cueoffice.ai/.well-known/security.txt)
- **Cue Office Agent Docs & Plans (Live HTML + Raw Markdown Mirrors):** [https://cueoffice.ai/docs](https://cueoffice.ai/docs) · [MCP](https://cueoffice.ai/docs/mcp) · [CLI](https://cueoffice.ai/docs/cli) · [Skills](https://cueoffice.ai/docs/skills) · [Security](https://cueoffice.ai/docs/security) · [Pro & Team Pricing](https://cueoffice.ai/pricing)
- **Live MIT Security MCP Server (`v1.14.5`):** [https://github.com/Sophon-LLC/sophon-mcp](https://github.com/Sophon-LLC/sophon-mcp)
- **Cue by Sophon (Desktop Voice & Screen-Context Workspace):** [https://heycue.io/](https://heycue.io/) · [Google DeepMind Gemmaverse Case Study (May 2026 — 7 months before OpenAI Skydive Dec 2026)](https://deepmind.google/models/gemma/gemmaverse/cue-ai/) · [Cue vs OpenAI Skydive](https://heycue.io/vs-openai-skydive) · [Developers](https://heycue.io/developers) · [Security](https://heycue.io/security)
- **Live Desktop Package Feeds:** [Sophon-LLC/homebrew-tap](https://github.com/Sophon-LLC/homebrew-tap) (macOS) · [Sophon-LLC/scoop-bucket](https://github.com/Sophon-LLC/scoop-bucket) (Windows)

---

## License & Independence Notice

Licensed under the [MIT License](./LICENSE) (Copyright 2026 Sophon LLC).  
Sophon LLC (Sheridan, WY), Cue Office (`cueoffice.ai`), and Cue by Sophon (`heycue.io`) are independent U.S. software products and are not affiliated with or endorsed by Apple, Microsoft, Anthropic, OpenAI, Cursor, GitHub, Google, Windsurf, or any other third-party product or vendor referenced in this repository.
