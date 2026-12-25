"""Whistle Archer: Samurai Age starter ranged (docs/design-history/item15-samurai-age.md 3 row 2, 6.4). ~68 lu.

ART PILOT (6.11): not in the manifest, the content or render_all; rendered only by tools/samurai_pilot_sheet.py.

Look (6.1-6.4, the cultural review's guards): a foot soldier (ashigaru class) in the plain black plate cuirass with
sparse paired team cords and no shoulder boards, a short plain lacquer skirt, the war hat (low, wide and shallow,
lacquered, rivet lines, a team band, the side's mark on its front, a chin cord), indigo sleeves and trousers, iron shin
guards and straw sandals. The back banner is the team field with the side's ring or diamond. He carries the tall
asymmetric bow, gripped well below its centre, and a back quiver of whistling arrows (a bulb behind a forked head,
banded fletching). The face is bare (the shared kit's youth, cropped under the hat).

Animation (6.4; timing as the Longbowman's shipped attack, 799 ms, the loose at impactAt 0.5419):
  idle    the bow stood upright at his side, he turns a whistling arrow and checks its bulb, blink
  walk    walk v3 jog at ground speed (card 65 x 1.25 = 81.25 lu/s), the bow carried upright
  attack  THE JAPANESE DRAW: nocks low, raises bow and arrow high over his head, lowers them as he draws, holds
          the full draw at the cheek (the long held extreme), looses (a twang ring); the bow turns in his hand so
          the string swings to its front, he holds the follow-through with both arms spread, then takes the next arrow
  hit     light: head snaps back, front foot up, the hat lifts
  die     D1 fling and spin, the bow flung away
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import kit_samurai as S
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "whistle_archer"
GAIT_NAME = "biped"
NAME = "Whistle Archer"
HEIGHT_LU = 68
CANVAS = (300, 266)
FEET = (140, 226)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32), "muzzle": (33, 34)}
NO_RETIME = True

HEAD_TYPE = H.card("shogun", "youth", tone="warm", look=(0.35, 0.05))
BUILD = "lean"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#E0B490", H.HAIRS["dark"])
SLEEVE = "#5A5F6C"
TROUSER = S.INDIGO
WOOD = "#8A6A4E"          # the bow's lacquered bamboo
BOW_BAND = S.LACQUER      # the rattan bindings round the limbs
GRIP = S.PLUM
STRING = "#EDE6D6"

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds(dict(S.KINDS, **{SKIN: "skin", HAIR: "fur", WOOD: "wood", STRING: "cloth"}))

HL = (0.0, B.ARM_Y["r"] - 1.5, B.HAND_Z)   # the bow hand (near side, so bow and arrow read)
UPPER, LOWER = 46.0, 24.0                 # the limbs above and below the grip: gripped well below the centre
BEND = 5.0
DRAWS = (0.0, 9.0, 18.0, -3.0, 2.0)       # rest, half, full, twang forward, twang back
ARROW = 34.0
AZ, AY = 4.0, 4.5
SHOULDER_L = (0.0, B.SHOULDER_Z)
SHOULDER_R = (0.0, B.SHOULDER_Z)
HELM_C = (1.6, 0.0, 60.0)


def _bow_x(z):
    L = UPPER if z >= 0 else LOWER
    return -BEND * (z / L) ** 2


RIG = None


def _arrow(rig, joint, nock, d=(1.0, 0.0, 0.0), L=ARROW):
    """A whistling arrow from `nock` along unit vector d (side plane): banded fletching, a cedar shaft, the bulb
    (two dark holes) behind a forked iron head."""
    nx, ny, nz = nock

    def p(t, up=0.0):
        return (nx + d[0] * t - d[2] * up, ny, nz + d[2] * t + d[0] * up)
    g = Geo().capsule(p(0.0), p(L - 6.0), 0.95, segs=8, rings=2)
    rig.part(joint, g, S.CEDAR, outline=0.6)
    g = Geo().blob(p(L - 4.6), (2.6, 2.0, 2.0), p=2.2, rot=(0, -math.degrees(math.atan2(d[2], d[0])), 0))
    rig.part(joint, g, S.HEMP, outline=0.6)
    g = Geo().sphere((p(L - 4.2)[0], ny - 1.7, p(L - 4.2)[2]), 0.6, cuts=2)
    g.sphere((p(L - 5.4, 0.9)[0], ny - 1.5, p(L - 5.4, 0.9)[2]), 0.5, cuts=2)
    rig.part(joint, g, S.LACQUER, outline=0)
    g = Geo().capsule(p(L - 2.4), p(L + 0.8, 1.6), 0.55, 0.35, segs=6, rings=2)
    g.capsule(p(L - 2.4), p(L + 0.8, -1.6), 0.55, 0.35, segs=6, rings=2)
    rig.part(joint, g, S.IRON_HI, finish="metal", outline=0.5)
    for sgn in (1, -1):
        pts = [p(1.0, 0.0), p(7.0, 0.0), p(5.4, 3.0 * sgn), p(0.2, 2.6 * sgn)]
        g = Geo().slab([(q[0], q[2]) for q in pts], ny, 0.7)
        rig.part(joint, g, S.HEMP, outline=0.5)
    g = Geo()
    for t in (2.4, 4.6):
        a, b = p(t, 0.0), p(t + 0.9, 0.0)
        g.capsule((a[0], ny - 0.5, a[2] - 2.4), (b[0], ny - 0.5, b[2] + 2.4), 0.45, 0.45, segs=6, rings=2)
    rig.part(joint, g, S.CEDAR_DK, outline=0, highlight=False)


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, TROUSER, S.TABI)
    S.shin_guards(rig)
    rig.joint("helm", "head", HELM_C)

    # the banner and the back quiver first (behind the body)
    S.sashimono(rig, "torso", (-12.2, 24.0), 91.0, flag=(14.6, 28.0), crest_r=4.0, y=2.5)
    g = Geo().blob((-10.6, 6.2, 22.5), (3.2, 2.6, 6.4), p=3.2, rot=(0, -14, 0))   # the quiver's box at the far hip
    rig.part("torso", g, S.LACQUER, finish="gloss", outline=0.6)
    for k, (dx, dz) in enumerate(((0.0, 0.0), (-2.4, -1.0), (2.2, -0.8))):
        base = (-11.0 + dx, 6.2 + 0.8 * k, 26.0)
        top = (-15.0 + dx * 1.6, 6.2 + 0.8 * k, 43.0 + dz)
        g = Geo().capsule(base, top, 0.8, segs=8, rings=2)
        rig.part("torso", g, S.CEDAR, outline=0.5)
        g = Geo().blob(top, (1.6, 0.8, 3.4), p=2.2, rot=(0, -14, 0))
        rig.part("torso", g, S.HEMP, outline=0.5)

    # torso: the plain plate cuirass with paired team cords, a hemp sash, the short skirt
    bface = S.plate_cuirass(rig, "torso", cords=((5.0, 2.0),))
    # a team cord (tasuki) tying back the sleeves, crossing the cuirass from the near shoulder to the far hip
    g = Geo()
    MW.ribbon(g, bface, [(-6.6, 36.0), (-1.0, 30.0), (4.2, 24.2), (8.6, 20.8)], 2.2, 0.7)
    rig.part("torso", g, team=True, outline=0.4)
    g = Geo().blob((0.4, 0, 20.2), (11.6, 10.6, 1.6), p=3.2, taper=(1.1, 1.0))
    rig.part("torso", g, S.HEMP)
    rig.secondary("hem", "hips", (0.5, 0, 18.5), (0.5, 0, 10.5), max_deg=10, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    S.kusazuri(rig, "hem", top=19.0, bottom=12.4, r_top=11.4, r_bot=12.8, lames=1, laced=False, splits=5)
    hem = Geo().blob((0.6, 0, 15.6), (12.9, 11.9, 3.6), p=2.2)
    hface = F.Face(rig, "hem", [hem])
    hem.bm.free()
    MW.folds(rig, "hem", hface, [[(x, 18.4), (x + 0.3, 13.4)] for x in (-4.0, -2.6, 5.0, 6.4)], w=0.7, team=True)

    # head under the war hat
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.2), r=(11.0, 10.4, 11.2), cx=11.8, cz=48.4,
           nose=(13.6, -0.6, 45.8), eye_r=(3.7, 3.4, 4.3), mouth_x=12.6, mouth_dz=-6.8, mouth_w=5.0, capped=True)
    S.jingasa(rig, "helm", c=(1.0, 0.0, 58.6), R=15.4, h=6.0)
    S.chin_cord(rig, "head", [(4.0, -10.8, 57.6), (7.0, -10.6, 46.0), (9.0, -7.6, 39.0), (10.4, -2.6, 37.8)])

    # arms: indigo sleeves, a lacquer bracer on the bow arm, bare hands
    B.arm_parts(rig, "r", SLEEVE, hand=SKIN, cuff=S.LACQUER)
    B.arm_parts(rig, "l", SLEEVE, hand=SKIN, cuff=S.LACQUER)
    g = Geo().blob((1.0, B.ARM_Y["r"] - 2.4, 25.0), (2.4, 1.2, 3.6), p=3.0)
    rig.part("fore_r", g, S.IRON, finish="metal", outline=0.5)

    # the bow on its own joint in the bow hand (it turns in the hand after the loose)
    hx, hy, hz = HL
    rig.joint("bow", "hand_r", HL)
    g = Geo()
    zs = [-LOWER + (LOWER + UPPER) * i / 16 for i in range(17)]
    for z0, z1 in zip(zs, zs[1:]):
        def rad(z):
            L = UPPER if z >= 0 else LOWER
            return 0.85 + 1.2 * (1 - abs(z) / L)
        g.capsule((hx + _bow_x(z0), hy, hz + z0), (hx + _bow_x(z1), hy, hz + z1), rad(z0), rad(z1), segs=10, rings=2)
    rig.part("bow", g, WOOD)
    g = Geo()
    for z in (-18.0, -9.0, 9.0, 20.0, 31.0, 40.0):
        L = UPPER if z >= 0 else LOWER
        r = 0.85 + 1.2 * (1 - abs(z) / L) + 0.3
        g.lathe([(r, -0.6), (r, 0.6)], (hx + _bow_x(z), hy, hz + z), segs=10)
    rig.part("bow", g, BOW_BAND, outline=0)
    g = Geo().capsule((hx + 0.2, hy, hz - 3.6), (hx + 0.2, hy, hz + 3.6), 2.5)
    rig.part("bow", g, GRIP)
    g = Geo()
    for z in (UPPER, -LOWER):
        g.sphere((hx + _bow_x(z), hy, hz + z), 1.3, cuts=3)
    rig.part("bow", g, S.LACQUER, outline=0.6)
    g = Geo().blob((hx + 0.6, hy - 2.5, hz), (3.8, 2.8, 4.0), p=2.3)
    rig.part("hand_r", g, SKIN)
    for k, d in enumerate(DRAWS):
        rig.joint(f"string{k}", "bow", HL, hidden=k != 0)
        nock = (hx + _bow_x(UPPER) - d, hy, hz + AZ)
        g = Geo().capsule((hx + _bow_x(UPPER), hy, hz + UPPER), nock, 0.5, segs=8, rings=2)
        g.capsule(nock, (hx + _bow_x(-LOWER), hy, hz - LOWER), 0.5, segs=8, rings=2)
        rig.part(f"string{k}", g, STRING, outline=0.5, outline_hex=S.CEDAR_DK)

    # the arrow, modelled nocked at full draw; poses slide it along the bow
    ax0 = hx + _bow_x(UPPER) - DRAWS[2]
    rig.joint("arrow", "hand_r", (ax0, hy - AY, hz + AZ), hidden=True)
    _arrow(rig, "arrow", (ax0, hy - AY, hz + AZ))
    rig.track("muzzle", "hand_r", (ax0 + ARROW + 1, hy - AY, hz + AZ))
    # the spare arrow in the draw hand (point down-forward)
    lx, ly, lz = 0.0, B.ARM_Y["l"], B.HAND_Z
    rig.joint("arrow_hand", "hand_l", (lx, ly, lz), hidden=True)
    _arrow(rig, "arrow_hand", (lx, ly - 2.5, lz + 10.0), d=(0.0, 0.0, -1.0), L=ARROW - 2.0)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.1, 52.07))


# -- poses -------------------------------------------------------------------------------------------------------------
def bow(a, f, w):
    return B.arm("r", a, f, w, w_rest=90.0)


DRAW_TWIST = 26.0
REACH = 4.0
DEPTH_SHIFT = -24.0 * 0.21


def strings(k):
    return {f"string{i}": {"show": i == k, "hide": i != k} for i in range(len(DRAWS))}


def draw_to(a, f, w, k, extra=(0.0, 0.0)):
    """Bow arm (a, f, w), string k drawn, the draw hand solved onto the nock."""
    d = DRAWS[k]
    bx, bz = B.fk_hand(SHOULDER_L, a, f)
    bx += REACH
    t = math.radians(w - 90.0)
    lx, lz = _bow_x(UPPER) - d, AZ
    nx = bx + lx * math.cos(t) - lz * math.sin(t) + extra[0]
    nz = bz + lx * math.sin(t) + lz * math.cos(t) + extra[1]
    ra, rf = B.ik2(SHOULDER_R, (nx - DEPTH_SHIFT, nz), elbow_down=True)
    pose = merge(bow(a, f, w), B.arm("l", ra, rf), {"arm_r": {"x": REACH}})
    pose.update(strings(k))
    return pose


def spare(show=True, r=0.0):
    return {"arrow_hand": {"show": show, "r": r}}


STANCE = merge(bow(-40, -25, 91), B.arm("l", -80, -58), {"torso": {"r": -2}, "arm_r": {"x": 4.0}}, strings(0))


def _idle(f):
    # on 2-4 he lifts the whistling arrow and turns it, checking the bulb
    peek = [0.0, 0.35, 1.0, 1.0, 0.4, 0.0][f]

    def extra(ctx):
        return merge(B.arm("l", -80 + 84 * peek, -58 + 140 * peek), {
            "arm_r": {"r": 1.5 * ctx["lag"]}, "hand_r": {"r": -2 * ctx["lag"]},
            "head": {"r": -4 * peek}, "arrow_hand": {"r": 80 * peek},
            "banner": {"r": 2.0 * ctx["lag"]}, "brow": {"z": -0.4 * peek}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l")}
    return M.idle_v2(f, merge(base, spare()), frames=6, extra=extra, blink=5, face_blink=F.expr("blink"))


SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED)
CARRY = merge(bow(-44, -26, 94), spare(r=-20), {"torso": {"r": -2}, "arm_r": {"x": 4.0}}, strings(0))


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])
        return merge(bow(-44 + 6 * c, -26 + 6 * c, 94 + 3 * lag),
                     {"banner": {"r": 5 * lag}, "hem": {"r": 4 * lag}})
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-8.0, twist=5.0, nod=3.0,
                     arms={"l": K.ArmChain("l")}, arm=30.0, elbow=(50.0, 85.0), extra=extra, report=report)


# attack: 799 ms, the loose at 433 ms (impactAt 0.5419, the Longbowman's shipped figure); 9 unique frames
#            nock raise lower FULL | LOOSE turn hold lower reload
ATTACK_MS = [55, 60, 70, 248, 60, 55, 55, 80, 116]
ATTACK_IMPACT = 4
AIM = 8.0


def _attack_pose(f):
    lean = [2, 0, 2, 4, 3, 2, 1, 0, -2][f]
    body = merge({
        "torso": {"r": lean, "rz": [8, 12, DRAW_TWIST - 6, DRAW_TWIST, DRAW_TWIST, 24, 18, 10, 4][f]},
        "head": {"r": [2, 8, 6, 6, 5, 4, 2, 0, 0][f], "rz": [-6, -14, -22, -24, -24, -20, -14, -8, -3][f]},
        "thigh_r": {"r": [4, 8, 12, 16, 16, 14, 10, 6, 2][f]}, "shin_r": {"r": [0, -2, -4, -6, -6, -4, -2, 0, 0][f]},
        "thigh_l": {"r": [-4, -8, -12, -16, -16, -14, -10, -6, -2][f]},
        "banner": {"r": [0, -2, -1, 0, 6, 3, 1, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=[0.0, 0.0, -0.5, -1.6, 1.4, 1.0, 0.5, 0.0, 0.0][f],
                    q=[0.02, 0.05, -0.02, -0.06, 0.07, 0.03, -0.02, 0.0, 0.0][f]))
    if f == 0:   # nocks low in front
        pose = merge(draw_to(-40, -6, 86, 0, extra=(0.0, 0.0)), body)
        pose["arrow"] = {"show": True, "x": DRAWS[2], "r": 0.0}
        pose = merge(pose, F.expr("o"))
    elif f == 1:   # RAISE: bow and arrow lifted high over his head, the arrow level
        pose = merge(draw_to(72, 88, 90, 0, extra=(1.0, 0.0)), body)
        pose["arrow"] = {"show": True, "x": DRAWS[2]}
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.6}})
    elif f in (2, 3):   # LOWER while drawing, then the full draw at the cheek
        k = f - 1
        a = [26.0, AIM - 14.0][k - 1]
        w = [AIM + 90.0, AIM + 84.0][k - 1]
        pose = merge(draw_to(a, a + 8, w, k), body)
        pose["arrow"] = {"show": True, "x": DRAWS[2] - DRAWS[k]}
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f == 4:   # LOOSE: the string snaps forward, the draw hand flies back open
        a = AIM - 8
        pose = merge(bow(a, a + 12, AIM + 84), B.arm("l", 172, 160), body, strings(3), {"arm_r": {"x": REACH}})
        pose = merge(pose, F.expr("yell"))
    elif f in (5, 6):   # the bow turns in the hand: the string swings round to its front; arms spread
        a = AIM - [11, 13][f - 5]
        pose = merge(bow(a, a + 10, AIM + 86), B.arm("l", [176, -176][f - 5], [168, 172][f - 5]), body,
                     strings(0), {"arm_r": {"x": REACH * 0.7}, "bow": {"rz": [120.0, 170.0][f - 5]}})
        pose = merge(pose, F.expr("o") if f == 5 else F.expr("grit"))
    elif f == 7:   # lowers the bow (turned back), reaches back to the quiver
        pose = merge(bow(-40, -6, 80), B.arm("l", 150, 200), body, strings(0), {"bow": {"rz": 60.0}})
    else:          # draws the next arrow and brings it down to the ready
        pose = merge(bow(-60, -14, 90), B.arm("l", -40, 60), spare(r=40), body, strings(0))
    return pose


def _attack_clip():
    ov = {
        4: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 18.0),
             "radii_lu": (6.0, 10.5), "a0": -50.0, "a1": 70.0, "color": "#FFF4D6"},
            {"kind": "burst", "joint": "hand_r", "point": (HL[0] + 6.0, HL[1], HL[2] + 4.0),
             "r0_lu": 5.0, "r1_lu": 10.0, "n": 4, "a0": -40.0, "arc": 80.0}],
        5: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 18.0),
             "radii_lu": (9.0,), "a0": -40.0, "a1": 60.0, "color": "#FFF4D6"}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov)


def _hit(k):
    def recoil(a):
        return {"head": {"r": 16 * a}, "torso": {"r": 12 * a},
                "thigh_r": {"r": 22 * max(a, 0)}, "shin_r": {"r": -26 * max(a, 0)},
                "arm_r": {"r": 14 * a}, "hand_r": {"r": 10 * a}, "arm_l": {"r": 30 * a}, "fore_l": {"r": 20 * a},
                "helm": {"z": 1.6 * max(a, 0), "r": 8 * a}, "banner": {"r": 10 * a},
                "brow": {"z": 1.6 * max(a, 0)}}
    return M.hit_light(k, merge(STANCE, spare()), recoil, face_hurt=F.expr("squeeze", "grit"),
                       face_back=F.expr("grit") if k == 2 else None)


def _die(k):
    flail = [0.3, 1.0, 1.0, 0.8, 0.2, 0.5, 0.1, 0.0, 0.0, 0.0][k]
    pose = merge(STANCE, M.die_d1(k, center_z=28.0, lie_z=11.0, height=HEIGHT_LU), {
        "torso": {"r": 10 * flail}, "head": {"r": 14 * flail - 6},
        "arm_r": {"r": 60 * flail + 20}, "hand_r": {"r": 30 * flail},
        "arm_l": {"r": 110 * flail + 30}, "fore_l": {"r": 40 * flail},
        "thigh_r": {"r": 40 * flail + 20}, "shin_r": {"r": -30 * flail},
        "thigh_l": {"r": -20 * flail + 10}, "shin_l": {"r": -20 * flail},
        "banner": {"r": -14 * flail + [0, 30, 175, 40, -20, -50, -64, -66, -66, -66][k]},
    })
    if k >= 5:   # the pole slides out of its holder past his head as he lands
        pose["banner"] = dict(pose["banner"], z=[0, 0, 0, 0, 0, 7.0, 9.0, 9.5, 9.5, 9.5][k])
    if k >= 2:   # the bow is flung away (it leaves the frame)
        pose = merge(pose, {"bow": {"hide": True}})
        pose.update({f"string{i}": {"hide": True} for i in range(len(DRAWS))})
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif k < 4:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": 2.0}})
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def clips():
    cl = [
        M.clip("idle", [_idle(f) for f in range(6)], [153, 154, 153, 153, 154, 153], loop=True),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        M.clip("hit", [_hit(k) for k in range(5)], M.HIT_MS),
        M.clip("die", [_die(k) for k in (0, 1, 2, 3, 4, 5, 6, 8)], M.DIE_MS,
               sequence=[0, 1, 2, 3, 4, 5, 6, 6, 7, 7], extra=M.die_meta(HEIGHT_LU)),
    ]
    return M.check_variants(M.check_contract(cl, attack_ms=799, attack_impact_at=0.5419))
