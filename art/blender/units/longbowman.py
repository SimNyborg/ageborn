"""Longbowman: Medieval Age ranged (DESIGN A5.3). Longbow, arrow, ~68 lu.

Look (A11): a wiry archer in a team hood with a long liripipe tail, a leather jerkin over a
team tunic, slate hose and cuffed boots, a leather quiver of big parchment-fletched arrows on
his back, a bracer on the bow arm, and a longbow as tall as he is, held diagonally in the near
hand. He carries a spare arrow in the draw hand. Detail standard (art round W2): the hood's
face opening edged team-dark, a dagged collar, the liripipe's end team-dark, the jerkin's
stitched panels, the skirt in pleats and a yew bow with a pale sapwood back; damage spots on
the hood, collar, jerkin and skirt; aimed volleys at flyers (attack_up70, attack_b_up45/up70).

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`, `kit_medieval.py`):
  idle    lifts the spare arrow and squints down the shaft (checks it is straight), blink
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1): the bow carried low in the bow
          hand, the draw hand pumping with the spare arrow, planted feet, the hood tail late
  attack_b  KNEEL AND LOOSE: drops to one knee and draws to the cheek on a flat aim (the held
          extreme reads low and level), looses and rises
  attack  HIGH-ARC VOLLEY: nocks the spare arrow, raises the bow and leans back into a full
          draw aimed up at the sky (the long held extreme), the string snaps (a twang ring),
          the bow arm kicks and the string vibrates for two frames, then he pulls the next
          arrow from the quiver. The arrow leaves `muzzle` on the release frame.
  hit     light: head snaps back, front foot up, eyes squeezed, overshoot forward
  die     D1 fling and spin: spins back, lands on his back, X eyes and tongue
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art import aimed
from ageborn_art import look
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "longbowman"
GAIT_NAME = "biped"
NAME = "Longbowman"
HEIGHT_LU = 68
CANVAS = (256, 244)
FEET = (104, 218)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32), "muzzle": (33, 34)}  # muzzle: release frame
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval lean sculpt (a long face and chin, a long nose, eyes narrowed in
# a squint under thin brows) with his small goatee: the age's starter archer, a lean build
HEAD_TYPE = H.card("medieval", "lean", beard="goatee", lid=0.42, low_lid=0.2, pupil_k=0.8, look=(0.5, 0.15),
                   tone="porcelain")
BUILD = "lean"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#EBC4A0", "#5A3F2C")
LEATHER = "#7A6352"
DARK_LEATHER = "#584839"
HOSE = "#6B7682"
SLEEVE = "#61704D"
BOOT = "#4F433B"
WOOD = "#B89C78"
GRIP = "#8E2A4A"
STRING = "#EDE6D6"
PARCH = "#E8DFC8"
STEEL = "#A7B0BB"
GOLD = "#D4A437"

# the detail standard (art round W2): the hood in two tones (a team-dark band round the face opening, the dagged
# collar's points and the liripipe's tail), the jerkin as leather (a darker stitched seam and lacing down its front),
# the tunic's skirt in pleats, the bow as wood with a lighter back and horn tips, a gold-trimmed bracer
LEATHER_DK = "#4A3C30"    # the jerkin's seam and lacing
BOW_BACK = "#D2BC98"      # the stave's lighter back (two-tone wood)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", HAIR: "fur", LEATHER: "leather", DARK_LEATHER: "leather",
                           LEATHER_DK: "leather", HOSE: "cloth", SLEEVE: "cloth", BOOT: "leather", WOOD: "wood",
                           BOW_BACK: "wood", GRIP: "leather", STRING: "cloth", PARCH: "cloth", STEEL: "iron",
                           GOLD: "gold", "team": "cloth"})

# Greenwood Archer (DESIGN A5.8, rare: "moss and leaf greens, hood and leaf trim"): the jerkin moss, the hose and the
# quiver forest green, the sleeves leaf green, the feather and the fletching pale leaf, and a trim of leaves round the
# hood's face opening and the collar; the hood, its tail and the skirt stay team. W2 review (nit 2: barely told from
# the Longbowman at 1x): a mantle of big leaves over the shoulders that breaks the silhouette, and leaves bound to the
# bow above and below the grip.
LEAF = "#6E8E3E"          # hue 87: just outside the A11 orange-yellow team band (350-81)
LEAF_DK = "#4C6A2E"
# the greens sit at hue 83-99 (outside the band); the wood and the parchment inside it keep saturation <= 0.38
GREEN = {LEATHER: "#5C6B45", DARK_LEATHER: "#434E32", LEATHER_DK: "#353E28", HOSE: "#4F6046", SLEEVE: "#789152",
         PARCH: "#D3DCB0", BOOT: "#4A3F30", WOOD: "#A08C68", BOW_BACK: "#C7B184"}
SKINS = {"greenwood_archer": {
    "palette": MW.skin_palette(GREEN),
    "kinds": dict({v: k for v, k in ((GREEN[LEATHER], "leather"), (GREEN[DARK_LEATHER], "leather"),
                                     (GREEN[LEATHER_DK], "leather"), (GREEN[HOSE], "cloth"), (GREEN[SLEEVE], "cloth"),
                                     (GREEN[PARCH], "cloth"), (GREEN[BOOT], "leather"), (GREEN[WOOD], "wood"),
                                     (GREEN[BOW_BACK], "wood"))}, **{LEAF: "cloth", LEAF_DK: "cloth"})}}
SKINS["greenwood_archer"]["kinds"] = MW.kinds(SKINS["greenwood_archer"]["kinds"])

HL = (0.0, B.ARM_Y["r"] - 1.5, B.HAND_Z)   # bow hand (near side, so bow and arrow read)
BOW_HALF = 34.0                       # grip to tip
BOW_BEND = 6.0                        # tips sit this far behind the grip (toward the archer)
DRAWS = (0.0, 9.0, 17.0, -3.2, 2.2)   # string draw beyond the tips (rest, half, full, twang fwd, twang back)
ARROW = 34.0
AZ, AY = 4.5, 4.5   # the arrow rides above the fist and in front of the bow arm
SHOULDER_L = (0.0, B.SHOULDER_Z)
SHOULDER_R = (0.0, B.SHOULDER_Z)


def _bow_x(z):
    return -BOW_BEND * (z / BOW_HALF) ** 2


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, HOSE, BOOT, cuff=DARK_LEATHER)

    # quiver on the back (drawn first so the body covers its lower end)
    g = Geo().capsule((-9.5, 5.0, 22.0), (-13.5, 5.0, 44.0), 3.8, 4.2)
    rig.part("torso", g, DARK_LEATHER)
    g = Geo()
    for dx, dy, dz in ((0, -1.2, 0.0), (-2.8, 1.0, -0.8), (2.4, 1.2, -0.6), (-1.0, 0.0, 1.2)):
        g.slab([(-14.6 + dx, 45.5 + dz), (-12.0 + dx, 46.5 + dz), (-12.6 + dx, 52.5 + dz), (-15.4 + dx, 51.5 + dz)],
               5.0 + dy, 1.4, rot=(0, -12, 0), origin=(-14.0, 5.0, 46.0))
    rig.part("torso", g, PARCH, outline=0.8)
    g = Geo()
    for dx, dy in ((0, -1.2), (-2.8, 1.0), (2.4, 1.2)):
        g.capsule((-13.8 + dx, 5.0 + dy, 44.0), (-14.4 + dx, 5.0 + dy, 46.2), 0.7)
    rig.part("torso", g, WOOD, outline=0)
    g = Geo()   # two leather bands round the quiver
    for z in (27.0, 38.0):
        t = (z - 22.0) / 22.0
        g.lathe([(4.2, 0), (4.5, 0.4), (4.5, 1.6), (4.2, 2.0)], (-9.5 - 4.0 * t, 5.0, z), (-9.5 - 4.0 * t - 0.36, 5.0, z + 2.0), segs=14)
    rig.part("torso", g, LEATHER, outline=0.5)

    # torso: team tunic, leather jerkin, belt
    g = Geo().blob((0, 0, 27.0), (10.2, 9.4, 11.6), p=2.3, taper=(1.12, 0.92))
    rig.part("torso", g, team=True)
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.6, 0, 14.8), (11.4, 10.4, 4.8), p=2.7, taper=(1.12, 1.0))
    hem_face = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    # W2: the tunic's skirt below the belt in pleats (team-dark folds; authored space, the hem sits 2.6 lu higher)
    MW.folds(rig, "hem", hem_face, [[(x, 15.8), (x + 0.5, 10.6)] for x in (-8.0, -4.0, 0.0, 4.0, 8.0)], w=1.3)
    g = Geo().blob((0.4, 0, 28.5), (10.8, 9.9, 8.4), p=2.8, taper=(1.02, 0.94))
    g.clip((0, 0, 36.0), (0, 0, 1))
    jerkin_face = F.Face(rig, "torso", [g])
    rig.part("torso", g, LEATHER)
    g = Geo().blob((0.4, 0, 20.4), (11.4, 10.4, 1.8), p=3.2)
    rig.part("torso", g, DARK_LEATHER)
    g = Geo().blob((11.3, -2.2, 20.4), (1.2, 2.0, 2.0), p=3.0)
    rig.part("torso", g, GOLD, finish="metal", outline=0.8)
    # W2: the jerkin as leather: two darker stitched panel seams down its side (the strap crosses its front)
    for pts in (((-7.0, 34.4), (-6.6, 30.0), (-7.0, 25.8)), ((-0.8, 34.8), (-0.4, 30.0), (-0.8, 25.6))):
        MW.seam(rig, "torso", jerkin_face, list(pts), fill=LEATHER_DK, w=1.3)
    # quiver strap across the chest
    g = Geo().capsule((9.4, -3.0, 22.5), (4.0, -9.0, 35.5), 1.3)
    rig.part("torso", g, DARK_LEATHER, outline=0.8)

    # head (heads.py): the lean sculpt with a goatee in the hood's face opening; team hood with a cape and a long
    # liripipe tail
    hood = Geo().blob((0.5, 0, 51.5), (12.6, 12.0, 13.0), p=2.3, taper=(1.02, 0.86), shift=(-0.12, 0))
    hood.clip((6.8, 0, 50.0), (1, 0, 0.22))
    hood.blob((-1.0, 0, 64.5), (6.0, 5.0, 3.6), p=2.2, rot=(0, -20, 0))  # hood point
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.2), r=(11.0, 10.4, 11.2), cx=11.8, cz=48.4,
           nose=(13.6, -0.6, 45.8), eye_r=(3.7, 3.4, 4.3), mouth_x=12.6, mouth_dz=-6.8, mouth_w=5.0, capped=True,
           extra_geos=[hood])
    hood_face = F.Face(rig, "head", [hood])
    rim = MW.cut_loop(hood, (6.8, 0, 50.0), (1, 0, 0.22))
    rig.part("head", hood, team=True)
    # W2: the hood's face opening rolled in a team-dark facing (the hood in two tones) and two creases down its side
    # below the feather (the cloth gathering toward the collar)
    MW.piping(rig, "head", rim, 1.2)
    MW.folds(rig, "head", hood_face, [[(0.6, 57.0), (-1.2, 52.0), (-3.0, 46.6)],
                                      [(-5.0, 57.4), (-7.4, 52.4), (-9.6, 47.6)]], w=1.3)
    if getattr(rig, "skin", None) == "greenwood_archer":
        _leaves(rig, hood_face, rim)
    # the hood's collar with a dagged edge: five team points hanging over the jerkin, splayed a little outward
    g = Geo().blob((0.5, 0, 38.2), (11.0, 11.6, 4.2), p=2.6, taper=(1.1, 0.9))
    for a in (22, 56, 90, 124, 158):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        p0 = (0.5 + 9.2 * c, -9.7 * s, 35.6)
        g.lathe([(3.3, 0), (0, 5.0)], p0, (p0[0] + 0.35 * c, p0[1] - 0.35 * s, p0[2] - 1.0), segs=10)
    rig.part("torso", g, team=True)
    if getattr(rig, "skin", None) == "greenwood_archer":
        _mantle(rig)
    rig.secondary("tail", "head", (-10.0, 0, 55.0), (-24.0, 0, 44.0), max_deg=18, gain=1.3)
    g = Geo().capsule((-10.0, 0, 55.0), (-17.0, 0, 50.5), 3.6, 2.6)
    rig.part("tail", g, team=True)
    g = Geo().capsule((-17.0, 0, 50.5), (-24.0, 0, 44.0), 2.6, 1.6)   # the liripipe's end, team-dark
    look.team_part(rig, "tail", g)
    # a jaunty parchment feather on the hood (a follow-through secondary)
    rig.secondary("feather", "head", (-2.0, -9.0, 58.5), (-12.0, -9.0, 63.0), max_deg=16, gain=1.2)
    g = Geo().blob((-6.0, -9.6, 60.5), (7.2, 1.0, 2.1), p=2.0, rot=(0, 28, 0))
    rig.part("feather", g, PARCH, outline=0.8)

    # arms: green linen sleeves, leather bracer on the bow arm, bare hands
    B.arm_parts(rig, "r", SLEEVE, hand=SKIN, cuff=LEATHER, glove_finish="matte")
    B.arm_parts(rig, "l", SLEEVE, hand=SKIN, cuff=LEATHER)

    # the longbow in the far hand, modelled upright (rest direction 90): a D-shaped stave
    hx, hy, hz = HL
    g = Geo()
    n = 10
    for i in range(n):
        z0 = -BOW_HALF + 2 * BOW_HALF * i / n
        z1 = -BOW_HALF + 2 * BOW_HALF * (i + 1) / n
        r0 = 0.9 + 1.4 * (1 - abs(z0) / BOW_HALF)
        r1 = 0.9 + 1.4 * (1 - abs(z1) / BOW_HALF)
        g.capsule((hx + _bow_x(z0), hy, hz + z0), (hx + _bow_x(z1), hy, hz + z1), r0, r1, segs=10, rings=2)
    bow_face = F.Face(rig, "hand_r", [g])
    rig.part("hand_r", g, WOOD)
    # W2: a yew self bow in two woods: the pale sapwood back (the side toward the foe) along each limb
    g = Geo()
    for i in range(1, n - 1):
        z0 = -BOW_HALF + 2 * BOW_HALF * i / n
        z1 = -BOW_HALF + 2 * BOW_HALF * (i + 1) / n
        r = 0.9 + 1.4 * (1 - abs(z0 + z1) / (2 * BOW_HALF))
        p0 = K.scr(bow_face, (hx + _bow_x(z0) + 0.5 * r, hy, hz + z0))
        p1 = K.scr(bow_face, (hx + _bow_x(z1) + 0.5 * r, hy, hz + z1))
        m = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
        bow_face.stroke(g, bow_face.hit(*m), [(p0[0] - m[0], p0[1] - m[1]), (p1[0] - m[0], p1[1] - m[1])],
                        0.8 * r, 0.3)
    rig.part("hand_r", g, BOW_BACK, outline=0, highlight=False)
    g = Geo().capsule((hx + 0.2, hy, hz - 4.0), (hx + 0.2, hy, hz + 4.0), 2.8)
    rig.part("hand_r", g, GRIP)
    g = Geo()
    for sgn in (-1, 1):
        g.sphere((hx + _bow_x(BOW_HALF), hy, hz + sgn * BOW_HALF), 1.5, cuts=3)
    rig.part("hand_r", g, DARK_LEATHER, outline=0.8)
    if getattr(rig, "skin", None) == "greenwood_archer":   # leaves bound to the stave above and below the grip
        geos = {LEAF: Geo(), LEAF_DK: Geo()}
        for k, (z, ang) in enumerate(((7.0, 35.0), (9.5, 150.0), (-7.0, -40.0), (-9.5, -145.0))):
            a = math.radians(ang)
            c = (hx + _bow_x(z) - 0.4, hy - 1.8, hz + z)
            d = (math.cos(a), 0.0, math.sin(a))
            geos[LEAF_DK if k % 2 else LEAF].capsule(c, (c[0] + d[0] * 5.2, c[1] - 0.3, c[2] + d[2] * 5.2), 1.6, 0.45,
                                                    segs=10, rings=2)
        for fill, g in geos.items():
            rig.part("hand_r", g, fill, outline=0.5)
    # the bow hand sits in front of the grip
    g = Geo().blob((hx + 0.6, hy - 2.5, hz), (3.8, 2.8, 4.0), p=2.3)
    rig.part("hand_r", g, SKIN)

    # strings: rest, half draw and full draw (one visible per frame)
    tx = hx + _bow_x(BOW_HALF)
    for k, d in enumerate(DRAWS):
        rig.joint(f"string{k}", "hand_r", (tx, hy, hz), hidden=k != 0)
        nock = (tx - d, hy, hz + AZ)
        g = Geo().capsule((tx, hy, hz + BOW_HALF), nock, 0.55, segs=8, rings=2)
        g.capsule(nock, (tx, hy, hz - BOW_HALF), 0.55, segs=8, rings=2)
        rig.part(f"string{k}", g, STRING, outline=0.5, outline_hex=DARK_LEATHER)

    # the arrow, modelled nocked at full draw; poses slide it along the bow
    ax0 = tx - DRAWS[2]
    rig.joint("arrow", "hand_r", (ax0, hy - AY, hz + AZ), hidden=True)
    g = Geo().capsule((ax0, hy - AY, hz + AZ), (ax0 + ARROW - 4, hy - AY, hz + AZ), 1.1, segs=8, rings=2)
    rig.part("arrow", g, WOOD, outline=0.6)
    g = Geo().lathe([(0, 0), (2.7, 0.8), (0, 6.0)], (ax0 + ARROW - 4.5, hy - AY, hz + AZ),
                    (ax0 + ARROW + 4, hy - AY, hz + AZ), segs=10)
    rig.part("arrow", g, STEEL, finish="metal", outline=0.6)
    g = Geo().slab([(ax0 + 1, hz + AZ), (ax0 + 6.5, hz + AZ), (ax0 + 4.5, hz + AZ + 3.1), (ax0 - 0.5, hz + AZ + 2.7)],
                   hy - AY, 0.8)
    g.slab([(ax0 + 1, hz + AZ), (ax0 + 6.5, hz + AZ), (ax0 + 4.5, hz + AZ - 3.1), (ax0 - 0.5, hz + AZ - 2.7)],
           hy - AY, 0.8)
    rig.part("arrow", g, PARCH, outline=0.6)
    # the spare arrow held in the draw hand (point down-forward), shown when not on the bow
    lx, ly, lz = 0.0, B.ARM_Y["l"], B.HAND_Z
    rig.joint("arrow_hand", "hand_l", (lx, ly, lz), hidden=True)
    g = Geo().capsule((lx, ly - 2.5, lz + 10.0), (lx, ly - 2.5, lz - 18.0), 1.1, segs=8, rings=2)
    rig.part("arrow_hand", g, WOOD, outline=0.6)
    g = Geo().lathe([(0, 0), (2.7, 0.8), (0, 6.0)], (lx, ly - 2.5, lz - 17.5), (lx, ly - 2.5, lz - 24.5), segs=10)
    rig.part("arrow_hand", g, STEEL, finish="metal", outline=0.6)
    g = Geo().slab([(lx, lz + 5.0), (lx, lz + 10.5), (lx + 3.1, lz + 8.5), (lx + 2.7, lz + 3.5)], ly - 2.5, 0.8)
    g.slab([(lx, lz + 5.0), (lx, lz + 10.5), (lx - 3.1, lz + 8.5), (lx - 2.7, lz + 3.5)], ly - 2.5, 0.8)
    rig.part("arrow_hand", g, PARCH, outline=0.6)
    # the arrow spawns where its head rests at full draw
    rig.track("muzzle", "hand_r", (ax0 + ARROW + 3, hy - AY, hz + AZ))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.1, 52.07))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of his bow arm, the bear paw on the crown of his hood (he wears no helm: the hood carries the crest),
    the mantling from the top of the hood, clear of the liripipe tail that hangs lower."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour")
    rig.mark_spot("crest", "head", (2.0, -2.0, 69.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "head", -4.0, 67.0, 18.0, 10, "mantling", team=True, turn=-25, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier): the hood tears (the largest team field the bow and the
    arms leave clear), the collar and the jerkin scuff, and a strip hangs from the skirt."""
    rig.damage_spot_at("hood", "head", -4.0, 53.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("collar", "torso", 1.0, 40.0, 6.0, "cloth", team=True)
    rig.damage_spot_at("jerkin", "torso", -4.0, 29.5, 6.0, "hide", fill=LEATHER)
    rig.damage_spot_at("skirt", "hem", 0.0, 15.0, 8.0, "cloth", kind="strip", team=True)


def _mantle(rig):
    """Greenwood Archer (W2 review nit 2): a mantle of big leaves over the shoulders, two overlapping rows hanging
    from the collar round the camera side and the back (6-7 lu leaves in two greens), so the skin's silhouette and
    its green read at 1x."""
    geos = {LEAF: Geo(), LEAF_DK: Geo()}
    k = 0
    for row, (z, rad, ln, angs) in enumerate(((37.6, 11.6, 6.6, (12, 40, 68, 96, 124, 152, 176)),
                                              (35.4, 12.4, 6.0, (26, 54, 82, 110, 138, 164)))):
        for a in angs:
            t = math.radians(a)
            c, s_ = math.cos(t), math.sin(t)
            root = (0.5 + rad * c, -rad * s_ * 1.04, z)
            out = (c * 0.45, -s_ * 0.45, -0.89)
            tip = (root[0] + out[0] * ln, root[1] + out[1] * ln, root[2] + out[2] * ln)
            geos[LEAF_DK if (k + row) % 2 else LEAF].capsule(root, tip, 1.9, 0.55, segs=10, rings=2)
            k += 1
    for fill, g in geos.items():
        rig.part("torso", g, fill, outline=0.6)


def _leaves(rig, face, rim):
    """Greenwood Archer: a garland of leaves on the hood's facing, down the near half of the face opening in two
    greens, each leaf tipped 30 degrees off the rim (a herringbone)."""
    from mathutils import Vector
    arc = sorted((Vector(p) for p in rim if p[1] < 0.0), key=lambda p: -p.z)   # brow to chin, camera side
    geos = {LEAF: Geo(), LEAF_DK: Geo()}
    n = 7
    for k in range(n):
        i = round((k + 0.5) * (len(arc) - 1) / n)
        t = arc[min(i + 1, len(arc) - 1)] - arc[max(i - 1, 0)]
        ang = math.atan2(t.dot(face.up), t.dot(face.right)) + math.radians(-30 if k % 2 else 30)
        d = face.right * math.cos(ang) + face.up * math.sin(ang)
        c = arc[i] - face.view * 1.4
        geos[LEAF_DK if k % 2 else LEAF].capsule(tuple(c - d * 1.6), tuple(c + d * 1.9), 1.3, 0.45, segs=10, rings=2)
    for fill, g in geos.items():
        rig.part("head", g, fill, outline=0.5)


# -- poses ---------------------------------------------------------------------------------
def bow(a, f, w):
    return B.arm("r", a, f, w, w_rest=90.0)


# While drawing, the torso turns side-on (rz 30, the near shoulder forward), so the bow arm
# reaches well clear of the body. The far hand then sits ~24 lu deeper than the string and
# the net 12 degree turn shows it this much further back on screen; the solve compensates.
DRAW_TWIST = 30.0
REACH = 4.0  # the bow shoulder pushes forward while drawing
DEPTH_SHIFT = -24.0 * 0.21


def strings(k):
    """Only string k visible (0 rest, 1 half, 2 full, 3 twang forward, 4 twang back)."""
    return {f"string{i}": {"show": i == k, "hide": i != k} for i in range(len(DRAWS))}


def draw_to(a, f, w, k, flip=False, extra=(0.0, 0.0)):
    """Bow arm (a, f, w), string k drawn, and the near hand solved onto the nock."""
    d = DRAWS[k]
    bx, bz = B.fk_hand(SHOULDER_L, a, f)
    bx += REACH
    t = math.radians(w - 90.0)
    lx, lz = _bow_x(BOW_HALF) - d, AZ   # nock in bow space
    nx = bx + lx * math.cos(t) - lz * math.sin(t) + extra[0]
    nz = bz + lx * math.sin(t) + lz * math.cos(t) + extra[1]
    ra, rf = B.ik2(SHOULDER_R, (nx - DEPTH_SHIFT, nz), elbow_down=not flip)
    pose = merge(bow(a, f, w), B.arm("l", ra, rf), {"arm_r": {"x": REACH}})
    pose.update(strings(k))
    return pose


STANCE = merge(bow(-45, -12, 48), B.arm("l", -78, -62), {"torso": {"r": -2}})




def spare(show=True, r=0.0):
    return {"arrow_hand": {"show": show, "r": r}}


def _idle(f):
    # breathing; on 2-4 he lifts the spare arrow up to his eye and squints down the shaft
    peek = [0.0, 0.3, 1.0, 1.0, 0.4, 0.0][f]

    def extra(ctx):
        return merge(B.arm("l", -78 + 88 * peek, -62 + 150 * peek), {
            "arm_r": {"r": 2 * ctx["lag"]}, "hand_r": {"r": -3 * ctx["lag"]},
            "head": {"r": -4 * peek}, "arrow_hand": {"r": 70 * peek},
            "brow": {"z": -0.6 * peek}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l")}
    pose = M.idle_v2(f, merge(base, spare()), frames=6, extra=extra, blink=5,
                     face_blink=F.expr("blink"))
    if f in (2, 3):
        pose = merge(pose, {"lids": {"show": True}}) if False else pose
    return pose


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 77 ms -------------
SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED)
# walk carry: the bow low in the bow hand, tipped forward (not the guard), the spare arrow in
# the pumping draw hand
CARRY = merge(bow(-76, -40, 128), spare(r=-20), {"torso": {"r": -2}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])
        return merge(bow(-76 + 10 * c, -40 + 8 * c, 128 + 5 * lag), {"tail": {"r": 6 * lag},
                     "feather": {"r": 5 * lag}, "hem": {"r": 4 * lag}})
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0,
                     arms={"l": K.ArmChain("l")}, arm=34.0, elbow=(50.0, 85.0), extra=extra,
                     report=report)


# attack: 799 ms, the release (impact) at 433 ms (impactAt 0.5419, as shipped); 9 unique frames
#            nock raise half FULL(held) | RELEASE twang twang lower reload
ATTACK_MS = [55, 60, 70, 248, 60, 55, 55, 80, 116]
ATTACK_IMPACT = 4
AIM = 28.0   # the volley is aimed this far above level


def _attack_pose(f, aim=AIM, kneel=None):
    AIM = aim
    lean = [3, 6, 11, 16, 12, 8, 4, 0, -2][f]
    body = merge({
        "torso": {"r": lean, "rz": [10, DRAW_TWIST - 6, DRAW_TWIST, DRAW_TWIST, DRAW_TWIST, 26, 20, 12, 4][f]},
        # the head turns back toward the camera so the aiming face stays visible; tips up to aim
        "head": {"r": [2, 4, 6, 8, 6, 4, 2, 0, 0][f], "rz": [-8, -22, -24, -24, -24, -20, -14, -8, -3][f]},
        "thigh_r": {"r": [2, 8, 12, 16, 16, 14, 10, 6, 2][f]}, "shin_r": {"r": [0, -2, -4, -6, -6, -4, -2, 0, 0][f]},
        "thigh_l": {"r": [-2, -8, -12, -16, -16, -14, -10, -6, -2][f]},
    }, M.body_about((0, 0, 22), x=[0.0, 0.5, -0.5, -2.0, 1.5, 1.0, 0.5, 0.0, 0.0][f],
                    q=[0.02, 0.0, -0.03, -0.07, 0.07, 0.03, -0.02, 0.0, 0.0][f]))
    if f == 0:   # brings the spare arrow across to the bow
        pose = merge(bow(-30, 2, 70), B.arm("l", -20, 60), spare(r=140), body, strings(0))
        pose = merge(pose, F.expr("o"))
    elif f in (1, 2, 3):
        k = f - 1
        w = [AIM * 0.5 + 92, AIM + 91, AIM + 90][k]
        a = [-18 + AIM * 0.5, -16 + AIM, -14 + AIM][k]
        pose = merge(draw_to(a, a + 8, w, k), body)
        pose["arrow"] = {"show": True, "x": DRAWS[2] - DRAWS[k]}
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f == 4:   # RELEASE: string snaps forward, the bow kicks, the draw hand flies back open
        a = -8 + AIM
        pose = merge(bow(a, a + 12, AIM + 84), B.arm("l", 168, 150), body, strings(3),
                     {"arm_r": {"x": REACH}})
        pose = merge(pose, F.expr("yell"))
    elif f in (5, 6):   # the string vibrates while the bow hangs at the aim
        k = 4 if f == 5 else 3
        a = [-10, -14][f - 5] + AIM * [0.85, 0.7][f - 5]
        pose = merge(bow(a, a + 10, 84 + AIM * [0.6, 0.4][f - 5]),
                     B.arm("l", [175, -170][f - 5], [150, 140][f - 5]), body, strings(k),
                     {"arm_r": {"x": REACH * 0.7}})
        pose = merge(pose, F.expr("o"))
    elif f == 7:   # lowers the bow, reaches over the shoulder into the quiver
        pose = merge(bow(-30, -6, 62), B.arm("l", 120, 175), body, strings(0))
    else:          # pulls the next arrow and brings it down to the ready
        pose = merge(bow(-42, -10, 50), B.arm("l", -40, 60), spare(r=40), body, strings(0))
    if kneel:
        pose = merge(pose, _kneel(kneel))
    return pose


def _kneel(t):
    """Down on the far knee, the near foot planted forward (t 0..1)."""
    return merge({
        "thigh_r": {"r": 88 * t}, "shin_r": {"r": -92 * t}, "foot_r": {"r": 4 * t},
        "thigh_l": {"r": -4 * t}, "shin_l": {"r": -96 * t}, "foot_l": {"r": -30 * t},
        "torso": {"r": -10 * t},
    }, M.body_about((0, 0, 22), z=-10.5 * t))


def _attack_clip():
    tip = (_bow_x(BOW_HALF), HL[1], HL[2])
    ov = {
        4: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 16.0),
             "radii_lu": (6.0, 10.5), "a0": -50.0, "a1": 70.0, "color": "#FFF4D6"},
            {"kind": "burst", "joint": "hand_r", "point": (HL[0] + 6.0, HL[1], HL[2] + 4.0),
             "r0_lu": 5.0, "r1_lu": 10.0, "n": 4, "a0": -40.0, "arc": 80.0}],
        5: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 16.0),
             "radii_lu": (9.0,), "a0": -40.0, "a1": 60.0, "color": "#FFF4D6"}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT,
                  overlays=ov)



# -- attack B: kneel and loose, a flat shot drawn to the cheek ------------------------------------
# frames: 0 = A nock, 1 drops to the knee and raises, 2 half draw, 3 FULL DRAW kneeling (the held
# extreme, aimed nearly flat), 4 RELEASE, 5-6 the string vibrates, 7 rises, 8 = A reload
AIM_B = 9.0
B_KNEEL = [0.0, 0.85, 1.0, 1.0, 1.0, 1.0, 1.0, 0.45, 0.0]


def _b_pose(f, turn=0.0):
    if f in (0, 8):
        return _attack_pose(f)
    return _attack_pose(f, aim=AIM_B + turn, kneel=B_KNEEL[f])


def _attack_b():
    ov = {
        4: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 16.0),
             "radii_lu": (6.0, 10.5), "a0": -50.0, "a1": 70.0, "color": "#FFF4D6"},
            {"kind": "burst", "joint": "hand_r", "point": (HL[0] + 6.0, HL[1], HL[2] + 4.0),
             "r0_lu": 5.0, "r1_lu": 10.0, "n": 4, "a0": -40.0, "arc": 80.0},
            {"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 31, "spread": 0.7}],
        5: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 16.0),
             "radii_lu": (9.0,), "a0": -40.0, "a1": 60.0, "color": "#FFF4D6"}],
        1: [{"kind": "dust", "ground": (-8.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 32, "spread": 0.7}],
    }
    reuse = {0: ("attack", 0), 8: ("attack", 8)}
    return M.clip("attack_b", [_b_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT,
                  overlays=ov, reuse=reuse)


def _hit(k):
    def recoil(a):
        return {"head": {"r": 16 * a}, "torso": {"r": 12 * a},
                "thigh_r": {"r": 22 * max(a, 0)}, "shin_r": {"r": -26 * max(a, 0)},
                "arm_r": {"r": 16 * a}, "hand_r": {"r": 12 * a},
                "arm_l": {"r": 30 * a}, "fore_l": {"r": 20 * a},
                "brow": {"z": 1.6 * max(a, 0)}, "tail": {"r": 10 * a}}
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
    })
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif k < 4:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": 2.0}})
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


# aimed volleys at flyers (queue item 44, ageborn_art/aimed.py): the bow arm, the bow and the nocked arrow turn up
# together (the draw hand follows the nock by IK), weighted in over the raise and the draw and out over the string's
# vibration; the release (aimdata's BOW: the frame before the loose, 3) is fully aimed. A already shoots 44 degrees
# up (its own up45), so it gets up70 only; B, kneeling and nearly level (19 degrees), gets both.
AIM_W = [0.0, 0.55, 0.85, 1.0, 1.0, 0.9, 0.75, 0.0, 0.0]


def _aimed(clip, pose, aims):
    out = aimed.variants(RIG, clip, pose, AIM_W, aims=aims)
    # the twang rings and the loose burst ride the bow hand, not the arrow: turn them with the bow as well
    base = aimed._drawn(RIG, pose(3, 0.0), "arrow", (1.0, 0.0, 0.0))
    for v in out:
        turn = aimed._wrap(aimed.TARGETS[v.name.rsplit("_", 1)[1]] - base)
        v.overlays2 = aimed._turn_overlays(clip.overlays2, turn, AIM_W, "hand_r")
    return out


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    aimed_a = _aimed(attack, lambda f, t: _attack_pose(f, aim=AIM + t), ("up70",))
    aimed_b = _aimed(attack_b, _b_pose, ("up45", "up70"))
    cl = [
        M.clip("idle", [_idle(f) for f in range(6)], [153, 154, 153, 153, 154, 153], loop=True),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.clip("hit", [_hit(k) for k in range(5)], M.HIT_MS),
        M.clip("die", [_die(k) for k in (0, 1, 2, 3, 4, 5, 6, 8)], M.DIE_MS,
               sequence=[0, 1, 2, 3, 4, 5, 6, 6, 7, 7], extra=M.die_meta(HEIGHT_LU)),
    ] + aimed_a + aimed_b
    for v in aimed_a:
        aimed.check_timing(attack, v)
    for v in aimed_b:
        aimed.check_timing(attack_b, v)
    return M.check_variants(M.check_contract(cl, attack_ms=799, attack_impact_at=0.5419))
