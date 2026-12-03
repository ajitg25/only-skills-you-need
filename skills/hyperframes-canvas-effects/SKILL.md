---
name: hyperframes-canvas-effects
description: >-
  Implements deterministic, pixel-accurate HTML5 Canvas visual demonstrations
  inside HyperFrames scenes (multi-pass optical blur, nearest-neighbor mosaic
  pixelation, spring-animated emoji covers, and solid colour masks). Use when
  demonstrating image-editing, privacy masking, or pixel filters from scratch
  without CSS filter workarounds or external footage.
---

# Deterministic HTML5 Canvas Visual Effects

Demonstrates authentic image-processing effects inside an HTML5 `<canvas>` driven strictly by timeline time `t` — guaranteeing identical output across Studio scrubbing and multi-worker MP4 rendering.

## 1. Two-Offscreen-Canvas Architecture

Draw the base illustration or scene **once** at initialization onto an offscreen canvas (`baseCanvas`), then reuse a second offscreen scratch canvas (`workCanvas`) inside `renderFrame(t)`:

1. **`baseCanvas` (`W × H`):** Holds the crisp vector-drawn scene/portrait (gradients, bokeh globes, hair, facial features, clothing) computed once on load.
2. **`workCanvas` (`W × H`):** Scratch buffer for downsampling/upsampling face or object patches `(FX, FY, FW, FH)` without allocating canvases per frame.
3. **Display `<canvas>`:** Cleared and redrawn deterministically inside `renderFrame(t)` driven by a linear GSAP proxy tween (`tl.to(proxy, { t: DURATION, ease: "none", onUpdate: () => renderFrame(proxy.t) }, 0)`), plus `renderFrame(0)` at init.

## 2. Four Pixel-Accurate Masking Effects

Clip the main context `ctx.save(); ctx.beginPath(); ctx.roundRect(FX, FY, FW, FH, radius); ctx.clip();` before rendering each mode:

1. **Smooth Gaussian-Style Optical Blur** *(no CSS `filter` needed, works uniformly in software & GPU Chrome)*:
   - Compute `strength = clamp01((t - start) / rampDur)` -> downsample factor `1..24`.
   - With `imageSmoothingEnabled = true` and `imageSmoothingQuality = "high"`, draw the patch `(FX, FY, FW, FH)` onto `workCanvas` at `(FW / factor, FH / factor)`, then draw back up to `(FX, FY, FW, FH)` on `ctx`.
2. **Crisp Mosaic Pixelation:**
   - Set `wctx.imageSmoothingEnabled = false` and `ctx.imageSmoothingEnabled = false`.
   - Downsample to `Math.floor(FW / blockSize)` × `Math.floor(FH / blockSize)` (`blockSize ~ 20–30 px`), then draw back up crisp with zero interpolation.
3. **Playful Emoji Masking (With Closed-Form Spring Pop):**
   - Compute spring/cubic overshoot scale purely from `t`: `s = 0.72 + 0.28 * (1 - Math.pow(1 - p, 3))`.
   - Translate to `(FX + FW / 2, FY + FH / 2)`, scale, and render centered large emoji (`256px sans-serif`) toggling variants cleanly at a threshold `t`.
4. **Clean Solid Colour Cover + Live Swatches:**
   - Fill clipped patch with brand palette hexes (`#7C3AED` -> `#3B82F6` -> `#0F172A`) stepped deterministically by `t`, draw an inner `rgba(255,255,255,0.28)` bevel stroke, and render active swatch indicators below the patch.

## 3. Contract Rules

- Reset `ctx.restore()` after `ctx.clip()` so the outer bounding-box stroke and swatch dots draw cleanly outside the clip.
- Sync mode switch thresholds (`if (t >= 7.25) ... else if (t >= 5.6) ...`) directly to the voiceover's `.words.json` cue timestamps.
- Add `click-soft` / `pop` / `click` SFX `1` frame (`+0.03 s`) after each visual mode switch.
