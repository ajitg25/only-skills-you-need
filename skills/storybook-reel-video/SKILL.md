---
name: storybook-reel-video
description: >-
  Use when an approved script (script.json from reel-script) must become a
  finished 9:16 Reel in the 2.5D storybook look: flat cartoon characters in
  lit, inked 3D Blender sets (stickman-advanced kit), ElevenLabs Hinglish voice,
  word-timed captions, CC0 sound effects and music. Step 3 of reel-pipeline;
  also "make the video", "render episode NNN", "storybook style".
---

# Storybook Reel Video (step 3 of reel-pipeline)

This is the **Storybook** style (episodes 001–030). The default since episode 031 is **Toy 3D**: use toy3d-reel-video unless the user asks for this one.

Input: `episodes/NNN-slug/script.json` (approved). Output: `episodes/NNN-slug/final_mix.mp4` (1080×1920, 30 fps, −14 LUFS) + README with credits and caption.
Reference episode: `~/Documents/Github/insta-video/episodes/001-overthinking-raat/` (38 s, 17 shots, 3 sets, ~45 min on Apple M5).

## Paths
```
INSTA=~/Documents/Github/insta-video
KIT=$INSTA/stickman-advanced            # blender kit (MIT, audited)
PY=~/.cache/stickman-studio/venv/bin/python   # pillow + numpy only; never run kit/setup.py (it installs)
SKILL=<this skill folder>
EP=$INSTA/episodes/NNN-slug
```
`$KIT/kit/env.json` must exist (hand-written, no setup.py): `{"python": PY, "blender": "/opt/homebrew/bin/blender", "ffmpeg": "/opt/homebrew/bin/ffmpeg", "font": "/System/Library/Fonts/Supplemental/Arial Black.ttf", "kokoro_model": null, "kokoro_voices": null, "whisper": null}`.

## Steps
0. **Duplicate preflight before any credits are spent:** `ls episodes/` and grep all `episodes/*/brief.md`, `script.json` and `TOPICS.md` for this episode's concept, synonyms and title; if any earlier episode already covers it, stop and tell the user (see reel-pipeline 'Duplicate preflight').
1. **Scaffold** `python3 $SKILL/scripts/new_episode.py $EP` → audio/, story/, scene template, cast.json, mix.py, sfx.json, voice_text.txt. Fix any word-count warning in script.json first.
2. **Voice** (ElevenLabs MCP, credits: ~1 credit per character): `creative_generate_speech` with the text of `voice_text.txt`, `model_id="eleven_v4"`, `generations_count=1`, voice `E8ONrYus7I3LTmgx92L6` ("Swati", warm female, channel default; male option `xoIa9hP75TiOUbNcYvrL` "Adii"). Poll `creative_get_flow_run_status`; then
   - `curl -s -o $EP/audio/voice.mp3 "<content_url>"`
   - save the response's `words` array as `$EP/audio/words_el.json` (exact word timestamps; no transcription credits needed).
   Never call generate twice to retry. **Speed: always run `python3 $SKILL/scripts/speedup.py $EP` (1.15x) right after saving voice.mp3 + words_el.json, before step 3** (user wants a brisker read; it rescales the word times too). Free-tier ElevenLabs voices have no commercial rights: fine for testing.
3. **Timing** `python3 $SKILL/scripts/make_timing.py $EP` → story/voice.wav + story/timing.json. It says which route it used (exact or estimated).
4. **Cast** edit `story/cast.json` (hero first; see cheat sheet), then `cd $KIT && $PY kit/chars.py $EP/story && $PY kit/chars_art2.py $EP/story`; look at `story/cast/lineup.jpg`.
5. **Scene** **choose NEW places first:** locations and palette not used in recent episodes (grep earlier `scene.py` files), a different place per story beat; the user has complained that every episode looked the same. Edit `story/scene.py` from the template (episode 001's scene). Faster: start from the newest episode whose sets fit and copy its helper block (`W`, `vis`, `windows`, `prop_windows`, `attach`, `energy`, `thought`/`cloud`): 003 night bedroom + desk, 004 outdoor street + crowd ring + booths, 005 bedroom with doorway into a kitchen, 002 office + classroom; every episode has the psychologist's study. Keep the look block, helpers (`W`, `vis`, `attach`, `energy`, `thought`) and any set that fits (night bedroom, office, study). Replace acting, props and shots with the new script's visual beats: one shot per 1–2 lines, every line gets a beat on its key word, hook shot already moving. Build new sets from `references/kit-cheatsheet.md`; don't read studio.py unless the sheet lacks something.
6. **Stills** `cd $KIT && blender -b --factory-startup --python kit/render.py -- $EP/story --stills auto` then `$PY $SKILL/scripts/sheet.py $EP/story/stills` and look at the sheet. Fix (framing table in the cheat sheet), re-run with `--out stills_2`, check single moments with `--stills 5.8,6.9`. Two rounds is normal. **Gate before step 7:** AskUserQuestion, header "Ep N look" (Approve, render / Change something), with the sheet path; also say what reads weakly. Check gag icons (heart, ?, clouds, notes) are whole and inside the frame, raised/pointing/waving arms draw in front of faces (`wave_up`), held props per the Quality bar.
7. **Render** (background, one Blender at a time; also `caffeinate -d -i -t 3600` in the background so the Mac stays awake, restart if it outlasts the hour; rendering is CPU bound, so run only non-render work of the next episode in parallel):
   ```
   cd $KIT && export STUDIO_SAMPLES=8 && \
   blender -b --factory-startup --python kit/render.py -- $EP/story > $EP/story/render_frames.log 2>&1 && \
   blender -b --factory-startup --python kit/render.py -- $EP/story --handles > $EP/story/render_handles.log 2>&1 && \
   $PY kit/finish.py $EP/story > $EP/story/finish.log 2>&1 && python3 $EP/mix.py
   ```
   `STUDIO_SAMPLES=8` ≈ 1.6 s/frame on M5 and looks clean; the default 24 is ~6.5 s/frame (4× slower). Resume-safe: `python3 $SKILL/scripts/redo_range.py $EP 3.2:9.5 21:25` deletes the frames of those time ranges (frames and frames_h), then re-run the chain; only the shots whose props/arms changed need it (a fix touching ~half a reel cost ~25 min).
8. **Sound** edit `$EP/sfx.json` before step 7's mix: `at` = [line, word] for set-change whooshes, pops on thought clouds, props, a chime on the payoff. Music: `bgm-investigations` (curious) → `bgm-morning` (calm) at the reassurance line; other moods in the library's INDEX.md.
   **Watermark (episode 011 onward):** `mix.py` overlays `insta-video/assets/watermark.png` (the neuroNOt banner, 340 px wide, 60% see-through, flush in the bottom-right corner). It is on by default; set `"watermark": false` in sfx.json to turn it off. This makes mix re-encode the video (libx264 crf 17) instead of copying.
9. **Check** `ffprobe` duration/size; loudness `ffmpeg -i final_mix.mp4 -af ebur128 -f null -` (≈ −14 LUFS); freezes `ffmpeg -i final_mix.mp4 -vf freezedetect=n=0.002:d=1.0 -an -f null -` (expect none); `$PY $SKILL/scripts/sheet.py $EP/final_mix.mp4` and read it: captions in sync, faces above captions, no empty frames. Then `open` the video.
10. **Cover** (Reels cover / Shorts thumbnail, 1080×1920, `$EP/cover.jpg`). One approval per episode.
    - Pick a frame: `$PY $INSTA/thumbnails/shot_sheet.py $EP` prints a labelled sheet (`s<shot> <name> #<file>`) and its path; read it. Choose the shot that shows the episode's hook in one glance (the key prop or the character's reaction), preferring wide frames with empty space above the heads. Never a frame that is just a blank board.
    - Write the title: two lines, Roman Hinglish, **English letters only** (never Devanagari: Chrome renders it but the channel look is Roman), ≤ ~16 characters per line, line 1 white, line 2 yellow (`#FFD23F`), ends with `?` or `!`. Short hook, not the full video title.
    - Render: `python3 $INSTA/thumbnails/make_cover.py $EP/cover.jpg $EP/story/frames/<NNNN>.jpg "Line one" "Line two?" "EP N" top <shift>` (default `bottom` layout also exists; the user chose **top**). `<shift>` is how many px the picture is pushed down so the title clears heads and key props: ~200 when the top of the frame is already empty, 300–530 when a thought cloud or sign sits high. Read the render, adjust shift or frame until the title does not cover faces, props or the cloud.
    - Make two candidates from different frames (A recommended, B alternative) and skip frames where a gag icon is cut. After any re-render rebuild them from the new frames.
    - Gate: AskUserQuestion (header "Ep N cover", options Approve A / Approve B / Change the title words / Different frame). If they pick "Change the title words" with no wording, ask again with 3 candidate titles. Save only the approved one as `$EP/cover.jpg`; do not accumulate versions in the episode folder.
    - Post: Instagram "Edit cover" → `cover.jpg` (grid crops to the centre 3:4; the text sits inside it); YouTube Shorts custom thumbnail in Studio.
11. **Wrap up** README: credits (music "Investigations"/"Morning" Kevin MacLeod CC BY 4.0, SFX CC0), post caption from brief.md, sources. TOPICS.md status → `published` after the user posts. Commit only when asked; render outputs (frames, stills, story/final.mp4) are gitignored in insta-video.

## Time and cost (38 s episode, M5 16 GB)
Stills ~15 s per round · frames ~40 min · handles ~1.5 min · finish + mix ~3 min · voice ≈ characters in credits (~460 for 14 lines).

## No caption duplicates (user rule from ep 027)
The burned-in caption is the only place spoken words appear. Do not build plates, cards or notes that restate the narration. Show the idea with icons, props, bars, arrows, floating objects, expressions and gag icons. Allowed text: the concept name once, short proper names or titles (e.g. ARKES AND BLUMER 1985), A/B labels on bars; nothing that duplicates the caption in the same moment. See kit-cheatsheet 'No narration plates'.

## Quality bar (user standard: take more time and more frames, get it right)
Before the long render, read close stills of EVERY close-up and every prop-in-hand moment (start, middle, end of each held window), not just the contact sheet. Held props: phone = the ep 013 cutout arm card; other props = user mock-up (hold_in_hand does not grip, see cheatsheet 'Held objects, hard rule'); never `attach`. Look for: floating props, hands not touching what they hold, faces cropped by captions, empty boards before a note pops, props clipping through furniture. Fix, re-shoot those stills, then render. A re-render is cheaper than shipping a flaw.

**Framing (user standard):** characters about 45 to 55% of frame height in medium shots, little empty floor, about 7 shots in 40 s with place changes as the only cuts, everything fully inside the frame (no cropped heads or plates).

**When a pose can't be rendered with the rig** (user rejects a pose, e.g. phone held at the chest): ask for or use the user's mock-up image, cut the part out of it and put it on the character as a card that follows the body (episode 013; recipe in the cheat sheet, 'Phone held at chest height'). Show full-frame stills of every shot it appears in plus a side-by-side with the mock-up, and get approval before the long render.

## Common mistakes
| Held object floats beside the body (phone in the air) | `hold_in_hand` + `char.hold(...)`, not `attach` |
| Mistake | Fix |
|---|---|
| Running kit/setup.py | it creates venvs and downloads models; env.json is hand-written |
| Two Blender renders at once | queue them; one at a time |
| Rendering before reading the stills sheet | stills cost seconds, frames cost 40 minutes |
| Re-generating the voice to fix timing | timing comes from words_el.json or make_timing's fallback, not a new take |
| Caption drift | script.json Roman/Devanagari word counts must match per line |
| Starting the render chain with a shell `&` | use the Bash tool's run_in_background so its end is notified; never kill a running render |
| `finish.py`: `UnidentifiedImageError … frames/NNNN.jpg` | a killed render left a half-written frame: verify frames with PIL, delete the bad ones, re-run render.py (it resumes), then finish + mix |
| Attached prop still visible after a character swap | `prop_windows(group, windows)`; character hide keys do not reach attached groups |
| Cover: title over the thought cloud/key prop | raise `<shift>` (picture moves down) or pick another frame |
| Cover: wrong frame picked from a plain contact sheet | use `shot_sheet.py`, which labels every tile with its file number |
| Saving words_el.json by hand | write the `words` array exactly as returned (text/start/end/type); make_timing needs one entry per Roman word |
