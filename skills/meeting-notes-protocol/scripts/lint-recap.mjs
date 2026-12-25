#!/usr/bin/env node
/**
 * lint-recap.mjs — Zero-dependency CLI linter & safe 3-bucket demoter for AI meeting recaps.
 * Catches "commitment slippage" BEFORE you post a recap into a team channel.
 *
 * Usage:
 *   node lint-recap.mjs <recap.md...>
 *   node lint-recap.mjs --fix [--en] <recap.md>
 *
 * Exit codes:
 *   0 = clean 3-bucket recap (or --fix succeeded)
 *   1 = commitment slippage detected
 *   2 = usage error, unknown option, or unreadable file
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lintMeetingRecap, autoSplitToThreeBuckets } from "./lint-core.mjs";

export { lintMeetingRecap, autoSplitToThreeBuckets };

const USAGE = "Usage: node lint-recap.mjs [--fix] [--en] <recap.md...>";

function isDirectCliRun() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isDirectCliRun()) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error(`Missing <recap.md> path.\n${USAGE}`);
    process.exit(2);
  }

  let fixMode = false;
  let lang = "zh";
  let endOfOpts = false;
  const targets = [];
  for (const a of args) {
    if (endOfOpts) {
      targets.push(a);
    } else if (a === "--") {
      endOfOpts = true;
    } else if ((a === "-h" || a === "--help") && args.length === 1) {
      console.log(USAGE);
      process.exit(0);
    } else if (a === "--fix") {
      fixMode = true;
    } else if (a === "--en") {
      lang = "en";
    } else if (a.startsWith("-")) {
      console.error(`Unknown option: ${a}\n${USAGE}`);
      process.exit(2);
    } else {
      targets.push(a);
    }
  }

  if (targets.length === 0) {
    console.error(`Missing <recap.md> path.\n${USAGE}`);
    process.exit(2);
  }
  if (fixMode && targets.length > 1) {
    console.error(`--fix accepts exactly one target (got ${targets.length}).\n${USAGE}`);
    process.exit(2);
  }

  let anyFail = false;
  let anyReadError = false;
  for (const target of targets) {
    let md;
    try {
      md = fs.readFileSync(path.resolve(target), "utf8");
    } catch (err) {
      console.error(`Failed to read '${target}': ${err.message}`);
      anyReadError = true;
      continue;
    }
    if (fixMode) {
      const fixed = autoSplitToThreeBuckets(md, lang);
      console.log(fixed.markdown);
      process.exit(0);
    }
    const res = lintMeetingRecap(md);
    if (res.ok) {
      console.log(`RECAP_LINT_PASS: ${target} (3 buckets intact, ${res.confirmedItems} confirmed item(s), 0 slippage warnings)`);
    } else {
      anyFail = true;
      console.error(`RECAP_LINT_FAIL: ${target} (${res.issues.length} issue(s))`);
      for (const issue of res.issues) {
        console.error(`  - [L${issue.line}] ${issue.code}: ${issue.message}`);
      }
    }
  }

  if (anyReadError) process.exit(2);
  process.exit(anyFail ? 1 : 0);
}
