"""Stone Age base: the Cave Hold (DESIGN A11 Bases).

A mossy crag that leans toward the lane with an overhang, a firelit cave behind a log palisade,
framed by two mammoth tusks. Four cut rock shelves zig-zag up the crag for the turret mounts
(common.BASE_MOUNTS): a boulder stack by the gate, a shelf in the face, a ledge under the overhang
and the summit. Team colour: hide banners on poles (waving flags) and a big painted hide on the
rock face. Crumble: chipped cracks and a lost chunk (75%), a broken, burning palisade, soot and
rubble (50%), the summit knocked askew with the top banner gone, the palisade down and fires on
the crag (25%).
Treasury: a berry basket and meat (1), a pile of furs (2), tusks and ochre stones (3).
"""
import math
import random

from mathutils import Matrix, Vector

from ageborn_art import face as F
from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import look_world as LW
from world.common import (BASE_YAW, SHADOW_DARK, base_module, chipped_cracks, cyl, flag, moss_drape, platform,
                          rock, rope)

STONE = "#8C7B68"
STONE_LT = "#A08E78"
STONE_DK = "#76685A"
STONE_DKR = "#655A4E"
MOSS = "#6E8B3D"
MOSS_LT = "#7E9A4A"
MOSS_DK = "#5C7534"
BONE = "#EDE3C8"
WOOD = "#7A5E44"
WOOD_DK = "#5E4836"
HIDE = "#A88A66"
OCHRE = "#C98A3D"
BERRY = "#8E3A5A"
MEAT = "#B87A6A"
FUR = "#8A6E52"
FIRE = "#FFC47A"
FIRE_CORE = "#FFF0CC"
FIRE_OUT = "#E9823A"
CRACK = "#3E362F"
CHIP = "#B2A08A"
STRATA_LT = "#A89682"     # world wave A: the stones that show through the grass caps

DEPTHS = [-40, -24, -40, -24]
CAVE = (-104.0, -44.0)


def _strip(face, g, pts, w, depth=1.4):
    """A dark line of width w through the screen points `pts` [(x, z)] that follows the surface under `face`: each
    segment is a quad between the two surface hits (a flat decal would sink into a curved rock), with round joints.
    Points the face's rays miss (past the silhouette) end the line there."""
    U, V, N = face.right, face.up, face.view
    hits = []
    for x, z in pts:
        h = face.hit(x, z)
        hits.append(None if (h - Vector((x, 0.0, z))).length < 1e-6 else h)
    for (p0, p1), (h0, h1) in zip(zip(pts, pts[1:]), zip(hits, hits[1:])):
        if h0 is None or h1 is None:
            continue
        dx, dz = p1[0] - p0[0], p1[1] - p0[1]
        L = math.hypot(dx, dz) or 1.0
        n = U * (-dz / L * w / 2) + V * (dx / L * w / 2)
        quad = [h0 + n, h1 + n, h1 - n, h0 - n]
        verts = [tuple(q - N * (depth / 2)) for q in quad] + [tuple(q + N * (depth / 2)) for q in quad]
        g._add(verts, [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]],
               Matrix.Identity(4), smooth=False)
    for h in hits:
        if h is not None:
            face.decal(g, h, F.ellipse(0, 0, w / 2, w / 2, 8), depth)


def _bed_z(x, z0, xc, rx, sag):
    """A bed's height at x: lower at its boulder's middle, rising toward the limbs (a horizontal band on a round rock
    seen from a little above)."""
    u = max(-1.0, min(1.0, (x - xc) / rx))
    return z0 - sag * (1.0 - u * u)


def _smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0))) if e1 != e0 else float(x >= e1)
    return t * t * (3.0 - 2.0 * t)


# a stratum's cross-section from its top (v 0) to its foot (v 1): it rises steeply to its crest at V_CREST (the planes
# that face up take the top light: a lit top) and falls back to the rock over the rest (the planes that face down fall
# past the terminator into the core shadow: a dark underside)
V_CREST = 0.45
V_STEPS = (0.0, 0.08, 0.17, 0.27, 0.36, 0.45, 0.56, 0.67, 0.78, 0.89, 1.0)


def _profile(v):
    if v <= V_CREST:
        return math.sin(0.5 * math.pi * v / V_CREST)
    return math.cos(0.5 * math.pi * (v - V_CREST) / (1.0 - V_CREST))


def _strata(rig, rocks, bands, boxes, yaw=BASE_YAW, step=1.5):
    """Broad strata (the part 1 review's S2, in S1's language): each band a long, gently waving stratum laid along its
    own boulder's face, 4-12 lu thick (uneven along it and between bands), standing 1.5-2.5 lu proud toward the camera
    with a lit top and a dark underside, pinching out at its ends, where its boulder turns away from the view, and at
    the turret boxes (nothing on the rock there). It replaces the rows of small ledge stones that read as dashes.
    rocks: {key: (geo, joint, colour, xc, rx)}; bands: [(key, x0, x1, ztop, sag, T, P)] in face lu (x, z). A band is
    cast on its own boulder only, so a boulder in front hides it as rock would, and it never leaves the silhouette
    (it stands out along the view ray). Returns {(joint, colour): Geo} for the parts and the cracks' ray tests."""
    from mathutils.bvhtree import BVHTree
    view, _, _ = F._basis(yaw)
    for v in rocks.values():
        v[0].bm.normal_update()          # the ray hits' normals (zero until computed)
    trees = {k: BVHTree.FromBMesh(v[0].bm) for k, v in rocks.items()}
    out = {}
    for k, (key, x0, x1, ztop, sag, T, P) in enumerate(bands):
        _, joint, colour, xc, rx = rocks[key]
        tree = trees[key]

        def hit(x, z):
            loc, nrm, _, _ = tree.ray_cast(Vector((x, 0.0, z)) - view * 80.0, view, 200.0)
            # (the rock's faces are wound inward until Geo.mesh() recalculates them: take the facing either way)
            return (loc, abs(nrm.dot(view))) if loc is not None else (None, 0.0)

        def top(x):
            return _bed_z(x, ztop, xc, rx, sag) + 0.9 * math.sin(0.06 * x + 2.1 * k)

        def thick(x):
            return T * (1.0 + 0.16 * math.sin(0.09 * x + 1.3 * k))

        # samples along the band; a sample is out where the band would enter a turret box or leave its boulder
        xs = [x0 + i * step for i in range(int((x1 - x0) / step) + 1)]
        ok = []
        for x in xs:
            zt, t = top(x), thick(x)
            inbox = any(a <= x <= b and c <= zt + 1.0 and zt - t <= d for a, b, c, d in boxes)
            facing = [hit(x, zt - v * t)[1] for v in (0.0, 0.5, 1.0)]
            ok.append(not inbox and min(facing) > 0.22)
        runs, cur = [], []
        for x, good in zip(xs, ok):
            if good:
                cur.append(x)
            elif cur:
                runs.append(cur)
                cur = []
        if cur:
            runs.append(cur)
        for run in runs:
            xa, xb = run[0], run[-1]
            L = xb - xa
            if L < 18.0:
                continue                      # a short piece would read as a dash again
            e = min(11.0, 0.32 * L)
            front, back = [], []
            for x in run:
                taper = _smooth(0.0, e, x - xa) * _smooth(0.0, e, xb - x)
                zt = top(x)
                t = thick(x) * (0.3 + 0.7 * taper)
                fr, bk = [], []
                for v in V_STEPS:
                    loc, facing = hit(x, zt - v * t)
                    if loc is None:
                        loc, facing = hit(x, zt - v * t + 0.01)
                    off = 0.35 + P * taper * _profile(v) * _smooth(0.22, 0.5, facing)
                    fr.append(loc - view * off)
                    bk.append(loc + view * 1.2)
                front.append(fr)
                back.append(bk)
            n, m = len(front), len(V_STEPS)
            verts = [tuple(p) for col in front for p in col] + [tuple(p) for col in back for p in col]
            F0, B0 = 0, n * m
            idx = lambda base, i, j: base + i * m + j      # noqa: E731
            faces = []
            for i in range(n - 1):
                for j in range(m - 1):
                    faces.append([idx(F0, i, j), idx(F0, i, j + 1), idx(F0, i + 1, j + 1), idx(F0, i + 1, j)])
                    faces.append([idx(B0, i, j), idx(B0, i + 1, j), idx(B0, i + 1, j + 1), idx(B0, i, j + 1)])
                for j in (0, m - 1):              # the long walls (top and foot) back to the rock
                    faces.append([idx(F0, i, j), idx(F0, i + 1, j), idx(B0, i + 1, j), idx(B0, i, j)])
            for i in (0, n - 1):                  # the end walls
                for j in range(m - 1):
                    faces.append([idx(F0, i, j), idx(B0, i, j), idx(B0, i, j + 1), idx(F0, i, j + 1)])
            out.setdefault((joint, colour), Geo())._add(verts, faces, Matrix.Identity(4), smooth=True)
    return out


def build(rig, M):
    for j, pos in (("top", (-104, 30, 236)), ("chunkA", (-120, -30, 150)), ("chunkB", (-150, -10, 100)),
                   ("pal", (-104, -60, 0))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "fire1", "fire2", "scorch"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)
    # damage fires (crumble 2+: the palisade burns; 3: the crag's shoulder too) and soot scorch
    for j, spots in (("fire1", [(-122, -66, 34, 1.0), (-94, -66, 30, 0.8), (-108, -70, 22, 0.6)]),
                     ("fire2", [(-150, -34, 118, 1.1), (-58, -30, 172, 0.9), (-132, -40, 96, 0.7)])):
        o, g, c = Geo(), Geo(), Geo()
        for x, y, z, k in spots:
            k *= 1.5
            for dx, dz, r, h in ((0, 0, 7.0, 22.0), (-6, -2, 4.6, 14.0), (6, -3, 4.2, 12.0)):
                o.lathe([(0, 0), (r * 1.25 * k, h * 0.2 * k), (r * 1.0 * k, h * 0.55 * k), (0, h * 1.18 * k)],
                        (x + dx * k, y + 2, z + dz * k - 1), segs=12)
                g.lathe([(0, 0), (r * k, h * 0.18 * k), (r * 0.82 * k, h * 0.5 * k), (0, h * k)],
                        (x + dx * k, y, z + dz * k), segs=12)
                c.lathe([(0, 0), (r * 0.5 * k, h * 0.14 * k), (r * 0.36 * k, h * 0.38 * k), (0, h * 0.62 * k)],
                        (x + dx * k, y - 3, z + dz * k), segs=10)
        rig.part(j, o, glow=FIRE_OUT, outline=0)
        rig.part(j, g, glow=FIRE, outline=0)
        rig.part(j, c, glow=FIRE_CORE, outline=0)
    g = Geo()
    for x, z, rx, rz in ((-118, 150, 16, 10), (-60, 96, 14, 9), (-150, 64, 12, 12), (-40, 184, 14, 7)):
        g.blob((x, -44, z), (rx, 3, rz), p=2.2)
    rig.part("scorch", g, "#4A423A", outline=0, highlight=False)

    # the crag: a wide foot, a body that leans toward the lane, an overhang and the summit
    g = Geo()
    rock(g, (-96, 18, 54), (84, 46, 58), seed=1, jag=0.12)
    rock(g, (-140, 24, 70), (30, 34, 70), seed=2)
    rig.part("body", g, STONE)
    g = Geo()
    rock(g, (-78, 14, 138), (62, 40, 50), seed=4, jag=0.14, rot=(0, -10, 0))
    rig.part("body", g, STONE_LT)
    g = Geo()
    # the overhang juts out over the lane side (it carries the third mount's ledge)
    rock(g, (-34, -8, 190), (44, 32, 22), seed=6, jag=0.12, rot=(0, -8, 0))
    rig.part("body", g, STONE)
    g = Geo()
    rock(g, (-30, -14, 170), (30, 22, 10), seed=16, jag=0.18)
    rig.part("body", g, STONE_DKR)
    # summit block, and a pinnacle behind it that tilts off at crumble 3
    g = Geo()
    rock(g, (-68, 8, 236), (46, 36, 32), seed=5, jag=0.14)
    rig.part("body", g, STONE)
    g = Geo()
    rock(g, (-70, 9, 243), (48, 38, 30), seed=5, jag=0.14)
    g.clip((0, 0, 254), (0, 0, -1))
    rig.part("body", g, MOSS, finish="hair")
    g = Geo()
    rock(g, (-104, 30, 262), (22, 18, 30), seed=15, jag=0.16, rot=(0, 12, 0))
    rig.part("top", g, STONE_LT)
    # moss caps on the ledges
    g = Geo()
    rock(g, (-78, 13, 144), (64, 42, 48), seed=4, jag=0.14, rot=(0, -10, 0))
    g.clip((0, 0, 172), (0, 0, -1))
    rig.part("body", g, MOSS_LT, finish="hair")
    g = Geo()
    rock(g, (-140, 23, 76), (32, 36, 70), seed=2)
    g.clip((0, 0, 124), (0, 0, -1))
    rig.part("body", g, MOSS, finish="hair")
    g = Geo()
    rock(g, (-34, -8, 194), (46, 34, 22), seed=6, jag=0.12, rot=(0, -8, 0))
    g.clip((0, 0, 204), (0, 0, -1))
    rig.part("body", g, MOSS_LT, finish="hair")
    moss_drape(rig, "body", [(-70, -26, 170, 30), (-112, -24, 164, 18), (-18, -38, 176, 16), (-148, -12, 124, 16),
                             (-88, -24, 232, 20)], MOSS_DK, seed=3)
    # World wave A (the pilot review's S1, and the part 1 review's S2): the rock reads as layered rock at the base's
    # density. Broad strata 4-12 lu thick, each a long band that follows its boulder's curve with a lit top and a dark
    # underside (the rows of small ledge stones and flat stones before them read as dashes or stitching at game scale),
    # calm faces between them with one big crack each, and nothing on the rock in the four turret boxes (45 lu either
    # side of each mount, 75 lu up), so the turrets stand clear of the base. The base's material is all in shapes of
    # 4 lu and more: the boulders carry no fine breakup (at 1.025 px/lu drawn 1.79x it turns to grain).
    boxes = [(m[0] - 45.0, m[0] + 45.0, m[2] - 6.0, m[2] + 75.0) for m in M]

    def free(x, z):
        return not any(a <= x <= b and c <= z <= d for a, b, c, d in boxes)

    def boulder(*a, **k):
        g_ = Geo()
        rock(g_, *a, **k)
        return g_
    x0, y0, z0 = M[0]
    rocks = {
        "foot": (boulder((-96, 18, 54), (84, 46, 58), seed=1, jag=0.12), "body", STONE, -96, 84),
        "lobe": (boulder((-140, 24, 70), (30, 34, 70), seed=2), "body", STONE, -140, 30),
        "body": (boulder((-78, 14, 138), (62, 40, 50), seed=4, jag=0.14, rot=(0, -10, 0)), "body", STONE_LT, -78, 62),
        "summit": (boulder((-68, 8, 236), (46, 36, 32), seed=5, jag=0.14), "body", STONE, -68, 46),
        "gate": (boulder((x0 - 6, y0 + 16, z0 * 0.45), (26, 24, z0 * 0.5), seed=21, jag=0.14), "body", STONE_DK,
                 x0 - 6, 26),
    }
    # (boulder, x from, x to, top z at the boulder's middle, sag, thickness T, proud P): uneven thicknesses and gaps
    strata = _strata(rig, rocks, [
        ("foot", -184, -38, 97, 5.0, 7.0, 1.8), ("foot", -184, -38, 77, 5.0, 10.0, 2.3),
        ("foot", -184, -38, 40, 4.0, 12.0, 2.5), ("foot", -184, -38, 16, 3.0, 6.0, 1.7),
        ("lobe", -174, -126, 118, 3.0, 8.0, 2.0), ("lobe", -174, -126, 100, 3.0, 11.0, 2.4),
        ("body", -148, -86, 127, 4.0, 10.0, 2.2), ("body", -148, -86, 108, 3.0, 7.0, 1.8),
        ("summit", -118, -40, 245, 4.0, 8.0, 2.0), ("summit", -118, -40, 222, 3.0, 11.0, 2.4),
        ("gate", -34, 26, 41, 3.0, 8.0, 2.0), ("gate", -34, 26, 22, 3.0, 11.0, 2.4)], boxes)
    for (joint, colour), g in strata.items():
        rig.part(joint, g, colour, outline=0)
    crag = Geo()
    rock(crag, (-96, 18, 54), (84, 46, 58), seed=1, jag=0.12)
    rock(crag, (-78, 14, 138), (62, 40, 50), seed=4, jag=0.14, rot=(0, -10, 0))
    rock(crag, (-68, 8, 236), (46, 36, 32), seed=5, jag=0.14)
    rock(crag, (-140, 24, 70), (30, 34, 70), seed=2)
    face = F.Face(rig, "body", [crag])
    g = Geo()    # one big crack on each calm face (the crumble adds its own breaks)
    for pts in ([(-142, 50), (-138, 41), (-142, 32), (-139, 24)], [(-108, 96), (-102, 88), (-105, 79)],
                [(-84, 70), (-80, 61), (-83, 52)], [(-118, 262), (-112, 254), (-115, 246)],
                [(-132, 212), (-127, 204), (-130, 196)]):
        if all(free(x, z) for x, z in pts):
            _strip(face, g, pts, 1.6)
    rig.part("body", g, CRACK, outline=0, highlight=False)
    g = Geo()    # stones showing through the grass caps
    for k, (x, y, z, r) in enumerate(((-128, 0, 124, 4.2), (-96, -12, 172, 3.6), (-56, -8, 254, 3.8),
                                     (-36, -20, 206, 3.2), (-150, 10, 122, 3.0))):
        if free(x, z):
            rock(g, (x, y, z), (r * 1.4, r, r * 0.7), seed=70 + k, jag=0.15, p=2.6, cuts=3)
    rig.part("body", g, STRATA_LT, outline=0.6)
    crag.bm.free()
    for g_, *_ in rocks.values():
        g_.bm.free()
    # chunks that break off
    g = Geo()
    rock(g, (-120, -28, 150), (16, 14, 14), seed=11, jag=0.2)
    rig.part("chunkA", g, STONE_DK)
    g = Geo()
    rock(g, (-150, -10, 104), (15, 14, 16), seed=12, jag=0.2)
    rig.part("chunkB", g, STONE_DK)

    # the cave: a dark mouth with firelight inside, a rim of darker stone
    cx, cy = CAVE
    g = Geo().blob((cx, cy + 12, 22), (26, 10, 36), p=2.2, cuts=5)
    g.clip((0, 0, 0.5), (0, 0, -1))
    rig.part("body", g, STONE_DKR)
    g = Geo().blob((cx, cy + 4, 20), (21, 8, 31), p=2.2, cuts=5)
    g.clip((0, 0, 0.5), (0, 0, -1))
    rig.part("body", g, SHADOW_DARK, highlight=False)
    g = Geo().blob((cx, cy - 4, 6), (13, 4, 11), p=2.0)
    rig.part("body", g, glow="#E8A868", outline=0)
    g = Geo().blob((cx, cy - 7, 4), (6, 3, 6), p=2.0)
    rig.part("body", g, glow=FIRE_CORE, outline=0)
    # mammoth tusks framing the cave
    for x0, s in ((cx - 28, -1), (cx + 26, 1)):
        pts = [(x0, cy - 14, 0), (x0 + 4 * s, cy - 16, 22), (x0 + 12 * s, cy - 16, 44), (x0 + 24 * s, cy - 14, 58),
               (x0 + 34 * s, cy - 12, 62)]
        g = Geo()
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 5.2 - i * 1.1, 5.2 - (i + 1) * 1.1)
        rig.part("body", g, BONE)
    # skull over the cave
    g = Geo().blob((cx, cy - 12, 70), (9, 7, 8), p=2.3)
    g.blob((cx, cy - 16, 62), (5.5, 5, 4), p=2.3)
    rig.part("body", g, BONE)
    g = Geo().sphere((cx - 3.5, cy - 19.5, 70), 2.3, cuts=2).sphere((cx + 3.5, cy - 19.5, 70), 2.3, cuts=2)
    rig.part("body", g, SHADOW_DARK, outline=0, highlight=False)
    # World wave A: the skull's curling horns, a rope of bone charms between the tusks' tips, soot over the cave mouth
    g = Geo()
    for s_ in (-1, 1):
        pts = [(cx + 7 * s_, cy - 12, 74), (cx + 13 * s_, cy - 12, 80), (cx + 15 * s_, cy - 13, 88),
               (cx + 11 * s_, cy - 14, 92)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 2.6 - i * 0.7, 2.6 - (i + 1) * 0.7)
    rig.part("body", g, BONE, outline=0.6)
    g = Geo()
    rope(g, [(cx - 30, cy - 16, 60), (cx - 16, cy - 18, 54), (cx, cy - 19, 52), (cx + 16, cy - 18, 54),
             (cx + 30, cy - 16, 60)], 0.9)
    rig.part("body", g, "#B8A47E", outline=0.4)
    g = Geo()
    for x, z in ((cx - 21, 56.4), (cx - 8, 52.6), (cx + 8, 52.6), (cx + 21, 56.4)):
        g.capsule((x, cy - 19, z - 1.0), (x + 0.6, cy - 19, z - 7.0), 1.5, 1.0)
        g.sphere((x + 0.6, cy - 19, z - 7.4), 1.7, cuts=2)
    rig.part("body", g, BONE, outline=0.5)
    g = Geo()
    for x, z, rx, rz in ((cx - 6, 46, 9, 6), (cx + 8, 44, 7, 5), (cx, 50, 12, 4)):
        g.blob((x, cy - 9, z), (rx, 2.0, rz), p=2.0, cuts=3)
    rig.part("body", g, "#4A423A", outline=0, highlight=False)

    # log palisade in front of the cave
    def logs(joint, x0, x1, n, h0, seed):
        g = Geo()
        rnd = random.Random(seed)
        for i in range(n):
            x = x0 + (x1 - x0) * i / max(1, n - 1)
            h = h0 + rnd.uniform(-5, 5)
            g.capsule((x, -62, -2), (x, -62, h), 3.6, 3.2)
            g.lathe([(3.3, 0), (0.1, 6.0)], (x, -62, h), (x, -62, h + 6), segs=10)
        rig.part(joint, g, WOOD)
        rope_g = Geo()
        rope(rope_g, [(x0 - 3, -66, h0 * 0.35), (x1 + 3, -66, h0 * 0.35)], 0.9)
        rope(rope_g, [(x0 - 3, -66, h0 * 0.72), (x1 + 3, -66, h0 * 0.72)], 0.9)
        rig.part(joint, rope_g, "#B8A47E", outline=0.5)
    logs("pal", -146, -132, 3, 34, 7)

    # turret shelves (tops exactly at the mounts): a boulder stack at the gate, cut shelves above
    x0, y0, z0 = M[0]
    g = Geo()
    rock(g, (x0 - 6, y0 + 16, z0 * 0.45), (26, 24, z0 * 0.5), seed=21, jag=0.14)
    rock(g, (x0 + 10, y0 + 8, 12), (16, 14, 13), seed=22, jag=0.18)
    rig.part("body", g, STONE_DK)
    platform(rig, "body", M[0], STONE_LT, STONE_DK, style="rock", seed=30)
    platform(rig, "body", M[1], STONE_LT, STONE_DK, style="rock", seed=31, r=(26, 18))
    platform(rig, "body", M[2], STONE_LT, STONE_DKR, style="rock", seed=32, r=(26, 19))
    platform(rig, "body", M[3], STONE_LT, STONE_DK, style="rock", seed=33, r=(27, 20))
    moss_drape(rig, "body", [(M[1][0] - 4, M[1][1] - 16, M[1][2] - 3, 20), (M[2][0] - 8, M[2][1] - 16, M[2][2] - 4, 16)],
               MOSS_DK, seed=8)

    # torches at the cave
    for tx, tz in ((cx - 34, 40), (cx + 34, 44)):
        g = Geo().capsule((tx, -64, tz - 30), (tx, -64, tz), 1.6)
        g.lathe([(0.1, 0), (3.6, 3), (3.2, 7), (0.1, 7.5)], (tx, -64, tz - 1), (tx, -64, tz + 6), segs=10)
        rig.part("body", g, WOOD_DK, outline=0.6)
        g = Geo().blob((tx, -65, tz + 11), (3.8, 3.0, 6.8), p=2.0, taper=(1.0, 0.25))
        rig.part("body", g, glow=FIRE, outline=0)
        g = Geo().blob((tx, -67, tz + 9), (1.8, 1.5, 3.4), p=2.0, taper=(1.0, 0.3))
        rig.part("body", g, glow=FIRE_CORE, outline=0)

    # a big painted hide on the rock face (team) on two bone rods
    hx, hz = -138, 150
    g = Geo().slab([(hx - 16, hz + 26), (hx + 16, hz + 28), (hx + 20, hz), (hx + 12, hz - 22), (hx, hz - 28),
                    (hx - 13, hz - 22), (hx - 19, hz)], -30, 2.0)
    rig.part("body", g, team=True)
    g = Geo().capsule((hx - 21, -31, hz + 26), (hx + 21, -31, hz + 30), 1.6).capsule((hx - 17, -31, hz - 22),
                                                                                    (hx + 17, -31, hz - 24), 1.2)
    rig.part("body", g, BONE, outline=0.6)
    g = Geo().blob((hx, -32.5, hz + 2), (7, 1.0, 7), p=2.0)
    rig.part("body", g, OCHRE, outline=0.5)
    # World wave A: the painted hide in two tones (a team-dark border laced on behind it) and a second, small hide
    # pinned over the overhang's shoulder with bone pegs (hide and bone dressing on the boulders)
    g = Geo().slab([(hx - 19, hz + 29), (hx + 19, hz + 31), (hx + 23, hz), (hx + 14, hz - 25), (hx, hz - 31),
                    (hx - 15, hz - 25), (hx - 22, hz)], -29.2, 1.0)
    look.team_part(rig, "body", g)
    g = Geo().slab([(-58, 214), (-38, 216), (-34, 198), (-44, 186), (-56, 190), (-62, 202)], -31.0, 1.6)
    rig.part("body", g, HIDE, outline=0.6)
    g = Geo()
    for x, z in ((-56, 212), (-40, 213), (-37, 199)):
        g.capsule((x, -33.0, z), (x + 0.6, -36.0, z + 0.6), 1.2, 0.9)
    rig.part("body", g, BONE, outline=0.4)

    # bones and pebbles on the ground
    g = Geo()
    for i, (x, y) in enumerate(((-160, -48), (-128, -66), (-76, -64), (26, -46))):
        rock(g, (x, y, 2), (6 + i, 5, 4), seed=40 + i, jag=0.2)
    rig.part("body", g, STONE_DK)

    # chipped cracks, shown per stage
    chipped_cracks(rig, "crack1", [[(-70, -40, 120), (-64, -40, 108), (-72, -40, 96), (-66, -40, 84)],
                                   [(-34, -42, 186), (-28, -42, 178), (-32, -42, 170)]], CRACK, CHIP)
    chipped_cracks(rig, "crack2", [[(-150, -30, 60), (-144, -30, 48), (-150, -30, 36)],
                                   [(-120, -38, 104), (-112, -38, 94), (-116, -38, 84), (-108, -38, 74)],
                                   [(-56, -40, 60), (-48, -40, 50), (-52, -40, 40)]], CRACK, CHIP)
    chipped_cracks(rig, "crack3", [[(-80, -24, 250), (-72, -24, 240), (-78, -24, 230)],
                                   [(-100, -36, 150), (-92, -36, 140), (-96, -36, 128), (-88, -36, 118)],
                                   [(-24, -42, 110), (-18, -42, 98), (-22, -42, 88)]], CRACK, CHIP)
    for j, pts in (("rubble1", [(-160, -44), (-140, -56)]), ("rubble2", [(-60, -64), (-128, -66), (-92, -70)]),
                   ("rubble3", [(-160, -62), (22, -62), (-80, -72), (-140, -70)])):
        g = Geo()
        for k, (x, y) in enumerate(pts):
            rock(g, (x, y, 3), (9, 7, 6), seed=sum(map(ord, j)) + k, jag=0.25)
            rock(g, (x + 8, y - 2, 2), (5, 4, 4), seed=sum(map(ord, j)) + 50 + k, jag=0.25)
        rig.part(j, g, STONE_DK)

    # flags (separate looping clips): hide banners on the summit's back and the left shoulder
    flag(rig, "root", "flagA", (-96, 24, 300), length=30, height=18, pole=250)
    flag(rig, "root", "flagB", (-146, 32, 196), length=24, height=15, pole=132)
    for name, (tx, ty, tz), L, H in (("flagA", (-96, 24, 300), 30, 18), ("flagB", (-146, 32, 196), 24, 15)):
        seg = L / 4      # World wave A: a team-dark hem along each flag's foot (two tones)
        for i in range(3):
            x0 = tx - 1.0 - seg * i
            x1 = x0 - seg - 0.4
            g = Geo().slab([(x0, tz - H + 3.4), (x1, tz - H + 3.4), (x1, tz - H + 0.4), (x0, tz - H + 0.4)], ty - 0.9,
                           0.3)
            look.team_part(rig, f"{name}{i}", g, outline=0)

    # Treasury props, in front of the crag's left foot
    g = Geo()
    cyl(g, (-156, -60, 0), (-156, -60, 12), 10, 12.5, bevel=1.2)
    rig.part("treasury1", g, WOOD, outline=0.8)
    g = Geo()
    for dx, dy, dz in ((-4, 0, 14), (3, -2, 15), (0, 3, 17), (5, 2, 13), (-6, -3, 12), (1, -5, 13)):
        g.sphere((-156 + dx, -60 + dy, dz), 3.4, cuts=2)
    rig.part("treasury1", g, BERRY, finish="gloss", outline=0.5)
    g = Geo().capsule((-156, -66, 5), (-144, -64, 11), 4.6).capsule((-144, -64, 11), (-140, -64, 13), 2.0)
    rig.part("treasury1", g, MEAT, outline=0.6)
    g = Geo().capsule((-138, -64, 12), (-135, -64, 14), 1.6)
    rig.part("treasury1", g, BONE, outline=0.5)
    g = Geo()
    rock(g, (-164, -40, 6), (13, 10, 7), seed=51, jag=0.12, p=2.4)
    rock(g, (-162, -42, 14), (10, 8, 5), seed=52, jag=0.12, p=2.4)
    rig.part("treasury2", g, FUR, finish="hair")
    g = Geo()
    rock(g, (-166, -38, 20), (7, 6, 4), seed=53, jag=0.1, p=2.4)
    rig.part("treasury2", g, HIDE, finish="hair")
    g = Geo()
    for x0 in (-66, -56):
        pts = [(x0, -72, 2), (x0 + 8, -72, 8), (x0 + 18, -72, 12), (x0 + 26, -70, 12)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 2.8 - i * 0.6, 2.8 - (i + 1) * 0.6)
    rig.part("treasury3", g, BONE)
    g = Geo()
    for k, (x, z) in enumerate(((-76, 3), (-70, 4), (-73, 9))):
        rock(g, (x, -74, z), (3.6, 3, 3), seed=60 + k, jag=0.15)
    rig.part("treasury3", g, OCHRE, finish="gloss", outline=0.5)


def crumble(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "chunkA": {"hide": True}, "rubble1": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "chunkB": {"hide": True}, "rubble2": {"show": True},
                     "pal": {"r": -14.0, "x": -3.0, "z": -3.0}, "fire1": {"show": True}, "scorch": {"show": True}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "fire2": {"show": True},
                     "top": {"r": 16.0, "x": -6.0, "z": -8.0}, "pal": {"r": -38.0, "x": -8.0, "z": -12.0}})
    return pose


MODULE = base_module(
    "stone", "Cave Hold", height=300, width=190, canvas=(460, 640), feet=(350, 590),
    build=build, crumble=crumble, mount_depth=DEPTHS,
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((CAVE[0] - 34, -65, 52), 3, 22), ((CAVE[0] + 34, -65, 56), 2, 22), ((CAVE[0], CAVE[1] - 6, 8), 3, 30)],
    smoke=[((-70, 0, 256), 2), ((-120, -28, 150), 3), ((-150, -10, 104), 3)],
    horn=(-96, 316), yaw=BASE_YAW,
)

# world wave A (the detail standard; look_world.opt_in)
# The base's rock takes no material kind (no fine breakup: at 1.025 px/lu drawn 1.79x it turns to grain; the pilot
# review's S1): its material is the ledges, chips, cracks and moss, all 4 lu and more. The small dressing keeps its kinds.
STONE_BASE_KINDS = {MOSS: "fur", MOSS_LT: "fur", MOSS_DK: "fur", BONE: "bone", WOOD: "wood", WOOD_DK: "wood",
                    HIDE: "leather", FUR: "fur", "#B8A47E": "leather"}
# a lit top and a dark underside on every boulder (the core shadow and the top light stronger than the other world
# items'), and a strong finish highlight: the base is drawn 1.79x, where small highlights average out
LW.opt_in(MODULE, STONE_BASE_KINDS, highlight=2.6,
          shade=dict(KW.SHADE_WORLD, top=0.30, core=0.42, core_width=0.34, shadow=0.74))
