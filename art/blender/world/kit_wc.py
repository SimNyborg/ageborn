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
from ageborn_art import look
from ageborn_art.geometry import Geo

from world.common import TURRET_YAW, box, cyl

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


def works_plinth_wc(rig, r=15.0, h=9.0, sign=True, seed=0, sign_s=0.82, courses=None, sign_big=False):
    """`turrets_industrial.works_plinth`'s footprint and top (the cap's top at h + 0.2, no wider: the mount frame keeps
    its size) at the detail standard: a dark brick footing in long courses with soft joints, under a riveted iron cap
    plate in the team-dark tone (its team area kept, a value step below the head's lit team), its near edge
    hazard-striped (the coping: the plinth's one bright edge), brass rivets, and the team enamel sign with a cream
    cog on the near face (`sign_big`: 10% larger, where the mount frame needs back the team area its lifts cost)."""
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
        k = 1.1 if sign_big else 1.0
        box(plate, (sx, 2 - d - 0.9, sz), (5.6 * k, 0.5, 3.4 * k), p=5, cuts=2)
        pf = F.Face(rig, "mount", [plate], yaw_deg=TURRET_YAW)
        rig.part("mount", plate, team=True, outline=0.5)
        g = KI.cog(pf, Geo(), K.scr(pf, (sx, 2 - d - 1.5, sz)), s=sign_s)
        rig.part("mount", g, CREAM, highlight=False, outline=0)


def ring(g, p0, p1, r, w=None, bevel=0.3, segs=18):
    """A band round an axis from p0 to p1 (a cylinder of radius r: cyl with a bevel)."""
    cyl(g, p0, p1, r, bevel=bevel, segs=segs)
    return g


def axis_pt(o, u, t):
    """o + u * t for 3-vectors."""
    return tuple(a + b * t for a, b in zip(o, u))
