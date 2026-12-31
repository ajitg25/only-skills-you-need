# Only Skills You Need

Reusable AI agent skills distilled from real production sessions — focused on faceless animated explainer videos, deterministic HyperFrames 3D/Canvas motion graphics, voiceover/caption audio pipelines, social video framing, pre/post-render quality assurance, Next.js App Router technical SEO, and anti-slop web UI guardrails.

## Skills Included

| Skill | Purpose | Path |
| --- | --- | --- |
| `video-env-setup` | One-stop setup & diagnostics for HyperFrames, HeyGen auth, FFmpeg, FFprobe, Chrome, and optional offline tools | [`skills/video-env-setup/SKILL.md`](./skills/video-env-setup/SKILL.md) |
| `faceless-explainer` | End-to-end 45–75 s faceless animated explainer MP4 from scratch (no screen recordings) | [`skills/faceless-explainer/SKILL.md`](./skills/faceless-explainer/SKILL.md) |
| `social-video-framing` | Platform aspect ratio selection (16:9 for X/LinkedIn vs. 9:16 for Reels/TikTok/Shorts) and safe-zone proportion discipline | [`skills/social-video-framing/SKILL.md`](./skills/social-video-framing/SKILL.md) |
| `shorts-converter` | `/shorts-converter <video link>`: puts a finished video, unchanged, in a 9:16 Short with a title above and a link below; suggests options and asks once | [`skills/shorts-converter/SKILL.md`](./skills/shorts-converter/SKILL.md) |
| `feature-drop` | One command for a feature launch: a high-energy widescreen video, a separate 9:16 reel with a free local English voice and a "Comment WORD" ending, and the X, Instagram and Shorts text. Includes Remotion starters for both | [`skills/feature-drop/SKILL.md`](./skills/feature-drop/SKILL.md) |
| `video-producer` (agent) | Describe a video, get the X video, the reel for Instagram and Shorts, and the text for all three. Runs `feature-drop`: `claude --agent video-producer` inside a project | [`agents/video-producer.md`](./agents/video-producer.md) |
| `creator-reels` | Makes a vertical Instagram Reel or YouTube Short from scratch for your own product (personal and vlog reels later): cuts on the beat, big type, the real product on screen, sound and flash checks, plus the Instagram caption and the Shorts title and description. Includes a Remotion starter | [`skills/creator-reels/SKILL.md`](./skills/creator-reels/SKILL.md) |
| `launch-kit` | `/launch-kit` in a project: launch video (reuses a finished one, or offers three films: a 30-second story film, a 7-second quick hook, a 7-second brand world), its Shorts version and a content doc for X and YouTube Shorts, synced to a Google Drive folder per project | [`skills/launch-kit/SKILL.md`](./skills/launch-kit/SKILL.md) |
| `launch-producer` (agent) | Runs `launch-kit` on its own: `claude --agent launch-producer` inside a project | [`agents/launch-producer.md`](./agents/launch-producer.md) |
| `viral-hook-launch` | One website link to a 7-second, 1920x1080 launch video in the pinned-logo format: reads the name, logo, colour, fonts and screenshots from the site, renders 30 fast cuts with Remotion. Vendored from [`atharvamhaske/viral-hook-launch`](https://github.com/atharvamhaske/viral-hook-launch) (MIT) | [`skills/viral-hook-launch/SKILL.md`](./skills/viral-hook-launch/SKILL.md) |
| `launch-video` | 7-second pinned-logo film that is different every time: asks about the brand once, draws scenes from its world, a tick on every cut, wide, square or vertical. Vendored from [`SiddDevZ/launch-video-skill`](https://github.com/SiddDevZ/launch-video-skill) (MIT) | [`skills/launch-video/SKILL.md`](./skills/launch-video/SKILL.md) |
| `x-paid-promo-finder` | Read-only check of paid creator-deal platforms (Pixero, Directly, Naano, etc.) for open X promo deals, deadlines, and applied/picked status | [`skills/x-paid-promo-finder/SKILL.md`](./skills/x-paid-promo-finder/SKILL.md) |
| `x-creator-paid-deals-guide` | Sellable, general version of the promo finder: which of 18 creator platforms to join, how to enroll, rates, tracker and a read-only deal check for any X handle | [`skills/x-creator-paid-deals-guide/SKILL.md`](./skills/x-creator-paid-deals-guide/SKILL.md) |
| `faceless-reel-script-studio` | Sellable, general version of the Reel text skills: topics, script, review, mute check and post copy for any niche or language | [`skills/faceless-reel-script-studio/SKILL.md`](./skills/faceless-reel-script-studio/SKILL.md) |
| `hyperframes-threejs-3d` | Deterministic Three.js WebGL scenes and 3D logo lockups inside HyperFrames sub-compositions | [`skills/hyperframes-threejs-3d/SKILL.md`](./skills/hyperframes-threejs-3d/SKILL.md) |
| `hyperframes-canvas-effects` | Deterministic live HTML5 `<canvas>` pixel effects (multi-pass blur, mosaic pixelation, emoji spring pop, solid covers) | [`skills/hyperframes-canvas-effects/SKILL.md`](./skills/hyperframes-canvas-effects/SKILL.md) |
| `heygen-voice-captions-mix` | Per-scene HeyGen TTS + word timestamps, synchronized captions, looped BGM, delayed SFX, and LUFS/dBTP mixing | [`skills/heygen-voice-captions-mix/SKILL.md`](./skills/heygen-voice-captions-mix/SKILL.md) |
| `hyperframes-qa-loop` | Pre-render lint/craft fixes, `snapshot --review` beat/seam visual inspection, and post-render MP4/audio verification | [`skills/hyperframes-qa-loop/SKILL.md`](./skills/hyperframes-qa-loop/SKILL.md) |
| `nextjs-app-seo` | Technical, canonical, OG cards, FAQ/JSON-LD schemas, crawlability, dynamic-page indexability, AI crawler access, analytics hygiene, LCP, rendered/live HTML verification, and post-deploy indexing for Next.js App Router sites | [`skills/nextjs-app-seo/SKILL.md`](./skills/nextjs-app-seo/SKILL.md) |
| `ahref-fixes` | Pre-flight SEO audit and Ahrefs Site Audit remediation workflow (Cloudflare Pages/Vercel redirects, title/description bounds, OG completeness, Schema.org `WebApplication`/`Organization`, SSR list caching, Ahrefs scope/exclude regex, and live verification), a script that audits every page of a static build, checks that pages are really indexed and keep their addresses, and which AI search (GEO/AEO) tips hold up | [`skills/ahref-fixes/SKILL.md`](./skills/ahref-fixes/SKILL.md) |
| `anti-slop-web` | Visual, copy, layout, and interaction guardrails so websites and web apps look intentionally crafted instead of generic AI slop | [`skills/anti-slop-web/SKILL.md`](./skills/anti-slop-web/SKILL.md) |
| `web-app-demo-video` | Scripted, full-frame demo videos of a live web or WebGL app: Playwright page capture, ffmpeg cuts, OpenScreen titles and export | [`skills/web-app-demo-video/SKILL.md`](./skills/web-app-demo-video/SKILL.md) |
| `daily-video-series` | Recurring "Day N" video series: day counter, data diff, never-repeating scripts, one folder per day | [`skills/daily-video-series/SKILL.md`](./skills/daily-video-series/SKILL.md) |
| `supabase-mcp-read-only` | Read-only guardrail for the Supabase MCP (server flag plus deny rules) and how to prove it works | [`skills/supabase-mcp-read-only/SKILL.md`](./skills/supabase-mcp-read-only/SKILL.md) |
| `cloudflare-ddos-guard` | Protects a Cloudflare Pages or Workers site from bot floods and surprise bills without changing how it works: audits what runs server code, fixes `_routes.json`, proves nothing changed | [`skills/cloudflare-ddos-guard/SKILL.md`](./skills/cloudflare-ddos-guard/SKILL.md) |
| `creative-thinking` | Creative pass other skills can call before making anything: frame, clear the obvious ideas, generate through lenses, judge last. Includes a 7-day reset for burnt-out humans | [`skills/creative-thinking/SKILL.md`](./skills/creative-thinking/SKILL.md) |
| `human-article-writing` | Simple, human English for articles and posts: no heavy jargon, project story for Medium, generic learnings for LinkedIn | [`skills/human-article-writing/SKILL.md`](./skills/human-article-writing/SKILL.md) |
| `humanizer` | Rewrites AI-sounding English prose so it reads like the writer without changing meaning (26 patterns, voice matching, protection rules, edit checks). Vendored from [`blader/humanizer`](https://github.com/blader/humanizer) v5.0.2 (MIT) | [`skills/humanizer/SKILL.md`](./skills/humanizer/SKILL.md) |
| `blender-to-webgl-assets` | Headless Blender scripts that export low-poly models as JSON geometry for three.js: body/accent/glow split, axis and winding rules, procedural-vs-authored split | [`skills/blender-to-webgl-assets/SKILL.md`](./skills/blender-to-webgl-assets/SKILL.md) |
| `mascot-narrated-video` | Original 2D mascot narrator: lip sync from voice loudness, word-timed speech bubble, per-scene panels in HyperFrames | [`skills/mascot-narrated-video/SKILL.md`](./skills/mascot-narrated-video/SKILL.md) |
| `reel-pipeline` | Runs one Hinglish psychology Reel end to end: reel-topics → (approve) → reel-script → (approve) → storybook-reel-video | [`skills/reel-pipeline/SKILL.md`](./skills/reel-pipeline/SKILL.md) |
| `reel-topics` | Step 1: 5-topic shortlist (title, hook, concept + source, takeaway, visual beats) from a concept bank and the topics log, then stop | [`skills/reel-topics/SKILL.md`](./skills/reel-topics/SKILL.md) |
| `reel-script` | Step 2: verified 12–16 line script, Devanagari voice + word-matched Roman captions, visual beats, sources, post caption, script.json | [`skills/reel-script/SKILL.md`](./skills/reel-script/SKILL.md) |
| `reel-script-review` | Step 2b: a tough script editor that checks hook, pull, truth of every claim and payoff, rewrites weak lines and scores the script before approval | [`skills/reel-script-review/SKILL.md`](./skills/reel-script-review/SKILL.md) |
| `storybook-reel-video` | Step 3: script.json → 2.5D storybook Reel (Blender stickman kit): ElevenLabs voice with exact word timing, scene template, stills review, 8-sample render, word-timed SFX/music mix, checks | [`skills/storybook-reel-video/SKILL.md`](./skills/storybook-reel-video/SKILL.md) |
| `toy3d-reel-video` | Step 3, Toy 3D style: soft-3D characters and a talking brain in two-voice Hinglish dialogue, rendered with plain Blender + EEVEE | [`skills/toy3d-reel-video/SKILL.md`](./skills/toy3d-reel-video/SKILL.md) |
| `reel-post-copy` | Step 4: Instagram caption + YouTube Shorts title/description in a fixed, human-sounding Hinglish format (instagram.md, youtube.md) | [`skills/reel-post-copy/SKILL.md`](./skills/reel-post-copy/SKILL.md) |
| `reel-producer` (agent) | One trigger for the whole Reel pipeline: topics → script → video → post copy, every approval as a multiple-choice question. Run `claude --agent reel-producer` | [`agents/reel-producer.md`](./agents/reel-producer.md) |
| `github-actions-daily-snapshot` | Daily cron workflow (UTC conversion) writing a data JSON and a headless WebGL screenshot, commit vs PR, permissions pitfalls | [`skills/github-actions-daily-snapshot/SKILL.md`](./skills/github-actions-daily-snapshot/SKILL.md) |

## Use all skills globally (this machine)

```bash
./scripts/link-skills.sh   # symlinks every skills/* folder into ~/.claude/skills; re-run after adding a skill
```

## Installation

Copy any skill folder into your workspace `.agents/skills/` or global `~/.gemini/config/skills/` directory, or install directly with `npx skills add`:

```bash
npx skills add <owner>/only-skills-you-need
```

## Prerequisites for Video Skills

- **Node.js** `>= 22.19`
- **FFmpeg & FFprobe** (`brew install ffmpeg` on macOS)
- **HyperFrames CLI** (`npx hyperframes` — plus free OAuth login via `npx hyperframes auth login --device` for HeyGen Voice Turbo and catalog BGM)
