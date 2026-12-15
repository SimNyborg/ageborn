"""Shared model detail for the world items of art round world wave D (Track WORLD-D: the Future and Cosmic turrets,
forts, bases and base skins to the detail standard; `look_world.py` opts them in and checks them).

Only WORLD-D's items import this module, so a change here re-renders none of the other waves' items. The helpers
follow the lessons of waves A-C (docs/art-round/world-d.md, "Lessons to apply from the start"):
- a turret's plinth or footing sits a value step below its head: long panels, soft joints, only the lit coping bright;
- the boxes round the base mounts are calm, not plain: the base's own plating at low contrast;
- a base has a lit side and a shadow side (tone groups 12-20 levels apart in the render) and a turned form;
- new shapes read at 50 px: at least 6 lu across the short side, light on dark or dark on light;
- no decorative glow (T-R5, ART-8): a light appears only where the fiction needs one (a lamp, a lit window, a weapon's
  charge on its event), small and in one colour family (the age's mint); a seam is a value step, never a neon line.
Every helper adds parts to a joint in character space (authored lu: a turret's parts are scaled by TURRET_SCALE at
render).
"""
import math
import random

from mathutils import Matrix

from ageborn_art import face as F
from ageborn_art import look
from ageborn_art.geometry import Geo

from world.common import BASE_YAW, cyl, project

# -- the Future works palette (wave D): engineered ceramic and composite, not neon ----------------------------------
# a warm grey ceramic in three tone groups (lit, mid, shadow: the painted turned form, about 18-22 levels apart in
# fill), each with a close second tone for the panels' seeded order; the joints a darker core (a soft value step)
CER_LIT = ("#CDCFD1", "#C6C9CC")
CER_MID = ("#B3B7BC", "#ADB1B7")
CER_SH = ("#989DA5", "#92979F")
CER_CORE = "#9398A0"          # the core between the panels (a joint: a soft darker step, not a line)
CHAR = "#262A31"              # charcoal composite: collars, plinths, frames
CHAR_LT = "#3A3F48"
CHAR_LIT = "#4C525C"          # a collar's lit upper bevel (light on dark)
GUNMETAL = "#4A5059"
STEEL_LT = "#9AA1AA"          # bright machined steel: a muzzle lip, a bolt ring
GLASS_DK = "#2B3440"          # dark glass (a visor, an unlit window): cel-shaded, never a glow
GLASS_SKY = "#566A7C"         # the sky's reflection on its upper half
MINT_LAMP = "#7DF2CC"         # the age's one light colour (a lamp's lens, a lit window): small
MINT_LAMP_CORE = "#E2FFF5"
HAZARD_LT = "#D8D6CC"         # pale hazard chevrons (low saturation, A11)
HEX_PALE = "#E6E8EA"


# -- the painted light split ----------------------------------------------------------------------------------------
def screen_u(p, axis, r, yaw=BASE_YAW):
    """Where a point sits across a round form on the screen: -1 at its left limb, 0 on its axis, 1 at its right limb
    (`axis` = (x, y) in character space, `r` its radius at the point's height)."""
    sx = project(p, yaw)[0]
    ax = project((axis[0], axis[1], p[2]), yaw)[0]
    return max(-1.0, min(1.0, (sx - ax) / max(1e-6, r)))


def turned_group(u, v=0.5, cuts=(-0.18, 0.42), lean=0.25):
    """The tone group of a panel on a turned form lit from the upper left: 0 lit, 1 mid, 2 shadow, from its place
    across the form (u, -1..1) and its height (v, 0 at the foot .. 1 at the top: the upper courses a little lit)."""
    t = u - lean * (v - 0.5)
    return 0 if t < cuts[0] else (1 if t < cuts[1] else 2)


# -- panels on a surface of revolution -------------------------------------------------------------------------------
def sector_panel(g, axis, radius_at, a0, a1, z0, z1, relief=0.45, depth=1.2, na=None, nz=2, squash=1.0):
    """One panel of a surface of revolution about a vertical axis at `axis` (x, y): the sector a0..a1 (radians, char
    space; -pi/2 faces the camera before the yaw) from z0 to z1, its outer face `relief` lu proud of radius_at(z), its
    inner face `depth` lu under it: a closed shell with a smooth outer face (it turns with the form)."""
    ax, ay = axis
    na = na or max(2, int(abs(a1 - a0) / math.radians(7)) + 1)
    out, inn = [], []
    for j in range(nz + 1):
        z = z0 + (z1 - z0) * j / nz
        r = radius_at(z)
        for i in range(na + 1):
            a = a0 + (a1 - a0) * i / na
            ca, sa = math.cos(a), math.sin(a) * squash
            out.append((ax + (r + relief) * ca, ay + (r + relief) * sa, z))
            inn.append((ax + (r - depth) * ca, ay + (r - depth) * sa, z))
    n = len(out)
    verts = out + inn
    W = na + 1
    faces = []
    for j in range(nz):
        for i in range(na):
            a, b, c, d = j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i
            faces.append([a, b, c, d])
            faces.append([n + d, n + c, n + b, n + a])
    for i in range(na):                                  # bottom and top walls
        faces.append([i, n + i, n + i + 1, i + 1])
        t = nz * W
        faces.append([t + i, t + i + 1, n + t + i + 1, n + t + i])
    for j in range(nz):                                  # the two side walls
        a, d = j * W, (j + 1) * W
        faces.append([a, d, n + d, n + a])
        a, d = j * W + na, (j + 1) * W + na
        faces.append([a, n + a, n + d, d])
    g._add(verts, faces, Matrix.Identity(4), smooth=True)
    return g


def lathe_panels(rig, joint, axis, radius_at, rows, tone, relief=0.45, gap=0.6, squash=1.0, skip=None, seed=0,
                 highlight=False, team_outline=0.0, yaw=BASE_YAW):
    """Ceramic panels on a surface of revolution (the Spire, a turret's drum), in place of thin seam lines (stripes at
    game scale): `rows` = [(z0, z1, [a0, a1, ...] edges in degrees)], each row's panels between consecutive edges,
    cut `gap` lu apart (the core shows in the joint: a soft value step). `tone(p, u, v, row, col, rnd)` -> a hex, or
    "team" / "team_dk" for a team panel (two tones, `look.team_part`); p is the panel's centre, u its place across
    the form (screen_u), v its height in the rows (0-1). `skip(p, row, col)` -> True leaves a panel out. Returns the
    {colour: Geo} groups (before they are given to the rig, for decals that need the surface)."""
    rnd = random.Random(seed)
    groups = {}
    zmin, zmax = min(r[0] for r in rows), max(r[1] for r in rows)
    for ri, (z0, z1, edges) in enumerate(rows):
        for ci, (e0, e1) in enumerate(zip(edges, edges[1:])):
            zm = (z0 + z1) / 2
            rm = radius_at(zm)
            am = math.radians((e0 + e1) / 2)
            p = (axis[0] + rm * math.cos(am), axis[1] + rm * math.sin(am) * squash, zm)
            if skip and skip(p, ri, ci):
                continue
            u = screen_u(p, axis, rm, yaw)
            v = (zm - zmin) / max(1e-6, zmax - zmin)
            c = tone(p, u, v, ri, ci, rnd)
            if c is None:
                continue
            ga = gap / 2 / max(4.0, rm)
            sector_panel(groups.setdefault(c, Geo()), axis, radius_at, math.radians(e0) + ga, math.radians(e1) - ga,
                         z0 + gap / 2, z1 - gap / 2, relief=relief + (0.25 if c in ("team", "team_dk") else 0.0),
                         squash=squash)
    return groups


def give(rig, joint, groups, highlight=False, outline=0.0, finish="matte"):
    """Hands lathe_panels' groups to the rig (team panels in team and team-dark, no line between the two)."""
    for c, g in groups.items():
        if c == "team":
            rig.part(joint, g, team=True, outline=outline)
        elif c == "team_dk":
            look.team_part(rig, joint, g, outline=outline)
        else:
            rig.part(joint, g, c, outline=outline, highlight=highlight, finish=finish)


def face_xz(p, yaw=BASE_YAW):
    """The (x, z) that `Face.hit` takes for a character-space point p (where the view ray through p meets y = 0), so a
    decal lands on the surface seen at p's place on the screen."""
    view, _, _ = F._basis(yaw)
    t = p[1] / view.y
    return (p[0] - view.x * t, p[2] - view.z * t)


# -- collars, lamps, markings -----------------------------------------------------------------------------------------
def collar(rig, joint, axis, z, r, h=8.0, color=CHAR, lit=CHAR_LIT, squash=1.0, segs=40):
    """A structural collar round a round form (in place of a neon ring): a charcoal band with a lit upper bevel (light
    on dark: it reads as a turned ring at game scale) and a darker lower lip."""
    ax, ay = axis
    g = Geo()
    cyl(g, (ax, ay, z - h / 2), (ax, ay, z + h / 2 - 1.6), r, bevel=0.8, segs=segs, squash=(1.0, squash))
    rig.part(joint, g, color)
    g = Geo()
    cyl(g, (ax, ay, z + h / 2 - 2.0), (ax, ay, z + h / 2), r - 0.4, r - 1.6, bevel=0.5, segs=segs,
        squash=(1.0, squash))
    rig.part(joint, g, lit, outline=0)


def lamp(rig, joint, p, r=2.2, normal=(0.0, -1.0, 0.0), housing=CHAR, lens=MINT_LAMP, core=MINT_LAMP_CORE,
         name=None):
    """A small functional lamp (the only kind of light the fiction needs: T-R5): a dark cup housing a little proud of
    the surface with a mint lens in it. `normal` is the direction the lamp faces (char space)."""
    nx, ny, nz = normal
    L = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
    nx, ny, nz = nx / L, ny / L, nz / L
    x, y, z = p
    g = Geo()
    cyl(g, (x - nx * 0.6, y - ny * 0.6, z - nz * 0.6), (x + nx * 1.4, y + ny * 1.4, z + nz * 1.4), r * 1.45, r * 1.3,
        bevel=0.4, segs=14)
    rig.part(joint, g, housing, outline=0.4)
    lj = name or joint
    if name:
        rig.joint(name, joint, p)
    g = Geo().blob((x + nx * 1.5, y + ny * 1.5, z + nz * 1.5), (r, r, r), p=2.0, cuts=3)
    rig.part(lj, g, glow=lens, outline=0)
    g = Geo().blob((x + nx * 2.3 - 0.4, y + ny * 2.3, z + nz * 2.3 + 0.4), (r * 0.45, r * 0.45, r * 0.45), p=2.0,
                   cuts=2)
    rig.part(lj, g, glow=core, outline=0)


def hex_ring(face, g, center, s=1.0, w=1.4, depth=0.4, dot=True):
    """The Future hex emblem as a decal on `face` at screen (x, z) `center`: a ring 6.4 x s lu across (a shape that
    reads at 50 px from s 1.0) and a centre dot."""
    c = face.hit(*center)
    r = 3.2 * s
    pts = [(r * math.cos(math.radians(30 + 60 * k)), r * math.sin(math.radians(30 + 60 * k))) for k in range(7)]
    face.stroke(g, c, pts, w * s, depth)
    if dot:
        face.decal(g, c, F.ellipse(0, 0, 1.1 * s, 1.1 * s, 10), depth)
    return g


def chevrons(face, g, center, n=3, w=4.0, h=5.0, step=5.4, t=1.6, depth=0.4, point=1):
    """Hazard chevrons as decals on `face` (screen right/up lu): `n` > marks pointing toward +x (`point` 1) or -x,
    `w` x `h` each, `step` apart, stroke `t`: a bold industrial marking that reads by shape at game scale."""
    cx, cz = center
    for k in range(n):
        x0 = cx + (k - (n - 1) / 2) * step
        pts = [(x0 - point * w / 2, cz + h / 2), (x0 + point * w / 2, cz), (x0 - point * w / 2, cz - h / 2)]
        c = face.hit(x0, cz)
        face.stroke(g, c, [(px - x0, pz - cz) for px, pz in pts], t, depth)
    return g
