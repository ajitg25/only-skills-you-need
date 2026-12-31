#!/usr/bin/env python3
"""English voice for a reel, free and on this Mac. No cloning: each engine's own stock voice.
usage: HF_HUB_OFFLINE=1 <venv>/bin/python scripts/voice.py lines.json out_dir [--engine chatterbox|maya2] [--voice Siddhant] [--energy 0.85] [--retake 2] [--say JOB=job,2027="twenty twenty-seven"]
lines.json is a list of short lines. Two or three groups are read in one go each, so the voice flows, then cut back into lines.
A group whose transcript is off is read again, up to 3 takes, and the clearest is kept. --retake N reads group N (from 1) again.
Writes out_dir/01.wav ... and out_dir/voice.json with each line's length and what was heard."""
import argparse, difflib, json, os, re, sys
import librosa, numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("out"); ap.add_argument("--engine", default="chatterbox"); ap.add_argument("--voice", default="Siddhant")
ap.add_argument("--energy", type=float, default=0.85); ap.add_argument("--retake", type=int, default=0); ap.add_argument("--say", default="2027=twenty twenty-seven"); a = ap.parse_args()
L = json.load(open(a.lines)); os.makedirs(a.out + "/takes", exist_ok=True); SR = 24000
def say(s):
    for p in filter(None, a.say.split(",")): k, v = p.split("=", 1); s = re.sub(rf"\b{re.escape(k)}\b", v, s)
    return re.sub(r"\b[A-Z]{3,}\b", lambda m: m[0].lower(), s)     # capitals would be spelled out
key = lambda s: re.sub(r"[^a-z]", "", s.lower())
groups, cur = [], []
for i, s in enumerate(L):
    if cur and sum(len(L[k].split()) for k in cur) + len(s.split()) > 30: groups.append(cur); cur = []
    cur.append(i)
groups.append(cur)
from faster_whisper import WhisperModel
asr = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=6); model = None
def read(text, seed):
    global model
    if a.engine == "maya2":
        import mlx.core as mx; from mlx_audio.tts.utils import load_model
        model = model or load_model("maya-research/maya2-native"); mx.random.seed(seed)
        return np.array(next(model.generate(text, voice=a.voice, lang_code="en", temperature=1.0)).audio, dtype=np.float32).squeeze()
    import torch; from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    model = model or ChatterboxMultilingualTTS.from_pretrained(device="mps" if torch.backends.mps.is_available() else "cpu"); torch.manual_seed(seed)
    return model.generate(text, language_id="en", exaggeration=a.energy, cfg_weight=0.35, temperature=0.8).squeeze().cpu().numpy()
def hear(w, digits=True):
    g, _ = asr.transcribe(librosa.resample(w, orig_sr=SR, target_sr=16000), language="en", word_timestamps=True)
    return [(x.word.strip(), float(x.start), float(x.end)) for q in g for x in q.words]
info = []
for n, ids in enumerate(groups, 1):
    text = " ".join(say(L[i]) for i in ids); want = key(text); meta = f"{a.out}/takes/g{n}.json"; best = json.load(open(meta)) if os.path.exists(meta) else None
    if best and (best["text"] != text or best["engine"] != a.engine): best = None
    if not best or a.retake == n:
        first = best["seed"] + 1 if best else 7; best = None
        for seed in range(first, first + 3):
            w = read(text, seed); H = hear(w); h = [(say(x), s, e) for x, s, e in H]; got = "".join(key(x) for x, _, _ in h)
            # Grade by the worst line, so one misheard key word is not hidden by the rest.
            ok = {p + k for p, _, l in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks() for k in range(l)}; c, each = 0, []
            for i in ids: z = len(key(say(L[i]))); each.append(sum(k in ok for k in range(c, c + z)) / z); c += z
            score = min(each); print(f"group {n} take {seed}: worst line {score:.3f}  {' '.join(x for x, _, _ in H)}", flush=True)
            if not best or score > best["score"]: best = dict(seed=seed, score=score, heard=h, text=text, engine=a.engine); sf.write(f"{a.out}/takes/g{n}.wav", w, SR)
            if score > .97: break
        json.dump(best, open(meta, "w"))
    w, _ = sf.read(f"{a.out}/takes/g{n}.wav", dtype="float32"); got, at = "", []
    for x, s, e in best["heard"]:
        k = key(x); got += k; at += [(s + (e - s) * j / len(k), s + (e - s) * (j + 1) / len(k)) for j in range(len(k))]
    m = {p + k: q + k for p, q, l in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks() for k in range(l)}
    cuts, c = [0.0], 0
    for i in ids[:-1]:      # cut in the quietest spot around the end of each line
        c += len(key(say(L[i]))); p = max((k for k in m if k < c), default=0); q = min((k for k in m if k >= c), default=p); lo, hi = at[m[p]][0], at[m[q]][1]
        r = [(float((w[int(t * SR):int(t * SR) + 480] ** 2).mean()), t) for t in np.arange(max(lo, at[m[p]][1] - .15), max(lo + .05, min(hi, at[m[q]][0] + .15)), .01)]; cuts.append(min(r)[1] + .01)
    last = max(m)            # words the model added after the script's last one are cut off
    extra = m[last] + 1 < len(at); cuts.append(min(at[m[last]][1] + .14, at[m[last] + 1][0] - .02) if extra else len(w) / SR)
    for i, s, e in zip(ids, cuts, cuts[1:]):
        x = w[int(s * SR):int(e * SR)]; on = np.where(np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same')) > .012)[0]
        if not len(on): sys.exit(f"line {i + 1} came out silent: --retake {n}")
        x = x[max(0, on[0] - 1200):on[-1] + 1200].copy(); x *= 0.11 / max(1e-4, (x[abs(x) > .01] ** 2).mean() ** .5); x = np.tanh(x * 1.1) / 1.1; f = 200; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        sf.write(f"{a.out}/{i + 1:02d}.wav", x, SR); info.append(dict(file=f"{i + 1:02d}.wav", text=L[i], seconds=round(len(x) / SR, 2), group=n))
json.dump(info, open(a.out + "/voice.json", "w"), indent=1)
for r in info: print(r["file"], r["seconds"], r["text"])
print("total", round(sum(r["seconds"] for r in info), 1), "s")
