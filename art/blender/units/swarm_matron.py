"""Swarm Matron: Cosmic Age epic Summoner (CONTENT_PLAN 5.8, X0 M3). A six-legged void brood mother, ~70 lu.

Look (A11, Cosmic palette): a big alien insect: a raised violet chitin thorax with star-white plates, a head with a
dark face mask and two big light violet glyph eyes that act, curved star-white mandibles and two feelers; six
jointed violet legs (the far three darker) on pointed star-white feet; a huge bulbous team egg sac at the back
with a star-white band and glowing mint eggs that pulse. Swarmlings hatch from the sac (the game spawns them).

"A viewer expects a brood queen bug: a creepy six-legged scuttle, it rears up and spits a glob, and its egg sac
throbs."

Animation (ANIM_SPEC G4/G7 multi-leg scuttle at card 60 x 1.25 = 75 lu/s: a tripod gait, 8 frames in 720 ms, the
legs by IK with planted feet):
  idle      item 57 C4: two uneven breaths, the sac throbs a beat late, the mandibles click, the feelers twitch
  walk      tripod scuttle: three legs down at a time, the body bobbing and swaying, the sac wobbling a beat late
  attack    REAR AND SPIT: rears up on the back legs with the front legs raised and the head back (the held
            extreme), then snaps forward and spits a glob (the mouth flash)
  attack_b  LOW LUNGE SPIT: crouches low with the head pulled in (the held extreme), then lunges forward along the
            ground and spits low
  hit       item 57 C3 (light table): a hard jolt with the legs splaying, eyes > <
  die       item 57 C2 (heavy.m table): rolls over toward the viewer onto her back, rocks once, the legs curl
            in, X eyes

W4 (the detail standard): the team egg sac in segments (team-dark rings), the violet thorax's segment seams, a
seam down the star-white back plate and round the head behind the mask; beast damage spots (scuffs on the chitin and
the sac, a breath puff). Aimed at flyers (queue item 44): both spits up about 45 and 70 degrees, hand-posed like W2's
Friar (kit_bronze_detail.aimed_hand, solved on the head's facing on the frame before the spit, where the glob is last
drawn); aimdata.SPEC gives the variants their aimDeg.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import gait as GK
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_cosmic_wave as CW
from ageborn_art import kit_future as KF
from ageborn_art import moves as M
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge
from ageborn_art.colors import scale as darker
from ageborn_art.geometry import Geo
from ageborn_art import face as FC
from units import futcos_w4 as FW

SLUG = "swarm_matron"
GAIT_NAME = "walker"
NAME = "Swarm Matron"
HEIGHT_LU = 72
YAW_DEG = -14.0
CANVAS = (420, 320)
FEET = (190, 286)
ANCHORS = {"head": (24, 62), "hitCenter": (0, 34), "muzzle": (40, 44)}
NO_RETIME = True

# W4 detail standard (look.py)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.6
LOOK_SHADE = FW.SHADE_SOLDIER
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.45)
MATERIAL_KINDS = FW.kinds_cosmic({darker(CW.VIOLET, 0.78): "polymer", darker(CW.VIOLET_DK, 0.78): "polymer",
                                  darker(CW.STAR, 0.78): "ceramic"})

HULL_Z = 34.0
HIP_Z = 32.0
THIGH, SHIN = 20.0, 26.0
LEG_X = {"fr": 12.0, "mr": 0.0, "br": -12.0, "fl": 11.0, "ml": -1.0, "bl": -13.0}
LEG_Y = {"fr": -9.0, "mr": -10.0, "br": -9.0, "fl": 9.0, "ml": 10.0, "bl": 9.0}
FOOT_X = {"fr": 34.0, "mr": 6.0, "br": -30.0, "fl": 32.0, "ml": 4.0, "bl": -32.0}
GROUND = 1.5
HEAD = (24.0, 0.0, 46.0)
MOUTH = (34.0, -3.0, 40.0)
TRIPOD = {"fr": 0.0, "ml": 0.0, "br": 0.0, "fl": 0.5, "mr": 0.5, "bl": 0.5}


def _leg(rig, n):
    x, y = LEG_X[n], LEG_Y[n]
    far = n.endswith("l")
    sh = (lambda c: darker(c, 0.78)) if far else (lambda c: c)
    rig.joint(f"thigh_{n}", "hull", (x, y, HIP_Z))
    rig.joint(f"shin_{n}", f"thigh_{n}", (x, y, HIP_Z - THIGH))
    # modelled straight down (the IK bends the knee high and out, an insect leg)
    g = Geo().sphere((x, y, HIP_Z), 3.4, cuts=3)
    g.capsule((x, y, HIP_Z), (x, y, HIP_Z - THIGH), 2.8, 2.4)
    rig.part(f"thigh_{n}", g, sh(CW.VIOLET), finish="gloss", outline_hex=CW.VIOLET_DK)
    g = Geo().sphere((x, y, HIP_Z - THIGH), 2.8, cuts=3)
    g.capsule((x, y, HIP_Z - THIGH), (x, y, HIP_Z - THIGH - SHIN + 3.0), 2.2, 1.4)
    rig.part(f"shin_{n}", g, sh(CW.VIOLET_DK), finish="gloss")
    g = Geo().blob((x, y, HIP_Z - THIGH - SHIN + 2.0), (1.8, 2.0, 3.6), p=2.4, taper=(1.0, 0.4))
    rig.part(f"shin_{n}", g, sh(CW.STAR), finish="gloss", outline_hex=CW.STAR_TRIM)
    rig.track(f"_foot_{n}", f"shin_{n}", (x, y, HIP_Z - THIGH - SHIN))


RIG = None


def build(rig):
    global RIG
    RIG = rig
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("hull", "body", (0, 0, HULL_Z))
    for n in ("bl", "ml", "fl"):
        _leg(rig, n)
    # the egg sac at the back (team), a star-white band and mint eggs
    rig.joint("sac", "hull", (-14.0, 0, HULL_Z + 2.0))
    g = Geo().blob((-24.0, 0, HULL_Z + 8.0), (18.0, 15.0, 15.0), p=2.2, taper=(0.9, 1.1))
    rig.part("sac", g, team=True)
    g = Geo().lathe([(15.4, -1.2), (15.9, -0.6), (15.9, 0.6), (15.4, 1.2)], (-18.0, 0, HULL_Z + 8.0),
                    (-17.0, 0, HULL_Z + 8.0), segs=28)
    rig.part("sac", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
    g = Geo()
    for x, z, r in ((-30.0, HULL_Z + 12.0, 2.4), (-26.0, HULL_Z + 3.0, 2.0), (-34.0, HULL_Z + 5.0, 1.8), (-22.0, HULL_Z + 16.0, 1.8)):
        g.sphere((x, -14.2, z), r, cuts=3)
    rig.part("sac", g, glow=CW.MINT, outline=0.8, outline_hex="#1C8A6A")
    # the thorax: violet chitin with star-white plates
    g = Geo().blob((4.0, 0, HULL_Z + 4.0), (16.0, 10.0, 9.0), p=2.4, taper=(0.9, 1.1))
    rig.part("hull", g, CW.VIOLET, finish="gloss", outline_hex=CW.VIOLET_DK)
    g = Geo().blob((4.0, 0, HULL_Z + 8.0), (13.0, 10.6, 5.0), p=2.6)
    g.clip((0, 0, HULL_Z + 7.0), (0, 0, -1))
    rig.part("hull", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
    g = Geo().blob((4.0, 0, HULL_Z + 12.6), (8.0, 6.0, 1.6), p=2.6)
    rig.part("hull", g, team=True, outline=0.6)
    # the head on a neck joint: a dark face mask with glyph eyes, mandibles and feelers
    rig.joint("head", "hull", (16.0, 0, HULL_Z + 6.0))
    hx, hy, hz = HEAD
    g = Geo().blob(HEAD, (10.0, 9.0, 8.0), p=2.3)
    rig.part("head", g, CW.VIOLET, finish="gloss", outline_hex=CW.VIOLET_DK)
    mask = Geo().blob((hx + 4.0, -1.0, hz + 0.6), (6.4, 8.6, 5.6), p=2.6)
    KF.visor_face(rig, "head", [mask], (hx + 8.4, hz + 1.4), eye_dx=(0.0, 4.2), eye_rx=2.4, eye_rz=3.0,
                  color=KC.VIO_EYE, core=K.VIOLET_CORE, yaw_deg=YAW_DEG)
    rig.part("head", mask, CW.VOID, finish="gloss", outline_hex=CW.VOID_DK)
    for i, y in enumerate((-5.0, 5.0)):
        rig.joint(f"mand{i}", "head", (hx + 7.0, y, hz - 4.0))
        g = Geo().capsule((hx + 7.0, y, hz - 4.0), (hx + 12.0, y * 0.6, hz - 8.0), 1.6, 0.8)
        g.capsule((hx + 12.0, y * 0.6, hz - 8.0), (hx + 14.0, y * 0.2, hz - 6.0), 0.8, 0.5)
        rig.part(f"mand{i}", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
        rig.secondary(f"feel{i}", "head", (hx + 2.0, y, hz + 6.0), (hx + 8.0, y * 1.4, hz + 18.0), max_deg=22, gain=1.4)
        g = Geo().capsule((hx + 2.0, y, hz + 6.0), (hx + 6.0, y * 1.3, hz + 14.0), 0.8, 0.6)
        g.capsule((hx + 6.0, y * 1.3, hz + 14.0), (hx + 12.0, y * 1.5, hz + 17.0), 0.6, 0.5)
        rig.part(f"feel{i}", g, CW.VIOLET_DK, outline=0.6)
        g = Geo().sphere((hx + 12.4, y * 1.5, hz + 17.2), 1.4, cuts=2)
        rig.part(f"feel{i}", g, glow=CW.MINT, outline=0.5, outline_hex="#1C8A6A")
    rig.track("muzzle", "head", MOUTH)
    rig.joint("glob", "head", MOUTH, hidden=True)
    g = Geo().sphere(MOUTH, 2.6, cuts=3)
    rig.part("glob", g, glow=CW.MINT, outline=0.8, outline_hex="#1C8A6A")
    K.star_burst(rig, "head", (MOUTH[0] + 1.6, MOUTH[1], MOUTH[2]), size=1.0, name="flash")
    K.sparks(rig, "hull", (6.0, -11.0, HULL_Z + 6.0), color=CW.MINT, size=1.0, name="sparks", seed=6)
    for n in ("br", "mr", "fr"):
        _leg(rig, n)
    rig.track("clubHead", "head", MOUTH)
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _detail(rig):
    """W4: the egg sac in segments (four team-dark rings) with three more eggs, the thorax's segment seams, a seam down
    the back plate, a seam round the head behind the mask (char space; every point laid on its blob's camera side, the
    tapered ones by kit_bronze_detail.blob_y: r28 cast them at fixed depths, and the safe decals cut a third of them)."""
    sc_, sr, st = (-24.0, 0, HULL_Z + 8.0), (18.0, 15.0, 15.0), (0.9, 1.1)
    sac = FC.Face(rig, "sac", [Geo().blob(sc_, sr, p=2.2, taper=st)], yaw_deg=YAW_DEG)
    FW.folds(rig, "sac", sac, [[FW.sc(sac, x, z, KD.blob_y(sc_, sr, x, z, p=2.2, taper=st))
                                for z in (HULL_Z + 18.0, HULL_Z + 13.0, HULL_Z + 8.0, HULL_Z + 3.0, HULL_Z - 2.0)]
                               for x in (-18.6, -24.4, -30.2, -36.0)], w=1.0, team=True)
    g = Geo()
    for x, z, r in ((-27.4, HULL_Z + 9.0, 1.5), (-33.0, HULL_Z + 14.6, 1.4), (-21.6, HULL_Z + 8.4, 1.3)):
        g.sphere((x, KD.blob_y(sc_, sr, x, z, p=2.2, taper=st) + 0.5 * r, z), r, cuts=3)
    rig.part("sac", g, glow=CW.MINT, outline=0.8, outline_hex="#1C8A6A")
    tc, tr, tt = (4.0, 0, HULL_Z + 4.0), (16.0, 10.0, 9.0), (0.9, 1.1)
    th = FC.Face(rig, "hull", [Geo().blob(tc, tr, p=2.4, taper=tt)], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "hull", th, [[FW.sc(th, xx, z, KD.blob_y(tc, tr, xx, z, p=2.4, taper=tt))
                                      for xx, z in ((x, HULL_Z + 6.6), (x + 0.6, HULL_Z + 1.0), (x, HULL_Z - 3.4))]
                                     for x in (-3.0, 10.0)], fill=FW.LINE_ON_VIOLET, w=1.0)
    pc, pr = (4.0, 0, HULL_Z + 8.0), (13.0, 10.6, 5.0)
    bp = FC.Face(rig, "hull", [Geo().blob(pc, pr, p=2.6)], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "hull", bp, [[FW.on_blob(bp, pc, pr, 4.0, HULL_Z + 11.0, p=2.6),
                                      FW.on_blob(bp, pc, pr, 4.6, HULL_Z + 7.4, p=2.6)]], fill=FW.LINE_ON_STAR, w=1.0)
    hx, hy, hz = HEAD
    hr = (10.0, 9.0, 8.0)
    hf = FC.Face(rig, "head", [Geo().blob(HEAD, hr, p=2.3)], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "head", hf, [[FW.on_blob(hf, HEAD, hr, x, z, p=2.3) for x, z in
                                      ((hx - 2.0, hz + 6.6), (hx - 3.4, hz), (hx - 2.0, hz - 6.0))]],
                   fill=FW.LINE_ON_VIOLET, w=0.9)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the flank of the egg sac; the crystal shards on the brow; the crystal chimes hanging from the harness behind
    the head"""
    rig.mark_spot_at("token", "sac", -22.0, 42.0, 8.5, 4, "stud")
    rig.mark_spot("crest", "head", (22.0, -2.0, 52.0), 16.0, 7, "shards")
    rig.mark_spot_at("motion", "head", 16.0, 46.0, 18.0, 10, "chimes", turn=-40, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, beast: scuffs on the chitin and the sac, no blood; a breath puff when
    tired): the team egg sac (its largest team field, r 8), the violet thorax, the violet head; breath at the mouth."""
    rig.damage_spot("sac", "sac", (-27.0, -14.6, HULL_Z + 8.0), 8.0, "hide", team=True, normal=(-0.1, -1, 0))
    rig.damage_spot("thorax", "hull", (2.0, -9.8, HULL_Z + 3.0), 5.0, "hide", normal=(0, -1, 0))
    rig.damage_spot("head", "head", (HEAD[0] - 6.0, -7.6, HEAD[2] + 2.0), 5.0, "hide", normal=(-0.3, -0.9, 0.3))
    rig.damage_spot("breath", "head", MOUTH, 4.0, "breath", kind="emit", normal=(0.8, -0.4, 0.2))


LEGS = {n: GK.Leg(f"thigh_{n}", f"shin_{n}", (LEG_X[n], LEG_Y[n], HIP_Z - THIGH - SHIN), bend=(-1.0 if n[0] == "f" else 1.0)) for n in LEG_X}


def stand(dx=0.0, spread=0.0):
    return {n: (LEGS[n], FOOT_X[n] + (spread if n.startswith("f") else (-spread if n.startswith("b") else 0.0)) + dx,
                GROUND, 0.0) for n in LEGS}


def _pose(p, dx=0.0, spread=0.0):
    return GK.solve(RIG, p, stand(dx, spread))


def _idle(f):
    # item 57 C4 (the idle table's two uneven breaths, moves.IDLE_V3_KEYS): the hull settles and lifts on the legs, the
    # sac throbbing a beat late; on the second breath the mandibles click twice and the feelers twitch, a blink
    c, sh, acc = M.IDLE_V3_KEYS[f]
    lag = M.IDLE_V3_KEYS[f - 1][0]
    click = [0, 0, 0, 14, 0, 10][f]
    pose = {"hull": {"z": -1.0 * c, "r": 0.8 * sh}, "sac": {"s": 1.0 + 0.05 * lag},
            "mand0": {"r": click}, "mand1": {"r": -click}, "head": {"r": 2 * lag},
            "feel0": {"r": 10 * max(0.0, acc)}, "feel1": {"r": -8 * max(0.0, acc)}}
    pose = merge(pose, KF.glyph("g_blink" if f == 1 else "eyes"))
    return _pose(pose)


SPEED = 75.0
GAIT = GK.Gait(8, 720, SPEED, GK.quad_feet(LEGS, TRIPOD, x_off={n: FOOT_X[n] - LEG_X[n] for n in LEGS}, ground=GROUND),
               0.5, yaw_deg=YAW_DEG, scale=1.0, lift=7.0, reach=1.0, toe_off=0.0, heel_strike=0.0, lift_peak=0.45)


def _walk(f, report=None):
    def extra(ctx):
        p = ctx["p"]
        return merge({"sac": {"r": 3.0 * math.sin(p - 1.2), "s": 1.0 + 0.03 * math.sin(2 * p - 1.0)},
                      "head": {"r": 3.0 * math.sin(2 * p - 0.6)}, "hull": {"rz": 1.0 * math.sin(p)}},
                     KF.glyph("eyes"))
    return GK.quad_walk(RIG, f, GAIT, {}, trunk="hull", base_z=-1.5, bob=4.6, beats=2, pitch=1.0, roll=2.0,
                        extra=extra, report=report)


# -- attack: rear and spit (800 ms, the glob leaves at 400 ms = 0.5) -------------------------------------
ATTACK_MS = [60, 80, 100, 160, 100, 100, 80, 60, 60]
ATTACK_IMPACT = 4
A_HR = [0, 8, 16, 18, -6, -4, 0, 0, 0]
A_HZ = [0, 2, 4, 5, -1, 0, 0, 0, 0]
A_HD = [0, 10, 18, 20, -14, -8, -2, 0, 0]
A_X = [0, -1, -2, -2.5, 3, 2, 1, 0, 0]
A_EYES = ["eyes", "g_angry", "g_angry", "g_squint", "g_wide", "g_angry", "eyes", "eyes", "eyes"]


def _attack_pose(f, hr, hz, hd, hx, eyes, glob=True):
    pose = {"hull": {"r": hr, "z": hz, "x": hx}, "head": {"r": hd}, "sac": {"s": 1.0 + (0.06 if f in (2, 3) else 0.0)},
            "mand0": {"r": 20 if f in (2, 3) else (-6 if f == 4 else 0)}, "mand1": {"r": -20 if f in (2, 3) else (6 if f == 4 else 0)},
            "glob": {"show": glob and f in (2, 3)}, "flash": {"show": f == 4}}
    return merge(pose, KF.glyph(eyes))


# aimed spits (queue item 44): a turn of `turn` degrees up rears the thorax by AIM_REAR of it and tips the head by the
# rest; the legs stay planted (GK.solve)
AIM_REAR = 0.4
AIM_W = [0.0, 0.3, 0.7, 1.0, 1.0, 0.7, 0.3, 0.0, 0.0]


def _a_pose(f, turn=0.0):
    pose = _attack_pose(f, A_HR[f] + AIM_REAR * turn, A_HZ[f], A_HD[f] + (1.0 - AIM_REAR) * turn, A_X[f], A_EYES[f])
    # the front pair lifts off the ground while it rears
    t = stand(A_X[f] * 0.0)
    if f in (1, 2, 3):
        up = [0, 6, 12, 14][f]
        for n in ("fr", "fl"):
            leg, x, z, a = t[n]
            t[n] = (leg, x - 2.0, z + up, a)
    return GK.solve(RIG, pose, t)


def _attack_clip():
    ov = {3: CW.rings_fx("head", MOUTH, (5.0, 8.0), CW.MINT_CORE, -70.0, 70.0),
          4: CW.fire_fx("head", MOUTH, CW.MINT_CORE, r=(6.0, 11.0), a0=-40.0) + CW.dust_fx(30.0, 441, size=5.0)}
    return M.clip("attack", [_a_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  extra={"holdStep": 3})


B_HR = [0, -4, -8, -9, 4, 2, 0, 0, 0]
B_HZ = [0, -4, -7, -8, -4, -2, 0, 0, 0]
B_HD = [0, -8, -14, -16, 8, 4, 0, 0, 0]
B_X = [0, -2, -4, -5, 6, 4, 1, 0, 0]


def _b_pose(f, turn=0.0):
    if f in (0, 8):
        return _a_pose(f)
    pose = _attack_pose(f, B_HR[f] + AIM_REAR * turn, B_HZ[f], B_HD[f] + (1.0 - AIM_REAR) * turn, B_X[f], A_EYES[f])
    return _pose(pose, spread=2.0 if f in (2, 3) else 0.0)


def _attack_b():
    ov = {3: CW.rings_fx("head", MOUTH, (5.0, 8.0), CW.MINT_CORE, -70.0, 70.0),
          4: CW.fire_fx("head", MOUTH, CW.MINT_CORE, r=(6.0, 11.0), a0=-20.0) + CW.dust_fx(36.0, 442, size=6.0)}
    return M.clip("attack_b", [_b_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse={0: ("attack", 0), 8: ("attack", 8)}, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light (the hit table's amounts, no stretch): a hard jolt back with the legs splaying, the sac a beat
    # behind
    h = M.HIT_V2["light"]
    a = h["amt"][k] * h["gain"]
    lag = h["amt"][k - 1] * h["gain"] if k else 0.0
    return _pose(merge({"hull": {"x": -3.5 * a, "r": 5.0 * a}, "sparks": {"show": k == 0},
                        "sac": {"s": 1.0 + 0.08 * lag}},
                       KF.glyph("g_hurt" if k in (0, 1) else ("g_angry" if k == 2 else "eyes"))), spread=2.0 * max(a, 0))


# die (C2): the heavy.m table (the blow lands a step late, the body drops, a slow settle), her own flop: the legs
# buckle on the struck side, she rolls over toward the viewer at most 30 degrees a step, lands on her back (contact,
# squash, dust), rocks once and settles belly up with the legs curling in, X eyes
DIE_NAME = "heavy.m"
ROLL = [0.0, -15.0, -45.0, -75.0, -105.0, -135.0, -164.0, -168.0]   # (push 21: stops short of belly-up, the team shell stays in view)
DIE_Z = [0.0, 2.0, 1.0, -3.0, -8.0, -11.0, -12.0, -12.0]
DIE_Q = [-0.06, 0.03, 0.0, 0.0, -0.14, 0.04, -0.03, -0.02]
DIE_DZ = [0.0, 0.0, 5.9, -9.1, -8.5, 4.5, 9.6, 9.7]      # settles each pose on the ground (measured)
DIE_PATH = [dict(rx=r) for r in ROLL]


def _die(k):
    t = min(1.0, k / 4.0)
    pose = merge(M.body_about((0, 0, HULL_Z), x=-6 * t, z=DIE_Z[k] + DIE_DZ[k], rx=ROLL[k], q=DIE_Q[k]),
                 {"sac": {"s": 1.0 - 0.1 * t}, "mand0": {"r": 20 * t}, "mand1": {"r": -20 * t},
                  "sparks": {"show": k in (0, 2)}, "feel0": {"r": -30 * t}, "feel1": {"r": 30 * t}})
    g = ["g_hurt", "g_wide", "g_spiral", "g_spiral", "eyes_x", "eyes_x", "eyes_x", "eyes_x"][k]
    if k <= 1:
        # struck and buckling: still on her feet (the legs solved onto the ground)
        return _pose(merge(pose, KF.glyph(g)), spread=3.0 * k)
    # the legs curl up toward the body as she rolls over, kicking once on the rock
    curl = [0.0, 0.2, 0.4, 0.6, 0.8, 0.7, 1.0, 1.0][k]
    for n in LEG_X:
        pose[f"thigh_{n}"] = {"r": (30 if n.startswith("f") else -30 if n.startswith("b") else 0) * curl}
        pose[f"shin_{n}"] = {"r": 70 * curl}
    return merge(pose, KF.glyph(g))


def _die_clip():
    c = M.DIE_SEQS[DIE_NAME][M.table("die", DIE_NAME)["contact"]]
    ov = {c: [M.ground_dust(-6.0, size_lu=12.0, seed=98, puffs=4, spread=1.8, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=-6.0, path=DIE_PATH,
                      overlays=ov)


def clips():
    rr = {0: ("attack", 0), 8: ("attack", 8)}  # noqa: F841 (B reuses A's read and settle frames)
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (the extras sheet), solved on the head's facing on the frame before
    # the spit (aimdata's release "before": the glob is last drawn there)
    rel = ATTACK_IMPACT - 1
    aimed = (KD.aimed_hand(RIG, attack, _a_pose, AIM_W, "head", (1.0, 0.0, 0.0), release=rel) +
             KD.aimed_hand(RIG, attack_b, _b_pose, AIM_W, "head", (1.0, 0.0, 0.0), release=rel))
    for v in aimed:
        AIMED.check_timing(attack_b if v.name.startswith("attack_b_") else attack, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "walker"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed
    return M.check_variants(M.check_contract_v2(cl, attack_ms=800, attack_impact_at=0.5))
