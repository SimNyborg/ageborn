"""Star Fighter: Cosmic Age epic air gunship (CONTENT_PLAN 5.8). A small legion starfighter, ~46 lu.

Look (A11, Cosmic palette): a sleek star-white fuselage with a violet nose and belly, a bubble canopy over a dark
pilot silhouette whose light violet visor glyphs act, swept team wings with star-white tips and the pale Cosmic
star, a team tail fin, twin violet laser cannons on the wing roots with mint muzzle rings, and a mint engine
flame that pulses.

"A viewer expects a space dogfighter: it swoops low, banks, rattles off twin laser bolts and barrel-rolls back
into position."

Animation (ANIM_SPEC G8 fly, the odometer at 85 x 1.25 = 106.25 lu/s; the hover bob is code motion):
  idle      item 57 C4: the hover on the idle table's two breaths, a bob and roll, the fin flicks
  walk      flight: nose down 8 degrees, the flame long and pulsing on a 2-frame beat, a gentle roll
  attack    DIVE BURST: dips its nose at the target (the held extreme), one twin laser flash, kicks back up
  attack_b  BARREL ROLL SHOT: rolls over (a full roll in the wind-up), comes level and fires, sliding back
  hit       item 57 C3 (light table): a tilt and a drop, a wobble back up
  die       item 57 C11 (fall.d8): the engine flames out, it rolls onto its side in a shallow glide (the runtime
            drops it), levels off and belly-lands, skidding nose down, X eyes
  strafe    (signatures drop 3, Dive `strafe`; a pose sheet) THE STRAFING RUN over the whole telegraph: it barrel-rolls
            into the run, noses down and wobbles in on the strip, then rakes it with two twin-laser bursts and kicks
            back up

W4 (the detail standard): the fuselage in plates (seams round it, a seam along the belly) with chipped edges, the
team wings' flap lines and the side stripe's joints (team-dark), the fin's stripe, a seam round the violet nose and
the engine's bands; flyer damage spots (dents, a smoke trail from the engine); both attacks aimed down 35 degrees at
the ground troops (item 44: the fast-firing flyers): the hull pitches by 0.6 of the turn and the guns by the rest.
"""
import math

from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_cosmic_wave as CW
from ageborn_art import kit_future as KF
from ageborn_art import kit_medieval as KM
from ageborn_art import aimed as AIMED
from ageborn_art import face as FC
from ageborn_art import moves as M
from ageborn_art import rigs_cosmic as F
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "star_fighter"
GAIT_NAME = "fly"
NAME = "Star Fighter"
HEIGHT_LU = 46
YAW_DEG = -18.0
CANVAS = (300, 220)
FEET = (140, 176)
ANCHORS = {"head": (0, 44), "hitCenter": (0, 22), "muzzle": (30, 18)}
NO_RETIME = True

# W4 detail standard (look.py)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.6
LOOK_SHADE = FW.SHADE_SOLDIER
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.45)
MATERIAL_KINDS = FW.kinds_cosmic({"#CFC6EA": "glass"})
RIG = None

C = (0.0, 0.0, 22.0)
R = (22.0, 7.0, 6.0)
WING_Y = 16.0
GUN = (8.0, -8.0, 19.0)
MUZZLE = (GUN[0] + 16.0, GUN[1] - 1.0, GUN[2])


def build(rig):
    global RIG
    RIG = rig
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("hull", "body", C)
    cx, cy, cz = C
    # swept wings (team, star-white tips, the pale star on the near wing)
    for s, y in (("l", WING_Y), ("r", -WING_Y)):
        sg = 1 if s == "l" else -1
        g = Geo().slab([(cx + 6.0, cz), (cx - 10.0, cz + 1.0), (cx - 16.0, cz + 2.0), (cx - 6.0, cz + 1.0)], 0.0, 1.0)
        g = Geo().blob((cx - 4.0, y * 0.75, cz - 0.6), (10.0, 9.0, 1.4), p=2.4, rot=(0, 0, -22 * sg))
        rig.part("hull", g, team=True)
        g = Geo().blob((cx - 9.0, y * 1.25, cz - 0.6), (3.4, 2.4, 1.8), p=2.6, rot=(0, 0, -22 * sg))
        rig.part("hull", g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)
    # the fuselage: star-white, a violet nose and belly, a team tail fin
    g = Geo().blob(C, R, p=2.3, taper=(1.25, 0.7))
    rig.part("hull", g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)
    g = Geo().blob((cx + 15.0, cy, cz - 0.6), (8.0, 5.0, 4.2), p=2.4, taper=(0.7, 1.0))
    rig.part("hull", g, F.VIOLET, finish="gloss", outline_hex=F.VIOLET_DK)
    g = Geo().blob((cx, cy, cz - 3.4), (R[0] - 2.0, R[1] - 1.0, 2.4), p=2.6)
    rig.part("hull", g, F.VIOLET_DK, finish="gloss")
    g = Geo().blob((cx - 2.0, cy - 2.0, cz + 0.6), (15.0, 5.6, 2.0), p=2.6)              # team side stripe
    rig.part("hull", g, team=True, outline=0.5)
    rig.secondary("fin", "hull", (cx - 15.0, 0, cz + 4.0), (cx - 20.0, 0, cz + 13.0), max_deg=14, gain=1.0)
    g = Geo().slab([(cx - 9.0, cz + 4.0), (cx - 17.0, cz + 15.0), (cx - 22.0, cz + 16.0), (cx - 20.0, cz + 4.0)], 0.0, 2.2)
    rig.part("fin", g, team=True)
    g = Geo().star((cx - 17.0, -1.6, cz + 9.0), 2.2, 0.9, 0.8, points=5)
    rig.part("fin", g, KC.STAR_PALE, outline=0)
    # the canopy: a light glass bubble with a dark pilot silhouette and glyph eyes on it
    canopy = Geo().blob((cx + 3.0, cy, cz + 5.4), (7.0, 4.6, 4.4), p=2.2)
    rig.part("hull", canopy, "#CFC6EA", finish="gloss", outline_hex=F.STAR_TRIM)
    pilot = Geo().blob((cx + 3.4, cy - 3.6, cz + 6.0), (3.0, 1.2, 3.0), p=2.2)
    KF.visor_face(rig, "hull", [pilot], (cx + 5.0, cz + 6.4), eye_dx=(0.0, 2.6), eye_rx=1.2, eye_rz=1.6,
                  color=KC.VIO_EYE, core=F.VIOLET_CORE, yaw_deg=YAW_DEG)
    rig.part("hull", pilot, F.VOID, outline=0.4)
    # the engine and its flame
    g = Geo().lathe([(0, 0), (4.0, 0.2), (4.2, 3.0), (3.4, 4.0)], (cx - 19.0, cy, cz), (cx - 23.0, cy, cz), segs=16)
    rig.part("hull", g, F.VIOLET_DK, finish="gloss")
    for s in ("r", "l"):
        rig.joint(f"jet_{s}", "hull", (cx - 23.0, (-1.4 if s == "r" else 1.4), cz))
        y = -1.4 if s == "r" else 1.4
        g = Geo().lathe([(3.0, 0), (2.6, 4.0), (1.4, 8.0), (0, 11.0)], (cx - 23.0, y, cz), (cx - 24.0, y, cz), segs=12)
        rig.part(f"jet_{s}", g, glow=F.MINT, outline=1.0, outline_hex="#1C8A6A")
        g = Geo().lathe([(1.4, 0), (1.2, 3.0), (0, 5.4)], (cx - 23.2, y - 0.6, cz), (cx - 24.2, y - 0.6, cz), segs=10)
        rig.part(f"jet_{s}", g, glow=F.MINT_CORE, outline=0)
    # twin laser cannons at the near wing root
    gx, gy, gz = GUN
    rig.joint("gun", "hull", GUN)
    g = Geo().blob((gx + 1.0, gy, gz + 1.2), (4.0, 2.6, 2.2), p=2.8)
    rig.part("gun", g, F.VOID_LT)
    g = Geo().capsule((gx + 2.0, gy - 1.4, gz + 0.6), (MUZZLE[0] - 1.0, gy - 1.4, gz + 0.6), 1.0)
    g.capsule((gx + 2.0, gy + 1.4, gz + 2.0), (MUZZLE[0] - 1.0, gy + 1.4, gz + 2.0), 1.0)
    rig.part("gun", g, F.VIOLET, finish="gloss", outline_hex=F.VIOLET_DK)
    g = Geo().lathe([(0.8, 0), (2.2, 0.2), (2.2, 1.0), (1.0, 1.2)], (MUZZLE[0] - 1.6, gy - 1.4, gz + 0.6), (MUZZLE[0], gy - 1.4, gz + 0.6), segs=12)
    rig.part("gun", g, glow=F.MINT, outline=0.6, outline_hex=F.VOID)
    rig.joint("flash", "gun", MUZZLE, hidden=True)
    mx, my, mz = MUZZLE
    g = Geo().blob((mx + 5.0, my - 1, mz), (5.4, 1.2, 2.2), p=2.0)
    g.blob((mx + 5.0, my + 2.0, mz + 1.4), (4.6, 1.2, 1.8), p=2.0)
    rig.part("flash", g, glow=F.MINT, outline=0)
    g = Geo().blob((mx + 3.0, my - 2, mz), (3.0, 1.0, 1.2), p=2.0)
    rig.part("flash", g, glow=F.WHITE, outline=0)
    rig.track("muzzle", "gun", MUZZLE)
    F.sparks(rig, "hull", (cx + 2.0, -8.0, cz + 4.0), color=F.MINT, size=1.0, name="sparks", seed=4)
    rig.joint("odo", "root", (0, 0, 0))
    rig.track("_foot", "odo", (0.0, 0.0, 0.0))
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _detail(rig):
    """W4: the fuselage's seams round it and along the belly with chipped edges, the near wing's flap line and the
    side stripe's joints (team-dark), the fin's stripe, a seam round the nose, bands round the engine (char space;
    decals cast at the unit's yaw)."""
    cx, cy, cz = C
    ff = FC.Face(rig, "hull", [Geo().blob(C, R, p=2.3, taper=(1.25, 0.7))], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "hull", ff, [[FW.sc(ff, x, cz + 4.6, -4.4), FW.sc(ff, x - 0.4, cz - 1.0, -6.8),
                                      FW.sc(ff, x - 0.6, cz - 3.6, -5.6)] for x in (cx + 9.0, cx - 6.0, cx - 13.0)]
                   + [[FW.sc(ff, cx + 10.0, cz - 2.8, -6.0), FW.sc(ff, cx - 14.0, cz - 3.0, -5.0)]],
                   fill=FW.LINE_ON_STAR, w=0.8)
    FW.wear(rig, "hull", ff, [(*FW.sc(ff, cx - 16.0, cz + 2.4, -4.6), 1.2, 0.6), (*FW.sc(ff, cx + 4.0, cz + 4.4, -4.8), 1.1, 0.5)],
            fill=FW.LINE_ON_STAR)
    st = FC.Face(rig, "hull", [Geo().blob((cx - 2.0, cy - 2.0, cz + 0.6), (15.0, 5.6, 2.0), p=2.6)], yaw_deg=YAW_DEG)
    FW.folds(rig, "hull", st, [[FW.sc(st, x, cz + 2.2, -7.4), FW.sc(st, x, cz - 1.0, -7.4)] for x in (cx - 9.0, cx + 5.0)],
             w=0.8, team=True)
    wf = FC.Face(rig, "hull", [Geo().blob((cx - 4.0, -WING_Y * 0.75, cz - 0.6), (10.0, 9.0, 1.4), p=2.4,
                                          rot=(0, 0, 22))], yaw_deg=YAW_DEG)
    FW.folds(rig, "hull", wf, [[FW.sc(wf, cx - 10.0, cz + 0.4, -18.0), FW.sc(wf, cx + 2.0, cz + 0.6, -14.0)]], w=0.8,
             team=True)
    fin = FC.Face(rig, "fin", [Geo().slab([(cx - 9.0, cz + 4.0), (cx - 17.0, cz + 15.0), (cx - 22.0, cz + 16.0),
                                           (cx - 20.0, cz + 4.0)], 0.0, 2.2)], yaw_deg=YAW_DEG)
    FW.folds(rig, "fin", fin, [[FW.sc(fin, cx - 12.0, cz + 5.0, -1.2), FW.sc(fin, cx - 19.0, cz + 14.0, -1.2)]], w=0.8,
             team=True)
    FW.band(rig, "hull", (cx + 15.0, cy, cz - 0.6), (8.0, 5.0, 4.2), 2.4, cz - 0.6 - 0.35, cz - 0.6 + 0.35,
            fill=FW.LINE_ON_VIOLET, taper=(0.7, 1.0))
    g = Geo()
    for x in (cx - 20.6, cx - 22.2):
        g.lathe([(0, -0.3), (4.3, -0.25), (4.3, 0.25), (0, 0.3)], (x, cy, cz), (x - 1, cy, cz), segs=16)
    rig.part("hull", g, FW.LINE_ON_VIOLET, outline=0, highlight=False)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the hull's flank; the crystal spire on the spine ahead of the tail fin as its finial; the crystal chimes
    trailing from the tail"""
    rig.mark_spot_at("token", "hull", -3.0, 23.0, 7.5, 4, "stud")
    rig.mark_spot("crest", "hull", (-4.0, -2.0, 31.0), 18.0, 7, "spire")
    rig.mark_spot_at("motion", "hull", -20.0, 26.0, 18.0, 10, "chimes", turn=-70, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, flyer: dents and scorches, a smoke trail): the near team wing, the
    star-white fuselage, the violet nose, the team fin; smoke from the engine."""
    cx, cy, cz = C
    rig.damage_spot("wing", "hull", (cx - 4.0, -WING_Y * 0.75 - 2.0, cz + 0.4), 5.0, "metal", team=True, normal=(0, -0.3, 1))
    rig.damage_spot("fuselage", "hull", (cx - 4.0, -6.8, cz + 1.0), 5.0, "metal", normal=(0, -1, 0.2))
    rig.damage_spot("nose", "hull", (cx + 15.0, -4.8, cz), 5.0, "metal", normal=(0.2, -1, 0))
    rig.damage_spot("fin", "fin", (cx - 16.0, -1.2, cz + 9.0), 5.0, "metal", team=True, normal=(0, -1, 0))
    rig.damage_spot("engine", "hull", (cx - 22.0, 0.0, cz + 2.0), 4.0, "smoke", kind="emit", normal=(-1, 0, 0.3))


TILT = {"hull": {"rx": -18.0}}


def jets(f, k=1.0, sweep=0.0):
    return {"jet_r": {"sz": [1.0, 0.82, 1.12, 0.9, 1.06, 0.86][f % 6] * k, "r": sweep},
            "jet_l": {"sz": [0.9, 1.1, 0.84, 1.05, 0.88, 1.12][f % 6] * k, "r": sweep}}


def _idle(f):
    # item 57 C4: the hover on the idle table's two uneven "breaths" (moves.IDLE_V3_KEYS): it sinks as the engine eases
    # and lifts as it pushes, rolling toward the weight key, the fin twitching a beat late and flicking on the second
    c, sh, acc = M.IDLE_V3_KEYS[f]
    lag = M.IDLE_V3_KEYS[f - 1][0]
    pose = merge(jets(f, 1.0 - 0.08 * c), {"body": {"z": -1.8 * c}, "hull": {"r": 2.5 * lag, "rx": 3.0 * sh},
                                           "fin": {"r": 8.0 * max(0.0, acc) - 3.0 * lag}})
    return merge(TILT, pose, KF.glyph("g_blink" if f == 1 else "eyes"))


SPEED = 106.25
PULSE = [1.3, 0.85, 1.22, 0.9, 1.3, 0.85, 1.22, 0.9]


def _walk(f):
    p = 2 * math.pi * f / 8
    odo, _, _ = F.walker_cycle(f, 8, SPEED * 0.25, 0.0)
    return merge(TILT, {"jet_r": {"sz": 1.2 * PULSE[f], "r": 10.0}, "jet_l": {"sz": 1.2 * PULSE[(f + 1) % 8], "r": 10.0},
                  "odo": {"x": odo}, "body": {"z": 1.0 * math.sin(p)},
                  "hull": {"r": -8.0 + 1.5 * math.cos(p), "rx": 4.0 * math.sin(p)}}, KF.glyph("g_angry"))


# the sim fires every 0.5 s: a 500 ms clip, impact at 250 ms
ATTACK_MS = [50, 60, 90, 50, 80, 90, 80]
ATTACK_IMPACT = 4
#      tilt  dip   HOLD  aim2  FIRE  kick  settle
A_R = [-6, -16, -22, -22, -20, -4, -2]
A_X = [0.5, 1.0, 1.5, 1.5, 0.0, -2.5, -0.5]
A_Z = [0.0, -0.8, -1.4, -1.4, -1.0, 1.2, 0.2]
A_Q = [0.0, -0.03, -0.05, -0.05, 0.05, -0.04, 0.0]


# aimed down (queue item 44, ageborn_art/aimed.py; W4): the hull pitches by AIM_PITCH of the turn, the guns by the rest
AIM_PITCH = 0.6
AIM_W_A = [0.0, 0.4, 0.8, 1.0, 1.0, 0.6, 0.2]
AIM_W_B = [0.0, 0.0, 0.3, 0.7, 1.0, 0.6, 0.2]


def _a_pose(f, turn=0.0):
    pose = merge(jets(f, [1, 1.1, 1.2, 1.2, 1.3, 1.15, 1.0][f]), {
        "body": dict(squash(A_Q[f]), x=A_X[f], z=A_Z[f]), "hull": {"r": A_R[f] + AIM_PITCH * turn},
        "gun": {"r": (1.0 - AIM_PITCH) * turn}, "flash": {"show": f == 4}})
    return merge(TILT, pose, KF.glyph(["g_angry", "g_angry", "g_squint", "g_squint", "g_wide", "g_angry", "g_angry"][f]))


B_RX = [-60, -150, -250, -330, -360, -360, -360]
B_X = [0.0, -0.5, -1.0, -1.0, -3.0, -4.0, -1.0]


def _b_pose(f, turn=0.0):
    pose = merge(jets(f, [1, 1.1, 1.2, 1.2, 1.3, 1.15, 1.0][f], sweep=-10.0), {
        "body": dict(squash(A_Q[f]), x=B_X[f], z=0.6 * f if f < 4 else 2.0 - 0.4 * (f - 4)),
        "hull": {"r": -4.0 + AIM_PITCH * turn, "rx": B_RX[f] % 360}, "gun": {"r": (1.0 - AIM_PITCH) * turn},
        "flash": {"show": f == 4}})
    return merge(TILT, pose, KF.glyph(["g_angry", "g_squint", "g_squint", "g_squint", "g_wide", "g_angry", "g_angry"][f]))


def _ov(seed):
    return {4: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 4.0, "r1_lu": 8.0, "n": 5, "a0": -60.0,
                 "arc": 120.0, "color": F.MINT_CORE}]}


def _hit(k):
    # item 57 C3 light (the hit table's amounts, no stretch): a tilt and a drop, a wobble back up, sparks
    h = M.HIT_V2["light"]
    a = h["amt"][k] * h["gain"]
    pose = merge(jets(k), {
        "body": dict(squash(h["q"][k]), x=-4.0 * max(a, 0), z=-4.0 * max(a, 0) + 1.5 * min(a, 0)),
        "hull": {"r": 18 * a, "rx": [6, 12, -8, 4, 0][k]}, "sparks": {"show": k == 0}})
    return merge(TILT, pose, KF.glyph("g_hurt" if k <= 1 else ("g_angry" if k == 2 else "eyes")))


# die (C11): the fall.d8 table, the runtime drops the craft (motion-runtime C11). A fighter's death, not a dive: the
# engine flames out, the wing drops and it rolls onto its side, sliding down in a shallow glide, levels off at the
# last moment and belly-lands (the runtime's squash), skidding to a stop nose down with a smoking engine
DIE_NAME = "fall.d8"
DIE_PATH = [dict(x=-2.0, z=0.0, r=4.0, rx=0.0), dict(x=-3.0, z=0.0, r=-6.0, rx=24.0),
            dict(x=-2.0, z=0.0, r=-14.0, rx=44.0), dict(x=0.0, z=0.0, r=-20.0, rx=52.0),
            dict(x=2.0, z=0.0, r=-24.0, rx=38.0), dict(x=4.0, z=0.0, r=-8.0, rx=10.0),
            dict(x=6.0, z=0.0, r=-3.0, rx=4.0), dict(x=6.0, z=0.0, r=-6.0, rx=4.0)]
DIE_DZ = [0.0, 0.0, 0.0, 0.0, 0.0, -12.6, -15.5, -14.3]   # the wreck on the ground (measured; the runtime drops the origin onto it)


def _die(k):
    d = DIE_PATH[k]
    pose = merge(M.body_about((0, 0, 22), x=d["x"], z=d["z"] + DIE_DZ[k], r=d["r"], rx=d["rx"]), {
        "jet_r": {"s": [0.6, 0.3, 0.45, 0.12, 0.01, 0.01, 0.01, 0.01][k]},
        "jet_l": {"s": [0.5, 0.4, 0.2, 0.2, 0.01, 0.01, 0.01, 0.01][k]},
        "sparks": {"show": k in (0, 2, 5)}, "fin": {"r": [10, -20, 25, -15, 20, -10, 5, 0][k]}})
    g = ["g_hurt", "g_wide", "g_spiral", "g_spiral", "g_spiral", "eyes_x", "eyes_x", "eyes_x"][k]
    return merge(pose, KF.glyph(g))


def _die_clip():
    c = M.DIE_SEQS[DIE_NAME][M.table("die", DIE_NAME)["contact"]]
    ov = {c: [M.ground_dust(2.0, size_lu=8.0, seed=97, puffs=3, spread=1.6, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=2.0, path=DIE_PATH,
                      overlays=ov)


# strafe (signatures drop 3, A18.17.18 "Dive", shape `strafe`, ART-3): the whole telegraph, from the lock to the run,
# then the rake. The view starts it when the dive is called (the sim's `dive` event) with `impactAtMs` set to the time
# left to the sim's strike, so the frames before the first burst stretch or shrink to the sim's telegraph and the burst
# (step 8) lands on the strike tick. As authored it sits at 2000 ms, the Dive Bomber's `telegraphMs` (the Strafer's
# shares the ability), so nothing stretches. The view moves the plane over the strip, so the clip never travels. The
# lock, the barrel roll in, the hold, both bursts and the kick are the attacks' own frames (no new pixels); only the
# roll-out and the wobbling dive are new.
#          lock roll  roll  roll  out   dive  wob   HOLD  FIRE  aim  FIRE  kick  settle
STRAFE_MS = [150, 200, 200, 200, 300, 350, 350, 250, 90, 60, 90, 90, 80]
STRAFE_IMPACT = 8
S_R = [None, None, None, None, -14.0, -26.0, -30.0]
S_RX = [None, None, None, None, -12.0, 4.0, -5.0]
S_Z = [None, None, None, None, 0.8, -0.6, -1.2]
S_X = [None, None, None, None, -0.5, 0.8, 1.2]


def _strafe(i):
    if i < 4:
        return _a_pose(0) if i == 0 else _b_pose(i)
    if i == 7:
        return _a_pose(2)
    if i >= 8:
        return _a_pose({8: 4, 9: 3, 10: 4, 11: 5, 12: 6}[i])
    pose = merge(jets(i, [1.2, 1.25, 1.3][i - 4], sweep=-6.0), {
        "body": dict(squash([0.0, -0.03, 0.02][i - 4]), x=S_X[i], z=S_Z[i]),
        "hull": {"r": S_R[i], "rx": S_RX[i]}})
    return merge(TILT, pose, KF.glyph(["g_angry", "g_squint", "g_squint"][i - 4]))


def _strafe_clip():
    reuse = {0: ("attack", 0), 1: ("attack_b", 1), 2: ("attack_b", 2), 3: ("attack_b", 3), 7: ("attack", 2),
             8: ("attack", 4), 9: ("attack", 3), 10: ("attack", 4), 11: ("attack", 5), 12: ("attack", 6)}
    return M.clip("strafe", [_strafe(i) for i in range(len(STRAFE_MS))], STRAFE_MS, impact=STRAFE_IMPACT, reuse=reuse,
                  extra={"holdStep": 5})


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        M.clip("attack", [_a_pose(f) for f in range(7)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=_ov(1),
               extra={"holdStep": 2}),
        M.clip("attack_b", [_b_pose(f) for f in range(7)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=_ov(2),
               extra={"holdStep": 2}),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    attack, attack_b = cl[2], cl[3]
    aimed = (AIMED.variants(RIG, attack, _a_pose, AIM_W_A, aims=("down",)) +
             AIMED.variants(RIG, attack_b, _b_pose, AIM_W_B, aims=("down",)))
    for v in aimed:
        AIMED.check_timing(attack_b if v.name.startswith("attack_b_") else attack, v)
    return M.check_variants(M.check_contract_v2(cl + aimed, attack_ms=500, attack_impact_at=0.5) + [_strafe_clip()])
