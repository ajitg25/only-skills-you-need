#!/usr/bin/env node
// Merges per-scene HeyGen *.words.json files into non-overlapping caption groups
// (3-4 words per group, punctuation/pause-aware, avoids 1-word orphans).
//
// Usage:
//   node group-captions.mjs --dir assets/voice --offsets "s01=1.15,s02=7.95,..." --out caption_groups.json

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
function getArg(flag, def) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

const dir = getArg("--dir", "assets/voice");
const offsetsRaw = getArg("--offsets", "");
const outPath = getArg("--out", "caption_groups.json");

if (!offsetsRaw) {
  console.error('Usage: node group-captions.mjs --dir assets/voice --offsets "s01=1.15,s02=7.95" --out caption_groups.json');
  process.exit(1);
}

const offsets = offsetsRaw.split(",").map((pair) => {
  const [id, sec] = pair.split("=");
  return [id.trim(), Number(sec)];
});

const allWords = [];
for (const [id, off] of offsets) {
  const words = JSON.parse(readFileSync(join(dir, `${id}.words.json`), "utf8"));
  for (const w of words) {
    allWords.push({
      text: w.text,
      start: +(w.start + off).toFixed(3),
      end: +(w.end + off).toFixed(3),
    });
  }
}

const groups = [];
let cur = [];
for (let i = 0; i < allWords.length; i++) {
  const w = allWords[i];
  cur.push(w);
  const next = allWords[i + 1];
  const hasPunct = /[.,:?!—]$/.test(w.text);
  const bigGap = next && next.start - w.end >= 0.25;
  const nextPunct = next && /[.,:?!—]$/.test(next.text) && cur.length <= 4;
  const charLen = cur.map((x) => x.text).join(" ").length;

  if (hasPunct || bigGap || (!nextPunct && (cur.length >= 4 || charLen >= 25)) || !next) {
    groups.push({
      start: cur[0].start,
      end: +(cur[cur.length - 1].end + 0.16).toFixed(3),
      words: cur,
    });
    cur = [];
  }
}

for (let i = 0; i < groups.length - 1; i++) {
  if (groups[i].end > groups[i + 1].start) {
    groups[i].end = groups[i + 1].start;
  }
}

writeFileSync(outPath, JSON.stringify(groups, null, 2));
console.log(`✓ Wrote ${groups.length} caption groups to ${outPath}`);
