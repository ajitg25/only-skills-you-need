---
name: hyperframes-threejs-3d
description: >-
  Builds deterministic Three.js WebGL 3D animations, extruded brand marks,
  camera moves, and 3D-to-wordmark lockups inside HyperFrames sub-compositions.
  Use when creating a 3D logo reveal, 3D product stage, or WebGL scene that must
  render identically frame-by-frame and during Studio scrubbing.
---

# Deterministic Three.js 3D in HyperFrames

HyperFrames renders by seeking a paused GSAP timeline out of order across multiple Chrome workers. Three.js scenes must be 100% deterministic pure functions of timeline time `t` with synchronous script availability.

## 1. Vendor Three.js UMD Locally (Avoid Async Module Races)

Do not import Three.js asynchronously inside `<template>` sub-compositions; async builds can register `window.__timelines[id]` late (`gsap_timeline_registered_before_async_build`) or flake offline.

1. Install UMD Three.js once in the project:
   ```bash
   npm install three@0.147.0
   mkdir -p lib && cp node_modules/three/build/three.min.js lib/three.min.js
   ```
2. Load it once in root `index.html` `<head>` right after GSAP:
   ```html
   <script src="lib/three.min.js"></script>
   ```
   `window.THREE` is then synchronously available to every sub-composition.

## 2. Deterministic Seek & GSAP Wiring

Inside `compositions/s03-reveal.html` (`<template>`):

1. Write a pure `render3D(t)` function where every mesh position, rotation, scale, and light sweep is computed strictly from `t` (never `requestAnimationFrame`, `THREE.Clock`, `Date.now()`, or unseeded `Math.random()`).
2. Call `initThree()` and `render3D(0)` synchronously at setup so frame 0 is immediately rendered.
3. Drive `render3D` with a linear proxy tween on the scene's paused timeline:
   ```js
   const tl = gsap.timeline({ paused: true });
   const proxy = { t: 0 };
   tl.to(proxy, {
     t: DURATION,
     duration: DURATION,
     ease: "none",
     onUpdate: () => render3D(proxy.t),
   }, 0);
   window.__timelines = window.__timelines || {};
   window.__timelines["s03"] = tl;
   ```
   See [webgl-seek-contract.md](./references/webgl-seek-contract.md) for lighting, bevels, and easing helpers.

## 3. Framing 3D Objects Around Typography

- **Reserve clearance zones before tuning scale:** Extruded 3D squircles + orbiting torus rings project larger in perspective than flat CSS boxes.
  - In `1920×1080`, keep a horizontal brand lockup centered vertically (`prismGroup.position.y = 0.06`), glide `prismGroup.position.x` from `0 -> -2.25` at the reveal cue, and reveal the HTML wordmark cleanly to its right (`left: 870px`).
  - In `1080×1920`, pull camera back (`z >= 13.5`) and cap `prismGroup.scale <= 0.68` so upper taglines (`top: 290px`) and lower wordmarks (`top: 940px`) never collide with the outer 3D ring.
- **Never block layout audits:** Add `data-layout-ignore` on the full-bleed `<canvas>` element so HyperFrames layout checks only audit overlay typography.
