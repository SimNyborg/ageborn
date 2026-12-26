"""Future scenes.

Classic "Spire City" (format 2; world wave D re-composed it, T-R3 and T-R5): a city of slate glass and
white frames under a World's Fair day's blue sky (item 55 audit 2, art-6; it stood in a lilac haze), its values a
step darker than the white robots in front of it. Back: a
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

"Skyway Metropolis" (format 2, round 2; Rare, Time Capsule; a set with Midnight Neon): an arcology city with flying
traffic under a clear sky with high clouds, crisp where Spire City is hazy. Back: the age's spires as hazed silhouettes.
Far (job 6, round 3): the great arcology right of the player's base, an asymmetric terraced mass (a sheer left flank with
two cantilevers on columns, a right flank stepping back hard, glazed slab bands with rails, planting hanging over the
edges, a dark atrium cut with bridges, the lifts' core behind) against a big cumulus; a skyway deck leaving its flank and
threading the cluster of ceramic spires (crowns of their own: roof gardens, needles, a coronet; a glazed sky lobby on
the needle); a park between them. Mid: a plaza terrace with planters and beds, a plane and cypresses, lamps, the maglev
station right of the arcology (a mid-grey hall with a glazed front, a canopy on columns) and its guideway running to
the right edge. Ambient: a big car runs along the skyway deck, a small one crosses higher up, the maglev glides out;
windows and lamps light up under night skies. Lamps warm; no glowing bands.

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

from world.scenes import fauna, kit, skies
from world.scenes.common import PaintedProp, Prop, Scene, box, cyl, mixc, rock
from world.scenes.kit import Parts

# -- Spire City (the classic, round 3) ---------------------------------------------------------------
# (item 55 audit 2, art-6: the lilac dusk was off the Future palette, and the World's Fair city wants its fair-day sky) a
# clear daylight blue over a pale horizon; the haze steps a cool blue-grey, the plaza's paving a warm grey
SC_PAL = dict(skyTop=0x7EA2C8, skyBottom=0xE0E8EE, light=0xFFF6E8, far=0x8C98AC, mid=0x748096, near=0x545E72)
SC = dict(
    white=0xE4E6EE, white2=0xCDD0DA, white3=0xB8BCC8, char=0x23262E, char2=0x3A3E48, char3=0x4E5260, glass=0x8A9CA4, glass_dk=0x5E6E78,
    mint=0x3AF0B4, magenta=0xF03AA8, lilac=0x8E98AC, lilac_dk=0x6E7890, plaza=0xAAA7A2, plaza_dk=0x8C8984, tree=0x5E7A66, tree_dk=0x4C6656,
    trunk=0x5A5260, water=0x9AAAB4, glass_lt=0xAEC2CA,
)
SC_SKY = {"top": "#7EA2C8", "bottom": "#E0E8EE", "horizon": "#EEF2F2", "cloudTint": "#FFFFFF", "celestial": "none",
          "sunAt": [240, -560, 44], "clouds": 0.0}           # (job 6, the review: a bare sun disc and a band of puffs; skies.spire)
SC_FAR_E = math.radians(8.0)
SC_MID_E = math.radians(12.0)
# (job 5, T-R3: the arch stands over the gap where the city parts, the left half's landmark against the sky)
SC_ARCH = (362.0, 608.0, 520.0, 60.0, 226.0)   # x0, x1, y, foot z, apex z (far; off-centre over the park gap; round 3:
                                               # span 246, rise 166, about 1.5 to 1, springing from pedestals)
SC_RAIL = (52.0, 410.0)                        # the monorail beam: top z, depth (far: job 5 moved it to the city's foot)
# the skyline's height profile (job 5, T-R3): downtown left of the arch, the city parts at the park and at the river
# mouth, a lower mid district, the twisted tower's district on the right
SC_PARK = (372.0, 618.0)
SC_MOUTH = (996.0, 1084.0)


def _sc_arch_at(u):
    """(round 2) The arch's centre line at u in -1..1 and its tube's radius there: a near-parabola whose legs splay out to
    their footings (about 72 degrees at the feet), thicker toward them."""
    ax0, ax1, ay, az0, aapex = SC_ARCH
    xm, half = (ax0 + ax1) / 2, (ax1 - ax0) / 2
    return xm + half * u, az0 + (aapex - az0) * max(0.0, 1.0 - abs(u) ** 2.2), 9.5 * (1.0 + 0.5 * abs(u) ** 1.5)


def _sc_arch_out(u, gap):
    """A point `gap` lu outside the arch's tube at u (along the centre line's outward normal), in x and z."""
    x, z, w = _sc_arch_at(u)
    (xa, za, _), (xb, zb, _) = _sc_arch_at(u - 0.01), _sc_arch_at(u + 0.01)
    L = math.hypot(xb - xa, zb - za)
    return x - (zb - za) / L * (w + gap), z + (xb - xa) / L * (w + gap)


def sc_profile(x):
    """The far and back rows' height factor at x."""
    if SC_PARK[0] < x < SC_PARK[1] or SC_MOUTH[0] < x < SC_MOUTH[1]:
        return 0.0
    k = 0.58 + 1.0 * math.exp(-((x - 200.0) / 115.0) ** 2) + 0.62 * math.exp(-((x - 1236.0) / 140.0) ** 2)
    if 618 <= x < 996:
        k *= 0.74
    return k


# world wave D: the city's slate glass and dark glass (desaturated, hue 215-225, saturation under 0.3), the white
# frames, a darker plaza and the quay; window light a pale mint white (the age's one light colour)
SD = dict(slate=0x535B6C, slate_dk=0x3C424F, slate_lt=0x6E7586, glass=0x56637A, glass_dk=0x3A4352, glass_sky=0x7A879C,
          frame=0xD2D5DE, frame2=0xB4B8C4, plaza=0x7A7874, plaza_dk=0x5F5D5A, quay=0x2C3039, lamp=0xFFF0D8, roof=0x474D5A)
# (job 6, the review: teal glow is stock sci-fi) the lamps warm white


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


def ceramic_spire(pt, x, y, z, h, r, tones, collar, bevel, collars=(0.3, 0.55, 0.76), decks=(), top="needle", garden=None, seed=0,
                  windows=None, deck_c=None, taper=1.0, tone0=None):
    """(job 6, the audit: the median sci-fi city, grey boxes of a few sizes) the Future's own building, the age's base
    grown into a city: an engineered ceramic spire with a concave taper, its panels in two tones banded between its
    storeys, charcoal collars with a lit upper bevel at the storeys, disc decks cantilevered on arms from some collars
    (a garden on some), and a needle, a crown of fins or a roof garden at its top. `decks` [(collar index, side -1/1,
    radius, garden)]; `taper` under 1 keeps more of its girth up the shaft (a drum, a pavilion); `tone0` (opt-in) gives
    the lowest band its own tone. Returns (the collars' heights, the top point)."""
    rnd = random.Random(seed)
    cut = 1.0 if top == "needle" else 0.84
    prof_f = [(1.0, 0.0), (0.94, 0.12), (0.8, 0.35), (0.6, 0.6), (0.4, 0.8), (0.24, 0.92), (0.12, 0.98), (0.0, 1.0)]

    def R(f):
        for (ra, fa), (rb, fb) in zip(prof_f, prof_f[1:]):
            if fa <= f <= fb:
                return r * (1.0 - (1.0 - (ra + (rb - ra) * (f - fa) / max(1e-6, fb - fa))) * taper)
        return r * (1.0 - taper)
    marks = [0.0] + [f for f in collars if f < cut - 0.04] + [cut]
    for k, (fa, fb) in enumerate(zip(marks, marks[1:])):   # the shaft in bands of two tones, storey by storey
        prof = [(0.01, 0.0), (R(fa), 0.0)]
        for (rr, ff) in prof_f:
            if fa < ff < fb:
                prof.append((R(ff), (ff - fa) * h))
        prof += [(max(0.01, R(fb)), (fb - fa) * h), (0.01, (fb - fa) * h)]
        tone = tone0 if (k == 0 and tone0 is not None) else tones[k % 2]
        pt.g(tone, finish="gloss", outline=0.3).lathe(prof, (x, y, z + fa * h), (x, y, z + fb * h), segs=20)
    gc, gbv = pt.g(collar, outline=0.3), pt.g(bevel, outline=0.0, highlight=False)
    zc = []
    for f in marks[1:-1]:
        rr = R(f) * 1.08 + 0.8
        cyl(gc, (x, y, z + f * h - 1.4), (x, y, z + f * h + 1.4), rr, bevel=0.4, segs=20)
        cyl(gbv, (x, y, z + f * h + 1.2), (x, y, z + f * h + 1.9), rr * 0.97, bevel=0.2, segs=20)
        zc.append(z + f * h)
    gd = pt.g(deck_c if deck_c is not None else bevel, finish="gloss", outline=0.3)
    for (ci, side, dr, gdn) in decks:                     # cantilevered decks, a garden on some
        if ci >= len(zc):
            continue
        f = marks[1 + ci]
        rnd.uniform(52, 72)                               # (the old arm's angle draw, so the windows keep their places)
        # (job 6, the review: a disc on an arm read as a saucer stuck to the tower) a deck is a slab with a rail: a
        # rectangular terrace cantilevered off the shaft at the collar, a diagonal bracket under its outer end, a
        # rail along its edge with a post at the end, a planted bed along the rail on some
        r0, L = R(f) * 0.85, dr * 1.5
        xi, xo = x + side * r0, x + side * (R(f) + L)
        dz = zc[ci] - 0.6
        box(gd, ((xi + xo) / 2, y - dr * 0.1, dz), (abs(xo - xi) / 2, dr * 0.42, 0.9), p=30, cuts=1)
        gc.capsule((x + side * R(f) * 0.8, y - dr * 0.1, dz - L * 0.55), (xo - side * 1.2, y - dr * 0.1, dz - 0.8), 0.7, 0.55)
        gc.capsule((xi, y - dr * 0.5, dz + 2.6), (xo, y - dr * 0.5, dz + 2.6), 0.35)
        gc.capsule((xo, y - dr * 0.5, dz + 0.8), (xo, y - dr * 0.5, dz + 2.6), 0.35)
        if gdn and garden is not None:
            kit.hedge(pt.g(garden, outline=0.3), None, min(xi, xo) + 1.0, max(xi, xo) - 1.0, y + dr * 0.1, lambda x_, y_, dz=dz: dz + 0.9, h=2.6,
                      seed=seed * 7 + ci, depth=dr * 0.5, tall=False)
    if windows is not None:                               # a few dark slits on the face, storey by storey
        gw = pt.g(windows, outline=0.0, highlight=False)
        for f in marks[1:-1]:
            for j in range(rnd.randint(1, 3)):
                ff = f + rnd.uniform(0.04, 0.12)
                if ff > cut - 0.06:
                    continue
                aa = math.radians(-90 + rnd.uniform(-38, 38))
                rr = R(ff) * 0.98
                box(gw, (x + math.cos(aa) * rr, y + math.sin(aa) * rr - 0.3, z + ff * h), (0.9, 0.4, h * 0.035), p=8, cuts=1)
    zt = z + cut * h
    if top == "crown":                                    # a crown of fins round a flat top
        gf = pt.g(tones[0], finish="gloss", outline=0.3)
        rt = R(cut)
        # (job 6: tall thin fins read as a fork's prongs) short petals flaring outward, a coronet round the top
        for k in range(6):
            a = math.radians(-90 + (k - 2.5) * 30)
            fx, fy = x + math.cos(a) * rt * 0.9, y + math.sin(a) * rt * 0.6
            gf.slab([(fx - 1.0, zt - 2), (fx + 1.0, zt - 2), (fx + 2.4, zt + h * 0.06), (fx, zt + h * 0.075), (fx - 2.4, zt + h * 0.06)], fy, 1.4,
                    rot=(0, 0, math.degrees(a) + 90), origin=(fx, fy, 0))
        zt += h * 0.075
    elif top == "garden":                                 # a roof garden: a lit coping round a green crown
        rt = R(cut)
        cyl(gbv, (x, y, zt - 0.4), (x, y, zt + 1.2), rt * 1.12, bevel=0.3, segs=20)
        if garden is not None:
            # (round 3: a big green dome on a drum read as a jar's lid) a low planted roof: a ragged bed inside the coping and
            # a few shrubs of their own sizes standing out of it
            gg_ = pt.g(garden, outline=0.3)
            rock(gg_, (x, y, zt + 1.4), (rt * 0.92, rt * 0.72, max(1.2, rt * 0.16)), seed=seed * 11, jag=0.3, p=2.2)
            rg_ = random.Random(seed * 13 + 5)
            for j in range(2 if rt < 14 else 3):
                ax_ = rg_.uniform(-0.6, 0.6) * rt
                sz_ = rt * rg_.uniform(0.16, 0.26)
                rock(gg_, (x + ax_, y - rt * 0.2, zt + 1.6 + sz_ * 0.7), (sz_, sz_ * 0.8, sz_ * 0.9), seed=seed * 17 + j, jag=0.3, p=2.0)
        zt += max(2.0, rt * 0.3)
    elif top == "terrace":                                # (round 2) a flat roof terrace: a lit coping, a small glazed pavilion
        rt = R(cut)
        cyl(gbv, (x, y, zt - 0.4), (x, y, zt + 1.2), rt * 1.07, bevel=0.3, segs=20)
        box(pt.g(windows if windows is not None else collar, finish="gloss", outline=0.3), (x + rt * 0.22, y, zt + 3.4), (rt * 0.4, rt * 0.32, 2.4),
            p=10, cuts=1)
        box(gbv, (x + rt * 0.22, y, zt + 6.0), (rt * 0.44, rt * 0.36, 0.4), p=10, cuts=1)
        zt += 6.4
    elif top == "stepped":                                # (round 2) a stepped ceramic cap: two drums, each smaller, a lid
        rt = R(cut)
        cyl(pt.g(tones[0], finish="gloss", outline=0.3), (x, y, zt - 0.2), (x, y, zt + h * 0.045), rt * 0.8, bevel=0.4, segs=20)
        cyl(gc, (x, y, zt + h * 0.045), (x, y, zt + h * 0.045 + 1.4), rt * 0.84, bevel=0.3, segs=20)
        cyl(pt.g(tones[1], finish="gloss", outline=0.3), (x, y, zt + h * 0.045 + 1.4), (x, y, zt + h * 0.085), rt * 0.54, bevel=0.4, segs=20)
        cyl(gbv, (x, y, zt + h * 0.085), (x, y, zt + h * 0.085 + 0.8), rt * 0.58, bevel=0.2, segs=20)
        zt += h * 0.085 + 0.8
    else:
        gc.capsule((x, y, zt - 1.0), (x, y, zt + h * 0.06), 0.5, 0.3)  # the needle's mast
        zt += h * 0.06
    return zc, (x, y, zt)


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
        elif kind == "slant":      # a slanted crown: the roof cut at an angle, its high side to the left (job 5)
            g2 = pt.g(col, outline=0.2)
            hw, hd = w * 0.5, d * 0.5
            g2.slab([(x - hw, top - 0.4), (x + hw, top - 0.4), (x + hw, top + w * 0.1), (x - hw, top + w * 0.3)], y, d * 0.98,
                    rot=(0, 0, yaw), origin=(x, y, 0))
            del hd
            top += w * 0.3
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
        # (job 5: the back skyline follows the city's profile and sinks low where the city parts, so the sky reaches
        # down to the park and the river mouth)
        h = rnd.uniform(50, 150) * max(0.22, sc_profile(x + w / 2) * 0.92)
        c = hz(rnd.choice((SD["slate_lt"], SD["glass_sky"], SD["slate"])), rnd.uniform(0.34, 0.44))
        box(pt.g(c, outline=0.0), (x + w / 2, 1480, h / 2), (w / 2, 30, h / 2), p=6, cuts=2, taper=(1.0, rnd.uniform(0.8, 1.0)))
        x += w + rnd.uniform(-6, 18)
    # the twisted tower: stacked floor plates, each turned a little more (the right half's landmark, crisper since job 5)
    # (job 6, the review: plates on a near-square plan tapering to a point read as the Transamerica Pyramid, the twist
    # hidden) a long slab plan turning half a turn up the shaft, its outline swelling and narrowing twice as the broad
    # face comes round, no taper to a point; garden balconies at its leading corner follow the helix up
    gt = pt.g(hz(SD["slate_lt"], 0.3), outline=0.0)
    gg_ = pt.g(hz(SC["tree"], 0.3), outline=0.0)
    for k in range(44):
        a_ = k * 180.0 / 43
        wx, wy, zc = 34 - k * 0.12, 11 - k * 0.04, 10 + k * 5.6
        box(gt, (1110, 1420, zc), (wx, wy, 3.0), p=10, cuts=1, rot=(0, 0, a_))
        if k % 3 == 1:
            ra = math.radians(a_ + 180 + math.degrees(math.atan2(wy, wx)))
            dc = math.hypot(wx, wy)
            rock(gg_, (1110 + math.cos(ra) * dc, 1420 + math.sin(ra) * dc, zc + 2.4), (4.0, 3.0, 2.2), seed=500 + k, jag=0.25, p=2.2)
    pt.g(hz(SD["frame"], 0.3), outline=0.0).lathe([(0.01, 0), (7, 0), (2, 30), (0.01, 44)], (1110, 1420, 256), (1110, 1420, 300), segs=10)
    pt.flush(st)


def sc_far(st, P):
    pt = Parts()
    rnd = random.Random(71)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the city floor: slate decks, the canal with a dark quay edge (no glowing edge)
    box(pt.g(SD["plaza_dk"], outline=0.0), (600, 600, 12), (1100, 260, 12), p=6, cuts=2)
    kit.Ground(pt.g(SD["plaza_dk"], outline=0.0))         # (job 6: what the park's trees stand on, for the lint)
    box(pt.g(SC["water"], finish="gloss", outline=0.0), (600, 360, 18), (1100, 22, 2), p=6, cuts=2)
    box(pt.g(SD["quay"], outline=0.0), (600, 337.4, 19.4), (1100, 0.8, 1.6), p=4, cuts=1)
    # 2. (job 6, the audit: the median sci-fi city, a field of grey rounded boxes with no idea of its own) the city
    # grown from the age's own building, the Spire: ceramic spires of their own heights and girths, banded panels, dark
    # collars at their storeys, decks cantilevered on arms with gardens on some, needles, crowns of fins and roof
    # gardens at their tops, skybridges between neighbours at a shared storey; three rows in value steps along the
    # city's profile (`sc_profile`: downtown left of the arch, parted at the park and the river mouth, the right
    # district rising again), the front row low and quiet (squat pavilions), so the white robots read in front
    lights = []
    # (job 6, the audit: "the rest lower and quieter" round the landmarks) the back rows lower, hazier, plainer: one or
    # two collars, few decks, mostly garden tops
    # (job 6, the review's first round: dozens of near-identical small cones at near-even spacing, chess pawns) fewer
    # towers of their own girths, grouped into districts with gaps between them (open air over a plaza, the park, the
    # river mouth), the front row low podium drums under roof gardens, not pawns
    # (job 6, the review's second look: still a field of small cones at near-even steps, a bead row across the skyline)
    # the city in three districts, each a cluster round its landmark spire: towers of their own girths (fat drums beside
    # slender needles, girth not tied to height) and heights (tallest near the cluster's middle), packed close with
    # skybridges between neighbours, their feet hidden by a long low podium block; open air between the districts over
    # the park, the river mouth and a plaza. Two haze steps: each cluster's back towers hazier, its front ones clearer.
    districts = ((-262.0, 330.0, 150.0, 1.0, 7, 5), (640.0, 976.0, 830.0, 0.6, 4, 3), (1104.0, 1480.0, 1250.0, 0.86, 6, 4))
    rows = ((790, 0.40, (0x9AA0B2, 0x8A90A2)), (660, 0.22, (0x8C92A4, 0x7A8094)))
    for di, (xa, xb, xp, kp, n_mid, n_back) in enumerate(districts):
        for ri, (y, haze, tones) in enumerate(rows):
            n, placed, tries = (n_back if ri == 0 else n_mid), [], 0
            # (the review's second look: most towers ended in the same sharp cone, a pincushion of needles at 1x) each row
            # starts with its fat drums (two in the front row, one behind), then towers of their own girths
            n_fat = 2 if ri == 1 else 1
            while len(placed) < n and tries < 300:
                tries += 1
                if len(placed) < n_fat:
                    r_ = rnd.uniform(23, 31)
                else:
                    r_ = (rnd.uniform(9, 13), rnd.uniform(13, 20), rnd.uniform(22, 30))[rnd.choices((0, 1, 2), (0.3, 0.5, 0.2))[0]]
                cx = rnd.uniform(xa + r_, xb - r_)
                if any(abs(cx - px) < r_ + pr + 5 for (px, pr) in placed):
                    continue
                placed.append((cx, r_))
            placed.sort()
            tn = (hz(tones[0], haze), hz(tones[1], haze))
            col, bev = hz(SD["slate_dk"], haze), hz(SD["frame2"], haze)
            specs = []
            for (cx, r_) in placed:
                bell = math.exp(-((cx - xp) / ((xb - xa) * 0.4)) ** 2)
                h = (54 + 150 * bell) * kp * rnd.uniform(0.62, 1.12) * (1.12 if ri == 0 else 1.0)
                if r_ > 21:                                # a fat drum stays low: a pavilion, a garden on its roof
                    h = min(h, rnd.uniform(56, 96))
                specs.append([cx, r_, h])
            # sharp tips only on the tallest: one in the front row downtown and one in the right district (the mid
            # district's tip is its landmark spire's needle, and downtown's crown spire is the other); the rest roof
            # gardens, flat roof terraces and stepped ceramic caps on fuller shafts
            n_tip = (0 if di == 1 else 1) if ri == 1 else 0
            slim = [i for i in range(len(specs)) if specs[i][1] <= 21]
            tips = set(sorted(slim, key=lambda i: -specs[i][2])[:n_tip])
            prev = None
            for i, (cx, r_, h) in enumerate(specs):
                if i in tips:
                    kind, taper, h = "needle", rnd.uniform(0.8, 1.0), h * 1.12
                elif r_ > 21:
                    kind, taper = "garden", rnd.uniform(0.12, 0.3)
                else:
                    kind, taper = rnd.choice(("terrace", "stepped", "garden", "terrace", "stepped")), rnd.uniform(0.22, 0.5)
                nc = 1 if h < 90 else 2 if h < 170 else 3
                cs = tuple(sorted(rnd.uniform(0.22, 0.82) for _ in range(nc)))
                decks = tuple((j, rnd.choice((-1, 1)), rnd.uniform(6, 10), rnd.random() < 0.5) for j in range(nc) if rnd.random() < 0.12)
                zc, tip = ceramic_spire(pt, cx, y, 24, h, r_, tn, col, bev, collars=cs, decks=decks, top=kind, garden=hz(SC["tree"], haze),
                                        seed=700 + ri * 100 + int(cx), windows=hz(SD["glass_dk"], haze) if ri else None, deck_c=bev, taper=taper)
                if prev is not None and zc and prev[1] and cx - prev[0] < prev[2] + r_ + 64 and rnd.random() < 0.6:
                    zb = min(zc[0], prev[1][0])            # a skybridge at a storey the two share
                    pt.g(hz(SD["frame"], haze), finish="gloss", outline=0.3).capsule((prev[0] + prev[2] * 0.6, y, zb + 1.0), (cx - r_ * 0.6, y, zb + 1.0),
                                                                                    1.7)
                if ri == 1 and rnd.random() < 0.5:
                    lights.append((cx, y - r_ * 0.8, 24 + h * 0.4))
                prev = (cx, zc, r_)
        # the district's podium: a long low block in front of its towers' feet, a dark glazed storey, a planted roof edge
        gpd = pt.g(hz(0x7E8496, 0.06), outline=0.4)
        box(gpd, ((xa + xb) / 2, 600, 24 + 8), ((xb - xa) / 2 - 8, 26, 8), p=30, cuts=1)
        box(pt.g(hz(SD["glass_dk"], 0.06), finish="gloss", outline=0.0), ((xa + xb) / 2, 573.4, 24 + 7), ((xb - xa) / 2 - 12, 0.4, 3.2), p=30, cuts=1)
        box(pt.g(hz(SD["frame"], 0.06), outline=0.3), ((xa + xb) / 2, 574, 24 + 16.4), ((xb - xa) / 2 - 7, 1.4, 0.7), p=30, cuts=1)
        kit.hedge(pt.g(hz(SC["tree"], 0.06), outline=0.3), None, xa + 14, xb - 14, 580, lambda x_, y_: 24 + 16.8, h=4.0, seed=760 + di, depth=6.0,
                  gate=True, tall=False)
    # the park in the gap (job 5: the whole gap, under the arch): round trees of different sizes in clumps, a lawn
    # and a pond's edge by the canal, so the gap reads as a park, not as a hole in the city
    gt, gt2 = pt.g(SC["tree"], outline=0.4), pt.g(SC["tree_dk"], outline=0.4)
    pt.g(mixc(SC["tree_dk"], SD["plaza_dk"], 0.4), outline=0.0).blob((495, 470, 24.6), (122, 72, 1.4), p=2.6, cuts=2)
    gtk = pt.g(SC["trunk"], outline=0.2)
    for k, (x, y, r) in enumerate(((386, 520, 13), (404, 486, 9), (440, 540, 15), (470, 470, 8), (548, 520, 11), (566, 486, 14),
                                   (600, 540, 10), (512, 560, 7))):
        # (job 6, rule 4: round balls in the park) park trees of their own species and heights
        kit.tree(gtk, gt if k % 2 else gt2, gt2 if k % 2 else gt, x, y, 26, r * 2.6, preset=("plane", "linden", "broadleaf")[k % 3], seed=900 + k)
    kit.cypress(gt2, pt.g(SC["trunk"], outline=0.3), 494, 500, 46, 6, seed=917, z=26)
    # 3. the sky arch (off-centre, over the canal) without its glowing seam
    # (job 6, the review: a thin white parabola with window dashes read as St. Louis's arch, with no job) the sky-tram
    # arch: a broad, flattened arch of the city's ceramic, thick enough to carry, ringed by charcoal collars like the
    # towers', the tram's dark rail along its back, and a glazed station at its crown where the tram stops over the park
    # (the review's second look: an upside-down U on straight parallel legs, a croquet hoop at 1x) wider than tall (its
    # span 1.4 times its height), the legs splayed and planted in stepped footings on the park's podium; the tram's rail
    # a dark line along its outer edge
    ax0, ax1, ay, az0, aapex = SC_ARCH
    g = pt.g(SD["frame"], finish="gloss", outline=0.45)
    gcl = pt.g(SD["slate_dk"], outline=0.3)
    xm = (ax0 + ax1) / 2
    pts = [_sc_arch_at(-1.0 + 2.0 * k / 40)[:2] for k in range(41)]
    for k, ((xa, za), (xb, zb)) in enumerate(zip(pts, pts[1:])):
        w = _sc_arch_at(-1.0 + 2.0 * (k + 0.5) / 40)[2]
        g.capsule((xa, ay, za), (xb, ay, zb), w, w)
    for k in (4, 9, 14, 26, 31, 36):                     # the collars, as on the towers
        (xa, za), (xb, zb) = pts[k], pts[k + 1]
        ang = math.atan2(zb - za, xb - xa)
        w = _sc_arch_at(-1.0 + 2.0 * (k + 0.5) / 40)[2] * 1.12
        cyl(gcl, ((xa + xb) / 2 - math.cos(ang) * 1.4, ay, (za + zb) / 2 - math.sin(ang) * 1.4), ((xa + xb) / 2 + math.cos(ang) * 1.4, ay,
            (za + zb) / 2 + math.sin(ang) * 1.4), w, bevel=0.4, segs=16)
    grl_ = pt.g(SD["quay"], outline=0.0)                  # the tram's rail along its outer edge, in front of the tube
    rail = [_sc_arch_out(-0.97 + 1.94 * k / 40, 1.0) for k in range(41)]
    for (xa, za), (xb, zb) in zip(rail, rail[1:]):
        grl_.capsule((xa, ay - 4.0, za), (xb, ay - 4.0, zb), 2.0)
    # the footings: stepped pedestals from the park's floor to the springing, tall enough to show over the monorail
    gft, gft2 = pt.g(SD["frame2"], outline=0.4), pt.g(SD["slate_lt"], outline=0.4)
    for fx_ in (ax0, ax1):
        box(gft2, (fx_, ay, 24 + 10.0), (23, 18, 10.0), p=30, cuts=1)
        box(gft, (fx_, ay, 44 + 8.0), (17, 14, 8.0), p=30, cuts=1)
        box(gcl, (fx_, ay, 44.4), (17.6, 14.6, 0.8), p=30, cuts=1)
    gst_ = pt.g(SD["glass_dk"], finish="gloss", outline=0.45)
    box(gst_, (xm, ay, aapex + 10.0), (24, 9, 6.0), p=8, cuts=1)                         # the crown station
    box(pt.g(SD["frame"], outline=0.4), (xm, ay, aapex + 16.8), (26, 10, 1.2), p=10, cuts=1)
    for dx in (-16, -6, 4, 14):
        box(pt.g(SD["frame"], outline=0.0), (xm + dx, ay - 9.2, aapex + 10.0), (0.6, 0.4, 5.4), p=4, cuts=1)
    st.light((xm, ay - 10, aapex + 10), 4)
    st.amb("blink", "bd.light", (xm, ay, aapex + 20), "far", period=2200, tint=0xF6C6E4)
    st.mark("sky arch", "landmark", (ax0 - 12, ay - 12, az0), (ax1 + 12, ay + 12, aapex + 22))   # (job 6: the HUD fit guard)
    # 4. the three landmark spires (job 6: in the city's own build, the tallest of it): the crown spire downtown, the
    # decked spire in the lower mid district, the garden spire by the twisted tower; aviation beacons on their tips
    for k, (x, y, h, r, kind, cs, dk) in enumerate(((252, 470, 262, 22, "crown", (0.24, 0.46, 0.66, 0.8), ((1, -1, 14, True), (2, 1, 11, False))),
                                                   (800, 500, 132, 17, "needle", (0.3, 0.56, 0.74), ((0, 1, 12, True), (1, -1, 9, False))),
                                                   (1296, 480, 156, 19, "garden", (0.28, 0.5, 0.7), ((1, -1, 12, True),)))):
        _, tip = ceramic_spire(pt, x, y, 24, h, r, (SD["frame2"], 0xA8ADBC), SD["slate_dk"], SD["frame"], collars=cs, decks=dk, top=kind,
                               garden=SC["tree"], seed=10 + k, windows=SD["glass_dk"], deck_c=SD["frame"])
        st.amb("blink", "bd.light", (tip[0], tip[1], tip[2] + 3), "far", period=1000 + k * 260, tint=0xF6C6E4 if k % 2 else 0xD8FFF0)
        lights.append((x, y - r * 0.9, 24 + h * 0.3))
    # (job 6, owner item 56: a still disc hanging in the air made no sense; the two moving platforms are the traffic)
    # 5. the monorail along the city's foot (job 5: it ran on the plaza at one height across the whole strip; back here
    # the plaza's near tree and tower overlap it and its train), a long white span over the park gap
    rz, ry = SC_RAIL
    box(pt.g(SD["frame"], finish="gloss", outline=0.4), (600, ry, rz - 2.2), (1100, 3.0, 2.2), p=6, cuts=2)
    box(pt.g(SD["slate_dk"], outline=0.0), (600, ry - 3.1, rz - 3.8), (1100, 0.3, 0.6), p=4, cuts=1)
    gp, gpc = pt.g(SD["slate_dk"], outline=0.4), pt.g(SD["frame2"], outline=0.3)
    for x in (-224, -66, 96, 262, 356, 634, 812, 1040, 1236, 1424):
        gp.capsule((x, ry + 2, 24), (x, ry + 2, rz - 6), 2.6, 2.0)
        box(gpc, (x, ry + 1, rz - 5.2), (6.4, 2.4, 0.9), p=5, cuts=1)
    for p_ in lights[:9]:
        st.light(p_, 3)
    # 6. (item 15, the World's Fair city: the identity pass, skyline only) a saucer-topped tower standing over the low
    # mid district beside the arch's right leg, a step hazier than the district's back row and lower than the arch's
    # crown, so the arch keeps the frame (the in-game shots: placed behind the right district it stood past the edge of
    # every framing, and the rocket gantry beyond it never showed, so it went)
    hzw = 0.34
    wf = {k: hz(v, hzw) for k, v in kit.WF_CITY.items()}
    # (REVIEW, the identity set: three near-copies of one tower risk reading as a prop pasted round the age) a family,
    # not copies: this one wider in the deck, lower on its stalk, an open lift cage up its side
    kit.saucer_tower(pt, 716, 760, 24, 150, pal=wf, seed=31, st=st, deck=1.18, at=0.7, cage=1)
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
    # the railing (job 5: charcoal, and in segments: a pale rail ran the whole strip at the robots' head height)
    grl = pt.g(SD["quay"], finish="metal", outline=0.3)
    for xa, xb in ((-330, 76), (168, 452), (538, 626), (774, 902), (990, 1440)):
        grl.capsule((xa, 30, 51), (xb, 30, 51), 0.6)
        for xx in range(int(xa) + 10, int(xb), 36):
            grl.capsule((xx, 30, 44), (xx, 30, 51), 0.45)
    gc = pt.g(SD["frame2"], outline=0.4)
    # 1. the near trees (job 5: at the plaza's front, over the city's downtown) (job 6, the review's first round: a big
    # cloud of spheres in a round pot, the darkest shape in the frame) a group of street trees of their own sizes, two
    # lindens and a cypress column, each in a square bed built into the deck with a stone coping; their greens a mid
    # value, so the hero keeps the frame's strongest contrast
    gpl = pt.g(SD["slate_lt"], outline=0.4)
    gcp = pt.g(SD["frame"], outline=0.3)
    # (round 2: the fit guard found them over the arch's left leg at the phone's leftmost pan) the group 30 lu further left
    beds = ((78, 50, 15, 11), (136, 40, 12, 9), (34, 44, 9, 8), (1010, 64, 11, 9))
    for (bx, by, bw, bd) in beds:
        box(gpl, (bx, by, 45.5), (bw, bd, 2.5), p=30, cuts=1)
        box(gcp, (bx, by, 48.4), (bw + 0.8, bd + 0.8, 0.6), p=30, cuts=1)
    kit.Ground(g, gcp, gpl)                              # (job 6: the beds' and the plaza's tops, for the lint)
    gl_, gl2_ = pt.g(mixc(SC["tree"], 0xD4DACC, 0.26), outline=0.4), pt.g(mixc(SC["tree_dk"], 0xD4DACC, 0.2), outline=0.4)
    gtr = pt.g(SC["trunk"], outline=0.4)
    # (job 6, the review's second look: the preset crowns still clouds of spheres at this frame) a plane with its mottled
    # bark and a linden, each one crown mass with sunk lobes (kit.city_tree)
    gbk_ = pt.g(mixc(SC["trunk"], 0xCFC8B4, 0.5), outline=0.0, highlight=False)
    gdk_ = pt.g(mixc(SC["tree_dk"], SD["quay"], 0.4), outline=0.0, highlight=False)
    kit.city_tree(gtr, gbk_, gl_, gdk_, 78, 50, 48.6, 112, species="plane", seed=511)
    kit.city_tree(gtr, None, gl2_, gdk_, 136, 40, 48.6, 84, species="linden", seed=517, lean=0.05)
    kit.cypress(gl2_, gtr, 34, 44, 92, 9, seed=519, z=48.6)
    kit.cypress(gl2_, gtr, 1010, 64, 70, 9, seed=520, z=48.6)
    # 2. (job 5: the monorail moved back to the city's foot, the far strip, so this tree and the near tower overlap it)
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
    # 5. (job 6, the audit: the Future's own idea in the city) the near spire, the right side's near piece rising over
    # the skyline, in the city's own build: banded ceramic, dark collars at its storeys, two decks on arms (a garden on
    # one), a crown of fins and a mast with its beacon; a lit lobby at its foot; a lower drum beyond it
    # (job 6, the review's first round: the dark ringed tower with discs on arms beat the arch) taken down to a frame: mid
    # values, a lit side from the sun, no decks, a roof garden
    # (the review's second look: its four dark collars still striped it, a ringed lighthouse) two collars a step under the
    # panels' tone, the two panel tones close together
    # (round 2: at phone R its top came within a few pixels of the HUD's bar) a tenth lower
    # (round 3, the review's fold-in: at phone M and R its broad lower drum, half in shade, was still the frame's biggest
    # dark mass) the lower drum a step lighter, so the arch alone carries the frame
    zc_, top = ceramic_spire(pt, 944, 100, 44, 212, 42, (0xA4AABA, 0x9CA2B2), 0x848A9C, SD["frame2"], collars=(0.36, 0.7),
                             decks=(), top="garden", garden=mixc(SC["tree"], 0xD4DACC, 0.2), seed=944, windows=0x6E7686, deck_c=SD["frame"],
                             tone0=0xB6BCCA)
    pt.g(SD["quay"], outline=0.3).capsule((944, 100, top[2]), (944, 100, top[2] + 10), 1.0)
    st.amb("blink", "bd.light", (944, 98, top[2] + 12), "mid", period=1700, tint=0xF6C6E4)
    box(pt.g(SD["frame"], outline=0.4), (944, 57.0, 58), (24, 1.2, 1.6), p=4, cuts=1)
    box(pt.g(SD["glass_dk"], finish="gloss", outline=0.3), (944, 57.8, 51), (17, 0.6, 5.4), p=4, cuts=1)     # (no mint slot: dark glass)
    for dx in (-8.5, 0.0, 8.5):
        box(pt.g(SD["frame"], outline=0.0), (944 + dx, 57.2, 51), (0.6, 0.4, 5.4), p=4, cuts=1)
    st.light((944, 56, 52), 6)
    st.light((936, 64, 150), 3)
    st.light((952, 76, 184), 3)
    ceramic_spire(pt, 1170, 108, 40, 104, 30, (0x7A8094, 0x6E7486), SD["slate_dk"], SD["frame2"], collars=(0.4, 0.7), top="garden", garden=SC["tree"],
                  seed=1170, windows=SD["glass_dk"], taper=0.55)
    st.light((1170, 80, 96), 4)
    # (job 6: the HUD fit guard) the near pieces composed beside the far strip's arch
    st.mark("near spire", "near", (900, 58, 44), (988, 142, 44 + 236))
    st.mark("near tree", "near", (20, 20, 48), (160, 70, 48 + 118))
    # 6. two street lamps of different builds (small lamp heads: the fiction's light)
    gl = pt.g(SD["quay"], outline=0.4)
    gl.capsule((196, 40, 50), (196, 40, 96), 1.1)
    gl.capsule((196, 40, 96), (206, 40, 99), 0.8)
    pt.g(SD["lamp"], glow=True).blob((207, 39, 97.6), (2.6, 1.6, 0.8), p=2.2, cuts=2)
    gl.capsule((1092, 40, 50), (1092, 40, 88), 1.4, 0.9)
    pt.g(SD["frame"], outline=0.3).lathe([(0.01, 0), (4.4, 0), (3.4, 3.2), (0.01, 3.6)], (1092, 40, 88), (1092, 40, 91.6), segs=12)
    pt.g(SD["lamp"], glow=True).sphere((1092, 39, 87.4), 1.6, cuts=2)
    st.light((202, 38, 97), 4)
    st.light((1092, 38, 87), 4)
    pt.flush(st)


def _sc_arch_track(n=13):
    """(job 6, the review: give the arch a job) the sky tram's track over the arch's back, as far-strip screen points:
    on the rail along its outer edge, from near the left foot to near the right one, denser at the feet."""
    ax0, ax1, ay, az0, aapex = SC_ARCH
    out = []
    for k in range(n):
        u = -0.97 * math.cos(math.pi * k / (n - 1))
        x, z = _sc_arch_out(u, 2.4)
        sx, sy = _scr((x, ay - 4, z), SC_FAR_E)
        out.append((round(sx), round(sy)))
    return out


def sc_props():
    rz, ry = SC_RAIL
    rail = _scr((0, ry - 2, rz + 0.5), SC_FAR_E)[1]

    # (job 6, the AI-tells pass: the mint light line under the cars is the stock sci-fi glow) a slate skirt instead
    plist = [
        Prop("mono", "far", fauna.monorail_car(size=1.0, length=34, glow="#6A7082"), [{}], (40, 16, 3), rail),
        Prop("monoc", "far", fauna.monorail_car(size=1.0, length=30, nose=False, glow="#6A7082"), [{}], (36, 16, 3), rail),
    ]
    # (job 6, the review: hover discs read as saucers) the city's traffic is the monorail, and (the review: give the arch a
    # job) the sky tram: a small self-levelling cabin that climbs the arch's back from the park to the station at its
    # crown, waits there, runs down the far side and comes back
    track = _sc_arch_track()
    plist.append(Prop("tram", "far", fauna.monorail_car(size=0.8, length=18, nose=False, glow="#6A7082"), [{}], (16, 11, 2), track[len(track) // 2][1]))
    seg = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(track, track[1:])]
    v = sum(seg) / 9.0                                   # nine seconds a run at a steady speed
    keys, t = [[0.0, track[0][0], track[0][1], 0]], 0.6
    keys.append([t, track[0][0], track[0][1], 1])
    mid = len(track) // 2
    for k in range(1, mid + 1):
        t += seg[k - 1] / v
        keys.append([round(t, 1), track[k][0], track[k][1], 1])
    t += 5.0                                             # the stop at the crown station
    keys.append([round(t, 1), track[mid][0], track[mid][1], 1])
    for k in range(mid + 1, len(track)):
        t += seg[k - 1] / v
        keys.append([round(t, 1), track[k][0], track[k][1], 1])
    t += 0.6
    keys.append([round(t, 1), track[-1][0], track[-1][1], 0])
    t_end = keys[-1][0]                                  # the run back, after a wait in the right foot
    keys += [[round(t_end + 6.0 + (t_end - kk[0]), 1), kk[1], kk[2], kk[3]] for kk in reversed(keys)]
    sprites = [
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 40,
         "keys": [[0, -380, rail, 1], [22, 1600, rail, 1], [40, 1600, rail, 1]],
         "group": [{"frames": ["mono_0"]}, {"frames": ["monoc_0"], "dx": -34}, {"frames": ["monoc_0"], "dx": -66}]},
        {"kind": "path", "layer": "far", "fps": 1, "periodS": round(keys[-1][0] + 6.0, 1), "keys": keys, "group": [{"frames": ["tram_0"]}]},
    ]
    return plist, sprites


# -- Skyway Metropolis (round 2) -----------------------------------------------------------------------
SM_PAL = dict(skyTop=0x7EA4C9, skyBottom=0xE4ECF2, light=0xFAFBFC, far=0x9AA6B4, mid=0x8A94A2, near=0x6E7684)
SM = dict(
    white=0xE8EAF0, white2=0xD8DBE4, white3=0xC6CAD4, char=0x23262E, char2=0x3A3E48, glass=0xA8C0C0, glass_dk=0x7E9696, mint=0x3AF0B4,
    mint_lt=0x9CF0D4, mint_dk=0x5E9A8C, dark=0x464C58, magenta=0xD866B0, leaf=0x6E9A6A, leaf_dk=0x5A8458, soil=0x7A6E62, plaza=0xC8CCD4, plaza_dk=0xAEB2BC, metal=0x9A9EA8,
    arco=0xC4C8D0, arco_g=0x9EB4A0,
    # world wave D (T-R3: not white on white behind the white robots): the towers a step under white and the plaza and
    # podiums a mid grey; white is the frames', the parapet's and the skyways'
    tower=0xBEC4CE, tower2=0xAAB1BD, paving=0x7C808C, paving_dk=0x666A76,
    # job 5 (T-R3, the white-on-white fix): the towers' bodies blue-grey and slate glass (hue 210-215, saturation under the
    # colour rule's 40%) and a warm sandstone, all a value step under the robots' white; white stays in the floor bands,
    # frames, skyways and the parapet's coping; the arcology's tiers sandstone with slate glass bands
    glass_bg=0x6A7C90, glass_sl=0x56667A, sand=0xB4A48C, sand_dk=0x9A8B76, band=0xD8DBE4, parapet=0x5E6674,
)
SM_SKY = {"top": "#7EA4C9", "bottom": "#E4ECF2", "horizon": "#EEF2F4", "cloudTint": "#FAFBFC", "celestial": "none",
          "sunAt": [340, -560, 34], "clouds": 0.0}           # (job 6, the review: a band of identical puffs; skies.skyway)
SM_FAR_E = math.radians(8.0)
SM_MID_E = math.radians(12.0)
SM_LANES = (-150.0, -196.0)           # the two flying lanes (far, screen lu); lane 0 rides the skyway deck (round 3)
SM_SKY_Y = 420.0                      # the skyway deck's depth (far)
SM_SKY_X0 = 520.0                     # where the skyway deck leaves the arcology's right flank (far)
SM_SAUCERS = {3: (250.0, dict(deck=1.15, at=0.7, ring2=0.4)), 6: (236.0, {}), 8: (204.0, dict(deck=0.85, at=0.86, cage=-1))}
SM_MONO = (744.0, 1500.0, 388.0, 146.0)  # (art-6) the monorail through the cluster (far): x0, x1, depth, track z
SM_LAMP = 0xFFEED6                    # (job 6, the review: teal glow) the lamps' light warm white
SM_RAIL = (128.0, 70.0)               # the maglev guideway: top z, depth (mid)
SM_STATION = (1180.0, 72.0)           # the guideway's station (mid): x, y (job 5; round 3: clear of the arcology, right)
SM_ARCO = (400.0, 470.0, 392.0, 340.0, 8)   # the great arcology (far): x, y, base width, height, tiers (job 5; round 3:
                                            # right of the player's base at the opening view)


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def arcology(pt, st, x, y, z, w, h, steps, seed=0):
    """The great terraced arcology (job 5: Skyway Metropolis' one landmark in place of four alike in the haze). (job 6,
    the audit and REVIEW's rounds: a symmetric pyramid of bevelled trays) an asymmetric mass: its left flank rises almost
    sheer with two cantilevered tiers jutting out over the plaza on white columns, its right flank steps back hard, tier
    by tier, into terraces; square-ended slabs of deep sandstone with a glazed storey band and mullions, a rail on each
    terrace's edge, planting hanging over the slab edges in long ragged curtains; the atrium a tall dark cut through the
    middle tiers with white bridges across it at every floor; the lifts' massive core rising behind; trees in the crown
    garden."""
    rnd = random.Random(seed)
    gs, gs2 = pt.g(mixc(SM["sand"], 0x6E6252, 0.32), outline=0.5), pt.g(mixc(SM["sand_dk"], 0x5E5446, 0.32), outline=0.4)
    gg, gp = pt.g(SM["glass_sl"], finish="gloss", outline=0.3), pt.g(SM["white"], outline=0.3)
    gl, gl2 = pt.g(mixc(SM["leaf"], SM["leaf_dk"], 0.3), outline=0.35), pt.g(mixc(SM["leaf_dk"], 0x3E5A44, 0.35), outline=0.35)
    gfoot = pt.g(mixc(SM["leaf_dk"], SM["char2"], 0.35), outline=0.0, highlight=False)
    shs = [rnd.uniform(0.75, 1.3) for _ in range(steps)]
    shs = [v * h / sum(shs) for v in shs]
    z0 = z
    tiers = []
    left0, right0 = x - w / 2, x + w / 2
    for k in range(steps):
        sh = shs[k]
        # the left flank nearly sheer (a few lu in per tier), the right flank stepping back hard
        left = left0 + k * w * 0.018 + rnd.uniform(-2, 2)
        right = right0 - k * w * 0.105 - rnd.uniform(0, 4)
        cant = k in (2, 4)                                # cantilevered out over the plaza on the left only
        if cant:
            left -= 22.0
        if right - left < 60:
            right = left + 60
        ww, cx = right - left, (left + right) / 2
        dd = 70.0 - k * 4.0 + rnd.uniform(-5, 5)
        yb = y + rnd.uniform(0, 5) * (k > 0)
        kit._prism(gs if k % 2 == 0 else gs2, cx, yb, z0, [(-ww / 2, -dd / 2), (ww / 2, -dd / 2), (ww / 2, dd / 2), (-ww / 2, dd / 2)],
                   [(z0, 1.0), (z0 + sh, 1.0)])
        gz_ = rnd.uniform(0.4, 0.56)
        gh_ = sh * rnd.uniform(0.2, 0.28)
        # (round 3, REVIEW's nit: rounded glazing bands read as rows of cruise-ship windows) a flat, square-ended glazed band
        gg.slab([(cx - ww / 2 + 4, z0 + sh * gz_ - gh_), (cx + ww / 2 - 4, z0 + sh * gz_ - gh_), (cx + ww / 2 - 4, z0 + sh * gz_ + gh_),
                 (cx - ww / 2 + 4, z0 + sh * gz_ + gh_)], yb - dd / 2 - 0.3, 1.0)
        xm_ = left + 10
        while xm_ < right - 6:
            box(gp, (xm_, yb - dd / 2 - 0.7, z0 + sh * gz_), (0.45, 0.4, gh_), p=8, cuts=1)
            xm_ += rnd.uniform(22, 30)
        box(gp, (cx, yb - dd / 2 + 1.0, z0 + sh + 0.9), (ww / 2 + 0.4, 1.2, 0.9), p=40, cuts=1)
        gp.capsule((left + 2, yb - dd / 2 + 0.6, z0 + sh + 4.2), (right - 2, yb - dd / 2 + 0.6, z0 + sh + 4.2), 0.35)
        if cant:                                          # white columns under the overhang, down to the plaza
            for j in range(3):
                xs_ = left + 5 + j * 7
                gp.capsule((xs_, yb - dd / 2 + 5, z), (xs_, yb - dd / 2 + 5, z0 - 0.5), 1.3, 1.3)
        tiers.append((cx, yb, ww, dd, z0, sh, left, right))
        if k % 2 == 0:
            st.light((cx + rnd.uniform(-ww * 0.3, ww * 0.3), yb - dd / 2 - 1, z0 + sh * gz_), 4)
        z0 += sh
    # the atrium: a tall dark cut through the middle tiers, white bridges across it at every floor
    k1 = min(len(tiers) - 2, 5)
    xa_ = x - w * 0.06
    gat = pt.g(0x262A34, finish="gloss", outline=0.45)
    for (cx, yb, ww, dd, zb, sh, left, right) in tiers[1:k1 + 1]:
        if not (left + 16 < xa_ < right - 16):
            continue
        box(gat, (xa_, yb - dd / 2 - 0.6, zb + sh / 2), (10, 0.9, sh / 2 + 0.2), p=30, cuts=1)
        for fz_ in (0.35, 0.7):                           # the bridges across it, floor by floor
            box(gp, (xa_, yb - dd / 2 - 1.6, zb + sh * fz_), (10.4, 0.6, 0.8), p=8, cuts=1)
    for k, (cx, yb, ww, dd, zb, sh, left, right) in enumerate(tiers):  # the plantings over each terrace's edge
        if k == len(tiers) - 1:
            break
        zt = zb + sh
        runs = [(left + 3, right - 3)]
        if 1 <= k < k1 and left + 16 < xa_ < right - 16:  # broken where the atrium rises
            runs = [(left + 3, xa_ - 13), (xa_ + 13, right - 3)]
        for ri, (ra, rb) in enumerate(runs):
            if rb - ra < 8:
                continue
            # (round 2: hairlines at 1x) taller beds, long ragged curtains down the slab face
            kit.hedge(gl if k % 2 else gl2, gfoot, ra, rb, yb - dd / 2 + 4.5, lambda x_, y_, zt=zt: zt, h=rnd.uniform(6.5, 8.5),
                      seed=seed * 70 + k * 3 + ri, depth=5.5, spill=sh * rnd.uniform(0.4, 0.62), g_spill=gl2 if k % 2 else gl, tall=k % 3 == ri)
    top = z + h
    # the core: the lifts' and stairs' massive shaft rising behind the terraces and above the crown garden
    kit._prism(pt.g(mixc(SM["sand_dk"], SM["char2"], 0.45), outline=0.5), x - w * 0.12, y + 24, z, [(-20, -16), (20, -16), (20, 16), (-20, 16)],
               [(z, 1.0), (top + 26, 1.0)])
    box(gp, (x - w * 0.12, y + 7.6, top + 24.4), (21, 1.0, 1.0), p=30, cuts=1)
    gt = pt.g(SM["char2"], outline=0.3)
    cxt = tiers[-1][0]
    kit.tree(gt, gl2, gl, cxt - 10, y, top + 1, 40, preset="plane", seed=seed + 3)
    kit.tree(gt, gl, gl2, cxt + 11, y + 4, top + 1, 30, preset="linden", seed=seed + 4)
    return top


def sm_back(st, P):
    """A pale distant city in the haze (job 6, the audit: translucent grey capsules read as placeholders, and two small
    arcologies echoed the landmark): the age's spires as clear silhouettes in one hazed value, crowns and needles
    readable, of their own heights, low where the sky opens in the middle."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    rnd = random.Random(23)
    # (round 3, REVIEW: pale tower tops hung in the haze with nothing under them: their dark crowns and collars showed
    # while their pale shafts sank into the sky's value, and the short ones only poked their tops over the strip's fade)
    # each spire one hazed value, crown, collars and shaft, so it reads whole down into the haze; only towers tall enough
    # to stand clear of the fade
    v = hz(SM["tower2"], 0.46)
    tn, col = (v, v), v
    x = -270.0
    while x < 1490:
        r_ = rnd.uniform(9, 18)
        h = rnd.uniform(70, 170) * (0.4 if 380 < x < 760 else 1.0)
        cs = tuple(sorted(rnd.uniform(0.3, 0.75) for _ in range(rnd.choice((1, 2)))))
        top_, tp_ = rnd.choice(("needle", "crown", "garden", "garden")), rnd.uniform(0.7, 1.0)
        if h >= 140:                                      # (x27, x31: towers just over the fade still showed as specks)
            ceramic_spire(pt, x + r_, 1460, -40, h, r_, tn, col, col, collars=cs, top=top_, garden=v, seed=300 + int(x), taper=tp_)
        x += 2 * r_ + rnd.uniform(10, 34)
    pt.flush(st)


def sm_far(st, P):
    pt = Parts()
    rnd = random.Random(71)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. (job 6, the audit: ghost capsules in the haze) a row of the age's spires a value step nearer than the back's,
    # crowns, collars and a skybridge or two readable, low where the sky opens over the park
    tn = (hz(SM["glass_bg"], 0.36), hz(SM["tower2"], 0.34))
    col, bev = hz(SM["char2"], 0.36), hz(SM["white2"], 0.36)
    # (job 6: the far strip over its byte budget at q60) fewer of them, wider apart, one or two storeys of collars
    x, prev = -276.0, None
    rr_ = random.Random(717)
    while x < 1490:
        r_ = rr_.uniform(14, 24)
        cx = x + r_
        low = 180 <= cx <= 760                           # (round 3: low behind the arcology, which moved right, and over the park)
        h = rr_.uniform(46, 72) if low else rr_.uniform(130, 236)
        cs = tuple(sorted(rr_.uniform(0.26, 0.78) for _ in range(1 if h < 120 else 2)))
        # (round 3, REVIEW: left of the arcology three pale needles of one build hovered over their own round pads, rockets
        # on launch pads) none of this row left of the arcology: the left district below stands there on its own podium
        # (the row's draws kept, so the rest of it stays where it was); (x29: a low one poked its top over the podium
        # as a speck) none left of the arcology's middle either, where the arcology hides them anyway
        zc, _ = ceramic_spire(pt if cx >= 400 else Parts(), cx, 700, -10, h, r_, tn, col, bev, collars=cs,
                              top=rr_.choice(("needle", "garden", "garden", "needle")), garden=hz(SM["leaf_dk"], 0.36), seed=500 + int(cx),
                              taper=rr_.uniform(0.75, 1.0))
        if prev is not None and zc and prev[1] and cx - prev[0] < 120 and not low and rr_.random() < 0.5 and prev[0] >= 400:
            zb = min(zc[0], prev[1][0])
            pt.g(bev, finish="gloss", outline=0.3).capsule((prev[0] + prev[2] * 0.6, 700, zb + 1.0), (cx - r_ * 0.6, 700, zb + 1.0), 1.8)
        prev = (cx, zc, r_)
        x += 2 * r_ + rr_.uniform(64, 120)              # (round 3: the far strip over its budget again; fewer still)
    # 1b. (round 3, REVIEW) the left district in Spire City's vocabulary, on one podium with square corners and a white
    # coping: a fat drum under a roof terrace, the district's one needle, a stepped ceramic cap; their own girths, heights
    # and gaps, a skybridge from the drum to the needle; a planted bed along the podium's edge
    tl = (hz(SM["glass_bg"], 0.2), hz(SM["tower2"], 0.18))
    tl2 = (hz(SM["sand"], 0.2), hz(SM["sand_dk"], 0.2))
    coll, bevl = hz(SM["char2"], 0.22), hz(SM["white2"], 0.2)
    pz_ = 18.0
    box(pt.g(hz(SM["paving_dk"], 0.2), outline=0.35), (-58, 520, pz_ / 2), (238, 42, pz_ / 2), p=40, cuts=1)
    box(pt.g(hz(SM["white2"], 0.18), outline=0.3), (-58, 477.4, pz_ + 0.6), (239, 1.4, 0.8), p=40, cuts=1)
    kit.hedge(pt.g(hz(SM["leaf_dk"], 0.2), outline=0.3), None, -286, -150, 484, lambda x_, y_: pz_, h=5.0, seed=471, depth=5.0, tall=False)
    kit.hedge(pt.g(hz(SM["leaf"], 0.2), outline=0.3), None, 4, 150, 486, lambda x_, y_: pz_, h=4.4, seed=473, depth=5.0, tall=False)
    zd, _ = ceramic_spire(pt, -232, 526, pz_, 116, 31, tl, coll, bevl, collars=(0.44,), top="terrace", garden=hz(SM["leaf_dk"], 0.2), seed=481,
                          windows=hz(SM["glass_sl"], 0.2), taper=0.32)
    zn, tipn = ceramic_spire(pt, -118, 540, pz_, 224, 16, tl, coll, bevl, collars=(0.32, 0.6), top="needle", seed=483, taper=1.0)
    ceramic_spire(pt, 58, 520, pz_, 168, 22, tl2, coll, bevl, collars=(0.38, 0.7), top="stepped", garden=hz(SM["leaf_dk"], 0.2), seed=485,
                  windows=hz(SM["glass_sl"], 0.2), taper=0.62)
    zsb = zd[0] - 2.0
    pt.g(bevl, finish="gloss", outline=0.35).capsule((-232 + 26, 532, zsb), (-118 - 12, 538, zsb), 3.4)
    pt.g(hz(SM["glass"], 0.2), finish="gloss", outline=0.25).capsule((-232 + 26, 530.4, zsb + 1.2), (-118 - 12, 536.4, zsb + 1.2), 2.2)
    st.amb("blink", "bd.light", (tipn[0], tipn[1], tipn[2] + 3), period=1500, tint=0xF6D8EC)
    # 2. the great arcology (job 5: the left half's one landmark)
    ax, ay, aw, ah, an = SM_ARCO
    arcology(pt, st, ax, ay, 0.0, aw, ah, an, seed=5)
    st.mark("arcology", "landmark", (ax - aw / 2, ay - 40, 0.0), (ax + aw / 2, ay + 40, ah + 40))
    # 3. the right half's cluster in the age's build (job 6, the audit: grey capsule towers with window bands, the median
    # sci-fi city): ceramic spires of their own girths in slate glass, blue-grey and sandstone, joined by skyways at
    # three heights; the needle tower the tallest, a white halo deck under its needle (job 5: open sky between the
    # arcology and the cluster)
    specs = [(-236, 26, 210, "needle", SM["glass_sl"], SM["tower2"]),
             (762, 28, 236, "garden", SM["glass_bg"], SM["tower"]), (850, 22, 176, "garden", SM["sand"], SM["sand_dk"]),
             (968, 30, 268, "garden", SM["glass_sl"], SM["glass_bg"]), (1052, 34, 296, "crown", SM["tower2"], SM["glass_bg"]),
             (1134, 24, 352, "needle", SM["tower"], SM["tower2"]), (1222, 26, 214, "garden", SM["sand"], SM["sand_dk"]),
             (1318, 30, 256, "needle", SM["glass_sl"], SM["tower2"]), (1418, 26, 196, "garden", SM["glass_bg"], SM["tower"])]
    depth = (6, 0, 30, 12, 22, 4, 34, 10, 26)
    tops = {}
    lights = []
    for k, (x, r_, h, top, c1, c2) in enumerate(specs):
        y = 400 + depth[k]
        n = 2 if h < 240 else 3
        cs = tuple(sorted(rnd.uniform(0.2, 0.82) for _ in range(n)))
        dk = tuple((j, rnd.choice((-1, 1)), rnd.uniform(9, 14), rnd.random() < 0.6) for j in range(n) if rnd.random() < 0.3)
        tp_ = rnd.uniform(0.7, 0.95)
        # (job 6: the far strip over its byte budget) no window slits on the cluster: at 0.9 px a lu they were noise
        # (round 3, REVIEW: the first of the three needles left of the arcology) the left district takes its place (its
        # draws kept, so the cluster's towers keep their collars)
        # (item 15, the identity pass: the World's Fair city) the cluster's seventh tower a saucer-topped tower on its stalk
        # (item 55 audit 2, art-6: the cluster still read as grey cones) two more of its towers saucer towers of the same
        # family, not copies: the third broader and lower with a restaurant ring on its stalk, the ninth slimmer and
        # higher with an open lift cage up its side
        zc, tip = ceramic_spire(pt if k not in SM_SAUCERS else Parts(), x, y, 0.0, h, r_, (c1, c2), SM["char2"], SM["white2"], collars=cs, decks=dk,
                                top=top, garden=SM["leaf"], seed=40 + k, windows=None, deck_c=SM["white"], taper=tp_)
        if k in SM_SAUCERS:
            sh_, kw_ = SM_SAUCERS[k]
            kit.saucer_tower(pt, x, y, 0.0, sh_, pal=dict(white=SM["white"], white_dk=SM["white2"], glass=SM["glass_sl"]), seed=40 + k, st=st, **kw_)
        tops[k] = (x, y, r_, h, zc)
        if top == "needle" and k:
            st.amb("blink", "bd.light", (tip[0], tip[1], tip[2] + 3), period=1200 + k * 90, tint=0xF6D8EC)
        lp_ = (x, y - r_ * 0.8, h * rnd.uniform(0.3, 0.6))
        if k:
            lights.append(lp_)
        if k == 5:                                        # (the review: a halo ring read as the Space Needle) a sky lobby:
            # (the review's second look: a lobby twice the shaft's girth still read as the needle's saucer) a glazed
            # lantern only a little wider than the shaft at that height and taller than it is wide, its mullions white,
            # a thin coping; no terrace, no ring
            zh = h * 0.78
            rl = r_ * (1.0 - 0.58 * tp_) * 1.22
            cyl(pt.g(SM["glass_sl"], finish="gloss", outline=0.4), (x, y, zh), (x, y, zh + 22), rl, rl * 0.94, bevel=0.5, segs=20)
            for j in range(4):
                a = math.radians(-90 + (j - 1.5) * 34)
                box(pt.g(SM["white"], outline=0.0), (x + math.cos(a) * rl * 0.98, y + math.sin(a) * rl * 0.98 - 0.4, zh + 11), (0.5, 0.4, 11), p=6,
                    cuts=1)
            cyl(pt.g(SM["white"], outline=0.4), (x, y, zh + 22), (x, y, zh + 23.4), rl * 1.04, bevel=0.3, segs=20)
            cyl(pt.g(SM["white"], outline=0.4), (x, y, zh - 1.4), (x, y, zh), rl * 1.04, bevel=0.3, segs=20)
    gsk, gskg = pt.g(SM["white2"], outline=0.4), pt.g(SM["glass"], finish="gloss", outline=0.3)
    for (k0, k1, f) in ((1, 2, 0.62), (4, 5, 0.4)):                       # skyways at two heights (the saucer towers stand free)
        x0, y0, r0, h0, _ = tops[k0]
        x1, y1, r1, h1, _ = tops[k1]
        zz = min(h0, h1) * f
        ya = (y0 + y1) / 2
        gsk.capsule((x0 + r0 * 0.7, ya, zz), (x1 - r1 * 0.7, ya, zz), 6.0)
        gskg.capsule((x0 + r0 * 0.7, ya - 1.6, zz + 1.6), (x1 - r1 * 0.7, ya - 1.6, zz + 1.6), 4.0)
    for p_ in lights[:6]:
        st.light(p_, 4)
    # 4. low podiums and planted terraces at the foot; a park in the open middle (low trees, no podiums)
    gp, gl, gl2 = pt.g(SM["paving_dk"], outline=0.3), pt.g(SM["leaf"], outline=0.3), pt.g(SM["leaf_dk"], outline=0.3)
    gfoot = pt.g(mixc(SM["leaf_dk"], SM["char2"], 0.35), outline=0.0, highlight=False)
    for i in range(14):
        x = -280 + i * 128 + rnd.uniform(-20, 20)
        if 170 < x < 770:
            continue
        hw, hh = rnd.uniform(36, 60), rnd.uniform(10, 20)
        for k in range(rnd.choice((1, 2, 3))):            # (job 6, rule 4: round bushes on the podiums) a planted bed
            rnd.uniform(5.5, 8.5)
        xr_, hb_ = x + hw * rnd.uniform(0.2, 0.8), rnd.uniform(4, 7)
        if x < 170:                                       # (round 3, REVIEW: the round pads) the left district's podium instead
            continue
        box(gp, (x, 330, hh - 2), (hw, 26, hh), p=5, cuts=2)
        kit.hedge(gl if i % 2 else gl2, gfoot, x - hw * 0.8, xr_, 308, lambda x_, y_, z_=hh * 2 - 2: z_, h=hb_,
                  seed=400 + i, depth=6.0, spill=hh * 0.5, g_spill=gl2 if i % 2 else gl)
    # (round 3, REVIEW: cars on a visible skyway lane) the skyway: an elevated deck threading the cluster at one height, a
    # rail on its edge, on a pier where it leaves the park; the cars run along it (sm_props: lane 0 rides its deck)
    lz_ = (-SM_LANES[0] - SM_SKY_Y * math.sin(SM_FAR_E)) / math.cos(SM_FAR_E) - 3.4
    gsk_, gskd = pt.g(SM["white2"], outline=0.4), pt.g(mixc(SM["char2"], SM["white2"], 0.35), outline=0.3)
    # (it leaves the arcology's stepped right flank, its skyport, and runs into the city)
    box(gsk_, ((SM_SKY_X0 + 1490) / 2, SM_SKY_Y, lz_ - 1.6), ((1490 - SM_SKY_X0) / 2, 7.0, 1.6), p=30, cuts=1)
    box(gskd, ((SM_SKY_X0 + 1490) / 2, SM_SKY_Y - 7.2, lz_ - 2.4), ((1490 - SM_SKY_X0) / 2, 0.4, 0.8), p=30, cuts=1)
    pt.g(SM["char2"], outline=0.2).capsule((SM_SKY_X0, SM_SKY_Y - 6.4, lz_ + 1.6), (1490, SM_SKY_Y - 6.4, lz_ + 1.6), 0.4)
    for xp_ in (612, 690):
        cyl(gsk_, (xp_, SM_SKY_Y, 0), (xp_, SM_SKY_Y, lz_ - 3.0), 4.2, 3.2, bevel=0.5, segs=14)
    # (item 55 audit 2, art-6) the World's Fair city's monorail at mid height through the cluster, in front of the towers,
    # on Y pylons at their own spacing, a two-car train standing at the cluster's middle
    kit.monorail(pt, SM_MONO[0], SM_MONO[1], SM_MONO[2], lambda x_: 0.0, SM_MONO[3],
                 pal=dict(white=SM["white"], white_dk=SM["white2"], glass=SM["glass_sl"], char2=SM["char2"]), seed=74, spacing=(96, 140),
                 train=(1190, 2), st=st)
    gt = pt.g(SM["char2"], outline=0.3)
    # (job 6, rule 4: six trees of one size at even steps read as a row) two clumps of their own sizes with a lawn between
    for k, (x, y, h, r, pr_) in enumerate(((626, 372, 44, 13, "plane"), (652, 398, 30, 10, "linden"), (668, 352, 56, 15, "plane"),
                                           (728, 384, 36, 11, "linden"), (748, 364, 24, 9, "broadleaf"))):
        kit.tree(gt, gl if k % 2 else gl2, gl2 if k % 2 else gl, x, y, 0, h * 1.25, preset=pr_, seed=430 + k)
        del r
    pt.flush(st)


def sm_mid(st, P):
    pt = Parts()
    rnd = random.Random(73)
    # the plaza terrace with a parapet (job 5: the parapet slate under a thin white coping, the paving a value darker:
    # a pale band ran right behind the robots' heads)
    box(pt.g(SM["paving"], outline=0.0), (600, 80, 22), (930, 46, 22), p=6, cuts=2)
    box(pt.g(SM["parapet"], outline=0.4), (600, 36, 45.6), (930, 1.6, 2.4), p=4, cuts=1)
    box(pt.g(SM["white2"], outline=0.0), (600, 36, 48.4), (930, 1.9, 0.5), p=4, cuts=1)
    gl = pt.g(SM["paving_dk"], outline=0.0)
    for x in range(-280, 1480, 40):
        box(gl, (x, 80, 44.2), (0.6, 40, 0.3), p=4, cuts=1)
    gpl, gs = pt.g(SM["white2"], outline=0.5), pt.g(SM["soil"], outline=0.0)
    gtr, gtr2, gtk = pt.g(SM["leaf"], outline=0.5), pt.g(SM["leaf_dk"], outline=0.5), pt.g(SM["char2"], outline=0.4)
    # (round 3, REVIEW: the station's pod hid the arcology at phone M and was the frame's strongest contrast) the terrace
    # re-laid round the arcology, which moved right of the player's base: in front of it only the low parapet; the near
    # trees and the station stand to its right, the guideway running away from it to the right edge
    # planters of two builds: a long box with a hedge and a linden at one end (left, behind the base; right edge), and
    # square beds built into the terrace for the cypresses
    for (x, w) in ((-150, 70), (1424, 52)):
        box(gpl, (x, 84, 50), (w, 11, 6), p=5, cuts=2)
        box(gs, (x, 84, 56.2), (w - 2.6, 9, 0.8), p=4, cuts=1)
        kit.hedge(gtr if x > 0 else gtr2, None, x - w + 4, x + w * 0.2, 80, lambda x_, y_: 56.0, h=9.0, seed=520 + int(x) % 97, depth=12.0, tall=False)
        kit.city_tree(gtk, None, gtr2 if x > 0 else gtr, pt.g(mixc(SM["leaf_dk"], SM["char2"], 0.45), outline=0.0, highlight=False), x + w * 0.55, 84,
                      56, 66, species="linden", seed=530 + int(x) % 97)
    # (round 3: the mid strip from x 200 to 980 slides over the arcology somewhere in the camera's pan; nothing tall there)
    # the near trees: a plane and two cypress columns in a long bed built into the terrace with a coping
    nt_ = 1050
    box(gpl, (nt_ + 8, 52, 46.5), (40, 12, 3.0), p=30, cuts=1)
    box(gs, (nt_ + 8, 52, 49.8), (38, 10.4, 0.6), p=30, cuts=1)
    gm1, gm2 = pt.g(mixc(SM["leaf"], 0xDCE4D8, 0.24), outline=0.4), pt.g(mixc(SM["leaf_dk"], 0xDCE4D8, 0.2), outline=0.4)
    kit.city_tree(gtk, pt.g(mixc(SM["char2"], 0xD2CCB8, 0.5), outline=0.0, highlight=False), gm1,
                  pt.g(mixc(SM["leaf_dk"], SM["char2"], 0.45), outline=0.0, highlight=False), nt_, 52, 50.2, 118, species="plane", seed=505)
    kit.cypress(gm2, gtk, nt_ - 22, 50, 86, 8.5, seed=507, z=50.2)
    kit.cypress(gm2, gtk, nt_ + 36, 54, 70, 7.5, seed=508, z=50.2)
    st.mark("near tree", "near", (nt_ - 50, 30, 50), (nt_ + 50, 70, 50 + 124))
    # the station (job 5; round 3): a hall in mid grey with a glazed front between white mullions, under the track; over the
    # track's end a flat canopy roof on slender columns, its open end facing the city; no pod, no dark visor
    sx, sy = SM_STATION
    rz, ry = SM_RAIL
    ghl, ggl_ = pt.g(0x9AA0AC, outline=0.5), pt.g(0x7E8A9A, finish="gloss", outline=0.3)
    box(ghl, (sx, sy, 72), (50, 16, 28), p=30, cuts=1)
    box(ggl_, (sx, sy - 16.3, 74), (44, 0.5, 13), p=30, cuts=1)
    for xx in range(int(sx - 40), int(sx + 44), 10):
        box(pt.g(SM["white"], outline=0.0), (xx, sy - 16.8, 74), (0.7, 0.4, 13.2), p=6, cuts=1)
    box(pt.g(SM["white2"], outline=0.4), (sx, sy, 100.6), (52, 17.5, 1.2), p=30, cuts=1)
    box(pt.g(SM["white"], outline=0.5), (sx + 4, ry, rz - 6), (44, 7, 6), p=30, cuts=1)
    gcn = pt.g(0xB8BEC8, outline=0.45)
    box(gcn, (sx + 2, ry, rz + 20), (48, 13, 1.4), p=30, cuts=1)                     # the canopy roof
    for (cx_, cy_) in ((sx - 40, ry - 10), (sx - 8, ry - 10), (sx + 24, ry - 10), (sx - 40, ry + 10), (sx + 24, ry + 10)):
        pt.g(SM["char2"], outline=0.3).capsule((cx_, cy_, rz), (cx_, cy_, rz + 19), 0.9)
    st.light((sx, sy - 18, 74), 6)
    st.mark("station", "near", (sx - 52, sy - 20, 44), (sx + 52, sy + 20, rz + 22))
    # the maglev guideway from the station to the right edge on T-pylons at uneven spacing
    gw, gc = pt.g(SM["white"], outline=0.5), pt.g(SM["char2"], outline=0.4)
    x0g = sx + 48
    box(gw, ((x0g + 1480) / 2, ry, rz - 6), ((1480 - x0g) / 2, 7, 6), p=5, cuts=2)
    box(pt.g(SM["dark"], outline=0.0), ((x0g + 1480) / 2, ry - 7.4, rz - 7), ((1480 - x0g) / 2, 0.4, 1.0), p=4, cuts=1)
    for x in (1268, 1384):
        box(gw, (x, ry, (44 + rz - 12) / 2), (6, 6, (rz - 12 - 44) / 2), p=5, cuts=2, taper=(1.2, 1.0))
        box(gc, (x, ry, rz - 13), (14, 8, 2.4), p=4, cuts=1)
    # lamps of three builds (job 5): a tall single-arm lamp, a bollard light and a double-arm lamp
    gc.capsule((40, 50, 44), (40, 50, 104), 1.2)
    gc.capsule((40, 50, 104), (48, 50, 106), 0.9)
    box(pt.g(SM_LAMP, glow=True), (49, 49, 104), (3.0, 2.0, 1.2), p=4, cuts=1)
    st.light((49, 47, 102), 7)
    cyl(gc, (720, 46, 44), (720, 46, 58), 2.4, 2.0, bevel=0.5, segs=12)
    pt.g(SM_LAMP, glow=True).sphere((720, 45, 59.4), 1.8, cuts=2)
    st.light((720, 43, 58), 5)
    gc.capsule((1330, 50, 44), (1330, 50, 96), 1.4, 1.0)
    for sx_ in (-1, 1):
        gc.capsule((1330, 50, 94), (1330 + sx_ * 9, 50, 97), 0.8)
        box(pt.g(SM_LAMP, glow=True), (1330 + sx_ * 10, 49, 95.6), (2.6, 1.8, 1.0), p=4, cuts=1)
        st.light((1330 + sx_ * 10, 47, 94), 5)
    # (item 15, the identity pass: the World's Fair city) a low ticket hall under a boomerang roof on the terrace, clear of
    # the arcology at every pan, short of the near trees (REVIEW's nit: at phone 1x only a thin white V on the deck) a
    # roof slab with depth and the hall's warm light behind its glazing
    dp = kit.boomerang_roof(pt, 884, 76, 44, 50, 20, 11, pal=dict(white=SM["white"], white_dk=SM["white2"], glass=SM["glass_sl"], char2=SM["char2"]),
                            seed=48, thick=3.4, lit=True)
    st.light((dp[0], dp[1] - 2, dp[2]), 4)
    pt.flush(st)


def _maglev(rig):
    rig.part("all", Geo().blob((0, 0, 7), (26, 6, 6), p=2.6, taper=(1.0, 0.8)), "#E8EAF0", finish="gloss", outline=0.5)
    rig.part("all", Geo().lathe([(0.01, 0), (6.2, 0), (0.01, 12)], (24, 0, 7), (36, 0, 6), segs=14), "#E8EAF0", finish="gloss", outline=0.5)
    rig.part("all", Geo().blob((4, -0.6, 9), (22, 5.6, 2.2), p=3.0), "#3A3E48", finish="gloss", outline=0.3)
    rig.part("all", Geo().blob((0, 0, 1.2), (24, 4.6, 0.8), p=3.0), "#5A5E68", outline=0)      # (job 6: a slate skirt, no mint underglow)


def sm_props():
    # (round 3, REVIEW: three identical white discs at one height) two cars of their own sizes and bodies: a big pale one
    # along the skyway deck, a smaller dark one higher up between the towers, going the other way
    car = [fauna.flying_car(size=1.7), fauna.flying_car(body="#5E6676", trim="#2E3238", glass="#8C9AAC", size=1.2)]
    rz, ry = SM_RAIL
    rail = -round((rz + 1) * math.cos(SM_MID_E) + ry * math.sin(SM_MID_E), 1)
    x0 = SM_STATION[0] + 40
    plist = [Prop(f"car{k}", "far", c, [{}], (50, 24, 8), SM_LANES[0]) for k, c in enumerate(car)]
    # (job 6, the AI-tells pass: a glowing emblem hanging over the kiosk is decoration, stock sci-fi; the kiosk stays)
    plist += [Prop("maglev", "mid", _maglev, [{}], (80, 20, 4), rail)]
    x_sky = SM_SKY_X0 + 30
    sprites = [
        # the big car leaves the arcology's skyport along the skyway deck and runs out on the right
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 24, "keys": [[0, x_sky, SM_LANES[0], 0], [0.6, x_sky + 24, SM_LANES[0], 1],
                                                                           [13, 1820, SM_LANES[0], 1], [24, 1820, SM_LANES[0], 1]],
         "group": [{"frames": ["car0_0"]}]},
        # the small dark one higher up between the towers, the other way
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 30, "keys": [[0, 1820, SM_LANES[1], 1], [30, -360, SM_LANES[1], 1]],
         "group": [{"frames": ["car1_0"]}]},
        # (job 5: the maglev leaves the arcology's station, fading in at its portal, and runs out of the view on the right)
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 16, "keys": [[0, x0 - 6, rail, 0], [0.4, x0 + 34, rail, 1], [6.2, 1600, rail, 1],
                                                                            [6.3, 1600, rail, 0], [16, 1600, rail, 0]],
         "group": [{"frames": ["maglev_0"]}]},
    ]
    return plist, sprites


# -- Terraformed Gardens (round 3; Epic, Time Capsule; a set with Bio-Dome Arcology) -------------------
TG_PAL = dict(skyTop=0x8FB4BC, skyBottom=0xEEE6CC, light=0xFFF6E0, far=0x96A48A, mid=0x7A886A, near=0x5A6850)
TG = dict(
    leaf=0x6E9A6A, leaf_dk=0x5A8258, leaf_lt=0x88AE7E, moss=0x8A9A6A, glass=0xA8C0C0, glass_dk=0x8EA6A8, white=0xEEF0EA, white_dk=0xD2D8D2,
    water=0x9AB4B0, water_hi=0xD2DEDA, sand=0xD2C8A8, rock=0x9A9C8E, trunk=0x7A6A58, mint=0x8ED8B8, gold=0xD8C48A, rose=0xC4A0A0,
    dark=0x3A3E3C, hill=0x8EA47E,
)
TG_SKY = {"top": "#8FB4BC", "bottom": "#EEE6CC", "horizon": "#F4ECD6", "cloudTint": "#FAF6EA", "celestial": "none",
          "sunAt": [260, -540, 44], "clouds": 0.0}           # (job 6, the review: a bare sun disc, a band of puffs; skies.gardens)
TG_FAR_E = math.radians(8.0)
TG_MID_E = math.radians(12.0)
TG_LAKE_Z = 40.0
TG_LAMP = 0xFFE8C4                          # (job 6) the shore lamps' light
# (job 5, T-R3: the bridge moves right of centre and grows, the turbines stand on the right-hand hills, the hills part
# at x 430-700 so the lake runs to the horizon)
TG_TURBINES = ((-150.0, 580.0, 126.0), (1196.0, 600.0, 140.0), (1336.0, 630.0, 112.0))   # x, y, hub height (far)
TG_BRIDGE = (858.0, 1042.0, 470.0, 172.0)   # the sky bridge: x0, x1, depth, deck z (far; job 6: lower, under the hill's
                                            # terrace its channel comes out of)
TG_GAP = (430.0, 700.0)                     # where the hills part (far, back)
TG_NOTCH = 902.0                            # (round 2) the notch in the bridge's front parapet the fall spills from (far)
TG_LAKE_Y = 118.0                           # the lake shore water along the mid strip (centre depth)


def tg_back(st, P):
    """Soft terraced hills in a green-gold haze (lowest under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(TG["hill"], 0.44), outline=0.0), pt.g(hz(TG["leaf_dk"], 0.46), outline=0.0)
    for x, rx, h, seed in ((-180, 230, 200, 1), (150, 200, 184, 2), (566, 170, 64, 3), (1180, 250, 206, 4), (1460, 180, 182, 5), (860, 150, 150, 6)):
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
    # (job 6, rule 4: round bushes round its foot) planted beds along its front, of their own lengths, a path between
    for k, (a0, a1) in enumerate(((-0.95, -0.42), (-0.18, 0.5), (0.66, 0.92))):
        kit.hedge(gf if k % 2 else gf2, None, x + r * a0, x + r * a1, y - r * 1.02, lambda x_, y_: z, h=rnd.uniform(4.5, 7.0), seed=seed * 10 + k,
                  depth=6.0, tall=k == 1)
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
    for i, (x, rx, h) in enumerate(((-200, 240, 150), (128, 230, 150), (330, 120, 84), (912, 240, 110), (1170, 240, 160), (1430, 220, 130))):
        kit.hill(gh if i % 2 else gh2, x, 680, lz - 10, rx, 110, h, seed=20 + i, jag=0.04, p=2.4)
        for k in range(4):     # terraces: pale contour bands of crops across the slope, orchard rows on them
            zz = lz + h * (0.25 + k * 0.18)
            gh3.blob((x, 600 - k * 8, zz), (rx * (0.9 - k * 0.17), 6, 1.6), p=2.4, cuts=2)
            w = 0.86 - k * 0.17
            # (job 6, rule 4: identical round trees in rows read as beads) each terrace's planting one band along its
            # contour, its top wandering, broken where a path climbs
            kit.hedge(gtree, None, x - rx * w, x + rx * w, 596 - k * 8, lambda x_, y_, zz=zz: zz + 0.6, h=rnd.uniform(4.5, 6.5), seed=9000 + i * 100 + k,
                      depth=5.0, gate=True, tall=False)
    # long glass greenhouses in rows on the right-hand terraces (grey-teal glass on white frames)
    ggh, ggh2 = pt.g(TG["glass"], finish="gloss", outline=0.3), pt.g(TG["white_dk"], outline=0.2)
    for (gx, gy, gz, n) in ((752, 640, lz + 26, 3), (1120, 650, lz + 44, 4), (1380, 640, lz + 40, 3)):
        for k in range(n):
            yy = gy - k * 12
            zz = gz + k * 14
            ggh.lathe([(0.01, 0), (7, 0), (7, 70), (0.01, 70)], (gx - 35, yy, zz), (gx + 35, yy, zz), segs=12, squash=(1.0, 0.7))
            ggh2.capsule((gx - 35, yy - 4.6, zz), (gx + 35, yy - 4.6, zz), 0.6)
    # 2. the bio-domes on the left shore
    # (job 5: one great dome, the left half's landmark, and a small one beside it, in place of three alike in a row)
    for k, (x, y, r) in enumerate(((150, 556, 140), (414, 520, 52))):
        _biodome(pt, st, x, y, lz, r, seed=k)
    # (item 15, the identity pass: the World's Fair city) a saucer-topped tower on the terraced hill's lakeside foot across
    # the water, behind the greenhouses, where the lake opens to the horizon (the in-game shots: beyond the great dome it
    # stood past the left edge of every framing); its height kept, so the strip's fit stays as it was
    # (REVIEW, the identity set: a family, not copies) this one with a narrower saucer and a restaurant's ring half way up
    kit.saucer_tower(pt, 704, 700, lz - 4, 168, pal=dict(white=TG["white"], white_dk=TG["white_dk"], glass=TG["glass_dk"]), seed=52, st=st,
                     deck=0.88, ring2=0.5)
    # 3. the sky bridge (the signature): two slender white towers joined by a level aqueduct (job 6, the audit: the fall
    # poured from the middle of an arched bridge that no water reached; the review's first round: a white goalpost with a
    # curtain from its crossbar, the riser a hairline) the audit's first option, whole: the channel comes out of the
    # terraced hill behind the right tower through a portal in its face, crosses on slender piers to the tower, runs the
    # length of the deck as a water line behind a low front parapet, and spills through a notch at the deck's left end
    # by the left tower into the lake, with spray and a pool of foam (its sheen is a prop)
    x0, x1, by, bz = TG_BRIDGE
    gw, gw2 = pt.g(TG["white"], outline=0.5), pt.g(TG["white_dk"], outline=0.4)
    # (round 2: the two towers rising past the deck were the goalpost, and at phone M and R their tops met the HUD's bar)
    # piers that end under the deck, a capital on each, a slimmer one at mid-span: an aqueduct on its piers
    for x, r0 in ((x0, 9.0), ((x0 + x1) / 2, 7.0), (x1, 9.0)):
        cyl(gw, (x, by, lz), (x, by, bz - 6.0), r0, r0 * 0.74, bevel=0.6, segs=16)
        cyl(gw2, (x, by, bz - 6.5), (x, by, bz - 3.0), r0 * 0.95, bevel=0.4, segs=16)
    for x in (x0, x1):
        st.light((x, by - 9, bz - 30), 4)
    fxm = (x0 + x1) / 2
    box(gw, (fxm, by, bz), ((x1 - x0) / 2 + 4, 8, 3), p=30, cuts=1)                      # the deck, level
    box(gw2, (fxm, by, bz - 4.2), ((x1 - x0) / 2 - 6, 5, 1.4), p=30, cuts=1)             # its soffit
    gwa = pt.g(TG["water"], finish="gloss", outline=0.0)
    gwh_ = pt.g(mixc(TG["water_hi"], 0xFFFFFF, 0.45), outline=0.0, highlight=False)
    gp_ = pt.g(TG["white_dk"], outline=0.3)
    # (round 2: at 1x the fall beside the left pier read as a second white pillar) the notch in the front parapet between
    # the left pier and the middle one, open hill on both sides of the fall; the channel full along the deck, its water
    # standing a little over the low front parapet's top, a blue-white line on desktop
    xn = TG_NOTCH
    box(gwa, ((x0 + 2 + x1) / 2, by, bz + 4.6), ((x1 - x0 - 2) / 2, 4.6, 0.6), p=30, cuts=1)
    # (round 3: the water line invisible at desktop) its near edge a blue-white band standing over the parapet's top
    # (round 3: too pale to tell from the white deck) a clear mid blue, its lit surface a white line on top
    box(pt.g(0x6CA2BE, outline=0.0, highlight=False), ((x0 + 2 + x1) / 2, by - 4.0, bz + 5.0), ((x1 - x0 - 2) / 2, 0.8, 0.9), p=30, cuts=1)
    box(pt.g(0xE6F4FA, outline=0.0, highlight=False), ((x0 + 2 + x1) / 2, by - 4.3, bz + 6.0), ((x1 - x0 - 2) / 2, 0.6, 0.22), p=30, cuts=1)
    for (pa, pb) in ((x0 - 4, xn - 6), (xn + 6, x1 + 4)):       # the low front parapet, cut at the notch
        box(gp_, ((pa + pb) / 2, by - 6.2, bz + 3.2), ((pb - pa) / 2, 1.0, 1.0), p=30, cuts=1)
    box(gp_, ((x0 - 4 + x1) / 2, by + 6.2, bz + 5.2), ((x1 - x0 + 4) / 2, 1.0, 2.4), p=30, cuts=1)  # the back parapet
    box(gp_, (x0 - 1, by, bz + 5.2), (1.0, 7.2, 2.4), p=30, cuts=1)                     # the channel's end wall
    # the channel from the hill: a portal in the terraced hill's face behind the right tower, the channel on piers to it,
    # falling gently from the portal to the deck (the water runs downhill to the notch: the lint's falls check)
    hx, hy, hz = 1150.0, 650.0, bz + 16.0
    gst_ = pt.g(TG["rock"], outline=0.4)
    box(gst_, (hx, hy - 2, hz + 6), (14, 6, 10), p=30, cuts=1)                           # the portal's headwall
    pt.g(TG["dark"], outline=0.0).slab([(hx - 6, hz + 1), (hx + 6, hz + 1), (hx + 6, hz + 8)] + [(hx + 6 * math.cos(math.pi * k / 6), hz + 8 + 6 * math.sin(math.pi * k / 6)) for k in range(1, 6)] + [(hx - 6, hz + 8)], hy - 8.2, 0.6)
    n_ = 6
    for k in range(n_ + 1):
        t = k / n_
        px_, py_ = x1 + (hx - x1) * t, by + (hy - 8 - by) * t
        if 0 < k < n_ and k % 2 == 0:
            cyl(gw2, (px_, py_, lz), (px_, py_, bz + 1.0 + (hz - bz - 1.0) * t - 3), 3.2, 2.6, bevel=0.4, segs=12)   # its slender piers
    gw.capsule((x1, by, bz + 1.0), (hx, hy - 8, hz + 0.5), 6.0, 6.0)                     # the channel's trough
    gwa.capsule((x1, by - 0.5, bz + 4.4), (hx, hy - 8.5, hz + 3.9), 3.8, 3.8)            # its water
    # the fall: from the notch a white foam lip, then one curtain widening as it drops, blue-white with strands of white
    # and of the lake's blue in it, clear of the piers; at its foot a pool of foam with a ring of spray
    fx = xn
    fz = bz + 4.6
    fy = by - 9.5
    gfa = pt.g(mixc(TG["water_hi"], 0xEAF6FA, 0.35), finish="gloss", outline=0.3)
    gfs, gfb = pt.g(0xFFFFFF, outline=0.0, highlight=False), pt.g(mixc(TG["water"], 0x8CB8C8, 0.4), outline=0.0, highlight=False)
    gfa.slab([(fx - 5.5, fz), (fx + 5.5, fz), (fx + 13, lz + 4), (fx - 13, lz + 4)], fy, 3.0)
    rf = random.Random(31)
    for k in range(7):                                    # the strands: white and blue, each widening with the curtain
        u = -0.8 + 1.6 * k / 6 + rf.uniform(-0.06, 0.06)
        wt = rf.uniform(0.5, 1.0)
        (gfs if k % 2 == 0 else gfb).slab([(fx + u * 5.0 - wt * 0.6, fz - rf.uniform(0.5, 4)), (fx + u * 5.0 + wt * 0.6, fz - rf.uniform(0.5, 4)),
                                            (fx + u * 12.5 + wt * 1.3, lz + 5), (fx + u * 12.5 - wt * 1.3, lz + 5)], fy - 1.7, 0.6)
    pt.g(0xFFFFFF, outline=0.3).blob((fx, fy + 1.0, fz + 0.4), (7.0, 2.6, 1.8), p=2.2, cuts=2)     # the foam lip at the notch
    kit.note_fall((fx, by - 8, fz), (hx, hy, hz))
    # (round 3, the capture: a ring of twelve spray puffs read as a row of white eggs at the foot) one churned mound of
    # foam where the curtain lands, ragged, highest under the fall, low and wide over the pool
    gsp = pt.g(TG["white"], outline=0.2)
    rock(gsp, (fx, fy - 2.0, lz + 2.4), (19.0, 6.0, 3.6), seed=29, jag=0.36, p=2.0, cuts=3)
    rock(gsp, (fx + 1.5, fy - 2.6, lz + 4.8), (10.0, 4.2, 4.4), seed=30, jag=0.34, p=2.0, cuts=3)
    pt.g(0xF4FAFA, outline=0.0, highlight=False).blob((fx, fy - 4, lz + 0.5), (26, 8, 0.6), p=2.2, cuts=2)   # the pool of foam
    pt.g(TG["water_hi"], outline=0.0, highlight=False).blob((fx, fy - 8, lz + 0.4), (40, 11, 0.5), p=2.2, cuts=2)
    # 4. the wind turbines on the right hills (rotors: props), trees along the shore, terraced orchards
    for (x, y, h) in TG_TURBINES:
        _turbine(pt, x, y, lz + 30, h - 30)
    gt = pt.g(TG["trunk"], outline=0.0)
    for i in range(60):
        x = rnd.uniform(-260, 1460)
        if 820 < x < 1080 or TG_GAP[0] < x < TG_GAP[1]:
            continue
        rnd.uniform(7, 10)                                # (job 6, rule 4: ball crowns) trees of their own species
        kit.tree(gt, gh if i % 3 else gh2, gh2 if i % 3 else gh, x, rnd.uniform(620, 660), lz + rnd.uniform(10, 60), rnd.uniform(18, 26) * 1.2,
                 preset=("linden", "broadleaf", "plane")[i % 3], seed=500 + i)
    for i in range(24):
        x = rnd.uniform(-260, 1460)
        if 780 < x < 1110 or 20 < x < 300:
            continue
        y_, h_ = rnd.uniform(400, 430), rnd.uniform(20, 30)
        rnd.uniform(8, 11)
        kit.tree(gt, pt.g(TG["leaf"], outline=0.3), gh2, x, y_, lz, h_ * 1.25, preset=("broadleaf", "linden", "olive")[i % 3], seed=600 + i)
    pt.flush(st)


def _weeping_birch(gbark, gmark, gl, gl2, x, y, z, h, seed=0, gstreak=None):
    """(job 6, the review's first round: kit birches as lollipops) a weeping birch: a slender white trunk with dark
    marks, leaning a little, five or six limbs leaving its upper half and arching out and over, and from each the
    foliage hanging in a curtain, longest at the limb's tip: a fountain, not a ball on a stick.
    (round 3, the capture: its curtains, rows of separate green capsules, read as a bead curtain at desktop) each limb's
    foliage one drape hanging from its arc, its hem ragged with strands of their own lengths, a few darker streaks of
    hanging twigs down it (`gstreak`), the drapes of the limbs at their own depths so they overlap into one crown, and a
    short drape hanging from the leader."""
    rnd = random.Random(seed)
    lean = rnd.uniform(-0.06, 0.06) * h
    top = (x + lean, y, z + h * 0.92)
    gbark.capsule((x, y, z), top, h * 0.028, h * 0.012)
    for k in range(5):                                   # the bark's dark marks
        t = rnd.uniform(0.1, 0.7)
        gmark.blob((x + lean * t, y - h * 0.024, z + h * 0.92 * t), (h * 0.02, 0.4, h * 0.006), p=2.2, cuts=1)
    n = rnd.randint(5, 6)
    th = max(1.6, h * 0.03)                              # a drape's thickness
    heavy = -1 if seed % 2 else 1                        # (round 3, REVIEW's nit: symmetric wings) one wing hangs lower
    for k in range(n):
        side = -1 if k % 2 else 1
        t0 = rnd.uniform(0.45, 0.8)
        b0 = (x + lean * t0, y, z + h * 0.92 * t0)
        reach = h * rnd.uniform(0.22, 0.34)
        rise = h * rnd.uniform(0.06, 0.14)
        yk = y - 2.0 + (k % 3) * 1.6                     # the limbs' drapes at their own depths
        pts = []
        for j in range(6):                               # the limb: out and up, then over and down
            u = j / 5
            pts.append((b0[0] + side * reach * u, yk + 1.2, b0[2] + rise * math.sin(math.pi * u) - h * 0.05 * u * u))
        for p0, p1 in zip(pts, pts[1:]):
            gbark.capsule(p0, p1, h * 0.008, h * 0.005)
        # the drape: its top along the limb's arc, its hem ragged, the strands longest at the tip
        edge = [(px_, pz_ + h * 0.014) for (px_, _, pz_) in pts[1:]]
        tip_x = pts[5][0] + side * h * 0.02
        edge.append((tip_x, pts[5][2] - h * 0.01))
        hem = []
        for j in range(5, 0, -1):
            (ax_, _, az_), (bx_, _, bz_) = pts[j], pts[j - 1]
            Lj = h * (0.12 + 0.2 * j / 5) * rnd.uniform(0.85, 1.12) * (1.28 if side == heavy else 0.86)
            for tt, d0, d1 in ((0.0, 0.88, 1.1), (0.3, 0.5, 0.72), (0.55, 0.78, 1.0), (0.8, 0.42, 0.66)):
                hx_ = ax_ + (bx_ - ax_) * tt + (side * h * 0.02 if j == 5 and tt == 0.0 else 0.0)
                hem.append((hx_, az_ + (bz_ - az_) * tt - Lj * rnd.uniform(d0, d1)))
        (gl if k % 2 else gl2).slab(edge + hem, yk, th)
        if gstreak is not None:                          # a few darker streaks of hanging twigs down the drape
            for m in range(rnd.randint(3, 4)):
                u = rnd.uniform(0.25, 0.95)
                sx_ = pts[0][0] + side * reach * u
                sz_ = b0[2] + rise * math.sin(math.pi * u) - h * 0.05 * u * u
                L_ = h * (0.12 + 0.2 * u) * rnd.uniform(0.45, 0.75)
                gstreak.capsule((sx_, yk - th / 2 - 0.25, sz_ - h * 0.02), (sx_ + side * h * 0.004, yk - th / 2 - 0.25, sz_ - L_), h * 0.0035, h * 0.002)
    # a short drape hanging from the leader: (the x26 capture: a hexagon on the trunk's top, a shield; x29, phone 1x: a
    # narrow point rising to the tip, a spearhead; x32, REVIEW's nit: a rounded bulb, a palm's or a fountain's top) a
    # narrow, uneven drape, leaning to the heavy wing, its sides ragged, its hem in strands of their own lengths
    lx, lz = top[0] + heavy * h * 0.01, top[2]
    lead = [(lx - h * 0.034, lz - h * 0.05), (lx - h * 0.03, lz - h * 0.01), (lx - h * 0.012, lz + h * 0.028), (lx + heavy * h * 0.008, lz + h * 0.04),
            (lx + h * 0.016, lz + h * 0.022), (lx + h * 0.03, lz - h * 0.004), (lx + h * 0.036, lz - h * 0.045)]
    for k in range(5):
        u = 1.0 - (k + 0.5) / 5
        lead.append((lx - h * 0.032 + h * 0.064 * u, lz - h * (0.1 + 0.06 * rnd.random()) - (0.04 * h if k % 2 == 0 else 0.0)))
    (gl2 if n % 2 else gl).slab(lead, y - 2.6, th)
    return top


def tg_mid(st, P):
    pt = Parts()
    rnd = random.Random(167)
    ly = TG_LAKE_Y
    # the shore: lawn and sand in front, the lake behind it, a far wooded bank
    # (job 5: the lawn a value darker, leaf in place of leaf_lt: it lies right behind the robots' heads)
    g, g2 = pt.g(TG["leaf"], outline=0.0), pt.g(TG["moss"], outline=0.0)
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
    # 1. (job 6, the review's first round: a three-tier cake planter and a pagoda of discs, stacked plates) the orchard
    # terrace on the left and a low glass pavilion; the shore otherwise open lawn under its trees
    gwt, gor, gor2 = pt.g(TG["white_dk"], outline=0.4), pt.g(TG["leaf"], outline=0.4), pt.g(TG["leaf_lt"], outline=0.4)
    box(gwt, (-160, 150, 46), (70, 22, 6), p=6, cuts=2)
    box(gwt, (-150, 156, 56), (50, 16, 4), p=6, cuts=2)
    # (job 6, rule 4: round bushes in rows) the orchard terrace's two clipped rows, spilling over the lower one's edge
    kit.hedge(gor, None, -226, -96, 134, lambda x_, y_: 52.0, h=8.0, seed=640, depth=8.0, spill=6.0, g_spill=gor2)
    kit.hedge(gor2, None, -192, -112, 146, lambda x_, y_: 60.0, h=9.0, seed=650, depth=8.0, tall=True)
    # (round 2: the flat glass lens on the lawn read as a landed saucer) a low glasshouse: a white plinth, glass walls
    # between white glazing bars, a pitched glass roof on a white ridge, a door in the middle of its long side
    gwt2, ggl = pt.g(TG["white"], outline=0.5), pt.g(TG["glass"], finish="gloss", outline=0.4)
    box(gwt2, (760, 96, 43), (50, 15, 3), p=30, cuts=1)
    box(ggl, (760, 96, 54), (47, 12.5, 8.5), p=30, cuts=1)
    for xb_ in range(714, 808, 9):
        box(gwt2, (xb_, 83.2, 54), (0.6, 0.4, 8.5), p=6, cuts=1)
    box(gwt2, (760, 83.2, 62.6), (47.4, 0.5, 0.6), p=6, cuts=1)
    # (round 3, the capture: its pale glass roof caught the sky and read as a white slab, a bus shelter; then, glazed and
    # barred, its slope seen from the low camera still read as a second storey of glass) a ridge-and-furrow roof, the
    # glasshouse's own: five small glass gables side by side, their ends to the camera, so the roofline is a row of
    # peaks; each gable's end framed in white with a bar up its middle, a white ridge running back from each peak
    groof = pt.g(mixc(TG["glass_dk"], 0x5E7A80, 0.4), finish="gloss", outline=0.4)
    gw_ = 94.0 / 5
    for i in range(5):
        xc = 713 + gw_ * (i + 0.5)
        kit.gable_roof(groof, xc, 96, 62.6, gw_, 26, 8.0, oh=0.2, along_x=False)
        yf = 96 - 13.2 - 0.25
        gwt2.capsule((xc - gw_ / 2, yf, 62.8), (xc, yf, 70.7), 0.5)
        gwt2.capsule((xc, yf, 70.7), (xc + gw_ / 2, yf, 62.8), 0.5)
        gwt2.capsule((xc, yf, 62.8), (xc, yf, 70.4), 0.38)
        gwt2.capsule((xc, yf, 70.7), (xc, 96 + 13, 70.7), 0.5)
    gwt2.capsule((713, 82.4, 62.9), (807, 82.4, 62.9), 0.55)                              # the eave rail
    box(pt.g(TG["glass_dk"], finish="gloss", outline=0.3), (760, 83.0, 52), (4.2, 0.4, 6.5), p=6, cuts=1)
    box(gwt2, (760, 82.6, 58.8), (5.0, 0.5, 0.6), p=6, cuts=1)
    st.light((760, 80, 52), 5)
    # 2. trees, flower beds in soft rows, white lamps along the shore path, benches
    gt = pt.g(TG["trunk"], outline=0.4)
    gl, gl2 = pt.g(TG["leaf"], outline=0.5), pt.g(TG["leaf_dk"], outline=0.5)
    # (job 6, the review's first round: big trees as clouds of spheres, lollipop birches, the frame's darkest shapes) the
    # lake shore's own trees: weeping birches with their foliage hanging in curtains from arching limbs, in groups of
    # their own sizes, cypress columns among them, an olive; their greens a mid value
    gw1, gw2 = pt.g(mixc(TG["leaf_lt"], 0xEEF0E0, 0.12), outline=0.4), pt.g(mixc(TG["leaf"], 0xEEF0E0, 0.18), outline=0.4)
    gbk, gmk = pt.g(0xE6E2D8, outline=0.4), pt.g(TG["dark"], outline=0.0)
    # (job 6, the review's second look: two birches stood in front of the aqueduct and hid its fall at the left pylon)
    # the shore in front of the signature left open, low beds only; a plane in place of the olive's ball crown
    # (round 2: one build at one size six times) birches of bolder sizes, two lindens and two Lombardy poplars among them
    gws = pt.g(mixc(TG["leaf_dk"], 0x4A6A4A, 0.3), outline=0.0, highlight=False)
    for k, (x, y, h) in enumerate(((-252, 104, 150), (36, 70, 190), (96, 84, 104), (520, 104, 138), (1236, 108, 78))):
        _weeping_birch(gbk, gmk, gw1 if k % 2 else gw2, gw2 if k % 2 else gw1, x, y, 40, h, seed=820 + k, gstreak=gws)
    gdk3 = pt.g(mixc(TG["leaf_dk"], TG["dark"], 0.35), outline=0.0, highlight=False)
    for k, (x, y, h) in enumerate(((-200, 114, 96), (1190, 116, 112))):
        kit.city_tree(gt, None, gw2 if k % 2 else gw1, gdk3, x, y, 40, h, species="linden", seed=870 + k)
    for k, (x, y, h) in enumerate(((330, 120, 150), (566, 116, 120))):
        kit.cypress(pt.g(mixc(TG["leaf"], 0xEEF0E0, 0.1), outline=0.4), gt, x, y, h, h * 0.085, seed=880 + k, z=40)
    kit.city_tree(gt, None, pt.g(mixc(TG["leaf"], 0xEEF0E0, 0.14), outline=0.4), pt.g(mixc(TG["leaf_dk"], TG["dark"], 0.35), outline=0.0, highlight=False),
                  1350, 104, 40, 128, species="plane", seed=85)
    for k, (x0, x1, c) in enumerate(((-230, -60, TG["rose"]), (420, 600, TG["gold"]), (980, 1120, TG["rose"]), (1250, 1440, TG["gold"]))):
        gfl, gfl2 = pt.g(c, outline=0.2), pt.g(mixc(c, TG["leaf_dk"], 0.45), outline=0.2)
        for j in range(2):                               # (job 6: stripes of capsules read as pills) low beds, their tops wandering
            kit.hedge(gfl if j % 2 == 0 else gfl2, None, x0 + j * 12, x1 - j * 8, 52 + j * 9, lambda x_, y_, j=j: 42.0 + j * 0.6, h=3.2, seed=70 + k * 5 + j,
                      depth=6.0, tall=False)
    # lamps of two builds (job 5: four of one build stood along the path): a white post with a globe and a lantern on
    # a curved bracket
    gla = pt.g(TG["white_dk"], outline=0.3)
    gla.capsule((240, 60, 40), (240, 60, 80), 0.8)
    pt.g(TG_LAMP, glow=True).blob((240, 58, 82), (2.2, 2.2, 2.0), p=2.0)        # (job 6: warm lamplight, not the stock mint)
    st.light((240, 56, 82), 4)
    gla.capsule((1080, 60, 40), (1080, 60, 90), 1.0, 0.7)
    gla.capsule((1080, 60, 90), (1088, 60, 92), 0.6)
    gla.capsule((1088, 60, 92), (1090, 60, 86), 0.5)
    pt.g(TG_LAMP, glow=True).blob((1090, 58, 83.6), (1.6, 1.6, 2.4), p=2.0)
    st.light((1090, 56, 84), 4)
    # a pergola with climbing greens by the shore path (x 556-642), a jetty with a moored electric boat (x 1180)
    gpg, gpv = pt.g(TG["white"], outline=0.4), pt.g(TG["leaf_lt"], outline=0.4)
    # (round 2: a hedge on stilts) the frame reads: square white posts and beams, open rafters; the climbers twine up
    # three posts and lie along the rafters in loose runs with gaps, a few tendrils hanging
    for x in (560, 586, 612, 638):
        for y in (74, 92):
            box(gpg, (x, y, 55), (1.4, 1.4, 15), p=8, cuts=1)
    for y in (74, 92):
        box(gpg, (599, y, 71), (45, 1.3, 1.4), p=8, cuts=1)
    for k in range(9):
        box(gpg, (558 + k * 10.5, 83, 73.2), (0.8, 13.5, 0.8), p=8, cuts=1)
    rcl = random.Random(301)
    for (px_, py_) in ((560, 74), (612, 74), (638, 92)):
        for j in range(10):                               # a climber twining up the post
            a0, a1 = j * 1.3, (j + 1) * 1.3
            gpv.capsule((px_ + math.cos(a0) * 2.0, py_ - 1.6 + math.sin(a0) * 1.2, 41 + j * 3.0),
                        (px_ + math.cos(a1) * 2.0, py_ - 1.6 + math.sin(a1) * 1.2, 41 + (j + 1) * 3.0), 0.9)
            if j > 5:
                gpv.blob((px_ + math.cos(a1) * 2.6, py_ - 2.2, 41 + (j + 1) * 3.0), (2.4, 1.6, 1.8), p=2.0, cuts=1)
    # (round 3, REVIEW's nit: the runs lay on top as chunky green slabs) looser runs: clumps of leaves strung along most
    # of the rafters, each run broken by gaps of its own lengths, two rafters bare
    for k in range(9):
        if k in (2, 6):
            continue
        xr_ = 558 + k * 10.5
        yy = 69.5 + rcl.uniform(0, 5)
        while yy < 95:
            L_ = rcl.uniform(3, 7)
            gpv.blob((xr_ + rcl.uniform(-0.8, 0.8), yy + L_ / 2, 74.5), (rcl.uniform(1.5, 2.3), L_ / 2, rcl.uniform(0.9, 1.4)), p=2.0, cuts=1)
            yy += L_ + rcl.uniform(1.5, 5.0)
    for k in range(6):                                    # tendrils hanging from the runs
        tx_ = rcl.uniform(560, 638)
        gpv.capsule((tx_, 71.6, 73), (tx_ + rcl.uniform(-1, 1), 71.6, 73 - rcl.uniform(5, 11)), 0.6, 0.3)
    box(pt.g(TG["white_dk"], outline=0.4), (1180, ly - 18, 41), (8, 24, 1.2), p=6, cuts=1)
    # (item 15, the identity pass: the World's Fair city) the boathouse at the jetty's foot under a boomerang roof, its
    # slab with depth and its hall lit (REVIEW's nit on Skyway's hall: a thin white V at phone 1x)
    kit.boomerang_roof(pt, 1104, 82, 40, 42, 18, 10, pal=dict(white=TG["white"], white_dk=TG["white_dk"], glass=TG["glass_dk"]), seed=54,
                       flip=True, thick=3.0, lit=True)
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
    fx = TG_NOTCH                                         # (round 2: the fall from the notch between the piers)
    fall = [round(fx, 1), -round(((bz + 4 + TG_LAKE_Z) / 2) * math.cos(TG_FAR_E) + (by - 12) * math.sin(TG_FAR_E), 1)]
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
    w, h = 22, 122                                        # (round 2: the curtain widening from the notch)
    rnd = random.Random(17)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = np.zeros((h, w), np.float32)
    for k in range(5):
        x0 = 2 + k * 3.5 + rnd.uniform(-0.6, 0.6)
        y0 = (rnd.uniform(0, h) + i * h / 3) % h
        L = rnd.uniform(26, 44)
        dy = (yy - y0) % h
        a = np.maximum(a, np.clip(1 - np.abs(xx - x0) / 1.4, 0, 1) * np.clip(1 - np.abs(dy - L / 2) / (L / 2), 0, 1))
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = 1.0
    out[..., 3] = a * 0.55
    return out



def sc_far_paint(arr, f, depth, normals):
    """(job 6, the review's rule 3) Spire City's forms lit from the sun on the left (the normal pass), and a cloud's
    shade lying across the right district on the city's plan, the arch and the park in the sun. (art-6) A fair day's
    light: the sun higher, warm white, the shade a cool blue."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=(-0.7, -0.35, 0.6), lit=0xFFF4E2, shade=0x384456, kl=0.14, ks=0.3)
    # (the hero's value: the white arch one step over the hazed city behind it) a cloud's shade over the rows behind the
    # arch as well, the arch's own row (depth 520) in the sun
    return skypaint.ground_light(arr, f, shadows=[(1060, 560, 300, 260), (480, 740, 520, 260)], lights=[(480, 520, 300, 120)], top=300,
                                 bottom=1300, shade=0x465268, sun=0xFFF4E2, ks=0.32, kl=0.12, seed=41, depth=depth)


sc_far_paint.wants_depth = True
sc_far_paint.wants_normals = True


def sc_mid_paint(arr, f, normals):
    """(job 6) The plaza's forms lit from the sun on the left (art-6: a fair day's light)."""
    from world.scenes import skypaint
    return skypaint.sun_shade(arr, normals, sun=(-0.7, -0.35, 0.6), lit=0xFFF4E2, shade=0x384456, kl=0.1, ks=0.24)


sc_mid_paint.wants_normals = True


def sm_far_paint(arr, f, depth, normals):
    """(job 6, the review's rule 3) Skyway's forms lit from the sun on the left (the normal pass); a cumulus's shade lying
    across the right cluster's middle on the city's plan, the arcology in the sun."""
    from world.scenes import skypaint
    arr = _sm_hero(arr, depth, normals)
    arr = skypaint.sun_shade(arr, normals, sun=(-0.8, -0.35, 0.45), lit=0xFFF8EC, shade=0x3E4658, kl=0.14, ks=0.28)
    return skypaint.ground_light(arr, f, shadows=[(1000, 430, 260, 200)], lights=[(400, 470, 320, 200)], top=250, bottom=1300, shade=0x46506A,
                                 sun=0xFFF6E8, ks=0.22, kl=0.1, seed=31, depth=depth)


sm_far_paint.wants_depth = True


def _sm_hero(arr, depth, normals):
    """(job 6, the review's first round: the arcology pale on a pale sky) the arcology's faces lit harder from the left,
    its right faces and the undersides of its slabs in deep shade, so the hero carries the frame's strongest contrast."""
    import numpy as np
    from world.scenes import skypaint
    ax, ay, aw, ah, _ = SM_ARCO
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    hero = ((np.abs(X - ax) < aw / 2 + 24) & (Y > ay - 60) & (Y < ay + 70) & (Z > 1.0) & (depth[..., 3] > 0.5)).astype(np.float32)
    lit = skypaint.sun_shade(arr, normals, sun=(-0.8, -0.35, 0.45), lit=0xFFF8EC, shade=0x2C3444, kl=0.2, ks=0.52, soft=0.06)
    out = arr.copy()
    out[..., :3] = out[..., :3] * (1.0 - hero[..., None]) + lit[..., :3] * hero[..., None]
    return out
sm_far_paint.wants_normals = True


def sm_mid_paint(arr, f, normals):
    """(job 6) The terrace's forms lit from the sun on the left."""
    from world.scenes import skypaint
    return skypaint.sun_shade(arr, normals, sun=(-0.8, -0.35, 0.45), lit=0xFFF8EC, shade=0x3E4658, kl=0.1, ks=0.22)


sm_mid_paint.wants_normals = True


def tg_far_paint(arr, f, depth, normals):
    """(job 6, the review's first round: the aqueduct white on white) the forms lit from the sun on the left, and a
    cloud's shade on the terraced hills behind the aqueduct, so its white towers and deck stand on a darker ground; the
    domes' shore in the sun."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=(-0.8, -0.35, 0.45), lit=0xFFF6E0, shade=0x3A4A40, kl=0.14, ks=0.34)
    return skypaint.ground_light(arr, f, shadows=[(1010, 690, 420, 200)], lights=[(200, 560, 360, 160)], top=520, bottom=1300, shade=0x324436,
                                 sun=0xFFF6E0, ks=0.42, kl=0.12, seed=51, depth=depth)


tg_far_paint.wants_depth = True
tg_far_paint.wants_normals = True


def tg_mid_paint(arr, f, normals):
    """(job 6) The shore's forms lit from the sun on the left."""
    from world.scenes import skypaint
    return skypaint.sun_shade(arr, normals, sun=(-0.8, -0.35, 0.45), lit=0xFFF6E0, shade=0x3A4A40, kl=0.1, ks=0.24)


tg_mid_paint.wants_normals = True

SCENES = {
    "classic": Scene("future", "classic", SC_PAL, sc_far, sc_mid, back=sc_back, sky=SC_SKY, props=sc_props,
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="deck",
                     look={"far": (0.12, 0.05, 0.12)}, paint={"back": skies.spire, "far": sc_far_paint, "mid": sc_mid_paint}),
    "skyway_metropolis": Scene("future", "skyway_metropolis", SM_PAL, sm_far, sm_mid, back=sm_back, sky=SM_SKY, props=sm_props,
                               hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.4}, ground="earth",
                               paint={"back": skies.skyway, "far": sm_far_paint, "mid": sm_mid_paint}),
    "terraformed_gardens": Scene("future", "terraformed_gardens", TG_PAL, tg_far, tg_mid, back=tg_back, sky=TG_SKY, props=tg_props,
                                 hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                                 # crisper than the default haze (the domes' lattices and the orchards read; job 5 lower still)
                                 look={"far": (0.12, 0.05, 0.12)}, paint={"back": skies.gardens, "far": tg_far_paint, "mid": tg_mid_paint}),
}
