# SPEC.md Template (Numeric Director's Brief)

Replace every qualitative adjective with concrete numbers before writing scenes:

```text
GOAL:    One-sentence viewer feeling/action at the end + memorable domain/CTA.
OUTPUT:  HyperFrames, 1920 x 1080 (or 1080 x 1920), 30 fps
TIME:    68.0 s x 30 fps = 2040 frames; 110 BPM
LOOK:    ground: #060916 radial to #0C132B, 3% noise grain, 6% vignette;
         surface: #0F172A, 2px border rgba(148,163,184,0.25);
         ink: #F8FAFC (primary), #94A3B8 (muted);
         accents: #7C3AED (brand primary), #3B82F6 (tech/detection);
         display face: Inter 900/800, 48-76px, tracking -0.03em;
         mono badges: JetBrains Mono 600/700, 28px+ (never below 28px);
         medium: Three.js 3D WebGL + layered SVG/HTML5 Canvas illustrations.
SAFE:    16:9 80% title-safe x: 192..1728, y: 108..972; captions y: 890..985.
         (9:16 80% safe band x: 120..888 upper, x: 120..780 below y=840, y: 288..1248.)
OBJECTS: List every recognizable illustrated scene, UI shell, 3D mesh, and badge.
MOTION:  enter: power4.out (0.3-0.45s) + blur(8px)->0px;
         camera: power2.inOut (0.6-1.5s);
         springs: back.out(1.4-1.7) on position/scale only;
         exit: power3.in (0.24-0.3s) leaving 0.15-0.2 opacity at seam to avoid blank flashes.
SHOTS:   S01..S08 exact second windows, hero move, sound cue, and handoff.
BANNED:  Off-center tiny boxes; unused half-canvas voids; generic glowing orbs;
         drifting titles; text below 28px; tl.set(..., 0) initial hides; website captures.
QA:      Zero errors/warnings in check --json; inspect beat/seam/phone sheets + decoded MP4 grid.
```
