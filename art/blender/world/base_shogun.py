"""Samurai Age base: the Tenshu (docs/design-history/item15-samurai-age.md 6.9). BLOCKOUT for the art pilot (6.11).

ART PILOT: not in the manifest, render_world or any sheet; rendered only by tools/samurai_pilot_sheet.py to check
the shapes, the proportions and the four mounts at game scale. No crumble stages, flags waving or treasury yet
(the blockout's crumble() returns the whole keep at every stage).

Look (6.9 and the cultural review): a three-tier keep on a curved plinth of rough natural stone (the battered sides
sweep in towards the top), white plaster over black weatherboards, grey tile roofs with flared eaves, each tier a
hipped roof with a front gable, two small pale-gold roof fish on the top ridge, tall narrow team banners (nobori)
along the plinth's parapet and two tall banners at the plinth's edges, flying clear of the roofs (the team zone, 6.2
and 6.6: no curtain; the age's one curtain camp is the Curtain Camp skin, ledger 6.10). A small corner turret by the
gate carries the low mounts; a gallery on the top tier carries the highest. Our own shapes throughout: no copy of any
real castle's elevation.

Mounts (common.BASE_MOUNTS, 2D lu from the gate): (-6, 46) a stone step at the turret's foot, (-50, 112) a timber
gallery on the first tier, (-8, 178) the corner turret's roof deck, (-56, 246) a gallery on the top tier.
"""
import math
import random

from ageborn_art import kit_samurai as S
from ageborn_art import look
from ageborn_art.geometry import Geo

from world.common import BASE_YAW, base_module, box, platform

PLASTER = "#ECE7DB"
PLASTER_DK = "#D3CCBD"
BOARD = "#2E2B2A"
BOARD_HI = "#46413E"
TILE = "#727780"
TILE_DK = "#585D65"
TILE_HI = "#8D939B"
STONES = ("#9C968A", "#8C867B", "#A8A296", "#7F7A70")
STONE_DK = "#6E6A62"
WOOD = "#6E5644"
WOOD_DK = "#54412F"
GOLD = "#D2BC7E"
WINDOW = "#2A2624"
POLE = "#6B5440"

PX, PD = -98.0, 44.0         # the plinth's centre x and its half depth at the top
PH = 70.0                    # the plinth's height
TIERS = [  # (centre x, half width, half depth, wall bottom z, wall top z, roof height, eave overhang)
    (-98.0, 56.0, 34.0, PH, 138.0, 22.0, 17.0),
    (-98.0, 41.0, 26.0, 160.0, 204.0, 20.0, 15.0),
    (-98.0, 28.0, 20.0, 224.0, 260.0, 28.0, 13.0),
]
TURRET = (-20.0, 15.0, 15.0, 46.0, 160.0)   # corner turret: centre x, half width, half depth, bottom z, wall top z
DEPTHS = [-30.0, -40.0, -22.0, -26.0]


def _plinth(rig):
    """The curved, battered plinth: layers whose half width sweeps in on a concave curve, faced with rough stones."""
    rnd = random.Random(7)
    n = 9
    g = Geo()
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        def hw(t):
            return 64.0 + 20.0 * (1.0 - t) ** 2
        def hd(t):
            return PD + 12.0 * (1.0 - t) ** 2
        tm = (t0 + t1) / 2
        box(g, (PX, 8.0, PH * tm), (hw(tm), hd(tm), PH / n / 2 + 0.6), p=8, cuts=2)
    rig.part("body", g, STONE_DK)
    # the stones of the near face and the gate-side flank: irregular rounded blocks, staggered courses
    layers = {s: Geo() for s in STONES}
    z = 2.0
    row = 0
    while z < PH - 2:
        h = rnd.uniform(6.0, 8.5)
        t = (z + h / 2) / PH
        hw = 64.0 + 20.0 * (1.0 - t) ** 2
        hd = PD + 12.0 * (1.0 - t) ** 2
        x = PX - hw + (row % 2) * 4.0
        while x < PX + hw - 3:
            w = rnd.uniform(7.0, 13.0)
            w = min(w, PX + hw - x)
            c = STONES[rnd.randrange(len(STONES))]
            layers[c].blob((x + w / 2, 8.0 - hd - 0.8, z + h / 2), (w / 2 - 0.5, 1.6, h / 2 - 0.5), p=2.6, cuts=2)
            x += w
        # the gate-side flank (seen at the base's yaw)
        y = 8.0 - hd + 4.0
        while y < 8.0 + hd - 3:
            w = rnd.uniform(8.0, 13.0)
            c = STONES[rnd.randrange(len(STONES))]
            layers[c].blob((PX + hw + 0.8, y + w / 2, z + h / 2), (1.6, w / 2 - 0.5, h / 2 - 0.5), p=2.6, cuts=2)
            y += w
        z += h
        row += 1
    for c, g in layers.items():
        rig.part("body", g, c, outline=0.4)
    # the parapet: a low plaster wall with a tiled cap along the plinth's top
    g = Geo()
    box(g, (PX, 8.0 - PD + 1.0, PH + 4.0), (64.0, 1.6, 4.0), p=6, cuts=2)
    rig.part("body", g, PLASTER)
    g = Geo()
    box(g, (PX, 8.0 - PD + 0.4, PH + 9.0), (65.0, 3.2, 1.4), p=6, cuts=2)
    rig.part("body", g, TILE_DK)


def _walls(rig, cx, hw, hd, z0, z1, windows=3, boards=0.45):
    """A tier's walls: black weatherboards below, white plaster above, small barred windows."""
    zb = z0 + (z1 - z0) * boards
    g = Geo()
    box(g, (cx, 8.0, (z0 + zb) / 2), (hw, hd, (zb - z0) / 2), p=10, cuts=2)
    rig.part("body", g, BOARD)
    g = Geo()
    for k in range(1, 4):
        zz = z0 + (zb - z0) * k / 4
        g.capsule((cx - hw + 1, 8.0 - hd - 0.4, zz), (cx + hw - 1, 8.0 - hd - 0.4, zz), 0.35)
        g.capsule((cx + hw + 0.4, 8.0 - hd + 1, zz), (cx + hw + 0.4, 8.0 + hd - 1, zz), 0.35)
    rig.part("body", g, BOARD_HI, outline=0, highlight=False)
    g = Geo()
    box(g, (cx, 8.0, (zb + z1) / 2), (hw - 0.6, hd - 0.6, (z1 - zb) / 2), p=10, cuts=2)
    rig.part("body", g, PLASTER)
    g = Geo()
    box(g, (cx, 8.0 - hd - 0.2, zb + 0.8), (hw + 0.4, 0.8, 0.9), p=6, cuts=2)    # the band between the two
    rig.part("body", g, PLASTER_DK, outline=0)
    g, bars = Geo(), Geo()
    wz = (zb + z1) / 2
    ww, wh = min(6.0, hw / (windows + 1) * 0.7), min(7.0, (z1 - zb) * 0.42)
    for i in range(windows):
        wx = cx - hw + 2 * hw * (i + 1) / (windows + 1)
        box(g, (wx, 8.0 - hd - 0.5, wz), (ww / 2, 0.8, wh / 2), p=6, cuts=2)
        for b in (-1, 0, 1):
            bars.capsule((wx + b * ww / 4, 8.0 - hd - 1.3, wz - wh / 2 + 0.6), (wx + b * ww / 4, 8.0 - hd - 1.3,
                                                                                wz + wh / 2 - 0.6), 0.35)
    rig.part("body", g, WINDOW, outline=0.4)
    rig.part("body", bars, WOOD, outline=0, highlight=False)


def _roof(rig, cx, hw, hd, z, h, over, gable=True, fish=False):
    """A tiled hipped roof with flared eaves (a concave profile), a front gable and a ridge."""
    rx, ry = hw + over, hd + over
    r = math.hypot(rx, ry)
    sq = (rx / r, ry / r)
    prof = [(r * 1.0, -0.6), (r * 1.04, 2.2), (r * 0.84, h * 0.2), (r * 0.6, h * 0.48), (r * 0.42, h * 0.78),
            (r * 0.30, h)]
    g = Geo().lathe(prof, (cx, 8.0, z), segs=4, rot=(0, 0, 45), squash=sq)
    rig.part("body", g, TILE)
    g = Geo().lathe([(r * 1.03, -0.4), (r * 1.03, 1.6)], (cx, 8.0, z), segs=4, rot=(0, 0, 45), squash=sq)
    rig.part("body", g, TILE_DK, outline=0.5)       # the eave's edge: a dark tile line
    top = z + h
    ridge_w = r * 0.30 * sq[0] * math.sqrt(2) * 0.95
    g = Geo().capsule((cx - ridge_w, 8.0, top + 0.6), (cx + ridge_w, 8.0, top + 0.6), 1.8)
    rig.part("body", g, TILE_DK)
    # tile rows: thin lighter lines down the near slope
    g = Geo()
    for k in range(-4, 5):
        x0 = cx + k * rx / 5.0
        g.capsule((x0, 8.0 - ry - 0.6, z + 1.2), (cx + k * ridge_w / 5.0, 8.0 - r * 0.30 * sq[1] * 1.3, top - 0.5), 0.3)
    rig.part("body", g, TILE_HI, outline=0, highlight=False)
    if gable:   # a front gable: a plaster triangle with a dark board edge, under its own small roof
        gw, gh = hw * 0.55, h * 0.95
        gz = z + h * 0.15
        gy = 8.0 - ry * 0.62
        g = Geo().slab([(cx - gw, gz), (cx + gw, gz), (cx, gz + gh)], gy, 1.4)
        rig.part("body", g, PLASTER)
        g = Geo()
        for s in (-1, 1):
            g.capsule((cx + s * (gw + 2.4), gy - 1.2, gz - 1.0), (cx, gy - 1.2, gz + gh + 1.4), 1.3)
        rig.part("body", g, TILE_DK)
        g = Geo().blob((cx, gy - 1.0, gz + gh * 0.45), (1.6, 0.6, 1.6), p=2.2)
        rig.part("body", g, GOLD, finish="metal", outline=0.3)
    if fish:    # two small pale-gold roof fish at the ridge's ends: a heavy head down on the ridge, a short thick body
        # and a broad forked tail fin opening like a "Y". Squat and blunt, so the pair reads as two ornaments on the
        # ridge and never as a pair of horns (review round 1, item 3: the tall thin fish echoed the helmet's horns)
        g = Geo()
        for s in (-1, 1):
            x = cx + s * (ridge_w + 0.6)
            g.blob((x - s * 0.8, 8.0, top + 2.6), (3.6, 2.4, 2.4), p=2.2)                     # the head on the ridge
            g.capsule((x + s * 0.6, 8.0, top + 3.4), (x + s * 1.0, 8.0, top + 6.0), 2.4, 1.8)  # the body, short
            for poly in ([(x + s * 1.0, top + 5.6), (x + s * 4.4, top + 8.8), (x + s * 2.6, top + 9.2)],
                         [(x + s * 1.0, top + 5.6), (x - s * 0.8, top + 9.4), (x - s * 2.4, top + 8.6)]):
                a, b, c = poly
                if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0:
                    poly = [a, c, b]
                g.slab(poly, 8.0, 1.6)                                                         # the tail fin
        rig.part("body", g, GOLD, finish="metal", outline=0.5)


def _turret(rig):
    cx, hw, hd, z0, z1 = TURRET
    g = Geo()   # a stone base under the turret, rough stones in two tones
    box(g, (cx, 8.0 - 14.0, z0 / 2), (hw + 6, hd + 6, z0 / 2), p=6, taper=(0.86, 0.86))
    rig.part("body", g, STONE_DK)
    rnd = random.Random(3)
    lay = {s: Geo() for s in STONES[:3]}
    for i in range(5):
        z = 4.0 + i * 8.4
        for j in range(3):
            w = rnd.uniform(8, 11)
            x = cx - hw - 3 + j * (2 * hw + 6) / 3 + (i % 2) * 2
            lay[STONES[rnd.randrange(3)]].blob((x + w / 2, 8.0 - 14.0 - hd - 6.4 + i * 0.9, z),
                                               (w / 2 - 0.5, 1.4, 3.6), p=2.6, cuts=2)
    for c, gg in lay.items():
        rig.part("body", gg, c, outline=0.4)
    ty = -6.0
    g = Geo()
    box(g, (cx, ty, (z0 + 80) / 2 + 20), (hw, hd, (80 - z0) / 2 + 20), p=10)
    rig.part("body", g, BOARD)
    g = Geo()
    box(g, (cx, ty, (120 + z1) / 2), (hw - 0.5, hd - 0.5, (z1 - 120) / 2), p=10)
    rig.part("body", g, PLASTER)
    g = Geo()
    box(g, (cx, ty - hd - 0.5, 140), (3.0, 0.8, 4.0), p=6, cuts=2)
    rig.part("body", g, WINDOW, outline=0.4)
    # its small hipped roof under the roof deck (the mount)
    r = math.hypot(hw + 7, hd + 7)
    g = Geo().lathe([(r, 0.0), (r * 1.02, 1.2), (r * 0.8, 6.0), (r * 0.66, 10.0)], (cx, ty, z1), segs=4,
                    rot=(0, 0, 45))
    rig.part("body", g, TILE)


def _nobori(rig, xs):
    """Tall narrow team banners on L-shaped poles along the parapet, kept under the first eave, with the side's mark
    on each (the team zone)."""
    for x in xs:
        _banner(rig, x, 8.0 - PD - 1.5, PH + 4.0, PH + 64.0, 9.4, 42.0, side=-1.0, crest_r=3.0)


def _banner(rig, x, y, z0, z1, w, h, side=1.0, crest_r=4.2):
    """A tall nobori: a pole from z0 to z1 with a top bar reaching `side` (+1 right, -1 left), and a flat team flag
    hung from the bar along the pole (a team-dark sleeve on the pole, a team-dark hem), the side's mark near its
    top in plaster white."""
    g = Geo().capsule((x, y, z0), (x, y, z1 + 1.2), 1.1, 0.9)
    g.capsule((x - side * 0.6, y, z1), (x + side * (w + 0.8), y, z1), 0.9)
    rig.part("body", g, POLE, outline=0.5)
    xa, xb = (x + side * 0.9, x + side * w)
    xa, xb = min(xa, xb), max(xa, xb)
    za, zb = z1 - h, z1 - 0.8
    g = Geo().slab([(xa, za), (xb, za), (xb, zb), (xa, zb)], y - 0.8, 0.9)
    rig.part("body", g, team=True, outline=0.6)
    sx0, sx1 = (x - 1.6, x + 1.6)
    g = Geo().slab([(sx0, za - 0.2), (sx1, za - 0.2), (sx1, zb + 0.2), (sx0, zb + 0.2)], y - 0.8, 1.4)
    look.team_part(rig, "body", g, outline=0)                       # the sleeve on the pole
    g = Geo().slab([(xa, za - 0.3), (xb, za - 0.3), (xb, za + 2.2), (xa, za + 2.2)], y - 0.8, 1.2)
    look.team_part(rig, "body", g, outline=0)                       # the hem
    g = S.crest_geo(((xa + xb) / 2 + side * 0.4, y - 1.4, zb - crest_r - 3.0), crest_r, S.crest_kind(rig), depth=0.4)
    rig.part("body", g, S.PLASTER, outline=0, highlight=False)


def build(rig, M):
    _plinth(rig)
    for i, (cx, hw, hd, z0, z1, rh, over) in enumerate(TIERS):
        _walls(rig, cx, hw, hd, z0, z1, windows=(4, 3, 2)[i])
        _roof(rig, cx, hw, hd, z1, rh, over, gable=True, fish=(i == 2))
    _turret(rig)
    _nobori(rig, (-138.0, -116.0, -74.0, -52.0))
    # the two tall banners at the plinth's edges, standing on its top in front of the eaves' corners and flying in the
    # sky beside the upper tiers, clear of the mounts
    _banner(rig, -165.0, -50.0, PH + 2.0, 232.0, 17.0, 64.0, side=1.0)
    _banner(rig, -36.0, -50.0, PH + 2.0, 232.0, 15.0, 60.0, side=-1.0)
    # the four mounts: real platforms (a stone step, two timber galleries, the turret's roof deck)
    platform(rig, "body", M[0], STONES[2], STONE_DK, style="stone", r=(16.0, 13.0))
    platform(rig, "body", M[1], WOOD, WOOD_DK, style="wood", r=(17.0, 12.0))
    platform(rig, "body", M[2], WOOD, WOOD_DK, style="wood", r=(14.0, 11.0))
    platform(rig, "body", M[3], WOOD, WOOD_DK, style="wood", r=(15.0, 11.0))
    g = Geo()   # rails on the galleries
    for m, w in ((M[1], 15.0), (M[3], 13.0)):
        x, y, z = m
        g.capsule((x - w, y - 11.0, z + 7.0), (x + w, y - 11.0, z + 7.0), 0.8)
        for dx in (-w, 0.0, w):
            g.capsule((x + dx, y - 11.0, z), (x + dx, y - 11.0, z + 7.0), 0.7)
    rig.part("body", g, WOOD_DK, outline=0.4)


def crumble(stage):
    return {}


MODULE = base_module(
    "shogun", "Tenshu", height=318, width=184, canvas=(470, 820), feet=(355, 770),
    build=build, crumble=crumble, mount_depth=DEPTHS, flags=[], treasury_levels=3,
    horn=(-100, 340), yaw=BASE_YAW,
)
