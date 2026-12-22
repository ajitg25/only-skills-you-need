---
name: toy3d-reel-video
description: Use when a "Dimaag Ki Baatein" / neuroNOt Reel is to be made in the Toy 3D style (soft 3D, clay or vinyl toy look, 3D characters, talking brain, "Main Tumhara Dimaag" two-voice dialogue), or when an approved dialogue script.json has "speaker" fields. Not for the flat Storybook style (storybook-reel-video).
---

# Toy 3D Reel Video

Step 3 of reel-pipeline for the **Toy 3D** style: rounded 3D toy characters, no outlines, soft light, plain Blender (bpy)
+ EEVEE. A conversation between a person and their brain. Approved by the user on episode 031; default style since then.

| | Storybook (episodes 001–030) | Toy 3D (031 onwards) |
|---|---|---|
| Skill | storybook-reel-video | this one |
| Look | flat inked characters in 3D sets | soft full-3D characters |
| Voice | one narrator | two voices in dialogue |
| Renderer | stickman kit + `scene.py` | the episode's own `render3d.py` |

## Files (all in ~/Documents/Github/insta-video)
- `assets/characters/build_characters.py`: `student()`, `part(name)` toggles (`professor()` is not used in this series). New characters go here.
- **Start from `episodes/032-night-vs-morning/`** (newest reference). Copy `render3d.py`, `sheet3d.py`, `draft_voice.py`,
  `assemble_voice.py`, `mix.py`, `sfx.json`, then replace the content. Its `render3d.py` already has: `brain()` with swappable
  mouth/brow/arm parts, the brain's screen for showing each idea as a picture, day and night bedroom, `clock()`, `shoes()`,
  `text()`, Meera's expressions (open/o/big/sad mouths, up/worry/keen brows, sleepy lids), a quilt wrap and a fist pump.
- For a phone held in the hand, copy the `s_phone` grip block from `episodes/031-phantom-vibration/render3d.py` (032 has none).
- Reused from the kit: `stickman-advanced/kit/finish.py` (captions), `storybook-reel-video/scripts/{speedup,make_timing}.py`,
  `thumbnails/make_cover.py`. PY = `~/.cache/stickman-studio/venv/bin/python`.

## Script shape
Dialogue, in the reel-script word-count rules, plus per line `"speaker": "meera" | "brain"`. Flow: she notices something →
the brain owns up → why (study, one line with the number) → "but why do you do it" → honest hedge → tip → a joke that
loops back to the hook. **No professor in this series** (user rule from ep 032): the brain is the only explainer, in its own space, showing the idea with its own props.

**Length and language (user rule from ep 032):** 40 seconds at most, about 110 words, everyday Hinglish a 12-year-old follows. This overrides the word and second counts in reel-script.

**What the user liked and rejected (032):**
- Keep a conflict between the two voices from the first line to the last. A study told as an experiment was "boring":
  give it 2 or 3 lines at most. Ep 032 worked as claim (night) → denial (morning) → why → what now → joke → comment question.
- Write whole spoken sentences, the way a person says them. The user rewrote a clipped, clever line
  ("Maine! Kal se nayi main. Gym pakka.") to "Maine lagaya! Kal se main Gym jaungi."
- Numbers the user says in Hindi stay as they wrote them ("paanch baje"); keep later numbers in the same style.

## Voices (eleven_v4, one take each, never retry)
| speaker | voice | id |
|---|---|---|
| Meera | Diljit interactive creator female | `My0mR3c46zfLzarhcdr6` |
| brain | Sudhir | `xDPnUErWWXb70UMYGEs6` |

Generate one file per speaker (all their lines, in order), save as `audio/<speaker>.mp3`, paste each response's word
timestamps into `assemble_voice.py` (032's version takes "start end" pairs in the `W` dict and checks the word count),
run it (cuts and reorders into dialogue), then `speedup.py` (1.15x), `make_timing.py`.
About 500 credits per episode. Free-tier voices have no commercial licence: say so before posting.

## Steps
1. Duplicate preflight (reel-pipeline), then voice as above, only after the script is approved.
2. Edit `render3d.py`: sets (new places and palette per episode), `SHOTS`, `pose()` per line, props. Delete `brief`,
   line numbers and words left over from 031; `word(i, "...")` and `sfx.json` `at` entries raise if the word is absent.
   No whole-body bounce while talking (user rejected it on ep 033 as weird jumping): feet stay planted, a talking
   character only nods the head about 2° and flaps the mouth. Older render3d.py files still have `bounce`; remove it.
3. Stills, one per line near its end, and every held prop:
   `blender -b --factory-startup --python render3d.py -- --stills 0.7,2.9` then `$PY sheet3d.py` → `check/stills3d.jpg`.
4. **Gate:** user approves the stills sheet before the long render.
5. Render (run_in_background, inside `caffeinate -d -i`):
   `blender ... -- --frames` → `$PY kit/finish.py "$PWD/story" --grade 0.5` → `python3 mix.py`.
   Frames are resumable: after a fix, delete only the affected `story/frames/NNNN.jpg` (frame = seconds × 30) and rerun.
   About 1,070 frames for 35 s.
6. Checks: ffprobe duration, ≈ −14 LUFS, freezedetect, contact sheet of `final_mix.mp4`. Then reel-post-copy.

## Draft voice first (user rule from ep 032)
Before spending ElevenLabs credits, build the whole Short with the free macOS voice (`say -v Lekha`; brain pitched down)
via the episode's `draft_voice.py`, which also writes word timings. Only after the user approves that video, generate the
real voices, rebuild timing and re-render (new timings mean new frames).
If the user says to go straight to ElevenLabs for an episode, do that; it is for that episode only.

## Speed
EEVEE already renders on the Mac GPU (Metal). Use `taa_render_samples = 12` (looks the same as 24, about 38% faster).

## Rules learned from the user
- **Held object = a real grip:** palm behind it, four fingers wrapping one edge, thumb over the other, and ONE continuous
  sleeve shoulder → elbow (outside the body) → cuff → hand. Finger stubs stuck on a phone were rejected twice. Copy the
  `s_phone` block and crop-zoom a still to check it.
- Everything inside the frame: visible width = shot height × 9/16. Check `?`, bells, raised hands and boards.
- Props must agree with the words: if she says "chhe baje", every clock from then on shows 6.
- 3D text on a screen: set `o.visible_shadow = False`, or a faint second copy appears behind it.
- No text that repeats the captions. Allowed: a number, a source name.
- Mouths open and close on word timings; no lip-sync to sounds. Say so if asked.

- Brain holding a tool (ep 034, `gavel_at`): the stock open glove leaves the tool floating above the hand. Draw its own
  arm with a closed glove: palm behind the handle, three fingers and a thumb wrapping it, handle passing through.
- `assemble_voice.py`: clamp each cut to the take's own length (ep 034's `DUR`), or a last line padded past the file end
  shifts every later word.
- The user may skip the free draft at the stills gate and go straight to ElevenLabs.

- A small or short character (the talking brain) sits at caption height in wide shots and the caption covers its face.
  Stand it on a small dais (0.3-0.45 m, ep 034 `DAIS`) and check stills with captions burned in before handing over.

## Cover
`make_cover.py $EP/cover.jpg <frame> "line 1" "line 2" "" top 330` (empty tag: **no episode number**). Use a brain or
character frame with room above. The title is one full, plain question that states the problem, the same words as the
YouTube title ("Bina phone baje vibration kyun mehsoos hoti hai?"). Short punchy hooks ("Ya dimaag ne?") were rejected
as unclear. Show the cover for approval.
- Two hands on a handlebar (ep 033, `s_grip`): shoot the vehicle from the front so its shield hides the legs; one sleeve per
  arm to the grip, palm on top of the bar, four finger tubes curling down the front, thumb under.
- Scenes with many multi-part props (30+ scooters) take about 100 s to build before the first still, so batch all still
  times into one run.
- `--stills` renders at 40%; `STILL_PCT=100` (ep 033's render3d.py) gives full-size frames for cropping hands.
