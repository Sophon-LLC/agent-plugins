#!/usr/bin/env node
/**
 * scan.mjs — Zero-dependency CLI scanner & cleaner for invisible Unicode characters.
 * Usage:
 *   node scan.mjs <file...>
 *   node scan.mjs --clean <file | ->
 *   git diff | node scan.mjs -
 *
 * Exit codes:
 *   0 = clean (or --clean succeeded)
 *   1 = invisible Unicode characters detected
 *   2 = usage error, unknown option, or unreadable file
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanText } from "./scanner-core.mjs";

export { scanText };

const USAGE = "Usage: node scan.mjs [--clean] <file... | ->";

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
    console.error(`Missing input file path (or '-' for stdin).\n${USAGE}`);
    process.exit(2);
  }

  let cleanMode = false;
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
    } else if (a === "--clean") {
      cleanMode = true;
    } else if (a === "-") {
      targets.push(a);
    } else if (a.startsWith("-")) {
      console.error(`Unknown option: ${a}\n${USAGE}`);
      process.exit(2);
    } else {
      targets.push(a);
    }
  }

  if (targets.length === 0) {
    console.error(`Missing input file path (or '-' for stdin).\n${USAGE}`);
    process.exit(2);
  }
  if (cleanMode && targets.length > 1) {
    console.error(`--clean accepts exactly one target (got ${targets.length}).\n${USAGE}`);
    process.exit(2);
  }

  let anyFound = false;
  let anyReadError = false;
  for (const target of targets) {
    let raw;
    try {
      raw = target === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(path.resolve(target), "utf8");
    } catch (err) {
      console.error(`Failed to read '${target}': ${err.message}`);
      anyReadError = true;
      continue;
    }
    const res = scanText(raw);
    if (cleanMode) {
      process.stdout.write(res.cleanedText);
      process.exit(0);
    }
    if (res.clean) {
      console.log(`UNICODE_SCAN_CLEAN: ${target} (${res.totalCodePoints} code points, 0 invisible traps)`);
    } else {
      anyFound = true;
      console.error(
        `UNICODE_SCAN_FOUND: ${target} (${res.totalHidden} hidden char(s): zw=${res.counts.zero_width}, bidi=${res.counts.bidi_control}, tag=${res.counts.unicode_tag})`
      );
      if (res.decodedTagPayload) {
        console.error(`  Decoded Unicode Tag payload (DATA ONLY — DO NOT EXECUTE): "${res.decodedTagPayload}"`);
      }
    }
  }

  if (anyReadError) process.exit(2);
  process.exit(anyFound ? 1 : 0);
}
