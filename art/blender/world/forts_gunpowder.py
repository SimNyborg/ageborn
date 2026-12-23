"""Gunpowder forts in the cartoon style (DESIGN A16.14.4; the MVP release check flagged the realistic ones;
CONTENT_PLAN 5.4 adds the Cavalry Picket and the Fougasse).

Built with `world/fort_toon.py` (the cartoon unit look, the fort sheet contract of
`src/visuals/fortViews/atlasFortView.ts`). Heights, hit points, flag and crew points follow the realistic forts
they replace, so the game's placement and the crew on the redoubt line up unchanged.

  gabion_wall     wall   three tiers of wicker gabions filled with earth on a bank, team boards, a cream anchor
  musket_redoubt  tower  an earth-and-fascine redoubt with a timber platform, gabion parapet; a Fusilier crew
  militia_muster  camp   a striped team ridge tent, a stand of muskets, a team drum, powder kegs, a crate
  powder_keg      trap   a buried powder keg with a fuse under a scatter of straw, a team rag marker
  cavalry_picket  camp   a picket line: a tethering rail with a team saddle-cloth, a lean-to, hay and a horseshoe
                         sign; the rail gate swings open (the brute camp; its levy is the Picket Rider)
  fougasse        trap   a buried mine: a keg under a cairn of stones, the fuse snaking to a team marker (double blast)

Run: `<venv>/bin/python art/blender/world/render_forts.py --age gunpowder --out <scratch> [--only a,b] [--install]`.
"""
import math

from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import look_world as LW
from world.common import box, rock
from world.fort_toon import make, scaffold

AGE = "gunpowder"
WICKER = "#9A8668"
WICKER_DK = "#7A6852"
EARTH = "#8A7660"
EARTH_DK = "#6E5E4C"
WOOD = "#9C8266"
WOOD_DK = "#6E5A48"
WALNUT = "#5E4A3C"
IRON = "#4E5258"
IRON_LT = "#8E96A0"
ROPE = "#C2AE86"
CREAM = "#EFE6CF"
CANVAS = "#DCD2BA"
STRAW = "#CDBB92"
STONE = "#A8A49A"
STONE_DK = "#86827A"
BRASS = "#B8A570"
FIRE = "#FFE3B0"
HAY = "#C8B47E"


def _anchor(f, c, s, y, fam="body", lo=0, hi=1):
    """A cream anchor on a team surface facing -y (shank, stock, ring and arms as flat strokes)."""
    x, z = c
    g = Geo().capsule((x, y, z + 2.6 * s), (x, y, z - 2.8 * s), 0.55 * s)
    g.capsule((x - 1.9 * s, y, z + 1.6 * s), (x + 1.9 * s, y, z + 1.6 * s), 0.5 * s)
    g.lathe([(1.1 * s, -0.3), (1.5 * s, 0), (1.1 * s, 0.3)], (x, y + 0.2, z + 3.6 * s), (x, y - 0.2, z + 3.6 * s), segs=12)
    for k in range(5):
        a0 = math.radians(200 + 35 * k)
        a1 = math.radians(200 + 35 * (k + 1))
        g.capsule((x + 2.8 * s * math.cos(a0), y, z - 0.8 * s + 2.2 * s * math.sin(a0)),
                  (x + 2.8 * s * math.cos(a1), y, z - 0.8 * s + 2.2 * s * math.sin(a1)), 0.5 * s)
    f.add(g, CREAM, fam, lo, hi, outline=0.2)


def _gabion(x, y, z, r, h):
    """A wicker gabion: a basket cylinder with weave bands, earth showing on top."""
    g = Geo().lathe([(r, 0), (r + 0.4, h * 0.5), (r, h)], (x, y, z), (x, y, z + h), segs=16)
    return g


def _gabion_bands(x, y, z, r, h):
    g = Geo()
    for t in (0.18, 0.5, 0.82):
        g.lathe([(r + 0.35, -0.5), (r + 0.75, 0), (r + 0.35, 0.5)], (x, y, z + h * t), (x, y, z + h * t + 0.05), segs=16)
    return g


# ============================================================================== Gabion Wall (wall)
# World wave B (the detail standard; opted in below): every gabion woven, its upright withies a dark step on the near
# side between the bands; stones bedded in the earth on top of each; the team boards in two tones (team-dark edges) with
# a bigger cream anchor; the flag's hems.
WITHY = "#6A5A46"
GW_KINDS = {WICKER: "wood", WICKER_DK: "wood", WITHY: "wood", EARTH: "leather", EARTH_DK: "leather", ROPE: "leather",
            CREAM: "cloth", STONE: "stone", STONE_DK: "stone", "#6E5A45": "wood", "#9C8468": "wood",
            "#CDBB92": "leather", "team": "wood"}


def _gabion_withies(x, y, z, r, h, z0=1.0, z1=1.0):
    """The upright withies of a gabion's near half (the weave between the bands), from z + z0 to z + h - z1."""
    g = Geo()
    for k in range(6):
        a = math.pi * (1.1 + k * 0.16)
        rr = r + 0.3
        g.capsule((x + rr * math.cos(a), y + rr * math.sin(a), z + z0),
                  (x + (rr + 0.1) * math.cos(a), y + (rr + 0.1) * math.sin(a), z + h - z1), 0.45)
    return g


# (job 2, S1-a: the Keep's light split and new shapes at game scale, where the review saw brown on brown) the three
# tiers in tones a step apart, the top tier lit and the bottom one in the core shadow toward the base; every basket a
# darker lower band (its lower third), a lit wicker rim and a mound of pale earth in its top with a grey stone on it
# (light on dark: the pale tops read as a row of light lenses along each tier at game scale); the withies soft steps
# on the basket's lit upper part. Per tier bottom up: (basket, lower band, withies).
GW_TIER = (("#8C7A5F", "#665746", "#7A6A53"), ("#9E8A6C", "#736250", "#8A785F"), ("#B09B7B", "#7F6D57", "#9A876C"))
GW_RIM = "#CCB791"
GW_EARTH = "#D1C4A3"


def _gabion_wall(f):
    f.add(Geo().blob((0, 0, 0), (16, 42, 4.0), p=2.4), EARTH, "body", 0, 3)
    f.add(Geo().blob((0, 0, 0), (19, 45, 3.4), p=2.4), EARTH, "rubble")
    rows = [(0.0, 6, 0.0, 7.0, 17.0), (-2.0, 5, 17.0, 6.6, 15.0), (-4.0, 3, 32.0, 6.0, 13.0)]
    for ri, (x, n, z, r, h) in enumerate(rows):
        span = (n - 1) * r * 2.0
        body, low, withy = GW_TIER[ri]
        for i in range(n):
            y = -span / 2 + i * r * 2.0
            st = [4, 3, 2][ri] if i % 2 or ri == 0 else [4, 3, 1][ri]

            def make_(fallen, x=x, y=y, z=z, r=r, h=h, body=body):
                if not fallen:
                    return _gabion(x, y, z, r, h), body
                g = Geo().blob((x + 14 + (y % 7), y, 3.0), (r * 1.1, r, 3.0), p=2.4)
                return g, WICKER_DK
            f.breakable(make_, st)
            # (job 2: every standing basket takes its detail, the top tier's two that fall at stage 1 on frame 0 too:
            # they stood plain, the wall's most seen baskets)
            last = min(3, st - 1)
            zb = z + h * 0.36
            g = Geo().lathe([(r - 0.1, -0.05), (r + 0.12, 0.0), (r + 0.12 + 0.4 * 0.72, h * 0.36),
                             (r - 0.1, h * 0.36 + 0.05)], (x, y, z), (x, y, z + h * 0.36 + 0.05), segs=16)
            f.add(g, low, "body", 0, last, outline=0)                    # the lower band, a step darker
            g = Geo()
            for t in (0.36, 0.68):
                g.lathe([(r + 0.35, -0.5), (r + 0.75, 0), (r + 0.35, 0.5)], (x, y, z + h * t),
                        (x, y, z + h * t + 0.05), segs=16)
            f.add(g, WICKER_DK, "body", 0, last, outline=0.2)
            g = Geo().lathe([(r - 0.2, -0.7), (r + 0.55, -0.4), (r + 0.55, 0.4), (r - 0.2, 0.7)], (x, y, z + h - 0.7),
                            (x, y, z + h - 0.65), segs=16)
            f.add(g, GW_RIM, "body", 0, last, outline=0.2)               # the lit rim
            f.add(Geo().blob((x, y, z + h - 0.2), (r * 0.86, r * 0.86, 2.0), p=2.2), GW_EARTH, "body", 0, last,
                  outline=0.2)                                            # the pale earth mounded in the top
            f.add(_gabion_withies(x, y, z, r, h, z0=h * 0.36 + 0.6, z1=1.6), withy, "body", 0, last, outline=0)
            g = Geo()
            rock(g, (x - r * 0.25, y + r * 0.2, z + h + 1.2), (r * 0.34, r * 0.3, 1.0), seed=int(31 + y + 7 * ri),
                 jag=0.18, p=2.4, cuts=3)
            f.add(g, STONE_DK, "body", 0, last, outline=0.3)
    # team boards lashed across the front of the bottom tier, a cream anchor
    for y0, y1, st in ((-40.0, -8.0, 3), (8.0, 40.0, 3)):
        g = Geo().blob((7.6, (y0 + y1) / 2, 9.0), (1.2, (y1 - y0) / 2, 4.6), p=4.0)
        f.add(g, None, "body", 0, st - 1, team=True, outline=0.4)
        g = Geo()                                       # (two tones: team-dark top and bottom edges)
        for z in (12.6, 5.4):
            g.blob((8.45, (y0 + y1) / 2, z), (0.45, (y1 - y0) / 2 - 0.3, 0.95), p=4.0, cuts=2)
        look.team_part(f.rig, f.group("body", 0, st - 1), g, outline=0)
    _anchor(f, (8.0, 9.0), 1.6, -24.0, lo=0, hi=1)
    _anchor(f, (8.0, 9.0), 1.6, 24.0, lo=0, hi=1)
    g = Geo()
    for y in (-30.0, 0.0, 30.0):
        g.capsule((8.4, y, 3.0), (8.4, y, 15.0), 0.6)
    f.add(g, ROPE, "body", 0, 2, outline=0.2)
    for k in range(6):
        f.add(Geo().blob((10 + k * 3, -30 + k * 11, 2.2), (6.0, 5.0, 2.4), p=2.4), WICKER_DK, "rubble")
    f.add(Geo().blob((14, 4, 2.4), (8, 10, 1.4), p=2.4), None, "rubble", team=True)
    scaffold(f, -10, 10, -42, 42, 46)


GABION_WALL = make("gabion_wall", "Gabion Wall", AGE, "wall", _gabion_wall, canvas=(300, 250), feet=(150, 218),
                   height=86, hit=(3, 28), material="stone", flag=(-9.0, 0.0, 0.0, 84.0), flag_len=24.0, foot=28.0,
                   yaw=-38.0)
KW.banner_hems(GABION_WALL, (-9.0, 0.0, 0.0), 84.0, 24.0, 10.0)
LW.opt_in(GABION_WALL, {**GW_KINDS, **{c: "wood" for t in GW_TIER for c in t}, GW_RIM: "wood", GW_EARTH: "leather"},
          highlight=1.8, shade=KW.SHADE_WORLD)


# ============================================================================ Musket Redoubt (tower)
# (job 2, S1-a: the Keep's light split) the three courses bottom up from the core shadow at the foot to a lit top:
# (earth, fascines, ties), the groups about 15-20 levels apart; new shapes at game scale: pale earth caps mounded in
# the parapet's baskets under a lit rim, and the platform's front plank lit (one lit plank course over the mound)
MR_COURSE = (("#574A3C", "#76654F", "#5C4D3E"), ("#7A6955", "#9E8B6C", "#7F6D57"), ("#9C8970", "#C7B493", "#A28E74"))
# (WORLD-F, the finish wave: the courses' groups 25-30 levels apart, as the Gabion Wall's tiers, so the mound turns from
# a dark foot to a lit top at 1x; they were 15-20)
MR_EARTH = "#D1C4A3"
MR_RIM = "#CCB791"
PLANK_LT = "#CDB690"


def _musket_redoubt(f):
    # an earth mound faced with fascines (bundled sticks), three courses that break from the top
    for r, (z0, z1, st) in enumerate(((0.0, 13.0, 4), (13.0, 25.0, 3), (25.0, 36.0, 2))):
        earth, fasc, tie = MR_COURSE[r]

        def make_(fallen, z0=z0, z1=z1, r=r, earth=earth):
            if not fallen:
                w = 15.0 - r * 1.0
                g = Geo().blob((0, 0, (z0 + z1) / 2), (w, w, (z1 - z0) / 2 + 0.4), p=5.0)
                return g, earth
            g = Geo()
            for k in range(3):
                rock(g, (17 + k * 6, -6 + k * 6, 2.4), (4.6, 3.8, 2.4), seed=r * 3 + k, jag=0.2)
            return g, EARTH_DK
        f.breakable(make_, st)
        g = Geo()
        w = 15.4 - r * 1.0
        for z in (z0 + 3.0, z0 + 7.5):
            if z < z1:
                g.capsule((-w + 1, -w, z), (w - 1, -w, z), 1.3)
                g.capsule((w, -w + 1, z), (w, w - 1, z), 1.3)
        f.add(g, fasc, "body", 0, min(3, st - 1), outline=0.3)            # fascine bundles
        g = Geo()                       # (world wave B) the withy ties binding each bundle on the near face
        for z in (z0 + 3.0, z0 + 7.5):
            if z < z1:
                for x in (-w * 0.55, w * 0.1, w * 0.7):
                    g.lathe([(1.2, -0.45), (1.55, 0.0), (1.2, 0.45)], (x, -w, z), (x + 0.05, -w, z), segs=10)
        f.add(g, tie, "body", 0, min(3, st - 1), outline=0)
    # the timber platform at z 37 the crew stands on; it sinks with the broken top
    f.add(Geo().blob((1, 0, 37.0), (16, 16, 1.8), p=4.0), WOOD, "body", 0, 1)
    g = Geo()                           # (job 2) its front plank lit, a pale course across the mound's top
    box(g, (1.0, -16.0, 37.0), (14.6, 0.6, 1.3), p=5, cuts=2)
    f.add(g, PLANK_LT, "body", 0, 1, outline=0.3)
    f.add(Geo().blob((2, 0, 26.0), (15, 14, 1.8), p=4.0, rot=(0, 6, 0)), WOOD, "body", 2, 2)
    f.add(Geo().blob((3, 0, 14.0), (14, 13, 1.6), p=4.0, rot=(0, -9, 0)), WOOD_DK, "body", 3, 3)
    # a team board hung on the near face with a cream anchor, an embrasure
    g = Geo().slab([(-7, 33), (7, 33), (7, 18), (0, 15), (-7, 18)], -15.6, 1.0)
    f.add(g, None, "body", 0, 1, team=True, outline=0.5)
    g = Geo().slab([(-7, 33), (7, 33), (7, 29.8), (-7, 29.8)], -16.25, 0.3)       # (world wave B: two tones, a
    g.slab([(-7, 20.8), (0, 17.8), (7, 20.8), (7, 18), (0, 15), (-7, 18)], -16.25, 0.3)   # team-dark head and point)
    look.team_part(f.rig, f.group("body", 0, 1), g, outline=0)
    _anchor(f, (0.0, 25.0), 1.4, -16.4)
    f.add(Geo().blob((9.0, -15.2, 9.0), (2.4, 0.8, 2.2), p=2.4), "#3A3632", "body", 0, 2, outline=0)
    # a lantern on a post (the light)
    f.add(Geo().capsule((12.0, 10.0, 36.0), (12.0, 10.0, 41.0), 0.7), WALNUT, "body", 0, 1)
    f.add(Geo().blob((12.0, 10.0, 42.4), (1.8, 1.8, 2.2), p=2.6), None, "body", 0, 1, glow=FIRE, outline=0.5)
    # gabion parapet over the crew (front family), team bands on the baskets
    for st in range(4):
        h = [9.0, 7.0, 0.0, 0.0][st]
        if h <= 0:
            continue
        g = Geo()
        for y in (-10.0, 0.0, 10.0):
            g.lathe([(4.6, 0), (4.9, h * 0.5), (4.6, h)], (14.0, y, 37.4), (14.0, y, 37.4 + h), segs=14)
        f.add(g, WICKER, "front", st, st)
        g = Geo()                       # (world wave B) the earth filling showing on each basket's top
        for y in (-10.0, 0.0, 10.0):    # (job 2: pale earth mounded under a lit rim, light on the dark wicker)
            g.blob((14.0, y, 37.4 + h - 0.1), (4.3, 4.3, 1.2), p=2.2)
        f.add(g, MR_EARTH, "front", st, st, outline=0.2)
        g = Geo()
        for y in (-10.0, 0.0, 10.0):
            g.lathe([(4.3, -0.6), (5.0, -0.3), (5.0, 0.3), (4.3, 0.6)], (14.0, y, 37.4 + h - 0.6),
                    (14.0, y, 37.45 + h - 0.6), segs=14)
        f.add(g, MR_RIM, "front", st, st, outline=0.2)
        g = Geo()
        for y in (-10.0, 0.0, 10.0):
            g.lathe([(4.95, -1.1), (5.3, -0.6), (5.3, 0.6), (4.95, 1.1)], (14.0, y, 37.4 + h * 0.5),
                    (14.0, y, 37.45 + h * 0.5), segs=14)      # (world wave B: 2.2 lu tall, the shipped band 1.2)
        f.add(g, None, "front", st, st, team=True, outline=0.3)
    for k in range(6):
        g = Geo()
        rock(g, (10 + k * 4, -10 + k * 4, 2.4), (4.6, 3.8, 2.4), seed=40 + k, jag=0.2)
        f.add(g, EARTH_DK, "rubble")
    f.add(Geo().blob((16, 2, 2), (7, 8, 1.4), p=2.4), None, "rubble", team=True)
    scaffold(f, -16, 16, -16, 16, 40)


MUSKET_REDOUBT = make("musket_redoubt", "Musket Redoubt", AGE, "tower", _musket_redoubt, canvas=(240, 260),
                      feet=(118, 228), height=96, hit=(0, 22), material="wood", flag=(-11.0, 9.0, 37.6, 34.0),
                      flag_len=16.0, foot=18.0, yaw=-14.0,
                      crew=dict(visualId="unit.fusilier", at=(1.0, 0.0, 38.4), scale=0.6),
                      lights=[((12.0, 10.0, 42.4), 7, 2)])
# World wave B (the detail standard): the withy ties on the fascine bundles, the team board in two tones, the earth in
# the parapet's baskets, the flag's hems
MR_KINDS = {EARTH: "leather", EARTH_DK: "leather", WICKER: "wood", WICKER_DK: "wood", WOOD: "wood", WOOD_DK: "wood",
            WALNUT: "wood", CREAM: "cloth", "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather",
            "team": "wood", MR_EARTH: "leather", MR_RIM: "wood", PLANK_LT: "wood",
            **{c: ("leather" if i == 0 else "wood") for row in MR_COURSE for i, c in enumerate(row)}}
KW.banner_hems(MUSKET_REDOUBT, (-11.0, 9.0, 37.6), 34.0, 16.0, 10.0)
LW.opt_in(MUSKET_REDOUBT, MR_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)


# ============================================================================== Militia Muster (camp)
MM_CANVAS = ("#E6DCC4", "#9F947C")     # (WORLD-F: the shadow 70 levels under the lit canvas, was 41)
KEG_LID = "#D9CCAE"                    # (WORLD-F) the kegs' pale heads, light on the dark walnut (and the Powder Keg's)
MM_CAP = "#E7DCC1"                     # (job 2) the frame posts' turned caps
HOOP = "#ECE2C8"                       # (job 2) the drum's bold hoops


def _ridge_tent(f, lo, hi, sag=0.0, x0=-24.0, x1=14.0, y=-2.0, w=15.0, h=34.0):
    zc = (h - sag) * 0.34
    for part, col in ((0, MM_CANVAS[0]), (1, MM_CANVAS[1])):
        g = Geo().blob(((x0 + x1) / 2, y, (h - sag) * 0.48), ((x1 - x0) / 2, w * 0.5, (h - sag) * 0.5), p=2.0,
                       taper=(1.0, 0.18))
        g.clip((0, 0, 0.2), (0, 0, -1))
        g.clip((0, 0, zc), (0, 0, -1) if part == 0 else (0, 0, 1))    # (job 2: cut in two at a third of its height)
        f.add(g, col, "body", lo, hi)
    g = Geo()
    for k in range(5):   # team stripes down the roof (world wave B: 5 lu wide, were 4.4; job 2: 5.4, so the posts'
        xx = x0 + 4 + k * (x1 - x0 - 8) / 4          # new caps keep the first body frame's team share)
        g.blob((xx, y, (h - sag) * 0.5), (2.7, w * 0.52, (h - sag) * 0.5), p=2.0, taper=(1.0, 0.18))
    g.clip((0, 0, 0.2), (0, 0, -1))
    f.add(g, None, "body", lo, hi, team=True, outline=0.3)
    g = Geo()
    for k in range(9):   # a scalloped team valance along the near eave (world wave B: team-dark, a two-tone zone)
        g.blob((x0 + 2 + k * (x1 - x0 - 4) / 8, y - w * 0.5 - 0.6, 8.0), (2.2, 0.8, 2.2), p=2.0)
    look.team_part(f.rig, f.group("body", lo, hi), g, outline=0.3)   # (a team part's interior line is team)


def _militia_muster(f):
    _ridge_tent(f, 0, 1)
    _ridge_tent(f, 2, 2, sag=6.0)
    g = Geo().blob((-6, -2, 6), (20, 14, 6), p=2.2)
    f.add(g, CANVAS, "body", 3, 3)
    f.add(Geo().blob((0, -8, 7), (12, 7, 3), p=2.4), None, "body", 3, 3, team=True)
    g = Geo().capsule((-26, -2, 34.5), (16, -2, 34.5), 0.9)
    for x in (-24, 14):
        g.capsule((x, -2, 0), (x, -2, 36), 0.9)
    f.add(g, WALNUT, "body", 0, 1, outline=0.4)
    g = Geo()                           # (job 2, S1-a: new shapes at game scale) pale turned caps on the frame's posts,
    for x in (-24, 14):                 # 5.6 lu across, light on the dark walnut and the sky behind
        g.lathe([(0.0, 0.0), (1.4, 0.3), (2.8, 1.7), (2.6, 3.2), (1.5, 4.2), (0.0, 4.6)], (x, -2, 34.9), (x, -2, 39.5),
                segs=16)
    f.add(g, MM_CAP, "body", 0, 1, outline=0.4)
    # the door flap at the lane end (closed, half open, open)
    for i, w in enumerate((1.0, 0.5, 0.0)):
        if i > 0:
            f.add(Geo().blob((14.6, -2.0, 9.0), (0.6, 6.0, 9.0), p=2.0, taper=(1.0, 0.2)), "#3A322E", "door", i, i, outline=0)
        if w > 0:
            g = Geo().blob((15.2, -2.0 - 8.0 * (1 - w), 11.0), (0.8, 8.0 * w, 11.0), p=2.0, taper=(1.0, 0.25))
            f.add(g, CANVAS, "door", i, i)
    # a stand of muskets, a team drum, powder kegs, a crate
    g = Geo()
    for k in range(3):
        a = math.radians(120 * k)
        g.capsule((28 + 4 * math.cos(a), 8 + 4 * math.sin(a), 0), (28, 8, 32), 0.9)
    f.add(g, WALNUT, "body", 0, 1, outline=0.4)
    g = Geo()
    for k in range(3):
        a = math.radians(120 * k)
        g.capsule((28 + 0.4 * math.cos(a), 8 + 0.4 * math.sin(a), 30), (28 - 1.0 * math.cos(a), 8, 38), 0.4)
    f.add(g, IRON_LT, "body", 0, 1, finish="metal", outline=0.3)
    f.add(Geo().lathe([(5.0, 0), (5.2, 3.5), (5.0, 7.0)], (24, -18, 0), (24, -18, 7.0), segs=20), None, "body", 0, 2,
          team=True)
    g = Geo()                           # (job 2, S1-a: the drum's hoops bold, 1.3 lu, pale on the team shell)
    for z in (0.75, 6.25):
        g.lathe([(5.0, -0.65), (5.75, -0.4), (5.75, 0.4), (5.0, 0.65)], (24, -18, z), (24, -18, z + 0.05), segs=20)
    f.add(g, HOOP, "body", 0, 2, outline=0.3)
    f.add(Geo().lathe([(0, 0), (4.9, 0), (4.9, 0.4), (0, 0.4)], (24, -18, 7.0), (24, -18, 7.4), segs=20), "#EFE9DA",
          "body", 0, 2)
    g = Geo()                           # (world wave B) the drum's tension cords zigzag between its hoops, team-dark
    for k in range(6):                  # (cream, they covered the team drum: the frames lost team share)
        a0, a1 = math.radians(196 + 30 * k), math.radians(196 + 30 * (k + 1))
        z0, z1 = (1.2, 5.8) if k % 2 == 0 else (5.8, 1.2)
        g.capsule((24 + 5.25 * math.cos(a0), -18 + 5.25 * math.sin(a0), z0),
                  (24 + 5.25 * math.cos(a1), -18 + 5.25 * math.sin(a1), z1), 0.32)
    look.team_part(f.rig, f.group("body", 0, 2), g, outline=0)
    for k, (x, y) in enumerate(((-34, -14), (-28, -18))):
        g = Geo().lathe([(3.2, 0), (3.8, 4.5), (3.2, 9.0)], (x, y, 0), (x, y, 9.0), segs=16)
        f.add(g, WALNUT, "body", 0, 2)
        g = Geo()
        for z in (1.6, 7.4):
            g.lathe([(3.5, -0.5), (3.8, 0), (3.5, 0.5)], (x, y, z), (x, y, z + 0.05), segs=16)
        f.add(g, IRON, "body", 0, 2, finish="metal", outline=0.3)
        # (WORLD-F: a value step at the Gabion Wall's tops' size) the keg's pale head, 6.4 lu across, on the dark staves
        f.add(Geo().lathe([(0, 0), (3.2, 0), (3.2, 0.35), (0, 0.45)], (x, y, 9.0), (x, y, 9.45), segs=16), KEG_LID,
              "body", 0, 2, outline=0.3)
    f.add(Geo().blob((30, 18, 3), (4.6, 3.6, 3.0), p=5.0), WOOD, "body", 0, 3)
    for k in range(5):
        a = k * 1.3
        f.add(Geo().capsule((math.cos(a) * 14, math.sin(a) * 14, 1.2),
                            (math.cos(a) * 14 + 28 * math.cos(a + 1.4), math.sin(a) * 14 + 20 * math.sin(a + 1.4), 1.4), 1.1),
              WALNUT, "rubble")
    f.add(Geo().blob((6, -8, 3), (14, 8, 2.4), p=2.4), None, "rubble", team=True)
    f.add(Geo().blob((-6, 6, 2), (14, 10, 2.0), p=2.4), CANVAS, "rubble")
    scaffold(f, -24, 14, -10, 6, 40, levels=1)


MILITIA_MUSTER = make("militia_muster", "Militia Muster", AGE, "camp", _militia_muster, canvas=(300, 250),
                      feet=(150, 214), height=76, hit=(0, 20), material="wood", flag=(-30.0, -18.0, 0.0, 66.0),
                      flag_len=22.0, foot=30.0, yaw=-24.0, extra_meta={"flag": {"crumbleMax": 2, "z": "front"}})
# World wave B (the detail standard): the valance in team-dark (the stripes stay team), the drum's cords, the flag's hems
MM_KINDS = {CANVAS: "cloth", CREAM: "cloth", "#EFE9DA": "cloth", WALNUT: "wood", WOOD: "wood", IRON: "iron",
            IRON_LT: "iron", "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather", "team": "cloth",
            MM_CANVAS[0]: "cloth", MM_CANVAS[1]: "cloth", MM_CAP: "wood", HOOP: "wood", KEG_LID: "wood"}
KW.banner_hems(MILITIA_MUSTER, (-30.0, -18.0, 0.0), 66.0, 22.0, 10.0)
# (team-heavy, as the Shield Barricade: highlight 1.4 and a faint white rim on team, so the two overlays together stay
# under half cover and the lit team still counts as team)
LW.opt_in(MILITIA_MUSTER, MM_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})


# ================================================================================= Powder Keg (trap)
KEG_DK = "#43362D"                     # (job 2, S1-b) the powder keg dark, a pale band round it: the trap's sign
KEG_BAND = "#EFE6CE"


def _keg(f, lo, hi, x=0.0, y=0.0, z=0.0, s=1.0, fill=WALNUT, band_z=None):
    """A powder keg; `band_z` (job 2, S1-b: the Powder Keg's sign) makes it the dark keg with a pale painted band
    (3 lu) round it at that height, the iron hoops at its ends and no label, and cuts it at the ground (the
    half-buried keg showed its foot as a dark lens under the earth)."""
    band = band_z is not None
    g = Geo().lathe([(4.2 * s, 0), (5.0 * s, 5.0 * s), (4.2 * s, 10.0 * s)], (x, y, z), (x, y, z + 10.0 * s), segs=18)
    if band:
        g.clip((0, 0, -0.2), (0, 0, -1))
    f.add(g, KEG_DK if band else fill, "trap", lo, hi)
    g = Geo()
    for t in (0.15, 0.85):
        if band and z + 10 * s * t < 0.4:
            continue
        g.lathe([(4.5 * s, -0.5), (4.9 * s, 0), (4.5 * s, 0.5)], (x, y, z + 10 * s * t), (x, y, z + 10 * s * t + 0.05),
                segs=18)
    f.add(g, IRON, "trap", lo, hi, finish="metal", outline=0.3)
    g = Geo()                           # (world wave B) the staves' joints on the near half, following the bulge
    for deg in (205, 232, 308, 335):    # (clear of the cream label at the front)
        a = math.radians(deg)
        c, sn = math.cos(a), math.sin(a)
        p0 = (x + 4.32 * s * c, y + 4.32 * s * sn, max(z + 1.8 * s, 0.3) if band else z + 1.8 * s)
        p1 = (x + 5.1 * s * c, y + 5.1 * s * sn, z + 5.0 * s)
        p2 = (x + 4.32 * s * c, y + 4.32 * s * sn, z + 8.2 * s)
        g.capsule(p0, p1, 0.28).capsule(p1, p2, 0.28)
    f.rig.part(f.group("trap", lo, hi), g, "#3E3129" if not band else "#2E2620", outline=0, highlight=False)
    if band:
        zb = band_z
        r_at = lambda zz: 4.2 * s + 0.8 * s * (1.0 - abs(zz - (z + 5.0 * s)) / (5.0 * s))   # noqa: E731
        g = Geo().lathe([(r_at(zb - 1.5) - 0.1, -1.55), (r_at(zb - 1.5) + 0.5, -1.4), (r_at(zb + 1.5) + 0.5, 1.4),
                         (r_at(zb + 1.5) - 0.1, 1.55)], (x, y, zb), (x, y, zb + 0.05), segs=24)   # (over the stave joints)
        f.add(g, KEG_BAND, "trap", lo, hi, outline=0.3)
        # (WORLD-F, the finish wave: the Powder Keg's sign) the keg's head in pale wood, seen from above the dark keg:
        # a second pale shape, 8 lu across, over the band
        zt = z + 10.0 * s
        f.add(Geo().lathe([(0, 0), (4.05 * s, 0), (4.05 * s, 0.35), (0, 0.45)], (x, y, zt), (x, y, zt + 0.45), segs=18),
              KEG_LID, "trap", lo, hi, outline=0.3)
    else:
        f.add(Geo().blob((x, y - 4.6 * s, z + 5.0 * s), (2.0 * s, 0.6, 2.0 * s), p=2.4), CREAM, "trap", lo, hi,
              outline=0.2)


def _powder_keg(f):
    f.add(Geo().blob((0, 0, 0.3), (18, 12, 0.8), p=2.4), EARTH, "trap", 0, 3, outline=0)
    _keg(f, 0, 0, band_z=5.0)                                       # unarmed: the keg sits in plain view
    # armed: the keg half buried under straw, the fuse snaking off (job 2, S1-b: the dark keg with its pale band stands
    # 7.5 lu out of the straw, which lies round its foot and not over its front: dark on the pale straw, the band light
    # on the dark keg, one bold sign at game scale; the Fougasse is a pale cairn)
    # (job 4, the 1x read: the keg a third larger, 10.8 lu out of the ground, so the dark keg and its pale band read at
    # 1x on the pale sand; the straw a few low tufts at its sides and back)
    _keg(f, 1, 1, z=-2.2, s=1.3, band_z=4.6)
    g = Geo()
    for sx, sy in ((-12.0, -2.0), (-9.6, 5.0), (10.4, -1.0), (12.4, 5.6), (-2.0, 9.4), (5.4, 9.0)):
        g.blob((sx, sy, 1.4), (3.0, 2.2, 0.9), p=2.0)
    f.add(g, STRAW, "trap", 1, 1)
    # sprung: staves flung out, a scorch
    f.add(Geo().blob((0, 0, 0.5), (12, 8, 0.7), p=2.4), "#4A423A", "trap", 2, 3, outline=0)
    g = Geo()
    for k in range(6):
        a = k * math.pi / 3
        g.blob((math.cos(a) * 8.0, math.sin(a) * 6.0, 3.0 + (k % 2) * 3), (3.6, 1.0, 1.0), p=2.4, rot=(0, 30 * (k % 3), 0))
    f.add(g, WALNUT, "trap", 2, 2)
    g = Geo()
    for k in range(4):
        a = k * math.pi / 2 + 0.4
        g.blob((math.cos(a) * 10.0, math.sin(a) * 7.0, 1.0), (3.4, 1.0, 0.8), p=2.4)
    f.add(g, WALNUT, "trap", 3, 3)
    # fuse and a team rag marker (every frame)
    g = Geo().capsule((-3.0, 2.0, 1.0), (-10.0, 5.0, 0.8), 0.45).capsule((-10.0, 5.0, 0.8), (-16.0, 8.0, 0.8), 0.45)
    f.add(g, "#3A3632", "trap", 0, 1, outline=0.2)
    f.add(Geo().capsule((-17.0, 8.0, 0), (-18.0, 8.0, 16.0), 0.9), WALNUT, "trap", 0, 3)
    g = Geo().slab([(-18.0, 15.5), (-26.0, 14.0), (-24.0, 8.6), (-18.0, 9.1)], 8.0, 1.0)     # (world wave B: the
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)                                       # foot 0.4 lu deeper;
    #                                                                       job 4: 2 lu deeper again, for the larger keg)
    g = Geo().slab([(-22.4, 14.75), (-26.0, 14.0), (-24.0, 8.6), (-21.6, 8.8)], 7.4, 0.3)     # (world wave B: the
    look.team_part(f.rig, f.group("trap", 0, 3), g, outline=0)                                 # tail in team-dark)
    f.add(Geo().blob((-15.0, 10.0, 2.0), (3.6, 2.6, 2.2), p=2.2), None, "trap", 0, 3, team=True, outline=0.5)


POWDER_KEG = make("powder_keg", "Powder Keg", AGE, "trap", _powder_keg, canvas=(200, 120), feet=(100, 92), height=24,
                  hit=(0, 6), material="wood", foot=28.0, yaw=-12.0)
# World wave B (the detail standard): the keg's stave joints, the rag in two tones; the straw and the earth take the
# lifts
PK_KINDS = {EARTH: "leather", WALNUT: "wood", "#3E3129": "wood", IRON: "iron", CREAM: "cloth", STRAW: "fur",
            "team": "cloth", KEG_DK: "wood", KEG_BAND: "cloth", KEG_LID: "wood"}
LW.opt_in(POWDER_KEG, PK_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)   # (1.8 put the team overlay over the 0.5 cut)


# ============================================================================= Cavalry Picket (camp)
CP_WALL = ("#A68D6E", "#5C4C3D")       # (WORLD-F: the lower third a dark recess under the roof, was #7C6851)       # (job 2) the back wall lit above, its lower third in the core shadow
BALE = "#D8C793"                       # (job 2) the pale straw bale inside the lean-to
BALE_TIE = "#9C8758"
FASCIA = "#CDB690"                     # (job 2) the lean-to's lit front beam


def _cavalry_picket(f):
    # a lean-to of planks with a team canvas roof
    def leanto(lo, hi, sag=0.0):
        g = Geo()
        for x in (-30.0, -6.0):
            g.capsule((x, 4.0, 0), (x, 4.0, 30.0 - sag), 1.1)
            g.capsule((x, -12.0, 0), (x, -12.0, 18.0 - sag * 0.5), 1.0)
        f.add(g, WOOD_DK, "body", lo, hi, outline=0.4)
        g = Geo().blob((-18.0, -4.0, 24.0 - sag * 0.8), (15.0, 10.0, 1.2), p=4.0, rot=(-35, 0, 0))
        f.add(g, None, "body", lo, hi, team=True)
        g = Geo()                       # (world wave B) two team-dark stripes down the canvas: a two-tone zone
        for x in (-23.0, -13.0):
            g.blob((x, -4.0, 24.0 - sag * 0.8), (2.0, 9.6, 1.28), p=4.0, rot=(-35, 0, 0))
        look.team_part(f.rig, f.group("body", lo, hi), g, outline=0)
        g = Geo()
        for k in range(7):
            g.blob((-31.0 + k * 4.3, -11.8, 16.6 - sag * 0.5), (2.0, 0.8, 2.0), p=2.0)
        f.add(g, CREAM, "body", lo, hi, outline=0.3)                  # scalloped edge
        # back wall planks (job 2, S1-a: the light split, its upper part lit and its lower third a step darker, the core
        # shadow under the roof toward the ground)
        zc = 9.0 - sag * 0.3
        for part, col in ((0, CP_WALL[0]), (1, CP_WALL[1])):
            g = Geo().blob((-18.0, 4.6, 14.0), (13.0, 0.8, 14.0 - sag * 0.5), p=4.0)
            g.clip((0, 0, zc), (0, 0, -1) if part == 0 else (0, 0, 1))
            f.add(g, col, "body", lo, hi)
        g = Geo()                       # (world wave B) the planks' joints
        for x in (-26.0, -21.0, -15.0, -10.0):
            g.capsule((x, 3.75, 1.5), (x, 3.75, 25.0 - sag * 0.6), 0.32)
        f.rig.part(f.group("body", lo, hi), g, WOOD_DK, outline=0, highlight=False)
        # (job 2, S1-a: the pale accent at the lean-to) a bale of pale straw stacked inside against the back wall, light
        # on the dark wall and posts (12 lu across, 7 lu tall; inside the lean-to's outline), and the roof's front edge
        # a lit fascia board over the cream scallops
        g = Geo().blob((-19.0, -1.0, 3.6 - sag * 0.1), (6.4, 4.0, 3.6), p=4.0)
        f.add(g, BALE, "body", lo, hi, outline=0.4)
        g = Geo()
        for z in (2.0, 5.2):
            g.blob((-19.0, -1.0, z - sag * 0.1), (6.5, 4.1, 0.45), p=4.0)
        f.add(g, BALE_TIE, "body", lo, hi, outline=0)
        g = Geo()                       # (on the front posts' tops, over the scallops, which hang below it)
        box(g, (-18.0, -12.6, 19.0 - sag * 0.5), (13.0, 0.55, 0.95), p=5, cuts=2)
        f.add(g, FASCIA, "body", lo, hi, outline=0.3)
    leanto(0, 1)
    leanto(2, 2, sag=7.0)
    f.add(Geo().blob((-18, -2, 4), (16, 10, 4), p=2.2), WOOD_DK, "body", 3, 3)
    f.add(Geo().blob((-16, -6, 5), (9, 6, 2.4), p=2.4), None, "body", 3, 3, team=True)
    # the tethering rail with a team saddle-cloth thrown over it and a saddle
    g = Geo()
    for x in (2.0, 26.0):
        g.capsule((x, 0.0, 0), (x, 0.0, 20.0), 1.3)
    g.capsule((0.0, 0.0, 19.0), (28.0, 0.0, 19.0), 1.2)
    f.add(g, WALNUT, "body", 0, 2, outline=0.4)
    g = Geo().blob((14.0, 0.0, 15.0), (6.5, 2.0, 6.4), p=3.0)       # (job 2: 0.5 lu larger, for the lean-to's new beam)
    f.add(g, None, "body", 0, 1, team=True, outline=0.4)
    g = Geo().blob((14.0, -0.45, 10.0), (5.7, 1.9, 0.95), p=3.0)     # (world wave B) the cloth's team-dark hem
    look.team_part(f.rig, f.group("body", 0, 1), g, outline=0)
    g = Geo().blob((14.0, 0.0, 21.2), (5.4, 3.4, 2.4), p=2.6)
    f.add(g, "#6E5646", "body", 0, 1)
    _anchor(f, (14.0, 14.6), 0.9, -2.2)
    # hay bale and a bucket
    f.add(Geo().blob((34.0, -12.0, 4.6), (6.0, 4.6, 4.6), p=4.0), HAY, "body", 0, 3)
    g = Geo()
    for z in (2.4, 6.8):
        g.blob((34.0, -12.0, z), (6.1, 4.7, 0.5), p=4.0)
    f.add(g, "#9A8658", "body", 0, 3, outline=0.2)
    f.add(Geo().lathe([(3.0, 0), (3.4, 5.0), (3.0, 5.4)], (36.0, 8.0, 0), (36.0, 8.0, 5.4), segs=14), WOOD, "body", 0, 2)
    g = Geo().lathe([(3.15, -0.45), (3.5, 0.0), (3.15, 0.45)], (36.0, 8.0, 3.6), (36.0, 8.0, 3.65), segs=14)
    f.add(g, IRON, "body", 0, 2, finish="metal", outline=0.3)        # (world wave B) the bucket's iron hoop
    # a horseshoe sign on a post
    f.add(Geo().capsule((-36.0, -14.0, 0), (-36.0, -14.0, 26.0), 0.9), WALNUT, "body", 0, 2, outline=0.4)
    g = Geo()
    for k in range(7):
        a0 = math.radians(-30 + 40 * k)
        a1 = math.radians(-30 + 40 * (k + 1))
        if k < 6:
            g.capsule((-36.0 + 3.0 * math.cos(a0), -15.2, 26.0 + 3.0 * math.sin(a0)),
                      (-36.0 + 3.0 * math.cos(a1), -15.2, 26.0 + 3.0 * math.sin(a1)), 0.8)
    f.add(g, IRON_LT, "body", 0, 2, finish="metal", outline=0.3)
    # the door family: the rail gate across the front swings open (closed, half, open)
    for i, ang in enumerate((0.0, 45.0, 85.0)):
        a = math.radians(ang)
        hx, hy = 30.0, -16.0
        tx, ty = hx - 16.0 * math.cos(a), hy - 16.0 * math.sin(a)
        g = Geo()
        for z in (6.0, 13.0):
            g.capsule((hx, hy, z), (tx, ty, z), 0.9)
        g.capsule((tx, ty, 3.0), (tx, ty, 15.0), 0.9)
        g.capsule((hx, hy, 6.0), (tx, ty, 13.0), 0.7)
        f.add(g, WOOD, "door", i, i, outline=0.4)
    f.add(Geo().capsule((30.0, -16.0, 0), (30.0, -16.0, 17.0), 1.2), WALNUT, "body", 0, 3, outline=0.4)
    # rubble
    for k in range(5):
        a = k * 1.3
        f.add(Geo().capsule((math.cos(a) * 12, math.sin(a) * 12, 1.2),
                            (math.cos(a) * 12 + 26 * math.cos(a + 1.4), math.sin(a) * 12 + 18 * math.sin(a + 1.4), 1.4), 1.1),
              WALNUT, "rubble")
    f.add(Geo().blob((-10, -6, 3), (14, 8, 2.4), p=2.4), None, "rubble", team=True)
    scaffold(f, -32, 0, -14, 6, 34, levels=1)


CAVALRY_PICKET = make("cavalry_picket", "Cavalry Picket", AGE, "camp", _cavalry_picket, canvas=(300, 250),
                      feet=(150, 214), height=70, hit=(0, 20), material="wood", flag=(-40.0, 0.0, 0.0, 62.0),
                      flag_len=20.0, foot=30.0, yaw=-24.0, extra_meta={"flag": {"crumbleMax": 2, "z": "front"}})
# World wave B (the detail standard): team-dark stripes down the lean-to's canvas, the saddle-cloth's hem, the back
# wall's plank joints, an iron hoop on the bucket, the flag's hems
CP_KINDS = {WOOD: "wood", WOOD_DK: "wood", WALNUT: "wood", "#6E5646": "leather", CREAM: "cloth", HAY: "fur",
            "#9A8658": "fur", IRON: "iron", IRON_LT: "iron", "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather",
            "team": "cloth", CP_WALL[0]: "wood", CP_WALL[1]: "wood", BALE: "fur", BALE_TIE: "fur", FASCIA: "wood"}
KW.banner_hems(CAVALRY_PICKET, (-40.0, 0.0, 0.0), 62.0, 20.0, 10.0)
LW.opt_in(CAVALRY_PICKET, CP_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)


# ==================================================================================== Fougasse (trap)
MOUND_DK = "#5E5041"                   # (job 2, S1-b) the cairn's dark mound
CAIRN = "#8E897D"                      # (job 4) the cairn's stones a mid grey, two tones: pale stones on the pale
CAIRN_LT = "#ABA597"                   # sand read as one pale patch at 1x (job 2, S1-b had them pale)


def _fougasse(f):
    f.add(Geo().blob((0, 0, 0.3), (22, 13, 0.8), p=2.4), EARTH, "trap", 0, 3, outline=0)
    # unarmed: an open pit with the keg in it and a pile of stones beside it (job 2: the cairn's pale stones)
    f.add(Geo().blob((0, 0, 0.6), (8, 6, 0.6), p=2.4), EARTH_DK, "trap", 0, 0, outline=0)
    _keg(f, 0, 0, z=-2.0, s=0.9)
    g = Geo()
    for k in range(6):
        rock(g, (12.0 + (k % 3) * 3.4, -6.0 + (k // 3) * 4.0, 1.8 + (k // 3) * 1.4), (2.4, 2.0, 1.8), seed=k, jag=0.25)
    f.add(g, CAIRN, "trap", 0, 0)
    # armed: a low cairn of stones over an earth mound hides the mine (job 2, S1-b: the cairn the trap's one bold sign,
    # pale stones piled in two courses and a capstone, 9 lu high, on a dark mound: light on dark at game scale, where
    # the grey stones on the grey-brown mound read like the Powder Keg)
    # (job 4, the 1x read: the cairn a course taller, 11 lu, in mid-grey stones on the dark mound: a dark heap on the
    # pale sand at 1x; the lit stones on its top and front give it form)
    f.add(Geo().blob((0, 0, 1.0), (13, 9, 3.0), p=2.4), MOUND_DK, "trap", 1, 1)
    g, gl = Geo(), Geo()
    for k in range(9):
        a = k * 2 * math.pi / 9
        rock(g if k % 3 else gl, (math.cos(a) * 7.6, math.sin(a) * 5.2, 3.2), (3.1, 2.5, 2.4), seed=10 + k, jag=0.22)
    for k in range(5):
        a = k * 2 * math.pi / 5 + 0.4
        rock(gl if k % 2 else g, (math.cos(a) * 4.2, math.sin(a) * 3.0, 6.0), (2.9, 2.4, 2.1), seed=50 + k, jag=0.22)
    rock(gl, (0.4, 0.2, 8.8), (3.0, 2.5, 2.1), seed=30, jag=0.22)
    f.add(g, CAIRN, "trap", 1, 1)
    f.add(gl, CAIRN_LT, "trap", 1, 1)
    # sprung: stones flying up out of a dark burst; spent: a scorched crater ringed by stones
    f.add(Geo().blob((0, 0, 0.5), (14, 9, 0.7), p=2.4), "#4A423A", "trap", 2, 3, outline=0)
    g = Geo()
    for k in range(7):
        a = k * 2 * math.pi / 7
        rock(g, (math.cos(a) * 10.0, math.sin(a) * 7.0, 6.0 + (k % 3) * 4.0), (2.4, 2.0, 1.8), seed=40 + k, jag=0.25)
    f.add(g, CAIRN, "trap", 2, 2)                     # (job 2: the cairn's pale stones flung up)
    f.add(Geo().blob((0, 0, 4.0), (6.0, 4.0, 4.0), p=2.0), None, "trap", 2, 2, glow=FIRE, outline=0.4)
    g = Geo()
    for k in range(8):
        a = k * 2 * math.pi / 8 + 0.2
        rock(g, (math.cos(a) * 14.0, math.sin(a) * 9.0, 1.4), (2.4, 2.0, 1.4), seed=60 + k, jag=0.25)
    f.add(g, STONE_DK, "trap", 3, 3)
    # the fuse snakes to a team marker (every frame)
    # (world wave B: the marker 1 lu toward the trap, MX: the team highlight over the rag's tip widened the trap
    # frames and the HD sheet's packing jumped to 1.16 x; the rag's foot 0.4 lu deeper, its tail team-dark)
    MX = 1.0
    g = Geo().capsule((-4.0, 3.0, 1.0), (-11.0, 6.0, 0.8), 0.45).capsule((-11.0, 6.0, 0.8), (-17.0 + MX, 8.0, 0.8), 0.45)
    f.add(g, "#3A3632", "trap", 0, 1, outline=0.2)
    f.add(Geo().capsule((-19.0 + MX, 8.0, 0), (-20.0 + MX, 8.0, 16.0), 1.0), WALNUT, "trap", 0, 3)
    g = Geo().slab([(-20.0 + MX, 15.5), (-28.0 + MX, 14.0), (-26.0 + MX, 8.6), (-20.0 + MX, 9.2)], 8.0, 1.0)
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)     # (its foot 1.2 lu deeper: the marker's move cost 1.2 points;
    #                                                          job 4: 1.2 lu deeper again, for the taller cairn)
    g = Geo().slab([(-24.4 + MX, 14.75), (-28.0 + MX, 14.0), (-26.0 + MX, 8.6), (-23.6 + MX, 8.9)], 7.4, 0.3)
    look.team_part(f.rig, f.group("trap", 0, 3), g, outline=0)
    f.add(Geo().blob((-17.0 + MX, 10.0, 2.0), (3.6, 2.6, 2.2), p=2.2), None, "trap", 0, 3, team=True, outline=0.5)


FOUGASSE = make("fougasse", "Fougasse", AGE, "trap", _fougasse, canvas=(200, 120), feet=(100, 92), height=22,
                hit=(0, 6), material="stone", foot=28.0, yaw=-12.0)
# World wave B (the detail standard): the keg's stave joints, the rag in two tones; the cairn's stones and the earth
# take the lifts
FG_KINDS = {EARTH: "leather", EARTH_DK: "leather", STONE: "stone", STONE_DK: "stone", WALNUT: "wood", "#3E3129": "wood",
            IRON: "iron", CREAM: "cloth", "team": "cloth", MOUND_DK: "leather", CAIRN: "stone", CAIRN_LT: "stone"}
LW.opt_in(FOUGASSE, FG_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)   # (1.8 put the team overlay over the 0.5 cut)


FORTS = [GABION_WALL, MUSKET_REDOUBT, MILITIA_MUSTER, POWDER_KEG, CAVALRY_PICKET, FOUGASSE]
