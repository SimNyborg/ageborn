"""The Cosmic Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces a Cosmic troop
wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's marks page.
The age honours its fighters with crystal, the same pale lilac crystal its people grow, but cut, set and given:

  L4  a crystal stud: a long six-sided cut crystal, its facets split light and shade, held in a dark void setting
      with a gold prong at each tip, bolted on like a jewel of service; on a machine's plating the same stud, larger
  L7  crystal shards: three cut crystal prisms growing up and back from a void collar with a gold band, the middle
      one tallest, so they lift the silhouette; the second form, for a troop that already wears crystal spikes or a
      crest (the Crystal Guard, the Graviton Halberdier) and as a machine's finial, one tall crystal spire on a slim
      void mast with a gold band
  L10 crystal chimes: two void cords hanging from a gold cap, each threaded with cut crystal drops that grow smaller
      down the cord, in three segments that a spring swings at runtime (`SEAMLESS`, so no joint shows)

Crystal is drawn as a faceted, flat-shaded material: each cut face is its own plane in one of three tones (the lit
face, the body, the shade face), never a smooth gradient and never a glow or additive light (ART-8). Every crystal sits
in a dark edge, so it reads on the troops' star-white plates as on their void undersuits; and it is cut and set, so it
never reads as the raw crystal that grows from a Crystal Guard. No star shapes (the stun) and nothing circles the head.

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class), exactly as the earlier ages' kits, whose helpers it shares.

Colours keep the A11 rule: the lilac stays under 30% saturation, as the troops' own crystal; the void is darker than
any team tone; gold is the one small accent.
"""
import math

from ageborn_art.geometry import Geo
from kit_bronze import _p
from kit_medieval import _thick
from kit_modern import _poly
from kit_stone import Z0, tube  # noqa: F401  (Z0: render_kit reads it from the kit)

VOID = "#1E1630"        # the setting, the collar, the mast, the cords
CRYS_LT = "#F2ECFF"     # the lit face
CRYS = "#C9B6EE"        # the crystal's body (the troops' own lilac)
CRYS_DK = "#9C86C8"     # the shade face
CRYS_EDGE = "#5E4C86"   # the cut edge round each crystal, so it reads on star white
GOLD = "#D2A24C"        # the prongs, the band, the cap

MATERIAL_KINDS = {VOID: "polymer", CRYS_LT: "glass", CRYS: "glass", CRYS_DK: "glass", CRYS_EDGE: "glass",
                  GOLD: "gold"}


def _rot(pts, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(x * c - z * s, x * s + z * c) for (x, z) in pts]


def _move(pts, dx, dz):
    return [(x + dx, z + dz) for (x, z) in pts]


def _scale(pts, k):
    return [(x * k, z * k) for (x, z) in pts]


def _grow(pts, d):
    """A convex outline pushed out by about d from its centroid (enough for an edge or a setting)."""
    cx = sum(p[0] for p in pts) / len(pts)
    cz = sum(p[1] for p in pts) / len(pts)
    out = []
    for (x, z) in pts:
        dx, dz = x - cx, z - cz
        r = math.hypot(dx, dz) or 1.0
        out.append((x + dx / r * d, z + dz / r * d))
    return out


def _gem(rig, k, w, h, at=(0.0, 0.0), tilt=0.0, y=0.0, edge=0.45, waist=0.62, setting=None):
    """One cut crystal facing the camera: a long six-sided outline (a point at the top and the bottom, its widest at
    `waist` of the way up from the bottom), w by h lu, cut into four faces: the left two lit and body, the right two
    body and shade, with a pale table line down the middle. A dark cut edge round it; with `setting`, a void setting
    that much wider behind it."""
    hw, top, bot = w / 2, h / 2, -h / 2
    zw = bot + h * waist                                   # the girdle's height
    zs = bot + h * (waist - 0.34)
    outline = [(0.0, top), (-hw, zw), (-hw * 0.72, zs), (0.0, bot), (hw * 0.72, zs), (hw, zw)]
    outline = _move(_rot(outline, tilt), *at)

    def P(pts):
        return _scale(_move(_rot(pts, tilt), *at), k)

    if setting:
        g = _thick(_poly(Geo(), _scale(_grow(outline, setting), k), (y + 0.75) * k), 0.35 * k)
        rig.part("root", g, VOID, outline=0, highlight=False)
    g = _poly(Geo(), _scale(_grow(outline, edge), k), y * k)
    rig.part("root", g, CRYS_EDGE, outline=0, highlight=False)
    yf = (y - 0.3) * k
    faces = (
        ([(0.0, top), (-hw, zw), (0.0, zw - h * 0.08)], CRYS_LT),           # upper left: the lit face
        ([(0.0, top), (0.0, zw - h * 0.08), (hw, zw)], CRYS),               # upper right
        ([(-hw, zw), (-hw * 0.72, zs), (0.0, bot), (0.0, zw - h * 0.08)], CRYS),     # lower left
        ([(0.0, zw - h * 0.08), (0.0, bot), (hw * 0.72, zs), (hw, zw)], CRYS_DK),    # lower right: the shade face
    )
    for pts, col in faces:
        rig.part("root", _poly(Geo(), P(pts), yf), col, outline=0, highlight=False)
    g = Geo()                                              # the table glint: a short pale line on the lit face
    (ax, az), (bx, bz) = P([(-hw * 0.42, zw + h * 0.05), (-hw * 0.1, top - h * 0.16)])
    tube(g, [_p(ax, az, yf - 0.25 * k), _p(bx, bz, yf - 0.25 * k)], [0.26 * k, 0.2 * k], segs=6)
    rig.part("root", g, "#FFFFFF", outline=0, highlight=False)
    return outline


# -- L4: the crystal stud ---------------------------------------------------------------------------------------------
def stud(rig, k):
    """A crystal stud, about 8 lu tall at k = 1: a long cut crystal standing a little tilted in a dark void setting,
    with a gold prong at its top and bottom tips."""
    tilt = -12.0
    _gem(rig, k, 4.6, 7.2, tilt=tilt, y=-0.4, edge=0.4, setting=1.0)
    g = Geo()
    for (x, z) in _rot([(0.0, 3.75), (0.0, -3.75)], tilt):
        g.sphere(_p(x * k, z * k, -1.1 * k), 0.62 * k, cuts=2)
    rig.part("root", g, GOLD, finish="metal", outline=0)


# -- L7: crystal shards, and the spire --------------------------------------------------------------------------------
def _collar(rig, k, w=5.2):
    g = Geo()
    g.blob(_p(0.0, 0.3 * k, 0.4 * k), (w / 2 * k, 1.0 * k, 1.0 * k), p=2.4)
    rig.part("root", g, VOID, outline=0)
    g = Geo()
    g.blob(_p(0.0, 0.45 * k, -0.35 * k), (w / 2 * 0.86 * k, 0.32 * k, 0.6 * k), p=2.4)
    rig.part("root", g, GOLD, finish="metal", outline=0)


def shards(rig, k):
    """Crystal shards, about 13 lu tall at k = 1: three cut crystal prisms growing from a void collar with a gold
    band, fanned up and back, the middle one tallest (the back one drawn first, so the front one overlaps it)."""
    # (w, h, centre x, centre z, tilt, y): tilt is counter-clockwise, so a positive tilt leans the tip back (-x)
    for (w, h, cx, cz, tilt, y) in ((3.0, 8.2, -2.6, 4.5, 34.0, 0.2),
                                    (3.0, 7.0, 2.3, 4.0, -18.0, -0.9),
                                    (3.8, 12.0, -0.5, 6.6, 12.0, -0.45)):
        _gem(rig, k, w, h, at=(cx, cz), tilt=tilt, y=y, edge=0.42, waist=0.55)
    _collar(rig, k)


def spire(rig, k):
    """The second form, about 13 lu tall at k = 1: a slim void mast with a gold band and on it one tall cut crystal
    spire leaning a little back."""
    g = Geo()
    g.capsule(_p(0.0, 0.0, 0.0), _p(-0.3 * k, 3.6 * k, 0.0), 0.65 * k, 0.55 * k, segs=8, rings=2)
    rig.part("root", g, VOID, outline=0)
    _gem(rig, k, 4.2, 10.0, at=(-1.2, 8.6), tilt=8.0, y=-0.45, edge=0.42, waist=0.5)
    _collar(rig, k, w=3.4)


# -- L10: the crystal chimes, in three seamless segments ----------------------------------------------------------
TASSEL_LEN = (5.0, 7.0, 7.0)
SEAMLESS = {"chimes": 1.0}
_LEN = sum(TASSEL_LEN)
_OVER = 0.6
# the drops on each cord: (s, w, h) at s lu down the cord, centred there; the far cord's sit between the near cord's
_DROPS = {0: ((7.6, 2.9, 5.6), (14.4, 2.6, 5.0)), 1: ((4.4, 3.2, 5.8), (10.9, 3.0, 5.8), (16.6, 2.7, 5.0))}


def _cord_x(s, which):
    """Cord `which` (0 the far one, 1 the near one): its x at s lu down, the two parting a little as they fall and
    both trailing back, so neither swings in front of the face."""
    f = (max(0.0, s) / _LEN) ** 1.1
    return -1.2 - 2.4 * f if which == 0 else 1.0 - 0.5 * f


def _chimes_seg(rig, k, si):
    tops = [0.0, TASSEL_LEN[0], TASSEL_LEN[0] + TASSEL_LEN[1]]
    s_top = tops[si]
    s_end = s_top + TASSEL_LEN[si]
    s0 = s_top - (SEAMLESS["chimes"] if si else 0.2)
    s1 = min(_LEN, s_end + (_OVER if si < 2 else 0.0))
    for which, y in ((0, 0.6), (1, -0.4)):
        drops = _DROPS[which]
        last = drops[-1][0] - drops[-1][2] / 2          # the cord ends inside the last drop
        a, b_ = max(s0, 0.0), min(s1, last + 0.5)
        if b_ > a:                                     # the cord
            n = max(2, int((b_ - a) / 1.0) + 1)
            pts = [_p(_cord_x(a + (b_ - a) * i / (n - 1), which) * k, -(a + (b_ - a) * i / (n - 1) - s_top) * k,
                      (y + 0.3) * k) for i in range(n)]
            g = Geo()
            tube(g, pts, [0.28 * k] * n, segs=6)
            rig.part("root", g, VOID, outline=0)
        for (s, w, h) in drops:                       # a drop belongs to the segment its centre hangs in
            if s_top <= s < s_end or (si == 2 and s >= s_end):
                # each drop hangs straight below the cord, tilted along it
                ds = 0.6
                slope = (_cord_x(s + ds, which) - _cord_x(s - ds, which)) / (2 * ds)
                tilt = -math.degrees(math.atan(slope))
                _gem(rig, k, w, h, at=(_cord_x(s, which), -(s - s_top)), tilt=tilt, y=y - 0.2, edge=0.4,
                     waist=0.6)
                g = Geo()                              # its gold cap where the cord meets it
                cx, cz = _cord_x(s - h / 2, which), -(s - h / 2 - s_top)
                g.sphere(_p(cx * k, cz * k, (y - 0.7) * k), 0.42 * k, cuts=2)
                rig.part("root", g, GOLD, finish="metal", outline=0)
    if si == 0:                                        # the cap at the root: a void knot and a gold bead on it
        g = Geo()
        g.blob(_p(0.0, -0.5 * k, -1.0 * k), (1.8 * k, 0.8 * k, 0.6 * k), p=2.4)
        rig.part("root", g, VOID, outline=0)
        g = Geo().sphere(_p(0.0, -0.5 * k, -1.7 * k), 0.75 * k, cuts=2)
        rig.part("root", g, GOLD, finish="metal", outline=0)


def chimes0(rig, k):
    _chimes_seg(rig, k, 0)


def chimes1(rig, k):
    _chimes_seg(rig, k, 1)


def chimes2(rig, k):
    _chimes_seg(rig, k, 2)


# -- the kit -------------------------------------------------------------------------------------------------------
PIECES = {
    "stud": (4, stud, 8.6, (1.0, 1.5), "thin"),
    "shards": (7, shards, 13.6, (1.0, 1.4, 2.0), "thin"),
    "spire": (7, spire, 13.8, (1.0, 1.4, 2.0), "thin"),
    "chimes": (10, (chimes0, chimes1, chimes2), 19.0, (1.0, 1.4, 2.0), "thin"),
}
BITS = {"stud": CRYS, "shards": CRYS, "spire": CRYS, "chimes": CRYS}
