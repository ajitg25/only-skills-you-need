---
name: heygen-voice-captions-mix
description: >-
  Generates per-scene HeyGen Starfish voiceovers with word-level timestamps,
  builds synchronized word-highlighted HyperFrames captions, loops catalog
  background music across longer cuts, places 1-frame-delayed SFX, and checks
  loudness/peaks. Use when adding narration, synced captions, music, and sound
  design to a HyperFrames video.
---

# Voiceover, Synced Captions & Audio Mix

Establishes the voice as the master clock: every visual beat, caption group, music duck, and SFX hit aligns to real measured speech timestamps.

## 1. Per-Scene Voiceover + Word Timestamps

Synthesize each scene's spoken line individually via HeyGen Starfish (`heygen-tts.mjs`) so scenes never drift across long videos and each scene's `data-duration` matches real audio:

- **Pro tip when FFmpeg isn't installed yet:** Output `.mp3` (`-o assets/voice/s01.mp3 --words assets/voice/s01.words.json`) — `.mp3` writes raw bytes without needing `ffmpeg`, while still returning exact duration and word timestamps. (Use `.wav` once `ffmpeg` is installed if preferred.)
- **Voice selection:** List voices with `heygen-tts.mjs --list`. For startup explainers, `991e44c70203403aabd0119611fae7c6` (*Trevin - Direct & Inspiring*) or `a3a4aa242aaf431ea8ec2c4b3bb332fa` (*Wade - Resonant & Narrative*) deliver crisp ~2.5–3.1 wps pacing.

### `media-use` voice pitfalls (learned the hard way)

- `npx hyperframes media-use resolve --type voice --intent "<text>"` reads the **intent aloud word for word**. Never put style notes ("warm, energetic narrator") or the word "Script:" in it, or the narrator says them. Put only the spoken lines.
- Spell names for the voice: a handle like `jsmithx` -> "J Smith X", numbers in words, `example.com` -> "example dot com".
- Check every take: `npx hyperframes transcribe <file>` writes `transcript.json` next to it with per-word times. Read the words back for pronunciation errors, and use the times to place visuals. A re-take reuses free minutes (Free plan: 3 min a month).
- Add a small delay (about 1.5 s) before the voice starts so the opening shot can land first.

## 2. Synchronized Word-Highlighted Captions

Run [scripts/group-captions.mjs](./scripts/group-captions.mjs) (passing scene offsets) to merge per-scene `.words.json` files into `3–4` word phrase groups without 1-word orphans:

- Breaks cleanly at sentence punctuation (`.,:?!—`) or pauses `>= 0.25 s`, while peeking ahead so trailing punctuation stays attached to its phrase.
- Clamps consecutive group overlaps (`groups[i].end = groups[i+1].start`) so only one caption group is ever visible at once.
- Embeds the static JSON directly in `compositions/captions.html` (`data-track-kind="captions"`), highlights each spoken word `#94A3B8 -> #FFFFFF -> #C4B5FD` at its exact `start`/`end`, and finishes every group with a hard kill:
  ```js
  tl.to(wrap, { opacity: 0, duration: 0.12, ease: "power2.in" }, exitAt);
  tl.set(wrap, { opacity: 0, visibility: "hidden" }, g.end);
  ```

## 3. Music Looping, Ducking & SFX Placement

- **Audio buses in `index.html`:** Declare `<hf-audio-group id="voiceover" data-volume="1">`, `<hf-audio-group id="music" data-volume="0.14">`, and `<hf-audio-group id="sfx" data-volume="0.34">` (closed with `</hf-audio-group>`, never self-closing `/>`).
- **Short catalog BGM across longer films:** HeyGen catalog tracks are often `~15–49 s`. For a `68 s` cut, place `bgm-1` (`data-start="0" data-duration="49" data-fade-in="0.4" data-fade-out="1.2"`) on `data-track-index="3"` and `bgm-2` (`data-start="47.8" data-duration="20.2" data-fade-in="1.2" data-fade-out="2.0"`) on `data-track-index="4"`, using `data-automation` to swell (`1.2–1.25`) on the brand reveal and end card while holding `0.75` under narration.
- **SFX timing:** Place non-overlapping SFX on one lane (`data-track-index="5"`), `1` frame (`+0.03 s`) **after** the visual impact (`click`, `ping`, `pop`, `whoosh-short`, `impact-bass-1`, `impact-bass-2`, `chime`, `sparkle`). Never overlap two SFX clips on the same `data-track-index`.

## 4. Verify Audio Levels Post-Render

```bash
npx hyperframes audio out.mp4 --json
```
Confirm `clipping.count === 0`, `truePeakDb <= -1.0`, `warnings: []`, and `lufsIntegrated` around `-16` to `-12` LUFS. Always state in the final review that audio was measured programmatically, not heard.
