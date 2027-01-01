"""Bio-Weaver: Cosmic Age rare Support, heal (CONTENT_PLAN 5.8). A living-tendril healer, ~70 lu.

Look (A11, Cosmic palette): a slender star-legion healer in a flared team robe with a star-white hem and the pale
Cosmic star, a violet mantle, a star-white circlet with three star points over a dark visor band (mint eyes that
act). Living mint tendrils grow from the shoulders and the forearms and sway on follow-through; a mint seed-pod
glows at the belt.

"A viewer expects a druid of the stars: gliding softly, tendrils swaying, it flicks a tendril like a whip at
enemies and spreads its hands to heal."

Animation (ANIM_SPEC G2 brisk glide at card 65 x 1.25 = 81.25 lu/s, appendix B support):
  idle      item 57 C4: two uneven breaths on soft knees, the tendrils trail, the lash flicks, a blink
  walk      walk v3 brisk glide with the robe hem kicking, the tendrils trailing, a side sway
  attack    TENDRIL FLICK: draws the near arm back over the shoulder with the tendril coiled (the held extreme),
            then whips it forward, the tendril cracking out (an arc smear, the lash at the target)
  attack_b  PALM PULSE: both hands drawn in to the chest, leaning back (the held extreme), then thrust forward
            with a mint pulse ring
  hit       item 57 C3 (light table): the head snaps back, the tendrils whip, eyes > <
  die       item 57 C1 (deaths_v3 d1.heap): the knees fold under the robe, she sinks on her heels and slumps
            over sideways into a heap, the tendrils limp, spiral eyes

W4 (the detail standard): the robe's pleats (violet and team-dark), the mantle's folds, the pads' ridges, the legs'
creases and seams; soldier damage spots. No aimed clips: `aimdata` gives its attacks as an omni emitter (the
tendril lash and the pulse ring), as W2's Mesmerist.
"""
import math

from ageborn_art import face as FC
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_cosmic_wave as CW
from ageborn_art import kit_future as KF
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_medieval as KM
from ageborn_art import moves as M
from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "bio_weaver"
GAIT_NAME = "biped"
NAME = "Bio-Weaver"
HEIGHT_LU = 70
CANVAS = (300, 270)
FEET = (130, 232)
ANCHORS = {"head": (2, 70), "hitCenter": (0, 30), "muzzle": (26, 30)}
NO_RETIME = True

# W4 detail standard (look.py): the alien's lilac head is skin
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
# (r37) a clearer light-to-shadow gradient on the big smooth forms (the lilac head is the largest field) and the team
# robe as cloth (its folds' breakup; polymer's 0.03 left the robe top and the hips flat): r28 sat at micro 4.15 / 4.08
LOOK_SHADE = dict(FW.SHADE_SOLDIER, gradient=2.7, cavity=0.78)
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
# (r37b) the star white a step greyer, as the Halberdier's (the hem band, the sash, the gloves and the circlet's star
# points rang the extras' highlight share to 0.1005)
STAR_W4 = "#D6D1E8"
SKIN_PALETTE = FW.skin_palette({K.STAR: STAR_W4})
MATERIAL_KINDS = FW.kinds_cosmic({CW.LILAC: "skin", CW.LILAC_DK: "skin", "team": "cloth", STAR_W4: "ceramic"})

HR = (0.0, K.ARM_Y["r"], K.HAND_Z)
HL = (0.0, K.ARM_Y["l"], K.HAND_Z)
LASH_TIP = (HR[0] + 1.0, HR[1] - 1.0, HR[2] - 16.0)
TEND_DK = "#1C8A6A"


def _tendril(rig, joint, pts, r0=1.6, r1=0.7):
    g = Geo()
    n = len(pts) - 1
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        g.capsule(a, b, r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, segs=8, rings=2)
    rig.part(joint, g, glow=CW.MINT, outline=0.9, outline_hex=TEND_DK)


RIG = None


def _detail(rig):
    """W4: the robe's pleats (violet on the hem, team-dark on the hips and the robe top), the mantle's folds, the
    near pad's ridge, the legs' creases, team shin rims and boot seams (char space; decals cast)."""
    hem = FC.Face(rig, "hem", [Geo().blob((0.5, 0, 15.0), (12.4, 11.2, 6.2), p=2.6, taper=(1.25, 0.9))])
    FW.panel_lines(rig, "hem", hem, [[FW.sc(hem, x, 19.0, -10.0), FW.sc(hem, x - 0.6, 14.6, -11.8),
                                      FW.sc(hem, x - 1.2, 11.4, -12.6)] for x in (-6.0, -3.0, 0.0, 2.6, 5.0)],
                   fill=FW.LINE_ON_VIOLET, w=0.8)     # (r37: five pleats, not three)
    hips = FC.Face(rig, "hips", [Geo().blob((0, 0, 20.0), (11.0, 10.6, 7.4), p=2.6, taper=(1.12, 0.95))])
    FW.folds(rig, "hips", hips, [[FW.sc(hips, x, 25.0, -9.0), FW.sc(hips, x - 0.4, 19.0, -10.6)] for x in (-5.0, 2.0)],
             w=0.8, team=True)
    top = FC.Face(rig, "torso", [Geo().blob((0, 0, 28), (9.6, 9.4, 11.0), p=2.4, taper=(0.95, 1.05))])
    FW.folds(rig, "torso", top, [[FW.sc(top, -4.6, 31.0, -8.4), FW.sc(top, -5.4, 27.0, -9.0), FW.sc(top, -4.8, 24.2, -8.8)]],
             w=0.8, team=True)
    man = FC.Face(rig, "torso", [Geo().blob((-1.0, 0, 36.0), (11.0, 12.2, 5.4), p=2.4, taper=(1.2, 0.8))])
    FW.panel_lines(rig, "torso", man, [[FW.sc(man, x, 39.4, -10.0), FW.sc(man, x + 1.0, 33.2, -12.2)] for x in (-6.0, 1.0)],
                   fill=FW.LINE_ON_VIOLET, w=0.75)
    y = K.ARM_Y["r"]
    c = (0.4, y - 0.3 * K.SIDE_Y["r"], 37.4)
    pf = FC.Face(rig, "arm_r", [Geo().blob(c, (6.6, 5.6, 5.2), p=2.6)])
    FW.folds(rig, "arm_r", pf, [[FW.sc(pf, -4.0, 39.6, c[1] - 4.8), FW.sc(pf, 0.4, 41.2, c[1] - 5.2),
                                 FW.sc(pf, 4.8, 39.6, c[1] - 4.8)]], w=0.75, team=True)
    FW.cosmic_legs(rig, team_shin=True)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the back of the belt, below the near arm (higher up the arm and the shoulder pad cover it), the crystal
    shards growing from the crown of the helmet, swept back, the crystal chimes hanging from the back of the helmet"""
    rig.mark_spot_at("token", "torso", -9.0, 22.0, 7.5, 4, "stud")
    rig.mark_spot("crest", "head", (2.0, -2.0, 62.0), 14.0, 7, "shards")
    rig.mark_spot_at("motion", "head", -6.6, 43.3, 19.0, 10, "chimes", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier: scorches and a torn robe): the robe's hem (a strip), the near
    team pad, the team hips, the near team greave. (r37: no mantle mark: the near pad, the head and the near tendril
    hide the mantle, seen 0% in every clip.)"""
    rig.damage_spot("robe", "hem", (-2.0, -12.2, 13.6), 5.0, "cloth", kind="strip", normal=(0, -1, 0))
    rig.damage_spot("pauldron", "arm_r", (0.4, K.ARM_Y["r"] + 0.3 - 5.4, 37.6), 5.0, "metal", team=True,
                    normal=(0, -1, 0.2))
    rig.damage_spot("hips", "hips", (-4.0, -10.2, 19.0), 5.0, "cloth", team=True, normal=(0, -1, 0))
    rig.damage_spot("greave", "shin_r", (1.9, -K.LEG_Y - 4.2, 8.8), 5.0, "metal", team=True, normal=(0, -1, 0))


def build(rig):
    global RIG
    RIG = rig
    KC.skeleton_v3(rig, head=(1, 0, 39))
    KC.legs_v3(rig, boot=CW.VIOLET_DK, knee=None, thigh_r=4.3, team_shin=True)
    K.arm_parts(rig, "l", sleeve=CW.VIOLET, bracer=None, glove=CW.STAR)
    CW.robe(rig, hem_z=11.0, color=CW.VIOLET_DK, front=CW.STAR)
    g = Geo().blob((0, 0, 20.0), (11.0, 10.6, 7.4), p=2.6, taper=(1.12, 0.95))
    rig.part("hips", g, team=True)
    # torso: team robe top with the star, a star-white sash, a violet mantle; the seed pod at the belt
    g = Geo().blob((0, 0, 28), (9.6, 9.4, 11.0), p=2.4, taper=(0.95, 1.05))
    cf = FC.Face(rig, "torso", [g])
    star = KC.starmark(cf, Geo(), KM.scr(cf, (6.0, -8.0, 28.4)), s=0.95)
    rig.part("torso", star, KC.STAR_PALE, highlight=False, outline=0)
    rig.part("torso", g, team=True)
    g = Geo().blob((0.4, 0, 22.2), (10.2, 10.0, 2.2), p=3.4)
    rig.part("torso", g, CW.STAR, outline_hex=CW.STAR_TRIM)     # (r37: satin, not gloss: the extras' highlight)
    g = Geo().blob((-1.0, 0, 36.0), (11.0, 12.2, 5.4), p=2.4, taper=(1.2, 0.8))
    rig.part("torso", g, CW.VIOLET, finish="matte")
    g = Geo().blob((8.0, -9.0, 21.6), (2.6, 2.0, 3.0), p=2.2)
    rig.part("torso", g, glow=CW.MINT, outline=0.8, outline_hex=TEND_DK)
    # tendrils from the shoulders (follow-through)
    for i, (y, side) in enumerate(((-9.0, 1), (8.0, -1))):
        rig.secondary(f"tend{i}", "torso", (-6.0, y, 38.0), (-14.0, y, 22.0), max_deg=22, gain=1.4)
        _tendril(rig, f"tend{i}", [(-6.0, y, 38.0), (-11.0, y, 35.0), (-13.0, y, 28.0), (-11.0, y, 22.0), (-14.0, y, 18.0)])
    # an alien head: pale lilac skin, big cartoon eyes, a team circlet with three star points, two tendril locks
    head = Geo().blob((2.0, 0, 50.0), (11.4, 10.8, 12.0), p=2.2)
    KM.face2(rig, [head], CW.LILAC, 10.0, 51.5, eye_dy=(-6.8, 1.8), eye_r=(3.6, 3.4, 4.6), pupil_r=(1.6, 2.4, 2.6),
             brow=CW.LILAC_DK, brow_angry=False, mouth_w=5.2, mouth_dz=-7.0, mouth_shape="smile")
    rig.part("head", head, CW.LILAC, outline_hex=CW.LILAC_DK)
    g = Geo().lathe([(11.2, 0), (11.5, 1.6), (11.0, 3.0)], (2.0, 0, 56.0), (2.0, 0, 59.0), segs=26)
    rig.part("head", g, team=True, outline=0.6)
    for a in (-50, -10, 30):
        x = 2.0 + 11.0 * math.cos(math.radians(a))
        y = 11.0 * math.sin(math.radians(a)) * 0.95
        g = Geo().star((x, y - 0.6, 60.6), 2.4, 1.0, 1.0, points=4)
        rig.part("head", g, CW.STAR, finish="gloss", outline=0.6, outline_hex=CW.STAR_TRIM)
    for i, y in enumerate((-6.0, 5.0)):
        rig.secondary(f"lock{i}", "head", (-8.0, y, 54.0), (-14.0, y, 42.0), max_deg=20, gain=1.3)
        _tendril(rig, f"lock{i}", [(-8.0, y, 54.0), (-12.0, y, 50.0), (-12.5, y, 45.0), (-15.0, y, 41.0)], r0=1.8, r1=0.8)
    K.arm_parts(rig, "r", sleeve=CW.VIOLET, bracer=None, glove=CW.STAR)
    for s in ("r", "l"):
        y = K.ARM_Y[s]
        g = Geo().blob((0.2, y, K.HAND_Z + 3.6), (5.0, 4.8, 3.2), p=2.4, taper=(1.2, 0.9))
        rig.part(f"fore_{s}", g, team=True, outline=0.6)
        g = Geo().blob((0.4, y - 0.3 * K.SIDE_Y[s], 37.4), (6.6, 5.6, 5.2), p=2.6)
        rig.part(f"arm_{s}", g, team=True)
    # the lash tendril from the near wrist (coils on the hold, cracks out on the impact)
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)
    rig.joint("lash", "hand_r", HR)
    _tendril(rig, "lash", [(HR[0] + 1.0, HR[1] - 1.0, HR[2] - 1.0), (HR[0] + 2.0, HR[1] - 1.0, HR[2] - 6.0),
                           (HR[0] + 0.0, HR[1] - 1.0, HR[2] - 11.0), LASH_TIP], r0=1.4, r1=0.6)
    rig.track("muzzle", "hand_r", (HR[0] + 3.0, HR[1], HR[2]))
    rig.joint("pulse", "torso", (14.0, 0, 28.0), hidden=True)
    g = Geo().lathe([(5.0, 0), (7.6, 0.1), (7.6, 1.0), (5.0, 1.1)], (16.0, -10.0, 28.0), (17.0, -10.0, 28.0), segs=24)
    rig.part("pulse", g, glow=CW.MINT_CORE, outline=0.8, outline_hex=CW.MINT)


FACE_KO = {"g_hurt": ("squeeze", "grit"), "g_wide": ("o",), "g_spiral": ("spiral", "tongue")}


def _eyes(name):
    return {"g_angry": FC.expr("grit"), "g_squint": FC.expr("squeeze"), "g_wide": FC.expr("yell"),
            "g_happy": {}, "eyes": {}}[name]


def arms(r, l):
    a, f = K.ik2(K.SH, r)
    la, lf = K.ik2(K.SH, l)
    return merge(K.arm("r", a, f), K.arm("l", la, lf))


STANCE = merge(arms((6.0, 25.0), (4.0, 24.0)), {"torso": {"r": -1.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths, the tendrils trailing the breath a beat late; on the second the
    # lash curls up and flicks (keys 3-5), a blink
    flick = [0.0, 0.0, 0.0, 0.6, 1.0, 0.2][f]

    def extra(ctx):
        return {"tend0": {"r": 6 * ctx["lag"]}, "tend1": {"r": -5 * ctx["lag"]}, "lash": {"r": 8 * ctx["c"] - 22 * flick},
                "head": {"r": 4.0 * flick}}
    # (push 21: a gentler swell; the full one made the idle taller than the sheet's +2% allows)
    return M.idle_v3(f, STANCE, bob=0.9, chest=0.01, extra=extra, blink=1, face_blink=FC.expr("blink"))


SPEED = 81.25
LEGS = KC.legs_ik()
GAIT = KC.jog_gait(LEGS, SPEED, cycle_ms=616, stance=0.58, lift=4.6, kick=2.0, toe_off=20.0, early_lift=1.4)
GLIDE_BOB = [-2.8, -3.4, 0.0, 1.2]


def _walk(f, report=None):
    def extra(ctx):
        c = math.cos(ctx["lag_p"])
        return merge(arms((4.0 + 3.0 * c, 24.0), (2.0 - 3.0 * c, 24.0)), {
            "lash": {"r": 10 * c}, "body": {"rx": 3 * math.sin(ctx["p"])}, "head": {"rx": -3 * math.sin(ctx["p"])}})
    return M.walk_v3(RIG, f, {"torso": {"r": -1.0}}, GAIT, legs=LEGS, bob=GLIDE_BOB, sq=M.BRISK_SQ, lean=-4.0, twist=5.0,
                     nod=3.0, sway=5.0, extra=extra, report=report)


# -- attack: tendril flick (900 ms, the lash lands at 450 ms = 0.5) -------------------------------------
ATTACK_MS = [60, 80, 100, 160, 50, 100, 90, 90, 80, 90]
ATTACK_IMPACT = 5
A_R = [(6, 25), (2, 34), (-4, 42), (-6, 44), (6, 42), (15, 34), (14, 31), (11, 28), (8, 26), (6, 25)]
A_LASH = [0, 60, 130, 150, 90, 20, 10, 0, 0, 0]
A_T = [-1, 3, 6, 8, -4, -12, -10, -6, -2, -1]
A_EYES = ["eyes", "g_angry", "g_angry", "g_squint", "g_angry", "g_wide", "g_happy", "eyes", "eyes", "eyes"]


def _a_pose(f):
    pose = merge(arms(A_R[f], (4.0 + (4.0 if f in (2, 3) else 0.0), 24.0)), {
        "torso": {"r": A_T[f]}, "head": {"r": -0.5 * A_T[f]}, "lash": {"r": A_LASH[f], "sz": 1.25 if f == 5 else 1.0},
        "tend0": {"r": [0, 6, 12, 14, 0, -14, -10, -4, 0, 0][f]},
        "thigh_r": {"r": [0, -4, -8, -10, 12, 22, 20, 12, 4, 0][f]}, "shin_r": {"r": [0, -2, -4, -4, -10, -16, -14, -8, -2, 0][f]},
        "thigh_l": {"r": [0, 8, 12, 14, -8, -16, -14, -8, -2, 0][f]},
    }, M.body_about((0, 0, 24), x=[0, -0.5, -1.5, -2, 1, 3.5, 3, 1.5, 0.5, 0][f], q=[0, 0.02, 0.04, 0.05, 0, -0.08, -0.03, 0, 0, 0][f]))
    return KI.ground_feet(RIG, merge(pose, _eyes(A_EYES[f])), LEGS)


LASH_ARC = {"kind": "arc", "joint": "lash", "inner": (HR[0] + 1.0, HR[1] - 1.0, HR[2] - 6.0), "outer": LASH_TIP,
            "color": CW.MINT, "white": 0.35, "taper": 0.2, "lines": 2, "t0": 0.0, "t1": 1.0}


def _attack_clip():
    # (W4: two-tone soft arcs: one flat crescent per swing frame)
    ov = {4: FW.smear_soft(dict(LASH_ARC, **{"from": 3}), band=0.5), 5: FW.smear_soft(dict(LASH_ARC, **{"from": 4}), band=0.5) +
          CW.fire_fx("lash", LASH_TIP, CW.MINT_CORE, a0=-30.0)}
    return M.clip("attack", [_a_pose(f) for f in range(10)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  extra={"holdStep": 3})


# -- attack B: palm pulse ------------------------------------------------------------------------------
B_R = [(6, 25), (3, 30), (1, 31), (0, 31), (8, 31), (15, 31), (14, 30), (11, 28), (8, 26), (6, 25)]
B_L = [(4, 24), (3, 30), (1, 31), (0, 31), (8, 32), (15, 33), (14, 31), (10, 27), (6, 25), (4, 24)]
B_T = [-1, 6, 12, 14, 0, -12, -10, -6, -2, -1]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    pose = merge(arms(B_R[f], B_L[f]), {
        "torso": {"r": B_T[f]}, "head": {"r": -0.4 * B_T[f]}, "pulse": {"show": f in (5, 6)},
        "tend0": {"r": [0, 8, 14, 16, 4, -12, -10, -4, 0, 0][f]}, "tend1": {"r": [0, -6, -12, -14, -2, 10, 8, 4, 0, 0][f]},
        "lash": {"r": 20 if f in (2, 3) else 0},
    }, M.body_about((0, 0, 24), x=[0, -1, -2, -2.5, 0.5, 3, 2.5, 1, 0, 0][f], z=[0, 0.5, 1.0, 1.2, 0, -1.5, -1, 0, 0, 0][f]))
    return KI.ground_feet(RIG, merge(pose, _eyes(A_EYES[f])), LEGS)


def _attack_b():
    ov = {3: CW.rings_fx("torso", (8.0, -10.0, 31.0), (5.0, 7.5), CW.MINT, -180.0, 180.0),     # (r37: mint, not its core)
          5: CW.fire_fx("hand_r", (HR[0] + 3.0, HR[1], HR[2]), CW.MINT_CORE, a0=-60.0) + CW.dust_fx(16.0, 421)}
    return M.clip("attack_b", [_b_pose(f) for f in range(10)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse={0: ("attack", 0), 9: ("attack", 9)}, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light: the head snaps back, the tendrils and the lash whip a beat behind
    def recoil(a):
        # (push 21: a smaller head snap, so the hair locks swing less wide)
        return {"head": {"r": -9 * a}, "tend0": {"r": 12 * a}, "tend1": {"r": 10 * a}, "lash": {"r": 14 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die (C1, C10): deaths_v3 "d1.heap", the age's vertical collapse. Her knees fold under the robe, she sinks onto
# her heels (the hem pools round her), the tendrils go limp and she slumps over sideways into a heap of robe
DIE_NAME = "d1.heap"
DIE_CZ, DIE_LIE = 28.0, 11.0
DIE_TUCK = [0, 0, 0, 0, 0.4, 0.8, 1.0, 1.0]
DIE_DZ = [-0.1, 2.6, 1.8, 7.1, 11.4, 10.2, 9.6, 11.2]      # settles each pose on the ground, the robe under her (measured)


def _die(k):
    def extra(kk, ctx):
        t = min(1.0, max(ctx["sit"], ctx["knees"]))
        return {"body": {"z": DIE_DZ[kk]},
                "hem": {"sz": 1.0 - 0.5 * t, "sx": 1.0 - 0.15 * t}, "head": {"r": 22 * DIE_TUCK[kk]},
                "tend0": {"r": -18 * ctx["flail"] - 30 * t}, "tend1": {"r": -18 * ctx["flail"] - 26 * t},
                "lash": {"r": 12 * ctx["flail"] - 40 * t},
                # (push 21) she draws her knees up into the heap as she lies, which also keeps the lying frames
                # inside the sheet's +2%
                "thigh_r": {"r": 34 * DIE_TUCK[kk]}, "shin_r": {"r": -50 * DIE_TUCK[kk]},
                "thigh_l": {"r": 30 * DIE_TUCK[kk]}, "shin_l": {"r": -46 * DIE_TUCK[kk]}}
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    face=lambda kk, c: (FC.expr("squeeze", "grit") if kk == 0 else
                                        FC.expr("o") if kk < c else FC.expr("spiral", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {D3.contact_pose(DIE_NAME): [M.ground_dust(land, size_lu=8.0, seed=93, puffs=3, spread=1.2, soft=True)]}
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
    return M.check_variants(M.check_contract_v2(cl, attack_ms=900, attack_impact_at=0.5))
