---
name: mascot-narrated-video
description: >-
  Builds a narrated video with an original 2D mascot: voiceover from text to
  speech, mouth open/closed sprite swap driven by the voice loudness, a speech
  bubble with phrase captions, and per-scene panels, rendered in HyperFrames.
  Use for explainers, sponsor spots or daily updates that need a friendly
  on-screen narrator over a screen recording.
---

# Mascot-narrated video (2D, lip-synced)

## 1. Character and voice

- The mascot must be **original**. Do not copy a studio's character (IP risk). Make two PNGs of the same pose: mouth open and mouth closed.
- Keep one voice id and one art folder for the whole series. Pick the voice id only from the provider's voice list or the user.
- Free text-to-speech tiers may not allow commercial use, and a sponsored video can count as commercial: say so.

## 2. Voiceover

- Generate one take for the whole script (`generations_count: 1`), never retry a generation (it charges twice). Spell brand names for speech ("thita dot A I"), write "AI" as "A I".
- Poll the run status, then download the audio from the returned signed `content_url` with `curl` (it expires). The status call also returns per-word `start`/`end` times: use them for the bubble phrases and scene timings.

## 3. Lip sync from loudness

```bash
ffmpeg -i voice.mp3 -ac 1 -ar 16000 -f s16le n.raw      # then RMS per 1/30 s
```
- RMS per frame, normalise by the 95th percentile, smooth over 3 frames, open the mouth above 0.30, merge runs shorter than 2 frames. Emit `[time, open?]` toggles and apply them as `set` calls on the open-mouth sprite (opacity, 30 fps). About 120 toggles for 40 s.
- Idle motion: a finite yoyo bob (about 6 px) and a slight sway; `repeat` must be finite.

## 4. Layout that worked (1920x1080)

- Mascot bottom-left (about 300x438), speech bubble 600x210 next to it, one phrase visible at a time (40 px, 900 weight, at most 3 lines), phrase timings from the word times.
- Content panels on the right, x 1000 to 1820, 820 wide. Chips at about 190 px high, 64 px titles.
- City or app footage full frame in the hero scenes; a blurred, tinted still behind the panels so cards stay readable (say it is intentional when asked).
- Mark invented UI (a code editor, a chat reply) as "Illustrative" and never invent product claims beyond the user's copy.

## 5. Checks

Run `hyperframes-qa-loop`. Hold the last line 2 s after the voice ends. Verify loudness (about -16 LUFS, peaks below -1 dBFS) and look at a contact sheet of the render.
