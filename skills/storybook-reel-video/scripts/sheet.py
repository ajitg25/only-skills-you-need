"""sheet.py FOLDER_OR_VIDEO [OUT.jpg] : one contact sheet to review.
A folder of stills (story/stills/shot*.jpg) -> 6 per row. A video -> one frame every 2.4 s, 8 per row."""
import glob, os, subprocess, sys, tempfile
from PIL import Image

src = sys.argv[1]
if os.path.isdir(src):
    files = sorted(glob.glob(os.path.join(src, "shot*.jpg")) or glob.glob(os.path.join(src, "*.jpg")))
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(src, "sheet.jpg"); cols = 6
else:
    tmp = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "fps=1/2.4,scale=270:480", os.path.join(tmp, "f%03d.jpg")], check=True)
    files = sorted(glob.glob(os.path.join(tmp, "*.jpg")))
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(src)[0] + "_sheet.jpg"; cols = 8
ims = [Image.open(f) for f in files]
w, h = ims[0].size; s = 270 / w; tw, th = int(w * s), int(h * s); rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (tw * cols, th * rows), "black")
for i, im in enumerate(ims):
    sheet.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
sheet.save(out, quality=85); print(out, len(ims), "frames")
