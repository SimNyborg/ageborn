"""The Stone Age's level marks (P3 phase 1, `docs/design-history/p3-levels-you-can-see.md` 2.5 and 3): the pieces a
Stone troop wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's
marks page. How the Stone Age honours its fighters:

  L4  white clay war stripes, painted on thick: each stroke a white clay core on a darker clay edge (the wet rim of a
      finger's drag), with the kit's thin ink line round the whole token so it reads on light skin and team cloth
      alike at DPR 2 (review round 1: unlined thin paint vanished); the second form, for a troop that already wears
      painted bands (the Pelt Rager), a row of clay fingertip dots
  L7  a mammoth-ivory crescent tied in the hair with a hide thong (a beast, the Elk included, wears it strapped on
      its brow; the Drum Shaman, whose headdress is ivory already, wears it standing behind his back); the second form, for a troop whose own gear already shows an ivory crescent
      (the Hide Shield's shield emblem is a tusk), two ivory pins splayed in a V and bound at the root
  L10 hide tassels hanging from the crescent (or the troop's harness), each a thong, an amber bead (the age's small
      gold accent: amber is the Stone Age's gold) and a fringed tuft, in three segments that a spring swings at runtime

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class). The anchor is the point that sits on the spot: the crescent's
and the pins' binding, a tassel segment's top, a token's middle.

Colours keep the A11 rule: ivory, clay white, hide and leather stay neutral and low in saturation; the amber bead is
the one accent (a gold-like kind, a few pixels).
"""
import math

from mathutils import Matrix, Vector

from ageborn_art.geometry import Geo

Z0 = 60.0   # every piece is built this high above the feet: the dirt bands of the detail standard never reach it

IVORY = "#EFE4C6"       # mammoth ivory: warm cream, a shade warmer than the troops' bone (#F0E6CC)
IVORY_DK = "#CDBB92"    # its growth rings (incised bands near the tips)
CLAY = "#ECE6D8"        # white clay paint, a dry chalky off-white
CLAY_DK = "#A89A80"     # its wet rim: a darker clay edge round every stroke and dot (reads on light skin)
THONG = "#7A5C45"       # a hide thong, darker than the troops' leather so it reads against hair and pelt
THONG_LT = "#8C6E55"
HIDE = "#CBAC84"        # the tassels' fringed hide tuft (light: it must read against dark hair)
HIDE_LT = "#E0C7A0"     # its middle strips
HIDE_DK = "#A58662"     # its outer strips
AMBER = "#C98A2E"       # an amber bead (the accent)

MATERIAL_KINDS = {IVORY: "bone", IVORY_DK: "bone", CLAY: "ceramic", CLAY_DK: "ceramic", THONG: "leather", THONG_LT: "leather",
                  HIDE: "hide", HIDE_LT: "hide", HIDE_DK: "hide", AMBER: "gold"}


def _p(x, z, y=0.0):
    return (x, y, Z0 + z)


def tube(g, pts, radii, segs=12):
    """A closed tube along `pts` (character space) with a radius per point; the ends taper to the radii given (0 for
    a point). Smooth-shaded."""
    verts, faces, rings = [], [], []
    n = len(pts)
    for i, (p, r) in enumerate(zip(pts, radii)):
        p = Vector(p)
        a = Vector(pts[min(n - 1, i + 1)]) - Vector(pts[max(0, i - 1)])
        t = a.normalized()
        ref = Vector((0.0, 1.0, 0.0)) if abs(t.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        u = t.cross(ref).normalized()
        v = t.cross(u).normalized()
        if r < 1e-4:
            rings.append([len(verts)])
            verts.append(tuple(p))
            continue
        ring = []
        for k in range(segs):
            ang = 2 * math.pi * k / segs
            ring.append(len(verts))
            verts.append(tuple(p + (u * math.cos(ang) + v * math.sin(ang)) * r))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for k in range(segs):
            j = (k + 1) % segs
            ai, aj = (a[0], a[0]) if len(a) == 1 else (a[k], a[j])
            bi, bj = (b[0], b[0]) if len(b) == 1 else (b[k], b[j])
            quad = []
            for q in (ai, aj, bj, bi):
                if q not in quad:
                    quad.append(q)
            if len(quad) >= 3:
                faces.append(quad)
    if len(rings[0]) > 1:
        faces.append(list(reversed(rings[0])))
    if len(rings[-1]) > 1:
        faces.append(list(rings[-1]))
    g._add(verts, faces, Matrix.Identity(4))
    return g


def _arc(cx, cz, r, a0, a1, n, y=0.0):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), y,
             Z0 + cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]


def _taper(n, peak, end=0.0, power=0.8):
    """Radii along a horn: thin at both tips, `peak` at the middle."""
    return [end + (peak - end) * (math.sin(math.pi * i / (n - 1)) ** power) for i in range(n)]


def _wrap(g, centre, axis, r, width=1.0, n=2, gap=1.1):
    """`n` thong wraps round a rod of radius `r` at `centre`, along `axis` (character space)."""
    c = Vector(centre)
    ax = Vector(axis).normalized()
    for i in range(n):
        o = c + ax * ((i - (n - 1) / 2) * gap)
        g.lathe([(r * 0.92, -width / 2), (r + 0.55, -width * 0.3), (r + 0.55, width * 0.3), (r * 0.92, width / 2)],
                tuple(o - ax * 0.0), tuple(o + ax), segs=12)


# -- L7: the ivory crescent -------------------------------------------------------------------------------------
def crescent(rig, k):
    """A mammoth-ivory crescent, horns up, about 12 lu across at k = 1, tied at its root with two thong wraps and a
    knot whose two ends hang down (the anchor is the knot)."""
    R = 5.4 * k
    n = 21
    # the arc's lowest point sits 2.2 lu above the knot (the wraps sit on it, the knot under them)
    pts = _arc(0.0, 2.2 * k + R, R, 198.0, 342.0, n)
    rad = _taper(n, 1.75 * k, end=0.18 * k, power=0.75)
    g = tube(Geo(), pts, rad, segs=14)
    rig.part("root", g, IVORY, finish="gloss")
    # growth rings near each horn's tip (incised, 1 lu)
    g = Geo()
    for i in (4, n - 5):
        p = Vector(pts[i])
        t = (Vector(pts[i + 1]) - Vector(pts[i - 1])).normalized()
        g.lathe([(rad[i] + 0.08, -0.45), (rad[i] + 0.16, 0.0), (rad[i] + 0.08, 0.45)], tuple(p), tuple(p + t), segs=12)
    rig.part("root", g, IVORY_DK, outline=0, highlight=False)
    # the thong: two wraps round the crescent's root, a knot under it and two short ends
    mid = Vector(pts[n // 2])
    g = Geo()
    _wrap(g, mid, (1.0, 0.0, 0.0), rad[n // 2], width=0.95 * k, n=2, gap=1.15 * k)
    rig.part("root", g, THONG, outline=0.6)
    g = Geo()
    g.blob(_p(0.0, 0.9 * k, -0.2), (1.05 * k, 0.9 * k, 0.95 * k), p=2.2)
    tube(g, [_p(-0.3 * k, 0.6 * k), _p(-1.0 * k, -0.6 * k), _p(-1.4 * k, -1.8 * k)], [0.5 * k, 0.42 * k, 0.3 * k])
    tube(g, [_p(0.4 * k, 0.6 * k), _p(1.2 * k, -0.4 * k), _p(1.8 * k, -1.4 * k)], [0.5 * k, 0.42 * k, 0.3 * k])
    rig.part("root", g, THONG_LT, outline=0.6)


def pins(rig, k):
    """Two mammoth-ivory pins splayed in a V (about 11 lu tall at k = 1), bound at the root with a thong (the anchor)."""
    g = Geo()
    for side in (-1, 1):
        a = math.radians(90 - side * 21)
        base = Vector(_p(side * 0.5 * k, 1.2 * k))
        tip = base + Vector((math.cos(a), 0.0, math.sin(a))) * (10.4 * k)
        n = 9
        pts = [tuple(base + (tip - base) * (i / (n - 1))) for i in range(n)]
        rad = [max(0.15 * k, 1.3 * k * (1 - (i / (n - 1)) ** 1.35)) for i in range(n)]
        rad[0] = 0.0
        tube(g, pts, rad, segs=12)
    rig.part("root", g, IVORY, finish="gloss")
    g = Geo()
    for side in (-1, 1):
        a = math.radians(90 - side * 21)
        d = Vector((math.cos(a), 0.0, math.sin(a)))
        for f in (0.6, 0.72):
            c = Vector(_p(side * 0.5 * k, 1.2 * k)) + d * (10.4 * k * f)
            g.lathe([(1.3 * k * (1 - f ** 1.35) + 0.1, -0.35), (1.3 * k * (1 - f ** 1.35) + 0.2, 0.0),
                     (1.3 * k * (1 - f ** 1.35) + 0.1, 0.35)], tuple(c), tuple(c + d), segs=10)
    rig.part("root", g, IVORY_DK, outline=0, highlight=False)
    g = Geo()
    _wrap(g, _p(0.0, 2.4 * k), (0.0, 0.0, 1.0), 1.7 * k, width=0.95 * k, n=2, gap=1.15 * k)
    rig.part("root", g, THONG, outline=0.6)
    g = Geo()
    g.blob(_p(0.0, 0.8 * k, -0.2), (1.1 * k, 0.9 * k, 0.9 * k), p=2.2)
    tube(g, [_p(0.4 * k, 0.4 * k), _p(1.4 * k, -0.8 * k)], [0.48 * k, 0.32 * k])
    rig.part("root", g, THONG_LT, outline=0.6)


# -- L4: clay war stripes ---------------------------------------------------------------------------------------
def _stroke(g, x0, z0, x1, z1, w, y=-0.3, flat=0.22):
    """A painted clay stroke from (x0, z0) to (x1, z1), `w` wide, a flat lens of paint facing the camera, its two
    ends drawn out thin like the end of a finger's drag."""
    n = 9
    pts = [(x0 + (x1 - x0) * i / (n - 1), y, Z0 + z0 + (z1 - z0) * i / (n - 1)) for i in range(n)]
    g2 = Geo()
    rad = [w / 2 * (0.35 + 0.65 * math.sin(math.pi * i / (n - 1)) ** 0.5) for i in range(n)]
    rad[0] *= 0.6
    rad[-1] *= 0.6
    tube(g2, pts, rad, segs=10)
    # flatten toward the camera: paint, not a rope
    for v in g2.bm.verts:
        v.co.y = y + (v.co.y - y) * flat
    g.bm.from_mesh(_tmp_mesh(g2))


def _tmp_mesh(g):
    import bpy
    me = bpy.data.meshes.new("_mk_tmp")
    g.bm.to_mesh(me)
    return me


RIM = 0.5    # the darker clay edge's width round a stroke or a dot, at k = 1 (lu)


def _painted(rig, k, strokes, dots_=()):
    """Clay paint: every stroke (x0, z0, x1, z1, w) and dot (x, z, r) twice, a darker clay rim behind and the white
    clay core in front of it (both flat toward the camera, no lines between them; the piece's outer ink line comes
    from the kit's thin outline)."""
    # nearly flat lenses, the core well in front of the rim at every size class (a thick rim lens hid the core)
    for col, grow, y in ((CLAY_DK, 1.0, -0.1), (CLAY, 0.0, -0.1 - 0.6 * k)):
        g = Geo()
        for (x0, z0, x1, z1, w) in strokes:
            _stroke(g, x0, z0, x1, z1, w + 2 * RIM * k * grow, y=y, flat=0.08)
        for (x, z, r) in dots_:
            rr = r + RIM * k * grow
            g.blob((x, y, Z0 + z), (rr, 0.12 * k, rr * 0.95), p=2.0, cuts=4)
        rig.part("root", g, col, outline=0, highlight=False)


def stripes(rig, k):
    """Three white clay war stripes, about 8 lu across at k = 1: thick level bands drawn across the body with three
    fingers, each a little shorter than the one above (never slanted in parallel: three slanted strokes read as claw
    marks, the damage language)."""
    w = 1.9 * k
    strokes = []
    for dz, ln, dx in ((2.9, 7.6, 0.0), (0.0, 7.0, 0.3), (-2.9, 6.2, 0.6)):
        z = dz * k
        h = ln * k / 2
        strokes.append((-h + dx * k, z + 0.25 * k, h + dx * k, z - 0.25 * k, w))
    _painted(rig, k, strokes)


def stripes_long(rig, k):
    """Three long clay stripes for a beast's flank or a Legendary's hide, about 12 lu at k = 1, drawn in a gentle
    sweep (a hand dragged along the coat)."""
    w = 2.4 * k
    strokes = [(-5.6 * k, dz * k - 0.5 * k, 5.8 * k, dz * k + 0.6 * k - 0.25 * k * i, w)
               for i, dz in enumerate((-3.6, 0.0, 3.6))]
    _painted(rig, k, strokes)


def dots(rig, k):
    """A row of five clay fingertip dots in a gentle arc, about 9 lu at k = 1 (the second form)."""
    ds = []
    for i in range(5):
        t = (i - 2) / 2.0
        ds.append((t * 3.7 * k, -1.2 * k * t * t + 0.5 * k, (1.35 if i % 2 == 0 else 1.2) * k))
    _painted(rig, k, (), ds)


# -- L10: hide tassels, in three segments -------------------------------------------------------------------------
# Each segment hangs from its own top (its anchor); `TASSEL_LEN` is the distance from a segment's top to the next
# segment's top at k = 1, so the runtime chains them. Lengths in lu: 3.4 + 3.6 + the tuft's 9.0 = 16. The tuft is the
# part that reads at game scale (a light fan of strips against hair, hide or sky), so it gets most of the length; the
# thong above it stays a thin cord (a fat dark cord read as a stick in the first review).
TASSEL_LEN = (3.4, 3.6, 9.0)


def tassel0(rig, k):
    """The tassel's top: a thin thong knotted to the crescent's horn (or the harness), hanging 3.4 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    tube(g, [_p(0.0, 0.0), _p(0.12 * k, -L * 0.5), _p(0.0, -L - 0.4 * k)], [0.42 * k, 0.4 * k, 0.4 * k])
    rig.part("root", g, THONG_LT, outline=0)
    g = Geo()
    g.blob(_p(0.0, 0.0, -0.1), (0.75 * k, 0.6 * k, 0.65 * k), p=2.2)
    rig.part("root", g, THONG, outline=0.5)


def tassel1(rig, k):
    """The middle: an amber bead threaded on the thong (the accent), the thong running on below it."""
    L = TASSEL_LEN[1] * k
    g = Geo()
    tube(g, [_p(0.0, 0.4 * k), _p(0.0, -L * 0.5), _p(0.0, -L - 0.4 * k)], [0.4 * k, 0.4 * k, 0.4 * k])
    rig.part("root", g, THONG_LT, outline=0)
    g = Geo()
    g.blob(_p(0.0, -1.5 * k, -0.2), (1.5 * k, 1.35 * k, 1.55 * k), p=2.1)
    rig.part("root", g, AMBER, finish="gloss", outline=0.3)


def tassel2(rig, k):
    """The tuft: a dark wrap and five fringed hide strips fanning out below it, 9 lu long, the outer ones shorter and
    a shade darker (the fan's form at game scale), the middle ones the light hide."""
    L = TASSEL_LEN[2] * k
    strips = ((-2.0, 0.80, 0.55, HIDE_DK), (-1.0, 0.94, 0.66, HIDE), (0.0, 1.0, 0.72, HIDE_LT),
              (1.0, 0.92, 0.66, HIDE), (2.0, 0.78, 0.55, HIDE_DK))
    for dx, ln, w, col in strips:
        g = Geo()
        tube(g, [_p(dx * 0.22 * k, -0.7 * k), _p(dx * 0.55 * k, -L * 0.45), _p(dx * 0.95 * k, -L * ln)],
             [w * k, w * 0.92 * k, w * 0.4 * k], segs=10)
        rig.part("root", g, col, outline=0)
    g = Geo()
    g.blob(_p(0.0, -0.3 * k, -0.15), (1.15 * k, 0.9 * k, 0.95 * k), p=2.4)
    rig.part("root", g, THONG, outline=0.5)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "stripes": (4, stripes, 8.0, (1.0, 1.6, 2.4), "thin"),
    "stripes_long": (4, stripes_long, 12.0, (1.0, 1.6), "thin"),
    "dots": (4, dots, 9.0, (1.0, 1.6), "thin"),
    "crescent": (7, crescent, 12.0, (1.0, 1.5, 2.2), True),
    "pins": (7, pins, 11.0, (1.0, 1.5), True),
    "tassel": (10, (tassel0, tassel1, tassel2), 16.0, (1.0, 1.5, 2.1), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on at a level-up (its material: clay flakes, ivory chips, hide)
BITS = {"stripes": CLAY, "stripes_long": CLAY, "dots": CLAY, "crescent": IVORY, "pins": IVORY, "tassel": HIDE}
