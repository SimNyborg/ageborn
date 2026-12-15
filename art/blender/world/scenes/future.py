"""Future scenes.

Classic "Spire City" (format 2; world wave D re-composed it, T-R3 and T-R5): a city of slate glass and
white frames in a lilac haze, its values a step darker than the white robots in front of it. Back: a
hazed skyline of uneven towers, one great twisted tower on the right. Far: three rows of towers in
value steps (the back row hazed and tall, the middle row slate glass with white corner fins, the front
row dark glass and low), a park and a river mouth breaking the rows, the canal along the city floor with
a dark quay, the sky arch off-centre over the canal, three needle spires of different builds with
aviation beacons, one still hover platform. Mid: a slate plaza and a dark quay edge with a railing, a
tall tree in a round planter in the foreground (off-centre left), the monorail on charcoal pylons at
uneven spacing, a dark-glass transit vault with white ribs, one glass dome, a slim tower block, two
street lamps of different builds. Ambient: two hover discs bob, the monorail glides past, beacons blink;
windows and lamps light up under night skies. Light appears only where the fiction needs it (windows,
lamps, beacons); no glowing seams or rims.

"Skyway Metropolis" (format 2, round 2; Rare, Time Capsule; a set with Midnight Neon): arcologies with
flying traffic lanes under a clear sky with high clouds, crisp where Spire City is hazy. Back: terraced
arcologies in the haze. Far: tall white towers with window bands, roof gardens and sign panels (no
text), glazed skyways between them. Mid: a plaza terrace with planters and trees, holo kiosks, lamps
and an elevated maglev guideway on pylons. Ambient: two streams of flying cars cross in opposite
directions (`path`), a maglev glides along its guideway, a kiosk's holo flickers; windows, sign panels,
kiosks and lamps light up under night skies. World wave D (T-R3, T-R5): the towers a step under white and the plaza
a mid grey (white is the frames', the parapet's and the skyways': the city is not white on white behind the white
robots), planters of different sizes at uneven spacing with one big tree in the foreground, the guideway's pylons
uneven, podiums of different sizes with gaps, fewer lamps of two heights; the guideway's glow strip, the kiosks' and
the ring crowns' glowing bands are dark.

Palette (PLAN 2b): white #E8EAF0, charcoal #23262E, mint accents (hue 160, outside the team bands);
glass stays a pale grey-teal; three mint sign panels are small accents.

"Terraformed Gardens" (format 2, round 3; Epic, Time Capsule; a set with Bio-Dome Arcology): bio-domes
and vertical farms by a lake in a soft green-gold light. Back: soft terraced hills. Far: the lake, green
hills with terraced orchards and rows of glass greenhouses, three geodesic bio-domes, wind turbines, the sky bridge between two white
towers with a waterfall pouring from it into the lake (the signature). Mid: the lake shore: vertical
farm towers with green terraces, a glass pavilion, a pergola, a jetty with an electric boat, trees, flower
beds in soft rows, white lamps with mint glows. Ambient: the turbines turn, the waterfall's sheen, two pollinator drones drift along the
shore, leaf motes; the domes, farms, lamps and the bridge towers glow under night skies.

Palette (PLAN 2b): leaf green #6E9A6A, glass grey-teal #A8C0C0 (low saturation), white; mint (hue 153)
and gold as small accents.
"""
import math
import random

from ageborn_art.geometry import Geo

from world.scenes import fauna, kit
from world.scenes.common import PaintedProp, Prop, Scene, box, cyl, mixc, rock
from world.scenes.kit import Parts

# -- Spire City (the classic, round 3) ---------------------------------------------------------------
SC_PAL = dict(skyTop=0x5C5E8E, skyBottom=0xC9B6CF, light=0xF2ECF4, far=0x8A84A0, mid=0x6E6A86, near=0x4E4C64)
SC = dict(
    white=0xE4E6EE, white2=0xCDD0DA, white3=0xB8BCC8, char=0x23262E, char2=0x3A3E48, char3=0x4E5260, glass=0x8A9CA4, glass_dk=0x5E6E78,
    mint=0x3AF0B4, magenta=0xF03AA8, lilac=0x9A8AB0, lilac_dk=0x7A6E94, plaza=0xA8A4B4, plaza_dk=0x8A8698, tree=0x5E7A66, tree_dk=0x4C6656,
    trunk=0x5A5260, water=0x9AAAB4, glass_lt=0xAEC2CA,
)
SC_SKY = {"top": "#5C5E8E", "bottom": "#C9B6CF", "horizon": "#E2D2DC", "cloudTint": "#E8DCE8", "celestial": "sun",
          "sunAt": [240, -520, 34], "clouds": 0.6}
SC_FAR_E = math.radians(8.0)
SC_MID_E = math.radians(12.0)
SC_ARCH = (520.0, 780.0, 560.0, 30.0, 196.0)   # x0, x1, y, foot z, apex z (far; off-centre over the canal)
SC_DISCS = ((230.0, 430.0, 118.0, 18.0), (980.0, 470.0, 104.0, 15.0))   # the two moving hover platforms (far): x, y, z, r
SC_RAIL = (90.0, 64.0)                         # the monorail beam: top z, depth (mid)


# world wave D: the city's slate glass and dark glass (desaturated, hue 215-225, saturation under 0.3), the white
# frames, a darker plaza and the quay; window light a pale mint white (the age's one light colour)
SD = dict(slate=0x535B6C, slate_dk=0x3C424F, slate_lt=0x6E7586, glass=0x56637A, glass_dk=0x3A4352, glass_sky=0x7A879C,
          frame=0xD2D5DE, frame2=0xB4B8C4, plaza=0x787488, plaza_dk=0x5E5A6E, quay=0x2C3039, lamp=0xDDF6EC, roof=0x474D5A)


def needle(pt, x, y, z, h, r, kind="rings", seed=0):
    """A needle spire without glowing seams: a white concave-tapering shaft over a flared base; `kind` 'rings'
    (two dark balcony rings), 'crown' (a dark glass crown band and a mast) or 'fins' (three buttress fins and
    a dark window strip). Returns the tip."""
    rnd = random.Random(seed)
    gw, gw2, gd = pt.g(SD["frame"], finish="gloss", outline=0.4), pt.g(SD["frame2"], outline=0.4), pt.g(SD["slate_dk"], outline=0.3)
    prof = [(0.01, 0), (r * 1.45, 0), (r * 1.2, h * 0.06), (r, h * 0.18), (r * 0.76, h * 0.45), (r * 0.48, h * 0.72), (r * 0.24, h * 0.9),
            (r * 0.1, h), (0.01, h + 0.4)]
    gw.lathe(prof, (x, y, z), (x, y, z + h), segs=18)
    if kind == "rings":
        for k in range(2):
            f = 0.4 + 0.22 * k
            rr = r * (1.0 - f * 0.9) + r * 0.34
            cyl(gd, (x, y, z + h * f), (x, y, z + h * f + 2.6), rr, bevel=0.5, segs=18)
    elif kind == "crown":
        f = 0.62
        rr = r * (1.0 - f * 0.9) + r * 0.3
        cyl(pt.g(SD["glass_dk"], finish="gloss", outline=0.3), (x, y, z + h * f), (x, y, z + h * f + h * 0.08), rr, rr * 0.9, bevel=0.6, segs=18)
        cyl(gw2, (x, y, z + h * f - 1.6), (x, y, z + h * f), rr * 1.12, bevel=0.4, segs=18)
    else:
        for k in range(3):
            a = -90 + (k - 1) * 70 + rnd.uniform(-6, 6)
            tt = math.radians(a)
            fx, fy = x + math.cos(tt) * r * 1.2, y + math.sin(tt) * r * 0.9
            gw2.slab([(fx - r * 0.9, z), (fx + r * 0.2, z), (fx - r * 0.1, z + h * 0.34)], fy, r * 0.22, rot=(0, 0, a + 90), origin=(fx, fy, 0))
        box(gd, (x, y - r * 0.8, z + h * 0.42), (r * 0.16, 0.5, h * 0.24), p=4, cuts=1)
    return (x, y, z + h)


def glass_tower(pt, x, y, z, w, d, h, body, fin=None, crown=None, setback=0.0, yaw=0.0, bands=None, haze=None):
    """A slate or glass tower: a box shaft (optionally one setback), white corner fins (`fin`), a roof (a crown
    box or a pale cap) and pale spandrel bands across the camera face every `bands` lu. Colours are given
    hazed by the caller."""
    g = pt.g(body, finish="gloss", outline=0.3)
    h1 = h * (1.0 - setback)
    # (crisp corners: the softer boxes read as pills, the old city's look)
    box(g, (x, y, z + h1 / 2), (w / 2, d / 2, h1 / 2), p=14, cuts=2, rot=(0, 0, yaw))
    top = z + h1
    if setback > 0:
        box(g, (x + w * 0.08, y, z + h1 + h * setback / 2), (w * 0.34, d * 0.36, h * setback / 2), p=14, cuts=2, rot=(0, 0, yaw))
        top = z + h
    if fin is not None:
        gf = pt.g(fin, outline=0.2)
        for sx in (-1, 1):
            fx, fy = kit._at(x, y, sx * (w / 2 - 0.6), -d / 2 - 0.4, yaw)
            box(gf, (fx, fy, z + h1 / 2), (0.9, 0.6, h1 / 2), p=4, cuts=1, rot=(0, 0, yaw))
    if bands is not None:
        gb = pt.g(bands[0], outline=0.0, highlight=False)
        n = int(h1 / bands[1])
        for k in range(1, n):
            fx, fy = kit._at(x, y, 0, -d / 2 - 0.35, yaw)
            box(gb, (fx, fy, z + k * bands[1]), (w / 2 - 1.4, 0.4, 0.7), p=4, cuts=1, rot=(0, 0, yaw))
    if crown is not None:
        kind, col = crown if isinstance(crown, tuple) else ("box", crown)
        if kind == "box":
            box(pt.g(col, outline=0.2), (x, y, top + 1.6), (w * 0.4, d * 0.4, 1.6), p=6, cuts=1, rot=(0, 0, yaw))
            top += 3.2
        elif kind == "ring":       # a white halo ring round the crown (the city's white is in its crowns)
            cyl(pt.g(col, finish="gloss", outline=0.2), (x, y, top - 7.0), (x, y, top - 4.6), max(w, d) * 0.62, bevel=0.4, segs=20,
                squash=(1.0, d / max(w, d)))
        elif kind == "dome":
            pt.g(col, finish="gloss", outline=0.2).lathe([(0.01, 0), (w * 0.38, 0), (w * 0.32, w * 0.16), (w * 0.16, w * 0.28), (0.01, w * 0.31)],
                                                        (x, y, top), (x, y, top + w * 0.31), segs=16)
            top += w * 0.31
        elif kind == "garden":     # a roof garden: a white parapet round a green crown
            box(pt.g(col, outline=0.2), (x, y, top + 1.0), (w * 0.47, d * 0.47, 1.0), p=6, cuts=1, rot=(0, 0, yaw))
            rock(pt.g(SC["tree"], outline=0.3), (x, y, top + 2.0), (w * 0.4, d * 0.36, 3.6), seed=int(x * 7) % 997, jag=0.2, p=2.2)
            top += 5.0
    return (x, y, top)


def sc_back(st, P):
    """A hazed skyline of uneven towers (slate, not white) and one great twisted tower on the right."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    rnd = random.Random(57)
    x = -280.0
    while x < 1500:
        w = rnd.uniform(26, 60)
        h = rnd.uniform(50, 150) * (0.55 if 300 < x < 460 else 1.0)
        c = hz(rnd.choice((SD["slate_lt"], SD["glass_sky"], SD["slate"])), rnd.uniform(0.42, 0.52))
        box(pt.g(c, outline=0.0), (x + w / 2, 1480, h / 2), (w / 2, 30, h / 2), p=6, cuts=2, taper=(1.0, rnd.uniform(0.8, 1.0)))
        x += w + rnd.uniform(-6, 18)
    # the twisted tower: stacked slabs, each turned a little more
    gt = [pt.g(hz(SD["slate_lt"], 0.4), outline=0.0), pt.g(hz(SD["glass_sky"], 0.4), outline=0.0)]
    for k in range(24):
        box(gt[(k // 3) % 2], (1110, 1420, 10 + k * 10), (28 - k * 0.55, 20 - k * 0.3, 6.0), p=6, cuts=1, rot=(0, 0, k * 3.8))
    pt.g(hz(SD["frame"], 0.4), outline=0.0).lathe([(0.01, 0), (8, 0), (2, 46), (0.01, 70)], (1110, 1420, 246), (1110, 1420, 316), segs=10)
    pt.flush(st)


def sc_far(st, P):
    pt = Parts()
    rnd = random.Random(71)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the city floor: slate decks, the canal with a dark quay edge (no glowing edge)
    box(pt.g(SD["plaza_dk"], outline=0.0), (600, 600, 12), (1100, 260, 12), p=6, cuts=2)
    box(pt.g(SC["water"], finish="gloss", outline=0.0), (600, 360, 18), (1100, 22, 2), p=6, cuts=2)
    box(pt.g(SD["quay"], outline=0.0), (600, 337.4, 19.4), (1100, 0.8, 1.6), p=4, cuts=1)
    # 2. three rows of towers in value steps; a park (x 330-450) and the river mouth (x 950-1040) break the rows
    lights = []
    rows = ((790, 0.34, (SD["slate_lt"], SD["glass_sky"]), (60, 150), None),
            (660, 0.16, (SD["slate"], SD["glass"]), (50, 120), SD["frame2"]),
            (540, 0.04, (SD["slate_dk"], SD["glass_dk"]), (30, 76), None))
    for ri, (y, haze, cols, (h0, h1), fin) in enumerate(rows):
        x = -260.0 + ri * 17
        while x < 1470:
            w = rnd.uniform(28, 58)
            cx = x + w / 2
            # (downtown clusters rise round three centres and the rows dip between them: a skyline with a rhythm, not
            # an even wall)
            clus = max(math.exp(-((cx - c) / 130.0) ** 2) for c in (210.0, 660.0, 1190.0))
            h = rnd.uniform(h0, h1) * (0.62 + 0.62 * clus)
            if 330 < cx < 450:
                h *= 0.3 if ri == 2 else 0.55
            if 950 < cx < 1040:
                x += w + rnd.uniform(4, 12)
                continue
            body = hz(rnd.choice(cols), haze)
            ck = rnd.random()
            crown = (("ring", hz(SD["frame"], haze)) if ck < 0.22 else ("dome", hz(SD["frame2"], haze)) if ck < 0.34 else
                     ("garden", hz(SD["frame2"], haze)) if ck < 0.46 else ("box", hz(SD["roof"], haze)) if ck < 0.75 else None)
            top = glass_tower(pt, cx, y, 24, w, 30, h, body, fin=hz(fin, haze) if fin else None, crown=crown,
                              setback=rnd.choice((0.0, 0.0, 0.22)), yaw=rnd.choice((-8, 0, 8)),
                              bands=(hz(SD["glass_sky"], haze), rnd.uniform(14, 20)) if ri and rnd.random() < 0.6 else None)
            if ri == 2 and rnd.random() < 0.45:
                lights.append((cx, y - 16, 24 + h * 0.6))
            x += w + rnd.uniform(3, 14)
    # three white sky bridges at different heights (the city's white lifted clear of the robots' band)
    gsb = pt.g(hz(SD["frame"], 0.12), finish="gloss", outline=0.3)
    for (xa, xb, yy, z) in ((90, 170, 650, 104), (590, 690, 660, 128), (1150, 1250, 650, 96)):
        gsb.capsule((xa, yy, z), (xb, yy, z), 3.0)
    # the park in the gap: low round trees
    gt, gt2 = pt.g(SC["tree"], outline=0.4), pt.g(SC["tree_dk"], outline=0.4)
    for k, x in enumerate((342, 366, 398, 428)):
        kit.round_bush(gt if k % 2 else gt2, x, 500, rnd.uniform(9, 13), seed=900 + k, z=26)
    # 3. the sky arch (off-centre, over the canal) without its glowing seam
    ax0, ax1, ay, az0, aapex = SC_ARCH
    g = pt.g(SD["frame"], finish="gloss", outline=0.4)
    xm, half = (ax0 + ax1) / 2, (ax1 - ax0) / 2
    pts = []
    for k in range(41):
        xx = ax0 + (ax1 - ax0) * k / 40
        u = (xx - xm) / half
        pts.append((xx, az0 + (aapex - az0) * (1 - u * u)))
    for k, ((xa, za), (xb, zb)) in enumerate(zip(pts, pts[1:])):
        w = 6.0 * (1.0 + 0.4 * abs(2 * k / 40 - 1))
        g.capsule((xa, ay, za), (xb, ay, zb), w, w)
    gd = pt.g(SD["slate_dk"], outline=0.0)
    for k in range(3, 38, 5):
        (xa, za), (xb, zb) = pts[k], pts[k + 1]
        gd.capsule((xa, ay - 6.4, za), (xb, ay - 6.4, zb), 1.2, 1.2)
    st.amb("blink", "bd.light", (xm, ay, aapex + 8), "far", period=2200, tint=0xF6C6E4)
    # 4. three needle spires of different builds, with aviation beacons
    for k, (x, y, h, r, kind) in enumerate(((300, 470, 214, 18, "crown"), (842, 500, 150, 14, "rings"), (1236, 480, 186, 16, "fins"))):
        tip = needle(pt, x, y, 24, h, r, kind=kind, seed=10 + k)
        st.amb("blink", "bd.light", (tip[0], tip[1], tip[2] + 3), "far", period=1000 + k * 260, tint=0xF6C6E4 if k % 2 else 0xD8FFF0)
        lights.append((x, y - r * 0.9, 24 + h * 0.3))
    # one sky bridge (a dark tube with white collars) and one still hover platform
    pt.g(SD["slate_dk"], finish="gloss", outline=0.3).capsule((1236, 480, 104), (1360, 560, 96), 3.6)
    box(pt.g(SD["frame"], outline=0.0), (1298, 520, 100), (3.0, 4.4, 4.4), p=4, cuts=1)
    gw, gdk = pt.g(SD["frame"], finish="gloss", outline=0.4), pt.g(SD["slate_dk"], outline=0.3)
    x, y, z, r = (1300, 430, 92, 12)
    gw.lathe([(0.01, 0), (r * 0.5, 0), (r, r * 0.12), (r * 1.02, r * 0.2), (r * 0.9, r * 0.26), (0.01, r * 0.26)], (x, y, z), (x, y, z + r * 0.26), segs=24)
    cyl(gdk, (x, y, z + r * 0.26), (x, y, z + r * 0.36), r * 0.5, bevel=0.3, segs=16)
    gdk.lathe([(0.01, 0), (r * 0.36, 0), (r * 0.3, r * 0.14), (0.01, r * 0.2)], (x, y, z + r * 0.36), (x, y, z + r * 0.56), segs=16)
    for p_ in lights[:9]:
        st.light(p_, 3)
    pt.flush(st)


def sc_mid(st, P):
    pt = Parts()
    rnd = random.Random(73)
    # the plaza: slate paving on a dark quay with a railing; a stair down at x 470-520 breaks the edge
    # (square ends: rounded, the two quay walls met in an X at the stair)
    g = pt.g(SD["plaza"], outline=0.0)
    box(g, (55, 84, 22), (395, 58, 22), p=14, cuts=2)
    box(g, (995, 84, 22), (455, 58, 22), p=14, cuts=2)
    box(pt.g(SD["plaza_dk"], outline=0.0), (495, 92, 16), (45, 50, 16), p=14, cuts=2)
    gq = pt.g(SD["quay"], outline=0.3)
    box(gq, (55, 27.4, 22), (395, 1.6, 21), p=14, cuts=1)
    box(gq, (995, 27.4, 22), (455, 1.6, 21), p=14, cuts=1)
    for k in range(4):
        box(pt.g(SD["plaza_dk"], outline=0.2), (495, 40 - k * 3.2, 30 - k * 4.6), (38, 1.6, 0.9), p=12, cuts=1)
    grl = pt.g(SD["frame2"], finish="metal", outline=0.3)
    for xa, xb in ((-330, 450), (540, 1440)):
        grl.capsule((xa, 30, 51), (xb, 30, 51), 0.6)
        for xx in range(int(xa) + 10, int(xb), 36):
            grl.capsule((xx, 30, 44), (xx, 30, 51), 0.45)
    # 1. the foreground tree in its round planter (off-centre left) and a columnar tree on the right
    gpl = pt.g(SD["slate_lt"], outline=0.5)
    cyl(gpl, (176, 44, 40), (176, 44, 56), 20, 18, bevel=0.8, segs=20)
    cyl(pt.g(SD["frame"], outline=0.3), (176, 44, 55), (176, 44, 58), 18.6, bevel=0.4, segs=20)
    gt, gt2, gtr = pt.g(SC["tree"], outline=0.5), pt.g(SC["tree_dk"], outline=0.5), pt.g(SC["trunk"], outline=0.4)
    kit.broadleaf(gt2, gtr, 176, 44, 104, 34, seed=511, z=56)
    kit.broadleaf(gt, gtr, 192, 40, 62, 20, seed=517, z=60)
    cyl(gpl, (1010, 64, 40), (1010, 64, 50), 11, 10, bevel=0.6, segs=16)
    kit.cypress(gt2, gtr, 1010, 64, 70, 9, seed=520, z=48)
    # 2. the monorail beam on charcoal pylons at uneven spacing (white caps)
    rz, ry = SC_RAIL
    box(pt.g(SD["frame"], finish="gloss", outline=0.5), (600, ry, rz - 2.6), (900, 3.6, 2.6), p=6, cuts=2)
    box(pt.g(SD["slate_dk"], outline=0.0), (600, ry - 3.7, rz - 4.4), (900, 0.4, 0.8), p=4, cuts=1)
    gp, gc = pt.g(SD["slate_dk"], outline=0.5), pt.g(SD["frame2"], outline=0.4)
    for x in (-226, -40, 150, 396, 604, 838, 1080, 1320):
        gp.capsule((x, ry, 40), (x, ry, rz - 14), 3.8, 2.8)
        gp.capsule((x, ry, rz - 14), (x - 8, ry, rz - 5), 2.0)
        gp.capsule((x, ry, rz - 14), (x + 8, ry, rz - 5), 2.0)
        box(gc, (x, ry, rz - 6), (10, 3.0, 1.2), p=5, cuts=1)
    # 3. one glass dome (dark glass, white ribs, a slate drum)
    x, r = 300, 40
    gd = pt.g(SD["glass_dk"], finish="gloss", outline=0.5)
    gd.lathe([(0.01, 0), (r, 0)] + [(r * math.cos(math.pi / 2 * j / 8), r * 0.72 * math.sin(math.pi / 2 * j / 8)) for j in range(1, 9)], (x, 84, 44),
             (x, 84, 44 + r * 0.72), segs=28)
    cyl(pt.g(SD["slate"], outline=0.4), (x, 84, 39), (x, 84, 45), r + 1.6, bevel=0.4, segs=28)
    gd2 = pt.g(SD["frame"], outline=0.0)
    for j in range(7):
        a = math.pi * (j + 0.5) / 7
        pts = [(x + math.cos(a) * r * math.cos(math.pi / 2 * tt / 6), 84 - math.sin(a) * r * math.cos(math.pi / 2 * tt / 6) - 0.6,
                44 + r * 0.72 * math.sin(math.pi / 2 * tt / 6) + 0.4) for tt in range(7)]
        for p0, p1 in zip(pts, pts[1:]):
            gd2.capsule(p0, p1, 0.7)
    st.light((x, 84 - r * 0.9, 44 + r * 0.3), 5)
    # 4. the transit vault (x 640-760): dark glass on white ribs over a slate platform
    box(pt.g(SD["slate_dk"], outline=0.5), (700, 92, 43), (66, 18, 3), p=6, cuts=1)
    for x in (644, 682, 718, 756):
        gc.capsule((x, 80, 46), (x, 80, 90), 1.6)
    vault = Geo()
    vault.capsule((640, 88, 70), (760, 88, 70), 22, 22)
    vault.clip((700, 88, 70), (0, 0, -1))
    kit._merge(pt.g(SD["glass"], finish="gloss", outline=0.5), vault)
    grb = pt.g(SD["frame"], outline=0.3)
    for x in range(644, 760, 16):
        for k in range(8):
            a0, a1 = math.pi * k / 8, math.pi * (k + 1) / 8
            grb.capsule((x, 88 - 22.4 * math.cos(a0), 70 + 22.4 * math.sin(a0)), (x, 88 - 22.4 * math.cos(a1), 70 + 22.4 * math.sin(a1)), 0.8)
    st.light((700, 74, 70), 5)
    # 5. a slim tower block on the right (dark glass, white fins, pale spandrels)
    glass_tower(pt, 1170, 104, 40, 52, 28, 112, SD["glass_dk"], fin=SD["frame"], crown=SD["roof"], bands=(SD["glass_sky"], 12.0))
    st.light((1170, 88, 96), 4)
    # 6. two street lamps of different builds (small lamp heads: the fiction's light)
    gl = pt.g(SD["quay"], outline=0.4)
    gl.capsule((60, 40, 50), (60, 40, 96), 1.1)
    gl.capsule((60, 40, 96), (70, 40, 99), 0.8)
    pt.g(SD["lamp"], glow=True).blob((71, 39, 97.6), (2.6, 1.6, 0.8), p=2.2, cuts=2)
    gl.capsule((880, 40, 50), (880, 40, 88), 1.4, 0.9)
    pt.g(SD["frame"], outline=0.3).lathe([(0.01, 0), (4.4, 0), (3.4, 3.2), (0.01, 3.6)], (880, 40, 88), (880, 40, 91.6), segs=12)
    pt.g(SD["lamp"], glow=True).sphere((880, 39, 87.4), 1.6, cuts=2)
    st.light((66, 38, 97), 4)
    st.light((880, 38, 87), 4)
    pt.flush(st)


def sc_props():
    rz, ry = SC_RAIL
    rail = _scr((0, ry - 2, rz + 0.5), SC_MID_E)[1]
    discs = [_scr((x, y, z), SC_FAR_E) for (x, y, z, r) in SC_DISCS]
    ax0, ax1, ay, az0, aapex = SC_ARCH

    def disc(r):
        def build(rig):
            rig.part("all", Geo().lathe([(0.01, 0), (r * 0.5, 0), (r, r * 0.12), (r * 1.02, r * 0.2), (r * 0.9, r * 0.26), (0.01, r * 0.26)], (0, 0, 0), (0, 0, r * 0.26), segs=24),
                     "#E4E6EE", finish="gloss", outline=0.4)
            rig.part("all", Geo().lathe([(0.01, 0), (r * 0.36, 0), (r * 0.3, r * 0.14), (0.01, r * 0.2)], (0, 0, r * 0.26), (0, 0, r * 0.46), segs=16), "#3A3E48",
                     outline=0.3)
            rig.part("all", Geo().blob((0, 0, 0.4), (r * 0.42, r * 0.36, 0.8), p=2.0, cuts=2), glow="#9CF0D4", outline=0)
        return build
    plist = [
        Prop("disc", "far", disc(SC_DISCS[0][3]), [{}], (2 * SC_DISCS[0][3] + 6, 12, 3), discs[0][1]),
        Prop("disc2", "far", disc(SC_DISCS[1][3]), [{}], (2 * SC_DISCS[1][3] + 6, 10, 3), discs[1][1]),
        Prop("mono", "mid", fauna.monorail_car(size=1.0, length=34), [{}], (40, 16, 3), rail),
        Prop("monoc", "mid", fauna.monorail_car(size=1.0, length=30, nose=False), [{}], (36, 16, 3), rail),
    ]
    sprites = [
        {"kind": "bob", "layer": "far", "frames": ["disc_0"], "at": discs[0], "amp": [3.0, 2.6], "periodS": 7, "tilt": 1.2},
        {"kind": "bob", "layer": "far", "frames": ["disc2_0"], "at": discs[1], "amp": [2.0, 2.2], "periodS": 9, "tilt": 1.0},
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 40,
         "keys": [[0, -380, rail, 1], [18, 1600, rail, 1], [40, 1600, rail, 1]],
         "group": [{"frames": ["mono_0"]}, {"frames": ["monoc_0"], "dx": -34}, {"frames": ["monoc_0"], "dx": -66}]},
    ]
    del ax0, ax1, ay, az0, aapex
    return plist, sprites


# -- Skyway Metropolis (round 2) -----------------------------------------------------------------------
SM_PAL = dict(skyTop=0x86AECF, skyBottom=0xEEF0F2, light=0xFAFBFC, far=0xB8BCC6, mid=0x9EA2AC, near=0x7E828C)
SM = dict(
    white=0xE8EAF0, white2=0xD8DBE4, white3=0xC6CAD4, char=0x23262E, char2=0x3A3E48, glass=0xA8C0C0, glass_dk=0x7E9696, mint=0x3AF0B4,
    mint_lt=0x9CF0D4, mint_dk=0x5E9A8C, dark=0x464C58, magenta=0xD866B0, leaf=0x6E9A6A, leaf_dk=0x5A8458, soil=0x7A6E62, plaza=0xC8CCD4, plaza_dk=0xAEB2BC, metal=0x9A9EA8,
    arco=0xC4C8D0, arco_g=0x9EB4A0,
    # world wave D (T-R3: not white on white behind the white robots): the towers a step under white, the plaza and
    # podiums a mid grey; white is the frames', the parapet's and the skyways'
    tower=0xBEC4CE, tower2=0xAAB1BD, paving=0x8E929E, paving_dk=0x777B88,
)
SM_SKY = {"top": "#86AECF", "bottom": "#EEF0F2", "horizon": "#F2F4F4", "cloudTint": "#FAFBFC", "celestial": "sun",
          "sunAt": [340, -560, 34], "clouds": 0.8}
SM_FAR_E = math.radians(8.0)
SM_MID_E = math.radians(12.0)
SM_LANES = (-150.0, -196.0)           # the two flying lanes (far, screen lu)
SM_RAIL = (128.0, 70.0)               # the maglev guideway: top z, depth (mid)
SM_HOLO = (560.0, 52.0, 44.0)         # the holo kiosk (mid)


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def tower(P, st, x, y, w, h, d=None, seed=0, z=0.0, signs=(), lights=True, top="garden", dark=False, greens=0):
    """A tower: a rounded slab that tapers a little (white, or dark glass with mint lines), window bands,
    a crown (a roof garden with trees, an antenna or a ring), green ledges, and sign panels (mint or
    magenta, no text)."""
    rnd = random.Random(seed)
    d = d or w * 0.8
    gw = P.g(SM["dark"] if dark else (SM["tower"] if seed % 3 else SM["tower2"]), finish="gloss" if dark else "matte", outline=0.5)
    box(gw, (x, y, z + h / 2), (w / 2, d / 2, h / 2), p=5.0, cuts=3, taper=(1.0, 0.9))
    gb = P.g(SM["mint_dk"], outline=0.0, highlight=False) if dark else P.g(SM["glass_dk"], outline=0.0, highlight=False)
    for k in range(greens):
        zz = z + h * (0.3 + 0.22 * k)
        tw = w / 2 * (1.0 - 0.1 * (zz - z) / h)
        box(P.g(SM["white3"], outline=0.3), (x, y - d / 2 * (1.0 - 0.1 * (zz - z) / h) - 2, zz), (tw + 2, 4, 1.6), p=4, cuts=1)
        for j in range(4):
            kit.round_bush(P.g(SM["leaf"], outline=0.3), x - tw * 0.75 + j * tw * 0.5, y - d / 2 - 3, 5.4, seed=seed * 31 + k * 5 + j, z=zz + 1, flat=0.8)
    n = int(h / 16)
    lit = []
    for k in range(1, n):
        zz = z + k * 16
        tw = w / 2 * (1.0 - 0.1 * (zz - z) / h) - 2
        box(gb, (x, y - d / 2 * (1.0 - 0.1 * (zz - z) / h) - 0.2, zz), (tw, 0.6, 2.4), p=4, cuts=1)
        if lights and k % 3 == 1:
            lit.append((x + rnd.uniform(-tw * 0.6, tw * 0.6), y - d / 2, zz))
    for p in lit[:3]:
        st.light(p, 4)
    zt = z + h
    if top == "garden":
        box(P.g(SM["white3"], outline=0.4), (x, y, zt + 2), (w / 2 * 0.92, d / 2 * 0.92, 2.4), p=5, cuts=1)
        for k in range(3):
            kit.round_bush(P.g(SM["leaf"], outline=0.3), x - w * 0.3 + k * w * 0.3, y, w * 0.12, seed=seed * 7 + k, z=zt + 3, flat=0.9)
    elif top == "antenna":
        P.g(SM["char2"], outline=0.3).capsule((x, y, zt), (x, y, zt + h * 0.24), 1.0)
        st.amb("blink", "bd.light", (x, y, zt + h * 0.24 + 3), period=1400, tint=0xF6D8EC)
    elif top == "ring":
        cyl(P.g(SM["white"], outline=0.4), (x, y, zt), (x, y, zt + 10), w * 0.36, bevel=1.0, segs=24)
        cyl(P.g(SM["dark"], outline=0.0), (x, y, zt + 4), (x, y, zt + 6), w * 0.37, bevel=0.2, segs=24)
    for (sz, color) in signs:
        g = P.g(color, glow=True)
        box(g, (x + w * 0.18, y - d / 2 - 1.4, z + sz), (w * 0.22, 0.6, 9), p=4, cuts=1)
        st.light((x + w * 0.18, y - d / 2 - 3, z + sz), 6)


def sm_back(st, P):
    """Terraced arcologies in the haze: stepped pyramids with green ledges (low under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    ga, gg = pt.g(hz(SM["arco"], 0.3), outline=0.0), pt.g(hz(SM["arco_g"], 0.3), outline=0.0)
    for (x, w, h, steps) in ((-120, 260, 300, 6), (330, 300, 360, 7), (1180, 320, 340, 7), (900, 120, 80, 2)):
        for k in range(steps):
            ww = w * (1 - k / (steps + 1))
            box(ga, (x, 1500, -60 + k * h / steps + h / steps / 2), (ww / 2, ww / 3, h / steps / 2), p=6, cuts=2)
            box(gg, (x, 1500 - ww / 3 + 2, -60 + (k + 1) * h / steps), (ww / 2 * 0.96, 3, 2.6), p=4, cuts=1)
    pt.flush(st)


def sm_far(st, P):
    pt = Parts()
    rnd = random.Random(71)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. a pale distant row of towers
    gd = pt.g(hz(SM["white3"], 0.22), outline=0.0)
    for i in range(16):
        x = -280 + i * 116 + rnd.uniform(-20, 20)
        h = rnd.uniform(140, 260) if not (760 <= x <= 1000) else rnd.uniform(70, 100)
        box(gd, (x, 700, h / 2 - 10), (rnd.uniform(22, 36), 22, h / 2), p=5, cuts=2, taper=(1.0, 0.86))
    # 2. the main towers, with signs and skyways between neighbours. World wave D (T-R3, T-R5): the towers stood in an
    # even row 140-150 lu apart, every one with a sign in mint or magenta; now they gather in clusters of two and three
    # with open sky between them, a lone tower and a tall landmark off-centre, at uneven depths, and three signs in the
    # age's one light colour (a lit sign where the city needs one, not a sign on every tower)
    specs = [(-200, 60, 250, "antenna", ((96, SM["mint"]),), False, 0), (-120, 52, 176, "garden", (), True, 1),
             (60, 76, 330, "ring", ((176, SM["mint"]),), False, 2), (150, 54, 214, "garden", (), True, 0),
             (226, 48, 150, "garden", (), False, 1), (430, 64, 262, "antenna", (), True, 0),
             (650, 70, 280, "ring", (), False, 1), (734, 50, 188, "garden", (), True, 0),
             (968, 60, 236, "antenna", (), False, 2), (1056, 72, 300, "ring", ((150, SM["mint"]),), True, 0),
             (1140, 54, 204, "garden", (), False, 1), (1392, 58, 228, "garden", (), True, 0)]
    depth = (0, 30, 12, 42, 22, 6, 36, 14, 2, 26, 44, 10)
    tops = {}
    for k, (x, w, h, top, signs, dark, greens) in enumerate(specs):
        y = 400 + depth[k]
        tower(pt, st, x, y, w, h, seed=k + 1, signs=signs, top=top, dark=dark, greens=greens)
        tops[k] = (x, y, w, h)
    gsk, gskg = pt.g(SM["white2"], outline=0.4), pt.g(SM["glass"], finish="gloss", outline=0.3)
    for (k0, k1) in ((0, 1), (2, 3), (6, 7), (9, 10)):           # skyways inside the clusters only
        x0, y0, w0, h0 = tops[k0]
        x1, y1, w1, h1 = tops[k1]
        zz = min(h0, h1) * rnd.uniform(0.5, 0.7)
        ya = (y0 + y1) / 2
        gsk.capsule((x0 + w0 / 2 - 4, ya, zz), (x1 - w1 / 2 + 4, ya, zz), 6.0)
        gskg.capsule((x0 + w0 / 2 - 4, ya - 1.6, zz + 1.6), (x1 - w1 / 2 + 4, ya - 1.6, zz + 1.6), 4.0)
    # 3. low podiums and green terraces at the foot
    gp, gl = pt.g(SM["paving_dk"], outline=0.3), pt.g(SM["leaf"], outline=0.3)
    for i in range(14):
        if i in (3, 8, 11):
            continue
        x = -280 + i * 128 + rnd.uniform(-20, 20)
        hw, hh = rnd.uniform(36, 60), rnd.uniform(10, 20)
        box(gp, (x, 330, hh - 2), (hw, 26, hh), p=5, cuts=2)
        for k in range(rnd.choice((1, 2, 3))):
            kit.round_bush(gl, x - hw * 0.5 + k * hw * 0.5, 312, rnd.uniform(5.5, 8.5), seed=400 + i * 3 + k, z=hh * 2 - 2, flat=0.8)
    pt.flush(st)


def sm_mid(st, P):
    pt = Parts()
    rnd = random.Random(73)
    # the plaza terrace with a parapet
    box(pt.g(SM["paving"], outline=0.0), (600, 80, 22), (930, 46, 22), p=6, cuts=2)
    box(pt.g(SM["white"], outline=0.4), (600, 36, 47), (930, 1.6, 3.4), p=4, cuts=1)
    gl = pt.g(SM["paving_dk"], outline=0.0)
    for x in range(-280, 1480, 40):
        box(gl, (x, 80, 44.2), (0.6, 40, 0.3), p=4, cuts=1)
    # planters with trees
    gpl, gs = pt.g(SM["white2"], outline=0.5), pt.g(SM["soil"], outline=0.0)
    gtr, gtr2, gtk = pt.g(SM["leaf"], outline=0.5), pt.g(SM["leaf_dk"], outline=0.5), pt.g(SM["char2"], outline=0.4)
    # (world wave D: planters of different sizes at uneven spacing, the big one in the foreground off-centre left)
    for i, (x, y, k) in enumerate(((-210, 84, 1.0), (-30, 88, 0.75), (250, 60, 1.55), (430, 90, 0.7), (790, 84, 1.0),
                                   (1010, 88, 0.8), (1310, 84, 1.15))):
        box(gpl, (x, y, 44 + 8 * k), (22 * k, 12 * k, 8 * k), p=5, cuts=2)
        box(gs, (x, y, 44 + 16.2 * k), (19 * k, 10 * k, 1.0), p=4, cuts=1)
        kit.broadleaf(gtr if i % 2 else gtr2, gtk, x, y, rnd.uniform(64, 84) * k, rnd.uniform(18, 24) * k, seed=500 + i, z=44 + 16 * k)
    # the maglev guideway on T-pylons
    rz, ry = SM_RAIL
    gw, gc = pt.g(SM["white"], outline=0.5), pt.g(SM["char2"], outline=0.4)
    box(gw, (600, ry, rz - 6), (930, 7, 6), p=5, cuts=2)
    box(pt.g(SM["dark"], outline=0.0), (600, ry - 7.4, rz - 7), (930, 0.4, 1.0), p=4, cuts=1)
    for x in (-240, -64, 120, 340, 540, 720, 930, 1110, 1300, 1480):
        box(gw, (x, ry, (44 + rz - 12) / 2), (6, 6, (rz - 12 - 44) / 2), p=5, cuts=2, taper=(1.2, 1.0))
        box(gc, (x, ry, rz - 13), (14, 8, 2.4), p=4, cuts=1)
    # holo kiosks: round pavilions with a dome and a mint ring
    for i, x in enumerate((SM_HOLO[0], 1180)):
        cyl(pt.g(SM["white2"], outline=0.5), (x, 60, 44), (x, 60, 62), 16, bevel=1.4, segs=24)
        pt.g(SM["glass"], finish="gloss", outline=0.5).lathe([(17 * math.cos(math.pi / 2 * k / 8), 12 * math.sin(math.pi / 2 * k / 8)) for k in range(9)],
                                                             (x, 60, 62), (x, 60, 74), segs=24)
        cyl(pt.g(SM["dark"], outline=0.0), (x, 60, 56), (x, 60, 58), 16.4, bevel=0.2, segs=24)
        st.light((x, 42, 54), 7)
    # lamp posts
    for k, x in enumerate((40, 470, 880, 1220)):
        top = 104 if k % 2 == 0 else 88
        gc.capsule((x, 50, 44), (x, 50, top), 1.2)
        gc.capsule((x, 50, top), (x + 8, 50, top + 2), 0.9)
        box(pt.g(SM["mint_lt"], glow=True), (x + 9, 49, top), (3.0, 2.0, 1.2), p=4, cuts=1)
        st.light((x + 9, 47, top - 2), 7)
    pt.flush(st)


def _holo(rig):
    """A holo emblem over the kiosk: a hexagon frame and a star, two flicker frames (glow)."""
    for f in range(3):
        j = rig.joint(f"h{f}", "all", (0, 0, 0), hidden=True)
        a = [1.0, 0.86, 0.94][f]
        g = Geo()
        for k in range(6):
            a0, a1 = math.pi / 3 * k, math.pi / 3 * (k + 1)
            g.capsule((9 * math.cos(a0), 0, 9 * math.sin(a0) * a), (9 * math.cos(a1), 0, 9 * math.sin(a1) * a), 0.9)
        g.star((0, -0.4, 0), 5.2 * a, 2.2 * a, 1.0)
        rig.part(j, g, glow="#9CF0D4" if f != 1 else "#C4F6E2", outline=0)


def _maglev(rig):
    rig.part("all", Geo().blob((0, 0, 7), (26, 6, 6), p=2.6, taper=(1.0, 0.8)), "#E8EAF0", finish="gloss", outline=0.5)
    rig.part("all", Geo().lathe([(0.01, 0), (6.2, 0), (0.01, 12)], (24, 0, 7), (36, 0, 6), segs=14), "#E8EAF0", finish="gloss", outline=0.5)
    rig.part("all", Geo().blob((4, -0.6, 9), (22, 5.6, 2.2), p=3.0), "#3A3E48", finish="gloss", outline=0.3)
    rig.part("all", Geo().blob((0, 0, 1.2), (24, 4.6, 0.8), p=3.0), glow="#9CF0D4", outline=0)


def sm_props():
    car = [fauna.flying_car(size=1.7), fauna.flying_car(body="#D8DBE4", trim="#4A4E58", size=1.55),
           fauna.flying_car(body="#E8E2D8", trim="#3A3E48", light="#F6C6E4", size=1.8)]
    rz, ry = SM_RAIL
    rail = -round((rz + 1) * math.cos(SM_MID_E) + ry * math.sin(SM_MID_E), 1)
    holo = _scr((SM_HOLO[0], SM_HOLO[1], 92), SM_MID_E)
    plist = [Prop(f"car{k}", "far", c, [{}], (50, 24, 8), SM_LANES[0]) for k, c in enumerate(car)]
    plist += [Prop("maglev", "mid", _maglev, [{}], (80, 20, 4), rail), Prop("holo", "mid", _holo, [{f"h{f}": {"show": True}} for f in range(3)],
                                                                             (24, 12, 12), holo[1], outline=False)]
    lane0 = [{"frames": ["car0_0"]}, {"frames": ["car1_0"], "dx": -90, "dy": 3}, {"frames": ["car2_0"], "dx": -170, "dy": -2},
             {"frames": ["car0_0"], "dx": -260, "dy": 2}]
    lane1 = [{"frames": ["car2_0"]}, {"frames": ["car0_0"], "dx": -120, "dy": -3}, {"frames": ["car1_0"], "dx": -210, "dy": 2}]
    sprites = [
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 22, "keys": [[0, -360, SM_LANES[0], 1], [22, 1820, SM_LANES[0], 1]], "group": lane0},
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 28, "keys": [[0, 1820, SM_LANES[1], 1], [28, -360, SM_LANES[1], 1]], "group": lane1},
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 18, "keys": [[0, -380, rail, 1], [7, 1600, rail, 1], [7.1, 1600, rail, 0], [18, 1600, rail, 0]],
         "group": [{"frames": ["maglev_0"]}, {"frames": ["maglev_0"], "dx": -62}]},
        {"kind": "loop", "layer": "mid", "frames": ["holo_0", "holo_1", "holo_0", "holo_2"], "fps": 5, "at": holo},
    ]
    return plist, sprites


# -- Terraformed Gardens (round 3; Epic, Time Capsule; a set with Bio-Dome Arcology) -------------------
TG_PAL = dict(skyTop=0x9AB8B4, skyBottom=0xEEE8D2, light=0xFFF8E6, far=0x9AA48E, mid=0x7E8A6E, near=0x5E6A52)
TG = dict(
    leaf=0x6E9A6A, leaf_dk=0x5A8258, leaf_lt=0x88AE7E, moss=0x8A9A6A, glass=0xA8C0C0, glass_dk=0x8EA6A8, white=0xEEF0EA, white_dk=0xD2D8D2,
    water=0x9AB4B0, water_hi=0xD2DEDA, sand=0xD2C8A8, rock=0x9A9C8E, trunk=0x7A6A58, mint=0x8ED8B8, gold=0xD8C48A, rose=0xC4A0A0,
    dark=0x3A3E3C, hill=0x8EA47E,
)
TG_SKY = {"top": "#9AB8B4", "bottom": "#EEE8D2", "horizon": "#F4EEDC", "cloudTint": "#FAF6EA", "celestial": "sun",
          "sunAt": [260, -540, 44], "clouds": 0.7}
TG_FAR_E = math.radians(8.0)
TG_MID_E = math.radians(12.0)
TG_LAKE_Z = 40.0
TG_TURBINES = ((-170.0, 560.0, 126.0), (-50.0, 600.0, 136.0), (480.0, 600.0, 120.0))   # x, y, hub height (far)
TG_BRIDGE = (600.0, 760.0, 470.0, 190.0)    # the sky bridge: x0, x1, depth, deck z (far)
TG_LAKE_Y = 118.0                           # the lake shore water along the mid strip (centre depth)


def tg_back(st, P):
    """Soft terraced hills in a green-gold haze (lowest under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(TG["hill"], 0.44), outline=0.0), pt.g(hz(TG["leaf_dk"], 0.46), outline=0.0)
    for x, rx, h, seed in ((-180, 230, 200, 1), (170, 210, 180, 2), (500, 200, 160, 3), (1180, 250, 196, 4), (1460, 180, 182, 5), (760, 110, 120, 6)):
        kit.hill(g if seed % 2 else g2, x, 1500, -40, rx, 70, h, seed=seed, jag=0.04, p=2.4)
    pt.flush(st)


def _biodome(pt, st, x, y, z, r, seed=0):
    """A geodesic bio-dome: a pale grey-teal glass hemisphere on a white ring, a lattice of meridians and
    rings over it, a garden round its foot; it glows softly at night."""
    gg, gl, gw = pt.g(TG["glass"], finish="gloss", outline=0.5), pt.g(TG["white"], outline=0.0), pt.g(TG["white_dk"], outline=0.4)
    gg.lathe([(0.01, 0.0), (r, 0.0), (r * 0.92, r * 0.38), (r * 0.7, r * 0.72), (r * 0.38, r * 0.93), (0.01, r)], (x, y, z), (x, y, z + r), segs=28)
    cyl(gw, (x, y, z - 1), (x, y, z + 3), r * 1.04, bevel=0.5, segs=28)
    for k in range(9):
        a = math.pi * (0.06 + 0.88 * k / 8)
        pts = [(x + math.cos(a) * r * math.cos(t) * 1.006, y - math.sin(a) * r * math.cos(t) * 1.006, z + r * math.sin(t) * 1.006) for t in [j * math.pi / 2 / 8 for j in range(9)]]
        for p0, p1 in zip(pts, pts[1:]):
            gl.capsule(p0, p1, 0.5)
    for t in (0.3, 0.6, 0.85):
        rr = r * math.cos(t * math.pi / 2)
        pts = [(x + math.cos(a) * rr * 1.006, y - math.sin(a) * rr * 1.006, z + r * math.sin(t * math.pi / 2) * 1.006) for a in [math.pi * j / 16 for j in range(17)]]
        for p0, p1 in zip(pts, pts[1:]):
            gl.capsule(p0, p1, 0.45)
    gf, gf2 = pt.g(TG["leaf"], outline=0.3), pt.g(TG["leaf_lt"], outline=0.3)
    rnd = random.Random(seed)
    for k in range(8):
        a = rnd.uniform(math.pi * 1.1, math.pi * 1.9)
        kit.round_bush(gf if k % 2 else gf2, x + math.cos(a) * r * 1.1, y + math.sin(a) * r * 0.9, rnd.uniform(5, 8), seed=seed * 10 + k, z=z, flat=0.8)
    st.light((x, y - r * 0.9, z + r * 0.4), 6)


def _turbine(pt, x, y, z, h):
    """A wind turbine's tower and nacelle (the rotor is a prop)."""
    gw, gw2 = pt.g(TG["white"], outline=0.4), pt.g(TG["white_dk"], outline=0.3)
    cyl(gw, (x, y, z), (x, y, z + h), 3.4, 1.8, bevel=0.4, segs=12)
    gw2.blob((x + 1.5, y, z + h + 1.0), (6.0, 2.6, 2.4), p=2.6)
    return (x, y - 4, z + h + 1.0)


def tg_far(st, P):
    pt = Parts()
    rnd = random.Random(163)
    lz = TG_LAKE_Z
    # 1. the lake across the frame (grey-teal, low saturation, A11), green terraced hills behind it
    box(pt.g(TG["water"], finish="gloss", outline=0.0), (600, 460, lz - 4), (1100, 160, 4), p=6, cuts=2)
    gwh = pt.g(TG["water_hi"], outline=0.0, highlight=False)
    for i in range(70):
        gwh.blob((rnd.uniform(-260, 1460), rnd.uniform(320, 600), lz + 0.2), (rnd.uniform(6, 14), 1.0, 0.25), p=2.4, cuts=1)
    gh, gh2, gh3 = pt.g(TG["hill"], outline=0.0), pt.g(TG["leaf_dk"], outline=0.0), pt.g(TG["moss"], outline=0.0)
    gtree = pt.g(TG["leaf"], outline=0.2)
    for i, (x, rx, h) in enumerate(((-200, 240, 150), (120, 220, 130), (420, 200, 120), (880, 220, 90), (1150, 240, 140), (1420, 220, 130))):
        kit.hill(gh if i % 2 else gh2, x, 680, lz - 10, rx, 110, h, seed=20 + i, jag=0.04, p=2.4)
        for k in range(4):     # terraces: pale contour bands of crops across the slope, orchard rows on them
            zz = lz + h * (0.25 + k * 0.18)
            gh3.blob((x, 600 - k * 8, zz), (rx * (0.9 - k * 0.17), 6, 1.6), p=2.4, cuts=2)
            w = 0.86 - k * 0.17
            n = int(rx * w / 16)
            for j in range(n):
                tx = x - rx * w + 2 * rx * w * (j + 0.5) / n + rnd.uniform(-3, 3)
                kit.round_bush(gtree, tx, 596 - k * 8, rnd.uniform(5, 7), seed=9000 + i * 100 + k * 20 + j, z=zz + 1, flat=0.85)
    # long glass greenhouses in rows on the right-hand terraces (grey-teal glass on white frames)
    ggh, ggh2 = pt.g(TG["glass"], finish="gloss", outline=0.3), pt.g(TG["white_dk"], outline=0.2)
    for (gx, gy, gz, n) in ((830, 640, lz + 30, 3), (1120, 650, lz + 44, 4), (1380, 640, lz + 40, 3)):
        for k in range(n):
            yy = gy - k * 12
            zz = gz + k * 14
            ggh.lathe([(0.01, 0), (7, 0), (7, 70), (0.01, 70)], (gx - 35, yy, zz), (gx + 35, yy, zz), segs=12, squash=(1.0, 0.7))
            ggh2.capsule((gx - 35, yy - 4.6, zz), (gx + 35, yy - 4.6, zz), 0.6)
    # 2. the bio-domes on the left shore
    for k, (x, y, r) in enumerate(((40, 540, 92), (230, 590, 66), (380, 560, 80))):
        _biodome(pt, st, x, y, lz, r, seed=k)
    # 3. the sky bridge (the signature): two slender white towers joined by an arched bridge, the waterfall
    # pouring from its middle into the lake (its sheen is a prop), gardens on the deck
    x0, x1, by, bz = TG_BRIDGE
    gw, gw2 = pt.g(TG["white"], outline=0.5), pt.g(TG["white_dk"], outline=0.4)
    for x in (x0, x1):
        cyl(gw, (x, by, lz), (x, by, bz + 50), 9, 6, bevel=0.6, segs=16)
        cyl(gw2, (x, by, bz + 50), (x, by, bz + 54), 10, bevel=0.4, segs=16)
        pt.g(TG["mint"], glow=True).blob((x, by - 6, bz + 30), (1.2, 0.6, 14), p=2.2)
        st.light((x, by - 9, bz + 20), 4)
    pts = [(x0 + (x1 - x0) * t, by, bz + 18 * math.sin(math.pi * t)) for t in [k / 16 for k in range(17)]]
    for p0, p1 in zip(pts, pts[1:]):
        box(gw, ((p0[0] + p1[0]) / 2, by, (p0[2] + p1[2]) / 2), (abs(p1[0] - p0[0]) / 2 + 0.6, 8, 3), p=6, cuts=1,
            rot=(0, -math.degrees(math.atan2(p1[2] - p0[2], p1[0] - p0[0])), 0))
    gfl = pt.g(TG["leaf_lt"], outline=0.3)
    for k in range(9):
        p_ = pts[2 + k * 1 + (k // 3)]
        kit.round_bush(gfl, p_[0], by, 4.6, seed=40 + k, z=p_[2] + 2, flat=0.7)
    # the waterfall: one curtain of water (pale grey-teal sheets with lighter streaks, widening as it falls)
    # pouring from a spout under the deck's crown, a cloud of spray where it meets the lake
    fx, fz = (x0 + x1) / 2, bz + 16
    L = fz - lz
    gfa, gfa2, gfa3 = pt.g(mixc(TG["water"], TG["water_hi"], 0.45), finish="gloss", outline=0.3), pt.g(TG["water_hi"], finish="gloss", outline=0.0), pt.g(TG["white"], finish="gloss", outline=0.0)
    gfa.slab([(fx - 9, fz), (fx + 9, fz), (fx + 14, lz + 6), (fx - 14, lz + 6)], by - 10, 6)
    for k, dx in enumerate((-7, -2.5, 2.5, 7)):
        (gfa3 if k % 2 else gfa2).slab([(fx + dx - 0.9, fz - 4), (fx + dx + 0.9, fz - 4), (fx + dx * 1.5 + 1.2, lz + 8), (fx + dx * 1.5 - 1.2, lz + 8)], by - 13.4, 0.8)
    box(pt.g(TG["white_dk"], outline=0.4), (fx, by - 8, fz + 1), (11, 6, 3), p=6, cuts=1)
    gsp = pt.g(TG["white"], outline=0.2)
    rs = random.Random(29)
    for k in range(9):
        a = math.pi * k / 8
        gsp.blob((fx + math.cos(a) * 18, by - 14 - math.sin(a) * 4, lz + 3 + math.sin(a) * 6), (rs.uniform(7, 11), 5, rs.uniform(5, 8)), p=2.0, cuts=3)
    # 4. the wind turbines on the right hills (rotors: props), trees along the shore, terraced orchards
    for (x, y, h) in TG_TURBINES:
        _turbine(pt, x, y, lz + 30, h - 30)
    gt = pt.g(TG["trunk"], outline=0.0)
    for i in range(60):
        x = rnd.uniform(-260, 1460)
        if 560 < x < 800:
            continue
        kit.broadleaf(gh if i % 3 else gh2, gt, x, rnd.uniform(620, 660), rnd.uniform(18, 26), rnd.uniform(7, 10), seed=500 + i, z=lz + rnd.uniform(10, 60))
    for i in range(24):
        x = rnd.uniform(-260, 1460)
        if 520 < x < 840:
            continue
        kit.broadleaf(pt.g(TG["leaf"], outline=0.3), gt, x, rnd.uniform(400, 430), rnd.uniform(20, 30), rnd.uniform(8, 11), seed=600 + i, z=lz)
    pt.flush(st)


def _vertical_farm(pt, st, x, y, z, h, r, seed=0):
    """A vertical farm tower: a slim white core with stacked round terraces, each brimming with greenery and
    a glazed band; lit windows at night. Returns the top."""
    gw, gw2, gg = pt.g(TG["white"], outline=0.5), pt.g(TG["white_dk"], outline=0.4), pt.g(TG["glass_dk"], finish="gloss", outline=0.3)
    gf, gf2 = pt.g(TG["leaf"], outline=0.4), pt.g(TG["leaf_lt"], outline=0.4)
    cyl(gw, (x, y, z), (x, y, z + h), r * 0.45, r * 0.38, bevel=0.6, segs=16)
    n = int(h / 22)
    rnd = random.Random(seed)
    for k in range(n):
        zz = z + 14 + k * 22
        rr = r * (1 - 0.04 * k)
        cyl(gw2, (x, y, zz), (x, y, zz + 2.4), rr, bevel=0.5, segs=20)
        cyl(gg, (x, y, zz + 2.4), (x, y, zz + 9), rr * 0.78, bevel=0.3, segs=20)
        for j in range(7):
            a = math.pi * (1.08 + 0.84 * j / 6)
            kit.round_bush(gf if (j + k) % 2 else gf2, x + math.cos(a) * rr * 0.9, y + math.sin(a) * rr * 0.9, rnd.uniform(3.6, 5.2), seed=seed * 50 + k * 7 + j,
                           z=zz + 2.0, flat=0.7)
        if k % 2 == 1:
            st.light((x, y - rr * 0.8, zz + 6), 3)
    pt.g(TG["mint"], glow=True).blob((x, y, z + h + 2), (2.0, 2.0, 2.0), p=2.0)
    return (x, y, z + h)


def _terrace_garden(pt, st, x, y, z, h, steps, seed=0):
    """A stepped terrace garden (world wave D, in place of a third vertical farm): white terraces that narrow as they
    rise, each with a glazed band and its front edge brimming with greenery; lit windows at night."""
    gw, gw2, gg = pt.g(TG["white"], outline=0.5), pt.g(TG["white_dk"], outline=0.4), pt.g(TG["glass_dk"], finish="gloss", outline=0.3)
    gf, gf2 = pt.g(TG["leaf"], outline=0.4), pt.g(TG["leaf_lt"], outline=0.4)
    rnd = random.Random(seed)
    sh = h / steps
    for k in range(steps):
        w, d = 62 - k * 12, 26 - k * 3
        z0 = z + k * sh
        box(gw, (x, y, z0 + sh / 2), (w, d, sh / 2), p=6, cuts=2)
        box(gg, (x, y - d - 0.2, z0 + sh * 0.45), (w * 0.84, 0.6, sh * 0.2), p=4, cuts=1)
        box(gw2, (x, y, z0 + sh + 0.8), (w + 1.2, d + 1.2, 1.2), p=5, cuts=1)
        n = max(3, int(w / 9))
        for j in range(n):
            kit.round_bush(gf if (j + k) % 2 else gf2, x - w + 4 + j * (2 * w - 8) / max(1, n - 1), y - d + 1.6,
                           rnd.uniform(4.2, 5.8), seed=seed * 60 + k * 9 + j, z=z0 + sh + 1.4, flat=0.7)
        if k % 2 == 0:
            st.light((x + rnd.uniform(-w * 0.5, w * 0.5), y - d - 1, z0 + sh * 0.45), 3)
    return (x, y, z + h)


def tg_mid(st, P):
    pt = Parts()
    rnd = random.Random(167)
    ly = TG_LAKE_Y
    # the shore: lawn and sand in front, the lake behind it, a far wooded bank
    g, g2 = pt.g(TG["leaf_lt"], outline=0.0), pt.g(TG["moss"], outline=0.0)
    # (world wave D, T-R3: broad swells of lawn at uneven spacing with a dip, in place of fifteen equal lumps in a row)
    x, i = -320.0, 0
    while x < 1480:
        w = rnd.uniform(160, 260)
        h = 30.0 if 660 < x + w / 2 < 760 else rnd.uniform(36, 46)
        rock(g, (x + w / 2, 72, 8), (w * 0.6, 46, h), seed=i, jag=0.03, p=2.4)
        x += w * rnd.uniform(0.55, 0.7)
        i += 1
    for i in range(18):
        g2.blob((rnd.uniform(-260, 1460), rnd.uniform(40, 60), 44), (rnd.uniform(20, 40), 8, 2), p=2.4, cuts=2)
    pt.g(TG["water"], finish="gloss", outline=0.0).blob((600, ly, 38.4), (1100, 28, 1.4), p=6, cuts=2)
    gwh = pt.g(TG["water_hi"], outline=0.0, highlight=False)
    for k in range(24):
        gwh.blob((rnd.uniform(-260, 1460), ly + rnd.uniform(-18, 10), 39.9), (rnd.uniform(8, 18), 1.0, 0.25), p=2.4, cuts=1)
    pt.g(TG["sand"], outline=0.0).blob((600, ly - 30, 38.2), (1100, 6, 1.0), p=6, cuts=1)
    # 1. two vertical farm towers (x -150, 1190), a stepped terrace garden between them (world wave D, T-R3: three
    # farm towers of one build stood across the view) and a low glass pavilion
    _vertical_farm(pt, st, -150, 140, 40, 150, 26, seed=1)
    _terrace_garden(pt, st, 330, 150, 40, 96, 4, seed=2)
    _vertical_farm(pt, st, 1190, 146, 40, 160, 26, seed=3)
    box(pt.g(TG["white"], outline=0.5), (760, 96, 46), (60, 16, 6), p=8, cuts=2)
    pt.g(TG["glass"], finish="gloss", outline=0.4).blob((760, 96, 52), (56, 14, 14), p=2.6, taper=(1.0, 0.7))
    st.light((760, 80, 52), 5)
    # 2. trees, flower beds in soft rows, white lamps along the shore path, benches
    gt = pt.g(TG["trunk"], outline=0.4)
    gl, gl2 = pt.g(TG["leaf"], outline=0.5), pt.g(TG["leaf_dk"], outline=0.5)
    for k, (x, h) in enumerate(((-260, 120), (60, 140), (520, 130), (900, 150), (1340, 136))):
        kit.broadleaf(gl if k % 2 else gl2, gt, x, 104, h, h * 0.34, seed=80 + k, z=40)
    for k, (x, h) in enumerate(((186, 96), (1036, 84))):            # two cypresses among the broadleaves (T-R3)
        kit.cypress(gl2, gt, x, 102, h, 10, seed=90 + k, z=40)
    for k, (x0, x1, c) in enumerate(((-230, -60, TG["rose"]), (420, 600, TG["gold"]), (980, 1120, TG["rose"]), (1250, 1440, TG["gold"]))):
        gfl, gfl2 = pt.g(c, outline=0.0), pt.g(mixc(c, TG["leaf_dk"], 0.45), outline=0.0)
        for j in range(3):
            (gfl if j % 2 == 0 else gfl2).capsule((x0, 52 + j * 7, 43 + j * 0.6), (x1, 52 + j * 7, 43 + j * 0.6), 2.2, 2.2)
    gla = pt.g(TG["white_dk"], outline=0.3)
    for x in (-40, 240, 640, 1080):
        gla.capsule((x, 60, 40), (x, 60, 80), 0.8)
        pt.g(TG["mint"], glow=True).blob((x, 58, 82), (2.2, 2.2, 2.0), p=2.0)
        st.light((x, 56, 82), 4)
    # a pergola with climbing greens by the shore path (x 556-642), a jetty with a moored electric boat (x 1180)
    gpg, gpv = pt.g(TG["white"], outline=0.4), pt.g(TG["leaf_lt"], outline=0.4)
    for x in (560, 586, 612, 638):
        for y in (74, 92):
            gpg.capsule((x, y, 40), (x, y, 70), 1.1)
    for y in (74, 92):
        gpg.capsule((556, y, 70), (642, y, 70), 1.2)
    for k in range(9):
        gpg.capsule((558 + k * 10.5, 70, 71), (558 + k * 10.5, 96, 71), 0.7)
    for k in range(7):
        kit.round_bush(gpv, 562 + k * 13, 80, 6.0, seed=300 + k, z=67, flat=0.6)
    box(pt.g(TG["white_dk"], outline=0.4), (1180, ly - 18, 41), (8, 24, 1.2), p=6, cuts=1)
    gbt = pt.g(TG["white"], finish="gloss", outline=0.4)
    gbt.blob((1210, ly - 6, 41), (22, 6, 3.2), p=2.4, taper=(0.8, 1.0))
    pt.g(TG["glass_dk"], finish="gloss", outline=0.3).blob((1206, ly - 6, 45), (8, 4, 2.6), p=2.4)
    # leaf motes drifting off the trees
    for x in (100, 560, 940):
        st.amb("emit", "fx.p.dust", (x, 100, 120), rate=0.4, speed=4, scale=0.7, tint=0xC8DCB4, alpha=0.6, life=4200, drift=10)
    pt.flush(st)


def tg_props():
    rotors = [_scr((x, y - 4, TG_LAKE_Z + h + 1.0), TG_FAR_E) for (x, y, h) in TG_TURBINES]
    x0, x1, by, bz = TG_BRIDGE
    fx = (x0 + x1) / 2
    fall = [round(fx, 1), -round(((bz + 16 + TG_LAKE_Z) / 2) * math.cos(TG_FAR_E) + (by - 10) * math.sin(TG_FAR_E), 1)]
    plist = [
        Prop("rotor", "far", fauna.turbine_rotor(length=30), [{"s": {"r": -30 * f}} for f in range(4)], (70, 36, 36), rotors[0][1]),
        PaintedProp("sheen", "far", lambda i: _tg_shimmer(i), 3, ax=0.5, ay=0.5),
        Prop("drone", "mid", fauna.drone(size=1.4), [{}], (20, 10, 6), -150),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"rotor_{i}" for i in range(4)], "fps": 4, "at": rotors[0]},
        {"kind": "loop", "layer": "far", "frames": [f"rotor_{i}" for i in (1, 2, 3, 0)], "fps": 3.4, "at": rotors[1]},
        {"kind": "loop", "layer": "far", "frames": [f"rotor_{i}" for i in (2, 3, 0, 1)], "fps": 4.4, "at": rotors[2]},
        {"kind": "loop", "layer": "far", "frames": ["sheen_0", "sheen_1", "sheen_2"], "fps": 6, "at": fall},
        # pollinator drones drift along the shore, rising and dipping
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 70, "ease": "inout",
         "keys": [[0, -320, -150, 1], [18, 160, -176, 1], [36, 520, -140, 1], [54, 980, -170, 1], [70, 1520, -150, 1]],
         "group": [{"frames": ["drone_0"]}, {"frames": ["drone_0"], "dx": -40, "dy": 12, "phase": 1}]},
    ]
    return plist, sprites


def _tg_shimmer(i):
    """The sky-bridge waterfall's sheen: thin pale streaks sliding down (three frames), soft alpha."""
    import numpy as np
    w, h = 30, 150
    rnd = random.Random(17)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = np.zeros((h, w), np.float32)
    for k in range(5):
        x0 = 3 + k * 6 + rnd.uniform(-1, 1)
        y0 = (rnd.uniform(0, h) + i * h / 3) % h
        L = rnd.uniform(26, 44)
        dy = (yy - y0) % h
        a = np.maximum(a, np.clip(1 - np.abs(xx - x0) / 1.4, 0, 1) * np.clip(1 - np.abs(dy - L / 2) / (L / 2), 0, 1))
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = 1.0
    out[..., 3] = a * 0.55
    return out


SCENES = {
    "classic": Scene("future", "classic", SC_PAL, sc_far, sc_mid, back=sc_back, sky=SC_SKY, props=sc_props,
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="deck",
                     look={"far": (0.18, 0.09, 0.2)}),
    "skyway_metropolis": Scene("future", "skyway_metropolis", SM_PAL, sm_far, sm_mid, back=sm_back, sky=SM_SKY, props=sm_props,
                               hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.4}, ground="earth"),
    "terraformed_gardens": Scene("future", "terraformed_gardens", TG_PAL, tg_far, tg_mid, back=tg_back, sky=TG_SKY, props=tg_props,
                                 hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                                 # crisper than the default haze (the domes' lattices and the orchards read)
                                 look={"far": (0.18, 0.08, 0.2)}),
}
