# Three.js WebGL Seek & Lighting Patterns

## Lighting Rig (From `types/3d.md` + Tested Startup Brand Look)

1. **Warm key light** from upper-left (`0xfff1e6`, intensity `1.55`), sweeping across bevels over the reveal (`keyLight.position.x = -4.0 + 7.5 * clamp01((t - 2.5) / 2.2)`).
2. **Cool rim light** from behind-right (`0x3b82f6`, intensity `2.1`) to separate dark navy/indigo geometry from the `#060916` ground.
3. **Core accent point light** (`0x7c3aed`, intensity `3.2`, distance `8`) to illuminate inner cutouts (e.g., masquerade mask or logo icon).
4. Keep material `roughness >= 0.35` and `metalness <= 0.45` to prevent blown-out white specular streaks under software WebGL rasterizers.

## Custom Brand Geometry Helpers

- **Squircle (`THREE.ExtrudeGeometry`):** Build a `THREE.Shape()` with four `quadraticCurveTo` corners (`bevelEnabled: true, bevelSegments: 5, bevelSize: 0.08`), then call `.center()`.
- **Cutout Mask / Icon:** Push eye/aperture cutouts as `THREE.Path()` objects into `shape.holes` before extruding.
- **4 Corner Brackets:** Build one L-shaped `THREE.Shape()`, extrude once, instantiate 4 meshes rotated `0, ±π/2, π`, and animate their radial `spread` (`1.65 -> 1.0`) to snap onto the squircle at impact.

## Render Performance Note

HyperFrames disables `drawElementImage` fast capture when any scene uses CSS `preserve-3d`/`perspective` or WebGL, falling back cleanly to 4-worker screenshot capture (`~35–42 s` for 2,040 frames at `1920×1080` on Apple Silicon). Keep pixel ratio locked (`renderer.setPixelRatio(1)`) and canvas sized directly to `1920×1080` (`false` updateStyle).
