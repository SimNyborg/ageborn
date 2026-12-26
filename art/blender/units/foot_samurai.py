"""Foot Samurai: Samurai Age starter infantry (docs/design-history/item15-samurai-age.md 3 row 1, 6.4). ~68 lu.

ART PILOT (6.11): not in the manifest, the content or render_all; rendered only by tools/samurai_pilot_sheet.py.

Look (6.1-6.4, the cultural review's guards): a stocky samurai in the close laced cuirass of his class (team-dark
lacing between lacquer lames, vermilion cross-knots on the bottom lame, a pale-gold rim on the breastplate), smaller
squared laced shoulder guards, a flared laced skirt, a lacquered helmet with ridges, a medium laced neck guard with
small turned-back flaps and a single front crest, a gilt bamboo culm; plum trousers, iron shin guards, straw sandals
over dark tabi. The back banner is the team field, with the side's ring or diamond outline. The sword is worn edge-up
through the sash at the far hip, the scabbard a long line behind him, its light hilt forward; the face is bare (the
shared kit's bruiser, a bushy moustache and a short beard), the eyes clear under the helmet's peak.

Animation (6.4; timing from the sim, never changed by art):
  idle        READY: the low crouch, hips down and the torso leaning in, the near hand on the light hilt pointing at
              the enemy, the far thumb on the guard, no blade showing; still but for a breath of about 2 px, the
              banner a frame late
  walk        walk v3 jog at ground speed (card 70 x 1.25 = 87.5 lu/s), both hands kept on the sheathed sword
  first_cut   THE FIRST CUT (sim kind `draw`, hit 100 ms after the trigger): a coil frame, the draw out of the
              scabbard with a crescent smear, the impact at full stretch with the body 1.1x along the cut, then
              about 150 ms of follow-through into the two-hand guard (310 ms; the pilot's figure, inside 100-250 ms
              of follow-through the design asks for)
  sheathe     400 ms (the sim's sheathe): the flick, the lay-in, the slide slowing, the guard meeting the mouth
              (the click: fx.ready_glint), the shoulders settling at squash 0.95
  idle_spent  SPENT: the two-hand middle guard, the bright blade out, breathing
  attack      SPENT CUT: from the guard the sword rises over the head (the held extreme), then a two-hand diagonal
              cut down that meets the target at its hit centre, the blade carried down past it, back to the guard
              (680 ms, impactAt 0.4265); the crescent on the swing frames only, a short trail on the impact
  hit         armoured: dips, the helmet knocks down over the brow
  die         falls back along the blow like a plank, the banner pole snaps on the slam; X eyes
"""
import math

from ageborn_art import face as F
from ageborn_art import gait as G
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import kit_samurai as S
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "foot_samurai"
GAIT_NAME = "biped"
NAME = "Foot Samurai"
HEIGHT_LU = 68
CANVAS = (370, 246)
FEET = (190, 206)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True

HEAD_TYPE = H.card("shogun", "bruiser", beard="goatee", look=(0.25, 0.0))
BUILD = "stocky"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#E0B490", H.HAIRS["black"])
HAKAMA = S.RED
SLEEVE = "#6C7282"          # a lighter indigo-grey, so the arms read against the lacquer
SASH = S.HEMP

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds(dict(S.KINDS, **{SKIN: "skin", HAIR: "fur"}))

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)
HELM_C = (1.5, 0.0, 59.2)
MOUTH = (4.6, 7.0, 21.6)          # the scabbard's mouth at the far hip (through the sash)
SAYA_ANG = -163.0                 # the scabbard runs back and a little down
BLADE = 34.0

RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, HAKAMA, S.TABI)
    S.shin_guards(rig)
    rig.joint("helm", "head", HELM_C)

    # the banner first (behind the body)
    S.sashimono(rig, "torso", (-12.4, 24.0), 88.0, flag=(12.6, 25.0), crest_r=3.7, y=2.5)

    # torso: the laced cuirass, a throat guard, the sash
    S.laced_cuirass(rig, "torso")
    g = Geo().blob((1.6, 0, 37.6), (6.4, 6.4, 2.2), p=2.6)
    rig.part("torso", g, S.LACQUER, finish="gloss", outline=0.6)
    g = Geo().blob((0.4, 0, 20.4), (11.9, 10.9, 1.7), p=3.2, taper=(1.1, 1.0))
    rig.part("torso", g, SASH)
    # the skirt of tassets on a follow-through joint
    rig.secondary("hem", "hips", (0.5, 0, 18.5), (0.5, 0, 9.5), max_deg=10, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    S.kusazuri(rig, "hem", top=19.2, bottom=11.2, r_top=11.8, r_bot=13.8, lames=3)

    # the sword: the scabbard through the sash at the far hip, the sheathed hilt on its own joint (hidden when drawn)
    rig.joint("saya", "hips", MOUTH)
    rig.joint("hilt_sheathed", "saya", MOUTH)
    S.saya(rig, "saya", MOUTH, length=37.0, ang=SAYA_ANG, drop=1.6, hilt=False)
    _sheathed_hilt(rig)

    # shoulder guards over the upper arms (small, squared, laced)
    S.sode(rig, "arm_r", (-0.6, B.ARM_Y["r"] - 3.4, 39.2), size=(8.6, 9.6))
    S.sode(rig, "arm_l", (-0.6, B.ARM_Y["l"] + 3.2, 39.2), size=(8.6, 9.6))

    # head: the bruiser, bare-faced, under the helmet
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.5), r=(11.6, 11.0, 11.4), cx=12.0, cz=48.6,
           nose=(14.2, -0.6, 45.6), eye_r=(3.8, 3.5, 4.4), mouth_x=12.6, mouth_dz=-7.2, capped=True)
    S.kabuto(rig, "helm", c=(1.5, 0.0, 55.6), r=(12.8, 12.4, 10.4), crest="culm")
    # the chin cord in dark plum, down behind the cheek and under the jaw (a pale cord read as a scar, review item 4)
    S.chin_cord(rig, "head", [(0.6, -10.9, 52.0), (2.8, -10.4, 44.6), (6.8, -7.8, 39.4), (10.6, -2.8, 37.6)],
                fill=S.PLUM)

    # arms: indigo sleeves with iron forearm plates, bare hands with an iron back plate
    for s in ("r", "l"):
        B.arm_parts(rig, s, SLEEVE, hand=SKIN, cuff=S.LACQUER)
        y = B.ARM_Y[s]
        side = -1.0 if s == "r" else 1.0
        g = Geo().blob((1.2, y + side * 2.6, 25.0), (2.4, 1.2, 3.6), p=3.0)
        rig.part(f"fore_{s}", g, S.IRON, finish="metal", outline=0.5)
        g = Geo().blob((2.0, y + side * 2.4, B.HAND_Z + 0.6), (2.2, 1.0, 2.0), p=3.0)
        rig.part(f"hand_{s}", g, S.IRON, finish="metal", outline=0.4)

    # the drawn sword in the near hand (hidden while sheathed)
    rig.joint("katana", "hand_r", HR, hidden=True)
    tip = S.katana(rig, "katana", HR, blade=BLADE)
    rig.track("swordTip", "katana", tip)
    rig.track("grip_lo", "hand_r", (HR[0], HR[1], HR[2] - 5.6))
    # trackers the ready hands reach for: the sheathed grip and the scabbard's mouth
    hd = (-math.cos(math.radians(SAYA_ANG)), -math.sin(math.radians(SAYA_ANG)))
    rig.track("hilt_grip", "hilt_sheathed", (MOUTH[0] + hd[0] * 7.6, MOUTH[1], MOUTH[2] + hd[1] * 7.6))
    rig.track("saya_mouth", "saya", (MOUTH[0] - 0.6, MOUTH[1], MOUTH[2] + 0.4))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.71, 49.08))


def _sheathed_hilt(rig):
    """The sheathed sword's guard and grip pointing forward out of the scabbard's mouth (edge-up: the curve's spine
    down), on `hilt_sheathed`."""
    mx, my, mz = MOUTH
    hd = (-math.cos(math.radians(SAYA_ANG)), -math.sin(math.radians(SAYA_ANG)))
    ang = math.degrees(math.atan2(hd[1], hd[0]))
    g = Geo().blob((mx + hd[0] * 0.9, my, mz + hd[1] * 0.9), (0.75, 3.4, 3.6), p=3.4, rot=(0, -ang, 0))
    rig.part("hilt_sheathed", g, S.IRON, finish="metal", outline=0.6)
    L = 12.6
    e = (mx + hd[0] * (1.6 + L), my, mz + hd[1] * (1.6 + L))
    g = Geo().capsule((mx + hd[0] * 1.6, my, mz + hd[1] * 1.6), e, 1.95, 1.85)
    rig.part("hilt_sheathed", g, S.SAME)
    g = Geo()
    for i in range(5):
        t = (i + 0.55) / 5.3
        c0 = (mx + hd[0] * (2.0 + (L - 1.2) * t), my, mz + hd[1] * (2.0 + (L - 1.2) * t))
        c1 = (c0[0] + hd[0] * 1.0, my, c0[2] + hd[1] * 1.0)
        g.capsule(c0, c1, 2.1, 2.1, segs=10, rings=2)
    rig.part("hilt_sheathed", g, S.WRAP, outline=0)
    g = Geo().capsule(e, (e[0] + hd[0] * 1.0, my, e[2] + hd[1] * 1.0), 2.05, 1.7)
    rig.part("hilt_sheathed", g, S.IRON, finish="metal", outline=0.4)


# -- poses -----------------------------------------------------------------------------------------------------------
LEGS = K.legs_ik()
DRAWN = {"katana": {"show": True}, "hilt_sheathed": {"hide": True}}
SHEATHED = {"katana": {"hide": True}, "hilt_sheathed": {"show": True}}


def _planted(s, x, ang=0.0):
    leg = LEGS[s]
    gz = leg.end.z
    px, pz = x + leg.toe.x - leg.end.x, gz + leg.toe.z - leg.end.z
    dx, dz = x - px, gz - pz
    r = math.radians(ang)
    return (leg, px + dx * math.cos(r) - dz * math.sin(r), pz + dx * math.sin(r) + dz * math.cos(r), ang)


def _feet(pose, r=9.0, l=-10.5, rl=0.0, ll=-10.0):
    return G.solve(RIG, pose, {"r": _planted("r", r, rl), "l": _planted("l", l, ll)})


def _ready_hands(pose, grip=(0.0, 0.0), mouth=(0.0, 0.0)):
    """Both hands on the sheathed sword: the near hand on the grip, the far hand at the mouth (its thumb on the
    guard). `grip` and `mouth` nudge the targets (x, z) for the coil."""
    pose = merge(pose, SHEATHED)
    p = S.at(RIG, pose, "hilt_grip")
    pose = merge(pose, S.reach(RIG, pose, "r", (p.x + grip[0], p.y, p.z + grip[1])))
    q = S.at(RIG, pose, "saya_mouth")
    pose = merge(pose, S.reach(RIG, pose, "l", (q.x + mouth[0], q.y, q.z + mouth[1])))
    pose["hand_r"] = dict(pose.get("hand_r", {}), r=-30.0)
    pose["hand_l"] = dict(pose.get("hand_l", {}), r=-20.0)
    return pose


# READY (6.3, 6.4; review item 8): the low crouch, hips down, knees bent, the torso leaning in, the scabbard tipped
# so the light hilt points at the enemy at waist height and the scabbard runs back and down
READY = merge({"torso": {"r": -15.0}, "head": {"r": 11.0}, "saya": {"r": -9.0}},
              M.body_about((0, 0, 22), x=1.0, z=-6.0))


def _idle(f):
    # stillness: a 2 px breath (2.2 lu at 1x), the banner a frame behind, one blink
    def extra(ctx):
        return {"banner": {"r": 2.0 * ctx["lag"]}, "hem": {"r": 1.0 * ctx["lag"]}, "brow": {"z": -0.5}}
    pose = M.idle_v2(f, READY, frames=6, bob=2.2, chest=0.025, shift=0.6, extra=extra,
                     face_blink=F.expr("blink"), blink=4)
    pose = _feet(pose)
    return _ready_hands(pose)


# -- walk v3 at ground speed (card 70 x 1.25 = 87.5 lu/s), the hands kept on the sword ---------------------------------
SPEED = 87.5
GAIT = K.jog_gait(LEGS, SPEED)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"banner": {"r": 5 * lag}, "hem": {"r": 4 * lag}, "head": {"r": 4.0}}
    pose = M.walk_v3(RIG, f, {"torso": {"r": -6.0}}, GAIT, legs=LEGS, lean=-9.0, twist=4.0, nod=2.5, arms={},
                     extra=extra, report=report)
    return _ready_hands(pose)


# -- the two-hand grip (spent) ---------------------------------------------------------------------------------------
def _two_hands(pose, hand, deg, elbow_down=True):
    """The near hand at `hand` (x, z torso rest space) with the blade at `deg`, the far hand below it on the grip."""
    pose = merge(pose, S.arm_to("r", hand, elbow_down=elbow_down), DRAWN)
    pose = S.aim(pose, "r", deg)
    p = S.at(RIG, pose, "grip_lo")
    pose = merge(pose, S.reach(RIG, pose, "l", tuple(p)))
    pose["hand_l"] = dict(pose.get("hand_l", {}), r=pose["hand_r"]["r"])
    return pose


GUARD_HAND, GUARD_DEG = (9.6, 26.4), 38.0
SPENT = merge({"torso": {"r": -6.0}, "head": {"r": 4.0}}, M.body_about((0, 0, 22), x=0.5, z=-2.4))


def _idle_spent(f):
    def extra(ctx):
        return {"banner": {"r": 2.0 * ctx["lag"]}, "hem": {"r": 1.0 * ctx["lag"]}}
    pose = M.idle_v2(f, SPENT, frames=6, bob=2.0, chest=0.025, shift=0.6, extra=extra,
                     face_blink=F.expr("blink"), blink=4)
    pose = _feet(pose, r=9.0, l=-10.0)
    c = math.cos(2 * math.pi * f / 6)
    return _two_hands(pose, (GUARD_HAND[0], GUARD_HAND[1] - 0.4 * c), GUARD_DEG + 2.0 * c)


# -- attack (spent): the overhead diagonal cut, 11 frames on moves.SMALL_MELEE_MS ------------------------------------------
#         read  dip   wind  HOLD  smear smear IMP   over  recoil settle settle
# The impact (6) meets the target at its hit centre, about 32 lu up, with the blade nearly level across the body;
# the follow-through (7, 8) carries it down past the target (review round 1, item 5: it used to strike the ground).
A_HAND = [(9.6, 26.4), (9.0, 25.0), (6.0, 41.0), (0.4, 49.6), (8.0, 47.0), (12.2, 45.0), (12.4, 44.2), (11.6, 27.0),
          (10.6, 25.6), (10.2, 26.4), (9.8, 26.4)]
A_DEG = [38, 34, 112, 152, 96, 44, -13, -46, -34, 6, 34]
A_T = [-6, -4, 4, 8, -6, -12, -5, -20, -18, -10, -7]
A_X = [0.5, -0.5, -2.0, -3.2, 1.0, 5.0, 8.0, 8.4, 7.0, 3.0, 1.0]
A_Z = [-2.4, -3.6, -2.0, -1.2, -1.6, -2.4, -1.4, -4.0, -3.8, -3.0, -2.6]
A_Q = [-0.02, -0.09, -0.03, 0.04, 0.08, 0.04, -0.05, 0.04, -0.05, 0.02, 0.0]
A_TH_R = [8, 4, -2, -4, 10, 20, 28, 26, 22, 12, 9]
A_SH_R = [-8, -12, -6, -6, -18, -22, -24, -20, -16, -10, -8]
A_TH_L = [-8, -4, 4, 6, -8, -16, -24, -22, -18, -10, -8]
A_SH_L = [-6, -10, -8, -8, -6, -6, -10, -8, -8, -6, -6]
A_HEAD = [4, 6, 2, -2, 0, -4, -6, -4, -2, 2, 4]


def _attack_pose(f):
    pose = merge(SPENT, {
        "torso": {"r": A_T[f]}, "head": {"r": A_HEAD[f]},
        "thigh_r": {"r": A_TH_R[f]}, "shin_r": {"r": A_SH_R[f]},
        "thigh_l": {"r": A_TH_L[f]}, "shin_l": {"r": A_SH_L[f]},
        "banner": {"r": [0, 2, 4, 6, 2, -4, -10, -12, -6, -2, 0][f]},
        "hem": {"r": [0, 1, 2, 3, 0, -3, -6, -5, -3, -1, 0][f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    pose = _two_hands(pose, A_HAND[f], A_DEG[f], elbow_down=f not in (2, 3, 4))
    if f in (4, 5):
        pose["katana"] = dict(pose.get("katana", {}), sz=1.12)
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return pose


SW_IN = (HR[0], HR[1], HR[2] + 6.6 + BLADE * 0.4)
SW_TIP = (HR[0] - 2.4, HR[1], HR[2] + 6.6 + BLADE + 2.0)
SW_HIT = (HR[0] - 1.0, HR[1], HR[2] + 6.6 + BLADE * 0.62)     # where the blade meets the target's body
CUT = {"kind": "arc", "joint": "katana", "inner": SW_IN, "outer": SW_TIP, "color": "#C9D2DC", "taper": 0.15,
       "white": 0.4, "t0": 0.0, "t1": 0.95, "lines": 0, "samples": 18, "outline_lu": 0.0}


def swing(spec):
    """The cut's crescent on the swing frames, as motion and not as a solid blade: the two-tone smear with no dark
    outline and no speed lines (review round 1, item 5: the outlined crescent read as a scythe)."""
    return [dict(d, outline_lu=0.0, lines=0) for d in MW.smear_two_tone(spec)]


def trail(spec, t0=0.9):
    """The impact frame's smear: only a short tapered trail hugging the blade along the last of its path, ending at
    the blade (a tall crescent here read as a white hook, and two mirrored hooks as a "W")."""
    return [dict(spec, t0=t0, t1=1.0, taper=0.0, band=1.0, white=0.4, outline_lu=0.0, lines=0)]


def _attack_clip():
    ov = {
        4: swing(dict(CUT, **{"from": 3})),
        5: swing(dict(CUT, **{"from": 4})),
        6: trail(dict(CUT, **{"from": 5})) + [
            {"kind": "burst", "joint": "katana", "point": SW_HIT, "r0_lu": 5.0, "r1_lu": 10.0, "n": 5,
             "a0": -60.0, "arc": 150.0},
            {"kind": "dust", "ground": (13.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 71, "spread": 0.7}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=ov)


# -- the First Cut: draw and cut in one motion (sim: the hit lands 100 ms after the trigger) -------------------------
FC_MS = [40, 30, 30, 60, 50, 50, 50]          # coil, draw, draw, IMPACT, follow, follow, guard
FC_IMPACT = 3


def _first_cut(i):
    if i == 0:   # COIL: lower and back, the near hand closes on the grip, the far thumb pushes the guard off
        pose = merge(READY, {"torso": {"r": -2.0}, "head": {"r": 10.0}},
                     M.body_about((0, 0, 22), x=-1.6, z=-5.4, q=-0.09))
        pose = _feet(pose, r=9.0, l=-11.5)
        pose = _ready_hands(pose, grip=(-0.6, -0.4), mouth=(0.6, 0.2))
        return merge(pose, F.expr("grit"), {"brow": {"z": -1.2}, "banner": {"r": 4}, "saya": {"r": 6}})
    #        draw          draw          IMPACT        follow        follow        guard
    hand = [(13.2, 24.0), (14.6, 31.6), (14.4, 35.0), (11.6, 40.8), (8.8, 38.0), GUARD_HAND]
    deg = [-6.0, 14.0, 26.0, 62.0, 64.0, GUARD_DEG]
    tr = [-14, -20, -26, -20, -12, -7]
    bx = [3.0, 7.6, 10.4, 9.6, 6.0, 1.6]
    bz = [-4.6, -3.6, -2.6, -2.4, -2.6, -2.4]
    q = [0.06, 0.08, 0.0, 0.03, 0.0, 0.0]
    k = i - 1
    pose = merge(SPENT, {"torso": {"r": tr[k]}, "head": {"r": -0.4 * tr[k]},
                         "banner": {"r": [-2, -8, -14, -8, 0, 2][k]}, "hem": {"r": [-2, -5, -7, -4, -1, 0][k]},
                         "saya": {"r": [-4, -14, -18, -12, -6, 0][k]}},     # the far hand pulls the scabbard back
                 M.body_about((0, 0, 22), x=bx[k], z=bz[k], q=q[k]))
    if k == 2:   # full stretch: the body 1.1x along the cut
        pose["body"] = dict(pose["body"], sx=pose["body"].get("sx", 1.0) * 1.1, sz=pose["body"].get("sz", 1.0) * 0.95)
    pose = _feet(pose, r=[12.0, 16.0, 18.0, 17.0, 14.0, 9.0][k], l=-10.5, ll=[-14, -20, -24, -20, -14, -10][k])
    pose = merge(pose, S.arm_to("r", hand[k]), DRAWN)
    pose = S.aim(pose, "r", deg[k])
    if k >= 3:   # the far hand joins the grip on the follow-through
        p = S.at(RIG, pose, "grip_lo")
        pose = merge(pose, S.reach(RIG, pose, "l", tuple(p)))
        pose["hand_l"] = dict(pose.get("hand_l", {}), r=pose["hand_r"]["r"])
    else:        # the far hand stays on the scabbard, pulling it back
        q_ = S.at(RIG, pose, "saya_mouth")
        pose = merge(pose, S.reach(RIG, pose, "l", (q_.x - 1.0, q_.y, q_.z)))
    if k in (0, 1):
        pose["katana"] = dict(pose.get("katana", {}), sz=1.14)
    if k in (0, 1, 2):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.3}})
    elif k == 3:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    return pose


DRAW_ARC = dict(CUT, white=0.5)


def _first_cut_clip():
    ov = {
        1: [{"kind": "streak", "joint": "katana", "point": SW_TIP, "color": "#DDE3EA", "width_lu": 5.0,
             "white": 0.4, "from": 0, "t0": 0.5, "t1": 1.0}],
        2: swing(dict(DRAW_ARC, **{"from": 1})),
        3: trail(dict(DRAW_ARC, **{"from": 2}), t0=0.85) + [
            {"kind": "burst", "joint": "katana", "point": SW_HIT, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6,
             "a0": -60.0, "arc": 150.0},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 72, "spread": 0.9}],
    }
    return M.clip("first_cut", [_first_cut(i) for i in range(7)], FC_MS, impact=FC_IMPACT, overlays=ov)


# -- sheathe (400 ms) ---------------------------------------------------------------------------------------------------
def _sheathe(i):
    if i == 4:   # the settle: the shoulders drop (squash 0.95) and come back to the ready
        pose = _idle(0)
        return merge(pose, {"banner": {"r": -3}, "torso": {"sz": 0.95, "sx": 1.03}})
    #        flick          lay in         sliding        home
    hand = [(12.0, 22.0), (8.0, 25.0), (9.0, 24.2), None]
    deg = [-38.0, 186.0, 188.0, None]
    pose = merge(READY if i == 3 else SPENT, {"torso": {"r": [-10, -8, -8, -9][i]}})
    pose = _feet(pose, r=9.0, l=-10.5)
    if i == 3:
        pose = _ready_hands(pose, grip=(1.4, 0.4))
        return merge(pose, {"saya": {"r": 3}})
    pose = merge(pose, S.arm_to("r", hand[i]), DRAWN)
    pose = S.aim(pose, "r", deg[i])
    q = S.at(RIG, pose, "saya_mouth")
    pose = merge(pose, S.reach(RIG, pose, "l", (q.x, q.y, q.z)))
    if i == 0:
        pose = merge(pose, {"banner": {"r": 3}})
    return pose


# the sheathe's beats in its 400 ms (review item 11): a quick flick, the lay-in, the slide slowing over its last part,
# the guard meeting the mouth (the click: the frame for fx.ready_glint), then the settle
SHEATHE_MS = [60, 70, 90, 110, 70]


def _sheathe_clip():
    return M.clip("sheathe", [_sheathe(i) for i in range(5)], SHEATHE_MS)


# -- hit and die ---------------------------------------------------------------------------------------------------------
def _hit(k):
    def recoil(a):
        return {"head": {"r": 10 * a}, "torso": {"r": 8 * a},
                "thigh_r": {"r": 8 * max(a, 0)}, "thigh_l": {"r": -6 * max(a, 0)},
                "banner": {"r": 10 * a}, "brow": {"z": 1.2 * max(a, 0)}}
    pose = K.hit_armoured(k, READY, recoil, face_hurt=F.expr("squeeze", "grit"), face_back=F.expr("grit"))
    pose = _feet(pose, r=9.0 - 1.5 * max(M.HIT_AMT[k], 0), l=-10.5 - 1.5 * max(M.HIT_AMT[k], 0))
    return _ready_hands(pose)


def _die(k):
    stiff = [0.3, 0.6, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0][k]
    flop = [0, 0, 0, 0, 0, 0.6, 1.0, 0.8, 0.8, 0.8][k]
    pose = merge(READY, K.die_d2(k, heel_x=-6.0, lie_lift=7.0, back=True), {
        "head": {"r": [-12, -6, 0, 0, 4, 10, -4, 0, 0, 0][k]},
        "torso": {"r": -4 * (1 - stiff)},
        "arm_r": {"r": 20 + 40 * flop}, "fore_r": {"r": 30 * flop},
        "arm_l": {"r": -10 - 30 * flop},
        "thigh_r": {"r": 8 * (1 - stiff) + 6 * flop}, "shin_r": {"r": -14 * flop},
        "thigh_l": {"r": -6 * (1 - stiff)}, "shin_l": {"r": -8 * flop},
        # the pole snaps on the slam: the banner folds down over the shoulder
        "banner": {"r": [4, 8, 2, -6, -16, -30, -46, -40, -42, -42][k]},
        "saya": {"r": [0, 0, 0, -10, -30, -62, -70, -66, -68, -68][k]},
    }, SHEATHED)
    if k >= 5:   # the snapped top half slides off past his head
        pose["banner"] = dict(pose["banner"], z=[0, 0, 0, 0, 0, 6.0, 8.0, 8.0, 8.0, 8.0][k])
    if k <= 1:
        pose = merge(pose, F.expr("squeeze", "o"), {"brow": {"z": 1.8}})
    elif k <= 4:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 2.4}})
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def clips():
    cl = [
        M.clip("idle", [_idle(f) for f in range(6)], [153, 154, 153, 153, 154, 153], loop=True),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        M.clip("hit", [_hit(k) for k in range(5)], M.HIT_MS),
        M.clip("die", [_die(k) for k in (0, 1, 2, 3, 4, 5, 6, 7, 9)], M.DIE_MS,
               sequence=[0, 1, 2, 3, 4, 5, 6, 7, 7, 8], extra=M.die_meta(HEIGHT_LU)),
        _first_cut_clip(),
        _sheathe_clip(),
        M.clip("idle_spent", [_idle_spent(f) for f in range(6)], [153, 154, 153, 153, 154, 153], loop=True),
    ]
    return M.check_variants(M.check_contract(cl))
