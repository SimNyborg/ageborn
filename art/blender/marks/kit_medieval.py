"""The Medieval Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces a Medieval
troop wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the age's marks
page. The age honours its fighters the way the lists honour a champion:

  L4  a favour tied to the arm: a lady's silk kerchief knotted round the sleeve, two short tails hanging from the
      knot, a deep green embroidered border and the kit's thin ink line so it reads on mail, cloth and team surcoats
      at DPR 2; the second form, for a beast's harness or a machine's beam, the same kerchief tied with longer tails
  L7  a tournament crest on the helm: the realm's bear paw (the parchment paw on every Medieval shield) carved in
      the round and raised on a twisted torse (the roll of cloth that ties a crest to a helm), brown fur, cream pads
      turned to the viewer and gold claws; never a team colour and never soft, so it never reads as a second plume; a
      knight whose helm already carries a big team plume wears it on his mount's chanfron, as jousting horses did
  L10 heraldic mantling: the dagged cloth that falls from the back of the helm, oxblood outside, its cream lining
      turned out in scallops down both cut edges, narrowing to a curled point with a small gold tassel, broad enough
      to read as cloth at 1x (never a cord), in three segments that a spring swings at runtime, leaning back off the
      head

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class), exactly as `kit_stone.py` and `kit_bronze.py`, whose helpers
it shares.

Colours keep the A11 rule: cream silk, the carved fur, the pads and the cream lining are neutral, the green border
and the oxblood cloth darker than any team tone; gold is the one accent (the claws and the wrist band, the knot's bead
and the mantling's tassel, a few pixels).
"""
import math

from ageborn_art.geometry import Geo
from kit_bronze import _band, _leaf, _p
from kit_stone import Z0, tube

SILK = "#EFE6D2"        # the favour's cream silk
SILK_DK = "#CDBF9F"     # its shaded tail
BORDER = "#3F6B52"      # the favour's embroidered border, a deep green (darker than every team tone)
CARVE = "#8A6A4E"       # the crest's carved and painted bear fur, a warm brown
CARVE_DK = "#634B39"    # its shaded far side
PAD = "#EFE3C6"         # the paw's pads, the parchment of the realm's emblem
MANTLE = "#7A2A2A"      # the mantling's oxblood cloth (and the torse's dark turns)
MANTLE_DK = "#561D20"   # its shaded fold
LINING = "#EBE0C8"      # the mantling's cream lining (and the torse's light turns)
GOLD = "#D8AE4A"        # the quill lines, the knot's bead, the tassel (the accent)

MATERIAL_KINDS = {SILK: "cloth", SILK_DK: "cloth", BORDER: "cloth", CARVE: "wood", CARVE_DK: "wood", PAD: "wood",
                  MANTLE: "cloth", MANTLE_DK: "cloth", LINING: "cloth", GOLD: "gold"}


def _flatten(g, y, f=0.35):
    for v in g.bm.verts:
        v.co.y = y + (v.co.y - y) * f


# -- L4: the favour ----------------------------------------------------------------------------------------------
def _favour(rig, k, span, tail):
    """A kerchief knotted round a sleeve (or a beam): the band across, seen face on and bowed a little, a knot at its
    middle and two tails hanging from it, each with a green border near its end."""
    g = Geo()
    n = 9
    pts = [_p((-span / 2 + span * i / (n - 1)) * k, -0.5 * k * math.sin(math.pi * i / (n - 1)), 0.1) for i in range(n)]
    tube(g, pts, [1.3 * k] * n, segs=10)
    _flatten(g, 0.1)
    rig.part("root", g, SILK, outline=0, highlight=False)
    g = Geo()                                       # the band's green edge along its lower side
    tube(g, [(x, y - 0.25, z - 1.0 * k) for (x, y, z) in pts], [0.42 * k] * n, segs=8)
    _flatten(g, -0.15)
    rig.part("root", g, BORDER, outline=0, highlight=False)
    # the tails: from the knot, hanging and splayed, the near one lighter
    for s, col, ln in ((-1, SILK_DK, tail * 0.85), (1, SILK, tail)):
        g = Geo()
        x0, z0 = 0.3 * s * k, -0.8 * k
        x1, z1 = (0.3 + 1.5 * s) * k, -0.8 * k - ln * k
        _band(g, x0, z0, x1, z1, 1.9 * k, y=-0.5 - 0.2 * (s > 0), twist=0.6)
        rig.part("root", g, col, outline=0)
        g = Geo()
        t = 0.8
        cx, cz = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
        _band(g, cx - 0.98 * k, cz + 0.05 * s * k, cx + 0.98 * k, cz - 0.05 * s * k, 0.6 * k, y=-0.75 - 0.2 * (s > 0))
        rig.part("root", g, BORDER, outline=0)
    g = Geo()                                       # the knot, and a gold bead sewn on it
    g.blob(_p(0.0, -0.4 * k, -0.9), (1.55 * k, 0.7 * k, 1.4 * k), p=2.2)
    rig.part("root", g, SILK, outline=0.5)
    g = Geo().sphere(_p(0.2 * k, -0.35 * k, -1.6), 0.5 * k, cuts=2)
    rig.part("root", g, GOLD, finish="metal", outline=0)


def favour(rig, k):
    """A favour tied round the arm, about 8 lu across its band and tails at k = 1: a thick band, a big knot and broad
    tails, so it reads at 1x on steel as well as on cloth."""
    _favour(rig, k, 5.4, 3.2)


def favour_long(rig, k):
    """The second form, for a beast's harness or a machine's beam: the same kerchief, its tails long, 12 lu."""
    _favour(rig, k, 7.0, 7.4)


# -- L7: the tournament crest ---------------------------------------------------------------------------------------
def _torse(rig, k, w=5.0, z=0.8):
    """The twisted roll that ties a crest to a helm: oxblood and cream turns, w lu long."""
    n = 6
    for which, col in ((0, MANTLE), (1, LINING)):
        g = Geo()
        for i in range(n):
            if i % 2 != which:
                continue
            x = (-w / 2 + w * (i + 0.5) / n) * k
            g.blob(_p(x, z * k, -0.2), (w / n * 0.62 * k, 1.0 * k, 0.85 * k), p=2.2, rot=(0.0, -28.0, 0.0))
        rig.part("root", g, col, outline=0.5)


def crest(rig, k):
    """The realm's bear paw raised on a torse, about 14 lu tall at k = 1: a carved and painted forearm leaning a
    little forward, the paw turned to show its cream pads to the viewer (the parchment paw on every Medieval shield,
    here in the round), four gold claws over the toes and a gold band at the wrist. A solid shape with toes, so it
    never reads as a soft plume or a flag."""
    lean = 10.0                                     # degrees forward (toward +x)
    sl = math.sin(math.radians(lean))

    def at(x, z):                                   # a point up the leaning forearm
        return (x + z * sl, z)

    g = Geo()                                       # the forearm, a carved stub rising from the torse
    pts = [at(0.0, 1.0 * k), at(0.0, 3.0 * k), at(0.1 * k, 5.2 * k)]
    tube(g, [_p(x, z, 0.0) for (x, z) in pts], [2.0 * k, 2.1 * k, 2.5 * k], segs=12)
    rig.part("root", g, CARVE, outline=0)
    cx, cz = at(0.15 * k, 8.4 * k)
    g = Geo()                                       # the paw, a broad mitt
    g.blob(_p(cx, cz, 0.0), (4.5 * k, 2.4 * k, 3.9 * k), p=2.4, rot=(0.0, -lean, 0.0))
    rig.part("root", g, CARVE, outline=0)
    g = Geo()                                       # the shaded back edge of the mitt (the far side's fur)
    g.blob(_p(cx - 0.9 * k, cz - 0.2 * k, 0.9), (4.2 * k, 1.6 * k, 3.7 * k), p=2.4, rot=(0.0, -lean, 0.0))
    rig.part("root", g, CARVE_DK, outline=0, highlight=False)
    g = Geo()                                       # the pads: the palm pad and four toes over it, facing the camera
    g.blob(_p(cx, cz - 1.1 * k, -2.1 * k), (2.7 * k, 0.5 * k, 1.95 * k), p=2.0, rot=(0.0, -lean, 0.0))
    toes = []
    for a, r in ((152, 0.92), (114, 1.05), (66, 1.05), (28, 0.92)):
        u = math.cos(math.radians(a + lean)) * 3.15 * k
        v = math.sin(math.radians(a + lean)) * 2.5 * k + 1.0 * k
        toes.append((cx + u, cz + v, a + lean))
        g.blob(_p(cx + u, cz + v, -2.0 * k), (1.1 * k * r, 0.45 * k, 1.2 * k * r), p=2.0)
    rig.part("root", g, PAD, outline=0)
    g = Geo()                                       # four gold claws over the toes
    for (x, z, a) in toes:
        dx, dz = math.cos(math.radians(a)), math.sin(math.radians(a))
        g.blob(_p(x + dx * 1.65 * k, z + dz * 1.65 * k, -1.2 * k), (0.5 * k, 0.45 * k, 0.95 * k), p=2.0,
               rot=(0.0, 90.0 - a, 0.0))
    rig.part("root", g, GOLD, finish="metal", outline=0)
    g = Geo()                                       # the gold band round the wrist
    bx, bz = at(0.05 * k, 4.4 * k)
    g.blob(_p(bx, bz, 0.0), (2.6 * k, 2.5 * k, 0.6 * k), p=2.4, rot=(0.0, -lean, 0.0))
    rig.part("root", g, GOLD, finish="metal", outline=0)
    _torse(rig, k)


# -- L10: the mantling, in three segments ----------------------------------------------------------------------------
# As Stone's tassel: each segment hangs from its own top; lengths in lu at k = 1: 3.0 + 6.0 + the point's 7.0 = 16.
# Unlike a tassel it is broad (4 lu at the top, 6 at its widest) with cream scallops down both edges, so it reads as
# cloth at 1x, never as a cord.
TASSEL_LEN = (3.0, 6.0, 7.0)


def _cloth(g, x0, w0, x1, w1, z0, z1, y=0.0, n=6):
    """A flat cloth panel facing the camera: centred on x0 and w0 wide at z0, on x1 and w1 wide at z1 (z1 < z0),
    its sides gently bowed."""
    verts, faces = [], []
    for i in range(n):
        t = i / (n - 1)
        cx, w, z = x0 + (x1 - x0) * t, w0 + (w1 - w0) * t, z0 + (z1 - z0) * t
        bow = 0.12 * w * math.sin(math.pi * t)
        for sx in (-1, 1):
            verts.append((cx + sx * (w / 2 + bow), y, Z0 + z))
    for i in range(n - 1):
        a, b_, c, d = 2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2
        faces.append((a, b_, c, d))
    m = g.bm
    vs = [m.verts.new(v) for v in verts]
    for f in faces:
        m.faces.new([vs[j] for j in f])
    return g


def _thick(g, d=0.5):
    """Gives a flat panel a little depth toward the viewer so the outline and the shading read."""
    import bmesh
    m = g.bm
    r = bmesh.ops.extrude_face_region(m, geom=list(m.faces))
    for v in [e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y -= d
    return g


def _scallops(g, x0, w0, x1, w1, z0, z1, n, side, r, y):
    """A row of n small round scallops along one edge (side -1 the back, +1 the front) of a panel built by `_cloth`
    with the same arguments: the lining turned out along the cloth's cut edge."""
    for i in range(n):
        t = (i + 0.5) / n
        cx, w, z = x0 + (x1 - x0) * t, w0 + (w1 - w0) * t, z0 + (z1 - z0) * t
        bow = 0.12 * w * math.sin(math.pi * t)
        g.blob(_p(cx + side * (w / 2 + bow), z, y), (r, 0.35 * r, r * 1.15), p=2.0)


def mantling0(rig, k):
    """The top: the cloth gathered at the back of the helm, a roll of oxblood folds 4 lu wide, 3 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    _thick(_cloth(g, 0.0, 3.4 * k, -0.2 * k, 4.4 * k, 0.2 * k, -L - 0.6 * k))
    rig.part("root", g, MANTLE, outline=0)
    g = Geo()
    g.blob(_p(0.0, -0.2 * k, -0.9), (2.1 * k, 0.7 * k, 1.0 * k), p=2.3)
    rig.part("root", g, MANTLE_DK, outline=0.4)


def mantling1(rig, k):
    """The middle: the cloth widening as it falls, a shaded fold down it, its cream lining turned out in scallops
    along both cut edges, 6 lu."""
    L = TASSEL_LEN[1] * k
    pan = (-0.2 * k, 4.4 * k, -0.4 * k, 6.2 * k, 0.4 * k, -L - 0.6 * k)
    g = Geo()
    _scallops(g, *pan, 4, -1, 0.95 * k, 0.35)
    _scallops(g, *pan, 3, 1, 0.8 * k, 0.35)
    rig.part("root", g, LINING, outline=0)
    g = Geo()
    _thick(_cloth(g, *pan))
    rig.part("root", g, MANTLE, outline=0)
    g = Geo()
    _leaf(g, 0.5 * k, -L * 0.5, -86.0, L * 0.85, 0.75 * k, y=-0.8, depth=0.12 * k)
    rig.part("root", g, MANTLE_DK, outline=0, highlight=False)


def mantling2(rig, k):
    """The end: the cloth narrowing to a point that curls back, cream scallops down both cut edges, a small gold
    tassel at the tip, 7 lu."""
    L = TASSEL_LEN[2] * k
    pan = (-0.4 * k, 6.2 * k, -1.6 * k, 1.4 * k, 0.4 * k, -L * 0.86)
    g = Geo()
    _scallops(g, *pan, 4, -1, 0.9 * k, 0.35)
    _scallops(g, *pan, 3, 1, 0.75 * k, 0.35)
    rig.part("root", g, LINING, outline=0)
    g = Geo()
    _thick(_cloth(g, *pan))
    g.blob(_p(-2.2 * k, -L * 0.9, -0.25), (1.0 * k, 0.4 * k, 0.9 * k), p=2.0)     # the tip, curling back
    rig.part("root", g, MANTLE, outline=0)
    g = Geo()
    _leaf(g, -0.6 * k, -L * 0.36, -96.0, L * 0.55, 0.7 * k, y=-0.8, depth=0.12 * k)
    rig.part("root", g, MANTLE_DK, outline=0, highlight=False)
    g = Geo()
    g.blob(_p(-2.6 * k, -L - 0.4 * k, -1.0), (0.6 * k, 0.45 * k, 0.85 * k), p=2.0)
    rig.part("root", g, GOLD, finish="metal", outline=0.4)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "favour": (4, favour, 8.0, (1.0, 1.6), "thin"),
    "favour_long": (4, favour_long, 12.0, (1.0, 1.5), "thin"),
    "crest": (7, crest, 14.0, (1.0, 1.4, 2.0), "thin"),
    "mantling": (10, (mantling0, mantling1, mantling2), 16.0, (1.0, 1.5, 2.1), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on (silk, white paint chips, oxblood cloth)
BITS = {"favour": SILK, "favour_long": SILK, "crest": CARVE, "mantling": MANTLE}
