"""Gravity Sage: Cosmic Age epic Caster (CONTENT_PLAN 5.8). A levitating elder of the star legions, ~72 lu.

Look (A11, Cosmic palette): an old alien sage floating cross-legged above the ground: a bald pale lilac head with
big kind eyes, bushy star-white brows and a long star-white beard that sways; a team robe pooled over the
crossed legs with a star-white hem and specks, a violet mantle with a star-white clasp, wide team cuffs. Three
small gravity orbs (violet with white cores) circle his head on a faint ring. Under him a soft mint lift glow.

"A viewer expects a meditating wizard: he drifts along cross-legged, flings little orbs, and when he presses his
palms together the stars around him crumple inward."

Animation (ANIM_SPEC G8 hover drift, the odometer at 60 x 1.25 = 75 lu/s; the hover bob is code motion):
  idle      item 57 C4: floats cross-legged on two uneven breaths, the orbs circling, the beard lagging, calm
  walk      levitating drift: leaning 6 degrees into the motion, the robe and beard trailing, the orbs circling
  attack    ORB FLING: draws the near hand back with an orb gathering in it (the held extreme), then flings it
            forward (an arc smear, the orb leaves the hand)
  attack_b  PALMS TOGETHER: spreads both arms wide (the held extreme), then claps the palms together in front, a
            ring of crushed stars, the orb shoots from between the hands
  hit       item 57 C3 (light table): a tilt and a drop on his lift glow, the head snaps back, eyes squeezed
  die       item 57 C1 (d1.blast table, his own poses): his gravity well bursts, he is popped up out of his float,
            drops onto his crossed legs, bounces and keels over onto his back, spiral eyes, the orbs fall

W4 (the detail standard): the lap robe's and the robe top's team-dark folds, the mantle's folds, the beard's
locks, the pads' ridges, the sleeves' creases; energy damage spots (a torn robe, motes off the orbs). No
aimed clips: `aimdata` gives the orb fling and the clap as an omni emitter, as W2's Mesmerist.
"""
import math

from ageborn_art import face as FC
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_cosmic_wave as CW
from ageborn_art import kit_medieval as KM
from ageborn_art import moves as M
from ageborn_art import deaths_v3 as D3
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "gravity_sage"
GAIT_NAME = "hover"
NAME = "Gravity Sage"
HEIGHT_LU = 76
CANVAS = (300, 280)
FEET = (130, 244)
ANCHORS = {"head": (2, 78), "hitCenter": (0, 40), "muzzle": (20, 40)}
NO_RETIME = True

# W4 detail standard (look.py): the sage's lilac head is skin
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
# (r37) a clearer light-to-shadow gradient on the big smooth forms and the team robe as cloth (r28: micro 4.15 / 4.30)
LOOK_SHADE = dict(FW.SHADE_SOLDIER, gradient=2.7, cavity=0.78)
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
# (r37b) the star white a step greyer, as the Halberdier's (the beard, the brows, the hem band, the sash and the clasp
# rang the extras' highlight share to 0.1003)
STAR_W4 = "#D6D1E8"
SKIN_PALETTE = FW.skin_palette({K.STAR: STAR_W4})
MATERIAL_KINDS = FW.kinds_cosmic({CW.LILAC: "skin", CW.LILAC_DK: "skin", "team": "cloth", STAR_W4: "ceramic"})

HR = (0.0, K.ARM_Y["r"], K.HAND_Z)
HL = (0.0, K.ARM_Y["l"], K.HAND_Z)
LIFT = 13.0
ORB = (HR[0] + 2.0, HR[1] - 2.0, HR[2] + 1.0)


def _orb(rig, joint, c, r):
    x, y, z = c
    g = Geo().sphere(c, r, cuts=3)
    rig.part(joint, g, glow=CW.GLOW, outline=0.9, outline_hex=CW.VIOLET_DK)
    g = Geo().sphere((x - r * 0.3, y - r * 0.6, z + r * 0.3), r * 0.45, cuts=2)
    rig.part(joint, g, glow=CW.GLOW_CORE, outline=0)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    KC.skeleton_v3(rig, head=(1, 0, 39))
    KC.legs_v3(rig, boot=CW.VIOLET_DK, knee=None, thigh_r=4.4, team_shin=False)
    rig.trackers.pop("_foot", None)
    rig.trackers.pop("_foot_l", None)
    K.arm_parts(rig, "l", sleeve=CW.VIOLET, bracer=None, glove=CW.LILAC)
    # the robe pooled over the crossed legs (a team lap cloth on the hips), the star-white hem
    g = Geo().blob((5.0, 0, 15.0), (15.0, 13.0, 6.0), p=2.6, taper=(1.15, 0.9))
    rig.part("hips", g, team=True)
    g = Geo().blob((5.0, 0, 10.4), (16.4, 14.0, 1.6), p=2.8)
    rig.part("hips", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
    KC.specks(rig, "hips", [(10.0, 15.0, 1.0), (14.0, 12.4, 0.9), (2.0, 13.0, 0.9)], -13.4)
    # the mint lift glow under him
    rig.joint("lift", "hips", (4.0, 0, 6.0))
    g = Geo().lathe([(0, 0), (11.0, 0.2), (10.0, 1.4), (0, 1.6)], (4.0, 0, 6.6), (4.0, 0, 5.2), segs=24)
    rig.part("lift", g, glow=CW.MINT, outline=0.6, outline_hex="#1C8A6A")
    g = Geo().lathe([(8.0, 0), (6.0, 2.0), (2.0, 4.0), (0, 4.6)], (4.0, 0, 5.2), (4.0, 0, 4.0), segs=18)
    rig.part("lift", g, glow=CW.MINT_CORE, outline=0)
    # torso: team robe top with the star, a violet mantle with a clasp
    g = Geo().blob((0, 0, 28), (9.8, 9.6, 11.2), p=2.4, taper=(0.95, 1.05))
    cf = FC.Face(rig, "torso", [g])
    star = KC.starmark(cf, Geo(), KM.scr(cf, (6.0, -8.0, 27.4)), s=0.95)
    rig.part("torso", star, KC.STAR_PALE, highlight=False, outline=0)
    rig.part("torso", g, team=True)
    g = Geo().blob((0.4, 0, 21.4), (10.4, 10.2, 2.2), p=3.4)
    rig.part("torso", g, CW.STAR, outline_hex=CW.STAR_TRIM)     # (r37: satin, not gloss: the highlight share)
    g = Geo().blob((-1.0, 0, 36.0), (11.4, 12.6, 5.6), p=2.4, taper=(1.2, 0.8))
    rig.part("torso", g, CW.VIOLET, finish="matte")
    g = Geo().blob((9.6, -1.5, 35.0), (2.2, 2.8, 2.8), p=2.4)
    rig.part("torso", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
    # the head: bald lilac, kind eyes, bushy star-white brows, the beard
    head = Geo().blob((2.0, 0, 50.0), (11.2, 10.6, 12.0), p=2.2)
    KM.face2(rig, [head], CW.LILAC, 10.2, 52.0, eye_dy=(-6.6, 1.8), eye_r=(3.4, 3.2, 4.2), pupil_r=(1.5, 2.2, 2.4),
             brow=CW.STAR, brow_angry=False, brow_w=1.3, mouth_w=4.6, mouth_dz=-6.4)
    rig.part("head", head, CW.LILAC, outline_hex=CW.LILAC_DK)
    rig.secondary("beard", "head", (11.0, -5.0, 44.0), (13.0, -5.0, 30.0), max_deg=16, gain=1.2)
    g = Geo().blob((12.0, -5.0, 38.5), (4.2, 6.4, 8.0), p=2.2, taper=(0.5, 1.0), rot=(0, 8, 0))
    rig.part("beard", g, CW.STAR, outline_hex=CW.STAR_TRIM)
    g = Geo().blob((-2.0, -11.0, 50.0), (2.6, 1.6, 3.6), p=2.4)                  # ear
    rig.part("head", g, CW.LILAC, outline_hex=CW.LILAC_DK)
    # the orbiting orbs on a ring
    rig.joint("halo", "head", (0.0, 0.0, 69.0))
    g = Geo()
    for i in range(24):
        a0, a1 = 2 * math.pi * i / 24, 2 * math.pi * (i + 1) / 24
        g.capsule((15.0 * math.cos(a0), 15.0 * math.sin(a0) * 0.6, 69.0 + 3.0 * math.sin(a0)),
                  (15.0 * math.cos(a1), 15.0 * math.sin(a1) * 0.6, 69.0 + 3.0 * math.sin(a1)), 0.6, segs=6, rings=2)
    rig.part("halo", g, glow=CW.GLOW, outline=0)
    for a in (0, 120, 240):
        _orb(rig, "halo", (15.0 * math.cos(math.radians(a + 30)), 15.0 * math.sin(math.radians(a + 30)) * 0.6,
                           69.0 + 3.0 * math.sin(math.radians(a + 30))), 2.8)
    K.arm_parts(rig, "r", sleeve=CW.VIOLET, bracer=None, glove=CW.LILAC)
    for s in ("r", "l"):
        y = K.ARM_Y[s]
        g = Geo().blob((0.2, y, K.HAND_Z + 3.6), (5.2, 5.0, 3.4), p=2.4, taper=(1.2, 0.9))
        rig.part(f"fore_{s}", g, team=True, outline=0.6)
        g = Geo().blob((0.4, y - 0.3 * K.SIDE_Y[s], 37.4), (6.4, 5.6, 5.0), p=2.6)
        rig.part(f"arm_{s}", g, team=True)
    # the orb in the near hand (gathers on the hold, gone on the release)
    rig.joint("orb", "hand_r", ORB, hidden=True)
    _orb(rig, "orb", ORB, 3.6)
    rig.track("muzzle", "hand_r", ORB)
    K.star_burst(rig, "hand_r", (ORB[0] + 2.0, ORB[1], ORB[2]), size=1.0, name="flash", color=CW.GLOW, core=CW.GLOW_CORE)
    rig.joint("odo", "root", (0, 0, 0))
    rig.track("_foot", "odo", (0, 0, 0))
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _detail(rig):
    """W4: the lap robe's team-dark folds, the robe top's fold, the mantle's folds, the beard's locks (star-trim
    lines), the near pad's ridge, the sleeves' creases (char space; decals cast)."""
    lap = FC.Face(rig, "hips", [Geo().blob((5.0, 0, 15.0), (15.0, 13.0, 6.0), p=2.6, taper=(1.15, 0.9))])
    FW.folds(rig, "hips", lap, [[FW.sc(lap, x, 19.6, -11.0), FW.sc(lap, x + 1.0, 15.0, -13.4), FW.sc(lap, x + 1.6, 11.6, -13.6)]
                                for x in (-4.0, 4.0, 12.0)], w=0.8, team=True)
    top = FC.Face(rig, "torso", [Geo().blob((0, 0, 28), (9.8, 9.6, 11.2), p=2.4, taper=(0.95, 1.05))])
    FW.folds(rig, "torso", top, [[FW.sc(top, -4.6, 31.0, -8.6), FW.sc(top, -5.4, 27.0, -9.2), FW.sc(top, -4.8, 23.4, -9.0)]],
             w=0.8, team=True)
    man = FC.Face(rig, "torso", [Geo().blob((-1.0, 0, 36.0), (11.4, 12.6, 5.6), p=2.4, taper=(1.2, 0.8))])
    FW.panel_lines(rig, "torso", man, [[FW.sc(man, x, 39.6, -10.4), FW.sc(man, x + 1.0, 33.0, -12.6)] for x in (-6.0, 1.0)],
                   fill=FW.LINE_ON_VIOLET, w=0.75)
    bf = FC.Face(rig, "beard", [Geo().blob((12.0, -5.0, 38.5), (4.2, 6.4, 8.0), p=2.2, taper=(0.5, 1.0), rot=(0, 8, 0))])
    FW.panel_lines(rig, "beard", bf, [[FW.sc(bf, x, 44.0, -10.4), FW.sc(bf, x + 0.6, 38.0, -10.8), FW.sc(bf, x + 1.0, 33.0, -9.6)]
                                      for x in (10.6, 13.4)], fill=FW.LINE_ON_STAR, w=0.7)
    y = K.ARM_Y["r"]
    c = (0.4, y - 0.3 * K.SIDE_Y["r"], 37.4)
    pf = FC.Face(rig, "arm_r", [Geo().blob(c, (6.4, 5.6, 5.0), p=2.6)])
    FW.folds(rig, "arm_r", pf, [[FW.sc(pf, -4.0, 39.4, c[1] - 4.8), FW.sc(pf, 0.4, 41.0, c[1] - 5.2),
                                 FW.sc(pf, 4.6, 39.4, c[1] - 4.8)]], w=0.75, team=True)
    FW.cosmic_legs(rig, team_shin=False, boots=False)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the back of the belt, below the near arm (higher up the arm and the shoulder pad cover it), the crystal
    shards growing from the crown of the helmet, swept back, the crystal chimes hanging from the back of the helmet
    (the shards behind the sage's own halo, never round the head)"""
    rig.mark_spot_at("token", "torso", -9.0, 22.0, 7.5, 4, "stud")
    rig.mark_spot("crest", "head", (-4.0, -2.0, 60.9), 18.0, 7, "shards")
    rig.mark_spot_at("motion", "head", -5.6, 42.6, 19.0, 10, "chimes", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, energy: a flicker, motes drifting off; the cloth tears): the team lap
    robe (a strip), the robe top, the near team pad; motes off the orb ring. (r37: no mantle mark: the near pad, the
    head and the beard hide the mantle, seen 0% in idle and the attacks.)"""
    rig.damage_spot("lap", "hips", (4.0, -13.4, 14.4), 6.0, "cloth", kind="strip", team=True, normal=(0, -1, 0))
    rig.damage_spot("robe", "torso", (-3.0, -9.4, 27.0), 5.0, "cloth", team=True, normal=(0, -1, 0))
    rig.damage_spot("pauldron", "arm_r", (0.4, K.ARM_Y["r"] + 0.3 - 5.4, 37.6), 5.0, "metal", team=True,
                    normal=(0, -1, 0.2))
    rig.damage_spot("motes", "halo", (0.0, -9.0, 69.0), 4.0, "motes", kind="emit", normal=(0, 0, 1))


SIT = {"hips": {"z": LIFT}, "thigh_r": {"r": 84}, "shin_r": {"r": -160}, "foot_r": {"r": 60},
       "thigh_l": {"r": 76}, "shin_l": {"r": -150}, "foot_l": {"r": 60}}


def arms(r, l):
    a, f = K.ik2(K.SH, r)
    la, lf = K.ik2(K.SH, l)
    return merge(K.arm("r", a, f), K.arm("l", la, lf))


STANCE = merge(SIT, arms((8.0, 24.0), (8.0, 25.0)), {"torso": {"r": -2.0}})


def _halo(f, n=6, step=None):
    return {"halo": {"rz": (step or 60) * f}}


def _idle(f):
    # item 57 C4 (the idle table's two uneven breaths, moves.IDLE_V3_KEYS): he floats cross-legged, sinking a little on
    # each out-breath with the lift glow dimming, the torso leaning to the weight key, the head and the beard following
    # a beat late; eyes closed and calm, a blink on the second breath
    c, sh, acc = M.IDLE_V3_KEYS[f]
    lag = M.IDLE_V3_KEYS[f - 1][0]
    pose = merge(STANCE, _halo(f), {"hips": {"z": LIFT - 1.2 * c}, "torso": {"r": -2.0 + 1.4 * c - 1.2 * sh},
                                    "head": {"r": -2 * lag}, "lift": {"s": 1.0 - 0.08 * c}, "beard": {"r": 3 * lag}})
    return merge(pose, FC.expr("blink")) if f == 4 else pose


SPEED = 60.0
GROUND = SPEED * 1.25


def _walk(f):
    p = 2 * math.pi * f / 8
    a = GROUND * 0.5 / 4.0
    return merge(SIT, arms((6.0, 25.0), (5.0, 25.0)), _halo(f, step=45), {
        "odo": {"x": a * math.cos(p)}, "hips": {"z": LIFT + 0.6 * math.sin(2 * p)},
        "body": {"r": -6.0}, "torso": {"r": -4.0 + 1.0 * math.sin(p)}, "head": {"r": 4.0},
        "lift": {"s": 0.9 + 0.12 * math.sin(2 * p), "x": -2.0}, "beard": {"r": 0.0}})


# -- attack: orb fling (900 ms, the orb leaves at 450 ms = 0.5) -----------------------------------------
ATTACK_MS = [60, 80, 100, 160, 50, 100, 90, 90, 80, 90]
ATTACK_IMPACT = 5
A_R = [(8, 24), (2, 30), (-5, 36), (-7, 38), (4, 40), (15, 36), (14, 33), (11, 29), (9, 26), (8, 24)]
A_T = [-2, 4, 8, 10, -2, -14, -12, -6, -3, -2]
A_EXPR = [(), ("grit",), ("grit",), ("grit",), ("yell",), ("yell",), ("o",), (), (), ()]


def _a_pose(f):
    pose = merge(SIT, arms(A_R[f], (8.0, 25.0 + (3.0 if f in (2, 3) else 0.0))), _halo(f, step=30), {
        "torso": {"r": A_T[f]}, "head": {"r": -0.5 * A_T[f]}, "orb": {"show": f in (1, 2, 3, 4), "s": [1, 0.6, 0.9, 1.15, 1.1, 1, 1, 1, 1, 1][f]},
        "flash": {"show": f == 5}, "body": {"r": [0, 2, 4, 5, 0, -6, -5, -2, 0, 0][f]},
    })
    return merge(pose, FC.expr(*A_EXPR[f])) if A_EXPR[f] else pose


def _arc(frm):
    return {"kind": "arc", "joint": "orb", "inner": (ORB[0] - 4.0, ORB[1], ORB[2]), "outer": ORB, "color": CW.GLOW,
            "white": 0.35, "taper": 0.3, "lines": 2, "from": frm, "t0": 0.0, "t1": 1.0}


def _attack_clip():
    ov = {3: CW.rings_fx("orb", ORB, (5.0, 8.0), CW.GLOW_CORE, -180.0, 180.0), 4: FW.smear_soft(_arc(3), band=0.5),
          5: CW.fire_fx("hand_r", (ORB[0] + 2.0, ORB[1], ORB[2]), CW.GLOW_CORE, a0=-40.0)}
    return M.clip("attack", [_a_pose(f) for f in range(10)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  extra={"holdStep": 3})


# -- attack B: palms together ---------------------------------------------------------------------------
B_R = [(8, 24), (2, 34), (-6, 40), (-8, 41), (6, 38), (13, 33), (13, 32), (11, 29), (9, 26), (8, 24)]
B_L = [(8, 25), (6, 36), (4, 44), (3, 46), (10, 40), (13, 34), (13, 33), (11, 29), (9, 26), (8, 25)]
B_T = [-2, 6, 12, 14, 2, -10, -10, -6, -3, -2]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    pose = merge(SIT, arms(B_R[f], B_L[f]), _halo(f, step=45), {
        "torso": {"r": B_T[f]}, "head": {"r": -0.4 * B_T[f]}, "hips": {"z": LIFT + [0, 1, 3, 4, 2, -1, -1, 0, 0, 0][f]},
        "flash": {"show": f == 5}, "halo": {"s": [1, 1.05, 1.15, 1.2, 1.0, 0.7, 0.8, 0.9, 1.0, 1.0][f], "rz": 45 * f},
    })
    return merge(pose, FC.expr(*A_EXPR[f])) if A_EXPR[f] else pose


def _crush():
    # (r37: the rings in the glow, not its white core: r28's clap frames rang the extras' highlight share to 0.110)
    return [{"kind": "rings", "joint": "hand_r", "point": (ORB[0] + 1.0, ORB[1], ORB[2]), "radii_lu": (6.0, 12.0),
             "a0": -180.0, "a1": 180.0, "color": CW.GLOW},
            {"kind": "burst", "joint": "hand_r", "point": (ORB[0] + 1.0, ORB[1], ORB[2]), "r0_lu": 13.0, "r1_lu": 8.0,
             "n": 8, "a0": 0.0, "arc": 360.0, "color": CW.GLOW_CORE}]


def _attack_b():
    ov = {3: CW.rings_fx("torso", (2.0, -10.0, 44.0), (10.0, 15.0), CW.GLOW, -180.0, 180.0), 5: _crush()}
    return M.clip("attack_b", [_b_pose(f) for f in range(10)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse={0: ("attack", 0), 9: ("attack", 9)}, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light (the hit table's amounts, no stretch): a tilt and a drop on his lift glow, the head snaps back,
    # the beard whips a beat behind
    h = M.HIT_V2["light"]
    a = h["amt"][k] * h["gain"]
    # (push 21: a smaller head snap, so the halo swings less wide)
    pose = merge(STANCE, {"head": {"r": 7 * a}, "torso": {"r": 6 * a}, "beard": {"r": 10 * M.HIT_V2["light"]["amt"][k - 1]},
                          "lift": {"s": 1.0 - 0.3 * max(a, 0)}},
                 M.body_about((0, 0, 30), x=-4.0 * max(a, 0), z=-4.0 * max(a, 0), r=6 * a, q=h["q"][k]))
    return merge(pose, FC.expr("squeeze", "grit") if k <= 1 else FC.expr("o") if k == 2 else {})


# die (C1, C10): the "d1.blast" table with his own poses, not a standing body's: his own gravity well bursts under
# him, he flinches from the flash, is popped up out of his float with the arms flung out, his lift glow gone, drops
# onto his crossed legs (contact, squash), bounces once and keels over backward onto his back, the orbs dropping
# round him
DIE_NAME = "d1.blast"
DIE_PATH = [dict(x=-1.0, z=-2.0, r=-6.0, q=-0.10), dict(x=-4.0, z=3.0, r=10.0, q=0.06),
            dict(x=-7.0, z=7.0, r=18.0, q=0.02), dict(x=-10.0, z=4.0, r=24.0, q=0.0),
            dict(x=-11.0, z=-LIFT, r=12.0, q=-0.18), dict(x=-11.5, z=-LIFT + 1.5, r=8.0, q=0.05),
            dict(x=-12.0, z=-LIFT, r=32.0, q=0.0), dict(x=-12.0, z=-LIFT, r=52.0, q=-0.03)]
DIE_DZ = [0.0, 0.0, 0.0, 0.0, -8.5, -7.8, -4.7, -3.6]      # the seat and the back on the ground (measured)
FLING = [0.2, 1.0, 0.9, 0.6, 0.1, 0.3, 0.2, 0.0]


def _die(k):
    d = DIE_PATH[k]
    fl = FLING[k]
    pose = merge(STANCE, arms((8.0 + 14 * fl, 24.0 + 14 * fl), (8.0 - 10 * fl, 25.0 + 16 * fl)), {
        "head": {"r": [6, -10, -8, 0, 10, 4, -6, -10][k]}, "beard": {"r": 24 * fl},
        "lift": {"s": [1.4, 0.6, 0.2, 0.05, 0.05, 0.05, 0.05, 0.05][k]},
        "halo": {"z": [0, 0, 0, -10, -24, -30, -34, -36][k], "s": [1.0, 0.85, 0.7, 0.6, 0.55, 0.5, 0.5, 0.5][k],   # (push 21) the halo shrinks as his power goes
                 "rz": 60 * k}},
        M.body_about((0, 0, 30), x=d["x"], z=d["z"] + DIE_DZ[k], r=d["r"], q=d["q"]))
    e = ("squeeze", "grit") if k == 0 else (("o",) if k < 4 else ("spiral", "tongue"))
    return merge(pose, FC.expr(*e))


def _die_clip():
    c = D3.contact_pose(DIE_NAME)
    # (push 21: a smaller burst and a lower jolt keep the first frames inside the sheet's +2%)
    ov = {0: [{"kind": "burst", "joint": "root", "point": (0.0, 0.0, LIFT + 4.0), "r0_lu": 5.0, "r1_lu": 10.0, "n": 7,
               "a0": 0.0, "color": "#C9A6FF"}],
          c: [M.ground_dust(-8.0, size_lu=10.0, seed=96, puffs=3, spread=1.4, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=-8.0, path=DIE_PATH,
                      overlays=ov, seq=D3.seq(DIE_NAME))


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=900, attack_impact_at=0.5))
