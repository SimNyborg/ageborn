"""Star Mortar: Cosmic Age rare ranged, Long range (CONTENT_PLAN 5.8, H6). A gravity mortar lobbing a tiny star,
~70 lu.

Look (A11, Cosmic palette): a legion artillerist in the void undersuit and violet armour, the legion dome helmet
(team brow band and crest, a dark visor with light violet eyes that act) with a whip antenna to his spotter, a team
chest plate with the pale star, team shoulder pads and team greaves, a spare team tube slung across his back on a
strap, its bell behind his helmet (item 55 audit 2, art-7: the four legion troopers wore one dome). On his shoulder
a squat gravity mortar: a star-white bell-mouthed tube with a team band and two mint field rings, a violet breech.
On his back a rack of three tiny stars in a star-white frame. The shot is a tiny white star wrapped in a mint glow.

"A viewer expects a mortarman of the stars: the tube tilts up, the field rings charge around a captured star,
thoomp, and the star sails high; he reaches back for the next one."

Animation (ANIM_SPEC G1 jog at card 60 x 1.25 = 75 lu/s, appendix B artillery; the sim fires every 2.6 s):
  idle      item 57 C4: two uneven breaths with the tube on the shoulder, he taps the field ring
  walk      walk v3 jog with the mortar sloped back on the shoulder
  attack    SHOULDER LOB: tilts the tube up, the rings charge around the star (the held extreme, a hold loop with
            the charge flicker), thoomp, the recoil kicks him back, he loads a new star from the back rack
  attack_b  KNEELING HIGH LOB: drops to one knee with the tube near vertical (the held extreme), fires, the
            shot kicks him down onto his heel
  hit       item 57 C3 (light table): the head snaps back, the muzzle kicks up, eyes > <
  die       item 57 C1 (deaths_v3 d3.sag): the tube thuds down beside him, he slides onto his seat, sits up on
            the bounce and folds slowly forward over his legs, X eyes

W4 (the detail standard): the Cosmic body's plates and seams, the dome's seam; the tube in plates (seams round it
and its bell, bolts on the breech), the back rack's frame seams; soldier damage spots.
"""
import math

from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_cosmic_wave as W
from ageborn_art import kit_future as KF
from ageborn_art import kit_industrial as KI
from ageborn_art import moves as M
from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import rigs_cosmic as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from ageborn_art import face as FC
from units import futcos_w4 as FW

SLUG = "star_mortar"
GAIT_NAME = "biped"
NAME = "Star Mortar"
HEIGHT_LU = 70
CANVAS = (300, 280)
FEET = (120, 246)
ANCHORS = {"head": (2, 68), "hitCenter": (0, 32), "muzzle": (30, 58)}
NO_RETIME = True

# W4 detail standard (look.py). The crest is team and the frames' top: no white team rim on the colour layer
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_SOLDIER
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42, team_white=0.0)
MATERIAL_KINDS = FW.kinds_cosmic()

G0 = (4.0, -15.0, 27.0)        # tube grip at rest (character space), the tube along +X above it
TUBE_Z = 5.5                   # the tube axis sits this far above the grip
FORE = 16.0
MUZZLE = (G0[0] + 34.0, G0[1], G0[2] + TUBE_Z)


def _tube(rig, j):
    gx, gy, gz = G0
    tz = gz + TUBE_Z
    g = Geo().lathe([(0, 0), (4.4, 0.2), (4.6, 3.0), (4.2, 20.0), (6.8, 24.0), (7.0, 26.0), (0, 26.2)], (gx - 6.0, gy, tz),
                    (gx + 30.0, gy, tz), segs=20)
    rig.part(j, g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)
    g = Geo().lathe([(0, -1.6), (4.8, -1.5), (4.8, 1.5), (0, 1.6)], (gx + 4.0, gy, tz), (gx + 7.0, gy, tz), segs=18)
    rig.part(j, g, team=True, outline=0.6)                                     # team band
    g = Geo()
    for x in (gx + 12.0, gx + 17.0):
        g.lathe([(0, -0.8), (5.2, -0.7), (5.2, 0.7), (0, 0.8)], (x, gy, tz), (x + 1, gy, tz), segs=16)
    rig.part(j, g, glow=W.MINT, outline=1.0, outline_hex=F.VOID)
    g = Geo().blob((gx - 7.0, gy, tz), (3.4, 4.8, 4.8), p=2.8)                   # breech
    rig.part(j, g, F.VIOLET, finish="gloss", outline_hex=F.VIOLET_DK)
    g = Geo().blob((gx + 0.5, gy + 1, gz - 1.0), (2.2, 2.0, 4.0), p=2.8, rot=(0, -12, 0))   # grip
    g.blob((gx + FORE, gy + 2, gz + 0.6), (2.0, 1.8, 3.2), p=2.8, rot=(0, -8, 0))   # fore grip
    rig.part(j, g, F.VOID_LT)
    # (W4) seams round the tube between the rings and at the bell's neck, bolts round the breech
    g = Geo()
    for x, r in ((gx - 1.0, 4.62), (gx + 22.0, 4.46), (gx + 25.4, 6.9)):
        g.lathe([(0, -0.35), (r, -0.3), (r, 0.3), (0, 0.35)], (x, gy, tz), (x + 1, gy, tz), segs=18)
    rig.part(j, g, FW.LINE_ON_STAR, outline=0, highlight=False)
    KF.rivets(rig, j, [(gx - 7.0 + 0.6, gy - 4.4 * math.cos(math.radians(a)), tz + 4.4 * math.sin(math.radians(a)))
                       for a in (30, 90, 150)], r=0.7, color=F.STAR_TRIM)


RIG = None


def _slung_tube(rig):
    """(art-7) A spare tube slung across the back behind the rack, team with a star-white bell standing up behind the
    helmet, on a team strap across the chest. It stays inside the back rack's depth (the sheet's +2% budget) and
    adds team (the idle's team floor, 18%)."""
    a, b = (-15.4, 3.0, 24.0), (-10.4, 3.0, 56.0)
    g = Geo().capsule(a, b, 2.8, 2.8, segs=14, rings=2)
    rig.part("torso", g, team=True)
    g = Geo().lathe([(2.6, 0), (4.4, 0.4), (4.6, 3.4), (2.8, 3.8)], (-10.8, 3.0, 53.6), (-9.8, 3.0, 59.4), segs=18)
    rig.part("torso", g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)
    g = Geo()
    pts = [(7.0, -9.6, 39.0), (4.0, -10.6, 33.0), (0.0, -10.8, 27.0), (-5.0, -10.0, 21.0)]
    for p0, p1 in zip(pts, pts[1:]):
        g.capsule(p0, p1, 1.2, segs=8, rings=2)
    rig.part("torso", g, team=True, outline=0.5)      # a team strap: it crosses the team chest plate


def build(rig):
    rig.visor_rest = "droop"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="dome", team_shin=True, pack=False)
    # back rack: three glowing shells in a frame
    g = Geo().blob((-13.5, 0, 31.0), (2.6, 8.6, 10.0), p=3.4)
    rig.part("torso", g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)
    # (W4 r36: the team cap a little taller, upward only, its front and back ends where they were: the raised tube
    # covers the chest after the shot and attack 07 held 17.8% team, the floor 18%)
    g = Geo().blob((-14.0, 0, 41.4), (2.9, 8.8, 3.2), p=3.0)
    rig.part("torso", g, team=True, outline=0.6)
    for z in (25.0, 31.0, 37.0):
        g = Geo().star((-17.0, -3.0, z), 3.0, 1.3, 1.4, points=5)
        rig.part("torso", g, glow=W.MINT_CORE, outline=0.8, outline_hex=W.MINT)
    rig.joint("tube", "torso", G0)
    _tube(rig, "tube")
    mx, my, mz = MUZZLE
    rig.joint("shell", "tube", MUZZLE, hidden=True)
    g = Geo().sphere((mx - 1.0, my - 1.0, mz), 4.2, cuts=4)
    rig.part("shell", g, glow=W.MINT, outline=1.4, outline_hex="#1C8A6A")
    g = Geo().star((mx - 1.0, my - 4.0, mz), 3.6, 1.5, 1.2, points=5)
    rig.part("shell", g, glow=F.WHITE, outline=0)
    rig.joint("flash", "tube", MUZZLE, hidden=True)
    g = Geo().blob((mx + 6.0, my - 1, mz), (7.0, 2.0, 5.0), p=2.0)
    rig.part("flash", g, glow=W.MINT, outline=0)
    g = Geo().blob((mx + 3.5, my - 2, mz), (4.0, 1.6, 3.0), p=2.0)
    rig.part("flash", g, glow=F.WHITE, outline=0)
    F.puff(rig, "tube", (mx + 3.0, my, mz + 3.0), size=1.0, name="smoke")
    rig.joint("held_shell", "hand_l", (0.0, F.ARM_Y["l"], F.HAND_Z), hidden=True)
    g = Geo().star((1.5, F.ARM_Y["l"] - 3.0, F.HAND_Z + 1.0), 3.0, 1.3, 1.4, points=5)
    rig.part("held_shell", g, glow=W.MINT_CORE, outline=0.8, outline_hex=W.MINT)
    rig.track("muzzle", "tube", MUZZLE)
    KI.loose(rig, "tube_loose", G0, lambda j: _tube(rig, j))
    FW.cosmic_helmet(rig, "dome")
    W.antenna(rig)
    _slung_tube(rig)
    FW.cosmic_body(rig)
    rf = FC.Face(rig, "torso", [Geo().blob((-13.5, 0, 31.0), (2.6, 8.6, 10.0), p=3.4)])
    FW.panel_lines(rig, "torso", rf, [[FW.sc(rf, -13.6, z, -8.4), FW.sc(rf, -15.6, z, -7.4)] for z in (28.0, 34.0)],
                   fill=FW.LINE_ON_STAR, w=0.7)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the back plate of the cuirass, below the shoulder, the crystal shards growing from the crown of the helmet,
    swept back, the crystal chimes hanging from the back of the helmet (the stud on the near upper arm, clear of the
    tube on the back)"""
    rig.mark_spot_at("token", "arm_r", -0.9, 30.0, 7.5, 4, "stud")
    rig.mark_spot("crest", "head", (2.0, -2.0, 64.8), 14.0, 7, "shards")
    rig.mark_spot_at("motion", "head", -8.0, 45.8, 19.0, 10, "chimes", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier): the violet dome, the near team pad, the violet hip skirt, the
    back rack's frame, the near team greave."""
    rig.damage_spot_at("helmet", "head", -6.0, 48.0, 5.0, "metal", fill=F.VIOLET)
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("skirt", "hips", -4.0, 15.6, 5.0, "metal", fill=F.VIOLET_DK)
    rig.damage_spot("rack", "torso", (-14.0, -8.0, 30.0), 5.0, "metal", normal=(-0.3, -0.95, 0))
    rig.damage_spot("greave", "shin_r", (1.9, -F.LEG_Y - 4.2, 8.8), 5.0, "metal", team=True, normal=(0, -1, 0))


def hold(gx, gz, deg):
    return F.hold2("tube", G0, FORE, gx, gz, deg)


REST = (2.0, 29.0, 20.0)
STANCE = merge(hold(*REST), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths with the tube on the shoulder, its muzzle riding the breath a
    # beat late; on the second he glances up the lane and taps the field ring with the far hand (keys 3-5)
    tap = [0.0, 0.0, 0.0, 0.5, 1.0, 0.3][f]

    def extra(ctx):
        return merge(hold(REST[0], REST[1] - 0.4 * ctx["lag"], REST[2] + 1.5 * ctx["lag"]),
                     {"head": {"r": 6.0 * tap}})
    pose = M.idle_v3(f, STANCE, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if tap > 0:
        a, fo = F.ik2(F.SH, (REST[0] + 14.0, REST[1] + 8.0 + 2 * tap))
        pose.update(F.arm("l", a, fo))
    return pose


SPEED = 75.0
LEGS = KC.legs_ik()
GAIT = KC.jog_gait(LEGS, SPEED, cycle_ms=640, stance=0.52, lift=5.0)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(F.hold2("tube", G0, 9.0, -2.0, 30.0 + 1.0 * lag, 34.0 - 4.0 * lag),
                     {"head": {"r": 3.0 - 2.0 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -3.0}}, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0,
                     extra=extra, report=report)


# SMALL_MELEE_MS timing (impact on step 6 at 290 of 680 ms), 11 poses; the hold (3) loops with the
# charge flicker (2) while the sim's 1.3 s wind-up runs.
#      read  raise aim2 HOLD  chg2  set   FIRE  kick  rock  reach load
A_G = [(2, 29, 20), (4, 32, 34), (5, 33, 44), (5, 33, 45), (5, 33, 45), (5, 33, 46), (5, 34, 46),
       (2, 36, 62), (1, 33, 50), (2, 30, 30), (2, 29, 22)]
A_TR = [-2, -6, -9, -10, -10, -10, -8, 6, 2, -2, -2]
A_BX = [0.0, 0.0, 0.5, 0.5, 0.5, 0.8, 0.0, -4.0, -2.5, -1.0, 0.0]
A_BZ = [0.0, -0.5, -1.0, -1.5, -1.3, -1.6, -1.0, 0.6, 0.0, 0.0, 0.0]
A_Q = [0.0, -0.02, -0.04, -0.07, -0.06, -0.08, 0.05, -0.10, 0.03, 0.0, 0.0]
A_EYES = ["eyes", "g_angry", "g_angry", "g_squint", "g_squint", "g_squint", "g_hurt", "g_wide", "eyes", "eyes", "eyes"]
A_SHELL = [0, 0, 0.5, 0.9, 1.1, 1.2, 0, 0, 0, 0, 0]


def _a_pose(f):
    gx, gz, deg = A_G[f]
    pose = merge(hold(gx, gz, deg), {
        "torso": {"r": A_TR[f]}, "head": {"r": A_TR[f] + 6.0},
        "thigh_r": {"r": [0, 8, 12, 14, 14, 14, 12, 4, 6, 2, 0][f]}, "shin_r": {"r": [0, -4, -6, -8, -8, -8, -6, 0, -2, 0, 0][f]},
        "thigh_l": {"r": [0, -8, -12, -14, -14, -14, -16, -20, -12, -4, 0][f]},
        "shell": {"show": A_SHELL[f] > 0, "s": max(A_SHELL[f], 0.01)},
        "flash": {"show": f == 6}, "smoke": {"show": f in (7, 8), "z": 3.0 if f == 8 else 0.0},
    }, M.body_about((0, 0, 22), x=A_BX[f], z=A_BZ[f], q=A_Q[f]))
    if f == 4:
        pose["body"]["x"] += 0.35
    if f in (9, 10):
        # the far hand reaches over the shoulder to the back rack, then drops the shell in the breech
        tgt = (-8.0, 40.0) if f == 9 else (gx - 4.0, gz + 8.0)
        a, fo = F.ik2(F.SH, tgt)
        pose.update(F.arm("l", a, fo))
        pose["held_shell"] = {"show": True}
    return KI.ground_feet(RIG, merge(pose, KF.glyph(A_EYES[f])), LEGS)


def _charge_ov(r=(6.0, 9.5)):
    return [{"kind": "rings", "joint": "tube", "point": (MUZZLE[0] - 1.0, MUZZLE[1], MUZZLE[2]), "radii_lu": r,
             "a0": -80.0, "a1": 80.0, "color": W.MINT_CORE}]


def _fire_ov(seed):
    return [{"kind": "burst", "joint": "tube", "point": MUZZLE, "r0_lu": 7.0, "r1_lu": 13.0, "n": 6,
             "a0": -40.0, "arc": 120.0, "color": W.MINT_CORE},
            {"kind": "dust", "ground": (-8.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": seed, "spread": 0.9,
             "color": W.DUST}]


def _attack_clip():
    ov = {3: _charge_ov(), 4: _charge_ov((7.0, 11.0)), 5: _charge_ov((7.5, 12.0)), 6: _fire_ov(401)}
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, extra={"holdStep": 3, "holdLoop": [3, 4]})


#      kneel tilt  HOLD  chg2  set   FIRE  kick  rise                       (B: kneeling high lob)
B_G = [(3, 31, 50), (3, 32, 62), (3, 32, 66), (3, 32, 66), (3, 32, 67), (3, 33, 67), (1, 34, 80), (2, 31, 50)]
B_DROP = [8.0, 14.0, 14.0, 14.0, 14.0, 14.0, 15.0, 8.0]
B_TR = [-4, -8, -10, -10, -10, -8, 4, -2]


def _b_pose(f):
    if f in (0, 9, 10):
        return _a_pose(f)
    k = f - 1
    gx, gz, deg = B_G[k]
    pose = merge(hold(gx, gz, deg), {
        "torso": {"r": B_TR[k]}, "head": {"r": B_TR[k] + 10.0},
        "shell": {"show": k in (2, 3, 4), "s": [0, 0, 0.9, 1.1, 1.2, 0, 0, 0][k] or 0.01},
        "flash": {"show": k == 5}, "smoke": {"show": k in (6, 7)},
    }, M.body_about((0, 0, 22), x=-3.0 if k == 6 else 0.0))
    if k == 3:
        pose["body"]["x"] += 0.3
    g = ["g_angry", "g_squint", "g_squint", "g_squint", "g_squint", "g_hurt", "g_wide", "eyes"][k]
    return KI.kneel(RIG, merge(pose, KF.glyph(g)), LEGS, drop=B_DROP[k], front=13.0)


def _attack_b():
    ov = {3: _charge_ov(), 4: _charge_ov((7.0, 11.0)), 5: _charge_ov((7.5, 12.0)), 6: _fire_ov(402)}
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 light: the head snaps back, the tube's muzzle kicks up
    def recoil(a):
        up = max(a, 0)
        return hold(REST[0] - 2 * up, REST[1] + 2 * up, REST[2] + 18 * a)
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die (C1, C10): deaths_v3 "d3.sag", not the Antimatter Rifler's stiff fall. The mortar tube slides off his shoulder
# and thuds down beside him, his legs go and he slides down onto his seat (contact), sits up once on the bounce, then
# folds slowly forward over his outstretched legs until his helmet hangs over his knees
DIE_NAME = "d3.sag"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 11.0
DIE_DZ = [-0.1, 2.7, 2.6, 2.0, 0.4, 3.1, 3.6, 3.8]      # settles each pose on the ground (measured)
TUBE_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(2.0, 2.0), v0=(40.0, 30.0), floor_z=-22.0,
                         r0=0.0, spin_dps=-30.0, g=1500.0, bounce=0.2, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"body": {"z": DIE_DZ[kk]}}
        if TUBE_FALL[kk] is None:
            out.update(hold(REST[0], REST[1], REST[2] + 10 * ctx["flail"]))
        else:
            x, z, r = TUBE_FALL[kk]
            out.update({"tube": {"hide": True}, "tube_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    skip = () if TUBE_FALL[k] is not None else ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l")
    return D3.biped(k, DIE_NAME, {"torso": {"r": -2.0}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=skip, face=KF.death_face)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {D3.contact_pose(DIE_NAME): [M.ground_dust(land, size_lu=8.0, seed=92, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=680, attack_impact_at=0.4265))
