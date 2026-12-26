"""Bronze Age scenes (Bronze Age: Hellas; DESIGN A17.12: stepped temples, colonnades, olive hills, a
distant volcano).

Classic "Hill Temples" (format 2; rebuilt in item 56): olive hills under a painted Aegean summer sky (the sun
high on the left, off the frame); the volcano island on the sea behind, its plume bent downwind; the acropolis
as the hero: a big Doric temple on a plateau cut square into its rock, a lower terrace with a propylon at the head
of a monumental stair and a tholos, retaining walls on the terraces' fronts; the white village on its knoll and the
stoa on its terrace as the far plane's lower notes; olive groves in loose rows on grey trunks, cypresses. Mid: one
ground sheet with the shrine's knoll and the vineyard's slope, the shrine with its bronze brazier, the vineyard
terraces, the great olive framing the left, a cypress pair the right. Ambient: the brazier flickers, a goatherd
drives his goats along the mid-ground, the altar smokes, gulls (the code flocks).

Palette (A17.12): sandstone #CDBE9E, verdigris #4F8F7F, dusk plum #6A5566, polished bronze #B8863B as a
small accent; olive and scrub greens kept under 40% saturation (A11 colour rule for backdrops).

Layout note: the arena ground covers everything below screen y = -40 lu, so mid-ground objects stand on
a bank whose visible top is at -50..-75 lu; their feet may hide behind the grass verge.

"Siege of the Bronze City" (format 2, round 3; Epic, Trophy Road 2,300): a walled city under siege on a
dusty plain. Back: a far ridge and low hills. Far: the city on its terraced tell: a battered mud-brick
wall with towers and merlons, the great gate with its lion relief and bronze-studded doors ajar, whitewashed
and brick houses packed on the terraces with cypresses between them, the citadel with its columned palace,
two burning quarters sending up smoke columns (painted plumes, moving smoke at their feet), a scaling
ladder and a siege tower at the wall; the giant wooden horse on its wheeled platform before the walls (the signature); olive groves and
the besiegers' far tents. Mid: the siege camp: ridge tents seen three-quarter, a ram in its shed, the command pavilion with its striped
valance and standard, shield racks, spear stacks, amphorae, a parked chariot, camp fires. Ambient:
banners on the gate towers, a war chariot races along the bank every 45 s, crows, smoke; the gate,
towers, windows and camp fires glow under night skies.

Palette (PLAN 2b): mud brick #B89C78, canvas #DCD2BC, bronze #A88A5A as a small accent (the PLAN's
#B8863B desaturated).
"""
import math
import random

from ageborn_art.geometry import Geo

from world.common import box, cyl, rock
from world.scenes import fauna, kit
from world.scenes.common import Prop, Scene, dk, lt, mixc, ridge
from world.scenes.kit import Parts
from world.scenes.stone import _range, _ridge, _tussocks, _wave

PAL = dict(skyTop=0x7FAED0, skyBottom=0xF2E4C8, light=0xFFF0CC, far=0xA79C94, mid=0x8E8C6A, near=0x6E7650)
K = dict(
    limestone=0xD9CCB0, sand=0xC8B48E, earth=0xAE9874, hill=0xA29E76, bank=0x9C9C6C, grass=0x969C66, scrub=0x88925E, scrub_dk=0x6C7852,
    olive=0x9AA77E, olive_dk=0x82926A, cypress=0x52704E, cypress_dk=0x45603F, trunk=0x7C6A58,
    marble=0xEAE3D4, trim=0xD2C6AC, roof=0xA9836B, plum=0x6A5566, verdigris=0x5F9484, bronze=0xB8863B,
    whitewash=0xEEE8DB, stone=0xC2B49C, rock=0xAC9E8A, vine=0x7E8C58,
)
# (item 56) Hill Temples: colours of the rebuilt land (the sea island, the limestone hills, the dry grass, the olive's
# silver-green and grey bark)
HT = dict(
    sea=0x9CB4B4, isle=0x6E625C, isle_dk=0x5E5450, lava=0x3E3634, lava_lt=0x8E8076, ridge=0xA49EA8, cliff=0xCFC2A6, cliff_dk=0xB4A68C, dry=0xB2AA7E, dry_dk=0x9E9870,
    bank=0x9CA06C, bank_dk=0x8C9262, grass=0x88925C, grass_dk=0x76804E, bark=0x8A8276, bark_dk=0x6E665C, leaf=0x95A47C,
    leaf_lt=0xAEBA98, leaf_dk=0x7A8A64, shadow=0x5E6048, leaf_under=0xACB596,
)
# (item 56: no bare sun disc in a clear sky, no runtime clouds) the sky is painted in the back strip (ht_sky); the
# sun stays a sun for the sky themes but stands high on the left above every frame's top, so the light direction
# carries it
SKY = {"top": "#7FAED0", "bottom": "#F2E4C8", "horizon": "#F5EAD4", "cloudTint": "#F8F2E6", "celestial": "sun",
       "sunAt": [-160, -780, 46], "clouds": 0.0}
VOLCANO_X = 470.0          # (round 1 #1) behind the acropolis, so the temple stands against its dark flank
BACK_E = math.radians(5.0)
FAR_E = math.radians(8.0)
MID_E = math.radians(12.0)
HERD_Y = -57.0


def _ss(a, b, v):
    t = min(1.0, max(0.0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


def _sq(x, y, cx, cy, rx, ry):
    """A rounded-rectangle distance (1 on the edge): terraces cut square into the hill, their corners eased."""
    return ((abs(x - cx) / rx) ** 4 + (abs(y - cy) / ry) ** 4) ** 0.25


def _olive(gt, gl, gl2, x, y, z, h, seed=0, lean=0.0, w=1.0, gl3=None):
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
    kit.note_base("tree:olive", x, y, z, h)


def _olive_mass(gt, gl, gl2, glu, x, y, z, h, seed=0, lean=0.0, w=1.0):
    """(round 1 #3: the great olive read as a cloud-pruned bonsai) an old olive: the short, thick, split, leaning trunk of
    `_olive`, its limbs spreading into one irregular crown wider than tall, in which the clumps merge (a few gaps where
    a limb shows), silver-green, its pale undersides (`glu`) along the crown's lower edge."""
    rnd = random.Random(seed)
    r0 = h * 0.075
    gt.blob((x, y, z + r0 * 0.5), (r0 * 1.7, r0 * 1.2, r0 * 1.0), p=2.2, cuts=2)               # the flared foot
    fork = h * rnd.uniform(0.26, 0.32)
    stems = []
    for s_ in (-1, 1):
        a = (x + s_ * r0 * 0.45, y + s_ * 0.4, z)
        m = (x + s_ * r0 * 0.2 + lean * h * 0.08 - s_ * r0 * 0.5, y, z + fork * 0.5)
        b = (x + s_ * h * rnd.uniform(0.06, 0.12) + lean * h * 0.16, y + rnd.uniform(-1, 1), z + fork * rnd.uniform(0.95, 1.15))
        gt.capsule(a, m, r0 * 0.75, r0 * 0.62)
        gt.capsule(m, b, r0 * 0.62, r0 * 0.48)
        stems.append(b)
    cx, cz = x + lean * h * 0.3, z + h * 0.66                 # the crown's centre
    RX, RZ = h * 0.56 * w, h * 0.27
    n = rnd.randint(5, 6)
    tips = []
    for k in range(n):                                        # the limbs, reaching into the crown
        base = stems[k % 2]
        ang = math.radians(-68 + 136 * (k + rnd.uniform(0.25, 0.75)) / n + lean * 20)
        tip = (cx + math.sin(ang) * RX * rnd.uniform(0.55, 0.8), y + rnd.uniform(-2, 2), cz + math.cos(ang) * RZ * rnd.uniform(0.2, 0.6))
        kink = ((base[0] + tip[0]) / 2 + rnd.uniform(-1, 1) * r0 * 0.5, y + rnd.uniform(-1.5, 1.5), (base[2] + tip[2]) / 2 + rnd.uniform(-0.5, 1) * r0)
        gt.capsule(base, kink, r0 * 0.42, r0 * 0.3)
        gt.capsule(kink, tip, r0 * 0.3, r0 * 0.15)
        tips.append(tip)
    # the crown: overlapping masses inside an irregular outline (the rim wavers), a few gaps kept open where limbs show
    gaps = [(cx + rnd.uniform(-0.5, 0.5) * RX, cz + rnd.uniform(-0.35, 0.1) * RZ) for _ in range(2)]
    m = 0
    tries = 0
    while m < 34 and tries < 300:
        tries += 1
        a = rnd.uniform(0, 6.283)
        rr = rnd.uniform(0, 1) ** 0.42
        edge = 1.0 + 0.12 * math.sin(a * 3 + seed) + 0.07 * math.sin(a * 5 + seed * 2)
        px, pz = cx + math.cos(a) * RX * rr * edge * 0.92, cz + math.sin(a) * RZ * rr * edge * 0.9
        if any(math.hypot((px - gx) / RX, (pz - gz) / RZ) < 0.16 for (gx, gz) in gaps):
            continue
        r = h * rnd.uniform(0.12, 0.19) * (1.15 - 0.3 * rr)
        g = (gl, gl2)[(m + seed) % 2] if pz > cz - RZ * 0.35 else glu
        rock(g, (px, y + rnd.uniform(-3, 3), pz), (r * 1.25, r * 0.8, r * 0.72), seed=seed * 31 + m, jag=0.26, p=2.2)
        m += 1
    for k in range(5):                                        # the pale undersides along the crown's lower edge
        u = (k + rnd.uniform(0.2, 0.8)) / 5 - 0.5
        r = h * rnd.uniform(0.07, 0.11)
        rock(glu, (cx + u * RX * 1.4, y - 2.5, cz - RZ * rnd.uniform(0.42, 0.6)), (r * 1.5, r * 0.7, r * 0.55), seed=seed * 17 + k, jag=0.22, p=2.2)
    kit.note_base("tree:olive", x, y, z, h)


# -- the back: the sea, the volcano island, the sky ---------------------------------------------------
ISLE_TOP = 250.0
LAVA_A = 0.3            # the lava channel's angle from the breach (radians, + to the right)
# the gullies: their angle from the summit, the highest and lowest z they reach
GULLIES = ((-0.66, 200, 70), (-0.44, 228, 96), (-0.22, 214, 64), (0.62, 190, 80), (0.86, 170, 66))


def _isle_base(x):
    """The island's skyline height at x before its gullies: a broad stratovolcano with an older, lower shoulder on its
    left (a saddle between), a summit crater whose right rim is breached far lower than its left, a low shoulder on
    the right, two far islets; the ridge ragged."""
    vx = VOLCANO_X
    peaks = ((vx, ISLE_TOP, 240, 300), (vx - 170, 150, 150, 110), (vx + 190, 112, 80, 150), (-150, 74, 90, 70), (1180, 80, 100, 120))
    z = 40.0
    for (cx, h, wl, wr) in peaks:
        t = min(1.0, abs(x - cx) / (wl if x < cx else wr))
        z = max(z, 40.0 + (h - 40.0) * max(0.0, 1.0 - t ** 1.3 * (1.6 - 0.6 * t)))
    # the summit: the left rim highest, the crater, the right rim 24 lower, and the breach notched into it, where the
    # lava channel starts
    z -= 26.0 * _ss(vx - 30, vx + 22, x) * (1.0 - _ss(vx + 60, vx + 120, x)) * _ss(150, 220, z)
    z -= 12.0 * max(0.0, 1.0 - ((x - vx + 6) / 18.0) ** 2) * _ss(200, 245, z)
    z -= 11.0 * math.exp(-((x - vx - 34) / 7.0) ** 2) * _ss(170, 220, z)
    near = math.exp(-((x - vx) / 300.0) ** 2)
    return z * (1.0 + (0.03 + 0.03 * near) * _wave(x, 211, ((0.06, 1.0), (0.14, 0.5), (0.31, 0.35), (0.7, 0.18))))


def _isle_ang(x, z):
    """A point's angle on the cone, seen from the front, from the summit (0 straight down, + to the right)."""
    return math.atan2(x - VOLCANO_X - 6, max(4.0, (ISLE_TOP - z) * 1.25))


def _isle_cut(x, z0):
    """(round 1 #2) The gullies cut into the cone's front as V-clefts (radial from the summit) and the lava channel down
    from the breach: (depth, signed distance in angle to the nearest cleft's line)."""
    if z0 < 60 or z0 > ISLE_TOP - 18:
        return 0.0, 9.0
    a = _isle_ang(x, z0)
    best, bd = 0.0, 9.0
    for i, (g, ztop, zlo) in enumerate(GULLIES):
        if not (zlo < z0 < ztop):
            continue
        gg = g + 0.05 * math.sin(z0 / 26.0 + i * 1.7)              # each wanders a little, none a ruled line
        w = 0.05 + 0.02 * (ztop - z0) / 160.0
        d = a - gg
        if abs(d) < abs(bd):
            bd = d
        if abs(d) < w:
            best = max(best, 5.0 * (1.0 - abs(d) / w) * _ss(zlo, zlo + 30, z0) * (1.0 - _ss(ztop - 20, ztop, z0)))
    return best, bd


def _lava_d(x, z):
    """How far a point is from the lava channel's line (in angle about the breach), and the channel's half width."""
    bx, bz = VOLCANO_X + 34, ISLE_TOP - 36
    if z > bz or z < 64:
        return 9.0, 0.0
    a = math.atan2(x - bx, max(2.0, (bz - z) * 1.25))
    return abs(a - LAVA_A - 0.04 * math.sin(z / 22.0)), 0.06 + 0.06 * (bz - z) / 150.0


def _isle_z(x, y):
    """The volcano island and its islets on the sea (z 54), one sheet: its front face cut by the gullies."""
    z = _isle_base(x)
    v = (y - 1470.0) / 80.0
    prof = max(0.0, 1.0 - abs(v) ** 1.6) if v < 0 else max(0.0, 1.0 - v * v)
    rib = 3.0 * _wave(x, 213, ((0.09, 1.0), (0.2, 0.4))) * (1.0 - prof)
    zz = 30.0 + (z - 30.0) * prof + rib
    if v < 0 and abs(x - VOLCANO_X) < 330:
        zz -= _isle_cut(x, zz)[0] * min(1.0, prof * 1.6)
    return zz


def _isle_pick(x, y):
    """The island's faces: two tones of lava rock; the gullies' shaded left walls and the lava channel near black,
    their sunlit right lips paler (painted: back_paint)."""
    return 1 if _wave(x * 1.6, 215) > 0.2 else 0


def back(st, P):
    """(item 56: the volcano was a pale cone, a lathe with a flat top) the Aegean on the horizon with the volcano island,
    hazed but darker than the sky, its plume painted (back_paint)."""
    haze = lambda c, t=0.45: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    sea = pt.g(haze(HT["sea"], 0.36), finish="gloss", outline=0.0)
    box(sea, (600, 1600, 54), (1100, 240, 4), p=6, cuts=2)
    gi, gi2 = pt.g(HT["isle"], outline=0.0), pt.g(HT["isle_dk"], outline=0.0)
    gl, gl2 = pt.g(HT["lava"], outline=0.0), pt.g(HT["lava_lt"], outline=0.0)
    kit.terrain_split((gi, gi2, gl, gl2), -320, 1520, 1390, 1520, _isle_z, _isle_pick, step_x=2.5, step_y=3.0, skirt=30.0)
    pt.flush(st)
    crater = (VOLCANO_X - 4, 1470, _isle_z(VOLCANO_X - 4, 1470) - 2)
    BACK_CRATER[:] = _scr(crater, BACK_E)


BACK_CRATER = [0.0, 0.0]


def _isle_clefts(arr, depth):
    """(round 1 #2) The cone's gullies and the lava channel painted per pixel (the terrain's quads stepped them): each
    gully's shaded left wall dark, its sunlit right lip paler; the channel from the breach near black."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    cand = (depth[..., 3] > 0.5) & (np.abs(X - VOLCANO_X) < 330) & (Y < 1470) & (Z > 58) & (Z < ISLE_TOP)
    out = arr.copy()
    lava = np.array([((HT["lava"] >> s_) & 255) / 255.0 for s_ in (16, 8, 0)], np.float32)
    for (r, c) in zip(*np.nonzero(cand)):
        x, z = float(X[r, c]), float(Z[r, c])
        z0 = _isle_base(x)
        if z > z0 + 2:
            continue
        ld, lw = _lava_d(x, z)
        if ld < lw:
            k = 1.0 - ld / lw
            out[r, c, :3] = out[r, c, :3] + (lava - out[r, c, :3]) * min(1.0, 2.2 * k) * _ss(64, 96, z)
            continue
        cut, d = _isle_cut(x, z)
        if cut <= 0.0:
            continue
        q = max(0.0, 1.0 - abs(d) / 0.06)
        if q <= 0.0:
            continue
        if d < 0:
            out[r, c, :3] *= 1.0 - 0.38 * q ** 0.6 * _ss(60, 100, z)
        else:
            out[r, c, :3] = np.clip(out[r, c, :3] * (1.0 + 0.16 * q * _ss(60, 100, z)), 0, 1)
    return out


def back_paint(arr, f, normals, depth):
    """The island lit from the left (a dark lava island: the temple's marble stands against it), the sea haze on its
    lower third only, its plume (a thin column bent downwind to the right), the painted sky under it."""
    import numpy as np
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.26)
    arr = _isle_clefts(arr, depth)
    e = BACK_E
    row = lambda z: (-(z * math.cos(e) + 1470 * math.sin(e)) - f["yTop"]) * f["ppl"]  # noqa: E731
    r0, r1 = row(54 + (ISLE_TOP - 54) / 3), row(54)
    rows = np.arange(arr.shape[0], dtype=np.float32)[:, None, None]
    k = 0.45 * np.clip((rows - r0) / max(1.0, r1 - r0), 0, 1) ** 1.3
    hz = np.array([((0xEFE4CE >> s_) & 255) / 255.0 for s_ in (16, 8, 0)], np.float32)
    arr = arr.copy()
    arr[..., :3] = arr[..., :3] + (hz - arr[..., :3]) * k
    cx, cy = BACK_CRATER
    arr = skypaint.plume(arr, f, cx, cy, h=130, w0=10, w1=90, tones=(0xF4EEE6, 0xDCD4CC, 0xB8AEA8), lean=1.1, amax=0.45, seed=61, n=24)
    return ht_sky(arr, f)


back_paint.wants_normals = True
back_paint.wants_depth = True


def ht_sky(arr, f):
    """Hill Temples: a clear Aegean summer sky lit from high on the left (the sun off the frame). Small fair-weather
    cumulus sitting on the haze over the sea, their bases at their own heights and smaller toward the horizon; a torn high
    streak blowing the same way as the plume; the sky over the volcano left open."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.62, 0.5))
    skies.streaks(sky, -238, ((-200, 210, 7, 1), (180, 150, 6, 2), (1040, 230, 8, 4), (1380, 170, 6, 5)))
    for (x, base, w, h, seed, peaks) in ((40, -262, 120, 26, 61, [(-0.2, 1.0, 0.4), (0.35, 0.6, 0.3)]),
                                         (1120, -258, 100, 22, 62, [(0.1, 1.0, 0.45)]),
                                         (1400, -276, 150, 34, 63, [(-0.15, 1.0, 0.4), (0.3, 0.7, 0.3)]),
                                         (-180, -300, 190, 50, 64, [(-0.2, 1.0, 0.35), (0.3, 0.72, 0.28), (0.66, 0.4, 0.2)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    skies.cu(sky, 260, -330, 230, 70, [(-0.3, 1.0, 0.3), (0.22, 0.74, 0.26), (0.6, 0.4, 0.18)], 65, skies.TONES_MID, lean=0.06)
    sky.wisp(1000, -470, 460, 20, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=66, n=5, torn=0.45)
    sky.wisp(-60, -520, 300, 16, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=67, n=4, torn=0.5)
    return sp.over_under(arr, sky.buf)


# -- the far strip: the acropolis, the village knoll, the stoa terrace ---------------------------------
ACRO = (440.0, 108.0, 138.0)          # the acropolis: centre x, the lower terrace's and the temple plateau's height
STOA_Z = 104.0
HILLS = ((40, 330, 230, 92, 124, 1), (440, 300, 290, 140, 116, 2), (830, 320, 250, 100, 140, 3), (1190, 320, 260, 110, 124, 4),
         (-240, 310, 130, 84, 92, 5), (1440, 330, 150, 84, 100, 6))


def _far_z(x, y):
    """(item 56: the hills were a row of round cushions) one ground sheet: a plain rising toward the sea, the hills on it of
    their own sizes, the acropolis rock cut into two square terraces (the lower with the gate, the temple's plateau),
    the stoa's terrace on the right hill, and low swells along the front with the olive groves."""
    t = _ss(120, 420, y)
    z = 14 + 26 * t + 4 * _wave(x + y * 0.5, 150)
    for (cx, cy, rx, ry, h, s) in HILLS:
        d2 = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        if d2 < 1:
            z = max(z, h * (1 - d2) ** 1.25 * (1 + 0.07 * _wave(x * 2.0 + y, 150 + s)))
    near = (30 + 16 * _wave(x * 1.2, 140) + 9 * _wave(x * 3.1, 141)) * math.exp(-((y - 150) / 46.0) ** 2)
    z = max(z, near)
    ax, zl, zu = ACRO
    low = 1.0 - _ss(1.0, 1.09, _sq(x, y, ax - 5, 254, 168, 34))
    up = 1.0 - _ss(1.0, 1.07, _sq(x, y, ax, 286, 128, 50))
    z = max(z, z + (zl - z) * low)
    z = max(z, z + (zu - z) * up)
    st_ = 1.0 - _ss(1.0, 1.08, _sq(x, y, 1150, 262, 172, 28))
    z = max(z, z + (STOA_Z - z) * st_)
    return z


def _far_pick(x, y):
    dz = max(abs(_far_z(x + 2, y) - _far_z(x - 2, y)), abs(_far_z(x, y + 2) - _far_z(x, y - 2))) / 4.0
    if dz > 1.1:
        return 2                                    # limestone where the ground is steep (the terraces' rock faces)
    return 1 if _wave(x * 1.3 + y * 0.7, 152) > 0.15 else 0


def far(st, P):
    pt = Parts()
    rnd = random.Random(11)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the distant ridge of the mainland, pale lilac in the haze, one ridged sheet (it was a row of grey cushions),
    # sinking on the right where the sea and the volcano show
    peaks = ((-220, 150, 260, 240), (160, 132, 240, 260), (1020, 112, 260, 220), (1360, 136, 240, 260))
    crest = lambda x: _ridge(x, peaks, 70.0, 221, rough=0.04)  # noqa: E731
    gr_ = pt.g(hz(HT["ridge"], 0.3), outline=0.0)
    _range(pt, gr_, gr_, -320, 1520, 560, 90, -20, crest, lambda x: 1e9, seed=222, step=4.0)
    # 2. the ground sheet with the hills and the acropolis rock
    gh, gd, gk = pt.g(hz(K["hill"], 0.08), outline=0.0), pt.g(hz(HT["dry"], 0.08), outline=0.0), pt.g(HT["cliff"], outline=0.0)
    kit.terrain_split((gh, gd, gk), -320, 1520, 90, 440, _far_z, _far_pick, step_x=5.0, step_y=4.0, skirt=60.0)
    G = kit.Ground(gh, gd, gk)
    # maquis on the slopes in loose patches, low and spreading (never on the terraces, never in a line)
    gs, gs2 = pt.g(hz(K["scrub_dk"], 0.08), outline=0.0), pt.g(hz(K["scrub"], 0.08), outline=0.0)
    for i, (x, y) in enumerate(kit.scatter(-260, 1460, 200, 330, 80, seed=100, clusters=16, gap=7)):
        if _far_pick(x, y) == 2 or (260 < x < 620 and y < 340) or (960 < x < 1340 and y < 300):
            continue
        z = G.z(x, y)
        if z is not None and z > 24:
            kit.round_bush(gs if i % 3 else gs2, x, y, rnd.uniform(4, 8), seed=100 + i, z=z - 1.5, flat=0.5)
    # the acropolis: retaining walls on the terraces' fronts, the monumental stair up to the gate (propylon) on the left,
    # the great temple on its plateau, the tholos on the lower terrace's right end
    ax, zl, zu = ACRO
    gw, gw2 = pt.g(K["stone"], outline=0.5), pt.g(dk(K["stone"], 0.1), outline=0.5)
    box(gw, (ax - 5, 226, zl - 16), (166, 6, 18), p=8, cuts=2)                 # the lower terrace's wall, its foot in the rock
    box(gw2, (ax, 241, zu - 15), (126, 6, 16), p=8, cuts=2)                    # the plateau's wall
    for (x0, x1, y_, z_) in ((ax - 171, ax + 161, 224, zl), (ax - 128, ax + 126, 239, zu)):
        box(pt.g(K["trim"], outline=0.4), ((x0 + x1) / 2, y_ - 3, z_ + 1.2), ((x1 - x0) / 2, 1.6, 1.2), p=6, cuts=1)   # the coping
    sx = ax - 120
    z0 = G.at(sx, 172, 40.0)
    kit.stairs(pt.g(K["trim"], outline=0.4), sx, 172, z0 - 1, zl, 30, 50)
    kit.temple(pt, sx, 236, zl, 40, 16, 40, 2, yaw=-14, stone=K["marble"], roof=K["roof"], trim=K["trim"], dark=K["plum"], steps_n=1,
               cella=False)                                                    # the propylon
    kit.stairs(pt.g(K["trim"], outline=0.4), ax - 90, 233, zl, zu, 16, 9)
    top = kit.temple(pt, ax + 6, 290, zu, 180, 72, 108, 7, yaw=-12, stone=K["marble"], roof=K["roof"], trim=K["trim"], dark=K["plum"])
    st.mark("acropolis", "landmark", (ax - 96, 250, zu), (ax + 108, 330, top))
    kit.tholos(pt, ax + 140, 244, zl, 15, 58, cols=8, stone=K["marble"], roof=K["verdigris"], trim=K["trim"], dark=K["plum"])
    st.light((ax + 6, 246, zu + 40), 6)
    # the altar before the temple, its smoke
    box(pt.g(K["trim"], outline=0.4), (ax + 70, 246, zu + 3), (7, 4, 3), p=6, cuts=1)
    st.amb("emit", "fx.p.smoke", (ax + 70, 246, zu + 8), rate=0.5, speed=8, scale=1.1, tint=lt(0xA89E98, 0.45), alpha=0.4, life=3000)
    gc, gt = pt.g(hz(K["cypress"], 0.06), outline=0.4), pt.g(K["trunk"], outline=0.0)
    for x, y, h in ((ax - 196, 236, 46), (ax - 182, 244, 38), (ax + 182, 232, 50), (ax + 196, 240, 40), (ax - 260, 212, 44), (ax + 236, 218, 40)):
        z = G.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, h, h * 0.13, seed=int(x), z=z - 1)
    # the white village on its knoll, each house square to the slope with a footing
    for i, (x, z, w, h) in enumerate(((730, 56, 22, 16), (756, 70, 18, 14), (782, 80, 24, 18), (806, 86, 18, 15),
                                      (832, 82, 22, 17), (858, 72, 20, 14), (884, 60, 24, 16), (770, 46, 20, 13),
                                      (842, 50, 18, 13), (812, 64, 16, 12))):
        roof = K["roof"] if i % 3 == 0 else None
        hy = 300 - z * 0.4
        fz = kit.footprint_z(G, x, hy, w, 14, -6.0)
        if fz is None:
            continue
        if fz[0] - fz[1] > 0.6:
            box(pt.g(dk(K["whitewash"], 0.12), outline=0.4), (x, hy, (fz[0] + fz[1]) / 2), (w / 2 + 0.4, 7.4, (fz[0] - fz[1]) / 2 + 0.8), p=8,
                rot=(0, 0, -6), cuts=1)
        zc = G.at(x, hy, fz[0]) - 0.8              # (item 56) the floor at the ground under the house's middle, its back cut in
        # (round 1 nit) crisp blocks (the kit's cube houses read soft-cornered at 1x)
        wx, wy, wz = _ah_house(pt, x, hy, zc, w, h, 14, -6.0, K["whitewash"] if roof is None else dk(K["whitewash"], 0.05), 400 + i)
        if i % 2 == 0:
            st.light((wx, wy, wz), 4)
    for x, y, h in ((716, 284, 34), (900, 280, 38), (790, 266, 30)):
        z = G.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, h, h * 0.13, seed=int(x) + 1, z=z - 1)
    # the stoa on its terrace: a long colonnade on a stepped base, its hipped roof resting on the entablature (the small
    # temple that stood over its end is gone)
    box(gw, (1150, 240, STOA_Z - 14), (156, 6, 16), p=8, cuts=2)
    rt = kit.temple(pt, 1150, 258, STOA_Z, 230, 44, 60, 11, yaw=0, stone=K["marble"], roof=K["roof"], trim=K["trim"],
                    dark=K["plum"], steps_n=2, pediment=False) - 60 * 0.2
    kit.hip_roof(pt.g(K["roof"], outline=0.5), 1150, 260, rt - 0.4, 236, 50, 15, oh=2.0)
    for x, y, h in ((1010, 236, 44), (1024, 246, 36), (1300, 244, 46), (1318, 236, 38), (1250, 300, 40)):
        z = G.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, h, h * 0.13, seed=int(x) + 2, z=z - 1)
    # a cyclopean wall with a gate tower over the left hill (polygonal blocks in three courses, battered)
    gb, gb2 = pt.g(K["stone"], outline=0.4), pt.g(dk(K["stone"], 0.08), outline=0.4)
    wrnd = random.Random(250)
    for c, (zc, hc, inset) in enumerate(((0.0, 7.0, 0.0), (6.6, 6.0, 0.8), (12.2, 5.0, 1.6))):
        x = -168.0 + wrnd.uniform(0, 6)
        while x < 150:
            bw = wrnd.uniform(6, 15)
            zg = G.at(x + bw / 2, 262, 90.0)
            (gb if wrnd.random() < 0.6 else gb2).blob((x + bw / 2, 262 + inset, zg - 2 + zc + hc / 2), (bw / 2 + 0.4, 6.4 - inset * 0.4, hc / 2 + 0.4),
                                                      p=3.6, rot=(0, wrnd.uniform(-7, 7), 0), cuts=1)
            x += bw
    gz = G.at(0, 258, 110.0)
    box(gb, (0, 258, gz + 22), (14, 12, 26), p=12, cuts=2)
    box(gb2, (0, 245.4, gz + 30), (7.5, 1.2, 2.2), p=6, cuts=1)
    box(pt.g(K["plum"], outline=0.0, highlight=False), (-4, 245, gz + 16), (5, 1, 12), p=10, cuts=1)
    bz = G.at(152, 264, 100.0)
    box(gb, (152, 264, bz + 12), (16, 14, 17), p=10, cuts=2, taper=(1.12, 1.0))
    # 3. the olive groves on the front swells: loose rows across the slope, each tree on its grey trunk, ground between
    gol, gol2, gol3, got = pt.g(HT["leaf"], outline=0.3), pt.g(HT["leaf_dk"], outline=0.3), pt.g(HT["leaf_lt"], outline=0.3), pt.g(HT["bark"], outline=0.2)
    orn = random.Random(200)
    cnt = 0
    for (x0, x1) in ((-260, 150), (560, 740), (960, 1440)):
        for r, y in enumerate((112, 126, 140)):
            x = x0 + orn.uniform(0, 20) + r * 9
            while x < x1:
                if orn.random() > 0.42:
                    xx, yy = x + orn.uniform(-4, 4), y + orn.uniform(-3, 3)
                    z = G.z(xx, yy)
                    if z is not None:
                        hs = (14.0, 19.5, 23.5, 16.0, 21.5, 25.5, 12.5)[cnt % 7] + orn.uniform(-0.8, 0.8)   # sizes cycle: no clone run
                        cnt += 1
                        _olive(got, gol, gol2, xx, yy, z - 0.8, hs, seed=200 + int(x), lean=orn.uniform(-0.2, 0.2), gl3=gol3)
                x += orn.uniform(20, 52)
    for i, (x, y) in enumerate(((-120, 104), (-100, 110), (650, 104), (1080, 108), (1100, 102), (1380, 110))):
        z = G.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, rnd.uniform(28, 38), 4.2, seed=300 + i, z=z - 1)
    pt.flush(st)


def far_paint(arr, f, depth, normals):
    """(item 56) The far strip lit from the sun on the left: the marble warm on its lit faces with the shaded sides cool;
    a cloud's shade over the left hill and one on the far right, the acropolis and the village in the light."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.14, ks=0.4, lit=0xFFF0D8)
    return skypaint.ground_light(arr, f, shadows=[(-120, 300, 380, 150), (1400, 300, 300, 140)], lights=[(440, 260, 460, 120)], top=150,
                                 bottom=900, shade=0x4A4A52, sun=0xFFF0D2, ks=0.26, kl=0.14, seed=31, depth=depth)


far_paint.wants_depth = True
far_paint.wants_normals = True


# -- the mid strip: the bank, the shrine, the vineyard, the olives ---------------------------------------
def _vine_band(x):
    return _ss(660, 700, x) * (1.0 - _ss(1024, 1060, x))


def _bank_z(x, y):
    """The near bank: about 41 at the lane's edge rising to 50 behind, with long low swells; the shrine's knoll on the left;
    the vineyard's slope cut into terraces on the right (the ground under them stays below each terrace's fill)."""
    t = _ss(0, 70, y)
    z = 40.0 + 9.0 * t + 2.2 * _wave(x, 181) * t
    k = 1.0 - ((x - 262) / 96.0) ** 2 - ((y - 72) / 44.0) ** 2
    if k > 0:
        z += 13.0 * k ** 1.2
    v = _vine_band(x)
    if v > 0:
        zv = 36.0 - 4.0 * _ss(68, 78, y) + max(0.0, y - 80) * 0.7
        zv = min(zv, 74.0)
        z = z + (zv - z) * v
    return z


BRAZIER = (304.0, 50.0, round(_bank_z(304.0, 50.0) - 0.6, 1))
BRAZIER_TOP = BRAZIER[2] + 25.5
BRAZIER_AT = [BRAZIER[0], -round(BRAZIER_TOP * math.cos(MID_E) + BRAZIER[1] * math.sin(MID_E), 1)]


def mid(st, P):
    pt = Parts()
    rnd = random.Random(21)
    # (item 56: a row of round rock cushions) the bank as one ground sheet, dry grass in drifts across it
    gbk, gbk2 = pt.g(HT["bank"], outline=0.0), pt.g(HT["bank_dk"], outline=0.0)
    kit.terrain_split((gbk, gbk2), -320, 1520, -10, 260, _bank_z,
                      lambda x, y: 1 if (y > 16 and _wave(x * 0.9, 182) * _wave(y * 3.0 + x * 0.3, 183) > 0.22) else 0,
                      step_x=6.0, step_y=5.0, skirt=40.0)
    G = kit.Ground(gbk, gbk2)
    gz = lambda x, y: G.z(x, y)  # noqa: E731
    gg, gg2 = pt.g(HT["grass"], outline=0.3), pt.g(HT["grass_dk"], outline=0.3)
    _tussocks(gg, gg2, gz, -250, 1450, 14, 60, 64, seed=1000, h=(4.0, 8.0))
    gc_, gc2_ = pt.g(HT["grass"], outline=0.0), pt.g(HT["grass_dk"], outline=0.0)
    kit.creeper(gc_, gc2_, -250, 1450, 38, gz, seed=1100, dens=0.2, h=(1.2, 2.2), dy=12.0)
    # the vineyard terraces (x 690-1020): dry-stone walls, each terrace's fill, the vines trained along wires as low
    # leafy bands with gaps, a vintner's hut at the top
    gw, gv, gv2, gp = pt.g(K["stone"], outline=0.5), pt.g(K["vine"], outline=0.4), pt.g(dk(K["vine"], 0.1), outline=0.4), pt.g(K["trunk"], outline=0.0)
    vr = random.Random(600)
    for k, (z, d) in enumerate(((44, 90), (60, 112), (76, 134))):
        x0, x1 = 690 + k * 18, 1020 - k * 14
        kit.dry_wall(gw, x0, x1, d - 14, z - 14, 14, seed=50 + k, block=10)
        box(pt.g(K["earth"], outline=0.0), ((x0 + x1) / 2, d - 2, z - 9), ((x1 - x0) / 2, 12, 9), p=10, cuts=1)
        x = x0 + 8
        while x < x1 - 10:
            L = vr.uniform(40, 90)
            b = min(x + L, x1 - 8)
            for px_ in (x, b):
                gp.capsule((px_, d - 4, z), (px_, d - 4, z + 13), 0.9)
            gp.capsule((x, d - 4.6, z + 12), (b, d - 4.6, z + 12), 0.3)
            xx = x
            while xx < b:
                L2 = vr.uniform(7, 14)
                (gv if vr.random() < 0.6 else gv2).blob((min(xx + L2 / 2, b), d - 5.6, z + 8.6 + vr.uniform(-0.8, 0.8)),
                                                         (L2 / 2 + 1.6, 3.0, vr.uniform(3.6, 4.6)), p=2.2, cuts=2)
                xx += L2 * vr.uniform(0.7, 0.95)
            x = b + vr.uniform(10, 22)
    hz_ = G.at(964, 146, 74.0)
    box(pt.g(K["whitewash"], outline=0.5), (964, 146, hz_ + 8), (12, 8, 9), p=10, cuts=1)
    kit.hip_roof(pt.g(K["roof"], outline=0.5), 964, 146, hz_ + 16.7, 24, 16, 6, oh=1.0)
    box(pt.g(K["plum"], outline=0.0, highlight=False), (958, 137.8, hz_ + 5), (2.2, 0.4, 5), p=8, cuts=1)
    # olive groves on the bank (two, a clear gap between): loose rows, each tree on its grey trunk, crowns wider than tall
    gol, gol2, gol3 = pt.g(HT["leaf"], outline=0.0), pt.g(HT["leaf_dk"], outline=0.0), pt.g(HT["leaf_lt"], outline=0.0)
    gou = pt.g(HT["leaf_under"], outline=0.0)
    got = pt.g(HT["bark"], outline=0.45)
    # (round 1 #4: a bead row of one build) loose groups across the slope with gaps, trees of their own sizes and ages:
    # an old wide one in each group, young ones beside it, the ground showing between
    for i, (x, y, h, w, lean) in enumerate(((-236, 70, 62, 1.2, 0.15), (-170, 96, 40, 0.95, -0.1), (-138, 104, 30, 0.9, 0.12),
                                            (1094, 72, 76, 1.4, -0.12), (1140, 100, 36, 0.9, 0.15),
                                            (1232, 96, 48, 1.05, 0.08), (1258, 108, 28, 0.85, -0.14),
                                            (1340, 70, 84, 1.35, 0.18))):
        _olive_mass(got, gol, gol2, gou, x, y, gz(x, y) - 1.5, h, seed=700 + i, lean=lean, w=w)
    # the great olive (the left frame, left of the shrine's cypresses: right of the shrine it slid over the acropolis at
    # the phone's far pan)
    _olive_mass(got, gol3, gol, gou, 40, 40, gz(40, 40) - 2, 128, seed=771, lean=0.16, w=1.2)
    st.mark("great olive", "near", (-40, 20, 40), (130, 60, 170))
    # cypresses: a stand of three by the shrine, a tall one at the vineyard's end, a pair on the right (the frame)
    gc, gc2, gt = pt.g(K["cypress"], outline=0.5), pt.g(K["cypress_dk"], outline=0.5), pt.g(K["trunk"], outline=0.4)
    for i, (x, y, h) in enumerate(((156, 62, 152), (178, 70, 118), (198, 58, 136), (1040, 80, 150), (1408, 64, 168), (1432, 74, 120))):
        kit.cypress(gc if i % 2 else gc2, gt, x, y, h, h * 0.12, seed=800 + i, z=gz(x, y) - 3)
    st.mark("cypress pair", "near", (1390, 50, 40), (1450, 90, 210))
    # the shrine on its knoll: a small temple front, amphorae and the bronze brazier
    sz = gz(246, 82)
    kit.temple(pt, 246, 82, sz - 1.5, 70, 32, 80, 2, yaw=-10, stone=K["marble"], roof=K["roof"], trim=K["trim"], dark=K["plum"],
               steps_n=2)
    gb = pt.g(K["bronze"], finish="bronze", outline=0.5)
    gi = pt.g(0x5A4A3A, outline=0.4)
    bx, by, bz = BRAZIER
    for a in (0, 2.1, 4.2):
        gi.capsule((bx + math.cos(a) * 7, by + math.sin(a) * 3.8, bz), (bx + math.cos(a) * 1.8, by + math.sin(a) * 1.2, bz + 20), 1.1)
    gb.lathe([(0.2, 0), (8.0, 0.8), (10.2, 4.5), (10.8, 6.5), (0.2, 6.8)], (bx, by, bz + 18.7), (bx, by, BRAZIER_TOP), segs=16)
    st.light((bx, by, BRAZIER_TOP + 6), 9)
    st.amb("emit", "fx.p.smoke", (bx, by, BRAZIER_TOP + 14), rate=0.7, speed=10, scale=0.9, tint=0xE8E2D8, alpha=0.35, life=2600)
    ga = pt.g(K["roof"], outline=0.5)
    for x, y, s in ((206, 56, 1.0), (217, 61, 0.85), (226, 54, 0.92)):
        z = gz(x, y) - 0.5
        ga.lathe([(0.2, 0), (2.2 * s, 0.4), (4.4 * s, 4 * s), (4.6 * s, 7 * s), (2.4 * s, 12 * s), (1.6 * s, 13.6 * s), (2.2 * s, 15 * s), (0.2, 15.2 * s)],
                 (x, y, z), (x, y, z + 15.2 * s), segs=12)
    # limestone boulders, half sunk in the turf, a contact shadow on their right
    gr, gr2 = pt.g(K["rock"], outline=0.5), pt.g(HT["cliff_dk"], outline=0.5)
    gsh = pt.g(mixc(HT["bank_dk"], HT["shadow"], 0.5), outline=0.0, highlight=False)
    for i, (x, y, r) in enumerate(((640, 38, 12), (420, 30, 9), (520, 44, 14), (870, 36, 10), (1010, 42, 8), (1250, 40, 13))):
        z = gz(x, y)
        gsh.blob((x + r * 0.5, y + 1, z + 0.25), (r * 1.4, r * 0.5, 0.4), p=2.2)
        rock(gr if i % 2 else gr2, (x, y, z - r * 0.35), (r, r * 0.7, r * 0.75), seed=950 + i, jag=0.16)
    pt.flush(st)


def mid_paint(arr, f, normals):
    """(item 56) The near bank lit from the left; the frame's two ends under a cloud's shade (darker), the shrine and the
    great olive in the light."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.26, lit=0xFFF0D8)
    return skypaint.ground_light(arr, f, shadows=[(-120, 0, 420, 0), (1400, 0, 360, 0)], columns=True, ks=0.22, seed=32)


mid_paint.wants_normals = True


# -- props ----------------------------------------------------------------------------------------
FLAME_SHAPES = [(1.0, 0.0), (1.14, 1.4), (0.9, -1.2), (1.06, 0.6)]


def _flame_build(rig):
    """The brazier's flame: four licking shapes, one hidden joint per frame (glow, no outline)."""
    for f, (h, lean) in enumerate(FLAME_SHAPES):
        j = rig.joint(f"f{f}", "all", (0, 0, 0), hidden=True)
        g = Geo().blob((0, 0, 9.4 * h), (7.4, 4.3, 10.2 * h), p=2.0, taper=(1.0, 0.18), shift=(lean * 0.12, 0))
        rig.part(j, g, glow="#FFC77E", outline=0)
        g = Geo().blob((0, -1.9, 7.6 * h), (4.3, 2.7, 7.0 * h), p=2.0, taper=(1.0, 0.22), shift=(lean * 0.1, 0))
        rig.part(j, g, glow="#FFE7B4", outline=0)
        g = Geo().blob((0.5 * lean, -3.2, 4.8), (2.2, 1.6, 4.0), p=2.0, taper=(1.0, 0.3))
        rig.part(j, g, glow="#FFF7E2", outline=0)


def _herder(rig):
    rig.joint("legF", "all", (0, 0, 10))
    rig.joint("legB", "all", (0, 0, 10))
    rig.joint("body", "all", (0, 0, 10))
    rig.part("legB", Geo().capsule((0.6, 2, 0), (0.2, 2, 10), 1.5), "#7A5E48", outline=0.5)
    rig.part("legF", Geo().capsule((0.6, -1, 0), (0.2, -1, 10), 1.5), "#8C6C52", outline=0.5)
    rig.part("body", Geo().lathe([(0.2, 0), (6.0, 0), (4.6, 9), (3.2, 15), (0.2, 16)], (0, 0, 7), (0, 0, 23), segs=12),
             "#C9B89A", outline=0.6)
    rig.part("body", Geo().sphere((0.8, -0.4, 26.6), 3.6), "#D9A882", outline=0.6)
    rig.part("body", Geo().lathe([(0.2, 0), (7.6, 0.2), (7.6, 1.2), (3.4, 1.6), (3.0, 3.6), (0.2, 4.0)], (0.6, 0, 28.6),
                                 (0.6, 0, 32.6), segs=14), "#A88C64", outline=0.6)
    rig.part("body", Geo().capsule((6.0, -3.0, 0), (5.0, -3.0, 30), 0.8), "#6E5A48", outline=0.5)


def _herder_pose(f):
    a = [24, 0, -24, 0][f]
    bob = [0.0, 0.8, 0.0, 0.8][f]
    return {"legF": {"r": a, "z": bob}, "legB": {"r": -a, "z": bob}, "body": {"z": bob}}


def _goat(color, dark):
    def build(rig):
        for leg, (x, y) in {"lf": (5, -2), "lb": (-5, -2), "rf": (5, 2), "rb": (-5, 2)}.items():
            rig.joint(leg, "all", (x, y, 7))
            rig.part(leg, Geo().capsule((x, y, 0), (x, y, 7), 0.9), dark if y > 0 else color, outline=0.5)
        rig.joint("body", "all", (0, 0, 8))
        rig.part("body", Geo().blob((0, 0, 9.5), (8.2, 3.6, 4.4), p=2.2), color, outline=0.6)
        rig.part("body", Geo().blob((9.6, -0.4, 13.6), (3.2, 2.2, 2.6), p=2.2, rot=(0, 26, 0)), color, outline=0.6)
        g = Geo().capsule((8.6, -0.6, 15.8), (6.2, -0.6, 19.2), 0.7, 0.4)
        g.capsule((8.8, 0.8, 15.8), (6.6, 0.8, 19.0), 0.7, 0.4)
        rig.part("body", g, dark, outline=0.4)
        rig.part("body", Geo().capsule((-7.6, 0, 12), (-9.6, 0, 14.4), 0.9, 0.5), color, outline=0.4)
    return build


def _goat_pose(f):
    a = [22, 8, -22, -8][f]
    bob = [0.0, 0.6, 0.0, 0.6][f]
    return {"lf": {"r": a, "z": bob}, "rb": {"r": a, "z": bob}, "rf": {"r": -a, "z": bob}, "lb": {"r": -a, "z": bob},
            "body": {"z": bob}}


def props():
    plist = [
        Prop("flame", "mid", _flame_build, [{f"f{f}": {"show": True}} for f in range(4)], (22, 30, 2), BRAZIER_AT[1],
             outline=False),
        Prop("herder", "mid", _herder, [_herder_pose(f) for f in range(4)], (24, 38, 3), HERD_Y),
        Prop("goat", "mid", _goat("#E6DFCF", "#5E5048"), [_goat_pose(f) for f in range(4)], (30, 24, 3), HERD_Y),
        Prop("goatb", "mid", _goat("#A88B6E", "#4E4038"), [_goat_pose(f) for f in range(4)], (30, 24, 3), HERD_Y),
    ]
    sprites = [
        {"kind": "loop", "layer": "mid", "frames": [f"flame_{i}" for i in range(4)], "fps": 9, "at": BRAZIER_AT},
        {"kind": "path", "layer": "mid", "fps": 6, "periodS": 96,
         "keys": [[0, -330, HERD_Y, 1], [96, 1530, HERD_Y, 1]],
         "group": [
             {"frames": [f"goat_{i}" for i in range(4)], "dx": 0, "dy": 0},
             {"frames": [f"goatb_{i}" for i in range(4)], "dx": -24, "dy": 2, "phase": 1},
             {"frames": [f"goat_{i}" for i in range(4)], "dx": -44, "dy": -2, "phase": 2},
             {"frames": [f"herder_{i}" for i in range(4)], "dx": -70, "dy": 1, "phase": 1},
         ]},
    ]
    return plist, sprites


# -- Aegean Harbour (round 2; Rare, Time Capsule) ----------------------------------------------------
# A white island town stacked on a limestone headland over a teal-grey sea, a lighthouse with a fire on
# its islet, distant islands on a hazy horizon; in front a stone quay with moored galleys, nets, amphorae
# and cypresses. The harbour sits above the lane (a raised quay), so its water shows over the mid bank.
# Ambient: a galley sails across (`path`), moored galleys bob, the lighthouse fire flickers and smokes,
# gulls circle the lighthouse; town windows, quay lanterns and the lighthouse glow under night skies.
# Palette (PLAN 2b): whitewash #E8E2D4, sea teal #7FA3A6 (low saturation: the sea's hue sits in the
# team-blue band), terracotta toned to #A88270, limestone #C8B89C, cypress #52704E.
AH_PAL = dict(skyTop=0x84B2CE, skyBottom=0xEEF0E8, light=0xFFF6E2, far=0xA8A49A, mid=0x8E8C78, near=0x6E7458)
AH = dict(
    sea=0x7FA3A6, sea_far=0x8EAEAE, sea_hi=0xC4D6D2, harbour=0x739A9C, white=0xEDE7DA, white2=0xE2DACB, terracotta=0xA88270,
    roof_dk=0x8E6A5C, lime=0xC8B89C, lime_dk=0xA8987E, rock=0xA49680, dark=0x5E5260, door=0x6A5868, cypress=0x52704E,
    cypress_dk=0x45603F, trunk=0x7C6A58, quay=0xC2B498, quay_dk=0xA89A80, wood=0x7A6450, net=0x6E6A5E, amphora=0xA87C64,
    olive=0x9AA77E, dome=0x8E9EA6, bronze=0xB8863B, rope=0xB8A47E,
)
AH_SKY = {"top": "#84B2CE", "bottom": "#EEF0E8", "horizon": "#F4F2EA", "cloudTint": "#F8F6F0", "celestial": "sun",
          "sunAt": [-180, -800, 40], "clouds": 0.0}     # (item 56) the sun off the frame's top; the sky is painted (ah_sky)
AH_FAR_E = math.radians(8.0)
AH_MID_E = math.radians(12.0)
AH_SEA_Z = 58.0
AH_LIGHT = (792.0, 300.0, 196.0)      # the lighthouse's fire basket (far)
AH_SAIL_Y = -104.0                    # the sailing galley's waterline (far, screen lu)
AH_MOORED = ((-10.0, 150.0), (1236.0, 156.0))       # (round 1 nit: a mast crossed the town) moored clear of it at every pan
AH_ROCK = dict(top=0x726D67, cliff=0x64605B, crack=0x504D4A)        # (round 1 #2) the headland's dark grey limestone


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def _ah_isles_z(x, y):
    """(item 56: the far islands were rock pillows lying on the horizon) low island ridges rising from the sea, one behind
    another, a gap under the moons' place (x 820-980)."""
    z = AH_SEA_Z - 6
    for cx, rx, h, yc, seed in ((-150, 230, 84, 1500, 501), (150, 150, 54, 1560, 502), (560, 200, 66, 1520, 503), (1200, 260, 96, 1490, 504),
                                (1450, 150, 60, 1560, 505)):
        u = (x - cx) / rx
        if abs(u) >= 1:
            continue
        crest = h * (1 - u * u) ** 0.8 * (1 + 0.12 * _wave(x * 1.4, seed))
        v = (y - yc) / 70.0
        prof = max(0.0, 1 - abs(v) ** 1.6)
        z = max(z, AH_SEA_Z - 6 + crest * prof)
    return z


def ah_back(st, P):
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(0x9C9C98, 0.32), outline=0.0), pt.g(hz(0x8E9488, 0.3), outline=0.0)
    kit.terrain_split((g, g2), -320, 1520, 1400, 1640, _ah_isles_z, lambda x, y: 1 if _wave(x * 2 + y, 506) > 0.4 else 0,
                      step_x=4.0, step_y=4.0, skirt=20.0)
    pt.flush(st)


def ah_back_paint(arr, f, normals):
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.08, ks=0.16)
    return ah_sky(arr, f)


ah_back_paint.wants_normals = True


def ah_sky(arr, f):
    """Aegean Harbour: a clear sea sky lit from high on the left (the sun off the frame); small fair-weather cumulus
    sitting on the sea haze, their bases at their own heights and smaller toward the horizon; a torn high streak; the
    sky over the lighthouse left open for its smoke."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.62, 0.5))
    skies.streaks(sky, -236, ((-180, 200, 6, 1), (300, 160, 6, 2), (1100, 220, 7, 4)))
    for (x, base, w, h, seed, peaks) in ((120, -256, 100, 22, 511, [(0.1, 1.0, 0.45)]), (1040, -262, 120, 26, 512, [(-0.2, 1.0, 0.4), (0.3, 0.62, 0.3)]),
                                         (1390, -284, 170, 40, 513, [(-0.15, 1.0, 0.4), (0.3, 0.7, 0.3)]),
                                         (-200, -296, 180, 46, 514, [(-0.2, 1.0, 0.35), (0.3, 0.7, 0.28)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    sky.wisp(1060, -480, 440, 18, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=515, n=5, torn=0.45)
    sky.wisp(80, -520, 300, 14, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=516, n=4, torn=0.5)
    return sp.over_under(arr, sky.buf)


def _ah_head_z(x, y):
    """(item 56, the audit: the town's ledges and the islets were stone pillows) the headland as one ground sheet: a
    limestone mass rising out of the sea from a worn shelf, low on the left and climbing to its crown on the right,
    where it ends in a sheer cliff over the water; the slope facing the harbour stepped in terraces for the town. The
    lighthouse's islet: a rock rising from the sea with a widening foot."""
    base = AH_SEA_Z - 8
    z = base
    if 120 < x < 700 and 280 < y < 560:
        yf = 304 + 5 * _wave(x * 1.3, 521)
        env = _ss(130, 260, x) * (1 - _ss(622, 660, x + 18 * _wave(y * 1.4, 522) - 0.25 * max(0.0, y - 330)))   # the cliff's edge wanders
        # (round 1 #2) an irregular skyline: a shoulder below the crown, a saddle between them
        H = 54 + 118 * _ss(190, 590, x) + 12 * _wave(x * 0.9, 523) + 18 * math.exp(-((x - 400) / 42.0) ** 2) - 20 * math.exp(-((x - 482) / 30.0) ** 2)
        shelf = 10 * _ss(yf - 8, yf, y)                                     # the sea-worn shelf at the foot
        cliff = 30 * _ss(yf + 4, yf + 12, y)                                # the low sea cliff over it
        slope = 1.05 * max(0.0, y - yf - 12)
        step = 3.0 * math.sin(slope / 6.0)                                  # the slope breaks into terraces
        h = min(H, shelf + cliff + slope + step)
        back = 1 - _ss(500, 556, y)
        z = max(z, base + env * h * back + 3 * _wave(x * 2.2 + y, 524) * env)
    lx, ly, _ = AH_LIGHT
    d = math.hypot((x - lx) / 1.0, (y - ly - 8) / 0.7)
    if d < 70:
        z = max(z, base + 46 * (1 - _ss(14, 66, d)) + 6 * _wave(x * 3 + y, 525) * (1 - _ss(30, 66, d)))
    return z


def _ah_head_pick(x, y):
    """Bare limestone where it is steep (darker, cracked), pale rock and dry scrub on the gentler ground."""
    z = _ah_head_z(x, y)
    dz = max(abs(_ah_head_z(x + 3, y) - _ah_head_z(x - 3, y)), abs(_ah_head_z(x, y + 3) - _ah_head_z(x, y - 3))) / 6.0
    if dz > 1.6:
        return 2 if _wave(x * 3.4, 526) > 0.55 else 1                    # the cliff, its vertical cracks
    if z > AH_SEA_Z + 20 and _wave(x * 1.7 + y * 2.3, 527) > 0.62:      # (round 1 #2) scrub in a few patches on the dark rock
        return 3
    return 0


def _ah_isle_z(x, y):
    """The second island (x 980-1460): lower, a long back of rock rising from the sea, its higher end on the left."""
    # (round 2 #2: a smooth cream dome with a flat lip, a meringue on the sea) a rock island: a higher summit on the left,
    # a saddle, a lower shoulder on the right, a ragged skyline; a low cliff toward the viewer over a widening foot
    base = AH_SEA_Z - 8
    u = (x - 1220) / 250.0
    if abs(u) >= 1 or not (372 < y < 520):
        return base
    yf = 392 + 4 * _wave(x * 1.5, 531)
    H = (60 * math.exp(-((u + 0.36) / 0.3) ** 2) + 40 * math.exp(-((u - 0.42) / 0.26) ** 2) + 14 * (1 - u * u)
         + 8 * _wave(x * 2.6, 532) + 3 * _wave(x * 4.4, 533) + 6 * max(0.0, _wave(x * 3.4, 535)) ** 2) * min(1.0, (1 - abs(u)) * 4.0)
    C = (22 + 6 * _wave(x * 3.1, 534)) * min(1.0, (1 - abs(u)) * 5.0)
    foot = 10.5 * _ss(yf - 9, yf - 3, y) * min(1.0, (1 - abs(u)) * 5.0)     # the foot: a rock shelf just above the water
    h = max(foot, min(H + 22, C * _ss(yf, yf + 2.5, y) + 1.3 * max(0.0, y - yf - 2.5)))
    z = base + h * (1 - _ss(480, 515, y))
    if abs(x - 1150) < 38 and 432 < y < 470:
        # (round 3 #1: the temple balanced on a ridge point) a level terrace cut into the summit, wider than the temple's
        # platform: a cut rock face on its uphill side, a retaining face under its downhill end
        z = 134.0
    return z


def _ah_house(pt, x, y, z, w, h, d, yaw, wall, seed, foot=None, windows="shutters", foot_color=None):
    """(item 56, the audit: a heap of dice with faces) a whitewashed house of the age: a crisp block with a flat roof and
    a parapet of its own height, a door at street level on one side, its window a pair of shutters set off the door's
    line (never two dots over a door). Returns the window's point (lit at night)."""
    rnd = random.Random(seed)
    gw = pt.g(wall, outline=0.45)
    gd = pt.g(AH["door"], outline=0.0, highlight=False)
    gs = pt.g(AH["wood"], outline=0.0, highlight=False)
    if foot is not None and z - foot > 0.6:                                  # the footing down to the lower corner
        kit.faceted_box(pt, foot_color or AH["lime_dk"], (x, y, (z + foot) / 2), (w / 2 + 0.3, d / 2 + 0.3, (z - foot) / 2 + 0.8), yaw=yaw, outline=0.4)
    # (round 1: the houses read as drums) square-cornered blocks in three values: the sunward face lit, the camera face
    # mid, the far side in shade
    kit.faceted_box(pt, wall, (x, y, z + h / 2), (w / 2, d / 2, h / 2), yaw=yaw, outline=0.45, k=(1.06, 0.97, 0.78))
    ph = rnd.choice((0.0, 1.4, 2.2))
    if ph:
        kit.faceted_box(pt, wall, (x, y, z + h + ph / 2), (w / 2 + 0.3, d / 2 + 0.3, ph / 2), yaw=yaw, outline=0.45, k=(1.06, 0.97, 0.78))
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    fy = -d / 2 - 0.3

    def at(lx, lz):
        return (x + lx * c - fy * s, y + lx * s + fy * c, z + lz)
    side = rnd.choice((-1, 1))
    if rnd.random() < 0.7:
        box(gd, at(side * w * 0.28, 3.6), (1.6, 0.4, 3.6), p=6, rot=(0, 0, yaw), cuts=1)
    wx = -side * w * rnd.uniform(0.12, 0.3)
    wz = h * rnd.uniform(0.55, 0.7)
    if windows == "dark":                                                    # (Aegean round 1 #1) small dark windows off the centre line
        box(gd, at(wx, wz), (1.1, 0.4, 1.4), p=8, rot=(0, 0, yaw), cuts=1)
        if w > 18:
            box(gd, at(-wx * 0.4 + side * w * 0.12, h * rnd.uniform(0.3, 0.42)), (1.0, 0.4, 1.2), p=8, rot=(0, 0, yaw), cuts=1)
        return at(wx, wz)
    if rnd.random() < 0.45:                                                  # open: the dark opening, its shutters folded back
        box(gd, at(wx, wz), (1.3, 0.4, 1.8), p=6, rot=(0, 0, yaw), cuts=1)
        for k in (-1, 1):
            box(gs, at(wx + k * 2.1, wz), (0.6, 0.45, 1.8), p=6, rot=(0, 0, yaw), cuts=1)
    else:                                                                    # shut against the noon sun
        box(gs, at(wx, wz), (1.5, 0.45, 1.9), p=6, rot=(0, 0, yaw), cuts=1)
    return at(wx, wz)


def ah_far(st, P):
    pt = Parts()
    rnd = random.Random(17)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the sea to the horizon, with pale wave crests
    box(pt.g(AH["sea"], finish="gloss", outline=0.0), (600, 760, AH_SEA_Z - 6), (1100, 580, 6), p=6, cuts=2)
    gw = pt.g(AH["sea_hi"], outline=0.0, highlight=False)
    for (x, y) in kit.scatter(-260, 1460, 200, 1100, 44, seed=541, clusters=9, gap=24):
        L = rnd.uniform(7, 18) * (1.0 - (y - 200) / 1800)
        gw.capsule((x - L, y, AH_SEA_Z + 0.4), (x + L * rnd.uniform(0.6, 1.0), y, AH_SEA_Z + 0.4), 0.9, 0.9)
    # 2. the headland and the lighthouse islet: one ground sheet
    gl, gl2, gl3, gsc = (pt.g(AH_ROCK["top"], outline=0.0), pt.g(AH_ROCK["cliff"], outline=0.0), pt.g(AH_ROCK["crack"], outline=0.0),
                         pt.g(mixc(AH["olive"], AH_ROCK["top"], 0.62), outline=0.0))
    kit.terrain_split((gl, gl2, gl3, gsc), 100, 900, 270, 580, _ah_head_z, _ah_head_pick, step_x=3.0, step_y=3.0, skirt=16.0)
    G = kit.Ground(gl, gl2, gl3, gsc)
    # surf at the rocks' feet
    gfo = pt.g(AH["sea_hi"], outline=0.0, highlight=False)
    for (x0, x1, yy) in ((150, 660, 298), (735, 850, 254)):
        x = float(x0)
        while x < x1:
            L = rnd.uniform(10, 22)
            gfo.capsule((x, yy + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), (x + L, yy + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), 1.5, 1.1)
            x += L + rnd.uniform(6, 28)
    # 3. the town (round 1 #1: white drums standing apart in a grid) packed in tiers up the headland's harbour slope:
    # crisp square blocks with flat roofs and low parapets that share their walls, each row's roofs the next row's
    # terrace, of their own widths and heights; lanes as dark gaps stepping up between them; small dark windows
    lights = []
    trnd = random.Random(331)
    glane = pt.g(mixc(AH["dark"], AH_ROCK["cliff"], 0.4), outline=0.0, highlight=False)
    for r, (y, x0, x1) in enumerate(((326, 312, 606), (346, 340, 612), (366, 372, 608), (386, 408, 606), (406, 444, 524))):
        x = x0 + trnd.uniform(0, 10)
        i = 0
        while x < x1:
            w = trnd.choice((14.0, 18.0, 22.0, 26.0, 32.0))
            h = trnd.choice((12.0, 15.0, 18.0, 22.0, 25.0))
            fz = kit.footprint_z(G, x + w / 2, y, w, 16, -4.0)
            if fz is None or fz[1] < AH_SEA_Z + 10:
                x += w
                continue
            p_ = _ah_house(pt, x + w / 2, y, fz[0], w, h, 16, -4.0, AH["white"] if (i + r) % 3 else AH["white2"], seed=r * 17 + i, foot=fz[1],
                           windows="dark", foot_color=AH_ROCK["cliff"])
            lights.append(p_)
            x += w
            if trnd.random() < 0.2:                     # a lane: a dark gap stepping up the slope between two houses
                lw = trnd.uniform(5, 8)
                lz = G.at(x + lw / 2, y, fz[0])
                glane.blob((x + lw / 2, y + 2, lz + h * 0.4), (lw / 2 + 0.6, 7, h * 0.45), p=6, cuts=1)
                x += lw
            i += 1
    for p_ in lights[::3]:
        st.light(p_, 4)
    # the shrine at the crown: a small temple of the age on its platform (kit.temple's gable fixed in job 6)
    cz, _ = kit.footprint_z(G, 560, 430, 60, 28)
    kit.temple(pt, 560, 430, cz - 2, 60, 28, 46, 4, yaw=-4, stone=AH["white"], roof=AH["terracotta"], trim=AH["lime"], dark=AH["dark"])
    st.light((560, 414, cz + 18), 5)
    st.mark("headland town", "landmark", (300, 320, AH_SEA_Z), (640, 440, cz + 50))
    # cypresses and oleander scrub on the headland's flanks
    gc, gt = pt.g(AH["cypress"], outline=0.4), pt.g(AH["trunk"], outline=0.0)
    for x, y, h in ((236, 334, 40), (252, 342, 50), (612, 446, 44), (470, 424, 36)):
        z = G.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, h, 5.4, seed=int(x), z=z - 1)
    go, gfl = pt.g(AH["olive"], outline=0.3), pt.g(0xC48C8E, outline=0.0, highlight=False)
    for i, (x, y) in enumerate(kit.scatter(160, 640, 320, 430, 14, seed=60, clusters=4, gap=12)):
        z = G.z(x, y)
        if z is not None and z > AH_SEA_Z + 14:
            r_ = rnd.uniform(3.5, 6.5)          # (round 2 nit: a row of small pale-green ovals) left out; the draw is kept
    # 4. the lighthouse on its islet: a tapered stone tower, a gallery, the fire basket
    lx, ly, lz = AH_LIGHT
    lbz = G.at(lx, ly, AH_SEA_Z + 30) - 2
    gt2 = pt.g(AH["white2"], outline=0.5)
    cyl(gt2, (lx, ly, lbz), (lx, ly, lz - 18), 13, 9, bevel=1.0, segs=20)
    for t in (0.35, 0.7):
        z = lbz + (lz - 18 - lbz) * t
        cyl(pt.g(AH["lime_dk"], outline=0.0), (lx, ly, z), (lx, ly, z + 3), 13 - 4 * t + 0.5, bevel=0.3, segs=20)
    cyl(pt.g(AH["lime"], outline=0.4), (lx, ly, lz - 18), (lx, ly, lz - 14), 13, bevel=0.6, segs=20)
    gb = pt.g(AH["bronze"], finish="bronze", outline=0.5)
    gb.lathe([(0.2, 0), (6.5, 0.6), (9.0, 6), (9.4, 8), (0.2, 8.2)], (lx, ly, lz - 14), (lx, ly, lz - 5.8), segs=16)
    box(pt.g(AH["dark"], outline=0.0, highlight=False), (lx - 3, ly - 11.5, lbz + 14), (2.4, 0.6, 4), p=4, cuts=1)
    st.light((lx, ly, lz + 2), 12)
    st.amb("emit", "fx.p.smoke", (lx, ly, lz + 14), rate=0.6, speed=9, scale=1.0, tint=0xE8E4DA, alpha=0.35, life=2800)
    # 5. the second island on the right, lower and hazier so the sea reads between, with a small temple and houses
    gi, gi2 = pt.g(hz(AH["lime"], 0.22), outline=0.0), pt.g(hz(mixc(AH["lime_dk"], AH["dark"], 0.3), 0.22), outline=0.0)   # (round 2 #2) the cliff a step darker
    kit.terrain_split((gi, gi2), 960, 1500, 380, 530, _ah_isle_z,
                      lambda x, y: 1 if abs(_ah_isle_z(x, y + 2) - _ah_isle_z(x, y - 2)) > 5 else 0, step_x=2.0, step_y=1.5, skirt=12.0)
    Gi = kit.Ground(gi, gi2)
    x = 990.0
    while x < 1450:
        L = rnd.uniform(10, 20)
        gfo.capsule((x, 388 + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), (x + L, 388 + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), 1.3, 1.0)
        x += L + rnd.uniform(8, 30)
    tz, _ = kit.footprint_z(Gi, 1150, 450, 60, 26)
    kit.temple(pt, 1150, 450, tz - 2, 60, 26, 40, 4, yaw=8, stone=hz(AH["white"], 0.12), roof=hz(AH["terracotta"], 0.16), trim=hz(AH["lime"], 0.14),
               dark=hz(AH["dark"], 0.2))
    pt.flush(st)


def ah_far_paint(arr, f, depth, normals):
    """(item 56) The headland lit from high on the left: its harbour slope and the town in the light, the right cliff in
    shade; a cloud's shade on the second island."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.3)
    arr = skypaint.ground_light(arr, f, shadows=[(1240, 440, 300, 90)], lights=[(440, 380, 300, 100)], top=160, bottom=900, shade=0x4E5260,
                                sun=0xFFF4E0, ks=0.2, kl=0.1, seed=545, depth=depth)
    arr = _ah_cliff_marks(arr, depth, normals)
    return _ah_isle_joints(arr, depth, normals)


def _ah_isle_joints(arr, depth, normals):
    """(round 2 #2) The second island's low sea cliff broken by vertical joints, a little darker, at its haze value."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    cov = depth[..., 3] > 0.5
    m = cov & (X > 975) & (X < 1465) & (Y > 384) & (Y < 404) & (Z > AH_SEA_Z - 6) & (Z < AH_SEA_Z + 12) & (normals[..., 1] < -0.45)
    q = X / 6.7 + 0.35 * np.sin(X * 0.19)
    fr = q - np.floor(q)
    v = np.sin(np.floor(q) * 12.9898) * 43758.5453
    keep = (v - np.floor(v)) > 0.35
    j = m & keep & (fr < 0.14)
    out = arr.copy()
    out[..., :3] = np.where(j[..., None], out[..., :3] * 0.86, out[..., :3])
    return out


def _ah_cliff_marks(arr, depth, normals):
    """(round 1 #2) The headland's cliff faces broken by vertical cracks (dark) and ledges (a lit lip over a dark line)."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    nz = normals[..., 2]
    lum = arr[..., 0] * 0.3 + arr[..., 1] * 0.59 + arr[..., 2] * 0.11
    k = (depth[..., 3] > 0.5) & (X > 120) & (X < 880) & (Y < 580) & (Z > AH_SEA_Z + 3) & (np.abs(nz) < 0.55) & (lum < 0.56)   # rock, not the houses
    ph = np.sin(X * 0.031) * 3.0 + np.sin(X * 0.083) * 1.5
    # irregular joints: their spacing wanders, some stop part-way; the ledges run in broken lengths and tilt a little
    u = X * 0.055 + 0.9 * np.sin(X * 0.021) + 0.4 * np.sin(X * 0.067 + 1.3) + ph * 0.05
    crack = np.clip(1.0 - np.abs(u % 1.0 - 0.5) / 0.07, 0, 1) * (np.sin(np.floor(u) * 2.7 + Z * 0.06) > -0.1)
    zz = (Z + 6.0 * np.sin(X * 0.023) + 0.08 * X) / 17.0
    fr = zz % 1.0
    run = np.sin(X * 0.045 + np.floor(zz) * 1.9) > 0.1
    ledge_dk = np.clip(1.0 - np.abs(fr - 0.08) / 0.06, 0, 1) * run
    ledge_lt = np.clip(1.0 - np.abs(fr - 0.16) / 0.05, 0, 1) * run
    out = arr.copy()
    d = (k * np.maximum(crack * 0.32, ledge_dk * 0.26))[..., None]
    out[..., :3] = out[..., :3] * (1.0 - d)
    l_ = (k * ledge_lt * 0.14)[..., None]
    out[..., :3] = np.clip(out[..., :3] * (1.0 + l_), 0, 1)
    return out


ah_far_paint.wants_depth = True
ah_far_paint.wants_normals = True


def ah_mid(st, P):
    pt = Parts()
    rnd = random.Random(29)
    # the harbour water behind the quay
    box(pt.g(AH["harbour"], finish="gloss", outline=0.0), (600, 200, 36), (920, 110, 3), p=6, cuts=2)
    gw = pt.g(AH["sea_hi"], outline=0.0, highlight=False)
    for i in range(20):
        x = rnd.uniform(-240, 1440)
        y = rnd.uniform(120, 290)
        L = rnd.uniform(10, 22)
        gw.capsule((x - L, y, 39.4), (x + L, y, 39.4), 1.0, 1.0)
    # the quay: a paved stone mole along the bank, its harbour edge in big blocks
    box(pt.g(AH["quay"], outline=0.0), (600, 70, 24), (930, 40, 24), p=6, cuts=2)
    kit.dry_wall(pt.g(AH["quay_dk"], outline=0.4), -300, 1500, 108, 34, 14, seed=5, block=16)
    # land at both ends: rocky banks with cypresses and olives
    # (round 1 nit: rounded rocks) limestone ledges in jointed faceted blocks, stepping down to the water
    for k, (cx, cy, rx, ry, z1) in enumerate(((-250, 130, 90, 60, 66), (-170, 110, 46, 40, 52), (1430, 132, 96, 62, 70), (1352, 110, 50, 42, 54))):
        plan = [(cx - rx, cy - ry), (cx + rx * 0.9, cy - ry * 1.1), (cx + rx, cy + ry), (cx - rx * 1.05, cy + ry * 0.9)]
        kit.faceted_mesa(pt, AH["lime_dk"] if k % 2 else mixc(AH["lime_dk"], AH["dark"], 0.2), plan, 26, z1, inset=rx * 0.18, outline=0.4,
                         seed=600 + k, jag=5.0, tiers=((26 + (z1 - 26) * 0.5, rx * 0.06),))
    gc, gc2, gt = pt.g(AH["cypress"], outline=0.5), pt.g(AH["cypress_dk"], outline=0.5), pt.g(AH["trunk"], outline=0.4)
    # (job 5: a pair and two lone ones, in place of nine in a row along the shore)
    for i, (x, y, h) in enumerate(((-206, 90, 152), (-182, 98, 116), (60, 80, 164), (1300, 90, 140))):   # (job 6: on the quay or bank)
        kit.cypress(gc if i % 2 else gc2, gt, x, y, h, h * 0.12, seed=800 + i, z=44)
    # the near piece (job 6, in place of job 5's stern of four straight pipes): a galley drawn up stern first on a shingle
    # slip at the quay's end and propped on timber shores; its sheer rises in one curve into a stern post that curls
    # inward, the steering oar lashed at its quarter, the mast unstepped on trestles beside it
    gsh = pt.g(AH["quay_dk"], outline=0.0)
    gsh.blob((1068, 70, 44), (92, 34, 5), p=2.4)                                              # the shingle slip
    gwd, gwd2 = pt.g(AH["wood"], outline=0.5), pt.g(AH["roof_dk"], outline=0.4)
    hx, hy, hz0 = 1050.0, 64.0, 58.0
    gwd.blob((hx, hy, hz0), (66, 14, 11), p=2.4, taper=(0.62, 1.0))                           # the hull
    pts = []
    for k in range(11):                                                                       # the sheer line rising into the stern post
        t = k / 10
        a = math.pi * 0.95 * t
        pts.append((hx + 54 + 18 * math.sin(a) * (1 - 0.35 * t), hz0 + 4 + 21 * (1 - math.cos(a)) * 0.9 + 8 * t * t))
    for k, ((ax, az), (bx, bz)) in enumerate(zip(pts, pts[1:])):
        gwd.capsule((ax, hy, az), (bx, hy, bz), 4.6 - k * 0.32, 4.3 - k * 0.32)
    gwd2.capsule((hx - 62, hy - 14.6, hz0 + 3), (hx + 58, hy - 14.6, hz0 + 6), 1.5)             # the wale
    for k in range(8):                                                                         # oar ports along it
        box(pt.g(AH["dark"], outline=0.0, highlight=False), (hx - 50 + k * 13, hy - 14.4, hz0 - 1.5), (1.4, 0.4, 1.2), p=4, cuts=1)
    gwd2.capsule((hx - 60, hy - 6, hz0 + 8), (hx - 74, hy - 6, hz0 + 22), 2.0, 1.4)              # the bow's ram post
    for sx in (-40, -10, 22):                                                                  # the shores propping her upright
        gwd2.capsule((hx + sx, hy - 12, hz0 - 4), (hx + sx - 6, hy - 22, 44), 1.4)
    gwd2.capsule((hx + 60, hy - 8, hz0 + 24), (hx + 82, hy - 12, 46), 1.6, 1.3)                 # the steering oar at the quarter
    gwd2.slab([(hx + 78, 52), (hx + 88, 52), (hx + 86, 44), (hx + 80, 44)], hy - 12.6, 1.2)
    for tx in (hx - 100, hx - 70):                                                             # the mast on its trestles
        gwd2.capsule((tx - 4, 44, 44), (tx, 44, 52), 0.9)
        gwd2.capsule((tx + 4, 44, 44), (tx, 44, 52), 0.9)
    gwd.capsule((hx - 116, 44, 53), (hx - 52, 44, 53), 1.8, 1.4)
    # (round 2 #1: the first builder's separate pads read as bonsai) the olives at the quay's ends grown with
    # `_olive_mass`, the merged crown that passed in Hill Temples, in its colours
    got = pt.g(HT["bark"], outline=0.45)
    gol, gol2, gou = pt.g(HT["leaf"], outline=0.0), pt.g(HT["leaf_dk"], outline=0.0), pt.g(HT["leaf_under"], outline=0.0)
    for i, (x, h) in enumerate(((-84, 78), (1188, 66))):
        _olive_mass(got, gol, gol2, gou, x, 96, 44, h, seed=700 + i, lean=(-0.15, 0.2)[i], w=1.15)
    for i, (mx, my) in enumerate(AH_MOORED):           # the moored galleys (props): tagged so the guard keeps them off the town
        st.mark(f"moored galley {i + 1}", "near", (mx - 70, my - 10, 38), (mx + 70, my + 10, 112))
    # bollards, amphorae, crates, coiled ropes along the quay
    gbo = pt.g(AH["dark"], outline=0.4)
    for x in range(-200, 1480, 120):
        cyl(gbo, (x, 92, 46), (x, 92, 54), 3.2, 3.6, bevel=0.8, segs=12)
    ga = pt.g(AH["amphora"], outline=0.5)
    for (x, n) in ((150, 4), (720, 3), (952, 5)):
        for k in range(n):
            ax = x + k * 9 + rnd.uniform(-1, 1)
            ga.lathe([(0.2, 0), (2.4, 0.4), (4.8, 4.6), (5.0, 8), (2.6, 13.6), (1.7, 15.2), (2.4, 16.6), (0.2, 16.8)], (ax, 70, 46), (ax, 70, 62.8),
                     segs=12)
    gcr = pt.g(AH["wood"], outline=0.4)
    for x, s in ((190, 1.0), (206, 0.8), (760, 1.0), (1000, 0.9)):
        box(gcr, (x, 76, 46 + 7 * s), (7 * s, 7 * s, 7 * s), p=5, cuts=1)
    gr = pt.g(AH["rope"], outline=0.3)
    for x in (400, 980):
        gr.lathe([(2.0, -1.6), (7.2, -1.6), (7.2, 1.6), (2.0, 1.6)], (x, 74, 47.6), (x, 74, 48.6), segs=16, squash=(1.0, 0.6))
    # fishing nets drying on poles (x 300-380)
    gp = pt.g(AH["wood"], outline=0.4)
    for x in (300, 340, 380):
        gp.capsule((x, 82, 44), (x, 82, 100), 1.4)
    gn, gn2 = pt.g(AH["net"], outline=0.3), pt.g(0x8E8672, outline=0.0, highlight=False)
    for x0, x1 in ((300, 340), (340, 380)):
        pts = [(x0 + (x1 - x0) * t, 96 - 14 * math.sin(math.pi * t)) for t in (0, 0.25, 0.5, 0.75, 1)]
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            gn.capsule((ax, 81, az), (bx, 81, bz), 1.0)
        for k in range(5):
            nx = x0 + (x1 - x0) * (k + 0.5) / 5
            nz = 96 - 14 * math.sin(math.pi * (k + 0.5) / 5)
            gn2.capsule((nx, 80.6, nz), (nx + 1.5, 80.6, 62), 0.5)
    # two market stalls under striped awnings (x 660-740) and a bronze statue on a plinth (x 830)
    gaw, gaw2 = pt.g(0xD8CCB0, outline=0.5), pt.g(0xA88270, outline=0.0)
    for x in (670, 730):
        for dx in (-22, 22):
            gp.capsule((x + dx, 64, 46), (x + dx, 64, 82), 1.3)
        box(gcr, (x, 66, 54), (20, 6, 7), p=5, cuts=1)
        gaw.blob((x, 66, 86), (27, 12, 4.4), p=3.2, rot=(-14, 0, 0))
        for k in range(3):
            gaw2.blob((x - 16 + k * 16, 59.6, 85), (3.4, 0.6, 3.6), p=3.0, rot=(-14, 0, 0))
        for k in range(3):
            ga.lathe([(0.2, 0), (2.0, 0.4), (3.8, 3.6), (4.0, 6.4), (2.0, 10.8), (0.2, 11)], (x - 10 + k * 10, 60, 62), (x - 10 + k * 10, 60, 73),
                     segs=10)
    # (job 6) the statue larger than life on a tall stepped plinth, in a verdigris patina, so it reads as a monument, not a
    # person on a box
    gpl = pt.g(AH["quay_dk"], outline=0.5)
    box(gpl, (830, 78, 50), (20, 16, 4), p=10, cuts=1)
    box(gpl, (830, 78, 58), (16, 13, 4), p=10, cuts=1)
    box(pt.g(AH["lime"], outline=0.5), (830, 78, 76), (11, 9, 14), p=10, cuts=1)
    # (item 56: the figure was a heap of blobs) a striding warrior in bronze: legs in a stride under a kilt, a tapered
    # torso, a crested helmet, a round shield on the left arm and a spear held upright in the right hand
    gst = pt.g(mixc(AH["bronze"], 0x5F9484, 0.7), finish="bronze", outline=0.5)
    gst2 = pt.g(mixc(AH["bronze"], 0x4E7E70, 0.8), finish="bronze", outline=0.5)
    s_ = 1.6
    b0 = 90.0
    X = 830.0

    def q(dx, dz, dy=0.0):
        return (X + dx * s_, 78 + dy, b0 + dz * s_)
    gst.capsule(q(-4.2, 0.6), q(-2.4, 9.0), 1.9 * s_, 2.3 * s_)               # the back leg
    gst.capsule(q(3.8, 0.6), q(2.0, 9.4), 1.9 * s_, 2.3 * s_)                 # the front leg, striding
    gst.capsule(q(-2.4, 9.0), q(-1.2, 16), 2.3 * s_, 2.7 * s_)
    gst.capsule(q(2.0, 9.4), q(1.2, 16), 2.3 * s_, 2.7 * s_)
    gst2.lathe([(0.01, 0), (5.6 * s_, 0), (4.0 * s_, 5.6 * s_), (0.01, 5.8 * s_)], q(0, 12), q(0, 18), segs=14)   # the kilt
    gst.lathe([(3.6 * s_, 0), (4.4 * s_, 4 * s_), (5.4 * s_, 8.6 * s_), (4.8 * s_, 10 * s_), (0.01, 10.6 * s_)], q(0, 17.4), q(0.4, 28), segs=14)
    gst.capsule(q(0.4, 28), q(0.5, 30), 1.6 * s_)                             # the neck
    gst.sphere(q(0.6, 32.6), 2.9 * s_)                                        # the helmeted head
    for k in range(6):                                                        # the crest, front to back
        t = k / 5
        gst2.sphere(q(2.4 - 5.2 * t, 35.6 + 1.6 * math.sin(math.pi * t) - 0.6 * t), (1.3 - 0.4 * t) * s_)
    gst.capsule(q(4.2, 27), q(7.0, 20.5), 1.4 * s_, 1.2 * s_)                 # the right arm down to the spear
    gsp = pt.g(mixc(AH["bronze"], 0x4E7E70, 0.6), finish="bronze", outline=0.4)
    gsp.capsule(q(7.4, -1.0), q(7.4, 46), 0.55 * s_)                          # the spear, its butt on the plinth
    gsp.lathe([(0.01, 0), (1.3 * s_, 1.6 * s_), (0.01, 6 * s_)], q(7.4, 46), q(7.4, 52), segs=8)
    gst.capsule(q(-3.8, 27), q(-6.4, 21), 1.4 * s_, 1.3 * s_)                 # the left arm under the shield
    gst2.lathe([(0.01, 0), (8.6 * s_, 0.4 * s_), (9.0 * s_, 1.6 * s_), (0.01, 2.4 * s_)], q(-7.6, 22, -1.0), q(-8.6, 22, -4.4), segs=18)
    # quay lanterns on posts (lit under night skies)
    for x in (-40, 620, 1240):
        gp.capsule((x, 66, 46), (x, 66, 104), 1.2)
        box(pt.g(AH["bronze"], finish="bronze", outline=0.4), (x, 65, 108), (3.6, 3.6, 4.4), p=4, cuts=1)
        st.light((x, 63, 108), 7)
    pt.flush(st)


def _fire(rig):
    """The lighthouse fire: four licking shapes, one hidden joint per frame (glow, no outline)."""
    for f, (h, lean) in enumerate([(1.0, 0.0), (1.18, 1.4), (0.92, -1.2), (1.1, 0.6)]):
        j = rig.joint(f"f{f}", "all", (0, 0, 0), hidden=True)
        rig.part(j, Geo().blob((0, 0, 7.4 * h), (6.4, 3.8, 8.4 * h), p=2.0, taper=(1.0, 0.18), shift=(lean * 0.12, 0)), glow="#FFC77E", outline=0)
        rig.part(j, Geo().blob((0, -1.6, 6.0 * h), (3.8, 2.4, 5.8 * h), p=2.0, taper=(1.0, 0.22), shift=(lean * 0.1, 0)), glow="#FFE7B4", outline=0)
        rig.part(j, Geo().blob((0.5 * lean, -2.8, 3.8), (2.0, 1.4, 3.2), p=2.0, taper=(1.0, 0.3)), glow="#FFF7E2", outline=0)


def ah_props():
    lx, ly, lz = AH_LIGHT
    fire = _scr((lx, ly, lz - 6), AH_FAR_E)
    gull = fauna.bird_v(body="#EEEAE2", wing="#D6D2C8", tip="#55504C", span=27, size=1.0)   # world wave A part 2: the gull-wing M
    ring = [[i * 2, round(lx + 70 * math.cos(math.pi * i / 3)), round(fire[1] - 40 + 14 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("fire", "far", _fire, [{f"f{f}": {"show": True}} for f in range(4)], (20, 26, 2), fire[1], outline=False),
        Prop("galley", "far", fauna.galley(size=1.0, oar_frame=0), [{}], (110, 50, 8), AH_SAIL_Y),
        Prop("galleyb", "far", fauna.galley(size=1.0, oar_frame=2), [{}], (110, 50, 8), AH_SAIL_Y),
        Prop("moor", "mid", fauna.galley(size=1.6, sail_up=False, oars=False, hull="#6E5646", hull_dk="#5A4638"), [{}], (150, 76, 8), -62),
        Prop("moorb", "mid", fauna.galley(size=1.4, sail_up=False, oars=False, hull="#7A6250", hull_dk="#624E40", sail="#D8CCB4"), [{}],
             (136, 68, 8), -62),
        Prop("gull", "far", gull, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
    ]
    m0 = _scr((AH_MOORED[0][0], AH_MOORED[0][1], 38.0), AH_MID_E)
    m1 = _scr((AH_MOORED[1][0], AH_MOORED[1][1], 38.0), AH_MID_E)
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"fire_{i}" for i in range(4)], "fps": 9, "at": fire},
        {"kind": "path", "layer": "far", "fps": 1.2, "periodS": 70, "keys": [[0, -340, AH_SAIL_Y, 1], [70, 1560, AH_SAIL_Y, 1]],
         "group": [{"frames": ["galley_0", "galleyb_0"]}]},
        {"kind": "bob", "layer": "mid", "frames": ["moor_0"], "fps": 1, "at": m0, "amp": [0.6, 1.2], "periodS": 4.6, "tilt": 1.4},
        {"kind": "bob", "layer": "mid", "frames": ["moorb_0"], "fps": 1, "at": m1, "amp": [0.6, 1.0], "periodS": 5.4, "tilt": 1.2},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 12, "keys": ring,
         "group": [{"frames": ["gull_4", "gull_4", "gull_0", "gull_1", "gull_2", "gull_3"]}, {"frames": ["gull_4", "gull_0", "gull_1", "gull_2"], "dx": -22, "dy": 8, "phase": 2}]},
    ]
    return plist, sprites


# -- Siege of the Bronze City (round 3; Epic, Trophy Road 2,300) -------------------------------------
SB_PAL = dict(skyTop=0xA8B0B0, skyBottom=0xEEDDBC, light=0xFFEFCC, far=0xB0A084, mid=0x9C8E6A, near=0x7E7254)
SB = dict(
    brick=0xB89C78, brick_dk=0x9C8262, brick_lt=0xCCB492, stone=0xB4A68C, stone_dk=0x968A72, plain=0xC2B080, plain_dk=0xA8966A,
    dust=0xD2C29A, canvas=0xDCD2BC, canvas_dk=0xC0B49A, wood=0x8A7258, wood_dk=0x6E5A46, bronze=0xA88A5A, shield=0xB4A27E,
    dark=0x3E3630, roof=0x9A7E62, scrub=0x8E8E62, scrub_dk=0x76784E, olive=0x8E9870, red=0x8A5048, ember=0x5A4038, bone=0xE6DCC6,
    white=0xE2D8C2, brick_deep=0x866C50, cypress=0x5E6A4A, smoke=0x7E766E, smoke_lt=0x9A928A, smoke_dk=0x6A625C, char=0x4E4640,
    fire=0xC88A4A, hide=0xA89070,
)
# (item 56) the sky is painted (sb_sky): smoke-darkened over the city; the runtime sun stays a sun for the sky themes
# but above every frame's top, runtime clouds off
SB_SKY = {"top": "#A8B0B0", "bottom": "#EEDDBC", "horizon": "#F2E4C8", "cloudTint": "#F6EEDC", "celestial": "sun",
          "sunAt": [-200, -800, 44], "clouds": 0.0, "smog": 0.16}
SB_SMOKE = ((452.0, 548.0, 112.0, 0.42), (704.0, 540.0, 112.0, 0.5))   # the burning quarters (far): x, y, z, lean
SB_FAR_E = math.radians(8.0)
SB_MID_E = math.radians(12.0)
SB_GROUND = 40.0                       # the plain's level (far)
SB_WALL = (330.0, 790.0, 470.0, 70.0)  # the city's front wall: x0, x1, y, height (far; job 5: 58 → 70, the landmark)
SB_GATE = 540.0                        # the gate's centre (far)
SB_HORSE = (112.0, 124.0)              # the wooden horse (mid): x, y (it stands taller than the walls; job 6: moved from the far strip,
                                       # where the HUD fit shrank it behind the ram's shed on a phone, into the camp left of the shed;
                                       # at x 112 it stands left of the city on the desktop and clear of the gate on a phone at the left base)
SB_CHARIOT_Y = -48.0                   # the chariot's track along the bank (mid, screen lu)


def sb_back(st, P):
    """A dusty plain to low brown hills and a far blue ridge (lowest under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    ridge(st, hz(SB["stone_dk"], 0.5), -300, 1500, -40, 150, 1500, 13, lumps=9, jag=0.08, peaks=True)
    ridge(st, hz(SB["plain_dk"], 0.42), -300, 1500, -40, 100, 1320, 17, lumps=12, jag=0.05, peaks=False)


def sb_back_paint(arr, f, normals):
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.06, ks=0.14)
    return sb_sky(arr, f)


sb_back_paint.wants_normals = True


def sb_sky(arr, f):
    """Siege of the Bronze City: a hot, dusty sky lit from high on the left (the sun off the frame), the smoke of the
    burning city spreading downwind into a brown pall over its right half; a few flat cumulus far off, their bases at
    their own heights; a torn high streak."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.62, 0.5))
    skies.streaks(sky, -232, ((-200, 200, 6, 1), (1200, 220, 7, 3)), tones=(0xF6EEDC, 0xEDE2CC, 0xE0D2B8))
    for (x, base, w, h, seed, peaks) in ((-120, -262, 110, 24, 551, [(0.1, 1.0, 0.45)]), (130, -276, 150, 32, 552, [(-0.2, 1.0, 0.4), (0.3, 0.6, 0.3)])):
        skies.cu(sky, x, base, w, h, peaks, seed, (0xFBF4E6, 0xF0E6D4, 0xDCD0BC, 0xD0C2AC))
    for (x, y, w, h, seed) in ((800, -372, 300, 30, 553), (980, -392, 460, 40, 554), (1200, -382, 380, 26, 555)):   # the pall, downwind
        sky.wisp(x, y, w, h, (0xC4B8A8, 0xB0A496, 0x9C9084), seed=seed, n=6, torn=0.45)
    sky.wisp(80, -520, 300, 14, (0xF8F2E6, 0xEEE6D8, 0xE0D6C6), seed=556, n=4, torn=0.5)
    return sp.over_under(arr, sky.buf)

def _tbox(pt, color, center, half, yaw=0.0, roll=0.0, taper=1.0, k=(1.1, 1.0, 0.78), outline=0.5):
    """(round 1) kit.faceted_box with a roll as well (a leaning board, a carved head), in the same three values."""
    from mathutils import Matrix
    hx_, hy_, hz_ = half
    t = taper
    verts = [(-hx_, -hy_, -hz_), (hx_, -hy_, -hz_), (hx_, hy_, -hz_), (-hx_, hy_, -hz_),
             (-hx_ * t, -hy_ * t, hz_), (hx_ * t, -hy_ * t, hz_), (hx_ * t, hy_ * t, hz_), (-hx_ * t, hy_ * t, hz_)]
    faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]
    m = Matrix.Translation(center) @ Matrix.Rotation(math.radians(yaw), 4, "Z") @ Matrix.Rotation(math.radians(roll), 4, "Y")
    return kit.faceted(pt, color, verts, faces, m, outline=outline, k=k)


SB_WOOD_LT = 0xA08A70


def _wooden_horse(pt, x, y, z, s=1.3):
    """(round 1 nit; a local copy of fauna.wooden_horse, see docs/requests/world56-a-wooden-horse.md) the giant wooden
    horse facing the city: a carved head (a long tapered skull, a muzzle block, ears, an eye), a mane of planks standing
    along the neck, a plank barrel of a body with seams and bands, square post legs, a rope tail, on a sledge of runners
    and a deck riding on four big solid wheels. Returns its head's top point."""
    W, Wd, Wl = SB["wood"], SB["wood_dk"], SB_WOOD_LT
    gd = pt.g(SB["dark"], outline=0.0, highlight=False)
    for ly in (-13, 13):                                                     # the runners
        kit.faceted_box(pt, Wd, (x, y + ly * s, z + 3.2 * s), (40 * s, 1.8 * s, 1.8 * s), outline=0.5)
    for lx in (-24, 24):                                                     # four big solid wheels
        for ly in (-16, 16):
            gw = pt.g(Wl if ly < 0 else Wd, outline=0.5)
            cyl(gw, (x + lx * s, y + ly * s - 2 * s, z + 9 * s), (x + lx * s, y + ly * s + 2 * s, z + 9 * s), 9 * s, bevel=0.8, segs=20)
            gd.sphere((x + lx * s, y + ly * s - 2.4 * s, z + 9 * s), 2.0 * s)
    kit.faceted_box(pt, Wd, (x, y, z + 15 * s), (36 * s, 14 * s, 2.6 * s), outline=0.5)        # the deck
    for lx in (-22, 22):                                                     # square post legs
        for ly in (-7, 7):
            kit.faceted_box(pt, W if ly < 0 else Wd, (x + lx * s, y + ly * s, z + 30 * s), (2.8 * s, 2.8 * s, 13 * s), outline=0.5)
    kit.faceted_box(pt, W, (x, y, z + 54 * s), (30 * s, 11 * s, 12 * s), taper=0.88, outline=0.6)   # the plank barrel
    kit.faceted_box(pt, W, (x + 28 * s, y, z + 56 * s), (6 * s, 10 * s, 11 * s), taper=0.84, outline=0.5)   # the chest
    gs = pt.g(Wd, outline=0.0, highlight=False)
    for zz in (46, 52, 58, 63):                                              # plank seams along the near side
        gs.capsule((x - 29 * s, y - 11.2 * s, z + zz * s), (x + 30 * s, y - 11.2 * s, z + zz * s), 0.45 * s)
    for lx in (-18, 0, 18):                                                  # the bands round the barrel
        pt.g(SB["bronze"], outline=0.3).capsule((x + lx * s, y - 11.4 * s, z + 43 * s), (x + lx * s, y - 10.4 * s, z + 65 * s), 0.9 * s)
    _tbox(pt, W, (x + 31 * s, y, z + 82 * s), (6.5 * s, 7.5 * s, 19 * s), roll=22, taper=0.8, outline=0.6)          # the neck
    _tbox(pt, W, (x + 45 * s, y, z + 102 * s), (12 * s, 6.5 * s, 6 * s), roll=-16, taper=0.86, outline=0.6)         # the head
    _tbox(pt, Wl, (x + 56 * s, y, z + 98 * s), (4.2 * s, 5.4 * s, 4.6 * s), roll=-16, taper=0.9, outline=0.5)        # the muzzle
    gd.capsule((x + 59 * s, y - 5.6 * s, z + 97 * s), (x + 59.5 * s, y - 5.6 * s, z + 95 * s), 0.8 * s)            # the nostril
    for ly in (-3.2, 3.2):                                                   # the ears
        _tbox(pt, Wd, (x + 39 * s, y + ly * s, z + 111 * s), (1.8 * s, 1.3 * s, 4.2 * s), roll=-12, taper=0.5, outline=0.4)
    gd.sphere((x + 47 * s, y - 6.4 * s, z + 104 * s), 1.2 * s)                # the eye
    rnd = random.Random(812)
    for k in range(7):                                                       # the mane: planks standing along the neck's back
        t = k / 6
        mx, mz = x + 21.5 * s + 15 * s * t, z + 66 * s + 36 * s * t
        _tbox(pt, Wd if k % 2 else SB["wood_dk"], (mx - 2.4 * s, y, mz + 2 * s), (1.3 * s, 2.4 * s, 4.6 * s), roll=22 + rnd.uniform(-8, 8), taper=0.7,
              outline=0.4)
    grope = pt.g(SB["canvas_dk"], outline=0.3)                               # the rope tail
    grope.capsule((x - 30 * s, y, z + 62 * s), (x - 36 * s, y - 1, z + 50 * s), 1.6 * s, 1.2 * s)
    grope.capsule((x - 36 * s, y - 1, z + 50 * s), (x - 35 * s, y - 1, z + 38 * s), 1.2 * s, 0.7 * s)
    return (x + 45 * s, y, z + 112 * s)


def _sb_tower(pt, g, gtop, x, y, z, w, d, h, yaw=0.0):
    """A battered mud-brick tower with a parapet of merlons and a dark window slit. Returns its top centre."""
    box(g, (x, y, z + h / 2), (w / 2, d / 2, h / 2), p=8, cuts=2, rot=(0, 0, yaw), taper=(1.0, 0.86))
    box(gtop, (x, y, z + h + 1.2), (w * 0.47, d * 0.47, 1.6), p=8, cuts=1, rot=(0, 0, yaw))
    for k in range(4):
        t = (k + 0.5) / 4
        box(gtop, (x - w * 0.43 + w * 0.86 * t, y - d * 0.42, z + h + 4.4), (w * 0.07, 1.6, 2.2), p=8, cuts=1, rot=(0, 0, yaw))
    pt.g(SB["dark"], outline=0.0, highlight=False).slab([(x - 1.4, z + h * 0.62), (x + 1.4, z + h * 0.62), (x + 1.4, z + h * 0.78), (x - 1.4, z + h * 0.78)],
                                                          y - d * 0.43 - 0.4, 0.8)
    return (x, y, z + h + 6)


def _siege_tower(pt, x, y, z, h):
    """A siege tower on six wheels: a tapering timber frame clad in hides, a fighting platform with a parapet,
    its drawbridge half lowered toward the wall."""
    gw, gw2 = pt.g(SB["wood_dk"], outline=0.5), pt.g(SB["wood"], outline=0.4)
    gh, gh2 = pt.g(SB["hide"], outline=0.4), pt.g(SB["canvas_dk"], outline=0.3)
    box(gw, (x, y, z + h * 0.48), (15, 13, h * 0.48), p=8, cuts=2, taper=(1.0, 0.8))
    for k in range(4):
        zz = z + 10 + k * h * 0.21
        (gh if k % 2 else gh2).slab([(x - 14 + k * 0.7, zz), (x + 14 - k * 0.7, zz), (x + 13.4 - k * 0.7, zz + h * 0.18), (x - 13.4 + k * 0.7, zz + h * 0.18)],
                                    y - 13.6 + k * 0.6, 1.0)
        gw2.capsule((x - 14 + k * 0.7, y - 14.4 + k * 0.6, zz), (x + 14 - k * 0.7, y - 14.4 + k * 0.6, zz), 0.8)
    for sx in (-1, 1):
        gw2.capsule((x + sx * 15, y - 13.5, z), (x + sx * 12, y - 11.5, z + h * 0.96), 1.1)
    box(gw2, (x, y, z + h * 0.97), (14, 12, 1.4), p=8, cuts=1)
    for k in range(5):
        box(gw, (x - 11 + k * 5.5, y - 10.5, z + h + 2.6), (1.6, 1.0, 2.4), p=8, cuts=1)
    gw2.slab([(x - 9, z + h * 0.9), (x + 9, z + h * 0.9), (x + 9, z + h * 0.9 + 26), (x - 9, z + h * 0.9 + 26)], y + 14, 1.4, rot=(-34, 0, 0),
             origin=(x, y + 13, z + h * 0.9))
    gdk = pt.g(SB["dark"], outline=0.3)
    for sx in (-10, 0, 10):
        cyl(gdk, (x + sx, y - 14, z + 4.4), (x + sx, y - 16, z + 4.4), 4.4, bevel=0.5, segs=12)


def sb_far(st, P):
    pt = Parts()
    rnd = random.Random(97)
    zg = SB_GROUND
    # 1. (item 56: rows of cushion swells, a tell of stacked boxes) the dusty plain and the tell as one ground sheet: the
    # plain in long low swells rising to the far slopes, the tell's three terraces cut square into it, their faces
    # battered retaining walls of mud brick
    terraces = ((480, 640, 250, 70, 40, 90), (530, 650, 200, 60, 90, 112), (590, 652, 140, 46, 112, 128))   # y0, y1, half width, -, z0, z1
    g, g2 = pt.g(SB["plain"], outline=0.0), pt.g(SB["plain_dk"], outline=0.0)
    gt = pt.g(SB["brick_dk"], outline=0.0)
    kit.terrain_split((g, g2, gt), -320, 1520, 340, 720, _sb_far_z, _sb_far_pick, step_x=4.0, step_y=3.0, skirt=30.0)
    # 2. the city inside: flat-roofed mud-brick houses packed on the terraces, the citadel and its palace on top
    gh, gh2, gh3 = pt.g(SB["brick"], outline=0.4), pt.g(SB["white"], outline=0.4), pt.g(SB["brick_deep"], outline=0.4)
    gh4 = pt.g(SB["brick_lt"], outline=0.4)
    gd = pt.g(SB["dark"], outline=0.0, highlight=False)
    gaw, gpar = pt.g(SB["canvas_dk"], outline=0.3), pt.g(SB["brick_dk"], outline=0.3)
    wins = []
    k = 0
    for (y0, y1, hw, _, z0, z1) in terraces[:2]:
        for row in range(2):
            yy = y0 + 10 + row * (y1 - y0 - 30) / 1.5
            x = 560 - hw + 12
            while x < 560 + hw - 12:
                w, d, h = rnd.uniform(10, 26), rnd.uniform(12, 16), rnd.uniform(9, 24)
                if abs(x - 560) > 70 or row == 0 or z0 > 70:
                    hx_ = x + w / 2
                    _ = rnd.uniform(-4, 4)       # (job 6: square to the terrace; the draw keeps the scene's other numbers)
                    # (round 1 nit: rows of white beads) packed square blocks of their own sizes with lit and shaded faces
                    kit.faceted_box(pt, (SB["white"], SB["brick"], SB["brick_deep"], SB["white"], SB["brick_lt"])[k % 5], (hx_, yy, z1 + h / 2),
                                    (w / 2, d / 2, h / 2), outline=0.4, k=(1.08, 0.97, 0.74))
                    # a door to one side and windows off its line (a door under a window pair read as a face), a roof
                    # parapet, now and then an awning
                    fy = yy - d / 2 - 0.5
                    if k % 2 == 0:
                        gd.slab([(hx_ - w * 0.24 - 1.6, z1), (hx_ - w * 0.24 + 1.6, z1), (hx_ - w * 0.24 + 1.6, z1 + h * 0.5), (hx_ - w * 0.24 - 1.6, z1 + h * 0.5)],
                                fy, 0.8)
                    for wx in ((w * 0.2, -w * 0.02) if w > 20 else (w * 0.18,)):
                        gd.slab([(hx_ + wx - 1.2, z1 + h * 0.62), (hx_ + wx + 1.2, z1 + h * 0.62), (hx_ + wx + 1.2, z1 + h * 0.8), (hx_ + wx - 1.2, z1 + h * 0.8)],
                                fy, 0.8)
                    box(gpar, (hx_, yy, z1 + h + 0.8), (w / 2 + 0.4, d / 2 + 0.4, 0.9), p=8, cuts=1)
                    if k % 5 == 2:
                        gaw.slab([(hx_ - w * 0.3, z1 + h * 0.58), (hx_ + w * 0.3, z1 + h * 0.58), (hx_ + w * 0.34, z1 + h * 0.46), (hx_ - w * 0.34, z1 + h * 0.46)],
                                 fy - 2.4, 4.0)
                    if k % 8 == 0:
                        wins.append((hx_, yy - d / 2 - 2, z1 + h * 0.55))
                    k += 1
                x += w + rnd.uniform(-0.6, 1.0)
    gcy, gtk = pt.g(SB["cypress"], outline=0.3), pt.g(SB["wood_dk"], outline=0.0)
    for (x, y, z, h) in ((372, 520, 90, 30), (388, 526, 90, 24), (476, 560, 112, 28), (664, 556, 112, 30), (742, 518, 90, 26), (756, 524, 90, 32)):
        kit.cypress(gcy, gtk, x, y, h, h * 0.17, seed=int(x), z=z)
    cx, cy, cz = 560.0, 640.0, 128.0
    gs, gs2 = pt.g(SB["stone"], outline=0.5), pt.g(SB["stone_dk"], outline=0.4)
    # (round 1 nit: the platform was a box) a battered stone podium with a ledge part way up, its corners worn
    kit.faceted_mesa(pt, SB["stone_dk"], [(cx - 86, cy - 30), (cx + 84, cy - 32), (cx + 88, cy + 30), (cx - 84, cy + 31)], cz - 4, cz + 14, inset=5.0,
                     tiers=((cz + 5, 2.0),), outline=0.5, seed=581, jag=1.6)
    kit.faceted_box(pt, SB["stone"], (cx, cy + 6, cz + 30), (44, 18, 18), outline=0.5)
    gr = pt.g(SB["roof"], outline=0.4)
    gr.slab([(cx - 50, cz + 47), (cx + 50, cz + 47), (cx, cz + 62)], cy + 6, 40)
    gcol = pt.g(SB["brick_lt"], outline=0.3)
    for k in range(6):
        cyl(gcol, (cx - 30 + k * 12, cy - 16, cz + 12), (cx - 30 + k * 12, cy - 16, cz + 46), 2.2, 2.6, bevel=0.4, segs=10)
    box(gs, (cx, cy - 16, cz + 47.5), (40, 4, 2.0), p=8, cuts=1)
    wins.append((cx, cy - 20, cz + 30))
    box(gs2, (cx + 90, cy + 4, cz + 26), (12, 12, 26), p=8, cuts=2, taper=(1.0, 0.9))
    for k in range(3):
        box(gs, (cx + 84 + k * 6, cy - 7, cz + 55), (2.0, 1.6, 2.4), p=8, cuts=1)
    # smoke columns rising from the burning quarters (the siege): charred houses with a small fire glow, a
    # painted plume leaning with the wind, and the moving smoke at its foot
    gch, gfi = pt.g(SB["char"], outline=0.3), pt.g(SB["fire"], glow=True)
    for (x, y, z, lean) in SB_SMOKE:          # (item 56: the plumes are painted in sb_far_paint; they were stacks of discs)
        for dx in (-9, 8):
            box(gch, (x + dx, y, z + 7), (7, 6, 7), p=8, cuts=1, rot=(0, 0, dx))
        gfi.blob((x, y - 6.4, z + 9), (4.6, 0.8, 2.6), p=2.4, cuts=2)
        st.light((x, y - 8, z + 10), 4)
        st.amb("emit", "fx.p.smoke", (x, y - 4, z + 16), rate=0.9, speed=14, scale=1.8, tint=0x5E5650, alpha=0.6, life=4200)
    # 3. (round 1 #2: eight round drums of one size) the front wall of a Bronze Age city: a battered mud-brick wall on a
    # tall stone socle, rectangular towers projecting from it at uneven intervals, of their own widths and heights, the
    # two flanking the gate the biggest; the gate a dark opening under a lit lintel with the lion relief over it
    x0, x1, wy, wh = SB_WALL
    gtp = pt.g(SB["brick_lt"], outline=0.4)
    gw, gw2 = pt.g(SB["brick"], outline=0.6), pt.g(SB["stone"], outline=0.5)
    gcs = pt.g(SB["brick_dk"], outline=0.0, highlight=False)
    SOC = 18.0
    for (ax, bx) in ((x0, SB_GATE - 16), (SB_GATE + 16, x1)):
        L = bx - ax
        kit.faceted_box(pt, SB["stone"], ((ax + bx) / 2, wy, zg + SOC / 2), (L / 2, 10, SOC / 2 + 0.5), taper=0.97, outline=0.5)
        kit.faceted_box(pt, SB["brick"], ((ax + bx) / 2, wy + 1, zg + SOC + (wh - SOC) / 2), (L / 2, 8.6, (wh - SOC) / 2), taper=0.93, outline=0.6)
        for zz in (zg + 34, zg + 52):                                        # the mud brick's courses
            box(gcs, ((ax + bx) / 2, wy - 8.6 + (zz - zg - SOC) * 0.035, zz), (L / 2 - 1, 0.5, 0.6), p=6, cuts=1)
        n = int(L / 8)
        for k in range(n):
            box(gtp, (ax + 4 + k * L / n, wy - 5.6, zg + wh + 2.4), (2.4, 1.6, 2.6), p=8, cuts=1)
    tops, gate_tops = [], []
    for (tx, tw, td, th) in ((x0 - 6, 40, 34, wh + 26), (392, 22, 20, wh + 12), (452, 30, 26, wh + 20), (SB_GATE - 36, 40, 32, wh + 34),
                             (SB_GATE + 36, 42, 32, wh + 38), (626, 26, 22, wh + 14), (668, 18, 18, wh + 8), (744, 32, 26, wh + 22),
                             (x1 + 6, 38, 34, wh + 28)):
        ty = wy - 6 - td * 0.3                                               # projecting from the wall's face
        kit.faceted_box(pt, SB["stone"], (tx, ty, zg + (SOC + 4) / 2), (tw / 2 + 1, td / 2 + 1, (SOC + 4) / 2 + 0.5), taper=0.97, outline=0.5)
        kit.faceted_box(pt, SB["brick"], (tx, ty, zg + SOC + 4 + (th - SOC - 4) / 2), (tw / 2, td / 2, (th - SOC - 4) / 2), taper=0.94, outline=0.6)
        kit.faceted_box(pt, SB["brick_lt"], (tx, ty, zg + th + 1.0), (tw * 0.49, td * 0.49, 1.4), outline=0.4)
        nm = max(3, int(tw / 9))
        for k in range(nm):
            box(gtp, (tx - tw * 0.43 + tw * 0.86 * (k + 0.5) / nm, ty - td * 0.44, zg + th + 4.2), (tw * 0.06 + 0.6, 1.5, 2.2), p=8, cuts=1)
        for k in range(1 if th < wh + 20 else 2):                            # window slits
            sx_ = tx + (k - 0.5) * tw * 0.3 if th >= wh + 20 else tx
            gd.slab([(sx_ - 1.2, zg + th * 0.66), (sx_ + 1.2, zg + th * 0.66), (sx_ + 1.2, zg + th * 0.8), (sx_ - 1.2, zg + th * 0.8)], ty - td * 0.47 - 0.4, 0.8)
        (gate_tops if abs(tx - SB_GATE) < 50 else tops).append((tx, ty, zg + th + 6))
    # the gateway: a dark opening, the doors ajar, a lit stone lintel, the lion relief in its relieving triangle
    gd.slab([(SB_GATE - 16, zg), (SB_GATE + 16, zg), (SB_GATE + 15, zg + 46), (SB_GATE - 15, zg + 46)], wy - 10.5, 1.0)
    kit.faceted_box(pt, 0xE6D8BA, (SB_GATE, wy - 11, zg + 49.5), (20, 3, 3.5), outline=0.5, k=(1.06, 1.0, 0.86))
    gd.slab([(SB_GATE - 19, zg + 44.6), (SB_GATE + 19, zg + 44.6), (SB_GATE + 19, zg + 46.2), (SB_GATE - 19, zg + 46.2)], wy - 14.2, 0.6)   # (round 2 nit) its shadow
    pt.g(SB["brick_lt"], outline=0.3).slab([(SB_GATE - 14, zg + 53), (SB_GATE + 14, zg + 53), (SB_GATE, zg + 70)], wy - 11.2, 1.2)
    glion = pt.g(mixc(SB["stone_dk"], SB["dark"], 0.45), outline=0.25)        # (round 2 nit: a pale pyramid) a darker relief
    glion.capsule((SB_GATE, wy - 12.2, zg + 54), (SB_GATE, wy - 12.2, zg + 64), 1.2, 0.9)              # the column between the lions
    for sd in (-1, 1):                                                       # two lions rampant, facing it
        glion.capsule((SB_GATE + sd * 9, wy - 12.2, zg + 54.5), (SB_GATE + sd * 4, wy - 12.2, zg + 62), 1.7, 1.4)
        glion.sphere((SB_GATE + sd * 3.4, wy - 12.4, zg + 63.6), 1.7)
        glion.capsule((SB_GATE + sd * 8.6, wy - 12.2, zg + 54.5), (SB_GATE + sd * 11.5, wy - 12.2, zg + 54), 0.8, 0.6)
    gdoor = pt.g(SB["wood_dk"], outline=0.3)
    gdoor.slab([(SB_GATE - 15, zg), (SB_GATE - 6, zg), (SB_GATE - 7, zg + 42), (SB_GATE - 15, zg + 42)], wy - 12, 1.2, rot=(0, 0, -24),
               origin=(SB_GATE - 15, wy - 11.5, 0))
    gbz = pt.g(SB["bronze"], outline=0.0, highlight=False)
    for k in range(4):
        gbz.sphere((SB_GATE - 12.4, wy - 14.6, zg + 8 + k * 9), 0.9)
    st.light((SB_GATE, wy - 14, zg + 20), 6)
    for t in gate_tops:
        st.light((t[0], t[1] - 12, t[2] - 4), 3)
    for w in wins[:4]:
        st.light(w, 3)
    # (job 6: the walls receding to the back corners were rounded slabs that bulged forward and lifted off the tell; the
    # front wall now ends in its two corner towers, and the back wall's towers stand on the tell's top terrace)
    for bx in (452, 668):
        _sb_tower(pt, gw, gtp, bx, 646, 112, 22, 20, 40)
    # a scaling ladder against the wall and a siege tower rolled up to it (the siege)
    gl = pt.g(SB["wood"], outline=0.3)
    for sx in (-4, 4):
        gl.capsule((418 + sx, wy - 30, zg), (418 + sx, wy - 10, zg + wh + 2), 0.9)
    for k in range(9):
        z = zg + 6 + k * 6
        t = (z - zg) / (wh + 2)
        gl.capsule((414, wy - 30 + 20 * t, z), (422, wy - 30 + 20 * t, z), 0.6)
    _siege_tower(pt, 690.0, wy - 34, zg, 104.0)
    # 4. the besiegers' far tents (the wooden horse stands in the camp, on the mid strip)
    gc, gc2 = pt.g(SB["canvas"], outline=0.3), pt.g(SB["canvas_dk"], outline=0.2)
    for k in range(18):
        x = rnd.choice((rnd.uniform(-260, 160), rnd.uniform(900, 1460)))
        y = rnd.uniform(400, 440)
        w = rnd.uniform(9, 14)
        z_ = _sb_far_z(x, y) - 1.5
        (gc if k % 2 else gc2).slab([(x - w, z_), (x + w, z_), (x, z_ + w * 0.9)], y, w * 1.4)
    # olive groves in rows on the plain either side of the city
    # (job 6: the groves before the city are felled, stumps and trunks left by the besiegers' axes; living olives stand
    # only on the far slopes, in loose rows along them with gaps; four rows of one tree stood on the plain before)
    golv, golv2, gtk2 = pt.g(mixc(SB["olive"], SB["cypress"], 0.35), outline=0.3), pt.g(SB["olive"], outline=0.3), pt.g(SB["wood_dk"], outline=0.2)
    for i, (sx_, sy_) in enumerate(kit.scatter(-250, 140, 470, 540, 14, seed=901, clusters=3, gap=12) + kit.scatter(880, 1300, 470, 540, 14, seed=902,
                                                                                                                   clusters=3, gap=12)):
        cyl(gtk2, (sx_, sy_, zg - 1), (sx_, sy_, zg + rnd.uniform(2.5, 5)), rnd.uniform(1.6, 2.4), bevel=0.4, segs=8)
    for (fx_, fy_, a_) in ((40, 490, 0.3), (980, 506, -0.4), (1150, 496, 0.2)):
        gtk2.capsule((fx_, fy_, zg + 1.4), (fx_ + 30 * math.cos(a_), fy_ + 10 * math.sin(a_), zg + 1.6), 1.8, 1.2)
    Gf = kit.Ground(g, g2, gt)
    for i, (ox, oy) in enumerate(kit.scatter(-260, 1460, 600, 680, 60, seed=903, clusters=10, gap=12)):
        if 300 < ox < 820:
            continue
        z = Gf.z(ox, oy)
        if z is not None and z > zg + 6:
            kit.tree(gtk2, golv, golv2, ox, oy, z - 1, rnd.uniform(9, 14), preset="olive", seed=903 + i)
    # olive and scrub on the plain (job 6: in clumps on the ground under them, in place of bushes at one height over the swells)
    gsc, gol = pt.g(SB["scrub"], outline=0.0), pt.g(SB["olive"], outline=0.3)
    for i, (x, y) in enumerate(kit.scatter(-260, 1460, 380, 460, 30, seed=300, clusters=7, gap=10)):
        z = Gf.z(x, y)
        if z is not None:
            kit.round_bush(gsc, x, y, rnd.uniform(3, 6), seed=300 + i, z=z - 1.5)
    for i, (x, y) in enumerate(kit.scatter(-240, 1440, 440, 520, 14, seed=360, clusters=4, gap=16)):
        z = Gf.z(x, y)
        if z is not None and not 220 < x < 900:
            kit.round_bush(gol, x, y, rnd.uniform(8, 12), seed=360 + i, z=z - 2)
    pt.flush(st)
    return gate_tops


def sb_far_paint(arr, f, depth, normals):
    """(item 56, the audit: smoke as strings of equal balls) the burning quarters' smoke painted: sooty and narrow at the
    fire, widening and paling as it rises, bent downwind into the pall; light from high on the left on the city."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.36)
    # (round 1 #3) the smoke's shade on the plain in front of the walls
    arr = skypaint.ground_light(arr, f, shadows=[(980, 520, 420, 160), (560, 420, 330, 44)], lights=[(380, 500, 300, 120)], top=170, bottom=900,
                                shade=0x4E4440, sun=0xFFEED0, ks=0.26, kl=0.1, seed=561, depth=depth)
    # (round 1 #3: the walls shared the top value with the sky) the burning quarters' smoke spreads into a dark pall over the
    # city, about two steps under the sky, so the lit walls stand against it; a third, older fire on the left feeds it
    for k, (x, y, z, lean) in enumerate(SB_SMOKE + ((392.0, 540.0, 92.0, 0.3),)):
        sx, sy = _scr((x, y, z + 12), SB_FAR_E)
        arr = skypaint.plume(arr, f, sx, sy, h=(200, 176, 150)[k], w0=12, w1=(200, 170, 150)[k], tones=(0x9E948A, 0x726A62, 0x524C47),
                             lean=lean * 1.5, amax=0.5, seed=571 + k, n=34)
    return arr


sb_far_paint.wants_depth = True
sb_far_paint.wants_normals = True


def _sb_far_z(x, y):
    """The plain and the tell (see sb_far)."""
    t = _ss(400, 700, y)
    z = SB_GROUND + 4 * _wave(x * 0.8 + y * 0.4, 562) + (22 + 10 * _wave(x * 0.6, 563)) * t
    for (y0, y1, hw, _, z0, z1) in ((480, 640, 250, 70, 40, 90), (530, 650, 200, 60, 90, 112), (590, 652, 140, 46, 112, 128)):
        d = _sq(x, y, 560, (y0 + y1) / 2 + 30, hw, (y1 - y0) / 2 + 30)
        z = max(z, z1 + 0.6 - (z1 - z0) * _ss(0.97, 1.06, d) - 30 * max(0.0, d - 1.06))
    return z


def _sb_far_pick(x, y):
    dz = max(abs(_sb_far_z(x + 3, y) - _sb_far_z(x - 3, y)), abs(_sb_far_z(x, y + 3) - _sb_far_z(x, y - 3))) / 6.0
    if dz > 1.8:
        return 2                                                             # the terraces' retaining walls
    return 1 if _wave(x * 1.4 + y * 1.1, 564) > 0.3 else 0


def _sb_bank_z(x, y):
    t = _ss(0, 80, y)
    return 38.4 + 1.2 * t + 1.6 * _wave(x * 1.3, 565) * t          # the camp's trampled ground, about level at 40


def _ridge_tent(g, gdark, gpole, x, y, z, w, d, h, yaw):
    """A ridge tent seen three-quarter: a canvas prism turned `yaw` degrees, so one sloped side and the gable
    end with its dark door flap face the camera; poles stand above both ends of the ridge. Returns the door
    point (for a night light)."""
    kit.gable_roof(g, x, y, z, w, d, h, oh=0.0, yaw=yaw, along_x=False)
    gdark.slab([(x - w * 0.15, z), (x + w * 0.15, z), (x, z + h * 0.62)], y - d / 2 - 0.4, 0.6, rot=(0, 0, yaw), origin=(x, y, 0))
    s, c = math.sin(math.radians(yaw)), math.cos(math.radians(yaw))
    for e in (-1, 1):
        px, py = x - e * d / 2 * s, y + e * d / 2 * c
        gpole.capsule((px, py, z + h - 2), (px, py, z + h + 6), 0.8)
    return (x + d / 2 * s, y - d / 2 * c - 2, z + h * 0.25)


def _black_ship(pt, x, y, z, L, facing=1):
    """(item 55 audit 2, art-9) A black ship drawn up on the shore, as the besiegers' camp grew up among them: a long
    low hull tarred black with a sheer rising to both ends, a vermilion band under the gunwale and a painted eye at
    the bow, its ram low at the bow (`facing` +1 points it right), a stern post curling up and over, the mast lowered
    along the deck with the sail furled on it, and timber shores holding it upright on the sand."""
    gh = pt.g(0x2E2A26, outline=0.5)
    gr = pt.g(0x9A4A34, outline=0.0)
    gw, gwd = pt.g(SB["wood"], outline=0.3), pt.g(SB["wood_dk"], outline=0.3)
    ge, gp = pt.g(SB["bone"], outline=0.0, highlight=False), pt.g(0x1E1A18, outline=0.0, highlight=False)
    gbz, gsl = pt.g(SB["bronze"], outline=0.3), pt.g(SB["canvas"], outline=0.4)
    half, D, B = L / 2, L * 0.13, L * 0.16

    def deck(dx):                               # the gunwale's sheer, rising to both ends
        return z + D + D * 0.5 * min(1.0, abs(dx) / half) ** 3

    n0 = len(gh.bm.verts)
    gh.blob((x, y, z + D * 0.5), (half, B / 2, D * 0.62), p=2.6, cuts=4)
    gh.bm.verts.ensure_lookup_table()
    for v in gh.bm.verts[n0:]:                  # the sheer: the ends lifted, the deck cut along it
        dx = v.co.x - x
        u = min(1.0, abs(dx) / half)
        v.co.z += D * 0.5 * u ** 3
        c = deck(dx)
        if v.co.z > c:
            v.co.z = c - (v.co.z - c) * 0.05
    yf = y - B / 2                              # the side toward the camera
    for k in range(14):                         # the vermilion band under the gunwale
        u0, u1 = -0.82 + 1.64 * k / 14, -0.82 + 1.64 * (k + 1) / 14
        a, b = x + u0 * half, x + u1 * half
        gr.capsule((a, yf + 0.9, deck(a - x) - D * 0.16), (b, yf + 0.9, deck(b - x) - D * 0.16), D * 0.07)
    for k in range(9):                          # the oar ports, a row of dark holes under the band
        ox = x + (-0.6 + 1.2 * k / 8) * half
        gp.blob((ox, yf + 0.4, deck(ox - x) - D * 0.36), (D * 0.05, 0.4, D * 0.035), p=2.0, cuts=1)
    bx = x + facing * half
    # the ram low at the bow, its tip sheathed in bronze, and the bow post rising behind it
    gh.capsule((bx - facing * D * 0.3, y, z + D * 0.28), (bx + facing * D * 0.5, y, z + D * 0.2), D * 0.2, D * 0.13)
    gbz.capsule((bx + facing * D * 0.42, y, z + D * 0.2), (bx + facing * D * 0.75, y, z + D * 0.19), D * 0.13, D * 0.06)
    gh.capsule((bx - facing * D * 0.15, y, deck(half) - D * 0.3), (bx + facing * D * 0.2, y, deck(half) + D * 0.55), D * 0.16, D * 0.09)
    # the eye at the bow
    ex = bx - facing * D * 0.75
    ge.blob((ex, yf + 0.3, deck(half * 0.9) - D * 0.5), (D * 0.2, 0.5, D * 0.12), p=2.0, cuts=2)
    gp.blob((ex + facing * D * 0.04, yf - 0.1, deck(half * 0.9) - D * 0.5), (D * 0.075, 0.5, D * 0.075), p=2.0, cuts=2)
    # the stern post curling up and in over the deck, tapering
    sx = x - facing * half
    cx, cz, r = sx - facing * D * 0.15, deck(half) + D * 0.8, D * 0.75
    prev = (sx + facing * D * 0.2, y, deck(half) - D * 0.1)
    for k in range(1, 9):
        a = math.radians(-95 + k * 29)
        p_ = (cx - facing * math.cos(a) * r * (1.0 - 0.05 * k), y, cz + math.sin(a) * r * (1.0 - 0.06 * k))
        gh.capsule(prev, p_, D * (0.2 - 0.014 * k), D * (0.2 - 0.014 * (k + 1)))
        prev = p_
    # the mast lowered along the deck on its crutch, the sail furled on the yard beside it
    mz = deck(0) + D * 0.12
    gwd.capsule((x - facing * half * 0.55, y + B * 0.1, mz), (x + facing * half * 0.5, y + B * 0.1, mz + D * 0.1), D * 0.07)
    gwd.capsule((x - facing * half * 0.5, y + B * 0.1, deck(half * 0.5) - D * 0.1), (x - facing * half * 0.5, y + B * 0.1, mz + D * 0.05), D * 0.05)
    gsl.blob((x + facing * half * 0.05, y - B * 0.05, mz + D * 0.12), (half * 0.42, D * 0.12, D * 0.1), p=2.2, cuts=2)
    gw.capsule((x - facing * half * 0.45, y - B * 0.05, mz + D * 0.2), (x + facing * half * 0.55, y - B * 0.05, mz + D * 0.22), D * 0.04)
    # the timber shores along the near side, and their pairs showing beyond the hull
    for k, u in enumerate((-0.55, -0.1, 0.35, 0.7)):
        hx = x + u * half
        gwd.capsule((hx, yf - 0.2, z + D * 0.62), (hx + (1 if k % 2 else -1) * D * 0.15, yf - D * 0.7, z - 0.6), D * 0.07, D * 0.06)
        gwd.capsule((hx + D * 0.2, y + B / 2 - 0.2, z + D * 0.66), (hx + D * 0.3, y + B / 2 + D * 0.7, z - 0.6), D * 0.07, D * 0.06)


def _shield_rack(pt, x, y, z, n=4):
    """A wooden rack of round shields (pale hide faces with a small bronze boss) and a few leaning spears."""
    gw, gs, gb = pt.g(SB["wood_dk"], outline=0.4), pt.g(SB["shield"], outline=0.5), pt.g(SB["bronze"], outline=0.2)
    gw.capsule((x - n * 7, y, z + 10), (x + n * 7, y, z + 10), 0.9)
    for sx in (-n * 7, n * 7):
        gw.capsule((x + sx, y, z), (x + sx, y, z + 12), 0.9)
    for k in range(n):
        sx = x - (n - 1) * 7 + k * 14
        gs.lathe([(0.01, 0), (6.2, 0), (6.4, 1.0), (0.01, 1.6)], (sx, y - 1.5, z + 9), (sx, y - 3.1, z + 9), segs=18)
        gb.sphere((sx, y - 3.4, z + 9), 1.2)
    for k in range(3):
        gw.capsule((x + n * 7 + 3 + k * 2.4, y + 2, z), (x + n * 7 + 1 + k * 2.4, y + 2, z + 30), 0.4)


def sb_mid(st, P):
    pt = Parts()
    rnd = random.Random(101)
    # (item 56: a row of cushions) the bank as one ground sheet, dusty grass with trampled earth
    g, g2 = pt.g(SB["plain"], outline=0.0), pt.g(SB["dust"], outline=0.0)
    kit.terrain_split((g, g2), -320, 1520, -10, 220, _sb_bank_z, lambda x, y: 1 if _wave(x * 1.5 + y * 2.0, 566) > 0.2 else 0,
                      step_x=6.0, step_y=5.0, skirt=40.0)
    # the siege camp: ridge tents seen three-quarter in loose rows (canvas, hide), the command pavilion
    gc, gc2, gcd = pt.g(SB["canvas"], outline=0.5), pt.g(SB["canvas_dk"], outline=0.5), pt.g(SB["dark"], outline=0.0, highlight=False)
    gch = pt.g(SB["hide"], outline=0.5)
    lights = []
    # (job 5, T-R3: three builds in clusters with lanes between them, in place of thirteen ridge tents in loose rows: ridge
    # tents of three sizes, round bell tents on a short wall, lean-to shelters on poles)
    gpo_ = pt.g(SB["wood_dk"], outline=0.3)
    for k, (x, y, w, d, h, yaw) in enumerate(((-196, 112, 46, 72, 46, 32), (-110, 128, 30, 48, 28, -28), (476, 118, 40, 64, 40, -30),
                                             (1150, 110, 48, 74, 48, -30), (1262, 124, 32, 50, 30, 28))):
        g = (gc, gc2, gch)[k % 3]
        door = _ridge_tent(g, gcd, gpo_, x, y, 40, w, d, h, yaw)
        if k % 2 == 0:
            lights.append(door)
    # (round 1 #3: the bell tent at x 520 stood in the gate's opening at the left base; it is struck)
    # (item 55 audit 2, art-9: round bell tents on a wall were a steppe yurt camp's, not the besiegers') ridge tents
    # in their places, and the black ships drawn up behind the camp, the hero ship in the lane's middle
    for k, (x, y, w, d, h, yaw) in enumerate(((-30, 112, 40, 60, 40, -30), (1330, 106, 44, 68, 44, 30), (1210, 136, 28, 44, 26, -26))):
        door = _ridge_tent((gc2, gch, gc)[k], gcd, gpo_, x, y, 40, w, d, h, yaw)
        if k == 1:
            lights.append(door)
    for (x, y, L, f) in ((700, 196, 176, -1), (1384, 188, 150, 1)):
        _black_ship(pt, x, y, _sb_bank_z(x, y) - 1.0, L, facing=f)
    for k, (x, y, w) in enumerate(((610, 92, 44),)):          # (job 6: the lean-to at x 40 gave its place to the horse)
        gpo_.capsule((x - w / 2, y - 12, 40), (x - w / 2, y - 12, 66), 1.2)
        gpo_.capsule((x + w / 2, y - 12, 40), (x + w / 2, y - 12, 66), 1.2)
        gch.slab([(x - w / 2 - 2, 68), (x + w / 2 + 2, 68), (x + w / 2 + 2, 40), (x - w / 2 - 2, 40)], y + 2, 1.0, rot=(-38, 0, 0), origin=(x, y, 54))
    # the command pavilion (x 990): canvas walls under a big gable, a striped valance, its standard on a tall pole
    tx, ty = 990.0, 110.0
    box(gc2, (tx, ty, 40 + 20), (52, 34, 20), p=8, cuts=2)
    kit.gable_roof(gc, tx, ty, 80, 112, 76, 40, oh=3.0, along_x=False)
    gst = pt.g(SB["red"], outline=0.3)
    for k in range(11):
        gst.slab([(tx - 54 + k * 10, 80), (tx - 49 + k * 10, 80), (tx - 49 + k * 10, 73), (tx - 54 + k * 10, 73)], ty - 41.4, 0.6)
    gcd.slab([(tx - 11, 40), (tx + 11, 40), (tx + 8, 70), (tx - 8, 70)], ty - 34.8, 0.8)
    lights.append((tx, ty - 38, 56))
    pt.g(SB["wood_dk"], outline=0.3).capsule((tx + 64, ty - 14, 40), (tx + 64, ty - 14, 150), 1.4)
    # (job 6) the standard on it: a bronze disc with ox horns over a red cloth on a crossbar
    gsd = pt.g(SB["bronze"], finish="bronze", outline=0.4)
    gsd.lathe([(0.01, -1.2), (9.0, -1.2), (9.0, 1.2), (0.01, 1.2)], (tx + 64, ty - 16, 156), (tx + 64, ty - 18, 156), segs=20)
    for sx in (-1, 1):
        gsd.capsule((tx + 64 + sx * 4, ty - 16, 164), (tx + 64 + sx * 11, ty - 16, 172), 1.4, 0.8)
    pt.g(SB["wood_dk"], outline=0.3).capsule((tx + 52, ty - 15, 142), (tx + 76, ty - 15, 142), 0.9)
    pt.g(SB["red"], outline=0.3).slab([(tx + 54, 142), (tx + 74, 142), (tx + 72, 116), (tx + 64, 121), (tx + 56, 116)], ty - 15.4, 0.8)
    # (item 56, the audit: a hide gable on a table of four posts, turned so the roof read twisted) the ram's "tortoise" in
    # profile: a long low A-frame on six solid wheels, its hide roof reaching nearly to the ground on both sides, the ram
    # log slung from the ridge on ropes with its bronze head out of the front (toward the city, on the right)
    def _ram(tp):
        # (round 1 #1: it read as a covered wagon) the tortoise as a steep A-frame turned so its front gable faces the
        # gate and the camera sees it with the long slope and the ridge line; the hide roof comes down nearly to the
        # ground, so the wheels barely show under the eaves; the ram's bronze head sticks out of the front
        # (round 2 #1: turned to -50 it pointed its head into the tent beside it) aimed up the plain at the gate: we see
        # its rear gable and its near long side in three-quarter view, the ridge running away toward the city
        rx_, ry_, yaw = 356.0, 72.0, 62.0
        c, s_ = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))

        def P(lx, ly, z):
            return (rx_ + lx * c - ly * s_, ry_ + lx * s_ + ly * c, z)
        L, Wd, H, z0 = 42.0, 22.0, 40.0, 50.0
        gdk, gwh = tp.g(SB["dark"], outline=0.4), tp.g(SB["wood"], outline=0.4)
        gwl = tp.g(SB_WOOD_LT, outline=0.5)
        for lx in (-30, -2, 26):                                              # three solid wheels showing under the near eave
            a_, b_ = P(lx, -Wd + 0.5, 47.0), P(lx, -Wd + 4.0, 47.0)
            cyl(gwl, a_, b_, 7.0, bevel=0.6, segs=16)
            gdk.sphere(P(lx, -Wd + 0.1, 47.0), 1.6)
        verts = [P(-L, -Wd, z0), P(L, -Wd, z0), P(L + 2, 0, z0 + H), P(-L - 2, 0, z0 + H), P(-L, Wd, z0), P(L, Wd, z0)]
        kit.faceted(tp, SB["hide"], verts, [[0, 1, 2, 3], [5, 4, 3, 2], [1, 5, 2], [4, 0, 3]], outline=0.5, k=(1.1, 1.0, 0.72))
        gfr = tp.g(SB_WOOD_LT, outline=0.4)
        for (p0, p1) in ((P(L, -Wd, z0), P(L + 2, 0, z0 + H)), (P(L, Wd, z0), P(L + 2, 0, z0 + H)), (P(L, -Wd, z0 + 1), P(L, Wd, z0 + 1))):
            gfr.capsule(p0, p1, 1.4, 1.2)                                     # the front gable's A-frame
        tp.g(SB["wood_dk"], outline=0.5).capsule(P(-L - 5, 0, z0 + H + 0.6), P(L + 5, 0, z0 + H + 0.6), 1.8)   # the ridge beam
        ghs = tp.g(mixc(SB["hide"], SB["wood_dk"], 0.35), outline=0.0, highlight=False)
        for k in range(5):                                                    # the hides' seams down the near slope
            lx = -L + 11 + k * 17 + (k % 2) * 3
            ghs.capsule(P(lx, -Wd + 0.4, z0 + 0.6), P(lx + 1.0, -0.8, z0 + H - 0.8), 0.55)
        # the rear gable toward us: hide over its A-frame timbers, the ram log's butt out of it (a dark opening read as a
        # tent's door)
        gwh.capsule(P(-L - 9, 0, 59), P(-L + 6, 0, 59), 3.6, 3.8)
        for (p0, p1) in ((P(-L, -Wd, z0), P(-L - 2, 0, z0 + H)), (P(-L, Wd, z0), P(-L - 2, 0, z0 + H))):
            gfr_r = tp.g(SB_WOOD_LT, outline=0.4)
            gfr_r.capsule(p0, p1, 1.4, 1.2)
        gwh.capsule(P(L - 6, 0, 58), P(L + 26, 0, 57), 3.8, 3.6)              # the ram log, out of the front
        gbr = tp.g(SB["bronze"], finish="bronze", outline=0.4)
        gbr.lathe([(0.01, 0), (5.0, 0), (5.2, 3), (4.0, 7), (0.01, 10)], P(L + 26, 0, 57), P(L + 36, 0, 56.6), segs=14)   # the bronze head
        for sd in (-1, 1):                                                    # its curled horns
            gbr.capsule(P(L + 31, sd * 4.2, 59), P(L + 28, sd * 6.4, 55.5), 1.4, 1.0)
            gbr.capsule(P(L + 28, sd * 6.4, 55.5), P(L + 31.5, sd * 5.6, 53), 1.0, 0.8)

    kit.scaled(pt, 1.32, (356.0, 72.0, 40.0), _ram)
    # the wooden horse (the signature) on its wheeled platform in the camp, beside the ram's shed: on the mid strip with
    # the shed, so the HUD fit (which scales the far strip on a phone) never slides one behind the other
    hx, hy = SB_HORSE
    _wooden_horse(pt, hx, hy, 40.0, s=1.3)
    # (job 6) the HUD fit guard: the signature is the landmark, on the nearest scenic strip, so no nearer piece can
    # cover it (the city behind is the scene's backdrop: the camp stands in front of it, as a nearer thing does)
    st.mark("wooden horse", "landmark", (hx - 54, hy - 22, 40), (hx + 80, hy + 22, 196))
    # shield racks, spear stacks, amphorae, a parked chariot
    for (x, y) in ((-20, 70), (616, 74), (700, 72), (1380, 70)):
        _shield_rack(pt, x, y, 40)
    gw = pt.g(SB["wood"], outline=0.3)
    for (x, y) in ((236, 64), (560, 62), (1060, 64)):
        for k in range(6):
            a = 2 * math.pi * k / 6
            gw.capsule((x + math.cos(a) * 6, y + math.sin(a) * 3, 40), (x, y, 78), 0.45)
    gam = pt.g(SB["brick_lt"], outline=0.4)
    for (x, y) in ((300, 60), (312, 64), (306, 52), (896, 58), (908, 62)):
        gam.lathe([(0.01, 0), (2.6, 0.6), (4.6, 5), (4.0, 11), (1.6, 14), (1.8, 17), (0.01, 17.4)], (x, y, 40), (x, y, 57.4), segs=12)
    fauna.chariot(size=1.6)(kit.StaticRig(pt, (824, 70, 38), flip=True))          # (round 1 #1) clear of the ram, so nothing reads as harnessed
    # camp fires in stone rings (lit at night), their smoke
    gst2, gem = pt.g(SB["stone_dk"], outline=0.4), pt.g(SB["ember"], outline=0.3)
    for (x, y) in ((-4, 62), (760, 60), (1180, 56)):
        for k in range(8):
            a = 2 * math.pi * k / 8
            rock(gst2, (x + math.cos(a) * 9, y + math.sin(a) * 4, 41), (3.2, 2.6, 2.4), seed=int(x) + k, jag=0.15)
        gem.capsule((x - 6, y, 42), (x + 6, y + 1, 43), 1.5)
        st.light((x, y, 48), 8)
        st.amb("emit", "bd.puff", (x, y, 62), rate=0.5, speed=8, scale=0.9, tint=0xE6DED0, alpha=0.32, life=2800, drift=5)
    for l in lights[:3]:
        st.light(l, 4)
    # scrub and stones
    gsc = pt.g(SB["scrub_dk"], outline=0.5)
    for i in range(14):
        kit.round_bush(gsc, rnd.uniform(-240, 1440), rnd.uniform(40, 70), rnd.uniform(6, 10), seed=1300 + i, z=40, flat=0.6)
    pt.flush(st)


def sb_props():
    gate = SB_GATE
    tops = [(gate - 30, SB_WALL[2] - 4, SB_GROUND + SB_WALL[3] + 36), (gate + 30, SB_WALL[2] - 4, SB_GROUND + SB_WALL[3] + 36)]
    fa = _scr(tops[0], SB_FAR_E)
    fb = _scr(tops[1], SB_FAR_E)
    crow = fauna.bird_v(body="#3E3834", wing="#2E2A28", tip="#242120", span=26, size=0.9)   # world wave A part 2
    ring = [[i * 2, round(560 + 110 * math.cos(math.pi * i / 3)), round(-232 + 14 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("ban", "far", fauna.flag_frames(colour="#8A5048", stripe="#D8CCB2", length=16, width=10, pole=22, tail=True),
             [{f"f{f}": {"show": True}} for f in range(4)], (24, 36, 2), fa[1]),
        Prop("char", "mid", fauna.chariot(size=1.5), [dict(fauna.walk4_pose(f, swing=30, bob=1.2, head=3.0), wh={"r": -30 * f}) for f in range(4)],
             (80, 60, 3), SB_CHARIOT_Y),
        Prop("crow", "far", crow, [fauna.bird_v_pose(f) for f in range(5)], (36, 20, 20), ring[0][2]),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"ban_{i}" for i in range(4)], "fps": 5, "at": fa},
        {"kind": "loop", "layer": "far", "frames": [f"ban_{i}" for i in (2, 3, 0, 1)], "fps": 5, "at": fb},
        # the signature: a chariot races along the bank every 45 s
        {"kind": "path", "layer": "mid", "fps": 10, "periodS": 45,
         "keys": [[0, -360, SB_CHARIOT_Y, 0], [1, -320, SB_CHARIOT_Y, 1], [13, 1500, SB_CHARIOT_Y, 1], [14, 1560, SB_CHARIOT_Y, 0], [45, 1560, SB_CHARIOT_Y, 0]],
         "group": [{"frames": [f"char_{i}" for i in range(4)]}]},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 14, "keys": ring,
         "group": [{"frames": ["crow_4", "crow_4", "crow_0", "crow_1", "crow_2", "crow_3"]}, {"frames": ["crow_4", "crow_0", "crow_1", "crow_2"], "dx": -24, "dy": 8, "phase": 2}]},
    ]
    return plist, sprites


SCENES = {
    "classic": Scene("bronze", "classic", PAL, far, mid, back=back, sky=SKY, props=props,
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                     # (item 56) the value ladder: the island pale in the sea haze, the far strip lighter toward its
                     # horizon and clear at the acropolis, the near strip at full value; the sky, the plume and the light
                     # on the land painted
                     look={"back": (0.14, 0.06, 0.12), "far": (0.1, 0.2, 0.04), "mid": (0.02, 0.0, 0.0)},
                     paint={"back": back_paint, "far": far_paint, "mid": mid_paint}, quality={"far": 86, "mid": 84}),
    "aegean_harbour": Scene("bronze", "aegean_harbour", AH_PAL, ah_far, ah_mid, back=ah_back, sky=AH_SKY, props=ah_props,
                            hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                            look={"back": (0.22, 0.26, 0.34), "far": (0.06, 0.16, 0.04)},
                            paint={"back": ah_back_paint, "far": ah_far_paint}),
    "bronze_city_siege": Scene("bronze", "bronze_city_siege", SB_PAL, sb_far, sb_mid, back=sb_back, sky=SB_SKY, props=sb_props,
                               hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                               look={"back": (0.2, 0.26, 0.3), "far": (0.1, 0.1, 0.1)},
                               paint={"back": sb_back_paint, "far": sb_far_paint}),
}
