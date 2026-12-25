"""The Industrial Age's level marks (P3, `docs/design-history/p3-levels-you-can-see.md` 2.5): the pieces an
Industrial troop wears at L4, L7 and L10, built in the troops' own toon look and rendered by `render_kit.py` into the
age's marks page. The age honours its fighters the way the works and the flying corps honour their own:

  L4  a long-service medal: a bronze disc with the age's cream cog in relief and a raised rim, hung from a short ribbon
      striped deep green and cream under a brass pin bar; on a machine's plating the same medal, larger
  L7  brass-rimmed goggles on the cap: two big round smoky lenses in brass rims, a leather strap behind them, pushed up
      to sit on top of the cap so they lift the silhouette; the second form, for a troop that already wears goggles or
      spectacles and for a machine (design 2.5's finial), the age's cream cog in a brass rim standing on a short stem
  L10 an ace's silk scarf: a long bottle-green silk scarf with cream spots, knotted at the collar and streaming back,
      a cream band near its end and a cream fringe (green, so it never sinks into the age's cream shirts and team
      colours), in three segments that a spring swings at runtime; the second form, for a troop
      that already wears a streaming scarf (the Carbineer, the Sapper, the Dispatch Rider), a foreman's whistle on a
      plaited dark lanyard

Every piece is authored in lu around its anchor at (0, 0, Z0) in character space (x forward, z up, -y toward the
camera), at size class `k` (1.0 is its smallest class), exactly as the earlier ages' kits, whose helpers it shares.

Colours keep the A11 rule: the green silk is darker than any team tone, the cream cog and the leather are neutral, the ribbon's green and the
lanyard darker than any team tone; brass and bronze are the accent (the medal, the lens rims, the cog's rim, the
whistle), each a small part of the piece.
"""
import math

from ageborn_art.geometry import Geo
from kit_bronze import _band, _p
from kit_stone import Z0, tube  # noqa: F401  (Z0: render_kit reads it from the kit)

BRONZE = "#B37C3F"      # the medal's bronze face
BRONZE_DK = "#7E552B"   # its raised rim
COG = "#EFE6D2"         # the age's cream cog (on the medal and the finial)
RIBBON_G = "#2F5A46"    # the ribbon's deep green stripes
RIBBON_C = "#E9DFC8"    # its cream stripe
BRASS = "#C9974A"       # the pin bar, the lens rims, the cog's rim, the whistle
BRASS_DK = "#8E6630"    # their shaded side
GLASS = "#3D5C60"       # the goggles' smoky lenses
GLINT = "#B9D2CD"       # the lenses' highlight
LEATHER = "#4A3426"     # the goggles' strap
SILK = "#2E5B47"        # the ace's bottle-green silk
SILK_DK = "#1F4234"     # its shaded fold
STRIPE = "#EFE6D2"      # the cream spots and the cream band near its end
FRINGE = "#E4D9BF"      # the cream fringe
CORD = "#2E3646"        # the lanyard's plaited dark cord

MATERIAL_KINDS = {BRONZE: "bronze", BRONZE_DK: "bronze", COG: "ceramic", RIBBON_G: "cloth", RIBBON_C: "cloth",
                  BRASS: "gold", BRASS_DK: "gold", GLASS: "glass", GLINT: "glass", LEATHER: "leather",
                  SILK: "cloth", SILK_DK: "cloth", STRIPE: "cloth", FRINGE: "cloth", CORD: "cloth"}


def _cog(g, cx, cz, r, y, teeth=8, hub=0.34):
    """The age's cog, facing the camera: a ring of square teeth round a disc of radius r. The hub hole is left to the
    caller (a darker blob in front)."""
    g.blob(_p(cx, cz, y), (r, 0.3 * r, r), p=2.0)
    for i in range(teeth):
        a = math.radians(i * 360.0 / teeth + 360.0 / teeth / 2)
        g.blob(_p(cx + math.cos(a) * r * 1.05, cz + math.sin(a) * r * 1.05, y), (0.3 * r, 0.3 * r, 0.22 * r), p=6.0,
               rot=(0.0, -math.degrees(a), 0.0))


# -- L4: the long-service medal ------------------------------------------------------------------------------------
def medal(rig, k):
    """A long-service medal, about 8 lu tall at k = 1: a brass pin bar, a short ribbon striped green, cream, green,
    and under it a bronze disc with a raised rim and the cream cog in relief."""
    g = Geo()                                       # the pin bar
    g.blob(_p(0.0, 0.2 * k, -0.2 * k), (1.9 * k, 0.4 * k, 0.45 * k), p=3.0)
    rig.part("root", g, BRASS, finish="metal", outline=0)
    for x0, w, col in ((-1.15, 0.9, RIBBON_G), (0.0, 1.1, RIBBON_C), (1.15, 0.9, RIBBON_G)):   # the ribbon
        g = Geo()
        _band(g, x0 * k, -0.1 * k, x0 * 0.6 * k, -2.0 * k, w * k, y=0.0)
        rig.part("root", g, col, outline=0, highlight=False)
    g = Geo()                                       # the disc's rim
    g.blob(_p(0.0, -4.6 * k, 0.0), (3.0 * k, 0.5 * k, 3.0 * k), p=2.0)
    rig.part("root", g, BRONZE_DK, finish="metal", outline=0)
    g = Geo()                                       # its face
    g.blob(_p(0.0, -4.6 * k, -0.35 * k), (2.45 * k, 0.4 * k, 2.45 * k), p=2.0)
    rig.part("root", g, BRONZE, finish="metal", outline=0)
    g = Geo()                                       # the cog in relief
    _cog(g, 0.0, -4.6 * k, 1.35 * k, -0.75 * k)
    rig.part("root", g, COG, outline=0, highlight=False)
    g = Geo().sphere(_p(0.0, -4.6 * k, -1.05 * k), 0.48 * k, cuts=2)
    rig.part("root", g, BRONZE_DK, finish="metal", outline=0)


# -- L7: brass-rimmed goggles on the cap -----------------------------------------------------------------------------
def goggles(rig, k):
    """Brass-rimmed goggles pushed up onto the cap, about 12 lu across at k = 1: two big round smoky lenses side by
    side, each in a thick brass rim with a white glint, a short brass bridge between them, and the leather strap
    curving away behind them."""
    g = Geo()                                       # the strap, an arc behind the lenses
    pts = [_p(6.2 * k * math.cos(math.radians(a)), 1.4 * k + 2.4 * k * math.sin(math.radians(a)), 0.6 * k)
           for a in range(190, 351, 20)]
    tube(g, pts, [0.75 * k] * len(pts), segs=8)
    rig.part("root", g, LEATHER, outline=0)
    for s in (-1, 1):
        cx, cz = s * 2.9 * k, 2.6 * k
        g = Geo()
        g.blob(_p(cx, cz, 0.0), (2.6 * k, 0.9 * k, 2.6 * k), p=2.0)
        rig.part("root", g, BRASS, finish="metal", outline=0)
        g = Geo()
        g.blob(_p(cx, cz, -0.7 * k), (1.85 * k, 0.4 * k, 1.85 * k), p=2.0)
        rig.part("root", g, GLASS, finish="metal", outline=0)
        g = Geo()
        g.blob(_p(cx - 0.6 * k, cz + 0.65 * k, -1.05 * k), (0.55 * k, 0.2 * k, 0.4 * k), p=2.0, rot=(0.0, 30.0, 0.0))
        rig.part("root", g, GLINT, outline=0, highlight=False)
    g = Geo()                                       # the bridge
    g.blob(_p(0.0, 2.8 * k, -0.2 * k), (0.8 * k, 0.5 * k, 0.45 * k), p=3.0)
    rig.part("root", g, BRASS_DK, finish="metal", outline=0)


def cog(rig, k):
    """The second form: the age's cream cog in a brass rim standing on a short brass stem, about 11 lu tall at k = 1,
    a finial for a machine and the crest of a troop that already wears goggles."""
    g = Geo()                                       # the stem and its socket
    g.capsule(_p(0.0, 0.0, 0.0), _p(0.0, 3.0 * k, 0.0), 0.7 * k, 0.55 * k, segs=10, rings=2)
    g.blob(_p(0.0, 0.2 * k, 0.0), (1.4 * k, 1.0 * k, 0.6 * k), p=2.4)
    rig.part("root", g, BRASS_DK, finish="metal", outline=0)
    g = Geo()                                       # the brass rim (a cog a little larger behind)
    _cog(g, 0.0, 7.0 * k, 3.7 * k, 0.3 * k, teeth=8)
    rig.part("root", g, BRASS, finish="metal", outline=0)
    g = Geo()                                       # the cream face
    g.blob(_p(0.0, 7.0 * k, -0.5 * k), (2.9 * k, 0.4 * k, 2.9 * k), p=2.0)
    rig.part("root", g, COG, outline=0)
    g = Geo()                                       # the hub
    g.blob(_p(0.0, 7.0 * k, -0.9 * k), (1.1 * k, 0.35 * k, 1.1 * k), p=2.0)
    rig.part("root", g, BRASS_DK, finish="metal", outline=0)


# -- L10: the ace's scarf, in three segments -------------------------------------------------------------------------
# As Stone's tassel: each segment hangs from its own top; lengths in lu at k = 1: 3.0 + 6.0 + 7.0 = 16.
TASSEL_LEN = (3.0, 6.0, 7.0)
SCARF_W = 3.1


def scarf0(rig, k):
    """The knot at the neck: the silk wrapped and knotted, its two ends leaving it, 3 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    for s in (-1, 1):
        _band(g, s * 0.3 * k, -0.2 * k, s * 0.6 * k, -L - 0.4 * k, SCARF_W * k, y=-0.2 - 0.25 * (s > 0))
    rig.part("root", g, SILK_DK, outline=0)
    g = Geo()
    g.blob(_p(0.0, 0.0, -0.55 * k), (1.6 * k, 0.6 * k, 1.25 * k), p=2.3)
    rig.part("root", g, SILK, outline=0.5)


def scarf1(rig, k):
    """The long middle: the two ends as one streaming band, a shaded fold down its far edge, 6 lu."""
    L = TASSEL_LEN[1] * k
    g = Geo()
    _band(g, -0.5 * k, 0.4 * k, -0.9 * k, -L - 0.4 * k, SCARF_W * 1.15 * k, y=-0.1, twist=0.4)
    rig.part("root", g, SILK_DK, outline=0)
    g = Geo()
    _band(g, 0.3 * k, 0.4 * k, 0.1 * k, -L - 0.4 * k, SCARF_W * 0.95 * k, y=-0.45, twist=0.8)
    rig.part("root", g, SILK, outline=0)
    g = Geo()                                       # the cream spots
    for f, dx in ((0.2, -0.3), (0.55, 0.5), (0.85, -0.2)):
        g.sphere(_p(0.25 * k + dx * k, -L * f, -0.85), 0.42 * k, cuts=2)
    rig.part("root", g, STRIPE, outline=0, highlight=False)


def scarf2(rig, k):
    """The end: the silk narrowing a little, a thin blue-grey stripe across it and a short fringe, 7 lu."""
    L = TASSEL_LEN[2] * k
    g = Geo()
    _band(g, -0.2 * k, 0.4 * k, -0.6 * k, -L * 0.8, SCARF_W * 1.1 * k, y=-0.3, twist=0.5)
    rig.part("root", g, SILK, outline=0)
    g = Geo()
    _band(g, -1.75 * k, -L * 0.6, 0.85 * k, -L * 0.64, 0.8 * k, y=-0.55)
    rig.part("root", g, STRIPE, outline=0, highlight=False)
    g = Geo()
    g.sphere(_p(-0.1 * k, -L * 0.3, -0.7), 0.42 * k, cuts=2)
    rig.part("root", g, STRIPE, outline=0, highlight=False)
    g = Geo()
    for f in (-0.8, -0.27, 0.27, 0.8):
        x = -0.6 * k + f * 1.2 * k
        g.capsule(_p(x, -L * 0.78, -0.35), _p(x + f * 0.2 * k, -L, -0.35), 0.32 * k, 0.22 * k, segs=6, rings=2)
    rig.part("root", g, FRINGE, outline=0)


def lanyard0(rig, k):
    """The second form's top: the plaited cord's loop round the neck seen as a knot, 3 lu."""
    L = TASSEL_LEN[0] * k
    g = Geo()
    for s in (-1, 1):
        g.capsule(_p(s * 0.5 * k, 0.0, -0.2 * k), _p(s * 0.25 * k, -L - 0.4 * k, -0.2 * k), 0.5 * k, segs=8, rings=2)
    g.blob(_p(0.0, 0.0, -0.5 * k), (1.0 * k, 0.5 * k, 0.8 * k), p=2.3)
    rig.part("root", g, CORD, outline=0.4)


def lanyard1(rig, k):
    """The middle: the cord hanging, its plait marked by cream beads, 6 lu."""
    L = TASSEL_LEN[1] * k
    g = Geo()
    tube(g, [_p(0.25 * k * math.sin(t * 3.0), 0.3 * k - (L + 0.7 * k) * t, -0.2 * k) for t in (0.0, 0.33, 0.66, 1.0)],
         [0.5 * k] * 4, segs=8)
    rig.part("root", g, CORD, outline=0)
    g = Geo()
    for t in (0.25, 0.5, 0.75):
        g.sphere(_p(0.25 * k * math.sin(t * 3.0), 0.3 * k - (L + 0.7 * k) * t, -0.6 * k), 0.32 * k, cuts=2)
    rig.part("root", g, RIBBON_C, outline=0, highlight=False)


def lanyard2(rig, k):
    """The end: a brass foreman's whistle on the cord's end, 7 lu."""
    L = TASSEL_LEN[2] * k
    g = Geo()
    g.capsule(_p(0.0, 0.3 * k, -0.2 * k), _p(0.0, -L * 0.3, -0.2 * k), 0.5 * k, segs=8, rings=2)
    g.blob(_p(0.0, -L * 0.33, -0.3 * k), (0.8 * k, 0.5 * k, 0.6 * k), p=2.2)
    rig.part("root", g, CORD, outline=0)
    g = Geo()                                       # the whistle: a barrel and a round chamber, hanging mouth up
    g.capsule(_p(0.0, -L * 0.38, -0.4 * k), _p(0.0, -L * 0.75, -0.4 * k), 0.8 * k, segs=10, rings=2)
    g.blob(_p(0.3 * k, -L * 0.82, -0.4 * k), (1.55 * k, 0.9 * k, 1.45 * k), p=2.0)
    rig.part("root", g, BRASS, finish="metal", outline=0)
    g = Geo()
    g.blob(_p(0.6 * k, -L * 0.8, -1.25 * k), (0.55 * k, 0.25 * k, 0.5 * k), p=2.0)
    rig.part("root", g, BRASS_DK, finish="metal", outline=0)


# -- the kit -------------------------------------------------------------------------------------------------------
# piece -> (tier, builder or segment builders, native long side at k = 1 (lu), size classes (k), outer outline)
PIECES = {
    "medal": (4, medal, 8.2, (1.0, 1.6), "thin"),
    "goggles": (7, goggles, 13.0, (1.0, 1.4, 2.0), "thin"),
    "cog": (7, cog, 11.0, (1.0, 1.4, 2.0), "thin"),
    "scarf": (10, (scarf0, scarf1, scarf2), 16.0, (1.0, 1.5, 2.1), "thin"),
    "lanyard": (10, (lanyard0, lanyard1, lanyard2), 16.0, (1.0, 1.5, 2.1), "thin"),
}
# piece -> the colour of the bits it sheds as it pops on
BITS = {"medal": BRONZE, "goggles": BRASS, "cog": COG, "scarf": SILK, "lanyard": CORD}
