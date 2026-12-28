"""Belly Bowman: Bronze Age Rare Anti-heavy, ranged (CONTENT_PLAN 5.2 #7). Range 200, x3 vs armored, ~68 lu.

A viewer expects a man with a gastraphetes (the Greek belly-bow) to brace its crescent rest on
his stomach and lean on it to span the string, then shoulder it and loose a heavy bolt with a
kick, and to waddle under the big bow.

Look: a stout, bearded engineer-soldier with a round belly under a team tunic, a quilted
sandstone belly pad where the rest presses, a conical polished pilos with a verdigris band and a
team tuft, greaves and sandals. The gastraphetes: a long wooden stock with a bronze crescent rest
at the back and a horn-pale composite prod in a bronze housing at the front.

Animation (cartoon kit v2):
  idle    moves.idle_v3 (item 57 C4): two uneven breaths, the belly rising with them; on the second he pats his
          belly pad and blows out his cheeks, blink
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1, 81.25 lu/s) with a waddle sway, the
          belly-bow over his shoulder
  attack_b  HIP SHOT: spans it the same way, then braces the stock against his belly and fires from
          the hip in a low wide stance, leaning back (held extreme), the kick rocking him back
  attack  SPAN, SHOULDER, LOOSE: he tips the bow down, sets the rest on his belly and leans his
          whole weight on it (big squash, cheeks puffed) until the string clicks back, lifts and
          shoulders it, squints (held extreme), and the bolt snaps out with a kick that rocks
          him back a step (the bolt leaves `muzzle` on the impact frame)
          A and B hold the aim with a squint wobble while the sim wind-up lasts (holdLoop)
  hit     moves.hit_v2 light (C3): head snaps back, the belly wobbles
  die     deaths_v3 "d1.heap" (C1, C10): the belly-bow drops from his hands, his knees fold and he sinks onto his
          heels, then slumps forward over his belly
  aim     (items 51/52, extras sheet) the bow spanned, shouldered and held with a squint wobble (Aimed Shot):
          attack A's hold and its partner frame, reused (no new pixels)
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
from ageborn_art import kit_bronze as K
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import heads as H
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import deaths_v3 as D3
from ageborn_art import biped_v2 as K2
from ageborn_art import rigs_bronze as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo

SLUG = "belly_bowman"
GAIT_NAME = "biped"
NAME = "Belly Bowman"
HEIGHT_LU = 68
CANVAS = (310, 250)
FEET = (138, 216)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 30)}
NO_RETIME = True

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)
HELM_C = (1.5, 0, 56.0)

# the detail standard (art round W1, ageborn_art/look.py, kit_bronze_detail.py): the lifts and the model detail
# of audit 5.1 / 5.2. The team tunic, skirt and shoulder caps in two tones (a team-dark clavus down the back, a
# team-dark band over the skirt's linen hem, team-dark edges on the caps), the belly pad quilted in diamonds, a
# belt buckle, punched dots and an incised scroll on the pilos with a team-dark base on its tuft, aged bronze
# bands round the stock of the gastraphetes.
DETAIL_STANDARD = True
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# the head (Track FACES, item 55 T-R2): the Bronze round type (jowls, a bulb nose, smiling crescent eyes) with his own
# full beard: the content engineer (his body already carries the belly: a standard build)
HEAD_TYPE = H.card("bronze", "round", hair=None, beard=None, tone="olive")
BUILD = "standard"
SKIN, HAIR = H.head_colors(HEAD_TYPE, B.SKIN, B.HAIR)
_FAR = lambda c: CL.scale(c, B.V3_FAR)        # noqa: E731 (sandal_legs_v3 darkens the far leg)
HORN = "#E2D6BC"              # the prod's horn (kit_bronze.gastraphetes)
MATERIAL_KINDS = {SKIN: "skin", _FAR(SKIN): "skin", HAIR: "fur", B.LINEN: "cloth", B.SAND: "cloth",
                  B.SAND_DK: "cloth", B.LEATHER: "leather", _FAR(B.LEATHER): "leather", B.LEATHER_DK: "leather",
                  _FAR(B.LEATHER_DK): "leather", B.BRONZE: "bronze", _FAR(B.BRONZE): "bronze", B.AGED: "bronze",
                  B.AGED_DK: "bronze", B.VERD: "bronze", B.VERD_DK: "cloth", _FAR(B.VERD_DK): "cloth",
                  B.WOOD: "wood", B.WOOD_DK: "wood", HORN: "bone",
                  "team": "cloth"}
TUNIC = ((0.8, 0, 26.0), (11.6, 10.4, 12.4))
TUNIC_KW = {"p": 2.2, "taper": (1.12, 0.9)}
PAD = ((7.6, -2.0, 24.0), (5.2, 7.6, 6.4))


def _pad_quilting(rig):
    """The belly pad quilted in diamonds: stitched lines drawn on its camera side (two each way)."""
    ref = Geo().blob(*PAD, p=2.4)
    for line in (((3.4, 26.4), (8.6, 20.0)), ((5.2, 29.6), (11.6, 21.6)), ((3.4, 21.6), (8.8, 28.6)),
                 ((6.2, 18.8), (11.6, 25.8))):
        (x0, z0), (x1, z1) = line
        pts = [(x0 + (x1 - x0) * t / 6, z0 + (z1 - z0) * t / 6) for t in range(7)]
        KD.surface_line(rig, "torso", ref, pts, 0.75, B.SAND_DK)
        ref = Geo().blob(*PAD, p=2.4)


def _pilos_detail(rig, joint, c=HELM_C, cone=13.0):
    """Punched dots above the verdigris band and an incised scroll on `kit_bronze.pilos`'s polished dome (its
    biggest flat field), and a team-dark base on its tuft."""
    cx, cy, cz = c
    prof = [(12.0, -1.2), (12.2, 0.6), (10.8, 4.6), (7.6, 8.6), (3.6, cone - 1.0), (0, cone)]
    g = Geo()
    for pt in KD.lathe_points((cx, cy, cz - 1.0), (cx, cy, cz + 1.0), 11.55, 2.7, 20, squash=(1.0, 0.96)):
        g.sphere(pt, 0.55, cuts=2)
    rig.part(joint, g, B.AGED_DK, finish="metal", outline=0)
    ref = Geo().lathe(prof, (cx, cy, cz - 1.0), segs=20, squash=(1.0, 0.96))
    KD.surface_line(rig, joint, ref, KD.volute((cx + 3.6, cz + 5.6), 0.8, 2.6, a0=200.0, tail=(1.0, -1.4)), 1.1,
                    B.AGED_DK)
    top = cz - 1.0 + cone
    KD.plume_base(rig, "plume", [(cx + dx, cy, top + dz, r) for dx, dz, r in
                                 ((0.0, 1.0, 3.0), (-3.0, 3.2, 3.4), (-6.4, 4.4, 3.0), (-9.0, 4.0, 2.4))])


def _bow_fittings(rig, joint, grip):
    """Two aged bronze bands round the stock of `kit_bronze.gastraphetes` (length 34, y_off -2.2)."""
    gx, gy, gz = grip
    g = Geo()
    for dx in (6.5, 24.0):
        g.blob((gx + dx, gy - 2.2, gz + 1.5), (0.8, 1.9, 2.1), p=3.0)
    rig.part(joint, g, B.AGED, finish="metal", outline=0.4)


def build(rig):
    global RIG
    RIG = rig
    B.skeleton_v3(rig)           # walk v3: longer legs, planted feet (ANIM_SPEC 2.0 rule 5)
    B.sandal_legs_v3(rig, skin=SKIN)

    # a round belly: team tunic over a pot belly, a quilted belly pad
    g = Geo().blob(*TUNIC, **TUNIC_KW)
    rig.part("torso", g, team=True)
    g = KD.stripe_x(*TUNIC, -7.6, -4.4, z0=18.0, z1=38.0, **TUNIC_KW)     # a team-dark clavus down the back
    look.team_part(rig, "torso", g, outline=0)
    g = Geo().blob(*PAD, p=2.4)
    rig.part("torso", g, B.SAND)
    g = Geo()
    for z in (21.0, 24.0, 27.0):
        g.capsule((12.2, -6.0, z), (12.8, 2.0, z), 0.5)
    rig.part("torso", g, B.SAND_DK, outline=0)
    _pad_quilting(rig)
    rig.secondary("hem", "hips", (0.5, 0, 17.0), (0.5, 0, 9.0), max_deg=10, gain=0.9)
    rig.rest_offset["hem"] = (0, 0, B.V3_LIFT + 3.0)        # hem >= 9 lu above the soles
    g = Geo().blob((0.8, 0, 13.8), (12.4, 11.0, 4.4), p=2.4, taper=(1.12, 0.94))
    rig.part("hem", g, team=True)
    g = KD.band_z((0.8, 0, 13.8), (12.4, 11.0, 4.4), 11.0, 13.8, taper=(1.12, 0.94))   # a team-dark band (2.8 lu)
    look.team_part(rig, "hem", g, outline=0)
    g = Geo().blob((0.8, 0, 10.0), (12.6, 11.2, 1.1), p=3.0)
    rig.part("hem", g, B.LINEN, outline=0.5)
    g = Geo().blob((0.5, 0, 17.4), (12.2, 10.8, 1.7), p=3.2)
    rig.part("torso", g, B.LEATHER_DK, outline=0.6)
    g = Geo().blob((5.0, -10.9, 17.4), (1.7, 0.9, 1.9), p=2.4)          # an aged bronze belt buckle
    rig.part("torso", g, B.AGED, finish="metal", outline=0.4)
    for s, y in (("r", -12.5), ("l", 12.0)):                          # team shoulder caps, team-dark edges
        g = Geo().blob((0.4, y, 37.0), (6.4, 5.8, 4.8), p=2.6)
        rig.part(f"arm_{s}", g, team=True)
        g = KD.band_z((0.4, y, 37.0), (6.4, 5.8, 4.8), 32.0, 34.4, p=2.6)
        look.team_part(rig, f"arm_{s}", g, outline=0)

    beard = Geo()
    for x, y, z, r in ((11.0, -3.6, 41.4, 3.2), (12.4, 0.0, 40.0, 3.4), (11.0, 3.6, 41.4, 3.0),
                       (12.0, -1.6, 37.6, 2.6), (9.6, -6.0, 43.2, 2.6)):
        beard.blob((x, y, z), (r, r, r * 0.95), p=2.1)
    B.face_kit(rig, spec=HEAD_TYPE, skin=SKIN, brow=HAIR, cx=13.4, cz=50.0, eye_r=(3.8, 3.4, 4.5), extra=[beard],
               mouth_z=44.6, mouth_w=5.0)
    rig.part("head", beard, HAIR, finish="hair")
    rig.joint("cheeks", "head", (12.0, 0, 46.0), hidden=True)          # puffed cheeks (spanning)
    g = Geo()
    for y in (-6.4, 6.0):
        g.blob((10.6, y, 46.4), (3.6, 2.6, 3.0), p=2.2)
    rig.part("cheeks", g, SKIN, outline=0.6)
    rig.joint("helm", "head", HELM_C)
    K.pilos(rig, "helm", c=HELM_C)
    _pilos_detail(rig, "helm")

    for s in ("r", "l"):
        B.arm_parts(rig, s, SKIN, hand=SKIN, r0=4.4, r1=3.9)
        g = Geo().blob((0, B.ARM_Y[s], B.HAND_Z + 3.4), (4.6, 4.6, 1.9), p=2.6)
        rig.part(f"fore_{s}", g, B.LEATHER, outline=0.7)

    rig.joint("bow", "hand_r", HR)
    muzzle, _ = K.gastraphetes(rig, "bow", HR, length=34.0, prod=15.5)
    _bow_fittings(rig, "bow", HR)
    rig.track("muzzle", "bow", muzzle)
    rig.joint("bow_loose", "root", (0, 0, 0), hidden=True)
    K.gastraphetes(rig, "bow_loose", (-8.0, -4.0, 0.0), strings=("rest",), length=34.0, prod=15.5)
    _bow_fittings(rig, "bow_loose", (-8.0, -4.0, 0.0))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.51, 47.52))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Bronze vocabulary): an olive wreath on
    the team chiton, the palm behind his back (the helmet carries the team plume), the ribbons from its root."""
    rig.mark_spot_at("token", "torso", -5.0, 25.0, 7.5, 4, "wreath", team=True)
    rig.mark_spot("crest", "torso", (-12.0, 0.0, 40.0), 19.5, 7, "palm", layer="behind", turn=40)
    rig.mark_spot("motion", "torso", (-11.0, -5.0, 38.0), 16.0, 10, "ribbons")


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, Bronze soldier; never on the face or skin): the team tunic
    behind the arms, the quilted belly pad, the pilos, the team skirt; a strip torn from the skirt's hem."""
    rig.damage_spot_at("tunic", "torso", -6.0, 27.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("pad", "torso", 6.0, 23.0, 5.0, "cloth", fill=B.SAND)
    rig.damage_spot_at("helmet", "helm", -3.0, 61.0, 5.0, "metal", fill=B.BRONZE)
    rig.damage_spot_at("skirt", "hem", -2.0, 16.0, 6.0, "cloth", team=True)
    rig.damage_spot_at("hem", "hem", -6.0, 15.0, 9.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def hold(a, f, w, lean=0.0, d=13.0):
    return K.two_hand(a, f, w, d, lean=lean, w_rest=0.0)


def string(state):
    return {"bow_s_rest": {"show": state == "rest", "hide": state != "rest"},
            "bow_s_spanned": {"show": state == "spanned", "hide": state != "spanned"}}


STANCE = merge(hold(-62, -12, 8, lean=-2), {"torso": {"r": -2}}, string("rest"))


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths, the belly swelling with each; on the second he pats the belly
    # pad (keys 3 and 4) and blows out his cheeks (key 4)
    pat = [0.0, 0.0, 0.2, 1.0, 0.6, 0.0][f]

    def extra(ctx):
        return merge(hold(-62 + 4 * pat, -12 + 8 * pat, 8 + 4 * pat, lean=-2), {
            "body": {"sx": 1.0 - 0.015 * ctx["c"] + 0.02 * pat}, "cheeks": {"show": f == 4}})
    return M.idle_v3(f, merge(STANCE), extra=extra, face_blink=F.expr("blink"), blink=1)


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 80 ms, a waddle ------
RIG = None
SPEED = 81.25
LEGS = B.walk_legs_v3()
GAIT = B.jog_gait(SPEED, LEGS, cycle_ms=640)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(hold(-30 + 3 * lag, 70 + 3 * lag, 150 + 4 * lag, lean=-8, d=11.0), {"helm": {"z": 0.4 * lag}})
    base = {k: v for k, v in STANCE.items() if not k.startswith(("arm_", "fore_", "hand_"))}
    return M.walk_v3(RIG, f, base, GAIT, legs=LEGS, lean=-8.0, twist=5.0, nod=3.0, sway=6.0, extra=extra,
                     report=report)


def _feet(pose, fr, fl, lr=0.0, ll=0.0, ar=0.0, al=0.0):
    return B.plant(RIG, pose, LEGS, r=(fr, lr, ar), l=(fl, ll, al))


# 11 unique frames: read, tip, SPAN, lift, HOLD (aim), squint wobble (holdLoop partner) | LOOSE, kick,
# lower, hip, settle. Pre-impact 290 of 680 ms (impactAt 0.4265); the hold is 35% of the pre-impact time.
ATK_MS = [30, 40, 60, 40, 102, 18, 120, 60, 50, 70, 90]
ATK_IMPACT = 6
#        read  tip  SPAN  lift HOLD  wobl  LOOSE kick lower  hip  settle
W_A = [-62, -72, -78, -40, -22, -22, -18, -14, -40, -58, -62]
W_F = [-12, -34, -40, 10, 68, 68, 72, 76, 30, -6, -12]
W_W = [8, -62, -70, -12, 4, 6, 14, 22, 0, 6, 8]
A_T = [-2, -14, -28, -6, 4, 4, 10, 12, 2, -2, -2]
A_H = [0, 6, 10, 0, -4, -4, -8, -6, 0, 0, 0]
A_Q = [-0.02, -0.06, -0.18, 0.04, 0.02, 0.0, 0.08, 0.04, 0.0, -0.02, 0.0]
A_X = [0.0, 1.0, 2.0, 0.0, -0.5, -0.5, -3.5, -4.5, -2.5, -0.5, 0.0]
A_Z = [0.0, -1.6, -4.0, 0.6, 0.4, 0.4, 0.8, 0.2, 0.0, 0.0, 0.0]
A_FR = [3.0, 4.0, 5.0, 4.0, 5.0, 5.0, 4.0, 3.0, 3.0, 3.0, 3.0]
A_FL = [-3.0, -4.0, -5.0, -5.0, -6.0, -6.0, -8.0, -9.0, -6.0, -4.0, -3.0]
STRING = ["rest", "rest", "spanned", "spanned", "spanned", "spanned", "rest", "rest", "rest", "rest", "rest"]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(hold(W_A[f], W_F[f], W_W[f], lean=t), {
        "torso": {"r": t}, "head": {"r": A_H[f]},
        "bow_bolt": {"show": 3 <= f <= 5},
        "cheeks": {"show": f in (2, 3)},
    }, string(STRING[f]), M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    pose = _feet(pose, A_FR[f], A_FL[f])
    if f == 2:
        pose = merge(pose, F.expr("squeeze", "grit"), {"brow": {"z": -1.0}})
    elif f in (4, 5):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.2}})
    elif f in (6, 7):
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.0}})
    return pose


def _attack_clip():
    ov = {
        2: [{"kind": "burst", "joint": "torso", "point": (14.0, -6.0, 24.0), "r0_lu": 3.0, "r1_lu": 7.0,
             "n": 3, "a0": -30.0, "arc": 60.0}],
        6: [{"kind": "burst", "joint": "bow", "point": (HR[0] + 40.0, HR[1] - 4.0, HR[2] + 3.2),
             "r0_lu": 4.0, "r1_lu": 10.0, "n": 5, "a0": -60.0, "arc": 120.0},
            {"kind": "rings", "joint": "bow", "point": (HR[0] + 31.0, HR[1] - 2.2, HR[2] + 2.0),
             "radii_lu": (6.0, 10.0), "a0": -60.0, "a1": 60.0},
            {"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 4, "spread": 0.7,
             "dir": -1.0}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], ATK_MS, impact=ATK_IMPACT, overlays=ov,
                  extra={"holdStep": 4, "holdLoop": [4, 5]})


# -- attack B: hip shot, braced on the belly in a low wide stance -------------------------------------
# 0-2 = A read, tip and SPAN, 3 lift to the hip, 4 HOLD (a low wide stance, leaning back, the stock
# braced against the belly pad and the bow level at the waist), 5 wobble, 6 LOOSE (the kick rocks him
# back), 7 kick, 8-10 = A's
#      lift HOLD wobl LOOSE kick
B_A = [-60, -70, -70, -68, -64]
B_F = [-10, -6, -6, -2, 2]
B_W = [-6, 0, 2, 10, 16]
B_T = [-4, 12, 12, 18, 20]
B_H = [2, -2, -2, -6, -4]
B_Q = [0.0, -0.08, -0.06, 0.06, 0.02]
B_X = [0.0, -1.0, -1.0, -4.0, -5.0]
B_Z = [-1.0, -4.5, -4.8, -3.6, -3.0]
B_FR = [5.0, 9.0, 9.0, 8.0, 7.0]
B_FL = [-6.0, -9.0, -9.0, -11.0, -11.0]


def _b_pose(i):
    if i <= 2 or i >= 8:
        return _attack_pose(i)
    k = i - 3
    t = B_T[k]
    pose = merge(hold(B_A[k], B_F[k], B_W[k], lean=t, d=11.0), {
        "torso": {"r": t}, "head": {"r": B_H[k]},
        "bow_bolt": {"show": i <= 5}, "cheeks": {"show": False},
    }, string("spanned" if i <= 5 else "rest"), M.body_about((0, 0, 22), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    pose = _feet(pose, B_FR[k], B_FL[k])
    if i in (4, 5):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.2}})
    elif i in (6, 7):
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.0}})
    return pose


def _attack_b():
    ov = {
        6: [{"kind": "burst", "joint": "bow", "point": (HR[0] + 40.0, HR[1] - 4.0, HR[2] + 3.2),
             "r0_lu": 4.0, "r1_lu": 10.0, "n": 5, "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (-10.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 14, "spread": 0.8,
             "dir": -1.0}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 2: ("attack", 2), 8: ("attack", 8), 9: ("attack", 9),
             10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], ATK_MS, impact=ATK_IMPACT, overlays=ov,
                  reuse=reuse, extra={"holdStep": 4, "holdLoop": [4, 5]})


def _hit(k):
    def recoil(a):
        return {"body": {"sx": 1.0 + 0.04 * max(a, 0)}, "arm_r": {"r": 10 * a}, "arm_l": {"r": 14 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, face_hurt=F.expr("squeeze", "grit"))


# die (C1, C10): deaths_v3 "d1.heap". The belly-bow drops from his hands on the first step and lands flat, his knees
# fold and he sinks onto his heels, then slumps forward over the belly. Nobody else in the age heaps where he stands
DIE_NAME = "d1.heap"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 14.0
KNEEL_LU = 5.0          # his short legs under the belly: a shallow drop onto the heels
DIE_DZ = [0.0, -0.3, -3.8, 0.0, 1.7, 2.2, 0.8, 1.3]   # settles each pose on the ground (measured)
ARM_L_FOLD = [0.0, 0.0, 0.0, 0.0, 0.0, -40.0, -30.0, -30.0]   # the far arm folds in under him as he slumps
BOW_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(8.0, 44.0), v0=(120.0, 30.0), floor_z=15.4, r0=40.0,
                       spin_dps=260.0, g=1700.0, bounce=0.12, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"body": {"z": DIE_DZ[kk]}, "arm_l": {"r": ARM_L_FOLD[kk]}, "fore_l": {"r": 0.7 * ARM_L_FOLD[kk]}}
        if BOW_FALL[kk] is not None:
            x, z, r = BOW_FALL[kk]
            out.update({"bow": {"hide": True}, "bow_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, kneel_lu=KNEEL_LU)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=8, seed=83, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        # items 51/52 pose: aim (Aimed Shot's hold: the belly-bow spanned, shouldered and held, his eye squinting
        # along the bolt with a wobble): attack A's HOLD and its squint-wobble partner, reused, so it costs no
        # pixels; the extras sheet, pipeline.POSE_CLIPS
        M.clip("aim", [_attack_pose(4), _attack_pose(5)], [160, 160], loop=True,
               reuse={0: ("attack", 4), 1: ("attack", 5)}),
    ]
    return M.check_variants(M.check_contract_v2(cl))
