# Only Skills You Need

Reusable AI agent skills distilled from real production sessions — focused on faceless animated explainer videos, deterministic HyperFrames 3D/Canvas motion graphics, voiceover/caption audio pipelines, social video framing, pre/post-render quality assurance, and Next.js App Router technical SEO.

## Skills Included

| Skill | Purpose | Path |
| --- | --- | --- |
| `video-env-setup` | One-stop setup & diagnostics for HyperFrames, HeyGen auth, FFmpeg, FFprobe, Chrome, and optional offline tools | [`skills/video-env-setup/SKILL.md`](./skills/video-env-setup/SKILL.md) |
| `faceless-explainer` | End-to-end 45–75 s faceless animated explainer MP4 from scratch (no screen recordings) | [`skills/faceless-explainer/SKILL.md`](./skills/faceless-explainer/SKILL.md) |
| `social-video-framing` | Platform aspect ratio selection (16:9 for X/LinkedIn vs. 9:16 for Reels/TikTok/Shorts) and safe-zone proportion discipline | [`skills/social-video-framing/SKILL.md`](./skills/social-video-framing/SKILL.md) |
| `hyperframes-threejs-3d` | Deterministic Three.js WebGL scenes and 3D logo lockups inside HyperFrames sub-compositions | [`skills/hyperframes-threejs-3d/SKILL.md`](./skills/hyperframes-threejs-3d/SKILL.md) |
| `hyperframes-canvas-effects` | Deterministic live HTML5 `<canvas>` pixel effects (multi-pass blur, mosaic pixelation, emoji spring pop, solid covers) | [`skills/hyperframes-canvas-effects/SKILL.md`](./skills/hyperframes-canvas-effects/SKILL.md) |
| `heygen-voice-captions-mix` | Per-scene HeyGen TTS + word timestamps, synchronized captions, looped BGM, delayed SFX, and LUFS/dBTP mixing | [`skills/heygen-voice-captions-mix/SKILL.md`](./skills/heygen-voice-captions-mix/SKILL.md) |
| `hyperframes-qa-loop` | Pre-render lint/craft fixes, `snapshot --review` beat/seam visual inspection, and post-render MP4/audio verification | [`skills/hyperframes-qa-loop/SKILL.md`](./skills/hyperframes-qa-loop/SKILL.md) |
| `nextjs-app-seo` | Technical, canonical, OG cards, FAQ/JSON-LD schemas, crawlability, dynamic-page indexability, AI crawler access, analytics hygiene, LCP, rendered/live HTML verification, and post-deploy indexing for Next.js App Router sites | [`skills/nextjs-app-seo/SKILL.md`](./skills/nextjs-app-seo/SKILL.md) |

## Installation

Copy any skill folder into your workspace `.agents/skills/` or global `~/.gemini/config/skills/` directory, or install directly with `npx skills add`:

```bash
npx skills add <owner>/only-skills-you-need
```

## Prerequisites for Video Skills

- **Node.js** `>= 22.19`
- **FFmpeg & FFprobe** (`brew install ffmpeg` on macOS)
- **HyperFrames CLI** (`npx hyperframes` — plus free OAuth login via `npx hyperframes auth login --device` for HeyGen Voice Turbo and catalog BGM)
