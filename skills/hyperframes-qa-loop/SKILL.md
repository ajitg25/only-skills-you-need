---
name: hyperframes-qa-loop
description: >-
  Runs the full HyperFrames pre-render check, visual seam/beat inspection, and
  post-render MP4 audit. Use after building or editing any HyperFrames video to
  eliminate lint, layout, overlap, reading-speed, seam-flash, and audio defects
  before delivering the final MP4.
---

# HyperFrames Pre-Render & Post-Render QA Loop

Catches deterministic seeking bugs, layout overlaps, unread text, blank scene cuts, and audio clipping before delivery.

## 1. Pre-Render Automated Check & Common Fixes

Run:
```bash
npx hyperframes check --json --timeout 60000
```

Apply these exact fixes for recurring check findings:

| Finding | Root Cause | Exact Fix |
| --- | --- | --- |
| `gsap_timeline_set_initial_hide` | `tl.set(el, { opacity: 0 }, 0)` at position 0 leaves frame 0 un-hidden | Set `opacity: 0;` in CSS for delayed elements and animate with `tl.fromTo(...)` |
| `content_overlap` (3D/stacked cards) | Decorative background cards overlap hero card text | Add `data-layout-ignore` to decorative background cards; keep primary card copy `>= 30px` |
| `text_below_floor` | `scale(<1)` shrinks `28px` text below `28px` rendered | Bump CSS font-size to `30–32px` or tag purely decorative background text `data-layout-ignore` |
| `line_unread` | Card subtitle holds shorter than `0.5s + 0.3s/word` | Shorten rapid-flipping card descriptions to `2–3` punchy words (`~1.1–1.4s` floor) |
| Seek-back stale DOM text | `tl.call(() => el.textContent = ...)` only runs forward | Replace with a linear `proxy = { t: 0 }` tween whose `onUpdate` computes text purely from `t` |

## 2. Visual Contact-Sheet Inspection

Run:
```bash
npx hyperframes snapshot --review --timeout 60000
```

Open and visually inspect:
1. **`review-beats.jpg`:** Check Frame 0 (must not be blank), scene focal balance, text vs. 3D/artwork clearance, and caption pill wrapping.
2. **`review-seam-*.jpg`:** Check `-0.2s` to `+0.2s` strips across every cut. Eliminate empty dark navy frames at seams by keeping incoming scenes alive at `t=0` (`opacity: 0.5–0.85 -> 1`) and fading outgoing scenes only down to `0.15–0.2` in the last `0.24s`.
3. **`review-phone.jpg`:** Confirm every readable headline, badge, and caption stays legible at `360px` phone width.

## 3. Preview, Delivery Render & MP4 Verification

1. Launch live preview before delivery render:
   ```bash
   npx hyperframes preview --background
   ```
2. Render final MP4:
   ```bash
   npx hyperframes render --quality delivery -o out.mp4
   ```
3. Verify the actual encoded MP4 streams and decoded frames:
   ```bash
   ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate -of json out.mp4
   npx hyperframes audio out.mp4 --json
   ffmpeg -y -i out.mp4 -vf "select='isnan(prev_selected_t)+gte(t-prev_selected_t\,6.0)',scale=480:-1,tile=4x3" -frames:v 1 mp4-decoded-grid.jpg
   ```
   Open `mp4-decoded-grid.jpg` and inspect the actual rendered video frames before handing off to the user.

## 4. Lint rules that bite (found while building)

- **A `<video>` nested in a wrapper that also has `data-start`** is an error: time the `<video>` (class `clip`, own `data-start`/`data-duration`) and leave the zoom/pan wrapper untimed.
- **`autoAlpha` on a `.clip`** is an error. Fade clip elements with `opacity`, or fade an inner child.
- Text under **28 px** warns (including code-editor titles and "Illustrative" tags); the last line of the film must stay on screen about **2 s** or more, so extend the root `data-duration` past the voice end.
- Snapshot specific moments with `snapshot --at 2 --at 9.5 ...` and tile them into one contact sheet (PIL or ffmpeg `tile`) to review a whole film in one image.
- The render output flag is `--output <file>` in the CLI wrapper; check `ffprobe` duration and `ebur128` loudness afterwards.
