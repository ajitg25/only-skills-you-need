#!/usr/bin/env python3
"""Speed the ElevenLabs voice up (default 1.15x) before make_timing.
usage: speedup.py EP_DIR [factor]
Keeps the original as audio/voice_raw.mp3, rewrites audio/voice.mp3 with ffmpeg atempo (pitch kept),
and divides every start/end in audio/words_el.json by the factor so word timing stays exact.
Run once, right after saving voice.mp3 and words_el.json, then run make_timing.py."""
import json, os, shutil, subprocess, sys
ep = sys.argv[1].rstrip("/"); f = float(sys.argv[2]) if len(sys.argv) > 2 else 1.15
a = os.path.join(ep, "audio"); raw = os.path.join(a, "voice_raw.mp3")
if os.path.exists(raw): sys.exit("already sped up (voice_raw.mp3 exists)")
shutil.copy(os.path.join(a, "voice.mp3"), raw)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter:a", f"atempo={f}", os.path.join(a, "voice.mp3")], check=True)
p = os.path.join(a, "words_el.json"); w = json.load(open(p, encoding="utf-8"))
for x in w:
    x["start"] = round(x["start"] / f, 3); x["end"] = round(x["end"] / f, 3)
json.dump(w, open(p, "w", encoding="utf-8"), ensure_ascii=False)
print(f"voice sped up {f}x, {len(w)} word times rescaled")
