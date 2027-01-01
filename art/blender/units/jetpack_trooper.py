"""Jetpack Trooper: Future Age epic air gunship (CONTENT_PLAN 5.7). Beam rifle and a jetpack, ~70 lu.

Look (A11, Future palette): a trooper in glossy white armour over a charcoal suit, the Pulse Trooper
helmet with a team cap and crest over a dark visor (mint eyes that act), flight goggles pushed up on
the brow and a breathing hose to the pack (item 55 audit 2, art-7: the Future troopers wore one helmet), a team chest plate with the hex,
team shoulder pads and shin guards, and a big white jetpack with two team thruster pods and long
white-mint exhaust flames. He carries a sleek beam rifle with a magenta muzzle ring. Flyers are authored
with the origin at their lowest point (the boot tips); the battle view lifts air units to their altitude.

"A viewer expects a rocketeer: hovers with legs dangling, braces in the air and fires, the recoil pushing
him back; flames pulse."

Animation (ANIM_SPEC G8 fly, the odometer at 80 x 1.25 = 100 lu/s; the hover bob is code motion):
  idle      item 57 C4: the hover on the idle table's two breaths, legs dangling and kicking, flames pulse
  walk      flight: leaning 20 degrees forward, legs trailing back, the flames swept back and pulsing
  attack    BRACED AIR SHOT: tucks his knees, shoulders the rifle (the held extreme), one beam, the
            recoil drifts him back with the legs swinging forward
  attack_b  DIVE STRAFE: pitches nose-down 25 degrees with the rifle low at the hip (the held extreme),
            fires down the lane, the flames flare
  hit       item 57 C3 (light table): a tilt and a drop, the legs flail
  die       item 57 C11 (fall.d8): the pack coughs and dies, he pitches forward and falls face down (the
            runtime drops him), lands on his front with the pack smoking, X eyes
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import face as FC
from ageborn_art import kit_future as KF
from ageborn_art import kit_future_wave as W
from ageborn_art import moves as M
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "jetpack_trooper"
GAIT_NAME = "fly"
NAME = "Jetpack Trooper"
HEIGHT_LU = 70
CANVAS = (320, 290)
FEET = (150, 236)
ANCHORS = {"head": (2, 68), "hitCenter": (0, 34), "muzzle": (50, 32)}
NO_RETIME = True

# the detail standard (art round W4): the white soldiers' lifts; the wave kit's plates in the troopers' off-white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_WHITE
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
SKIN_PALETTE = FW.KIT_TROOPER
MATERIAL_KINDS = FW.kinds_future()

G0 = (4.0, -15.0, 27.0)
FORE = 15.0
MUZZLE = (G0[0] + 48.0, G0[1], G0[2] + 3.6)
PACK = (-13.0, 0.0, 32.0)


def _rifle(rig, j):
    gx, gy, gz = G0
    g = Geo().blob((gx + 12, gy + 1, gz + 3.5), (13.0, 3.0, 3.6), p=3.6)
    g.blob((gx - 6, gy + 1, gz + 2.5), (5.6, 2.4, 3.6), p=3.4, rot=(0, 10, 0))
    g.blob((gx + 0.5, gy + 1, gz - 1.5), (2.2, 2.0, 4.0), p=2.8, rot=(0, -12, 0))
    g.blob((gx + 15, gy + 2, gz - 1.0), (2.0, 1.8, 3.2), p=2.8, rot=(0, -8, 0))
    rig.part(j, g, F.SUIT)
    g = Geo().blob((gx + 18, gy + 1, gz + 6.8), (14.0, 2.6, 2.0), p=3.4)
    g.lathe([(2.6, 0), (2.8, 4), (2.2, 14.0), (0, 14.2)], (gx + 28, gy + 1, gz + 3.5), (gx + 44, gy + 1, gz + 3.5), segs=14)
    rig.part(j, g, FW.GUN_LT, finish="gloss", outline_hex=F.TRIM)              # (W4: the light gun grey)
    g = Geo()
    for x in (gx + 31.0, gx + 36.0):
        g.lathe([(0, -0.3), (2.95, -0.25), (2.95, 0.25), (0, 0.3)], (x, gy + 1, gz + 3.5), (x + 1, gy + 1, gz + 3.5), segs=14)
    g.blob((gx + 18, gy - 1.5, gz + 6.8), (11.0, 0.3, 0.35), p=3.0)                # the rail's seam
    rig.part(j, g, FW.GUN_SEAM, outline=0, highlight=False)
    g = Geo().blob((gx + 12, gy - 2.0, gz + 3.8), (5.0, 0.8, 1.6), p=3.2)
    rig.part(j, g, team=True, outline=0.5)
    g = Geo().lathe([(2.0, 0), (4.2, 0.2), (4.2, 1.6), (2.2, 1.8)], (gx + 44, gy + 1, gz + 3.5), (gx + 47.5, gy + 1, gz + 3.5), segs=16)
    rig.part(j, g, F.MAGENTA)


RIG = None


def build(rig):
    rig.visor_rest = "tall"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="dome", team_greave=True, pack=False, strip=False)
    FW.strip(rig)
    # the jetpack: a white body, two team thruster pods, nozzles and flames
    px, py, pz = PACK
    g = Geo().blob((px, py, pz), (5.6, 9.0, 10.0), p=3.2)
    rig.part("torso", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    for s, y in (("l", 7.5), ("r", -7.5)):
        g = Geo().capsule((px - 3.0, y, pz + 8.0), (px - 3.0, y, pz - 8.0), 3.6)
        rig.part("torso", g, team=True)
        g = Geo().lathe([(3.4, 0), (4.0, 2.2), (2.6, 2.8)], (px - 3.0, y, pz - 9.0), (px - 3.0, y, pz - 11.0), segs=16)
        rig.part("torso", g, F.GUNMETAL, outline=0.6)
        rig.joint(f"jet_{s}", "torso", (px - 3.0, y, pz - 11.0))
        g = Geo().lathe([(3.0, 0), (2.8, 4.0), (1.8, 10.0), (0, 16.0)], (px - 3.0, y, pz - 11.0), (px - 3.0, y, pz - 12.0), segs=14)
        rig.part(f"jet_{s}", g, glow=W.MINT, outline=1.0, outline_hex=W.MINT)
        g = Geo().lathe([(1.6, 0), (1.4, 4.0), (0, 9.0)], (px - 3.0, y - 0.8, pz - 11.2), (px - 3.0, y - 0.8, pz - 12.2), segs=12)
        rig.part(f"jet_{s}", g, glow=W.FROST, outline=0)
    F.puff(rig, "torso", (px - 3.0, -4.0, pz - 16.0), size=1.0, name="smoke", spread=1.2, color="#8A8D96")
    rig.joint("gun", "torso", G0)
    _rifle(rig, "gun")
    rig.track("muzzle", "gun", MUZZLE)
    mx, my, mz = MUZZLE
    rig.joint("flash", "gun", MUZZLE, hidden=True)
    g = Geo().blob((mx + 8.0, my - 1, mz), (8.4, 1.6, 3.2), p=2.0)
    g.blob((mx + 4.0, my - 1, mz + 2.6), (5.6, 1.4, 1.8), p=2.0, rot=(0, -34, 0))
    g.blob((mx + 4.0, my - 1, mz - 2.6), (5.6, 1.4, 1.8), p=2.0, rot=(0, 34, 0))
    rig.part("flash", g, glow=W.MINT, outline=0)
    g = Geo().blob((mx + 5.0, my - 2, mz), (5.0, 1.2, 1.8), p=2.0)
    rig.part("flash", g, glow=F.WHITE, outline=0)
    F.sparks(rig, "torso", (px - 2.0, -9.0, pz + 2.0), color=W.MINT, size=1.0, name="sparks", seed=6)
    # a flyer: the walk speed comes from a sliding odometer, not the soles
    rig.trackers.pop("_foot_l", None)
    rig.joint("odo", "root", (0, 0, 0))
    rig.track("_foot", "odo", (0.0, 0.0, 0.0))
    FW.wave_trooper(rig, helmet_kind="dome", team_greave=True)
    FW.flight_goggles(rig)
    _pack_detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _pack_detail(rig):
    """W4: the jetpack's white body in plates (seams) with chipped edges; team-dark rings round the thruster pods and
    a team-dark seam down each (the pods were two flat team capsules)."""
    px, py, pz = PACK
    pf = FC.Face(rig, "torso", [Geo().blob((px, py, pz), (5.6, 9.0, 10.0), p=3.2)])
    FW.panel_lines(rig, "torso", pf, [[FW.sc(pf, px - 1.0, pz + 9.0, -8.2), FW.sc(pf, px - 1.6, pz + 1.0, -8.8),
                                       FW.sc(pf, px - 1.0, pz - 8.0, -8.2)]], w=0.8)
    FW.wear(rig, "torso", pf, [(*FW.sc(pf, px + 3.4, pz + 8.6, -7.0), 1.2, 0.6), (*FW.sc(pf, px - 4.6, pz - 8.0, -6.8), 1.0, 0.5)])
    for y in (7.5, -7.5):
        g = Geo()
        for z in (pz + 4.0, pz - 3.0):
            g.lathe([(0, -0.35), (3.85, -0.3), (3.85, 0.3), (0, 0.35)], (px - 3.0, y, z), (px - 3.0, y, z + 1), segs=16)
        FW.team_dark(rig, "torso", g)
    kf = FC.Face(rig, "torso", [Geo().capsule((px - 3.0, -7.5, pz + 8.0), (px - 3.0, -7.5, pz - 8.0), 3.6)])
    FW.folds(rig, "torso", kf, [[FW.sc(kf, px - 4.6, pz + 9.6, -10.6), FW.sc(kf, px - 4.6, pz - 9.6, -10.6)]], w=0.7,
             team=True)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the white back plate of the cuirass, below the shoulder (the arm already carries the troop's own light
    stripe), the hardlight fin rising from the crown of the helmet and swept back, the hardlight ribbons from the
    back of the helmet"""
    rig.mark_spot_at("token", "torso", -11.0, 30.0, 7.5, 4, "stripe")
    rig.mark_spot("crest", "head", (2.0, -2.0, 65.8), 21.0, 7, "fin")
    rig.mark_spot_at("motion", "head", -8.0, 48.0, 19.0, 10, "hardlight", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, flyer; never on the face): the team cap, the near pad, the near
    thruster pod, the white faulds, the near greave; smoke from the jetpack once it is hurt (only vehicles burn)."""
    rig.damage_spot_at("cap", "head", -3.0, 58.0, 5.5, "metal", team=True)
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("pod", "torso", -16.0, 30.0, 5.0, "metal", team=True)
    rig.damage_spot_at("faulds", "hips", -5.0, 16.0, 5.0, "metal")
    rig.damage_spot("greave", "shin_r", (1.9, -F.LEG_Y - 4.2, 8.6), 5.0, "metal", team=True, normal=(0, -1, 0))
    rig.damage_spot("jets", "torso", (PACK[0] - 3.0, -7.5, PACK[2] - 11.0), 4.0, "smoke", kind="emit",
                    normal=(0, 0, -1))


def hold(gx, gz, deg):
    return F.hold2("gun", G0, FORE, gx, gz, deg)


def legs(th_r, sh_r, th_l, sh_l, foot=-30.0):
    """Dangling legs (the feet point down: a flyer's boots hang)."""
    return {"thigh_r": {"r": th_r}, "shin_r": {"r": sh_r}, "foot_r": {"r": foot},
            "thigh_l": {"r": th_l}, "shin_l": {"r": sh_l}, "foot_l": {"r": foot - 6}}


def jets(f, k=1.0, sweep=0.0):
    return {"jet_r": {"sz": [1.0, 0.82, 1.12, 0.9, 1.06, 0.86][f % 6] * k, "r": sweep},
            "jet_l": {"sz": [0.9, 1.1, 0.84, 1.05, 0.88, 1.12][f % 6] * k, "r": sweep}}


LOW = (6.0, 25.0, -10.0)
STANCE = merge(hold(*LOW), legs(14, -22, -6, -16), {"body": {"z": 4.0}})


def _idle(f):
    # item 57 C4: the hover on the idle table's two uneven "breaths" (moves.IDLE_V3_KEYS): he sinks as the
    # thrusters ease and rises as they push, the dangling legs swinging a beat late and kicking on the second breath
    # (the weight key leans him), the flames pulsing harder on the rise
    c, sh, acc = M.IDLE_V3_KEYS[f]
    lag = M.IDLE_V3_KEYS[f - 1][0]
    kick = max(0.0, acc)
    pose = merge(STANCE, jets(f, 1.0 - 0.08 * c), legs(14 + 6 * lag + 10 * kick, -22 - 8 * lag - 14 * kick,
                                                       -6 - 6 * lag, -16 + 6 * lag),
                 {"body": {"z": 4.0 - 1.4 * c}, "torso": {"r": 1.5 * lag - 1.2 * sh}, "head": {"r": -1.5 * c}})
    if f == 1:
        pose = merge(pose, KF.glyph("g_blink"))
    return pose


SPEED = 100.0
PULSE = [1.3, 0.85, 1.22, 0.9, 1.3, 0.85, 1.22, 0.9]


def _walk(f):
    p = 2 * math.pi * f / 8
    odo, _, _ = F.walker_cycle(f, 8, SPEED * 0.25, 0.0)
    pose = merge(hold(1.0, 24.0, 28.0), legs(-22 + 6 * math.sin(p), -30 - 8 * math.sin(p - 0.8),
                                             -34 + 6 * math.sin(p + 1.2), -24 - 6 * math.sin(p + 0.4), foot=-20),
                 {"jet_r": {"sz": 1.25 * PULSE[f], "r": 24.0}, "jet_l": {"sz": 1.25 * PULSE[(f + 1) % 8], "r": 24.0},
                  "odo": {"x": odo}}, M.body_about((0, 0, 30), r=-20.0, z=6.0 + 1.0 * math.sin(p)))
    return pose


# the sim fires every 0.6 s: a 600 ms clip, impact at 300 ms
ATTACK_MS = [50, 70, 130, 50, 70, 80, 70, 80]
ATTACK_IMPACT = 4
#     tuck  aim   HOLD  hold2 FIRE  drift drift2 settle
A_G = [(7, 30, -4), (7.5, 34, 0), (7.5, 34, 0), (7.5, 34, 0), (7.5, 34.5, 0), (4, 37, 20), (5, 32, 8), (6, 26, -8)]
A_BX = [0.0, 0.5, 0.8, 0.8, 0.0, -5.0, -3.0, -1.0]
A_R = [2, 4, 6, 6, 4, 10, 6, 2]
A_LEG = [(30, -50, 10, -40), (44, -70, 24, -60), (50, -80, 30, -70), (50, -80, 30, -70), (48, -78, 28, -68),
         (36, -40, 20, -30), (24, -30, 6, -20), (16, -22, -4, -16)]
A_EYES = ["g_angry", "g_angry", "g_squint", "g_squint", "g_wide", "g_hurt", "eyes", "eyes"]


# aimed down at the ground row (queue item 44, ageborn_art/aimed.py; W4): a turn of `turn` degrees (negative: down)
# pitches the body nose-down by AIM_PITCH of it and the rifle by the rest; the head looks down the shot
AIM_PITCH = 0.5
AIM_HEAD = 0.3
#        tuck  aim  HOLD hold2 FIRE drift drift2 settle
AIM_W = [0.0, 0.6, 1.0, 1.0, 1.0, 0.8, 0.5, 0.2]


def _a_pose(f, turn=0.0):
    gx, gz, deg = A_G[f]
    pose = merge(hold(gx, gz, deg + turn - AIM_PITCH * turn), legs(*A_LEG[f]),
                 jets(f, [1.1, 1.2, 1.3, 1.3, 1.4, 1.5, 1.2, 1.0][f], sweep=-10.0),
                 {"flash": {"show": f == 4}}, M.body_about((0, 0, 30), x=A_BX[f], z=4.0, r=A_R[f] + AIM_PITCH * turn))
    if turn:
        pose["head"] = dict(pose.get("head", {}), r=pose.get("head", {}).get("r", 0.0) + AIM_HEAD * turn)
    if f == 3:
        pose["body"]["x"] += 0.35
    return merge(pose, KF.glyph(A_EYES[f]))


B_G = [(5, 26, -6), (3, 22, 6), (2, 21, 8), (2, 21, 8), (2.5, 21, 6), (1, 23, 24), (4, 25, 10), (6, 26, -8)]
B_R = [-8, -18, -25, -25, -24, -16, -8, -2]
B_LEG = [(-10, -30, -24, -20), (-24, -34, -36, -24), (-30, -36, -40, -28), (-30, -36, -40, -28), (-28, -34, -38, -26),
         (-12, -30, -28, -24), (0, -24, -14, -18), (12, -22, -4, -16)]


def _b_pose(f, turn=0.0):
    gx, gz, deg = B_G[f]
    pose = merge(hold(gx, gz, deg + turn - AIM_PITCH * turn), legs(*B_LEG[f], foot=-20),
                 jets(f, [1.2, 1.3, 1.4, 1.4, 1.5, 1.6, 1.3, 1.0][f], sweep=26.0),
                 {"flash": {"show": f == 4}}, M.body_about((0, 0, 30), x=[0, 1, 2, 2, 1, -2, -1, 0][f], z=5.0,
                                                          r=B_R[f] + AIM_PITCH * turn))
    if turn:
        pose["head"] = dict(pose.get("head", {}), r=pose.get("head", {}).get("r", 0.0) + AIM_HEAD * turn)
    if f == 3:
        pose["body"]["x"] += 0.35
    return merge(pose, KF.glyph(A_EYES[f]))


def _ov():
    return {4: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 8.0, "r1_lu": 14.0, "n": 5,
                 "a0": -60.0, "arc": 120.0, "color": W.MINT_CORE}]}


def _hit(k):
    # item 57 C3 light (the hit table's amounts, no stretch): a tilt and a drop in the air, the legs flail, sparks
    h = M.HIT_V2["light"]
    a = h["amt"][k] * h["gain"]
    pose = merge(STANCE, jets(k), legs(14 + 30 * a, -22 - 30 * a, -6 + 20 * a, -16 - 20 * a),
                 {"head": {"r": 14 * a}, "sparks": {"show": k == 0}},
                 M.body_about((0, 0, 30), x=-4.0 * max(a, 0), z=4.0 - 4.0 * max(a, 0), r=16 * a, q=h["q"][k]))
    return merge(pose, KF.glyph("g_hurt" if k <= 1 else ("g_angry" if k == 2 else "eyes")))


# die (C11): the fall.d8 table, the runtime drops the body (motion-runtime C11). The pack is hit: it coughs (sparks,
# the flames gutter), he jerks upright, the flames die and he pitches forward, falling face down with the legs
# trailing and the arms out; he hits the ground on his front (the runtime's squash) with the dead pack smoking on his
# back. Not the drones' tumble: a man falls, arms and legs loose
DIE_NAME = "fall.d8"
DIE_PATH = [dict(x=-2.0, z=0.0, r=8.0), dict(x=-3.0, z=0.0, r=-6.0), dict(x=-2.0, z=0.0, r=-30.0),
            dict(x=0.0, z=0.0, r=-55.0), dict(x=2.0, z=0.0, r=-75.0), dict(x=4.0, z=0.0, r=-90.0),
            dict(x=5.0, z=0.0, r=-84.0), dict(x=5.0, z=0.0, r=-88.0)]
DIE_DZ = [0.0, 0.0, 0.0, 0.0, -6.0, -12.6, -13.6, -13.9]   # the lying poses on the ground (measured; the runtime drops the origin onto it)
GUN_DEG = [-4.0, 10.0, 30.0, 55.0, 72.0, 84.0, 80.0, 84.0]   # the rifle swings up as he pitches over, flat under him
FLAIL = [0.4, 0.2, 0.8, 1.0, 0.9, 0.3, 0.4, 0.0]


def _die(k):
    d = DIE_PATH[k]
    fl = FLAIL[k]
    down = k >= 5
    pose = merge(STANCE, legs(20 + 30 * fl - 14 * down, -20 * fl - 10 + 26 * down, -10 - 24 * fl + 6 * down,
                              -20 + 16 * down, foot=-30.0 + 20 * down), {
        "jet_r": {"s": [0.6, 0.35, 0.15, 0.01, 0.01, 0.01, 0.01, 0.01][k]},
        "jet_l": {"s": [0.5, 0.4, 0.1, 0.01, 0.01, 0.01, 0.01, 0.01][k]},
        "smoke": {"show": k >= 1, "z": 1.5 * min(k, 5)}, "sparks": {"show": k in (0, 2)},
        "arm_l": {"r": 100 * fl + 30 - 60 * down},
        "head": {"r": -10 * fl + 12 * down},
    }, hold(LOW[0], LOW[1], GUN_DEG[k]), M.body_about((0, 0, 30), x=d["x"], z=d["z"] + DIE_DZ[k], r=d["r"]))
    return merge(pose, KF.glyph(["g_hurt", "g_wide", "g_wide", "g_spiral", "g_spiral", "eyes_x", "eyes_x",
                                 "eyes_x"][k]))


def _die_clip():
    c = M.DIE_SEQS[DIE_NAME][M.table("die", DIE_NAME)["contact"]]
    ov = {c: [M.ground_dust(4.0, size_lu=9.0, seed=77, puffs=3, spread=1.3, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=4.0, path=DIE_PATH,
                      overlays=ov)


def clips():
    attack = M.clip("attack", [_a_pose(f) for f in range(8)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=_ov(),
                    extra={"holdStep": 2})
    attack_b = M.clip("attack_b", [_b_pose(f) for f in range(8)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=_ov(),
                      extra={"holdStep": 2})
    # aimed down at the ground row (the Jetpack Trooper flies; both shots; the extras sheet)
    aimed = (AIMED.variants(RIG, attack, _a_pose, AIM_W, aims=("down",)) +
             AIMED.variants(RIG, attack_b, _b_pose, AIM_W, aims=("down",)))
    for v in aimed:
        AIMED.check_timing(attack if v.name.startswith("attack_down") else attack_b, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed
    return M.check_variants(M.check_contract_v2(cl, attack_ms=600, attack_impact_at=0.5))
