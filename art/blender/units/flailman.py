"""Flailman: Medieval Age common infantry, cleaver (CONTENT_PLAN 5.3). Flail, cleave 2, ~68 lu.

Look (A11, PLAN.md): a burly, bearded man-at-arms with a round belly in a padded team jack with
team sleeves, a riveted leather cap with a team band and a nasal guard, a broad belt with an iron
buckle, slate hose and heavy boots. He swings a war flail in the near hand: a stout wooden haft
with an iron cap, a short chain and a big spiked iron ball (the head is its own joint, so the ball
hangs, whirls and whips). The far fist swings free; he swaggers.

"A viewer expects him to whirl the flail overhead and smash it down, and to swagger forward."

Animation (ANIM_SPEC G1 swagger, appendix B for a flail: overhead whirl smash, flat sweep, rising
underhand swing):
  idle      moves.idle_v3 (item 57 C4): rolls his shoulders and sets the ball swinging, a smug grin
  ready     (C6) the haft held high, the ball circling overhead
  walk      walk v3 bounce jog at ground speed (card 70 x 1.25 = 87.5 lu/s) with a hip swagger: the
            haft over his shoulder, the ball bouncing behind his back one frame late
  attack    OVERHEAD WHIRL SMASH: raises the haft high and whirls the ball round behind his head
            (a hollow ring smear; the held extreme), then smashes it down in front (dust, impact
            burst), the ball bounces once
  attack_b  FLAT SWEEP: winds the haft back at hip height with the ball trailing behind him, then
            sweeps it round in front at belly height (a flat crescent), two foes in its path
  attack_c  RISING UNDERHAND: crouches with the ball hanging low behind his heel, then whips it up
            from the ground in a rising arc to head height in front
  hit       moves.hit_v2 light (C3): the cap slips, the ball jumps
  die       D1 v2 "stagger" (C1): reels back with the arms windmilling, the flail flies (C7), down on his back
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

SLUG = "flailman"
GAIT_NAME = "biped"
NAME = "Flailman"
HEIGHT_LU = 68
CANVAS = (400, 392)
FEET = (176, 326)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 32)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval round sculpt as a brawler (jowls under a black full beard and
# moustache, a rosy bulb nose, an angry brow, a toothy grin): the burly one, a stocky build
HEAD_TYPE = H.card("medieval", "round", beard="full", moustache="bushy", brow="angry", brow_w=1.3, mouth="grin",
                   lid=0.36, lid_tilt=0.8, smile_lid=0.4, marks=(), hair="crop", hair_col="black", tone="olive")
BUILD = "stocky"   # (heavy overshoots the +2% pixel budget: the Friar measured 1.060)
SKIN, BEARD = H.head_colors(HEAD_TYPE, "#EBC4A0", "#5C4636")
LEATHER = "#6B5647"
LEATHER_DK = "#4E3F33"
HOSE = "#6E7782"
BOOT = "#5A4A3D"
WOOD = "#9A8268"
IRON = "#6F7883"
IRON_LT = "#A3ACB6"
PARCH = "#E8DFC8"

# the detail standard (art round W2): the padded jack quilted in team-dark rolls round his belly (padded cloth in
# two tones, the rolls following the belly's curve), its skirt in channels, stitched panels on the leather cap
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", BEARD: "fur", LEATHER: "leather", LEATHER_DK: "leather", HOSE: "cloth",
                           BOOT: "leather", WOOD: "wood", IRON: "iron", IRON_LT: "iron", PARCH: "cloth",
                           "team": "cloth"})

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand (flail haft)
HAFT = 25.0
CHAIN = 12.0
BALL_R = 5.0
TIP = (HR[0], HR[1] - 1.0, HR[2] + 4.0 + HAFT)          # the chain hangs from the haft's cap
BALL = (TIP[0], TIP[1], TIP[2] + CHAIN + BALL_R)        # ball centre, modelled straight out
CAP_C = (1.0, 0.0, 55.0)


def _cap(rig, joint):
    g = Geo().blob((1.0, 0.0, 56.4), (12.2, 12.0, 10.4), p=2.3)
    g.clip((0, 0, 54.4), (0, 0, -1))
    face = F.Face(rig, joint, [g])
    rig.part(joint, g, LEATHER)
    # W2: the cap sewn from leather panels (two darker stitched seams up its side to the knob)
    for pts in (((-6.0, 57.0), (-4.6, 61.6), (-1.6, 65.0)), ((3.4, 57.2), (3.0, 62.0), (1.6, 65.4))):
        MW.seam(rig, joint, face, list(pts), fill=LEATHER_DK, w=1.1)
    g = Geo().lathe([(12.0, 0), (12.6, 0.4), (12.6, 2.6), (12.0, 3.0)], (1.0, 0.0, 54.2), segs=28)
    rig.part(joint, g, team=True, outline=0.6)
    g = Geo()
    for a in (-150, -115, -80, -45, -10, 25):
        r = math.radians(a)
        g.sphere((1.0 + 11.4 * math.cos(r), 11.2 * math.sin(r), 59.8), 1.0, cuts=2)
    g.capsule((1.0, 0, 65.8), (1.0, 0, 67.4), 1.6)
    rig.part(joint, g, IRON, finish="metal", outline=0)
    g = Geo().capsule((12.6, -1.0, 55.4), (14.0, -1.0, 47.0), 1.3, 1.0)   # nasal guard
    rig.part(joint, g, IRON, finish="metal", outline=0.6)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, HOSE, BOOT, cuff=LEATHER_DK, thigh_r=5.0)
    rig.joint("cap", "head", CAP_C)

    # torso: a round padded team jack with vertical quilting, a broad belt, an iron buckle
    g = Geo().blob((1.0, 0, 27.0), (12.6, 11.0, 12.4), p=2.1, taper=(1.12, 0.88))
    tface = F.Face(rig, "torso", [g])
    rig.part("torso", g, team=True)
    g2 = Geo()
    for x in (2.0, 7.5):
        c = tface.hit(x, 28.0)
        tface.stroke(g2, c, [(0.0, -7.0), (0.4, 7.5)], 1.0, 0.35)
    rig.part("torso", g2, LEATHER_DK, highlight=False, outline=0)
    # W2: quilted rolls round the belly (team-dark, bowed with its curve)
    MW.folds(rig, "torso", tface, [[(-10.0, z + 1.2), (-3.0, z - 0.4), (4.0, z - 0.6), (11.0, z + 0.6)]
                                   for z in (24.0, 28.5, 33.0)], w=1.2)
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.8, 0, 15.2), (12.4, 11.0, 4.6), p=2.7, taper=(1.12, 1.0))
    hface = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    MW.folds(rig, "hem", hface, [[(x + 0.4, 16.0), (x + 0.6, 11.0)] for x in (-8.5, -4.5, -0.5, 3.5, 7.5)], w=1.2)
    g = Geo().blob((0.8, 0, 20.4), (13.0, 11.6, 2.2), p=3.2)
    rig.part("torso", g, LEATHER_DK)
    g = Geo().blob((13.6, -2.0, 20.4), (1.6, 2.8, 2.8), p=3.0)
    rig.part("torso", g, IRON_LT, finish="metal", outline=0.8)
    g = Geo().blob((0.4, 0, 36.4), (10.6, 11.2, 3.6), p=2.4)   # padded collar
    rig.part("torso", g, team=True)

    # head (heads.py): the round brawler under the riveted cap
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=BEARD, c=(2, 0, 47.6), r=(11.6, 11.0, 11.0), cx=12.0, cz=48.8,
           nose=(14.0, -0.6, 45.6), eye_r=(3.6, 3.3, 4.2), mouth_x=12.6, mouth_dz=-7.0, capped=True)
    _cap(rig, "cap")

    # arms: team sleeves with leather bracers, bare fists
    for s in ("r", "l"):
        B.arm_parts(rig, s, None, hand=SKIN, team_sleeve=True, r0=5.0, r1=4.4, fist=4.6, cuff=LEATHER)

    # the flail: haft in the near fist (rest pointing up), the chain and ball on their own joint
    hx, hy, hz = HR
    rig.joint("haft", "hand_r", HR)
    g = Geo().capsule((hx, hy - 1.0, hz - 6.0), (hx, hy - 1.0, hz + 4.0 + HAFT), 1.9, 1.7)
    rig.part("haft", g, WOOD)
    g = Geo().capsule((hx, hy - 1.0, hz + 1.0 + HAFT), (hx, hy - 1.0, hz + 5.0 + HAFT), 2.4)
    g.sphere((hx, hy - 1.0, hz - 6.6), 2.2, cuts=2)
    rig.part("haft", g, IRON, finish="metal", outline=0.7)
    rig.joint("chain", "haft", TIP)
    g = Geo()
    for k in range(4):   # chain links
        z = TIP[2] + 1.4 + k * 2.4
        g.blob((TIP[0], TIP[1], z), (1.2, 0.8, 1.5), p=2.0)
    rig.part("chain", g, IRON, finish="metal", outline=0.5)
    g = Geo().sphere(BALL, BALL_R, cuts=3)
    rig.part("chain", g, IRON, finish="metal")
    g = Geo()
    for i in range(10):   # spikes
        th = math.radians(36 * i)
        ph = math.radians([-50, 10, 60][i % 3])
        d = (math.cos(th) * math.cos(ph), math.sin(th) * math.cos(ph), math.sin(ph))
        p0 = (BALL[0] + d[0] * BALL_R * 0.8, BALL[1] + d[1] * BALL_R * 0.8, BALL[2] + d[2] * BALL_R * 0.8)
        p1 = (BALL[0] + d[0] * (BALL_R + 3.0), BALL[1] + d[1] * (BALL_R + 3.0), BALL[2] + d[2] * (BALL_R + 3.0))
        g.lathe([(1.3, 0), (0, 3.0)], p0, p1, segs=8)
    rig.part("chain", g, IRON_LT, finish="metal", outline=0.5)
    rig.track("ball", "chain", BALL)

    # the loose flail that flies off in the death (built at its own pivot)
    rig.joint("flail_loose", "root", (0, 0, 30), hidden=True)
    g = Geo().capsule((-12.0, -10.0, 30.0), (12.0, -10.0, 30.0), 1.9)
    rig.part("flail_loose", g, WOOD)
    g = Geo().sphere((22.0, -10.0, 30.0), BALL_R, cuts=3)
    rig.part("flail_loose", g, IRON, finish="metal")
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.87, 45.57))   # the head tracker stays where the shipped head put it
    _damage_spots(rig)
    _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of his near arm, the bear paw on the crown of his leather cap and the mantling from its back."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour", team=True)
    rig.mark_spot("crest", "cap", (4.0, -2.0, 70.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "cap", -9.0, 64.0, 22.0, 10, "mantling", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the padded jack's belly (the
    largest team field the flail arm leaves clear), the leather cap, a strip torn from the jack's skirt."""
    rig.damage_spot_at("jack", "torso", -3.0, 27.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("cap", "cap", -3.0, 60.0, 5.0, "hide", fill=LEATHER)
    rig.damage_spot_at("skirt", "hem", -2.0, 14.0, 7.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def flail(a, f, w, c):
    """Near arm (a, f), haft direction w, chain direction c (all world degrees, 0 forward, 90 up)."""
    pose = B.arm("r", a, f, w, w_rest=90.0)
    pose["chain"] = {"r": c - w}
    return pose


STANCE = merge(flail(-60, -10, 40, -90), B.arm("l", -80, -60), {"torso": {"r": 1}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): the ball hangs and sways a little through the first breath; on the second he rolls
    # his shoulders and sets it swinging like a pendulum (keys 4-5), a smug grin
    sw = [0.0, 0.25, 0.1, 0.4, 1.0, -0.8][f]
    lag = [0.0, 0.1, 0.25, 0.1, 0.4, 1.0][f]

    def extra(ctx):
        return merge(flail(-60 + 4 * sw, -10 + 6 * sw, 40 + 8 * sw, -90 + 26 * lag),
                     {"torso": {"rz": 4 * sw}, "arm_l": {"r": 4 * ctx["c"]}, "head": {"r": 2 * sw}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r", "chain")}
    return M.idle_v3(f, base, extra=extra, face_blink=F.expr("blink"), blink=1)


# -- walk v3: G1 bounce jog at ground speed (card 70 x 1.25 = 87.5 lu/s), 8 x 77 ms, swagger --------
SPEED = 87.5
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED)
CARRY = merge(flail(-30, 70, 150, -95), {"torso": {"r": -2}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": -5 * lag}, "chain": {"r": 18 * lag}, "hem": {"r": 4 * lag},
                "hips": {"rx": 5 * math.sin(ctx["p"])}, "cap": {"r": 2 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-6.0, twist=9.0, nod=3.0, sway=3.0,
                     arms={"l": K.ArmChain("l")}, arm=38.0, elbow=(40.0, 75.0), extra=extra, report=report)


# -- attack A: overhead whirl smash (moves.SMALL_MELEE_MS, impact 6, smear 4) ---------------------
#        read  dip  wind HOLD  smear lead IMP  bounce recoil settle settle
A_A = [-50, -20, 60, 110, 70, 10, -30, -36, -40, -50, -58]
A_F = [-6, 40, 110, 140, 70, 0, -40, -46, -36, -20, -12]
A_W = [50, 90, 120, 130, 70, -10, -50, -52, -30, 10, 34]
A_C = [-80, -60, 150, 190, 100, -20, -70, -40, -60, -80, -88]
A_L = [(-80, -60), (-70, -40), (-60, -30), (-50, -20), (-70, -50), (-90, -70), (-110, -80), (-105, -78), (-95, -70), (-85, -62), (-80, -60)]
A_T = [1, 4, 10, 14, 0, -10, -18, -16, -10, -4, 0]
A_BX = [0.0, -1.0, -2.5, -3.5, 1.0, 5.0, 8.0, 8.0, 6.0, 2.5, 0.5]
A_BZ = [0.0, -1.5, 0.5, 1.5, 0.5, -1.0, -3.5, -2.5, -2.0, -0.8, 0.0]
A_Q = [-0.02, -0.08, 0.04, 0.06, 0.06, 0.02, -0.15, 0.04, -0.05, 0.02, 0.0]
A_THR = [0, -4, -8, -10, 10, 20, 28, 26, 20, 8, 2]
A_SHR = [0, -4, -6, -6, -12, -18, -24, -20, -14, -6, 0]
A_THL = [0, 4, 8, 10, -8, -16, -22, -20, -14, -6, -2]
A_SHL = [0, -8, -10, -10, -6, -4, -6, -4, -4, -2, 0]


def _attack_pose(f):
    pose = merge(flail(A_A[f], A_F[f], A_W[f], A_C[f]), B.arm("l", *A_L[f]), {
        "torso": {"r": A_T[f]}, "head": {"r": -0.4 * A_T[f]},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
    }, M.body_about((0, 0, 22), x=A_BX[f], z=A_BZ[f], q=A_Q[f]))
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    return pose


WHIRL = {"kind": "arc", "joint": "chain", "inner": TIP, "outer": BALL, "color": "#C9D2DC", "band": 0.4,
         "taper": 0.15, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}


def _attack_clip():
    ov = {
        3: [dict(WHIRL, **{"from": 2})],
        4: [dict(WHIRL, **{"from": 3})],
        5: [dict(WHIRL, **{"from": 4, "band": 0.0})],
        6: [{"kind": "burst", "joint": "chain", "point": BALL, "r0_lu": 7.0, "r1_lu": 13.0, "n": 6,
             "a0": -160.0, "arc": 140.0},
            {"kind": "dust", "ground": (26.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 51, "spread": 1.0}],
    }
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov,
                  extra=M.attack_timing("club", holdStep=3))


# -- attack B: flat sweep at belly height ---------------------------------------------------------
# 0-1 = A read and dip, 2 wind (turning away), 3 HOLD (haft back at the hip, ball trailing behind him),
# 4 smear, 5 lead-in, 6 IMPACT (swept round in front at belly height), 7 over, 8 recoil, 9-10 = A
#        wind HOLD smear lead IMP  over recoil
OB_A = [-80, -110, -60, -20, 0, 6, -20]
OB_F = [-120, -160, -60, 0, 10, 16, -10]
OB_W = [-160, -175, -60, 0, 10, 20, 10]
OB_C = [-170, -185, -90, 0, 14, 30, -30]
OB_YAW = [30, 44, 10, -20, -36, -40, -20]
OB_X = [-1.5, -3.0, 1.0, 4.5, 7.0, 7.5, 5.0]
OB_Z = [-1.0, -2.0, -1.5, -2.5, -3.0, -2.4, -1.5]
OB_Q = [-0.04, 0.02, 0.06, 0.02, -0.14, 0.04, -0.05]
OB_THR = [-6, -10, 8, 18, 24, 22, 14]
OB_SHR = [-6, -10, -14, -18, -22, -18, -10]
OB_THL = [8, 12, -6, -14, -20, -18, -12]
OB_SHL = [-10, -16, -8, -6, -8, -6, -4]


def _b_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    pose = merge(flail(OB_A[k], OB_F[k], OB_W[k], OB_C[k]), B.arm("l", -40 - 0.8 * OB_YAW[k], 0), {
        "torso": {"r": -4, "rz": OB_YAW[k]}, "head": {"rz": -0.6 * OB_YAW[k]},
        "thigh_r": {"r": OB_THR[k]}, "shin_r": {"r": OB_SHR[k]},
        "thigh_l": {"r": OB_THL[k]}, "shin_l": {"r": OB_SHL[k]},
    }, M.body_about((0, 0, 22), x=OB_X[k], z=OB_Z[k], q=OB_Q[k]))
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


SWEEP = {"kind": "arc", "joint": "chain", "inner": TIP, "outer": BALL, "color": "#C9D2DC",
         "taper": 0.15, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}


def _attack_b():
    ov = {
        4: [dict(SWEEP, **{"from": 3})],
        5: [dict(SWEEP, **{"from": 4})],
        6: [dict(SWEEP, t0=0.4, t1=1.0, lines=2, **{"from": 5}),
            {"kind": "burst", "joint": "chain", "point": BALL, "r0_lu": 6.0, "r1_lu": 12.0, "n": 5,
             "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 52, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra=M.attack_timing("club", holdStep=3))


# -- attack C: rising underhand swing ---------------------------------------------------------------
# 0 = A read, 1 crouch, 2 deeper, 3 HOLD (crouched, the haft down and back, the ball hanging low behind
# his heel), 4 smear (scooping up), 5 lead (the ball swinging up in front), 6 IMPACT (the contact: the ball at
# the foe's chest in front), 7 the ball whipped on up to head height, 8 recoil, 9-10 = A settle.
# Item 38 B1': the impact step used to show the ball already at head height (73 lu, 35 lu ahead), past the foe;
# the steps, their durations and impactAt are unchanged.
#        crouch deeper HOLD smear lead IMP  over recoil
OC_A = [-90, -120, -140, -100, -70, -45, 20, 0]
OC_F = [-100, -140, -160, -90, -50, -10, 50, 30]
OC_W = [-120, -150, -170, -80, -20, 50, 60, 50]
OC_C = [-110, -150, -175, -100, -60, -40, 50, 20]
OC_T = [-6, -12, -16, -8, -2, 2, 8, 4]
OC_X = [0.0, -1.0, -1.5, 2.0, 4.5, 6.5, 8.0, 6.0]
OC_Z = [-2.5, -5.0, -6.5, -4.0, -1.5, -0.5, 1.0, 0.0]
OC_Q = [-0.06, -0.10, -0.08, 0.06, 0.08, -0.12, 0.04, -0.03]
OC_THR = [10, 22, 30, 28, 24, 18, 16, 10]
OC_SHR = [-16, -34, -46, -34, -20, -10, -8, -6]
OC_THL = [-6, -14, -20, -22, -20, -16, -14, -8]
OC_SHL = [-14, -26, -36, -22, -10, -4, -4, -4]


def _c_pose(i):
    if i in (0, 9, 10):
        return _attack_pose(i)
    k = i - 1
    pose = merge(flail(OC_A[k], OC_F[k], OC_W[k], OC_C[k]), B.arm("l", -60 + 6 * k, -40), {
        "torso": {"r": OC_T[k]}, "head": {"r": -0.4 * OC_T[k]},
        "thigh_r": {"r": OC_THR[k]}, "shin_r": {"r": OC_SHR[k]},
        "thigh_l": {"r": OC_THL[k]}, "shin_l": {"r": OC_SHL[k]},
    }, M.body_about((0, 0, 22), x=OC_X[k], z=OC_Z[k], q=OC_Q[k]))
    if k == 6:
        pose = merge(pose, {"foot_r": {"r": -12}, "foot_l": {"r": -14}})
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    return pose


def _attack_c():
    ov = {
        3: [{"kind": "dust", "ground": (-10.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 53, "spread": 0.7}],
        4: [dict(SWEEP, **{"from": 3})],
        5: [dict(SWEEP, **{"from": 4})],
        6: [dict(SWEEP, t0=0.4, t1=1.0, lines=2, **{"from": 5}),
            {"kind": "burst", "joint": "chain", "point": BALL, "r0_lu": 6.0, "r1_lu": 12.0, "n": 5,
             "a0": -50.0, "arc": 120.0}],
        7: [dict(SWEEP, t0=0.3, t1=1.0, lines=2, **{"from": 6})],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra=M.attack_timing("club", holdStep=3))


def _hit(k):
    # item 57 C3 light: knocked back and down, the cap slips, the ball jumps on its chain
    def recoil(a):
        return {"arm_r": {"r": 16 * a}, "chain": {"r": 30 * a}, "cap": {"r": -6 * a, "z": -1.6 * max(a, 0)}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D1 v2 "stagger" (C1, C10): he reels back two steps with the arms windmilling, the flail flying out of his hand
# in one arc (C7) to land ahead of him, and goes down onto his back
DIE_NAME = "d1.stagger"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 14.0
FLAIL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(12.0, 20.0), v0=(70.0, 130.0), floor_z=-24.5, r0=60.0,
                    spin_dps=420.0, g=1800.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        if FLAIL[kk] is None:
            return {}
        x, z, r = FLAIL[kk]
        return {"haft": {"hide": True}, "flail_loose": {"show": True, "x": x, "z": z, "r": r}}
    return K2.die_d1v2(k, "stagger", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE)


def _die_clip():
    land = M.d1v2_land_x("stagger", DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=8.5, seed=83, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): squared up with the haft held high, the ball circling slowly overhead, bobbing on his toes
def _ready(f):
    def extra(ctx):
        return flail(20 - 4 * ctx["lift"], 70, 120 - 5 * ctx["lift"], -60 + 40 * ctx["rock"])
    guard = merge({j: v for j, v in STANCE.items() if j not in ("arm_r", "fore_r", "hand_r", "chain")},
                  {"torso": {"r": -6}, "head": {"r": 5}, "thigh_r": {"r": 12}, "shin_r": {"r": -12},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.6}},
                  F.expr("grit"), {"brow": {"z": -0.9}})
    return M.ready_v1(f, guard, extra=extra)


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
