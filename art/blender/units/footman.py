"""Footman: Medieval Age infantry (DESIGN A5.3). Arming sword, Shield Wall, ~68 lu.

Look (A11): a stocky man-at-arms in a riveted steel kettle hat with a wide brim and a team
feather, big eyes under the brim, a bushy moustache, a slate mail shirt under a team tabard
with a parchment hem, wine hose, cuffed boots, a belt with a gold buckle and an empty
scabbard at the far hip. A big team kite shield (steel rim with rivets, a parchment bear-paw
emblem, a gold boss) is carried forward on the near arm, so the Shield Wall trait reads at a
glance, and an oversized arming sword (gold crossguard and pommel, a dark fuller, a wine grip)
is held up in the far hand.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`, `kit_medieval.py`):
  idle    moves.idle_v3 (item 57 C4): peeks over the shield rim, then taps the flat of the sword on it
  ready   (C6) set behind the shield, the sword cocked over the rim
  walk    C8 march (G2, no flight): the sword sloped back on his
          shoulder, the shield swinging with its forearm, planted feet, the plume and hem late
  attack_b  OVERHEAD CHOP OVER THE RIM: rises on his toes with the sword straight up over his
          head (the held extreme), then chops down over the shield's rim
  attack_c  SHIELD BASH, THEN A STAB: shoves the shield forward, crouches behind it with the
          sword drawn back level at the hip (the held extreme), then stabs past the shield
  attack  GUARD AND HORIZONTAL CLEAVE: the shield stays up; he coils behind it with the sword
          pulled straight back at chest height (the held extreme), then whips a flat sweep
          around in front of the shield (a flat crescent smear), the blade past the target,
          and snaps back behind the shield
  hit     moves.hit_v2 medium (C3): dips behind the shield, the kettle hat clanks down over his eyes
  die     D1 v2 "timber" (C1): stiffens and falls flat on his face like a plank, the hat pops
          off and rolls away, X eyes and tongue
  shield_lock  (items 51/52, extras sheet) the shield raised and braced forward, his eyes over the
          rim and the sword cocked back over his shoulder: the pose of Cover and of the Shield Wall
"""
import math

from ageborn_art import face as F
from ageborn_art import gait as G
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art import look
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "footman"
GAIT_NAME = "biped"
NAME = "Footman"
HEIGHT_LU = 68
CANVAS = (300, 232)
FEET = (104, 206)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval bruiser (a square jaw, a broken nose, small deep-set eyes under a
# stern brow) with his bushy moustache and stubble: the age's starter man-at-arms, a stocky build
HEAD_TYPE = H.card("medieval", "bruiser", moustache="bushy", beard="stubble", hair="crop", chin_k=0.9, look=(0.2, 0.0),
                   tone="tan")
BUILD = "stocky"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#EBC4A0", "#4A3B31")
MAIL = "#6B7682"
STEEL = "#A7B0BB"
STEEL_DK = "#5E6670"
WINE = "#8E2A4A"
LEATHER = "#6B5647"
BOOT = "#7F6A58"
GOLD = "#D4A437"
PARCH = "#E8DFC8"

# the detail standard (art round W2, ageborn_art/look.py): mail, plate and padded cloth read as three materials (mail
# rows on the shoulders and sleeves, a polished band on the kettle hat, pleats down the tabard), the team zones in two
# tones (a team-dark chief on the kite shield, the tabard's back half per pale, the plume's tail, the pleats)
MAIL_DK = "#4C5560"       # the mail rows: the rings' shadowed lower edges (22 levels under the mail)
STEEL_HI = "#D9DFE6"      # the kettle hat's polished band and rolled brim edge (the plate's highlight band)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", HAIR: "fur", MAIL: "iron", MAIL_DK: "iron", STEEL: "iron", STEEL_DK: "iron",
                           STEEL_HI: "iron", WINE: "cloth", LEATHER: "leather", BOOT: "leather", GOLD: "gold",
                           PARCH: "cloth", "team": "cloth"})

# Tin Can (DESIGN A5.8, rare: "dented bucket armour"): the kettle hat becomes an upturned tin bucket with a rolled rim,
# two ribs, a wire handle and dents (the plume pushed through its bottom), and the mail becomes dented tin plate; the
# tabard, the kite shield and the plume stay team.
TIN = "#B8C0C8"
TIN_DK = "#7C8590"
TIN_HI = "#E3E8ED"
SKINS = {"tin_can": {
    "palette": {MAIL: TIN, MAIL_DK: TIN_DK, STEEL_HI: TIN_HI},
    "kinds": {TIN: "iron", TIN_DK: "iron", TIN_HI: "iron"}}}

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand (shield)
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)   # far hand (sword)
BLADE = 44.0
HELM_C = (1.5, 0.0, 59.2)             # helmet pivot (it pops off in the death)


def _helm(rig, joint, off=(0.0, 0.0, 1.2)):
    """Kettle hat: steel cap, wide riveted brim, gold knob. `off` shifts the geometry."""
    if getattr(rig, "skin", None) == "tin_can":
        return _bucket(rig, joint, off)
    ox, oy, oz = off
    g = Geo().blob((1.5 + ox, oy, 55.0 + oz), (12.4, 12.2, 9.4), p=2.4)
    g.clip((0, 0, 54.2 + oz), (0, 0, -1))
    rig.part(joint, g, STEEL, finish="metal")
    g = Geo().lathe([(0, -1.0), (16.4, -1.0), (17.4, 0.0), (16.4, 1.0), (0, 1.0)],
                    (2.0 + ox, oy, 54.8 + oz), segs=28, squash=(1.0, 0.92), rot=(0, -6, 0))
    rig.part(joint, g, STEEL, finish="metal")
    # a dark band where the cap meets the brim, rivets on it, and a comb ridge
    g = Geo().lathe([(12.2, 0), (12.6, 0.4), (12.6, 2.0), (12.2, 2.4)], (1.6 + ox, oy, 55.0 + oz), segs=28)
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0.5)
    g = Geo()
    for a in (-150, -118, -86, -54, -22):
        r = math.radians(a)
        g.sphere((1.6 + ox + 12.9 * math.cos(r), oy + 12.9 * math.sin(r), 56.2 + oz), 1.25, cuts=2)
    rig.part(joint, g, GOLD, finish="metal", outline=0)
    g = Geo().capsule((-9.0 + ox, oy, 60.0 + oz), (11.0 + ox, oy, 60.5 + oz), 1.4)
    g.clip((0, 0, 59.0 + oz), (0, 0, -1))
    rig.part(joint, g, STEEL, finish="metal", outline=0.6)
    g = Geo().capsule((1.5 + ox, oy, 64.2 + oz), (1.5 + ox, oy, 66.2 + oz), 2.2)
    rig.part(joint, g, GOLD, finish="metal", outline=0.8)
    # W2: the plate's highlight band (a polished strip round the dome above the dark band) and a rolled, polished
    # edge round the brim, so the hat reads as plate beside the mail rows and the tabard's pleats
    g = Geo().lathe([(11.7, 0), (12.05, 0.3), (11.85, 1.4), (11.45, 1.7)], (1.6 + ox, oy, 58.3 + oz), segs=28,
                    squash=(1.0, 0.985))
    rig.part(joint, g, STEEL_HI, finish="metal", outline=0)
    g = Geo().lathe([(16.4, -0.95), (17.6, -0.6), (17.95, 0.0), (17.6, 0.6), (16.4, 0.95)], (2.0 + ox, oy, 54.8 + oz),
                    segs=28, squash=(1.0, 0.92), rot=(0, -6, 0))
    rig.part(joint, g, STEEL_HI, finish="metal", outline=0.5)


def _bucket(rig, joint, off):
    """Tin Can: an upturned tin bucket for a helmet (open end over the brows): a rolled rim, two ribs, two dents on
    the near side and a wire handle hanging from rivet ears, the plume pushed through its bottom."""
    ox, oy, oz = off
    cx, cz = 1.5 + ox, 52.6 + oz
    body = Geo().lathe([(12.9, 0.0), (12.9, 0.8), (12.35, 6.0), (11.7, 11.2), (11.3, 12.6), (0, 12.8)], (cx, oy, cz),
                       segs=32)
    bface = F.Face(rig, joint, [body])
    rig.part(joint, body, STEEL, finish="metal")
    g = Geo().lathe([(12.5, -1.0), (13.7, -0.65), (14.0, 0.0), (13.7, 0.65), (12.5, 1.0)], (cx, oy, cz + 0.4), segs=32)
    rig.part(joint, g, STEEL_HI, finish="metal", outline=0.5)           # rolled rim
    g = Geo()
    for dz, r in ((4.4, 12.55), (8.7, 12.0)):                           # two ribs
        g.lathe([(r - 0.1, 0), (r + 0.4, 0.3), (r + 0.4, 1.0), (r - 0.1, 1.3)], (cx, oy, cz + dz), segs=32)
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0)
    g, gl = Geo(), Geo()                                                # dents: a dark dish with a lit lower lip
    for (x, z, rx, rz) in ((cx - 4.0, cz + 7.0, 2.6, 1.9), (cx + 5.2, cz + 2.6, 2.0, 1.4)):
        c = bface.hit(x, z)
        bface.decal(g, c, F.ellipse(0, 0.2, rx, rz, 14), 0.3)
        bface.decal(gl, c, F.ellipse(0, -rz * 0.55, rx * 0.8, rz * 0.4, 12, 200, 340), 0.35)
    rig.part(joint, g, STEEL_DK, highlight=False, outline=0)
    rig.part(joint, gl, STEEL_HI, highlight=False, outline=0)
    g = Geo()                                                           # rivet ears and the wire handle
    for x in (cx + 12.4, cx - 12.4):
        g.sphere((x, oy - 2.6, cz + 8.2), 1.5, cuts=2)
    rig.part(joint, g, GOLD, finish="metal", outline=0.5)
    pts = [(cx + 12.6, oy - 3.0, cz + 8.2), (cx + 9.0, oy - 11.8, cz + 4.2), (cx + 2.0, oy - 14.6, cz + 2.0),
           (cx - 5.0, oy - 13.8, cz + 2.6), (cx - 10.4, oy - 9.6, cz + 5.4), (cx - 12.6, oy - 3.0, cz + 8.2)]
    g = Geo()
    for a, b in zip(pts, pts[1:]):
        g.capsule(a, b, 0.95, 0.95)
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0.5)


def _plume(rig, joint):
    g, gd = Geo(), Geo()
    for k, (x, z, r) in enumerate(((0.5, 67.8, 3.6), (-3.8, 70.2, 4.2), (-8.4, 70.6, 4.0), (-12.6, 69.0, 3.4),
                                   (-15.8, 66.6, 2.7))):
        (g if k < 3 else gd).blob((x, 0, z + 1.2), (r * 1.2, r * 0.8, r), p=2.1)
    rig.part(joint, g, team=True)
    look.team_part(rig, joint, gd)     # W2: the plume's tail team-dark (the plume in two tones)


def _sword(rig, joint, base):
    hx, hy, hz = base
    g = Geo().lathe([(0, -5.5), (2.1, -5.2), (2.3, -1.0), (2.0, 4.0), (0, 4.4)], (hx, hy, hz), segs=12)
    rig.part(joint, g, WINE)
    g = Geo()
    for z in (-3.6, -0.6, 2.4):   # grip wraps
        g.lathe([(2.35, 0), (2.5, 0.5), (2.5, 1.3), (2.3, 1.6)], (hx, hy, hz + z), segs=12)
    rig.part(joint, g, LEATHER, outline=0)
    g = Geo().sphere((hx, hy, hz - 6.6), 2.7, cuts=3)
    g.blob((hx, hy, hz + 4.8), (2.0, 8.4, 1.8), p=2.8)
    g.sphere((hx, hy - 8.0, hz + 4.8), 1.8, cuts=2)
    g.sphere((hx, hy + 8.0, hz + 4.8), 1.8, cuts=2)
    rig.part(joint, g, GOLD, finish="metal", outline=0.9)
    g = Geo().lathe([(0, 0), (4.2, 0.2), (4.5, BLADE * 0.62), (3.0, BLADE - 6), (0, BLADE)],
                    (hx, hy, hz + 5.6), squash=(1.0, 0.36), segs=12)
    rig.part(joint, g, STEEL, finish="metal")
    g = Geo().capsule((hx, hy - 1.7, hz + 8.5), (hx, hy - 1.7, hz + BLADE * 0.7), 0.9)
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0, highlight=False)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, WINE, BOOT, cuff=LEATHER)
    rig.joint("helm", "head", HELM_C)

    # torso: mail shirt, team tabard (front and back panels over the mail), belt
    g = Geo().blob((0, 0, 28.5), (11.0, 10.0, 11.8), p=2.3, taper=(1.1, 0.95))
    g.blob((0, 0, 17.5), (10.4, 9.6, 4.6), p=2.6)
    rig.part("torso", g, MAIL, finish="metal")
    tab = Geo().blob((0.4, 0, 25.5), (11.9, 10.9, 10.8), p=2.8, taper=(1.12, 0.9))
    tab.clip((0, 0, 36.2), (0, 0, 1))
    tface = F.Face(rig, "torso", [tab])
    rig.part("torso", tab, team=True)
    # parchment trim down the tabard's front edge and a bear paw on the chest
    g = Geo()
    c = tface.hit(9.5, 29.0)
    tface.stroke(g, c, [(0.0, 5.0), (0.6, -6.0)], 1.8, 0.4)
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    g = MW.paw(tface, Geo(), (3.0, 29.0), s=1.05)
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    # W2: the tabard per pale (its back half team-dark: heraldry in two tones, the half the shield leaves clear) and
    # pleats down its skirt below the belt (team-dark folds: the cloth reads as cloth)
    MW.panel(rig, "torso", tface, [(-1.0, 35.6), (-6.0, 35.0), (-9.0, 33.0), (-10.6, 28.0), (-10.2, 22.5),
                                   (-8.5, 18.5), (-5.0, 16.0), (-1.0, 15.6)], depth=0.2)
    MW.folds(rig, "torso", tface, [[(x, 18.8), (x + 0.5, 15.0)] for x in (-6.6, -2.4, 1.8, 6.0, 9.6)], w=1.3)
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.6, 0, 15.5), (12.2, 11.0, 4.6), p=2.8, taper=(1.12, 1.0))
    for x, y in ((9.0, -7.0), (2.0, -11.0), (-6.0, -9.5)):   # tabard slits (notches)
        g.lathe([(1.6, 0), (0, 3.2)], (x, y - 0.6, 11.4), (x, y - 0.8, 14.6), segs=6)
    hface = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    # W2: the pleats run on down the hem to its parchment band
    MW.folds(rig, "hem", hface, [[(x + 0.5, 15.2), (x + 0.7, 12.6)] for x in (-6.6, -2.4, 1.8, 6.0, 9.6)], w=1.3)
    g = Geo().blob((0.6, 0, 11.4), (12.0, 10.8, 1.4), p=3.0)
    rig.part("hem", g, PARCH)
    g = Geo().blob((0.4, 0, 20.8), (12.2, 11.1, 1.9), p=3.2)
    rig.part("torso", g, LEATHER)
    g = Geo().blob((12.1, -2.0, 20.8), (1.4, 2.4, 2.4), p=3.0)
    rig.part("torso", g, GOLD, finish="metal", outline=0.8)
    # an empty scabbard hanging behind the far hip (a medium shape behind the legs)
    rig.secondary("scab", "hips", (-4.0, 9.0, 19.0), (-16.0, 9.5, 5.0), max_deg=10, gain=1.0)
    g = Geo().capsule((-4.0, 9.0, 19.0), (-15.0, 9.5, 6.0), 2.2, 1.8)
    rig.part("scab", g, LEATHER)
    g = Geo().capsule((-14.2, 9.5, 7.0), (-15.6, 9.5, 5.0), 2.3, 2.1)
    g.capsule((-4.4, 9.0, 18.4), (-5.4, 9.1, 17.0), 2.5, 2.5)
    rig.part("scab", g, STEEL, finish="metal", outline=0.6)
    # mail shoulders with a steel rim
    for s, y in (("r", -12.0), ("l", 11.5)):
        g = Geo().blob((0, y, 36.8), (6.6, 5.8, 5.4), p=2.4)
        rig.part(f"arm_{s}", g, MAIL, finish="metal")
        # W2: mail rows round the mail shoulders and down the sleeves (the rings' shadowed edges, 2.4 lu apart:
        # mail at game scale, beside the hat's polished band and the tabard's pleats)
        MW.mail_rows(rig, f"arm_{s}", (0, y, 32.6), (0, y, 40.2),
                     lambda t: 6.6 * max(0.05, 1 - abs((32.6 + 7.6 * t - 36.8) / 5.4) ** 2.4) ** (1 / 2.4),
                     MAIL_DK, squash=(1.0, 5.8 / 6.6))
        MW.mail_rows(rig, f"arm_{s}", (0, y, 28.2), (0, y, 32.2), 4.1, MAIL_DK, step=2.0)
        MW.mail_rows(rig, f"fore_{s}", (0, y, 25.8), (0, y, 28.2), 3.95, MAIL_DK, step=2.0)

    # head (heads.py): the bruiser in his own head frame, so the kettle hat (its own joint) still fits
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.5), r=(11.6, 11.0, 11.4), cx=12.0, cz=48.6,
           nose=(14.2, -0.6, 45.6), eye_r=(3.8, 3.5, 4.4), mouth_x=12.6, mouth_dz=-7.2, capped=True)
    g = Geo()
    for x, z in ((-3.0, 51.0), (-6.5, 49.5), (-1.5, 47.0)):
        g.lathe([(1.8, 0), (0, 3.2)], (x, -10.4, z), (x - 1.6, -11.6, z - 2.0), segs=8)
    rig.part("head", g, HAIR, finish="hair", outline=0.6)
    _helm(rig, "helm")
    rig.secondary("plume", "helm", (0.5, 0, 66.5), (-14, 0, 68), max_deg=14, gain=1.2)
    _plume(rig, "plume")
    # the hat that pops off and rolls away in the death (built around its own pivot)
    rig.joint("helm_loose", "root", HELM_C, hidden=True)
    _helm(rig, "helm_loose")
    _plume(rig, "helm_loose")

    # arms: mail sleeves, leather gloves with a thumb
    for s in ("r", "l"):
        B.arm_parts(rig, s, MAIL, hand=LEATHER, cuff=LEATHER, glove_finish="matte")
        y = B.ARM_Y[s]
        g = Geo().blob((2.8, y - 1.4 * (1 if s == "r" else -1), B.HAND_Z + 1.0), (1.6, 1.5, 2.2), p=2.2)
        rig.part(f"hand_{s}", g, LEATHER, outline=0.5)

    _sword(rig, "hand_l", HL)
    rig.track("swordTip", "hand_l", (HL[0], HL[1], HL[2] + 5.6 + BLADE))

    # kite shield on the near hand, modelled upright: team face, steel rim with rivets,
    # a parchment bear paw and a gold boss
    sx, sy, sz = HR[0] + 1.5, HR[1] - 6.5, HR[2] + 1.0
    g = Geo().blob((sx, sy + 1.0, sz), (11.4, 1.6, 14.4), p=3.4, taper=(0.24, 1.0))
    rig.part("hand_r", g, STEEL, finish="metal")
    sh = Geo().blob((sx, sy, sz + 0.5), (9.5, 1.6, 12.3), p=3.4, taper=(0.2, 1.0))
    sface = F.Face(rig, "hand_r", [sh])
    rig.part("hand_r", sh, team=True, outline=0.8)
    g = Geo()
    for dx, dz in ((-9.1, 9.2), (0.0, 13.2), (9.1, 9.2), (-6.0, -2.4), (6.0, -2.4)):
        g.sphere((sx + dx, sy - 1.3, sz + dz), 1.15, cuts=2)
    rig.part("hand_r", g, STEEL, finish="metal", outline=0)
    g = MW.paw(sface, Geo(), K.scr(sface, (sx, sy - 1.6, sz + 1.0)), s=1.55)
    rig.part("hand_r", g, PARCH, highlight=False, outline=0)
    # W2: a team-dark chief across the shield's top behind the boss (the kite shield's heraldry in two tones)
    MW.panel(rig, "hand_r", sface, [K.scr(sface, (sx + dx, sy - 1.6, sz + dz)) for dx, dz in
                                    ((-6.6, 6.6), (6.6, 6.6), (6.0, 10.8), (3.4, 12.6), (-3.4, 12.6), (-6.0, 10.8))],
             depth=0.2)
    g = Geo().blob((sx, sy - 1.8, sz + 9.2), (2.2, 1.5, 2.2), p=2.2)
    rig.part("hand_r", g, GOLD, finish="metal", outline=0.8)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.71, 49.08))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig, K.scr(sface, (sx - 4.0, sy - 1.6, sz + 10.0)))
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a lady's favour
    knotted round his sword arm above the elbow (the kite shield covers his chest), the realm's bear paw raised on a
    torse on the crown of his kettle hat, in front of the team feather, and the mantling falling from the hat's back
    brim behind his ear."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour")
    rig.mark_spot("crest", "helm", (8.0, -2.0, 69.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "helm", -10.0, 62.0, 22.0, 10, "mantling", turn=-50, surface=False)


def _damage_spots(rig, shield_xz):
    """Damage spots (item 40 section 3.3, soldier; never on the face or skin): the kite shield's face (its biggest
    team surface, which the sword arm leaves clear; on the chief beside the boss so the ray meets team), the tabard's
    back half, the plume, a dent in the kettle hat, a strip torn from the tabard's hem."""
    rig.damage_spot_at("shield", "hand_r", shield_xz[0], shield_xz[1], 7.5, "wood", team=True)
    rig.damage_spot_at("tabard", "torso", -6.5, 27.0, 6.5, "cloth", team=True)
    rig.damage_spot_at("plume", "plume", -8.0, 71.6, 5.0, "cloth", team=True)
    rig.damage_spot_at("helmet", "helm", -4.0, 63.0, 5.5, "metal", fill=STEEL)
    rig.damage_spot_at("hem", "hem", -6.0, 14.0, 8.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def shield(a, f, w=90.0):
    return B.arm("r", a, f, w, w_rest=90.0)


def sword(a, f, w, yaw=0.0):
    p = B.arm("l", a, f, w, w_rest=90.0)
    if yaw:
        p["arm_l"]["rz"] = yaw
    return p


STANCE = merge(shield(-58, -22, 96), sword(-30, 55, 72), {"torso": {"r": -3}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): on the first breath he ducks a touch behind the shield and peeks over the rim
    # (keys 1-2); on the second he lifts the sword (key 4) and taps its flat on the rim (key 5)
    peek = [0.0, 0.4, 1.0, 0.1, 0.0, 0.0][f]
    tap = [0.0, 0.0, 0.0, 0.2, -0.4, 1.0][f]

    def extra(ctx):
        return {"head": {"r": -5 * peek, "z": -1.2 * peek}, "torso": {"r": 3 * peek},
                "arm_r": {"r": 4 * peek}, "hand_r": {"r": 2 * peek},
                "arm_l": {"r": 3 * ctx["c"] - 10 * tap}, "hand_l": {"r": -4 * ctx["c"] - 22 * tap},
                "brow": {"z": 0.6 * peek}}
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=3)


# -- walk v3: G1 bounce jog at ground speed (card 70 x 1.25 = 87.5 lu/s), 8 x 77 ms --------------
SPEED = 87.5
LEGS = K.legs_ik()
# C8 (no flight). His short legs under the tabard and shield: on the double-support frames the back toe met the front heel at
# phone scale and the boots read as one shape, so he glided (REV-MOTION push 12 F1). The back foot rolls further
# onto its toe and the front lands heel first, toe well up, so a gap shows between them on every plant.
GAIT = M.march_gait(K.jog_gait(LEGS, SPEED), lift=1.0, drag=0.3, toe_off=52.0, heel_strike=26.0)
# walk carry: the sword sloped back over his shoulder (not the guard), the shield on its forearm
CARRY = merge(shield(-62, -24, 96), sword(-40, 64, 152), {"torso": {"r": -3}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])          # +1 = the near (shield) arm forward
        return merge(shield(-62 + 5 * c, -24 + 5 * c, 96 - 2 * c), {      # the shield held steady
            "hand_l": {"r": -4 * lag}, "arm_l": {"r": 2.5 * lag}, "fore_l": {"r": -2 * lag},
            "plume": {"r": 6 * lag}, "hem": {"r": 4 * lag}})
    return M.march_v1(RIG, f, CARRY, GAIT, legs=LEGS, lean=-4.0, extra=extra, report=report)


# 11 unique frames, moves.SMALL_MELEE_MS. The sword arm is held level (a = 0) and swung round
# the torso's vertical axis (yaw): 180 points straight back, 90 away, 0 forward.
#          read dip  wind HOLD smear smear IMP  over recoil settle settle
S_YAW = [15, 60, 140, 172, 125, 82, 30, 8, 0, 10, 0]
S_A = [-10, -5, 0, 4, 0, -2, -4, -10, -14, -20, -28]
S_F = [30, 10, 2, 6, 0, -2, -4, -4, 0, 25, 48]
S_W = [60, 30, 8, 12, 4, 6, 8, -4, 4, 45, 68]
T_YAW = [0, 10, 24, 34, 8, -18, -30, -34, -24, -10, -3]
T_R = [-2, 2, 4, 6, -4, -8, -12, -10, -8, -4, -3]
B_X = [0.0, -1.5, -3.0, -4.0, 1.0, 5.0, 7.5, 8.0, 6.5, 3.0, 1.0]
B_Z = [0.0, -2.2, -1.6, -1.2, 0.0, -0.6, -2.4, -1.6, -1.8, -0.6, 0.0]
B_Q = [-0.02, -0.10, -0.04, 0.02, 0.08, 0.04, -0.14, 0.04, -0.06, 0.02, 0.0]
TH_R = [0, -6, -10, -12, 8, 18, 26, 24, 20, 8, 2]
SH_R = [0, 6, 4, 4, -20, -20, -22, -18, -14, -4, 0]
TH_L = [0, 6, 10, 12, -6, -14, -22, -20, -16, -6, -2]
SH_L = [0, -10, -12, -12, -8, -6, -8, -6, -6, -2, 0]
HEAD = [0, 3, 2, 0, -2, -4, -6, -4, -3, -1, 0]
# the shield stays up in front: raised on the coil, shoved forward on the impact
SH_A = [-55, -48, -44, -42, -46, -52, -60, -58, -56, -57, -58]
SH_F = [-18, -6, 0, 2, 4, 10, 16, 12, 6, -12, -20]


def _attack_pose(f):
    pose = merge(sword(S_A[f], S_F[f], S_W[f], yaw=S_YAW[f]), shield(SH_A[f], SH_F[f], 94), {
        "torso": {"r": T_R[f], "rz": T_YAW[f]},
        "head": {"r": HEAD[f], "rz": -0.6 * T_YAW[f]},
        "thigh_r": {"r": TH_R[f]}, "shin_r": {"r": SH_R[f]},
        "thigh_l": {"r": TH_L[f]}, "shin_l": {"r": SH_L[f]},
    }, M.body_about((0, 0, 22), x=B_X[f], z=B_Z[f], q=B_Q[f]))
    if f in (4, 5):
        pose["hand_l"]["sz"] = 1.2
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return pose


SWORD_IN = (HL[0], HL[1], HL[2] + 5.6 + BLADE * 0.45)
SWORD_TIP = (HL[0], HL[1], HL[2] + 5.6 + BLADE)
CLEAVE = {"kind": "arc", "joint": "hand_l", "inner": SWORD_IN, "outer": SWORD_TIP, "color": "#C9D2DC",
          "taper": 0.15, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}


def _attack_clip():
    ov = {
        4: [dict(CLEAVE, **{"from": 3})],
        5: [dict(CLEAVE, **{"from": 3})],
        6: [dict(CLEAVE, **{"from": 5, "t1": 1.0, "lines": 2}),
            {"kind": "burst", "joint": "hand_l", "point": SWORD_TIP, "r0_lu": 6.0, "r1_lu": 12.0,
             "n": 5, "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 11, "spread": 0.8}],
    }
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov,
                  extra=M.attack_timing("club", holdStep=3))



# -- attack B: overhead chop over the rim (ANIM_SPEC appendix B) -----------------------------------
# unique frames: 0 = A read, 1 = A dip, 2 rise, 3 HOLD (on his toes, the sword straight up over his
# head and tipped back, the shield lowered so the rim shows), 4 smear (over the top), 5 lead-in,
# 6 IMPACT (chopped down over the rim, squash), 7 overshoot, 8 recoil, 9 = A settle, 10 = A settle
#        rise HOLD smear lead IMP  over recoil
OB_A = [60, 104, 70, 30, -4, -10, -10]
OB_F = [100, 128, 56, 12, -26, -40, -20]
OB_W = [118, 142, 52, 8, -30, -40, -16]
OB_SH = [(-60, -30), (-66, -40), (-58, -24), (-52, -12), (-48, -6), (-50, -8), (-54, -14)]
OB_T = [4, 10, -4, -10, -18, -20, -12]
OB_X = [-1.5, -2.5, 2.0, 5.0, 7.0, 7.5, 5.0]
OB_Z = [0.8, 2.6, 2.0, 0.5, -2.6, -2.0, -1.0]
OB_Q = [0.04, 0.10, 0.08, 0.02, -0.16, 0.03, -0.05]
OB_THR = [-2, -6, 14, 20, 26, 24, 16]
OB_SHR = [-6, -14, -16, -18, -22, -18, -10]
OB_THL = [6, 10, -8, -16, -22, -20, -14]
OB_SHL = [-8, -14, -8, -6, -8, -6, -4]


def _b_pose(i):
    if i in (0, 1):
        return _attack_pose(i)
    if i in (9, 10):
        return _attack_pose(i)
    k = i - 2
    pose = merge(sword(OB_A[k], OB_F[k], OB_W[k]), shield(OB_SH[k][0], OB_SH[k][1], 94), {
        "torso": {"r": OB_T[k], "rz": -6 if k < 2 else 4},
        "head": {"r": -0.5 * OB_T[k]},
        "thigh_r": {"r": OB_THR[k]}, "shin_r": {"r": OB_SHR[k]},
        "thigh_l": {"r": OB_THL[k]}, "shin_l": {"r": OB_SHL[k]},
    }, M.body_about((0, 0, 22), x=OB_X[k], z=OB_Z[k], q=OB_Q[k]))
    if k == 1:   # on his toes
        pose = merge(pose, {"foot_r": {"r": -16}, "foot_l": {"r": -18}})
    if k in (2, 3):
        pose["hand_l"]["sz"] = 1.2
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


CHOP = dict(CLEAVE, t0=0.0, t1=0.95, lines=3, samples=16)


def _attack_b():
    ov = {
        4: [dict(CHOP, **{"from": 3})],
        5: [dict(CHOP, **{"from": 3})],
        6: [dict(CHOP, t0=0.4, t1=1.0, lines=2, **{"from": 5}),
            {"kind": "burst", "joint": "hand_l", "point": SWORD_TIP, "r0_lu": 6.0, "r1_lu": 12.0,
             "n": 5, "a0": -120.0, "arc": 150.0},
            {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 13, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra=M.attack_timing("club", holdStep=3))


# -- attack C: shield bash, then a stab from behind it ------------------------------------------
# steps: read 30, tuck 40, BASH 70, HOLD 105 (crouched behind the shield, sword drawn back level
# at the hip), smear 25, lead 20 | IMPACT (stab past the shield) 120, overshoot 60, recoil 50,
# A settle 70, A settle 90
C_MS = [30, 40, 70, 105, 25, 20, 120, 60, 50, 70, 90]
#        tuck  BASH  HOLD  smear lead  IMP   over  recoil
OC_A = [-60, 150, 160, 60, 10, -6, -4, -30]
OC_F = [10, 60, 30, 0, -4, -6, -4, 10]
OC_W = [50, 14, -6, -6, -6, -6, -8, 20]
OC_SH = [(-40, -6), (-8, 6), (-30, -6), (-38, -2), (-44, 2), (-50, 6), (-52, 4), (-55, -10)]
OC_T = [-6, -14, -10, -14, -16, -18, -16, -10]
OC_X = [1.0, 5.0, 1.0, 5.0, 8.0, 11.0, 11.5, 8.0]
OC_Z = [-2.0, -2.0, -6.0, -4.5, -4.0, -4.0, -3.5, -2.0]
OC_Q = [-0.06, -0.10, -0.08, 0.06, 0.04, -0.12, 0.03, -0.04]
OC_THR = [10, 26, 30, 30, 34, 38, 36, 24]
OC_SHR = [-14, -20, -46, -34, -30, -28, -24, -14]
OC_THL = [-8, -14, -26, -30, -34, -38, -34, -20]
OC_SHL = [-10, -8, -26, -14, -6, -4, -4, -4]
OC_TZ = [6, 14, 24, 10, 0, -8, -10, -4]


def _c_pose(i):
    if i == 0:
        return _attack_pose(0)
    if i in (9, 10):
        return _attack_pose(i)
    k = i - 1
    pose = merge(sword(OC_A[k], OC_F[k], OC_W[k]), shield(OC_SH[k][0], OC_SH[k][1], 94), {
        "torso": {"r": OC_T[k], "rz": OC_TZ[k]},
        "head": {"r": -0.3 * OC_T[k], "rz": -0.5 * OC_TZ[k]},
        "thigh_r": {"r": OC_THR[k]}, "shin_r": {"r": OC_SHR[k]},
        "thigh_l": {"r": OC_THL[k]}, "shin_l": {"r": OC_SHL[k]},
    }, M.body_about((0, 0, 22), x=OC_X[k], z=OC_Z[k], q=OC_Q[k]))
    if k in (3, 4):
        pose["hand_l"]["sz"] = 1.18
    if k == 1:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif k == 2:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


SHIELD_FACE = (HR[0] + 1.5, HR[1] - 7.5, HR[2] + 1.0)
STAB = {"kind": "streak", "joint": "hand_l", "point": SWORD_TIP, "color": "#C9D2DC", "width_lu": 7.0,
        "white": 0.35}


def _attack_c():
    ov = {
        2: [{"kind": "burst", "joint": "hand_r", "point": SHIELD_FACE, "r0_lu": 10.0, "r1_lu": 15.0,
             "n": 4, "a0": -40.0, "arc": 80.0},
            {"kind": "dust", "ground": (6.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 15, "spread": 0.7}],
        4: [dict(STAB, **{"from": 3, "t0": 0.0, "t1": 1.0})],
        5: [dict(STAB, **{"from": 3, "t0": 0.2, "t1": 1.0, "width_lu": 6.0})],
        6: [dict(STAB, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 5.0}),
            {"kind": "burst", "joint": "hand_l", "point": SWORD_TIP, "r0_lu": 5.0, "r1_lu": 11.0,
             "n": 5, "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 16, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], C_MS, impact=6, overlays=ov,
                  reuse=reuse, extra={"holdStep": 3})


# -- shield_lock (items 51/52, extras sheet): the pose of Cover and of the Shield Wall -------------------------------
# The shield raised and braced forward: he drops into a brace behind it (the near leg forward and bent, the far leg
# driven back onto the ball of its foot), leans his shoulder into the shield, its top tipped toward the foe and its
# rim under his eyes so they peer over it, and cocks the sword back over his shoulder, ready to strike over the rim.
# A held loop of 4 frames: he leans in, the shield nudges forward, and settles back (the plume and hem late). The
# feet are solved onto fixed marks: they never move.
LOCK_FEET = {"r": (9.0, 0.0), "l": (-13.0, -24.0)}   # ankle x of each flat foot, and its roll about the toe (deg)
# the held pose: shield and sword (a, f, w as in shield()/sword()), torso lean, head, body shift and drop (lu)
LOCK = {"shield": (-14, 8, 84), "sword": (60, 105, 140), "torso": -18, "head": 14, "x": 2.0, "z": -6.0}


def _planted(s, x, ang):
    """IK target of foot `s` set down with its (flat) ankle at x, rolled `ang` degrees about the toe."""
    leg = LEGS[s]
    gz = leg.end.z
    px, pz = x + leg.toe.x - leg.end.x, gz + leg.toe.z - leg.end.z
    dx, dz = x - px, gz - pz
    r = math.radians(ang)
    return (leg, px + dx * math.cos(r) - dz * math.sin(r), pz + dx * math.sin(r) + dz * math.cos(r), ang)


def _lock_pose(f):
    br = [0.0, 0.5, 1.0, 0.5][f]
    (sa, sf, sw), (wa, wf, ww) = LOCK["shield"], LOCK["sword"]
    pose = merge(shield(sa + 3 * br, sf + 2 * br, sw), sword(wa + 2 * br, wf, ww - 3 * br), {
        "torso": {"r": LOCK["torso"] - 2 * br}, "head": {"r": LOCK["head"] + 1.5 * br, "z": -0.4 * br},
        "plume": {"r": 5 * br}, "hem": {"r": -3 * br},
    }, M.body_about((0, 0, 22), x=LOCK["x"] + 0.5 * br, z=LOCK["z"] - 0.4 * br))
    pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    return G.solve(RIG, pose, {s: _planted(s, *LOCK_FEET[s]) for s in ("r", "l")})


def _hit(k):
    # item 57 C3 medium (armoured): he dips behind the shield, the hips sink, the kettle hat clanks down
    def recoil(a):
        return {"arm_r": {"r": 14 * max(a, 0)}, "hand_r": {"r": -6 * a},   # shield up
                "arm_l": {"r": 18 * a}, "hand_l": {"r": 12 * a}}
    pose = K2.hit_v2(k, STANCE, extra=recoil, mass="medium")
    return merge(pose, {"helm": {"z": [-1.0, -2.4, -0.8, 0.3, 0.0][k], "r": [3, -4, 2, -1, 0][k]}})


# die D1 v2 "timber" (C1, C10): the blow stiffens him, he teeters and goes over forward like a felled post, the
# shield arm thrown out as he lands face first; the kettle hat flies off on the slam and rolls away ahead (C7)
DIE_NAME = "d1.timber"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 20.0
HAT = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=4, start=(30.0, -20.0), v0=(110.0, 70.0), floor_z=-49.0, r0=-60.0,
                  spin_dps=-420.0, g=1700.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    p = min(1.0, max(0.0, -M.D1_V2["timber"]["poses"][k]["r"] / 90.0))

    def extra(kk, ctx):
        # the sword arm swings up over his head as he goes over, so the blade lands flat on the ground ahead
        out = sword(-30 + 115 * p, 55 - 50 * p, 72 + 14 * p)
        if HAT[kk] is not None:
            x, z, r = HAT[kk]
            out.update({"helm": {"hide": True}, "helm_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "timber", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       skip=("arm_l", "fore_l", "hand_l", "arm_r", "fore_r"))   # the sword and shield arms are his own


def _die_clip():
    land = M.d1v2_land_x("timber", DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=6.5, seed=80, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): set behind the kite shield with the sword cocked over its rim, bobbing on bent knees
def _ready(f):
    def extra(ctx):
        return merge(shield(-30 + 2 * ctx["rock"], -6, 90), sword(40 - 4 * ctx["lift"], 90 - 4 * ctx["lift"],
                                                                   120 - 5 * ctx["lift"]))
    guard = merge({j: v for j, v in STANCE.items() if j not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l",
                                                                "hand_l")},
                  {"torso": {"r": -10}, "head": {"r": 8}, "thigh_r": {"r": 14}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.8}, "pupils": {"x": 0.5}},
                  F.expr("grit"), {"brow": {"z": -0.9}})
    return M.ready_v1(f, guard, extra=extra)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
        M.clip("shield_lock", [_lock_pose(f) for f in range(4)], [220, 180, 220, 180], loop=True),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
