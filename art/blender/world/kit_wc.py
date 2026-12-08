"""Shared model detail for the world items of art round world wave C (Track WORLD-C: the Industrial and Modern turrets,
forts, bases and base skins to the detail standard; `look_world.py` opts them in and checks them).

Only WORLD-C's items import this module, so a change here re-renders none of the other waves' items. The helpers
follow the lessons of waves A and B (docs/art-round/COMMON.md section 5, docs/art-round/world-c.md): a turret's
plinth sits a value step below its head (long blocks, soft joints, only the lit coping bright), shapes that must read
are at least 2.5 lu on their short side (a new shape 6 lu, light on dark or dark on light), two-tone team zones (team
plus team-dark), calm boxes round the base mounts, a base face with a lit side and a shadow side. Every helper adds
parts to a joint in character space (authored lu: a turret's parts are scaled by TURRET_SCALE at render).
"""
import math
import random

from ageborn_art import face as F
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_medieval as K
from ageborn_art import kit_modern as KM
from ageborn_art import look
from ageborn_art.geometry import Geo

from world.common import TURRET_YAW, box, cyl, project, rock

# the Industrial works palette (turrets_industrial, base_industrial)
BRICK = "#8A6A63"
BRICK_DK = "#735852"
BRICK_JOINT = "#5E4842"     # a soft joint: a darker brick, not a pale mortar line (a step of about 20 levels)
IRON = "#5B6168"
IRON_LT = "#767D86"
IRON_DK = "#454A51"
STEEL = "#A3AAB2"           # bright worked steel: a muzzle ring, a reinforcing band (light on the dark iron)
BRASS = "#9A8A62"
BRASS_LT = "#B8A776"
STRIPE_DK = "#2F2E33"
STRIPE_LT = "#D9CFA8"
CREAM = "#DCD6C8"


def brick_courses(rig, joint, x0, x1, y0, y1, z0, z1, courses, color=BRICK_DK, core=BRICK_JOINT, seed=0,
                  long_=(7.0, 10.0), gap=0.45):
    """A brick footing in `courses` courses of long bricks (each `long_` lu, a running bond) from z0 to z1 across
    x0..x1, its front at y0 and back at y1: rounded bricks cut `gap` apart over a core box in `core`, so the joints
    read as soft value steps (the reviews' S2-1), not as pale lines."""
    rnd = random.Random(seed)
    g = Geo()
    zs = [z0 + (z1 - z0) * k / courses for k in range(courses + 1)]
    for ci, (za, zb) in enumerate(zip(zs, zs[1:])):
        x = x0
        first = True
        while x < x1 - 0.5:
            w = rnd.uniform(*long_) * (0.5 if first and ci % 2 else 1.0)
            xb = min(x1, x + w)
            if x1 - xb < long_[0] * 0.45:
                xb = x1
            box(g, ((x + xb) / 2, (y0 + y1) / 2, (za + zb) / 2),
                ((xb - x) / 2 - gap / 2, (y1 - y0) / 2, (zb - za) / 2 - gap / 2), p=5, cuts=2)
            x = xb
            first = False
    rig.part(joint, g, color)
    g = Geo()
    box(g, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), ((x1 - x0) / 2 - 0.5, (y1 - y0) / 2 - 0.5, (z1 - z0) / 2 - 0.2),
        p=6, cuts=2)
    rig.part(joint, g, core, outline=0, highlight=False)


def works_plinth_wc(rig, r=15.0, h=9.0, sign=True, seed=0, sign_s=0.82, courses=None, sign_big=False, sign_k=None):
    """`turrets_industrial.works_plinth`'s footprint and top (the cap's top at h + 0.2, no wider: the mount frame keeps
    its size) at the detail standard: a dark brick footing in long courses with soft joints, under a riveted iron cap
    plate in the team-dark tone (its team area kept, a value step below the head's lit team), its near edge
    hazard-striped (the coping: the plinth's one bright edge), brass rivets, and the team enamel sign with a cream
    cog on the near face (`sign_big`: 10% larger, where the mount frame needs back the team area its lifts cost;
    `sign_k` sets the scale outright)."""
    d = r * 0.78
    fh = h - 2.4
    n = courses or (2 if fh >= 5.0 else 1)
    brick_courses(rig, "mount", -r, r, 2 - d, 2 + d, 0.0, fh, n, seed=seed)
    g = Geo()
    box(g, (0, 2, h - 1.2), (r + 1.0, d + 1.0, 1.4), p=6)
    look.team_part(rig, "mount", g)                                   # the cap plate in team-dark
    edge = Geo()
    box(edge, (0, 2 - d - 1.05, h - 1.2), (r + 0.6, 0.25, 1.15), p=6, cuts=2)
    ef = F.Face(rig, "mount", [edge], yaw_deg=TURRET_YAW)
    rig.part("mount", edge, STRIPE_LT, outline=0.3)
    g = KI.stripes(ef, Geo(), K.scr(ef, (0, 2 - d - 1.3, h - 1.2)), 2 * r, 2.0, n=int(r / 1.6), slant=0.9)
    rig.part("mount", g, STRIPE_DK, highlight=False, outline=0)
    g = Geo()
    for x in range(int(-r) + 2, int(r) - 1, 5):
        g.sphere((x, 2 - d - 0.8, h - 0.1), 0.75, cuts=2)
    rig.part("mount", g, BRASS_LT, finish="metal", outline=0)
    if sign:
        sx, sz = -r * 0.42, fh * 0.5
        plate = Geo()
        k = sign_k or (1.1 if sign_big else 1.0)
        box(plate, (sx, 2 - d - 0.9, sz), (5.6 * k, 0.5, 3.4 * k), p=5, cuts=2)
        pf = F.Face(rig, "mount", [plate], yaw_deg=TURRET_YAW)
        rig.part("mount", plate, team=True, outline=0.5)
        g = KI.cog(pf, Geo(), K.scr(pf, (sx, 2 - d - 1.5, sz)), s=sign_s)
        rig.part("mount", g, CREAM, highlight=False, outline=0)


def ashlar_wc(rig, joint, x0, x1, z0, z1, y, tones, h=9.0, w=(18.0, 28.0), seed=0, gap=0.3, skip=None,
              tone_z=None, outline=0.0, relief=0.35):
    """Dressed ashlar on a wall whose face toward the camera is at y, in place of `base_skins_kit.ashlar`'s short blocks cut 0.9 lu
    apart and outlined one by one (a wall of pale pills at game scale): long blocks in a running bond, cut `gap` apart
    so the wall behind them shows in the joints as a soft value step, unoutlined, in a seeded, uneven order of `tones`
    (no regular alternation); `tone_z(z)` -> the tone list of the course at height z (a darker dado under a lit upper
    wall: the face's light split). `skip(x, z)` -> True leaves a block out (windows, a gate, a sign). The blocks are
    thin, crisp-cornered plates (`relief` lu proud) with no highlight: deep rounded blocks caught a lit top and a dark
    foot each and read as rows of planks."""
    rnd = random.Random(seed)
    groups = {}
    z = z0
    row = 0
    while z < z1 - 3:
        hh = min(h, z1 - z)
        ts = tone_z(z + hh / 2) if tone_z else tones
        x = x0
        first = True
        while x < x1 - 3:
            bw = rnd.uniform(*w) * (0.5 if first and row % 2 else 1.0)
            xe = min(x1, x + bw)
            if x1 - xe < w[0] * 0.4:
                xe = x1
            if not (skip and skip((x + xe) / 2, z + hh / 2)):
                c = ts[0] if rnd.random() < 0.55 else ts[1 + int(rnd.random() * (len(ts) - 1))]
                box(groups.setdefault(c, Geo()), ((x + xe) / 2, y + (0.6 - relief) / 2, z + hh / 2),
                    ((xe - x) / 2 - gap / 2, (0.6 + relief) / 2, hh / 2 - gap / 2), p=12, cuts=2)
            x = xe
            first = False
        z += hh
        row += 1
    for c, g in groups.items():
        rig.part(joint, g, c, outline=outline, highlight=False)


def formwork_wc(rig, joint, x0, x1, z0, z1, y, tone_z, w=18.0, gap=0.5, seed=0, skip=None):
    """Cast concrete in formwork panels on a wall facing the camera (at y), in place of thin seam lines every 18 lu
    (stripes at game scale): panels `w` lu wide (a little uneven) standing 0.5 lu proud, cut `gap` apart so the seams
    read as soft value steps, in a seeded, uneven order of two close tones; `tone_z(z)` -> the tones of a panel row at
    height z (a darker damp foot under the lit wall). `skip(x0, x1, z0, z1)` -> True leaves a panel out (a door, a
    sign). Rows: the foot (z0 .. z0 + 10) and the wall above it."""
    rnd = random.Random(seed)
    groups = {}
    rows = ((z0, min(z1, z0 + 10.0)), (min(z1, z0 + 10.0), z1))
    for za, zb in rows:
        if zb - za < 2.0:
            continue
        ts = tone_z((za + zb) / 2)
        x = x0
        while x < x1 - 2.0:
            xe = min(x1, x + w * rnd.uniform(0.85, 1.15))
            if x1 - xe < w * 0.4:
                xe = x1
            if not (skip and skip(x, xe, za, zb)):
                c = ts[0] if rnd.random() < 0.6 else ts[1]
                box(groups.setdefault(c, Geo()), ((x + xe) / 2, y - 0.25, (za + zb) / 2),
                    ((xe - x) / 2 - gap / 2, 0.5, (zb - za) / 2 - gap / 2), p=6, cuts=2)
            x = xe
    for c, g in groups.items():
        rig.part(joint, g, c, outline=0)


def pennant_wc(rig, joint, x, y, z0, h=30.0, length=16.0, width=9.0, pole="#6A5A4A", finial="#C8B488"):
    """`kit_wa.pennant` (tie "pole") with no line round its team-dark fly border and disc emblem: the default interior
    line drew a dark ring inside the small team cloth, and with v4's wider outer line the cloth lost a point of team
    share on the frames that show it whole (the Steam Hammer's destroyed frames)."""
    from world import kit_wa as KW
    g = Geo().capsule((x, y, z0), (x, y, z0 + h), 1.1)
    rig.part(joint, g, pole, outline=0.6)
    g = Geo().sphere((x, y, z0 + h + 1.5), 1.8, cuts=2)
    rig.part(joint, g, finial, finish="metal", outline=0.5)
    zt = z0 + h - 1
    g = Geo().slab([(x - 0.5, zt), (x - length, zt - width * 0.35), (x - length * 0.8, zt - width * 0.6),
                    (x - 0.5, zt - width)], y, 1.2)
    rig.part(joint, g, team=True, outline=0.5)
    g = Geo().slab([(x - length + 0.4, zt - width * 0.35), (x - length * 0.8, zt - width * 0.6),
                    (x - length * 0.8 + 2.4, zt - width * 0.62), (x - length + 3.0, zt - width * 0.36)], y - 0.75, 0.3)
    look.team_part(rig, joint, g, outline=0)
    cx, cz = x - length * 0.42, zt - width * 0.42
    pts = [(cx + 2.0 * math.cos(a), cz + 2.0 * math.sin(a)) for a in (2 * math.pi * k / 12 for k in range(12))]
    look.team_part(rig, joint, Geo().slab(pts, y - 0.75, 0.3), outline=0)
    KW.wraps(rig, joint, (x, y, zt - width - 3.6), (x, y, zt - width - 0.6), 1.1, 2, "#8A6A50", w=0.55, outline=0.3)


def ring(g, p0, p1, r, w=None, bevel=0.3, segs=18):
    """A band round an axis from p0 to p1 (a cylinder of radius r: cyl with a bevel)."""
    cyl(g, p0, p1, r, bevel=bevel, segs=segs)
    return g


def axis_pt(o, u, t):
    """o + u * t for 3-vectors."""
    return tuple(a + b * t for a, b in zip(o, u))


# the Modern works palette (turrets_modern, base_modern)
CONCRETE = "#A29F96"
CONCRETE_LT = "#B6B3A9"
CONCRETE_PAD = "#8E8B82"     # the turret pad's weathered concrete: a step under the base's lit platforms
CONCRETE_JOINT = "#75726B"   # a soft formwork joint: a darker concrete, not a line


def concrete_pad_wc(rig, r=16.0, h=5.0, sign=True, seed=0):
    """`turrets_modern.concrete_pad`'s footprint and top at the detail standard: the pad in a weathered concrete a step
    under the base's lit platforms, cast in two long panels whose joint is a soft value step (S2-1: no busy joints), the
    near edge's hazard strip as its one bright coping, and the team sign with a cream chevron in two tones (a team-dark
    rim)."""
    d = r * 0.72
    g = Geo()
    gap = 0.4
    xs = [-r, -r * 0.18 + (0.6 if seed % 2 else -0.6), r]
    for a, b in zip(xs, xs[1:]):
        box(g, ((a + b) / 2, 2, h / 2), ((b - a) / 2 - gap / 2, d, h / 2), p=6)
    rig.part("mount", g, CONCRETE_PAD)
    g = Geo()
    box(g, (0, 2, h / 2), (r - 0.6, d - 0.6, h / 2 - 0.2), p=6, cuts=2)
    rig.part("mount", g, CONCRETE_JOINT, outline=0, highlight=False)
    edge = Geo()
    box(edge, (0, 2 - d - 0.2, h - 1.0), (r - 0.4, 0.3, 1.0), p=6, cuts=2)
    ef = F.Face(rig, "mount", [edge], yaw_deg=TURRET_YAW)
    rig.part("mount", edge, KM.STRIPE_LT, outline=0.3)
    g = KM.stripes(ef, Geo(), K.scr(ef, (0, 2 - d - 0.5, h - 1.0)), 2 * r - 1.0, 1.8, n=int(r / 1.6), slant=0.9)
    rig.part("mount", g, KM.STRIPE_DK, highlight=False, outline=0)
    if sign:
        sx, sz = r * 0.45, h * 0.42
        plate = Geo()
        box(plate, (sx, 2 - d - 0.6, sz), (4.6, 0.5, 2.3), p=5, cuts=2)
        pf = F.Face(rig, "mount", [plate], yaw_deg=TURRET_YAW)
        rig.part("mount", plate, team=True, outline=0.5)
        g = Geo()
        box(g, (sx, 2 - d - 1.15, sz - 1.75), (4.5, 0.2, 0.5), p=4, cuts=1)
        look.team_part(rig, "mount", g, outline=0)
        g = KM.chevron(pf, Geo(), K.scr(pf, (sx, 2 - d - 1.2, sz + 0.3)), s=0.55, n=1, w=1.8)
        rig.part("mount", g, KM.CREAM, highlight=False, outline=0)


def sandbags_tied(rig, joint, r=17.0, rows=2, z0=3.0, arc=(0.1, 0.9), n=7, colors=("#9C8F72", "#B7A98C"),
                  tie="#7C7058", team_top=False, team_dark_odd=True, end_ties=True):
    """`turrets_modern.sandbags` (the same bags in the same ring) at the detail standard: the rows in two tones (the lower
    rows darker, the top row lit), each bag with its tied ends; with `team_top` the top row's odd bags team (as shipped),
    every other one of them in team-dark (two tones, the team area kept)."""
    rows_g = [Geo() for _ in range(rows)]
    ties = Geo()
    gt, gtd = Geo(), Geo()
    ti = 0
    for row in range(rows):
        for k in range(n):
            a = math.pi * (arc[0] + (arc[1] - arc[0]) * k / (n - 1)) + (0.06 if row % 2 else 0)
            x, y = r * math.cos(a) * 0.9, -r * math.sin(a) * 0.55 + 2
            z = z0 + row * 5
            team = team_top and row == rows - 1 and k % 2 == 1
            if team:
                (gtd if (team_dark_odd and ti % 2 == 1) else gt).blob((x, y, z), (5.4, 4.0, 3.0), p=2.6,
                                                                       rot=(0, 0, math.degrees(-a) + 90))
                ti += 1
                continue                                  # (no knots on the team bags: their team area holds)
            rows_g[row].blob((x, y, z), (5.4, 4.0, 3.0), p=2.6, rot=(0, 0, math.degrees(-a) + 90))
            if team_top and row == rows - 1:
                continue                                  # (a knot at a bag's end lies on its neighbour: team)
            ta = math.radians(math.degrees(-a) + 90)
            for s_ in (-1, 1):
                if not end_ties and ((k == 0 and s_ == -1) or (k == n - 1 and s_ == 1)):
                    continue                              # (the ring's two outer knots would widen the frame)
                ties.blob((x + s_ * 5.2 * math.cos(ta), y + s_ * 5.2 * math.sin(ta), z + 0.4), (1.2, 1.4, 1.5), p=2.2)
    for row, g in enumerate(rows_g):
        rig.part(joint, g, colors[0] if row < rows - 1 else colors[1], finish="hair")
    rig.part(joint, ties, tie, outline=0.3)
    if team_top:
        rig.part(joint, gt, team=True, outline=0.5)
        look.team_part(rig, joint, gtd, outline=0.5)


# ------------------------------------------------------------------------ the forts' second pass (world wave C)
STONE = "#A8A194"           # a stone bedded in a fort's bank or round its footings (the Trench Parapet's)
GRASS = "#7E9654"           # wave A's fort grass (forts_stone.GRASS): weeds on the banks and round the footings
TIP = "#CDB48E"             # fresh-split wood: a snapped plank's splintered top (light on the dark timber)
SAND = "#D3C7A3"            # dry sand running from a split bag (a step lighter than the lit bags)


def weeds_geo(tufts, h=4.4, seed=0, g=None):
    """Weed tufts, the world's fort grass (wave A's forts carry it in their banks; a green accent on the brown bank
    that reads at 50 px): three tapered blades each, fanned along x (the forts' yaws of -12 to -38 degrees put world x
    mostly across the screen), leaning a little toward the camera (-y). `tufts` = [(x, y, z[, size])]; z is the
    blades' root (set it a little into the bank)."""
    g = g or Geo()
    rnd = random.Random(seed)
    for t in tufts:
        x, y, z = t[:3]
        s = t[3] if len(t) > 3 else 1.0
        for j in range(3):
            a = math.radians((j - 1) * 28 + rnd.uniform(-7, 7))
            hh = h * s * (1.15 if j == 1 else 0.85) * rnd.uniform(0.92, 1.08)
            x0 = x + (j - 1) * 1.1 * s
            g.capsule((x0, y, z), (x0 + hh * math.sin(a), y - 0.7 * s, z + hh * math.cos(a)), 0.85 * s, 0.4 * s)
    return g


def stones_geo(stones, seed=0, g=None):
    """Stones bedded in a bank or round a footing (wave A's forts): [(x, y, z, r)], lumpy and a little flat."""
    g = g or Geo()
    for k, (x, y, z, r) in enumerate(stones):
        rock(g, (x, y, z), (r, r * 1.2, r * 0.8), seed=seed + k, jag=0.18, p=2.6, cuts=3)
    return g


def spill_geo(top, foot, w=(0.6, 2.6), depth=0.9, g=None):
    """Sand running out of a split bag (a crumble stage's break, not only a fall): a fan from `top` (the split) down
    to `foot`, narrow at the split and spreading as it falls (half-widths w along y, top and foot), lying on the face
    it runs down. The heap it makes on the ground is `heap_geo`."""
    g = g or Geo()
    dx, dz = foot[0] - top[0], top[2] - foot[2]
    half = math.hypot(dx, dz) / 2
    c = ((top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2, (top[2] + foot[2]) / 2)
    g.blob(c, (depth, w[1], half), p=2.0, rot=(0, math.degrees(math.atan2(-dx, dz)), 0), taper=(1.0, w[0] / w[1]))
    return g


def heap_geo(c, r, g=None):
    """A heap of spilled sand on the ground: a low dome (centre c, radii r)."""
    g = g or Geo()
    g.blob(c, r, p=2.0)
    return g


def splinters_geo(x, y, z, w=2.6, n=3, seed=0, axis="y", g=None):
    """A snapped plank's or post's top: `n` short tapered splinters standing on the break at (x, y, z), spread `w`
    along `axis` (the board's width), the middle one tallest."""
    g = g or Geo()
    rnd = random.Random(seed)
    for k in range(n):
        u = (k - (n - 1) / 2) * (2 * w / max(1, n)) * 0.8
        hh = (3.2 if k == n // 2 else 2.1) * rnd.uniform(0.85, 1.15)
        lean = rnd.uniform(-0.5, 0.5)
        if axis == "y":
            g.capsule((x, y + u, z - 0.4), (x + lean * 0.4, y + u + lean, z + hh), 0.85, 0.2)
        else:
            g.capsule((x + u, y, z - 0.4), (x + u + lean, y + lean * 0.4, z + hh), 0.85, 0.2)
    return g


# ------------------------------------------------------------------------ job 2: the forts at game scale (world wave C)
# Wave B's review (docs/art-round/reports/review.md, "Job 4") found that the forts' fine-grained lifts vanish at the
# 40-130 device px a fort spans in battle. So each wall, tower and camp takes the Keep's light split (tone groups 12-20
# levels apart in the render: the upper, lit-side pieces a step lighter, a core shadow toward the base) and one or two
# new shapes of at least 6 lu with a value step against what stands behind them; each trap one bold sign.
#
# Why paint: the toon light (config.LIGHT_DIR) is above and in front with no side component, and the terminator sits at
# n.l 0.30. A wall yawed -38 degrees shows its lane face at n.l 0.21 and its end at 0.28, both in the shadow band, at
# the core shadow's peak; a camp's front (yaw -24) is at 0.32. So the light alone gives a fort lit tops over one dark
# value; the split is painted in tone groups by where a piece sits on the screen.

def lit_t(p, yaw, box_, w_x=0.35, jit=0.0):
    """A piece's place in a fort's light split: 0 at the lit upper left of the face's screen box, 1 at its lower right.
    `p` is the piece's centre (character space), projected as the game draws it (common.project); `box_` is the face's
    screen box (x0, x1, y0, y1 in lu, y up); the height weighs 1 - w_x."""
    sx, sy = project(p, yaw)
    x0, x1, y0, y1 = box_
    u = min(1.0, max(0.0, (sx - x0) / (x1 - x0)))
    v = min(1.0, max(0.0, (sy - y0) / (y1 - y0)))
    return w_x * u + (1.0 - w_x) * (1.0 - v) + jit


def lit_group(t, cuts=(0.40, 0.64)):
    """The tone group of a light-split value: 0 lit, 1 mid, 2 shadow."""
    return 0 if t < cuts[0] else (1 if t < cuts[1] else 2)


def burst_geo(c, r_out, r_in, depth, points=8, rot=(0, 0, 0), g=None):
    """A stencilled burst (an explosive mark): a many-pointed star facing -y at c (Geo.star)."""
    g = g or Geo()
    g.star(c, r_out, r_in, depth, points=points, rot=rot)
    return g


def arrow_slab(x0, x1, z, w, head, y, depth=0.3, g=None, on_x=False):
    """A stencilled arrow pointing +x in the x-z plane (a slab at y): a shaft w lu thick from x0 to x1 - head and a
    head `head` lu long. With `on_x` the same arrow lies in the y-z plane at x = y (on a face toward +x), pointing +y
    (x0, x1 are then y coordinates)."""
    g = g or Geo()
    xh = x1 - head
    pts = [(x0, z - w / 2), (xh, z - w / 2), (xh, z - head * 0.62), (x1, z), (xh, z + head * 0.62), (xh, z + w / 2),
           (x0, z + w / 2)]
    if on_x:     # built at slab y = -x and turned 90 degrees about z: (x, y) -> (-y, x)
        g.slab(pts, -y, depth, rot=(0, 0, 90))
    else:
        g.slab(pts, y, depth)
    return g
