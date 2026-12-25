"""Cosmic scenes (DESIGN A17.12: ringed planets, nebula clouds, drifting asteroids; the Future space-tech
kit, PLAN 2b "the Future and Cosmic merge").

Classic "Basalt Moon" (format 2; world wave D replaced the first layers' crystal field, T-R3; job 6 rebuilt it): a moon
base on a basalt plain under a dark violet sky with stars and nebula glows (painted by the game). Back: the giant planet
the moon circles, low on the left and setting behind the far hills beside a tall butte, lit as a gibbous from the
scene's sun with bands along its tilted equator (no rings; they are the Ringed Giant's), and mesas as erosion leaves them
(a thin dark caprock over slopes cut by gullies, scree fans under them; one breaking into two buttes). Far: the moon's
ridge, a plain cut by a rift, the landmark (a tower of basalt columns of their own widths with a stepped top, lit hard
from the left with its right third in shadow, a talus of blocks and fallen drums at its foot), the comms dish on a
crater's rim, two cryo-geyser vents (vapour, not light), a lander on its legs, a low field of broken columns on the
right. Mid: a dust bank, the outpost's habitats buried under regolith mounds faced with sandbags (their end walls,
windows and airlock showing), a workshop banked to its sills, a pressurised walkway, a lava-tube skylight in the
foreground, a greenhouse dome, a lattice mast and a flat landing pad with the scorch of landings, where a shuttle comes
down every 40 s with a short warm exhaust; a rover drives along the bank. Light appears only where the fiction needs
it, warm: windows, beacons and the pad's landing lights.

Palette (A17.12): void #1E1830, nebula violet #8E44C8, star white #F2F0FF, mint #3FE0B0 accents. Saturated
colours stay outside the team-hue bands (violets at hue 258-300, mint at 162; A11 colour rule).
Hints: `weather: 'space'` (a sky theme's snow, rain and petals become ice motes, meteors and sparkles) and
`celestial: 'own'` (the planet is this sky's object: a sky theme brings its colours and stars, no sun or
moon). Less haze than the A11 default (`look`): there is no air on the moon; the colour rule still holds.

"Nebula Shipyard" (format 2, round 3; Epic, Wardrobe Crate; a set with Nebula Ark): a star-ark under
construction in an orbital drydock, the same space hints as the classic; its description is at its
constants.
"""
import math
import random

from ageborn_art.geometry import Geo

from world.common import box, cyl, rock
from world.scenes import fauna, kit
from world.scenes.common import PaintedProp, Prop, Scene, mixc, ridge, rgb01
from world.scenes.kit import Parts

PAL = dict(skyTop=0x241C3C, skyBottom=0x5C4884, light=0xE8E4FF, far=0x4A3E6E, mid=0x36305A, near=0x262040)
K = dict(
    regolith=0x615B76, regolith_dk=0x524C66, regolith_lt=0x77718C, crater=0x48435C, crystal=0xB89EE8,
    crystal_dk=0x8058CE, crystal_deep=0x6642B6, hull=0xE6E4F0, hull_dk=0xB8B4CC, band=0x7460B0, metal=0x9A98AC,
    metal_dk=0x5E5C70, glass=0xD6D0EE, mint=0x3FE0B0, mint_lt=0x9CF0D4, lilac=0xD8C8FF, window=0xBFF3E0,
    plant=0x6EBA8A, planet=0xA48AB0, planet_band=0x8C74A0, ring=0xD8CCE8,
)
SKY = {"top": "#241C3C", "bottom": "#5C4884", "horizon": "#6C5894", "cloudTint": "#6A5A8A", "celestial": "none",
       "stars": 170, "nebula": True, "clouds": 0}
MID_E = math.radians(12.0)
FAR_E = math.radians(8.0)
BM_WINDOW = 0xFFE4BC     # (job 6) the outpost's lit windows: warm lamplight behind glass, not the stock mint
BM_LAMP = 0xFFEED6       # the pad's landing lights
# With your base at the left the strips' x 0-800 show (from about 850 the seam cross-fades), and a phone
# shrinks the far and back strips toward the ground line under the HUD's top bar: the moving props and
# the planet sit where both see them.
PAD = (580.0, 66.0, 42.0)      # the landing pad's deck centre (mid layer; round 3: flat on the dust)
DISH = (128.0, 290.0, 170.0)   # the comms dish pivot (far layer); (round 3, REVIEW) on the crater's left lip, not in it
PLANET = (365.0, 1500.0, 112.0)  # the giant planet the moon circles (back layer), low on the left beside a tall butte (job 6:
                                 # its axis tilted toward us, so its bands curve; clear of the horizon, so it reads as a world,
                                 # not a dome on the plain; no rings: rings made it a hat, and they are the Ringed Giant's)
PLANET_R = 100.0                  # (the review's first round: under the HUD's bar at every phone pan) lower and bigger, its
                                  # foot setting behind the far hills and the butte
MOON2 = (1000.0, 1500.0, 215.0, 13.0)  # (job 6, the audit: the desktop's sky empty above the art) a sister moon, far smaller, high
                                       # on the right where the desktop's view sees sky under the HUD: x, depth, z, radius
PLANET_TILT = (24.0, -14.0)      # the axis's tilt toward the camera and to the side (degrees)


def scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def crater(P, x, y, z, rx, seed=0):
    """A crater on a slope: a raised rim round a darker floor."""
    gr = P.g(K["regolith_lt"], outline=0.0)
    gf = P.g(K["crater"], outline=0.0)
    gr.lathe([(rx * 0.78, 0), (rx, 0.2), (rx * 0.96, 2.8), (rx * 0.82, 3.6), (rx * 0.7, 1.2)], (x, y, z), (x, y, z + 3.6), segs=24,
             squash=(1.0, 0.42))
    gf.lathe([(0.01, 0), (rx * 0.74, 0), (rx * 0.74, 0.6), (0.01, 0.6)], (x, y, z + 0.4), (x, y, z + 1.0), segs=24, squash=(1.0, 0.4))


def dome(P, x, y, z, r, base_h=10.0, ring=True):
    """A glass dome on a white hull drum with a mint light strip; a landing ring round it on struts."""
    gh = P.g(K["hull"], outline=0.5)
    gg = P.g(K["glass"], finish="gloss", outline=0.5)
    gm = P.g(K["mint"], glow=True)
    cyl(gh, (x, y, z), (x, y, z + base_h), r * 1.08, bevel=1.2, segs=32)
    gg.lathe([(r * math.cos(math.pi / 2 * k / 10), r * 0.86 * math.sin(math.pi / 2 * k / 10)) for k in range(11)],
             (x, y, z + base_h), (x, y, z + base_h + r * 0.86), segs=32)
    gr = P.g(K["band"], outline=0.4)
    gr.lathe([(r * 0.2, 0), (r * 0.26, 0), (r * 0.26, 2.6), (r * 0.2, 2.6)], (x, y, z + base_h + r * 0.84), (x, y, z + base_h + r * 0.84 + 2.6),
             segs=16)
    cyl(gm, (x, y, z + base_h * 0.45), (x, y, z + base_h * 0.45 + 1.6), r * 1.09 + 0.3, bevel=0.2, segs=32)
    if ring:
        gmetal = P.g(K["metal"], finish="metal", outline=0.4)
        R = r * 1.7
        gmetal.lathe([(R - 3.2, -1.4), (R + 3.2, -1.4), (R + 3.2, 1.4), (R - 3.2, 1.4)], (x, y, z + base_h * 0.6),
                     (x, y, z + base_h * 0.6 + 1), segs=40, squash=(1.0, 0.55))
        for k in range(8):
            a = math.pi * 2 * k / 8 + 0.2
            px, py = x + math.cos(a) * R, y + math.sin(a) * R * 0.55
            if py > y + R * 0.3:
                continue
            gmetal.capsule((px, py, z - 6), (px, py, z + base_h * 0.6), 1.2)
            gm.sphere((px, py - 1, z + base_h * 0.6 + 2.4), 1.4, cuts=2)


def habitat(P, st, x, y, z, length, r, windows=4, lights=True, berm=False, window=None):
    """A white habitat module lying along x: violet bands, round lit windows, a hatch. (job 6, the review: pills lying
    on the dust) `berm`: regolith heaped over its top and back against the radiation, its windowed front left clear,
    an airlock drum at its left end with a dark hatch."""
    gh = P.g(K["hull"], outline=0.5)
    gb = P.g(K["band"], outline=0.4)
    gw = P.g(K["window"] if window is None else window, glow=True)
    gk = P.g(K["hull_dk"], outline=0.4)
    gh.capsule((x - length / 2, y, z + r), (x + length / 2, y, z + r), r, r, segs=20)
    for t in (0.2, 0.8):
        bx = x - length / 2 + length * t
        gb.lathe([(r + 0.2, -1.4), (r + 0.9, -1.4), (r + 0.9, 1.4), (r + 0.2, 1.4)], (bx, y, z + r), (bx + 1, y, z + r), segs=24)
    for k in range(windows):
        wx = x - length * 0.32 + length * 0.64 * k / max(1, windows - 1)
        gw.lathe([(0.01, 0), (r * 0.22, 0), (r * 0.22, 0.6), (0.01, 0.6)], (wx, y - r * 0.96, z + r * 1.05), (wx, y - r * 1.1, z + r * 1.05),
                 segs=12)
        if lights and k % 2 == 0:
            st.light((wx, y - r, z + r * 1.05), 4.5)
    for side in (-1, 1):
        box(gk, (x + side * length * 0.42, y, z + 1.6), (3, r * 0.6, 3.2), p=5, cuts=1)
    if berm:
        # (round 3, REVIEW: still white appliances) the module buried under a mound of dark regolith over its whole length
        # and front, sandbag courses laid up its face; only its rounded end walls, the windows (in wells through the mound)
        # and the airlock show
        A, Bm, C = length / 2 + r * 0.1, r * 1.5, r * 1.6
        ycn, zcn = y + r * 0.12, z + r * 0.9
        rock(P.g(B["dust_dk"], outline=0.45), (x, ycn, zcn), (A, Bm, C), seed=int(x) + 911, jag=0.05, p=2.3, cuts=3)

        def front(px, pz):
            q = 1.0 - ((px - x) / A) ** 2 - ((pz - zcn) / C) ** 2
            return ycn - Bm * math.sqrt(max(0.0, q)) if q > 0.02 else None
        gsb = P.g(mixc(B["dust"], B["dust_dk"], 0.35), outline=0.3)
        rsb = random.Random(int(x) + 913)
        for c in range(4):                              # the sandbag courses, staggered
            zc_ = z + 2.4 + c * r * 0.34
            bx = x - A * 0.9 + (c % 2) * 4.0
            while bx < x + A * 0.9:
                yf = front(bx, zc_)
                if yf is not None:
                    gsb.blob((bx, yf - 0.5, zc_), (4.4 * rsb.uniform(0.9, 1.1), 1.8, r * 0.15), p=2.6, cuts=2)
                bx += 8.6
        gwell = P.g(B["vent"], outline=0.3)
        for k in range(windows):                         # the windows, in wells through the mound
            wx = x - length * 0.32 + length * 0.64 * k / max(1, windows - 1)
            zw = z + r * 1.05
            yf = front(wx, zw)
            if yf is None:
                continue
            box(gwell, (wx, yf - 0.4, zw), (r * 0.34, 0.6, r * 0.3), p=6, cuts=1)
            gw.blob((wx, yf - 1.1, zw), (r * 0.2, 0.4, r * 0.17), p=2.2, cuts=1)
        ax0 = x - length / 2 - r * 0.2
        gh.capsule((ax0 - r * 0.7, y, z + r * 0.8), (ax0 + r * 0.3, y, z + r * 0.8), r * 0.62, r * 0.62, segs=16)
        box(P.g(B["vent"], outline=0.0), (ax0 - r * 0.5, y - r * 0.58, z + r * 0.72), (r * 0.22, 0.4, r * 0.36), p=5, cuts=1)


# -- Basalt Moon (world wave D) ---------------------------------------------------------------------------
# basalt in two body tones (organ pipes read as alternating columns), a lit cap tone, the dust, frost and the
# vents' dark mouths; all desaturated violet-greys (hue 256-262) outside the team bands' saturation
# (job 5, T-R3: near-neutral charcoal greys, a touch cool, in place of violet-greys: the age's purple troops read against
# the moon by hue as well as value; the violet stays in the sky and the nebula)
B = dict(basalt=0x4A4950, basalt_md=0x57565E, basalt_lt=0x8A8992, basalt_dk=0x38373E, dust=0x64636A, dust_lt=0x79787F,
         dust_dk=0x535258, frost=0xDCDAE2, frost_dk=0xB2B0BA, vent=0x29282E, scree=0x5B5A62)


def hexcol(g, gcap, x, y, z, h, r, seed=0, cap=1.6):
    """One basalt column: a six-sided prism with crisp corners and a lit cap a touch proud of its top (the
    cooling joints read as the dark gaps between neighbours)."""
    rnd = random.Random(seed)
    yaw = math.radians(rnd.uniform(0, 60))
    plan = [(math.cos(yaw + math.pi / 3 * i) * r * rnd.uniform(0.93, 1.03), math.sin(yaw + math.pi / 3 * i) * r * rnd.uniform(0.93, 1.03))
            for i in range(6)]
    kit._prism(g, x, y, z, plan, [(z, 1.0), (z + max(0.5, h - cap), 1.0)])
    if gcap is not None:
        kit._prism(gcap, x, y, z, plan, [(z + max(0.3, h - cap - 0.2), 1.012), (z + h, 0.95)])


TOWER = (690.0, 304.0, 66.0, 38.0, 228.0)     # the column tower (far): x, y, plan rx, ry, height (round 3)


def badland_mesa(g_slope, g_cap, g_fan, x, y, z, rx, ry, h, seed=0, gullies=4, cap=0.07):
    """(round 3, REVIEW: still boxes with a lid, the audit's #1) a mesa as erosion leaves one: a thin, dark caprock of
    columnar basalt standing a little proud of the slope, its top edge uneven and its rim broken into column facets;
    under it no wall but a slope at an angle down to the plain, cut by V-shaped gullies that bite deepest under the rim
    and open out downhill, a fan of lighter scree spreading on the plain under each gully. No lid, no lip, no seam."""
    from mathutils import Matrix
    rnd = random.Random(seed)
    # (round 3, REVIEW: the big mesa still a geometric frustum, two smooth planes under a straight top band) a finer
    # plan, lobed at three scales; more and deeper gullies, each of its own depth, scored from the rim down and dying out
    # on the lower slope; the crest dipping into a notch at each gully's head, so the top edge is ragged; under each
    # gully a fan of lighter scree widening down the slope
    n = 44
    base = []
    p1, p2, p3 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28), rnd.uniform(0, 6.28)
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1.0 + 0.1 * math.sin(2 * a + p1) + 0.07 * math.sin(3 * a + p2) + 0.045 * math.sin(7 * a + p3) + rnd.uniform(-0.03, 0.03)
        base.append((math.cos(a) * rx * k, math.sin(a) * ry * k))
    # the gullies: on the faces the camera sees (the front half), at least three facets apart
    front = [i for i in range(n) if math.sin(2 * math.pi * i / n) < -0.2]
    rnd.shuffle(front)
    gidx = []
    for i in front:
        if len(gidx) < min(gullies, 6) and all(min(abs(i - g), n - abs(i - g)) >= 3 for g in gidx):
            gidx.append(i)
    gidx.sort()
    gdepth = {g: rnd.uniform(0.8, 1.25) for g in gidx}
    zc = z + h * (1.0 - cap)
    levels = [(z, 1.42, 0.0), (z + h * 0.22, 1.3, 0.25), (z + h * 0.45, 1.18, 0.55), (z + h * 0.7, 1.08, 0.85), (zc, 1.0, 1.0)]
    verts, faces = [], []
    for li, (zz, sc, gd) in enumerate(levels):
        for i, (px, py) in enumerate(base):
            cut, dip = 0.0, 0.0
            for gi in gidx:
                dd = min(abs(i - gi), n - abs(i - gi))
                w_ = (1.0, 0.42, 0.12)[dd] if dd < 3 else 0.0
                cut = max(cut, 0.33 * gd * gdepth[gi] * w_)
                dip = max(dip, h * 0.07 * gdepth[gi] * (1.0, 0.5, 0.0)[dd] if dd < 3 else 0.0)
            zv = zz
            if li == len(levels) - 1:                    # the crest: a notch at each gully's head, a ragged line between
                zv = zz - dip + h * rnd.uniform(-0.012, 0.012)
            verts.append((x + px * sc * (1.0 - cut), y + py * sc * (1.0 - cut), zv))
    for li in range(len(levels) - 1):
        for i in range(n):
            j = (i + 1) % n
            a_, b_ = li * n + i, li * n + j
            faces.append([a_, b_, b_ + n, a_ + n])
    faces.append([i for i in range(n - 1, -1, -1)])
    g_slope._add(verts, faces, Matrix.Identity(4), smooth=False)
    # the caprock: its rim broken into column facets, a touch proud of the slope's top, its top edge uneven
    # (round 3, the capture: a disc with upright walls, proud of the slope and lit on top, still read as a lid) the
    # caprock is the crest's own dark crust: a thin band flush with the slope's top, its height uneven, broken away in
    # two to four places where the crest rounds off in the slope's rock; behind its rim the top is foreshortened (its far
    # half drawn in), so it shows as a thin dark crust, not a plate catching the light
    top_ring = verts[-n:]
    broken = set()
    for _ in range(rnd.randint(2, 4)):
        s0 = rnd.randrange(n)
        broken.update((s0 + t) % n for t in range(rnd.randint(1, 3)))
    ring = []
    for i, (vx, vy, vz) in enumerate(top_ring):
        dx_, dy_ = vx - x, vy - y
        fy = 1.0 if dy_ < 0 else 0.55                     # the far half drawn in
        if i in broken:
            ring.append((x + dx_ * 0.93, y + dy_ * 0.93 * fy, vz + h * cap * rnd.uniform(0.1, 0.3)))
        else:
            ring.append((x + dx_ * rnd.uniform(0.99, 1.02), y + dy_ * fy * rnd.uniform(0.99, 1.02), vz + h * cap * rnd.uniform(0.55, 1.1)))
    centre = (x, y + ry * 0.1, sum(p[2] for p in ring) / n + h * 0.004)
    bverts, bfaces, sverts, sfaces = [], [], [], []
    for i in range(n):
        j = (i + 1) % n
        quad = [top_ring[i], top_ring[j], ring[j], ring[i]]
        if i in broken or j in broken:                    # where the crust broke away, the slope's rock rounds the crest
            sverts += quad
            sfaces.append([len(sverts) - 4, len(sverts) - 3, len(sverts) - 2, len(sverts) - 1])
        else:
            bverts += quad
            bfaces.append([len(bverts) - 4, len(bverts) - 3, len(bverts) - 2, len(bverts) - 1])
        bverts += [ring[i], ring[j], centre]
        bfaces.append([len(bverts) - 3, len(bverts) - 2, len(bverts) - 1])
    g_cap._add(bverts, bfaces, Matrix.Identity(4), smooth=False)
    if sverts:
        g_slope._add(sverts, sfaces, Matrix.Identity(4), smooth=False)
    # the scree fans under the gullies: a wedge of lighter scree on the lower slope, from the gully's foot widening down
    # to the plain, laid a touch proud of the slope's facets
    fverts, ffaces = [], []
    for gi in gidx:
        def on(i, li, out=1.2):
            vx, vy, vz = verts[li * n + (i % n)]
            dx_, dy_ = vx - x, vy - y
            dl = math.hypot(dx_, dy_) or 1.0
            return (vx + dx_ / dl * out, vy + dy_ / dl * out, vz)
        spread = rnd.choice((2, 2, 3))
        top_ = on(gi, 2, 1.6)
        mid_l, mid_r = on(gi - 1, 1, 1.4), on(gi + 1, 1, 1.4)
        bot_l, bot_r = on(gi - spread, 0, 1.2), on(gi + spread, 0, 1.2)
        b0 = len(fverts)
        fverts += [top_, mid_l, mid_r, bot_l, bot_r]
        ffaces += [[b0, b0 + 1, b0 + 2], [b0 + 1, b0 + 3, b0 + 4, b0 + 2]]
    if fverts:
        g_fan._add(fverts, ffaces, Matrix.Identity(4), smooth=False)



def column_tower(body, gcap, gtal, x, y, z, rx, ry, h, seed=0):
    """(round 3) A tower of columnar basalt (the Devils Tower of this moon): one massive core on a lobed plan, a little
    flared at its foot, its walls made of columns of their own widths packed shoulder to shoulder round it, standing a
    touch proud, up to a near-flat top whose rim steps a little where columns broke off, a few stubs on the plateau;
    round its foot a talus of broken angular blocks and fallen column drums."""
    rnd = random.Random(seed)
    n = 24
    p1 = rnd.uniform(0, 6.28)
    plan = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1.0 + 0.08 * math.sin(3 * a + p1) + rnd.uniform(-0.03, 0.03)
        plan.append((math.cos(a) * rx * k, math.sin(a) * ry * k))
    # (the first render: a straight-sided block, a skyscraper) a stump: broad at its foot, narrowing up to a smaller top
    kit._prism(body[1], x, y, z, plan, [(z, 1.34), (z + h * 0.16, 1.14), (z + h * 0.5, 0.96), (z + h * 0.93, 0.78)])
    # the columns round the walls, shoulder to shoulder, the camera-facing side in full
    a = -math.pi * 1.04
    k = 0
    while a < math.pi * 0.04:
        r_ = rnd.choice((rnd.uniform(4.8, 6.0), rnd.uniform(6.0, 7.6), rnd.uniform(7.6, 9.4)))
        kk = 1.0 + 0.08 * math.sin(3 * a + p1)
        # the columns follow the stump's taper: each a lean prism from the broad foot to the narrower top
        hk = h * rnd.uniform(0.88, 0.95) - rnd.choice((0.0, 0.0, 0.0, 5.0, 11.0))
        ca, sa = math.cos(a) * rx * kk, math.sin(a) * ry * kk
        rr_ = random.Random(seed * 50 + k)
        yaw = math.radians(rr_.uniform(0, 60))
        hp = [(math.cos(yaw + math.pi / 3 * i) * r_, math.sin(yaw + math.pi / 3 * i) * r_) for i in range(6)]
        f0, f1 = 1.3, 0.78 + (0.93 - hk / h) * 0.6
        verts, faces = [], []
        for (zz, f) in ((z, f0), (z + hk, f1)):
            verts += [(x + ca * f * 0.93 + px_, y + sa * f * 0.93 + py_, zz) for (px_, py_) in hp]
        for i in range(6):
            j = (i + 1) % 6
            faces.append([i, j, j + 6, i + 6])
        faces.append([6 + i for i in range(6)])
        from mathutils import Matrix
        body[k % 2]._add(verts, faces, Matrix.Identity(4), smooth=False)
        gcap._add([(x + ca * f1 * 0.93 + px_ * 0.96, y + sa * f1 * 0.93 + py_ * 0.96, z + hk + 1.0) for (px_, py_) in hp] +
                  [(x + ca * f1 * 0.93 + px_, y + sa * f1 * 0.93 + py_, z + hk - 0.2) for (px_, py_) in hp],
                  [[i, (i + 1) % 6, (i + 1) % 6 + 6, i + 6] for i in range(6)] + [[i for i in range(6)]], Matrix.Identity(4), smooth=False)
        a += (r_ * 1.7) / ((rx + ry) * 0.5)
        k += 1
    for j in range(5):                                    # stubs on the plateau, near its rim
        a = rnd.uniform(-math.pi, 0.0)
        cx, cy = x + math.cos(a) * rx * 0.5, y + math.sin(a) * ry * 0.5
        hexcol(body[j % 2], gcap, cx, cy, z + h * 0.9, h * rnd.uniform(0.03, 0.07), rnd.uniform(6, 9), seed=seed * 60 + j, cap=1.0)
    # the talus: broken angular blocks of their own sizes, banked against the foot, and fallen drums
    tal = Geo().lathe([(0.01, 0.0), (rx * 1.85, 0.0), (rx * 1.5, h * 0.06), (rx * 1.28, h * 0.14), (0.01, h * 0.15)], (x, y, z - 1), (x, y, z + h * 0.16),
                      segs=24, squash=(1.0, ry / rx))
    kit._merge(gtal, tal)                                 # the talus apron, rising up the foot
    for k in range(34):
        a = rnd.uniform(math.pi * 1.02, math.pi * 1.98) if k % 4 else rnd.uniform(0, math.pi)
        rr = rnd.uniform(1.15, 1.75)
        bx, by = x + math.cos(a) * rx * rr, y + math.sin(a) * ry * rr
        sz = rnd.uniform(4.0, 10.0) * (1.7 - (rr - 1.15))
        rock(gtal if k % 3 else body[k % 2], (bx, by, z + sz * 0.35 + max(0.0, (1.75 - rr)) * h * 0.08), (sz, sz * 0.75, sz * 0.6), seed=seed * 70 + k,
             jag=0.32, p=1.7, cuts=2)
    for k in range(5):
        a = rnd.uniform(math.pi * 1.1, math.pi * 1.9)
        bx, by = x + math.cos(a) * rx * rnd.uniform(1.15, 1.45), y + math.sin(a) * ry * rnd.uniform(1.15, 1.45)
        L = rnd.uniform(10, 18)
        t = rnd.uniform(-0.6, 0.6)
        fallen(body[k % 2], gcap, (bx - math.cos(t) * L / 2, by - math.sin(t) * L / 4, z + 4), (bx + math.cos(t) * L / 2, by + math.sin(t) * L / 4, z + 3),
               rnd.uniform(4.5, 6.5), seed=seed * 90 + k)


def column_stand(gs, gcap, x, y, z, w, d, hmax, r=6.5, seed=0, peak=0.0, core=0.3, fall=0.7, front=0.45, skip=0.1, gap=0.92):
    """A stand of basalt columns on a hex grid over a w x d footprint: a flat-topped core round `peak` (-1..1
    across x, `core` wide), falling off by `fall` toward the ends and by `front` toward the camera, so the
    tops step down like organ pipes and show their lit caps; a few columns broken short (`skip`). `gs`: the
    body tones' Geos, one picked per column."""
    rnd = random.Random(seed)
    dx, dy = r * 1.74, r * 1.5
    rows = max(1, int(d / dy) + 1)
    for row in range(rows):
        yy = y + d / 2 - row * dy
        v = 1.0 - 2.0 * row / (rows - 1) if rows > 1 else 1.0
        xx = x - w / 2 + (row % 2) * dx / 2
        while xx <= x + w / 2 + 0.1:
            u = (xx - x) / (w / 2)
            off = max(0.0, abs(u - peak) - core) / max(0.05, 1.0 - core)
            prof = max(0.06, 1.0 - fall * off ** 1.3)
            h = hmax * prof * (1.0 - front * (1.0 - v) / 2.0) * rnd.uniform(0.84, 1.06)
            if rnd.random() < skip:
                h *= rnd.uniform(0.3, 0.55)
            if h > 2.5:
                hexcol(gs[rnd.randrange(len(gs))], gcap, xx + rnd.uniform(-0.5, 0.5), yy + rnd.uniform(-0.5, 0.5), z, h, r * gap,
                       seed=rnd.randrange(1 << 20))
            xx += dx


def fallen(g, gcap, p0, p1, r, seed=0):
    """A column toppled onto the dust: a six-sided prism lying from p0 to p1, its broken end a lit facet."""
    L = math.dist(p0, p1)
    g.lathe([(0.01, 0), (r, 0), (r, L - 1.2), (0.01, L - 1.2)], p0, p1, segs=6, rot=(0, 0, 30 + seed % 30))
    t = (L - 1.2) / L
    q = tuple(a + (b - a) * t for a, b in zip(p0, p1))
    gcap.lathe([(0.01, 0), (r * 1.01, 0), (r * 0.96, 1.2), (0.01, 1.2)], q, p1, segs=6, rot=(0, 0, 30 + seed % 30))


def fluted_mesa(g, gcap, gtal, x, y, z, rx, ry, h, seed=0, flutes=None, tier=0.0, tier_dx=0.2, lean=0.0, caprock=None, stubs=True, gullies=0,
                swells=0):
    """A columnar basalt mesa (Devils Tower, not a silo): one mass on a lobed plan of zigzag corners, so its cliffs carry
    sharp vertical ridges that the toon light splits into lit and shaded column faces; a flared foot, a top broken
    into column stubs and notches (not a flat lid), a lit cap rock a touch proud, an optional smaller tier off-centre
    (`tier`: a share of the height), a tall scree skirt with fallen blocks."""
    rnd = random.Random(seed)
    n = flutes or max(14, int((rx + ry) / 3.0))
    p1, p2 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28)
    plan = []
    for i in range(n * 2):
        a = 2 * math.pi * (i + rnd.uniform(-0.15, 0.15)) / (n * 2)
        k = 1.0 + 0.14 * math.sin(2 * a + p1) + 0.08 * math.sin(3 * a + p2) + rnd.uniform(-0.05, 0.04)
        k *= 1.0 if i % 2 == 0 else rnd.uniform(0.88, 0.93)
        plan.append((math.cos(a) * rx * k, math.sin(a) * ry * k))
    # (job 6, the review: boxes with smaller boxes on top, a castle keep) `gullies`: deep grooves scored down the face
    # where the plan's point dips far in, the cliff's own drainage, so the walls read as eroded rock
    rg_ = random.Random(seed + 5)
    for _ in range(gullies):
        i = rg_.randrange(len(plan))
        if math.sin(2 * math.pi * i / len(plan)) < -0.1:   # (on the faces the camera sees)
            px_, py_ = plan[i]
            plan[i] = (px_ * 0.74, py_ * 0.74)
    # (the evidence capture, c410b12: with straight walls above a third of the height and a lit rim round a flat top,
    # the mesas read as ribbed tanks behind the battle; the walls now taper like a butte, the top is the rock's own
    # lit face with no rim, and the broken top steps in larger column stubs)
    kit._prism(g, x, y, z, plan, [(z, 1.3), (z + h * 0.14, 1.1), (z + h * 0.4, 0.98), (z + h * 0.75, 0.9), (z + h, 0.84)])
    if caprock is not None:                              # (job 6, the audit: tin cans) a harder bed on top standing out over the cliffs
        if gullies:                                      # (its edge broken: the bed's rim wanders in and out over the gullies)
            cplan = [(px * rg_.uniform(0.93, 1.04), py * rg_.uniform(0.93, 1.04)) for px, py in plan]
            kit._prism(caprock, x, y, z, cplan, [(z + h * 0.9, 0.86), (z + h * 0.93, 0.97), (z + h + 1.2, 0.95)])
        else:
            kit._prism(caprock, x, y, z, plan, [(z + h * 0.9, 0.86), (z + h * 0.93, 0.95), (z + h + 1.2, 0.93)])
    for k in range(swells):                              # an uneven top: broad low swells of the cap rock, no blocks
        rock(gcap, (x + rg_.uniform(-0.5, 0.5) * rx, y + rg_.uniform(-0.2, 0.3) * ry, z + h + 0.6), (rx * rg_.uniform(0.3, 0.48), ry * 0.45,
             rg_.uniform(6.0, 11.0)), seed=seed + 60 + k, jag=0.08, p=2.4, cuts=2)
    for k in range(rnd.randint(4, 6) if stubs else 0):
        a = rnd.uniform(0, 2 * math.pi)
        rr = rnd.uniform(0.15, 0.6)
        cx, cy = x + math.cos(a) * rx * rr, y + math.sin(a) * ry * rr * 0.6
        cr = rnd.uniform(0.16, 0.3) * rx
        ch = h * rnd.uniform(0.06, 0.18)
        sub = [(math.cos(math.pi / 3 * m + 0.4) * cr, math.sin(math.pi / 3 * m + 0.4) * cr) for m in range(6)]
        kit._prism(g, cx, cy, z + h, sub, [(z + h - 1.0, 1.0), (z + h + ch * 0.7, 0.97), (z + h + ch, 0.9)])
    if tier > 0:
        th = h * tier
        sub = [(px * 0.5 + rx * tier_dx, py * 0.58) for px, py in plan]
        kit._prism(g, x, y, z + h, sub, [(z + h - 1.0, 0.84), (z + h + th, 0.72)])
    n0 = len(gtal.bm.verts)
    gtal.lathe([(0.01, 0.0), (rx * 1.75, 0.0), (rx * 1.42, h * 0.14), (rx * 1.2, h * 0.3), (rx * 1.04, h * 0.44), (0.01, h * 0.45)],
               (x, y, z), (x, y, z + h), segs=26, squash=(1.0, ry / rx * 1.04))
    from world.common import _jitter
    _jitter(gtal, n0, (x, y, z), 0.1, seed + 7, 2.2 / max(1.0, min(rx, ry)))
    for k in range(int(rx / 7)):
        a = rnd.uniform(math.pi * 1.05, math.pi * 1.95)
        r = rnd.uniform(1.15, 1.6)
        bx, by = x + math.cos(a) * rx * r, y + math.sin(a) * ry * r
        bz = z + h * max(0.0, 0.3 - (r - 1.15) * 0.6)
        rock(g, (bx, by, bz), (rnd.uniform(2.5, 6), rnd.uniform(2.5, 5), rnd.uniform(2, 4.5)), seed=seed + 30 + k, jag=0.25, p=2.2, cuts=2)


def vent(pt, st, x, y, z, r, seed=0, rate=1.2, speed=30.0, scale=1.1):
    """A cryo-geyser: a low cone of frost round a dark mouth and a fan of frost on the dust beside it; its
    vapour plume is an ambient emitter (vapour, not light)."""
    gf, gfd, gv = pt.g(B["frost"], outline=0.4), pt.g(B["frost_dk"], outline=0.0), pt.g(B["vent"], outline=0.0)
    gf.lathe([(0.01, 0), (r, 0), (r * 0.64, r * 0.2), (r * 0.32, r * 0.34), (r * 0.25, r * 0.31), (0.01, r * 0.27)], (x, y, z - 1),
             (x, y, z + r * 0.33), segs=18, squash=(1.0, 0.55))
    gv.blob((x, y - 0.6, z + r * 0.3), (r * 0.2, r * 0.1, r * 0.05), p=2.2, cuts=2)
    rock(gfd, (x + r * 1.3, y + 3, z - 1.4), (r * 1.7, r * 0.6, 2.0), seed=seed, jag=0.12, p=2.4, cuts=3)
    st.amb("emit", "bd.puff", (x, y, z + r * 0.4), rate=rate, speed=speed, scale=scale, tint=0xE8E4F4, alpha=0.5, life=1900, drift=2)


def lander(pt, st, x, y, z):
    """(job 6) A lander standing on its pad: a pale disc of fused regolith on the dust, four splayed legs with footpads,
    an octagonal descent stage in foil gold-grey, a white crew cabin on it with a small dark window and a hatch, an
    antenna; a warm light at the hatch (the fiction's)."""
    gm, gh = pt.g(K["metal_dk"], outline=0.4), pt.g(K["hull"], outline=0.5)
    pt.g(B["dust_lt"], outline=0.2).lathe([(0.01, 0), (30, 0), (30, 0.8), (0.01, 0.8)], (x, y, z - 0.6), (x, y, z + 0.2), segs=28, squash=(1.0, 0.5))
    for k in range(4):
        a = math.radians(45 + 90 * k)
        fx, fy = x + math.cos(a) * 19, y + math.sin(a) * 10
        gm.capsule((x + math.cos(a) * 7, y + math.sin(a) * 4, z + 11), (fx, fy, z + 1.2), 1.0)
        gm.lathe([(0.01, 0), (3.0, 0), (2.6, 1.0), (0.01, 1.2)], (fx, fy, z), (fx, fy, z + 1.2), segs=10)
    pt.g(0x8A8270, outline=0.4).lathe([(0.01, 0), (11, 0), (11.5, 6), (10, 8), (0.01, 8)], (x, y, z + 8), (x, y, z + 16), segs=8, rot=(0, 0, 22.5))
    # (round 3, REVIEW's nit: a round white cab with one dark porthole in its middle read as a one-eyed robot) an angular
    # crew cab: six flat faces under a flat top, a wide window off to the right, the hatch to the left
    gh.lathe([(0.01, 0), (8.4, 0), (7.6, 6.2), (5.4, 9.0), (0.01, 9.0)], (x, y, z + 16), (x, y, z + 25), segs=6, rot=(0, 0, 30))
    box(pt.g(B["vent"], outline=0.0), (x + 3.0, y - 6.6, z + 21.6), (2.8, 0.4, 1.0), p=8, cuts=1)
    box(pt.g(K["hull_dk"], outline=0.3), (x - 3.6, y - 6.8, z + 19.2), (1.6, 0.4, 2.8), p=6, cuts=1)
    gm.capsule((x - 4, y + 1, z + 25), (x - 6, y + 1, z + 33), 0.4)
    st.light((x - 3.6, y - 8, z + 19.2), 3)


def obs_dome(pt, st, x, y, z, r, base_h=9.0):
    """A glass dome on a white drum with a dark plinth and a landing ring on struts; two small landing lights
    on the ring's near edge (the only light: the fiction's)."""
    gh = pt.g(K["hull"], outline=0.5)
    cyl(pt.g(B["basalt_dk"], outline=0.4), (x, y, z - 2), (x, y, z + 2.5), r * 1.18, bevel=0.6, segs=28)
    cyl(gh, (x, y, z + 2), (x, y, z + base_h), r * 1.06, bevel=1.0, segs=32)
    pt.g(K["band"], outline=0.3).lathe([(r * 1.07, 0), (r * 1.075, 0), (r * 1.075, 1.8), (r * 1.07, 1.8)], (x, y, z + base_h * 0.5),
                                       (x, y, z + base_h * 0.5 + 1.8), segs=32)
    pt.g(K["glass"], finish="gloss", outline=0.5).lathe(
        [(r * math.cos(math.pi / 2 * k / 10), r * 0.84 * math.sin(math.pi / 2 * k / 10)) for k in range(11)], (x, y, z + base_h),
        (x, y, z + base_h + r * 0.84), segs=32)
    gmetal = pt.g(K["metal"], finish="metal", outline=0.4)
    R = r * 1.7
    gmetal.lathe([(R - 3.0, -1.3), (R + 3.0, -1.3), (R + 3.0, 1.3), (R - 3.0, 1.3)], (x, y, z + base_h * 0.6), (x, y, z + base_h * 0.6 + 1),
                 segs=40, squash=(1.0, 0.55))
    for k in range(7):
        a = math.pi * 2 * k / 7 + 0.35
        px, py = x + math.cos(a) * R, y + math.sin(a) * R * 0.55
        if py > y + R * 0.3:
            continue
        gmetal.capsule((px, py, z - 6), (px, py, z + base_h * 0.6), 1.1)
    gl = pt.g(K["mint"], glow=True)
    for a in (-0.35, 0.35):
        gl.sphere((x + math.sin(a) * R, y - math.cos(a) * R * 0.55 - 1.2, z + base_h * 0.6 + 1.8), 1.3, cuts=2)
    st.light((x, y - r, z + base_h + r * 0.3), 6)


def back(st, P):
    """The giant planet low on the left beside a tall distant butte; flat-topped tablelands with
    stepped tiers along the horizon (no two alike)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    px, py, pz = PLANET
    R = PLANET_R
    pt.g(hz(K["planet"], 0.36), outline=0.0, highlight=False).sphere((px, py, pz), R, cuts=6)    # (round 3: no highlight spot)
    pt.g(hz(0xC4C0D4, 0.3), outline=0.0).sphere(MOON2[:3], MOON2[3], cuts=4)
    # (job 6: its bands are painted on its surface in back_paint, by latitude on the tilted axis; drawn as solids their
    # rims read as hoops round a ball)
    ridge(st, hz(0x5B5A64, 0.42), -300, 1500, -60, 120, 1440, 71, lumps=8, jag=0.08, peaks=False)
    body = [pt.g(hz(B["basalt_md"], 0.4), outline=0.0), pt.g(hz(B["basalt_md"], 0.4), outline=0.0)]
    cap = pt.g(hz(B["basalt_lt"], 0.4), outline=0.0)
    tal = pt.g(hz(B["scree"], 0.42), outline=0.0)
    # (the back strip's foot is cut and faded near z 60 at this depth: the tablelands rise well above it, or they float)
    # (job 5: one tall thin butte, a low one, a tall one and a middling one, and the gap at x -20..394 where the planet
    # hangs; five flat tops stood at one height)
    # (job 6, the audit: tin cans with a lid and a lip) mesas of columnar basalt: broad gullies down their walls, a
    # harder caprock standing out over them, uneven tops, scree aprons widening to the plain
    # (round 3, REVIEW: still boxes with a lid) mesas as erosion leaves them (badland_mesa): a thin dark caprock over
    # slopes cut by gullies with scree fans, each of its own height and width; the one at the right breaking into two
    # buttes with a saddle of scree between them
    capd = pt.g(hz(mixc(B["basalt_dk"], 0x1E1830, 0.3), 0.32), outline=0.0)    # (round 3b: a step darker than the slopes)
    fan = pt.g(hz(B["dust_lt"], 0.4), outline=0.0)
    for (x, y, rx, ry, h, seed, gl) in ((470, 1360, 40, 28, 172, 3, 3), (-150, 1400, 120, 48, 104, 5, 5), (700, 1400, 140, 44, 58, 7, 4),
                                        (1040, 1390, 100, 42, 146, 9, 6), (1300, 1410, 66, 40, 96, 11, 4), (1452, 1404, 52, 36, 118, 13, 4)):
        badland_mesa(body[seed % 2], capd, fan, x, y, 40, rx, ry, h, seed=seed, gullies=gl)
    tal.blob((1376, 1400, 44), (60, 30, 10), p=2.2, cuts=2)          # the saddle of scree between the two buttes
    pt.flush(st)


def far(st, P):
    """The moon's ridge, the plain with a rift, the landmark column tower off-centre, the dish's outcrop, two
    geyser vents, one dome."""
    pt = Parts()
    rnd = random.Random(51)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    ridge(st, hz(0x62616A, 0.3), -300, 1500, -20, 150, 560, 7, lumps=8, jag=0.1, peaks=False)
    # the plain: broad low swells (no hill at the rift, x 860-1010, where the ridge shows through)
    g = pt.g(B["dust"], outline=0.0)
    for x, rx, h, seed in ((-170, 250, 92, 1), (250, 230, 78, 2), (620, 240, 84, 3), (1240, 290, 96, 4)):
        kit.hill(g, x, 330, -10, rx, 90, h, seed=seed, jag=0.05, p=2.3)
    kit.hill(pt.g(B["dust_dk"], outline=0.0), 930, 420, -30, 120, 70, 70, seed=6, jag=0.05, p=2.3)
    for i, (x, rx) in enumerate(((-60, 16), (300, 11), (560, 22), (1140, 14), (1390, 19))):
        crater(pt, x, rnd.uniform(246, 260), rnd.uniform(44, 70), rx, seed=i)
    # (the far mesas a step lighter than the near rock: depth by value, and they stand clear of the dark sky)
    body = [pt.g(B["basalt_md"], outline=0.4), pt.g(0x626169, outline=0.4)]
    cap = pt.g(B["basalt_lt"], outline=0.3)
    scree = pt.g(B["scree"], outline=0.3)
    # 1. the landmark: a great column tower (flat top, steep flanks) with a scree skirt and toppled columns
    # (job 5: a third taller, the left half's landmark)
    # (round 3, REVIEW: a white striped bucket, every flute alternating evenly, a smooth white lump for a base) a tower of
    # basalt columns: hexagonal columns of their own widths packed in a lobed plan, taller toward the middle and stepped
    # at their own heights at the top, the outer ones shorter; at its foot a talus of broken blocks and fallen drums
    column_tower(body, cap, pt.g(B["scree"], outline=0.4), TOWER[0], TOWER[1], 50, TOWER[2], TOWER[3], TOWER[4], seed=41)
    for k, (p0, p1, r) in enumerate((((604, 262, 60), (636, 258, 58), 5.6), ((758, 254, 58), (796, 262, 61), 6.0), ((646, 250, 57), (662, 246, 56), 5.0))):
        fallen(body[k % 2], cap, p0, p1, r, seed=k)
    # 2. (job 6, the audit: the column build four times) the dish on a crater's rim (left): a raised ring wall of
    # broken rock round a dark floor, rays of pale ejecta on the plain, a short mast to the dish, a beacon above
    # (round 3, REVIEW: a ring of rounded boulders round a flat dark floor with the mast standing in its middle, a
    # pebble-ringed pond with a pole) the crater as a hole: its rim a raised lip of the ground's dust, broken by angular
    # slabs of basalt tipped every way, its floor in the near rim's own shadow with only the far inner wall catching the
    # light; the dish's mast out of the hole, standing on the rim's solid lip on a footing
    # (x30, the capture: the rim's outer face leaned out over its foot, dark in its own shade, and the crater read as a
    # boat's hull with a mast) the rim's outer face slopes up from the plain in the plain's own dust, so the crater shows
    # as a low lip with its far inner wall lit and its floor in shadow
    gcr, grim = pt.g(B["dust"], outline=0.3), pt.g(B["basalt_md"], outline=0.4)
    # (x33, REVIEW's nit at desktop 2x: a raised dark tray with a line across it from slab to slab) the floor sunk
    # below the near lip, so the lip hides its front; no lit band across it
    gcr.lathe([(0.01, 0), (74, 0), (64, 10), (60, 13), (50, 4.4), (0.01, 3.6)], (190, 288, 52), (190, 288, 66), segs=36, squash=(1.0, 0.55))
    pt.g(B["vent"], outline=0.0, highlight=False).blob((190, 293, 56.3), (42, 13, 0.4), p=2.3, cuts=2)     # the floor in shadow
    for k in range(9):
        a = math.radians(-160 + k * 40 + rnd.uniform(-8, 8))
        w_, t_ = rnd.uniform(9, 15), rnd.uniform(4, 9)
        if k in (0, 8):                                  # (the mast's lip on the left: no slab there)
            continue
        box(grim, (190 + math.cos(a) * 60, 288 + math.sin(a) * 33, 63 + t_ * 0.25), (w_ * 0.62, 4.0, t_ * 0.42), p=12, cuts=1,
            rot=(rnd.uniform(-18, 18), rnd.uniform(-22, 22), math.degrees(a) + 90 + rnd.uniform(-25, 25)))
    for k in range(7):                                   # (the ejecta's draws: rays as tubes read as spider legs; none now)
        rnd.uniform(-10, 10)
        rnd.uniform(70, 130)
        rnd.uniform(2.2, 3.4)
    dx, dy, dz = DISH
    gi = pt.g(K["metal_dk"], outline=0.4)
    box(pt.g(B["basalt_md"], outline=0.4), (dx, dy, 65.0), (6.5, 4.5, 2.2), p=30, cuts=1)       # its footing on the lip
    for sx in (-4, 4):
        gi.capsule((dx + sx, dy, 66), (dx + sx * 0.25, dy, dz - 6), 1.3)
    gi.capsule((dx, dy, dz - 6), (dx, dy, dz + 20), 0.6)
    st.amb("blink", "bd.light", (dx, dy, dz + 22), period=1500, tint=0xF6C6E4)
    # 3. (job 6) a broken column field on the right: a stand of single columns, many snapped short, toppled ones round it
    # (the audit: the same column build four times; the tower is the one stand of tall pipes now) a field of low stubs
    # snapped near the ground, a pavement of hexagonal tops, a few a little taller
    column_stand(body, cap, 1320, 280, 60, 210, 46, 30, r=7.0, seed=61, peak=0.2, core=0.35, fall=0.6, front=0.6, skip=0.55)
    for k, (p0, p1, r) in enumerate((((1238, 258, 63), (1270, 250, 61), 6.0), ((1372, 252, 62), (1410, 262, 64), 6.6), ((1300, 246, 60), (1286, 238, 59), 5.4))):
        fallen(body[k % 2], cap, p0, p1, r, seed=20 + k)
    # 4. the geysers (vapour plumes) and one dome with its landing ring
    vent(pt, st, 452, 258, 60, 13, seed=71, rate=1.3, speed=32, scale=1.15)
    vent(pt, st, 1084, 262, 64, 10, seed=72, rate=0.9, speed=26, scale=0.95)
    lander(pt, st, 972, 238, 58)                           # (job 6, the review: a domed saucer hung over the base)
    # (round 3, REVIEW's nit: white pills lying on the slope read as marshmallows) square cargo crates, a smaller one
    # stacked on each, a dark stencil band
    for x, z, w in ((1034, 60, 12), (918, 58, 9)):
        box(pt.g(K["hull_dk"], outline=0.4), (x, 228, z + 4.2), (w * 0.6, 6.0, 4.2), p=30, cuts=1)
        box(pt.g(K["hull"], outline=0.4), (x + w * 0.18, 229, z + 11.0), (w * 0.36, 4.6, 2.6), p=30, cuts=1)
        box(pt.g(K["metal_dk"], outline=0.0), (x, 221.8, z + 5.0), (w * 0.6 + 0.05, 0.3, 0.6), p=8, cuts=1)
    st.light((1034, 220, 66), 4)
    st.mark("column tower", "landmark", (612, 264, 50), (790, 344, 50 + TOWER[4] + 8))          # (job 6: the HUD fit guard)
    pt.flush(st)


def far_paint(arr, f, depth, normals):
    """(job 6, the audit: the hero's lit side catching the planet's light with a hard terminator) the forms lit from the
    low light on the left with a hard edge between light and shade (no air on the moon: no soft falloff). (round 3,
    REVIEW: a white striped bucket) the column tower lit as one round body: its sunward two thirds a light grey, the
    right third in deep shadow where only the columns' edges catch the light; the stripes follow the columns, not every
    flute."""
    import numpy as np
    from world.scenes import skypaint
    sun = (-0.85, -0.3, 0.42)
    arr = skypaint.sun_shade(arr, normals, sun=sun, lit=0xE8E4FF, shade=0x1E1830, kl=0.16, ks=0.32, soft=0.04)
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    tx, ty, trx, try_, th = TOWER
    hero = ((np.abs(X - tx) < trx * 1.6) & (Y > ty - try_ * 1.7) & (Y < ty + try_ * 1.6) & (Z > 52) & (depth[..., 3] > 0.5)).astype(np.float32)
    # (round 3b, the capture: the body's terminator cut the talus apron in two with a vertical line, its lit half white
    # as snow) the talus and its blocks lit by their own faces: the body's light only above the apron
    hero *= skypaint._smooth(50 + th * 0.12, 50 + th * 0.2, Z)
    L = np.array(sun, np.float32)
    L /= np.linalg.norm(L)
    bx = np.clip((X - tx) / (trx * 1.05), -1.0, 1.0)                       # the body's own normal across the tower
    nb = np.stack([bx, -np.sqrt(np.clip(1.0 - bx * bx, 0.0, 1.0)), np.zeros_like(bx)], -1)
    db = (nb * L[None, None, :]).sum(-1)
    df = (normals[..., :3] * L[None, None, :]).sum(-1)
    body_lit = skypaint._smooth(-0.02, 0.12, db)
    edge = skypaint._smooth(0.45, 0.7, df) * (1.0 - body_lit)                # the column edges catching it in the shade
    face = 0.82 + 0.3 * skypaint._smooth(-0.1, 0.5, df)                     # the columns' own faces, a step apart
    k = (0.5 + 0.7 * body_lit) * face + edge * 0.5
    out = arr.copy()
    lit = np.clip(arr[..., :3] * k[..., None] + 0.04 * body_lit[..., None], 0.0, 1.0)
    out[..., :3] = out[..., :3] * (1.0 - hero[..., None]) + lit * hero[..., None]
    return out


far_paint.wants_depth = True
far_paint.wants_normals = True


def back_paint(arr, f, depth, normals):
    """(job 6) The planet and the far mesas lit from the same low light on the left: the mesas' lit flanks (the back
    strip had one flat value), and the planet's night side: past its terminator the disc sinks almost to the sky's
    violet, so it hangs as a gibbous world lit from the scene's sun, not a flat lilac disc."""
    import numpy as np
    from world.scenes import skypaint
    sun = (-0.85, -0.3, 0.42)
    arr = skypaint.sun_shade(arr, normals, sun=sun, lit=0xE8E4FF, shade=0x1E1830, kl=0.12, ks=0.34, soft=0.1)
    px, py, pz = PLANET
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    m = ((((X - px) ** 2 + (Y - py) ** 2 + (Z - pz) ** 2) < (PLANET_R + 2.0) ** 2) & (depth[..., 3] > 0.5)).astype(np.float32)
    mx, my, mz, mr = MOON2
    m2 = ((((X - mx) ** 2 + (Y - my) ** 2 + (Z - mz) ** 2) < (mr + 1.5) ** 2) & (depth[..., 3] > 0.5)).astype(np.float32)
    L = np.array(sun, np.float32)
    L /= np.linalg.norm(L)
    d = (normals[..., :3] * L[None, None, :]).sum(-1)
    out = arr.copy()
    # its cloud bands, by latitude on the tilted axis (they curve as the axis leans toward us), soft-edged, uneven
    ta, ts = (math.radians(a) for a in PLANET_TILT)
    ax = (math.sin(ts) * math.cos(ta), -math.sin(ta), math.cos(ts) * math.cos(ta))
    lat = (X - px) * ax[0] + (Y - py) * ax[1] + (Z - pz) * ax[2]
    band = np.zeros_like(lat)
    for dz, w, k in ((22, 11.0, 0.85), (-16, 8.0, 0.7), (44, 6.0, 0.6), (-46, 5.0, 0.55), (4, 3.0, 0.45), (-62, 4.0, 0.4)):
        band = np.maximum(band, (1.0 - skypaint._smooth(w * 0.35, w * 0.65, np.abs(lat - dz))) * k)
    band *= m
    bc = mixc(K["planet_band"], 0x241C3C, 0.32)
    out[..., :3] = out[..., :3] * (1.0 - band[..., None] * 0.8) + rgb01(bc)[None, None, :] * band[..., None] * 0.8
    # (round 3, REVIEW: a light oval on its top read as a hole or an ice cap) lit as a gibbous: the limb toward the sun the
    # brightest, a soft terminator, the night side sinking to the sky's violet
    day = skypaint._smooth(-0.25, 0.55, d)
    out[..., :3] = out[..., :3] * (1.0 + 0.16 * (day * m)[..., None])
    night = (1.0 - skypaint._smooth(-0.3, 0.12, d)) * np.maximum(m * 0.78, m2 * 0.8)
    out[..., :3] = out[..., :3] * (1.0 - night[..., None]) + rgb01(0x2C2448)[None, None, :] * night[..., None]
    out[..., :3] = np.clip(out[..., :3], 0.0, 1.0)
    return out


back_paint.wants_depth = True
back_paint.wants_normals = True


def mid(st, P):
    """The near bank: dust with column paving, a broken column stand in the foreground (off-centre left), the
    landing pad, the greenhouse dome, the outpost's modules of different builds and a lattice mast."""
    pt = Parts()
    rnd = random.Random(61)
    # 1. the bank: irregular lumps of dust (widths and heights vary; a dip at x 410-480 shows the far plain)
    g = pt.g(B["dust_dk"], outline=0.0)
    x = -320.0
    while x < 1480:
        w = rnd.uniform(150, 260)
        h = 30 if 400 < x + w / 2 < 490 else rnd.uniform(38, 48)
        rock(g, (x + w / 2, 84, 6), (w * 0.6, 60, h), seed=int(x) + 400, jag=0.03, p=2.4)
        x += w * rnd.uniform(0.55, 0.7)
    gr = pt.g(B["scree"], outline=0.5)
    for i in range(9):
        s = rnd.uniform(3.5, 9)
        rock(gr, (rnd.uniform(-250, 1450), rnd.uniform(34, 48), 40), (s, s * 0.8, s * 0.7), seed=200 + i, jag=0.25)
    body = [pt.g(B["basalt"], outline=0.5), pt.g(B["basalt_md"], outline=0.5)]
    cap = pt.g(B["basalt_lt"], outline=0.4)
    # 2. column paving where the bank breaks through (low tops, stepping)
    # (job 6, the audit: a dotted row of identical discs) the outpost's solar field: panels on frames tilted to the
    # light, two rows of their own lengths, a cable running back to the habitat
    gpn, gfr = pt.g(0x3E3A5A, finish="gloss", outline=0.3), pt.g(K["metal_dk"], outline=0.3)
    for k, (x0, n, yy) in enumerate(((150, 4, 70), (166, 3, 86))):
        for j in range(n):
            cx_ = x0 + j * 24 + (k * 6)
            gfr.capsule((cx_, yy, 38), (cx_, yy, 45), 0.7)
            gpn.slab([(cx_ - 10, 44), (cx_ + 10, 44), (cx_ + 10, 50), (cx_ - 10, 50)], yy - 1.5, 0.8, rot=(28, 0, 0), origin=(cx_, yy, 47))
    pt.g(0x2A2836, outline=0.0).capsule((150, 74, 39.2), (-90, 76, 39.6), 0.7)
    column_stand(body, cap, 760, 78, 36, 70, 16, 14, r=6.6, seed=82, peak=-0.3, core=0.3, fall=0.7, front=0.5, skip=0.2)
    # 3. the foreground piece: (job 6, the review: a second column build, black, darker than the hero) a lava-tube
    #    skylight: the roof of a lava tube fallen in, a dark pit in the dust, its rim broken basalt slabs, the stubs of a
    #    few columns at its lip, the pit's far wall catching the light; low, so the tower stays the one stand of pipes
    gsc = pt.g(B["scree"], outline=0.4)
    sx_, sy_, sz_ = 352, 60, 40
    pt.g(B["vent"], outline=0.0, highlight=False).blob((sx_, sy_, sz_ + 0.4), (40, 16, 1.0), p=2.3, cuts=2)
    pt.g(B["basalt_md"], outline=0.3).slab([(sx_ - 34, sz_ + 0.6), (sx_ + 34, sz_ + 0.6), (sx_ + 26, sz_ - 9), (sx_ - 28, sz_ - 9)], sy_ + 8, 3.0)
    rr_ = random.Random(831)
    for k in range(11):                                  # the rim: broken slabs tipped into the pit
        a_ = 2 * math.pi * k / 11 + rr_.uniform(-0.15, 0.15)
        # (round 3, REVIEW on the crater: rounded cushion boulders read as a pond's pebbles) angular slabs, tipped every way
        w_, d_, t_ = rr_.uniform(7, 12), rr_.uniform(4, 6), rr_.uniform(2.0, 4.0)
        box(pt.g(B["basalt_md"] if k % 2 else B["dust_dk"], outline=0.4), (sx_ + math.cos(a_) * 44, sy_ + math.sin(a_) * 18, sz_ + 1.6),
            (w_ * 0.7, d_ * 0.7, t_ * 0.55), p=12, cuts=1,
            rot=(rr_.uniform(-20, 20), rr_.uniform(-25, 25), math.degrees(a_) + 90 + rr_.uniform(-30, 30)))
    for k, (dx, h_) in enumerate(((-30, 16), (-20, 22), (24, 13))):   # column stubs at its lip
        hexcol(pt.g(B["basalt_md"], outline=0.5), cap, sx_ + dx, sy_ + 10, sz_, h_, 6.0, seed=850 + k)
    fallen(body[1], cap, (394, 36, 44), (440, 30, 41), 6.6, seed=3)
    # 4. the outpost (left, mostly behind the base): a long habitat, a two-level block and a link tube
    # (job 6, the review: teal glow is the stock sci-fi light) the outpost's windows and lights warm, as lamps behind glass
    habitat(pt, st, -170, 72, 38, 132, 21, berm=True, window=BM_WINDOW)
    # (round 3, REVIEW: a white box with three lights, an appliance) the workshop block in the hull's darker tone, a
    # sandbag wall banked to its window sills, regolith heaped on its roof
    # (round 3, REVIEW again: a pale rounded body under a dark disc lid, a stripe, three lights at its foot and a mast
    # through the lid, a rice cooker) a low habitat buried under a berm of the ground's dark regolith running back from
    # the camera; only its end wall shows, in the hull's dark metal, with a framed airlock and one small lit window,
    # sandbag courses stepping down on either side of it; the mast stands beside it on its own footing, held by guys
    gberm = pt.g(B["dust_dk"], outline=0.4)
    rock(gberm, (-18, 100, 40), (42, 34, 20), seed=77, jag=0.07, p=2.3)
    rock(gberm, (-18, 78, 56.5), (21, 9, 6.5), seed=78, jag=0.1, p=2.3)          # the berm's lip over the end wall
    gwall = pt.g(mixc(K["metal_dk"], B["basalt_md"], 0.4), outline=0.45)
    box(gwall, (-18, 70.5, 48.5), (16, 2.2, 9.5), p=10, cuts=1)
    box(pt.g(K["metal_dk"], outline=0.35), (-25, 68.0, 47.2), (5.6, 0.9, 7.4), p=8, cuts=1)     # the airlock's frame
    box(pt.g(B["vent"], outline=0.0), (-25, 67.3, 46.6), (4.0, 0.5, 6.2), p=6, cuts=1)           # its door
    box(pt.g(BM_WINDOW, glow=True), (-8.5, 68.0, 51.5), (2.6, 0.4, 1.8), p=4, cuts=1)          # one small window
    st.light((-8.5, 66, 51.5), 4)
    gsw = pt.g(mixc(B["dust"], B["dust_dk"], 0.35), outline=0.3)
    for side, x0 in ((-1, -36.5), (1, 0.5)):                  # the sandbag courses, stepping down away from the wall
        for c in range(3):
            n_ = 3 - c
            for j in range(n_):
                xx = x0 + side * (j * 8.6 + c * 2.2) + (c % 2) * side * 4.3
                gsw.blob((xx, 67.4 + c * 0.6, 41.4 + c * 3.3), (4.4, 2.6, 1.8), p=2.6, cuts=2)
    pt.g(K["hull_dk"], outline=0.4).capsule((-104, 76, 50), (-52, 88, 48), 5.6)                 # the link tube, into the berm
    gi = pt.g(K["metal_dk"], outline=0.4)
    mx_, my_ = 30.0, 80.0
    box(pt.g(B["basalt_md"], outline=0.4), (mx_, my_, 41.4), (4.6, 4.6, 1.8), p=30, cuts=1)      # the mast's footing
    gi.capsule((mx_, my_, 43), (mx_, my_, 138), 1.4, 1.1)
    for (ax_, ay_) in ((mx_ - 20, my_ - 9), (mx_ + 19, my_ - 7), (mx_ + 2, my_ + 20)):         # its guys, to anchors in the dust
        gi.capsule((mx_, my_, 112), (ax_, ay_, 40.6), 0.22)
        box(gi, (ax_, ay_, 40.6), (1.2, 1.2, 0.8), p=8, cuts=1)
    pt.g(K["hull"], finish="gloss", outline=0.4).lathe([(0.01, 0), (8, 1.6), (9, 3.6), (0.01, 1.8)], (mx_ + 1, my_ - 1, 124), (mx_ + 7, my_ - 6, 129), segs=16)
    st.amb("blink", "bd.light", (mx_, my_, 142), period=1200, tint=0xD8FFF0)
    # 5. the landing pad (round 3, REVIEW: a pad that reads): a graded disc flat on the dust, a painted ring, the scorch of
    #    landings radiating from its middle, landing lights on its near edge; the shuttle comes down onto it (props)
    px, py, pz = PAD
    pt.g(B["dust_lt"], outline=0.4).lathe([(0.01, 0), (56, 0), (54, pz - 40), (0.01, pz - 40)], (px, py, 40), (px, py, pz), segs=28, squash=(1.0, 0.5))
    pt.g(K["band"], outline=0.0, highlight=False).lathe([(19, 0), (23, 0), (23, 0.4), (19, 0.4)], (px, py, pz + 0.05), (px, py, pz + 0.45), segs=28,
                                                        squash=(1.0, 0.5))
    gbl = pt.g(0x3E3A46, outline=0.0, highlight=False)
    rbl = random.Random(57)
    for k in range(11):
        a = 2 * math.pi * k / 11 + rbl.uniform(-0.2, 0.2)
        L = rbl.uniform(14, 30)
        gbl.blob((px + math.cos(a) * (8 + L * 0.5), py + math.sin(a) * (4 + L * 0.25), pz + 0.2), (L * 0.5, 1.6, 0.2), p=2.2, cuts=1,
                 rot=(0, 0, math.degrees(math.atan2(math.sin(a) * 0.5, math.cos(a)))))
    gbl.blob((px, py, pz + 0.15), (12, 6, 0.2), p=2.2, cuts=1)
    gl = pt.g(BM_LAMP, glow=True)
    for a in (-120.0, -90.0, -60.0):
        r = math.radians(a)
        gl.sphere((px + math.cos(r) * 54, py + math.sin(r) * 27 - 1, pz + 0.8), 1.6, cuts=2)
    st.light((px, py - 22, pz + 2), 7)
    # 6. the greenhouse dome (its plants under glass)
    gh = pt.g(K["hull"], outline=0.5)
    cyl(gh, (900, 80, 40), (900, 80, 50), 40, bevel=1.2, segs=32)
    pt.g(K["plant"], outline=0.4).blob((900, 84, 56), (30, 18, 9), p=2.2)
    pt.g(K["glass"], finish="gloss", outline=0.5).lathe([(36 * math.cos(math.pi / 2 * k / 10), 30 * math.sin(math.pi / 2 * k / 10)) for k in range(11)],
                                                       (900, 80, 50), (900, 80, 80), segs=32)
    st.light((900, 46, 60), 5)
    # (item 15, the identity pass: the Moon outpost) the crew's quarters beside the greenhouse, joined by a pressurised
    # walkway on low trestles (REVIEW's nit: two smooth hemispheres side by side, the walkway hidden, read as a matched
    # pair of bubbles) a module of another build: a short white drum with a band and a row of warm portholes under a low
    # hull cap, its hatch facing the pad, set a walkway's length clear of the greenhouse so the tube shows between them
    hx_, hy_ = 990.0, 84.0
    cyl(gh, (hx_, hy_, 40), (hx_, hy_, 58), 20, bevel=1.0, segs=28)
    pt.g(K["band"], outline=0.3).lathe([(20.1, 0), (20.3, 0), (20.3, 1.6), (20.1, 1.6)], (hx_, hy_, 49.6), (hx_, hy_, 51.2), segs=28)
    pt.g(K["hull"], outline=0.45).lathe([(19.4 * math.cos(math.pi / 2 * k / 8), 8.5 * math.sin(math.pi / 2 * k / 8)) for k in range(9)],
                                        (hx_, hy_, 58), (hx_, hy_, 66.5), segs=28)                   # the low cap
    box(pt.g(K["hull_dk"], outline=0.4), (hx_, hy_, 58.4), (3.0, 3.0, 0.8), p=8, cuts=1)            # a vent on the cap
    gwn = pt.g(BM_WINDOW, glow=True)
    for a in (-116.0, -90.0, -64.0):                     # the portholes, warm
        r_ = math.radians(a)
        gwn.sphere((hx_ + math.cos(r_) * 19.9, hy_ + math.sin(r_) * 19.9, 54.2), 1.9, cuts=2)
    ah = math.radians(-140.0)
    box(pt.g(K["hull_dk"], outline=0.4), (hx_ + math.cos(ah) * 20.2, hy_ + math.sin(ah) * 20.2, 45.2), (3.4, 0.8, 4.4), p=8, cuts=1,
        rot=(0, 0, -140.0 + 90.0))                                                                   # its hatch, toward the pad
    gwk2 = pt.g(K["hull_dk"], outline=0.4)
    gwk2.capsule((936, 84, 47), (972, 84, 47), 3.6, 3.6)                                             # the walkway
    for wx_ in (950, 962):
        gwk2.capsule((wx_, 84, 40), (wx_, 84, 43.6), 0.9)
    gbw = pt.g(K["band"], outline=0.0, highlight=False)
    for wx_ in (944, 956, 967):                          # its ribs
        cyl(gbw, (wx_ - 0.6, 84, 47), (wx_ + 0.6, 84, 47), 3.85, bevel=0.1, segs=16)
    st.light((hx_, 63, 54), 4)
    # 7. the right-hand modules: a hangar (half drum), a short habitat, a lattice mast with a beacon
    # (round 3, REVIEW: a flat white pill) the hangar vault under its regolith too: a mound over it, its door in a framed
    # portal facing the pad, the vault's white end showing
    ghg = pt.g(K["hull"], outline=0.5)
    hg = Geo()
    hg.capsule((1090, 80, 40), (1190, 80, 40), 26, 26, segs=24)
    hg.clip((1140, 80, 40), (0, 0, -1))
    kit._merge(ghg, hg)
    rock(pt.g(B["dust_dk"], outline=0.45), (1146, 84, 44), (52, 34, 34), seed=1146, jag=0.05, p=2.3, cuts=3)
    box(pt.g(K["hull_dk"], outline=0.45), (1140, 51.2, 52), (19, 1.6, 13), p=8, cuts=1)          # the portal
    box(pt.g(B["vent"], outline=0.0), (1140, 49.6, 50.5), (14, 0.5, 10.5), p=6, cuts=1)            # the door
    gsb2 = pt.g(mixc(B["dust"], B["dust_dk"], 0.35), outline=0.3)
    for c in range(2):
        for j in range(11):
            xx = 1096 + j * 8.6 + (c % 2) * 4.3
            if abs(xx - 1140) > 20:
                gsb2.blob((xx, 52.0, 41.6 + c * 3.4), (4.4, 2.2, 1.8), p=2.6, cuts=2)
    habitat(pt, st, 1290, 76, 40, 84, 16, windows=3, berm=True, window=BM_WINDOW)
    gwk = pt.g(K["hull_dk"], outline=0.4)                 # a pressurised walkway from the hangar to it, on low trestles
    gwk.capsule((1196, 76, 52), (1242, 76, 52), 4.2, 4.2)
    for xx in (1206, 1230):
        gwk.capsule((xx, 76, 40), (xx, 76, 48), 1.0)
    tip = kit.lattice_mast(gi, 1390, 70, 40, 118, base=6.5, segs=9)
    st.amb("blink", "bd.light", (tip[0], tip[1], tip[2] + 2), period=1300, tint=0xF6C6E4)
    pt.flush(st)


# -- props ----------------------------------------------------------------------------------------
def _shuttle(flame, warm=False):
    def build(rig0):
        rig0.joint("s", "all", (0, 0, 0), scale=1.45)
        rig = _Into(rig0, "s")
        rig.part("all", Geo().blob((0, 0, 12), (20, 7, 6.4), p=2.6, taper=(1.0, 0.8)), "#E6E4F0", finish="gloss", outline=0.5)
        rig.part("all", Geo().blob((10, -2, 15), (6, 4.6, 3.4), p=2.4), "#6E48B8", finish="gloss", outline=0.4)
        g = Geo().slab([(-18, 10), (-6, 10), (-14, 22), (-20, 22)], 0, 2.4)
        rig.part("all", g, "#7460B0", outline=0.4)
        g = Geo()
        for sx in (-12, 10):
            g.capsule((sx, 0, 6), (sx - 4, 0, 0), 1.0)
            g.blob((sx - 4.6, 0, 0), (3, 2, 0.8), p=3.0)
        rig.part("all", g, "#5E5C70", outline=0.3)
        if flame:
            k = 1.0 if flame == 1 else 1.35
            rig.part("all", Geo().blob((-21, 0, 10), (5 * k, 3, 2.6), p=2.0, taper=(1.0, 1.0), rot=(0, 0, 0)), glow="#FFD9AE" if warm else "#9CF0D4",
                     outline=0)
            rig.part("all", Geo().blob((-6, 0, 3), (3, 2.4, 5 * k), p=2.0, taper=(0.25, 1.0)), glow="#FFF1DE" if warm else "#BFF3E0", outline=0)
    return build


class _Into:
    """Routes parts added to "all" onto another joint (a scaled sub-joint)."""

    def __init__(self, rig, joint):
        self.rig = rig
        self.j = joint

    def part(self, joint, geo, *a, **k):
        return self.rig.part(self.j if joint == "all" else joint, geo, *a, **k)


def _rover(rig):
    rig.part("all", Geo().blob((0, 0, 9), (14, 6, 4.6), p=3.6), "#E6E4F0", outline=0.5)
    rig.part("all", Geo().blob((6, -1, 14), (6, 4.4, 3.2), p=2.6), "#6E48B8", finish="gloss", outline=0.4)
    rig.part("all", Geo().capsule((-8, 0, 13), (-8, 0, 24), 0.6), "#5E5C70", outline=0.2)
    rig.part("all", Geo().sphere((-8, 0, 25), 1.4, cuts=2), glow="#FFB45E", outline=0)          # (job 6: an amber beacon, not mint)
    for k in range(2):
        rig.joint(f"w{k}", "all", (0, 0, 0), hidden=True)
        g = Geo()
        for x in (-9, 0, 9):
            g.lathe([(0, -0.9), (3.6, -0.9), (3.6, 0.9), (0, 0.9)], (x, -6, 3.6), (x, -7, 3.6), segs=10, rot=(0, 0, 18 * k))
        rig.part(f"w{k}", g, "#4A4858", outline=0.4)


def _dish(rig):
    rig.joint("d", "all", (0, 0, 0))
    g = Geo().lathe([(0.01, 0), (12, 2.4), (14, 6), (13, 6.4), (0.01, 3)], (0, 0, 0), (-0.6, -1, 0.2), segs=20)
    rig.part("d", g, "#D8D6E4", finish="gloss", outline=0.4)
    rig.part("d", Geo().capsule((0, -1, 0.5), (0, -9, 1.2), 0.7), "#5E5C70", outline=0.2)
    rig.part("d", Geo().sphere((0, -9.6, 1.3), 1.1, cuts=2), glow="#FFE2BC", outline=0)


def props():
    px, py, pz = PAD
    pad = scr((px, py, pz), MID_E)
    land = [pad[0], pad[1]]
    plist = [
        Prop("shuttle", "mid", _shuttle(1, warm=True), [{}], (86, 46, 10), pad[1]),
        Prop("shuttleb", "mid", _shuttle(2, warm=True), [{}], (86, 46, 10), pad[1]),
        Prop("parked", "mid", _shuttle(0), [{}], (86, 46, 10), pad[1]),
        Prop("rover", "mid", _rover, [{"w0": {"show": True}}, {"w1": {"show": True}}], (40, 30, 3), -58),
        Prop("dish", "far", _dish, [{"d": {"rz": a}} for a in (-34, -12, 12, 34)], (36, 20, 18), scr(DISH, FAR_E)[1]),
    ]
    sprites = [
        {"kind": "path", "layer": "mid", "fps": 10, "periodS": 40,
         "keys": [[0, land[0] + 150, -330, 0, 0], [1.2, land[0] + 130, -290, 1, 1], [7, land[0], land[1], 1, 0], [7.05, land[0], land[1], 0, 0],
                  [16.95, land[0], land[1], 0, 0], [17, land[0], land[1], 1, 1], [23, land[0] - 130, -300, 1, 0], [24.2, land[0] - 150, -340, 0, 0]],
         "face": "fixed", "group": [{"frames": ["shuttle_0", "shuttleb_0"], "dx": 0, "dy": 0}]},
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 40, "keys": [[7, land[0], land[1], 1], [17, land[0], land[1], 1]],
         "face": "fixed", "group": [{"frames": ["parked_0"], "dx": 0, "dy": 0}]},
        {"kind": "path", "layer": "mid", "fps": 4, "periodS": 150, "keys": [[0, -330, -57, 1], [150, 1540, -57, 1]],
         "group": [{"frames": ["rover_0", "rover_1"], "dx": 0, "dy": 0}]},
    ]
    # (job 6, the audit: on Lite the dish was dropped and its mast stood bare) the dish first: Lite keeps the first sprites
    sprites.insert(0, {"kind": "loop", "layer": "far", "frames": [f"dish_{k}" for k in range(4)], "fps": 1.5, "pingpong": True, "at": scr(DISH, FAR_E)})
    return plist, sprites


# -- Ringed Giant (round 2; Rare, Time Capsule) --------------------------------------------------------
# An orbital outpost on a moonlet under a ringed gas giant (`celestial: 'own'`, `weather: 'space'`): the
# giant fills a third of the sky, three times the classic's small planet, banded ochre and violet, its
# rings crossing in front and behind; an asteroid belt beyond. Far: the moonlet's cratered ridges, the
# station: a habitat wheel on a pylon, a docking tower, domes and solar arrays. Mid: the station deck:
# truss struts, solar panels, a docking bay with a shuttle at its clamp, cargo pods and antenna masts.
# Ambient: asteroids drift past, a shooting star now and then, the docked shuttle bobs at its clamp,
# the station lights blink; windows and bay lights glow under night skies.
# Palette (PLAN 2b): void #1E1830, planet ochre-violet #A88A9A (low saturation), star white; station
# hulls as the classic's (white-lilac, violet bands, mint lights). Violets and ochre-violets sit outside
# the team-hue bands; mint lights are small accents.
RG_PAL = dict(skyTop=0x1C1830, skyBottom=0x403462, light=0xE8E4FF, far=0x4A3E6E, mid=0x36305A, near=0x262040)
RG = dict(
    planet=0xA88A9A, band1=0x8E7088, band2=0xC0A8AC, band3=0x7A6078, band4=0xB49488, ring=0xD4C8DC, ring2=0xA898B4, ring3=0x8C7EA0,
    regolith=0x5C5B63, regolith_dk=0x4A4951, regolith_lt=0x706F77, crater=0x42414A, hull=0xE6E4F0, hull_dk=0xB8B4CC, band=0x7460B0,
    metal=0x9A98AC, metal_dk=0x5E5C70, panel=0x4A4A7A, panel_lt=0x6A6AA0, glass=0xD6D0EE, mint=0x3FE0B0, window=0xBFF3E0, pod=0xC8B8A4,
    rock=0x67656D,
)
RG_SKY = {"top": "#1C1630", "bottom": "#3E3262", "horizon": "#4A3C70", "cloudTint": "#5A4C80", "celestial": "none",
          "stars": 220, "nebula": False, "clouds": 0}
RG_FAR_E = math.radians(8.0)
RG_MID_E = math.radians(12.0)
RG_PLANET = (430.0, 1500.0, 120.0, 168.0)     # the giant (back): x, depth, z, radius (rising behind the
                                             # moonlet, so a phone shows its banded middle under the HUD)
RG_DOCK = (690.0, 60.0, 92.0)                # the docking clamp (mid)


def rg_back(st, P):
    """The ringed giant: a banded sphere, its rings tilted across it, an asteroid belt beyond."""
    pt = Parts()
    px, py, pz, R = RG_PLANET
    pt.g(RG["planet"], outline=0.0).sphere((px, py, pz), R, cuts=8)
    bands = [(-0.62, 0.1, RG["band3"]), (-0.36, 0.08, RG["band1"]), (-0.12, 0.05, RG["band2"]), (0.1, 0.09, RG["band1"]), (0.34, 0.06, RG["band4"]),
             (0.55, 0.07, RG["band3"]), (0.76, 0.05, RG["band2"])]
    for (lat, w, c) in bands:
        z0, z1 = R * lat, R * (lat + w)
        r0 = math.sqrt(max(1.0, R * R - z0 * z0)) + 0.6
        r1 = math.sqrt(max(1.0, R * R - z1 * z1)) + 0.6
        pt.g(c, outline=0.0).lathe([(r0 - 0.4, 0), (r0, 0), (r1, z1 - z0), (r1 - 0.4, z1 - z0)], (px, py, pz + z0), (px, py, pz + z1), segs=48)
    # a storm spot
    pt.g(RG["band4"], outline=0.0).blob((px - R * 0.36, py - R * 0.92, pz - R * 0.2), (R * 0.16, R * 0.06, R * 0.07), p=2.0)
    # the rings: three annuli round the planet, tipped toward the camera and tilted a little on screen
    tilt = (14.0, -12.0, 0.0)
    for (r0, r1, c) in ((R * 1.3, R * 1.6, RG["ring"]), (R * 1.64, R * 1.76, RG["ring2"]), (R * 1.82, R * 1.94, RG["ring3"])):
        kit.annulus(pt.g(c, outline=0.0), (px, py, pz), r0, r1, 1.6, rot=tilt, segs=128)
    # (job 6) the station's habitat wheel in orbit, in front of the giant's bands: a wheel spins for its gravity in space,
    # it cannot stand on a moon (it stood on the ground on a pole that stopped short of its hub)
    from mathutils import Euler, Vector
    sx_, sy_, sz_ = px + 96, py - 220, pz + 104
    tip = (64.0, 0.0, -18.0)
    gsh, gsb, gsm = pt.g(mixc(RG["hull"], P["skyBottom"], 0.18), outline=0.0), pt.g(mixc(RG["band"], P["skyBottom"], 0.2), outline=0.0), \
        pt.g(mixc(RG["metal_dk"], P["skyBottom"], 0.16), outline=0.0)
    kit.tube_ring(gsh, (sx_, sy_, sz_), 34, 4.0, rot=tip, segs=40)
    kit.annulus(gsb, (sx_, sy_, sz_), 30.0, 30.8, 8.0, rot=tip, segs=64)
    e = Euler(tuple(math.radians(v) for v in tip), "XYZ").to_matrix()
    for k in range(6):
        a = math.pi * 2 * k / 6
        q = Vector((sx_, sy_, sz_)) + e @ Vector((31 * math.cos(a), 31 * math.sin(a), 0))
        gsm.capsule((sx_, sy_, sz_), tuple(q), 1.1)
    gsh.sphere((sx_, sy_, sz_), 6.4, cuts=4)
    ax_ = e @ Vector((0, 0, 1))
    gsm.capsule((sx_, sy_, sz_), tuple(Vector((sx_, sy_, sz_)) + ax_ * 22), 2.0, 1.6)      # the spindle to its docking port
    gsh.blob(tuple(Vector((sx_, sy_, sz_)) + ax_ * 24), (4.0, 4.0, 4.0), p=2.6)
    # the asteroid belt: small rocks along a shallow arc across the sky
    rnd = random.Random(9)
    ga = pt.g(mixc(RG["rock"], P["skyBottom"], 0.2), outline=0.0)
    # (job 5, T-R3: clumps of mixed sizes along the rings' plane with gaps between them, where forty-six rocks of one size
    # ran across the sky as a dotted line)
    for c, (cx, n, spread) in enumerate(((-150, 9, 70), (130, 4, 40), (560, 7, 60), (1120, 10, 80), (1380, 5, 46))):
        for k in range(n):
            x = cx + rnd.gauss(0, spread * 0.5)
            z = 196 + 0.05 * (x - 430) + rnd.uniform(-12, 12)
            s = rnd.choice((2.6, 3.4, 4.4, 6.0, 8.4)) if k else 9.6
            rock(ga, (x, py + 300, z), (s, s, s * rnd.uniform(0.6, 0.85)), seed=200 + c * 20 + k, jag=0.3, p=2.0, cuts=2)
    pt.flush(st)


def rg_far(st, P):
    pt = Parts()
    rnd = random.Random(81)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the moonlet: cratered ridges
    ridge(st, hz(0x5A5276, 0.26), -300, 1500, -20, 150, 640, 17, lumps=9, jag=0.1, peaks=False)
    g = pt.g(RG["regolith"], outline=0.0)
    for x, rx, h, seed in ((-150, 260, 110, 1), (330, 240, 90, 2), (760, 280, 104, 3), (1220, 300, 118, 4)):
        kit.hill(g, x, 340, -10, rx, 90, h, seed=seed, jag=0.06, p=2.3)
    for k in range(14):
        crater(pt, rnd.uniform(-240, 1440), rnd.uniform(250, 270), rnd.uniform(30, 80), rnd.uniform(10, 22), seed=k)
    # 2. the station: a habitat wheel on a pylon, a docking tower, domes, solar arrays
    gh, gb, gm, gmd = pt.g(RG["hull"], outline=0.5), pt.g(RG["band"], outline=0.4), pt.g(RG["metal"], finish="metal", outline=0.4), \
        pt.g(RG["metal_dk"], outline=0.4)
    gw = pt.g(RG["window"], glow=True)
    # (job 6) the outpost's living quarters as a moon base builds them: two vaulted habitats half buried under regolith
    # berms (shielding), an airlock with its lit door, a pressurised walkway on legs to the dome (the habitat wheel now
    # turns in orbit, in the back strip)
    grg = pt.g(RG["regolith_lt"], outline=0.4)
    G = kit.Ground(g)
    for (hx_, hl, hr) in ((262.0, 58.0, 22.0), (352.0, 44.0, 18.0)):
        hz_ = G.at(hx_, 300, 70.0)
        gh.lathe([(0.01, 0), (hr, 0.8), (hr, hl - 0.8), (0.01, hl)], (hx_ - hl / 2, 300, hz_), (hx_ + hl / 2, 300, hz_), segs=24, squash=(1.0, 0.8))
        rock(grg, (hx_, 314, hz_), (hl * 0.62, 16, hr * 0.95), seed=int(hx_), jag=0.1, p=2.4)     # the berm over its back
        for t_ in (0.25, 0.75):
            gb.lathe([(hr + 0.2, -1.2), (hr + 0.8, -1.2), (hr + 0.8, 1.2), (hr + 0.2, 1.2)], (hx_ - hl / 2 + hl * t_, 300, hz_),
                     (hx_ - hl / 2 + hl * t_ + 1, 300, hz_), segs=24, squash=(1.0, 0.8))
    az_ = G.at(226, 296, 66.0)
    box(gh, (226, 296, az_ + 8), (8, 7, 10), p=8, cuts=1)                                       # the airlock
    box(pt.g(RG["window"], glow=True), (226, 288.6, az_ + 7), (3.0, 0.4, 5.4), p=8, cuts=1)
    st.light((226, 287, az_ + 8), 5)
    wz0, wz1 = G.at(374, 296, 70.0) + 10, G.at(430, 292, 64.0) + 10                            # the walkway to the dome, on legs
    gm.capsule((374, 296, wz0), (430, 292, wz1), 3.6)
    for lx_ in (388, 412):
        gz_ = G.at(lx_, 295, 64.0)
        gmd.capsule((lx_, 295, gz_ - 1), (lx_, 295, wz0 + (wz1 - wz0) * (lx_ - 374) / 56), 1.0)
    hz0 = G.at(262, 300, 70.0)
    for k in range(5):
        gw.sphere((246 + k * 9, 278.6, hz0 + 10), 1.4, cuts=2)
        if k % 2 == 0:
            st.light((246 + k * 9, 277, hz0 + 10), 3)
    # the docking tower with a beacon
    tx = 620.0
    box(gh, (tx, 310, 120), (16, 14, 60), p=6, cuts=2, taper=(1.12, 0.9))
    for t in (0.3, 0.6, 0.9):
        box(gb, (tx, 295.4, 64 + 120 * t), (14, 0.8, 2.2), p=4, cuts=1)
    cyl(gh, (tx, 310, 180), (tx, 310, 190), 24, bevel=1.2, segs=28)
    gm.capsule((tx, 310, 190), (tx, 310, 232), 1.6)
    st.amb("blink", "bd.light", (tx, 310, 236), period=1300, tint=0xD8FFF0)
    for k in range(3):
        st.light((tx - 8 + k * 8, 293, 150), 4)
    # domes
    dome(pt, 450, 290, 64, 30)
    dome(pt, 980, 300, 70, 36)
    st.light((450, 256, 74), 5)
    # (world wave D, T-R3: three identical winged solar masts stood in the strip; now one winged mast, a low ground
    # array of tilted panels on short legs, and a relay dish on a lattice mast: no prop twice in the view)
    gp, gpl = pt.g(RG["panel"], finish="gloss", outline=0.4), pt.g(RG["panel_lt"], outline=0.0)
    x = 100.0
    gmd.capsule((x, 300, 80), (x, 300, 150), 2.0)
    for side in (-1, 1):
        box(gp, (x + side * 30, 300, 150), (24, 1.0, 12), p=10, cuts=1, rot=(-20, 0, 0))
        for k in range(3):
            box(gpl, (x + side * 30 - 16 + k * 16, 298.6, 150), (0.5, 1.0, 12), p=4, cuts=1, rot=(-20, 0, 0))
    st.amb("blink", "bd.light", (x, 300, 156), period=1700, tint=0xF6C6E4)
    for k, (gx, gw) in enumerate(((790, 20), (836, 26), (888, 18))):          # the ground array, panels of three widths
        for side in (-0.7, 0.7):
            gmd.capsule((gx + side * gw, 304, 78), (gx + side * gw, 304, 92 + k * 3), 1.2)
        box(gp, (gx, 304, 96 + k * 3), (gw, 1.0, 9), p=10, cuts=1, rot=(-34, 0, 0))
        box(gpl, (gx, 302.8, 96 + k * 3), (0.5, 1.0, 9), p=4, cuts=1, rot=(-34, 0, 0))
    dx = 1170.0                                                                # the relay dish on a lattice mast
    for a, b in (((dx - 8, 302, 80), (dx - 2, 302, 150)), ((dx + 8, 302, 80), (dx + 2, 302, 150)),
                 ((dx - 7, 302, 96), (dx + 6, 302, 118)), ((dx + 7, 302, 118), (dx - 5, 302, 140))):
        gmd.capsule(a, b, 1.2)
    pt.g(RG["hull"], finish="gloss", outline=0.4).lathe([(0.01, 0), (16, 3.0), (18, 6.4), (0.01, 3.4)], (dx, 300, 150),
                                                       (dx - 10, 292, 166), segs=20)
    st.amb("blink", "bd.light", (dx, 300, 172), period=1700, tint=0xF6C6E4)
    pt.flush(st)


def rg_mid(st, P):
    pt = Parts()
    rnd = random.Random(83)
    # the deck: a regolith bank with plates
    g = pt.g(RG["regolith_dk"], outline=0.0)
    # (world wave D, T-R3: broad swells at uneven spacing with a dip, in place of fifteen equal lumps in a row)
    x, i = -320.0, 0
    while x < 1480:
        w = rnd.uniform(160, 260)
        h = 30.0 if 520 < x + w / 2 < 640 else rnd.uniform(38, 50)
        rock(g, (x + w / 2, 82, 8), (w * 0.6, 60, h), seed=i, jag=0.04, p=2.4)
        x += w * rnd.uniform(0.55, 0.7)
        i += 1
    for i in range(6):
        crater(pt, rnd.uniform(-240, 1440), rnd.uniform(40, 60), 40, rnd.uniform(9, 15), seed=100 + i)
    # truss struts along the deck (world wave D, T-R3: two runs of different lengths and heights, in place of two equal
    # 400 lu runs)
    gt = pt.g(RG["metal_dk"], outline=0.4)
    for x0, n, top in ((-240, 8, 96),):
        for k in range(n):
            x = x0 + k * 40
            gt.capsule((x, 70, 40), (x, 70, top), 1.6)
            gt.capsule((x, 70, top), (x + 40, 70, top), 1.4)
            gt.capsule((x, 70, 40), (x + 40, 70, top), 1.0)
        gt.capsule((x0, 70, 68), (x0 + n * 40, 70, 68), 1.2)
    # solar panel arrays on the trusses: five of different widths and tilts with a gap (six equal ones stood in a row)
    gp, gpl = pt.g(RG["panel"], finish="gloss", outline=0.5), pt.g(RG["panel_lt"], outline=0.0)
    for x, w, z, tilt in ((-170, 30, 110, -24), (-20, 40, 112, -30)):
        box(gp, (x, 74, z), (w, 1.0, 15), p=10, cuts=1, rot=(tilt, 0, 0))
        for k in range(int(w // 10)):
            box(gpl, (x - w + 14 + k * 17, 72.2, z), (0.6, 1.0, 15), p=4, cuts=1, rot=(tilt, 0, 0))
    # the docking bay (x 600-780): a hangar ring with a clamp arm; the shuttle is a prop
    gh, gb = pt.g(RG["hull"], outline=0.5), pt.g(RG["band"], outline=0.4)
    dx, dy, dz = RG_DOCK
    box(gh, (dx, dy + 30, 64), (78, 22, 24), p=6, cuts=2)
    box(pt.g(0x2E2A44, outline=0.0, highlight=False), (dx, dy + 7.4, 66), (56, 0.6, 18), p=4, cuts=1)
    box(gb, (dx, dy + 7, 88), (76, 1.0, 2.4), p=4, cuts=1)
    gmd = pt.g(RG["metal"], finish="metal", outline=0.4)
    gmd.capsule((dx - 50, dy + 10, 88), (dx - 20, dy, dz - 4), 2.4)
    for k in range(5):
        st.light((dx - 48 + k * 24, dy + 6, 84), 4)
    # cargo pods and an antenna mast
    gpo = pt.g(RG["pod"], outline=0.5)
    for (x, z) in ((460, 40), (482, 40), (470, 60)):
        gpo.capsule((x - 8, 66, z + 8), (x + 8, 66, z + 8), 8)
    gt.capsule((380, 66, 40), (380, 66, 150), 1.6)
    pt.g(RG["hull"], finish="gloss", outline=0.4).lathe([(0.01, 0), (9, 1.6), (10, 3.6), (0.01, 1.8)], (381, 65, 132), (387, 60, 137), segs=16)
    st.amb("blink", "bd.light", (380, 66, 154), period=1200, tint=0xD8FFF0)
    habitat(pt, st, 220, 84, 40, 90, 17, windows=3)
    dome(pt, 1380, 88, 40, 30)
    st.light((1380, 58, 52), 4)
    # (job 5) a stack of cargo pods in a rack, where a second truss of one build stood
    grk = pt.g(RG["metal_dk"], outline=0.4)
    for x in (1060, 1164):
        grk.capsule((x, 74, 40), (x, 74, 104), 1.4)
    grk.capsule((1060, 74, 72), (1164, 74, 72), 1.2)
    grk.capsule((1060, 74, 104), (1164, 74, 104), 1.2)
    for k, (x, z) in enumerate(((1082, 48), (1112, 48), (1142, 48), (1096, 80), (1126, 80))):
        (gpo if k % 2 else pt.g(RG["hull_dk"], outline=0.5)).capsule((x - 11, 72, z), (x + 11, 72, z), 8.4)
    # (job 5) the near piece: a big relay dish on a truss mast at the deck's front (x 944: in the phone's view at the
    # capture's camera)
    gtm = pt.g(RG["metal_dk"], outline=0.5)
    for (a, b) in (((934, 44, 40), (944, 44, 196)), ((954, 44, 40), (946, 44, 196)), ((934, 56, 40), (944, 50, 196)), ((954, 56, 40), (946, 50, 196))):
        gtm.capsule(a, b, 1.6, 1.2)
    for k in range(6):
        z0 = 56 + k * 24
        gtm.capsule((934 + k * 1.6, 44, z0), (954 - k * 1.4, 44, z0 + 22), 0.7)
    dsh = pt.g(RG["hull"], finish="gloss", outline=0.5)
    dsh.lathe([(0.01, 0), (16, 2.2), (30, 8.4), (34, 12.0), (32, 12.6), (0.01, 4.0)], (948, 40, 196), (958, 30, 214), segs=32)
    pt.g(RG["metal"], outline=0.4).capsule((955, 33, 210), (964, 24, 232), 0.9)
    st.amb("blink", "bd.light", (964, 24, 234), "mid", period=1600, tint=0xD8FFF0)
    pt.flush(st)


def _star_streak(i):
    """A shooting star: a bright head and a tapering tail (one frame)."""
    import numpy as np
    w, h = 90, 12
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = xx / (w - 1)
    core = np.clip(1 - np.abs(yy - h / 2 + (1 - t) * 3) / (0.6 + 2.4 * t), 0, 1) * t ** 1.6
    head = np.clip(1 - np.sqrt((xx - (w - 4)) ** 2 + (yy - h / 2) ** 2) / 4.0, 0, 1)
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = rgb01(0xF6F2FF)
    out[..., 3] = np.clip(core * 0.9 + head, 0, 1)
    return out


def rg_props():
    dx, dy, dz = RG_DOCK
    dock = [dx, -round(dz * math.cos(RG_MID_E) + (dy - 8) * math.sin(RG_MID_E), 1)]
    plist = [
        Prop("shuttle", "mid", _shuttle(0), [{}], (86, 46, 10), dock[1]),
        Prop("ast", "far", fauna.asteroid(size=1.6, seed=3), [{"a": {"r": a}} for a in (0, 45, 90, 135)], (40, 30, 30), -250),
        Prop("astb", "far", fauna.asteroid(color="#5E5868", size=1.0, seed=7), [{"a": {"r": a}} for a in (0, 60, 120)], (28, 20, 20), -280),
        PaintedProp("meteor", "back", _star_streak, 1, ax=0.95, ay=0.5, ppl=0.9),
    ]
    sprites = [
        {"kind": "bob", "layer": "mid", "frames": ["shuttle_0"], "fps": 1, "at": dock, "amp": [0.8, 1.6], "periodS": 6, "tilt": 1.2},
        {"kind": "path", "layer": "far", "fps": 0.6, "periodS": 70, "keys": [[0, -340, -250, 1], [70, 1560, -300, 1]],
         "group": [{"frames": ["ast_0", "ast_1", "ast_2", "ast_3"]}]},
        {"kind": "path", "layer": "far", "fps": 0.5, "periodS": 95, "keys": [[0, 1560, -270, 1], [95, -340, -230, 1]], "face": "fixed",
         "group": [{"frames": ["astb_0", "astb_1", "astb_2"]}, {"frames": ["astb_1", "astb_2", "astb_0"], "dx": 60, "dy": 18}]},
        {"kind": "path", "layer": "back", "fps": 1, "periodS": 11, "face": "fixed",
         "keys": [[0, 760, -470, 0, 0], [0.15, 700, -450, 1, 0], [0.9, 360, -330, 1, 0], [1.1, 300, -312, 0, 0], [11, 300, -312, 0, 0]],
         "group": [{"frames": ["meteor_0"]}]},
    ]
    return plist, sprites


# -- Nebula Shipyard (round 3; Epic, Wardrobe Crate; a set with Nebula Ark) ---------------------------
# A star-ark under construction in an orbital drydock (`celestial: 'own'`, `weather: 'space'`). Back: a
# nebula cloud of soft violet glows. Far: the yard's floor plate with a plate shop and fuel spheres; the
# drydock's lattice cradle with the half-built ark inside: its bow plated (lilac-grey with plate seams, two
# violet bands, rows of lit windows, a dorsal spine with the bridge tower, cradle struts under the keel), its
# stern still bare hoops on the keel, turned toward the camera so they read as a cage, with stringers and two
# engine rings; plates hang from the gantry cranes on the top girder; docking lights. Mid: the yard deck: a hull
# ring on its cradle, a low goliath crane over a stack of plates (kept under the ark's keel line), welding rigs,
# gantries, floodlights, cargo pods and a landing pad with a yard shuttle. Ambient: welding sparks, a crane arm
# swings, cargo pods drift past, a shuttle crosses, docking lights blink; windows, welding points, floodlights,
# the pad and the gantry lamps glow under night skies.
# Palette (PLAN 2b): void #1E1830, nebula violet #8E44C8, mint #3FE0B0 (both outside the team-hue bands); the
# hull a step darker than the classic's white-lilac, so the units' bases stay the brighter objects.
NS_PAL = dict(skyTop=0x1E1830, skyBottom=0x48366E, light=0xE8E4FF, far=0x4A3E6E, mid=0x36305A, near=0x262040)
NS = dict(
    hull=0xACA6C4, hull_dk=0x8A84A4, band=0x7460B0, frame=0x6A6A74, frame_dk=0x4C4C56, deck=0x58565F, deck_dk=0x45434C, rib=0x7C7896,
    nebula=0x8E44C8, nebula_dk=0x5E3A8E, mint=0x3FE0B0, mint_lt=0x9CF0D4, window=0xBFF3E0, pod=0xC8B8A4, pod_dk=0xA8988A, metal=0x9A98AC,
    rock=0x4C4A54, glass=0xD6D0EE, lamp=0xF2F0FF,
    # (job 5, T-R3/T-R5: the nebula a dusty violet-grey and a cool grey-teal, lit like a cloud, in place of the stock
    # bright violet glow; the deck and frames near-neutral greys under the purple troops)
    dust_v=0x7A6E94, dust_t=0x667E84,
)
NS_SKY = {"top": "#1E1830", "bottom": "#48366E", "horizon": "#56427C", "cloudTint": "#5E4C86", "celestial": "none",
          "stars": 200, "nebula": True, "clouds": 0}
NS_FAR_E = math.radians(8.0)
NS_MID_E = math.radians(12.0)
NS_DOCK = (150.0, 790.0, 600.0, 30.0, 270.0)   # the drydock: x0, x1, depth, foot z, top girder z (far)
NS_ARK = (170.0, 770.0, 600.0, 132.0, 64.0)    # the ark: stern x, bow x, depth, axis z, radius (far)
NS_SEAM = 0.46                                 # where the plating ends (a share of the ark's length from the stern)
NS_HOOP_YAW = 22.0                             # the bare hoops turn this much toward the camera (they read as a cage)
NS_CRANE = (480.0, 600.0, 282.0)               # the swinging crane arm's pivot (far)
NS_POD_Y = -250.0                              # the drifting cargo pods' height (far, screen lu)


def ns_back(st, P):
    """The nebula: a wide drift of soft violet glows with bright knots, stars between."""
    pt = Parts()
    rnd = random.Random(19)
    # soft bands close to the sky's colour (their edges melt into it), brighter knots in their hearts
    gvs = [pt.g(mixc(c, P["skyBottom"], t), outline=0.0, highlight=False) for c, t in ((NS["dust_v"], 0.6), (NS["dust_t"], 0.5), (NS["dust_v"], 0.35))]
    for layer, (n, sz, zoff) in enumerate(((30, (70, 120, 24, 44), 0), (22, (40, 80, 14, 30), 6), (12, (20, 40, 8, 16), 12))):
        for k in range(n):
            x = rnd.uniform(-260, 1460)
            if 760 < x < 1000:
                continue
            z = 160 + 70 * math.sin((x + 300) / 340) + rnd.uniform(-24, 24) + zoff
            gvs[layer].blob((x, 1500 - layer * 20, z), (rnd.uniform(sz[0], sz[1]), 24, rnd.uniform(sz[2], sz[3])), p=2.0, cuts=3)
    gs = pt.g(0xF2F0FF, glow=True)
    for k in range(40):
        gs.sphere((rnd.uniform(-260, 1460), 1440, rnd.uniform(80, 330)), rnd.uniform(1.0, 2.2), cuts=2)
    pt.flush(st)


def _ark_radius(x):
    """The ark hull's radius at x (far): full at the seam, a long ogive to the bow, tapering toward the stern."""
    sx, bx, _, _, R = NS_ARK
    mid_x = sx + (bx - sx) * NS_SEAM
    if x >= mid_x:
        t = min(1.0, (x - mid_x) / (bx - mid_x))
        return R * max(0.0, 1 - t ** 2.4) ** 0.5
    t = min(1.0, (mid_x - x) / (mid_x - sx))
    return R * (1 - 0.34 * t ** 1.5)


def _hoop_point(x, a):
    """A point on the bare hoop at x, at angle `a` round it (radians: 0 the far side, pi/2 the top, pi the near
    side), with the hoops' turn toward the camera."""
    _, _, ay, az, _ = NS_ARK
    r = _ark_radius(x)
    s, c = math.sin(math.radians(NS_HOOP_YAW)), math.cos(math.radians(NS_HOOP_YAW))
    return (x - r * math.cos(a) * s, ay + r * math.cos(a) * c, az + r * math.sin(a))


def ns_far(st, P):
    pt = Parts()
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the moonlet's rim beyond the yard, low and dark; the yard's floor plate the dock stands on, with
    # panel seams and a row of mint lights
    ridge(st, hz(0x5A5276, 0.26), -300, 1500, -20, 110, 660, 21, lumps=9, jag=0.08, peaks=False)
    x0, x1, dy, fz, gz = NS_DOCK
    gfl, gfl2 = pt.g(hz(NS["deck"], 0.1), outline=0.3), pt.g(hz(NS["deck_dk"], 0.1), outline=0.2)
    box(gfl, (600, 540, fz - 14), (1100, 120, 14), p=8, cuts=2)
    for k in range(17):
        box(gfl2, (-300 + k * 112, 452, fz + 0.4), (1.2, 30, 0.5), p=6, cuts=1)
    gle = pt.g(NS["mint"], glow=True)
    for k in range(36):
        gle.sphere((-290 + k * 50, 470, fz + 0.6), 1.1, cuts=2)
    # a plate shop left of the dock (lit windows) and fuel spheres to its right
    gsh, gsh2 = pt.g(hz(NS["hull_dk"], 0.1), outline=0.4), pt.g(hz(NS["frame_dk"], 0.1), outline=0.3)
    box(gsh, (10, 520, fz + 26), (64, 30, 26), p=8, cuts=2)
    for k in range(4):
        gsh2.slab([(-50 + k * 32, fz + 52), (-26 + k * 32, fz + 52), (-26 + k * 32, fz + 62)], 506, 22)
    gwin = pt.g(NS["window"], glow=True)
    for k in range(9):
        gwin.blob((-44 + k * 12, 489.4, fz + 34), (3.2, 0.5, 2.2), p=4, cuts=1)
    st.light((10, 486, fz + 34), 4)
    gfs = pt.g(hz(NS["metal"], 0.12), finish="metal", outline=0.4)
    for (x, r) in ((880, 22), (936, 17)):
        gfs.sphere((x, 520, fz + 12 + r), r, cuts=4)
        for sx in (-0.6, 0.6):
            gsh2.capsule((x + sx * r, 510, fz), (x + sx * r * 0.7, 512, fz + 14 + r * 0.5), 1.2)
    # 2. the drydock: lattice columns and a top girder, cross braces, docking lights along the girder
    gf, gf2 = pt.g(NS["frame"], outline=0.4), pt.g(NS["frame_dk"], outline=0.3)
    cols = [x0 + (x1 - x0) * k / 5 for k in range(6)]
    for x in cols:
        for sy in (-30, 30):
            box(gf, (x, dy + sy, (fz + gz) / 2), (3.4, 3.4, (gz - fz) / 2), p=8, cuts=1)
        for k in range(6):
            z0 = fz + (gz - fz) * k / 6
            z1 = fz + (gz - fz) * (k + 1) / 6
            gf2.capsule((x - 3, dy - 30, z0), (x + 3, dy - 30, z1), 0.7)
    for sy in (-30, 30):
        box(gf, ((x0 + x1) / 2, dy + sy, gz), ((x1 - x0) / 2 + 8, 4, 4), p=8, cuts=1)
        box(gf2, ((x0 + x1) / 2, dy + sy, fz + 30), ((x1 - x0) / 2 + 4, 3, 2.4), p=8, cuts=1)
    for a, b in zip(cols, cols[1:]):
        gf2.capsule((a, dy - 30, gz - 4), (b, dy - 30, fz + 32), 0.8)
        gf2.capsule((a, dy - 30, fz + 32), (b, dy - 30, gz - 4), 0.8)
    gl = pt.g(NS["mint"], glow=True)
    for k in range(12):
        x = x0 + (x1 - x0) * k / 11
        gl.sphere((x, dy - 35, gz - 4), 1.6, cuts=2)
    # two of the four docking lights blink (review 3b: the scene's ambient was the costliest of the Epics)
    for k in (0, 2):
        st.amb("blink", "bd.light", (x0 + (x1 - x0) * (k + 0.5) / 4, dy - 35, gz - 4), "far", period=1300 + k * 230, tint=0x9CF0D4)
    # 3. the half-built ark (the signature). The bow is plated: a lilac-grey hull with plate seams and two
    # violet bands, rows of lit windows, a dorsal spine with the bridge tower, cradle struts under it. The
    # stern is bare: hoops on the keel (turned a little toward the camera, so they read as a cage) with
    # stringers along them and two engine rings at the stern; plates hang from the cranes; welding sparks
    # fly along the seam.
    sx, bx, ay, az, R = NS_ARK
    mid_x = sx + (bx - sx) * NS_SEAM
    L = bx - mid_x
    rad = _ark_radius
    gh, ghd, gb = pt.g(NS["hull"], finish="gloss", outline=0.5), pt.g(NS["hull_dk"], outline=0.3), pt.g(NS["band"], outline=0.3)
    gw = pt.g(NS["window"], glow=True)
    n = 18
    gh.lathe([(0.01, 0)] + [(max(0.01, rad(mid_x + L * k / n)), L * k / n) for k in range(n + 1)], (mid_x, ay, az), (bx, ay, az), segs=36)
    for k in range(1, 9):                     # plate seams
        xx = mid_x + k * 30
        if xx > bx - 44:
            break
        rr = rad(xx) + 0.35
        ghd.lathe([(rr - 0.8, 0), (rr, 0), (rr, 1.1), (rr - 0.8, 1.1)], (xx, ay, az), (xx + 1.1, ay, az), segs=36)
    for xx in (mid_x + 0.26 * L, mid_x + 0.31 * L):     # the violet bands
        rr = rad(xx) + 0.6
        gb.lathe([(rr - 1.0, 0), (rr, 0), (rr, 5.0), (rr - 1.0, 5.0)], (xx, ay, az), (xx + 5.0, ay, az), segs=36)
    wins = []
    for row, phi in enumerate((0.34, -0.2)):
        k = 0
        xx = mid_x + 14
        while xx < bx - 56:
            rr = rad(xx)
            if (k * 7 + row * 3) % 5 and not (mid_x + 0.24 * L < xx < mid_x + 0.34 * L):
                p_ = (xx, ay - rr * math.cos(phi) - 0.3, az + rr * math.sin(phi))
                gw.blob(p_, (1.8, 0.7, 1.2), p=3, cuts=2)
                if row == 0 and k % 7 == 3:
                    wins.append((p_[0], p_[1] - 2, p_[2]))
            xx += 11
            k += 1
    # the dorsal spine along the crown and the bridge tower on it
    spine = [(mid_x + 6 + k * 0.045 * L, az + rad(mid_x + 6 + k * 0.045 * L)) for k in range(15)]
    ghd.slab([(x_, z_ + 5.0) for x_, z_ in spine] + [(x_, z_ - 6.0) for x_, z_ in reversed(spine)], ay, 16)
    tx_ = mid_x + 0.5 * L
    tz_ = az + rad(tx_) + 4
    box(gh, (tx_, ay, tz_ + 7), (18, 9, 7), p=8, cuts=1)
    box(ghd, (tx_ + 2, ay, tz_ + 18), (11, 7, 4.5), p=8, cuts=1)
    gw.blob((tx_ + 2, ay - 7.2, tz_ + 18.5), (8.5, 0.6, 1.4), p=4, cuts=1)
    pt.g(NS["frame_dk"], outline=0.2).capsule((tx_ - 6, ay, tz_ + 22), (tx_ - 6, ay, tz_ + 44), 0.6)
    st.amb("blink", "bd.light", (tx_ - 6, ay - 1, tz_ + 45), "far", period=1100, tint=0x9CF0D4)
    st.light((tx_ + 2, ay - 9, tz_ + 18), 3)
    # cradle struts from the dock floor to the plated keel
    gcr = pt.g(NS["frame_dk"], outline=0.4)
    for xx in (mid_x + 24, mid_x + 0.36 * L, mid_x + 0.66 * L):
        zb = az - rad(xx) + 3
        for dx in (-12, 12):
            gcr.capsule((xx + dx, ay - 22, fz), (xx, ay - 14, zb), 1.6)
    # the bare stern: hoops, stringers, the keel, two engine rings
    gr, gk = pt.g(NS["rib"], outline=0.3), pt.g(NS["frame_dk"], outline=0.4)
    hoops = [sx + 8 + k * (mid_x - 2 - sx - 8) / 9 for k in range(10)]
    for xx in hoops:
        r = rad(xx)
        kit.annulus(gr, (xx, ay, az), r - 3.0, r, 2.6, rot=(0, 90, NS_HOOP_YAW), segs=44)
    for a_deg, rr in ((90, 1.7), (145, 1.0), (195, 1.0), (240, 1.1), (270, 2.8), (35, 0.8), (320, 0.8)):
        a = math.radians(a_deg)
        pts = [_hoop_point(xx, a) for xx in hoops] + [_hoop_point(mid_x + 3, a)]
        for p_, q_ in zip(pts, pts[1:]):
            gk.capsule(p_, q_, rr)
    for dz in (0.44, -0.44):
        c_ = (sx - 6, ay, az + R * dz)
        kit.annulus(gk, c_, R * 0.2, R * 0.3, 4.0, rot=(0, 90, NS_HOOP_YAW), segs=32)
        gk.capsule((sx - 6, ay, az + R * dz), (hoops[0], ay, az + R * dz * 0.7), 1.6)
    # plates being fitted on the bare hoops next to the seam (darker, not yet painted)
    for (xx, a_deg) in ((hoops[-1] - 4, 160), (hoops[-2] - 4, 150), (hoops[-1] - 6, 205)):
        p_ = _hoop_point(xx, math.radians(a_deg))
        ghd.blob((p_[0], p_[1] - 1.0, p_[2]), (13, 1.6, 9), p=5, cuts=2, rot=(a_deg - 180, 0, NS_HOOP_YAW * 0.5))
    for k, (xx, a_deg) in enumerate(((mid_x - 2, 165), (mid_x - 2, 212), (hoops[-3], 172))):
        p_ = _hoop_point(xx, math.radians(a_deg))
        # one welding point throws sparks, a little brisker (review 3b: three were the frame time's cost)
        if k == 0:
            st.amb("emit", "fx.p.spark", (p_[0], p_[1] - 3, p_[2]), rate=3.6, speed=26, scale=0.6, tint=0xFFF2C8, alpha=0.95, life=500)
        st.light((p_[0], p_[1] - 5, p_[2]), 3)
    for w in wins[:3]:
        st.light(w, 3)
    # 4. gantry cranes along the top girder (the swinging arm is a prop), hanging cables and plates
    gpl = pt.g(NS["hull_dk"], outline=0.4)
    for x in (300.0, 640.0, 740.0):
        box(gf, (x, dy, gz + 10), (8, 34, 6), p=8, cuts=1)
        gf2.capsule((x, dy - 20, gz + 6), (x, dy - 20, az + R + 32), 0.4)
        box(gpl, (x, dy - 20, az + R + 24), (13, 1.2, 8), p=6, cuts=1)
    box(gf, (NS_CRANE[0], NS_CRANE[1], NS_CRANE[2] - 6), (6, 30, 5), p=8, cuts=1)
    # 5. distant hulls and beacons beyond the yard (right of the moons' place)
    gd, gd2 = pt.g(hz(NS["hull_dk"], 0.25), outline=0.2), pt.g(hz(NS["band"], 0.3), outline=0.0)
    for (x, y, z, L, r) in ((1150, 720, 180, 150, 13), (1330, 760, 236, 104, 9)):
        gd.blob((x, y, z), (L / 2, r * 1.2, r), p=3.2, taper=(1.0, 0.6))
        gd.blob((x - L * 0.25, y - 2, z + r * 0.9), (L * 0.12, r * 0.8, r * 0.5), p=3.0)
        gd2.blob((x + L * 0.1, y - r * 1.1, z), (L * 0.3, 0.6, r * 0.25), p=3.0)
        pt.g(NS["mint_lt"], glow=True).blob((x - L / 2 - 2, y, z), (3, r * 0.6, r * 0.5), p=2.0)
    pt.flush(st)


def _welding_rig(pt, st, x, y, z, flip=1, sparks=True):
    """A welding rig on the deck: a jointed robot arm on a turret base, its torch throwing sparks (`sparks`)."""
    gm, gm2 = pt.g(NS["metal"], outline=0.5), pt.g(NS["frame_dk"], outline=0.4)
    cyl(gm2, (x, y, z), (x, y, z + 6), 8, bevel=0.6, segs=16)
    gm.capsule((x, y, z + 6), (x + flip * 10, y, z + 30), 2.6, 2.0)
    gm.capsule((x + flip * 10, y, z + 30), (x + flip * 28, y, z + 22), 2.0, 1.4)
    gm2.sphere((x + flip * 10, y, z + 30), 3.0)
    tip = (x + flip * 31, y, z + 20)
    pt.g(NS["mint_lt"], glow=True).sphere(tip, 1.2)
    if sparks:
        st.amb("emit", "fx.p.spark", tip, rate=3.0, speed=22, scale=0.55, tint=0xFFF2C8, alpha=0.95, life=450)
    st.light(tip, 3)


def ns_mid(st, P):
    pt = Parts()
    # the yard deck: one plated floor with panel seams and a darker front edge, a mint edge strip
    gd, gd2 = pt.g(NS["deck"], outline=0.4), pt.g(NS["deck_dk"], outline=0.3)
    box(gd, (600, 84, 32), (1100, 50, 8), p=8, cuts=2)
    box(gd2, (600, 35, 30), (1100, 2.4, 10), p=6, cuts=1)
    # (world wave D, T-R3: the deck plates of different lengths, in place of seams every 130 lu)
    for x in (-300, -186, -40, 66, 214, 330, 492, 588, 744, 900, 1006, 1160, 1262, 1410):
        box(gd2, (x, 84, 40.2), (1.0, 48, 0.4), p=6, cuts=1)
    pt.g(NS["deck_dk"], outline=0.0).blob((600, 32.4, 38.4), (1100, 0.6, 0.5), p=6, cuts=1)   # (wave D: a dark edge; it glowed)
    # a hull ring on its cradle (x 290), being welded: a section of the next ark, turned like the bare hoops
    rx_, ry_, rr_ = 290.0, 104.0, 36.0
    kit.annulus(pt.g(NS["hull_dk"], outline=0.5), (rx_, ry_, 44 + rr_), rr_ - 6.5, rr_, 13.0, rot=(0, 90, 24), segs=56)
    kit.annulus(pt.g(NS["band"], outline=0.3), (rx_, ry_, 44 + rr_), rr_ - 0.6, rr_ + 0.8, 4.0, rot=(0, 90, 24), segs=56)
    gcr = pt.g(NS["frame_dk"], outline=0.4)
    box(gcr, (rx_, ry_, 42), (30, 16, 2.4), p=6, cuts=1)
    for sx in (-1, 1):
        box(gcr, (rx_ + sx * 14, ry_, 48), (6, 12, 6), p=6, cuts=1, rot=(0, sx * 18, 0))
    # floodlight masts with lamp heads (lit at night)
    gfm, glamp = pt.g(NS["frame_dk"], outline=0.4), pt.g(NS["lamp"], glow=True)
    # (world wave D, T-R3: a tall mast with three lamps and a short one with two, in place of two of one build)
    for x, top, lamps in ((150.0, 150.0, (-5, 0, 5)), (860.0, 118.0, (-3, 3))):
        gfm.capsule((x, 120, 40), (x, 120, top), 1.4, 1.0)
        box(gfm, (x, 120, top + 2), (3 + 3 * len(lamps), 3, 2.4), p=6, cuts=1)
        for sx in lamps:
            glamp.blob((x + sx, 116.6, top + 2), (1.8, 0.6, 1.4), p=3, cuts=1)
        st.light((x, 112, top - 2), 6)
    # 1. gantries: walkways on legs with railings and lamps (lit at night)
    gf, gf2 = pt.g(NS["frame"], outline=0.5), pt.g(NS["frame_dk"], outline=0.4)
    for (x0, x1, h) in ((-240, 60, 90),):
        box(gf, ((x0 + x1) / 2, 110, 40 + h), ((x1 - x0) / 2, 9, 2.4), p=8, cuts=1)
        for x in range(int(x0), int(x1) + 1, 60):
            gf2.capsule((x, 104, 40), (x, 104, 40 + h), 1.6)
            gf2.capsule((x, 116, 40), (x, 116, 40 + h), 1.6)
        for k in range(int((x1 - x0) / 20) + 1):
            gf2.capsule((x0 + k * 20, 101, 40 + h + 2), (x0 + k * 20, 101, 40 + h + 10), 0.4)
        gf2.capsule((x0, 101, 40 + h + 10), (x1, 101, 40 + h + 10), 0.5)
        st.light(((x0 + x1) / 2, 98, 40 + h - 4), 5)
    # (job 5) a service tower in place of the second gantry: a lattice shaft with two platforms and a lamp at the top
    gst = pt.g(NS["frame_dk"], outline=0.4)
    for (dx_, dy_) in ((-10, -8), (10, -8), (-10, 8), (10, 8)):
        gst.capsule((1220 + dx_, 110 + dy_, 40), (1220 + dx_ * 0.7, 110 + dy_ * 0.7, 210), 1.6, 1.2)
    for k in range(7):
        z0 = 48 + k * 23
        gst.capsule((1210, 102, z0), (1230, 102, z0 + 21), 0.6)
    for z in (110, 172):
        box(gf, (1226, 110, z), (22, 12, 2.2), p=6, cuts=1)
    glamp.blob((1220, 104, 214), (2.6, 0.8, 1.8), p=3, cuts=1)
    st.light((1220, 100, 210), 5)
    # (job 5) the near piece: a hull plate on its cradle at the deck's front with a crane hook over it (x 930: in the
    # phone's view at the capture's camera)
    gcr2 = pt.g(NS["frame_dk"], outline=0.5)
    box(gcr2, (930, 52, 44), (44, 14, 4), p=6, cuts=1)
    for sx in (-1, 1):
        gcr2.capsule((930 + sx * 36, 52, 46), (930 + sx * 30, 52, 74), 2.2, 1.6)
    box(pt.g(NS["hull"], outline=0.5), (930, 54, 112), (42, 3.0, 36), p=8, cuts=2, rot=(10, 0, 0))
    gbd = pt.g(NS["band"], outline=0.3)
    gbd.capsule((890, 49.4, 120), (970, 49.4, 120), 1.6)
    for x in (906, 930, 954):
        box(pt.g(NS["hull_dk"], outline=0.0), (x, 50.2, 110), (0.6, 0.5, 30), p=4, cuts=1, rot=(10, 0, 0))
    gcr2.capsule((930, 46, 160), (930, 46, 262), 0.6)
    box(gcr2, (930, 46, 162), (5, 3, 3), p=5, cuts=1)
    gcr2.capsule((924, 46, 158), (916, 46, 140), 0.6)
    gcr2.capsule((936, 46, 158), (944, 46, 140), 0.6)
    st.light((930, 40, 120), 5)
    # 2. cargo pods stacked by the gantries, cargo racks
    gp, gp2 = pt.g(NS["pod"], outline=0.5), pt.g(NS["pod_dk"], outline=0.4)
    for k, (x, y, z) in enumerate(((120, 70, 40), (150, 74, 40), (135, 72, 56), (1260, 70, 40), (1290, 74, 40), (330, 64, 40))):
        (gp if k % 2 else gp2).capsule((x - 10, y, z + 7), (x + 10, y, z + 7), 7, 7)
        pt.g(NS["band"], outline=0.2).blob((x, y - 6.6, z + 7), (2.4, 0.6, 6.8), p=3)
    # 3. welding rigs at the deck edge
    # only the rig by the hull ring throws sparks (review 3b: the scene's ambient was the costliest of the Epics)
    for (x, f) in ((346, -1), (652, 1), (1100, 1)):
        _welding_rig(pt, st, x, 60, 40, f, sparks=x == 346)
    # 4. a low goliath crane straddling a stack of hull plates (x 430-630; kept under the ark's keel line):
    # lattice legs, the top beam, its trolley lowering a plate
    gpc, gpc2 = pt.g(NS["frame"], outline=0.5), pt.g(NS["frame_dk"], outline=0.4)
    cx0, cx1, cy0, ch = 430.0, 630.0, 112.0, 76.0
    for x in (cx0, cx1):
        for dy in (-12, 12):
            gpc.capsule((x - 8, cy0 + dy, 40), (x, cy0 + dy, 40 + ch), 2.0, 1.6)
            gpc.capsule((x + 8, cy0 + dy, 40), (x, cy0 + dy, 40 + ch), 2.0, 1.6)
        for k in range(3):
            z0, z1 = 48 + k * 22, 66 + k * 22
            gpc2.capsule((x - 7 + k * 1.8, cy0 - 12, z0), (x + 6 - k * 1.8, cy0 - 12, z1), 0.6)
        box(gpc2, (x, cy0, 44), (12, 16, 4), p=6, cuts=1)
    box(gpc, ((cx0 + cx1) / 2, cy0, 40 + ch + 5), ((cx1 - cx0) / 2 + 12, 15, 5), p=8, cuts=1)
    for k in range(9):
        x = cx0 + (cx1 - cx0) * k / 8
        gpc2.capsule((x, cy0 - 15.4, 40 + ch + 1), (x + (cx1 - cx0) / 16, cy0 - 15.4, 40 + ch + 9), 0.5)
    tx = cx0 + (cx1 - cx0) * 0.62
    box(pt.g(NS["hull_dk"], outline=0.4), (tx, cy0, 40 + ch - 2), (10, 12, 4), p=6, cuts=1)
    gpc2.capsule((tx, cy0 - 2, 40 + ch - 6), (tx, cy0 - 2, 84), 0.5)
    box(pt.g(NS["hull"], outline=0.5), (tx, cy0 - 2, 76), (18, 1.6, 8), p=6, cuts=1)
    pt.g(NS["mint"], glow=True).sphere((tx - 8, cy0 - 13, 40 + ch - 2), 1.3, cuts=2)
    gst_, gst2_ = pt.g(NS["hull_dk"], outline=0.5), pt.g(NS["hull"], outline=0.5)
    for k in range(5):
        box(gst_ if k % 2 else gst2_, ((cx0 + cx1) / 2 - 20, cy0 - 4, 42 + k * 3.4), (26 - k * 1.2, 12, 1.6), p=6, cuts=1)
    # 5. the landing pad (x 700-820): a ring of lights, a yard shuttle parked on it, beacon masts
    gpad = pt.g(NS["deck_dk"], outline=0.4)
    px_ = 762.0
    cyl(gpad, (px_, 96, 40), (px_, 96, 43), 46, bevel=0.5, segs=32, squash=(1.0, 0.4))
    glw = pt.g(NS["mint"], glow=True)
    for k in range(10):
        a = math.pi * (1.0 + k / 9)
        glw.sphere((px_ + math.cos(a) * 44, 96 + math.sin(a) * 18, 44), 1.4, cuts=2)
    st.light((px_, 80, 46), 6)
    _shuttle(0)(kit.StaticRig(pt, (px_ + 4, 96, 43)))
    for x in (px_ - 64, px_ + 64):
        pt.g(NS["metal"], outline=0.4).capsule((x, 110, 40), (x, 110, 120), 1.0)
        if x < px_:
            st.amb("blink", "bd.light", (x, 110, 122), "mid", period=1500, tint=0x9CF0D4)
    pt.flush(st)


def _crane_arm(rig):
    """A gantry crane's arm swinging over the ark: a lattice boom on its pivot, a cable with a hull plate."""
    rig.joint("a", "all", (0, 0, 0))
    g = Geo()
    g.capsule((0, 0, 0), (-70, 0, 6), 2.2, 1.4)
    for k in range(7):
        g.capsule((-k * 10, 0, 0.6), (-k * 10 - 10, 0, 4), 0.5)
    rig.part("a", g, "#6A6880", outline=0.3)
    rig.part("a", Geo().capsule((-66, 0, 5), (-66, 0, -34), 0.35), "#4E4C62", outline=0.0)
    rig.part("a", Geo().blob((-66, 0, -38), (12, 1.4, 7), p=6, cuts=1), "#A8A2BE", outline=0.4)


def ns_props():
    cx, cy, cz = NS_CRANE
    crane = scr((cx, cy, cz), NS_FAR_E)
    plist = [
        Prop("arm", "far", _crane_arm, [{"a": {"rz": a}} for a in (-14, -6, 4, 14)], (160, 20, 50), crane[1]),
        Prop("pod", "far", _pod_build, [{}], (30, 14, 14), NS_POD_Y),
        Prop("shut", "mid", _shuttle(1), [{}], (70, 30, 8), -170),
    ]
    sprites = [
        # the signature: a crane arm swings slowly over the half-built ark
        {"kind": "loop", "layer": "far", "frames": ["arm_0", "arm_1", "arm_2", "arm_3"], "fps": 0.8, "pingpong": True, "at": crane},
        # cargo pods drift past the yard on a tow line
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 90, "keys": [[0, 1560, NS_POD_Y, 1], [90, -360, NS_POD_Y + 16, 1]],
         "group": [{"frames": ["pod_0"]}, {"frames": ["pod_0"], "dx": 34, "dy": -3}, {"frames": ["pod_0"], "dx": 68, "dy": -5}]},
        # a yard shuttle crosses high over the deck
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 60, "keys": [[0, -360, -170, 0], [2, -300, -170, 1], [24, 1500, -190, 1], [26, 1560, -190, 0],
                                                                          [60, 1560, -190, 0]],
         "group": [{"frames": ["shut_0"]}]},
    ]
    return plist, sprites


def _pod_build(rig):
    """A cargo pod on the tow line: a rounded canister with a violet band and a mint marker light."""
    rig.part("all", Geo().capsule((-9, 0, 0), (9, 0, 0), 6, 6), "#C8B8A4", outline=0.4)
    rig.part("all", Geo().blob((0, -5.8, 0), (2.4, 0.6, 5.6), p=3), "#7460B0", outline=0.2)
    rig.part("all", Geo().sphere((9.5, -2, 3), 1.0), glow="#9CF0D4", outline=0)


SCENES = {
    # the ringed planet is this sky's object: a sky theme brings its stars and colours, not a second moon
    "classic": Scene("cosmic", "classic", PAL, far, mid, back=back, sky=SKY, props=props,
                     hints={"celestial": "own", "weather": "space", "skyGrade": 0.35}, ground="deck",
                     # no air on the moon: less haze and desaturation than the A11 default (still muted)
                     look={"back": (0.26, 0.22, 0.3), "far": (0.16, 0.06, 0.14), "mid": (0.1, 0.0, 0.06)},
                     paint={"back": back_paint, "far": far_paint}),
    "ringed_giant": Scene("cosmic", "ringed_giant", RG_PAL, rg_far, rg_mid, back=rg_back, sky=RG_SKY, props=rg_props,
                          hints={"celestial": "own", "weather": "space", "skyGrade": 0.35}, ground="deck", back_fade=10.0,
                          # space: the giant keeps its colours (little haze), the station a little more
                          look={"back": (0.12, 0.06, 0.12), "far": (0.16, 0.06, 0.14), "mid": (0.1, 0.0, 0.06)}),
    "nebula_shipyard": Scene("cosmic", "nebula_shipyard", NS_PAL, ns_far, ns_mid, back=ns_back, sky=NS_SKY, props=ns_props,
                             hints={"celestial": "own", "weather": "space", "skyGrade": 0.35}, ground="deck", back_fade=10.0,
                             look={"back": (0.1, 0.04, 0.1), "far": (0.16, 0.06, 0.14), "mid": (0.1, 0.0, 0.06)}),
}
