# stickman-advanced kit cheat sheet (storybook look)

Kit: `~/Documents/Github/insta-video/stickman-advanced/kit/studio.py` (6.5k lines; read only what this sheet lacks).
`scene.py` starts `from studio import *`. Every time comes from words: `W(line, "word")` (helper in the template).

## Look block (top of every scene; copied in the template)
`use_painted(True)`, `OPTS["toon"]=True`, `use_v3_look(patch=0.1)`, `ink_comp()`, `OPTS["paint_drawn"]=0.5`, `OPTS["win_dress"]=2`,
`OPTS["head_warm"]=True`, `OPTS["art_blob"]=0.6`, `use_art(round=2)` (painted sheets + drawn cut-outs). Outdoors add
`haze(0.3, start=14, depth=130, falloff="LINEAR"); haze_reach(400)`, `OPTS["house_extras"]=True`, `OPTS["paint_cobble"]="stones"`.

## Coordinates
Sets 1000 m apart: `V(0,0,0)`, `V(1000,0,0)`, `V(0,1000,0)`, ... Rooms: back wall at +y, camera on -y (yaw 0 = camera south looking north).
Floor top outdoors Z=0.06. Character `at` = feet.

## Characters (`story/cast.json` → `chars.py` + `chars_art2.py`)
cast.json `{"chars": {name: {"outfit", "trim", "hat", "hair", "hair_color", "extras", "facial", "glasses", "height"}}, "crowd": {"count", "seed"}}`
- hat: none flat_cap bowler top_hat shako crown hard_hat police_cap chef beret helmet tricorn straw_hat headscarf
- hair: none short side_part spiky curly bun long ponytail · facial: none mustache beard stubble · extras: buttons belt cross_straps vest tie bowtie apron lab_coat sash collar badge epaulettes dress stripes
- `p = char("name", at, face=1, scale=1.0, expr="neutral")` · same cast member twice = call char() twice (use show/hide windows)
- verbs: `walk(t0,t1,to)`, `move(t0,t1,to)`, `bounce(t0,t1,amp,hz)`, `turn(t,face)`, `expr(t,name)`, `say(t0,t1)` (mouth flaps), `gesture(t0,t1,kind)`, `gag(t0,t1,kind)`, `hide(t)`, `show(t)`, `tilt(t0,t1,deg)` (leans, not "lying down")
- expr: neutral happy grin smug angry shocked worried sad laugh sleep determined whistle dizzy
- gesture: point raise wave shrug hips hold scratch fist facepalm reach salute cover
- gag: steam sweat question exclaim zzz stars sparkle heart notes cross
- held prop: the template's `attach(objs, char, local_offset)`

## Props and builders
Primitives `box(size, at, mat)`, `cyl`, `ball(r, at, mat, squash=)`, `plane`, `prism(profile, depth, at)`, `tube(points, r)`, `group(objs, name, at=)`,
`MeshBuilder` for many parts. Materials `M("#hex", kind)` kind: paint brick stone cobble tiles planks wood grass dirt fabric metal gold water glow(`emit=`).
Room builders: `plaster(a, b, h, color, holes=[(s0, z0, s1, z1, True)])`, `panelling`, `moulding(a, b, z, "chair"|"crown")`, `tile_floor`, `rug`,
`window(at, w, h)`, `door`, `drapes`, `bookcase`, `desk_set`, `papers`, `light("AREA"|"POINT", at, energy, color, radius, reach, rot)`,
`kit_model("pottedPlant", at, height=)` (Kenney cache). Outdoors: `house_row(start, n, seed, floors)`, `tree`, `lamp_post`, `bench`,
`art_scatter([...pigeons], center, size, n)`, `art_backdrop("far_town", O, yaw=90, dist=140, width=210)`, `toon_clouds(O, ...)`.
Art pack cut-outs `art_card(name, at, h=, billboard=True)`: armchair bookcase portrait_frame newspaper_stack grandfather_clock cashbox_shut
notice_board coat_hanger boots_pair cat dog_b flower_pot tower_clock desk chandelier sconce fireplace window_a window_b door_arch
pigeon_stand pigeon_peck pigeon_walk tuft_a far_town far_trees far_fair ... (full list: `ls kit/art_v3b`). The pack is 1900s Europe:
modern props (phone, laptop, notebook, mug, bed) are built from primitives in the template.
Animation: `key_move(ob, t0, t1, to=, rot=, scale=)`, `pop_in(ob, t, dur)`, `show_at(ob, t_on, t_off)`, `wobble(ob, t0, t1, axis, amp, hz, what="location"|"rotation_euler")`.
Light over time: template `energy(light_ob, [(t, watts), ...])`.

## Camera: `Cam(t0, t1, at, yaw, size, height, look, into, dist, pitch, screen, name)` + beats
size: macro cu mcu medium full wide set · height: low chest eye high top · into: "dissolve" (default), "calm", "cut"
beats chain: `.push(a)` `.pull(a)` `.arc(deg)` `.orbit(deg)` `.crane(deg, rise=)` `.hook(a)` `.shake(t)` `.follow(char)` `.move(...)`
Shots must cover 0 → T.dur with no gaps; each shot's t1 = next shot's t0, both on words.
Looks: story_day story_morning story_late story_gold story_night story_room; template adds `room_night`, `office_day`.

## Framing lessons (each cost a re-render in episode 001)
| problem | fix |
|---|---|
| close-up shows mostly floor | `height="eye"`, `pitch=-12`, aim at the object's height, or `height="top"` straight down on a desk |
| hook frame crops the head | hook shot `size="medium"` not `mcu` |
| coworkers cut at frame edge | bring them within ±1.1 m of the hero, 0.3 m toward camera |
| thought-cloud icons hidden | icon card at `y - 0.34` (in front of the cloud), clouds use glow material `emit≈0.85` |
| `portrait()` draws a 1900s officer | use a framed picture from primitives (template) |
| "worried" and "sad" both read angry (angled brows) | nervous/anxious beats: `shocked` (wide eyes); calm worry: `neutral` + sweat gag |
| phone screen white blob | dark blue screen + coloured notification bars, warm desk colour |
| two framings of the same person | hard cut or change angle > 30°, never a dissolve |
| captions sit ~70% down | keep faces above the lower third (`screen=(0.5, 0.42)`) |
| same person in two places in one room | two char() instances, `vis()` / show / hide windows |
| translucent light cone (`alpha` glow) washes out close-ups | the camera sits inside it: show the cone only in wide shots (hide_render keys), keep the SPOT lamp ~260 W |
| a prop attached to a character stays visible when that character is hidden (phone floats on the swapped-in twin) | key the attached group itself: `prop_windows(group, [(t_on, t_off), ...])` (hide_render keys on it and its children; ep 003 scene) |
| a look change mid-scene (messy hair, new outfit) | second cast entry (e.g. `meera_messy` with `hair: spiky`), swap with hide/show on the word |
| office camera behind the floor edge | rooms have no front wall/floor past y≈-3.5: keep `dist` ≤ 4.6 and height `chest` for wides |

## Reusable pieces from episode 002 (`episodes/002-spotlight-effect/story/scene.py`)
`spotlight(at, r, h, watts)` stage spotlight (cone + ring + SPOT lamp, returns group, lamp, cone; `key_move` the group to follow a walk) ·
`desk(at, laptop=True)` office desk with laptop, mug, papers · `phone_in_hand(char)` glowing phone · red "imagined" state = an AREA
red light keyed on + `LOOKS["office_imag"]` for that shot + coworkers `turn` + `shocked` + `exclaim` gag · classroom set (CL) with
chalkboard, school desks and seated crowd.

## Reusable pieces from episode 003 (`episodes/003-procrastination-mood/story/scene.py`)
`prop_windows(ob, wins)` multi-window hide/show for props and attached groups · `windows(char, wins)` same for characters ·
`storm(at)` dark thought-cloud with a lightning bolt (bad feeling; `key_move(..., scale=0.02)` to shrink it away) ·
`face_card(at, mood)` pinned note with a drawn smile/frown for notice-board diagrams · `text3d` sign on a glow paper
(`emit≈0.9`, else night scenes turn it grey) + two red bars as a "crossed out" pop · "future self" = second cast entry with
spiky hair + stubble, `sleep` expr + `zzz`.

## Reusable pieces from episode 004 (`episodes/004-bystander-effect/story/scene.py`)
Outdoor street (art-pack look): cobble `box` plaza + grass ground, `house_row(ST + V(-17, 7.5, 0), n=7)` behind, `art_backdrop("far_town")`,
`toon_clouds`, `lamp_post`/`tree`/`bench`, art cards `crate_apples` `hand_cart` `barrel`; look `story_day`; feet at Z=0.06 ·
crowd ring: `crowd_NN` on an arc behind the subject (15°–165°, r≈2), facing in · `wedge()` glowing pizza slices (prism, vertical,
faces camera) that split and fly over heads · listening booths: partitions + desk + intercom with sound-wave arcs (`tube`) ·
`stick_fig()` drawn figures for notice-board diagrams. `tilt()` on a fallen character barely reads: sell it with `dizzy` + `stars`.
Students must stand in front of desks (camera side) or a walk-out clips through the desk.

## Reusable pieces from episode 005 (`episodes/005-doorway-effect/story/scene.py`)
Two rooms one behind the other: a doorway hole in the bedroom back wall (`plaster(..., holes=[(s0, 0, s1, 2.25, True)])`, s = metres
from the wall's first point) with a second room behind it, so a camera in the front room sees through the door; split
`panelling` around the hole · kitchen: fridge whose door is a `group` pivoted at the hinge (`key_move(rot=(0,0,-105))`) + an AREA
light keyed on (keep ≤ 70 W or it blows out) · `cloud(at, inside=[...])` icon-less thought cloud with your own primitives in front ·
floating storybook: two pages + a page `group` pivoted at the spine flipped with `key_move(rot=(0,0,180))` · camera yaw ~168 to look
back at a doorway from inside the far room. Kitchen/bedroom framing traps: `yaw` that swings the camera toward a near side wall
renders black (camera inside the wall), and template props (armchair art card) can sit in a new walk path; check walk shots.

## Reusable pieces from episode 006 (`episodes/006-pratfall-effect/story/scene.py`)
`mug(at, color)` returns a group pivoted at the mug's bottom edge: `key_move(g, t0, t1, rot=(0, -100, 0))` tips it over ·
`puddle(at, r)` coffee spill group created at scale 0.01 that grows with `key_move(scale=(1, 1, 1))` (and wipes away by
scaling back) · `stain(char)` coffee stain attached to a character: **window it with `prop_windows` on the same cut times
as that character**, or it floats in other shots (it showed up on the quiz podium in stills round 1) · `meter(at, level,
color)` like-meter: returns `(fill_group, whole_group)`; scale the fill in z to rise/drop, window the whole group (windowing
only the fill leaves the frame visible) · quiz stage: riser box 0.3 m + podium 0.78 m, contestant `at` on top of the riser;
a chest stain at local z 1.02 sits just above the podium top · `tick()` / `cross()` glowing marks for scoreboards and
notice-board sheets. Framing: a subject standing at x ≈ -1.5 in the office needs the wide-shot target at x ≈ -0.6 or it is
cut at the left edge; `size="cu"` with `height="eye"` cropped the head top and its gag, so `mcu` + `screen=(0.5, 0.48)` is safer.

## Held objects (phone, cookie, cup): SUPERSEDED, see 'Held objects, hard rule' below (user feedback, episode 007/008; hold_in_hand only stops floating, it does not grip)
`attach(objs, char, local)` pins an object to the body root, so it floats beside the chest while the arm does something else. Do NOT use it for anything a person holds.
Use the kit's `hold_in_hand(char, objs, side="r", at=(0, 0.002, -0.015), spin=-14)` (studio.py): the group is parented to that arm's tip and counter-rotated, so it follows the arm and the fist closes over its lower third. Then `char.hold(t0, t1, "r", -40)` bends that arm across the chest for the window (it ignores gestures meanwhile, so use the other arm for pointing), and `prop_windows(group, [(t0, t1)])` shows it only then.
Build the object around the origin, a little larger than real (phone 0.09 x 0.17), tilt it 10-15 degrees with `spin`. Check a close still at the start, the middle and the end of every holding window: the fist must overlap the object and no daylight between hand and object. Phone glow: a POINT light near it, energy 14-38.

## Held objects, hard rule (episode 016 review): hold_in_hand does NOT grip. Use the approved cutout.
`hold_in_hand` + `char.hold` (ep 007/008) leaves the phone on the belly with the fist below it, and the free arm dangles; it was shipped in ep 016 because I judged "fist overlaps the object" by eye. It is NOT the standard any more. Standard for ANY prop in a hand:
1. Phone in hand: copy `episodes/013-social-comparison/story/cutout/meera_phone_arm.{png,json}` into the episode's `story/cutout/` and use the ep 013 card block (art_card on `mb.flip`, rig arm scaled to 0.001 for the window; see 'Phone held at chest height' below). Ready-made, user-approved, works for Meera in front/three-quarter/close-up.
2. Any other prop in a hand (book, cup, cookie): the rig cannot grip it. STOP and ask the user for a mock-up (give a base still + Gemini prompt), cut it out per the same recipe. Do not substitute hold_in_hand. If the beat does not need a grip, show the prop lying on the blanket/table instead.
   Caption/sparkle removal from a mock-up: reference scripts `episodes/016-bedtime-procrastination/story/cutout/clean_text.py` (fills the glyph+shadow mask by extending clean colour along local structure: cover vertical-constant, page edge/sleeve sheared; feather the fill) and `make_book_cutout.py` (traced polygon on the outer ink, fresh 7 px ink stroke). Scale the card so the mock's shoulder caps match the rig's shoulder spacing (`abs(SH.x - SHL.x)/capsPx`), drop it so the caps meet the torso top, shrink BOTH rig arms for the window.
3. Review rule: at the contact sheet and at close stills, ask "is the object gripped by fingers, with the forearm visibly leading to it?" Not "do hand and object overlap". Look at the other arm too. Read every shot with a held prop at full size before any render.

## Raised, pointing and waving arms: hand must draw in front of the face (episode 019 review)
The rig's arm sits 0.004 m behind the head, so a raised hand beside the head is hidden by it (the user caught it on a wave). Two fixes, both in ep 019 `scene.py`:
1. Draw all arms in front: before the shots, `for c in chars: for a in (c.arm_l, c.arm_r): c.base[a] = V(c.base[a].x, -0.06, c.base[a].z)` (base y, -y is toward the camera; the arm keys read `base` when baked).
2. Gesture `wave_up` (kit `studio.py`, added in 019): right arm at about 168 deg waving, so the open hand reaches over the forehead/hair; the older `wave` (150 deg) swings out beside the head. Use `wave_up` for a close-up wave at the viewer. Check every raised/pointing/waving arm in the close stills for hand-behind-head before rendering.
Also from 019: vary places per beat (street, kitchen, lift, classroom, golden-hour square); keep gag icons and storm clouds fully inside the frame (reframe with a lower `screen` y or a wider `dist`); hide a prop that crosses board notes (scale pole) outside its own line.

## Text on cards, boards and boxes: `text3d` is drawn about 0.16 below the z you give it (episode 021 review)
A label put at the centre z of a card/sign/box lands on its bottom edge, half outside (user caught "NAYA SHOW" on the pink card). Give the label z = box centre + 0.16 (the `note()` helper already uses `z + 0.15`), then read a close still of EVERY card, note, sign and product label (crop and zoom, not just the contact sheet) and confirm the text is inside its box and centred. Also keep boxes with labels fully inside the frame (move them toward the camera centre) so the text is not cut by the picture edge.

## Reusable pieces from episode 013 (`episodes/013-social-comparison/story/scene.py`)
`card(at, w, h, color, label, size)` floating glowing text card (`at` = bottom centre; text baseline at `h/2 - size*0.35`) · `strip(at, n, lit, name)` film strip with lit/dark frames · board bars + `snote()` labels for "bar chart" notes on the cork board · `LS(i)` line start time from `T.words`.
Framing lessons: a 9:16 frame at `size="full"` dist 3 is only about ±0.8 m wide, so floating props beside a seated character must sit within ~0.7 m of her or they are cropped (put them above the head at z 1.8+ for a row of cards); set `group.scale` BEFORE `pop_in` (it pops to the current scale) so you can shrink a built group; `.hook()` starts the camera much closer than `dist`, so a prop that must be visible in the hook shot needs a plain `.push()` and a target between the character and the prop; for a doctor + board shot aim at `BOARD + V(-0.6, 0, 0.6)` with `dist=4.4`, doctor at `PS + V(-0.6, 1.6, 0)`.

## Phone held at chest height: a drawn arm card cut from a mock-up (episode 013, user-approved)
The rig has straight arms only, and building an elbow from cloned sleeves (thumb-up grip, long flat-cut forearm) was rejected. What worked: paint or generate one mock-up still of the pose (upper arm out and down to the elbow, forearm back to the chest, dark cuff, open hand wrapped round a glowing phone), cut the sleeve + hand + phone out of it as an RGBA PNG (episode 013 `story/cutout/make_cutout.py`: a hand-traced arm polygon plus a low-saturation mask for the white hand and phone; never carry over captions, borders or watermarks baked into the mock-up), and place it as a flat `art_card` parented to `mb.flip` at the right shoulder (`mb.base[mb.arm_r]`, card ~0.0011 m per mock-up pixel, offset x -0.018, y -0.03, z -0.10 below the shoulder). Load it from the episode folder by setting `studio.ART_DIR` around the `art_card` call. Hide the rig's right arm with a scale keyframe (0.001) for the holding window, show the card with `prop_windows(card, [(0, t_end)])`, and keep a POINT light near the phone (energy 14). The card follows the body in every shot; it held up in front, three-quarter (yaw up to 30) and close-up shots. Check close stills of each holding shot before the long render. Seams (user caught one in episode 014): never cut with a loose polygon, because the mock-up's own face or sky pixels come along as a pale halo. Keep only what lies inside the outer ink line: ink pixels + sleeve colour + a flood fill of the palm seeded inside the hand (copy the PIL image before `floodfill`, or it silently does nothing), draw an ink line wherever glove colour touches the cut edge, give the soft edge ring pure ink colour with alpha from the ink's darkness, and sharpen slightly (UnsharpMask 2/120) so it matches the crisp render. Reference: episode 014 `story/cutout/make_cutout.py`. Zoom into the composite before showing the user.

## Back view (someone facing away): a back-of-head card from a Gemini mock-up (episode 015, user-approved)
The rig is a front-facing billboard: `face=±1` only shifts the eyes, and there is no back view, so "everyone faces the wall" does not read. Fix:
1. Render a clean still of the shot (no placeholder) and give the user a Gemini prompt: "Keep EVERYTHING exactly the same (size, framing, set, lighting, flat style, thick outlines, bodies, clothes). Change ONLY the heads: each person faces AWAY from the camera; show the back of each head at the same size and position, covered by that person's own hair seen from behind (name each: colour, bun/curls/spikes). No face, eyes, glasses, mouth or ears. No text, borders or watermarks. Do not move, resize or crop anything."
2. Cut one head per character (episode 015 `story/cutout/make_backheads.py`): a smooth shape (ellipse/circle/polygon) that matches the head outline is the edge, with a fresh even ink stroke drawn along it (sticker cut), so neighbours' hair and sweaters never come along. For curls drop the wall pixels and keep the mock's own curl ink. A head hidden behind another: mirror its visible half. Gemini adds a white highlight under the hair: tint it to skin. Record the head circle (cx, cy, r) per cut.
3. Place each as an `art_card` parented to `c.head` (it follows bounce and turns; the flip mirrors it with the facing), scaled so the cut's head radius equals ~0.31 x the head mesh width, centred on the head mesh, 0.03 m in front. Show it with `prop_windows` for the windows the character faces away; a hair-coloured disc with an ink rim is a quick placeholder until the mock-up arrives.
4. Characters with no clean head in the mock-up reuse a similar one (curly for curly, a bun-less round head darkened for short hair).

## Gag icons (heart fix, episode 018)
The `heart` gag sprite in `kit/chars.py` had its pointed tip clipped flat (canvas 0.28 m, tip drawn 0.14 m below the origin). Fixed: `Canvas(0.3, 0.35, 0.15, 0.2)`, same anchor so placement is unchanged. Episodes 001-017 keep the old clipped `story/cast/gags/heart.png` until `chars.py` is re-run in their folder (left as is). Gags are billboards placed above the head: a bright sign or prop right behind the head makes red/white icons hard to read, so keep the wall behind the head plain. Also: `M()` colours must be 6-digit hex (`#888` crashes), and `OPTS["art_floor"]` (parquet/marble/wood_planks) is read at `tile_floor()` call, so set it per set to vary floors.

## Readable labels, fewer cuts, no open walls (024 user feedback)
- Label plates: never light fill on a light wall, and never `glow` emit 1.0 on a pale fill (it blooms to a washed-out grey text). Use dark saturated fills (navy, deep green/red) with white ink and a bright rim, `emit` 0.8; on the dark-green slide board use cream plates with black ink at `emit` 0.6. Text size: about 1.3 x plate width / number of letters, so the text fills most of the plate (small text on a big plate reads as grey).
- Cuts: one camera per 2 to 4 lines in the same set (about 8 shots for 42 s, not 18); a place change is the only cut that is needed. Keep slide-camera `push` at 0.04 so plates stay inside the frame.
- Walls: an open-top 3 m room shows sky slivers and wall edges when the camera looks up; give a room a ceiling slab (dark, `paint`) rather than sky. `plaster(... holes=...)` arched holes must match the window art exactly, otherwise a grey arc and wedge show; with the drawn (v3b) window use a solid wall and place the window 0.12 in front of the wall face.
- Keep every plate inside the frame at the end of the push, and keep characters off plates in slide shots (move Meera to the far side).
- **Camera creep (025):** `Cam(...)` defaults to `creep="auto"`, a 7 %/s dolly-in. Over a held 6-7 s shot that doubles the zoom (characters and plates grow, plates leave the frame). For holds (slides, merged shots) pass `creep=None` and use a closer `dist` instead; keep `push(0.1)` for a gentle move. Check stills at the start AND the end of every long shot.
- **Floors:** `OPTS["art_floor"]` textures override `tile_floor` colours (white marble, cream stone); build coloured floors from flat `box` tiles (checker) or a single flat slab.
- **Tighter framing (027):** for 1-2 characters use `size="medium"`, `dist` 2.7-3.2, `screen=(0.5, 0.56)`: the character fills about 50% of the frame height with little floor. Aim `x` between the characters so neither is cut at the edge; check the left edge in stills.
- **`box()` origin is the bottom:** a panel or card placed "at z" spans from z upward. Compute props that belong ON a panel from its bottom, not its centre (027: tickets, bars and the coin first landed below the panel; 026's mood bar sat on the wall).

## No narration plates (user rule from ep 027)
The caption is the only place spoken words appear. Replace text plates with pictures built from kit primitives: coins (`cyl(axis="Y")`), tickets and bars (`box`), arrows (`tube` line plus a V head), person icons with ticks, chillies (`ball` squashed tall), a brain (pink squashed balls), a play triangle (`prism`), a progress bar (two boxes), a flag (`cyl` + `prism`). Keep text to a concept name once, short proper names/titles and A/B labels. Remember `box()` origin is the bottom, so props on a panel start at its bottom.

- **group() keeps world positions (030):** `group(objs, at=...)` parents objects without moving them, so children must be built at WORLD coordinates (`C + V(...)`), not local ones. Children built at `V(0, ...)` sit at the world origin: in ep 030 windmill blades, a clock and a laptop lid showed up as a wooden cross in front of the attic camera. Check a still of the first set for stray objects near the camera.
