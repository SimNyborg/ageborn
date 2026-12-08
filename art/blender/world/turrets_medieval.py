"""Medieval Age turrets (DESIGN A5.3, A14.2): Crossbow Nest, Pitch Cauldron, Trebuchet,
Honk Ballista.

Cartoon kit v2 (art director plan 2026-09-30): every turret stands on a Medieval masonry
plinth (dressed stone blocks, a crenellated rim and a team banner with a parchment bear paw)
instead of the shared grey plinth with a pennant, has a 6-frame idle loop with character, a
readable anticipation in `fire` and 2D accents (smears, twang rings, impact lines):

  Crossbow Nest   idle: the crossbow tracks and the windlass ticks; fire: the windlass cranks
                  the string back (limbs bend), then a TWANG (rings), the string vibrates and a
                  new bolt drops in
  Pitch Cauldron  idle: the pitch bubbles and pops, steam rises, the fire flickers; fire: it
                  rocks back, then tips forward and pours with drips
  Trebuchet       idle: the counterweight sways on its hinge, the sling swings; fire: the arm
                  cranks down, the counterweight drops and the sling WHIPS over the top (smear)
  Honk Ballista   idle: the goose (in a tiny kettle hat and a team harness) preens and blinks;
                  fire: it crouches, flaps and HONKS (rings) as it is launched; a new goose
                  hops in
"""
import math

from ageborn_art import face as F
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wb as KB
from world import look_world as LW
from world.common import box, cyl, rope, smoke_puff, turret_module

STONE = "#9A9C98"
STONE_LT = "#AEB0AA"
STONE_DK = "#7C7F80"
MORTAR = "#6E706E"
WOOD = "#857058"
WOOD_DK = "#5C4C3E"
IRON = "#4A4E56"
STEEL = "#A9B1BB"
GOLD = "#D4A437"
ROPE = "#C2AE86"
PITCH = "#2A2426"
PITCH_LT = "#4A4046"
FIRE = "#FFD08A"
FIRE_CORE = "#FFF3D6"
GOOSE = "#F2EFE6"
GOOSE_DK = "#C8C4B8"
BEAK = "#E0A24A"
PARCH = "#E8DFC8"
EYE = "#FAF6EE"
PUPIL = "#221C19"

CANVAS = (270, 220)
FEET = (100, 180)


def castle_plinth(rig, r=15.0, h=10.0):
    """Medieval masonry plinth: a dressed-stone block with mortar lines, a crenellated rim at
    the back and a team banner with a parchment bear paw hanging on the near face."""
    d = r * 0.8
    g = Geo()
    box(g, (0, 2, h / 2), (r, d, h / 2), p=6)
    blk = g
    pf = F.Face(rig, "mount", [blk])
    rig.part("mount", g, STONE)
    g = Geo()
    box(g, (0, 2, h - 0.5), (r + 1.2, d + 1.2, 1.6), p=6)
    rig.part("mount", g, STONE_LT)
    # mortar lines on the near face (a running bond, flat strokes)
    g = Geo()
    for zz, off in ((h * 0.36, 0.0), (h * 0.7, 3.5)):
        c = pf.hit(*K.scr(pf, (0.0, 2 - d, zz)))
        pf.stroke(g, c, [(-r + 1.5, 0.0), (r - 1.5, 0.0)], 0.7, 0.3)
        for x in range(-12, 13, 7):
            xx = x + off
            if abs(xx) < r - 2:
                c2 = pf.hit(*K.scr(pf, (xx, 2 - d, zz - h * 0.17)))
                pf.stroke(g, c2, [(0.0, -h * 0.15), (0.0, h * 0.15)], 0.7, 0.3)
    rig.part("mount", g, MORTAR, highlight=False, outline=0)
    # merlons along the back edge of the top
    g = Geo()
    for x in (-r + 3.0, -r + 11.0, r - 11.0, r - 3.0):
        box(g, (x, 2 + d - 1.5, h + 2.5), (2.8, 1.8, 2.6), p=5)
    rig.part("mount", g, STONE_LT)
    # the team banner on the near face, hanging from a rod
    bx, by = -r * 0.45, 2 - d - 1.0
    g = Geo().capsule((bx - 5.5, by, h - 0.8), (bx + 5.5, by, h - 0.8), 0.8)
    rig.part("mount", g, WOOD_DK, outline=0.5)
    ban = Geo().slab([(bx - 4.6, h - 1.2), (bx + 4.6, h - 1.2), (bx + 4.6, 1.2), (bx, 3.4), (bx - 4.6, 1.2)],
                     by, 0.9)
    bf = F.Face(rig, "mount", [ban])
    rig.part("mount", ban, team=True, outline=0.5)
    g = K.paw(bf, Geo(), K.scr(bf, (bx, by - 0.5, h * 0.52)), s=0.95)
    rig.part("mount", g, PARCH, highlight=False, outline=0)


# world wave B (the detail standard, with wave A's lessons from the start; then the milestone 1 review's S2-1): the
# plinth in a warm limestone at about the value of the Keep's lit blocks (a clear warm step from the Keep's grey, wave
# A's S3, but not the lightest shape on the base: at first it was, and its fine dark joints, chips and moss made it the
# busiest too and pulled the eye from the turret heads), on a dark oak sill; two courses of long blocks (12-19 lu at
# render) whose joints are soft value steps, one chip; the lit coping the plinth's one bright edge; the crenellated rim
# at the back; the team banner in two tones (a team-dark head and hem; its paw left out: a small paw read as a pale
# blob at 1x, nit 1). The limestone takes no material kind: on the light stone the breakup's cracks read as dirt
# specks at game scale (its material is the blocks and their joints)
LIME = "#AEA38B"
LIME_LT = "#B7AD96"
LIME_DK = "#A39880"
LIME_JOINT = "#938872"      # a soft joint: a value step under the blocks, not a dark line
COPING = "#B2A790"          # the coping, the plinth's one lit edge (its top plane takes the top light and the edge
                            # highlight; cream-white at #D3C9B2, and still at #C0B59E, its broad top was the lightest
                            # large shape at the mounts, over the turret heads)
COPING_SH = "#7E7462"       # the shadow line under the coping
SILL = "#4A3B2E"
CHIP = "#C4BAA4"
MOSS_M = "#8C9B52"


def castle_plinth_wb(rig, r=15.0, h=10.0, seed=1, banner=True):
    """castle_plinth's footprint and top (the coping's top at h + 1.1, no wider: the mount frame sets the width) in
    dressed limestone: a dark oak sill, two courses of long blocks (one for a low plinth) with soft joints, one chip,
    the bright coping, the merlons at the back and the two-tone banner on the near face."""
    d = r * 0.8
    y0, y1 = 2.0 - d, 2.0 + d
    KB.timber_sill(rig, "mount", -r, r, y0, y1, SILL, h=1.4, w=2.8)     # (inside the old block: the frame keeps its size)
    top = h - 1.9
    if h >= 8.5:
        lo = 1.25 + (top - 1.25) * 0.5
        courses = [(1.25, lo, [-r, -r * 0.25, r * 0.28, r]),
                   (lo, top, [-r + 0.3, -r * 0.5, r * 0.02, r * 0.52, r - 0.3])]
    else:
        courses = [(1.25, top, [-r, -r * 0.3, r * 0.34, r])]
    # (the tones within about 10 levels of each other, seeded so neighbours differ)
    KB.ashlar(rig, "mount", courses, (LIME, LIME_LT, LIME_DK), (y0, y1), gap=0.35, seed=seed, core=(LIME_JOINT, 0.6),
              tone_of=lambda ci, k: (ci + k * 2 + seed) % 3)
    g = Geo()                                           # the coping in three stones (their joints cross the top)
    xs = [-r - 1.2, -r * 0.36, r * 0.3, r + 1.2]
    for a, b in zip(xs, xs[1:]):
        box(g, ((a + b) / 2, 2, h - 0.5), ((b - a) / 2 - 0.3, d + 1.2, 1.6), p=6, cuts=2)
    rig.part("mount", g, COPING)
    g = Geo()
    box(g, (0, 2, h - 0.6), (r + 0.9, d + 0.9, 1.3), p=6, cuts=2)
    rig.part("mount", g, COPING_SH, outline=0, highlight=False)
    # one chip knocked off a block's upper corner on the near face (the fresh break a step lighter)
    KB.chips(rig, "mount", [(r * 0.52 - 0.3 if h >= 8.5 else r * 0.34 + 0.3, top - 0.3, 2.4, 1.9, 1 if h >= 8.5 else -1)],
             CHIP, y0 - 0.2, outline=0.2)
    # merlons along the back edge of the top, each a dressed block (the limestone's own tone: only the coping is bright)
    g = Geo()
    for x in (-r + 3.0, -r + 11.0, r - 11.0, r - 3.0):
        box(g, (x, 2 + d - 1.5, h + 2.5), (2.8, 1.8, 2.6), p=6, cuts=2)
    rig.part("mount", g, LIME)
    if banner:
        KB.hanging_banner(rig, "mount", -r * 0.45, y0 - 1.0, h - 1.2, 1.2, 11.2, 2.2, WOOD_DK, None,
                          hem=1.3, head=1.5)


# -- Crossbow Nest: a heavy crossbow on a post with a windlass ------------------------------------
# World wave B: the limestone plinth on its sill; the post with iron collars and an iron yoke that holds the stock;
# the prod in pale steel with a recurve and a cord binding (it read as a brown smudge seen end on), a darker bolt
# channel, the butt painted in two tones (a team-dark stripe and heel), a rope drum on the windlass; the bolt box with
# iron corners. (A foot stirrup at the nose grew every head frame by 3 lu, and a team band on the stock doubled every
# team frame's box: both cost the sheet budget.)
CN_KINDS = {SILL: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", STEEL: "iron", ROPE: "cloth", MOSS_M: "fur", "team": "cloth"}


def crossbow_build(rig):
    castle_plinth_wb(rig, seed=3)
    g = Geo()
    cyl(g, (0, 0, 9), (0, 0, 22), 3.2, bevel=0.5)
    rig.part("mount", g, WOOD_DK)
    g = Geo()
    for z0 in (11.2, 19.6):
        g.lathe([(3.3, -0.2), (3.75, 0.3), (3.75, 1.3), (3.3, 1.8)], (0, 0, z0), (0, 0, z0 + 1.0), segs=14)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    # a box of spare bolts on the plinth, iron at its corners
    g = Geo()
    box(g, (9.0, -5.0, 13.0), (3.4, 2.6, 3.2), p=5)
    rig.part("mount", g, WOOD)
    g = Geo()
    for sx in (-1, 1):
        box(g, (9.0 + sx * 2.9, -5.0, 13.0), (0.75, 2.75, 3.35), p=4, cuts=2)
    rig.part("mount", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    for dx in (-1.4, 0.0, 1.4):
        g.capsule((9.0 + dx, -5.0, 15.0), (9.0 + dx * 1.4, -5.0, 21.0), 0.6)
    rig.part("mount", g, WOOD_DK, outline=0.3)
    g = Geo()
    for dx in (-1.4, 0.0, 1.4):
        g.blob((9.0 + dx * 1.4, -5.0, 21.6), (0.9, 1.2, 1.4), p=2.0)
    rig.part("mount", g, PARCH, outline=0.3)
    # head: stock along +x, bow limbs across y (seen foreshortened), string, a bolt
    g = Geo()
    box(g, (4, 0, 25), (15, 3.0, 2.6), p=5)
    rig.part("head", g, WOOD)
    g = Geo()
    box(g, (5.0, -0.2, 27.5), (11.5, 1.3, 0.35), p=4, cuts=2)          # the bolt channel along the top
    rig.part("head", g, WOOD_DK, outline=0)
    # the iron yoke on the post's top that holds the stock (it turns with the head; no lower than the butt, so the
    # head frames keep their size)
    g = Geo()
    for y in (-3.3, 3.3):
        box(g, (0.0, y, 24.0), (2.2, 0.45, 2.4), p=4, cuts=2)
    g.sphere((0.0, -3.9, 24.4), 0.9, cuts=2)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    g = Geo()
    box(g, (-10, 0, 24), (4, 3.55, 3.85), p=5)        # (team parts kept together: a team frame's box spans every
    rig.part("head", g, team=True)                     # team part in it, and the sheet pays for that box)
    g = Geo()                                                             # the butt's team-dark stripe and heel
    box(g, (-8.6, 0, 24.0), (1.15, 3.55, 3.75), p=4, cuts=2)
    box(g, (-13.6, 0, 22.0), (0.7, 3.5, 1.7), p=4, cuts=2)
    look.team_part(rig, "head", g, outline=0.3)
    g = Geo()
    for x in (-2.0, 10.0):
        g.lathe([(3.2, 0), (3.5, 0.4), (3.5, 1.4), (3.2, 1.8)], (x, 0, 25), (x + 1, 0, 25), segs=12)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    rig.joint("limbs", "head", (15, 0, 26))
    g = Geo()
    for s in (-1, 1):                                                   # a recurved steel prod
        g.capsule((15, 0, 26), (13.4, s * 11.0, 26.6), 2.1, 1.6)
        g.capsule((13.4, s * 11.0, 26.6), (10.6, s * 19.0, 27.6), 1.6, 1.15)
        g.capsule((10.6, s * 19.0, 27.6), (11.4, s * 21.4, 28.2), 1.15, 0.9)
    rig.part("limbs", g, STEEL, finish="metal")
    g = Geo()
    box(g, (15, 0, 26), (2.4, 3.8, 2.4), p=4, cuts=2)
    rig.part("limbs", g, IRON, finish="metal", outline=0.5)
    KW.wraps(rig, "limbs", (15.0, -6.2, 26.2), (15.0, -3.9, 26.1), 1.9, 2, ROPE, w=0.55, outline=0.3)
    KW.wraps(rig, "limbs", (15.0, 3.9, 26.1), (15.0, 6.2, 26.2), 1.9, 2, ROPE, w=0.55, outline=0.3)
    rig.joint("string", "head", (4, 0, 27))
    g = Geo()
    for s in (-1, 1):
        g.capsule((11.4, s * 21.4, 28.2), (4, 0, 27.5), 0.55)
    rig.part("string", g, ROPE, outline=0)
    rig.joint("bolt", "head", (4, 0, 28.5))
    g = Geo().capsule((4, 0, 28.5), (22, 0, 28.5), 1.0)
    g.lathe([(2.2, 0), (0.1, 5)], (22, 0, 28.5), (27, 0, 28.5), segs=8)
    rig.part("bolt", g, STEEL, finish="metal", outline=0.5)
    g = Geo().slab([(4.5, 28.5), (8.5, 28.5), (7.0, 31.4), (4.0, 31.0)], -0.4, 0.6)
    rig.part("bolt", g, PARCH, outline=0.4)
    # the windlass at the back of the stock: a spoked wheel with a crank handle, the cord wound on its drum
    rig.joint("windlass", "head", (-7.0, -4.0, 27.0))
    g = Geo()
    n = 10
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        g.capsule((-7 + 4.2 * math.cos(a0), -4.4, 27 + 4.2 * math.sin(a0)),
                  (-7 + 4.2 * math.cos(a1), -4.4, 27 + 4.2 * math.sin(a1)), 0.9, segs=8, rings=2)
    for k in range(4):
        a = math.pi * k / 2
        g.capsule((-7, -4.4, 27), (-7 + 4.0 * math.cos(a), -4.4, 27 + 4.0 * math.sin(a)), 0.6)
    rig.part("windlass", g, WOOD_DK, outline=0.4)
    g = Geo().lathe([(1.5, 0.0), (2.1, 0.3), (2.1, 2.3), (1.5, 2.6)], (-7, -3.6, 27), (-7, -1.0, 27), segs=12)
    rig.part("windlass", g, ROPE, outline=0.3)
    g = Geo().capsule((-7, -4.4, 27), (-7, -7.6, 27), 1.0).capsule((-7, -7.6, 27), (-7, -7.6, 31.6), 0.8)
    g.capsule((-7, -7.6, 31.6), (-7, -10.4, 31.6), 1.1)
    rig.part("windlass", g, IRON, finish="metal", outline=0.4)


def crossbow_idle(f):
    # 6-frame loop: the crossbow tracks back and forth, the windlass ticks, the head bobs
    t = f / 6 * 2 * math.pi
    return {"head": {"r": 3.0 * math.sin(t), "z": 0.6 * math.sin(2 * t)},
            "windlass": {"r": [0, 0, -30, -30, -60, -60][f]}}


def crossbow_fire(f):
    # 0 the windlass cranks the string right back (the limbs bend in), 1 TWANG: the bolt is
    # gone, the limbs snap out and the head kicks, 2-3 the string vibrates, 4 a new bolt
    return {"string": {"x": [-4.5, 8, 5, -1.5, 0][f]}, "limbs": {"sy": [0.86, 1.12, 1.03, 0.99, 1.0][f]},
            "bolt": {"x": [-2, 0, 0, 0, 0][f], "hide": f in (1, 2, 3)},
            "windlass": {"r": [-140, -150, -150, -100, -40][f]},
            "head": {"x": [0.5, -3.5, -2, -1, 0][f], "r": [2, -3, -1, 0, 0][f]}}


CROSSBOW_OVERLAYS = {"fire": {
    1: [{"kind": "rings", "joint": "string", "point": (6, 0, 27.5), "radii_lu": (6.0, 10.0), "a0": 100.0,
         "a1": 260.0, "color": "#FFF4D6"},
        {"kind": "burst", "joint": "head", "point": (26, 0, 28.5), "r0_lu": 4.0, "r1_lu": 9.0, "n": 5,
         "a0": -60.0, "arc": 120.0}],
    2: [{"kind": "rings", "joint": "string", "point": (6, 0, 27.5), "radii_lu": (9.0,), "a0": 120.0,
         "a1": 240.0, "color": "#FFF4D6"}]}}


# -- Pitch Cauldron: a cauldron over a brazier that tips forward to pour -----------------------------
# World wave B: the limestone plinth on its sill, soot above the fire on its face; a stack of split firewood on the
# coping; the stone fire ring in blocks, charred logs in the fire; the frame's feet in iron shoes; the cauldron with
# lug ears on S-hooks, black pitch with a wet gleam running down its near side, the team band in two tones (a team-dark
# lower band), and a ladle hung on the frame.
PC_KINDS = {SILL: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", STEEL: "iron", STONE_DK: "stone", MOSS_M: "fur", "#87725A": "wood", "#3E3430": "wood",
            "team": "cloth"}
LOG = "#87725A"
CHAR = "#3E3430"
SOOT = "#5A5450"


def cauldron_build(rig):
    castle_plinth_wb(rig, r=16, h=9, seed=5)
    g = Geo()                                           # soot above the fire on the plinth's face (no breakup)
    g.slab([(2.0, 8.9), (9.6, 8.9), (8.6, 6.6), (6.0, 5.4), (3.0, 6.2)], 2.0 - 16 * 0.8 - 0.35, 0.3)
    rig.part("mount", g, SOOT, outline=0, highlight=False)
    g = Geo()
    for s in (-1, 1):
        g.capsule((s * 12, -8, 9), (s * 9, -8, 32), 1.8)
        g.capsule((s * 12, 8, 9), (s * 9, 8, 32), 1.8)
    g.capsule((-9, -8, 32), (9, -8, 32), 1.6)
    rig.part("mount", g, IRON, finish="metal", outline=0.6)
    g = Geo()                                           # the legs' iron shoes
    for s in (-1, 1):
        for y in (-8, 8):
            g.lathe([(1.9, 0.0), (2.6, 0.4), (2.6, 2.2), (2.1, 2.6)], (s * 12.0, y, 9.6), (s * 11.6, y, 12.2), segs=10)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    g = Geo()
    cyl(g, (0, 0, 9), (0, 0, 14), 7, 9, bevel=0.6)
    rig.part("mount", g, STONE_DK)
    g = Geo()                                           # the fire ring's blocks round its rim
    for k in range(7):
        a = math.radians(-172 + k * 27)
        g.blob((8.1 * math.cos(a), 8.1 * math.sin(a), 13.4), (2.2, 1.6, 1.3), p=3.4, cuts=2,
               rot=(0, 0, math.degrees(a) + 90))
    rig.part("mount", g, LIME_DK, outline=0.4)
    g = Geo()                                           # charred logs in the fire
    g.capsule((-5.5, -3.4, 14.4), (5.0, -1.0, 15.0), 1.3).capsule((-4.0, 1.6, 14.6), (4.6, -4.2, 14.8), 1.2)
    rig.part("mount", g, CHAR, outline=0.3)
    g = Geo()
    for x in (-6.0, -2.0, 2.0, 6.0):   # glowing coals
        g.sphere((x, -5.5, 14.0), 1.6, cuts=2)
    rig.part("mount", g, glow="#FFB870", outline=0.3)
    # split firewood stacked on the coping's left front, its ends cut pale
    g = Geo()
    for (y, z) in ((-9.8, 11.4), (-7.4, 11.4), (-8.6, 13.4)):
        g.capsule((-15.2, y, z), (-8.0, y, z), 1.2)
    rig.part("mount", g, LOG, outline=0.4)
    g = Geo()
    for (y, z) in ((-9.8, 11.4), (-7.4, 11.4), (-8.6, 13.4)):
        cyl(g, (-8.05, y, z), (-7.0, y, z), 1.05, bevel=0.2, segs=10)
    rig.part("mount", g, "#D2B994", outline=0.3)
    # a ladle hung on the frame's near right leg
    g = Geo().capsule((10.4, -9.9, 29.0), (11.2, -9.9, 18.4), 0.55)
    rig.part("mount", g, WOOD, outline=0.3)
    g = Geo().blob((11.3, -10.0, 17.2), (1.9, 1.3, 1.5), p=2.2)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    rig.joint("flame", "mount", (0, -2, 14))
    g = Geo().blob((0, -2, 17), (6, 5, 5), p=2.0, taper=(1.0, 0.3))
    rig.part("flame", g, glow=FIRE, outline=0)
    g = Geo().blob((0, -4, 16), (3, 2.4, 2.6), p=2.0, taper=(1.0, 0.3))
    rig.part("flame", g, glow=FIRE_CORE, outline=0)
    # head: the cauldron hangs from its pivot bar
    g = Geo().lathe([(0, 0), (6, 0.2), (10.5, 3), (12, 8), (11.5, 13), (12.8, 14), (12.5, 15.2), (10.5, 15), (0, 12)],
                    (0, 0, 18), (0, 0, 34), segs=20)
    rig.part("head", g, IRON, finish="metal")
    g = Geo()
    cyl(g, (0, 0, 25), (0, 0, 28), 12.2, bevel=0.4, segs=20)
    rig.part("head", g, team=True, outline=0.5)
    g = Geo()                                           # (two tones: a team-dark band under the lit one)
    cyl(g, (0, 0, 23.4), (0, 0, 25.1), 12.0, 12.25, bevel=0.3, segs=20)
    look.team_part(rig, "head", g, outline=0.4)
    g = Geo()
    for a in range(-150, -20, 26):   # rivets on the team band
        r_ = math.radians(a)
        g.sphere((12.4 * math.cos(r_), 12.4 * math.sin(r_), 26.5), 0.9, cuts=2)
    rig.part("head", g, IRON, finish="metal", outline=0)
    g = Geo().blob((0, 0, 32.4), (10.2, 10.2, 1.6), p=2.2)
    rig.part("head", g, PITCH, outline=0, highlight=False)       # (black pitch: no top light lifts it to grey)
    g = Geo()                                           # a wet gleam across the pitch
    g.blob((-2.6, 1.2, 33.9), (4.2, 1.6, 0.3), p=2.2, rot=(0, 0, -24))
    rig.part("head", g, "#8E8A90", outline=0, highlight=False)
    g = Geo()                                           # pitch run down the near side from the rim
    for a, z1 in ((-124, 29.2), (-96, 28.6), (-62, 29.6)):
        r_ = math.radians(a)
        c, s_ = math.cos(r_), math.sin(r_)
        g.capsule((12.9 * c, 12.9 * s_, 32.6), (12.3 * c, 12.3 * s_, z1), 0.8, 1.05)
    rig.part("head", g, PITCH, finish="gloss", outline=0)
    g = Geo().capsule((0, -12, 30), (0, 12, 30), 1.4)
    rig.part("head", g, STEEL, finish="metal", outline=0.5)
    g = Geo()                                           # lug ears on the rim hung on S-hooks from the bar
    for y in (-12.6, 12.6):
        g.lathe([(1.0, -0.6), (1.7, 0.0), (1.0, 0.6)], (0, y, 31.2), (0, y * 1.02, 31.2), segs=10)
        g.capsule((0, y * 0.97, 30.0), (0.6, y * 0.99, 31.6), 0.55)
    rig.part("head", g, IRON, finish="metal", outline=0.3)
    for i, (x, y) in enumerate(((-4.0, -3.0), (3.5, -5.0), (0.5, 1.0))):
        rig.joint(f"bub{i}", "head", (x, y, 33.4))
        g = Geo().sphere((x, y, 33.4), 1.8, cuts=2)
        rig.part(f"bub{i}", g, PITCH_LT, finish="gloss", outline=0.3)
    smoke_puff(rig, "head", (4, 0, 42), 1.0, name="steam")
    rig.joint("pour", "head", (11, 0, 33), hidden=True)
    g = Geo().capsule((13, -1, 33), (18, -1, 24), 2.6, 1.6)
    rig.part("pour", g, PITCH, finish="gloss", outline=0.5)
    for i, (x, z) in enumerate(((19.0, 19.0), (18.0, 13.0))):
        rig.joint(f"drip{i}", "pour", (x, -1, z))
        g = Geo().blob((x, -1, z), (1.4, 1.2, 2.0), p=2.0, taper=(1.0, 0.5))
        rig.part(f"drip{i}", g, PITCH, finish="gloss", outline=0.4)


def cauldron_idle(f):
    # 6-frame loop: the pitch bubbles (a bubble swells and pops in turn), steam rises, the
    # fire flickers, the cauldron sways a little on its chains
    t = f / 6 * 2 * math.pi
    out = {"head": {"r": 2.0 * math.sin(t)}, "steam": {"show": True, "s": 0.8 + 0.08 * f, "z": 1.6 * f},
           "flame": {"sz": 1.0 + 0.15 * math.sin(3 * t), "sx": 1.0 - 0.06 * math.sin(3 * t)}}
    for i in range(3):
        ph = (f + 2 * i) % 6
        out[f"bub{i}"] = {"s": [0.3, 0.7, 1.0, 1.25, 0.01, 0.01][ph]}
    return out


def cauldron_fire(f):
    # 0 rocks back (anticipation), 1 tips forward and pours, 2 pours hardest with drips falling,
    # 3-4 swings back
    out = {"head": {"r": [10, -38, -48, -22, -5][f], "sz": [0.94, 1.04, 1.0, 1.0, 1.0][f]},
           "pour": {"show": f in (1, 2)},
           "drip0": {"z": [0, 0, -4, 0, 0][f]}, "drip1": {"z": [0, -2, -7, 0, 0][f]},
           "flame": {"sz": [0.9, 1.3, 1.2, 1.05, 1.0][f]}}
    for i in range(3):
        out[f"bub{i}"] = {"s": 0.01 if f in (1, 2) else [0.8, 0, 0, 0.5, 0.9][f]}
    return out


# -- Trebuchet: a long throwing arm with a hinged counterweight and a sling ------------------------
# World wave B: the limestone plinth on its sill; the A-frames shod in iron at their feet and bound with rope where
# their legs cross under the axle; the arm's sling end wrapped; the counterweight box in planks with its front painted
# in two tones (a team panel under a team-dark saltire: the team was 3.5% of the turret, a strip on the box).
TB_KINDS = {SILL: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", STEEL: "iron", ROPE: "cloth", STONE: "stone", STONE_LT: "stone", STONE_DK: "stone",
            MOSS_M: "fur", "#6B5647": "leather", "team": "cloth"}


def trebuchet_build(rig):
    castle_plinth_wb(rig, r=17, h=7, seed=7)
    g = Geo()
    for y in (-8, 8):
        g.capsule((-14, y, 7), (0, y, 36), 2.4, 2.0)
        g.capsule((14, y, 7), (0, y, 36), 2.4, 2.0)
    g.capsule((-14, -8, 8), (-14, 8, 8), 1.8).capsule((14, -8, 8), (14, 8, 8), 1.8)
    g.capsule((-7, -8, 21), (7, -8, 21), 1.5)
    rig.part("mount", g, WOOD)
    g = Geo()                                           # iron shoes on the legs' feet
    for y in (-8, 8):
        for sx in (-1, 1):
            p0 = (sx * 13.4, y, 8.2)
            p1 = (sx * 12.3, y, 10.6)
            g.lathe([(2.4, 0.0), (2.85, 0.4), (2.85, 2.2), (2.4, 2.6)], p0, p1, segs=12)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    for y in (-8, 8):                                   # rope bound round both legs under the axle
        KW.wraps(rig, "mount", (0, y, 30.4), (0, y, 33.0), 3.3, 2, ROPE, w=0.6, outline=0.3)
    g = Geo()
    for x, z in ((-7, 21), (7, 21), (0, 36)):
        g.sphere((x, -9.8, z), 1.1, cuts=2)
    g.capsule((0, -10, 36), (0, 10, 36), 1.8)
    rig.part("mount", g, IRON, finish="metal", outline=0.5)
    rig.joint("arm", "head", (0, 0, 36))
    g = Geo().capsule((-16, 0, 36), (38, 0, 36), 2.8, 1.7)
    rig.part("arm", g, WOOD_DK)
    g = Geo()
    for x in (-8.0, 14.0, 28.0):
        g.lathe([(2.6, 0), (3.0, 0.4), (3.0, 1.4), (2.6, 1.8)], (x, 0, 36), (x + 1, 0, 36), segs=12)
    rig.part("arm", g, IRON, finish="metal", outline=0.4)
    KW.wraps(rig, "arm", (21.0, 0, 36), (25.0, 0, 36), 2.1, 3, ROPE, w=0.6, outline=0.3)
    # the counterweight box hangs on a hinge at the back end (it swings and stays upright)
    rig.joint("cw", "arm", (-16, 0, 36))
    g = Geo()
    box(g, (-17, 0, 27), (7.5, 6.5, 6.8), p=5)
    rig.part("cw", g, WOOD)
    g = Geo()                                           # plank seams on its near and lane faces
    for x in (-22.6, -11.4):
        box(g, (x, -6.62, 26.5), (0.4, 0.3, 3.4), p=4, cuts=1)
    for y in (-2.4, 2.4):
        box(g, (-9.42, y, 26.5), (0.3, 0.4, 3.4), p=4, cuts=1)
    rig.part("cw", g, WOOD_DK, outline=0, highlight=False)
    g = Geo()
    box(g, (-17, 0, 30.5), (8.2, 7.2, 1.2), p=5)
    box(g, (-17, 0, 22.4), (8.2, 7.2, 1.2), p=5)
    g.capsule((-16, 0, 36), (-17, -6.6, 32), 0.9).capsule((-16, 0, 36), (-17, 6.6, 32), 0.9)
    rig.part("cw", g, IRON, finish="metal", outline=0.5)
    cwf = Geo()
    box(cwf, (-17, -6.75, 26.4), (4.6, 0.5, 3.75), p=4, cuts=2)      # (9.2 x 7.5 lu: at 7.8 x 7.2 the head frames
    rig.part("cw", cwf, team=True, outline=0.4)                      # lost 0.6 points of the shipped strip's team)
    g = Geo()
    for s in (-1, 1):
        g.slab([(-17 - 3.6 * s - 0.9, 30.0), (-17 - 3.6 * s + 0.9, 30.0), (-17 + 3.6 * s + 0.9, 22.8),
                (-17 + 3.6 * s - 0.9, 22.8)][::(1 if s > 0 else -1)], -7.4, 0.3)
    look.team_part(rig, "cw", g, outline=0)
    g = Geo()
    for x, z in ((-19.5, 25.0), (-15.0, 27.5), (-18.0, 28.5)):
        g.sphere((x, -5.0, z + 4.0), 2.4, cuts=2)
    rig.part("cw", g, STONE_DK, outline=0.4)
    # the sling at the tip: two ropes and a pouch with the stone (it hangs, then whips)
    rig.joint("sling", "arm", (38, 0, 36))
    g = Geo()
    rope(g, [(38, 0, 36), (40, -1, 29), (39.5, -1, 24)], 0.6)
    rig.part("sling", g, ROPE, outline=0)
    g = Geo().blob((39.5, -1, 22.0), (4.2, 3.0, 2.4), p=2.2)
    rig.part("sling", g, "#6B5647", outline=0.5)
    rig.joint("stone", "sling", (39, -1, 20))
    g = Geo().sphere((39, -1, 20), 5.0, cuts=3)
    rig.part("stone", g, STONE)
    g = Geo().blob((37.4, -4.6, 21.8), (1.6, 0.6, 1.2), p=2.0)
    rig.part("stone", g, STONE_LT, outline=0, highlight=False)


def trebuchet_idle(f):
    # 6-frame loop: the arm creaks, the counterweight swings on its hinge, the sling sways
    t = f / 6 * 2 * math.pi
    a = -18.0 + 2.0 * math.sin(t)
    return {"arm": {"r": a}, "cw": {"r": -a + 6.0 * math.sin(t - 1.0)},
            "sling": {"r": -a + 8.0 * math.sin(t - 1.6)}}


def trebuchet_fire(f):
    # 0 cranked down (the counterweight hauled up), 1 the counterweight drops, the arm flings
    # up and the sling WHIPS over the top (release), 2 overshoot, 3 swinging back, 4 reloaded
    a = [-28, 72, 98, 40, -8][f]
    return {"arm": {"r": a}, "cw": {"r": -a + [8, -30, -18, 20, 4][f]},
            "sling": {"r": [-a + 2, 150, 120, -a + 60, -a + 10][f]},
            "stone": {"hide": f in (1, 2, 3)}}


TREBUCHET_OVERLAYS = {"fire": {
    1: [{"kind": "arc", "joint": "arm", "inner": (22, 0, 36), "outer": (40, 0, 36), "color": "#8E7A62",
         "taper": 0.15, "white": 0.35, "t0": 0.0, "t1": 0.9, "lines": 3, "from": 0}]}}


# -- Honk Ballista: a big ballista loaded with an angry goose --------------------------------------
# World wave B: the limestone plinth on its sill, iron collars on the post; the stock's groove and iron bands, the
# butt painted in two tones; the arms capped in iron and bound at the centre; the goose's feathers in clumps, a
# team-dark girth strap over the team harness, a dark brim on its kettle hat.
HB_KINDS = {SILL: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", STEEL: "iron", GOLD: "gold", ROPE: "cloth", MOSS_M: "fur", GOOSE: "fur", GOOSE_DK: "fur",
            "team": "cloth"}


def honk_build(rig):
    castle_plinth_wb(rig, r=16, h=9, seed=9)
    g = Geo()
    cyl(g, (0, 0, 9), (0, 0, 18), 4, bevel=0.5)
    rig.part("mount", g, WOOD_DK)
    g = Geo()
    for z0 in (11.0, 15.6):
        g.lathe([(4.1, -0.2), (4.55, 0.3), (4.55, 1.3), (4.1, 1.8)], (0, 0, z0), (0, 0, z0 + 1.0), segs=14)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    g = Geo()
    box(g, (4, 0, 21), (20, 4, 2.6), p=5)
    rig.part("head", g, WOOD)
    g = Geo()
    box(g, (8.0, -0.3, 23.5), (13.0, 1.5, 0.35), p=4, cuts=2)              # the groove along the top
    rig.part("head", g, WOOD_DK, outline=0)
    g = Geo()
    for x in (-4.0, 20.0):
        g.lathe([(4.1, 0), (4.5, 0.4), (4.5, 1.4), (4.1, 1.8)], (x, 0, 21), (x + 1, 0, 21), segs=12)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    g = Geo()
    box(g, (-13, 0, 21.4), (5, 4.4, 4.4), p=5)          # (0.8 lu taller at the top: outline v4's inner cover took
    rig.part("head", g, team=True)                      # 0.9 points of the empty-groove frames' team share)
    g = Geo()
    box(g, (-10.6, 0, 21.4), (1.2, 4.55, 4.55), p=4, cuts=2)
    look.team_part(rig, "head", g, outline=0)
    rig.joint("limbs", "head", (16, 0, 22))
    g = Geo()
    for s in (-1, 1):
        g.capsule((16, 0, 22), (9, s * 26, 25), 2.6, 1.6)
    rig.part("limbs", g, WOOD_DK)
    g = Geo()
    for s in (-1, 1):
        g.sphere((9.1, s * 25.6, 25.0), 1.9, cuts=2)
    box(g, (16, 0, 22), (2.8, 4.4, 2.8), p=4, cuts=2)
    rig.part("limbs", g, IRON, finish="metal", outline=0.4)
    KW.wraps(rig, "limbs", (15.4, -7.6, 22.4), (14.8, -5.0, 22.6), 2.4, 2, ROPE, w=0.55, outline=0.3)
    KW.wraps(rig, "limbs", (14.8, 5.0, 22.6), (15.4, 7.6, 22.4), 2.4, 2, ROPE, w=0.55, outline=0.3)
    g = Geo()
    box(g, (16, 0, 22), (2.9, 1.6, 2.9), p=4, cuts=2)
    rig.part("limbs", g, GOLD, finish="metal", outline=0.5)
    rig.joint("string", "head", (0, 0, 24))
    g = Geo()
    for s in (-1, 1):
        g.capsule((9, s * 26, 25), (-2, 0, 24.5), 0.5)
    rig.part("string", g, ROPE, outline=0)
    # the goose, sitting in the groove, beak forward; a team harness and a tiny kettle hat
    rig.joint("goose", "head", (6, 0, 26))
    body = Geo().blob((4, 0, 28), (9, 6, 5.5), p=2.1, taper=(1.0, 0.9))
    rig.part("goose", body, GOOSE)
    g = Geo().lathe([(6.2, 0), (6.6, 0.4), (6.6, 2.2), (6.2, 2.6)], (3, 0, 25.5), (4, 0, 31.5), segs=16,
                    squash=(1.0, 1.0))
    rig.part("goose", g, team=True, outline=0.4)
    g = Geo().lathe([(5.7, -0.7), (6.25, -0.3), (6.25, 0.9), (5.7, 1.3)], (7.4, 0, 28.0), (8.4, 0, 28.0), segs=16,
                    squash=(1.0, 0.95))
    look.team_part(rig, "goose", g, outline=0.3)                  # (a team-dark girth strap over the harness)
    rig.joint("wing", "goose", (4, -5, 30))
    g = Geo().blob((0, -5.6, 29.5), (6.4, 1.8, 3.6), p=2.1, rot=(0, -14, 0))
    for k in range(3):
        g.lathe([(1.4, 0), (0, 3.0)], (-5.0 - k * 0.6, -5.8, 30.5 - k * 1.8), (-8.6 - k * 0.6, -6.0, 30.0 - k * 1.8), segs=6)
    rig.part("wing", g, GOOSE_DK)
    rig.joint("gneck", "goose", (11, 0, 30))
    head = Geo().capsule((11, 0, 30), (15, 0, 38), 2.6, 2.2)
    head.sphere((16, 0, 39.5), 3.8, cuts=3)
    gf = F.Face(rig, "gneck", [head])
    rig.part("gneck", head, GOOSE)
    g = Geo().lathe([(2.1, 0), (1.0, 3.5), (0.1, 5.6)], (18.8, 0, 39.4), (24.8, 0, 39.0), segs=10, squash=(0.8, 1.0))
    rig.part("gneck", g, BEAK, outline=0.5)
    rig.joint("gjaw", "gneck", (19.0, 0, 38.2))
    g = Geo().lathe([(1.6, 0), (0.8, 3.0), (0.1, 4.6)], (18.8, 0, 38.0), (23.6, 0, 37.2), segs=10, squash=(0.8, 1.0))
    rig.part("gjaw", g, "#C98A3C", outline=0.5)
    # eye (white, pupil on its own joint for the blink), an angry brow, a tiny kettle hat
    g = Geo()
    gf.decal(g, gf.hit(*K.scr(gf, (17.4, -3.4, 41.0))), F.ellipse(0, 0, 1.9, 2.2, 14), 0.4)
    rig.part("gneck", g, EYE, highlight=False, outline=0)
    rig.joint("gpupil", "gneck", (17.8, -3.8, 41.0))
    g = Geo()
    gf.decal(g, gf.hit(*K.scr(gf, (17.4, -3.4, 41.0))) - gf.view * 0.3, F.ellipse(0.5, -0.2, 1.0, 1.3, 10), 0.4)
    rig.part("gpupil", g, PUPIL, highlight=False, outline=0)
    rig.joint("glid", "gneck", (17.8, -3.8, 41.0), hidden=True)
    g = Geo()
    gf.decal(g, gf.hit(*K.scr(gf, (17.4, -3.4, 41.0))) - gf.view * 0.45, F.ellipse(0, 0, 2.1, 2.4, 14), 0.4)
    rig.part("glid", g, GOOSE_DK, highlight=False, outline=0)
    g = Geo()
    gf.stroke(g, gf.hit(*K.scr(gf, (17.0, -3.2, 43.4))) - gf.view * 0.5, [(-2.0, 1.0), (2.0, -0.6)], 1.2, 0.4)
    rig.part("gneck", g, PUPIL, highlight=False, outline=0)
    g = Geo().blob((15.4, 0, 42.2), (4.4, 4.2, 2.8), p=2.4)
    g.clip((0, 0, 41.8), (0, 0, -1))
    rig.part("gneck", g, STEEL, finish="metal", outline=0.5)
    g = Geo().lathe([(0, -0.4), (5.8, -0.4), (6.2, 0.0), (5.8, 0.4), (0, 0.4)], (15.4, 0, 42.0), segs=18)
    rig.part("gneck", g, IRON, finish="metal", outline=0.5)        # (a dark brim under the steel crown)


def honk_idle(f):
    # 6-frame loop: breathing; the goose preens (the head dips to the wing, 2-3), ruffles the
    # wing, looks up, blinks on 5
    t = f / 6 * 2 * math.pi
    w = math.sin(t)
    return {"goose": {"sz": 1 + 0.03 * w},
            "gneck": {"r": [0, -10, -48, -44, 6, 0][f], "rz": [0, 0, -20, -16, 0, 0][f]},
            "wing": {"r": [0, 4, 14, 10, 0, 0][f], "rx": [0, 0, -10, -6, 0, 0][f]},
            "gjaw": {"r": [0, 0, -12, -6, 0, 0][f]},
            "glid": {"show": f == 5}, "gpupil": {"hide": f == 5}}


def honk_fire(f):
    # 0 the goose crouches, flaps and HONKS (beak wide) as the string is drawn, 1 launched
    # (gone), 2-3 the string vibrates, 4 a new goose hops in (small, popping up)
    return {"string": {"x": [-4, 12, 8, 2, 0][f]}, "limbs": {"sy": [0.9, 1.1, 1.03, 1.0, 1.0][f]},
            "goose": {"x": [-2, 18, 0, 0, 0][f], "hide": f in (1, 2, 3), "s": 0.55 if f == 4 else 1.0,
                      "sz": 0.88 if f == 0 else 1.0, "z": 3.0 if f == 4 else 0.0},
            "wing": {"r": 60 if f == 0 else 0, "rx": -30 if f == 0 else 0},
            "gneck": {"r": 14 if f == 0 else 0}, "gjaw": {"r": -32 if f == 0 else 0},
            "head": {"x": [0, -3, -2, -1, 0][f]}}


HONK_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gneck", "point": (25, 0, 38.5), "radii_lu": (4.0, 7.5), "a0": -50.0,
         "a1": 50.0, "color": "#FFF4D6"}],
    1: [{"kind": "rings", "joint": "string", "point": (2, 0, 24.5), "radii_lu": (7.0, 12.0), "a0": 110.0,
         "a1": 250.0, "color": "#FFF4D6"},
        {"kind": "burst", "joint": "head", "point": (30, 0, 36), "r0_lu": 5.0, "r1_lu": 10.0, "n": 5,
         "a0": -60.0, "arc": 120.0}]}}


# -- Springald (W3 Medieval wave, CONTENT_PLAN 5.3): a torsion bolt-thrower that skewers a line -------
# World wave B: the limestone plinth on its sill, iron collars on the post; the frame painted in two tones (team-dark
# corner irons), the torsion bundles twisted in ridges, the trough's groove, a rope drum on the winch.
SP_KINDS = {SILL: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", STEEL: "iron", ROPE: "cloth", MOSS_M: "fur", "team": "cloth"}


def springald_build(rig):
    castle_plinth_wb(rig, r=16, h=10, seed=11)
    g = Geo()
    cyl(g, (0, 0, 9), (0, 0, 20), 3.4, bevel=0.5)
    rig.part("mount", g, WOOD_DK)
    g = Geo()
    for z0 in (11.2, 17.2):
        g.lathe([(3.5, -0.2), (3.95, 0.3), (3.95, 1.3), (3.5, 1.8)], (0, 0, z0), (0, 0, z0 + 1.0), segs=14)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    # head: a square timber frame with two twisted-rope torsion bundles, a long trough
    g = Geo()
    box(g, (-2, 0, 23), (13, 4.0, 2.4), p=5)            # the trough (stock)
    rig.part("head", g, WOOD)
    g = Geo()
    box(g, (-3.0, -0.3, 25.2), (9.5, 1.5, 0.35), p=4, cuts=2)               # its groove
    rig.part("head", g, WOOD_DK, outline=0)
    g = Geo()
    box(g, (8, 0, 28), (3.0, 9.0, 7.0), p=5)            # the frame
    rig.part("head", g, team=True)
    g = Geo()                                           # (two tones: team-dark irons on the frame's near corners)
    for z in (22.4, 33.6):
        box(g, (8, -9.15, z), (3.15, 0.35, 1.5), p=4, cuts=2)
    look.team_part(rig, "head", g, outline=0.3)
    prof = [(0.0, 0.0), (2.0, 0.0)] + [(2.55 if k % 2 else 2.1, 1.0 * k) for k in range(1, 16)] + [(2.0, 16.0),
                                                                                                    (0.0, 16.0)]
    g = Geo()
    for y in (-6.0, 6.0):
        g.lathe(prof, (8, y, 20.0), (8, y, 36.0), segs=12)      # torsion bundles (twisted rope)
    rig.part("head", g, ROPE, outline=0.5)
    g = Geo()
    for y in (-6.0, 6.0):
        g.lathe([(2.6, -0.5), (3.0, 0), (2.6, 0.5)], (8, y, 36.4), (8, y, 36.6), segs=12)
        g.lathe([(2.6, -0.5), (3.0, 0), (2.6, 0.5)], (8, y, 19.6), (8, y, 19.8), segs=12)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    rig.joint("arms", "head", (8, 0, 28))
    g = Geo()
    for y in (-6.0, 6.0):
        g.capsule((8, y, 28), (0, y * 2.6, 30), 1.8, 1.2)
    rig.part("arms", g, WOOD_DK)
    rig.joint("string", "head", (0, 0, 28.5))
    g = Geo()
    for y in (-1, 1):
        g.capsule((0, y * 15.6, 30), (-6, 0, 28.5), 0.55)
    rig.part("string", g, ROPE, outline=0)
    # the winch at the back
    rig.joint("winch", "head", (-14, -4.5, 23))
    g = Geo()
    for k in range(3):
        a = math.radians(60 * k)
        g.capsule((-14 - 5 * math.cos(a), -4.5, 23 - 5 * math.sin(a)), (-14 + 5 * math.cos(a), -4.5, 23 + 5 * math.sin(a)), 0.9)
    rig.part("winch", g, WOOD_DK, outline=0.4)
    g = Geo().lathe([(1.5, 0.0), (2.1, 0.3), (2.1, 2.1), (1.5, 2.4)], (-14, -3.9, 23), (-14, -1.5, 23), segs=12)
    rig.part("winch", g, ROPE, outline=0.3)
    # the big spear-bolt (iron head, parchment fletching)
    rig.joint("bolt", "head", (-6, 0, 28.5))
    g = Geo().capsule((-6, 0, 28.5), (20, 0, 28.5), 1.3)
    g.lathe([(2.8, 0), (0.1, 7)], (20, 0, 28.5), (27, 0, 28.5), segs=8)
    rig.part("bolt", g, STEEL, finish="metal", outline=0.5)
    g = Geo().slab([(-5.5, 28.5), (-1.0, 28.5), (-2.5, 32.0), (-6.0, 31.6)], -0.4, 0.6)
    g.slab([(-5.5, 28.5), (-1.0, 28.5), (-2.5, 25.0), (-6.0, 25.4)], -0.4, 0.6)
    rig.part("bolt", g, PARCH, outline=0.4)


def springald_idle(f):
    t = f / 6 * 2 * math.pi
    return {"head": {"r": 2.0 * math.sin(t), "z": 0.5 * math.sin(2 * t)}, "winch": {"r": [0, 0, -20, -20, -40, -40][f]}}


def springald_fire(f):
    # 0 wound right back (the arms bend), 1 THWACK: the bolt is gone, the arms slam the frame, the
    # head kicks, 2-3 the string vibrates, 4 a new bolt
    return {"string": {"x": [-6, 8, 5, -1, 0][f]}, "arms": {"r": [-14, 10, 4, -1, 0][f]},
            "bolt": {"x": [-4, 0, 0, 0, 0][f], "hide": f in (1, 2, 3)},
            "winch": {"r": [-160, -170, -170, -120, -50][f]},
            "head": {"x": [0.6, -4, -2, -1, 0][f], "r": [2, -3, -1, 0, 0][f]}}


SPRINGALD_OVERLAYS = {"fire": {
    1: [{"kind": "rings", "joint": "string", "point": (2, 0, 28.5), "radii_lu": (6.0, 10.0), "a0": 100.0,
         "a1": 260.0, "color": "#FFF4D6"},
        {"kind": "streak", "joint": "head", "point": (30, 0, 28.5), "color": "#D6DDE6", "width_lu": 4.0,
         "white": 0.4, "from": 0}],
    2: [{"kind": "rings", "joint": "string", "point": (2, 0, 28.5), "radii_lu": (9.0,), "a0": 120.0,
         "a1": 240.0, "color": "#FFF4D6"}]}}


# -- Grapple Crane (W3 Medieval wave): a swinging boom that hooks a Heavy and winches it back ---------
# World wave B: the limestone plinth on its sill; the mast and boom banded in iron; the housing's iron corners and the
# rope coiled on the drum; the counterweight sack tied with a team-dark cord and patched; the hook's iron with a lit
# edge; the pennant in two tones.
GC_KINDS = {SILL: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", STEEL: "iron", ROPE: "cloth", MOSS_M: "fur", "team": "cloth"}


def crane_build(rig):
    castle_plinth_wb(rig, r=16, h=10, seed=13)
    g = Geo()
    cyl(g, (0, 0, 9), (0, 0, 36), 3.0, bevel=0.5)       # the mast
    rig.part("mount", g, WOOD_DK)
    g = Geo()
    for z0 in (12.0, 22.0, 31.6):
        g.lathe([(3.1, -0.2), (3.55, 0.3), (3.55, 1.3), (3.1, 1.8)], (0, 0, z0), (0, 0, z0 + 1.0), segs=14)
    rig.part("mount", g, IRON, finish="metal", outline=0.4)
    g = Geo()
    box(g, (-8, 4, 15), (4.0, 3.4, 4.6), p=5)           # the winch drum housing
    rig.part("mount", g, WOOD)
    g = Geo()
    for sx in (-1, 1):
        box(g, (-8 + sx * 3.5, 4, 15), (0.7, 3.55, 4.75), p=4, cuts=2)
    rig.part("mount", g, IRON, finish="metal", outline=0.3)
    rig.joint("drum", "mount", (-8, -0.2, 15))
    prof = [(0.0, 0.0), (3.0, 0.0)] + [(3.4 if k % 2 else 3.0, 1.0 * k) for k in range(1, 9)] + [(3.0, 9.0),
                                                                                                  (0.0, 9.0)]
    g = Geo().lathe(prof, (-8, -1.0, 15), (-8, 8.0, 15), segs=14)
    rig.part("drum", g, ROPE, outline=0.5)
    g = Geo()
    for k in range(2):
        a = math.radians(90 * k)
        g.capsule((-8 - 5 * math.cos(a), -1.6, 15 - 5 * math.sin(a)), (-8 + 5 * math.cos(a), -1.6, 15 + 5 * math.sin(a)), 0.8)
    rig.part("drum", g, WOOD_DK, outline=0.4)
    # head: the boom (pivots on the mast top), a team counterweight sack, the rope and the hook
    g = Geo().capsule((-14, 0, 36), (24, 0, 44), 2.0, 1.5)
    rig.part("head", g, WOOD)
    g = Geo()
    for x in (-6.0, 8.0, 18.0):
        z = 36 + 8 * (x + 14) / 38
        g.lathe([(1.7, 0), (2.1, 0.3), (2.1, 1.1), (1.7, 1.4)], (x, 0, z), (x + 0.98, 0, z + 0.21), segs=12)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    g = Geo().blob((-14, 0, 32.8), (5.0, 4.8, 5.9), p=2.2)      # (fuller: outline v4's inner cover took 0.5 points)
    rig.part("head", g, team=True)
    g = Geo()                                           # (two tones: a team-dark cord round its neck and a patch)
    g.lathe([(2.6, -0.5), (3.2, 0.0), (2.6, 0.5)], (-14, 0, 36.6), (-14, 0, 36.7), segs=14)
    g.blob((-15.6, -4.3, 31.6), (2.2, 0.6, 1.9), p=3.0)
    look.team_part(rig, "head", g, outline=0)
    g = Geo()
    g.lathe([(2.4, -0.6), (2.8, 0), (2.4, 0.6)], (0, 0, 39), (0, 0.1, 39), segs=12)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    rig.joint("line", "head", (24, 0, 44))
    g = Geo().capsule((24, 0, 44), (24, 0, 26), 0.6)
    rig.part("line", g, ROPE, outline=0.3)
    g = Geo()
    pts = [(24, 26), (24, 22), (26.5, 19), (29, 21), (28.6, 24)]
    for a, b in zip(pts, pts[1:]):
        g.capsule((a[0], 0, a[1]), (b[0], 0, b[1]), 1.1)
    rig.part("line", g, IRON, finish="metal", outline=0.5)
    # a team pennant on the boom tip, its fly's edge in team-dark
    ban = Geo().slab([(22, 46), (14, 47), (16, 50), (14, 53), (22, 52)], 0.0, 0.9)
    rig.part("head", ban, team=True, outline=0.5)
    g = Geo().slab([(16.6, 46.8), (14, 47), (16, 50), (14, 53), (16.6, 52.6), (18.2, 50.0)], -0.6, 0.3)
    look.team_part(rig, "head", g, outline=0)


def crane_idle(f):
    t = f / 6 * 2 * math.pi
    return {"head": {"r": 2.5 * math.sin(t)}, "line": {"r": 6.0 * math.sin(t - 0.8)}}


def crane_fire(f):
    # 0 the boom swings back and up (the line trailing), 1 it swings out and the hook flies (the drag
    # effect runs from the muzzle), 2 the drum winches in hard, 3 the boom dips with the load, 4 settle
    return {"head": {"r": [12, -18, -8, -4, 0][f]}, "line": {"r": [30, -50, -20, -8, 0][f], "sz": [1.0, 1.5, 1.2, 1.05, 1.0][f]},
            "drum": {"rx": [0, 0, -120, -220, -260][f]}}


CRANE_OVERLAYS = {"fire": {
    1: [{"kind": "arc", "joint": "line", "inner": (24, 0, 36), "outer": (27, 0, 20), "color": "#E0D5BE", "taper": 0.2,
         "t0": 0.0, "t1": 0.9, "lines": 2, "from": 0}]}}


TURRETS = [
    turret_module("crossbow_nest", "Crossbow Nest", "medieval", 40, CANVAS, FEET, (0, 24), (24, 0, 28.5), crossbow_build,
                  crossbow_idle, crossbow_fire, fire_kind="recoil", idle_frames=6, overlays=CROSSBOW_OVERLAYS),
    turret_module("pitch_cauldron", "Pitch Cauldron", "medieval", 46, CANVAS, FEET, (0, 30), (16, -1, 28), cauldron_build,
                  cauldron_idle, cauldron_fire, aim=(0, 20), fire_kind="pour", idle_frames=6),
    turret_module("trebuchet", "Trebuchet", "medieval", 50, CANVAS, FEET, (0, 36), (39, -1, 20), trebuchet_build,
                  trebuchet_idle, trebuchet_fire, aim=(0, 0), fire_kind="swing", muzzle_joint="stone",
                  idle_frames=6, overlays=TREBUCHET_OVERLAYS),
    turret_module("honk_ballista", "Honk Ballista", "medieval", 46, CANVAS, FEET, (0, 21), (22, 0, 36), honk_build,
                  honk_idle, honk_fire, fire_kind="recoil", idle_frames=6, overlays=HONK_OVERLAYS),
    # W3 Medieval wave (CONTENT_PLAN 5.3)
    turret_module("springald", "Springald", "medieval", 40, CANVAS, FEET, (0, 23), (27, 0, 28.5), springald_build,
                  springald_idle, springald_fire, aim=(-20, 20), fire_kind="recoil", idle_frames=6,
                  overlays=SPRINGALD_OVERLAYS),
    turret_module("grapple_crane", "Grapple Crane", "medieval", 54, CANVAS, FEET, (0, 39), (28, 0, 20), crane_build,
                  crane_idle, crane_fire, aim=(0, 0), fire_kind="tongue", muzzle_joint="line", idle_frames=6,
                  overlays=CRANE_OVERLAYS),
]

# world wave B: the items brought to the detail standard (look_world.opt_in; the others render as before)
LW.opt_in(TURRETS[0], CN_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[1], PC_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[2], TB_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[3], HB_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[4], SP_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[5], GC_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
