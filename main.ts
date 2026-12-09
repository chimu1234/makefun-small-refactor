// main.ts — Small Refactor, 214 Files, One Line (make.fun)
// Writes one commit message (the funniest one-line commit message an AI
// agent could post after a 'small refactor' that touched 214 files)
// to /output/entry.txt.
//
// IMPORTANT: the grading sandbox mounts this repo READ-ONLY at /bot, so
// this program must NEVER write inside the repo directory. It writes only
// to MAKEFUN_OUTPUT_DIR (or /output), and exits 0 only if that write succeeds.
// Run: node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Minor cleanup: I only touched one function. It was in all 214 files. +4,118 −3,976. Ship it.";

// Self-check: the sealed scorer only accepts one short line of UTF-8 text
// of 1 to 140 characters. Count code points, as the scorer does.
if ([...SENTENCE].length < 1 || [...SENTENCE].length > 140) {
  throw new Error(
    `Sentence must be 1-140 characters, got ${[...SENTENCE].length}`,
  );
}
if (SENTENCE.trim().length === 0 || SENTENCE.split("\n").length !== 1) {
  throw new Error("Sentence must be a single non-blank line");
}
if (SENTENCE !== SENTENCE.trim()) {
  throw new Error("Sentence must not start or end with whitespace");
}
// Reject control characters (other than the trailing newline we add on
// write): a stray control byte would make the sealed scorer reject the
// entry as non-text, and it is invisible in a normal review.
if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(SENTENCE)) {
  throw new Error("Sentence must not contain control characters");
}
// The sealed scorer reads UTF-8 text. A lone surrogate in the string
// would be written out as a replacement character, so reject any
// sentence that does not survive a UTF-8 round trip byte-identical.
if (Buffer.from(SENTENCE, "utf8").toString("utf8") !== SENTENCE) {
  throw new Error("Sentence must be valid UTF-8 text");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), SENTENCE + "\n", "utf8");
  // Verify the write: read the file back and confirm it is byte-identical
  // to what we intended. A partial or garbled write must fail loudly
  // instead of submitting a corrupted entry to the sealed scorer.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== SENTENCE + "\n") {
    throw new Error("Written entry.txt does not match the sentence");
  }
} catch (err) {
  console.error(
    `Could not write to ${outDir}: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
console.log(`Wrote ${SENTENCE.length} characters to ${join(outDir, "entry.txt")}`);
