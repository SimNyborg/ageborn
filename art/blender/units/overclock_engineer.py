"""Overclock Engineer: Future Age rare support, aura (CONTENT_PLAN 5.7). Multitool zapper, ~68 lu.

Look (A11, Future palette): a field engineer in a charcoal suit with white armour pieces, a team hard
hat over a dark half visor (mint eyes that act), a team chest plate with the hex, team shoulder pads, a
tool belt with pouches and a spanner, and a holo-tablet on the far forearm (a mint glowing pane). In the
near hand a chunky multitool zapper: a charcoal body, a white nozzle with two prongs and a magenta coil.

"A viewer expects a tinkerer: points a gadget, it crackles, a zap leaps out; taps his tablet between."

Animation (ANIM_SPEC G1 jog at card 65 x 1.25 = 81.25 lu/s, appendix B guns; the sim's 0.6 s wind-up
loops the charge hold):
  idle      moves.idle_v3 (item 57 C4): two breaths; on the second he taps the holo-tablet on his forearm (it
            brightens), checks it, a happy glyph
  walk      walk v3 jog with the zapper held up by the shoulder, the tablet arm pumping
  attack    TWO-HANDED ZAP: braces the zapper with both hands at chest height, the prongs charge
            (the held extreme, looping a crackle), the zap snaps out, the tool kicks up
  attack_b  HIP ZAP AND TAP: one-handed from the hip while the far hand jabs the tablet (the held
            extreme), a quick zap, he blows on the nozzle
  hit       moves.hit_v2 light (item 57 C3): knocked back and down, eyes > <
  die       deaths_v3 d3.rock (item 57 C1, C10): a hard sit, the zapper jolted out of his fist, a roll onto the
            shoulders and a decaying rock to rest on his back, X eyes
"""
import math

from ageborn_art import aimed as AIMED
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

SLUG = "overclock_engineer"
GAIT_NAME = "biped"
NAME = "Overclock Engineer"
HEIGHT_LU = 68
CANVAS = (300, 256)
FEET = (120, 222)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 31), "muzzle": (30, 30)}
NO_RETIME = True

# the detail standard (art round W4): the white soldiers' lifts; the wave kit's plates in the troopers' off-white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_WHITE
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
SKIN_PALETTE = FW.KIT_TROOPER
MATERIAL_KINDS = FW.kinds_future()

HR = (0.0, F.ARM_Y["r"], F.HAND_Z)
HL = (0.0, F.ARM_Y["l"], F.HAND_Z)
TOOL_LEN = 27.0
MUZZLE = (HR[0], HR[1] - 0.5, HR[2] + TOOL_LEN + 2.0)     # the tool points along +Z from the hand (rest)


def _tool(rig, j, k=1.55):
    hx, hy, hz = HR
    g = Geo().blob((hx, hy, hz + 5.0 * k), (3.4 * k, 3.0 * k, 6.0 * k), p=2.8)      # body
    g.blob((hx - 2.6, hy, hz - 1.0), (2.0, 2.0, 3.6), p=2.8, rot=(0, 20, 0))            # grip
    g.blob((hx - 3.0 * k, hy, hz + 4.0 * k), (2.4 * k, 2.6 * k, 3.0 * k), p=2.8)    # battery hump
    rig.part(j, g, F.SUIT)
    g = Geo().lathe([(0, 0), (2.6 * k, 0.2), (2.2 * k, 6.0 * k), (0, 6.2 * k)], (hx, hy, hz + 10.0 * k),
                    (hx, hy, hz + 16.0 * k), segs=14)
    rig.part(j, g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().lathe([(0, -0.35), (3.95, -0.3), (3.95, 0.3), (0, 0.35)], (hx, hy, hz + 19.5), (hx, hy, hz + 20.5),
                    segs=14)
    rig.part(j, g, FW.GUN_SEAM, outline=0, highlight=False)                     # (W4: a seam round the nozzle)
    g = Geo().capsule((hx + 1.6 * k, hy, hz + 15.0 * k), (hx + 1.6 * k, hy, hz + (TOOL_LEN + 1.0)), 0.9)
    g.capsule((hx - 1.6 * k, hy, hz + 15.0 * k), (hx - 1.6 * k, hy, hz + (TOOL_LEN + 1.0)), 0.9)
    rig.part(j, g, F.TRIM, finish="metal", outline=0.5)
    g = Geo().lathe([(0, -1.2), (3.4 * k, -1.1), (3.4 * k, 1.1), (0, 1.2)], (hx, hy, hz + 7.0 * k),
                    (hx, hy, hz + 8.0 * k), segs=14)
    rig.part(j, g, F.MAGENTA, outline=0.6)
    g = Geo().blob((hx + 2.0 * k, hy - 2.6 * k, hz + 4.0 * k), (1.6 * k, 0.8, 3.0 * k), p=2.6)    # team side plate
    rig.part(j, g, team=True, outline=0.4)


RIG = None


def build(rig):
    rig.visor_rest = "droop"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="hardhat", team_greave=True, team_sleeve=False, pack=False, strip=False)
    FW.strip(rig)
    # tool belt: pouches and a spanner on the hip
    g = Geo().blob((5.0, -10.0, 19.6), (2.6, 1.8, 2.8), p=3.0).blob((-3.0, -10.0, 19.8), (2.4, 1.8, 2.6), p=3.0)
    g.blob((-8.0, -6.0, 19.8), (2.2, 1.8, 2.6), p=3.0)
    rig.part("torso", g, "#6E5F4E", outline=0.6)
    g = Geo().capsule((1.0, -11.4, 21.0), (2.0, -11.6, 12.0), 0.9)
    rig.part("torso", g, F.STEEL, finish="metal", outline=0.5)
    # the holo-tablet on the far forearm
    hx, hy, hz = HL
    g = Geo().blob((hx + 1.5, hy - 4.0, hz + 4.0), (3.6, 1.2, 4.6), p=3.0)
    rig.part("fore_l", g, F.GUNMETAL, outline=0.6)
    g = Geo().blob((hx + 1.5, hy - 5.2, hz + 4.0), (3.0, 0.6, 3.8), p=3.0)
    rig.part("fore_l", g, glow=W.HOLO, outline=0.6, outline_hex=W.HOLO_DK)
    rig.joint("tablet_glow", "fore_l", (hx + 1.5, hy - 5.6, hz + 4.0), hidden=True)
    g = Geo().blob((hx + 1.5, hy - 5.8, hz + 4.0), (3.8, 0.4, 4.6), p=3.0)
    rig.part("tablet_glow", g, glow=W.MINT_CORE, outline=0.8, outline_hex=W.MINT)
    rig.joint("tool", "hand_r", HR)
    _tool(rig, "tool")
    mx, my, mz = MUZZLE
    rig.joint("arc", "tool", MUZZLE, hidden=True)
    F.sparks(rig, "tool", MUZZLE, name="arc", size=0.7, seed=7)
    rig.track("muzzle", "tool", MUZZLE)
    KI.loose(rig, "tool_loose", HR, lambda j: _tool(rig, j))
    FW.wave_trooper(rig, helmet_kind="hardhat", team_greave=True)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the white back plate of the cuirass, below the shoulder (the arm already carries the troop's own light
    stripe), the hardlight fin rising from the crown of the helmet and swept back, the hardlight ribbons from the
    back of the helmet"""
    rig.mark_spot_at("token", "torso", -9.0, 28.0, 8.0, 4, "stripe")
    rig.mark_spot("crest", "head", (2.0, -2.0, 62.8), 14.0, 7, "fin")
    rig.mark_spot_at("motion", "head", -8.0, 48.0, 19.0, 10, "hardlight", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face): the team hard hat, the near shoulder
    pad, the white faulds, the near thigh, the near team greave (the zapper arm hides the chest plate)."""
    rig.damage_spot_at("hat", "head", -3.0, 59.0, 5.5, "metal", team=True)
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("faulds", "hips", -5.0, 16.0, 5.0, "metal")
    rig.damage_spot_at("thigh", "thigh_r", 1.0, 13.0, 5.0, "cloth")
    rig.damage_spot("greave", "shin_r", (1.9, -F.LEG_Y - 4.2, 8.6), 5.0, "metal", team=True, normal=(0, -1, 0))


def aim(hand, w, far=None):
    a, f = F.ik2(F.SH, hand)
    pose = F.arm("r", a, f, w, 90.0)
    if far is not None:
        la, lf = F.ik2(F.SH, far)
        pose = merge(pose, F.arm("l", la, lf))
    return pose


LOW = ((7.0, 24.0), 30.0, (8.0, 30.0))
STANCE = merge(aim(*LOW), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths, the zapper riding the breath a beat late; on the second he taps
    # the holo-tablet on his forearm (keys 3-5: it brightens, he checks it with a happy glyph)
    tap = [0.0, 0.0, 0.0, 0.6, 1.0, 0.3][f]

    def extra(ctx):
        # the near hand's fingers (the tool) tap the tablet held up on the far forearm
        return merge(aim((7.0 + 1.0 * tap, 24.0 + 3.0 * tap - 0.3 * ctx["lag"]), 30.0 - 30 * tap + 2 * ctx["lag"],
                         (8.0 + 2 * tap, 30.0 + 3 * tap)), {"head": {"r": -8 * tap}})
    pose = M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f in (4, 5):
        pose["tablet_glow"] = {"show": True}
    if f == 4:
        pose = merge(pose, KF.glyph("g_happy"))
    return pose


SPEED = 81.25
LEGS = KF.legs_ik()
GAIT = KF.jog_gait(LEGS, SPEED, cycle_ms=616)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return aim((4.0, 32.0 + 0.8 * lag), 100.0 - 6 * lag)
    return M.walk_v3(RIG, f, {"torso": {"r": -3.0}}, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0,
                     arms={"l": KF.ArmChain("l")}, arm=32.0, extra=extra, report=report)


# SMALL_MELEE_MS timing (impact on step 6 at 290 of 680 ms), 11 poses; hold 3 loops with 4.
#      read     raise    brace    HOLD     crackle  set      ZAP      kick     settle   lower    low
A_H = [(7, 24), (9, 30), (11, 32), (11, 32), (11, 32), (11, 32), (12, 32), (9, 35), (8, 30), (7, 26), (7, 24)]
A_W = [30, 4, 0, 0, 0, 0, 0, 34, 14, 26, 30]
A_TR = [-2, -4, -6, -7, -7, -7, -4, 6, 0, -2, -2]
A_BX = [0.0, 0.5, 0.5, 0.8, 0.8, 1.0, 0.0, -3.0, -1.0, 0.0, 0.0]
A_EYES = ["eyes", "g_angry", "g_squint", "g_squint", "g_squint", "g_squint", "g_wide", "g_happy", "eyes", "eyes", "eyes"]


# aimed zaps (queue item 44, ageborn_art/aimed.py; W4): the Pulse Trooper's rule, a turn of `turn` degrees up raises
# the zapper toward the cheek and leans the torso back; the far hand keeps its brace on the tool
AIM_LEAN = 0.22           # torso r per degree of turn (positive leans back)
AIM_RISE = 0.10           # hand z per degree up (torso space, lu)
AIM_DRAW = 0.05           # hand x per degree up (drawn back toward the shoulder)
AIM_HEAD = 0.30           # head r per degree, on top of the torso's lean
#        read raise brace HOLD  crk   set   ZAP   kick  settle lower low
AIM_W = [0.0, 0.35, 0.75, 1.0, 1.0, 1.0, 1.0, 0.85, 0.5, 0.2, 0.0]


def _a_pose(f, turn=0.0):
    up = max(0.0, turn)
    dw = turn - AIM_LEAN * turn                     # the tool's turn in torso space (the torso's lean taken out)
    hx, hz = A_H[f][0] - AIM_DRAW * up, A_H[f][1] + AIM_RISE * up
    c, s = math.cos(math.radians(dw)), math.sin(math.radians(dw))
    far = (hx + 4.0 * c - 1.0 * s, hz + 4.0 * s + 1.0 * c) if 1 <= f <= 7 else (8.0, 30.0)
    pose = merge(aim((hx, hz), A_W[f] + dw, far), {
        "torso": {"r": A_TR[f] + AIM_LEAN * turn}, "head": {"r": A_TR[f] - 2 + AIM_HEAD * turn},
        "thigh_r": {"r": [0, 8, 12, 14, 14, 14, 12, 6, 2, 0, 0][f]}, "thigh_l": {"r": [0, -8, -12, -14, -14, -14, -16, -12, -4, 0, 0][f]},
        "arc": {"show": f in (3, 5, 6)},
    }, M.body_about((0, 0, 22), x=A_BX[f], z=[0, -0.5, -1, -1.4, -1.2, -1.5, -0.8, 0.4, 0, 0, 0][f]))
    if f == 4:
        pose["body"]["x"] += 0.35
    return KI.ground_feet(RIG, merge(pose, KF.glyph(A_EYES[f])), LEGS)


def _charge(r=(4.0, 7.0)):
    return [{"kind": "rings", "joint": "tool", "point": MUZZLE, "radii_lu": r, "a0": -80.0, "a1": 80.0,
             "color": W.MINT_CORE}]


def _zap(seed):
    return [{"kind": "burst", "joint": "tool", "point": MUZZLE, "r0_lu": 5.0, "r1_lu": 11.0, "n": 6, "a0": -70.0,
             "arc": 140.0, "color": W.MINT_CORE}]


def _attack_clip():
    ov = {3: _charge(), 4: _charge((5.0, 8.5)), 5: _charge((5.5, 9.0)), 6: _zap(171)}
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, extra={"holdStep": 3, "holdLoop": [3, 4]})


#      read     drop     hip      HOLD     crackle  set      ZAP      kick     blow     lower    low     (B: hip zap and tap)
B_H = [(7, 24), (8, 21), (9, 20), (9, 20), (9, 20), (9, 20), (10, 20), (8, 24), (9, 34), (7, 26), (7, 24)]
B_W = [30, 10, 4, 4, 4, 4, 4, 30, 80, 26, 30]
B_TR = [-2, 2, 6, 8, 8, 8, 6, 10, 0, -2, -2]


def _b_pose(f):
    if f in (0, 10):
        return _a_pose(f)
    far = (10.0, 31.0) if 2 <= f <= 6 else (8.0, 30.0)
    pose = merge(aim(B_H[f], B_W[f], far), {
        "torso": {"r": B_TR[f], "rz": 10.0 if 2 <= f <= 6 else 0.0}, "head": {"r": -10.0 if 2 <= f <= 5 else 0.0},
        "arc": {"show": f in (3, 5, 6)}, "tablet_glow": {"show": f in (3, 4, 5)},
    }, M.body_about((0, 0, 22), z=[0, -2, -3.5, -4, -4, -4, -3.5, -2, -1, 0, 0][f]))
    if f == 4:
        pose["body"]["x"] = pose["body"].get("x", 0.0) + 0.3
    g = ["eyes", "g_angry", "g_squint", "g_squint", "g_squint", "g_squint", "g_wide", "g_hurt", "g_happy", "eyes", "eyes"][f]
    return KI.ground_feet(RIG, merge(pose, KF.glyph(g)), LEGS)


def _attack_b():
    ov = {3: _charge(), 4: _charge((5.0, 8.5)), 5: _charge((5.5, 9.0)), 6: _zap(172)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, reuse={0: ("attack", 0), 10: ("attack", 10)}, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 light: knocked back and down, the zapper kicks up in his fist
    def recoil(a):
        up = max(a, 0)
        return aim((7.0 - 2 * up, 24.0 + 3 * up), 30.0 + 30 * a, (8.0, 30.0))
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die (C1, C10): deaths_v3 "d3.rock", the age's only sit-and-roll. Zapped, he totters back and sits down hard, the
# zapper jolting out of his fist on the sit (it clatters down beside him); he rolls back onto his shoulders with the
# boots in the air, rocks a little way forward and sinks back to rest on his back. The rock decays as the Drum
# Shaman's does (push 20): the library's last key sits him up to 46 degrees on nothing
DIE_NAME = "d3.rock"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_OVER = {6: dict(r=50.0, q=0.02), 7: dict(r=61.0, q=-0.03)}
DIE_CZ, DIE_LIE = 27.0, 11.0
DIE_DZ = [0.0, 0.5, -0.6, -0.1, -6.0, -9.6, -5.8, -7.4]      # settles each pose on the ground (measured)
TOOL_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=3, start=(8.0, -6.0), v0=(40.0, 70.0), floor_z=-15.4,
                         r0=-20.0, spin_dps=-420.0, g=1600.0, bounce=0.25, lie_at=-90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"body": {"z": DIE_DZ[kk]}}
        if TOOL_FALL[kk] is not None:
            x, z, r = TOOL_FALL[kk]
            out.update({"tool": {"hide": True}, "tool_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return D3.biped(k, DIE_NAME, {"torso": {"r": -2.0}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    face=KF.death_face, over=DIE_OVER)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU, over=DIE_OVER)
    ov = {D3.contact_pose(DIE_NAME): [M.ground_dust(land, size_lu=8.0, seed=73, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov,
                       over=DIE_OVER, fall_from=2)   # the hard sit starts on step 2 (the WP4 ask for d3.rock)


def clips():
    attack = _attack_clip()
    # aimed up about 45 and 70 degrees at flyers (the Overclock Engineer hits air; they go to the extras sheet)
    aimed = AIMED.variants(RIG, attack, _a_pose, AIM_W, aims=("up45", "up70"))
    for v in aimed:
        AIMED.check_timing(attack, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed
    return M.check_variants(M.check_contract_v2(cl, attack_ms=680, attack_impact_at=0.4265))
