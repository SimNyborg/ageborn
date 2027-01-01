"""Atlatl Thrower: Stone Age rare long-range ranged (CONTENT_PLAN 5.1, decided H6). An arcing dart
(proj.dart) at the target's spot, splash r35, range 320 (min 90), 66 lu.

Look (A11, PLAN.md): a tall, lean veteran hunter with a grey-streaked topknot, a team face stripe
of paint under the eyes is avoided (face kit stays clean) so a team feathered headband carries the
colour; a team pelt tunic, a long team hide quiver on his back with four darts, a bone-carved
spear-thrower (atlatl) with a hook and finger loops, and a long fletched dart with a flint point.

"A viewer expects it to hook a long dart into the spear-thrower, lean far back and whip the whole
arm over, and to jog with the dart sloped on his shoulder."

Animation (ANIM_SPEC G1, appendix B throwers; decided H6 art notes):
  idle      moves.idle_v3 (item 57 C4): two uneven breaths; on the second he weighs the atlatl and checks the dart's
            point, blink
  walk      walk v3 bounce jog (card 60 x 1.25 = 75 lu/s): the loaded atlatl on the shoulder, the
            dart sloped back, the far arm pumping
  attack    LEAN-BACK WHIP: hooks the dart, leans far back with the arm cocked behind his head (held
            extreme; the hold loops with an aim-wobble frame while the long sim wind-up lasts), whips
            the whole arm over the top (arc smear), the dart leaves on the impact frame, then he draws
            a new dart from the back quiver
  attack_b  KNEELING LOB: drops to one knee and flicks the dart up on a steep arc from low
  hit       moves.hit_v2 light (C3)
  die       deaths_v3 "d1.fell" (C1, C10): struck, he locks rigid, teeters back on his heels and goes over stiff onto
            his back like a felled post, the free arm rising ahead; the dart slips off the board and drops (C7)
"""
import math

from ageborn_art import colors as CC
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_stone as K
from ageborn_art import moves as M
from ageborn_art import deaths_v3 as D3
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from ageborn_art import look
from units import stone_w1 as W1

SLUG = "atlatl_thrower"
GAIT_NAME = "biped"
NAME = "Atlatl Thrower"
HEIGHT_LU = 68
CANVAS = (300, 244)
FEET = (128, 216)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 31)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Stone lean face as a veteran hunter: a hooked nose, a narrow squint aimed
# far, crow's feet
HEAD_TYPE = H.card("stone", "lean", nose="hook", hair=None, beard=None, lid=0.42, low_lid=0.18, marks=("crow",), look=(0.5, 0.1), tone=None)
SKIN = "#B98F72"
HAIR = "#4A3E36"
HAIR_GREY = "#9C948A"
FUR = "#7D7064"
BONE = "#EDE3C8"
BONE_DK = "#CDBF9E"
WOOD = "#A08463"
FLINT = "#7C8088"
FEATHER = "#E9DFC9"
FEATHER_TIP = "#5B4A3E"
LEATHER = "#7A5E48"
# W1 (the detail standard)
LEATHER_DK = "#56412F"
CHEEK = "#A8806A"         # a ruddy cheek and ear (16 levels under the skin)

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = W1.HIGHLIGHT_SOLDIER
LOOK_SHADE = W1.SHADE_SOLDIER
LOOK_RIM = W1.RIM_SOLDIER
MATERIAL_KINDS = W1.kinds({SKIN: "skin", HAIR: "fur", HAIR_GREY: "fur", FUR: "fur", BONE: "bone", BONE_DK: "bone",
                           WOOD: "wood", FLINT: "stone", FEATHER: "fur", FEATHER_TIP: "fur", LEATHER: "leather",
                           LEATHER_DK: "leather", CHEEK: "skin", "team": "hide"})

HIP_Y, SH_Y = 5.4, 11.0
BOARD = 13.0
DART_BACK = 6.0       # the dart's butt sits on the hook, 6 lu past the board's end
DART = 36.0


def _dart(rig, joint, hook, sgn=-1.0):
    """A dart from the hook (butt) running along -Z (rest), its flint point DART lu away."""
    hx, hy, hz = hook
    tip_z = hz - DART
    g = Geo().capsule((hx, hy - 1.0, hz + 1.0), (hx, hy - 1.0, tip_z + 3.0), 1.3, 1.1)
    rig.part(joint, g, WOOD, outline=0.5)
    g = Geo().lathe([(1.7, 0), (1.3, 2.2), (0, 5.2)], (hx, hy - 1.0, tip_z + 4.6), (hx, hy - 1.0, tip_z - 0.4), segs=10)
    rig.part(joint, g, FLINT, finish="gloss", outline=0.5)
    g = Geo()
    for dy in (-1.6, 1.6):
        g.slab([(hx, hz - 1.0), (hx + 2.4 * (1 if dy > 0 else -1), hz - 0.5), (hx + 2.4 * (1 if dy > 0 else -1), hz - 6.5),
                (hx, hz - 8.0)], hy - 1.0 + dy * 0.3, 0.6)
    rig.part(joint, g, FEATHER, outline=0.4)
    g = Geo().lathe([(1.1, 0), (1.3, 0.4), (1.3, 1.8), (1.1, 2.2)], (hx, hy - 1.0, hz - 10.0), segs=10)
    rig.part(joint, g, team=True, outline=0.4)


def build(rig):
    global RIG, ARM_R, ARM_L, TIP, FR
    RIG = rig
    body = K.body(rig, SKIN, FUR, stocky=0.98, hip_y=HIP_Y, shoulder_y=SH_Y, torso_r=(9.8, 8.8, 10.4), foot_len=4.6,
                  shoulder_z=36.0, neck_z=38.0)
    fr, fl = body.fist["r"], body.fist["l"]
    FR = fr
    deco = K.pelt(rig, FUR, r=(10.6, 9.6, 7.6), skirt_r=(11.0, 9.8, 4.6))
    K.wraps(rig, HIP_Y, SH_Y, wrists=("l",))
    # W1: wildcat spots in the team-dark tone, a dyed belt (team-dark) with a bone toggle, laces over the shin
    # wraps, a thrower's leather bracer on the near forearm
    W1.team_spots(rig, "torso", deco, [(-6.6, 27.2, 1.7, 1.4), (-1.8, 22.0, 1.5, 1.2), (7.8, 22.4, 1.4, 1.15)])
    W1.ring(rig, "torso", (0.5, 0, 22.9), 11.15, height=3.0, ry=10.15, team=True, segs=40, outline=0.8)
    g = Geo().blob((9.6, -6.8, 24.4), (2.2, 1.2, 1.9), p=2.4, rot=(0, 0, -36))
    rig.part("torso", g, BONE, finish="gloss", outline=0.6)
    for side, y in (("r", -HIP_Y), ("l", HIP_Y)):
        W1.laces(rig, f"shin_{side}", 0.8, y - 3.85 if side == "r" else y - 3.6, 6.2, 10.8, None,
                 team=True)   # team-dark: leather laces cost the walk's team fill (the Torch Runner fell to 16.4%)
    W1.ring(rig, "fore_r", (2.9, -SH_Y - 0.5, 24.6), 3.45, height=3.0, fill=LEATHER_DK, p1=(3.5, -SH_Y - 0.5, 21.5),
            bulge=0.5, outline=0.6)
    # long team hide quiver on the back with four darts
    rig.joint("quiver", "torso", (-9.0, 2.0, 30.0))
    g = Geo().capsule((-8.0, 3.0, 20.0), (-13.0, 3.0, 44.0), 4.0, 4.6)
    rig.part("quiver", g, team=True)
    # W1: team-dark bands round the quiver's mouth and foot (the long team quiver in two tones) and a fur trim
    for c0, c1, r in (((-12.2, 3.0, 40.2), (-13.0, 3.0, 44.0), 4.5), ((-8.6, 3.0, 22.8), (-13.0, 3.0, 44.0), 4.1)):
        W1.ring(rig, "quiver", c0, r, height=2.8, team=True, p1=c1, outline=0)
    g = Geo()
    for a in (-60.0, -20.0, 20.0):
        ra = math.radians(a)
        g.lathe([(1.8, 0), (0, 3.0)], (-13.0 + 4.4 * math.sin(ra), 3.0 - 4.4 * math.cos(ra), 44.4),
                (-13.6 + 5.6 * math.sin(ra), 3.0 - 5.6 * math.cos(ra), 46.6), segs=8)
    rig.part("quiver", g, FUR, finish="hair", outline=0.4)
    g = Geo()
    for k, dy in enumerate((-1.6, 0.4, 2.2, 0.0)):
        x0, z0 = -13.0 - k * 0.4, 44.0
        g.capsule((x0, 3.0 + dy, z0), (x0 - 2.6, 3.0 + dy, z0 + 9.0), 0.7)
    rig.part("quiver", g, WOOD, outline=0.4)
    g = Geo()
    for k, dy in enumerate((-1.6, 0.4, 2.2, 0.0)):
        x0, z0 = -15.6 - k * 0.4, 52.0
        g.slab([(x0, z0), (x0 - 2.4, z0 + 0.5), (x0 - 1.8, z0 + 4.8), (x0 + 0.6, z0 + 4.0)], 3.0 + dy, 0.5)
    rig.part("quiver", g, FEATHER, outline=0.4)
    g = Geo().capsule((-6.0, -6.0, 36.0), (6.0, 7.0, 22.0), 1.4, 1.4)   # quiver strap across the chest
    rig.part("torso", g, LEATHER, outline=0.6)
    g = Geo().lathe([(1.2, 0), (2.0, 0.2), (2.0, 1.4), (1.2, 1.6)], (0.9, -6.0, 30.6), (1.6, -7.4, 30.8), segs=14)
    rig.part("torso", g, BONE, finish="gloss", outline=0.5)    # W1: a carved bone ring on the strap
    # grey-streaked topknot, team feathered headband, a lean face
    hair = Geo().blob((-2.6, 0, 55.4), (9.6, 10.4, 5.4), p=2.2)
    hair.blob((-8.0, 0, 49.0), (4.4, 9.2, 7.2), p=2.2)
    band = Geo().lathe([(9.8, 0), (10.7, 0.4), (10.7, 2.8), (9.4, 3.2)], (1.6, 0, 53.2), (0.2, 0, 56.0), segs=22)
    face = K.head(rig, SKIN, spec=HEAD_TYPE, z=48.5, r=(10.2, 9.8, 10.6), jaw=(7.0, 7.8, 5.6), extra_geos=(hair, band),
                  brow_col=HAIR_GREY)
    rig.part("head", hair, HAIR, finish="hair")
    rig.part("head", band, team=True, outline=0.8)
    # W1: grey streaks down the back hair (the veteran's two-tone hair), a ruddy cheek and an ear
    W1.locks(rig, "head", [((-6.6, 51.6), (-10.4, 45.6), 1.35), ((-9.8, 52.6), (-12.2, 47.6), 1.25)], HAIR_GREY, -8.8)
    W1.blush(rig, "head", face, 7.6, 46.6, 2.8, 2.0, CHEEK)
    ear = Geo().blob((-0.9, -10.0, 48.0), (2.3, 1.5, 3.0), p=2.2)
    ear_face = F.Face(rig, "head", [ear])
    rig.part("head", ear, SKIN, outline=0.6)
    W1.blush(rig, "head", ear_face, -0.7, 47.8, 1.1, 1.8, CHEEK)
    rig.secondary("knot", "head", (-2.0, 0, 58.0), (-6.0, 0, 67.0), max_deg=12, gain=1.1)
    g = Geo().blob((-2.6, 0, 60.4), (3.6, 3.6, 3.4), p=2.2)
    g.capsule((-2.6, 0, 61.0), (-6.5, -0.5, 68.0), 2.4, 0.8).capsule((-2.6, 0, 61.0), (1.5, 0.5, 67.0), 2.0, 0.7)
    rig.part("knot", g, HAIR_GREY, finish="hair")
    rig.secondary("feather", "head", (-6.0, -8.0, 55.0), (-13.0, -8.5, 64.0), max_deg=16, gain=1.3)
    g = Geo().blob((-9.6, -8.4, 60.0), (2.4, 1.0, 6.4), p=2.2, rot=(0, -32, 0))
    rig.part("feather", g, FEATHER, outline=0.7)
    g = Geo().blob((-12.0, -8.6, 64.2), (1.9, 1.1, 2.4), p=2.2, rot=(0, -32, 0))
    rig.part("feather", g, FEATHER_TIP, outline=0.5)
    # the atlatl board (held item, rest along +Z from the fist) with the dart lying on it
    rig.joint("atlatl", "fore_r", fr)
    fx, fy, fz = fr
    g = Geo().capsule((fx, fy - 0.6, fz - 2.0), (fx, fy - 0.6, fz + BOARD), 1.5, 1.1)
    g.lathe([(1.4, 0), (0.8, 2.0), (0, 3.0)], (fx, fy - 0.6, fz + BOARD), (fx - 2.4, fy - 0.6, fz + BOARD + 1.2), segs=8)
    rig.part("atlatl", g, BONE)
    g = Geo()
    for dz in (-0.5, 2.5):
        g.lathe([(2.0, 0), (2.3, 0.4), (2.3, 1.4), (2.0, 1.8)], (fx, fy - 0.6, fz + dz), segs=12)
    rig.part("atlatl", g, BONE_DK, outline=0.5)
    hook = (fx - 1.6, fy, fz + BOARD + DART_BACK * 0.2)
    rig.joint("dart", "atlatl", hook)
    _dart(rig, "dart", hook)
    TIP = (hook[0], hook[1] - 1.0, hook[2] - DART)
    rig.track("muzzle", "dart", TIP)
    rig.joint("loose", "root", (0, 0, 0), hidden=True)
    _dart(rig, "loose", (0.0, 0.0, DART * 0.5))
    rig.joint("reload", "fore_l", fl, hidden=True)
    _dart(rig, "reload", (fl[0], fl[1] + 1.0, fl[2] + 14.0))
    ARM_R = body.arm("r", "atlatl", (fx, fy, fz + BOARD))
    ARM_L = body.arm("l")
    H.pin_head(rig, (0.36, 49.43))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5 and 3.1): Stripes on the team skirt's back
    half (on the pelt his throwing arm covered them in half the idle and walk frames), the crescent at the front of the topknot (the feather sits behind it), the tassel
    hanging from the quiver's mouth."""
    rig.mark_spot_at("token", "skirt", -6.0, 21.0, 7.5, 4, "stripes", team=True)
    rig.mark_spot("crest", "head", (3.0, 0.0, 68.0), 15.0, 7, "crescent", layer="behind", turn=-10)
    rig.mark_spot_at("motion", "quiver", -13.0, 51.0, 18.0, 10, "tassel", team=True, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, Stone soldier; never on the face or skin): the pelt's back half, the
    long team quiver on his back, the skirt and the near shin wrap; a strip torn from the skirt's hem."""
    rig.damage_spot_at("pelt", "torso", -3.5, 24.5, 7.0, "hide", team=True)   # W1 art gate nit 1: r 7 (6.5)
    rig.damage_spot_at("quiver", "quiver", -11.0, 33.0, 5.0, "hide", team=True)
    rig.damage_spot_at("skirt", "skirt", 2.5, 20.5, 5.5, "hide", team=True)
    rig.damage_spot_at("wrap", "shin_r", -2.3, 9.0, 5.0, "hide", team=True)
    rig.damage_spot_at("hem", "skirt", -6.0, 18.5, 10.0, "hide", kind="strip", team=True)


RIG = ARM_R = ARM_L = TIP = FR = None
SPEED = 75.0
LEGS = K.legs(HIP_Y)
GAIT = K.jog(LEGS, SPEED, cycle=690)


def thr(a, b, c):
    return ARM_R.pose(a, b, c)


def off(a, b):
    return ARM_L.pose(a, b)


def stance():
    # the atlatl up at the shoulder, board pointing back-down so the dart points forward and up
    return merge(thr(-30, 70, -160), off(-60, -10), {"torso": {"r": -2}})


def _idle(f):
    # item 57 C4: the atlatl rests on the shoulder through the first breath; on the second he weighs it (key 3, up)
    # and looks along the dart to its point (key 4), then lets it settle back (key 5)
    lift = [0.0, 0.0, 0.2, 1.0, 0.7, 0.1][f]
    look = [0.0, 0.0, 0.0, 0.4, 1.0, 0.3][f]

    def extra(ctx):
        return merge(thr(-30 + 4 * lift, 70 + 6 * lift, -160 + 6 * lift),
                     {"head": {"r": 6 * look}, "pupils": {"z": 0.6 * look, "x": 0.4 * look},
                      "knot": {"r": 5 * ctx["lag"]}})
    return M.idle_v3(f, K.strip(stance(), "arm_r", "fore_r", "atlatl"), extra=extra, face_blink=F.expr("blink"), blink=1)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"atlatl": {"r": -4 * lag}, "knot": {"r": 6 * lag}, "quiver": {"r": 3 * lag}}
    carry = merge({"torso": {"r": -3}}, thr(-55, 80, -150))
    return K.walk(RIG, f, carry, GAIT, LEGS, arms={"l": K.Arm(ARM_L)}, lean=-10.0, extra=extra, report=report)


# attack A: 11 unique frames on SMALL_MELEE_MS; frame 4 is the hold-loop partner (aim wobble), 5 the smear
#        read hook  cock  HOLD  wobble WHIP IMP   follow draw  load  settle
A_A = [-30, -20, 120, 150, 148, 70, 10, -40, -110, -60, -30]
A_B = [70, 80, 150, 175, 172, 110, 40, -20, -60, 20, 70]
A_C = [-160, -150, -150, -140, -144, -10, 60, 20, -60, -140, -160]
A_X = [-0.5, -1.0, -2.5, -4.0, -4.2, 2.0, 7.0, 6.5, 3.0, 1.0, 0.5]
A_Z = [0.0, -0.6, 0.0, 0.6, 0.4, 0.5, -2.4, -1.0, -0.8, -0.2, 0.0]
A_Q = [-0.03, -0.05, 0.04, 0.08, 0.06, 0.06, -0.14, 0.03, -0.04, 0.01, 0.0]
A_T = [-2, 4, 18, 30, 29, -8, -26, -20, -8, -3, -2]
A_H = [0, -2, -8, -12, -11, 4, 12, 8, 4, 1, 0]
A_THR = [0, -4, -12, -16, -16, 14, 34, 28, 14, 4, 1]
A_SHR = [0, 4, 8, 10, 10, -22, -20, -12, -6, -2, 0]
A_THL = [0, 6, 18, 24, 24, -4, -20, -16, -8, -2, -1]
A_SHL = [0, -6, -16, -22, -22, -10, -4, -4, -2, 0, 0]
A_OA = [-60, -20, 20, 40, 42, -40, -90, -80, -150, -100, -60]
A_OB = [-10, 30, 50, 60, 62, 0, -40, -30, -120, -40, -10]


def _attack_pose(f):
    pose = merge(thr(A_A[f], A_B[f], A_C[f]), off(A_OA[f], A_OB[f]), {
        "torso": {"r": A_T[f]}, "head": {"r": A_H[f]},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
        "dart": {"hide": f in (6, 7, 8)}, "reload": {"show": f == 8},
    }, M.body_about((0, 0, 20), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if f in (2, 3, 4):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif f in (5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return pose


def _whip(**kw):
    hook = (FR[0] - 1.6, FR[1], FR[2] + BOARD)
    s = {"kind": "arc", "joint": "atlatl", "inner": (FR[0], FR[1], FR[2] + 2.0), "outer": hook, "color": BONE,
         "taper": 0.15, "t0": 0.0, "t1": 0.9, "lines": 3, "white": 0.4, "samples": 16}
    s.update(kw)
    return s


def _attack_clip():
    ov = {
        5: [_whip(**{"from": 4})],
        6: [_whip(t0=0.3, t1=0.95, lines=2),
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 81, "spread": 0.8}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, smear=5, overlays=ov,
                  extra={"holdStep": 3, "holdLoop": [3, 4]})


# attack B: kneeling lob. 0 = A read, 1 = A hook, 2 kneel down, 3 HOLD (on one knee, the arm cocked low
# and back, the dart pointing steeply up), 4 wobble, 5 flick up (smear), 6 IMPACT (arm thrown up high,
# the dart leaves steeply), 7 follow, 8-10 = A draw, load, settle
def _b_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    tab = [  # a, b, c, x, z, q, t, h, thr, shr, thl, shl
        (-120, -80, -120, -1.5, -6.0, -0.08, 6, -6, 70, -100, -10, -40),
        (-150, -120, -110, -2.5, -10.0, -0.10, 10, -14, 86, -120, -30, -60),
        (-148, -118, -113, -2.5, -10.0, -0.10, 10, -14, 86, -120, -30, -60),
        (-20, 40, 40, 0.0, -9.0, 0.06, -4, -10, 84, -116, -26, -58),
        (80, 110, 110, 1.0, -8.0, -0.12, -12, -16, 82, -114, -24, -56),
        (60, 90, 90, 1.0, -8.5, 0.02, -8, -10, 82, -114, -24, -56),
    ][i - 2]
    a, b, c, x, z, q, t, h, thr_, shr, thl, shl = tab
    pose = merge(thr(a, b, c), off(-100, -60), {
        "torso": {"r": t}, "head": {"r": h},
        "thigh_r": {"r": thr_}, "shin_r": {"r": shr}, "thigh_l": {"r": thl}, "shin_l": {"r": shl},
        "dart": {"hide": i in (6, 7)},
    }, M.body_about((0, 0, 20), x=x, z=z, q=q))
    return merge(pose, F.expr("grit" if i < 5 else "yell"), {"brow": {"z": -1.0}})


def _attack_b():
    ov = {5: [_whip(**{"from": 4})],
          6: [{"kind": "dust", "ground": (6.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 82, "spread": 0.8}]}
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    return K.hit_v2(k, stance(), extra=lambda a: {"atlatl": {"r": 14 * a}, "knot": {"r": 10 * a}})


# die (C1, C10): deaths_v3 "d1.fell". He locks rigid at the blow, teeters back on his heels (held) and goes over stiff
# onto his back, the free arm rising ahead; the board stays in his fist, the dart slips off it as he goes over and drops
# point first ahead of him. The Spear Hunter's timber falls forward; this one falls back
DIE_NAME = "d1.fell"
DIE_CZ, DIE_LIE = 27.0, 17.8          # he lies on the quiver on his back
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DART_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=3, start=(-15.5, 42.0), v0=(30.0, -10.0), floor_z=2.4, r0=152.0,
                         spin_dps=-300.0, g=1900.0, bounce=0.15, lie_at=90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"atlatl": {"r": 20 * ctx["flail"]}, "knot": {"r": 12 * ctx["flail"]}}
        if DART_FALL[kk] is not None:
            x, z, r = DART_FALL[kk]
            out.update({"dart": {"hide": True}, "loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return D3.biped(k, DIE_NAME, stance(), HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=("arm_r", "fore_r"))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=8.5, seed=41, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
