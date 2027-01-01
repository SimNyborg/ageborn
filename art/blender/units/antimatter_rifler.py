"""Antimatter Rifler: Cosmic Age rare ranged Anti-heavy (CONTENT_PLAN 5.8). A heavy antimatter cannon, ~70 lu.

Look (A11, Cosmic palette): a legion heavy trooper in the void undersuit and violet armour, the legion dome
helmet (team brow band and crest, a dark visor with light violet eyes that act) with a targeting eyepiece swung
down over the near eye (item 55 audit 2, art-7: the four legion troopers wore one dome), a team chest plate with the
pale star, team shoulder pads and team greaves. He shoulders a long antimatter cannon: a violet barrel inside a
star-white shroud with a team band, a glowing mint antimatter cell in a cage over the breech, a flared star-white
muzzle. Spare cells ride in a star-white rack on his back.

"A viewer expects a tank hunter: he shoulders the heavy gun, the core glows, a snap shot, and the recoil
slides him back a step."

Animation (ANIM_SPEC G1 stomp jog at card 65 x 1.25 = 81.25 lu/s, appendix B guns; the sim fires every 1.8 s):
  idle      item 57 C4: two uneven breaths with the cannon at port, he taps the cell cage
  walk      walk v3 jog with the cannon sloped back over the shoulder
  attack    SHOULDER SNAP SHOT: shoulders the cannon level, the core charges at the muzzle (the held extreme, a hold
            loop with the charge flicker), the shot snaps out, the recoil slides him back, he swaps a cell
  attack_b  KNEELING BRACED SHOT: drops to one knee with the cannon braced level (the held extreme), fires, the
            kick rocks him back on his heel
  hit       item 57 C3 (light table): the head snaps back, the muzzle kicks up, eyes > <
  die       item 57 C1 (deaths_v3 d1.fell): locked rigid, teeters back on his heels, the cannon drops ahead of
            him, he goes over stiff onto his back, X eyes

W4 (the detail standard): the Cosmic body's plates and seams, the dome's seam; the cannon in plates (the team
shroud's team-dark seams, seams round the barrel, bolts on the stock), the back rack's frame seams; soldier damage
spots.
"""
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

SLUG = "antimatter_rifler"
GAIT_NAME = "biped"
NAME = "Antimatter Rifler"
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
TUBE_Z = 4.5                   # the tube axis sits this far above the grip
FORE = 16.0
BARREL = 30.0          # the barrel past the grip (art-7 tried 38: the sheet grew 6%, over the +2% budget)
MUZZLE = (G0[0] + BARREL + 2.0, G0[1], G0[2] + TUBE_Z)


def _tube(rig, j):
    gx, gy, gz = G0
    tz = gz + TUBE_Z
    g = Geo().lathe([(0, 0), (2.6, 0.2), (2.6, BARREL), (0, BARREL + 0.2)], (gx - 2.0, gy, tz), (gx + BARREL, gy, tz),
                    segs=16)
    rig.part(j, g, F.VIOLET, finish="gloss", outline_hex=F.VIOLET_DK)            # barrel
    g = Geo().blob((gx + 8.0, gy, tz + 0.4), (12.0, 4.2, 4.0), p=3.2)            # team shroud
    rig.part(j, g, team=True)
    g = Geo().lathe([(0, -1.4), (4.8, -1.3), (4.8, 1.3), (0, 1.4)], (gx + 14.0, gy, tz + 0.4), (gx + 16.6, gy, tz + 0.4), segs=18)
    rig.part(j, g, F.STAR, finish="gloss", outline=0.6, outline_hex=F.STAR_TRIM)   # star-white band
    g = Geo().lathe([(2.2, 0), (4.8, 0.2), (5.0, 3.2), (2.4, 3.4)], (gx + BARREL - 2.0, gy, tz),
                    (gx + BARREL + 1.4, gy, tz), segs=18)
    rig.part(j, g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)              # flared muzzle
    g = Geo().sphere((gx + 2.0, gy - 1.0, tz + 6.0), 3.2, cuts=3)                # the antimatter cell
    rig.part(j, g, glow=W.MINT, outline=1.0, outline_hex="#1C8A6A")
    g = Geo()
    for dx in (-2.6, 2.6):
        g.capsule((gx + 2.0 + dx, gy - 1.0, tz + 3.0), (gx + 2.0 + dx, gy - 1.0, tz + 9.2), 0.7)
    g.capsule((gx - 0.6, gy - 1.0, tz + 9.4), (gx + 4.6, gy - 1.0, tz + 9.4), 0.7)
    rig.part(j, g, F.STAR_TRIM, finish="metal", outline=0.5)
    g = Geo().blob((gx - 6.0, gy, tz - 0.6), (4.0, 3.2, 3.6), p=2.8)              # stock
    g.blob((gx + 0.5, gy + 1, gz - 1.0), (2.2, 2.0, 4.0), p=2.8, rot=(0, -12, 0))   # grip
    g.blob((gx + FORE, gy + 2, gz + 0.6), (2.0, 1.8, 3.2), p=2.8, rot=(0, -8, 0))   # fore grip
    rig.part(j, g, F.VOID_LT)
    # (W4) the shroud's team-dark seams, seams round the barrel past the shroud, bolts on the stock
    sf = FC.Face(rig, j, [Geo().blob((gx + 8.0, gy, tz + 0.4), (12.0, 4.2, 4.0), p=3.2)])
    FW.folds(rig, j, sf, [[FW.sc(sf, x, tz + 3.6, gy - 3.6), FW.sc(sf, x, tz - 2.8, gy - 3.8)] for x in (gx + 1.0, gx + 9.0)],
             w=0.8, team=True)
    g = Geo()
    for x in (gx + 22.0, gx + 25.0):
        g.lathe([(0, -0.3), (2.66, -0.25), (2.66, 0.25), (0, 0.3)], (x, gy, tz), (x + 1, gy, tz), segs=14)
    rig.part(j, g, FW.LINE_ON_VIOLET, outline=0, highlight=False)
    KF.rivets(rig, j, [(gx - 6.0 + dx, gy - 3.3, tz - 0.6 + dz) for dx, dz in ((-1.6, 1.4), (1.6, 1.4), (0.0, -1.6))],
              r=0.6, color=F.STAR_TRIM)


RIG = None


def build(rig):
    rig.visor_rest = "slant"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    W.trooper(rig, helmet_kind="dome", team_shin=True, pack=False)
    # back rack: three glowing shells in a frame
    g = Geo().blob((-13.5, 0, 31.0), (2.6, 8.6, 10.0), p=3.4)
    rig.part("torso", g, F.STAR, finish="gloss", outline_hex=F.STAR_TRIM)
    g = Geo().blob((-14.0, 0, 41.0), (2.4, 7.6, 1.6), p=3.0)
    rig.part("torso", g, team=True, outline=0.6)
    for z in (25.0, 31.0, 37.0):
        g = Geo().capsule((-17.0, -4.0, z - 1.6), (-17.0, -4.0, z + 1.6), 2.0)
        rig.part("torso", g, glow=W.MINT, outline=0.8, outline_hex="#1C8A6A")
    rig.joint("tube", "torso", G0)
    _tube(rig, "tube")
    mx, my, mz = MUZZLE
    rig.joint("shell", "tube", MUZZLE, hidden=True)
    g = Geo().sphere((mx - 1.0, my - 1.0, mz), 4.2, cuts=4)
    rig.part("shell", g, glow=W.MINT, outline=1.4, outline_hex="#1C8A6A")
    g = Geo().sphere((mx - 1.6, my - 4.0, mz + 0.8), 1.8, cuts=3)
    rig.part("shell", g, glow=F.WHITE, outline=0)
    rig.joint("flash", "tube", MUZZLE, hidden=True)
    g = Geo().blob((mx + 6.0, my - 1, mz), (7.0, 2.0, 5.0), p=2.0)
    rig.part("flash", g, glow=W.MINT, outline=0)
    g = Geo().blob((mx + 3.5, my - 2, mz), (4.0, 1.6, 3.0), p=2.0)
    rig.part("flash", g, glow=F.WHITE, outline=0)
    F.puff(rig, "tube", (mx + 3.0, my, mz + 3.0), size=1.0, name="smoke")
    rig.joint("held_shell", "hand_l", (0.0, F.ARM_Y["l"], F.HAND_Z), hidden=True)
    g = Geo().capsule((1.5, F.ARM_Y["l"] - 3.0, F.HAND_Z - 0.6), (1.5, F.ARM_Y["l"] - 3.0, F.HAND_Z + 2.6), 2.0)
    rig.part("held_shell", g, glow=W.MINT, outline=0.8, outline_hex="#1C8A6A")
    rig.track("muzzle", "tube", MUZZLE)
    KI.loose(rig, "tube_loose", G0, lambda j: _tube(rig, j))
    FW.cosmic_helmet(rig, "dome")
    W.scope_visor(rig)
    FW.cosmic_body(rig)
    rf = FC.Face(rig, "torso", [Geo().blob((-13.5, 0, 31.0), (2.6, 8.6, 10.0), p=3.4)])
    FW.panel_lines(rig, "torso", rf, [[FW.sc(rf, -13.6, z, -8.4), FW.sc(rf, -15.6, z, -7.4)] for z in (28.0, 34.0)],
                   fill=FW.LINE_ON_STAR, w=0.7)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the back of the belt, below the near arm (higher up the arm and the shoulder pad cover it), the crystal
    shards growing from the crown of the helmet, swept back, the crystal chimes hanging from the back of the helmet"""
    rig.mark_spot_at("token", "torso", -6.0, 19.0, 7.5, 4, "stud")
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
    # item 57 C4 (moves.idle_v3): two uneven breaths with the cannon at port, its muzzle riding the breath a beat
    # late; on the second he glances down the barrel and taps the cell cage with the far hand (keys 3-5)
    tap = [0.0, 0.0, 0.0, 0.5, 1.0, 0.3][f]

    def extra(ctx):
        return merge(hold(REST[0], REST[1] - 0.4 * ctx["lag"], REST[2] + 1.5 * ctx["lag"]),
                     {"head": {"r": 6.0 * tap}})
    pose = M.idle_v3(f, STANCE, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if tap > 0:
        a, fo = F.ik2(F.SH, (REST[0] + 14.0, REST[1] + 8.0 + 2 * tap))
        pose.update(F.arm("l", a, fo))
    return pose


SPEED = 81.25
LEGS = KC.legs_ik()
GAIT = KC.jog_gait(LEGS, SPEED, cycle_ms=640, stance=0.52, lift=5.0)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(F.hold2("tube", G0, 9.0, -2.0, 30.0 + 1.0 * lag, 34.0 - 4.0 * lag),
                     {"head": {"r": 3.0 - 2.0 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -3.0}}, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0,
                     extra=extra, report=report)


# SMALL_MELEE_MS timing (the sim's 0.9 s wind-up stretches the hold loop) (impact on step 6 at 290 of 680 ms), 11 poses; the hold (3) loops with the
# charge flicker (2) while the sim's 1.3 s wind-up runs.
#      read  raise aim2 HOLD  chg2  set   FIRE  kick  rock  reach load
A_G = [(2, 29, 20), (4, 32, 8), (5, 33, 2), (5, 33, 0), (5, 33, 0), (5, 33, 0), (5, 34, 0),
       (0, 35, 14), (1, 33, 8), (2, 30, 14), (2, 29, 20)]
A_TR = [-2, -6, -9, -10, -10, -10, -8, 6, 2, -2, -2]
A_BX = [0.0, 0.0, 0.5, 0.5, 0.5, 0.8, 0.0, -5.0, -3.5, -1.0, 0.0]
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
    ov = {3: _charge_ov(), 4: _charge_ov((7.0, 11.0)), 5: _charge_ov((7.5, 12.0)), 6: _fire_ov(411)}
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, extra={"holdStep": 3, "holdLoop": [3, 4]})


#      kneel tilt  HOLD  chg2  set   FIRE  kick  rise                       (B: kneeling high lob)
B_G = [(3, 31, 10), (4, 31, 2), (4, 31, 0), (4, 31, 0), (4, 31, 0), (4, 31, 0), (1, 33, 14), (2, 31, 8)]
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
    ov = {3: _charge_ov(), 4: _charge_ov((7.0, 11.0)), 5: _charge_ov((7.5, 12.0)), 6: _fire_ov(412)}
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 light: the head snaps back, the cannon's muzzle kicks up
    def recoil(a):
        up = max(a, 0)
        return hold(REST[0] - 2 * up, REST[1] + 2 * up, REST[2] + 18 * a)
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die (C1, C10): deaths_v3 "d1.fell", the age's stiff fall. The blow locks him rigid; the cannon's weight tips him
# back on his heels (held), the cannon slips out of his hands and drops ahead of his feet, and he goes over stiff onto
# his back, bounces once and lies with the arms out
DIE_NAME = "d1.fell"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 11.0
DIE_DZ = [0.0, 0.0, 0.0, 0.6, 1.4, 7.2, 3.8, 7.1]      # settles each pose on the ground (measured)
TUBE_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(2.0, 4.0), v0=(30.0, 40.0), floor_z=-22.0,
                         r0=20.0, spin_dps=60.0, g=1500.0, bounce=0.25, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"body": {"z": DIE_DZ[kk]}}
        if TUBE_FALL[kk] is None:
            out.update(hold(REST[0], REST[1], REST[2] + 14 * ctx["flail"]))
        else:
            x, z, r = TUBE_FALL[kk]
            out.update({"tube": {"hide": True}, "tube_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    skip = () if TUBE_FALL[k] is not None else ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l")
    return D3.biped(k, DIE_NAME, {"torso": {"r": -2.0}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=skip, face=KF.death_face)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {D3.contact_pose(DIE_NAME): [M.ground_dust(land, size_lu=8.0, seed=91, puffs=3, spread=1.2, soft=True)]}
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
