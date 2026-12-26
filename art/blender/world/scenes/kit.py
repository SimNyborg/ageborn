"""Shape kit for the format 2 scenes: vegetation and architecture with the toon look (chunky, rounded,
slightly tapered; A11 and the UI art sheet 3.4). All shapes are authored in lane lu (x right, y depth
away from the camera, z up) and appended to `Geo` objects that `Parts` groups by material.

Light comes from above and in front with no side component, so a vertical face is lit only when it
faces the camera within about 30 degrees: buildings turned 12-25 degrees show a lit front and a
shaded side, which is what gives the strips their volume.
"""
import math
import random

from ageborn_art.geometry import Geo

from world.common import _jitter, box, cyl, rock


class Parts:
    """Geometry grouped by material: `g(color, finish, outline)` returns the Geo for that material;
    `flush(st)` adds every group to the stage as one part (one material, one hull)."""

    def __init__(self):
        self.groups = {}
        self.order = []

    def g(self, color, finish="matte", outline=0.5, glow=False, highlight=True):
        key = (color, finish, outline, glow, highlight)
        if key not in self.groups:
            self.groups[key] = Geo()
            self.order.append(key)
        return self.groups[key]

    def flush(self, st):
        for key in self.order:
            color, finish, outline, glow, highlight = key
            geo = self.groups[key]
            if not geo.bm.verts:
                geo.bm.free()
                continue
            if glow:
                st.part(geo, None, glow=("#%06X" % color) if isinstance(color, int) else color)
            else:
                st.part(geo, color, outline=outline, finish=finish, highlight=highlight)
        self.groups.clear()
        self.order.clear()


def rot_xy(x, y, cx, cy, deg):
    a = math.radians(deg)
    dx, dy = x - cx, y - cy
    return cx + dx * math.cos(a) - dy * math.sin(a), cy + dx * math.sin(a) + dy * math.cos(a)


# -- vegetation -----------------------------------------------------------------------------------
def cypress(g, gt, x, y, h, r, seed=0, z=0.0):
    """A tall flame-shaped cypress: a lumpy lathe with a short trunk."""
    rnd = random.Random(seed)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    prof = [(0, 0), (r * 0.55, h * 0.03), (r * 0.98, h * 0.2), (r, h * 0.36), (r * 0.82, h * 0.58), (r * 0.5, h * 0.8),
            (r * 0.16, h * 0.96), (0, h)]
    g.lathe(prof, (x, y, z + h * 0.06), (x + rnd.uniform(-0.04, 0.04) * h, y, z + h * 1.06), segs=10)
    _jitter(g, n0, (x, y, z + h * 0.5), 0.07, seed, 0.16)
    gt.capsule((x, y + 1, z), (x, y + 1, z + h * 0.12), r * 0.16)


def olive(gc, gt, x, y, s, seed=0, z=0.0, spread=1.0):
    """An olive tree: a short gnarled forked trunk and a rounded, silvery canopy of overlapping lumps
    (a lower row and a crown)."""
    rnd = random.Random(seed)
    lean = rnd.uniform(-0.3, 0.3)
    a = (x, y + 2, z)
    b = (x + lean * 7 * s, y + 2, z + 9 * s)
    gt.capsule(a, b, 2.4 * s, 1.8 * s)
    for side in (-1, 1):
        c = (b[0] + side * rnd.uniform(4, 6.5) * s, y + 2, b[2] + rnd.uniform(5, 7.5) * s)
        gt.capsule(b, c, 1.6 * s, 1.0 * s)
    gc.bm.verts.ensure_lookup_table()
    n0 = len(gc.bm.verts)
    low = 3 + rnd.randint(0, 1)
    for k in range(low):
        t = k / max(1, low - 1)
        cx = x + (t - 0.5) * 24 * s * spread + rnd.uniform(-2, 2) * s
        gc.blob((cx, y + rnd.uniform(-3, 2), z + 17 * s + rnd.uniform(-1.5, 1.5) * s),
                (rnd.uniform(8, 10) * s, 7 * s, rnd.uniform(6, 7.5) * s), p=2.0, cuts=3)
    for k in range(2):
        cx = x + (k - 0.5) * 11 * s * spread + rnd.uniform(-2, 2) * s
        gc.blob((cx, y + rnd.uniform(-2, 2), z + 24 * s + rnd.uniform(-1, 1.5) * s),
                (rnd.uniform(7, 9) * s, 6.5 * s, rnd.uniform(5.5, 7) * s), p=2.0, cuts=3)
    _jitter(gc, n0, (x, y, z + 20 * s), 0.09, seed + 7, 0.25 / s)


def round_bush(g, x, y, r, seed=0, z=0.0, flat=0.75):
    rnd = random.Random(seed)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    for k in range(3):
        g.blob((x + (k - 1) * r * 0.7 + rnd.uniform(-1, 1), y + rnd.uniform(-2, 2), z + r * flat * (0.9 + 0.25 * (k == 1))),
               (r * rnd.uniform(0.6, 0.8), r * 0.6, r * flat * rnd.uniform(0.75, 0.95)), p=2.0, cuts=3)
    _jitter(g, n0, (x, y, z + r * 0.6), 0.08, seed, 0.3 / max(1.0, r * 0.1))


def broadleaf(gc, gt, x, y, h, r, seed=0, z=0.0):
    """A round deciduous tree: trunk and a 3-5 blob canopy (one bigger crown blob on top)."""
    rnd = random.Random(seed)
    gt.capsule((x, y + 1, z), (x + rnd.uniform(-2, 2), y + 1, z + h * 0.5), r * 0.14, r * 0.1)
    gc.bm.verts.ensure_lookup_table()
    n0 = len(gc.bm.verts)
    for k in range(4):
        a = k * 1.7 + rnd.uniform(0, 0.6)
        gc.blob((x + math.cos(a) * r * 0.45, y + math.sin(a) * r * 0.3, z + h * 0.62 + math.sin(a * 1.3) * r * 0.25),
                (r * rnd.uniform(0.55, 0.7),) * 2 + (r * rnd.uniform(0.5, 0.62),), p=2.0, cuts=3)
    gc.blob((x, y, z + h * 0.8), (r * 0.62, r * 0.55, r * 0.55), p=2.0, cuts=3)
    _jitter(gc, n0, (x, y, z + h * 0.7), 0.07, seed, 0.25 / max(1.0, r * 0.06))


# -- architecture ---------------------------------------------------------------------------------
def steps(g, x, y, z, w, d, n, rise, run, yaw=0.0):
    """A stepped platform (stylobate): n slabs, each `run` smaller per side, `rise` high."""
    for i in range(n):
        box(g, (x, y, z + rise * (i + 0.5)), (w / 2 - run * i, d / 2 - run * i * 0.6, rise / 2), p=7, rot=(0, 0, yaw), cuts=2)
    return z + rise * n


def column(g_shaft, g_cap, x, y, z0, h, r, flutes=False):
    """A Doric column: a tapered shaft (entasis), an echinus and a square abacus."""
    prof = [(0, 0), (r * 1.02, 0), (r * 1.04, h * 0.3), (r * 0.94, h * 0.75), (r * 0.82, h * 0.93), (0.01, h * 0.93)]
    g_shaft.lathe(prof, (x, y, z0), (x, y, z0 + h), segs=12)
    g_cap.lathe([(0, 0), (r * 0.82, 0), (r * 1.25, h * 0.045), (r * 1.25, h * 0.06), (0, h * 0.06)],
                (x, y, z0 + h * 0.93), (x, y, z0 + h * 0.99), segs=12)
    box(g_cap, (x, y, z0 + h * 1.005), (r * 1.4, r * 1.4, h * 0.03), p=6, cuts=1)


def temple(P, x, y, z, w, d, h, cols, yaw=0.0, stone=0xE2DACB, roof=0xA9836B, trim=0xCBBFA8, dark=0x6A5566,
           steps_n=3, outline=0.5, pediment=True, cella=True):
    """A Doric temple on a stepped stylobate: a front row of columns (and the first side columns when
    turned), a frieze with triglyph marks, a pediment and a tiled roof. Returns the top z of the roof."""
    gs = P.g(stone, outline=outline)
    gc = P.g(trim, outline=outline)
    gd = P.g(dark, outline=0.0, highlight=False)
    gr = P.g(roof, outline=outline)
    rise, run = h * 0.035, h * 0.05
    top = steps(gc, x, y, z, w + run * 4, d + run * 4, steps_n, rise, run, yaw)
    ch = h * 0.62
    r = min(w / (cols * 2.0 + 1) * 0.55, h * 0.06)
    # the cella wall, dark between the columns (the shaded interior reads as depth)
    if cella:
        box(gd, (x, y + d * 0.1, top + ch * 0.5), (w / 2 - r * 3.2, d / 2 - r * 2, ch * 0.5), p=14, rot=(0, 0, yaw), cuts=2)   # (job 6: square-ended)
    span = w - r * 2.6
    for i in range(cols):
        cx = x - span / 2 + span * i / max(1, cols - 1)
        px, py = rot_xy(cx, y - d / 2 + r * 1.3, x, y, yaw)
        column(gs, gc, px, py, top, ch, r)
    # side colonnade: two columns down the turned side
    if abs(yaw) > 4:
        sx = x + (span / 2 if yaw < 0 else -span / 2)
        for j in (1, 2, 3):
            px, py = rot_xy(sx, y - d / 2 + r * 1.3 + j * (d - r * 2.6) / 3, x, y, yaw)
            column(gs, gc, px, py, top, ch, r)
    et = top + ch
    eh = h * 0.13
    box(gc, (x, y, et + eh * 0.5), (w / 2 + r * 0.3, d / 2 + r * 0.3, eh * 0.5), p=6, rot=(0, 0, yaw), cuts=2)
    # triglyph marks on the frieze (dark slots on the camera face)
    n = cols * 2 - 1
    for i in range(n):
        tx = x - (w / 2) + w * (i + 0.5) / n
        px, py = rot_xy(tx, y - d / 2 - r * 0.32, x, y, yaw)
        box(gd, (px, py, et + eh * 0.62), (r * 0.28, 0.5, eh * 0.24), p=4, rot=(0, 0, yaw), cuts=1)
    rt = et + eh
    ph = h * 0.2
    if pediment:
        # the pediment: a triangular gable, and two roof slopes behind it
        pts = [(x - w / 2 - r * 0.6, rt), (x + w / 2 + r * 0.6, rt), (x, rt + ph)]
        g = P.g(stone, outline=outline)
        g.slab([(px_, pz_) for px_, pz_ in pts], y - d / 2 + 1.5, 3.0, rot=(0, 0, yaw), origin=(x, y, rt))
        inner = [(x - w / 2 + r * 1.2, rt + ph * 0.12), (x + w / 2 - r * 1.2, rt + ph * 0.12), (x, rt + ph * 0.8)]
        gd.slab(inner, y - d / 2 - 0.4, 1.0, rot=(0, 0, yaw), origin=(x, y, rt))
        # the roof (job 6): one gable prism in the temple's own frame, its ridge on the centre line, the pediment's pitch,
        # equal eaves, from behind the pediment to past the back; turned with the temple (two tilted boards that
        # crossed at the ridge, placed without the yaw, made every temple roof crooked)
        rd = d + r - 1.6
        rx_, ry_ = rot_xy(x, y - d / 2 + 1.6 + rd / 2, x, y, yaw)
        gable_roof(gr, rx_, ry_, rt - 0.1, w + r * 1.2, rd, ph, oh=r * 0.5, yaw=yaw, along_x=False)
    return rt + ph


def tholos(P, x, y, z, rad, h, cols=8, stone=0xE2DACB, roof=0xA9836B, trim=0xCBBFA8, dark=0x6A5566, outline=0.5):
    """A round temple: a circular stepped base, a ring of columns round a dark drum, a conical roof."""
    gs, gc, gd, gr = P.g(stone, outline=outline), P.g(trim, outline=outline), P.g(dark, outline=0.0, highlight=False), \
        P.g(roof, outline=outline)
    for i in range(3):
        cyl(gc, (x, y, z + i * h * 0.035), (x, y, z + (i + 1) * h * 0.035), rad * (1.16 - i * 0.05), bevel=0.4, segs=24)
    top = z + h * 0.105
    ch = h * 0.58
    cyl(gd, (x, y, top), (x, y, top + ch), rad * 0.72, bevel=0.3, segs=20)
    r = rad * 0.12
    for k in range(cols):
        a = math.pi * 2 * k / cols + math.pi / cols
        px, py = x + math.cos(a) * rad * 0.95, y + math.sin(a) * rad * 0.95
        if py > y + rad * 0.5:
            continue   # hidden behind the drum
        column(gs, gc, px, py, top, ch, r)
    cyl(gc, (x, y, top + ch), (x, y, top + ch + h * 0.1), rad * 1.06, bevel=0.6, segs=24)
    gr.lathe([(0, 0), (rad * 1.14, 0), (rad * 0.7, h * 0.14), (rad * 0.2, h * 0.24), (0, h * 0.26)],
             (x, y, top + ch + h * 0.1), (x, y, top + ch + h * 0.36), segs=24)
    return top + ch + h * 0.36


def cube_house(P, x, y, z, w, h, d, yaw=0.0, wall=0xE8E2D4, roof=None, dark=0x6A5566, door=True, windows=1,
               outline=0.5, seed=0):
    """A whitewashed cube house: flat roof with a parapet lip, or a low tiled roof; a door and windows
    as dark slots on the camera face."""
    rnd = random.Random(seed)
    gw = P.g(wall, outline=outline)
    gd = P.g(dark, outline=0.0, highlight=False)
    box(gw, (x, y, z + h / 2), (w / 2, d / 2, h / 2), p=8, rot=(0, 0, yaw), cuts=2)
    if roof is None:
        box(gw, (x, y, z + h + 0.8), (w / 2 + 0.6, d / 2 + 0.6, 1.0), p=6, rot=(0, 0, yaw), cuts=1)
    else:
        gr = P.g(roof, outline=outline)
        hip_roof(gr, x, y, z + h - 0.3, w, d, min(h * 0.42, min(w, d) * 0.5), oh=1.0, yaw=yaw)   # job 6: on its walls
    fy = y - d / 2 - 0.3
    # (job 6) the door to one side, the windows off its line (a door under two windows read as a face): one window beside
    # the door, one upper window over the far side; square openings with a pale frame and sill
    side = rnd.choice((-1, 1))
    dx = x + side * w * rnd.uniform(0.2, 0.3)
    if door:
        px, py = rot_xy(dx, fy, x, y, yaw)
        box(gd, (px, py, z + min(h * 0.26, 5.5)), (min(w * 0.09, 2.6), 0.6, min(h * 0.26, 5.5)), p=6, rot=(0, 0, yaw), cuts=1)
    gfr = P.g(_shade(wall, 0.9), outline=0.0)
    spots = [(x - side * w * 0.22, z + h * 0.42), (x - side * w * rnd.uniform(0.05, 0.25), z + h * 0.74)][:max(0, windows)]
    if h < 13:
        spots = spots[:1]
    out = (x, fy, z + h * 0.68)
    for wx, wz in spots:
        px, py = rot_xy(wx, fy, x, y, yaw)
        ww, wh = min(w * 0.08, 2.2), min(h * 0.1, 2.4)
        box(gfr, (px, py + 0.2, wz), (ww + 0.7, 0.5, wh + 0.7), p=6, rot=(0, 0, yaw), cuts=1)
        px2, py2 = rot_xy(wx, fy - 0.3, x, y, yaw)
        box(gd, (px2, py2, wz), (ww, 0.5, wh), p=6, rot=(0, 0, yaw), cuts=1)
        out = (px2, py2, wz)
    return out


def _coursed(g, x0, x1, y, zf, h, rnd, block, seed):
    """Two courses of flat stones of their own lengths with staggered joints and a cope of upright stones on top, each
    stone's foot from `zf(x)` (job 6: in place of one course of round beads)."""
    for c, (z0, ch, off) in enumerate(((0.0, 0.42, 0.0), (0.42, 0.36, 0.5))):
        x = x0 - block * off * rnd.uniform(0.6, 1.0)
        while x < x1:
            bw = block * rnd.uniform(0.55, 1.5)
            a, b = max(x, x0), min(x + bw, x1)
            if b - a > 1.0:
                zz = zf((a + b) / 2)
                if zz is not None:
                    box(g, ((a + b) / 2, y, zz + h * (z0 + ch / 2)), ((b - a) / 2 + 0.3, h * (0.42 - c * 0.04), h * ch / 2 + 0.3), p=4.5,
                        rot=(0, rnd.uniform(-3, 3), 0), cuts=1)
            x += bw
    x = x0
    while x < x1:                       # the cope: thin stones on edge, tilted a little
        cw = rnd.uniform(1.8, 3.2)
        zz = zf(min(x + cw / 2, x1))
        if zz is not None:
            box(g, (min(x + cw / 2, x1), y, zz + h * 0.88), (cw / 2, h * 0.3, h * 0.12 + 0.3), p=4.0, rot=(0, rnd.uniform(-9, 9), 0), cuts=1)
        x += cw + rnd.uniform(0.1, 0.6)


def dry_wall(g, x0, x1, y, z, h, seed=0, block=9.0):
    """A dry-stone wall: two courses of flat stones of their own lengths, joints staggered, a cope of upright stones."""
    _coursed(g, x0, x1, y, lambda _x: z, h, random.Random(seed), block, seed)
    return g


def stairs(g, x, y, z0, z1, w, run, yaw=0.0):
    """A straight stair from z0 up to z1 (toward +y): thin slabs."""
    n = max(2, int((z1 - z0) / 2.6))
    for i in range(n):
        t = i / n
        sx, sy = rot_xy(x, y + t * run, x, y, yaw)
        box(g, (sx, sy, z0 + (z1 - z0) * t + 1.0), (w / 2, run / n * 0.6 + 0.6, 1.2), p=6, rot=(0, 0, yaw), cuts=1)


def hill(g, x, y, z, rx, ry, h, seed=0, jag=0.06, p=2.4):
    """A rounded hill (a lumpy half-blob below z, so its foot is hidden)."""
    rock(g, (x, y, z), (rx, ry, h), seed=seed, jag=jag, p=p, cuts=4)
    return g


# -- round 2 kit: winter, coast, tropics, desert, city, space --------------------------------------
class StaticRig:
    """Lets a prop builder (`fauna.*`) draw into a strip's `Parts` as static geometry: every part is moved
    by `offset` (scaled by `s` about the builder's origin, mirrored with `flip`) and merged into the
    part group of its colour. Joints are ignored (the rest pose is drawn)."""

    def __init__(self, pt, offset, s=1.0, flip=False):
        self.pt = pt
        self.offset = offset
        self.s = s
        self.flip = flip

    def joint(self, name, parent, pos, **k):
        return name

    def part(self, joint, geo, fill=None, team=False, glow=None, outline=0.5, finish="matte", highlight=True, **k):
        if glow:
            g = self.pt.g(int(glow.lstrip("#"), 16), glow=True)
        else:
            c = int(fill.lstrip("#"), 16) if isinstance(fill, str) else fill
            g = self.pt.g(c, finish=finish, outline=outline, highlight=highlight)
        geo.bm.verts.ensure_lookup_table()
        ox, oy, oz = self.offset
        for v in geo.bm.verts:
            x, y, z = v.co
            v.co = ((-x if self.flip else x) * self.s + ox, y * self.s + oy, z * self.s + oz)
        if self.flip:
            import bmesh
            bmesh.ops.reverse_faces(geo.bm, faces=geo.bm.faces[:])
        _merge(g, geo)


def scaled(pt, s, origin, build):
    """Builds `build(tmp)` into a temporary Parts and adds every group to `pt` scaled by `s` about `origin` (job 5: a kit
    piece at another size, such as Castle Hills' castle, without threading a scale through the kit). Returns what
    `build` returns, unscaled (the caller scales any points it needs with `scale_pt`)."""
    from mathutils import Matrix, Vector
    tmp = Parts()
    out = build(tmp)
    o = Vector(origin)
    m = Matrix.Translation(o) @ Matrix.Scale(s, 4) @ Matrix.Translation(-o)
    for key in tmp.order:
        geo = tmp.groups[key]
        if geo.bm.verts:
            color, finish, outline, glow, highlight = key
            pt.g(color, finish, outline, glow, highlight)._add_bm(geo.bm, m)
        geo.bm.free()
    return out


def scaled_xyz(pt, s3, origin, build):
    """`scaled` with a scale per axis (sx, sy, sz): (job 6) a fort's plan stretched in depth so its star reads from the
    game's low camera (the orthographic camera foreshortens a plan to a seventh of its depth), its walls' heights kept."""
    from mathutils import Matrix, Vector
    tmp = Parts()
    out = build(tmp)
    o = Vector(origin)
    S = Matrix.Diagonal((s3[0], s3[1], s3[2], 1.0))
    m = Matrix.Translation(o) @ S @ Matrix.Translation(-o)
    for key in tmp.order:
        geo = tmp.groups[key]
        if geo.bm.verts:
            color, finish, outline, glow, highlight = key
            pt.g(color, finish, outline, glow, highlight)._add_bm(geo.bm, m)
        geo.bm.free()
    return out


def scale_pt(p, s, origin):
    return tuple(o + (v - o) * s for v, o in zip(p, origin))


def _merge(g, tmp):
    """Appends the geometry of the Geo `tmp` to `g` (and frees it)."""
    from mathutils import Matrix
    g._add_bm(tmp.bm, Matrix.Identity(4))
    return g


def snow_cap(g_snow, center, radii, seed=0, jag=0.16, p=2.3, cut=None, grow=1.035, cuts=4):
    """Snow lying on a `rock(center, radii, seed, jag, p)`: the same lumpy shape a touch bigger, cut off
    below `cut` (world z; default the upper 40%), so the cap follows the rock and ends in a wavy edge."""
    from ageborn_art.geometry import Geo
    tmp = Geo()
    rock(tmp, center, (radii[0] * grow, radii[1] * grow, radii[2] * grow), seed=seed, jag=jag, p=p, cuts=cuts)
    z = cut if cut is not None else center[2] + radii[2] * 0.2
    tmp.clip((center[0], center[1], z), (0, 0, -1))
    return _merge(g_snow, tmp)


def annulus(g, center, r0, r1, thick, rot=(0.0, 0.0, 0.0), segs=96):
    """A flat ring (a planet's ring, a habitat wheel's rim) as an open annulus: top, bottom, inner and
    outer faces, no caps across its hole (a lathe would close it into a disc). Built round +z, then
    turned by `rot` (degrees, XYZ) about its centre."""
    from mathutils import Euler, Matrix, Vector
    verts, faces = [], []
    for k in range(segs):
        a = 2 * math.pi * k / segs
        c, s_ = math.cos(a), math.sin(a)
        verts += [(r0 * c, r0 * s_, -thick / 2), (r1 * c, r1 * s_, -thick / 2), (r1 * c, r1 * s_, thick / 2), (r0 * c, r0 * s_, thick / 2)]
    for k in range(segs):
        a, b = 4 * k, 4 * ((k + 1) % segs)
        faces += [[a + 3, a + 2, b + 2, b + 3], [a, b, b + 1, a + 1], [a + 1, b + 1, b + 2, a + 2], [a, a + 3, b + 3, b]]
    m = Matrix.Translation(Vector(center)) @ Euler(tuple(math.radians(v) for v in rot), "XYZ").to_matrix().to_4x4()
    g._add(verts, faces, m, smooth=True)
    return g


def tube_ring(g, center, R, r, rot=(0.0, 0.0, 0.0), segs=36):
    """A torus as a ring of short capsules (a habitat wheel), turned by `rot` (degrees, XYZ)."""
    from mathutils import Euler, Vector
    e = Euler(tuple(math.radians(v) for v in rot), "XYZ").to_matrix()
    pts = [Vector(center) + e @ Vector((R * math.cos(2 * math.pi * k / segs), R * math.sin(2 * math.pi * k / segs), 0)) for k in range(segs)]
    for k in range(segs):
        g.capsule(tuple(pts[k]), tuple(pts[(k + 1) % segs]), r, segs=10, rings=3)
    return g


def loft_point(rows, t, u):
    """A point on a lofted surface (see `loft`): t along the rows (0 = nearest), u across (-1..1)."""
    i = max(0, min(len(rows) - 2, int(math.floor(t))))
    f = max(0.0, min(1.0, t - i))
    a, b = rows[i], rows[i + 1]
    cx, y, z, hw, bu = (a[k] + (b[k] - a[k]) * f for k in range(5))
    return (cx + u * hw, y, z + bu * (1 - u * u))


def loft(g, rows, nu=14, thick=12.0):
    """A lofted solid (a glacier's ice, a snowfield): rows from near to far, each (cx, y, z, half width,
    bulge); the top bulges across each row by (1 - u^2), the solid is `thick` lu deep. Normals are made
    to point outward."""
    import bmesh
    from mathutils import Matrix
    verts, faces = [], []
    W = nu + 1
    n = len(rows)
    for top in (True, False):
        for (cx, y, z, hw, bu) in rows:
            for j in range(W):
                u = -1 + 2 * j / nu
                verts.append((cx + u * hw, y, z + bu * (1 - u * u) if top else z - thick))
    B = n * W
    for i in range(n - 1):
        for j in range(nu):
            a = i * W + j
            faces.append([a, a + 1, a + W + 1, a + W])
            faces.append([B + a + W, B + a + W + 1, B + a + 1, B + a])
    for i in range(n - 1):
        for j in (0, nu):
            a = i * W + j
            faces.append([a, a + W, B + a + W, B + a])
    for i in (0, n - 1):
        for j in range(nu):
            a = i * W + j
            faces.append([a, a + 1, B + a + 1, B + a])
    g.bm.faces.ensure_lookup_table()
    f0 = len(g.bm.faces)
    g._add(verts, faces, Matrix.Identity(4), smooth=True)
    g.bm.faces.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(g.bm, faces=list(g.bm.faces[f0:]))
    return g
def peak(g_rock, g_snow, x, y, z, rx, h, seed=0, snow=0.55, jag=0.16, segs=12, squash=0.55, lean=0.0):
    """A sharp mountain peak (a lathed cone with a shoulder, lumpy) with a snow cap over its upper part:
    the cap is the same cone a little wider above the snowline, jittered by the same noise, so it
    follows the rock's lumps and ends in a wavy snowline. `snow` is the snowline as a share of the
    height (1 = no snow)."""
    rnd = random.Random(seed)
    prof = [(0, 0), (rx, 0), (rx * 0.6, h * 0.42), (rx * rnd.uniform(0.18, 0.28), h * 0.88), (rx * 0.05, h), (0, h * 1.01)]
    top = (x + lean * h, y, z + h)
    yaw = rnd.uniform(0, 30)
    for g, grow, z0 in ((g_rock, 1.0, 0.0), (g_snow, 1.045, snow)):
        if g is None or z0 >= 1.0:
            continue
        g.bm.verts.ensure_lookup_table()
        n0 = len(g.bm.verts)
        if z0 > 0:
            # the cap: the cone above the snowline, a touch wider
            p2 = []
            for (r, hz), (r2, hz2) in zip(prof, prof[1:]):
                if hz2 < h * z0:
                    continue
                if hz < h * z0 <= hz2:
                    t = (h * z0 - hz) / max(1e-6, hz2 - hz)
                    p2.append((0, h * z0 - 0.5))
                    p2.append(((r + (r2 - r) * t) * grow, h * z0))
                p2.append((r2 * grow, hz2))
            pr = p2
        else:
            pr = prof
        g.lathe(pr, (x, y, z), top if lean else None, segs=segs, rot=(0, 0, 0) if lean else (0, 0, yaw), squash=(1.0, squash))
        _jitter(g, n0, (x, y, z + h * 0.4), jag * 0.6, seed, 2.2 / max(1.0, rx * 0.5))
    return g


def spruce(g_green, g_snow, gt, x, y, h, r, seed=0, z=0.0, tiers=4, snow=True):
    """A snow-laden spruce: drooping tiers of dark needles, each with a white cap over its upper part
    (the cap is the tier's cone, a little wider and starting a third of the way up), on a short trunk."""
    rnd = random.Random(seed)
    gt.capsule((x, y + 1, z), (x, y + 1, z + h * 0.18), r * 0.12)
    for k in range(tiers):
        t = k / max(1, tiers - 1)
        rr = r * (1.0 - 0.62 * t) * rnd.uniform(0.92, 1.06)
        z0 = z + h * (0.12 + 0.2 * k * (4.0 / tiers))
        th = h * (0.36 - 0.03 * k)
        if k == tiers - 1:
            th = (z + h) - z0
        g_green.lathe([(0, 0), (rr, -th * 0.06), (rr * 0.5, th * 0.4), (rr * 0.07, th * 0.95), (0, th)], (x, y, z0), (x, y, z0 + th), segs=9,
                      rot=(0, 0, rnd.uniform(0, 40)))
        if not snow:
            continue
        if k == tiers - 1:
            # the top: a white tip
            g_snow.lathe([(0, th * 0.55), (rr * 0.36, th * 0.55), (rr * 0.1, th * 0.92), (0, th * 1.04)], (x, y - 0.3, z0), (x, y - 0.3, z0 + th),
                         segs=9)
            continue
        # snow lying on the tier: a few soft lumps on its upper slope, more on the side facing the sky
        for j in range(3):
            a = math.radians(rnd.uniform(-170, -10))
            u = rnd.uniform(0.28, 0.5)
            rad = rr * (1.0 - u * 0.98) + rr * 0.04
            g_snow.blob((x + math.cos(a) * rad, y + math.sin(a) * rad * 0.9, z0 + th * u + th * 0.04),
                        (rr * rnd.uniform(0.3, 0.42), rr * 0.26, th * 0.1), p=2.0, rot=(0, math.degrees(math.atan2(-math.cos(a) * th, rr)) * 0.5, 0))
    return g_green


def hide_tent(P, x, y, z, r, h, hide=0xA88A6A, pole=0x6E5A48, dark=0x3A302A, seed=0, yaw=0.0):
    """A hide tent: a cone of stitched hides, a dark door flap, its top bound with a thong round the pole ends under a
    smoke hole, and stones weighting its foot. (item 55 audit 2, art-9: the poles crossing above the tip were the
    Plains tipi's, not an Ice Age camp's)"""
    rnd = random.Random(seed)
    gh = P.g(hide, outline=0.5)
    gp = P.g(pole, outline=0.3)
    gd = P.g(dark, outline=0.0, highlight=False)
    gs = P.g(0x8C8476, outline=0.3)
    gh.lathe([(0, 0), (r, 0), (r * 0.55, h * 0.45), (r * 0.14, h * 0.88), (r * 0.1, h * 0.93), (0, h * 0.94)], (x, y, z), (x, y, z + h * 0.94),
             segs=10, rot=(0, 0, yaw))
    # the binding at the top: a thong wound round the gathered pole ends, their cut stubs just showing, the smoke hole
    gp.lathe([(r * 0.15, 0), (r * 0.16, h * 0.02), (r * 0.13, h * 0.05), (r * 0.12, h * 0.06)], (x, y, z + h * 0.84), (x, y, z + h * 0.9),
             segs=10)
    for k in range(3):
        a = math.radians(yaw + 30 + k * 120 + rnd.uniform(-12, 12))
        gp.capsule((x + math.cos(a) * r * 0.05, y + math.sin(a) * r * 0.05, z + h * 0.9), (x + math.cos(a) * r * 0.07, y + math.sin(a) * r * 0.07,
                   z + h * 0.98), 0.6, 0.5)
    gd.blob((x, y - r * 0.05, z + h * 0.935), (r * 0.07, r * 0.05, h * 0.012), p=2.0, cuts=1)
    # the door: a dark triangle on the camera side
    gd.slab([(x - r * 0.2, z + 0.4), (x + r * 0.24, z + 0.4), (x + 0.6, z + h * 0.42)], y - r * 0.8, 1.2)
    # stones holding the hides down round the foot (the door's gap left clear)
    for k in range(9):
        a = math.radians(200 + k * 17 + rnd.uniform(-5, 5))
        if abs(math.degrees(a) - 270) < 12:
            continue
        sr = r * rnd.uniform(0.07, 0.11)
        gs.blob((x + math.cos(a) * r * 1.02, y + math.sin(a) * r * 1.02, z + sr * 0.45), (sr, sr * 0.85, sr * 0.6), p=2.0, cuts=1)
    return (x, y - r * 0.8, z + h * 0.2)


def drying_rack(P, x, y, z, w, h, wood=0x6E5A48, hide=0xB09070, hide2=0x8C7058):
    """Two A-frame posts with a crossbar and hides hanging from it."""
    gw = P.g(wood, outline=0.4)
    for sx in (-w / 2, w / 2):
        gw.capsule((x + sx - 3, y, z), (x + sx, y, z + h), 0.9)
        gw.capsule((x + sx + 3, y, z), (x + sx, y, z + h), 0.9)
    gw.capsule((x - w / 2 - 2, y, z + h - 1), (x + w / 2 + 2, y, z + h - 1), 0.8)
    for k, c in enumerate((hide, hide2, hide)):
        hx = x - w / 2 + w * (k + 0.5) / 3
        P.g(c, outline=0.4).blob((hx, y - 0.8, z + h - 1 - h * 0.24), (w / 7.2, 1.0, h * 0.24), p=3.0, taper=(0.75, 1.0))


def icicles(g, x0, x1, y, z_top, length, seed=0, n=None):
    """A row of hanging icicles under a ledge: tapered spikes of uneven length."""
    rnd = random.Random(seed)
    n = n or max(2, int((x1 - x0) / 3.2))
    for i in range(n):
        x = x0 + (x1 - x0) * (i + rnd.uniform(0.2, 0.8)) / n
        L = length * rnd.uniform(0.35, 1.0)
        g.lathe([(0.01, 0), (1.2 + L * 0.08, 0), (0.01, -L)], (x, y, z_top), None, segs=6)
    return g


def frond(g, top, a, L, w, segs=4, leaflets=None, rib=None, droop=1.0):
    """A palm frond from `top` (job 6, the review: a chain of lobes read as beads): a pinnate leaf, a midrib arching
    out at angle `a` (about z) and drooping, with narrow leaflets in pairs along it, swept forward and hanging a little,
    longest a third of the way out and short at the tip; the comb of leaflets is the palm's silhouette. `w` is the
    leaflets' length at their longest; `rib` a group for the midrib (else `g`); `leaflets` per side (by size)."""
    dx, dy = math.cos(a), math.sin(a) * 0.6
    n = leaflets or max(6, min(16, int(L / max(2.0, w * 0.55))))
    pts = []
    for j in range(segs * 3 + 1):
        t = j / (segs * 3)
        dz = (-(t ** 1.8) * L * 0.55 + t * L * 0.18) * droop
        pts.append((top[0] + dx * L * t, top[1] + dy * L * t, top[2] + dz))
    gr = rib if rib is not None else g
    for p0, p1 in zip(pts, pts[1:]):
        gr.capsule(p0, p1, max(0.35, w * 0.06), max(0.3, w * 0.05))
    sx, sy = -dy, dx
    ln = math.hypot(sx, sy) or 1.0
    sx, sy = sx / ln, sy / ln
    for i in range(n):
        t = 0.1 + 0.88 * i / max(1, n - 1)
        k = min(len(pts) - 2, int(t * (len(pts) - 1)))
        p0, p1 = pts[k], pts[k + 1]
        tx, ty, tz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        tl = math.sqrt(tx * tx + ty * ty + tz * tz) or 1.0
        tx, ty, tz = tx / tl, ty / tl, tz / tl
        ll = w * (0.35 + 1.0 * math.sin(math.pi * min(1.0, t * 1.15)) ** 0.7)
        for side in (-1, 1):
            vx, vy, vz = 0.45 * tx + 0.85 * side * sx, 0.45 * ty + 0.85 * side * sy, 0.45 * tz - 0.4
            vl = math.sqrt(vx * vx + vy * vy + vz * vz)
            e = (p0[0] + vx / vl * ll, p0[1] + vy / vl * ll, p0[2] + vz / vl * ll)
            g.capsule(p0, e, max(0.4, w * 0.1), max(0.25, w * 0.04))
    return g


def palm_heart(g, top, s):
    """The crown's heart (job 6): a low tuft at the trunk's top in the frond colour, so the fronds grow from one crown
    and none starts in the air."""
    x, y, z = top
    g.blob((x, y, z + s * 0.2), (s * 1.3, s * 1.05, s * 0.75), p=2.0, cuts=3)
    return g


def palm(gf, gf2, gt, x, y, h, lean=0.25, seed=0, z=0.0, fronds=7, r=1.0, gt2=None, gdead=None, gnut=None):
    """A coconut palm (job 6, the review: an even rod under beads): a trunk with a swollen foot that tapers as it
    rises, leaning from its foot and growing back toward upright, ringed with leaf scars (`gt2`, darker); a crown of
    pinnate fronds; under it a few dead fronds hanging against the trunk (`gdead`) and a cluster of coconuts (`gnut`)."""
    rnd = random.Random(seed)
    pts = []
    for k in range(9):
        t = k / 8
        pts.append((x + lean * h * 0.62 * t * (2.0 - t), y, z + h * t))

    def rad(t):
        return r * (2.0 * (1.0 + 0.9 * max(0.0, 1.0 - t / 0.12) ** 2) * (1.0 - 0.28 * t))
    for k, ((ax, ay, az), (bx, by, bz)) in enumerate(zip(pts, pts[1:])):
        gt.capsule((ax, ay, az), (bx, by, bz), rad(k / 8), rad((k + 1) / 8))
    if gt2 is not None:                                  # the leaf scars' rings, closer toward the top
        t = 0.06
        while t < 0.96:
            k = min(7, int(t * 8))
            f = t * 8 - k
            cx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f
            cz = pts[k][2] + (pts[k + 1][2] - pts[k][2]) * f
            rr = rad(t) * 1.06
            gt2.blob((cx, y - 0.2, cz), (rr, rr, max(0.3, 0.22 * r)), p=2.0, cuts=1)
            t += 0.055 - 0.02 * t
    top = pts[-1]
    if gdead is not None and fronds:                     # dead fronds hanging against the trunk under the crown
        for k in range(3):
            a = math.pi * (1.2 + 0.6 * k) + rnd.uniform(-0.3, 0.3)
            L = h * rnd.uniform(0.3, 0.38) * r
            frond(gdead, (top[0], top[1] + 0.6, top[2] - 1.5 * r), a, L, L * 0.12, droop=2.6, leaflets=8)
    for k in range(fronds):
        a = 2 * math.pi * k / fronds + rnd.uniform(-0.2, 0.2)
        L = h * rnd.uniform(0.42, 0.55) * r
        frond(gf if k % 2 else gf2, top, a, L, L * 0.16)
    if fronds:
        palm_heart(gf2, top, h * 0.04 * r)
    gc = gnut if gnut is not None else gt
    for k in range(5):
        a = k * 1.3 + rnd.uniform(-0.2, 0.2)
        gc.sphere((top[0] + math.cos(a) * 2.4 * r, top[1] - 1.2 + math.sin(a) * 1.2, top[2] - 2.4 * r - (k % 2) * 1.6 * r), 1.7 * r, cuts=2)
    return top


# -- round 3 kit: volcano, birch, waterfall, standing stones, camp details ----------------------------
def _wavy(g, n0, z0, amp, seed, cx, cy, tol=0.6, freq=3.0):
    """Moves the vertices added since n0 that lie at height z0 (a lathe's ring) up and down by a smooth
    seeded noise round the axis (cx, cy): a ragged edge instead of a ruled line."""
    rnd = random.Random(seed)
    waves = [(rnd.uniform(0.6, 1.4) * freq * (k + 1), rnd.uniform(0, 6.28)) for k in range(3)]
    g.bm.verts.ensure_lookup_table()
    for v in g.bm.verts[n0:]:
        if abs(v.co.z - z0) > tol:
            continue
        a = math.atan2(v.co.y - cy, v.co.x - cx)
        v.co.z += amp * sum(math.sin(a * f + ph) / (k + 1) for k, (f, ph) in enumerate(waves)) / 1.83


def volcano(P, x, y, z, R, H, seed=0, crater=0.12, squash=0.62, body=0x8C7B68, ash=0x9A928C, rib=0x5E5248, snow=0xEEF0EE,
            foot=None, forest=None, glow=0xF0A060, glow_hi=0xFFD8A0, outline=0.0, ribs=3, streaks=4, notch=0.38, trees=64):
    """A stratovolcano: concave flanks (radius falling off as (1 - t)^1.8, so the top is steep and the foot
    broad), a green foot (`foot` colour) whose treeline climbs the gullies in ragged tongues, the body in
    stone brown, an ash cap with a ragged lower edge round a small crater whose near lip dips (a notch) so
    the glow of the lava lake on the far inner wall shows above it, a few broad lava tongues down the
    front, short snow patches in the high gullies, and small conifers along the treeline. `forest` =
    (green, green_dk, trunk) colours or None. Returns the crater centre at the rim's height."""
    rnd = random.Random(seed)
    cr = R * crater

    def rad(t):
        return cr * 1.05 + (R - cr * 1.05) * (1.0 - t) ** 1.8

    def surf(t, a, lift=0.0):
        r = rad(t) + lift
        return (x + r * math.cos(a), y + r * math.sin(a) * squash, z + H * t)

    front = -math.pi / 2
    # the summit: a ragged lip round a shallow floor (the lava lake sits on it; from the game's low camera
    # only its far half shows, as a glowing crescent above the near lip)
    rim = [(cr * 0.98, H * 0.999), (cr * 0.9, H * 0.986), (0.01, H * 0.986)]
    # radial erosion ridges: the radius swells and dips round the cone (strongest mid-slope), so the toon
    # light draws lit spurs and shaded gullies down the flanks
    ph = [rnd.uniform(0, 6.28) for _ in range(3)]

    def kfac(a, t, amp=0.1):
        w = math.sin(math.pi * min(1.0, max(0.0, t) / 0.96)) ** 0.7
        rr = (0.55 * math.sin(9 * a + ph[0]) + 0.3 * math.sin(17 * a + ph[1]) + 0.4 * math.sin(4 * a + ph[2])) / 1.25
        return 1.0 + amp * rr * w

    def ridged(geo, n_from):
        geo.bm.verts.ensure_lookup_table()
        for v in geo.bm.verts[n_from:]:
            dx, dy = v.co.x - x, (v.co.y - y) / squash
            if dx * dx + dy * dy < 1.0:
                continue
            a = math.atan2(dy, dx)
            k = kfac(a, (v.co.z - z) / H)
            v.co.x = x + dx * k
            v.co.y = y + dy * k * squash

    def wave(a, sd, f):
        r2 = random.Random(sd)
        ws = [(r2.uniform(0.6, 1.4) * f * (j + 1), r2.uniform(0, 6.28)) for j in range(3)]
        return sum(math.sin(a * fr + p_) / (j + 1) for j, (fr, p_) in enumerate(ws)) / 1.83

    def skin(geo, t_lo, t_hi, off, segs=96, rings=10):
        """A shell lying on the ridged cone `off` lu out, between per-angle heights t_lo(a) and t_hi(a)
        (fractions of H): a cap or a foot with a ragged edge that never sticks out of the silhouette."""
        verts, faces = [], []
        for i in range(rings + 1):
            for j in range(segs):
                a = 2 * math.pi * j / segs
                lo, hi = t_lo(a), t_hi(a)
                t = lo + (hi - lo) * i / rings
                r = (rad(t) + off) * kfac(a, t)
                verts.append((x + r * math.cos(a), y + r * math.sin(a) * squash, z + H * t))
        for i in range(rings):
            for j in range(segs):
                j2 = (j + 1) % segs
                faces.append([i * segs + j, i * segs + j2, (i + 1) * segs + j2, (i + 1) * segs + j])
        from mathutils import Matrix
        geo._add(verts, faces, Matrix.Identity(4), smooth=True)

    front = -math.pi / 2
    # the summit: a ragged lip round a shallow floor (the lava lake sits on it; from the game's low camera
    # only its far half shows, as a glowing crescent above the near lip)
    rim = [(cr * 0.98, H * 0.999), (cr * 0.9, H * 0.986), (0.01, H * 0.986)]
    # the body: the whole cone in stone brown
    g = P.g(body, outline=outline)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    g.lathe([(rad(k / 24), H * k / 24 * 0.995) for k in range(25)] + rim, (x, y, z), None, segs=96, squash=(1.0, squash))
    ridged(g, n0)
    # the near lip dips: the notch
    g.bm.verts.ensure_lookup_table()
    for v in g.bm.verts[n0:]:
        if v.co.z > z + H * 0.9:
            a = math.atan2((v.co.y - y) / squash, v.co.x - x)
            da = abs(((a - front + math.pi) % (2 * math.pi)) - math.pi)
            v.co.z -= H * 0.035 * math.exp(-(da / notch) ** 2)
    _wavy(g, n0, z + H * 0.999, H * 0.03, seed + 11, x, y, tol=H * 0.02, freq=2.5)
    # the ash cap and the green foot: shells on the cone with ragged edges (ash tongues down the gullies,
    # the treeline climbing them)
    def notch_t(a):
        da = abs(((a - front + math.pi) % (2 * math.pi)) - math.pi)
        return 0.955 - 0.035 * math.exp(-(da / notch) ** 2)
    skin(P.g(ash, outline=outline, highlight=False), lambda a: 0.78 + 0.07 * wave(a, seed + 3, 2.2), notch_t, 0.45)
    if foot is not None:
        skin(P.g(foot, outline=outline, highlight=False), lambda a: 0.0, lambda a: 0.5 + 0.12 * wave(a, seed + 5, 4.0), 0.6, rings=8)
    # the lava lake on the summit floor, brighter at its heart
    P.g(glow, glow=True).blob((x, y + cr * 0.06 * squash, z + H * 0.987), (cr * 0.84, cr * 0.8 * squash, 0.9), p=2.4, cuts=3)
    P.g(glow_hi, glow=True).blob((x - cr * 0.12, y + cr * 0.3 * squash, z + H * 0.989), (cr * 0.4, cr * 0.26 * squash, 0.6), p=2.2, cuts=2)
    # old lava flows: a few soft darker tongues from below the lip, tapering to rounded ends
    gr = P.g(rib, outline=outline)
    for i in range(ribs):
        a = front + (i - (ribs - 1) / 2) * (1.5 / max(1, ribs - 1)) + rnd.uniform(-0.1, 0.1)
        t_0, t_1 = rnd.uniform(0.86, 0.93), rnd.uniform(0.5, 0.66)
        n = 7
        wob = rnd.uniform(0.6, 1.4)
        pts = [surf(t_0 + (t_1 - t_0) * j / n, a + math.sin(j * wob + i * 2.1) * 0.04, lift=0.9) for j in range(n + 1)]
        w = rnd.uniform(2.6, 3.6) * (R / 230.0)
        for j, (p0, p1) in enumerate(zip(pts, pts[1:])):
            w0 = w * (0.7 + 0.5 * math.sin(math.pi * (j + 0.5) / n))
            gr.capsule(p0, p1, max(0.9, w0), max(0.8, w0 * 0.92))
    # snow lying in the high gullies: short broad patches, more on the left (shaded) shoulder
    gs = P.g(snow, outline=0.0)
    for i in range(streaks):
        a = front - 0.9 + i * (1.5 / max(1, streaks - 1)) + rnd.uniform(-0.06, 0.06)
        if abs(a - front) < 0.25:
            a += 0.3
        t_0, t_1 = rnd.uniform(0.86, 0.92), rnd.uniform(0.7, 0.78)
        pts = [surf(t_0 + (t_1 - t_0) * j / 4, a, lift=0.8) for j in range(5)]
        for j, (p0, p1) in enumerate(zip(pts, pts[1:])):
            gs.capsule(p0, p1, (3.0 - j * 0.55) * (R / 230.0), (2.6 - j * 0.55) * (R / 230.0))
    # small conifers along the treeline (camera side)
    if forest and trees:
        gt1, gt2, gtt = P.g(forest[0], outline=0.0), P.g(forest[1], outline=0.0), P.g(forest[2], outline=0.0)
        for k in range(trees):
            a = front + rnd.uniform(-1.45, 1.45)
            t = rnd.uniform(0.3, 0.56)
            px, py, pz = surf(t, a)
            h = rnd.uniform(9.0, 15.0) * (R / 230.0)
            spruce(gt1 if k % 3 else gt2, None, gtt, px, py - 2, h, h * 0.3, seed=seed * 31 + k, z=pz - 1, tiers=3, snow=False)
    return (x, y, z + H * 0.996)


def birch(gc, gc2, gt, gm, x, y, h, r, seed=0, z=0.0, lean=0.0):
    """A birch: a slender pale trunk with dark bark marks, forking near the top into thin branches, and
    an airy canopy of small drooping blobs (two greens)."""
    rnd = random.Random(seed)
    top = (x + lean * h * 0.7, y, z + h * 0.7)
    gt.capsule((x, y, z), top, r * 0.1, r * 0.065)
    for k in range(5):
        t = 0.12 + k * 0.15 + rnd.uniform(-0.03, 0.03)
        px = x + lean * h * 0.7 * t
        gm.blob((px + rnd.uniform(-0.3, 0.3) * r * 0.06, y - r * 0.09, z + h * 0.7 * t), (r * rnd.uniform(0.05, 0.08), 0.5, r * 0.022), p=2.4)
    for side in (-1, 1):
        gt.capsule((top[0], y, top[2] - h * 0.08), (top[0] + side * r * 0.42, y + rnd.uniform(-2, 2), top[2] + h * 0.14), r * 0.045, r * 0.025)
    gc.bm.verts.ensure_lookup_table()
    for k in range(7):
        a = k * 0.9 + rnd.uniform(0, 0.5)
        cx = top[0] + math.cos(a) * r * 0.5
        cz = top[2] + h * 0.08 + math.sin(a * 1.7) * r * 0.32 + (0.2 if k == 6 else 0) * h
        (gc if k % 2 else gc2).blob((cx, y + math.sin(a) * r * 0.25, cz), (r * rnd.uniform(0.3, 0.42), r * 0.3, r * rnd.uniform(0.34, 0.44)), p=2.0, cuts=3,
                                    taper=(1.0, 0.85))


def menhir(g, x, y, z, h, w, seed=0, lean=0.0, yaw=0.0):
    """A standing stone: a tall, slightly tapering slab with weathered, lumpy faces."""
    rock(g, (x, y, z + h * 0.5), (w * 0.5, w * 0.34, h * 0.52), seed=seed, jag=0.12, p=3.2, cuts=3, rot=(0, lean, yaw))
    return (x, y, z + h)


def dolmen(g, gcap, x, y, z, w, h, seed=0):
    """Two uprights and a capstone."""
    for k, dx in enumerate((-w * 0.32, w * 0.32)):
        rock(g, (x + dx, y, z + h * 0.45), (w * 0.12, w * 0.12, h * 0.48), seed=seed + k, jag=0.1, p=3.0, cuts=2)
    rock(gcap, (x, y, z + h * 0.98), (w * 0.6, w * 0.22, h * 0.14), seed=seed + 5, jag=0.12, p=2.8, cuts=3, rot=(0, -4, 6))


def waterfall(P, x, y, z_top, z_bot, w, water=0xBCCED2, water_hi=0xDCE8EA, foam=0xEEF2F2, pool=0x9AB2B8, seed=0, pool_r=None, source=None):
    """A falling sheet of water in front of a cliff notch: a gently widening sheet (gloss), lighter streaks
    down it, foam blobs where it meets its pool, and the pool itself. `source` (job 6) is where the stream that feeds
    its lip comes from (a point higher up and behind, drawn by the scene); the build's checks fail a fall without one.
    Returns the sheet's mid point (for its shimmer prop) as (x, y, z)."""
    note_fall((x, y, z_top), source)
    rnd = random.Random(seed)
    gw = P.g(water, finish="gloss", outline=0.4)
    gw.slab([(x - w * 0.42, z_top + 1.0), (x + w * 0.42, z_top + 1.0), (x + w * 0.5, z_bot), (x - w * 0.5, z_bot)], y, 3.0)
    gh = P.g(water_hi, outline=0.0, highlight=False)
    for k in range(5):
        u = (k + 0.5) / 5 - 0.5
        gh.capsule((x + u * w * 0.78, y - 1.8, z_top - 2), (x + u * w * 0.92, y - 1.8, z_bot + 3), 0.7, 0.9)
    pr = pool_r or w * 1.4
    P.g(pool, finish="gloss", outline=0.3).blob((x, y - pr * 0.3, z_bot - 1.4), (pr, pr * 0.42, 2.0), p=2.4, cuts=3)
    gf = P.g(foam, outline=0.3)
    for k in range(7):
        gf.blob((x + rnd.uniform(-0.6, 0.6) * w, y - 3 - rnd.uniform(0, 4), z_bot + rnd.uniform(0.5, 3.0)), (rnd.uniform(3, 5.5), 2.4, rnd.uniform(2.2, 3.6)), p=2.0,
                cuts=2)
    return (x, y - 1.6, (z_top + z_bot) / 2)


def firewood(g, x, y, z, n=5, L=14.0, r=1.6, seed=0):
    """A small pile of split logs."""
    rnd = random.Random(seed)
    for k in range(n):
        row = 0 if k < (n + 1) // 2 else 1
        dx = (k - (n - 1) / 2) * r * 1.9 if row == 0 else (k - (n + 1) // 2 - 0.5) * r * 1.9
        g.capsule((x + dx - L / 2, y + rnd.uniform(-1, 1), z + r + row * r * 1.7), (x + dx + L / 2, y + rnd.uniform(-1, 1), z + r + row * r * 1.7), r)


def antler_post(gw, gb, x, y, z, h):
    """A carved post crowned with a pair of antlers (a camp's marker)."""
    gw.capsule((x, y, z), (x, y, z + h), 1.6, 1.3)
    for k in range(3):
        gw.blob((x, y - 1.5, z + h * (0.3 + 0.2 * k)), (2.0, 0.6, 1.0), p=2.6)
    for side in (-1, 1):
        pts = [(x, y, z + h), (x + side * 5, y, z + h + 6), (x + side * 8, y, z + h + 13), (x + side * 7, y, z + h + 19)]
        for p0, p1 in zip(pts, pts[1:]):
            gb.capsule(p0, p1, 0.9, 0.7)
        gb.capsule((x + side * 5, y, z + h + 6), (x + side * 10, y, z + h + 8), 0.7, 0.5)
        gb.capsule((x + side * 8, y, z + h + 13), (x + side * 12, y, z + h + 15), 0.6, 0.45)


# -- round 3 kit: a hilltop castle, timber framing, a watermill ------------------------------------
def _at(cx, cy, lx, ly, yaw):
    """A local offset (lx, ly) about (cx, cy), turned by `yaw` degrees."""
    return rot_xy(cx + lx, cy + ly, cx, cy, yaw)


def merlons(g, ax, ay, bx, by, z, step=5.6, w=2.6, d=2.4, h=3.0):
    """Crenellations along a wall top from (ax, ay) to (bx, by): merlons with gaps."""
    L = math.hypot(bx - ax, by - ay)
    n = max(1, int(L / step))
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    for k in range(n + 1):
        t = k / n
        box(g, (ax + (bx - ax) * t, ay + (by - ay) * t, z + h / 2), (w / 2, d / 2, h / 2), p=6, cuts=1, rot=(0, 0, ang))


def ring_merlons(g, x, y, z, r, n=10, w=2.6, h=3.0):
    """Crenellations round a tower top."""
    for k in range(n):
        a = 2 * math.pi * (k + 0.5) / n
        box(g, (x + math.cos(a) * (r - 1.2), y + math.sin(a) * (r - 1.2), z + h / 2), (w / 2, 1.2, h / 2), p=6, cuts=1,
            rot=(0, 0, math.degrees(a) + 90))


def wall(g, ax, ay, bx, by, z, h, t=7.0):
    """A straight curtain wall from (ax, ay) to (bx, by), `h` high and `t` thick, with a plinth."""
    L = math.hypot(bx - ax, by - ay)
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    mx, my = (ax + bx) / 2, (ay + by) / 2
    box(g, (mx, my, z + h / 2), (L / 2, t / 2, h / 2), p=7, cuts=2, rot=(0, 0, ang))
    box(g, (mx, my, z + 1.6), (L / 2 + 0.4, t / 2 + 1.0, 1.8), p=6, cuts=1, rot=(0, 0, ang))


def round_tower(gs, groof, gd, x, y, z0, z1, r, roof=True, roof_h=None, slits=2, crown=None):
    """A round tower: a slightly battered drum, a corbelled parapet ring, then a slate cone (`roof`) or
    crenellations; arrow slits on the camera face. Returns the top point (the cone's tip or the parapet)."""
    cyl(gs, (x, y, z0), (x, y, z1), r * 1.06, r, bevel=0.8, segs=20)
    gc = crown or gs
    cyl(gc, (x, y, z1 - 1.2), (x, y, z1 + 2.4), r + 1.3, bevel=0.5, segs=20)
    for k in range(slits):
        zz = z0 + (z1 - z0) * (0.34 + 0.32 * k)
        box(gd, (x + (k - (slits - 1) / 2) * r * 0.5, y - r - 0.15, zz), (0.7, 0.6, 2.6), p=4, cuts=1)
    if roof:
        rh = roof_h or r * 2.3
        groof.lathe([(0.01, 0), (r + 2.6, 0), (r + 1.4, rh * 0.14), (r * 0.5, rh * 0.62), (0.3, rh), (0.01, rh + 0.6)],
                    (x, y, z1 + 2.2), (x, y, z1 + 2.2 + rh), segs=20)
        return (x, y, z1 + 2.2 + rh)
    ring_merlons(gc, x, y, z1 + 2.4, r + 1.3, n=max(8, int(r * 0.9)))
    return (x, y, z1 + 5.4)


def gable_roof(g, x, y, z, w, d, rh, oh=1.4, yaw=0.0, along_x=True):
    """A gable roof over a w x d footprint centred on (x, y) at height z, `rh` high: a triangular prism
    with its ridge along x (the camera sees a sloped plane) or along y (the gable end faces the camera)."""
    if along_x:
        g.slab([(x - d / 2 - oh, z), (x + d / 2 + oh, z), (x, z + rh)], y, w + 2 * oh, rot=(0, 0, 90 + yaw), origin=(x, y, 0))
    else:
        g.slab([(x - w / 2 - oh, z), (x + w / 2 + oh, z), (x, z + rh)], y, d + 2 * oh, rot=(0, 0, yaw), origin=(x, y, 0))


def castle(P, cx, cy, z, yaw=-12.0, stone=0xBDB4A2, stone_dk=0x9E9584, roof=0x6B7682, roof_dk=0x57616D, dark=0x46404A,
           banner=0x8E2A4A, trim=0xD4A437, outline=0.4):
    """A hilltop castle (round 3, Medieval classic), about 190 lu wide: a curtain wall with round corner
    towers (slate cones at the front) and a twin-towered gatehouse, a square keep with corner turrets and a
    long banner, a taller round great tower, a hall roof in the bailey; crenellations, arrow slits. The
    plan is turned by `yaw` so the fronts are lit and the sides shaded. Returns a dict with `great` and
    `keep` (cone tips, for pennants), `gate` (the gate's foot) and `windows` (points for night lights)."""
    gs, gs2 = P.g(stone, outline=outline), P.g(stone_dk, outline=outline)
    gr, gr2 = P.g(roof, outline=outline), P.g(roof_dk, outline=outline)
    gd = P.g(dark, outline=0.0, highlight=False)
    at = lambda lx, ly: _at(cx, cy, lx, ly, yaw)  # noqa: E731
    out = {"windows": []}
    # the bailey's hall (its roof shows over the front wall) and the back wall
    hx, hy = at(-6, 10)
    box(gs2, (hx, hy, z + 12), (18, 9, 12), p=7, cuts=2, rot=(0, 0, yaw))
    gable_roof(gr2, hx, hy, z + 24, 36, 18, 13, yaw=yaw)
    (bax, bay), (bbx, bby) = at(-64, 26), at(64, 26)
    wall(gs2, bax, bay, bbx, bby, z, 26)
    merlons(gs2, bax, bay, bbx, bby, z + 26)
    # the great tower (back left) and the back towers
    gx, gy = at(-42, 16)
    out["great"] = round_tower(gs, gr, gd, gx, gy, z, z + 76, 13, roof_h=26, slits=3)
    out["windows"].append((gx + 3, gy - 13.4, z + 58))
    round_tower(gs2, gr2, gd, bax, bay, z, z + 44, 10, roof=False, slits=1)
    round_tower(gs2, gr2, gd, bbx, bby, z, z + 46, 10, roof_h=22, slits=1)
    # the keep: a square donjon with corner turrets, a banner and windows
    kx, ky = at(16, 4)
    box(gs, (kx, ky, z + 34), (24, 17, 34), p=7, cuts=2, rot=(0, 0, yaw))
    for lx, ly in ((-24, -17), (24, -17), (-24, 17), (24, 17)):
        tx, ty = _at(kx, ky, lx, ly, yaw)
        tip = round_tower(gs, gr, gd, tx, ty, z + 40, z + 74, 5.4, roof_h=13, slits=0)
        if (lx, ly) == (24, -17):
            out["keep"] = tip
    fx, fy = _at(kx, ky, 0, -17.6, yaw)
    merlons(gs, *_at(kx, ky, -19, -17.4, yaw), *_at(kx, ky, 19, -17.4, yaw), z + 68, step=5.2)
    box(P.g(banner, outline=0.3), (fx - 7, fy - 0.6, z + 44), (4.6, 0.5, 14), p=4, cuts=1, rot=(0, 0, yaw))
    P.g(banner, outline=0.3).slab([(fx - 11.6, z + 30), (fx - 2.4, z + 30), (fx - 7, z + 25)], fy - 0.6, 1.0)
    box(P.g(trim, outline=0.0), (fx - 7, fy - 1.2, z + 48), (1.6, 0.4, 2.0), p=3, cuts=1, rot=(0, 0, yaw))
    for k, (lx, lz) in enumerate(((8, 52), (15, 52), (11, 34))):
        wx, wy = _at(kx, ky, lx, -17.4, yaw)
        box(gd, (wx, wy, z + lz), (1.6, 0.5, 3.0 if k < 2 else 2.4), p=4, cuts=1, rot=(0, 0, yaw))
        out["windows"].append((wx, wy - 0.6, z + lz))
    # the side walls and the front wall with its corner towers
    (fax, fay), (fbx, fby) = at(-84, -26), at(84, -26)
    wall(gs, fax, fay, bax, bay, z, 28)
    merlons(gs, fax, fay, bax, bay, z + 28)
    wall(gs, fbx, fby, bbx, bby, z, 28)
    merlons(gs, fbx, fby, bbx, bby, z + 28)
    wall(gs, fax, fay, fbx, fby, z, 30)
    merlons(gs, fax, fay, fbx, fby, z + 30)
    round_tower(gs, gr, gd, fax, fay, z - 4, z + 50, 12, roof_h=27)
    round_tower(gs, gr, gd, fbx, fby, z - 4, z + 50, 12, roof_h=27)
    # the gatehouse: two drum towers, the gate block with its dark arch and a machicolation band
    for lx in (-13, 13):
        tx, ty = at(lx, -31)
        round_tower(gs, gr, gd, tx, ty, z - 2, z + 44, 9, roof=False, slits=1)
    gtx, gty = at(0, -31)
    box(gs, (gtx, gty, z + 19), (10, 7, 19), p=7, cuts=2, rot=(0, 0, yaw))
    box(gs2, (gtx, gty - 1.0, z + 37), (11.5, 7.4, 2.0), p=6, cuts=1, rot=(0, 0, yaw))
    merlons(gs, *at(-10, -37.6), *at(10, -37.6), z + 39, step=5.0)
    arch = [(gtx - 5, z), (gtx + 5, z)] + [(gtx + 5 * math.cos(math.pi * k / 8), z + 11 + 5 * math.sin(math.pi * k / 8)) for k in range(9)]
    gd.slab(arch, gty - 7.4, 1.0)
    out["gate"] = (gtx, gty - 8, z)
    wx, wy = at(0, -38.4)
    box(gd, (wx, wy, z + 28), (1.4, 0.4, 2.6), p=4, cuts=1)
    out["windows"] += [(wx, wy - 0.4, z + 28), (gtx - 9, gty - 9, z + 8), (gtx + 9, gty - 9, z + 8)]
    return out


def timber_house(P, x, y, z, w, d, h1, h2, rh, plaster=0xE8DFC8, timber=0x5E4A3E, roof=0x6B7682, base=0xA09888, dark=0x46404A,
                 yaw=0.0, jetty=1.6, thatch=False, chimney=0x8E7E70, seed=0, outline=0.5, along_x=True, courses=None):
    """A timber-framed house (round 3, Medieval): a plaster ground floor on a stone sill, a jettied upper
    floor, dark posts, rails and braces on the camera face, a steep gable roof (slate, or thatch with a
    rounded ridge), a chimney stack. Returns (a window point, the chimney top or None).
    (job 6) `courses` set (0 or more): the roof is `roof3`, its planes in three values with that many courses and a
    ridge line, in place of the one-value prism (a slab roof reads as a lid)."""
    rnd = random.Random(seed)
    gw, gt = P.g(plaster, outline=outline), P.g(timber, outline=0.0)
    gr, gd, gb = P.g(roof, outline=outline), P.g(dark, outline=0.0, highlight=False), P.g(base, outline=outline)
    at = lambda lx, ly: _at(x, y, lx, ly, yaw)  # noqa: E731
    box(gb, (x, y, z + 1.6), (w / 2 + 0.5, d / 2 + 0.5, 1.8), p=6, cuts=1, rot=(0, 0, yaw))
    box(gw, (x, y, z + h1 / 2), (w / 2, d / 2, h1 / 2), p=8, cuts=2, rot=(0, 0, yaw))
    ux, uy = at(0, -jetty / 2)
    box(gw, (ux, uy, z + h1 + h2 / 2), (w / 2 + 0.6, d / 2 + jetty / 2, h2 / 2), p=8, cuts=2, rot=(0, 0, yaw))
    f1, f2 = -d / 2 - 0.35, -d / 2 - jetty - 0.35
    # the frame on the camera face
    n = max(3, int(w / 7))
    for k in range(n + 1):
        lx = -w / 2 + 0.8 + (w - 1.6) * k / n
        px, py = at(lx, f1)
        box(gt, (px, py, z + h1 / 2), (0.7, 0.4, h1 / 2), p=4, cuts=1, rot=(0, 0, yaw))
        px, py = at(lx, f2)
        box(gt, (px, py, z + h1 + h2 / 2), (0.7, 0.4, h2 / 2), p=4, cuts=1, rot=(0, 0, yaw))
        if k < n and k % 2 == 0:
            px, py = at(lx + (w - 1.6) / n / 2, f2)
            box(gt, (px, py, z + h1 + h2 * 0.5), (0.55, 0.35, h2 * 0.42), p=4, cuts=1, rot=(0, (36 if k % 4 == 0 else -36), yaw))
    for lz, half in ((z + h1 - 0.7, 0.8), (z + h1 + h2 * 0.5, 0.55), (z + h1 + h2 - 0.6, 0.7)):
        px, py = at(0, f1 if lz < z + h1 else f2)
        box(gt, (px, py, lz), (w / 2 + (0.6 if lz > z + h1 else 0), 0.4, half), p=4, cuts=1, rot=(0, 0, yaw))
    # door and windows (job 6: framed openings with a mullion and a sill, set in the frame's bays and off the door's line;
    # two soft dark blobs over the door read as eyes)
    px, py = at(-w * 0.2 + rnd.uniform(-1, 1), f1 - 0.2)
    box(gd, (px, py, z + h1 * 0.36), (w * 0.08, 0.4, h1 * 0.36), p=10, cuts=1, rot=(0, 0, yaw))
    gfr = P.g(_shade(plaster, 0.84), outline=0.0)

    def window(lx, face, zc, hw, hh):
        qx, qy = at(lx, face - 0.15)
        box(gfr, (qx, qy, zc), (hw + 0.9, 0.4, hh + 0.9), p=10, cuts=1, rot=(0, 0, yaw))
        qx, qy = at(lx, face - 0.45)
        box(gd, (qx, qy, zc), (hw, 0.4, hh), p=10, cuts=1, rot=(0, 0, yaw))
        qx, qy = at(lx, face - 0.8)
        box(gt, (qx, qy, zc), (0.35, 0.3, hh), p=6, cuts=1, rot=(0, 0, yaw))                 # the mullion
        box(gt, (qx, qy, zc - hh - 0.7), (hw + 1.2, 0.6, 0.5), p=6, cuts=1, rot=(0, 0, yaw))   # the sill
        return (qx, qy - 0.4, zc)

    win = window(-w * 0.27, f2, z + h1 + h2 * 0.55, min(w * 0.07, 2.6), h2 * 0.2)
    window(w * 0.14, f2, z + h1 + h2 * 0.55, min(w * 0.07, 2.6), h2 * 0.2)
    window(w * 0.24, f1, z + h1 * 0.55, min(w * 0.08, 3.0), h1 * 0.16)
    # the roof
    rz = z + h1 + h2
    rx, ry = at(0, -jetty / 2)
    if courses is not None and along_x and not thatch:
        roof3(P, roof, rx, ry, rz - 0.4, w + 1.2, d + jetty + 1.2, rh, kind="gable", yaw=yaw, oh=1.2, courses=courses, outline=outline)
    else:
        gable_roof(gr, rx, ry, rz - 0.4, w + 1.2, d + jetty + 1.2, rh, oh=1.8 if thatch else 1.2, yaw=yaw, along_x=along_x)
    if thatch:
        if along_x:
            a, b = at(-w / 2 - 1.4, -jetty / 2), at(w / 2 + 1.4, -jetty / 2)
            gr.capsule((a[0], a[1], rz + rh - 1.2), (b[0], b[1], rz + rh - 1.2), 1.8)
    top = None
    if chimney is not None:
        cx_, cy_ = at(w * 0.3, d * 0.1)
        box(P.g(chimney, outline=outline), (cx_, cy_, rz + rh * 0.5), (2.2, 2.2, rh * 0.5 + 3.5), p=6, cuts=1, rot=(0, 0, yaw))
        top = (cx_, cy_, rz + rh + 3.5)
    return win, top


def field_patch(g, hill, x0, x1, z0, z1, lean0=0.0, lean1=0.0, grow=1.012):
    """A field lying on a hill (`hill` = the x, y, z, rx, ry, h, seed, jag, p of its `kit.hill`): the same
    lumpy shape a touch bigger, cut to the band between the slanted lines x = x0 + lean0 (z' - z) and
    x = x1 + lean1 (z' - z) and between heights z0 and z1, so it follows the hill like a crop."""
    x, y, z, rx, ry, h, seed, jag, p = hill
    tmp = Geo()
    rock(tmp, (x, y, z), (rx * grow, ry * grow, h * grow), seed=seed, jag=jag, p=p, cuts=4)
    tmp.clip((x0, y, z), (-1.0, 0.0, lean0))
    tmp.clip((x1, y, z), (1.0, 0.0, -lean1))
    if z0 is not None:
        tmp.clip((x, y, z0), (0.0, 0.0, -1.0))
    if z1 is not None:
        tmp.clip((x, y, z1), (0.0, 0.0, 1.0))
    return _merge(g, tmp)


def plate(g, pts, z0, z1):
    """A vertical prism from z0 to z1 over a plan polygon `pts` [(x, y)] (counter-clockwise seen from
    above): a slab turned upright, flat-shaded (fort walls, terraces)."""
    pl = [(x, -y) for x, y in pts]
    g.slab(pl, (z0 + z1) / 2, z1 - z0, rot=(90, 0, 0), origin=(0, 0, 0))


def star_outline(cx, cy, Rb, n=4, yaw=0.0, k_sh=0.7, a_sh=19.0, k_fl=0.56, a_fl=31.0, front=-90.0):
    """The plan of a bastioned fort with `n` arrowhead bastions (one pointing at the camera): for each
    bastion its flank foot, shoulder, tip, shoulder and flank foot, the curtains between, counter-clockwise."""
    pts = []
    for k in range(n):
        th = front + 360.0 * k / n + yaw
        for r, a in ((k_fl, -a_fl), (k_sh, -a_sh), (1.0, 0.0), (k_sh, a_sh), (k_fl, a_fl)):
            t = math.radians(th + a)
            pts.append((cx + Rb * r * math.cos(t), cy + Rb * r * math.sin(t)))
    return pts


def _parapet(g, outer, inner, z, h, closed=True, gap=2.6, gun=None, g_cope=None):
    """(job 6) A parapet along a plan's edges: one crisp band between the `outer` and `inner` outlines (point for point),
    `h` high from `z`, broken by square embrasures (one on a face of medium length, two on a long one, none on a short
    flank), each segment a flat-shaded prism.
    (the review's second round: a prism per face read as a row of cushions along a curtain) `gun`: the band runs on
    unbroken round the corners, its embrasures cut at gun spacing along the whole perimeter (none within 4 lu of a
    corner); `g_cope` lays a straight coping along its top."""
    if gun is not None:
        _parapet_run(g, outer, inner, z, h, closed, gap, gun, g_cope)
        return
    n = len(outer)
    for i in range(n if closed else n - 1):
        (ax, ay), (bx, by) = outer[i], outer[(i + 1) % n]
        (iax, iay), (ibx, iby) = inner[i], inner[(i + 1) % n]
        L = math.hypot(bx - ax, by - ay)
        emb = [] if L < 16.0 else ([0.5] if L < 44.0 else [0.3, 0.7])
        cuts = [0.0]
        for t in emb:
            cuts += [t - gap / 2 / L, t + gap / 2 / L]
        cuts.append(1.0)
        for t0, t1 in zip(cuts[0::2], cuts[1::2]):
            q = [(ax + (bx - ax) * t0, ay + (by - ay) * t0), (ax + (bx - ax) * t1, ay + (by - ay) * t1),
                 (iax + (ibx - iax) * t1, iay + (iby - iay) * t1), (iax + (ibx - iax) * t0, iay + (iby - iay) * t0)]
            plate(g, q, z, z + h)


def _parapet_run(g, outer, inner, z, h, closed, gap, gun, g_cope):
    """`_parapet` with `gun`: one band along the perimeter, cut only at the embrasures."""
    po = list(outer) + ([outer[0]] if closed else [])
    pi = list(inner) + ([inner[0]] if closed else [])
    lens = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(po, po[1:])]
    cum = [0.0]
    for L in lens:
        cum.append(cum[-1] + L)
    total = cum[-1]

    def at(path, sv):
        for i in range(len(lens)):
            if sv <= cum[i + 1] or i == len(lens) - 1:
                t = 0.0 if lens[i] < 1e-9 else min(1.0, max(0.0, (sv - cum[i]) / lens[i]))
                a, b = path[i], path[i + 1]
                return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
        return path[-1]
    cuts, e = [], gun * 0.5
    while e < total - gun * 0.25:
        if min(abs(e - c) for c in cum) > 4.0:
            cuts.append(e)
        e += gun
    bounds = [0.0]
    for e in cuts:
        bounds += [e - gap / 2, e + gap / 2]
    bounds.append(total)
    for s0, s1 in zip(bounds[0::2], bounds[1::2]):
        if s1 - s0 < 0.5:
            continue
        mids = [i for i in range(1, len(cum) - 1) if s0 < cum[i] < s1]
        o = [at(po, s0)] + [po[i] for i in mids] + [at(po, s1)]
        n_ = [at(pi, s0)] + [pi[i] for i in mids] + [at(pi, s1)]
        plate(g, o + list(reversed(n_)), z, z + h)
        if g_cope is not None:
            plate(g_cope, o + list(reversed(n_)), z + h - 0.2, z + h + 0.9)


def strata_cliff(P, colors, front, depth, z0, layers, seed=0, outline=0.4, joint=(26.0, 58.0), cap=None, cap_h=2.2):
    """(job 6, the review: cliffs as rows of rounded pillows) a sea cliff of bedded rock along a plan line `front`
    [(x, y)], left to right: `layers` [(height, outset)] stacked from `z0`, each bed a crisp prism `depth` deep whose face
    stands `outset` (plus a little jitter) proud of the line, so the beds step in and out; vertical joints every
    `joint` lu split each bed into blocks of their own outsets. Colours cycle through `colors` bed by bed (softer and
    harder beds); `cap` adds a turf lip over the top bed, overhanging a little. Returns the top's height."""
    rnd = random.Random(seed)
    xs = [p[0] for p in front]

    def y_at(x):
        for (xa, ya), (xb, yb) in zip(front, front[1:]):
            if xa <= x <= xb:
                return ya + (yb - ya) * (x - xa) / max(1e-6, xb - xa)
        return front[0][1] if x < xs[0] else front[-1][1]

    z = z0
    for k, (hh, out) in enumerate(layers):
        g = P.g(colors[k % len(colors)], outline=outline)
        x = xs[0]
        while x < xs[-1] - 1e-6:
            x1 = min(xs[-1], x + rnd.uniform(*joint))
            if xs[-1] - x1 < joint[0] * 0.5:
                x1 = xs[-1]
            o = out + rnd.uniform(-1.6, 1.6)
            n = max(2, int((x1 - x) / 8.0) + 1)
            pts = [(x + (x1 - x) * i / (n - 1), y_at(x + (x1 - x) * i / (n - 1)) - o) for i in range(n)]
            back = [(px, py + o + depth) for px, py in reversed(pts)]
            plate(g, pts + back, z, z + hh)
            x = x1
        z += hh
    if cap is not None:
        n = max(2, int((xs[-1] - xs[0]) / 8.0) + 1)
        pts = [(xs[0] + (xs[-1] - xs[0]) * i / (n - 1), 0.0) for i in range(n)]
        pts = [(px, y_at(px) - layers[-1][1] - 2.4) for px, _ in pts]
        back = [(px, py + depth + 2.4) for px, py in reversed(pts)]
        plate(P.g(cap, outline=outline), pts + back, z - 0.4, z + cap_h)
    return z


def star_fort(P, cx, cy, z0, h, Rb, yaw=-10.0, stone=0xE6DCC2, stone_dk=0xC8BCA0, cord=0xD8CCB0, grass=0x7E9466, roof=0x6E6A70,
              roof2=0x8A6E5E, dark=0x3E3A40, outline=0.4, front=-45.0, ravelin=True, gun=None):
    """A bastioned star fort (round 3, Gunpowder classic): four arrowhead bastions (one pointing at the
    camera) and curtains in pale dressed stone on a darker plinth, a cordon, a grass rampart on top behind
    a parapet with embrasures, sentry boxes on the bastion tips, the gate with its pediment on the left
    curtain, barracks and a chapel inside. Returns {'flag': flagpole foot, 'gate': gate foot, 'windows': [...]}."""
    out = {"windows": []}
    gs, gs2 = P.g(stone, outline=outline), P.g(stone_dk, outline=outline)
    gd = P.g(dark, outline=0.0, highlight=False)
    star = star_outline(cx, cy, Rb, yaw=yaw, front=front)
    plinth = star_outline(cx, cy, Rb * 1.07, yaw=yaw, front=front)
    plate(gs2, plinth, z0 - 8, z0 + 4)
    plate(gs, star, z0, z0 + h)
    cords = star_outline(cx, cy, Rb * 1.015, yaw=yaw, front=front)
    plate(P.g(cord, outline=0.2), cords, z0 + h - 3.2, z0 + h - 1.6)
    # the rampart: grass a little inside the parapet
    plate(P.g(grass, outline=0.0), star_outline(cx, cy, Rb * 0.93, yaw=yaw, front=front), z0 + h, z0 + h + 1.6)
    # the parapet with its embrasures, along every outer edge (job 6, the review's bead rows: one continuous band of crisp
    # stone with a few square embrasures where the guns look out, in place of a rounded block every 9 lu, which read as a
    # string of beads at the strip's scale)
    # (the review's fourth look: the curtain's merlons, short blocks under the wall's heavy outline, read as rounded pads
    # at desktop 2x) with `gun`, longer and taller merlons with wider embrasures under a thin outline, so each reads as a
    # square-cornered block with a straight top and sharp cuts
    if gun is not None:
        _parapet(P.g(stone, outline=0.22), star, star_outline(cx, cy, Rb * 0.955, yaw=yaw, front=front), z0 + h, 4.4, gap=3.8, gun=gun,
                 g_cope=P.g(cord, outline=0.15))
    else:
        _parapet(gs, star, star_outline(cx, cy, Rb * 0.955, yaw=yaw, front=front), z0 + h, 3.6)
    # sentry boxes (guerites) on the bastion tips
    for k in range(4):
        tx, ty = star[k * 5 + 2]
        ux, uy = (tx - cx) / Rb, (ty - cy) / Rb
        gx, gy = tx - ux * 2.4, ty - uy * 2.4
        sb = max(2.4, Rb * 0.034)
        cyl(gs, (gx, gy, z0 + h - 2), (gx, gy, z0 + h + sb * 2.6), sb, bevel=0.3, segs=12)
        gs2.lathe([(0.01, 0), (sb * 1.2, 0), (sb * 0.9, sb * 0.75), (0.4, sb * 1.5), (0.01, sb * 1.6)], (gx, gy, z0 + h + sb * 2.6), (gx, gy, z0 + h + sb * 4.2), segs=12)
        box(gd, (gx + ux * 0.4, gy - sb * 0.96, z0 + h + sb * 1.2), (sb * 0.25, 0.4, sb * 0.6), p=4, cuts=1)
        box(gs2, (gx, gy, z0 + h - 3.2), (sb * 0.85, sb * 0.85, 1.2), p=4, cuts=1)
    # inside: two barracks blocks and a church with its tower and spire (their roofs show over the rampart);
    # sized with the fort (`sc`)
    sc = Rb / 72.0
    gr, gr2 = P.g(roof, outline=outline), P.g(roof2, outline=outline)
    zi = z0 + h + 1.6
    for (lx, ly, w, d, hh, g_) in ((-22, 16, 32, 11, 10, gr), (20, 22, 28, 11, 9, gr2), (-4, 34, 40, 10, 9, gr2)):
        bx_, by_ = _at(cx, cy, lx * sc, ly * sc, yaw)
        w, d, hh = w * sc, d * sc, hh * sc
        box(gs, (bx_, by_, zi + hh / 2), (w / 2, d / 2, hh / 2), p=7, cuts=2, rot=(0, 0, yaw))
        gable_roof(g_, bx_, by_, zi + hh - 0.3, w, d, 7.0 * sc, yaw=yaw)
        for k in range(3):
            wx, wy = _at(bx_, by_, -w / 3 + k * w / 3, -d / 2 - 0.3, yaw)
            box(gd, (wx, wy, zi + hh * 0.55), (1.1 * sc, 0.4, 1.8 * sc), p=4, cuts=1, rot=(0, 0, yaw))
            if k == 1 and lx < 0:
                out["windows"].append((wx, wy - 0.5, zi + hh * 0.55))
    chx, chy = _at(cx, cy, 4 * sc, 2 * sc, yaw)
    box(gs, (chx, chy, zi + 7 * sc), (8 * sc, 13 * sc, 7 * sc), p=7, cuts=2, rot=(0, 0, yaw))
    gable_roof(gr, chx, chy, zi + 13.7 * sc, 16 * sc, 26 * sc, 8 * sc, yaw=yaw, along_x=False)
    tx_, ty_ = _at(chx, chy, 0, -15 * sc, yaw)
    box(gs, (tx_, ty_, zi + 13 * sc), (4.6 * sc, 4.6 * sc, 13 * sc), p=7, cuts=2, rot=(0, 0, yaw))
    box(P.g(cord, outline=outline), (tx_, ty_, zi + 26.6 * sc), (5.2 * sc, 5.2 * sc, 0.9 * sc), p=6, cuts=1, rot=(0, 0, yaw))
    gr.lathe([(0.01, 0), (6.4 * sc, 0), (4.0 * sc, 3 * sc), (0.3, 16 * sc), (0.01, 16.4 * sc)], (tx_, ty_, zi + 27.4 * sc), (tx_, ty_, zi + 43.8 * sc), segs=8,
             rot=(0, 0, 22.5 + yaw))
    box(gd, (tx_, ty_ - 4.8 * sc, zi + 20 * sc), (1.2 * sc, 0.4, 2.4 * sc), p=4, cuts=1, rot=(0, 0, yaw))
    out["windows"].append((tx_, ty_ - 5.3 * sc, zi + 20 * sc))
    out["spire"] = (tx_, ty_, zi + 44 * sc)
    out["flag"] = _at(cx, cy, 30 * sc, 4 * sc, yaw) + (zi,)
    # the gate on the front-left curtain: a pale block with a pediment and a dark arch (built facing -y,
    # then turned to the curtain: local -y is the curtain's outside for a counter-clockwise plan)
    (ax, ay), (bx, by) = star[19], star[0]
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    nx, ny = math.sin(math.radians(ang)), -math.cos(math.radians(ang))
    px, py = (ax + bx) / 2 + nx * 1.2, (ay + by) / 2 + ny * 1.2
    box(gs, (px, py, z0 + h * 0.5 + 2), (9, 2.2, h * 0.5 + 2), p=6, cuts=1, rot=(0, 0, ang))
    zt = z0 + h + 4
    P.g(cord, outline=outline).slab([(px - 10.5, zt), (px + 10.5, zt), (px, zt + 6.5)], py - 1.0, 4.0, rot=(0, 0, ang), origin=(px, py, 0))
    arch = [(px - 3.6, z0), (px + 3.6, z0)] + [(px + 3.6 * math.cos(math.pi * k / 8), z0 + 8 + 3.6 * math.sin(math.pi * k / 8)) for k in range(9)]
    gd.slab(arch, py - 2.5, 0.8, rot=(0, 0, ang), origin=(px, py, 0))
    out["gate"] = (px + nx * 3, py + ny * 3, z0)
    out["windows"].append((px + nx * 3, py + ny * 3, z0 + 6))
    if ravelin:
        # a ravelin before the gate: a low triangular outwork pointing at the camera, its own sentry box,
        # a bridge across the ditch to the gate
        d0, rr = Rb * 0.3, Rb * 0.62
        tip = (px + nx * (d0 + rr), py + ny * (d0 + rr))
        ex, ey = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        wing = Rb * 0.5
        bl = (px + nx * d0 - ex * wing, py + ny * d0 - ey * wing)
        br = (px + nx * d0 + ex * wing, py + ny * d0 + ey * wing)
        tri = [bl, tip, br] if (tip[0] - bl[0]) * (br[1] - bl[1]) - (tip[1] - bl[1]) * (br[0] - bl[0]) > 0 else [br, tip, bl]
        hr = h * 0.62
        plate(gs2, [(x_ + (x_ - (bl[0] + br[0] + tip[0]) / 3) * 0.07, y_ + (y_ - (bl[1] + br[1] + tip[1]) / 3) * 0.07) for x_, y_ in tri], z0 - 8, z0 + 2)
        plate(gs, tri, z0 - 2, z0 + hr)
        cen = ((bl[0] + br[0] + tip[0]) / 3, (bl[1] + br[1] + tip[1]) / 3)
        inn = [(x_ + (cen[0] - x_) * 0.07, y_ + (cen[1] - y_) * 0.07) for x_, y_ in tri]
        i_tip = tri.index(tip)
        # (job 6) the ravelin's two faces' parapet, as the fort's: a band with an embrasure on each face
        _parapet(gs, [tri[(i_tip - 1) % 3], tip, tri[(i_tip + 1) % 3]], [inn[(i_tip - 1) % 3], inn[i_tip], inn[(i_tip + 1) % 3]], z0 + hr, 3.2,
                 closed=False)
        sb = max(2.4, Rb * 0.034)
        gx, gy = tip[0] - nx * 2.4, tip[1] - ny * 2.4
        cyl(gs, (gx, gy, z0 + hr - 2), (gx, gy, z0 + hr + sb * 2.6), sb, bevel=0.3, segs=12)
        gs2.lathe([(0.01, 0), (sb * 1.2, 0), (sb * 0.9, sb * 0.75), (0.4, sb * 1.5), (0.01, sb * 1.6)], (gx, gy, z0 + hr + sb * 2.6), (gx, gy, z0 + hr + sb * 4.2), segs=12)
        plate(P.g(grass, outline=0.0), [((x_ * 0.86 + (bl[0] + br[0] + tip[0]) / 3 * 0.14), (y_ * 0.86 + (bl[1] + br[1] + tip[1]) / 3 * 0.14)) for x_, y_ in tri], z0 + hr, z0 + hr + 1.4)
        out["ravelin"] = tip
    return out


# -- round 3 kit: a mid-century city ----------------------------------------------------------------
def setback_tower(P, x, y, z, w, d, h, wall=0xB8B4A8, wall_dk=0x9C988C, win=0x5A5E66, trim=0xCFCABC, yaw=0.0, tiers=3, crown="flat",
                  roof=0x6E7076, seed=0, outline=0.4, rows=None):
    """A mid-century tower (round 3, Modern): a shaft with setbacks (`tiers` blocks, each narrower and
    shorter), window bands (dark rows on the camera face), a pale cornice per tier, and a crown: 'flat'
    (a roof box), 'spire' (an Art Deco needle over stepped fins), 'dome' (a lantern dome) or 'mast' (a
    short antenna). Returns (top point, [window points for night lights])."""
    rnd = random.Random(seed)
    gw, gd = P.g(wall, outline=outline), P.g(win, outline=0.0, highlight=False)
    gt = P.g(trim, outline=0.3)
    lights = []
    zz, ww, dd = z, w, d
    hs = [h * f for f in ((0.62, 0.24, 0.14) if tiers == 3 else (0.72, 0.28) if tiers == 2 else (1.0,))]
    for k, th in enumerate(hs):
        box(gw, (x, y, zz + th / 2), (ww / 2, dd / 2, th / 2), p=8, cuts=2, rot=(0, 0, yaw))
        box(gt, (x, y, zz + th - 0.6), (ww / 2 + 0.6, dd / 2 + 0.6, 0.7), p=6, cuts=1, rot=(0, 0, yaw))
        # the window bays: vertical dark strips between pale piers (the mid-century look), broken by a
        # spandrel band every few floors (`rows` lu)
        fy = -dd / 2 - 0.3
        cols = max(2, int(ww / 4.8))
        bay = (ww - 2.4) / cols
        nb = max(1, int(th / ((rows or 5.0) * 3.2)))
        for c in range(cols):
            lx = -ww / 2 + 1.2 + bay * (c + 0.5)
            for r in range(nb):
                z0_ = zz + 1.6 + (th - 3.2) * r / nb
                z1_ = zz + 1.6 + (th - 3.2) * (r + 1) / nb - 1.0
                px, py = _at(x, y, lx, fy, yaw)
                box(gd, (px, py, (z0_ + z1_) / 2), (bay * 0.3, 0.4, (z1_ - z0_) / 2), p=4, cuts=1, rot=(0, 0, yaw))
        if k == 0:
            for r in range(2):
                wz = zz + th * (0.35 + 0.3 * r)
                cx_, cy_ = _at(x, y, rnd.uniform(-0.3, 0.3) * ww, fy - 0.3, yaw)
                lights.append((cx_, cy_, wz))
        zz += th
        ww, dd = ww * 0.76, dd * 0.8
    if crown == "spire":
        for k in range(3):
            box(gt, (x, y, zz + 2 + k * 3), (ww / 2 * (1 - k * 0.24), dd / 2 * (1 - k * 0.24), 1.5), p=6, cuts=1, rot=(0, 0, yaw))
        gt.lathe([(0.01, 0), (ww * 0.22, 0), (0.3, h * 0.22), (0.01, h * 0.22 + 0.4)], (x, y, zz + 9), (x, y, zz + 9 + h * 0.22), segs=8)
        top = (x, y, zz + 9 + h * 0.22)
    elif crown == "dome":
        cyl(gt, (x, y, zz), (x, y, zz + 4), ww * 0.34, bevel=0.3, segs=14)
        P.g(roof, outline=0.3).lathe([(0.01, 0), (ww * 0.36, 0), (ww * 0.3, ww * 0.18), (ww * 0.12, ww * 0.32), (0.01, ww * 0.36)], (x, y, zz + 4),
                                     (x, y, zz + 4 + ww * 0.36), segs=16)
        top = (x, y, zz + 4 + ww * 0.36)
    elif crown == "mast":
        gt.capsule((x, y, zz), (x, y, zz + h * 0.18), 0.5, 0.3)
        top = (x, y, zz + h * 0.18)
    else:
        box(P.g(roof, outline=0.3), (x + ww * 0.15, y, zz + 2), (ww * 0.2, dd * 0.24, 2), p=6, cuts=1, rot=(0, 0, yaw))
        top = (x, y, zz + 4)
    return top, lights


def lattice_mast(g, x, y, z, h, base=7.0, segs=10):
    """A radio mast: a tapering lattice of four legs braced in X panels, a platform near the top."""
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        g.capsule((x + sx * base, y + sy * base * 0.8, z), (x + sx * 0.8, y + sy * 0.6, z + h), 0.55, 0.3)
    for k in range(segs):
        t0, t1 = k / segs, (k + 1) / segs
        r0, r1 = base * (1 - t0) + 0.8 * t0, base * (1 - t1) + 0.8 * t1
        z0, z1 = z + h * t0, z + h * t1
        g.capsule((x - r0, y - r0 * 0.8, z0), (x + r1, y - r1 * 0.8, z1), 0.28)
        g.capsule((x + r0, y - r0 * 0.8, z0), (x - r1, y - r1 * 0.8, z1), 0.28)
    g.capsule((x, y, z + h), (x, y, z + h + h * 0.08), 0.35, 0.2)
    return (x, y, z + h * 1.08)


def suspension_bridge(P, x0, x1, y, deck_z, tower_h, steel=0x8A8E94, steel_dk=0x6E7278, deck=0x7A7E84, cable=0x5E6268, outline=0.4):
    """A suspension bridge in side view: two towers with portal beams, the main cables hanging between
    them and down to the anchorages, vertical hangers, a deck on a truss. Returns the two tower tops."""
    gs, gd = P.g(steel, outline=outline), P.g(deck, outline=outline)
    gc = P.g(cable, outline=0.0, highlight=False)
    L = x1 - x0
    ta, tb = x0 + L * 0.22, x1 - L * 0.22
    box(gd, ((x0 + x1) / 2, y, deck_z), (L / 2, 4.0, 1.2), p=6, cuts=2)
    box(P.g(steel_dk, outline=0.3), ((x0 + x1) / 2, y - 0.6, deck_z - 2.6), (L / 2, 3.6, 1.6), p=5, cuts=1)
    tops = []
    for tx in (ta, tb):
        for sy in (-3.6, 3.6):
            box(gs, (tx, y + sy, deck_z - 30 + (tower_h + 30) / 2), (1.6, 1.0, (tower_h + 30) / 2), p=6, cuts=1, taper=(1.15, 0.85))
        for zz in (deck_z + tower_h * 0.45, deck_z + tower_h * 0.92):
            box(gs, (tx, y, zz), (2.2, 4.6, 1.4), p=6, cuts=1)
        tops.append((tx, y, deck_z + tower_h))
    sag = tower_h * 0.82

    def cable_z(xx):
        if ta <= xx <= tb:
            u = (xx - (ta + tb) / 2) / ((tb - ta) / 2)
            return deck_z + tower_h - sag * (1 - u * u)
        if xx < ta:
            return deck_z + 2 + (tower_h - 2) * ((xx - x0) / (ta - x0)) ** 1.6
        return deck_z + 2 + (tower_h - 2) * ((x1 - xx) / (x1 - tb)) ** 1.6
    n = 48
    for k in range(n):
        xa, xb = x0 + L * k / n, x0 + L * (k + 1) / n
        gc.capsule((xa, y - 4.2, cable_z(xa)), (xb, y - 4.2, cable_z(xb)), 0.6)
    for k in range(1, 40):
        xx = x0 + L * k / 40
        zc = cable_z(xx)
        if zc > deck_z + 3:
            gc.capsule((xx, y - 4.1, deck_z + 1.2), (xx, y - 4.1, zc), 0.22)
    return tops


def warehouse(P, x, y, z, w, d, h, brick=0x8E6A5E, brick_dk=0x765A50, roof=0x5E6064, win=0x3E3A40, trim=0xB8A67A, yaw=0.0, saw=3,
              outline=0.5, seed=0):
    """A brick warehouse (round 3, Modern): a long block with pilasters and rows of dark windows, a stone
    band, a sawtooth roof (`saw` teeth; 0 = a flat parapet), a loading door. Returns a window point."""
    gb, gb2, gd = P.g(brick, outline=outline), P.g(brick_dk, outline=outline), P.g(win, outline=0.0, highlight=False)
    gt, gr = P.g(trim, outline=0.3), P.g(roof, outline=outline)
    box(gb, (x, y, z + h / 2), (w / 2, d / 2, h / 2), p=8, cuts=2, rot=(0, 0, yaw))
    fy = -d / 2 - 0.3
    n = max(2, int(w / 9))
    for k in range(n + 1):
        px, py = _at(x, y, -w / 2 + w * k / n, fy, yaw)
        box(gb2, (px, py, z + h / 2), (0.9, 0.5, h / 2), p=4, cuts=1, rot=(0, 0, yaw))
    for r, zr in enumerate((0.34, 0.7)):
        for k in range(n):
            px, py = _at(x, y, -w / 2 + w * (k + 0.5) / n, fy - 0.1, yaw)
            box(gd, (px, py, z + h * zr), (w / n * 0.3, 0.4, h * 0.11), p=4, cuts=1, rot=(0, 0, yaw))
    px, py = _at(x, y, 0, fy - 0.2, yaw)
    box(gt, (px, py, z + h * 0.52), (w / 2 + 0.4, 0.5, 0.8), p=4, cuts=1, rot=(0, 0, yaw))
    dx, dy = _at(x, y, w * 0.3, fy - 0.2, yaw)
    box(gd, (dx, dy, z + h * 0.2), (w * 0.08, 0.4, h * 0.2), p=4, cuts=1, rot=(0, 0, yaw))
    if saw:
        for k in range(saw):
            lx = -w / 2 + w * (k + 0.5) / saw
            sx, sy = _at(x, y, lx, 0, yaw)
            gr.slab([(sx - w / saw / 2, z + h), (sx + w / saw / 2, z + h), (sx + w / saw / 2, z + h + w / saw * 0.42)], sy, d, rot=(0, 0, yaw), origin=(sx, sy, 0))
    else:
        box(gb2, (x, y, z + h + 1.2), (w / 2 + 0.4, d / 2 + 0.4, 1.2), p=6, cuts=1, rot=(0, 0, yaw))
    return _at(x, y, -w * 0.3, fy - 0.6, yaw) + (z + h * 0.7,)


def water_tower(P, x, y, z, h, r, wood=0x7A6450, wood_dk=0x5E4C3E, roof=0x5E5A56, steel=0x4A4A4E, outline=0.5):
    """A rooftop water tank on stilts: a staved barrel with hoops and a conical cap on a braced frame."""
    gs, gw, gk = P.g(steel, outline=0.3), P.g(wood, outline=outline), P.g(wood_dk, outline=0.0)
    for a in (45, 135, 225, 315):
        t = math.radians(a)
        gs.capsule((x + math.cos(t) * r * 0.9, y + math.sin(t) * r * 0.6, z), (x + math.cos(t) * r * 0.7, y + math.sin(t) * r * 0.5, z + h * 0.45), 0.5)
    gs.capsule((x - r * 0.8, y - r * 0.5, z + h * 0.1), (x + r * 0.8, y - r * 0.5, z + h * 0.4), 0.3)
    gs.capsule((x + r * 0.8, y - r * 0.5, z + h * 0.1), (x - r * 0.8, y - r * 0.5, z + h * 0.4), 0.3)
    cyl(gw, (x, y, z + h * 0.45), (x, y, z + h * 0.88), r, r * 0.94, bevel=0.6, segs=16)
    for f in (0.55, 0.75):
        cyl(gk, (x, y, z + h * f), (x, y, z + h * f + 0.6), r * (1.02 - (f - 0.45) * 0.1), bevel=0.1, segs=16)
    P.g(roof, outline=outline).lathe([(0.01, 0), (r * 1.08, 0), (0.3, h * 0.16), (0.01, h * 0.17)], (x, y, z + h * 0.88), (x, y, z + h * 1.05), segs=16)
    return (x, y, z + h * 1.05)


# -- round 3 kit: a future megacity -----------------------------------------------------------------
def spire(P, x, y, z, h, r, white=0xE4E6EE, white2=0xCDD0DA, dark=0x23262E, glow=0x3AF0B4, rings=2, fins=3, seed=0, outline=0.4):
    """A needle spire (round 3, Future): a tall concave-tapering shaft over a flared base with buttress fins,
    ring balconies, a dark window band up the camera face with a glowing seam, a slim tip. Returns the tip."""
    rnd = random.Random(seed)
    gw, gw2, gd = P.g(white, finish="gloss", outline=outline), P.g(white2, outline=outline), P.g(dark, finish="gloss", outline=0.0)
    prof = [(0.01, 0), (r * 1.5, 0), (r * 1.25, h * 0.06), (r, h * 0.18), (r * 0.78, h * 0.45), (r * 0.5, h * 0.72), (r * 0.26, h * 0.9), (r * 0.1, h), (0.01, h + 0.4)]
    gw.lathe(prof, (x, y, z), (x, y, z + h), segs=18)
    for k in range(fins):
        a = -90 + (k - (fins - 1) / 2) * 70 + rnd.uniform(-6, 6)
        t = math.radians(a)
        fx, fy = x + math.cos(t) * r * 1.2, y + math.sin(t) * r * 0.9
        gw2.slab([(fx - r * 0.9, z), (fx + r * 0.2, z), (fx - r * 0.1, z + h * 0.34)], fy, r * 0.22, rot=(0, 0, a + 90), origin=(fx, fy, 0))
    for k in range(rings):
        f = 0.36 + 0.24 * k
        rr = r * (1.0 - f * 0.9) + r * 0.32
        cyl(gw2, (x, y, z + h * f), (x, y, z + h * f + 2.2), rr, bevel=0.5, segs=18)
        cyl(P.g(glow, glow=True), (x, y, z + h * f + 0.6), (x, y, z + h * f + 1.4), rr + 0.25, bevel=0.1, segs=18)
    box(gd, (x, y - r * 0.82, z + h * 0.4), (r * 0.18, 0.5, h * 0.26), p=4, cuts=1)
    box(P.g(glow, glow=True), (x, y - r * 0.86, z + h * 0.4), (r * 0.04, 0.4, h * 0.25), p=4, cuts=1)
    return (x, y, z + h)


def sky_arch(P, x0, x1, y, z0, apex, thick=7.0, white=0xE4E6EE, glow=0x3AF0B4, n=40):
    """A parabolic sky arch from (x0, z0) to (x1, z0) rising to `apex`: a ribbon of thick segments with a
    glowing seam along its face. Returns its top point."""
    g = P.g(white, finish="gloss", outline=0.4)
    gg = P.g(glow, glow=True)
    xm = (x0 + x1) / 2
    half = (x1 - x0) / 2

    def pt(t):
        xx = x0 + (x1 - x0) * t
        u = (xx - xm) / half
        return xx, z0 + (apex - z0) * (1 - u * u)
    for k in range(n):
        (xa, za), (xb, zb) = pt(k / n), pt((k + 1) / n)
        w = thick * (1.0 + 0.4 * abs(2 * k / n - 1))  # thicker toward the feet
        g.capsule((xa, y, za), (xb, y, zb), w, w)
        gg.capsule((xa, y - w * 0.9, za), (xb, y - w * 0.9, zb), 0.5, 0.5)
    return (xm, y, apex)


def hover_disc(P, x, y, z, r, white=0xE4E6EE, dark=0x3A3E48, glow=0x3AF0B4, outline=0.4):
    """A hovering platform: a thick disc with a rim, a little pavilion on top and a glowing underside."""
    gw, gd = P.g(white, finish="gloss", outline=outline), P.g(dark, outline=0.3)
    gw.lathe([(0.01, 0), (r * 0.5, 0), (r, r * 0.12), (r * 1.02, r * 0.2), (r * 0.9, r * 0.26), (0.01, r * 0.26)], (x, y, z), (x, y, z + r * 0.26), segs=24)
    cyl(gd, (x, y, z + r * 0.26), (x, y, z + r * 0.36), r * 0.5, bevel=0.3, segs=16)
    gd.lathe([(0.01, 0), (r * 0.36, 0), (r * 0.3, r * 0.14), (0.01, r * 0.2)], (x, y, z + r * 0.36), (x, y, z + r * 0.56), segs=16)
    P.g(glow, glow=True).blob((x, y, z + 0.4), (r * 0.42, r * 0.36, 0.8), p=2.0, cuts=2)
    return (x, y, z)


# the cliff profile of a butte, bottom to top: (height share, inset): vertical cliffs of hard rock with
# receding soft beds between them (the ledges that show its strata), the cap rock standing out under the top
_BUTTE_PROFILE = ((0.0, 1.0), (0.3, 0.985), (0.34, 0.952), (0.6, 0.94), (0.645, 0.905), (0.86, 0.895), (0.875, 0.935), (1.0, 0.92))


def _butte_plan(rx, ry, seed):
    """The irregular plan of a butte: 19 corners round a lobed ellipse (two smooth waves and a jitter), so its
    cliffs jut out in buttresses and fall back in bays."""
    rnd = random.Random(seed)
    n = 19
    p1, p2 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28)
    pts = []
    for i in range(n):
        a = 2 * math.pi * (i + rnd.uniform(-0.3, 0.3)) / n
        k = 1.0 + 0.12 * math.sin(2 * a + p1) + 0.07 * math.sin(3 * a + p2) + rnd.uniform(-0.07, 0.05)
        pts.append((math.cos(a) * rx * k, math.sin(a) * ry * k))
    return pts


def _prism(g, x, y, z, plan, levels, cap=True):
    """A faceted column: the `plan` polygon (corners relative to x, y) at each (z, scale) level, side faces
    flat (crisp corners), the top closed."""
    from mathutils import Matrix
    n = len(plan)
    verts, faces = [], []
    for zz, s in levels:
        verts += [(x + px * s, y + py * s, zz) for px, py in plan]
    for k in range(len(levels) - 1):
        for i in range(n):
            j = (i + 1) % n
            a, b = k * n + i, k * n + j
            faces.append([a, b, b + n, a + n])
    if cap:
        faces.append([(len(levels) - 1) * n + i for i in range(n)])
        faces.append([i for i in range(n - 1, -1, -1)])
    g._add(verts, faces, Matrix.Identity(4), smooth=False)
    return g


def butte(g_body, g_bands, g_talus, x, y, z, rx, ry, h, seed=0, bands=((0.22, 0.3), (0.48, 0.55), (0.72, 0.8)), g_gully=None, g_cap=None,
          tier=0.0):
    """A desert butte (round 3, review 2: stacked boxes read as pancakes; rounded rocks then read as loaves
    and lathed columns as barrels): a flat-topped column of rock on an irregular plan with crisp corners,
    near-vertical cliffs stepping back at soft beds (ledges), darker strata on its faces (bands of the same
    column a touch proud of it), a cap rock standing out under the top, dark gullies down the camera faces,
    and a tall talus cone of scree flaring round its lower half with fallen boulders. `bands` are (from, to)
    fractions of the height; `g_bands` one Geo per band; `tier` (a share of the height) stands a smaller,
    off-centre upper tier on the top, so the skyline steps."""
    rnd = random.Random(seed)
    plan = _butte_plan(rx, ry, seed)

    def inset(f):
        for (f0, s0), (f1, s1) in zip(_BUTTE_PROFILE, _BUTTE_PROFILE[1:]):
            if f0 <= f <= f1:
                return s0 + (s1 - s0) * (f - f0) / max(1e-6, f1 - f0)
        return _BUTTE_PROFILE[-1][1]

    _prism(g_body, x, y, z, plan, [(z + f * h, s) for f, s in _BUTTE_PROFILE])
    for k, (f0, f1) in enumerate(bands):
        _prism(g_bands[k % len(g_bands)], x, y, z, plan, [(z + f0 * h, inset(f0) * 1.012), (z + f1 * h, inset(f1) * 1.012)], cap=True)
    if g_cap is not None:
        _prism(g_cap, x, y, z, plan, [(z + 0.875 * h, 0.935 * 1.01), (z + h + 0.4, 0.92 * 1.01)])
    if tier > 0:
        sub = [(px * 0.5 + rx * 0.18, py * 0.6) for px, py in _butte_plan(rx, ry, seed + 3)]
        th = h * tier
        _prism(g_body, x, y, z + h, sub, [(z + h - 1, 1.0), (z + h + th * 0.86, 0.95), (z + h + th * 0.88, 0.99), (z + h + th, 0.97)])
        if g_cap is not None:
            _prism(g_cap, x, y, z + h, sub, [(z + h + th * 0.88, 0.995), (z + h + th + 0.4, 0.975)])
    if g_gully is not None:
        front = [i for i, (px, py) in enumerate(plan) if py < -0.35 * ry]
        for i in rnd.sample(front, min(len(front), max(2, int(rx / 26)))):
            j = (i + 1) % len(plan)
            t = rnd.uniform(0.3, 0.7)
            px, py = (plan[i][0] + (plan[j][0] - plan[i][0]) * t, plan[i][1] + (plan[j][1] - plan[i][1]) * t)
            f_top = rnd.uniform(0.62, 0.84)
            g_gully.capsule((x + px * inset(f_top), y + py * inset(f_top) - 0.8, z + h * f_top),
                            (x + px * 0.99, y + py * 0.99 - 0.8, z + h * 0.36), rnd.uniform(1.2, 2.0), 0.6)
    # the talus: a scree cone flaring round the lower half of the cliffs, boulders fallen onto it
    n0 = len(g_talus.bm.verts)
    g_talus.lathe([(0.01, 0.0), (rx * 1.5, 0.0), (rx * 1.24, h * 0.12), (rx * 1.06, h * 0.29), (rx * 0.97, h * 0.44), (0.01, h * 0.45)],
                  (x, y, z), (x, y, z + h), segs=26, squash=(1.0, ry / rx * 1.04))
    _jitter(g_talus, n0, (x, y, z), 0.08, seed + 7, 2.2 / max(1.0, min(rx, ry)))
    for k in range(int(rx / 9)):
        a = rnd.uniform(math.pi * 1.05, math.pi * 1.95)
        r = rnd.uniform(1.05, 1.4)
        bx, by = x + math.cos(a) * rx * r, y + math.sin(a) * ry * r
        bz = z + h * max(0.0, 0.42 - (r - 1.0) * 1.05)
        rock(g_body, (bx, by, bz), (rnd.uniform(3, 7), rnd.uniform(3, 6), rnd.uniform(2.5, 5)), seed=seed + 30 + k, jag=0.25, p=2.2, cuts=2)


def sweep(g, pts, radii, squash=1.0, segs=14):
    """A tube along a path in the side (XZ) plane (a natural arch, a thick bough): `pts` the path points,
    `radii` the radius at each, an elliptic section whose depth (y) axis is scaled by `squash`; both ends
    capped. Returns the index of the first vertex added (for `_jitter`)."""
    from mathutils import Matrix, Vector
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    n = len(pts)
    verts, faces = [], []
    Y = Vector((0.0, 1.0, 0.0))
    for i, (p, r) in enumerate(zip(pts, radii)):
        a, b = Vector(pts[max(0, i - 1)]), Vector(pts[min(n - 1, i + 1)])
        t = (b - a).normalized()
        nrm = t.cross(Y).normalized()
        for k in range(segs):
            th = 2 * math.pi * k / segs
            q = Vector(p) + nrm * (r * math.cos(th)) + Y * (r * squash * math.sin(th))
            verts.append(tuple(q))
    for i in range(n - 1):
        for k in range(segs):
            j = (k + 1) % segs
            faces.append([i * segs + k, i * segs + j, (i + 1) * segs + j, (i + 1) * segs + k])
    faces.append([k for k in range(segs - 1, -1, -1)])
    faces.append([(n - 1) * segs + k for k in range(segs)])
    g._add(verts, faces, Matrix.Identity(4), smooth=True)
    g.bm.faces.ensure_lookup_table()
    import bmesh
    bmesh.ops.recalc_face_normals(g.bm, faces=list(g.bm.faces[-(len(faces)):]))
    return n0


def acacia(gb, ga, ga2, x, y, z, h, seed=0, spread=1.0):
    """A flat-topped umbrella thorn tree: a leaning trunk forking into three limbs that fan up and out, and
    a wide flat crown in two or three overlapping layers (the lower and outer ones darker)."""
    rnd = random.Random(seed)
    lean = rnd.uniform(-0.08, 0.08) * h
    fork = (x + lean, y, z + h * 0.48)
    gb.capsule((x, y, z), fork, max(0.8, h * 0.035), max(0.6, h * 0.026))
    tops = []
    for k, a in enumerate((-0.9, 0.05, 0.85)):
        dx = a * h * 0.36 * spread + rnd.uniform(-0.04, 0.04) * h
        top = (fork[0] + dx, y + rnd.uniform(-2, 2), z + h * rnd.uniform(0.8, 0.9))
        gb.capsule(fork, top, max(0.5, h * 0.022), max(0.4, h * 0.014))
        tops.append(top)
    w = h * 0.58 * spread
    ga2.blob((fork[0], y, z + h * 0.86), (w, h * 0.26, h * 0.075), p=2.2, cuts=3)
    for k, top in enumerate(tops):
        (ga if k != 1 else ga2).blob((top[0], top[1], top[2] + h * 0.05), (w * rnd.uniform(0.45, 0.6), h * 0.22, h * 0.07), p=2.2, cuts=3)
    ga.blob((fork[0] + rnd.uniform(-0.1, 0.1) * h, y - 1, z + h * 0.97), (w * 0.62, h * 0.2, h * 0.06), p=2.2, cuts=3)


def baobab(gb, ga, x, y, z, h, seed=0):
    """A baobab: a fat bottle trunk, stubby crooked boughs radiating from its top, small sparse crowns."""
    rnd = random.Random(seed)
    r0 = h * 0.2
    gb.lathe([(0.01, 0), (r0 * 1.1, 0), (r0 * 1.16, h * 0.18), (r0 * 1.0, h * 0.45), (r0 * 0.78, h * 0.68), (r0 * 0.5, h * 0.78), (0.01, h * 0.8)],
             (x, y, z), (x, y, z + h), segs=16)
    for k in range(7):
        a = math.pi * (0.12 + 0.76 * k / 6) + rnd.uniform(-0.1, 0.1)
        L = h * rnd.uniform(0.22, 0.34)
        p0 = (x + math.cos(a) * r0 * 0.4, y + rnd.uniform(-2, 2), z + h * 0.76)
        p1 = (p0[0] + math.cos(a) * L, p0[1] + rnd.uniform(-3, 3), p0[2] + math.sin(a) * L * 0.8)
        gb.capsule(p0, p1, h * 0.04, h * 0.022)
        ga.blob((p1[0], p1[1], p1[2] + h * 0.03), (h * 0.1, h * 0.08, h * 0.05), p=2.2, cuts=2)


def kopje(g, g2, x, y, z, r, h, seed=0, n=9):
    """A kopje: a heap of rounded granite boulders, wide at the foot and stacked to a crest."""
    rnd = random.Random(seed)
    for k in range(n):
        t = k / max(1, n - 1)
        rr = r * (0.55 - 0.3 * t) * rnd.uniform(0.85, 1.15)
        bx = x + rnd.uniform(-1, 1) * r * (0.75 - 0.5 * t)
        bz = z + h * t * 0.78 + rr * 0.45
        rock(g if k % 3 else g2, (bx, y + rnd.uniform(-0.3, 0.3) * r * 0.5, bz), (rr * 1.15, rr * 0.8, rr * 0.82), seed=seed * 31 + k, jag=0.1, p=2.2, cuts=3)


def termite_mound(g, g2, x, y, z, h, seed=0):
    """A termite mound: a lumpy spire of baked earth with two or three lower side spires and fins."""
    rnd = random.Random(seed)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    g.lathe([(0.01, 0), (h * 0.34, 0), (h * 0.25, h * 0.3), (h * 0.17, h * 0.62), (h * 0.07, h * 0.94), (0.01, h)], (x, y, z), (x, y, z + h), segs=12)
    _jitter(g, n0, (x, y, z + h * 0.5), 0.12, seed, 2.4 / max(1.0, h * 0.4))
    for k in range(rnd.randint(2, 3)):
        sx = x + rnd.choice((-1, 1)) * h * rnd.uniform(0.16, 0.26)
        sh = h * rnd.uniform(0.4, 0.62)
        g2.lathe([(0.01, 0), (sh * 0.3, 0), (sh * 0.2, sh * 0.5), (sh * 0.07, sh * 0.92), (0.01, sh)], (sx, y + rnd.uniform(-2, 2), z), (sx, y, z + sh), segs=10)


def windmill_hub(x, y, z, h, r):
    """Where a `windmill_tower`'s sails turn: in front of its cap (the anchor for the sails prop)."""
    return (x, y - r * 0.86, z + h + r * 0.2)


def windmill_tower(P, x, y, z, h, r, body=0x8E8270, body_dk=0x766A5A, cap=0x5E5450, trim=0xE6DECC, dark=0x3E3834, octagon=True,
                   gallery=True, base=None, outline=0.5, sun=False):
    """A tower (smock) mill: on an optional brick `base`, a strongly tapering body (eight-sided, or round), a
    stage gallery round its middle, a door and small windows on the camera face, a boat-shaped cap turned to
    the wind. The sails are a prop (`fauna.windmill_sails`, at `windmill_hub`). Returns the hub point and a
    window point (for a night light)."""
    gb, gd, gc = P.g(body, outline=outline), P.g(dark, outline=0.0, highlight=False), P.g(cap, outline=outline)
    segs = 8 if octagon else 18
    zb = z
    if base is not None:
        zb = z + h * 0.22
        P.g(base, outline=outline).lathe([(0.01, 0), (r * 1.04, 0), (r, h * 0.22), (0.01, h * 0.22)], (x, y, z), (x, y, zb), segs=segs, rot=(0, 0, 22.5))
    if sun:                     # (job 6) the body's facets in three values: lit toward the scene's sun, shaded away (`faceted`)
        from mathutils import Matrix
        ang = [math.radians(22.5 + 360.0 * k / segs) for k in range(segs)]
        rings = [(r * 0.98, zb), (r * 0.9, zb + (z + h - zb) * 0.12), (r * 0.5, z + h)]
        verts, faces = [], []
        for (rr, zz) in rings:
            verts += [(x + math.cos(a) * rr, y + math.sin(a) * rr, zz) for a in ang]
        for j in range(len(rings) - 1):
            faces += [[j * segs + k, j * segs + (k + 1) % segs, (j + 1) * segs + (k + 1) % segs, (j + 1) * segs + k] for k in range(segs)]
        faces += [list(range(segs - 1, -1, -1)), list(range((len(rings) - 1) * segs, len(rings) * segs))]
        faceted(P, body, verts, faces, Matrix.Identity(4), outline=outline)
    else:
        gb.lathe([(0.01, 0), (r * 0.98, 0), (r * 0.9, (z + h - zb) * 0.12), (r * 0.5, z + h - zb), (0.01, z + h - zb)], (x, y, zb), (x, y, z + h), segs=segs,
                 rot=(0, 0, 22.5))
    if gallery:
        gg = P.g(body_dk, outline=0.3)
        zg = z + h * 0.3
        cyl(gg, (x, y, zg), (x, y, zg + 1.6), r * 1.2, bevel=0.3, segs=16)
        for k in range(10):
            a = math.pi * (1.05 + 0.9 * k / 9)
            gg.capsule((x + math.cos(a) * r * 1.18, y + math.sin(a) * r * 1.18, zg + 1.6), (x + math.cos(a) * r * 1.18, y + math.sin(a) * r * 1.18, zg + 6), 0.3)
    gd.slab([(x - r * 0.2, z), (x + r * 0.2, z), (x + r * 0.2, z + h * 0.15), (x - r * 0.2, z + h * 0.15)], y - r * 1.0, 0.8)
    win = None
    for f in (0.5, 0.74):
        rr = r * (0.98 - 0.48 * f)
        zz = z + h * f
        gd.slab([(x - rr * 0.14, zz), (x + rr * 0.14, zz), (x + rr * 0.14, zz + h * 0.06), (x - rr * 0.14, zz + h * 0.06)], y - rr * 0.97, 0.8)
        win = win or (x, y - rr - 1, zz + h * 0.03)
    gc.blob((x, y + r * 0.06, z + h + r * 0.22), (r * 0.58, r * 0.7, r * 0.3), p=2.4, taper=(1.0, 0.7))
    hub = windmill_hub(x, y, z, h, r)
    P.g(trim, outline=0.3).capsule((x, y - r * 0.4, hub[2]), (hub[0], hub[1] + 0.6, hub[2]), r * 0.12)
    note_anchor("mill", hub)
    return hub, win


def stepped_gable_house(P, x, y, z, w, h, steps=4, brick=0x9A6A58, brick_dk=0x7E5648, trim=0xE6DECC, dark=0x3E3834, d=None, yaw=0.0,
                        hoist=True, outline=0.5):
    """A Hanseatic town house or warehouse facing the camera: a tall brick front with a crow-stepped gable,
    pale string courses, rows of dark windows (a loading door stack in the middle with a hoist beam), a deep
    body behind. Returns a window point (for a night light)."""
    gb, gb2, gt, gd = P.g(brick, outline=outline), P.g(brick_dk, outline=0.3), P.g(trim, outline=0.0), P.g(dark, outline=0.0, highlight=False)
    d = d or w * 1.2
    box(gb2, (x, y + d / 2, z + h / 2), (w * 0.48, d / 2, h / 2), p=8, cuts=1, rot=(0, 0, yaw))
    sw, sh = w / (2 * steps + 1), h * 0.11       # one step of the gable: in, then up (mirrored on the left)
    right = [p_ for k in range(steps) for p_ in ((x + w / 2 - (k + 1) * sw, z + h + k * sh), (x + w / 2 - (k + 1) * sw, z + h + (k + 1) * sh))]
    left = [p_ for k in range(steps - 1, -1, -1) for p_ in ((x - w / 2 + (k + 1) * sw, z + h + (k + 1) * sh), (x - w / 2 + (k + 1) * sw, z + h + k * sh))]
    gb.slab([(x - w / 2, z), (x + w / 2, z), (x + w / 2, z + h)] + right + left + [(x - w / 2, z + h)], y, 3.0, rot=(0, 0, yaw), origin=(x, y, 0))
    for zz in (z + h * 0.34, z + h * 0.68):
        gt.slab([(x - w / 2, zz), (x + w / 2, zz), (x + w / 2, zz + 0.9), (x - w / 2, zz + 0.9)], y - 1.7, 0.4, rot=(0, 0, yaw), origin=(x, y, 0))
    cols = max(2, int(w / 7))
    win = None
    for row in range(3):
        zz = z + h * (0.1 + row * 0.3)
        for c in range(cols):
            cx = x - w / 2 + w * (c + 0.5) / cols
            if hoist and c == cols // 2:
                gd.slab([(cx - 1.8, zz), (cx + 1.8, zz), (cx + 1.8, zz + h * 0.2), (cx - 1.8, zz + h * 0.2)], y - 1.8, 0.4, rot=(0, 0, yaw), origin=(x, y, 0))
                continue
            gd.slab([(cx - 1.2, zz + h * 0.04), (cx + 1.2, zz + h * 0.04), (cx + 1.2, zz + h * 0.17), (cx - 1.2, zz + h * 0.17)], y - 1.8, 0.4,
                    rot=(0, 0, yaw), origin=(x, y, 0))
            win = win or (cx, y - 3, zz + h * 0.1)
    if hoist:
        gt2 = P.g(brick_dk, outline=0.2)
        gt2.capsule((x, y - 1, z + h + steps * sh * 0.7), (x, y - 6, z + h + steps * sh * 0.7), 0.6)
    return win


def church(P, x, y, z, nave_w, nave_h, tower_h, stone=0xC8BCA8, stone_dk=0xA89C88, roof=0x6B7682, spire=0x57616D, dark=0x3E3834, yaw=0.0,
           outline=0.5):
    """A church: a long nave with a steep roof, a square west tower with belfry openings, and a tall slender
    spire (four-sided). Returns the spire's tip and a window point."""
    gs, gs2, gr, gp, gd = P.g(stone, outline=outline), P.g(stone_dk, outline=0.3), P.g(roof, outline=0.4), P.g(spire, outline=0.4), P.g(dark, outline=0.0, highlight=False)
    box(gs2, (x + nave_w * 0.6, y + 6, z + nave_h / 2), (nave_w / 2, 9, nave_h / 2), p=8, cuts=1, rot=(0, 0, yaw))
    gable_roof(gr, x + nave_w * 0.6, y + 6, z + nave_h, nave_w, 18, nave_h * 0.7, yaw=yaw)
    tw = nave_h * 0.62
    box(gs, (x, y, z + tower_h / 2), (tw / 2, tw / 2, tower_h / 2), p=8, cuts=2, rot=(0, 0, yaw))
    for zz in (z + tower_h * 0.4, z + tower_h * 0.8):
        gd.slab([(x - tw * 0.14, zz), (x + tw * 0.14, zz), (x + tw * 0.14, zz + tower_h * 0.1), (x - tw * 0.14, zz + tower_h * 0.1)], y - tw / 2 - 0.5, 0.6)
    sh = tower_h * 1.15
    gp.lathe([(0.01, 0), (tw * 0.74, 0), (tw * 0.5, sh * 0.08), (0.4, sh), (0.01, sh * 1.01)], (x, y, z + tower_h), (x, y, z + tower_h + sh), segs=4, rot=(0, 0, 45 + yaw))
    for k in range(3):
        gd.slab([(x + nave_w * 0.25 + k * nave_w * 0.25 - 1.4, z + nave_h * 0.3), (x + nave_w * 0.25 + k * nave_w * 0.25 + 1.4, z + nave_h * 0.3),
                 (x + nave_w * 0.25 + k * nave_w * 0.25 + 1.4, z + nave_h * 0.75), (x + nave_w * 0.25 + k * nave_w * 0.25 - 1.4, z + nave_h * 0.75)], y - 3.4, 0.6)
    return (x, y, z + tower_h + sh), (x + nave_w * 0.5, y - 5, z + nave_h * 0.5)


def stone_lighthouse(P, st, x, y, z, h, stone=0xD6CCB8, band=0x8E6A5A, stone_dk=0xA89C88, glass=0x8EA4A4, dark=0x3E3834, outline=0.4):
    """A stone lighthouse: a tapering round tower with two bands, a gallery, the lantern room and a dark cap,
    small windows; its lamp and a window light at night. Returns the lamp point."""
    gs, gb = P.g(stone, outline=outline), P.g(band, outline=0.3)
    r0, r1 = h * 0.12, h * 0.085
    cyl(gs, (x, y, z), (x, y, z + h), r0, r1, bevel=0.6, segs=18)
    for f in (0.33, 0.68):
        zb = z + h * f
        rr = r0 + (r1 - r0) * f + 0.25
        cyl(gb, (x, y, zb), (x, y, zb + h * 0.08), rr, rr - (r0 - r1) * 0.08, bevel=0.2, segs=18)
    cyl(P.g(stone_dk, outline=0.3), (x, y, z + h - 1), (x, y, z + h + 2.4), r1 * 1.35, bevel=0.3, segs=18)
    cyl(P.g(glass, finish="gloss", outline=0.3), (x, y, z + h + 2.4), (x, y, z + h + h * 0.13), r1 * 0.75, bevel=0.2, segs=14)
    P.g(dark, outline=0.3).lathe([(0.01, 0), (r1 * 0.95, 0), (r1 * 0.8, h * 0.03), (r1 * 0.3, h * 0.08), (0.01, h * 0.1)], (x, y, z + h + h * 0.13),
                                 (x, y, z + h + h * 0.23), segs=14)
    gd = P.g(dark, outline=0.0, highlight=False)
    for f in (0.18, 0.5, 0.82):
        rr = r0 + (r1 - r0) * f
        box(gd, (x, y - rr + 0.3, z + h * f), (1.1, 0.5, 2.2), p=4, cuts=1)
    lamp = (x, y - r1 * 0.5, z + h + h * 0.08)
    st.light(lamp, 6)
    st.light((x, y - r0, z + h * 0.5), 3)
    return lamp


# -- job 6 (owner item 56): buildings that stand true, things on the ground, crowns on branches -------------
# A registry the build's checks read (`scenes/lint.py`): every house, tree and bush a kit builder makes records its base
# point, every building its plan and yaw, every structure a sprite finishes its anchor. `begin_layer` clears it for each
# strip, `begin_scene` the anchors for each scene.
REG = {"layer": None, "bases": [], "buildings": [], "anchors": [], "builds": [], "grounds": []}
SCENE_ANCHORS = []
_PLANTED = [0]


def begin_layer(layer):
    REG.update(layer=layer, bases=[], buildings=[], anchors=[], builds=[], grounds=[])


def begin_scene():
    del SCENE_ANCHORS[:]
    WATER.clear()
    del FALLS[:]


class planted:
    """`with kit.planted():` marks the trees, bushes and houses built inside as a planted row (an avenue along a canal,
    an orchard, a vineyard): even steps are meant there, so the clone check leaves them out."""

    def __enter__(self):
        _PLANTED[0] += 1

    def __exit__(self, *exc):
        _PLANTED[0] -= 1


def note_base(kind, x, y, z, size=0.0, row=False, top=None):
    """Records a placed thing's base for the checks: the footing's foot `z` and the floor `top` (for a house on a
    footing; a tree's or bush's base is both), its kind and size (the clone check groups equal ones)."""
    REG["bases"].append((kind, float(x), float(y), float(z), float(z if top is None else top)))
    if not row and not _PLANTED[0]:
        REG["builds"].append((kind, round(float(size) / 4.0), float(x), float(y)))


def note_building(x, y, z, w, d, yaw, landmark=False):
    REG["buildings"].append((float(x), float(y), float(z), float(w), float(d), float(yaw), bool(landmark)))


WATER = {}
FALLS = []


def note_fall(lip, source):
    """A waterfall's (or an icefall's) lip and the point its feeding stream or snowfield comes from (None: nothing feeds
    it, which the build's checks fail)."""
    FALLS.append((REG["layer"], tuple(lip), None if source is None else tuple(source)))


def note_water(color, frames):
    """Registers a strip's open water (its colour) and the path sprites that sail on it (their frames' names start with
    one of `frames`): the build's lane check samples the rendered strip under their waterlines (scenes/lint.py, 6)."""
    WATER.setdefault(REG["layer"], []).append((color, tuple(frames)))


def note_anchor(kind, p):
    """A point a sprite must finish (a mill's hub: its sails; a crownless palm trunk's top: its crown), in 3D."""
    a = (kind, REG["layer"], tuple(float(v) for v in p))
    REG["anchors"].append(a)
    SCENE_ANCHORS.append(a)


def _shade(c, k):
    r, g, b = (c >> 16) & 255, (c >> 8) & 255, c & 255
    return (int(r * k) << 16) | (int(g * k) << 8) | int(b * k)


def hip_roof(g, x, y, z, w, d, rh, oh=1.2, yaw=0.0):
    """A hipped roof over a w x d plan at height z: its eaves a true rectangle round the walls (`oh` past them), a
    straight ridge along the longer side, four planes; a square plan makes a pyramid. (A four-segment lathe with a
    squash, which this replaces, came out a rhombus over rectangular walls: the crooked roofs.)"""
    from mathutils import Matrix
    W, D = w / 2 + oh, d / 2 + oh
    a, b, c, e = (-W, -D, 0.0), (W, -D, 0.0), (W, D, 0.0), (-W, D, 0.0)
    if abs(W - D) < 1e-3:
        verts = [a, b, c, e, (0.0, 0.0, rh)]
        faces = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]]
    elif W > D:
        r = W - D
        verts = [a, b, c, e, (-r, 0.0, rh), (r, 0.0, rh)]
        faces = [[0, 1, 5, 4], [2, 3, 4, 5], [3, 0, 4], [1, 2, 5], [3, 2, 1, 0]]
    else:
        r = D - W
        verts = [a, b, c, e, (0.0, -r, rh), (0.0, r, rh)]
        faces = [[0, 1, 4], [1, 2, 5, 4], [2, 3, 5], [3, 0, 4, 5], [3, 2, 1, 0]]
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z")
    g._add(verts, faces, m, smooth=False)
    return g


def pyramid_roof(g, x, y, z, s, rh, oh=1.2, yaw=0.0):
    """A square pyramid roof (a stolp farm, a hay barrack, a tower's cap) aligned with its walls."""
    return hip_roof(g, x, y, z, s, s, rh, oh=oh, yaw=yaw)


def spire_cap(g, x, y, z, s, h, yaw=0.0):
    """A four-sided spire on a square tower of side s, its base on the tower's walls (not turned 45 degrees off
    them, as a bare four-segment lathe sits)."""
    return hip_roof(g, x, y, z, s, s, h, oh=0.4, yaw=yaw)


def house(P, x, y, z, w, d, h, wall=0xD8D0BE, roof_color=0x6E6A70, roof="gable", rh=None, yaw=0.0, along_x=True,
          base=None, dark=0x3E3834, trim=None, door=True, windows=2, chimney=None, footing=None, oh=1.2, outline=0.5,
          seed=0, landmark=False, _row=False):
    """A house that stands true: walls on a footing down to the lowest ground under them (`footing`), the roof's
    eaves on the wall top by construction ("gable", "hip", "pyramid" or "flat"), a door and windows on the camera
    face, a chimney that stands on the roof. One yaw for walls, roof and openings. Returns (a window point for a
    night light, the chimney's top or None)."""
    rnd = random.Random(seed)
    at = lambda lx, ly: _at(x, y, lx, ly, yaw)  # noqa: E731
    gw = P.g(wall, outline=outline)
    if footing is not None and footing < z - 0.4:
        box(P.g(base if base is not None else _shade(wall, 0.78), outline=outline), (x, y, (footing + z) / 2 + 0.4),
            (w / 2 + 0.6, d / 2 + 0.6, (z - footing) / 2 + 0.4), p=6, cuts=1, rot=(0, 0, yaw))
    box(gw, (x, y, z + h / 2), (w / 2, d / 2, h / 2), p=8, cuts=2, rot=(0, 0, yaw))
    rz = z + h
    gr = P.g(roof_color, outline=outline)
    if rh is None:
        rh = (min(w, d) if roof != "flat" else 0) * (0.55 if roof == "gable" else 0.45)
    if roof == "gable":
        gable_roof(gr, x, y, rz - 0.3, w, d, rh, oh=oh, yaw=yaw, along_x=along_x)
    elif roof == "hip":
        hip_roof(gr, x, y, rz - 0.3, w, d, rh, oh=oh, yaw=yaw)
    elif roof == "pyramid":
        s = max(w, d)
        hip_roof(gr, x, y, rz - 0.3, s, s, rh, oh=oh, yaw=yaw)
    else:
        box(gr, (x, y, rz + 0.9), (w / 2 + 0.6, d / 2 + 0.6, 1.0), p=6, cuts=1, rot=(0, 0, yaw))
        rh = 1.8
    # openings by storeys (about 12 lu each) on the camera face: a door on the ground floor, windows over each other
    gd = P.g(dark, outline=0.0, highlight=False)
    fy = -d / 2 - 0.35
    storeys = max(1, int(round(h / 12.0)))
    sh = h / storeys
    cols = max(1, windows)
    door_col = rnd.randrange(cols) if door else None
    win = None
    for s_ in range(storeys):
        for c in range(cols):
            lx = (c - (cols - 1) / 2) * (w * 0.78 / cols)
            px, py = at(lx, fy)
            if s_ == 0 and c == door_col:
                box(gd, (px, py, z + sh * 0.37), (min(2.4, w * 0.09), 0.4, sh * 0.37), p=5, cuts=1, rot=(0, 0, yaw))
                continue
            wz = z + sh * (s_ + 0.56)
            box(gd, (px, py, wz), (min(2.0, w * 0.07), 0.4, sh * 0.21), p=5, cuts=1, rot=(0, 0, yaw))
            if trim is not None:
                box(P.g(trim, outline=0.0), (px, py - 0.2, wz - sh * 0.24), (min(2.5, w * 0.09), 0.5, 0.5), p=4, cuts=1, rot=(0, 0, yaw))
            if s_ == storeys - 1 or win is None:
                win = (px, py - 0.5, wz)
    top = None
    if chimney is not None and roof != "flat":
        cx_, cy_ = at(w * 0.28, d * 0.12)
        ch = rh * 0.75 + 3.0
        box(P.g(chimney, outline=outline), (cx_, cy_, rz + ch / 2 - 1.0), (1.8, 1.8, ch / 2 + 1.0), p=6, cuts=1, rot=(0, 0, yaw))
        top = (cx_, cy_, rz + ch)
    note_building(x, y, z, w, d, yaw, landmark)
    note_base("house", x, y, footing if footing is not None else z, max(w, h), row=_row, top=z)
    return win, top


def street(P, x0, x1, y, ground, widths=(20.0, 32.0), heights=(18.0, 30.0), d=20.0, yaw=0.0, roofs=("gable",),
           walls=(0xD8D0BE,), roof_colors=(0x6E6A70,), seed=0, every=None, max_footing=8.0, **kw):
    """Houses side by side along a street from x0 to x1 at depth y: one yaw for the whole row, party walls touching (no
    gaps, no overlaps), each house its own width, height, roof and colour, each standing on the ground under it with a
    footing down to its lowest corner (`ground` is a callable (x, y) -> z or None; None skips the plot, and so does a
    plot whose corners differ by more than `max_footing`). `every` is called with each house's (window, chimney top).
    Returns the houses' window points."""
    rnd = random.Random(seed)
    ca, sa = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    s, wins, k = 0.0, [], 0
    L = x1 - x0
    while s < L:
        w = rnd.uniform(*widths)
        if s + w > L:
            break
        cx, cy = x0 + (s + w / 2) * ca, y + (s + w / 2) * sa
        corners = [(cx + lx * ca - ly * sa, cy + lx * sa + ly * ca) for lx in (-w / 2, w / 2) for ly in (-d / 2, d / 2)]
        zs = [ground(px, py) for px, py in corners]
        if any(zz is None for zz in zs) or max(zs) - min(zs) > max_footing:   # no plot over water or on a cliff edge
            s += w
            continue
        zt, zb = max(zs), min(zs)
        h = rnd.uniform(*heights)
        res = house(P, cx, cy, zt, w, d, h, wall=walls[k % len(walls)] if len(walls) < 3 else rnd.choice(walls),
                    roof_color=rnd.choice(roof_colors), roof=rnd.choice(roofs), yaw=yaw, footing=zb - 0.5 if zt - zb > 0.4 else None,
                    seed=seed * 31 + k, _row=True, **kw)
        if res[0]:
            wins.append(res[0])
        if every:
            every(res)
        s += w
        k += 1
    REG["builds"].append(("street", round(L / 40.0), float(x0), float(y)))
    return wins


class Ground:
    """The ground under a strip's things: a BVH of the given groups' faces. `z(x, y)` is the height of the surface
    under a point (a ray straight down), None where nothing is under it (the sea, the sky): every scattered tree, bush,
    rock and house stands on it, or is not placed."""

    def __init__(self, *groups, top=4000.0):
        from mathutils.bvhtree import BVHTree
        self.top = top
        self.trees = []
        for g in groups:
            if g is not None and len(g.bm.faces):
                g.bm.verts.ensure_lookup_table()
                g.bm.faces.ensure_lookup_table()
                self.trees.append(BVHTree.FromBMesh(g.bm))
        REG["grounds"].append(self)

    def z(self, x, y):
        from mathutils import Vector
        best = None
        for t in self.trees:
            hit = t.ray_cast(Vector((x, y, self.top)), Vector((0.0, 0.0, -1.0)))
            if hit[0] is not None and (best is None or hit[0].z > best):
                best = hit[0].z
        return best

    __call__ = z

    def at(self, x, y, default):
        """The ground's height under (x, y), or `default` where nothing is under it."""
        zz = self.z(x, y)
        return default if zz is None else zz


def footprint_z(ground, x, y, w, d, yaw=0.0):
    """The ground under a w x d plan: (the highest corner, the lowest corner), or None where a corner is over nothing.
    A building stands its floor on the first and its footing on the second."""
    zs = []
    for lx in (-w / 2, 0.0, w / 2):
        for ly in (-d / 2, d / 2):
            px, py = _at(x, y, lx, ly, yaw)
            zz = ground(px, py)
            if zz is None:
                return None
            zs.append(zz)
    return max(zs), min(zs)


def wall_on(g, ground, x0, x1, y, h=4.0, seed=0, block=8.0):
    """A dry-stone field wall that follows the ground from x0 to x1 at depth y (coursed stones and a cope, each stone on
    the ground under it); breaks where the ground does."""
    _coursed(g, x0, x1, y, lambda x: (None if ground(x, y) is None else ground(x, y) - h * 0.1), h, random.Random(seed), block, seed)
    return g


def hedge(g, g_foot, x0, x1, y, zf, h=8.0, seed=0, gate=False, depth=7.0, spill=0.0, g_spill=None, tall=True):
    """(job 6, the review: lobes and clumps in a line read as pills and beads) a hedge or a planted bed as one band from
    x0 to x1 at depth y on the ground `zf(x, y)` (-> z): a flat-sided mass `h` high whose top edge wanders and breaks
    (with `tall`, one taller bush stands out of it), its foot in shade (`g_foot`, None: no shade), a gap for a gate in
    a long one (`gate`). `spill` > 0: the planting spills over the bed's front edge and hangs that far down its face (a
    terrace's planting, in `g_spill` or `g`), its lower edge ragged. The Star Fort's hedges, as a kit piece."""
    rh = random.Random(seed)
    gx = x0 + (x1 - x0) * rh.uniform(0.3, 0.7) if gate and x1 - x0 > 140 else None
    runs = [(x0, gx - 5), (gx + 5, x1)] if gx is not None else [(x0, x1)]
    for (ra, rb) in runs:
        n = max(3, int((rb - ra) / 3.0))
        xs = [ra + (rb - ra) * i / n for i in range(n + 1)]
        ph, tx = rh.uniform(0, 6.28), rh.uniform(ra + 10, rb - 10) if rb - ra > 24 else None
        top = [zf(x, y) - 1.0 + h + 0.2 * h * math.sin(x * 0.21 + ph) + 0.12 * h * math.sin(x * 0.53 + ph * 2)
               + (0.6 * h * max(0.0, 1.0 - abs(x - tx) / 7.0) if (tall and tx is not None) else 0.0) for x in xs]
        top[0] -= 0.3 * h
        top[-1] -= 0.3 * h
        pts = [(xs[0], zf(xs[0], y) - 3.0), (xs[-1], zf(xs[-1], y) - 3.0)] + [(x, z) for x, z in zip(reversed(xs), reversed(top))]
        g.slab(pts, y, depth)
        if g_foot is not None:
            foot = [(xs[0], zf(xs[0], y) - 3.0), (xs[-1], zf(xs[-1], y) - 3.0)] + [(x, zf(x, y) + 0.28 * h) for x in reversed(xs)]
            g_foot.slab(foot, y - depth / 2 - 0.1, 0.6)
        if spill > 0.0:                                   # the planting hanging over the front edge, its lower edge ragged
            ys = y - depth / 2 - 0.6                      # (a wandering edge, not a periodic one: a sine read as icing drips)
            v, low = rh.uniform(0.4, 0.9), []
            for i, x in enumerate(xs):
                v = min(1.0, max(0.25, v + rh.uniform(-0.22, 0.22)))
                low.append(zf(x, y) - spill * v * (0.4 if i in (0, n) else 1.0))
            pts = [(x, zf(x, y) + 1.0) for x in xs] + [(x, z) for x, z in zip(reversed(xs), reversed(low))]
            (g_spill if g_spill is not None else g).slab(pts, ys, 1.0)
    return g


def scatter(x0, x1, y0, y1, n, seed=0, clusters=None, gap=8.0, spread=None):
    """Points for a scatter in clusters with open ground between them (no row at even steps): `n` points about
    `clusters` centres along x, none closer than `gap` to another, depth spread over [y0, y1]. Returns [(x, y)]."""
    rnd = random.Random(seed)
    k = clusters or max(1, n // 5)
    centres = sorted(rnd.uniform(x0, x1) for _ in range(k))
    sd = spread or max(gap, (x1 - x0) / (k * 7.0))
    pts, tries = [], 0
    while len(pts) < n and tries < n * 60:
        tries += 1
        x = rnd.choice(centres) + rnd.gauss(0.0, sd)
        y = rnd.uniform(y0, y1)
        if not x0 <= x <= x1 or any((x - px) ** 2 + ((y - py) * 0.5) ** 2 < gap * gap for px, py in pts):
            continue
        pts.append((x, y))
    return pts


TREE_PRESETS = {
    # trunk: share of the height to the crown's base; limbs: count; spread: half the fan (degrees from upright); reach:
    # limb length (share of h); clump: clump radius (share of h); flat: clump height/width; umbrella: tips level at
    # `crown` of the height (a flat-topped canopy); top: a leader clump over the trunk
    "broadleaf": dict(trunk=0.42, limbs=5, spread=62, reach=0.3, clump=0.17, flat=0.8, top=True),
    "oak": dict(trunk=0.34, limbs=6, spread=78, reach=0.38, clump=0.17, flat=0.72, top=True, gnarl=0.12),
    "plane": dict(trunk=0.4, limbs=6, spread=70, reach=0.36, clump=0.16, flat=0.7, top=True, gnarl=0.06),
    "olive": dict(trunk=0.3, limbs=5, spread=70, reach=0.38, clump=0.17, flat=0.78, top=True, gnarl=0.2, sub=True),
    "stone_pine": dict(trunk=0.66, limbs=7, spread=64, reach=0.36, clump=0.17, flat=0.4, top=True, umbrella=0.9),
    "scots_pine": dict(trunk=0.56, limbs=7, spread=70, reach=0.28, clump=0.14, flat=0.42, top=True, broken=True, gnarl=0.08),
    "rain_tree": dict(trunk=0.4, limbs=6, spread=82, reach=0.52, clump=0.16, flat=0.38, top=True, umbrella=0.82),
    "hawthorn": dict(trunk=0.28, limbs=8, spread=46, reach=0.46, clump=0.11, flat=0.8, top=True, gnarl=0.16, wind=1.0, sub=True),
    "willow": dict(trunk=0.32, limbs=7, spread=74, reach=0.42, clump=0.15, flat=0.95, top=True, gnarl=0.12, sub=True),
    "linden": dict(trunk=0.34, limbs=6, spread=36, reach=0.4, clump=0.17, flat=1.05, top=True),
}


def tree(gt, gl, gl2, x, y, z, h, preset="broadleaf", seed=0, lean=0.0, width=1.0, gt2=None):
    """A tree grown from its trunk: limbs leave the upper trunk and end inside foliage clumps centred on their tips
    (sub-clumps along the outer limb for olives and hawthorns), so no clump floats and no limb ends in the air.
    Presets: TREE_PRESETS (broadleaf, oak, plane, olive, stone pine, Scots pine with its broken crown, rain tree,
    wind-bent hawthorn, white willow, linden). `width` widens the fan, `lean` leans the trunk (a share of its height), `gt2` colours the
    upper trunk (the Scots pine's orange bark). Returns the crown's top point."""
    pr = TREE_PRESETS[preset]
    rnd = random.Random(seed)
    wind = pr.get("wind", 0.0)
    th = h * pr["trunk"]
    r0 = max(1.0, h * 0.04)
    # the trunk: two capsules with a kink (gnarl) toward the lean
    pts = [(x, y, z)]
    for t in (0.5, 1.0):
        g_ = pr.get("gnarl", 0.0) * h * rnd.uniform(-1, 1) * (1 - t * 0.5)
        pts.append((x + lean * th * t + g_ + wind * h * 0.18 * t * t, y, z + th * t))
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        (gt2 if (gt2 is not None and i == 1) else gt).capsule(a, b, r0 * (1.0 - 0.2 * i), r0 * (0.8 - 0.2 * i))
    tx, _, tz = pts[-1]

    def on_trunk(f):
        a, b, t = (pts[0], pts[1], f / 0.5) if f <= 0.5 else (pts[1], pts[2], (f - 0.5) / 0.5)
        return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

    clumps = []
    n = pr["limbs"]
    for k in range(n):
        t = (k + 0.5) / n
        a = math.radians((-pr["spread"] + 2 * pr["spread"] * t) * width + rnd.uniform(-7, 7) + wind * 32)
        bx, _, bz = on_trunk(rnd.uniform(0.72, 1.0))
        L = h * pr["reach"] * rnd.uniform(0.82, 1.15) * (1.0 + 0.4 * wind * (math.sin(a) > 0))
        tip_x = bx + math.sin(a) * L
        if pr.get("umbrella"):
            tip_z = z + h * pr["umbrella"] * rnd.uniform(0.95, 1.04) - h * pr["clump"] * 0.3
        else:
            tip_z = bz + math.cos(a) * L * (0.75 if wind else 1.0)
        tip = (tip_x, y + rnd.uniform(-1.0, 1.0) * h * 0.05, tip_z)
        glimb = gt2 if gt2 is not None else gt
        if h > 70 and not pr.get("umbrella"):
            # a big tree's limb forks two thirds out into two shoots, each ending in a smaller leaf mass, so the crown
            # reads as many masses on its branches rather than a few big balls
            fk = (bx + (tip[0] - bx) * 0.62, tip[1], bz + (tip[2] - bz) * 0.62)
            glimb.capsule((bx, y, bz), fk, r0 * 0.5, r0 * 0.3)
            L2 = L * 0.48
            for sgn in (-1, 1):
                a2 = a + math.radians(sgn * rnd.uniform(18, 32))
                tip2 = (fk[0] + math.sin(a2) * L2, fk[1] + rnd.uniform(-1, 1) * h * 0.05, fk[2] + math.cos(a2) * L2 * (0.75 if wind else 1.0))
                glimb.capsule(fk, tip2, r0 * 0.3, r0 * 0.14)
                clumps.append((tip2, 0.72))
            clumps.append((fk, 0.62))
        else:
            glimb.capsule((bx, y, bz), tip, r0 * 0.5, r0 * 0.22)
            clumps.append((tip, 1.0))
        if pr.get("sub"):
            mid = (bx + (tip[0] - bx) * 0.55, y + (tip[1] - y) * 0.55, bz + (tip[2] - bz) * 0.55)
            clumps.append((mid, 0.7))
    if pr.get("top") and not (pr.get("broken") and rnd.random() < 0.5):
        lead = (tx + wind * h * 0.1, y, z + h * (pr.get("umbrella") or 0.92) - h * pr["clump"] * 0.4)
        (gt2 if gt2 is not None else gt).capsule((tx, y, tz), lead, r0 * 0.5, r0 * 0.25)
        clumps.append((lead, 1.1))
    if pr.get("broken"):            # an old pine's crown: plates with gaps where a limb has lost its foliage
        clumps = [c for i, c in enumerate(clumps) if i % 4 != 2] or clumps
    topz = 0.0
    gl.bm.verts.ensure_lookup_table()
    gl2.bm.verts.ensure_lookup_table()
    n1, n2 = len(gl.bm.verts), len(gl2.bm.verts)
    if len(clumps) > 3 and not (pr.get("umbrella") or pr.get("broken")):
        # the crown's body: one mass in the darker tone through the clumps' middle, so the clumps read as the lobes of one
        # crown (lit bumps on its edge), not as balls (job 6)
        xs, zs = [c[0][0] for c in clumps], [c[0][2] for c in clumps]
        cr = h * pr["clump"]
        rx, rz = (max(xs) - min(xs)) / 2 * 0.74 + cr * 0.2, (max(zs) - min(zs)) / 2 * 0.7 + cr * pr["flat"] * 0.25
        gl2.blob(((min(xs) + max(xs)) / 2, y + h * 0.03, (min(zs) + max(zs)) / 2 - cr * 0.1), (rx, rx * 0.6, rz), p=2.2, cuts=4)
    for k, (c, s) in enumerate(clumps):
        rx = h * pr["clump"] * rnd.uniform(0.85, 1.15) * s
        (gl if k % 2 else gl2).blob(c, (rx * (1.0 + wind * 0.4), rx * 0.72, rx * pr["flat"]), p=2.0, cuts=3)
        topz = max(topz, c[2] + rx * pr["flat"])
    cz = z + h * 0.75
    _jitter(gl, n1, (x, y, cz), 0.07, seed, 0.25 / max(1.0, h * 0.02))
    if gl2 is not gl:
        _jitter(gl2, n2, (x, y, cz), 0.07, seed + 1, 0.25 / max(1.0, h * 0.02))
    note_base("tree:" + preset, x, y, z, h)
    return (x, y, topz)


def city_tree(gt, gbark, gl, gdk, x, y, z, h, species="plane", seed=0, lean=0.0, width=1.0):
    """(job 6, the review: at a near frame the preset crowns read as clouds of spheres, each clump outlined) a street tree
    for a near frame, blocked in the way a painter blocks one: one crown mass with a few big lobes sunk deep into it, all
    one mesh, so the outline runs round the crown's outer edge only and the sun models the lobes; two or three dark
    openings low in the crown where the limbs show; under it the trunk and the limbs that carry it. `species` 'plane' (a
    tall clean trunk with the plane's flaking, mottled bark, a broad crown leaning a little off its trunk) or 'linden' (a
    shorter trunk, an upright ovate crown). `gbark` the plane's pale bark patches; `gdk` the openings. Returns the
    crown's top point."""
    rnd = random.Random(seed)
    plane = species == "plane"
    th, cw, chh, cz = (0.44, 0.36, 0.25, 0.7) if plane else (0.32, 0.27, 0.34, 0.64)
    cw *= width
    r0 = max(1.2, h * 0.034)
    tx = x + lean * h * th
    gt.capsule((x, y, z - 1.0), (tx, y, z + h * th), r0, r0 * 0.8)
    gt.blob((x, y, z + 0.4), (r0 * 1.5, r0 * 1.15, r0 * 0.55), p=2.2, cuts=2)          # the root flare
    if plane and gbark is not None:                     # flakes of old bark gone, the paler under-bark in a few long patches
        # (round 2: six small pale dots read as a dotted stick at 1x) three, long, soft-edged, a step from the bark's tone
        for k in range(3):
            f = 0.18 + 0.64 * (k + rnd.uniform(0.2, 0.8)) / 3
            a = -math.pi / 2 + rnd.uniform(-0.6, 0.6)
            gbark.blob((x + (tx - x) * f + math.cos(a) * r0 * 0.78, y + math.sin(a) * r0 * 0.78, z + h * th * f),
                       (r0 * rnd.uniform(0.5, 0.7), r0 * 0.32, r0 * rnd.uniform(1.4, 2.2)), p=2.0, cuts=2)
    top = (tx, y, z + h * th)
    ccx = tx + rnd.uniform(-0.04, 0.04) * h
    ccz = z + h * cz
    rx, rz = h * cw, h * chh
    ry = rx * 0.6
    n = 4 if plane else 3
    tips = []
    for k in range(n):                                  # the limbs, each forking once, into the crown's lower half
        a = math.radians((-1 + 2 * (k + 0.5) / n) * (46 if plane else 28) + rnd.uniform(-7, 7))
        L = h * rnd.uniform(0.22, 0.3)
        tip = (tx + math.sin(a) * L, y + rnd.uniform(-1.5, 1.5), top[2] + math.cos(a) * L)
        gt.capsule(top, tip, r0 * 0.58, r0 * 0.34)
        a2 = a + math.radians(rnd.choice((-1, 1)) * rnd.uniform(16, 28))
        tip2 = (tip[0] + math.sin(a2) * L * 0.45, tip[1], tip[2] + math.cos(a2) * L * 0.45)
        gt.capsule(tip, tip2, r0 * 0.34, r0 * 0.2)
        tips.append(tip)
    # the crown: one body and four or five big lobes sunk into it round the top and the sides, of their own sizes, at
    # uneven angles (never under it: the underside stays one flat-ish shaded mass)
    # (the first render: lobes standing in front of the body drew their outlines across the crown, balls again) the
    # lobes sit behind the body's middle, so the body covers them where they overlap it: only their bumps on the rim
    # show, and the outline runs round the crown's edge
    rock(gl, (ccx, y + 2.0, ccz), (rx * 0.9, ry * 0.9, rz * 0.88), seed=seed, jag=0.1, p=2.0, cuts=5, freq=1.4 / rz)
    m = 5 if plane else 4
    angs = sorted(rnd.uniform(-1.0, 1.0) for _ in range(m))
    for k, u in enumerate(angs):
        a = u * math.radians(105)                       # from straight up; the lobes reach down the sides, not under
        s = h * rnd.uniform(0.12, 0.17) * (1.0 if plane else 0.9)
        ex, ez = math.sin(a) * (rx - s * 0.6), math.cos(a) * (rz - s * 0.55)
        rnd.uniform(-1.0, 1.0)
        rock(gl, (ccx + ex, y + 2.0 + ry * 0.3, ccz + ez), (s * 1.12, s * 0.8, s * 0.86), seed=seed * 13 + k, jag=0.14, p=2.0, cuts=4,
             freq=1.8 / s)
    # dark openings low in the crown where it parts and the limbs show through (no outline, sunk in)
    if gdk is not None:
        # (round 2: a row of identical dark ovals) one or two gaps of their own sizes and shapes at different heights,
        # ragged, where the crown parts over a limb
        for k, (fu, fh, sw, sh) in enumerate(((-0.42, -0.24, 0.075, 0.05), (0.34, -0.5, 0.045, 0.03))[:2 if plane else 1]):
            ox = ccx + fu * rx + rnd.uniform(-0.05, 0.05) * rx
            oz = ccz + fh * rz
            fx, fz = (ox - ccx) / (rx * 0.9), (oz - ccz) / (rz * 0.88)
            oy = y + 2.0 - ry * 0.9 * math.sqrt(max(0.05, 1.0 - fx * fx - fz * fz)) - 0.6    # on the body's front face
            rock(gdk, (ox, oy, oz), (h * sw * rnd.uniform(0.85, 1.2), 1.0, h * sh * rnd.uniform(0.8, 1.3)), seed=seed * 7 + k, jag=0.38, p=1.8, cuts=3,
                 rot=(0, rnd.uniform(-25, 25), 0))
    note_base("tree:" + species, x, y, z, h)
    return (ccx, y, ccz + rz)


def windswept(gt, gl, gl2, x, y, z, h, seed=0, side=1):
    """A wind-shorn tree (job 6: the moor's hawthorn): a trunk leaning with the wind, a low dense crown streaming to the lee
    as one sheared wedge, rising from the windward side, small lumps along its top and lee edge, bare twigs on its
    windward edge (round pads on limbs read as a bonsai). `side` is the lee (+1 right)."""
    rnd = random.Random(seed)
    s = side
    base, top = (x, y, z), (x + s * h * 0.32, y, z + h * 0.42)
    mid_ = (x + s * h * 0.12 + rnd.uniform(-1, 1) * h * 0.03, y, z + h * 0.22)
    gt.capsule(base, mid_, h * 0.06, h * 0.05)
    gt.capsule(mid_, top, h * 0.05, h * 0.035)
    for k in range(4):                                                  # limbs out into the crown, toward the lee
        a = math.radians(rnd.uniform(40, 80)) * s
        L = h * rnd.uniform(0.22, 0.36)
        f = rnd.uniform(0.5, 1.0)
        p0 = (mid_[0] + (top[0] - mid_[0]) * f, y, mid_[2] + (top[2] - mid_[2]) * f)
        gt.capsule(p0, (p0[0] + math.sin(a) * L, y + rnd.uniform(-1, 1) * h * 0.04, p0[2] + math.cos(a) * L * 0.4), h * 0.022, h * 0.012)
    cx, cz = x + s * h * 0.42, z + h * 0.56
    gl2.blob((cx, y, cz), (h * 0.5, h * 0.24, h * 0.17), p=2.4, cuts=4, rot=(0, -9 * s, 0), taper=(1.0, 0.86))
    gl.bm.verts.ensure_lookup_table()
    n0 = len(gl.bm.verts)
    for k in range(14):                                                 # lumps along the top and the lee edge
        t = rnd.uniform(-0.75, 1.0)
        lx = cx + s * t * h * 0.42
        lz = cz + h * (0.12 + 0.05 * t) - abs(t) ** 2 * h * 0.08
        r = h * rnd.uniform(0.06, 0.1)
        gl.blob((lx, y - h * rnd.uniform(0.04, 0.12), lz), (r * 1.3, r * 0.9, r * 0.8), p=2.0, cuts=2)
    _jitter(gl, n0, (cx, y, cz), 0.06, seed, 0.3 / max(1.0, h * 0.02))
    for k in range(9):                                                  # bare twigs on the windward edge
        a = math.radians(rnd.uniform(-40, 40))
        p0 = (cx - s * h * rnd.uniform(0.32, 0.46), y + rnd.uniform(-1, 1) * h * 0.08, cz + math.sin(a) * h * 0.08)
        gt.capsule(p0, (p0[0] - s * h * rnd.uniform(0.04, 0.09), p0[1], p0[2] + math.sin(a) * h * 0.05), h * 0.006, h * 0.003)
    note_base("tree:windswept", x, y, z, h)
    return (cx, y, cz + h * 0.2)


def _register_builders():
    """Records the base of the kit's older builders for the checks (job 6), without changing what they draw; a building
    builder takes `landmark=True` (a building that may turn on its own in a row)."""
    import functools
    import inspect
    g = globals()

    def wrap(name, kind, size_arg, building=False):
        fn = g[name]
        sig = inspect.signature(fn)

        @functools.wraps(fn)
        def inner(*a, **k):
            landmark = k.pop("landmark", False)
            b = sig.bind(*a, **k)
            b.apply_defaults()
            ar = b.arguments
            out = fn(*a, **k)
            size = ar.get(size_arg, 0.0) or 0.0
            if building:                # one build is one width and one height (a row of one width, each its own height, is no clone)
                size = round(size) * 100 + round(float(ar.get("h", ar.get("h1", 0.0)) or 0.0) / 4.0)
            note_base(kind, ar["x"], ar["y"], ar.get("z", 0.0), size)
            if building:
                note_building(ar["x"], ar["y"], ar.get("z", 0.0), ar.get("w", 0.0), ar.get("d", 0.0) or ar.get("w", 0.0), ar.get("yaw", 0.0) or 0.0,
                              landmark)
            return out
        g[name] = inner

    for name, kind, size_arg in (("round_bush", "bush", "r"), ("broadleaf", "broadleaf", "h"), ("spruce", "spruce", "h"),
                                 ("cypress", "cypress", "h"), ("olive", "olive", "s"), ("palm", "palm", "h"), ("birch", "birch", "h"),
                                 ("acacia", "acacia", "h"), ("baobab", "baobab", "h")):
        wrap(name, kind, size_arg)
    for name in ("cube_house", "timber_house", "stepped_gable_house", "warehouse", "setback_tower"):
        wrap(name, "house", "w", building=True)


_register_builders()


# -- job 6, the polder's lessons: terrain as one sheet, roofs and facets in three values ----------------------------
def terrain(g, x0, x1, y0, y1, fz, step_x=10.0, step_y=4.0, skirt=24.0):
    """A ground sheet z = fz(x, y) over [x0, x1] x [y0, y1], smooth shaded, with skirts down from its front and back
    edges (no gap shows under it): one continuous bank in place of a row of cushions (rounded boxes side by side read
    as clones, with a seam at every join)."""
    from mathutils import Matrix
    nx = max(2, int(math.ceil((x1 - x0) / step_x)) + 1)
    ny = max(2, int(math.ceil((y1 - y0) / step_y)) + 1)
    xs = [x0 + (x1 - x0) * i / (nx - 1) for i in range(nx)]
    ys = [y0 + (y1 - y0) * j / (ny - 1) for j in range(ny)]
    verts, faces = [], []
    for j, y in enumerate(ys):
        for x in xs:
            verts.append((x, y, fz(x, y)))
    idx = lambda i, j: j * nx + i  # noqa: E731
    for j in range(ny - 1):
        for i in range(nx - 1):
            faces.append([idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)])
    base = len(verts)
    for k, j in enumerate((0, ny - 1)):              # the skirts: the edge row dropped by `skirt`
        for i in range(nx):
            x, y, z = verts[idx(i, j)]
            verts.append((x, y, z - skirt))
        for i in range(nx - 1):
            a, b = idx(i, j), idx(i + 1, j)
            c, d = base + k * nx + i + 1, base + k * nx + i
            faces.append([b, a, d, c] if j == 0 else [a, b, c, d])
    g._add(verts, faces, Matrix.Identity(4), smooth=True)
    return g


def terrain_split(groups, x0, x1, y0, y1, fz, pick, step_x=6.0, step_y=5.0, skirt=24.0):
    """(job 6, the audit: sand and grass lumps butting with a straight seam) one ground sheet as `terrain`, its faces
    shared out among `groups` by `pick(x, y)` (an index) at each face's centre: a dune running into the grass along a
    ragged edge, on one continuous surface (the edge's steps lie across the depth, which the camera foreshortens to a
    fringe). The skirts take the colour of the face above them."""
    from mathutils import Matrix
    nx = max(2, int(math.ceil((x1 - x0) / step_x)) + 1)
    ny = max(2, int(math.ceil((y1 - y0) / step_y)) + 1)
    xs = [x0 + (x1 - x0) * i / (nx - 1) for i in range(nx)]
    ys = [y0 + (y1 - y0) * j / (ny - 1) for j in range(ny)]
    quads = {k: [] for k in range(len(groups))}
    for j in range(ny - 1):
        for i in range(nx - 1):
            k = pick((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)
            quads[k].append(((xs[i], ys[j]), (xs[i + 1], ys[j]), (xs[i + 1], ys[j + 1]), (xs[i], ys[j + 1])))
            if j in (0, ny - 2):                       # the skirt under this edge face
                yy = ys[0] if j == 0 else ys[-1]
                quads[k].append(("skirt", xs[i], xs[i + 1], yy, j == 0))
    for k, g in enumerate(groups):
        verts, faces, index = [], [], {}

        def vid(p):
            if p not in index:
                index[p] = len(verts)
                verts.append(p)
            return index[p]
        for q in quads[k]:
            if q[0] == "skirt":
                _, xa, xb, yy, front = q
                za, zb = fz(xa, yy), fz(xb, yy)
                a, b = vid((xa, yy, za)), vid((xb, yy, zb))
                c, d = vid((xb, yy, zb - skirt)), vid((xa, yy, za - skirt))
                faces.append([b, a, d, c] if front else [a, b, c, d])
            else:
                faces.append([vid((x, y, fz(x, y))) for (x, y) in q])
        if faces:
            g._add(verts, faces, Matrix.Identity(4), smooth=True)
    return groups


def faceted(P, color, verts, faces, matrix=None, outline=0.4, k=(1.1, 1.0, 0.8), finish="matte", sun_x=-1.0, highlight=True):
    """Faces in three values by where they turn: toward the scene's sun (from the left by default) lit, facing the
    camera mid, away dark. The toon light has no side component (mirrored units light alike), so walls, roof planes and
    a mill's facets would all fall in one band; this puts the light the scene's sky shows into the colour."""
    from mathutils import Matrix, Vector
    m = matrix or Matrix.Identity(4)
    wv = [m @ Vector(v) for v in verts]
    groups = {}
    for f in faces:
        a, b, c = wv[f[0]], wv[f[1]], wv[f[2]]
        n = (b - a).cross(c - a)
        if n.length < 1e-9:
            continue
        n.normalize()
        side = n.x * sun_x
        val = k[0] if side > 0.25 else k[2] if side < -0.25 else k[1]
        groups.setdefault(val, []).append(f)
    used = []
    for val, fs in groups.items():
        c = color if val == 1.0 else (_shade(color, val) if val < 1.0 else _lift(color, val - 1.0))
        g = P.g(c, outline=outline, finish=finish, highlight=highlight)
        g._add([tuple(v) for v in verts], fs, m, smooth=False)
        used.append(g)
    return used


def _lift(c, t):
    r, g, b = (c >> 16) & 255, (c >> 8) & 255, c & 255
    return (int(r + (255 - r) * t) << 16) | (int(g + (255 - g) * t) << 8) | int(b + (255 - b) * t)


def faceted_box(P, color, center, half, yaw=0.0, taper=1.0, outline=0.4, k=(1.1, 1.0, 0.8), highlight=True):
    """(job 6) A box in three values (`faceted`): the face turned to the sun lit, the camera face mid, the far side
    dark; crisp edges (masonry, a bastion, a wall block). `taper` < 1 narrows its top (a battered wall)."""
    from mathutils import Matrix
    hx, hy, hz = half
    t = taper
    verts = [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz),
             (-hx * t, -hy * t, hz), (hx * t, -hy * t, hz), (hx * t, hy * t, hz), (-hx * t, hy * t, hz)]
    faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]
    m = Matrix.Translation(center) @ Matrix.Rotation(math.radians(yaw), 4, "Z")
    return faceted(P, color, verts, faces, m, outline=outline, k=k, highlight=highlight)


def faceted_mesa(P, color, plan, z0, z1, inset=0.0, tiers=(), outline=0.4, k=(1.12, 1.0, 0.76), seed=0, jag=0.0, highlight=True):
    """(job 6) A rock mass in three values: the polygon `plan` [(x, y), ...] (counter-clockwise seen from above)
    extruded from z0 to z1, its top drawn in by `inset` (the cliff's batter), with `tiers` [(z, inset)] as ledges part
    way up; `jag` jitters the ring points (a broken face, not a machined prism). Its faces take the light by where they
    turn: a cliff's sunward faces lit, the faces to the camera mid, the far ones dark (angular planes, strata and joints
    are drawn over it by the caller)."""
    rnd = random.Random(seed)
    n = len(plan)
    cx = sum(p[0] for p in plan) / n
    cy = sum(p[1] for p in plan) / n
    rings = [(z0, 0.0)] + list(tiers) + [(z1, inset)]
    verts = []
    for (z, ins) in rings:
        for (x, y) in plan:
            dx, dy = x - cx, y - cy
            L = math.hypot(dx, dy) or 1.0
            s = max(0.05, 1.0 - ins / L)
            j = (rnd.uniform(-jag, jag), rnd.uniform(-jag, jag) * 0.5) if jag and 0 < z - z0 < z1 - z0 else (0.0, 0.0)
            verts.append((cx + dx * s + j[0], cy + dy * s + j[1], z))
    faces = []
    for r in range(len(rings) - 1):
        for i in range(n):
            a, b = r * n + i, r * n + (i + 1) % n
            faces.append([a, b, b + n, a + n])
    top = len(rings) - 1
    faces.append([top * n + i for i in range(n)])
    return faceted(P, color, verts, faces, None, outline=outline, k=k, highlight=highlight)


def faceted_island(P, color, x, y, z0, rx, ry, h, ridges=5, seed=0, rings=7, segs=18, crater=0.0, lean=0.0, outline=0.3, k=(1.12, 1.0, 0.78)):
    """(job 6) A volcanic island or a wooded hill as one faceted cone in three values: `segs` radial facets on `rings`
    height bands, a concave profile (steep near the summit, spreading to the shore), `ridges` spurs running down its
    flanks (alternate facets pushed out, so sunward spurs catch the light and the gullies between them fall into
    shade), the summit offset by `lean` x h downwind, an optional `crater` rim. Its foot goes under z0 (the sea or the
    plain cuts the shoreline). Returns its geometry groups (a `Ground` over them stands things on its surface)."""
    rnd = random.Random(seed)
    ph = rnd.uniform(0, 2 * math.pi)
    amp = [rnd.uniform(0.75, 1.25) for _ in range(segs)]
    top_x = x + lean * h

    def rad(a, t):
        spur = 1.0 + 0.16 * math.cos(ridges * a + ph) * (1.0 - t) * amp[int((a % (2 * math.pi)) / (2 * math.pi) * segs) % segs]
        return (1.0 - t) ** 1.35 * spur

    verts = []
    ts = [i / rings for i in range(rings)] + [0.97]
    for i, t in enumerate(ts):
        zz = z0 - 8.0 + (h + 8.0) * t if i else z0 - 10.0
        for s in range(segs):
            a = 2 * math.pi * s / segs
            r_ = rad(a, t) * (1.0 + 0.06 * rnd.uniform(-1, 1) * (0 < i < rings))
            cxx = x + (top_x - x) * t
            verts.append((cxx + math.cos(a) * rx * r_ * (1.12 if i == 0 else 1.0), y + math.sin(a) * ry * r_ * (1.12 if i == 0 else 1.0), zz))
    apex = len(verts)
    verts.append((top_x, y, z0 + h * (1.0 - crater * 0.15)))
    faces = []
    nb = len(ts)
    for i in range(nb - 1):
        for s in range(segs):
            a, b = i * segs + s, i * segs + (s + 1) % segs
            faces.append([a, b, b + segs, a + segs])
    last = (nb - 1) * segs
    for s in range(segs):
        faces.append([last + s, last + (s + 1) % segs, apex])
    return faceted(P, color, verts, faces, None, outline=outline, k=k)


def pyramid3(P, color, x, y, z, s, rh, oh=1.2, yaw=0.0, outline=0.4, courses=0, course_color=None):
    """A square pyramid roof in three values (`faceted`), with `courses` thatch or tile lines across each visible plane."""
    from mathutils import Matrix
    W = s / 2 + oh
    verts = [(-W, -W, 0.0), (W, -W, 0.0), (W, W, 0.0), (-W, W, 0.0), (0.0, 0.0, rh)]
    faces = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]]
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z")
    faceted(P, color, verts, faces, m, outline=outline)
    if courses:
        gc = P.g(course_color if course_color is not None else _shade(color, 0.82), outline=0.0, highlight=False)
        for kk in range(1, courses + 1):
            t = kk / (courses + 1)
            for (a, b) in ((0, 1), (3, 0), (1, 2)):
                pa, pb = verts[a], verts[b]
                # a line across the plane at height t, just proud of it
                p0 = (pa[0] * (1 - t), pa[1] * (1 - t), rh * t)
                p1 = (pb[0] * (1 - t), pb[1] * (1 - t), rh * t)
                nrm = ((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5)
                ln = math.hypot(*nrm) or 1.0
                off = (nrm[0] / ln * 0.35, nrm[1] / ln * 0.35)
                q0 = m @ __import__("mathutils").Vector((p0[0] + off[0], p0[1] + off[1], p0[2] + 0.2))
                q1 = m @ __import__("mathutils").Vector((p1[0] + off[0], p1[1] + off[1], p1[2] + 0.2))
                gc.capsule(tuple(q0), tuple(q1), 0.32)


def creeper(g, g2, x0, x1, y, ground, seed=0, dens=0.6, h=(1.4, 3.2), dy=3.0):
    """(job 6, the review: round bushes in a row read as beads) creeping beach plants, sea grape and morning glory in
    low mats along the sand: patches of their own lengths and heights with gaps between, hugging the ground under
    them (`ground(x, y)` -> z or None)."""
    rnd = random.Random(seed)
    x = x0
    while x < x1:
        if rnd.random() > dens:
            x += rnd.uniform(8, 34)
            continue
        L = rnd.uniform(6, 28)
        hh = rnd.uniform(*h)
        yy = y + rnd.uniform(-dy, dy)
        zz = ground(x + L / 2, yy)
        if zz is not None:
            (g if rnd.random() < 0.6 else g2).blob((x + L / 2, yy, zz + hh * 0.25), (L / 2, rnd.uniform(3.0, 6.5), hh), p=2.2, cuts=2)
        x += L * rnd.uniform(0.75, 1.25)


def _ribbon(g, pts, width, zf, lift=0.5, offset=None):
    """(job 6) A flat strip lying on a surface along `pts` [(x, y, u)] (u: 0..1 along it): `width(u)` wide, its middle
    `offset(u)` to the screen-right side of the path, every edge point set on the surface `zf(x, y)` plus `lift`. A cleft
    or a shadow drawn on a slope, with no relief of its own (a tube on a slope reads as wax)."""
    from mathutils import Matrix
    n = len(pts)
    dx, dy = pts[-1][0] - pts[0][0], pts[-1][1] - pts[0][1]
    flip = -1.0 if -dy < 0 else 1.0                      # the path's normal toward screen right (+x)
    verts, faces = [], []
    for i, (px, py, u) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]
        L = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / L * flip, tx / L * flip
        w, o = width(u), (offset(u) if offset else 0.0)
        z_mid = zf(px, py)
        for s in (-0.5, 0.5):
            qx, qy = px + nx * (o + s * w), py + ny * (o + s * w)
            z = zf(qx, qy)
            if z is None:
                z = z_mid if z_mid is not None else 0.0
            verts.append((qx, qy, z + lift))
    for i in range(n - 1):
        faces.append([2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2])
    g._add(verts, faces, Matrix.Identity(4), smooth=False)


def _drape(g, cx, cy, rx, ry, zf, lift=0.4, segs=14, rings=3, edge=None):
    """(job 6) A patch lying on a surface: an ellipse about (cx, cy), `edge(a)` (0..1, default 1) scaling its rim per
    angle, every point on `zf(x, y)` plus `lift` (a contact shadow under a boulder, a scree field)."""
    from mathutils import Matrix
    zc = zf(cx, cy)
    verts = [(cx, cy, (zc if zc is not None else 0.0) + lift)]
    faces = []
    for i in range(1, rings + 1):
        for j in range(segs):
            a = 2 * math.pi * j / segs
            k = (edge(a) if edge else 1.0) * i / rings
            px, py = cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k
            z = zf(px, py)
            verts.append((px, py, (z if z is not None else verts[0][2] - lift) + lift))
    for j in range(segs):
        faces.append([0, 1 + j, 1 + (j + 1) % segs])
    for i in range(1, rings):
        for j in range(segs):
            a0, a1 = 1 + (i - 1) * segs + j, 1 + (i - 1) * segs + (j + 1) % segs
            faces.append([a0, a1, a1 + segs, a0 + segs])
    g._add(verts, faces, Matrix.Identity(4), smooth=False)


def green_mountain(P, color, dark, rock_c, x, y, z0, rx, h, seed=0, squash=0.55, crater=0.0, ravines=5, outcrops=4, segs=20, outline=0.3,
                   canopy=None, canopy2=None, trees=60, bare=0.0, bare_color=0x8A7E70, lava_color=0x5E5650, lit=None, dome=False):
    """(job 6, the review: faceted cones read as a low-poly asset pack) a soft vegetated mountain or island hill: a
    smooth lathed mass with a concave profile, lumpy, its foot under z0; ravines as dark clefts down its camera-facing
    slopes, rock outcrops breaking through, an optional `crater` rim at its summit (a volcano that makes its own
    weather), and a forest canopy of crowns clustered on it (`canopy`, `canopy2` groups). Its side light comes from
    the strip's normal pass (skypaint.sun_shade). Returns (the mass's group, a height function on its surface).
    (the review's second round) The ravines are cut, not laid on: a dark V lying flush on the slope, widening downhill,
    with a lit edge along its sun-side wall (`lit`, default the mass's colour lifted); the outcrops sit half buried
    with a contact shadow under them; `bare` (a share of the height) leaves the summit bare, grey-brown scree with a
    ragged lower edge and tongues running down, old dark lava toward a crater, the green starting below."""
    rnd = random.Random(seed)
    g = P.g(color, outline=outline)
    prof = [(0.01, -12.0), (rx * 1.08, -12.0), (rx * 1.0, 0.0), (rx * 0.74, h * 0.16), (rx * 0.5, h * 0.42), (rx * 0.3, h * 0.7), (rx * 0.16, h * 0.9)]
    if dome:                                             # (the review's second round: the hills read as cones) a rounded crown
        prof = prof[:5] + [(rx * 0.36, h * 0.7), (rx * 0.25, h * 0.86), (rx * 0.14, h * 0.96)]
        prof += [(rx * 0.05, h * 0.995), (0.01, h)]
    elif crater > 0:
        prof += [(rx * 0.13, h), (rx * 0.1, h - h * 0.05 * crater), (rx * 0.06, h - h * 0.1 * crater), (0.01, h - h * 0.1 * crater)]
    else:
        prof += [(rx * 0.06, h * 0.99), (0.01, h)]
    n0 = len(g.bm.verts)
    g.lathe(prof, (x, y, z0), (x, y, z0 + h), segs=segs, rot=(0, 0, rnd.uniform(0, 30)), squash=(1.0, squash))
    _jitter(g, n0, (x, y, z0 + h * 0.4), 0.06, seed, 2.0 / max(1.0, rx * 0.5))
    for f in g.bm.faces:
        f.smooth = True
    G_ = Ground(g)                                       # the mass's real surface (lumps and all), for what stands on it

    def R(t):                                            # the profile's radius at height share t (0..1)
        pts = [(r_, z_) for (r_, z_) in prof if z_ >= 0]
        zt = t * h
        for (r0, z0_), (r1, z1_) in zip(pts, pts[1:]):
            if z0_ <= zt <= z1_:
                return r0 + (r1 - r0) * (zt - z0_) / max(1e-6, z1_ - z0_)
        return pts[-1][0]

    def surf(px, py):
        u, v = (px - x) / rx, (py - y) / (rx * squash)
        d = math.hypot(u, v) * rx
        if d > R(0.0):
            return None
        lo, hi = 0.0, 1.0
        for _ in range(24):
            mid = (lo + hi) / 2
            if R(mid) > d:
                lo = mid
            else:
                hi = mid
        return z0 + lo * h
    gd = P.g(dark, outline=0.0, highlight=False)
    if bare > 0:                                         # the bare summit, draped on the mass (before the clefts, which lie over it)
        rb = random.Random(seed + 91)
        tongues = {j: rb.uniform(0.1, 0.24) for j in range(28) if rb.random() < 0.22}
        edge_r = [R(max(0.04, bare + rb.uniform(-0.05, 0.05) - tongues.get(j, 0.0))) for j in range(28)]
        r_top = max(edge_r)

        def bare_edge(a):
            j = (a / (2 * math.pi)) * 28
            j0 = int(j) % 28
            f_ = j - int(j)
            return (edge_r[j0] * (1 - f_) + edge_r[(j0 + 1) % 28] * f_) / r_top
        _drape(P.g(bare_color, outline=0.0), x, y, r_top, r_top * squash, G_.z, lift=0.45, segs=28, rings=6, edge=bare_edge)
        if crater > 0:
            rl = R(bare + (1.0 - bare) * 0.55)
            _drape(P.g(lava_color, outline=0.0), x, y, rl, rl * squash, G_.z, lift=0.55, segs=20, rings=3,
                   edge=lambda a: 0.8 + 0.2 * math.sin(3 * a + seed))
    gl_ = P.g(lit if lit is not None else _lift(color, 0.24), outline=0.0, highlight=False)
    for k in range(ravines):                             # clefts down the camera-facing slopes
        phi = math.radians(-90 + rnd.uniform(-62, 62))
        t0, t1 = rnd.uniform(0.5, 0.86), rnd.uniform(0.0, 0.12)
        if bare > 0:
            t0 = min(t0, bare + 0.03)                    # (they start where the green does)
        pts = []
        for j in range(13):
            t = t0 + (t1 - t0) * j / 12
            rr = R(t) * 0.995
            pts.append((x + math.cos(phi) * rr, y + math.sin(phi) * rr * squash, j / 12))
            phi += math.radians(rnd.uniform(-3, 3))
        wmax = rx * rnd.uniform(0.03, 0.045)
        _ribbon(gd, pts, lambda u, w=wmax: max(0.9, w * (0.15 + 0.85 * u ** 0.7)), G_.z, lift=0.7)
        _ribbon(gl_, pts, lambda u, w=wmax: max(0.5, w * 0.22 * (0.2 + 0.8 * u ** 0.7)), G_.z, lift=0.75,
                offset=lambda u, w=wmax: max(0.9, w * (0.15 + 0.85 * u ** 0.7)) * 0.5 + max(0.5, w * 0.22 * (0.2 + 0.8 * u ** 0.7)) * 0.5)
    gk = P.g(rock_c, outline=0.3)
    for k in range(outcrops):                            # rock breaking through the forest: seated, half buried, a shadow below
        phi = math.radians(-90 + rnd.uniform(-70, 70))
        t = rnd.uniform(0.2, 0.8)
        rr = R(t) * 0.97
        px_, py_ = x + math.cos(phi) * rr, y + math.sin(phi) * rr * squash
        zz_ = G_.z(px_, py_)
        zz_ = zz_ if zz_ is not None else z0 + t * h
        ro, rz_ = rx * rnd.uniform(0.03, 0.055) * 1.3, h * rnd.uniform(0.025, 0.05) * 1.15
        _drape(gd, px_ + ro * 0.15, py_ - 1.0, ro * 1.25, ro * 0.9, G_.z, lift=0.6, segs=12, rings=2,
               edge=lambda a: 0.75 + 0.25 * math.cos(a + 1.6))                 # its contact shadow, longer downhill
        rock(gk, (px_, py_, zz_ - rz_ * 0.45), (ro, 5, rz_), seed=seed * 10 + k, jag=0.22, p=2.4)
    if canopy is not None:                               # the forest: crowns clustered over the slopes, none on the rocks
        for i, (px, py) in enumerate(scatter(x - rx, x + rx, y - rx * squash, y - rx * squash * 0.2, trees, seed=seed + 7, clusters=max(3, trees // 10), gap=6)):
            zz = G_.z(px, py)
            if zz is None or zz < z0 + 2 or (bare > 0 and zz > z0 + bare * h - 2):
                continue
            # (the review's second round: flat round crowns on a slope string into pills along its contours) rough
            # crowns of their own sizes, taller than wide, sunk into the slope
            r_ = rnd.uniform(4.0, 8.0) * max(0.6, rx / 220)
            rock(canopy if (i % 3) else (canopy2 or canopy), (px, py, zz - r_ * 0.2), (r_, r_ * 0.8, r_ * 0.95), seed=seed * 100 + i, jag=0.2, p=2.0)
    return g, G_.z


def basalt_columns(P, color, x0, x1, y, z_sea, z_top, seed=0, r=7.0, stumps=8, ledges=((0.3, 0.55),), outline=0.4, highlight=False,
                   steps=None, doubled=0.0, fallen=0, gaps=(), color2=None):
    """(job 6, the review: broad planar facets read as low-poly) a basalt cliff face as a dense rhythm of narrow
    six-sided columns along its front, their tops stepping (the full height, ledges part way down whose hexagonal tops
    show), broken stumps in the surf before them. The sun's side light (the normal pass) lights each column's left
    faces and shades its right: the rhythm of the face.
    (the review's second round: one width and one height read as a fence) `doubled` is the share of columns of twice
    the girth, in `color2` when given; `steps` ("left" or "right", and the share of the face they take) steps the
    columns down toward the sea at that end in causeway steps of falling heights; `fallen` columns lie broken at the
    foot; `gaps` [(xa, xb, z)] leave a run open below z (a sea cave's mouth)."""
    from mathutils import Matrix
    rnd = random.Random(seed)
    rnd2 = random.Random(seed + 7)
    side, share = steps if steps else (None, 0.0)
    x = x0
    while x < x1:
        rr = r * rnd.uniform(0.75, 1.2)
        big = rnd2.random() < doubled
        if big:
            rr *= 1.75
        t = 1.0
        for (a, b) in ledges:                            # a ledge: a run of columns broken off lower
            if a < (x - x0) / max(1.0, x1 - x0) < b and rnd.random() < 0.7:
                t = rnd.uniform(0.45, 0.75)
        u = (x - x0) / max(1.0, x1 - x0)
        if side is not None:                             # the causeway: steps falling toward the sea, each a few columns wide
            v = (1.0 - u) if side == "left" else u
            if v > 1.0 - share:
                s_ = (v - (1.0 - share)) / share
                t = min(t, 1.0 - 0.9 * (math.floor(s_ * 5.0) / 5.0) - rnd2.uniform(0.0, 0.05))
        zt = z_sea + (z_top - z_sea) * t - rnd.uniform(0, 5)
        z_bot = z_sea - 10.0
        for (ga, gb_, gz_) in gaps:                      # a cave's mouth: the columns start over it
            if ga < x < gb_:
                z_bot = max(z_bot, gz_)
        if zt > z_bot + 2.0:
            verts, faces = [], []
            for zz in (z_bot, zt):
                for k in range(6):
                    a_ = math.radians(60 * k + 30)
                    verts.append((x + math.cos(a_) * rr, y + math.sin(a_) * rr * 0.8, zz))
            faces = [[k, (k + 1) % 6, 6 + (k + 1) % 6, 6 + k] for k in range(6)] + [list(range(11, 5, -1))]
            faceted(P, (color2 if (big and color2 is not None) else color), verts, faces, None, outline=outline, k=(1.08, 1.0, 0.82), highlight=highlight)
        x += rr * 1.55
    for k in range(fallen):                              # columns fallen at the foot, broken in lengths
        fx = rnd2.uniform(x0 + 10, x1 - 10)
        L = rnd2.uniform(14, 30)
        a = math.radians(rnd2.uniform(-25, 25))
        rr = r * rnd2.uniform(0.8, 1.1)
        cx_, cy_ = fx, y - rnd2.uniform(8, 16)
        m = Matrix.Translation((cx_, cy_, z_sea + rr * 0.55)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "Y") \
            @ Matrix.Rotation(math.radians(rnd2.uniform(0, 60)), 4, "Z")
        verts = []
        for zz in (-L / 2, L / 2):
            for j in range(6):
                a_ = math.radians(60 * j + 30)
                verts.append((math.cos(a_) * rr, math.sin(a_) * rr, zz))
        faces = [[j, (j + 1) % 6, 6 + (j + 1) % 6, 6 + j] for j in range(6)] + [list(range(11, 5, -1)), list(range(6))]
        faceted(P, color, verts, faces, m, outline=outline, k=(1.08, 1.0, 0.82), highlight=highlight)
    for k in range(stumps):                               # broken stumps standing in the surf
        sx = rnd.uniform(x0 - 20, x1 + 20)
        rr = r * rnd.uniform(0.7, 1.1)
        zt = z_sea + rnd.uniform(3, 14)
        yy = y - rnd.uniform(10, 22)
        verts = []
        for zz in (z_sea - 10.0, zt):
            for j in range(6):
                a_ = math.radians(60 * j + 30 + rnd.uniform(-8, 8))
                verts.append((sx + math.cos(a_) * rr, yy + math.sin(a_) * rr * 0.8, zz))
        faces = [[j, (j + 1) % 6, 6 + (j + 1) % 6, 6 + j] for j in range(6)] + [list(range(11, 5, -1))]
        faceted(P, color, verts, faces, None, outline=outline, k=(1.08, 1.0, 0.82), highlight=highlight)


def roof3(P, color, x, y, z, w, d, rh, kind="gable", yaw=0.0, oh=1.2, courses=0, course_color=None, ridge_color=None, outline=0.5,
          k=(1.12, 1.0, 0.8)):
    """(job 6, the review: roofs of one value read as lids) a roof whose planes take the light by where they turn
    (`faceted`, and the strip's side sun from its normal pass): the gable ends or hips toward the sun lit, away from it
    dark; slate or tile courses across its front plane, a ridge line along its top. `kind` "gable" (the ridge along
    the w side, gable ends at its sides: turn the building a few degrees with `yaw` and one end shows its pitch) or
    "hip" (its ends sloped, so the pitch shows even square to the camera)."""
    from mathutils import Matrix, Vector
    W, D = w / 2 + oh, d / 2 + oh
    if kind == "hip" and W > D:
        r = W - D
        verts = [(-W, -D, 0.0), (W, -D, 0.0), (W, D, 0.0), (-W, D, 0.0), (-r, 0.0, rh), (r, 0.0, rh)]
    else:
        r = W
        verts = [(-W, -D, 0.0), (W, -D, 0.0), (W, D, 0.0), (-W, D, 0.0), (-W, 0.0, rh), (W, 0.0, rh)]
    faces = [[0, 1, 5, 4], [2, 3, 4, 5], [3, 0, 4], [1, 2, 5], [3, 2, 1, 0]]
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z")
    used = faceted(P, color, verts, faces, m, outline=outline, k=k, highlight=False)
    if courses:
        gc = P.g(course_color if course_color is not None else _shade(color, 0.6), outline=0.0, highlight=False)
        for i in range(1, courses + 1):
            t = i / (courses + 1)
            half = (r + (W - r) * (1.0 - t)) if r < W else W
            yy, zz = -D * (1.0 - t), rh * t
            n_ = Vector((0.0, -rh, D)).normalized() * 0.3
            p0 = m @ (Vector((-half + 0.4, yy, zz)) + n_)
            p1 = m @ (Vector((half - 0.4, yy, zz)) + n_)
            gc.capsule(tuple(p0), tuple(p1), max(0.22, min(0.4, rh * 0.03)))
    gr = P.g(ridge_color if ridge_color is not None else _lift(color, 0.32), outline=0.0, highlight=False)     # (a lead or tile ridge, lighter)
    gr.capsule(tuple(m @ Vector((-r, 0.0, rh + 0.25))), tuple(m @ Vector((r, 0.0, rh + 0.25))), max(0.35, min(0.8, rh * 0.05)))
    return used


# -- (job 6) the cloud workers' kit requests (docs/requests/world56-a-*.md, world56-b-kit-pieces.md) -----------------------
# Each is the worker's local piece as they wrote it, renamed into the kit: new functions only, so nothing that renders
# today changes. A worker's scene switches to the kit version and drops its local copy when its branch merges.


def _mixc(a, b, t):
    ar, ag, ab = (a >> 16) & 255, (a >> 8) & 255, a & 255
    br, bg, bb = (b >> 16) & 255, (b >> 8) & 255, b & 255
    return (round(ar + (br - ar) * t) << 16) | (round(ag + (bg - ag) * t) << 8) | round(ab + (bb - ab) * t)


# (worker A, stone.py)
def _wave(x, seed, freqs=((0.011, 1.0), (0.027, 0.5), (0.063, 0.22))):
    """Deterministic smooth noise along x (-1..1 roughly): a few sines of their own phases."""
    r = random.Random(seed)
    s = sum(a * math.sin(x * fr + r.uniform(0, 6.283)) for fr, a in freqs)
    return s / sum(a for _, a in freqs)


# (worker A, stone.py `_ridge`)
def ridge_crest(x, peaks, base, seed, rough=0.06):
    """A mountain range's crest height at x: the highest of a few asymmetric peaks (cx, h, w_left, w_right), each falling
    off in a concave curve, over a low `base`; a little noise breaks the slopes into shoulders and notches."""
    z = base
    for (cx, h, wl, wr) in peaks:
        w = wl if x < cx else wr
        t = min(1.0, abs(x - cx) / w)
        prof = 1.0 - t ** 1.25 * (1.6 - 0.6 * t)                # rounded near the summit, concave on the flanks
        z = max(z, base + (h - base) * max(0.0, prof))
    return z * (1.0 + rough * _wave(x, seed, ((0.045, 1.0), (0.11, 0.5), (0.23, 0.25))))


# (worker A, stone.py `_range`)
def mountain_range(pt, g_rock, g_snow, x0, x1, yc, dy, z0, crest, snowline, seed, step=5.0):
    """(item 56: faceted snow cones read as an asset pack) one continuous range as a terrain sheet: its crest follows
    `crest(x)`, its face falls toward the camera from a ridge line at depth `yc` with spurs and couloirs across it (so
    the side light draws ribs), snow above `snowline(x)` reaching down the couloirs."""
    def spur(x):
        return _wave(x, seed + 7, ((0.035, 1.0), (0.08, 0.4)))

    def fz(x, y):
        v = (y - yc) / dy
        c = crest(x)
        prof = max(0.0, 1.0 - abs(v) ** 1.7) if v < 0 else max(0.0, 1.0 - v * v)
        rib = 0.025 * spur(x) * (1.0 - prof) * c
        return z0 + (c - z0) * prof + rib

    def pick(x, y):
        z = fz(x, y)
        s = snowline(x) - 26.0 * max(0.0, -spur(x)) ** 1.5     # snow reaches down the couloirs, stays off the spurs
        return 1 if z > s else 0

    terrain_split((g_rock, g_snow), x0, x1, yc - dy, yc + dy * 0.6, fz, pick, step_x=step, step_y=dy / 36.0, skirt=40.0)


# (worker A, stone.py `_birch`)
def silver_birch(gt, gm, gl, gl2, x, y, z, h, seed=0, lean=0.0):
    """(item 56, the audit's nit: birch is a lollipop) a birch: a slender white trunk with a slight bend and dark
    bark marks, thin limbs rising and arching over, each hung with small loose leaf masses that droop from it; the crown
    narrow and open, with gaps that show the limbs."""
    rnd = random.Random(seed)
    r0 = max(0.9, h * 0.028)
    b = rnd.uniform(-0.04, 0.04)
    pts = [(x, y, z), (x + (lean + b) * h * 0.35, y, z + h * 0.4), (x + (lean * 1.6 + b) * h * 0.4, y, z + h * 0.86)]
    gt.capsule(pts[0], pts[1], r0, r0 * 0.8)
    gt.capsule(pts[1], pts[2], r0 * 0.8, r0 * 0.35)
    for k in range(4 if h < 60 else 6):                   # bark marks: short dark dashes, a few
        t = rnd.uniform(0.08, 0.7)
        px = x + (pts[2][0] - x) * t
        gm.blob((px + rnd.uniform(-0.3, 0.3) * r0, y - r0 * 0.9, z + h * 0.86 * t), (r0 * rnd.uniform(0.5, 0.9), 0.4, r0 * 0.22), p=2.4, cuts=1)
    n = 5 if h < 60 else 7
    for k in range(n):
        f = rnd.uniform(0.42, 0.82)
        bx = pts[0][0] + (pts[2][0] - pts[0][0]) * f
        bz = z + h * 0.86 * f
        side = -1 if k % 2 else 1
        a = math.radians(side * rnd.uniform(24, 48))
        L = h * rnd.uniform(0.18, 0.3) * (1.1 - f * 0.4)
        mid = (bx + math.sin(a) * L * 0.6, y + rnd.uniform(-1, 1), bz + math.cos(a) * L * 0.6)
        tip = (mid[0] + math.sin(a) * L * 0.5, mid[1], mid[2] + L * 0.05)          # it arches over
        gt.capsule((bx, y, bz), mid, r0 * 0.32, r0 * 0.2)
        gt.capsule(mid, tip, r0 * 0.2, r0 * 0.12)
        for j in range(2):                                # the leaves hang from the limb in small drooping masses
            u = 0.55 + 0.45 * j
            cx = bx + (tip[0] - bx) * u
            cz = bz + (tip[2] - bz) * u - h * 0.03
            rr = h * rnd.uniform(0.05, 0.075)
            (gl if (k + j) % 2 else gl2).blob((cx, y + rnd.uniform(-1.5, 1.5), cz), (rr * 0.9, rr * 0.7, rr * 1.35), p=2.0, cuts=2, taper=(1.0, 0.55))
    # the leader's own small mass at the top
    gl.blob((pts[2][0], y, pts[2][2] + h * 0.02), (h * 0.05, h * 0.04, h * 0.08), p=2.0, cuts=2, taper=(1.0, 0.6))
    note_base("tree:birch", x, y, z, h)


# (worker A, stone.py `_snow_spruce`)
def snow_spruce(g_green, g_snow, gt, x, y, h, r, seed=0, z=0.0, tiers=4):
    """(item 56: the kit's snow lumps read as cotton balls along every branch) a spruce whose tiers each carry one thin
    cap of snow over their upper slope, ragged at its lower edge, the tip white."""
    rnd = random.Random(seed)
    spruce(g_green, None, gt, x, y, h, r, seed=seed, z=z, tiers=tiers, snow=False)
    rnd2 = random.Random(seed)
    rnd2.random()
    for k in range(tiers):
        t = k / max(1, tiers - 1)
        rr = r * (1.0 - 0.62 * t)
        z0 = z + h * (0.12 + 0.2 * k * (4.0 / tiers))
        th = h * (0.36 - 0.03 * k)
        if k == tiers - 1:
            th = (z + h) - z0
        u0 = rnd.uniform(0.36, 0.5)
        r0 = rr * (1.0 - u0) + rr * 0.08
        g_snow.lathe([(0.01, th * u0), (r0, th * u0), (r0 * 0.5 + rr * 0.03, th * (u0 + 0.5 * (1 - u0))), (rr * 0.06, th * 0.97), (0.01, th * 1.01)],
                     (x, y - 0.2, z0), (x, y - 0.2, z0 + th), segs=9, rot=(0, 0, rnd.uniform(0, 40)))


# (worker A, bronze.py `_olive`)
def olive_tree(gt, gl, gl2, x, y, z, h, seed=0, lean=0.0, w=1.0, gl3=None):
    """(item 56, the audit: olives as bonsai pads, balls and mushrooms) an olive: a short thick trunk split in two
    twisting stems over a flared foot, four to six gnarled limbs spreading up and out with a kink, each ending inside its
    own flattened silver-green clump; the crown wider than tall and broken, the limbs showing between the clumps."""
    rnd = random.Random(seed)
    r0 = h * 0.075
    gt.blob((x, y, z + r0 * 0.5), (r0 * 1.7, r0 * 1.2, r0 * 1.0), p=2.2, cuts=2)               # the flared foot
    fork = h * rnd.uniform(0.24, 0.32)
    stems = []
    for s in (-1, 1):
        a = (x + s * r0 * 0.45, y + s * 0.4, z)
        m = (x + s * r0 * 0.2 + lean * h * 0.08 - s * r0 * 0.5, y, z + fork * 0.5)               # the twist: the stems cross over
        b = (x + s * h * rnd.uniform(0.06, 0.12) + lean * h * 0.14, y + rnd.uniform(-1, 1), z + fork * rnd.uniform(0.95, 1.15))
        gt.capsule(a, m, r0 * 0.75, r0 * 0.62)
        gt.capsule(m, b, r0 * 0.62, r0 * 0.48)
        stems.append(b)
    n = rnd.randint(5, 7)
    for k in range(n):
        base = stems[k % 2]
        ang = math.radians(-74 + 148 * (k + rnd.uniform(0.2, 0.8)) / n + lean * 20)
        L = h * rnd.uniform(0.3, 0.42)
        kink = (base[0] + math.sin(ang) * L * 0.45 + rnd.uniform(-1, 1) * r0 * 0.4, base[1] + rnd.uniform(-2, 2),
                base[2] + math.cos(ang) * L * 0.45 * rnd.uniform(0.8, 1.1))
        ang2 = ang * rnd.uniform(1.2, 1.5)
        tip = (kink[0] + math.sin(ang2) * L * 0.55 * w, kink[1] + rnd.uniform(-2, 2), kink[2] + max(0.15, math.cos(ang2)) * L * 0.5)
        gt.capsule(base, kink, r0 * 0.4, r0 * 0.3)
        gt.capsule(kink, tip, r0 * 0.3, r0 * 0.16)
        rx = h * rnd.uniform(0.12, 0.17) * w
        # the clump: three or four lumpy masses of their own sizes round the limb's end, at their own heights and depths,
        # so the crown's edge is broken and see-through (one smooth dome per limb read as a bonsai pad)
        for j in range(rnd.randint(3, 4)):
            g = (gl, gl2, gl3 or gl)[(k + j + seed) % 3]
            ox, oz = rnd.uniform(-1.0, 1.0) * rx * 0.9, rnd.uniform(-0.4, 0.6) * rx * 0.6
            rr = rx * rnd.uniform(0.55, 0.85)
            rock(g, (tip[0] + ox, tip[1] + rnd.uniform(-3, 3), tip[2] + oz), (rr, rr * 0.7, rr * rnd.uniform(0.55, 0.7)),
                 seed=seed * 31 + k * 7 + j, jag=0.28, p=2.2)
        if rnd.random() < 0.6:                       # a smaller mass part-way along, the limb showing on both sides of it
            px, pz = (kink[0] + tip[0]) / 2, (kink[2] + tip[2]) / 2
            r2 = rx * 0.6
            rock(gl2, (px, kink[1] - 1.5, pz + r2 * 0.2), (r2, r2 * 0.7, r2 * 0.6), seed=seed * 17 + k, jag=0.28, p=2.2)
    note_base("tree:olive", x, y, z, h)


# (worker A, bronze.py `_ah_house`)
def block_house(pt, x, y, z, w, h, d, yaw, wall, seed, foot=None, pal=None):
    """(item 56, the audit: a heap of dice with faces) a whitewashed house of the age: a crisp block with a flat roof and
    a parapet of its own height, a door at street level on one side, its window a pair of shutters set off the door's
    line (never two dots over a door). Returns the window's point (lit at night)."""
    AH = dict({"door": 0x6A5868, "lime_dk": 0xA8987E, "wood": 0x7A6450}, **(pal or {}))
    rnd = random.Random(seed)
    gw = pt.g(wall, outline=0.45)
    gd = pt.g(AH["door"], outline=0.0, highlight=False)
    gs = pt.g(AH["wood"], outline=0.0, highlight=False)
    if foot is not None and z - foot > 0.6:                                  # the footing down to the lower corner
        box(pt.g(AH["lime_dk"], outline=0.4), (x, y, (z + foot) / 2), (w / 2 + 0.3, d / 2 + 0.3, (z - foot) / 2 + 0.8), p=10, rot=(0, 0, yaw), cuts=1)
    box(gw, (x, y, z + h / 2), (w / 2, d / 2, h / 2), p=12, rot=(0, 0, yaw), cuts=1)
    ph = rnd.choice((0.0, 1.4, 2.2))
    if ph:
        box(gw, (x, y, z + h + ph / 2), (w / 2 + 0.3, d / 2 + 0.3, ph / 2), p=12, rot=(0, 0, yaw), cuts=1)
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    fy = -d / 2 - 0.3

    def at(lx, lz):
        return (x + lx * c - fy * s, y + lx * s + fy * c, z + lz)
    side = rnd.choice((-1, 1))
    if rnd.random() < 0.7:
        box(gd, at(side * w * 0.28, 3.6), (1.6, 0.4, 3.6), p=6, rot=(0, 0, yaw), cuts=1)
    wx = -side * w * rnd.uniform(0.12, 0.3)
    wz = h * rnd.uniform(0.55, 0.7)
    if rnd.random() < 0.45:                                                  # open: the dark opening, its shutters folded back
        box(gd, at(wx, wz), (1.3, 0.4, 1.8), p=6, rot=(0, 0, yaw), cuts=1)
        for k in (-1, 1):
            box(gs, at(wx + k * 2.1, wz), (0.6, 0.45, 1.8), p=6, rot=(0, 0, yaw), cuts=1)
    else:                                                                    # shut against the noon sun
        box(gs, at(wx, wz), (1.5, 0.45, 1.9), p=6, rot=(0, 0, yaw), cuts=1)
    return at(wx, wz)


# (worker B, medieval.py `_wall_path`)
def wall_path(g, pts, h, t=4.0, sink=3.0):
    """(job 6, item 56: the outer wall read as a row of rounded slabs stepping down the hill) one continuous wall along
    (x, y, z_foot) points: its foot sunk into the ground, its top `h` over the foot, so it follows the slope as one
    piece; square ends."""
    from mathutils import Matrix
    from mathutils import Matrix
    verts, faces = [], []
    for (x, y, z) in pts:
        verts += [(x, y - t / 2, z - sink), (x, y - t / 2, z + h), (x, y + t / 2, z + h), (x, y + t / 2, z - sink)]
    for i in range(len(pts) - 1):
        a, b = 4 * i, 4 * (i + 1)
        for k in range(3):
            faces.append([a + k, b + k, b + k + 1, a + k + 1])
    faces.append([3, 2, 1, 0])
    n = 4 * (len(pts) - 1)
    faces.append([n, n + 1, n + 2, n + 3])
    g._add(verts, faces, Matrix.Identity(4), smooth=False)


# (worker B, medieval.py `_crenels`)
def crenels(g, ax, ay, az, bx, by, bz, w=3.0, gap=2.2, h=3.2, d=2.6):
    """Square merlons along a wall top from (ax, ay, az) to (bx, by, bz) (crisp teeth: the kit's small rounded merlons
    read as a row of beads at game scale)."""
    L = math.hypot(bx - ax, by - ay)
    n = max(1, int((L + gap) / (w + gap)))
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    off = (L - (n * w + (n - 1) * gap)) / 2
    for k in range(n):
        t = (off + k * (w + gap) + w / 2) / max(L, 1e-6)
        box(g, (ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t + h / 2), (w / 2, d / 2, h / 2), p=14, cuts=1, rot=(0, 0, ang))


# (worker B, medieval.py `_crown_tree`)
def crown_tree(gt, gl, gl2, gsh, x, y, z, h, seed=0, kind="oak", lean=0.0):
    """(job 6, item 56: the near oaks read as stacks of shiny balls) a broadleaf grown as a crown of many small leaf
    masses: the trunk forks into limbs, each limb forks again, and every shoot ends in a cluster of small flattened
    masses, so the crown's edge is lumpy and broken with sky holes; the masses on the sun's side (upper left) in the lit
    tone, the rest and the crown's inner body in the shade tones; no sheen (the strip's side light models it). `kind`
    "oak" (broad, low, wide-reaching), "lime" (taller, domed), "apple" (small, round, low). Returns the crown's top."""
    rnd = random.Random(seed)
    sp_ = {"oak": (0.3, 7, 66, 0.42, 0.072), "lime": (0.28, 6, 40, 0.44, 0.08), "apple": (0.36, 5, 66, 0.38, 0.1)}[kind]
    tf, nl, spread, reach, cr = sp_
    th = h * tf
    r0 = max(1.0, h * 0.042)
    top_ = (x + lean * h * 0.3, y, z + th)
    mid_ = (x + lean * h * 0.12 + rnd.uniform(-1, 1) * h * 0.02, y, z + th * 0.5)
    gt.capsule((x, y, z - 1.0), mid_, r0 * 1.15, r0 * 0.95)
    gt.capsule(mid_, top_, r0 * 0.95, r0 * 0.7)
    masses = []
    for k in range(nl):
        t = (k + 0.5) / nl
        a = math.radians(-spread + 2 * spread * t + rnd.uniform(-8, 8))
        f = rnd.uniform(0.75, 1.0)
        b = (mid_[0] + (top_[0] - mid_[0]) * f, y, mid_[2] + (top_[2] - mid_[2]) * f)
        L = h * reach * rnd.uniform(0.8, 1.1) * (1.0 - 0.25 * math.cos(a) ** 2 if kind == "oak" else 1.0)
        fk = (b[0] + math.sin(a) * L * 0.55, y + rnd.uniform(-1, 1) * h * 0.04, b[2] + math.cos(a) * L * 0.55)
        gt.capsule(b, fk, r0 * 0.55, r0 * 0.34)
        for sg in (-1, 1):
            a2 = a + math.radians(sg * rnd.uniform(16, 30))
            L2 = L * rnd.uniform(0.42, 0.55)
            tip = (fk[0] + math.sin(a2) * L2, fk[1] + rnd.uniform(-1, 1) * h * 0.04, fk[2] + math.cos(a2) * L2 * (0.9 if kind == "oak" else 1.0))
            gt.capsule(fk, tip, r0 * 0.32, r0 * 0.16)
            for j in range(rnd.randint(3, 5)):
                rr = h * cr * rnd.uniform(0.7, 1.15)
                c = (tip[0] + rnd.uniform(-1, 1) * rr * 0.9, tip[1] + rnd.uniform(-1, 1) * rr * 0.5, tip[2] + rnd.uniform(-0.3, 1.0) * rr * 0.6)
                masses.append((c, rr))
        masses.append((fk, h * cr * 1.1))
    # the leader: the crown's top, a few masses over the trunk (so the crown domes, not an umbrella)
    lead = (top_[0] + rnd.uniform(-1, 1) * h * 0.04, y, z + h * 0.8 - h * cr)
    gt.capsule(top_, lead, r0 * 0.5, r0 * 0.25)
    for j in range(4 if kind != "apple" else 2):
        rr = h * cr * rnd.uniform(0.9, 1.25)
        masses.append(((lead[0] + (j - 1.5) * h * 0.07 + rnd.uniform(-1, 1) * h * 0.03, y + rnd.uniform(-1, 1) * rr * 0.4, lead[2] + rnd.uniform(-0.6, 0.3) * rr), rr))
    xs = [c[0] for c, _ in masses]
    zs = [c[2] for c, _ in masses]
    cxm, czm = (min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2
    # the crown's inner body (shade), well inside the masses, so the edge stays broken
    gsh.blob((cxm, y + h * 0.05, czm - h * 0.05), ((max(xs) - min(xs)) * 0.3, h * 0.12, (max(zs) - min(zs)) * 0.24), p=2.2, cuts=3)
    n0, n1 = len(gl.bm.verts), len(gl2.bm.verts)
    topz = z
    for (c, rr) in masses:
        lit = (c[0] - cxm) / max(1.0, max(xs) - min(xs)) - (c[2] - czm) / max(1.0, max(zs) - min(zs)) < -0.05
        (gl if lit else gl2).blob(c, (rr * rnd.uniform(1.0, 1.3), rr * 0.8, rr * rnd.uniform(0.62, 0.8)), p=2.0, cuts=2)
        topz = max(topz, c[2] + rr * 0.7)
    _jitter(gl, n0, (x, y, z + h * 0.7), 0.1, seed, 0.3 / max(1.0, h * 0.02))
    _jitter(gl2, n1, (x, y, z + h * 0.7), 0.1, seed + 1, 0.3 / max(1.0, h * 0.02))
    note_base("tree:" + kind, x, y, z, h)
    return (x, y, topz)


# (worker B, medieval.py `_hedgerow`)
def hedgerow(g, g2, pts, r, rnd, gap=0.0, gt=None, oaks=None):
    """(job 6, item 56: the audit's hedges were chains of identical round lumps at even steps) a hedgerow along (x, y, z)
    points: one continuous body whose height wanders (a swept band), looser crowns of their own sizes breaking its top
    at uneven spacing, gaps where a gate or a lost stretch is. `oaks` (a list) gets the points where a hedgerow oak
    could stand in it."""
    # resample the line every r * 0.7
    line = []
    for (ax, ay, az), (bx, by, bz) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(bx - ax, bz - az) / (r * 0.7)))
        for k in range(n):
            t = k / n
            line.append((ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t))
    line.append(pts[-1])
    runs, cur, skip = [], [], 0
    for p in line:
        if skip:
            skip -= 1
            continue
        if gap and len(cur) > 4 and rnd.random() < gap * 0.35:
            runs.append(cur)
            cur = []
            skip = rnd.randint(1, 3)
            continue
        cur.append(p)
    runs.append(cur)
    ph = rnd.uniform(0, 6.3)
    for run in runs:
        if len(run) < 3:
            continue
        rad = [r * (0.72 + 0.22 * math.sin(ph + i * 0.9) + 0.12 * rnd.random()) for i in range(len(run))]
        rad[0] *= 0.6
        rad[-1] *= 0.6
        path = [(x, y, z + rr * 0.55) for (x, y, z), rr in zip(run, rad)]
        sweep(g, path, rad, squash=0.7, segs=8)
        i = rnd.randint(0, 2)
        while i < len(run):
            x, y, z = run[i]
            rr = r * rnd.uniform(0.45, 0.85)
            (g2 if rnd.random() < 0.5 else g).blob((x + rnd.uniform(-1, 1) * r * 0.3, y - r * 0.1, z + rad[i] * 1.05 + rr * 0.25),
                                                   (rr * rnd.uniform(1.0, 1.5), rr * 0.7, rr * 0.8), p=2.0, cuts=2)
            i += rnd.randint(2, 5)
        if oaks is not None and len(run) > 8:
            oaks.append(run[rnd.randint(2, len(run) - 3)])


# (worker B, medieval.py `_mm_wall`)
def field_wall(pt, ground, x0, x1, y, h, seed, gaps=(), body=None, cope=None, t=5.0, outline=0.3, step=6.0, pal=None):
    """(job 6, item 56: the moor's walls were chains of identical round beads) a dry-stone wall that follows the ground
    from x0 to x1 at depth y: one battered body in straight runs between sample points (its foot sunk), a course line
    and a few joints on its face, a darker cope along its top; breaks at `gaps` [(xa, xb)] for a gate or a stile and
    where the ground does."""
    MM = dict({"dark": 0x3E3A44, "stone_dk": 0x7E838A}, **(pal or {}))
    rnd = random.Random(seed)
    body = MM["stone_dk"] if body is None else body
    cope = _mixc(body, MM["dark"], 0.3) if cope is None else cope
    gb, gc, gj = pt.g(body, outline=outline), pt.g(cope, outline=0.0), pt.g(_mixc(body, MM["dark"], 0.45), outline=0.0, highlight=False)
    xs, x = [], x0
    while x < x1:
        xs.append(x)
        x += step * rnd.uniform(0.8, 1.2)
    xs.append(x1)
    pts = [(x_, ground(x_, y)) for x_ in xs]
    for (xa, za), (xb, zb) in zip(pts, pts[1:]):
        if za is None or zb is None or any(a <= (xa + xb) / 2 <= b for a, b in gaps):
            continue
        ha, hb = h * rnd.uniform(0.94, 1.06), h * rnd.uniform(0.94, 1.06)
        gb.slab([(xa, za - 2.0), (xb, zb - 2.0), (xb, zb + hb), (xa, za + ha)], y, t)
        gc.slab([(xa - 0.2, za + ha - 0.2), (xb + 0.2, zb + hb - 0.2), (xb + 0.2, zb + hb + h * 0.22), (xa - 0.2, za + ha + h * 0.2)], y, t * 0.8)
        gj.capsule((xa, y - t / 2 - 0.1, za + ha * 0.48), (xb, y - t / 2 - 0.1, zb + hb * 0.5), max(0.18, h * 0.03))
        if rnd.random() < 0.6:
            jx = xa + (xb - xa) * rnd.uniform(0.2, 0.8)
            jz = za + (zb - za) * (jx - xa) / max(0.1, xb - xa)
            lo = rnd.random() < 0.5
            gj.capsule((jx, y - t / 2 - 0.1, jz + (0.08 if lo else 0.55) * h), (jx + rnd.uniform(-0.6, 0.6), y - t / 2 - 0.1, jz + (0.42 if lo else 0.9) * h),
                       max(0.16, h * 0.025))


# (worker B, medieval.py `_mm_hawthorn`)
def hawthorn(gt, gl, gl2, x, y, z, h, seed=0, side=1):
    """(job 6, item 56: the moor's hawthorns were flat pads tilted like plates, a bonsai or an umbrella acacia) a
    wind-shorn hawthorn: a trunk leaning downwind with a kink, many thin limbs all streaming to the lee side, a low dense
    crown of many small clumps on their outer halves whose top rises from the windward side to the lee (sheared), and
    bare twigs sticking out on the windward edge."""
    rnd = random.Random(seed)
    r0 = max(0.8, h * 0.05)
    k1 = (x + side * h * 0.08, y, z + h * 0.22)
    k2 = (x + side * h * 0.24, y, z + h * 0.36)
    gt.capsule((x, y, z - 1.0), k1, r0 * 1.2, r0)
    gt.capsule(k1, k2, r0, r0 * 0.75)
    clumps = []
    nl = 11
    for k in range(nl):
        u = k / (nl - 1)
        base = (k1[0] + (k2[0] - k1[0]) * (0.3 + 0.7 * u), y + rnd.uniform(-1, 1) * h * 0.05, k1[2] + (k2[2] - k1[2]) * (0.3 + 0.7 * u))
        a = math.radians(rnd.uniform(8, 42) + (12 if k % 3 == 0 else 0))
        L = h * rnd.uniform(0.4, 0.72) * (0.7 + 0.5 * u)
        tip = (base[0] + side * math.cos(a) * L, base[1] + rnd.uniform(-1, 1) * h * 0.06, base[2] + math.sin(a) * L * 0.8)
        gt.capsule(base, tip, r0 * 0.42, r0 * 0.14)
        for j in range(rnd.randint(6, 9)):
            f = rnd.uniform(0.35, 1.08)
            c = (base[0] + (tip[0] - base[0]) * f, tip[1] + rnd.uniform(-1, 1) * h * 0.06, base[2] + (tip[2] - base[2]) * f + rnd.uniform(-0.02, 0.06) * h)
            clumps.append(c)
    # the shear: nothing above a line rising from the windward edge to the lee
    xs = [c[0] for c in clumps]
    xw, xl = (min(xs), max(xs)) if side > 0 else (max(xs), min(xs))
    n0, n1 = len(gl.bm.verts), len(gl2.bm.verts)
    for c in clumps:
        u = (c[0] - xw) / (xl - xw) if xl != xw else 0.5
        cap = z + h * (0.5 + 0.32 * u)
        cz = min(c[2], cap - h * 0.03 * rnd.uniform(0.5, 2.0))
        rr = h * rnd.uniform(0.045, 0.072)
        lit = cz > z + h * (0.44 + 0.28 * u) and rnd.random() < 0.85
        (gl if lit else gl2).blob((c[0], c[1], cz), (rr * rnd.uniform(1.15, 1.45), rr * 0.95, rr * rnd.uniform(0.72, 0.92)), p=2.0, cuts=2)
    _jitter(gl, n0, (x, y, z + h * 0.6), 0.12, seed, 0.6 / max(1.0, h * 0.02))
    _jitter(gl2, n1, (x, y, z + h * 0.6), 0.12, seed + 1, 0.6 / max(1.0, h * 0.02))
    # bare twigs on the windward edge (the wind kills the shoots there)
    for k in range(5):
        b = (xw + side * h * rnd.uniform(0.02, 0.1), y - h * 0.04, z + h * rnd.uniform(0.34, 0.5))
        gt.capsule(b, (b[0] - side * h * rnd.uniform(0.06, 0.12), b[1], b[2] + h * rnd.uniform(0.02, 0.08)), r0 * 0.12, r0 * 0.06)
    note_base("tree:hawthorn", x, y, z, h)


# (worker B, medieval.py `_sarsen`)
def sarsen(g, x, y, z, w, d, h, seed, lean=0.0, yaw=0.0):
    """(item 56: the circle's stones were round-topped slabs like gravestones) a rough sarsen: a blocky slab whose faces
    are dressed flat but uneven, its top broken at a slant, sunk into the turf."""
    rnd = random.Random(seed)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    box(g, (x, y, z + h / 2 - 2.0), (w / 2, d / 2, h / 2 + 2.0), p=7.0, cuts=3, rot=(0, lean, yaw), taper=(1.0, rnd.uniform(0.72, 0.9)),
        shift=(rnd.uniform(-0.12, 0.12), 0.0))
    _jitter(g, n0, (x, y, z + h / 2), 0.07, seed, 0.05)
    g.bm.verts.ensure_lookup_table()
    tilt = rnd.uniform(-0.25, 0.25)
    for v in g.bm.verts[n0:]:
        if v.co.z > z + h * 0.8:
            v.co.z -= max(0.0, (v.co.x - x) * tilt)


# (worker B, medieval.py `_ht_cog`)
def cog_hull(pt, x, y, z, pal=None):
    """(job 6, item 56: a mast with yard and shrouds stood on the quay stones with no ship) a cog moored in the basin, bow
    to the right: a deep clinker hull whose sheer rises to a straight raked stem and a high sternpost, the sterncastle on
    its stern and the forecastle over the stem, a stepped mast with its sail furled on the lowered yard, shrouds to the
    chainwales, a forestay to the stem, a rudder hung on the sternpost. Returns the masthead (the pennant's foot)."""
    HT = dict({"hull": 0x5A4636, "hull_dk": 0x46362C, "hull_lt": 0x7C6650, "sail": 0xE2D8C4, "tar": 0x34302C, "wood": 0x7A6450}, **(pal or {}))
    gh, ghd, ghl = pt.g(HT["hull"], outline=0.5), pt.g(HT["hull_dk"], outline=0.0), pt.g(HT["hull_lt"], outline=0.0)
    gc, gr = pt.g(HT["wood"], outline=0.4), pt.g(HT["tar"], outline=0.0)
    B = 18.0                                  # half the beam
    X = [-74, -62, -46, -28, -10, 8, 26, 44, 60, 72, 80]
    top = [34, 29, 25.5, 24, 23.5, 23.5, 24, 25.5, 28.5, 33, 38]
    bot = [-6, -12, -14, -14, -14, -14, -14, -14, -12, -6, 2]
    for i in range(len(X) - 1):
        gh.slab([(x + X[i], z + bot[i]), (x + X[i + 1], z + bot[i + 1]), (x + X[i + 1], z + top[i + 1]), (x + X[i], z + top[i])], y, 2 * B)
    # the strakes (the clinker laps), a wale, the rail along the sheer
    for k, (dz, g_, r_) in enumerate(((-4.0, ghl, 0.5), (-9.5, ghd, 0.9), (-15.0, ghl, 0.5), (-20.0, ghl, 0.5))):
        for i in range(len(X) - 1):
            a, b = top[i] + dz, top[i + 1] + dz
            if a < 0.5 and b < 0.5:
                continue
            g_.capsule((x + X[i], y - B - 0.4, z + max(a, 0.5)), (x + X[i + 1], y - B - 0.4, z + max(b, 0.5)), r_)
    for i in range(len(X) - 1):
        gc.capsule((x + X[i], y - B - 0.2, z + top[i] + 0.6), (x + X[i + 1], y - B - 0.2, z + top[i + 1] + 0.6), 1.0)
    # the sterncastle: a raised deck on posts with a rail, overhanging the stern a little
    box(gc, (x - 60, y, z + 36), (17, B + 1.2, 3.0), p=6, cuts=1)
    for k in range(6):
        gc.capsule((x - 75 + k * 6, y - B - 1.0, z + 39), (x - 75 + k * 6, y - B - 1.0, z + 46), 0.7)
    gc.capsule((x - 76, y - B - 1.0, z + 46.4), (x - 45, y - B - 1.0, z + 46.4), 0.9)
    box(gh, (x - 60, y, z + 31), (15, B + 0.4, 3.0), p=6, cuts=1)
    # the forecastle: a triangular platform over the stem
    gc.slab([(x + 54, z + 34), (x + 86, z + 41), (x + 86, z + 45), (x + 54, z + 40)], y, 2 * B - 4)
    for k in range(4):
        gc.capsule((x + 58 + k * 8, y - B + 1.0, z + 40 + k * 1.6), (x + 58 + k * 8, y - B + 1.0, z + 46 + k * 1.6), 0.6)
    # the rudder on the sternpost
    gr.slab([(x - 76, z + 30), (x - 74, z + 30), (x - 72, z - 6), (x - 82, z - 4)], y, 2.0)
    # the mast, a fighting top, the lowered yard and the furled sail
    mx = x + 6
    cyl(gc, (mx, y, z + 20), (mx, y, z + 184), 2.4, bevel=0.6, segs=12)
    cyl(gc, (mx, y, z + 160), (mx, y, z + 166), 6.0, bevel=0.6, segs=14)
    yz = z + 128
    gc.capsule((mx - 54, y - 3, yz), (mx + 58, y - 3, yz), 1.4, 1.2)
    furl = [(mx - 50 + k * 10.4, y - 4, yz - 2.4 - 1.4 * math.sin(math.pi * k / 10)) for k in range(11)]
    sweep(pt.g(HT["sail"], outline=0.4), furl, [2.2 + 1.6 * math.sin(math.pi * k / 10) + 0.4 * ((k * 7) % 3) / 2 for k in range(11)], squash=0.8,
              segs=10)
    for k in range(4):                         # the gaskets round the furled sail
        gx = mx - 34 + k * 22
        gr.capsule((gx, y - 7.8, yz - 0.8), (gx, y - 7.8, yz - 6.6), 0.45)
    # the standing rigging: shrouds from the masthead to the chainwales, the forestay to the stem, halyard and lifts
    mh = (mx, y, z + 164)
    for cx_ in (-22.0, -12.0, 22.0, 32.0):
        gr.capsule(mh, (mx + cx_, y - B - 1.2, z + top[5] + 1.0), 0.32)
    gr.capsule(mh, (x + 84, y, z + 44), 0.36)
    gr.capsule((mx, y - 1, z + 182), (mx - 54, y - 3, yz), 0.25)
    gr.capsule((mx, y - 1, z + 182), (mx + 58, y - 3, yz), 0.25)
    return (mx, y, z + 184)


# (worker B, industrial.py `_vg_scots_pine`)
def scots_pine(gt, gt2, gc, gc2, x, y, z, h, seed=0):
    """(job 6, item 56 #5: a bare trunk under six stacked flat pads wider than its limbs reach) a Scots pine: a grey-brown
    lower trunk turning orange above a kink, long crooked limbs from its upper third, each reaching out to a flat-topped
    clump of needles at its tip, so the crown is a few irregular plates at their own heights, flat on top, dark below."""
    from world.common import _jitter
    rnd = random.Random(seed)
    r0 = h * 0.04
    k1 = (x + h * 0.02, y, z + h * 0.5)
    k2 = (x - h * 0.03, y, z + h * 0.8)
    gt.capsule((x, y, z - 2), k1, r0 * 1.15, r0 * 0.85)
    gt2.capsule(k1, k2, r0 * 0.85, r0 * 0.55)
    # limbs: (height share on the trunk, side, reach, rise) and their clumps
    limbs = ((0.62, -1, 0.3, 0.1), (0.66, 1, 0.34, 0.06), (0.72, -1, 0.2, 0.16), (0.76, 1, 0.22, 0.18), (0.8, 0, 0.06, 0.14))
    for k, (u, side, reach, rise) in enumerate(limbs):
        bz = z + h * u
        bx = x + (k2[0] - x) * (u - 0.5) / 0.3 if u > 0.5 else x
        mx = bx + side * h * reach * 0.55
        mz = bz + h * rise * 0.35 + h * rnd.uniform(-0.02, 0.02)
        tx_, tz_ = bx + side * h * reach + rnd.uniform(-1, 1) * h * 0.02, bz + h * rise
        gt2.capsule((bx, y, bz), (mx, y - 1, mz), r0 * 0.42, r0 * 0.3)
        gt2.capsule((mx, y - 1, mz), (tx_, y - 1, tz_), r0 * 0.3, r0 * 0.16)
        # the clump: a flat plate on the limb's tip, wider than tall, flat on top; a lit top layer over a dark underside
        w = h * rnd.uniform(0.09, 0.13) * (1.0 if side else 1.15)
        subs = ((0.0, 0.0, 1.0), (-0.6, -0.025, 0.62), (0.7, 0.02, 0.55)) if side else ((0.0, 0.0, 1.0), (0.55, 0.03, 0.6))
        for j, (ox, oz, sc0) in enumerate(subs):
            cx_, cz_ = tx_ + side * ox * w + (ox * w if not side else 0), tz_ + oz * h
            for gg, dz, sc in ((gc, -h * 0.012, 1.0), (gc2, h * 0.014, 0.84)):
                gg.bm.verts.ensure_lookup_table()
                n0 = len(gg.bm.verts)
                gg.blob((cx_, y - 2 - (2 if gg is gc2 else 0), cz_ + dz * sc0), (w * sc * sc0, w * 0.5 * sc * sc0, h * 0.04 * sc * (0.6 + 0.4 * sc0)),
                        p=2.6, cuts=3)
                _jitter(gg, n0, (cx_, y, cz_), 0.18, seed + k * 7 + j * 3 + (1 if gg is gc2 else 0), 0.08)
    note_base("tree:pine", x, y, z, h)


# (worker B, industrial.py `_vg_portal`)
def tunnel_portal(pt, tx, vy, dz, seed=0, pal=None):
    """(item 56 #3: the portal read as a boulder on two white stilts) a tunnel mouth: a bedded rock face across the
    line with the hillside rising over it, and in it a dressed stone portal (a rectangular face with a cornice, a
    semicircular arch ringed with voussoirs, wing walls splaying out to the cutting's sides), the dark bore behind."""
    VG = dict({"cream": 0xD8D0BE, "forest": 0x5C7650, "stone": 0x9AA0A6, "stone_lt": 0xB4B8BC, "window": 0x3C3B42}, **(pal or {}))
    rnd = random.Random(seed)
    gpo, gpo2 = pt.g(VG["stone_lt"], outline=0.5), pt.g(VG["stone"], outline=0.4)
    gv = pt.g(_mixc(VG["stone_lt"], VG["cream"], 0.4), outline=0.3)
    # the rock face of the cutting
    strata_cliff(pt, (0x6C6760, 0x5C5852), [(tx - 70, vy + 4), (tx - 30, vy - 2), (tx + 34, vy - 2), (tx + 60, vy + 6)], 30, dz - 8,
                     [(14, 1.5), (10, 4.0), (16, -0.5), (12, 3.4)], seed=seed, outline=0.4, joint=(10.0, 24.0), cap=VG["forest"])
    r, sp = 16.0, dz + 20.0
    face = [(tx - 26, dz - 1), (tx - r, dz - 1), (tx - r, sp)] + [(tx - r * math.cos(math.pi * k / 12), sp + r * math.sin(math.pi * k / 12)) for k in range(1, 12)] + \
        [(tx + r, sp), (tx + r, dz - 1), (tx + 26, dz - 1), (tx + 26, dz + 46), (tx - 26, dz + 46)]
    gpo.slab(face, vy - 8, 6)
    box(gpo2, (tx, vy - 9, dz + 48), (29, 3.6, 2.4), p=12, cuts=1)                       # the cornice
    box(gpo, (tx, vy - 8, dz + 53), (26, 3.0, 3.0), p=12, cuts=1)                        # the parapet over it
    for k in range(9):                                                                   # the voussoirs
        a0, a1 = math.pi * k / 9, math.pi * (k + 1) / 9
        q = [(tx + r * math.cos(a), sp + r * math.sin(a)) for a in (a0, a1)]
        q += [(tx + (r + 5.2) * math.cos(a), sp + (r + 5.2) * math.sin(a)) for a in (a1, a0)]
        (gv if k % 2 else gpo).slab(q, vy - 11.4, 0.8)
    for s in (-1, 1):                                                                    # wing walls
        gpo2.slab([(tx + s * 26, dz - 1), (tx + s * 46, dz - 1), (tx + s * 46, dz + 8), (tx + s * 26, dz + 36)], vy - 6, 4)
    bore = [(tx - r + 0.6, dz), (tx + r - 0.6, dz), (tx + r - 0.6, sp)] + [(tx + (r - 0.6) * math.cos(math.pi * k / 12), sp + (r - 0.6) * math.sin(math.pi * k / 12))
                                                                       for k in range(1, 12)] + [(tx - r + 0.6, sp)]
    pt.g(0x26262C, outline=0.0, highlight=False).slab(bore, vy - 5, 2)
    pt.g(VG["window"], outline=0.0, highlight=False).slab(bore, vy - 9.6, 0.4)
    _ = rnd


# -- (item 15) the World's Fair city: the future as the twentieth century promised it ------------------------------------
# Four landmark pieces for the Future's City and its Moon outpost. Each carries its own scale cue (a door, a row of
# windows, a rail), so it reads at game scale beside the units. The palette is a dict: WF_CITY (charcoal, white,
# magenta, mint) for the City, WF_MOON (violet, star white, the shared mint signal) for the Moon; any key can be passed.
WF_CITY = dict(white=0xE8EAF0, white_dk=0xC4C8D2, char=0x2E323C, char2=0x4C525E, accent=0xC2457E, signal=0x3AE0B0,
               glass=0x4E5C72, glass_lt=0x8A9CB4, window=0xFFE6C0, metal=0x8A8E9A)
WF_MOON = dict(white=0xE6E4F0, white_dk=0xB8B4CC, char=0x2A2638, char2=0x4A4660, accent=0x7460B0, signal=0x3FE0B0,
               glass=0x4A4466, glass_lt=0xD6D0EE, window=0xFFE4BC, metal=0x9A98AC)


def _wf(pal):
    return dict(WF_CITY, **(pal or {}))


def saucer_tower(pt, x, y, z, h, pal=None, seed=0, st=None, deck=1.0, at=0.76, ring2=None, cage=None):
    """A saucer-topped tower on a stalk: a low drum of a lobby with its door and glazed band at the foot, three thin
    buttress fins flaring out round the stalk's base, a tapering stalk with the lift shaft's glazed strip up its face, and
    at the top a saucer in tiers: a shallow cone under it, a glazed observation ring with its mullions, the deck over it
    with a coloured fascia, a smaller upper deck and a needle mast with its light. Returns (the needle's tip, the
    observation ring's front point).
    A family, not copies (opt-in; the defaults draw the first one): `deck` scales the saucer's width, `at` is the
    saucer's height up the stalk as a share of `h`, `ring2` (a share of `h`) adds a second, smaller glazed ring of a
    restaurant lower on the stalk, and `cage` (-1 left, 1 right) runs an open lift cage up the stalk's side, its car
    part way up."""
    W = _wf(pal)
    rnd = random.Random(seed)
    gw, gw2 = pt.g(W["white"], outline=0.45), pt.g(W["white_dk"], outline=0.4)
    gc, gg = pt.g(W["char"], outline=0.3), pt.g(W["glass"], finish="gloss", outline=0.35)
    rs0, rs1 = h * 0.048, h * 0.03
    zs = z + h * at
    cyl(gw2, (x, y, z), (x, y, z + 9), rs0 * 2.4, rs0 * 2.3, bevel=0.5, segs=20)              # the lobby drum
    cyl(gg, (x, y, z + 4.5), (x, y, z + 7.4), rs0 * 2.42, bevel=0.2, segs=20)
    box(gc, (x - rs0 * 0.6, y - rs0 * 2.35, z + 3.2), (1.8, 0.5, 3.2), p=8, cuts=1)          # its door
    for k in range(3):                                                                       # the buttress fins
        a = math.degrees(math.radians(-90 + (k - 1) * 120 + rnd.uniform(-6, 6)))
        gw.slab([(x, z + 1), (x + rs0 * 2.3, z + 1), (x + rs0 * 0.3, z + h * 0.17), (x, z + h * 0.17)], y, 1.4, rot=(0, 0, a),
                origin=(x, y, 0))
    cyl(gw, (x, y, z + 2), (x, y, zs), rs0, rs1, bevel=0.4, segs=16)                         # the stalk
    gg.capsule((x, y - rs0 * 0.97, z + 10), (x, y - rs1 * 0.97, zs - 1), 0.9, 0.7)            # the lift's glazed strip
    if ring2 is not None:                                # a restaurant's ring lower on the stalk
        z2 = z + h * ring2
        r2 = h * 0.085
        pt.g(W["white_dk"], outline=0.4).lathe([(rs0 * 0.9, 0.0), (r2 * 0.98, h * 0.03), (0.01, h * 0.03)], (x, y, z2 - h * 0.03), (x, y, z2),
                                               segs=24)
        cyl(gg, (x, y, z2), (x, y, z2 + h * 0.03), r2, bevel=0.3, segs=24)
        cyl(gw, (x, y, z2 + h * 0.03), (x, y, z2 + h * 0.042), r2 * 1.05, r2 * 1.0, bevel=0.3, segs=24)
        gm2 = pt.g(W["white"], outline=0.0)
        for k in range(7):
            a = math.radians(-90 + (k - 3) * 24)
            box(gm2, (x + math.cos(a) * r2 * 1.005, y + math.sin(a) * r2 * 1.005, z2 + h * 0.015), (0.4, 0.3, h * 0.015), p=6, cuts=1,
                rot=(0, 0, math.degrees(a) + 90))
    if cage is not None:                                 # an open lift cage up the stalk's side, its car part way up
        cx_ = x + cage * (rs0 + 2.6)
        gk = pt.g(W["metal"], outline=0.25)
        for dx_ in (-1.3, 1.3):
            gk.capsule((cx_ + dx_, y - 1.2, z + 9), (cx_ + dx_ * 0.8 - cage * (rs0 - rs1), y - 1.2, zs - 2), 0.6)
        nb = max(4, int((zs - z - 11) / 9))
        for k in range(nb + 1):                          # the cage's rungs
            t = k / nb
            zz = z + 9 + (zs - 2 - z - 9) * t
            ox = -cage * (rs0 - rs1) * t
            gk.capsule((cx_ - 1.3 + ox, y - 1.2, zz), (cx_ + 1.3 + ox, y - 1.2, zz), 0.45)
        tc = 0.42 + rnd.uniform(-0.06, 0.06)
        zc = z + 9 + (zs - 2 - z - 9) * tc
        box(pt.g(W["accent"], outline=0.3), (cx_ - cage * (rs0 - rs1) * tc, y - 1.6, zc), (2.2, 1.6, 3.0), p=6, cuts=1)  # the car
    R = h * 0.17 * deck
    pt.g(W["white_dk"], outline=0.4).lathe([(rs1, 0.0), (R * 0.98, h * 0.045), (0.01, h * 0.045)], (x, y, zs - h * 0.045), (x, y, zs), segs=28)
    cyl(gg, (x, y, zs), (x, y, zs + h * 0.034), R, bevel=0.3, segs=28)                     # the observation ring
    gm = pt.g(W["white"], outline=0.0)
    for k in range(9):                                                                       # its mullions, the front half
        a = math.radians(-90 + (k - 4) * 19)
        box(gm, (x + math.cos(a) * R * 1.005, y + math.sin(a) * R * 1.005, zs + h * 0.017), (0.45, 0.35, h * 0.017), p=6, cuts=1,
            rot=(0, 0, math.degrees(a) + 90))
    cyl(gw, (x, y, zs + h * 0.034), (x, y, zs + h * 0.052), R * 1.04, R * 0.98, bevel=0.4, segs=28)   # the deck
    cyl(pt.g(W["accent"], outline=0.0, highlight=False), (x, y, zs + h * 0.036), (x, y, zs + h * 0.041), R * 1.045, bevel=0.1, segs=28)
    cyl(gw2, (x, y, zs + h * 0.052), (x, y, zs + h * 0.07), R * 0.56, R * 0.5, bevel=0.3, segs=22)   # the upper deck
    top = zs + h * 0.07 + h * 0.16
    pt.g(W["metal"], outline=0.3).capsule((x, y, zs + h * 0.07), (x, y, top), 0.9, 0.35)
    if st is not None:
        st.amb("blink", "bd.light", (x, y - 0.5, top + 1.2), period=1400 + seed % 7 * 60, tint=W["signal"])
        st.light((x, y - R, zs + h * 0.017), 5)
    return (x, y, top), (x, y - R, zs + h * 0.017)


def monorail(pt, x0, x1, y, ground, track_z, pal=None, seed=0, spacing=(74, 118), train=None, st=None):
    """A monorail: a box beam of white concrete with its running rail on top, carried on Y pylons at their own spacing
    (a tapering column from a footing, forking into a cradle under the beam); `ground(x)` gives the footing's height.
    `train` (x of its middle, cars) sets a train on the beam: rounded cars straddling it, a nose at each end, a glazed
    band with mullions, a coloured stripe and a door on each car. Returns the pylons' x."""
    W = _wf(pal)
    rnd = random.Random(seed)
    gw, gw2 = pt.g(W["white"], outline=0.45), pt.g(W["white_dk"], outline=0.4)
    gc, gm = pt.g(W["char2"], outline=0.3), pt.g(W["metal"], outline=0.25)
    L = x1 - x0
    box(gw2, ((x0 + x1) / 2, y, track_z - 2.6), (L / 2, 2.6, 2.6), p=12, cuts=1)                 # the beam
    box(gc, ((x0 + x1) / 2, y - 2.7, track_z - 4.6), (L / 2, 0.3, 0.5), p=6, cuts=1)            # its shadowed lower lip
    gm.capsule((x0, y, track_z + 0.4), (x1, y, track_z + 0.4), 0.55)                            # the running rail
    xs = []
    x = x0 + rnd.uniform(10, 30)
    while x < x1 - 10:
        gz = ground(x)
        box(gw2, (x, y, gz + 1.2), (4.2, 4.2, 1.6), p=12, cuts=1)                              # the footing
        cyl(gw, (x, y, gz + 2.6), (x, y, track_z - 12), 2.6, 1.9, bevel=0.3, segs=12)           # the column
        for s in (-1, 1):                                                                      # the fork into the cradle
            gw.capsule((x, y, track_z - 12), (x + s * 4.4, y, track_z - 5.4), 1.4, 1.1)
        box(gw, (x, y, track_z - 5.6), (5.4, 2.9, 0.8), p=10, cuts=1)
        xs.append(x)
        x += rnd.uniform(*spacing)
    if train is not None:
        tx, n = train
        gb, gs = pt.g(W["white"], finish="gloss", outline=0.45), pt.g(W["accent"], outline=0.0, highlight=False)
        gg, gd = pt.g(W["glass"], finish="gloss", outline=0.3), pt.g(W["char"], outline=0.0, highlight=False)
        cl = 24.0
        xa = tx - n * cl / 2
        for k in range(n):
            cx = xa + cl * (k + 0.5)
            box(gb, (cx, y - 0.2, track_z + 3.6), (cl / 2 - 0.8, 3.6, 3.8), p=6, cuts=2)           # the car
            box(gg, (cx, y - 3.75, track_z + 4.9), (cl / 2 - 2.4, 0.3, 1.3), p=8, cuts=1)          # its glazed band
            for j in range(4):
                box(gb, (cx - cl / 2 + 3.4 + j * (cl - 6.8) / 3, y - 3.95, track_z + 4.9), (0.35, 0.3, 1.3), p=6, cuts=1)
            box(gs, (cx, y - 3.8, track_z + 2.4), (cl / 2 - 1.0, 0.3, 0.45), p=6, cuts=1)          # the stripe
            box(gd, (cx + (k % 2 * 2 - 1) * cl * 0.22, y - 3.85, track_z + 3.6), (1.4, 0.3, 2.6), p=6, cuts=1)  # a door
        for s, xe in ((-1, xa), (1, xa + n * cl)):                                             # the noses
            gb.blob((xe + s * 3.0, y - 0.2, track_z + 3.4), (6.0, 3.5, 3.4), p=2.4, taper=(1.0, 1.0))
            gg.blob((xe + s * 5.2, y - 1.6, track_z + 4.8), (2.6, 2.2, 1.4), p=2.2)
        if st is not None:
            st.light((tx, y - 4, track_z + 4.9), 5)
    return xs


def boomerang_roof(pt, x, y, z, w, d, h, pal=None, seed=0, flip=False, thick=1.4, lit=False):
    """A low pavilion under a boomerang roof (the World's Fair's diner and ticket hall): a glazed front between white
    mullions on a plinth, a door with its little canopy, and over it a thin roof slab bent in a shallow V whose two
    wings rise to their tips, the longer one higher, a coloured fascia along its edge, raked steel struts under the tips.
    `flip` mirrors it. `thick` is the roof slab's depth; `lit` puts the warm light of the hall's interior behind the
    lower part of the glazing, between the mullions, so the hall reads as a building at small sizes. Returns the door's
    point."""
    W = _wf(pal)
    rnd = random.Random(seed)
    s = -1 if flip else 1
    gw, gg = pt.g(W["white"], outline=0.45), pt.g(W["glass"], finish="gloss", outline=0.35)
    gc, ga = pt.g(W["char2"], outline=0.3), pt.g(W["accent"], outline=0.0, highlight=False)
    box(pt.g(W["white_dk"], outline=0.4), (x, y, z + 0.9), (w / 2 + 1.0, d / 2 + 1.0, 0.9), p=12, cuts=1)   # the plinth
    box(gg, (x, y, z + 1.8 + h / 2), (w / 2, d / 2, h / 2), p=12, cuts=1)                       # the glazed hall
    if lit:                                              # the interior's light seen through the glass's lower part
        box(pt.g(W["window"], glow=True), (x, y - d / 2 - 0.12, z + 1.8 + h * 0.36), (w / 2 - 0.6, 0.1, h * 0.3), p=8, cuts=1)
    n = max(3, int(w / 8))
    for k in range(n + 1):
        box(gw, (x - w / 2 + k * w / n, y - d / 2 - 0.3, z + 1.8 + h / 2), (0.45, 0.35, h / 2), p=6, cuts=1)
    dx = x - s * w * 0.18
    box(pt.g(W["char"], outline=0.0, highlight=False), (dx, y - d / 2 - 0.5, z + 1.8 + 3.4), (2.0, 0.3, 3.4), p=6, cuts=1)   # the door
    box(gw, (dx, y - d / 2 - 2.2, z + 1.8 + 7.6), (3.2, 2.2, 0.35), p=8, cuts=1)                 # its canopy
    zr = z + 1.8 + h + 0.4
    lw, rw = w * 0.62, w * 0.72                                                                # the wings, the longer one higher
    lt, rt = zr + w * 0.12 + rnd.uniform(0, 2), zr + w * 0.22 + rnd.uniform(0, 2)
    top = [(x - s * lw, lt), (x - s * w * 0.06, zr), (x + s * w * 0.06, zr), (x + s * rw, rt)]
    bot = [(x + s * rw, rt - thick), (x + s * w * 0.06, zr - thick), (x - s * w * 0.06, zr - thick), (x - s * lw, lt - thick)]
    gw.slab(top + bot, y, d + 8)
    ga.slab([(px, pz + 0.55) for px, pz in top] + [(px, pz - 0.25) for px, pz in reversed(top)], y - d / 2 - 4.05, 0.3)   # the fascia
    for tx_, tz_ in ((x - s * lw * 0.9, lt - 1.2), (x + s * rw * 0.9, rt - 1.2)):                 # the raked struts (into the slab)
        gc.capsule((tx_, y - d / 2 - 1.5, tz_), (x + (tx_ - x) * 0.84, y - d / 2 - 1.5, z + 1.8), 0.7)
    return (dx, y - d / 2 - 0.5, z + 1.8 + 3.4)


def rocket_gantry(pt, x, y, z, h, pal=None, seed=0, side=1, st=None):
    """A rocket on its launch table beside its gantry: a finned rocket (a white body with coloured bands, a row of
    portholes under the ogive nose, three swept fins, one to the front), on a table over a dark flame pit; the gantry a
    square lattice tower of four legs braced in X panels, two access arms with their rails reaching the rocket, a
    platform with a short crane jib on top and its warning light. `side` puts the gantry left (-1) or right (1).
    Returns (the nose's tip, the gantry's top)."""
    W = _wf(pal)
    rnd = random.Random(seed)
    gw, gw2 = pt.g(W["white"], outline=0.45), pt.g(W["white_dk"], outline=0.4)
    gc, ga = pt.g(W["char"], outline=0.35), pt.g(W["accent"], outline=0.3)
    gm = pt.g(W["metal"], outline=0.3)
    rr = h * 0.06
    zb = z + h * 0.07
    box(gw2, (x, y, z + h * 0.035), (rr * 2.4, rr * 2.0, h * 0.035), p=12, cuts=1)              # the launch table
    box(pt.g(W["char"], outline=0.0, highlight=False), (x, y - rr * 2.0 - 0.3, z + h * 0.03), (rr * 1.1, 0.3, h * 0.022), p=6, cuts=1)  # the pit
    L = h * 0.82
    gw.lathe([(0.01, 0.0), (rr * 0.92, 0.0), (rr, L * 0.08), (rr, L * 0.62), (rr * 0.86, L * 0.76), (rr * 0.52, L * 0.9), (rr * 0.18, L * 0.98),
              (0.01, L)], (x, y, zb), (x, y, zb + L), segs=20)                                  # the body and its ogive nose
    for f, t in ((0.18, 0.035), (0.6, 0.025)):                                                # its bands
        cyl(ga, (x, y, zb + L * f), (x, y, zb + L * (f + t)), rr * 1.015, bevel=0.1, segs=20)
    for k in range(3):                                                                        # the portholes
        pz = zb + L * (0.66 + 0.055 * k)
        rz = rr * (1.0 - 0.14 * (pz - zb - L * 0.62) / (L * 0.14))
        cyl(gc, (x - 0.0, y - rz * 0.98, pz), (x, y - rz * 0.98 - 0.4, pz), rr * 0.16, bevel=0.1, segs=12)
    for k, a in enumerate((-90.0, 30.0, 150.0)):                                              # the fins, one to the front
        gfin = ga if k == 0 else gc
        gfin.slab([(x + rr * 0.6, zb + L * 0.02), (x + rr * 2.3, zb - h * 0.03), (x + rr * 2.1, zb + L * 0.08), (x + rr * 0.6, zb + L * 0.24)],
                  y, 1.2, rot=(0, 0, a), origin=(x, y, 0))
    gx = x + side * (rr * 2.4 + h * 0.07)                                                     # the gantry
    gwid, gh = h * 0.07, h * 0.94
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        gm.capsule((gx + sx * gwid, y + sy * gwid * 0.8, z), (gx + sx * gwid * 0.8, y + sy * gwid * 0.7, z + gh), 0.6, 0.45)
    nseg = 9
    for k in range(nseg):
        z0, z1 = z + gh * k / nseg, z + gh * (k + 1) / nseg
        wa, wb = gwid * (1 - 0.2 * k / nseg), gwid * (1 - 0.2 * (k + 1) / nseg)
        gm.capsule((gx - wa, y - wa * 0.8, z0), (gx + wb, y - wb * 0.8, z1), 0.3)
        gm.capsule((gx + wa, y - wa * 0.8, z0), (gx - wb, y - wb * 0.8, z1), 0.3)
        gm.capsule((gx - wb, y - wb * 0.8, z1), (gx + wb, y - wb * 0.8, z1), 0.28)
    for f in (0.42, 0.7):                                                                     # the access arms with their rails
        az = z + gh * f
        x_in = x + side * rr * 1.05
        box(gw2, ((gx + x_in) / 2, y - 1.0, az), (abs(gx - x_in) / 2, 2.0, 0.7), p=10, cuts=1)
        gm.capsule((gx, y - 2.8, az + 2.6), (x_in, y - 2.8, az + 2.6), 0.28)
        for t in (0.25, 0.5, 0.75):
            px_ = gx + (x_in - gx) * t
            gm.capsule((px_, y - 2.8, az + 0.6), (px_, y - 2.8, az + 2.6), 0.22)
    box(gw2, (gx, y, z + gh + 0.8), (gwid * 1.2, gwid * 1.0, 0.8), p=10, cuts=1)               # the platform
    gm.capsule((gx, y, z + gh + 1.6), (gx, y, z + gh + 9), 0.5)                                # the crane's mast and jib
    gm.capsule((gx, y, z + gh + 8.6), (gx - side * h * 0.09, y, z + gh + 6.4), 0.4)
    gm.capsule((gx - side * h * 0.09, y, z + gh + 6.4), (gx - side * h * 0.09, y, z + gh + 1.0 - rnd.uniform(0, 2)), 0.15)
    tip = (x, y, zb + L)
    if st is not None:
        st.amb("blink", "bd.light", (gx, y - 0.5, z + gh + 9.8), period=1100 + seed % 5 * 70, tint=W["signal"])
    return tip, (gx, y, z + gh + 9)
