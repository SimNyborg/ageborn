"""The Modern Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces a Modern troop
wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's marks page.
The age honours its fighters the way a field army does, with what a unit sews on, ties on and wears in the field:

  L4  a unit patch: an arched shield of dark blue-black twill with a merrowed khaki edge, and on it Pebble, the
      game's own mascot, as a pale round pebble with two dark eyes; on a machine's plating the same patch, larger,
      as painted nose art
  L7  helmet scrim with sprigs: a dark net cap laced over the helmet's crown, four leafy sprigs tucked into it and
      fanning up, so they lift the silhouette; the second form, for a machine or a plane and for a troop that already
      wears foliage (the Ghillie Sniper), a tall bunch of leafy branches lashed upright with a cord
  L10 a camouflage cape: a shelter-half cape in leaf green with sand and bark-brown blotches, a darker hem and a brass
      toggle at the collar, in three segments that a spring swings at runtime (`SEAMLESS`, so no joint shows)

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class), exactly as the earlier ages' kits, whose helpers it shares.

Colours keep the A11 rule: the patch's field and the net are darker than any team tone, the khaki, the sand and the
pebble are neutral, and the leaf greens are brighter and yellower than the troops' olive drab so the sprigs and the
cape never sink into a uniform; brass is the one accent (the cape's toggle, the lashing's clip).
"""
import math

from ageborn_art.geometry import Geo
from kit_bronze import _leaf, _p
from kit_medieval import _strip, _thick
from kit_stone import Z0, tube  # noqa: F401  (Z0: render_kit reads it from the kit)

FIELD = "#27303B"       # the patch's blue-black twill
EDGE = "#D8C38C"        # its merrowed khaki edge
PEBBLE = "#E6E1D3"      # Pebble, the mascot
PEBBLE_DK = "#A9A294"   # Pebble's shaded underside
EYE = "#1E1E22"         # Pebble's eyes
NET = "#3B3A27"         # the scrim's dark net
CORD = "#8C7A52"        # the net's cords and the lashing
LEAF = "#7FA343"        # the sprigs' leaf green (yellower and lighter than olive drab)
LEAF_DK = "#3E5A22"     # the leaves' dark edge and the stems
CAPE = "#6E8A3C"        # the cape's leaf green
CAPE_DK = "#4D6329"     # its hem and shaded fold
SAND = "#CDB57A"        # the sand blotches
BARK = "#4A3524"        # the bark-brown blotches
BRASS = "#C9974A"       # the toggle and the clip

MATERIAL_KINDS = {FIELD: "cloth", EDGE: "cloth", PEBBLE: "ceramic", PEBBLE_DK: "ceramic", EYE: "ceramic",
                  NET: "cloth", CORD: "cloth", LEAF: "leather", LEAF_DK: "leather", CAPE: "cloth", CAPE_DK: "cloth",
                  SAND: "cloth", BARK: "cloth", BRASS: "gold"}


def _poly(g, pts, y):
    """A flat polygon facing the camera through the points (x, z) (in lu, around Z0), as a fan round its centroid."""
    m = g.bm
    cx = sum(p[0] for p in pts) / len(pts)
    cz = sum(p[1] for p in pts) / len(pts)
    c = m.verts.new((cx, y, Z0 + cz))
    vs = [m.verts.new((x, y, Z0 + z)) for (x, z) in pts]
    for i in range(len(vs)):
        m.faces.new([c, vs[i], vs[(i + 1) % len(vs)]])
    return g


def _shield(k, w, h, grow=0.0, n=14):
    """The patch's outline: straight sides, a rounded top and a pointed arch at the bottom, w by h lu, grown by grow."""
    hw, top, bot = w / 2 + grow, h / 2 + grow, -h / 2 - grow
    pts = []
    r = hw * 0.55                                  # the top's rounded corners
    for i in range(n + 1):                         # right side, top right corner to the bottom point
        t = i / n
        if t < 0.5:
            pts.append((hw, top - r - (top - r - bot * 0.25) * (t / 0.5)))
        else:
            u = (t - 0.5) / 0.5
            pts.append((hw * math.cos(0.5 * math.pi * u), bot * 0.25 + (bot - bot * 0.25) * math.sin(0.5 * math.pi * u)))
    left = [(-x, z) for (x, z) in reversed(pts)]
    arc = []
    for i in range(1, n):                          # across the top, left to right, with rounded corners
        a = math.pi * (1 - i / n)
        arc.append((hw * math.cos(a), top - r + r * math.sin(a)))
    return [(x * k, z * k) for (x, z) in left[:-1] + arc + pts[:-1]]


# -- L4: the unit patch -----------------------------------------------------------------------------------------------
def patch(rig, k):
    """A unit patch, about 8 lu tall at k = 1: the khaki edge, the blue-black field inside it, Pebble on the field."""
    g = _poly(Geo(), _shield(k, 6.4, 7.6, grow=0.75), 0.0)
    _thick(g, 0.4 * k)
    rig.part("root", g, EDGE, outline=0, highlight=False)
    g = _poly(Geo(), _shield(k, 6.4, 7.6), -0.45 * k)
    rig.part("root", g, FIELD, outline=0, highlight=False)
    g = Geo()                                       # Pebble: a round pebble a little wider than tall
    g.blob(_p(0.0, -0.45 * k, -0.75 * k), (2.0 * k, 0.45 * k, 1.65 * k), p=2.0)
    rig.part("root", g, PEBBLE_DK, outline=0, highlight=False)
    g = Geo()
    g.blob(_p(-0.15 * k, -0.2 * k, -0.95 * k), (1.8 * k, 0.4 * k, 1.4 * k), p=2.0)
    rig.part("root", g, PEBBLE, outline=0)
    g = Geo()                                       # its two eyes, looking ahead
    for x in (0.15, 1.0):
        g.blob(_p(x * k, 0.1 * k, -1.3 * k), (0.32 * k, 0.15 * k, 0.42 * k), p=2.0)
    rig.part("root", g, EYE, outline=0, highlight=False)


# -- L7: the helmet scrim, and the lashed foliage ------------------------------------------------------------------
def _sprig(rig_leaves, stems, x0, z0, ang, ln, k, nleaf=3):
    """One sprig: a stem from (x0, z0) at `ang` degrees (from +x, 90 up), ln lu long, with leaf pairs along it and a
    leaf at its tip. Appends to the stem list and the leaf list."""
    a = math.radians(ang)
    ca, sa = math.cos(a), math.sin(a)
    stems.append(((x0, z0), (x0 + ca * ln * k, z0 + sa * ln * k)))
    for i in range(nleaf):
        f = 0.38 + 0.6 * i / max(1, nleaf - 1) * 0.85
        px, pz = x0 + ca * ln * f * k, z0 + sa * ln * f * k
        for side in (-1, 1):
            la = ang + side * 48.0
            lr = math.radians(la)
            ll = (2.2 - 0.35 * i) * k
            rig_leaves.append((px + math.cos(lr) * ll * 0.5, pz + math.sin(lr) * ll * 0.5, la, ll, 0.95 * k))
    rig_leaves.append((x0 + ca * (ln + 0.9) * k, z0 + sa * (ln + 0.9) * k, ang, 2.4 * k, 1.05 * k))


def _draw_sprigs(rig, k, leaves, stems):
    """The stems, then every leaf twice: a dark edge behind, the light leaf in front."""
    g = Geo()
    for (a, b) in stems:
        g.capsule(_p(a[0], a[1], 0.1 * k), _p(b[0], b[1], 0.1 * k), 0.3 * k, 0.24 * k, segs=6, rings=2)
    rig.part("root", g, LEAF_DK, outline=0, highlight=False)
    for col, grow, y in ((LEAF_DK, 0.42, 0.05), (LEAF, 0.0, -0.4)):
        g = Geo()
        for (x, z, a, ln, w) in leaves:
            _leaf(g, x, z, a, ln + 2 * grow * k, w + 2 * grow * k, y=y * k, depth=0.12 * k)
        rig.part("root", g, col, outline=0, highlight=False)


def scrim(rig, k):
    """Helmet scrim with sprigs, about 13 lu across at k = 1: a low dark net cap with crossing cords over the helmet's
    crown, and four sprigs tucked into it that fan up and back."""
    g = Geo()                                       # the net cap, a low dome
    g.blob(_p(0.0, 1.0 * k, 0.3 * k), (5.0 * k, 1.0 * k, 1.7 * k), p=2.2)
    rig.part("root", g, NET, outline=0)
    g = Geo()                                       # its cords: two diagonals each way, on the front of the dome
    for s in (-1, 1):
        for off in (-1.6, 1.6):
            pts = []
            for i in range(7):
                t = i / 6
                x = (off + s * (t - 0.5) * 5.0) * k
                if abs(x) > 5.0 * k:
                    continue
                z = 1.0 * k + 1.7 * k * math.sqrt(max(0.0, 1 - (x / (5.6 * k)) ** 2)) * (0.35 + 0.65 * t * (s > 0) + 0.65 * (1 - t) * (s < 0)) * 0.8
                pts.append(_p(x, z, -0.75 * k))
            if len(pts) > 1:
                tube(g, pts, [0.22 * k] * len(pts), segs=6)
    rig.part("root", g, CORD, outline=0, highlight=False)
    leaves, stems = [], []
    for (x0, ang, ln) in ((-3.2, 132.0, 6.0), (-1.0, 112.0, 7.4), (1.2, 96.0, 6.6), (3.2, 76.0, 5.2)):
        _sprig(leaves, stems, x0 * k, 2.0 * k, ang, ln, k, nleaf=2)
    _draw_sprigs(rig, k, leaves, stems)


def foliage(rig, k):
    """The second form, about 14 lu tall at k = 1: five leafy branches lashed upright with a cord and a brass clip,
    a machine's or a plane's field camouflage and the crest of a troop that already wears foliage."""
    leaves, stems = [], []
    for (x0, ang, ln) in ((-1.2, 122.0, 8.0), (-0.5, 104.0, 10.0), (0.3, 90.0, 11.0), (0.9, 76.0, 9.0),
                          (1.4, 60.0, 7.0)):
        _sprig(leaves, stems, x0 * k, 0.0, ang, ln, k, nleaf=3)
    _draw_sprigs(rig, k, leaves, stems)
    g = Geo()                                       # the lashing round the bundle's foot
    g.blob(_p(0.1 * k, 1.6 * k, -0.6 * k), (1.9 * k, 0.6 * k, 0.75 * k), p=2.4)
    rig.part("root", g, CORD, outline=0)
    g = Geo()
    g.blob(_p(0.9 * k, 1.6 * k, -1.1 * k), (0.55 * k, 0.3 * k, 0.6 * k), p=3.0)
    rig.part("root", g, BRASS, finish="metal", outline=0)


# -- L10: the camouflage cape, in three seamless segments ----------------------------------------------------------
TASSEL_LEN = (6.0, 7.0, 7.0)
SEAMLESS = {"cape": 1.2}         # piece -> how far (lu at k = 1) a lower segment reaches over the one above it
_LEN = sum(TASSEL_LEN)
_OVER = 0.7                      # how far a segment runs past its own bottom (under the next one's top)
_HEM = 1.3                       # the darker hem band's depth


def _cape_x(s, side):
    """The cape's edge at s lu down (side +1 the front edge, -1 the back): 6 lu wide at the collar, widening to 8.4,
    the hem's corners rounded."""
    s = max(0.0, min(_LEN, s))
    half = 2.6 + 1.9 * (s / _LEN) ** 0.9
    if s > _LEN - 1.6:                            # the rounded corners of the hem
        t = (s - (_LEN - 1.6)) / 1.6
        half -= 1.6 * (1 - math.sqrt(max(0.0, 1 - t * t)))
    lean = -0.6 * (s / _LEN)                       # the whole cape leans a little back as it falls
    return lean + side * half


def _blotches(si):
    """The camo blotches of segment si, a fixed pattern: (s down the cape, x across it (-1 back edge .. 1 front),
    size, colour, angle), every one wholly inside its segment so no joint cuts one."""
    tops = [0.0, TASSEL_LEN[0], TASSEL_LEN[0] + TASSEL_LEN[1]]
    out = []
    cols = (SAND, BARK, CAPE_DK, BARK, SAND, CAPE_DK, SAND, BARK)
    rows = ((0.05, -0.85), (0.15, 0.8), (0.35, -0.1), (0.5, 0.9), (0.6, -0.8), (0.78, 0.25), (0.95, -0.55),
            (0.98, 0.85))
    for i, (f, x) in enumerate(rows):
        if si == 0 and f < 0.12:
            continue                                # leave the collar clear
        r = 0.55 + 0.12 * ((i * 7 + si * 3) % 4)
        s = tops[si] + 0.5 + r + (TASSEL_LEN[si] - 1.0 - 2 * r) * f
        out.append((s, x, r, cols[(i + 2 * si) % len(cols)], (i * 53 + si * 31) % 180 - 90.0))
    return out


def _cape_seg(rig, k, si):
    """Segment si of the cape: the cloth from its top (less the overlap cap) to its bottom (plus the run-under), its
    blotches, and the hem on the last segment, the collar and toggle on the first."""
    tops = [0.0, TASSEL_LEN[0], TASSEL_LEN[0] + TASSEL_LEN[1]]
    s_top = tops[si]
    s_end = s_top + TASSEL_LEN[si]
    s0 = s_top - (SEAMLESS["cape"] if si else 0.2)
    s1 = min(_LEN, s_end + (_OVER if si < 2 else 0.0))

    def back(s):
        return _cape_x(s, -1)

    def front(s):
        return _cape_x(s, 1)

    g = Geo()
    _thick(_strip(g, s_top, s0, s1, k, back, front, 0.0), 0.5 * k)
    rig.part("root", g, CAPE, outline=0, highlight=False)
    g = Geo()                                       # two folds running down from the collar, widening as they fall
    for c in (-0.35, 0.3):
        def fa(s, c=c):
            return (back(s) + front(s)) / 2 + c * (front(s) - back(s)) - 0.12 - 0.25 * s / _LEN

        def fb(s, c=c):
            return fa(s) + 0.24 + 0.5 * s / _LEN
        _strip(g, s_top, max(s0, 1.5), min(s1, _LEN - _HEM), k, fa, fb, -0.4 * k)
    rig.part("root", g, CAPE_DK, outline=0, highlight=False)
    if s1 > _LEN - _HEM - 0.1:                     # the darker hem band
        g = Geo()
        _strip(g, s_top, max(s0, _LEN - _HEM), s1, k, lambda s: back(s) + 0.05, lambda s: front(s) - 0.05, -0.55 * k)
        rig.part("root", g, CAPE_DK, outline=0, highlight=False)
    for col in (CAPE_DK, SAND, BARK):               # the blotches, each wholly inside this segment
        g = Geo()
        found = False
        for (s, f, r, c, a) in _blotches(si):
            if c != col:
                continue
            found = True
            mid = (back(s) + front(s)) / 2
            half = (front(s) - back(s)) / 2
            x = (mid + f * max(0.0, half - r * 1.1)) * k
            z = -(s - s_top) * k
            # an irregular blotch: three overlapping lobes, never a star
            for (dx, dz, sx, sz) in ((0.0, 0.0, 1.0, 0.7), (0.55, 0.3, 0.6, 0.5), (-0.5, -0.25, 0.65, 0.5)):
                ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
                ox, oz = (dx * ca - dz * sa) * r * k, (dx * sa + dz * ca) * r * k
                g.blob(_p(x + ox, z + oz, -0.7 * k), (sx * r * k, 0.12 * k, sz * r * k), p=2.0, rot=(0.0, -a, 0.0))
        if found:
            rig.part("root", g, col, outline=0, highlight=False)
    if si == 0:                                     # the rolled collar and the brass toggle
        g = Geo()
        g.blob(_p(-0.1 * k, -0.4 * k, -0.6 * k), (3.3 * k, 0.6 * k, 0.75 * k), p=2.3)
        rig.part("root", g, CAPE_DK, outline=0)
        g = Geo()
        g.blob(_p(2.3 * k, -0.6 * k, -1.2 * k), (0.75 * k, 0.35 * k, 0.45 * k), p=3.0)
        rig.part("root", g, BRASS, finish="metal", outline=0)


def cape0(rig, k):
    _cape_seg(rig, k, 0)


def cape1(rig, k):
    _cape_seg(rig, k, 1)


def cape2(rig, k):
    _cape_seg(rig, k, 2)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "patch": (4, patch, 9.1, (1.0, 1.5), "thin"),
    "scrim": (7, scrim, 14.0, (1.0, 1.4, 2.0), "thin"),
    "foliage": (7, foliage, 14.0, (1.0, 1.4, 2.0), "thin"),
    "cape": (10, (cape0, cape1, cape2), 20.0, (1.0, 1.4, 2.0), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on
BITS = {"patch": EDGE, "scrim": LEAF, "foliage": LEAF, "cape": CAPE}
