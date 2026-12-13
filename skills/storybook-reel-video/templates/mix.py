"""mix.py : story/final.mp4 (picture + voice) -> final_mix.mp4 with word-timed SFX and a two-part music bed, -14 LUFS.
Reads sfx.json next to this file. SFX (CC0) and music (Kevin MacLeod, CC BY 4.0) come from the stickman-video-director
audio library. Every sound is tied to a spoken word in story/timing.json and lands 1 frame after it.

sfx.json:
{"music": {"a": "bgm-investigations", "b": "bgm-morning", "switch": [11, "Ye"], "a_db": -23, "b_db": -22},
 "events": [{"sfx": "whoosh", "at": [1, "Din"], "offset": -0.18},
            {"sfx": "tick", "at": [3, "Raat"], "repeat": 5, "every": 0.5},
            {"sfx": "pop", "at": [5, "Purani"]}]}
"at" = [line index, word] (add a third number for the 2nd time a word is said in that line).
Set "b": null for a single track."""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get("REEL_AUDIO_LIB", os.path.expanduser(
    "~/Documents/Github/insta-video/stickman-video-director/skills/directing-stickman-videos/assets/b-audio-library/audio"))
T = json.load(open(os.path.join(HERE, "story", "timing.json"), encoding="utf-8"))
CFG = json.load(open(os.path.join(HERE, "sfx.json"), encoding="utf-8"))
F = 1 / 30
S = {"whoosh": ("artisticdude-swishes/swish-2.wav", -14), "swish": ("artisticdude-swishes/swish-10.wav", -16),
     "pop": ("rubberduck-water-40/bubble_01.ogg", -8), "pop2": ("rubberduck-water-40/bubble_02.ogg", -10),
     "phone": ("owlish-home-202/Phone/Phone1.wav", -12), "drop": ("kenney-interface/drop_002.ogg", -8),
     "boing": ("aeva-boing/boing.flac", -14), "tick": ("kenney-interface/tick_002.ogg", -20),
     "book": ("kenney-rpg/bookOpen.ogg", -10), "chime": ("kenney-interface/confirmation_002.ogg", -12),
     "glass": ("kenney-interface/glass_002.ogg", -14), "door": ("kenney-rpg/doorClose_1.ogg", -12),
     "step": ("kenney-impact/footstep_carpet_000.ogg", -14)}


def W(line, word, k=1):
    n = lambda s: "".join(c for c in s.lower() if c.isalnum())
    hits = [w for w in T["lines"][line]["words"] if n(w["w"]) == n(word)]
    if len(hits) < k:
        raise KeyError(f"'{word}' not in line {line}: {[w['w'] for w in T['lines'][line]['words']]}")
    return hits[k - 1]["s"]


ev = []
for e in CFG["events"]:
    t0 = W(*e["at"]) + e.get("offset", 0.0)
    for r in range(e.get("repeat", 1)):
        ev.append((e["sfx"], t0 + r * e.get("every", 0.0)))
src = os.path.join(HERE, "story", "final.mp4")
out = os.path.join(HERE, "final_mix.mp4")
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]).decode())
m = CFG["music"]
inputs = ["-i", src, "-i", os.path.join(LIB, "music", m["a"] + ".mp3")]
if m.get("b"):
    inputs += ["-i", os.path.join(LIB, "music", m["b"] + ".mp3")]
for name, _ in ev:
    inputs += ["-i", os.path.join(LIB, S[name][0])]
# channel watermark (neuroNOt banner, 60% see-through, flush in the bottom-right corner, above the Instagram/Shorts caption bar). "watermark": false in sfx.json turns it off.
WM = os.path.normpath(os.path.join(HERE, "..", "..", "assets", "watermark.png"))
use_wm = CFG.get("watermark", True) and os.path.exists(WM)
if use_wm:
    inputs += ["-i", WM]
first = 2 if not m.get("b") else 3
if m.get("b"):
    ts = W(*m["switch"])
    fl = [f"[1:a]atrim=0:{ts + 1.0},afade=t=in:d=0.6,afade=t=out:st={ts - 0.4}:d=1.4,volume={m.get('a_db', -23)}dB[m1]",
          f"[2:a]atrim=0:{dur - ts + 1},asetpts=PTS-STARTPTS,afade=t=in:d=1.2,afade=t=out:st={dur - ts - 1.4}:d=1.4,"
          f"volume={m.get('b_db', -22)}dB,adelay={int((ts - 0.4) * 1000)}|{int((ts - 0.4) * 1000)}[m2]"]
    mix = ["[0:a]", "[m1]", "[m2]"]
else:
    fl = [f"[1:a]atrim=0:{dur},afade=t=in:d=0.6,afade=t=out:st={dur - 1.4}:d=1.4,volume={m.get('a_db', -22)}dB[m1]"]
    mix = ["[0:a]", "[m1]"]
for k, (name, t) in enumerate(ev):
    d = int(max(0, t + F) * 1000)
    fl.append(f"[{k + first}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={S[name][1]}dB,adelay={d}|{d}[s{k}]")
    mix.append(f"[s{k}]")
fl.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
if use_wm:
    wi = first + len(ev)
    fl.append(f"[{wi}:v]scale=340:-1,format=rgba,colorchannelmixer=aa=0.6[wm]")
    fl.append("[0:v][wm]overlay=x=W-w:y=H-h:format=auto,format=yuv420p[v]")
    vmap, vcodec = "[v]", ["-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p"]
else:
    vmap, vcodec = "0:v", ["-c:v", "copy"]
subprocess.run(["ffmpeg", "-v", "error", "-y"] + inputs + ["-filter_complex", ";".join(fl), "-map", vmap, "-map", "[a]"]
               + vcodec + ["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
print("wrote", out, f"({len(ev)} sfx)")
