#!/usr/bin/env python3
"""Mechanical checks on script.json.

usage: check_script.py <episode folder> [--max-words 9] [--wps 2.5] [--min-sec 40] [--max-sec 50]
"""
import argparse, json, os, re, sys

p = argparse.ArgumentParser()
p.add_argument("folder")
p.add_argument("--max-words", type=int, default=9)
p.add_argument("--wps", type=float, default=2.5, help="spoken words per second")
p.add_argument("--min-sec", type=float, default=40)
p.add_argument("--max-sec", type=float, default=50)
a = p.parse_args()

try:
    with open(os.path.join(a.folder, "script.json"), encoding="utf-8") as f:
        lines = json.load(f)["lines"]
except (OSError, ValueError, KeyError, TypeError) as e:
    sys.exit(f"cannot read script.json: {e!r}")
if not lines:
    sys.exit("script.json has no lines")

bad, seen, words = [], {}, 0
for i, l in enumerate(lines, 1):
    voice = l.get("voice", "").strip()
    cap = l.get("caption", voice).strip()
    n = len(voice.split())
    words += n
    if not voice:
        bad.append(f"line {i}: no voice text")
        continue
    if n != len(cap.split()):
        bad.append(f"line {i}: {n} voice words, {len(cap.split())} caption words")
    if n > a.max_words:
        bad.append(f"line {i}: {n} words, max {a.max_words}")
    if re.search(r"\d|[\[\]()\u2013\u2014]", voice):
        bad.append(f"line {i}: digit, bracket or dash in voice text")
    if not l.get("visual", "").strip():
        bad.append(f"line {i}: no visual")
    key = re.sub(r"[^\w\s]", "", voice.lower()).strip()
    if key in seen:
        bad.append(f"line {i}: repeats line {seen[key]}")
    seen.setdefault(key, i)

sec = words / a.wps
if not a.min_sec <= sec <= a.max_sec:
    bad.append(f"about {sec:.0f} s, target {a.min_sec:.0f}-{a.max_sec:.0f} s")
print(f"{len(lines)} lines, {words} words, about {sec:.0f} s")
print("\n".join(bad) or "PASS")
sys.exit(1 if bad else 0)
