"""new_episode.py EPISODE_DIR : turn script.json into a buildable storybook episode.
Creates audio/, story/ (voice.wav comes later), copies the scene template and mix.py, writes story/script.json,
voice_text.txt (Devanagari, one line per row, for ElevenLabs) and a README stub. Safe to re-run: never overwrites
scene.py, cast.json, sfx.json or mix.py once they exist."""
import json, os, shutil, sys

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ep = os.path.abspath(sys.argv[1])
spec = json.load(open(os.path.join(ep, "script.json"), encoding="utf-8"))
for d in ("audio", "story", "check"):
    os.makedirs(os.path.join(ep, d), exist_ok=True)


def put(src, dst):
    if not os.path.exists(dst):
        shutil.copy(src, dst); print("wrote", os.path.relpath(dst, ep))


put(os.path.join(SKILL, "templates", "scene_episode001.py"), os.path.join(ep, "story", "scene.py"))
put(os.path.join(SKILL, "templates", "cast.json"), os.path.join(ep, "story", "cast.json"))
put(os.path.join(SKILL, "templates", "mix.py"), os.path.join(ep, "mix.py"))
put(os.path.join(SKILL, "templates", "sfx.json"), os.path.join(ep, "sfx.json"))
art2 = os.path.join(ep, "story", "cast_art2.json")
if not os.path.exists(art2):
    cast = json.load(open(os.path.join(ep, "story", "cast.json")))
    json.dump({"bodies": {}, "legs": {n: "stick" if i == 0 else "boots" for i, n in enumerate(cast["chars"])}, "body_h": 0.62},
              open(art2, "w"), indent=1); print("wrote story/cast_art2.json")
json.dump({"title": spec["title"], "series": spec.get("series", ""), "lines": [{"text": l["roman"]} for l in spec["lines"]]},
          open(os.path.join(ep, "story", "script.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
open(os.path.join(ep, "voice_text.txt"), "w", encoding="utf-8").write("\n".join(l["dev"] for l in spec["lines"]) + "\n")
bad = [i + 1 for i, l in enumerate(spec["lines"]) if len(l["dev"].split()) != len(l["roman"].split())]
print("lines:", len(spec["lines"]), "words:", sum(len(l["roman"].split()) for l in spec["lines"]))
if bad:
    print("WARNING: Devanagari/Roman word counts differ on lines", bad, "-> fix script.json before the voice")
readme = os.path.join(ep, "README.md")
if not os.path.exists(readme):
    open(readme, "w", encoding="utf-8").write(f"# Episode {spec.get('episode', '')} — \"{spec['title']}\" ({spec.get('series', '')})\n\n"
                                              "Storybook style (stickman-advanced kit). See brief.md for script, sources and caption.\n")
print("next: generate the voice from voice_text.txt (ElevenLabs), save audio/voice.mp3 and audio/words_el.json")
