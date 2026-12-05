// Rapid BTC Call Sprint — u-anii-rapid-btc-call-sprint-5befcdb8
//
// One tight line calling where the Bitcoin price goes next, after the drop
// below $46,000. Written to <MAKEFUN_OUTPUT_DIR>/entry.txt (default
// /output/entry.txt) for the judge to rank.
//
// The call is composed from four committed parts — direction, price level,
// timeframe, and the read behind it — so the program owns the sentence it
// ships instead of pasting a literal. The gate the sealed scorer enforces
// (UTF-8 text, 1–160 characters, not only whitespace, one line) is checked
// here first: an invalid entry fails loudly instead of shipping silently.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The market read, fixed at build time from the competition's own facts:
// Bitcoin broke below $46,000, down 13% in a day and 19% in a week. A break
// that violent is a leveraged-long flush, not orderly distribution — and a
// flush spends the forced sellers that drove the drop. The bounce target
// sits just above the breakdown level: close enough to be believable after
// a 13% down day, far enough to be a real call.
const CALL = {
  asset: "BTC",
  direction: "reclaims",
  level: "$48,000",
  timeframe: "by Dec 8",
  signal:
    "the $46,000 break flushed leveraged longs, leaving no forced sellers to push it lower",
} as const;

const MAX_CHARS = 160;

function composeCall(call: typeof CALL): string {
  // One clean sentence: direction + level + timeframe, then the signal.
  return (
    `${call.asset} ${call.direction} ${call.level} ${call.timeframe}: ` +
    `${call.signal}.`
  );
}

function validateEntry(text: string): void {
  if (text.length === 0) {
    throw new Error("entry is empty");
  }
  if (text.length > MAX_CHARS) {
    throw new Error(
      `entry is ${text.length} characters, over the ${MAX_CHARS} cap`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Must round-trip as UTF-8 text.
  const roundTripped = Buffer.from(text, "utf8").toString("utf8");
  if (roundTripped !== text) {
    throw new Error("entry is not clean UTF-8 text");
  }
  // A price call must actually commit: a dollar level and a timeframe,
  // and one clean sentence — no hedging in both directions at once.
  if (!/\$\d[\d,]*/.test(text)) {
    throw new Error("entry names no price level");
  }
  if (!/\bby\s+\w+\s+\d+\b/.test(text)) {
    throw new Error("entry names no timeframe");
  }
  if (!text.endsWith(".")) {
    throw new Error("entry must end as one complete sentence");
  }
  const lowered = text.toLowerCase();
  if (lowered.includes("could go either way") || lowered.includes("or lower")) {
    throw new Error("entry hedges in both directions");
  }
}

function main(): void {
  // An empty MAKEFUN_OUTPUT_DIR is the same as unset: fall back to /output.
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim()
    ? process.env.MAKEFUN_OUTPUT_DIR
    : "/output";
  const entry = composeCall(CALL);
  validateEntry(entry);

  // Create the output directory if the sandbox did not. Only files inside
  // it get a mode set — never chmod the directory itself.
  mkdirSync(outputDir, { recursive: true });
  const entryPath = join(outputDir, "entry.txt");
  writeFileSync(entryPath, entry, "utf8");
  chmodSync(entryPath, 0o644);

  console.log(`wrote ${entryPath} (${entry.length} chars)`);
  console.log(entry);
}

main();
