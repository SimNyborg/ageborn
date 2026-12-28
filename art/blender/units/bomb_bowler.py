"""Bomb Bowler: Industrial Age common ranged Thrower (CONTENT_PLAN 5.5). Lobbed bomb, splash r30, ~66 lu.

Look (A11, Industrial palette): a lanky factory sportsman in a team flat cap, a team knitted
sleeveless pullover with a cream cog over a cream shirt with rolled sleeves, braces, iron-blue
trousers and boots, a leather satchel of round iron bombs on his hip (each with a stub of fuse) and
a bomb in his bowling hand with a tiny yellow-white spark on its fuse.

"A viewer expects a short run-up and an overarm bowl, the round bomb sailing off his fingertips,
and a lanky jog with the bomb tossed in his hand."

Animation (ANIM_SPEC G1, appendix B for throwers: overhand, side-arm):
  idle      moves.idle_v3 (item 57 C4): tosses the bomb up on the second breath and catches it with a dip
  walk      walk v3 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), the bomb cupped at his
            chest, the far fist pumping, the satchel bouncing
  attack    OVERARM BOWL: a skip step, the arm straight back and low, the far arm pointing at the
            target, the front knee lifted (the held extreme, a fuse-fizz hold loop), then the arm
            windmills over the top (a crescent smear) and the bomb leaves his fingertips (`muzzle`),
            follow-through down past the knee, a new bomb from the satchel
  attack_b  UNDERARM LOB: drops into a deep crouch with the bomb swung back low, then lobs it
            underarm up and out like a bowls player
  hit       moves.hit_v2 light (C3): the cap lifts
  die       D1 v2 "trip" (C10): stumbles on and dives flat; the bomb bounces and rolls on ahead (C7)

Detail standard (art round W3, Track INDUSTRIAL): the sportsman's knits and the iron bombs. The pullover knitted
(team-dark ribs down it) with its cog whole (conforming); the flat cap's crown in panels over a team-dark band; the
shirt's creases at the rolled sleeves; the trousers' side seam and a patch on the near knee; the satchel stitched with
a flap; each bomb girdled by a riveted iron band (a bare black ball read as a hole at 62 px). The red hair's
saturation is clamped by the standard (the shipped sheet broke the A11 colour rule, 10.5%). Damage spots (posed
frames measured): the pullover's back (r 7.5), the cap's crown, the near sleeve, the trousers, a strip from the
pullover's ribbing.
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "bomb_bowler"
GAIT_NAME = "biped"
NAME = "Bomb Bowler"
HEIGHT_LU = 66
CANVAS = (300, 276)
FEET = (130, 248)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 31), "muzzle": (14, 56)}
NO_RETIME = True

FIST = (0.4, I.ARM_Y["r"] - 1.4, I.HAND_Z - 0.4)
BOMB_C = (FIST[0] + 2.6, FIST[1] - 1.4, FIST[2] - 3.2)
CAP_C = (1.0, 0.0, 57.4)
BOMB = "#34343A"
BOMB_BAND = "#6B7179"      # W3: the bombs' riveted iron band
THREAD = "#CFC6B2"
DENIM_DK = "#3F4750"       # the trousers' seam
PATCH = "#5E6873"          # a faded denim patch

# the detail standard (art round W3): the pilot's soldier lifts; cloth, leather, iron and skin apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the head (Track FACES, item 55 T-R2): the Industrial lean type with a long chin and sly half-lids, smirking: the
# bomb bowler, a lean build
HEAD_TYPE = H.card("industrial", "lean", hair=None, beard=None, moustache=None, jaw="long", chin_k=1.2, lid=0.36,
                   mouth="smirk", tone="umber")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.SKIN: "skin", I.HAIR_RED: "fur", I.CREAM: "cloth", I.CREAM_DK: "cloth", KI.CREAM: "cloth",
                           THREAD: "cloth", I.DENIM: "cloth", DENIM_DK: "cloth", PATCH: "cloth", I.LEATHER: "leather",
                           I.LEATHER_DK: "leather", I.BOOT: "leather", I.COAL: "leather", BOMB: "iron",
                           BOMB_BAND: "iron", "#C9B48A": "cloth", "team": "cloth"})


def _bomb(rig, joint, c, spark=True, name="bfuse"):
    g = Geo().sphere(c, 4.4, cuts=4)
    rig.part(joint, g, BOMB, finish="gloss", outline=0.7)
    # W3: a riveted iron band round the ball (a bare black ball read as a hole at 62 px)
    g = Geo().lathe([(4.35, -0.8), (4.65, -0.3), (4.65, 0.3), (4.35, 0.8)], c, (c[0], c[1], c[2] + 1.0), segs=20)
    for a in (-55.0, -18.0, 18.0, 55.0):   # rivets on the band's camera side
        t = math.radians(a)
        g.sphere((c[0] + 4.7 * math.sin(t), c[1] - 4.7 * math.cos(t), c[2]), 0.62, cuts=2)
    rig.part(joint, g, BOMB_BAND, finish="metal", outline=0.3)
    g = Geo().capsule((c[0], c[1], c[2] + 3.2), (c[0] + 0.8, c[1], c[2] + 5.4), 0.6)
    rig.part(joint, g, "#C9B48A", outline=0.3)
    if spark:
        I.fuse_spark(rig, joint, (c[0] + 1.0, c[1] - 0.6, c[2] + 6.2), size=1.2, name=name)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=I.DENIM)
    g = Geo().blob((0, 0, 28.0), (10.2, 9.2, 11.4), p=2.4, taper=(1.04, 0.94))
    rig.part("torso", g, I.CREAM)
    vest = Geo().blob((0.3, 0, 27.0), (10.8, 9.8, 10.4), p=2.6, taper=(1.05, 0.92))
    vest.clip((0, 0, 35.4), (0, 0, 1))
    vface = F.Face(rig, "torso", [Geo().blob((0.3, 0, 27.0), (10.8, 9.8, 10.4), p=2.6, taper=(1.05, 0.92))])
    rig.part("torso", vest, team=True)
    g = IW.cog(vface, Geo(), (9.8, 27.6), s=0.9)        # W3: the cog whole (conforming)
    rig.part("torso", g, KI.CREAM, highlight=False, outline=0)
    # W3: the pullover knitted: team-dark ribs down it (the cog's side clear)
    IW.folds(rig, "torso", vface, [[(x, 34.4), (x + 0.2, 22.8)] for x in (-8.4, -5.6, -2.8, 0.0, 2.8)], w=0.8)
    g = Geo()
    for z in (19.0, 21.4):   # knitted ribbing at the waist
        g.blob((0.3, 0, z), (11.0, 10.0, 0.8), p=3.0)
    rig.part("torso", g, team=True, outline=0.3)
    g = Geo().blob((0.5, 0, 15.6), (11.0, 10.2, 4.4), p=2.6, taper=(1.08, 1.0))
    g.clip((0, 0, 13.0), (0, 0, -1))
    rig.part("hips", g, I.DENIM)
    # the bomb satchel on the far hip with two bombs peeking out
    rig.secondary("satchel", "hips", (-4.0, 10.0, 20.0), (-5.0, 11.0, 13.0), max_deg=24, gain=1.4)
    g = Geo().blob((-5.0, 11.6, 15.0), (5.0, 2.6, 4.4), p=2.8)
    rig.part("satchel", g, I.LEATHER, outline=0.6)
    g = Geo().blob((-5.0, 9.4, 17.6), (5.1, 0.8, 1.8), p=2.8)
    rig.part("satchel", g, I.LEATHER_DK, outline=0.3)                       # W3: the satchel's flap
    _bomb(rig, "satchel", (-7.0, 11.0, 19.4), spark=False)
    _bomb(rig, "satchel", (-2.6, 11.4, 19.0), spark=False)
    g = Geo().capsule((-5.0, 9.6, 19.0), (6.0, -9.0, 36.0), 1.0)
    rig.part("torso", g, I.LEATHER_DK, outline=0.4)

    face = KI.head_face(rig, spec=HEAD_TYPE, brow=I.HAIR_RED, brow_angry=False, mouth_dz=-9.0, mouth_w=5.8,
                        mouth_shape="smile")
    del face
    I.back_hair(rig, I.HAIR_RED)
    I.sideburns(rig, I.HAIR_RED)
    I.ear(rig)
    rig.joint("hat", "head", CAP_C)
    I.flat_cap(rig, c=CAP_C, team=True, joint="hat")
    _cap_detail(rig)
    KI.loose(rig, "hat_loose", CAP_C, lambda j: I.flat_cap(rig, c=CAP_C, team=True, joint=j))

    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=I.CREAM, team_sleeve=False, rolled=True, fist=4.4)
    I.shoulders(rig, team=True)
    _shirt_and_trousers(rig)

    rig.joint("bomb", "hand_r", FIST)
    _bomb(rig, "bomb", BOMB_C)
    rig.track("muzzle", "hand_r", BOMB_C)
    rig.joint("roll", "root", BOMB_C, hidden=True)
    _bomb(rig, "roll", BOMB_C, spark=False)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.5, 48.36), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _cap_detail(rig):
    """W3: the flat cap's crown in panels (team-dark seams from the button) over a team-dark band at its edge."""
    x, y, z = CAP_C
    crown = Geo().blob((x + 1.6, y, z + 0.4), (13.4, 12.4, 6.0), p=2.3, shift=(0.12, 0))
    crown.clip((x, y, z - 1.8), (0, 0, -1))
    cface = F.Face(rig, "hat", [crown])
    bx, bz = x + 3.4, z + 6.0
    lines = [[(bx - 1.2, bz - 0.6), (x - 6.0, z - 0.4)], [(bx - 0.4, bz - 1.4), (x + 1.4, z - 1.3)],
             [(bx + 0.8, bz - 1.0), (x + 9.4, z - 0.8)]]
    IW.folds(rig, "hat", cface, lines, w=1.0, team=True)
    IW.folds(rig, "hat", cface, [[(x - 11.0, z - 0.4), (x - 2.0, z - 1.4), (x + 6.0, z - 1.4), (x + 13.6, z - 0.4)]],
             w=1.6, team=True)


def _shirt_and_trousers(rig):
    """W3: a second roll on the near sleeve; the trousers' side seam and a patch on the near knee."""
    y = I.ARM_Y["r"]
    g = Geo().lathe([(4.6, 0), (4.8, 1.8), (4.5, 3.0)], (0, y, I.ELBOW_Z + 1.0), (0, y, I.ELBOW_Z + 4.0), segs=16)
    rig.part("arm_r", g, I.CREAM_DK, outline=0.5)
    ly = -I.LEG_Y
    thigh = Geo().capsule((0, ly, KI.V3_THIGH_Z), (0.5, ly, KI.V3_KNEE_Z), 4.6, 4.2)
    tface = F.Face(rig, "thigh_r", [thigh])
    IW.seam(rig, "thigh_r", tface, [(0.6, 18.8), (0.9, 12.0)], fill=DENIM_DK, w=0.7)
    shin = Geo().capsule((0.5, ly, KI.V3_KNEE_Z), (1.0, ly, KI.V3_ANKLE_Z + 0.6), 3.9, 3.3)
    sface = F.Face(rig, "shin_r", [shin])
    IW.patch(rig, "shin_r", sface, [(-2.8, 9.0), (1.4, 8.8), (1.6, 12.2), (-2.6, 12.4)], fill=PATCH, stitch=THREAD)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the medal
    pinned at the near shoulder, a little low, where the bowling arm leaves it in sight in most frames; the goggles
    on the flat cap; the ace's scarf knotted at the near side of the collar, so its ends stream back over his
    shoulder."""
    rig.mark_spot_at("token", "arm_r", -6.0, 30.0, 8.5, 4, "medal")
    rig.mark_spot("crest", "hat", (3.0, -2.0, 64.0), 14.0, 7, "goggles")
    rig.mark_spot_at("motion", "arm_r", -3.0, 38.0, 18.0, 10, "scarf", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin), measured in the posed frames: the
    pullover's back (the biggest team field the arms leave clear, r 7.5), the cap's crown, the near sleeve, the
    trousers, a strip torn from the pullover's ribbing."""
    rig.damage_spot_at("pullover", "torso", -8.0, 27.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("cap", "hat", 0.0, 60.6, 6.5, "cloth", team=True)
    rig.damage_spot_at("sleeve", "arm_r", -1.0, 31.0, 5.0, "cloth", fill=I.CREAM)
    rig.damage_spot_at("trousers", "thigh_r", -2.0, 14.0, 5.0, "cloth", fill=I.DENIM)
    rig.damage_spot_at("ribbing", "torso", 4.0, 21.4, 7.0, "cloth", kind="strip", team=True)


def arms(a, f, la=-70.0, lf=-40.0, lean=0.0):
    return merge(KI.aim_arm("r", a, f, lean), KI.aim_arm("l", la, lf, lean))


CUP = (-70.0, 30.0)     # the bomb cupped at his chest
STANCE = merge(arms(*CUP, -60.0, 20.0, lean=-2.0), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths with the bomb cupped at his chest, the satchel swinging behind; on the
    # second he tosses it up (key 3), watches it turn over at the top (key 4) and catches it with a dip (key 5)
    toss = [0.0, 0.0, 0.0, 0.5, 1.0, 0.1][f]

    def extra(ctx):
        return merge(arms(-70.0, 30.0 + 50 * toss, -60.0, 20.0 + 4 * ctx["c"], lean=-2.0),
                     {"bomb": {"z": 7.0 * toss, "r": 120 * toss}, "pupils": {"z": 0.8 * toss}, "head": {"r": 4 * toss},
                      "satchel": {"r": 3 * ctx["lag"]}, "hips": {"z": -0.8 if f == 5 else 0.0}})
    return M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, face_blink=F.expr("blink"), blink=1)


SPEED = 81.25
LEGS = KI.legs_ik()
GAIT = KI.jog_gait(LEGS, SPEED, cycle_ms=616)
CARRY = merge(arms(-72.0, 34.0, lean=-8.0), {"torso": {"r": -3.0}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": -6 * lag}, "hat": {"r": -2.0 * lag}, "satchel": {"r": 8 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-9.0, twist=7.0, nod=3.0,
                     arms={"l": KI.ArmChain("l")}, arm=36.0, extra=extra, report=report)


# -- attack A: overarm bowl (SMALL_MELEE_MS, release on 6; hold 3 loops with 2: the fuse fizz)
#        read skip  coil HOLD smear smear REL  thru recoil fetch settle
A_A = [-70, -80, 200, 168, 120, 70, 24, -60, -80, -76, -72]
A_F = [30, 0, 200, 160, 110, 66, 22, -64, -60, -10, 26]
A_LA = [-60, -30, 10, 24, 30, 0, -40, -80, -76, -66, -60]
A_LF = [20, 20, 18, 26, 30, -10, -50, -60, -40, 0, 20]
A_T = [-2, -4, 10, 14, 8, -6, -18, -24, -12, -5, -3]
A_X = [0.0, 1.0, -1.0, -2.0, 0.0, 3.0, 6.0, 7.0, 4.0, 1.5, 0.5]
A_Z = [0.0, 0.5, 0.5, 1.0, 1.0, 0.0, -2.0, -3.4, -1.4, -0.4, 0.0]
A_Q = [0.0, 0.0, 0.04, 0.08, 0.06, 0.0, -0.08, -0.12, -0.04, 0.0, 0.0]
A_THR = [2, 20, 40, 52, 30, 10, 20, 30, 16, 6, 2]
A_SHR = [0, -40, -60, -70, -40, -10, -20, -30, -10, -4, 0]
A_THL = [-2, -10, -10, -8, -16, -24, -30, -34, -16, -6, -2]
A_SHL = [0, -8, -6, -4, -8, -10, -14, -16, -6, -2, 0]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(arms(A_A[f], A_F[f], A_LA[f], A_LF[f], lean=t), {
        "torso": {"r": t, "rz": [0, 2, 6, 8, 4, -4, -10, -12, -6, -2, 0][f]},
        "head": {"r": -0.4 * t},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
        "bomb": {"hide": f in (6, 7, 8)},
        "satchel": {"r": [0, 4, 8, 10, 0, -8, -12, -10, -4, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if f in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}, "pupils": {"x": 0.8}})
    elif f in (4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    air = f in (1, 2, 3)   # the front knee lifted: keep the near leg's FK pose
    out = KI.ground_feet(RIG, pose, LEGS)
    del air
    return out


def _ov_a():
    arc = {"kind": "arc", "joint": "hand_r", "inner": (FIST[0], FIST[1], FIST[2] + 6.0), "outer": BOMB_C,
           "color": "#EDE6D8", "white": 0.4, "taper": 0.25, "lines": 2}
    return {
        4: [dict(arc, **{"from": 3, "t0": 0.0, "t1": 0.95})],
        5: [dict(arc, **{"from": 4, "t0": 0.2, "t1": 1.0})],
        6: [dict(arc, **{"from": 5, "t0": 0.3, "t1": 1.0, "lines": 1}),
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 91, "spread": 0.8}],
    }


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=_ov_a(), extra={"holdStep": 3, "holdLoop": [2, 3]})


# -- attack B: underarm lob (deep crouch). Unique frames 0, 1, 9, 10 are A's.
#        crouch HOLD smear smear REL thru recoil
B_A = [230, 215, 250, 300, 330, 310, 290]
B_F = [230, 215, 250, 305, 336, 320, 310]
B_RX = [0, 0, 0, 0, 0, 0, 0]
B_T = [-2, 4, 0, -10, -16, -20, -10]
B_TZ = [6, 10, 6, 0, -8, -10, -4]


def _b_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    t = B_T[k]
    pose = merge(arms(B_A[k], B_F[k], 0, 10, lean=t), {
        "arm_r": {"rx": B_RX[k]},
        "torso": {"r": t, "rz": B_TZ[k]}, "head": {"r": -0.3 * t, "rz": -0.5 * B_TZ[k]},
        "thigh_r": {"r": [20, 28, 26, 30, 34, 30, 16][k]}, "shin_r": {"r": [-30, -40, -36, -30, -26, -24, -10][k]},
        "thigh_l": {"r": [-14, -20, -24, -30, -36, -34, -16][k]}, "shin_l": {"r": [-14, -20, -14, -8, -6, -6, -4][k]},
        "bomb": {"hide": k in (4, 5, 6)},
    }, M.body_about((0, 0, 22), x=[0.0, -1.0, 1.0, 4.0, 7.0, 7.0, 3.0][k], z=[-4.0, -7.0, -6.0, -5.0, -4.0, -3.0, -2.0][k],
                    q=[-0.04, -0.08, 0.02, 0.06, -0.10, -0.06, 0.0][k]))
    pose = merge(pose, F.expr("yell" if k in (2, 3, 4) else "grit"))
    return KI.ground_feet(RIG, pose, LEGS, max_drop=9.0)


def _attack_b():
    arc = {"kind": "arc", "joint": "hand_r", "inner": (FIST[0], FIST[1], FIST[2] + 6.0), "outer": BOMB_C,
           "color": "#EDE6D8", "white": 0.4, "taper": 0.25, "lines": 2}
    ov = {4: [dict(arc, **{"from": 3, "t0": 0.0, "t1": 0.95})],
          5: [dict(arc, **{"from": 4, "t0": 0.2, "t1": 1.0})],
          6: [{"kind": "dust", "ground": (14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 93, "spread": 0.8}]}
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 light: knocked back and down, the bomb hugged in, the cap lifts
    def recoil(a):
        return {"hat": {"z": 3.0 * max(a, 0), "r": 10 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D1 v2 "trip" (C10): hit mid-stride he stumbles on, catches a toe and dives flat onto his front; the bomb pops
# out of his hands on the stumble, bounces once and rolls on ahead of him (C7, a ball: it rolls rather than lying
# still), and the cap flies off on the dive
DIE_NAME = "d1.trip"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_DIST = round(M.vary(SLUG, "d1.dist", 0.85, 1.0), 3)
DIE_CZ, DIE_LIE = 28.0, 18.0
BOMB_R = 4.2
BOMB_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(8.0, 4.0), v0=(90.0, 60.0), floor_z=-(BOMB_C[2] - BOMB_R),
                        r0=0.0, spin_dps=0.0, g=1600.0, bounce=0.3, lie_at=0.0, lie_every=360.0)
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=3, start=(14.0, -8.0), v0=(140.0, 60.0), floor_z=-49.0,
                       r0=-40.0, spin_dps=-420.0, g=2000.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {}
        if BOMB_FALL[kk] is not None:
            x, z, _ = BOMB_FALL[kk]
            out.update({"bomb": {"hide": True},
                        "roll": {"show": True, "x": x, "z": z, "r": -math.degrees((x - 8.0) / BOMB_R)}})
        if HAT_FALL[kk] is not None:
            x, z, r = HAT_FALL[kk]
            out.update({"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "trip", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, dist=DIE_DIST)


def _die_clip():
    land = M.d1v2_land_x("trip", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {5: [M.ground_dust(land, size_lu=8.5, seed=105, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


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
