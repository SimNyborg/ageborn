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
from kit_bronze import _band, _p
from kit_stone import Z0, tube

SILK = "#EFE6D2"        # the favour's cream silk
SILK_DK = "#CDBF9F"     # its shaded tail
BORDER = "#203B2C"      # the favour's embroidered border and rim, a deep green (darker than every team tone)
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
# The kerchief is cream silk, so on light steel, white cloth or pale skin it would vanish: every part of it (the band,
# the knot and both tails) sits on a dark green rim at least 1 lu wide (the embroidered border, widened), so its
# outer edge always stands at least 40 luminance levels off the surface it is tied to (the Lv 4 rule).
RIM = 1.0       # the rim's width round every cream part (lu at k = 1)
RIM_Y = 1.2     # every rim lies behind every cream part (y away from the camera), so no rim crosses the silk


def _rimmed_band(rig, k, x0, z0, x1, z1, w, y, col, twist=0.0):
    """A cream band from (x0, z0) to (x1, z1), w lu wide, on a dark rim RIM lu wider all round, a little behind it."""
    dx, dz = x1 - x0, z1 - z0
    ln = math.hypot(dx, dz) or 1.0
    ux, uz = dx / ln * RIM * k, dz / ln * RIM * k
    g = Geo()
    _band(g, x0 - ux, z0 - uz, x1 + ux, z1 + uz, w + 2 * RIM * k, y=RIM_Y, twist=twist)
    rig.part("root", g, BORDER, outline=0, highlight=False)
    g = Geo()
    _band(g, x0, z0, x1, z1, w, y=y, twist=twist)
    rig.part("root", g, col, outline=0)


def _knot(rig, k, x, z, y=-0.4):
    """The knot on its rim, and the gold bead sewn on it."""
    g = Geo()
    g.blob(_p(x, z, RIM_Y), ((1.55 + RIM) * k, 0.3 * k, (1.4 + RIM) * k), p=2.2)
    rig.part("root", g, BORDER, outline=0, highlight=False)
    g = Geo()
    g.blob(_p(x, z, y), (1.55 * k, 0.7 * k, 1.4 * k), p=2.2)
    rig.part("root", g, SILK, outline=0)
    g = Geo().sphere(_p(x + 0.2 * k, z - 0.7 * k, y + 0.05), 0.5 * k, cuts=2)
    rig.part("root", g, GOLD, finish="metal", outline=0)


def favour(rig, k):
    """A favour tied round the arm, about 8 lu across its band and tails at k = 1: the band across the sleeve, a big
    knot at its middle and two broad tails hanging from it, splayed, every part on its dark rim."""
    span, tail = 5.2, 3.0
    _rimmed_band(rig, k, -span / 2 * k, 0.0, span / 2 * k, 0.0, 2.1 * k, 0.1, SILK)
    for s, col, ln in ((-1, SILK_DK, tail * 0.85), (1, SILK, tail)):
        x0, z0 = 0.3 * s * k, -0.8 * k
        x1, z1 = (0.3 + 1.5 * s) * k, -0.8 * k - ln * k
        _rimmed_band(rig, k, x0, z0, x1, z1, 2.0 * k, -0.5 - 0.25 * (s > 0), col, twist=0.6)
    _knot(rig, k, 0.0, -0.9 * k, y=-1.1)


def favour_long(rig, k):
    """The second form, for a beast's harness or a machine's beam, about 12.5 lu tall at k = 1: the kerchief looped
    round the beam (a narrow upright loop, the beam passing through it), knotted under it, its two long tails
    streaming back together (toward -x) and parting as they go, every part on its dark rim. Never a band across with
    tails under it, which reads as a "T", and never tails splayed evenly both ways, which reads as an awareness
    ribbon."""
    # the loop: an upright oval ring, 4.2 lu wide and 6.0 lu tall, on its rim, the beam showing through its middle
    n = 28
    for col, r, y in ((BORDER, 0.6 + 0.8, RIM_Y), (SILK, 0.6, 0.0)):
        g = Geo()
        pts = [_p(2.1 * k * math.sin(2 * math.pi * i / n), 0.6 * k + 3.0 * k * math.cos(2 * math.pi * i / n), y)
               for i in range(n + 1)]
        tube(g, pts, [r * k] * (n + 1), segs=8)
        _flatten(g, y)
        rig.part("root", g, col, outline=0, highlight=col != BORDER)
    # both tails stream back from the knot, the far one steeper and darker, each bent once so it flutters
    for col, ln, ang, bend, y in ((SILK_DK, 5.4, 14.0, 14.0, -0.6), (SILK, 6.2, 60.0, 12.0, -0.85)):
        x0, z0 = -0.3 * k, -2.7 * k
        a1 = math.radians(ang)
        xm, zm = x0 - math.sin(a1) * ln * 0.55 * k, z0 - math.cos(a1) * ln * 0.55 * k
        a2 = math.radians(ang + bend)
        x1, z1 = xm - math.sin(a2) * ln * 0.45 * k, zm - math.cos(a2) * ln * 0.45 * k
        _rimmed_band(rig, k, x0, z0, xm, zm, 1.5 * k, y, col, twist=0.4)
        _rimmed_band(rig, k, xm, zm, x1, z1, 1.35 * k, y - 0.05, col, twist=0.4)
    _knot(rig, k, 0.0, -2.5 * k, y=-1.2)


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
# As Stone's tassel: each segment hangs from its own top; lengths in lu at k = 1: 6.0 + 8.0 + the point's 8.0 = 22.
# One long, narrow strip of cloth (6.4 lu at the root, tapering to a point), never a short wide lobe: the front edge
# shows the cream lining as one continuous turned-back strip, the trailing edge is cut into three dags, a shaded fold
# runs down the middle and a small gold tassel hangs from the point. The shape is one outline sampled per segment; a
# lower segment reaches up over the one above it, and `render_kit` draws that overlap without the ink line
# (`SEAMLESS`), so at runtime the three sprites read as one cloth with no band at the joints.
TASSEL_LEN = (6.0, 8.0, 8.0)
SEAMLESS = {"mantling": 1.2}     # piece -> how far (lu at k = 1) a lower segment reaches over the one above it
_OVER = 0.7                      # how far a segment runs past its own bottom (under the next one's top)
_STEP = 0.25                     # the outline's sampling step down the cloth (lu)


def _front(s):
    """The front (lining) edge's x at s lu down the cloth: 3.2 at the root, tapering, sweeping back into the point."""
    s = max(0.0, s)
    if s <= 19.0:
        return 3.2 - 1.9 * (s / 19.0) ** 1.3
    t = min(1.0, (s - 19.0) / 3.0)
    return 1.3 - 2.9 * t ** 1.2


def _back_base(s):
    """The trailing edge's line before the dags are cut: -3.2 at the root, tapering."""
    return -3.2 + 1.6 * (max(0.0, s) / 22.0) ** 1.1


def _lining(s):
    """The lining strip's inner edge: about 1 lu inside the front edge, narrowing into the point."""
    return _front(s) - 1.05 * max(0.45, min(1.0, (22.0 - s) / 4.0))


def _cloth(g, x0, w0, x1, w1, z0, z1, y=0.0, n=6):
    """A flat cloth panel facing the camera: centred on x0 and w0 wide at z0, on x1 and w1 wide at z1 (z1 < z0),
    its sides gently bowed (Gunpowder's sash is built from it)."""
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


def _back(s):
    """The trailing edge's x: the base line, cut into three dags (rounded tongues) from 8 lu down."""
    base = _back_base(s)
    if 8.0 <= s <= 20.0:
        # three dags, 4 lu each, pointing back and down: going down the cloth the edge swings out to a rounded tip,
        # then cuts straight back in to the next notch
        u = (s - 8.0) / 4.0
        f = u - math.floor(u)
        if f < 0.72:
            out = math.sin(0.5 * math.pi * f / 0.72) ** 1.4
        else:
            out = math.cos(0.5 * math.pi * (f - 0.72) / 0.28) ** 0.6
        base = base + 1.7 - 2.3 * out             # a notch cuts 1.7 lu in, a dag's tip stands 0.6 lu out
    if s > 21.0:
        base = max(base, _front(s) - 0.1)
    return base


def _strip(g, s_top, s0, s1, k, xa, xb, y):
    """A flat strip facing the camera between the edges xa(s) and xb(s), from s0 to s1 lu down the cloth, in the
    space of the segment that hangs from s_top: z = -(s - s_top)."""
    n = max(2, int(round((s1 - s0) / _STEP)) + 1)
    m = g.bm
    prev = None
    for i in range(n):
        s = s0 + (s1 - s0) * i / (n - 1)
        a, b_ = xa(s), xb(s)
        if b_ < a + 0.05:
            b_ = a + 0.05
        z = Z0 + (s_top - s) * k
        row = (m.verts.new((a * k, y, z)), m.verts.new((b_ * k, y, z)))
        if prev:
            m.faces.new([prev[0], prev[1], row[1], row[0]])
        prev = row
    return g


def _mantling_seg(rig, k, si):
    """Segment si of the mantling: the cloth from its top (less the overlap cap) to its bottom (plus the run-under)."""
    tops = [0.0, TASSEL_LEN[0], TASSEL_LEN[0] + TASSEL_LEN[1]]
    s_top = tops[si]
    s_end = s_top + TASSEL_LEN[si]
    s0 = s_top - (SEAMLESS["mantling"] if si else 0.2)
    s1 = min(22.0, s_end + (_OVER if si < 2 else 0.0))
    g = Geo()
    _thick(_strip(g, s_top, s0, s1, k, _back, _lining, 0.0), 0.5 * k)
    rig.part("root", g, MANTLE, outline=0)
    g = Geo()                                     # the cream lining, turned back along the front edge
    _thick(_strip(g, s_top, s0, s1, k, _lining, _front, -0.15 * k), 0.5 * k)
    rig.part("root", g, LINING, outline=0)
    g = Geo()                                     # the shaded fold down the middle of the cloth
    if s0 < 19.0:
        def mid(s):
            return (_lining(s) + _back_base(s)) / 2
        _strip(g, s_top, s0, min(s1, 19.0), k, lambda s: mid(s) - 0.35, lambda s: mid(s) + 0.35, -0.6 * k)
        rig.part("root", g, MANTLE_DK, outline=0, highlight=False)
    if si == 2:                                   # the small gold tassel at the point
        x = _front(22.0) * k
        g = Geo()
        g.blob(_p(x - 0.2 * k, -(22.0 - s_top + 0.6) * k, -0.9), (0.6 * k, 0.45 * k, 0.9 * k), p=2.0)
        rig.part("root", g, GOLD, finish="metal", outline=0)


def mantling0(rig, k):
    """The top: the cloth gathered at the back of the helm, 6.4 lu wide, 6 lu."""
    _mantling_seg(rig, k, 0)


def mantling1(rig, k):
    """The middle: the cloth tapering as it falls, the lining strip down its front, its first two dags, 8 lu."""
    _mantling_seg(rig, k, 1)


def mantling2(rig, k):
    """The end: the cloth narrowing to a point with its last dag and a small gold tassel, 8 lu."""
    _mantling_seg(rig, k, 2)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "favour": (4, favour, 8.0, (1.0, 1.6), "thin"),
    "favour_long": (4, favour_long, 12.5, (1.0, 1.5), "thin"),
    "crest": (7, crest, 14.0, (1.0, 1.4, 2.0), "thin"),
    "mantling": (10, (mantling0, mantling1, mantling2), 22.0, (1.0, 1.4, 2.0), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on (silk, white paint chips, oxblood cloth)
BITS = {"favour": SILK, "favour_long": SILK, "crest": CARVE, "mantling": MANTLE}
