---
name: blender-to-webgl-assets
description: >-
  Authors low-poly 3D assets with headless Blender scripts and ships them to a
  three.js / WebGL app as plain JSON geometry (no glTF loader at runtime). Use
  when replacing procedural box-and-cylinder meshes (towers, vehicles, trees,
  crowns, vehicles, props) with nicer models while keeping the app's data-driven
  parts procedural.
---

# Blender -> JSON -> three.js assets

## 1. Pipeline

- One script per asset family: `blender --background --python tools/blender/build_<family>.py`. Shared helpers (box/cylinder builders, colour conversion, export) live in `common.py`.
- Each script writes: `game/assets/<family>Models.json` (what the engine loads synchronously), a `.glb` with all parts side by side (for any glTF viewer) and PNG previews in `tools/blender/out/`.
- A tiny typed loader (`<family>Models.ts`) builds `THREE.BufferGeometry` from `positions`, `normals`, `colors`. Importing the JSON avoids async loading and a loader dependency.

## 2. Split every model into three meshes

| Mesh | Colours | Engine treatment |
| --- | --- | --- |
| `body` | fixed vertex colours | normal lit material |
| `accent` | white vertex colours | tinted per instance (for example a per-user colour) |
| `glow` | emissive | unlit material so it stays bright at night |

## 3. Keep data-driven parts procedural

- If a dimension depends on data (a tower's height from a count), keep that part procedural and author only fixed-shape parts in Blender: crowns, antennas, entrances, fins, props.
- Model in a unit footprint (x, y in -0.5..0.5) and stretch it in the engine, or use absolute engine units with the origin at the base. Say which in the script docstring.
- Use tiers (3 to 5 variants by rank or size) instead of one model: it reads as variety at low cost.

## 4. Coordinate and winding rules

- Blender is Z-up with the front at -Y; three.js is Y-up with the front at +Z. The axis conversion is a pure rotation.
- **Critical lesson:** do not swap triangle winding in the export. Swapping it draws back faces with reversed lighting. Keep the winding and force outward normals (`bmesh.ops.recalc_face_normals`).
- Convert hex colours from sRGB to linear before writing vertex colours.

## 5. Verify

1. Render Blender previews (front and side) for every model and look at them.
2. Typecheck and run the tests.
3. Screenshot in the engine, in day and night. Objects far from the camera may be a few pixels wide: take a close-up before claiming it looks right, and say what was not checked.
