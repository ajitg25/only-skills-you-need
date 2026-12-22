#!/usr/bin/env python3
"""usage: silent_cut.py <episode folder> [stills folder]  -> check/silent_sheet.jpg and check/silent.mp4"""
import glob, json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

ep = sys.argv[1]
stills = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ep, "story/stills3d")
lines = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))["lines"]
files = sorted(glob.glob(os.path.join(stills, "*.jpg")) + glob.glob(os.path.join(stills, "*.png")))
if len(files) != len(lines):
    sys.exit(f"{len(files)} stills but {len(lines)} lines in {stills}: render one still per line")

W, H = 720, 1280
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 44)
num = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 30)

def frame(i, path, text):
    im = Image.open(path).convert("RGB").resize((W, H))
    d = ImageDraw.Draw(im)
    rows = [""]
    for word in text.split():
        t = (rows[-1] + " " + word).strip()
        if d.textlength(t, font=font) > W - 80 and rows[-1]:
            rows.append(word)
        else:
            rows[-1] = t
    y = int(H * 0.70)
    for row in rows:
        x = (W - d.textlength(row, font=font)) / 2
        d.text((x, y), row, font=font, fill="white", stroke_width=5, stroke_fill="black")
        y += 56
    d.text((14, 10), str(i), font=num, fill="white", stroke_width=3, stroke_fill="black")
    return im

os.makedirs(os.path.join(ep, "check"), exist_ok=True)
frames = [frame(i, f, l["roman"]) for i, (f, l) in enumerate(zip(files, lines), 1)]

cols = 6
sheet = Image.new("RGB", (360 * cols, 640 * ((len(frames) + cols - 1) // cols)), "black")
for i, im in enumerate(frames):
    sheet.paste(im.resize((360, 640)), ((i % cols) * 360, (i // cols) * 640))
sheet.save(os.path.join(ep, "check/silent_sheet.jpg"), quality=90)

with tempfile.TemporaryDirectory() as tmp:
    listing = []
    for i, (im, l) in enumerate(zip(frames, lines)):
        p = os.path.join(tmp, f"{i:03d}.png")
        im.save(p)
        listing += [f"file '{p}'", f"duration {max(1.2, 0.36 * len(l['roman'].split())):.2f}"]
    listing.append(f"file '{p}'")  # concat demuxer needs the last file twice to honour its duration
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("\n".join(listing))
    out = os.path.join(ep, "check/silent.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                    "-vf", "fps=30,format=yuv420p", out], check=True)
print(f"wrote check/silent_sheet.jpg and check/silent.mp4 ({len(frames)} shots)")
