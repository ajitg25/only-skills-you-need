#!/usr/bin/env python3
"""Delete rendered frames for time ranges so render.py re-renders only those (resume-safe).
usage: redo_range.py EP_DIR START_S:END_S [START_S:END_S ...]
Frame files are 1-based: frame = round(t*30)+1. Clears story/frames and story/frames_h.
Then re-run render.py, render.py --handles, finish.py, mix.py."""
import os, re, sys
ep = sys.argv[1].rstrip("/"); n = 0
for rng in sys.argv[2:]:
    a, b = (float(x) for x in rng.split(":"))
    fa, fb = int(round(a * 30)) + 1, int(round(b * 30)) + 2
    for d in ("frames", "frames_h"):
        dd = os.path.join(ep, "story", d)
        for f in os.listdir(dd):
            m = re.match(r"(\d+)", f)
            if m and fa <= int(m.group(1)) <= fb:
                os.remove(os.path.join(dd, f)); n += 1
print("deleted", n, "files")
