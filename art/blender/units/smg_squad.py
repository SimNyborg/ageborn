"""SMG Squad: Modern Age common ranged, Trio (CONTENT_PLAN 5.6). One trooper of the three; bullets, 170 lu, ~66 lu.

Look (A11, Modern palette): a young, wide-eyed trooper in a team-covered round helmet (khaki netting), a
team tunic with team sleeves and one cream chevron, khaki magazine pouches strapped across his chest and a
canteen, olive trousers and puttees. He carries a stubby submachine gun: a short wooden stock, a perforated
barrel shroud and a long straight magazine sticking out of the side. The squad plays three of this sheet,
each on its own phase, so the three read as a loose file.

"A viewer expects short hip bursts with casings flying, and a quick jog in a loose file."

Animation (ANIM_SPEC G1 jog at card 65 x 1.25 = 81.25 lu/s, appendix B guns):
  idle      moves.idle_v3 (item 57 C4): two breaths, the gun across his chest; checks the magazine, glances round
  walk      C8 march (G2, no flight), the gun at port across his chest, the helmet and pouches lagging
  attack    HIP BURST: he leans in with the gun low at the hip (the held extreme), a burst flash,
            the muzzle climbs, three brass casings spray out
  attack_b  KNEELING BURST: he drops to one knee with the stock at his shoulder and squints along it
            (the held extreme), fires, rides the kick and stays low
  hit       moves.hit_v2 light (C3): knocked back and down, the helmet lifts, eyes squeezed
  die       D1 v2 "kneel" (C10): down on his knees, the gun slipping from his hands to the ground (C7), and he
          folds forward over them; X eyes and tongue

Art round W3 (the detail standard): both bursts aimed up about 45 and 70 degrees at flyers (item 44) and damage
spots measured in posed frames (item 40).
"""
from ageborn_art import aimed as AIMED
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_modern as KM
from ageborn_art import kit_modern_wave as W
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_modern as R
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import modern_w3 as MW

SLUG = "smg_squad"
GAIT_NAME = "biped"
NAME = "SMG Squad"
HEIGHT_LU = 66
CANVAS = (300, 262)
FEET = (120, 232)
ANCHORS = {"head": (2, 65), "hitCenter": (0, 32), "muzzle": (40, 30)}
NO_RETIME = True

G0 = (4.0, -15.0, 25.0)
FORE = 9.0
LENGTH = 25.0
MUZ = (G0[0] + LENGTH + 0.8, G0[1], G0[2] + 1.6)
BRASS = "#C8B27A"
HOLE = "#1E1C1C"
TROUSERS = "#767B5A"     # kit_modern.legs_v3's olive trousers

# the detail standard (art round W3, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of an SMG trooper is the team-covered helmet, the tunic with the chest pouches and the stubby
# gun: a team-dark band round the helmet cover, the tunic's team-dark hem and cuffs with a side seam, lighter boots.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
# the head (Track FACES, item 55 T-R2): the Modern youth (a button nose, wide eyes with big pupils), wide-eyed: the
# submachine gun squad, a lean build
HEAD_TYPE = H.card("modern", "youth", hair=None, marks=(), mouth="open", tone="ebony")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, R.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = MW.kinds({R.SKIN: "skin", R.HAIR: "fur", R.KHAKI: "cloth", R.KHAKI_LT: "cloth", KM.NET: "cloth",
                           KM.FELT: "cloth", KM.CREAM: "cloth", TROUSERS: "cloth", R.OLIVE: "iron",
                           MW.BOOT: "leather", "#2B2A2E": "leather", R.LEATHER: "leather", R.WOOD: "wood",
                           R.GUNMETAL: "iron", R.STEEL: "iron", BRASS: "bronze", "team": "cloth"})


def _smg(rig, joint):
    gx, gy, gz = G0
    g = Geo().blob((gx - 7.0, gy, gz - 1.4), (6.0, 2.0, 3.0), p=2.8, rot=(0, 14, 0), taper=(1.0, 0.8))
    g.blob((gx + 0.6, gy, gz - 3.0), (1.6, 1.6, 3.0), p=2.4, rot=(0, -14, 0))       # pistol grip
    rig.part(joint, g, R.WOOD)
    g = Geo().capsule((gx - 1.0, gy, gz + 1.4), (gx + 12.0, gy, gz + 1.4), 2.2, 2.2)  # receiver
    rig.part(joint, g, R.GUNMETAL, finish="metal", outline=0.9)
    shroud = Geo().capsule((gx + 11.0, gy, gz + 1.6), (gx + LENGTH, gy, gz + 1.6), 1.8, 1.6)
    sface = F.Face(rig, joint, [shroud])
    rig.part(joint, shroud, R.GUNMETAL, finish="metal", outline=0.8)
    g = Geo()
    for i in range(4):                                                               # cooling holes
        c = sface.hit(gx + 13.5 + 3.0 * i, gz + 1.6)
        sface.decal(g, c, F.ellipse(0, 0, 0.7, 0.7, 8), 0.3)
    rig.part(joint, g, HOLE, outline=0, highlight=False)
    g = Geo().blob((gx + 7.0, gy - 2.6, gz - 1.0), (1.5, 1.2, 5.2), p=3.0, rot=(0, -6, 0))   # magazine
    rig.part(joint, g, R.GUNMETAL, finish="metal", outline=0.7)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    W.trooper(rig, head_spec=HEAD_TYPE, hat=None, brow_angry=False, mouth_w=5.2, chevrons=1, boot=MW.BOOT)
    MW.hat(rig, "round", band=4.2)        # W3: a wide team-dark band round the helmet cover (5.4 lu: it reads at 1x)
    MW.tunic_w3(rig, brace=None)          # W3: the tunic's team-dark hem, a side seam (the chest strap is his brace)
    MW.cuffs(rig)
    g = Geo().capsule((7.6, -10.0, 33.0), (6.0, -8.0, 21.0), 1.4)                     # chest strap
    rig.part("torso", g, R.KHAKI, outline=0.5)
    KM.pouches(rig, "torso", [(10.4, -4.4, 26.6), (10.2, -0.2, 26.6), (10.0, 4.0, 26.6)], size=(1.6, 1.6, 3.2))
    KM.canteen(rig, "torso", (-8.4, -9.6, 16.4), r=3.0)
    rig.joint("gun", "torso", G0)
    _smg(rig, "gun")
    rig.track("muzzle", "gun", MUZ)
    KI.loose(rig, "gun_loose", G0, lambda j: _smg(rig, j))
    R.muzzle_flash(rig, "gun", MUZ, size=1.5)
    rig.joint("casing", "root", (G0[0] + 6, G0[1] - 3, G0[2] + 6), hidden=True)
    g = Geo()
    for dx, dz in ((0.0, 0.0), (-3.0, 3.0), (-6.0, 0.8)):
        g.capsule((G0[0] + 5.0 + dx, G0[1] - 3.5, G0[2] + 6.0 + dz), (G0[0] + 7.4 + dx, G0[1] - 3.5, G0[2] + 7.2 + dz), 0.9)
    rig.part("casing", g, BRASS, finish="metal", outline=0.4)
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
    rig.mark_spot("crest", "hat", (1.0, -2.0, 67.2), 14.0, 7, "scrim")
    rig.mark_spot_at("motion", "head", -9.0, 42.0, 20.0, 10, "cape", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md), measured in posed frames: never on the face or skin."""
    rig.damage_spot_at("back", "torso", -10.0, 24.0, 8.0, "cloth", team=True)     # 77-80% (at (-7, 27): 35%)
    rig.damage_spot_at("helmet", "hat", -3.0, 64.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("skirt", "hips", 5.0, 12.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("hem", "hips", -8.0, 12.0, 7.0, "cloth", kind="strip", team=True)


def hold(gx, gz, deg, fore=FORE):
    return R.hold2("gun", G0, fore, gx, gz, deg)


# aimed bursts (queue item 44, ageborn_art/aimed.py): a turn of `turn` degrees up tips the gun up about the grip,
# which rises up the chest and draws back; he leans back into it and looks up along it; the far hand slides back
# along the gun as it climbs (the arm's reach); the casings leave the raised breech.
AIM_LEAN, AIM_RISE, AIM_DRAW, AIM_HEAD, AIM_FORE = 0.22, 0.11, 0.05, 0.26, 0.04
AIM_W = [0.0, 0.5, 0.9, 1.0, 1.0, 0.8, 0.4, 0.0]


def _aimed(gx, gz, deg, t, turn):
    """(grip x, grip z, torso-space gun angle, torso lean, far-hand distance) of a burst turned `turn` up."""
    up = max(0.0, turn)
    lean = AIM_LEAN * turn
    return gx - AIM_DRAW * up, gz + AIM_RISE * up, deg - t + turn - lean, t + lean, FORE - AIM_FORE * up


PORT = (5.0, 26.0, 30.0)
STANCE = merge(hold(*PORT), {"torso": {"r": -3.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths with the gun across his chest; he tips it to check the magazine on the
    # held top of the first (keys 1-2), and glances round on the second (keys 3-5)
    look = [0.0, 0.0, 0.0, 0.5, 1.0, 0.3][f]
    check = [0.0, 0.6, 1.0, 0.3, 0.0, 0.0][f]

    def extra(ctx):
        return merge(hold(PORT[0] + 1.0 * check, PORT[1] + 0.5 * ctx["lag"], PORT[2] - 22 * check + 2 * ctx["lag"]),
                     {"head": {"r": -8 * check, "rz": 26 * look}, "pupils": {"z": -0.8 * check, "y": 0.8 * look}})
    pose = M.idle_v3(f, {"torso": {"r": -3.0}}, extra=extra, face_blink=F.expr("blink"), blink=5)
    return KM.ground_feet(RIG, pose, LEGS)


SPEED = 81.25
LEGS = KM.legs_ik()
GAIT = M.march_gait(KM.jog_gait(LEGS, SPEED, cycle_ms=616))   # C8: stride and contacts kept
WALK_PORT = (5.0, 27.0, 44.0)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(hold(WALK_PORT[0], WALK_PORT[1] + 0.5 * lag, WALK_PORT[2] - 2.5 * lag), {"hat": {"r": -1.5 * lag}})
    return M.march_v1(RIG, f, {"torso": {"r": -2.0}}, GAIT, legs=LEGS, lean=-5.0, extra=extra, report=report)


# 8 unique frames in 520 ms; the burst on frame 3 at 250 ms (impactAt 0.4808)
ATTACK_MS = [40, 60, 150, 50, 50, 50, 60, 60]
ATTACK_IMPACT = 3
#        raise brace HOLD  FIRE  climb climb settle settle
A_GX = [5.0, 6.0, 6.5, 6.5, 5.5, 5.0, 5.0, 5.0]
A_GZ = [25.0, 23.0, 22.0, 22.0, 23.0, 23.5, 24.5, 25.5]
A_DEG = [12.0, 0.0, -2.0, -2.0, 10.0, 6.0, 14.0, 26.0]
A_T = [-5, -12, -16, -16, -10, -12, -8, -4]
A_X = [0.0, 0.5, 1.0, 1.0, -1.5, -0.5, 0.0, 0.0]
A_Q = [0.0, -0.03, -0.05, 0.04, -0.06, -0.02, 0.0, 0.0]


def _a_pose(f, turn=0.0):
    t0 = A_T[f]
    gx, gz, deg, t, fore = _aimed(A_GX[f], A_GZ[f], A_DEG[f], t0, turn)
    pose = merge(hold(gx, gz, deg, fore), {
        "torso": {"r": t}, "head": {"r": -0.4 * t0 + [0, -2, -4, -4, 4, 2, 0, 0][f] + AIM_HEAD * turn},
        "hat": {"r": [0, 0, 0, 0, 5, 2, 0, 0][f], "z": [0, 0, 0, 0, 0.8, 0.3, 0, 0][f]},
        "thigh_r": {"r": [4, 14, 18, 18, 14, 12, 8, 4][f]}, "shin_r": {"r": [0, -8, -12, -12, -10, -8, -4, 0][f]},
        "thigh_l": {"r": [-4, -14, -18, -18, -16, -14, -10, -4][f]},
        "flash": {"show": f == 3},
    }, M.body_about((0, 0, 22), x=A_X[f], q=A_Q[f]))
    if f in (4, 5):
        pose["casing"] = {"show": True, "x": [0, 0, 0, 0, -2, -6, 0, 0][f] + gx - A_GX[f],
                          "z": [0, 0, 0, 0, 3, 5, 0, 0][f] + gz - A_GZ[f], "r": [0, 0, 0, 0, 80, 200, 0, 0][f]}
    if f in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif f in (3, 4):
        pose = merge(pose, F.expr("squeeze", "yell"))
    return KM.ground_feet(RIG, pose, LEGS)


def _burst(point):
    return [{"kind": "burst", "joint": "gun", "point": point, "r0_lu": 6.0, "r1_lu": 11.0, "n": 5, "a0": -60.0,
             "arc": 120.0}]


def _attack_clip():
    return M.clip("attack", [_a_pose(f) for f in range(8)], ATTACK_MS, impact=ATTACK_IMPACT, overlays={3: _burst(MUZ)},
                  extra={"holdStep": 2})


#        drop  HOLD  FIRE  kick  kick  low       (B: kneeling burst; 0 and 7 = A's)
KB_DROP = [9.0, 14.0, 14.0, 13.5, 14.0, 12.0]
KB_GX = [6.0, 7.0, 7.0, 5.5, 6.0, 6.0]
KB_GZ = [31.0, 33.5, 33.5, 35.0, 34.0, 32.0]
KB_DEG = [6.0, 2.0, 2.0, 14.0, 8.0, 14.0]
KB_T = [-6, -8, -8, 0, -4, -4]
KB_Q = [-0.04, -0.06, 0.03, -0.08, -0.02, 0.0]


def _b_pose(i, turn=0.0):
    if i in (0, 7):
        return _a_pose(i)
    k = i - 1
    t0 = KB_T[k]
    gx, gz, deg, t, fore = _aimed(KB_GX[k], KB_GZ[k], KB_DEG[k], t0, turn)
    pose = merge(hold(gx, gz, deg, fore), {
        "torso": {"r": t}, "head": {"r": -0.3 * t0 + [-4, -6, -6, 6, 0, 0][k] + AIM_HEAD * turn,
                                     "x": 1.4 if k in (1, 2) else 0.0, "z": -1.2 if k in (1, 2) else 0.0},
        "hat": {"r": [0, 0, 0, 7, 2, 0][k]}, "flash": {"show": k == 2},
    }, M.body_about((0, 0, 22), x=[0.5, 1.0, 1.0, -2.0, -1.0, 0.0][k], q=KB_Q[k]))
    if k in (3, 4):
        pose["casing"] = {"show": True, "x": [0, 0, 0, -2, -6, 0][k] + gx - KB_GX[k],
                          "z": [0, 0, 0, 3 - KB_DROP[k], 5 - KB_DROP[k], 0][k] + gz - KB_GZ[k],
                          "r": [0, 0, 0, 80, 200, 0][k]}
    pose = KM.kneel(RIG, pose, LEGS, drop=KB_DROP[k], front=12.0)
    if k in (0, 1):
        pose = merge(pose, F.expr("squeeze"), {"brow": {"z": -1.0}})
    elif k in (2, 3):
        pose = merge(pose, F.expr("squeeze", "yell"))
    return pose


def _attack_b():
    ov = {3: _burst(MUZ) + [{"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 81,
                             "spread": 0.7, "dir": -1.0}]}
    return M.clip("attack_b", [_b_pose(i) for i in range(8)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse={0: ("attack", 0), 7: ("attack", 7)}, extra={"holdStep": 2})


def _hit(k):
    # item 57 C3 light: knocked back and down, the gun's muzzle jerks up
    def recoil(a):
        return hold(PORT[0], PORT[1], PORT[2] + 16 * max(a, 0))
    return K2.hit_v2(k, {"torso": {"r": -3.0}}, extra=recoil, arms=False)


# die D1 v2 "kneel" (C10): his legs go and he drops onto his knees, sways there with the gun slipping out of his
# hands (it clatters down in front of him, C7), then folds forward over his knees
DIE_NAME = "d1.kneel"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 27.0, 15.0
GUN_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(8.0, -8.0), v0=(40.0, 20.0), floor_z=-18.5,
                       r0=-20.0, spin_dps=-90.0, g=1600.0, bounce=0.15, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {}
        if GUN_FALL[kk] is not None:
            x, z, r = GUN_FALL[kk]
            out.update({"gun": {"hide": True}, "gun_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "kneel", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, kneel_lu=6.0)


def _die_clip():
    land = M.d1v2_land_x("kneel", DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=7.5, seed=116, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (both bursts; the extras sheet)
    aimed_a = AIMED.variants(RIG, attack, lambda u, t: _a_pose(u, turn=t), AIM_W, aims=("up45", "up70"))
    aimed_b = AIMED.variants(RIG, attack_b, lambda u, t: _b_pose(u, turn=t), AIM_W, aims=("up45", "up70"))
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    return M.check_variants(M.check_contract_v2(cl, attack_ms=520, attack_impact_at=0.4808))
