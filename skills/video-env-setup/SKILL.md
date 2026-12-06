---
name: video-env-setup
description: >-
  Sets up and verifies a local machine for AI-driven video creation with
  HyperFrames, HeyGen, FFmpeg, FFprobe, Chrome, and optional offline tools.
  Use before starting any video project or when setting up a fresh computer so
  an LLM agent can generate voiceovers, music, captions, 3D animations, and
  rendered MP4 videos without hitting missing-dependency blockers.
---

# Video Environment Setup (HyperFrames + HeyGen + FFmpeg)

Prepares any local workstation so an AI coding agent can build, narrate, caption, preview, and render complete MP4 videos end to end.

## 1. Run the Diagnostic Script First

Execute [scripts/check-video-env.sh](./scripts/check-video-env.sh) to inspect every prerequisite in one pass:

```bash
bash ./scripts/check-video-env.sh
```

And run HyperFrames' own environment check:

```bash
npx --yes hyperframes@latest doctor --json
```

## 2. Install Required System Tools

1. **Node.js `>= 22.19`:**
   - macOS (`nvm` or Homebrew): `brew install node` or `nvm install 22`
2. **FFmpeg & FFprobe** *(mandatory for MP4 rendering, audio mixing, and duration probing)*:
   - macOS: `brew install ffmpeg`
   - Ubuntu / Debian: `sudo apt update && sudo apt install -y ffmpeg`
3. **Google Chrome / Chromium** *(mandatory for frame capture and `check`/`snapshot`)*:
   - If `doctor --json` reports Chrome missing: `npx hyperframes browser ensure`
4. **HyperFrames Skills** *(standalone installs; skip if managed via an IDE plugin)*:
   - `npx hyperframes skills update` (installs `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`).

## 3. Authenticate HyperFrames / HeyGen (Free Tier Included)

Check current login state:

```bash
npx hyperframes auth status
```

If not signed in, start the device-code OAuth flow (works reliably inside agent-run or headless terminals):

```bash
npx hyperframes auth login --device
```

- Show the printed verification URL (`https://app.heygen.com/oauth/device`) and one-time code to the user and wait for browser approval (`~/.hyperframes/credentials`).
- **What this unlocks immediately (no separate API key needed):**
  - **HeyGen Starfish TTS + Word Timestamps** (3 min/month free via `heygen-tts.mjs`; supports `.mp3` raw output even before `ffmpeg` is installed, `.wav` once `ffmpeg` is present).
  - **HeyGen Background Music Catalog** (`audio.mjs --only bgm`).
  - **Openverse & Bundled SFX** (no account required).
- **Optional `heygen` CLI (`>= v0.3.0`):** Install from `https://developers.heygen.com/cli` if workflows call `npx hyperframes media-use resolve` CLI helpers directly.

## 4. Optional Offline / Local Fallbacks (Only When Requested)

Never silently swap to local models without asking the user first. Install these only when the user prefers 100% offline generation:

| Capability | Install Command |
| --- | --- |
| Local Voice (Kokoro) | `pip install kokoro-onnx soundfile` |
| Local Transcription (Parakeet / Whisper) | `npx hyperframes models install parakeet` or `brew install whisper-cpp` |
| Local Music (MusicGen) | `pip install transformers torch soundfile numpy` |

## 5. Machine Quirks Found in Real Sessions

- **ffmpeg may lack `drawtext`** (no libfreetype): check `ffmpeg -hide_banner -filters | grep drawtext`. If absent, do on-screen text in the editor or HTML, not ffmpeg.
- **macOS has no `timeout`**: use the tool's own timeout parameter.
- **Playwright** needs its own browser: `npm i playwright && npx playwright install chromium`; run headed for WebGL.
- **Chromium `--kiosk` is not true full screen on macOS**; record the page (see `web-app-demo-video`).
- Desktop-control tools (computer use) may be unavailable; plan for scripted capture instead of driving the real mouse.
- Plugin CLI: when `npx hyperframes` is not on the path, run the plugin launcher (`node <SKILLS>/hyperframes/scripts/plugin-cli.mjs <command>`).

## 6. Final Readiness Gate

The machine is ready for autonomous video creation when all of the following succeed:

1. `node -v` reports `>= v22.19.0`.
2. `which ffmpeg ffprobe` returns valid paths.
3. `npx hyperframes doctor --json` shows `Chrome`, `FFmpeg`, `FFprobe`, and `Node.js` all `ok: true`.
4. `npx hyperframes auth status` shows a valid HeyGen/HyperFrames OAuth session (or explicit user approval to run offline/local).
