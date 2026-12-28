"""Greatsword Knight: Medieval Age common heavy, brute (CONTENT_PLAN 5.3). Zweihander, cleave 2, ~82 lu.

Look (A11, PLAN.md): a big armoured knight on foot (the Medieval biped at 1.2x), in steel plate
with rounded pauldrons and knee cops, a team surcoat over the breastplate with a parchment bear paw,
a team sash at the waist, a round armet with the visor raised (big determined eyes and a grey
moustache show) and a tall team plume. He wields a zweihander as long as he is tall: a broad steel
blade with a dark fuller, a wide gold crossguard with parrying lugs, a long leather grip and a gold
pommel, held in both hands on its own joint.

"A viewer expects him to swing a huge two-handed sword in big sweeping arcs, and to clank along."

Animation (ANIM_SPEC G3 heavy armoured march, appendix B for a two-handed sword):
  idle      moves.idle_v3 (item 57 C4): leans on the sword point down; shifts his weight onto the hilt on the second
            breath, the plume swaying behind
  ready     (C6) the greatsword raised into a high guard over the near shoulder
  walk      walk v3 heavy march at ground speed (card 55 x 1.25 = 68.75 lu/s, 10 frames in 1000 ms):
            hard contact, a deep DOWN, the sword sloped back over his shoulder, the plume late
  attack    HIGH GUARD, DIAGONAL SWEEP: lifts the blade into a high guard over his near shoulder with
            the body twisted away (the held extreme), then a huge diagonal down-and-across sweep with
            a full body twist (a wide crescent smear), the blade past the target
  attack_b  LOW GUARD THRUST: sinks into a low guard with the blade forward at the hip and the weight
            back (the held extreme), then a long lunging thrust (a streak)
  attack_c  FLAT SWEEP: turns away with the blade drawn back level at waist height, then sweeps it
            round flat in front (two foes knocked aside)
  hit       moves.hit_v2 heavy (C3): he barely gives, the visor clanks shut
  die       D1 v2 "kneel" (C1): onto his knees with the sword planted, then over onto his face; the armet rolls off
"""
import math

from ageborn_art import face as F
from ageborn_art import gait as G
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "greatsword_knight"
GAIT_NAME = "heavy"
NAME = "Greatsword Knight"
SCALE = 1.2
HEIGHT_LU = 82
CANVAS = (500, 356)
FEET = (190, 300)
ANCHORS = {"head": (3, 80), "hitCenter": (0, 38)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval bruiser as an old champion (a lantern jaw that juts out of the
# armet, a grey waxed handlebar moustache, crow's feet, a confident smirk): the big knight, a standard build
HEAD_TYPE = H.card("medieval", "bruiser", jaw="jut", moustache="handlebar", beard=None, marks=("crow",),
                   mouth="smirk", eyes="round", eye_k=0.9, pupil_k=1.0, lid=0.3, lid_tilt=0.4, look=(0.3, 0.1),
                   hair=None, hair_back="none", tone="mahogany")
BUILD = "standard"   # stocky: team fill 17.5% on die_06 (limit 18) and 1.0199 x the HD pixels
SKIN, MOUSTACHE = H.head_colors(HEAD_TYPE, "#EBC4A0", "#A9A39A")
STEEL = "#A7B0BB"
STEEL_DK = "#5E6670"
STEEL_LT = "#C9D0D8"
LEATHER = "#5E4A3C"
GOLD = "#D4A437"
PARCH = "#E8DFC8"

# the detail standard (art round W2): the surcoat per bend (its lower back half team-dark, the paw whole on the
# light half) with pleats down its skirt, the sash team-dark, a mail skirt below the surcoat in rows (plate, mail and
# cloth as three materials), lames on the pauldrons, the plume's trailing lobes team-dark
MAIL = "#6B7682"
MAIL_DK = "#4C5560"
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", MOUSTACHE: "fur", STEEL: "iron", STEEL_DK: "iron", STEEL_LT: "iron",
                           LEATHER: "leather", GOLD: "gold", PARCH: "cloth", MAIL: "iron", MAIL_DK: "iron",
                           "team": "cloth"})

SH = (0.0, B.SHOULDER_Z)              # shoulder in torso space (x, z), before the body scale
G0 = (6.0, -13.0, 24.0)               # grip (near hand) at rest, character space; the blade along +x
BLADE = 44.0
GRIP = 9.0                            # far hand this far behind the near hand on the grip
TIP = (G0[0] + 6.0 + BLADE, G0[1], G0[2])
MID = (G0[0] + 6.0 + BLADE * 0.45, G0[1], G0[2])
HELM_C = (1.0, 0.0, 56.0)


def _helm(rig, joint):
    """Round armet: a steel skull with the visor raised on its pivots, cheek plates, a plume socket."""
    g = Geo().blob((1.0, 0.0, 53.8), (12.6, 12.2, 12.6), p=2.2)
    g.clip((9.6, 0, 50.0), (1, 0, 0.35))      # the face opening
    rig.part(joint, g, STEEL, finish="metal")
    g = Geo().blob((2.0, 0.0, 61.6), (11.6, 12.0, 4.4), p=2.4)   # the raised visor (on the brow)
    g.clip((0, 0, 59.0), (0, 0, -1))
    rig.part(joint, g, STEEL_LT, finish="metal", outline=0.7)
    g = Geo()
    for y in (-12.4, 12.2):
        g.sphere((2.0, y, 57.0), 1.6, cuts=2)
    rig.part(joint, g, GOLD, finish="metal", outline=0.5)
    g = Geo().lathe([(11.6, -0.8), (12.4, 0.0), (11.6, 0.8)], (1.0, 0.0, 44.4), segs=24)   # gorget rim
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0.5)
    g = Geo().capsule((-3.0, 0.0, 65.4), (-3.0, 0.0, 67.4), 1.8)
    rig.part(joint, g, GOLD, finish="metal", outline=0.6)


def _plume(rig, joint):
    g, gd = Geo(), Geo()   # W2: the trailing lobes team-dark (two tones), the lobes 10% fuller (team fill in the
    for k, (x, z, r) in enumerate(((-3.0, 69.0, 3.8), (-7.0, 71.6, 4.4), (-11.6, 71.4, 4.0), (-15.6, 69.0, 3.4),
                                   (-18.4, 66.0, 2.8))):   # low guard of attack B, where the blade crosses the surcoat)
        r *= 1.1
        (gd if k >= 3 else g).blob((x, 0, z), (r * 1.2, r * 0.8, r), p=2.1)
    rig.part(joint, g, team=True)
    look.team_part(rig, joint, gd)


def _sword(rig, joint):
    gx, gy, gz = G0
    g = Geo().capsule((gx - GRIP - 3.0, gy, gz), (gx + 3.0, gy, gz), 1.9, 1.9)   # long grip
    rig.part(joint, g, LEATHER)
    g = Geo().sphere((gx - GRIP - 4.6, gy, gz), 2.6, cuts=3)                   # pommel
    g.blob((gx + 4.0, gy, gz), (1.6, 9.6, 1.8), p=2.6)                        # crossguard
    g.sphere((gx + 4.0, gy - 9.4, gz), 1.7, cuts=2).sphere((gx + 4.0, gy + 9.4, gz), 1.7, cuts=2)
    rig.part(joint, g, GOLD, finish="metal", outline=0.8)
    g = Geo().lathe([(0, 0), (4.6, 0.3), (4.4, BLADE * 0.75), (3.0, BLADE - 5), (0, BLADE)],
                    (gx + 5.6, gy, gz), (gx + 5.6 + BLADE, gy, gz), squash=(1.0, 0.34), segs=12)
    rig.part(joint, g, STEEL_LT, finish="metal")
    g = Geo().capsule((gx + 9.0, gy - 1.7, gz), (gx + 5.6 + BLADE * 0.7, gy - 1.7, gz), 1.0)
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0, highlight=False)
    g = Geo()
    for sgn in (-1, 1):   # parrying lugs above the ricasso
        g.lathe([(1.4, 0), (0, 3.0)], (gx + 12.0, gy, gz + 3.6 * sgn), (gx + 12.0, gy, gz + 6.4 * sgn), segs=8)
    rig.part(joint, g, STEEL, finish="metal", outline=0.5)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    rig.rest_scale["body"] = SCALE
    K.legs_v3(rig, STEEL, STEEL_DK, cuff=STEEL_LT, thigh_r=5.2, boot_finish="metal")
    for s in ("r", "l"):   # knee cops
        y = B.LEG_Y * B.SIDE_Y[s]
        g = Geo().sphere((1.4, y - 0.6 * B.SIDE_Y[s], K.V3_KNEE_Z), 3.6, cuts=3)
        rig.part(f"shin_{s}", g, STEEL_LT if s == "r" else STEEL_DK, finish="metal", outline=0.6)
    rig.joint("helm", "head", HELM_C)

    # torso: steel breastplate under a team surcoat with a parchment bear paw, a team sash, mail skirt
    g = Geo().blob((0.5, 0, 28.0), (11.6, 10.6, 12.2), p=2.3, taper=(1.12, 0.92))
    rig.part("torso", g, STEEL, finish="metal")
    sc = Geo().blob((0.8, 0, 26.6), (12.1, 11.1, 10.8), p=2.8, taper=(1.12, 0.9))
    sc.clip((0, 0, 35.6), (0, 0, 1))
    sface = F.Face(rig, "torso", [sc])
    rig.part("torso", sc, team=True)
    # W2: the surcoat per bend (the lower back half team-dark) under a whole paw on the light half
    MW.panel(rig, "torso", sface, [(-10.6, 31.0), (-11.0, 24.0), (-10.2, 19.4), (7.0, 19.4)], depth=0.2)
    g = MW.paw(sface, Geo(), (4.0, 28.0), s=1.15)
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    g = Geo().blob((0.6, 0, 21.0), (12.4, 11.3, 2.2), p=3.2)
    look.team_part(rig, "torso", g, outline=0.6)          # W2: the sash team-dark
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=10, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.8, 0, 15.6), (12.4, 11.2, 4.4), p=2.7, taper=(1.12, 1.0))
    for x, y in ((9.0, -7.0), (1.0, -11.0)):
        g.lathe([(1.6, 0), (0, 3.2)], (x, y - 0.6, 11.8), (x, y - 0.8, 15.0), segs=6)
    hface = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    MW.folds(rig, "hem", hface, [[(x + 0.4, 15.6), (x + 0.6, 10.8)] for x in (-8.6, -4.6, -0.6, 3.4, 7.4)], w=1.3)
    # W2: a mail skirt hanging below the surcoat, in rows
    g = Geo().blob((0.8, 0, 10.0), (12.0, 10.9, 1.8), p=2.7, taper=(1.12, 1.0))     # below the surcoat's hem
    rig.part("hem", g, MAIL, finish="metal", outline=0.6)
    MW.shell_bands(rig, "hem", (0.8, 0, 10.0), (12.0, 10.9, 1.8), (9.3,), MAIL_DK, p=2.7, taper=(1.12, 1.0))
    # rounded pauldrons
    for s, y in (("r", -12.6), ("l", 12.0)):
        g = Geo().blob((0.2, y, 37.4), (7.6, 6.4, 6.0), p=2.3)
        g.clip((0, 0, 32.0), (0, 0, -1))
        rig.part(f"arm_{s}", g, STEEL_LT if s == "r" else STEEL, finish="metal")
        g = Geo().lathe([(7.0, -0.6), (7.6, 0.0), (7.0, 0.6)], (0.2, y, 34.0), segs=20, squash=(1.0, 0.85))
        rig.part(f"arm_{s}", g, GOLD, finish="metal", outline=0.4)
        # W2: two lames across the pauldron (the plate articulated)
        MW.shell_bands(rig, f"arm_{s}", (0.2, y, 37.4), (7.6, 6.4, 6.0), (36.0, 38.6), STEEL_DK, w=0.8, proud=0.25,
                       p=2.3, cuts=(((0, 0, 32.0), (0, 0, -1)),))

    # head (heads.py): the old champion in the armet's face opening
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=MOUSTACHE, c=(2, 0, 48.0), r=(11.0, 10.6, 11.0), cx=11.8, cz=49.0,
           nose=(13.6, -0.6, 45.8), eye_r=(3.6, 3.3, 4.2), mouth_x=12.4, mouth_dz=-7.0, capped=True)
    _helm(rig, "helm")
    rig.secondary("plume", "helm", (-3.0, 0, 67.0), (-18, 0, 66), max_deg=14, gain=1.2)
    _plume(rig, "plume")
    rig.joint("helm_loose", "root", HELM_C, hidden=True)
    _helm(rig, "helm_loose")
    _plume(rig, "helm_loose")

    # arms: steel vambraces, gauntlets
    for s in ("r", "l"):
        B.arm_parts(rig, s, STEEL if s == "r" else STEEL_DK, hand=STEEL_DK, glove_finish="metal",
                    cuff=STEEL_LT, r0=4.8, r1=4.3, fist=4.6)

    rig.joint("sword", "torso", G0)
    _sword(rig, "sword")
    rig.track("swordTip", "sword", TIP)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.79, 48.09))   # the head tracker stays where the shipped head put it
    _damage_spots(rig)
    _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    his upper arm, the bear paw on the crown of his helm in front of the team plume and the mantling from the helm's
    back."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.0, 4, "favour")
    rig.mark_spot("crest", "helm", (5.0, -2.0, 70.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "helm", -8.0, 64.0, 22.0, 10, "mantling", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the surcoat (the largest team
    field the sword arms leave clear), the near pauldron, a dent in the armet, a strip torn from the skirt."""
    rig.damage_spot_at("surcoat", "torso", -6.0, 26.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("pauldron", "arm_r", -2.0, 38.0, 5.5, "metal", fill=STEEL_LT)
    rig.damage_spot_at("armet", "helm", -4.0, 58.0, 5.5, "metal", fill=STEEL)
    rig.damage_spot_at("skirt", "hem", -2.0, 14.0, 8.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def sword_point(gx, gz, deg, d):
    """Torso-space (x, z) of the point `d` lu along the blade axis from the near hand."""
    return (gx + d * math.cos(math.radians(deg)), gz + d * math.sin(math.radians(deg)))


def wield(gx, gz, deg, yaw=0.0):
    """Both hands on the grip: the near hand at (gx, gz) in torso space, the blade pointing `deg`;
    the far hand GRIP lu toward the pommel."""
    pose = {"sword": {"x": gx - G0[0], "z": gz - G0[2], "r": deg}}
    if yaw:
        pose["sword"]["rz"] = yaw
    a, f = B.ik2(SH, (gx - 0.4, gz + 0.4))
    pose.update(B.arm("r", a, f))
    fx, fz = sword_point(gx, gz, deg, -GRIP)
    a, f = B.ik2(SH, (fx, fz))
    pose.update(B.arm("l", a, f))
    return pose


STANCE = merge(wield(12.0, 32.0, -50.0), {"torso": {"r": 1}})   # leaning on the sword, point down


def _idle(f):
    # item 57 C4 (moves.idle_v3, idle.medium): two slow breaths in the plate, leaning on the sword point down; on the
    # second he shifts his weight onto the hilt (key 4) and settles back (key 5), the plume swaying a beat behind
    lean = [0.0, 0.0, 0.0, 0.3, 1.0, 0.3][f]

    def extra(ctx):
        return merge(wield(12.0 + 0.4 * ctx["c"] + 1.5 * lean, 32.0 + 0.8 * ctx["c"] - 1.2 * lean, -50.0 + 2 * ctx["c"]),
                     {"plume": {"r": 3 * ctx["sh"] - 4 * lean}, "head": {"r": 1.5 * ctx["c"] - 2 * lean},
                      "torso": {"r": -2 * lean}})
    return M.idle_v3(f, {"torso": {"r": 1}}, bob=1.6, extra=extra, face_blink=F.expr("blink"), blink=1)


# -- walk v3: G3 heavy march at ground speed (card 55 x 1.25 = 68.75 lu/s), 10 x 100 ms ---------------
SPEED = 68.75
LEGS = K.legs_ik()
GAIT = G.Gait(10, 1000, SPEED, G.biped_feet(LEGS["l"], LEGS["r"], x_mid=2.0 * SCALE,
                                           ground=K.V3_ANKLE_Z * SCALE), 0.56,
              lift=9.0, kick=2.0, reach=3.0, toe_off=14.0, heel_strike=8.0, lift_peak=0.45, early_lift=2.0)
HEAVY_BOB = [-3.0, -5.6, -1.4, 1.2]
HEAVY_SQ = [-0.02, -0.06, 0.0, 0.03]
CARRY = (3.0, 27.0, 145.0)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(wield(CARRY[0], CARRY[1] + 0.6 * lag, CARRY[2] + 3 * lag),
                     {"plume": {"r": 6 * lag}, "hem": {"r": 3 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -2}}, GAIT, legs=LEGS, bob=HEAVY_BOB, sq=HEAVY_SQ, tbob=None,
                     lean=-8.0, twist=5.0, nod=3.0, sway=2.0, extra=extra, report=report)


# -- attack A: high guard, diagonal sweep (moves.HEAVY_MELEE_MS, impact 6, 12 unique frames) -----------
#        shift dip  coil HOLD smear smear IMP  shock follow recover settle settle
A_G = [(12, 32, -50), (8, 30, 20), (2, 38, 110), (0, 42, 140), (8, 40, 70), (12, 34, 10), (14, 30, -28),
       (14, 29, -34), (13, 30, -38), (12, 31, -42), (12, 32, -46), (12, 32, -50)]
A_YAW = [0, 10, 26, 34, 14, -10, -28, -30, -24, -14, -6, 0]
A_T = [1, 4, 8, 10, 2, -8, -14, -14, -10, -6, -2, 1]
A_X = [0.0, -1.0, -3.0, -4.0, 1.0, 5.0, 8.0, 8.5, 7.0, 4.0, 1.5, 0.0]
A_Z = [0.0, -2.0, -0.5, 0.5, 0.0, -1.5, -4.0, -3.4, -2.6, -1.4, -0.4, 0.0]
A_Q = [0.0, -0.06, 0.02, 0.04, 0.05, 0.02, -0.12, 0.04, -0.04, 0.02, -0.01, 0.0]
A_THR = [0, -4, -8, -10, 8, 18, 26, 26, 22, 14, 6, 0]
A_SHR = [0, -4, -6, -6, -10, -16, -22, -20, -16, -10, -4, 0]
A_THL = [0, 4, 8, 10, -6, -14, -20, -20, -16, -10, -4, 0]
A_SHL = [0, -8, -10, -10, -6, -4, -6, -4, -4, -2, 0, 0]


def _attack_pose(f):
    gx, gz, deg = A_G[f]
    pose = merge(wield(gx, gz, deg), {
        "torso": {"r": A_T[f], "rz": A_YAW[f]}, "head": {"r": -0.4 * A_T[f], "rz": -0.6 * A_YAW[f]},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
    }, M.body_about((0, 0, 26), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if f in (4, 5):
        pose["sword"]["sx"] = 1.12
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


ARC = {"kind": "arc", "joint": "sword", "inner": MID, "outer": TIP, "color": "#D6DDE6", "taper": 0.15,
       "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}


def _attack_clip():
    ov = {
        4: [dict(ARC, **{"from": 3})],
        5: [dict(ARC, **{"from": 4})],
        6: [dict(ARC, t0=0.4, t1=1.0, lines=2, **{"from": 5}),
            {"kind": "burst", "joint": "sword", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
             "a0": -150.0, "arc": 150.0},
            {"kind": "dust", "ground": (36.0, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 81, "spread": 1.0}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(12)], M.HEAVY_MELEE_MS,
                  impact=M.HEAVY_MELEE_IMPACT, smear=4, overlays=ov)


# -- attack B: low guard thrust -------------------------------------------------------------------------
# 0-1 = A shift and dip; 2 sink; 3 HOLD (a low guard, the blade forward at the hip, the weight back);
# 4-5 smear (lunging); 6 IMPACT (a long lunge, the blade thrust level); 7 shock; 8 follow; 9-11 = A
OB_G = [(2, 22, 6), (-4, 22, 8), (6, 26, 4), (14, 30, 2), (18, 32, 0), (18, 32, 0), (14, 30, 4)]
OB_T = [4, 8, -4, -10, -14, -14, -10]
OB_X = [-1.5, -4.0, 2.0, 7.0, 12.0, 12.5, 10.0]
OB_Z = [-2.5, -4.0, -3.0, -3.5, -4.5, -4.2, -3.6]
OB_Q = [-0.04, 0.02, 0.06, 0.04, -0.12, 0.04, -0.04]
OB_THR = [6, 8, 20, 30, 40, 40, 34]
OB_SHR = [-8, -10, -20, -28, -34, -32, -28]
OB_THL = [-6, -10, -18, -26, -32, -32, -26]
OB_SHL = [-14, -22, -10, -4, -2, -2, -4]


def _b_pose(i):
    if i in (0, 1) or i >= 9:
        return _attack_pose(i)
    k = i - 2
    gx, gz, deg = OB_G[k]
    pose = merge(wield(gx, gz, deg), {
        "torso": {"r": OB_T[k], "rz": 8 if k < 2 else -6}, "head": {"r": -0.5 * OB_T[k]},
        "thigh_r": {"r": OB_THR[k]}, "shin_r": {"r": OB_SHR[k]},
        "thigh_l": {"r": OB_THL[k]}, "shin_l": {"r": OB_SHL[k]},
    }, M.body_about((0, 0, 26), x=OB_X[k], z=OB_Z[k], q=OB_Q[k]))
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


STAB = {"kind": "streak", "joint": "sword", "point": TIP, "color": "#D6DDE6", "width_lu": 8.0, "white": 0.4}


def _attack_b():
    ov = {
        3: [{"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 82, "dir": -1.0}],
        4: [dict(STAB, **{"from": 3})],
        5: [dict(STAB, **{"from": 4, "width_lu": 7.0})],
        6: [dict(STAB, **{"from": 5, "t0": 0.4, "width_lu": 6.0}),
            {"kind": "burst", "joint": "sword", "point": TIP, "r0_lu": 7.0, "r1_lu": 13.0, "n": 6,
             "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (30.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 83, "spread": 1.0}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10), 11: ("attack", 11)}
    return M.clip("attack_b", [_b_pose(i) for i in range(12)], M.HEAVY_MELEE_MS,
                  impact=M.HEAVY_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse)


# -- attack C: flat sweep at waist height ------------------------------------------------------------------
# 0-1 = A; 2 turn away; 3 HOLD (the blade drawn back level at the waist, body turned away); 4-5 smear;
# 6 IMPACT (swept round flat in front); 7 shock; 8 follow; 9-11 = A
OC_G = [(2, 26, 170), (-2, 26, 178), (4, 26, 120), (8, 26, 50), (12, 25, 0), (12, 25, -8), (10, 24, -20)]
OC_YAW = [36, 48, 30, 0, -30, -36, -26]
OC_X = [-1.5, -3.0, 1.0, 4.5, 7.0, 7.5, 6.0]
OC_Z = [-1.5, -2.5, -2.0, -2.5, -3.5, -3.0, -2.4]
OC_Q = [-0.04, 0.02, 0.06, 0.02, -0.12, 0.04, -0.04]
OC_THR = [-6, -10, 8, 18, 24, 24, 20]
OC_SHR = [-6, -10, -14, -18, -22, -20, -16]
OC_THL = [8, 12, -6, -14, -20, -20, -16]
OC_SHL = [-10, -16, -8, -6, -8, -6, -4]


def _c_pose(i):
    if i in (0, 1) or i >= 9:
        return _attack_pose(i)
    k = i - 2
    gx, gz, deg = OC_G[k]
    pose = merge(wield(gx, gz, deg, yaw=-0.4 * OC_YAW[k]), {
        "torso": {"r": -2, "rz": OC_YAW[k]}, "head": {"rz": -0.6 * OC_YAW[k]},
        "thigh_r": {"r": OC_THR[k]}, "shin_r": {"r": OC_SHR[k]},
        "thigh_l": {"r": OC_THL[k]}, "shin_l": {"r": OC_SHL[k]},
    }, M.body_about((0, 0, 26), x=OC_X[k], z=OC_Z[k], q=OC_Q[k]))
    if k in (2, 3):
        pose["sword"]["sx"] = 1.12
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_c():
    ov = {   # the smears in two values, narrower (W2 review S1: the flat steel crescents held the extras' means down)
        4: MW.smear_two_tone(dict(ARC, **{"from": 3})),
        5: MW.smear_two_tone(dict(ARC, **{"from": 4})),
        6: MW.smear_two_tone(dict(ARC, t0=0.4, t1=1.0, lines=2, **{"from": 5})) + [
            {"kind": "burst", "joint": "sword", "point": TIP, "r0_lu": 7.0, "r1_lu": 13.0, "n": 6,
             "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (28.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 84, "spread": 1.0}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10), 11: ("attack", 11)}
    return M.clip("attack_c", [_c_pose(i) for i in range(12)], M.HEAVY_MELEE_MS,
                  impact=M.HEAVY_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse)


def _hit(k):
    # item 57 C3 heavy (plate): the blow lands a step late, he barely gives, the visor clanks shut
    def recoil(a):
        return {"sword": {"r": 8 * a}, "helm": {"z": -1.2 * max(a, 0)}}
    return K2.hit_v2(k, STANCE, extra=recoil, mass="heavy", arms=False)


# die D1 v2 "kneel" (C1, C10): his knees give and he drops onto them, the greatsword planted point down in front of
# him, holding him up for a beat; then his grip goes, the sword tips over flat ahead and he folds forward until his
# helmet meets the ground; the armet comes loose on that and rolls off (C7)
DIE_NAME = "d1.kneel"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 33.0, 17.5
LEAN_Z = 18.0                  # how far the hands rise up the grip as he leans on the sword
HELM = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=5, start=(26.0, -30.0), v0=(70.0, 50.0), floor_z=-43.0, r0=-90.0,
                   spin_dps=-300.0, g=1700.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    pz = M.D1_V2["kneel"]["poses"][k]

    def extra(kk, ctx):
        kn = ctx["knees"]
        # the hands stay on the grip: on his knees he leans on the greatsword, its point planted in front of him and
        # the hands up at his chest, then it is laid over flat as he folds
        rt = pz["r"] - 14.0 * kn                                   # the torso's pitch on screen
        fold = min(1.0, max(0.0, -pz["r"] / 50.0))
        world = (-50.0 - 16 * kn) * (1 - fold) + 6.0 * fold        # the blade on screen: flat under him once down
        out = wield(12.0 - 4 * kn - 18 * fold, 32.0 + LEAN_Z * kn - (4 + LEAN_Z) * fold, world - rt)
        if HELM[kk] is not None:
            x, z, r = HELM[kk]
            out.update({"helm": {"hide": True}, "plume": {"hide": True},
                        "helm_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "kneel", {"torso": {"r": 1}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       kneel_lu=7.0, skip=("arm_r", "fore_r", "arm_l", "fore_l"))


def _die_clip():
    land = M.d1v2_land_x("kneel", DIE_CZ, HEIGHT_LU) + 10.0
    ov = {5: [M.ground_dust(land, size_lu=6.5, seed=86, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): the greatsword raised into a high guard over the near shoulder, the point back, rocking on his feet
def _ready(f):
    def extra(ctx):
        return wield(4.0 + 1.5 * ctx["rock"], 46.0 - 1.5 * ctx["lift"], 128.0 - 4 * ctx["lift"])
    guard = merge({"torso": {"r": -6}, "head": {"r": 5}, "thigh_r": {"r": 12}, "shin_r": {"r": -12},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.6}},
                  F.expr("grit"), {"brow": {"z": -0.9}})
    return M.ready_v1(f, guard, bob=1.4, rock=1.0, extra=extra)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "medium", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "heavy"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "medium", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
