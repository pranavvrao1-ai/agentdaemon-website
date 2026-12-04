// Builds src/content/gatehub-bank.json from GATE HUB's real question-bank index.
//
//   node scripts/build-gatehub-field.mjs <path-to-GateHub-checkout>
//
// The output keeps only structure: for every question its subject, chapter, topic, year and difficulty, packed
// into a base64 byte string (5 bytes a question). No question text, answers or ids are copied. The homepage's
// GATE HUB scene draws one point per question from this file, so the sculpture is the real question bank.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const repo = process.argv[2];
if (!repo) {
  console.error("usage: node scripts/build-gatehub-field.mjs <path-to-GateHub-checkout>");
  process.exit(1);
}
const index = JSON.parse(readFileSync(path.join(repo, "data", "index.json"), "utf8"));
const YEAR0 = 1987;
const DIFF = { e: 0, m: 1, h: 2 };

const subjects = index.subjects.map((s) => ({
  id: s.id,
  name: s.name,
  chapters: s.chapters.map((c) => ({ id: c.id, name: c.name, topics: c.topics.map((t) => t.id) })),
}));

const bytes = [];
let missing = 0;
for (const q of index.questions) {
  const si = subjects.findIndex((s) => s.id === q.s);
  const subject = subjects[si];
  const ci = subject ? subject.chapters.findIndex((c) => c.id === q.c) : -1;
  const ti = ci >= 0 ? subject.chapters[ci].topics.indexOf(q.tp) : -1;
  if (si < 0 || ci < 0 || ti < 0) {
    missing++;
    continue;
  }
  bytes.push(si, ci, ti, Math.max(0, Math.min(255, q.y - YEAR0)), DIFF[q.d] ?? 1);
}

const out = {
  source: "GATE HUB data/index.json",
  generated: index.meta.generated,
  total: bytes.length / 5,
  yearRange: index.meta.yearRange,
  year0: YEAR0,
  subjects: subjects.map((s) => ({ name: s.name, topicsPerChapter: s.chapters.map((c) => c.topics.length) })),
  questions: Buffer.from(Uint8Array.from(bytes)).toString("base64"),
};
writeFileSync(new URL("../src/content/gatehub-bank.json", import.meta.url), JSON.stringify(out));
const chapters = out.subjects.reduce((n, s) => n + s.topicsPerChapter.length, 0);
const topics = out.subjects.reduce((n, s) => n + s.topicsPerChapter.reduce((a, b) => a + b, 0), 0);
console.log(`questions ${out.total} (unplaced ${missing}), subjects ${out.subjects.length}, chapters ${chapters}, topics ${topics}`);
