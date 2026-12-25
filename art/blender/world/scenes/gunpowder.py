"""Gunpowder scenes.

Classic "Star Fort Coast" (format 2, round 3): a green coast on a bright day. Back: the far coast across
the water, low hazy downs on the horizon, a distant headland with a pale cliff, cloud banks in two layers over
the upper sky (world wave B). Far: a grey-teal sea; the cream star fort with its bastions,
ravelin, cannon, church spire and flag on a green headland above cliffs, surf and a quay with boats;
green clifftops over a sandy bay on the left; the lighthouse on its rock among the right cliffs; a
frigate at anchor and two fishing boats. Mid: dunes and coastal fields (crop rows, stooks, sheep, a
stone wall), the coastal battery with gabions and a cannon, the powder magazine with its kegs, poplars,
the cottage with green shutters and a smoking chimney, nets drying and a boat pulled up. Ambient: the
flag, two frigates under sail beyond the fort, a sloop bobbing, gulls, chimney smoke; the fort's
windows, the lighthouse, the battery, the magazine and the cottage glow under night skies.

"Treasure Cove" (format 2, round 2; Rare, Time Capsule): a palm cove under a tropical haze. Back: green
volcanic islands on the horizon. Far: a turquoise sea, a ruined jungle fort on a green headland (bastion
walls with embrasures and corner sentry turrets, vines and palms), a sloop at anchor, rocks and green
islands. Mid: a sand bank with palms and ferns, a beached rowboat, barrels and crates, an open treasure
chest, a campfire, and a rope bridge between two rock stacks over a creek; the lagoon behind it.
Ambient: two palm crowns sway (`loop`), waves lap the shore (`loop`), the sloop bobs, parrots fly round
the fort; the campfire, the bridge lantern and the sloop's stern lamp glow under night skies.

Palette (PLAN 2b): jungle #4F7A4A, sand #D8C8A0, wood #6A4E3A. The sea is a turquoise at about hue 170
degrees, outside the team-hue bands, so it may be clearer than the Aegean's teal-grey; gold coins and
parrots are small accents.

"Windmill Polder" (format 2, round 3; Epic, Time Capsule; a set with Windmill Redoubt): flat canal
country under a big open sky. Back: a faint far tree line. Far: the polder in long strips of grass and
muted bulb rows between ditches, farmsteads in tree clumps, poplar rows and open
gaps on the horizon with two far spires, a town of stepped
gables along a canal with its great brick church, three smock mills on brick bases along the dyke,
thatched farms. Mid: the dyke with bulb rows and a fence, the canal (grey-teal), the white drawbridge
with its gallows (the signature), the near windmill on its dyke, a thatched farmhouse with green
shutters, pollard willows, cows. Ambient: four windmills turning, a barge gliding along the canal, the
drawbridge rising every 30 s; windows, the mills and the bridge lamps glow under night skies.

Palette (PLAN 2b): polder green #7A8E5A, brick #8A5A48, cream #EFE6CF; bulb colours muted.
"""
import math
import random

import numpy as np

from ageborn_art.geometry import Geo

from world.scenes import fauna, kit, skies
from world.scenes.common import PaintedProp, Prop, Scene, box, cyl, mixc, rock, soft_blob
from world.scenes.kit import Parts

# -- Star Fort Coast (the classic, round 3) ----------------------------------------------------------
SF_PAL = dict(skyTop=0x8FB8D2, skyBottom=0xEAE8DE, light=0xFFF4DC, far=0x8EA0A0, mid=0x7E9066, near=0x5E7050)
SF = dict(
    sea=0x9DB2B0, sea_dk=0x8AA2A2, foam=0xEEF2F0, rock=0xA8A08E, rock_dk=0x8A8474, grass=0x86A06A, grass_dk=0x6E8858,
    grass_lt=0x9CAE7E, dune=0xD8CCA8, dune_dk=0xC2B690, marram=0xA8A878, stone=0xE6DCC2, stone_dk=0xC8BCA0, cord=0xD8CCB0,
    slate=0x6E6A70, tile=0x9A7A66, tile_dk=0x84685A, green=0x2E5E4E, wood=0x4A3B2E, wood_lt=0x6A5642, brass=0xC9A227,
    poplar=0x5E7A50, poplar_dk=0x4E6A44, hedge=0x5A7450, plaster=0xEFE6CF, dark=0x3E3A40, iron=0x3E3C3C, wicker=0x9A8460,
    light_band=0x8E2A4A, glass=0xB4C4C4, crop=0xB8AE7C, crop2=0x9EA670,
)
SF_SKY = {"top": "#8FB8D2", "bottom": "#EAE8DE", "horizon": "#F2F0E6", "cloudTint": "#F8F8F4", "celestial": "none",
          "sunAt": [240, -540, 40], "clouds": 0.0}
SF_FAR_E = math.radians(8.0)
SF_MID_E = math.radians(12.0)
SF_SEA_Z = -10.0
SF_FORT = (500.0, 440.0, 62.0, 30.0, 122.0)  # the fort: x, y, base z, wall height, bastion radius (far; world wave B:
                                             # larger, from 26 and 100: the audit found it small and pale)
SF_LIGHT = (1190.0, 470.0, 40.0)             # the lighthouse: x, y, base z (far)
SF_SHIP_A = 980.0                            # the ships' depths (far; job 6: A's lane moved out from 760, where its hull
                                             # sat on the island's near shore, to open water beyond it)
SF_SHIP_B = 1100.0
SF_SLOOP = (150.0, 700.0)                    # the sloop at anchor in the bay (far): x, depth
SF_GULLS = (980.0, -170.0)                   # the gulls' ring (mid, screen lu)
SF_FS = (1.1, 2.2, 1.1)                      # (job 6) the fort's block is built at this scale about (fort x, fort y, sea)


def _sf_fs(p):
    """A point of the fort's block where the stretched build puts it (`kit.scaled_xyz` about the fort's foot)."""
    fx, fy = SF_FORT[0], SF_FORT[1]
    return (fx + (p[0] - fx) * SF_FS[0], fy + (p[1] - fy) * SF_FS[1], SF_SEA_Z + (p[2] - SF_SEA_Z) * SF_FS[2])


SF_CLOUD = 0xF6F4EE         # the cloud banks' lit tops (world wave B); their bellies take the toon shade
SF_CLOUD_DK = 0xD6DDE2      # the flat belly under each bank, a cool step darker


def _cumulus(st, x, y, z, w, h, seed, lit=0xFBFBF6, mid=0xE2E6EA, under=0xBCC6D0):
    """A towering cumulus (job 6, the polder's Dutch sky): one billowing mass, many puffs of their own sizes packed inside
    a domed envelope (widest a third of the way up, a cauliflower head leaning a little downwind), so its edge is all
    bumps and no row shows; the flat base clipped level with a grey underside, the lower puffs in the shaded mid grey, the
    head lit white."""
    rnd = random.Random(seed)
    from mathutils import Matrix
    gl, gm, gu = Geo(), Geo(), Geo()
    lean = w * 0.1 * (1 if seed % 2 else -1)

    def half_width(t):
        return w * 0.5 * (0.84 + 0.5 * math.sin(math.pi * min(1.0, t * 1.4)) ** 0.7) * (1.0 - t ** 2.2) ** 0.55

    n = 46
    for k in range(n):
        t = rnd.random() ** 0.85
        hw = half_width(t)
        rr = max(w * 0.06, hw * rnd.uniform(0.32, 0.52))
        u = rnd.uniform(-1.0, 1.0)
        px = x + lean * t + u * max(0.0, hw - rr * 0.6)
        pz = z + t * h * 0.88 + rr * 0.3
        one = Geo().blob((px, y + rnd.uniform(-30, 30), pz), (rr, rr * 0.85, rr * rnd.uniform(0.78, 0.96)), p=2.0, cuts=3)
        one.clip((0, 0, z + 1.5), (0, 0, -1), fill=False)
        (gm if t < 0.3 or u * (1 if seed % 2 else -1) < -0.7 else gl)._add_bm(one.bm, Matrix.Identity(4))
    gu.blob((x, y + 40, z + 2.0), (half_width(0.0) * 0.98, 70, h * 0.03), p=2.6, cuts=2)
    st.part(gl, lit, outline=0.0)
    st.part(gm, mid, outline=0.0)
    st.part(gu, under, outline=0.0, highlight=False)


def _cloud_bank(st, x, y, z, w, h, seed, color=None, belly=None):
    """A cumulus bank far beyond the coast (world wave B, the audit's F9: half the classic's sky was empty): a row of
    overlapping puffs, tallest near the middle, cut at the base over a cool belly. (Job 2, the review's nit 2: the
    banks, cut flat in one line over one straight grey belly, read a little paper-cut beside the painted sky: each
    puff is now cut at its own height, the outer ones higher, and the belly is a cool lobe under each puff, so the
    underside steps and scallops and thins toward the bank's ends. The new draws come from a second generator, so
    the puffs keep their places and shapes.)"""
    rnd = random.Random(seed)
    rb = random.Random(seed + 7)
    from mathutils import Matrix
    g, gb = Geo(), Geo()
    n = max(4, int(w / 44))
    for k in range(n):
        u = (k + 0.5) / n
        px = x - w / 2 + u * w + rnd.uniform(-9, 9)
        hk = h * (0.5 + 0.5 * math.sin(math.pi * u) ** 0.8) * rnd.uniform(0.82, 1.1)
        r = w / n * rnd.uniform(0.78, 1.02)
        py = y + rnd.uniform(-24, 24)
        edge = abs(u - 0.5) * 2.0
        zc = z + h * (0.02 + 0.1 * edge + rb.uniform(0.0, 0.07))
        one = Geo().blob((px, py, z + hk * 0.42), (r, r * 0.8, hk * 0.62), p=2.1, cuts=3)
        one.clip((0, 0, zc), (0, 0, -1), fill=False)      # (no cap: merged, a cap would take smooth normals)
        g._add_bm(one.bm, Matrix.Identity(4))
        gb.blob((px + rb.uniform(-6, 6), y + 40, zc + h * 0.03), (r * rb.uniform(0.72, 0.86), 40, h * rb.uniform(0.09, 0.13)),
                p=2.0, cuts=2)
    st.part(g, color if color is not None else SF_CLOUD, outline=0.0)
    st.part(gb, belly if belly is not None else SF_CLOUD_DK, outline=0.0, highlight=False)


def sf_back(st, P):
    """The far coast across the water: low, hazy downs on the horizon (lowest under the moons' place); a distant
    headland with a sheer cliff to the sea right of the fort."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(SF["grass_dk"], 0.42), outline=0.0), pt.g(hz(SF["rock"], 0.4), outline=0.0)
    for x, rx, h, seed in ((-180, 220, 70, 1), (120, 180, 52, 2), (420, 200, 40, 3), (1180, 230, 74, 4), (1440, 160, 60, 5), (700, 120, 26, 6)):
        kit.hill(g if seed % 2 else g2, x, 1500, SF_SEA_Z - 4, rx, 60, h, seed=seed, jag=0.04, p=2.4)
    # the headland: a long green back rising to a crest, ending in a pale cliff that drops to the sea
    kit.hill(pt.g(hz(SF["grass_dk"], 0.34), outline=0.0), 1000, 1460, SF_SEA_Z - 4, 190, 70, 118, seed=8, jag=0.05, p=2.2)
    gc = pt.g(hz(SF["rock"], 0.3), outline=0.0)
    for k, (dx, dz, rz) in enumerate(((-176, 34, 44), (-160, 64, 40), (-190, 10, 24))):
        rock(gc, (1000 + dx, 1440, SF_SEA_Z + dz), (26, 40, rz), seed=90 + k, jag=0.14, p=2.4)
    pt.flush(st)
    # (job 6: the sky is painted under this strip, skies.coast; the 3D cloud banks read as plaster)


def sf_far_paint(arr, f, depth, normals):
    """(job 6) Light on the coast, laid on the ground plan: the fort's island in the sun (the hero takes the light),
    the island's left end and the lighthouse's point in a cloud's shade, faint bands of shade on the open sea. The
    forms lit from the sun at the side first (the normal pass): the bastions' sunward faces, the cliffs' left faces."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.14, ks=0.26)
    # (the value ladder: the hero carries the strongest contrast) a cloud's shade over the headland round the fort, the
    # fort itself in a break of sun: its pale walls against the shaded turf
    arr = skypaint.ground_light(arr, f, shadows=[(150, 420, 300, 200), (1240, 470, 320, 200)], top=150,
                                bottom=1400, shade=0x34463A, sun=0xFFF2D8, ks=0.36, kl=0.2, seed=29, depth=depth)
    # (the review's second round: the pale walls one step over the hill) the headland deep in a cloud's shade, its dark
    # cliff with it, the fort and its glacis lifted in a break of sun: on the plan as built (the fort's block stretched
    # 2.2 x in depth), the shade kept off the fort's footprint, so the light does not have to win the walls back
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    cov = np.clip(depth[..., 3] * 4.0, 0.0, 1.0)
    fx_, fy_ = SF_FORT[0], SF_FORT[1]
    fort = 1.0 - skypaint._smooth(0.75, 1.15, np.sqrt(((X - fx_) / 200.0) ** 2 + ((Y - fy_) / 340.0) ** 2))
    head = 1.0 - skypaint._smooth(0.85, 1.1, np.sqrt(((X - fx_) / 350.0) ** 2 + ((Y - fy_ - 44.0) / 330.0) ** 2))
    land = skypaint._smooth(SF_SEA_Z + 0.5, SF_SEA_Z + 3.0, Z)
    sm = (head * (1.0 - fort) * land * cov * 0.46)[..., None]
    lm = (fort * land * cov * 0.2)[..., None]
    arr = arr.copy()
    arr[..., :3] = arr[..., :3] + (skypaint.rgb(0x2A3A30)[None, None, :] - arr[..., :3]) * sm
    arr[..., :3] = arr[..., :3] + (skypaint.rgb(0xFFF6E2)[None, None, :] - arr[..., :3]) * lm
    return skypaint.ground_light(arr, f, shadows=[(-60, 900, 520, 420), (860, 1000, 480, 380)], top=600, bottom=1400, shade=0x3A5A62, ks=0.12,
                                 seed=30, depth=depth)


sf_far_paint.wants_depth = True
sf_far_paint.wants_normals = True


def sf_mid_paint(arr, f, normals):
    """(job 6) The bank's forms lit from the sun at the side; the battery's dunes on the left and the boat's dunes on the
    right in a cloud's shade, framing the fields and the cottage in the light."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.1, ks=0.24)
    return skypaint.ground_light(arr, f, shadows=[(-120, 0, 420, 0), (1340, 0, 360, 0)], columns=True, ks=0.2, seed=31)


sf_mid_paint.wants_normals = True


def _lighthouse(pt, st, x, y, z):
    """A lighthouse on its rock: a tapering cream tower with two wine bands, a gallery, the lantern room
    and a dark cap. Returns the lamp point."""
    gs, gb = pt.g(SF["stone"], outline=0.4), pt.g(SF["light_band"], outline=0.3)
    cyl(gs, (x, y, z), (x, y, z + 78), 9.0, 6.4, bevel=0.6, segs=18)
    for zb in (z + 26, z + 54):
        cyl(gb, (x, y, zb), (x, y, zb + 7), 9.0 - (zb - z) / 78 * 2.6 + 0.25, 9.0 - (zb + 7 - z) / 78 * 2.6 + 0.25, bevel=0.2, segs=18)
    cyl(pt.g(SF["stone_dk"], outline=0.3), (x, y, z + 77), (x, y, z + 80), 9.4, bevel=0.3, segs=18)
    cyl(pt.g(SF["glass"], finish="gloss", outline=0.3), (x, y, z + 80), (x, y, z + 90), 5.0, bevel=0.2, segs=14)
    pt.g(SF["dark"], outline=0.3).lathe([(0.01, 0), (6.4, 0), (5.4, 2.4), (2.0, 6.0), (0.5, 9.0), (0.01, 9.4)], (x, y, z + 90), (x, y, z + 99.4), segs=14)
    gd = pt.g(SF["dark"], outline=0.0, highlight=False)
    for zz in (z + 14, z + 40, z + 66):
        box(gd, (x, y - 8.6 + (zz - z) / 78 * 2.2, zz), (1.1, 0.5, 2.2), p=4, cuts=1)
    st.light((x, y - 5.4, z + 85), 6)
    st.light((x, y - 8.2, z + 40), 3)
    return (x, y, z + 85)


def sf_far(st, P):
    pt = Parts()
    rnd = random.Random(53)
    # 1. the sea to the horizon, grey-teal (low saturation, A11), with pale crests
    box(pt.g(SF["sea"], finish="gloss", outline=0.0), (600, 900, SF_SEA_Z - 6), (1100, 620, 6), p=6, cuts=2)
    kit.note_water(SF["sea"], ("shipA", "shipB"))          # (job 6: the frigates' lanes are checked against it)
    # (job 6, the review: the sea evenly peppered with one white dash) the sun's glitter: crests of their own lengths
    # gathered in a path under the sun on the left, widening toward the shore; a few stray crests, the rest quiet water
    gw = pt.g(SF["foam"], outline=0.0, highlight=False)
    rg_ = random.Random(5301)
    for i in range(110):                                  # (the old crests' draws, so what is placed after keeps its place)
        rnd.uniform(-260, 1460)
        rnd.uniform(520, 1400)
        rnd.uniform(10, 24)
    for i in range(46):
        y = rg_.uniform(560, 1380)
        x = 240 + rg_.gauss(0.0, 40 + (1400 - y) * 0.16)
        L = rg_.uniform(4, 22) * (1.0 - (y - 520) / 1500)
        gw.capsule((x - L, y, SF_SEA_Z + 0.5), (x + L, y, SF_SEA_Z + 0.5), 1.5, 1.3)
    for i in range(9):
        y = rg_.uniform(600, 1300)
        x = rg_.uniform(500, 1460)
        L = rg_.uniform(5, 12)
        gw.capsule((x - L, y, SF_SEA_Z + 0.5), (x + L, y, SF_SEA_Z + 0.5), 1.4, 1.2)
    gsd = pt.g(SF["sea_dk"], outline=0.0, highlight=False)
    for i in range(30):
        x = rnd.uniform(-260, 1460)
        y = rnd.uniform(600, 1300)
        gsd.blob((x, y, SF_SEA_Z + 0.2), (rnd.uniform(30, 70), 6, 0.3), p=2.4, cuts=2)
    # 2. the land on the left: green clifftops over a sandy bay
    gr, gr2 = pt.g(SF["rock"], outline=0.4), pt.g(SF["rock_dk"], outline=0.4)
    gg, gg2 = pt.g(SF["grass"], outline=0.0), pt.g(SF["grass_dk"], outline=0.0)
    for k, (x, rx, h) in enumerate(((-200, 140, 52), (-30, 120, 44), (120, 90, 30))):
        rock(gr if k % 2 else gr2, (x, 400, SF_SEA_Z + h * 0.45), (rx, 40, h * 0.55), seed=10 + k, jag=0.16, p=2.8)
        kit.hill(gg if k % 2 else gg2, x, 410, SF_SEA_Z + h * 0.7, rx * 1.02, 44, h * 0.42, seed=20 + k, jag=0.04, p=2.6)
    Gl = kit.Ground(gg, gg2)
    for k, (x, y, w, roof, yaw) in enumerate(((-210, 420, 18, SF["tile"], -8), (-176, 430, 14, SF["slate"], -8), (-60, 420, 16, SF["tile"], -8), (40, 426, 14, SF["slate"], -8))):
        # (job 6: each on the clifftop under it; the last stood on a formula, 18 lu down inside its neighbour's hill)
        zz = Gl.at(x, y, SF_SEA_Z + (52, 52, 44, 30)[k] * 1.12 - 6) - 1.0
        kit.timber_house(pt, x, y, zz, w, 10, 8, 0.6, 9, plaster=SF["plaster"], timber=SF["plaster"], roof=roof, base=SF["stone_dk"], dark=SF["dark"],
                         yaw=yaw, jetty=0.0, chimney=None, seed=80 + k, outline=0.3, courses=1)
    gtc, gtc2, gtt = pt.g(SF["poplar"], outline=0.3), pt.g(SF["poplar_dk"], outline=0.3), pt.g(SF["wood"], outline=0.0)
    # (job 6, the review's rule 4: trees by species, no ball crowns) the clifftops' trees as the coast's own: umbrella
    # pines in loose groups, a cypress by each pair of houses, each on the ground under it (they stood on a formula)
    for k in range(12):
        x = rnd.uniform(-250, 160)
        y, h, r = 440 + rnd.uniform(-10, 10), rnd.uniform(16, 22), rnd.uniform(6, 8)
        zz = Gl.z(x, y)
        if zz is None:
            continue
        if k in (2, 7, 10):
            kit.cypress(gtc2, gtt, x, y, h * 1.25, r * 0.42, seed=850 + k, z=zz - 0.8)
        else:
            kit.tree(gtt, gtc if k % 2 else gtc2, gtc2 if k % 2 else gtc, x, y, zz - 0.8, h * 1.1, preset="stone_pine", seed=850 + k,
                     lean=(k % 3 - 1) * 0.06, width=0.9 + (k % 4) * 0.08)
    gdn = pt.g(SF["dune"], outline=0.0)
    gdn.blob((250, 380, SF_SEA_Z), (120, 30, 7), p=2.4, cuts=3)
    # (job 6, the review and the audit: the star fort small and pale on a flat island; its star must read from the game's
    # low camera) the headland and the fort built at 1.1 x their size with their plan stretched 2.2 x in depth (the
    # orthographic camera at 8 degrees foreshortens a plan to a seventh of its depth), the walls' heights kept: the
    # bastions' points, the ditch and the glacis now read as a star
    fx, fy, fz, fh, frb = SF_FORT
    wins = []

    def _fort_block(tp):
        gr, gr2 = tp.g(SF["rock"], outline=0.4), tp.g(SF["rock_dk"], outline=0.4)
        # 3. the fort's headland: a green plateau with cliffs to the sea, surf at their foot, a gentle glacis
        # round the fort, a quay with boats below it
        # (job 6, the value ladder: the pale fort on a pale headland had no contrast) the headland's turf a deeper green
        kit.hill(tp.g(0x6A8656, outline=0.0), fx, fy + 20, SF_SEA_Z, 300, 130, fz + 6 - SF_SEA_Z, seed=40, jag=0.03, p=3.4)
        yfront = lambda x: fy + 20 - 130 * (1 - min(1.0, abs((x - fx) / 300)) ** 3.4) ** (1 / 3.4)  # noqa: E731
        for L, (zc, rz, half) in enumerate(((SF_SEA_Z + 12, 16, 300), (SF_SEA_Z + 34, 15, 280), (SF_SEA_Z + 54, 10, 250))):
            n = max(3, int(half / 30))
            for k in range(n):
                x = fx - half + (k + 0.5) * 2 * half / n + rnd.uniform(-10, 10)
                sz = (half / n + rnd.uniform(8, 16), 26, rz * rnd.uniform(0.7, 1.25))
                # (job 6) the flanks only, where the headland comes down to the sea: the front is a cliff of beds now
                if L == 0 and x - fx < -200:
                    rock(gr if k % 3 else gr2, (x, yfront(x) + 10, zc + rnd.uniform(-5, 5)), sz, seed=30 + k, jag=0.28, p=2.4)
                else:
                    rnd.uniform(-5, 5)
        # (job 6, the review: the headland's front was rows of grey pillows) a limestone sea cliff: beds of their own
        # thicknesses stepping in and out, jointed into blocks, the lower beds running further along than the upper (the
        # cliff steps down toward the flanks), a turf lip over the top, fallen blocks and a white foam line at its foot
        # (job 6, the review's second round: the pale fort one value step over its hill, the headland one smooth dome) the
        # cliff of dark beds risen to the glacis's foot and wrapped round the seaward end, so the pale star stands on a
        # dark mass, as the cove's fort on its basalt
        rc = (0x4A463F, 0x575249, 0x403C36)
        line = lambda h0, h1: [(x, yfront(x)) for x in np.linspace(fx - h0, fx + h1, max(3, int((h0 + h1) / 12)))]  # noqa: E731
        # (the mid bank hides the headland's foot at the game's framing: the beds rise above it now, the green slope
        # above them to the glacis; no turf lip, which read as a flat table across the slope)
        z1 = kit.strata_cliff(tp, rc, line(222, 286), 34, SF_SEA_Z - 2, [(16, 3.4), (12, 1.4), (14, 2.6), (10, 1.2)], seed=401, outline=0.4)
        kit.strata_cliff(tp, rc[1:] + rc[:1], line(196, 262), 30, z1, [(10, 3.0)], seed=402, outline=0.4)
        zt_ = z1 + 10.0
        for k, (x, w_, d_) in enumerate(((fx - 168, 9, 6), (fx - 92, 6, 5), (fx - 20, 11, 7), (fx + 64, 7, 5), (fx + 140, 10, 6), (fx + 196, 6, 4))):
            kit.faceted_box(tp, SF["rock_dk"], (x, yfront(x) - 9 - k % 2 * 4, SF_SEA_Z + 1.6), (w_, d_, 3.6 + k % 3), yaw=17 * (k % 3 - 1), outline=0.4)
        gsf = tp.g(SF["foam"], outline=0.0, highlight=False)
        for k in range(26):
            x = fx - 300 + k * 24 + rnd.uniform(-6, 6)
            gsf.blob((x, yfront(x) - (8 if -222 < x - fx < 286 else -4), SF_SEA_Z + 1.0), (rnd.uniform(9, 16), 3.0, 1.4), p=2.2, cuts=2)
        # the glacis (job 6: its depth held to the plateau; built 2.2 x deeper, its front rim stood out over the headland's
        # slope as a flat shelf)
        kit.hill(tp.g(SF["grass_dk"], outline=0.0), fx, fy, fz - 12, frb * 1.6, 80.0, 13, seed=41, jag=0.03, p=2.8)
        ditch = kit.star_outline(fx, fy, frb * 1.24, yaw=-8.0, front=-45.0)
        kit.plate(tp.g(SF["stone_dk"], outline=0.3), kit.star_outline(fx, fy, frb * 1.3, yaw=-8.0, front=-45.0), fz - 9, fz + 1.4)
        kit.plate(tp.g(SF["sea_dk"], finish="gloss", outline=0.0), ditch, fz - 9, fz + 1.8)
        box(tp.g(SF["stone_dk"], outline=0.3), (fx - 236, 330, SF_SEA_Z + 4), (30, 8, 5), p=6, cuts=1, rot=(0, 0, 8))
        # 4. the star fort (the signature)
        # (world wave B: more contrast, a darker plinth and slate under a firmer outline round the pale walls)
        out = kit.star_fort(tp, fx, fy, fz, fh, frb, yaw=-8.0, stone=SF["stone"], stone_dk=0xAEA286, cord=SF["cord"], grass=SF["grass_lt"], gun=21.0,
                            roof=0x5C5860, roof2=SF["tile"], dark=SF["dark"], outline=0.55)
        for w in out["windows"]:
            wins.append(w)
        # (job 6, the review's second round: the hill one smooth dome) the way up: a track from the quay climbs the
        # cliff's face on a ramp of dressed blocks, then winds up the slope and the glacis to the ravelin before the gate;
        # low outcrops and rough patches break the slope
        Gh = kit.Ground(tp.g(0x6A8656, outline=0.0), tp.g(SF["grass_dk"], outline=0.0))
        gx_, gy_, _ = out["gate"]
        pts_ = [(fx - 166, yfront(fx - 166) + 9), (fx - 150, yfront(fx - 150) + 30), (fx - 112, yfront(fx - 112) + 46),
                (gx_ - 40, gy_ - frb * 0.95), (gx_ - 10, gy_ - frb * 0.7)]
        trk = [(x_, y_, i / (len(pts_) - 1)) for i, (x_, y_) in enumerate(pts_)]
        kit._ribbon(tp.g(0xB8AC8A, outline=0.0, highlight=False), trk, lambda u: 6.0 - 1.5 * u,
                    lambda x_, y_: max(Gh.at(x_, y_, zt_), zt_ if y_ < yfront(x_) + 28 else -1e9), lift=0.5)
        x0_, x1_ = fx - 214, fx - 166
        gramp, gpar = tp.g(0x8E8676, outline=0.3), tp.g(0x6E685C, outline=0.3)
        n_ = 14
        for i in range(n_ + 1):
            t = i / n_
            xr = x0_ + (x1_ - x0_) * t
            box(gramp, (xr, yfront(xr) - 7.5, SF_SEA_Z + 4 + (zt_ - 1.5 - SF_SEA_Z - 4) * t), (2.6, 4.2, 1.6), p=6, cuts=1)
            gpar.capsule((xr - 2.6, yfront(xr) - 10.6, SF_SEA_Z + 7.4 + (zt_ - 1.5 - SF_SEA_Z - 4) * t),
                         (xr + 2.6, yfront(xr + 2.6) - 10.6, SF_SEA_Z + 7.4 + (zt_ - 1.5 - SF_SEA_Z - 4) * min(1.0, t + 2.6 / (x1_ - x0_))), 0.7)
        rb_ = random.Random(4471)
        # (the round-2 check at 1x: a dark patch round a small rock read as a hole in the turf) pale rock breaking through
        # the turf in low outcrops of a few blocks each, a little scree below, the turf round them only a shade darker
        gol2 = tp.g(mixc(SF["grass_dk"], SF["dark"], 0.1), outline=0.0, highlight=False)
        gsc = tp.g(SF["rock"], outline=0.2)
        for k, (ox, oy) in enumerate(((-190, 40), (-70, 58), (150, 44), (205, 40), (238, 62), (96, 70), (-150, 72))):
            xo, yo = fx + ox, yfront(fx + ox) + oy
            zo = Gh.z(xo, yo)
            if zo is None:
                continue
            # (the review's third round: stuck-on lumps) seated half in the turf, a contact shadow on the downhill side
            kit._drape(gol2, xo + 2, yo - 3.5, rb_.uniform(9, 13), rb_.uniform(4, 6), lambda x_, y_: Gh.z(x_, y_), lift=0.3)
            for j in range(rb_.choice((2, 3))):
                xj, yj = xo + rb_.uniform(-6, 6), yo + rb_.uniform(-2, 2)
                zj = Gh.at(xj, yj, zo)
                hz_ = rb_.uniform(2.2, 4.0)
                kit.faceted_box(tp, SF["rock"] if j % 2 == 0 else 0xBDB5A2, (xj, yj, zj + hz_ * 0.15), (rb_.uniform(3.5, 6.5), rb_.uniform(2.5, 4), hz_),
                                yaw=rb_.uniform(-30, 30), taper=0.7, outline=0.3)
            for j in range(4):                            # scree spilling below it
                xj, yj = xo + rb_.uniform(-8, 8), yo - rb_.uniform(4, 10)
                zj = Gh.z(xj, yj)
                if zj is not None:
                    gsc.blob((xj, yj, zj + 0.4), (rb_.uniform(0.8, 1.6), 0.8, 0.6), p=2.2, cuts=1)
        # cannon on the front bastions
        gi = tp.g(SF["iron"], outline=0.3)
        inner = kit.star_outline(fx, fy, frb * 0.86, yaw=-8.0, front=-45.0)
        for k in (0, 3):
            for idx in (1, 3):
                tx, ty = inner[k * 5 + idx]
                gi.capsule((tx, ty, fz + fh + 3.2), (tx + (tx - fx) * 0.1, ty + (ty - fy) * 0.1 - 1, fz + fh + 3.6), 1.4, 1.0)
    kit.scaled_xyz(pt, SF_FS, (fx, fy, SF_SEA_Z), _fort_block)
    for w in wins:
        st.light(_sf_fs(w), 3)
    # 5. the right: cliffs and the lighthouse on its rock
    lx, ly, lz = SF_LIGHT
    for k, (x, rx, h) in enumerate(((1060, 110, 40), (1190, 90, 56), (1330, 140, 62), (1460, 120, 50))):
        rock(gr if k % 2 else gr2, (x, 480, SF_SEA_Z + h * 0.5), (rx, 44, h * 0.6), seed=50 + k, jag=0.18, p=2.8)
        kit.hill(gg if k % 2 else gg2, x, 490, SF_SEA_Z + h * 0.82, rx * 1.02, 46, h * 0.34, seed=60 + k, jag=0.04, p=2.6)
    lamp = _lighthouse(pt, st, lx, ly, lz)
    # (job 6: the HUD fit guard) the star fort is the landmark
    st.mark("star fort", "landmark", _sf_fs((fx - frb - 20, fy - frb, fz)), _sf_fs((fx + frb + 20, fy + 20, fz + fh + 64)))
    del lamp
    # the keeper's cottage (job 6: turned a little, so its gable end shows the roof's pitch; the roof in three values)
    box(pt.g(SF["plaster"], outline=0.3), (lx + 18, ly + 4, lz + 5), (8, 6, 5), p=7, cuts=2, rot=(0, 0, -12))
    kit.roof3(pt, SF["tile"], lx + 18, ly + 4, lz + 10, 16, 12, 6, kind="gable", yaw=-12, oh=1.4, courses=1, outline=0.3)
    # a frigate at anchor in the bay, its sails furled, and two fishing boats (the two frigates in the roads beyond the
    # fort ride at anchor as sprites)
    fauna.frigate(size=1.0, hull="#52443A", furled=True)(kit.StaticRig(pt, (110, 800, SF_SEA_Z), s=1.0, flip=True))   # (job 6: clear of the deeper headland)
    fauna.sloop(size=0.5, hull="#6A5642")(kit.StaticRig(pt, (60, 560, SF_SEA_Z), s=1.0))
    fauna.rowboat(hull="#6A5642", inner="#4A3B2E")(kit.StaticRig(pt, (330, 160, SF_SEA_Z - 1), s=1.4))
    # rocks in the water, a buoy
    for i, (x, s_) in enumerate(((200, 1.0), (760, 0.7), (960, 1.0), (1050, 0.6))):
        rock(gr2, (x, 360 + i * 10, SF_SEA_Z), (14 * s_, 10, 9 * s_), seed=70 + i, jag=0.25)
    pt.flush(st)


def _stone_pine(pt, x, y, z, h, seed=0):
    """(job 6, the review's third round) A stone pine (Pinus pinea) at a near frame: a tall bare trunk with a slight
    lean, forking at two thirds into four or five upturned limbs that fan out to one level (the candelabra); on them a
    broad, flat-topped umbrella built of needle tufts (small jagged lumps), dense in its middle, thinning and broken at
    its rim so the sky shows between the outer tufts; a dark band only under the canopy, its top a lit mid green."""
    rnd = random.Random(seed)
    gt = pt.g(SF["wood"], outline=0.5)
    lit, mid_, dk_ = mixc(SF["poplar"], SF["grass_lt"], 0.4), SF["poplar"], mixc(SF["poplar_dk"], SF["dark"], 0.3)
    g1, g2 = pt.g(lit, outline=0.35), pt.g(mid_, outline=0.35)
    zf = z + h * 0.6
    top = (x + h * 0.03, y, zf)
    gt.capsule((x, y, z), top, h * 0.034, h * 0.024)
    # (job 6, the review's fourth look: on phone R the umbrella's top sat on the horizon line, a tangent, while on desktop
    # the horizon crossed it) a deeper canopy, a little lower: the horizon runs through it on every frame
    zc = z + h * 0.815                                   # the canopy's underside
    tips = []
    for k in range(5):
        a = math.radians(-58 + 29 * k + rnd.uniform(-6, 6))
        L = h * rnd.uniform(0.3, 0.38)
        tip = (top[0] + math.sin(a) * L, y + rnd.uniform(-3, 3), zc + rnd.uniform(-2, 2))
        gt.capsule(top, tip, h * 0.018, h * 0.01)
        tips.append(tip)
    rx, ry = h * 0.52, h * 0.16                          # the umbrella's plan
    pt.g(dk_, outline=0.0, highlight=False).blob((x + h * 0.02, y + 1, zc + 1.0), (rx * 0.86, ry * 0.86, h * 0.022), p=2.4, cuts=2)
    rock(g2, (x + h * 0.02, y + 1, zc + h * 0.05), (rx * 0.7, ry * 0.75, h * 0.055), seed=seed + 3, jag=0.18, p=2.3)
    n = 0
    while n < 34:                                        # the tufts: dense in the middle, broken at the rim
        u, v = rnd.uniform(-1, 1), rnd.uniform(-1, 1)
        r2 = u * u + v * v
        if r2 > 1.0:
            continue
        n += 1
        if r2 > 0.62 and rnd.random() < 0.45:
            continue                                      # (the sky between the outer tufts)
        cx, cy = x + h * 0.02 + u * rx, y + v * ry
        cz = zc + h * 0.04 + (1.0 - r2) * h * 0.05 + rnd.uniform(-1.5, 1.5)
        w = h * rnd.uniform(0.07, 0.1) * (1.0 - 0.3 * r2)
        rock(g1 if (v < 0.2 and rnd.random() < 0.7) else g2, (cx, cy, cz), (w, w * 0.7, h * rnd.uniform(0.032, 0.044)), seed=seed * 31 + n, jag=0.34, p=2.0)
    return (x, y, zc + h * 0.134)


def _sf_dune(x, y):
    """(job 6) Where the Star Fort's bank is dune: 1 on the sand, 0 on the grass. The edges run ragged across the depth
    (the audit: sand and grass butted in a straight seam), with blown-out sandy patches in the grass beside them."""
    xl = -70.0 + 22.0 * math.sin(y * 0.071 + 0.9) + 9.0 * math.sin(y * 0.19 + 2.0)
    xr = 1130.0 + 20.0 * math.sin(y * 0.066 + 2.6) + 8.0 * math.sin(y * 0.21)
    if x < xl or x > xr:
        return 1
    near = min(x - xl, xr - x)
    if near < 70.0 and math.sin(x * 0.13 + y * 0.4) * math.sin(x * 0.07 - y * 0.21) > 0.55 + near / 200.0:
        return 1
    return 0


def _sf_bank_z(x, y):
    """(job 6) The Star Fort's bank: one continuous surface rolling a little along the fields, its front falling away to
    the lane, the dunes rising inward from their ragged edges."""
    z = 41.0 + 1.6 * math.sin(x * 0.011 + 0.6) + 1.0 * math.sin(x * 0.031 + 2.3) - max(0.0, 26.0 - y) * 0.42
    xl = -70.0 + 22.0 * math.sin(y * 0.071 + 0.9) + 9.0 * math.sin(y * 0.19 + 2.0)
    xr = 1130.0 + 20.0 * math.sin(y * 0.066 + 2.6) + 8.0 * math.sin(y * 0.21)
    w = max(min(1.0, max(0.0, (xl - x) / 60.0)), min(1.0, max(0.0, (x - xr) / 60.0)))
    w = w * w * (3.0 - 2.0 * w)
    return z + w * (5.0 + 4.0 * math.sin(x * 0.045 + y * 0.03)) * min(1.0, max(0.0, (y - 4.0) / 40.0))


def _marram(g, x, y, z, h, seed):
    """A tuft of marram grass: stiff tapering blades fanned from one root, leaning with the sea wind (to the right)."""
    r = random.Random(seed)
    n = r.randint(5, 8)
    for i in range(n):
        a = -0.85 + 1.7 * (i + r.uniform(-0.3, 0.3)) / (n - 1) + 0.25
        L = h * r.uniform(0.55, 1.0)
        g.capsule((x + r.uniform(-1.2, 1.2), y + r.uniform(-1.5, 1.5), z - 1.0), (x + math.sin(a) * L * 0.6, y + r.uniform(-2, 2), z + math.cos(a) * L),
                  0.95, 0.25)


def sf_mid(st, P):
    pt = Parts()
    # the bank (job 6: one continuous bank in place of fifteen cushions side by side, which read as clones with a seam at
    # every join; the dunes at its ends run into the grass along a ragged edge, not a straight seam)
    g, gd_ = pt.g(SF["grass"], outline=0.0), pt.g(SF["dune"], outline=0.0)
    kit.terrain_split((g, gd_), -320, 1520, -20, 150, _sf_bank_z, _sf_dune, step_x=3.0, step_y=4.0, skirt=60.0)
    G = kit.Ground(g, gd_)
    gz = lambda x, y: G.at(x, y, 40.0)  # noqa: E731
    # marram in tufts on the dunes, in clumps with bare sand between (they were round beads at random heights)
    gm = pt.g(SF["marram"], finish="hair", outline=0.3)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 24, 140, 150, seed=5901, clusters=26, gap=7, spread=30)):
        if _sf_dune(x, y) and -250 < x < 1450:
            _marram(gm, x, y, gz(x, y), random.Random(5900 + i).uniform(8.0, 13.0), 5900 + i)
    # (job 6) the field's crop in rows: long ridges along the field, unbroken but for the cart track, in place of beads at
    # 9 lu steps
    gc1, gc2 = pt.g(SF["crop"], outline=0.3), pt.g(SF["crop2"], outline=0.3)
    for r in range(5):
        y = 92 + r * 7 + (r % 2) * 1.2
        for (xa, xb) in ((178 + r * 5, 330 - r * 2), (346 + r * 3, 498 - r * 4)):
            xs = [xa + (xb - xa) * t / 8 for t in range(9)]
            for x0, x1 in zip(xs, xs[1:]):
                (gc1 if r % 2 else gc2).capsule((x0, y + math.sin(x0 * 0.05) * 0.8, gz(x0, y) + 1.4), (x1, y + math.sin(x1 * 0.05) * 0.8, gz(x1, y) + 1.4),
                                                2.6, 2.6)
    # stooks in the harvested strip, a few sheep grazing, a low stone wall along the track (job 6: each where it stands,
    # of its own size, not pairs at even steps)
    # (job 6, the review's second round: seven stooks in one line at even steps read as beads) stooks set up across the
    # stubble in three loose rows, each at its own spacing and size, some leaning, a gap where the cart turned
    gst, gst2 = pt.g(SF["crop"], outline=0.4), pt.g(mixc(SF["crop"], SF["wood_lt"], 0.25), outline=0.4)
    rs_ = random.Random(7120)
    for row, (y0, xa, xb) in enumerate(((66.0, 196.0, 452.0), (75.0, 214.0, 470.0), (84.0, 190.0, 430.0))):
        x = xa + rs_.uniform(0, 18)
        while x < xb:
            if not 300 < x < 336:
                y = y0 + rs_.uniform(-2.5, 2.5)
                s_ = rs_.uniform(0.82, 1.12)
                hs = rs_.uniform(0.72, 1.3)                   # (the review's third round: one cone at 1x) heights and girths
                zz = gz(x, y) - 0.5
                lean = rs_.uniform(-3.6, 3.6) if rs_.random() < 0.5 else rs_.uniform(-0.8, 0.8)
                (gst if rs_.random() < 0.6 else gst2).lathe([(0.01, 0), (5.6 * s_, 0), (4.6 * s_, 5 * s_ * hs), (1.6 * s_, 11 * s_ * hs), (0.01, 12 * s_ * hs)],
                                                           (x, y, zz), (x + lean, y, zz + 12 * s_ * hs), segs=10)
            x += rs_.uniform(22, 46)
    for (x, y, a) in ((268, 70, 12), (388, 81, -20), (448, 68, 30)):   # a few fallen over in the stubble
        zz = gz(x, y) + 2.4
        gst2.lathe([(0.01, 0), (4.6, 0), (4.0, 4.4), (1.4, 9.6), (0.01, 10.4)], (x, y, zz), (x + 10.4 * math.cos(math.radians(a)), y + 3.0 * math.sin(math.radians(a)), zz + 1.2), segs=10)
    gwl, gwh = pt.g(SF["plaster"], outline=0.4), pt.g(SF["dark"], outline=0.0)
    for k, (x, y, face) in enumerate(((104, 60, 1), (131, 66, -1), (176, 58, 1), (468, 64, -1))):
        zz = gz(x, y)
        gwl.blob((x, y, zz + 4.6), (6.4, 4.0, 4.0), p=2.2)
        gwh.sphere((x + face * 6.8, y - 1, zz + 5.2 - (k % 2) * 1.6), 2.0)
    # (job 6, the review's second round: the wall's separate rounded stones read as a row of pebbles) one continuous dry-
    # stone wall following the ground, its top uneven, its foot in shade, a few dark joints in its face
    gwa, gwc = pt.g(SF["stone_dk"], outline=0.5), pt.g(mixc(SF["stone_dk"], SF["dark"], 0.35), outline=0.3)
    kit.hedge(gwa, pt.g(mixc(SF["grass_dk"], SF["dark"], 0.3), outline=0.0, highlight=False), 90, 520, 52, gz, h=6.0, seed=6, depth=5.0, tall=False)
    rw_ = random.Random(61)
    for k in range(16):
        xj = rw_.uniform(96, 514)
        gwc.slab([(xj, gz(xj, 52) + 1.0), (xj + 0.7, gz(xj, 52) + 1.0), (xj + 0.7, gz(xj, 52) + 3.6), (xj, gz(xj, 52) + 3.6)], 49.1, 0.5)
    # 1. the coastal battery on the dunes (x -220..60): an earthwork with gabions, a cannon, shot
    ge, gwk = pt.g(SF["grass_dk"], outline=0.5), pt.g(SF["wicker"], outline=0.5)
    rock(ge, (-90, 92, gz(-90, 92) - 1.0), (90, 26, 14), seed=91, jag=0.06, p=2.6)
    # (job 6) the gabions of their own girths and heights, set close as a parapet is, one leaning, a gap where the gun
    # stands (they were nine clones at 18 lu steps)
    rg = random.Random(911)
    xg = -178.0
    while xg < -24.0:
        r_, h_ = rg.uniform(5.6, 6.8), rg.uniform(13.0, 17.0)
        lean = rg.uniform(-1.0, 1.0) + (2.6 if -130 < xg < -116 else 0.0)
        if not -72.0 < xg < -46.0:
            zg = gz(xg, 74) - 2.0
            cyl(gwk, (xg, 74, zg), (xg + lean, 74, zg + h_), r_, bevel=0.6, segs=12)
            gwk.lathe([(0.01, 0), (r_ + 0.2, 0), (0.01, 1.0)], (xg + lean, 74, zg + h_), (xg + lean, 74, zg + h_ + 1), segs=12)
        xg += r_ * 2.0 + rg.uniform(-0.6, 2.4)
    gi, gwo = pt.g(SF["iron"], outline=0.5), pt.g(SF["wood"], outline=0.5)
    zc = gz(-60, 56) - 40.0
    box(gwo, (-60, 60, 44 + zc), (12, 6, 4), p=5, cuts=1)
    for dx in (-8, 8):
        cyl(gwo, (-60 + dx, 52.6, 41 + zc), (-60 + dx, 51, 41 + zc), 4.6, bevel=0.4, segs=14)
    gi.capsule((-74, 58, 47 + zc), (-34, 58, 51 + zc), 3.4, 2.4)
    gi.sphere((-75, 58, 47 + zc), 3.0)
    gb = pt.g(SF["iron"], outline=0.3)
    zs = gz(-105, 50) - 40.0
    for k, (dx, dz) in enumerate(((0, 0), (5, 0), (10, 0), (2.5, 4), (7.5, 4), (5, 8))):
        gb.sphere((-110 + dx, 50, 40 + dz + 2 + zs), 2.4)
    st.light((-24, 54, 50 + zc), 4)
    # 2. the powder magazine (x 540-620): a stocky stone store with heavy buttresses, a steep stone-slab
    # roof, a green iron-bound door, a lightning rod, its own low wall, powder kegs by the door
    gs, gs2 = pt.g(SF["stone"], outline=0.5), pt.g(SF["stone_dk"], outline=0.5)
    mx, my, yaw = 584.0, 100.0, -14.0
    m0 = gz(mx, my) - 1.0
    box(gs, (mx, my, m0 + 13), (28, 16, 13), p=7, cuts=2, rot=(0, 0, yaw))
    for lx in (-28, -9.5, 9.5, 28):
        bx, by = kit._at(mx, my, lx, -17.5, yaw)
        box(gs2, (bx, by, m0 + 8), (3.0, 3.6, 8), p=5, cuts=1, rot=(0, 0, yaw), taper=(1.25, 0.7))
    # (job 6, the review: a one-value lid; the gable walls were boxes whose corners stood out over the roof's slopes) the
    # stone-slab roof in three values with its courses, the gable walls triangles a hand over the roof's pitch
    kit.roof3(pt, 0x8E8678, mx, my, m0 + 25.6, 58, 34, 20, kind="gable", yaw=yaw, oh=1.6, courses=3, outline=0.5)   # (a grey slab roof: no pale rival to the fort)
    ex, ey = kit._at(mx, my, 0, 0, yaw)
    for lx in (-30, 30):
        gx_, gy_ = kit._at(mx, my, lx, 0, yaw)
        gs.slab([(gx_ - 18.6, m0 + 25.2), (gx_ + 18.6, m0 + 25.2), (gx_ + 1.4, m0 + 47.0), (gx_ - 1.4, m0 + 47.0)], gy_, 3.2, rot=(0, 0, 90 + yaw),
                origin=(gx_, gy_, 0))
    dx_, dy_ = kit._at(mx, my, -2, -16.6, yaw)
    box(pt.g(SF["green"], outline=0.4), (dx_, dy_, m0 + 8), (5.4, 0.6, 8), p=4, cuts=1, rot=(0, 0, yaw))
    for dz in (3, 8, 13):
        box(pt.g(SF["iron"], outline=0.0), (dx_, dy_ - 0.6, m0 + dz), (5.6, 0.3, 0.5), p=4, cuts=1, rot=(0, 0, yaw))
    pt.g(SF["iron"], outline=0.3).capsule((ex + 18, ey + 4, m0 + 40), (ex + 18, ey + 4, m0 + 62), 0.6)
    st.light((dx_ + 8, dy_ - 0.6, m0 + 22), 4)
    kit.wall_on(gs2, G, 534, 640, 70, h=8, seed=4, block=8)
    for k, (x, y) in enumerate(((612, 62), (624, 68), (618, 56))):
        zk = gz(x, y) - 1.5 + (8.0 if k == 2 else 0.0)
        cyl(gwo, (x, y, zk), (x, y, zk + 8), 4.0, 4.6, bevel=0.8, segs=14)
        cyl(pt.g(SF["iron"], outline=0.0), (x, y, zk + 3), (x, y, zk + 4.2), 4.7, bevel=0.2, segs=14)
    # 3. poplars, and the cottage with green shutters and a smoking chimney (x 760-860)
    gp, gp2, gt = pt.g(SF["poplar"], outline=0.5), pt.g(SF["poplar_dk"], outline=0.5), pt.g(SF["wood"], outline=0.4)
    # (job 5: a pair, a lone one and a tall pair on the left, in place of eight poplars in two even rows of three)
    # (job 6: the pair moved from x 664/690, where the camera's pan at the right base put it in front of the fort, to the
    # track's left end: the middle of the bank stays low, so the fort behind it stands clear at every pan)
    for k, (x, y, h) in enumerate(((112, 110, 166), (138, 120, 128), (1186, 116, 176), (-236, 120, 130), (-210, 112, 104))):
        kit.cypress(gp if k % 2 else gp2, gt, x, y, h, h * 0.13, seed=1300 + k, z=gz(x, y) - 3.0)
    # (job 6: the HUD fit guard) the near pieces composed beside the fort
    for (name, lo, hi) in (("cypress pair", (98, 104, 38), (152, 126, 38 + 170)), ("cottage", (770, 80, 40), (830, 112, 100)),
                           ("stone pine", (1236, 26, 38), (1424, 62, 214)), ("cypress R", (1172, 110, 38), (1200, 122, 38 + 180)),
                           ("magazine", (536, 60, 38), (624, 100, 96))):
        st.mark(name, "near", lo, hi)
    # the near piece (job 5): a stone pine at the bank's front, right of the cottage, a tall bare trunk forking under a flat
    # umbrella crown (the right frame of the phone's view); (job 6) a third limb into the crown's middle, every pad on a limb
    # (job 6, the review's second round: three flat pads on a Y read as stacked plates, the frame's strongest shape; the
    # third: five smooth lens pads, and its crown over the anchored frigates' berth at phone M and on desktop) a stone
    # pine on the right dunes, clear of the frigates at every pan: a tall bare trunk forking into upturned limbs (the
    # candelabra), a broad flat-topped umbrella of needle tufts, dense in the middle and broken at the rim with sky
    # between them, the dark value only under it, its top a lit mid green
    _stone_pine(pt, 1330, 46, gz(1330, 46) - 4.0, 176, seed=1401)
    zh = gz(800, 96) - 0.6
    win, chim = kit.timber_house(pt, 800, 96, zh, 46, 24, 18, 14, 22, plaster=SF["plaster"], timber=SF["plaster"], roof=SF["tile"],
                                 base=SF["stone_dk"], dark=SF["dark"], yaw=-14, jetty=0.0, chimney=SF["stone_dk"], seed=5, courses=2)
    for lx in (-12, 12):
        sx, sy = kit._at(800, 96, lx, -12.6, -14)
        for side in (-1, 1):
            px_, py_ = kit._at(sx, sy, side * 4.4, 0, -14)
            box(pt.g(SF["green"], outline=0.3), (px_, py_, zh + 18 + 7.7), (1.3, 0.5, 2.8), p=4, cuts=1, rot=(0, 0, -14))
    st.light(win, 5)
    st.light((790, 70, zh + 8), 4)
    st.amb("emit", "bd.puff", chim, rate=0.6, speed=10, scale=1.0, tint=0xE4E2DC, alpha=0.4, life=2800, drift=7)
    gfe = pt.g(SF["wood"], outline=0.3)
    posts = list(range(740, 900, 16))
    for x in posts:
        gfe.capsule((x, 60, gz(x, 60) - 2.0), (x, 60, gz(x, 60) + 10.0), 0.9)
    for x0, x1 in zip(posts, posts[1:]):
        gfe.capsule((x0, 60, gz(x0, 60) + 7.0), (x1, 60, gz(x1, 60) + 7.0), 0.7)
    # 4. nets drying on poles and a boat pulled up on the right dunes
    zn = gz(1080, 80) - 40.0                               # (job 6: left of the right cypress; the stone pine stands here now)
    for x in (1040, 1080, 1120):
        gfe.capsule((x, 80, gz(x, 80) - 2.0), (x, 80, 70 + zn), 1.0)
    # (the round-3 check: two flat panels on poles read as a signboard) the nets hang from a line between the poles in
    # sagging folds, their lower edges uneven, a paler hemp colour
    gn = pt.g(mixc(SF["wood_lt"], SF["dune"], 0.45), outline=0.3)
    for (xa_, xb_, za, zb) in ((1040, 1080, 68, 66), (1080, 1120, 66, 69)):
        top_ = [(xa_ + (xb_ - xa_) * t, za + (zb - za) * t - 3.0 * math.sin(math.pi * t) + zn) for t in (0, 0.25, 0.5, 0.75, 1)]
        bot_ = [(xa_ + (xb_ - xa_) * t, za - 12 + (zb - za) * t - 7.5 * math.sin(math.pi * t) - (1.6 if j % 2 else 0.0) + zn)
                for j, t in enumerate((1, 0.8, 0.6, 0.4, 0.2, 0))]
        gn.slab(top_ + bot_, 79, 0.6)
    fauna.rowboat(hull="#6A5642", inner="#4A3B2E")(kit.StaticRig(pt, (1330, 56, gz(1330, 56) - 1.0), s=2.2))
    # hedges along the field edges (job 6: each one continuous mass with an uneven top, of overlapping long lobes of
    # their own lengths, in place of a row of round beads at even steps; the houses in the far hamlet share the fort's
    # grid, -8 degrees, as a street does)
    # (job 6, the review: lobes and clumps in a line still read as pills and beads) each hedge one band: a flat-sided
    # mass whose top edge wanders and breaks (a taller bush standing out of it here and there), its foot in shade, a
    # field gate's gap in the longer ones
    gh, gh2 = pt.g(SF["hedge"], outline=0.4), pt.g(mixc(SF["grass_dk"], SF["dark"], 0.25), outline=0.0, highlight=False)
    rh = random.Random(5931)
    for hk, (x0, x1, y) in enumerate(((60, 200, 134), (260, 420, 140), (700, 860, 136), (1000, 1120, 138))):
        gate = x0 + (x1 - x0) * rh.uniform(0.3, 0.7) if x1 - x0 > 140 else None
        runs = [(x0, gate - 5), (gate + 5, x1)] if gate is not None else [(x0, x1)]
        for (ra, rb) in runs:
            n = max(3, int((rb - ra) / 3.0))
            xs = [ra + (rb - ra) * i / n for i in range(n + 1)]
            ph, tall = rh.uniform(0, 6.28), rh.uniform(ra + 10, rb - 10)
            top = [gz(x, y) - 1.0 + 8.0 + 1.6 * math.sin(x * 0.21 + ph) + 1.0 * math.sin(x * 0.53 + ph * 2) + 5.0 * max(0.0, 1.0 - abs(x - tall) / 7.0)
                   for x in xs]
            top[0] -= 2.4
            top[-1] -= 2.4
            pts = [(xs[0], gz(xs[0], y) - 3.0), (xs[-1], gz(xs[-1], y) - 3.0)] + [(x, z) for x, z in zip(reversed(xs), reversed(top))]
            gh.slab(pts, y, 7.0)
            foot = [(xs[0], gz(xs[0], y) - 3.0), (xs[-1], gz(xs[-1], y) - 3.0)] + [(x, gz(x, y) + 2.2) for x in reversed(xs)]
            gh2.slab(foot, y - 3.6, 0.6)                   # the shade at its foot
    pt.flush(st)


def sf_props():
    fx, fy, fz, fh, frb = SF_FORT
    sc = frb / 72.0
    flag_foot = kit._at(fx, fy, 30 * sc, 4 * sc, -8.0)
    zi = fz + fh + 1.6
    fl = _scr(_sf_fs((flag_foot[0], flag_foot[1], zi)), SF_FAR_E)       # (job 6: on the stretched fort's block)
    a_y = _scr((0, SF_SHIP_A, SF_SEA_Z), SF_FAR_E)[1]
    b_y = _scr((0, SF_SHIP_B, SF_SEA_Z), SF_FAR_E)[1]
    sl = _scr((SF_SLOOP[0], SF_SLOOP[1], SF_SEA_Z), SF_FAR_E)
    gull = fauna.bird_v(body="#EEEAE2", wing="#D2D2CC", tip="#55504C", span=27, size=0.9)   # world wave B: the gull-wing M
    gx, gy = SF_GULLS
    ring = [[i * 2, round(gx + 110 * math.cos(math.pi * i / 3)), round(gy + 20 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("flag", "far", fauna.flag_frames(colour="#2E5E4E", stripe="#E6DCC2", length=18, width=11, pole=30), [{f"f{f}": {"show": True}} for f in range(4)],
             (26, 46, 2), fl[1]),
        Prop("shipA", "far", fauna.frigate(size=0.9, furled=True), [{}], (100, 70, 3), a_y),
        Prop("shipB", "far", fauna.frigate(size=0.6, hull="#55463A", furled=True), [{}], (70, 48, 3), b_y),
        Prop("sloop", "far", fauna.sloop(size=0.7), [{}], (50, 36, 3), sl[1]),
        Prop("gull", "mid", gull, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"flag_{i}" for i in range(4)], "fps": 5, "at": fl},
        # (job 6, owner item 56: the headland grew, and the frigates' lanes ran over its grass; a sprite cannot pass
        # behind it, and one fading in on open water is a ghost) the two frigates ride at anchor in the roads between
        # the fort and the lighthouse, sails furled, on open water at their depths
        {"kind": "bob", "layer": "far", "frames": ["shipA_0"], "at": [952, a_y], "amp": [0.0, 0.5], "periodS": 7, "tilt": 1.2},
        {"kind": "bob", "layer": "far", "frames": ["shipB_0"], "at": [862, b_y], "amp": [0.0, 0.4], "periodS": 6, "tilt": 1.0},
        {"kind": "bob", "layer": "far", "frames": ["sloop_0"], "at": sl, "amp": [0.0, 0.8], "periodS": 5, "tilt": 2.0},
        {"kind": "path", "layer": "mid", "fps": 6, "periodS": 16, "keys": ring,
         "group": [{"frames": ["gull_4", "gull_0", "gull_1", "gull_2", "gull_3"]}, {"frames": ["gull_0", "gull_1", "gull_2", "gull_3", "gull_4"], "dx": -30, "dy": 12, "phase": 2}]},
    ]
    return plist, sprites



# -- Treasure Cove (round 2) ---------------------------------------------------------------------------
TC_PAL = dict(skyTop=0x7CB4C8, skyBottom=0xF2EAD2, light=0xFFF4DC, far=0x8EA898, mid=0x7E8C66, near=0x5E7050)
TC = dict(
    sea=0x5FA89E, sea_far=0x7AB4AA, lagoon=0x6CB0A2, foam=0xE8F0E6, sand=0xD8C8A0, sand_dk=0xC2B086, jungle=0x4F7A4A, jungle_dk=0x40663E,
    jungle_lt=0x6A9460, frond=0x5A8A50, frond_dk=0x48744A, trunk=0x8A7258, fort=0xC2B290, fort_dk=0xA4967A, vine=0x4A6E44,
    rock=0x8E8676, rock_dk=0x6E685C, wood=0x6A4E3A, wood_lt=0x8A6A4C, dark=0x3E3830, gold=0xD4AC48, iron=0x4A4844, rope=0xB4A07A,
    canvas=0xD8CCB0, ring=0x6A5642, dead=0xA48C5C, nut=0x5C6838, grape=0x5C8A4A, glory=0x7A9C58,
)
TC_SKY = {"top": "#7CB4C8", "bottom": "#F2EAD2", "horizon": "#F6EED8", "cloudTint": "#FBF6EA", "celestial": "none",
          "sunAt": [250, -520, 42], "clouds": 0.0}
TC_FAR_E = math.radians(8.0)
TC_MID_E = math.radians(12.0)
TC_SEA_Z = 58.0
TC_SLOOP = (820.0, 360.0)            # the sloop at anchor (far): x, depth
TC_PALMS = ((880.0, 76.0, 160.0, -0.2, 7),)   # the palm whose crown sways (mid): x, y, h, lean, seed (job 5: one; a second
                                              # (job 6: x 700 -> 880: at 700 the HUD fit slid it in front of the fort at the right
                                              # base on a phone; at 880 it leans over the wreck, toward the fort, clear of it)
                                              # drew the same crown in the same view)
TC_HEAD = 440.0                               # the headland's centre (far x; job 5 moved it left of the strip's centre)
TC_HEAD_Z = TC_SEA_Z + 118.0                  # its top, where the fort's walls stand (job 6: 34 lu higher, the cove's landmark up)
TC_WAVES = ((260.0, 112.0), (900.0, 118.0))




def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def tc_back(st, P):
    """Green volcanic islands on the horizon (low under the moons' place, x 820-980), faceted, pale with distance. The
    sky's trade cumulus and the volcano's own tower are painted under this strip (skies.cove; job 6)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    # (job 6, the review's second round: a faceted cone over the left hills read as a low-poly asset) soft, rounded far
    # islands, the haze taking their detail
    for x, rx, h, seed in ((-160, 160, 96, 1), (90, 110, 58, 2), (1120, 170, 104, 3), (1380, 120, 64, 4), (600, 90, 36, 5), (900, 60, 22, 6)):
        kit.green_mountain(pt, hz(TC["jungle"], 0.42), hz(TC["jungle_dk"], 0.42), hz(TC["rock"], 0.42), x, 1500, TC_SEA_Z - 6, rx, h, seed=seed,
                           squash=0.5, ravines=0, outcrops=0, segs=24, outline=0.0, dome=True)
    pt.flush(st)


def tc_far(st, P):
    pt = Parts()
    rnd = random.Random(41)
    # 1. the sea to the horizon, pale crests
    box(pt.g(TC["sea"], finish="gloss", outline=0.0), (600, 760, TC_SEA_Z - 6), (1100, 580, 6), p=6, cuts=2)
    gw = pt.g(TC["foam"], outline=0.0, highlight=False)
    for i in range(44):
        x = rnd.uniform(-260, 1460)
        y = rnd.uniform(200, 1100)
        L = rnd.uniform(8, 18) * (1.0 - (y - 200) / 1800)
        gw.capsule((x - L, y, TC_SEA_Z + 0.4), (x + L, y, TC_SEA_Z + 0.4), 0.9, 0.9)
    # 2. green islands left and right, jungle to the water (job 5: low wooded hills on the left, one old volcano on the
    # right; job 6, the review: soft vegetated masses, not faceted cones: each a smooth lumpy mass with dark ravines down
    # its slopes, rock breaking through the forest, a canopy of crowns in clusters, lit at the side by the strip's
    # normal pass; the volcano lower and broader with a crater rim, its own cumulus tower standing on it in the sky)
    gb, gb2 = pt.g(mixc(TC["jungle"], TC["jungle_lt"], 0.45), outline=0.0), pt.g(TC["jungle_dk"], outline=0.0)
    masses = []
    # (the review's second round: the small left hill a cone strung with pills) two humps with a saddle between them; the
    # volcano's upper third bare scree and old lava, the forest starting below it; every ravine a cleft cut in the slope
    for (x, y, rx, h, seed, col, crater, trees) in ((-196, 530, 172, 104, 11, TC["jungle"], 0.0, 40), (-86, 552, 122, 72, 17, TC["jungle"], 0.0, 20),
                                                     (24, 470, 104, 62, 12, TC["jungle_dk"], 0.0, 22), (122, 492, 80, 42, 16, TC["jungle_dk"], 0.0, 12),
                                                     (1210, 560, 262, 206, 13, TC["jungle"], 1.0, 70), (1080, 520, 160, 112, 15, TC["jungle_dk"], 0.0, 30),
                                                     (1440, 480, 116, 80, 14, TC["jungle_dk"], 0.0, 18)):
        g_, _ = kit.green_mountain(pt, col, TC["jungle_dk"] if col != TC["jungle_dk"] else 0x355A35, TC["rock_dk"], x, y, TC_SEA_Z, rx, h, seed=seed,
                                   squash=0.55, crater=crater, ravines=4 if rx > 150 else 2, outcrops=3 if rx > 150 else 1,
                                   bare=0.6 if crater else 0.0, bare_color=0x8A7C6A, lava_color=0x4E4642, dome=not crater)
        masses.append(g_)
    gi = kit.Ground(*{id(g): g for g in masses}.values()).z
    # the forest canopy: crowns in clusters over all the islands' slopes, each on the highest surface under it
    rcn = random.Random(4100)
    # (the review's second round: flat round crowns strung along the contours read as pills) groves of rough crowns of
    # their own sizes, taller than wide and sunk into the slope, close enough to merge into canopy; none on the volcano's
    # bare summit
    # groves: a few crowns crowded together into one irregular mass, open slope between the groves
    gb3 = pt.g(mixc(TC["jungle"], TC["jungle_lt"], 0.75), outline=0.0)
    for i, (cx_, cy_) in enumerate(kit.scatter(-260, 1460, 400, 530, 40, seed=101, clusters=40, gap=26)):
        zc = gi(cx_, cy_)
        if zc is None or zc < TC_SEA_Z + 6 or TC_HEAD - 290 < cx_ < TC_HEAD + 290 or (1000 < cx_ < 1420 and zc > TC_SEA_Z + 0.6 * 206 - 10):
            continue
        for j in range(rcn.randint(5, 9)):
            x, y = cx_ + rcn.gauss(0.0, 9.0), cy_ + rcn.gauss(0.0, 6.0)
            z = gi(x, y)
            r_ = rcn.uniform(4.5, 8.5)
            if z is None or z < TC_SEA_Z + 3:
                continue
            rock((gb, gb2, gb3)[(i + j) % 3], (x, y, z - r_ * 0.3), (r_, r_ * 0.8, r_ * 0.9), seed=1000 + i * 16 + j, jag=0.22, p=2.0)
    # palms standing out of the forest on the left hills' crests (the cove's own trees on its skyline)
    gpf_, gpf2_, gpt_ = pt.g(TC["frond"], outline=0.3), pt.g(TC["frond_dk"], outline=0.3), pt.g(TC["trunk"], outline=0.3)
    for i, (x, y, h_) in enumerate(((-188, 500, 50), (-120, 512, 42), (36, 462, 40), (84, 478, 34))):
        z = gi(x, y)
        if z is not None:
            kit.palm(gpf_, gpf2_, gpt_, x, y, h_, lean=(0.2, -0.24, 0.16, -0.12)[i], seed=330 + i, z=z - 2, r=0.5)
    # 3-4. the headland and its fort (job 6: one cliff with a level top the fort stands on, a stair up from a jetty to the
    # gate, in place of three even tiers of rock with the gate out of reach)
    _tc_fort(pt, st, rnd, TC_HEAD)
    st.mark("fort", "landmark", (TC_HEAD - 160, 300, TC_HEAD_Z - 60), (TC_HEAD + 160, 360, TC_HEAD_Z + 150))   # (job 6: the HUD fit guard)
    # rocks in the sea
    gr2 = pt.g(TC["rock_dk"], outline=0.4)
    for i, (x, s_) in enumerate(((150, 1.0), (790, 0.7), (980, 1.1))):
        rock(gr2, (x, 300, TC_SEA_Z), (18 * s_, 12, 12 * s_), seed=60 + i, jag=0.25)
    pt.flush(st)


def tc_far_paint(arr, f, depth, normals):
    """(job 6) Light on the cove, laid on the ground plan: the volcano's own cloud shades its lee flank and the sea
    beyond it, two trade cumulus throw their shadows on the open sea, the low hills on the left lie in a cloud's
    shade (they frame), while the fort's islet and the water round it stand in the sun: the hero takes the light."""
    from world.scenes import skypaint
    # the forms lit from the sun at the side (the normal pass): the hills' sunward slopes, the basalt columns' left faces
    arr = skypaint.sun_shade(arr, normals, kl=0.16, ks=0.3)
    # the hero's value (the review): the islet's basalt near-black under the strip's haze, so the pale fort on it is the
    # strongest contrast in the frame; only the grey rock below the fort's walls (not its palms, ferns or the surf)
    X, Y, Z = depth[..., 0], depth[..., 1], depth[..., 2]
    c = arr[..., :3]
    sat = (c.max(-1) - c.min(-1)) / np.maximum(c.max(-1), 1e-4)
    m = ((np.abs(X - TC_HEAD) < 290) & (Y > 270) & (Y < 400) & (Z > TC_SEA_Z - 14) & (Z < TC_HEAD_Z - 1.0) & (sat < 0.16) & (depth[..., 3] > 0.5)
         & ((c.max(-1) < 0.55) | (Z > TC_SEA_Z + 12)))   # (not the surf: the foam keeps its white; the rock above it all darkens, so the
                                                         # recess over a broken column stays rock, not a pale slot)
    arr = arr.copy()
    arr[..., :3] = np.where(m[..., None], c * 0.58, c)
    # the land: the volcano's lee and the low hills on the left in shade, the fort's islet in the sun
    arr = skypaint.ground_light(arr, f, shadows=[(1300, 600, 300, 240), (-140, 520, 300, 220)], lights=[(TC_HEAD, 340, 560, 160)], top=150,
                                bottom=1400, shade=0x2E4A50, sun=0xFFF2D8, ks=0.32, kl=0.18, seed=9, depth=depth)
    # the open sea: broad, faint bands where two cumulus throw their shade (seen this low, a cloud's shadow on water is
    # a long darker band, never a dark oval: a hard small one reads as a sandbar)
    return skypaint.ground_light(arr, f, shadows=[(170, 820, 520, 420), (800, 980, 480, 380)], top=300, bottom=1400, shade=0x3A5A62, ks=0.14,
                                 seed=19, depth=depth)


tc_far_paint.wants_depth = True
tc_far_paint.wants_normals = True


def tc_mid_paint(arr, f, normals):
    """(job 6) The near bank's forms lit from the sun at the side; its left part, under the near palm, in a cloud's
    shade (the near plane darker, framing)."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, kl=0.1, ks=0.24)
    return skypaint.ground_light(arr, f, shadows=[(40, 0, 640, 0)], columns=True, ks=0.2, seed=10)


tc_mid_paint.wants_normals = True


def _fern(g, g2, x, y, z, L, n, seed, droop=1.5):
    """(job 6, the review's second round: ball bushes on a cliff's ledge) a fern in a crevice: `n` pinnate fronds from one
    root, fanned out sideways and forward, arching and hanging over the rock."""
    r = random.Random(seed)
    for k in range(n):
        a = math.radians(-90 + (k - (n - 1) / 2) * (150 / max(1, n - 1)) + r.uniform(-12, 12))
        Lk = L * r.uniform(0.65, 1.0)
        kit.frond(g if k % 2 else g2, (x, y, z), a, Lk, Lk * 0.2, segs=3, leaflets=7, droop=droop)


def _tc_fort(pt, st, rnd, cx):
    """Treasure Cove's headland and fort about x `cx` (far): one cliff of rock from the sea to a level top, buttresses of
    their own sizes and fallen blocks at its foot, jungle on its ledges and behind the walls; on the top the bastion walls
    with embrasures, corner sentry turrets and a broken watchtower; a stone stair from a timber jetty up the cliff to the
    gate (job 6), palms round it."""
    gr, gr2 = pt.g(TC["rock"], outline=0.4), pt.g(TC["rock_dk"], outline=0.4)
    fz = TC_HEAD_Z
    # (job 6, the kit's roll-out) the islet as a dark basalt mass in three values: one cliff from the surf to a level top,
    # a ledge part way up, its faces taking the sun from the left; buttresses of their own heights at both ends, where
    # the palms stand. The pale fort on the dark rock is the scene's strongest contrast (the review's "menace").
    # (the review: the rock near-black, so the pale fort on it is the scene's strongest contrast; the face a dense
    # rhythm of narrow columns, ledges with hexagonal tops, broken stumps in the surf, an overhang, a foam line)
    basalt, basalt_dk = 0x1E1C1B, 0x171615              # (the haze, the faces' lift and the sun's side light raise it a step in the strip)
    kk = (1.3, 1.0, 0.78)

    def zig(x0, x1, yf, yb, n, dj, seed):
        """A plan (counter-clockwise from above) whose front edge steps in and out (columnar buttresses: their faces
        turn to the sun and away from it in turn), its back edge plain."""
        r_ = random.Random(seed)
        front = [(x0 + (x1 - x0) * i / n + r_.uniform(-0.15, 0.15) * (x1 - x0) / n * (0 < i < n), yf + (dj * r_.uniform(0.6, 1.0) if i % 2 else 0.0))
                 for i in range(n + 1)]
        return front + [(x1 + 6, (yf + yb) / 2), (x1 - 10, yb), (x0 + 10, yb), (x0 - 6, (yf + yb) / 2)]
    # the talus at its foot in the surf (open where the sea cave is), then the cliff to its level top, a ledge part way up
    # (the review's second round: the islet read as a box) the cliff full height only under the fort; at its left end the
    # columns step down to the sea as a causeway, on two lower masses
    kx = cx - 62                                         # the sea cave's mouth
    rk = kit.faceted_mesa(pt, basalt_dk, zig(cx - 214, kx - 30, 292, 386, 5, 8, 201), TC_SEA_Z - 12, TC_SEA_Z + 10, inset=12, seed=21, jag=2.0, k=kk)
    rk += kit.faceted_mesa(pt, basalt_dk, zig(kx + 30, cx + 214, 292, 386, 5, 8, 205), TC_SEA_Z - 12, TC_SEA_Z + 10, inset=12, seed=25, jag=2.0, k=kk)
    rk += kit.faceted_mesa(pt, basalt, zig(cx - 170, cx + 196, 302, 392, 12, 11, 202), TC_SEA_Z - 12, fz, inset=10, tiers=[(TC_SEA_Z + 30, 2), (fz - 40, 6)],
                           seed=20, jag=3.0, k=kk, highlight=False)
    rk += kit.faceted_mesa(pt, basalt_dk, zig(cx - 262, cx - 214, 306, 372, 3, 7, 203), TC_SEA_Z - 12, TC_SEA_Z + 22, inset=6, seed=22, jag=2.0, k=kk,
                           highlight=False)                                                                          # the causeway's foot
    rk += kit.faceted_mesa(pt, basalt, zig(cx - 218, cx - 166, 304, 380, 3, 8, 206), TC_SEA_Z - 12, TC_SEA_Z + 58, inset=6, seed=26, jag=2.0, k=kk,
                           highlight=False)                                                                          # its middle step
    rk += kit.faceted_mesa(pt, basalt, zig(cx + 150, cx + 272, 314, 372, 5, 9, 204), TC_SEA_Z - 12, TC_SEA_Z + 52, inset=8, tiers=[(TC_SEA_Z + 18, 2)],
                           seed=23, jag=2.5, k=kk, highlight=False)                                                  # the right one, lower
    G = kit.Ground(*{id(g): g for g in rk}.values())
    # the columns: some of twice the girth, a causeway stepping down at the left end with the surf on its steps, columns
    # fallen at the foot, the run open over the sea cave's mouth
    kit.basalt_columns(pt, 0x211F1E, cx - 262, cx + 192, 300, TC_SEA_Z, fz - 2, seed=210, r=6.2, stumps=9, ledges=((0.38, 0.5), (0.66, 0.84)),
                       steps=("left", 0.22), doubled=0.16, color2=0x272422, fallen=4, gaps=[(kx - 24, kx + 24, TC_SEA_Z + 43)])
    # the right buttress's face in columns too, stepping down toward the jetty (it read as a plain block)
    kit.basalt_columns(pt, 0x211F1E, cx + 200, cx + 266, 309, TC_SEA_Z, TC_SEA_Z + 50, seed=211, r=5.6, stumps=2, ledges=(), steps=("right", 0.7),
                       doubled=0.2, color2=0x272422, fallen=1)
    for (ox, ow) in ((-126, 40), (-30, 60), (104, 52)):                # an overhang: the top's lip standing out over the columns
        kit.faceted_box(pt, basalt_dk, (cx + ox, 294, fz - 4), (ow / 2, 6, 3.4), taper=0.9, k=kk, highlight=False)
    # the cap over the colonnade: rougher, darker rock, broken and uneven, plants in its cracks
    gcap = pt.g(0x1A1817, outline=0.4)
    rcap = random.Random(207)
    x_ = cx - 166.0
    while x_ < cx + 190:
        w_ = rcap.uniform(9, 20)
        rock(gcap, (x_ + w_ / 2, 297 + rcap.uniform(-1.5, 1.5), fz - 2.5 + rcap.uniform(-1.2, 1.6)), (w_ * 0.62, 7, rcap.uniform(3.0, 5.6)), seed=2070 + int(x_),
             jag=0.3, p=2.2)
        x_ += w_ * rcap.uniform(0.7, 1.0)
    # a broken skyline: rocks of their own sizes standing proud of the top at both ends, clear of the walls
    for k, (dx, w_, h_) in enumerate(((-164, 12, 14), (-152, 10, 22), (-142, 12, 9), (154, 16, 20), (172, 20, 13), (192, 12, 8))):
        kit.faceted_box(pt, basalt if k % 2 else basalt_dk, (cx + dx, 340, fz - 4 + h_ / 2), (w_ * 0.6, 10, h_ / 2 + 4), yaw=(k * 23) % 40 - 20, taper=0.7, k=kk, highlight=False)
    for i, (dx, s_) in enumerate(((-120, 1.0), (40, 0.7), (150, 0.9))):
        rock(gr2, (cx + dx, 304, TC_SEA_Z + 3), (14 * s_, 9, 9 * s_), seed=24 + i, jag=0.25)   # blocks fallen from it

    # the surf breaking at its foot, a sea cave at the waterline, joints down the cliff's face
    gfo = pt.g(0xF6FAF6, outline=0.0, highlight=False)
    x = cx - 262.0
    while x < cx + 262:
        L = rnd.uniform(10, 22)
        yy = 296 + rnd.uniform(-3, 3)
        gfo.capsule((x, yy - 8, TC_SEA_Z + 0.9), (x + L, yy - 8, TC_SEA_Z + 0.9), 1.9, 1.3)
        x += L + rnd.uniform(2, 12)
    for (fx_, fw_, fz_) in ((cx - 256, 22, TC_SEA_Z + 1.0), (cx - 236, 18, TC_SEA_Z + 1.2), (cx - 214, 14, TC_SEA_Z + 1.0), (kx - 12, 26, TC_SEA_Z + 0.8),
                            (kx + 8, 16, TC_SEA_Z + 1.1)):                # foam breaking on the steps and in the cave's mouth
        gfo.capsule((fx_, 287.6, fz_), (fx_ + fw_, 288.4, fz_ + 0.4), 2.2, 1.4)
    gd0 = pt.g(mixc(TC["dark"], 0x101014, 0.5), outline=0.0, highlight=False)
    # (the review's second round: the cave hid under the near lagoon at the game's framing) a tall mouth, its arch over
    # the lagoon's band, the surf running into it
    # (the review's third round: a perfect semicircle with an even lighter ring read as a masonry tunnel's portal) the
    # mouth's edge broken rock: its radius wanders, a block fallen from its crown leaves a notch, and its lip takes the
    # sun on the left and falls into shade on the right
    rr_ = random.Random(733)
    n_ = 16
    inner, outer = [], []
    for k in range(n_ + 1):
        a_ = math.pi * k / n_
        ji = rr_.uniform(-1.6, 1.6) if 0 < k < n_ else 0.0
        ji += 3.2 if k in (7, 8) else 0.0                # the notch where a block fell from the crown
        jo = max(rr_.uniform(-3.0, 3.0), ji - 2.0) if 0 < k < n_ else 0.0     # (the lip never thinner than about 3)
        inner.append((kx + (23 + ji) * math.cos(a_), TC_SEA_Z + 26 + (16 + ji) * math.sin(a_)))
        outer.append((kx + (28 + jo) * math.cos(a_), TC_SEA_Z + 26 + (20 + jo) * math.sin(a_)))
    gd0.slab([(kx - 24, TC_SEA_Z - 1), (kx + 24, TC_SEA_Z - 1), (kx + 23, TC_SEA_Z + 26)] + inner[1:-1] + [(kx - 23, TC_SEA_Z + 26)],
             290.4, 1.4)                                   # (in front of the cliff's battered foot, which hid it at 296.6)
    # its lip: the arch's rock round the black mouth, its sunward inner edge lit; the surf running in, a white line
    # inside the mouth and spray at its sides (dark on dark read as nothing at the game's scale)
    h_ = n_ // 2
    for (k0, k1, col_, xo, xi) in ((0, h_ + 1, 0x47433D, kx + 28, kx + 23), (h_, n_ + 1, 0x5A554E, kx - 29.5, kx - 23)):
        seg_o, seg_i = outer[k0:k1], inner[k0:k1]
        foot = [(xo, TC_SEA_Z - 1)] if k0 == 0 else []
        tail = [(xo, TC_SEA_Z - 1), (xi, TC_SEA_Z - 1)] if k1 == n_ + 1 else []
        head = [(xi, TC_SEA_Z - 1)] if k0 == 0 else []
        pt.g(col_, outline=0.3).slab(foot + seg_o + tail + list(reversed(seg_i)) + head, 289.6, 1.2)
    glit_ = pt.g(0x7A746C, outline=0.0, highlight=False)
    glit_.slab([(kx + 23, TC_SEA_Z), (kx + 25.5, TC_SEA_Z), (kx + 25.5, TC_SEA_Z + 26), (kx + 23, TC_SEA_Z + 26)], 289.2, 0.8)
    for (fx_, fz_, fw_) in ((kx - 18, TC_SEA_Z + 2.2, 34), (kx - 10, TC_SEA_Z + 5.6, 18), (kx - 27, TC_SEA_Z + 1.4, 8), (kx + 21, TC_SEA_Z + 1.6, 9)):
        gfo.capsule((fx_, 289.0, fz_), (fx_ + fw_, 289.0, fz_ + 0.3), 1.6, 1.0)
    # the face (job 6): bedding planes as broken darker bands across it, vertical joints, ledges with growth, and the rock
    # wet and dark where the surf meets it
    # (the roll-out: the basalt's columns are its joints now; the drawn bedding planes and joints read as dashes on them.
    # The generator still takes their draws, so what is placed after keeps its place.)
    for _ in range(5):
        rnd.uniform(-3, 3)
    for zb_ in (fz - 34, fz - 66, fz - 92):
        x_ = cx - 180 + rnd.uniform(0, 20)
        while x_ < cx + 170:
            L_ = rnd.uniform(26, 70)
            rnd.uniform(-2, 2)
            rnd.uniform(-2, 2)
            x_ += L_ + rnd.uniform(6, 24)
    gwet = pt.g(mixc(TC["rock_dk"], TC["dark"], 0.55), finish="gloss", outline=0.0)
    gwet.blob((cx, 300.5, TC_SEA_Z + 4), (250, 6, 5), p=4.0, cuts=2)
    gle = pt.g(TC["rock_dk"], outline=0.3)
    gjl_ = pt.g(TC["jungle"], outline=0.3)
    ledges = ((cx - 132, fz - 50), (cx - 40, fz - 76), (cx + 96, fz - 40), (cx + 150, fz - 84))
    for (lx_, lz_) in ledges:
        box(gle, (lx_, 300, lz_), (14, 8, 2.4), p=5, cuts=1)
    kit.Ground(gle)
    gfr, gfr2 = pt.g(TC["frond"], outline=0.2), pt.g(TC["frond_dk"], outline=0.2)
    for k, (lx_, lz_) in enumerate(ledges):
        r_ = rnd.uniform(6, 9)
        if k in (0, 2):                                    # (two ledges keep a plant: ferns hanging from a crack)
            _fern(gfr, gfr2, lx_ + rnd.uniform(-4, 4), 296, lz_ + 1.5, r_ * (1.4 if k else 1.8), 5, 150 + k, droop=1.9)
    # (the review's second round: round ball bushes on the shoulders read as beads) ferns in the cracks and creepers in
    # mats over the islet's shoulders and the causeway's steps, behind the walls a few crowns (none on the fort or the stair)
    gjl, gjt = pt.g(TC["jungle"], outline=0.3), pt.g(TC["jungle_dk"], outline=0.4)
    for i, (x, y) in enumerate(kit.scatter(cx - 270, cx + 280, 304, 392, 46, seed=600, clusters=9, gap=8)):
        z = G.z(x, y)
        r_ = rnd.uniform(7, 13)
        if z is None or z < TC_SEA_Z + 10 or (cx - 150 < x < cx + 150 and y < 352) or (cx + 40 < x < cx + 190 and y < 316):
            continue
        if y > 352 and cx - 150 < x < cx + 150:            # behind the walls: crowns
            rock(gjl if i % 3 else gjt, (x, y, z - r_ * 0.3), (r_ * 0.8, r_ * 0.7, r_ * 0.75), seed=600 + i, jag=0.2, p=2.0)
        elif i % 2:
            _fern(gfr, gfr2, x, y, z - 0.5, r_ * 1.3, 4 + i % 3, 600 + i, droop=1.4)
        else:
            gjt.blob((x, y, z + 0.6), (r_ * 0.9, r_ * 0.5, r_ * 0.22), p=2.2, cuts=2)       # a creeper's mat on the rock
    # 4. the fort: bastion walls with embrasures, corner sentry turrets, a broken watchtower, creepers down the walls
    gf, gf2 = pt.g(TC["fort"], outline=0.5), pt.g(TC["fort_dk"], outline=0.5)
    gd = pt.g(TC["dark"], outline=0.0, highlight=False)
    kit.faceted_box(pt, TC["fort"], (cx, 332, fz + 24), (130, 14, 30), taper=0.97, outline=0.5)
    box(gf2, (cx, 316.8, fz + 50), (126, 1.6, 3), p=4, cuts=1)
    box(gf2, (cx, 316.6, fz + 2), (128, 1.6, 4), p=4, cuts=1)
    pts = [(cx - 14, fz - 4), (cx + 14, fz - 4), (cx + 14, fz + 14)] + [(cx + 14 * math.cos(math.pi * k / 8), fz + 14 + 12 * math.sin(math.pi * k / 8))
                                                                      for k in range(1, 8)] + [(cx - 14, fz + 14)]
    gd.slab(pts, 317.6, 1.0)
    for (ex, ew, eh) in ((-92, 4.6, 5.0), (-61, 5.2, 4.6), (-12, 4.4, 5.2), (34, 5.0, 4.8), (86, 4.6, 5.0)):   # (the review: eight round ports read as eyes)
        box(gd, (cx + ex, 317.4, fz + 30), (ew, 0.6, eh), p=12, cuts=1)
    for x in (cx - 134, cx + 134):
        kit.faceted_box(pt, TC["fort_dk"], (x, 322, fz + 26), (24, 26, 34), yaw=45, taper=0.92, outline=0.5)   # (job 6: crisp masonry, lit and shaded faces)
        cyl(gf, (x, 300, fz + 58), (x, 300, fz + 76), 7.6, bevel=0.6, segs=14)
        gf.lathe([(0.01, 0), (9.4, 0), (0.01, 10)], (x, 300, fz + 76), (x, 300, fz + 86), segs=14)
        box(gd, (x, 292, fz + 66), (2.0, 0.6, 4.2), p=4, cuts=1)
    # the watchtower (the review's second round: its broken top was four rounded pots, its window a dark round mouth
    # under the passing parrots): square merlons with crenels round its top, as on the curtain wall, one broken off; a
    # tall narrow arrow slit for a window
    kit.faceted_box(pt, TC["fort"], (cx + 28, 352, fz + 66), (22, 18, 46), taper=0.96, outline=0.5)
    for (dx, dy) in ((-17, -15), (-5, -15), (7, -15), (-17, 15), (-5, 15), (7, 15), (17, 15), (-19, 0), (19, 0)):
        box(gf2, (cx + 28 + dx, 352 + dy, fz + 115), (3.2, 2.6, 3.2), p=14, cuts=1)
    box(gf2, (cx + 28 + 17, 352 - 15, fz + 113.4), (3.2, 2.6, 1.6), p=14, cuts=1)          # the broken one
    box(gd, (cx + 28, 333.4, fz + 76), (1.3, 0.6, 7.5), p=14, cuts=1)
    st.light((cx + 28, 333, fz + 60), 5)
    # the black flag on the tower (job 6: the cove is a pirates' hold)
    pt.g(TC["wood"], outline=0.3).capsule((cx + 42, 344, fz + 110), (cx + 42, 344, fz + 150), 0.9)
    gfl = pt.g(0x26242A, outline=0.3)
    gfl.slab([(cx + 43, fz + 133), (cx + 66, fz + 135), (cx + 64, fz + 148), (cx + 43, fz + 149)], 343.4, 0.6)
    pt.g(TC["foam"], outline=0.0, highlight=False).sphere((cx + 54, 342.6, fz + 141.5), 2.6, cuts=2)
    gv = pt.g(TC["vine"], outline=0.0)
    for (x, z0, L) in ((cx - 60, fz + 52, 22), (cx + 90, fz + 52, 30), (cx + 14, fz + 108, 26), (cx - 118, fz + 52, 16)):
        for j in range(3):
            gv.capsule((x + j * 3.2, 316.2, z0), (x + j * 3.2 + rnd.uniform(-2, 2), 316.2, z0 - L * rnd.uniform(0.6, 1.0)), 1.4, 0.8)
    gc = pt.g(TC["iron"], outline=0.3)
    for x in (cx - 68, cx + 16, cx + 72):
        gc.capsule((x, 316, fz + 30), (x, 304, fz + 31), 2.4)
    # the way in (job 6): a timber jetty at the cliff's foot and a stone stair on its masonry up the cliff to the gate
    gwd = pt.g(TC["wood"], outline=0.4)
    jx = cx + 150
    box(gwd, (jx + 6, 286, TC_SEA_Z + 4.4), (40, 10, 2.2), p=5, cuts=1)
    for dx in (-30, -8, 14, 36, 44):
        gwd.capsule((jx + dx, 277, TC_SEA_Z - 6), (jx + dx, 277, TC_SEA_Z + 11), 1.6)
    pt.g(TC["rope"], outline=0.3).capsule((jx + 44, 277, TC_SEA_Z + 9), (jx + 70, 300, TC_SEA_Z + 2), 0.5)   # a line out toward the sloop
    x0, z0, x1, z1 = jx - 26, TC_SEA_Z + 3.0, cx + 26, fz - 2.0
    # (job 6, the roll-out: a full triangle of masonry down to the sea read as a ramp) the flight on a narrow band of
    # masonry along the cliff's face, a parapet on its outer edge
    gf2.slab([(x0, z0 - 7), (x1, z1 - 7), (x1, z1), (x0, z0)], 300, 10)
    pt.g(TC["fort_dk"], outline=0.3).capsule((x0, 293.6, z0 + 3.0), (x1, 293.6, z1 + 3.0), 0.9)
    n = 18
    for i in range(n + 1):
        t = i / n
        box(gf, (x0 + (x1 - x0) * t, 298, z0 + (z1 - z0) * t + 1.2), (4.8, 6.4, 1.3), p=5, cuts=1)
    box(gf, (cx + 14, 306, fz - 1.4), (16, 8, 1.6), p=5, cuts=1)     # the landing at the gate
    # palms round the fort, on the ground under them
    gpf, gpf2, gpt = pt.g(TC["frond"], outline=0.3), pt.g(TC["frond_dk"], outline=0.3), pt.g(TC["trunk"], outline=0.3)
    for i, x in enumerate((cx - 198, cx - 168, cx + 184, cx + 210, cx + 242)):
        z = G.at(x, 352, fz - 10)
        kit.palm(gpf, gpf2, gpt, x, 352, rnd.uniform(56, 70), lean=rnd.uniform(-0.3, 0.3), seed=300 + i, z=z - 2, r=0.6,
                 gt2=pt.g(TC["ring"], outline=0.0), gdead=pt.g(TC["dead"], outline=0.2), gnut=pt.g(TC["nut"], outline=0.2))


def tc_mid(st, P):
    pt = Parts()
    rnd = random.Random(43)
    # the lagoon behind the sand bank
    box(pt.g(TC["lagoon"], finish="gloss", outline=0.0), (600, 200, 36), (920, 110, 3), p=6, cuts=2)
    # the sand bank
    g = pt.g(TC["sand"], outline=0.0)
    for i in range(15):
        x = -300 + i * 130
        rock(g, (x, 80, 6), (96, 50, 40 + rnd.uniform(0, 8)), seed=i, jag=0.04, p=2.6)
    G = kit.Ground(g)
    gsd = pt.g(TC["sand_dk"], outline=0.0)
    for i in range(30):
        x = rnd.uniform(-250, 1450)
        gsd.blob((x, rnd.uniform(40, 70), 43), (rnd.uniform(6, 14), 4, 1.4), p=2.0)
    # (job 6, the review: round bushes in rows read as beads) the beach plants: sea grape and morning glory creeping in
    # low mats along the sand, of their own lengths with gaps, and a few clumps of fern and sea grape of their own sizes
    gfe, gfe2 = pt.g(TC["jungle"], outline=0.4), pt.g(TC["jungle_lt"], outline=0.4)
    kit.creeper(pt.g(TC["grape"], outline=0.3), pt.g(TC["glory"], outline=0.3), -250, 1450, 84, lambda x_, y_: None if 820 < x_ < 1060 else G.z(x_, y_),
                seed=1001, dens=0.42, h=(1.6, 3.6), dy=6.0)
    # (the review's third round: the last round bushes, by the chest, read as balls) the clumps are short runs of the
    # same creeping mats, denser where they gather
    ggr, ggl = pt.g(TC["grape"], outline=0.3), pt.g(TC["glory"], outline=0.3)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 66, 96, 30, seed=1000, clusters=8, gap=14)):   # (job 6: in clumps, on the sand)
        z = G.z(x, y)
        r_ = rnd.uniform(9, 15)
        if 820 < x < 1060 or z is None or i % 3:
            continue
        L_ = r_ * rnd.uniform(0.6, 1.2) * 1.6
        kit.creeper(ggr if i % 2 else ggl, gfe2 if i % 2 else gfe, x - L_, x + L_, y, G.z, seed=1000 + i, dens=0.9, h=(1.8, 3.8), dy=4.0)
    # palms (two crowns sway as props; their trunks are here)
    gpf, gpf2, gpt = pt.g(TC["frond"], outline=0.5), pt.g(TC["frond_dk"], outline=0.5), pt.g(TC["trunk"], outline=0.5)
    # (job 5: clusters of different heights and leans, and one huge near palm over the lane on the left, in place of seven
    # spread along the bank)
    for i, (x, h, lean) in enumerate(((-226, 172, 0.34), (-196, 118, -0.18), (1112, 158, -0.3), (1138, 104, 0.2))):
        kit.palm(gpf, gpf2, gpt, x, 84, h, lean=lean, seed=400 + i, z=G.at(x, 84, 44.0) - 2, gt2=pt.g(TC["ring"], outline=0.0),
                 gdead=pt.g(TC["dead"], outline=0.4), gnut=pt.g(TC["nut"], outline=0.4))
    # the near palm (job 6: its lean eased from an arch to a coconut palm's curve; its long fronds of overlapping lobes from
    # a heart, so none starts in the air)
    top = kit.palm(gpf, gpf2, gpt, 20, 46, 236, lean=0.3, seed=431, z=G.at(20, 46, 40.0) - 3, fronds=0, r=1.5, gt2=pt.g(TC["ring"], outline=0.0),
                   gnut=pt.g(TC["nut"], outline=0.5))
    rnp = random.Random(432)
    for k in range(12):       # its fronds long and narrow (the kit's are broad for a palm at the bank's back)
        a = 2 * math.pi * k / 12 + rnp.uniform(-0.15, 0.15)
        L = rnp.uniform(112, 150)
        kit.frond(gpf if k % 2 else gpf2, top, a, L, L * 0.17, segs=7, leaflets=16)
    kit.palm_heart(gpf2, top, 9.0)
    gring, gdead, gnut = pt.g(TC["ring"], outline=0.0), pt.g(TC["dead"], outline=0.4), pt.g(TC["nut"], outline=0.4)
    for (x, y, h, lean, seed) in TC_PALMS:
        z0 = G.at(x, y, 40.0) - 2
        ts = [i / 8 for i in range(9)]
        pts = [(x + lean * h * 0.62 * t * (2.0 - t), y, z0 + (40 + h - z0) * t) for t in ts]
        rad = lambda t: 2.0 * (1.0 + 0.9 * max(0.0, 1.0 - t / 0.12) ** 2) * (1.0 - 0.28 * t)  # noqa: E731  (the kit palm's: a swollen foot)
        for k, ((ax, ay, az), (bx, by, bz)) in enumerate(zip(pts, pts[1:])):
            gpt.capsule((ax, ay, az), (bx, by, bz), rad(ts[k]), rad(ts[k + 1]))
        t = 0.06
        while t < 0.96:                                   # the leaf scars' rings
            k = min(7, int(t * 8))
            f_ = t * 8 - k
            gring.blob((pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f_, y - 0.2, pts[k][2] + (pts[k + 1][2] - pts[k][2]) * f_), (rad(t) * 1.06, rad(t) * 1.06, 0.3),
                       p=2.0, cuts=1)
            t += 0.055 - 0.02 * t
        top_ = pts[-1]
        rnp_ = random.Random(seed + 70)
        for k in range(3):                                # dead fronds against the trunk, a cluster of nuts (the crown sways: a prop)
            kit.frond(gdead, (top_[0], top_[1] + 0.6, top_[2] - 2.0), math.pi * (1.2 + 0.6 * k) + rnp_.uniform(-0.3, 0.3), h * 0.34, h * 0.04, droop=2.6,
                      leaflets=8)
        for k in range(4):
            a_ = k * 1.6
            gnut.sphere((top_[0] + math.cos(a_) * 2.4, top_[1] - 1.2, top_[2] - 3.0 - (k % 2) * 1.6), 1.7, cuts=2)
        kit.note_anchor("palm crown", pts[-1])
    # (job 6) the right end framed by a rock outcrop at the bank's front, jungle on its shoulders, a palm leaning out of it
    gro_, gro2_ = pt.g(TC["rock"], outline=0.5), pt.g(TC["rock_dk"], outline=0.5)
    rock(gro2_, (1424, 50, 52), (52, 30, 44), seed=191, jag=0.16, p=2.4)
    rock(gro_, (1388, 44, 44), (34, 24, 30), seed=192, jag=0.2, p=2.4)
    rock(gro_, (1456, 58, 78), (26, 20, 26), seed=193, jag=0.2, p=2.4)
    Go_ = kit.Ground(gro_, gro2_)
    for k, (x_, y_) in enumerate(((1404, 52), (1436, 56), (1460, 62))):   # (the review's third round: ferns in its cracks, not balls)
        _fern(gfe, gfe2, x_, y_, Go_.at(x_, y_, 80.0) - 1.5, rnd.uniform(10, 14) * 1.3, 5 + k % 2, 1900 + k, droop=1.6)
    kit.palm(gpf, gpf2, gpt, 1418, 58, 184, lean=-0.36, seed=195, z=Go_.at(1418, 58, 90.0) - 4, gt2=pt.g(TC["ring"], outline=0.0),
             gdead=pt.g(TC["dead"], outline=0.4), gnut=pt.g(TC["nut"], outline=0.4))
    # the beached rowboat, barrels and crates, the open treasure chest
    gwd, gwl = pt.g(TC["wood"], outline=0.5), pt.g(TC["wood_lt"], outline=0.5)
    gwd.blob((270, 60, 50), (36, 13, 9.6), p=2.8, taper=(0.7, 1.0), rot=(0, -6, 8))
    pt.g(TC["dark"], outline=0.0).blob((270, 60, 57), (32, 10.4, 3.2), p=3.0, rot=(0, -6, 8))
    gwl.capsule((244, 55, 61), (306, 63, 56), 1.4)
    for x, z in ((384, 44), (406, 44), (395, 66)):
        cyl(gwl, (x, 64, z), (x, 64, z + 21), 9.0, bevel=1.6, segs=14)
        cyl(pt.g(TC["iron"], outline=0.0), (x, 64, z + 4), (x, 64, z + 6), 9.2, bevel=0.4, segs=14)
        cyl(pt.g(TC["iron"], outline=0.0), (x, 64, z + 15), (x, 64, z + 17), 9.2, bevel=0.4, segs=14)
    box(gwd, (436, 70, 55), (12, 11, 11), p=5, cuts=1)
    box(gwd, (446, 72, 72), (8, 8, 7), p=5, cuts=1)
    box(gwd, (494, 60, 53), (18, 11, 9.6), p=4.4, cuts=2)
    gwd.blob((494, 70, 69), (18, 3.2, 12), p=3.0, rot=(-62, 0, 0))
    gg = pt.g(TC["gold"], finish="bronze", outline=0.3)
    gg.blob((494, 60, 62), (15, 9, 3.6), p=2.0)
    for k in range(6):
        gg.lathe([(0.01, 0), (2.8, 0), (2.8, 0.8), (0.01, 0.8)], (470 + k * 8, 50 - k % 2 * 4, 44), (470 + k * 8, 50 - k % 2 * 4, 44.8), segs=10,
                 squash=(1.0, 0.6))
    # the campfire
    gst = pt.g(TC["rock_dk"], outline=0.4)
    for k in range(7):
        a = 2 * math.pi * k / 7
        rock(gst, (560 + math.cos(a) * 9, 60 + math.sin(a) * 4, 45), (3.2, 2.6, 2.4), seed=70 + k, jag=0.15)
    pt.g(TC["dark"], outline=0.3).capsule((553, 60, 47), (567, 60, 49), 1.6)
    st.light((560, 60, 54), 8)
    st.amb("emit", "fx.p.smoke", (560, 60, 70), rate=0.6, speed=10, scale=0.9, tint=0xEEE8DC, alpha=0.34, life=2600)
    # (job 6) a wreck beached on the sand bar, in place of a rope bridge between two rock stacks standing on the sand: the
    # hull heeled over and half sunk in the sand, its stern broken open to the ribs, the stump of its mast, the fallen
    # topmast with a torn sail across the sand
    wx, wy = 950.0, 92.0
    wz = G.at(wx, wy, 48.0)
    gh, gh2 = pt.g(TC["wood"], outline=0.5), pt.g(TC["wood_lt"], outline=0.5)
    gh.blob((wx, wy, wz + 8), (84, 24, 24), p=2.6, taper=(0.7, 1.0), rot=(24, -9, 3))       # the hull, heeled, its stern up
    gh2.blob((wx - 8, wy - 12, wz + 22), (72, 2.2, 3.4), p=3.0, rot=(24, -9, 3))           # the wale
    gdk = pt.g(TC["dark"], outline=0.0, highlight=False)
    gdk.slab([(wx + 30, wz + 6), (wx + 62, wz + 14), (wx + 56, wz + 30), (wx + 34, wz + 22)], wy - 23.5, 1.0)   # stove in
    for k in range(7):                                                                         # the ribs past the broken stern
        rx_ = wx + 78 + k * 9.5
        h_ = 44 - k * 4.4
        gh.capsule((rx_, wy + 6, wz - 2), (rx_ + 4, wy - 8, wz + h_ * 0.6), 1.9, 1.5)
        gh.capsule((rx_ + 4, wy - 8, wz + h_ * 0.6), (rx_ + 7, wy - 3, wz + h_), 1.5, 1.1)
    gh2.capsule((wx + 70, wy + 2, wz + 6), (wx + 146, wy, wz + 1), 2.2, 1.6)                  # the keel running out
    gh.capsule((wx - 16, wy - 2, wz + 30), (wx - 34, wy - 20, wz + 104), 3.2, 2.4)            # the mast's stump
    gh.capsule((wx - 33, wy - 19, wz + 100), (wx - 38, wy - 22, wz + 110), 2.2, 1.0)           # its splintered top
    gh.capsule((wx - 160, wy - 26, wz - 1), (wx - 46, wy - 14, wz + 3), 2.6, 2.0)             # the topmast on the sand
    gh.capsule((wx - 124, wy - 36, wz + 1), (wx - 106, wy - 6, wz + 2), 1.5)                   # its yard
    pt.g(TC["canvas"], outline=0.4).slab([(wx - 130, wz + 1), (wx - 84, wz + 3), (wx - 90, wz + 16), (wx - 108, wz + 12), (wx - 126, wz + 19)],
                                         wy - 28, 0.8)
    gr_ = pt.g(TC["rope"], outline=0.2)
    gr_.capsule((wx - 34, wy - 20, wz + 96), (wx - 98, wy - 30, wz + 4), 0.6)                  # a stay trailing to the sand
    # (job 6: the HUD fit guard) the near pieces composed beside the fort
    for (name, lo, hi) in (("near palm", (-120, 40, 40), (160, 60, 290)), ("swaying palm", (TC_PALMS[0][0] - 76, 66, 40), (TC_PALMS[0][0] + 50, 86, 240)),
                           ("wreck", (800, 66, 40), (1100, 110, 160)), ("palms R", (1040, 74, 40), (1210, 94, 230)),
                           ("outcrop palm", (1350, 40, 40), (1480, 70, 250))):
        st.mark(name, "near", lo, hi)
    pt.flush(st)


def _crown(lean, seed):
    """A palm crown alone (its trunk is in the strip): fronds about the trunk top, frames sway it."""
    def build(rig):
        rig.joint("c", "all", (0, 0, 0))
        from world.scenes.fauna import Into
        r = Into(rig, "c")
        rnd = random.Random(seed)
        gf, gf2, gt = Geo(), Geo(), Geo()
        top = (0.0, 0.0, 0.0)
        for k in range(8):
            a = 2 * math.pi * k / 8 + rnd.uniform(-0.2, 0.2)
            L = rnd.uniform(62, 76)
            kit.frond(gf if k % 2 else gf2, top, a, L, L * 0.16, leaflets=11)
        kit.palm_heart(gf2, top, 5.4)
        for k in range(3):
            a = k * 2.1
            gt.sphere((math.cos(a) * 3.2, -1 + math.sin(a) * 2, -3.6), 2.4, cuts=2)
        r.part("all", gf, "#5A8A50", outline=0.5)
        r.part("all", gf2, "#48744A", outline=0.5)
        r.part("all", gt, "#7A6448", outline=0.4)
    return build


def _foam(rig):
    """A line of foam along the shore: frames 0-3 draw it at four places of its lap."""
    for f in range(4):
        j = rig.joint(f"w{f}", "all", (0, 0, 0), hidden=True)
        g = Geo()
        rnd = random.Random(f + 5)
        off = [0, -3, -5, -2][f]
        for k in range(9):
            x = -130 + k * 32 + rnd.uniform(-6, 6)
            L = rnd.uniform(10, 16)
            g.capsule((x - L, off, 0.5), (x + L, off, 0.5), 1.4, 1.4)
        rig.part(j, g, "#EEF4EC", outline=0)


def tc_props():
    # world wave B: the gull-wing M; job 2 (the review's nit 4: green on the beige fort wall, a soft step): a deep green
    # with near-black hands (the far layer's haze lifts them a step), a clear dark step on the pale wall and the sky (green
    # is outside the colour rule's bands)
    parrot = fauna.bird_v(body="#2C5E39", wing="#214C2D", tip="#122818", span=24, size=1.0)
    sx, sy = TC_SLOOP
    sloop_at = _scr((sx, sy, TC_SEA_Z - 2), TC_FAR_E)
    fx = TC_HEAD
    # (the review's second round: two birds held over the gate read as eyebrows over a mouth) round the watchtower, over
    # the walls' top, off the gate's axis
    # (its second round: across the watchtower's face they still made a face of its window) left of the tower, above
    # the merlons and the walls, against the sky
    ring = [[i * 2, round(fx - 52 + 54 * math.cos(math.pi * i / 4)), round(-342 + 10 * math.sin(math.pi * i / 4)), 1] for i in range(9)]
    plist = [Prop("sloop", "far", fauna.sloop(size=1.3), [{}], (100, 70, 8), sloop_at[1]),
             Prop("parrot", "far", parrot, [fauna.bird_v_pose(f) for f in range(5)], (36, 22, 22), ring[0][2])]
    sprites = [
        {"kind": "bob", "layer": "far", "frames": ["sloop_0"], "fps": 1, "at": sloop_at, "amp": [0.6, 1.0], "periodS": 5.2, "tilt": 2.0},
        {"kind": "path", "layer": "far", "fps": 7, "periodS": 16, "keys": ring,
         "group": [{"frames": ["parrot_0", "parrot_1", "parrot_2", "parrot_3"]}, {"frames": ["parrot_4", "parrot_0", "parrot_1", "parrot_2"], "dx": -24, "dy": 10, "phase": 1}]},
    ]
    plist.append(Prop("crown", "mid", _crown(0.0, 7), [{"c": {"r": a}} for a in (-3.5, 0, 3.5)], (170, 30, 62),
                      _scr((0, TC_PALMS[0][1], 40 + TC_PALMS[0][2]), TC_MID_E)[1]))
    for k, (x, y, h, lean, seed) in enumerate(TC_PALMS):
        top = _scr((x + lean * h * 0.62, y, 40 + h), TC_MID_E)
        sprites.append({"kind": "loop", "layer": "mid", "frames": [f"crown_{i}" for i in range(3)], "fps": 1.2 + 0.3 * k, "pingpong": True, "at": top})
    plist.append(Prop("foam", "mid", _foam, [{f"w{f}": {"show": True}} for f in range(4)], (300, 8, 8), _scr((0, TC_WAVES[0][1], 39.0), TC_MID_E)[1],
                      outline=False))
    for (x, y) in TC_WAVES:
        sprites.append({"kind": "loop", "layer": "mid", "frames": [f"foam_{i}" for i in range(4)], "fps": 2, "pingpong": True,
                        "at": _scr((x, y, 39.0), TC_MID_E)})
    return plist, sprites


# -- Windmill Polder (round 3; Epic, Time Capsule; a set with Windmill Redoubt) ------------------------
# (job 6, iteration 2: the scene rebuilt around one story. A gallery mill on the near dyke is the hero; behind it the
# ringvaart, the canal the mills drain the polder into, runs the width of the scene, and a trekschuit is towed along it
# by a horse on the far towpath, which crosses a side canal on a drawbridge (down: it carries the towpath) on its way
# to the town. The near bank is the dark near plane: knotwilgen, reeds and a timber revetment. The sky is painted
# (skies.polder), the cloud shadows on the fields too (wp_far_paint).)
WP_PAL = dict(skyTop=0x86AECC, skyBottom=0xE8ECE6, light=0xFFF8EA, far=0x8E9A80, mid=0x7E8C5E, near=0x5E6A48)
WP = dict(
    green=0x7A8E5A, green_dk=0x66784A, green_lt=0x92A270, brick=0x8A5A48, brick_dk=0x704838, brick_lt=0xA07060, cream=0xEFE6CF,
    cream_dk=0xD8CCB2, thatch=0x6E6450, thatch_dk=0x5A5242, water=0x8EA6A6, water_hi=0xC8D4D0, slate=0x5E6670, roof=0x8E5E4E,
    dark=0x3A3634, wood=0x6E5A46, white=0xE8E4D8, willow=0x8A9A6A, willow_dk=0x72825A, trunk=0x6A5A4A, cow=0xE6E2D8, cow_dk=0x3E3A38,
    # the near plane, darkest and warmest: the dyke's greens, the willows' bark, rods and silvery leaves
    near=0x55674A, near_lt=0x627651, near_dk=0x4A5A40, bark=0x4A3E32, bark_lt=0x7A6A54, rod=0x6E6448, leaf=0xB6C0A6, leaf_dk=0x9CA98E, head=0x5E5040,
    # the ringvaart: sky in the water, the far bank's shadow in it, ripples; the towpath's trodden earth
    canal=0xAFC2C6, canal_dk=0x8FA4A4, ripple=0xD8E2E2, path=0xB0A07C, reed=0x5E6A40, reed_lt=0x9A9862,
    # meadows: grass of a few greens, a hay meadow, a mown one
    hay=0x9EA46C, mown=0x8E9C64,
)
WP_SKY = {"top": "#7A9CC4", "bottom": "#E6ECEC", "horizon": "#F2F4F0", "cloudTint": "#FAFBF8", "celestial": "none",
          "sunAt": [180, -520, 36], "clouds": 0.0}
WP_FAR_E = math.radians(8.0)
WP_MID_E = math.radians(12.0)
WP_LAND_Z = 40.0
# far mills: x, y, height, radius, build: a post mill and a round tower mill on the left (clear of the gallery mill in the
# desktop view); on the right a molengang, four drainage mills in a row along the far boezem, each farther back and
# smaller (clear of the village tower)
WP_MILLS = ((-60.0, 470.0, 66.0, 20.0, "post"), (120.0, 500.0, 84.0, 17.0, "round"), (1020.0, 560.0, 74.0, 20.0, "ground"),
            (1096.0, 600.0, 66.0, 18.0, "ground"), (1166.0, 640.0, 60.0, 16.0, "round"), (1232.0, 680.0, 54.0, 15.0, "ground"))
# the hero (mid): x, y, ground z, height to the cap's foot, foot radius, the cap's turn (deg; the sails face the camera's
# left, so the tail and its winding wheel show on the right), the sails' length. Sized for the desktop, where its sails
# cut the sky (the runtime fits the mid strip under the HUD on a phone: backdropView bandFit); it stands at the dyke's
# foot on the road side, nearer than the bank, a sliver of its brick base showing under the stage above the lane's
# edge; its lowest sail tip clears the stage's railing.
WP_HERO = (300.0, -10.0, 34.0, 155.0, 40.0, 50.0, 112.0)
WP_CANAL = (100.0, 176.0, 38.2)         # far: the ringvaart's near and far edges (depth) and its water level
WP_TOW = (184.0, 40.75)                 # far: the towpath's middle (depth) and its top
WP_SIDE = (783.0, 817.0)                # far: the side canal's banks (x), from the towpath back to the town's canal
WP_BOAT_Y = 158.0                       # far: the trekschuit's line in the canal (depth)
WP_TOW_DX = 76.0                        # the horse's lead ahead of the boat (lu)


def _wp_scr(p, e=WP_FAR_E):
    return _scr(p, e)


def wp_back(st, P):
    """The flat horizon's faint far tree line at the strip's foot (big sky; the horizon's trees and spires stand on the
    far strip). The clouds are painted under this strip (skies.polder)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(WP["willow_dk"], 0.46), outline=0.0), pt.g(hz(WP["green_dk"], 0.44), outline=0.0)
    rnd = random.Random(3)
    for i in range(46):
        x = -300 + i * 40 + rnd.uniform(-10, 10)
        if 800 < x < 1000:
            continue
        kit.round_bush(g if i % 3 else g2, x, 1500, rnd.uniform(14, 24), seed=i, z=-40 + 66, flat=0.7)
    pt.flush(st)


def _stolp(pt, x, y, z, s=1.0, fade=0.0, P=None):
    """A stolp farm: low red brick walls under a great, tall, pointed pyramid of thatch in three values, with thatch
    courses; a white door in a little brick front gable, on its plinth."""
    f = (lambda c: mixc(c, P["skyBottom"], fade)) if P else (lambda c: c)  # noqa: E731
    w = 26 * s
    box(pt.g(f(WP["brick_dk"]), outline=0.3), (x, y, z + 0.6), (w / 2 + 1.0, w / 2 + 1.0, 1.4), p=6, cuts=1)          # the plinth
    box(pt.g(f(WP["brick"]), outline=0.3), (x, y, z + 2 + 3.5 * s), (w / 2, w / 2, 3.5 * s), p=8, cuts=1)
    kit.pyramid3(pt, f(WP["thatch"]), x, y, z + 2 + 7 * s, w, 34 * s, oh=2.2 * s, outline=0.3, courses=3, course_color=f(WP["thatch_dk"]))
    box(pt.g(f(WP["brick_lt"]), outline=0.3), (x - w * 0.2, y - w / 2 - 1.2, z + 2 + 7 * s), (4.4 * s, 1.2, 7 * s), p=6, cuts=1)
    pt.g(f(WP["brick_lt"]), outline=0.3).slab([(x - w * 0.2 - 4.4 * s, z + 2 + 14 * s), (x - w * 0.2 + 4.4 * s, z + 2 + 14 * s),
                                                  (x - w * 0.2, z + 2 + 19 * s)], y - w / 2 - 1.2, 2.4)
    pt.g(f(WP["white"]), outline=0.0, highlight=False).slab([(x - w * 0.2 - 1.6 * s, z + 2), (x - w * 0.2 + 1.6 * s, z + 2),
                                                               (x - w * 0.2 + 1.6 * s, z + 2 + 6 * s), (x - w * 0.2 - 1.6 * s, z + 2 + 6 * s)],
                                                              y - w / 2 - 2.6, 0.4)
    kit.note_building(x, y, z, w, w, 0.0)


def _drawbridge(pt, x0, x1, y0, y1, z_top, gx, zl):
    """The towpath's drawbridge over the side canal's mouth, in profile: the plank deck level with the path on brick
    abutments; one galg post at the hinge end (`gx`) with its crossbeam; the balance beam on top, parallel to the deck
    (down: the towpath runs over it), reaching over the deck to the rods down to its free end and back over the land to
    the ballast box; a white railing on the inland side (none on the canal side, where the tow line runs). Only the far
    side's post, beam and rod are built: they read as the pair, and the horse (a sprite, drawn over the strip) walks in
    front of them as it should."""
    gbr, gwh, gdk = pt.g(WP["brick"], outline=0.35), pt.g(WP["white"], outline=0.4), pt.g(WP["dark"], outline=0.3)
    gdeck = pt.g(0x6A5848, outline=0.35)
    for ax in (x0 - 7, x1 + 7):
        box(gbr, (ax, (y0 + y1) / 2, z_top - 4.5), (8, (y1 - y0) / 2 + 3, 4.5), p=6, cuts=1)
    box(gdeck, ((x0 + x1) / 2, (y0 + y1) / 2, z_top - 1.0), ((x1 - x0) / 2 + 3, (y1 - y0) / 2, 1.0), p=6, cuts=1)
    gpl = pt.g(0x54463A, outline=0.0, highlight=False)
    k = x0 - 2
    while k < x1 + 3:                                   # the deck's plank ends along its side
        gpl.capsule((k, y0 - 0.2, z_top - 1.8), (k, y0 - 0.2, z_top - 0.3), 0.22)
        k += 3.6
    yb = y1 + 0.5                                       # the far side
    gwh.capsule((gx, yb, z_top - 1), (gx, yb, z_top + 44), 1.4)                         # the galg post
    gwh.capsule((gx, y0 - 1, z_top + 44.6), (gx, yb + 1, z_top + 44.6), 1.2)            # its crossbeam (end on)
    gwh.capsule((gx, yb, z_top + 12), (gx + 9, yb, z_top - 0.5), 0.7)                   # a brace at its foot
    # the balance: a white double beam, its two chords meeting at the front (over the deck's tip) and at the tail,
    # parted over the pivot, with struts and braces between them; the ballast box hangs under the tail; two chains from
    # the front down to the deck's tip
    xf, xt, zb_ = x0 + 1, gx + 46, z_top + 46.8
    up = lambda x: zb_ + 3.6 * max(0.0, 1.0 - abs(x - gx) / (gx - xf if x < gx else xt - gx))  # noqa: E731
    lo = lambda x: zb_ - 3.0 * max(0.0, 1.0 - abs(x - gx) / (gx - xf if x < gx else xt - gx))  # noqa: E731
    gwh.capsule((xf, yb, zb_), (gx, yb, up(gx)), 1.2)
    gwh.capsule((gx, yb, up(gx)), (xt, yb, zb_), 1.2)
    gwh.capsule((xf, yb, zb_), (gx, yb, lo(gx)), 1.0)
    gwh.capsule((gx, yb, lo(gx)), (xt, yb, zb_), 1.0)
    for f_ in (0.3, 0.6):
        for xa in (xf + (gx - xf) * f_, gx + (xt - gx) * f_):
            gwh.capsule((xa, yb, lo(xa)), (xa, yb, up(xa)), 0.55)
    gwh.capsule((xf, y0 - 1, zb_), (xf, yb, zb_), 1.0)                                 # its front cross-piece
    gch = pt.g(0x2E2A28, outline=0.0)
    for dy_ in (0.0, -0.6):
        pts = [(xf + 0.6 + 0.8 * math.sin(math.pi * t), yb + dy_, zb_ - 1 - (zb_ - 1 - z_top - 0.6) * t) for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
        for a_, b_ in zip(pts, pts[1:]):
            gch.capsule(a_, b_, 0.32)
    box(gdk, (xt - 3, (y0 + y1) / 2, zb_ - 6.5), (5.5, (y1 - y0) / 2 + 1, 4.2), p=5, cuts=1)  # the ballast box
    box(gdk, (gx, yb, z_top + 46.8), (1.8, 1.8, 1.8), p=4, cuts=1)                      # the pivot
    for k in range(4):                                  # the railing, inland side
        px = x0 + 1 + (x1 - x0 - 2) * k / 3
        gwh.capsule((px, yb + 0.5, z_top), (px, yb + 0.5, z_top + 8.5), 0.5)
    gwh.capsule((x0 + 1, yb + 0.5, z_top + 8.5), (x1 - 1, yb + 0.5, z_top + 8.5), 0.55)


def _praam(pt, x, y, z):
    """A praam moored at the towpath by the drawbridge (far): a broad, blunt, tarred hull with a lighter wale, a short
    mast with its brown spritsail brailed up against it and the sprit along the mast, a leeboard, the mooring line to a
    post on the bank."""
    gh, gw_, gs = pt.g(0x3E342C, outline=0.4), pt.g(0x6A5A48, outline=0.0), pt.g(0x8A5A3E, outline=0.35)
    gh.blob((x, y, z + 2.2), (22, 6.4, 3.4), p=3.2, taper=(0.9, 1.0))
    gw_.capsule((x - 20, y - 6.2, z + 4.6), (x + 20, y - 6.2, z + 4.6), 0.6)
    pt.g(0x5A4A3A, outline=0.3).blob((x - 6, y - 6.6, z + 2), (4, 0.6, 5), p=2.4)                       # the leeboard
    pt.g(0x6E5A46, outline=0.3).capsule((x + 6, y, z + 5), (x + 6, y, z + 30), 0.6)                     # the mast
    gs.blob((x + 7.4, y - 0.4, z + 19), (2.0, 1.6, 9.6), p=2.2)                                         # the sail, brailed
    pt.g(0x6E5A46, outline=0.2).capsule((x + 6.6, y - 0.8, z + 8), (x + 8.4, y - 0.8, z + 31), 0.4)    # the sprit
    pt.g(0x4A4036, outline=0.0).capsule((x - 20, y, z + 4.6), (x - 34, y + 12, z + 3.8), 0.3)          # the mooring line
    pt.g(WP["bark"], outline=0.3).capsule((x - 34, y + 13, z + 0.5), (x - 34, y + 13, z + 6.5), 0.9)


def _far_knotwilg(gt, gr, gl, gl2, x, y, z, h, rnd, age):
    """A small knotwilg for the far banks: a stout trunk, a knobbed head and a fan of upright rods with a haze of
    silvery leaves (the near ones' build, simplified)."""
    th = h * (0.8 if age == "young" else 1.0)
    rw = h * 0.2
    # (the strip's shared generator gives exactly the draws the iteration-3 build took, so the meadows, farms and
    # trees placed after the row keep their places; this tree's own shape comes from a local one)
    lr = random.Random(int(x * 100) + int(sum(rnd.random() for _ in range(0 if age == "cut" else 14 if age == "young" else 18)) * 1e6))
    gt.capsule((x, y, z - 1), (x, y, z + th), rw * 0.85, rw)
    gt.blob((x, y, z + th + rw * 0.2), (rw * 1.5, rw * 1.2, rw * 0.9), p=2.2, cuts=2)
    if age == "cut":                                     # just pollarded: the knob and a few short dark stubs, no rods
        for k in range(4):
            a = math.radians(-45 + 30 * k + lr.uniform(-6, 6))
            gt.capsule((x + math.sin(a) * rw * 0.8, y, z + th + rw * 0.6), (x + math.sin(a) * rw * 1.3, y, z + th + rw * 1.25), 0.4, 0.3)
        return
    # (job 6, the review's nit: rods with a leaf apiece read as a whisk broom at 1x) the crown as a mass: a fan of
    # overlapping leafy plumes on the rods, the lit side lighter, the rods showing only at its foot
    n = 5 if age == "young" else 6
    L0 = h * (1.25 if age == "young" else 1.75)
    for k in range(n):
        a = math.radians(-30 + 60 * (k + 0.5) / n + lr.uniform(-4, 4))
        L = L0 * lr.uniform(0.85, 1.1)
        b0 = (x + math.sin(a) * rw, y, z + th + rw * 0.5)
        tip = (x + math.sin(a) * L, y, z + th + rw * 0.5 + math.cos(a) * L)
        gr.capsule(b0, (b0[0] + (tip[0] - b0[0]) * 0.45, y, b0[2] + (tip[2] - b0[2]) * 0.45), 0.45, 0.35)
        (gl if math.sin(a) < 0.05 else gl2).blob(((b0[0] + tip[0] * 2) / 3, y - 0.4, (b0[2] + tip[2] * 2) / 3), (h * 0.16, h * 0.11, L * 0.4), p=2.0,
                                                  cuts=1, rot=(0, math.degrees(a), 0))


def wp_far(st, P):
    pt = Parts()
    rnd = random.Random(131)
    zl = WP_LAND_Z
    cy0, cy1, wz = WP_CANAL
    ty, tz = WP_TOW
    sx0, sx1 = WP_SIDE
    # 1. the ground: the near bank's foot (under the mid strip), the ringvaart, the far bank and the polder behind it
    gl = pt.g(WP["green"], outline=0.0)
    box(pt.g(WP["near"], outline=0.0), (600, 70, zl - 20), (1100, 30, 20), p=14, cuts=2)
    gw = pt.g(WP["canal"], finish="gloss", outline=0.0)
    box(gw, (600, (cy0 + cy1) / 2, wz - 0.6), (1100, (cy1 - cy0) / 2, 0.6), p=6, cuts=1)
    box(pt.g(WP["canal_dk"], outline=0.0, highlight=False), (600, cy1 - 5, wz + 0.05), (1100, 5, 0.12), p=6, cuts=1)   # the bank's shadow in it
    gri = pt.g(WP["ripple"], outline=0.0, highlight=False)
    for k in range(30):
        gri.blob((rnd.uniform(-280, 1480), rnd.uniform(cy0 + 10, cy1 - 14), wz + 0.1), (rnd.uniform(6, 16), 0.9, 0.1), p=2.4, cuts=1)
    kit.note_water(WP["canal"], ("barge",))
    box(pt.g(0x5A4A3C, outline=0.0), (600, cy1 + 0.6, wz + 0.9), (1100, 0.8, 1.6), p=5, cuts=1)             # the far bank's revetment
    box(gl, (600, 700, zl - 20), (1100, 700 - cy1 - 1, 20), p=14, cuts=4)    # (deep enough that its rounded back edge is past the horizon's trees)
    G = kit.Ground(gl)
    # the towpath, its two halves meeting the drawbridge's abutments
    gtp = pt.g(WP["path"], outline=0.0)
    for (a, b) in ((-300.0, sx0 - 12), (sx1 + 12, 1500.0)):
        box(gtp, ((a + b) / 2, ty, tz - 0.6), ((b - a) / 2, 6.5, 0.6), p=6, cuts=1)
    # the side canal: from the ringvaart under the bridge, back through the polder to the town's canal
    gws = pt.g(WP["canal"], finish="gloss", outline=0.0)
    box(gws, ((sx0 + sx1) / 2, (cy1 + 196) / 2, wz - 0.4), ((sx1 - sx0) / 2, (196 - cy1) / 2 + 1, 0.6), p=6, cuts=1)
    # (it bends as it goes back, so it reads as a waterway, not a panel; darker where the far bank's trees lie in it)
    gbk = pt.g(WP["green_dk"], outline=0.0, highlight=False)
    gwd2 = pt.g(mixc(WP["canal"], WP["canal_dk"], 0.6), outline=0.0, highlight=False)
    cx_ = (sx0 + sx1) / 2
    yv = 194.0
    while yv < 452:
        t = (yv - 194) / 258
        off = 26 * math.sin(t * math.pi * 1.1) - 30 * t
        hw = (sx1 - sx0) / 2 * (1.0 - 0.32 * t)
        box(gws, (cx_ + off, yv + 4, zl + 0.15), (hw, 5, 0.35), p=10, cuts=1)
        if t > 0.55:
            box(gwd2, (cx_ + off + hw * 0.4, yv + 4, zl + 0.2), (hw * 0.5, 4, 0.3), p=10, cuts=1)
        if int(yv) % 24 < 8:
            gri.blob((cx_ + off + rnd.uniform(-hw, hw) * 0.5, yv + 4, zl + 0.3), (hw * 0.4, 0.8, 0.1), p=2.4, cuts=1)
        gbk.capsule((cx_ + off - hw, yv, zl + 0.45), (cx_ + off - hw, yv + 8, zl + 0.45), 0.8)
        gbk.capsule((cx_ + off + hw, yv, zl + 0.45), (cx_ + off + hw, yv + 8, zl + 0.45), 0.8)
        yv += 8
    box(gws, (575, 456, zl + 0.15), (198, 5, 0.35), p=6, cuts=1)
    grs = pt.g(WP["reed"], outline=0.0)
    for (ry, rs) in ((220, -1), (250, 1), (300, -1), (340, 1)):
        t = (ry - 194) / 258
        off = 26 * math.sin(t * math.pi * 1.1) - 30 * t
        hw = (sx1 - sx0) / 2 * (1.0 - 0.32 * t)
        for k in range(5):
            bx = cx_ + off + rs * (hw + 1.5) + rnd.uniform(-2, 2)
            grs.capsule((bx, ry + k * 3, zl), (bx + rnd.uniform(-1.5, 1.5), ry + k * 3, zl + rnd.uniform(5, 8)), 0.45, 0.2)
    _drawbridge(pt, sx0, sx1, ty - 8, ty + 8, tz, sx1 + 6, zl)
    _praam(pt, sx1 + 64, cy1 - 9, wz)
    # the far bank's knotwilgen along the towpath, of their own ages and spacing, with gaps (planted)
    grd, grr = pt.g(WP["bark"], outline=0.25), pt.g(WP["rod"], outline=0.0)
    gfl, gfl2 = pt.g(mixc(0xA6B292, P["skyBottom"], 0.1), outline=0.0), pt.g(mixc(0x84947A, P["skyBottom"], 0.1), outline=0.0)
    x = -280.0
    with kit.planted():
        while x < 1480:
            if sx0 - 40 < x < sx1 + 60:
                x = sx1 + 60
            _far_knotwilg(grd, grr, gfl, gfl2, x, 200 + rnd.uniform(-3, 5), zl - 0.5, rnd.uniform(7, 14), rnd, rnd.choice(("mature", "mature", "young", "old", "cut")))
            x += rnd.uniform(30, 70) + (rnd.uniform(90, 220) if rnd.random() < 0.35 else 0.0)
    # 2. the polder's meadows: long parcels of a few greens, a hay meadow and a mown one with its haycocks, ditches between
    # them catching the sky, now and then a ditch running back into the polder (no bulb-field stripes: an anachronism)
    gdi = pt.g(mixc(WP["canal"], WP["green_lt"], 0.15), outline=0.0, highlight=False)
    greens = (WP["green"], WP["green_lt"], WP["green_dk"], WP["green"], WP["mown"], WP["green_lt"], WP["hay"], WP["green_dk"])
    y = 210.0
    k = 0
    while y < 1060:
        d = rnd.uniform(34, 58) * (1.0 + (y - 210) / 900)
        x0 = -300.0 + rnd.uniform(-60, 0)
        while x0 < 1500:
            L = rnd.uniform(220, 420)
            c = greens[(k * 3 + int(x0 / 97)) % len(greens)]
            if c != WP["green"]:            # (overlapping, square-cornered: rounded parcels left gaps that read as X marks)
                box(pt.g(c, outline=0.0, highlight=False), (x0 + L / 2, y + d / 2, zl + 0.3 + 0.02 * (k % 2)), (L / 2 + 2.5, d / 2 + 1.2, 0.3), p=24, cuts=1)
            if c == WP["mown"] and y < 700:
                with kit.planted():
                    for j in range(int(L / 26)):
                        kit.round_bush(pt.g(0xB4A874, outline=0.2), x0 + 12 + j * 26 + rnd.uniform(-4, 4), y + d * rnd.uniform(0.3, 0.7), 2.6, seed=j, z=zl + 0.3,
                                       flat=1.1)
            x0 += L
        box(gdi, (600, y + d, zl + 0.36), (1100, 1.0, 0.25), p=6, cuts=1)
        y += d
        k += 1
    for (dx_, y0_, y1_) in ((-150, 230, 560), (420, 470, 900), (1330, 220, 640)):
        box(gdi, (dx_, (y0_ + y1_) / 2, zl + 0.36), (1.4, (y1_ - y0_) / 2, 0.25), p=6, cuts=1)
    # the horizon: farmsteads in tree clumps with gaps and low hedges, a row of poplars, a far village spire (left) and a
    # village tower (far right, clear of the mills)
    gtl, gtl2 = pt.g(mixc(WP["willow_dk"], P["skyBottom"], 0.18), outline=0.0), pt.g(mixc(WP["green_dk"], P["skyBottom"], 0.18), outline=0.0)
    gtl3 = pt.g(mixc(WP["willow"], P["skyBottom"], 0.2), outline=0.0)
    grf = pt.g(mixc(WP["roof"], P["skyBottom"], 0.3), outline=0.0)
    x = -300.0
    j = 0
    rows = 0
    while x < 1440:
        kind = (j * 5 + 2) % 7
        if kind == 5:
            rows += 1
            if rows > 1:
                kind = 1
        if kind in (0, 3):
            L = rnd.uniform(50, 90)
            with kit.planted():
                for kk in range(int(L / 9)):
                    kit.round_bush(gtl2, x + kk * 9 + rnd.uniform(-2, 2), 1096 + rnd.uniform(-6, 6), rnd.uniform(3.6, 5.2), seed=1100 + j * 20 + kk,
                                   z=zl - 3, flat=0.5)
        elif kind == 5:
            L = rnd.uniform(60, 110)
            px_ = x
            while px_ < x + L:
                h = rnd.choice((18.0, 26.0, 34.0, 38.0)) * rnd.uniform(0.9, 1.08)
                (gtl if int(px_) % 2 else gtl3).blob((px_, 1086 + rnd.uniform(-4, 4), zl + h * 0.5), (3.4 + h * 0.02, 3.2, h * 0.5), p=2.0, cuts=3)
                px_ += rnd.uniform(6.5, 11) + (rnd.uniform(14, 26) if rnd.random() < 0.18 else 0.0)
        else:
            L = rnd.uniform(70, 130)
            bx, kk = x, 0
            with kit.planted():
                while bx < x + L:
                    kit.round_bush((gtl, gtl2, gtl3)[kk % 3], bx, 1090 + rnd.uniform(-14, 14), rnd.uniform(8, 15), seed=1100 + j * 20 + kk, z=zl - 3,
                                   flat=0.62)
                    bx += rnd.uniform(6, 19)
                    kk += 1
            if j % 2 == 0:
                rx = x + L * rnd.uniform(0.3, 0.6)
                kit.gable_roof(grf, rx, 1080, zl, 26, 16, 14)
        x += L + rnd.uniform(4, 16)
        j += 1
    gsp = pt.g(mixc(WP["slate"], P["skyBottom"], 0.3), outline=0.0)
    box(gsp, (180, 1080, zl + 16), (5, 5, 16), p=8, cuts=1)
    kit.spire_cap(gsp, 180, 1080, zl + 32, 10, 25)
    gtw = pt.g(mixc(WP["brick_dk"], P["skyBottom"], 0.3), outline=0.0)
    box(gtw, (1404, 1080, zl + 14), (6.4, 6.4, 14), p=8, cuts=1)
    box(gsp, (1404, 1080, zl + 31), (4.0, 4.0, 3.2), p=6, cuts=1)
    gsp.lathe([(0.01, 0), (3.6, 0), (2.0, 3.0), (0.6, 7.0), (0.01, 8.0)], (1404, 1080, zl + 34), (1404, 1080, zl + 42), segs=8)
    # 3. the town (x 380-732): stepped-gable houses side by side along its canal, the great brick church
    wins = []
    trnd = random.Random(1310)
    x, k = 378.0, 0
    cols = ((WP["brick"], WP["brick_dk"]), (WP["brick_lt"], WP["brick"]), (WP["cream_dk"], WP["cream_dk"]), (WP["brick_dk"], WP["brick_dk"]))
    while True:
        w = trnd.choice((18.0, 20.0, 22.0, 24.0, 26.0, 30.0))
        if x + w > 732:
            break
        b, bd = cols[(k * 3 + trnd.randrange(2)) % len(cols)]
        box(pt.g(WP["brick_dk"], outline=0.3), (x + w / 2, 470, zl + 0.8), (w / 2 + 0.4, 3.0, 1.0), p=6, cuts=1)   # the quay's plinth
        win = kit.stepped_gable_house(pt, x + w / 2, 470, zl + 1.6, w, trnd.uniform(24, 40), steps=trnd.choice((1, 2, 3, 3, 4)), brick=b, brick_dk=bd,
                                      trim=WP["cream"], dark=WP["dark"], hoist=trnd.random() < 0.5, outline=0.4)
        if k % 3 == 0 and win:
            wins.append(win)
        if k == 6:                                       # the bakehouse's chimney (one thin wisp; three grey puffs read as stains)
            st.amb("emit", "fx.p.smoke", (x + w * 0.3, 486, zl + 44), rate=0.3, speed=8, scale=0.8, tint=0xF2F0EA, alpha=0.24, life=4600, drift=7)
        x += w
        k += 1
    _, cwin = kit.church(pt, 560, 540, zl, 90, 40, 62, stone=WP["brick"], stone_dk=WP["brick_dk"], roof=WP["slate"], spire=WP["slate"], dark=WP["dark"])
    st.mark("church", "landmark", (544, 530, zl), (660, 552, zl + 112))                                # (job 6: the HUD fit guard)
    gcr, grg = pt.g(0x4C535C, outline=0.0, highlight=False), pt.g(0x7A828C, outline=0.0)       # (the nave roof's courses and ridge)
    for t in (0.22, 0.44, 0.66, 0.86):
        gcr.capsule((560 + 54 - 46.2, 546 - 10.4 * (1 - t) - 0.3, zl + 40 + 28 * t + 0.25), (560 + 54 + 46.2, 546 - 10.4 * (1 - t) - 0.3, zl + 40 + 28 * t + 0.25), 0.35)
    grg.capsule((560 + 54 - 46.6, 546, zl + 40 + 28.4), (560 + 54 + 46.6, 546, zl + 40 + 28.4), 0.9)
    wins.append(cwin)
    gtr, gtr2, gtt = pt.g(WP["willow"], outline=0.3), pt.g(WP["willow_dk"], outline=0.3), pt.g(WP["trunk"], outline=0.0)
    with kit.planted():
        for k in range(11):
            kit.tree(gtt, gtr, gtr2, 372 + k * 33 + rnd.uniform(-4, 4), 452, zl, rnd.uniform(20, 29), preset="linden", seed=600 + k)
    # 4. the mills (sails: props), lighter with distance
    st.mark("molengang", "landmark", (996, 560, zl), (1258, 680, zl + 106))                              # (job 6: the HUD fit guard)
    for (x, y, h, r, kind) in WP_MILLS:
        fade = 0.12 + (y - 470) / 210 * 0.22
        fd = lambda c: mixc(c, P["skyBottom"], fade)  # noqa: E731
        rock(pt.g(fd(WP["green_dk"]), outline=0.0), (x, y + 6, zl), (r * (2.4 if kind == "post" else 3.2), r * 2, 8), seed=int(x), jag=0.05, p=2.4)
        if kind == "post":
            _post_mill(pt, x, y, zl + 6, h, r)
        elif kind == "round":
            kit.windmill_tower(pt, x, y, zl + 6, h, r, body=fd(WP["brick"]), body_dk=fd(WP["brick_dk"]), cap=fd(WP["thatch_dk"]), trim=WP["white"],
                               dark=fd(WP["dark"]), octagon=False, gallery=False, sun=True)
        else:
            kit.windmill_tower(pt, x, y, zl + 6, h, r, body=fd(WP["thatch"]), body_dk=fd(WP["thatch_dk"]), cap=fd(WP["thatch_dk"]), trim=WP["white"],
                               dark=fd(WP["dark"]), gallery=False, sun=True)
    # farms: stolps under their great pyramids, long farms with a hay barrack, a cottage; each in its windbreak
    farms = ((-120, 420, "stolp"), (850, 430, "long"), (1360, 440, "stolp"), (60, 600, "cottage"), (1040, 760, "stolp"))
    for k, (x, y, kind) in enumerate(farms):
        if kind == "stolp":
            _stolp(pt, x, y, zl, 1.0 if y < 500 else 0.8, fade=0.08 if y < 500 else 0.2, P=P)
        elif kind == "long":
            box(pt.g(WP["brick_dk"], outline=0.3), (x, y, zl + 0.6), (17, 13, 1.2), p=6, cuts=1)
            box(pt.g(WP["brick"], outline=0.3), (x, y, zl + 8), (16, 12, 7), p=8, cuts=1)
            kit.gable_roof(pt.g(WP["thatch"], outline=0.3), x, y, zl + 15, 34, 26, 20)
            _hooiberg(pt, x + 30, y + 6, zl, 1.0)
        else:
            box(pt.g(WP["brick_dk"], outline=0.3), (x, y, zl + 0.5), (12, 9, 1.0), p=6, cuts=1)
            box(pt.g(WP["cream_dk"], outline=0.3), (x, y, zl + 6), (11, 8, 5), p=8, cuts=1)
            kit.gable_roof(pt.g(WP["roof"], outline=0.3), x, y, zl + 11, 24, 18, 9)
        if k < 3:
            st.light((x - 6, y - 13, zl + 6), 3)
    k = 0
    for (fx, fy, kind) in farms:
        for (x, y) in kit.scatter(fx - 40, fx + 52, fy + 16, fy + 36, 5, seed=700 + k, clusters=2, gap=10):
            kit.tree(gtt, gtr, gtr2, x, y, zl, rnd.uniform(18, 28), preset=("broadleaf", "linden")[k % 2], seed=700 + k)
            k += 1
    for w in wins[:4]:
        st.light(w, 3)
    pt.flush(st)


def wp_far_paint(arr, f, depth):
    """Light on the polder as under a Ruisdael sky: the near fields behind the canal in the shadow of the clouds, a
    sunlit band across the middle distance under the gap between them (the town catching the light), shadows again far
    off; every shadow bigger than a farm. The patches lie on the ground plan (x, depth; the strip's position pass), so
    a mill, the church or a tree is in a shadow or out of it from its foot to its top, by where it stands."""
    from world.scenes import skypaint
    return skypaint.ground_light(arr, f, shadows=[(260, 319, 820, 244), (1240, 333, 560, 259), (420, 980, 560, 129), (1160, 937, 520, 144)],
                                 lights=[(760, 621, 1000, 287)], top=150, bottom=1120, shade=0x34463A, sun=0xFFF0D0, ks=0.36, kl=0.24, seed=6,
                                 depth=depth)


wp_far_paint.wants_depth = True


def wp_mid_paint(arr, f):
    """The near bank under a cloud's shadow from the left edge past the mill (the mill darker against the lit sky), the
    right part of the bank in the sun."""
    from world.scenes import skypaint
    return skypaint.ground_light(arr, f, shadows=[(300, 0, 1300, 0)], columns=True, ks=0.26, seed=7)


def _post_mill(pt, x, y, z, h, r):
    """A post mill (far; job 5): a squat brick roundhouse with a cone of thatch, the tarred timber body ("buck") turning on
    its post above it, its gable to the wind with the sails (the prop), a ladder and a tail pole down to the ground."""
    zr = z + h * 0.3
    pt.g(WP["brick"], outline=0.4).lathe([(0.01, 0), (r * 0.9, 0), (r * 0.86, h * 0.3), (0.01, h * 0.3)], (x, y, z), (x, y, zr), segs=12)
    pt.g(WP["thatch_dk"], outline=0.4).lathe([(0.01, 0), (r * 1.04, 0), (0.01, h * 0.12)], (x, y, zr), (x, y, zr + h * 0.12), segs=12)
    w, d, hb = r * 1.2, r * 1.0, h * 0.44
    zb = zr + h * 0.1
    box(pt.g(WP["wood"], outline=0.45), (x, y, zb + hb / 2), (w / 2, d / 2, hb / 2), p=6, cuts=1)
    kit.gable_roof(pt.g(WP["thatch_dk"], outline=0.45), x, y, zb + hb, w, d, h * 0.14, oh=0.8, along_x=False)
    gd = pt.g(WP["dark"], outline=0.0, highlight=False)
    box(gd, (x - w * 0.18, y - d / 2 - 0.4, zb + hb * 0.3), (w * 0.09, 0.3, hb * 0.12), p=4, cuts=1)
    gwd = pt.g(WP["wood"], outline=0.3)
    gwd.capsule((x + w * 0.3, y + d / 2, zb + 1), (x + w * 1.5, y + d / 2 + 10, z), 0.6)
    gwd.capsule((x + w * 0.5, y + d / 2, zb + 1), (x + w * 1.7, y + d / 2 + 10, z), 0.6)
    gwd.capsule((x + w * 0.1, y + d / 2, zb + hb * 0.4), (x + w * 1.9, y + d / 2 + 14, z + 2), 0.9)
    hub = _post_mill_hub(x, y, z, h, r)
    kit.note_anchor("mill", hub)
    return hub


def _post_mill_hub(x, y, z, h, r):
    """Where a `_post_mill`'s sails turn: on its front gable."""
    return (x, y - r * 0.5 - 1.0, z + h * 0.3 + h * 0.1 + h * 0.44 + h * 0.04)


def _hooiberg(pt, x, y, z, s=1.0, near=False):
    """A hay barrack: four poles and a square roof of thatch (three values) raised over the haystack, the roof pinned at
    the height the hay has reached."""
    gp = pt.g(WP["wood"] if not near else WP["bark"], outline=0.3 if near else 0.2)
    for dx, dy in ((-7, -7), (7, -7), (-7, 7), (7, 7)):
        gp.capsule((x + dx * s, y + dy * s, z - 1), (x + dx * s, y + dy * s, z + 30 * s), 0.55 * s)
    kit.pyramid3(pt, WP["thatch"], x, y, z + 20 * s, 16 * s, 9 * s, oh=1.6 * s, outline=0.3, courses=2 if near else 0, course_color=WP["thatch_dk"])
    pt.g(0xB8AC74, outline=0.3).lathe([(0.01, 0), (7.6 * s, 0), (7.0 * s, 12 * s), (2.4 * s, 18 * s), (0.01, 18.6 * s)], (x, y, z), (x, y, z + 18.6 * s),
                                      segs=12)


def _knotwilg(gt, gt2, gr, gl, gl2, x, y, z, h, seed=0, lean=0.06, age="mature", headg=None):
    """A pollard willow, a knotwilg (job 6, iteration 2): a short, stout, leaning trunk with bark furrows (an old one
    split open), crowned by a swollen knobbly club wider than the trunk, no rim; from the club a fan of thin straight
    rods, mostly upright, 1.5-3 times the trunk's height, the sky between them; small narrow silvery leaves along their
    upper parts like a haze. `age`: "young" (slim, short rods), "mature", "old" (fat, split, fewer and longer rods), "cut"
    (just pollarded: the bare knobbly head with short stubs). `h` is the trunk's height."""
    rnd = random.Random(seed)
    th = h * (0.85 if age == "young" else 1.0)
    rw = h * (0.15 if age == "young" else 0.24 if age == "old" else 0.19)
    hx, hz = x + lean * th, z + th
    gt.capsule((x, y, z - 3), (hx, y, hz - rw * 0.2), rw * 1.05, rw * 0.92)
    gt.blob((x, y, z + 0.5), (rw * 1.45, rw * 1.1, rw * 0.6), p=2.2, cuts=2)                  # the root flare
    for k in range(6 if age != "young" else 3):                                               # bark furrows
        a = -math.pi / 2 + rnd.uniform(-0.9, 0.9)
        f0, f1 = rnd.uniform(0.05, 0.3), rnd.uniform(0.6, 0.95)
        p0 = (x + (hx - x) * f0 + math.cos(a) * rw * 0.98, y + math.sin(a) * rw * 0.98, z + th * f0)
        p1 = (x + (hx - x) * f1 + math.cos(a) * rw * 0.9, y + math.sin(a) * rw * 0.9, z + th * f1)
        gt2.capsule(p0, p1, max(0.3, rw * 0.07))
    if age == "old":                                                                          # split open, hollow
        gt2.blob((x + (hx - x) * 0.5 - rw * 0.15, y - rw * 0.9, z + th * 0.45), (rw * 0.24, rw * 0.22, th * 0.3), p=2.4, cuts=2)
    knobs = 8 if age in ("old", "cut") else 6
    gh = gt if headg is None else headg
    for k in range(knobs):                                                                    # the swollen knobbly club
        a = 2 * math.pi * k / knobs + rnd.uniform(-0.4, 0.4)
        rr = rw * rnd.uniform(0.55, 0.8)
        gh.blob((hx + math.cos(a) * rw * 0.95, y + math.sin(a) * rw * 0.55, hz + rnd.uniform(-0.1, 0.55) * rw), (rr, rr * 0.85, rr * 0.8), p=2.2, cuts=2)
    gh.blob((hx, y, hz + rw * 0.4), (rw * 1.35, rw * 1.0, rw * 0.8), p=2.2, cuts=2)
    if age == "cut":
        # (job 6: nine light stubs read as a whisk broom at 1x) a few short stubs in the head's own dark wood: the
        # bare knobbly fist of a willow just pollarded
        for k in range(5):
            a = math.radians(-60 + 30 * k + rnd.uniform(-8, 8))
            L = h * rnd.uniform(0.05, 0.1)
            b0 = (hx + math.sin(a) * rw * 0.7, y + rnd.uniform(-0.5, 0.5) * rw, hz + rw * 0.4 + math.cos(a) * rw * 0.3)
            gh.capsule(b0, (b0[0] + math.sin(a) * L, b0[1], b0[2] + math.cos(a) * L), max(0.6, h * 0.035), max(0.45, h * 0.026))
        kit.note_base("tree:knotwilg", x, y, z, h)
        return (hx, y, hz)
    n = {"young": 9, "mature": 13, "old": 11}[age]
    for k in range(n):
        t = (k + 0.5) / n
        a = math.radians((-36 + 72 * t) * (1.0 if age != "old" else 1.15) + rnd.uniform(-5, 5) + lean * 30)
        L = th * rnd.uniform(1.6, 2.7) * (0.7 if age == "young" else 1.0) * (1.0 - 0.22 * abs(2 * t - 1))
        dy_ = rnd.uniform(-1, 1) * rw * 0.7
        b0 = (hx + math.sin(a) * rw * 0.55, y + dy_ * 0.3, hz + rw * 0.55)
        bend = rnd.uniform(-0.04, 0.06)                                                       # a slight outward curve
        mid = (hx + math.sin(a + bend) * L * 0.5, y + dy_ * 0.6, hz + rw * 0.55 + math.cos(a + bend) * L * 0.5)
        tip = (hx + math.sin(a) * L, y + dy_, hz + rw * 0.55 + math.cos(a) * L)
        r0 = max(0.42, h * 0.02)
        gr.capsule(b0, mid, r0, r0 * 0.75)
        gr.capsule(mid, tip, r0 * 0.75, max(0.3, r0 * 0.45))
        for j in range(11):                                                                   # the leaves: a silvery haze up the rod
            f = 0.3 + 0.7 * (j + rnd.uniform(0.1, 0.8)) / 11
            px, pz = hx + math.sin(a) * L * f, hz + rw * 0.55 + math.cos(a) * L * f
            side = 1 if (j + k) % 2 else -1
            ll = h * rnd.uniform(0.09, 0.13)
            (gl if (k + j) % 3 else gl2).blob((px + side * math.cos(a) * h * 0.045, y + dy_ * f - 0.7, pz - side * math.sin(a) * h * 0.045),
                                               (h * 0.028, h * 0.02, ll), p=2.0, cuts=1, rot=(0, math.degrees(a) + side * 18, 0))
    kit.note_base("tree:knotwilg", x, y, z, h)
    return (hx, y, hz)


def _hero_mill(pt, st, x, y, z, h, r, yaw):
    """The gallery mill (stellingmolen; job 6): an eight-sided brick base with its courses and an arched door; the stage
    round it, a plank platform with a white railing on diagonal braces; the thatched eight-sided body, its facets in three
    values (lit toward the sun, the camera face, the shaded side) with the reed's vertical lines, small windows and the
    stage door; the boat-shaped tarred cap turned `yaw` degrees so the sails face the camera's left; the windshaft out of
    its front to the sails' stock (the prop, at the returned hub); and at its back the tail pole with its struts down to
    the stage, where the winding wheel stands. Returns (hub, a window point)."""
    from mathutils import Matrix
    hb = h * 0.24
    zs = z + hb
    rb, rt = r * 0.9, r * 0.5
    seg = 8
    ang = [math.radians(22.5 + 45 * k) for k in range(seg)]

    def ring(rad, zz):
        return [(x + math.cos(a) * rad, y + math.sin(a) * rad, zz) for a in ang]

    def prism(color, r0, z0, r1, z1, outline=0.45):
        lo, hi = ring(r0, z0), ring(r1, z1)
        verts = lo + hi
        faces = [[k, (k + 1) % seg, seg + (k + 1) % seg, seg + k] for k in range(seg)] + [list(range(seg - 1, -1, -1)), list(range(seg, 2 * seg))]
        kit.faceted(pt, color, verts, faces, Matrix.Identity(4), outline=outline)
        return lo, hi

    # the brick base and its courses, on a plinth
    box(pt.g(WP["brick_dk"], outline=0.35), (x, y, z - 1.0), (r * 1.08, r * 1.08, 2.4), p=8, cuts=1)
    lo, hi = prism(WP["brick"], r, z, r * 0.95, zs)
    gco = pt.g(0x6E4436, outline=0.0, highlight=False)
    front = [k for k in range(seg) if math.sin(ang[k] + math.pi / 8) < -0.2 or math.sin(ang[(k + 1) % seg]) < -0.2]
    for k in range(seg):
        a0, a1 = ang[k], ang[(k + 1) % seg]
        if math.sin((a0 + a1) / 2 if abs(a1 - a0) < math.pi else a0 + math.pi / 8) > -0.15:
            continue                                     # only the facets that face the camera
        zz = z + 3.0
        while zz < zs - 1.5:
            t = (zz - z) / hb
            rr = r + (r * 0.95 - r) * t + 0.25
            gco.capsule((x + math.cos(a0) * rr, y + math.sin(a0) * rr, zz), (x + math.cos(a1) * rr, y + math.sin(a1) * rr, zz), 0.24)
            zz += 3.4
    gd = pt.g(WP["dark"], outline=0.0, highlight=False)
    gwt = pt.g(WP["white"], outline=0.3)
    fy = y - r * 0.93                                    # the camera facet (the octagon's flat faces the camera)
    gwt.slab([(x - 6.4, z), (x + 6.4, z), (x + 6.4, z + 15), (x, z + 19.4), (x - 6.4, z + 15)], fy - 0.4, 0.8)
    gd.slab([(x - 5, z), (x + 5, z), (x + 5, z + 14.2), (x, z + 18), (x - 5, z + 14.2)], fy - 1.0, 0.6)
    gwt.slab([(x + 11, z + 24), (x + 16, z + 24), (x + 16, z + 30), (x + 11, z + 30)], fy + 1.6 - 0.6, 0.6)
    gd.slab([(x + 11.8, z + 24.8), (x + 15.2, z + 24.8), (x + 15.2, z + 29.2), (x + 11.8, z + 29.2)], fy + 1.6 - 1.0, 0.5)
    # the stage: platform, braces under it, the railing round its front
    Rs = r * 1.85
    gst = pt.g(0x5A4A3C, outline=0.35)
    cyl(gst, (x, y, zs - 0.4), (x, y, zs + 1.4), Rs, bevel=0.3, segs=24)
    gbr = pt.g(0x4E4034, outline=0.3)
    for k in range(9):
        a = math.radians(200 + 140 * k / 8)
        gbr.capsule((x + math.cos(a) * Rs * 0.92, y + math.sin(a) * Rs * 0.92, zs - 0.2), (x + math.cos(a) * r * 0.98, y + math.sin(a) * r * 0.98, zs - (Rs - r) * 1.05),
                    0.75)
    grl = pt.g(WP["white"], outline=0.25)
    prev = None
    for k in range(15):
        a = math.radians(190 + 160 * k / 14)
        p0 = (x + math.cos(a) * Rs * 0.96, y + math.sin(a) * Rs * 0.96, zs + 1.4)
        grl.capsule(p0, (p0[0], p0[1], zs + 8.6), 0.4)
        if prev:
            grl.capsule((prev[0], prev[1], zs + 8.6), (p0[0], p0[1], zs + 8.6), 0.45)
            grl.capsule((prev[0], prev[1], zs + 5.0), (p0[0], p0[1], zs + 5.0), 0.3)
        prev = p0
    # the thatched body: facets in three values, the reed's lines, windows and the stage door
    zt = z + h
    lo, hi = prism(WP["thatch"], rb, zs + 1.4, rt, zt, outline=0.45)
    gth = pt.g(0x4A4236, outline=0.0, highlight=False)
    rnd = random.Random(5)
    for k in range(seg):
        a0, a1 = ang[k], ang[(k + 1) % seg]
        am = a0 + math.pi / 8
        if math.sin(am) > -0.3:
            continue
        for j in range(7):
            t = (j + 0.5 + rnd.uniform(-0.25, 0.25)) / 7
            pa = (math.cos(a0) * (1 - t) + math.cos(a1) * t, math.sin(a0) * (1 - t) + math.sin(a1) * t)
            b0 = (x + pa[0] * (rb + 0.3), y + pa[1] * (rb + 0.3), zs + 3 + rnd.uniform(0, 4))
            b1 = (x + pa[0] * (rt + 0.3), y + pa[1] * (rt + 0.3), zt - rnd.uniform(1, 6))
            gth.capsule(b0, b1, 0.26)
    win = None
    for f_ in (0.42, 0.7):
        zz = zs + (zt - zs) * f_
        rr = rb + (rt - rb) * f_
        yy = y - rr * 0.93 - 0.6
        gwt.slab([(x - 2.8, zz), (x + 2.8, zz), (x + 2.8, zz + 5.6), (x - 2.8, zz + 5.6)], yy, 0.5)
        gd.slab([(x - 2.0, zz + 0.8), (x + 2.0, zz + 0.8), (x + 2.0, zz + 4.8), (x - 2.0, zz + 4.8)], yy - 0.4, 0.4)
        win = win or (x, yy - 1, zz + 2.8)
    dx_ = -rb * 0.45
    gwt.slab([(x + dx_ - 3.6, zs + 1.4), (x + dx_ + 3.6, zs + 1.4), (x + dx_ + 3.6, zs + 12.4), (x + dx_ - 3.6, zs + 12.4)], y - rb * 0.86 - 0.8, 0.5)
    gd.slab([(x + dx_ - 2.8, zs + 1.4), (x + dx_ + 2.8, zs + 1.4), (x + dx_ + 2.8, zs + 11.6), (x + dx_ - 2.8, zs + 11.6)], y - rb * 0.86 - 1.2, 0.4)
    # the cap, turned to the wind: a boat-shaped hood of tarred boards with a ridge
    ps = math.radians(yaw)
    fwd = (-math.sin(ps), -math.cos(ps))
    cz = zt + rt * 0.32
    gcap = pt.g(0x4A4038, outline=0.45)
    gcap.blob((x, y, cz), (rt * 1.12, rt * 1.55, rt * 0.62), p=2.3, rot=(0, 0, -yaw), taper=(1.0, 0.75))
    gcap.capsule((x - fwd[0] * rt * 1.3, y - fwd[1] * rt * 1.3, cz + rt * 0.42), (x + fwd[0] * rt * 1.2, y + fwd[1] * rt * 1.2, cz + rt * 0.5), 1.1)
    gbd = pt.g(0x3A3230, outline=0.0, highlight=False)
    for j in (-0.5, 0.0, 0.5):
        gbd.capsule((x - fwd[0] * rt * 1.2 + fwd[1] * rt * j, y - fwd[1] * rt * 1.2 - fwd[0] * rt * j, cz + rt * 0.25),
                    (x + fwd[0] * rt * 1.1 + fwd[1] * rt * j, y + fwd[1] * rt * 1.1 - fwd[0] * rt * j, cz + rt * 0.3), 0.3)
    hub = (x + fwd[0] * rt * 1.75, y + fwd[1] * rt * 1.75, cz + rt * 0.32)
    gws = pt.g(0x5A4A3E, outline=0.35)
    gws.capsule((x + fwd[0] * rt * 0.6, y + fwd[1] * rt * 0.6, cz + rt * 0.12), hub, 2.2, 2.0)        # the windshaft
    box(gws, (hub[0], hub[1], hub[2]), (2.6, 2.6, 2.6), p=4, cuts=1, rot=(0, 0, -yaw))                  # its head
    # the tail and its struts down to the stage, the winding wheel at its foot
    back = (-fwd[0], -fwd[1])
    top_ = (x + back[0] * rt * 1.25, y + back[1] * rt * 1.25, cz)
    foot = (x + back[0] * Rs * 0.97, y + back[1] * Rs * 0.97, zs + 9.0)
    gtl = pt.g(0x5A4A3E, outline=0.35)
    gtl.capsule(top_, foot, 1.3, 1.0)
    side = (fwd[1], -fwd[0])
    for s_ in (-1, 1):
        gtl.capsule((x + back[0] * rt * 0.6 + side[0] * rt * 0.9 * s_, y + back[1] * rt * 0.6 + side[1] * rt * 0.9 * s_, cz - rt * 0.3),
                    (foot[0] * 0.3 + top_[0] * 0.7, foot[1] * 0.3 + top_[1] * 0.7, foot[2] * 0.3 + top_[2] * 0.7), 0.7)
    wc = (foot[0] + side[0] * 2.5, foot[1] + side[1] * 2.5, zs + 9.4)
    gwh = pt.g(0x4E4034, outline=0.3)
    nseg = 18
    for k in range(nseg):                               # the wheel's rim, in the tail's plane
        a0, a1 = 2 * math.pi * k / nseg, 2 * math.pi * (k + 1) / nseg
        p0 = (wc[0] + back[0] * math.cos(a0) * 7.6, wc[1] + back[1] * math.cos(a0) * 7.6, wc[2] + math.sin(a0) * 7.6)
        p1 = (wc[0] + back[0] * math.cos(a1) * 7.6, wc[1] + back[1] * math.cos(a1) * 7.6, wc[2] + math.sin(a1) * 7.6)
        gwh.capsule(p0, p1, 0.6)
    for k in range(6):
        a = math.pi * k / 3
        gwh.capsule(wc, (wc[0] + back[0] * math.cos(a) * 7.2, wc[1] + back[1] * math.cos(a) * 7.2, wc[2] + math.sin(a) * 7.2), 0.35)
    kit.note_anchor("mill", hub)
    kit.note_building(x, y, z, r * 2, r * 2, 0.0, landmark=True)
    return hub, win


def _hero_sails(length=92.0, width=17.0, yaw=40.0, cloth="#E4D8BE", frame="#40352E", hub="#3A302A"):
    """The gallery mill's sails, turned with its cap (`yaw`, a parent joint), on joint `s`: four lattice sails with their
    leading-edge boards, each with its cloth set to about two thirds of its width (working in a light wind) and the rest
    furled in a roll along it. Four-fold symmetry: frames turn `s` 22.5 degrees each over 90."""
    def build(rig):
        rig.joint("y", "all", (0, 0, 0))
        rig.joint("s", "y", (0, 0, 0))
        st_, cl, fu = Geo(), Geo(), Geo()
        for k in range(4):
            a = math.pi / 2 * k + math.pi / 4
            ca, sa = math.cos(a), math.sin(a)
            st_.capsule((0, -1.6, 0), (ca * length, -1.6, sa * length), 1.5, 0.9)
            px, pz = -sa, ca
            for j in range(8):                           # the lattice bars across
                t = 0.18 + j * 0.114
                st_.capsule((ca * length * t, -2.2, sa * length * t), (ca * length * t + px * width, -2.2, sa * length * t + pz * width), 0.4)
            st_.capsule((ca * length * 0.17 + px * width, -2.2, sa * length * 0.17 + pz * width), (ca * length + px * width, -2.2, sa * length + pz * width), 0.55)
            st_.capsule((ca * length * 0.17 - px * 3.0, -2.0, sa * length * 0.17 - pz * 3.0), (ca * length - px * 3.0, -2.0, sa * length - pz * 3.0), 0.5)
            c0, c1 = 0.2, 0.97                           # the cloth, set to two thirds of the sail's width
            cl.slab([(ca * length * c0 + px * 0.9, sa * length * c0 + pz * 0.9), (ca * length * c1 + px * 0.9, sa * length * c1 + pz * 0.9),
                     (ca * length * c1 + px * width * 0.66, sa * length * c1 + pz * width * 0.66),
                     (ca * length * c0 + px * width * 0.66, sa * length * c0 + pz * width * 0.66)], -1.2, 0.5)
            fu.capsule((ca * length * 0.2 + px * width * 0.72, -1.4, sa * length * 0.2 + pz * width * 0.72),
                       (ca * length * 0.97 + px * width * 0.72, -1.4, sa * length * 0.97 + pz * width * 0.72), 0.9)
        rig.part("s", st_, frame, outline=0.4)
        rig.part("s", cl, cloth, outline=0.3)
        rig.part("s", fu, "#C8B898", outline=0.3)
        rig.part("s", Geo().sphere((0, -3.0, 0), 3.4), hub, outline=0.3)
    return build


def _trekschuit():
    """A trekschuit (a towed passenger barge, facing right): a long low tarred hull with a lighter rubbing strake, a long
    low cabin with a row of small square windows under its rounded roof, the short tow mast in the fore third with the
    line running forward and up to the horse on the towpath (WP_TOW_DX ahead), the big rudder and the skipper at the
    tiller. No round ports: nothing on it reads as a face."""
    def build(rig):
        g = Geo()
        g.blob((0, 0, 3.2), (40, 6.8, 4.2), p=2.6, taper=(0.82, 1.0))
        rig.part("all", g, "#3E342C", outline=0.5)
        rig.part("all", Geo().capsule((-37, -6.6, 6.4), (37, -6.6, 6.4), 0.7), "#6A5A48", outline=0.0)
        rig.part("all", box_geo((-6, 0, 11), (26, 5.6, 4.4)), "#5E6A50", outline=0.45)
        rig.part("all", Geo().blob((-6, 0, 15.6), (27.2, 6.4, 1.8), p=2.4), "#4A4038", outline=0.4)
        gw, gf = Geo(), Geo()
        for k in range(9):
            wx = -28 + k * 5.6
            gf.slab([(wx - 1.7, 9.6), (wx + 1.7, 9.6), (wx + 1.7, 13.2), (wx - 1.7, 13.2)], -5.8, 0.3)
            gw.slab([(wx - 1.1, 10.2), (wx + 1.1, 10.2), (wx + 1.1, 12.6), (wx - 1.1, 12.6)], -6.1, 0.3)
        rig.part("all", gf, "#D8CCB0", outline=0.0)
        rig.part("all", gw, "#2E2A28", outline=0.0)
        rig.part("all", Geo().capsule((24, 0, 7), (24, 0, 30), 0.9, 0.7), "#6E5A46", outline=0.35)
        rig.part("all", Geo().slab([(-44, 1.5), (-38, 1.5), (-38.5, 11), (-43, 9)], -0.4, 0.8), "#3E342C", outline=0.4)
        rig.part("all", Geo().capsule((-41, 0, 10), (-30, 0, 13), 0.5), "#6E5A46", outline=0.2)
        rig.part("all", Geo().lathe([(0.2, 0), (2.2, 0), (2.0, 4.6), (1.4, 6.4), (0.2, 6.8)], (-33, 0, 7.6), (-33, 0, 14.4), segs=10), "#3E4448", outline=0.3)
        rig.part("all", Geo().sphere((-32.8, -0.6, 15.6), 1.4), "#C8A688", outline=0.25)
        rig.part("all", Geo().lathe([(0.01, 0), (2.8, 0), (2.6, 0.4), (1.3, 0.6), (1.2, 2.0), (0.01, 2.2)], (-32.8, -0.6, 16.6), (-32.8, -0.6, 18.8), segs=10),
                 "#2E2A28", outline=0.25)
        # the tow line, sagging a little, from the mast's head to the horse's harness on the towpath
        hx_, hy_, hz_ = WP_TOW_DX + 8.0, WP_TOW[0] - WP_BOAT_Y, (WP_TOW[1] - WP_CANAL[2]) + 13.0
        pts = []
        for k in range(7):
            t = k / 6
            pts.append((24 + (hx_ - 24) * t, hy_ * t, 30 + (hz_ - 30) * t - 3.2 * math.sin(math.pi * t)))
        ln = Geo()
        for a, b in zip(pts, pts[1:]):
            ln.capsule(a, b, 0.3)
        rig.part("all", ln, "#4A4036", outline=0.0)
    return build


def _tow_horse(size=0.72):
    """The towing horse walking right along the towpath (legs on their own joints for `walk4_pose`), in its collar and
    traces to a swingletree behind, the boy (jagertje) riding it."""
    coat, coat_dk, mane = "#6E5440", "#54402F", "#2E2622"

    def build(rig):
        s = size
        for leg, (x, y) in {"lf": (9.0, -3.0), "lb": (-8.0, -3.0), "rf": (9.0, 3.0), "rb": (-8.0, 3.0)}.items():
            rig.joint(leg, "all", (x * s, y * s, 15 * s))
            rig.part(leg, Geo().capsule((x * s, y * s, 1.0 * s), (x * s, y * s, 15.5 * s), 1.4 * s, 2.1 * s), coat_dk if y > 0 else coat, outline=0.5)
            rig.part(leg, Geo().blob((x * s + 0.3 * s, y * s, 1.0 * s), (1.7 * s, 1.5 * s, 1.0 * s), p=2.6), "#2E2622", outline=0.3)
        rig.joint("body", "all", (0, 0, 16 * s))
        rig.part("body", Geo().blob((0.5 * s, 0, 19.5 * s), (12.5 * s, 5.0 * s, 5.6 * s), p=2.3), coat, outline=0.6)
        rig.part("body", Geo().capsule((-12 * s, 0, 22 * s), (-14.5 * s, 0, 12 * s), 1.4 * s, 0.9 * s), mane, outline=0.3)
        rig.part("body", Geo().blob((9.6 * s, 0, 22.5 * s), (2.0 * s, 4.8 * s, 4.6 * s), p=2.2, rot=(0, -20, 0)), "#3E302A", outline=0.4)
        tr = Geo()
        for side in (-1, 1):
            tr.capsule((9 * s, side * 4.8 * s, 21 * s), (-16 * s, side * 4.0 * s, 17 * s), 0.35 * s)
        tr.capsule((-16 * s, -5 * s, 17 * s), (-16 * s, 5 * s, 17 * s), 0.6 * s)
        rig.part("body", tr, "#3A302A", outline=0.2)
        rig.joint("head", "body", (11 * s, 0, 24 * s))
        rig.part("head", Geo().capsule((10 * s, 0, 23 * s), (15.5 * s, 0, 31 * s), 3.2 * s, 2.4 * s), coat, outline=0.5)
        rig.part("head", Geo().capsule((9.0 * s, 0, 26 * s), (14.4 * s, 0, 33.6 * s), 1.0 * s, 0.8 * s), mane, outline=0.3)
        rig.part("head", Geo().blob((18.6 * s, 0, 30 * s), (4.6 * s, 2.2 * s, 2.2 * s), p=2.2, rot=(0, 36, 0), taper=(1.0, 0.7)), coat, outline=0.5)
        rig.part("head", Geo().blob((15.6 * s, 0, 34.0 * s), (0.8 * s, 0.6 * s, 1.6 * s), p=2.0), coat_dk, outline=0.2)
        # the boy astride, in a blue smock and a cap
        rig.part("body", Geo().lathe([(0.2, 0), (3.2 * s, 0), (2.8 * s, 4 * s), (2.0 * s, 7.4 * s), (0.2, 8 * s)], (-1 * s, -0.4 * s, 24 * s),
                                     (-1 * s, -0.4 * s, 32 * s), segs=10), "#5A6E86", outline=0.4)
        rig.part("body", Geo().capsule((-1 * s, -3.6 * s, 25 * s), (1.5 * s, -4.4 * s, 19 * s), 1.0 * s), "#4A4440", outline=0.3)
        rig.part("body", Geo().sphere((-0.6 * s, -0.6 * s, 34.2 * s), 2.0 * s), "#D0A888", outline=0.35)
        rig.part("body", Geo().blob((-0.8 * s, -0.6 * s, 35.8 * s), (2.3 * s, 2.2 * s, 1.1 * s), p=2.2), "#3A3634", outline=0.3)
    return build


def _reeds(g, g2, x0, x1, y, z, seed, h=12.0):
    """A reed bed along the water's edge: clumps of thin leaning blades, some with brown plumes."""
    rnd = random.Random(seed)
    x = x0
    while x < x1:
        for k in range(rnd.randint(5, 9)):
            a = math.radians(rnd.uniform(-16, 16) + 4)
            L = h * rnd.uniform(0.6, 1.1)
            bx = x + rnd.uniform(-3, 3)
            yy = y + rnd.uniform(-2.5, 2.5)
            g.capsule((bx, yy, z - 1), (bx + math.sin(a) * L, yy, z - 1 + math.cos(a) * L), 0.5, 0.2)
            if k % 3 == 0:
                g2.blob((bx + math.sin(a) * L, yy - 0.3, z - 1 + math.cos(a) * L), (0.8, 0.6, 2.0), p=2.0, cuts=1, rot=(0, math.degrees(a), 0))
        x += rnd.uniform(4, 9)


def wp_mid(st, P):
    pt = Parts()
    rnd = random.Random(137)
    # the near bank: one continuous dyke slope from the lane up to the canal's edge, a gentle uneven crest
    def bank_z(x, y):
        if y < 0.0:
            return 30.0 + y * 0.3
        t = min(1.0, max(0.0, y / 56.0))
        crest = 41.0 + 1.1 * math.sin(x / 97.0 + 0.6) + 0.6 * math.sin(x / 41.0 + 2.1)
        z = 30.0 + (crest - 30.0) * (t * t * (3 - 2 * t))
        if y > 56.0:
            z = crest - (y - 56.0) * 1.1
        return z
    gb = pt.g(WP["near"], outline=0.0)
    kit.terrain(gb, -300, 1700, -44, 62, bank_z, step_x=10.0, step_y=4.0)
    G = kit.Ground(gb)
    gtu, gtu2 = pt.g(WP["near_lt"], outline=0.0), pt.g(WP["near_dk"], outline=0.0)
    for k in range(64):                                  # tufts on the bank, in drifts
        x = rnd.uniform(-290, 1690)
        y = rnd.uniform(14, 54)
        z = bank_z(x, y)
        (gtu if k % 3 else gtu2).blob((x, y, z + 0.4), (rnd.uniform(2, 5), 1.6, rnd.uniform(0.8, 1.6)), p=2.2, cuts=1)
    # the timber revetment along the water, in stretches (a plank wall on posts), reeds where it gives way
    gpo, gpl = pt.g(WP["bark"], outline=0.3), pt.g(0x5A4A3C, outline=0.3)
    reeds = ((-230, -170), (186, 234), (580, 700), (880, 1010), (1150, 1230))
    edges = [-300.0] + [v for ab in reeds for v in ab] + [1700.0]
    for a, b in zip(edges[0::2], edges[1::2]):
        x = a
        while x < b:
            nx_ = min(b, x + rnd.uniform(14, 22))
            za, zb_ = bank_z(x, 58), bank_z(nx_, 58)
            gpl.slab([(x, za - 3.5), (nx_, zb_ - 3.5), (nx_, zb_ + 0.6), (x, za + 0.6)], 58.2, 1.0)
            if rnd.random() < 0.7:
                gpo.capsule((x, 57.6, za - 3), (x + rnd.uniform(-0.4, 0.4), 57.6, za + rnd.uniform(1.4, 2.6)), 0.95)
            x = nx_
    grd, grd2 = pt.g(WP["reed"], outline=0.2), pt.g(WP["reed_lt"], outline=0.0)
    for k, (a, b) in enumerate(reeds):
        _reeds(grd, grd2, a, b, 56, bank_z((a + b) / 2, 56), seed=300 + k, h=13.0)
    # the gallery mill on the dyke
    mx, my, mz, mh, mr, myaw, _L = WP_HERO
    hub, mwin = _hero_mill(pt, st, mx, my, mz, mh, mr, myaw)
    st.mark("gallery mill", "near", (mx - 46, my - 40, mz), (mx + 46, my + 40, mz + mh + 34))              # (job 6: the HUD fit guard)
    st.light(mwin, 4)
    # knotwilgen along the bank, of their own ages and spacing (one just cut back to its knob): the left frames (desktop
    # and phone), a pair past the gate, the right frames; nothing tall where the drawbridge shows behind (x 790-1270)
    gbk, gbk2 = pt.g(WP["bark"], outline=0.4), pt.g(0x382E26, outline=0.0)
    ghd = pt.g(WP["head"], outline=0.4)
    grod = pt.g(WP["rod"], outline=0.2)
    glf, glf2 = pt.g(WP["leaf"], outline=0.0), pt.g(WP["leaf_dk"], outline=0.0)
    for k, (x, y, h, lean, age) in enumerate(((-156, 48, 27, 0.08, "old"), (-118, 50, 21, -0.06, "mature"), (-88, 47, 16, 0.1, "young"),
                                              (118, 49, 26, 0.06, "old"), (156, 51, 20, -0.08, "mature"), (190, 48, 14, 0.08, "cut"),
                                              (520, 49, 18, 0.05, "cut"), (550, 47, 23, -0.08, "mature"), (1100, 50, 17, 0.1, "young"),
                                              (1138, 48, 14, -0.04, "cut"), (1300, 48, 27, -0.06, "old"), (1334, 51, 21, 0.08, "mature"))):
        _knotwilg(gbk, gbk2, grod, glf, glf2, x, y, G.at(x, y, 40.0) - 1, h, seed=820 + k, lean=lean, age=age, headg=ghd)
    # (job 6: the HUD fit guard) the knotwilg groups as near pieces
    for (name, x0_, x1_, h_) in (("willows L", -196, -64, 27), ("willows ML", 80, 214, 26), ("willows M", 494, 586, 23), ("willows R", 1074, 1160, 17),
                                 ("willows RR", 1260, 1366, 27)):
        st.mark(name, "near", (x0_, 40, 40), (x1_, 56, 40 + 3.6 * h_))
    # the white gate in the fence along the bank, the cattle's way down to the water
    gfe = pt.g(WP["wood"], outline=0.25)
    gx0 = 418.0                                          # the gate's hinge post
    for x in list(range(374, int(gx0) - 2, 11)) + list(range(int(gx0) + 54, 506, 11)):
        z = bank_z(x, 40)
        gfe.capsule((x, 40, z - 1), (x, 40, z + 9), 0.6)
    gfe.capsule((374, 40, bank_z(374, 40) + 7.5), (gx0, 40, bank_z(gx0, 40) + 7.5), 0.4)
    gfe.capsule((gx0 + 42, 40, bank_z(gx0 + 42, 40) + 7.5), (506, 40, bank_z(506, 40) + 7.5), 0.4)
    gwg = pt.g(WP["white"], outline=0.4)
    zg = bank_z(gx0 + 21, 40)
    for gx in (gx0, gx0 + 42):
        gwg.capsule((gx, 40, zg - 2), (gx, 40, zg + 13), 1.2)
        gwg.sphere((gx, 40, zg + 13.6), 1.5)
    for gz in (2.5, 6.0, 9.5):
        gwg.capsule((gx0 + 2, 40, zg + gz), (gx0 + 40, 40, zg + gz + 0.8), 0.65)
    gwg.capsule((gx0 + 2, 40, zg + 11.6), (gx0 + 40, 40, zg + 12.4), 0.8)
    gwg.capsule((gx0 + 2, 40, zg + 1.5), (gx0 + 40, 40, zg + 11), 0.65)
    # a hay barrack on the right (the phone's right frame)
    _hooiberg(pt, 1256, 36, G.at(1256, 36, 40.0) - 1, 1.6, near=True)
    # cows on the dyke, each its own pose: grazing, lying, standing, a calf
    gcw, gck = pt.g(WP["cow"], outline=0.4), pt.g(WP["cow_dk"], outline=0.3)
    for k, (x, y, fl, pose, s_) in enumerate(((178, 26, 1, "graze", 1.0), (640, 24, -1, "lie", 1.0), (684, 30, 1, "stand", 0.7), (1066, 28, -1, "graze", 1.0))):
        zb = bank_z(x, y)
        zc = zb + (6 if pose == "lie" else 10) * s_
        (gck if k == 2 else gcw).blob((x, y, zc), (9 * s_, 4 * s_, 5 * s_), p=2.4)
        (gcw if k == 2 else gck).blob((x - 2 * fl * s_, y - 2.5, zc + 1.5 * s_), (4 * s_, 1.4 * s_, 3 * s_), p=2.2)
        hz_ = {"graze": zb + 4.5 * s_, "lie": zb + 8 * s_, "stand": zb + 12 * s_}[pose]
        gck.blob((x + 10 * fl * s_, y - 1, hz_), (3 * s_, 2.4 * s_, 2.6 * s_), p=2.2)
        if pose != "lie":
            for lx in (-6, 6):
                gck.capsule((x + lx * s_, y, zc - 4 * s_), (x + lx * s_, y, zb - 0.5), 1.0 * s_)
    pt.flush(st)


def box_geo(c, r):
    return Geo().blob(c, r, p=6, cuts=1)


def wp_props():
    ty, tz = WP_TOW
    mills = [_scr((_post_mill_hub if kind == "post" else kit.windmill_hub)(x, y, WP_LAND_Z + 6, h, r), WP_FAR_E) for (x, y, h, r, kind) in WP_MILLS]
    mx, my, mz, mh, mr, myaw, L = WP_HERO
    rt = mr * 0.5
    ps = math.radians(myaw)
    hub = (mx - math.sin(ps) * rt * 1.75, my - math.cos(ps) * rt * 1.75, mz + mh + rt * 0.32 + rt * 0.32)
    big = _scr(hub, WP_MID_E)
    boat_y = _scr((0, WP_BOAT_Y, WP_CANAL[2]), WP_FAR_E)[1]
    horse_y = _scr((0, ty, tz), WP_FAR_E)[1]
    plist = [
        Prop("sail", "far", fauna.windmill_sails(sail="#E8E4D8", frame="#5A4E44", length=26, width=5.4), [{"s": {"r": -22.5 * f}} for f in range(4)],
             (60, 30, 30), mills[0][1]),
        Prop("hsail", "mid", _hero_sails(length=L, yaw=myaw), [{"y": {"rz": -myaw}, "s": {"r": -22.5 * f}} for f in range(4)],
             (2 * L + 12, L + 6, L + 6), big[1], ppl=0.8),
        Prop("barge", "far", _trekschuit(), [{}], (2 * (WP_TOW_DX + 14), 36, 6), boat_y),
        Prop("horse", "far", _tow_horse(0.72), [fauna.walk4_pose(f, swing=16, bob=0.6, head=2.0) for f in range(4)], (40, 30, 3), horse_y),
    ]
    plist.append(PaintedProp("cshadow", "far", lambda i: soft_blob(150, 22, 0x3E4A3A, alpha=0.18, lumps=6, seed=57, edge=0.7), 1, ax=0.5, ay=0.62,
                             ppl=0.3))
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in range(4)], "fps": 3, "at": mills[0]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (1, 2, 3, 0)], "fps": 2.6, "at": mills[1]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (2, 3, 0, 1)], "fps": 3.4, "at": mills[2]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (0, 1, 2, 3)], "fps": 2.8, "at": mills[3]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (3, 0, 1, 2)], "fps": 3.1, "at": mills[4]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (1, 2, 3, 0)], "fps": 2.7, "at": mills[5]},
        {"kind": "loop", "layer": "mid", "frames": [f"hsail_{i}" for i in range(4)], "fps": 2.6, "at": big},
        # the story: the trekschuit towed along the ringvaart by the horse on the towpath, which crosses the drawbridge
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 150, "keys": [[0, -420, boat_y, 1], [124, 1660, boat_y, 1]],
         "group": [{"frames": ["barge_0"]}, {"frames": [f"horse_{i}" for i in range(4)], "dx": WP_TOW_DX, "dy": round(horse_y - boat_y, 1)}]},
        # a cloud's shadow drifting over the fields with the wind
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 150, "keys": [[0, -480, -128, 1], [150, 1680, -134, 1]], "group": [{"frames": ["cshadow_0"]}]},
    ]
    return plist, sprites


SCENES = {
    "classic": Scene("gunpowder", "classic", SF_PAL, sf_far, sf_mid, back=sf_back, sky=SF_SKY, props=sf_props,
                     # a pale coast: light skies grade it gently (Winterfall washed the fort out at 0.5)
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.4}, ground="earth",
                     # the fort stands low in the far strip: clear at the strip's foot, the haze toward the horizon
                     # (job 6, the value ladder); the sky and the light on the coast painted
                     look={"back": (0.25, 0.3, 0.4), "far": (0.11, 0.3, 0.04), "mid": (0.02, 0.0, 0.0)},
                     paint={"back": skies.coast, "far": sf_far_paint, "mid": sf_mid_paint}),
    "treasure_cove": Scene("gunpowder", "treasure_cove", TC_PAL, tc_far, tc_mid, back=tc_back, sky=TC_SKY, props=tc_props,
                           hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.55}, ground="earth",
                           # job 6, the value ladder: the far strip lighter and cooler toward the horizon (the islands, the
                           # far sea), clear at its front (the fort's islet); the near strip at full value; the sky and the
                           # light on the sea and the land painted
                           look={"back": (0.25, 0.3, 0.4), "far": (0.12, 0.34, 0.0), "mid": (0.02, 0.0, 0.0)},
                           paint={"back": skies.cove, "far": tc_far_paint, "mid": tc_mid_paint},
                           # (the basalt's columns and the pinnate palms cost bytes: the far strip a step lower in
                           # quality keeps the scene in its 110 KB)
                           quality={"far": 80}),
    "windmill_polder": Scene("gunpowder", "windmill_polder", WP_PAL, wp_far, wp_mid, back=wp_back, sky=WP_SKY, props=wp_props,
                             hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                             # job 6, the value ladder: the far strip lighter and cooler toward its horizon and clearer at its
                             # front (the canal, the bridge), the near strip at full value; the sky and the fields' cloud
                             # shadows painted
                             look={"back": (0.3, 0.3, 0.42), "far": (0.16, 0.36, 0.06), "mid": (0.02, 0.0, 0.0)},
                             paint={"back": skies.polder, "far": wp_far_paint, "mid": wp_mid_paint}),
}
