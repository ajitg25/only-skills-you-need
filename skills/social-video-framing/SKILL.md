---
name: social-video-framing
description: >-
  Chooses and lays out video dimensions, safe zones, typography floors, and
  element proportions for X (Twitter), LinkedIn, TikTok, Instagram Reels, and
  YouTube Shorts. Use when starting any HyperFrames video or fixing off-center,
  cramped, or disproportionate layouts on social timelines.
---

# Social Video Framing & Proportions

Prevents cramped boxes, off-center compositions, and platform UI collisions by matching canvas dimensions and visual weight to the target social platform.

## 1. Pick the Right Aspect Ratio

| Target Platform | Dimensions | Layout Strategy |
| --- | --- | --- |
| **X (Twitter), LinkedIn, YouTube, Hero Embeds** | `1920×1080` (16:9) | Full widescreen stage (`x: 160..1760`, `y: 80..860`). Use two-column asymmetric splits (`40% / 60%`) or wide hero frames. |
| **TikTok, Instagram Reels, YouTube Shorts** | `1080×1920` (9:16) | Stacked vertical hero inside `x: 120..888` upper (`y < 840`), narrowing to `x: 120..780` below `y = 840` (TikTok right rail) and `y: 288..1248`. |

**Critical lesson:** Never build a `1080×1920` video squeezed into the `x: 120..780` TikTok rail box when the primary destination is **X (Twitter)**. On X, that leaves a 300 px empty right strip and a 680 px bottom void, making the entire video look small and off-center. Prefer `1920×1080` widescreen for X unless the user explicitly requires vertical.

## 2. Proportion & Safe-Zone Numbers

- **Hero coverage:** The main focal subject (viewfinder, canvas workspace, 3D lockup, or browser diagram) must fill at least **50–75%** of the active stage area.
- **Typography floor:** Keep all readable text at **≥ 28 px** at 1080 short-side (`>= 2.6%` of the short side). Remember CSS `scale(...)` shrinks computed pixel size: a `28 px` label inside a card at `scale(0.82)` drops to `22.9 px` and triggers `text_below_floor` warnings.
- **Zoomed reticle tags:** Elements inside a container that GSAP zooms (`scale: 1.8–2.1`) double in rendered size. Size the unzoomed tag proportionally smaller (e.g., `16–17 px` font inside a `1.8×` zoomed container renders at `~30 px`), and mark decorative zoomed callouts `data-layout-ignore` only after visually confirming zero overlap.
- **Captions band:**
  - **16:9 Landscape (`1920×1080`):** Center at `top: 890–910px`, `width: 1520–1600px`, `font-size: 40–44px` (~90–110 px from bottom, inside 80% title-safe).
  - **9:16 Vertical (`1080×1920`):** Keep caption bottom `<= 1248px` (`>= 672px` from bottom) inside `x: 120..780`.

## 3. Visual Proportion Check

After running `npx hyperframes snapshot --review`:
1. Open `review-beats.jpg` and `review-phone.jpg` (360 px simulation).
2. Verify left/right margin symmetry and confirm no corner of the canvas looks abandoned or empty.
3. If a 9:16 frame looks shifted left due to TikTok's rail constraint, either center upper elements (`y < 840`) across `x: 120..888` or switch the project to `1920×1080` for X/desktop feeds.
