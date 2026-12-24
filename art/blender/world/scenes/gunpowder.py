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

from ageborn_art.geometry import Geo

from world.scenes import fauna, kit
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
SF_SKY = {"top": "#8FB8D2", "bottom": "#EAE8DE", "horizon": "#F2F0E6", "cloudTint": "#F8F8F4", "celestial": "sun",
          "sunAt": [240, -540, 40], "clouds": 1.0}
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
    headland with a sheer cliff to the sea right of the fort, and cloud banks in two layers over the upper sky (world
    wave B)."""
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
    # cloud banks: a higher row of three (bases at screen y about -440 to -460, tops to -545), a lower row of two between
    # them (bases about -340, tops about -395); clear of the sun's disc (x 240, y -540)
    for x, y, z, w, h, seed in ((-40, 2100, 258, 300, 70, 11), (560, 2200, 269, 360, 84, 12), (1240, 2100, 262, 320, 74, 13),
                                (250, 1900, 175, 240, 54, 14), (900, 1900, 182, 260, 58, 15)):
        _cloud_bank(st, x, y, z, w, h, seed)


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
    gw = pt.g(SF["foam"], outline=0.0, highlight=False)
    for i in range(110):
        x = rnd.uniform(-260, 1460)
        y = rnd.uniform(520, 1400)
        L = rnd.uniform(10, 24) * (1.0 - (y - 520) / 1400)
        gw.capsule((x - L, y, SF_SEA_Z + 0.5), (x + L, y, SF_SEA_Z + 0.5), 1.6, 1.4)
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
    for k, (x, y, w, roof, yaw) in enumerate(((-210, 420, 18, SF["tile"], 12), (-176, 430, 14, SF["slate"], -8), (-60, 420, 16, SF["tile"], 6), (40, 426, 14, SF["slate"], -12))):
        zz = SF_SEA_Z + (52, 52, 44, 30)[k] * 0.7 + (52, 52, 44, 30)[k] * 0.42 - 6
        kit.timber_house(pt, x, y, zz, w, 10, 8, 0.6, 9, plaster=SF["plaster"], timber=SF["plaster"], roof=roof, base=SF["stone_dk"], dark=SF["dark"],
                         yaw=yaw, jetty=0.0, chimney=None, seed=80 + k, outline=0.3)
    gtc, gtc2, gtt = pt.g(SF["poplar"], outline=0.3), pt.g(SF["poplar_dk"], outline=0.3), pt.g(SF["wood"], outline=0.0)
    for k in range(12):
        x = rnd.uniform(-250, 160)
        kit.broadleaf(gtc if k % 2 else gtc2, gtt, x, 440 + rnd.uniform(-10, 10), rnd.uniform(16, 22), rnd.uniform(6, 8), seed=850 + k,
                      z=SF_SEA_Z + 40 - abs(x + 60) * 0.08)
    gdn = pt.g(SF["dune"], outline=0.0)
    gdn.blob((250, 380, SF_SEA_Z), (120, 30, 7), p=2.4, cuts=3)
    # 3. the fort's headland: a green plateau with cliffs to the sea, surf at their foot, a gentle glacis
    # round the fort, a quay with boats below it
    fx, fy, fz, fh, frb = SF_FORT
    kit.hill(pt.g(SF["grass"], outline=0.0), fx, fy + 20, SF_SEA_Z, 300, 130, fz + 6 - SF_SEA_Z, seed=40, jag=0.03, p=3.4)
    for L, (zc, rz, half) in enumerate(((SF_SEA_Z + 12, 16, 300), (SF_SEA_Z + 34, 15, 280), (SF_SEA_Z + 54, 10, 250))):
        n = max(3, int(half / 30))
        for k in range(n):
            x = fx - half + (k + 0.5) * 2 * half / n + rnd.uniform(-10, 10)
            yfront = fy + 20 - 130 * (1 - min(1.0, abs((x - fx) / 300)) ** 3.4) ** (1 / 3.4)
            rock(gr if (k + L) % 3 else gr2, (x, yfront + 10 + L * 10, zc + rnd.uniform(-5, 5)), (half / n + rnd.uniform(8, 16), 26, rz * rnd.uniform(0.7, 1.25)),
                 seed=30 + L * 40 + k, jag=0.28, p=2.4)
    gsf = pt.g(SF["foam"], outline=0.0, highlight=False)
    for k in range(26):
        x = fx - 300 + k * 24 + rnd.uniform(-6, 6)
        yfront = fy + 20 - 130 * (1 - min(1.0, abs((x - fx) / 300)) ** 3.4) ** (1 / 3.4)
        gsf.blob((x, yfront + 4, SF_SEA_Z + 1.0), (rnd.uniform(9, 16), 3.0, 1.4), p=2.2, cuts=2)
    kit.hill(pt.g(SF["grass_dk"], outline=0.0), fx, fy, fz - 12, frb * 1.6, frb * 1.0, 13, seed=41, jag=0.03, p=2.8)
    ditch = kit.star_outline(fx, fy, frb * 1.24, yaw=-8.0, front=-45.0)
    kit.plate(pt.g(SF["stone_dk"], outline=0.3), kit.star_outline(fx, fy, frb * 1.3, yaw=-8.0, front=-45.0), fz - 9, fz + 1.4)
    kit.plate(pt.g(SF["sea_dk"], finish="gloss", outline=0.0), ditch, fz - 9, fz + 1.8)
    box(pt.g(SF["stone_dk"], outline=0.3), (fx - 236, 330, SF_SEA_Z + 4), (30, 8, 5), p=6, cuts=1, rot=(0, 0, 8))
    # 4. the star fort (the signature)
    # (world wave B: more contrast, a darker plinth and slate under a firmer outline round the pale walls)
    out = kit.star_fort(pt, fx, fy, fz, fh, frb, yaw=-8.0, stone=SF["stone"], stone_dk=0xAEA286, cord=SF["cord"], grass=SF["grass_lt"],
                        roof=0x5C5860, roof2=SF["tile"], dark=SF["dark"], outline=0.55)
    for w in out["windows"]:
        st.light(w, 3)
    # cannon on the front bastions
    gi = pt.g(SF["iron"], outline=0.3)
    inner = kit.star_outline(fx, fy, frb * 0.86, yaw=-8.0, front=-45.0)
    for k in (0, 3):
        for idx in (1, 3):
            tx, ty = inner[k * 5 + idx]
            gi.capsule((tx, ty, fz + fh + 3.2), (tx + (tx - fx) * 0.1, ty + (ty - fy) * 0.1 - 1, fz + fh + 3.6), 1.4, 1.0)
    # 5. the right: cliffs and the lighthouse on its rock
    lx, ly, lz = SF_LIGHT
    for k, (x, rx, h) in enumerate(((1060, 110, 40), (1190, 90, 56), (1330, 140, 62), (1460, 120, 50))):
        rock(gr if k % 2 else gr2, (x, 480, SF_SEA_Z + h * 0.5), (rx, 44, h * 0.6), seed=50 + k, jag=0.18, p=2.8)
        kit.hill(gg if k % 2 else gg2, x, 490, SF_SEA_Z + h * 0.82, rx * 1.02, 46, h * 0.34, seed=60 + k, jag=0.04, p=2.6)
    lamp = _lighthouse(pt, st, lx, ly, lz)
    del lamp
    box(pt.g(SF["plaster"], outline=0.3), (lx + 18, ly + 4, lz + 5), (8, 6, 5), p=7, cuts=2)
    kit.gable_roof(pt.g(SF["tile"], outline=0.3), lx + 18, ly + 4, lz + 10, 16, 12, 6)
    # a frigate at anchor in the bay and two fishing boats (static: the moving ships sail beyond the fort)
    fauna.frigate(size=1.0, hull="#52443A")(kit.StaticRig(pt, (250, 640, SF_SEA_Z), s=1.0, flip=True))
    fauna.sloop(size=0.5, hull="#6A5642")(kit.StaticRig(pt, (60, 560, SF_SEA_Z), s=1.0))
    fauna.rowboat(hull="#6A5642", inner="#4A3B2E")(kit.StaticRig(pt, (330, 470, SF_SEA_Z - 1), s=1.4))
    # rocks in the water, a buoy
    for i, (x, s_) in enumerate(((200, 1.0), (760, 0.7), (960, 1.0), (1050, 0.6))):
        rock(gr2, (x, 360 + i * 10, SF_SEA_Z), (14 * s_, 10, 9 * s_), seed=70 + i, jag=0.25)
    pt.flush(st)


def sf_mid(st, P):
    pt = Parts()
    rnd = random.Random(59)
    # the bank: dunes on the far left and right, farmland between
    g, gd_ = pt.g(SF["grass"], outline=0.0), pt.g(SF["dune"], outline=0.0)
    for i in range(15):
        x = -300 + i * 130
        dune = x < -60 or x > 1120
        rock(gd_ if dune else g, (x, 80, 8), (96, 60, 40 + rnd.uniform(0, 12)), seed=i, jag=0.05, p=2.4)
    gm, gm2 = pt.g(SF["marram"], finish="hair", outline=0.3), pt.g(SF["grass_dk"], finish="hair", outline=0.3)
    for i in range(80):
        x = rnd.uniform(-250, 1450)
        dune = x < -60 or x > 1120
        kit.round_bush(gm if dune else gm2, x, rnd.uniform(26, 46), rnd.uniform(4, 7), seed=1000 + i, z=rnd.uniform(36, 46), flat=0.7 if dune else 0.6)
    # crop rows in the middle fields (low: the fort stands behind them at the game's camera)
    gc1, gc2 = pt.g(SF["crop"], outline=0.3), pt.g(SF["crop2"], outline=0.3)
    for r in range(4):
        gcr = gc1 if r % 2 else gc2
        for x in range(180 + r * 6, 500, 9):
            gcr.blob((x, 96 + r * 8, 44), (4.2, 3.0, 3.2), p=2.2, cuts=2)
    # stooks in the field, a few sheep, a low stone wall along the track
    gst = pt.g(SF["crop"], outline=0.4)
    for k, x in enumerate((206, 236, 300, 330, 404, 434)):
        gst.lathe([(0.01, 0), (5.6, 0), (4.6, 5), (1.6, 11), (0.01, 12)], (x, 70 + (k % 2) * 8, 40), (x, 70 + (k % 2) * 8, 52), segs=10)
    gwl, gwh = pt.g(SF["plaster"], outline=0.4), pt.g(SF["dark"], outline=0.0)
    for k, x in enumerate((112, 140, 168, 470)):
        gwl.blob((x, 60 + k * 3, 45), (6.4, 4.0, 4.0), p=2.2)
        gwh.sphere((x + 6.8, 59 + k * 3, 46.6), 2.0)
    kit.dry_wall(pt.g(SF["stone_dk"], outline=0.5), 90, 520, 52, 38, 7, seed=6, block=9)
    # 1. the coastal battery on the dunes (x -220..60): an earthwork with gabions, a cannon, shot
    ge, gwk = pt.g(SF["grass_dk"], outline=0.5), pt.g(SF["wicker"], outline=0.5)
    rock(ge, (-90, 92, 40), (90, 26, 14), seed=91, jag=0.06, p=2.6)
    for k in range(9):
        x = -170 + k * 18
        cyl(gwk, (x, 74, 38), (x, 74, 54), 6.4, bevel=0.6, segs=12)
        gwk.lathe([(0.01, 0), (6.6, 0), (0.01, 1.0)], (x, 74, 54), (x, 74, 55), segs=12)
    gi, gwo = pt.g(SF["iron"], outline=0.5), pt.g(SF["wood"], outline=0.5)
    box(gwo, (-60, 60, 44), (12, 6, 4), p=5, cuts=1)
    for dx in (-8, 8):
        cyl(gwo, (-60 + dx, 52.6, 41), (-60 + dx, 51, 41), 4.6, bevel=0.4, segs=14)
    gi.capsule((-74, 58, 47), (-34, 58, 51), 3.4, 2.4)
    gi.sphere((-75, 58, 47), 3.0)
    gb = pt.g(SF["iron"], outline=0.3)
    for k, (dx, dz) in enumerate(((0, 0), (5, 0), (10, 0), (2.5, 4), (7.5, 4), (5, 8))):
        gb.sphere((-110 + dx, 50, 40 + dz + 2), 2.4)
    st.light((-24, 54, 50), 4)
    # 2. the powder magazine (x 540-620): a stocky stone store with heavy buttresses, a steep stone-slab
    # roof, a green iron-bound door, a lightning rod, its own low wall, powder kegs by the door
    gs, gs2 = pt.g(SF["stone"], outline=0.5), pt.g(SF["stone_dk"], outline=0.5)
    mx, my, yaw = 584.0, 100.0, -14.0
    box(gs, (mx, my, 40 + 13), (28, 16, 13), p=7, cuts=2, rot=(0, 0, yaw))
    for lx in (-28, -9.5, 9.5, 28):
        bx, by = kit._at(mx, my, lx, -17.5, yaw)
        box(gs2, (bx, by, 40 + 8), (3.0, 3.6, 8), p=5, cuts=1, rot=(0, 0, yaw), taper=(1.25, 0.7))
    kit.gable_roof(pt.g(SF["stone_dk"], outline=0.5), mx, my, 40 + 25.6, 58, 34, 20, oh=1.6, yaw=yaw)
    ex, ey = kit._at(mx, my, 0, 0, yaw)
    for lx in (-30, 30):
        gx_, gy_ = kit._at(mx, my, lx, 0, yaw)
        box(gs, (gx_, gy_, 40 + 34), (1.6, 17, 9), p=5, cuts=1, rot=(0, 0, yaw))
    dx_, dy_ = kit._at(mx, my, -2, -16.6, yaw)
    box(pt.g(SF["green"], outline=0.4), (dx_, dy_, 40 + 8), (5.4, 0.6, 8), p=4, cuts=1, rot=(0, 0, yaw))
    for dz in (3, 8, 13):
        box(pt.g(SF["iron"], outline=0.0), (dx_, dy_ - 0.6, 40 + dz), (5.6, 0.3, 0.5), p=4, cuts=1, rot=(0, 0, yaw))
    pt.g(SF["iron"], outline=0.3).capsule((ex + 18, ey + 4, 40 + 40), (ex + 18, ey + 4, 40 + 62), 0.6)
    st.light((dx_ + 8, dy_ - 0.6, 62), 4)
    kit.dry_wall(gs2, 534, 640, 70, 38, 8, seed=4, block=8)
    for k, (x, y) in enumerate(((612, 62), (624, 68), (618, 56))):
        cyl(gwo, (x, y, 38 + (7 if k == 2 else 0)), (x, y, 46 + (7 if k == 2 else 0)), 4.0, 4.6, bevel=0.8, segs=14)
        cyl(pt.g(SF["iron"], outline=0.0), (x, y, 41 + (7 if k == 2 else 0)), (x, y, 42.2 + (7 if k == 2 else 0)), 4.7, bevel=0.2, segs=14)
    # 3. poplars, and the cottage with green shutters and a smoking chimney (x 760-860)
    gp, gp2, gt = pt.g(SF["poplar"], outline=0.5), pt.g(SF["poplar_dk"], outline=0.5), pt.g(SF["wood"], outline=0.4)
    # (job 5: a pair, a lone one and a tall pair on the left, in place of eight poplars in two even rows of three)
    for k, (x, y, h) in enumerate(((664, 110, 166), (690, 120, 128), (1186, 116, 176), (-236, 120, 130), (-210, 112, 104))):
        kit.cypress(gp if k % 2 else gp2, gt, x, y, h, h * 0.13, seed=1300 + k, z=34)
    # the near piece (job 5): a stone pine at the bank's front, right of the cottage, a tall bare trunk forking under a flat
    # umbrella crown (the right frame of the phone's view)
    gsp, gsp2 = pt.g(SF["poplar_dk"], outline=0.5), pt.g(SF["poplar"], outline=0.5)
    gtw = pt.g(SF["wood"], outline=0.5)
    gtw.capsule((936, 44, 34), (946, 44, 150), 5.6, 3.6)
    gtw.capsule((946, 44, 140), (910, 44, 176), 3.2, 2.0)
    gtw.capsule((946, 44, 146), (984, 44, 184), 3.0, 1.8)
    for k, (cx_, cz_, rx_) in enumerate(((900, 182, 40), (950, 196, 54), (996, 186, 38), (926, 206, 34), (972, 208, 30))):
        (gsp if k % 2 else gsp2).blob((cx_, 44, cz_), (rx_, rx_ * 0.6, 12), p=2.2, cuts=3)
    win, chim = kit.timber_house(pt, 800, 96, 40, 46, 24, 18, 14, 22, plaster=SF["plaster"], timber=SF["plaster"], roof=SF["tile"],
                                 base=SF["stone_dk"], dark=SF["dark"], yaw=-14, jetty=0.0, chimney=SF["stone_dk"], seed=5)
    for lx in (-12, 12):
        sx, sy = kit._at(800, 96, lx, -12.6, -14)
        for side in (-1, 1):
            px_, py_ = kit._at(sx, sy, side * 4.4, 0, -14)
            box(pt.g(SF["green"], outline=0.3), (px_, py_, 40 + 18 + 7.7), (1.3, 0.5, 2.8), p=4, cuts=1, rot=(0, 0, -14))
    st.light(win, 5)
    st.light((790, 70, 48), 4)
    st.amb("emit", "bd.puff", chim, rate=0.6, speed=10, scale=1.0, tint=0xE4E2DC, alpha=0.4, life=2800, drift=7)
    gfe = pt.g(SF["wood"], outline=0.3)
    for x in range(740, 900, 16):
        gfe.capsule((x, 60, 38), (x, 60, 50), 0.9)
    gfe.capsule((740, 60, 47), (884, 60, 47), 0.7)
    # 4. nets drying on poles and a boat pulled up on the right dunes
    for x in (1200, 1240, 1280):
        gfe.capsule((x, 80, 40), (x, 80, 70), 1.0)
    gn = pt.g(SF["wood_lt"], outline=0.3)
    gn.slab([(1200, 68), (1240, 66), (1240, 52), (1200, 56)], 79, 0.6)
    gn.slab([(1240, 66), (1280, 69), (1280, 55), (1240, 52)], 79, 0.6)
    fauna.rowboat(hull="#6A5642", inner="#4A3B2E")(kit.StaticRig(pt, (1330, 56, 40), s=2.2))
    # hedges along the field edges
    gh, gh2 = pt.g(SF["grass_dk"], outline=0.5), pt.g(SF["hedge"], outline=0.5)
    for (x0, x1, y) in ((60, 200, 134), (260, 420, 140), (700, 860, 136), (1000, 1120, 138)):
        n = int((x1 - x0) / 11)
        for k in range(n):
            kit.round_bush(gh if k % 3 else gh2, x0 + k * 11 + rnd.uniform(-2, 2), y, rnd.uniform(7, 10), seed=1500 + k + x0, z=40, flat=0.66)
    pt.flush(st)


def sf_props():
    fx, fy, fz, fh, frb = SF_FORT
    sc = frb / 72.0
    flag_foot = kit._at(fx, fy, 30 * sc, 4 * sc, -8.0)
    zi = fz + fh + 1.6
    fl = _scr((flag_foot[0], flag_foot[1], zi), SF_FAR_E)
    a_y = _scr((0, SF_SHIP_A, SF_SEA_Z), SF_FAR_E)[1]
    b_y = _scr((0, SF_SHIP_B, SF_SEA_Z), SF_FAR_E)[1]
    sl = _scr((SF_SLOOP[0], SF_SLOOP[1], SF_SEA_Z), SF_FAR_E)
    gull = fauna.bird_v(body="#EEEAE2", wing="#D2D2CC", tip="#55504C", span=27, size=0.9)   # world wave B: the gull-wing M
    gx, gy = SF_GULLS
    ring = [[i * 2, round(gx + 110 * math.cos(math.pi * i / 3)), round(gy + 20 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("flag", "far", fauna.flag_frames(colour="#2E5E4E", stripe="#E6DCC2", length=18, width=11, pole=30), [{f"f{f}": {"show": True}} for f in range(4)],
             (26, 46, 2), fl[1]),
        Prop("shipA", "far", fauna.frigate(size=0.9), [{}], (100, 70, 3), a_y),
        Prop("shipB", "far", fauna.frigate(size=0.6, hull="#55463A"), [{}], (70, 48, 3), b_y),
        Prop("sloop", "far", fauna.sloop(size=0.7), [{}], (50, 36, 3), sl[1]),
        Prop("gull", "mid", gull, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
    ]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"flag_{i}" for i in range(4)], "fps": 5, "at": fl},
        # the ships sail the open water between the fort and the lighthouse (they would pass in front of the
        # strip's fort elsewhere): they fade in behind the fort and out behind the cliffs
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 200,
         "keys": [[0, 700, a_y, 0], [8, 718, a_y, 1], [150, 1040, a_y, 1], [158, 1058, a_y, 0], [200, 1058, a_y, 0]], "group": [{"frames": ["shipA_0"]}]},
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 260,
         "keys": [[0, 1110, b_y, 0], [10, 1094, b_y, 1], [210, 730, b_y, 1], [220, 714, b_y, 0], [260, 714, b_y, 0]], "group": [{"frames": ["shipB_0"]}]},
        {"kind": "bob", "layer": "far", "frames": ["sloop_0"], "at": sl, "amp": [0.0, 0.8], "periodS": 5, "tilt": 2.0},
        {"kind": "path", "layer": "mid", "fps": 6, "periodS": 16, "keys": ring,
         "group": [{"frames": ["gull_4", "gull_0", "gull_1", "gull_2", "gull_3"]}, {"frames": ["gull_0", "gull_1", "gull_2", "gull_3", "gull_4"], "dx": -30, "dy": 12, "phase": 2}]},
    ]
    return plist, sprites



# -- Treasure Cove (round 2) ---------------------------------------------------------------------------
TC_PAL = dict(skyTop=0x7CB4C8, skyBottom=0xF2EAD2, light=0xFFF4DC, far=0x8EA898, mid=0x7E8C66, near=0x5E7050)
TC = dict(
    sea=0x5FA89E, sea_far=0x7AB4AA, lagoon=0x6CB0A2, foam=0xE8F0E6, sand=0xD8C8A0, sand_dk=0xC2B086, jungle=0x4F7A4A, jungle_dk=0x40663E,
    jungle_lt=0x6A9460, frond=0x5A8A50, frond_dk=0x48744A, trunk=0x8A7258, fort=0xA8987C, fort_dk=0x8C7E66, vine=0x4A6E44,
    rock=0x8E8676, rock_dk=0x6E685C, wood=0x6A4E3A, wood_lt=0x8A6A4C, dark=0x3E3830, gold=0xD4AC48, iron=0x4A4844, rope=0xB4A07A,
    canvas=0xD8CCB0,
)
TC_SKY = {"top": "#7CB4C8", "bottom": "#F2EAD2", "horizon": "#F6EED8", "cloudTint": "#FBF6EA", "celestial": "sun",
          "sunAt": [250, -520, 42], "clouds": 0.9}
TC_FAR_E = math.radians(8.0)
TC_MID_E = math.radians(12.0)
TC_SEA_Z = 58.0
TC_SLOOP = (820.0, 360.0)            # the sloop at anchor (far): x, depth
TC_PALMS = ((700.0, 76.0, 160.0, -0.2, 7),)   # the palm whose crown sways (mid): x, y, h, lean, seed (job 5: one; a second
                                              # drew the same crown in the same view)
TC_HEAD = 440.0                               # the headland's centre (far x; job 5 moved it left of the strip's centre)
TC_HEAD_Z = TC_SEA_Z + 118.0                  # its top, where the fort's walls stand (job 6: 34 lu higher, the cove's landmark up)
TC_WAVES = ((260.0, 112.0), (900.0, 118.0))




def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def tc_back(st, P):
    """Green volcanic islands on the horizon (low under the moons' place, x 820-980), and (job 6: the sky's story) tropical
    cumulus building over them, out over the sea."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    gi = pt.g(hz(TC["jungle"], 0.34), outline=0.0)
    for x, rx, h, seed in ((-160, 160, 150, 1), (90, 110, 80, 2), (1120, 170, 170, 3), (1380, 120, 90, 4), (600, 90, 46, 5), (900, 60, 26, 6)):
        kit.peak(gi, None, x, 1500, TC_SEA_Z - 6, rx, h, seed=seed, snow=1.0, jag=0.08, squash=0.5)
    pt.flush(st)
    for x, y, z, w, h, seed in ((-120, 2100, 236, 280, 120, 31), (520, 2200, 250, 240, 96, 32), (1180, 2100, 230, 320, 136, 33)):
        _cloud_bank(st, x, y, z, w, h, seed, color=0xF4F1E8, belly=0xC9D6D8)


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
    # 2. green islands left and right, peaked like old volcanoes, jungle to the water
    gj, gj2 = pt.g(TC["jungle"], outline=0.3), pt.g(TC["jungle_dk"], outline=0.3)
    # (job 5: low wooded hills on the left, one tall old volcano on the right, in place of two matching pairs of peaks)
    kit.peak(gj, None, -150, 520, TC_SEA_Z - 8, 200, 104, seed=11, snow=1.0, jag=0.12, squash=0.5)
    kit.peak(gj2, None, 50, 470, TC_SEA_Z - 8, 130, 70, seed=12, snow=1.0, jag=0.12, squash=0.5)
    kit.peak(gj, None, 1200, 540, TC_SEA_Z - 8, 240, 286, seed=13, snow=1.0, jag=0.12, squash=0.5)
    kit.peak(gj2, None, 1096, 520, TC_SEA_Z - 8, 150, 176, seed=15, snow=1.0, jag=0.14, squash=0.5)   # its shoulder (job 5)
    kit.peak(gj2, None, 1430, 480, TC_SEA_Z - 8, 110, 96, seed=14, snow=1.0, jag=0.12, squash=0.5)
    gi = kit.Ground(gj, gj2)
    # (job 6: the islands' jungle in clumps on their slopes, in place of 60 bushes at random heights, many over open sea)
    gb = pt.g(mixc(TC["jungle"], TC["jungle_lt"], 0.45), outline=0.0)
    for i, (x, y) in enumerate(kit.scatter(-260, 1460, 360, 500, 80, seed=100, clusters=12, gap=9)):
        z = gi.z(x, y)
        if z is None or z < TC_SEA_Z + 3 or TC_HEAD - 280 < x < TC_HEAD + 280:
            continue
        kit.round_bush(gb, x, y, rnd.uniform(6, 11), seed=100 + i, z=z - 2.5)
    # 3-4. the headland and its fort (job 6: one cliff with a level top the fort stands on, a stair up from a jetty to the
    # gate, in place of three even tiers of rock with the gate out of reach)
    _tc_fort(pt, st, rnd, TC_HEAD)
    # rocks in the sea
    gr2 = pt.g(TC["rock_dk"], outline=0.4)
    for i, (x, s_) in enumerate(((150, 1.0), (790, 0.7), (980, 1.1))):
        rock(gr2, (x, 300, TC_SEA_Z), (18 * s_, 12, 12 * s_), seed=60 + i, jag=0.25)
    pt.flush(st)


def _tc_fort(pt, st, rnd, cx):
    """Treasure Cove's headland and fort about x `cx` (far): one cliff of rock from the sea to a level top, buttresses of
    their own sizes and fallen blocks at its foot, jungle on its ledges and behind the walls; on the top the bastion walls
    with embrasures, corner sentry turrets and a broken watchtower; a stone stair from a timber jetty up the cliff to the
    gate (job 6), palms round it."""
    gr, gr2 = pt.g(TC["rock"], outline=0.4), pt.g(TC["rock_dk"], outline=0.4)
    fz = TC_HEAD_Z
    rock(gr2, (cx, 356, TC_SEA_Z + 14), (262, 60, 40), seed=20, jag=0.12, p=2.2)          # its foot in the sea
    rock(gr, (cx - 6, 346, fz - 58), (186, 42, 64), seed=21, jag=0.16, p=3.0)             # the cliff, its top level
    rock(gr2, (cx - 96, 328, fz - 92), (70, 26, 52), seed=28, jag=0.2, p=2.4)             # a spur down its face
    # (job 6) a broken skyline: rocks of their own sizes standing proud of the top at both ends, clear of the walls
    for k, (dx, w_, h_) in enumerate(((-176, 18, 16), (-158, 12, 24), (-142, 14, 10), (154, 16, 20), (172, 20, 13), (192, 12, 8))):
        rock(gr if k % 2 else gr2, (cx + dx, 338, fz - 4 + h_ / 2), (w_, 18, h_ / 2 + 6), seed=140 + k, jag=0.24, p=2.6)
    rock(gr2, (cx - 182, 338, TC_SEA_Z + 34), (66, 34, 52), seed=22, jag=0.2, p=2.6)      # a buttress on the left
    rock(gr, (cx + 188, 344, TC_SEA_Z + 26), (84, 34, 40), seed=23, jag=0.2, p=2.6)       # a lower one on the right
    for i, (dx, s_) in enumerate(((-120, 1.0), (40, 0.7), (150, 0.9))):
        rock(gr2, (cx + dx, 304, TC_SEA_Z + 3), (14 * s_, 9, 9 * s_), seed=24 + i, jag=0.25)   # blocks fallen from it
    G = kit.Ground(gr, gr2)
    # the surf breaking at its foot, a sea cave at the waterline, joints down the cliff's face
    gfo = pt.g(TC["foam"], outline=0.0, highlight=False)
    x = cx - 262.0
    while x < cx + 262:
        L = rnd.uniform(10, 22)
        yy = 296 + rnd.uniform(-3, 3)
        gfo.capsule((x, yy, TC_SEA_Z + 0.9), (x + L, yy, TC_SEA_Z + 0.9), 1.5, 1.1)
        x += L + rnd.uniform(6, 30)
    gd0 = pt.g(mixc(TC["dark"], 0x101014, 0.5), outline=0.0, highlight=False)
    kx = cx - 62
    gd0.slab([(kx - 19, TC_SEA_Z - 1), (kx + 19, TC_SEA_Z - 1), (kx + 18, TC_SEA_Z + 13)]
             + [(kx + 18 * math.cos(math.pi * k / 8), TC_SEA_Z + 13 + 11 * math.sin(math.pi * k / 8)) for k in range(1, 8)] + [(kx - 18, TC_SEA_Z + 13)],
             296.6, 1.4)
    # the face (job 6): bedding planes as broken darker bands across it, vertical joints, ledges with growth, and the rock
    # wet and dark where the surf meets it
    gj0 = pt.g(mixc(TC["rock_dk"], TC["dark"], 0.35), outline=0.0, highlight=False)
    for (jx_, z0, L) in ((cx - 150, fz - 16, 40), (cx - 104, fz - 30, 46), (cx + 2, fz - 12, 34), (cx + 70, fz - 22, 50), (cx + 118, fz - 10, 30)):
        gj0.capsule((jx_, 303.4, z0), (jx_ + rnd.uniform(-3, 3), 303.4, z0 - L), 0.9, 0.6)
    gbd = pt.g(mixc(TC["rock_dk"], TC["rock"], 0.4), outline=0.0, highlight=False)
    for zb_ in (fz - 34, fz - 66, fz - 92):
        x_ = cx - 180 + rnd.uniform(0, 20)
        while x_ < cx + 170:
            L_ = rnd.uniform(26, 70)
            gbd.capsule((x_, 303.0, zb_ + rnd.uniform(-2, 2)), (x_ + L_, 303.0, zb_ + rnd.uniform(-2, 2)), 1.6, 1.3)
            x_ += L_ + rnd.uniform(6, 24)
    gwet = pt.g(mixc(TC["rock_dk"], TC["dark"], 0.55), finish="gloss", outline=0.0)
    gwet.blob((cx, 300.5, TC_SEA_Z + 4), (250, 6, 5), p=4.0, cuts=2)
    gle = pt.g(TC["rock_dk"], outline=0.3)
    gjl_ = pt.g(TC["jungle"], outline=0.3)
    ledges = ((cx - 132, fz - 50), (cx - 40, fz - 76), (cx + 96, fz - 40), (cx + 150, fz - 84))
    for (lx_, lz_) in ledges:
        box(gle, (lx_, 300, lz_), (14, 8, 2.4), p=5, cuts=1)
    kit.Ground(gle)
    for k, (lx_, lz_) in enumerate(ledges):
        kit.round_bush(gjl_, lx_ + rnd.uniform(-4, 4), 300, rnd.uniform(6, 9), seed=150 + k, z=lz_ + 1, flat=0.7)
    # jungle on the cliff's ledges, its shoulders and behind the walls (none on the fort or the stair)
    gjl, gjt = pt.g(TC["jungle"], outline=0.3), pt.g(TC["jungle_dk"], outline=0.4)
    for i, (x, y) in enumerate(kit.scatter(cx - 270, cx + 280, 304, 392, 46, seed=600, clusters=9, gap=8)):
        z = G.z(x, y)
        if z is None or z < TC_SEA_Z + 10 or (cx - 150 < x < cx + 150 and y < 352) or (cx + 40 < x < cx + 190 and y < 316):
            continue
        kit.round_bush(gjl if i % 3 else gjt, x, y, rnd.uniform(7, 13), seed=600 + i, z=z - 3, flat=0.72)
    # 4. the fort: bastion walls with embrasures, corner sentry turrets, a broken watchtower, creepers down the walls
    gf, gf2 = pt.g(TC["fort"], outline=0.5), pt.g(TC["fort_dk"], outline=0.5)
    gd = pt.g(TC["dark"], outline=0.0, highlight=False)
    box(gf, (cx, 332, fz + 24), (130, 14, 30), p=5, cuts=2, taper=(1.08, 1.0))
    box(gf2, (cx, 316.8, fz + 50), (126, 1.6, 3), p=4, cuts=1)
    box(gf2, (cx, 316.6, fz + 2), (128, 1.6, 4), p=4, cuts=1)
    pts = [(cx - 14, fz - 4), (cx + 14, fz - 4), (cx + 14, fz + 14)] + [(cx + 14 * math.cos(math.pi * k / 8), fz + 14 + 12 * math.sin(math.pi * k / 8))
                                                                      for k in range(1, 8)] + [(cx - 14, fz + 14)]
    gd.slab(pts, 317.6, 1.0)
    for k in range(8):
        box(gd, (cx - 96 + k * 28, 317.4, fz + 30), (5.4, 0.6, 6.4), p=4, cuts=1)
    for x in (cx - 134, cx + 134):
        box(gf2, (x, 322, fz + 26), (24, 26, 34), p=9, cuts=2, rot=(0, 0, 45), taper=(1.1, 1.0))   # (job 6: crisp masonry)
        cyl(gf, (x, 300, fz + 58), (x, 300, fz + 76), 7.6, bevel=0.6, segs=14)
        gf.lathe([(0.01, 0), (9.4, 0), (0.01, 10)], (x, 300, fz + 76), (x, 300, fz + 86), segs=14)
        box(gd, (x, 292, fz + 66), (2.0, 0.6, 4.2), p=4, cuts=1)
    # the watchtower, its top broken
    box(gf, (cx + 28, 352, fz + 66), (22, 18, 46), p=5, cuts=2)
    for dx, h in ((-16, 11), (-4, 5), (9, 14), (17, 7)):
        box(gf2, (cx + 28 + dx, 352, fz + 112 + h / 2), (5, 18, h / 2), p=5, cuts=1)
    box(gd, (cx + 28, 333.4, fz + 74), (5, 0.6, 9), p=4, cuts=1)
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
    gf2.slab([(x0 + 4, TC_SEA_Z - 4), (x1 - 6, TC_SEA_Z - 4), (x1 - 6, z1), (x1, z1), (x0, z0)], 300, 12)
    n = 18
    for i in range(n + 1):
        t = i / n
        box(gf, (x0 + (x1 - x0) * t, 298, z0 + (z1 - z0) * t + 1.2), (4.8, 6.4, 1.3), p=5, cuts=1)
    box(gf, (cx + 14, 306, fz - 1.4), (16, 8, 1.6), p=5, cuts=1)     # the landing at the gate
    # palms round the fort, on the ground under them
    gpf, gpf2, gpt = pt.g(TC["frond"], outline=0.3), pt.g(TC["frond_dk"], outline=0.3), pt.g(TC["trunk"], outline=0.3)
    for i, x in enumerate((cx - 198, cx - 168, cx + 184, cx + 210, cx + 242)):
        z = G.at(x, 352, fz - 10)
        kit.palm(gpf, gpf2, gpt, x, 352, rnd.uniform(56, 70), lean=rnd.uniform(-0.3, 0.3), seed=300 + i, z=z - 2, r=0.6)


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
    # ferns and tropical bushes
    gfe, gfe2 = pt.g(TC["jungle"], outline=0.4), pt.g(TC["jungle_lt"], outline=0.4)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 66, 96, 30, seed=1000, clusters=8, gap=14)):   # (job 6: in clumps, on the sand)
        z = G.z(x, y)
        if 820 < x < 1060 or z is None:
            continue
        kit.round_bush(gfe if i % 2 else gfe2, x, y, rnd.uniform(9, 15), seed=1000 + i, z=z - 3, flat=0.7)
    # palms (two crowns sway as props; their trunks are here)
    gpf, gpf2, gpt = pt.g(TC["frond"], outline=0.5), pt.g(TC["frond_dk"], outline=0.5), pt.g(TC["trunk"], outline=0.5)
    # (job 5: clusters of different heights and leans, and one huge near palm over the lane on the left, in place of seven
    # spread along the bank)
    for i, (x, h, lean) in enumerate(((-226, 172, 0.34), (-196, 118, -0.18), (1112, 158, -0.3), (1138, 104, 0.2))):
        kit.palm(gpf, gpf2, gpt, x, 84, h, lean=lean, seed=400 + i, z=G.at(x, 84, 44.0) - 2)
    # the near palm (job 6: its lean eased from an arch to a coconut palm's curve; its long fronds of overlapping lobes from
    # a heart, so none starts in the air)
    top = kit.palm(gpf, gpf2, gpt, 20, 46, 236, lean=0.3, seed=431, z=G.at(20, 46, 40.0) - 3, fronds=0, r=1.5)
    rnp = random.Random(432)
    for k in range(12):       # its fronds long and narrow (the kit's are broad for a palm at the bank's back)
        a = 2 * math.pi * k / 12 + rnp.uniform(-0.15, 0.15)
        L = rnp.uniform(112, 150)
        kit.frond(gpf if k % 2 else gpf2, top, a, L, L * 0.09, segs=7)
    kit.palm_heart(gpf2, top, 9.0)
    for (x, y, h, lean, seed) in TC_PALMS:
        z0 = G.at(x, y, 40.0) - 2
        pts = [(x + lean * h * 0.62 * t * (2.0 - t), y, z0 + (40 + h - z0) * t) for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
        for (ax, ay, az), (bx, by, bz) in zip(pts, pts[1:]):
            gpt.capsule((ax, ay, az), (bx, by, bz), 2.6 - (az - 40) / h * 0.7, 2.6 - (bz - 40) / h * 0.7)
        kit.note_anchor("palm crown", pts[-1])
    # (job 6) the right end framed by a rock outcrop at the bank's front, jungle on its shoulders, a palm leaning out of it
    gro_, gro2_ = pt.g(TC["rock"], outline=0.5), pt.g(TC["rock_dk"], outline=0.5)
    rock(gro2_, (1424, 50, 52), (52, 30, 44), seed=191, jag=0.16, p=2.4)
    rock(gro_, (1388, 44, 44), (34, 24, 30), seed=192, jag=0.2, p=2.4)
    rock(gro_, (1456, 58, 78), (26, 20, 26), seed=193, jag=0.2, p=2.4)
    Go_ = kit.Ground(gro_, gro2_)
    for k, (x_, y_) in enumerate(((1404, 52), (1436, 56), (1460, 62))):
        kit.round_bush(gfe if k % 2 else gfe2, x_, y_, rnd.uniform(10, 14), seed=1900 + k, z=Go_.at(x_, y_, 80.0) - 4, flat=0.75)
    kit.palm(gpf, gpf2, gpt, 1418, 58, 184, lean=-0.36, seed=195, z=Go_.at(1418, 58, 90.0) - 4)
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
            kit.frond(gf if k % 2 else gf2, top, a, L, L * 0.13)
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
    ring = [[i * 2, round(fx + 110 * math.cos(math.pi * i / 4)), round(-230 + 18 * math.sin(math.pi * i / 4)), 1] for i in range(9)]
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
WP_PAL = dict(skyTop=0x86AECC, skyBottom=0xE8ECE6, light=0xFFF8EA, far=0x8E9A80, mid=0x7E8C5E, near=0x5E6A48)
WP = dict(
    green=0x7A8E5A, green_dk=0x66784A, green_lt=0x92A270, brick=0x8A5A48, brick_dk=0x704838, brick_lt=0xA07060, cream=0xEFE6CF,
    cream_dk=0xD8CCB2, thatch=0x6E6450, thatch_dk=0x5A5242, water=0x8EA6A6, water_hi=0xC8D4D0, slate=0x5E6670, roof=0x8E5E4E,
    dark=0x3A3634, wood=0x6E5A46, white=0xE8E4D8, rose=0xB88A8A, mauve=0x9A8AA0, butter=0xD8CC98, willow=0x8A9A6A, willow_dk=0x72825A,
    trunk=0x6A5A4A, cow=0xE6E2D8, cow_dk=0x3E3A38,
    # (job 6, the value ladder: the near plane darkest and warmest) the dyke's greens, the near willows' bark and leaves
    near=0x55674A, near_lt=0x627651, near_dk=0x4A5A40, bark=0x4A3E32, bark_lt=0x7A6A54, leaf=0x8C9A6C, leaf_dk=0x6E7C54,
    cloud=0xFBFBF6, cloud_mid=0xE2E6EA, cloud_dk=0xBCC6D0,
)
WP_SKY = {"top": "#5E8EC2", "bottom": "#E6ECEC", "horizon": "#F2F4F0", "cloudTint": "#FAFBF8", "celestial": "sun",
          "sunAt": [180, -520, 36], "clouds": 0.0}
WP_FAR_E = math.radians(8.0)
WP_MID_E = math.radians(12.0)
WP_LAND_Z = 40.0
# far mills: x, y, height, radius, build (job 5: a post mill, a round brick tower mill and a thatched ground-sailer, in place
# of three of the near mill's build)
WP_MILLS = ((110.0, 470.0, 66.0, 20.0, "post"), (290.0, 500.0, 84.0, 17.0, "round"), (1180.0, 480.0, 72.0, 22.0, "ground"),
            (1252.0, 546.0, 62.0, 17.0, "ground"), (1316.0, 610.0, 56.0, 16.0, "round"))
# (job 6: two more mills on the far boezem's dyke, so the drainage mills read as a row at work, not three that stand apart;
# each mill's sails are a loop at its hub)
WP_BIG_MILL = (380.0, 120.0, 40.0, 188.0, 50.0)   # the near mill (mid): x, y, foot z, height, radius (job 6: the hero, from 112 x 32,
                                                  # so its sails cut the sky)
WP_CANAL_Y = 112.0                                # the canal along the mid strip (its centre, depth)
WP_BRIDGE = 640.0                                 # the drawbridge over the canal (mid x)
WP_BARGE_Y = -66.0                                # the barge's waterline (mid, screen lu)


def wp_back(st, P):
    """The flat horizon: a faint far line of trees at the strip's foot (big sky; the horizon's trees and
    spires stand on the far strip), and (job 6: the sky's story) a Dutch sky of cumulus banks in two rows."""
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
    # (job 6) a Dutch sky: a great cumulus tower over the gallery mill that leads the eye down to it, two lesser ones,
    # a low flat band of fair-weather cloud along the horizon for depth; bases light (the phone's HUD sits over them)
    for x, y, z, w, h, seed in ((420, 2400, 82, 420, 330, 51), (-160, 2400, 70, 300, 210, 52), (1180, 2400, 76, 340, 250, 53)):
        _cumulus(st, x, y, z, w, h, seed, lit=WP["cloud"], mid=WP["cloud_mid"], under=WP["cloud_dk"])
    for x, y, z, w, h, seed in ((150, 1900, 40, 320, 26, 54), (840, 1900, 46, 380, 30, 55), (1420, 1900, 38, 260, 24, 56)):
        _cloud_bank(st, x, y, z, w, h, seed, color=0xF2F4F2, belly=0xD4DCE2)


def wp_far(st, P):
    pt = Parts()
    rnd = random.Random(131)
    zl = WP_LAND_Z
    # 1. the flat polder: long fields in strips (grass, and bulb fields in muted rows), ditches between them
    gl = pt.g(WP["green"], outline=0.0)
    box(gl, (600, 700, zl - 20), (1100, 420, 20), p=14, cuts=4)   # (job 6: level to its edges, so the horizon's trees stand on it)
    kit.Ground(gl)                          # (job 6: the ground the checks hold the farms' trees to)
    gw = pt.g(WP["water"], finish="gloss", outline=0.0)
    cols = (WP["green_lt"], WP["green_dk"], WP["rose"], WP["green"], WP["butter"], WP["green_lt"], WP["mauve"], WP["cream_dk"], WP["green_dk"])
    y = 300.0
    k = 0
    while y < 700:
        d = rnd.uniform(28, 46)
        x0 = -300.0
        while x0 < 1500:
            L = rnd.uniform(160, 340)
            c = cols[(k * 3 + int(x0 / 100)) % len(cols)]
            box(pt.g(c, outline=0.0), (x0 + L / 2, y + d / 2, zl + 0.6), (L / 2 - 1.5, d / 2 - 2, 0.6), p=6, cuts=1)
            if c in (WP["rose"], WP["butter"], WP["mauve"]):
                gr = pt.g(mixc(c, WP["green_dk"], 0.35), outline=0.0, highlight=False)
                for j in range(int(d / 6)):
                    gr.capsule((x0 + 2, y + 3 + j * 6, zl + 1.3), (x0 + L - 2, y + 3 + j * 6, zl + 1.3), 0.6)
            x0 += L
        box(gw, (600, y + d, zl + 0.2), (1100, 1.8, 0.5), p=6, cuts=1)
        y += d
        k += 1
    # the horizon: farmsteads in tree clumps (round crowns, rows of poplars, a roof) with low hedges and open
    # gaps between them, two far village spires
    gtl, gtl2 = pt.g(mixc(WP["willow_dk"], P["skyBottom"], 0.18), outline=0.0), pt.g(mixc(WP["green_dk"], P["skyBottom"], 0.18), outline=0.0)
    gtl3 = pt.g(mixc(WP["willow"], P["skyBottom"], 0.2), outline=0.0)
    grf = pt.g(mixc(WP["roof"], P["skyBottom"], 0.3), outline=0.0)
    x = -300.0
    j = 0
    rows = 0
    while x < 1440:
        kind = (j * 5 + 2) % 7
        if kind == 5:               # job 5: one row of poplars on the horizon (three drew the same comb)
            rows += 1
            if rows > 1:
                kind = 1
        if kind in (0, 3):          # a gap with a low hedge (planted)
            L = rnd.uniform(50, 90)
            with kit.planted():
                for k in range(int(L / 9)):
                    kit.round_bush(gtl2, x + k * 9 + rnd.uniform(-2, 2), 1096 + rnd.uniform(-6, 6), rnd.uniform(3.6, 5.2), seed=1100 + j * 20 + k,
                                   z=zl - 3, flat=0.5)
        elif kind == 5:             # poplars along a dike (job 6: a few heights and gaps, not a comb)
            L = rnd.uniform(60, 110)
            px_ = x
            while px_ < x + L:
                h = rnd.choice((18.0, 26.0, 34.0, 38.0)) * rnd.uniform(0.9, 1.08)
                (gtl if int(px_) % 2 else gtl3).blob((px_, 1086 + rnd.uniform(-4, 4), zl + h * 0.5), (3.4 + h * 0.02, 3.2, h * 0.5), p=2.0, cuts=3)
                px_ += rnd.uniform(6.5, 11) + (rnd.uniform(14, 26) if rnd.random() < 0.18 else 0.0)
        else:                       # a farmstead clump: round crowns of mixed sizes, now and then a roof
            L = rnd.uniform(70, 130)
            bx, k = x, 0
            with kit.planted():         # (a tree line whose crowns run into one mass; job 6: each at its own spacing, not every 12 lu)
                while bx < x + L:
                    kit.round_bush((gtl, gtl2, gtl3)[k % 3], bx, 1090 + rnd.uniform(-14, 14), rnd.uniform(8, 15), seed=1100 + j * 20 + k, z=zl - 3,
                                   flat=0.62)
                    bx += rnd.uniform(6, 19)
                    k += 1
            if j % 2 == 0:
                rx = x + L * rnd.uniform(0.3, 0.6)
                kit.gable_roof(grf, rx, 1080, zl, 26, 16, 14)
        x += L + rnd.uniform(4, 16)
        j += 1
    gsp = pt.g(mixc(WP["slate"], P["skyBottom"], 0.3), outline=0.0)
    box(gsp, (180, 1080, zl + 16), (5, 5, 16), p=8, cuts=1)
    kit.spire_cap(gsp, 180, 1080, zl + 32, 10, 25)
    # (job 5: the second village keeps a square tower with an open lantern and a little cap, not a second spire)
    gtw = pt.g(mixc(WP["brick_dk"], P["skyBottom"], 0.3), outline=0.0)
    box(gtw, (1250, 1080, zl + 14), (6.4, 6.4, 14), p=8, cuts=1)
    box(gsp, (1250, 1080, zl + 31), (4.0, 4.0, 3.2), p=6, cuts=1)
    gsp.lathe([(0.01, 0), (3.6, 0), (2.0, 3.0), (0.6, 7.0), (0.01, 8.0)], (1250, 1080, zl + 34), (1250, 1080, zl + 42), segs=8)
    # 2. the town (x 380-720): stepped-gable houses along a canal, the great brick church tower
    # (job 6: canal houses side by side, each its own width, height, gable and brick, their fronts on one line, in place
    # of eleven of one width at even steps)
    wins = []
    trnd = random.Random(1310)
    x, k = 378.0, 0
    cols = ((WP["brick"], WP["brick_dk"]), (WP["brick_lt"], WP["brick"]), (WP["cream_dk"], WP["cream_dk"]), (WP["brick_dk"], WP["brick_dk"]))
    while True:
        w = trnd.choice((18.0, 20.0, 22.0, 24.0, 26.0, 30.0))
        if x + w > 732:
            break
        b, bd = cols[(k * 3 + trnd.randrange(2)) % len(cols)]
        win = kit.stepped_gable_house(pt, x + w / 2, 470, zl, w, trnd.uniform(24, 40), steps=trnd.choice((1, 2, 3, 3, 4)), brick=b, brick_dk=bd,
                                      trim=WP["cream"], dark=WP["dark"], hoist=trnd.random() < 0.5, outline=0.4)
        if k % 3 == 0 and win:
            wins.append(win)
        if k in (2, 6, 9):                 # (job 6) smoke from the town's hearths, leaning with the one wind
            st.amb("emit", "fx.p.smoke", (x + w * 0.3, 486, zl + 44), rate=0.4, speed=8, scale=1.2, tint=0xE6E4DC, alpha=0.36, life=5200, drift=7)
        x += w
        k += 1
    _, cwin = kit.church(pt, 560, 540, zl, 90, 40, 76, stone=WP["brick"], stone_dk=WP["brick_dk"], roof=WP["slate"], spire=WP["slate"], dark=WP["dark"])
    wins.append(cwin)
    box(gw, (560, 456, zl + 0.3), (200, 5, 0.6), p=6, cuts=1)
    gtr, gtr2, gtt = pt.g(WP["willow"], outline=0.3), pt.g(WP["willow_dk"], outline=0.3), pt.g(WP["trunk"], outline=0.0)
    with kit.planted():         # (job 6: lindens planted along the quay, crowns on their limbs, in place of balls on sticks)
        for k in range(11):
            kit.tree(gtt, gtr, gtr2, 372 + k * 33 + rnd.uniform(-4, 4), 452, zl, rnd.uniform(20, 29), preset="linden", seed=600 + k)
    # 3. the windmills along the dyke (their sails turn: props); farms with tall thatched roofs, tree rows
    for (x, y, h, r, kind) in WP_MILLS:
        rock(pt.g(WP["green_dk"], outline=0.0), (x, y + 6, zl), (r * (2.4 if kind == "post" else 3.2), r * 2, 8), seed=int(x), jag=0.05, p=2.4)
        if kind == "post":
            _post_mill(pt, x, y, zl + 6, h, r)
        elif kind == "round":       # a round brick tower mill, slim, no stage
            kit.windmill_tower(pt, x, y, zl + 6, h, r, body=WP["brick"], body_dk=WP["brick_dk"], cap=WP["thatch_dk"], trim=WP["white"], dark=WP["dark"],
                               octagon=False, gallery=False)
        else:                       # a thatched ground-sailer: its sails sweep near the ground, no stage, no brick base
            kit.windmill_tower(pt, x, y, zl + 6, h, r, body=WP["thatch"], body_dk=WP["thatch_dk"], cap=WP["thatch_dk"], trim=WP["white"], dark=WP["dark"],
                               gallery=False)
    # farms (job 5: four builds, in place of five of one brick box): a stolp farm under its great pyramid of thatch, long
    # farms with a hay barrack beside them, a cottage with a tiled roof
    for k, (x, y, kind) in enumerate(((-120, 420, "stolp"), (820, 430, "long"), (1360, 440, "stolp"), (60, 600, "cottage"), (1020, 610, "long"))):
        if kind == "stolp":
            box(pt.g(WP["brick"], outline=0.3), (x, y, zl + 6), (14, 14, 6), p=8, cuts=1)
            pt.g(WP["thatch"], outline=0.3).lathe([(0.01, 0), (22, 0), (0.01, 26)], (x, y, zl + 12), (x, y, zl + 38), segs=4, rot=(0, 0, 45))
        elif kind == "long":
            box(pt.g(WP["brick"], outline=0.3), (x, y, zl + 7), (16, 12, 7), p=8, cuts=1)
            kit.gable_roof(pt.g(WP["thatch"], outline=0.3), x, y, zl + 14, 34, 26, 20)
            _hooiberg(pt, x + 30, y + 6, zl, 1.0 if k < 2 else 0.8)
        else:
            box(pt.g(WP["cream_dk"], outline=0.3), (x, y, zl + 5), (11, 8, 5), p=8, cuts=1)
            kit.gable_roof(pt.g(WP["roof"], outline=0.3), x, y, zl + 10, 24, 18, 9)
        if k < 3:
            st.light((x - 6, y - 13, zl + 6), 3)
    # (job 6: each farm in its windbreak of trees, willows along two ditches, in place of 40 bushes dotted anywhere)
    k = 0
    for (fx, fy, kind) in ((-120, 420, "stolp"), (820, 430, "long"), (1360, 440, "stolp"), (60, 600, "cottage"), (1020, 610, "long")):
        for (x, y) in kit.scatter(fx - 40, fx + 52, fy + 14, fy + 34, 5, seed=700 + k, clusters=2, gap=10):
            kit.tree(gtt, gtr, gtr2, x, y, zl, rnd.uniform(18, 28), preset=("broadleaf", "linden")[k % 2], seed=700 + k)
            k += 1
    gwl, gwl2 = pt.g(mixc(WP["willow"], WP["butter"], 0.15), outline=0.0), pt.g(WP["willow_dk"], outline=0.0)
    gtk_, gtk2_ = pt.g(WP["trunk"], outline=0.2), pt.g(mixc(WP["trunk"], WP["butter"], 0.3), outline=0.0)
    for (x0, x1, y) in ((-230, 40, 520), (900, 1180, 540)):           # (job 6: knotwilgen planted along the ditches)
        x = x0
        with kit.planted():
            while x < x1:
                _knotwilg(gtk_, gtk2_, gwl, gwl2, x, y, zl, rnd.uniform(6, 9), seed=760 + int(x), lean=rnd.uniform(-0.1, 0.1),
                          age=rnd.choice(("mature", "mature", "young", "old")))
                x += rnd.uniform(16, 30)
    # (job 6) cloud shadows lying on the fields under the cumulus, soft-edged and darker (one more drifts across: a prop)
    for (sx_, sy_, rx_, ry_) in ((160, 560, 170, 70), (930, 640, 210, 80), (1320, 420, 120, 50)):
        pt.g(mixc(WP["green_dk"], WP["near_dk"], 0.5), outline=0.0, highlight=False).blob((sx_, sy_, zl + 1.8), (rx_, ry_, 0.4), p=2.2, cuts=3)
    for w in wins[:4]:
        st.light(w, 3)
    pt.flush(st)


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


def _hooiberg(pt, x, y, z, s=1.0):
    """A hay barrack (far; job 5): four poles and a square roof of thatch raised over a haystack."""
    gp = pt.g(WP["wood"], outline=0.2)
    for dx, dy in ((-6, -6), (6, -6), (-6, 6), (6, 6)):
        gp.capsule((x + dx * s, y + dy * s, z), (x + dx * s, y + dy * s, z + 26 * s), 0.5)
    pt.g(WP["thatch_dk"], outline=0.3).lathe([(0.01, 0), (10 * s, 0), (0.01, 7 * s)], (x, y, z + 18 * s), (x, y, z + 25 * s), segs=4, rot=(0, 0, 45))
    pt.g(WP["butter"], outline=0.3).lathe([(0.01, 0), (7.4 * s, 0), (6.6 * s, 10 * s), (2.0 * s, 15 * s), (0.01, 15.6 * s)], (x, y, z), (x, y, z + 15.6 * s), segs=10)


def _pollard(gt, gwh, gl, gl2, x, y, z, h, seed=0, lean=0.0):
    """A pollard willow (knotwilg; job 5, in place of round crowns on sticks): a short, thick, leaning trunk with a knobbed
    head, a fan of thin straight whips from it and narrow tufts of grey-green leaves along them."""
    rnd = random.Random(seed)
    th = h * 0.36
    hx, hz = x + lean * th, z + th
    gt.capsule((x, y, z), (hx, y, hz), h * 0.075, h * 0.095)
    for k in range(3):
        a = rnd.uniform(0, 2 * math.pi)
        gt.blob((hx + math.cos(a) * h * 0.06, y + math.sin(a) * h * 0.03, hz + rnd.uniform(-1, 2) * h / 60), (h * 0.07, h * 0.06, h * 0.05), p=2.2)
    n = rnd.randint(11, 14)
    for k in range(n):
        t = (k + 0.5) / n
        a = math.radians(-42 + 84 * t + rnd.uniform(-7, 7))
        L = h * rnd.uniform(0.44, 0.62) * (1.0 - 0.25 * abs(2 * t - 1))
        dy_ = rnd.uniform(-6, 6) * h / 60
        tip = (hx + math.sin(a) * L, y + dy_, hz + math.cos(a) * L)
        gwh.capsule((hx, y, hz + h * 0.02), tip, h * 0.013, h * 0.008)
        for j in (0.5, 0.74, 0.96):
            px, pz = hx + math.sin(a) * L * j, hz + math.cos(a) * L * j
            (gl if (k + int(j * 10)) % 2 else gl2).blob((px, y + dy_ * j - 1, pz), (h * 0.05, h * 0.04, h * 0.105), p=2.0, rot=(0, math.degrees(a), 0))


def _knotwilg(gt, gwh, gl, gl2, x, y, z, h, seed=0, lean=0.06, age="mature"):
    """A pollard willow, a knotwilg (job 6): a short, fat, knobbly trunk (about a unit's height) with a swollen club head,
    and from the head a brush of 10-20 straight thin rods with narrow silver-green leaves along their upper parts, the sky
    showing between them. `age`: "young" (a slim trunk, short rods), "mature", "old" (a split, hollow trunk), "cut" (just
    pollarded: a bare knob with stubs). `h` is the trunk's height; the rods rise up to about twice it."""
    rnd = random.Random(seed)
    th = h * (0.8 if age == "young" else 1.0)
    rw = h * (0.16 if age == "young" else 0.24 if age == "old" else 0.2)
    hx, hz = x + lean * th, z + th
    gt.capsule((x, y, z - 3), (hx, y, hz - rw * 0.4), rw * 0.86, rw * 1.04)         # (fattening upward into the club head)
    for k in range(5 if age != "young" else 2):                 # burrs and knobs down the trunk
        a = rnd.uniform(-1.2, 1.2) - math.pi / 2
        f = rnd.uniform(0.15, 0.85)
        gt.blob((x + (hx - x) * f + math.cos(a) * rw * 0.8, y + math.sin(a) * rw * 0.6, z + th * f), (rw * 0.36, rw * 0.3, rw * 0.32), p=2.2, cuts=2)
    if age == "old":                                            # the trunk split open, hollow
        gwh.blob((x + (hx - x) * 0.45, y - rw * 0.86, z + th * 0.45), (rw * 0.22, rw * 0.2, th * 0.3), p=2.4, cuts=2)
    for k in range(4):                                          # the swollen club head
        a = 2 * math.pi * k / 4 + rnd.uniform(-0.4, 0.4)
        gt.blob((hx + math.cos(a) * rw * 0.62, y + math.sin(a) * rw * 0.4, hz + rnd.uniform(-0.1, 0.25) * rw), (rw * 0.62, rw * 0.5, rw * 0.52), p=2.2, cuts=2)
    n = {"young": 12, "mature": 20, "old": 17, "cut": 7}[age]
    for k in range(n):
        t = (k + 0.5) / n
        a = math.radians(-44 + 88 * t + rnd.uniform(-7, 7))
        if age == "cut":
            L = h * rnd.uniform(0.08, 0.18)
        else:
            L = h * rnd.uniform(0.9, 1.35) * (0.62 if age == "young" else 1.0) * (1.0 - 0.28 * abs(2 * t - 1))
        dy_ = rnd.uniform(-1, 1) * rw * 0.6
        b0 = (hx + math.sin(a) * rw * 0.6, y + dy_ * 0.3, hz + rw * 0.3)
        tip = (hx + math.sin(a) * L, y + dy_, hz + rw * 0.3 + math.cos(a) * L)
        gwh.capsule(b0, tip, max(0.7, h * 0.032), max(0.45, h * 0.016))
        if age == "cut":
            continue
        for j in range(6):
            f = 0.42 + 0.58 * (j + rnd.uniform(0, 0.7)) / 6
            px, pz = hx + math.sin(a) * L * f, hz + rw * 0.3 + math.cos(a) * L * f
            side = 1 if (j + k) % 2 else -1
            (gl if (k + j) % 3 else gl2).blob((px + side * h * 0.04, y + dy_ * f - 0.8, pz), (h * 0.036, h * 0.026, h * 0.11), p=2.0, cuts=1,
                                               rot=(0, math.degrees(a) + side * 26, 0))
    kit.note_base("tree:knotwilg", x, y, z, h)
    return (hx, y, hz)


def _poplar(gt, gl, gl2, x, y, z, h, seed=0):
    """A Lombardy poplar (job 6): a short trunk and a narrow flame-shaped column of leaf, built from many small lumps packed
    inside the column so its edge is broken, widest a third of the way up, a soft point at the top (stacked balls read as a
    bead string)."""
    rnd = random.Random(seed)
    gt.capsule((x, y, z - 1), (x, y, z + h * 0.18), h * 0.03, h * 0.024)
    w = h * 0.085
    for k in range(18):
        t = rnd.uniform(0.06, 1.0)
        half = w * (0.55 + 0.6 * math.sin(math.pi * min(1.0, t * 1.5)) ** 0.6) * (1.0 - t ** 3) ** 0.5
        r = half * rnd.uniform(0.5, 0.75)
        (gl if k % 3 else gl2).blob((x + rnd.uniform(-1, 1) * max(0.0, half - r), y + rnd.uniform(-0.6, 0.6) * half, z + h * (0.14 + 0.82 * t)),
                                    (r, r * 0.85, r * 1.7), p=2.0, cuts=2)
    kit.note_base("tree:poplar", x, y, z, h)


def _farmhouse(pt, st, x, y, z, s=1.0):
    """A Dutch farmhouse: a brick front with white window frames and green shutters under a huge steep
    thatched roof, a barn door. Returns a window point."""
    box(pt.g(WP["brick"], outline=0.5), (x, y, z + 10 * s), (30 * s, 20 * s, 10 * s), p=8, cuts=2)
    kit.gable_roof(pt.g(WP["thatch"], outline=0.5), x, y, z + 20 * s, 62 * s, 42 * s, 38 * s, along_x=False)
    gw, gsh, gd = pt.g(WP["white"], outline=0.2), pt.g(WP["green_dk"], outline=0.2), pt.g(WP["dark"], outline=0.0, highlight=False)
    for k in range(3):
        wx = x - 18 * s + k * 18 * s
        gw.slab([(wx - 4 * s, z + 5 * s), (wx + 4 * s, z + 5 * s), (wx + 4 * s, z + 14 * s), (wx - 4 * s, z + 14 * s)], y - 20.4 * s, 0.6)
        gd.slab([(wx - 3 * s, z + 6 * s), (wx + 3 * s, z + 6 * s), (wx + 3 * s, z + 13 * s), (wx - 3 * s, z + 13 * s)], y - 21 * s, 0.4)
        for sx in (-1, 1):
            gsh.slab([(wx + sx * 4 * s, z + 5 * s), (wx + sx * 7 * s, z + 5 * s), (wx + sx * 7 * s, z + 14 * s), (wx + sx * 4 * s, z + 14 * s)], y - 20.6 * s, 0.5)
    return (x, y - 22 * s, z + 10 * s)


def wp_mid(st, P):
    pt = Parts()
    rnd = random.Random(137)
    cy = WP_CANAL_Y
    # the dyke in front (grass), the canal behind it (grey-teal, low saturation), the far bank
    g, g2 = pt.g(WP["near"], outline=0.0), pt.g(WP["near_lt"], outline=0.0)
    for i in range(15):
        rock(g if i % 2 else g2, (-300 + i * 130, 62, 8), (96, 40, 32 + rnd.uniform(0, 4)), seed=i, jag=0.04, p=2.6)
    pt.g(WP["water"], finish="gloss", outline=0.0).blob((600, cy, 39.6), (1100, 40, 1.4), p=6, cuts=2)
    gwh = pt.g(WP["water_hi"], outline=0.0, highlight=False)
    for k in range(26):
        gwh.blob((rnd.uniform(-260, 1460), cy + rnd.uniform(-18, 10), 40.1), (rnd.uniform(8, 18), 1.0, 0.25), p=2.4, cuts=1)
    rock(pt.g(WP["green_dk"], outline=0.0), (600, cy + 40, 20), (1100, 18, 24), seed=40, jag=0.03, p=3.0)
    G = kit.Ground(g, g2, pt.g(WP["green_dk"], outline=0.0))
    gbk, gbk2 = pt.g(WP["bark"], outline=0.4), pt.g(WP["bark_lt"], outline=0.25)
    glf, glf2 = pt.g(WP["leaf"], outline=0.0), pt.g(WP["leaf_dk"], outline=0.0)
    # bulb field rows on the dyke's slope, muted (rose, cream, mauve, butter), fences
    for k, (x0, x1, c) in enumerate(((-260, -40, WP["rose"]), (-20, 120, WP["butter"]), (420, 580, WP["mauve"]), (760, 1000, WP["rose"]), (1020, 1200, WP["butter"]),
                                     (1220, 1460, WP["cream_dk"]))):
        gfl, gfl2 = pt.g(c, outline=0.0), pt.g(mixc(c, WP["green_dk"], 0.45), outline=0.0)
        for j in range(4):
            (gfl if j % 2 == 0 else gfl2).capsule((x0, 50 + j * 7, 43 + j * 0.6), (x1, 50 + j * 7, 43 + j * 0.6), 2.2, 2.2)
    gfe = pt.g(WP["wood"], outline=0.2)
    for x in range(-250, 1460, 26):
        if 560 < x < 720 or 212 < x < 262:
            continue
        gfe.capsule((x, 82, 40), (x, 82, 50), 0.6)
    # the farm's white gate in the fence (job 5): two posts, five bars and the brace, its bottom bar tipped up at the latch
    gwg = pt.g(WP["white"], outline=0.4)
    for gx in (214, 258):
        gwg.capsule((gx, 82, 38), (gx, 82, 56), 1.5)
        gwg.sphere((gx, 82, 57), 1.8)
    for gz in (43, 47.5, 52):
        gwg.capsule((216, 82, gz), (256, 82, gz + 1.2), 0.8)
    gwg.capsule((216, 82, 54.5), (256, 82, 55.5), 1.0)
    gwg.capsule((216, 82, 41), (256, 82, 54), 0.8)
    # 1. the drawbridge (x 600, the signature): white timber piers and gallows over the canal; its two leaves
    # are a prop (they rise every 30 s), the lamps on the gallows glow at night
    bx = WP_BRIDGE
    gwt = pt.g(WP["white"], outline=0.5)
    for sx in (-34, 34):
        box(pt.g(WP["brick_dk"], outline=0.4), (bx + sx, cy, 34), (6, 26, 8), p=8, cuts=1)
        for sy in (-14, 14):
            gwt.capsule((bx + sx, cy + sy, 40), (bx + sx, cy + sy, 98), 1.6)
        gwt.capsule((bx + sx, cy - 16, 96), (bx + sx, cy + 16, 96), 1.4)
        gwt.capsule((bx + sx, cy, 96), (bx + sx * 0.25, cy, 100), 1.2)
        st.light((bx + sx, cy - 16, 92), 4)
    gwt.capsule((bx - 34, cy, 100), (bx + 34, cy, 100), 1.6)
    # (job 6: the balance beams that lift the leaf, pivoting on the frame over the hinge pier, their rods down to the
    # leaf's tip and the counterweight's cross-frame behind; without them the frame read as a goalpost)
    gbm = pt.g(WP["white"], outline=0.45)
    for sy in (-14, 14):
        gbm.capsule((bx - 96, cy + sy, 104.6), (bx + 32, cy + sy, 104.6), 1.5, 1.1)
        gbm.capsule((bx + 30, cy + sy, 103.6), (bx + 30, cy + sy, 49), 0.55)
    for z_ in (100.4, 108.8):
        gbm.capsule((bx - 94, cy - 15, z_), (bx - 94, cy + 15, z_), 1.2)
    gbm.capsule((bx - 94, cy - 15, 100.4), (bx - 94, cy + 15, 108.8), 0.9)
    box(pt.g(WP["dark"], outline=0.3), (bx - 34, cy, 104.6), (2.2, 17, 2.2), p=4, cuts=1)   # the pivot
    box(gwt, (bx - 70, cy, 44), (30, 18, 2.4), p=6, cuts=1)
    box(gwt, (bx + 70, cy, 44), (30, 18, 2.4), p=6, cuts=1)
    for sx in (-1, 1):
        for k in range(6):
            gwt.capsule((bx + sx * (44 + k * 9), cy - 17, 46), (bx + sx * (44 + k * 9), cy - 17, 54), 0.6)
        gwt.capsule((bx + sx * 40, cy - 17, 54), (bx + sx * 96, cy - 17, 54), 0.6)
    # 2. the near windmill on its dyke (x 930) and the farmhouse beside it (x 1120), pollard willows
    mx, my, mz, mh, mr = WP_BIG_MILL
    rock(pt.g(WP["near_dk"], outline=0.0), (mx, my + 8, 22), (104, 52, 30), seed=51, jag=0.05, p=2.4)
    _, mwin = kit.windmill_tower(pt, mx, my, mz + 8, mh, mr, body=WP["thatch"], body_dk=WP["thatch_dk"], cap=WP["thatch_dk"], trim=WP["white"],
                                   dark=WP["dark"], base=WP["brick"])
    st.light(mwin, 4)
    fwin = _farmhouse(pt, st, 150, 120, 40, 1.0)
    st.light(fwin, 5)
    # pollard willows along the ditch (job 5): a row of three on the left, a lone one, a pair, a lone old one and a row on
    # the right, each its own size and lean; the near one at the bank's front, over the farmhouse (the left frame)
    gwl, gwl2, gtt = pt.g(WP["willow"], outline=0.4), pt.g(WP["willow_dk"], outline=0.4), pt.g(WP["trunk"], outline=0.4)
    gwh = pt.g(mixc(WP["willow"], WP["butter"], 0.3), outline=0.3)
    # (job 6) knotwilgen along the ditch, of their own ages and spacing (one just cut back to its knob), framing both ends
    for k, (x, h, lean, age) in enumerate(((-236, 40, 0.1, "old"), (-196, 34, -0.08, "mature"), (-168, 26, 0.12, "young"), (-122, 36, 0.06, "cut"),
                                           (470, 32, -0.1, "mature"), (796, 36, 0.08, "old"), (826, 26, -0.12, "young"), (1100, 38, 0.14, "mature"),
                                           (1306, 34, -0.1, "cut"), (1338, 40, 0.06, "old"), (1374, 30, 0.1, "mature"))):
        _knotwilg(gbk, gbk2, glf, glf2, x, 84, G.at(x, 84, 40.0) - 1, h, seed=820 + k, lean=lean, age=age)
    gpl, gpl2 = pt.g(WP["leaf_dk"], outline=0.4), pt.g(WP["near_dk"], outline=0.4)
    for k, (x, y, h) in enumerate(((1410, 64, 196), (1432, 76, 168), (1452, 60, 214), (1474, 72, 150))):   # a poplar stand: the right frame
        _poplar(gbk, gpl, gpl2, x, y, G.at(x, y, 44.0) - 2, h, seed=880 + k)
    # (job 6: the near piece is a big pollard willow, a knotwilg on the dyke's front: its knobbed trunk and head, a fan of
    # long whips, narrow leaves along them)
    _knotwilg(gbk, gbk2, glf, glf2, 60, 40, G.at(60, 40, 36.0) - 3, 50, seed=861, lean=0.04, age="old")
    # cows on the dyke, black and white, each its own pose (job 5: in place of four of one): grazing head down, lying,
    # standing, a calf
    gcw, gck = pt.g(WP["cow"], outline=0.4), pt.g(WP["cow_dk"], outline=0.3)
    for k, (x, fl, pose, s_) in enumerate(((-60, 1, "graze", 1.0), (300, -1, "lie", 1.0), (480, 1, "stand", 1.0), (1060, -1, "graze", 0.7))):
        zb = 46 if pose == "lie" else 50
        (gck if k == 2 else gcw).blob((x, 60, zb * 1.0 + (s_ - 1) * 4), (9 * s_, 4 * s_, 5 * s_), p=2.4)
        (gcw if k == 2 else gck).blob((x - 2 * fl * s_, 57.5, zb + 1.5 * s_), (4 * s_, 1.4 * s_, 3 * s_), p=2.2)
        hz_ = {"graze": 44.5, "lie": 48, "stand": 52}[pose]
        gck.blob((x + 10 * fl * s_, 59, hz_ + (1 - s_) * 2), (3 * s_, 2.4 * s_, 2.6 * s_), p=2.2)
        if pose != "lie":
            for lx in (-6, 6):
                gck.capsule((x + lx * s_, 60, 45 + (s_ - 1) * 3), (x + lx * s_, 60, 41), 1.0 * s_)
    pt.flush(st)


def _bridge_leaf(rig, length=62.0):
    """One leaf of the drawbridge, hinged at its pier (the joint), the deck and its railing, white; frames
    lift it (`l` rotates about the hinge)."""
    rig.joint("l", "all", (0, 0, 0))
    g = Geo()
    g.blob((length / 2, 0, 0), (length / 2, 17, 2.6), p=6, cuts=1)     # (job 6: a deck with a body, not a sliver)
    for k in range(5):
        g.capsule((k * length / 4, -16, 2), (k * length / 4, -16, 10), 0.7)
    g.capsule((0, -16, 10), (length, -16, 10), 0.8)
    rig.part("l", g, "#E8E4D8", outline=0.4)
    rig.part("l", Geo().capsule((length * 0.9, 0, 1), (length * 0.9, 0, 30), 0.4), "#3A3634", outline=0.0)


def wp_props():
    bx = WP_BRIDGE
    cy = WP_CANAL_Y
    mills = [_scr((_post_mill_hub if kind == "post" else kit.windmill_hub)(x, y, WP_LAND_Z + 6, h, r), WP_FAR_E) for (x, y, h, r, kind) in WP_MILLS]
    mx, my, mz, mh, mr = WP_BIG_MILL
    big = _scr(kit.windmill_hub(mx, my, mz + 8, mh, mr), WP_MID_E)
    hinge_l = _scr((bx - 30, cy - 18, 46), WP_MID_E)
    plist = [
        Prop("sail", "far", fauna.windmill_sails(sail="#E8E4D8", frame="#5A4E44", length=26, width=5.4), [{"s": {"r": -22.5 * f}} for f in range(4)],
             (60, 30, 30), mills[0][1]),
        Prop("bigsail", "mid", fauna.windmill_sails(sail="#E8E4D8", frame="#5A4E44", length=70, width=14), [{"s": {"r": -22.5 * f}} for f in range(4)],
             (152, 76, 76), big[1]),
        Prop("leaf", "mid", _bridge_leaf, [{"l": {"r": a}} for a in (0, 24, 48, 72)], (140, 80, 6), hinge_l[1]),
        Prop("barge", "mid", fauna.barge(size=1.0), [{}], (90, 40, 3), WP_BARGE_Y),
    ]
    plist.append(PaintedProp("cshadow", "far", lambda i: soft_blob(200, 30, 0x3E4A3A, alpha=0.2, lumps=6, seed=57, edge=0.6), 1, ax=0.5, ay=0.62,
                             ppl=0.43))     # (soft: drawn at half the strip's resolution)
    up = ["leaf_0"] * 22 + ["leaf_1", "leaf_2", "leaf_3", "leaf_3", "leaf_3", "leaf_3", "leaf_3", "leaf_2", "leaf_2", "leaf_1"]
    sprites = [
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in range(4)], "fps": 3, "at": mills[0]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (1, 2, 3, 0)], "fps": 2.6, "at": mills[1]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (2, 3, 0, 1)], "fps": 3.4, "at": mills[2]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (3, 0, 1, 2)], "fps": 2.8, "at": mills[3]},
        {"kind": "loop", "layer": "far", "frames": [f"sail_{i}" for i in (1, 2, 3, 0)], "fps": 3.1, "at": mills[4]},
        {"kind": "loop", "layer": "mid", "frames": [f"bigsail_{i}" for i in range(4)], "fps": 2.4, "at": big},
        # the signature: the drawbridge rises every 30 s (its leaf turns about the hinge on the left pier), as
        # the barge glides along the canal under it
        {"kind": "loop", "layer": "mid", "frames": up, "fps": 32 / 30, "at": hinge_l},
        {"kind": "path", "layer": "mid", "fps": 1, "periodS": 60, "keys": [[0, -360, WP_BARGE_Y, 1], [60, 1560, WP_BARGE_Y, 1]], "group": [{"frames": ["barge_0"]}]},
        # (job 6) a cloud's shadow drifting over the fields with the wind
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 150, "keys": [[0, -480, -104, 1], [150, 1680, -112, 1]], "group": [{"frames": ["cshadow_0"]}]},
    ]
    return plist, sprites


SCENES = {
    "classic": Scene("gunpowder", "classic", SF_PAL, sf_far, sf_mid, back=sf_back, sky=SF_SKY, props=sf_props,
                     # a pale coast: light skies grade it gently (Winterfall washed the fort out at 0.5)
                     hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.4}, ground="earth",
                     # the fort stands low in the far strip, where the haze is thickest: a little less of it (world
                     # wave B: less again, for the fort's contrast)
                     look={"far": (0.11, 0.04, 0.1)}),
    "treasure_cove": Scene("gunpowder", "treasure_cove", TC_PAL, tc_far, tc_mid, back=tc_back, sky=TC_SKY, props=tc_props,
                           hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.55}, ground="earth",
                           # job 5: less haze on the far strip (the fort's stone and the jungle keep their colour)
                           look={"far": (0.12, 0.05, 0.12)}),
    "windmill_polder": Scene("gunpowder", "windmill_polder", WP_PAL, wp_far, wp_mid, back=wp_back, sky=WP_SKY, props=wp_props,
                             hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                             # job 6, the value ladder: the far strip lighter and cooler with depth, the near strip at full value
                             look={"back": (0.3, 0.3, 0.42), "far": (0.2, 0.22, 0.34), "mid": (0.02, 0.0, 0.0)}),
}
