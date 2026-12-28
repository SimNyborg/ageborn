"""Sticky Bomber: Modern Age rare melee Anti-heavy (CONTENT_PLAN 5.6). Sticky charge, ×3 armored and mech, ~68 lu.

Look (A11, Modern palette): a wiry, wide-eyed sapper in a Brodie helmet (team band, netting) pushed back on
his head, a team tunic with team sleeves and cream chevrons, a big khaki satchel of spare charges on his far
hip, olive trousers and puttees, muddy boots. In his near hand: a sticky charge, a round bomb in a cream
tacky coat on a short wooden handle.

"A viewer expects him to run up, slap the sticky charge onto the tank hull and hop back covering his ears."

Animation (ANIM_SPEC G1 jog at card 70 x 1.25 = 87.5 lu/s, appendix B: overhand, underhand, overhead):
  idle      moves.idle_v3 (item 57 C4): bouncing on his toes, he peeks at the charge and taps it warily
  walk      walk v3 crouched jog, the charge held up by his ear, the satchel bouncing a frame late
  attack    OVERHAND SLAP: he winds the charge back over his shoulder (the held extreme), slaps it onto the
            hull at chest height (thunk, a small pop), then hops back with both hands over his ears
  attack_b  LOW SCOOP: he crouches with the charge low behind his hip (the held extreme), scoops it up onto
            the hull's belly (a rising slap) and hops back
  attack_c  OVERHEAD SLAM: both hands raise the charge high over his helmet (the held extreme), slam it
            straight down onto the hull top and duck
  hit       biped_v2 light (C3): knocked back, the charge held away, the helmet lifts
  die       deaths_v3 d1.blast (C1, C10): the charge goes off in his fist; popped up, seat, onto his back
  ready     moves.ready_v1 (C6): crouched, the charge drawn back at the shoulder

Art round W3 (the detail standard): damage spots measured in posed frames (item 40). A melee unit: no aimed clips.
"""
from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_modern as KM
from ageborn_art import kit_modern_wave as W
from ageborn_art import moves as M
from ageborn_art import rigs_modern as R
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import modern_w3 as MW

SLUG = "sticky_bomber"
GAIT_NAME = "biped"
NAME = "Sticky Bomber"
HEIGHT_LU = 68
CANVAS = (300, 292)
FEET = (130, 256)
ANCHORS = {"head": (2, 67), "hitCenter": (0, 32)}
NO_RETIME = True

HR = (0.4, R.ARM_Y["r"] - 0.6, R.HAND_Z - 0.4)
HANDLE = 9.0
BOMB = (HR[0], HR[1], HR[2] + HANDLE + 4.2)
TACKY = "#E6DDC2"
TACKY_DK = "#C9BE9C"
TROUSERS = "#767B5A"     # kit_modern.legs_v3's olive trousers
HAT_C = (0.0, 0.0, 61.0)  # the Brodie pushed back on his head

# the detail standard (art round W3, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of a Sticky Bomber is the Brodie pushed back, the tunic with the satchel strap across it, the
# satchel and the cream charge: worn chips on the Brodie, the tunic's team-dark hem, pocket flap and cuffs with a
# side seam (the satchel strap is his webbing), a buckle on the strap and a strap on the satchel flap, lighter
# boots.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
# the head (Track FACES, item 55 T-R2): the Modern lean type with a pointed nose, wide manic eyes with tiny pupils and
# a nervous grin: the sticky bomber, a lean build
HEAD_TYPE = H.card("modern", "lean", hair=None, nose="pointed", eyes="wide", lid=0.0, low_lid=0.0, pupil_k=0.65,
                   mouth="grin", brow="worried", tone="fair")
BUILD = "standard"   # (lean moved the torso's team surface off the damage spot at (4, 22): a strap took it)
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, R.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = MW.kinds({R.SKIN: "skin", R.HAIR: "fur", R.KHAKI: "cloth", R.KHAKI_LT: "cloth", KM.NET: "cloth",
                           KM.CREAM: "cloth", TROUSERS: "cloth", TACKY: "ceramic", TACKY_DK: "ceramic",
                           R.OLIVE: "iron", MW.CHIP: "iron", MW.BOOT: "leather", "#2B2A2E": "leather",
                           R.LEATHER: "leather", KM.MUD: "stone", R.WOOD: "wood", R.GUNMETAL: "iron",
                           R.STEEL: "iron", KM.BRASS: "bronze", "team": "cloth"})


def _charge(rig, joint, at=HR):
    x, y, z = at
    g = Geo().capsule((x, y, z - 3.0), (x, y, z + HANDLE), 1.3)
    rig.part(joint, g, R.WOOD, outline=0.5)
    g = Geo().blob((x, y, z + HANDLE + 4.2), (4.6, 4.4, 4.8), p=2.1)
    rig.part(joint, g, TACKY, finish="gloss")
    g = Geo()
    for dx, dz in ((-2.2, 1.4), (1.8, 2.6), (0.4, -1.6)):
        g.blob((x + dx, y - 3.4, z + HANDLE + 4.2 + dz), (1.0, 0.8, 1.2), p=2.2)
    rig.part(joint, g, TACKY_DK, outline=0, highlight=False)
    g = Geo().lathe([(1.6, -0.6), (1.8, 0), (1.6, 0.6)], (x, y, z + HANDLE - 0.4), (x, y, z + HANDLE + 0.6), segs=12)
    rig.part(joint, g, R.GUNMETAL, finish="metal", outline=0.3)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    W.trooper(rig, head_spec=HEAD_TYPE, hat=None, brow_angry=False, mouth_w=5.4, mud=True, boot=MW.BOOT)
    MW.hat(rig, "brodie", c=HAT_C)                  # W3: worn chips on the Brodie
    MW.tunic_w3(rig, brace=None, pocket=KM.BRASS)   # W3: the tunic's team-dark hem and pocket flap, a side seam
    MW.cuffs(rig)
    g = Geo().blob((0.0, 11.6, 16.0), (6.4, 3.0, 5.6), p=3.0)          # satchel on the far hip
    rig.part("torso", g, R.KHAKI, outline=0.6)
    g = Geo().blob((0.6, 11.8, 20.6), (6.6, 3.2, 1.8), p=3.0)
    rig.part("torso", g, R.KHAKI_LT, outline=0.4)
    g = Geo().capsule((5.0, 9.0, 21.0), (4.0, -9.0, 36.0), 1.3)       # satchel strap across the chest
    rig.part("torso", g, R.KHAKI, outline=0.5)
    g = Geo().blob((4.3, -10.2, 31.6), (1.5, 1.0, 1.8), p=3.0)       # W3: a steel buckle on the strap
    rig.part("torso", g, R.STEEL, finish="metal", outline=0.4)
    rig.joint("charge", "hand_r", HR)
    _charge(rig, "charge")
    rig.joint("pop", "root", (22.0, -10.0, 30.0), hidden=True)          # the pop flash on the hull
    g = Geo().star((22.0, -12.0, 30.0), 7.0, 2.6, 1.2, points=7)
    rig.part("pop", g, glow=R.FIRE, outline=0)
    KI.loose(rig, "charge_loose", HR, lambda j: _charge(rig, j))
    rig.track("bladeTip", "charge", BOMB)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.7, 48.37), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Modern vocabulary): the unit patch on
    the near upper sleeve, the helmet scrim with its sprigs on the crown of the helmet, the camouflage cape from the
    back of the collar"""
    rig.mark_spot_at("token", "arm_r", 0.0, 35.0, 8.0, 4, "patch", team=True)
    rig.mark_spot("crest", "hat", (1.0, -2.0, 70.2), 14.0, 7, "scrim")
    rig.mark_spot_at("motion", "head", -9.0, 42.0, 20.0, 10, "cape", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md), measured in posed frames: never on the face or skin."""
    rig.damage_spot_at("back", "torso", 4.0, 22.0, 8.0, "cloth", team=True)       # 94-100% (at (-7, 27): 58%)
    rig.damage_spot_at("skirt", "hips", 5.0, 12.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("helmet", "hat", -3.0, 68.0, 6.0, "metal", fill=R.OLIVE)
    rig.damage_spot_at("hem", "hips", -8.0, 12.0, 7.0, "cloth", kind="strip", team=True)


def arm_r(a, f, w):
    return R.arm("r", a, f, w, w_rest=90.0)


def ears(t=0.0):
    """Both hands clapped over his ears (the hop back)."""
    a, f = R.ik2(R.SH, (4.0, 46.0))
    return merge(R.arm("r", a - t, f - t, 90.0 - t, w_rest=90.0), R.arm("l", a - t, f - t))


STANCE = merge(arm_r(-30, 50, 80), R.arm("l", -80, -20), {"torso": {"r": -4.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): bouncing on his toes on the breath; on the second breath he peeks at the charge in
    # his fist (keys 3-4) and gives the sticky side a wary tap with a fingertip, as if it might bite (key 4)
    bounce = [0.0, 0.7, 0.2, 0.0, 0.5, 0.2][f]
    peek = [0.0, 0.0, 0.3, 1.0, 0.8, 0.0][f]

    def extra(ctx):
        return merge(R.arm("l", -80 + 50 * peek, -20 + 70 * peek),
                     {"hips": {"z": 0.8 * bounce}, "head": {"r": -8 * peek, "rz": 10 * peek},
                      "pupils": {"z": 0.6 * peek, "x": 0.4 * peek}, "arm_r": {"r": 3 * ctx["lag"] + 6 * peek}})
    base = {j: v for j, v in STANCE.items() if j not in ("arm_l", "fore_l", "hand_l")}
    pose = M.idle_v3(f, base, extra=extra, face_blink=F.expr("blink"), blink=1)
    return KM.ground_feet(RIG, pose, LEGS)


SPEED = 87.5
LEGS = KM.legs_ik()
GAIT = KM.jog_gait(LEGS, SPEED, cycle_ms=600)
CARRY = merge(arm_r(10, 110, 100), {"torso": {"r": -6.0}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"arm_r": {"r": 4 * lag}, "hand_r": {"r": 8 * lag}, "hat": {"r": -1.5 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-13.0, twist=6.0, nod=3.0,
                     arms={"l": KI.ArmChain("l")}, arm=34.0, extra=extra, report=report)


# moves.SMALL_MELEE_MS (impact on step 6 at 290 of 680 ms): 10 unique poses + the read again
#        read  wind  cock  HOLD  smear smear IMP   hop   ears  settle      (A: overhand slap)
A_A = [-30, 60, 100, 115, 60, 10, -5, None, None, -30]
A_F = [50, 120, 150, 160, 70, 10, -5, None, None, 50]
A_W = [80, 140, 170, 180, 70, 0, -10, None, None, 80]
A_T = [-4, 4, 10, 12, -2, -14, -20, 2, 4, -4]
A_X = [0.0, -1.0, -2.0, -3.0, 2.0, 6.0, 9.0, 1.0, -2.0, 0.0]
A_Z = [0.0, -1.0, -1.5, -2.0, -1.5, -3.0, -4.0, 3.0, 0.5, 0.0]
A_Q = [0.0, -0.03, -0.05, -0.07, 0.05, 0.06, -0.10, 0.05, -0.02, 0.0]


def _pose(a, fo, w, t, x, z, q, k, hold_ks, smear_ks, impact_k=6, plant=True):
    if a is None:
        pose = merge(ears(t), {"torso": {"r": t}, "head": {"r": -0.5 * t}})
    else:
        pose = merge(arm_r(a - t, fo - t, w - t), R.arm("l", -70 - 0.5 * t, -10 - 0.5 * t),
                     {"torso": {"r": t}, "head": {"r": -0.5 * t}})
    pose = merge(pose, {"pop": {"show": k == impact_k}, "charge": {"hide": k in (impact_k + 1, impact_k + 2)}},
                 M.body_about((0, 0, 22), x=x, z=z, q=q))
    if plant:
        pose = KM.ground_feet(RIG, pose, LEGS)
    if k in smear_ks:
        pose["hand_r"]["sz"] = 1.12
    if k in hold_ks:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in smear_ks or k == impact_k:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif k in (impact_k + 1, impact_k + 2):
        pose = merge(pose, F.expr("squeeze", "o"))
    return pose


def _a_pose(f):
    return _pose(A_A[f], A_F[f], A_W[f], A_T[f], A_X[f], A_Z[f], A_Q[f], f, (1, 2, 3), (4, 5))


#        read  drop  back  HOLD  smear smear IMP   hop   ears  settle      (B: low scoop)
B_A = [-30, -110, -140, -150, -100, -40, -10, None, None, -30]
B_F = [50, -120, -160, -168, -80, -10, 20, None, None, 50]
B_W = [80, -150, -175, -180, -90, 0, 40, None, None, 80]
B_T = [-4, -12, -16, -18, -14, -10, -8, 2, 4, -4]
B_X = [0.0, -0.5, -1.5, -2.0, 2.0, 6.0, 9.0, 1.0, -2.0, 0.0]
B_Z = [0.0, -4.0, -6.0, -7.0, -6.0, -5.0, -4.0, 3.0, 0.5, 0.0]
B_Q = [0.0, -0.06, -0.08, -0.10, 0.05, 0.06, -0.08, 0.05, -0.02, 0.0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_A[f], B_F[f], B_W[f], B_T[f], B_X[f], B_Z[f], B_Q[f], f, (1, 2, 3), (4, 5))


#        read  lift  raise HOLD  smear smear IMP   over  duck  settle      (C: overhead two-handed slam)
C_A = [-30, 50, 70, 78, 40, -10, -40, -45, -40, -30]
C_F = [50, 80, 90, 94, 50, -10, -50, -55, -30, 50]
C_W = [80, 90, 92, 95, 50, -20, -70, -80, -40, 80]
C_T = [-4, 8, 14, 16, 2, -14, -26, -26, -16, -4]
C_X = [0.0, -1.0, -2.0, -2.5, 1.0, 5.0, 8.0, 8.0, 3.0, 0.0]
C_Z = [0.0, 1.0, 1.5, 1.5, 0.0, -3.0, -6.0, -6.5, -4.0, 0.0]
C_Q = [0.0, 0.03, 0.05, 0.06, 0.02, 0.06, -0.12, -0.06, -0.02, 0.0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    pose = _pose(C_A[f], C_F[f], C_W[f], C_T[f], C_X[f], C_Z[f], C_Q[f], f, (1, 2, 3), (4, 5))
    if 1 <= f <= 6:   # the far hand joins on the handle
        t = C_T[f]
        hx, hz = KM.hand_at(C_A[f] - t, C_F[f] - t)
        a, fo = R.ik2(R.SH, (hx - 1.0, hz - 1.5))
        pose = merge(pose, R.arm("l", a, fo))
    return pose


SLAP = {"kind": "arc", "joint": "charge", "inner": (HR[0], HR[1], HR[2] + 3.0), "outer": BOMB, "color": TACKY,
        "taper": 0.2, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}


def _fx(seed, a0=-80.0):
    return [{"kind": "burst", "joint": "charge", "point": BOMB, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6, "a0": a0,
             "arc": 150.0, "color": "#FFF1C8"},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": seed, "spread": 0.9}]


def _clip(name, fn, seed, a0, reuse=None):
    ov = {4: [dict(SLAP, **{"from": 3})], 5: [dict(SLAP, **{"from": 4})],
          6: [dict(SLAP, **{"from": 5, "t1": 1.0, "lines": 2})] + _fx(seed, a0),
          7: [{"kind": "rings", "joint": "head", "point": (2.0, 0.0, 50.0), "radii_lu": (14.0, 18.0), "a0": -40.0,
               "a1": 220.0, "color": "#FFF4D6"}]}
    return M.clip(name, [fn(f) for f in range(10)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT, smear=4,
                  overlays=ov, sequence=list(range(10)) + [0], reuse=reuse, extra={"holdStep": 3})


# detonate (signature drop 3, A18.17.18 "Fuse", ART-3): the view plays it when his charge sticks and again when it
# blows (both sim events, so the clip has no sim timing of its own; like `hop_back` it is the view's). He does what the
# card says he does: both hands clap over his ears at once, he ducks and flinches, then peeks up with a grin and
# draws the next charge from the satchel. Frame 0 is already the clap: the event gives no warning.
#            clap  duck  FLINCH hold  peek  settle
DET_MS = [70, 90, 150, 140, 130, 110]
DET_T = [10.0, 20.0, 24.0, 22.0, -6.0, -4.0]        # the lean forward over the hands
DET_Z = [-3.0, -8.0, -10.0, -9.0, -2.5, 0.0]       # the duck
DET_X = [-1.5, -4.0, -5.0, -4.6, -1.0, 0.0]


def _detonate(k):
    if k < 5:
        pose = merge(ears(DET_T[k] * 0.5), {"torso": {"r": DET_T[k]}, "head": {"r": [-2.0, -6.0, -8.0, -7.0, 10.0][k]}})
    else:
        pose = merge(STANCE, {})
    pose = merge(pose, {"charge": {"hide": k < 5}}, M.body_about((0, 0, 22), x=DET_X[k], z=DET_Z[k],
                                                                  q=[-0.04, -0.07, 0.06, -0.03, 0.03, 0.0][k]))
    pose = KM.ground_feet(RIG, pose, LEGS)
    if k in (0, 1):
        pose = merge(pose, F.expr("squeeze", "grit"))
    elif k in (2, 3):
        pose = merge(pose, F.expr("squeeze", "o"), {"brow": {"z": -1.0}})
    elif k == 4:
        pose = merge(pose, {"pupils": {"z": 0.6, "x": 0.4}})   # the wide-eyed peek, his own mouth
    return pose


def _detonate_clip():
    ov = {2: [{"kind": "rings", "joint": "head", "point": (2.0, 0.0, 50.0), "radii_lu": (14.0, 18.0), "a0": -40.0,
               "a1": 220.0, "color": "#FFF4D6"}]}
    return M.clip("detonate", [_detonate(k) for k in range(len(DET_MS))], DET_MS, overlays=ov)


def _hit(k):
    # item 57 C3 light: knocked back, the charge held up and away from him, the helmet lifts
    def recoil(a):
        return {"hat": {"z": 2.5 * max(a, 0), "r": 10 * a}, "hand_r": {"r": 10 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die (C1, C10; deaths_v3 "d1.blast"): the sticky charge goes off in his fist before he can plant it. A flash, he is
# popped up off his feet splayed, the helmet jolted over his eyes, lands on his seat, bounces and keels over onto his
# back. (The game's own blast fx plays at the target; this is the bomber's own end.)
DIE_NAME = "d1.blast"
DIE_CZ, DIE_LIE = 26.0, 11.0


def _die(k):
    def extra(kk, ctx):
        return {"charge": {"hide": kk >= 1}, "hat": {"r": 12 * ctx["flail"], "z": -1.5 if kk >= 1 else 0.0}}
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, seat_z=14.0)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {0: [{"kind": "burst", "joint": "hand_r", "point": HR, "r0_lu": 6.0, "r1_lu": 16.0, "n": 9, "a0": 0.0,
               "arc": 360.0, "color": "#F2C27A"}],
          4: [M.ground_dust(land, size_lu=8.5, seed=173, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): crouched to dart in, the charge drawn back at the shoulder, the far hand out ahead to aim the slap
def _ready(f):
    def extra(ctx):
        return merge(arm_r(50 + 6 * ctx["rock"], 110 + 6 * ctx["lift"], 130), R.arm("l", -40, -10))
    guard = merge({"torso": {"r": -10}, "head": {"r": 8}, "thigh_r": {"r": 16}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -12}, "shin_l": {"r": -8}, "hips": {"z": -2.0}}, F.expr("grit"))
    return KM.ground_feet(RIG, M.ready_v1(f, guard, bob=1.6, rock=1.4, extra=extra), LEGS)


def clips():
    rr = {0: ("attack", 0), 9: ("attack", 9)}
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _clip("attack", _a_pose, 101, -60.0),
        _clip("attack_b", _b_pose, 102, -20.0, rr),
        _clip("attack_c", _c_pose, 103, -110.0, rr),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
        _detonate_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
