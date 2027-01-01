"""Clockwork Soldier: the Clockwork Tinker's summon (CONTENT_PLAN 5.5, X0 M3). A wind-up toy soldier, ~58 lu.

Look (A11, Industrial palette): a painted tin toy soldier: a tall team shako with a cream plume and
a brass plate, a glossy round face with rosy painted cheeks and dot eyes, a team tunic with cream
crossbelts and brass buttons, cream trousers with a team stripe, glossy black boots, and a big brass
wind-up key in his back that turns. He carries a toy rifle with a bayonet. The game draws summons at
0.8 scale with a summon ring (CONTENT_PLAN 7).

"A viewer expects him to march stiffly like a toy and jab with the bayonet, the key turning."

Animation (ANIM_SPEC G1 march, appendix B for a bayonet: thrust, overhead drive, rising jab):
  idle      moves.idle_v3 (item 57 C4): the spring winds down and up, the key turns a notch a pose; the head
            ratchets to attention and the vent puffs on the second wind
  ready     (C6) on guard, the drill levelled at the hip
  walk      walk v3 stiff march at ground speed (card 80 x 1.25 = 100 lu/s), the rifle at the
            slope, the key turning every frame
  attack    BAYONET THRUST: draws the rifle back level at the hip (the held extreme), a straight
            jab (a thrust streak) and a tin "tink" spark
  attack_b  OVERHEAD DRIVE: rifle high point-down, driven down into the target
  attack_c  RISING JAB: crouched with the bayonet low, then a rising stab
  hit       moves.hit_v2 light (C3): a tin jolt, the key jumps, the shako lifts
  die       D1 v2 "timber" (C10): locks rigid and topples forward like a board, arms locked; the shako bounces off (C7)

Detail standard (art round W3, Track INDUSTRIAL): painted tin. The tunic pressed from two halves (a seam down the
side with brass tabs folded over it, a team-dark painted collar and hem band, gilt epaulettes), the crossbelts
buckled with a brass buckle at the crossing, the shako with a team-dark band and cream cords, the trousers' team
stripe, a polished band on the key's shaft. Mech damage (item 40 3.3: dents and scratches, never flesh): spots on
the tunic (r 7.5), the shako, the near trouser leg, a strip of paint peeling from the tunic's hem; sparks from
the wind-up key and steam from its vent.
"""
from ageborn_art import face as F
from ageborn_art import kit_industrial as KI
from ageborn_art import look
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "clockwork_soldier"
GAIT_NAME = "biped"
NAME = "Clockwork Soldier"
HEIGHT_LU = 66
CANVAS = (320, 280)
FEET = (130, 250)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True

FIST = (0.4, I.ARM_Y["r"] - 1.6, I.HAND_Z - 0.4)
BODY_L = 22.0        # rifle from the grip
BIT_L = 9.0
TIP = (FIST[0], FIST[1], FIST[2] + BODY_L + BIT_L)
CAP_C = (1.0, 0.0, 57.0)
STEEL = "#A9B0B8"
TIN = "#DAD1C2"             # W3: a shade deeper than the shipped #E6DED0 (light tin against the v4 outline)
CHEEK = "#D99A8E"
GLOSS = "#2A2829"
WOOD = "#9C7652"
GILT = "#C8B07A"            # the epaulettes' gilt
GILT_FAR = "#A08C62"
FRINGE = "#B09A68"          # the epaulettes' bullion fringe (a mid gilt: cloth, not shine)
FRINGE_FAR = "#8E7D56"
KEY_HI = "#E2D2A0"          # the key shaft's polished band

# the detail standard (art round W3): the soldier lifts on painted tin (gloss), brass and wood
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.8           # the gloss tin and the brass already shine (light tin next to dark paint: hl share)
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the toy's gilt and brass trim is gold paint on tin (polymer: the metal kinds' hot spec on a dozen small studs
# took the highlight share past 0.10); the wind-up key is real brass
MATERIAL_KINDS = IW.kinds({TIN: "polymer", GLOSS: "polymer", CHEEK: "polymer", STEEL: "iron",
                           WOOD: "wood", I.IRON_DK: "iron", I.BRASS: "bronze", I.BRASS_LT: "polymer", GILT: "polymer",
                           KEY_HI: "gold", GILT_FAR: "polymer", FRINGE: "cloth", FRINGE_FAR: "cloth", I.STEAM: "cloth",
                           "team": "polymer"})


def _drill(rig, joint, fist):
    """A toy rifle along +Z from the fist (stock behind, barrel ahead) with a bayonet; returns the point."""
    cx, cy, cz = fist
    g = Geo().blob((cx, cy, cz - 4.0), (2.4, 1.8, 5.0), p=2.6)                 # stock
    g.capsule((cx, cy, cz), (cx, cy, cz + BODY_L * 0.55), 1.8, 1.6)
    rig.part(joint, g, WOOD, finish="gloss", outline=0.6)
    g = Geo().capsule((cx, cy, cz + BODY_L * 0.4), (cx, cy, cz + BODY_L), 1.0, 1.0)
    rig.part(joint, g, I.IRON_DK, finish="metal", outline=0.6)                 # barrel
    g = Geo()
    for z in (BODY_L * 0.35, BODY_L * 0.7):
        g.lathe([(1.9, 0), (2.1, 0.6), (1.9, 1.2)], (cx, cy, cz + z), (cx, cy, cz + z + 1.2), segs=12)
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0.3)
    z0 = cz + BODY_L
    g = Geo().lathe([(1.0, 0), (0.9, BIT_L * 0.7), (0.15, BIT_L)], (cx, cy - 0.6, z0), (cx, cy - 0.6, z0 + BIT_L), segs=10)
    rig.part(joint, g, STEEL, finish="metal", outline=0.6)                    # bayonet
    return (cx, cy, z0 + BIT_L)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=TIN, boot=GLOSS)
    for s in ("r", "l"):   # team trouser stripe
        y = I.LEG_Y * I.SIDE_Y[s]
        g = Geo().capsule((2.6, y - 2.6 * I.SIDE_Y[s] * -1, KI.V3_THIGH_Z), (3.4, y, KI.V3_KNEE_Z), 1.1)
        rig.part(f"thigh_{s}", g, team=True, outline=0)
    tunic = Geo().blob((0, 0, 27.6), (10.2, 9.2, 11.2), p=2.4, taper=(1.04, 0.96))
    tunic.blob((0.3, 0, 17.6), (10.6, 9.6, 4.6), p=2.6)
    rig.part("torso", tunic, team=True, finish="gloss")
    g = Geo().capsule((9.8, -8.0, 36.0), (9.6, 7.0, 19.0), 1.4)
    g.capsule((9.8, 7.0, 36.0), (9.6, -8.0, 19.0), 1.4)
    rig.part("torso", g, TIN, outline=0.5)                                    # crossbelts
    g = Geo()
    for z in (24.0, 29.0, 33.5):
        g.sphere((10.6, -2.0, z), 0.9, cuts=2)
    rig.part("torso", g, I.BRASS_LT, finish="metal", outline=0.3)
    g = Geo().blob((0.2, 0, 20.4), (10.8, 9.8, 1.8), p=3.2)
    rig.part("torso", g, GLOSS, finish="gloss")
    _tin_detail(rig)
    # the wind-up key in his back (it turns on its own joint)
    rig.joint("key", "torso", (-12.0, 0, 29.0))
    g = Geo().capsule((-9.0, 0, 29.0), (-15.0, 0, 29.0), 1.2)
    rig.part("key", g, I.BRASS, finish="metal", outline=0.5)
    g = Geo().capsule((-9.4, -0.9, 29.7), (-14.6, -0.9, 29.7), 0.42, segs=8, rings=2)
    rig.part("key", g, KEY_HI, finish="metal", outline=0)          # W3: the shaft's polished band
    g = Geo()
    for sz in (-1, 1):
        g.blob((-16.0, 0, 29.0 + sz * 4.4), (1.4, 1.4, 3.8), p=2.4)
    rig.part("key", g, I.BRASS_LT, finish="metal", outline=0.7)
    I.steam_puff(rig, "key", (-14.0, 0, 36.0), size=0.8, name="vent")

    face = KI.head_face(rig, skin=TIN, brow=GLOSS, brow_angry=False, mouth_dz=-9.0, mouth_w=4.6)
    g = Geo()
    face.decal(g, face.hit(10.6, 44.6), F.ellipse(0, 0, 2.0, 1.4, 12), 0.4)
    rig.part("head", g, CHEEK, highlight=False, outline=0)
    I.ear(rig)
    rig.joint("hat", "head", CAP_C)
    _cap(rig, "hat")
    KI.loose(rig, "hat_loose", CAP_C, lambda j: _cap(rig, j))

    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=None, team_sleeve=True, hand=TIN, fist=4.2, cuff=TIN, glove_finish="gloss")
    I.shoulders(rig, team=True)
    for s in ("r", "l"):     # W3: gilt epaulettes, their fringe a solid skirt (strands broke into sparkle at 62 px)
        y = I.ARM_Y[s]
        g = Geo().blob((0.4, y - 0.1 * I.SIDE_Y[s], 41.2), (5.0, 4.6, 1.5), p=2.4)
        rig.part(f"arm_{s}", g, GILT if s == "r" else GILT_FAR, finish="metal", outline=0.4)
        g = Geo().lathe([(5.7, 0), (5.8, 0.6), (5.4, 2.4), (5.0, 3.0)], (0.4, y, 37.8), (0.4, y, 40.8), segs=20)
        rig.part(f"arm_{s}", g, FRINGE if s == "r" else FRINGE_FAR, outline=0.3)

    rig.joint("rifle", "hand_r", FIST)
    tip = _drill(rig, "rifle", FIST)
    KI.loose(rig, "rifle_loose", FIST, lambda j: _drill(rig, j, FIST))
    rig.track("bayonet", "rifle", tip)
    I.fuse_spark(rig, "rifle", (tip[0] + 0.5, tip[1] - 2.0, tip[2] + 1.0), size=2.2, name="sparks", hidden=True)
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)


def _tin_detail(rig):
    """W3: the tunic as pressed and painted tin (the tunic's surfaces rebuilt for the ray casts)."""
    tunic = Geo().blob((0, 0, 27.6), (10.2, 9.2, 11.2), p=2.4, taper=(1.04, 0.96))
    tunic.blob((0.3, 0, 17.6), (10.6, 9.6, 4.6), p=2.6)
    face = F.Face(rig, "torso", [tunic])
    # the side seam where the two pressed halves meet, with brass tabs folded over it
    IW.seam(rig, "torso", face, [(-2.6, 37.0), (-3.2, 30.0), (-3.0, 23.0), (-2.6, 18.8)], fill=None, w=0.9,
            team=True)
    g = Geo()
    for z in (34.0, 27.4, 21.6):
        IW.field(g, face, [(-4.0, z - 1.0), (-1.8, z - 1.0), (-1.8, z + 1.0), (-4.0, z + 1.0)], 0.4)
    rig.part("torso", g, I.BRASS_LT, finish="metal", outline=0.3)
    # a team-dark painted collar band and the hem band above the belt
    IW.folds(rig, "torso", face, [[(-7.0, 37.6), (-1.0, 38.6), (6.0, 38.0)]], w=1.8, team=True)
    IW.folds(rig, "torso", face, [[(-9.0, 22.6), (-2.0, 22.4), (6.0, 22.4), (10.0, 22.8)]], w=1.3, team=True)
    # the crossbelts' brass buckle where they cross on the chest
    g = Geo().blob((10.6, -0.6, 27.6), (1.0, 2.2, 1.9), p=3.4)
    rig.part("torso", g, I.BRASS_LT, finish="metal", outline=0.4)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, mech: dents and scratches on the painted tin, never flesh), measured
    in the posed frames: the tunic (its biggest team field, r 7.5), the shako, the near trouser leg, a strip of
    paint peeling from the tunic's hem; sparks from the wind-up key, steam from its vent."""
    rig.damage_spot_at("tunic", "torso", -4.6, 29.0, 7.5, "metal", team=True)
    rig.damage_spot_at("shako", "hat", -1.0, 63.0, 6.0, "metal", team=True)
    rig.damage_spot_at("leg", "thigh_r", -1.6, 14.0, 5.0, "metal", fill=TIN)
    rig.damage_spot_at("hem", "torso", 5.0, 17.6, 7.0, "metal", kind="strip", team=True)
    rig.damage_spot("key", "key", (-16.0, -1.6, 29.0), 3.0, "spark", kind="emit", normal=(-1, 0, 0))
    rig.damage_spot("vent", "key", (-14.0, 0.0, 34.0), 4.0, "steam", kind="emit", normal=(0, 0, 1))


def _cap(rig, joint):
    """A tall team shako with a brass plate, a glossy peak and a cream plume."""
    x, y, z = CAP_C
    # W3: the crown's edge rounded off (a hard edge between the lit top and the side read as a white line at 62 px)
    g = Geo().lathe([(0, 0), (9.6, 0), (10.6, 8.6), (10.6, 10.0), (10.0, 11.0), (8.6, 11.35), (0, 11.5)],
                    (x - 0.6, y, z - 2.0), (x - 1.0, y, z + 9.4), segs=24)
    rig.part(joint, g, team=True, finish="gloss")
    g = Geo().blob((x + 10.0, y, z - 1.4), (4.6, 8.4, 0.9), p=2.8, rot=(0, -12, 0))
    rig.part(joint, g, GLOSS, finish="gloss")
    g = Geo().blob((x + 9.8, y, z + 4.0), (0.8, 3.4, 3.6), p=2.4)
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0.4)
    g = Geo().blob((x, y, z + 13.4), (2.4, 2.4, 3.6), p=2.2)
    rig.part(joint, g, TIN, outline=0.5)
    # W3: a team-dark band round the shako's base and cream cords looped across its front
    g = Geo().lathe([(9.75, 0), (10.05, 0.6), (10.05, 2.0), (9.85, 2.6)], (x - 0.6, y, z - 1.6), (x - 0.65, y, z + 1.0),
                    segs=24)
    look.team_part(rig, joint, g, outline=0.4)
    g = Geo()
    pts = [(x + 8.6, y - 4.6, z + 6.6), (x + 9.4, y - 2.0, z + 3.6), (x + 9.6, y + 1.0, z + 3.2),
           (x + 9.0, y + 3.8, z + 6.0)]
    for a, b in zip(pts, pts[1:]):
        g.capsule(a, b, 0.5, segs=8, rings=2)
    rig.part(joint, g, TIN, outline=0.3)


def grip(a, f, w, la=None, lf=None, lean=0.0):
    """Near arm (a, f) holds the rear grip with the drill pointing w; the far arm reaches the side grip."""
    la = a + 8 if la is None else la
    lf = f + 14 if lf is None else lf
    return merge(KI.aim_arm("r", a, f, lean, w), KI.aim_arm("l", la, lf, lean))


REST = (-70.0, 10.0, 104.0)
STANCE = merge(grip(-70.0, -10.0, 40.0, lean=-2.0), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): the spring winds down and up again instead of a breath, the key turning a notch on
    # each key pose; on the second wind the head ratchets up to attention (keys 3-4) and the vent puffs (key 4)
    rev = [0.0, 0.0, 0.2, 0.6, 1.0, 0.3][f]

    def extra(ctx):
        return merge(grip(-70.0, -10.0 + 2 * ctx["c"], 40.0 + 3 * ctx["c"], lean=-2.0),
                     {"head": {"r": 6 * rev}, "pupils": {"z": -0.6 * rev}, "key": {"rx": [0, 50, 95, 150, 200, 250][f]},
                      "vent": {"show": f == 4, "s": 0.7 + 0.2 * rev}})
    return M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, face_blink=F.expr("blink"), blink=1)


SPEED = 100.0
LEGS = KI.legs_ik()
GAIT = KI.jog_gait(LEGS, SPEED, cycle_ms=560)
CARRY = merge(grip(*REST, lean=-7.0), {"torso": {"r": -3.0}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": -6 * lag}, "arm_r": {"r": 4 * lag}, "hat": {"r": -2.0 * lag},
                "key": {"rx": 45 * f}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-4.0, twist=3.0, nod=1.0, extra=extra, report=report)


# -- attack A: braced plunge (moves.SMALL_MELEE_MS, impact on 6). World angles.
#        read  tuck  draw HOLD  smear lead IMP  shove recoil settle settle
A_A = [-64, -80, -130, -150, -96, -50, -20, -18, -40, -56, -62]
A_F = [10, -20, -40, -46, -14, -6, -4, -4, 4, 8, 10]
A_W = [120, 60, 6, 2, 0, 0, 0, 2, 30, 80, 112]
A_T = [-3, -4, 4, 6, -8, -14, -18, -16, -10, -5, -3]
A_TZ = [0, 8, 22, 30, 12, -4, -16, -18, -8, -2, 0]
A_X = [0.0, -0.5, -2.0, -3.0, 2.0, 6.0, 10.0, 10.5, 6.0, 2.0, 0.5]
A_Z = [0.0, -1.0, -2.4, -3.6, -3.0, -2.8, -3.4, -2.8, -1.6, -0.6, 0.0]
A_Q = [0.0, -0.04, -0.08, -0.10, 0.06, 0.04, -0.12, 0.03, -0.04, 0.0, 0.0]
A_THR = [2, 6, 14, 22, 26, 30, 36, 34, 22, 8, 2]
A_SHR = [0, -8, -24, -36, -30, -26, -28, -24, -14, -4, 0]
A_THL = [-2, -6, -14, -22, -26, -32, -38, -34, -20, -8, -2]
A_SHL = [0, -6, -14, -20, -12, -6, -4, -4, -4, -2, 0]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(grip(A_A[f], A_F[f], A_W[f], lean=t), {
        "torso": {"r": t, "rz": A_TZ[f]},
        "head": {"r": -0.3 * t, "rz": -0.5 * A_TZ[f]},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
        "sparks": {"show": f in (6, 7)},
        "vent": {"show": f in (6, 7, 8), "s": [1, 1, 1, 1, 1, 1, 1.0, 1.3, 1.5, 1, 1][f]},
        "key": {"rx": 33 * f},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if f in (4, 5):
        pose["rifle"] = {"sz": 1.12}
    if f in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return KI.ground_feet(RIG, pose, LEGS)


def _spin(point, frm=None):
    return {"kind": "rings", "joint": "rifle", "point": point, "radii_lu": (3.0, 5.0), "a0": -80.0, "a1": 260.0,
            "color": "#FFF4D6"}


def _sparks(seed, a0=-40.0):
    return [{"kind": "burst", "joint": "rifle", "point": TIP, "r0_lu": 6.0, "r1_lu": 15.0, "n": 8,
             "a0": a0, "arc": 160.0, "color": "#FFF4D6"},
            {"kind": "dust", "ground": (24.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": seed, "spread": 0.8}]


def _attack_clip():
    jab = {"kind": "streak", "joint": "rifle", "point": TIP, "color": STEEL, "width_lu": 8.0, "white": 0.35}
    ov = {
        3: [_spin(TIP)],
        4: [dict(jab, **{"from": 3, "t0": 0.0, "t1": 1.0})],
        5: [dict(jab, **{"from": 3, "t0": 0.2, "t1": 1.0, "width_lu": 7.0})],
        6: [dict(jab, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 6.0}), _spin(TIP)] + _sparks(61),
    }
    # item 57 C5: the thrust beat (moves.attack_ms("thrust")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("thrust"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, extra=M.attack_timing("thrust", holdStep=3))


# -- attack B: overhead drive. Unique frames 0, 1, 9, 10 are A's.
#        rise HOLD smear smear IMP  bounce recoil
B_A = [40, 100, 70, 20, -10, -16, -30]
B_F = [96, 130, 60, 10, -20, -26, -10]
B_W = [150, 190, 120, -40, -70, -74, -20]
B_T = [4, 10, -6, -14, -22, -20, -10]
B_X = [-1.0, -2.0, 1.5, 4.5, 7.0, 7.0, 4.0]
B_Z = [1.0, 2.6, 2.0, 0.0, -4.4, -2.6, -1.4]
B_Q = [0.04, 0.10, 0.08, 0.02, -0.16, 0.04, -0.05]
B_THR = [-2, -6, 12, 20, 30, 26, 14]
B_SHR = [-6, -12, -14, -18, -34, -26, -10]
B_THL = [6, 10, -8, -16, -26, -24, -12]
B_SHL = [-8, -12, -8, -8, -22, -16, -6]


def _b_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    t = B_T[k]
    pose = merge(grip(B_A[k], B_F[k], B_W[k], lean=t), {
        "torso": {"r": t, "rz": -6 if k < 2 else 4},
        "head": {"r": -0.5 * t},
        "thigh_r": {"r": B_THR[k]}, "shin_r": {"r": B_SHR[k]},
        "thigh_l": {"r": B_THL[k]}, "shin_l": {"r": B_SHL[k]},
        "sparks": {"show": k == 4},
        "vent": {"show": k in (4, 5), "s": 1.2},
    }, M.body_about((0, 0, 22), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    if k == 1:
        pose = merge(pose, {"foot_r": {"r": -18}, "foot_l": {"r": -20}})
    if k in (2, 3):
        pose["rifle"] = {"sz": 1.12}
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return KI.ground_feet(RIG, pose, LEGS, toes={"r": -18, "l": -20} if k == 1 else None)


def _attack_b():
    arc = {"kind": "arc", "joint": "rifle", "inner": (FIST[0], FIST[1], FIST[2] + BODY_L * 0.6), "outer": TIP,
           "color": STEEL, "white": 0.35, "taper": 0.15, "lines": 3}
    ov = {
        4: [dict(arc, **{"from": 3, "t0": 0.0, "t1": 0.95})],
        5: [dict(arc, **{"from": 3, "t0": 0.35, "t1": 1.0})],
        6: [dict(arc, **{"from": 5, "t0": 0.2, "t1": 1.0, "lines": 2}), _spin(TIP)] + _sparks(63, a0=10.0),
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse, extra=M.attack_timing("club", holdStep=3))


# -- attack C: rising bore. Unique frames 0, 9, 10 are A's; 1 tuck, 2 crouch, 3 HOLD (bit low, angled
# up), 4-5 smear, 6 IMPACT (up on the toes, bit up and forward), 7 grind, 8 recoil.
#        tuck crouch HOLD smear lead IMP grind recoil
C_A = [-80, -120, -140, -110, -60, -30, -28, -44]
C_F = [-20, -60, -80, -40, -10, 10, 12, 10]
C_W = [60, -10, -20, 0, 20, 34, 36, 50]
C_T = [-4, 2, 8, -2, -10, -14, -12, -8]
C_X = [0.0, -1.0, -2.0, 2.0, 5.0, 8.0, 8.5, 5.0]
C_Z = [-1.0, -4.0, -6.0, -4.0, -1.0, 1.5, 1.0, -0.6]


def _c_pose(i):
    if i in (0, 9, 10):
        return _attack_pose(i)
    k = i - 1
    t = C_T[k]
    pose = merge(grip(C_A[k], C_F[k], C_W[k], lean=t), {
        "torso": {"r": t, "rz": [6, 14, 20, 10, -4, -10, -10, -4][k]},
        "head": {"r": -0.3 * t},
        "thigh_r": {"r": [10, 30, 44, 34, 20, 10, 10, 8][k]}, "shin_r": {"r": [-14, -50, -70, -50, -24, -6, -6, -6][k]},
        "thigh_l": {"r": [-8, -20, -30, -30, -28, -24, -22, -14][k]}, "shin_l": {"r": [-10, -30, -40, -24, -10, -4, -4, -4][k]},
        "sparks": {"show": k in (5, 6)},
        "vent": {"show": k in (5, 6), "s": 1.1},
    }, M.body_about((0, 0, 22), x=C_X[k], z=C_Z[k], q=[-0.02, -0.08, -0.12, 0.02, 0.06, 0.08, -0.04, 0.0][k]))
    if k in (5,):
        pose = merge(pose, {"foot_r": {"r": -14}, "foot_l": {"r": -16}})
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return KI.ground_feet(RIG, pose, LEGS, toes={"r": -14, "l": -16} if k == 5 else None)


def _attack_c():
    jab = {"kind": "streak", "joint": "rifle", "point": TIP, "color": STEEL, "width_lu": 7.0, "white": 0.35}
    ov = {
        4: [dict(jab, **{"from": 3, "t0": 0.0, "t1": 1.0})],
        5: [dict(jab, **{"from": 3, "t0": 0.2, "t1": 1.0, "width_lu": 6.0})],
        6: [dict(jab, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 5.0}), _spin(TIP)] + _sparks(67, a0=-20.0),
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], M.SMALL_MELEE_MS, impact=6, overlays=ov,
                  reuse=reuse, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light: a tin jolt back and down, the key jumps, the shako lifts
    def recoil(a):
        return {"hat": {"z": 2.5 * max(a, 0), "r": 8 * a}, "key": {"rx": 30 * a}}
    return K2.hit_v2(k, CARRY, extra=recoil)


# die D1 v2 "timber" (C10): the spring snaps (a burst from the vent), he locks rigid with the drill still at the
# port and topples forward stiff as a board, his arms never moving; the shako bounces off ahead and the key spins
# itself down (C7)
DIE_NAME = "d1.timber"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 21.0
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=4, start=(26.0, -18.0), v0=(100.0, 60.0), floor_z=-47.0,
                       r0=-60.0, spin_dps=-360.0, g=1700.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"vent": {"show": kk in (1, 2, 3), "s": 1.4}, "key": {"rx": [0, 40, 160, 320, 420, 470, 480, 480][kk]}}
        if HAT_FALL[kk] is not None:
            x, z, r = HAT_FALL[kk]
            out.update({"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "timber", CARRY, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       skip=("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l"))   # tin arms stay locked


def _die_clip():
    land = M.d1v2_land_x("timber", DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=7.5, seed=106, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): on guard, the drill levelled at the hip, ticking forward and back on its spring
def _ready(f):
    def extra(ctx):
        return merge(grip(-82.0 + 2 * ctx["rock"], -30.0 + 2 * ctx["lift"], 10.0, lean=-5.0),
                     {"key": {"rx": 60 * f}})
    guard = merge({"torso": {"r": -6}, "head": {"r": 4}, "thigh_r": {"r": 14}, "shin_r": {"r": -12},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -6}, "hips": {"z": -1.6}},
                  F.expr("grit"), {"brow": {"z": -0.8}})
    return M.ready_v1(f, guard, bob=1.2, rock=1.6, extra=extra)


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
