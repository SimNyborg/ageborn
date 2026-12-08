"""Shared model detail for the world items of art round world wave A (Track WORLD: Stone and Bronze turrets, forts,
bases, base skins and decorations to the detail standard; `look_world.py` opts them in and checks them).

The detail the audit's world rows ask for (item 47 audit 5.2): plinths of fitted blocks 4-6 lu with chips and moss,
lashings and wraps that read (2.5 lu), two-tone team zones on pennants and painted bands, wear on corners. Every
helper adds parts to a joint in character space (authored lu: a turret's parts are scaled by TURRET_SCALE at render).
"""
import math

from mathutils import Matrix, Vector

from ageborn_art import face as F
from ageborn_art import look
from ageborn_art.geometry import Geo

from world.common import rock

# the world items' shading on top of the standard (W3's machines: a darker shadow band, a core shadow just below the
# terminator, a lit top plane, a stronger in-band gradient and cavity, a brighter grazing rim)
SHADE_WORLD = {"shadow": 0.82, "core": 0.22, "core_width": 0.30, "gradient": 2.4, "cavity": 0.7, "rim_mix": 0.52,
               "top": 0.12, "top_t": 0.60, "team_core": 0.45}
# the world sheets are drawn upscaled (1x at 1.49x, bases at 1.79x): small highlights average out, so a stronger finish
# highlight keeps the class floor (look_world.FLOORS)
HIGHLIGHT_WORLD = 1.3


def drystone(rig, joint, courses, colors, seed=0, depth=(-11.0, 14.0), jag=0.07, gap=0.5):
    """A drystone plinth: `courses` = [(z0, z1, [x0, x1, x2, ...]), ...] bottom up, each course a row of blocks
    between consecutive x edges (4-6 lu tall, the audit's plinth blocks), spanning `depth` (y0, y1); the blocks take
    the colours in turn (light, mid, dark) and are cut a little apart (`gap`) so the joints read as dark lines."""
    y0, y1 = depth
    k = 0
    for ci, (z0, z1, xs) in enumerate(courses):
        for a, b in zip(xs, xs[1:]):
            g = Geo()
            c = ((a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
            r = ((b - a) / 2 - gap / 2, (y1 - y0) / 2 - gap / 2, (z1 - z0) / 2 - gap / 2)
            rock(g, c, r, seed=seed + 11 * ci + k, jag=jag, p=3.6, cuts=3)
            rig.part(joint, g, colors[k % len(colors)])
            k += 1


def moss(rig, joint, tufts, color, seed=0):
    """Moss cushions on the top edges: `tufts` = [(x, y, z, r), ...], flattened lumps (fur kind: clumps)."""
    g = Geo()
    for i, (x, y, z, r) in enumerate(tufts):
        rock(g, (x, y, z), (r, r * 0.8, r * 0.45), seed=seed + i, jag=0.22, p=2.2, cuts=3)
    rig.part(joint, g, color, outline=0.5)


def wrap_geo(p0, p1, r, n, w=0.75, g=None):
    """The geometry of `wraps` (a fort adds it to a family with `FortBuilder.add`)."""
    g = Geo() if g is None else g
    for i in range(n):
        t = (i + 0.5) / n
        c = tuple(a + (b - a) * t for a, b in zip(p0, p1))
        d = tuple(b - a for a, b in zip(p0, p1))
        L = math.sqrt(sum(v * v for v in d)) or 1.0
        u = tuple(v / L * w for v in d)
        g.lathe([(r + 0.45, -1.0), (r + 0.75, 0.0), (r + 0.45, 1.0)], tuple(cc - uu for cc, uu in zip(c, u)),
                tuple(cc + uu for cc, uu in zip(c, u)), segs=12)
    return g


def wraps(rig, joint, p0, p1, r, n, color, w=0.75, outline=0.4):
    """`n` rope or hide wraps round a pole from p0 to p1 of radius r: rings of width 2w (a lashing reads at 2.5 lu)."""
    rig.part(joint, wrap_geo(p0, p1, r, n, w), color, outline=outline)


def team_band(rig, joint, p0, p1, r, tone=1.0, outline=0.4):
    """A team-painted band (or a tied team rag) round a pole of radius r from p0 to p1 (its width): lit team, or
    team-dark with tone < 1 (`look.team_part`)."""
    L = math.sqrt(sum((b - a) ** 2 for a, b in zip(p0, p1)))
    g = Geo().lathe([(r + 0.2, 0.0), (r + 0.6, 0.4), (r + 0.6, L - 0.4), (r + 0.2, L)], p0, p1, segs=14)
    return look.team_part(rig, joint, g, tone=tone, outline=outline)


def pennant(rig, joint, x, y, z0, h=30.0, length=16.0, width=9.0, pole="#6A5A4A", finial="#C8B488", emblem=True,
            tie="hoist"):
    """world.common.pennant with a two-tone team zone (audit rule 5): the cloth in team, a team-dark border along its
    fly edge and a team-dark disc emblem of 4 lu, a hide tie (`tie`: "hoist", over the cloth's hoist edge, or "pole",
    on the pole just under the cloth, which hides none of the cloth: the mount frame's team share holds); the pole with
    a lashed finial."""
    g = Geo().capsule((x, y, z0), (x, y, z0 + h), 1.1)
    rig.part(joint, g, pole, outline=0.6)
    g = Geo().sphere((x, y, z0 + h + 1.5), 1.8, cuts=2)
    rig.part(joint, g, finial, finish="metal", outline=0.5)
    zt = z0 + h - 1
    g = Geo().slab([(x - 0.5, zt), (x - length, zt - width * 0.35), (x - length * 0.8, zt - width * 0.6),
                    (x - 0.5, zt - width)], y, 1.2)
    rig.part(joint, g, team=True, outline=0.5)
    # the fly's border (team-dark), on the camera side of the cloth
    g = Geo().slab([(x - length + 0.4, zt - width * 0.35), (x - length * 0.8, zt - width * 0.6),
                    (x - length * 0.8 + 2.4, zt - width * 0.62), (x - length + 3.0, zt - width * 0.36)], y - 0.75, 0.3)
    look.team_part(rig, joint, g)
    if emblem:
        cx, cz = x - length * 0.42, zt - width * 0.42
        pts = [(cx + 2.0 * math.cos(a), cz + 2.0 * math.sin(a)) for a in (2 * math.pi * k / 12 for k in range(12))]
        g = Geo().slab(pts, y - 0.75, 0.3)
        look.team_part(rig, joint, g)
    if tie == "pole":
        wraps(rig, joint, (x, y, zt - width - 3.6), (x, y, zt - width - 0.6), 1.1, 2, "#8A6A50", w=0.55, outline=0.3)
    else:
        wraps(rig, joint, (x, y, zt - width - 0.4), (x, y, zt + 0.4), 1.1, 3, "#8A6A50", w=0.55, outline=0.3)


def smear_two_tone(spec, band=0.6, shade=0.8, edge=0.3):
    """A smear2 "arc" spec as two narrow crescents (the troop waves' W2 fix, units/medieval_w2.smear_two_tone): the
    sweep cut to `band` in the colour x `shade` with less white (with the outline and speed lines), and on top a
    lighter strip `edge` of the sweep along the leading edge (no outline, no lines)."""
    from ageborn_art import colors as C
    b0 = spec.get("band", 1.0)
    white = spec.get("white", 0.3)
    base = dict(spec, band=band * b0, color=C.scale(spec["color"], shade), white=white * 0.5)
    lead = dict(spec, band=edge * b0, white=min(0.75, white + 0.25), outline_lu=0.0, lines=0)
    return [base, lead]


def banner_hems(mod, base, h, length, width):
    """A team-dark hem along the bottom edge of the fort's banner (its three waving segments), so the
    flag is a two-tone team zone; added after the shared banner (fort_toon.banner) is built."""
    build = mod.build

    def _build(rig):
        build(rig)
        bx, by, bz = base
        top = bz + h - 2.0
        seg = length / 3
        for i in range(3):
            x0 = bx - 1.0 - seg * i
            x1 = x0 - seg - 0.6 * (i < 2)
            w0, w1 = width * (1.0 - 0.1 * i), width * (1.0 - 0.1 * (i + 1))
            if i == 2:
                x1 = x0 - seg * 0.55
                w1 = width * 0.82
            pts = [(x0, top - w0 + 2.2), (x1, top - w1 + 2.2 - 0.3 * i), (x1, top - w1 - 0.3 * i + 0.2),
                   (x0, top - w0 + 0.2)]
            look.team_part(rig, f"flag{i}", Geo().slab(pts, by - 0.85, 0.3), outline=0)
        # the hoist bound to the pole with a team-dark cord (it waves with the first segment)
        g = Geo().blob((bx - 2.2, by, top - width * 0.45), (1.6, 1.6, width * 0.55), p=2.4)
        look.team_part(rig, "flag0", g, outline=0.4)
    mod.build = _build
    return mod


# -- broad strata on a base's rock (world wave A part 2) --------------------------------------------------
def bed_z(x, z0, xc, rx, sag):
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


def _profile(v, crest=V_CREST):
    if v <= crest:
        return math.sin(0.5 * math.pi * v / crest)
    return math.cos(0.5 * math.pi * (v - crest) / (1.0 - crest))


def _notch(x, chips):
    """How far a band's top edge drops at x for its chips [(x, depth, half width)]: a V-shaped bite."""
    return sum(d * max(0.0, 1.0 - abs(x - xc) / hw) ** 1.4 for xc, d, hw in chips)


def strata(rig, rocks, bands, boxes, yaw=-12.0, step=1.5, lips=None):
    """Broad strata (the part 1 review's S2, in S1's language): each band a long, gently waving stratum laid along its
    own boulder's face, 4-12 lu thick (uneven along it and between bands), standing 1.5-2.5 lu proud toward the camera
    with a lit top and a dark underside, pinching out at its ends, where its boulder turns away from the view, and at
    the turret boxes (nothing on the rock there). It replaced the Stone base's rows of small ledge stones that
    read as dashes (`base_stone`) and gives the Stone skins' rock the same language.
    rocks: {key: (geo, joint, colour, xc, rx)}; bands: [(key, x0, x1, ztop, sag, T, P)] in face lu (x, z). A band is
    cast on its own boulder only, so a boulder in front hides it as rock would, and it never leaves the silhouette
    (it stands out along the view ray). Returns {(joint, colour): Geo} for the parts and the cracks' ray tests.
    lips: {band index: {"chips": [(x, depth, half width)], "crest": (amplitude, frequency)}} (world wave A part 2,
    job 2: the review's nit 1, so a few lips read as rock ledges at desktop scale and not as drawn lines of one
    weight): chips bite into the band's lit top edge (the top drops there and the band thins, its foot stays), and the
    crest's place along the profile varies, so the lit lip grows and thins along the band. A band without an entry is
    built exactly as before."""
    from mathutils.bvhtree import BVHTree
    view, _, _ = F._basis(yaw)
    for v in rocks.values():
        v[0].bm.normal_update()          # the ray hits' normals (zero until computed)
    trees = {k: BVHTree.FromBMesh(v[0].bm) for k, v in rocks.items()}
    out = {}
    for k, (key, x0, x1, ztop, sag, T, P) in enumerate(bands):
        _, joint, colour, xc, rx = rocks[key]
        tree = trees[key]
        lip = (lips or {}).get(k) or {}
        chips = lip.get("chips", ())
        c_amp, c_freq = lip.get("crest", (0.0, 0.0))

        def hit(x, z):
            loc, nrm, _, _ = tree.ray_cast(Vector((x, 0.0, z)) - view * 80.0, view, 200.0)
            # (the rock's faces are wound inward until Geo.mesh() recalculates them: take the facing either way)
            return (loc, abs(nrm.dot(view))) if loc is not None else (None, 0.0)

        def top(x):
            z = bed_z(x, ztop, xc, rx, sag) + 0.9 * math.sin(0.06 * x + 2.1 * k)
            return z - _notch(x, chips) if chips else z

        def thick(x):
            t = T * (1.0 + 0.16 * math.sin(0.09 * x + 1.3 * k))
            return max(0.35 * t, t - _notch(x, chips)) if chips else t

        def crest(x):
            return V_CREST * (1.0 + c_amp * math.sin(c_freq * x + 0.7 * k)) if c_amp else V_CREST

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
                cr = crest(x)
                # (a lip's crest moves along the band within its neighbouring steps, 0.36-0.56: c_amp <= 0.2)
                steps = V_STEPS if cr == V_CREST else V_STEPS[:5] + (cr,) + V_STEPS[6:]
                for v in steps:
                    loc, facing = hit(x, zt - v * t)
                    if loc is None:
                        loc, facing = hit(x, zt - v * t + 0.01)
                    off = 0.35 + P * taper * (_profile(v) if cr == V_CREST else _profile(v, cr)) * _smooth(0.22, 0.5, facing)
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
