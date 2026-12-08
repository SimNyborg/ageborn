"""Medieval Age base: the Keep (DESIGN A11 Bases).

A square stone keep with a crenellated fighting top and a roofed corner turret, and a round gate
tower in front under a team-painted cone. Both are built of bevelled stone courses in alternating
block tones. The turret mounts (common.BASE_MOUNTS) are real platforms: a timber hoarding by the
gate, a corbelled balcony on the keep's corner, a hoarding at the gate tower's top and a corbelled
bartizan in a notch of the keep's parapet. Team colour: the roofs, a long banner on the keep and the
pennants, with a parchment bear paw on the banner. Crumble (cartoon kit v2, clearly readable at a
glance): 75% cracks, a lost keep merlon and two lost gate-tower merlons, rubble; 50% more cracks,
the hoarding rail broken, a darkened window, the banner torn loose at one corner, the timber
hoarding on fire with soot scorch marks; 25% a ragged breach in the keep wall, the turret roof
and the gate-tower cone knocked askew, the roof burning, the banner hanging by one corner and the
top pennant gone.
Treasury: sacks of grain (1), a treasure chest (2), a cart of gold (3).
"""
import math
import random

from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KWA
from world import kit_wb as KB
from world import look_world as LW
from world.common import (BASE_YAW, SHADOW_DARK, base_module, box, chipped_cracks, crenels, cyl, flag, platform, rubble,
                          torch, window)

STONE = "#9A9C98"
STONE_LT = "#AEB0AA"
STONE_DK = "#7C7F80"
STONE_DKR = "#6A6D70"
MORTAR = "#5E6166"
WOOD = "#7A5E44"
WOOD_DK = "#5A4634"
IRON = "#4A4E56"
GOLD = "#D4A437"
PARCH = "#E8DFC8"
WINE = "#8E2A4A"
SACK = "#C8B48C"
CRACK = "#44474C"
FIRE = "#FFC47A"
FIRE_CORE = "#FFF0CC"
FIRE_OUT = "#EE9A5C"
SOOT = "#66605A"
# world wave B (the detail standard): the Keep's face in ashlar (joints, quoins, a few proud blocks a step lighter or
# darker, chips), the machicolations under the parapet, framed windows, cross loops, the gate's planks and voussoirs,
# the props at the foot
JOINT = "#5C5F63"       # the ashlar joints: a dark line on the grey face
STONE_MID = "#8B8E8C"   # a proud block a step darker than the face
CHIP = "#C6C8C1"        # a chip knocked off a block's corner: the fresh break
MOSS = "#6F8450"
GRASS = "#7D9353"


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

DEPTHS = [-40, -24, -40, -24]
KX, KY, KW, KD, KH = -110.0, 22.0, 52.0, 46.0, 250.0   # keep centre, half width, half depth, height
TX, TY, TR, TH = -22.0, -2.0, 22.0, 190.0             # gate tower centre, radius, height


def _boxes(M):
    """The four turret boxes in character space (x0, x1, z0, z1): 45 lu either side of a mount and 75 lu up (wave A:
    nothing on the wall there, so a turret reads against a calm face)."""
    return [(m[0] - 45.0, m[0] + 45.0, m[2] - 6.0, m[2] + 75.0) for m in M]


def _free(boxes, x0, x1, z0, z1, pad=1.0):
    return not any(x1 > a - pad and x0 < b + pad and z1 > c - pad and z0 < d + pad for a, b, c, d in boxes)


def _courses(z0, z1, seed):
    """Uneven course heights (9-13 lu) from z0 to z1."""
    rnd = random.Random(seed)
    zs = [z0]
    while zs[-1] < z1 - 1e-6:
        h = rnd.choice((9.0, 10.0, 11.0, 12.0, 13.0, 10.5, 11.5))
        zs.append(min(z1, zs[-1] + h) if z1 - (zs[-1] + h) >= 7.0 else z1)
    return list(zip(zs, zs[1:]))


# the face's light split (milestone 1 review, S2-2): three tone groups 15-20 levels apart, the upper and left courses
# lit, a core shadow toward the gate tower and down the lower courses; each group in two close tones (about 6 levels)
FACE_LIT = ("#BABCB6", "#B3B5AF")
FACE_MID = ("#A2A49F", "#9C9E99")
FACE_SHADOW = ("#8B8D89", "#868884")


def _face_group(x, z, x_l, x_r, jit):
    """0 lit, 1 mid, 2 shadow: the upper left lit, toward the gate tower (right) and down the courses darker. (About
    two fifths lit, a quarter mid, a third in shadow: with a broad mid group, 0.4 and 0.64, the split stayed too
    gentle to read through the blocks' own edge light at phone scale.)"""
    t = 0.55 * (x - x_l) / (x_r - x_l) + 0.45 * (1.0 - (z - 18.0) / (236.0 - 18.0)) + jit
    return 0 if t < 0.44 else (1 if t < 0.58 else 2)


def keep_face(rig, joint, boxes):
    """The keep's front face: ashlar in uneven courses (9-13 lu) of blocks 12-26 lu, quoins at the corners, chips off a
    few corners; the light split in three tone groups (milestone 1 review, S2-2). Inside the turret boxes the same
    blocks at low contrast without dark joints (calm, not plain: an empty mount still shows a stone wall)."""
    y = KY - KD
    g = Geo()
    box(g, (KX, y, (18 + 236) / 2), (KW - 0.6, 0.6, (236 - 18) / 2), p=6, cuts=2)
    rig.part(joint, g, STONE, outline=0)
    rnd = random.Random(41)
    tones = [FACE_LIT, FACE_MID, FACE_SHADOW]
    geos = {(gi, ti): Geo() for gi in range(3) for ti in range(2)}
    calm = {(gi, ti): Geo() for gi in range(3) for ti in range(2)}
    joints, quoin_l, quoin_r, chip = Geo(), Geo(), Geo(), []
    x_l, x_r = KX - KW + 0.6, KX + KW - 0.6
    rows = _courses(18.0, 146.0, 5) + _courses(154.0, 236.0, 9)
    for ri, (za, zb) in enumerate(rows):
        # quoins: long and short in turn at both corners
        ql = 16.0 if ri % 2 == 0 else 9.0
        qr = 9.0 if ri % 2 == 0 else 16.0
        edges = [x_l, x_l + ql]
        x = x_l + ql
        while x < x_r - qr - 10.0:
            x += rnd.uniform(12.0, 26.0)
            edges.append(min(x, x_r - qr))
        if edges[-1] < x_r - qr - 8.0:
            edges.append(x_r - qr)
        else:                       # (no sliver of a block beside the right quoin)
            edges[-1] = x_r - qr
        edges.append(x_r)
        for k, (a, b) in enumerate(zip(edges, edges[1:])):
            first, last = k == 0, k == len(edges) - 2
            jit = rnd.uniform(-0.05, 0.05)
            grp = _face_group((a + b) / 2, (za + zb) / 2, x_l, x_r, jit)
            ti = 0 if rnd.random() < 0.55 else 1
            if not _free(boxes, a, b, za, zb):
                # in a turret box: the block at low contrast, set close (a 0.3 lu gap on the face behind), no joint
                if not (first or last):
                    box(calm[(grp, ti)], ((a + b) / 2, y - 0.5, (za + zb) / 2),
                        ((b - a) / 2 - 0.15, 0.2, (zb - za) / 2 - 0.15), p=5, cuts=2)
                    continue
            if first or last:
                box(quoin_l if first else quoin_r, ((a + b) / 2 + (0.3 if first else -0.3), y - 0.95, (za + zb) / 2),
                    ((b - a) / 2 - 0.55, 0.5, (zb - za) / 2 - 0.5), p=6, cuts=2)
            else:
                # every block dressed proud of the face with softened arrises (a block is 12-26 lu: a shape, not a
                # breakup; its bevel catches the edge light, its joint the cavity)
                box(geos[(grp, ti)], ((a + b) / 2, y - 0.75, (za + zb) / 2), ((b - a) / 2 - 0.5, 0.35, (zb - za) / 2 - 0.5),
                    p=4.5, cuts=2)
                if rnd.random() < 0.12 and b - a > 14.0:
                    left = rnd.random() < 0.5
                    chip.append((a + 0.6 if left else b - 0.6, zb - 0.6, 4.2, 3.6, -1 if left else 1))
            if not _free(boxes, a, b, za, zb):
                continue
            if not first:   # the vertical joint at the block's left end
                box(joints, (a, y - 0.85, (za + zb) / 2), (0.45, 0.35, (zb - za) / 2), p=4, cuts=1)
            box(joints, ((a + b) / 2, y - 0.85, zb), ((b - a) / 2, 0.35, 0.5), p=4, cuts=1)
    for (gi, ti), gg in geos.items():
        if gg.bm.verts:
            rig.part(joint, gg, tones[gi][ti], outline=0)
    for (gi, ti), gg in calm.items():
        if gg.bm.verts:
            rig.part(joint, gg, tones[gi][ti], outline=0)
    rig.part(joint, quoin_l, FACE_LIT[0], outline=0.4)
    rig.part(joint, quoin_r, FACE_MID[1], outline=0.4)
    rig.part(joint, joints, JOINT, outline=0, highlight=False)
    KB.chips(rig, joint, chip, CHIP, y - 1.2, outline=0)


def corbel_table(rig, joint):
    """Machicolations under the parapet: stepped corbels in a row with dark slots between them (a lit parapet over
    a dark underside)."""
    y = KY - KD
    g = Geo()
    box(g, (KX, y - 0.7, 238.0), (KW - 1.0, 0.5, 4.0), p=4, cuts=1)
    rig.part(joint, g, SHADOW_DARK, outline=0, highlight=False)
    g = Geo()
    for i in range(12):
        x = KX - KW + 5.0 + i * (2 * KW - 10.0) / 11
        box(g, (x, y - 1.4, 235.6), (2.3, 1.4, 1.6), p=5, cuts=2)
        box(g, (x, y - 3.0, 238.4), (2.5, 3.0, 1.6), p=5, cuts=2)
        box(g, (x, y - 4.4, 241.0), (2.6, 4.4, 1.3), p=5, cuts=2)
    rig.part(joint, g, STONE_LT, outline=0.4)


def window_frame(rig, joint, x, y, z, w, h):
    """A dressed stone surround and a sill round a window (window() draws the lit glass and its dark frame)."""
    pts = [(x - w / 2 - 2.2, z - h / 2 - 1.0), (x + w / 2 + 2.2, z - h / 2 - 1.0), (x + w / 2 + 2.2, z + h / 2 - w / 2)]
    for i in range(1, 6):
        a = math.pi * i / 6
        pts.append((x + (w / 2 + 2.2) * math.cos(a), z + h / 2 - w / 2 + (w / 2 + 2.4) * math.sin(a)))
    pts.append((x - w / 2 - 2.2, z + h / 2 - w / 2))
    g = Geo().slab(pts, y + 0.15, 0.6)
    box(g, (x, y - 0.6, z - h / 2 - 1.8), (w / 2 + 3.0, 1.4, 1.1), p=5, cuts=2)
    rig.part(joint, g, STONE_LT, outline=0.4)


def cross_loop(rig, joint, x, y, z, h=12.0):
    """A cross-shaped arrow loop: a dark slit with a short cross slit."""
    g = Geo().slab([(x - 0.8, z - h / 2), (x + 0.8, z - h / 2), (x + 0.8, z + h / 2), (x - 0.8, z + h / 2)], y, 0.5)
    g.slab([(x - 3.0, z + 0.6), (x + 3.0, z + 0.6), (x + 3.0, z - 0.9), (x - 3.0, z - 0.9)], y, 0.5)
    rig.part(joint, g, SHADOW_DARK, outline=0, highlight=False)
    g = Geo().slab([(x - 2.0, z - h / 2 - 1.6), (x + 2.0, z - h / 2 - 1.6), (x + 2.0, z + h / 2 + 1.6),
                    (x - 2.0, z + h / 2 + 1.6)], y + 0.3, 0.4)
    rig.part(joint, g, STONE_LT, outline=0.3)


TOWER_SKIN = "#969894"      # the gate tower's skin behind its blocks: a soft joint, a step under the blocks
TOWER_TONES = ("#A4A6A1", "#9A9C98", "#AEB0AA")   # its blocks at low contrast (8-12 levels apart), lit side lighter


def tower_face(rig, joint):
    """The gate tower: its foot in three courses of blocks with joints and the talus below; above the foot (every
    course lies in a turret box) the Keep's masonry at low contrast (milestone 1 review, S2-2: calm, not plain): large
    curved blocks of 15-25 lu in courses of 12 lu, value steps of 8-12 levels, no dark joints, so an empty mount shows
    a stone tower and a built turret still sits on a calm field."""
    g = Geo()                       # the foot in the face's stone, the shaft's skin a step darker behind its blocks
    cyl(g, (TX, TY, 11.0), (TX, TY, 49.6), TR + 0.4, TR - 0.05, bevel=0.6, segs=36)
    rig.part(joint, g, STONE)
    g = Geo()
    cyl(g, (TX, TY, 49.0), (TX, TY, TH - 8.0), TR - 0.04, TR - 1.6, bevel=0.6, segs=36)
    rig.part(joint, g, TOWER_SKIN)
    g = Geo()
    rnd = random.Random(17)
    for ci, (za, zb) in enumerate(((12.0, 24.0), (24.0, 36.5), (36.5, 49.0))):
        r = TR + 0.4 - 2.0 * (zb - 11.0) / (TH - 19.0) + 0.15
        g.lathe([(r - 0.2, -0.5), (r + 0.15, 0.0), (r - 0.2, 0.5)], (TX, TY, zb), (TX, TY, zb + 0.01), segs=36)
        n = 6
        for i in range(n):
            a = math.pi * (1.08 + (i + (0.5 if ci % 2 else 0.0) + rnd.uniform(-0.12, 0.12)) / n * 0.84)
            rr = TR + 0.4 - 2.0 * ((za + zb) / 2 - 11.0) / (TH - 19.0) + 0.1
            box(g, (TX + rr * math.cos(a), TY + rr * math.sin(a), (za + zb) / 2), (0.45, 0.4, (zb - za) / 2),
                p=4, cuts=1, rot=(0, 0, math.degrees(a) + 90))
    rig.part(joint, g, JOINT, outline=0, highlight=False)
    # the shaft: four blocks a course round the near half (15-25 lu), the lit side (left) a little lighter
    courses = []
    z = 49.4
    while z < TH - 9.0:
        z1 = min(TH - 8.6, z + 12.0)
        if TH - 8.6 - z1 < 5.0:
            z1 = TH - 8.6
        courses.append((z, z1, 4))
        z = z1
    r_at = lambda zz: TR + 0.4 - 2.0 * (zz - 11.0) / (TH - 19.0)   # noqa: E731
    # (nearly flush, with hairline gaps and small bevels: deeper gaps took the cavity's crease and read as dark rings)
    KB.tower_blocks(rig, joint, TX, TY, r_at, courses, TOWER_TONES, a0=1.0, a1=2.0, gap=0.12, proud=0.14, seed=29,
                    tone_of=lambda ci, k: 2 if k <= 0 else ((ci + k) % 2), bevel=0.12)


def gate_detail(rig, joint, gx):
    """The gate: plank seams and iron studs on the door, a ring handle, voussoirs in two tones with a keystone."""
    yd = TY - TR - 0.6
    g = Geo()
    for dx in (-6.0, 0.0, 6.0):
        box(g, (gx + dx, yd - 1.7, 16.0), (0.45, 0.3, 15.0 if dx else 17.5), p=4, cuts=1)
    rig.part(joint, g, WOOD_DK, outline=0, highlight=False)
    g = Geo()
    for z in (8, 20, 30):
        for dx in (-9.0, -3.0, 3.0, 9.0):
            if z == 30 and abs(dx) > 8:
                continue
            g.sphere((gx + dx, yd - 3.0, z), 0.9, cuts=2)
    g.lathe([(1.4, -0.4), (2.3, 0.0), (1.4, 0.4)], (gx + 4.0, yd - 3.2, 14.0), (gx + 4.0, yd - 3.6, 14.0), segs=12)
    rig.part(joint, g, IRON, finish="metal", outline=0.3)


def foot_props(rig, joint):
    """Water barrels and a crate between the keep and the gate tower, moss and grass on the keep's talus."""
    g = Geo()                       # (no lower on screen than the gate tower's foot: the body frames keep their size)
    for x, y in ((-66.0, -35.5), (-75.0, -32.5)):
        g.lathe([(0, 0), (4.0, 0.2), (4.6, 5.5), (4.0, 11.0), (0, 11.2)], (x, y, 0), (x, y, 11.2), segs=16)
    rig.part(joint, g, WOOD, outline=0.5)
    g = Geo()
    for x, y in ((-66.0, -35.5), (-75.0, -32.5)):
        for z in (2.2, 8.6):
            g.lathe([(4.2, -0.6), (4.65, 0.0), (4.2, 0.6)], (x, y, z), (x, y, z + 0.01), segs=16)
    rig.part(joint, g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (-57.5, -34.6, 4.0), (4.0, 3.4, 4.0), p=5, cuts=2)
    rig.part(joint, g, "#8E7458", outline=0.5)
    g = Geo()
    for dz in (-2.4, 2.4):
        box(g, (-57.5, -38.1, 4.0 + dz), (4.2, 0.3, 0.6), p=4, cuts=1)
    box(g, (-57.5, -38.1, 4.0), (0.6, 0.3, 4.0), p=4, cuts=1)
    rig.part(joint, g, WOOD_DK, outline=0, highlight=False)
    # two broad moss cushions draped over the talus's left blocks (a row of small tufts read as dashes)
    g = Geo()
    for x, z, w, dz in ((-150.0, 16.2, 13.0, 4.2), (-121.0, 15.6, 9.0, 3.4)):
        g.blob((x, KY - KD - 4.6, z), (w, 2.8, 2.6), p=2.4)
        g.blob((x - w * 0.35, KY - KD - 5.6, z - dz), (w * 0.42, 2.2, dz * 0.8), p=2.2, taper=(0.6, 1.0))
    rig.part(joint, g, MOSS, outline=0.4)


def build(rig, M):
    for j, pos in (("keepRoof", (KX - 38, KY + 26, KH)), ("merlon", (KX - 10, KY - KD, KH)),
                   ("tmerlon", (TX, TY, TH + 4)), ("cone", (TX - 2, TY + 6, TH + 6)),
                   ("banner", (KX - 48, KY - KD - 3.0, 212))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "dark", "fire1", "fire2",
              "scorch", "breach", "tear"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)
    # damage: fires on the gate hoarding (50%) and on the keep's roofed turret (25%), soot
    flames(rig, "fire1", [(M[0][0] - 10, M[0][1] - 14, M[0][2] - 4, 1.0), (M[0][0] + 12, M[0][1] - 12, M[0][2] - 6, 0.75),
                          (M[2][0] + 4, M[2][1] - 16, M[2][2] - 2, 0.8)])
    flames(rig, "fire2", [(KX - 38, KY + 8, KH + 36, 1.3), (KX - 20, KY - KD - 4, KH + 4, 0.9),
                          (KX + 34, KY - KD - 4, 96, 0.8)])
    g = Geo()
    for x, z, rx, rz in ((KX + 30, 200, 14, 12), (TX + 2, 142, 10, 12), (KX - 6, 238, 18, 8), (M[0][0] - 2, M[0][2] - 12, 18, 7)):
        g.blob((x, -40 if x > -60 else KY - KD - 3.4, z), (rx, 2.6, rz), p=2.2, taper=(1.0, 0.6))
    rig.part("scorch", g, SOOT, outline=0, highlight=False)
    # a ragged breach in the keep wall with broken timber inside (25%)
    bx0, bz0 = KX + 14, 70
    pts = [(bx0 - 16, bz0 - 12), (bx0 - 6, bz0 - 18), (bx0 + 8, bz0 - 14), (bx0 + 18, bz0 - 4), (bx0 + 14, bz0 + 10),
           (bx0 + 4, bz0 + 18), (bx0 - 10, bz0 + 14), (bx0 - 18, bz0 + 2)]
    g = Geo().slab(pts, KY - KD - 2.4, 1.2)
    rig.part("breach", g, "#2A2622", outline=0, highlight=False)
    g = Geo().capsule((bx0 - 12, KY - KD - 3.4, bz0 - 6), (bx0 + 10, KY - KD - 3.4, bz0 + 8), 1.6)
    g.capsule((bx0 - 8, KY - KD - 3.4, bz0 + 10), (bx0 + 12, KY - KD - 3.4, bz0 - 4), 1.4)
    rig.part("breach", g, WOOD_DK, outline=0.4)
    g = Geo()
    for x, z, r in ((bx0 - 18, bz0 - 12, 4.0), (bx0 + 16, bz0 - 12, 3.4), (bx0 + 18, bz0 + 8, 3.0), (bx0 - 16, bz0 + 12, 3.2)):
        g.blob((x, KY - KD - 3.0, z), (r, 2.6, r * 0.8), p=2.6)
    # (world wave B: broken ashlar ends jutting from the rim, the fresh breaks a step lighter)
    for x, z, w, h in ((bx0 - 9, bz0 + 17.5, 6.0, 2.6), (bx0 + 12, bz0 + 12.5, 5.0, 2.8), (bx0 + 19, bz0 - 2, 2.6, 5.0),
                       (bx0 + 4, bz0 - 17.5, 6.0, 2.4)):
        box(g, (x, KY - KD - 3.2, z), (w, 2.4, h), p=4, cuts=2)
    rig.part("breach", g, STONE_LT, outline=0.5)

    # the keep: core, plinth, string courses and a crenellated fighting top
    boxes = _boxes(M)
    g = Geo()
    box(g, (KX, KY, KH / 2), (KW, KD, KH / 2), p=10)
    rig.part("body", g, STONE_DK)
    keep_face(rig, "body", boxes)
    corbel_table(rig, "body")
    g = Geo()
    box(g, (KX, KY - 2, 9), (KW + 5, KD + 4, 9), p=6, taper=(1.0, 0.96))
    box(g, (KX, KY - 1, 148.2), (KW + 1.8, KD + 1.8, 1.6), p=6, cuts=2)     # the string course's shadowed under-member
    rig.part("body", g, STONE_DKR)
    g = Geo()
    box(g, (KX, KY - 1, 151.2), (KW + 2.5, KD + 2.5, 2.0), p=6, cuts=2)     # its top member: a mid-grey ledge without
    rig.part("body", g, STONE_MID, highlight=False)                          # the finish highlight (lit at 2.0, its
    # thin top read as a white scratch across the face at desktop scale, the more so under the window glow)
    g = Geo()
    box(g, (KX, KY - 1, KH - 3), (KW + 4.5, KD + 4.5, 5), p=6)
    rig.part("body", g, STONE)
    g = Geo()                                       # joints between the talus's big blocks
    for x in (-152.0, -131.0, -113.0, -92.0, -71.0):
        box(g, (x, KY - KD - 5.85, 9.0), (0.5, 0.4, 8.0), p=4, cuts=1, rot=(-6.0, 0, 0))
    rig.part("body", g, JOINT, outline=0, highlight=False)
    g = Geo()
    crenels(g, KX - KW, KX + KW - 18, KY - KD - 2, KH + 2, 9, 10, 12, 8)
    crenels(g, KX - KW, KX + KW, KY + KD, KH + 2, 9, 10, 12, 8)
    rig.part("body", g, STONE_LT)
    g = Geo()
    box(g, (KX - 10, KY - KD - 2, KH + 8), (5, 4, 6), p=5)
    rig.part("merlon", g, STONE_LT)
    # the roofed corner turret on the keep's back-left corner (team roof)
    cx, cy = KX - 38, KY + 26
    g = Geo()
    cyl(g, (cx, cy, KH - 10), (cx, cy, KH + 32), 16, bevel=0.8, segs=22)
    rig.part("keepRoof", g, STONE)
    g = Geo()
    cyl(g, (cx, cy, KH + 28), (cx, cy, KH + 34), 18, bevel=0.8, segs=22)
    rig.part("keepRoof", g, STONE_DKR)
    g = Geo().lathe([(0, 0), (22, 0), (20, 3), (0.6, 46), (0, 48)], (cx, cy, KH + 33), (cx, cy, KH + 81), segs=22)
    rig.part("keepRoof", g, team=True)
    g = Geo().lathe([(19.8, -0.6), (22.6, -0.6), (22.4, 1.0), (19.2, 7.4), (18.2, 7.4)], (cx, cy, KH + 33),
                    (cx, cy, KH + 34), segs=22)
    look.team_part(rig, "keepRoof", g, outline=0.4)             # (two tones: a team-dark eaves band)
    window(rig, "keepRoof", cx + 4, cy - 16, KH + 16, 6, 12)
    # windows on the keep: lit glass in dark frames, in dressed surrounds with sills outside the turret boxes
    for x, z in ((KX - 30, 118), (KX, 118), (KX + 30, 118), (KX - 30, 186), (KX, 186)):
        if _free(boxes, x - 8, x + 8, z - 12, z + 12):
            window_frame(rig, "body", x, KY - KD - 1.6, z, 9, 16)
        window(rig, "body", x, KY - KD - 1.6, z, 9, 16)
    for x, z in ((KX - 18, 62.0), (KX + 20, 64.0), (KX + 14, 214.0)):    # cross loops
        cross_loop(rig, "body", x, KY - KD - 1.4, z)
    window(rig, "dark", KX + 30, KY - KD - 2.6, 186, 9.5, 16.5, glow_hex="#2A2622")
    rig.joint("win", "body", (0, 0, 0))
    window(rig, "win", KX + 30, KY - KD - 1.6, 186, 9, 16)
    # the long team banner on the keep wall: two tones in big shapes (a team-dark head under the rod and point)
    bx = KX - 36
    ban = Geo().slab([(bx - 12, 212), (bx + 12, 212), (bx + 12, 124), (bx, 114), (bx - 12, 124)], KY - KD - 3.0, 1.6)
    bf = KB.flat_face(rig, "banner", [ban])         # (the paw and the chevron flat on the cloth)
    rig.part("banner", ban, team=True)
    g = Geo().slab([(bx - 12, 212), (bx + 12, 212), (bx + 12, 205.0), (bx - 12, 205.0)], KY - KD - 3.95, 0.3)
    g.slab([(bx - 12, 130.5), (bx, 120.5), (bx + 12, 130.5), (bx + 12, 124), (bx, 114), (bx - 12, 124)],
           KY - KD - 3.95, 0.3)
    look.team_part(rig, "banner", g, outline=0)
    g = Geo().capsule((bx - 14, KY - KD - 3.6, 213), (bx + 14, KY - KD - 3.6, 213), 1.4)
    rig.part("body", g, GOLD, finish="metal", outline=0.5)
    g = Geo()
    c = bf.hit(*K.scr(bf, (bx, KY - KD - 4.0, 136.0)))
    bf.stroke(g, c, [(-11.0, 4.0), (0.0, -2.0), (11.0, 4.0)], 1.8, 0.4)   # a parchment chevron trim
    rig.part("banner", g, PARCH, highlight=False, outline=0)
    g = KB.paw(bf, Geo(), K.scr(bf, (bx, KY - KD - 4.0, 172.0)), s=2.5)
    rig.part("banner", g, PARCH, highlight=False, outline=0)
    g = Geo().slab([(bx + 12, 180), (bx + 5, 168), (bx + 12, 158)], KY - KD - 4.4, 1.0)   # a rip (50%)
    rig.part("tear", g, STONE_DK, outline=0, highlight=False)

    # round gate tower with its crenellated top and a team cone
    g = Geo()
    cyl(g, (TX, TY, 0), (TX, TY, TH), TR, TR - 2, bevel=1.0, segs=32)
    rig.part("body", g, STONE_DK)
    tower_face(rig, "body")
    g = Geo()
    cyl(g, (TX, TY, 0), (TX, TY, 12), TR + 3, TR + 1.5, bevel=1.0, segs=32)
    cyl(g, (TX, TY, TH - 8), (TX, TY, TH + 4), TR + 3, bevel=1.0, segs=32)
    rig.part("body", g, STONE_DKR)
    g, gm = Geo(), Geo()
    for i in range(10):
        a = math.pi * 2 * i / 10
        box(gm if i in (6, 7) else g, (TX + (TR + 1.5) * math.cos(a), TY + (TR + 1.5) * math.sin(a), TH + 9),
            (4, 4, 5), p=5)
    rig.part("body", g, STONE_LT)
    rig.part("tmerlon", gm, STONE_LT)
    g = Geo().lathe([(0, 0), (TR - 2, 0), (TR - 4, 3), (0.6, 52), (0, 54)], (TX - 2, TY + 6, TH + 6),
                    (TX - 2, TY + 6, TH + 60), segs=24)
    rig.part("cone", g, team=True)
    g = Geo().lathe([(TR - 1.6, -1.2), (TR - 1.0, 0), (TR - 1.6, 1.2)], (TX - 2, TY + 6, TH + 7.5),
                    (TX - 2, TY + 6, TH + 8.5), segs=24)
    rig.part("cone", g, GOLD, finish="metal", outline=0.5)
    g = Geo().lathe([(TR - 3.2, -0.4), (TR - 1.2, -0.4), (TR - 1.4, 1.2), (TR - 4.6, 7.0), (TR - 5.6, 7.0)],
                    (TX - 2, TY + 6, TH + 9.0), (TX - 2, TY + 6, TH + 10.0), segs=24)
    look.team_part(rig, "cone", g, outline=0.4)                 # (two tones: a team-dark eaves band over the gold ring)
    window(rig, "body", TX + 2, TY - TR + 0.6, 130, 6, 13)

    # gate: an arched wooden door with iron bands on the tower foot
    gx = TX - 6
    g = Geo().slab([(gx - 12, 0), (gx + 12, 0), (gx + 12, 24)] + [(gx + 12 * math.cos(a), 24 + 12 * math.sin(a)) for a in
                                                               [math.pi * k / 8 for k in range(1, 8)]] + [(gx - 12, 24)],
                   TY - TR - 0.6, 3.0)
    rig.part("body", g, WOOD)
    g = Geo()
    for z in (8, 20, 30):
        box(g, (gx, TY - TR - 2.6, z), (11.5, 0.8, 1.4), p=4, cuts=2)
    rig.part("body", g, IRON, finish="metal", outline=0.4)
    ga, gb = Geo(), Geo()                           # the voussoirs in two tones, a big keystone
    for k, a in enumerate([math.pi * k / 10 for k in range(0, 11)]):
        big = k == 5
        box(ga if k % 2 == 0 else gb, (gx + 15 * math.cos(a), TY - TR - 1.6, 24 + (15.6 if big else 15) * math.sin(a)),
            (2.6, 1.6, 3.6 if big else 2.6), p=4, cuts=2, rot=(0, -math.degrees(a) + 90, 0))
    rig.part("body", ga, STONE_LT, outline=0.5)
    rig.part("body", gb, STONE, outline=0.5)
    gate_detail(rig, "body", gx)
    foot_props(rig, "body")

    # the turret platforms
    platform(rig, "body", M[0], WOOD, WOOD_DK, style="wood", r=(25, 16))
    rig.joint("rail", "body", (M[0][0], M[0][1], M[0][2]))
    g = Geo()
    x, y, z = M[0]
    g.capsule((x - 26, y - 13, z - 4), (x - 26, y + 10, z - 4), 1.2)
    rig.part("rail", g, WOOD_DK, outline=0.5)
    platform(rig, "body", M[1], STONE_LT, STONE_DKR, style="stone", r=(25, 19))
    platform(rig, "body", M[2], WOOD, WOOD_DK, style="wood", r=(26, 18))
    platform(rig, "body", M[3], STONE_LT, STONE_DKR, style="stone", r=(25, 19))

    torch(rig, "body", gx - 20, TY - TR - 5, 40)
    torch(rig, "body", gx + 20, TY - TR - 3, 40)

    chipped_cracks(rig, "crack1", [[(KX - 20, KY - KD - 2, 100), (KX - 14, KY - KD - 2, 88), (KX - 20, KY - KD - 2, 76)],
                                   [(TX - 8, TY - TR - 1, 160), (TX - 3, TY - TR - 1, 150), (TX - 7, TY - TR - 1, 140)]],
                   CRACK, STONE_LT)
    chipped_cracks(rig, "crack2", [[(KX + 20, KY - KD - 2, 70), (KX + 26, KY - KD - 2, 58), (KX + 20, KY - KD - 2, 46)],
                                   [(KX - 40, KY - KD - 2, 170), (KX - 34, KY - KD - 2, 160), (KX - 40, KY - KD - 2, 148)],
                                   [(TX + 6, TY - TR - 1, 80), (TX + 10, TY - TR - 1, 70), (TX + 6, TY - TR - 1, 60)]],
                   CRACK, STONE_LT)
    chipped_cracks(rig, "crack3", [[(KX, KY - KD - 2, 230), (KX + 6, KY - KD - 2, 220), (KX, KY - KD - 2, 208)],
                                   [(KX + 30, KY - KD - 2, 150), (KX + 36, KY - KD - 2, 140), (KX + 30, KY - KD - 2, 130)],
                                   [(TX - 4, TY - TR - 1, 110), (TX + 1, TY - TR - 1, 100)]], CRACK, STONE_LT)
    # (milestone 1 review, nit 2: angular ashlar rubble in two tones where live's rounded stones lay, in their footprint)
    KB.ashlar_rubble(rig, "rubble1", [(-156, -40), (-136, -50)], (STONE_DK, STONE_DKR), seed=3)
    KB.ashlar_rubble(rig, "rubble2", [(-96, -52), (18, -46), (-66, -58)], (STONE_DK, STONE_DKR), seed=13)
    KB.ashlar_rubble(rig, "rubble3", [(-154, -60), (-124, -64), (-44, -62), (22, -56)], (STONE_DK, STONE_DKR), seed=23,
                     size=1.2)

    flag(rig, "root", "flagA", (TX - 2, TY + 6, TH + 88), length=30, height=16, pole=TH + 56)
    flag(rig, "root", "flagB", (cx, cy, KH + 104), length=26, height=14, pole=KH + 78)

    # Treasury
    g = Geo()
    for k, (x, y) in enumerate(((-156, -52), (-146, -58), (-152, -46))):
        g.blob((x, y, 9), (7, 6, 9), p=2.4, taper=(1.0, 0.7))
        g.blob((x, y, 18.5), (2.8, 2.6, 1.6), p=2.0)
    rig.part("treasury1", g, SACK)
    g = Geo()
    box(g, (-136, -60, 7), (11, 7, 7), p=5)
    rig.part("treasury2", g, WOOD)
    g = Geo()
    g.blob((-136, -60, 14), (11, 7, 4.5), p=3.0)
    g.clip((0, 0, 14), (0, 0, -1))
    rig.part("treasury2", g, WINE)
    g = Geo()
    box(g, (-136, -67.5, 8), (2.4, 0.8, 3), p=4, cuts=2)
    for dx in (-9, 9):
        box(g, (dx - 136, -67.3, 9), (1.2, 0.6, 7), p=4, cuts=2)
    rig.part("treasury2", g, GOLD, finish="metal", outline=0.4)
    g = Geo()
    for dx, dz in ((-4, 18), (3, 19), (0, 21), (6, 17), (-7, 17)):
        g.blob((-136 + dx, -60, dz), (3.2, 3.2, 1.4), p=2.0)
    rig.part("treasury2", g, GOLD, finish="metal", outline=0.5)
    g = Geo()
    box(g, (-100, -66, 13), (16, 9, 5), p=6)
    rig.part("treasury3", g, WOOD)
    for dx in (-10, 10):
        g = Geo().lathe([(0, -1.2), (7, -1.2), (7, 1.2), (0, 1.2)], (-100 + dx, -76, 7), (-100 + dx, -77, 7), segs=16)
        rig.part("treasury3", g, WOOD_DK)
    g = Geo()
    for dx, dz in ((-8, 20), (-2, 22), (4, 21), (10, 19), (0, 25), (-5, 18), (7, 17)):
        g.blob((-100 + dx, -66, dz), (4.0, 4.0, 1.6), p=2.0)
    rig.part("treasury3", g, GOLD, finish="metal", outline=0.5)


def crumble(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "merlon": {"hide": True}, "rubble1": {"show": True},
                     "tmerlon": {"hide": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "rail": {"r": -18.0, "z": -3.0},
                     "dark": {"show": True}, "win": {"hide": True}, "fire1": {"show": True},
                     "scorch": {"show": True}, "tear": {"show": True}, "banner": {"r": 5.0}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "fire2": {"show": True},
                     "breach": {"show": True},
                     "keepRoof": {"r": 16.0, "x": -6.0, "z": -12.0},
                     "cone": {"r": -14.0, "x": 4.0, "z": -6.0},
                     "banner": {"r": 28.0, "x": 1.0, "z": -2.0}})
    return pose


MODULE = base_module(
    "medieval", "Keep", height=330, width=180, canvas=(460, 820), feet=(350, 770),
    build=build, crumble=crumble, mount_depth=DEPTHS,
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((TX - 26, TY - TR - 6, 51), 3, 20), ((TX + 14, TY - TR - 4, 51), 3, 20), ((KX, KY - KD - 2, 150), 2, 40)],
    smoke=[((KX, 0, KH + 6), 2), ((TX, TY, TH + 10), 3), ((KX - 30, -20, 120), 3)],
    horn=(-100, 360), yaw=BASE_YAW,
)

# world wave B (the detail standard; look_world.opt_in, with wave A's lessons from the start): the grey stone and the
# team cloth take no material kind (at 1.025 px/lu drawn 1.79x a fine breakup turns to grain; the stone's material is
# the ashlar, the quoins, the chips, the cracks and the machicolations), the small timber, iron and gold keep theirs; a lit top and a dark
# underside on every course, a strong finish highlight (the base is drawn 1.79x, where small highlights average out)
MEDIEVAL_BASE_KINDS = {WOOD: "wood", WOOD_DK: "wood", "#8E7458": "wood", IRON: "iron", GOLD: "gold", PARCH: "cloth",
                       SACK: "cloth", WINE: "cloth", MOSS: "fur", "#6B5440": "wood", "#5E4836": "wood"}
LW.opt_in(MODULE, MEDIEVAL_BASE_KINDS, highlight=2.0,
          shade=dict(KWA.SHADE_WORLD, top=0.24, core=0.40, core_width=0.34, shadow=0.76))
