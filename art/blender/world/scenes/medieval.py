"""Medieval scenes.

Classic "Castle Hills" (format 2, round 3): an English-style hill country in early summer under a pale
sky. Back: distant rolling downs, blue-green in the haze, woods along their crests. Far: rear downs in a
patchwork of fields with hedgerows and copses; the castle on its green hill left of centre (curtain
wall, towers and keep, its outer wall with a gate tower and the road winding up through it), the village
on its hill on the right (a church with a tall spire, timber cottages with smoke), sheep on the side
hills, poplars along a brook. Mid: a meadow bank with the mill pond (reeds, lily pads, a jetty and its
lantern), the watermill with its turning wheel, the timber-framed farm (house, barn, haystacks, fence),
oaks and hedgerows, an orchard and a well. Ambient: the castle's pennants, the mill wheel, swans on the
pond, a horse and cart along the bank, crows, chimney smoke; windows, the jetty lantern and the farm
lamp glow under night skies.

"Misty Moor" (format 2, round 2; Rare, Time Capsule): heather moorland under a grey-silver sky. Back: low
rolling moor ridges. Far: a ruined abbey on a rise (a roofless nave of pointed arches the hills show
through, a broken gable with a tall window, a bell tower), a lone round tower, dry-stone walls across
the hills, sheep. Mid: heather and gorse, a stone circle with a trilithon, a crooked wall, a wind-bent
hawthorn and a shepherd's bothy. Ambient: two low fog banks drift across (`path`), crows circle the
tower, the abbey bell swings; the bothy's window and the lantern at the circle glow under night skies.

Palette (PLAN 2b): heather mauve #8A7A88, moss #6A8650 (kept above 81 degrees of hue), grey stone
#9AA0A6; gorse flowers are a small accent.

"Harbour Town" (format 2, round 3; Epic, Wardrobe Crate): a timber-framed Hanseatic port in fresh sea
air. Back: the far side of the bay. Far: the harbour and the open sea; the town on its slope:
stepped-gable brick warehouses on the waterfront, roofs climbing behind, the church with its tall spire;
the mole curving out to the harbour mouth with its harbour light; cogs at anchor and rowing boats; a
far island. Mid: the quay: timber-framed houses (varied plaster and heights)
with smoking chimneys, the harbour crane with its
treadwheel, barrels, crates and nets, lanterns, the windmill on a grassy rise, a fishmonger's stall and
boats drawn up. Ambient: the windmill's sails turn, two cogs bob in the harbour, gulls, chimney smoke;
windows, lanterns, the harbour light's fire and the church glow under night skies.

Palette (PLAN 2b): parchment #E8DFC8, timber #6A4E3A, wine #8E2A4A as small accents.
"""
import math
import random

import numpy as np
from ageborn_art.geometry import Geo

from world.scenes import fauna, kit, skies, skypaint
from world.scenes import skypaint as sp
from world.common import _jitter
from world.scenes.common import PaintedProp, Prop, Scene, box, cyl, dk, hx, mixc, ridge, rock, soft_blob
from world.scenes.kit import Parts

# -- Castle Hills (the classic, round 3; job 6, item 56) ----------------------------------------------
# (job 6, item 56) The downs in early summer under a fair-weather sky lit from the upper left. The hero is the castle on
# its rock spur, its pale walls in the sun against a shower cloud's grey belly and the rear downs in a cloud's shadow;
# the mill pond, the race and the wheel tell one story at the near bank; the near oak frames the left.
CH_PAL = dict(skyTop=0x7FA6CE, skyBottom=0xE8EAE2, light=0xFFF4DC, far=0x8E9A86, mid=0x7A8C62, near=0x5C7048)
CH = dict(
    meadow=0x88A266, meadow_dk=0x6E8A56, meadow_lt=0x9EB07A, field_gold=0xC2B27A, field_tan=0xAE9E72, field_brown=0x9A8466,
    hedge=0x55704A, hedge_dk=0x47603F, oak=0x5E7A4C, oak_dk=0x4E6840, oak_lt=0x6E8A58, trunk=0x5A4A3E, poplar=0x66825A,
    stone=0xC9C0AC, stone_dk=0xA39A88, stone_lt=0xD8D0BE, rock=0x8E887C, slate=0x6B7682, slate_dk=0x57616D, dark=0x46404A,
    wine=0x8E2A4A, gold=0xD4A437, plaster=0xE8DFC8, timber=0x5E4A3E, thatch=0xB09A6C, thatch_dk=0x98845C, brick=0x8E7268,
    road=0xC4B898, water=0xC6D6DC, water_hi=0xF0F4F2, reed=0x7E8A5A, reed_dk=0x66724A, lily=0x6E8A5A, wood=0x6E5A48,
    wood_dk=0x55463A, hay=0xC2B07A, hay_dk=0xA8955E, wool=0xEAE6DC, flower=0xE8DFC8,
    # (job 6, item 56) the near plane, darker and warmer than the downs: the bank's grass, the near oak's leaves
    near=0x627A4E, near_lt=0x70885A, near_dk=0x54693F, leaf=0x52703F, leaf_dk=0x42603A, bark=0x4E4036,
    # the castle's rock: grey limestone beds with a warm and a cool one
    lime=0x7E786A, lime_dk=0x68645A, lime_lt=0x8E8676,
)
CH_SKY = {"top": "#7FA6CE", "bottom": "#E8EAE2", "horizon": "#F2F2EA", "cloudTint": "#F6F4EE", "celestial": "none",
          "sunAt": [180, -560, 40], "clouds": 0.0}
CH_FAR_E = math.radians(8.0)
CH_MID_E = math.radians(12.0)
# (job 5, T-R3: the castle is the scene's landmark, a quarter bigger and higher on its hill; it read as a small block on
# the horizon line)
CH_CASTLE = (460.0, 400.0, 110.0)     # the castle's centre and base height (far): the top of its rock spur
CH_CASTLE_S = 1.25                    # its scale (kit.scaled about its base)
CH_CASTLE_YAW = -12.0
CH_CONE = 22.0
CH_CONE_SLATE = 0x4C5662     # (job 2) the corner cones' deeper slate (the castle's roofs are 0x6B7682)
CH_HILL = (460.0, 404.0, -10.0, 236.0, 92.0, 122.0)   # its hill: x, y, z, rx, ry, h
# (job 6, item 56) the mill and its wheel: the wheel hangs on its axle against the mill's front wall, in a stone-lined
# race fed from the pond through a sluice (the audit: it turned on dry grass beside the mill)
# (item 56 review round 1 #6: the castle hid behind the mid strip's pieces at the camera's rests) the castle stands
# behind the mid strip's x 64-243, 412-591 and 761-939 at the fit guard's three phone rests, and behind about 190-340,
# 398-555 and 703-842 at the proof boards' phone L, M and R views: only the pond, hedges and low things stand there;
# the pollards (340-394), the mill (610-696) and the farm with its poplars (from 944) stand in the gaps
CH_MILL = (656.0, 100.0, 46.0, -6.0)  # the watermill (mid): x, y, floor z, yaw
CH_WHEEL = (632.0, 78.0, 41.4, 17.0)  # the mill wheel: x, y, foot z (in the race's water), radius (mid)
CH_CART_Y = -50.0                     # the cart's lane along the bank (mid, screen lu)
# (item 56 review round 1 #4: the pond lay in a dip the 12-degree camera could not see into) its water is level with
# the bank, so it shows as a band of the sky's value
CH_POND = (380.0, 88.0, 46.4, 150.0, 30.0)  # the mill pond: x, y, surface z, rx, ry (mid)
# castle pieces in its own frame (lx, ly about CH_CASTLE before the scale), for the pennants
CH_KEEP = (24.0, 6.0, 26.0, 19.0, 96.0)   # the keep: lx, ly, half width, half depth, wall height (the highest roof)
CH_GREAT = (-48.0, 16.0, 13.0, 66.0)       # the great round tower: lx, ly, radius, height


def _hill_top(x, hx, hz, rx, h, p=2.4):
    """The crest height of a `kit.hill` at x (its superellipse top, without the jag)."""
    u = abs(x - hx) / rx
    return hz + h * max(0.0, 1.0 - u ** p) ** (1.0 / p) if u < 1 else hz


def _front_y(x, z, hx, hy, hz, rx, ry, h, p=2.4):
    """The y of a hill's camera-facing surface at (x, z), or None off the hill."""
    t = 1.0 - abs((x - hx) / rx) ** p - abs((z - hz) / h) ** p
    return hy - ry * t ** (1.0 / p) if t > 0 else None



def _wall_path(g, pts, h, t=4.0, sink=3.0):
    """(job 6, item 56: the outer wall read as a row of rounded slabs stepping down the hill) one continuous wall along
    (x, y, z_foot) points: its foot sunk into the ground, its top `h` over the foot, so it follows the slope as one
    piece; square ends."""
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


def _crenels(g, ax, ay, az, bx, by, bz, w=4.2, gap=2.6, h=4.0, d=2.6):
    """Square merlons along a wall top from (ax, ay, az) to (bx, by, bz) (crisp teeth: the kit's small rounded merlons
    read as a row of beads at game scale; item 56 review round 1: fewer and bigger, about 5 lu with 3 lu crenels once
    the castle's scale is on them)."""
    L = math.hypot(bx - ax, by - ay)
    n = max(1, int((L + gap) / (w + gap)))
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    off = (L - (n * w + (n - 1) * gap)) / 2
    for k in range(n):
        t = (off + k * (w + gap) + w / 2) / max(L, 1e-6)
        box(g, (ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t + h / 2), (w / 2, d / 2, h / 2), p=14, cuts=1, rot=(0, 0, ang))


def _crown_tree(gt, gl, gl2, gsh, x, y, z, h, seed=0, kind="oak", lean=0.0):
    """(item 56 review round 1 #1: the crowns of 20 to 30 lens pads of one size read as umbrella pines) a broadleaf's
    crown built as an English tree's is: a few big lobes of clearly different sizes on the main limbs, the top domed, the
    lower lobes hanging below the fork, sky holes between them where the limbs show. Each lobe is broken into small
    masses only at its edge; it is lit on its top (`gl`), mid toned in its body (`gl2`), and only its underside takes
    the darkest value (`gsh`). `kind` "oak" (wider than tall, low and spreading), "lime" (taller, domed), "apple" (a low
    round head on a short trunk). Returns the crown's top."""
    rnd = random.Random(seed)
    # lobes (dx, dz, r) as shares of h: their outer edges make the crown's scalloped outline; the two lowest hang at the
    # sides below the fork, leaving the opening under the crown where the limbs show
    if kind == "oak":
        fork, r0 = 0.34, h * 0.05
        lobes = [(0.02, 0.84, 0.19), (-0.25, 0.77, 0.16), (0.28, 0.74, 0.15), (-0.42, 0.58, 0.14), (0.43, 0.56, 0.13), (-0.33, 0.42, 0.1),
                 (0.36, 0.41, 0.085), (0.04, 0.63, 0.16)]
    elif kind == "lime":
        fork, r0 = 0.3, h * 0.045
        lobes = [(0.0, 0.86, 0.18), (-0.2, 0.74, 0.16), (0.22, 0.72, 0.15), (-0.3, 0.56, 0.14), (0.31, 0.54, 0.13), (-0.22, 0.42, 0.09),
                 (0.25, 0.41, 0.09), (0.02, 0.62, 0.16)]
    else:
        fork, r0 = 0.36, h * 0.06
        lobes = [(0.0, 0.78, 0.22), (-0.28, 0.64, 0.17), (0.3, 0.62, 0.16), (-0.36, 0.48, 0.1), (0.38, 0.47, 0.09), (-0.04, 0.56, 0.17)]
    flip = -1.0 if rnd.random() < 0.5 else 1.0
    fx, fz = x + lean * h * 0.12, z + fork * h
    gt.capsule((x, y, z - 1.0), (fx, y, fz), r0 * 1.2, r0 * 0.85)
    ccx, ccz = fx, z + h * 0.64
    # the crown's body behind the lobes, its lower half in shade (it shows between them as depth, not as holes)
    gl2.blob((ccx, y + h * 0.1, z + h * 0.72), (h * 0.4, h * 0.1, h * 0.2), p=2.2, cuts=3 if h > 100 else 2)
    gsh.blob((ccx, y + h * 0.12, z + h * 0.6), (h * 0.36, h * 0.1, h * 0.14), p=2.2, cuts=3 if h > 100 else 2)
    topz = z
    for k, (dx, dz, rr) in enumerate(lobes):
        r = h * rr * rnd.uniform(0.92, 1.08)
        cx_ = ccx + flip * (dx + rnd.uniform(-0.02, 0.02)) * h
        cz_ = z + (dz + rnd.uniform(-0.015, 0.015)) * h
        low = dz < 0.5
        cy_ = y + rnd.uniform(-0.06, 0.06) * r - (r * 0.3 if (low or k == len(lobes) - 1) else 0.0)
        # the limb into the lobe, ending well inside it
        if low or k == 0:
            end = (cx_ - (cx_ - fx) * 0.35, cy_ + r * 0.4, cz_ - r * 0.25)
            mid_ = (fx + (end[0] - fx) * 0.5, y, fz + (end[2] - fz) * 0.7)
            gt.capsule((fx, y, fz - r0 * 0.4), mid_, r0 * 0.72, r0 * 0.5)
            gt.capsule(mid_, end, r0 * 0.5, r0 * 0.3)
        n0, n1, n2 = len(gl.bm.verts), len(gl2.bm.verts), len(gsh.bm.verts)
        # (item 56 review round 2 nit: the lobes faceted at desktop 2x) the big lobes one subdivision finer when large
        cl = 3 if r > 12.0 else 2
        gsh.blob((cx_, cy_ + r * 0.25, cz_ - r * 0.06), (r * 1.1, r * 0.75, r * 0.86), p=2.2, cuts=cl)         # the underside
        gl2.blob((cx_, cy_ - r * 0.05, cz_ + r * 0.13), (r * 1.05, r * 0.75, r * 0.76), p=2.2, cuts=cl)        # the body
        gl.blob((cx_ - r * 0.22, cy_ - r * 0.3, cz_ + r * 0.38), (r * 0.72, r * 0.55, r * 0.48), p=2.2, cuts=cl)  # the lit top
        # the lobe's outer edge broken into small masses (only where it is the crown's outline)
        m = rnd.randint(7, 10)
        ox, oz = cx_ - ccx, cz_ - ccz
        for j in range(m):
            th = 2 * math.pi * (j + rnd.uniform(-0.3, 0.3)) / m
            st_, ct_ = math.sin(th), math.cos(th)
            if st_ < -0.5 or ct_ * ox + st_ * oz < -0.2 * r:
                continue
            q = r * rnd.uniform(0.2, 0.3)
            c = (cx_ + ct_ * r * 1.0, cy_ + rnd.uniform(-0.1, 0.2) * r, cz_ + 0.06 * r + st_ * r * 0.8)
            tone = gl if (st_ > 0.3 and ct_ < 0.55) else (gsh if st_ < -0.15 else gl2)
            tone.blob(c, (q * 1.25, q * 0.8, q * 0.9), p=2.0, cuts=cl)
        for g_, n_ in ((gl, n0), (gl2, n1), (gsh, n2)):
            _jitter(g_, n_, (cx_, cy_, cz_), r * 0.05, seed + k, 0.5 / max(1.0, r * 0.25))
        topz = max(topz, cz_ + r * 0.9)
    kit.note_base("tree:" + kind, x, y, z, h)
    return (x, y, topz)


def _ch_pollard(gt, gw, gw2, x, y, z, h, seed=0, lean=0.0):
    """(item 56 review round 1 #2: the willow read as a palm or a jellyfish) a pollard willow at the pond's edge, as the
    polder's knotwilgen: a short thick trunk leaning a little over the water, a knuckled head where it is cut, and a
    head of straight young rods standing up and out from it in a light yellow-green."""
    rnd = random.Random(seed)
    th = h * 0.42
    hx_, hz_ = x + lean * th, z + th
    gt.capsule((x, y, z - 1.0), (hx_, y, hz_), h * 0.075, h * 0.065)
    gt.blob((hx_, y, hz_ + h * 0.02), (h * 0.095, h * 0.08, h * 0.06), p=2.2, cuts=2)
    gw2.blob((hx_ + lean * h * 0.1, y + h * 0.06, hz_ + h * 0.28), (h * 0.27, h * 0.16, h * 0.28), p=2.2, cuts=2)
    n = 15
    for k in range(n):
        a = math.radians(-44 + 88 * (k + rnd.uniform(-0.3, 0.3)) / (n - 1))
        L = h * rnd.uniform(0.42, 0.6) * (1.0 - 0.25 * abs(math.sin(a)))
        p0 = (hx_ + math.sin(a) * h * 0.05, y + rnd.uniform(-1, 1) * h * 0.06, hz_ + h * 0.04)
        p1 = (p0[0] + math.sin(a) * L, p0[1], p0[2] + math.cos(a) * L)
        pm = (p0[0] + math.sin(a) * L * 0.3, p0[1], p0[2] + math.cos(a) * L * 0.3)
        (gw if (math.sin(a) < 0.25 and k % 3) else gw2).capsule(pm, p1, h * 0.05, h * 0.028)
    kit.note_base("tree:willow", x, y, z, h)


def _hedgerow(g, g2, pts, r, rnd, gap=0.0, gt=None, oaks=None, flat=False):
    """(job 6, item 56: the audit's hedges were chains of identical round lumps at even steps) a hedgerow along (x, y, z)
    points: one continuous body whose height wanders (a swept band), looser crowns of their own sizes breaking its top
    at uneven spacing, gaps where a gate or a lost stretch is. `oaks` (a list) gets the points where a hedgerow oak
    could stand in it. `flat` (the near hedges; item 56 review round 2 nit: bumps of one size along a wavy top) a
    clipped hedge: its top run flatter, small bumps of very different sizes, a few taller shrubs standing out of it (their
    own stream, so the other draws stay as they were)."""
    r2 = random.Random(int(pts[0][0] * 7 + pts[0][1] * 3 + 9001))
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
        if flat:
            rad = [r * (0.78 + 0.09 * math.sin(ph + i * 0.37) + 0.05 * r2.random()) for i in range(len(run))]
        rad[0] *= 0.6
        rad[-1] *= 0.6
        path = [(x, y, z + rr * 0.55) for (x, y, z), rr in zip(run, rad)]
        kit.sweep(g, path, rad, squash=0.7, segs=8)
        i = rnd.randint(0, 2)
        while i < len(run):
            x, y, z = run[i]
            rr = r * rnd.uniform(0.45, 0.85)
            gg_, ox_, sx_ = (g2 if rnd.random() < 0.5 else g), rnd.uniform(-1, 1) * r * 0.3, rnd.uniform(1.0, 1.5)
            if flat:
                tall = r2.random() < 0.2
                rr = r * (r2.uniform(1.0, 1.3) if tall else r2.choice((0.4, 0.55, 0.7, 0.85)))
                zc_ = z + rad[i] * 1.0 + rr * (0.75 if tall else 0.3)
                gg_.blob((x + ox_, y - r * 0.1, zc_), (rr * (0.95 if tall else sx_ * 1.2), rr * 0.7, rr * (1.1 if tall else 0.7)), p=2.0, cuts=2)
            else:
                gg_.blob((x + ox_, y - r * 0.1, z + rad[i] * 1.05 + rr * 0.25), (rr * sx_, rr * 0.7, rr * 0.8), p=2.0, cuts=2)
            i += rnd.randint(2, 5)
        if oaks is not None and len(run) > 8:
            oaks.append(run[rnd.randint(2, len(run) - 3)])


def ch_sky(arr, f):
    """(job 6, item 56) Castle Hills: an English early-summer sky lit from the upper left. Fair-weather cumulus far off,
    their flat bases stepping down to the downs; a heavier shower cloud stands behind the castle (its grey belly is the
    dark mass the castle's sunlit walls read against), a tall cumulus builds high on the right (the desktop's), flat
    streaks lie along the horizon."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    # (job 6, item 56, review round 0 #2: streaks of one length on one line read as a row of cigars) a few thin lenses
    # at their own heights and lengths, fewer toward the castle
    for (x, base, w, h, seed) in ((-220, -214, 300, 9, 1), (130, -204, 140, 7, 2), (760, -219, 230, 10, 4), (1060, -207, 330, 11, 5),
                                  (1400, -212, 170, 8, 6)):
        sky.wisp(x, base - h * 0.55, w, h * 0.9, skies.STREAK, seed=seed, n=4)
    for (x, base, w, h, seed, peaks) in ((-120, -248, 190, 46, 21, [(-0.2, 1.0, 0.36), (0.36, 0.7, 0.3)]),
                                         (860, -244, 150, 36, 22, [(0.05, 1.0, 0.45)]),
                                         (1240, -252, 170, 42, 23, [(-0.15, 1.0, 0.4), (0.4, 0.6, 0.28)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    # the shower cloud behind the castle: a broad heavy body, its base low over the rear downs, the rain a faint veil
    # under its right end
    sky.veil(610, -232, -190, 150, 0x8E9AA8, alpha=0.22, slant=0.12, seed=31)
    lobes = sp.heap(470, -232, 500, 160, peaks=[(-0.3, 0.86, 0.26), (0.08, 1.0, 0.3), (0.5, 0.62, 0.2)], seed=32, lean=0.07, r_top=0.12,
                    r_bot=0.22, density=0.62)
    sp.paint_heap(sky, lobes, -232, -392, (0xE4E7E9, 0xB2BBC5, 0x86919F, 0x6E7A89), height_k=0.75, v0=0.45)
    sp.base_band(sky, 470, -232, 490, 26, 0x6C7886, 0x828E9C, seed=32)
    # the near tower high on the right (desktop), softer
    skies.cu(sky, 1110, -372, 400, 190, [(-0.25, 1.0, 0.28), (0.2, 0.76, 0.24), (0.6, 0.48, 0.16)], 33, skies.TONES_NEAR, lean=0.08, r_top=0.12,
             r_bot=0.21, height_k=0.7)
    skies.cu(sky, -40, -330, 230, 66, [(-0.3, 1.0, 0.3), (0.25, 0.7, 0.26)], 34, skies.TONES_MID, lean=0.07)
    # the shower cloud's shadow on the far downs behind the castle (the back strip's ridges, under the sky)
    arr = sp.ground_light(arr, f, shadows=[(470, -200, 520, 40)], top=-280, bottom=-150, shade=0x3A4844, ks=0.55, seed=33, columns=True)
    return sp.over_under(arr, sky.buf)


def ch_back(st, P):
    """Distant rolling downs, blue-green in the haze, a far ridge of woods along their crests."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    ridge(st, hz(CH["meadow_dk"], 0.4), -300, 1500, -40, 120, 1500, 7, lumps=8, jag=0.05, peaks=False)
    ridge(st, hz(CH["hedge"], 0.34), -300, 1500, -40, 90, 1320, 9, lumps=11, jag=0.08, peaks=False)


def _ch_castle(tp, cx, cy, cz, yaw):
    """(job 6, item 56) The castle, in its own frame about (cx, cy, cz): the audit's cake stand gone, it stands on the
    spur's rock; less symmetric than the kit's castle: the square keep is the highest point (a hipped slate roof over its
    parapet, a turret on one corner), the great round tower lower on the left, the curtain wall stepping down the slope
    on the left to a lower corner tower, the gatehouse off centre where the road arrives, the hall's roof in the bailey.
    Returns the window points."""
    gs, gs2 = tp.g(CH["stone"], outline=0.4), tp.g(CH["stone_dk"], outline=0.4)
    gr2 = tp.g(CH["slate_dk"], outline=0.4)
    gcone = tp.g(CH_CONE_SLATE, outline=0.4)
    gd = tp.g(CH["dark"], outline=0.0, highlight=False)
    at = lambda lx, ly: kit._at(cx, cy, lx, ly, yaw)  # noqa: E731
    wins = []
    # the back wall and its towers (behind everything)
    (bax, bay), (bbx, bby) = at(-70, 30), at(70, 32)
    kit.wall(gs2, bax, bay, bbx, bby, cz, 26)
    _crenels(gs2, bax, bay, cz + 26, bbx, bby, cz + 26)
    kit.round_tower(gs2, gcone, gd, bbx, bby, cz, cz + 44, 10, roof_h=20, slits=1)
    # the hall in the bailey: its slate roof in three values shows over the front wall
    hx, hy = at(-8, 14)
    box(gs2, (hx, hy, cz + 13), (22, 9, 13), p=7, cuts=2, rot=(0, 0, yaw))
    kit.roof3(tp, CH["slate"], hx, hy, cz + 25.6, 44, 18, 13, kind="gable", yaw=yaw, oh=1.2, courses=2, outline=0.4)
    # the great round tower (back left), lower than the keep
    lx, ly, r, h = CH_GREAT
    gx, gy = at(lx, ly)
    kit.round_tower(gs, gcone, gd, gx, gy, cz - 2, cz + h, r, roof_h=24, slits=3)
    wins.append((gx + 3, gy - r - 0.4, cz + h * 0.76))
    # the keep: a square donjon, a parapet on corbels, a hipped roof inside it, one corner turret, a stair turret
    kx_, ky_, kw, kd, kh = CH_KEEP
    kx, ky = at(kx_, ky_)
    box(gs, (kx, ky, cz + kh / 2), (kw, kd, kh / 2), p=7, cuts=2, rot=(0, 0, yaw))
    box(gs2, (kx, ky, cz + kh + 1.2), (kw + 1.6, kd + 1.6, 1.4), p=6, cuts=1, rot=(0, 0, yaw))          # the corbelled parapet
    _crenels(gs, *kit._at(kx, ky, -kw - 1, -kd - 1.4, yaw), cz + kh + 2.6, *kit._at(kx, ky, kw + 1, -kd - 1.4, yaw), cz + kh + 2.6)
    kit.roof3(tp, CH["slate"], kx, ky, cz + kh + 2.0, kw * 2 - 6, kd * 2 - 6, 22, kind="hip", yaw=yaw, oh=0.6, courses=3, outline=0.4)
    tx, ty = kit._at(kx, ky, kw, -kd, yaw)
    kit.round_tower(gs, gcone, gd, tx, ty, cz + kh - 30, cz + kh + 6, 5.6, roof_h=CH_CONE, slits=1)
    sx, sy = kit._at(kx, ky, -kw - 4, -kd + 6, yaw)
    # the stair turret (item 56 review round 1: a pale pill with a rounded top): a drum with its parapet ring and a cone
    kit.round_tower(gs2, gcone, gd, sx, sy, cz + 20, cz + kh - 6, 4.6, roof_h=15, slits=1)
    # (job 6, item 56: a pair of windows over the banner read as a face) the openings follow the keep's floors: the hall
    # floor's two-light window high on the left, slits up the stair side, a garderobe slit low on the right
    for k, (wlx, wlz, ww, wh) in enumerate(((-11, 66, 3.4, 4.2), (-20, 40, 0.8, 3.0), (-20, 24, 0.8, 3.0), (15, 34, 0.8, 2.6), (12, 80, 0.8, 3.0))):
        wx, wy = kit._at(kx, ky, wlx, -kd - 0.4, yaw)
        box(gd, (wx, wy, cz + wlz), (ww, 0.5, wh), p=10, cuts=1, rot=(0, 0, yaw))
        wins.append((wx, wy - 0.6, cz + wlz))
    wx, wy = kit._at(kx, ky, -11, -kd - 0.9, yaw)
    box(gs2, (wx, wy, cz + 66), (0.5, 0.4, 4.2), p=6, cuts=1, rot=(0, 0, yaw))           # the two-light window's mullion
    box(gs2, (wx, wy, cz + 61.4), (4.4, 0.7, 0.6), p=6, cuts=1, rot=(0, 0, yaw))          # its sill
    # the lord's banner hangs from the parapet at the keep's right corner
    fx, fy = kit._at(kx, ky, 17, -kd - 1.2, yaw)
    gb = tp.g(CH["wine"], outline=0.3)
    box(gb, (fx, fy, cz + kh - 12), (3.4, 0.5, 11), p=6, cuts=1, rot=(0, 0, yaw))
    gb.slab([(fx - 3.4, cz + kh - 22.6), (fx + 3.4, cz + kh - 22.6), (fx, cz + kh - 27)], fy, 1.0)
    box(tp.g(CH["gold"], outline=0.0), (fx, fy - 0.6, cz + kh - 8), (1.3, 0.4, 1.6), p=3, cuts=1, rot=(0, 0, yaw))
    # the front curtain: from the right corner tower to the gatehouse, on to the left; beyond the left corner it steps
    # down the slope in two lengths to a lower tower (the castle's asymmetry: the spur falls away on that side)
    fr, gl_, fl = at(84, -30), at(-6, -34), at(-86, -32)
    for (a, b, h_) in ((fr, gl_, 30), (gl_, fl, 30)):
        kit.wall(gs, a[0], a[1], b[0], b[1], cz - 2, h_ + 2)
        _crenels(gs, a[0], a[1], cz + h_, b[0], b[1], cz + h_)
    kit.wall(gs, fr[0], fr[1], bbx, bby, cz, 28)
    _crenels(gs, fr[0], fr[1], cz + 28, bbx, bby, cz + 28)
    kit.round_tower(gs, gcone, gd, fr[0], fr[1], cz - 4, cz + 50, 12, roof_h=26)
    low = at(-124, -6)
    mid_ = at(-106, -20)
    kit.wall(gs, fl[0], fl[1], mid_[0], mid_[1], cz - 8, 34)
    _crenels(gs, fl[0], fl[1], cz + 26, mid_[0], mid_[1], cz + 26)
    kit.wall(gs, mid_[0], mid_[1], low[0], low[1], cz - 16, 36)
    _crenels(gs, mid_[0], mid_[1], cz + 20, low[0], low[1], cz + 20)
    kit.wall(gs2, low[0], low[1], bax, bay, cz - 16, 36)
    _crenels(gs2, low[0], low[1], cz + 20, bax, bay, cz + 26)
    kit.round_tower(gs, gcone, gd, fl[0], fl[1], cz - 6, cz + 42, 10, roof=False, slits=1)
    kit.round_tower(gs, gcone, gd, low[0], low[1], cz - 22, cz + 30, 11, roof_h=24, slits=2)
    # the gatehouse: two drum towers, the gate block with its dark arch and a machicolation band
    for glx in (-19, 7):
        tx, ty = at(glx, -39)
        kit.round_tower(gs, gcone, gd, tx, ty, cz - 4, cz + 42, 8.6, roof=False, slits=1)
    gtx, gty = at(-6, -39)
    box(gs, (gtx, gty, cz + 18), (9, 7, 20), p=7, cuts=2, rot=(0, 0, yaw))
    box(gs2, (gtx, gty - 1.0, cz + 37), (10.5, 7.4, 2.0), p=6, cuts=1, rot=(0, 0, yaw))
    _crenels(gs, *at(-15, -45.6), cz + 39, *at(3, -45.6), cz + 39, w=3.6, gap=2.4)
    arch = [(gtx - 4.6, cz - 2), (gtx + 4.6, cz - 2)] + [(gtx + 4.6 * math.cos(math.pi * k / 8), cz + 9 + 4.6 * math.sin(math.pi * k / 8)) for k in range(9)]
    gd.slab(arch, gty - 7.4, 1.0)
    wx, wy = at(-6, -46.4)
    box(gd, (wx, wy, cz + 28), (1.4, 0.4, 2.6), p=4, cuts=1, rot=(0, 0, yaw))
    wins += [(wx, wy - 0.4, cz + 28), (gtx - 9, gty - 9, cz + 8)]
    return wins


def _ch_hill_z(x, y):
    """The height of the castle hill's camera-facing surface at plan point (x, y) (None off the hill)."""
    hx, hy, hz0, hrx, hry, hh = CH_HILL
    u = abs(x - hx) / hrx
    if u >= 1.0 or y > hy:
        return None
    t = max(0.0, (hy - y) / hry)
    if t >= 1.0:
        return None
    rest = 1.0 - u ** 2.4 - t ** 2.4
    return hz0 + hh * rest ** (1.0 / 2.4) if rest > 0 else None


def _ch_spur(pt, rnd):
    """(item 56 review round 1 #3: eight crags of horizontal beds read as a tiered cake under the walls) the castle's
    rock as one outcrop breaking out of the hill's crest right under the walls, its limestone beds tilted 20 degrees
    (dipping to the right). Its top is a ragged run of tilted bed tops: each falls to the right and ends at a deep joint
    where the next rises again, so the top steps; the walls' battered stone foot goes down into each dip, so the walls
    step with the rock. Across the face the beds show as bands of two tones, each with a dark bedding line and a lit
    ledge over it; dark clefts run down from the joints; a lit edge along the crag's top; scree fans under the clefts; a
    cut ramp carries the road to the gate. The face is in shade, two value steps under the walls."""
    cx, cy, cz = CH_CASTLE
    hx, hy, hz0, hrx, hry, hh = CH_HILL
    front = ((282.0, 416.0), (300.0, 412.0), (346.0, 371.0), (442.0, 344.0), (555.0, 326.0), (606.0, 331.0))

    def yf(x):
        for (ax, ay), (bx, by) in zip(front, front[1:]):
            if x <= bx:
                return ay + (by - ay) * max(0.0, (x - ax) / (bx - ax))
        return front[-1][1]

    def ang(x):
        for (ax, ay), (bx, by) in zip(front, front[1:]):
            if x <= bx:
                return math.degrees(math.atan2(by - ay, bx - ax))
        return 5.0

    def foot(x):
        # the walls' feet (the low tower and the wall stepping down on the left, the front)
        return cz + (-28.0 if x < 318 else (-14.0 if x < 344 else -2.5))

    # (item 56 review round 2 #1: the bed runs, all one width class and all tilted 20 degrees, read as a row of leaning
    # panels, a grandstand or a collapsed roof) the crag as blocks of limestone of very different sizes stacked under the
    # walls: columns along the walls' front line, each of one to three blocks from the hill's surface up to the walls'
    # foot, each block its own width (some three times others), height and tilt (10 to 30 degrees, either way); deep dark
    # joints between them (a dark backing face behind the blocks); a few blocks standing proud; one fallen on the slope;
    # turf lapping over the lower ledges, so the rock grows out of the hill; the walls' battered foot on its top
    from world.common import _jitter
    tones = (pt.g(0x57524C, outline=0.35), pt.g(0x48443F, outline=0.35), pt.g(0x625D56, outline=0.35), pt.g(0x3E3B37, outline=0.35))
    gjo = pt.g(0x24221F, outline=0.0, highlight=False)
    gturf, gturf2 = pt.g(CH["meadow"], outline=0.0), pt.g(mixc(CH["meadow"], CH["meadow_dk"], 0.5), outline=0.0)

    def ground(x, y):
        z = _ch_hill_z(x, y)
        return z if z is not None else hz0

    widths = (9.0, 13.0, 18.0, 24.0, 24.0, 30.0, 34.0, 40.0)
    cols, x = [], 300.0
    while x < 592.0:
        w = rnd.choice(widths)
        if x < 433.0 < x + w:                             # the gate's ramp cut between 433 and 452
            w = 433.0 - x
        if w > 2.0:
            cols.append((x, x + w))
        x = 452.0 if 433.0 <= x + w < 452.0 else x + w + rnd.uniform(0.6, 2.2)
    tops = {}
    joints = []
    n_blk = 0
    for ci, (x0, x1) in enumerate(cols):
        xm = (x0 + x1) / 2
        yy = yf(xm)
        a_ = ang(xm)
        ztop = foot(xm) - rnd.uniform(0.5, 4.0)
        zg = min(ground(xx_, yy + dy_) for xx_ in (x0, xm, x1) for dy_ in (-16.0, -6.0, 6.0))   # the lowest ground under it
        tops[ci] = (x0, x1, ztop)
        joints.append(x1)
        # the column steps down the slope: each lower block stands further out on the hill (toward the camera) and a
        # little wider, its foot buried in the slope there, so the crag spreads to a buttressed base, never a hanging
        # pillar; block heights follow their widths (no tall narrow slabs)
        hb = max(14.0, min(34.0, (x1 - x0) * rnd.uniform(0.7, 1.1)))
        zt_, li, yb = ztop, 0, yy + 6.0
        zs = [zg - 9.0, ztop]
        while li < 3 and yb > yy - 22.0:
            zgb = min(ground(xx_, yb - 8.0) for xx_ in (x0, xm, x1))
            if zt_ < zgb + 5.0:
                break
            last = li == 2 or yb - 9.0 <= yy - 22.0
            zbot = max(zgb - 8.0, zt_ - hb * rnd.uniform(0.75, 1.25)) if (zt_ - hb * 1.6 > zgb and not last) else zgb - 8.0
            zstep = max(zgb - 8.0, zt_ - hb * rnd.uniform(0.75, 1.25)) if not last else zbot   # the next block's top
            zbot = zgb - 8.0                                # every block reaches into the slope (none hangs)
            proud = 4.0 if rnd.random() < 0.18 else 0.0
            tilt = rnd.choice((-1, 1)) * rnd.uniform(10.0, 30.0)
            w_ = (x1 - x0) * rnd.uniform(0.75, 1.15) * (1.0 + 0.05 * li)
            hh_ = (zt_ - zbot) / 2 + 0.6
            g = tones[(ci * 3 + li + n_blk) % 4]
            g.bm.verts.ensure_lookup_table()
            n0 = len(g.bm.verts)
            # (item 56 review round 3 nit: soft corners of one grey read as pillars) crisp arrises
            box(g, (xm + (x1 - x0) * rnd.uniform(-0.15, 0.15) * min(li, 1), yb - proud, (zt_ + zbot) / 2), (w_ / 2, 10.0 - 2.0 * li, hh_), p=28.0, cuts=2,
                rot=(0, tilt * min(1.0, w_ / (2.0 * hh_ + 1e-3)) * (0.7 if li == 0 else 0.4), a_), taper=(1.0, rnd.uniform(0.8, 0.96)), shift=(rnd.uniform(-0.12, 0.12), 0.0))
            _jitter(g, n0, (xm, yb, (zt_ + zbot) / 2), 0.05, 9500 + n_blk, 0.06)
            n_blk += 1
            if li == 0:
                zs = [zbot, zt_]
            if li and rnd.random() < 0.45:                  # turf lapping over the ledge
                (gturf if n_blk % 2 else gturf2).blob((xm + rnd.uniform(-4, 4), yb - 9.0, zt_ - 0.5), (w_ * rnd.uniform(0.3, 0.5), 5.0, 2.4), p=1.8, cuts=2)
            zt_ = zstep + rnd.uniform(1.0, 4.0)
            yb -= rnd.uniform(7.0, 11.0)
            li += 1
        layers = 1
        # where the hill stands nearly as high as the walls' foot, the rock breaks out of the slope just below them
        if ztop - zg < 14.0 and rnd.random() < 0.75:
            for (dy_, hmin, hmax) in ((-11.0, 6.0, 13.0), (-22.0, 4.0, 9.0)):
                if dy_ < -15.0 and rnd.random() < 0.5:
                    continue
                y2 = yy + dy_
                zg2 = ground(xm, y2)
                w2 = (x1 - x0) * rnd.uniform(0.6, 1.1)
                hgt = rnd.uniform(hmin, hmax)
                g = tones[(ci + n_blk) % 4]
                g.bm.verts.ensure_lookup_table()
                n0 = len(g.bm.verts)
                box(g, (xm + rnd.uniform(-2, 2), y2, zg2 + hgt / 2 - 3.0), (w2 / 2, 7.0, hgt / 2 + 3.0), p=14.0, cuts=2,
                    rot=(rnd.uniform(-10, 10), rnd.choice((-1, 1)) * rnd.uniform(10, 30) * min(1.0, 18.0 / max(8.0, w2)), a_), taper=(1.0, 0.85))
                _jitter(g, n0, (xm, y2, zg2), 0.05, 9700 + n_blk, 0.06)
                n_blk += 1
                gturf.blob((xm + rnd.uniform(-4, 4), y2 - 5.0, zg2 + 1.0), (w2 * 0.45, 5.0, 2.0), p=1.8, cuts=2)
        # turf lapping over the lowest ledge
        if rnd.random() < 0.7:
            tz = zs[0] + 3.0
            (gturf if ci % 2 else gturf2).blob((xm + rnd.uniform(-3, 3), yy - 3.0, min(tz, zg + 9.0)), ((x1 - x0) * rnd.uniform(0.35, 0.6), 6.0, 2.6),
                                               p=1.8, cuts=2)
    # the dark joints: a backing face behind the blocks, from the hill up to the walls' foot

    def top(x):
        for (x0, x1, zt) in tops.values():
            if x0 - 1.2 <= x <= x1 + 1.2:
                return zt
        return cz - 14.0 if 433.0 <= x <= 452.0 else foot(x) - 3.0

    def strips(g, lo, hi, dy, depth=0.4, step=2.0, xa=298.0, xb=594.0):
        """Quads every `step` lu along the walls' front line between the curves lo(x) and hi(x) (skipped where hi <=
        lo), each turned to the line, `dy` in front of it."""
        x = xa
        while x < xb - 1e-6:
            x2 = min(xb, x + step)
            a0, a1, b0, b1 = lo(x), lo(x2), hi(x), hi(x2)
            if b0 > a0 + 0.05 or b1 > a1 + 0.05:
                xm = (x + x2) / 2
                yy = yf(xm) + dy
                c = math.cos(math.radians(ang(xm)))
                q = [(xm + (x - xm) / c, a0), (xm + (x2 - xm) / c, a1), (xm + (x2 - xm) / c, max(b1, a1)), (xm + (x - xm) / c, max(b0, a0))]
                g.slab(q, yy, depth, rot=(0, 0, ang(xm)), origin=(xm, yy, 0.0))
            x = x2

    strips(gjo, lambda x: ground(x, yf(x) - 6.0) - 4.0, lambda x: top(x) - 0.5, 9.0, depth=1.0, step=3.0)
    # the walls' battered foot on the rock's top: its stone goes down to each block
    strips(pt.g(0x9A9284, outline=0.0), lambda x: top(x) - 1.5, lambda x: foot(x) + 0.5, -0.4, depth=1.0)
    # one block fallen from the crag, lying on the slope below it, half sunk
    fx_, fy0 = 516.0, yf(516.0) - 26.0
    fz_ = ground(fx_, fy0)
    g = tones[1]
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    box(g, (fx_, fy0, fz_ + 1.0), (8.0, 6.0, 4.6), p=14.0, cuts=2, rot=(6, 9, ang(fx_) - 20))
    _jitter(g, n0, (fx_, fy0, fz_), 0.05, 9900, 0.06)
    gturf2.blob((fx_ + 2.0, fy0 - 4.0, fz_ - 1.0), (13.0, 5.0, 2.4), p=1.8, cuts=2)
    # the ramp cut up the rock to the gate, its floor the road's, its cheeks dark
    gy = yf(442.5) - 4.0
    zb = cz - 66.0
    pt.g(CH["road"], outline=0.3).slab([(432, zb), (453, zb), (449.0, cz - 3.0), (436.0, cz - 3.0)], gy, 2.0,
                                        rot=(0, 0, CH_CASTLE_YAW), origin=(442.5, gy, 0.0))
    # scree fans spilling from the joints down the slope
    gsc, gsc2 = pt.g(0x8A867C, outline=0.2), pt.g(0x77736B, outline=0.2)
    for jx in joints[1::3]:
        fx = jx - 4.0
        za = _ch_hill_z(fx, yf(fx) - 6.0)
        if za is None:
            continue
        for j in range(30):
            t = rnd.random() ** 0.6
            zz = za - 2.0 - t * 14.0
            xx = fx + rnd.uniform(-1, 1) * (2.0 + t * 8.0)
            fy_ = _front_y(xx, zz, hx, hy, hz0, hrx, hry, hh)
            if fy_ is not None:
                (gsc if j % 3 else gsc2).blob((xx, fy_ - 0.4, zz), (rnd.uniform(1.8, 3.4), 0.9, rnd.uniform(1.0, 1.6)), p=2.4, cuts=1)


def ch_far(st, P):
    pt = Parts()
    rnd = random.Random(31)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    fields = (CH["meadow"], CH["field_gold"], CH["meadow_dk"], CH["field_tan"], CH["meadow_lt"], CH["field_brown"])
    # 1. the rear downs: patchwork fields (each hill its own crop), hedgerows and copses on the crests
    rear, hills = [], []
    for i in range(10):
        x = -300 + i * 190 + rnd.uniform(-30, 30)
        h = rnd.uniform(100, 130) if not (760 <= x <= 1020) else rnd.uniform(64, 80)
        rear.append((x, 600, -20, rnd.uniform(140, 190), 90, h))
        g = pt.g(hz(fields[i % 6], 0.3), outline=0.0)
        kit.hill(g, x, 600, -20, rear[-1][3], 90, h, seed=10 + i, jag=0.03, p=2.4)
        if i % 3 == 1:                                   # (item 56 review round 1 nit: a shoulder, not a dome)
            kit.hill(g, x + rear[-1][3] * 0.6, 604, -20, rear[-1][3] * 0.55, 86, h * 0.74, seed=30 + i, jag=0.03, p=2.0)
        hills.append(g)
    mids = []
    for i in range(11):
        x = -280 + i * 170 + rnd.uniform(-25, 25)
        h = rnd.uniform(70, 92) if not (780 <= x <= 1000) else rnd.uniform(46, 56)
        mids.append((x, 500, -20, rnd.uniform(120, 160), 80, h))
        g = pt.g(hz(fields[(i + 3) % 6], 0.18), outline=0.0)
        kit.hill(g, x, 500, -20, mids[-1][3], 80, h, seed=40 + i, jag=0.03, p=2.4)
        if i % 3 == 2:                                   # a saddle to a lower knoll
            kit.hill(g, x - mids[-1][3] * 0.7, 503, -20, mids[-1][3] * 0.5, 76, h * 0.8, seed=60 + i, jag=0.03, p=2.0)
        hills.append(g)
    hx, hy, hz0, hrx, hry, hh = CH_HILL
    side = [(-160, 392, -12, 170, 80, 74), (70, 380, -12, 130, 70, 60), (800, 380, -12, 120, 70, 50), (1080, 410, -12, 170, 80, 84),
            (1330, 390, -12, 170, 80, 76)]
    crops = (CH["meadow"], CH["field_gold"], CH["meadow_dk"], CH["field_tan"], CH["meadow_lt"], CH["field_brown"])
    bands = []
    for k, (x, y, z, rx, ry, h) in enumerate(side):
        g = pt.g(crops[(k * 2 + 1) % 6], outline=0.0)
        kit.hill(g, x, y, z, rx, ry, h, seed=70 + k, jag=0.03, p=2.4)
        hills.append(g)
    gch = pt.g(CH["meadow"], outline=0.0)
    kit.hill(gch, hx, hy, hz0, hrx, hry, hh, seed=91, jag=0.03, p=2.4)
    hills.append(gch)
    G = kit.Ground(*hills)
    gh, gh2 = pt.g(hz(CH["hedge"], 0.2), outline=0.0), pt.g(hz(CH["hedge_dk"], 0.2), outline=0.0)
    gtf = pt.g(hz(CH["trunk"], 0.2), outline=0.0)
    gtr, gtr2 = pt.g(hz(CH["oak"], 0.22), outline=0.0), pt.g(hz(CH["oak_dk"], 0.22), outline=0.0)
    oaks = []
    for k, (x, y, z, rx, ry, h) in enumerate(mids):
        # a hedgerow along each crest, a copse on some (trees of a few species, each its own size, in a clump)
        if k % 2 == 0:                                   # (not every crest carries a hedge: rows of tiny trees on every crest)
            pts = [(x + u * rx, y - 6, _hill_top(x + u * rx, x, z, rx, h) + 0.5) for u in (-0.85, -0.45, 0.0, 0.45, 0.85)]
            _hedgerow(gh if k % 4 else gh2, gh2, pts, 3.4, rnd, gap=0.35)
        if k % 3 != 2:
            cx_ = x + rnd.uniform(-0.3, 0.3) * rx
            for j, (tx, ty) in enumerate(kit.scatter(cx_ - 26, cx_ + 26, y - 22, y - 14, 4 + (k % 3) * 2, seed=900 + k, clusters=1, gap=6)):
                tz = G.z(tx, ty)
                if tz is not None:
                    kit.tree(gtf, gtr if j % 2 else gtr2, gtr2, tx, ty, tz, rnd.uniform(14, 24), preset=("oak", "linden", "broadleaf")[(j + k) % 3],
                             seed=900 + k * 10 + j)
    # 2. the castle hill, the village hill and the side hills in front, each a patchwork of fields (crops lying on the
    # hill in slanted bands, `kit.field_patch`) with hedgerows along the field edges
    for k, (x, y, z, rx, ry, h) in enumerate(side):
        hill = (x, y, z, rx, ry, h, 70 + k, 0.03, 2.4)
        b = [x - rx * 1.1, x - rx * 0.36 + rnd.uniform(-8, 8), x + rx * 0.28 + rnd.uniform(-8, 8), x + rx * 1.1]
        lean = [0.0, rnd.uniform(0.4, 0.8), -rnd.uniform(0.4, 0.8), 0.0]
        zc = z + h * rnd.uniform(0.5, 0.62)
        for j in range(3):
            if j == 1:
                kit.field_patch(pt.g(crops[(k + 2) % 6], outline=0.0), hill, b[1], b[2], None, zc, lean[1], lean[2])
                kit.field_patch(pt.g(crops[(k + 4) % 6], outline=0.0), hill, b[1], b[2], zc, None, lean[1], lean[2])
            elif (j + k) % 2 == 0:
                kit.field_patch(pt.g(crops[(k + 3 + j) % 6], outline=0.0), hill, b[j], b[j + 1], None, None, lean[j], lean[j + 1])
        g = gh if k % 2 else gh2
        for j in (1, 2):
            line = []
            for zt in (0.06, 0.3, 0.55, 0.8, 0.96):
                zz = z + h * zt
                xx = b[j] + lean[j] * (zz - z)
                fy = _front_y(xx, zz, x, y, z, rx, ry, h)
                if fy is not None:
                    line.append((xx, fy - 1.6, zz))
            if len(line) >= 2:
                _hedgerow(g, gh2, line, 2.8, rnd, gap=0.18, oaks=oaks)
        if k in (0, 3):
            crest = [(x + u * rx, y - 8, _hill_top(x + u * rx, x, z, rx, h) + 0.5) for u in (-0.8, -0.3, 0.2, 0.75)]
            _hedgerow(g, gh2, crest, 3.4, rnd, gap=0.3, oaks=oaks)
    # hedgerow oaks standing in the hedges here and there (not every hedge has one)
    for k, (x, y, z) in enumerate(oaks):
        zg = G.z(x, y + 2.0)
        if k % 3 == 1 and not 300 < x < 640 and zg is not None:
            kit.tree(gtf, gtr, gtr2, x, y + 2.0, zg - 0.4, rnd.uniform(16, 22), preset="oak", seed=1300 + k)
    castle_hill = (hx, hy, hz0, hrx, hry, hh, 91, 0.03, 2.4)
    # the castle hill's lower flanks: a hay meadow left, pasture right, hedged
    kit.field_patch(pt.g(CH["field_tan"], outline=0.0), castle_hill, hx - hrx * 1.1, hx - 70, None, hz0 + 46, 0.0, 0.9)
    kit.field_patch(pt.g(CH["meadow_dk"], outline=0.0), castle_hill, hx + 90, hx + hrx * 1.1, None, hz0 + 50, -0.9, 0.0)
    for (xa, lean_) in ((hx - 70, 0.9), (hx + 90, -0.9)):
        line = []
        for zz in (2, 14, 28, 42):
            xx = xa + lean_ * (zz - hz0)
            fy = _front_y(xx, zz, hx, hy, hz0, hrx, hry, hh)
            if fy is not None:
                line.append((xx, fy - 1.6, zz))
        _hedgerow(gh2, gh, line, 3.0, rnd)
    # 3. the rock spur under the castle (item 56 review round 1 #3: one outcrop with tilted beds, joints and scree)
    cx, cy, cz = CH_CASTLE
    yaw = CH_CASTLE_YAW
    s = CH_CASTLE_S
    _ch_spur(pt, random.Random(95))
    # the outer wall on the hill below the castle, following the slope, with its gate tower over the road
    go_w = pt.g(CH["stone_dk"], outline=0.3)
    ow = []
    for x in range(326, 615, 14):
        zz = 66 - 0.0007 * (x - 470) ** 2
        fy = _front_y(x, zz, hx, hy, hz0, hrx, hry, hh)
        if fy is not None:
            ow.append((x, fy + 2.0, zz - 1))
    _wall_path(go_w, ow, 12.0, t=4.0)
    for (ax, ay, az), (bx, by, bz) in zip(ow, ow[1:]):
        _crenels(go_w, ax, ay - 0.6, az + 12, bx, by - 0.6, bz + 12, w=4.0, gap=2.6, h=3.4, d=2.2)
    for (tx, ty, tz) in (ow[0], ow[-1]):
        kit.round_tower(go_w, pt.g(CH["slate_dk"], outline=0.3), pt.g(CH["dark"], outline=0.0, highlight=False), tx, ty, tz - 3, tz + 16, 6.0,
                        roof_h=CH_CONE, slits=1)
    # the road up to the castle gate: a trodden track lying on the hill's face, winding up through the outer wall
    gro = pt.g(CH["road"], outline=0.0, highlight=False)
    gate = kit._at(cx, cy, -6 * s, -48 * s, yaw)
    road = [(214, 6), (260, 26), (318, 44), (372, 56), (356, 70), (396, 82), (gate[0] - 12, 94), (gate[0], cz - 1)]
    rp = []
    for (ax, az), (bx, bz) in zip(road, road[1:]):
        n = max(2, int(math.hypot(bx - ax, bz - az) / 4.0))
        for k in range(n):
            t = k / n
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            fy = _front_y(x, z, hx, hy, hz0, hrx, hry, hh)
            if fy is not None:
                rp.append((x, fy - 0.8, z))
    for (ax, ay, az), (bx, by, bz) in zip(rp, rp[1:]):
        gro.capsule((ax, ay, az + 0.3), (bx, by, bz + 0.3), 2.2, 2.2)
    # 4. the castle (the hero; built at CH_CASTLE_S about its base)
    wins = kit.scaled(pt, s, (cx, cy, cz), lambda tp: _ch_castle(tp, cx, cy, cz, yaw))
    wins = [kit.scale_pt(w, s, (cx, cy, cz)) for w in wins]
    for w in wins[:2]:
        st.light(w, 3)
    lo = kit.scale_pt((cx - 140, cy - 60, cz - 40), s, (cx, cy, cz))
    hi = kit.scale_pt((cx + 100, cy + 40, cz + 124), s, (cx, cy, cz))
    st.mark("castle", "landmark", lo, hi)
    # the kitchen's smoke from the bailey, leaning downwind
    st.amb("emit", "bd.puff", kit.scale_pt((*kit._at(cx, cy, -10, 14, yaw), cz + 42), s, (cx, cy, cz)), rate=0.3, speed=6, scale=0.7, tint=0xE6E2DA,
           alpha=0.28, life=3400, drift=6)
    # trees round the hill's foot and along the road: oaks and limes in clumps, none in front of the castle
    for k, (x, y) in enumerate(kit.scatter(236, 700, 318, 340, 12, seed=301, clusters=4, gap=9)):
        if 372 < x < 578:
            continue
        z = max(4.0, _hill_top(x, hx, hz0, hrx, hh) * rnd.uniform(0.15, 0.4))
        fy = _front_y(x, z, hx, hy, hz0, hrx, hry, hh)
        zg = G.z(x, fy) if fy is not None else None
        if zg is not None:
            kit.tree(gtf, gtr if k % 2 else gtr2, gtr2, x, fy, zg, rnd.uniform(18, 26), preset=("oak", "linden")[k % 2], seed=300 + k)
    # 5. the village on its hill: the church with its tower and broach spire, cottages along one lane (one yaw), smoke
    vx = 1080
    vz = _hill_top(vx, 1080, -12, 170, 84)
    vyaw = -8.0
    box(pt.g(CH["stone_lt"], outline=0.3), (vx - 16, 418, vz + 9), (20, 8, 11), p=7, cuts=2, rot=(0, 0, vyaw))
    kit.roof3(pt, CH["slate"], vx - 16, 418, vz + 19.6, 40, 16, 12, kind="gable", yaw=vyaw, oh=1.0, courses=1, outline=0.3)
    # (item 56 review round 1 nit: the tower read as a round tube under a needle, a minaret) a square tower with crisp
    # corners, a string course, a louvred belfry opening off its axis, and a broach spire: an octagon rising from low
    # broaches over the tower's corners
    gtw = pt.g(CH["stone_lt"], outline=0.3)
    box(gtw, (vx + 12, 414, vz + 34), (8, 8, 36), p=24, cuts=1, rot=(0, 0, vyaw))
    box(pt.g(CH["stone_dk"], outline=0.3), (vx + 12, 414, vz + 46), (8.5, 8.5, 0.9), p=24, cuts=1, rot=(0, 0, vyaw))
    gsp = pt.g(CH["slate_dk"], outline=0.3)
    kit.spire_cap(gsp, vx + 12, 414, vz + 70, 16, 9, yaw=vyaw)
    cyl(gsp, (vx + 12, 414, vz + 72), (vx + 12, 414, vz + 118), 6.2, 0.3, bevel=0.2, segs=8)
    gdk_ = pt.g(CH["dark"], outline=0.0, highlight=False)
    box(gdk_, (vx + 13.6, 405.6, vz + 59), (2.2, 0.4, 4.6), p=10, cuts=1, rot=(0, 0, vyaw))
    for k in range(3):
        box(pt.g(CH["wood_dk"], outline=0.0, highlight=False), (vx + 13.6, 405.2, vz + 57 + k * 2.4), (2.0, 0.3, 0.35), p=6, cuts=1, rot=(0, 0, vyaw))
    box(gdk_, (vx + 10.4, 405.6, vz + 30), (0.7, 0.4, 2.8), p=8, cuts=1, rot=(0, 0, vyaw))
    houses = ((930, 392, 14, 10, 8, 7, 9, CH["slate"]), (968, 398, 16, 12, 9, 8, 10, CH["thatch"]), (1006, 394, 18, 12, 9, 8, 11, CH["slate"]),
              (1118, 390, 14, 10, 8, 7, 9, CH["thatch"]), (1152, 396, 18, 12, 9, 9, 11, CH["thatch"]), (1190, 402, 16, 11, 8, 8, 10, CH["slate"]))
    for k, (x, y, w, d, h1, h2, rh, roof) in enumerate(houses):
        z = G.at(x, y, _hill_top(x, 1080, -12, 170, 84) - 3) - 1.0
        win, chim = kit.timber_house(pt, x, y, z, w, d, h1, h2, rh, plaster=CH["plaster"], timber=CH["timber"], roof=roof, base=CH["stone_dk"],
                                     dark=CH["dark"], yaw=vyaw, jetty=1.0, thatch=roof == CH["thatch"], chimney=CH["brick"] if k in (1, 2, 4) else None,
                                     seed=60 + k, outline=0.3, courses=None if roof == CH["thatch"] else 1)
        if k == 4:
            st.light(win, 3)
        if chim and k == 4:                              # (one chimney smokes: the layers' json budget)
            st.amb("emit", "bd.puff", chim, rate=0.3, speed=7, scale=0.6, tint=0xE6E2DA, alpha=0.3, life=3000, drift=5)
    for k, (x, y) in enumerate(kit.scatter(900, 1260, 382, 396, 9, seed=501, clusters=3, gap=10)):
        zg = G.z(x, y)
        if zg is not None and not 1050 < x < 1110:
            kit.tree(gtf, gtr if k % 2 else gtr2, gtr2, x, y, zg, rnd.uniform(14, 20), preset=("broadleaf", "oak", "linden")[k % 3], seed=500 + k)
    # 6. sheep in flocks on the side hills, Lombardy poplars along the far brook
    gwo, gdk = pt.g(CH["wool"], outline=0.3), pt.g(CH["dark"], outline=0.0)
    for k, hill_ in enumerate((side[0], side[1], side[4])):
        fx_ = hill_[0] + rnd.uniform(-0.3, 0.3) * hill_[3]
        for j in range(rnd.randint(3, 6)):
            x = fx_ + rnd.gauss(0, 14)
            z = hill_[2] + hill_[5] * rnd.uniform(0.3, 0.6)
            fy = _front_y(x, z, *hill_)
            if fy is None:
                continue
            fl = 1 if rnd.random() < 0.5 else -1
            gwo.blob((x, fy - 3, z + 3), (4.4, 3.0, 3.0), p=2.2)
            gdk.sphere((x + 4.6 * fl, fy - 3.4, z + 3.6 + rnd.uniform(-1, 1)), 1.5)
    gp, gpt = pt.g(CH["poplar"], outline=0.3), pt.g(CH["trunk"], outline=0.0)
    with kit.planted():
        for k, x in enumerate((688, 709, 734, 1262, 1281)):
            zg = G.z(x, 352)
            if zg is not None:
                kit.cypress(gp, gpt, x, 352, (44, 52, 40, 48, 38)[k], 5.6, seed=760 + k, z=zg - 0.5)
    pt.flush(st)


def ch_far_paint(arr, f, depth, normals):
    """(job 6, item 56) Light on the downs, laid on the ground plan: the castle's hill and its rock in the sun, the rear
    downs behind it in the shower cloud's shadow (the castle's pale walls read against them), another shadow over the
    left side hills, the village hill half lit; the forms lit from the sun at the upper left."""
    arr = skypaint.sun_shade(arr, normals, kl=0.14, ks=0.26)
    # (item 56 review round 1 #5: the castle's walls, the downs and the horizon were all the top value step) the shower
    # cloud's shadow lies on the downs behind and beside the castle's hill, two steps down; the castle and its hill's
    # face stand in a sunlit patch, the rock (built dark) under the pale walls
    keep = arr.copy()
    arr = skypaint.ground_light(arr, f, shadows=[(470, 560, 640, 260)], top=120, bottom=1300, shade=0x2A3A34, ks=0.62, seed=28, depth=depth)
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    sunlit = (np.abs(X - CH_CASTLE[0]) < 170) & (Y < 470) & (Z > CH_CASTLE[2] - 42) & (depth[..., 3] > 0.5)
    arr = np.where(sunlit[..., None], keep, arr)
    # (item 56 review round 3 nit: the crag's blocks all one light grey) the rock a step down under the pale walls, and
    # the blocks' faces turned from the sun (to the right) a further step
    k = 255.0 if arr.max() > 1.5 else 1.0
    lum = arr[..., :3].mean(-1) / k
    crag = ((np.abs(X - CH_CASTLE[0]) < 175) & (Y > 280) & (Y < 430) & (Z > CH_CASTLE[2] - 90) & (Z < CH_CASTLE[2] - 1.0)
            & (depth[..., 3] > 0.5) & (lum < 0.62) & (np.abs(arr[..., 0] - arr[..., 2]) / k < 0.08))
    away = np.clip((normals[..., 0] - 0.1) / 0.4, 0.0, 1.0)
    dim = np.where(crag, 0.86 - 0.14 * away, 1.0)[..., None]
    arr = arr.copy()
    arr[..., :3] = arr[..., :3] * dim
    return skypaint.ground_light(arr, f, shadows=[(110, 398, 280, 70), (800, 396, 250, 70), (1330, 470, 240, 140)],
                                 lights=[(470, 360, 230, 80), (1080, 405, 190, 70)], top=120, bottom=1300, shade=0x30423A, sun=0xFFF2D8,
                                 ks=0.42, kl=0.16, seed=29, depth=depth)


ch_far_paint.wants_depth = True
ch_far_paint.wants_normals = True


def ch_mid_paint(arr, f, normals):
    """(job 6, item 56) The near bank: the near oak's end and the orchard's under cloud shadow, the pond, the mill and
    the farm in the sun between them (the hero's middle distance stays lit, the near plane frames it)."""
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.24)
    return skypaint.ground_light(arr, f, shadows=[(1290, 0, 260, 0)], columns=True, ks=0.18, seed=13)


ch_mid_paint.wants_normals = True


def _ch_bank_z(x, y):
    """The near bank: a meadow rising from the lane to a gentle uneven top, dipping where the mill pond lies, falling away
    behind (y > 130) so its back edge reads against the downs."""
    px, py, pz, prx, pry = CH_POND
    if y < 0.0:
        return 28.0 + y * 0.3
    top = 47.0 + 1.6 * math.sin(x / 110.0 + 0.4) + 0.8 * math.sin(x / 47.0 + 2.0)
    u = abs(x - px) / (prx + 60)
    if u < 1.0:
        top = 46.0 + (top - 46.0) * (u ** 2.4)
    t = min(1.0, y / 30.0)
    z = 28.0 + (top - 28.0) * (t * t * (3 - 2 * t))
    if y > 140.0:
        z = top - (y - 140.0) * 0.8
    return z


def ch_mid(st, P):
    pt = Parts()
    rnd = random.Random(37)
    px, py, pz, prx, pry = CH_POND
    # the bank: one continuous meadow (the audit's nit: rounded lumps side by side), lower where the pond lies
    gb = pt.g(CH["near"], outline=0.0)
    kit.terrain(gb, -300, 1700, -40, 160, _ch_bank_z, step_x=10.0, step_y=6.0)
    G = kit.Ground(gb)
    gtu, gtu2 = pt.g(CH["near_lt"], outline=0.0), pt.g(CH["near_dk"], outline=0.0)
    for k in range(70):                                  # tufts and darker grass in drifts
        x = rnd.uniform(-290, 1690)
        if abs(x - px) < prx - 6:
            continue
        y = rnd.uniform(10, 60)
        z = _ch_bank_z(x, y)
        (gtu if k % 3 else gtu2).blob((x, y, z + 0.4), (rnd.uniform(3, 7), 1.6, rnd.uniform(0.8, 1.8)), p=2.2, cuts=1)
    gfl, gfo = pt.g(CH["flower"], outline=0.0, highlight=False), pt.g(CH["gold"], outline=0.0, highlight=False)
    for (x, y) in kit.scatter(-250, 1450, 14, 50, 46, seed=41, clusters=9, gap=4):
        if abs(x - px) < prx + 4:
            continue
        (gfl if int(x) % 3 else gfo).sphere((x, y, _ch_bank_z(x, y) + 0.8), rnd.uniform(0.9, 1.3), cuts=2)
    # 1. the mill pond: grey-teal water lying in the dip, reeds round its far shore, lily pads, a jetty and its lantern
    # (item 56 review round 1 #4: the pond had the meadow's value) the water takes the sky's value, a dark bank lip runs
    # along its near edge, the far shore and the pollards lie reflected in it
    gwa = pt.g(CH["water"], finish="gloss", outline=0.4)
    gwa.blob((px, py, pz), (prx, pry, 1.4), p=2.6, cuts=3)
    glip = pt.g(0x4C5A3A, outline=0.0, highlight=False)
    lip = [(px + math.cos(a) * prx * 0.995, py + math.sin(a) * pry * 0.995 - 0.6, pz + 1.0) for a in
           [math.pi + math.pi * k / 40 for k in range(41)]]
    for a_, b_ in zip(lip, lip[1:]):
        glip.capsule(a_, b_, 1.5, 1.5, segs=8, rings=2)
    grf = pt.g(0xA2B4B6, outline=0.0, highlight=False)
    for k in range(30):
        a = math.pi * (k + 0.5) / 30
        grf.blob((px + math.cos(a) * prx * 0.9, py + math.sin(a) * pry * 0.72, pz + 1.42), (prx * 0.07, pry * 0.2, 0.2), p=2.0, cuts=2)
    grf2 = pt.g(0x8E9E8A, outline=0.0, highlight=False)
    for (rx_, h_) in ((352, 50), (380, 44)):
        grf2.blob((rx_ + 6, py + pry * 0.5, pz + 1.46), (h_ * 0.3, pry * 0.32, 0.2), p=2.2, cuts=2)
    gwh = pt.g(CH["water_hi"], outline=0.0, highlight=False)
    for k in range(7):
        x = px + rnd.uniform(-0.75, 0.75) * prx
        gwh.blob((x, py - pry * rnd.uniform(0.1, 0.6), pz + 1.5), (rnd.uniform(10, 24), 1.4, 0.3), p=2.4, cuts=2)
    gre, gre2 = pt.g(CH["reed"], outline=0.3), pt.g(CH["reed_dk"], outline=0.3)
    for k in range(24):
        a = rnd.uniform(0, 2 * math.pi)
        if 0.3 < a < 2.8 and rnd.random() < 0.6:
            continue
        x, y = px + math.cos(a) * prx * 0.98, py + math.sin(a) * pry * 0.98
        if x > px + prx * 0.8:
            continue
        for j in range(4):
            gx = x + rnd.uniform(-3, 3)
            (gre if j % 2 else gre2).capsule((gx, y, pz), (gx + rnd.uniform(-1.6, 1.6), y, pz + rnd.uniform(9, 15)), 0.55, 0.3)
    gli = pt.g(CH["lily"], outline=0.2)
    for (x, y) in kit.scatter(px - prx * 0.6, px + prx * 0.1, py - pry * 0.5, py + pry * 0.5, 9, seed=43, clusters=3, gap=5):
        gli.blob((x, y, pz + 1.6), (3.0, 2.0, 0.4), p=2.0, cuts=2)
    gwd, gwd2 = pt.g(CH["wood"], outline=0.4), pt.g(CH["wood_dk"], outline=0.4)
    for k in range(4):
        gwd2.capsule((424 + k * 10, 60, pz - 6), (424 + k * 10, 60, pz + 3), 0.9)
        gwd2.capsule((424 + k * 10, 70, pz - 6), (424 + k * 10, 70, pz + 3), 0.9)
    box(gwd, (439, 65, pz + 3.4), (18, 6, 0.9), p=5, cuts=1)
    gwd2.capsule((422, 60, pz + 3), (422, 60, pz + 16), 0.8)
    # 2. the watermill: a stone ground floor, a timber-framed upper floor, a slate roof in three values; its wheel (a
    # sprite, CH_WHEEL) hangs on its axle against the front wall in the race
    mx, my, mz, myaw = CH_MILL
    gst, gst2 = pt.g(CH["stone"], outline=0.5), pt.g(CH["stone_dk"], outline=0.5)
    box(gst, (mx, my, mz + 12), (36, 18, 13), p=7, cuts=2, rot=(0, 0, myaw))
    # (its timber upper floor stands on the stone ground floor: built with the unrecorded builder, then recorded once
    # with its foot on the bank and its floor on the stone, so the footing check sees the whole mill)
    win, chim = kit.timber_house.__wrapped__(pt, mx, my, mz + 24, 70, 34, 1.0, 22, 26, plaster=CH["plaster"], timber=CH["timber"],
                                             roof=CH["slate"], base=CH["stone_dk"], dark=CH["dark"], yaw=myaw, jetty=1.4, chimney=CH["brick"], seed=7,
                                             courses=3)
    kit.note_base("house", mx, my, mz, 70, top=mz + 24)
    kit.note_building(mx, my, mz, 72, 36, myaw)
    st.light(win, 5)
    st.amb("emit", "bd.puff", chim, rate=0.4, speed=8, scale=0.8, tint=0xE4E0DA, alpha=0.34, life=3000, drift=6)
    dx_, dy_ = kit._at(mx, my, 24, -18.6, myaw)
    box(pt.g(CH["dark"], outline=0.0, highlight=False), (dx_, dy_, mz + 7.5), (4.4, 0.5, 7.5), p=6, cuts=1, rot=(0, 0, myaw))   # the door
    wx, wy, wz, wr = CH_WHEEL
    # the axle's bearing block in the wall behind the hub
    box(gst2, (wx, wy + 5.0, wz + wr), (3.6, 1.6, 3.6), p=6, cuts=1, rot=(0, 0, myaw))
    # the race: the head race from the pond's outlet to the wheel between low coped stone walls, the sluice gate at the
    # pond, the wheel pit, the tail race running on past the mill's corner and back behind it to the brook
    gwr = pt.g(CH["water"], finish="gloss", outline=0.3)
    gfm = pt.g(0xEEF2F2, outline=0.3)
    x0r = px + prx - 8
    # (item 56 review round 2 nit: a race with rounded ends) a straight stone channel with square ends: the water a
    # step down between two coped walls of dressed stone from the pond's outlet past the wheel pit
    ex0, _ey0 = kit._at(mx, my, 38, -14, myaw)
    box(gwr, ((x0r + wx + wr) / 2, wy - 1, pz - 0.4), ((wx + wr - x0r) / 2, 6.0, 0.8), p=24, cuts=1)
    gcp = pt.g(mixc(CH["stone_dk"], CH["dark"], 0.3), outline=0.4)
    # (item 56 review round 3 nit: the pit's water one pale flat slab) darker in the wheel's shadow, a white break
    # where the paddles strike
    box(pt.g(mixc(CH["water"], CH["dark"], 0.5), outline=0.0, highlight=False), (wx, wy - 1, pz + 0.45), (wr * 0.95, 5.6, 0.06), p=10, cuts=1)
    for k in range(5):
        gfm.blob((wx - wr * 0.3 + wr * 0.2 * k, wy - 3.5 - (k % 2), pz + 0.9), (2.2 + 0.5 * (k % 2), 1.4, 0.9), p=2.0, cuts=2)
    for yy in (wy - 7.4, wy + 5.2):
        box(gst2, ((x0r + ex0) / 2, yy, pz + 0.4), ((ex0 - x0r) / 2, 1.4, 1.4), p=24, cuts=1)
        box(gcp, ((x0r + ex0) / 2, yy - 0.2, pz + 2.0), ((ex0 - x0r) / 2 + 0.4, 1.8, 0.4), p=24, cuts=1)    # the coping
    for xe in (x0r, ex0):                                                                                # the square ends
        box(gst2, (xe, wy - 1.1, pz + 0.4), (1.4, 6.4, 1.4), p=24, cuts=1)
    gsl = pt.g(CH["wood_dk"], outline=0.4)
    sx = x0r + 14
    for yy in (wy - 7.4, wy + 5.2):
        gsl.capsule((sx, yy, pz), (sx, yy, pz + 12), 1.1)
    gsl.capsule((sx, wy - 7.4, pz + 11), (sx, wy + 5.2, pz + 11), 0.9)
    box(pt.g(CH["wood"], outline=0.4), (sx, wy - 1, pz + 4.6), (1.0, 6.0, 3.6), p=5, cuts=1)     # the gate, half raised
    gsl.capsule((sx, wy - 1, pz + 8), (sx, wy - 1, pz + 14), 0.6)
    # the water churned white where the paddles meet it, the tail race leaving under a plank bridge
    for k in range(6):
        gfm.blob((wx + rnd.uniform(-wr * 0.8, wr * 0.9), wy - 5 - rnd.uniform(0, 2), pz + rnd.uniform(0.0, 1.4)), (rnd.uniform(3, 5), 1.6, rnd.uniform(1.2, 2.2)),
                 p=2.0, cuts=2)
    ex, ey = kit._at(mx, my, 38, -14, myaw)
    box(gwr, ((wx + wr + ex) / 2, wy - 1, pz - 0.6), ((ex - wx - wr) / 2 + 3, 5.0, 0.7), p=24, cuts=1)
    box(gwr, (ex + 3, (wy + my + 40) / 2, pz - 0.8), (5.0, (my + 40 - wy) / 2, 0.7), p=24, cuts=1)
    box(gwd, (ex + 3, wy + 2, pz + 0.8), (8, 3.0, 0.7), p=5, cuts=1)
    # 3. the timber-framed farm: the house with its smoking chimney, a barn in vertical boards under a roof with eaves,
    # haystacks, a fence
    fyaw = -6.0
    win, chim = kit.timber_house(pt, 1000, 100, G.at(1000, 100, 44.0) - 0.8, 50, 24, 18, 16, 24, plaster=CH["plaster"], timber=CH["timber"],
                                 roof=CH["thatch"], base=CH["stone_dk"], dark=CH["dark"], yaw=fyaw, jetty=2.0, thatch=True, chimney=CH["brick"], seed=3)
    st.light(win, 5)
    st.amb("emit", "bd.puff", chim, rate=0.6, speed=10, scale=1.0, tint=0xE4E0DA, alpha=0.38, life=2800, drift=6)
    bx_, by_ = 1090, 118
    bz_ = G.at(bx_, by_, 44.0) - 0.8
    gba, gba2 = pt.g(CH["wood"], outline=0.5), pt.g(CH["wood_dk"], outline=0.0, highlight=False)
    box(pt.g(CH["stone_dk"], outline=0.5), (bx_, by_, bz_ + 1.6), (25, 17, 2.0), p=6, cuts=1, rot=(0, 0, fyaw))
    box(gba, (bx_, by_, bz_ + 16), (24, 16, 14), p=7, cuts=2, rot=(0, 0, fyaw))
    for k in range(13):                                  # the boards' joints
        lx = -22 + k * 3.7 + rnd.uniform(-0.4, 0.4)
        qx, qy = kit._at(bx_, by_, lx, -16.4, fyaw)
        box(gba2, (qx, qy, bz_ + 16), (0.28, 0.3, 13.2), p=4, cuts=1, rot=(0, 0, fyaw))
    qx, qy = kit._at(bx_, by_, -4, -16.8, fyaw)
    box(pt.g(CH["dark"], outline=0.3, highlight=False), (qx, qy, bz_ + 11), (7.0, 0.5, 9.0), p=5, cuts=1, rot=(0, 0, fyaw))   # the open door
    kit.roof3(pt, CH["slate_dk"], bx_, by_, bz_ + 29.6, 48, 32, 20, kind="gable", yaw=fyaw, oh=2.4, courses=3, outline=0.5)
    st.mark("farm", "near", (944, 84, 44), (1166, 140, 200))         # the farm and the poplars by its gate
    ghy, ghy2 = pt.g(CH["hay"], outline=0.5), pt.g(CH["hay_dk"], outline=0.5)
    for k, (x, y, r) in enumerate(((1130, 80, 11), (1152, 94, 8.5), (1046, 74, 9))):
        z = G.at(x, y, 44.0) - 0.6
        (ghy if k % 2 == 0 else ghy2).lathe([(0.01, 0), (r, 0), (r * 1.05, r * 0.8), (r * 0.7, r * 1.5), (0.4, r * 1.9), (0.01, r * 1.95)], (x, y, z),
                                            (x, y, z + r * 1.95), segs=16)
    gfe = pt.g(CH["wood_dk"], outline=0.3)
    xs = []
    x = 968.0
    while x < 1170:
        xs.append(x)
        x += rnd.uniform(18, 26)
    for x in xs:
        z = G.at(x, 46, 44.0)
        gfe.capsule((x, 46, z - 1), (x + rnd.uniform(-0.6, 0.6), 46, z + 14), 1.1)
    for (a, b) in zip(xs, xs[1:]):
        za, zb = G.at(a, 46, 44.0), G.at(b, 46, 44.0)
        gfe.capsule((a, 46, za + 11), (b, 46, zb + 11), 0.7)
        gfe.capsule((a, 46, za + 5), (b, 46, zb + 5), 0.7)
    # 4. the near trees: the big oak framing the left, an oak and a lime on the right, Lombardy poplars by the mill, a
    # willow at the pond; each grown from its trunk (`kit.tree`). Nothing tall at x 230-470: the castle stands behind the
    # pond at the game's camera
    gl, gl2 = pt.g(CH["leaf"], outline=0.0, highlight=False), pt.g(CH["leaf_dk"], outline=0.0, highlight=False)
    glt, gsh = pt.g(CH["oak_lt"], outline=0.0, highlight=False), pt.g(0x3A5234, outline=0.0, highlight=False)
    gt = pt.g(CH["bark"], outline=0.4)
    # (item 56 review round 1 #1, #5, #6) the lit tops take the light, only the lobes' undersides the darkest value; the
    # lime stands behind the near oak, the second oak frames the right edge (both clear of the castle's bands)
    glt2 = pt.g(0x84A062, outline=0.0, highlight=False)
    _crown_tree(gt, glt2, gl, gsh, -262, 124, G.at(-262, 124, 46.0) - 0.6, 124, seed=800, kind="lime", lean=0.04)
    _crown_tree(gt, glt2, gl, gsh, -76, 58, G.at(-76, 58, 46.0) - 0.6, 164, seed=811, kind="oak", lean=0.1)
    st.mark("oak", "near", (-190, 40, 46), (40, 80, 236))
    _crown_tree(gt, glt2, gl, gsh, 1420, 100, G.at(1420, 100, 46.0) - 0.6, 132, seed=802, kind="oak", lean=-0.08)
    gpo = pt.g(CH["poplar"], outline=0.5)
    kit.cypress(gpo, gt, 958, 124, 152, 15, seed=821, z=G.at(958, 124, 46.0) - 0.6)
    kit.cypress(gpo, gt, 1150, 132, 124, 13, seed=822, z=G.at(1150, 132, 46.0) - 0.6)
    st.mark("mill", "near", (CH_MILL[0] - 46, 78, 41), (CH_MILL[0] + 40, 118, 120))
    # (item 56 review round 1 #2: the willow read as a palm) pollard willows along the pond's far shore, as the polder has
    gpw, gpw2 = pt.g(0x9CAE66, outline=0.3, highlight=False), pt.g(0x84985A, outline=0.3, highlight=False)
    for k, (x, y, h, ln) in enumerate(((352, 122, 50, 0.12), (380, 126, 44, -0.08))):
        _ch_pollard(gt, gpw, gpw2, x, y, G.at(x, y, 43.0) - 0.6, h, seed=833 + k, lean=ln)
    st.mark("willows", "near", (340, 108, 46), (394, 140, 100))
    # hedgerows: continuous bands of uneven height with gaps (the audit: chains of identical round lumps)
    # (review round 0 #6: a hedge on one contour read as a row of round lumps at 1x) each hedge wanders in depth, as a
    # field edge does, and is broken by gates and lost stretches
    ghe, ghe2 = pt.g(CH["hedge"], outline=0.3), pt.g(CH["hedge_dk"], outline=0.3)
    for (x0, x1, y, r) in ((-250, 190, 138, 9.0), (700, 960, 140, 8.0), (1080, 1460, 140, 9.0), (-250, -170, 34, 7.0), (1270, 1460, 32, 7.0)):
        pts = []
        x = x0
        while x <= x1:
            yy = y + 7.0 * math.sin(x * 0.011 + x0) + rnd.uniform(-2, 2)
            pts.append((x, yy, G.at(x, yy, 46.0) - 1.2))
            x += rnd.uniform(30, 52)
        _hedgerow(ghe if x0 % 2 else ghe2, ghe2, pts, r, rnd, gap=0.38, flat=True)
    # 5. the orchard on the right: apple trees of different ages in rows, one gap where a tree has gone, and a well
    gfr, gfr2 = pt.g(CH["oak_lt"], outline=0.0, highlight=False), pt.g(CH["oak"], outline=0.0, highlight=False)
    with kit.planted():
        for k in range(8):
            if k == 5:
                continue
            x = 1190 + (k % 4) * 36 + (k // 4) * 16 + rnd.uniform(-3, 3)
            y = 92 + (k // 4) * 22
            _crown_tree(gt, gfr, gfr2, gsh, x, y, G.at(x, y, 46.0) - 0.6, rnd.choice((28.0, 38.0, 46.0, 54.0, 60.0)), seed=1200 + k, kind="apple",
                        lean=rnd.uniform(-0.1, 0.1))
    wz_ = G.at(1354, 70, 46.0) - 0.6
    cyl(gst, (1354, 70, wz_), (1354, 70, wz_ + 9), 8, bevel=0.8, segs=16)
    for dx in (-6.4, 6.4):
        gwd2.capsule((1354 + dx, 70, wz_ + 8), (1354 + dx, 70, wz_ + 27), 0.9)
    gwd2.capsule((1347.6, 70, wz_ + 22), (1360.4, 70, wz_ + 22), 0.6)
    kit.roof3(pt, CH["slate_dk"], 1354, 70, wz_ + 26.6, 16, 10, 7, kind="gable", yaw=-6.0, oh=1.0, courses=1, outline=0.4)
    # boulders half in the grass
    gbo = pt.g(CH["rock"], outline=0.5)
    for (x, y) in kit.scatter(-240, 1440, 30, 50, 9, seed=47, clusters=5, gap=20):
        if 200 < x < 560 or 600 < x < 720 or 960 < x < 1180:
            continue
        rock(gbo, (x, y, _ch_bank_z(x, y) - 1.0), (rnd.uniform(6, 11), 6, rnd.uniform(4, 7)), seed=int(x) % 977, jag=0.2)
    pt.flush(st)


def _pennant(rig, length=18.0, width=4.6, pole=12.0):
    """A swallow-tailed pennant on a short pole: four waving outlines on hidden joints (one per frame)."""
    rig.part("all", Geo().capsule((0, 0, 0), (0, 0, pole + width + 1), 0.5), "#5E5040", outline=0.3)
    rig.part("all", Geo().sphere((0, 0, pole + width + 1.4), 0.9), "#D4A437", outline=0.2)
    for f in range(4):
        j = rig.joint(f"p{f}", "all", (0, 0, 0), hidden=True)
        top, bot = [], []
        n = 9
        for k in range(n + 1):
            u = k / n
            wv = math.sin(2 * math.pi * (u * 1.1 - f / 4)) * (0.6 + 2.2 * u)
            half = width / 2 * (1 - 0.35 * u)
            x = u * length * (1 - 0.06 * abs(math.sin(math.pi * f / 2)))
            top.append((x, pole + width / 2 + wv + half))
            bot.append((x, pole + width / 2 + wv - half))
        tail = (top[-1][0] - width * 0.9, (top[-1][1] + bot[-1][1]) / 2)
        pts = top + [tail] + list(reversed(bot))
        rig.part(j, Geo().slab(pts, 0, 0.6), "#8E2A4A", outline=0.3)


def _wheel(rig):
    """The mill wheel: a rim with twelve paddles and six spokes round a hub, turning on its joint."""
    wr = CH_WHEEL[3]
    rig.joint("w", "all", (0, 0, wr))
    g = Geo()
    kit.annulus(g, (0, 0, wr), wr - 2.0, wr, 5.0, rot=(90, 0, 0), segs=40)
    rig.part("w", g, hx(CH["wood_dk"]), outline=0.5)
    sp_ = Geo()
    for k in range(6):
        a = math.pi * k / 3
        sp_.capsule((0, -1.0, wr), (math.cos(a) * (wr - 1.5), -1.0, wr + math.sin(a) * (wr - 1.5)), 0.9)
    rig.part("w", sp_, hx(CH["wood"]), outline=0.3)
    pd = Geo()
    for k in range(12):
        a = 2 * math.pi * k / 12
        box(pd, (math.cos(a) * (wr + 0.4), 0, wr + math.sin(a) * (wr + 0.4)), (2.6, 3.2, 0.7), p=5, cuts=1, rot=(0, -math.degrees(a), 0))
    rig.part("w", pd, hx(CH["wood"]), outline=0.4)
    rig.part("w", Geo().capsule((0, -3.4, wr), (0, 3.4, wr), 2.2), hx(CH["dark"]), outline=0.3)
    # (item 56 review round 1 #4: the wheel stood on grass at game scale) the race's water in front of the wheel's foot,
    # lit (the sky's value), and the white spill where the paddles throw it downstream
    wa = Geo()
    box(wa, (0, -7.4, 4.9), (wr + 5, 4.2, 0.5), p=24, cuts=1)          # the water's surface, its side behind the wall
    rig.part("all", wa, hx(mixc(CH["water"], CH["dark"], 0.18)), outline=0.4)
    cp = Geo()                                       # (review round 2 nit) the race's front wall and coping, square cut
    box(cp, (0, -12.0, 2.3), (wr + 5, 0.9, 2.3), p=24, cuts=1)
    box(cp, (0, -12.2, 4.9), (wr + 5, 1.3, 0.35), p=24, cuts=1)
    rig.part("all", cp, hx(mixc(CH["stone_dk"], CH["dark"], 0.62)), outline=0.4)
    # (item 56 review round 3 nit: one pale flat slab) the water darker in the pit's shadow under the wheel
    pit = Geo()
    box(pit, (wr * 0.05, -7.0, 5.45), (wr * 0.95, 3.4, 0.1), p=8, cuts=1)
    rig.part("all", pit, hx(mixc(CH["water"], CH["dark"], 0.5)), outline=0.0)
    rnd = random.Random(851)
    fm = Geo()
    for k in range(9):
        x = -wr * 0.4 + (wr * 1.4 + 3) * k / 8
        sz_ = (rnd.uniform(-0.3, 0.6), rnd.uniform(2.2, 3.6), rnd.uniform(1.0, 1.8))       # (the draws kept)
        if x < wr * 0.3:
            continue                                     # (review round 3 nit: the spill only downstream of the wheel, on the water)
        fm.blob((x, -9.0, 5.4 + sz_[0] * 0.5), (sz_[1] * 0.8, 1.6, sz_[2] * 0.6), p=2.0, cuts=2)
    for k in range(4):
        fm.blob((wr * (0.62 + 0.1 * k), -4.4, 6.5 + k * 1.6), (1.6 - 0.2 * k, 1.2, 1.4), p=2.0, cuts=2)
    for k in range(4):                               # the white break where the paddles strike the water
        fm.blob((-wr * 0.25 + wr * 0.18 * k, -6.4 + 0.6 * (k % 2), 6.0 + 0.3 * (k % 3)), (2.0 + 0.4 * (k % 2), 1.2, 1.0), p=2.0, cuts=2)
    rig.part("all", fm, "#F2F6F4", outline=0.3)


def _ch_castle_pt(lx, ly, z):
    """A point of the castle's own frame (before its scale) in lane lu."""
    cx, cy, cz = CH_CASTLE
    return kit.scale_pt((*kit._at(cx, cy, lx, ly, CH_CASTLE_YAW), cz + z), CH_CASTLE_S, (cx, cy, cz))


def ch_props():
    cx, cy, cz = CH_CASTLE
    # the pennants: on the keep's roof ridge (its highest point) and on the great tower's cone
    klx, kly, kw, kd, kh = CH_KEEP
    keep = _ch_castle_pt(klx, kly, kh + 2.0 + 22.0)
    glx, gly, gr_, gh_ = CH_GREAT
    great = _ch_castle_pt(glx, gly, gh_ + 2.2 + 24.0)
    pa = _scr(keep, CH_FAR_E)
    pb = _scr(great, CH_FAR_E)
    wx, wy, wz, wr = CH_WHEEL
    wheel = _scr((wx, wy - 6, wz), CH_MID_E)
    crow = fauna.bird_v(body="#3E3A40", wing="#2E2A32", tip="#242026", span=26, size=0.9)   # world wave B: the gull-wing M
    ring = [[i * 2, round(cx - 30 + 90 * math.cos(math.pi * i / 3)), round(pa[1] - 40 + 16 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    swan_at = _scr((CH_POND[0] - 30, CH_POND[1] - 10, CH_POND[2] + 1.0), CH_MID_E)
    plist = [
        Prop("pen", "far", _pennant, [{f"p{f}": {"show": True}} for f in range(4)], (24, 22, 2), pa[1]),
        Prop("wheel", "mid", _wheel, [{"w": {"r": -15 * f}} for f in range(4)], (2 * wr + 10, 2 * wr + 6, 3), wheel[1]),
        Prop("crow", "far", crow, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
        Prop("swan", "mid", fauna.swans(), [{}], (40, 18, 3), swan_at[1]),
        Prop("cart", "mid", fauna.horse_cart(size=1.0), [dict(fauna.walk4_pose(f, swing=16, bob=0.6, head=2.0), wh={"r": -15 * f}) for f in range(4)],
             (90, 46, 3), CH_CART_Y),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"pen_{i}" for i in range(4)], "fps": 5, "at": pa},
        {"kind": "loop", "layer": "mid", "frames": [f"wheel_{i}" for i in range(4)], "fps": 4, "at": wheel},
        {"kind": "loop", "layer": "far", "frames": [f"pen_{i}" for i in (2, 3, 0, 1)], "fps": 5, "at": pb},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 13, "keys": ring,
         "group": [{"frames": ["crow_4", "crow_0", "crow_1", "crow_2", "crow_3"]}, {"frames": ["crow_0", "crow_1", "crow_2", "crow_3", "crow_4"], "dx": -26, "dy": 9, "phase": 2}]},
        {"kind": "bob", "layer": "mid", "frames": ["swan_0"], "at": swan_at, "amp": [14, 0.4], "periodS": 26, "tilt": 0.6},
        {"kind": "path", "layer": "mid", "fps": 5, "periodS": 90,
         "keys": [[0, 560, CH_CART_Y, 0], [2, 580, CH_CART_Y, 1], [62, 1300, CH_CART_Y, 1], [64, 1320, CH_CART_Y, 0], [90, 1320, CH_CART_Y, 0]],
         "group": [{"frames": [f"cart_{i}" for i in range(4)]}]},
    ]
    return plist, sprites


# -- Misty Moor (round 2) -------------------------------------------------------------------------------
MM_PAL = dict(skyTop=0x8E9AA6, skyBottom=0xD6D8D4, light=0xF2F0EA, far=0x8E8890, mid=0x76766A, near=0x5A5E50)
MM = dict(
    heather=0x7E6A80, heather_dk=0x66566A, heather_lt=0x988496, moor=0x7C7E5E, moor_dk=0x646A4E, moss=0x627E46, moss_dk=0x50683E,
    stone=0x9AA0A6, stone_dk=0x7E838A, stone_lt=0xB0B4B6, lichen=0xA4A68A, ivy=0x4E6448, gorse=0x4E6448, gorse_fl=0xC8AE52,
    thatch=0xA8946E, wood=0x5E4E40, dark=0x3E3A44, path=0x8E826C, wool=0xE6E2D8, bark=0x5E5048,
)
# (item 56, review round 0 #1: no sun disc; a grey day) (review round 1 #1: the runtime's row of round puffs gave way to a
# painted overcast, `mm_sky`)
MM_SKY = {"top": "#8E9AA6", "bottom": "#D6D8D4", "horizon": "#E0E0DA", "cloudTint": "#D6D6D2", "celestial": "none",
          "clouds": 0.0}
MM_BREAK = (380.0, -246.0)          # the brighter break low in the overcast, behind the abbey's west front (back x, screen y)
MM_FAR_E = math.radians(8.0)
MM_MID_E = math.radians(12.0)
MM_ABBEY_S = 1.2                    # (job 5) the abbey ruin's scale about MM_ABBEY_O, its rise's top
MM_ABBEY_O = (440.0, 360.0, 112.0)
# the bell's pivot in the abbey tower's belfry (far; job 5: at the belfry's x, 548, and scaled with the abbey)
MM_BELL0 = (548.0, 330.0, 226.0)
MM_BELL = tuple(o + (v - o) * MM_ABBEY_S for v, o in zip(MM_BELL0, MM_ABBEY_O))
MM_FOG_FAR = -92.0
MM_FOG_MID = -70.0


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def _pointed(xl, xr, zs, n=7, k=1.5):
    """The outline of a lancet arch from (xl, zs) up to its apex and down to (xr, zs): two arcs of radius
    k x the width (k = 1 is the equilateral arch; more is taller and sharper)."""
    w = xr - xl
    r = k * w
    a0 = math.acos(max(-1.0, min(1.0, (w / 2 - r) / r)))  # the apex angle on the left arc (centre xl + r)
    left = [(xl + r + r * math.cos(math.pi - (math.pi - a0) * i / n), zs + r * math.sin(math.pi - (math.pi - a0) * i / n)) for i in range(n + 1)]
    right = [(2 * (xl + w / 2) - x, z) for x, z in reversed(left[:-1])]
    return left + right


def arcade(g, x0, x1, y, z, spring, tops, depth=8.0, pier=None, p=6):
    """A wall of pointed arches open to the sky behind: piers, and a spandrel over each opening up to
    that bay's (ruined) top; a top of None leaves the bay collapsed (piers only)."""
    n = len(tops)
    bay = (x1 - x0) / n
    pw = pier or bay * 0.3
    for k in range(n + 1):
        px = x0 + k * bay
        th = max(t or spring for t in tops[max(0, k - 1):k + 1]) if 0 < k < n else (tops[min(k, n - 1)] or spring)
        box(g, (px, y, z + (th - z) / 2), (pw / 2, depth / 2, (th - z) / 2), p=p, cuts=2 if p < 10 else 1)
    for k, top in enumerate(tops):
        if top is None:
            continue
        xl, xr = x0 + k * bay + pw / 2, x0 + (k + 1) * bay - pw / 2
        pts = _pointed(xl, xr, spring)
        poly = pts + [(xr, top), (xl, top)]
        g.slab(poly, y, depth)


def mm_back(st, P):
    """Low rolling moor ridges, mauve and grey-green, fading into the haze."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    ridge(st, hz(MM["heather_dk"], 0.34), -300, 1500, -40, 150, 1500, 3, lumps=8, jag=0.06, peaks=False)
    ridge(st, hz(MM["moor_dk"], 0.3), -300, 1500, -40, 110, 1300, 5, lumps=10, jag=0.06, peaks=False)


def _mm_mat(g, gdk, x, y, z, rx, ry, rz, seed):
    """(item 56 review round 1 nit: the heather mats were smooth flat lozenges, read as paving or puddles) a mat of heather
    lying on the slope: one low mass whose top edge is bumpy (each vertex above the middle raised by its own noise, so
    the outline breaks without splitting into beads), on a darker skirt that shows in the hollows at its foot."""
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.3) for _ in range(3)]
    gdk.blob((x, y - ry * 0.1, z - rz * 0.25), (rx * 1.04, ry, rz * 0.55), p=2.0, cuts=2)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    g.blob((x, y, z), (rx, ry * 0.94, rz), p=2.0, cuts=3)
    g.bm.verts.ensure_lookup_table()
    for v in g.bm.verts[n0:]:
        up = v.co.z - z
        if up > 0:
            u = v.co.x
            v.co.z += up * (0.55 * math.sin(u * 0.45 + ph[0]) + 0.35 * math.sin(u * 0.9 + ph[1]) + 0.25 * math.sin(u * 1.7 + ph[2]))


def mm_sky(arr, f):
    """(item 56 review round 1 #1: the default grey gradient with a row of round fog puffs, the moor unlit) A moorland
    overcast: layered stratus at their own heights, their bases torn and darker, heavier toward the top of the frame;
    one brighter break low behind the abbey's west front and tower, so the ruin stands dark against it and the light
    shows through its tall window. The back ridges lie in the cloud's shade except under the break."""
    sky = sp.Sky(f, sun=(-0.3, 0.6, 0.5))
    bx, by = MM_BREAK
    sky.wisp(bx, by, 560, 56, (0xF6F4EC, 0xEEECE4, 0xDEDED8), seed=5, n=5)
    sky.wisp(bx + 30, by + 12, 380, 26, (0xFBF9F2, 0xF3F1EA, 0xE6E6E0), seed=6, n=3)
    thin = (bx, by, 260)
    # (item 56 review round 2 #1: the layers were smooth lenses stacked in parallel, each ending in the same tapered tip, a
    # stack of cigars) the overcast painted as torn bands: under a dark deck with a ragged base, each stratus layer is a
    # band whose cover along its length follows a noise, so it breaks into pieces of their own lengths that thin to
    # frayed ends where the noise falls away; its thickness and height wander along it; its top wispy and lit, its base
    # flatter and darker; the low layers sag and thin over the break; heights and spacing uneven
    import numpy as np
    hpx, wpx = sky.buf.shape[:2]
    yy, xx = np.mgrid[0:hpx, 0:wpx].astype(np.float32)
    X, Y = xx / sky.ppl + f["x0"], yy / sky.ppl + f["yTop"]
    x1d = X[0]
    rs = random.Random(5611)

    def noise1(seed, scales=((230.0, 1.0), (101.0, 0.6), (43.0, 0.36), (17.0, 0.2))):
        r = random.Random(seed)
        n = sum(w * np.sin(x1d / L + r.uniform(0, 6.28)) for L, w in scales)
        return n / sum(w for _, w in scales)

    def smooth(a, b, v):
        u = np.clip((v - a) / (b - a), 0.0, 1.0)
        return u * u * (3 - 2 * u)

    near_break = np.exp(-((x1d - bx) / 240.0) ** 2)
    # the deck: one mass across the top, darker upward, its base ragged
    edge = (-480.0 + 20.0 * noise1(700, ((260.0, 1.0), (97.0, 0.7), (37.0, 0.45)))
            + 10.0 * np.maximum(0.0, noise1(701, ((70.0, 1.0), (23.0, 0.5)))))
    soft = 26.0 + 14.0 * (0.5 + 0.5 * noise1(702))
    a = smooth(0.0, 1.0, (edge[None, :] - Y) / soft[None, :])
    t = np.clip((edge[None, :] - Y) / 160.0, 0.0, 1.0)[..., None]
    c0, c1 = sp.rgb(0x9CA3AC), sp.rgb(0x767D88)
    sky._over(0, hpx, 0, wpx, c0 + (c1 - c0) * t, a.astype(np.float32))
    for (y0, h0, thr, t, seed) in ((-452, 13.0, -0.25, 0.62, 19), (-418, 16.0, -0.05, 0.55, 18), (-380, 10.0, 0.1, 0.45, 17),
                                   (-336, 15.0, -0.1, 0.36, 14), (-284, 8.0, 0.15, 0.18, 12),
                                   (-262, 11.0, 0.05, 0.1, 11)):
        n = noise1(400 + seed)
        cover = smooth(thr, thr + 0.32, n)
        low = y0 > -350
        if low:                                          # over the break the low layers thin and sag
            cover = cover * (1.0 - 0.6 * near_break)
        h0 *= 1.7
        # (item 56 review round 3 nit: a few pieces still ended in a clean point) the ends keep more of their thickness, so
        # a piece ends by fraying into streaks rather than by tapering
        fr = seed in (18, 17, 14)                        # (the long pieces over the abbey)
        fr_k = 0.24
        hh = h0 * ((0.62 + 0.38 * smooth(thr - 0.1, thr + 0.6, n)) if fr else (0.4 + 0.6 * smooth(thr - 0.1, thr + 0.6, n))) * (
            0.6 + 0.4 * (0.5 + 0.5 * noise1(500 + seed)))
        yc = y0 + 0.5 * h0 * noise1(600 + seed, ((310.0, 1.0), (120.0, 0.4))) + (14.0 * near_break if low else 0.0)
        v = (Y - yc[None, :]) / np.maximum(hh[None, :], 0.5)
        frayed = 0.22 * np.sin(X / 11.3 + 2.1 * np.sin(X / 47.0 + seed) + Y / 6.0) * (0.5 + 0.5 * np.sin(X / 83.0 + 3.0 * seed))
        top = smooth(-1.0, -0.35, v + frayed * (v < 0))
        base = 1.0 - smooth(0.55, 0.85, v)
        # the ends shred into strands: the cover's threshold wavers with height, so a piece frays into thin streaks
        shred = (fr_k if fr else 0.17) * np.sin(Y * 0.62 + 0.8 * np.sin(X / 31.0 + seed)) + 0.06 * np.sin(Y * 0.31 + X / 57.0)
        cover2 = smooth(thr, thr + 0.32, n[None, :] + shred * (1.0 - smooth(thr + 0.15, thr + 0.4, n))[None, :])   # (at the ends only)
        if low:
            cover2 = cover2 * (1.0 - 0.6 * near_break[None, :])
        a = (top * base * cover2).astype(np.float32)
        lit = sp.rgb(sp.mixhex(0xD8DCDE, 0xAEB4BC, t))
        body = sp.rgb(sp.mixhex(0xC0C6CB, 0x929AA3, t))
        shade = sp.rgb(sp.mixhex(0xA2AAB2, 0x737B86, t))
        w_ = smooth(-0.6, 0.6, v)[..., None]
        col = np.where(w_ < 0.5, lit + (body - lit) * (w_ * 2), body + (shade - body) * (w_ * 2 - 1))
        sky._over(0, hpx, 0, wpx, col.astype(np.float32), a)
    arr = sp.ground_light(arr, f, shadows=[(-80, -200, 620, 60), (1040, -200, 720, 60)], lights=[(bx, -200, 320, 50)], top=-320, bottom=-100,
                          shade=0x464A54, sun=0xF6F2E8, ks=0.34, kl=0.22, seed=7, columns=True)
    return sp.over_under(arr, sky.buf)


def mm_far_paint(arr, f, depth, normals):
    """(item 56 review round 1 #1) The break's light laid on the ground plan: one sunlit patch on the abbey's rise, the
    rest of the moor in cloud shade; the forms lit from the break's side; low fog banks of their own lengths lying in
    the hollows between the rear hills (the row of round puffs is gone). The abbey's walls keep their value, so the ruin
    stands two steps under the bright break behind it."""
    arr = sp.sun_shade(arr, normals, sun=(-0.6, 0.25, 0.6), kl=0.12, ks=0.24)
    keep = arr.copy()
    arr = sp.ground_light(arr, f, shadows=[(-80, 420, 620, 420), (1040, 420, 760, 420), (770, 330, 150, 70)],
                          lights=[(450, 370, 300, 110)], top=150, bottom=1300, shade=0x3A3E48, sun=0xF6F0DC, ks=0.42, kl=0.24, seed=27,
                          depth=depth)
    X, Y, Z, cov = depth[..., 0], depth[..., 1], depth[..., 2], depth[..., 3]
    walls = (np.abs(X - 440) < 190) & (Y < 420) & (Y > 300) & (Z > 126) & (cov > 0.5)
    arr = np.where(walls[..., None], keep, arr)
    fog = np.zeros(X.shape, np.float32)
    for (xc, w, zf) in ((-150, 300, 44), (230, 200, 34), (690, 240, 40), (990, 320, 50), (1330, 260, 42)):
        m = np.clip((zf - Z) / 18.0, 0.0, 1.0) * np.exp(-(((X - xc) / (w / 2)) ** 4))
        fog = np.maximum(fog, m)
    fog = fog * np.clip((Y - 390.0) / 50.0, 0.0, 1.0) * np.clip(cov * 4.0, 0.0, 1.0) * 0.62
    col = np.array(sp.rgb(0xE6E6E2), np.float32)
    arr = arr.copy()
    arr[..., :3] = arr[..., :3] + (col[None, None, :] - arr[..., :3]) * fog[..., None]
    return arr


mm_far_paint.wants_depth = True
mm_far_paint.wants_normals = True


def mm_mid_paint(arr, f, normals):
    """(item 56 review round 1 #1) The near bank in the overcast's shade, lit from the break's side."""
    arr = sp.sun_shade(arr, normals, sun=(-0.6, 0.25, 0.6), kl=0.1, ks=0.22)
    return sp.ground_light(arr, f, shadows=[(-40, 0, 460, 0), (880, 0, 560, 0)], columns=True, ks=0.16, shade=0x3C4048, seed=17)


mm_mid_paint.wants_normals = True


def _mm_wall(pt, ground, x0, x1, y, h, seed, gaps=(), body=None, cope=None, t=5.0, outline=0.3, step=6.0):
    """(job 6, item 56: the moor's walls were chains of identical round beads) a dry-stone wall that follows the ground
    from x0 to x1 at depth y: one battered body in straight runs between sample points (its foot sunk), a course line
    and a few joints on its face, a darker cope along its top; breaks at `gaps` [(xa, xb)] for a gate or a stile and
    where the ground does."""
    rnd = random.Random(seed)
    body = MM["stone_dk"] if body is None else body
    cope = mixc(body, MM["dark"], 0.3) if cope is None else cope
    gb, gc, gj = pt.g(body, outline=outline), pt.g(cope, outline=0.0), pt.g(mixc(body, MM["dark"], 0.45), outline=0.0, highlight=False)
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


def _mm_hawthorn(gt, gl, gl2, x, y, z, h, seed=0, side=1, open_=False, gtw=None):
    """(item 56 review round 1 #2: about thirty small outlined pads read as a cloud-pruned niwaki or a bonsai) a
    wind-shorn hawthorn as the moor grows it: a trunk leaning downwind with a kink, a few limbs streaming to the lee,
    and one dense low crown in two big masses sheared into a wedge, its top a cut line rising from the windward edge to
    the lee. The underside is the darkest value (`gl2`, a mass under and in front of the lit one, `gl`), the edges are
    broken, the windward edge bristles with dead twigs, fine dark twigs show through the underside. `gl` and `gl2`
    want no outline and no gloss. `open_` (the near tree; item 56 review round 2 nit: one smooth heavy loaf): the
    underside broken by gaps where the limbs show through, and the lit top edge roughened into twigs.

    (item 55 audit 2, art-3: the long low crown read as a caterpillar, its trunk hidden behind the troops) the crown
    stands on a trunk that shows above the troop band, about twice as wide as it is tall, and its twigs point up and
    to the lee, the way a shorn hawthorn's shoots grow back after the wind."""
    rnd = random.Random(seed)
    r2 = random.Random(seed + 9001)
    gaps = [(0.24, 0.1), (0.52, 0.09), (0.76, 0.08)] if open_ else []
    r0 = max(0.8, h * 0.05)
    k1 = (x + side * h * 0.05, y, z + h * 0.3)
    k2 = (x + side * h * 0.15, y, z + h * 0.5)
    gt.capsule((x, y, z - 1.0), k1, r0 * 1.2, r0)
    gt.capsule(k1, k2, r0, r0 * 0.75)
    for k in range(4):                          # the limbs fanning up and to the lee into the crown
        a = math.radians(18 + k * 12 + rnd.uniform(-4, 4))
        L = h * (0.22 + 0.07 * k)
        gt.capsule(k2, (k2[0] + side * math.cos(a) * L, y + rnd.uniform(-1, 1) * h * 0.04, k2[2] + math.sin(a) * L * 0.7), r0 * 0.5, r0 * 0.16)
    xw = x - side * h * 0.05                    # the windward edge
    xl = x + side * h * 0.68                    # the lee end

    def cap(xx):                                # the shear: the top line rising from windward to lee
        u = max(0.0, min(1.0, (xx - xw) / (xl - xw)))
        return z + h * (0.72 + 0.2 * u ** 0.8)

    def shear(g, n0, under):
        g.bm.verts.ensure_lookup_table()
        for v in g.bm.verts[n0:]:
            c = cap(v.co.x) - (h * 0.05 if under else 0.0)
            if v.co.z > c:
                v.co.z = c - (v.co.z - c) * 0.08
            lo = z + h * (0.45 if under else 0.49)
            fxv = (v.co.x - x) * side / h / SX
            for (gx, gw) in gaps:                       # a gap in the underside: the crown's foot pulled up there
                lo += h * 0.2 * max(0.0, 1.0 - ((fxv - gx) / gw) ** 2)
            if v.co.z < lo:
                v.co.z = lo + (v.co.z - lo) * 0.25

    # two big masses and the lobes breaking their outline (the top and the lee end), each its own size; laid out as
    # item 56's review passed them, then drawn in (`SX`) and lifted (`LZ`) onto the taller trunk
    SX, LZ = 0.78, 0.2
    masses = [(0.36, 0.0, 0.52, 0.4, 0.2, 0.15), (0.68, 1.5, 0.5, 0.24, 0.17, 0.13), (0.08, -1.0, 0.47, 0.14, 0.13, 0.1)]
    for k in range(7):
        fx_ = 0.04 + 0.84 * k / 6 + rnd.uniform(-0.04, 0.04)
        u_ = max(0.0, min(1.0, fx_ / 0.9))
        masses.append((fx_, rnd.uniform(-2, 2), 0.47 + 0.27 * u_ ** 0.8 + rnd.uniform(-0.04, 0.0), rnd.uniform(0.07, 0.12), 0.12, rnd.uniform(0.06, 0.09)))
    masses.append((0.9, 0.5, 0.56, 0.1, 0.12, 0.08))
    masses.append((0.8, -0.5, 0.42, 0.12, 0.12, 0.07))
    masses = [(fx * SX, fy, fz + LZ, rx * 0.86, ry, rz * 1.05) for (fx, fy, fz, rx, ry, rz) in masses]
    for (fx, fy, fz, rx, ry, rz) in masses:     # the underside first, lower and a little in front
        n0 = len(gl2.bm.verts)
        gl2.blob((x + side * h * fx, y + fy - h * 0.03, z + h * (fz - 0.05)), (h * rx, h * ry, h * rz), p=2.0, cuts=3)
        _jitter(gl2, n0, (x + side * h * fx, y, z + h * fz), 0.32, seed + int(fx * 100), 0.5 / max(1.0, h * 0.02))
        shear(gl2, n0, True)
    for (fx, fy, fz, rx, ry, rz) in masses:     # the lit mass over it
        n0 = len(gl.bm.verts)
        gl.blob((x + side * h * (fx - 0.02), y + fy + h * 0.01, z + h * (fz + 0.03)), (h * rx * 0.96, h * ry * 0.92, h * rz * 0.9), p=2.0, cuts=3)
        _jitter(gl, n0, (x + side * h * fx, y, z + h * fz), 0.34, seed + 7 + int(fx * 100), 0.5 / max(1.0, h * 0.02))
        shear(gl, n0, False)
    # the windward edge's twigs, swept up and to the lee, and fine dark twigs rising under the crown
    for k in range(9):
        zz = z + h * rnd.uniform(0.54, 0.68)
        b = (xw + side * h * rnd.uniform(0.02, 0.1), y - h * 0.06, zz)
        a = math.radians(rnd.uniform(40, 75))
        L = h * rnd.uniform(0.06, 0.13)
        gt.capsule(b, (b[0] + side * math.cos(a) * L, b[1] + rnd.uniform(-1, 1), b[2] + math.sin(a) * L), r0 * 0.14, r0 * 0.05)
    for k in range(7):
        bx = x + side * h * rnd.uniform(0.08, 0.62)
        b = (bx, y - h * 0.2, z + h * 0.47)
        gt.capsule(b, (bx + side * h * rnd.uniform(0.03, 0.09), b[1], z + h * rnd.uniform(0.54, 0.6)), r0 * 0.16, r0 * 0.06)
    if open_:
        for (gx, gw) in gaps:                           # limbs crossing the gaps up into the crown
            gx, gw = gx * SX, gw * SX
            b0 = (x + side * h * (gx - gw * 0.8), y - h * 0.1, z + h * 0.46)
            gt.capsule(b0, (x + side * h * (gx + gw * 0.6), y - h * 0.1, z + h * 0.62), r0 * 0.34, r0 * 0.18)
            gt.capsule((b0[0] + side * h * gw * 0.5, b0[1], b0[2] + h * 0.04), (x + side * h * (gx - gw * 0.2), y - h * 0.1, z + h * 0.63), r0 * 0.24,
                       r0 * 0.1)
        xw_, xl_ = x - side * h * 0.02, x + side * h * 0.66
        gtw = gtw or gt
        for c_ in range(13):                            # the lit top roughened into twigs in sprays, swept to the lee
            u0 = r2.uniform(0.02, 0.96)
            for k in range(r2.randint(2, 6)):
                bxx = xw_ + (xl_ - xw_) * min(1.0, u0 + r2.uniform(-0.03, 0.03))
                c = cap(bxx) - h * 0.02
                L = h * r2.uniform(0.05, 0.14)
                a = math.radians(r2.uniform(35, 80))
                tip = (bxx + side * math.cos(a) * L, y - h * 0.04 + r2.uniform(-1, 1), c + math.sin(a) * L + h * 0.01)
                gtw.capsule((bxx, y - h * 0.04, c), tip, r0 * 0.12, r0 * 0.04, segs=5)
            ux = xw_ + (xl_ - xw_) * min(1.0, u0 + 0.02)
            gl.blob((ux, y - h * 0.045, cap(ux) + h * r2.uniform(0.0, 0.02)), (h * r2.uniform(0.018, 0.034), h * 0.016, h * r2.uniform(0.012, 0.022)),
                    p=2.0, cuts=2)
        # (item 56 review round 3 nit: still one heavy mass at desktop) on the lee side, where the wind leaves the
        # longest shoots, long whippy shoots stream out past the crown's end, a few small leaf tufts along them
        r3 = random.Random(seed + 9101)
        for k in range(9):
            fz_ = r3.uniform(0.6, 0.86)
            x0_ = x + side * h * (0.68 + 0.05 * (1.0 - abs(fz_ - 0.76) * 3.0))
            L = h * r3.uniform(0.08, 0.17)
            a = math.radians(r3.uniform(15, 50))
            tip = (x0_ + side * math.cos(a) * L, y - h * 0.05, z + h * fz_ + math.sin(a) * L)
            mid = (x0_ + side * math.cos(a) * L * 0.5, y - h * 0.05, z + h * fz_ + math.sin(a) * L * 0.5 + h * 0.01)
            gtw.capsule((x0_, y - h * 0.05, z + h * fz_), mid, r0 * 0.12, r0 * 0.07, segs=5)
            gtw.capsule(mid, tip, r0 * 0.07, r0 * 0.03, segs=5)
            if k % 2 == 0:
                (gl if k % 4 else gl2).blob((mid[0] + side * L * 0.15, mid[1], mid[2] + h * 0.006), (h * 0.022, h * 0.014, h * 0.013), p=2.0, cuts=1)
    kit.note_base("tree:hawthorn", x, y, z, h)


def _mm_rowan(gt, gl, gl2, gb, x, y, z, h, seed=0):
    """(item 56 review round 2 nit: the rowan repeated the near hawthorn's loaf at a small size) a young rowan in the
    bothy's shelter: a slim upright grey trunk forking low into a few steep limbs, an open crown of small separate leaf
    clusters (pinnate leaves read as loose tufts) with sky between, and a few bunches of berries."""
    rnd = random.Random(seed)
    r0 = max(0.7, h * 0.035)
    fork = (x + h * 0.02, y, z + h * 0.34)
    gt.capsule((x, y, z - 1.0), fork, r0 * 1.1, r0 * 0.85)
    limbs = []
    for k, (a, Lk) in enumerate(((-34, 0.36), (-14, 0.62), (4, 0.5), (22, 0.66), (44, 0.4))):
        aa = math.radians(a + rnd.uniform(-5, 5))
        L = h * (Lk + rnd.uniform(-0.04, 0.04))
        mid = (fork[0] + math.sin(aa) * L * 0.5 + rnd.uniform(-1, 1), y, fork[2] + math.cos(aa) * L * 0.5)
        tip = (fork[0] + math.sin(aa * 1.25) * L, y + rnd.uniform(-2, 2), fork[2] + math.cos(aa * 1.25) * L)
        gt.capsule(fork, mid, r0 * 0.6, r0 * 0.4)
        gt.capsule(mid, tip, r0 * 0.4, r0 * 0.15)
        limbs.append((mid, tip))
    for k, (m, t) in enumerate(limbs):                  # small loose tufts along each limb's outer half, some hanging
        for j in range(6):
            u = rnd.uniform(0.0, 1.0)
            c = (m[0] + (t[0] - m[0]) * u + rnd.uniform(-0.05, 0.05) * h, m[1] - 1.5, m[2] + (t[2] - m[2]) * u - h * rnd.uniform(-0.02, 0.08))
            r = h * rnd.uniform(0.03, 0.055)
            (gl2 if j % 3 == 2 else gl).blob(c, (r * 1.4, r, r * 0.7), p=2.0, cuts=2)
        if k in (1, 3):
            gb.blob((t[0] + h * 0.02, t[1] - 3.0, t[2] - h * 0.1), (h * 0.02, 1.0, h * 0.016), p=2.0, cuts=1)
    kit.note_base("tree:rowan", x, y, z, h)


def _sarsen(g, x, y, z, w, d, h, seed, lean=0.0, yaw=0.0):
    """(item 56: the circle's stones were round-topped slabs like gravestones) a rough sarsen: a blocky slab whose faces
    are dressed flat but uneven, its top broken at a slant, sunk into the turf."""
    rnd = random.Random(seed)
    g.bm.verts.ensure_lookup_table()
    n0 = len(g.bm.verts)
    # (item 56 review round 1 #3: p 7 rounded every edge, so the stones read as soft capsules) a crisp block: flat, slightly
    # uneven faces, square shoulders, corners chipped by the jitter, the top broken at a slant
    box(g, (x, y, z + h / 2 - 2.0), (w / 2, d / 2, h / 2 + 2.0), p=18.0, cuts=2, rot=(0, lean, yaw), taper=(1.0, rnd.uniform(0.78, 0.92)),
        shift=(rnd.uniform(-0.1, 0.1), 0.0))
    _jitter(g, n0, (x, y, z + h / 2), 0.045, seed, 0.05)
    g.bm.verts.ensure_lookup_table()
    tilt = rnd.uniform(-0.25, 0.25)
    for v in g.bm.verts[n0:]:
        if v.co.z > z + h * 0.8:
            v.co.z -= max(0.0, (v.co.x - x) * tilt)


def mm_far(st, P):
    pt = Parts()
    rnd = random.Random(13)
    # 1. rolling moor hills: heather and moor grass in patches
    gh, gh2, gm = pt.g(MM["heather"], outline=0.0), pt.g(MM["heather_dk"], outline=0.0), pt.g(MM["moor"], outline=0.0)
    hills = [gh, gh2, gm]
    # (job 5: the moor dips into a valley at x 860-1100, beyond the lone tower's rise, so the rises do not run as one line)
    dip = lambda x: 0.45 if 860 < x < 1100 else 1.0  # noqa: E731
    # (item 56 review round 1 nit: symmetric pillows) every other rear hill carries a shoulder on its lee side, and the
    # front rises have saddles between paired tops
    for i in range(9):
        x = -300 + i * 210 + rnd.uniform(-30, 30)
        rx_, h_ = rnd.uniform(170, 220), rnd.uniform(110, 150) * dip(x)
        kit.hill(gm if i % 3 else gh2, x, 470, -10, rx_, 90, h_, seed=10 + i, jag=0.05, p=2.4)
        if i % 2 == 1:
            kit.hill(gh2 if i % 3 else gm, x + rx_ * 0.55, 476, -10, rx_ * 0.5, 70, h_ * 0.78, seed=110 + i, jag=0.05, p=2.4)
    for i in range(11):
        x = -280 + i * 170 + rnd.uniform(-30, 30)
        rx_, h_ = rnd.uniform(130, 170), rnd.uniform(80, 104) * dip(x)
        kit.hill(gh if i % 2 else gm, x, 330, -10, rx_, 80, h_, seed=30 + i, jag=0.05, p=2.4)
        if i % 3 == 2:
            kit.hill(gm if i % 2 else gh, x - rx_ * 0.5, 334, -10, rx_ * 0.45, 60, h_ * 0.9, seed=130 + i, jag=0.05, p=2.4)
    # the abbey's rise
    grise = pt.g(MM["moor_dk"], outline=0.0)
    kit.hill(grise, 470, 360, -10, 220, 80, 132, seed=51, jag=0.04, p=2.6)
    grt = pt.g(mixc(MM["moor"], MM["moor_dk"], 0.4), outline=0.0)
    kit.hill(grt, 770, 330, -10, 110, 60, 96, seed=61, jag=0.05)
    hills += [grise, grt]
    G = kit.Ground(*hills)
    # (job 6, item 56: heather as rows of round tufts floating over the slopes) heather and bilberry lying on the ground in
    # low mats of their own sizes, in drifts
    gt1, gt2, gt3 = (pt.g(mixc(MM["heather_lt"], MM["moor"], 0.4), outline=0.0), pt.g(mixc(MM["moss_dk"], MM["moor"], 0.3), outline=0.0),
                     pt.g(mixc(MM["heather_dk"], MM["moor"], 0.3), outline=0.0))
    # (item 56 review round 1 nit: smooth flat lozenges read as paving or puddles) each mat a chain of humps of its own
    # heights, its top edge bumpy, a darker tone in the hollows under it
    for i, (x, y) in enumerate(kit.scatter(-260, 1460, 250, 300, 40, seed=201, clusters=12, gap=14)):
        zg = G.z(x, y)
        if zg is None:
            continue
        _mm_mat((gt1, gt2, gt1)[i % 3], gt3, x, y, zg - 0.2, rnd.uniform(18, 40), 4.0, rnd.uniform(1.8, 2.8), 201 + i)
    # a granite tor on the hill at x 160: weathered blocks in beds, jointed, the top ones rounded by the weather
    # (item 56 review round 1 nit: a stack of pale rounded cushions) crisp granite blocks in beds with dark joints between
    # them, the lowest sunk in the turf with a collar of moor grass round its foot
    gto, gto2 = pt.g(MM["stone"], outline=0.4), pt.g(MM["stone_dk"], outline=0.4)
    tz = G.at(160, 330, 90.0)
    for k, (dx, dz, rx, rz, yaw) in enumerate(((0, 0, 30, 12, 4), (-12, 21, 20, 9, -6), (34, -2, 18, 11, 8), (-36, -4, 14, 8, -3),
                                               (6, 36, 11, 6, 10), (24, 21, 12, 7, 2))):
        g_ = gto2 if k % 3 else gto
        n0 = len(g_.bm.verts)
        box(g_, (160 + dx, 330 + (k % 2) * 4, tz + dz), (rx - 0.6, 15, rz - 0.6), p=14, cuts=2, rot=(0, rnd.uniform(-4, 4), yaw))
        _jitter(g_, n0, (160 + dx, 330, tz + dz), 0.05, 500 + k, 0.05)
    pt.g(MM["moor"], outline=0.0).blob((160, 316, tz - 9.5), (54, 10, 4.4), p=2.2, cuts=2)
    # 2. dry-stone walls running over the hills (on the ground, coursed, coped)
    for (ax, bx, yy, gaps) in ((-260, 300, 300, ((88, 98),)), (620, 1300, 316, ((960, 972),))):
        _mm_wall(pt, G, ax, bx, yy, 6.0, seed=int(ax) + 7, gaps=gaps, t=3.0, outline=0.0, step=8.0)
    # sheep grazing (on the ground)
    gwo, gdk = pt.g(MM["wool"], outline=0.3), pt.g(MM["dark"], outline=0.0)
    for i in range(10):
        x = rnd.uniform(-200, 1400)
        if 330 < x < 620:
            continue
        zg = G.z(x, 290)
        if zg is None:
            continue
        gwo.blob((x, 290, zg + 3.2), (5.2, 3.4, 3.4), p=2.2)
        gdk.sphere((x + 5.6, 289, zg + 4.4), 1.7)
    # 3. the abbey ruin on its rise: the nave's arcade, the west gable with its tall window, the bell tower (job 5: built at
    # MM_ABBEY_S about its rise's top, the left half's landmark; item 56: crisp coursed stone, a broken tower top)
    def _abbey(tp):
        rnd_a = random.Random(401)
        # (item 56: the abbey sat at the sky's own value in the grey; a step darker so its west front reads against it)
        gs, gs2 = tp.g(0x868C93, outline=0.5), tp.g(0x6E737B, outline=0.5)
        gj = tp.g(mixc(MM["stone_dk"], MM["dark"], 0.3), outline=0.0, highlight=False)
        zb = 112
        arcade(gs, 360, 520, 360, zb, zb + 34, [zb + 86, zb + 80, None, zb + 70, zb + 88], depth=9, pier=10, p=12)
        arcade(gs2, 372, 512, 400, zb, zb + 34, [zb + 84, None, zb + 76, zb + 82, None], depth=8, pier=9, p=12)
        # the west gable: two buttressed piers, a tall pointed window and a gable to a broken peak
        gx0, gx1 = 322, 362
        for px in (gx0, gx1):
            box(gs, (px, 372, zb + 52), (7, 26, 52), p=12, cuts=1, taper=(1.12, 0.9))
        pts = _pointed(gx0 + 7, gx1 - 7, zb + 54, n=8)
        g = tp.g(0x868C93, outline=0.5)
        g.slab(pts + [(gx1 + 7, zb + 104), (gx0 + 30, zb + 132), (gx0 + 18, zb + 122), (gx0 - 7, zb + 104)], 360, 9)
        box(gs, ((gx0 + gx1) / 2, 360, zb + 6), (26, 5, 6), p=10, cuts=1)
        # the bell tower (east end): square and crisp, two string courses, its belfry opening pointed with louvres under
        # the bell, its top broken (the left corner standing higher, jagged) instead of a row of merlons
        tx, th = 548, 124
        box(gs, (tx, 340, zb + th / 2), (20, 18, th / 2), p=12, cuts=1)
        for zz in (zb + 46, zb + 92):
            box(gs2, (tx, 340, zz), (21.2, 19.2, 1.4), p=10, cuts=1)
        gs.slab([(tx - 20, zb + th - 1), (tx + 20, zb + th - 1), (tx + 20, zb + th + 4), (tx + 13, zb + th + 8), (tx + 8, zb + th + 3), (tx + 1, zb + th + 11),
                 (tx - 6, zb + th + 16), (tx - 11, zb + th + 24), (tx - 16, zb + th + 21), (tx - 20, zb + th + 28)], 340, 36)
        bz = MM_BELL0[2]
        tp.g(MM["dark"], outline=0.0, highlight=False).slab(_pointed(tx - 7, tx + 7, bz - 30, n=6) + [], 321.6, 0.6)
        tp.g(0x868C93, outline=0.4).slab(_pointed(tx - 9.5, tx + 9.5, bz - 32, n=6) + [(tx + 12, bz + 6), (tx - 12, bz + 6)], 321.2, 1.0)
        for k in range(3):
            gs2.slab([(tx - 7, bz - 30 + k * 4.4), (tx + 7, bz - 30 + k * 4.4), (tx + 7, bz - 28 + k * 4.4), (tx - 7, bz - 28 + k * 4.4)], 320.8, 0.6)
        gj.slab([(tx - 2.2, zb + 60), (tx + 2.2, zb + 60), (tx + 2.2, zb + 74), (tx, zb + 78), (tx - 2.2, zb + 74)], 321.4, 0.5)
        # rubble at the foot and ivy climbing the walls in trailing clusters (not pads)
        gr = tp.g(MM["stone_dk"], outline=0.3)
        for k in range(12):
            x = rnd_a.uniform(330, 560)
            rock(gr, (x, rnd_a.uniform(345, 380), zb + 1), (rnd_a.uniform(4, 8), 4, rnd_a.uniform(2.5, 4)), seed=400 + k, jag=0.25, p=3.0)
        # (item 56 review round 1 nit: a few green ovals stuck on the walls) ivy grown over the wall tops and hanging down
        # their faces in trailing masses: thick on the top, thinning into strands of their own lengths
        gi, gi2 = tp.g(MM["ivy"], outline=0.0), tp.g(mixc(MM["ivy"], MM["moss"], 0.35), outline=0.0)
        for (x0, x1, yv, ztop, drop) in ((366, 392, 351, zb + 84, 46), (532, 564, 321, zb + 122, 64), (318, 340, 355, zb + 104, 58)):
            gi.bm.verts.ensure_lookup_table()
            xs_ = x0
            while xs_ <= x1:
                L = drop * rnd_a.uniform(0.35, 1.0)
                n0 = len(gi.bm.verts)
                gi.blob((xs_, yv - 1.6, ztop - L / 2), (rnd_a.uniform(2.8, 4.4), 1.2, L / 2), p=2.0, cuts=2, taper=(0.45, 1.0))
                _jitter(gi, n0, (xs_, yv, ztop - L / 2), 0.25, int(xs_ * 7), 0.4)
                gi2.blob((xs_ + rnd_a.uniform(-1.5, 1.5), yv - 2.2, ztop - L * rnd_a.uniform(0.15, 0.5)), (rnd_a.uniform(1.6, 2.6), 0.8,
                         rnd_a.uniform(2.4, 4.0)), p=2.0, cuts=2)
                xs_ += rnd_a.uniform(4.0, 7.0)
    kit.scaled(pt, MM_ABBEY_S, MM_ABBEY_O, _abbey)
    st.mark("abbey", "landmark", kit.scale_pt((316, 330, 112), MM_ABBEY_S, MM_ABBEY_O), kit.scale_pt((570, 400, 252), MM_ABBEY_S, MM_ABBEY_O))
    # 4. the lone tower on its own rise (x 770): round, its top broken off at a slant with a notch
    gtw = pt.g(0x7C8189, outline=0.5)
    cyl(gtw, (770, 330, 80), (770, 330, 212), 16, 14, bevel=1.0, segs=24)
    gtw.clip((770, 330, 196), (0.32, 0.0, 1.0))
    gtw.clip((780, 330, 184), (0.8, 0.0, 0.6))
    gtd = pt.g(MM["dark"], outline=0.0, highlight=False)
    gtd.slab([(768, 140), (771.4, 140), (771.4, 152), (769.7, 155), (768, 152)], 313.8, 0.6)
    gtd.slab([(762, 82), (772, 82), (772, 96), (767, 101), (762, 96)], 313.2, 0.6)
    gtw2 = pt.g(mixc(0x7C8189, MM["dark"], 0.3), outline=0.0)
    for zz in (118.0, 164.0):
        gtw2.capsule((755, 315, zz), (785, 315, zz + 0.4), 0.5)
    kit.note_base("house", 770, 330, (G.z(770, 330) or 86) - 4, 30, top=G.z(770, 330) or 86)
    # 5. a few wind-shorn hawthorns on the slopes, the wind from the left
    gc, gc2, gtr = (pt.g(mixc(MM["moss_dk"], MM["dark"], 0.25), outline=0.0, highlight=False), pt.g(mixc(MM["moss_dk"], MM["moss"], 0.4), outline=0.0,
                    highlight=False), pt.g(MM["bark"], outline=0.0))
    for k, x in enumerate((80, 240, 680, 1220)):
        zg = G.z(x, 300)
        if zg is not None:
            _mm_hawthorn(gtr, gc2, gc, x, 300, zg - 1.0, 30 + (k % 3) * 6, seed=640 + k, side=1)
    pt.flush(st)


def mm_mid(st, P):
    pt = Parts()
    rnd = random.Random(19)
    # the bank: moor grass
    g = pt.g(MM["moor"], outline=0.0)
    for i in range(15):
        x = -300 + i * 130
        rock(g, (x, 80, 8), (96, 60, 40 + rnd.uniform(0, 10)), seed=i, jag=0.05, p=2.4)
    G = kit.Ground(g)
    # (job 6, item 56) heather in low mats lying on the bank, in drifts of their own sizes (round tufts in rows before)
    gh, gh2, gh3 = (pt.g(mixc(MM["heather"], MM["moor"], 0.25), outline=0.0), pt.g(mixc(MM["heather_dk"], MM["moor"], 0.2), outline=0.0),
                    pt.g(mixc(MM["heather_lt"], MM["moor"], 0.3), outline=0.0))
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 34, 60, 26, seed=1000, clusters=8, gap=24)):
        z = G.z(x, y)
        if z is not None:
            rx = rnd.uniform(30, 60)
            # (item 56 review round 1 nit: smooth flat lozenges) a chain of humps with a bumpy top, darker in the hollows
            _mm_mat((gh, gh3, gh)[i % 3], gh2, x, y, z - 1.2, rx, rnd.uniform(10, 16), rnd.uniform(3.2, 4.8), 1000 + i)
    gg, gfl = pt.g(MM["gorse"], outline=0.4), pt.g(MM["gorse_fl"], outline=0.0, highlight=False)
    for i, x in enumerate((-180, -46, 152, 470, 668, 936, 1160, 1446)):
        r = (13, 10, 15, 11, 14, 12, 16, 10)[i]
        kit.round_bush(gg, x, 54 + (i % 3) * 3, r, seed=1300 + i, z=G.at(x, 54, 46.0) - 4, flat=0.8)
        for k in range(7):
            a = rnd.uniform(-3.0, -0.1)
            gfl.sphere((x + math.cos(a) * r * 1.05, 54 + math.sin(a) * 8, 46 + rnd.uniform(0, r * 0.75)), 1.6, cuts=2)
    # the stone circle: rough sarsens of their own widths and heights in a ring, two trilithons at the back, one of them
    # fallen (its lintel in the grass against an upright that leans)
    # (item 56 review round 1 #4: at phone L the trilithon stood before the abbey's tower and five stones before its
    # arcade) the abbey stands behind the mid strip's x 73-261, 413-598 and 750-938 at the fit guard's rests and behind
    # about 160-332, 403-573 and 693-865 at the proof boards' phone views; the circle stands right of all of them, on the
    # bank past the bothy (x 1196-1404), tagged near
    gsn, gsn2, gli = pt.g(MM["stone"], outline=0.5), pt.g(MM["stone_dk"], outline=0.5), pt.g(MM["lichen"], outline=0.0)
    cx, cy = 1300, 92
    for k in range(12):
        a = 2 * math.pi * k / 12 + 0.15 + rnd.uniform(-0.08, 0.08)
        x, y = cx + math.cos(a) * 104, cy + math.sin(a) * 40
        if 0.6 < a < 1.5 or 1.9 < a < 2.6 or k in (4, 9):
            continue  # the two trilithons stand there; two stones are gone
        h = (26.0, 50.0, 14.0, 44.0, 0, 58.0, 34.0, 20.0, 48.0, 0, 40.0, 30.0)[k]
        w = rnd.uniform(14, 26) if h > 18 else rnd.uniform(18, 24)
        _sarsen(gsn if k % 2 else gsn2, x, y, (G.z(x, y) or 42.0) - 1.0, w, 12, h, seed=60 + k, lean=rnd.uniform(-8, 8), yaw=rnd.uniform(-24, 24))
        gli.blob((x + rnd.uniform(-3, 3), y - 5.6, 40 + h * rnd.uniform(0.3, 0.6)), (rnd.uniform(2.4, 4.2), 0.6, rnd.uniform(1.8, 3.0)), p=2.0)
    # the standing trilithon (right): two uprights of their own widths, the lintel lying level across them
    tx, ty = cx + 40, cy + 26
    tz = G.at(tx, ty, 42.0) - 1.0
    _sarsen(gsn, tx - 17, ty, tz, 15, 12, 78, seed=71, lean=-1.5)
    _sarsen(gsn2, tx + 17, ty, tz, 13, 12, 76, seed=72, lean=1.0)
    box(gsn2, (tx, ty, tz + 81.4), (30, 7, 5.0), p=18, cuts=1, rot=(0, 1.2, 0))        # a squared lintel resting on both
    # the fallen one (left): one upright leaning out, the other broken to a stump, the lintel in the grass
    fx, fy = cx - 34, cy + 26
    fz = G.at(fx, fy, 42.0) - 1.0
    _sarsen(gsn, fx - 16, fy, fz, 14, 12, 66, seed=73, lean=-11)
    _sarsen(gsn2, fx + 16, fy, fz, 13, 12, 20, seed=74)
    box(gsn2, (fx + 20, fy - 22, fz + 5), (30, 7, 5.4), p=18, cuts=1, rot=(0, 5, 24))
    st.mark("circle", "near", (cx - 112, cy - 46, 40), (cx + 112, cy + 40, 132))
    st.light((cx - 20, cy - 30, 46), 6)
    # a dry-stone wall (x 520-940) following the bank, a stile where the path crosses it
    _mm_wall(pt, G, 520, 940, 62, 13.0, seed=8, gaps=((744, 758),), t=6.0, outline=0.4)
    gsw = pt.g(MM["wood"], outline=0.3)
    sz_ = G.at(751, 62, 44.0)
    for dx in (-5.0, 5.0):
        gsw.capsule((751 + dx, 60, sz_ - 1), (751 + dx, 60, sz_ + 16), 0.8)
    gsw.capsule((744, 58, sz_ + 6), (758, 58, sz_ + 6), 0.7)
    gsw.capsule((743, 58, sz_ + 12), (759, 58, sz_ + 12), 0.6)
    # gorse in flower by the wall (x 600)
    gtr, gc = pt.g(MM["bark"], outline=0.5), pt.g(MM["moss_dk"], outline=0.5)
    ggo, ggf = pt.g(MM["moss"], outline=0.5), pt.g(0xBEAE78, outline=0.0, highlight=False)
    for k, (x, r) in enumerate(((582, 14), (604, 18), (630, 12))):
        kit.round_bush(ggo, x, 70, r, seed=1500 + k, z=G.at(x, 70, 48.0) - 3, flat=0.85)
        for j in range(4):
            ggf.sphere((x + rnd.uniform(-r, r) * 0.7, 70 - r * 0.5, 40 + rnd.uniform(0.5, 1.4) * r), 1.6, cuts=2)
    # the near piece: a wind-shorn hawthorn close to the camera on the left, its crown streaming to the lee, and a
    # leaning standing stone beyond it
    gcl, gc2 = pt.g(mixc(MM["moss_dk"], MM["moss"], 0.45), outline=0.0, highlight=False), pt.g(mixc(MM["moss_dk"], MM["dark"], 0.3), outline=0.0,
                                                                                               highlight=False)
    # (POLISH job 12's war-bar clearance: with every phone far strip fitted about 5.5% smaller, the abbey slid 20-22%
    # behind the hawthorn's lee crown at the left base) the tree and its mark 36 lu further to windward, its build as
    # item 56's review passed it. (item 55 audit 2, art-3) The taller, narrower tree stands 38 lu to the lee again, so
    # its trunk shows past the left base at the phone camera while its lee end stays where the abbey cleared it
    _mm_hawthorn(gtr, gcl, gc2, -70, 44, G.at(-70, 44, 38.0) - 2.0, 170, seed=141, side=1, open_=True,
                 gtw=pt.g(mixc(MM["bark"], MM["dark"], 0.3), outline=0.0, highlight=False))
    st.mark("hawthorn", "near", (-82, 30, 40), (60, 60, 214))
    _sarsen(pt.g(MM["stone"], outline=0.5), 128, 40, G.at(128, 40, 38.0) - 1.0, 28, 16, 84, seed=141, lean=7, yaw=-8)
    pt.g(MM["lichen"], outline=0.0).blob((134, 31.4, 98), (7.0, 0.8, 4.2), p=2.0, rot=(0, 20, 0))
    # the shepherd's bothy (x 1080): rubble walls in courses with quoins, a thatched gable roof (the ridge along its length,
    # equal eaves, a rolled ridge), the chimney stack built in the right gable wall and up through the ridge, a framed
    # door and window, a peat stack
    bx, by, bw, bd, bh = 1080.0, 90.0, 72.0, 44.0, 40.0
    bz = G.at(bx, by - bd / 2, 44.0) - 1.0
    gwl, gwl2 = pt.g(MM["stone"], outline=0.5), pt.g(MM["stone_dk"], outline=0.4)
    box(gwl, (bx, by, bz + bh / 2 - 3), (bw / 2, bd / 2, bh / 2 + 3), p=12, cuts=1)
    gq = pt.g(mixc(MM["stone"], MM["stone_lt"], 0.5), outline=0.0)
    for qx in (bx - bw / 2 + 2.6, bx + bw / 2 - 2.6):
        for k in range(5):
            box(gq, (qx + (1.2 if k % 2 else -1.2), by - bd / 2 - 0.4, bz + 3 + k * 7.4), (3.0 if k % 2 else 2.2, 0.6, 2.8), p=8, cuts=1)
    gjm = pt.g(mixc(MM["stone_dk"], MM["dark"], 0.25), outline=0.0, highlight=False)
    for zz in (bz + 11, bz + 23, bz + 33):
        gjm.capsule((bx - bw / 2 + 5, by - bd / 2 - 0.5, zz), (bx + bw / 2 - 5, by - bd / 2 - 0.5, zz + rnd.uniform(-0.5, 0.5)), 0.3)
    kit.roof3(pt, MM["thatch"], bx, by, bz + bh - 0.4, bw + 2, bd + 2, 30, kind="hip", oh=3.0, courses=2, outline=0.5,
              course_color=mixc(MM["thatch"], MM["dark"], 0.28))
    pt.g(mixc(MM["thatch"], MM["dark"], 0.35), outline=0.0, highlight=False).capsule((bx - bw / 2 - 4, by - bd / 2 - 4.2, bz + bh - 0.6),
                                                                                    (bx + bw / 2 + 4, by - bd / 2 - 4.2, bz + bh - 0.6), 1.3)
    pt.g(mixc(MM["thatch"], MM["dark"], 0.2), outline=0.4).capsule((bx - 12, by, bz + bh + 29), (bx + 12, by, bz + bh + 29), 2.4)
    chx = bx + bw / 2 - 12.0
    box(gwl, (chx, by, bz + (bh + 42) / 2), (5.0, 6.0, (bh + 42) / 2), p=12, cuts=1)
    box(gwl2, (chx, by, bz + bh + 43.2), (6.2, 7.2, 1.4), p=10, cuts=1)
    gd = pt.g(MM["dark"], outline=0.0, highlight=False)
    gfr = pt.g(MM["wood"], outline=0.0)
    box(gfr, (bx - 18, by - bd / 2 - 0.5, bz + 12.5), (6.2, 0.5, 13.0), p=8, cuts=1)
    box(gd, (bx - 18, by - bd / 2 - 0.9, bz + 11.5), (4.6, 0.5, 11.5), p=8, cuts=1)
    box(gfr, (bx + 12, by - bd / 2 - 0.5, bz + 22), (6.0, 0.5, 5.6), p=8, cuts=1)
    box(pt.g(0xE8C890, outline=0.0, highlight=False), (bx + 12, by - bd / 2 - 0.9, bz + 22), (4.6, 0.5, 4.2), p=8, cuts=1)
    gfr.capsule((bx + 12, by - bd / 2 - 1.3, bz + 17.8), (bx + 12, by - bd / 2 - 1.3, bz + 26.2), 0.45)
    box(gwl2, (bx + 12, by - bd / 2 - 1.0, bz + 15.6), (6.8, 1.2, 0.8), p=8, cuts=1)
    st.light((bx + 12, by - bd / 2 - 2, bz + 22), 6)
    st.amb("emit", "fx.p.smoke", (chx, by, bz + bh + 46), rate=0.45, speed=8, scale=0.9, tint=0xD8D8D2, alpha=0.32, life=2800)
    gpe = pt.g(0x4E4038, outline=0.3)
    for k in range(4):
        box(gpe, (bx - bw / 2 - 16, by - 6, bz + 2.6 + k * 4.4), (9 - k * 1.4, 6, 2.0), p=6, cuts=1, rot=(0, 0, 4 * (k % 2)))
    kit.note_base("house", bx, by, bz - 3, bw, top=bz)
    kit.note_building(bx, by, bz, bw, bd, 0.0)
    # a rowan by the bothy (item 56 #6: a flat disc on a stick; review round 2 nit: not a copy of the near hawthorn)
    grw = pt.g(mixc(MM["moss"], 0x8A9A5A, 0.35), outline=0.0, highlight=False)
    _mm_rowan(pt.g(0x7A7468, outline=0.4), grw, gc2, pt.g(0x9A4A3A, outline=0.0, highlight=False), 968, 104, G.at(968, 104, 44.0) - 1.0, 66,
              seed=151)
    # boulders half in the turf
    gb = pt.g(MM["stone_dk"], outline=0.5)
    for i in range(10):
        x = rnd.uniform(-240, 1440)
        if 960 < x < 1150 or 1180 < x < 1420:
            continue
        y = rnd.uniform(34, 50)
        rock(gb, (x, y, (G.z(x, y) or 42.0) - 2.0), (rnd.uniform(7, 12), 7, rnd.uniform(4, 6)), seed=900 + i, jag=0.2)
    pt.flush(st)


def _bell(rig):
    """The abbey bell on its yoke, hanging from the pivot (frames swing it)."""
    rig.joint("b", "all", (0, 0, 0))
    rig.part("b", Geo().capsule((-5, 0, 0), (5, 0, 0), 1.2), "#5E4E40", outline=0.3)
    rig.part("b", Geo().lathe([(0.01, 0), (2.2, 0), (3.2, -2), (3.6, -7), (5.4, -11), (5.6, -12), (0.01, -12)], (0, 0, 0), (0, 0, -1),
                              segs=16), "#9A8A5E", finish="bronze", outline=0.4)


def _fog(i):
    w, h = (320, 54) if i == 0 else (420, 50)
    return soft_blob(w, h, 0xEEEEEA, alpha=0.62 if i == 0 else 0.5, lumps=6, seed=3 + i)


def mm_props():
    bell = _scr(MM_BELL, MM_FAR_E)
    crow = fauna.bird_v(body="#3E3A40", wing="#2E2A32", tip="#242026", span=26, size=1.0)   # world wave B: the gull-wing M
    bx = MM_BELL[0]
    ring = [[i * 2, round(bx + 80 * math.cos(math.pi * i / 3)), round(bell[1] - 46 + 16 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("bell", "far", _bell, [{"b": {"r": a}} for a in (0, 14, 0, -14)], (24, 4, 16), bell[1]),
        Prop("crow", "far", crow, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
        PaintedProp("fog", "far", lambda i: _fog(0), 1, ax=0.5, ay=0.9),
        PaintedProp("mist", "mid", lambda i: _fog(1), 1, ax=0.5, ay=0.9, ppl=1.0),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": ["bell_0", "bell_1", "bell_2", "bell_3"], "fps": 2.4, "at": bell},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 12, "keys": ring,
         "group": [{"frames": ["crow_4", "crow_0", "crow_1", "crow_2", "crow_3"]}, {"frames": ["crow_0", "crow_1", "crow_2", "crow_3", "crow_4"], "dx": -26, "dy": 9, "phase": 2}]},
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 150, "keys": [[0, -520, MM_FOG_FAR, 0], [14, -360, MM_FOG_FAR, 1], [136, 1400, MM_FOG_FAR, 1], [150, 1560, MM_FOG_FAR, 0]],
         "face": "fixed", "group": [{"frames": ["fog_0"]}]},
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 190, "keys": [[0, -560, MM_FOG_MID, 0], [16, -380, MM_FOG_MID, 0.8], [174, 1420, MM_FOG_MID, 0.8], [190, 1600, MM_FOG_MID, 0]],
         "face": "fixed", "group": [{"frames": ["mist_0"]}]},
    ]
    return plist, sprites


# -- Harbour Town (round 3; job 6, item 56) --------------------------------------------------------------
HT_PAL = dict(skyTop=0x86A8C2, skyBottom=0xE6EAE6, light=0xFAF6EC, far=0x9A9C98, mid=0x84826E, near=0x625E50)
HT = dict(
    plaster=0xE8DFC8, plaster_dk=0xD2C8B0, timber=0x6A4E3A, brick=0x9A6A58, brick_dk=0x7E5648, brick_lt=0xAE806C, roof=0x7A5E52,
    slate=0x6B7682, slate_dk=0x57616D, stone=0xC2B8A4, stone_dk=0xA29884, cobble=0xAEA492, sea=0x8EA8A8, foam=0xD6DEDA,
    wine=0x8E2A4A, dark=0x3E3834, wood=0x7A6450, wood_dk=0x5E4C3E, sail=0xE2D8C4, grass=0x8A946A, grass_dk=0x727C56, hill=0x8E9878,
    net=0x6E6A5E, lamp=0x4A4440, hull=0x5A4636, hull_dk=0x46362C, hull_lt=0x7C6650, shingle=0xB4AA94, shingle_dk=0x9A907C,
    tar=0x34302C, fish=0xC6CCCC, rock=0x8E8A80, rock_dk=0x74706A,
)
# (job 6, item 56) the sky is painted (no bare sun disc; the light comes from the upper left)
HT_SKY = {"top": "#86A8C2", "bottom": "#E6EAE6", "horizon": "#EEF0EC", "cloudTint": "#F6F7F4", "celestial": "none", "clouds": 0.0}
HT_FAR_E = math.radians(8.0)
HT_MID_E = math.radians(12.0)
HT_SEA_Z = 50.0
HT_MILL = (1010.0, 124.0, 66.0, 112.0, 24.0)   # the windmill (mid): x, y, foot z (on its bastion), tower height, radius
HT_COG = (744.0, 190.0, 36.0)                   # the moored cog (mid): x, y, waterline z (the harbour basin behind the quay)
HT_COGS = ((430.0, 404.0), (930.0, 420.0))      # the cogs at anchor inside the mole (far, bobbing props): x, y on the water
HT_LIGHT = (1404.0, 468.0)                      # the harbour light at the end of the mole (far): the opponent's half has its landmark
HT_CHURCH = (236.0, 540.0)                      # the church on its terrace above the town (far)


def ht_sky(arr, f):
    """(job 6, item 56) Harbour Town: a fresh sea sky lit from the upper left. Cumulus over the land on the left, their
    flat bases stepping down toward the far shore; over the open sea on the right only small fair-weather heaps and torn
    streaks, the air clearer there; no sun disc (review round 0 #1)."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    for (x, base, w, h, seed, torn) in ((-200, -218, 260, 9, 1, 0.3), (220, -206, 150, 7, 2, 0.5), (690, -214, 210, 8, 4, 0.4),
                                        (1080, -209, 300, 10, 5, 0.35), (1390, -216, 160, 7, 6, 0.6)):
        sky.wisp(x, base - h * 0.55, w, h * 0.9, skies.STREAK, seed=seed, n=4, torn=torn)
    for (x, base, w, h, seed, peaks) in ((520, -236, 150, 34, 21, [(-0.1, 1.0, 0.4)]),
                                         (960, -228, 110, 24, 22, [(0.1, 1.0, 0.45)]),
                                         (1300, -232, 130, 30, 23, [(-0.2, 1.0, 0.38), (0.35, 0.66, 0.3)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    # the big cumulus over the town and its hill (the church spire reads against its shaded foot)
    skies.cu(sky, 160, -300, 420, 150, [(-0.3, 0.8, 0.26), (0.05, 1.0, 0.3), (0.42, 0.6, 0.22)], 31, skies.TONES_MID, lean=0.07, r_top=0.13,
             r_bot=0.22, height_k=0.72)
    skies.cu(sky, 1180, -392, 300, 110, [(-0.2, 1.0, 0.3), (0.3, 0.7, 0.24)], 33, skies.TONES_NEAR, lean=0.08)
    return sp.over_under(arr, sky.buf)


def ht_back(st, P):
    """The far side of the bay: low hazy headlands and a far spire (lowest under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(HT["hill"], 0.42), outline=0.0), pt.g(hz(HT["grass_dk"], 0.4), outline=0.0)
    for x, rx, h, seed in ((-180, 230, 76, 1), (150, 200, 58, 2), (460, 180, 40, 3), (1180, 240, 80, 4), (1450, 180, 62, 5), (720, 120, 28, 6)):
        kit.hill(g if seed % 2 else g2, x, 1500, HT_SEA_Z - 4, rx, 60, h, seed=seed, jag=0.04, p=2.4)
    kit.spire_cap(pt.g(hz(HT["slate"], 0.4), outline=0.0), 1240, 1500, HT_SEA_Z + 60, 7, 41)
    pt.flush(st)


def _ht_church(pt, x, y, z, yaw=-6.0, foot=None):
    """(job 6, item 56: the kit church's nave roof overhung one end and its base floated in the haze) the town church
    on its terrace: a west tower in coursed stone with louvred belfry openings and a tall slate spire, a nave with a
    lit and a shaded roof plane, buttresses between pointed windows. Returns (a window point, the spire tip)."""
    gs, gs2 = pt.g(HT["stone"], outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    gd = pt.g(HT["dark"], outline=0.0, highlight=False)
    at = lambda lx, ly: kit._at(x, y, lx, ly, yaw)  # noqa: E731
    nw, nd, nh = 92.0, 26.0, 40.0
    nx, ny = at(nw * 0.5 + 6, 4)
    box(gs2, (nx, ny, z + nh / 2 - 4), (nw / 2, nd / 2, nh / 2 + 4), p=8, cuts=1, rot=(0, 0, yaw))
    kit.roof3(pt, HT["slate"], nx, ny, z + nh, nw + 2, nd + 2, 24, kind="gable", yaw=yaw, oh=1.4, courses=2, outline=0.4)
    for k in range(4):
        lx = 14 + k * 22
        bx, by = at(lx, 4 - nd / 2 - 1.6)
        box(gs, (bx, by, z + nh * 0.36), (2.2, 2.0, nh * 0.36 + 4), p=6, cuts=1, rot=(0, 0, yaw), taper=(1.0, 0.7))
        if k < 3:
            wx, wy = at(lx + 11, 4 - nd / 2 - 0.4)
            gd.slab([(wx - 2.4, z + nh * 0.3), (wx + 2.4, z + nh * 0.3), (wx + 2.4, z + nh * 0.66), (wx, z + nh * 0.8), (wx - 2.4, z + nh * 0.66)],
                    wy, 0.6)
    tw, th = 26.0, 76.0
    box(gs, (x, y, z + th / 2 - 4), (tw / 2, tw / 2, th / 2 + 4), p=8, cuts=2, rot=(0, 0, yaw))
    for zz in (z + th * 0.33, z + th * 0.66):       # string courses
        box(gs2, (x, y, zz), (tw / 2 + 0.8, tw / 2 + 0.8, 1.0), p=6, cuts=1, rot=(0, 0, yaw))
    # the belfry: two pointed openings with louvres
    for dx in (-5.4, 5.4):
        ox, oy = at(dx, -tw / 2 - 0.4)
        gd.slab([(ox - 3.0, z + th * 0.74), (ox + 3.0, z + th * 0.74), (ox + 3.0, z + th * 0.9), (ox, z + th * 0.97), (ox - 3.0, z + th * 0.9)], oy, 0.6)
        for k in range(3):
            gs2.slab([(ox - 3.0, z + th * (0.77 + k * 0.05)), (ox + 3.0, z + th * (0.77 + k * 0.05)), (ox + 3.0, z + th * (0.785 + k * 0.05)),
                      (ox - 3.0, z + th * (0.785 + k * 0.05))], oy - 0.5, 0.4)
    # the west door and a lancet over it, off the belfry's axis
    dx_, dy_ = at(-3.0, -tw / 2 - 0.4)
    gd.slab([(dx_ - 3.4, z), (dx_ + 3.4, z), (dx_ + 3.4, z + 9), (dx_, z + 13), (dx_ - 3.4, z + 9)], dy_, 0.6)
    lx_, ly_ = at(4.0, -tw / 2 - 0.4)
    gd.slab([(lx_ - 1.4, z + th * 0.42), (lx_ + 1.4, z + th * 0.42), (lx_ + 1.4, z + th * 0.54), (lx_, z + th * 0.58), (lx_ - 1.4, z + th * 0.54)],
            ly_, 0.6)
    # the spire on a low parapet, its broaches at the corners
    box(gs2, (x, y, z + th + 1.4), (tw / 2 + 1.0, tw / 2 + 1.0, 1.4), p=6, cuts=1, rot=(0, 0, yaw))
    sh = 96.0
    pt.g(HT["slate_dk"], outline=0.4).lathe([(0.01, 0), (tw * 0.7, 0), (tw * 0.46, sh * 0.07), (0.5, sh), (0.01, sh * 1.01)],
                                           (x, y, z + th + 2.8), (x, y, z + th + 2.8 + sh), segs=4, rot=(0, 0, 45 + yaw))
    kit.note_base("house", x, y, z - 4 if foot is None else foot, 40, top=z)
    kit.note_building(x + nw * 0.4, y, z, nw + tw, nd, yaw, landmark=True)
    wx, wy = at(nw * 0.5 + 6, 4 - nd / 2 - 1)
    return (wx, wy, z + nh * 0.5), (x, y, z + th + 2.8 + sh)


def _ht_cliff_isle(pt, x, y, sz, seed):
    """(item 56 review round 1 #1: both islands were one build, a green dome on a rim whose beds' undersides showed as
    anvils, so they hovered like saucers) the higher island: its grassy back falls toward the harbour (left), its cliff
    faces the open sea (right). The rock runs down into the water with its beds stepping out at the waterline, never
    in; surf breaks at the cliff's foot and on the seaward side, the lee toward the harbour is calm."""
    rnd = random.Random(seed)
    # (item 56 review round 2 nit: the back one straight ramp, a wedge) the back rises in a knoll, dips behind it and
    # climbs again to the cliff top, with two outcrops of the rock breaking the slope
    top = [(x - 112, sz - 2.0), (x - 96, sz + 4.0), (x - 72, sz + 12.0), (x - 54, sz + 20.0), (x - 42, sz + 22.5), (x - 30, sz + 21.0),
           (x - 16, sz + 20.0), (x - 2, sz + 23.0), (x + 18, sz + 31.0), (x + 38, sz + 39.0), (x + 56, sz + 44.0), (x + 80, sz + 47.0),
           (x + 92, sz + 44.0)]
    cliff = [(x + 97, sz + 31.0), (x + 101, sz + 18.0), (x + 104, sz + 8.0), (x + 110, sz - 2.0)]
    poly = [(x - 112, sz - 2.0)] + [(x + 110, sz - 2.0)] + cliff[::-1][1:] + top[::-1][:-1]
    # the island's mass, grass on its back and top (a slab: its top face is the island's grassy top seen from above)
    pt.g(HT["grass"], outline=0.3).slab(poly, y + 6.0, 44.0)
    # the back's shade where it turns away from the light, a darker band down its slope
    pt.g(HT["grass_dk"], outline=0.0, highlight=False).slab([(x - 100, sz + 1.0), (x + 40, sz + 6.0), (x + 70, sz + 30.0), (x + 30, sz + 30.0),
                                                              (x - 20, sz + 18.0), (x - 70, sz + 8.0)], y - 16.4, 0.4)
    # the cliff: rock from the edge down to the sea, the grass breaking over its lip; the bedding dips to the left
    gr, grd, grl = pt.g(HT["rock"], outline=0.3), pt.g(HT["rock_dk"], outline=0.0, highlight=False), pt.g(0xA6A296, outline=0.0, highlight=False)
    face = [(x + 30, sz - 2.0), (x + 112, sz - 2.0)] + cliff[::-1][1:] + [(x + 92, sz + 44.0), (x + 84, sz + 40.0), (x + 74, sz + 33.0),
                                                                          (x + 62, sz + 22.0), (x + 50, sz + 11.0), (x + 38, sz + 4.0)]
    gr.slab(face, y - 16.6, 0.6)
    for k in range(5):                         # the beds: dark bedding lines with a lit ledge over each, dipping left
        z0 = sz + 4.0 + k * 8.0 + rnd.uniform(-1, 1)
        xa = x + 46 + k * 9.0
        grd.slab([(xa, z0 - 3.4), (x + 104 - k * 1.6, z0 + 0.6), (x + 104 - k * 1.6, z0 + 1.6), (xa, z0 - 2.4)], y - 17.0, 0.3)
        grl.slab([(xa + 2, z0 - 2.4), (x + 103 - k * 1.6, z0 + 1.6), (x + 103 - k * 1.6, z0 + 2.4), (xa + 2, z0 - 1.6)], y - 17.0, 0.3)
    for (ox, oz, w, h) in ((-40, 20.5, 9, 5.0), (26, 33.0, 7, 4.0), (32, 35.0, 4, 2.6)):   # the outcrops on the back
        rock(gr, (x + ox, y - 15.0, sz + oz - h * 0.45), (w, 5, h), seed=int(ox) + seed + 77, jag=0.32)
        grl.slab([(x + ox - w * 0.7, sz + oz + h * 0.42), (x + ox + w * 0.5, sz + oz + h * 0.3), (x + ox + w * 0.4, sz + oz + h * 0.5),
                  (x + ox - w * 0.5, sz + oz + h * 0.56)], y - 19.0, 0.3)          # its lit ledge
    for k in range(3):                         # joints down the face
        jx = x + 64 + k * 13 + rnd.uniform(-2, 2)
        grd.slab([(jx, sz), (jx + 1.4, sz), (jx + 5.0, sz + 34 - k * 6), (jx + 3.6, sz + 34 - k * 6)], y - 17.2, 0.3)
    # the beds stepping out into the sea at the foot: low wide ledges, their tops lit, half under water
    for (fx, w, h) in ((x + 108, 16, 4.0), (x + 92, 12, 2.6), (x + 120, 9, 2.2), (x + 74, 10, 2.0)):
        rock(gr, (fx, y - 18, sz - 1.4), (w, 6, h), seed=int(fx) + seed, jag=0.12)
    # the waterline: a dark wet band along the whole front, weed and wet rock
    grd.slab([(x - 112, sz - 2.0), (x + 112, sz - 2.0), (x + 112, sz + 1.4)] + [(x + 100 - k * 21, sz + 1.0 + rnd.uniform(0.2, 1.4)) for k in range(10)]
             + [(x - 112, sz + 0.8)], y - 17.4, 0.3)
    # surf: white water at the cliff's foot and beyond the island's seaward end; the lee is calm, a smooth pale band
    gf = pt.g(HT["foam"], outline=0.0, highlight=False)
    for k in range(9):
        gf.blob((x + 104 + rnd.uniform(-10, 26), y - 18 + rnd.uniform(-2, 30), sz + 0.4), (rnd.uniform(6, 14), 2.4, 0.7 + rnd.uniform(0, 0.6)), p=2.2, cuts=1)
    pt.g(0x9DB5B3, outline=0.0, highlight=False).blob((x - 70, y - 24, sz + 0.1), (52, 5, 0.2), p=2.4, cuts=1)


def _ht_skerry(pt, x, y, sz, seed):
    """(item 56 review round 1 #1) the low island: a rocky skerry of three humps of bedded rock, no grass, wet and dark
    at the waterline, the beds stepping out into the sea; surf on its seaward end and behind it."""
    rnd = random.Random(seed)
    gr, grd = pt.g(HT["rock"], outline=0.3), pt.g(HT["rock_dk"], outline=0.3)
    for (dx, w, h, d) in ((-30, 22, 9.0, 10), (-4, 28, 13.0, 12), (24, 18, 7.0, 9), (40, 10, 3.6, 7)):
        rock(gr, (x + dx, y, sz - 2.0), (w, d, h), seed=seed + dx, jag=0.16)
        rock(grd, (x + dx + w * 0.3, y - d * 0.5, sz - 1.6), (w * 0.8, d * 0.4, h * 0.45), seed=seed + dx + 7, jag=0.2)   # the shaded, wet foot
    gf = pt.g(HT["foam"], outline=0.0, highlight=False)
    for k in range(8):
        gf.blob((x + 46 + rnd.uniform(-8, 14), y + rnd.uniform(-6, 12), sz + 0.4), (rnd.uniform(5, 11), 2.0, 0.6 + rnd.uniform(0, 0.5)), p=2.2, cuts=1)
    gf.blob((x, y + 12, sz + 0.3), (40, 2.6, 0.5), p=2.2, cuts=1)


def ht_far(st, P):
    pt = Parts()
    rnd = random.Random(113)
    sz = HT_SEA_Z
    # 1. the harbour and the open sea, grey-teal (low saturation, A11), pale crests
    box(pt.g(HT["sea"], finish="gloss", outline=0.0), (600, 860, sz - 6), (1100, 600, 6), p=6, cuts=2)
    gw = pt.g(HT["foam"], outline=0.0, highlight=False)
    for i in range(90):
        x = rnd.uniform(-260, 1460)
        y = rnd.uniform(330, 1300)
        gw.blob((x, y, sz + 0.2), (rnd.uniform(6, 14), 1.0, 0.25), p=2.4, cuts=1)
    # 2. the town on its slope (left): the shore, stepped-gable warehouses on the waterfront, timber houses and roofs
    # climbing behind them to the church on its terrace (job 6, item 56: a hill behind the church, so its nave stands
    # against green, not on the sea's horizon)
    gl, gl2 = pt.g(HT["hill"], outline=0.0), pt.g(HT["grass"], outline=0.0)
    hills = []
    for i, (x, y, rx, h) in enumerate(((-200, 584, 220, 96), (80, 584, 220, 110), (360, 584, 200, 100), (560, 584, 120, 70), (250, 650, 210, 168),
                                       (-130, 660, 250, 150))):
        g_ = gl if i % 2 else gl2
        kit.hill(g_, x, y, sz - 10, rx, 120, h, seed=20 + i, jag=0.03, p=2.4)
        hills.append(g_)
    gqb = pt.g(0xA39884, outline=0.3)     # its own colour key: a shared group would make the houses ground
    box(gqb, (160, 438, sz + 2), (444, 22, 5), p=6, cuts=1)
    G = kit.Ground(*hills, gqb)
    wins = []
    # (job 5, T-R3: merchants' houses of uneven widths and heights, two streets climbing between them and the market
    # belfry over them, where eighteen gables of one height stood in an even row)
    cols = ((HT["brick"], HT["brick_dk"]), (HT["brick_lt"], HT["brick"]), (HT["plaster_dk"], HT["stone_dk"]))
    x, k = -244.0, 0
    while x < 520:
        if -64 < x < -18 or 238 < x < 282 or 92 < x < 140:
            x += 12
            continue
        w = rnd.uniform(28, 46)
        h = (38, 64, 46, 74, 52, 42, 58)[k % 7] + rnd.uniform(-4, 4)
        b, bd = cols[(k * 2 + k // 3) % 3]
        win = kit.stepped_gable_house(pt, x + w / 2, 440 + (k % 3) * 3, sz + 6, w, h, steps=(3, 4, 2, 5)[k % 4], brick=b, brick_dk=bd,
                                      trim=HT["plaster"], dark=HT["dark"], hoist=k % 3 != 2, outline=0.4)
        if k % 4 == 1 and win:
            wins.append(win)
        x += w + rnd.uniform(0, 5)
        k += 1
    # the market belfry: a square stone tower over the houses with a pyramidal slate roof and a lantern
    bx_ = 116
    # (item 56 review round 1 nit: rounded, it read as a round tower with one cyclops window) square and crisp, two
    # slits off the axis
    box(pt.g(HT["stone"], outline=0.4), (bx_, 452, sz + 6 + 52), (13, 12, 52), p=22, cuts=2)
    box(pt.g(HT["stone_dk"], outline=0.3), (bx_, 452, sz + 6 + 104), (15, 14, 2), p=18, cuts=1)
    pt.g(HT["slate"], outline=0.4).lathe([(0.01, 0), (19, 0), (0.6, 34), (0.01, 35)], (bx_, 452, sz + 112), (bx_, 452, sz + 147), segs=4, rot=(0, 0, 45))
    box(pt.g(HT["dark"], outline=0.0, highlight=False), (bx_ + 5, 439.6, sz + 92), (1.0, 0.5, 5), p=8, cuts=1)
    box(pt.g(HT["dark"], outline=0.0, highlight=False), (bx_ - 5, 439.6, sz + 70), (1.0, 0.5, 4), p=8, cuts=1)
    st.light((bx_ + 5, 438, sz + 92), 4)
    # (job 6, item 56: the hillside houses were pale rounded boxes floating on the slope, some against the sea) the town
    # climbing the slope in three streets along the contour: houses in short terraces sharing a line, each on the ground
    # under its front, its walls running down into the slope, eaves to the street; the hill rises behind every roof
    walls = (mixc(HT["plaster_dk"], HT["hill"], 0.25), mixc(HT["brick"], HT["hill"], 0.2), mixc(HT["plaster"], HT["hill"], 0.3),
             mixc(HT["brick_lt"], HT["hill"], 0.2))
    # (item 56 review round 1 #3c: a pile of small cubes with pale flat tops read as crates) fewer, bigger houses, every
    # one turned alike with its long side and eaves to the street, gable roofs in roof3's values with a dark eave
    k = 0
    gev = pt.g(mixc(HT["dark"], HT["hill"], 0.35), outline=0.0, highlight=False)
    gbank = pt.g(HT["hill"], outline=0.0)
    for j, (y, x0, x1) in enumerate(((474.0, -250.0, 520.0), (506.0, -236.0, 500.0), (538.0, -250.0, 480.0))):
        x = x0 + rnd.uniform(0, 30)
        while x < x1:
            w, d, h = rnd.uniform(32, 46), rnd.uniform(18, 22), rnd.uniform(16, 22)
            if abs(x - HT_CHURCH[0] - 40) < 96 and j > 0:
                x += w + 6
                continue
            zf = [G.z(x + dx, y - d / 2) for dx in (-w / 2, 0.0, w / 2)]
            behind = max([zb for zb in (G.z(x, y + dy) for dy in (30, 60, 90, 120, 150)) if zb is not None] or [-1e9])
            if None in zf or behind < max(zf) + h * 1.6:
                x += w + rnd.uniform(14, 40)
                continue
            z = min(zf)
            zt = max(zf) + h
            # (all turned 16 degrees alike, so each roof's right gable end shows its pitch in a second value)
            box(pt.g(walls[k % 4], outline=0.3), (x, y, (z - 6 + zt) / 2), (w / 2, d / 2, (zt - z + 6) / 2), p=22, cuts=1, rot=(0, 0, -16))
            # (item 56 review round 2 nit: boxes under their roofs, standing on the slope) the eave's shadow along the
            # front wall, and the slope banked up against the foot, so each house is seated in the hill
            ex_, ey_ = kit._at(x, y, 0, -d / 2 - 0.3, -16)
            box(gev, (ex_, ey_, zt - 2.4), (w / 2 - 0.2, 0.3, 1.6), p=22, cuts=1, rot=(0, 0, -16))
            fx_, fy_ = kit._at(x, y, 0, -d / 2 - 2.5, -16)
            gbank.blob((fx_, fy_, z + 0.8), (w * 0.6, 5.0, 4.6), p=2.0, cuts=2)
            for (wu, wz, ww, wh) in ((-0.3, 0.55, 1.6, 2.0), (0.05, 0.55, 1.6, 2.0), (0.32, 0.55, 1.6, 2.0), (-0.1 + 0.2 * (k % 3) - 0.2, 0.0, 2.0, 3.4)):
                zz_ = max(zf) + (zt - max(zf)) * wz + wh + (1.0 if wz == 0.0 else 0.0)   # three windows over the street, a door
                if zz_ + wh > zt - 3.0:
                    continue
                qx_, qy_ = kit._at(x, y, w * wu, -d / 2 - 0.35, -16)
                box(gev, (qx_, qy_, zz_), (ww / 2, 0.3, wh / 2), p=10, cuts=1, rot=(0, 0, -16))
            kit.roof3(pt, mixc(HT["roof"] if k % 3 else HT["slate"], HT["hill"], 0.12), x, y, zt, w, d, h * 0.8, kind="gable", yaw=-16, oh=1.4,
                      courses=0, outline=0.5)
            if k % 7 == 2:
                st.amb("emit", "bd.puff", (x + w * 0.3, y, zt + h * 0.7), rate=0.25, speed=6, scale=0.6, tint=0xE6E4DE, alpha=0.3, life=3000, drift=6)
            k += 1
            x += w + (rnd.uniform(0.5, 2.0) if rnd.random() < 0.7 else rnd.uniform(16, 34))      # terraces, then a lane
    # the church on its terrace: a retaining wall in coursed stone with a coping, the churchyard wall on it
    cx, cy = HT_CHURCH
    cz = max(G.z(cx, cy) or sz + 100, G.z(cx + 80, cy) or sz + 100) + 2.0
    # (item 56 review round 1 nit: a pale rounded tray at desktop) coursed stone, its face a step darker, square corners
    gte, gte2 = pt.g(0x837B6C, outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    tz0 = (G.z(cx + 40, cy - 30) or cz - 20) - 8
    box(gte, (cx + 40, cy - 22, (tz0 + cz) / 2), (64, 3.5, (cz - tz0) / 2), p=24, cuts=1, rot=(0, 0, -6), taper=(1.04, 1.0))
    gco = pt.g(0x675F54, outline=0.0, highlight=False)
    zc = cz - 4.0
    while zc > tz0 + 2:
        qx, qy = kit._at(cx + 40, cy - 22, 0, -3.8, -6)
        box(gco, (qx, qy, zc), (63.6, 0.3, 0.3), p=8, cuts=1, rot=(0, 0, -6))
        zc -= 4.4
    box(gte2, (cx + 40, cy - 22.6, cz + 0.6), (65, 4.0, 1.0), p=20, cuts=1, rot=(0, 0, -6))
    box(gte2, (cx + 40, cy - 22, cz + 3.4), (62, 1.6, 2.0), p=20, cuts=1, rot=(0, 0, -6))
    box(pt.g(HT["grass_dk"], outline=0.0), (cx + 40, cy + 2, (tz0 + cz) / 2 - 0.4), (66, 24, (cz - tz0) / 2), p=5, cuts=1, rot=(0, 0, -6))   # the fill
    gyt = pt.g(HT["grass_dk"], outline=0.0)
    for k in range(5):                         # yews in the churchyard
        yx = cx + 60 + k * 11 + (k % 2) * 3
        gyt.blob((yx, cy - 12, cz + 6 + (k % 3) * 1.5), (4.2, 3.6, 7.0 + (k % 3) * 1.5), p=2.0, cuts=2)
    cwin, _ = _ht_church(pt, cx, cy, cz, foot=tz0)
    st.mark("church", "landmark", (cx - 14, cy - 14, cz), (cx + 100, cy + 14, cz + 176))
    wins.append(cwin)
    # 3. the harbour mole (job 6, item 56: carried to the right end so the opponent's half has its landmark): a stone
    # breakwater out from the quay's end, curving to the harbour mouth, the harbour light on its head
    # (item 56 review round 1 nit: the mole was a ruler-straight chain of pale capsules) it curves out toward the light,
    # away from the town, in crisp dressed blocks: a pale walk on top, its face a step darker with joints, footed in the sea
    gm, gm2 = pt.g(HT["stone"], outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    gmj = pt.g(0x8A8070, outline=0.0, highlight=False)
    lx, ly = HT_LIGHT
    pts = [(560 + (lx - 560) * t, 440 + (ly - 440) * t ** 1.4 + 22 * math.sin(math.pi * t)) for t in [k / 26 for k in range(27)]]
    for i, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
        L = math.hypot(bx - ax, by - ay)
        ang = math.degrees(math.atan2(by - ay, bx - ax))
        box(gm, ((ax + bx) / 2, (ay + by) / 2, sz + 7.2), (L / 2 + 0.6, 8, 0.9), p=20, cuts=1, rot=(0, 0, ang))
        box(gm2, ((ax + bx) / 2, (ay + by) / 2, sz + 2.4), (L / 2 + 0.6, 7.6, 4.6), p=20, cuts=1, rot=(0, 0, ang))
        if i % 2 == 0:
            qx, qy = kit._at((ax + bx) / 2, (ay + by) / 2, L / 2, -7.8, ang)
            box(gmj, (qx, qy, sz + 2.4), (0.3, 0.3, 4.4), p=6, cuts=1, rot=(0, 0, ang))
    for (ax, ay) in pts[3:-1:4]:
        gw.blob((ax, ay - 11, sz + 0.3), (12, 2.0, 0.4), p=2.2, cuts=1)
    rock(gm2, (lx, ly, sz - 1.0), (24, 18, 6), seed=31, jag=0.2)
    gw.blob((lx + 14, ly + 10, sz + 0.3), (26, 3.0, 0.6), p=2.2, cuts=1)
    st.mark("light", "landmark", (lx - 17, ly - 17, sz), (lx + 17, ly + 17, sz + 74))
    _ht_harbour_light(pt, st, lx, ly, sz + 6)
    # 4. rowing boats inside the mole (the cogs at anchor are bobbing props)
    gb = pt.g(HT["wood_dk"], outline=0.3)
    for (x, y) in ((300, 396), (640, 410), (40, 398), (820, 404)):
        gb.blob((x, y, sz + 0.8), (7, 2.4, 1.6), p=2.4, taper=(0.8, 1.0))
    # 5. the open sea beyond the mole: a higher island with its cliff to the sea, and a low skerry (low under the moons' place)
    _ht_cliff_isle(pt, 1110, 720, sz, 40)
    _ht_skerry(pt, 1296, 606, sz, 44)
    for w in wins[:4]:
        st.light(w, 3)
    pt.flush(st)


def _ht_harbour_light(pt, st, x, y, z):
    """(item 56 review round 1 #2: a white tower with red bands under a black lantern was the modern candy-stripe
    lighthouse, three centuries after the cogs) a medieval harbour light: a squat round tower in the mole's own stone on
    a battered base, a string course and a parapet on corbels, and on its roof an iron fire basket (a cresset) on a
    post, its smoke leaning with the wind. A door at the foot, two slits off the axis."""
    gs, gs2 = pt.g(HT["stone"], outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    gd = pt.g(HT["dark"], outline=0.0, highlight=False)
    cyl(gs2, (x, y, z), (x, y, z + 12), 17.0, 12.6, bevel=0.4, segs=24)                # the battered base
    cyl(gs, (x, y, z + 12), (x, y, z + 44), 12.4, 11.4, bevel=0.4, segs=24)           # the shaft
    cyl(gs2, (x, y, z + 25), (x, y, z + 26.2), 12.4, 12.4, bevel=0.2, segs=24)        # a string course
    for k in range(10):                                                                 # the corbels under the parapet
        a = math.pi * (0.1 + 0.8 * k / 9)
        box(gs2, (x + math.cos(a) * 11.8, y - math.sin(a) * 11.8, z + 44.6), (1.1, 1.1, 1.4), p=10, cuts=1)
    cyl(gs, (x, y, z + 46), (x, y, z + 52), 13.4, 13.4, bevel=0.3, segs=24)           # the parapet
    for k in range(5):                                                                  # its crenels
        a = math.pi * (0.18 + 0.64 * k / 4)
        box(gd, (x + math.cos(a) * 13.2, y - math.sin(a) * 13.2, z + 51), (1.3, 0.4, 1.4), p=8, cuts=1, rot=(0, 0, 90 - math.degrees(a)))
    box(gd, (x - 2, y - 15.6, z + 6), (2.4, 0.5, 4.6), p=8, cuts=1)                    # the door at the foot
    box(gd, (x - 5.0, y - 11.8, z + 34), (0.7, 0.4, 2.6), p=6, cuts=1)                 # two slits, off the axis
    box(gd, (x + 4.6, y - 11.8, z + 18), (0.7, 0.4, 2.4), p=6, cuts=1)
    # the cresset: an iron post, the basket of bars and the fire in it
    gi = pt.g(HT["tar"], outline=0.3)
    gi.capsule((x, y, z + 46), (x, y, z + 58), 0.9)
    gi.lathe([(1.0, 0), (2.0, 0), (4.6, 5.0), (4.0, 5.2), (1.0, 0.6)], (x, y, z + 57.6), (x, y, z + 62.8), segs=10)
    pt.g(0xD87A3A, outline=0.0, highlight=False).blob((x, y - 0.6, z + 63.6), (3.4, 2.4, 2.8), p=2.0, cuts=1)
    pt.g(0xF2C46A, outline=0.0, highlight=False).blob((x - 0.6, y - 1.6, z + 63.0), (1.8, 1.2, 1.6), p=2.0, cuts=1)
    st.light((x, y - 2, z + 63), 6)
    st.amb("emit", "bd.puff", (x, y, z + 66), rate=0.7, speed=9, scale=0.9, tint=0xD8D6D0, alpha=0.4, life=3200, drift=14)


def _ht_crane(pt, x, y, z, jib_to):
    """(job 6, item 56: the crane read as a dark box on a post) a harbour treadwheel crane: a stone base, a timber
    house on corner posts open on the camera side so its great treadwheel shows, a gable roof, the jib out of the gable
    over the moored cog with its rope, hook and a barrel. `jib_to` is the jib's tip."""
    gs, gs2 = pt.g(HT["stone"], outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    gw, gd = pt.g(HT["wood"], outline=0.4), pt.g(HT["wood_dk"], outline=0.4)
    gdk = pt.g(HT["dark"], outline=0.0, highlight=False)
    W, D, H = 26.0, 22.0, 54.0
    box(gs, (x, y, z + 6), (W + 4, D + 3, 6), p=8, cuts=1)
    box(gs2, (x, y - 0.5, z + 12.4), (W + 5, D + 3.5, 0.8), p=6, cuts=1)
    z0 = z + 13.2
    box(gdk, (x, y + D - 2, z0 + H / 2), (W - 1, 1.2, H / 2), p=6, cuts=1)             # the dark interior's back wall
    for sx in (-1, 1):
        box(gd, (x + sx * (W - 1.2), y, z0 + H / 2), (1.2, D - 1, H / 2), p=6, cuts=1)  # the side walls in boards
        for k in range(5):
            box(gw, (x + sx * (W - 0.2), y - D + 4 + k * 9, z0 + H / 2), (0.3, 0.6, H / 2), p=4, cuts=1)
        for sy in (-1, 1):
            box(gw, (x + sx * (W - 0.6), y + sy * (D - 0.6), z0 + H / 2), (1.8, 1.8, H / 2 + 0.4), p=5, cuts=1)
    box(gw, (x, y - D + 0.6, z0 + H - 1.6), (W + 0.6, 1.8, 1.6), p=5, cuts=1)             # the tie beam over the opening
    box(gw, (x, y - D + 0.6, z0 + 1.2), (W + 0.6, 1.6, 1.2), p=5, cuts=1)                 # the sill
    # the treadwheel: a deep drum (two rims and the treads between them) on its axle, seen through the opening
    wr, wc = 22.0, (x, y - 2, z0 + 25.0)
    for dy in (-7.0, 7.0):
        kit.annulus(gd, (wc[0], wc[1] + dy, wc[2]), wr - 2.2, wr, 2.0, rot=(90, 0, 0), segs=40)
    for k in range(20):
        a = 2 * math.pi * k / 20
        gw.capsule((wc[0] + math.cos(a) * (wr - 1.2), wc[1] - 7, wc[2] + math.sin(a) * (wr - 1.2)),
                   (wc[0] + math.cos(a) * (wr - 1.2), wc[1] + 7, wc[2] + math.sin(a) * (wr - 1.2)), 0.6)
    for k in range(6):
        a = math.pi * k / 3 + 0.3
        gd.capsule((wc[0], wc[1] - 7.6, wc[2]), (wc[0] + math.cos(a) * (wr - 1.6), wc[1] - 7.6, wc[2] + math.sin(a) * (wr - 1.6)), 0.8)
    gd.capsule((wc[0], wc[1] - 9, wc[2]), (wc[0], wc[1] + 12, wc[2]), 1.6)
    # (item 56 review round 1 #3a: the roof read as a flat striped slab, the jib out of a box) a hipped roof, its ridge
    # and two slope values showing square to the camera; the jib leaves from under its right hip
    kit.roof3(pt, HT["slate_dk"], x, y, z0 + H, 2 * W + 2, 2 * D + 2, 22, kind="hip", oh=1.6, courses=2, outline=0.4)
    # the jib out of the right gable, a strut under it, the rope to the hook and a barrel slung on it
    jx, jy, jz = jib_to
    root = (x + W - 2, y, z0 + H + 6)
    gd.capsule(root, (jx, jy, jz), 2.0, 1.3)
    gd.capsule((x + W, y, z0 + H - 12), (root[0] + (jx - root[0]) * 0.42, root[1] + (jy - root[1]) * 0.42, root[2] + (jz - root[2]) * 0.42), 1.2)
    pt.g(HT["tar"], outline=0.0).capsule((jx, jy, jz - 1), (jx, jy, jz - 30), 0.35)
    cyl(pt.g(HT["wood"], finish="matte", outline=0.4), (jx, jy, jz - 41), (jx, jy, jz - 31), 4.6, bevel=0.8, segs=14)
    kit.note_base("house", x, y, z, 50, top=z + 12.4)


def _ht_cog(pt, x, y, z):
    """(job 6, item 56: a mast with yard and shrouds stood on the quay stones with no ship) a cog moored in the basin, bow
    to the right: a deep clinker hull whose sheer rises to a straight raked stem and a high sternpost, the sterncastle on
    its stern and the forecastle over the stem, a stepped mast with its sail furled on the lowered yard, shrouds to the
    chainwales, a forestay to the stem, a rudder hung on the sternpost. Returns the masthead (the pennant's foot)."""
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
    kit.sweep(pt.g(HT["sail"], outline=0.4), furl, [2.2 + 1.6 * math.sin(math.pi * k / 10) + 0.4 * ((k * 7) % 3) / 2 for k in range(11)], squash=0.8,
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


def _ht_boat(pt, x, y, z, L, s=1.0, flip=False):
    """A clinker rowing boat drawn up on the shingle on chocks: its sheer rising to both ends, two strakes, the oars laid
    across the thwarts."""
    sg = -1 if flip else 1
    gh, ghl = pt.g(HT["hull"], outline=0.5), pt.g(HT["hull_lt"], outline=0.0)
    X = [-0.5, -0.36, -0.15, 0.1, 0.32, 0.5]
    top = [9.0, 6.4, 5.6, 5.6, 6.6, 10.0]
    bot = [6.0, 0.6, 0.0, 0.0, 0.8, 7.0]
    for i in range(len(X) - 1):
        gh.slab([(x + sg * X[i] * L, z + bot[i] * s), (x + sg * X[i + 1] * L, z + bot[i + 1] * s), (x + sg * X[i + 1] * L, z + top[i + 1] * s),
                 (x + sg * X[i] * L, z + top[i] * s)], y, 9.0 * s)
    for dz in (-1.8, -3.6):
        for i in range(len(X) - 1):
            ghl.capsule((x + sg * X[i] * L, y - 4.7 * s, z + (top[i] + dz) * s), (x + sg * X[i + 1] * L, y - 4.7 * s, z + (top[i + 1] + dz) * s), 0.35)
    gc = pt.g(HT["wood"], outline=0.3)
    gc.capsule((x - sg * L * 0.46, y - 2, z + 7 * s), (x + sg * L * 0.52, y + 1, z + 9.5 * s), 0.6)
    gc.capsule((x - sg * L * 0.38, y + 1, z + 6.8 * s), (x + sg * L * 0.6, y - 1, z + 8.0 * s), 0.6)
    box(pt.g(HT["wood_dk"], outline=0.3), (x, y, z - 1.0), (L * 0.42, 3.5, 1.2), p=5, cuts=1)
    kit.note_base("boat", x, y, z - 2.0, L)


def ht_mid(st, P):
    pt = Parts()
    rnd = random.Random(127)
    # the quay: a cobbled bank behind a dressed stone edge (the harbour basin lies behind it); from x 1090 the quay
    # ends at a slipway and the shingle beach runs on to the net sheds (job 6, item 56: the right third was empty)
    g = pt.g(HT["cobble"], outline=0.0)
    for i in range(11):
        rock(g, (-300 + i * 130, 88, 10), (96, 70, 40 + rnd.uniform(0, 6)), seed=i, jag=0.04, p=2.6)
    gsh = pt.g(HT["shingle"], outline=0.0)
    for i in range(4):
        rock(gsh, (1130 + i * 130, 90, 0), (100, 66, 42 + rnd.uniform(-2, 2)), seed=60 + i, jag=0.05, p=2.4)
    gq, gq2 = pt.g(HT["stone"], outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    box(gq, (395, 40, 44), (695, 5, 4), p=8, cuts=2)
    for k in range(30):
        x_ = -300 + k * 46 + rnd.uniform(-4, 4)
        gq2.slab([(x_, 40.2), (x_ + 1, 40.2), (x_ + 1, 47.8), (x_, 47.8)], 34.6, 0.4)
    # the slipway: timbers on stone sloping down from the quay's end to the shingle
    gsl = pt.g(HT["wood_dk"], outline=0.3)
    for k in range(6):
        gsl.capsule((1092 + k * 1.0, 60 + k * 10, 44 - k * 1.2), (1150 + k * 1.0, 60 + k * 10, 30 - k * 1.2), 1.1)
    box(gq, (1090, 70, 30), (4, 34, 16), p=6, cuts=1)
    gG = kit.Ground(g, gsh)
    # 1. the houses along the quay: four builds at different heights (job 5), framed windows (job 6 kit), a lane of
    # steps between the left ones
    wins = []
    plasters = (HT["plaster"], 0xE2D4B4, HT["plaster"], 0xD8D6C6, 0xE0D0C6, HT["plaster"], 0xE2D4B4, 0xD8D6C6)
    for k, (x, w, h1, h2, rh, roof) in enumerate(((-232, 62, 30, 26, 28, HT["roof"]), (-166, 40, 44, 38, 30, HT["slate"]),
                                                  (8, 68, 30, 26, 26, HT["roof"]), (420, 62, 32, 28, 30, HT["roof"]))):
        win, chim = kit.timber_house(pt, x, 110, 44, w, 30, h1, h2, rh, plaster=plasters[k], timber=HT["timber"], roof=roof, base=HT["stone_dk"],
                                     dark=HT["dark"], jetty=1.6, chimney=HT["brick"] if k % 3 == 0 else None, seed=70 + k, along_x=k % 2 == 0,
                                     courses=2 if k % 2 == 0 else None)
        if k % 2 == 0:
            wins.append(win)
        if chim:
            st.amb("emit", "bd.puff", chim, rate=0.5, speed=9, scale=0.9, tint=0xE4E2DC, alpha=0.38, life=2800, drift=6)
    # the stepped lane (job 6, item 56: a head-on stair read as a stack of plates climbing into the water): a flight
    # climbing across the view from the quay to a landing, on a solid masonry flank with a parapet and a handrail, and
    # an arch at the top where the lane runs on into the town
    gsd = pt.g(HT["stone_dk"], outline=0.4)
    x0, x1, zt = -144.0, -66.0, 82.0
    n = 12
    prof = [(x0, 44.0)]
    for i in range(n):
        xa = x0 + (x1 - x0) * i / n
        xb = x0 + (x1 - x0) * (i + 1) / n
        zz = 44.0 + (zt - 44.0) * (i + 1) / n
        prof += [(xa, zz), (xb, zz)]
    for i in range(n):
        q = prof[1 + 2 * i:3 + 2 * i]
        gsd.slab([(q[0][0], 44.0), (q[1][0], 44.0), (q[1][0], q[1][1]), (q[0][0], q[0][1])], 104, 24)
    gq.slab([(x1, 44.0), (-28.0, 44.0), (-28.0, zt), (x1, zt)], 104, 24)
    # the parapet on the flight's camera side, following its slope, and the handrail over it
    gq.slab([(x0 - 2, 44.0), (x1, zt - 6), (x1, zt + 4), (x0 - 2, 52.0)], 90.5, 3.0)
    gq2.slab([(x0 - 2, 52.0), (x1, zt + 4), (x1, zt + 5.4), (x0 - 2, 53.4)], 90.0, 3.6)
    gw_ = pt.g(HT["wood_dk"], outline=0.3)
    for t in (0.0, 0.5, 1.0):
        px_, pz_ = x0 + (x1 - x0) * t, 53.4 + (zt + 5.4 - 53.4) * t
        gw_.capsule((px_, 90, pz_), (px_, 90, pz_ + 10), 0.6)
    gw_.capsule((x0, 90, 63.4), (x1, 90, zt + 15.4), 0.7)
    # the arch at the landing: a stone wall between the houses with a round-headed opening, the lane's light beyond
    gq.slab([(-74, zt), (-28, zt), (-28, zt + 34), (-74, zt + 34)], 116, 6)
    pts_ = [(-60 + 9 * math.cos(math.pi * k / 8), zt + 16 + 9 * math.sin(math.pi * k / 8)) for k in range(9)]
    pt.g(HT["dark"], outline=0.0, highlight=False).slab([(-69, zt), (-51, zt)] + pts_, 112.5, 0.6)
    gq2.slab([(-74, zt + 34), (-28, zt + 34), (-28, zt + 36.4), (-74, zt + 36.4)], 115.5, 7.4)
    kit.note_base("house", -105, 104, 44, 60, top=44)
    # the stone warehouse (x 104): a tall crow-stepped store in dressed stone with a loading door stack and a hoist beam
    win = kit.stepped_gable_house(pt, 104, 112, 44, 66, 84, steps=4, brick=HT["stone"], brick_dk=HT["stone_dk"], trim=HT["plaster"],
                                  dark=HT["dark"], hoist=True)
    if win:
        wins.append(win)
    # the tavern (x 190): low, wide and thatched, with a hanging sign
    # (item 56 review round 1 #3b: its thatch read as one flat pale band) a hipped tile roof in roof3's values: the front
    # plane, the two hips a value lighter and darker, a dark eave and the ridge (square to the quay, like its neighbours)
    win, _ = kit.timber_house(pt, 192, 104, 44, 78, 30, 24, 18, 0.4, plaster=0xE2D4B4, timber=HT["timber"], roof=0x9E8A6A, base=HT["stone_dk"],
                              dark=HT["dark"], jetty=1.2, thatch=False, chimney=None, seed=79)
    kit.roof3(pt, 0x9E8A6A, 192, 103.4, 44 + 24 + 18 - 0.4, 79.2, 32.4, 24, kind="hip", oh=1.4, courses=2, outline=0.5)
    pt.g(HT["wood_dk"], outline=0.3).capsule((230, 86, 70), (244, 86, 70), 0.8)
    pt.g(HT["wine"], outline=0.3).slab([(238, 68), (246, 68), (246, 60), (238, 60)], 86, 0.8)
    st.light(win, 4)
    # 2. the harbour basin behind the quay, the cog moored in it and the crane loading her
    box(pt.g(HT["sea"], finish="gloss", outline=0.0), (520, 184, 33), (620, 40, 3), p=6, cuts=2)
    cx, cy, cz = HT_COG
    _ht_cog(pt, cx, cy, cz)
    st.mark("cog", "near", (cx - 80, cy - 20, cz), (cx + 88, cy + 20, cz + 48))      # her hull and castles (the rigging is open)
    gdk = pt.g(HT["dark"], outline=0.0)
    for (fx_, tx_) in ((600, cx - 70), (868, cx + 76)):     # her mooring lines to the quay's bollards
        cyl(pt.g(HT["stone_dk"], outline=0.3), (fx_, 140, 44), (fx_, 140, 50), 2.4, bevel=0.5, segs=10)
        gdk.capsule((fx_, 140, 49), (tx_, cy - 14, cz + 26), 0.45)
    _ht_crane(pt, 560, 112, 44, (cx - 34, cy - 6, cz + 98))
    gbr, gcr = pt.g(HT["wood"], finish="matte", outline=0.4), pt.g(HT["wood_dk"], outline=0.4)
    for (x, y, z) in ((268, 60, 44), (282, 62, 44), (275, 60, 58), (636, 58, 44), (650, 62, 44)):
        cyl(gbr, (x, y, z), (x, y, z + 13), 6.0, bevel=0.8, segs=14)
    for (x, s_) in ((310, 1.0), (326, 0.8), (700, 0.9)):
        box(gcr, (x, 64, 44 + 9 * s_), (9 * s_, 9 * s_, 9 * s_), p=5, cuts=1)
    gn = pt.g(0x57544A, outline=0.2)
    for k in range(3):
        gn.capsule((350 + k * 26, 70, 44), (350 + k * 26, 70, 80), 0.7)
    gn.slab([(350, 78), (402, 78), (398, 56), (354, 56)], 70.6, 0.4)
    # lanterns on posts along the quay (lit at night)
    gla = pt.g(HT["lamp"], outline=0.3)
    for x in (-120, 230, 520, 940):
        gla.capsule((x, 46, 44), (x, 46, 86), 0.9)
        box(gla, (x, 46, 89), (2.6, 2.6, 3.2), p=5, cuts=1)
        st.light((x, 43, 89), 5)
    # 3. the windmill on the town wall's last bastion (x 1010), its sails clear of the cog's rigging
    mx, my, mz, mh, mr = HT_MILL
    gb1, gb2 = pt.g(HT["stone"], outline=0.4), pt.g(HT["stone_dk"], outline=0.3)
    box(gb1, (mx, my + 6, (30 + mz) / 2), (44, 44, (mz - 30) / 2), p=8, cuts=1, rot=(0, 0, 45), taper=(1.08, 1.0))
    box(gb2, (mx, my + 6, mz + 0.6), (46, 46, 1.2), p=6, cuts=1, rot=(0, 0, 45))
    box(pt.g(HT["grass"], outline=0.0), (mx, my + 6, mz + 1.6), (42, 42, 1.0), p=5, cuts=1, rot=(0, 0, 45))
    box(gb1, (mx - 100, my + 30, (30 + mz - 6) / 2), (50, 8, (mz - 36) / 2), p=8, cuts=1, rot=(0, 0, -8))   # the curtain wall back into town
    kit.note_base("house", mx, my, 30, 60, top=mz)
    _, mwin = kit.windmill_tower(pt, mx, my, mz + 2, mh, mr, body=HT["plaster_dk"], body_dk=HT["stone_dk"], cap=HT["slate_dk"], trim=HT["plaster"],
                                   dark=HT["dark"], octagon=False, sun=True)
    wins.append(mwin)
    # 4. on the shingle: the fishmonger's stall (an awning on poles over a counter of fish), boats drawn up with their
    # oars, a net spread to dry, and the tall tarred net sheds
    sx, sy, szs = 1176.0, 70.0, (gG.z(1176, 70) or 44.0) - 0.6
    gp = pt.g(HT["wood_dk"], outline=0.3)
    for (dx, dy, hh) in ((-26, -10, 30), (26, -10, 30), (-26, 12, 36), (26, 12, 36)):
        gp.capsule((sx + dx, sy + dy, szs), (sx + dx, sy + dy, szs + hh), 0.9)
    pt.g(HT["wine"], outline=0.4).slab([(sx - 30, szs + 30), (sx + 30, szs + 30), (sx + 30, szs + 37), (sx - 30, szs + 37)], sy + 1, 26,
                                       rot=(-14, 0, 0), origin=(sx, sy + 1, szs + 33))
    for k in range(6):                         # the awning's scalloped edge
        pt.g(HT["plaster"], outline=0.0).blob((sx - 25 + k * 10, sy - 12.4, szs + 28.6), (4.4, 0.4, 2.2), p=2.0, cuts=1)
    box(pt.g(HT["wood"], outline=0.4), (sx, sy - 2, szs + 7), (24, 7, 7), p=6, cuts=1)
    # (item 56 review round 1 nit: a row of identical white ovals at even steps) the catch laid out unevenly: herring,
    # a couple of big cod, a flatfish, and two baskets of fish at the counter's ends
    gfs = (pt.g(HT["fish"], outline=0.2), pt.g(0x9AA6A6, outline=0.2), pt.g(0xB69A78, outline=0.2))
    fx = sx - 21.0
    while fx < sx + 12:
        kind = rnd.choice((0, 0, 0, 1, 2))
        L = (2.0, 3.6, 3.0)[kind] * rnd.uniform(0.85, 1.15)
        gfs[kind].blob((fx + L, sy - 6 + rnd.uniform(-1.2, 1.2), szs + 14.6), (L, (1.0, 1.4, 2.0)[kind], 0.8), p=2.0, cuts=1,
                       rot=(0, rnd.uniform(-25, 25), rnd.uniform(-30, 30)))
        fx += 2 * L + rnd.uniform(0.2, 2.6)
    gbk = pt.g(0x8E7452, outline=0.3)
    for (bxk, r_) in ((sx + 18, 4.4), (sx - 31, 3.8)):
        cyl(gbk, (bxk, sy - 9, szs), (bxk, sy - 9, szs + 6), r_ * 0.86, r_, bevel=0.5, segs=12)
        for k in range(4):
            gfs[k % 2].blob((bxk - r_ * 0.5 + k * r_ * 0.33, sy - 9 + (k % 2), szs + 6.4), (1.6, 0.9, 0.7), p=2.0, cuts=1, rot=(0, 0, k * 40))
    cyl(pt.g(HT["wood"], finish="matte", outline=0.3), (sx + 34, sy - 6, szs), (sx + 34, sy - 6, szs + 8), 5.0, bevel=0.6, segs=12)
    kit.note_base("house", sx, sy, szs, 50, top=szs)
    for (bx, by, L, fl) in ((1276.0, 62.0, 58.0, False), (1356.0, 78.0, 48.0, True)):
        _ht_boat(pt, bx, by, (gG.z(bx, by) or 40.0) + 1.0, L, s=1.0, flip=fl)
    # (item 56 review round 1 #4: a dark solid rectangle on two legs read as a blackboard) a net hung to dry over a pole
    # rail: thin threads you see the shingle through, sagging in a loop between each pair of poles, a line of corks
    # along its foot
    gpo_, gnet, gcork = pt.g(HT["wood_dk"], outline=0.3), pt.g(0x5A574C, outline=0.0, highlight=False), pt.g(0xB8925E, outline=0.2)
    poles = (1222.0, 1248.0, 1276.0, 1300.0)
    zr = max((gG.z(px_, 104) or 40.0) for px_ in poles) + 26.0
    for px_ in poles:
        gpo_.capsule((px_, 105, (gG.z(px_, 104) or 40.0) - 1), (px_, 105, zr + 1.6), 0.7)
    gpo_.capsule((poles[0] - 2, 104.4, zr), (poles[-1] + 2, 104.4, zr), 0.6)

    def foot_(x):
        for a_, b_ in zip(poles, poles[1:]):
            if a_ <= x <= b_:
                u = (x - a_) / (b_ - a_)
                return zr - 10.0 - 8.0 * math.sin(math.pi * u)
        return zr - 10.0

    x = poles[0]
    while x <= poles[-1] + 1e-6:                  # the threads hanging from the rail
        gnet.capsule((x, 103.6, zr - 0.4), (x, 103.6, foot_(x)), 0.22)
        x += 2.4
    for f in (0.3, 0.55, 0.8, 1.0):               # the meshes' rows, sagging with the foot
        xs_ = [poles[0] + k * 2.0 for k in range(int((poles[-1] - poles[0]) / 2.0) + 1)]
        for xa_, xb_ in zip(xs_, xs_[1:]):
            gnet.capsule((xa_, 103.5, zr - (zr - foot_(xa_)) * f), (xb_, 103.5, zr - (zr - foot_(xb_)) * f), 0.2)
    x = poles[0] + 2.0
    while x < poles[-1]:
        gcork.blob((x, 103.2, foot_(x) - 0.6), (1.2, 0.8, 0.9), p=2.0, cuts=1)
        x += 5.0
    gsd2, gsdr = pt.g(HT["tar"], outline=0.4), pt.g(HT["wood_dk"], outline=0.3)
    for (nx, nw, nh) in ((1412.0, 22.0, 58.0), (1444.0, 18.0, 48.0)):
        nz = (gG.z(nx, 120) or 40.0) - 1.0
        box(gsd2, (nx, 120, nz + nh / 2), (nw / 2, 12, nh / 2), p=8, cuts=1)
        for k in range(3):
            box(gsdr, (nx - nw / 2 + 3 + k * (nw - 6) / 2, 107.6, nz + nh / 2), (0.4, 0.4, nh / 2), p=4, cuts=1)
        box(pt.g(HT["dark"], outline=0.0, highlight=False), (nx, 107.4, nz + nh * 0.55), (3.2, 0.4, 5), p=6, cuts=1)
        kit.roof3(pt, HT["tar"], nx, 120, nz + nh, 26, nw + 2, 14, kind="gable", yaw=90.0, oh=1.2, courses=0, outline=0.4)
        kit.note_base("house", nx, 120, nz, nw, top=nz)
    for w in wins[:4]:
        st.light(w, 4)
    pt.flush(st)


def ht_props():
    mx, my, mz, mh, mr = HT_MILL
    hub = _scr_m(kit.windmill_hub(mx, my, mz + 2, mh, mr), HT_MID_E)
    cogs = [_scr_m((x, y, HT_SEA_Z - 2), HT_FAR_E) for (x, y) in HT_COGS]
    cx, cy, cz = HT_COG
    pen = _scr_m((cx + 6, cy - 3, cz + 184), HT_MID_E)
    gull = fauna.bird_v(body="#EEEAE2", wing="#D6D2C8", tip="#55504C", span=27, size=1.0)   # world wave B: the gull-wing M
    ring = [[i * 2, round(560 + 90 * math.cos(math.pi * i / 3)), round(-248 + 14 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    inbound_y = _scr_m((0, 560, HT_SEA_Z - 2), HT_FAR_E)[1]
    plist = [
        Prop("sails", "mid", fauna.windmill_sails(sail="#E6DECC", frame="#5E4C3E", length=44, width=9), [{"s": {"r": -22.5 * f}} for f in range(4)],
             (106, 54, 54), hub[1]),
        Prop("pen", "mid", lambda rig: _pennant(rig, length=26.0, width=5.6, pole=4.0), [{f"p{f}": {"show": True}} for f in range(4)], (32, 14, 2),
             pen[1]),
        Prop("cog", "far", fauna.cog(size=1.0, sail_set=False), [{}], (60, 60, 3), cogs[0][1]),
        Prop("cogb", "far", fauna.cog(size=0.8, hull="#6A5646", stripe="#5E6A72", sail_set=False), [{}], (50, 50, 3), cogs[1][1]),
        Prop("inb", "far", fauna.cog(size=1.1), [{}], (64, 64, 3), inbound_y),
        Prop("gull", "far", gull, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
    ]
    sprites = [
        {"kind": "loop", "layer": "mid", "frames": [f"sails_{i}" for i in range(4)], "fps": 3, "at": hub},
        {"kind": "loop", "layer": "mid", "frames": [f"pen_{i}" for i in range(4)], "fps": 5, "at": pen},
        {"kind": "bob", "layer": "far", "frames": ["cog_0"], "at": cogs[0], "amp": [0.4, 1.0], "periodS": 4.8, "tilt": 1.6},
        {"kind": "bob", "layer": "far", "frames": ["cogb_0"], "at": cogs[1], "amp": [0.4, 0.9], "periodS": 5.6, "tilt": 1.4},
        # a cog standing in from the sea under full sail toward the harbour mouth (past the harbour light, outside the mole)
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 120,
         "keys": [[0, 1520, inbound_y, 0], [4, 1500, inbound_y, 1], [96, 1330, inbound_y + 4, 1], [100, 1322, inbound_y + 4, 0], [120, 1322, inbound_y + 4, 0]],
         "group": [{"frames": ["inb_0"]}]},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 13, "keys": ring,
         "group": [{"frames": ["gull_4", "gull_4", "gull_0", "gull_1", "gull_2", "gull_3"]}, {"frames": ["gull_4", "gull_0", "gull_1", "gull_2"], "dx": -22, "dy": 8, "phase": 2}]},
    ]
    return plist, sprites


def _scr_m(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


SCENES = {
    "classic": Scene("medieval", "classic", CH_PAL, ch_far, ch_mid, back=ch_back, sky=CH_SKY, props=ch_props,
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                     # (job 6, item 56) the value ladder: the far strip lighter and cooler toward the rear downs, clear at its
                     # front (the castle's hill); the near bank at full value; the sky and the light on the downs painted
                     look={"back": (0.28, 0.3, 0.42), "far": (0.1, 0.2, 0.04), "mid": (0.02, 0.0, 0.0)},
                     paint={"back": ch_sky, "far": ch_far_paint, "mid": ch_mid_paint},
                     quality={"far": 80, "mid": 80}),
    "misty_moor": Scene("medieval", "misty_moor", MM_PAL, mm_far, mm_mid, back=mm_back, sky=MM_SKY, props=mm_props,
                        hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                        # a grey day with clear air between the fog banks: a little less haze on the far moor (job 5: less still)
                        look={"far": (0.12, 0.05, 0.12)},
                        paint={"back": mm_sky, "far": mm_far_paint, "mid": mm_mid_paint}),
    "harbour_town": Scene("medieval", "harbour_town", HT_PAL, ht_far, ht_mid, back=ht_back, sky=HT_SKY, props=ht_props,
                          hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                          # (job 6, item 56) the sky painted; the far strip a touch lighter toward the far shore
                          look={"back": (0.28, 0.3, 0.42), "far": (0.12, 0.08, 0.06)},
                          paint={"back": ht_sky}),
}
