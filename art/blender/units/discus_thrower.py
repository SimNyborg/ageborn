"""Discus Thrower: Bronze Age Common Ranged Discus (CONTENT_PLAN 5.2 #4). The discus skips to a second
target (chain 2), ~68 lu.

A viewer expects a discus thrower to coil, spin round and let the disc fly, and to jog with the
disc tucked under the arm.

Look: a broad-shouldered athlete with short curls, a team headband with long ties, a team exomis
(the far shoulder bare) with a sandstone hem, laced sandals. The discus is a polished bronze disc
with a sandstone rim and a lambda in the middle, held flat-on to the camera so it reads at 1x.

Animation (cartoon kit v2):
  idle    moves.idle_v3 (item 57 C4): weighs the discus, then rolls it in his fingers with a shoulder turn
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1, 81.25 lu/s): the discus tucked against
          the hip, the free arm pumping, planted feet
  attack_b  STANDING SIDE-ARM FLING: no spin; he stands tall, turns his shoulders away with the disc
          drawn back level at shoulder height (held extreme), then slings it flat and low
  attack  ONE-AND-A-HALF SPIN: crouch and coil (the Discobolus held extreme: knees bent, torso
          twisted, the discus arm far back and high), spin round on the front foot (ring smear,
          his back with the team stripe flashing past), and release flat at shoulder height
          (the disc leaves on the impact frame); the back leg kicks up in the follow-through,
          then a new disc is handed up from his belt pouch
          A and B hold the coil with a small rock while the sim wind-up lasts (holdLoop)
  hit     moves.hit_v2 light (C3): ties flick
  die     D3 v2 "wobble" (C9): wobbles away and back, sits down hard; the discus rolls away on its edge (C7)
"""
import math

from ageborn_art import aimed as AIMED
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

SLUG = "discus_thrower"
GAIT_NAME = "biped"
NAME = "Discus Thrower"
HEIGHT_LU = 68
CANVAS = (300, 250)
FEET = (140, 216)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 32)}
NO_RETIME = True

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)
DISC_C = (HR[0] + 1.5, HR[1] - 3.2, HR[2] - 1.0)

# the detail standard (art round W1, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# The athlete's team exomis gets a team-dark clavus and a team-dark band over the hem (two tones), the belt an
# aged bronze buckle, and the athlete's kit hangs from it on a follow-through joint: a round oil flask
# (aryballos, black-figure band) on a cord and a curved bronze strigil; a leather wrap on the throwing wrist.
DETAIL_STANDARD = True
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# the head (Track FACES, item 55 T-R2): the Bronze bruiser as an athlete (a clean square jaw, a straight nose,
# confident half-lids, a smirk) under his own short curls: a stocky build
HEAD_TYPE = H.card("bronze", "bruiser", hair=None, beard=None, nose="long", nose_k=0.95, eyes="round", eye_k=0.9,
                   pupil_k=1.0, lid=0.32, lid_tilt=0.2, brow="stern", brow_w=1.1, ridge=0.6, mouth="smirk",
                   tone="rosy")
BUILD = "stocky"
SKIN, HAIR = H.head_colors(HEAD_TYPE, B.SKIN, B.HAIR)
_FAR = lambda c: CL.scale(c, B.V3_FAR)        # noqa: E731 (sandal_legs_v3 darkens the far leg)
FLASK = "#B49478"          # the aryballos's clay (saturation 0.33, under the colour rule)
FLASK_DK = "#4A3A33"       # its black-figure band and neck
MATERIAL_KINDS = {SKIN: "skin", _FAR(SKIN): "skin", HAIR: "fur", B.LEATHER: "leather", _FAR(B.LEATHER): "leather",
                  B.LEATHER_DK: "leather", _FAR(B.LEATHER_DK): "leather", B.SAND_LT: "cloth", B.SAND_DK: "stone",
                  B.BRONZE: "bronze", B.BRONZE_HI: "bronze", B.AGED: "bronze", B.VERD: "bronze",
                  FLASK: "ceramic", FLASK_DK: "ceramic", "team": "cloth"}


def _disc(rig, joint, c):
    cx, cy, cz = c
    g = Geo().blob((cx, cy, cz), (7.0, 1.7, 7.0), p=2.0)
    rig.part(joint, g, B.BRONZE, finish=B.POLISH)
    g = Geo().blob((cx, cy - 0.3, cz), (7.3, 1.3, 7.3), p=2.0)
    g.clip((cx, cy - 0.2, cz), (0, 1, 0))
    rig.part(joint, g, B.SAND_DK, outline=0.6)
    g = Geo().blob((cx, cy - 0.5, cz), (5.4, 1.4, 5.4), p=2.0)
    rig.part(joint, g, B.BRONZE_HI, finish=B.POLISH, outline=0.4)
    K.lambda_mark(rig, joint, (cx, cy - 1.8, cz), size=0.9, color=B.SAND_LT)


def build(rig):
    global RIG
    RIG = rig
    B.skeleton_v3(rig)           # walk v3: longer legs, planted feet (ANIM_SPEC 2.0 rule 5)
    B.sandal_legs_v3(rig, skin=SKIN, greaves=False)
    K.tunic(rig, team=True, hem_color=B.SAND_LT, bulk=1.06)
    rig.rest_offset["hem"] = (0, 0, B.V3_LIFT + 1.0)        # hem >= 9 lu above the soles
    # a team stripe down the back so the spin frames keep their team share
    g = Geo().blob((-9.6, 0, 28.0), (2.4, 7.6, 10.4), p=2.6)
    rig.part("torso", g, team=True, outline=0.6)
    g = Geo().blob((7.0, -9.0, 15.4), (3.6, 2.4, 3.0), p=2.6)          # belt pouch
    rig.part("torso", g, B.LEATHER, outline=0.6)
    # two tones on the team exomis (shells that follow the tunic and the skirt): a team-dark clavus (3.4 lu) down
    # the near side of the chest and a team-dark band (3.4 lu) over the linen hem
    g = KD.stripe_x((0.2, 0, 28.0), (10.2 * 1.06, 9.4 * 1.06, 11.4), 1.4, 4.8, z0=19.0, z1=39.0, taper=(1.1, 0.92))
    look.team_part(rig, "torso", g, outline=0)
    g = KD.band_z((0.6, 0, 14.6), (11.6 * 1.06, 10.6 * 1.06, 5.6), 11.0, 14.4, taper=(1.16, 0.92))
    look.team_part(rig, "hem", g, outline=0)
    g = Geo().blob((11.2, -2.6, 20.4), (1.9, 2.8, 2.4), p=2.4)          # an aged bronze belt buckle
    rig.part("torso", g, B.AGED, finish="metal", outline=0.4)
    # the athlete's kit on a cord from the belt behind the near hip: a round oil flask and a curved strigil,
    # swinging a frame late
    rig.secondary("kit", "torso", (-5.0, -11.4, 20.0), (-6.0, -12.0, 9.0), max_deg=16, gain=1.3)
    g = Geo().capsule((-4.6, -11.6, 20.2), (-5.6, -12.2, 15.4), 0.6)
    rig.part("kit", g, B.LEATHER_DK, outline=0.4)
    g = Geo().sphere((-5.8, -12.4, 12.6), 2.9, cuts=4)
    rig.part("kit", g, FLASK, finish="gloss", outline=0.6)
    g = Geo().blob((-5.8, -12.4, 12.8), (3.05, 3.05, 0.9), p=2.4)     # black-figure band round the belly
    g.capsule((-5.7, -12.3, 15.0), (-5.6, -12.3, 16.2), 1.2)           # the neck and lip
    rig.part("kit", g, FLASK_DK, outline=0.4)
    g = Geo()                                                          # the strigil: a curved bronze scraper
    pts = [(-3.6, 19.0), (-2.4, 16.0), (-2.2, 13.0), (-3.0, 10.4), (-4.4, 9.2)]
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        g.capsule((x0, -13.2, z0), (x1, -13.2, z1), 0.9)
    rig.part("kit", g, B.AGED, finish="metal", outline=0.5)
    # bare far shoulder (exomis): a skin cap over the tunic on the far side
    g = Geo().blob((0.4, 9.6, 35.4), (7.0, 4.6, 5.2), p=2.4)
    rig.part("torso", g, SKIN)

    B.face_kit(rig, spec=HEAD_TYPE, skin=SKIN, brow=HAIR, cx=13.4, cz=50.0, eye_r=(3.8, 3.4, 4.5), brow_tilt=1.4,
               mouth_z=43.6)
    K.curly_hair(rig, z=-1.0, scale=0.96)
    K.headband(rig)
    rig.secondary("ties", "head", (-10.0, 0, 55.0), (-20.0, 0, 48.0), max_deg=18, gain=1.4)
    g = Geo().slab([(-10.0, 56.6), (-20.5, 52.0), (-21.5, 47.5), (-17.5, 50.6), (-10.0, 53.4)], 0.0, 1.4)
    g.slab([(-10.0, 55.6), (-17.5, 48.6), (-16.8, 44.6), (-14.4, 48.0), (-10.0, 53.0)], 2.0, 1.4)
    rig.part("ties", g, team=True, outline=0.6)

    for s in ("r", "l"):
        B.arm_parts(rig, s, SKIN, hand=SKIN, r0=4.4, r1=3.9)
    g = Geo().blob((0.3, B.ARM_Y["l"], 33.0), (4.8, 4.6, 1.4), p=2.8)
    rig.part("arm_l", g, B.VERD, finish="metal", outline=0.5)
    g = Geo().blob((0, B.ARM_Y["r"], B.HAND_Z + 3.6), (4.5, 4.5, 2.6), p=2.6)    # a leather wrist wrap
    rig.part("fore_r", g, B.LEATHER, outline=0.7)

    rig.joint("disc", "hand_r", HR)
    _disc(rig, "disc", DISC_C)
    rig.track("muzzle", "disc", DISC_C)
    rig.joint("disc_loose", "root", (0, 0, 0), hidden=True)
    _disc(rig, "disc_loose", (0.0, -12.0, 6.0))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (1.64, 50.09))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Bronze vocabulary): an olive wreath on
    his near shoulder (the discus and his arms cover the chiton in the idle and the walk), the palm in his hair at
    the back of the head, the ribbons from his belt (the headband's ties already trail from his head)."""
    rig.mark_spot_at("token", "arm_r", -3.0, 32.0, 7.5, 4, "wreath")
    rig.mark_spot("crest", "head", (-10.0, -3.0, 62.0), 16.5, 7, "palm", turn=35)
    rig.mark_spot("motion", "torso", (-11.0, -6.0, 24.0), 16.0, 10, "ribbons")


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, Bronze soldier; never on the face or skin): the team exomis in
    front below the throwing arm, the team stripe on the back (it faces the camera through the spin), the
    team skirt, the leather pouch; a strip torn from the skirt's hem."""
    rig.damage_spot_at("tunic", "torso", 2.0, 27.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("back", "torso", -9.6, 30.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("skirt", "hem", 3.0, 17.5, 6.0, "cloth", team=True)
    rig.damage_spot_at("pouch", "torso", 7.0, 15.0, 5.0, "hide", fill=B.LEATHER)
    rig.damage_spot_at("hem", "hem", -4.0, 15.0, 10.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def throw(a, f, w=0.0):
    return B.arm("r", a, f, w, w_rest=0.0)


def other(a, f):
    return B.arm("l", a, f)


STANCE = merge(throw(-30, 30, 10), other(-60, -20), {"torso": {"r": -2}})
TUCK = merge(throw(-80, -40, -20), other(-60, -20))


def _idle(f):
    # item 57 C4 (moves.idle_v3): he weighs the discus on the first breath (key 2) and rolls it over in his fingers
    # with a little shoulder turn on the second (keys 4-5)
    roll = [0.0, 0.2, 0.5, 0.0, 1.0, -0.3][f]

    def extra(ctx):
        return merge(throw(-30 + 4 * roll, 30 + 6 * roll, 10 + 30 * roll), {
            "arm_l": {"r": 3 * ctx["c"]}, "torso": {"rz": 3 * roll}})
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=3)


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 77 ms ----------
RIG = None
SPEED = 81.25
LEGS = B.walk_legs_v3()
GAIT = B.jog_gait(SPEED, LEGS)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = math.cos(ctx["lag_p"])                   # +1 = the far arm forward
        return merge(throw(-84 + 4 * c, -44 + 4 * c, -20), other(-90 + 34 * c, -90 + 34 * c + 70 + 15 * c),
                     {"disc": {"r": 4 * lag}})
    base = {k: v for k, v in STANCE.items() if not k.startswith(("arm_", "fore_", "hand_"))}
    return M.walk_v3(RIG, f, base, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0, extra=extra, report=report)


def _feet(pose, fr, fl, lr=0.0, ll=0.0, ar=0.0, al=0.0):
    return B.plant(RIG, pose, LEGS, r=(fr, lr, ar), l=(fl, ll, al))


# 12 steps: read, dip, coil, HOLD, rock (holdLoop partner), spin1, spin2 | RELEASE, follow, recover,
# hand, settle. Pre-impact 290 of 680 ms (impactAt 0.4265); the hold is 35% of the pre-impact time.
ATK_MS = [30, 40, 40, 102, 30, 30, 18, 120, 60, 50, 70, 90]
ATK_IMPACT = 7
#        read  dip  coil HOLD rock spin1 spin2 REL  follow recov hand  settle
D_A = [-30, -70, 150, 165, 160, 120, 20, -5, -40, -60, -40, -30]
D_F = [30, -40, 165, 175, 170, 140, 15, -5, -60, -30, 10, 28]
D_W = [10, -20, 180, 190, 184, 150, 20, 0, -40, -20, 20, 10]
O_A = [-60, -40, -20, -10, -14, 40, 20, -60, -100, -70, -55, -60]
O_F = [-20, -10, 20, 40, 36, 60, 0, -70, -110, -50, -10, -20]
A_T = [-2, -12, 8, 14, 12, 0, -8, -20, -24, -10, -4, -2]
A_RZ = [0, -10, -50, -70, -66, 150, 300, 360, 380, 360, 360, 360]
A_H = [0, 4, -4, -6, -5, 0, 4, 8, 10, 4, 0, 0]
A_Q = [-0.02, -0.12, 0.02, 0.06, 0.04, 0.02, 0.0, -0.14, -0.1, -0.04, 0.01, 0.0]
A_X = [0.0, -1.0, -3.0, -4.0, -3.8, -1.0, 2.0, 6.0, 7.0, 4.5, 2.0, 0.5]
A_Z = [0.0, -3.2, -2.4, -2.0, -2.4, 1.4, 1.0, -1.6, -1.4, -0.6, -0.2, 0.0]
A_FR = [2.0, 3.0, 4.0, 5.0, 5.0, 3.0, 4.0, 9.0, 10.0, 7.0, 4.0, 2.5]
A_FL = [-2.0, -4.0, -7.0, -8.0, -8.0, -5.0, -4.0, -3.0, -3.0, -2.5, -2.0, -2.0]
A_LL = [0, 0, 0, 0, 0, 3.0, 2.0, 0, 4.0, 0, 0, 0]


# aimed throws at flyers (queue item 44; kit_bronze_detail.aimed_hand, the discus has no measured axis): a turn of
# `turn` degrees up raises the throwing arm and the disc with it, leans him back into the throw, tips the head and
# the eyes up and lifts the free arm toward the target; the feet stay planted. The coil and the spin's first half
# stay the base clip's frames; the throw rises into the aim through the second half of the spin and falls out of
# it in the follow-through.
AIM_LEAN = 0.22           # torso r per degree of turn (positive leans back)
AIM_ARM = (0.6, 0.8)      # upper arm and forearm: their share of the turn (world degrees); the hand takes it all
AIM_HEAD = 0.35           # head r per degree, on top of the lean (the face tips up, out of the arm's way)
AIM_OFF = 0.5             # the free arm
AIM_EYES = 0.010          # pupils z per degree
#         read dip coil HOLD rock spin1 spin2 REL follow recov hand settle
AIM_W = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.5, 1.0, 0.6, 0.25, 0.0, 0.0]
#         read dip turn HOLD rock smear lead REL follow recov hand settle
AIM_W_B = [0.0, 0.0, 0.0, 0.0, 0.0, 0.4, 0.8, 1.0, 0.6, 0.25, 0.0, 0.0]


def _aimed(pose, turn):
    """The eyes follow the aim."""
    if not turn:
        return pose
    p = dict(pose.get("pupils", {}))
    p["z"] = p.get("z", 0.0) + AIM_EYES * turn
    return merge(pose, {"pupils": p})


def _attack_pose(f, turn=0.0):
    t = A_T[f] + AIM_LEAN * turn
    ka, kf = AIM_ARM
    pose = merge(throw(D_A[f] + ka * turn - t, D_F[f] + kf * turn - t, D_W[f] + turn - t),
                 other(O_A[f] + AIM_OFF * turn - t, O_F[f] + AIM_OFF * turn - t), {
        "torso": {"r": t}, "head": {"r": A_H[f] + AIM_HEAD * turn},
        "disc": {"hide": f in (7, 8, 9)},
    }, M.body_about((0, 0, 24), x=A_X[f], z=A_Z[f], q=A_Q[f], rz=A_RZ[f]))
    pose = _feet(pose, A_FR[f], A_FL[f], ll=A_LL[f])
    if f == 10:
        pose["disc"]["s"] = 0.85
    if f in (1, 2, 3, 4):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif f in (5, 6, 7, 8):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return _aimed(pose, turn)


def _attack_clip():
    poses = [_attack_pose(f) for f in range(12)]
    spin_from = merge(poses[5], M.body_about((0, 0, 24), x=A_X[5], z=A_Z[5], q=A_Q[5], rz=-40))
    ring = {"kind": "arc", "joint": "disc", "inner": (HR[0], HR[1], HR[2] + 1.0), "outer": DISC_C,
            "color": B.SAND_LT, "white": 0.35, "taper": 0.15, "lines": 3, "band": 0.4}
    ov = {
        5: [dict(ring, **{"pose_from": spin_from, "t1": 0.95})],
        6: [dict(ring, **{"from": 5, "t0": 0.2, "t1": 0.95})],
        7: [{"kind": "burst", "joint": "hand_r", "point": (HR[0] + 6.0, HR[1], HR[2]), "r0_lu": 3.0,
             "r1_lu": 9.0, "n": 4, "a0": -40.0, "arc": 80.0},
            {"kind": "dust", "ground": (8.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 5, "spread": 0.9}],
        2: [{"kind": "dust", "ground": (-4.0, 0.0), "size_lu": 4.0, "puffs": 3, "seed": 2, "spread": 0.7}],
    }
    return M.clip("attack", poses, ATK_MS, impact=ATK_IMPACT, smear=5, overlays=ov,
                  extra={"holdStep": 3, "holdLoop": [3, 4]})


# -- attack B: standing side-arm fling, no spin (ANIM_SPEC 2.2 throwers: side-arm) --------------------
# 0-1 = A read and dip, 2 turn, 3 HOLD (standing tall, shoulders turned away, the disc drawn back LEVEL
# at shoulder height, the free arm pointing at the target), 4 rock, 5 smear (slung round flat),
# 6 lead, 7 RELEASE (flat and low in front, leaning in), 8-11 = A's
#      turn HOLD rock smear lead  REL
B_A = [-150, -175, -172, -90, -20, -5]
B_F = [-160, -178, -176, -80, -10, 0]
B_W = [-170, -180, -178, -90, -10, 0]
B_OA = [-10, 0, 4, -30, -70, -90]
B_OF = [-4, 0, 4, -40, -80, -100]
B_T = [6, 8, 7, -2, -12, -18]
B_RZ = [-8, -12, -11, 0, 10, 14]
B_H = [-2, -4, -3, 2, 6, 8]
B_X = [-1.0, -2.0, -1.8, 1.0, 4.0, 6.0]
B_Z = [0.6, 1.0, 0.8, 0.0, -1.2, -2.0]
B_Q = [0.03, 0.06, 0.04, 0.0, -0.06, -0.12]
B_FR = [2.0, 1.0, 1.0, 5.0, 8.0, 11.0]
B_FL = [-4.0, -6.0, -6.0, -5.0, -4.0, -3.0]
B_LR = [0, 0, 0, 2.0, 1.0, 0]


def _b_pose(i, turn=0.0):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i, turn)
    k = i - 2
    t = B_T[k] + AIM_LEAN * turn
    ka, kf = AIM_ARM
    pose = merge(throw(B_A[k] + ka * turn - t, B_F[k] + kf * turn - t, B_W[k] + turn - t),
                 other(B_OA[k] + AIM_OFF * turn - t, B_OF[k] + AIM_OFF * turn - t), {
        "torso": {"r": t, "rz": B_RZ[k]}, "head": {"r": B_H[k] + AIM_HEAD * turn}, "disc": {"hide": i == 7},
    }, M.body_about((0, 0, 24), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    pose = _feet(pose, B_FR[k], B_FL[k], lr=B_LR[k])
    pose = merge(pose, F.expr("grit") if i in (2, 3, 4) else F.expr("yell"), {"brow": {"z": -1.0}})
    return _aimed(pose, turn)


def _attack_b():
    ring = {"kind": "arc", "joint": "disc", "inner": (HR[0], HR[1], HR[2] + 1.0), "outer": DISC_C,
            "color": B.SAND_LT, "white": 0.35, "taper": 0.2, "lines": 3}
    ov = {
        5: [dict(ring, **{"from": 4, "t1": 0.95})],
        6: [dict(ring, **{"from": 5, "t0": 0.2, "t1": 0.95})],
        7: [{"kind": "burst", "joint": "hand_r", "point": (HR[0] + 6.0, HR[1], HR[2]), "r0_lu": 3.0,
             "r1_lu": 9.0, "n": 4, "a0": -20.0, "arc": 70.0},
            {"kind": "dust", "ground": (10.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 9, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10),
             11: ("attack", 11)}
    return M.clip("attack_b", [_b_pose(i) for i in range(12)], ATK_MS, impact=ATK_IMPACT, overlays=ov,
                  reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 light: rocked back and down, the throwing arm jolts, the ties flick
    def recoil(a):
        return {"arm_r": {"r": 18 * a}, "arm_l": {"r": 36 * a}, "fore_l": {"r": 20 * a}, "ties": {"r": 10 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D3 v2 "wobble" (C9): dizzy, he wobbles away and back and sits down hard; the discus slips from his fingers on
# the first wobble, lands on its edge and rolls away ahead of him (C7: the roll is a ground prop, its spin matches the
# distance it covers)
DIE_NAME = "d3.wobble"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ = 26.0
# the path of the disc's centre (it sits 6 lu above the loose joint): it lands on its rim and rolls on
DISC_VX = 40.0                                     # its speed ahead (lu/s): a short roll keeps the sheet in budget
_DISC = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(10.0, 26.0), v0=(DISC_VX, 30.0), floor_z=7.3,
                    r0=0.0, spin_dps=0.0, g=1700.0, bounce=0.15, lie_at=0.0, lie_every=360.0)
DISC_R, DISC_OFF = 7.3, 6.0                        # rim radius, centre height above the loose joint (lu)
DISC_ROLL = 0.9                                    # after the hop it keeps 0.9 of its speed and slows to a stop


def _disc_at(k):
    """The loose joint's (x, z, r) for pose k: after landing it rolls on, slowing over 0.4 s; the disc turns about
    its own centre by the distance it has covered (a roll of 2*pi*r per turn), so the joint is placed back from the
    centre by the turned offset."""
    if _DISC[k] is None:
        return None
    cx, cz, _ = _DISC[k]
    times = M.step_times(DIE_NAME, DIE_TEMPO)
    t0 = times[1][0]
    t = (times[k][0] + times[k][1] * 0.5 - t0) / 1000.0 if k > 1 else 0.0
    tl = (30.0 + math.sqrt(30.0 * 30.0 + 2 * 1700.0 * (26.0 - 7.3))) / 1700.0
    if t > tl:
        u = min(1.0, (t - tl) / 0.4)
        cx = _DISC[1][0] + DISC_VX * tl + DISC_VX * DISC_ROLL * 0.4 * (u - 0.5 * u * u)
    a = 20.0 + math.degrees((cx - _DISC[1][0]) / DISC_R)
    ra = math.radians(a)
    return cx - DISC_OFF * math.sin(ra), cz - DISC_OFF * math.cos(ra), a


def _die(k):
    def extra(kk, ctx):
        d = _disc_at(kk)
        if d is None:
            return {"ties": {"r": 12 * math.sin(kk * 1.5)}}
        x, z, r = d
        return {"disc": {"hide": True}, "disc_loose": {"show": True, "x": x, "z": z, "r": -r},
                "ties": {"r": 12 * math.sin(kk * 1.5)}}
    return K2.die_d3v2(k, "wobble", STANCE, HEIGHT_LU, center_z=DIE_CZ, extra=extra)


def _die_clip():
    x = M.D3_V2["wobble"]["poses"][5]["x"] * max(0.7, min(1.4, HEIGHT_LU / 68.0))
    ov = {5: [M.ground_dust(x, size_lu=8.5, seed=77, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=x, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (they go to the extras sheet); the disc has no axis, so the turn
    # is solved on the throwing hand (its +X is the disc's heading, kit_bronze_detail.aimed_hand) at the release
    # (the impact frame: the arm thrown out, the disc just gone); aimdata.SPEC gives the variants their aimDeg
    aimed_a = KD.aimed_hand(RIG, attack, _attack_pose, AIM_W, "hand_r", (1.0, 0.0, 0.0))
    aimed_b = KD.aimed_hand(RIG, attack_b, _b_pose, AIM_W_B, "hand_r", (1.0, 0.0, 0.0))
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
