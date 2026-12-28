"""Holo Projector: Future Age rare support, Summoner (CONTENT_PLAN 5.7). Wrist emitter, ~68 lu.

Look (A11, Future palette): an operator in a charcoal suit with white armour, a soft charcoal cowl with a
team rim over a round dark visor (mint eyes that act), a team chest plate with the hex, team shoulder
pads, and a big backpack projector: a white housing with a team band and a mast carrying a round mint
lens that swivels. On the near forearm a white gauntlet emitter with a magenta ring fires light pulses.

"A viewer expects a hologram operator: he aims his wrist and fires a pulse, his back dish whirs and casts
light; careful, deliberate steps."

Animation (ANIM_SPEC G1 careful jog at card 65 x 1.25 = 81.25 lu/s, appendix B guns; the sim's 0.6 s
wind-up loops the charge hold):
  idle      moves.idle_v3 (item 57 C4): two breaths; on the second he adjusts the lens mast over his shoulder
            (it flickers), a blink
  walk      walk v3 jog, careful and upright, the mast bobbing a frame late
  attack    WRIST PULSE: extends the near arm palm-out, the emitter rings charge (the held extreme,
            looping), a light pulse snaps from the palm, the arm kicks up
  attack_b  DISH CAST: the back mast swings forward over the shoulder, he crouches and steadies it with
            both hands (the held extreme), the lens fires the pulse
  hit       moves.hit_v2 light (item 57 C3): knocked back and down, eyes > <
  die       deaths_v3 d1.reel (item 57 C1, C10): spun round to face us, the lens flares and dies, he falls
            sideways across the screen, X eyes
"""
import math

from ageborn_art import aimdata
from ageborn_art import aimed as AIMED
from ageborn_art import face as FC
from ageborn_art import kit_future as KF
from ageborn_art import kit_future_wave as W
from ageborn_art import kit_industrial as KI
from ageborn_art import moves as M
from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "holo_projector"
GAIT_NAME = "biped"
NAME = "Holo Projector"
HEIGHT_LU = 68
CANVAS = (300, 330)
FEET = (130, 290)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 31), "muzzle": (26, 30)}
NO_RETIME = True

# the detail standard (art round W4): the white soldiers' lifts; the wave kit's plates in the troopers' off-white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_WHITE
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
SKIN_PALETTE = FW.KIT_TROOPER
MATERIAL_KINDS = FW.kinds_future()

HR = (0.0, F.ARM_Y["r"], F.HAND_Z)
PALM = (HR[0] + 1.5, HR[1] - 1.0, HR[2] - 4.5)          # the emitter on the near hand (arm hangs down at rest)
MAST0 = (-12.0, -9.0, 44.0)                               # the mast pivot on the backpack (torso space)
LENS = (-12.0, -10.0, 76.0)


RIG = None


def build(rig):
    rig.visor_rest = "arc"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="hood", team_greave=True, team_thigh=True, team_sleeve=True, pack=True, strip=False)
    FW.strip(rig)
    g = Geo().blob((0.4, 0, 21.8), (10.6, 10.6, 2.6), p=3.4)      # a team sash belt
    rig.part("torso", g, team=True, outline=0.5)
    # backpack projector housing
    g = Geo().blob((-15.0, 0, 32.0), (4.6, 8.8, 9.0), p=3.2)
    rig.part("torso", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().blob((-17.6, 0, 33.0), (2.0, 9.0, 2.2), p=3.0)
    rig.part("torso", g, team=True, outline=0.5)
    # (W4) the housing's seams and scuffed corners
    hf = FC.Face(rig, "torso", [Geo().blob((-15.0, 0, 32.0), (4.6, 8.8, 9.0), p=3.2)])
    FW.panel_lines(rig, "torso", hf, [[FW.sc(hf, -13.4, 39.6, -8.4), FW.sc(hf, -13.0, 35.6, -8.6)],
                                      [FW.sc(hf, -13.0, 30.4, -8.6), FW.sc(hf, -13.4, 24.6, -8.4)]], w=0.7)
    FW.wear(rig, "torso", hf, [(*FW.sc(hf, -18.4, 39.4, -7.6), 1.2, 0.6), (*FW.sc(hf, -11.4, 24.8, -7.8), 1.0, 0.5)])
    # the swivelling mast with its lens
    rig.joint("mast", "torso", MAST0)
    mx, my, mz = MAST0
    g = Geo().capsule((mx, my, mz), (mx, my, LENS[2] - 4.0), 1.3)
    rig.part("mast", g, F.GUNMETAL, outline=0.6)
    g = Geo().capsule((mx, my, mz + 9.0), (mx, my, mz + 14.0), 2.0)
    rig.part("mast", g, team=True, outline=0.5)
    lx, ly, lz = LENS
    g = Geo().lathe([(0, 0), (5.2, 0.2), (5.6, 2.4), (5.0, 3.4), (0, 3.2)], (lx - 1.0, ly, lz), (lx + 2.4, ly, lz), segs=20)
    rig.part("mast", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().lathe([(0, -0.3), (5.75, -0.25), (5.75, 0.25), (0, 0.3)], (lx + 0.6, ly, lz), (lx + 1.6, ly, lz), segs=20)
    rig.part("mast", g, FW.GUN_SEAM, outline=0, highlight=False)                # (W4: a seam round the lens rim)
    g = Geo().lathe([(0, 0), (3.8, 0.1), (3.6, 1.0), (0, 1.2)], (lx + 2.2, ly, lz), (lx + 3.4, ly, lz), segs=20)
    rig.part("mast", g, glow=W.HOLO, outline=0.8, outline_hex=W.HOLO_DK)
    rig.joint("lens_glow", "mast", (lx + 3.0, ly, lz), hidden=True)
    g = Geo().lathe([(0, 0), (5.2, 0.1), (5.0, 1.0), (0, 1.2)], (lx + 3.4, ly - 0.2, lz), (lx + 4.6, ly - 0.2, lz), segs=20)
    rig.part("lens_glow", g, glow=W.MINT_CORE, outline=1.0, outline_hex=W.MINT)
    rig.track("lens", "mast", (lx + 4.0, ly, lz))
    # the wrist emitter on the near hand
    hx, hy, hz = HR
    g = Geo().blob((hx + 0.6, hy - 0.4, hz + 2.2), (4.2, 4.0, 3.8), p=2.6)
    rig.part("hand_r", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().lathe([(0, -0.6), (3.0, -0.5), (3.0, 0.5), (0, 0.6)], (PALM[0], PALM[1], PALM[2] + 1.0),
                    (PALM[0], PALM[1], PALM[2]), segs=16)
    rig.part("hand_r", g, F.MAGENTA, outline=0.5)
    rig.joint("palm_glow", "hand_r", PALM, hidden=True)
    g = Geo().sphere(PALM, 2.8, cuts=3)
    rig.part("palm_glow", g, glow=W.MINT_CORE, outline=1.0, outline_hex=W.MINT)
    rig.track("muzzle", "hand_r", PALM)
    KI.loose(rig, "mast_loose", MAST0, lambda j: _loose_mast(rig, j))
    FW.wave_trooper(rig, helmet_kind="hood", team_greave=True, team_thigh=True, team_sleeve=True)
    if getattr(rig, "skin", None) is not None:
        return
    # damage spots (queue item 40; art/blender/README.md, spot_preview.py): never on the face or skin
    # the team pauldron (it covers the chest from the camera) and thigh, the white backpack, the helmet shell,
    # the projector lens; motes drift from the lens at the last stage
    rig.damage_spot_at("shoulder", "arm_r", -2.0, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("pack", "torso", -18.0, 32.0, 5.0, "metal", fill=FW.TROOPER_WHITE)
    rig.damage_spot_at("helmet", "head", -2.0, 50.0, 5.0, "metal", fill="#444A57")
    rig.damage_spot_at("lens", "mast", -12.0, 77.0, 5.0, "glass", fill=FW.TROOPER_WHITE)
    rig.damage_spot_at("thigh", "thigh_r", -1.0, 14.0, 5.0, "metal", team=True)
    rig.damage_spot("motes", "mast", (-9.5, -9.0, 76.0), 4.0, "motes", kind="emit", normal=(0, 0, 1))
    _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the white back plate of the cuirass, below the shoulder (the arm already carries the troop's own light
    stripe), the hardlight fin rising from the crown of the helmet and swept back, the hardlight ribbons from the
    back of the helmet"""
    rig.mark_spot_at("token", "torso", -13, 32, 7.5, 4, "stripe")
    rig.mark_spot("crest", "head", (2.0, -2.0, 60.5), 14.0, 7, "fin")
    rig.mark_spot_at("motion", "head", -8.0, 48.0, 19.0, 10, "hardlight", turn=-30, surface=False)


def _loose_mast(rig, j):
    mx, my, mz = MAST0
    lx, ly, lz = LENS
    g = Geo().capsule((mx, my, mz), (mx, my, lz - 4.0), 1.3)
    rig.part(j, g, F.GUNMETAL, outline=0.6)
    g = Geo().lathe([(0, 0), (5.2, 0.2), (5.6, 2.4), (5.0, 3.4), (0, 3.2)], (lx - 1.0, ly, lz), (lx + 2.4, ly, lz), segs=20)
    rig.part(j, g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)


def arms(near, far):
    a, f = F.ik2(F.SH, near)
    la, lf = F.ik2(F.SH, far)
    return merge(F.arm("r", a, f), F.arm("l", la, lf))


LOW = ((5.0, 24.0), (7.0, 25.0))
STANCE = merge(arms(*LOW), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths, the lens mast riding the breath a beat late; on the second he
    # reaches back over his shoulder and adjusts the mast (keys 3-5), the lens flickering as he lets go
    adj = [0.0, 0.0, 0.0, 0.6, 1.0, 0.3][f]

    def extra(ctx):
        return merge(arms((5.0, 24.0), (7.0 - 14.0 * adj, 25.0 + 18.0 * adj)), {"mast": {"r": 6.0 * adj + 2.0 * ctx["lag"]}})
    pose = M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f in (4, 5):
        pose["lens_glow"] = {"show": True}
    return pose


SPEED = 81.25
LEGS = KF.legs_ik()
GAIT = KF.jog_gait(LEGS, SPEED, cycle_ms=616)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"mast": {"r": -4.0 * lag}}
    return M.walk_v3(RIG, f, {"torso": {"r": -2.0}}, GAIT, legs=LEGS, lean=-6.0, twist=5.0, nod=2.0,
                     arms={"r": KF.ArmChain("r"), "l": KF.ArmChain("l")}, arm=28.0, extra=extra, report=report)


# SMALL_MELEE_MS timing (impact on step 6 at 290 of 680 ms), 11 poses; hold 3 loops with 4.
#      read     raise    extend   HOLD     flicker  set      PULSE    kick     settle   lower    low     (A: wrist pulse)
A_H = [(5, 24), (12, 30), (17, 33), (18, 33), (18, 33), (18, 33), (19, 33), (15, 39), (11, 32), (7, 26), (5, 24)]
A_TR = [-2, -4, -6, -7, -7, -7, -4, 6, 0, -2, -2]


# aimed pulses (queue item 44, ageborn_art/aimed.py; W4): a turn of `turn` degrees up swings the near hand's reach
# round the shoulder (the arm, palm out, follows by IK) and leans the torso back; the head looks up the shot
AIM_LEAN = 0.22           # torso r per degree of turn (positive leans back)
AIM_HEAD = 0.30           # head r per degree, on top of the torso's lean
#        read raise extend HOLD flick set  PULSE kick settle lower low
AIM_W = [0.0, 0.35, 0.75, 1.0, 1.0, 1.0, 1.0, 0.85, 0.5, 0.2, 0.0]


def _reach(f, turn):
    """The near hand's target (torso space) turned `turn` degrees up about the shoulder, the torso's lean taken out."""
    dx, dz = A_H[f][0] - F.SH[0], A_H[f][1] - F.SH[1]
    a = math.radians(turn - AIM_LEAN * turn)
    return (F.SH[0] + dx * math.cos(a) - dz * math.sin(a), F.SH[1] + dx * math.sin(a) + dz * math.cos(a))


def _a_pose(f, turn=0.0):
    pose = merge(arms(_reach(f, turn) if turn else A_H[f], (7.0, 25.0)), {
        "hand_r": {"r": [0, 40, 80, 90, 90, 90, 90, 60, 30, 0, 0][f]},
        "torso": {"r": A_TR[f] + AIM_LEAN * turn}, "head": {"r": A_TR[f] - 2 + AIM_HEAD * turn},
        "palm_glow": {"show": f in (3, 5, 6)},
        "thigh_r": {"r": [0, 8, 12, 14, 14, 14, 12, 6, 2, 0, 0][f]}, "thigh_l": {"r": [0, -8, -12, -14, -14, -14, -16, -12, -4, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=[0, 0.5, 1, 1, 1, 1.2, 0, -3, -1, 0, 0][f]))
    if f == 4:
        pose["body"]["x"] += 0.35
    g = ["eyes", "g_angry", "g_squint", "g_squint", "g_squint", "g_squint", "g_wide", "g_happy", "eyes", "eyes", "eyes"][f]
    return KI.ground_feet(RIG, merge(pose, KF.glyph(g)), LEGS)


def _charge(joint, pt, r=(4.0, 7.0)):
    return [{"kind": "rings", "joint": joint, "point": pt, "radii_lu": r, "a0": -80.0, "a1": 80.0, "color": W.MINT_CORE}]


def _pulse(joint, pt):
    return [{"kind": "burst", "joint": joint, "point": pt, "r0_lu": 5.0, "r1_lu": 11.0, "n": 6, "a0": -70.0,
             "arc": 140.0, "color": W.MINT_CORE}]


def _attack_clip():
    ov = {3: _charge("hand_r", PALM), 4: _charge("hand_r", PALM, (5.0, 8.5)), 5: _charge("hand_r", PALM, (5.5, 9.0)),
          6: _pulse("hand_r", PALM)}
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, extra={"holdStep": 3, "holdLoop": [3, 4]})


# B: the mast swings forward over the shoulder (r -65: the lens ahead of the face)
B_MAST = [0, -35, -65, -76, -76, -76, -76, -68, -45, -15, 0]
LENS_TIP = (LENS[0] + 4.0, LENS[1], LENS[2])


def _b_pose(f):
    if f in (0, 10):
        return _a_pose(f)
    up = 1.0 if 2 <= f <= 7 else 0.5
    pose = merge(arms((8.0, 30.0 + 8 * up), (10.0, 31.0 + 9 * up)), {
        "mast": {"r": B_MAST[f]}, "torso": {"r": [0, 2, 6, 8, 8, 8, 4, 10, 4, 0, 0][f]},
        "lens_glow": {"show": f in (3, 5, 6)},
    }, M.body_about((0, 0, 22), z=[0, -2, -3.5, -4, -4, -4, -3.5, -2, -1, 0, 0][f]))
    if f == 4:
        pose["body"]["x"] = pose["body"].get("x", 0.0) + 0.3
    g = ["eyes", "g_angry", "g_squint", "g_squint", "g_squint", "g_squint", "g_wide", "g_hurt", "g_happy", "eyes", "eyes"][f]
    return KI.ground_feet(RIG, merge(pose, KF.glyph(g)), LEGS)


def _attack_b():
    ov = {3: _charge("mast", LENS_TIP, (6.0, 9.0)), 4: _charge("mast", LENS_TIP, (7.0, 10.5)),
          5: _charge("mast", LENS_TIP, (7.5, 11.0)), 6: _pulse("mast", LENS_TIP)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, reuse={0: ("attack", 0), 10: ("attack", 10)},
                  extra={"holdStep": 3, "holdLoop": [3, 4], "muzzleTracker": "lens"})


def _hit(k):
    # item 57 C3 light: knocked back and down, the emitter arm flung up, the mast whipping
    def recoil(a):
        up = max(a, 0)
        return merge(arms((5.0 - 2 * up, 24.0 + 4 * up), (7.0, 25.0 + 4 * up)), {"mast": {"r": 10 * a}})
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die (C1, C10): deaths_v3 "d1.reel", the age's only spin. The pulse spins him round to face us, the lens on his back
# flaring once and going dark, his knees go, a sway, and he falls sideways across the screen, still facing us, the
# emitter arm flopping out
DIE_NAME = "d1.reel"
DIE_CZ, DIE_LIE = 28.0, 11.0
DIE_DZ = [0.1, 1.0, 4.4, 6.7, 9.8, 9.5, 5.1, 5.9]      # settles each pose on the ground (measured)


def _die(k):
    def extra(kk, ctx):
        out = {"body": {"z": DIE_DZ[kk]}, "mast": {"r": 18 * ctx["flail"]}}
        if kk in (1, 2):
            out["lens_glow"] = {"show": True}
        return out
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, face=KF.death_face)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {D3.contact_pose(DIE_NAME): [M.ground_dust(land, size_lu=8.5, seed=72, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def _aimed(attack):
    """Aimed up about 45 and 70 degrees at flyers (the Holo Projector hits air; they go to the extras sheet). The
    charge rings and the pulse ride the hand (aimdata measures the forearm): they turn with the shot as well."""
    out = AIMED.variants(RIG, attack, _a_pose, AIM_W, aims=("up45", "up70"))
    sp = aimdata.shot_spec(RIG, attack)
    base = AIMED._drawn(RIG, _a_pose(aimdata.release_frame(attack, sp), 0.0), sp["joint"], sp["axis"])
    for v in out:
        AIMED.check_timing(attack, v)
        turn = AIMED._wrap(AIMED.TARGETS[v.name.rsplit("_", 1)[1]] - base)
        v.overlays2 = AIMED._turn_overlays(attack.overlays2, turn, AIM_W, "hand_r")
    return out


def clips():
    attack = _attack_clip()
    aimed = _aimed(attack)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed
    return M.check_variants(M.check_contract_v2(cl, attack_ms=680, attack_impact_at=0.4265))
