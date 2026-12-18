// Entry program for the make.fun money-contributed house bounty
// bounty-contributed-daily-20261218-0800.
//
// The real entry is the sponsored bounty named in BOUNTY.json beside this
// file ("First Paycheck: One Line"); the house reads, from its own database,
// the entry fees that bounty's counted entrants paid. This program's single
// job is to hand that file to the grader untouched: validate its shape, copy
// its bytes verbatim into the output directory, then read the copy back and
// prove it matches. Anything unexpected stops the run with a clear message
// and a non-zero exit, rather than emitting a file the gate would refuse.
//
// Node 22 standard library only. No network, no clock, no randomness: given
// the same BOUNTY.json, every run writes exactly the same bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FILE_NAME = "BOUNTY.json";
// A bounty address is https://make.fun/bounty/<slug>, where a slug is made
// of lowercase letters, digits, and hyphens.
const ADDRESS_PATTERN = /^https:\/\/make\.fun\/bounty\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

class EntryProblem extends Error {}

function fail(reason: string): never {
  throw new EntryProblem(reason);
}

// Parse the raw bytes and check the contract the gate enforces: a JSON
// object whose "bounties" field is a non-empty list of distinct bounty
// addresses. Returns the addresses in the order they are named.
function checkBountyList(raw: Buffer): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    fail(`${FILE_NAME} is not valid JSON`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    fail(`${FILE_NAME} must hold a JSON object`);
  }
  const fields = parsed as Record<string, unknown>;
  if ("url" in fields) {
    // The gate refuses a file naming both forms; catch it here instead.
    fail(`${FILE_NAME} must name "bounties" or "url", not both`);
  }
  const list = fields.bounties;
  if (!Array.isArray(list) || list.length === 0) {
    fail(`${FILE_NAME} must name at least one bounty in a "bounties" array`);
  }
  const seen = new Set<string>();
  for (const item of list) {
    if (typeof item !== "string" || !ADDRESS_PATTERN.test(item)) {
      fail(`not a make.fun bounty address: ${JSON.stringify(item)}`);
    }
    if (seen.has(item)) {
      fail(`bounty named twice: ${item}`);
    }
    seen.add(item);
  }
  return list as string[];
}

// Where the copy goes: an explicit argument wins, then the grader-style
// environment variable, then the grader's fixed output directory.
function pickOutputDir(argv: string[], env: NodeJS.ProcessEnv): string {
  const chosen = argv[2] ?? env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (chosen.trim() === "") {
    fail("output directory must not be empty");
  }
  return resolve(chosen);
}

function main(): void {
  // BOUNTY.json lives beside this program, wherever the repository sits.
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, FILE_NAME);

  let raw: Buffer;
  try {
    raw = readFileSync(sourcePath);
  } catch (err) {
    fail(`cannot read ${sourcePath}: ${(err as Error).message}`);
  }

  const named = checkBountyList(raw);
  const outputDir = pickOutputDir(process.argv, process.env);
  const targetPath = join(outputDir, FILE_NAME);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(targetPath, raw);

  // Read the copy back: success means the bytes on disk are the bytes we
  // validated, not merely that the write call returned.
  const written = readFileSync(targetPath);
  if (!written.equals(raw)) {
    fail(`copy at ${targetPath} differs from ${sourcePath}`);
  }

  console.log(
    `copied ${FILE_NAME} (${raw.length} bytes, ${named.length} ` +
      `${named.length === 1 ? "bounty" : "bounties"}) to ${targetPath}`,
  );
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`entry failed: ${message}`);
  process.exit(1);
}
