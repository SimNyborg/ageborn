"""Shared model detail for the world items of art round world wave B (Track WORLD-B: the Medieval and Gunpowder
turrets, forts, bases and base skins to the detail standard; `look_world.py` opts them in and checks them).

Only WORLD-B's items import this module, so a change here re-renders none of WORLD-A's items. The helpers follow
the wave A lessons (docs/art-round/COMMON.md section 5): shapes that must read are at least 2.5 lu on their short
side, a value step of 15 levels or a line between neighbours, two-tone team zones (team plus team-dark), plain boxes
round the base mounts, footings a clear value step from the base behind them. Every helper adds parts to a joint in
character space (authored lu: a turret's parts are scaled by TURRET_SCALE at render).
"""
import math
import random

from ageborn_art import face as F
from ageborn_art import look
from ageborn_art.geometry import Geo

from world.common import box


def flat_face(rig, joint, geos):
    """A `face.Face` for decals painted flat on a cloth or wall that faces the camera's side (-y in character space):
    its basis is the plane's own (screen x = x, screen z = z), so `K.scr(face, p)` is (x, z) and a decal lies in the
    plane. (`Face`'s own basis is the camera's: on a flat banner under the world items' yaw (-12, a fort's -28) and
    the 16 degree elevation, an emblem's receding side and top sank behind the cloth, so the Keep's paw kept one toe
    of three and its chevron one arm.)"""
    from mathutils import Vector
    fc = F.Face(rig, joint, geos)
    fc.view, fc.right, fc.up = Vector((0.0, 1.0, 0.0)), Vector((1.0, 0.0, 0.0)), Vector((0.0, 0.0, 1.0))
    return fc


def ashlar(rig, joint, courses, colors, depth, gap=0.5, p=6.0, seed=0, core=None, tone_of=None):
    """Dressed ashlar: `courses` = [(z0, z1, [x0, x1, x2, ...]), ...] bottom up, each course a row of rounded blocks
    between consecutive x edges, spanning `depth` (y0, y1) and cut `gap` apart so the joints read as dark lines over
    `core` (a joint-coloured box behind the blocks, (colour, inset) or None). The blocks take `colors` in a seeded,
    uneven order (no regular alternation: a pattern of pale and dark pills was the Stone pilot's S1), or by
    `tone_of(course, block)` -> index."""
    y0, y1 = depth
    rnd = random.Random(seed)
    groups = {}
    for ci, (z0, z1, xs) in enumerate(courses):
        for k, (a, b) in enumerate(zip(xs, xs[1:])):
            c = ((a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
            r = ((b - a) / 2 - gap / 2, (y1 - y0) / 2 - gap / 2, (z1 - z0) / 2 - gap / 2)
            i = tone_of(ci, k) if tone_of else (0 if rnd.random() < 0.55 else 1 + int(rnd.random() * (len(colors) - 1)))
            g = groups.setdefault(i % len(colors), Geo())
            box(g, c, r, p=p, cuts=2)
    for i, g in sorted(groups.items()):
        rig.part(joint, g, colors[i])
    if core:
        col, inset = core
        zs = [z for z0, z1, _ in courses for z in (z0, z1)]
        xs = [x for _, _, xx in courses for x in xx]
        g = Geo()
        box(g, ((min(xs) + max(xs)) / 2, (y0 + y1) / 2, (min(zs) + max(zs)) / 2),
            ((max(xs) - min(xs)) / 2 - inset, (y1 - y0) / 2 - inset, (max(zs) - min(zs)) / 2 - inset * 0.5), p=6, cuts=2)
        rig.part(joint, g, col, outline=0, highlight=False)


def chips(rig, joint, spots, color, y, outline=0.4):
    """Chips knocked off block corners on a face toward the camera (-y): `spots` = [(x, z, w, h, corner)], each a
    small slab in a lighter stone (the fresh break) reaching into the block from the corner point (x, z): `corner`
    names the block's corner (+1 upper right, -1 upper left, +2 lower right, -2 lower left)."""
    g = Geo()
    for x, z, w, h, cor in spots:
        sx = -1 if cor in (1, 2) else 1
        sz = 1 if cor in (1, -1) else -1
        pts = [(x, z), (x + sx * w, z), (x + sx * w, z - sz * h * 0.55), (x + sx * w * 0.45, z - sz * h)]
        if sx * sz < 0:
            pts = pts[::-1]
        g.slab(pts, y, 0.5)
    rig.part(joint, g, color, outline=outline)


def timber_sill(rig, joint, x0, x1, y0, y1, color, h=1.5, w=3.0):
    """A dark timber sill under a footing (wave A's S3): planks along the front and back and their ends, so the
    footing stands clear of the base's lit mount platform."""
    from world.common import plank
    g = Geo()
    for y in (y0 + w / 2, y1 - w / 2):
        plank(g, (x0, y, h * 0.5), (x1, y, h * 0.5), w, h, up=(0, 0, 1))
    for x in (x0 + w / 2, x1 - w / 2):
        plank(g, (x, y0, h * 0.5), (x, y1, h * 0.5), w, h, up=(0, 0, 1))
    rig.part(joint, g, color, outline=0.5)


def paw(face, g, center_xz, s=1.0, depth=0.4):
    """The Medieval bear paw drawn to read at game scale (milestone 1 review, nit 1: four small toes merged into a pale
    blob at 1x): a broad pad and three bold toes, each toe clear of the pad and of its neighbours by about s lu, the
    whole about 6.4 s wide and 6.6 s tall."""
    c = face.hit(*center_xz)
    face.decal(g, c, F.ellipse(0, -1.5 * s, 2.5 * s, 1.85 * s, 18), depth)
    for a in (146, 90, 34):
        u = math.cos(math.radians(a)) * 3.25 * s
        v = math.sin(math.radians(a)) * 3.25 * s - 0.35 * s
        face.decal(g, c, F.ellipse(u, v, 0.98 * s, 1.08 * s, 14), depth)
    return g


def tower_blocks(rig, joint, cx, cy, r_at, courses, tones, a0=1.0, a1=2.0, gap=0.4, proud=0.45, seed=0,
                 tone_of=None, outline=0, bevel=0.45):
    """Curved ashlar on the visible half of a round tower (milestone 1 review, S2-2: calm, not plain, where the turret
    mounts are): `courses` = [(z0, z1, n), ...] bottom up, n blocks between the angles a0 and a1 (in units of pi; the
    camera looks along +y, so 1-2 is the near half), staggered course by course. Each block is a band of the tower's
    own curvature (a lathe ring cut by two planes through the axis) `proud` lu off the radius `r_at(z)` and `gap` lu
    from its neighbours, so a joint reads as a soft step to the tower's skin behind, not a dark line. Tones per block
    from `tone_of(course, block)` (an index into `tones`) or seeded."""
    rnd = random.Random(seed)
    for ci, (z0, z1, n) in enumerate(courses):
        zm = (z0 + z1) / 2
        r = r_at(zm) + proud
        span = (a1 - a0) * math.pi / n
        off = 0.5 * span if ci % 2 else 0.0
        da = gap / max(r, 1e-3)
        for k in range(-1, n + 1):
            aa = a0 * math.pi + k * span + off + da / 2
            ab = aa + span - da
            lo, hi = max(aa, a0 * math.pi - 0.2), min(ab, a1 * math.pi + 0.2)
            if hi - lo < span * 0.3:
                continue
            h = z1 - z0
            # (two rings just inside the bevels keep the face's smooth normals level: with the bevel's rings alone
            # the normal turned from down to up across the whole course, and the toon step split every course into
            # a lit top half and a dark bottom half, rings again)
            e = min(0.35, h * 0.1)
            prof = [(r - proud - 0.3, gap / 2), (r, gap / 2 + bevel), (r, gap / 2 + bevel + e),
                    (r, h - gap / 2 - bevel - e), (r, h - gap / 2 - bevel), (r - proud - 0.3, h - gap / 2)]
            g = Geo().lathe(prof, (cx, cy, z0), (cx, cy, z1), segs=72)
            g.clip((cx, cy, zm), (math.sin(lo), -math.cos(lo), 0.0))
            g.clip((cx, cy, zm), (-math.sin(hi), math.cos(hi), 0.0))
            i = tone_of(ci, k) if tone_of else int(rnd.random() * len(tones))
            rig.part(joint, g, tones[i % len(tones)], outline=outline)


def ashlar_rubble(rig, joint, pts, colors, seed=0, size=1.0, y_lift=0.0):
    """Angular rubble of dressed blocks where the rounded `common.rubble` stones lay (milestone 1 review, nit 2: the
    pill-stone rubble sat out of style beside the ashlar face): per point a big broken block and a smaller one, tilted
    and turned, in the given tones, inside the old stones' footprint (so the frames keep their size)."""
    rnd = random.Random(seed)
    geos = [Geo() for _ in colors]
    for k, (x, y) in enumerate(pts):
        yaw, tilt = rnd.uniform(-24, 24), rnd.uniform(-9, 9)
        box(geos[k % len(colors)], (x, y + y_lift, 4.0 * size), (7.4 * size, 5.4 * size, 4.4 * size), p=6, cuts=2,
            rot=(tilt, rnd.uniform(-6, 6), yaw))
        yaw2, tilt2 = rnd.uniform(-30, 30), rnd.uniform(-14, 14)
        box(geos[(k + 1) % len(colors)], (x + 8 * size, y - 2 + y_lift, 2.6 * size), (4.2 * size, 3.2 * size, 2.8 * size),
            p=6, cuts=2, rot=(tilt2, rnd.uniform(-8, 8), yaw2))
    for g, col in zip(geos, colors):
        rig.part(joint, g, col)


def hanging_banner(rig, joint, bx, by, z_top, z_bot, w, notch, rod_color, emblem_color=None, emblem_s=1.0,
                   emblem_z=None, hem=1.4, head=1.4, rod_r=0.8, outline=0.5, emblem=None, rod_finish="matte"):
    """A team banner hanging from a rod on a face toward the camera (-y): the cloth in team, a team-dark head under
    the rod and a team-dark hem along its notched foot (two tones in bands of `head` and `hem` lu: audit rule 5), the
    rod, and an emblem in `emblem_color` on the lit cloth between them: the Medieval paw, or `emblem(face, geo,
    (x, z), s)` (Gunpowder's anchor)."""
    g = Geo().capsule((bx - w / 2 - 1.0, by, z_top + 0.4), (bx + w / 2 + 1.0, by, z_top + 0.4), rod_r)
    rig.part(joint, g, rod_color, finish=rod_finish, outline=outline)
    pts = [(bx - w / 2, z_top), (bx + w / 2, z_top), (bx + w / 2, z_bot), (bx, z_bot + notch), (bx - w / 2, z_bot)]
    ban = Geo().slab(pts, by, 0.9)
    bf = F.Face(rig, joint, [ban])
    rig.part(joint, ban, team=True, outline=outline)
    g = Geo().slab([(bx - w / 2, z_top), (bx + w / 2, z_top), (bx + w / 2, z_top - head), (bx - w / 2, z_top - head)],
                   by - 0.55, 0.3)
    g.slab([(bx - w / 2, z_bot + hem), (bx, z_bot + notch + hem), (bx + w / 2, z_bot + hem), (bx + w / 2, z_bot),
            (bx, z_bot + notch), (bx - w / 2, z_bot)], by - 0.55, 0.3)
    look.team_part(rig, joint, g, outline=0)
    if emblem_color:
        ez = emblem_z if emblem_z is not None else (z_top - head + z_bot + notch + hem) / 2
        from ageborn_art import kit_medieval as K
        g = (emblem or paw)(bf, Geo(), K.scr(bf, (bx, by - 0.5, ez)), s=emblem_s)
        rig.part(joint, g, emblem_color, highlight=False, outline=0)
    return bf
