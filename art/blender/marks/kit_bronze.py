"""The Bronze Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces a Bronze troop
wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's marks page.
Hellas honours its fighters the way the Games honour a victor:

  L4  an olive wreath, the Games' crown (the kotinos): two olive branches bent into a ring, open at the top, their
      stems crossed at the bottom; each leaf a silver-green core on a darker olive edge, with the kit's thin ink line
      round the whole token so it reads on bronze, skin and team cloth at DPR 2 (the lesson of Stone's round 1); a
      beast's flank wears it as a long garland swag; the second form, for a troop that already wears a wreath (the
      Aulos Piper's laurel), a single olive sprig with two dark olives
  L7  a victor's palm frond, standing: a straw midrib with paired green leaflets swept up and out, bound at the root
      with a gold band (it stands clear of the helmet crests, which are team horsehair, never green); the second form,
      for a machine, the same frond cast in bronze as a finial (the Scorpion's torsion housing, design 3.4)
  L10 the victor's ribbons (the taeniae tied on winners): a gold clasp and two sea-purple wool ribbons that hang
      and fork into swallowtails, each tail with a thin gold thread near its end (the age's small gold accent), in three
      segments that a spring swings at runtime

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class), exactly as `kit_stone.py`, whose helpers it shares.

Colours keep the A11 rule: olive, straw and bronze are low in saturation, the palm a natural green and the ribbons
a deep dyed purple (both darker than any team colour); gold is the one accent (the clasp, the palm's band and two
threads, a few pixels).
"""
import math

from mathutils import Matrix, Vector

from ageborn_art.geometry import Geo
from kit_stone import Z0, tube

OLIVE = "#A9B07C"       # an olive leaf's silver-green face (low saturation: it is a leaf, not a team colour)
OLIVE_DK = "#5F6741"    # its darker edge and the stems (reads on light bronze and pale skin)
OLIVE_FRUIT = "#3E3A2E"  # two ripe olives on the sprig
PALM = "#4E7F3A"        # the palm's leaflets, a fresh green, deeper and warmer than the olive (it reads against
                        # the sky and the grass at 1x; round 1 at #6E8654 went grey on the field)
PALM_LT = "#7FA552"     # every other leaflet, a lighter green (the frond's rhythm at game scale)
STRAW = "#D9C99A"       # the palm's midrib, dried to straw
WOOL = "#8C3A5E"        # the ribbons' wool, dyed sea purple, the victor's colour (white wool vanished as a pale
                        # tassel on bronze and skin; purple sits apart from every team preset)
WOOL_DK = "#632A47"     # the ribbons' shaded fold
BRONZE = "#B9884A"      # the cast palm (a machine's finial)
BRONZE_DK = "#8A6234"
BRONZE_LT = "#DDB878"   # every other cast leaflet, polished (the frond's rhythm in one metal)
GOLD = "#D8AE4A"        # the clasp and the threads (the accent)

MATERIAL_KINDS = {OLIVE: "leather", OLIVE_DK: "leather", OLIVE_FRUIT: "ceramic", PALM: "leather", PALM_LT: "leather",
                  STRAW: "wood", WOOL: "cloth", WOOL_DK: "cloth", BRONZE: "bronze", BRONZE_DK: "bronze",
                  BRONZE_LT: "bronze", GOLD: "gold"}


def _p(x, z, y=0.0):
    return (x, y, Z0 + z)


def _leaf(g, x, z, ang, ln, w, y=0.0, depth=0.16):
    """A flat olive leaf (a lens) centred at (x, z), pointing at `ang` degrees (counter-clockwise from +x on screen),
    `ln` long and `w` wide, facing the camera."""
    g.blob((x, y, Z0 + z), (ln / 2, depth, w / 2), p=2.0, cuts=4, rot=(0.0, -ang, 0.0))


def _rimmed(rig, k, leaves, core=OLIVE, rim=OLIVE_DK, rim_w=0.42):
    """Leaves (x, z, ang, ln, w) twice: a darker edge behind and the light face in front of it (Stone's clay paint
    method), so each leaf reads on light bronze, skin and team cloth alike."""
    for col, grow, y in ((rim, 1.0, 0.0), (core, 0.0, -0.45 * k)):
        g = Geo()
        for (x, z, a, ln, w) in leaves:
            _leaf(g, x, z, a, ln + 2 * rim_w * k * grow, w + 2 * rim_w * k * grow, y=y, depth=0.12 * k)
        rig.part("root", g, col, outline=0, highlight=False)


def _branch_leaves(k, cx, cz, r, a0, a1, n, side):
    """Leaves along an arc of radius r from a0 to a1 (deg), alternating out and in, each pointing along the arc
    toward its tip (a1), the leaves shrinking toward the tip."""
    out = []
    for i in range(n):
        t = i / (n - 1)
        a = a0 + (a1 - a0) * t
        x = cx + r * math.cos(math.radians(a))
        z = cz + r * math.sin(math.radians(a))
        tangent = a + (90.0 if a1 > a0 else -90.0)
        flare = (28.0 if i % 2 == 0 else -28.0) * (1 if a1 > a0 else -1)
        off = (0.75 if i % 2 == 0 else -0.55) * k
        x += off * math.cos(math.radians(a))
        z += off * math.sin(math.radians(a))
        s = 1.0 - 0.35 * t
        out.append((x, z, tangent + flare, 2.6 * k * s, 1.15 * k * s))
    return out


def _stem_arc(g, cx, cz, r, a0, a1, rad, n=9, y=0.15):
    pts = [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), y,
            Z0 + cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]
    tube(g, pts, [rad] * n, segs=8)
    for v in g.bm.verts:
        v.co.y = y + (v.co.y - y) * 0.35


# -- L4: the olive wreath ------------------------------------------------------------------------------------------
def wreath(rig, k):
    """The Games' crown, about 8 lu across at k = 1: two olive branches bent into a ring from a crossing at the bottom,
    their tips apart at the top (an open ring, never a closed circle: nothing that reads as a halo)."""
    R = 3.0 * k
    g = Geo()
    _stem_arc(g, 0.0, 0.0, R, 278.0, 420.0, 0.22 * k)    # the right branch, up the right side
    _stem_arc(g, 0.0, 0.0, R, 262.0, 120.0, 0.22 * k)    # the left branch, up the left side
    rig.part("root", g, OLIVE_DK, outline=0, highlight=False)
    leaves = []
    # the right branch runs counter-clockwise from the bottom up the right side; the left one clockwise
    leaves += _branch_leaves(k, 0.0, 0.0, R, 285.0, 420.0, 7, 1)
    leaves += _branch_leaves(k, 0.0, 0.0, R, 255.0, 120.0, 7, -1)
    _rimmed(rig, k, leaves)
    # the crossed stems at the bottom: two short ends
    g = Geo()
    tube(g, [_p(-1.0 * k, -R - 0.2 * k, 0.1), _p(0.9 * k, -R - 1.5 * k, 0.1)], [0.3 * k, 0.24 * k], segs=8)
    tube(g, [_p(1.0 * k, -R - 0.2 * k, 0.1), _p(-0.9 * k, -R - 1.5 * k, 0.1)], [0.3 * k, 0.24 * k], segs=8)
    rig.part("root", g, OLIVE_DK, outline=0, highlight=False)


def wreath_long(rig, k):
    """A garland swag for a beast's flank or a machine's side, about 12 lu at k = 1: an olive branch hung in a shallow
    curve, leaves along its whole length, its two ends tied up."""
    leaves = []
    n = 11
    for i in range(n):
        t = i / (n - 1)
        x = (-5.6 + 11.2 * t) * k
        z = -2.2 * k * math.sin(math.pi * t)
        slope = math.degrees(math.atan2(-2.2 * math.pi * math.cos(math.pi * t), 11.2))
        side = 1 if i % 2 == 0 else -1
        leaves.append((x, z + side * 0.85 * k, slope + side * 34.0, 2.7 * k, 1.2 * k))
    g = Geo()
    pts = [((-5.8 + 11.6 * i / 12) * k, 0.15, Z0 - 2.2 * k * math.sin(math.pi * i / 12)) for i in range(13)]
    tube(g, pts, [0.26 * k] * 13, segs=8)
    for v in g.bm.verts:
        v.co.y = 0.15 + (v.co.y - 0.15) * 0.35
    rig.part("root", g, OLIVE_DK, outline=0, highlight=False)
    _rimmed(rig, k, leaves)


def sprig(rig, k):
    """The second form: a single olive sprig, about 9 lu at k = 1, held at a slant: a stem with seven leaves and two
    dark olives."""
    a = 35.0
    d = Vector((math.cos(math.radians(a)), 0.0, math.sin(math.radians(a))))
    base = Vector(_p(-3.6 * k * d.x, -3.6 * k * d.z, 0.15))
    tip = base + d * (7.4 * k)
    g = Geo()
    tube(g, [tuple(base), tuple(base + d * 3.7 * k), tuple(tip)], [0.32 * k, 0.26 * k, 0.16 * k], segs=8)
    for v in g.bm.verts:
        v.co.y = 0.15 + (v.co.y - 0.15) * 0.35
    rig.part("root", g, OLIVE_DK, outline=0, highlight=False)
    leaves = []
    for i in range(7):
        t = 0.12 + 0.8 * i / 6
        side = 1 if i % 2 == 0 else -1
        p = base + d * (7.4 * k * t)
        s = 1.0 - 0.3 * t
        leaves.append((p.x - side * 0.8 * k * d.z, p.z - Z0 + side * 0.8 * k * d.x, a + side * 38.0,
                       2.8 * k * s, 1.2 * k * s))
    leaves.append((tip.x + 0.4 * k * d.x, tip.z - Z0 + 0.4 * k * d.z, a, 2.4 * k, 1.0 * k))
    _rimmed(rig, k, leaves)
    g = Geo()
    for t, side in ((0.35, -1), (0.6, 1)):
        p = base + d * (7.4 * k * t)
        g.blob((p.x + side * 1.2 * k * d.z, -0.6 * k, p.z - side * 1.2 * k * d.x), (0.75 * k, 0.5 * k, 0.9 * k),
               p=2.0, cuts=4)
    rig.part("root", g, OLIVE_FRUIT, finish="gloss", outline=0.4)


# -- L7: the victor's palm -------------------------------------------------------------------------------------------
def _frond(k, lean=12.0):
    """The palm frond's midrib points (from the root up, leaning back and curling over a little at the top) and its
    leaflets (x, z, angle, length, width), longest at the middle."""
    n = 12
    L = 13.0 * k
    pts, leaflets = [], []
    for i in range(n):
        t = i / (n - 1)
        bend = math.radians(lean * t + 26.0 * t ** 2.2)
        x = -math.sin(bend) * L * t * 0.55
        z = 1.6 * k + L * t * math.cos(bend * 0.6)
        pts.append((x, z))
    # seven pairs of slender leaflets, swept up at about 34 degrees with gaps between them (a jagged frond's edge,
    # never a solid leaf or a feather), longest a third of the way up, the top pair short
    m = 7
    for j in range(m):
        t = 0.2 + 0.72 * j / (m - 1)
        f = t * (n - 1)
        i = min(n - 2, int(f))
        u = f - i
        x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u
        z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u
        up = math.degrees(math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]))
        ln = (1.8 + 2.6 * math.sin(math.pi * min(1.0, (t - 0.1) * 1.25)) ** 0.7) * k
        for side in (-1, 1):
            ang = up + side * 34.0
            cx = x + math.cos(math.radians(ang)) * ln * 0.5
            cz = z + math.sin(math.radians(ang)) * ln * 0.5
            leaflets.append((cx, cz, ang, ln, 0.72 * k, (j + (side > 0)) % 2))
    return pts, leaflets


def _palm(rig, k, cols, finish=None):
    leaf_a, leaf_b, rib, tie = cols
    pts, leaflets = _frond(k)
    for which, col in ((0, leaf_a), (1, leaf_b)):
        g = Geo()
        for (x, z, a, ln, w, alt) in leaflets:
            if alt == which:
                _leaf(g, x, z, a, ln, w, y=0.1, depth=0.28 * k)
        rig.part("root", g, col, **({"finish": finish} if finish else {}))
    g = Geo()
    n = len(pts)
    tube(g, [_p(x, z, -0.35 * k) for x, z in pts], [0.55 * k * (1.0 - 0.75 * i / (n - 1)) + 0.12 * k for i in range(n)],
         segs=10)
    rig.part("root", g, rib, **({"finish": finish} if finish else {}))
    # the band at the root and its two short ends (the anchor is the band)
    g = Geo()
    g.lathe([(0.62 * k, -0.5 * k), (0.9 * k, -0.3 * k), (0.9 * k, 0.3 * k), (0.62 * k, 0.5 * k)],
            _p(0.0, 1.2 * k), _p(0.0, 2.2 * k), segs=12)
    tube(g, [_p(0.2 * k, 1.1 * k, -0.4), _p(0.9 * k, -0.1 * k, -0.4), _p(1.3 * k, -1.1 * k, -0.4)],
         [0.34 * k, 0.3 * k, 0.22 * k], segs=8)
    rig.part("root", g, tie, outline=0.6, **({"finish": "metal"} if tie == GOLD else {}))


def palm(rig, k):
    """A victor's palm frond standing from its tie, about 14 lu tall at k = 1, leaning back and curling over at the
    tip (it reads as a frond, never as a plume or a flame: paired leaflets along a straw midrib)."""
    _palm(rig, k, (PALM, PALM_LT, STRAW, GOLD))


def palm_bronze(rig, k):
    """The second form, for a machine: the same frond cast in bronze as a finial (design 3.4, the Scorpion)."""
    _palm(rig, k, (BRONZE, BRONZE_LT, BRONZE_DK, GOLD), finish="metal")


# -- L10: the victor's ribbons, in three segments --------------------------------------------------------------------
# As Stone's tassel: each segment hangs from its own top; lengths in lu at k = 1: 2.6 + 5.4 + the tails' 8.0 = 16.
TASSEL_LEN = (2.6, 5.4, 8.0)
RIB_W = 1.5      # a ribbon's width at k = 1 (lu): flat bands that read as cloth at 1x
RIB_GAP = 1.0    # the two ribbons' spacing


def _band(g, x0, z0, x1, z1, w, y=-0.2, twist=0.0):
    """A flat wool band from (x0, z0) to (x1, z1), `w` wide, facing the camera, with a slight twist."""
    n = 6
    verts, faces = [], []
    dx, dz = x1 - x0, z1 - z0
    ln = math.hypot(dx, dz) or 1.0
    nx, nz = -dz / ln, dx / ln
    for i in range(n):
        t = i / (n - 1)
        cx, cz = x0 + dx * t, z0 + dz * t
        hw = w / 2 * (1.0 - 0.25 * math.sin(math.pi * t) * twist)
        for s in (-1, 1):
            verts.append((cx + s * nx * hw, y - 0.15, Z0 + cz + s * nz * hw))
        for s in (-1, 1):
            verts.append((cx + s * nx * hw, y + 0.15, Z0 + cz + s * nz * hw))
    for i in range(n - 1):
        a, b = 4 * i, 4 * (i + 1)
        faces += [[a, a + 1, b + 1, b], [a + 3, a + 2, b + 2, b + 3],
                  [a, b, b + 2, a + 2], [a + 1, a + 3, b + 3, b + 1]]
    faces += [[0, 2, 3, 1], [4 * (n - 1), 4 * (n - 1) + 1, 4 * (n - 1) + 3, 4 * (n - 1) + 2]]
    g._add(verts, faces, Matrix.Identity(4), smooth=False)


def ribbons0(rig, k):
    """The ribbons' top: a gold clasp (the accent) with the two bands' roots, 2.6 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    for s in (-1, 1):
        _band(g, s * 0.25 * k, -0.3 * k, s * RIB_GAP * 0.5 * k, -L - 0.4 * k, RIB_W * k)
    rig.part("root", g, WOOL, outline=0)
    g = Geo()
    g.blob(_p(0.0, 0.0, -0.45), (1.25 * k, 0.6 * k, 0.95 * k), p=2.4)
    rig.part("root", g, GOLD, finish="metal", outline=0.5)


def ribbons1(rig, k):
    """The middle: the two bands hanging, the near one a shade lighter (one turned, one flat)."""
    L = TASSEL_LEN[1] * k
    for s, col in ((-1, WOOL_DK), (1, WOOL)):
        g = Geo()
        _band(g, s * RIB_GAP * 0.5 * k, 0.4 * k, s * RIB_GAP * 0.62 * k, -L - 0.4 * k, RIB_W * k,
              y=-0.2 - 0.3 * (s > 0), twist=1.0 if s < 0 else 0.0)
        rig.part("root", g, col, outline=0)


def ribbons2(rig, k):
    """The tails: each band forks into a swallowtail, a thin gold thread across it near its end, 8 lu."""
    L = TASSEL_LEN[2] * k
    for s, col in ((-1, WOOL_DK), (1, WOOL)):
        g = Geo()
        x0 = s * RIB_GAP * 0.62 * k
        x1 = s * RIB_GAP * 1.2 * k
        _band(g, x0, 0.4 * k, x1, -L * 0.78, RIB_W * k, y=-0.2 - 0.3 * (s > 0))
        # the swallowtail: two points
        for f in (-1, 1):
            _band(g, x1 + f * RIB_W * 0.22 * k, -L * 0.74, x1 + f * RIB_W * 0.42 * k + s * 0.3 * k, -L,
                  RIB_W * 0.42 * k, y=-0.2 - 0.3 * (s > 0))
        rig.part("root", g, col, outline=0)
        g = Geo()
        _band(g, x1 - s * 0.05 * k - RIB_W * 0.5 * k, -L * 0.6, x1 - s * 0.05 * k + RIB_W * 0.5 * k, -L * 0.62,
              0.42 * k, y=-0.2 - 0.3 * (s > 0) - 0.25)
        rig.part("root", g, GOLD, finish="metal", outline=0)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "wreath": (4, wreath, 8.0, (1.0, 1.6), "thin"),
    "wreath_long": (4, wreath_long, 12.0, (1.0, 1.5), "thin"),
    "sprig": (4, sprig, 9.0, (1.0, 1.6), "thin"),
    "palm": (7, palm, 14.0, (1.0, 1.4, 2.0), "thin"),
    "palm_bronze": (7, palm_bronze, 14.0, (1.0, 1.4), "thin"),
    "ribbons": (10, (ribbons0, ribbons1, ribbons2), 16.0, (1.0, 1.5, 2.1), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on (olive leaves, palm leaflets, bronze flakes, wool)
BITS = {"wreath": OLIVE, "wreath_long": OLIVE, "sprig": OLIVE, "palm": PALM_LT, "palm_bronze": BRONZE, "ribbons": WOOL}
