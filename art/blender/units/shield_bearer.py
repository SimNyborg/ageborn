"""Shield Bearer: Bronze Age Common Guard (CONTENT_PLAN 5.2 #1). -25% from range >= 100, ~68 lu.

A viewer expects a man behind a big shield to brace it against arrows, then hack over the rim
with a short sword, and to march tucked behind the shield.

Look: a stocky thureophoros under a conical polished-bronze pilos with a verdigris band and a
short team plume tuft; a plum tunic under a linen cuirass with a team band, bronze greaves and
laced sandals. A tall oval team shield (thureos) with a sandstone spine, a polished boss and a
sandstone lambda covers him from shin to chin, so he reads as a moving wall; a forward-curved
kopis rides in the far hand.

Animation (cartoon kit v2):
  idle    moves.idle_v3 (item 57 C4): peeks over the rim on the first breath, taps the kopis on it on the second
  ready   (C6) crouched behind the thureos, the kopis cocked over the rim
  walk    C8 march (G2, no flight, card 65 x 1.25 = 81.25 lu/s): the kopis
          resting back on the far shoulder, the shield high on the near forearm swinging a frame
          late, planted feet
  attack_b  FLAT CLEAVE FROM BEHIND THE SHIELD: crouches with the kopis drawn back level at the hip
          (the blade sticks out behind him), then sweeps it flat across at chest height
  attack_c  SHIELD SHOVE AND LOW HACK: drops to a deep crouch behind the shield with the kopis
          cocked low behind the hip, shoves, then hacks low at the legs under the rim
  attack  BRACE AND HACK: he plants behind the shield (shove, dust), rises with the kopis
          cocked high behind his head (the held extreme, blade clear above the rim), then
          hacks down over the rim (arc smear); impact on the chop, blade past the rim
  hit     moves.hit_v2 medium (C3): ducks behind the shield, the pilos clanks down
  die     D1 v2 "crumple" (C1): onto his knees, then forward onto his front; the thureos slips off his arm and
          falls flat ahead of him (C7)
  attack  on the club beat (C5, moves.attack_ms("club"): the overhead hack)
  shield_lock  (items 51/52, extras sheet) THE WALL PLANTED: a dip, the slam with a squash and dust, then a held
          crouch behind the thureos, eyes over the rim, the kopis cocked high (Cover and the Shield Wall)
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
from ageborn_art import kit_bronze as K
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import heads as H
from ageborn_art import look
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_bronze as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo

SLUG = "shield_bearer"
GAIT_NAME = "biped"
NAME = "Shield Bearer"
HEIGHT_LU = 68
CANVAS = (300, 250)
FEET = (132, 216)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True

# the detail standard (art round W1, ageborn_art/look.py, kit_bronze_detail.py): the lifts and the model detail
# of audit 5.1 / 5.2. A player sees the thureos, the Boeotian helmet, the team shoulder guard, the legs and the
# kopis: the shield face gets a team-dark band with pale studs inside its rim (two tones), the plume a team-dark
# base, the dome an incised zigzag, the shoulder guards team-dark edging, the near hip a dagger that swings a
# frame late.
DETAIL_STANDARD = True
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# the head (Track FACES, item 55 T-R2): the Bronze round type (jowls, a bulb nose) with his own short beard, worried
# brows and drooping lids: the anxious wall of the line, a stocky build
HEAD_TYPE = H.card("bronze", "round", hair=None, beard=None, brow="worried", mouth="grim", smile_lid=0.0, lid=0.25,
                   lid_tilt=-0.6, marks=(), tone="fair")
BUILD = "stocky"
SKIN, HAIR = H.head_colors(HEAD_TYPE, B.SKIN, B.HAIR)
_FAR = lambda c: CL.scale(c, B.V3_FAR)        # noqa: E731 (sandal_legs_v3 darkens the far leg)
EDGE = "#F4ECD6"          # the kopis's honed edge (kit_bronze.kopis)
MATERIAL_KINDS = {SKIN: "skin", _FAR(SKIN): "skin", HAIR: "fur", B.PLUM: "cloth", B.LINEN: "cloth",
                  B.VERD: "cloth", _FAR(B.VERD): "cloth", B.VERD_DK: "cloth", B.LEATHER: "leather",
                  _FAR(B.LEATHER): "leather", B.LEATHER_DK: "leather", _FAR(B.LEATHER_DK): "leather",
                  B.BRONZE: "bronze", B.BRONZE_HI: "bronze", B.AGED: "bronze", B.AGED_DK: "bronze", EDGE: "bronze",
                  B.PLUM_DK: "wood", B.SAND: "wood", B.SAND_LT: "ceramic", "team": "cloth"}

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand (shield)
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)   # far hand (kopis), modelled pointing up (+Z)
HELM_C = (1.5, 0, 57.5)
SH_C = (HR[0] + 2.0, HR[1] - 6.5, HR[2] + 5.0)
SH_RX, SH_RZ, SH_D = 11.2, 19.5, 2.8


def _thureos_detail(rig, joint, c):
    """The thureos face in two tones: a team-dark band (2.6 lu) inside the rim with 16 pale studs on it."""
    KD.face_band(rig, joint, c, SH_RX, SH_RZ, SH_D, 1.3, 1.0, 3.6)
    cx, cy, cz = c
    A, C = SH_RX - 1.3 - 2.3, SH_RZ - 1.3 - 2.3
    g = Geo()
    for k in range(16):
        t = 2 * math.pi * (k + 0.5) / 16
        x, z = A * math.cos(t), C * math.sin(t)
        u = (x / (SH_RX - 1.3)) ** 2 + (z / (SH_RZ - 1.3)) ** 2
        y = cy + 0.2 - SH_D * 0.95 * math.sqrt(max(0.0, 1.0 - u)) - 0.6
        g.sphere((cx + x, y, cz + z), 1.0, cuts=2)
    rig.part(joint, g, B.SAND_LT, finish="metal", outline=0.4)


def _helmet_detail(rig, joint, c=HELM_C):
    """An incised zigzag round the near side of the Boeotian dome (aged bronze, 1.2 lu), above its band."""
    cx, cy, cz = c
    dome = Geo().blob((cx - 0.5, cy, cz + 2.0), (11.6, 11.2, 10.4), p=2.3)
    pts = [(cx - 9.6 + 2.4 * i, cz + 4.6 + (1.3 if i % 2 else -1.3)) for i in range(9)]
    KD.surface_line(rig, joint, dome, pts, 1.2, B.AGED_DK)


def build(rig):
    global RIG
    RIG = rig
    B.skeleton_v3(rig)           # walk v3: longer legs, planted feet (ANIM_SPEC 2.0 rule 5)
    B.sandal_legs_v3(rig, skin=SKIN, greaves=False, wraps=B.VERD)   # verdigris leg wraps (bronze is an accent only)

    g = Geo().blob((0, 0, 20.0), (10.6, 9.8, 6.0), p=2.4)
    rig.part("torso", g, B.PLUM)
    B.cuirass(rig, B.LINEN, trim=B.VERD, z=28.5, bulk=1.04)
    rig.secondary("hem", "hips", (0.5, 0, 17.0), (0.5, 0, 9.0), max_deg=10, gain=0.9)
    rig.rest_offset["hem"] = (0, 0, B.V3_LIFT + 3.0)        # hem >= 9 lu above the soles (the knees show)
    g = Geo().blob((0.6, 0, 13.6), (11.4, 10.6, 4.2), p=2.4, taper=(1.14, 0.94))     # plum skirt
    rig.part("hem", g, B.PLUM)
    g = Geo().blob((0.6, 0, 10.0), (11.6, 10.8, 1.1), p=3.0)
    rig.part("hem", g, B.VERD_DK, outline=0.5)
    g = Geo().blob((0.5, 0, 20.2), (11.6, 10.8, 1.7), p=3.2)
    rig.part("torso", g, B.LEATHER_DK, outline=0.6)
    for s, y in (("r", -12.0), ("l", 11.5)):                          # team shoulder guards
        g = Geo().blob((0.4, y, 37.0), (6.6, 5.8, 5.0), p=2.6)
        rig.part(f"arm_{s}", g, team=True)
        g = Geo().blob((0.4, y, 33.7), (6.9, 6.1, 1.35), p=2.8)        # team-dark edging (2.7 lu)
        look.team_part(rig, f"arm_{s}", g, outline=0.4)
    # a dagger in a dark sheath on the near hip (an aged bronze locket, chape and pommel), swinging a frame late
    KD.scabbard(rig, "dagger", "torso", (-3.4, -12.8, 20.6), (-7.8, -13.2, 12.4), r=(1.9, 1.35), hilt=3.6)

    # head: face kit, short beard, pilos on its own joint (clanks down, pops off)
    beard = Geo()
    for x, y, z, r in ((11.8, -2.8, 41.0, 2.6), (12.8, 0.4, 40.0, 2.7), (11.6, 3.2, 41.0, 2.4)):
        beard.blob((x, y, z), (r, r, r * 0.95), p=2.1)
    B.face_kit(rig, spec=HEAD_TYPE, skin=SKIN, brow=HAIR, cx=13.4, cz=50.0, eye_r=(3.8, 3.4, 4.5), extra=[beard],
               mouth_z=44.8, mouth_w=5.0)
    rig.part("head", beard, HAIR, finish="hair")
    rig.joint("helm", "head", HELM_C)
    K.boeotian(rig, "helm", c=HELM_C)
    _helmet_detail(rig, "helm")
    cx, cy, top = HELM_C[0], HELM_C[1], HELM_C[2] + 12.0                # the plume's tufts (kit_bronze.boeotian)
    KD.plume_base(rig, "plume", [(cx + dx, cy, top + dz, r) for dx, dz, r in
                                 ((1.0, 0.6, 3.2), (-2.6, 2.6, 3.8), (-6.6, 3.8, 3.4), (-10.0, 3.0, 2.6))])
    rig.joint("helm_loose", "root", HELM_C, hidden=True)
    K.boeotian(rig, "helm_loose", c=HELM_C, plume=False)
    _helmet_detail(rig, "helm_loose")

    for s in ("r", "l"):
        B.arm_parts(rig, s, SKIN, hand=SKIN, r0=4.2, r1=3.8)
    for s in ("r", "l"):
        g = Geo().blob((0, B.ARM_Y[s], B.HAND_Z + 3.4), (4.6, 4.6, 2.0), p=2.6)
        rig.part(f"fore_{s}", g, B.LEATHER, outline=0.7)

    # kopis in the far hand
    rig.joint("kopis", "hand_l", HL)
    tip = K.kopis(rig, "kopis", HL, length=24.0, width=1.9, blade=B.AGED)
    rig.track("kopisTip", "kopis", tip)

    # the thureos on the near hand
    rig.joint("shield", "hand_r", HR)
    K.oval_shield(rig, "shield", SH_C, rx=SH_RX, rz=SH_RZ, depth=SH_D, rim=B.AGED)
    _thureos_detail(rig, "shield", SH_C)

    # the loose shield for the death (falls flat on him)
    rig.joint("sh_loose", "root", (0, 0, 0), hidden=True)
    K.oval_shield(rig, "sh_loose", (0.0, -14.0, 0.0), rx=SH_RX, rz=SH_RZ, depth=SH_D, rim=B.AGED)
    _thureos_detail(rig, "sh_loose", (0.0, -14.0, 0.0))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.51, 48.94))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Bronze vocabulary): an olive wreath on
    the team chiton below the shield's edge, the palm behind his back (the helmet carries the team plume), the
    ribbons from its root."""
    rig.mark_spot_at("token", "torso", -6.0, 26.0, 7.5, 4, "wreath")
    rig.mark_spot("crest", "torso", (-13.0, 0.0, 40.0), 19.5, 7, "palm", layer="behind", turn=40)
    rig.mark_spot("motion", "torso", (-12.0, -5.0, 38.0), 16.0, 10, "ribbons")


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, armoured: dents, then cracks, the shield nearly split; never on
    the face or skin). The thureos is the largest surface the kopis never covers: one big mark low on its face
    (left of the spine) and one high on the right; the polished dome; the team shoulder guard; a torn strip
    from the back of the team cuirass band."""
    # screen positions: the shield face sits about 21.7 lu nearer the camera than the body, so it shows about
    # 3.9 lu further back and 6.3 lu lower than its character-space centre (the yaw and the camera's elevation)
    rig.damage_spot_at("shield", "shield", -7.5, 12.0, 9.0, "wood", team=True)
    rig.damage_spot_at("shield_high", "shield", 3.5, 33.0, 5.5, "wood", team=True)
    rig.damage_spot_at("helmet", "helm", -3.0, 68.5, 5.5, "metal", fill=B.BRONZE)
    rig.damage_spot_at("guard", "arm_r", -2.0, 36.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("hem", "torso", -10.0, 22.5, 9.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def shield(a, f, w=92.0):
    return B.arm("r", a, f, w, w_rest=90.0)


def blade(a, f, w):
    return B.arm("l", a, f, w, w_rest=90.0)


STANCE = merge(shield(-60, -14, 92), blade(-40, 30, 64), {"torso": {"r": -2}})
NO_BLADE = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l", "hand_l")}
NO_SHIELD = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")}


def _idle(f):
    # item 57 C4 (moves.idle_v3): on the first breath he peeks up over the rim (keys 1-2); on the second he ducks
    # (key 3), the kopis lifts (key 4) and taps the rim on the beat (key 5)
    peek = [0.0, 0.7, 1.0, -0.6, -0.2, 0.0][f]
    tap = [0.0, 0.0, 0.0, 0.3, 0.8, -0.6][f]

    def extra(ctx):
        return merge(blade(-40 + 10 * tap, 30 + 12 * tap, 64 + 10 * tap), {
            "head": {"z": 1.0 * peek, "r": -3 * peek}, "pupils": {"x": 0.4 * peek},
            "arm_r": {"r": -2 * ctx["c"]}, "helm": {"z": 0.3 * peek},
        })
    return M.idle_v3(f, NO_BLADE, extra=extra, face_blink=F.expr("blink"), blink=3)


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 77 ms ----------
RIG = None
SPEED = 81.25
LEGS = B.walk_legs_v3()
GAIT = M.march_gait(B.jog_gait(SPEED, LEGS))   # C8: the jog's stride and contacts, no flight
# walk carry: the kopis resting back on the far shoulder (blade up and back), pumping a little with
# the far arm; the shield held high on the near forearm (its foot >= 9 lu above the soles), swinging
# a frame late against the legs


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])                  # +1 = the near (shield) arm forward
        return merge(shield(-28 + 3 * c, 30 + 3 * c - 1.5 * lag, 92),    # the shield held steady
                     blade(-70 - 6 * c, 58 - 4 * c, 128 - 3 * lag),
                     {"helm": {"z": 0.35 * lag}, "kopis": {"r": -3 * lag}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l")}
    return M.march_v1(RIG, f, base, GAIT, legs=LEGS, lean=-5.0, extra=extra, report=report)


def _feet(pose, fr, fl, lr=0.0, ll=0.0, ar=0.0, al=0.0):
    """Planted feet by IK (near foot x, far foot x, lifts, foot angles)."""
    return B.plant(RIG, pose, LEGS, r=(fr, lr, ar), l=(fl, ll, al))


# 11 unique frames, moves.SMALL_MELEE_MS
#        read  dip  brace HOLD smear lead  IMP  over recoil settle settle
K_A = [-40, -60, -20, 110, 80, 50, 12, 2, 10, -30, -38]
K_F = [30, 0, 70, 150, 90, 30, -8, -20, -5, 20, 28]
# kopis direction in WORLD degrees (the torso lean is subtracted below)
K_WW = [64, 40, 110, 165, 100, 35, -22, -38, 20, 56, 62]
H_A = [-60, -48, -30, -42, -40, -36, -34, -34, -40, -54, -58]
H_F = [-14, -6, 8, -4, -4, -6, -6, -8, -10, -12, -14]
A_T = [-2, -8, -12, 12, 2, -10, -20, -22, -10, -4, -2]
A_H = [0, 6, 4, -8, -2, 4, 10, 10, 4, 1, 0]
A_Q = [-0.02, -0.12, -0.06, 0.1, 0.05, 0.02, -0.15, -0.11, -0.04, 0.02, 0.0]
A_X = [-0.5, -1.0, 3.0, -1.5, 2.0, 4.0, 6.0, 6.5, 4.0, 1.5, 0.5]
A_Z = [0.0, -3.0, -1.6, 1.6, 0.8, -0.4, -2.6, -2.2, -1.2, -0.3, 0.0]
# planted feet (ankle x): the near foot steps in with the brace and the chop, the far foot holds
A_FR = [2.0, 3.0, 8.0, 5.0, 8.0, 10.0, 13.0, 13.0, 10.0, 5.0, 2.5]
A_FL = [-2.0, -3.0, -3.0, -4.0, -2.0, -1.0, 1.0, 1.0, 0.0, -1.0, -2.0]
A_LR = [0, 0, 1.0, 0, 2.0, 1.0, 0, 0, 0, 0, 0]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(blade(K_A[f] - t, K_F[f] - t, K_WW[f] - t), shield(H_A[f], H_F[f], 92), {
        "torso": {"r": A_T[f]}, "head": {"r": A_H[f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    pose = _feet(pose, A_FR[f], A_FL[f], lr=A_LR[f])
    if f in (4, 5):
        pose.setdefault("kopis", {})["sz"] = 1.12
    if f in (1, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f in (2, 4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return pose


KOPIS_TIP = (HL[0] + 2.4, HL[1] - 0.6, HL[2] + 24.0)
KOPIS_MID = (HL[0] + 1.4, HL[1] - 0.6, HL[2] + 12.0)
SHIELD_FACE = (SH_C[0], SH_C[1] - 3.0, SH_C[2])


def _attack_clip():
    arc = {"kind": "arc", "joint": "kopis", "inner": KOPIS_MID, "outer": KOPIS_TIP, "color": B.SAND_LT,
           "white": 0.3, "taper": 0.2, "lines": 3}
    ov = {
        2: [{"kind": "burst", "joint": "hand_r", "point": (SHIELD_FACE[0] + 12.0, SHIELD_FACE[1], SHIELD_FACE[2]),
             "r0_lu": 4.0, "r1_lu": 9.0, "n": 4, "a0": -40.0, "arc": 80.0},
            {"kind": "dust", "ground": (8.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 4, "spread": 0.9}],
        4: [dict(arc, **{"from": 3, "t1": 0.95})],
        5: [dict(arc, **{"from": 3, "t0": 0.3, "t1": 0.95})],
        6: [dict(arc, **{"from": 5, "t0": 0.1, "t1": 0.9}),
            {"kind": "burst", "joint": "kopis", "point": KOPIS_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -80.0, "arc": 140.0},
            {"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 7, "spread": 0.8}],
    }
    # item 57 C5: the hack's own beat (moves.attack_ms("club")): a long wind-up, a fast drop, a heavy follow-through
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, extra=M.attack_timing("club", holdStep=3))


# -- attack B: flat cleave from behind the shield (ANIM_SPEC 2.2 "guard-and-cut") -------------------
# 0-1 = A read and dip, 2 crouch (the kopis pulled back), 3 HOLD (crouched behind the shield, the kopis
# drawn back LEVEL at the hip, the blade sticking out behind him), 4 smear, 5 lead, 6 IMPACT (a step in,
# the blade swept flat across at chest height past the rim), 7 overshoot, 8-10 = A recoil and settle
#      crouch HOLD smear lead  IMP  over
B_KA = [-120, -150, -60, -20, 0, 6]          # kopis (far) arm: upper arm, forearm (world deg)
B_KF = [-150, -175, -10, 10, 4, 0]
B_KW = [-170, -178, -60, -10, 4, 8]          # blade direction (world deg): straight back, then forward
B_HA = [-44, -40, -40, -46, -56, -56]        # shield arm (torso deg)
B_HF = [-6, 0, -4, -10, -20, -20]
B_T = [-8, -14, 2, -6, -14, -16]
B_H = [6, 10, 2, 4, 8, 8]
B_X = [-1.0, -2.5, 2.0, 5.0, 7.5, 8.0]
B_Z = [-3.0, -5.5, -4.0, -3.0, -3.0, -2.8]
B_Q = [-0.06, -0.12, 0.04, 0.0, -0.12, -0.08]
B_FR = [4.0, 6.0, 9.0, 12.0, 15.0, 15.0]
B_FL = [-5.0, -7.0, -6.0, -4.0, -3.0, -3.0]
B_LR = [0.0, 0.0, 2.5, 1.0, 0.0, 0.0]


def _b_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    k = i - 2
    t = B_T[k]
    pose = merge(blade(B_KA[k] - t, B_KF[k] - t, B_KW[k] - t), shield(B_HA[k], B_HF[k], 92), {
        "torso": {"r": t, "rz": [-14, -24, 6, 18, 26, 26][k]}, "head": {"r": B_H[k]},
    }, M.body_about((0, 0, 22), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    pose = _feet(pose, B_FR[k], B_FL[k], lr=B_LR[k])
    if i in (4, 5):
        pose.setdefault("kopis", {})["sz"] = 1.14
    if i in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_b():
    arc = {"kind": "arc", "joint": "kopis", "inner": KOPIS_MID, "outer": KOPIS_TIP, "color": B.SAND_LT,
           "white": 0.3, "taper": 0.2, "lines": 3}
    ov = {
        4: [dict(arc, **{"from": 3, "t1": 0.95})],
        5: [dict(arc, **{"from": 3, "t0": 0.35, "t1": 0.95})],
        6: [dict(arc, **{"from": 5, "t0": 0.1, "t1": 0.9}),
            {"kind": "burst", "joint": "kopis", "point": KOPIS_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 13, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, overlays=ov, reuse=reuse)


# -- attack C: shield shove, then a low hack at the legs --------------------------------------------
# 0-1 = A's, 2 the shove (shield driven forward, dust), 3 HOLD (a deep crouch behind the shield, the
# kopis cocked LOW behind the hip, point down), 4 smear, 5 lead, 6 IMPACT (the blade hacked low and
# forward under the rim, near the ground), 7 overshoot, 8-10 = A's
#      shove HOLD smear lead  IMP  over
C_KA = [-110, -130, -80, -50, -40, -38]
C_KF = [-120, -150, -60, -40, -36, -34]
C_KW = [-100, -120, -70, -40, -30, -28]       # blade pointing down and back, then low forward
C_HA = [-10, -36, -34, -30, -26, -26]         # the shove: shield arm driven forward
C_HF = [8, -2, 0, 2, 4, 4]
C_T = [-18, -26, -24, -30, -36, -36]
C_H = [10, 16, 14, 18, 22, 22]
C_X = [4.0, 0.0, 3.0, 6.0, 9.0, 9.5]
C_Z = [-3.0, -9.0, -8.5, -9.0, -10.0, -9.8]
C_Q = [-0.04, -0.14, 0.02, -0.02, -0.16, -0.12]
C_FR = [9.0, 8.0, 11.0, 14.0, 17.0, 17.0]
C_FL = [-3.0, -9.0, -8.0, -7.0, -6.0, -6.0]
C_LR = [0.0, 0.0, 1.5, 0.5, 0.0, 0.0]


def _c_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    k = i - 2
    t = C_T[k]
    pose = merge(blade(C_KA[k] - t, C_KF[k] - t, C_KW[k] - t), shield(C_HA[k], C_HF[k], 92), {
        "torso": {"r": t}, "head": {"r": C_H[k]},
    }, M.body_about((0, 0, 22), x=C_X[k], z=C_Z[k], q=C_Q[k]))
    pose = _feet(pose, C_FR[k], C_FL[k], lr=C_LR[k])
    if i in (4, 5):
        pose.setdefault("kopis", {})["sz"] = 1.14
    if i == 3:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_c():
    arc = {"kind": "arc", "joint": "kopis", "inner": KOPIS_MID, "outer": KOPIS_TIP, "color": B.SAND_LT,
           "white": 0.3, "taper": 0.2, "lines": 3}
    ov = {
        2: [{"kind": "burst", "joint": "hand_r", "point": (SHIELD_FACE[0] + 12.0, SHIELD_FACE[1], SHIELD_FACE[2]),
             "r0_lu": 4.0, "r1_lu": 10.0, "n": 4, "a0": -40.0, "arc": 80.0},
            {"kind": "dust", "ground": (12.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 17, "spread": 1.0}],
        4: [dict(arc, **{"from": 3, "t1": 0.95})],
        5: [dict(arc, **{"from": 3, "t0": 0.3, "t1": 0.95})],
        6: [dict(arc, **{"from": 5, "t0": 0.1, "t1": 0.9}),
            {"kind": "burst", "joint": "kopis", "point": KOPIS_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -110.0, "arc": 120.0},
            {"kind": "dust", "ground": (24.0, 0.0), "size_lu": 6.0, "puffs": 4, "seed": 19, "spread": 1.0}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, overlays=ov, reuse=reuse)


def _hit(k):
    # item 57 C3 medium (armoured): he ducks behind the shield, the hips sink, the pilos clanks down
    def recoil(a):
        return merge(shield(-60 + 16 * max(a, 0), -14 + 20 * max(a, 0), 92),
                     {"arm_l": {"r": 12 * a}, "kopis": {"r": 10 * a}, "head": {"r": 10 * a}, "torso": {"r": 6 * a},
                      "brow": {"z": 1.2 * max(a, 0)}})
    pose = M.hit_v2(k, "medium", NO_SHIELD, recoil, face_hurt=F.expr("squeeze", "grit"))
    return merge(pose, {"helm": {"z": [-1.0, -2.4, -0.8, 0.3, 0.0][k], "r": [3, -4, 2, -1, 0][k]}})


# die D1 v2 "crumple" (C1, C10): the knees go, he drops onto them behind the shield, then folds forward onto his
# front; the thureos slips off his arm as he tips, falls one arc ahead of him (C7) and lands flat
DIE_NAME = "d1.crumple"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_DIST = round(M.vary(SLUG, "d1.dist", 0.9, 1.1), 3)
DIE_CZ, DIE_LIE = 28.0, 18.0
SH_LOOSE = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=3, start=(14.0, 22.0), v0=(70.0, 40.0), floor_z=11.0, r0=-10.0,
                       spin_dps=-300.0, g=1600.0, lie_at=-90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        if SH_LOOSE[kk] is None:
            return {}
        x, z, r = SH_LOOSE[kk]
        return {"shield": {"hide": True}, "sh_loose": {"show": True, "x": x, "z": z, "r": r},
                "arm_l": {"r": 30.0 * M.D1_V2["crumple"]["poses"][kk].get("lie", 0.0)}}
    return K2.die_d1v2(k, "crumple", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, dist=DIE_DIST)


def _die_clip():
    land = M.d1v2_land_x("crumple", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {5: [M.ground_dust(land, size_lu=9.5, seed=74, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): crouched behind the thureos with his shoulder in it, the kopis cocked over the rim, bobbing
def _ready(f):
    def extra(ctx):
        return merge(shield(-60 + 2 * ctx["rock"], -24, 94), blade(60 - 4 * ctx["lift"], 100 - 4 * ctx["lift"],
                                                                  130 - 4 * ctx["lift"]))
    guard = merge({k2: v for k2, v in STANCE.items() if k2 not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l",
                                                                    "hand_l")},
                  {"torso": {"r": -10}, "head": {"r": 7}, "thigh_r": {"r": 14}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -2.0}, "pupils": {"x": 0.5}},
                  F.expr("grit"), {"brow": {"z": -1.0}})
    return M.ready_v1(f, guard, extra=extra)


# -- items 51/52 pose: shield_lock (Cover's tell and the Shield Wall's; the extras sheet, pipeline.POSE_CLIPS) ------
# The thureos raised and planted. From the guard he dips (the anticipation: the knees give, the shield drawn up to
# the chest, the far foot stepping back and the near one lifting), drives the shield forward and down onto the planted
# near foot with a 0.9 / 1.1 squash (dust at its foot, three impact lines), rebounds a touch, then holds: crouched
# behind the wall of the shield with his shoulder in it, the near leg forward, the far leg back on the ball of its
# foot, the pilos and his eyes over the rim and the kopis cocked high behind, ready to hack over it. Steps 0-2 are the
# 260 ms lock, played once; steps 3-6 the 800 ms held loop (`loopFrom` 3: he leans in, the shield nudges forward, he
# settles back; the plume a frame late). The feet are planted by IK on fixed marks from the slam on.
LOCK_MS = [80, 90, 90]
HOLD_MS = [220, 180, 220, 180]
#            x     z     q     torso head  shield (a, f, w)  kopis (a, f, w world)  near foot (x, lift, ang)  far foot
LOCK = [(-0.5, -3.0, -0.04, 2, -2, (-38, -4, 92), (20, 70, 100), (4.0, 2.5, 10.0), (-6.0, 0.0, -10.0)),   # dip
        (2.5, -6.5, -0.10, -12, 8, (-62, -52, 96), (70, 112, 138), (9.0, 0.0, 0.0), (-8.0, 0.0, -20.0)),  # SLAM
        (2.0, -5.0, 0.03, -12, 8, (-58, -48, 97), (78, 118, 142), (9.0, 0.0, 0.0), (-8.0, 0.0, -20.0))]   # rebound
HOLD = (2.0, -5.6, 0.0, -12, 8, (-58, -48, 96), (80, 120, 144), (9.0, 0.0, 0.0), (-8.0, 0.0, -20.0))


def _lock_pose(f):
    if f < 3:
        x, z, q, t, h, (ha, hf, hw), (ka, kf, kw), nr, fl = LOCK[f]
        br = 0.0
    else:
        br = [0.0, 0.5, 1.0][f - 3]
        x, z, q, t, h, (ha, hf, hw), (ka, kf, kw), nr, fl = HOLD
        x, z, t, h = x + 0.6 * br, z - 0.4 * br, t - 2.0 * br, h + 1.5 * br
        ha, hf, kw = ha + 1.5 * br, hf + 1.5 * br, kw - 3.0 * br
    pose = merge(blade(ka - t, kf - t, kw - t), shield(ha, hf, hw), {
        "torso": {"r": t}, "head": {"r": h}, "pupils": {"x": 0.5},
    }, M.body_about((0, 0, 22), x=x, z=z, q=q))
    pose = _feet(pose, nr[0], fl[0], lr=nr[1], ll=fl[1], ar=nr[2], al=fl[2])
    if f == 1:
        return merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return merge(pose, F.expr("grit"), {"brow": {"z": -1.0 if f == 0 else -0.9}})


def _shield_lock():
    ov = {1: [{"kind": "dust", "ground": (15.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 62, "spread": 0.9},
              {"kind": "burst", "joint": "hand_r", "point": (SHIELD_FACE[0] + 12.0, SHIELD_FACE[1], SHIELD_FACE[2]),
               "r0_lu": 4.0, "r1_lu": 8.5, "n": 3, "a0": -30.0, "arc": 60.0}]}
    return M.clip("shield_lock", [_lock_pose(f) for f in range(6)], LOCK_MS + HOLD_MS, loop=True,
                  sequence=[0, 1, 2, 3, 4, 5, 4], overlays=ov, extra={"loopFrom": 3})


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
        _shield_lock(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
