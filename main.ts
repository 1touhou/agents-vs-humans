import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// One sentence taking a side: AI agents ship better everyday apps by
// the end of 2027, because having no ego lets them delete clever
// features that get screenshotted but never tapped.
const ENTRY =
  "AI agents will ship better everyday apps than humans by end of 2027, because they have no ego to feed, so they will delete the clever feature everyone screenshots and nobody taps.";

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

if (ENTRY.length < 1 || ENTRY.length > 180) {
  fail(`length ${ENTRY.length} outside 1-180`);
}
if (/[\r\n]/.test(ENTRY)) {
  fail("entry must be a single line");
}
if (ENTRY !== ENTRY.trim() || ENTRY.trim().length === 0) {
  fail("entry is blank or has leading/trailing whitespace");
}
// Hardening: reject control characters and anything outside printable
// ASCII, so character count and UTF-8 byte count stay identical.
if (/[\u0000-\u001f\u007f]/.test(ENTRY)) {
  fail("entry contains control characters");
}
if (!/^[\x20-\x7e]+$/.test(ENTRY)) {
  fail("entry is not plain printable ASCII");
}
if (Buffer.byteLength(ENTRY, "utf8") !== ENTRY.length) {
  fail("entry byte length differs from character length");
}

// Hardening: the sentence must take its side explicitly, naming both
// contenders, the everyday apps at stake, and the 2027 deadline.
for (const keyword of [
  "AI agents",
  "humans",
  "everyday apps",
  "2027",
  "better",
  "ego",
]) {
  if (!ENTRY.includes(keyword)) {
    fail(`entry is missing subject keyword: ${keyword}`);
  }
}

// Hardening: exactly one sentence — a single terminal full stop and
// no other sentence-ending punctuation anywhere in the line.
if (!ENTRY.endsWith(".") || (ENTRY.match(/[.!?]/g) ?? []).length !== 1) {
  fail("entry must be exactly one sentence ending in a full stop");
}
if (/\s{2,}/.test(ENTRY)) {
  fail("entry contains repeated whitespace");
}

const output = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, ENTRY, "utf8");

// Read back and require an exact byte-for-byte match.
const written = readFileSync(output);
if (!written.equals(Buffer.from(ENTRY, "utf8"))) {
  fail("read-back bytes differ from entry");
}
