---
name: web-app-demo-video
description: >-
  Records a demo video of a live web app (including 3D or WebGL scenes) without
  anyone driving the mouse: scripted Playwright capture of the page itself at
  1920x1080, ffmpeg assembly with page-load gaps cut, then titles, full-bleed
  look and export in OpenScreen. Use when a video of a running site or app is
  needed, especially a repeating one, and the result must fill the whole frame.
---

# Web App Demo Video (scripted, full frame)

## 1. Record the page, not the desktop

- **Critical lesson:** a display recording captures the Dock, menu bar, other windows and the terminal, and Chromium's `--kiosk` flag does **not** give true full screen on macOS. Record the page itself instead.
- Playwright, headed (WebGL needs the real GPU), with the page recorded at the output size:
  ```js
  const browser = await chromium.launch({ headless: false, args: ["--window-position=3000,0", "--ignore-gpu-blocklist", "--hide-scrollbars"] });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1,
    recordVideo: { dir: "video", size: { width: 1920, height: 1080 } } });
  ```
  Close the context before reading `page.video().path()`. This frees the user's screen, but the cursor is not recorded (the pointer is synthetic): hide it in the editor.
- Setup once: `npm i playwright && npx playwright install chromium`. macOS has no `timeout` command.

## 2. Drive it like a camera operator

- Move with `page.mouse.move(x, y, { steps })`, drag in 60 to 80 small steps with short sleeps, and ease: abrupt jumps look like a bug.
- Log marks while driving: `{ t, name }` per shot, plus `skips` = `[start, end]` for every `goto`/`networkidle` wait. These drive the cut list.
- Page loads cost 5 to 10 s each; never leave them in the final cut.
- **3D orbit controls (three.js OrbitControls):** wheel zoom is exponential in the wheel delta, `scale = 0.95^(zoomSpeed * |deltaY| * 0.01)`, per event. Small totals barely move it, large totals saturate at the max distance. Tune it with a one-off screenshot script (a few candidate totals, one screenshot each), never by re-recording the whole take. Record the chosen number and the ones that were too small or too big.
- A tall subject can be framed too tight by the app's own focus camera: apply a gentle zoom-out only for the subjects that need it.

## 3. Assemble with ffmpeg

- Cut each segment with `trim` + `setpts=(PTS-STARTPTS)/speed`, `fps=30`, `scale=1920:1080`, then `concat`. Speed up long camera moves about 1.6 to 1.8x, keep fly-ins and data screens at 1x.
- Delay the voiceover (`adelay`) and pad it (`apad`); cap output with `-t`.
- Some ffmpeg builds have no `drawtext` (check `ffmpeg -filters | grep drawtext`): put text in the editor instead.

## 4. Titles and export in OpenScreen

- `createProject` from the assembled mp4.
- **Full bleed look:** `frame: none, padding: 0, borderRadius: 0, shadowIntensity: 0, backgroundBlur: 0, wallpaper: #000000, aspectRatio: 16:9, cursor.show: false`. The defaults show a rounded window floating on a wallpaper.
- Title card 0.3 to 3.8 s (size 80, bold, pop), then a small badge. Place the badge clear of the site's own header and corner controls.
- Export 1080p, 30 fps, then check with a contact sheet and with full-size frames at the moments that matter (tops of tall objects, readable text). Say that the video was checked from frames, not watched.

## 5. Featuring a moving object (flyer, vehicle, banner)

- Do not orbit while hunting for it: it hides behind objects and is tiny. A scene often replays the same route from page load, so record a **still clip right after load** (no drag) and check the path with a 1 fps contact sheet.
- Park the mouse in empty sky (`page.mouse.move(x, y)` over no object). A pointer over a tower or card triggers the app's hover tooltip in the recording.
- Colour-detection of the object is unreliable in a busy scene (yellow windows match a yellow banner). Read positions by eye from the contact sheet and keyframe the camera by hand.
- Zoom in the editor with a CSS camera: wrapper `transform-origin: 0 0`, `scale S`, `x = -vx*S`. Clamp the view so no black edge shows: `0 <= vx <= W - W/S` (and the same for y). Both scale and x are interpolated linearly, so check the middle frame, not only the ends.
- A clip can be used twice (opening and outro) with different `data-media-start` values and a different push-in.
- Chained shell commands stop at the first failure: on macOS `sed -i ''` needs the empty string, and a failed early step can delete the capture folder. Run record, trim and render as separate steps.
