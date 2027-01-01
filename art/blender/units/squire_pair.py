"""Squires: Medieval Age common infantry pair (CONTENT_PLAN 5.3, X0 M1 squad). Practice sword, ~64 lu.

One card trains two squires; this sheet is one squire (the game plays the two desynchronised).

Look (A11, PLAN.md): an eager young squire with big bright eyes, freckles and a mop of hair
poking out under a round steel pot helmet that is a size too big (it wobbles on its own joint),
a quilted team gambeson with team sleeves, a parchment belt cord, grey-brown hose and scuffed
boots. He holds a wooden practice sword (pale wood, a leather grip, a dark crossguard) in the
near hand and a small round team buckler with a wooden rim and an iron boss in the far hand.
No moustache, no tabard and no kite shield: he reads smaller and greener than the Footman.

"A viewer expects him to lunge and jab like a fencing pupil, and to jog along eagerly."

Animation (ANIM_SPEC G1, appendix B for a sword: lunge thrust, overhead chop, rising slash):
  idle      moves.idle_v3 (item 57 C4): up on his toes, then twirls the practice sword; the pot helmet wobbles
  ready     (C6) the sword out front at the foe's chest, bouncing on his toes
  walk      walk v3 bounce jog at ground speed (card 80 x 1.25 = 100 lu/s) with an extra hop on
            the UP frames: the sword sloped back on his shoulder, the buckler arm pumping
  attack    FENCING LUNGE-JAB: settles back on the rear leg with the sword drawn back at the hip
            pointing forward (the held extreme), then a long lunge, the arm fully extended
            (a thrust streak), the helmet slides forward; he recovers to the guard
  attack_b  OVERHEAD CHOP: rises on his toes with the sword straight up over his head, then
            chops down in front (an arc smear)
  attack_c  RISING SLASH: crouches low with the sword trailing behind his knee, then whips a
            rising diagonal cut up to the front, ending on his toes
  hit       moves.hit_v2 light (C3): the helmet clanks down over his eyes
  die       D1 v2 "trip" (C10): stumbles on forward, trips and dives flat onto his front; the helmet flies on
            ahead (C7)
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "squire_pair"
GAIT_NAME = "biped"
NAME = "Squires"
HEIGHT_LU = 64
CANVAS = (280, 232)
FEET = (104, 206)
ANCHORS = {"head": (2, 62), "hitCenter": (0, 30)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval youth (a small soft chin, a button nose, big bright eyes,
# freckles) under the too-big pot helmet, eyes on the enemy: the green recruit, a lean build
HEAD_TYPE = H.card("medieval", "youth", hair="mop", mouth="smile", eyes="round", eye_shape="oval", pupil_k=1.3,
                   look=(0.3, -0.1), brow="worried", brow_dz=0.6, hair_col="flax",
                   tone="umber")
BUILD = "lean"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#EBC4A0", "#7B6150")
STEEL = "#A7B0BB"
STEEL_DK = "#5E6670"
HOSE = "#6E6A5E"
BOOT = "#6B5647"
LEATHER = "#5E4A3C"
WOOD = "#C8AE86"
WOOD_DK = "#8A7158"
PARCH = "#E8DFC8"
IRON = "#7C8590"

# the detail standard (art round W2): the gambeson quilted in team-dark channels down its body and skirt (padded
# cloth in two tones), the buckler quartered (two team-dark quarters), a polished band round the pot helmet's crown
STEEL_HI = "#D9DFE6"
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", HAIR: "fur", STEEL: "iron", STEEL_DK: "iron",
                           STEEL_HI: "iron", HOSE: "cloth", BOOT: "leather", LEATHER: "leather", WOOD: "wood",
                           WOOD_DK: "wood", PARCH: "cloth", IRON: "iron", "team": "cloth"})

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand (practice sword)
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)   # far hand (buckler)
BLADE = 30.0
HELM_C = (1.0, 0.0, 56.0)             # pot helmet pivot (it wobbles and pops off)
SWORD_TIP = (HR[0], HR[1], HR[2] + 5.0 + BLADE)
SWORD_IN = (HR[0], HR[1], HR[2] + 5.0 + BLADE * 0.4)


def _helm(rig, joint):
    """Round pot helmet, a size too big: a steel bowl with a rolled rim and a rivet band."""
    g = Geo().blob((1.0, 0.0, 55.6), (13.2, 13.0, 11.6), p=2.1)
    g.clip((0, 0, 52.6), (0, 0, -1))
    rig.part(joint, g, STEEL, finish="metal")
    # W2: a polished band round the crown (the bowl's own shape 0.35 lu proud, cut to 1.6 lu)
    g = Geo().blob((1.0, 0.0, 55.6), (13.55, 13.35, 11.95), p=2.1)
    g.clip((0, 0, 62.4), (0, 0, 1))
    g.clip((0, 0, 60.8), (0, 0, -1))
    rig.part(joint, g, STEEL_HI, finish="metal", outline=0.4)
    g = Geo().lathe([(12.6, -1.0), (13.8, -0.4), (13.8, 0.6), (12.6, 1.2)], (1.2, 0.0, 53.0), segs=28)
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0.6)
    g = Geo()
    for a in (-160, -125, -90, -55, -20):
        r = math.radians(a)
        g.sphere((1.2 + 13.3 * math.cos(r), 13.1 * math.sin(r), 55.0), 1.1, cuts=2)
    rig.part(joint, g, IRON, finish="metal", outline=0)
    g = Geo().capsule((1.0, 0.0, 66.4), (1.0, 0.0, 68.0), 1.8)   # a little knob on top
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0.6)


def _sword(rig, joint, base):
    hx, hy, hz = base
    g = Geo().lathe([(0, -4.6), (1.9, -4.3), (2.1, -0.8), (1.8, 3.4), (0, 3.8)], (hx, hy, hz), segs=12)
    rig.part(joint, g, LEATHER)
    g = Geo().sphere((hx, hy, hz - 5.4), 2.2, cuts=3)
    g.blob((hx, hy, hz + 4.2), (1.8, 6.6, 1.6), p=2.8)
    rig.part(joint, g, WOOD_DK, outline=0.8)
    g = Geo().lathe([(0, 0), (3.2, 0.2), (3.3, BLADE * 0.7), (2.4, BLADE - 4), (0, BLADE)],
                    (hx, hy, hz + 5.0), squash=(1.0, 0.42), segs=12)
    rig.part(joint, g, WOOD)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, HOSE, BOOT, cuff=LEATHER)
    rig.secondary("helm", "head", HELM_C, (1.0, 0.0, 68.0), max_deg=10, gain=1.3)

    # torso: a quilted team gambeson (team sleeves too), a parchment belt cord with a loose end
    g = Geo().blob((0, 0, 28.0), (10.6, 9.8, 11.8), p=2.2, taper=(1.1, 0.95))
    tface = F.Face(rig, "torso", [g])
    rig.part("torso", g, team=True)
    # W2: the gambeson quilted in team-dark channels (padded cloth in two tones), down the body and the skirt
    MW.folds(rig, "torso", tface, [[(x, 36.0), (x + 0.4, 22.6)] for x in (-8.0, -4.4, -0.8, 2.8, 6.4)], w=1.2)
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.6, 0, 15.2), (11.6, 10.6, 4.6), p=2.7, taper=(1.12, 1.0))
    hface = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    MW.folds(rig, "hem", hface, [[(x + 0.4, 16.0), (x + 0.6, 11.0)] for x in (-8.0, -4.4, -0.8, 2.8, 6.4)], w=1.2)
    g = Geo().lathe([(11.0, -1.0), (11.8, 0.0), (11.0, 1.0)], (0.5, 0, 20.6), segs=24, squash=(1.0, 0.92))
    g.capsule((10.6, -4.0, 20.2), (11.4, -5.0, 13.0), 0.9)
    g.sphere((11.4, -5.0, 13.0), 1.4, cuts=2)
    rig.part("torso", g, PARCH, outline=0.6)
    # a padded collar
    g = Geo().blob((0.4, 0, 36.6), (9.6, 10.4, 3.4), p=2.4)
    rig.part("torso", g, team=True)

    # head (heads.py): the youth under the pot helmet, his eyes below its rim
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 47.6), r=(11.2, 10.6, 11.0), cx=11.6, cz=48.4,
           nose=(13.0, -0.6, 45.4), eye_dy=(-4.4, 4.2), eye_r=(4.1, 3.8, 4.8), pupil_r=(1.6, 2.5, 2.8),
           mouth_x=12.2, mouth_dz=-6.6, mouth_w=5.0, capped=True)
    g = Geo()   # fringe tufts under the helmet brim
    for x, y in ((8.0, -6.0), (4.0, -9.0), (-1.0, -10.4)):
        g.lathe([(2.0, 0), (0, 3.4)], (x, y, 53.0), (x + 1.2, y - 0.6, 49.6), segs=8)
    rig.part("head", g, HAIR, finish="hair", outline=0.6)
    _helm(rig, "helm")
    rig.joint("helm_loose", "root", HELM_C, hidden=True)
    _helm(rig, "helm_loose")

    # arms: team sleeves, leather gloves
    for s in ("r", "l"):
        B.arm_parts(rig, s, None, hand=LEATHER, team_sleeve=True, r0=4.4, r1=3.9, glove_finish="matte",
                    cuff=PARCH)
    _sword(rig, "hand_r", HR)
    rig.track("swordTip", "hand_r", SWORD_TIP)

    # small round buckler on the far hand: team face, wooden rim, iron boss (modelled facing the camera)
    bx, by, bz = HL[0] + 2.0, HL[1] - 4.0, HL[2] + 1.0
    g = Geo().lathe([(0, -1.2), (7.4, -1.0), (8.0, 0.0), (7.4, 1.0), (0, 1.2)], (bx, by, bz),
                    (bx, by - 1.0, bz), segs=24)
    rig.part("hand_l", g, WOOD_DK)
    g = Geo().lathe([(0, -0.6), (6.3, -0.6), (6.3, 0.6), (0, 0.8)], (bx, by - 0.6, bz), (bx, by - 1.6, bz), segs=24)
    bface = F.Face(rig, "hand_l", [g])
    rig.part("hand_l", g, team=True, outline=0.6)
    # W2: the buckler quartered (two team-dark quarters: the round shield's heraldry in two tones)
    cx, cz = K.scr(bface, (bx, by - 1.4, bz))
    for a0 in (90, 270):
        MW.panel(rig, "hand_l", bface, [(cx, cz)] + [(cx + 5.9 * math.cos(math.radians(a0 + 15 * k)),
                                                      cz + 5.9 * math.sin(math.radians(a0 + 15 * k))) for k in range(7)])
    g = Geo().blob((bx, by - 1.8, bz), (2.6, 1.6, 2.6), p=2.2)
    rig.part("hand_l", g, IRON, finish="metal", outline=0.7)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.01, 48.23))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of his sword arm, the bear paw on the crown of his too-big pot helmet and the mantling from its back."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour", team=True)
    rig.mark_spot("crest", "helm", (1.0, -2.0, 71.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "helm", -10.0, 64.0, 22.0, 10, "mantling", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the gambeson's front (the
    largest team field the sword arm leaves clear), the buckler, a dent in the pot helmet, a strip torn from the
    skirt."""
    rig.damage_spot_at("gambeson", "torso", -3.0, 28.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("buckler", "hand_l", -0.5, 26.8, 5.0, "wood", team=True)
    rig.damage_spot_at("helmet", "helm", -4.0, 62.0, 5.5, "metal", fill=STEEL)
    rig.damage_spot_at("skirt", "hem", -2.0, 14.0, 7.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def sword(a, f, w):
    return B.arm("r", a, f, w, w_rest=90.0)


def buckler(a, f):
    return B.arm("l", a, f)


STANCE = merge(sword(-40, 8, 34), buckler(-72, -28), {"torso": {"r": -2}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): eager. On the first breath he rises onto his toes and drops back (key 1); on the
    # second he twirls the sword tip in a quick circle (keys 3-5), the pot helmet wobbling a beat behind
    bounce = [0.0, 1.0, 0.2, 0.0, 0.0, 0.0][f]
    tw = [0.0, 0.0, 0.0, 1.0, 0.0, -1.0][f]
    tw2 = [0.0, 0.0, 0.0, 0.0, 1.0, 0.0][f]

    def extra(ctx):
        return merge(sword(-40 + 6 * tw, 8 + 10 * tw - 8 * tw2, 34 + 24 * tw + 20 * tw2), {
            "hips": {"z": 1.2 * bounce}, "foot_r": {"r": -8 * bounce}, "foot_l": {"r": -8 * bounce},
            "helm": {"r": 4 * ctx["sh"] + 3 * bounce},
            "arm_l": {"r": 3 * ctx["c"]}, "head": {"r": -2 * bounce}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")}
    return M.idle_v3(f, base, extra=extra, face_blink=F.expr("blink"), blink=2)


# -- walk v3: G1 bounce jog at ground speed (card 80 x 1.25 = 100 lu/s), 8 x 72 ms, an eager hop --
SPEED = 100.0
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=576, stance=0.36, lift=7.0)
HOP_BOB = [-3.4, -4.2, -0.2, 3.4]
CARRY = merge(sword(-40, 66, 150), {"torso": {"r": -3}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge({"hand_r": {"r": -6 * lag}, "arm_r": {"r": 3 * lag}, "fore_r": {"r": -3 * lag},
                      "helm": {"r": 6 * lag}, "hem": {"r": 4 * lag}})
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, bob=HOP_BOB, lean=-9.0, twist=7.0, nod=3.5,
                     arms={"l": K.ArmChain("l")}, arm=34.0, elbow=(50.0, 80.0), extra=extra, report=report)


# -- attack A: fencing lunge-jab (11 unique frames, moves.SMALL_MELEE_MS) --------------------------
#        read  dip  coil  HOLD smear lead  IMP  over recoil settle settle
S_A = [-40, -50, -90, -148, -70, -20, 0, 4, -12, -28, -38]
S_F = [8, -6, -20, -6, 0, 0, 0, 2, 2, 6, 8]
S_W = [34, 20, 6, 2, 0, 0, 0, 2, 10, 24, 32]
BL_A = [-72, -60, -40, -30, -60, -80, -100, -98, -80, -70, -72]
BL_F = [-28, -10, 10, 20, -20, -40, -60, -56, -40, -24, -28]
T_R = [-2, 2, 6, 9, -4, -10, -16, -14, -8, -4, -2]
T_Z = [0, 8, 18, 28, 6, -6, -12, -10, -6, -2, 0]
B_X = [0.0, -1.0, -3.0, -4.5, 2.0, 7.0, 11.0, 11.5, 8.0, 3.0, 0.5]
B_Z = [0.0, -1.5, -2.5, -3.0, -1.5, -2.5, -4.0, -3.4, -2.5, -1.0, 0.0]
B_Q = [-0.02, -0.08, -0.04, 0.02, 0.08, 0.04, -0.14, 0.04, -0.05, 0.02, 0.0]
TH_R = [0, 4, 8, 10, 22, 34, 46, 44, 32, 12, 2]
SH_R = [0, -4, -6, -6, -16, -28, -38, -34, -26, -8, 0]
TH_L = [0, -4, -8, -10, -18, -26, -34, -32, -24, -8, -2]
SH_L = [0, -12, -20, -26, -10, -4, -2, -4, -8, -6, 0]
HEAD = [0, 2, 2, 0, -2, -4, -6, -4, -3, -1, 0]
HELM = [0, 2, 4, 6, -2, -6, -10, -6, 2, 3, 0]


def _attack_pose(f):
    pose = merge(sword(S_A[f], S_F[f], S_W[f]), buckler(BL_A[f], BL_F[f]), {
        "torso": {"r": T_R[f], "rz": T_Z[f]},
        "head": {"r": HEAD[f], "rz": -0.6 * T_Z[f]},
        "thigh_r": {"r": TH_R[f]}, "shin_r": {"r": SH_R[f]},
        "thigh_l": {"r": TH_L[f]}, "shin_l": {"r": SH_L[f]},
        "helm": {"r": HELM[f]},
    }, M.body_about((0, 0, 22), x=B_X[f], z=B_Z[f], q=B_Q[f]))
    if f in (4, 5, 6):
        pose["hand_r"]["sz"] = 1.15
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.6}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -0.9}})
    return pose


STAB = {"kind": "streak", "joint": "hand_r", "point": SWORD_TIP, "color": "#F1E4C8", "width_lu": 6.0,
        "white": 0.4}


def _attack_clip():
    ov = {
        3: [{"kind": "dust", "ground": (-10.0, 0.0), "size_lu": 4.0, "puffs": 2, "seed": 41, "dir": -1.0}],
        4: [dict(STAB, **{"from": 3, "t0": 0.0, "t1": 1.0})],
        5: [dict(STAB, **{"from": 4, "t0": 0.2, "t1": 1.0, "width_lu": 5.0})],
        6: [dict(STAB, **{"from": 5, "t0": 0.4, "t1": 1.0, "width_lu": 4.0}),
            {"kind": "burst", "joint": "hand_r", "point": SWORD_TIP, "r0_lu": 4.0, "r1_lu": 9.0,
             "n": 5, "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (24.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 42, "spread": 0.8}],
    }
    # item 57 C5: the thrust beat (moves.attack_ms("thrust")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("thrust"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov,
                  extra=M.attack_timing("thrust", holdStep=3))


# -- attack B: overhead chop ------------------------------------------------------------------------
# 0-1 = A read and dip, 2 rise, 3 HOLD (on his toes, the sword straight up over the helmet), 4 smear
# (over the top), 5 lead-in, 6 IMPACT (chopped down in front, squash), 7 overshoot, 8 recoil, 9-10 = A
#        rise HOLD smear lead IMP  over recoil
OB_A = [60, 100, 64, 24, -6, -12, -16]
OB_F = [100, 124, 50, 6, -28, -42, -22]
OB_W = [118, 138, 48, 4, -30, -40, -14]
OB_BL = [(-40, 10), (-30, 20), (-50, -10), (-60, -20), (-64, -24), (-62, -22), (-58, -14)]
OB_T = [4, 10, -4, -10, -18, -20, -12]
OB_X = [-1.0, -2.0, 2.0, 5.0, 7.0, 7.5, 5.0]
OB_Z = [1.0, 2.6, 2.0, 0.5, -2.8, -2.2, -1.0]
OB_Q = [0.04, 0.10, 0.08, 0.02, -0.16, 0.03, -0.05]
OB_THR = [-2, -6, 14, 20, 26, 24, 16]
OB_SHR = [-6, -14, -16, -18, -22, -18, -10]
OB_THL = [6, 10, -8, -16, -22, -20, -14]
OB_SHL = [-8, -14, -8, -6, -8, -6, -4]


def _b_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    pose = merge(sword(OB_A[k], OB_F[k], OB_W[k]), buckler(*OB_BL[k]), {
        "torso": {"r": OB_T[k]}, "head": {"r": -0.5 * OB_T[k]},
        "thigh_r": {"r": OB_THR[k]}, "shin_r": {"r": OB_SHR[k]},
        "thigh_l": {"r": OB_THL[k]}, "shin_l": {"r": OB_SHL[k]},
        "helm": {"r": [-4, -8, 4, 8, 10, 4, 0][k]},
    }, M.body_about((0, 0, 22), x=OB_X[k], z=OB_Z[k], q=OB_Q[k]))
    if k == 1:
        pose = merge(pose, {"foot_r": {"r": -16}, "foot_l": {"r": -18}})
    if k in (2, 3):
        pose["hand_r"]["sz"] = 1.15
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


CHOP = {"kind": "arc", "joint": "hand_r", "inner": SWORD_IN, "outer": SWORD_TIP, "color": "#F1E4C8",
        "taper": 0.15, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}


def _attack_b():
    ov = {   # the smears in two values, narrower (W2 review S1: the flat cream crescents held the extras' means down)
        4: MW.smear_two_tone(dict(CHOP, **{"from": 3}), band=0.5),
        5: MW.smear_two_tone(dict(CHOP, t0=0.15, **{"from": 4}), band=0.5),
        6: MW.smear_two_tone(dict(CHOP, t0=0.4, t1=1.0, lines=2, **{"from": 5}), band=0.5) + [
            {"kind": "burst", "joint": "hand_r", "point": SWORD_TIP, "r0_lu": 5.0, "r1_lu": 10.0,
             "n": 5, "a0": -120.0, "arc": 150.0},
            {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 43, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra=M.attack_timing("club", holdStep=3))


# -- attack C: rising slash ---------------------------------------------------------------------------
# 0 = A read, 1 crouch, 2 deeper, 3 HOLD (crouched low, the sword trailing behind his knee), 4 smear
# (sweeping up), 5 lead-in (the blade rising toward the foe), 6 IMPACT (the contact: the arm out and the blade
# cutting up through the foe's chest), 7 the high finish in front, up on his toes, 8 recoil, 9-10 = A settle.
# Item 38 B1': the impact step used to show the high finish (the tip at 71 lu over his own head, 10 lu ahead), so
# the contact was never drawn; the steps, their durations and impactAt are unchanged.
#        crouch deeper HOLD smear lead  IMP  over recoil
OC_A = [-70, -110, -140, -80, -45, -12, 36, 22]
OC_F = [-60, -110, -150, -50, -20, 4, 64, 52]
OC_W = [-40, -120, -165, -40, -10, 18, 80, 72]
OC_BL = [(-40, 0), (-30, 10), (-24, 16), (-50, -10), (-65, -25), (-80, -40), (-92, -54), (-80, -40)]
OC_T = [-4, -10, -14, -8, -6, -6, 8, 4]
OC_TZ = [6, 14, 22, 8, -4, -12, -18, -10]
OC_X = [0.0, -1.0, -1.5, 2.0, 5.5, 8.0, 8.5, 6.0]
OC_Z = [-2.5, -5.0, -6.5, -4.0, -1.5, -1.5, 1.5, 0.0]
OC_Q = [-0.06, -0.10, -0.08, 0.06, 0.08, -0.12, 0.04, -0.03]
OC_THR = [10, 22, 30, 28, 26, 22, 16, 12]
OC_SHR = [-16, -34, -46, -34, -24, -16, -8, -6]
OC_THL = [-6, -14, -20, -22, -22, -20, -14, -10]
OC_SHL = [-14, -26, -36, -22, -12, -6, -4, -4]


def _c_pose(i):
    if i in (0, 9, 10):
        return _attack_pose(i)
    k = i - 1
    pose = merge(sword(OC_A[k], OC_F[k], OC_W[k]), buckler(*OC_BL[k]), {
        "torso": {"r": OC_T[k], "rz": OC_TZ[k]}, "head": {"r": -0.4 * OC_T[k], "rz": -0.5 * OC_TZ[k]},
        "thigh_r": {"r": OC_THR[k]}, "shin_r": {"r": OC_SHR[k]},
        "thigh_l": {"r": OC_THL[k]}, "shin_l": {"r": OC_SHL[k]},
        "helm": {"r": [2, 4, 6, 0, -4, -8, -6, 0][k]},
    }, M.body_about((0, 0, 22), x=OC_X[k], z=OC_Z[k], q=OC_Q[k]))
    if k == 6:
        pose = merge(pose, {"foot_r": {"r": -14}, "foot_l": {"r": -16}})
    if k in (3, 4):
        pose["hand_r"]["sz"] = 1.15
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return pose


RISE = dict(CHOP, t0=0.0, t1=0.95, lines=3, samples=16)


def _attack_c():
    ov = {
        3: [{"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 44, "spread": 0.7}],
        4: MW.smear_two_tone(dict(RISE, **{"from": 3}), band=0.5),
        5: MW.smear_two_tone(dict(RISE, t0=0.15, **{"from": 4}), band=0.5),
        6: MW.smear_two_tone(dict(RISE, t0=0.4, t1=1.0, lines=2, **{"from": 5}), band=0.5) + [
            {"kind": "burst", "joint": "hand_r", "point": SWORD_TIP, "r0_lu": 5.0, "r1_lu": 10.0,
             "n": 5, "a0": -60.0, "arc": 120.0}],
        7: MW.smear_two_tone(dict(RISE, t0=0.3, t1=1.0, lines=2, **{"from": 6}), band=0.5),
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra=M.attack_timing("club", holdStep=3))


def _hit(k):
    # item 57 C3 light: knocked back and down, the pot helmet clanks down over his eyes
    def recoil(a):
        return {"hand_r": {"r": 14 * a}, "helm": {"r": -8 * a, "z": -2.4 * max(a, 0)}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D1 v2 "trip" (C10, the eighth Medieval biped): caught mid-stride, he stumbles on forward, his toe catches and
# he dives flat onto his front with both arms out ahead, sliding on a little; the pot helmet flies off ahead of him
# as he dives and rolls to a stop (C7)
DIE_NAME = "d1.trip"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_DIST = round(M.vary(SLUG, "d1.dist", 0.9, 1.1), 3)
DIE_CZ, DIE_LIE = 28.0, 15.0
HELM_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(8.0, 0.0), v0=(230.0, 50.0), floor_z=-43.0, r0=-30.0,
                        spin_dps=-500.0, g=2600.0, lie_at=90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        if HELM_FALL[kk] is None:
            return {}
        x, z, r = HELM_FALL[kk]
        return {"helm": {"hide": True}, "helm_loose": {"show": True, "x": x, "z": z, "r": r}}
    return K2.die_d1v2(k, "trip", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, dist=DIE_DIST)


def _die_clip():
    land = M.d1v2_land_x("trip", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {5: [M.ground_dust(land, size_lu=8.5, seed=89, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): too keen to stand still, the practice sword out front at the foe's chest, bouncing on his toes
def _ready(f):
    def extra(ctx):
        return sword(-62 + 3 * ctx["rock"], 18 + 4 * ctx["lift"], 12 - 4 * ctx["lift"])
    guard = merge({k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")},
                  {"torso": {"r": -6}, "head": {"r": 4}, "thigh_r": {"r": 14}, "shin_r": {"r": -12},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.2}},
                  F.expr("grit"), {"brow": {"z": -0.6}})
    return M.ready_v1(f, guard, bob=2.4, rock=1.2, extra=extra)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
