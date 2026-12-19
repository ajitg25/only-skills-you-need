#!/usr/bin/env python3
"""usage: check_script.py <episode folder>  -> mechanical checks on script.json"""
import json, os, re, sys

lines = json.load(open(os.path.join(sys.argv[1], "script.json"), encoding="utf-8"))["lines"]
bad, seen, run, last, words = [], {}, 0, None, 0
for i, l in enumerate(lines, 1):
    dev, rom = l["dev"].split(), l["roman"].split()
    words += len(rom)
    if len(dev) != len(rom): bad.append(f"line {i}: {len(dev)} voice words vs {len(rom)} caption words")
    if len(rom) > 9: bad.append(f"line {i}: {len(rom)} words, max 9")
    if re.search(r"[0-9०-९\[\]()—–]", l["dev"]): bad.append(f"line {i}: digit, bracket or dash in voice text")
    key = l["roman"].lower().strip(" ?.!")
    if key in seen: bad.append(f"line {i}: repeats line {seen[key]}")
    seen[key] = i
    who = l.get("speaker")
    run = run + 1 if who == last else 1
    last = who
    if who == "brain" and run == 5: bad.append(f"line {i}: brain has more than 4 lines in a row")
print(f"{len(lines)} lines, {words} words, about {round(words * 0.36)} s")
print("\n".join(bad) or "PASS")
sys.exit(1 if bad else 0)
