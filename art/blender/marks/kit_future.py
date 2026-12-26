"""The Future Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces a Future troop
wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's marks page.
The age honours its fighters in hardlight, the solid light its makers shape like a material:

  L4  a mint light stripe: two mint bars set in a slanted dark navy plate, bolted on like a service bar; on a machine's
      plating the same plate, larger
  L7  a hardlight fin: a swept-back blade of solid mint light in a darker frame, rising from a navy collar with a gold
      pin, so it lifts the silhouette; the second form, for a troop that already wears a crest or fin (the Photon
      Knight) and as a machine's finial, an upright hardlight vane on a slim dark mast
  L10 hardlight ribbons: two narrow ribbons of solid mint light, edged darker, with pale tick marks along them and a
      gold clasp at the root, in three segments that a spring swings at runtime (`SEAMLESS`, so no joint shows)

Hardlight is drawn as a solid, flat-shaded material: no glow and no additive light (ART-8). Every piece is authored in
lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the camera), at size class `k` (1.0
is its smallest class), exactly as the earlier ages' kits, whose helpers it shares.

Colours keep the A11 rule: the navy is darker than any team tone; the mint is the age's own accent, always on a dark
frame or plate so it never sinks into the troops' white armour or their own mint lights; gold is the one small accent.
"""
import math

from ageborn_art.geometry import Geo
from kit_bronze import _p
from kit_medieval import _strip, _thick
from kit_modern import _poly
from kit_stone import Z0, tube  # noqa: F401  (Z0: render_kit reads it from the kit)

NAVY = "#1D2838"        # the stripe's plate, the fin's collar, the vane's mast
MINT = "#43D9A9"        # hardlight
MINT_FAR = "#2DB088"    # the far ribbon, a step darker, so the two part
MINT_DK = "#16705A"     # its frame and edge
MINT_LT = "#C4F7E6"     # its highlight and the ribbons' ticks
GOLD = "#D2A24C"        # the pin and the clasp

MATERIAL_KINDS = {NAVY: "polymer", MINT: "glass", MINT_FAR: "glass", MINT_DK: "glass", MINT_LT: "glass", GOLD: "gold"}


def _rot(pts, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(x * c - z * s, x * s + z * c) for (x, z) in pts]


def _rounded_rect(w, h, r, n=4):
    """A rounded rectangle's outline centred on the origin, w by h, corner radius r."""
    pts = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180),
                       (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts


# -- L4: the mint light stripe ---------------------------------------------------------------------------------------
def stripe(rig, k):
    """A mint light stripe, about 8 lu wide at k = 1: a slanted navy plate with two mint bars in it and a bolt at each
    end."""
    plate = _rot(_rounded_rect(7.6, 4.2, 1.2), 14.0)
    g = _thick(_poly(Geo(), [(x * k, z * k) for (x, z) in plate], 0.0), 0.5 * k)
    rig.part("root", g, NAVY, outline=0, highlight=False)
    for dz in (0.85, -0.85):
        bar = _rot([(x, z + dz) for (x, z) in _rounded_rect(5.0, 1.0, 0.45)], 14.0)
        g = _poly(Geo(), [(x * k, z * k) for (x, z) in bar], -0.55 * k)
        rig.part("root", g, MINT, outline=0, highlight=False)
    g = Geo()
    for sx in (-1, 1):
        x, z = _rot([(sx * 3.05, 0.0)], 14.0)[0]
        g.sphere(_p(x * k, z * k, -0.6 * k), 0.38 * k, cuts=2)
    rig.part("root", g, GOLD, finish="metal", outline=0)


# -- L7: the hardlight fin, and the vane ----------------------------------------------------------------------------
def _ladder(g, rows, y):
    """A flat panel facing the camera through rows (xa, xb, z) in lu around Z0, bottom to top: quads between rows."""
    m = g.bm
    prev = None
    for (a, b_, z) in rows:
        if b_ < a + 0.05:
            b_ = a + 0.05
        row = (m.verts.new((a, y, Z0 + z)), m.verts.new((b_, y, Z0 + z)))
        if prev:
            m.faces.new([prev[0], prev[1], row[1], row[0]])
        prev = row
    return g


def _fin_rows(k, grow=0.0, n=14):
    """The fin: a blade swept back (toward -x), 3.7 lu at its root and 12.4 lu tall, its leading edge a curve that
    sweeps back to a point over the trailing edge."""
    rows = []
    for i in range(n + 1):
        t = i / n
        lead = 1.9 - 7.0 * t ** 1.5 + grow
        trail = -1.8 - 3.3 * t ** 1.2 - grow
        z = 0.6 + 12.4 * t + (grow if i == n else 0.0) - (grow * 0.5 if i == 0 else 0.0)
        rows.append((trail * k, lead * k, z * k))
    return rows


def _collar(rig, k, w=4.6):
    g = Geo()
    g.blob(_p(0.0, 0.4 * k, -0.3 * k), (w / 2 * k, 0.9 * k, 0.9 * k), p=2.4)
    rig.part("root", g, NAVY, outline=0)
    g = Geo().sphere(_p(0.9 * k, 0.4 * k, -1.15 * k), 0.42 * k, cuts=2)
    rig.part("root", g, GOLD, finish="metal", outline=0)


def fin(rig, k):
    """A hardlight fin, about 13 lu tall at k = 1: the dark frame, the solid mint blade inside it, a pale highlight
    along the leading edge, and the navy collar it rises from."""
    g = _thick(_ladder(Geo(), _fin_rows(k, grow=0.9), 0.0), 0.4 * k)
    rig.part("root", g, MINT_DK, outline=0, highlight=False)
    g = _ladder(Geo(), _fin_rows(k), -0.45 * k)
    rig.part("root", g, MINT, outline=0, highlight=False)
    g = Geo()                                       # the highlight just inside the leading edge
    pts = []
    for i in range(9):
        t = 0.1 + 0.72 * i / 8
        pts.append(_p((1.9 - 7.0 * t ** 1.5 - 0.85) * k, (0.6 + 12.4 * t) * k, -0.7 * k))
    tube(g, pts, [0.3 * k] * len(pts), segs=6)
    rig.part("root", g, MINT_LT, outline=0, highlight=False)
    _collar(rig, k)


def _vane_pts(k, grow=0.0):
    return [((x - 1.0) * k, (z + 8.6) * k) for (x, z) in _rot(_rounded_rect(4.4 + 2 * grow, 8.6 + 2 * grow,
                                                                          1.6 + grow), 10.0)]


def vane(rig, k):
    """The second form, about 13 lu tall at k = 1: a slim navy mast and on it an upright hardlight vane, a tall
    rounded panel leaning a little back, framed darker, with a pale line down its middle."""
    g = Geo()
    g.capsule(_p(0.0, 0.0, 0.0), _p(-0.4 * k, 4.8 * k, 0.0), 0.6 * k, 0.5 * k, segs=8, rings=2)
    rig.part("root", g, NAVY, outline=0)
    g = _thick(_poly(Geo(), _vane_pts(k, grow=0.9), 0.0), 0.4 * k)
    rig.part("root", g, MINT_DK, outline=0, highlight=False)
    g = _poly(Geo(), _vane_pts(k), -0.45 * k)
    rig.part("root", g, MINT, outline=0, highlight=False)
    g = Geo()
    (tx, tz), (bx, bz) = _rot([(0.3, 3.0), (0.3, -3.0)], 10.0)
    g.capsule(_p((tx - 1.0) * k, (tz + 8.6) * k, -0.7 * k), _p((bx - 1.0) * k, (bz + 8.6) * k, -0.7 * k),
              0.3 * k, 0.3 * k, segs=6, rings=2)
    rig.part("root", g, MINT_LT, outline=0, highlight=False)
    _collar(rig, k, w=3.2)


# -- L10: the hardlight ribbons, in three seamless segments ---------------------------------------------------------
TASSEL_LEN = (5.0, 7.0, 7.0)
SEAMLESS = {"hardlight": 1.0}
_LEN = sum(TASSEL_LEN)
_OVER = 0.6
_W = 2.0                         # a ribbon's width


def _ribbon_x(s, which):
    """Ribbon `which` (0 the far one, 1 the near one): its centre line at s lu down, the two parting as they fall,
    the far one trailing further back, so neither swings in front of the face."""
    f = (max(0.0, s) / _LEN) ** 1.1
    return -1.3 - 2.6 * f if which == 0 else 1.1 - 0.4 * f     # both behind the root; the far one leans back more


def _hardlight_seg(rig, k, si):
    tops = [0.0, TASSEL_LEN[0], TASSEL_LEN[0] + TASSEL_LEN[1]]
    s_top = tops[si]
    s_end = s_top + TASSEL_LEN[si]
    s0 = s_top - (SEAMLESS["hardlight"] if si else 0.2)
    s1 = min(_LEN, s_end + (_OVER if si < 2 else 0.0))
    for which, y, fill in ((0, 0.0, MINT_FAR), (1, -0.6, MINT)):
        half = _W / 2

        def wid(s):
            return half if s < _LEN - 1.4 else half * max(0.25, (_LEN - s) / 1.4)

        def a_edge(s, which=which):
            return _ribbon_x(s, which) - wid(s) - 0.35

        def b_edge(s, which=which):
            return _ribbon_x(s, which) + wid(s) + 0.35

        def a_in(s, which=which):
            return _ribbon_x(s, which) - wid(s)

        def b_in(s, which=which):
            return _ribbon_x(s, which) + wid(s)
        g = Geo()
        _thick(_strip(g, s_top, s0, s1, k, a_edge, b_edge, y * k), 0.35 * k)
        rig.part("root", g, MINT_DK, outline=0, highlight=False)
        g = Geo()
        _strip(g, s_top, s0, s1, k, a_in, b_in, (y - 0.4) * k)
        rig.part("root", g, fill, outline=0, highlight=False)
        g = Geo()                                  # the pale ticks across it, every 2.4 lu
        found = False
        s = 1.6 + 0.8 * which
        while s < _LEN - 1.6:
            if s_top + 0.4 < s < s_end - 0.4:
                found = True
                x = _ribbon_x(s, which)
                g.blob(_p(x * k, -(s - s_top) * k, (y - 0.7) * k), (wid(s) * 0.6 * k, 0.1 * k, 0.28 * k), p=3.0)
            s += 2.4
        if found:
            rig.part("root", g, MINT_LT, outline=0, highlight=False)
    if si == 0:                                     # the clasp at the root: a navy knot and a gold bead on it
        g = Geo()
        g.blob(_p(0.0, -0.5 * k, -1.2 * k), (1.7 * k, 0.75 * k, 0.6 * k), p=2.4)
        rig.part("root", g, NAVY, outline=0)
        g = Geo().sphere(_p(0.0, -0.5 * k, -1.9 * k), 0.75 * k, cuts=2)
        rig.part("root", g, GOLD, finish="metal", outline=0)


def hardlight0(rig, k):
    _hardlight_seg(rig, k, 0)


def hardlight1(rig, k):
    _hardlight_seg(rig, k, 1)


def hardlight2(rig, k):
    _hardlight_seg(rig, k, 2)


# -- the kit -------------------------------------------------------------------------------------------------------
PIECES = {
    "stripe": (4, stripe, 8.3, (1.0, 1.5), "thin"),
    "fin": (7, fin, 14.0, (1.0, 1.4, 2.0), "thin"),
    "vane": (7, vane, 13.5, (1.0, 1.4, 2.0), "thin"),
    "hardlight": (10, (hardlight0, hardlight1, hardlight2), 19.0, (1.0, 1.4, 2.0), "thin"),
}
BITS = {"stripe": MINT, "fin": MINT, "vane": MINT, "hardlight": MINT}
