"""Modern scenes.

Classic "City Skyline" (format 2, round 3): a dense mid-century skyline across a grey river under a pale
sky. Back: low blue-grey hills. Far: the river opening into a bay on the right under a suspension bridge,
the city on the far bank (setback towers with window bays, the Art Deco spire tower, brick warehouses with
rooftop water towers), the radio mast. Mid: the near bank (a paved quay with a railing and lamp posts),
warehouses with water towers on their roofs, a freight siding with standing wagons, telegraph poles along
the line. Ambient: a tug working up the river, cars and a bus over the bridge, a freight train along the
bank every minute, pigeons, chimney smoke; windows, the mast's beacon, the lamps and the bridge lights glow
under night skies.

"Desert Airbase" (format 2, round 2, reworked in round 3; Rare, Time Capsule; a set with Desert Bunker): a
desert airfield under a hot, pale sky. Back: buttes on the horizon. Far: buttes with real strata, gullies,
cap rock and talus behind an airfield on a rise: the runway with its lights, quonset hangars, a control
tower with a glazed cab and a beacon, a radar dish on a lattice mast, fuel tanks and parked planes. Mid:
sand and scrub, a sandbag emplacement, a parked transport, fuel trucks and a jeep, oil drums and crates, a
radio shack, a windsock, a big hangar with a transport nosing out of its door, a water tower, the
perimeter fence. Ambient: the radar dish turns, the windsock flutters, a transport taxis and takes off
every 45 s, vultures circle, dust drifts; the runway lights, the tower's cab and the hangar lamps glow
under night skies.

Palette (PLAN 2b): sand #CDB88A, khaki #B8A67A, gunmetal #3A3F45; planes and vehicles stay muted olive
and grey (no team colours).

"Monsoon River" (format 2, round 3; Epic, Wardrobe Crate; a set with Jungle Outpost): a misty jungle
river with waterfalls in a humid haze. Back: misty jungle ridges. Far: jungle walls under a dense
canopy, two waterfalls between mossy rock
cliffs (a pool and spray at their feet), the rope bridge across the gorge above the great fall
(the signature), a stepped temple ruin overgrown on the hill, palms, the river. Mid: the river (muddy
grey-green, low saturation) behind a mossy bank, a stilt village of varied huts with thatched A-frame roofs
joined by a walkway, a lookout tower, a dock and canoes, palms, big-leaved plants, broad trees. Ambient: a river patrol boat runs up the river every 50
s, the waterfalls' sheen, a mist bank drifts, birds; the stilt huts' lanterns and the temple's fire glow
under night skies.

Palette (PLAN 2b): jungle #4F7A4A, mud #7A6A52, mist #D8DCD4.
"""
import math
import random

from ageborn_art.geometry import Geo

from world.scenes import fauna, kit
from world.scenes.common import PaintedProp, Prop, Scene, box, cyl, mixc, ridge, rock, soft_blob
from world.scenes.kit import Parts

# -- City Skyline (the classic; job 6, item 56) -------------------------------------------------------
# A river city of the 1950s in the late afternoon, lit from the upper left. The hero is the Art Deco tower downtown, the
# darkest and tallest form, standing against the brightest cloud. Every block of the city shares one street grid (one
# yaw), so the left side of each building catches the sun. Districts, left to right: the old wharves and the power
# station's stacks, the park, downtown (the civic hall, a stepped tower, the Deco tower, a slab, the church), the bridge's
# anchorage at the end of the quay, the suspension bridge over the bay to the wooded bluff on the right.
CS_PAL = dict(skyTop=0x7E9CBC, skyBottom=0xEAE2D2, light=0xFFF2DC, far=0x9A9890, mid=0x76786C, near=0x55574E)
CS = dict(
    stone=0xC4BCA8, stone_dk=0xA8A090, tan=0xC2AE84, tan_dk=0xA0906C, grey=0xA6A49C, grey_dk=0x86847E, cream=0xE2D8C2,
    glass=0x4E5460, roof=0x666870, brick=0x8E604E, brick_dk=0x6E4A3E, olive=0x5E6448, olive_dk=0x4A503A, khaki=0xB8A67A,
    gunmetal=0x3A3F45, water=0xA4B0B2, water_hi=0xCED6D4, water_dk=0x8A9898, quay=0xB0AA9C, quay_dk=0x8E887C, grass=0x7A865E,
    grass_dk=0x63704C, tree=0x5E7050, tree_dk=0x4C5C42, rail=0x4A4642, sleeper=0x6A5A4C, wood=0x7A6450, dark=0x3A3E44,
    hill=0x8E9A88, hill_dk=0x7A8878, patina=0x7E9A86, slate=0x5E6066, deco=0x4E4A50, deco_pier=0x66606A, deco_trim=0xD8CCB0,
    pave=0x8A867C, verge=0x5E6A48, verge_lt=0x6E7A54, bark=0x5A4A3C,
)
CS_SKY = {"top": "#7E9CBC", "bottom": "#EAE2D2", "horizon": "#F2EADA", "cloudTint": "#FBF6EC", "celestial": "none",
          "sunAt": [180, -540, 36], "clouds": 0.0}
CS_FAR_E = math.radians(8.0)
CS_MID_E = math.radians(12.0)
CS_RIVER_Z = 40.0                 # the river (lifted, like Treasure Cove's sea, so it shows over the mid strip)
CS_BANK_Z = 54.0                  # the city's bank (the quay's top)
CS_QUAY_Y = 566.0                 # the city's quay wall (far)
CS_GRID = 9.0                     # the street grid's turn: every block turns alike, its sunward side showing
CS_HERO = (430.0, 668.0)          # the Art Deco tower (far): x, y
CS_BRIDGE = (790.0, 1500.0, 470.0, 70.0, 80.0)   # x0 (the anchorage), x1, y, deck z, tower height (far)
CS_TRAIN_Y = -40.0                # the freight line along the bank (mid, screen lu)
CS_PIGEONS = (300.0, -190.0)      # the pigeons' ring (mid, screen lu)
CS_TUG_Y = 506.0                  # the tug's line on the river, along the city's quay (far, depth)


def _cs_wave(x, seed, amps=((0.0061, 1.0), (0.0137, 0.5), (0.031, 0.22))):
    """A smooth seeded profile in -1..1 along x (hill crests, a ground's swell)."""
    r = random.Random(seed)
    return sum(a * math.sin(x * f * r.uniform(0.8, 1.25) + r.uniform(0, 6.28)) for f, a in amps) / sum(a for _, a in amps)


def cs_back(st, P):
    """(job 6, item 56: the hills were round cushions) two wooded ridges beyond the city, one sheet each, with a shoulder
    and a saddle in each crest line; the farther one paler. Lowest behind the downtown, so the towers stand on sky."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    for (y0, y1, zf, H, seed, col, t, dip) in ((1560, 1760, 64, 120, 5, CS["hill"], 0.34, 0.4), (1380, 1540, 56, 70, 9, CS["hill_dk"], 0.24, 0.55)):
        g = pt.g(hz(col, t), outline=0.0)

        def fz(x, y, y0=y0, y1=y1, zf=zf, H=H, seed=seed, dip=dip):
            u = (y - y0) / (y1 - y0)
            crest = math.sin(math.pi * min(1.0, u / 0.8)) if u < 0.8 else math.cos((u - 0.8) / 0.2 * math.pi / 2)
            # the downtown's saddle (x 240-760) and the bluffs at the ends
            low = 1.0 - dip * math.exp(-((x - 480) / 300) ** 2)
            hh = H * low * (0.62 + 0.38 * _cs_wave(x, seed))
            return zf + hh * max(0.0, crest)
        kit.terrain(g, -300, 1500, y0, y1, fz, step_x=12, step_y=10, skirt=40)
    pt.flush(st)


def _cs_quads(g, x, y, z, yaw, face, rects, off=0.35):
    """Flat window panes on one face of a block turned by `yaw`: `face` ("front", at local y = -d/2; or "left", at local
    x = -w/2) with its offset, `rects` (u0, z0, u1, z1) along the face (u: local x on the front, local y on the left)."""
    from mathutils import Matrix
    side, at = face
    verts, faces = [], []
    for (u0, z0, u1, z1) in rects:
        n = len(verts)
        if side == "front":
            verts += [(u0, at - off, z0), (u1, at - off, z0), (u1, at - off, z1), (u0, at - off, z1)]
        else:
            verts += [(at - off, u1, z0), (at - off, u0, z0), (at - off, u0, z1), (at - off, u1, z1)]
        faces.append([n, n + 1, n + 2, n + 3])
    if faces:
        g._add(verts, faces, Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z"), smooth=False)


def _cs_block(pt, x, y, z, w, d, h, wall, win, yaw=CS_GRID, kind="punched", trim=None, k=(1.12, 1.0, 0.78), outline=0.35, seed=0, side_wins=True):
    """One crisp block in three values (the sunward side lit) with its windows: `kind` "punched" (a grid of small panes:
    tenements, offices), "piers" (tall dark bays between pale piers: the Deco and stepped towers), "ribbon" (long
    horizontal bands: the slab), "loft" (big arched-top factory panes in a few rows), or None. A cornice in `trim`."""
    rnd = random.Random(seed)
    kit.faceted_box(pt, wall, (x, y, z + h / 2), (w / 2, d / 2, h / 2), yaw=yaw, outline=outline, k=k)
    gw = pt.g(win, outline=0.0, highlight=False)
    fr, lf = [], []
    if kind == "punched":
        cols = max(2, int(w / 5.2))
        rows = max(1, int((h - 4) / 5.0))
        bw = w / cols
        for r in range(rows):
            for c in range(cols):
                if rnd.random() < 0.06:
                    continue
                u = -w / 2 + bw * (c + 0.5)
                zz = 3.0 + r * (h - 5) / rows
                fr.append((u - bw * 0.22, zz, u + bw * 0.22, zz + 2.4))
        if side_wins:
            for r in range(rows):
                for c in range(max(1, int(d / 6.5))):
                    u = -d / 2 + 4 + c * 6.5
                    zz = 3.0 + r * (h - 5) / rows
                    lf.append((u - 1.0, zz, u + 1.0, zz + 2.4))
    elif kind == "piers":
        cols = max(3, int(w / 4.6))
        bw = w / cols
        for c in range(cols):
            u = -w / 2 + bw * (c + 0.5)
            fr.append((u - bw * 0.27, 2.2, u + bw * 0.27, h - 2.6))
        if side_wins:
            for c in range(max(2, int(d / 5.0))):
                u = -d / 2 + 2.5 + c * 5.0
                lf.append((u - 1.0, 2.2, u + 1.0, h - 2.6))
    elif kind == "ribbon":
        rows = max(2, int((h - 4) / 4.2))
        for r in range(rows):
            zz = 2.6 + r * (h - 4) / rows
            fr.append((-w / 2 + 1.4, zz, w / 2 - 1.4, zz + 1.9))
            if side_wins:
                lf.append((-d / 2 + 1.4, zz, d / 2 - 1.4, zz + 1.9))
    elif kind == "loft":
        cols = max(2, int(w / 8.0))
        rows = max(1, int(h / 11.0))
        bw = w / cols
        for r in range(rows):
            for c in range(cols):
                u = -w / 2 + bw * (c + 0.5)
                zz = 2.6 + r * h / rows
                fr.append((u - bw * 0.28, zz, u + bw * 0.28, zz + h / rows * 0.58))
    _cs_quads(gw, x, y, z, yaw, ("front", -d / 2), fr)
    if lf:
        _cs_quads(pt.g(mixc(win, wall, 0.35), outline=0.0, highlight=False), x, y, z, yaw, ("left", -w / 2), lf)
    if trim is not None:
        kit.faceted_box(pt, trim, (x, y, z + h - 0.5), (w / 2 + 0.5, d / 2 + 0.5, 0.6), yaw=yaw, outline=0.2, k=k)
    kit.note_building(x, y, z, w, d, yaw)
    from world.scenes.kit import _at
    return _at(x, y, rnd.uniform(-0.3, 0.3) * w, -d / 2 - 0.6, yaw) + (z + h * rnd.uniform(0.3, 0.7),)


def _cs_saw(pt, color, x, y, z, w, d, n, rise, yaw=CS_GRID):
    """A sawtooth roof over a w x d block turned by `yaw`: `n` teeth, each a sloping plane rising to the right and a steep
    glazed face (the north lights), in three values by where they turn."""
    verts, faces = [], []
    tw = w / n
    for k in range(n):
        x0 = -w / 2 + tw * k
        b = len(verts)
        verts += [(x0, -d / 2, 0), (x0 + tw, -d / 2, 0), (x0 + tw, -d / 2, rise), (x0, d / 2, 0), (x0 + tw, d / 2, 0), (x0 + tw, d / 2, rise)]
        faces += [[b, b + 1, b + 2], [b + 5, b + 4, b + 3], [b, b + 2, b + 5, b + 3], [b + 1, b + 4, b + 5, b + 2]]
    from mathutils import Matrix
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z")
    kit.faceted(pt, color, verts, faces, m, outline=0.45, highlight=False)
    gl = pt.g(0x40464E, outline=0.0, highlight=False)
    for k in range(n):
        xr = -w / 2 + tw * (k + 1) + 0.35
        gl._add([(xr, -d / 2 + 1, 1.2), (xr, d / 2 - 1, 1.2), (xr, d / 2 - 1, rise - 1.6), (xr, -d / 2 + 1, rise - 1.6)], [[0, 1, 2, 3]], m, smooth=False)


def _cs_deco(pt, st, x, y, z, s=1.0):
    """The hero (job 6, item 56): an Art Deco tower of the city's boom. A two-storey podium with a tall entrance, the
    shaft in dark stone between paler piers, three setbacks each with a cream band, a crown of stepped fins and a
    sunburst of ribs, a needle mast with the aircraft light. Returns its window points."""
    hz = CS_GRID
    lights = []
    lights.append(_cs_block(pt, x, y, z, 66 * s, 44 * s, 22 * s, CS["deco_pier"], CS["glass"], yaw=hz, kind="piers", trim=CS["deco_trim"], seed=71))
    zz = z + 22 * s
    for (w, d, h) in ((46, 32, 98), (38, 26, 28), (30, 21, 20), (22, 16, 13)):
        w, d, h = w * s, d * s, h * s
        p = _cs_block(pt, x, y, zz, w, d, h, CS["deco"], 0x2E3038, yaw=hz, kind="piers", trim=CS["deco_trim"], seed=72 + int(h))
        if h > 90:
            lights.append(p)
        zz += h
    # the crown: stepped fins at the corners, then the sunburst's ribs over the top block
    gt = CS["deco_trim"]
    for k in range(3):
        kit.faceted_box(pt, gt, (x, y, zz + 1.6 + k * 3.2), ((15 - 4 * k) * s, (11 - 3 * k) * s, 1.6), yaw=hz, outline=0.25)
    gr = pt.g(mixc(gt, CS["deco"], 0.25), outline=0.0, highlight=False)
    for k in range(7):
        a = math.radians(-60 + 20 * k)
        gr.capsule((x + math.sin(a) * 3 * s, y - 9 * s, zz + 10), (x + math.sin(a) * 9 * s, y - 9 * s, zz + 10 + math.cos(a) * 7 * s), 0.45)
    zz += 10
    # (REVIEW round 1, item 1: the needle touched the war-progress bar at the phone views; shortened from 53 lu to 18, the shaft lowered 30, the setbacks 9)
    # (REVIEW round 2, item 1: the strip's highest point is always fitted 6 lu under the HUD (backdropView bandFit), so
    # lowering the tower cannot move its tip; the aircraft light moves off the tip onto the crown's lantern, 12 lu
    # lower, and the needle is a thin unlit pin above it: the bright point now ends ~18 lu under the bar)
    pt.g(gt, outline=0.3).lathe([(0.01, 0), (2.2 * s, 0), (0.7 * s, 6 * s), (0.22, 11 * s), (0.01, 12 * s)], (x, y, zz), (x, y, zz + 12 * s), segs=8)
    top = (x, y, zz + 12 * s)
    pt.g(CS["deco_trim"], outline=0.25).sphere((x, y - 1.2 * s, zz + 1.6), 1.6 * s, cuts=2)
    st.amb("blink", "bd.light", (x, y - 2.6 * s, zz + 1.6), "far", period=1600, tint=0xF06A9A)
    st.mark("deco tower", "landmark", (x - 34 * s, y - 22 * s, z), (x + 34 * s, y + 22 * s, top[2]))
    return lights, top


def _cs_tree(gl, gd, gb, x, y, z, h, seed, kind="plane"):
    """(REVIEW round 1, item 3: the kit's ball-lobe crowns read as two copies of one bush of balls) City Skyline's own
    street trees. "plane": a London plane, its trunk forking low into three limbs that carry a broad, broken crown of
    flattened leaf masses at several heights, sky showing between them and the limbs visible in the gaps, pruned to a
    street crown (narrower than it is tall, so it never reads as an acacia beside the rain tree). "street": a
    younger, narrower street tree, its crown an upright oval of fewer masses. The masses lit on the sun's side (upper
    left) take the light group, the rest the dark."""
    from world.common import rock
    rnd = random.Random(seed)
    kit.note_base("tree:" + kind, x, y, z, h)
    if kind == "plane":
        fork = z + h * rnd.uniform(0.3, 0.36)
        gb.capsule((x, y, z - 1.0), (x + h * 0.01, y, fork), h * 0.05, h * 0.042)
        # (item 55 audit 2, art-9: the broad flat crown read as an acacia next to the rain tree) pruned to a street
        # crown: narrower and taller, its masses a little smaller
        n, spread, lo, hi, size = 9, 0.27, 0.44, 0.97, 0.18
    else:
        fork = z + h * 0.3
        gb.capsule((x, y, z - 1.0), (x, y, fork), h * 0.04, h * 0.032)
        n, spread, lo, hi, size = 6, 0.22, 0.4, 0.96, 0.18
    limbs = []
    for k in range(3 if kind == "plane" else 2):
        a = (-0.9 + 0.9 * k + rnd.uniform(-0.2, 0.2)) if kind == "plane" else (-0.4 + 0.8 * k)
        tip = (x + math.sin(a) * h * spread * 0.62, y + rnd.uniform(-2, 2), z + h * rnd.uniform(0.6, 0.72))
        gb.capsule((x, y, fork), tip, h * 0.028, h * 0.016)
        limbs.append(tip)
    for k in range(n):
        u = (k + rnd.uniform(0.1, 0.9)) / n * 2 - 1                    # across the crown, -1..1
        f = 1.0 - abs(u) ** 2.2
        zc = z + h * (lo + (hi - lo) * (f * rnd.uniform(0.7, 1.0) if kind == "plane" else rnd.uniform(0.0, 1.0) * (0.4 + 0.6 * f)))
        xc = x + u * h * spread + rnd.uniform(-0.03, 0.03) * h
        rx = h * size * rnd.uniform(0.75, 1.15) * (1.0 if kind == "plane" else 0.9)
        # (REVIEW round 2, item 2: fewer, flatter masses with ragged edges: an angular, jagged lobe and two small
        # torn tufts at its rim, in place of smooth ellipsoids stacked like a topiary)
        r = (rx, rx * rnd.uniform(0.6, 0.8), rx * rnd.uniform(0.42, 0.56))
        lit = (u < 0.15 and zc > z + h * 0.62) or rnd.random() < 0.15
        gg = gl if lit else gd
        yc = y + rnd.uniform(-3, 3)
        rock(gg, (xc, yc, zc), r, seed=seed * 13 + k, jag=0.42, p=1.6, cuts=3)
        for t in range(2):
            a_ = rnd.uniform(-1.2, 1.2) + (0 if t == 0 else math.pi)
            rr = rx * rnd.uniform(0.28, 0.4)
            rock(gg, (xc + math.cos(a_) * rx * 0.95, yc, zc + math.sin(a_) * r[2] * 0.7 - rr * 0.2), (rr, rr * 0.8, rr * 0.6),
                 seed=seed * 29 + k * 3 + t, jag=0.5, p=1.5, cuts=2)
        if kind == "plane" and k % 2 == 0:                            # a branch into the mass (seen in the gaps)
            src = limbs[min(2, int((u + 1) * 1.5))]
            gb.capsule(src, (xc, y, zc - r[2] * 0.4), h * 0.012, h * 0.008)


def _cs_clump(gl, gd, x, y, z, s, seed):
    """(REVIEW round 1, item 3: the far hills' trees read as lollipops) a small wood on the hill: two to four low leaf
    masses run together, no trunk showing at this distance."""
    from world.common import rock
    rnd = random.Random(seed)
    kit.note_base("tree:clump", x, y, z, s)
    for k in range(rnd.randint(2, 4)):
        rx = s * rnd.uniform(0.5, 0.85)
        c = (x + rnd.uniform(-0.9, 0.9) * s, y + rnd.uniform(-2, 2), z + rx * 0.35 + rnd.uniform(0, 0.4) * s)
        rock(gl if k == 0 else gd, c, (rx, rx * 0.7, rx * rnd.uniform(0.55, 0.75)), seed=seed * 7 + k, jag=0.22, p=2.0, cuts=3)


def _cs_stack(pt, x, y, z, h, r):
    """A power station's brick chimney: a tapering shaft, a dark band and a cap at the top, two iron bands."""
    gb = pt.g(CS["brick"], outline=0.35)
    cyl(gb, (x, y, z), (x, y, z + h), r, r * 0.72, bevel=0.4, segs=14)
    cyl(pt.g(CS["brick_dk"], outline=0.2), (x, y, z + h * 0.88), (x, y, z + h * 0.94), r * 0.78, bevel=0.1, segs=14)
    cyl(pt.g(CS["dark"], outline=0.2), (x, y, z + h - 1.0), (x, y, z + h + 0.6), r * 0.76, bevel=0.2, segs=14)
    for f in (0.35, 0.62):
        cyl(pt.g(CS["dark"], outline=0.0, highlight=False), (x, y, z + h * f), (x, y, z + h * f + 0.7), r * (1.0 - 0.28 * f) + 0.15, bevel=0.1, segs=14)


def cs_far(st, P):
    pt = Parts()
    rnd = random.Random(61)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    zb, zr, qy = CS_BANK_Z, CS_RIVER_Z, CS_QUAY_Y
    bx0, bx1, by, bz, bh = CS_BRIDGE
    # 1. the river, opening into the bay on the right under the bridge: the sky in it, the far bank's shadow along the quay
    # (matte: a gloss sheet renders near white at this angle and reads as ice)
    kit.faceted_box(pt, CS["water"], (600, 760, zr - 4), (1100, 480, 4), outline=0.0, k=(1.0, 1.0, 1.0), highlight=False)
    gwd = pt.g(CS["water_dk"], outline=0.0, highlight=False)
    box(gwd, (260, qy - 9, zr + 0.05), (560, 8, 0.12), p=6, cuts=1)
    gwh = pt.g(CS["water_hi"], outline=0.0, highlight=False)
    for i in range(26):
        x = rnd.uniform(-260, 1460)
        y = rnd.uniform(420, 548) if x < 790 else rnd.uniform(420, 620)
        gwh.blob((x, y, zr + 0.1), (rnd.uniform(5, 22), 0.9, 0.1), p=2.4, cuts=1)
    kit.note_water(CS["water"], ("tug",))
    # 2. the city's ground behind a stone quay wall (the wall's foot in the river, a darker course at the waterline)
    gq = pt.g(CS["grey_dk"], outline=0.0)
    gq = kit.faceted_box(pt, CS["grey_dk"], (250, 603, zb - 8), (550, 37, 8), outline=0.0, k=(1.0, 1.0, 1.0), highlight=False)   # (the quay's block)
    # (REVIEW round 1, item 2: the ground behind the city ended over the water in a straight-edged grey box) behind the
    # quay the city's ground as a sheet whose east shore recedes toward the hills in a ragged embankment, so the town
    # thins out into the bay instead of ending in a cut
    gcity = pt.g(CS["grey_dk"], outline=0.0)

    def city_z(x, y):
        shore = 800.0 - (y - 636.0) * 0.42 + 9.0 * _cs_wave(y * 1.3, 61)
        d = x - shore
        return zb - 0.4 if d < 0 else max(zr - 6.0, zb - 0.4 - d * 1.4)
    kit.terrain(gcity, -300, 830, 632, 1100, city_z, step_x=6, step_y=8, skirt=20)
    gq = list(gq) + [gcity]
    # behind the city its ground rises into the wooded foot of the hills (no flat edge, no lake behind the town)
    ghl = pt.g(hz(CS["grass_dk"], 0.34), outline=0.0)

    def hinter(x, y):
        u = (y - 1040) / 160
        e = min(1.0, max(0.0, (900 - x) / 220))          # (its right end slopes down into the bay)
        e = e * e * (3 - 2 * e)
        return (zb - 3 + 16 * u ** 1.3 * (0.8 + 0.2 * _cs_wave(x, 51)) + 3 * _cs_wave(x * 2.1, 52) * u) * e + (zr - 8) * (1 - e)
    kit.terrain(ghl, -300, 900, 1040, 1200, hinter, step_x=12, step_y=10, skirt=30)
    G = kit.Ground(*gq)
    # the wooded bluff on the right where the bridge lands, and the headland behind it across the bay
    gh, gh2 = pt.g(CS["grass"], outline=0.0), pt.g(CS["grass_dk"], outline=0.0)

    def bluff(x, y):
        u = max(0.0, 1.0 - ((x - 1500) / 190) ** 2 - ((y - 600) / 210) ** 2)
        return zr - 6 + 82 * u ** 0.7 * (0.85 + 0.15 * _cs_wave(x + y, 33))
    kit.terrain(gh, 1300, 1500, 420, 820, bluff, step_x=8, step_y=8, skirt=20)

    def head(x, y):
        # a long low headland rising to a wooded shoulder on the left, a saddle, a lower knoll toward the sea
        u = max(0.0, 1.0 - ((y - 1000) / 130) ** 2) * max(0.0, 1.0 - ((x - 1190) / 280) ** 4)
        prof = 0.7 * math.exp(-((x - 1060) / 90) ** 2) + 0.45 * math.exp(-((x - 1290) / 70) ** 2) + 0.25
        return zr - 6 + 64 * u ** 0.6 * prof * (0.85 + 0.15 * _cs_wave(x * 1.7 + y, 41))
    kit.terrain(gh2, 880, 1480, 860, 1140, head, step_x=8, step_y=10, skirt=20)
    GB = kit.Ground(gh, gh2)
    # 3. the city, district by district; rows of blocks share the grid's turn (the lint's rows) and step paler with
    # distance. Each entry: x, y, w, d, h, wall, kind, roof extra
    lights = []
    walls = {"brick": CS["brick"], "brick_dk": CS["brick_dk"], "stone": CS["stone"], "tan": CS["tan"], "grey": CS["grey"], "cream": CS["cream"]}
    # the back of the city: a few tall office towers far off, hazed toward the sky (their silhouettes, not a wall)
    for (x, w, d, h, wall, kind, haze) in ((-200, 34, 24, 96, "grey", "ribbon", 0.5), (40, 30, 22, 74, "stone", "piers", 0.52), (250, 28, 22, 110, "tan", "piers", 0.48),
                                          (600, 40, 26, 88, "grey", "ribbon", 0.5), (650, 26, 20, 64, "stone", "punched", 0.54)):
        y = 900 + rnd.uniform(-10, 10)
        z = G.at(x, y, zb)
        _cs_block(pt, x, y, z, w, d, h, hz(walls[wall], haze), hz(CS["glass"], haze * 0.9), kind=kind, trim=hz(CS["cream"], haze), outline=0.2, seed=300 + x)
    # the middle band: offices and apartment blocks of their own heights, gaps for the avenues
    for (x, w, d, h, wall, kind) in ((-150, 40, 26, 58, "tan", "punched"), (-70, 32, 24, 46, "grey", "punched"), (120, 46, 28, 52, "stone", "punched"),
                                     (205, 36, 26, 70, "grey", "piers"), (540, 34, 24, 62, "tan", "punched"), (680, 48, 28, 50, "grey", "punched")):
        y = 760 + rnd.uniform(-8, 8)
        z = G.at(x, y, zb)
        p = _cs_block(pt, x, y, z, w, d, h, hz(walls[wall], 0.24), hz(CS["glass"], 0.2), kind=kind, trim=hz(CS["cream"], 0.2), outline=0.3, seed=400 + x)
        lights.append(p)
        if kind == "punched" and h < 60:
            kit.water_tower(pt, x + w * 0.2, y, z + h, 9, 3.4, wood=hz(CS["wood"], 0.2), roof=hz(CS["roof"], 0.2), steel=hz(CS["gunmetal"], 0.2), outline=0.2)
    # downtown's front: the stepped tower (left of the hero), the slab (right), the civic hall with its dome, the church
    p = _cs_block(pt, 300, 700, zb, 40, 30, 70, CS["stone"], CS["glass"], kind="piers", trim=CS["cream"], seed=501)
    p2 = _cs_block(pt, 300, 700, zb + 70, 30, 23, 30, CS["stone"], CS["glass"], kind="piers", trim=CS["cream"], seed=502)
    _cs_block(pt, 300, 700, zb + 100, 20, 16, 14, CS["stone"], CS["glass"], kind="piers", trim=CS["cream"], seed=503)
    kit.pyramid3(pt, CS["patina"], 300, 700, zb + 114, 18, 14, oh=0.6, yaw=CS_GRID, outline=0.3)
    lights += [p, p2]
    _cs_block(pt, 560, 700, zb, 56, 20, 96, CS["cream"], 0x5A6068, kind="ribbon", trim=CS["stone"], seed=504)
    kit.faceted_box(pt, CS["grey"], (568, 702, zb + 99), (12, 7, 3), yaw=CS_GRID, outline=0.25)        # its plant room
    # the civic hall (x 150-240, nearer): a long colonnaded block under a drum and a ribbed dome
    _cs_block(pt, 186, 640, zb, 70, 30, 24, CS["cream"], 0x6A6A6E, kind="piers", trim=CS["stone"], seed=505)
    cyl(pt.g(CS["stone"], outline=0.3), (186, 640, zb + 24), (186, 640, zb + 32), 12, bevel=0.4, segs=18)
    pt.g(CS["patina"], outline=0.3).lathe([(0.01, 0), (12.6, 0), (11.0, 6), (6.8, 11.4), (2.0, 13.4), (0.01, 13.6)], (186, 640, zb + 32), (186, 640, zb + 45.6), segs=20)
    cyl(pt.g(CS["cream"], outline=0.3), (186, 640, zb + 45.4), (186, 640, zb + 50), 1.6, bevel=0.2, segs=10)
    _, cwin = kit.church(pt, 660, 640, zb, 36, 22, 44, stone=CS["stone_dk"], stone_dk=mixc(CS["stone_dk"], CS["dark"], 0.3), roof=CS["slate"],
                         spire=CS["slate"], dark=CS["dark"], yaw=CS_GRID)
    lights.append(cwin)
    # the waterfront row (on the quay, darkest of the far city, no haze): wharf sheds, warehouses, tenements, a hotel
    x = -255.0
    k = 0
    kinds = (("brick", "loft", 26, 30), ("brick_dk", "punched", 30, 22), ("tan", "punched", 34, 26), ("brick", "punched", 26, 36), ("stone", "punched", 22, 28),
             ("brick_dk", "loft", 30, 24), ("tan", "punched", 24, 40))
    while x < 760:
        wall, kind, hmin, w = kinds[(k * 3) % len(kinds)]
        w = w + rnd.uniform(-4, 10)
        h = hmin + rnd.uniform(0, 12)
        if 64 < x + w / 2 < 132 or 380 < x + w / 2 < 470:       # (the park and the hero's plaza: open to the quay)
            x += w + 6
            k += 1
            continue
        y = 606 + rnd.uniform(-3, 3)
        if x > -180 and rnd.random() < 0.22:                    # (a cross street now and then)
            x += rnd.uniform(8, 14)
        z = G.at(x + w / 2, y, zb)
        if x > 650:                                             # (the east end steps down to the wharf)
            h = 12 + (h - 12) * max(0.3, (760 - x) / 110)
        p = _cs_block(pt, x + w / 2, y, z, w, 22, h, walls[wall], 0x34363C, kind=kind, trim=mixc(CS["cream"], walls[wall], 0.3), outline=0.35, seed=600 + k)
        if k % 3 == 1:
            lights.append(p)
        if kind == "punched" and k % 4 == 2:
            kit.water_tower(pt, x + w * 0.65, y + 2, z + h, 11, 4.2, wood=CS["wood"], roof=CS["roof"], steel=CS["gunmetal"], outline=0.25)
        x += w + rnd.uniform(1, 4)
        k += 1
    # the old wharves' power station (left): its turbine hall and two stacks, one smoking
    _cs_block(pt, -150, 680, zb, 76, 36, 40, CS["brick_dk"], 0x30323A, kind="loft", trim=CS["brick"], seed=700)
    kit.roof3(pt, CS["slate"], -150, 680, zb + 40, 76, 36, 9, kind="gable", yaw=CS_GRID, oh=1.0, courses=2)
    for (sx, sh) in ((-196, 108), (-172, 100)):
        _cs_stack(pt, sx, 706, zb, sh, 5.4)
    st.amb("emit", "bd.puff", (-196, 706, zb + 112), rate=0.5, speed=8, scale=1.3, tint=0xE4E0D8, alpha=0.36, life=4600, drift=7)
    # the park on the quay (x 64-132): planes and lindens in two groups, a lawn
    gpk = pt.g(CS["grass"], outline=0.0)
    box(gpk, (98, 600, zb + 0.2), (40, 30, 0.3), p=8, cuts=1)
    gt, gt2, gtr = pt.g(CS["tree"], outline=0.3), pt.g(CS["tree_dk"], outline=0.3), pt.g(CS["bark"], outline=0.0)
    for k, (tx, ty, th, pr) in enumerate(((72, 584, 24, "plane"), (90, 600, 30, "plane"), (112, 590, 20, "street"), (128, 612, 26, "street"), (102, 624, 22, "plane"))):
        _cs_tree(gt, gt2, gtr, tx, ty, G.at(tx, ty, zb), th, 640 + k, kind=pr)
    # the hero's plaza and the hero
    box(pt.g(CS["pave"], outline=0.0), (428, 610, zb + 0.15), (40, 28, 0.25), p=8, cuts=1)
    hl, htop = _cs_deco(pt, st, CS_HERO[0], CS_HERO[1], zb, s=1.0)
    lights += hl
    # 4. the bridge: the city's anchorage at the end of the quay (a masonry block the cables run into), the approach
    # from the riverside street, the towers on caissons in the bay, the far end on the bluff
    ax = bx0
    kit.faceted_box(pt, mixc(CS["quay_dk"], CS["dark"], 0.5), (ax - 40, by + 38, (zr + zb) / 2), (46, 60, (zb - zr) / 2 + 0.5), outline=0.3)     # the mole
    gco = pt.g(mixc(CS["quay_dk"], CS["dark"], 0.75), outline=0.0, highlight=False)
    for zc_ in (zr + 4.2, zr + 7.6):                    # its coursed face
        box(gco, (ax - 40, by + 38 - 60.3, zc_), (45, 0.3, 0.35), p=6, cuts=1)
    # (REVIEW round 1, item 2) its masonry: a pale coping on top, a dark weed line at the water
    kit.faceted_box(pt, mixc(CS["quay"], CS["grey_dk"], 0.4), (ax - 40, by + 38, zb + 0.7), (45.6, 59.6, 0.4), outline=0.0)     # its paving
    kit.faceted_box(pt, CS["stone"], (ax - 40, by - 21.4, zb + 0.9), (46.8, 1.4, 0.7), outline=0.25)                          # the coping
    kit.faceted_box(pt, mixc(CS["water_dk"], CS["dark"], 0.4), (ax - 40, by + 38, zr + 0.9), (46.5, 60.5, 1.1), outline=0.0, highlight=False)
    # (REVIEW round 2, item 3) a dark wet band above the waterline, the blocks' vertical joints staggered course by course
    box(pt.g(mixc(CS["quay_dk"], CS["dark"], 0.85), outline=0.0, highlight=False), (ax - 40, by + 38 - 60.4, zr + 2.6), (45.6, 0.3, 1.0), p=6, cuts=1)
    for c_, (z0_, z1_) in enumerate(((zr + 3.6, zr + 7.6), (zr + 7.6, zb - 0.2))):
        if z1_ - z0_ < 1.0:
            continue
        jx = ax - 84 + (5.5 if c_ else 0.0)
        while jx < ax + 4:
            box(gco, (jx, by + 38 - 60.4, (z0_ + z1_) / 2), (0.25, 0.3, (z1_ - z0_) / 2 - 0.2), p=6, cuts=1)
            jx += 11.0
    kit.faceted_box(pt, CS["stone_dk"], (ax, by + 2, (zb + bz - 2) / 2), (16, 14, (bz - 2 - zb) / 2), outline=0.35)     # the anchorage
    kit.faceted_box(pt, CS["stone"], (ax, by + 2, bz - 1.6), (17, 15, 0.6), outline=0.25)
    pt.g(mixc(CS["stone_dk"], CS["dark"], 0.25), outline=0.35).slab([(ax - 92, zb), (ax - 16, zb), (ax - 16, bz - 1.2), (ax - 92, zb + 0.6)], by, 7.6)   # the approach ramp
    pt.g(CS["stone"], outline=0.25).slab([(ax - 94, zb + 0.6), (ax - 16, bz - 1.4), (ax - 16, bz + 0.4), (ax - 94, zb + 2.4)], by - 4.0, 0.8)   # its parapet's coping
    gap = pt.g(mixc(CS["stone_dk"], CS["dark"], 0.35), outline=0.0, highlight=False)
    for k in range(3):                                   # its arches' dark openings
        cx_ = ax - 80 + k * 22
        top_ = zb + (bz - zb) * (cx_ - ax + 92) / 76 - 4
        if top_ - zb > 4:
            gap.slab([(cx_ - 5, zb), (cx_ + 5, zb), (cx_ + 5, top_ - 3), (cx_, top_), (cx_ - 5, top_ - 3)], by - 4.0, 0.4)
    gst = pt.g(CS["olive"], outline=0.4)
    for tx in (bx0 + (bx1 - bx0) * 0.22, bx1 - (bx1 - bx0) * 0.22):
        kit.faceted_box(pt, CS["stone_dk"], (tx, by, zr + 2), (6, 9, 4), outline=0.3)
    tops = kit.suspension_bridge(pt, bx0, bx1, by, bz, bh, steel=CS["olive"], steel_dk=CS["olive_dk"], deck=CS["grey_dk"], cable=CS["olive_dk"])
    st.mark("bridge", "landmark", (bx0 + (bx1 - bx0) * 0.22 - 4, by - 5, bz - 30), (bx0 + (bx1 - bx0) * 0.22 + 4, by + 5, bz + bh))
    for tx, ty, tz in tops:
        st.light((tx, ty - 5, tz + 2), 3)
    for k in range(3):
        st.light((bx0 + (bx1 - bx0) * (0.3 + 0.2 * k), by - 5, bz + 6), 3)
    del gst
    # trees on the bluff and the headland in groups (oaks and pines of their own sizes)
    k = 0
    for (cx, cy, n, sd) in ((1400, 560, 6, 30), (1450, 700, 4, 26), (1100, 960, 5, 40), (1260, 1000, 4, 30)):
        for (tx, ty) in kit.scatter(cx - sd * 2, cx + sd * 2, cy - 30, cy + 40, n, seed=800 + k, clusters=2, gap=9):
            z = GB.z(tx, ty)
            if z is None or z < zr + 2:
                continue
            _cs_clump(gt, gt2, tx, ty, z - 0.5, rnd.uniform(6, 10) * (1.0 if cy < 900 else 0.75), 800 + k)
            k += 1
    for p_ in lights[:9]:
        st.light(p_, 3)
    pt.flush(st)


def cs_far_paint(arr, f, depth, normals):
    """The afternoon sun at the upper left on every form, a cloud's shadow over the old wharves and another over the bay,
    the downtown and the river in front of it in the sun."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=(-0.75, -0.35, 0.5), kl=0.12, ks=0.22)
    # the hero's value (as the cove's islet): the Deco tower's dark stone graded deeper under the haze, so it carries the
    # frame's strongest contrast against the lit cloud behind it (its cream bands and crown keep their light)
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    c = arr[..., :3]
    m = (np.abs(X - CS_HERO[0]) < 36) & (np.abs(Y - CS_HERO[1]) < 26) & (Z > CS_BANK_Z + 20) & (c.mean(-1) < 0.62) & (depth[..., 3] > 0.5)
    arr = arr.copy()
    arr[..., :3] = np.where(m[..., None], c * 0.72, c)
    return skypaint.ground_light(arr, f, shadows=[(-120, 640, 380, 200), (1180, 760, 420, 300)], lights=[(420, 640, 520, 160)], top=570, bottom=1300,
                                 shade=0x3A4450, sun=0xFFF0D4, ks=0.26, kl=0.14, seed=17, depth=depth)


cs_far_paint.wants_depth = True
cs_far_paint.wants_normals = True


def cs_mid_paint(arr, f, normals):
    """The near bank: the left part (the warehouse) in a cloud's shadow, the middle in the sun, the tank tower's side in
    shade."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=(-0.75, -0.35, 0.5), kl=0.12, ks=0.24)
    return skypaint.ground_light(arr, f, shadows=[(-60, 0, 520, 0), (1380, 0, 360, 0)], columns=True, ks=0.22, seed=19)


cs_mid_paint.wants_normals = True


def cs_sky(arr, f):
    """City Skyline: a late afternoon over a river city, lit from the upper left, the air warm and a little hazy. A low
    cumulus stands far off right behind the Deco tower (back x 350-520 at the views where it shows): its sunlit flank is
    the brightest light in the frame, so the dark tower stands against it. A tall tower of cloud rides high on the
    right (the desktop's), a torn layer of altocumulus over the left, smaller clouds stepping down toward the hills, a
    few streaks along the horizon. No sun disc: the light's direction carries it."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.62, 0.58, 0.53))
    warm = lambda t: skies.warm(t, 0.42, 0xFFE6C4)  # noqa: E731
    skies.streaks(sky, -212, ((-150, 260, 9, 1), (170, 150, 7, 2), (720, 230, 10, 4), (1010, 140, 7, 5), (1330, 240, 9, 6)), tones=warm(skies.STREAK))
    for (x, base, w, h, seed, peaks) in ((-110, -252, 170, 40, 31, [(-0.2, 1.0, 0.4), (0.35, 0.66, 0.3)]), (720, -246, 120, 30, 33, [(0.1, 1.0, 0.45)]),
                                         (1310, -258, 150, 42, 34, [(-0.1, 1.0, 0.4), (0.4, 0.6, 0.3)])):
        skies.cu(sky, x, base, w, h, peaks, seed, warm(skies.TONES_FAR))
    # a nearer cumulus over the old wharves (desktop)
    skies.cu(sky, -60, -372, 260, 70, [(-0.3, 1.0, 0.3), (0.25, 0.7, 0.26)], 35, warm(skies.TONES_MID), lean=0.07)
    # the high tower on the right (desktop), softer
    skies.cu(sky, 1040, -350, 400, 196, [(-0.24, 1.0, 0.28), (0.2, 0.74, 0.24), (0.58, 0.48, 0.16)], 36, warm(skies.TONES_NEAR), lean=0.08, r_top=0.12,
             r_bot=0.21, height_k=0.72)
    # behind the hero: the brightest flank, low and far
    lobes = sp.heap(450, -232, 260, 96, peaks=[(-0.28, 1.0, 0.32), (0.26, 0.7, 0.26)], seed=15, lean=0.05, r_top=0.17, r_bot=0.28, density=0.64)
    sp.paint_heap(sky, lobes, -232, -328, warm((0xFFFFFA, 0xF2F0EC, 0xDCDCDE, 0xD0D2D6)), edge=0.04)
    sp.base_band(sky, 450, -232, 252, 7, 0xD4D2D2, 0xDEDCDA, seed=3)
    return sp.over_under(arr, sky.buf)


def cs_mid(st, P):
    pt = Parts()
    rnd = random.Random(67)
    # (job 6, item 56: the bank was a row of cushions) the near bank as one sheet: a grass verge swelling a little along
    # the line, the riverside promenade behind it, its kerb at the water
    g = pt.g(CS["verge"], outline=0.0)

    def fz(x, y):
        # level under the tracks (the railway's bed, y 50-84), a gentle swell in front of it and behind it
        w = 0.0 if 50 <= y <= 84 else min(1.0, (50 - y) / 8.0 if y < 50 else (y - 84) / 8.0)
        return 40.0 + w * (2.2 * _cs_wave(x, 71) + 1.0 * _cs_wave(x * 2.3 + y, 72) - (1.6 if y > 84 else 0.0))
    kit.terrain(g, -300, 1500, 40, 106, fz, step_x=10, step_y=6, skirt=40)
    G = kit.Ground(g)
    kit.faceted_box(pt, CS["pave"], (600, 113, 44), (900, 8, 1.4), outline=0.0)
    kit.faceted_box(pt, CS["quay_dk"], (600, 121.6, 43.2), (900, 0.8, 2.2), outline=0.3)
    # an iron railing along the kerb: posts close together and two rails (a fence, not a necklace of chains)
    grl = pt.g(CS["gunmetal"], outline=0.0)
    for zz in (51.0, 47.6):
        grl.capsule((-260, 120, zz), (1460, 120, zz), 0.32)
    xx = -258.0
    while xx < 1460:
        grl.capsule((xx, 120, 45.4), (xx, 120, 51.4), 0.24)
        xx += 4.6
    # lamp posts at the promenade's landings, their lamps lit at night (three of two builds)
    gst = pt.g(CS["gunmetal"], outline=0.3)
    for k, x in enumerate((-120, 520, 1200)):
        gst.capsule((x, 114, 45), (x, 114, 86), 0.9, 0.6)
        for sx in ((-1, 1) if x == 520 else (1,)):
            gst.capsule((x, 114, 86), (x + sx * 6, 114, 88), 0.55)
            pt.g(CS["cream"], outline=0.3).sphere((x + sx * 6.6, 113, 86.6), 1.8)
            if k in (1, 2):
                st.light((x + sx * 6.6, 111, 86), 4)
    # 1. the freight siding along the verge (the train passes on the front track; wagons stand on the back one)
    grl2, gsl = pt.g(CS["rail"], outline=0.0), pt.g(CS["sleeper"], outline=0.0)
    for y in (56, 62, 72, 78):
        grl2.capsule((-260, y, G.at(0, y, 40) + 0.8), (1460, y, G.at(0, y, 40) + 0.8), 0.5)
    for yy in (59, 75):
        for x in range(-260, 1460, 6):
            box(gsl, (x, yy, G.at(x, yy, 40) + 0.3), (1.0, 5.0, 0.4), p=4, cuts=1)
    for k, x in enumerate((236, 268, 300, 486)):
        fauna.train_car(body="#7E6A5E" if k % 2 else "#62664A", roof="#4E4A46", window="#3E3A40", size=1.0, length=28)(kit.StaticRig(pt, (x, 75, G.at(x, 75, 40) + 0.8), s=1.0))
    # 2. the near frame on the left: a brick warehouse's end with its sawtooth roof and a tank on its roof
    zw = G.at(-180, 92, 40)
    p = _cs_block(pt, -180, 92, zw, 120, 30, 50, CS["brick"], 0x30323A, kind="loft", trim=CS["brick_dk"], outline=0.5, seed=900, side_wins=False)
    st.light(p, 4)
    _cs_saw(pt, CS["roof"], -180, 92, zw + 50, 120, 30, 4, 11)
    kit.water_tower(pt, -150, 96, zw + 61, 40, 8, wood=CS["wood"], roof=CS["roof"], steel=CS["gunmetal"])
    # a pier shed on the right of the siding (x 640-760), a gabled roof in three values, its loading doors
    zs = G.at(700, 94, 40)
    p = _cs_block(pt, 700, 94, zs, 110, 26, 30, CS["tan_dk"], 0x30323A, kind="loft", trim=CS["olive_dk"], outline=0.5, seed=901, side_wins=False)
    kit.roof3(pt, CS["roof"], 700, 94, zs + 30, 110, 26, 9, kind="gable", yaw=CS_GRID, oh=1.4, courses=3)
    st.light(p, 4)
    # 3. the great timber water tank on its steel tower (the near piece at the right)
    _tank_tower(pt, 1090, 40, 34, 180, 30)
    st.mark("tank tower", "near", (1060, 20, 34), (1120, 60, 220))
    # 5. a crane on the quay, crates and a parked truck (x 1150-1350)
    gc = pt.g(CS["olive"], outline=0.4)
    zc = G.at(1250, 104, 40)
    for dx in (-8, 8):
        gc.capsule((1250 + dx, 104, zc), (1250 + dx * 0.4, 104, 120), 1.4, 1.0)
    gc.capsule((1240, 104, 120), (1320, 104, 128), 1.2)
    gc.capsule((1236, 104, 120), (1220, 104, 112), 1.0)
    box(gc, (1250, 104, 122), (8, 5, 5), p=6, cuts=1)
    pt.g(CS["dark"], outline=0.0).capsule((1312, 104, 127), (1312, 104, 96), 0.25)
    for k, (x, dz, w) in enumerate(((1296, 0, 7), (1313, 0, 6), (1304, 12, 6), (1340, 0, 8))):
        z = G.at(x, 92, 40) + dz
        kit.faceted_box(pt, (CS["wood"], 0x6A5A48, CS["wood"], 0x847058)[k], (x, 92, z + w), (w, w, w), yaw=CS_GRID, outline=0.4)
    fauna.truck(body="#7E8064", cab="#62664A", tank="#8A8C74", size=1.6)(kit.StaticRig(pt, (1160, 66, G.at(1160, 66, 40)), flip=True))
    # 6. trees: an old oak by the siding (wide, gnarled), planes at the left landing and the far right
    # (REVIEW round 1, items 3 and 4: two species of their own silhouette, a step lighter than the hero's dark stone)
    gt, gt2, gtr = pt.g(mixc(CS["tree"], 0xD8E0B0, 0.16), outline=0.5), pt.g(CS["tree"], outline=0.5), pt.g(CS["bark"], outline=0.45)
    for k, (x, y, h, pr) in enumerate(((600, 98, 92, "plane"), (-30, 96, 64, "plane"), (1420, 98, 104, "plane"))):
        _cs_tree(gt, gt2, gtr, x, y, G.at(x, y, 40), h, 900 + k, kind=pr)
    pt.flush(st)


def _tank_tower(pt, x, y, z, h, r):
    """A great timber water tank on its own steel tower (job 5; City Skyline's near piece): four splayed legs braced in two
    stages, a catwalk round the tank's foot with a ladder up to it, the staved barrel with its hoops, a conical cap with a
    finial."""
    gs, gw, gk = pt.g(CS["gunmetal"], outline=0.5), pt.g(CS["wood"], outline=0.6), pt.g(0x5E4C3E, outline=0.0)
    zt = z + h * 0.56
    for a in (45, 135, 225, 315):
        t = math.radians(a)
        gs.capsule((x + math.cos(t) * r * 1.1, y + math.sin(t) * r * 0.7, z), (x + math.cos(t) * r * 0.7, y + math.sin(t) * r * 0.5, zt), 1.6, 1.2)
    for f0, f1 in ((0.0, 0.5), (0.5, 1.0)):
        za, zb = z + (zt - z) * f0, z + (zt - z) * f1
        ra, rb = r * (1.1 - 0.4 * f0), r * (1.1 - 0.4 * f1)
        gs.capsule((x - ra, y - r * 0.55, za + 2), (x + rb, y - r * 0.55, zb), 0.7)
        gs.capsule((x + ra, y - r * 0.55, za + 2), (x - rb, y - r * 0.55, zb), 0.7)
        gs.capsule((x - rb, y - r * 0.55, zb), (x + rb, y - r * 0.55, zb), 0.9)
    box(gs, (x, y, zt + 0.8), (r * 1.08, r * 0.78, 0.8), p=5, cuts=1)
    for k in range(9):
        a = math.pi * (1.05 + 0.9 * k / 8)
        gs.capsule((x + math.cos(a) * r * 1.06, y + math.sin(a) * r * 0.76, zt + 1.6), (x + math.cos(a) * r * 1.06, y + math.sin(a) * r * 0.76, zt + 7), 0.3)
    for sx in (-2.4, 2.4):
        gs.capsule((x + r * 0.84 + sx, y - r * 0.6, z), (x + r * 0.84 + sx, y - r * 0.6, zt), 0.45)
    for k in range(12):
        zz = z + 4 + k * (zt - z - 6) / 11
        gs.capsule((x + r * 0.84 - 2.4, y - r * 0.6, zz), (x + r * 0.84 + 2.4, y - r * 0.6, zz), 0.3)
    cyl(gw, (x, y, zt + 1.6), (x, y, zt + h * 0.32), r, r * 0.95, bevel=0.8, segs=18)
    for f in (0.3, 0.55, 0.8):
        zz = zt + 1.6 + (h * 0.32 - 1.6) * f
        cyl(gk, (x, y, zz), (x, y, zz + 0.9), r * (1.015 - 0.05 * f), bevel=0.1, segs=18)
    pt.g(CS["roof"], outline=0.5).lathe([(0.01, 0), (r * 1.08, 0), (0.6, h * 0.14), (0.01, h * 0.15)], (x, y, zt + h * 0.32), (x, y, zt + h * 0.47), segs=18)
    gs.capsule((x, y, zt + h * 0.46), (x, y, zt + h * 0.5), 0.8)
    gs.sphere((x, y, zt + h * 0.51), 1.4)


def cs_props():
    bx0, bx1, by, bz, bh = CS_BRIDGE
    deck = _scr((0, by - 4, bz + 1.2), CS_FAR_E)[1]
    river = _scr((0, CS_TUG_Y, CS_RIVER_Z), CS_FAR_E)[1]
    px_, py_ = CS_PIGEONS
    ring = [[i * 2, round(px_ + 70 * math.cos(math.pi * i / 3)), round(py_ + 14 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    pigeon = fauna.bird_v(body="#8A8C94", wing="#6E7078", tip="#4E5058", span=24, size=0.8)   # world wave C: the gull-wing M
    plist = [
        Prop("car", "far", fauna.car(size=0.9), [{}], (20, 10, 2), deck),
        Prop("bus", "far", fauna.bus(size=0.8), [{}], (26, 12, 2), deck),
        Prop("car2", "far", fauna.car(body="#B8A67A", roof="#E2DCCC", size=0.9), [{}], (20, 10, 2), deck),
        Prop("tug", "far", fauna.tug(size=1.0), [{}], (40, 26, 3), river),
        Prop("loco", "mid", fauna.diesel_loco(size=1.3), [{}], (44, 20, 3), CS_TRAIN_Y),
        Prop("wagon", "mid", fauna.train_car(body="#7E6A5E", roof="#4E4A46", window="#3E3A40", size=1.3, length=26), [{}], (40, 20, 3), CS_TRAIN_Y),
        Prop("pigeon", "mid", pigeon, [fauna.bird_v_pose(f) for f in range(5)], (34, 20, 20), ring[0][2]),
    ]
    sprites = [
        # traffic over the bridge: three vehicles 38 lu apart, out of the city's anchorage and over the bay
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 50,
         "keys": [[0, bx0 + 4, deck, 0], [3, bx0 + 30, deck, 1], [44, 1440, deck, 1], [47, 1470, deck, 0], [50, 1470, deck, 0]],
         "group": [{"frames": ["car_0"]}, {"frames": ["bus_0"], "dx": -40}, {"frames": ["car2_0"], "dx": -76}]},
        # (job 6, item 56) the tug works along the city's quay, behind the bridge's line, never across the bay's towers
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 160,
         "keys": [[0, 670, river, 0], [8, 640, river, 1], [140, -150, river, 1], [148, -180, river, 0], [160, -180, river, 0]], "group": [{"frames": ["tug_0"]}]},
        # a freight train along the bank every minute
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 60,
         "keys": [[0, -360, CS_TRAIN_Y, 1], [26, 1580, CS_TRAIN_Y, 1], [60, 1580, CS_TRAIN_Y, 1]],
         "group": [{"frames": ["loco_0"]}, {"frames": ["wagon_0"], "dx": -44}, {"frames": ["wagon_0"], "dx": -82}, {"frames": ["wagon_0"], "dx": -120}]},
        {"kind": "path", "layer": "mid", "fps": 6, "periodS": 12, "keys": ring,
         "group": [{"frames": ["pigeon_4", "pigeon_0", "pigeon_1", "pigeon_2", "pigeon_3"]}, {"frames": ["pigeon_0", "pigeon_1", "pigeon_2", "pigeon_3", "pigeon_4"], "dx": -22, "dy": 8, "phase": 2}]},
    ]
    return plist, sprites


# -- Desert Airbase (round 2) ------------------------------------------------------------------------
DA_PAL = dict(skyTop=0x9CB8C8, skyBottom=0xF2E6CC, light=0xFFF4DC, far=0xB0A48C, mid=0x9A8E70, near=0x7A7058)
DA = dict(
    sand=0xCDB88A, sand_dk=0xB8A276, sand_lt=0xDCCAA0, mesa=0xAE8C6E, mesa_dk=0x8E7058, khaki=0xB8A67A, khaki_dk=0x9C8C64,
    gun=0x3A3F45, metal=0x9A9886, metal_dk=0x7E7C6E, concrete=0xB4AE9C, concrete_dk=0x9C9684, mark=0xE6E0D0, white=0xDCD6C6,
    glass=0x5A6A6E, olive=0x7E8064, olive_dk=0x686C54, scrub=0x8A8A68, scrub_dk=0x707256, wood=0x7A6450, drum=0x6E6A52,
    red=0xA05E50, tank=0xC8C2B0, strata=0x9A7C62, strata_lt=0xC4A684, cap=0x7E6450, gully=0x7A6250,
    palm=0x7A8452, palm_dk=0x626C44, trunk=0x8A7458,
    cliff=0xB08466, talus=0xB8946E, bag=0xB4A274, bag_dk=0x9E8E66,
)
# item 56: the sky is painted (da_sky): no bare sun disc, the light's direction carries it
DA_SKY = {"top": "#9CB8C8", "bottom": "#F2E6CC", "horizon": "#F6ECD6", "cloudTint": "#FAF4E8", "celestial": "none",
          "clouds": 0.0, "smog": 0.08}
DA_FAR_E = math.radians(8.0)
DA_MID_E = math.radians(12.0)
DA_FIELD_Z = 68.0                 # round 3: up from 56, so the runway and the apron show over the mid strip
DA_RUNWAY_Y = 270.0
DA_RUNWAY_SCR = -round((DA_FIELD_Z + 1.5) * math.cos(DA_FAR_E) + DA_RUNWAY_Y * math.sin(DA_FAR_E), 1)
DA_DISH = (150.0, 380.0, DA_FIELD_Z + 118.0)
DA_SOCK = (240.0, 60.0, 128.0)   # in the gap of the sandbag emplacement


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def _quonset(gmet, gmet2, gd, x, y, z, r, L, yaw=0.0, ribs=5):
    """A quonset hangar: a corrugated half-barrel with ribs round it, lying along a direction turned `yaw`
    degrees from the depth axis (0: its dark open door faces the camera; turned, its long side shows)."""
    a = math.radians(yaw)
    dx, dy = math.sin(a), math.cos(a)
    p0, p1 = (x - dx * L / 2, y - dy * L / 2, z), (x + dx * L / 2, y + dy * L / 2, z)
    tmp = Geo()
    cyl(tmp, p1, p0, r, bevel=1.4, segs=28)
    tmp.clip((x, y, z), (0, 0, -1))
    kit._merge(gmet, tmp)
    for k in range(ribs):
        t = (k + 0.5) / ribs
        c = (p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, z)
        ring = Geo()
        cyl(ring, (c[0] - dx * 0.8, c[1] - dy * 0.8, z), (c[0] + dx * 0.8, c[1] + dy * 0.8, z), r + 0.5, bevel=0.2, segs=28)
        ring.clip(c, (0, 0, -1))
        kit._merge(gmet2, ring)
    door = [(p0[0] + r * 0.8 * math.cos(math.pi * k / 12), z + r * 0.8 * math.sin(math.pi * k / 12)) for k in range(13)]
    gd.slab(door, p0[1] - 0.8, 1.2, rot=(0, 0, -yaw), origin=(p0[0], p0[1], z))
    return (p0[0] - dx * 2, p0[1] - dy * 2, z + r * 0.9)


# item 56 (the audit's S1: "every mesa is a grooved drum, the landmark a two-tier cake"): the desert's landforms are
# one height field per strip. Each mesa, butte or spire is an angular plan with its own top, a battered cliff and a
# talus apron; where two aprons meet they merge into a saddle, a gully is a V-cleft cut into the edge (cliff and talus
# alike, so it reads as a dark cleft with a lit edge under the side sun, never a raised rib), and the field takes the
# highest form at each point. The far strip's paint hook lays the strata, the caprock and the desert varnish along the
# cliffs by world height (the depth pass gives each pixel its point), so one layer runs at one height across every mesa.
def _da_noise(x, seed):
    """A smooth 1D wobble in -1..1 (three sines at unrelated rates)."""
    return (0.5 * math.sin(x * 0.031 + seed * 1.7) + 0.3 * math.sin(x * 0.077 + seed * 2.9) + 0.2 * math.sin(x * 0.19 + seed * 4.1))


def _poly_sd(px, py, poly):
    """Signed distance from (px, py) to a polygon's edge: negative inside."""
    inside, dmin, n = False, 1e18, len(poly)
    for i in range(n):
        ax, ay = poly[i]
        bx, by = poly[(i + 1) % n]
        ex, ey = bx - ax, by - ay
        t = max(0.0, min(1.0, ((px - ax) * ex + (py - ay) * ey) / max(1e-9, ex * ex + ey * ey)))
        dx, dy = px - ax - ex * t, py - ay - ey * t
        dmin = min(dmin, dx * dx + dy * dy)
        if (ay > py) != (by > py) and px < ax + (py - ay) * ex / ey:
            inside = not inside
    d = math.sqrt(dmin)
    return -d if inside else d


def _angular_plan(rx, ry, seed):
    """A mesa's plan: seven to ten corners at uneven angles and distances, one or two pulled in as bays, so its cliffs
    are straight faces of their own lengths and turns (a lobed ellipse reads as a drum)."""
    rnd = random.Random(seed * 7 + 3)
    n = rnd.randint(7, 10)
    pts = []
    for i in range(n):
        a = 2 * math.pi * (i + rnd.uniform(-0.32, 0.32)) / n
        k = rnd.uniform(0.8, 1.1) * (0.74 if rnd.random() < 0.18 else 1.0)
        pts.append((math.cos(a) * rx * k, math.sin(a) * ry * k))
    return pts


class _DaForm:
    """One landform of the height field: `top` lu over `base`, its cliff dropping `cliff` of that over `batter` lu
    outward from the plan's edge, then the talus apron falling to the base over `talus` lu. `gullies`: (x, half width,
    depth) V-clefts cut into the edge. `tilt`: the top's slope along x (lu per lu)."""

    def __init__(self, x, y, base, rx, ry, top, seed, cliff=0.56, batter=5.0, talus=None, tilt=0.0, gullies=(), plan=None, dome=0.0, dome_r=30.0,
                 scree=None, rough=0.0):
        self.x, self.y, self.base, self.top, self.seed = x, y, base, top, seed
        # (round 1: `scree` gives the apron a straight scree slope (rise per lu at its head) in place of the steep curve,
        # so the cliff meets it at a level, broken line; rockfall fans out under each gully. `rough`: an uneven top)
        self.scree, self.rough = scree, rough
        self.dome, self.dome_r = dome, dome_r            # (a karst tower's rounded crown: the top rises `dome` lu inward)
        self.plan = plan or _angular_plan(rx, ry, seed)
        self.cliff, self.batter, self.tilt, self.gullies = cliff, batter, tilt, gullies
        self.talus = talus if talus is not None else max(14.0, top * 0.5)
        if scree:
            self.talus = top * (1.0 - cliff) / scree * 1.25
        reach = self.batter + self.talus + max(max(abs(p[0]) for p in self.plan), max(abs(p[1]) for p in self.plan)) + 4
        self.reach = reach

    def at(self, x, y):
        if abs(x - self.x) > self.reach or abs(y - self.y) > self.reach:
            return None
        d = _poly_sd(x - self.x, y - self.y, self.plan)
        if d > self.batter + self.talus + 40:
            return None
        d0 = d
        for (gx, w, dep) in self.gullies:      # (the cleft fans out and fades down the talus)
            fade = max(0.0, 1.0 - max(0.0, d0 - self.batter) / (self.talus * 0.6))
            d += dep * fade * max(0.0, 1.0 - abs(x - gx) / w)
        top = self.base + self.top + self.tilt * (x - self.x) + 1.4 * _da_noise(x, self.seed)
        if self.rough:
            top += self.rough * (0.6 * _da_noise(x * 0.35, self.seed + 7) + 0.4 * (1.0 if _da_noise(x * 0.12, self.seed + 3) > 0.25 else -1.0))
        ht = self.base + self.top * (1.0 - self.cliff)
        if d <= 0.0:
            if self.dome:
                top += self.dome * math.sqrt(min(1.0, -d / self.dome_r))
            return top, 0
        if d <= self.batter:
            return top - (top - ht) * (d / self.batter) ** 0.9, 1
        if self.scree:
            # the scree from the cliff foot (the gully's notch does not cut it), a fan of rockfall under each gully
            t = max(0.0, d0 - self.batter) / self.talus
            if t >= 1.0:
                return None
            z = self.base + (ht - self.base) * (1.0 - t) ** 1.35
            # (round 2 nit: the rockfall fan under the great mesa's gully read as a smeared patch; dropped)
            return min(z, ht), 2
        t = (d - self.batter) / self.talus
        if t >= 1.0:
            return None
        return self.base + (ht - self.base) * (1.0 - t) ** 1.7, 2


class _DaField:
    """The strip's ground: `ground(x, y)` with the forms standing on it (the highest wins), memoised (the sheet asks
    for each corner four times). zone: 0 top, 1 cliff, 2 talus, 3 ground."""

    def __init__(self, ground, forms):
        self.ground, self.forms, self.memo = ground, forms, {}

    def eval(self, x, y):
        key = (round(x, 3), round(y, 3))
        hit = self.memo.get(key)
        if hit is None:
            z, zone = self.ground(x, y), 3
            for fm in self.forms:
                r = fm.at(x, y)
                if r is not None and r[0] > z:
                    z, zone = r
            hit = self.memo[key] = (z, zone)
        return hit

    def z(self, x, y):
        return self.eval(x, y)[0]

    def zone(self, x, y):
        return self.eval(x, y)[1]


def _da_far_ground(x, y):
    """The desert behind the base: level where the field stands (y under 500), dunes swelling behind it."""
    k = max(0.0, min(1.0, (y - 500.0) / 110.0))
    return DA_FIELD_Z + k * (3.2 * _da_noise(x * 0.9 + y * 0.7, 3) + 2.4 * _da_noise(x * 2.1 - y * 1.3, 5) + 2.0)


# the far landforms (base 64; none tall over x 820-1000, where the sky themes hang their moons). The hero is the great
# mesa left of the control tower: a long block whose left end rises a step higher (the shoulder), a deep cleft near its
# middle, a saddle of talus to a detached butte on the right and a chimney rock beyond it.
DA_FAR_FORMS = (
    dict(x=300, y=672, rx=132, ry=48, top=176, seed=21, tilt=-0.05, gullies=((258, 12, 18), (334, 16, 30), (380, 10, 12))),
    dict(x=178, y=680, rx=60, ry=40, top=212, seed=22, gullies=((158, 12, 18),)),
    dict(x=494, y=668, rx=30, ry=24, top=148, seed=23, gullies=((488, 6, 7),)),
    dict(x=552, y=654, rx=11, ry=9, top=118, seed=24, cliff=0.72, batter=3.0, talus=40),
    dict(x=-176, y=664, rx=78, ry=42, top=126, seed=25, tilt=0.04, gullies=((-204, 11, 16), (-138, 13, 22))),
    dict(x=-40, y=650, rx=14, ry=11, top=150, seed=26, cliff=0.74, batter=3.0, talus=46),
    dict(x=1250, y=694, rx=200, ry=44, top=94, seed=27, tilt=0.035, gullies=((1112, 11, 14), (1184, 14, 22), (1268, 10, 12), (1334, 15, 24))),
    dict(x=1446, y=664, rx=50, ry=34, top=136, seed=28, gullies=((1430, 7, 10),)),
    dict(x=1072, y=654, rx=24, ry=18, top=58, seed=29),
)
DA_HERO = (300.0, 672.0)
DA_FORM_BASE = 64.0

# the back escarpments (base -60, hazed): a broken skyline of plateaus, saddles, a high block and a spire
DA_BACK_FORMS = (
    dict(x=-170, y=1500, rx=160, ry=56, top=250, seed=41, tilt=0.04, gullies=((-120, 12, 16),)),
    dict(x=96, y=1520, rx=66, ry=46, top=292, seed=42),
    dict(x=110, y=1524, rx=104, ry=62, top=150, seed=54, cliff=0.4),
    dict(x=420, y=1500, rx=130, ry=50, top=232, seed=43, tilt=-0.05, gullies=((380, 14, 20),)),
    # (round 1: the two buttes right of the tower as caprock on scree cones, a bench between them, uneven tops)
    dict(x=616, y=1490, rx=46, ry=38, top=246, seed=44, tilt=0.1, cliff=0.34, rough=9.0),
    dict(x=600, y=1500, rx=74, ry=50, top=176, seed=60, cliff=0.3, rough=6.0),
    dict(x=716, y=1496, rx=36, ry=32, top=200, seed=56, tilt=-0.12, cliff=0.36, rough=8.0),
    dict(x=660, y=1500, rx=120, ry=60, top=126, seed=57, cliff=0.4),
    dict(x=905, y=1520, rx=64, ry=40, top=112, seed=45, tilt=0.06, cliff=0.3),
    dict(x=880, y=1510, rx=110, ry=60, top=64, seed=58, cliff=0.4),
    dict(x=740, y=1502, rx=84, ry=56, top=150, seed=59, cliff=0.3),
    dict(x=1180, y=1500, rx=150, ry=52, top=246, seed=46, tilt=0.05, gullies=((1150, 12, 18),)),
    dict(x=1306, y=1466, rx=12, ry=10, top=208, seed=47, cliff=0.75, batter=4.0, talus=70),
    dict(x=1440, y=1494, rx=70, ry=46, top=278, seed=48, tilt=-0.07),
    dict(x=1450, y=1500, rx=110, ry=64, top=140, seed=55, cliff=0.4),
    # the benches: wider, lower steps under three of them (cliff, ledge, cliff: a stepped profile, not a box)
    dict(x=-140, y=1506, rx=215, ry=72, top=128, seed=51, cliff=0.45),
    dict(x=470, y=1504, rx=190, ry=64, top=118, seed=52, cliff=0.42),
    dict(x=1200, y=1504, rx=205, ry=70, top=124, seed=53, cliff=0.45),
)


def _da_forms(specs, base, batter=9.0, cliff=0.56, scree=None, rough=0.0):
    return [_DaForm(s["x"], s["y"], base, s["rx"], s["ry"], s["top"], s["seed"], cliff=s.get("cliff", cliff), batter=s.get("batter", batter),
                    talus=s.get("talus"), tilt=s.get("tilt", 0.0), gullies=s.get("gullies", ()),
                    scree=(None if "talus" in s else s.get("scree", scree)), rough=s.get("rough", rough)) for s in specs]


def da_back(st, P):
    """The far escarpments on the horizon, hazed: their tops a broken line (plateaus at their own heights, saddles
    between them, one spire), low under the moons' place (x 820-1000)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    field = _DaField(lambda x, y: -60.0 + 4.0 * _da_noise(x * 0.6 + y, 9), _da_forms(DA_BACK_FORMS, -60.0, batter=14.0, cliff=0.38, scree=0.75, rough=6.0))
    groups = (pt.g(hz(mixc(DA["cap"], DA["mesa"], 0.5), 0.36), outline=0.0), pt.g(hz(DA["mesa"], 0.36), outline=0.0),
              pt.g(hz(mixc(DA["mesa"], DA["sand_dk"], 0.5), 0.36), outline=0.0), pt.g(hz(DA["sand_dk"], 0.32), outline=0.0))
    kit.terrain_split(groups, -330, 1550, 1380, 1650, field.z, field.zone, step_x=3.0, step_y=3.0, skirt=40.0)
    pt.flush(st)


def da_far(st, P):
    pt = Parts()
    rnd = random.Random(61)
    fz = DA_FIELD_Z
    # 1. the desert: the level field and the dunes and landforms behind it, one ground
    field = _DaField(_da_far_ground, _da_forms(DA_FAR_FORMS, DA_FORM_BASE, cliff=0.64, scree=0.62))
    gsand = pt.g(DA["sand"], outline=0.0)
    kit.terrain(gsand, -340, 1580, 200, 528, field.z, step_x=12.0, step_y=8.0, skirt=120.0)
    groups = (pt.g(mixc(DA["cap"], DA["cliff"], 0.45), outline=0.0), pt.g(DA["cliff"], outline=0.0), pt.g(DA["talus"], outline=0.0), pt.g(DA["sand"], outline=0.0))
    kit.terrain_split(groups, -340, 1580, 520, 880, field.z, field.zone, step_x=3.0, step_y=3.0, skirt=40.0)
    G = kit.Ground(gsand, *groups)
    # boulders fallen from the cliffs, half sunk in the talus (none stuck on a face)
    grk = pt.g(DA["mesa_dk"], outline=0.3)
    forms = field.forms
    for k in range(34):
        fm = forms[rnd.randrange(len(forms))]
        if fm.top < 90:
            continue
        a = rnd.uniform(math.pi * 1.1, math.pi * 1.9)
        bx = fm.x + math.cos(a) * (max(abs(p[0]) for p in fm.plan) + rnd.uniform(6, fm.talus * 0.8))
        by = fm.y + math.sin(a) * (max(abs(p[1]) for p in fm.plan) + rnd.uniform(4, fm.talus * 0.5))
        z, zone = field.eval(bx, by)
        if zone not in (2, 3):
            continue
        s_ = rnd.uniform(2.6, 5.4)
        rock(grk, (bx, by, z + s_ * 0.25), (s_ * rnd.uniform(1.0, 1.5), s_, s_ * rnd.uniform(0.7, 1.0)), seed=500 + k, jag=0.25, p=2.2, cuts=2)
    # 2. the runway: concrete with a dashed centre line, edge lights
    gc = pt.g(DA["concrete"], outline=0.0)
    box(gc, (600, DA_RUNWAY_Y, fz), (1000, 26, 1.6), p=6, cuts=2)
    gmk = pt.g(DA["mark"], outline=0.0, highlight=False)
    for x in range(-380, 1600, 60):
        box(gmk, (x, DA_RUNWAY_Y, fz + 1.7), (14, 1.4, 0.3), p=4, cuts=1)
    for x in range(-300, 1560, 200):   # 10 edge lights (16 lights per scene: these, the tower, the hangars)
        st.light((x, DA_RUNWAY_Y - 26, fz + 3), 3.4)
    # 3. quonset hangars: corrugated half-barrels with dark open doors (round 3: two turned, so their long
    #    corrugated sides show), and a row of small huts (the barracks) on the right
    gmet, gmet2, gd = pt.g(DA["metal"], finish="metal", outline=0.5), pt.g(DA["metal_dk"], outline=0.0), pt.g(DA["gun"], outline=0.0, highlight=False)
    for (x, y, r, L, yaw) in ((300, 350, 46, 90, 0), (448, 372, 38, 84, 62), (800, 364, 42, 90, -56)):
        lamp = _quonset(gmet, gmet2, gd, x, y, fz, r, L, yaw)
        st.light(lamp, 5)
    for k in range(4):
        _quonset(gmet, gmet2, gd, 1010 + k * 44, 420 + k * 6, fz, 15, 52, 90, ribs=3)
    gpf, gpf2, gpt = pt.g(DA["palm"], outline=0.3), pt.g(DA["palm_dk"], outline=0.3), pt.g(DA["trunk"], outline=0.3)
    for i, (x, y, h) in enumerate(((990, 396, 44), (1196, 404, 50), (1222, 410, 40), (232, 380, 46), (256, 388, 38))):
        kit.palm(gpf, gpf2, gpt, x, y, h, lean=0.2 if i % 2 else -0.2, seed=80 + i, z=fz, r=0.55)
    # 4. the control tower: a block base, a tall shaft, a glazed cab with a gallery, a mast with a beacon
    tx = 600.0
    gw = pt.g(DA["white"], outline=0.5)
    box(pt.g(DA["concrete_dk"], outline=0.4), (tx, 382, fz + 4), (24, 20, 4), p=5, cuts=1)
    box(gw, (tx, 382, fz + 62), (16, 15, 58), p=6, cuts=2, taper=(1.12, 0.94))
    box(pt.g(DA["concrete_dk"], outline=0.4), (tx, 382, fz + 122), (24, 21, 2.4), p=5, cuts=1)
    pt.g(DA["glass"], finish="gloss", outline=0.5).blob((tx, 382, fz + 134), (20, 17, 10), p=4.0, taper=(0.86, 1.0))
    box(gw, (tx, 382, fz + 146), (22, 19, 2.4), p=5, cuts=1)
    pt.g(DA["gun"], outline=0.3).capsule((tx + 8, 382, fz + 148), (tx + 8, 382, fz + 176), 0.8)
    st.amb("blink", "bd.light", _scr_far3((tx + 8, 382, fz + 180)), period=1400, tint=0xF2D8C8)
    gwin = pt.g(DA["gun"], outline=0.0, highlight=False)
    for k in range(5):
        box(gwin, (tx, 366.4, fz + 24 + k * 18), (4, 0.6, 4), p=4, cuts=1)
    st.light((tx, 364, fz + 134), 7)
    # 5. the radar dish's lattice mast (the dish turns as a prop), fuel tanks, parked planes
    dx, dy, dz = DA_DISH
    gi = pt.g(DA["gun"], outline=0.3)
    for sx in (-10, 10):
        gi.capsule((dx + sx, dy, fz), (dx + sx * 0.3, dy, dz - 6), 1.6)
    for k in range(5):
        z0 = fz + k * (dz - 6 - fz) / 5
        gi.capsule((dx - 10 + k * 1.4, dy, z0), (dx + 10 - (k + 1) * 1.4, dy, z0 + (dz - 6 - fz) / 5), 0.9)
    gt = pt.g(DA["tank"], finish="metal", outline=0.5)
    for (x, r) in ((930, 22), (980, 18)):
        cyl(gt, (x, 380, fz), (x, 380, fz + r * 1.2), r, bevel=1.2, segs=24)
        gt.lathe([(0, 0), (r, 0), (0.4, r * 0.3), (0, r * 0.32)], (x, 380, fz + r * 1.2), (x, 380, fz + r * 1.5), segs=24)
    # parked planes on the apron (round 3: the transport model, small; two between the hangars and the tower)
    # (job 5: two, far apart, in place of five; the near half keeps its own)
    for (x, y, s_, fl) in ((1120, 330, 0.62, False), (60, 330, 0.56, True)):
        fauna.prop_plane(body="#8A8C7A", wing="#7A7C6C", size=s_)(kit.StaticRig(pt, (x, y, fz + 1), flip=fl))
    kit.water_tower(pt, 1262, 452, fz, 64, 11, wood=DA["metal"], wood_dk=DA["metal_dk"], roof=DA["gun"], steel=DA["gun"])
    # scrub on the sand
    # (item 56: sparse tufts of two tones scattered over the whole field, not a band of balls along the runway)
    gsc, gsc2 = pt.g(DA["scrub"], outline=0.0), pt.g(DA["scrub_dk"], outline=0.0)
    for i in range(22):
        x, y = rnd.uniform(-260, 1460), rnd.uniform(292, 500)
        if abs(x - 600) < 40 and y > 340:
            continue
        kit.round_bush(gsc if rnd.random() < 0.6 else gsc2, x, y, rnd.uniform(2.4, 5.0), seed=300 + i, z=G.at(x, y, fz) - 1.0, flat=0.5)
    pt.flush(st)


def _scr_far3(p):
    """A 3D point unchanged (the stage projects ambient specs itself)."""
    return p


def _da_mid_ground(x, y):
    """The near sand bank (item 56: one sheet in place of a row of cushions): a lip at the lane, the bank level enough
    to drive on, ripples along it, sand drifted against the sandbags' front, dunes heaped behind the fence."""
    z = 40.0 + 1.8 * _da_noise(x * 0.8, 11) + 0.9 * _da_noise(x * 2.3 + y * 3.0, 12)
    if y < 36:
        z -= (36 - y) * 0.5
    if 150 < x < 336 and 44 < y < 66:                  # the drift against the emplacement's front wall
        kx = min(1.0, (x - 150) / 18.0, (336 - x) / 18.0)
        if 226 < x < 254:                              # (the gap stays clear)
            kx *= max(0.0, abs(x - 240) - 8) / 6.0
        z += 5.5 * kx * ((y - 44) / 22.0) ** 1.6
    if y > 142:                                        # dunes heaped behind the perimeter
        z += (y - 142) * (0.45 + 0.25 * _da_noise(x * 0.6, 13))
    return z


def _da_sandbags(pt, G, rnd):
    """A U-shaped sandbag emplacement round the windsock (x 160-324): a front wall with a gap, its two short side walls
    running back; sacks of uneven size laid overlapping in staggered courses, the top course broken where sacks slumped
    or were taken, sand drifted against the front (item 56: in place of a straight row of identical pills)."""
    gb, gb2 = pt.g(DA["bag"], outline=0.4), pt.g(DA["bag_dk"], outline=0.4)

    def sack(x, y, z, along_x):
        L, D, H = rnd.uniform(6.6, 8.0), rnd.uniform(5.0, 5.8), rnd.uniform(3.6, 4.4)
        r = (L, D, H) if along_x else (D, L, H)
        (gb if rnd.random() < 0.62 else gb2).blob((x + rnd.uniform(-0.8, 0.8), y + rnd.uniform(-0.6, 0.6), z + rnd.uniform(-0.4, 0.4)), r, p=2.4)

    y0 = 66.0
    for (xa, xb) in ((160.0, 228.0), (252.0, 324.0)):
        z0 = min(G.at(xa, y0, 40.0), G.at(xb, y0, 40.0)) + 2.6
        for row in range(3):
            x = xa + (row % 2) * 6.0
            while x <= xb:
                if not (row == 2 and rnd.random() < 0.22):
                    sack(x, y0, z0 + row * 7.2, True)
                x += rnd.uniform(11.4, 12.8)
    for xs in (160.0, 324.0):
        z0 = G.at(xs, y0 + 16, 40.0) + 2.6
        for row in range(3 if xs < 200 else 2):
            yy = y0 + 10.0 + (row % 2) * 5.0
            while yy < y0 + 34:
                sack(xs, yy, z0 + row * 7.2, False)
                yy += rnd.uniform(11.4, 12.8)


def da_mid(st, P):
    pt = Parts()
    rnd = random.Random(67)
    g = pt.g(DA["sand"], outline=0.0)
    kit.terrain(g, -320, 1540, 22, 176, _da_mid_ground, step_x=6.0, step_y=3.0, skirt=64.0)
    G = kit.Ground(g)
    gz = lambda x, y: G.at(x, y, 40.0)  # noqa: E731
    gsc, gsc2 = pt.g(DA["scrub"], outline=0.4), pt.g(DA["scrub_dk"], outline=0.4)
    for i in range(18):
        x, y = rnd.uniform(-250, 1450), rnd.uniform(44, 132)
        if 150 < x < 340 and y < 100:
            continue
        kit.round_bush(gsc if rnd.random() < 0.55 else gsc2, x, y, rnd.uniform(4, 10), seed=1000 + i, z=gz(x, y) - 1.0, flat=0.5)
    _da_sandbags(pt, G, rnd)
    # the near piece (job 5): the gate guardian, a retired jet fighter climbing on its concrete pylon at the bank's front
    gwh = pt.g(DA["gun"], outline=0.4)
    _gate_guardian(pt, 128, 40, gz(128, 40) - 3.0)
    # oil drums and crates
    gdr = pt.g(DA["drum"], finish="metal", outline=0.4)
    for (x, dz) in ((338, 0), (351, 0), (344, 15.4)):
        z = gz(344, 84) - 0.6 + dz
        cyl(gdr, (x, 84, z), (x, 84, z + 15), 6.2, bevel=0.8, segs=14)
    gcr = pt.g(DA["wood"], outline=0.4)
    zc = gz(794, 72) - 0.5
    for (x, dz, s_) in ((784, 0, 1.0), (804, 0, 0.8), (792, 20, 0.7)):
        box(gcr, (x, 72, zc + dz + 10 * s_), (10 * s_, 10 * s_, 10 * s_), p=5, cuts=1)
    # the radio shack (x 860) with an antenna, a lamp
    zs = gz(860, 84) - 1.0
    gw = pt.g(DA["white"], outline=0.5)
    box(gw, (860, 84, zs + 16), (28, 18, 16), p=6, cuts=2)
    box(pt.g(DA["khaki_dk"], outline=0.4), (860, 84, zs + 34), (31, 21, 2.4), p=5, cuts=1)
    gwin = pt.g(DA["gun"], outline=0.0, highlight=False)
    box(gwin, (848, 65.4, zs + 14), (5, 0.6, 9), p=4, cuts=1)
    box(gwin, (872, 65.4, zs + 20), (6, 0.6, 4.4), p=4, cuts=1)
    st.light((872, 64, zs + 20), 6)
    gwh.capsule((880, 90, zs + 36), (880, 90, zs + 110), 0.8)
    gwh.capsule((870, 90, zs + 100), (890, 90, zs + 100), 0.5)
    st.amb("blink", "bd.light", (880, 90, zs + 112), period=1600, tint=0xF2D8C8)
    # the windsock's pole (the sock is a prop)
    sx, sy, sz = DA_SOCK
    gwh.capsule((sx, sy, gz(sx, sy) - 1.0), (sx, sy, sz + 2), 1.1)
    # rocks, half sunk in the sand
    gr = pt.g(DA["mesa_dk"], outline=0.5)
    for i in range(9):
        x, y = rnd.uniform(-240, 1440), rnd.uniform(36, 54)
        if 150 < x < 340:
            continue
        h = rnd.uniform(4, 7)
        rock(gr, (x, y, gz(x, y) + h * 0.3), (rnd.uniform(6, 11), 6, h), seed=900 + i, jag=0.2)
    # round 3 (review 2: sparse): a big hangar in the middle of the near half with a transport nosing out of its open
    # door, fuel trucks and a jeep, a water tower, the perimeter fence behind
    hx, hy, hr, hl = 560.0, 106.0, 54.0, 60.0
    hf = min(gz(hx + sx_, hy + sy_) for sx_ in (-hr, 0, hr) for sy_ in (-hl / 2, hl / 2)) - 0.5   # its floor on the bank
    gmet, gmet2, gd = pt.g(DA["metal"], finish="metal", outline=0.5), pt.g(DA["metal_dk"], outline=0.3), pt.g(DA["gun"], outline=0.0, highlight=False)
    tmp = Geo()
    cyl(tmp, (hx, hy + hl / 2, hf), (hx, hy - hl / 2, hf), hr, bevel=1.4, segs=32)
    tmp.clip((hx, hy, hf), (0, 0, -1))
    kit._merge(gmet, tmp)
    for k in range(6):
        yy = hy - hl / 2 + (k + 0.5) * hl / 6
        ring = Geo()
        cyl(ring, (hx, yy - 0.9, hf), (hx, yy + 0.9, hf), hr + 0.6, bevel=0.2, segs=32)
        ring.clip((hx, yy, hf), (0, 0, -1))
        kit._merge(gmet2, ring)
    door = [(hx + hr * 0.82 * math.cos(math.pi * k / 14), hf + hr * 0.82 * math.sin(math.pi * k / 14)) for k in range(15)]
    gd.slab(door, hy - hl / 2 - 0.8, 1.2)
    st.light((hx, hy - hl / 2 - 2, hf + hr * 0.9), 6)
    fauna.prop_plane(body="#8A8C7A", wing="#7A7C6C", size=1.7)(kit.StaticRig(pt, (hx - 6, hy - hl / 2 - 16, gz(hx - 6, hy - hl / 2 - 16) - 0.5), flip=True))
    fauna.truck(size=1.7)(kit.StaticRig(pt, (700, 62, gz(700, 62) - 0.5), flip=True))
    fauna.truck(size=1.6)(kit.StaticRig(pt, (1340, 70, gz(1340, 70) - 0.5)))
    fauna.jeep(size=1.8)(kit.StaticRig(pt, (400, 56, gz(400, 56) - 0.5)))
    kit.water_tower(pt, -170, 110, gz(-170, 110) - 0.5, 92, 13, wood=DA["metal"], wood_dk=DA["metal_dk"], roof=DA["gun"], steel=DA["gun"])
    # the perimeter fence (item 56: in two runs with a gate, not one line across the whole frame)
    gfe = pt.g(DA["gun"], outline=0.0)
    for x0, x1 in ((-250, 394), (650, 1130)):
        n = int((x1 - x0) / 34)
        for k in range(n + 1):
            x = x0 + k * 34
            z = gz(x, 136)
            gfe.capsule((x, 136, z - 1.0), (x, 136, z + 24), 0.6)
        za, zb = gz(x0, 136), gz(x0 + n * 34, 136)
        for dz in (10, 18, 23):
            gfe.capsule((x0, 136, za + dz), (x0 + n * 34, 136, zb + dz), 0.25)
    # dust drifting across the sand (pale puffs, blown along)
    for x in (300, 760, 1000):
        st.amb("emit", "bd.puff", (x, 40, gz(x, 40) + 6), rate=0.35, speed=3, scale=2.4, tint=0xE8DCC0, alpha=0.24, life=5200, drift=14)
    # date palms by the radio shack and on the left (a set with Desert Bunker, whose towers stand among palms)
    gpf, gpf2, gpt = pt.g(DA["palm"], outline=0.4), pt.g(DA["palm_dk"], outline=0.4), pt.g(DA["trunk"], outline=0.4)
    for i, (x, y, h, lean) in enumerate(((-60, 92, 104, 0.22), (-20, 100, 84, -0.18), (918, 96, 112, -0.2), (956, 104, 92, 0.24), (1260, 98, 100, 0.2))):
        kit.palm(gpf, gpf2, gpt, x, y, h, lean=lean, seed=60 + i, z=gz(x, y) - 1.0, r=0.9)
    pt.flush(st)


# item 56: the light. A hot afternoon with the sun high on the left and a little behind the mesas: their left flanks
# and tops catch it, the faces toward the camera stand in a warm shade, so the great mesa is the frame's darkest mass
# against the brightest light (a towering cumulus behind it, over the desert's haze). Strata, caprock and desert varnish
# are painted along the cliffs by world height.
DA_SUN = (-0.78, 0.22, 0.56)
# the beds by height: a slope-forming base, a dark shale parting, a massive pale sandstone, a thin parting, a ruddier
# bed, the pale caprock sandstone and a parting above it (bottom of each bed, its tone)
DA_BEDS = ((0.0, 1.0), (118.0, 0.8), (123.0, 1.06), (166.0, 0.88), (169.0, 0.95), (198.0, 1.08), (234.0, 0.84), (238.0, 0.99))


def da_far_paint(arr, f, depth, normals):
    import numpy as np
    from world.scenes import skypaint
    X, Y, Z, W = depth[..., 0], depth[..., 1], depth[..., 2], depth[..., 3]
    nz = normals[..., 2]
    rockz = (W > 0.5) & (Y > 540) & (Z > DA_FORM_BASE + 6)
    steep = rockz & (np.abs(nz) < 0.45) & (normals[..., 3] > 0.5)
    c = arr[..., :3].copy()
    # the strata: one layer at one height across every mesa, a faint dip along x; bands of two tones, a darker parting
    # line under each hard bed
    zz = Z + 4.0 * np.sin(X * 0.0061 + 0.8) + 1.2 * np.sin(X * 0.031 + 2.0)
    lv = np.array([b[0] for b in DA_BEDS], np.float32)
    tv = np.array([b[1] for b in DA_BEDS], np.float32)
    idx = np.clip(np.searchsorted(lv, zz, side="right") - 1, 0, len(DA_BEDS) - 1)
    tone = tv[idx]
    line = 1.0
    k = np.where(steep, tone * line, 1.0)[..., None]
    c = c * k
    # the caprock and the desert varnish: the top few px of every cliff run (counted down each column) a darker,
    # redder hard bed; dark streaks hanging from it in some columns, fading downward
    ppl = f["ppl"]
    run = np.zeros(steep.shape, np.float32)
    for r in range(1, steep.shape[0]):
        run[r] = np.where(steep[r], run[r - 1] + 1.0, 0.0)
    run[0] = steep[0]
    cap = steep & (run <= 7.0 * ppl)
    capc = np.array(skypaint.rgb(DA["cap"]), np.float32)
    c = np.where(cap[..., None], c * 0.6 + capc[None, None, :] * 0.32, c)
    # (round 1: thinner and fewer, from the caprock down and gone well above the talus)
    streak = (np.sin(X * 1.31 + 1.3) * np.sin(X * 0.29 + 0.4) * np.sin(X * 0.071)) > 0.62
    fade = np.clip(1.0 - run / (34.0 * ppl), 0.0, 1.0)
    c = c * np.where((steep & streak & ~cap)[..., None], 1.0 - 0.13 * fade[..., None], 1.0)
    out = arr.copy()
    out[..., :3] = c
    # the cliffs' normals smoothed along each row (the height field's steps across an oblique cliff read as planks)
    nb = normals.copy()
    wpx = max(2, int(round(4 * ppl)))
    ker = np.ones(2 * wpx + 1, np.float32) / (2 * wpx + 1)
    for ch in range(3):
        sm = np.apply_along_axis(lambda r: np.convolve(r, ker, mode="same"), 1, normals[..., ch] * rockz)
        wt = np.apply_along_axis(lambda r: np.convolve(r, ker, mode="same"), 1, rockz.astype(np.float32))
        nb[..., ch] = np.where(rockz & (wt > 0.3), sm / np.maximum(wt, 1e-6), normals[..., ch])
    out = skypaint.sun_shade(out, nb, sun=DA_SUN, lit=0xFFF0D8, shade=0x4A3A44, kl=0.12, ks=0.3, t_shade=0.04)
    # the hero's value: the great mesa's shaded faces graded deeper, so its mass carries the frame's strongest contrast
    # against the cloud behind it (its lit flanks keep their light)
    hx, hy = DA_HERO
    m = (np.abs(X - hx) < 260) & (np.abs(Y - hy) < 90) & rockz & (out[..., :3].mean(-1) < 0.62)
    out[..., :3] = np.where(m[..., None], out[..., :3] * 0.84, out[..., :3])
    # cloud shadows on the desert's plan: one over the left buttes, one over the right escarpment, the base in the sun
    return skypaint.ground_light(out, f, shadows=[(-150, 690, 240, 140), (1230, 720, 300, 160), (900, 420, 220, 90)],
                                 lights=[(560, 360, 640, 140)], top=200, bottom=1000, shade=0x5A4650, sun=0xFFF0D0, ks=0.24, kl=0.1,
                                 seed=23, depth=depth)


da_far_paint.wants_depth = True
da_far_paint.wants_normals = True


def da_mid_paint(arr, f, normals):
    """The near bank: the side sun on every form; a cloud's shadow over the left (the water tower, the palms)."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=DA_SUN, lit=0xFFF0D8, shade=0x4A3A44, kl=0.12, ks=0.24)
    return skypaint.ground_light(arr, f, shadows=[(-140, 0, 420, 0), (1240, 0, 300, 0)], columns=True, shade=0x5A4650, ks=0.2, seed=29)


da_mid_paint.wants_normals = True


def da_sky(arr, f, normals):
    """Desert Airbase: a hot, pale afternoon. One cumulus has built over the desert behind the great mesa, its sunlit
    flank the brightest light in the frame; smaller heaps step down toward the horizon on the right, a torn veil of high
    streaks drifts over the left, a band of dust haze lies along the horizon. No sun disc: it stands high on the left,
    out of frame, and the light carries it."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    # the escarpments lit by the same sun, softer under the haze
    arr = sp.sun_shade(arr, normals, sun=DA_SUN, lit=0xFFF0D8, shade=0x6A5E6A, kl=0.08, ks=0.16, t_shade=0.04)
    sky = sp.Sky(f, sun=(-0.7, 0.5, 0.5))
    warm = lambda t: skies.warm(t, 0.5, 0xFFE8C8)  # noqa: E731
    skies.streaks(sky, -214, ((-160, 240, 7, 1), (520, 170, 6, 2), (1060, 260, 8, 4), (1380, 150, 6, 5)), tones=warm(skies.STREAK))
    # smaller heaps stepping down toward the horizon on the right, their bases lower and smaller the farther they are
    for (x, base, w, h, seed, peaks) in ((900, -244, 110, 28, 31, [(0.1, 1.0, 0.45)]), (1150, -252, 150, 40, 32, [(-0.2, 1.0, 0.4), (0.35, 0.64, 0.3)]),
                                         (1420, -238, 80, 20, 33, [(0.0, 1.0, 0.5)])):
        skies.cu(sky, x, base, w, h, peaks, seed, warm(skies.TONES_FAR))
    # behind the great mesa: the tower of cloud, its lit flank the brightest light
    # (round 1: many small cauliflower lobes in place of three big balls, its top lower so the lit flank shows under
    # the phone's bar; a flat shaded base)
    lobes = sp.heap(330, -242, 380, 184, peaks=[(-0.34, 1.0, 0.22), (-0.02, 0.84, 0.2), (0.3, 0.66, 0.18), (0.6, 0.42, 0.16)], seed=21, lean=0.08,
                    r_top=0.055, r_bot=0.12, density=0.6)
    sp.paint_heap(sky, lobes, -242, -426, warm((0xFFFFFA, 0xF6F0E6, 0xE2DCD6, 0xD2CCCA)), edge=0.05)
    sp.base_band(sky, 330, -242, 370, 9, 0xD6CEC6, 0xE2DAD2, seed=5)
    return sp.over_under(arr, sky.buf)


da_sky.wants_normals = True


def _placed(pt, build, at, pitch=0.0, s=1.0):
    """Draws a prop builder into a temporary Parts and adds it to `pt` turned `pitch` degrees nose-up (about y) and moved
    to `at` (job 5: the gate guardian)."""
    from mathutils import Matrix
    tmp = Parts()
    build(kit.StaticRig(tmp, (0.0, 0.0, 0.0), s=s))
    m = Matrix.Translation(at) @ Matrix.Rotation(math.radians(-pitch), 4, "Y")
    for key in tmp.order:
        geo = tmp.groups[key]
        if geo.bm.verts:
            color, finish, outline, glow, highlight = key
            pt.g(color, finish, outline, glow, highlight)._add_bm(geo.bm, m)
        geo.bm.free()


def _gate_guardian(pt, x, y, z):
    """A retired jet fighter on a pylon (job 5; Desert Airbase's near piece): a stepped concrete plinth, a tapering pylon,
    the jet in grey climbing to the right at 26 degrees."""
    gc, gc2 = pt.g(DA["concrete"], outline=0.5), pt.g(DA["concrete_dk"], outline=0.5)
    box(gc2, (x, y, z + 3), (26, 16, 3), p=6, cuts=1)
    box(gc, (x, y, z + 8), (19, 12, 2.4), p=6, cuts=1)
    box(gc, (x, y, z + 50), (7, 6, 40), p=6, cuts=1, taper=(1.3, 0.8))
    _placed(pt, fauna.jet(body="#8A8E8C", wing="#767A78", canopy="#3E4650", size=1.0), (x - 6, y, z + 72), pitch=26.0, s=2.3)


def _dish(rig):
    rig.joint("d", "all", (0, 0, 0))
    g = Geo().lathe([(0.01, 0), (14, 2.6), (16, 6.4), (15, 6.8), (0.01, 3.2)], (0, 0, 0), (-0.6, -1, 0.2), segs=22)
    rig.part("d", g, "#D8D2C2", finish="gloss", outline=0.4)
    rig.part("d", Geo().capsule((0, -1, 0.5), (0, -10, 1.2), 0.8), "#3A3F45", outline=0.2)
    rig.part("d", Geo().capsule((0, 3, -2), (0, 3, -9), 1.4), "#3A3F45", outline=0.3)


def _sock(rig):
    """The windsock: a striped cone on a ring, its tail joint flutters (frames)."""
    rig.joint("s", "all", (0, 0, 0))
    rig.part("s", Geo().lathe([(3.4, 0), (3.6, 0), (3.6, 1.0), (3.4, 1.0)], (0, 0, 0), (1, 0, 0), segs=14), "#5E5C54", outline=0.3)
    for k in range(4):
        j = f"t{k}"
        rig.joint(j, "s" if k == 0 else f"t{k - 1}", (1 + k * 6, 0, 0))
        r0, r1 = 3.4 - k * 0.6, 3.4 - (k + 1) * 0.6
        rig.part(j, Geo().lathe([(r0, 0), (r1, 6.2), (r1 - 0.3, 6.2), (r0 - 0.3, 0)], (1 + k * 6, 0, 0), (7 + k * 6, 0, 0), segs=14),
                 "#C8A890" if k % 2 == 0 else "#E6E0D0", outline=0.4)


def _sock_pose(f):
    a = [(-6, -4, -2, 0), (-4, 2, 6, 8), (-6, -2, 4, 2), (-8, -8, -4, -6)][f]
    return {"s": {"r": -10}, **{f"t{k}": {"r": a[k]} for k in range(4)}}


def da_props():
    dish = _scr(DA_DISH, DA_FAR_E)
    sock = _scr(DA_SOCK, DA_MID_E)
    vulture = fauna.bird_v(body="#5E544E", wing="#3E3632", tip="#2E2826", span=34, size=1.1)   # world wave C
    ring = [[i * 3, round(860 + 90 * math.cos(math.pi * i / 3)), round(-262 + 16 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    y = DA_RUNWAY_SCR
    plist = [
        Prop("dish", "far", _dish, [{"d": {"rz": a}} for a in (-40, -14, 14, 40)], (40, 22, 18), dish[1]),
        Prop("sock", "mid", _sock, [_sock_pose(f) for f in range(4)], (40, 10, 14), sock[1]),
        Prop("plane", "far", fauna.prop_plane(size=1.0, prop_frame=0), [{}], (100, 34, 4), y),
        Prop("planeb", "far", fauna.prop_plane(size=1.0, prop_frame=1), [{}], (100, 34, 4), y),
        Prop("planeu", "far", fauna.prop_plane(size=1.0, prop_frame=1, gear=False), [{}], (100, 34, 4), y),
        Prop("vulture", "far", vulture, [fauna.bird_v_pose(f) for f in range(5)], (50, 26, 26), ring[0][2]),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"dish_{k}" for k in range(4)], "fps": 1.5, "pingpong": True, "at": dish},
        {"kind": "loop", "layer": "mid", "frames": [f"sock_{k}" for k in range(4)], "fps": 4, "at": sock},
        {"kind": "path", "layer": "far", "fps": 12, "periodS": 45,
         "keys": [[0, 1560, y, 0, 0], [0.6, 1500, y, 1, 0], [10, 900, y, 1, 0], [15, 420, y, 1, 0], [17.4, 120, y - 22, 1, 0], [20, -200, y - 90, 1, 0],
                  [21.2, -360, y - 120, 0, 0]],
         "group": [{"frames": ["plane_0", "planeb_0"]}]},
        {"kind": "path", "layer": "far", "fps": 7, "periodS": 18, "keys": ring,
         "group": [{"frames": ["vulture_4", "vulture_4", "vulture_4", "vulture_0", "vulture_1", "vulture_2", "vulture_3"]},
                   {"frames": ["vulture_4", "vulture_4", "vulture_0", "vulture_1", "vulture_2", "vulture_3", "vulture_4"], "dx": -30, "dy": 10, "phase": 3}]},
    ]
    return plist, sprites


# -- Monsoon River (round 3; Epic, Wardrobe Crate; a set with Jungle Outpost) --------------------------
MR_PAL = dict(skyTop=0x9AAAAA, skyBottom=0xD8DCD4, light=0xF2F2EA, far=0x7E8C7E, mid=0x66765E, near=0x4E5C48)
MR = dict(
    jungle=0x4F7A4A, jungle_dk=0x3F6440, jungle_lt=0x66905C, moss=0x6E8A58, mud=0x7A6A52, mud_lt=0x8E7E64, mist=0xD8DCD4,
    rock=0x7E8478, rock_dk=0x646A60, temple=0x9A9A88, temple_dk=0x7E7E6E, water=0x8A9078, water_hi=0xC8CEC0, fall=0xD6DCD6,
    fall2=0xBCC6C2, thatch=0x7A6A4A, thatch_dk=0x5E5038, bamboo=0xA49A74, wood=0x6E5A46, wood_dk=0x564636, palm=0x5E7E4A, palm_dk=0x4A6A3E,
    trunk=0x6E5E4C, rope=0x8A7A5E, lamp=0x4A4440, dark=0x2E302C,
)
# item 56: the sky is painted (mr_sky): no sun disc in the monsoon
MR_SKY = {"top": "#9AAAAA", "bottom": "#D8DCD4", "horizon": "#E2E4DE", "cloudTint": "#E6E8E4", "celestial": "none",
          "clouds": 0.0, "smog": 0.2}
MR_FAR_E = math.radians(8.0)
MR_MID_E = math.radians(12.0)
MR_FALL = (420.0, 622.0, 146.0, 88.0)      # the great waterfall (far): x, depth, lip z, drop (item 56: from a cave at the
MR_FALL2 = (1170.0, 640.0, 176.0, 110.0)   # back of the cleft between the two karst towers); the second fall (far)
MR_RIVER_Y = 116.0                         # the river along the mid strip (its centre, depth)
MR_BOAT_Y = -64.0                          # the patrol boat's waterline (mid, screen lu)
MR_FOG_FAR = -120.0
MR_FOG_MID = -74.0


# item 56 (the audit: "the canopy is identical puffs", "the rope bridge hangs in the sky", "the waterfall springs from a
# flat top"): the far jungle is one height field. Limestone karst towers (the Desert's landform engine with a rounded
# crown, sheer grey faces, almost no talus) rise from rolling jungle; the canopy is crowns grown on that ground as bumps
# of their own sizes and tones (emergent giants standing over the rest, gaps of dark understorey between groups), so it
# reads as a forest roof, not a heap of balls. The great fall pours from a cave at the back of the cleft between two
# towers, and the rope bridge spans the cleft from tower top to tower top. Mist bands are painted in the far strip's hook.
class _MrCrowns:
    """Tree crowns over a ground: jittered centres `spacing` apart, each a dome of its own radius and height and a tone
    (0-3); a few emergents twice the size; holes where a slow noise is low (the understorey shows)."""

    def __init__(self, x0, x1, y0, y1, spacing, seed, emergent=0.05):
        rnd = random.Random(seed)
        self.s = spacing
        self.cells = {}
        y = y0
        while y <= y1:
            x = x0
            while x <= x1:
                cx, cy = x + rnd.uniform(-0.45, 0.45) * spacing, y + rnd.uniform(-0.45, 0.45) * spacing
                gapn = math.sin(cx * 0.013 + 1.3) + math.sin(cx * 0.031 + cy * 0.02 + 4.0) * 0.7
                if gapn > -1.1 or rnd.random() < 0.3:
                    big = rnd.random() < emergent
                    r = spacing * rnd.uniform(0.62, 0.95) * (1.9 if big else 1.0)
                    h = r * rnd.uniform(0.3, 0.44) + (8.0 if big else 0.0)
                    # (tones in stands: a slow noise picks the stand's tone, one crown in five its own)
                    sn = math.sin(cx * 0.021 + cy * 0.013 + 0.7) + math.sin(cx * 0.0083 - cy * 0.031 + 2.2)
                    tone = (0 if sn > 0.6 else 1 if sn < -0.6 else 3) if rnd.random() < 0.8 else rnd.choice((0, 1, 2, 3))
                    if big:
                        tone = 2
                    self.cells.setdefault((int(cx // spacing), int(cy // spacing)), []).append((cx, cy, r, h, tone))
                x += spacing
            y += spacing * 0.8

    def at(self, x, y):
        i, j = int(x // self.s), int(y // self.s)
        best, tone = 0.0, -1
        for di in (-2, -1, 0, 1, 2):
            for dj in (-2, -1, 0, 1, 2):
                for (cx, cy, r, h, t) in self.cells.get((i + di, j + dj), ()):
                    q = 1.0 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r)
                    if q > 0:
                        b = h * math.sqrt(q)
                        if b > best:
                            best, tone = b, t
        return best, tone


class _MrField(_DaField):
    """The far jungle: ground and karst towers (`_DaField`), crowns grown on everything but the sheer faces.
    zone: 0-3 a crown's tone, 4 the understorey, 5 rock face, 6 the plunge pools' gravel."""

    def __init__(self, ground, forms, crowns):
        super().__init__(ground, forms)
        self.crowns, self.memo2 = crowns, {}

    def eval2(self, x, y):
        key = (round(x, 3), round(y, 3))
        hit = self.memo2.get(key)
        if hit is None:
            z, zone = self.eval(x, y)
            if zone == 1:
                tone = 0
                for fm in self.forms:
                    if getattr(fm, "tone", 0):
                        r = fm.at(x, y)
                        if r is not None and abs(r[0] - z) < 1e-6:
                            tone = fm.tone
                            break
                hit = (z, (5, 7, 8)[tone])
            else:
                b, t = self.crowns.at(x, y)
                if zone == 0:
                    b *= 0.8
                hit = (z + b, t if b > 0.6 else 4)
            self.memo2[key] = hit
        return hit

    def z(self, x, y):
        return self.eval2(x, y)[0]

    def zone(self, x, y):
        return self.eval2(x, y)[1]


def _mr_ground(x, y):
    """The jungle's rolling ground: the river bank low at the front, rising into ridges behind, a dip where each fall's
    stream runs down to the river."""
    k = max(0.0, min(1.0, (y - 450.0) / 230.0))
    z = 36.0 + k * k * (110.0 + 40.0 * _da_noise(x * 0.45, 61) + 10.0 * _da_noise(x * 0.9 + y * 0.3, 62))
    for fx in (MR_FALL[0], MR_FALL2[0]):
        z -= 14.0 * k * math.exp(-((x - fx) / 34.0) ** 2)
    return z


# the karst: the two towers either side of the great fall's cleft (their tops level with the bridge's posts), the cleft's
# back wall the fall pours from, a terraced spur for the temple, the second fall's tower and others standing alone
MR_KARST = (
    dict(x=364, y=584, rx=40, ry=30, top=200, seed=81, dome=10, dome_r=20, tone=1, plan=((-38, -26), (-6, -30), (34, -24), (40, 6), (30, 30), (-10, 32), (-42, 14))),
    dict(x=480, y=588, rx=44, ry=32, top=196, seed=82, dome=12, dome_r=22, tone=1, plan=((-42, -22), (-4, -30), (36, -26), (46, 4), (28, 32), (-14, 34), (-44, 10))),
    dict(x=422, y=646, rx=70, ry=40, top=136, seed=83, dome=8, dome_r=30, tone=1, notches=(), plan=((-70, -32), (-20, -38), (24, -38), (72, -30), (80, 10), (30, 40), (-40, 40), (-80, 6))),
    dict(x=1170, y=672, rx=70, ry=44, top=170, seed=85, dome=18, dome_r=30, plan=((-66, -42), (-16, -48), (30, -46), (70, -30), (74, 14), (20, 44), (-48, 40), (-78, 2))),
    dict(x=40, y=700, rx=40, ry=30, top=214, seed=86, dome=16, dome_r=24, tone=2),
    dict(x=-150, y=690, rx=36, ry=28, top=190, seed=87, dome=12, dome_r=18),
    dict(x=930, y=676, rx=28, ry=24, top=132, seed=88, dome=10, dome_r=16),
    dict(x=1400, y=670, rx=44, ry=32, top=210, seed=89, dome=14, dome_r=22),
)


class _MrKarst:
    """(REVIEW round 1, item 1: the towers read as drums) a tower of karst limestone: stacked tiers, each a wall that
    bulges out and rounds over at its top into a ledge (vegetation grows on the ledges: zone 0), the next tier rising
    from further in, so the side swells and pinches; V notches cut down through all of them; a rounded, uneven summit
    set off-centre (the tower narrows and leans toward it). zone: 0 ledge or summit, 1 wall, 2 its little scree.
    `tone` picks the rock's value (0 the common rock, 1 the hero's dark, 2 a pale one pushed back)."""

    def __init__(self, x, y, base, rx, ry, top, seed, plan=None, dome=10.0, dome_r=20.0, tone=0, notches=None):
        rnd = random.Random(seed * 31 + 7)
        self.x, self.y, self.base, self.top, self.seed, self.tone = x, y, base, top, seed, tone
        self.plan = plan or _angular_plan(rx, ry, seed)
        self.dome, self.dome_r = dome, dome_r
        span = min(rx, ry)
        n = rnd.choice((2, 3, 3, 4))
        cuts = sorted(rnd.uniform(0.25, 0.85) for _ in range(n - 1))
        hs = [0.0] + [c * top for c in cuts] + [top]
        self.tiers, c, ox, oy = [], 0.0, 0.0, 0.0
        lean = rnd.choice((-1.0, 1.0))
        for i in range(n):
            r = max(4.0, rnd.uniform(0.08, 0.2) * span)             # how far the tier's top rounds inward
            ledge = max(4.0, rnd.uniform(0.04, 0.18) * span) if i < n - 1 else 0.0
            self.tiers.append((hs[i], hs[i + 1], c, r, ox, oy))
            c += r + ledge
            ox += lean * rnd.uniform(0.0, 0.14) * span                 # each tier set off the last: the tower leans
            oy += rnd.uniform(-0.06, 0.06) * span
        self.inner = c                                             # the summit starts this far in
        self.off = (rnd.uniform(-0.25, 0.25) * rx, rnd.uniform(-0.15, 0.15) * ry)   # the summit's lean
        self.notches = notches if notches is not None else [(x + rnd.uniform(-0.7, 0.7) * rx, rnd.uniform(3, 7), rnd.uniform(5, 12))
                                                            for _ in range(rnd.choice((1, 2, 2, 3)))]
        self.reach = max(max(abs(p[0]) for p in self.plan), max(abs(p[1]) for p in self.plan)) + 18

    def at(self, x, y):
        if abs(x - self.x) > self.reach or abs(y - self.y) > self.reach:
            return None
        d = _poly_sd(x - self.x, y - self.y, self.plan)
        for (gx, w, dep) in self.notches:
            d += dep * max(0.0, 1.0 - abs(x - gx) / w)
        D = -d
        if D < 0.0:                                                # a narrow scree at the foot
            t = -D / 8.0
            if t >= 1.0:
                return None
            return self.base + 10.0 * (1.0 - t) ** 2, 2
        b = self.base
        best, zone, last_in = b, 0, False
        for i, (h0, h1, c0, r, ox, oy) in enumerate(self.tiers):
            Di = D if i == 0 else -_poly_sd(x - self.x - ox, y - self.y - oy, self.plan) - sum(
                dep * max(0.0, 1.0 - abs(x - gx) / w) for (gx, w, dep) in self.notches)
            if Di < c0:
                continue
            if Di < c0 + r:
                zz = b + h0 + (h1 - h0) * ((Di - c0) / r) ** 0.22
                if zz > best:
                    best, zone = zz, 1                             # the wall, rounding over at its top
                last_in = False
            else:
                if b + h1 > best:
                    best, zone = b + h1, 0                         # this tier's ledge
                last_in = i == len(self.tiers) - 1
        if not last_in:
            return best, zone
        # the summit: a rounded crown leaning off-centre, with a little noise
        ox, oy = self.tiers[-1][4], self.tiers[-1][5]
        ds = -_poly_sd(x - self.x - ox - self.off[0] * 0.5, y - self.y - oy - self.off[1], [(px * 0.8, py * 0.8) for px, py in self.plan])
        lift = self.dome * math.sqrt(max(0.0, min(1.0, ds / self.dome_r))) + 1.6 * _da_noise(x * 2.0 + y, self.seed)
        return b + self.top + max(0.0, lift), 0


def _mr_forms(specs, base):
    return [_MrKarst(s["x"], s["y"], base, s["rx"], s["ry"], s["top"], s["seed"], plan=[(px, py) for px, py in s["plan"]] if "plan" in s else None,
                     dome=s.get("dome", 10.0), dome_r=s.get("dome_r", 20.0), tone=s.get("tone", 0), notches=s.get("notches"))
            for s in specs]


def mr_back(st, P):
    """Misty jungle ridges, layer behind layer, with limestone karst towers rising out of them in two groups (sheer grey
    faces under rounded jungle crowns, each its own plan and height; lowest under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    ridge(st, hz(MR["jungle_dk"], 0.6), -300, 1500, -40, 190, 1500, 23, lumps=10, jag=0.12, peaks=False)
    pt = Parts()
    specs = (dict(x=-150, y=1440, rx=40, ry=30, top=250, seed=91, dome=18, dome_r=22), dict(x=-80, y=1450, rx=28, ry=22, top=196, seed=92, dome=12, dome_r=14),
             dict(x=40, y=1430, rx=48, ry=34, top=292, seed=93, dome=22, dome_r=26), dict(x=118, y=1440, rx=30, ry=24, top=214, seed=94, dome=14, dome_r=16),
             dict(x=1420, y=1440, rx=42, ry=30, top=254, seed=98, dome=16, dome_r=22))
    # (round 2 nit: the hazed towers behind the right-hand karst still read as glass tubes; they are dropped into the
    # rain bank, which stands there)
    specs = [dict(sp, rx=sp["rx"] * 1.3, ry=sp["ry"] * 1.3, top=sp["top"] * 0.8) for sp in specs]   # (round 1: tall pale tubes)
    field = _DaField(lambda x, y: -60.0, _mr_forms(specs, -40.0))
    groups = (pt.g(hz(MR["jungle"], 0.5), outline=0.0), pt.g(hz(MR["rock"], 0.46), outline=0.0), pt.g(hz(MR["jungle_dk"], 0.5), outline=0.0),
              pt.g(hz(MR["jungle_dk"], 0.55), outline=0.0))
    kit.terrain_split(groups, -230, 1500, 1380, 1500, field.z, field.zone, step_x=3.0, step_y=3.0, skirt=30.0)
    pt.flush(st)
    ridge(st, hz(MR["jungle"], 0.5), -300, 1500, -40, 150, 1360, 29, lumps=13, jag=0.1, peaks=False)


def _falls(pt, st, fall, rnd, width=5):
    """A waterfall from a cliff lip: sheeted columns, a white splash, mist at its foot (the sheen is a prop)."""
    fx, fy, fz, drop = fall
    gw, gw2 = pt.g(MR["fall"], finish="gloss", outline=0.4), pt.g(MR["fall2"], finish="gloss", outline=0.3)
    for k in range(width):
        x = fx - (width - 1) * 3.5 + k * 7
        L = drop * rnd.uniform(0.92, 1.0)
        (gw if k % 2 == 0 else gw2).lathe([(0.01, 0), (5.6, 2), (4.8, L * 0.5), (6.2, L * 0.96), (0.01, L)], (x, fy - 18, fz), (x, fy - 18, fz - L), segs=9)
    pt.g(MR["water"], finish="gloss", outline=0.3).blob((fx, fy - 20, fz - drop - 1), (width * 6 + 10, 10, 1.6), p=2.4, cuts=3)
    gf2 = pt.g(MR["mist"], outline=0.15)
    for k in range(width + 3):
        t = k / (width + 2)
        r = rnd.uniform(4, 8) * (1.2 - 0.5 * abs(2 * t - 1))
        (gw if k % 2 else gf2).blob((fx - width * 5 + t * width * 10, fy - 24 - rnd.uniform(0, 3), fz - drop + r * 0.6 + rnd.uniform(0, 3)), (r, r * 0.7, r * 0.75),
                                    p=2.0, cuts=3)
    for k in range(3):
        gf2.blob((fx - 10 + k * 10, fy - 22, fz - drop + 12 + k % 2 * 4), (rnd.uniform(9, 13), 6, rnd.uniform(6, 8)), p=2.0, cuts=3)


def mr_far(st, P):
    pt = Parts()
    rnd = random.Random(151)
    # 1. the jungle and the karst, one ground with its canopy grown on it
    crowns = _MrCrowns(-360, 1600, 430, 780, 15.0, seed=153, emergent=0.06)
    field = _MrField(_mr_ground, _mr_forms(MR_KARST, 30.0), crowns)
    groups = (pt.g(MR["jungle"], outline=0.0, highlight=False), pt.g(MR["jungle_dk"], outline=0.0, highlight=False),
              pt.g(MR["jungle_lt"], outline=0.0, highlight=False), pt.g(mixc(MR["moss"], MR["jungle"], 0.4), outline=0.0, highlight=False),
              pt.g(mixc(MR["jungle_dk"], MR["dark"], 0.35), outline=0.0, highlight=False), pt.g(MR["rock"], outline=0.0), pt.g(MR["mud"], outline=0.0),
              pt.g(mixc(MR["rock_dk"], MR["dark"], 0.3), outline=0.0), pt.g(mixc(MR["rock"], MR["mist"], 0.4), outline=0.0))
    kit.terrain_split(groups, -340, 1580, 440, 780, field.z, field.zone, step_x=3.0, step_y=3.0, skirt=40.0)
    G = kit.Ground(*groups)
    for fall in (MR_FALL, MR_FALL2):
        fx, fy, fz, drop = fall
        k_ = drop / 168
        _falls(pt, st, fall, rnd)
        # a karst spring: the river comes out of a cave in the limestone face and pours over its sill
        # (round 1: two shower heads; each mouth its own shape, a ragged rock lip over it)
        gcv = pt.g(MR["dark"], outline=0.0, highlight=False)
        big = fall is MR_FALL
        cw, ch_ = (17 * k_ + 4, 12 * k_ + 4) if big else (9 * k_ + 3, 20 * k_ + 4)
        rc = random.Random(int(fx))
        mouth = [(fx - cw, fz - 1), (fx + cw * 0.8, fz - 1)]
        for j in range(11):
            a = math.pi * j / 10
            rr = 1.0 + rc.uniform(-0.18, 0.12)
            mouth.append((fx + cw * math.cos(a) * rr * (0.9 if j < 5 else 1.0), fz + ch_ * 0.35 + ch_ * 0.65 * math.sin(a) * rr))
        gcv.slab(mouth, fy - 18.6, 1.2)
        glip = pt.g(mixc(MR["rock_dk"], MR["dark"], 0.2), outline=0.3)
        outer, inner = [], []
        for j in range(13):                                         # a ragged lip: a band of rock round the mouth's top
            a = math.pi * j / 12
            ro = 1.0 + rc.uniform(0.18, 0.42)
            outer.append((fx + cw * math.cos(a) * ro, fz + ch_ * 0.35 + ch_ * 0.65 * math.sin(a) * ro + (rc.uniform(0, 3) if j % 3 == 1 else 0)))
            inner.append((fx + cw * math.cos(a) * 0.98, fz + ch_ * 0.35 + ch_ * 0.65 * math.sin(a) * 0.98))
        glip.slab(outer + inner[::-1], fy - 19.4, 1.0)
        pt.g(MR["water"], finish="gloss", outline=0.3).blob((fx, fy - 20.4, fz + 1.4), (cw * 0.86, 3.2, 2.0), p=2.6, cuts=2)
        kit.note_fall((fx, fy, fz), (fx, fy, fz + ch_))
        # vines hanging from the cave's brow (uneven lengths)
        gvn = pt.g(MR["jungle_dk"], outline=0.0)
        for j in range(5):
            vx = fx - cw + j * cw * 0.5 + rnd.uniform(-1.5, 1.5)
            gvn.capsule((vx, fy - 19.4, fz + ch_ + 2), (vx + rnd.uniform(-1, 1), fy - 19.4, fz + ch_ - rnd.uniform(8, 22)), 0.6)
        # the stream from the plunge pool down to the river, in its own gully
        gst = pt.g(mixc(MR["water"], MR["jungle_dk"], 0.3), outline=0.0, highlight=False)
        y0 = fy - 30
        prev = None
        for j in range(12):
            yy = y0 - j * (y0 - 444) / 11
            xx = fx + 6 * math.sin(j * 0.9)
            zz = G.at(xx, yy, fz - drop) + 0.6
            if prev is not None:
                gst.capsule(prev, (xx, yy, zz - 0.8), 2.2 * k_ + 1.0, 2.2 * k_ + 1.0)
            prev = (xx, yy, zz)
    # 2. the rope bridge (the signature) across the cleft in front of the great fall, from tower top to tower top: a plank
    # deck sagging between two pairs of posts on small plank platforms, rope rails and hangers
    fx, fy, fz, drop = MR_FALL
    # (round 1: the towers are tiered now; the bridge's ends sit on the two summits, found by walking in from the cleft)
    by_ = fy - 44
    def summit_edge(xs):                      # the first point, walking out from the cleft, near that tower's summit
        zs = [(xx, G.at(xx, by_, 0.0)) for xx in xs]
        zmax = max(z for _, z in zs)
        return next(xx for xx, z in zs if z >= zmax - 6.0)
    x0 = summit_edge([fx - 14 - 2 * i for i in range(50)]) + 4
    x1 = summit_edge([fx + 14 + 2 * i for i in range(50)]) - 4
    za, zb_ = G.at(x0 - 6, by_, 230.0), G.at(x1 + 6, by_, 230.0)
    zdeck = min(za, zb_) + 6
    sag = 8
    gwd, grp = pt.g(MR["wood"], outline=0.3), pt.g(MR["rope"], outline=0.0, highlight=False)
    for (xp, zp, sx) in ((x0, za, -1), (x1, zb_, 1)):
        box(gwd, (xp + sx * 7, by_, zp + 1.0), (11, 10, 1.0), p=6, cuts=1)                       # the platform
        for dy in (-7, 7):
            gwd.capsule((xp, by_ + dy, zp - 2), (xp, by_ + dy, zdeck + 16), 1.5)
    deck = []
    for k in range(13):
        t = k / 12
        x = x0 + (x1 - x0) * t
        z = zdeck - sag * (1 - (2 * t - 1) ** 2)
        deck.append((x, by_, z))
        box(gwd, (x, by_, z), (3.0, 6, 0.9), p=6, cuts=1)
    for dz, dy in ((11, -6.4), (11, 6.4)):
        for (a, b) in zip(deck, deck[1:]):
            grp.capsule((a[0], a[1] + dy, a[2] + dz), (b[0], b[1] + dy, b[2] + dz), 0.6)
    for k in range(0, 13, 2):
        grp.capsule((deck[k][0], deck[k][1] - 6.4, deck[k][2]), (deck[k][0], deck[k][1] - 6.4, deck[k][2] + 11), 0.4)
    st.mark("rope bridge", "landmark", (x0 - 10, by_ - 8, zdeck - 30), (x1 + 10, by_ + 8, zdeck + 16))
    # 3. the temple ruin on the ridge right of the falls (round 1: a stack of rounded slabs read as a cake): a shrine of
    # crisp stone terraces, each with its own step back and a stair up its front, a sanctuary tower with a corbelled top
    # (courses stepping inward to a finial), its door; fallen blocks at its foot, roots over the terraces, a fire
    tx, ty = 652.0, 604.0
    tz = min(G.at(tx + dx, ty + dy, 90.0) for dx in (-50, 0, 50) for dy in (-30, 30)) - 2.0
    stn, stn_dk, stn_lt = MR["temple"], MR["temple_dk"], mixc(MR["temple"], 0xE8E8DC, 0.25)
    zz = tz
    for k, (hw, hd, hh) in enumerate(((54, 32, 9), (42, 26, 8), (32, 21, 7))):
        kit.faceted_box(pt, stn if k % 2 == 0 else stn_dk, (tx + k * 1.5, ty, zz + hh / 2), (hw, hd, hh / 2), outline=0.35)
        kit.faceted_box(pt, stn_lt, (tx + k * 1.5, ty - hd + 0.6, zz + hh - 0.5), (hw + 0.4, 0.8, 0.5), outline=0.0, highlight=False)
        zz += hh
    for k in range(5):                                              # the stair up the front
        kit.faceted_box(pt, stn_dk, (tx - 6, ty - 32 + k * 2.4, tz + 1.2 + k * 4.8), (5, 1.6, 2.4), outline=0.25)
    kit.faceted_box(pt, stn, (tx + 3, ty, zz + 9), (12, 11, 9), outline=0.35)          # the sanctuary
    pt.g(MR["dark"], outline=0.0, highlight=False).slab([(tx - 1, zz), (tx + 7, zz), (tx + 7, zz + 10), (tx + 3, zz + 13), (tx - 1, zz + 10)], ty - 11.6, 0.6)
    cz = zz + 18
    for k in range(5):                                              # the corbelled top: courses stepping inward
        w_ = 12.5 - k * 2.2
        kit.faceted_box(pt, stn_dk if k % 2 else stn, (tx + 3, ty, cz + 1.6), (w_, w_ - 1.0, 1.6), outline=0.3)
        cz += 3.2
    pt.g(stn_dk, outline=0.3).lathe([(0.01, 0), (2.0, 0), (1.2, 3.0), (0.01, 6.0)], (tx + 3, ty, cz), (tx + 3, ty, cz + 6), segs=8)   # the finial
    rf = random.Random(661)
    for k in range(5):                                              # fallen blocks at its foot
        bx_, by2 = tx + rf.uniform(-70, 70), ty - rf.uniform(30, 44)
        kit.faceted_box(pt, stn_dk if k % 2 else stn, (bx_, by2, G.at(bx_, by2, tz) + 1.6), (rf.uniform(3, 5), rf.uniform(2.5, 4), rf.uniform(1.8, 2.8)),
                        yaw=rf.uniform(-30, 30), outline=0.3)
    groot = pt.g(MR["trunk"], outline=0.25)
    for k in range(4):                                              # roots over the terraces
        rx_ = tx + rf.uniform(-40, 30)
        groot.capsule((rx_, ty - 30, tz + 24), (rx_ + rf.uniform(-6, 6), ty - 33, tz + 6), 0.9, 0.5)
        groot.capsule((rx_ + rf.uniform(-6, 6), ty - 33, tz + 6), (rx_ + rf.uniform(-10, 10), ty - 36, tz - 1), 0.5, 0.3)
    gtv = pt.g(MR["jungle_dk"], outline=0.0)                  # creepers hanging over the terraces' fronts
    for k in range(7):
        lvl = k % 3
        vx = tx + rf.uniform(-1, 1) * (50 - lvl * 11)
        vz = tz + 9 + lvl * 8
        gtv.capsule((vx, ty - 33 + lvl * 6, vz), (vx + rf.uniform(-1, 1), ty - 33 + lvl * 6, vz - rf.uniform(5, 11)), 0.9, 0.5)
    st.light((tx + 3, ty - 13, zz + 6), 5)
    st.amb("emit", "bd.puff", (tx - 30, ty - 30, tz + 30), rate=0.3, speed=6, scale=0.7, tint=0xE6E8E2, alpha=0.3, life=3400, drift=4)
    # 4. palms in groups along the bank and the river at the jungle's foot
    gtr = pt.g(MR["trunk"], outline=0.0)
    gp, gp2 = pt.g(MR["palm"], outline=0.3), pt.g(MR["palm_dk"], outline=0.3)
    i = 0
    for (cx, n) in ((-170, 3), (150, 2), (560, 3), (860, 2), (1300, 3)):
        for k in range(n):
            x, y = cx + rnd.uniform(-34, 34), rnd.uniform(452, 476)
            kit.palm(gp, gp2, gtr, x, y, rnd.uniform(40, 62), lean=rnd.uniform(-0.3, 0.3), seed=900 + i, z=G.at(x, y, 36.0) - 1.0, r=0.5)
            i += 1
    box(pt.g(MR["water"], finish="gloss", outline=0.0), (600, 410, 30), (1100, 70, 3), p=6, cuts=2)
    pt.flush(st)


def mr_far_paint(arr, f, depth, normals):
    """The monsoon light: a soft, high, grey light from the left on every crown and face, mist lying in bands along the
    valleys and between the ridges (thicker low down and farther back, torn along x), a darker rain-shadow over the
    right."""
    import numpy as np
    from world.scenes import skypaint
    out = skypaint.sun_shade(arr, normals, sun=(-0.6, -0.1, 0.75), lit=0xF2F4EA, shade=0x2E3A34, kl=0.05, ks=0.3, t_shade=0.2)
    X, Y, Z, W = depth[..., 0], depth[..., 1], depth[..., 2], depth[..., 3]
    tear = 0.55 + 0.45 * np.sin(X * 0.011 + 0.6) * np.sin(X * 0.027 + 2.1)
    band1 = np.exp(-((Z - 66.0) / 12.0) ** 2) * np.clip((Y - 500) / 60.0, 0, 1) * 0.7
    band2 = np.exp(-((Z - (120.0 + 0.0 * X)) / 13.0) ** 2) * np.clip((Y - 600) / 60.0, 0, 1) * 0.8
    tear = np.clip(tear * 1.4 - 0.3, 0, 1)
    m = np.clip((band1 + band2) * tear, 0, 0.55) * (W > 0.5)
    mist = np.array(skypaint.rgb(MR["mist"]), np.float32)
    out[..., :3] = out[..., :3] * (1 - m[..., None]) + mist[None, None, :] * m[..., None]
    return skypaint.ground_light(out, f, shadows=[(1200, 640, 360, 200), (-100, 620, 260, 160)], lights=[(430, 600, 360, 160)], top=430, bottom=900,
                                 shade=0x36443C, sun=0xF2F2E4, ks=0.2, kl=0.08, seed=31, depth=depth)


mr_far_paint.wants_depth = True
mr_far_paint.wants_normals = True


def mr_sky(arr, f):
    """Monsoon River: the wet season's sky, low and heavy. A great bank of rain cloud over the right with a grey veil of
    rain hanging from its base, broken lighter cumulus over the left where the light comes through (the brightest patch
    behind the karst towers and the bridge), ragged scud low over the ridges. No sun disc."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.5))
    grey = lambda t: skies.grey(t, 0.34, 0x8E9894)  # noqa: E731
    # the bright gap behind the towers: a lit heap low over the left-centre
    lobes = sp.heap(420, -250, 340, 120, peaks=[(-0.3, 1.0, 0.3), (0.2, 0.72, 0.26), (0.55, 0.45, 0.2)], seed=41, lean=0.05, r_top=0.15, r_bot=0.26, density=0.64)
    sp.paint_heap(sky, lobes, -250, -370, (0xFAFAF4, 0xE8EAE4, 0xCED2CE, 0xBEC4C2), edge=0.05)
    # the rain bank over the right, its base darker and lower
    lobes = sp.heap(1180, -262, 620, 210, peaks=[(-0.45, 0.8, 0.26), (-0.05, 1.0, 0.3), (0.4, 0.86, 0.26), (0.75, 0.55, 0.2)], seed=42, lean=0.03, r_top=0.13,
                    r_bot=0.22, density=0.66)
    sp.paint_heap(sky, lobes, -262, -472, grey((0xE4E6E2, 0xC6CCC8, 0xA4AEAA, 0x8E9A96)), edge=0.05)
    sp.base_band(sky, 1180, -262, 600, 12, 0x8E9894, 0x9AA4A0, seed=7)
    # smaller cumulus over the left, shrinking toward the horizon
    for (x, base, w, h, seed, peaks) in ((-120, -300, 220, 60, 43, [(-0.2, 1.0, 0.36), (0.3, 0.7, 0.3)]), (100, -262, 120, 32, 44, [(0.1, 1.0, 0.4)]),
                                         (760, -246, 90, 22, 45, [(0.0, 1.0, 0.5)])):
        skies.cu(sky, x, base, w, h, peaks, seed, grey(skies.TONES_FAR))
    skies.streaks(sky, -216, ((-60, 220, 8, 1), (640, 160, 6, 2), (980, 240, 8, 3)), tones=grey(skies.STREAK))
    # the rain veil under the bank: soft slanting streaks, fading downward (painted into the cloud canvas)
    import numpy as np
    ppl = f["ppl"]
    yy, xx = np.mgrid[0:sky.h, 0:sky.w].astype(np.float32)
    X = xx / ppl + f["x0"]
    Y = yy / ppl + f["yTop"]
    u = X + (Y + 262) * 0.18
    veil = np.clip(1 - np.abs(u - 1180) / 300, 0, 1) ** 1.5 * np.clip((Y + 262) / 30, 0, 1) * np.clip(1 - (Y + 262) / 140, 0, 1)
    veil *= 0.55 + 0.45 * np.sin(u * 0.21) * np.sin(u * 0.047 + 1.0)
    col = np.broadcast_to(np.array(sp.rgb(0x8E9A96), np.float32), (sky.h, sky.w, 3)).copy()
    sky._over(0, sky.h, 0, sky.w, col, np.clip(veil * 0.45, 0, 0.45).astype(np.float32))
    return sp.over_under(arr, sky.buf)


def _stilt_hut(pt, st, x, y, z, w, h, seed=0, kind="hut", pitch=1.5, along=False, leanto=False):
    """A stilt house over the water's edge: bamboo walls on a platform raised on poles, a steep thatched
    roof, a ladder down, a lantern by the door. Returns the lantern point. Job 5: `kind` "long" is the longhouse (its
    roof's ridge along the bank, low eaves), "granary" a rice store on posts with rat guards under a steep cap."""
    rnd = random.Random(seed)
    gb, gt, gw, gd = pt.g(MR["bamboo"], outline=0.5), pt.g(MR["thatch"], outline=0.5), pt.g(MR["wood_dk"], outline=0.4), pt.g(MR["dark"], outline=0.0, highlight=False)
    for sx in (-w * 0.42, 0, w * 0.42):
        for sy in (-8, 8):
            gw.capsule((x + sx, y + sy, z - 22), (x + sx, y + sy, z), 1.2)
    box(gw, (x, y, z + 1.2), (w / 2 + 3, 12, 1.2), p=6, cuts=1)
    box(gb, (x, y, z + 2.4 + h / 2), (w / 2, 10, h / 2), p=6, cuts=1)
    if kind == "long":
        # (round 1: its roof read as one flat slab) a steep thatched hip with deep eaves, a ridge roll along its top
        kit.hip_roof(gt, x, y, z + 2.4 + h, w + 8, 30, h * 1.6, oh=5.0)
        pt.g(MR["thatch_dk"], outline=0.3).capsule((x - (w + 8 - 30) / 2, y, z + 2.4 + h * 2.6), (x + (w + 8 - 30) / 2, y, z + 2.4 + h * 2.6), 1.4)
        for k in range(3):
            gd.slab([(x - w * 0.3 + k * w * 0.3 - 3, z + 2.4 + h * 0.3), (x - w * 0.3 + k * w * 0.3 + 3, z + 2.4 + h * 0.3),
                     (x - w * 0.3 + k * w * 0.3 + 3, z + 2.4 + h * 0.75), (x - w * 0.3 + k * w * 0.3 - 3, z + 2.4 + h * 0.75)], y - 10.6, 0.6)
        lamp = (x - w * 0.3 + 6, y - 13, z + 2.4 + h * 0.6)
        pt.g(MR["lamp"], outline=0.2).blob(lamp, (1.6, 1.6, 2.2), p=3)
        st.light(lamp, 5)
        return lamp
    if kind == "granary":
        for sx in (-w * 0.42, 0, w * 0.42):
            cyl(pt.g(MR["wood"], outline=0.3), (x + sx, y - 8, z - 8), (x + sx, y - 8, z - 6.6), 3.4, bevel=0.3, segs=12)
        kit.gable_roof(gt, x, y, z + 2.4 + h, w + 8, 26, h * 2.1, oh=6.0, along_x=False)
        return None
    gt2 = pt.g(MR["thatch_dk"], outline=0.3)
    if along:                                   # (round 1: its ridge along the bank, the eaves to the front)
        kit.hip_roof(gt, x, y, z + 2.4 + h, w + 8, 26, h * pitch, oh=4.0)
        gt2.capsule((x - (w + 8 - 26) / 2, y, z + 2.4 + h * (1 + pitch) - 0.6), (x + (w + 8 - 26) / 2, y, z + 2.4 + h * (1 + pitch) - 0.6), 1.2)
    else:
        kit.gable_roof(gt, x, y, z + 2.4 + h, w + 6, 28, h * pitch, oh=5.0, along_x=False)
        gt2.capsule((x - w / 2 - 7, y - 15, z + 2.4 + 0.5), (x, y - 15, z + 2.4 + h * pitch), 1.2)
        gt2.capsule((x + w / 2 + 7, y - 15, z + 2.4 + 0.5), (x, y - 15, z + 2.4 + h * pitch), 1.2)
    if leanto:                                  # a lean-to on posts at its side, a mono-pitch of thatch over a log pile
        lx0 = x - w / 2 - 2
        for py_ in (-8, 8):
            gw.capsule((lx0 - 16, y + py_, z - 22), (lx0 - 16, y + py_, z + h * 0.55), 1.0)
        box(gw, (lx0 - 8, y, z + 1.0), (9, 10, 1.0), p=6, cuts=1)
        gt2.slab([(lx0 - 20, z + h * 0.5), (lx0 + 1, z + h * 0.95), (lx0 + 1, z + h * 0.95 + 1.4), (lx0 - 20, z + h * 0.5 + 1.4)], y, 22)
        for k in range(3):
            gw.capsule((lx0 - 14, y - 4 + k * 3, z + 3.5 + (k % 2) * 2.4), (lx0 - 3, y - 4 + k * 3, z + 3.5 + (k % 2) * 2.4), 1.1)
    gd.slab([(x - 3, z + 2.4), (x + 3, z + 2.4), (x + 3, z + 2.4 + h * 0.7), (x - 3, z + 2.4 + h * 0.7)], y - 10.6, 0.6)
    for k in range(6):
        gw.capsule((x + w * 0.3 + rnd.uniform(-1, 1), y - 12 - k * 0.6, z - k * 4), (x + w * 0.3 + 6, y - 12 - k * 0.6, z - k * 4), 0.4)
    lamp = (x + 6, y - 13, z + 2.4 + h * 0.6)
    pt.g(MR["lamp"], outline=0.2).blob(lamp, (1.6, 1.6, 2.2), p=3)
    st.light(lamp, 5)
    return lamp


def mr_mid(st, P):
    pt = Parts()
    rnd = random.Random(157)
    ry = MR_RIVER_Y
    # the near bank (mud and grass), the river behind it (muddy grey-green, low saturation), the far bank
    # (item 56: one bank in place of a row of cushions) moss and grass to the river's edge, mud where the bank is trodden
    g, g2 = pt.g(MR["moss"], outline=0.0), pt.g(MR["mud_lt"], outline=0.0)

    def bank_z(x, y):
        z = 43.0 + 1.6 * _da_noise(x * 0.9, 71) + 0.8 * _da_noise(x * 2.7 + y * 2.0, 72)
        if y < 32:
            z -= (32 - y) * 0.5
        if y > 86:
            z -= (y - 86) * 0.42
        return z

    kit.terrain(g, -320, 1540, 24, 104, bank_z, step_x=8.0, step_y=4.0, skirt=60.0)
    G = kit.Ground(g)
    g2.blob((670, 84, G.at(670, 84, 42) - 0.6), (230, 14, 1.2), p=2.6, cuts=3)      # the trodden mud under the village
    pt.g(MR["water"], finish="gloss", outline=0.0).blob((600, ry, 38.4), (1100, 30, 1.4), p=6, cuts=2)
    gwh = pt.g(MR["water_hi"], outline=0.0, highlight=False)
    for k in range(24):
        gwh.blob((rnd.uniform(-260, 1460), ry + rnd.uniform(-20, 12), 39.9), (rnd.uniform(8, 18), 1.0, 0.25), p=2.4, cuts=1)
    rock(pt.g(MR["jungle_dk"], outline=0.0), (600, ry + 44, 20), (1100, 18, 30), seed=40, jag=0.05, p=2.6)
    # 1. the stilt village on the river's edge (x 460-900): huts of different sizes and heights joined by a
    # plank walkway on stilts, a longhouse, a lookout tower with a lamp, a little dock and canoes
    gw = pt.g(MR["wood"], outline=0.4)
    # (job 5: the longhouse in the middle, a rice store on the right, three huts of three sizes)
    # (round 1: four A-frames of one build at even steps; now each its own roof, height and spacing, a lean-to by one)
    huts = ((476, 38, 20, 64, -6), (554, 30, 14, 57, 8), (660, 78, 16, 66, -8), (771, 34, 21, 61, 0), (832, 22, 13, 55, 9))
    opts = ({"leanto": True, "pitch": 1.3}, {"along": True, "pitch": 1.6}, {}, {"pitch": 1.9}, {})
    for k, (x, w, h, z, dy) in enumerate(huts):
        _stilt_hut(pt, st, x, ry - 6 + dy, z, w, h, seed=k, kind=("long" if k == 2 else "granary" if k == 4 else "hut"), **opts[k])
    for (a, b) in zip(huts, huts[1:]):
        xa, xb = a[0] + a[1] / 2 + 2, b[0] - b[1] / 2 - 2
        za, zb = a[3] - 1.0, b[3] - 1.0
        n = max(2, int((xb - xa) / 7))
        for j in range(n + 1):
            t = j / n
            box(gw, (xa + (xb - xa) * t, ry - 14, za + (zb - za) * t), (3.0, 4, 0.7), p=6, cuts=1)
        for t in (0.25, 0.75):
            gw.capsule((xa + (xb - xa) * t, ry - 14, za + (zb - za) * t - 1), (xa + (xb - xa) * t, ry - 14, 30), 0.9)
    # the lookout tower at the village's end: four tall legs braced in X, a hut with a tin roof and a lamp
    tx, ty, th = 880.0, ry - 4, 104.0
    gtw = pt.g(MR["wood_dk"], outline=0.4)
    for sx in (-7, 7):
        for sy in (-6, 6):
            gtw.capsule((tx + sx * 1.3, ty + sy, 30), (tx + sx, ty + sy, th), 1.2)
    for k in range(4):
        z0, z1 = 36 + k * 16, 52 + k * 16
        gtw.capsule((tx - 9, ty - 6, z0), (tx + 9, ty - 6, z1), 0.6)
        gtw.capsule((tx + 9, ty - 6, z0), (tx - 9, ty - 6, z1), 0.6)
    box(pt.g(MR["bamboo"], outline=0.5), (tx, ty, th + 7), (11, 9, 7), p=6, cuts=1)
    kit.gable_roof(pt.g(MR["rock_dk"], finish="metal", outline=0.4), tx, ty, th + 14, 30, 26, 7, oh=2.0)
    pt.g(MR["dark"], outline=0.0, highlight=False).slab([(tx - 7, th + 5), (tx + 7, th + 5), (tx + 7, th + 10), (tx - 7, th + 10)], ty - 9.6, 0.6)
    lamp = (tx + 9, ty - 10, th + 10)
    pt.g(MR["lamp"], outline=0.2).blob(lamp, (1.8, 1.8, 2.2), p=3)
    st.light(lamp, 5)
    box(gw, (600, ry - 30, 42), (60, 6, 1.2), p=6, cuts=1)
    for k in range(5):
        gw.capsule((548 + k * 26, ry - 30, 30), (548 + k * 26, ry - 30, 42), 1.0)
    gcn = pt.g(MR["wood_dk"], outline=0.4)
    for (x, s_) in ((690, 1.0), (730, 0.8)):
        gcn.blob((x, ry - 26, 39.5), (16 * s_, 3 * s_, 1.6 * s_), p=2.4, taper=(0.7, 1.0))
    # 2. the jungle edge: palms, banana plants with big leaves, ferns, a few big trees framing the lane
    gp, gp2, gtr = pt.g(MR["palm"], outline=0.5), pt.g(MR["palm_dk"], outline=0.5), pt.g(MR["trunk"], outline=0.4)
    # (job 5: six in a pair, two lone ones and a pair, in place of eight in even pairs; the near bamboo takes the left)
    for k, (x, h, lean) in enumerate(((-200, 150, 0.2), (-120, 120, -0.22), (330, 130, -0.2), (1010, 150, 0.24), (1250, 156, 0.2), (1380, 128, -0.22))):
        kit.palm(gp, gp2, gtr, x, 80, h, lean=lean, seed=60 + k, z=G.at(x, 80, 40) - 1.0, r=1.0)
    # the near piece: a clump of bamboo at the bank's front on the left (job 6: many upright culms of their own heights from a
    # spreading base, arching out only near their tops under their leaves, a few dead pale ones; a fan of equal culms from
    # one point read as a fountain)
    gcu, gcu2 = pt.g(mixc(MR["jungle_lt"], MR["bamboo"], 0.45), outline=0.5), pt.g(mixc(MR["moss"], MR["bamboo"], 0.3), outline=0.5)
    gdead = pt.g(mixc(MR["bamboo"], 0xD8D0B8, 0.3), outline=0.5)
    gbl, gbl2 = pt.g(MR["jungle_lt"], outline=0.4), pt.g(MR["jungle"], outline=0.4)
    rb = random.Random(171)
    for k in range(22):
        bx_ = 112 + rb.gauss(0, 26)
        lean_ = (bx_ - 112) / 26 * 0.12 + rb.uniform(-0.05, 0.05)
        L = rb.uniform(120, 250)
        arch = rb.uniform(0.3, 0.7) * (1 if lean_ >= 0 else -1)
        pts = []
        for j in range(7):
            t = j / 6
            bend = lean_ + arch * max(0.0, t - 0.6) ** 2 * 6.0
            px_ = pts[-1][0] + math.sin(bend) * L / 6 if pts else bx_
            pz_ = pts[-1][2] + math.cos(bend) * L / 6 if pts else 34.0
            pts.append((px_, 40 + (k % 4) * 1.5, pz_))
        dead = k % 9 == 4
        g_ = gdead if dead else (gcu if k % 2 else gcu2)
        for j, (p_, q_) in enumerate(zip(pts, pts[1:])):
            g_.capsule(p_, q_, 1.9 - j * 0.2, 1.9 - (j + 1) * 0.2)
        if dead:
            continue
        for j in (4, 5, 6):
            px, py, pz = pts[j]
            for side in (-1, 1):
                (gbl if (k + j + side) % 2 else gbl2).blob((px + side * 7, py - 1, pz - 3), (9.0, 2.6, 2.2), p=2.0, cuts=2,
                                                          rot=(0, side * 24 - math.degrees(lean_) * 0.5, 0))
    gdk = pt.g(MR["moss"], outline=0.4)
    for k, (bx2, by2, br) in enumerate(((84, 38, 10), (101, 44, 7), (128, 36, 12), (146, 42, 6))):   # (uneven, not a row of balls)
        kit.round_bush(gdk, bx2, by2, br, seed=880 + k, z=G.at(bx2, by2, 40) - 1.5, flat=0.6)
    # (round 1: pairs of pill leaves at intervals read as a bead row) clumps of ferns of their own sizes, each frond a
    # narrowing arc of blade, at uneven spacing in groups, with low broad-leaved plants between them
    gl, gl2 = pt.g(MR["jungle_lt"], outline=0.5), pt.g(MR["jungle"], outline=0.5)
    rf = random.Random(919)
    clumps = []
    for (cx0, n_) in ((-230, 3), (20, 2), (280, 3), (380, 1), (960, 2), (1090, 3), (1320, 2), (1440, 1)):
        for k in range(n_):
            clumps.append(cx0 + rf.uniform(-30, 30))
    for i, cx in enumerate(clumps):
        cy = rf.uniform(46, 62)
        cz = G.at(cx, cy, 42.0) - 0.6
        if i % 4 == 3:                                 # a low broad-leaved plant
            kit.round_bush(gl2 if i % 2 else gl, cx, cy, rf.uniform(5, 8), seed=940 + i, z=cz, flat=0.55)
            continue
        size = rf.uniform(0.6, 1.3)
        for j in range(rf.randint(4, 7)):
            a = rf.uniform(-1.3, 1.3)
            L = rf.uniform(12, 22) * size
            px, pz = cx, cz
            for t in range(3):
                bend = a * (1.0 + 0.45 * t)
                nx, nz = px + math.sin(bend) * L / 3, pz + math.cos(bend) * L / 3 * (1.0 - 0.4 * t)
                wdt = (2.6 - 0.7 * t) * size
                (gl if (i + j) % 2 else gl2).blob(((px + nx) / 2, cy - j * 0.4, (pz + nz) / 2), (L / 6 + 1.0, 0.8, wdt), p=2.0,
                                                   rot=(0, -math.degrees(bend), 0), cuts=1)
                px, pz = nx, nz
    # (job 5: one rain tree with a wide flat crown in place of two round ones)
    # (round 1: flat discs stacked on a fork) the rain tree: a short trunk forking into five limbs that spread wide and
    # low, a broad umbrella of broken, jagged leaf masses over them, sky and limbs showing in the gaps
    rr_ = random.Random(1180)
    gtr.capsule((1172, 84, G.at(1172, 84, 40) - 1.0), (1178, 92, 92), 4.8, 3.8)
    for k, (dx_, dz_) in enumerate(((-72, 26), (-38, 36), (4, 40), (40, 34), (74, 24))):
        mid = (1178 + dx_ * 0.45, 94 + rr_.uniform(-4, 4), 92 + dz_ * 0.75)     # each limb bends outward at an elbow
        tip = (1178 + dx_, 96 + rr_.uniform(-6, 6), 92 + dz_)
        gtr.capsule((1178, 92, 92), mid, 2.8, 2.0)
        gtr.capsule(mid, tip, 2.0, 1.0)
    for k in range(17):                                             # the umbrella: one broad, low dome of leaf masses
        u = -1.0 + 2.0 * k / 16 + rr_.uniform(-0.05, 0.05)
        cx_ = 1178 + u * 88
        cz_ = 128 + 14 * (1 - u * u) + rr_.uniform(-4, 4) + (6 if k % 3 == 1 else 0)
        rx_ = rr_.choice((12.0, 16.0, 21.0, 27.0)) * rr_.uniform(0.85, 1.1) * (1.0 - 0.3 * abs(u))
        rock(gl if (cz_ > 134 and cx_ < 1200) or k % 4 == 0 else gl2, (cx_, 96 + rr_.uniform(-6, 6), cz_), (rx_, rx_ * 0.7, rx_ * rr_.uniform(0.5, 0.66)),
             seed=1300 + k, jag=0.42, p=1.6, cuts=3)
    for k in range(7):                                              # a second, higher layer, so the crown has body
        u = -0.75 + 1.5 * k / 6 + rr_.uniform(-0.08, 0.08)
        rx_ = rr_.choice((10.0, 14.0, 19.0)) * rr_.uniform(0.85, 1.15)
        rock(gl if k % 2 else gl2, (1178 + u * 80, 100, 146 + 8 * (1 - u * u) + rr_.uniform(-6, 6)), (rx_, rx_ * 0.7, rx_ * rr_.uniform(0.5, 0.8)), seed=1340 + k,
             jag=0.55, p=1.5, cuts=3)
    for k in range(9):                                              # (round 2 nit) small torn tufts break the top edge
        u = -0.9 + 1.8 * k / 8 + rr_.uniform(-0.05, 0.05)
        rx_ = rr_.uniform(5, 9)
        rock(gl if k % 3 else gl2, (1178 + u * 86, 98, 150 + 10 * (1 - u * u) + rr_.uniform(0, 9)), (rx_, rx_ * 0.7, rx_ * 0.7), seed=1360 + k, jag=0.6, p=1.5,
             cuts=2)
    pt.flush(st)


def mr_props():
    birds = fauna.bird_v(body="#4A4A42", wing="#3A3A34", tip="#2A2A26", span=26, size=0.9)   # world wave C
    falls = []
    for fall in (MR_FALL, MR_FALL2):
        fx, fy, fz, drop = fall
        falls.append([round(fx, 1), -round((fz - drop * 0.5) * math.cos(MR_FAR_E) + (fy - 30) * math.sin(MR_FAR_E), 1)])
    ring = [[i * 2, round(900 + 110 * math.cos(math.pi * i / 3)), round(-230 + 16 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("boat", "mid", fauna.patrol_boat(size=1.3), [{}], (80, 40, 4), MR_BOAT_Y),
        PaintedProp("sheen", "far", lambda i: _mr_shimmer(i), 3, ax=0.5, ay=0.5),
        PaintedProp("fog", "far", lambda i: soft_blob(340, 56, 0xE6E8E2, alpha=0.6, lumps=6, seed=5), 1, ax=0.5, ay=0.9),
        Prop("bird", "far", birds, [fauna.bird_v_pose(f) for f in range(5)], (36, 22, 22), ring[0][2]),
    ]
    sprites = [
        # the signature: a river patrol boat runs up the river every 50 s
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 50, "keys": [[0, 1560, MR_BOAT_Y, 0], [2, 1500, MR_BOAT_Y, 1], [30, -300, MR_BOAT_Y, 1],
                                                                          [32, -360, MR_BOAT_Y, 0], [50, -360, MR_BOAT_Y, 0]],
         "group": [{"frames": ["boat_0"]}]},
        {"kind": "loop", "layer": "far", "frames": ["sheen_0", "sheen_1", "sheen_2"], "fps": 6, "at": falls[0]},
        {"kind": "loop", "layer": "far", "frames": ["sheen_1", "sheen_2", "sheen_0"], "fps": 6, "at": falls[1]},
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 160, "keys": [[0, -520, MR_FOG_FAR, 0], [16, -360, MR_FOG_FAR, 1], [144, 1400, MR_FOG_FAR, 1],
                                                                           [160, 1560, MR_FOG_FAR, 0]], "face": "fixed", "group": [{"frames": ["fog_0"]}]},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 14, "keys": ring,
         "group": [{"frames": ["bird_4", "bird_4", "bird_0", "bird_1", "bird_2", "bird_3"]}, {"frames": ["bird_4", "bird_0", "bird_1", "bird_2"], "dx": -22, "dy": 8, "phase": 2}]},
    ]
    return plist, sprites


def _mr_shimmer(i):
    """The waterfall's sheen: thin pale streaks sliding down (three frames), soft alpha."""
    import numpy as np
    w, h = 40, 160
    rnd = random.Random(13)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = np.zeros((h, w), np.float32)
    for k in range(7):
        x0 = 3 + k * 5.6 + rnd.uniform(-1, 1)
        y0 = (rnd.uniform(0, h) + i * h / 3) % h
        L = rnd.uniform(26, 44)
        dy = (yy - y0) % h
        a = np.maximum(a, np.clip(1 - np.abs(xx - x0) / 1.4, 0, 1) * np.clip(1 - np.abs(dy - L / 2) / (L / 2), 0, 1))
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = 1.0
    out[..., 3] = a * 0.55
    return out


SCENES = {
    "classic": Scene("modern", "classic", CS_PAL, cs_far, cs_mid, back=cs_back, sky=CS_SKY, props=cs_props,
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                     # job 6, item 56: the value ladder (the far city lighter toward its back, the near bank at full value);
                     # the sky and the light on the city painted
                     look={"back": (0.28, 0.3, 0.4), "far": (0.12, 0.3, 0.04), "mid": (0.02, 0.0, 0.0)},
                     paint={"back": cs_sky, "far": cs_far_paint, "mid": cs_mid_paint}),
    "desert_airbase": Scene("modern", "desert_airbase", DA_PAL, da_far, da_mid, back=da_back, sky=DA_SKY, props=da_props,
                            hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                            # job 5: less haze (the mesas' ochres keep their colour); item 56: the sky and the light painted
                            look={"back": (0.26, 0.3, 0.36), "far": (0.13, 0.05, 0.12)},
                            paint={"back": da_sky, "far": da_far_paint, "mid": da_mid_paint}),
    "monsoon_river": Scene("modern", "monsoon_river", MR_PAL, mr_far, mr_mid, back=mr_back, sky=MR_SKY, props=mr_props,
                           hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                           # job 5: the global look's haze, a touch more on the far canopy's dense crowns (the monsoon's air)
                           look={"far": (0.16, 0.08, 0.16)},
                           paint={"back": mr_sky, "far": mr_far_paint}),
}
