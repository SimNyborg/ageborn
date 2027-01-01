"""Herald: Medieval Age rare support, shield beacon (CONTENT_PLAN 5.3). Trumpet (proj.note), ~66 lu.

Look (A11, PLAN.md): a proud, rosy-cheeked herald with a pointed chin and a neat fringe, in a plumed
team beret, a team tabard quartered with parchment (a parchment bear paw on the team quarter), a
puffed parchment collar, slate hose and pointed shoes. She holds a long straight brass-coloured (low
saturation) trumpet in the near hand with a square team banner hanging from it (its own joint, it
flutters), and a rolled parchment proclamation in the far hand.

"A viewer expects her to raise a trumpet and blast a fanfare, and to march proudly."

Animation (ANIM_SPEC G1 march, appendix B for a horn: level blast, raised fanfare):
  idle      moves.idle_v3 (item 57 C4): reads down the proclamation on the first breath; on the second she draws
            herself up and clears her throat (the trumpet lifts to her chest), then lets it settle
  walk      walk v3 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), a proud high-knee
            march: the trumpet held upright at her chest, the banner swinging a frame late
  attack    LEVEL BLAST: lifts the trumpet to her lips, leans back and fills her cheeks (the held
            extreme; a hold loop with a cheek wobble while the sim wind-up lasts), then leans in and
            blasts a note straight ahead (rings at the bell; the note leaves `muzzle`)
  attack_b  RAISED FANFARE: tips the trumpet high toward the sky on her toes and blasts a fanfare
  hit       moves.hit_v2 light (C3): knocked back, the plume flops, the trumpet jolts
  die       deaths_v3 "d1.reel" (C1, C10): the blow spins her round to face the viewer, the trumpet swinging wide and
            the banner wrapping after it, her knees go, a sway, then she topples over sideways onto her side

Detail standard (art round W2, Track MEDIEVAL): the tabard's lower back quarter and the skirt's back half team-dark
(the quartering in two tones), pleats down the skirt, the ruff's puffs in two parchments, the banner's fringe
team-dark and its paw whole, a polished rim on the trumpet's bell. Aimed at flyers (queue item 44): the level blast A
up about 45 and 70 degrees, the raised fanfare B (48.7 degrees) up about 70 (aimed.py on the trumpet: she tips it up
and leans back, the mouthpiece kept at her lips). Damage spots: the tabard, the banner, the beret, a strip torn from
the skirt.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "herald"
GAIT_NAME = "biped"
NAME = "Herald"
HEIGHT_LU = 66
CANVAS = (300, 256)
FEET = (112, 224)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 31), "muzzle": (40, 42)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval youth as a young herald, a woman (owner item 55: a few women per age,
# on cards whose text uses no pronoun): a pointed chin, a snub nose in the air, proud lids under arched brows, a lash
# line, a smirk, her neat black fringe and a braid swinging out from under the beret, rosy cheeks; a lean build
HEAD_TYPE = H.card("medieval", "youth", jaw="pointed", nose="snub", eyes="round", lid=0.36, brow="arched",
                   look=(0.2, 0.45), lash=True, mouth="smirk", marks=(), hair="braid", hair_col="black",
                   hair_tie="#E8DFC8", tone="rosy")
BUILD = "lean"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#EBC4A0", "#8A6E58")
CHEEK = "#E2AE9E"
HOSE = "#626A74"
SHOE = "#4E4035"
BRASS = "#C9B78E"
BRASS_DK = "#8F8064"
PARCH = "#E8DFC8"
PARCH_DK = "#C9BDA0"
BRASS_HI = "#E6D9B4"      # the bell's polished rim

# the detail standard (art round W2): the soldier's lifts; cloth, brass and parchment apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", CHEEK: "skin", HAIR: "fur", HOSE: "cloth", SHOE: "leather", BRASS: "bronze",
                           BRASS_DK: "bronze", BRASS_HI: "bronze", PARCH: "cloth", PARCH_DK: "cloth", "#3E332B": "leather",
                           "team": "cloth"})

SH = (0.0, B.SHOULDER_Z)
MP = (13.6, -5.0, 41.6)               # the trumpet mouthpiece at the lips (rest, character space)
TLEN = 30.0
GRIP_D = 12.0                         # the near hand holds the tube this far from the mouthpiece
BELL = (MP[0] + TLEN + 2.0, MP[1], MP[2])


def _beret(rig, joint):
    g = Geo().blob((0.0, 0.0, 57.6), (13.4, 13.0, 5.4), p=2.2, rot=(0, 10, 0))
    rig.part(joint, g, team=True)
    g = Geo().lathe([(11.2, -0.8), (11.8, 0.0), (11.2, 0.8)], (1.0, 0.0, 55.2), segs=24)
    rig.part(joint, g, PARCH_DK, outline=0.5)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    # pointed shoes on the v3 legs
    K.legs_v3(rig, HOSE, SHOE, cuff=PARCH_DK)
    for s in ("r", "l"):
        y = B.LEG_Y * B.SIDE_Y[s]
        g = Geo().lathe([(2.0, 0), (0, 4.0)], (6.6, y, 1.8), (10.0, y, 3.2), segs=8)
        rig.part(f"foot_{s}", g, SHOE if s == "r" else "#3E332B", outline=0.5)

    # torso: a quartered tabard (team front, parchment quarters), a parchment collar, a belt
    g = Geo().blob((0, 0, 27.4), (10.6, 9.8, 11.6), p=2.3, taper=(1.1, 0.95))
    tface = F.Face(rig, "torso", [g])
    rig.part("torso", g, team=True)
    g2 = Geo()
    c = tface.hit(9.0, 23.0)
    tface.decal(g2, c, [(-4.0, -6.0), (2.6, -6.0), (2.6, 0.0), (-4.0, 0.0)], 0.4)
    rig.part("torso", g2, PARCH, highlight=False, outline=0)
    g = MW.paw(tface, Geo(), (3.0, 30.0), s=1.0)        # W2: the paw whole
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    # W2: the quartering in two tones: the lower back quarter team-dark (the parchment quarter is the lower front)
    MW.panel(rig, "torso", tface, [(-9.8, 23.0), (5.0, 23.0), (5.0, 16.6), (-9.2, 16.6)], depth=0.25)
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.6, 0, 14.8), (11.6, 10.6, 4.8), p=2.7, taper=(1.12, 1.0))
    for x, y in ((9.0, -7.0), (1.0, -11.0), (-7.0, -9.0)):
        g.lathe([(2.2, 0), (0, -3.4)], (x, y, 11.6), segs=8)
    hface = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    # W2: the skirt's back half team-dark (the quarter above runs on down), pleats down its front half
    MW.panel(rig, "hem", hface, [(-10.6, 18.6), (2.6, 18.6), (2.6, 11.0), (-10.0, 11.0)], depth=0.25)
    MW.folds(rig, "hem", hface, [[(x, 18.0), (x + 0.6, 11.4)] for x in (5.0, 8.6)], w=1.3)
    g = Geo().blob((0.4, 0, 20.6), (11.4, 10.4, 1.6), p=3.2)
    rig.part("torso", g, SHOE)
    g, gd = Geo(), Geo()
    for k in range(8):   # puffed collar (W2: every other puff in the darker parchment, a ruff's folds)
        t = math.radians(-160 + 40 * k)
        (gd if k % 2 else g).blob((1.0 + 9.6 * math.cos(t), 10.0 * math.sin(t), 37.4), (3.4, 3.4, 2.6), p=2.0)
    rig.part("torso", g, PARCH)
    rig.part("torso", gd, PARCH_DK)

    # head: rosy cheeks, a pointed chin, a neat fringe, a plumed team beret
    hair = Geo().blob((-3.0, 0, 51.0), (9.6, 10.6, 5.4), p=2.2)
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.0), r=(11.0, 10.4, 11.0), cx=11.8, cz=48.8,
           nose=(13.4, -0.6, 45.8), eye_r=(3.6, 3.3, 4.2), mouth_x=12.4, mouth_dz=-7.2, capped=True, extra_geos=[hair])
    rig.part("head", hair, HAIR, finish="hair")
    for y in (-6.6, 6.2):
        g = Geo().blob((10.6, y, 44.2), (2.6, 2.6, 2.1), p=2.0)
        rig.part("head", g, CHEEK, highlight=False, outline=0)
    rig.joint("cheeks", "head", (11.0, 0, 43.6), hidden=True)     # puffed cheeks for the blast
    g = Geo()
    for y in (-5.8, 5.4):
        g.blob((11.4, y, 43.2), (4.4, 3.8, 3.6), p=2.0)
    rig.part("cheeks", g, CHEEK, outline=0.4)
    rig.joint("beret", "head", (1.0, 0, 56.0))
    _beret(rig, "beret")
    rig.secondary("plume", "beret", (-6.0, -6.0, 59.0), (-20.0, -6.0, 64.0), max_deg=16, gain=1.2)
    g = Geo().blob((-13.0, -6.6, 60.4), (9.0, 1.0, 1.8), p=2.0, rot=(0, 8, 0))
    rig.part("plume", g, PARCH_DK, outline=0.8)

    for s in ("r", "l"):
        B.arm_parts(rig, s, None, hand=SKIN, team_sleeve=True, cuff=PARCH)
    # the proclamation scroll in the far hand
    lx, ly, lz = 0.0, B.ARM_Y["l"], B.HAND_Z
    g = Geo().capsule((lx + 2.0, ly - 3.0, lz - 4.0), (lx + 2.0, ly - 3.0, lz + 7.0), 2.0)
    rig.part("hand_l", g, PARCH, outline=0.6)
    g = Geo().capsule((lx + 2.0, ly - 3.0, lz + 6.4), (lx + 2.0, ly - 3.0, lz + 8.4), 2.4)
    rig.part("hand_l", g, PARCH_DK, outline=0.5)

    # the trumpet on its own joint (modelled at the lips along +x) with its hanging team banner
    rig.joint("trumpet", "torso", MP)
    mx, my, mz = MP
    g = Geo().capsule((mx, my, mz), (mx + TLEN - 6.0, my, mz), 0.9)
    rig.part("trumpet", g, BRASS, finish="gloss")
    g = Geo().lathe([(1.0, 0), (1.6, TLEN * 0.4), (3.0, TLEN * 0.75), (5.4, TLEN * 0.95), (5.8, TLEN * 1.02)],
                    (mx + TLEN - 8.0, my, mz), (mx + TLEN + 2.0, my, mz), segs=18)
    rig.part("trumpet", g, BRASS, finish="gloss")
    g = Geo().lathe([(1.4, 0), (1.4, 1.2)], (mx - 0.6, my, mz), (mx + 0.8, my, mz), segs=10)
    g.sphere((mx + 9.0, my, mz), 1.6, cuts=2).sphere((mx + 18.0, my, mz), 1.6, cuts=2)
    rig.part("trumpet", g, BRASS_DK, finish="gloss", outline=0.5)
    # W2: the bell's rim rolled and polished (the brass carries a clear highlight band)
    g = Geo().lathe([(5.2, TLEN * 1.02 - 1.0), (6.1, TLEN * 1.02 - 0.2), (6.1, TLEN * 1.02 + 0.4), (5.4, TLEN * 1.02 + 0.8)],
                    (mx + TLEN - 8.0, my, mz), (mx + TLEN + 2.0, my, mz), segs=18)
    rig.part("trumpet", g, BRASS_HI, finish="gloss", outline=0.5)
    rig.secondary("banner", "trumpet", (mx + 9.0, my - 0.6, mz - 0.6), (mx + 13.0, my - 0.6, mz - 14.0),
                  max_deg=12, gain=1.2)
    bn = Geo().slab([(mx + 8.0, mz - 1.0), (mx + 21.0, mz - 1.0), (mx + 21.0, mz - 13.0), (mx + 14.5, mz - 16.0),
                     (mx + 8.0, mz - 13.0)], my - 1.0, 1.0)
    bface = F.Face(rig, "banner", [bn])
    rig.part("banner", bn, team=True, outline=0.6)
    g = MW.paw(bface, Geo(), K.scr(bface, (mx + 14.5, my - 1.6, mz - 6.4)), s=0.95)    # W2: the paw whole
    rig.part("banner", g, PARCH, highlight=False, outline=0)
    # W2: the banner's swallowtail fringe team-dark (two tones)
    MW.panel(rig, "banner", bface, [K.scr(bface, (mx + dx, my - 1.6, mz + dz)) for dx, dz in
                                    ((8.6, -11.4), (20.4, -11.4), (20.4, -12.8), (14.5, -15.4), (8.6, -12.8))], depth=0.25)
    rig.track("muzzle", "trumpet", BELL)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (1.68, 47.36))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of her trumpet arm, the bear paw on her beret in front of its team plume and the mantling from the
    beret's back."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour", team=True)
    rig.mark_spot("crest", "beret", (4.0, -2.0, 65.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "beret", -10.0, 59.0, 22.0, 10, "mantling", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the tabard's back, the banner,
    the beret, a strip torn from the skirt."""
    rig.damage_spot_at("tabard", "torso", -7.5, 29.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("banner", "banner", 27.0, 30.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("beret", "beret", -4.0, 60.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("hem", "hem", -4.0, 13.5, 8.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def tpt(px, pz, deg):
    """The trumpet's mouthpiece at (px, pz) in torso space pointing `deg`; the near hand on the tube."""
    pose = {"trumpet": {"x": px - MP[0], "z": pz - MP[2], "r": deg}}
    gx = px + GRIP_D * math.cos(math.radians(deg))
    gz = pz + GRIP_D * math.sin(math.radians(deg))
    a, f = B.ik2(SH, (gx, gz - 1.0))
    pose.update(B.arm("r", a, f))
    return pose


LIPS = (MP[0], MP[2])
LOW = (6.0, 22.0, 70.0)                     # at rest: held upright at her hip, the bell up
STANCE = merge(tpt(*LOW), B.arm("l", -70, 0), {"torso": {"r": -1}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): reads down the proclamation through the first breath (the scroll lifts, the head
    # dips to it); on the second she draws herself up and clears her throat (key 4: the trumpet lifts to her chest,
    # the chin up), then lets it sink (key 5)
    rd = [0.3, 0.8, 1.0, 0.5, 0.2, 0.3][f]
    ahem = [0.0, 0.0, 0.0, 0.2, 1.0, 0.3][f]

    def extra(ctx):
        return merge(tpt(LOW[0] + 2.0 * ahem, LOW[1] + 6.0 * ahem + 0.5 * ctx["c"], LOW[2] - 8 * ahem),
                     B.arm("l", -70 + 40 * rd, 0 + 50 * rd),
                     {"head": {"r": -5 * rd + 6 * ahem}, "torso": {"r": 3 * ahem},
                      "banner": {"r": 4 * ctx["c"] - 6 * ahem}, "plume": {"r": 3 * ctx["c"] + 4 * ahem}})
    pose = M.idle_v3(f, {"torso": {"r": -1}}, extra=extra, face_blink=F.expr("blink"), blink=1)
    if f == 4:
        pose = merge(pose, F.expr("o"))
    return pose


SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, lift=7.5)
CARRY = (8.0, 26.0, 84.0)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(tpt(CARRY[0], CARRY[1] + 0.6 * lag, CARRY[2] + 4 * lag),
                     {"banner": {"r": 8 * lag}, "plume": {"r": 6 * lag}, "hem": {"r": 4 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -2}}, GAIT, legs=LEGS, lean=-4.0, twist=5.0, nod=3.0,
                     arms={"l": K.ArmChain("l")}, arm=30.0, elbow=(40.0, 70.0), extra=extra, report=report)


# attack: moves.SMALL_MELEE_MS (680 ms, impact 290); the hold (step 3) loops with the wobble (step 2)
#         read  lift  raise HOLD wobble lead BLAST over  lower settle settle
A_T = [(6, 22, 70), (10, 32, 40), (13.0, 41.6, 10), (13.0, 41.6, 14), (13.0, 41.6, 8), (13.0, 41.6, 2),
       (13.0, 41.6, -2), (13.0, 41.6, 0), (10, 32, 40), (7, 24, 62), (6, 22, 70)]
A_LEAN = [-1, 2, 6, 10, 8, -4, -10, -8, -2, 0, -1]
A_X = [0.0, -0.5, -1.5, -2.5, -2.0, 1.0, 3.0, 3.0, 1.5, 0.5, 0.0]
A_Q = [0.0, 0.0, -0.02, -0.05, -0.04, 0.04, 0.08, 0.02, -0.02, 0.0, 0.0]
A_THR = [0, 2, 4, 6, 6, 12, 18, 16, 8, 2, 0]
A_THL = [0, -2, -4, -6, -6, -10, -14, -12, -6, -2, 0]


# aimed blasts at flyers (queue item 44; aimed.py on the trumpet, whose +X is its axis): a turn of `aim` degrees tips
# the trumpet up and leans her back with her head following, the mouthpiece kept at her lips; the feet stay planted
# (B's tiptoe belongs to its own fanfare). The lift rises into the aim, the hold and the blast are fully aimed.
AIM_LEAN = 0.12           # torso r per degree of aim (positive leans back)
AIM_HEAD = 0.25           # head r per degree, on top of the lean
#        read lift raise HOLD wobble lead BLAST over lower settle settle
AIM_W = [0.0, 0.35, 1.0, 1.0, 1.0, 1.0, 1.0, 0.75, 0.3, 0.0, 0.0]
HEAD_C = (1.0, 38.0)      # the head joint (torso space x, z)
A_HEAD = [0, 2, 4, 6, 5, -2, -4, -3, 0, 0, 0]


def _lips_shift(h0, dh):
    """How far the lips move (torso space) when the head turns on from h0 to h0 + dh degrees about its joint."""
    lx, lz = LIPS[0] - HEAD_C[0], LIPS[1] - HEAD_C[1]

    def at(h):
        r = math.radians(h)
        return lx * math.cos(r) - lz * math.sin(r), lx * math.sin(r) + lz * math.cos(r)
    (ax, az), (bx, bz) = at(h0), at(h0 + dh)
    return bx - ax, bz - az


def _attack_pose(f, up=0.0, aim=0.0):
    px, pz, deg = A_T[f]
    playing = 2 <= f <= 7
    if playing:
        deg += up
    head = (0.6 * up if playing else 0) + A_HEAD[f]
    if aim:
        deg += aim
        if playing:     # the mouthpiece stays at the lips as the head tips up
            dx, dz = _lips_shift(head, AIM_HEAD * aim)
            px, pz = px + dx, pz + dz
    pose = merge(tpt(px, pz, deg), B.arm("l", -60, 10), {
        "torso": {"r": A_LEAN[f] + (6.0 * up / 50.0 if playing else 0) + AIM_LEAN * aim},
        "head": {"r": head + AIM_HEAD * aim},
        "thigh_r": {"r": A_THR[f]}, "thigh_l": {"r": A_THL[f]},
        "cheeks": {"show": f in (3, 4, 5)},
        "banner": {"r": [0, 4, 6, 8, 6, -6, -14, -8, 2, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=A_X[f], q=A_Q[f]))
    if up and playing:
        pose = merge(pose, {"foot_r": {"r": -14}, "foot_l": {"r": -16}}, M.body_about((0, 0, 22), z=1.5))
    if f in (3, 4):
        pose = merge(pose, F.expr("squeeze"))
    elif f in (6, 7):
        pose = merge(pose, F.expr("squeeze"), {"brow": {"z": -0.8}})
    return pose


def _ov(up=0.0):
    return {
        6: [{"kind": "rings", "joint": "trumpet", "point": BELL, "radii_lu": (6.0, 10.0, 14.0), "a0": -60.0,
             "a1": 60.0, "color": "#FFF4D6"}],
        7: [{"kind": "rings", "joint": "trumpet", "point": BELL, "radii_lu": (12.0, 17.0), "a0": -50.0,
             "a1": 50.0, "color": "#FFF4D6"}],
    }


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, overlays=_ov(), extra={"holdStep": 3, "holdLoop": [2, 3]})


def _attack_b():
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_attack_pose(f, up=52.0) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, overlays=_ov(52.0), reuse=reuse,
                  extra={"holdStep": 3, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 light: knocked back and down, the plume flops, the trumpet jolts in her hand
    def recoil(a):
        return merge(tpt(LOW[0] - 1.0 * a, LOW[1] - 1.5 * a, LOW[2] + 12 * a),
                     {"plume": {"r": -12 * a}, "banner": {"r": 8 * a}, "hem": {"r": -5 * a}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "trumpet")}
    return K2.hit_v2(k, base, extra=recoil, face_hurt=F.expr("squeeze", "o"))


# die (C1, C10): deaths_v3 "d1.reel": the blow spins her round to face the viewer, the trumpet swinging out wide and
# the banner wrapping after it, her knees go, a sway, and she topples over sideways onto her side, the trumpet laid
# down beside her
DIE_NAME = "d1.reel"
DIE_CZ, DIE_LIE = 26.0, 9.0
#        struck spun  turn  face  sway  over  CONTACT lie
# Item 57 (REV-MOTION nit): on "over" (key 5) the trumpet swings on past her hip toward the viewer, bell low by her
# knees, instead of pointing straight down, where its bell ran off the bottom of the canvas
D_TPT = [(6, 22, 80), (9, 28, 40), (10, 30, 45), (8, 26, 35), (6, 22, 10), (10, 30, -130), (10, 20, -84),
         (10, 20, -86)]
D_BAN = [6, 30, 40, 20, 10, -10, -20, -20]


def _die(k):
    def extra(kk, ctx):
        return merge(tpt(*D_TPT[kk]), {"banner": {"r": D_BAN[kk]}, "plume": {"r": 14 * ctx["flail"]},
                                       "hem": {"r": -6 * ctx["knees"]}})
    base = {j: v for j, v in STANCE.items() if j not in ("arm_r", "fore_r", "trumpet")}
    return D3.biped(k, DIE_NAME, base, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=("arm_r", "fore_r"))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {6: [M.ground_dust(land, size_lu=8.5, seed=93, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed at flyers (they go to the extras sheet): the level blast up about 45 and 70 degrees; the raised fanfare
    # already blasts 48.7 degrees up, so only up about 70
    aimed_a = AIMED.variants(RIG, attack, lambda f, t: _attack_pose(f, aim=t), AIM_W, aims=("up45", "up70"))
    aimed_b = AIMED.variants(RIG, attack_b, lambda f, t: _attack_pose(f, up=52.0, aim=t), AIM_W, aims=("up70",))
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b
    return M.check_variants(M.check_contract_v2(cl))
