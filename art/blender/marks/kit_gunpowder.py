"""The Gunpowder Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces a Gunpowder
troop wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's marks
page. The age honours its fighters the way a line regiment honours its officers:

  L4  a gilt gorget at the throat: the little crescent of gilt metal an officer wore at the collar, a raised rim, the
      age's cream anchor engraved on it and a dark ribbon rosette at each horn; the second form, for a troop that
      already wears a gorget (the Wall Gunner), the gilt oval plate where the crossbelts cross, with the same anchor
  L7  a white hackle: the short, bushy tuft of white feathers pinned to the side of a bonnet or a hat by a black silk
      cockade with a gold button, fanned and leaning back, never a team colour and never tall, so it never reads as
      the team plumes and pompoms the age's hats already carry; the second form, for a hat that already carries a
      feather (the Voltigeurs, the Grenadier, the Mesmerist), the age's cream anchor badge on the same black cockade
  L10 an officer's sash: a crimson silk sash knotted at the hip, its two ends hanging and finished in gold-fringed
      tassels, in three segments that a spring swings at runtime; the second form, for a troop that already wears a
      sash (the Corsair, the Voltigeurs, the Grand Marshal), a crimson aiguillette, the braided cords that loop from
      an officer's shoulder and end in two gilt points

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class), exactly as `kit_stone.py`, `kit_bronze.py` and
`kit_medieval.py`, whose helpers it shares.

Colours keep the A11 rule: the white hackle, the cream anchor and the black cockade are neutral, the crimson silk
darker than any team tone; gilt and gold are the accent (the gorget and the plate are small, the sash's fringe and the
aglets a few pixels).
"""
import math

from ageborn_art.geometry import Geo
from kit_bronze import _band, _leaf, _p
from kit_medieval import _cloth, _thick
from kit_stone import Z0, tube  # noqa: F401  (Z0: render_kit reads it from the kit)

GILT = "#D2A445"        # the gorget's and the plate's gilt face
GILT_DK = "#9C7430"     # their raised rim and shaded edge
ANCHOR = "#F1E9D6"      # the age's cream anchor, engraved on the gilt and on the badge
RIBBON = "#2C2A33"      # the gorget's ribbon rosettes and the cockade's black silk
HACKLE = "#F4F1EA"      # the hackle's white feathers
HACKLE_DK = "#C9C3B8"   # their shaded under-layer
SASH = "#7B1E2B"        # the officer's crimson silk (darker than every team tone)
SASH_DK = "#56141F"     # its shaded fold
GOLD = "#D8AE4A"        # the button, the fringe and the aglets (the accent)

MATERIAL_KINDS = {GILT: "gold", GILT_DK: "gold", ANCHOR: "ceramic", RIBBON: "cloth", HACKLE: "cloth",
                  HACKLE_DK: "cloth", SASH: "cloth", SASH_DK: "cloth", GOLD: "gold"}


def _anchor(g, cx, cz, h, y, r=None):
    """The age's anchor, h lu tall, centred on (cx, cz), facing the camera: a ring, a stock across the shank's top, the
    shank and two curved arms with flukes."""
    r = r or 0.13 * h
    top, bot = cz + 0.42 * h, cz - 0.42 * h
    g.sphere(_p(cx, top + 0.12 * h, y), 0.13 * h, cuts=2)                                   # the ring
    g.capsule(_p(cx - 0.3 * h, top - 0.06 * h, y), _p(cx + 0.3 * h, top - 0.06 * h, y), r)  # the stock
    g.capsule(_p(cx, top, y), _p(cx, bot, y), r)                                            # the shank
    arc = [_p(cx + 0.36 * h * math.cos(math.radians(a)), bot + 0.2 * h + 0.36 * h * math.sin(math.radians(a)), y)
           for a in range(200, 341, 20)]
    tube(g, arc, [r] * len(arc), segs=8)
    for s in (-1, 1):                                                                       # the flukes
        x = cx + s * 0.36 * h * math.cos(math.radians(20))
        g.blob(_p(x, bot + 0.2 * h + 0.1 * h, y), (0.11 * h, 0.08 * h, 0.15 * h), p=2.0,
               rot=(0.0, s * 35.0, 0.0))


# -- L4: the gilt gorget -------------------------------------------------------------------------------------------
def gorget(rig, k):
    """A gilt gorget at the throat, about 7 lu across its horns at k = 1: a crescent plate seen face on, its points up,
    a darker raised rim, the cream anchor engraved in its middle and a dark ribbon rosette at each horn."""
    w, h = 3.4 * k, 2.6 * k
    pts = [_p(w * math.cos(math.radians(a)), 0.6 * k + h * math.sin(math.radians(a)) * 0.95, 0.0)
           for a in range(195, 346, 15)]
    g = Geo()                                       # the rim, a thick crescent behind the face
    tube(g, pts, [1.55 * k] * len(pts), segs=10)
    for v in g.bm.verts:
        v.co.y = v.co.y * 0.35
    rig.part("root", g, GILT_DK, finish="metal", outline=0)
    g = Geo()                                       # the gilt face
    tube(g, [(x, y - 0.35 * k, z + 0.1 * k) for (x, y, z) in pts], [1.15 * k] * len(pts), segs=10)
    for v in g.bm.verts:
        v.co.y = -0.35 * k + (v.co.y + 0.35 * k) * 0.35
    rig.part("root", g, GILT, finish="metal", outline=0)
    g = Geo()                                       # the engraved anchor
    _anchor(g, 0.0, -1.55 * k, 1.9 * k, -0.85 * k, r=0.2 * k)
    rig.part("root", g, ANCHOR, outline=0, highlight=False)
    g = Geo()                                       # the ribbon rosettes at the horns
    for s in (-1, 1):
        g.blob(_p(s * 3.55 * k, 1.0 * k, -0.4 * k), (0.95 * k, 0.45 * k, 0.95 * k), p=2.2)
    rig.part("root", g, RIBBON, outline=0.5)


def belt_plate(rig, k):
    """The second form: the gilt oval plate where an officer's crossbelts cross, about 7 lu tall at k = 1, a darker
    raised rim and the cream anchor on its face."""
    g = Geo()
    g.blob(_p(0.0, 0.0, 0.0), (2.7 * k, 0.5 * k, 3.4 * k), p=2.3)
    rig.part("root", g, GILT_DK, finish="metal", outline=0)
    g = Geo()
    g.blob(_p(0.0, 0.0, -0.4 * k), (2.15 * k, 0.4 * k, 2.85 * k), p=2.3)
    rig.part("root", g, GILT, finish="metal", outline=0)
    g = Geo()
    _anchor(g, 0.0, -0.1 * k, 3.6 * k, -0.85 * k, r=0.3 * k)
    rig.part("root", g, ANCHOR, outline=0, highlight=False)


# -- L7: the white hackle ------------------------------------------------------------------------------------------
def _cockade(rig, k, r=1.9):
    """The black silk cockade, a pleated rosette facing the camera, and its gold button."""
    g = Geo()
    for i in range(10):
        a = math.radians(i * 36.0)
        g.blob(_p(r * 0.55 * k * math.cos(a), r * 0.55 * k * math.sin(a), -0.1 * k),
               (0.62 * r * k, 0.35 * k, 0.34 * r * k), p=2.0, rot=(0.0, -i * 36.0, 0.0))
    g.blob(_p(0.0, 0.0, 0.0), (0.85 * r * k, 0.45 * k, 0.85 * r * k), p=2.0)
    rig.part("root", g, RIBBON, outline=0)
    g = Geo().sphere(_p(0.0, 0.0, -0.75 * k), 0.55 * k, cuts=2)
    rig.part("root", g, GOLD, finish="metal", outline=0.4)


def hackle(rig, k):
    """A white hackle, about 12 lu tall at k = 1: a bunch of short white feathers rising from a black cockade, leaning
    back (toward -x), each feather a separate narrow vane that curls over at its tip, a grey layer behind them so the
    bunch has volume and its feathers part. Short, splayed and white, so it never reads as the tall team plumes of the
    age."""
    lean = 22.0
    back = [(-40, 8.4, 2.3), (-20, 9.2, 2.4), (0, 10.9, 2.4), (20, 9.0, 2.3), (40, 7.9, 2.1)]   # unequal: ragged
    front = [(-30, 9.4, 2.2), (-10, 10.0, 2.3), (10, 10.7, 2.3), (30, 8.0, 2.1)]
    for col, fan, y in ((HACKLE_DK, back, 0.5), (HACKLE, front, -0.4)):
        g = Geo()
        for (a, ln, w) in fan:
            ang = 90.0 + a + lean                    # degrees from +x; > 90 leans back
            ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
            _leaf(g, ca * ln * 0.45 * k, 1.0 * k + sa * ln * 0.45 * k, ang, ln * 0.9 * k, w * k, y=y * k,
                  depth=0.4 * k)
            # the tip curls over toward the back, so the top is a row of feather ends, not a point
            cur = ang + 38.0
            tx, tz = ca * ln * 0.86 * k, 1.0 * k + sa * ln * 0.86 * k
            _leaf(g, tx + math.cos(math.radians(cur)) * 0.9 * k, tz + math.sin(math.radians(cur)) * 0.9 * k, cur,
                  2.6 * k, w * 0.9 * k, y=y * k, depth=0.4 * k)
            # ragged vane tips: two loose barbs of unequal length split off each feather's end, so the bunch's top
            # edge is frayed feather, never the even scalloped rim of a shell
            for da, bl, bw in ((-34.0, 1.9, 0.42), (26.0, 1.3, 0.36)):
                ba = ang + da
                bx = ca * ln * (0.8 + 0.04 * (a % 20 == 0)) * k
                bz = 1.0 * k + sa * ln * (0.8 + 0.04 * (a % 20 == 0)) * k
                _leaf(g, bx + math.cos(math.radians(ba)) * bl * 0.5 * k, bz + math.sin(math.radians(ba)) * bl * 0.5 * k,
                      ba, bl * k, w * bw * k, y=y * k, depth=0.3 * k)
        rig.part("root", g, col, outline=0)
    _cockade(rig, k)


def anchor(rig, k):
    """The second form: the age's cream anchor badge, about 11 lu tall at k = 1, rising from the same black cockade,
    for a hat that already carries a feather."""
    g = Geo()
    _anchor(g, 0.0, 6.0 * k, 9.0 * k, 0.15 * k, r=1.05 * k)
    rig.part("root", g, RIBBON, outline=0)          # a dark edge so the cream reads on a light hat
    g = Geo()
    _anchor(g, 0.0, 6.0 * k, 9.0 * k, -0.45 * k, r=0.75 * k)
    rig.part("root", g, ANCHOR, outline=0)
    _cockade(rig, k, r=1.6)


# -- L10: the officer's sash, in three segments ----------------------------------------------------------------------
# As Stone's tassel: each segment hangs from its own top; lengths in lu at k = 1: 3.0 + 6.0 + 7.0 = 16.
TASSEL_LEN = (3.0, 6.0, 7.0)
SASH_W = 2.2


def sash0(rig, k):
    """The knot at the hip: a crimson knot with two short loops, 3 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    for s in (-1, 1):
        _band(g, s * 0.3 * k, -0.3 * k, s * 0.9 * k, -L - 0.4 * k, SASH_W * k, y=-0.2 - 0.2 * (s > 0))
    rig.part("root", g, SASH_DK, outline=0)
    g = Geo()
    for s in (-1, 1):
        g.blob(_p(s * 1.7 * k, 0.5 * k, -0.4 * k), (1.5 * k, 0.5 * k, 0.95 * k), p=2.2, rot=(0.0, s * 25.0, 0.0))
    g.blob(_p(0.0, 0.0, -0.6 * k), (1.2 * k, 0.6 * k, 1.15 * k), p=2.3)
    rig.part("root", g, SASH, outline=0.5)


def sash1(rig, k):
    """The two ends hanging, a little splayed, the far one shaded, 6 lu."""
    L = TASSEL_LEN[1] * k
    for s, col in ((-1, SASH_DK), (1, SASH)):
        g = Geo()
        _band(g, s * 0.9 * k, 0.4 * k, s * 1.3 * k, -L - 0.4 * k, SASH_W * k, y=-0.2 - 0.3 * (s > 0), twist=0.5)
        rig.part("root", g, col, outline=0)


def sash2(rig, k):
    """The ends finished: each narrows into a crimson tassel head and a gold fringe, 7 lu."""
    L = TASSEL_LEN[2] * k
    for s, col in ((-1, SASH_DK), (1, SASH)):
        g = Geo()
        _band(g, s * 1.3 * k, 0.4 * k, s * 1.5 * k, -L * 0.45, SASH_W * k, y=-0.2 - 0.3 * (s > 0))
        g.blob(_p(s * 1.5 * k, -L * 0.52, -0.3 - 0.3 * (s > 0)), (1.0 * k, 0.6 * k, 0.9 * k), p=2.2)
        rig.part("root", g, col, outline=0)
        g = Geo()                                   # the fringe: short gold strands under the head
        for f in (-0.7, -0.25, 0.25, 0.7):
            x = s * 1.5 * k + f * k
            g.capsule(_p(x, -L * 0.58, -0.4 - 0.3 * (s > 0)), _p(x + f * 0.3 * k, -L, -0.4 - 0.3 * (s > 0)),
                      0.28 * k, 0.22 * k, segs=6, rings=2)
        rig.part("root", g, GOLD, finish="metal", outline=0)


def aiguillette0(rig, k):
    """The second form's top: the cords' knot at the shoulder, a crimson braided knot, 3 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    for s in (-1, 1):
        g.capsule(_p(s * 0.5 * k, 0.0, -0.2 * k), _p(s * 1.0 * k, -L - 0.4 * k, -0.2 * k), 0.6 * k, segs=8, rings=2)
    rig.part("root", g, SASH, outline=0)
    g = Geo()
    g.blob(_p(0.0, 0.0, -0.6 * k), (1.4 * k, 0.6 * k, 1.1 * k), p=2.3)
    rig.part("root", g, SASH_DK, outline=0.5)


def aiguillette1(rig, k):
    """The middle: two braided cords looping down, the near one bowed out, 6 lu."""
    L = TASSEL_LEN[1] * k
    for s, col, bow in ((-1, SASH_DK, 0.8), (1, SASH, 1.6)):
        g = Geo()
        pts = [_p(s * (1.0 + bow * math.sin(math.pi * t)) * k, 0.3 * k - (L + 0.7 * k) * t, -0.2 * k - 0.3 * (s > 0))
               for t in (0.0, 0.25, 0.5, 0.75, 1.0)]
        tube(g, pts, [0.6 * k] * len(pts), segs=8)
        rig.part("root", g, col, outline=0)


def aiguillette2(rig, k):
    """The ends: each cord finishes in a gilt point (an aglet), 7 lu."""
    L = TASSEL_LEN[2] * k
    for s, col in ((-1, SASH_DK), (1, SASH)):
        y = -0.2 * k - 0.3 * (s > 0)
        g = Geo()
        g.capsule(_p(s * 1.0 * k, 0.3 * k, y), _p(s * 1.2 * k, -L * 0.45, y), 0.6 * k, segs=8, rings=2)
        rig.part("root", g, col, outline=0)
        g = Geo()
        g.capsule(_p(s * 1.2 * k, -L * 0.42, y - 0.2), _p(s * 1.3 * k, -L, y - 0.2), 0.75 * k, 0.3 * k, segs=8,
                  rings=2)
        rig.part("root", g, GOLD, finish="metal", outline=0)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "gorget": (4, gorget, 8.0, (1.0, 1.6), "thin"),
    "belt_plate": (4, belt_plate, 7.0, (1.0, 1.6), "thin"),
    "hackle": (7, hackle, 12.0, (1.0, 1.4, 2.0), "thin"),
    "anchor": (7, anchor, 12.0, (1.0, 1.4, 2.0), "thin"),
    "sash": (10, (sash0, sash1, sash2), 16.0, (1.0, 1.5, 2.1), "thin"),
    "aiguillette": (10, (aiguillette0, aiguillette1, aiguillette2), 16.0, (1.0, 1.5, 2.1), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on
BITS = {"gorget": GILT, "belt_plate": GILT, "hackle": HACKLE, "anchor": ANCHOR, "sash": SASH, "aiguillette": SASH}
