---
name: faceless-explainer
description: >-
  Creates a complete, animated promotional or explainer MP4 video from scratch
  using HyperFrames without capturing websites, screenshots, or screen recordings.
  Use when the user invokes /faceless-explainer or asks for an animated startup
  explainer, motion-graphics promo, or product story built purely from 3D
  elements, SVG/Canvas illustrations, kinetic typography, voiceover, and captions.
---

# Faceless Animated Explainer Video

Produces a finished, verified MP4 (`45–75 s`) built from bespoke 3D WebGL, vector/Canvas illustrations, kinetic type, voiceover, word-synced captions, music, and SFX — with zero website captures or product demos.

## 1. Preflight Before Building

Run `video-env-setup` first if the workstation has not been verified yet, and confirm all dependencies up front before generating assets or authoring scenes:

1. **FFmpeg & FFprobe** (required to encode MP4 and inspect streams):
   ```bash
   which ffmpeg ffprobe || echo "Missing: brew install ffmpeg"
   ```
2. **HyperFrames / HeyGen Auth** (for Voice Turbo + word timestamps + BGM catalog):
   ```bash
   npx hyperframes auth status
   ```
   If not signed in, run `npx hyperframes auth login --device` and give the user the verification URL and device code to approve in their browser. Do not silently swap to local TTS without telling the user first.
3. **Target Platform & Aspect Ratio** (activate `social-video-framing`):
   - **X (Twitter), LinkedIn, YouTube, Landing Pages:** `1920×1080` (`16:9` landscape). Never force a narrow TikTok rail box onto a widescreen or X post.
   - **TikTok, Instagram Reels, YouTube Shorts:** `1080×1920` (`9:16` vertical).

## 2. Story & Specification

Before writing HTML scenes, lock three planning files in the project root:

1. **`STORYLINES.md`:** Sketch 3 genuinely distinct narrative devices/forms (`Object-to-object journey`, `Architectural blueprint`, `Split-screen contrast`). Pick the strongest continuous story unless stopping for user selection.
2. **`SPEC.md`:** Turn every adjective into exact numbers (palette hexes, font weights/px sizes, safe-zone box, BPM, shot frame ranges, and `BANNED` defaults). See [spec-template.md](./references/spec-template.md).
3. **`SCRIPT.md` & `STORYBOARD.md`:** Write 8 concise narrated beats (~110–145 total words -> `60–75 s` finished cut). See [story-beats.md](./references/story-beats.md).

## 3. Core Visual & Copy Rules

- **No Blank Frame 0:** Open immediately on a composed, lit scene (e.g., an active viewfinder over an illustrated environment), never a black void or bare logo.
- **Show, Don't Repeat VO:** Upper kinetic headlines carry punchy editorial phrases (`3–6` words); synchronized captions at the bottom carry the full spoken sentence. Never repeat the exact spoken sentence in both places simultaneously.
- **Continuous Narrative Object:** Carry one recognizable input (e.g., a city street photograph) from capture → social exposure → detection canvas → masking styles → local browser sandbox → real-world use cases.
- **3D & Live Canvas Craft:**
  - Use `hyperframes-threejs-3d` for the 3D brand emblem/logo reveal.
  - Use `hyperframes-canvas-effects` for live pixel demonstrations (blur, pixelate, emoji, solid covers).
- **Keep Existing Brand Marks Authentic:** Copy real logo/icon files into `assets/` and clip/frame cleanly (`overflow: hidden`) rather than redrawing brand icons from memory.

## 4. Build, Voice, Captions & QA Loop

1. Initialize project: `npx hyperframes init <dir> --skip-skills`
2. Synthesize per-scene voiceovers + word timestamps, retrieve BGM, and place SFX using `heygen-voice-captions-mix`.
3. Set each scene's `data-duration` from its measured voiceover length plus breath/transition buffers (`0.4–1.2 s` pre-VO + `0.8–2.5 s` post-VO hold).
4. Author `compositions/s01-*.html` .. `s08-*.html` inside `<template>`, using CSS `opacity: 0` on delayed elements + `gsap.fromTo(...)` (never `tl.set(..., 0)` initial hides, never `tl.call()` to mutate text).
5. Run `hyperframes-qa-loop` (`check --json` → `snapshot --review` → fix visual/seam defects → `preview --background` → `render --quality delivery` → `ffprobe` + decoded MP4 frame inspection + `hyperframes audio`).
