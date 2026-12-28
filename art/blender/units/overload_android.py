"""Overload Android: Future Age epic brawler, Frenzy (CONTENT_PLAN 5.7). Two energy fists, ~74 lu.

Look (A11, Future palette): a stocky combat robot: a bulky white armoured body on a charcoal frame, the
android head with a dark wrap visor (mint robot eyes that turn angry), a team crown stripe and a short
antenna, a big team chest plate with the hex, two chimney vents on the shoulders that glow mint, and
huge team boxing gauntlets with white knuckle plates and mint power rings at the wrists.

"A viewer expects a boxing robot: one-two punches, an uppercut, heavy stomping, vents puffing."

Animation (ANIM_SPEC G1 stomp jog at card 60 x 1.25 = 75 lu/s, appendix B mechs and golems):
  idle      moves.idle_v3 (item 57 C4): fists up in a guard, two servo breaths, a shoulder roll, the vents puff
  ready     item 57 C6: a boxer's crouch, bobbing and weaving
  walk      walk v3 heavy stomp jog, fists pumping, the vents puffing on the beat
  attack    ONE-TWO: a quick far-hand jab, then the near fist cocked back by the ear with the torso
            twisted away (the held extreme), a straight cross through the target (a thrust)
  attack_b  UPPERCUT: dips low with the fist down by the knee (the held extreme), drives it straight up
            (a rising hit)
  attack_c  HAMMER FISTS: both fists clasped high over the head (the held extreme), slammed down in
            front (an overhead hit), sparks and dust
  hit       moves.hit_v2 light (item 57 C3): knocked back and down, the guard knocked open, eyes > <
  die       D1 v2 kneel (item 57 C1, C10): a short circuit, down on its knees, it folds forward until the visor
            rests on the ground, X eyes
"""
from ageborn_art import face as FC
from ageborn_art import kit_future as KF
from ageborn_art import kit_future_wave as W
from ageborn_art import kit_industrial as KI
from ageborn_art import moves as M
from ageborn_art import biped_v2 as K2
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "overload_android"
GAIT_NAME = "biped"
NAME = "Overload Android"
HEIGHT_LU = 74
CANVAS = (320, 290)
FEET = (140, 250)
ANCHORS = {"head": (2, 72), "hitCenter": (0, 34)}
NO_RETIME = True

# the detail standard (art round W4): the white soldiers' lifts; the wave kit's plates in the troopers' off-white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_WHITE
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
SKIN_PALETTE = FW.KIT_TROOPER
MATERIAL_KINDS = FW.kinds_future()

ARM_K = 1.6          # long robot arms (rest scale about the shoulders), so the punches reach out
L1, L2 = F.UPPER * ARM_K, F.LOWER * ARM_K
FIST_R = (0.6, F.ARM_Y["r"], F.HAND_Z - 0.6)
FIST_L = (0.6, F.ARM_Y["l"], F.HAND_Z - 0.6)


def _fist(rig, s, at):
    x, y, z = at
    g = Geo().blob((x + 0.6, y, z - 0.4), (5.2, 4.8, 5.0), p=2.3)
    rig.part(f"hand_{s}", g, team=True)
    g = Geo().blob((x + 4.4, y - (1.0 if s == "r" else -1.0), z - 0.6), (1.8, 4.0, 3.6), p=2.6)
    rig.part(f"hand_{s}", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().lathe([(0, -0.55), (5.0, -0.5), (5.0, 0.5), (0, 0.55)], (x, y, z + 6.0), (x, y, z + 7.0), segs=16)
    rig.part(f"hand_{s}", g, glow=W.MINT, outline=1.0, outline_hex=F.SUIT)            # (W4: 0.8 lu thick)
    # (W4) a team-dark seam across the knuckles and round the cuff; the knuckle plate scuffed
    gf = FC.Face(rig, f"hand_{s}", [Geo().blob((x + 0.6, y, z - 0.4), (5.2, 4.8, 5.0), p=2.3)])
    yy = y - 4.6
    FW.folds(rig, f"hand_{s}", gf, [[FW.sc(gf, x + 2.6, z + 1.6, yy + 1.6), FW.sc(gf, x + 2.8, z - 0.4, yy + 0.9),
                                     FW.sc(gf, x + 2.6, z - 2.6, yy + 1.6)]], w=0.8, team=True)   # (inside the fist's
    # silhouette: a point past its top edge missed the surface and the seam ran off to the body's mid-plane)
    FW.band(rig, f"hand_{s}", (x + 0.6, y, z - 0.4), (5.2, 4.8, 5.0), 2.3, z + 2.6, z + 3.3, team=True)
    # the fingers: two team-dark grooves along the fist's side
    FW.folds(rig, f"hand_{s}", gf, [[FW.sc(gf, x - 1.6, zz, yy + 1.4), FW.sc(gf, x + 1.2, zz, yy + 0.8),
                                     FW.sc(gf, x + 3.4, zz, yy + 1.8)] for zz in (z + 0.4, z - 2.0)], w=0.7,
             team=True)


RIG = None


def build(rig):
    rig.visor_rest = "slant"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="android", team_greave=True, team_sleeve=True, pack=False, bulk=1.15, antenna=True,
              head=(1, 0, 40), strip=False)
    FW.strip(rig)
    _fist(rig, "r", FIST_R)
    _fist(rig, "l", FIST_L)
    rig.rest_scale["arm_r"] = ARM_K
    rig.rest_scale["arm_l"] = ARM_K
    # shoulder chimney vents that glow and puff
    g = Geo()
    for y in (-8.0, 7.0):
        g.capsule((-6.0, y, 40.0), (-7.0, y, 46.0), 2.2)
    rig.part("torso", g, F.GUNMETAL, outline=0.6)
    g = Geo()
    for y in (-8.0, 7.0):
        g.sphere((-7.0, y, 46.4), 1.6, cuts=2)
    rig.part("torso", g, glow=W.MINT, outline=0.6, outline_hex=F.SUIT)
    F.puff(rig, "torso", (-7.5, -8.0, 50.0), size=0.8, name="vent", spread=1.2)
    F.sparks(rig, "hand_r", FIST_R, name="spark_r", size=0.9, seed=9)
    rig.track("clubHead", "hand_r", FIST_R)
    # (W4) seams round the chimney vents' tops
    g = Geo()
    for y in (-8.0, 7.0):
        g.lathe([(0, -0.3), (2.45, -0.25), (2.45, 0.25), (0, 0.3)], (-6.8, y, 44.4), (-6.9, y, 45.4), segs=14)
    rig.part("torso", g, FW.GUN_SEAM, outline=0, highlight=False)
    FW.wave_trooper(rig, helmet_kind="android", bulk=1.15, team_greave=True, team_sleeve=True)
    # (W4) a seam round the head's dome; a team-dark ridge over each big shoulder pad
    FW.band(rig, "head", (2.0, 0, 50.5), (11.0, 10.4, 12.4), 2.3, 57.6, 58.3, fill=FW.LINE_ON_WHITE)
    for s in ("r", "l"):
        y = F.ARM_Y[s] - 0.3 * F.SIDE_Y[s]
        pf = FC.Face(rig, f"arm_{s}", [Geo().blob((0.5, y, 37.6), (6.8, 5.8, 5.4), p=2.6)])
        yy = y - 5.0                      # the camera's side of each pad (the far pad's far side sent a seam astray)
        FW.folds(rig, f"arm_{s}", pf, [[FW.sc(pf, -4.6, 40.0, yy), FW.sc(pf, 0.5, 41.4, yy + 0.4),
                                        FW.sc(pf, 5.4, 40.0, yy)]], w=0.75, team=True)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the white back plate of the cuirass, below the shoulder (the arm already carries the troop's own light
    stripe), the hardlight fin rising from the crown of the helmet and swept back, the hardlight ribbons from the
    back of the helmet"""
    rig.mark_spot_at("token", "head", -4, 48, 7.5, 4, "stripe")
    rig.mark_spot("crest", "head", (2.0, -2.0, 62.2), 14.0, 7, "fin")
    rig.mark_spot_at("motion", "head", -8.0, 48.0, 19.0, 10, "hardlight", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, mech: dents and scratches, sparks and steam; never on the visor): the
    team crown stripe, the near shoulder pad (in 3D: the long arms are rest-scaled), the white faulds, the near team
    greave (the guard fists hide the chest plate); sparks at the neck, steam from the near chimney."""
    rig.damage_spot("crown", "head", (0.0, -2.6, 62.6), 5.0, "metal", team=True, normal=(0, -0.4, 0.9))
    rig.damage_spot("pauldron", "arm_r", (0.5, -12.2 - 5.6, 38.6), 5.0, "metal", team=True, normal=(0, -1, 0.2))
    rig.damage_spot_at("faulds", "hips", -5.0, 16.0, 5.0, "metal")
    rig.damage_spot("greave", "shin_r", (1.9, -F.LEG_Y - 4.2, 8.6), 5.0, "metal", team=True, normal=(0, -1, 0))
    rig.damage_spot("neck", "torso", (2.0, -6.4, 40.6), 3.5, "spark", kind="emit", normal=(0.3, -0.9, 0.3))
    rig.damage_spot("vent", "torso", (-7.0, -8.0, 47.0), 4.0, "steam", kind="emit", normal=(0, 0, 1))


def guard(near=(10.0, 34.0), far=(13.0, 38.0)):
    a, f = F.ik2(F.SH, near, L1, L2)
    la, lf = F.ik2(F.SH, far, L1, L2)
    return merge(F.arm("r", a, f), F.arm("l", la, lf))


STANCE = merge(guard(), {"torso": {"r": -6.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): fists up in the guard, two uneven "breaths" of the servos, the gauntlets riding a
    # beat late; on the second it rolls its shoulders and the chimney vents puff (keys 4-5)
    roll = [0.0, 0.0, 0.0, 0.4, 1.0, 0.3][f]

    def extra(ctx):
        return merge(guard(near=(10.0, 34.0 + 0.8 * ctx["lag"] + 1.5 * roll), far=(13.0, 38.0 - 0.6 * ctx["lag"])),
                     {"head": {"r": 3 * roll}})
    # (push 21: a small chest swell; the full one lifted the antenna 6 lu and pushed the sheet past its +2%)
    pose = M.idle_v3(f, {"torso": {"r": -6.0}}, bob=0.9, chest=0.012, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f in (4, 5):
        pose["vent"] = {"show": True, "z": 1.5 * (f == 5)}
    return pose


def _ready(f):
    # item 57 C6: a boxer's crouch, the near fist cocked at the chin and the far one out at the foe's guard, bobbing
    # and weaving on its knees, the vents puffing on the rise
    def extra(ctx):
        # (push 21: a tight, high guard, the far fist at the chin rather than out at the foe: the reach made the loop
        # wide enough to push the sheet past its +2%)
        return guard(near=(8.0 + ctx["rock"], 33.0 + 1.5 * ctx["lift"]), far=(11.0 + 1.5 * ctx["rock"], 38.0 - ctx["lift"]))
    stance = merge({"torso": {"r": -9}, "head": {"r": 8}, "thigh_r": {"r": 18}, "shin_r": {"r": -22},
                    "thigh_l": {"r": -12}, "shin_l": {"r": -12}, "hips": {"z": -2.5}}, KF.glyph("g_angry"))
    pose = M.ready_v1(f, stance, bob=1.6, rock=1.4, extra=extra)
    if f == 2:
        pose["vent"] = {"show": True, "z": 1.0}
    return pose


SPEED = 75.0
LEGS = KF.legs_ik()
GAIT = KF.jog_gait(LEGS, SPEED, cycle_ms=640)


def _walk(f, report=None):
    def extra(ctx):
        p = {"antenna": {"r": 0.0}}
        if f in (1, 5):
            p["vent"] = {"show": True}
        return p
    return M.walk_v3(RIG, f, {"torso": {"r": -4.0}}, GAIT, legs=LEGS, lean=-6.0, twist=8.0, nod=3.0, sway=3.0,
                     arms={"r": KF.ArmChain("r"), "l": KF.ArmChain("l")}, arm=32.0, elbow=(80.0, 110.0),
                     extra=extra, report=report)


def _pose(hand, far, t, rz, x, z, q, k):
    a, f = F.ik2(F.SH, hand, L1, L2)
    la, lf = F.ik2(F.SH, far, L1, L2)
    pose = merge(F.arm("r", a, f), F.arm("l", la, lf), {"torso": {"r": t, "rz": rz}, "head": {"r": -0.5 * t, "rz": -0.4 * rz}},
                 M.body_about((0, 0, 22), x=x, z=z, q=q))
    pose = KI.ground_feet(RIG, pose, LEGS)
    if k in (4, 5):
        pose["hand_r"] = dict(pose.get("hand_r", {}), s=1.12)
    if k in (6, 7):
        pose["spark_r"] = {"show": k == 6}
        pose["vent"] = {"show": True}
    g = "g_angry" if k in (1, 2, 3, 6, 7) else ("g_squint" if k in (4, 5) else "eyes")
    return merge(pose, KF.glyph(g))


#        read     jab      cock     HOLD     smear    smear    IMP      over     recoil   settle  (A: one-two)
A_H = [(12, 32), (6, 34), (-6, 40), (-9, 41), (8, 39), (20, 38), (28, 37), (27, 37), (18, 35), (12, 32)]
A_F = [(14, 36), (28, 39), (16, 39), (12, 40), (10, 39), (9, 38), (9, 38), (10, 38), (12, 38), (13, 38)]
A_T = [-6, -8, -2, 0, -8, -14, -18, -16, -10, -6]
A_RZ = [0, -6, 14, 20, 8, 2, 0, 0, 0, 0]
A_X = [0.0, 1.0, -1.5, -2.0, 1.0, 3.0, 4.0, 4.0, 2.0, 1.0]
A_Z = [0.0, -0.5, -1.0, -1.5, -1.5, -2.5, -3.0, -3.0, -1.5, 0.0]
A_Q = [0.0, 0.0, -0.03, -0.05, 0.03, 0.05, -0.08, -0.04, -0.02, 0.0]


def _a_pose(f):
    return _pose(A_H[f], A_F[f], A_T[f], A_RZ[f], A_X[f], A_Z[f], A_Q[f], f)


#        read     dip      drop     HOLD     smear    smear    IMP      over     recoil   settle  (B: uppercut)
B_H = [(10, 34), (6, 22), (4, 16), (3, 13), (9, 26), (14, 42), (16, 54), (15, 55), (12, 44), (10, 34)]
B_T = [-6, -16, -22, -24, -14, 0, 8, 8, 0, -6]
B_RZ = [0, 8, 12, 14, 6, 2, 0, 0, 0, 0]
B_X = [0.0, 0.0, -1.0, -1.5, 2.0, 5.0, 7.0, 7.0, 4.0, 1.0]
B_Z = [0.0, -4.0, -6.5, -7.5, -5.0, -1.0, 1.5, 1.5, 0.0, 0.0]
B_Q = [0.0, -0.05, -0.08, -0.09, 0.03, 0.06, 0.08, 0.03, -0.02, 0.0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_H[f], (13.0, 40.0), B_T[f], B_RZ[f], B_X[f], B_Z[f], B_Q[f], f)


#        read     lift     raise    HOLD     smear    smear    IMP      over     recoil   settle  (C: hammer fists)
C_H = [(10, 34), (6, 48), (2, 56), (0, 58), (10, 54), (18, 42), (22, 26), (22, 25), (15, 30), (10, 34)]
C_T = [-6, 2, 8, 10, 0, -14, -24, -22, -12, -6]
C_X = [0.0, -0.5, -1.5, -2.0, 1.0, 4.0, 7.0, 7.0, 3.0, 1.0]
C_Z = [0.0, 1.0, 2.0, 2.4, 0.5, -2.0, -4.5, -4.0, -1.5, 0.0]
C_Q = [0.0, 0.03, 0.05, 0.07, 0.02, -0.05, -0.12, -0.05, -0.02, 0.0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    h = C_H[f]
    return _pose(h, (h[0] + 1.0, h[1] + 1.0), C_T[f], 0.0, C_X[f], C_Z[f], C_Q[f], f)


CROSS = {"kind": "streak", "joint": "hand_r", "point": FIST_R, "color": W.MINT, "width_lu": 9.0, "white": 0.4}
ARC = {"kind": "arc", "joint": "hand_r", "inner": (FIST_R[0], FIST_R[1], FIST_R[2] + 5.0), "outer": FIST_R,
       "color": W.MINT, "taper": 0.3, "white": 0.4, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}


def _hit(k):
    # item 57 C3 light: knocked back and down, the guard knocked open, the antenna whipping
    def recoil(a):
        up = max(a, 0)
        return merge(guard(near=(10.0 - 3 * up, 34.0 + 3 * up), far=(13.0 - 4 * up, 38.0 + 2 * up)),
                     {"antenna": {"r": -18 * a}})
    return K2.hit_v2(k, {"torso": {"r": -6.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die (C1, C10): D1 v2 "kneel", the age's only power-down. A short circuit: sparks jump at the wrist rings, the knees
# buckle and it drops onto them (held, the vents sputtering), sways back once, then folds forward over its knees
# until the gauntlets and the visor rest on the ground, and stays there
DIE_NAME = "d1.kneel"
DIE_CZ, DIE_LIE = 30.0, 12.0
DIE_DZ = [-0.4, 5.0, 8.1, 7.8, 10.2, 7.6, 9.5, 10.3]      # settles each pose on the ground (measured)
ANT_FOLD = [0.0, 0.0, 0.0, 0.0, 0.0, 70.0, 60.0, 70.0]   # the antenna bends over on the ground (pointing ahead it
# made the lying frames 2% wider than the sheet's budget)


def _die(k):
    def extra(kk, ctx):
        return {"body": {"z": DIE_DZ[kk]}, "vent": {"show": 1 <= kk <= 5, "z": 1.5 * kk},
                "spark_r": {"show": kk in (0, 4), "s": 0.7}, "antenna": {"r": -5 * ctx["flail"] + ANT_FOLD[kk]}}
    return K2.die_d1v2(k, "kneel", {"torso": {"r": -6.0}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       face=KF.death_face)


def _die_clip():
    land = M.d1v2_land_x("kneel", DIE_CZ, HEIGHT_LU)
    c = M.DIE_SEQS[DIE_NAME][M.table("die", DIE_NAME)["contact"]]
    ov = {c: [M.ground_dust(land, size_lu=9.0, seed=76, puffs=3, spread=1.3, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    rr = {0: ("attack", 0), 9: ("attack", 9)}
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        FW.melee_clip("attack", _a_pose, CROSS, W.impact_fx("hand_r", FIST_R, 191, a0=-60.0, ground_x=20.0)),
        FW.melee_clip("attack_b", _b_pose, ARC, W.impact_fx("hand_r", FIST_R, 192, a0=-110.0, ground_x=18.0), rr),
        FW.melee_clip("attack_c", _c_pose, ARC, W.impact_fx("hand_r", FIST_R, 193, a0=-150.0, ground_x=22.0), rr),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=680, attack_impact_at=0.4265))
