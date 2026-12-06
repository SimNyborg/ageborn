"""Stone Age base skins as real models (PLAN 2c): `base.stone@<skin>`.

Frost Cave (Rare, Wardrobe Crate; round 2): the Cave Hold frozen over. A cold blue-grey rock mound
under a thick snow dome whose lip droops over the edges with icicles; pale ice crystals jut from the
summit and the left shoulder; a frozen waterfall pours down the left flank into a frozen pool; the cave
mouth is framed by an arch of mammoth ribs rimed with frost, under a mammoth skull with curled tusks, and
glows warm from a hearth deep inside behind a team hide curtain. The mounts are ice ledges with snow
cushions and icicles (an ice pillar lashed in a timber frame by the gate). Team colour: the curtain, a
painted hide on the rock face and the flags. Crumble: 75% cracks, a crystal and a row of icicles snapped
off, ice and snow rubble; 50% the snow dome's front slab slides, a rib breaks, the curtain and the
pillar's timber burn, the waterfall cracks; 25% a breach in the rock, the summit crystals knocked askew,
the slab gone, the waterfall shattered, fire on the shoulder. Treasury: a rack of frozen fish (1), a pile
of furs (2), tusks with amber and a crystal geode (3).

Mossy Den (Rare, Trophy Road 700; owner request 2026-10-08 "more base skins that are not just a
recolour"): the Cave Hold rebuilt as a giant hollow tree stump fused with mossy boulders. The stump's
broken crown is a ring of jagged splinters round a dark hollow, carpeted with moss; a big spotted
toadstool grows from the top (team cap) and a smaller one from the boulders; a thick branch reaches
toward the lane; root buttresses grip the ground; bark ridges, knots and knot-hole windows with warm
light cover the trunk; glowing mushroom clusters, ferns and hanging vines grow everywhere. The door is a
hollow between the roots behind a team hide curtain, firelit from inside.

Footprint, height band and the four mounts are the Cave Hold's (common.BASE_MOUNTS): a mossy sibling
stump by the gate (its cut top is the platform), a shelf fungus on the trunk, a shelf fungus at the end
of the branch and a shelf fungus on the crown. Team colour: the two toadstool caps, the hide curtain, a
painted hide on the trunk and the flags.

Crumble: 75% cracks in the bark, a glowing mushroom cluster and a splinter knocked off, bark chips and
stones; 50% a split, the sibling stump's shelf burning with soot, the curtain torn, a vine torn down, the
mushrooms dimmed; 25% a ragged split open on the hollow, the toadstool knocked askew, the tall splinter
broken off, the branch cracked (it carries mount 2, so it never moves), fire in the crown. Treasury: a basket of berries and nuts
(1), honeycomb and furs (2), tusks and ochre stones (3).
"""
import math
import random

from ageborn_art.geometry import Geo

from world.base_skins_kit import crystal_cluster, flames, icicles, icicles_at, leaf, snow_pillow
from world.common import (BASE_YAW, ambient_lu, base_module, box, chipped_cracks, cyl, flag, moss_drape, prop_loop, rock, rope, rubble,
                          topple_lu)

BARK = "#6A4E3A"
BARK_LT = "#7E604A"
BARK_DK = "#56402F"
BARK_DKR = "#45352A"
HEART = "#B48C62"       # broken heartwood
RINGS = "#9A764F"
MOSS = "#6E8B3D"
MOSS_LT = "#7E9A4A"
MOSS_DK = "#5C7534"
FERN = "#5E8F3A"
FERN_DK = "#4A7530"
STONE = "#8C7B68"
STONE_LT = "#A08E78"
STONE_DK = "#76685A"
CREAM = "#EDE3C8"       # toadstool spots, stalks, gills
CREAM_DK = "#CFC2A2"
SHELF = "#C2A26E"       # shelf fungus top
SHELF_RIM = "#E9D8B4"
SHELF_DK = "#9A7A52"
GLOW_CAP = "#F1F0C8"    # glowing mushroom caps (unshaded)
GLOW_STEM = "#D9D2B0"
HIDE = "#A88A66"
BONE = "#EDE3C8"
OCHRE = "#C98A3D"
BERRY = "#8E3A5A"
FUR = "#8A6E52"
HONEY = "#D9A441"
CRACK = "#2E241C"
CHIP = "#9C7C5C"
SOOT = "#3E352E"
FIRE_IN = "#E8A868"
FIRE_CORE = "#FFF0CC"
HOLE = "#241B15"

DEPTHS = [-40, -24, -40, -24]
CX, CY = -86.0, 14.0           # the stump's axis
RIM = 236.0                    # height of the crown's lip
SQ = 0.92                      # the stump is a little deeper than wide


def radius(z):
    """The stump's radius at height z (root flare, a slight waist, a bulging crown)."""
    pts = [(0, 72.0), (10, 64.0), (28, 59.0), (80, 57.0), (150, 55.5), (210, 55.0), (RIM, 56.5)]
    for (z0, r0), (z1, r1) in zip(pts, pts[1:]):
        if z <= z1:
            t = (z - z0) / max(1e-6, z1 - z0)
            return r0 + (r1 - r0) * t
    return pts[-1][1]


def on_bark(a_deg, z, out=0.6):
    """A point on the stump's surface at angle a (degrees; 270 faces the camera) and height z."""
    a = math.radians(a_deg)
    r = radius(z) + out
    return (CX + math.cos(a) * r, CY + math.sin(a) * r * SQ, z)


def shelf(rig, joint, m, r=(26.0, 19.0), t=8.0, seed=0, dx=0.0):
    """A bracket fungus whose flat top is exactly at the mount m: tan top with growth rings, a cream
    rim and a darker gilled underside (its back half grows out of the bark). dx shifts it along x (the
    branch's shelf keeps clear of the dressing beside the gate)."""
    x, y, z = m
    x += dx
    rx, ry = r
    g = Geo()
    g.blob((x - 2, y + 5, z - t * 0.45), (rx, ry, t), p=2.4, cuts=5)
    g.clip((0, 0, z), (0, 0, 1))
    rig.part(joint, g, SHELF)
    g = Geo()
    g.blob((x - 2, y + 5, z - 3.2), (rx + 1.8, ry + 1.6, 3.4), p=2.4, cuts=5)
    g.clip((0, 0, z - 0.6), (0, 0, 1))
    rig.part(joint, g, SHELF_RIM)
    g = Geo()
    g.blob((x - 2, y + 7, z - t * 1.05), (rx * 0.86, ry * 0.8, t * 0.75), p=2.2, cuts=5)
    g.clip((0, 0, z - 3.4), (0, 0, 1))
    rig.part(joint, g, SHELF_DK)
    g = Geo()
    for k, (sx, sy) in enumerate(((0.62, 0.6), (0.34, 0.32))):
        pts = [(x - 2 + math.cos(math.radians(a)) * rx * sx, y + 5 - math.sin(math.radians(a)) * ry * sy, z + 0.25)
               for a in range(10, 171, 16)]
        for p0, p1 in zip(pts, pts[1:]):
            g.capsule(p0, p1, 0.7, segs=6, rings=1)
    rig.part(joint, g, SHELF_DK, outline=0, highlight=False)


def glow_shrooms(rig, joint, spots, seed=0):
    """Clusters of small glowing mushrooms: spots = [(x, y, z, k, lean_deg)]."""
    rnd = random.Random(seed)
    st, cap, gill = Geo(), Geo(), Geo()
    for x, y, z, k, lean in spots:
        for i in range(4):
            dx = rnd.uniform(-6, 6) * k
            h = rnd.uniform(4.5, 9.0) * k
            r = rnd.uniform(2.6, 4.4) * k
            a = math.radians(90 + lean + rnd.uniform(-18, 18))
            b = (x + dx, y - rnd.uniform(0, 2), z)
            t = (b[0] + math.cos(a) * h, b[1], b[2] + math.sin(a) * h)
            st.capsule(b, t, 0.9 * k, 0.7 * k, segs=8, rings=2)
            cap.lathe([(0, 0), (r, 0), (r * 0.82, r * 0.45), (0.1, r * 0.72)], (t[0], t[1], t[2] - 0.6), segs=12)
            gill.lathe([(0.1, -0.2), (r * 0.92, 0), (0.1, 0.4)], (t[0], t[1], t[2] - 0.8), segs=12)
    rig.part(joint, st, GLOW_STEM, outline=0.4)
    rig.part(joint, gill, CREAM_DK, outline=0)
    rig.part(joint, cap, glow=GLOW_CAP, outline=0.4)


def toadstool(rig, joint, base, top_z, r, seed=0, lean=0.0):
    """A spotted toadstool: a cream stalk with a ring, a team cap with cream spots and gills."""
    rnd = random.Random(seed)
    x, y, z = base
    tx = x + lean
    g = Geo().capsule((x, y, z), (tx, y, top_z), r * 0.28, r * 0.22, segs=14, rings=3)
    rig.part(joint, g, CREAM)
    g = Geo().lathe([(r * 0.2, 0), (r * 0.42, 1.6), (r * 0.36, 3.2), (r * 0.22, 3.6)], (x + lean * 0.6, y, z + (top_z - z) * 0.62), segs=14)
    rig.part(joint, g, CREAM_DK, outline=0.5)
    g = Geo().lathe([(0.1, -1.0), (r * 0.98, 0.4), (r * 0.6, 1.0), (0.1, 1.2)], (tx, y, top_z - 0.8), segs=20)
    rig.part(joint, g, CREAM_DK, outline=0.5)
    cap = Geo().lathe([(0, 0), (r, 0), (r * 1.02, r * 0.18), (r * 0.86, r * 0.52), (r * 0.5, r * 0.88), (0.1, r * 1.0)],
                      (tx, y, top_z), segs=26)
    rig.part(joint, cap, team=True)
    g = Geo()
    for k in range(9):
        a = math.radians(rnd.uniform(195, 345))
        e = rnd.uniform(0.18, 0.8)
        rr = r * (1.0 - 0.55 * e * e)
        px, py, pz = tx + math.cos(a) * rr * 0.98, y + math.sin(a) * rr * 0.98, top_z + r * e * 0.95
        g.blob((px, py, pz), (r * rnd.uniform(0.1, 0.16), 1.2, r * rnd.uniform(0.08, 0.13)), p=2.0, cuts=3,
               rot=(0, -math.degrees(e) * 0.8, math.degrees(a) + 90))
    rig.part(joint, g, CREAM, outline=0.4)


def fern(rig, joint, base, size, seed=0, color=FERN, dark=FERN_DK):
    """A fern clump: arching fronds of paired leaflets."""
    rnd = random.Random(seed)
    g, gd = Geo(), Geo()
    x, y, z = base
    for f in range(5):
        ang = math.radians(30 + 120 * f / 4 + rnd.uniform(-8, 8))
        L = size * rnd.uniform(0.8, 1.15)
        pts = []
        for i in range(6):
            t = i / 5
            pts.append((x + math.cos(ang) * L * t, y - 2 - t * 3, z + math.sin(ang) * L * t - (t * t) * L * 0.35))
        for a, b in zip(pts, pts[1:]):
            gd.capsule(a, b, 0.7, 0.55, segs=6, rings=1)
        for i in range(1, 6):
            p = pts[i]
            s = 1.0 - i / 6
            for side in (-1, 1):
                leaf(g if (i + side) % 2 else gd, p, size * 0.24 * (0.4 + s), size * 0.1, math.degrees(ang) + side * 70, tilt=-20)
    rig.part(joint, gd, dark, finish="hair", outline=0.5)
    rig.part(joint, g, color, finish="hair", outline=0.5)


def vine(rig, joint, top, length, seed=0):
    """A vine hanging from `top` with leaves."""
    rnd = random.Random(seed)
    g, gl = Geo(), Geo()
    x, y, z = top
    pts = [(x + math.sin(i * 0.9 + seed) * 2.0, y - 1.5, z - i * length / 6) for i in range(7)]
    for a, b in zip(pts, pts[1:]):
        g.capsule(a, b, 0.9, 0.7, segs=6, rings=1)
    for i, p in enumerate(pts[1:], 1):
        leaf(gl, p, rnd.uniform(4.5, 6.0), 3.0, -90 + (35 if i % 2 else -35), tilt=-15)
    rig.part(joint, g, FERN_DK, outline=0.4)
    rig.part(joint, gl, FERN, finish="hair", outline=0.5)


def build(rig, M):
    for j, pos in (("toad", (-112, 30, 230)), ("spike", (-122, 40, RIM)), ("branch", (-36, -6, 168)),
                   ("curtain", (-96, -46, 60)), ("shroomsA", (-142, -20, 70))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "fire1", "fire2", "scorch", "split",
              "stub", "tear", "vineA"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)
    rig.joint("vineB", "body", (0, 0, 0))

    # damage fires: the sibling stump's shelf (50%), the crown and the branch (25%)
    flames(rig, "fire1", [(M[0][0] - 10, M[0][1] - 14, M[0][2] - 2, 1.0), (M[0][0] + 10, M[0][1] - 12, M[0][2] - 6, 0.7),
                          (M[1][0] - 6, M[1][1] - 12, M[1][2] - 4, 0.6)])
    flames(rig, "fire2", [(-110, -30, RIM + 2, 1.25), (-66, -34, RIM - 2, 0.9), (M[2][0] - 18, M[2][1] - 6, M[2][2] - 10, 0.8)])
    g = Geo()
    for x, y, z, rx, rz in ((M[0][0] - 2, M[0][1] - 4, M[0][2] - 18, 13, 9), (-118, -42, 150, 12, 16), (-64, -46, 120, 10, 14)):
        g.blob((x, y, z), (rx, 2.4, rz), p=2.2, taper=(1.0, 0.4))
    rig.part("scorch", g, SOOT, outline=0, highlight=False)

    # the stump: flared roots, a slight waist, a bulging crown (bark ridges and knots on the front)
    prof = [(0, 0)] + [(radius(z), z) for z in (0, 10, 28, 80, 150, 210, RIM)] + [(radius(RIM) - 1.0, RIM + 1.5), (0, RIM + 1.5)]
    g = Geo().lathe(prof, (CX, CY, 0), segs=44, squash=(1.0, SQ))
    rig.part("body", g, BARK)
    # bark: long wavy dark grooves with raised lighter plates between them (cartoon tree bark)
    rnd = random.Random(5)
    grooves, plates, plates_dk = Geo(), Geo(), Geo()

    def hole(a, z, pad=0.0):
        a %= 360
        door = 246 - pad < a < 302 + pad and z < 68 + pad
        win = (abs(a - 228) < 9 + pad and abs(z - 124) < 13 + pad) or (abs(a - 300) < 8 + pad and abs(z - 182) < 12 + pad)
        return door or win

    for a0 in range(194, 374, 8):
        z = 6.0 + rnd.uniform(0, 14)
        while z < RIM - 4:
            run = rnd.uniform(40, 110)
            pts = []
            zz = z
            while zz < min(RIM - 2, z + run):
                a = a0 + math.sin(zz / 31.0 + a0 * 0.7) * 2.6
                if hole(a, zz):
                    break
                pts.append(on_bark(a, zz, 0.15))
                zz += 6.0
            for p0, p1 in zip(pts, pts[1:]):
                grooves.capsule(p0, p1, 1.05, 1.05, segs=6, rings=1)
            z = zz + rnd.uniform(6, 16)
        # a long raised plate beside the groove now and then
        for _ in range(2):
            pz = rnd.uniform(24, RIM - 36)
            pa = a0 + 4 + rnd.uniform(-1, 1)
            if hole(pa, pz, 10) or rnd.random() < 0.35:
                continue
            p = on_bark(pa, pz, -0.4)
            (plates if rnd.random() < 0.7 else plates_dk).blob(p, (2.6, 1.6, rnd.uniform(14, 26)), p=2.4, cuts=3,
                                                               rot=(0, 0, pa + 90))
    rig.part("body", plates_dk, BARK_DK, outline=0.3, highlight=False)
    rig.part("body", plates, BARK_LT, outline=0.3, highlight=False)
    # the grooves are flat dark lines (unshaded, or each segment would catch its own light)
    rig.part("body", grooves, glow=BARK_DKR, outline=0)
    # moss climbing the trunk's foot and its shady right side
    g = Geo()
    for a, z, rx, rz in ((212, 18, 16, 12), (246, 10, 12, 8), (318, 14, 14, 10), (344, 30, 12, 16), (350, 96, 9, 20),
                         (205, 74, 10, 14), (336, 200, 8, 14)):
        p = on_bark(a, z, -1.0)
        g.blob(p, (rx, 5.0, rz), p=2.2, cuts=4, rot=(0, 0, a + 90))
    rig.part("body", g, MOSS, finish="hair")
    g = Geo()
    for a, z, r in ((214, 168, 6.0), (320, 92, 5.0), (252, 206, 4.4), (338, 150, 4.0)):
        p = on_bark(a, z, 1.0)
        g.blob(p, (r, 2.6, r * 0.8), p=2.2)
    rig.part("body", g, BARK_DKR)
    g = Geo()
    for a, z, r in ((214, 168, 2.6), (320, 92, 2.2), (252, 206, 1.9), (338, 150, 1.7)):
        p = on_bark(a, z, 2.6)
        g.sphere(p, r, cuts=2)
    rig.part("body", g, BARK_LT, outline=0.4)

    # the crown: a cut lip, a dark hollow, a ring of jagged splinters, moss carpet and drapes
    g = Geo().lathe([(radius(RIM) - 10.0, 0), (radius(RIM) + 0.5, 0), (radius(RIM) + 0.5, 2.2), (radius(RIM) - 10.0, 2.2)],
                    (CX, CY, RIM), segs=44, squash=(1.0, SQ))
    rig.part("body", g, HEART)
    g = Geo().blob((CX, CY, RIM + 1.6), (radius(RIM) - 10.5, (radius(RIM) - 10.5) * SQ, 3.0), p=2.0, cuts=5)
    rig.part("body", g, HOLE, highlight=False)
    sp_front, sp_back = Geo(), Geo()
    rnd = random.Random(11)
    for i in range(22):
        a = 360.0 * i / 22 + rnd.uniform(-4, 4)
        if 280 < a < 320:      # leave room for the crown shelf (mount 3)
            continue
        back = 20 < a < 175
        h = rnd.uniform(10, 24) * (1.5 if back else 1.0)
        lean = rnd.uniform(-8, 8)
        base = on_bark(a, RIM - 4, -3.0)
        tip = (base[0] + math.cos(math.radians(a)) * 3 + lean * 0.3, base[1] + math.sin(math.radians(a)) * 2, RIM + h)
        (sp_back if back else sp_front).blob(((base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2, (base[2] + tip[2]) / 2 + 2),
                                             (rnd.uniform(5.5, 8.5), 4.0, h * 0.62 + 4), p=2.0, cuts=4, taper=(1.0, 0.12),
                                             rot=(0, lean, a + 90))
    rig.part("body", sp_back, BARK_DK)
    rig.part("body", sp_front, BARK)
    # the tall splinter at the back left (broken off at 25%)
    g = Geo().blob((-124, 42, RIM + 30), (8.0, 5.5, 34.0), p=2.0, cuts=5, taper=(1.0, 0.08), rot=(0, -6, 0))
    rig.part("spike", g, BARK_LT)
    g = Geo().blob((-122, 36, RIM + 22), (2.0, 1.0, 18.0), p=2.0, cuts=3, taper=(1.0, 0.2), rot=(0, -6, 0))
    rig.part("spike", g, HEART, outline=0)
    g = Geo().blob((-124, 42, RIM + 6), (8.2, 5.8, 8.0), p=2.0, cuts=4, taper=(1.0, 0.5))
    rig.part("stub", g, BARK_LT)
    g = Geo()
    rock(g, (CX + 6, CY - 6, RIM + 3), (40, 30, 6), seed=3, jag=0.18, p=2.4, cuts=4)
    g.clip((0, 0, RIM + 1.0), (0, 0, -1))
    rig.part("body", g, MOSS_LT, finish="hair")
    moss_drape(rig, "body", [(CX - 30, CY - 50, RIM - 2, 26), (CX + 4, CY - 52, RIM - 3, 18), (CX - 52, CY - 30, RIM - 4, 16),
                             (CX - 46, CY - 40, 150, 18)], MOSS_DK, seed=5)

    # the toadstools: a big one on the crown (team cap), a smaller one on the boulders
    toadstool(rig, "toad", (-112, 30, RIM - 6), RIM + 26, 27.0, seed=1, lean=4.0)
    toadstool(rig, "body", (-153, -4, 104), 126, 14.0, seed=2, lean=-5.0)

    # boulders fused into the stump's left foot, with moss caps
    g = Geo()
    rock(g, (-143, 2, 38), (35, 32, 40), seed=21, jag=0.12)
    rock(g, (-136, 34, 86), (30, 26, 34), seed=22, jag=0.14)
    rock(g, (-118, -40, 14), (22, 16, 15), seed=23, jag=0.16)
    rig.part("body", g, STONE)
    g = Geo()
    rock(g, (-145, 4, 46), (36, 33, 40), seed=21, jag=0.12)
    g.clip((0, 0, 66), (0, 0, -1))
    rig.part("body", g, MOSS, finish="hair")
    g = Geo()
    rock(g, (-158, -26, 12), (16, 12, 12), seed=24, jag=0.2)
    rig.part("body", g, STONE_DK)

    # root buttresses gripping the ground
    roots = Geo()
    for a, L, h in ((205, 38, 30), (240, 30, 26), (300, 34, 24), (330, 40, 30), (262, 22, 16)):
        p0 = on_bark(a, h, -6)
        d = (math.cos(math.radians(a)), math.sin(math.radians(a)) * SQ)
        p1 = (p0[0] + d[0] * L * 0.5, p0[1] + d[1] * L * 0.5 - 2, h * 0.45)
        p2 = (p0[0] + d[0] * L, p0[1] + d[1] * L - 3, 1.0)
        roots.capsule(p0, p1, 9.0, 7.0, segs=12, rings=3)
        roots.capsule(p1, p2, 7.0, 3.6, segs=12, rings=3)
    rig.part("body", roots, BARK_DK)

    # the door: a hollow between the roots, firelit, behind a team hide curtain on a stick
    dx, dz = -96.0, 0.0
    fy = on_bark(270 - 9, 30, 0)[1]
    g = Geo().blob((dx, fy + 6, 26), (19, 9, 34), p=2.2, cuts=5)
    g.clip((0, 0, 0.5), (0, 0, -1))
    rig.part("body", g, BARK_DKR)
    g = Geo().blob((dx, fy + 1, 24), (15, 7, 30), p=2.2, cuts=5)
    g.clip((0, 0, 0.5), (0, 0, -1))
    rig.part("body", g, HOLE, highlight=False)
    g = Geo().blob((dx + 3, fy - 4, 6), (10, 3, 9), p=2.0)
    rig.part("body", g, glow=FIRE_IN, outline=0)
    g = Geo().blob((dx + 3, fy - 6, 4), (5, 2.4, 5), p=2.0)
    rig.part("body", g, glow=FIRE_CORE, outline=0)
    g = Geo().capsule((dx - 20, fy - 8, 54), (dx + 18, fy - 8, 56), 1.5)
    rig.part("curtain", g, BONE, outline=0.5)
    cur = [(dx - 19, 55), (dx + 2, 56), (dx + 3, 30), (dx - 2, 14), (dx - 8, 4), (dx - 16, 2), (dx - 19, 8)]
    g = Geo().slab(cur, fy - 7.0, 1.6)
    rig.part("curtain", g, team=True)
    g = Geo()
    for x, z in ((dx - 12, 46), (dx - 6, 36), (dx - 12, 26)):
        g.blob((x, fy - 8.2, z), (2.2, 0.6, 1.6), p=2.0)
    rig.part("curtain", g, OCHRE, outline=0, highlight=False)
    g = Geo().slab([(dx + 3, 30), (dx - 4, 22), (dx + 2, 16)], fy - 8.4, 0.8)    # a rip (50%)
    rig.part("tear", g, HOLE, outline=0, highlight=False)

    # knot-hole windows with warm light and a small shutter
    for a, z, r in ((228, 124, 6.5), (300, 182, 5.5)):
        p = on_bark(a, z, 0.5)
        g = Geo()
        cyl(g, (p[0], p[1] + 2.0, p[2]), (p[0], p[1] - 2.0, p[2]), r + 2.4, bevel=0.8, segs=18)
        rig.part("body", g, BARK_DKR, outline=0.5)
        g = Geo()
        cyl(g, (p[0], p[1] - 1.6, p[2]), (p[0], p[1] - 2.4, p[2]), r, bevel=0.2, segs=18)
        rig.part("body", g, glow="#FFD89A", outline=0)
        g = Geo()
        g.capsule((p[0] - r, p[1] - 3.4, p[2] - 0.5), (p[0] + r, p[1] - 3.4, p[2] + 0.5), 0.8, segs=6, rings=1)
        rig.part("body", g, BARK_DK, outline=0.3)

    # a painted team hide on two bone rods on the trunk
    hp = on_bark(226, 190, 2.0)
    hx, hy, hz = hp
    g = Geo().slab([(hx - 13, hz + 20), (hx + 13, hz + 22), (hx + 16, hz), (hx + 9, hz - 18), (hx, hz - 22),
                    (hx - 10, hz - 18), (hx - 15, hz)], hy - 1.5, 2.0)
    rig.part("body", g, team=True)
    g = Geo().capsule((hx - 17, hy - 2.6, hz + 20), (hx + 17, hy - 2.6, hz + 23), 1.4)
    g.capsule((hx - 13, hy - 2.6, hz - 18), (hx + 13, hy - 2.6, hz - 20), 1.1)
    rig.part("body", g, BONE, outline=0.6)
    g = Geo().blob((hx, hy - 3.6, hz + 1), (5.5, 1.0, 5.5), p=2.0)
    rig.part("body", g, OCHRE, outline=0.5)

    # the branch reaching toward the lane (it carries mount 2's shelf; cracked and drooping at 25%)
    b0 = on_bark(330, 160, -10)
    pts = [b0, (-30, -14, 176), (-12, -28, 184), (M[2][0] - 2, M[2][1] + 6, M[2][2] - 9)]
    g = Geo()
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        g.capsule(a, b, 11.0 - i * 2.4, 8.6 - i * 2.4, segs=14, rings=3)
    g.capsule((-24, -18, 180), (-20, -26, 206), 2.6, 1.2, segs=8, rings=2)
    g.capsule((-6, -32, 186), (6, -36, 168), 2.4, 1.0, segs=8, rings=2)
    rig.part("branch", g, BARK)
    g = Geo()
    for a, b in zip(pts, pts[1:]):
        g.capsule((a[0], a[1] - 6, a[2] + 2), (b[0], b[1] - 5, b[2] + 2), 1.4, 1.1, segs=6, rings=1)
    rig.part("branch", g, BARK_LT, outline=0.4)
    vine(rig, "branch", (-28, -24, 172), 34, seed=3)
    shelf(rig, "branch", M[2], r=(23, 17), seed=2, dx=-5.0)

    # the platforms: a mossy sibling stump by the gate (its cut top is the platform), shelf fungi
    x, y, z = M[0]
    g = Geo().lathe([(0, 0), (24, 0), (21, 6), (19.5, 20), (19.5, z - 3), (19, z), (0, z)], (x - 2, y + 6, 0), segs=28,
                    squash=(1.0, 0.86))
    rig.part("body", g, BARK)
    g = Geo().lathe([(0, 0), (19.2, 0), (19.2, 0.6), (0, 0.6)], (x - 2, y + 6, z - 0.4), segs=28, squash=(1.0, 0.86))
    rig.part("body", g, HEART, outline=0.5)
    g = Geo()
    for rr in (6.0, 11.5, 16.0):
        pts2 = [(x - 2 + math.cos(math.radians(a)) * rr, y + 6 - math.sin(math.radians(a)) * rr * 0.86, z + 0.35) for a in range(15, 166, 15)]
        for p0, p1 in zip(pts2, pts2[1:]):
            g.capsule(p0, p1, 0.6, segs=6, rings=1)
    rig.part("body", g, RINGS, outline=0, highlight=False)
    g = Geo()
    for a0 in (205, 232, 262, 292, 322):
        pts2 = [((x - 2) + math.cos(math.radians(a0)) * 20.0, (y + 6) + math.sin(math.radians(a0)) * 17.6, zz) for zz in (6, 20, 34, z - 6)]
        for p0, p1 in zip(pts2, pts2[1:]):
            g.capsule(p0, p1, 1.6, segs=6, rings=1)
    rig.part("body", g, BARK_DK, outline=0.4)
    g = Geo()
    rock(g, (x - 8, y - 2, z - 2), (16, 10, 4), seed=31, jag=0.2, p=2.4, cuts=4)
    g.clip((0, 0, z - 3.2), (0, 0, -1))
    rig.part("body", g, MOSS, finish="hair")
    shelf(rig, "body", M[1], r=(25, 18), seed=1)
    shelf(rig, "body", M[3], r=(25, 19), seed=3)

    # glowing mushrooms (a cluster knocked off at 75%), ferns, hanging vines
    glow_shrooms(rig, "shroomsA", [(-142, -24, 70, 1.2, 10), (-130, -34, 46, 1.0, -10)], seed=1)
    glow_shrooms(rig, "body", [(-58, -52, 24, 1.1, 15), (-20, -56, 8, 0.9, 0), (M[0][0] - 14, M[0][1] - 14, 22, 0.9, -15),
                               (-146, -10, 128, 1.0, 20)], seed=2)
    fern(rig, "body", (-128, -50, 2), 26, seed=1)
    fern(rig, "body", (-66, -58, 1), 22, seed=2)
    fern(rig, "body", (14, -50, 1), 18, seed=3)
    vine(rig, "vineA", (-112, -40, RIM - 2), 52, seed=7)
    vine(rig, "vineB", (-60, -46, RIM - 4), 40, seed=8)

    # pebbles and acorns on the ground
    g = Geo()
    for i, (x2, y2) in enumerate(((-166, -48), (-130, -66), (-78, -66), (28, -46))):
        rock(g, (x2, y2, 2), (5 + i, 4.5, 3.5), seed=40 + i, jag=0.2)
    rig.part("body", g, STONE_DK)

    chipped_cracks(rig, "crack1", [[on_bark(250, 140, 1.0), on_bark(255, 128, 1.0), on_bark(250, 116, 1.0)],
                                   [on_bark(318, 210, 1.0), on_bark(322, 198, 1.0), on_bark(318, 186, 1.0)]], CRACK, CHIP)
    chipped_cracks(rig, "crack2", [[on_bark(230, 80, 1.0), on_bark(235, 66, 1.0), on_bark(230, 52, 1.0)],
                                   [on_bark(290, 120, 1.0), on_bark(295, 106, 1.0), on_bark(290, 92, 1.0), on_bark(296, 80, 1.0)],
                                   [on_bark(212, 214, 1.0), on_bark(216, 202, 1.0), on_bark(212, 190, 1.0)]], CRACK, CHIP)
    chipped_cracks(rig, "crack3", [[on_bark(268, 226, 1.0), on_bark(273, 214, 1.0), on_bark(268, 202, 1.0)],
                                   [on_bark(336, 70, 1.0), on_bark(340, 58, 1.0), on_bark(336, 44, 1.0)]], CRACK, CHIP)
    # 25%: the branch cracked near the trunk (it carries mount 2, so it never moves)
    g = Geo().slab([(-33, 186), (-30, 178), (-34, 172), (-29, 164), (-25, 166), (-28, 172), (-24, 180), (-27, 188)], -24.4, 1.2)
    rig.part("crack3", g, HOLE, outline=0, highlight=False)
    g = Geo()
    for zz, sgn in ((184, 1), (170, -1)):
        g.blob((-29 + sgn * 5, -25.6, zz), (3.6, 1.2, 1.6), p=2.0, cuts=3, rot=(0, sgn * 30, 0), taper=(1.0, 0.2))
    rig.part("crack3", g, HEART, outline=0.4)
    # 25%: the trunk split open on the hollow (a ragged dark gash with splinters)
    sx = on_bark(282, 150, 0.8)
    pts3 = [(sx[0] - 4, 196), (sx[0] + 5, 182), (sx[0] - 1, 168), (sx[0] + 7, 150), (sx[0] + 1, 132), (sx[0] + 6, 112),
            (sx[0] - 6, 112), (sx[0] - 9, 132), (sx[0] - 4, 150), (sx[0] - 11, 168), (sx[0] - 6, 182)]
    g = Geo().slab(pts3, sx[1] - 0.6, 1.4)
    rig.part("split", g, HOLE, outline=0, highlight=False)
    g = Geo()
    for zz, sgn in ((186, 1), (166, -1), (146, 1), (124, -1)):
        g.blob((sx[0] + sgn * 7, sx[1] - 2.4, zz), (5.0, 1.6, 2.0), p=2.0, cuts=3, rot=(0, sgn * 30, 0), taper=(1.0, 0.2))
    rig.part("split", g, HEART, outline=0.4)
    for j, pts4 in (("rubble1", [(-160, -44), (-140, -56)]), ("rubble2", [(-60, -64), (-128, -66), (-92, -70)]),
                    ("rubble3", [(-160, -62), (22, -62), (-80, -72), (-140, -70)])):
        g, gb = Geo(), Geo()
        for k, (x2, y2) in enumerate(pts4):
            rock(g, (x2, y2, 3), (8, 6, 5), seed=sum(map(ord, j)) + k, jag=0.25)
            gb.blob((x2 + 9, y2 - 2, 2.2), (6.0, 2.4, 2.0), p=3.0, cuts=3, rot=(0, 0, k * 40))
        rig.part(j, g, STONE_DK)
        rig.part(j, gb, BARK_LT, outline=0.5)

    # flags: on the toadstool's cap and on the boulders' shoulder
    flag(rig, "root", "flagA", (-108, 30, RIM + 74), length=30, height=18, pole=RIM + 48)
    flag(rig, "root", "flagB", (-150, 30, 172), length=24, height=15, pole=118)

    # Treasury in front of the left foot
    g = Geo()
    cyl(g, (-156, -60, 0), (-156, -60, 12), 10, 12.5, bevel=1.2)
    rig.part("treasury1", g, "#B8A47E", finish="hair", outline=0.8)
    g = Geo()
    for ddx, ddy, ddz in ((-4, 0, 14), (3, -2, 15), (0, 3, 17), (5, 2, 13), (-6, -3, 12), (1, -5, 13)):
        g.sphere((-156 + ddx, -60 + ddy, ddz), 3.4, cuts=2)
    rig.part("treasury1", g, BERRY, finish="gloss", outline=0.5)
    g = Geo()
    for ddx, ddz in ((-14, 3), (-10, 2.5), (-12, 6)):
        g.blob((-156 + ddx + 26, -64, ddz), (2.6, 2.4, 3.0), p=2.2)
    rig.part("treasury1", g, "#8A6440", outline=0.5)
    g = Geo()
    rock(g, (-164, -40, 6), (13, 10, 7), seed=51, jag=0.12, p=2.4)
    rock(g, (-162, -42, 14), (10, 8, 5), seed=52, jag=0.12, p=2.4)
    rig.part("treasury2", g, FUR, finish="hair")
    g = Geo()
    for k in range(5):
        g.blob((-142 + (k % 3) * 5.4 - 5, -58, 7 + (k // 3) * 5), (3.0, 2.6, 2.6), p=6.0, cuts=2)
    rig.part("treasury2", g, HONEY, finish="gloss", outline=0.5)
    g = Geo()
    for x0 in (-66, -56):
        pts5 = [(x0, -72, 2), (x0 + 8, -72, 8), (x0 + 18, -72, 12), (x0 + 26, -70, 12)]
        for i, (a, b) in enumerate(zip(pts5, pts5[1:])):
            g.capsule(a, b, 2.8 - i * 0.6, 2.8 - (i + 1) * 0.6)
    rig.part("treasury3", g, BONE)
    g = Geo()
    for k, (x2, z2) in enumerate(((-76, 3), (-70, 4), (-73, 9))):
        rock(g, (x2, -74, z2), (3.6, 3, 3), seed=60 + k, jag=0.15)
    rig.part("treasury3", g, OCHRE, finish="gloss", outline=0.5)


def crumble(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "shroomsA": {"hide": True}, "rubble1": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "fire1": {"show": True}, "scorch": {"show": True},
                     "tear": {"show": True}, "curtain": {"r": -6.0, "x": 1.0}, "vineB": {"hide": True}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "fire2": {"show": True}, "split": {"show": True},
                     "toad": {"r": 18.0, "x": -6.0, "z": -10.0}, "spike": {"hide": True}, "stub": {"show": True},
                     "curtain": {"r": -16.0, "x": 2.0, "z": -2.0}, "vineA": {"show": True}})
    return pose


MOSSY_DEN = base_module(
    "stone", "Mossy Den", height=300, width=190, canvas=(460, 640), feet=(350, 590),
    build=build, crumble=crumble, mount_depth=DEPTHS, skin="mossy_den",
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((-93, -54, 8), 3, 30), (on_bark(228, 124, -3), 2, 16), (on_bark(300, 182, -3), 2, 14),
            ((-140, -36, 76), 1, 20), ((-56, -60, 30), 2, 18), ((-150, -20, 140), 1, 16)],
    smoke=[((-86, 0, RIM + 10), 2), ((-110, -30, 160), 3), ((-150, -10, 104), 3)],
    horn=(-96, 316), yaw=BASE_YAW,
    extra_meta={
        "collapseMaterial": "stone",
        # the stump's crown with its toadstool falls toward the lane; the branch with it
        "topple": [topple_lu(-176, 14, 150, delay_ms=0, push=1.0, sink_lu=34)],
        "rubbleColors": [BARK, BARK_DK, STONE, MOSS],
        "dustColor": "#B3A386",
        "ambientLu": [ambient_lu("fireflies", (-140, -36, 80), 22, 1.0), ambient_lu("fireflies", (-56, -60, 34), 20, 1.0),
                      ambient_lu("fireflies", (-150, -20, 140), 18, 0.8), ambient_lu("fireflies", (-90, -40, RIM - 20), 24, 0.8),
                      ambient_lu("fireflies", (6, -52, 30), 18, 0.6)],
    },
)

# ---------------------------------------------------------------------------------------------------
# Frost Cave (round 2)

ROCK = "#868994"         # cold rock (large areas)
ROCK_LT = "#989BA6"
ROCK_DK = "#71737E"
ROCK_DKR = "#63646E"
ICE = "#CFE6F0"          # pale ice (glossy)
ICE_LT = "#E4F2F7"
ICE_DK = "#A9C7D4"
ICE_DKR = "#8DADBC"
CRYS = "#B6D9E8"         # the crystals: a deeper blue-white than the ice, so they read against snow
CRYS_DK = "#7FA9BF"
CRYS_GLOW = "#EAF7FC"    # the lit facet of a crystal (unshaded)
SNOW = "#F2F4F4"
SNOW_DK = "#DCE3E7"      # snow in shade
FUR_W = "#E3E1DA"
FISH = "#A9B5BC"
FISH_DK = "#7E8B93"
F_CRACK = "#3C4450"
F_CHIP = "#C9D6DC"
CAVE_IN = "#1D232B"
F_SOOT = "#4A4E56"
WOOD_DK = "#5E4836"
HIDE = "#A88A6A"
FC_CAVE = (-104.0, -44.0)


def _cap(rig, joint, center, radii, seed, z_cut, color=SNOW, rot=(0, 0, 0), jag=0.12):
    """A snow cap: the top of a lumpy rock copy a little bigger than the rock it sits on, cut flat below."""
    g = Geo()
    rock(g, center, radii, seed=seed, jag=jag, rot=rot)
    g.clip((0, 0, z_cut), (0, 0, -1))
    rig.part(joint, g, color, finish="gloss")


def ice_ledge(rig, joint, m, r=(26.0, 19.0), t=9.0, seed=0, icicle_seed=0):
    """A turret ledge of ice whose snow cushion's top is exactly at the mount m (a slab of glossy ice, a
    snow layer on it, icicles under its front edge)."""
    x, y, z = m
    rx, ry = r
    g = Geo()
    rock(g, (x - 2, y + 4, z - t * 0.55), (rx, ry, t * 0.6), seed=seed, jag=0.06, p=3.0)
    g.clip((0, 0, z - 2.2), (0, 0, 1))
    rig.part(joint, g, ICE, finish="gloss")
    g = Geo()
    rock(g, (x - 2, y + 4.5, z - 1.2), (rx - 1.2, ry - 0.8, 3.4), seed=seed + 5, jag=0.05, p=2.6)
    g.clip((0, 0, z), (0, 0, 1))
    rig.part(joint, g, SNOW, finish="gloss", outline=0.5)
    g = Geo()
    icicles(g, x - 2 - rx * 0.8, x - 2 + rx * 0.8, y + 4 - ry * 0.78, z - t * 1.05, length=(5.0, 11.0), r=(1.2, 2.0),
            every=4.6, seed=icicle_seed)
    rig.part(joint, g, ICE_LT, finish="gloss", outline=0.4)


def frozen_falls(rig, joint_hi, joint_lo):
    """The frozen waterfall down the left flank: ice columns poured over the shoulder's lip, bulges, a
    fringe of icicles at the lip and a frozen pool at its foot (the lower half shatters at 25%)."""
    rnd = random.Random(77)
    hi, hi_lt, lo, lo_lt = Geo(), Geo(), Geo(), Geo()
    for k in range(7):
        x = -163.0 + k * 4.6 + rnd.uniform(-0.6, 0.6)
        y = -16.0 - k * 1.2
        top = 150.0 - abs(k - 3) * 4.0
        r = rnd.uniform(3.6, 5.2)
        pts = [(x + math.sin(z * 0.06 + k) * 1.6, y - (150 - z) * 0.06, z) for z in (top, 118.0, 86.0, 58.0, 30.0, 4.0)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            (hi if k % 2 else hi_lt) if a[2] > 58 else None
            dst = (hi if k % 2 else hi_lt) if a[2] > 60 else (lo if k % 2 else lo_lt)
            dst.capsule(a, b, r * (1.0 + 0.1 * (i % 2)), r, segs=10, rings=2)
        for z in (rnd.uniform(96, 130), rnd.uniform(20, 50)):
            dst = (hi if k % 2 else hi_lt) if z > 60 else (lo if k % 2 else lo_lt)
            dst.blob((x, y - (150 - z) * 0.06 - 1.5, z), (r + 1.6, r * 0.9, rnd.uniform(5, 8)), p=2.2, cuts=3)
    rig.part(joint_hi, hi, ICE, finish="gloss", outline=0.5)
    rig.part(joint_hi, hi_lt, ICE_LT, finish="gloss", outline=0.5)
    rig.part(joint_lo, lo, ICE, finish="gloss", outline=0.5)
    rig.part(joint_lo, lo_lt, ICE_LT, finish="gloss", outline=0.5)
    # the lip it pours over, with a snow roll and icicles
    g = Geo()
    g.blob((-148, -16, 152), (20, 7, 4.6), p=2.3, cuts=4)
    rig.part(joint_hi, g, SNOW, finish="gloss")
    g = Geo()
    icicles(g, -168, -128, -24, 148, length=(6, 13), r=(1.3, 2.2), every=3.8, seed=5)
    rig.part(joint_hi, g, ICE_LT, finish="gloss", outline=0.4)
    # the frozen pool and its snowy rim
    g = Geo()
    g.blob((-147, -36, 1.2), (19, 11, 2.2), p=2.4, cuts=4)
    rig.part("body", g, ICE_LT, finish="gloss", outline=0.5)
    g = Geo()
    for a in range(200, 345, 18):
        px, py = -147 + math.cos(math.radians(a)) * 20, -36 + math.sin(math.radians(a)) * 12
        g.blob((px, py, 2.6), (6.0, 4.0, 3.2), p=2.2, cuts=3)
    rig.part("body", g, SNOW, finish="gloss", outline=0.5)


def rib_arch(rig, joint, joint_r, cx, cy):
    """Mammoth ribs arching over the cave mouth, rimed with frost; the right-hand ribs are their own
    joint (one breaks at 50%)."""
    bone_l, bone_r, rime_l, rime_r = Geo(), Geo(), Geo(), Geo()
    for i in range(4):
        y = cy - 16.0 + i * 5.0
        w = 30.0 - i * 2.4
        h = 76.0 - i * 5.0
        for side in (-1, 1):
            pts = []
            for k in range(9):
                t = k / 8.0
                # a curved rib: rises from the ground, bows outward, leans in to the apex
                ang = math.pi * 0.5 * t
                x = cx + side * (w * math.cos(ang) + 6.0 * math.sin(math.pi * t) * (1 - t))
                z = h * math.sin(ang) ** 0.9
                pts.append((x, y, z))
            g = bone_l if side < 0 else bone_r
            rm = rime_l if side < 0 else rime_r
            for k, (a, b) in enumerate(zip(pts, pts[1:])):
                rr = 3.4 - 1.4 * (k / 8.0)
                g.capsule(a, b, rr, rr - 0.17, segs=10, rings=2)
                if k >= 2:
                    rm.capsule((a[0], a[1] - 1.2, a[2] + rr * 0.7), (b[0], b[1] - 1.2, b[2] + rr * 0.7), rr * 0.55, segs=8, rings=1)
        # the vertebra at the apex
        bone_l.blob((cx, y - 0.5, h + 2.0), (4.6, 4.0, 3.6), p=2.4, cuts=3)
    rig.part(joint, bone_l, BONE)
    rig.part(joint_r, bone_r, BONE)
    rig.part(joint, rime_l, SNOW, finish="gloss", outline=0.4)
    rig.part(joint_r, rime_r, SNOW, finish="gloss", outline=0.4)


def build_frost(rig, M):
    cx, cy = FC_CAVE
    for j, pos in (("dome", (-80, 12, 230)), ("slab", (-52, -24, 250)), ("topcl", (-112, 20, 262)),
                   ("crysA", (-156, -2, 126)), ("icA", (-40, -26, 226)), ("ribR", (cx + 28, cy - 12, 0)),
                   ("curtain", (cx, cy - 14, 64)), ("fallsHi", (-150, -20, 150)), ("fallsLo", (-150, -26, 60))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "fire1", "fire2", "scorch", "breach",
              "fallsBroken", "tear", "bare"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)

    # damage fires: the curtain and the gate pillar's timber (50%); the shoulder and the summit (25%)
    flames(rig, "fire1", [(cx - 12, cy - 18, 30, 1.0), (cx + 4, cy - 20, 18, 0.7), (M[0][0] - 8, M[0][1] - 14, 26, 0.8)])
    flames(rig, "fire2", [(-150, -30, 118, 1.1), (-60, -34, 176, 0.9), (-96, -30, 238, 0.85)])
    g = Geo()
    for x, y, z, rx, rz in ((cx - 8, cy - 10, 74, 14, 10), (M[0][0] - 4, M[0][1] - 6, 44, 10, 12), (-150, -34, 136, 12, 9)):
        g.blob((x, y, z), (rx, 2.4, rz), p=2.2, taper=(1.0, 0.4))
    rig.part("scorch", g, F_SOOT, outline=0, highlight=False)

    # the rock mound: craggy boulders (coarse, faceted), a leaning body, the front shelf and the summit
    g = Geo()
    rock(g, (-92, 18, 46), (80, 44, 50), seed=101, jag=0.16, cuts=3)
    rock(g, (-142, 22, 96), (28, 34, 66), seed=102, jag=0.17, cuts=3)
    rig.part("body", g, ROCK)
    g = Geo()
    rock(g, (-120, -18, 26), (34, 22, 28), seed=107, jag=0.18, cuts=3)
    rock(g, (-44, -14, 30), (30, 24, 32), seed=108, jag=0.18, cuts=3)
    rig.part("body", g, ROCK_DK)
    g = Geo()
    rock(g, (-80, 12, 142), (60, 40, 50), seed=104, jag=0.17, rot=(0, -8, 0), cuts=3)
    rig.part("body", g, ROCK_LT)
    g = Geo()
    rock(g, (-36, -8, 184), (38, 30, 18), seed=106, jag=0.15, rot=(0, -6, 0), cuts=3)
    rig.part("body", g, ROCK)
    g = Geo()
    rock(g, (-78, 12, 220), (48, 34, 34), seed=105, jag=0.16, cuts=3)
    rig.part("body", g, ROCK)
    for c, r, seed, z_cut in (((-120, -19, 29), (35, 23, 28), 107, 46), ((-44, -15, 33), (31, 25, 32), 108, 54)):
        g = Geo()
        rock(g, c, r, seed=seed, jag=0.18, cuts=3)
        g.clip((0, 0, z_cut), (0.12, 0.0, -1))
        rig.part("body", g, SNOW, finish="gloss")
    g = Geo()
    for x, y, z, h, w in ((-84, -40, 40, 34, 3.0), (-66, -38, 120, 26, 2.6), (-112, -32, 168, 22, 2.4)):
        g.blob((x, y, z), (w, 2.0, h * 0.5), p=2.0, cuts=3, taper=(0.4, 1.0))
    rig.part("body", g, ROCK_DKR, outline=0, highlight=False)
    # world wave A part 2: broad strata on the cold rock (the Cave Hold's language, kit_wa.strata) in place of the rows
    # of darker flat stones, which read as dashes at game scale; permanent fissures with chipped edges, frost streaks
    def boulder(*a, **k):
        g_ = Geo()
        rock(g_, *a, **k)
        return g_
    boxes = [(m[0] - 45.0, m[0] + 45.0, m[2] - 6.0, m[2] + 75.0) for m in M]
    rocks = {
        "foot": (boulder((-92, 18, 46), (80, 44, 50), seed=101, jag=0.16, cuts=3), "body", ROCK, -92, 80),
        "frontL": (boulder((-120, -18, 26), (34, 22, 28), seed=107, jag=0.18, cuts=3), "body", ROCK_DK, -120, 34),
        "frontR": (boulder((-44, -14, 30), (30, 24, 32), seed=108, jag=0.18, cuts=3), "body", ROCK_DK, -44, 30),
        "body": (boulder((-80, 12, 142), (60, 40, 50), seed=104, jag=0.17, rot=(0, -8, 0), cuts=3), "body", ROCK_LT, -80,
                 60),
        "summit": (boulder((-78, 12, 220), (48, 34, 34), seed=105, jag=0.16, cuts=3), "body", ROCK, -78, 48),
    }
    for (joint, colour), g in KW.strata(rig, rocks, [
            ("foot", -178, -34, 88, 5.0, 8.0, 2.0), ("foot", -178, -34, 70, 4.0, 10.0, 2.3),
            ("frontL", -158, -82, 32, 3.0, 9.0, 2.0), ("frontR", -78, -10, 40, 3.0, 9.0, 2.1),
            ("frontR", -78, -10, 19, 3.0, 7.0, 1.8),
            ("body", -148, -84, 141, 4.0, 9.0, 2.1), ("body", -148, -84, 118, 3.0, 7.0, 1.8),
            ("summit", -130, -40, 229, 4.0, 7.0, 1.8), ("summit", -130, -40, 211, 3.0, 10.0, 2.3)], boxes).items():
        rig.part(joint, g, colour, outline=0)
    for g_, *_ in rocks.values():
        g_.bm.free()
    chipped_cracks(rig, "body", [[(-136, -34, 110), (-131, -34, 100), (-136, -34, 90)], [(-54, -38, 156), (-49, -38, 146)],
                                 [(-108, -30, 214), (-102, -30, 206)], [(-160, -26, 52), (-155, -26, 42)]], ROCK_DKR, ROCK_LT, w=1.4)
    g = Geo()
    for x, y, z, h in ((-44, -42, 90, 22), (-126, -36, 128, 18), (-92, -36, 104, 14), (-60, -32, 196, 12), (-150, -26, 46, 16),
                       (-30, -36, 160, 14)):
        g.blob((x, y, z), (2.2, 1.4, h * 0.5), p=2.0, cuts=3, taper=(0.5, 1.0))
    rig.part("body", g, ICE_LT, finish="gloss", outline=0)
    # ice glaze poured over the foot beside the falls (glossy sheets with lighter flow lines)
    g, gl = Geo(), Geo()
    for x, y, z, rx, rz in ((-134, -38, 40, 16, 26), (-118, -44, 22, 12, 16)):
        g.blob((x, y, z), (rx, 4.0, rz), p=2.4, cuts=4, taper=(1.1, 0.7))
        for k in range(3):
            gl.capsule((x - rx * 0.5 + k * rx * 0.45, y - 3.6, z + rz * 0.6), (x - rx * 0.55 + k * rx * 0.45, y - 3.6, z - rz * 0.5), 0.9)
    rig.part("body", g, ICE, finish="gloss", outline=0.5)
    rig.part("body", gl, ICE_LT, finish="gloss", outline=0)
    # a lit ice window in the mound (a round hole with a warm glow, a hide flap and an icicle fringe)
    wx, wz, wy = -102.0, 118.0, -36.0
    g = Geo()
    cyl(g, (wx, wy + 3.0, wz), (wx, wy - 2.0, wz), 9.0, bevel=1.0, segs=20)
    rig.part("body", g, ROCK_DKR, outline=0.5)
    g = Geo()
    cyl(g, (wx, wy - 1.6, wz), (wx, wy - 2.4, wz), 6.4, bevel=0.2, segs=20)
    rig.part("body", g, glow="#FFD89A", outline=0)
    g = Geo().slab([(wx - 7.0, wz + 7.0), (wx + 1.0, wz + 7.0), (wx - 1.5, wz - 4.0), (wx - 7.0, wz - 2.0)], wy - 3.0, 1.2)
    rig.part("body", g, HIDE, outline=0.4)
    g = Geo()
    icicles(g, wx - 9, wx + 9, wy - 3.2, wz + 8.4, length=(4, 8), r=(0.9, 1.4), every=3.0, seed=21)
    rig.part("body", g, ICE_LT, finish="gloss", outline=0.3)
    # snow on the ledges: thin, wind-cut caps (the tops of slightly bigger copies, cut on a slant)
    for c, r, seed, z_cut, n, rot in (((-142, 21, 100), (30, 36, 66), 102, 150, (0.18, 0.0, -1), (0, 0, 0)),
                                      ((-80, 11, 146), (62, 42, 48), 104, 178, (-0.22, 0.05, -1), (0, -8, 0)),
                                      ((-36, -8, 188), (40, 32, 18), 106, 197, (0.0, 0.0, -1), (0, -6, 0))):
        g = Geo()
        rock(g, c, r, seed=seed, jag=0.15, rot=rot)
        g.clip((0, 0, z_cut), n)
        rig.part("body", g, SNOW, finish="gloss")
    # snow drifts against the foot
    g = Geo()
    for x, y, rx, rz in ((-158, -44, 14, 7), (-126, -54, 16, 7), (-78, -58, 16, 6), (-44, -56, 14, 6), (14, -50, 13, 5),
                         (-22, -52, 10, 5), (20, -46, 8, 5)):
        g.blob((x, y, 0.5), (rx, 10, rz), p=2.2, cuts=4)
    g.clip((0, 0, 0.2), (0, 0, -1))
    rig.part("body", g, SNOW, finish="gloss")
    g = Geo()
    rock(g, (27, -40, 5), (8, 7, 6), seed=141, jag=0.12)
    rig.part("body", g, ICE_DK, finish="gloss")

    # the summit's snow cap (its front slab slides at 50%), drapes over the edge with icicles
    g = Geo()
    rock(g, (-78, 11, 226), (52, 37, 33), seed=105, jag=0.15)
    g.clip((0, 0, 236), (0.1, 0.0, -1))
    rig.part("dome", g, SNOW, finish="gloss")
    g = Geo()
    g.blob((-50, -20, 246), (22, 12, 16), p=2.1, cuts=5, rot=(0, 16, -20))
    g.clip((0, 0, 236), (0, 0, -1))
    rig.part("slab", g, SNOW, finish="gloss")
    g = Geo()
    drapes = []
    for a in range(200, 340, 17):
        px, py = -78 + math.cos(math.radians(a)) * 49, 11 + math.sin(math.radians(a)) * 34
        g.blob((px, py, 238), (8.0, 5.0, 5.2), p=2.2, cuts=4, taper=(0.75, 1.0))
        drapes.append((px, py - 2.0, 233))
    rig.part("dome", g, SNOW, finish="gloss")
    g = Geo()
    icicles_at(g, [p for p in drapes if p[0] < -50], length=(7, 15), r=(1.5, 2.4), seed=3)
    rig.part("dome", g, ICE_LT, finish="gloss", outline=0.4)
    g = Geo()
    icicles_at(g, [p for p in drapes if p[0] >= -50], length=(7, 15), r=(1.5, 2.4), seed=4)
    rig.part("icA", g, ICE_LT, finish="gloss", outline=0.4)
    # the bare rock under the slab (shown at 25%, when the slab is gone)
    g = Geo()
    rock(g, (-52, -18, 238), (18, 11, 10), seed=111, jag=0.2)
    rig.part("bare", g, ROCK_DK)

    # crystals: a crown of big crystals bursting through the summit's snow (knocked askew at 25%), a
    # cluster on the left shoulder (a crystal snaps off at 75%), small ones at the cave mouth and the shelf
    g, gl = Geo(), Geo()
    crystal_cluster(g, gl, (-118, 20, 236), [(100, -4, 70, 11.0), (124, 4, 56, 9.0), (146, 10, 42, 7.5), (80, -8, 46, 8.0),
                                              (112, 22, 50, 8.0), (165, 14, 30, 6.0)], seed=1)
    rig.part("topcl", g, CRYS, finish="gloss", outline_hex=CRYS_DK)
    rig.part("topcl", gl, glow=CRYS_GLOW, outline=0)
    g = Geo()
    for x, z, rx in ((-122, 244, 16), (-104, 242, 12), (-136, 240, 10)):
        g.blob((x, 8, z), (rx, 9, 5), p=2.2, cuts=4)
    rig.part("topcl", g, SNOW, finish="gloss", outline=0.5)
    g, gl = Geo(), Geo()
    crystal_cluster(g, gl, (-148, -8, 120), [(108, 16, 44, 7.4), (86, 24, 30, 5.6), (128, 26, 28, 5.2), (96, 34, 20, 4.2)], seed=2)
    rig.part("body", g, CRYS, finish="gloss", outline_hex=CRYS_DK)
    rig.part("body", gl, glow=CRYS_GLOW, outline=0)
    g, gl = Geo(), Geo()
    crystal_cluster(g, gl, (-148, -10, 128), [(146, 22, 26, 4.8)], seed=3)
    rig.part("crysA", g, CRYS, finish="gloss", outline_hex=CRYS_DK)
    rig.part("crysA", gl, glow=CRYS_GLOW, outline=0)
    g, gl = Geo(), Geo()
    crystal_cluster(g, gl, (-62, -48, 4), [(76, 22, 32, 5.8), (50, 28, 22, 4.6), (100, 18, 18, 4.0)], seed=4)
    crystal_cluster(g, gl, (-64, -36, 196), [(74, 30, 24, 4.6), (104, 26, 18, 3.8)], seed=5)
    crystal_cluster(g, gl, (-28, -30, 140), [(28, 24, 26, 5.0), (52, 30, 20, 4.2), (8, 18, 15, 3.4)], seed=8)
    crystal_cluster(g, gl, (-150, -24, 4), [(118, 30, 22, 4.6), (92, 34, 15, 3.6)], seed=9)
    rig.part("body", g, CRYS, finish="gloss", outline_hex=CRYS_DK)
    rig.part("body", gl, glow=CRYS_GLOW, outline=0)

    # the cave: a dark mouth, a rim of darker rock, a warm hearth glow deep inside
    g = Geo().blob((cx, cy + 12, 24), (28, 10, 40), p=2.2, cuts=5)
    g.clip((0, 0, 0.5), (0, 0, -1))
    rig.part("body", g, ROCK_DKR)
    g = Geo().blob((cx, cy + 4, 22), (23, 8, 35), p=2.2, cuts=5)
    g.clip((0, 0, 0.5), (0, 0, -1))
    rig.part("body", g, CAVE_IN, highlight=False)
    g = Geo().blob((cx + 4, cy - 4, 6), (12, 4, 10), p=2.0)
    rig.part("body", g, glow="#E8A868", outline=0)
    g = Geo().blob((cx + 4, cy - 7, 4), (5.5, 3, 5.5), p=2.0)
    rig.part("body", g, glow="#FFF0CC", outline=0)
    g = Geo()
    icicles(g, cx - 20, cx + 20, cy - 4, 56, length=(5, 10), r=(1.1, 1.8), every=4.0, seed=8)
    rig.part("body", g, ICE_LT, finish="gloss", outline=0.4)
    # the team hide curtain drawn half across the mouth (on a bone pole; it burns at 50%)
    g = Geo().capsule((cx - 24, cy - 14, 64), (cx + 8, cy - 14, 66), 1.5)
    rig.part("curtain", g, BONE, outline=0.5)
    cur = [(cx - 23, 65), (cx - 2, 66), (cx - 1, 40), (cx - 6, 18), (cx - 12, 4), (cx - 20, 1), (cx - 24, 10)]
    g = Geo().slab(cur, cy - 13.0, 1.6)
    rig.part("curtain", g, team=True)
    g = Geo()
    for x, z in ((cx - 14, 54), (cx - 9, 42), (cx - 15, 30)):
        g.blob((x, cy - 14.2, z), (2.2, 0.6, 1.6), p=2.0)
    rig.part("curtain", g, "#C98A3D", outline=0, highlight=False)
    g = Geo().slab([(cx - 1, 40), (cx - 8, 31), (cx - 3, 24)], cy - 14.4, 0.8)    # a rip (50%)
    rig.part("tear", g, CAVE_IN, outline=0, highlight=False)

    # the rib arch and the mammoth skull with curled tusks over it
    rib_arch(rig, "body", "ribR", cx, cy)
    g = Geo().blob((cx, cy - 20, 84), (10, 8, 9), p=2.3)
    g.blob((cx, cy - 24, 75), (6.0, 5.4, 4.6), p=2.3)
    rig.part("body", g, BONE)
    g = Geo().sphere((cx - 4.0, cy - 27.5, 84), 2.4, cuts=2).sphere((cx + 4.0, cy - 27.5, 84), 2.4, cuts=2)
    rig.part("body", g, CAVE_IN, outline=0, highlight=False)
    g = Geo()
    g.blob((cx, cy - 22, 92), (8.0, 6.0, 2.6), p=2.2)
    rig.part("body", g, SNOW, finish="gloss", outline=0.4)
    g = Geo()
    for s in (-1, 1):
        pts = [(cx + s * 6, cy - 24, 74), (cx + s * 14, cy - 28, 64), (cx + s * 24, cy - 28, 62), (cx + s * 30, cy - 26, 70),
               (cx + s * 28, cy - 24, 79)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 3.6 - i * 0.7, 3.6 - (i + 1) * 0.7)
    rig.part("body", g, BONE)

    # bone torches flanking the arch
    for tx, tz in ((cx - 38, 42), (cx + 38, 46)):
        g = Geo().capsule((tx, cy - 22, tz - 32), (tx, cy - 22, tz), 1.8, 1.4)
        g.lathe([(0.1, 0), (3.8, 3), (3.4, 7), (0.1, 7.5)], (tx, cy - 22, tz - 1), (tx, cy - 22, tz + 6), segs=10)
        rig.part("body", g, BONE, outline=0.6)
        g = Geo().blob((tx, cy - 23, tz + 11), (3.8, 3.0, 6.8), p=2.0, taper=(1.0, 0.25))
        rig.part("body", g, glow="#FFC47A", outline=0)
        g = Geo().blob((tx, cy - 25, tz + 9), (1.8, 1.5, 3.4), p=2.0, taper=(1.0, 0.3))
        rig.part("body", g, glow="#FFF0CC", outline=0)

    # a painted team hide on two bone rods on the rock face, rimed at the top
    hx, hz, hy = -122.0, 176.0, -30.0
    g = Geo().slab([(hx - 15, hz + 25), (hx + 15, hz + 27), (hx + 19, hz), (hx + 11, hz - 21), (hx, hz - 27),
                    (hx - 12, hz - 21), (hx - 18, hz)], hy, 2.0)
    rig.part("body", g, team=True)
    g = Geo().capsule((hx - 20, hy - 1, hz + 25), (hx + 20, hy - 1, hz + 29), 1.6)
    g.capsule((hx - 16, hy - 1, hz - 21), (hx + 16, hy - 1, hz - 23), 1.2)
    rig.part("body", g, BONE, outline=0.6)
    g = Geo().blob((hx, hy - 2.5, hz + 30.5), (17.0, 2.6, 2.2), p=2.2)
    rig.part("body", g, SNOW, finish="gloss", outline=0.4)
    g = Geo()
    for k in range(3):
        a = math.radians(90 + 120 * k)
        g.blob((hx + math.cos(a) * 5.4, hy - 1.6, hz + 2 + math.sin(a) * 5.4), (4.6, 0.8, 1.8), p=2.0,
               rot=(0, -math.degrees(a), 0))
    rig.part("body", g, "#C98A3D", outline=0.5)

    frozen_falls(rig, "fallsHi", "fallsLo")
    # 25%: the lower falls shattered into a jagged stump and shards on the pool
    g = Geo()
    for k in range(6):
        x = -162.0 + k * 5.2
        h = 58.0 - (k % 3) * 9.0
        g.lathe([(0.0, 0.0), (4.2, 0.0), (3.4, h * 0.5), (0.0, h)], (x, -26 - k, 60 - h + 2), (x + 1, -26 - k, 60 + 2), segs=6)
    rig.part("fallsBroken", g, ICE_DK, finish="gloss")
    g = Geo()
    rnd = random.Random(9)
    for k in range(7):
        x, y = -168 + k * 6.0, -40 - rnd.uniform(0, 8)
        g.lathe([(0.0, 0.0), (rnd.uniform(2.4, 3.6), 0.0), (0.0, rnd.uniform(5, 9))], (x, y, 1.0), (x + rnd.uniform(-4, 4), y, 8), segs=5)
    rig.part("fallsBroken", g, ICE_LT, finish="gloss", outline=0.4)

    # the mounts: an ice pillar in a timber frame by the gate, ice ledges on the mound
    x, y, z = M[0]
    g = Geo()
    rock(g, (x - 4, y + 10, z * 0.42), (22, 20, z * 0.46), seed=121, jag=0.1, p=2.6)
    rig.part("body", g, ICE_DK, finish="gloss")
    g = Geo()
    rock(g, (x - 6, y + 12, z * 0.62), (20, 18, z * 0.34), seed=122, jag=0.12, p=2.6)
    rig.part("body", g, ICE, finish="gloss")
    g = Geo()
    for dx in (-18, 12):
        g.capsule((x + dx, y - 6, 0), (x + dx - 2, y - 6, z - 6), 2.6, 2.2)
    for zz in (16, 38):
        g.capsule((x - 21, y - 9, zz), (x + 15, y - 9, zz + 2), 2.0)
    rig.part("body", g, WOOD_DK, outline=0.6)
    g = Geo()
    for zz in (17, 39):
        g.capsule((x - 4, y - 11.4, zz - 3), (x - 4, y - 11.4, zz + 4), 1.0)
    rig.part("body", g, "#B8A47E", outline=0.4)
    ice_ledge(rig, "body", M[0], r=(24, 18), seed=131, icicle_seed=11)
    ice_ledge(rig, "body", M[1], r=(26, 18), seed=132, icicle_seed=12)
    ice_ledge(rig, "body", (M[2][0] - 1.0, M[2][1], M[2][2]), r=(21, 19), seed=133, icicle_seed=13)
    ice_ledge(rig, "body", M[3], r=(27, 20), seed=134, icicle_seed=14)
    # the summit ledge's snow ramp into the dome
    g = Geo()
    g.blob((M[3][0] - 14, M[3][1] + 14, M[3][2] - 6), (20, 14, 9), p=2.2, cuts=4)
    g.clip((0, 0, M[3][2] - 0.5), (0, 0, 1))
    rig.part("body", g, SNOW, finish="gloss")

    # cracks (rock and ice), a breach in the rock face (25%), rubble of rock, ice and snow
    chipped_cracks(rig, "crack1", [[(-70, -36, 128), (-64, -36, 116), (-71, -36, 104), (-65, -36, 92)],
                                   [(-128, -30, 64), (-122, -30, 54), (-128, -30, 42)]], F_CRACK, F_CHIP)
    chipped_cracks(rig, "crack2", [[(-150, -30, 60), (-144, -30, 48), (-150, -30, 36)],
                                   [(-96, -32, 150), (-88, -32, 140), (-93, -32, 128)],
                                   [(-48, -38, 60), (-42, -38, 50), (-46, -38, 40)],
                                   [(-156, -24, 140), (-151, -24, 126), (-156, -24, 112)]], F_CRACK, F_CHIP)
    chipped_cracks(rig, "crack3", [[(-84, -26, 262), (-76, -26, 252), (-82, -26, 240)],
                                   [(-36, -40, 110), (-30, -40, 98), (-34, -40, 86)]], F_CRACK, F_CHIP)
    bx, bz = -66.0, 92.0
    g = Geo().slab([(bx - 15, bz - 10), (bx - 5, bz - 17), (bx + 9, bz - 13), (bx + 16, bz - 2), (bx + 12, bz + 11),
                    (bx + 1, bz + 17), (bx - 11, bz + 12), (bx - 17, bz + 1)], -37.4, 1.2)
    rig.part("breach", g, CAVE_IN, outline=0, highlight=False)
    g, gl = Geo(), Geo()
    crystal_cluster(g, gl, (bx - 2, -34, bz - 10), [(80, 20, 12, 3.0), (110, 28, 9, 2.4)], seed=6)
    rig.part("breach", g, ICE, finish="gloss")
    rig.part("breach", gl, ICE_LT, finish="gloss", outline=0)
    g = Geo()
    for x2, z2, r2 in ((bx - 16, bz - 10, 4.0), (bx + 15, bz - 10, 3.4), (bx + 16, bz + 9, 3.0), (bx - 15, bz + 11, 3.2)):
        g.blob((x2, -38.0, z2), (r2, 2.6, r2 * 0.8), p=2.6)
    rig.part("breach", g, ROCK_LT, outline=0.5)
    for j, pts in (("rubble1", [(-160, -44), (-140, -56)]), ("rubble2", [(-60, -64), (-128, -66), (-92, -70)]),
                   ("rubble3", [(-160, -62), (22, -62), (-80, -72), (-140, -70)])):
        g, gs, gi = Geo(), Geo(), Geo()
        for k, (x2, y2) in enumerate(pts):
            rock(g, (x2, y2, 3), (8, 6, 5), seed=sum(map(ord, j)) + k, jag=0.25)
            gs.blob((x2 + 9, y2 - 2, 2.4), (6.0, 4.4, 3.0), p=2.2, cuts=3)
            gi.lathe([(0.0, 0.0), (2.6, 0.0), (0.0, 7.0)], (x2 - 6, y2 - 4, 1.0), (x2 - 9, y2 - 5, 7.5), segs=5)
        rig.part(j, g, ROCK_DK)
        rig.part(j, gs, SNOW, finish="gloss", outline=0.5)
        rig.part(j, gi, ICE_LT, finish="gloss", outline=0.4)

    # flags: on the snow dome's top and the left shoulder
    flag(rig, "root", "flagA", (-90, 24, 318), length=30, height=18, pole=258)
    flag(rig, "root", "flagB", (-146, 32, 198), length=24, height=15, pole=140)

    # Treasury: a drying rack of frozen fish (1), a pile of furs (2), tusks with amber and a geode (3)
    g = Geo()
    for px in (-166.0, -144.0):
        g.capsule((px, -60, 0), (px, -60, 26), 1.6)
    g.capsule((-168, -60, 25), (-142, -60, 25), 1.3)
    rig.part("treasury1", g, WOOD_DK, outline=0.6)
    g, gt = Geo(), Geo()
    for k, px in enumerate((-162.5, -157.0, -151.5, -146.5)):
        L = 11.0 - (k % 2) * 2.0
        g.blob((px, -61.5, 24 - L * 0.55), (2.4, 1.6, L * 0.5), p=2.0, cuts=3)
        gt.slab([(px - 2.6, 24 - L - 2.6), (px + 2.6, 24 - L - 2.6), (px, 24 - L + 0.8)], -61.5, 1.0)
    rig.part("treasury1", g, FISH, finish="gloss", outline=0.5)
    rig.part("treasury1", gt, FISH_DK, outline=0.4)
    g = Geo().blob((-155, -58, 3), (14, 7, 4), p=2.2)
    g.clip((0, 0, 0.2), (0, 0, -1))
    rig.part("treasury1", g, SNOW, finish="gloss", outline=0.5)
    g = Geo()
    rock(g, (-164, -40, 6), (13, 10, 7), seed=51, jag=0.12, p=2.4)
    rig.part("treasury2", g, FUR_W, finish="hair")
    g = Geo()
    rock(g, (-162, -42, 14), (10, 8, 5), seed=52, jag=0.12, p=2.4)
    rock(g, (-166, -38, 20), (7, 6, 4), seed=53, jag=0.1, p=2.4)
    rig.part("treasury2", g, "#8A6E52", finish="hair")
    g = Geo()
    for x0 in (-66, -56):
        pts = [(x0, -72, 2), (x0 + 8, -72, 8), (x0 + 18, -72, 12), (x0 + 26, -70, 12)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 2.8 - i * 0.6, 2.8 - (i + 1) * 0.6)
    rig.part("treasury3", g, BONE)
    g = Geo()
    for k, (x2, z2) in enumerate(((-76, 3), (-70, 4), (-73, 9))):
        rock(g, (x2, -74, z2), (3.6, 3, 3), seed=60 + k, jag=0.15)
    rig.part("treasury3", g, "#C98A3D", finish="gloss", outline=0.5)
    g, gl = Geo(), Geo()
    rock(g, (-36, -70, 4), (8, 6, 5), seed=63, jag=0.15)
    rig.part("treasury3", g, ROCK_DK)
    crystal_cluster(gl, Geo(), (-36, -74, 6), [(90, 25, 12, 3.0), (60, 30, 9, 2.4), (120, 30, 8, 2.2)], seed=7)
    rig.part("treasury3", gl, ICE, finish="gloss")


def crumble_frost(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "crysA": {"hide": True}, "icA": {"hide": True}, "rubble1": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "fire1": {"show": True}, "scorch": {"show": True},
                     "tear": {"show": True}, "slab": {"r": -16.0, "x": 8.0, "z": -12.0}, "ribR": {"r": -14.0, "x": 3.0},
                     "curtain": {"r": -6.0, "x": 1.0}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "fire2": {"show": True}, "breach": {"show": True},
                     "slab": {"hide": True}, "bare": {"show": True}, "topcl": {"r": 20.0, "x": -6.0, "z": -10.0},
                     "fallsLo": {"hide": True}, "fallsBroken": {"show": True}, "ribR": {"r": -30.0, "x": 6.0, "z": -4.0},
                     "curtain": {"r": -16.0, "x": 2.0, "z": -2.0}})
    return pose


FROST_CAVE = base_module(
    "stone", "Frost Cave", height=300, width=190, canvas=(460, 640), feet=(350, 590),
    build=build_frost, crumble=crumble_frost, mount_depth=DEPTHS, skin="frost_cave",
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((FC_CAVE[0] - 38, FC_CAVE[1] - 24, 54), 3, 22), ((FC_CAVE[0] + 38, FC_CAVE[1] - 24, 58), 2, 22),
            ((FC_CAVE[0] + 4, FC_CAVE[1] - 6, 8), 3, 30)],
    smoke=[((-80, 0, 270), 2), ((-110, -40, 60), 3), ((-150, -20, 130), 3)],
    horn=(-96, 316), yaw=BASE_YAW,
    extra_meta={
        "collapseMaterial": "stone",
        # the summit with its snow dome and crystals falls toward the lane
        "topple": [topple_lu(-178, 20, 150, delay_ms=0, push=1.0, sink_lu=32)],
        "rubbleColors": [ROCK, ROCK_DK, ICE, SNOW],
        "dustColor": "#DCE4E8",
        "ambientLu": [ambient_lu("snow", (-80, 0, 300), 40, 1.2), ambient_lu("snow", (-150, -10, 200), 26, 0.8),
                      ambient_lu("snow", (-30, -30, 230), 24, 0.7), ambient_lu("mist", (FC_CAVE[0], FC_CAVE[1] - 16, 16), 16, 1.0),
                      ambient_lu("glints", (-112, 14, 290), 18, 0.6, color="#EAF7FC"), ambient_lu("glints", (-150, -14, 150), 14, 0.5, color="#EAF7FC")],
    },
)

# ---------------------------------------------------------------------------------------------------
# Mammoth Bone Lodge (round 3; Epic, Wardrobe Crate): a domed lodge tower of mammoth bone. Courses of great
# mammoth skulls (domed crowns, tusk stubs) form the lower wall; the middle tier is hide on curved tusk ribs,
# its panels team-coloured; a hide dome closes it under two arching tusks and a bone smoke ring crowned by a
# totem skull whose tusks curl up into the sky, smoke drifting from the hole behind it. The door is an arch of
# two great tusks over a team curtain lit from the fire inside, bone torches either side; a drying rack of hides
# and fish stands at the back, and four strings of bone chimes hang from a rib under the eave, swinging in front
# of the team hide left of the door (the `chimes` prop loop). The mounts are rawhide-lashed log decks: on a stack of two
# skulls by the gate, on tusk brackets from the lower wall, on a long tusk cantilever toward the lane and on the
# dome's shoulder. Team colour: the middle tier's hide panels, the door curtain, a painted hide on the lower wall
# and the flags.
#
# Crumble: 75% cracks in the skulls and a loose patch of skulls fallen out of the wall, bone and earth rubble; 50% a
# team panel burnt through with fire (its chimes gone with it), soot, the drying rack burning, a torch out; 25% a
# ragged breach in the lower
# wall with fire, the dome and its totem knocked askew, fire on the dome. Treasury: a basket of berries and
# meat (1), a pile of furs (2), tusks and ochre stones (3).

BL_BONE = "#EDE3C8"
BL_BONE_LT = "#F6EFDD"
BL_BONE_DK = "#CDBF9E"
BL_HIDE = "#A88A66"
BL_HIDE_LT = "#BC9E7A"
BL_HIDE_DK = "#8D7153"
BL_OCHRE = "#C98A3D"
BL_RED = "#9E4A32"
BL_WOOD = "#7A5E44"
BL_WOOD_DK = "#5E4836"
BL_ROPE = "#B8A47E"
BL_SOCKET = "#3A2E26"
BL_EARTH = "#8C7B68"
BL_EARTH_DK = "#76685A"
BL_SOOT = "#3E352E"
BL_CRACK = "#4A3E34"
BL_FIRE_IN = "#E8A868"
BL_CX, BL_CY = -92.0, 16.0
BL_SQ = 0.9
# the tiers: (radius at the bottom, radius at the top, z0, z1)
BL_TIERS = [(78.0, 70.0, 22.0, 134.0), (60.0, 52.0, 128.0, 210.0), (52.0, 4.0, 206.0, 262.0)]
BL_DOOR = -90.0                # the door's angle (straight at the camera)
# the bone chimes: four strings hung from a rib bone under the dome's eave, in front of the team hide left of the
# door (clear of the turrets, whose pennants and arms cover the hide right of the door); they burn with it at 50%
CHIME_A = (-119.0, -112.5, -106.0, -99.5)
CHIME_Z, CHIME_OUT = 203.0, 9.5
CHIME_FRAMES, CHIME_MS = 6, 170


def bl_r(z):
    """The lodge's wall radius at height z (each tier tapers; the dome curves in)."""
    for r0, r1, z0, z1 in BL_TIERS:
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0)
            if r1 < 10:            # the dome: a quarter ellipse
                return max(1.0, r0 * math.sqrt(max(0.0, 1.0 - t * t)))
            return r0 + (r1 - r0) * t
    return BL_TIERS[0][0] if z < BL_TIERS[0][2] else 4.0


def bl_at(a_deg, z, out=0.0):
    a = math.radians(a_deg)
    r = bl_r(z) + out
    return (BL_CX + r * math.cos(a), BL_CY + r * BL_SQ * math.sin(a), z)


def bl_place(g, c, a_deg):
    """Geometry built at the origin facing +x, turned about the vertical by a and set at c."""
    from mathutils import Matrix, Vector
    m = Matrix.Translation(Vector(c)) @ Matrix.Rotation(math.radians(a_deg), 4, "Z")
    for v in g.bm.verts:
        v.co = m @ v.co
    return g


def skull_geo(geos, c, a_deg, k=1.0, tusks="stub", paint=False):
    """A great mammoth skull facing a_deg into shared geometry (`geos`: bone, dk, hole, tusk, ochre): the high
    domed cranium, the brow, deep eye sockets and nasal hole, the tusk sockets and tusks (stubs, or long tusks
    curling up and out)."""
    bone, dk, hole, tusk, ochre = Geo(), Geo(), Geo(), Geo(), Geo()
    # a mammoth's skull, not a man's: a tall domed crown, one big nasal opening high in the forehead, small eye
    # sockets far out at the sides, and two heavy tusk sheaths reaching down and forward
    bone.blob((-3.0 * k, 0.0, 5.0 * k), (13.0 * k, 15.0 * k, 17.0 * k), p=2.3, taper=(1.0, 0.82))
    bone.blob((5.0 * k, 0.0, -5.0 * k), (9.0 * k, 12.5 * k, 9.0 * k), p=2.4)
    dk.capsule((9.5 * k, -11.0 * k, 9.0 * k), (9.5 * k, 11.0 * k, 9.0 * k), 2.6 * k, segs=10, rings=2)
    hole.blob((12.2 * k, 0.0, 3.0 * k), (1.8 * k, 4.6 * k, 5.6 * k), p=2.0)
    for sgn in (-1, 1):
        hole.blob((7.0 * k, sgn * 12.4 * k, -1.0 * k), (2.0 * k, 1.6 * k, 2.2 * k), p=2.0)
        dk.lathe([(0.1, 0), (5.0 * k, 1.0 * k), (4.6 * k, 7.0 * k), (3.8 * k, 8.0 * k)], (9.0 * k, sgn * 5.5 * k, -8.0 * k),
                 (14.0 * k, sgn * 7.0 * k, -16.0 * k), segs=12)
    if tusks == "stub":
        for sgn in (-1, 1):
            tusk.capsule((13.6 * k, sgn * 7.0 * k, -15.0 * k), (18.0 * k, sgn * 8.6 * k, -20.0 * k), 3.2 * k, 2.6 * k, segs=10, rings=2)
    elif tusks == "long":
        for sgn in (-1, 1):
            pts = []
            for i in range(9):
                t = i / 8.0
                ang = math.radians(-60 + 230 * t)
                rr = 22.0 * k
                pts.append((14.0 * k + rr * 0.9 * math.cos(ang) * (1 - 0.25 * t), sgn * (7.0 * k + 13.0 * k * t),
                            -14.0 * k + rr * (math.sin(ang) + 0.87)))
            for i, (a, b) in enumerate(zip(pts, pts[1:])):
                tusk.capsule(a, b, (3.6 - 2.4 * i / 8.0) * k, (3.6 - 2.4 * (i + 1) / 8.0) * k, segs=10, rings=2)
    if paint:
        ochre.blob((9.5 * k, 0.0, 10.0 * k), (2.2 * k, 9.0 * k, 1.6 * k), p=2.2)
        ochre.blob((8.4 * k, 0.0, 14.0 * k), (1.8 * k, 6.0 * k, 1.3 * k), p=2.2)
    for name, geo in (("bone", bone), ("dk", dk), ("hole", hole), ("tusk", tusk), ("ochre", ochre)):
        bl_place(geo, c, a_deg)
        geos.setdefault(name, []).append(geo)


def attach_skulls(rig, joint, geos, bone=None):
    """Attaches the skulls gathered by `skull_geo` to a joint, one part per material."""
    def merged(lst):
        g = Geo()
        for src in lst:
            src.bm.verts.ensure_lookup_table()
            g._add_bm(src.bm, __import__("mathutils").Matrix.Identity(4))
        return g
    if geos.get("bone"):
        rig.part(joint, merged(geos["bone"]), bone or BL_BONE)
        rig.part(joint, merged(geos["dk"]), BL_BONE_DK)
        rig.part(joint, merged(geos["hole"]), BL_SOCKET, outline=0, highlight=False)
    if any(len(g.bm.verts) for g in geos.get("tusk", [])):
        rig.part(joint, merged(geos["tusk"]), BL_BONE_LT, finish="gloss")
    if any(len(g.bm.verts) for g in geos.get("ochre", [])):
        rig.part(joint, merged(geos["ochre"]), BL_RED, outline=0, highlight=False)


def mammoth_skull(rig, joint, c, a_deg, k=1.0, tusks="stub", paint=False, seed=0):
    """One great mammoth skull on a joint (see `skull_geo`)."""
    geos = {}
    skull_geo(geos, c, a_deg, k, tusks, paint)
    attach_skulls(rig, joint, geos)


def tusk_rib(g, a_deg, z0, z1, out=1.6, bow=3.0, r0=3.2, r1=2.2, n=9):
    """A curved tusk standing against the wall from z0 to z1 at angle a, bowed a little outward."""
    pts = [bl_at(a_deg, z0 + (z1 - z0) * i / (n - 1), out + bow * math.sin(math.pi * i / (n - 1))) for i in range(n)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        g.capsule(a, b, r0 + (r1 - r0) * i / (n - 1), r0 + (r1 - r0) * (i + 1) / (n - 1), segs=10, rings=2)
    return g


def bl_band(g, z, out=1.2, h=3.0):
    """A rawhide lashing band round the lodge at height z."""
    r = bl_r(z) + out
    cyl(g, (BL_CX, BL_CY, z - h / 2), (BL_CX, BL_CY, z + h / 2), r, r, bevel=0.6, segs=40, squash=(1.0, BL_SQ))
    return g


def bl_panel(g, a0, a1, z0, z1, out=0.8, thick=1.6):
    """A hide panel on the wall between angles a0 and a1, from z0 to z1 (a lathe shell cut to the sector)."""
    prof = []
    for i in range(7):
        z = z0 + (z1 - z0) * i / 6
        prof.append((bl_r(z) + out + thick, z - z0))
    inner = [(max(0.5, r - thick), z) for r, z in reversed(prof)]
    g.lathe([(0.0, 0.0)] + prof + inner[:1] + [(0.0, z1 - z0)], (BL_CX, BL_CY, z0), (BL_CX, BL_CY, z1), segs=48, squash=(1.0, BL_SQ))
    for a, sgn in ((a0, -1), (a1, 1)):
        ar = math.radians(a)
        # the plane through the axis at angle a; cut the side beyond the sector
        n = (-math.sin(ar) * sgn, math.cos(ar) * sgn / BL_SQ, 0.0)
        g.clip((BL_CX, BL_CY, 0.0), n)
    return g


def bone_deck(rig, joint, m, r=(24.0, 18.0), seed=0, right=None):
    """A turret deck whose top is exactly at the mount m: split logs lashed side by side on a bone rim,
    rawhide ties over the ends. `right`: how far it reaches toward the lane (default the half width)."""
    x, y, z = m
    rx, ry = r
    xr = x + (rx if right is None else right)
    xl = x - rx
    g, rim, tie = Geo(), Geo(), Geo()
    for i in range(5):
        yy = y + 5 - ry * 0.8 + i * ry * 0.4
        g.capsule((xl, yy, z - 2.2), (xr - 2, yy, z - 2.2), 2.4, segs=10, rings=2)
    rig.part(joint, g, BL_WOOD, outline=0.6)
    rim.capsule((xl - 1, y + 5 - ry, z - 4.6), (xr, y + 5 - ry, z - 4.6), 2.0, segs=10, rings=2)
    rim.capsule((xl - 1, y + 5 + ry * 0.9, z - 4.6), (xr, y + 5 + ry * 0.9, z - 4.6), 2.0, segs=10, rings=2)
    rig.part(joint, rim, BL_BONE)
    for xx in (xl + 3, xr - 5):
        tie.capsule((xx, y + 5 - ry - 2.0, z - 1.0), (xx, y + 5 + ry, z - 1.0), 0.9, segs=8, rings=1)
    rig.part(joint, tie, BL_ROPE, finish="hair", outline=0.4)
    # the deck's top is a flat face at z (the logs are 4.8 thick, so their crowns meet the mount)
    top = Geo()
    box(top, ((xl + xr) / 2, y + 5, z - 0.6), ((xr - xl) / 2 - 1, ry * 0.85, 0.6), p=6)
    rig.part(joint, top, BL_WOOD_DK, outline=0, highlight=False)


def mandible_rows(rig, joint, rows, a0, a1, step, skip=None, colors=(None, None)):
    """Rows of mammoth jawbones laid in a herringbone round the lower wall (Mezhyrich style): each a thick U of
    bone lying on the wall, the rows alternating upright and inverted, two bone tones. `skip(a, z)` leaves gaps."""
    ga, gb = Geo(), Geo()
    for ri, z in enumerate(rows):
        flip = 1 if ri % 2 == 0 else -1
        off = (step * 0.5) if ri % 2 else 0.0
        a = a0 + off
        while a <= a1:
            if not (skip and skip(a, z)):
                g = ga if (ri + int((a - a0) / step)) % 3 else gb
                chin = bl_at(a, z - 5.0 * flip, 3.0)
                for sgn in (-1, 1):
                    end = bl_at(a + sgn * 4.6, z + 6.5 * flip, 2.2)
                    mid = bl_at(a + sgn * 3.6, z + 0.5 * flip, 3.2)
                    g.capsule(chin, mid, 2.9, 2.6, segs=10, rings=2)
                    g.capsule(mid, end, 2.6, 2.3, segs=10, rings=2)
                g.blob(chin, (2.8, 2.8, 2.8), p=2.4, cuts=3)
            a += step
    rig.part(joint, ga, colors[0] or BL_BONE)
    rig.part(joint, gb, colors[1] or BL_BONE_DK)


def tusk_arch(g, a0, a1, z0, out=3.0, r0=3.4, r1=2.2, n=13):
    """A great tusk arching over the dome from angle a0 to a1 (both footed at height z0), thick at its feet."""
    pts = []
    for i in range(n):
        t = i / (n - 1)
        # along the great circle over the dome: angle swings from a0 to a1, height rises to the top and back
        a = a0 + (a1 - a0) * (0.5 - 0.5 * math.cos(math.pi * t))
        z = z0 + (258.0 - z0) * math.sin(math.pi * t) ** 0.8
        r = bl_r(z) + out + 1.5 * math.sin(math.pi * t)
        ar = math.radians(a)
        rr = r * abs(math.cos(math.pi * (t - 0.5))) ** 0.35 if 0.2 < t < 0.8 else r
        pts.append((BL_CX + rr * math.cos(ar), BL_CY + rr * BL_SQ * math.sin(ar), z))
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        u = abs(2 * i / (n - 2) - 1)
        g.capsule(a, b, r1 + (r0 - r1) * u, r1 + (r0 - r1) * u, segs=12, rings=2)
    return g


def build_bone_lodge(rig, M):
    for j, pos in (("dome", (BL_CX, BL_CY, 206)), ("jawL", (0, 0, 0)), ("panelB", (0, 0, 0)), ("torchR", (0, 0, 0)),
                   ("rack", (-158, 30, 0)), ("strut", (0, 0, 0))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "jawGap", "fire1", "fire2", "fire3",
              "scorch", "tear", "breach", "rackfire"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)

    # packed earth and stones under the lodge
    g = Geo()
    cyl(g, (BL_CX, BL_CY, 0.2), (BL_CX, BL_CY, 5.0), 84.0, 80.0, bevel=1.4, segs=40, squash=(1.0, BL_SQ))
    rig.part("body", g, BL_EARTH)
    g = Geo()
    for i, a in enumerate((-150, -104, -76, -40, -8, 30)):
        x, y, _ = bl_at(a, 10, 8)
        rock(g, (x, y, 4), (7.0, 6.0, 4.4), seed=300 + i, jag=0.2, cuts=3)
    rig.part("body", g, BL_EARTH_DK)

    # the walls: the lower tier packed earth behind its jawbone courses, the middle tier hide, the dome hide
    g = Geo()
    r0, r1, z0, z1 = BL_TIERS[0]
    g.lathe([(0.0, 0.0), (r0 + 0.5, 0.0), (r0, 4.0), (r1, z1 - z0 - 2.0), (r1 - 0.5, z1 - z0), (0.0, z1 - z0)],
            (BL_CX, BL_CY, z0), (BL_CX, BL_CY, z1), segs=48, squash=(1.0, BL_SQ))
    rig.part("body", g, "#6E5A46")
    g = Geo()
    r0, r1, z0, z1 = BL_TIERS[1]
    g.lathe([(0.0, 0.0), (r0 + 0.5, 0.0), (r0, 4.0), (r1, z1 - z0 - 2.0), (r1 - 0.5, z1 - z0), (0.0, z1 - z0)],
            (BL_CX, BL_CY, z0), (BL_CX, BL_CY, z1), segs=48, squash=(1.0, BL_SQ))
    rig.part("body", g, BL_HIDE)
    r0, r1, z0, z1 = BL_TIERS[2]
    prof = [(0.0, 0.0)] + [(bl_r(z0 + (z1 - z0) * i / 10), (z1 - z0) * i / 10) for i in range(11)] + [(0.0, z1 - z0)]
    g = Geo().lathe(prof, (BL_CX, BL_CY, z0), (BL_CX, BL_CY, z1), segs=48, squash=(1.0, BL_SQ))
    rig.part("dome", g, BL_HIDE_LT)
    # dark hide seams running up the dome between the tusks
    g = Geo()
    for a in (-150, -110, -70, -30, 10, 150):
        pts = [bl_at(a, 210 + 46 * i / 5, 0.5) for i in range(6)]
        for p0, p1 in zip(pts, pts[1:]):
            g.capsule(p0, p1, 0.8, segs=6, rings=1)
    rig.part("dome", g, BL_HIDE_DK, outline=0, highlight=False)

    # the lower wall: courses of great mammoth skulls stacked in a staggered bond, packed with earth (three
    # beside the door fall out at 75%)
    courses = [(20.0, 1.05, 30.0, 0.0), (52.0, 0.95, 27.0, 13.5), (82.0, 0.88, 25.0, 0.0), (110.0, 0.8, 23.0, 11.5)]
    wall, loose = {}, {}
    n = 0
    for ci, (z, k, step, off) in enumerate(courses):
        a = -156.0 + off
        while a <= 0.5:
            near_door = abs(a - BL_DOOR) < 21 and z < 66
            if not near_door:
                into = loose if (-140 <= a <= -110 and 40 <= z <= 100) else wall
                skull_geo(into, bl_at(a, z, 6.0 * k), a, k=k, tusks="stub" if a > -150 else "none", paint=(n % 4 == 1))
                n += 1
            a += step
        # the back of the course, sparser (only its silhouette shows)
        a = 24.0 + off
        while a < 158:
            skull_geo(wall, bl_at(a, z, 6.0 * k), a, k=k, tusks="none")
            a += step * 1.6
    attach_skulls(rig, "body", wall)
    attach_skulls(rig, "jawL", loose)
    g = Geo()
    gx, gy, _ = bl_at(-124, 70, 3.0)
    g.slab([(gx - 15, 104), (gx + 14, 102), (gx + 16, 72), (gx + 10, 44), (gx - 11, 43), (gx - 16, 72)], gy, 1.2)
    rig.part("jawGap", g, "#4E4034", outline=0, highlight=False)
    g = Geo()
    bl_band(g, 132, out=2.6, h=5.0)
    rig.part("body", g, BL_ROPE, finish="hair", outline=0.5)

    # team hide panels stretched between great tusks round the middle tier (one burns at 50%), laced at the edges
    # (each panel in its own geometry: bl_panel's sector cut would also cut away a panel built before it)
    for a0, a1 in ((-172, -132), (-88, -48), (-46, -8)):
        g = Geo()
        bl_panel(g, a0 + 2, a1 - 2, 138, 202)
        rig.part("body", g, team=True)
    g = Geo()
    bl_panel(g, -130, -92, 138, 202)
    rig.part("panelB", g, team=True)
    g = Geo()
    for a in (-172, -131, -90, -47, -6):
        tusk_rib(g, a, 128, 210, out=3.2, bow=3.0, r0=4.0, r1=2.8)
    rig.part("body", g, BL_BONE_LT, finish="gloss")
    # the chimes' rib bone, lashed under the eave on two pegs (the strings swing in the `chimes` prop loop); it
    # burns away with the hide behind it
    g = Geo()
    pts = [bl_at(a, CHIME_Z, CHIME_OUT) for a in (-123.0, -116.0, -109.0, -102.0, -95.5)]
    for p0, p1 in zip(pts, pts[1:]):
        g.capsule(p0, p1, 1.8, segs=10, rings=2)
    for a in (-121.0, -97.5):
        g.capsule(bl_at(a, CHIME_Z + 1.5, -1.0), bl_at(a, CHIME_Z, CHIME_OUT), 1.5, segs=8, rings=1)
    rig.part("panelB", g, BL_BONE, outline=0.6)
    g = Geo()
    for a in (-121.0, -97.5):
        g.blob(bl_at(a, CHIME_Z, CHIME_OUT), (2.4, 2.4, 2.8), p=2.2, cuts=2)
    rig.part("panelB", g, BL_ROPE, finish="hair", outline=0.4)
    # a painted team hide on the lower wall beside the door, on two bone rods
    hx, hy, _ = bl_at(-150, 80, 5.0)
    g = Geo().slab([(hx - 13, 104), (hx + 13, 106), (hx + 16, 82), (hx + 9, 62), (hx, 56), (hx - 10, 62), (hx - 15, 82)], hy, 2.0)
    rig.part("body", g, team=True)
    g = Geo().capsule((hx - 18, hy - 1, 105), (hx + 18, hy - 1, 108), 1.6)
    g.capsule((hx - 14, hy - 1, 62), (hx + 14, hy - 1, 60), 1.2)
    rig.part("body", g, BL_BONE, outline=0.6)
    g = Geo()
    for z in (92, 82):
        g.capsule((hx - 9, hy - 1.4, z), (hx + 9, hy - 1.4, z + 2), 1.1, segs=6, rings=1)
    g.sphere((hx, hy - 1.4, 70), 2.6, cuts=2)
    rig.part("body", g, BL_OCHRE, outline=0, highlight=False)

    # the dome: two pairs of great tusks arching over it, the smoke ring, the totem skull
    g = Geo()
    tusk_arch(g, -158, 22, 210)
    tusk_arch(g, -22, 158, 210)
    rig.part("dome", g, BL_BONE_LT, finish="gloss")
    g = Geo()
    cyl(g, (BL_CX, BL_CY, 252), (BL_CX, BL_CY, 264), 16.0, 13.0, bevel=1.4, segs=24, squash=(1.0, BL_SQ))
    rig.part("dome", g, BL_BONE_DK)
    g = Geo()
    cyl(g, (BL_CX, BL_CY, 262), (BL_CX, BL_CY, 265), 10.0, 10.0, bevel=0.4, segs=24, squash=(1.0, BL_SQ))
    rig.part("dome", g, BL_SOCKET, outline=0, highlight=False)
    mammoth_skull(rig, "dome", (BL_CX + 4, BL_CY - 6, 279), -38.0, k=1.05, tusks="long", paint=True)

    # the door: an arch of two great tusks over a team curtain, firelit, bone torches either side
    dx, dy, _ = bl_at(BL_DOOR, 0, 0)
    dy -= 2.0
    g = Geo().slab([(dx - 16, 4), (dx + 16, 4), (dx + 15, 40), (dx + 8, 52), (dx, 55), (dx - 8, 52), (dx - 15, 40)], dy - 0.6, 1.4)
    rig.part("body", g, BL_SOCKET, outline=0, highlight=False)
    g = Geo().slab([(dx - 13, 8), (dx + 13, 8), (dx + 12, 40), (dx + 6, 49), (dx, 51), (dx - 6, 49), (dx - 12, 40)], dy - 1.8, 1.2)
    rig.part("body", g, team=True)
    g = Geo().slab([(dx - 9, 4), (dx + 9, 4), (dx + 6, 16), (dx - 6, 16)], dy - 2.6, 0.8)
    rig.part("body", g, glow=BL_FIRE_IN, outline=0)
    g = Geo()
    for sgn in (-1, 1):
        pts = []
        for i in range(9):
            t = i / 8.0
            ang = math.pi * 0.5 * t
            pts.append((dx + sgn * (22.0 * math.cos(ang) + 2.0), dy - 4.0 - 3.0 * math.sin(math.pi * t), 2.0 + 60.0 * math.sin(ang) ** 0.85))
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 4.6 - 2.2 * i / 8.0, 4.6 - 2.2 * (i + 1) / 8.0, segs=12, rings=2)
    rig.part("body", g, BL_BONE_LT, finish="gloss")
    g = Geo()
    g.blob((dx, dy - 5.0, 62.0), (5.0, 4.0, 4.0), p=2.4)
    rig.part("body", g, BL_ROPE, finish="hair", outline=0.5)
    for tx, joint in ((dx - 32, "body"), (dx + 32, "torchR")):
        g = Geo().capsule((tx, dy - 6, 6), (tx, dy - 6, 40), 1.8, 1.4)
        g.lathe([(0.1, 0), (3.8, 3), (3.4, 7), (0.1, 7.5)], (tx, dy - 6, 39), (tx, dy - 6, 46), segs=10)
        rig.part(joint, g, BL_BONE, outline=0.6)
        g = Geo().blob((tx, dy - 7, 51), (3.8, 3.0, 6.8), p=2.0, taper=(1.0, 0.25))
        rig.part(joint, g, glow="#FFC47A", outline=0)
        g = Geo().blob((tx, dy - 9, 49), (1.8, 1.5, 3.4), p=2.0, taper=(1.0, 0.3))
        rig.part(joint, g, glow="#FFF0CC", outline=0)

    # the drying rack at the back left: two poles, a crossbar, a stretched hide and a row of fish
    rx0, ry0 = -158.0, 30.0
    g = Geo()
    for xx in (rx0 - 12, rx0 + 12):
        g.capsule((xx, ry0, 0), (xx, ry0, 160), 1.8, 1.5)
    g.capsule((rx0 - 16, ry0, 156), (rx0 + 16, ry0, 156), 1.6)
    rig.part("rack", g, BL_WOOD, outline=0.6)
    g = Geo().slab([(rx0 - 10, 154), (rx0 + 10, 154), (rx0 + 11, 132), (rx0 + 5, 122), (rx0 - 5, 123), (rx0 - 11, 133)], ry0 - 1.5, 1.4)
    rig.part("rack", g, BL_HIDE_LT)
    g = Geo()
    for i in range(3):
        fx = rx0 - 6 + i * 6
        g.blob((fx, ry0 - 3, 146 - (i % 2) * 2), (1.8, 1.2, 5.6), p=2.2, taper=(0.6, 1.0))
    rig.part("rack", g, "#A9967A")
    flames(rig, "rackfire", [(rx0 - 2, ry0 - 6, 124, 0.8)])

    # boulders at the gate's foot (the base's footprint reaches the gate edge low down, as the Cave Hold's does)
    g = Geo()
    rock(g, (22.0, -46.0, 6.0), (10.0, 8.0, 7.0), seed=341, jag=0.2, cuts=3)
    rock(g, (12.0, -60.0, 4.0), (7.0, 6.0, 5.0), seed=342, jag=0.2, cuts=3)
    rig.part("body", g, BL_EARTH_DK)

    # the mounts: lashed log decks (on two stacked skulls by the gate, on brackets, a cantilever, the dome's shoulder)
    x, y, z = M[0]
    mammoth_skull(rig, "body", (x - 4, y + 6, 15), -50.0, k=0.95, tusks="stub")
    mammoth_skull(rig, "body", (x - 4, y + 8, 33), -20.0, k=0.64, tusks="none")
    g = Geo()
    for sgn in (-1, 1):
        g.capsule((x - 4 + sgn * 13, y + 4, 2), (x - 4 + sgn * 11, y + 4, z - 4), 1.8, 1.5)
    rig.part("body", g, BL_WOOD, outline=0.6)
    for i, m in enumerate(M):
        bone_deck(rig, "strut" if i == 2 else "body", m, r=(22.0, 17.0), seed=40 + i, right=12.0 if i == 2 else None)
    g = Geo()
    for i in (1, 3):
        mx, my, mz = M[i]
        wall = bl_at(-60 if i == 1 else -72, mz - 30, 1.0)
        g.capsule(wall, (mx - 8, my + 2, mz - 6), 3.0, 2.2, segs=10, rings=2)
        g.capsule((wall[0] + 12, wall[1], wall[2] + 6), (mx + 8, my + 2, mz - 6), 2.6, 2.0, segs=10, rings=2)
    mx, my, mz = M[2]
    w0, w1 = bl_at(-40, mz - 40, 2.0), bl_at(-58, mz - 18, 2.0)
    g.capsule(w0, (mx + 4, my + 2, mz - 6), 3.4, 2.4, segs=10, rings=2)
    g.capsule(w1, (mx - 10, my + 2, mz - 6), 3.0, 2.2, segs=10, rings=2)
    rig.part("body", g, BL_BONE)
    g = Geo()
    g.capsule((mx + 4, my + 8, mz - 1), bl_at(-58, 214, 2.0), 0.8, segs=6, rings=1)
    rig.part("body", g, BL_ROPE, finish="hair", outline=0.4)

    # damage: cracks on skulls and bones; a burnt team panel; a breach; soot; rubble; fires
    chipped_cracks(rig, "crack1", [[bl_at(-59, 90, 15.5), bl_at(-55, 84, 16.5), bl_at(-58, 76, 15.5)],
                                   [bl_at(-152, 26, 18.0), bl_at(-148, 18, 18.0)]], BL_CRACK, BL_BONE_LT, w=1.8)
    chipped_cracks(rig, "crack2", [[bl_at(-28, 120, 4.0), bl_at(-22, 108, 4.0), bl_at(-28, 96, 4.0)],
                                   [bl_at(-30, 26, 18.0), bl_at(-26, 18, 18.0)]], BL_CRACK, BL_BONE_LT, w=1.8)
    chipped_cracks(rig, "crack3", [[bl_at(-110, 196, 3.0), bl_at(-104, 184, 3.0), bl_at(-110, 172, 3.0)],
                                   [bl_at(-160, 110, 4.0), bl_at(-154, 98, 4.0)]], BL_CRACK, BL_BONE_LT, w=1.8)
    g = Geo()
    bl_panel(g, -130, -92, 138, 202)
    rig.part("tear", g, BL_HIDE_DK)
    g = Geo()
    tx, ty, _ = bl_at(-112, 170, 3.4)
    g.slab([(tx - 10, 182), (tx - 2, 188), (tx + 9, 180), (tx + 7, 166), (tx - 3, 160), (tx - 11, 168)], ty, 1.0)
    rig.part("tear", g, BL_SOCKET, outline=0, highlight=False)
    flames(rig, "fire1", [(tx, ty - 3, 166, 0.9)])
    g = Geo()
    for a, z, rr in ((-120, 190, 9.0), (-60, 196, 8.0)):
        sx, sy, _ = bl_at(a, z, 3.6)
        g.slab([(sx + rr * math.cos(k * 0.9) * (1.0 if k % 2 else 0.7), z + rr * math.sin(k * 0.9) * (1.0 if k % 2 else 0.7))
                for k in range(7)], sy, 0.6)
    rig.part("scorch", g, BL_SOOT, outline=0, highlight=False)
    bx, by, _ = bl_at(-66, 44, 4.0)
    g = Geo().slab([(bx - 16, 26), (bx - 6, 36), (bx + 8, 38), (bx + 16, 28), (bx + 12, 10), (bx - 12, 10)], by, 2.0)
    rig.part("breach", g, "#6E5A46", outline=0.6)
    g = Geo().slab([(bx - 11, 26), (bx - 4, 33), (bx + 7, 34), (bx + 12, 26), (bx + 8, 12), (bx - 8, 12)], by - 1.2, 1.0)
    rig.part("breach", g, BL_SOCKET, outline=0, highlight=False)
    flames(rig, "fire2", [(bx - 2, by - 3, 14, 1.1)])
    flames(rig, "fire3", [(BL_CX - 24, BL_CY - 44, 230, 0.9)])
    rubble(rig, "rubble1", [(-160, -40), (-136, -50)], BL_EARTH, seed=3)
    rubble(rig, "rubble2", [(-98, -60), (-70, -62)], BL_BONE_DK, seed=13)
    rubble(rig, "rubble3", [(-150, -60), (-122, -64), (16, -56)], BL_EARTH, seed=23, size=1.2)
    for j, pts2 in (("rubble1", [(-148, -52), (-124, -58)]), ("rubble2", [(-84, -64)]), ("rubble3", [(-136, -68), (4, -60)])):
        g = Geo()
        for x2, y2 in pts2:
            g.capsule((x2 - 8, y2 - 4, 3), (x2 + 8, y2 - 6, 5), 2.2, 1.6)
            g.capsule((x2 + 2, y2 - 2, 2), (x2 + 10, y2 + 4, 8), 1.8, 1.2)
        rig.part(j, g, BL_BONE)

    flag(rig, "root", "flagA", (BL_CX - 20, BL_CY + 14, 316), length=30, height=18, pole=262)
    flag(rig, "root", "flagB", (-142, 34, 196), length=24, height=15, pole=128)

    # Treasury: berries and meat (1), furs (2), tusks with ochre stones (3)
    g = Geo()
    cyl(g, (-160, -60, 0), (-160, -60, 10), 8.0, 9.0, bevel=0.8)
    rig.part("treasury1", g, BL_WOOD)
    g = Geo()
    for i in range(6):
        g.sphere((-164 + (i % 3) * 4, -62 + (i // 3) * 3, 11 + (i % 2)), 2.4, cuts=2)
    rig.part("treasury1", g, BERRY)
    g = Geo()
    for i in range(3):
        g.blob((-136 + i * 2, -62 - i, 4 + i * 4.0), (11.0 - i * 1.5, 7.0, 3.0), p=2.2, rot=(0, 0, 10 * i))
    rig.part("treasury2", g, FUR, finish="hair")
    g = Geo()
    for sgn in (-1, 1):
        g.capsule((-110 + sgn * 4, -62, 2), (-110 + sgn * 14, -66, 22), 2.4, 1.4)
    rig.part("treasury3", g, BL_BONE_LT, finish="gloss")
    g = Geo()
    for i in range(3):
        g.blob((-112 + i * 5, -66, 3), (3.0, 2.6, 2.4), p=2.4)
    rig.part("treasury3", g, BL_OCHRE)


def crumble_bone_lodge(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "rubble1": {"show": True}, "jawL": {"hide": True}, "jawGap": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "panelB": {"hide": True}, "tear": {"show": True},
                     "fire1": {"show": True}, "scorch": {"show": True}, "rackfire": {"show": True}, "torchR": {"hide": True}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "breach": {"show": True}, "fire2": {"show": True},
                     "fire3": {"show": True}, "dome": {"r": 8.0, "x": -5.0, "z": -7.0}, "rack": {"r": -10.0}})
    return pose


# each string: the cord's length to its bone, the bone's length, the pendant (ochre tooth or red bead)
CHIME_STRINGS = [(6.0, 11.0, BL_OCHRE), (9.5, 9.0, BL_RED), (5.0, 12.0, BL_RED), (8.5, 9.5, BL_OCHRE)]
CHIME_AMP = (11.0, 14.0, 10.0, 13.0)


def chimes_pose(f):
    """The bone chimes swing in the wind: each string a pendulum about its knot (one full swing over the six
    steps), each a little behind the one before it, so they knock together rather than move as one."""
    return {f"chime{i}": {"r": CHIME_AMP[i] * math.sin(2.0 * math.pi * f / CHIME_FRAMES - 0.7 * i)} for i in range(4)}


def build_bone_lodge_with_chimes(rig, M):
    build_bone_lodge(rig, M)
    for i, a in enumerate(CHIME_A):
        x, y, z = bl_at(a, CHIME_Z - 1.8, CHIME_OUT)
        rig.joint(f"chime{i}", "root", (x, y, z))
        cord_l, bone_l, bead = CHIME_STRINGS[i]
        b0, b1 = z - cord_l, z - cord_l - bone_l
        # the cord runs on through the bone to the pendant below it
        g = Geo().capsule((x, y, z), (x, y, b1 - 3.0), 0.75, segs=6, rings=1)
        rig.part(f"chime{i}", g, BL_WOOD_DK, outline=0.3, highlight=False)
        # a cartoon leg bone (two knuckles at each end), hung upright
        g = Geo().capsule((x, y, b0 - 1.6), (x, y, b1 + 1.6), 1.45, segs=10, rings=2)
        for zz in (b0, b1):
            for s in (-1, 1):
                g.sphere((x + s * 1.35, y, zz), 1.95, cuts=2)
        rig.part(f"chime{i}", g, BL_BONE_LT, outline=0.55)
        if bead == BL_OCHRE:
            g = Geo().blob((x, y, b1 - 6.2), (1.5, 1.3, 3.2), p=2.0, taper=(1.0, 0.35))
        else:
            g = Geo().blob((x, y, b1 - 4.8), (1.9, 1.9, 1.9), p=2.2, cuts=2)
        rig.part(f"chime{i}", g, bead, outline=0.45)


MAMMOTH_BONE_LODGE = base_module(
    "stone", "Mammoth Bone Lodge", height=300, width=190, canvas=(460, 640), feet=(350, 590),
    build=build_bone_lodge_with_chimes, crumble=crumble_bone_lodge, mount_depth=[-40, -24, -40, -24], skin="mammoth_bone_lodge",
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((BL_CX, BL_CY - 74, 14), 3, 28), ((BL_CX - 32, BL_CY - 78, 52), 3, 18), ((BL_CX + 32, BL_CY - 78, 52), 1, 18)],
    smoke=[((BL_CX, BL_CY, 270), 2), ((BL_CX - 40, -30, 150), 3), ((BL_CX + 24, -50, 60), 3)],
    horn=(-96, 316), yaw=BASE_YAW,
    props=[prop_loop("chimes", [f"chime{i}" for i in range(4)], CHIME_FRAMES, chimes_pose, ms=CHIME_MS, crumble=(0, 1),
                     z="front", hold=1, anchor=bl_at(-109.0, CHIME_Z - 16.0, CHIME_OUT), outline="none")],
    extra_meta={
        "collapseMaterial": "stone",
        # the dome with its totem falls toward the lane, the middle tier a beat later
        "topple": [topple_lu(-150, -30, 200, delay_ms=0, push=1.0, sink_lu=24),
                   topple_lu(-160, -20, 128, delay_ms=160, push=0.8, sink_lu=18)],
        "rubbleColors": [BL_BONE, BL_HIDE, BL_BONE_DK, BL_EARTH],
        "dustColor": "#D8CCB0",
        "ambientLu": [ambient_lu("smoke", (BL_CX, BL_CY, 270), 8, 1.0), ambient_lu("embers", (BL_CX, BL_CY - 74, 20), 12, 0.6),
                      ambient_lu("dust", (BL_CX - 40, BL_CY - 70, 10), 40, 0.5)],
    },
)

SKINS = [MOSSY_DEN, FROST_CAVE, MAMMOTH_BONE_LODGE]


# world wave A part 2 (the detail standard; look_world.opt_in): the Stone skins. Their large surfaces take no kind: the
# rock, the stump's bark, the lodge's hide and the team cloth (at 1.025 px/lu drawn 1.79x a fine breakup turns to grain,
# as on the Cave Hold: the first renders' bark grain and hide blotches read as noise and washed out the bark ridges);
# the small parts take theirs (moss and fern clumps, bone pores, wood grain on poles and racks, ice as glass); the Cave
# Hold's light structure (a lit top, a dark core shadow), with the finish highlight at 1.6 (a higher one whitens the
# team surfaces' highlights and cuts the visible team share: COMMON lesson 1).
from world import kit_wa as KW  # noqa: E402
from world import look_world as LW  # noqa: E402

_SHADE = dict(KW.SHADE_WORLD, top=0.30, core=0.42, core_width=0.34, shadow=0.74)
LW.opt_in(MOSSY_DEN, {MOSS: "fur", MOSS_LT: "fur", MOSS_DK: "fur", FERN: "fur", FERN_DK: "fur", CREAM: "bone",
                      CREAM_DK: "bone", HIDE: "leather", FUR: "fur"}, highlight=1.6, shade=_SHADE)
LW.opt_in(FROST_CAVE, {ICE: "glass", ICE_LT: "glass", ICE_DK: "glass", ICE_DKR: "glass", CRYS: "glass", CRYS_DK: "glass",
                       WOOD_DK: "wood", "#B8A47E": "leather", HIDE: "leather", FUR_W: "fur", FISH: "hide", FISH_DK: "hide"},
          highlight=1.6, shade=_SHADE)
LW.opt_in(MAMMOTH_BONE_LODGE, {BL_BONE: "bone", BL_BONE_LT: "bone", BL_BONE_DK: "bone", BL_WOOD: "wood",
                               BL_WOOD_DK: "wood", BL_ROPE: "leather"}, highlight=1.6, shade=_SHADE)
