"""make_timing.py EPISODE_DIR [--tail 0.5]
audio/voice.mp3 + script.json (+ audio/words_el.json if present) -> story/voice.wav and story/timing.json for the kit.

Exact route: audio/words_el.json is the `words` array ElevenLabs returns with the speech generation
(creative_get_flow_run_status: [{"text": "रात", "start": 0.0, "end": 0.3, "type": "word"}, ...]). Its words are matched
one to one with the Roman caption words, line by line (script contract: same word count per line).
Fallback route (no words file, or the counts don't match): line boundaries from ffmpeg silencedetect, words spread
inside each line by length. Prints which route it used."""
import json, os, re, subprocess, sys

ep = os.path.abspath(sys.argv[1])
tail = float(sys.argv[sys.argv.index("--tail") + 1]) if "--tail" in sys.argv else 0.5
spec = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
mp3 = os.path.join(ep, "audio", "voice.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "24000", os.path.join(ep, "story", "voice.wav")], check=True)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).decode())
roman = [l["roman"].split() for l in spec["lines"]]
n_words = sum(len(r) for r in roman)
lines, route = [], None

wpath = os.path.join(ep, "audio", "words_el.json")
if os.path.exists(wpath):
    el = [w for w in json.load(open(wpath, encoding="utf-8")) if w.get("type", "word") == "word" and re.search(r"\w", w["text"])]
    if len(el) == n_words:
        k = 0
        for i, r in enumerate(roman):
            ws = []
            for w in r:
                ws.append({"w": w, "s": round(el[k]["start"], 3), "e": round(el[k]["end"], 3)}); k += 1
            lines.append({"i": i, "text": spec["lines"][i]["roman"], "start": ws[0]["s"], "end": ws[-1]["e"], "words": ws})
        route = "elevenlabs word timestamps (exact)"
    else:
        print(f"words_el.json has {len(el)} words, script has {n_words}: falling back to pauses")

if route is None:
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", mp3, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    segs, t = [], 0.0
    for a, b in zip(st, en + [dur]):
        if a - t > 0.25: segs.append((t, a))
        t = b
    if dur - t > 0.25: segs.append((t, dur))
    # merge or split speech segments until there is one per script line (merge the smallest gap first)
    while len(segs) > len(roman):
        gaps = [segs[j + 1][0] - segs[j][1] for j in range(len(segs) - 1)]; j = gaps.index(min(gaps))
        segs[j:j + 2] = [(segs[j][0], segs[j + 1][1])]
    while len(segs) < len(roman):
        j = max(range(len(segs)), key=lambda q: segs[q][1] - segs[q][0]); a, b = segs[j]; m = (a + b) / 2
        segs[j:j + 1] = [(a, m), (m, b)]
    for i, ((s, e), r) in enumerate(zip(segs, roman)):
        wt = [len(re.sub(r"\W", "", w)) + 2 for w in r]; tot = sum(wt); t = s; ws = []
        for w, q in zip(r, wt):
            d = (e - s) * q / tot; ws.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)}); t += d
        lines.append({"i": i, "text": spec["lines"][i]["roman"], "start": round(s, 3), "end": round(e, 3), "words": ws})
    route = "estimated from pauses (check captions by eye)"

voice_end = lines[-1]["end"]
json.dump({"voice_end": voice_end, "video_end": round(min(dur, voice_end + 0.2) + tail, 2), "engine": "elevenlabs", "timing": route,
           "lines": lines}, open(os.path.join(ep, "story", "timing.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"timing: {route}; {n_words} words, voice {voice_end:.2f} s, video {min(dur, voice_end + 0.2) + tail:.2f} s")
