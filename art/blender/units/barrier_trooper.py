"""Barrier Trooper: Future Age common infantry, Guard (CONTENT_PLAN 5.7). Hardlight shield and plasma blade,
~70 lu.

Look (A11, Future palette): a broad trooper in glossy white armour over a charcoal suit, the Pulse Trooper
helmet with a team cap and a dark visor (mint eyes that act) behind a white riot faceguard (item 55 audit
2, art-7: the Future troopers wore one helmet), a team chest plate with the hex, big team
shoulder pads and team shin guards. On the far forearm a white emitter bracer projects a tall hardlight
shield: a mint glowing pane between a white top and bottom emitter bar, with a team stripe on each bar.
In the near hand a short plasma blade (a white guard, a mint blade).

"A viewer expects a riot trooper: hunker behind the shield, shove with it, then stab over the rim."

Animation (ANIM_SPEC G1 stomp jog at card 70 x 1.25 = 87.5 lu/s, appendix B shield infantry):
  idle      moves.idle_v3 (item 57 C4): two breaths behind the shield, the pane's rim pulsing on each exhale
  walk      C8 march (G2, no flight) with the shield carried forward on the forearm, the blade low behind the hip
  attack    SHIELD PULSE BASH: pulls the shield back to the chest and hunkers (the held extreme), then rams
            it forward with a ring pulse at the pane (a thrust with the shield)
  attack_b  STAB OVER THE RIM: the blade raised high and back behind the head (the held extreme), then a
            downward stab over the top of the shield (an overhead hit)
  attack_c  GUARD AND CUT: crouched behind the shield with the blade cocked low behind the hip (the held
            extreme), then a rising slash out from under the shield (a rising hit)
  hit       armoured (C3 medium): a dip behind the raised shield, the helmet clanks down, eyes > <
  die       D3 v2 "slump" (C9): sits down hard behind the shield as it sags to the ground, the pane flickering
            out to the bare bars, X eyes
  ready     (C6) the shield squared up, the blade cocked high over its rim
"""
from ageborn_art import kit_future as KF
from ageborn_art import kit_future_wave as W
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_medieval as K
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "barrier_trooper"
GAIT_NAME = "biped"
NAME = "Barrier Trooper"
HEIGHT_LU = 70
CANVAS = (300, 256)
FEET = (130, 222)
ANCHORS = {"head": (2, 68), "hitCenter": (0, 32)}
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
BLADE = 20.0
TIP = (HR[0], HR[1] - 0.6, HR[2] + 5.5 + BLADE)
MID = (HR[0], HR[1] - 0.6, HR[2] + 5.5 + BLADE * 0.45)
PANE = (HL[0] + 6.0, HL[1] - 8.0, HL[2] + 4.0)      # the shield pane centre, far hand space at rest


RIG = None


def build(rig):
    rig.visor_rest = "square"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="dome", team_greave=True, bulk=1.06, strip=False)
    FW.strip(rig)
    rig.joint("shield", "hand_l", HL)
    px, py, pz = PANE
    import math
    YAW = -55.0         # the pane turned toward the camera so its face reads (the Photon Knight buckler does -42)
    ca, sa = math.cos(math.radians(YAW)), math.sin(math.radians(YAW))

    def at(u, v, z):
        """u along the pane normal (forward), v across the pane (toward the far side), z up."""
        return (px + u * ca - v * sa, py + u * sa + v * ca, pz + z)
    rot = (0, 0, YAW)
    # emitter bracer on the forearm and two emitter bars with team stripes
    g = Geo().blob((HL[0] + 1.0, HL[1] - 2.5, HL[2] + 3.0), (3.2, 2.2, 5.0), p=2.6)
    rig.part("shield", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    for dz in (-17.0, 17.0):
        g = Geo().blob(at(0, 0, dz), (2.6, 11.4, 2.0), p=2.8, rot=rot)
        rig.part("shield", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
        g = Geo().blob(at(1.6, 0, dz), (1.4, 8.0, 1.4), p=2.8, rot=rot)
        rig.part("shield", g, team=True, outline=0.4)
    g = Geo().capsule(at(0, -10.6, -17.0), at(0, -10.6, 17.0), 1.1)       # side rails
    g.capsule(at(0, 10.6, -17.0), at(0, 10.6, 17.0), 1.1)
    rig.part("shield", g, F.TRIM, finish="metal", outline=0.6)
    # the hardlight pane: a mint glow with a pale core band
    g = Geo().blob(at(0, 0, 0), (1.2, 10.4, 15.8), p=4.0, rot=rot)
    rig.part("shield", g, glow=W.HOLO, outline=1.0, outline_hex=W.HOLO_DK)
    g = Geo().blob(at(0.6, -2.0, 4.0), (0.8, 6.0, 7.0), p=3.0, rot=rot)
    rig.part("shield", g, glow=W.MINT_CORE, outline=0)
    # W4: the hardlight's scan lines (one flat glow field read as a plain card at game scale)
    g = Geo()
    for i in range(11):
        z = -13.0 + 2.6 * i
        g.capsule(at(1.0, -9.4, z), at(1.0, 9.4, z), 0.3, segs=6, rings=2)
    rig.part("shield", g, glow=W.HOLO_DK, outline=0)
    rig.joint("pulse", "shield", (px + 2.0, py, pz), hidden=True)
    # W4: the pulse runs round the pane's rim (a filled pane-sized glow was a flat card: flat 0.30 on its frames)
    g = Geo()
    corners = [at(1.8, -11.2, -16.6), at(1.8, 11.2, -16.6), at(1.8, 11.2, 16.6), at(1.8, -11.2, 16.6)]
    for a_, b_ in zip(corners, corners[1:] + corners[:1]):
        g.capsule(a_, b_, 1.0, segs=8, rings=2)
    g.capsule(at(1.8, -11.2, 0.0), at(1.8, 11.2, 0.0), 0.6, segs=8, rings=2)
    rig.part("pulse", g, glow=W.MINT_CORE, outline=1.0, outline_hex=W.MINT)
    rig.joint("pane_out", "shield", (px, py, pz), hidden=True)      # the die flicker: only the bars stay
    # the plasma blade
    rig.joint("blade", "hand_r", HR)
    hx, hy, hz = HR
    g = Geo().capsule((hx, hy, hz - 3.6), (hx, hy, hz + 3.8), 1.7)
    rig.part("blade", g, F.SUIT, outline=0.8)
    g = Geo().blob((hx, hy, hz + 4.6), (5.0, 2.6, 1.6), p=2.6)
    rig.part("blade", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().blob((hx, hy - 0.6, hz + 5.5 + BLADE / 2), (3.0, 1.4, BLADE / 2 + 0.4), p=2.3, taper=(1.0, 0.45))
    rig.part("blade", g, glow=W.MINT, outline=1.0, outline_hex=W.MINT)
    g = Geo().blob((hx + 0.2, hy - 1.4, hz + 5.0 + BLADE / 2), (0.9, 0.8, BLADE / 2 - 1.5), p=2.3, taper=(1.0, 0.35))
    rig.part("blade", g, glow=W.MINT_CORE, outline=0)
    rig.track("clubHead", "blade", TIP)
    FW.wave_trooper(rig, helmet_kind="dome", bulk=1.06, team_greave=True)
    FW.riot_guard(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the white back plate of the cuirass, below the shoulder (the arm already carries the troop's own light
    stripe), the hardlight fin rising from the crown of the helmet and swept back, the hardlight ribbons from the
    back of the helmet"""
    rig.mark_spot_at("token", "torso", -11.0, 30.0, 8.0, 4, "stripe")
    rig.mark_spot("crest", "head", (2.0, -2.0, 65.8), 14.0, 7, "fin")
    rig.mark_spot_at("motion", "head", -8.0, 48.0, 19.0, 10, "hardlight", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, armoured; never on the face): the near shoulder pad, the team cap,
    the white faulds, the near greave."""
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("cap", "head", -3.0, 58.0, 5.5, "metal", team=True)
    rig.damage_spot_at("faulds", "hips", -5.0, 16.0, 5.0, "metal")
    rig.damage_spot("greave", "shin_r", (1.9, -F.LEG_Y - 4.2, 8.6), 5.0, "metal", team=True, normal=(0, -1, 0))


def arms(blade_hand, bw, shield_hand, sw=90.0):
    a, f = F.ik2(F.SH, blade_hand)
    la, lf = F.ik2(F.SH, shield_hand)
    return merge(F.arm("r", a, f, bw, 90.0), F.arm("l", la, lf, sw, 90.0))


GUARD = ((4.0, 22.0), -60.0, (9.0, 27.0))
STANCE = merge(arms(*GUARD), {"torso": {"r": -3.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths behind the shield, the pane riding the breath and the blade a beat
    # late; the pane's rim pulses once on each exhale (keys 2 and 5)
    def extra(ctx):
        return arms((4.0, 22.0 + 0.6 * ctx["lag"]), -60.0 + 4 * ctx["lag"], (9.0, 27.0 + 0.6 * ctx["c"]))
    pose = M.idle_v3(f, {"torso": {"r": -3.0}}, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f in (2, 5):
        pose["pulse"] = {"show": True}
    return KI.ground_feet(RIG, pose, LEGS)


SPEED = 87.5
LEGS = KF.legs_ik()
GAIT = M.march_gait(KF.jog_gait(LEGS, SPEED, cycle_ms=616))   # C8: stride and contacts kept


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return arms((-2.0, 21.0 + 0.6 * lag), -120.0 + 6 * lag, (8.0, 28.0 + 1.0 * lag))
    return M.march_v1(RIG, f, {"torso": {"r": -3.0}}, GAIT, legs=LEGS, lean=-5.0, bob_scale=1.45,
                     extra=extra, report=report)


def _pose(bh, bw, sh, t, rz, x, z, q, k, sw=90.0, pulse=False):
    pose = merge(arms(bh, bw, sh, sw), {"torso": {"r": t, "rz": rz}, "head": {"r": -0.4 * t, "rz": -0.4 * rz}},
                 M.body_about((0, 0, 22), x=x, z=z, q=q))
    pose = KI.ground_feet(RIG, pose, LEGS)
    if pulse:
        pose["pulse"] = {"show": True}
    g = "g_angry" if k in (1, 2, 3, 6, 7) else ("g_squint" if k in (4, 5) else "eyes")
    return merge(pose, KF.glyph(g))


#      read     hunker   pull     HOLD     smear    smear    IMP      over     recoil   settle    (A: shield bash)
A_S = [(9, 27), (6, 28), (3, 29), (1, 29), (8, 29), (15, 29), (19, 29), (18, 29), (13, 28), (9, 27)]
A_T = [-3, -8, -12, -14, -18, -22, -26, -24, -12, -3]
A_X = [0.0, -1.0, -2.0, -3.0, 2.0, 7.0, 10.0, 10.0, 5.0, 0.5]
A_Z = [0.0, -2.0, -3.5, -4.5, -4.0, -4.0, -4.0, -3.0, -1.5, 0.0]
A_Q = [0.0, -0.04, -0.06, -0.08, 0.03, 0.05, -0.12, -0.05, -0.02, 0.0]


def _a_pose(f):
    return _pose((4.0, 22.0), -60.0, A_S[f], A_T[f], 0.0, A_X[f], A_Z[f], A_Q[f], f, pulse=f in (6, 7))


#      read     raise    cock     HOLD     smear    smear    IMP      over     recoil   settle    (B: stab over the rim)
B_H = [(4, 22), (4, 36), (0, 44), (-3, 46), (6, 46), (12, 42), (15, 36), (15, 35), (10, 28), (4, 22)]
B_W = [-60, 60, 150, 160, 40, -20, -40, -44, -60, -60]
B_T = [-3, 2, 6, 8, -4, -12, -18, -16, -8, -3]
B_X = [0.0, -0.5, -1.5, -2.0, 1.0, 4.0, 6.0, 6.0, 3.0, 0.5]
B_Z = [0.0, 1.0, 1.5, 2.0, 0.5, -1.5, -3.0, -2.5, -1.0, 0.0]
B_Q = [0.0, 0.03, 0.05, 0.07, 0.02, -0.04, -0.12, -0.05, -0.02, 0.0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_H[f], B_W[f], (10.0, 27.0), B_T[f], 0.0, B_X[f], B_Z[f], B_Q[f], f)


#      read     crouch   cock     HOLD     smear    smear    IMP      over     recoil   settle    (C: rising cut)
C_H = [(4, 22), (-2, 18), (-6, 16), (-8, 15), (4, 17), (12, 26), (15, 34), (14, 36), (9, 28), (4, 22)]
C_W = [-60, -130, -160, -170, -60, 10, 50, 60, 0, -60]
C_T = [-3, -12, -18, -22, -16, -6, 2, 2, -4, -3]
C_RZ = [0, 10, 20, 26, 8, -10, -20, -18, -8, 0]
C_X = [0.0, -1.0, -2.0, -2.5, 1.5, 4.5, 6.0, 6.0, 3.0, 0.5]
C_Z = [0.0, -4.0, -6.5, -7.5, -6.0, -2.0, 0.5, 0.5, -0.5, 0.0]
C_Q = [0.0, -0.05, -0.08, -0.10, -0.02, 0.05, 0.10, 0.04, -0.02, 0.0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(C_H[f], C_W[f], (10.0, 25.0), C_T[f], C_RZ[f], C_X[f], C_Z[f], C_Q[f], f)


BASH = {"kind": "streak", "joint": "shield", "point": (PANE[0] + 2.0, PANE[1], PANE[2]), "color": W.MINT,
        "width_lu": 14.0, "white": 0.4}
CUT = {"kind": "arc", "joint": "blade", "inner": MID, "outer": TIP, "color": W.MINT, "taper": 0.15, "white": 0.35,
       "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}


def _bash_fx():
    return [{"kind": "rings", "joint": "shield", "point": (PANE[0] + 3.0, PANE[1], PANE[2]), "radii_lu": (9.0, 15.0),
             "a0": -70.0, "a1": 70.0, "color": W.MINT_CORE},
            {"kind": "dust", "ground": (20.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 131, "spread": 0.9,
             "color": W.DUST}]


def _hit(k):
    # item 57 C3 medium (armoured): a dip behind the raised shield, the helmet clanks down
    def recoil(a):
        up = max(a, 0)
        return merge(arms((4.0, 22.0 + 2 * up), -60.0 + 20 * up, (9.0 - 2 * up, 27.0 + 6 * up)),
                     {"head": {"z": -1.2 * up}})
    return K2.hit_v2(k, {"torso": {"r": -3.0}}, extra=recoil, mass="medium", arms=False,
                     face_hurt=KF.glyph("g_hurt"))


# die D3 v2 "slump" (C9): no wobble, the legs simply go; he sits down hard behind his shield, which sags until its
# lower bar rests on the ground in front of him, the pane flickering (a last pulse) and going out to the bare bars;
# the blade arm drops to his side
DIE_NAME = "d3.slump"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_SEAT = 26.0, 22.0


def _die(k):
    def extra(kk, ctx):
        s = ctx["sit"]
        out = arms((4.0 - 3 * s, 22.0 + 2 * s), -60.0 + 30 * s, (9.0 + 3 * s, 27.0 - 9 * s), 90.0 + 25 * s)
        out["blade"] = {"sz": [1.0, 0.7, 0.4, 0.2, 0.1, 0.1, 0.1, 0.1][kk]}   # the plasma retracts into the hilt
        out["body"] = {"z": [0.0, 1.0, 1.0, 0.0, 0.0, 0.0, 1.0, 4.4][kk]}     # the boots and the back on the ground
        if kk == 3:
            out["pulse"] = {"show": True}
        if kk >= 4:
            out["shield"] = {"sx": 0.6}     # the pane flickers out: shrunk to the emitter bars' gap
        return out
    return K2.die_d3v2(k, "slump", {"torso": {"r": -3.0}}, HEIGHT_LU, center_z=DIE_CZ, seat_z=DIE_SEAT, extra=extra,
                       arms=False, face=KF.death_face)


def _die_clip():
    x = M.D3_V2["slump"]["poses"][4]["x"] * max(0.7, min(1.4, HEIGHT_LU / 68.0))
    ov = {4: [M.ground_dust(x, size_lu=9.0, seed=127, puffs=3, spread=1.3, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=x, overlays=ov)


# ready (C6): the shield up and squared to the foe, the blade cocked high over its rim, rocking forward
def _ready(f):
    def extra(ctx):
        return arms((2.0 + ctx["rock"], 32.0 + ctx["lift"]), 40.0 - 8 * ctx["lift"], (11.0 + 0.5 * ctx["rock"], 28.0))
    stance = merge({"torso": {"r": -7}, "head": {"r": 5}, "thigh_r": {"r": 16}, "shin_r": {"r": -16},
                    "thigh_l": {"r": -12}, "shin_l": {"r": -8}, "hips": {"z": -2.0}}, KF.glyph("g_angry"))
    return M.ready_v1(f, stance, bob=1.2, rock=1.2, extra=extra)


# -- shield_lock (items 51/52; drop 3's hardlight Cover, A18.17.18; a pose sheet): the pose of Cover and the Shield Wall
# Braced low behind the hardlight, the shoulder into it and the blade held back low; the pane hums (a pulse on 1, 3).
# Drop 3 (ART-3): he locks before he holds, as drops 1 and 2's walls do. From the guard he DIPS (the pane drawn in to
# his chest, the knees giving), SLAMS it out and drops in behind it (a squash onto the planted feet, the pane's rim
# flaring, three lines off its top edge, dust at his feet), rebounds, and holds the shipped loop (its four frames are
# as before, unique frames 0-3, so the measured screens of VIEW-3's EMP switch keep their names; the lock's are 4-6).
# `loopFrom` 3: the lock plays once (260 ms), the held loop of 4 (800 ms) repeats.
LOCK_Z = [-5.0, -5.4, -5.0, -4.6]


def _lock_pose(f):
    return _pose((-3.0, 18.0), -150.0, (12.0, 25.0), -14.0, 0.0, 1.5, LOCK_Z[f], -0.06, 3, pulse=f in (1, 3))


LOCK_IN_MS = [80, 90, 90]
#           blade hand, blade deg, shield hand, torso, x, z, q, glyph key, pulse
LOCK_IN = [((1.0, 21.0), -100.0, (5.0, 30.0), -5.0, -1.0, -2.0, 0.05, 1, False),     # dip: the pane drawn in
           ((-4.0, 17.0), -155.0, (14.5, 24.0), -17.0, 2.2, -7.0, -0.10, 6, True),   # SLAM: out, down behind it
           ((-3.5, 17.5), -152.0, (12.6, 24.6), -15.0, 1.8, -5.6, 0.03, 3, False)]   # rebound


def _lock_in_pose(f):
    bh, bw, sh, t, x, z, q, k, pulse = LOCK_IN[f]
    return _pose(bh, bw, sh, t, 0.0, x, z, q, k, pulse=pulse)


def _shield_lock():
    ov = {5: [{"kind": "dust", "ground": (4.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 134, "spread": 1.0},
              {"kind": "burst", "joint": "shield", "point": (PANE[0], PANE[1], PANE[2] + 17.0), "r0_lu": 10.0,
               "r1_lu": 15.0, "n": 3, "a0": 50.0, "arc": 70.0, "color": "#E6FFF6"}]}
    poses = [_lock_pose(f) for f in range(4)] + [_lock_in_pose(f) for f in range(3)]
    return M.clip("shield_lock", poses, LOCK_IN_MS + [220, 180, 220, 180], loop=True, sequence=[4, 5, 6, 0, 1, 2, 3],
                  overlays=ov, extra={"loopFrom": 3})


def clips():
    rr = {0: ("attack", 0), 9: ("attack", 9)}
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        # item 57 C5: the bash on the thrust beat, the stab and the cut on the club beat (same totals and impacts)
        FW.melee_clip("attack", _a_pose, BASH, _bash_fx(), family="thrust"),
        FW.melee_clip("attack_b", _b_pose, CUT, W.impact_fx("blade", TIP, 132, a0=-120.0, ground_x=22.0), rr,
                      family="club"),
        FW.melee_clip("attack_c", _c_pose, CUT, W.impact_fx("blade", TIP, 133, a0=-20.0, ground_x=22.0), rr,
                      family="club"),
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
        _shield_lock(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
