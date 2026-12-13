# TEMPLATE (episode 001). W(line, word) uses script.json line indices (0-based, one per script line).
# For a new episode keep the look block, helpers and reusable sets; rewrite acting, props and shots.
# Dimaag Ki Baatein #1 — "Raat ko hi overthinking kyun hoti hai?" (Hinglish psychology Short, ~38 s, 9:16)
# Built on the stickman-advanced kit (art route v3b round 2). Voice: ElevenLabs Swati take (story/voice.wav).
# Sets 1000 m apart: BR = Meera's bedroom at night (bed, window with moon, desk), OF = a busy office by day,
# PS = a psychologist's study with a notice board. Every time is tied to a spoken word with W(line, "word").
from studio import *
from mathutils import Matrix

BR, OF, PS = V(0, 0, 0), V(1000, 0, 0), V(0, 1000, 0)

# ---------------------------------------------------------------- the look (kit section 6.0, interiors)
use_painted(True)
OPTS["toon"] = True
use_v3_look(patch=0.1)
ink_comp()
OPTS["paint_drawn"] = 0.5
OPTS["win_dress"] = 2
OPTS["head_warm"] = True
OPTS["art_blob"] = 0.6
OPTS["art_floor"] = "parquet"
use_art(round=2)
try: bpy.context.scene.eevee.shadow_pool_size = "2048"
except Exception: pass

NIGHT, DAY, STUDY = "room_night", "office_day", "story_room"
LOOKS[NIGHT] = dict(LOOKS["story_room"], zen=(0.03, 0.04, 0.09), hor=(0.05, 0.06, 0.12), gnd=(0.03, 0.03, 0.05),
                    world=0.32, sat=0.98, char=(0.80, 0.86, 1.05))
LOOKS[DAY] = dict(LOOKS["story_room"], zen=(0.40, 0.36, 0.30), hor=(0.48, 0.44, 0.38), gnd=(0.26, 0.22, 0.18),
                  world=0.85, sat=1.0, char=(1.0, 0.97, 0.92))
PAD = 6 / FPS


# ---------------------------------------------------------------- helpers
def _n(w):
    return "".join(ch for ch in w.lower() if ch.isalnum())


def W(i, word, k=1):
    hits = [w for w in T.words if w["line"] == i and w["n"] == _n(word)]
    if len(hits) < k:
        raise KeyError(f"'{word}' #{k} not in line {i}: {[w['w'] for w in T.words if w['line'] == i]}")
    return hits[k - 1]["s"]


def ct(t):
    return round(t * FPS) / FPS


def vis(c, t_on, t_off):
    """a character (or prop list) seen only from the cut at t_on to the cut at t_off"""
    if t_on is not None and t_on > 0: c.show(ct(t_on) - 0.005)
    if t_off is not None: c.hide(ct(t_off) - 0.005)


def attach(objs, c, local):
    g = group(objs, "held")
    g.parent = getattr(c, "flip", c.root); g.matrix_parent_inverse = Matrix(); g.location = local
    return g


def energy(lt, keys):
    for t, e in keys:
        lt.data.energy = e; lt.data.keyframe_insert("energy", frame=max(1, fr(t)))


CLOUD_W = M("#fbf6ea", "glow", emit=0.85)
CLOUD_RIM = M("#e3dccd", "glow", emit=0.6)


def thought(at, icon, h=0.42, seed=1, trail_from=None):
    """a thought cloud: a cluster of soft white balls with a drawn icon in front, and a trail of small balls to the head"""
    r = random.Random(seed); obs = []
    for k in range(9):
        a = k / 9 * 2 * math.pi
        obs.append(ball(h * (0.42 + 0.12 * r.random()), at + V(math.cos(a) * h * 0.62, 0.0, math.sin(a) * h * 0.42),
                        CLOUD_W, squash=(1, 0.55, 1), seg=20, name="cloud_puff"))
    obs.append(ball(h * 0.75, at, CLOUD_W, squash=(1.25, 0.5, 0.95), seg=24, name="cloud_core"))
    ic = art_card(icon, at + V(0, -0.34, -h * 0.4), h=h * 0.85, billboard=True, shadow=False)
    if ic is not None: obs.append(ic)
    if trail_from is not None:
        for j, s in enumerate((0.35, 0.6, 0.82)):
            p = trail_from.lerp(at, s)
            obs.append(ball(h * (0.07 + 0.06 * j), p, CLOUD_W, seg=12, name="cloud_trail"))
    return group(obs, "thought", at=at)


# ====================================================================== BR: Meera's bedroom at night
tile_floor(BR + V(0.2, 0.0, 0), size=(7.6, 6.4), tile=0.42, a="#6a4428", b="#5a3820", grout="#24160c", var=0.1, seed=11)
rug(BR + V(-0.2, -0.3, 0.0), size=(3.6, 2.4), color="#2a3f6e", border="#7a2a2e", trim="#c9a24a", medallion=False)
WALL = "#5c6a86"                       # dusty blue plaster, reads calm at night
BW_ = [V(3.8, 2.6, 0), V(-3.6, 2.6, 0)]       # back wall (room on -y)
LW_ = [V(-3.6, 2.6, 0), V(-3.6, -3.4, 0)]
RW_ = [V(3.8, -3.4, 0), V(3.8, 2.6, 0)]
WIN_X = 1.05
plaster(BR + BW_[0], BR + BW_[1], h=3.4, color=WALL, holes=[(3.8 - WIN_X - 0.6, 1.05, 3.8 - WIN_X + 0.6, 2.55, True)])
plaster(BR + LW_[0], BR + LW_[1], h=3.4, color=WALL)
plaster(BR + RW_[0], BR + RW_[1], h=3.4, color=WALL)
for a_, b_ in (BW_, LW_, RW_):
    panelling(BR + a_, BR + b_, h=0.95, color="#3e2c22", panel=0.85)
    moulding(BR + a_, BR + b_, 0.95, "chair", color="#2e2018")
    moulding(BR + a_, BR + b_, 3.4, "crown", color="#d9ccb4", scale=1.1)
# the window: night sky, stars and a big moon outside, thin drapes, cool moonlight falling across the bed
window(BR + V(WIN_X, 2.62, 1.05), w=1.2, h=1.5, rot=0, frame="#d9ccb4")
plane((5.0, 3.5), BR + V(WIN_X, 4.2, 1.9), M("#14214a", "glow", emit=0.55), rot=(90, 0, 0), name="night_sky")
ball(0.32, BR + V(WIN_X + 0.32, 4.1, 2.25), M("#fff4d8", "glow", emit=3.0), seg=32, name="moon")
r_ = random.Random(5)
for k in range(26):
    ball(0.012 + 0.012 * r_.random(), BR + V(WIN_X - 1.6 + 3.2 * r_.random(), 4.15, 1.0 + 1.9 * r_.random()),
         M("#ffffff", "glow", emit=2.5), seg=6, name="star")
drapes(BR + V(WIN_X, 2.5, 2.85), w=2.0, h=2.9, color="#2c3a66", tieback=0.62, open_k=0.36)
moon_lt = light("AREA", BR + V(WIN_X, 3.2, 2.4), energy=260, color=(0.62, 0.72, 1.0), radius=1.3, reach=12, rot=(-58, 0, 0), name="moonlight")
fill_lt = light("AREA", BR + V(0.2, -3.0, 3.0), energy=70, color=(0.55, 0.62, 0.95), radius=3.5, reach=12, rot=(28, 0, 0), name="night_fill")

# the bed (headboard on the back wall), a quilted blanket that hides Meera's legs, two pillows
BED = BR + V(-0.6, 1.35, 0)
bd = MeshBuilder("bed")
bd.box((0, 0, 0.18), (1.7, 2.2, 0.2), "#4a2e1c")                 # frame
bd.box((0, 0, 0.38), (1.6, 2.1, 0.22), "#efe8da")                # mattress
bd.box((0, 1.12, 0.62), (1.8, 0.08, 1.24), "#4a2e1c")            # headboard
bd.box((0, 1.12, 1.28), (1.9, 0.12, 0.08), "#3a2214")
for sx_ in (-1, 1):
    bd.box((sx_ * 0.82, -1.08, 0.3), (0.08, 0.08, 0.6), "#3a2214")
bd.done(None, bevel=0.03, at=BED)
for sx_ in (-0.38, 0.38):
    ball(0.3, BED + V(sx_, 0.82, 0.58), M("#f4efe4", "fabric"), squash=(1.0, 0.55, 0.42), seg=20, name="pillow")
blanket = box((1.66, 1.45, 0.16), BED + V(0, -0.3, 0.5), M("#3f5fa8", "fabric", var=0.12), bevel=0.06, name="blanket")
box((1.68, 0.18, 0.2), BED + V(0, 0.38, 0.5), M("#e9e2d2", "fabric"), bevel=0.06, name="blanket_fold")
for k in range(4):
    box((1.62, 0.02, 0.02), BED + V(0, -0.9 + 0.32 * k, 0.665), M("#2f4a88"), bevel=0, name="quilt_line")
# nightstand with a lamp (off until later) on the left, a clock on it
NS = BR + V(-1.75, 2.1, 0)
box((0.55, 0.45, 0.6), NS, M("#5a3820", "wood"), bevel=0.02, name="nightstand")
cyl(0.03, 0.32, NS + V(0, 0.02, 0.6), M("#c9a24a", "gold"), seg=10, name="ns_lamp_stem")
cyl(0.16, 0.18, NS + V(0, 0.02, 0.9), M("#f0c27a", "glow", emit=0.15), r2=0.1, seg=20, name="ns_lamp_shade")
ns_lt = light("POINT", NS + V(0, -0.1, 1.0), energy=0, color=(1.0, 0.72, 0.42), radius=0.15, reach=7, name="ns_lamp")
cyl(0.07, 0.04, NS + V(0.15, -0.12, 0.6), M("#d84a3a"), axis="Y", seg=20, name="alarm_clock")
# the desk on the right (Meera writes here later): notebook, a lamp, a mug, books
DK = BR + V(2.3, 1.15, 0)
dk = MeshBuilder("desk")
dk.box((0, 0, 0.75), (1.5, 0.75, 0.05), "#6a4428")
for sx_ in (-1, 1):
    for sy_ in (-1, 1):
        dk.box((sx_ * 0.68, sy_ * 0.32, 0.37), (0.06, 0.06, 0.74), "#4a2e1c")
dk.done(None, bevel=0.01, at=DK)
nb = box((0.42, 0.3, 0.02), DK + V(-0.05, -0.1, 0.775), M("#f7f2e6"), bevel=0.003, name="notebook")
for k in range(5):
    box((0.34, 0.006, 0.003), DK + V(-0.05, -0.2 + 0.045 * k, 0.797), M("#8aa0c8"), bevel=0, name="nb_line")
pen = cyl(0.008, 0.16, DK + V(0.15, -0.12, 0.8), M("#1c2a4a"), axis="X", seg=8, name="pen")
cyl(0.045, 0.1, DK + V(0.5, 0.15, 0.775), M("#e0dccf"), seg=16, name="mug")
for k in range(3):
    box((0.22, 0.16, 0.05), DK + V(-0.55, 0.18, 0.775 + 0.05 * k), M(["#8a2a2a", "#2a5a4a", "#c9a24a"][k]), bevel=0.005, rot=(0, 0, 8 * k), name="book")
cyl(0.03, 0.38, DK + V(0.45, 0.22, 0.775), M("#2a2a2a"), seg=8, name="desk_lamp_stem")
cyl(0.14, 0.12, DK + V(0.45, 0.22, 1.12), M("#f2d08a", "glow", emit=0.1), r2=0.06, seg=20, name="desk_lamp_shade")
desk_lt = light("POINT", DK + V(0.3, 0.0, 1.05), energy=0, color=(1.0, 0.74, 0.45), radius=0.12, reach=7, name="desk_lamp")
# the rest of the room: a bookcase, a drawn armchair, a plant, a picture, a door
bookcase(BR + V(3.6, -0.6, 0), w=1.4, h=2.3, rot=-90, seed=21)
art_card("armchair", BR + V(-2.7, -0.6, 0), h=1.15, billboard=True, depth=0.5)
kit_model("pottedPlant", BR + V(-3.1, 1.9, 0), height=1.2)
box((1.0, 0.04, 0.66), BR + V(-0.6, 2.56, 1.92), M("#c9a24a", "gold"), bevel=0.01, name="pic_frame")
box((0.88, 0.01, 0.54), BR + V(-0.6, 2.535, 1.98), M("#3c6e8a"), bevel=0, name="pic_sky")
prism([(-0.44, 0), (-0.1, 0.32), (0.12, 0.12), (0.3, 0.28), (0.44, 0), ], 0.01, BR + V(-0.6, 2.53, 1.98), M("#2e4a3a"), name="pic_hills")
ball(0.06, BR + V(-0.35, 2.53, 2.36), M("#f6d27a", "glow", emit=1.0), seg=12, name="pic_moon")
door(BR + V(-3.58, -1.9, 0), w=1.0, h=2.15, rot=90, color="#4a2e1c", frame="#d9ccb4")

# Meera in bed (sitting up, legs under the blanket) and Meera at the desk
mb = char("meera", BED + V(0.05, 0.42, 0.18), face=1, expr="worried")
md = char("meera", DK + V(-0.05, 0.62, 0.0), face=1, expr="neutral")
phone = attach([box((0.075, 0.012, 0.14), V(0, 0, 0), M("#1a1a22"), bevel=0.01, name="phone"),
                box((0.064, 0.004, 0.122), V(0, -0.008, 0), M("#bcd8ff", "glow", emit=2.2), bevel=0, name="phone_screen")],
               mb, V(0.12, -0.12, 0.98))
phone_lt = light("POINT", BED + V(0.1, -0.05, 1.25), energy=14, color=(0.65, 0.8, 1.0), radius=0.06, reach=3, name="phone_glow")

# ====================================================================== OF: a busy office by day
OPTS["art_floor"] = "parquet"
tile_floor(OF + V(0, 0, 0), size=(9, 7), tile=0.5, a="#b08a5a", b="#9a7650", grout="#5a4430", var=0.08, seed=31)
OW_ = [V(4.5, 2.6, 0), V(-4.5, 2.6, 0)]
plaster(OF + OW_[0], OF + OW_[1], h=3.4, color="#e6dcc6", holes=[(3.0, 0.9, 6.0, 2.8, True)])
plaster(OF + V(-4.5, 2.6, 0), OF + V(-4.5, -3.4, 0), h=3.4, color="#e6dcc6")
plaster(OF + V(4.5, -3.4, 0), OF + V(4.5, 2.6, 0), h=3.4, color="#e6dcc6")
window(OF + V(0.0, 2.62, 0.9), w=2.8, h=1.9, rot=0, frame="#f4ecd8")
plane((9, 5), OF + V(0, 5.5, 1.6), M("#a8d4f4", "glow", emit=1.2), rot=(90, 0, 0), name="day_sky")
for k in range(5):
    box((1.2 + k * 0.3, 0.5, 2.5 + (k % 3) * 1.4), OF + V(-3.6 + 1.8 * k, 7.0, 0.0), M(["#c9b8a0", "#b8a890", "#d4c4ac"][k % 3]), bevel=0.02, name="far_building")
light("AREA", OF + V(0, 3.4, 2.4), energy=900, color=(1.0, 0.95, 0.85), radius=2.6, reach=14, rot=(-60, 0, 0), name="office_sun")
light("AREA", OF + V(0, -3.2, 3.0), energy=260, color=(1.0, 0.96, 0.9), radius=4.0, reach=14, rot=(30, 0, 0), name="office_fill")
ODK = OF + V(0, 0.9, 0)
od = MeshBuilder("office_desk")
od.box((0, 0, 0.75), (2.0, 0.85, 0.05), "#c9b08a")
for sx_ in (-1, 1):
    od.box((sx_ * 0.95, 0, 0.37), (0.05, 0.8, 0.74), "#7a7a80")
od.done(None, bevel=0.01, at=ODK)
lap_base = box((0.5, 0.34, 0.02), ODK + V(-0.15, -0.15, 0.775), M("#9aa0aa", "metal"), bevel=0.01, name="laptop_base")
box((0.5, 0.02, 0.32), ODK + V(-0.15, 0.03, 0.79), M("#9aa0aa", "metal"), bevel=0.01, name="laptop_lid")
box((0.46, 0.005, 0.28), ODK + V(-0.15, 0.018, 0.81), M("#8fd0ff", "glow", emit=1.6), bevel=0, name="laptop_screen")
pile = [box((0.3, 0.22, 0.012), ODK + V(0.55, -0.1, 0.776 + 0.013 * k), M(["#f7f2e6", "#efe6d2", "#fff8ea"][k % 3]), bevel=0.002,
            rot=(0, 0, (k * 37) % 17 - 8), name="paper_pile") for k in range(14)]
pile_g = group(pile, "pile", at=ODK + V(0.55, -0.1, 0.776))
ophone = group([box((0.075, 0.14, 0.012), ODK + V(0.25, -0.28, 0.782), M("#1a1a22"), bevel=0.01, name="desk_phone"),
                box((0.064, 0.122, 0.004), ODK + V(0.25, -0.28, 0.79), M("#2a3f7a", "glow", emit=1.2), bevel=0, name="desk_phone_screen")]
               + [box((0.054, 0.022, 0.003), ODK + V(0.25, -0.235 - 0.03 * k, 0.7925), M(["#5fd38a", "#f4f4f4", "#ffcf4a"][k], "glow", emit=1.8), bevel=0.002, name="notif") for k in range(3)],
               "desk_phone_g", at=ODK + V(0.25, -0.28, 0.78))
cyl(0.045, 0.1, ODK + V(-0.7, 0.2, 0.775), M("#c84a3a"), seg=16, name="office_mug")
for (p_, k_) in ((OF + V(-3.6, 2.2, 0), "pottedPlant"), (OF + V(3.6, 2.2, 0), "pottedPlant")):
    kit_model(k_, p_, height=1.4)
bookcase(OF + V(-2.6, 2.4, 0), w=1.5, h=2.2, seed=32)
sticky = [box((0.1, 0.004, 0.1), OF + V(1.9 + 0.13 * (k % 4), 2.58, 1.3 + 0.13 * (k // 4)), M(["#f6d84a", "#f49ac2", "#8fd0a8"][k % 3]), bevel=0, name="sticky") for k in range(12)]
mo = char("meera", ODK + V(0.0, 0.55, 0.0), face=1, expr="determined")
fr_ = char("friend", OF + V(-1.05, -0.35, 0), face=1, expr="laugh")
bs_ = char("boss", OF + V(1.1, -0.3, 0), face=-1, expr="neutral")

# ====================================================================== PS: the psychologist's study
tile_floor(PS + V(0, 0, 0), size=(8, 6), tile=0.42, a="#7a4e2e", b="#6a4024", grout="#2a1a10", var=0.1, seed=41)
plaster(PS + V(4, 2.6, 0), PS + V(-4, 2.6, 0), h=3.4, color="#7a8a6e")
plaster(PS + V(-4, 2.6, 0), PS + V(-4, -3.4, 0), h=3.4, color="#7a8a6e")
plaster(PS + V(4, -3.4, 0), PS + V(4, 2.6, 0), h=3.4, color="#7a8a6e")
panelling(PS + V(4, 2.6, 0), PS + V(-4, 2.6, 0), h=0.95, color="#3e2c22", panel=0.85)
light("AREA", PS + V(-1.5, -2.8, 3.0), energy=320, color=(1.0, 0.88, 0.72), radius=3.5, reach=12, rot=(28, 0, 0), name="study_key")
light("AREA", PS + V(2.5, 0.5, 3.2), energy=120, color=(0.8, 0.86, 1.0), radius=2.0, reach=10, name="study_cool")
BOARD = PS + V(0.6, 2.55, 0.9)
box((2.2, 0.05, 1.4), BOARD, M("#b08a5a", "wood"), bevel=0.02, name="cork_board")
box((2.04, 0.02, 1.26), BOARD + V(0, -0.03, 0.07), M("#c9a074", "paint", var=0.2), bevel=0, name="cork")
notes = []
r_ = random.Random(9)
NP = [(-0.7, 1.75), (-0.2, 1.95), (0.35, 1.7), (0.75, 1.98), (-0.55, 1.25), (0.1, 1.32), (0.65, 1.2)]
for k, (x_, z_) in enumerate(NP):
    n_ = box((0.32, 0.01, 0.24), BOARD + V(x_, -0.06, z_ - BOARD.z), M(["#fff8ea", "#f6d84a", "#f49ac2", "#bfe0f4"][k % 4]), bevel=0.002,
             rot=(0, r_.uniform(-8, 8), 0), name="note")
    ball(0.02, BOARD + V(x_, -0.075, z_ - BOARD.z + 0.2), M("#c8302a"), seg=8, name="pin")
    notes.append(n_)
for (a_, b_) in ((0, 1), (1, 2), (2, 3), (0, 4), (4, 5), (5, 6), (2, 6)):
    pa, pb = NP[a_], NP[b_]
    tube([BOARD + V(pa[0], -0.08, pa[1] - BOARD.z + 0.2), BOARD + V(pb[0], -0.08, pb[1] - BOARD.z + 0.2)], 0.006, M("#c8302a"), name="red_string")
art_card("notice_board", PS + V(-2.4, 2.5, 1.0), h=1.2, shadow=False, out=0.03)
bookcase(PS + V(-3.6, 1.0, 0), w=1.6, h=2.4, rot=90, seed=42)
art_card("armchair", PS + V(2.6, 0.6, 0), h=1.15, billboard=True, depth=0.5)
kit_model("pottedPlant", PS + V(3.4, 2.1, 0), height=1.3)
dr = char("doctor", PS + V(-0.8, 1.2, 0), face=1, expr="smug")

# ====================================================================== thought clouds (bedroom)
HEAD_B = BED + V(0.05, 0.42, 1.55)
t_pur, t_adh, t_dar = W(5, "Purani"), W(5, "adhoore"), W(5, "darr")
th1 = thought(BED + V(-0.75, 0.3, 2.15), "portrait_frame", seed=1, trail_from=HEAD_B)
th2 = thought(BED + V(0.1, 0.3, 2.45), "newspaper_stack", seed=2, trail_from=HEAD_B)
th3 = thought(BED + V(0.85, 0.3, 2.12), "grandfather_clock", seed=3, trail_from=HEAD_B)
for g_, t_ in ((th1, t_pur), (th2, t_adh), (th3, t_dar)):
    pop_in(g_, t_, dur=0.4)
# "thoughts ki awaaz zyada": many smaller clouds crowd in
t_th = W(7, "thoughts")
extra = []
EXTRA = [(-1.25, 1.7, "cashbox_shut"), (1.3, 1.65, "notice_board"), (-0.35, 2.85, "coat_hanger"), (0.6, 2.9, "boots_pair"),
         (-1.4, 2.45, "cat"), (1.45, 2.5, "tower_clock")]
for k, (x_, z_, ic_) in enumerate(EXTRA):
    g_ = thought(BED + V(x_, 0.25, z_), ic_, h=0.3, seed=10 + k)
    pop_in(g_, t_th + 0.22 * k, dur=0.3)
    extra.append(g_)
t_ye = W(8, "Ye")
for g_ in [th1, th2, th3] + extra:
    show_at(g_, None, ct(t_ye) - 0.005)       # gone once she calms down
# the writing beat: clouds over the desk fly into the notebook
HEAD_D = DK + V(-0.05, 0.62, 1.45)
t_jo, t_atk = W(10, "Jo"), W(10, "atka")
fly = []
for k, (x_, z_, ic_) in enumerate(((-0.6, 2.05, "portrait_frame"), (0.05, 2.3, "newspaper_stack"), (0.65, 2.0, "grandfather_clock"))):
    g_ = thought(DK + V(x_, 0.5, z_), ic_, h=0.32, seed=20 + k)
    pop_in(g_, t_jo, dur=0.3)
    key_move(g_, t_atk + 0.08 * k, t_atk + 0.55 + 0.08 * k, to=nb.location + V(0, 0, 0.05), scale=(0.02, 0.02, 0.02), kind="in")
    show_at(g_, None, t_atk + 0.7 + 0.08 * k)
    fly.append(g_)

# ====================================================================== lights over time
t_dis = W(7, "Distraction")
energy(phone_lt, [(0, 14), (t_dis - 0.05, 14), (t_dis + 0.15, 0)])
show_at(phone, None, t_dis + 0.1)
t_sone = W(9, "Sone")
energy(desk_lt, [(0, 0), (t_sone, 0), (t_sone + 0.25, 55)])
energy(ns_lt, [(0, 0), (t_ye, 0), (t_ye + 0.3, 28)])
t_aur = W(4, "Aur")
energy(moon_lt, [(0, 260), (W(3, "Raat"), 260), (W(3, "Raat") + 0.6, 180), (t_aur, 180), (t_aur + 0.2, 260)])

# ====================================================================== acting (every line has a beat on its key word)
mb.expr(0, "sad").gag(W(0, "kyun") - 0.1, W(1, "Din") - 0.1, "question").gesture(0, W(1, "Din"), "hold")
md.hide(0.0)
t_raat3, t_jaag = W(3, "Raat"), W(4, "jaag")
mb.expr(t_raat3, "sleep")
mb.expr(t_jaag, "shocked").gag(t_jaag, t_jaag + 1.2, "exclaim")
mb.expr(t_pur, "worried").expr(t_dar, "sad").gag(t_dar, W(6, "Psychologists") - 0.1, "sweat")
mb.expr(t_dis, "worried").gesture(t_dis, t_dis + 0.6, "facepalm").expr(t_th, "dizzy").gag(t_th, t_ye - 0.1, "steam")
mb.expr(t_ye, "neutral").expr(W(8, "nahi"), "determined").gesture(W(8, "nahi"), t_sone - 0.1, "fist")
vis(mb, None, t_sone)
vis(md, t_sone, W(12, "Likhne"))
md.expr(t_sone, "determined").gesture(t_sone, W(12, "Likhne"), "hold")
md.bounce(W(9, "likh"), t_atk + 0.6, amp=0.012, hz=4.0)
md.expr(W(11, "bharosa"), "happy").gag(W(11, "bharosa"), W(12, "Likhne") - 0.1, "sparkle")
t_lik = W(12, "Likhne")
mb.show(ct(t_lik) - 0.005)
mb.expr(t_lik, "sleep").gag(t_lik + 0.3, W(13, "Aapko") - 0.1, "zzz")
t_aap, t_com = W(13, "Aapko"), W(13, "Comment")
mb.expr(t_aap, "smug").gesture(t_aap, t_aap + 1.2, "point").expr(t_com, "grin").gesture(t_com, T.dur, "wave")
# office
vis(mo, None, None); vis(fr_, None, None); vis(bs_, None, None)
mo.bounce(W(1, "busy"), W(3, "Raat"), amp=0.01, hz=4.5)
pop_in(pile_g, W(2, "Kaam"), dur=0.35)
pop_in(ophone, W(2, "phone"), dur=0.3); wobble(ophone, W(2, "phone") + 0.2, W(2, "logon"), axis=2, amp=0.012, hz=9.0)
fr_.say(W(2, "logon"), W(3, "Raat")).gesture(W(2, "logon"), W(3, "Raat"), "wave")
bs_.say(W(2, "baatein"), W(3, "Raat")).gesture(W(2, "logon"), W(3, "Raat"), "point")
mo.expr(W(2, "logon"), "dizzy").gag(W(2, "baatein"), W(3, "Raat"), "sweat")
# study
dr.gesture(W(6, "Psychologists"), W(6, "dimaag") + 0.4, "hold").say(W(6, "Psychologists"), W(7, "Distraction") - 0.2)
dr.expr(W(6, "pakad"), "determined").gesture(W(6, "pakad"), W(7, "Distraction"), "point")
for k, n_ in enumerate(notes):
    wobble(n_, W(6, "pakad") + 0.05 * k, W(6, "rakhta") + 0.5, axis=1, amp=0.05, hz=5.0, what="rotation_euler")

# ====================================================================== the shots
c1 = Cam(0.0, W(1, "Din"), mb, size="medium", height="chest", yaw=-12, look=NIGHT, screen=(0.5, 0.40), name="hook").hook(0.9).arc(-8)
c2 = Cam(W(1, "Din"), W(2, "Kaam"), mo, size="medium", height="chest", yaw=18, look=DAY, screen=(0.5, 0.44), name="day").push().orbit(8)
c3 = Cam(W(2, "Kaam"), W(2, "phone"), ODK + V(0.3, 0.1, 1.15), size="mcu", height="eye", yaw=-28, dist=1.7, pitch=-12, look=DAY, into="cut", screen=(0.5, 0.42), name="kaam").push(0.12)
c4 = Cam(W(2, "phone"), W(2, "logon"), ODK + V(0.25, -0.28, 0.79), size="macro", height="top", yaw=10, dist=0.42, look=DAY, into="cut", screen=(0.5, 0.45), name="phone").shake(W(2, "phone") + 0.05)
c5 = Cam(W(2, "logon"), W(3, "Raat"), OF + V(0, 0.3, 1.25), size="wide", height="chest", yaw=0, dist=3.6, pitch=-6, look=DAY, into="cut", screen=(0.5, 0.42), name="people").push(0.15)
c6 = Cam(W(3, "Raat"), W(4, "Aur"), BR + V(0.2, 1.0, 1.2), size="set", height="high", yaw=12, dist=6.2, look=NIGHT, into="calm", name="night_falls").crane(-6).push(0.12)
c7 = Cam(W(4, "Aur"), W(5, "Purani"), mb, size="cu", height="eye", yaw=-20, look=NIGHT, into="cut", name="jaag").push(0.1).shake(t_jaag)
c8 = Cam(W(5, "Purani"), W(6, "Psychologists"), BED + V(0.05, 0.4, 1.6), size="full", height="chest", yaw=14, dist=3.3, look=NIGHT, into="cut",
         screen=(0.5, 0.44), name="thoughts").pull(0.25, dur=2.2).arc(10)
c9 = Cam(W(6, "Psychologists"), W(6, "dimaag"), dr, size="medium", height="chest", yaw=-18, look=STUDY, name="doctor").push()
c10 = Cam(W(6, "dimaag"), W(7, "Distraction"), BOARD + V(0, 0, 0.72), size="cu", height="eye", yaw=8, dist=2.3, pitch=0, look=STUDY, into="cut", screen=(0.5, 0.42), name="board").push(0.2)
c11 = Cam(W(7, "Distraction"), t_ye, BED + V(0.05, 0.4, 1.7), size="full", height="chest", yaw=-6, dist=3.6, look=NIGHT, screen=(0.5, 0.45),
          name="noise").push(0.3, dur=3.0).shake(t_th + 0.6)
c12 = Cam(t_ye, t_sone, mb, size="mcu", height="chest", yaw=30, look=NIGHT, into="cut", name="not_weak").arc(-10)
c13 = Cam(t_sone, t_jo, md, size="medium", height="chest", yaw=-30, look=NIGHT, name="write").push()
c14 = Cam(t_jo, W(11, "Dimaag"), DK + V(-0.05, 0.3, 1.5), size="full", height="chest", yaw=12, dist=2.7, look=NIGHT, into="cut", screen=(0.5, 0.45), name="fly_in").push(0.15)
c15 = Cam(W(11, "Dimaag"), t_lik, md, size="mcu", height="chest", yaw=20, look=NIGHT, into="cut", name="trust").arc(-10)
c16 = Cam(t_lik, t_aap, BR + V(-0.2, 1.1, 1.1), size="set", height="high", yaw=-10, dist=5.4, look=NIGHT, into="calm", name="calm").crane(-5).push(0.1)
c17 = Cam(t_aap, T.dur, mb, size="mcu", height="chest", yaw=-8, look=NIGHT, into="cut", screen=(0.5, 0.42), name="ask").push(0.12)
