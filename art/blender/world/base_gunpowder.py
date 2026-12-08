"""Gunpowder Age base: the Star Fort (DESIGN A11 Bases).

Cartoon kit v2 (art director plan 2026-09-30): the crumble stages now read at a glance. 75%: cracks,
a merlon and a corner block of the upper tier knocked off (a jagged dark bite), rubble. 50%: a
breach blasted in the lower tier (a dark jagged hole with loose blocks), fire and soot on the upper
tier, the windows go dark, the gun rail bent, the banner torn and tilted. 25%: the cavalier's
parapet sheared off and tipped, the dome knocked askew, a second big fire, the banner hanging by
one corner. Ambient detail: warm lit windows with sills, lanterns by the gate, a cream anchor on the
team banner, gun barrels in the embrasures.

Two tiers of battered sandstone bastions with cannon embrasures, a round bastion tower at the lane
edge, a tall cavalier tower in the middle and a small signal tower behind it under a team-painted
dome. The turret mounts (common.BASE_MOUNTS) are gun platforms on bastion corners: on the lower
tier by the gate, on the upper tier, on top of the round bastion tower and on the cavalier.
Team colour: the dome, a long banner and the flags. Crumble: cracks and a lost merlon (75%), a
broken gun rail and rubble (50%), the dome knocked askew and the top flag gone (25%).
Treasury: powder kegs (1), crates and a cannonball pyramid (2), a gold chest (3).
"""
import math
import random

from ageborn_art import kit_gunpowder as KG
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wb as KB
from world import look_world as LW
from world.common import BASE_YAW, base_module, box, chipped_cracks, cyl, flag, platform, rubble, window

FIRE = "#FFD08A"
FIRE_OUT = "#EE9A5C"
FIRE_CORE = "#FFF3D6"
SOOT = "#5E574E"
HOLE = "#2A2622"


def flames(rig, joint, spots):
    """Cartoon fire: teardrop tongues that lean and curl (outer, body, hot core), not cones."""
    o, g, c = Geo(), Geo(), Geo()
    for x, y, z, k in spots:
        for dx, lean, r, h in ((0.0, 0.25, 6.6, 20.0), (-6.0, -0.35, 4.4, 13.0), (6.0, 0.45, 4.0, 11.0),
                               (2.5, -0.2, 3.0, 8.0)):
            cx, cz = x + dx * k, z + h * 0.42 * k
            o.blob((cx, y + 2, cz), (r * 1.3 * k, r * 0.9 * k, h * 0.62 * k), p=2.0, taper=(1.0, 0.08),
                   shift=(lean * 1.2, 0.0))
            g.blob((cx, y, cz - 0.6 * k), (r * k, r * 0.7 * k, h * 0.5 * k), p=2.0, taper=(1.0, 0.1),
                   shift=(lean, 0.0))
            c.blob((cx, y - 2.5, cz - 2.4 * k), (r * 0.5 * k, r * 0.4 * k, h * 0.28 * k), p=2.0,
                   taper=(1.0, 0.2), shift=(lean * 0.6, 0.0))
    rig.part(joint, o, glow=FIRE_OUT, outline=0)
    rig.part(joint, g, glow=FIRE, outline=0)
    rig.part(joint, c, glow=FIRE_CORE, outline=0)

SAND = "#B8A88A"
SAND_LT = "#CABB9C"
SAND_DK = "#9A8C72"
SAND_DKR = "#857860"
GREEN = "#2E5E4E"
WOOD = "#4A3B2E"
WOOD_LT = "#7A6652"
BRASS = "#C9A227"
IRON = "#3C3F45"
CREAM = "#EFE6CF"
CRACK = "#5A4F40"

DEPTHS = [-40, -24, -40, -24]
BT = (-10.0, -24.0, 18.0, 182.0)      # round bastion tower: x, y, radius, height
CV = (-70.0, 4.0, 30.0, 250.0)       # cavalier tower
SG = (-128.0, 36.0)                  # signal tower (dome)


# world wave B (the detail standard): the bastions laid in ashlar on their batter (uneven courses 8-10 lu, blocks of
# 10-18 lu, staggered joints), quoins at the salient corners, a round cordon under each parapet (a lit roll over its
# shadow), splayed embrasures, a sentry box on the lower bastion's salient, the gate's voussoirs in two tones; calm,
# not plain, where the mounts are (soft joints in the turret boxes, the round bastion tower in large curved blocks at
# low contrast: the milestone 1 review's S2-2 rule); the dome and the banner in two tones, the anchor flat on the cloth
JOINT = "#7D7060"
CHIP = "#DCD0B6"
# (milestone 1 review, S2-2's rule for the Star Fort: calm, not plain, where the mounts are: inside the turret boxes
# the same joints a soft value step under the stone instead of nothing)
JOINT_SOFT = "#A69A80"      # on the sandstone (SAND), about 17 levels under it
JOINT_SOFT_LT = "#B8AA8E"   # on the cavalier's lighter stone (SAND_LT)
BT_TONES = ("#C3B495", "#BAAB8D", "#CDBE9F")   # the bastion tower's blocks round its SAND_LT skin (lit side lighter)
TIERS = [((-82, 14, 25), (80, 52, 25)), ((-96, 22, 80), (58, 42, 30))]
TAPER = 0.86


def _boxes(M):
    return [(m[0] - 45.0, m[0] + 45.0, m[2] - 6.0, m[2] + 75.0) for m in M]


def _free(boxes, x0, x1, z0, z1, pad=1.0):
    return not any(x1 > a - pad and x0 < b + pad and z1 > c - pad and z0 < d + pad for a, b, c, d in boxes)


def _face(c, r, z):
    """(front-face y, half width) of a battered tier at height z (its blob tapers linearly from 1.0 to TAPER)."""
    t = (z - (c[2] - r[2])) / (2 * r[2])
    k = 1.0 + (TAPER - 1.0) * t
    return c[1] - r[1] * k, r[0] * k


# (job 2, S2-1: the Keep's light split, which the review asked for here) the blocks of the bastions' and the cavalier's
# faces in three tone groups about 18-20 levels apart, each two close tones: lit toward the salient (left) and up the
# courses, a core shadow toward the gate and down the batter (the sandstone's tones sat close, so at phone scale the
# bastions read as an even beige with fine lines); inside the turret boxes the same blocks set close (calm, not plain)
FACE_TONES = (("#CABB9C", "#C4B597"), ("#B6A688", "#B0A083"), ("#A29377", "#9C8E73"))


def _face_group(x, z, x_l, x_r, z_lo, z_hi, jit):
    """0 lit, 1 mid, 2 shadow (about two fifths lit, a quarter mid, a third in shadow, as the Keep's face)."""
    t = 0.55 * (x - x_l) / (x_r - x_l) + 0.45 * (1.0 - (z - z_lo) / (z_hi - z_lo)) + jit
    return 0 if t < 0.44 else (1 if t < 0.6 else 2)


def tier_ashlar(rig, joint, c, r, boxes, seed, z_lo, z_hi):
    """Ashlar joints on a tier's battered front face between z_lo and z_hi, quoins at its left (salient) end, a few
    chips; inside the turret boxes the joints a soft value step (calm, not plain). (Job 2, S2-1: the blocks between the
    joints in the light split's tone groups, from their own seeded draws, so the joints keep their layout.)"""
    rnd = random.Random(seed)
    rt = random.Random(seed + 101)
    slope = math.degrees(math.atan(r[1] * (1.0 - TAPER) / (2 * r[2])))
    joints, soft, quoin, chips = Geo(), Geo(), Geo(), []
    blocks = {(gi, ti): Geo() for gi in range(3) for ti in range(2)}
    x_l, x_r = c[0] - r[0], c[0] + r[0]
    zs = [z_lo]
    while zs[-1] < z_hi - 1e-6:
        h = rnd.choice((8.0, 9.0, 10.0, 8.5, 9.5))
        zs.append(zs[-1] + h if z_hi - (zs[-1] + h) >= 6.0 else z_hi)
    for ri, (za, zb) in enumerate(zip(zs, zs[1:])):
        zc = (za + zb) / 2
        yf, hw = _face(c, r, zc)
        x0, x1 = c[0] - hw + 1.6, c[0] + hw - 1.6
        q = 15.0 if ri % 2 == 0 else 8.0
        edges = [x0, x0 + q]
        x = x0 + q
        while x < x1 - 12.0:
            x += rnd.uniform(10.0, 18.0)
            edges.append(min(x, x1))
        edges[-1] = x1
        for k, (a, b) in enumerate(zip(edges, edges[1:])):
            grp = _face_group((a + b) / 2, zc, x_l, x_r, z_lo, z_hi, rt.uniform(-0.05, 0.05))
            ti = 0 if rt.random() < 0.55 else 1
            if not _free(boxes, a, b, za, zb):
                yj = _face(c, r, zb)[0] - 0.45
                box(soft, ((a + b) / 2, yj, zb), ((b - a) / 2, 0.35, 0.4), p=4, cuts=1, rot=(slope, 0, 0))
                if k > 0:
                    box(soft, (a, yf - 0.45, zc), (0.4, 0.35, (zb - za) / 2), p=4, cuts=1, rot=(slope, 0, 0))
                box(blocks[(grp, ti)], ((a + b) / 2, yf - 0.42, zc), ((b - a) / 2 - 0.4, 0.3, (zb - za) / 2 - 0.4),
                    p=4.5, cuts=2, rot=(slope, 0, 0))
                continue
            if k > 0:
                box(blocks[(grp, ti)], ((a + b) / 2, yf - 0.42, zc), ((b - a) / 2 - 0.45, 0.3, (zb - za) / 2 - 0.45),
                    p=4.5, cuts=2, rot=(slope, 0, 0))
            yj = _face(c, r, zb)[0] - 0.45
            box(joints, ((a + b) / 2, yj, zb), ((b - a) / 2, 0.35, 0.45), p=4, cuts=1, rot=(slope, 0, 0))
            if k > 0:
                box(joints, (a, yf - 0.45, zc), (0.45, 0.35, (zb - za) / 2), p=4, cuts=1, rot=(slope, 0, 0))
            if k == 0:
                box(quoin, ((a + b) / 2 + 0.3, yf - 0.6, zc), ((b - a) / 2 - 0.5, 0.45, (zb - za) / 2 - 0.45), p=6,
                    cuts=2, rot=(slope, 0, 0))
            elif rnd.random() < 0.14 and b - a > 12.0:
                left = rnd.random() < 0.5
                chips.append((a + 0.6 if left else b - 0.6, zb - 0.6, 3.6, 3.0, -1 if left else 1))
    for (gi, ti), gg in blocks.items():
        if gg.bm.verts:
            rig.part(joint, gg, FACE_TONES[gi][ti], outline=0)
    rig.part(joint, quoin, SAND_LT, outline=0.4)
    rig.part(joint, joints, JOINT, outline=0, highlight=False)
    if soft.bm.verts:
        rig.part(joint, soft, JOINT_SOFT, outline=0, highlight=False)
    if chips:
        KB.chips(rig, joint, chips, CHIP, _face(c, r, (z_lo + z_hi) / 2)[0] - 0.9, outline=0)


CAV_TONES = (("#D3C5A6", "#CDBFA0"), ("#C0B193", "#BAAB8D"), ("#AB9C7F", "#A59779"))   # SAND_LT's split, a step up
CAV_JOINT = "#9D8F75"         # the soft joints between them, a step under the shadow group


def cavalier_face(rig, joint, boxes):
    """(Job 2, S2-1) the cavalier's front face in blocks of 14-20 lu between its course lines (10 lu), in the light
    split's tone groups (lit up and toward the salient, a core shadow toward the gate and down the tower), set close:
    the face lies almost wholly in the turret boxes, so its joints stay the soft course lines (calm, not plain)."""
    cx, cy, cr, ch = CV
    rnd = random.Random(53)
    geos = {(gi, ti): Geo() for gi in range(3) for ti in range(2)}
    core = Geo()
    zm, zr = (110.0 + ch) / 2, (ch - 110.0) / 2

    def face_y(x, z):
        """The tower's front face at (x, z): its rounded box is a superellipse (p 8) tapered to 0.9 at the top."""
        k = 1.0 - 0.1 * (z - 110.0) / (ch - 110.0)
        xl, zl = abs(x - cx) / (cr * k), abs(z - zm) / zr
        return cy - cr * k * max(0.0, 1.0 - xl ** 8 - zl ** 8) ** 0.125
    zs = list(range(120, int(ch - 6), 10))           # (between the course lines: the rounded foot and top stay plain)
    for ci, (za, zb) in enumerate(zip(zs, zs[1:])):
        zc = (za + zb) / 2
        k = 1.0 - 0.1 * (zc - 110.0) / (ch - 110.0)
        hw = cr * k * 0.78
        x0, x1 = cx - hw, cx + hw
        edges = [x0]
        x = x0 + (8.0 if ci % 2 else 0.0)
        while x < x1 - 12.0:
            x += rnd.uniform(14.0, 20.0)
            edges.append(min(x, x1))
        edges[-1] = x1
        yc = min(face_y(x0, zc), face_y(x1, zc), face_y(cx, zc))
        box(core, (cx, yc + 0.05, zc), (hw, 0.4, (zb - za) / 2), p=4, cuts=1)    # (the soft joints behind the blocks)
        for a, b in zip(edges, edges[1:]):
            grp = _face_group((a + b) / 2, zc, cx - hw, cx + hw, 120.0, 240.0, rnd.uniform(-0.05, 0.05))
            ti = 0 if rnd.random() < 0.55 else 1
            gap = 0.22 if not _free(boxes, a, b, za, zb) else 0.4
            yf = min(face_y(a, zc), face_y(b, zc), face_y((a + b) / 2, zc))   # (proud of the face over its width)
            box(geos[(grp, ti)], ((a + b) / 2, yf - 0.35, zc), ((b - a) / 2 - gap, 0.45, (zb - za) / 2 - gap), p=4.5,
                cuts=2)
    for (gi, ti), gg in geos.items():
        if gg.bm.verts:
            rig.part(joint, gg, CAV_TONES[gi][ti], outline=0)
    rig.part(joint, core, CAV_JOINT, outline=0, highlight=False)


def cordon(rig, joint, c, r, z):
    """The round cordon along a tier's front face just under its parapet: a lit roll over its own shadow."""
    yf, hw = _face(c, r, z)
    g = Geo().capsule((c[0] - hw + 1.0, yf - 1.0, z), (c[0] + hw - 1.0, yf - 1.0, z), 1.7)
    rig.part(joint, g, SAND_LT, outline=0.4)
    g = Geo()
    box(g, (c[0], yf - 0.4, z - 2.4), (hw - 1.4, 0.4, 0.8), p=4, cuts=1)
    rig.part(joint, g, SAND_DKR, outline=0, highlight=False)


def guerite(rig, joint, x, y, z):
    """A sentry box on a bastion's salient: a round stone turret with a domed cap, a slit and a corbelled foot."""
    g = Geo()
    cyl(g, (x, y, z), (x, y, z + 16.0), 5.6, 5.2, bevel=0.6, segs=18)
    rig.part(joint, g, SAND_LT)
    g = Geo().lathe([(0.0, 0.0), (6.4, 0.0), (6.2, 1.2), (4.6, 4.4), (1.2, 6.4), (0.0, 6.6)], (x, y, z + 15.6),
                    (x, y, z + 22.2), segs=18)
    rig.part(joint, g, SAND_DK)
    g = Geo().lathe([(0.0, 0.0), (5.8, 0.0), (6.1, 1.2), (0.0, 1.4)], (x, y, z - 1.2), (x, y, z + 0.2), segs=18)
    g.sphere((x, y, z + 23.0), 1.3, cuts=2)
    rig.part(joint, g, SAND_DKR, outline=0.4)
    g = Geo().slab([(x - 0.8, z + 5.0), (x + 0.8, z + 5.0), (x + 0.8, z + 11.5), (x - 0.8, z + 11.5)], y - 5.6, 0.5)
    rig.part(joint, g, HOLE, outline=0, highlight=False)


def courses(g, x0, x1, y, z0, z1, step=9.0):
    z = z0 + step
    while z < z1 - 2:
        box(g, ((x0 + x1) / 2, y, z), ((x1 - x0) / 2, 0.9, 0.8), p=4, cuts=2)
        z += step


def build(rig, M):
    for j, pos in (("dome", (SG[0], SG[1], 250)), ("merlon", (-60, -30, 60))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "notch", "breach", "fire1",
              "fire2", "scorch", "windark", "stumps"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)
    for j in ("corner", "win"):
        rig.joint(j, "body", (0, 0, 0))
    rig.joint("cavtop", "body", (CV[0] + 30, CV[1], CV[3] - 6))
    rig.joint("banner", "body", (-138, -21.5, 104))

    # bastion tiers (battered walls), each with a cordon moulding and merlons
    boxes = _boxes(M)
    tiers = TIERS
    for ti, (c, r) in enumerate(tiers):
        g = Geo()
        box(g, c, r, p=9, taper=(1.0, TAPER))
        rig.part("body", g, SAND)
        g = Geo()
        box(g, (c[0], c[1], c[2] + r[2] - 1), (r[0] * 0.88 + 2, r[1] * 0.88 + 2, 3.4), p=6)
        rig.part("body", g, SAND_LT)
        tier_ashlar(rig, "body", c, r, boxes, 7 + 11 * ti, c[2] - r[2] + 2.0, c[2] + r[2] - 9.0)
        cordon(rig, "body", c, r, c[2] + r[2] - 6.4)
    guerite(rig, "body", -153.0, -24.0, 52.5)
    g = Geo()
    for c, r in tiers:
        top = c[2] + r[2] + 2
        for k in range(5):
            x = c[0] - r[0] * 0.8 + k * r[0] * 0.3
            box(g, (x, c[1] - r[1] * 0.86, top + 4), (5.5, 4, 5), p=5)
    rig.part("body", g, SAND_LT)
    g = Geo()
    box(g, (-60, -30, 56), (5.5, 4, 5), p=5)
    rig.part("merlon", g, SAND_LT)

    # the cavalier tower in the middle (carries the top mount)
    cx, cy, cr, ch = CV
    g = Geo()
    box(g, (cx, cy, (110 + ch) / 2), (cr, cr, (ch - 110) / 2), p=8, taper=(1.0, 0.9))
    rig.part("body", g, SAND_LT)
    cavalier_face(rig, "body", boxes)                # (job 2, S2-1: the light split on the cavalier's face)
    g, gs = Geo(), Geo()                            # (world wave B: course lines; inside the turret boxes a soft
    for zc in range(120, int(ch - 6), 10):          # value step, calm, not plain: the milestone 1 review's S2-2)
        a, b = cx - cr * 0.9, cx + cr * 0.9
        if not _free(boxes, a, b, zc - 1, zc + 1):
            sa = max(a, -97.0)
            box(gs, ((sa + b) / 2, cy - cr * 0.97, zc), ((b - sa) / 2, 0.9, 0.5), p=4, cuts=2)
            b = -97.0                               # the strip left of the boxes in the full joint colour
        if b - a > 2.0 and _free(boxes, a, b, zc - 1, zc + 1):
            box(g, ((a + b) / 2, cy - cr * 0.97, zc), ((b - a) / 2, 0.9, 0.6), p=4, cuts=2)
    rig.part("body", g, JOINT, outline=0, highlight=False)
    rig.part("body", gs, JOINT_SOFT_LT, outline=0, highlight=False)
    g = Geo()
    box(g, (cx, cy, ch - 3), (cr + 2, cr + 2, 4), p=6)
    rig.part("cavtop", g, SAND_DK)
    g = Geo()
    for k in range(4):                                     # parapet merlons on the cavalier
        box(g, (cx - cr + 6 + k * (2 * cr - 12) / 3, cy - cr - 0.5, ch + 5), (4.2, 3.2, 4.4), p=5)
    rig.part("cavtop", g, SAND_LT)
    g = Geo()                                              # the jagged stumps left when it shears off
    for k, dz in enumerate((5, 9, 3, 11, 6, 8, 4)):
        box(g, (cx - cr + 4 + k * (2 * cr - 8) / 6, cy - cr + 2, ch - 8 + dz * 0.5), (3.4, 3.0, dz * 0.6 + 2), p=3,
            rot=(0, 12 * (k % 3 - 1), 0))
    rig.part("stumps", g, SAND_DKR, outline=0.6)
    for wx, wz in ((cx - 10, 200), (cx + 12, 170)):
        window(rig, "win", wx, cy - cr - 0.5, wz, 7, 14, frame=WOOD)
        window(rig, "windark", wx, cy - cr - 0.7, wz, 7, 14, glow_hex=HOLE, frame=WOOD)
        g = Geo()
        box(g, (wx, cy - cr - 1.6, wz - 8.2), (5.4, 1.6, 1.0), p=4, cuts=2)   # sill
        rig.part("body", g, SAND_LT, outline=0.5)

    # the signal tower behind, under the team dome
    g = Geo()
    cyl(g, (SG[0], SG[1], 110), (SG[0], SG[1], 250), 20, 18, bevel=1.0, segs=26)
    rig.part("body", g, SAND)
    g = Geo()
    cyl(g, (SG[0], SG[1], 246), (SG[0], SG[1], 254), 22, bevel=0.8, segs=26)
    rig.part("body", g, SAND_DK)
    g = Geo()                                       # (world wave B) the signal tower's courses round its near half
    for z in range(122, 246, 10):
        rr = 20.0 - 2.0 * (z - 110) / 140.0 + 0.2
        g.lathe([(rr - 0.3, -0.45), (rr + 0.12, 0.0), (rr - 0.3, 0.45)], (SG[0], SG[1], z), (SG[0], SG[1], z + 0.01),
                segs=26)
        for i in range(4):
            a = math.pi * (1.12 + (i + (0.5 if (z // 10) % 2 else 0.0)) * 0.19)
            box(g, (SG[0] + rr * math.cos(a), SG[1] + rr * math.sin(a), z + 5.0), (0.45, 0.4, 4.6), p=4, cuts=1,
                rot=(0, 0, math.degrees(a) + 90))
    rig.part("body", g, JOINT, outline=0, highlight=False)
    prof = [(0, 0), (21, 0)] + [(21 * math.cos(math.pi / 2 * k / 8), 20 * math.sin(math.pi / 2 * k / 8)) for k in range(1, 9)]
    g = Geo().lathe(prof, (SG[0], SG[1], 252), (SG[0], SG[1], 274), segs=26)
    rig.part("dome", g, team=True)
    g = Geo()                                       # (two tones: team-dark ribs down the dome)
    for k in range(6):
        a = math.radians(-150 + 30 * k)
        pts = [(21.3 * math.cos(math.pi / 2 * j / 8), 20.3 * math.sin(math.pi / 2 * j / 8)) for j in range(0, 8)]
        for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
            g.capsule((SG[0] + r0 * math.cos(a), SG[1] + r0 * math.sin(a), 252 + z0),
                      (SG[0] + r1 * math.cos(a), SG[1] + r1 * math.sin(a), 252 + z1), 1.25)
    g.lathe([(20.4, -0.6), (21.8, -0.6), (21.8, 2.0), (20.4, 2.0)], (SG[0], SG[1], 252.4), (SG[0], SG[1], 253.4),
            segs=26)
    look.team_part(rig, "dome", g, outline=0.3)
    g = Geo()
    cyl(g, (SG[0], SG[1], 270), (SG[0], SG[1], 278), 3.4, 2.2, bevel=0.6)
    rig.part("dome", g, BRASS, finish="metal", outline=0.5)

    # the round bastion tower at the lane edge (carries the third mount)
    bx, by, br, bh = BT
    g = Geo()
    cyl(g, (bx, by, 0), (bx, by, bh), br + 4, br, bevel=1.0, segs=28)
    rig.part("body", g, SAND_LT)
    g = Geo()
    for z in (48, 120):
        cyl(g, (bx, by, z - 2.5), (bx, by, z + 2.5), br + 4.4 - z * 0.022, bevel=0.8, segs=28)
    cyl(g, (bx, by, bh - 6), (bx, by, bh), br + 2.2, bevel=0.8, segs=28)
    rig.part("body", g, SAND_DK)
    # (milestone 1 review, S2-2's rule for the Star Fort: the tower carries the third mount, so where it was a plain
    # skin it takes the fort's own masonry at low contrast, large curved blocks of 15-20 lu in courses of 11-12 lu
    # between the bands, value steps of about 8-12 levels and no dark joints: an empty mount shows a built tower)
    courses = []
    for z0, z1 in ((3.0, 45.5), (50.5, 117.5), (122.5, bh - 6.0)):
        n = max(1, round((z1 - z0) / 12.0))
        courses += [(z0 + (z1 - z0) * k / n, z0 + (z1 - z0) * (k + 1) / n, 4) for k in range(n)]
    KB.tower_blocks(rig, "body", bx, by, lambda zz: br + 4.0 - 4.0 * zz / bh, courses, BT_TONES, a0=1.0, a1=2.0,
                    gap=0.12, proud=0.14, seed=31, tone_of=lambda ci, k: 2 if k <= 0 else ((ci + k) % 2), bevel=0.12)
    for z in (84, 150):
        g = Geo()
        box(g, (bx + 4, by - br - 1.5, z), (2.2, 2, 6), p=4, cuts=2)
        rig.part("body", g, "#2A2622", outline=0, highlight=False)

    # embrasures with cannon muzzles (world wave B: splayed stone cheeks and a lintel round each opening)
    for x, y, z in ((-130, -39, 28), (-96, -39, 28), (-114, -21, 84)):
        g = Geo()
        for s_ in (-1, 1):
            box(g, (x + s_ * 8.6, y - 1.2, z), (1.6, 1.4, 6.2), p=5, cuts=2, rot=(0, 0, s_ * -18.0))
        box(g, (x, y - 1.3, z + 7.0), (10.2, 1.5, 1.6), p=5, cuts=2)
        rig.part("body", g, SAND_LT, outline=0.4)
        g = Geo()
        box(g, (x, y - 0.5, z), (7, 2, 5.5), p=4, cuts=2)
        rig.part("body", g, "#2A2622", outline=0, highlight=False)
        g = Geo()
        cyl(g, (x, y + 4, z - 0.5), (x, y - 6, z - 0.5), 3.4, bevel=0.6)
        rig.part("body", g, IRON, finish="metal", outline=0.5)
    # gate
    gx = -50
    g = Geo().slab([(gx - 13, 0), (gx + 13, 0), (gx + 13, 22)] + [(gx + 13 * math.cos(a), 22 + 13 * math.sin(a)) for a in
                                                               [math.pi * k / 8 for k in range(1, 8)]] + [(gx - 13, 22)],
                   -39.5, 3.0)
    rig.part("body", g, GREEN)
    ga, gb = Geo(), Geo()                           # (world wave B: the voussoirs in two tones, a big keystone)
    for k, a in enumerate([math.pi * k / 10 for k in range(0, 11)]):
        big = k == 5
        box(ga if k % 2 == 0 else gb, (gx + 16 * math.cos(a), -40.5, 22 + (16.6 if big else 16) * math.sin(a)),
            (2.6, 1.4, 3.6 if big else 2.6), p=4, cuts=2, rot=(0, -math.degrees(a) + 90, 0))
    rig.part("body", ga, SAND_LT, outline=0.5)
    rig.part("body", gb, SAND_DK, outline=0.5)
    g = Geo()
    box(g, (gx, -42, 20), (0.8, 0.6, 18), p=4, cuts=2)
    rig.part("body", g, WOOD, outline=0.3)
    g = Geo()                                       # iron studs and strap hinges on the green leaves
    for z in (6.0, 14.0, 22.0):
        for dx in (-8.0, -3.5, 3.5, 8.0):
            g.sphere((gx + dx, -42.4, z), 0.85, cuts=2)
    for z in (9.0, 25.0):
        for s_ in (-1, 1):
            box(g, (gx + s_ * 7.5, -42.2, z), (4.6, 0.35, 0.7), p=4, cuts=1)
    rig.part("body", g, IRON, finish="metal", outline=0.3)
    # long team banner on the upper tier
    ban = Geo().slab([(-148, 104), (-128, 104), (-128, 58), (-138, 50), (-148, 58)], -21.5, 1.6)
    bf = KB.flat_face(rig, "banner", [ban])         # (the anchor flat on the cloth)
    rig.part("banner", ban, team=True)
    g = Geo().slab([(-148, 62), (-128, 62), (-128, 58), (-138, 50), (-148, 58)], -22.6, 0.6)
    rig.part("banner", g, CREAM, outline=0.4)          # cream hem
    g = Geo().slab([(-148, 104), (-128, 104), (-128, 98.0), (-148, 98.0)], -22.45, 0.3)
    g.slab([(-148, 66.4), (-128, 66.4), (-128, 62), (-148, 62)], -22.45, 0.3)
    look.team_part(rig, "banner", g, outline=0)       # (world wave B: a team-dark head and a band over the hem)
    g = Geo().capsule((-150, -22.2, 105), (-126, -22.2, 105), 1.3)
    rig.part("body", g, BRASS, finish="metal", outline=0.5)
    g = KG.anchor(bf, Geo(), K.scr(bf, (-138, -23.0, 82)), s=1.9, w=1.7)
    rig.part("banner", g, CREAM, highlight=False, outline=0)

    # the gun platforms
    platform(rig, "body", M[0], SAND_LT, SAND_DK, style="bastion", r=(26, 19))
    platform(rig, "body", M[1], SAND_LT, SAND_DK, style="bastion", r=(26, 19))
    platform(rig, "body", M[2], SAND_LT, SAND_DKR, style="stone", r=(25, 20))
    platform(rig, "body", M[3], SAND_LT, SAND_DKR, style="stone", r=(25, 19))
    for i in (1, 3):
        x, y, z = M[i]
        rig.joint(f"rail{i}", "body", (x - 26, y - 8, z))
        g = Geo()
        g.capsule((x - 27, y - 12, z + 5), (x - 27, y + 16, z + 5), 0.9)
        for dy in (-11, 2, 15):
            g.capsule((x - 27, y + dy, z), (x - 27, y + dy, z + 5.5), 0.8)
        rig.part(f"rail{i}", g, IRON, finish="metal", outline=0.4)

    for x, z in ((-70, 34), (-30, 34)):
        g = Geo()
        box(g, (x, -43, z), (3.2, 3.2, 4.2), p=4, cuts=2)
        rig.part("body", g, IRON, finish="metal", outline=0.5)
        g = Geo().blob((x, -47, z), (2.4, 1.2, 3.2), p=2.0)
        rig.part("body", g, glow="#FFE0A8", outline=0)

    chipped_cracks(rig, "crack1", [[(-120, -41, 36), (-114, -41, 26), (-120, -41, 14)],
                                   [(cx - 12, cy - cr - 1, 160), (cx - 7, cy - cr - 1, 150), (cx - 12, cy - cr - 1, 140)]],
                   CRACK, SAND_LT)
    chipped_cracks(rig, "crack2", [[(-150, -41, 36), (-144, -41, 26), (-150, -41, 16)],
                                   [(-110, -23, 96), (-104, -23, 86), (-110, -23, 74)],
                                   [(bx, by - br - 3, 100), (bx + 5, by - br - 3, 90), (bx, by - br - 3, 78)]], CRACK, SAND_LT)
    chipped_cracks(rig, "crack3", [[(cx + 8, cy - cr - 1, 230), (cx + 13, cy - cr - 1, 220), (cx + 8, cy - cr - 1, 208)],
                                   [(-80, -41, 40), (-74, -41, 30), (-80, -41, 18)],
                                   [(bx - 4, by - br - 3, 160), (bx + 1, by - br - 3, 150)]], CRACK, SAND_LT)
    rubble(rig, "rubble1", [(-156, -52), (-132, -60)], SAND_DK, seed=3)
    rubble(rig, "rubble2", [(-106, -62), (20, -54), (-76, -64)], SAND_DK, seed=13)
    rubble(rig, "rubble3", [(-152, -66), (-120, -68), (-34, -66), (24, -62)], SAND_DK, seed=23, size=1.2)

    # stage 1: a corner block of the upper tier knocked off (a jagged dark bite behind it)
    g = Geo()
    box(g, (-104, -19.5, 104), (9, 4.5, 7.0), p=5)
    rig.part("corner", g, SAND_LT)
    g = Geo()
    for dx, dz, r in ((0, 1, 7.0), (-6, -2, 4.8), (5, -3, 4.4), (-2, -6, 3.8)):
        g.blob((-104 + dx, -21.4, 104 + dz), (r, 2.0, r * 0.8), p=1.8, rot=(0, 25 * dx, 0))
    rig.part("notch", g, HOLE, outline=0, highlight=False)
    g = Geo()
    for dx, dz, rot in ((-10, 4, 20), (9, 3, -30), (0, -9, 10)):
        box(g, (-104 + dx, -22.6, 104 + dz), (2.8, 1.6, 2.2), p=3, rot=(0, rot, 0))
    rig.part("notch", g, SAND_DK, outline=0.5)
    # stage 2: a breach blasted in the lower tier wall, loose blocks round it
    g = Geo()
    for dx, dz, r in ((0, 0, 9.5), (-7, -4, 6.0), (7, -3, 6.5), (-4, 6, 5.5), (5, 6, 5.0), (0, -7, 5.0)):
        g.blob((-112 + dx, -40.2, 30 + dz), (r, 2.2, r * 0.85), p=1.8, rot=(0, 30 * dx, 0))
    rig.part("breach", g, HOLE, outline=0, highlight=False)
    g = Geo()
    for dx, dz, rot in ((-12, 8, 20), (11, 9, -25), (-13, -6, 40), (12, -8, -10), (0, 12, 5)):
        box(g, (-112 + dx, -41.6, 30 + dz), (3.6, 1.8, 2.6), p=3, rot=(0, rot, 0))
    rig.part("breach", g, SAND_DK, outline=0.6)
    g = Geo()
    for x, z, w, h in ((-96, 124, 18, 16), (cx - 10, 214, 10, 14), (-112, 44, 16, 14)):
        g.blob((x, -44 if z < 60 else (-23 if z < 150 else cy - cr - 1.4), z), (w, 1.4, h), p=2.0)
    rig.part("scorch", g, SOOT, outline=0, highlight=False)
    flames(rig, "fire1", [(-100, -24, 108, 1.25), (-82, -23, 110, 0.8)])
    flames(rig, "fire2", [(cx - 6, cy - 6, 246, 1.35), (-112, -44, 22, 0.8), (-150, -24, 110, 0.8)])
    flag(rig, "root", "flagA", (SG[0], SG[1], 318), length=30, height=17, pole=272)
    flag(rig, "root", "flagB", (cx - 22, cy + 10, 300), length=24, height=14, pole=250)

    # Treasury: powder kegs, crates and shot, a gold chest
    for k, (x, y) in enumerate(((-156, -62), (-144, -66))):
        g = Geo().lathe([(0, 0), (6.4, 0), (7.4, 7), (6.4, 14), (0, 14)], (x, y, 0), (x, y, 14), segs=16)
        rig.part("treasury1", g, WOOD_LT)
        g = Geo()
        for z in (2.5, 11.5):
            cyl(g, (x, y, z - 1), (x, y, z + 1), 7.0 - abs(z - 7) * 0.1, bevel=0.3)
        rig.part("treasury1", g, IRON, finish="metal", outline=0.4)
    g = Geo()
    box(g, (-128, -64, 8), (9, 8, 8), p=6)
    box(g, (-128, -62, 22), (7, 6, 6), p=6)
    rig.part("treasury2", g, WOOD_LT)
    g = Geo()
    for (dx, dy, dz) in ((-6, 0, 3.2), (0, 0, 3.2), (6, 0, 3.2), (-3, 0, 8.8), (3, 0, 8.8), (0, 0, 14.4)):
        g.sphere((-110 + dx, -68 + dy, dz), 3.2, cuts=3)
    rig.part("treasury2", g, IRON, finish="metal", outline=0.5)
    g = Geo()
    box(g, (-100, -66, 7), (10, 7, 7), p=5)
    rig.part("treasury3", g, GREEN)
    g = Geo()
    for dx, dz in ((-4, 16), (3, 17), (0, 19), (6, 15), (-7, 15)):
        g.blob((-100 + dx, -66, dz), (3.2, 3.2, 1.4), p=2.0)
    for dx in (-8, 8):
        box(g, (-100 + dx, -73.2, 8), (1.2, 0.6, 7), p=4, cuts=2)
    rig.part("treasury3", g, BRASS, finish="metal", outline=0.5)


def crumble(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "merlon": {"hide": True}, "rubble1": {"show": True},
                     "corner": {"hide": True}, "notch": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "rail1": {"r": -20.0, "z": -2.0},
                     "breach": {"show": True}, "fire1": {"show": True}, "scorch": {"show": True},
                     "win": {"hide": True}, "windark": {"show": True},
                     "banner": {"r": 7.0, "x": 1.0, "z": -1.0}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "rail3": {"r": 16.0},
                     "dome": {"r": 22.0, "x": -6.0, "z": -12.0}, "fire2": {"show": True},
                     "cavtop": {"r": -24.0, "x": 6.0, "z": -14.0}, "stumps": {"show": True},
                     "banner": {"r": 30.0, "x": 4.0, "z": -4.0}})
    return pose


MODULE = base_module(
    "gunpowder", "Star Fort", height=320, width=190, canvas=(470, 700), feet=(360, 650),
    build=build, crumble=crumble, mount_depth=DEPTHS,
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((-70, -48, 34), 3, 16), ((-30, -48, 34), 3, 16), ((CV[0] - 10, CV[1] - CV[2] - 2, 200), 2, 18)],
    smoke=[((CV[0], CV[1], 256), 2), ((-120, -20, 110), 3), ((-60, -30, 60), 3)],
    horn=(-100, 350), yaw=BASE_YAW,
)

# world wave B (the detail standard; look_world.opt_in): the sandstone takes no material kind (at the base's density a
# fine breakup turns to grain; its material is the ashlar, the quoins, the chips and the cordons), the timber, iron,
# brass and cloth keep theirs; a gentle top light (the sandstone is light, as the Ziggurat's) and a dark underside
GUNPOWDER_BASE_KINDS = {WOOD: "wood", WOOD_LT: "wood", GREEN: "wood", IRON: "iron", BRASS: "gold", CREAM: "cloth",
                        "#6B5440": "wood"}
LW.opt_in(MODULE, GUNPOWDER_BASE_KINDS, highlight=2.0,
          shade=dict(KW.SHADE_WORLD, top=0.14, core=0.40, core_width=0.34, shadow=0.76))
