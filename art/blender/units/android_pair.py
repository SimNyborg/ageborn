"""Android Pair: Future Age common infantry, Squad x2 (CONTENT_PLAN 5.7). Stun baton, ~66 lu per android.

One sheet draws one android; the game spawns two and plays them desynchronised (X0 M1).

Look (A11, Future palette): a slim white android on a charcoal suit, no backpack, a smooth egg head with a
wide dark wrap-around visor (mint robot eyes that act), a team stripe over the crown, a whip antenna with a
magenta tip, a team chest plate with the pale hex, team shoulder pads with a light strip and team shin
guards. It fights with a stun baton: a gunmetal grip, a white shaft with a team band and a glowing mint tip.

"A viewer expects a robot policeman: a baton twirl and a crack, quick and precise, marching in step."

Animation (ANIM_SPEC G1 march jog at card 85 x 1.25 = 106.25 lu/s, appendix B club/baton):
  idle      moves.idle_v3 (item 57 C4): two even breaths; the baton taps into the far palm on the second
  walk      walk v3 jog with a little hover-hop (high knees): the baton sloped back on the near shoulder
  attack    TWIRL AND CRACK: the baton twirls in front of the chest (a mint ring smear), then is cocked high
            behind the head (the held extreme) and cracks down diagonally onto the target (sparks)
  attack_b  LOW SWEEP: drops into a crouch with the baton trailing low behind the hip (the held extreme), then
            a flat sweep at knee height (a horizontal hit)
  attack_c  JAB: turned side-on with the baton pulled back level at the chest (the held extreme), a fencing
            lunge and a straight jab, the tip crackling
  hit       moves.hit_v2 light (C3): knocked back and down, the antenna whips, eyes > <
  die       D1 v2 "timber" (C10): switched off rigid, it goes over forward like a felled post; the baton drops
            from the dead hand and clatters (C7), X eyes
  ready     (C6) a fencer's guard, the baton raised at the head, its tip crackling
"""
from ageborn_art import face as FC
from ageborn_art import kit_future as KF
from ageborn_art import kit_future_wave as W
from ageborn_art import kit_industrial as KI
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "android_pair"
GAIT_NAME = "biped"
NAME = "Android Pair"
HEIGHT_LU = 66
CANVAS = (330, 290)
FEET = (150, 232)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 31)}
NO_RETIME = True

# the detail standard (art round W4): the white soldiers' lifts; the wave kit's plates in the troopers' off-white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_WHITE
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
SKIN_PALETTE = FW.KIT_TROOPER
MATERIAL_KINDS = FW.kinds_future()

HR = (0.0, F.ARM_Y["r"], F.HAND_Z)
SHAFT = 26.0
TIP = (HR[0], HR[1] - 0.5, HR[2] + 4.0 + SHAFT + 2.5)
MID = (HR[0], HR[1] - 0.5, HR[2] + 4.0 + SHAFT * 0.45)


def _baton(rig, j, at=HR):
    hx, hy, hz = at
    g = Geo().capsule((hx, hy, hz - 3.6), (hx, hy, hz + 4.0), 1.8)
    rig.part(j, g, F.GUNMETAL, outline=0.8)
    g = Geo().blob((hx, hy, hz + 4.4), (3.0, 3.0, 1.2), p=2.6)              # guard disc
    rig.part(j, g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().capsule((hx, hy - 0.2, hz + 5.0), (hx, hy - 0.2, hz + 4.0 + SHAFT), 1.7, 1.5)
    rig.part(j, g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().capsule((hx, hy - 0.4, hz + 11.0), (hx, hy - 0.4, hz + 16.0), 2.0)   # team band
    rig.part(j, g, team=True, outline=0.6)
    g = Geo().capsule((hx, hy - 0.4, hz + 4.0 + SHAFT), (hx, hy - 0.4, hz + 4.0 + SHAFT + 4.5), 2.4, 2.0)
    rig.part(j, g, glow=W.MINT, outline=1.0, outline_hex=F.SUIT)


RIG = None


def build(rig):
    rig.visor_rest = "bar"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="android", pack=False, team_greave=True, team_thigh=True, team_sleeve=True, antenna=True,
              head=(1, 0, 38), strip=False)
    FW.strip(rig)
    # a team stripe down the back so the team reads from every angle
    g = Geo().blob((-9.4, 0, 30.0), (2.4, 7.6, 8.4), p=3.0)
    rig.part("torso", g, team=True, outline=0.6)
    # chest light strips (androids glow a little)
    KF.strip(rig, "torso", [(9.6, -6.0, 26.0), (10.2, -6.4, 30.0)], r=0.55)          # (W4: r 0.7)
    rig.joint("baton", "hand_r", HR)
    _baton(rig, "baton")
    rig.joint("crackle", "baton", TIP, hidden=True)
    F.sparks(rig, "baton", TIP, name="crackle", size=0.7, seed=3)
    KI.loose(rig, "baton_loose", HR, lambda j: _baton(rig, j))
    rig.track("clubHead", "baton", TIP)
    FW.wave_trooper(rig, helmet_kind="android", team_greave=True, team_thigh=True, team_sleeve=True)
    # W4: the back stripe's team-dark seam (the android's spine)
    bf = FC.Face(rig, "torso", [Geo().blob((-9.4, 0, 30.0), (2.4, 7.6, 8.4), p=3.0)])
    FW.folds(rig, "torso", bf, [[FW.sc(bf, -10.6, z, -6.0) for z in (36.0, 30.0, 24.0)]], w=0.7, team=True)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the white back plate of the cuirass, below the shoulder (the arm already carries the troop's own light
    stripe), the hardlight fin rising from the crown of the helmet and swept back, the hardlight ribbons from the
    back of the helmet, all on the lead android; the second wears none"""
    rig.mark_spot_at("token", "torso", -8.0, 28.0, 7.5, 4, "stripe")
    rig.mark_spot("crest", "head", (2.0, -2.0, 62.2), 14.5, 7, "fin")
    rig.mark_spot_at("motion", "head", -6.0, 56.0, 19.0, 10, "hardlight", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, mech: dents and scratches, sparks and steam; never on the visor): the
    near shoulder pad, the team crown stripe, the team thigh, the white faulds; sparks at the neck, steam from the
    back stripe."""
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("thigh", "thigh_r", 1.0, 13.0, 5.0, "metal", team=True)
    rig.damage_spot_at("faulds", "hips", -5.0, 16.0, 5.0, "metal")
    rig.damage_spot("crown", "head", (0.0, -2.6, 62.6), 5.0, "metal", team=True, normal=(0, -0.4, 0.9))
    rig.damage_spot("neck", "torso", (2.0, -6.4, 40.6), 3.5, "spark", kind="emit", normal=(0.3, -0.9, 0.3))
    rig.damage_spot("vent", "torso", (-11.6, -2.0, 34.0), 4.0, "steam", kind="emit", normal=(-0.8, 0, 0.6))


def arms(ha, hf, bw, la=-30.0, lf=10.0):
    """Baton arm (upper, fore, baton direction) and the free far arm, torso space."""
    return merge(F.arm("r", ha, hf, bw, 90.0), F.arm("l", la, lf))


def arms_at(hand, bw, far=(6.0, 26.0)):
    a, f = F.ik2(F.SH, hand)
    la, lf = F.ik2(F.SH, far)
    return merge(F.arm("r", a, f, bw, 90.0), F.arm("l", la, lf))


STANCE = merge(arms_at((8.0, 26.0), 40.0, far=(11.0, 27.0)), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two even, machine-regular breaths; on the second the baton tip taps into the far
    # palm (keys 3-4) with a happy glyph on the tap, the antenna whipping a beat late
    tap = [0.0, 0.0, 0.0, 0.5, 1.0, 0.3][f]

    def extra(ctx):
        return merge(arms_at((8.0, 26.0 + 1.5 * tap), 40.0 - 22.0 * tap, far=(11.0 - 1.0 * tap, 27.0 + 2.5 * tap)),
                     {"antenna": {"r": 3.0 * ctx["lag"] - 6.0 * tap}})
    pose = M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f == 4:
        pose = merge(pose, KF.glyph("g_happy"))
    return KI.ground_feet(RIG, pose, LEGS)


# -- walk v3: G1 march jog at ground speed (card 85 x 1.25 = 106.25 lu/s) ---------------------------
SPEED = 106.25
LEGS = KF.legs_ik()
GAIT = KF.jog_gait(LEGS, SPEED, cycle_ms=560)
CARRY = merge(arms_at((4.0, 32.0), 128.0), {"torso": {"r": -3}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        a, fo = F.ik2(F.SH, (4.0, 32.0 + 0.8 * lag))
        return merge(F.arm("r", a, fo, 128.0 - 6 * lag, 90.0), {"antenna": {"r": 0.0}})
    return M.walk_v3(RIG, f, {"torso": {"r": -3}}, GAIT, legs=LEGS, lean=-7.0, twist=6.0, nod=3.0,
                     arms={"l": KF.ArmChain("l")}, arm=32.0, extra=extra, report=report)


def _pose(hand, bw, t, rz, x, z, q, k, far=(11.0, 27.0), eyes=None, smear=(4, 5), impact=6):
    pose = merge(arms_at(hand, bw, far=far), {"torso": {"r": t, "rz": rz}, "head": {"r": -0.4 * t, "rz": -0.4 * rz}},
                 M.body_about((0, 0, 22), x=x, z=z, q=q))
    pose = KI.ground_feet(RIG, pose, LEGS)
    if k in smear:
        pose.setdefault("baton", {})["sz"] = 1.15
    if k in (impact, impact + 1):
        pose["crackle"] = {"show": True}
    g = eyes or ("g_angry" if k in (1, 2, 3) else ("g_squint" if k in smear else ("g_angry" if k in (impact, impact + 1) else "eyes")))
    return merge(pose, KF.glyph(g))


# moves.SMALL_MELEE_MS: 10 unique poses + the read again; impact on frame 6.
#        read   twirl  twirl  HOLD   smear  smear  IMP    over   recoil settle     (A: twirl and crack)
A_H = [(8, 26), (12, 30), (12, 32), (2, 46), (10, 44), (15, 36), (17, 28), (16, 26), (12, 26), (8, 26)]
A_W = [40, 200, 330, 128, 80, 20, -32, -40, 0, 40]
A_T = [-2, -4, -6, 4, -6, -14, -20, -18, -10, -2]
A_X = [0.0, 0.5, 0.5, -2.0, 1.0, 4.0, 7.0, 7.0, 3.5, 0.5]
A_Z = [0.0, 0.5, 1.0, 1.5, 0.0, -2.0, -3.5, -3.0, -1.5, 0.0]
A_Q = [0.0, 0.02, 0.03, 0.06, 0.02, -0.04, -0.12, -0.05, -0.02, 0.0]


def _a_pose(f):
    return _pose(A_H[f], A_W[f], A_T[f], 0.0, A_X[f], A_Z[f], A_Q[f], f, eyes=("g_squint" if f in (1, 2) else None),
                 smear=(4, 5))


#        read   drop   trail  HOLD   smear  smear  IMP    over   recoil settle     (B: low sweep)
B_H = [(8, 26), (2, 24), (-4, 21), (-8, 20), (4, 20), (14, 20), (20, 20), (19, 20), (13, 23), (8, 26)]
B_W = [40, -140, -160, -172, -40, -6, 6, 10, 20, 40]
B_T = [-2, -10, -16, -20, -16, -14, -12, -10, -6, -2]
B_RZ = [0, 10, 22, 30, 10, -12, -26, -24, -10, 0]
B_X = [0.0, -0.5, -1.5, -2.0, 1.5, 4.0, 6.0, 6.0, 3.0, 0.5]
B_Z = [0.0, -3.0, -5.5, -7.0, -6.5, -6.0, -6.0, -5.0, -2.5, 0.0]
B_Q = [0.0, -0.04, -0.07, -0.09, -0.02, 0.03, -0.10, -0.04, -0.02, 0.0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_H[f], B_W[f], B_T[f], B_RZ[f], B_X[f], B_Z[f], B_Q[f], f, far=(10.0, 30.0))


#        read   turn   pull   HOLD   smear  smear  IMP    over   recoil settle     (C: fencing jab)
C_H = [(8, 26), (4, 30), (0, 32), (-4, 32), (8, 32), (16, 32), (21, 31), (20, 31), (14, 28), (8, 26)]
C_W = [40, 10, 2, 0, 0, 0, -2, -2, 14, 40]
C_T = [-2, -6, -8, -8, -14, -20, -24, -22, -12, -2]
C_RZ = [0, 12, 20, 26, 8, -6, -14, -12, -6, 0]
C_X = [0.0, -1.0, -2.0, -3.0, 3.0, 8.0, 11.0, 11.0, 5.0, 0.5]
C_Z = [0.0, -1.5, -2.5, -3.0, -3.5, -4.5, -5.0, -4.0, -2.0, 0.0]
C_Q = [0.0, -0.03, -0.05, -0.06, 0.04, 0.05, -0.10, -0.05, -0.02, 0.0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(C_H[f], C_W[f], C_T[f], C_RZ[f], C_X[f], C_Z[f], C_Q[f], f, far=(-4.0, 36.0))


CRACK = {"kind": "arc", "joint": "baton", "inner": MID, "outer": TIP, "color": W.MINT, "taper": 0.15, "white": 0.35,
         "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}
JAB = {"kind": "streak", "joint": "baton", "point": TIP, "color": W.MINT, "width_lu": 6.0, "white": 0.35}


def _attack_a():
    twirl = {"kind": "arc", "joint": "baton", "inner": (HR[0], HR[1], HR[2] + 2.0), "outer": TIP, "color": W.MINT,
             "white": 0.35, "taper": 0.1, "band": 0.4, "lines": 2, "t0": 0.0, "t1": 1.0, "samples": 18}
    # W4: two-tone soft smears (one flat light crescent held the smear frames' micro down)
    ov = {1: [dict(twirl, **{"from": 0})], 2: [dict(twirl, **{"from": 1})],
          4: FW.smear_soft(dict(CRACK, **{"from": 3})), 5: FW.smear_soft(dict(CRACK, **{"from": 4})),
          6: FW.smear_soft(dict(CRACK, **{"from": 5})) + W.impact_fx("baton", TIP, 121, a0=-110.0, ground_x=20.0)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_a_pose(f) for f in range(10)], M.attack_ms("club"), impact=M.SMALL_MELEE_IMPACT, smear=4,
                  overlays=ov, sequence=list(range(10)) + [0], extra=M.attack_timing("club", holdStep=3))


def _hit(k):
    # item 57 C3 light: knocked back and down, the baton thrown up, the antenna whips
    def recoil(a):
        return merge(arms_at((8.0 - 3 * a, 26.0 + 3 * a), 40.0 + 30 * a), {"antenna": {"r": -22 * a}})
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die D1 v2 "timber" (C10): a machine switching off. The blow locks it rigid, it teeters and goes over forward like a
# felled post, flat on the visor; the baton drops from the dead hand and clatters (C7), the antenna droops
DIE_NAME = "d1.timber"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 27.0, 17.0
BATON_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=3, start=(8.0, 0.0), v0=(30.0, 40.0), floor_z=-HR[2] + 1.5,
                         r0=-50.0, spin_dps=-200.0, g=1700.0, bounce=0.25, lie_at=-90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        # the body z: the toes stay on the ground as it tips over them, the visor clear of it once down
        out = {"antenna": {"r": [-10, 0, 0, 4, 10, 30, 24, 28][kk]},
               "body": {"z": [0.2, 0.1, 1.6, 4.0, 3.2, 2.4, 1.6, 1.4][kk]}}
        if BATON_FALL[kk] is not None:
            x, z, r = BATON_FALL[kk]
            out.update({"baton": {"hide": True}, "baton_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "timber", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, face=KF.death_face)


def _die_clip():
    land = M.d1v2_land_x("timber", DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=8.0, seed=126, puffs=3, spread=1.6, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): squared up in a fencer's guard, the baton raised at the head with its tip crackling toward the foe,
# the free hand out in front
def _ready(f):
    def extra(ctx):
        return arms_at((9.0 + ctx["rock"], 33.0 + ctx["lift"]), 52.0 - 6 * ctx["lift"], far=(14.0, 26.0))
    stance = merge({"torso": {"r": -8}, "head": {"r": 6}, "thigh_r": {"r": 18}, "shin_r": {"r": -18},
                    "thigh_l": {"r": -12}, "shin_l": {"r": -8}, "hips": {"z": -2.0}}, KF.glyph("g_angry"))
    pose = M.ready_v1(f, stance, bob=1.3, rock=1.3, extra=extra)
    if f == 1:
        pose["crackle"] = {"show": True}
    return pose


def clips():
    rr = {0: ("attack", 0), 9: ("attack", 9)}
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_a(),
        # item 57 C5: the sweep on the club beat, the jab on the thrust beat (same total and impact)
        FW.melee_clip("attack_b", _b_pose, CRACK, W.impact_fx("baton", TIP, 122, a0=-40.0, ground_x=22.0), rr,
                      family="club"),
        FW.melee_clip("attack_c", _c_pose, JAB, W.impact_fx("baton", TIP, 123, a0=-70.0, ground_x=24.0), rr,
                      family="thrust"),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
