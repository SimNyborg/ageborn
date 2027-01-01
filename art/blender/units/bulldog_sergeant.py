"""Bulldog Sergeant: Modern Age rare infantry, Frenzy (CONTENT_PLAN 5.6). Bare fists, ~68 lu.

Look (A11, Modern palette): a barrel-chested, jowly sergeant with a bulldog underbite and a bristling
moustache, a stiff peaked cap with a team band, a team tunic stretched over his chest (three cream chevrons
on the near sleeve), sleeves rolled up over hairy forearms, khaki webbing, olive trousers and puttees. He
fights with his bare fists.

"A viewer expects a boxer: jabs, hooks and uppercuts, and a barrel-chested swagger."

Animation (ANIM_SPEC G1 swagger jog at card 75 x 1.25 = 93.75 lu/s, appendix B brawler):
  idle      moves.idle_v3 (item 57 C4): a boxer's guard, he rolls his shoulders, then flicks his nose
  walk      walk v3 swagger jog: chest out, fists pumping, the cap tipped
  attack    RIGHT HOOK: he winds the near fist back by his ear, the torso twisted away (the held extreme),
            then hooks it round flat through the enemy's jaw (a horizontal hit)
  attack_b  UPPERCUT: he dips low with the fist down by his knee (the held extreme) and drives it straight
            up under the chin (a rising hit)
  attack_c  STRAIGHT JAB: he tucks his chin behind the far fist and pulls the near fist back to his chest
            (the held extreme), then snaps a straight jab with a lunge (a thrust)
  hit       biped_v2 light (C3): the head snaps back, the guard knocked open
  die       deaths_v3 d1.fell (C1, C10): the knockout: stiff, over backward like a plank, slaps down
  ready     moves.ready_v1 (C6): chin tucked, guard high, rocking on the balls of his feet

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
from units import stone_w1 as W1

SLUG = "bulldog_sergeant"
GAIT_NAME = "biped"
NAME = "Bulldog Sergeant"
HEIGHT_LU = 68
CANVAS = (300, 272)
FEET = (130, 244)
ANCHORS = {"head": (2, 67), "hitCenter": (0, 32)}
NO_RETIME = True

FIST = (0.6, R.ARM_Y["r"], R.HAND_Z - 0.4)
CHEST = ((2.0, 0, 29.0), (12.6, 11.0, 10.4))      # the barrel chest over the tunic (p 2.3)
TROUSERS = "#767B5A"     # kit_modern.legs_v3's olive trousers
STUBBLE = "#C9A88E"
PEAK = "#2A2A2E"

# the detail standard (art round W3, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of a Bulldog Sergeant is the barrel chest, the peaked cap, the jowls and the big fists: the
# chest in two tones (team-dark flaps with brass buttons on the breast pockets) under a leather cross-belt (the
# sergeant's Sam Browne, 3 lu), the tunic's team-dark hem and a side seam, the rolled sleeves' lower folds
# team-dark, lighter boots.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.0     # (the soldiers' 0.7 left his matte cap and cloth near the 0.06 highlight floor in look-dev)
LOOK_SHADE = MW.SHADE_SOLDIER
# the head (Track FACES, item 55 T-R2): the Modern bruiser with a jowly jutting underbite under his own bristling
# moustache, beady eyes under an angry brow, scowling: the sergeant, a stocky build
HEAD_TYPE = H.card("modern", "bruiser", hair=None, beard=None, jaw="jut", chin_k=1.2, moustache=None, brow="angry",
                   brow_w=1.4, mouth="frown", tone="rosy")
BUILD = "stocky"   # (heavy overshoots the +2% pixel budget: the Friar measured 1.060)
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, R.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = MW.kinds({R.SKIN: "skin", STUBBLE: "skin", R.HAIR: "fur", R.KHAKI: "cloth", R.KHAKI_LT: "cloth",
                           KM.CREAM: "cloth", TROUSERS: "cloth", R.OLIVE: "cloth", PEAK: "leather",
                           MW.BOOT: "leather", "#2B2A2E": "leather", R.LEATHER: "leather", R.TOOTH: "bone",
                           R.GUNMETAL: "iron", R.STEEL: "iron", KM.BRASS: "bronze", "team": "cloth"})


RIG = None


def build(rig):
    global RIG
    RIG = rig
    W.trooper(rig, head_spec=HEAD_TYPE,
              hat=None, stubble=True, rolled=True, chevrons=3, fist=6.4, mouth_w=6.6, mouth_shape="grim",
              boot=MW.BOOT)
    MW.hat(rig, "peaked")                 # W3: the cap's crown piping, side seam and lit top
    g = Geo().blob(*CHEST, p=2.3)          # barrel chest over the tunic
    rig.part("torso", g, team=True)
    # W3: team-dark flaps with brass buttons on the breast pockets, a leather cross-belt, the tunic's hem and seam
    MW.team_patch(rig, "torso", Geo().blob(*CHEST, p=2.3), (9.6, 33.4), MW.rect(5.6, 3.0, slant=0.4))
    MW.studs(rig, "torso", [Geo().blob(*CHEST, p=2.3)], [(9.8, 31.4), (6.6, 25.0), (7.2, 21.6)], r=1.35,
             color=KM.BRASS)
    g = MW.diag_band(*CHEST, 22.4, 4.4, 7.4, p=2.3, grow=0.5,
                     keep=[((0, 0, 39.0), (0, 0, 1)), ((0, 0, 19.0), (0, 0, -1)), ((0, 0, 0), (0, 1, 0))])
    rig.part("torso", g, R.LEATHER, finish="gloss", outline=0.5)        # a polished Sam Browne
    MW.tunic_w3(rig, brace=None)
    for s in ("r", "l"):     # the rolled sleeves' lower folds in khaki (the roll in two tones). Not team: the
        # forearms travel with his punches, and the lunge curve reads the team layer's box as his torso
        W1.ring(rig, f"fore_{s}", (0, R.ARM_Y[s], R.ELBOW_Z - 1.7), 4.75, height=1.9, fill=R.KHAKI, outline=0.4)
    g = Geo().blob((12.4, -1.0, 40.4), (2.2, 7.0, 1.6), p=2.2, rot=(0, -8, 0))   # moustache
    rig.part("head", g, R.HAIR, finish="hair", outline=0.5)
    g = Geo().blob((10.6, 0.0, 37.4), (5.4, 8.6, 3.2), p=2.2)          # jowls and underbite
    rig.part("head", g, R.SKIN, outline=0.5)
    g = Geo()
    for y in (-2.6, 2.4):
        g.blob((14.4, y, 38.6), (0.9, 0.8, 1.3), p=2.2)
    rig.part("head", g, R.TOOTH, outline=0.3)
    rig.track("clubHead", "hand_r", FIST)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.7, 46.82), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Modern vocabulary): the unit patch on
    the near upper sleeve, the helmet scrim with its sprigs on the crown of the helmet, the camouflage cape from the
    back of the collar (the scrim over his peaked cap)"""
    rig.mark_spot_at("token", "arm_r", 0.0, 35.0, 8.0, 4, "patch", team=True)
    rig.mark_spot("crest", "hat", (1.0, -2.0, 64.2), 14.0, 7, "scrim")
    rig.mark_spot_at("motion", "head", -9.0, 42.0, 20.0, 10, "cape", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md), measured in posed frames: never on the face or skin."""
    rig.damage_spot_at("chest", "torso", -6.0, 22.0, 8.0, "cloth", team=True)     # 70-100% (at (-5, 28): 28%)
    rig.damage_spot_at("skirt", "hips", 5.0, 12.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("cap", "hat", -4.0, 61.0, 6.0, "cloth", fill=R.OLIVE)
    rig.damage_spot_at("hem", "hips", -8.0, 12.0, 7.0, "cloth", kind="strip", team=True)


def guard(t=0.0, near=(9.0, 39.0), far=(11.0, 42.0)):
    a, f = R.ik2(R.SH, near)
    la, lf = R.ik2(R.SH, far)
    return merge(R.arm("r", a, f), R.arm("l", la, lf))


STANCE = merge(guard(), {"torso": {"r": -6.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): fists up in a boxer's guard, bobbing on the breath; on the first breath he rolls his
    # shoulders (keys 1-3), on the second he snorts and gives his nose a quick thumb-flick (key 4), then back up
    bob = [0.0, 0.8, 0.3, -0.3, 0.4, 0.0][f]
    roll = [0.0, 0.6, 1.0, 0.4, 0.0, 0.0][f]
    flick = [0.0, 0.0, 0.0, 0.0, 1.0, 0.2][f]

    def extra(ctx):
        return merge(guard(near=(9.0 - roll + 2.0 * flick, 39.0 + bob + 6.0 * flick), far=(11.0 + roll, 42.0 - 0.5 * bob)),
                     {"torso": {"rz": 6 * roll}, "hips": {"z": -1.0 + 0.6 * bob}, "head": {"r": 3 * bob - 4 * flick}})
    pose = M.idle_v3(f, {"torso": {"r": -6.0}}, extra=extra, face_blink=F.expr("blink"), blink=2)
    if flick:
        pose = merge(pose, F.expr("squeeze"))
    return KM.ground_feet(RIG, pose, LEGS)


SPEED = 93.75
LEGS = KM.legs_ik()
GAIT = KM.jog_gait(LEGS, SPEED, cycle_ms=584)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hat": {"r": -2.0 * lag}}
    return M.walk_v3(RIG, f, {"torso": {"r": -2.0}}, GAIT, legs=LEGS, lean=-6.0, twist=9.0, nod=3.0, sway=4.0,
                     arms={"r": KI.ArmChain("r"), "l": KI.ArmChain("l")}, arm=36.0, elbow=(80.0, 110.0),
                     extra=extra, report=report)


# moves.SMALL_MELEE_MS (impact on step 6 at 290 of 680 ms): 10 unique poses + the read again.
# Each pose: the near fist target (x, z) in torso space, the torso lean and twist.
#        read  wind  cock  HOLD  smear smear IMP   over  recoil settle      (A: right hook)
A_HX = [9.0, 2.0, -3.0, -5.0, 2.0, 10.0, 15.0, 13.0, 10.0, 9.0]
A_HZ = [39.0, 40.0, 41.0, 41.0, 40.0, 39.0, 38.0, 37.0, 38.0, 39.0]
A_T = [-6, -4, 0, 2, -6, -12, -16, -14, -10, -6]
A_RZ = [0, 16, 30, 36, 14, -14, -30, -32, -14, 0]
A_X = [0.0, -1.0, -2.0, -2.5, 1.0, 5.0, 8.0, 8.0, 4.0, 1.0]
A_Z = [0.0, -1.0, -1.5, -2.0, -1.5, -2.5, -3.0, -3.0, -1.5, 0.0]
A_Q = [0.0, -0.03, -0.05, -0.07, 0.05, 0.06, -0.10, -0.05, -0.02, 0.0]


def _pose(hx, hz, t, rz, x, z, q, k, hold_ks, smear_ks, impact_k=6, far=(11.0, 42.0)):
    a, f = R.ik2(R.SH, (hx, hz))
    la, lf = R.ik2(R.SH, far)
    pose = merge(R.arm("r", a, f), R.arm("l", la, lf), {
        "torso": {"r": t, "rz": rz}, "head": {"r": -0.5 * t, "rz": -0.4 * rz},
    }, M.body_about((0, 0, 22), x=x, z=z, q=q))
    pose = KM.ground_feet(RIG, pose, LEGS)
    if k in smear_ks:
        pose["hand_r"] = dict(pose.get("hand_r", {}), s=1.15)
    if k in hold_ks:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.2}})
    elif k in smear_ks or k in (impact_k, impact_k + 1):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.4}})
    return pose


def _a_pose(f):
    return _pose(A_HX[f], A_HZ[f], A_T[f], A_RZ[f], A_X[f], A_Z[f], A_Q[f], f, (1, 2, 3), (4, 5))


#        read  dip   drop  HOLD  smear smear IMP   over  recoil settle      (B: uppercut)
B_HX = [9.0, 6.0, 5.0, 4.0, 8.0, 11.0, 12.0, 11.0, 10.0, 9.0]
B_HZ = [39.0, 26.0, 22.0, 20.0, 30.0, 42.0, 49.0, 50.0, 44.0, 39.0]
B_T = [-6, -16, -22, -24, -14, 0, 8, 8, 0, -6]
B_RZ = [0, 10, 16, 18, 6, -6, -12, -10, -4, 0]
B_X = [0.0, 0.0, -1.0, -1.5, 2.0, 5.0, 7.0, 7.0, 4.0, 1.0]
B_Z = [0.0, -4.0, -6.5, -7.5, -5.0, -1.0, 1.5, 1.5, 0.0, 0.0]
B_Q = [0.0, -0.06, -0.09, -0.11, 0.04, 0.08, 0.10, 0.04, -0.02, 0.0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_HX[f], B_HZ[f], B_T[f], B_RZ[f], B_X[f], B_Z[f], B_Q[f], f, (1, 2, 3), (4, 5))


#        read  tuck  pull  HOLD  smear smear IMP   over  recoil settle      (C: straight jab with a lunge)
C_HX = [9.0, 6.0, 3.0, 2.0, 9.0, 14.0, 16.0, 15.0, 11.0, 9.0]
C_HZ = [39.0, 37.0, 36.0, 36.0, 37.0, 38.0, 38.0, 38.0, 38.5, 39.0]
C_T = [-6, -10, -12, -14, -18, -22, -26, -24, -14, -6]
C_RZ = [0, 6, 10, 12, 2, -8, -14, -12, -6, 0]
C_X = [0.0, -0.5, -1.5, -2.0, 4.0, 9.0, 12.0, 12.0, 6.0, 1.0]
C_Z = [0.0, -1.5, -2.5, -3.0, -3.5, -4.0, -4.5, -4.0, -2.0, 0.0]
C_Q = [0.0, -0.03, -0.05, -0.06, 0.04, 0.05, -0.10, -0.05, -0.02, 0.0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(C_HX[f], C_HZ[f], C_T[f], C_RZ[f], C_X[f], C_Z[f], C_Q[f], f, (1, 2, 3), (4, 5),
                 far=(12.0, 45.0))


HOOK = {"kind": "arc", "joint": "hand_r", "inner": (FIST[0], FIST[1], FIST[2] + 4.0), "outer": FIST,
        "color": R.SKIN, "taper": 0.3, "white": 0.4, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}
JAB = {"kind": "streak", "joint": "hand_r", "point": FIST, "color": R.SKIN, "width_lu": 7.0, "white": 0.4}


def _fx(seed, a0=-70.0):
    return [{"kind": "burst", "joint": "hand_r", "point": FIST, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6, "a0": a0,
             "arc": 150.0, "color": "#FFF1C8"},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": seed, "spread": 0.9}]


def _clip(name, fn, smear, seed, a0, reuse=None):
    ov = {4: [dict(smear, **{"from": 3})], 5: [dict(smear, **{"from": 4})], 6: [dict(smear, **{"from": 5})] + _fx(seed, a0)}
    return M.clip(name, [fn(f) for f in range(10)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT, smear=4,
                  overlays=ov, sequence=list(range(10)) + [0], reuse=reuse, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light: the head snaps back, the guard knocked open, the cap lifts
    def recoil(a):
        return merge(guard(near=(8.0 - 3 * max(a, 0), 39.0 + 3 * max(a, 0))), {"hat": {"z": 2.5 * max(a, 0)}})
    return K2.hit_v2(k, {"torso": {"r": -6.0}}, extra=recoil, arms=False)


# die (C1, C10; deaths_v3 "d1.fell"): the knockout. He takes it on the chin, locks up stiff, teeters back on his heels
# and goes over backward like a plank, the gloves rising, and slaps down flat; the cap stays jammed on (C7)
DIE_NAME = "d1.fell"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ = 30.0
FEET_SLIP = [0.0, 0.0, 1.0, 3.0, 6.0, 9.0, 9.0, 9.0]   # the boots skid out ahead (his head stays on the canvas)


def _die(k):
    def extra(kk, ctx):
        return {"body": {"x": FEET_SLIP[kk]}}
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU) + FEET_SLIP[5]
    ov = {5: [M.ground_dust(land, size_lu=9.5, seed=177, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov,
                       tempo=DIE_TEMPO)


# ready (C6): in the clinch: chin tucked, the guard tighter and higher, rocking on the balls of his feet
def _ready(f):
    def extra(ctx):
        return guard(near=(10.0 + 1.0 * ctx["rock"], 43.0 + 1.0 * ctx["lift"]), far=(12.0, 45.0))
    g = merge({"torso": {"r": -10}, "head": {"r": 8}, "thigh_r": {"r": 14}, "shin_r": {"r": -12},
               "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.8}}, F.expr("grit"), {"brow": {"z": -0.8}})
    return KM.ground_feet(RIG, M.ready_v1(f, g, bob=1.4, rock=1.6, extra=extra), LEGS)


def clips():
    rr = {0: ("attack", 0), 9: ("attack", 9)}
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _clip("attack", _a_pose, HOOK, 111, -40.0),
        _clip("attack_b", _b_pose, HOOK, 112, -110.0, rr),
        _clip("attack_c", _c_pose, JAB, 113, -60.0, rr),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
