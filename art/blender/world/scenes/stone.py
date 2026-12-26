"""Stone Age scenes.

Classic "Smoke Mountain" (format 2, round 3; the free default every new player sees in the first battles):
an alpine valley in high summer under a smoking stratovolcano, pale blue sky with cumulus. Back: a far
range of snow peaks (low in the middle, where the volcano and the sky themes' moons stand). Far: the
volcano, rock below and ash grey above, dark lava ribs down its face from a jagged crater whose broken
near rim shows the glow of the lava lake, snow in its high gullies and a forest belt round its foot;
snowy alpine peaks on both sides, forested foothills and a meadow shelf where a herd of aurochs grazes
its way along, a small hunters' camp on a far knoll. Mid: a flowered meadow bank with mixed pines and
birches, the hide-tent camp (three tents, a drying rack, the fire in its ring of stones, firewood, a post
crowned with antlers), a cliff with a waterfall into a pool and its stream, and a row of standing stones
with a dolmen. Ambient: the volcano's plume, camp smoke, the fire, the waterfall's shimmer, crows round
the cliff, the aurochs; the fire, the tents, the far camp and the crater glow under night skies.

Palette (PLAN 2b): stone brown #8C7B68, moss greens kept muted (A11), bone #EDE3C8, ochre #C98A3D as a
small accent; water is a pale grey-teal (its hue is in the team-blue band, so its saturation stays low),
and the crater glow is a small accent.

"Glacier Valley" (format 2, round 2, glacier reworked in round 3; Rare, Time Capsule): a glacier between
twin peaks in deep winter, under a cold pale sky with thin cirrus. Back: a far range of hazy snow peaks.
Far: the twin peaks with the snow col between them, and the glacier born there: a white basin with a
rock island, a crevassed icefall, then the blue-grey tongue with crevasse arcs bowing downstream, the
medial moraine trailing from the rock island, lateral moraines, rock walls either side, and a broken
serac snout with a meltwater cave; a frozen waterfall on a cliff, snowy spruce slopes, a terminal
moraine; a mammoth herd walks the valley floor. Mid: a snow bank with snow-laden spruces, ice boulders,
a bone-and-hide hunters' camp (tents, a drying rack, a mammoth-tusk arch, a fire) and an ice cave in
a rock crag. Ambient: 3 mammoths walking (`path`, 90 s), an eagle circling, ice glints, camp smoke and the
fire; the camp's fire and tents glow under night skies.

Palette (PLAN 2b): ice #BCD3DC (desaturated), snow #EEF1F1, cold rock #8A8C96, hide #A88A6A. Ice blues
sit in the team-blue band (182-254 degrees), so they stay under 40% saturation (A11 colour rule); the
fire is a small accent.

"Sabre Savanna" (format 2, round 3; Epic, Wardrobe Crate): golden grassland under a warm haze. Back: a
long table plateau with a broken escarpment. Far: a sandstone mesa with a natural arch (a tube swept
along the arc, strata across it) and a sandstone fin beside it, granite kopjes, a baobab, termite
mounds, flat-topped acacias in twos and threes, a herd of giant deer far off, a hunters' camp at the
arch's foot. Mid: a golden grass bank with grass tussocks, the watering hole with reeds, a dead tree and
bones, big flat-topped acacias, a termite mound, the sabre-tooth's kopje, a hunters' rest (a lean-to, a
drying rack, an ember pit), giant deer grazing. Ambient: the sabre-tooth's tail flicks on its rock, a
grass tussock sways, a giant deer walks the bank, vultures circle, a dust devil crosses the plain every 40
s (the signature), the water shimmers; the camps' fires glow under night skies.

Palette (PLAN 2b): dry grass #C9B37A, sandstone #A8826A (the PLAN's #B07A5A desaturated under 40% for
the colour rule), acacia green #6E8A44.
"""
import math
import random

from ageborn_art.geometry import Geo

from world.scenes import fauna, kit
from world.scenes.common import PaintedProp, Prop, Scene, box, cyl, mixc, rgb01, rock
from world.scenes.kit import Parts

# -- Smoke Mountain (the classic; item 56) -------------------------------------------------------------------------
SM_PAL = dict(skyTop=0x86AACC, skyBottom=0xEAE8DE, light=0xFFF4DE, far=0x9A9C92, mid=0x7E8A62, near=0x5E7048)
SM = dict(
    rock=0x7A6C5E, rock_dk=0x5E544A, rib=0x4E4640, ash=0x8A827A, snow=0xEEF0EE, glow=0xF0A060, glow_hi=0xFFD8A0,
    peak=0x8E8E98, peak_far=0x9A9CA8, forest=0x4C6447, forest_dk=0x405640, forest_far=0x5E7258, trunk=0x5A4A3E,
    meadow=0x8E9A68, meadow_dk=0x76875A, meadow_lt=0xA2AC7C, bank=0x7E8C5A, bank_dk=0x6E7C4E, grass=0x6E7E4C, grass_dk=0x5E6E42,
    pine=0x4A6446, pine_dk=0x3E5640, birch=0x98A466, birch_dk=0x7E8C54, bark=0xE6E0D2, bark_mark=0x4E4842,
    stone=0x9C968A, stone_dk=0x7E786E, lichen=0xAAAC8C, cliff=0x8A8074, cliff_dk=0x6C655C, cliff_lt=0x9C9284, moss=0x6E7E50,
    hide=0xA88A6A, hide_dk=0x8E7058, hide_lt=0xBCA284, wood=0x6E5A48, bone=0xE6DCC6, ember=0x5A4038,
    water=0xBCCED2, water_hi=0xDCE8EA, foam=0xEEF2F2, pool=0x9AB2B8, ochre=0xC98A3D, flower=0xEDE3C8,
    smoke=0xD6D0C8, smoke_dk=0xB0A8A0, range=0x6C7280, range_dk=0x5A6070, range_far=0x7E8696,
)
# (item 56) the sky is painted (sm_sky): no runtime sun disc, no runtime clouds
SM_SKY = {"top": "#86AACC", "bottom": "#EAE8DE", "horizon": "#F2EEE2", "cloudTint": "#F8F5EE", "celestial": "none",
          "sunAt": [150, -540, 44], "clouds": 0.0}
SM_FAR_E = math.radians(8.0)
SM_MID_E = math.radians(12.0)
# the volcano (far): x, depth, base z, base radius, height. (item 56) a little taller and with a smaller crater, so its top
# is a broken rim, not a table; an older eroded summit stands on its left shoulder (SM_OLD) with a saddle between
SM_VOLCANO = (470.0, 400.0, -20.0, 330.0, 286.0)
SM_OLD = (340.0, 430.0, 210.0, 172.0)                # the old summit: x, depth, base radius, height (round 1: clear of the cone)
SM_SHELF_Z = 60.0                                    # the far meadow shelf where the herd grazes
SM_FIRE_XY = (318.0, 64.0)                           # the camp fire (mid)
SM_FALLS = (972.0, 112.0, 108.0, 28.0)               # the fall (mid): x, depth (its face), lip z, width
SM_HERD_Y = -104.0                                   # the aurochs' shelf (far, screen lu)
SM_CROWS = (1000.0, -250.0)                          # the crows' ring (mid, screen lu): over the spur's pines
SM_WALK_Y = -50.0                                    # the hunters' path along the bank (mid, screen lu)


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def _wave(x, seed, freqs=((0.011, 1.0), (0.027, 0.5), (0.063, 0.22))):
    """Deterministic smooth noise along x (-1..1 roughly): a few sines of their own phases."""
    r = random.Random(seed)
    s = sum(a * math.sin(x * fr + r.uniform(0, 6.283)) for fr, a in freqs)
    return s / sum(a for _, a in freqs)


def _ridge(x, peaks, base, seed, rough=0.06):
    """A mountain range's crest height at x: the highest of a few asymmetric peaks (cx, h, w_left, w_right), each falling
    off in a concave curve, over a low `base`; a little noise breaks the slopes into shoulders and notches."""
    z = base
    for (cx, h, wl, wr) in peaks:
        w = wl if x < cx else wr
        t = min(1.0, abs(x - cx) / w)
        prof = 1.0 - t ** 1.25 * (1.6 - 0.6 * t)                # rounded near the summit, concave on the flanks
        z = max(z, base + (h - base) * max(0.0, prof))
    return z * (1.0 + rough * _wave(x, seed, ((0.045, 1.0), (0.11, 0.5), (0.23, 0.25))))


def _range(pt, g_rock, g_snow, x0, x1, yc, dy, z0, crest, snowline, seed, step=5.0):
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

    kit.terrain_split((g_rock, g_snow), x0, x1, yc - dy, yc + dy * 0.6, fz, pick, step_x=step, step_y=dy / 36.0, skirt=40.0)


def sm_back(st, P):
    """A far range of snow peaks, high at both ends and low in the middle (behind the volcano and under the place where
    the sky themes hang their moons, x 820-980), hazed into the sky: one ridged range with saddles, not a row of cones."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    gr, gs = pt.g(hz(SM["range_far"], 0.3), outline=0.0), pt.g(hz(SM["snow"], 0.14), outline=0.0)
    peaks = ((-230, 196, 170, 190), (30, 170, 150, 130), (210, 132, 120, 170), (560, 96, 160, 200), (1010, 112, 170, 140),
             (1200, 180, 180, 120), (1350, 214, 130, 150), (1500, 186, 120, 120))
    crest = lambda x: _ridge(x, peaks, 70.0, 31)  # noqa: E731
    _range(pt, gr, gs, -320, 1520, 1500, 90, -60, crest, lambda x: crest(x) * 0.8 + 8 * _wave(x, 33), seed=30, step=3.0)
    pt.flush(st)


def sm_back_paint(arr, f, normals):
    """The back range lit from the sun on the left (its couloirs in shade), then the painted sky under it."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.1, ks=0.2)
    return sm_sky(arr, f)


sm_back_paint.wants_normals = True


def sm_sky(arr, f):
    """Smoke Mountain: a high-summer sky lit from the upper left (the sun off the frame). Fair-weather cumulus with flat
    bases stepping down to the range's horizon, smaller and paler as they go; one big tower high on the left (the
    desktop's), a lit heap low behind the volcano's left flank so its dark cone stands against the brightest cloud, the
    sky over its crater kept open for the plume. Frayed streaks along the snow peaks."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    skies.streaks(sky, -262, ((-160, 230, 9, 1), (330, 170, 7, 2), (760, 260, 10, 4), (1100, 150, 7, 5), (1420, 200, 8, 6)))
    for (x, base, w, h, seed, peaks) in ((-60, -300, 150, 36, 41, [(-0.2, 1.0, 0.4), (0.4, 0.66, 0.3)]),
                                         (880, -292, 120, 28, 42, [(0.1, 1.0, 0.45)]),
                                         (1270, -306, 170, 40, 43, [(-0.15, 1.0, 0.4), (0.35, 0.7, 0.3)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    # the lit heap behind the volcano's left flank (the brightest flank in the frame)
    skies.cu(sky, 250, -318, 300, 96, [(-0.3, 1.0, 0.3), (0.25, 0.7, 0.26), (0.62, 0.42, 0.18)], 44,
             (0xFFFFFA, 0xF1F2F0, 0xD6DDE3, 0xC8D0D8), lean=0.05, r_top=0.15, r_bot=0.26)
    # (round 1 nit: the desktop's tower touched the frame's edge) a smaller heap high on the left, clear of the edge
    skies.cu(sky, 30, -404, 170, 64, [(-0.2, 1.0, 0.34), (0.32, 0.62, 0.26)], 45, skies.TONES_NEAR, lean=0.06, r_top=0.12, r_bot=0.21)
    # a high wisp torn by the wind over the right half (it blows the plume the same way)
    sky.wisp(1060, -470, 420, 22, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=47, n=5, torn=0.4)
    return sp.over_under(arr, sky.buf)


def _knoll_camp(pt, st, x, y, z):
    """A tiny far camp on a knoll: three tents and a fire light."""
    for k, (dx, r, h, c) in enumerate(((-10, 6.0, 15.0, SM["hide"]), (6, 5.0, 12.0, SM["hide_dk"]), (18, 4.2, 10.0, SM["hide_lt"]))):
        kit.hide_tent(pt, x + dx, y + k * 2, z, r, h, hide=c, seed=40 + k)
    st.light((x + 2, y - 6, z + 3), 6)


def _birch(gt, gm, gl, gl2, x, y, z, h, seed=0, lean=0.0):
    """(item 56, the audit's nit: kit.birch is a lollipop) a birch: a slender white trunk with a slight bend and dark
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
    kit.note_base("tree:birch", x, y, z, h)


def _tussocks(g, g2, ground, x0, x1, y0, y1, n, seed, h=(5.0, 9.0)):
    """Grass tussocks of their own sizes in loose drifts (never a row of balls): each a fan of a few blades."""
    rnd = random.Random(seed)
    for (x, y) in kit.scatter(x0, x1, y0, y1, n, seed=seed, clusters=max(2, n // 9), gap=5.0):
        z = ground(x, y)
        if z is None:
            continue
        hh = rnd.uniform(*h)
        gg = g if rnd.random() < 0.6 else g2
        for k in range(rnd.randint(3, 5)):
            a = math.radians(rnd.uniform(-34, 34))
            gg.capsule((x + rnd.uniform(-1, 1), y, z - 0.5), (x + math.sin(a) * hh * 0.6, y + rnd.uniform(-1, 1), z + math.cos(a) * hh), 0.7, 0.2)


def sm_far(st, P):
    pt = Parts()
    rnd = random.Random(17)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    vx, vy, vz, R, H = SM_VOLCANO
    # 1. (item 56: the faceted snow cones) the alpine ranges on both sides of the volcano: one ridged sheet, high at the
    # ends, sinking behind the volcano (its cone stands clear against the sky)
    gp, gs = pt.g(hz(SM["range"], 0.12), outline=0.0), pt.g(SM["snow"], outline=0.0)
    peaks = ((-200, 246, 190, 150), (-10, 196, 130, 170), (1080, 206, 170, 130), (1250, 236, 170, 160), (1450, 220, 130, 160))
    crest = lambda x: _ridge(x, peaks, 60.0, 51, rough=0.08)  # noqa: E731
    _range(pt, gp, gs, -320, 1520, 640, 110, -20, crest, lambda x: max(150.0, crest(x) * 0.8 + 10 * _wave(x, 53)), seed=50, step=3.0)
    # 2. the volcano (the hero): a stratovolcano with an old eroded summit on its left shoulder (a saddle between) and a
    # broken crater rim, so its outline is not a cone's two straight lines
    top = kit.volcano(pt, vx, vy, vz, R, H, seed=5, crater=0.085, body=SM["rock"], ash=SM["ash"], rib=SM["rib"], snow=SM["snow"],
                      foot=SM["meadow_dk"], forest=(SM["forest"], SM["forest_dk"], SM["trunk"]), glow=SM["glow"], glow_hi=SM["glow_hi"], trees=0,
                      streaks=0, ribs=2)
    Gv = kit.Ground(pt.g(SM["rock"], outline=0.0), pt.g(SM["meadow_dk"], outline=0.0, highlight=False))   # the cone (its trees stand on it)
    # (the kit's treeline trees stand off the ridged cone) the forest on the volcano's foot, placed on its real surface,
    # in stands that climb the gullies
    # (round 1 nit) in stands with clearings between, the trees small inside a stand and larger along its edge
    gvf, gvf2, gvt = pt.g(SM["forest"], outline=0.0), pt.g(SM["forest_dk"], outline=0.0), pt.g(SM["trunk"], outline=0.0)
    frn = random.Random(91)
    k = 0
    for (sx, sy, srx, sry, n) in ((vx - 176, vy - 84, 46, 16, 16), (vx - 70, vy - 106, 30, 10, 9), (vx + 70, vy - 104, 38, 12, 12),
                                  (vx + 178, vy - 80, 52, 18, 18)):
        for _ in range(n):
            a, rr = frn.uniform(0, 6.283), frn.uniform(0, 1) ** 0.6
            x, y = sx + math.cos(a) * srx * rr, sy + math.sin(a) * sry * rr
            z = Gv.z(x, y)
            k += 1
            if z is None or z > vz + H * 0.46 or z < 70:
                continue
            h = frn.uniform(9, 12) + 9 * rr ** 2 + frn.uniform(-1, 2)
            kit.spruce(gvf if k % 3 else gvf2, None, gvt, x, y, h, h * 0.3, seed=900 + k, z=z - 1.0, tiers=3, snow=False)
    ox, oy, orx, oh = SM_OLD
    g_old, _ = kit.green_mountain(pt, SM["meadow_dk"], SM["forest_dk"], SM["rock_dk"], ox, oy, vz, orx, oh, seed=7, squash=0.6, ravines=2, outcrops=0,
                       canopy=pt.g(SM["forest"], outline=0.0), canopy2=pt.g(SM["forest_dk"], outline=0.0), trees=50, bare=0.0,
                       bare_color=SM["rock_dk"], lava_color=SM["rib"])
    # the crater's rim is broken: its far left lip stands higher, in crags (the cone's top is not a level table)
    grim = pt.g(SM["rock_dk"], outline=0.0)
    for k, (dx, dy, dz, rx_, rz_) in enumerate(((-22, 14, 0, 11, 9), (-10, 18, 3, 8, 8), (14, 20, -2, 8, 5))):
        rock(grim, (top[0] + dx, top[1] + dy, top[2] + dz), (rx_, 8, rz_), seed=550 + k, jag=0.22, p=2.4)
    st.light((top[0], top[1] - 20, top[2] - 4), 12)
    # (round 1 nit: a symmetric cone) the right rim is breached: a dark lava channel runs from the breach down the right
    # flank, widening, with a lit edge on its left (the sun's side)
    glv, gle = pt.g(SM["rib"], outline=0.0, highlight=False), pt.g(SM["ash"], outline=0.0, highlight=False)
    prev = None
    for i in range(11):
        t = i / 10.0
        r = R * (0.1 + 0.36 * t)
        a = math.radians(30 + 10 * t)
        x, y = vx + math.sin(a) * r, vy - math.cos(a) * r
        z = Gv.z(x, y)
        if z is None:
            continue
        if prev is not None:
            w = 4.0 + 6.0 * t
            glv.capsule((prev[0], prev[1] - 2, prev[2] + 0.6), (x, y - 2, z + 0.6), w, w)
            gle.capsule((prev[0] - w * 0.8, prev[1] - 3, prev[2] + 0.9), (x - w * 0.8, y - 3, z + 0.9), 0.9, 0.9)
        prev = (x, y, z)
    st.mark("volcano", "landmark", (vx - 180, vy - 60, 100), (vx + 180, vy + 20, vz + H))      # (item 56: the HUD fit guard)
    SM_CRATER[:] = _scr(top, SM_FAR_E)
    # the plume's motion over the painted column (sm_far_paint): one slow heavy puff train blown downwind, low (round 1 #3)
    st.amb("emit", "bd.puff", (top[0], top[1], top[2] + 6), rate=1.0, speed=2.5, scale=3.0, tint=0xD6D0C8, alpha=0.32, life=9000, drift=14)
    # 3. (item 56: a row of hill cushions and a row of rock pillows) the foothills and the meadow shelf as one ground
    # sheet: the shelf level where the herd grazes, the hills rising behind it, low in front of the volcano so its forested
    # foot shows, higher and wooded at the sides
    def fz(x, y):
        side = min(1.0, max(0.0, (abs(x - 480) - 300) / 170))
        side = side * side * (3 - 2 * side)
        hill = 14 + 8 * _wave(x, 61) + side * (70 + 26 * _wave(x * 1.4, 65))
        t = min(1.0, max(0.0, (y - 296) / 90))
        return SM_SHELF_Z + 1.5 * _wave(x, 62) + (hill + 8 * _wave(x * 1.7 + y, 63)) * (t * t * (3 - 2 * t))
    gh, gh2 = pt.g(SM["meadow"], outline=0.0), pt.g(SM["meadow_dk"], outline=0.0)
    kit.terrain_split((gh, gh2), -320, 1520, 140, 400, fz, lambda x, y: 1 if y > 312 else 0, step_x=8.0, step_y=8.0, skirt=140.0)
    G = kit.Ground(gh, gh2, g_old, pt.g(SM["rock"], outline=0.0))
    # an alpine lake at the volcano's left foot (grey-teal, low saturation), on the shelf
    pt.g(SM["pool"], finish="gloss", outline=0.0).blob((214, 292, SM_SHELF_Z + 0.5), (110, 20, 1.2), p=2.6, cuts=3)
    pt.g(SM["water_hi"], outline=0.0, highlight=False).blob((190, 280, SM_SHELF_Z + 1.4), (54, 3, 0.4), p=2.6, cuts=2)
    # forest on the foothills: stands of their own sizes with clearings (none on the shelf, none hiding the volcano's foot)
    gf, gf2, gt = pt.g(SM["forest"], outline=0.3), pt.g(SM["forest_dk"], outline=0.3), pt.g(SM["trunk"], outline=0.0)
    for k, (x, y) in enumerate(kit.scatter(-300, 1500, 318, 392, 150, seed=73, clusters=14, gap=6.0, spread=26)):
        if 180 < x < 780 and y < 360:
            continue
        z = G.z(x, y)
        if z is None or z > fz(x, y) + 12:              # (not up the volcano's cone: its own stands are placed above)
            continue
        h = rnd.uniform(15, 27)
        kit.spruce(gf if k % 3 else gf2, None, gt, x, y, h, h * 0.3, seed=300 + k, z=z - 1.5, tiers=3, snow=False)
    # grey crags breaking out of the hills, half buried
    gcr, gcr2 = pt.g(SM["stone"], outline=0.3), pt.g(SM["stone_dk"], outline=0.3)
    for k, (x, y, rx, rz) in enumerate(((-120, 360, 16, 9), (1180, 372, 18, 10), (1236, 360, 10, 6))):
        z = G.z(x, y)
        if z is not None:
            rock(gcr if k % 2 else gcr2, (x, y, z - rz * 0.55), (rx, 10, rz), seed=1500 + k, jag=0.18, p=2.6)
    # boulders on the shelf, sunk into the turf; birches in two small groups
    gb = pt.g(SM["stone"], outline=0.3)
    for k, (x, y) in enumerate(kit.scatter(-240, 1440, 262, 292, 8, seed=72, clusters=4, gap=30)):
        r_ = rnd.uniform(3.5, 6.5)
        rock(gb, (x, y, SM_SHELF_Z - r_ * 0.3), (r_, 3.6, r_ * 0.7), seed=500 + k, jag=0.2)
    gbt, gbm = pt.g(SM["bark"], outline=0.0), pt.g(SM["bark_mark"], outline=0.0, highlight=False)
    gbl, gbl2 = pt.g(SM["birch"], outline=0.25), pt.g(SM["birch_dk"], outline=0.25)
    for k, (x, y) in enumerate(((862, 300), (874, 306), (890, 298), (1352, 302), (1368, 296))):
        _birch(gbt, gbm, gbl, gbl2, x, y, SM_SHELF_Z - 0.5, rnd.uniform(24, 34), seed=600 + k, lean=rnd.uniform(-0.05, 0.05))
    # 4. a small hunters' camp on a knoll (far), lit at night
    _knoll_camp(pt, st, 690, 300, SM_SHELF_Z + 0.2)
    pt.flush(st)


SM_CRATER = [0.0, 0.0]          # the crater's screen point (far strip lu), set by sm_far, read by sm_far_paint


def _bent_plume(arr, f, x, y, run, rise, bend, w0, w1, tones, amax=0.5, seed=0, n=36, sun=(-0.7, -0.6)):
    """(round 1 #3: the plume rose straight into the phone's top HUD bar) skypaint.plume's puffs laid along a path that
    climbs `bend` lu out of the crater, bends over and streams away downwind to the right at a low angle (`run` lu
    across, `rise` lu more up), widening from `w0` to `w1` and thinning as it goes. Alpha stays at or under 0.5."""
    import numpy as np
    from world.scenes.skypaint import _smooth, rgb
    rnd = random.Random(seed)
    lit, body, shade = (rgb(c) for c in tones)
    ppl = f["ppl"]
    h_, w_ = arr.shape[:2]
    out = arr.copy()
    L = np.array(sun, np.float32)
    L /= np.linalg.norm(L)
    for i in range(n):
        t = (i + rnd.uniform(0.0, 0.6)) / n
        w = w0 + (w1 - w0) * t ** 0.8
        cx = x + run * t ** 1.25 + rnd.uniform(-0.1, 0.1) * w
        cy = y - bend * (1.0 - math.exp(-t * 11.0)) - rise * t + rnd.uniform(-0.12, 0.12) * w
        r = w * rnd.uniform(0.75, 1.15) / 2
        a0 = amax * (1.0 - t) ** 0.8 * rnd.uniform(0.75, 1.0)
        px, py = (cx - f["x0"]) * ppl, (cy - f["yTop"]) * ppl
        rp = r * ppl
        x0, x1 = int(max(0, px - rp - 2)), int(min(w_, px + rp + 2))
        y0, y1 = int(max(0, py - rp - 2)), int(min(h_, py + rp + 2))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        dx, dy = (xx + 0.5 - px) / rp, (yy + 0.5 - py) / rp
        d = np.sqrt(dx * dx + dy * dy)
        a = np.clip((1.0 - d) * 2.2, 0.0, 1.0) * a0
        ell = dx * L[0] + dy * L[1]
        col = body[None, None, :] + (lit - body)[None, None, :] * _smooth(0.1, 0.5, ell)[..., None]
        col = col + (shade - col) * _smooth(-0.1, -0.55, ell)[..., None]
        dst = out[y0:y1, x0:x1]
        da = dst[..., 3:4]
        aa = a[..., None]
        oa = da + aa * (1.0 - da)
        safe = np.where(oa > 1e-6, oa, 1.0)
        dst[..., :3] = (dst[..., :3] * da + col * aa * (1.0 - da)) / safe
        dst[..., 3:4] = np.minimum(oa, np.maximum(da, 0.5))
    return out


def sm_far_paint(arr, f, depth, normals):
    """(item 56) The far strip's light, laid on the ground plan: the forms lit from the sun on the left; the volcano's
    rock graded dark, so its cone carries the frame's strongest contrast against the lit cloud behind it; its plume
    painted as one column that widens, pales and bends downwind into the sky (it was a string of beads); a cloud's shade
    over the left foothills and one over the right range, the shelf and the volcano's sunlit flank in the light."""
    import numpy as np
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.16, ks=0.3)
    vx, vy, vz, R, H = SM_VOLCANO
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    c = arr[..., :3]
    sat = (c.max(-1) - c.min(-1)) / np.maximum(c.max(-1), 1e-4)
    m = ((np.abs(X - vx) < 380) & (Y > 200) & (Y < 600) & (Z > 90) & (sat < 0.2) & (depth[..., 3] > 0.5)).astype(np.float32)
    k = 0.62 + 0.12 * np.clip((Z - 90) / 200, 0, 1)                 # a touch lighter toward the ash cap
    arr = arr.copy()
    arr[..., :3] = c * (1.0 - m[..., None] * (1.0 - k[..., None]))
    cx, cy = SM_CRATER
    arr = _bent_plume(arr, f, cx + 2, cy - 2, run=440, rise=16, bend=8, w0=18, w1=112, tones=(0xF2EEE6, 0xD8D2CA, 0xAEA69E), amax=0.5,
                      seed=23, n=40)
    return skypaint.ground_light(arr, f, shadows=[(-150, 360, 420, 180), (1300, 560, 380, 200)], lights=[(470, 300, 520, 120)], top=200,
                                 bottom=900, shade=0x34463A, sun=0xFFF0D2, ks=0.3, kl=0.16, seed=29, depth=depth)


sm_far_paint.wants_depth = True
sm_far_paint.wants_normals = True


def _sm_ss(a, b, v):
    t = min(1.0, max(0.0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


def _seg_d(px, py, pts):
    """The distance from (px, py) to a polyline [(x, y)], and the polyline's parameter there (0..len-1)."""
    best, bt = 1e9, 0.0
    for i, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
        vx, vy = bx - ax, by - ay
        L2 = vx * vx + vy * vy
        t = 0.0 if L2 == 0 else min(1.0, max(0.0, ((px - ax) * vx + (py - ay) * vy) / L2))
        d = math.hypot(px - ax - vx * t, py - ay - vy * t)
        if d < best:
            best, bt = d, i + t
    return best, bt


# (round 1 #2) the stream on the spur, from the pines down to the notch in the crag's lip, and the brook from the pool
# across the bank to the lane, winding
SM_STREAM = [(1034, 278), (1022, 250), (1008, 222), (996, 196), (986, 170), (978, 148), (972, 127)]
SM_BROOK = [(972, 104), (986, 92), (994, 78), (986, 62), (980, 48), (992, 34), (1010, 20), (1018, 4), (1016, -8)]


def _sm_front(x):
    """(round 1 #1) The crag's foot line: ragged; its left end turned toward the sun, its right end turned away (in
    shade); cut back at the notch where the stream has worn into the lip."""
    wx, wy = SM_FALLS[0], SM_FALLS[1]
    return (wy - 2 + 3.0 * _wave(x * 1.9, 87) + 0.16 * max(0.0, 948 - x) + 0.3 * max(0.0, x - 1010)
            + 6.0 * math.exp(-((x - wx) / 15.0) ** 2))


def _sm_bell(x):
    """How much of the spur's front is bare crag at x: tallest at the notch, dying into turfed slopes at both ends."""
    return _sm_ss(884, 950, x) * (1.0 - _sm_ss(1010, 1136, x))


def _sm_spur(x, y):
    """(S1 #1; round 1 #1) The spur of the mountain the fall comes off: a turfed slope at its two ends, a crag in the
    middle tallest at the notch, with a ragged top following the ground; behind it the spur rises toward the snowfields."""
    wx, wy, wz, ww = SM_FALLS
    P = _sm_ss(820, 912, x) * (1.0 - _sm_ss(1140, 1300, x) * 0.85)
    if P <= 0.0:
        return 0.0
    T0 = wz + 4 - 51.0
    b = _sm_bell(x)
    yf = _sm_front(x)
    L = 34.0 - 26.0 * b                                       # the turfed slope's length (long where there is no crag)
    face = 20.0 - 13.0 * math.exp(-((x - wx) / 18.0) ** 2)   # the crag's depth in plan (steeper at the notch)
    talus = T0 * (1.0 - b) * _sm_ss(yf - L, yf, y)
    crag = (T0 * b + b * 3.5 * _wave(x * 4.3, 86)) * _sm_ss(yf, yf + face, y)
    u = max(0.0, (y - wy - 10) / 140.0)
    back = 26 * u ** 1.1 + 14 * _sm_ss(970, 1170, x) * min(1.0, u * 2) + 3 * _wave(x * 2.1 + y, 83) * min(1.0, u * 3)
    return P * (talus + crag + back)


def _sm_cut(x, y):
    """(round 1 #2) The stream's cleft cut into the spur (a V, 7 to 8 lu deep at the lip: the notch) and the brook's
    shallow bed across the bank. Returns (depth, distance to the water's line, which line: 1 stream, 2 brook, 0 none)."""
    if 940 < x < 1060 and 100 < y < 290:
        d, t = _seg_d(x, y, SM_STREAM)
        if d < 8.0:
            k = min(1.0, (t + 0.3) / 1.2)
            return 8.0 * k * (1.0 - d / 8.0) ** 1.2, d, 1
    if 950 < x < 1040 and -12 < y < 110:
        d, t = _seg_d(x, y, SM_BROOK)
        if d < 7.0:
            return 2.2 * (1.0 - d / 7.0) ** 0.8, d, 2
    return 0.0, 99.0, 0


def _sm_bank_z(x, y):
    """The mid bank's height: about 44 at the lane's edge, rising gently to 52 behind, with long low swells; the spur
    rises out of it on the right, the stream and the brook cut into both."""
    t = min(1.0, max(0.0, y / 70.0))
    return 43.0 + 8.0 * (t * t * (3 - 2 * t)) + 2.2 * _wave(x, 81) * t + _sm_spur(x, y) - _sm_cut(x, y)[0]


def _sm_is_rock(x, y):
    """The crag's bare rock: the steep band between its foot line and its top, as tall as the crag is there (so the
    rock tapers out at both ends into the turfed slope), its lower edge ragged where turf and scree climb into it."""
    b = _sm_bell(x)
    if b < 0.04:
        return False
    yf = _sm_front(x)
    face = 20.0 - 13.0 * math.exp(-((x - SM_FALLS[0]) / 18.0) ** 2)
    lo = yf + face * (0.08 + 0.22 * max(0.0, _wave(x * 4.1 + y * 0.5, 90))) * (1.0 - b) ** 0.5
    return lo < y < yf + face * (0.96 + 0.05 * _wave(x * 6.0, 91))


def _sm_bank_pick(x, y):
    """The bank's faces: turf in two greens; on the spur, bare rock where the ground is steep, in beds that dip to the
    right and break (three tones, darker on the crag's shaded right end); scree under the crag's ends; the stream's
    cleft dark with a lit near lip; the brook's bed darker turf."""
    cut, d, which = _sm_cut(x, y)
    if which == 2 and d < 4.5:
        return 1
    if which != 1 and _sm_is_rock(x, y):
        return 3                                                # bare rock (its beds and the cleft are painted: sm_mid_paint)
    if _sm_spur(x, y) > 3.0 and which != 1:
        if (_sm_spur(x, y + 1.5) - _sm_spur(x, y - 1.5)) / 3.0 > 0.8:
            return 1
    return 1 if (_sm_spur(x, y) > 6 or (y > 20 and _wave(x * 0.9, 82) * _wave(y * 3.0 + x * 0.3, 85) > 0.25)) else 0


def _seg_point_x(y):
    """The stream line's x at depth y (its left wall is the side away from the sun)."""
    for (ax, ay), (bx, by) in zip(SM_STREAM, SM_STREAM[1:]):
        if min(ay, by) <= y <= max(ay, by):
            t = (y - ay) / (by - ay) if by != ay else 0.0
            return ax + (bx - ax) * t
    return SM_STREAM[-1][0]


def sm_mid(st, P):
    pt = Parts()
    rnd = random.Random(29)
    # (item 56: a row of rock cushions) the meadow bank as one ground sheet
    gbk, gbk2 = pt.g(SM["bank"], outline=0.0), pt.g(SM["bank_dk"], outline=0.0)
    # (round 1 #1) the spur's crag is part of the ground sheet: rock where it is steep, in beds, scree at its ends
    gcr = [pt.g(SM[c], outline=0.0) for c in ("cliff_dk", "cliff", "cliff_lt")]
    kit.terrain_split((gbk, gbk2, gcr[0], gcr[1], gcr[2]), -320, 1520, -10, 280, _sm_bank_z, _sm_bank_pick,
                      step_x=4.0, step_y=2.5, skirt=40.0)
    Gb = kit.Ground(gbk, gbk2, *gcr)
    gz = lambda x, y: Gb.z(x, y)  # noqa: E731
    # ground cover: tussocks in drifts and low creeping mats (the rows of round grass balls are gone); flowers few
    gg, gg2 = pt.g(SM["grass"], outline=0.3), pt.g(SM["grass_dk"], outline=0.3)
    _tussocks(gg, gg2, gz, -250, 1450, 14, 60, 70, seed=1000)
    gc, gc2 = pt.g(SM["grass"], outline=0.0), pt.g(SM["grass_dk"], outline=0.0)
    kit.creeper(gc, gc2, -250, 1450, 40, gz, seed=1100, dens=0.25, h=(1.2, 2.4), dy=14.0)
    gfl, gfo = pt.g(SM["flower"], outline=0.0, highlight=False), pt.g(SM["ochre"], outline=0.0, highlight=False)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 22, 56, 40, seed=1200, clusters=8, gap=6)):
        (gfl if i % 3 else gfo).sphere((x, y, gz(x, y) + 1.2), rnd.uniform(1.0, 1.5), cuts=2)
    gp, gp2, gt = pt.g(SM["pine"], outline=0.5), pt.g(SM["pine_dk"], outline=0.5), pt.g(SM["trunk"], outline=0.4)
    gbt, gbm = pt.g(SM["bark"], outline=0.4), pt.g(SM["bark_mark"], outline=0.0, highlight=False)
    gbl, gbl2 = pt.g(SM["birch"], outline=0.45), pt.g(SM["birch_dk"], outline=0.45)
    # the near stand on its rocky knoll (the left half's frame): three big spruces of their own heights
    gkn, gkn2 = pt.g(SM["cliff"], outline=0.5), pt.g(SM["cliff_dk"], outline=0.5)
    rock(gkn2, (4, 56, 36), (66, 30, 30), seed=171, jag=0.2, p=2.4)
    rock(gkn, (-40, 46, 40), (30, 22, 18), seed=172, jag=0.22, p=2.3)
    rock(gkn2, (52, 42, 40), (24, 18, 14), seed=173, jag=0.24, p=2.3)
    pt.g(SM["moss"], outline=0.0).blob((-6, 54, 63.5), (34, 16, 2.4), p=2.2)          # moss as a skin on the knoll's top
    kit.creeper(gc, gc2, -90, 110, 30, gz, seed=1180, dens=0.7, h=(2.0, 3.4), dy=3.0)
    Gk = kit.Ground(gkn, gkn2, gbk, gbk2)
    for i, (x, y, h) in enumerate(((-34, 50, 210), (20, 46, 232), (72, 54, 166))):
        kit.spruce(gp2 if i % 2 else gp, None, gt, x, y, h, h * 0.25, seed=760 + i, z=Gk.z(x, y) - 1.5, tiers=5, snow=False)
    st.mark("spruce stand", "near", (-80, 30, 40), (100, 70, 296))
    # spruces and birches on the bank in groups, clearings for the camp and the stones (nothing tall at x 160-700: the
    # volcano stands behind the camp there, at the game's camera)
    for i, (x, y, h) in enumerate(((-230, 72, 150), (-196, 84, 118), (-150, 76, 170), (764, 100, 132), (806, 86, 150), (1330, 74, 166),
                                   (1372, 90, 124), (1420, 80, 150))):
        kit.spruce(gp if i % 2 else gp2, None, gt, x, y, h, h * 0.24, seed=700 + i, z=gz(x, y) - 2, tiers=4, snow=False)
    for i, (x, y, h, lean) in enumerate(((-112, 80, 112, -0.04), (-82, 94, 94, 0.05), (720, 110, 92, -0.05), (1236, 86, 120, 0.04),
                                         (1262, 98, 98, -0.03))):
        _birch(gbt, gbm, gbl, gbl2, x, y, gz(x, y) - 1, h, seed=800 + i, lean=lean)
    # the right half's near piece: an erratic, half buried, a smaller stone leaning on it, its shadow on the turf to the right
    ez = gz(1150, 48)
    pt.g(mixc(SM["bank_dk"], 0x2E3428, 0.45), outline=0.0, highlight=False).blob((1166, 50, ez + 0.3), (40, 12, 0.6), p=2.2)
    rock(pt.g(SM["stone_dk"], outline=0.5), (1150, 48, ez + 14), (26, 20, 32), seed=181, jag=0.12, p=2.2)
    rock(pt.g(SM["stone"], outline=0.5), (1122, 40, ez + 6), (15, 12, 12), seed=182, jag=0.2, p=2.4)
    pt.g(SM["lichen"], outline=0.0).blob((1142, 28.2, ez + 30), (9, 0.8, 7), p=2.0)
    _birch(gbt, gbm, gbl, gbl2, 1180, 56, gz(1180, 56) - 1, 146, seed=830, lean=-0.06)
    st.mark("erratic", "near", (1100, 30, ez), (1240, 70, ez + 150))
    # the hide-tent camp (x 180-400)
    for (x, y, r, h, s, c) in ((210, 80, 30, 76, 1, SM["hide"]), (292, 94, 25, 62, 2, SM["hide_dk"]), (378, 78, 21, 54, 3, SM["hide_lt"])):
        door = kit.hide_tent(pt, x, y, gz(x, y) - 1, r, h, hide=c, seed=s, yaw=s * 17)
        st.light(door, 5)
    kit.drying_rack(pt, 252, 102, gz(252, 102) - 1, 44, 50, wood=SM["wood"], hide=SM["hide_lt"], hide2=SM["hide_dk"])
    fx_, fy = SM_FIRE_XY
    fz_ = _sm_bank_z(fx_, fy)
    gst = pt.g(SM["stone_dk"], outline=0.4)
    for k, a in enumerate((0.2, 1.0, 1.7, 2.6, 3.3, 4.1, 5.0, 5.7)):          # the hearth ring, stones of their own sizes
        r_ = rnd.uniform(2.6, 4.2)
        rock(gst, (fx_ + math.cos(a) * 11, fy + math.sin(a) * 5, fz_ + 0.6), (r_, r_ * 0.8, r_ * 0.7), seed=80 + k, jag=0.15)
    gl = pt.g(SM["ember"], outline=0.3)
    gl.capsule((fx_ - 8, fy - 1, fz_ + 1.5), (fx_ + 8, fy + 1, fz_ + 3.5), 1.8)
    gl.capsule((fx_ - 7, fy + 2, fz_ + 3.5), (fx_ + 7, fy - 2, fz_ + 1.5), 1.8)
    kit.firewood(pt.g(SM["wood"], outline=0.4), 346, 72, gz(346, 72), n=5, L=16, r=1.7, seed=3)
    kit.antler_post(pt.g(SM["wood"], outline=0.4), pt.g(SM["bone"], outline=0.4), 168, 68, gz(168, 68) - 1, 44)
    st.light((fx_, fy, fz_ + 8), 10)
    st.amb("emit", "bd.puff", (fx_, fy, fz_ + 30), rate=0.6, speed=10, scale=1.0, tint=0xE2DED8, alpha=0.4, life=2800)
    # standing stones and a dolmen (x 410-530), low in front of the volcano
    gsn, gsn2, gli = pt.g(SM["stone"], outline=0.5), pt.g(SM["stone_dk"], outline=0.5), pt.g(SM["lichen"], outline=0.0)
    for k, (x, y, h, w, lean) in enumerate(((418, 76, 52, 17, -3), (446, 90, 40, 15, 4), (500, 80, 58, 18, -2), (528, 94, 36, 14, 5))):
        z_ = gz(x, y) - 3
        kit.menhir(gsn if k % 2 else gsn2, x, y, z_, h, w, seed=120 + k, lean=lean, yaw=rnd.uniform(-15, 15))
        gli.blob((x + rnd.uniform(-3, 3), y - 6.4, z_ + h * rnd.uniform(0.4, 0.7)), (3.4, 0.6, 2.8), p=2.0)
    kit.dolmen(gsn2, gsn, 474, 110, gz(474, 110) - 2, 50, 38, seed=130)
    # (S1 #1, water from nowhere; round 1 #1, #2) the fall comes off a spur of the mountain: the spur's ground rises from
    # the bank back and to the right toward the snowfields; its front breaks off in a crag of bedded rock (part of the
    # ground sheet above) whose ends die into outcrops and scree; the stream comes down the spur in a cleft cut into it,
    # white at two steps, pours from the notch it has worn into the lip, falls into a dark pool ringed with foam and
    # winds across the bank toward the lane
    wx, wy, wz, ww = SM_FALLS
    Gs = Gb
    gso, gso2 = pt.g(SM["cliff"], outline=0.4), pt.g(SM["cliff_dk"], outline=0.4)
    for k, (x_, y_, r_, h_) in enumerate(((896, 104, 11, 9), (914, 112, 7, 6), (1112, 126, 12, 8), (1138, 140, 8, 6), (1090, 116, 6, 4))):
        z_ = Gs.at(x_, y_, 50.0)
        rock(gso if k % 2 else gso2, (x_, y_, z_ - h_ * 0.45), (r_, r_ * 0.8, h_), seed=1600 + k, jag=0.2, p=2.5)
    for k in range(3):                                     # blocks breaking the crag's top edge (lit on top)
        x_ = (930, 1004, 1048)[k]
        y_ = _sm_front(x_) + 18
        z_ = Gs.at(x_, y_, 110.0)
        rock(gso, (x_, y_, z_ - 2), ((9, 7, 6)[k], 5, (5, 4, 3.5)[k]), seed=1620 + k, jag=0.22, p=2.6)
    gsx = pt.g(SM["stone"], outline=0.3)
    srn = random.Random(1640)
    for (x0_, x1_) in ((888, 934), (1060, 1130)):           # scree fanning out under the crag's ends
        for k in range(9):
            x_ = srn.uniform(x0_, x1_)
            y_ = _sm_front(x_) - srn.uniform(4, 22)
            r_ = srn.uniform(1.4, 3.2)
            rock(gsx, (x_, y_, Gs.at(x_, y_, 50.0) - r_ * 0.35), (r_, r_ * 0.8, r_ * 0.6), seed=1650 + k + int(x0_), jag=0.2)
    # the stream in its cleft: the water on the cleft's floor, never climbing; foam at two steps
    stream, zp = [], 1e9
    for (x_, y_) in SM_STREAM:
        zp = min(Gs.at(x_, y_, _sm_bank_z(x_, y_)) + 0.9, zp - 0.8)
        stream.append((x_, y_, zp))
    lip = stream[-1][2] - 0.5
    gst_ = pt.g(mixc(SM["pool"], SM["water_hi"], 0.3), finish="gloss", outline=0.0)
    for (ax, ay, az), (bx, by, bz) in zip(stream, stream[1:]):
        gst_.capsule((ax, ay, az - 0.6), (bx, by, bz - 0.6), 1.8, 1.8)
    gfo = pt.g(SM["foam"], outline=0.3)
    for i in (2, 4):
        ax, ay, az = stream[i]
        gfo.blob((ax, ay - 0.5, az + 0.9), (3.2, 2.4, 1.8), p=2.0, cuts=2)
        gfo.blob((ax + 1.2, ay + 3, az + 1.6), (2.2, 1.8, 1.4), p=2.0, cuts=2)
    fy_, _top, fall_bot = _sm_fall_geom()
    lip = _top - 1.5
    kit.waterfall(pt, wx, fy_, lip + 1.5, fall_bot, ww, water=SM["water"], water_hi=SM["water_hi"], foam=SM["foam"],
                  pool=mixc(SM["pool"], 0x3C4E58, 0.35), seed=5, source=stream[0], pool_r=ww * 1.25)
    SM_FALL_SPRITE[:] = [wx, fy_ - 2.0, lip + 1.5, fall_bot]
    # the plunge pool: dark water, a lit ring of foam round the fall's foot
    gfr = pt.g(SM["foam"], outline=0.25)
    for k in range(9):
        a = math.pi * (0.1 + 0.8 * k / 8)
        gfr.blob((wx + math.cos(a) * ww * 0.95, fy_ - 4 - math.sin(a) * 9, fall_bot - 0.2), (3.6 - 0.8 * (k % 2), 2.0, 1.0), p=2.0, cuts=2)
    # the brook from the pool across the bank toward the lane, winding in its shallow bed
    gwa = pt.g(SM["pool"], finish="gloss", outline=0.2)
    for (ax, ay), (bx, by) in zip(SM_BROOK, SM_BROOK[1:]):
        gwa.capsule((ax, ay, gz(ax, ay) - 0.5), (bx, by, gz(bx, by) - 0.5), 2.6, 2.6)
    # Scots pines on the spur, of their own sizes, its rock breaking through
    for k, (x_, y_, h_) in enumerate(((930, 150, 92), (948, 178, 66), (1084, 160, 104), (1120, 214, 80), (1170, 236, 62), (1056, 270, 64),
                                      (1010, 276, 52))):
        z_ = Gs.at(x_, y_, None)
        if z_ is not None:
            kit.spruce(gp if k % 2 else gp2, None, gt, x_, y_, h_, h_ * 0.24, seed=670 + k, z=z_ - 1.5, tiers=4, snow=False)
    st.mark("spur spruces", "near", (920, 120, wz), (1180, 240, wz + 110))
    # a fallen log and a hunter's lean-to in the right half
    pt.g(SM["wood"], outline=0.4).capsule((870, 58, gz(870, 58) + 3), (924, 66, gz(924, 66) + 3.5), 4.4, 3.8)
    lz = gz(1230, 80) - 1
    glw = pt.g(SM["wood"], outline=0.4)
    for k in range(6):
        glw.capsule((1210 + k * 7, 76, lz), (1222 + k * 7, 92, lz + 40), 1.2)
    pt.g(SM["hide_dk"], outline=0.4).slab([(1206, lz), (1260, lz), (1262, lz + 36), (1220, lz + 42)], 82, 2.0)
    pt.flush(st)


SM_FALL_SPRITE = [0.0, 0.0, 0.0, 0.0]


def _crag_beds(arr, depth):
    """(round 1 #1: the crag read as a weir of level stripes) the beds painted onto the crag's bare rock, pixel by pixel
    (the terrain's quads would step them): beds of their own thickness that dip to the right and wave, a dark parting
    under each, joints across a bed here and there, and the crag's right end, turned from the sun, in shade."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    cand = (depth[..., 3] > 0.5) & (X > 870) & (X < 1160) & (Y > 84) & (Y < 290) & (Z > 46) & (Z < 160)
    out = arr.copy()
    for (r, c) in zip(*np.nonzero(cand)):
        x, y, z = float(X[r, c]), float(Y[r, c]), float(Z[r, c])
        if abs(z - _sm_bank_z(x, y)) > 1.6:
            continue                                            # not the ground (a rock, a tree, the fall)
        cut, d, which = _sm_cut(x, y)
        if which == 1:
            # (round 1 #2) the stream's cleft: its left wall in shade, darkest at the floor, its right lip lit
            left = x < _seg_point_x(y)
            k = 1.0 - (0.42 if left else 0.22) * (1.0 - _sm_ss(2.0, 8.0, d))
            if not left and 4.5 < d < 7.5:
                k = 1.1
            out[r, c, :3] = np.clip(out[r, c, :3] * k, 0.0, 1.0)
            continue
        if y > 175 or not _sm_is_rock(x, y):
            continue
        bed = (z + 0.09 * (x - 972) + 2.6 * _wave(x * 2.7, 89) + 1.2 * _wave(x * 9.1, 84)) % 11.0
        k = 1.0
        if bed < 0.8:
            k = 0.66                                            # the parting
        elif bed < 3.4:
            k = 0.84
        elif bed > 8.2:
            k = 1.09
        jx = (x + 9.0 * _wave(math.floor(bed + z / 11.0) * 37.0, 85)) % 23.0
        if jx < 1.3 and 0.8 < bed:
            k *= 0.74                                           # a joint
        k *= 1.0 - 0.26 * _sm_ss(1012, 1062, x) - 0.1 * (1.0 - _sm_ss(900, 936, x))
        out[r, c, :3] = np.clip(out[r, c, :3] * k, 0.0, 1.0)
    return out


def sm_mid_paint(arr, f, normals, depth):
    """(item 56) The near bank's forms lit from the sun on the left; the crag's beds; the near spruce knoll and the
    spur's right end under a cloud's shade (the frame darker), the camp and the stones in front of the volcano in the
    light."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.26)
    arr = _crag_beds(arr, depth)
    return skypaint.ground_light(arr, f, shadows=[(-60, 0, 520, 0), (1380, 0, 420, 0)], columns=True, ks=0.22, seed=30)


sm_mid_paint.wants_normals = True
sm_mid_paint.wants_depth = True


def _flame(rig):
    """A camp fire: four licking shapes, one hidden joint per frame (glow, no outline)."""
    for f, (h, lean) in enumerate([(1.0, 0.0), (1.16, 1.4), (0.9, -1.2), (1.08, 0.6)]):
        j = rig.joint(f"f{f}", "all", (0, 0, 0), hidden=True)
        rig.part(j, Geo().blob((0, 0, 9.4 * h), (7.4, 4.3, 10.2 * h), p=2.0, taper=(1.0, 0.18), shift=(lean * 0.12, 0)), glow="#FFC77E", outline=0)
        rig.part(j, Geo().blob((0, -1.9, 7.6 * h), (4.3, 2.7, 7.0 * h), p=2.0, taper=(1.0, 0.22), shift=(lean * 0.1, 0)), glow="#FFE7B4", outline=0)
        rig.part(j, Geo().blob((0.5 * lean, -3.2, 4.8), (2.2, 1.6, 4.0), p=2.0, taper=(1.0, 0.3)), glow="#FFF7E2", outline=0)


def _sm_fall_geom():
    """The fall's sheet: its y (just before the crag's foot at the notch), its top (the stream's floor at the lip) and
    its foot (the pool), from the ground's formula (the props are built without the strip)."""
    wx, wy, wz, ww = SM_FALLS
    zp = 1e9
    for (x_, y_) in SM_STREAM:
        zp = min(_sm_bank_z(x_, y_) + 0.9, zp - 0.8)
    return _sm_front(wx) - 2.0, zp + 1.0, _sm_bank_z(wx, wy - 14) + 0.4


def _sm_fall_dims():
    ww = SM_FALLS[3]
    _, top, bot = _sm_fall_geom()
    return ww, (top - bot), bot


def _falls_shimmer(i):
    """The waterfall's moving streaks (painted): pale bands sliding down the sheet, four frames of one
    cycle; transparent between the bands so the rendered sheet shows."""
    import numpy as np
    ppl = 1.2
    ww, hh, _ = _sm_fall_dims()
    w, h = int(ww * 1.04 * ppl), int(hh * math.cos(SM_MID_E) * ppl)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u = xx / max(1, w - 1)
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = rgb01(0xF2F6F6)
    a = np.zeros((h, w), np.float32)
    for k in range(4):
        cx = (k + 0.5) / 4
        band = np.clip(1 - np.abs(u - cx) / 0.07, 0, 1)
        phase = (yy / h * 3.0 - i / 4.0 + k * 0.37) % 1.0
        a = np.maximum(a, band * np.clip(1 - np.abs(phase - 0.5) / 0.22, 0, 1))
    # narrower at the top (the sheet widens as it falls)
    edge = np.clip((0.5 - np.abs(u - 0.5)) / (0.04 + 0.08 * yy / h), 0, 1)
    out[..., 3] = a * edge * 0.55
    return out


def sm_props():
    fx_, fy = SM_FIRE_XY
    fire = _scr((fx_, fy, _sm_bank_z(fx_, fy) + 3), SM_MID_E)
    wx, wy, wz, ww = SM_FALLS
    fy_, top, _bot = _sm_fall_geom()
    falls = _scr((wx, fy_ - 2.0, top), SM_MID_E)
    crow = fauna.bird_v(body="#433C3A", wing="#342E2C", tip="#2A2524", span=26, size=0.85)   # world wave A part 2: the gull-wing M
    cx, cy = SM_CROWS
    ring = [[i * 2, round(cx + 84 * math.cos(math.pi * i / 3)), round(cy + 18 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("flame", "mid", _flame, [{f"f{f}": {"show": True}} for f in range(4)], (22, 30, 2), fire[1], outline=False),
        PaintedProp("falls", "mid", _falls_shimmer, 4, ax=0.5, ay=0.0, ppl=1.2),
        Prop("crow", "mid", crow, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
        Prop("hunt", "mid", fauna.hunter(size=1.0), [fauna.walker_pose(f) for f in range(4)], (34, 34, 3), SM_WALK_Y),
        Prop("aur", "far", fauna.aurochs(size=0.95), [fauna.walk4_pose(f, swing=16, bob=0.6, head=2.0) for f in range(4)], (76, 42, 3), SM_HERD_Y),
        Prop("calf", "far", fauna.aurochs(size=0.62, hide="#7A6250", horn="#D8CCB4"), [fauna.walk4_pose(f, swing=18, bob=0.6) for f in range(4)], (54, 30, 3),
             SM_HERD_Y),
    ]
    sprites = [
        {"kind": "loop", "layer": "mid", "frames": [f"flame_{i}" for i in range(4)], "fps": 9, "at": fire},
        {"kind": "loop", "layer": "mid", "frames": [f"falls_{i}" for i in range(4)], "fps": 7, "at": falls},
        {"kind": "path", "layer": "far", "fps": 3, "periodS": 150, "keys": [[0, -360, SM_HERD_Y, 1], [150, 1580, SM_HERD_Y, 1]],
         "group": [{"frames": [f"aur_{i}" for i in range(4)]},
                   {"frames": [f"aur_{i}" for i in range(4)], "dx": -44, "dy": 1, "phase": 2},
                   {"frames": [f"calf_{i}" for i in range(4)], "dx": -74, "dy": 0, "phase": 1}]},
        {"kind": "path", "layer": "mid", "fps": 5, "periodS": 70,
         "keys": [[0, 360, SM_WALK_Y, 0], [1.5, 372, SM_WALK_Y, 1], [44, 860, SM_WALK_Y, 1], [46, 884, SM_WALK_Y, 0], [70, 884, SM_WALK_Y, 0]],
         "group": [{"frames": [f"hunt_{i}" for i in range(4)]}, {"frames": [f"hunt_{i}" for i in range(4)], "dx": -26, "dy": -1, "phase": 2}]},
        {"kind": "path", "layer": "mid", "fps": 6, "periodS": 14, "keys": ring,
         "group": [{"frames": ["crow_4", "crow_0", "crow_1", "crow_2", "crow_3"]},
                   {"frames": ["crow_0", "crow_1", "crow_2", "crow_3", "crow_4"], "dx": -28, "dy": 10, "phase": 2}]},
    ]
    return plist, sprites


# -- Glacier Valley (round 2) ---------------------------------------------------------------------
GV_PAL = dict(skyTop=0x9AB6CA, skyBottom=0xE4EAEC, light=0xF6F8F8, far=0x8E96A2, mid=0x7A8288, near=0x5E6670)
GV = dict(
    snow=0xEEF1F1, snow_bank=0xDFE6E9, ice=0xBCD5E0, ice_deep=0x88A8B8, crevasse=0x6A8698, serac=0x9EC0CF, serac_dk=0x86A9BA,
    rock=0x7E808C, rock_dk=0x64666F, rock_far=0x8A8E9A, spruce=0x36584A, spruce_dk=0x2C4A3E, trunk=0x5A4A40,
    hide=0xA88A6A, hide_dk=0x8E7058, hide_lt=0xBCA284, wood=0x6E5A48, bone=0xE6DCC6, ember=0x5A4038, stone=0x7E7A76, cave=0x3E4C5A,
    snow_sh=0xD2DCE2, range=0x76808E, melt=0xA8C2CC,
)
# (item 56: no bare sun disc, no runtime clouds) the sky is painted (gv_sky); the sun stays a sun for the sky themes but
# stands high on the left above every frame's top
GV_SKY = {"top": "#80A4C2", "bottom": "#E4EAEC", "horizon": "#EEF2F2", "cloudTint": "#F2F5F7", "celestial": "sun",
          "sunAt": [-200, -800, 30], "clouds": 0.0}
GV_FAR_E = math.radians(8.0)
GV_MID_E = math.radians(12.0)
GV_FIRE = (34.0, 50.0, 40.0)        # (round 1 #6) the camp moved left of the snout
GV_HERD_Y = -106.0
GV_EAGLE = (420.0, -250.0)
# the glacier's flow, near to far: (cx, y, z, half width, bulge) (round 3)
GV_ROWS = [(404, 336, 100, 84, 5), (392, 382, 109, 86, 6), (380, 428, 119, 86, 6), (378, 474, 131, 86, 6), (388, 520, 146, 88, 5),
           (404, 566, 164, 92, 3), (416, 610, 182, 98, 0), (420, 652, 194, 108, -6), (416, 694, 200, 122, -14), (412, 734, 205, 136, -24)]
GV_HANG = (830.0, 296.0, 282.0)          # the hanging valley's lip (the icefall's top): x, depth of the cliff's face, z


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def _gv_flow(y):
    """The glacier's centre x, surface z and half width at depth y (linear between its rows)."""
    R = GV_ROWS
    if y <= R[0][1]:
        return R[0][0], R[0][2], R[0][3]
    for a, b in zip(R, R[1:]):
        if y <= b[1]:
            t = (y - a[1]) / (b[1] - a[1])
            return a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t
    return R[-1][0], R[-1][2], R[-1][3]


def _gv_mtn(x, y, cx, cy, rx, ry, h, seed):
    """A mountain mass with a rounded summit and concave flanks, ribbed by its spurs (not a lathed cone)."""
    t = math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    if t >= 1:
        return 0.0
    prof = 1.0 - t ** 1.25 * (1.6 - 0.6 * t)
    return h * prof * (1.0 + 0.13 * _wave(x * 1.3 + y * 0.6, seed, ((0.05, 1.0), (0.12, 0.5)))) * min(1.0, (1 - t) * 6)


GV_PEAKS = ((-260, 280, 240, 240), (-40, 236, 200, 180), (228, 292, 230, 190), (598, 282, 190, 230), (870, 150, 160, 140),
            (1110, 256, 200, 180), (1320, 290, 200, 200), (1520, 240, 160, 160))


def _gv_far_z(x, y):
    """(item 56: rows of cone peaks, slab valley walls, a row of snow cushions) the valley as one ground sheet: the range at
    the back with the twin horns and the col the glacier is born in, the valley walls running down both sides of the ice
    with buttresses, broad shoulders, the hanging valley the icefall drops from, and the floor where the herd walks."""
    z = 58.0 + 8.0 * _sm_ss(160, 300, y) + 2.0 * _wave(x, 401)
    v = (y - 790.0) / 260.0
    crest = _ridge(x, GV_PEAKS, 110.0, 403, rough=0.07)
    if 280 < x < 560:
        # (round 1 #2: the head ended in a flat slab) the col between the horns: a saddle above the ice's head, its skyline
        # curving up into both horns' shoulders
        crest = max(crest, 223.0 + (0.00175 if x < 418 else 0.0021) * (x - 418) ** 2 + 2.0 * _wave(x * 2.3, 404))
    prof = max(0.0, 1.0 - abs(v) ** 1.7) if v < 0 else max(0.0, 1.0 - v * v)
    z = max(z, -20 + (crest + 20) * prof)
    for (cx, cy, rx, ry, h, s) in ((170, 430, 150, 90, 170, 411), (650, 430, 140, 90, 160, 412), (1180, 470, 240, 110, 210, 413),
                                   (-210, 460, 200, 110, 200, 414), (1450, 440, 150, 90, 160, 415)):
        z = max(z, _gv_mtn(x, y, cx, cy, rx, ry, h, s))
    # the valley walls: from the ice's edge they rise steeply to the shoulders, buttressed
    if y > 300:
        fx, fz_, hw = _gv_flow(y)
        d = abs(x - fx) - hw
        side = 1 if x > fx else -1
        H = 70 + 40 * _sm_ss(420, 720, y) + 16 * _wave(y * 0.9 + side * 50, 417)
        wall = fz_ - 5 + H * (1.0 - math.exp(-max(0.0, d - 2) / 34.0)) + 12 * _wave(y * 1.9 + side * 90, 419) * _sm_ss(6, 40, d)
        if d > 50:
            wall -= (d - 50) * 0.9
        # (round 1 #2) the walls end with the ice: beyond its head the basin rises to the col (they held a flat slab there)
        z = max(z, 58 + (wall - 58) * _sm_ss(300, 344, y) * (1.0 - _sm_ss(744, 800, y)))
        if d < 2 and y >= 330:
            # (round 1 #2) beyond the ice's head the basin's snow rises to the col (the clamp held it flat: a slab)
            z = min(z, fz_ - 5 + 0.9 * max(0.0, y - GV_ROWS[-1][1]))
    # the hanging valley (x 830): a trough cut into a spur of the peak behind, its snowfield rising back into the peak's
    # flank, its front broken off in a cliff over the valley floor (the icefall goes over its lip); the spur's sides fall
    # steeply away, so it is no block
    hx, hy, hz = GV_HANG
    dx = abs(x - hx)
    if dx < 130 and y > hy - 30:
        lip = hy + 8 * _wave(x * 2.0, 421) * _sm_ss(16, 50, dx)
        spur = hz - 2 + 10 * _sm_ss(18, 52, dx) + max(0.0, y - lip) * 0.34 + 3 * _wave(x * 1.7 + y, 427)
        spur -= max(0.0, dx - 56) * 2.6
        k = _sm_ss(lip - 12, lip, y) * (1.0 - _sm_ss(hy + 90, hy + 170, y))     # it ends in the peak's flank
        z = max(z, 58 + (spur - 58) * k)
    z = max(z, _gv_mtn(x, y, 860, 430, 220, 150, 340, 429))
    # (round 1 #4) the hanging valley seen whole: a U-shaped notch cut into the ridge, its snowfield sloping down to the lip
    # the two shoulders the notch is cut between
    # (round 2 #2: the right shoulder stood as a thin needle with a stair-stepped edge) both lower and broader
    z = max(z, _gv_mtn(x, y, hx - 84, 410, 104, 120, 352, 433), _gv_mtn(x, y, hx + 104, 430, 160, 140, 318, 434))
    # (round 2 #2: behind the notch the ground fell to 229, so its snowfield ended in a flat plateau with a straight back
    # edge, a white box seen from the valley) the peak the cirque is cut into, rising behind the snowfield
    # (lower than the horns, and ribbed: its spurs run down to the shoulders, so it is no cone)
    pr = math.sqrt(dx * dx + (2.6 if y < 505.0 else 1.6) * (y - 505.0) ** 2)
    pa = math.atan2(y - 505.0, x - hx)
    z = max(z, 384.0 - 1.3 * pr * (1.0 + 0.16 * math.sin(3.0 * pa + 0.9) + 0.07 * math.sin(7.0 * pa + 2.0)) + 9.0 * _wave(x * 1.7 + y * 0.8, 436))
    if dx < 90 and y > hy + 4:
        floor = hz + 1.0 + 0.12 * (y - hy) + 2.0 * _wave(y * 1.3 + x, 431)
        if dx < 70:
            # the snowfield fills the trough, sagging toward its sides and dying back into the peak (round 2 #2: it stood as
            # a flat block with square sides)
            z = max(z, floor - 0.022 * max(0.0, dx - 18.0) ** 2 - 1.4 * max(0.0, y - hy - 130))
        z = min(z, floor + 110.0 * max(0.0, (dx - 22.0) / 46.0) ** 1.5 + 3.0 * max(0.0, y - hy - 110.0))
    return z


def _tilt_box(pt, color, center, half, yaw=0.0, roll=0.0, taper=1.0, k=(1.1, 1.0, 0.8), outline=0.5):
    """(round 1) kit.faceted_box with a roll as well (a leaning or fallen ice block), in the same three values."""
    from mathutils import Matrix
    hx_, hy_, hz2 = half
    t = taper
    verts = [(-hx_, -hy_, -hz2), (hx_, -hy_, -hz2), (hx_, hy_, -hz2), (-hx_, hy_, -hz2),
             (-hx_ * t, -hy_ * t, hz2), (hx_ * t, -hy_ * t, hz2), (hx_ * t, hy_ * t, hz2), (-hx_ * t, hy_ * t, hz2)]
    faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]
    m = Matrix.Translation(center) @ Matrix.Rotation(math.radians(yaw), 4, "Z") @ Matrix.Rotation(math.radians(roll), 4, "Y")
    return kit.faceted(pt, color, verts, faces, m, outline=outline, k=k)


def _shard(pt, color, center, half, yaw=0.0, roll=0.0, seed=0, k=(1.1, 0.94, 0.6), outline=0.5):
    """(round 2 nit: the snout's blocks read as glass bricks) a broken ice block: its top corners at their own heights
    and pulled in, a ragged crest between them, its sides tapering, in three values."""
    from mathutils import Matrix
    rnd = random.Random(seed)
    hx_, hy_, hz_ = half
    tz = [hz_ * rnd.uniform(0.55, 1.0) for _ in range(4)]
    tin = [rnd.uniform(0.7, 0.92) for _ in range(4)]
    verts = [(-hx_, -hy_, -hz_), (hx_, -hy_, -hz_), (hx_, hy_, -hz_), (-hx_, hy_, -hz_)]
    verts += [(sx * hx_ * tin[i], sy * hy_ * tin[i], tz[i]) for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1)))]
    verts += [(hx_ * rnd.uniform(-0.4, 0.4), -hy_ * 0.2, hz_ * rnd.uniform(1.0, 1.2)),
              (hx_ * rnd.uniform(-0.3, 0.5), hy_ * 0.3, hz_ * rnd.uniform(0.85, 1.1))]
    faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [3, 2, 1, 0],
             [4, 5, 8], [5, 6, 9, 8], [6, 7, 9], [7, 4, 8, 9]]
    m = Matrix.Translation(center) @ Matrix.Rotation(math.radians(yaw), 4, "Z") @ Matrix.Rotation(math.radians(roll), 4, "Y")
    return kit.faceted(pt, color, verts, faces, m, outline=outline, k=k)


def _crag(pt, color, snow, cx, cy, z0, rx, ry, h, seed=0, n=7):
    """(round 1 #5) A jointed crag block: an irregular ring of faces battered inward in two stages, its top ragged (each
    corner at its own height), in three values by where each face turns; a thin snow cap on its upper faces only."""
    rnd = random.Random(seed)
    ang = sorted(rnd.uniform(0, 2 * math.pi) for _ in range(n))
    rad = [rnd.uniform(0.8, 1.15) for _ in range(n)]
    tops = [h * rnd.uniform(0.72, 1.0) for _ in range(n)]
    ring = lambda t, s_, zf: [(cx + math.cos(a) * rx * r * s_ + rnd.uniform(-1.2, 1.2), cy + math.sin(a) * ry * r * s_,  # noqa: E731
                               z0 + zf(i)) for i, (a, r) in enumerate(zip(ang, rad))]
    v0 = ring(0, 1.0, lambda i: -2.0)
    v1 = ring(1, 0.88, lambda i: tops[i] * rnd.uniform(0.45, 0.6))
    v2 = ring(2, 0.6, lambda i: tops[i])
    peak = (cx + rnd.uniform(-rx * 0.2, rx * 0.2), cy, z0 + max(tops) * 1.04)
    verts = v0 + v1 + v2 + [peak]
    faces = []
    for r in range(2):
        for i in range(n):
            a, b = r * n + i, r * n + (i + 1) % n
            faces.append([a, b, b + n, a + n])
    for i in range(n):
        faces.append([2 * n + i, 2 * n + (i + 1) % n, 3 * n])
    kit.faceted(pt, color, verts, faces, outline=0.5, k=(1.12, 1.0, 0.7))
    sv = [(x, y, z + 0.8) for (x, y, z) in v2] + [(peak[0], peak[1], peak[2] + 1.0)]
    sv += [(x + (x - cx) * 0.06, y + (y - cy) * 0.06, z - 1.6) for (x, y, z) in v2]
    sf = [[i, (i + 1) % n, n] for i in range(n)] + [[n + 1 + i, n + 1 + (i + 1) % n, (i + 1) % n, i] for i in range(n)]
    kit.faceted(pt, snow, sv, sf, outline=0.4, k=(1.04, 1.0, 0.9))


def _gv_wall(x, y, z):
    """(round 1 #1) How far into the valley walls a point lies (0 outside): the inner faces of the twin horns and the
    walls along the ice, from the ice's edge up to the shoulders."""
    if y < 300 or y > 830:
        return 0.0
    fx, fz_, hw = _gv_flow(min(y, 734.0))
    d = abs(x - fx) - hw
    reach = 110.0 + 70.0 * _sm_ss(560, 800, y)
    if d < 3.0 or d > reach or z < fz_ + 3.0:
        return 0.0
    return 1.0 - _sm_ss(reach - 30.0, reach, d)


def _gv_far_pick(x, y):
    z = _gv_far_z(x, y)
    dz = max(abs(_gv_far_z(x + 2, y) - _gv_far_z(x - 2, y)), abs(_gv_far_z(x, y + 2) - _gv_far_z(x, y - 2))) / 4.0
    hx, hy, hz = GV_HANG
    if abs(x - hx) < 50 and y > hy + 2 and z > hz - 10:
        return 1                                        # the hanging valley's snowfield
    if z < 80:
        return 1                                        # the valley floor under snow
    if _gv_wall(x, y, z) > 0.0:
        return 0                                        # (round 1 #1) the valley walls: bare rock (their ledges' snow is painted)
    if dz > 3.2:
        return 0                                        # cliffs: bare rock
    return 1 if z > 180 - 34 * _wave(x, 425) - 20 * max(0.0, _wave(x * 3.1, 426)) ** 1.5 else 0


def _snow_spruce(g_green, g_snow, gt, x, y, h, r, seed=0, z=0.0, tiers=4):
    """(item 56: the kit's snow lumps read as cotton balls along every branch) a spruce whose tiers each carry one thin
    cap of snow over their upper slope, ragged at its lower edge, the tip white."""
    rnd = random.Random(seed)
    kit.spruce(g_green, None, gt, x, y, h, r, seed=seed, z=z, tiers=tiers, snow=False)
    # (round 1 nit: one white band on every tier read as tinsel) snow in uneven clumps on the branches' upper sides, some
    # tiers bare, the tip green
    for k in range(tiers - 1):
        if rnd.random() < 0.3:
            continue                                    # a bare tier
        t = k / max(1, tiers - 1)
        rr = r * (1.0 - 0.62 * t)
        z0 = z + h * (0.12 + 0.2 * k * (4.0 / tiers))
        th = h * (0.36 - 0.03 * k)
        for _ in range(rnd.choice((2, 3, 3, 4))):
            a = rnd.uniform(-2.6, -0.5)                 # the camera's side, mostly
            u = rnd.uniform(0.35, 0.75)
            cr = rr * rnd.uniform(0.16, 0.3)
            g_snow.blob((x + math.cos(a) * rr * u, y + math.sin(a) * rr * u - 0.4, z0 + th * (1.0 - u) * 0.9 + cr * 0.15),
                        (cr * 1.3, cr * 0.9, cr * 0.42), p=2.2, cuts=1)


def gv_back(st, P):
    """(item 56: a row of cone peaks) the far range behind the valley, one ridged sheet hazed into the sky, low under the
    moons' place (x 720-1000)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    gr, gs = pt.g(hz(GV["rock_far"], 0.24), outline=0.0), pt.g(hz(GV["snow"], 0.1), outline=0.0)
    peaks = ((-250, 200, 160, 170), (40, 176, 150, 150), (300, 214, 140, 160), (560, 190, 150, 170), (860, 96, 150, 140),
             (1150, 196, 160, 150), (1400, 214, 150, 160))
    crest = lambda x: _ridge(x, peaks, 80.0, 431)  # noqa: E731
    _range(pt, gr, gs, -320, 1520, 1500, 90, -60, crest, lambda x: crest(x) * 0.62 + 10 * _wave(x, 433), seed=432, step=3.0)
    pt.flush(st)


def _blur_normals(normals, r=6):
    """(round 2 nit: the far range's vertical streaks) the normals smoothed over a few pixels, so the light does not
    step from one terrain quad to the next."""
    import numpy as np
    out = normals.copy()
    for i in range(3):
        v = normals[..., i]
        c = np.cumsum(np.pad(v, ((r + 1, r), (0, 0)), mode="edge"), axis=0)
        v = (c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)
        c = np.cumsum(np.pad(v, ((0, 0), (r + 1, r)), mode="edge"), axis=1)
        out[..., i] = (c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)
    return out


def gv_back_paint(arr, f, normals):
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, _blur_normals(normals), kl=0.1, ks=0.22)
    return gv_sky(arr, f)


gv_back_paint.wants_normals = True


def gv_sky(arr, f):
    """Glacier Valley: a cold clear sky after snow, lit from high on the left; a few small cumulus over the far range at
    their own heights, a torn streak along the peaks, a high frayed wisp; the sky over the col open."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.62, 0.5))
    skies.streaks(sky, -280, ((-180, 200, 7, 1), (700, 190, 7, 3), (1260, 240, 8, 5)))
    for (x, base, w, h, seed, peaks) in ((-80, -318, 150, 34, 441, [(-0.2, 1.0, 0.4), (0.35, 0.62, 0.3)]),
                                         (980, -300, 96, 22, 442, [(0.1, 1.0, 0.45)]),
                                         (1330, -326, 170, 40, 443, [(-0.15, 1.0, 0.4), (0.32, 0.7, 0.3)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    sky.wisp(1040, -480, 440, 20, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=444, n=5, torn=0.45)
    sky.wisp(-120, -520, 320, 16, (0xF6F7F4, 0xECEFF0, 0xDCE2E8), seed=445, n=4, torn=0.5)
    return sp.over_under(arr, sky.buf)


def gv_far(st, P):
    pt = Parts()
    rnd = random.Random(23)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the valley as one ground sheet (the range, the horns, the walls, the shoulders, the hanging valley, the floor)
    grk, gsw = pt.g(hz(GV["range"], 0.06), outline=0.0), pt.g(GV["snow"], outline=0.0)
    kit.terrain_split((grk, gsw), -320, 1520, 160, 900, _gv_far_z, _gv_far_pick, step_x=4.0, step_y=4.0, skirt=60.0)
    G = kit.Ground(grk, gsw)
    # 2. the glacier: a river of ice born in the col's snowfield, down an icefall, winding to its snout (round 3)
    rows = GV_ROWS
    kit.loft(pt.g(GV["ice"], finish="gloss", outline=0.5), rows, nu=22, thick=16)
    nr = len(rows) - 1
    # snow lying on the basin (the accumulation zone), thinning out down the icefall
    gsn = pt.g(GV["snow"], outline=0.0)
    for k in range(60):
        t = nr - 0.02 - 3.2 * rnd.random() ** 1.5
        u = rnd.uniform(-0.94, 0.94)
        p_ = kit.loft_point(rows, t, u)
        gsn.blob((p_[0], p_[1] - 0.6, p_[2] + 0.8), (rnd.uniform(12, 26), 7, 1.4), p=2.2, cuts=2)
    # crevasses: chevrons across the flow, bowing downstream, each a few long cracks: a dark gap with the
    # lit blue far wall just above it. Three chevrons on the tongue, dense broken ones in the icefall
    # (rows 4-6.5) and one bergschrund under the col that bows the other way.
    gcd, gcw = pt.g(GV["crevasse"], outline=0.0, highlight=False), pt.g(GV["ice_deep"], outline=0.0, highlight=False)
    gcl = pt.g(GV["snow"], outline=0.0, highlight=False)

    def crack_arc(t0, bow, n, u_lo=-0.86, u_hi=0.86, w=1.2, fill=0.86, r=rnd, lip=False, wave=0.0, steps=8):
        """n cracks along one chevron. lip: a lit lip along each crack's near (downhill) edge, where the ice breaks
        and catches the light (job 2, nit 2); wave: a gentle S along the crack, so a long one reads curved."""
        span = (u_hi - u_lo) / n
        for k in range(n):
            u0 = u_lo + k * span + r.uniform(0.0, 0.1) * span
            u1 = u0 + span * r.uniform(fill - 0.1, fill)
            gap, wall, rim = [], [], []
            for q in range(steps + 1):
                u = u0 + (u1 - u0) * q / steps
                t = t0 + bow * (u * u - 0.5) + wave * math.sin(math.pi * (u - u0) / max(1e-6, u1 - u0) * 2.0)
                a = kit.loft_point(rows, max(0.02, t), u)
                b = kit.loft_point(rows, max(0.02, t + 0.07), u)
                c = kit.loft_point(rows, max(0.02, t - 0.05), u)
                gap.append((a[0], a[1] - 0.8, a[2] + 0.9))
                wall.append((b[0], b[1] - 0.8, b[2] + 0.9))
                rim.append((c[0], c[1] - 1.0, c[2] + 1.1))
            for q in range(steps):
                s = 0.3 + 0.7 * math.sin(math.pi * (q + 0.5) / steps)
                gcw.capsule(wall[q], wall[q + 1], w * 1.6 * s, w * 1.6 * s)
                gcd.capsule(gap[q], gap[q + 1], w * s, w * s)
                if lip:
                    gcl.capsule(rim[q], rim[q + 1], w * 0.75 * s, w * 0.75 * s)

    # world wave A part 2 (the audit's 5.2 Scenes note: the crevasse bands read as stripes): the chevrons' spacing,
    # bow, width and count vary by 20-35% from one to the next instead of repeating; they draw from their own random
    # stream, and the strip's stream skips the draws the even rows took, so everything after them is unchanged
    # Job 2 (the part 2 review's nit 2: the varied rows still read as rows of dashes): fewer, longer, curved crevasses,
    # six in place of twenty-four, each one long crack across part of the flow with a gentle S, a lit lip along its near
    # edge (the ice breaking into the light), the dark gap and the blue far wall above it
    crnd = random.Random(53)
    # (t0, bow, u from, u to, width, wave): staggered single cracks of uneven length on either side of the medial
    # moraine, so no two make a row
    for t0, bow, u_lo, u_hi, w, wave in ((1.1, 2.4, -0.88, 0.2, 1.7, 0.05), (1.95, 2.0, -0.12, 0.88, 1.4, -0.04),
                                         (3.05, 1.8, -0.84, 0.5, 1.5, 0.05), (4.65, 1.4, -0.5, 0.86, 1.3, -0.05),
                                         (5.6, 1.2, -0.86, 0.12, 1.25, 0.04), (6.35, 1.3, 0.05, 0.8, 1.0, 0.0)):
        crack_arc(t0, bow, 1, u_lo, u_hi, w=w, fill=0.96, r=crnd, lip=True, wave=wave, steps=16)
    for _ in range(2 * (3 * 2 + 3 + 4 + 3 + 4 + 3)):
        rnd.random()
    crack_arc(8.55, -0.6, 2, -0.74, 0.74, w=1.4, fill=0.92, lip=True)
    # a rock island (nunatak) in the basin and the medial moraine it trails down the ice to the snout
    gm, gm2 = pt.g(GV["rock_dk"], outline=0.3), pt.g(GV["rock"], outline=0.3)
    nt = kit.loft_point(rows, 7.7, 0.05)
    kit.peak(gm, gsn, nt[0], nt[1] + 2, nt[2] - 6, 15, 30, seed=77, snow=0.62, jag=0.24, squash=0.6)
    mpts = [kit.loft_point(rows, 7.5 - k * 7.35 / 30, 0.05) for k in range(31)]
    for k, (a, b) in enumerate(zip(mpts, mpts[1:])):
        gm2.capsule((a[0], a[1] - 0.8, a[2] + 0.9), (b[0], b[1] - 0.8, b[2] + 0.9), 1.6 + 2.6 * k / 30, 1.65 + 2.6 * k / 30)
    for k in range(26):
        t = rnd.uniform(0.25, 7.2)
        p_ = kit.loft_point(rows, t, 0.05 + rnd.uniform(-0.03, 0.03))
        rock(gm, (p_[0], p_[1] - 0.8, p_[2] + 1.6), (rnd.uniform(1.6, 2.8), 2.0, 1.4), seed=600 + k, jag=0.2)
    # lateral moraines: rubble banks along both edges
    for u in (-0.95, 0.95):
        pts = [kit.loft_point(rows, t * 0.25, u) for t in range(0, nr * 4 + 1)]
        for k, (p0, p1) in enumerate(zip(pts, pts[1:])):
            w = 3.2 - k * 0.04
            gm.capsule((p0[0], p0[1], p0[2] + 1.4), (p1[0], p1[1], p1[2] + 1.4), w, w - 0.04)
            if k % 2 == 0:
                rock(gm2, (p0[0] - u * 1.5, p0[1] - 1, p0[2] + 2.4), (w * 0.8, 3, w * 0.6), seed=640 + k + (u > 0) * 50, jag=0.24)
    # the snout: a broken ice cliff at the tongue's front (tall angular blocks of uneven width, height and
    # lean, a jagged top), the meltwater cave at its foot (a dark irregular mouth with a blue rim, blocks
    # hanging over it), its stream, fallen blocks
    gd = pt.g(GV["cave"], outline=0.0, highlight=False)
    CX = 406.0
    # (round 1 #3: a bead row of rounded blocks of one size) a broken ice cliff: blocks of very different widths and
    # heights, some leaning, each in three values (a blue shadow side, a lit top), dark-blue clefts between them where
    # the cliff behind shows, two fallen onto the moraine, the meltwater portal at its foot
    box(pt.g(GV["crevasse"], outline=0.0, highlight=False), (404, 338, 86), (88, 3, 24), p=6, cuts=1)
    srnd = random.Random(461)
    x = 404 - 89.0
    for k, (w, rise, roll) in enumerate(((28, 4, -3), (9, -10, 6), (17, 8, -2), (36, 14, 2), (11, -4, -8), (22, 6, 4), (7, -14, 9),
                                         (31, 10, -4), (14, -2, 5))):
        cx = x + w / 2
        u = (cx - 404) / 88
        top = 100 + 6 * (1 - u * u) + rise
        z0 = 72 if abs(cx - CX) < 16 else 62
        hh = top - z0
        col = (GV["serac"], GV["serac_dk"], GV["ice"])[(k * 2) % 3]
        _shard(pt, col, (cx, 331 + srnd.uniform(-2, 2), z0 + hh / 2), (w * 0.5 - 0.9, 9 + w * 0.08, hh / 2), yaw=srnd.uniform(-8, 8),
               roll=roll, seed=470 + k)
        srnd.uniform(0.8, 0.95)
        if w > 12:                                      # (the flat snow lids are gone: the draws are kept)
            srnd.uniform(-8, 8)
        x += w + srnd.uniform(1.2, 2.6)
    for (bx, by, w, h, roll, yaw) in ((338, 316, 16, 9, 64, 20), (472, 314, 11, 7, -58, -30)):        # fallen blocks
        _shard(pt, GV["serac_dk"], (bx, by, 64 + h * 0.4), (w * 0.5, 6, h * 0.5), yaw=yaw, roll=roll * 0.2, seed=int(bx), k=(1.12, 1.0, 0.72))
    mouth = [(-20, 0), (18, 0), (16, 5), (10, 9), (3, 11), (-5, 10), (-12, 8), (-18, 4)]
    gcw.slab([(CX + mx * 1.22, 62 + mz * 1.45) for mx, mz in mouth], 321.8, 1.6)
    gd.slab([(CX + mx, 62 + mz) for mx, mz in mouth], 321.4, 2.0)
    gwa = pt.g(0xA8C2CC, finish="gloss", outline=0.3)
    mw = [(CX, 320), (CX + 8, 306), (CX + 4, 292), (CX + 14, 276), (CX + 26, 262), (CX + 30, 246)]
    for (ax, ay), (bx, by) in zip(mw, mw[1:]):          # (item 56) the meltwater as one ribbon sunk in the snow (it was a chain of ovals)
        gwa.capsule((ax, ay, G.at(ax, ay, 62.0) - 1.4), (bx, by, G.at(bx, by, 62.0) - 1.4), 4.4, 4.0)
    gse = pt.g(GV["serac"], outline=0.5)
    for k in range(6):
        bx = 316 + k * 34 + rnd.uniform(-8, 8)
        if abs(bx - CX) < 22 or abs(bx - 338) < 14 or abs(bx - 472) < 14:
            rnd.uniform(6, 10), rnd.uniform(5, 8)
            continue
        rock(gse, (bx, 318, 62), (rnd.uniform(3, 7), 4, rnd.uniform(3, 5)), seed=380 + k, jag=0.3, p=2.2)
    for t, u in ((0.9, -0.42), (2.4, 0.36), (4.6, -0.24), (1.6, 0.62)):
        p_ = kit.loft_point(rows, t, u)
        st.amb("blink", "fx.p.star", (p_[0], p_[1], p_[2] + 4), period=2900, tint=0xF6FAFF, scale=0.6)
    # 3. the terminal moraine before the snout: rubble of its own sizes either side of the meltwater, sunk in the snow
    gmo, gmo2 = pt.g(GV["rock"], outline=0.4), pt.g(GV["rock_dk"], outline=0.4)
    for k, (x, y) in enumerate(kit.scatter(296, 520, 296, 316, 14, seed=361, clusters=5, gap=9)):
        if abs(x - 412) < 20:
            continue
        z = G.at(x, y, 62.0)
        r_ = rnd.uniform(4, 11)
        rock(gmo if k % 3 else gmo2, (x, y, z - r_ * 0.3), (r_, r_ * 0.8, r_ * 0.6), seed=360 + k, jag=0.22)
    # spruces on the valley floor in stands of their own sizes, clearings between (none before the snout)
    gsp, gsp2, gsn2, gtr = pt.g(GV["spruce"], outline=0.3), pt.g(GV["spruce_dk"], outline=0.3), pt.g(GV["snow"], outline=0.0), pt.g(GV["trunk"], outline=0.0)
    for i, (x, y) in enumerate(kit.scatter(-280, 1480, 262, 300, 70, seed=501, clusters=13, gap=8, spread=26)):
        if 250 < x < 580 or 760 < x < 900:
            continue
        z = G.z(x, y)
        if z is None or z > 80:
            continue
        h = rnd.uniform(22, 42)
        _snow_spruce(gsp if i % 3 else gsp2, gsn2, gtr, x, y, h, h * 0.26, seed=500 + i, z=z - 1, tiers=3)
    # 4. (S1 #1, ice from nowhere) the icefall drops from the lip of the hanging valley: its snowfield lies in the notch
    # between two buttresses and spills over the cliff in columns of ice of their own widths and lengths, icicles along
    # the lip either side, a frozen pool at the foot
    hx, hy, hz_ = GV_HANG
    gfw, gfw2 = pt.g(0xDCE8EE, finish="gloss", outline=0.5), pt.g(0xC4D8E2, finish="gloss", outline=0.4)
    gfw3 = pt.g(0xA9C6D4, finish="gloss", outline=0.4)
    frnd = random.Random(447)
    # (round 1 #4: six vertical pipes) the frozen sheet over the lip, fused, then columns of very different widths and
    # lengths fanning out as they drop, so the fall widens; a cone of fallen ice at its foot
    # (round 2 #3: a flat round lid on four fat tubes, a table on pipe legs) an uneven frozen sheet pouring over the notch's
    # edge, its lower rim ragged, breaking into many columns of very different widths, thin ones among thick, some
    # merging as they drop and some ending short, fanning out a little; no cap
    xs = [hx - 34 + 68 * q / 10 + frnd.uniform(-2.0, 2.0) * (0 < q < 10) for q in range(11)]
    top = [(x_, hy + 6, G.at(x_, hy + 6, hz_) - 0.5) for x_ in xs]
    mid = [(x_ + frnd.uniform(-1.5, 1.5), hy - 2.5, hz_ - 3.0 - frnd.uniform(0, 4) - 4 * (abs(x_ - hx) / 34) ** 2) for x_ in xs]
    bot = [(x_ + frnd.uniform(-2.0, 2.0), hy - 5.0, hz_ - 9.0 - frnd.uniform(0, 11) - 6 * (abs(x_ - hx) / 34) ** 2) for x_ in xs]
    verts = bot + mid + top
    n_ = len(xs)
    faces = [[r * n_ + q, r * n_ + q + 1, (r + 1) * n_ + q + 1, (r + 1) * n_ + q] for r in range(2) for q in range(n_ - 1)]
    kit.faceted(pt, 0xDCE8EE, verts, faces, outline=0.4, k=(1.06, 1.0, 0.86))
    L0 = hz_ - 66
    starts = []
    for q in range(n_ - 1):                              # one to three columns from each stretch of the rim
        for j in range(frnd.choice((1, 2, 2, 3))):
            u_ = frnd.uniform(0.1, 0.9)
            p0, p1 = bot[q], bot[q + 1]
            starts.append((p0[0] + (p1[0] - p0[0]) * u_, p0[2] + (p1[2] - p0[2]) * u_))
    ends = []
    for k, (sx_, sz_) in enumerate(starts):
        w = frnd.choice((0.9, 1.3, 1.8, 2.6, 3.4, 4.6, 5.8)) * frnd.uniform(0.85, 1.15)
        L = (sz_ - 66.0) * (frnd.choice((0.3, 0.5, 0.7, 0.9, 1.0, 1.0)) if w < 3 else frnd.uniform(0.75, 1.0))
        fan = (sx_ - hx) * 0.3
        merge = ends[-1] if (ends and frnd.random() < 0.28 and abs(ends[-1][0] - sx_) < 9 and ends[-1][1] > sz_ - L) else None
        pts = []
        for q in range(6):
            t_ = q / 5
            px = sx_ + fan * t_ + 1.2 * math.sin(t_ * 5 + k)
            pz = sz_ - L * t_
            if merge is not None:                        # it joins the column beside it part way down
                tm = min(1.0, t_ * 1.6)
                px = px + (merge[0] - px) * tm * tm
                pz = sz_ + (merge[1] - sz_) * tm
            pts.append((px, hy - 5.5 - 0.4 * (k % 3) - 0.08 * L * t_, pz))
        g_ = (gfw, gfw2, gfw3)[k % 3]
        for q in range(5):
            r0 = w * (1.0 - 0.55 * q / 5) * (1.0 + 0.18 * math.sin(q * 2.1 + k))
            r1 = w * (1.0 - 0.55 * (q + 1) / 5) * (1.0 + 0.18 * math.sin((q + 1) * 2.1 + k))
            g_.capsule(pts[q], pts[q + 1], r0, r1)
            if merge is not None and q >= 3:
                break
        if merge is None:
            ends.append((pts[3][0], pts[3][2]))
    for k in range(5):                                   # meltwater threads down the middle
        x_ = hx - 10 + k * 5 + frnd.uniform(-1, 1)
        gfw.capsule((x_, hy - 7.2, hz_ - 12), (x_ + frnd.uniform(-3, 3), hy - 7.2 - 0.1 * L0, 70), 0.5, 0.35)
    kit.icicles(gfw2, hx - 46, hx - 30, hy - 2, hz_ - 6, 30, seed=7)
    kit.icicles(gfw2, hx + 30, hx + 44, hy - 2, hz_ - 8, 26, seed=8)
    kit.note_fall((hx, hy - 4, hz_), (hx, hy + 124, G.at(hx, hy + 124, hz_)))          # fed by the notch's snowfield
    pz = G.at(hx, hy - 22, 66.0)
    gfw2.lathe([(0.01, 0), (34, 0), (24, 6), (12, 13), (4, 18), (0.01, 19)], (hx + 2, hy - 22, pz - 1.0), (hx + 2, hy - 22, pz + 18), segs=14,
               squash=(1.0, 0.45))
    for k, (ox, sz) in enumerate(((-30, 6), (26, 8), (40, 4.5))):
        _tilt_box(pt, 0xC4D8E2, (hx + ox, hy - 26, pz + sz * 0.4), (sz, sz * 0.8, sz * 0.7), yaw=frnd.uniform(-30, 30), roll=frnd.uniform(-20, 20),
                  taper=0.85, k=(1.12, 1.0, 0.72))
    st.amb("blink", "fx.p.star", (hx, hy - 6, 200), period=2900, tint=0xF6FAFF, scale=0.6)
    st.mark("glacier", "landmark", (300, 330, 100), (520, 740, 240))
    pt.flush(st)


def _gv_wall_shade(arr, depth, normals):
    """(round 1 #1) The valley walls in shade about two value steps down, cool; the snow on their ledges (faces turned
    up) kept bright, so the white tongue is framed by dark rock."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    cov = depth[..., 3] > 0.5
    ys = np.array([r[1] for r in GV_ROWS], np.float32)
    Yc = np.clip(Y, ys[0], ys[-1])
    fx = np.interp(Yc, ys, [r[0] for r in GV_ROWS])
    fz = np.interp(Yc, ys, [r[2] for r in GV_ROWS])
    hw = np.interp(Yc, ys, [r[3] for r in GV_ROWS])
    d = np.abs(X - fx) - hw
    reach = 110.0 + 70.0 * np.clip((Y - 560.0) / 240.0, 0, 1)
    k = cov & (Y > 300) & (Y < 830) & (d > 3.0) & (Z > fz + 3.0) & (Z > 80)
    w = np.clip((reach - d) / 30.0, 0, 1) * np.clip((d - 3.0) / 8.0, 0, 1) * np.clip((Y - 300.0) / 40.0, 0, 1)
    up = normals[..., 2]
    ledge = np.clip((up - 0.8) / 0.1, 0, 1)
    m = (w * (1.0 - ledge) * k)[..., None]
    out = arr.copy()
    shade = np.array([0x3A / 255.0, 0x44 / 255.0, 0x54 / 255.0], np.float32)
    out[..., :3] = out[..., :3] * (1.0 - 0.42 * m) + shade * 0.42 * m * 0.55
    sn = (w * ledge * k * 0.85)[..., None]
    snow = np.array([0xE4 / 255.0, 0xEA / 255.0, 0xEE / 255.0], np.float32)
    out[..., :3] = out[..., :3] * (1.0 - sn) + snow * sn
    return out


def _gv_rock(arr, depth, normals):
    """(round 2 #1: smooth grey gradients, snow in round sticker patches, pale diagonal streaks) the range's rock and snow
    painted per pixel, so nothing follows the terrain's quads: the rock in three values by where it faces, ribs and
    couloirs running down the faces as dark V-clefts with a lit edge (the sun is on the left, so a cleft's right wall
    catches it), snow filling the couloirs' lower reaches and lying in thin broken streaks along the strata's ledges; on
    the gentler peaks a snowfield whose lower edge runs down the couloirs and is held back on the ribs. The twin horns
    are too steep to hold a snowfield. The ice, the col's snowfield, the hanging valley's snowfield, the valley floor and
    everything standing on it are left as they are."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    cov = depth[..., 3] > 0.5
    ys = np.array([r[1] for r in GV_ROWS], np.float32)
    Yc = np.clip(Y, ys[0], ys[-1])
    fx = np.interp(Yc, ys, [r[0] for r in GV_ROWS])
    hw = np.interp(Yc, ys, [r[3] for r in GV_ROWS])
    d = np.abs(X - fx) - hw
    hx, hy, hz = GV_HANG
    m = cov & (Z > 86.0) & (Y > 300.0) & (d > 4.0) & ~((Y < 352.0) & (Z < 136.0))           # not the snout's blocks
    m &= ~((np.abs(X - hx) < 60.0) & (Y < hy + 4.0))                                         # the icefall and its icicles

    def hsh(a, b):
        v = np.sin(a * 12.9898 + b * 78.233) * 43758.5453
        return v - np.floor(v)

    def blur(v, r=5):
        c = np.cumsum(np.pad(v, ((r + 1, r), (0, 0)), mode="edge"), axis=0)
        v = (c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)
        c = np.cumsum(np.pad(v, ((0, 0), (r + 1, r)), mode="edge"), axis=1)
        return (c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)

    # (the terrain's quads face in steps, so a band edge on the raw normals ran in straight vertical strips) the light
    # from normals smoothed over a few pixels
    nx, ny, nz = (blur(normals[..., i]) for i in range(3))
    lit = -0.62 * nx - 0.3 * ny + 0.72 * nz
    rock_lt, rock_md, rock_dk = (np.array([(c >> 16) / 255.0, ((c >> 8) & 255) / 255.0, (c & 255) / 255.0], np.float32)
                                 for c in (0x949CA8, 0x747D8A, 0x525B68))
    snow_lt, snow_dk = (np.array([(c >> 16) / 255.0, ((c >> 8) & 255) / 255.0, (c & 255) / 255.0], np.float32) for c in (0xE9EEF2, 0xBCC8D6))
    b1 = np.clip((lit - 0.42) / 0.05, 0, 1)[..., None]
    b2 = np.clip((lit - 0.7) / 0.05, 0, 1)[..., None]
    rock = rock_dk * (1 - b1) + rock_md * b1
    rock = rock * (1 - b2) + rock_lt * b2
    # the horns' inner faces along the ice a step darker, so the white tongue stays the strongest contrast
    inner = (np.clip((150.0 - d) / 60.0, 0, 1) * np.clip((X - 120.0) / 40.0, 0, 1) * np.clip((740.0 - X) / 40.0, 0, 1))[..., None]
    rock = rock * (1.0 - 0.14 * inner)
    # couloirs: down the fall line (about constant x seen from the valley), wandering, of their own widths and lengths
    a = X + 6.0 * np.sin(Z * 0.03 + X * 0.011)
    P = 38.0
    cell = np.floor(a / P)
    c = (cell + 0.2 + 0.6 * hsh(cell, 3.1)) * P
    w = 2.6 + 4.0 * hsh(cell, 7.7)
    zt = 150.0 + 210.0 * hsh(cell, 5.3)
    zb = zt - 60.0 - 120.0 * hsh(cell, 9.1)
    on = (hsh(cell, 1.9) < 0.62) & (Z < zt) & (Z > zb)
    taper = np.clip((zt - Z) / 22.0, 0, 1) * np.clip((Z - zb) / 14.0, 0, 1)
    t = (a - c) / (w * (0.5 + 0.5 * taper) + 1e-3)
    inside = on & (np.abs(t) < 1.0)
    dark = inside & (t < 0.42)
    edge = inside & (t >= 0.42)
    fill = inside & (np.abs(t) < 0.5) & (Z < zb + (zt - zb) * 0.4) & (hsh(np.floor(Z / 7.0), cell) > 0.4)
    # strata ledges: thin broken streaks along the contours, a dark line under each
    horn = np.clip(1.0 - np.minimum(np.abs(X - 236.0), np.abs(X - 600.0)) / 120.0, 0, 1)
    sz = (Z + 0.06 * X) / 26.0                          # strata dipping gently to the left, straight
    fr = sz - np.floor(sz)
    seg = hsh(np.floor(sz), np.floor((X + 17.0 * np.floor(sz)) / 30.0))
    ledge = (fr < 0.07) & (seg > 0.8) & (nz > 0.25) & (horn > 0.25) & ~inside
    under = (fr >= 0.07) & (fr < 0.12) & (seg > 0.8) & (nz > 0.25) & (horn > 0.25) & ~inside
    # the snowfield on the gentler peaks (none on the horns, whose faces are too steep), its edge down the couloirs
    line = 158.0 + 18.0 * np.sin(X * 0.011 + 1.3) + 10.0 * np.sin(X * 0.029) + 260.0 * horn
    line = line + 9.0 * np.sin(X * 0.09 + 0.6 * np.sin(X * 0.023)) - np.where(inside, 12.0 * (1.0 - np.abs(t)), 0.0)
    field = (Z > line) & (nz > 0.5)
    out = arr.copy()
    col = rock.copy()
    col = np.where(dark[..., None], rock_dk * 0.86, col)
    col = np.where(edge[..., None], rock_lt * 1.04, col)
    col = np.where(under[..., None], rock_dk * 0.92, col)
    snow = snow_dk + (snow_lt - snow_dk) * np.clip((lit[..., None] - 0.45) / 0.12, 0, 1)
    sn = fill | ledge | field
    col = np.where(sn[..., None], snow, col)
    out[..., :3] = np.where(m[..., None], np.clip(col, 0, 1), out[..., :3])
    return out


def gv_far_paint(arr, f, depth, normals):
    """(item 56) The valley lit from the sun high on the left: the walls' right-facing sides in a cool shade, the ice and
    the snowfields bright; a cloud's shade over the right shoulder."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.12, ks=0.3, shade=0x2E3A4C)
    arr = _gv_wall_shade(arr, depth, normals)
    arr = _gv_rock(arr, depth, normals)
    return skypaint.ground_light(arr, f, shadows=[(1240, 420, 420, 200)], lights=[(420, 360, 420, 160)], top=150, bottom=900,
                                 shade=0x3A4656, sun=0xFFF6E8, ks=0.24, kl=0.1, seed=449, depth=depth)


gv_far_paint.wants_depth = True
gv_far_paint.wants_normals = True


def _gv_bank_z(x, y):
    """The snow bank: about 30 at the lane's edge rising to 40 behind, long low drifts."""
    t = _sm_ss(0, 80, y)
    return 30.0 + 10.0 * t + 2.6 * _wave(x, 451) * t + 1.2 * _wave(x * 2.7 + y, 452)


def gv_mid(st, P):
    pt = Parts()
    rnd = random.Random(31)
    # (item 56: a row of snow cushions) the snow bank as one ground sheet, its drifts shaded where they dip
    g, g2 = pt.g(GV["snow_bank"], outline=0.0), pt.g(GV["snow_sh"], outline=0.0)
    kit.terrain_split((g, g2), -320, 1520, -10, 220, _gv_bank_z, lambda x, y: 1 if _wave(x * 1.4 + y * 2.0, 453) > 0.5 else 0,
                      step_x=6.0, step_y=5.0, skirt=40.0)
    G = kit.Ground(g, g2)
    gz = lambda x, y: G.z(x, y)  # noqa: E731
    # rocks showing through the snow, sunk, a few
    gr = pt.g(GV["rock_dk"], outline=0.5)
    for i, (x, y) in enumerate(kit.scatter(-240, 1440, 30, 56, 9, seed=900, clusters=6, gap=30)):
        r_ = rnd.uniform(6, 12)
        rock(gr, (x, y, gz(x, y) - r_ * 0.35), (r_, r_ * 0.6, r_ * 0.6), seed=900 + i, jag=0.2)
    # ice boulders, sunk
    gi = pt.g(GV["ice"], finish="gloss", outline=0.5)
    for i, (x, y, s) in enumerate(((330, 46, 1.0), (590, 40, 0.8), (1060, 44, 1.0), (1240, 48, 1.2))):
        z = gz(x, y)
        rock(gi, (x, y, z + 4 * s), (15 * s, 11 * s, 13 * s), seed=950 + i, jag=0.12, p=2.0)
        st.amb("blink", "fx.p.star", (x - 4, y - 6, z + 20 * s), period=3400, tint=0xF6FAFF, scale=0.5)
    # spruces in stands of their own heights, a clearing for the camp
    gsp, gsp2, gsn, gtr = pt.g(GV["spruce"], outline=0.5), pt.g(GV["spruce_dk"], outline=0.5), pt.g(GV["snow"], outline=0.4), \
        pt.g(GV["trunk"], outline=0.4)
    for i, (x, y, h) in enumerate(((-250, 66, 150), (-214, 80, 112), (-282, 76, 104),
                                   (1110, 72, 142), (1150, 84, 186), (1196, 66, 110), (1384, 70, 162), (1430, 82, 118))):
        _snow_spruce(gsp if i % 2 else gsp2, gsn, gtr, x, y, h, h * 0.22, seed=700 + i, z=gz(x, y) - 2, tiers=4)
    # the near piece: one big spruce at the bank's front on the left, an ice boulder at its foot
    _snow_spruce(gsp2, gsn, gtr, -150, 40, 226, 54, seed=760, z=gz(-150, 40) - 2, tiers=5)
    st.mark("big spruce", "near", (-208, 20, 30), (-88, 60, 260))
    rock(pt.g(GV["ice"], finish="gloss", outline=0.5), (-96, 34, gz(-96, 34) + 4), (18, 13, 15), seed=961, jag=0.12, p=2.0)
    rock(pt.g(GV["rock_dk"], outline=0.5), (-116, 30, gz(-116, 30) - 2), (14, 10, 8), seed=962, jag=0.2)
    # a dark rock ledge breaking the bank's front under the camp, and the meltwater channel from the cave, one ribbon
    grl = pt.g(GV["rock_dk"], outline=0.5)
    for k, (x, rx, rz) in enumerate(((330, 40, 9), (392, 26, 7), (446, 34, 10), (520, 22, 6))):
        rock(grl, (x, 26, gz(x, 26) - rz * 0.4), (rx, 10, rz), seed=970 + k, jag=0.16, p=2.4)
    gch = pt.g(GV["ice_deep"], finish="gloss", outline=0.3)
    ch = ((936, 30), (910, 35), (876, 38), (840, 34), (806, 30), (772, 28))
    for (ax, ay), (bx, by) in zip(ch, ch[1:]):
        gch.capsule((ax, ay, gz(ax, ay) - 1.6), (bx, by, gz(bx, by) - 1.6), 4.2, 4.0)
    # the hunters' camp (x -70 to 130; round 1 #6: it stood in front of the snout) left of the glacier, so the snout is
    # clear at every pan and in the opening view: a mammoth-tusk arch, a drying rack, three hide tents, the fire
    for i, (x, y, r, h, s, c) in enumerate(((-10, 74, 28, 70, 1, GV["hide"]), (82, 80, 24, 60, 2, GV["hide_dk"]), (114, 64, 18, 46, 3, GV["hide_lt"]))):
        door = kit.hide_tent(pt, x, y, gz(x, y) - 1, r, h, hide=c, seed=s, yaw=s * 17)
        st.light(door, 5)
        st.mark(f"tent {i + 1}", "near", (x - r, y - r, gz(x, y)), (x + r, y + r, gz(x, y) + h))
    kit.drying_rack(pt, 40, 82, gz(40, 82) - 1, 44, 50)
    gb = pt.g(GV["bone"], outline=0.5)
    AX = -66
    az0 = gz(AX, 48) - 2
    for side in (-1, 1):
        pts = [(AX + side * 26, 0), (AX + side * 30, 30), (AX + side * 22, 58), (AX + side * 6, 70)]
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            gb.capsule((ax, 48, az0 + az), (bx, 48, az0 + bz), 6.0 - az * 0.045, 5.2 - bz * 0.045)
    rock(pt.g(GV["bone"], outline=0.5), (AX, 50, az0 + 6), (8, 6, 7), seed=66, jag=0.1)
    st.mark("tusk arch", "near", (AX - 34, 42, az0), (AX + 34, 54, az0 + 76))
    fx_, fy, fz = GV_FIRE
    gst = pt.g(GV["stone"], outline=0.4)
    for k, a in enumerate((0.1, 0.8, 1.5, 2.3, 3.0, 3.8, 4.6, 5.5)):
        r_ = rnd.uniform(2.6, 4.2)
        rock(gst, (fx_ + math.cos(a) * 11, fy + math.sin(a) * 5, fz + 0.8), (r_, r_ * 0.8, r_ * 0.7), seed=80 + k, jag=0.15)
    gl = pt.g(GV["ember"], outline=0.3)
    gl.capsule((fx_ - 8, fy - 1, fz + 2), (fx_ + 8, fy + 1, fz + 4), 1.8)
    gl.capsule((fx_ - 7, fy + 2, fz + 4), (fx_ + 7, fy - 2, fz + 2), 1.8)
    kit.firewood(pt.g(GV["wood"], outline=0.4), fx_ + 30, fy - 4, fz, n=4, L=16, r=1.5, seed=4)
    st.light((fx_, fy, fz + 8), 10)
    st.amb("emit", "fx.p.smoke", (fx_, fy, fz + 30), rate=0.7, speed=10, scale=1.0, tint=0xE8EAEC, alpha=0.38, life=2800)
    # the ice cave (x 950; round 1 #5: a smooth dome, a rock igloo) a low faceted outcrop of jointed blocks with a ragged
    # top, snow on its upper surfaces only, the dark cave mouth in its front face with icicles, blue blocks by it
    z0 = gz(950, 60) - 4
    for (cx, cy, rx, ry, h, sd) in ((946, 86, 34, 14, 70, 4), (902, 64, 22, 16, 36, 2), (1000, 66, 26, 18, 46, 3), (952, 64, 40, 22, 58, 1)):
        _crag(pt, GV["rock"] if sd % 2 else GV["rock_dk"], GV["snow"], cx, cy, z0, rx, ry, h, seed=980 + sd)
    gj = pt.g(GV["rock_dk"], outline=0.0, highlight=False)
    for (jx, jz0, jz1) in ((926, 8, 30), (978, 6, 40), (1008, 10, 34), (944, 40, 58)):          # joints down the front faces
        gj.capsule((jx, 42.5, z0 + jz0), (jx + 2, 42.5, z0 + jz1), 0.9, 0.6)
    gcv = pt.g(GV["cave"], outline=0.0, highlight=False)
    mouth = [(-22, 0), (21, 0), (19, 8), (14, 15), (6, 19), (-4, 19), (-12, 16), (-19, 9)]
    gcv.slab([(952 + mx, z0 + 2 + mz) for mx, mz in mouth], 42.0, 1.2)
    kit.icicles(pt.g(0xDCE8EE, finish="gloss", outline=0.3), 938, 966, 41, z0 + 21, 10, seed=5)
    gib = pt.g(GV["serac"], finish="gloss", outline=0.5)
    for k, (x, sz) in enumerate(((898, 8), (914, 5), (1012, 7))):
        box(gib, (x, 22, gz(x, 22) + sz * 0.5), (sz, sz * 0.8, sz), p=6.0, cuts=1, rot=(0, rnd.uniform(-16, 16), rnd.uniform(-30, 30)))
    st.light((952, 40, z0 + 10), 6)
    st.mark("ice cave", "near", (884, 40, z0), (1018, 96, z0 + 78))
    pt.flush(st)


def gv_mid_paint(arr, f, normals):
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.1, ks=0.26, shade=0x2E3A4C)
    return skypaint.ground_light(arr, f, shadows=[(-60, 0, 420, 0), (1300, 0, 380, 0)], columns=True, ks=0.2, seed=455)


gv_mid_paint.wants_normals = True


def _flame(rig):
    """The camp fire: four licking shapes, one hidden joint per frame (glow, no outline)."""
    for f, (h, lean) in enumerate([(1.0, 0.0), (1.16, 1.4), (0.9, -1.2), (1.08, 0.6)]):
        j = rig.joint(f"f{f}", "all", (0, 0, 0), hidden=True)
        rig.part(j, Geo().blob((0, 0, 9.4 * h), (7.4, 4.3, 10.2 * h), p=2.0, taper=(1.0, 0.18), shift=(lean * 0.12, 0)), glow="#FFC77E", outline=0)
        rig.part(j, Geo().blob((0, -1.9, 7.6 * h), (4.3, 2.7, 7.0 * h), p=2.0, taper=(1.0, 0.22), shift=(lean * 0.1, 0)), glow="#FFE7B4", outline=0)
        rig.part(j, Geo().blob((0.5 * lean, -3.2, 4.8), (2.2, 1.6, 4.0), p=2.0, taper=(1.0, 0.3)), glow="#FFF7E2", outline=0)


def gv_props():
    fire = _scr((GV_FIRE[0], GV_FIRE[1], GV_FIRE[2] + 3), GV_MID_E)
    eagle = fauna.bird_v(body="#6E5C50", wing="#4E4038", tip="#3A2F28", span=34, size=1.3)   # world wave A part 2
    cx, cy = GV_EAGLE
    ring = [[i * 3, round(cx + 96 * math.cos(math.pi * i / 3)), round(cy + 20 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("mam", "far", fauna.mammoth(size=1.25), [fauna.walk4_pose(f) for f in range(4)], (100, 52, 3), GV_HERD_Y),
        Prop("calf", "far", fauna.mammoth(size=0.85, fur="#7A6050"), [fauna.walk4_pose(f) for f in range(4)], (72, 38, 3), GV_HERD_Y),
        Prop("eagle", "far", eagle, [fauna.bird_v_pose(f) for f in range(5)], (60, 30, 30), GV_EAGLE[1]),
        Prop("flame", "mid", _flame, [{f"f{f}": {"show": True}} for f in range(4)], (22, 30, 2), fire[1], outline=False),
    ]
    sprites = [
        {"kind": "path", "layer": "far", "fps": 4, "periodS": 90, "keys": [[0, -340, GV_HERD_Y, 1], [90, 1560, GV_HERD_Y, 1]],
         "group": [{"frames": [f"mam_{i}" for i in range(4)], "dx": 0, "dy": 0},
                   {"frames": [f"calf_{i}" for i in range(4)], "dx": -50, "dy": 1, "phase": 1},
                   {"frames": [f"mam_{i}" for i in range(4)], "dx": -104, "dy": -1, "phase": 2}]},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 18, "keys": ring,
         "group": [{"frames": ["eagle_4", "eagle_4", "eagle_4", "eagle_4", "eagle_0", "eagle_1", "eagle_2", "eagle_3"]}]},
        {"kind": "loop", "layer": "mid", "frames": [f"flame_{i}" for i in range(4)], "fps": 9, "at": fire},
    ]
    return plist, sprites


# -- Sabre Savanna (round 3; Epic, Wardrobe Crate) ---------------------------------------------------
SS_PAL = dict(skyTop=0xA8B8C4, skyBottom=0xF0E2C4, light=0xFFF2D8, far=0xB4A07E, mid=0xA89466, near=0x8A7A52)
SS = dict(
    grass=0xC9B37A, grass_dk=0xAE9A62, grass_lt=0xD8C690, straw=0xC2AC72, sand=0xD2C29C, sandstone=0xA8826A, sandstone_dk=0x8E6C58,
    sandstone_lt=0xBC9A80, rock=0x9A8670, rock_dk=0x7E6C5A, acacia=0x6E8A44, acacia_dk=0x5A7438, bark=0x6A5646, termite=0xB0906C,
    termite_dk=0x96785A, water=0x9AB0AC, water_hi=0xC8D6D2, mud=0x8E7A5E, hide=0xA88A6A, bone=0xE6DCC6, ember=0x5A4038,
    bark_lt=0x8E7C6A,
)
# (item 56: no bare sun disc, no runtime clouds) the sky is painted (ss_sky): a low sun sunk in the dust haze over the
# plain, behind a torn streak; the runtime sun stays a sun for the sky themes but above every frame's top
SS_SKY = {"top": "#A8B8C4", "bottom": "#F0E2C4", "horizon": "#F6E8CC", "cloudTint": "#FAF2E2", "celestial": "sun",
          "sunAt": [-200, -800, 44], "clouds": 0.0, "smog": 0.14}
SS_FAR_E = math.radians(8.0)
SS_MID_E = math.radians(12.0)
SS_ARCH = (470.0, 420.0, 36.0)       # the arch (far): x, y, the plain's level under it
SS_POND = (340.0, 84.0, 41.0, 118.0, 30.0)   # the watering hole (mid): x, y, z, rx, ry
SS_CAT = (700.0, 92.0, 84.0)         # the sabre-tooth's rock top (mid)
SS_DEVIL_Y = -96.0                   # the dust devil's foot on the plain (far, screen lu)
SS_DEER_Y = -46.0                    # the giant deer's walk along the bank (mid, screen lu)


def _ss_scarp_z(x, y):
    """(item 56: the plateau was a row of stacked slabs) the escarpment on the horizon as one ground sheet: a table top
    whose edge wanders and breaks into bays and a gap (x 700-1000, under the moons), a cliff band over a talus slope, a
    lone butte standing off it."""
    gap = _sm_ss(640, 720, x) * (1.0 - _sm_ss(980, 1060, x))
    top = 118 + 20 * _wave(x, 461) - 90 * gap
    edge = 1500 - 30 * _wave(x * 0.9, 462, ((0.02, 1.0), (0.05, 0.4)))
    cliff = _sm_ss(edge - 18, edge, y)
    talus = (top * 0.45) * _sm_ss(edge - 90, edge - 14, y)
    z = -40 + max(talus, (top + 40) * cliff * (1.0 - gap * 0.0)) * 1.0
    # (round 1 nit: the butte read as a drum) an irregular plan, a caprock whose rim is broken by bites, a wide talus apron
    u, w_ = (x - 860) / 50.0, (y - 1440) / 30.0
    ang = math.atan2(w_, u)
    bt = (u * u + w_ * w_) / (1.0 + 0.14 * math.sin(3 * ang + 1.2) + 0.08 * math.sin(7 * ang)) ** 2
    if bt < 1.6:
        cap = 104.0 - (16.0 if bt > 0.22 and math.sin(5 * ang + 0.4) > 0.5 else 0.0)
        z = max(z, -40 + 60 * max(0.0, 1 - bt / 1.6) ** 1.3 + cap * _sm_ss(0.46, 0.38, bt))
    return z


def ss_back(st, P):
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2, gt = pt.g(hz(SS["sandstone"], 0.4), outline=0.0), pt.g(hz(SS["sandstone_dk"], 0.38), outline=0.0), pt.g(hz(SS["grass_dk"], 0.4), outline=0.0)

    def pick(x, y):
        z = _ss_scarp_z(x, y)
        dz = abs(_ss_scarp_z(x, y + 3) - _ss_scarp_z(x, y - 3)) / 6.0
        if dz > 2.0:
            return 1 if (z + 4 * _wave(x * 0.5, 463)) % 46 < 15 else 0      # the cliff band, its beds lying level
        return 2 if z > 60 else 0
    kit.terrain_split((g, g2, gt), -320, 1520, 1300, 1600, _ss_scarp_z, pick, step_x=3.0, step_y=3.0, skirt=30.0)
    pt.flush(st)


def ss_back_paint(arr, f, normals):
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.08, ks=0.18)
    return ss_sky(arr, f)


ss_back_paint.wants_normals = True


def ss_sky(arr, f):
    """Sabre Savanna: a big warm dry-season sky; the sun low on the left, sunk in the dust haze, a torn streak across it;
    a line of small fair-weather cumulus far over the plain, their bases at their own heights and smaller toward the
    horizon; a high mare's tail."""
    from world.scenes import skies
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.75, 0.4, 0.5))
    sky.disc(150, -268, 22, 0xFFF2D6, halo=2.6, halo_color=0xFFE8C0, halo_alpha=0.16)      # setting behind the escarpment
    sky.wisp(170, -272, 300, 9, (0xF8EEDC, 0xEEE0C8, 0xE0CCAE), seed=471, n=5, torn=0.5)
    skies.streaks(sky, -232, ((-200, 210, 6, 1), (520, 190, 6, 2), (1200, 230, 7, 3)), tones=(0xF8EEDC, 0xF0E4CE, 0xE2D2B8))
    for (x, base, w, h, seed, peaks) in ((620, -262, 90, 20, 472, [(0.1, 1.0, 0.45)]), (900, -272, 120, 26, 473, [(-0.2, 1.0, 0.4), (0.3, 0.6, 0.3)]),
                                         (1260, -284, 160, 34, 474, [(-0.15, 1.0, 0.4), (0.32, 0.66, 0.3)])):
        skies.cu(sky, x, base, w, h, peaks, seed, (0xFFF8EE, 0xF4ECDE, 0xE2D6C4, 0xD6C8B4))
    sky.wisp(980, -470, 480, 16, (0xFAF4EA, 0xF0E8DA, 0xE4D8C6), seed=475, n=5, torn=0.45)
    return sp.over_under(arr, sky.buf)


def _hoodoo(pt, x, y, z, h, seed=0):
    """(item 56, the audit: a banded drum) a hoodoo: a soft-rock pillar of its own girths narrowing upward, leaning a
    little, under a wider hard cap rock that overhangs it; a talus skirt round its foot."""
    rnd = random.Random(seed)
    gs, gs2, gc = pt.g(SS["sandstone"], outline=0.45), pt.g(SS["sandstone_lt"], outline=0.4), pt.g(SS["sandstone_dk"], outline=0.45)
    prof = [(0.01, 0)]
    for k, t in enumerate((0.0, 0.14, 0.3, 0.46, 0.6, 0.74, 0.86, 0.94)):
        r = 15 * (1 - t * 0.62) * rnd.uniform(0.86, 1.1) + (2.4 if k in (2, 5) else 0)   # softer beds weather back, harder ones stand out
        prof.append((r, t * h))
    prof.append((0.01, h * 0.95))
    gs.lathe(prof, (x, y, z - 4), (x + 3, y, z + h - 4), segs=11)
    rock(gc, (x + 4, y, z + h), (13, 10, 6), seed=seed + 1, jag=0.14, p=2.6)
    rock(gs2, (x + 5, y - 1, z + h - 5), (10, 8, 3), seed=seed + 2, jag=0.2, p=2.2)
    for k in range(5):
        a = rnd.uniform(-2.6, -0.5)
        rr = rnd.uniform(3, 6)
        rock(gs2 if k % 2 else gc, (x + math.cos(a) * 22, y + math.sin(a) * 10, z - rr * 0.3), (rr, rr * 0.8, rr * 0.6), seed=seed + 10 + k, jag=0.24)


def _arch(pt, x, y, z):
    """(item 56, the audit: an arch on a pedestal, a horseshoe of one thickness) the eroded remnant of a sandstone fin:
    two thick legs that widen into the plain in buttresses of fallen rock, a thinner span, the strata running through
    both legs at the same heights, rubble at its feet. `z` is the plain's level. Returns the span's top point."""
    gs, gs2, gs3 = pt.g(SS["sandstone"], outline=0.5), pt.g(SS["sandstone_dk"], outline=0.4), pt.g(SS["sandstone_lt"], outline=0.0)
    zt = z - 2
    pts, radii = [], []
    for k in range(25):
        s = k / 24
        a = math.pi * s
        pts.append((x - 100 * math.cos(a) + 8 * math.sin(2 * a), y - 6, zt + 150 * math.sin(a) ** 0.72))
        radii.append(11.0 + 30 * (1 - math.sin(a)) ** 1.6 + (5 if s > 0.5 else 0) * (1 - math.sin(a)))
    from world.common import _jitter
    n0 = kit.sweep(gs, pts, radii, squash=1.25, segs=16)
    _jitter(gs, n0, (x, y - 6, zt + 70), 0.1, 77, 0.09)
    for k, (f0, f1) in enumerate(((0.12, 0.2), (0.42, 0.48), (0.72, 0.78))):
        tmp = Geo()
        n1 = kit.sweep(tmp, pts, [r * 1.04 for r in radii], squash=1.25, segs=16)
        _jitter(tmp, n1, (x, y - 6, zt + 70), 0.1, 77, 0.09)
        tmp.clip((x, y, zt + 150 * f0), (0.0, 0.0, -1.0))
        tmp.clip((x, y, zt + 150 * f1), (0.0, 0.0, 1.0))
        kit._merge(gs2 if k % 2 else gs3, tmp)
    # the legs' feet spread into the plain in heaps of fallen blocks; rubble scattered further out
    rnd = random.Random(478)
    for side in (-1, 1):
        lx = x + side * 100
        rock(gs2, (lx + side * 8, y - 4, z - 6), (46, 26, 22), seed=480 + side, jag=0.18, p=2.4)
        for k in range(6):
            rr = rnd.uniform(4, 9)
            rock(gs if k % 2 else gs2, (lx + side * rnd.uniform(20, 70), y + rnd.uniform(-24, 0), z - rr * 0.35), (rr, rr * 0.8, rr * 0.7),
                 seed=490 + k + (side > 0) * 10, jag=0.24)
    return (x, y, zt + 158)


SS_LEAF_LT = 0x7E9852       # the umbrella thorn's sunlit top


def _thorn(pt, x, y, z, h, seed=0, w=1.0, young=False, outline=0.4):
    """(round 1 #1: crowns of two or three stacked lens pads) an umbrella thorn: the trunk forks low into zigzag limbs
    that fan up and out; the crown a flat, thin, layered canopy of many small clumps, its rim scalloped and broken (sky
    shows near the edges), the darkest value only on its underside, its sunlit top paler. A young tree is spindly and
    sparse."""
    rnd = random.Random(seed)
    gb = pt.g(SS["bark"], outline=outline)
    gu, gm, gt = pt.g(SS["acacia_dk"], outline=outline * 0.6), pt.g(SS["acacia"], outline=0.0), pt.g(SS_LEAF_LT, outline=0.0)
    W = h * (0.62 if not young else 0.4) * w
    zc = z + h * rnd.uniform(0.76, 0.84)
    lean = rnd.uniform(-0.1, 0.1) * h
    fork = (x + lean * 0.5, y, z + h * rnd.uniform(0.16, 0.28))
    rt = max(0.6, h * (0.04 if not young else 0.022))
    gb.capsule((x, y, z - 1), fork, rt, rt * 0.82)
    n = rnd.choice((4, 5)) if not young else 2
    for k in range(n):
        a = -0.95 + 1.9 * (k + rnd.uniform(0.2, 0.8)) / n
        end = (fork[0] + a * W * 0.72, y + rnd.uniform(-0.3, 0.3) * W * 0.4, zc - h * 0.02)
        p0, r0 = fork, rt * 0.7
        for j in range(3):                              # each limb kinks sideways at its own joints
            t = (j + 1) / 3
            q = (fork[0] + (end[0] - fork[0]) * t + (rnd.uniform(-1, 1) * W * 0.1 if j < 2 else 0.0), fork[1] + (end[1] - fork[1]) * t,
                 fork[2] + (end[2] - fork[2]) * t ** 0.85)
            r1 = max(0.35, r0 * 0.7)
            gb.capsule(p0, q, r0, r1)
            p0, r0 = q, r1
    RX, RY = W, W * 0.42
    ph = rnd.uniform(0, 6.3)
    gaps = [rnd.uniform(0, 6.3) for _ in range(rnd.choice((2, 3)))]
    N = int((10 + h * 0.14) * (0.55 if young else 1.0))

    def spot(maxr, bias=0.0):
        for _ in range(30):
            a = rnd.uniform(0, 6.283)
            rr = rnd.uniform(0, 1) ** 0.5 * maxr
            edge = 1.0 + 0.12 * math.sin(5 * a + ph) + 0.08 * math.sin(9 * a + ph * 2)
            if rr > 0.72 and any(abs((a - g + math.pi) % (2 * math.pi) - math.pi) < 0.32 for g in gaps):
                continue                                # a break in the rim
            return x + lean + math.cos(a) * RX * rr * edge + bias * RX, y + math.sin(a) * RY * rr * edge
        return x + lean, y

    for _ in range(max(3, N // 3)):                     # the underside, darkest
        cx, cy = spot(0.84)
        gu.blob((cx, cy, zc), (RX * rnd.uniform(0.16, 0.24), RY * rnd.uniform(0.24, 0.34), h * 0.03), p=2.2, cuts=2)
    for _ in range(N):                                  # the canopy's body, clump by clump out to the scalloped rim
        cx, cy = spot(1.0)
        gm.blob((cx, cy, zc + h * rnd.uniform(0.03, 0.05)), (RX * rnd.uniform(0.12, 0.2), RY * rnd.uniform(0.2, 0.3), h * rnd.uniform(0.028, 0.04)),
                p=2.2, cuts=2)
    for _ in range(max(2, N // 2)):                     # the top layer, lit, toward the sun
        cx, cy = spot(0.72, bias=-0.06)
        gt.blob((cx, cy, zc + h * rnd.uniform(0.065, 0.085)), (RX * rnd.uniform(0.1, 0.17), RY * rnd.uniform(0.18, 0.26), h * 0.026), p=2.2, cuts=2)


def _chimney_mound(g, g2, x, y, z, h, seed=0):
    """(round 1 nit: cones of one shape) a termite mound as irregular chimneys: a leaning main stack of uneven girths
    and one to three side chimneys of their own heights, fused at the foot."""
    rnd = random.Random(seed)
    lean = rnd.uniform(-0.18, 0.18) * h
    prof = [(0.01, 0), (h * 0.3, 0)] + [(h * r * rnd.uniform(0.85, 1.15), h * t) for r, t in ((0.22, 0.1), (0.15, 0.26), (0.14, 0.46),
                                                                                         (0.12, 0.66), (0.1, 0.84), (0.07, 0.96))] + [(0.01, h)]
    g.lathe(prof, (x, y, z - 1), (x + lean, y, z + h), segs=10)
    for k in range(rnd.choice((1, 2, 3))):
        side = rnd.choice((-1, 1))
        sh = h * rnd.uniform(0.3, 0.7)
        sx = x + side * h * rnd.uniform(0.12, 0.22)
        g2.lathe([(0.01, 0), (sh * 0.28, 0), (sh * 0.17, sh * 0.4), (sh * 0.1, sh * 0.8), (0.01, sh)], (sx, y + rnd.uniform(-2, 2), z - 1),
                 (sx + side * sh * rnd.uniform(0.05, 0.2), y, z + sh), segs=8)


def _kopje_blocks(pt, x, y, z, r, h, seed=0):
    """(round 1 nit) a kopje's angular blocks and cracks: split slabs leaning at its foot and crest, dark joints down the
    big boulders, so the tor reads as jointed granite."""
    rnd = random.Random(seed)
    for k in range(3):
        bx = x + rnd.uniform(-0.8, 0.8) * r
        bz = z + (h * 0.7 if k == 0 else rnd.uniform(2, 6))
        sz = r * rnd.uniform(0.16, 0.26)
        _tilt_box(pt, SS["rock"] if k % 2 else SS["rock_dk"], (bx, y - r * 0.2, bz + sz * 0.5), (sz, sz * 0.7, sz * 0.6), yaw=rnd.uniform(-30, 30),
                  roll=rnd.uniform(-25, 25), taper=0.85, k=(1.12, 1.0, 0.72), outline=0.4)
    gj = pt.g(SS["rock_dk"], outline=0.0, highlight=False)
    for k in range(3):
        jx = x + rnd.uniform(-0.45, 0.45) * r
        gj.capsule((jx, y - r * 0.42, z + h * 0.1), (jx + rnd.uniform(-3, 3), y - r * 0.42, z + h * rnd.uniform(0.35, 0.55)), 0.7, 0.4)


def _ss_plain_z(x, y):
    """(item 56: rows of hill cushions) the plain as one ground sheet: long low swells, rising a little toward the
    horizon."""
    t = _sm_ss(320, 620, y)
    return 34.0 + 3.0 * _wave(x * 0.8 + y * 0.3, 481) + (14 + 8 * _wave(x * 0.6, 482)) * t


def ss_far(st, P):
    pt = Parts()
    rnd = random.Random(83)
    g, g2 = pt.g(SS["grass"], outline=0.0), pt.g(SS["grass_dk"], outline=0.0)
    kit.terrain_split((g, g2), -320, 1520, 320, 640, _ss_plain_z, lambda x, y: 1 if _wave(x * 1.3 + y * 1.1, 483) > 0.3 else 0,
                      step_x=6.0, step_y=6.0, skirt=40.0)
    G = kit.Ground(g, g2)
    # the arch (the signature) standing on the plain, a hoodoo beside it
    ax, ay, az = SS_ARCH
    top = _arch(pt, ax, ay, G.at(ax, ay, az))
    st.mark("arch", "landmark", (ax - 130, ay - 20, az), (ax + 130, ay + 20, top[2]))
    _hoodoo(pt, ax + 170, ay + 24, G.at(ax + 170, ay + 24, az), 82, seed=24)
    # kopjes (granite boulder heaps) on the right and left, a baobab, termite mounds
    gk, gk2 = pt.g(SS["rock"], outline=0.4), pt.g(SS["rock_dk"], outline=0.4)
    for k, (x, y, r, h) in enumerate(((1150, 470, 70, 58), (1240, 500, 46, 40), (-120, 480, 64, 52))):
        kit.kopje(gk, gk2, x, y, G.at(x, y, 40) - 4, r, h, seed=70 + k)
        _kopje_blocks(pt, x, y, G.at(x, y, 40) - 4, r, h, seed=170 + k)
    gbb, gba = pt.g(SS["bark_lt"], outline=0.4), pt.g(SS["acacia_dk"], outline=0.3)
    kit.baobab(gbb, gba, 1030, 430, G.at(1030, 430, 36) - 1, 64, seed=5)
    gt, gt2 = pt.g(SS["termite"], outline=0.3), pt.g(SS["termite_dk"], outline=0.3)
    for k, (x, y, h) in enumerate(((180, 380, 40), (740, 372, 48), (1320, 376, 30))):
        _chimney_mound(gt if k % 2 else gt2, gt2, x, y, G.at(x, y, 34) - 1, h, seed=300 + k)
    # flat-topped acacias across the plain, in twos and threes, and a far herd grazing in loose groups
    ga, ga2, gb = pt.g(SS["acacia"], outline=0.3), pt.g(SS["acacia_dk"], outline=0.3), pt.g(SS["bark"], outline=0.2)
    for k, (x, y, h) in enumerate(((-230, 400, 40), (-190, 420, 30), (40, 410, 46), (250, 470, 34), (660, 420, 52), (712, 446, 26),
                                   (930, 400, 44), (1360, 420, 42), (1420, 446, 30), (1100, 540, 24), (120, 530, 22))):
        _thorn(pt, x, y, G.at(x, y, 34) - 1, h, seed=400 + k, w=(1.0, 0.8, 1.2)[k % 3], young=h < 31, outline=0.25)
    for k, (x, y) in enumerate(kit.scatter(780, 1060, 420, 470, 9, seed=487, clusters=3, gap=14)):
        fauna.giant_deer(size=0.42)(kit.StaticRig(pt, (x, y, G.at(x, y, 44)), flip=k % 3 == 0))
    # a hunters' camp by the arch's left foot: two hide tents and a fire (lit at night)
    for k, (dx, r, h) in enumerate(((-150, 10.0, 22.0), (-128, 8.0, 18.0))):
        kit.hide_tent(pt, ax + dx, 352, G.at(ax + dx, 352, 34) - 0.5, r, h, hide=SS["hide"], seed=50 + k)
    st.light((ax - 136, 344, 38), 5)
    st.amb("emit", "bd.puff", (ax - 136, 344, 50), rate=0.3, speed=6, scale=0.7, tint=0xE8E2D6, alpha=0.3, life=3200, drift=5)
    pt.flush(st)


def ss_far_paint(arr, f, depth, normals):
    """(item 56) The plain lit from the low sun on the left: the arch's left faces warm, its right in shade; a cloud's
    shade on the right of the plain."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.14, ks=0.28, lit=0xFFEAC8, shade=0x4A3A3A)
    arr = skypaint.ground_light(arr, f, shadows=[(1260, 420, 360, 140)], lights=[(470, 380, 420, 120)], top=150, bottom=900, shade=0x5A4A40,
                                sun=0xFFEACC, ks=0.24, kl=0.12, seed=489, depth=depth)
    return _ss_silhouettes(arr, depth, normals)


def _ss_silhouettes(arr, depth, normals):
    """(round 1 #2) The arch and the hoodoo against the low sun: dark warm silhouettes over the pale dust haze, the
    span's underside darkest, a rim of light on the faces turned to the sun."""
    import numpy as np
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    ax, ay, az = SS_ARCH
    k = (depth[..., 3] > 0.5) & (X > ax - 160) & (X < ax + 200) & (Y > ay - 44) & (Y < ay + 50) & (Z > az + 14)
    m = (k * np.clip((Z - az - 14) / 10.0, 0, 1))[..., None]
    nx, nz = normals[..., 0][..., None], normals[..., 2][..., None]
    dark = np.array([0x5C / 255.0, 0x42 / 255.0, 0x36 / 255.0], np.float32)
    rim = np.array([0xF4 / 255.0, 0xD4 / 255.0, 0xA4 / 255.0], np.float32)
    out = arr.copy()
    t = m * (0.62 + 0.22 * np.clip(-nz * 2.0, 0, 1))
    out[..., :3] = out[..., :3] * (1.0 - t) + dark * t
    r = m * np.clip((-nx - 0.55) / 0.25, 0, 1) * np.clip(nz + 0.4, 0, 1) * 0.55
    out[..., :3] = out[..., :3] * (1.0 - r) + rim * r
    return out


ss_far_paint.wants_depth = True
ss_far_paint.wants_normals = True


def _ss_bank_z(x, y):
    """The near bank: about 38 at the lane's edge rising to 46, the watering hole's hollow on the left."""
    px, py, pz, prx, pry = SS_POND
    t = _sm_ss(0, 80, y)
    z = 38.0 + 8.0 * t + 2.0 * _wave(x, 491) * t
    k = ((x - px) / (prx + 40)) ** 2 + ((y - py) / (pry + 30)) ** 2
    if k < 1:
        z -= 6.0 * (1 - k)
    return z


def ss_mid(st, P):
    pt = Parts()
    rnd = random.Random(89)
    px, py, pz, prx, pry = SS_POND
    # (item 56: a row of cushions; one fan of grass repeated along the bank) the bank as one ground sheet, golden grass in
    # drifts of tussocks of their own sizes
    g, g2 = pt.g(SS["grass"], outline=0.0), pt.g(SS["grass_lt"], outline=0.0)
    kit.terrain_split((g, g2), -320, 1520, -10, 220, _ss_bank_z, lambda x, y: 1 if _wave(x * 1.2 + y * 2.0, 492) > 0.35 else 0,
                      step_x=6.0, step_y=5.0, skirt=40.0)
    G = kit.Ground(g, g2)
    gz = lambda x, y: G.z(x, y)  # noqa: E731
    gg, gg2 = pt.g(SS["straw"], outline=0.4), pt.g(SS["grass_dk"], outline=0.4)
    gz2 = lambda x, y: None if (abs(x - px) < prx - 6 and abs(y - py) < pry + 6) or abs(x - SS_CAT[0]) < 34 else gz(x, y)  # noqa: E731
    _tussocks(gg, gg2, gz2, -250, 1450, 30, 70, 80, seed=1300, h=(8.0, 20.0))
    # 1. the watering hole (x 220-460, low: the arch stands behind it at the game's camera): grey-teal water in
    # a muddy rim, reeds, a dead tree standing in the shallows, bones at the edge; it shimmers (blinks)
    pt.g(SS["mud"], outline=0.3).blob((px, py, pz - 0.6), (prx + 12, pry + 7, 1.6), p=2.4, cuts=3)
    pt.g(SS["water"], finish="gloss", outline=0.3).blob((px, py, pz), (prx, pry, 1.6), p=2.6, cuts=3)
    gwh = pt.g(SS["water_hi"], outline=0.0, highlight=False)
    for k in range(6):
        gwh.blob((px + rnd.uniform(-0.7, 0.7) * prx, py - pry * rnd.uniform(0.1, 0.6), pz + 1.7), (rnd.uniform(10, 20), 1.2, 0.3), p=2.4, cuts=2)
    for k, (dx, dy) in enumerate(((-0.4, -0.5), (0.45, -0.4))):    # (item 56: two, for the json budget)
        st.amb("blink", "fx.p.star", (px + dx * prx, py + dy * pry, pz + 3), period=2300 + k * 400, tint=0xFFF6E0, scale=0.5)
    gre = pt.g(SS["acacia_dk"], finish="hair", outline=0.3)
    for k in range(9):
        rx_ = px + (-1 if k % 2 else 1) * prx * rnd.uniform(0.75, 0.98)
        for j in range(4):
            gre.capsule((rx_ + j * 1.6, py - pry * 0.3, pz), (rx_ + j * 1.6 + rnd.uniform(-3, 3), py - pry * 0.3, pz + rnd.uniform(12, 20)), 0.6, 0.25)
    gbd = pt.g(SS["bark_lt"], outline=0.4)
    sx, sz = px + prx * 0.35, pz
    gbd.capsule((sx, py, sz), (sx + 3, py, sz + 46), 2.6, 1.6)
    gbd.capsule((sx + 2, py, sz + 28), (sx - 16, py, sz + 44), 1.4, 0.8)
    gbd.capsule((sx + 3, py, sz + 38), (sx + 18, py, sz + 52), 1.2, 0.7)
    gbo = pt.g(SS["bone"], outline=0.3)
    gbo.capsule((px + prx * 0.7, py - pry * 0.9, pz + 1), (px + prx * 0.7 + 12, py - pry * 0.9 - 2, pz + 2), 1.2)
    gbo.sphere((px + prx * 0.7 + 14, py - pry * 0.9 - 2, pz + 3), 2.6)
    # 2. flat-topped acacias, big (the lane's frame), a fallen trunk, a termite mound
    ga, ga2, gb = pt.g(SS["acacia"], outline=0.5), pt.g(SS["acacia_dk"], outline=0.5), pt.g(SS["bark"], outline=0.4)
    # (job 5: three builds at uneven spacing, in place of five of one build: a broad flat-topped thorn, a tall narrow
    # umbrella and a low wide young tree; and one huge near acacia, the right half's foreground piece)
    for k, (x, y, h, sp, yg) in enumerate(((-196, 110, 140, 1.0, False), (60, 124, 168, 0.8, False), (556, 126, 72, 0.9, True),
                                           (1330, 118, 120, 1.1, False), (604, 134, 54, 0.8, True))):
        _thorn(pt, x, y, gz(x, y) - 1.5, h, seed=500 + k, w=sp, young=yg, outline=0.5)
    _thorn(pt, 1058, 52, gz(1058, 52) - 1.5, 236, seed=511, w=1.0, outline=0.5)
    st.mark("great acacia", "near", (960, 30, 40), (1160, 70, 280))
    gb.capsule((1100, 60, gz(1100, 60) + 2.5), (1160, 66, gz(1160, 66) + 2.8), 4.0, 3.2)
    _chimney_mound(pt.g(SS["termite"], outline=0.5), pt.g(SS["termite_dk"], outline=0.5), 1220, 96, gz(1220, 96) - 1.5, 70, seed=7)
    # 3. the sabre-tooth's kopje (x 700): stacked granite boulders (the cat on top is a prop: its tail flicks)
    cx, cy, cz = SS_CAT
    grk, grk2 = pt.g(SS["rock"], outline=0.5), pt.g(SS["rock_dk"], outline=0.5)
    kz = gz(cx, cy) - 2
    rock(grk, (cx, cy, kz + (cz - kz) / 2), (36, 22, (cz - kz) / 2 + 2), seed=91, jag=0.1, p=2.6)
    rock(grk2, (cx - 34, cy - 6, 52), (20, 16, 14), seed=92, jag=0.12, p=2.2)
    rock(grk2, (cx + 34, cy - 4, 48), (16, 13, 10), seed=93, jag=0.12, p=2.2)
    rock(grk, (cx + 18, cy - 12, 44), (12, 10, 7), seed=94, jag=0.14, p=2.2)
    _kopje_blocks(pt, cx, cy, kz, 40, cz - kz, seed=95)
    st.light((cx - 14.6 * 1.6, cy - 6, cz + 14.4 * 1.6), 1.6)
    # 4. a hunters' rest on the right (x 1000): a lean-to of hides, a drying rack, an ember pit (lit at night)
    # (item 55 audit 2, art-9: without its crossed poles the tent hid behind the acacia's trunk) behind the ember pit,
    # between the rack and the tree
    kit.hide_tent(pt, 1004, 74, gz(1004, 74) - 1, 22, 44, hide=SS["hide"], seed=8, yaw=20)
    kit.drying_rack(pt, 930, 76, gz(930, 76) - 1, 40, 44)
    gst = pt.g(SS["rock_dk"], outline=0.4)
    for k in range(7):
        a = 2 * math.pi * k / 7
        rock(gst, (990 + math.cos(a) * 9, 56 + math.sin(a) * 4, gz(990, 56) + 0.4), (rnd.uniform(2.6, 4.0), 2.8, 2.4), seed=110 + k, jag=0.15)
    pt.g(SS["ember"], outline=0.3).capsule((983, 56, gz(990, 56) + 1), (997, 57, gz(990, 56) + 2), 1.6)
    st.light((990, 56, 46), 8)
    st.light((1004, 54, 50), 5)
    st.amb("emit", "bd.puff", (990, 56, 60), rate=0.5, speed=8, scale=0.8, tint=0xE8E2D6, alpha=0.32, life=2800, drift=6)
    # two giant deer grazing by the water (a third walks the bank: a prop)
    for k, (x, fl) in enumerate(((150, False), (500, True))):
        fauna.giant_deer(size=1.3)(kit.StaticRig(pt, (x, 64, gz(x, 64)), flip=fl))
    # dry bushes elsewhere
    gbu = pt.g(SS["grass_dk"], outline=0.5)
    for i, (x, y) in enumerate(kit.scatter(-240, 1440, 50, 76, 7, seed=1200, clusters=4, gap=40)):
        if 200 < x < 480:
            continue
        kit.round_bush(gbu, x, y, rnd.uniform(6, 10), seed=1200 + i, z=gz(x, y) - 1.5, flat=0.5)
    pt.flush(st)


def _grass_sway(f):
    return {"g": {"r": (-6, 0, 6)[f]}}


def _grass_clump(rig):
    """A tall grass clump bending in the wind on its joint."""
    rig.joint("g", "all", (0, 0, 0))
    rnd = random.Random(5)
    g, g2, gb = Geo(), Geo(), Geo()
    gb.blob((0, 0, 3), (11, 5, 6), p=2.2, cuts=3, taper=(1.0, 0.7))
    for j in range(11):
        a = -0.8 + j * 0.16 + rnd.uniform(-0.06, 0.06)
        L = rnd.uniform(24, 34)
        (g if j % 3 else g2).capsule((math.sin(a) * 5, rnd.uniform(-2, 2), 4), (math.sin(a) * L, rnd.uniform(-2, 2), math.cos(a) * L), 1.5, 0.4)
    rig.part("g", gb, "#C9B37A", finish="hair", outline=0.4)
    rig.part("g", g, "#D8C690", finish="hair", outline=0.4)
    rig.part("g", g2, "#AE9A62", finish="hair", outline=0.4)


def ss_props():
    cx, cy, cz = SS_CAT
    cat = _scr((cx - 4, cy - 4, cz - 2), SS_MID_E)
    vulture = fauna.bird_v(body="#5E544E", wing="#3E3632", tip="#2E2826", span=34, size=1.1)   # world wave A part 2
    ring = [[i * 3, round(700 + 100 * math.cos(math.pi * i / 3)), round(-252 + 16 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    g1 = _scr((150, 44, 40), SS_MID_E)
    plist = [
        Prop("cat", "mid", fauna.sabretooth(size=1.45), [{"tail": {"r": a}} for a in (0, 14, 26, 10)], (64, 36, 4), cat[1]),
        Prop("grass", "mid", _grass_clump, [_grass_sway(f) for f in range(3)], (60, 40, 3), g1[1]),
        Prop("deer", "mid", fauna.giant_deer(size=1.15), [fauna.walk4_pose(f, swing=14, bob=0.5, head=2.0) for f in range(4)], (70, 56, 3), SS_DEER_Y),
        Prop("vulture", "far", vulture, [fauna.bird_v_pose(f) for f in range(5)], (50, 26, 26), ring[0][2]),
        # (round 1 nit: a straight grey pillar) a wider frame, so the funnel reads narrow at the foot and widening upward,
        # in the plain's own colours
        PaintedProp("devil", "far", lambda i: fauna.dust_devil(i, w=104, h=150, light=(0.84, 0.75, 0.55), dark=(0.66, 0.57, 0.40)), 4, ax=0.5,
                    ay=1.0, ppl=0.9),
    ]
    sprites = [
        # the signature: a dust devil crosses the plain every 40 s, with the lane's wind (+x) across your half; first
        # in the list, so Lite (the first three moving sprites) keeps it (review 3b: it was all but invisible, and
        # mostly in the seam band)
        {"kind": "path", "layer": "far", "fps": 8, "periodS": 40, "face": "fixed",
         "keys": [[0, 240, SS_DEVIL_Y, 0], [3, 300, SS_DEVIL_Y, 1], [20, 860, SS_DEVIL_Y, 1], [23, 920, SS_DEVIL_Y, 0], [40, 920, SS_DEVIL_Y, 0]],
         "group": [{"frames": [f"devil_{i}" for i in range(4)]}]},
        {"kind": "loop", "layer": "mid", "frames": ["cat_0", "cat_0", "cat_1", "cat_2", "cat_3", "cat_1"], "fps": 3, "at": cat},
        {"kind": "loop", "layer": "mid", "frames": [f"grass_{i}" for i in range(3)], "fps": 3, "pingpong": True, "at": g1},
        {"kind": "path", "layer": "mid", "fps": 3, "periodS": 120,
         "keys": [[0, 1560, SS_DEER_Y, 0], [4, 1520, SS_DEER_Y, 1], [100, 820, SS_DEER_Y, 1], [104, 790, SS_DEER_Y, 0], [120, 790, SS_DEER_Y, 0]],
         "group": [{"frames": [f"deer_{i}" for i in range(4)]}]},
        {"kind": "path", "layer": "far", "fps": 7, "periodS": 20, "keys": ring,
         "group": [{"frames": ["vulture_4", "vulture_4", "vulture_4", "vulture_0", "vulture_1", "vulture_2", "vulture_3"]},
                   {"frames": ["vulture_4", "vulture_4", "vulture_0", "vulture_1", "vulture_2", "vulture_3", "vulture_4"], "dx": -30, "dy": 10, "phase": 3}]},
    ]
    return plist, sprites


SCENES = {
    "classic": Scene("stone", "classic", SM_PAL, sm_far, sm_mid, back=sm_back, sky=SM_SKY, props=sm_props,
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                     # (item 56) the value ladder: the back range pale in the haze, the far strip lighter toward its
                     # horizon and clear at its front (the shelf, the volcano's foot), the near strip at full value; the sky,
                     # the plume and the light on the land painted
                     look={"back": (0.26, 0.28, 0.4), "far": (0.12, 0.3, 0.06), "mid": (0.02, 0.0, 0.0)},
                     paint={"back": sm_back_paint, "far": sm_far_paint, "mid": sm_mid_paint},
                     # (the painted plume and the ranges' snow cost bytes: the far strip a step lower keeps the scene in 110 KB)
                     quality={"far": 84}),
    "glacier_valley": Scene("stone", "glacier_valley", GV_PAL, gv_far, gv_mid, back=gv_back, sky=GV_SKY, props=gv_props,
                            hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                            # (item 56) the range pale in the haze, the valley clear, the bank at full value; sky and light painted
                            look={"back": (0.24, 0.26, 0.36), "far": (0.08, 0.22, 0.04), "mid": (0.02, 0.0, 0.0)},
                            paint={"back": gv_back_paint, "far": gv_far_paint, "mid": gv_mid_paint}, quality={"mid": 86}),
    "sabre_savanna": Scene("stone", "sabre_savanna", SS_PAL, ss_far, ss_mid, back=ss_back, sky=SS_SKY, props=ss_props,
                           hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                           # (item 56) the escarpment pale in the dust haze, the plain warm, the bank at full value
                           look={"back": (0.24, 0.3, 0.36), "far": (0.1, 0.18, 0.06), "mid": (0.02, 0.0, 0.0)},
                           paint={"back": ss_back_paint, "far": ss_far_paint}),
}
