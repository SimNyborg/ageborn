"""Bronze Age scenes (Bronze Age: Hellas; DESIGN A17.12: stepped temples, colonnades, olive hills, a
distant volcano).

Classic "Hill Temples" (format 2, the first Blender layers for Bronze): olive hills under a clear Aegean
sky; an acropolis with a Doric temple, a round tholos and terraced walls on its hill, a white village,
and a long colonnade on the far right; olive groves, cypresses, a vineyard terrace and a small shrine
with a burning brazier in the mid-ground. Ambient: the brazier flickers, a goatherd drives his goats
along the mid-ground, the volcano smokes, gulls (the code flocks).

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

PAL = dict(skyTop=0x7FAED0, skyBottom=0xF2E4C8, light=0xFFF0CC, far=0xA79C94, mid=0x8E8C6A, near=0x6E7650)
K = dict(
    limestone=0xD9CCB0, sand=0xC8B48E, earth=0xAE9874, hill=0xA29E76, bank=0x9C9C6C, grass=0x969C66, scrub=0x88925E, scrub_dk=0x6C7852,
    olive=0x9AA77E, olive_dk=0x82926A, cypress=0x52704E, cypress_dk=0x45603F, trunk=0x7C6A58,
    marble=0xEAE3D4, trim=0xD2C6AC, roof=0xA9836B, plum=0x6A5566, verdigris=0x5F9484, bronze=0xB8863B,
    whitewash=0xEEE8DB, stone=0xC2B49C, rock=0xAC9E8A, vine=0x7E8C58,
)
# The sun sits over the left half (with your base at the left, the strips' x 0-800 show; from about 850 the
# seam cross-fades into the other age) and well clear of the volcano: rays fanning straight down over a
# cone read as one huge mountain. The volcano also stays left of where the sky themes hang their moons
# (x 820-980), so a night sky keeps its moon.
SKY = {"top": "#7FAED0", "bottom": "#F2E4C8", "horizon": "#F5EAD4", "cloudTint": "#F8F2E6", "celestial": "sun",
       "sunAt": [380, -520, 46]}
VOLCANO_X = 620.0
MID_E = math.radians(12.0)
# the shrine's brazier (mid layer): bowl rim position and its screen point (lu, y down)
BRAZIER = (304.0, 50.0, 42.0)
BRAZIER_TOP = BRAZIER[2] + 25.5
BRAZIER_AT = [BRAZIER[0], -round(BRAZIER_TOP * math.cos(MID_E) + BRAZIER[1] * math.sin(MID_E), 1)]
HERD_Y = -57.0


def back(st, P):
    """A hazy Aegean sea on the horizon with a smoking volcanic island and two small islands."""
    haze = lambda c, t=0.45: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    # the sea's horizon at screen y -219, below where a sky theme hangs its moon (y -250): the moon stays in
    # the sky instead of showing through the sea
    sea = pt.g(haze(0x9DB0AE, 0.42), finish="gloss", outline=0.0)
    box(sea, (600, 1560, 54), (1100, 340, 4), p=6, cuts=2)
    g = pt.g(haze(0x9A9298, 0.36), outline=0.0)
    vx = VOLCANO_X
    g.lathe([(0, 0), (175, 0), (124, 30), (52, 128), (38, 142), (25, 138), (0, 135)], (vx, 1500, 50), (vx, 1500, 192),
            segs=36)
    rock(g, (300, 1650, 50), (120, 60, 40), seed=3, jag=0.08, p=2.4)
    rock(g, (1250, 1600, 50), (110, 50, 38), seed=4, jag=0.08, p=2.4)
    gd = pt.g(haze(0x887E86, 0.38), outline=0.0)
    for a in (-0.45, -0.1, 0.3):
        gd.capsule((vx + 44 * a, 1462, 182), (vx + 160 * a, 1400, 66), 4, 9)
    pt.flush(st)
    st.amb("emit", "fx.p.smoke", (vx, 1500, 196), rate=0.8, speed=8, scale=3.0, tint=lt(0xB8AEB4, 0.45), alpha=0.4,
           life=4600)


def far(st, P):
    pt = Parts()
    rnd = random.Random(11)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the distant ridge, pale lilac-grey (lower on the right, where the sea and the volcano show)
    ridge(st, hz(0xA09AA8, 0.36), -300, 640, -10, 175, 520, 3, lumps=7, jag=0.12, peaks=False)
    ridge(st, hz(0xA09AA8, 0.36), 560, 1500, -30, 120, 540, 13, lumps=6, jag=0.1, peaks=False)
    # 2. the main hills: the acropolis (x 420), the village knoll (x 820), the stoa terrace (x 1160)
    g = pt.g(hz(K["hill"], 0.1), outline=0.0)
    kit.hill(g, 420, 300, 0, 250, 90, 118, seed=4, jag=0.05, p=2.6)
    kit.hill(g, 820, 330, -10, 190, 90, 115, seed=5, jag=0.06)
    kit.hill(g, 1170, 300, 0, 240, 90, 125, seed=6, jag=0.05, p=2.6)
    kit.hill(g, 40, 330, -10, 230, 90, 118, seed=7, jag=0.06)
    kit.hill(g, -230, 300, -10, 120, 80, 92, seed=8)
    kit.hill(g, 1430, 320, -10, 140, 80, 98, seed=9)
    G = kit.Ground(g)
    # scrub on the hill flanks (maquis; job 6: in clumps on the slopes, in place of 150 bushes at random heights)
    gs = pt.g(hz(K["scrub_dk"], 0.08), outline=0.0)
    gs2 = pt.g(hz(K["scrub"], 0.08), outline=0.0)
    for i, (x, y) in enumerate(kit.scatter(-260, 1460, 215, 250, 150, seed=100, clusters=22, gap=6)):
        z = G.z(x, y)
        if z is not None and z > 20:
            kit.round_bush(gs if i % 3 else gs2, x, y, rnd.uniform(5, 10), seed=100 + i, z=z - 2)
    # the acropolis: terraces (retaining walls with stairs), the temple, a tholos, cypresses
    gw = pt.g(K["stone"], outline=0.5)
    for (x0, x1, z, d) in ((300, 560, 76, 236), (330, 530, 104, 252)):
        box(gw, ((x0 + x1) / 2, d, z - 12), ((x1 - x0) / 2, 14, 14), p=6, cuts=2)
        box(pt.g(K["sand"], outline=0.0), ((x0 + x1) / 2, d + 10, z + 1.5), ((x1 - x0) / 2 - 2, 16, 1.6), p=5, cuts=1)
    kit.stairs(pt.g(K["trim"], outline=0.4), 352, 222, 52, 76, 14, 14)
    kit.stairs(pt.g(K["trim"], outline=0.4), 498, 240, 82, 104, 12, 12)
    kit.temple(pt, 430, 262, 104, 150, 64, 88, 6, yaw=-14, stone=K["marble"], roof=K["roof"], trim=K["trim"], dark=K["plum"])
    kit.tholos(pt, 548, 238, 76, 17, 64, cols=8, stone=K["marble"], roof=K["verdigris"], trim=K["trim"], dark=K["plum"])
    st.light((432, 230, 142), 6)
    st.amb("emit", "fx.p.smoke", (382, 236, 110), rate=0.5, speed=8, scale=1.1, tint=lt(0xA89E98, 0.45), alpha=0.4,
           life=3000)
    gc, gt = pt.g(hz(K["cypress"], 0.06), outline=0.4), pt.g(K["trunk"], outline=0.0)
    for x, y, z, h in ((318, 226, 76, 48), (334, 228, 76, 40), (586, 226, 76, 52), (604, 230, 74, 42),
                       (262, 210, 52, 46), (640, 214, 60, 44)):
        kit.cypress(gc, gt, x, y, h, h * 0.13, seed=int(x), z=z)
    # the white village on its knoll
    for i, (x, z, w, h) in enumerate(((730, 56, 22, 16), (756, 70, 18, 14), (782, 80, 24, 18), (806, 86, 18, 15),
                                      (832, 82, 22, 17), (858, 72, 20, 14), (884, 60, 24, 16), (770, 46, 20, 13),
                                      (842, 50, 18, 13), (812, 64, 16, 12))):
        roof = K["roof"] if i % 3 == 0 else None
        # (job 6: every house square to the slope, facing the sea, each on the ground under it with a footing)
        hy = 300 - z * 0.4
        fz = kit.footprint_z(G, x, hy, w, 14, -6.0)
        if fz is None:
            continue
        if fz[0] - fz[1] > 0.6:
            box(pt.g(dk(K["whitewash"], 0.12), outline=0.4), (x, hy, (fz[0] + fz[1]) / 2), (w / 2 + 0.4, 7.4, (fz[0] - fz[1]) / 2 + 0.8), p=8,
                rot=(0, 0, -6), cuts=1)
        wx, wy, wz = kit.cube_house(pt, x, hy, fz[0], w, h, 14, yaw=-6.0, wall=K["whitewash"],
                                    roof=roof, dark=K["plum"], windows=1 + (i % 2), seed=i)
        if i % 2 == 0:
            st.light((wx, wy, wz), 4)
    for x, z, h in ((716, 52, 34), (900, 56, 38), (790, 90, 30)):
        kit.cypress(gc, gt, x, 300 - z * 0.4 + 6, h, h * 0.13, seed=int(x) + 1, z=z)
    # the stoa terrace: a long colonnade under a tiled roof, and a small temple on the knoll above it
    box(gw, (1150, 236, 94), (150, 14, 12), p=10, cuts=2)
    # (job 6: the stoa's roof rests on its entablature, hipped, tiles to the eaves along its whole length; it floated 12 lu
    # over the colonnade as a tilted slab. The small temple stands up on the knoll behind, clear of the stoa's end.)
    rt = kit.temple(pt, 1140, 252, 104, 230, 44, 60, 11, yaw=0, stone=K["marble"], roof=K["roof"], trim=K["trim"],
                    dark=K["plum"], steps_n=2, pediment=False) - 60 * 0.2
    kit.hip_roof(pt.g(K["roof"], outline=0.5), 1140, 254, rt - 0.4, 236, 50, 15, oh=2.0)
    tz, _ = kit.footprint_z(G, 1186, 336, 80, 40)
    kit.temple(pt, 1186, 336, tz - 4, 80, 40, 66, 4, yaw=10, stone=K["marble"], roof=K["roof"], trim=K["trim"], dark=K["plum"])
    for x, z, h in ((1030, 94, 44), (1046, 94, 36), (1360, 112, 44), (1222, 124, 40)):
        kit.cypress(gc, gt, x, 232, h, h * 0.13, seed=int(x) + 2, z=z)
    # a cyclopean wall with a gate tower winding over the left hill
    # (job 6: polygonal blocks of several sizes in three courses with a battered face, a square gate tower with a lintel
    # gate and a bastion where the wall turns, each on the ridge under it, in place of one course of round beads)
    gb, gb2 = pt.g(K["stone"], outline=0.4), pt.g(dk(K["stone"], 0.08), outline=0.4)
    wrnd = random.Random(250)
    for c, (zc, hc, inset) in enumerate(((0.0, 7.0, 0.0), (6.6, 6.0, 0.8), (12.2, 5.0, 1.6))):
        x = -168.0 + wrnd.uniform(0, 6)
        while x < 150:
            bw = wrnd.uniform(6, 15)
            zg = G.at(x + bw / 2, 250, 90.0)
            (gb if wrnd.random() < 0.6 else gb2).blob((x + bw / 2, 250 + inset, zg - 2 + zc + hc / 2), (bw / 2 + 0.4, 6.4 - inset * 0.4, hc / 2 + 0.4),
                                                      p=3.6, rot=(0, wrnd.uniform(-7, 7), 0), cuts=1)
            x += bw
    gz = G.at(0, 246, 110.0)
    box(gb, (0, 246, gz + 22), (14, 12, 26), p=12, cuts=2)
    box(gb2, (0, 233.4, gz + 30), (7.5, 1.2, 2.2), p=6, cuts=1)                      # the lintel
    box(pt.g(K["plum"], outline=0.0, highlight=False), (0, 233, gz + 16), (5, 1, 12), p=10, cuts=1)
    bz = G.at(152, 252, 100.0)
    box(gb, (152, 252, bz + 12), (16, 14, 17), p=10, cuts=2, taper=(1.12, 1.0))
    # 3. the near hills along the foot, with olive dots and cypresses
    g = pt.g(hz(K["scrub"], 0.04), outline=0.0)
    for i in range(12):
        x = -300 + i * 160 + rnd.uniform(-30, 30)
        kit.hill(g, x, 140, 0, rnd.uniform(110, 150), 60, rnd.uniform(70, 100), seed=40 + i, jag=0.05)
    Gn = kit.Ground(g)
    go, go2, got = pt.g(K["olive"], outline=0.3), pt.g(K["olive_dk"], outline=0.3), pt.g(K["trunk"], outline=0.2)
    # (job 6: olives in loose rows across the near hills, each on its trunk on the ground, gaps between; mushrooms before)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 96, 124, 40, seed=200, clusters=7, gap=14)):
        z = Gn.z(x, y)
        if z is not None:
            kit.tree(got, go, go2, x, y, z - 1, rnd.uniform(16, 22), preset="olive", seed=200 + i)
    for i, (x, y) in enumerate(kit.scatter(-240, 1440, 100, 108, 12, seed=300, clusters=5, gap=30)):
        z = Gn.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, rnd.uniform(26, 38), 4.2, seed=300 + i, z=z - 1)
    pt.flush(st)


def mid(st, P):
    pt = Parts()
    rnd = random.Random(21)
    # the ground: a rolling bank whose top shows above the lane's grass verge
    g = pt.g(K["bank"], outline=0.0)
    for i in range(15):
        x = -300 + i * 130
        rock(g, (x, 80, 8), (96, 60, 38 + rnd.uniform(0, 12)), seed=i, jag=0.05, p=2.4)
    G = kit.Ground(g)
    gg = pt.g(K["grass"], finish="hair", outline=0.3)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 26, 44, 70, seed=1000, clusters=14, gap=6)):
        z = G.z(x, y)
        if z is not None:
            kit.round_bush(gg, x, y, rnd.uniform(4, 7), seed=1000 + i, z=z - 1.5, flat=0.6)
    # vineyard terraces (x 700-1010): stone walls and the vines trained along wires between posts, each row one leafy band
    # with gaps (job 6: in place of round heads on posts at exact 17 lu steps), a vintner's hut at the top
    gw, gv, gv2, gp = pt.g(K["stone"], outline=0.5), pt.g(K["vine"], outline=0.4), pt.g(dk(K["vine"], 0.1), outline=0.4), pt.g(K["trunk"], outline=0.0)
    vr = random.Random(600)
    for k, (z, d) in enumerate(((44, 90), (60, 112), (76, 134))):
        x0, x1 = 690 + k * 18, 1020 - k * 14
        kit.dry_wall(gw, x0, x1, d - 14, z - 14, 14, seed=50 + k, block=10)
        box(pt.g(K["earth"], outline=0.0), ((x0 + x1) / 2, d - 2, z - 9), ((x1 - x0) / 2, 12, 9), p=10, cuts=1)   # the terrace's fill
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
    box(pt.g(K["whitewash"], outline=0.5), (964, 142, 76 + 8), (12, 8, 8), p=10, cuts=1)            # the vintner's hut on the top terrace
    kit.hip_roof(pt.g(K["roof"], outline=0.5), 964, 142, 76 + 15.7, 24, 16, 6, oh=1.0)
    box(pt.g(K["plum"], outline=0.0, highlight=False), (958, 133.8, 76 + 5), (2.2, 0.4, 5), p=8, cuts=1)
    # olive groves on the bank
    go, got = pt.g(K["olive"], outline=0.5), pt.g(K["trunk"], outline=0.4)
    go2 = pt.g(K["olive_dk"], outline=0.5)
    # (job 5, T-R3: two groves with a clear gap, in place of thirteen olives spread along the bank, and one great gnarled
    # olive at the bank's front, the left half's near piece over the volcano's foot)
    # (job 6: olives on visible grey trunks, crowns wider than tall with gaps, each on the bank under it)
    for i, (x, y, s) in enumerate(((-210, 66, 2.1), (-150, 82, 1.7), (-60, 70, 2.4), (1080, 72, 2.2), (1160, 86, 1.8),
                                   (1240, 70, 2.5), (1330, 84, 1.9))):
        kit.tree(got, go, go2, x, y, G.at(x, y, 40.0) - 2, s * 30, preset="olive", seed=700 + i, lean=rnd.uniform(-0.15, 0.15))
    # the great olive (x 660, right of the hill temple so it frames the landmark, not hides it): a gnarled trunk twisting
    # into three limbs, its crown in flattened clumps of two silvery greens with gaps between them (a scaled-up kit olive
    # read as a cloud of round puffs)
    # (job 6: the kit's olive grown big: a short split trunk leaning, gnarled limbs each ending in its own silver-green
    # clump, a crown wider than tall with gaps that show the branches; it read as a bonsai of stacked pads)
    gtk = pt.g(K["trunk"], outline=0.5)
    kit.tree(gtk, go, go2, 662, 44, G.at(662, 44, 36.0) - 3, 150, preset="olive", seed=771, lean=0.12, width=1.15)
    # cypresses: a stand of three by the shrine, a lone tall one in the vineyard, a pair on the right (job 5: eleven
    # stood in even pairs along the bank)
    gc, gc2, gt = pt.g(K["cypress"], outline=0.5), pt.g(K["cypress_dk"], outline=0.5), pt.g(K["trunk"], outline=0.4)
    # (job 6: the vineyard's tall cypress moved to the vineyard's end, off the white village behind it)
    for i, (x, y, h) in enumerate(((156, 62, 152), (178, 70, 118), (198, 58, 136), (1030, 76, 164), (1212, 66, 140), (1236, 74, 104))):
        kit.cypress(gc if i % 2 else gc2, gt, x, y, h, h * 0.12, seed=800 + i, z=G.at(x, y, 40.0) - 6)
    # the shrine (x 255) on a knoll: a small temple front, amphorae and the bronze brazier
    rock(pt.g(K["bank"], outline=0.0), (262, 70, 14), (92, 44, 34), seed=33, jag=0.05, p=2.6)
    kit.temple(pt, 246, 76, 42, 70, 32, 80, 2, yaw=-10, stone=K["marble"], roof=K["roof"], trim=K["trim"], dark=K["plum"],
               steps_n=2)
    gb = pt.g(K["bronze"], finish="bronze", outline=0.5)
    gi = pt.g(0x5A4A3A, outline=0.4)
    bx, by, bz = BRAZIER
    for a in (0, 2.1, 4.2):
        gi.capsule((bx + math.cos(a) * 7, by + math.sin(a) * 3.8, bz), (bx + math.cos(a) * 1.8, by + math.sin(a) * 1.2, bz + 20), 1.1)
    gb.lathe([(0.2, 0), (8.0, 0.8), (10.2, 4.5), (10.8, 6.5), (0.2, 6.8)], (bx, by, bz + 18.7), (bx, by, BRAZIER_TOP), segs=16)
    st.light((bx, by, BRAZIER_TOP + 6), 9)
    st.amb("emit", "fx.p.smoke", (bx, by, BRAZIER_TOP + 14), rate=0.7, speed=10, scale=0.9, tint=0xE8E2D8, alpha=0.35,
           life=2600)
    ga = pt.g(K["roof"], outline=0.5)
    for x, y in ((196, 56), (207, 60), (218, 54)):
        ga.lathe([(0.2, 0), (2.2, 0.4), (4.4, 4), (4.6, 7), (2.4, 12), (1.6, 13.6), (2.2, 15), (0.2, 15.2)], (x, y, 42),
                 (x, y, 57.2), segs=12)
    # rocks on the bank
    gr = pt.g(K["rock"], outline=0.5)
    for i in range(14):
        x = rnd.uniform(-240, 1440)
        rock(gr, (x, rnd.uniform(30, 50), 34), (rnd.uniform(8, 14), 8, rnd.uniform(6, 10)), seed=950 + i, jag=0.18)
    pt.flush(st)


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
          "sunAt": [300, -510, 40], "clouds": 0.8}
AH_FAR_E = math.radians(8.0)
AH_MID_E = math.radians(12.0)
AH_SEA_Z = 58.0
AH_LIGHT = (792.0, 300.0, 196.0)      # the lighthouse's fire basket (far)
AH_SAIL_Y = -104.0                    # the sailing galley's waterline (far, screen lu)
AH_MOORED = ((540.0, 150.0), (900.0, 156.0))


def _scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def ah_back(st, P):
    """Distant islands peeking over the horizon (low under the moons' place, x 820-980)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    gi = pt.g(hz(0x9C9C98, 0.3), outline=0.0)
    for x, rx, h, seed in ((-140, 170, 84, 1), (140, 120, 60, 2), (560, 150, 70, 3), (1180, 200, 96, 4), (1430, 130, 64, 5), (900, 70, 30, 6)):
        rock(gi, (x, 1500, AH_SEA_Z), (rx, 60, h), seed=seed, jag=0.08, p=2.2)
    pt.flush(st)


def ah_far(st, P):
    pt = Parts()
    rnd = random.Random(17)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # 1. the sea to the horizon, with pale wave crests
    box(pt.g(AH["sea"], finish="gloss", outline=0.0), (600, 760, AH_SEA_Z - 6), (1100, 580, 6), p=6, cuts=2)
    gw = pt.g(AH["sea_hi"], outline=0.0, highlight=False)
    for i in range(52):
        x = rnd.uniform(-260, 1460)
        y = rnd.uniform(200, 1100)
        L = rnd.uniform(8, 20) * (1.0 - (y - 200) / 1800)
        gw.capsule((x - L, y, AH_SEA_Z + 0.4), (x + L, y, AH_SEA_Z + 0.4), 0.9, 0.9)
    # 2. the headland (job 6): one limestone mass that rises from the sea in a cliff on its right and slopes down to the
    # left, its foot widening into the water, the surf at the foot; the town clings to the slope (it was five ledges
    # stacked like pillows, the town a cone of dice)
    gl, gl2 = pt.g(AH["lime"], outline=0.4), pt.g(AH["lime_dk"], outline=0.4)
    rock(gl2, (430, 372, AH_SEA_Z - 6), (300, 74, 26), seed=19, jag=0.1, p=2.2)                # the foot in the sea
    rock(gl, (470, 380, AH_SEA_Z + 40), (230, 62, 96), seed=20, jag=0.08, p=2.4)               # the slope and its crown
    rock(gl, (600, 378, AH_SEA_Z + 70), (92, 52, 92), seed=21, jag=0.12, p=3.2)                # the cliff on the right
    rock(gl2, (650, 352, AH_SEA_Z + 30), (52, 26, 44), seed=22, jag=0.18, p=2.6)               # a buttress at its foot
    G = kit.Ground(gl, gl2)
    gfo = pt.g(AH["sea_hi"], outline=0.0, highlight=False)
    x = 140.0
    while x < 720:
        L = rnd.uniform(10, 22)
        gfo.capsule((x, 300 + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), (x + L, 300 + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), 1.5, 1.1)
        x += L + rnd.uniform(6, 28)
    # 3. the town: flat-roofed whitewashed blocks of their own widths and heights in rows along the slope, each on the
    # ground under it with a footing, parapets and a few barrel vaults, doors to one side and windows off their line, one
    # yaw for the town; a shrine of the age at the crown (job 6: in place of a chapel of the Christian era)
    lights = []
    gtr = pt.g(AH["white2"], outline=0.4)
    gvault = pt.g(AH["white"], outline=0.4)
    trnd = random.Random(331)
    for r, (y, x0, x1) in enumerate(((318, 210, 560), (338, 240, 600), (358, 280, 590), (378, 330, 560))):
        x = x0 + trnd.uniform(0, 10)
        i = 0
        while x < x1:
            w = trnd.choice((16.0, 20.0, 24.0, 28.0, 34.0))
            h = trnd.choice((12.0, 15.0, 18.0, 22.0))
            fz = kit.footprint_z(G, x + w / 2, y, w, 14, -4.0)
            if fz is None or fz[1] < AH_SEA_Z + 10:
                x += w + trnd.uniform(2, 8)
                continue
            if fz[0] - fz[1] > 0.6:
                box(pt.g(AH["lime_dk"], outline=0.4), (x + w / 2, y, (fz[0] + fz[1]) / 2), (w / 2 + 0.3, 7.4, (fz[0] - fz[1]) / 2 + 0.8), p=8,
                    rot=(0, 0, -4), cuts=1)
            p_ = kit.cube_house(pt, x + w / 2, y, fz[0], w, h, 14, yaw=-4.0, wall=AH["white"] if (i + r) % 3 else AH["white2"], dark=AH["door"],
                                windows=1 if w < 24 else 2, door=(i + r) % 3 != 1, seed=r * 17 + i)
            lights.append(p_)
            top = fz[0] + h
            if (i + r) % 5 == 2 and w >= 24:       # a barrel vault over a storeroom
                gvault.lathe([(w * 0.42 * math.cos(math.pi / 2 * k / 6), w * 0.42 * math.sin(math.pi / 2 * k / 6)) for k in range(7)],
                             (x + w / 2, y - 7, top + 1.6), (x + w / 2, y + 7, top + 1.6), segs=16, squash=(1.0, 0.6))
            elif (i + r) % 4 == 1:                  # a parapet round a roof terrace
                gtr.capsule((x + w / 2 - w * 0.42, y - 6.6, top + 2.6), (x + w / 2 + w * 0.42, y - 6.6, top + 2.6), 0.8)
            x += w + (trnd.uniform(6, 14) if trnd.random() < 0.25 else trnd.uniform(0, 2))
            i += 1
    for p_ in lights[::3]:
        st.light(p_, 4)
    # the shrine at the crown: a small temple on its platform
    cz, _ = kit.footprint_z(G, 520, 400, 60, 28)
    kit.temple(pt, 520, 400, cz - 2, 60, 28, 46, 4, yaw=-4, stone=AH["white"], roof=AH["terracotta"], trim=AH["lime"], dark=AH["dark"])
    st.light((520, 384, cz + 18), 5)
    # cypresses and olive scrub on the headland's flanks
    gc, gt = pt.g(AH["cypress"], outline=0.4), pt.g(AH["trunk"], outline=0.0)
    for x, y in ((236, 330), (250, 336), (586, 404), (470, 402), (420, 398)):
        z = G.z(x, y)
        if z is not None:
            kit.cypress(gc, gt, x, y, rnd.uniform(38, 50), 5.4, seed=int(x), z=z - 1)
    go = pt.g(AH["olive"], outline=0.3)
    for i, (x, y) in enumerate(kit.scatter(180, 700, 330, 410, 16, seed=60, clusters=4, gap=10)):
        z = G.z(x, y)
        if z is not None and z > AH_SEA_Z + 12:
            kit.round_bush(go, x, y, rnd.uniform(4, 7), seed=60 + i, z=z - 2)
    # 4. the lighthouse on its islet: a tapered stone tower, a gallery, the fire basket
    lx, ly, lz = AH_LIGHT
    rock(gl2, (lx, ly + 8, AH_SEA_Z + 10), (56, 34, 26), seed=81, jag=0.2)
    rock(gl, (lx - 34, ly, AH_SEA_Z + 4), (26, 20, 14), seed=82, jag=0.25)
    gt2 = pt.g(AH["white2"], outline=0.5)
    cyl(gt2, (lx, ly, AH_SEA_Z + 24), (lx, ly, lz - 18), 13, 9, bevel=1.0, segs=20)
    for t in (0.35, 0.7):
        z = AH_SEA_Z + 24 + (lz - 18 - AH_SEA_Z - 24) * t
        cyl(pt.g(AH["lime_dk"], outline=0.0), (lx, ly, z), (lx, ly, z + 3), 13 - 4 * t + 0.5, bevel=0.3, segs=20)
    cyl(pt.g(AH["lime"], outline=0.4), (lx, ly, lz - 18), (lx, ly, lz - 14), 13, bevel=0.6, segs=20)
    gb = pt.g(AH["bronze"], finish="bronze", outline=0.5)
    gb.lathe([(0.2, 0), (6.5, 0.6), (9.0, 6), (9.4, 8), (0.2, 8.2)], (lx, ly, lz - 14), (lx, ly, lz - 5.8), segs=16)
    box(pt.g(AH["dark"], outline=0.0, highlight=False), (lx, ly - 11.5, AH_SEA_Z + 40), (2.4, 0.6, 4), p=4, cuts=1)
    st.light((lx, ly, lz + 2), 12)
    st.amb("emit", "fx.p.smoke", (lx, ly, lz + 14), rate=0.6, speed=9, scale=1.0, tint=0xE8E4DA, alpha=0.35, life=2800)
    # 5. a second island on the right with a small temple and houses
    gi, gi2 = pt.g(hz(AH["rock"], 0.12), outline=0.3), pt.g(hz(AH["lime_dk"], 0.14), outline=0.3)
    rock(gi2, (1200, 430, AH_SEA_Z - 4), (250, 64, 22), seed=90, jag=0.1, p=2.2)              # (job 6: its foot widening into the sea)
    rock(gi, (1180, 430, AH_SEA_Z + 26), (176, 48, 74), seed=91, jag=0.1, p=2.4)
    rock(gi, (1380, 448, AH_SEA_Z + 12), (110, 40, 46), seed=92, jag=0.12, p=2.4)
    Gi = kit.Ground(gi, gi2)
    x = 980.0
    while x < 1460:
        L = rnd.uniform(10, 20)
        gfo.capsule((x, 368 + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), (x + L, 368 + rnd.uniform(-3, 3), AH_SEA_Z + 0.9), 1.3, 1.0)
        x += L + rnd.uniform(8, 30)
    tz, _ = kit.footprint_z(Gi, 1170, 436, 70, 30)
    kit.temple(pt, 1170, 436, tz - 2, 70, 30, 48, 4, yaw=8, stone=AH["white"], roof=AH["terracotta"], trim=AH["lime"], dark=AH["dark"])
    for i, (x, y) in enumerate(((1080, 412), (1106, 412), (1252, 418), (1280, 418), (1306, 418))):
        fz = kit.footprint_z(Gi, x, y, 18, 12, 8.0)
        if fz is not None:
            kit.cube_house(pt, x, y, fz[0], 18, 13, 12, yaw=8.0, wall=AH["white"], dark=AH["door"], seed=90 + i)
    pt.flush(st)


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
    gl = pt.g(AH["lime_dk"], outline=0.3)
    for x, rx in ((-200, 140), (1360, 160)):
        rock(gl, (x, 120, 30), (rx, 70, 44), seed=int(x) % 97, jag=0.1, p=2.4)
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
    go, got = pt.g(AH["olive"], outline=0.5), pt.g(AH["trunk"], outline=0.4)
    for i, x in enumerate((-60, 1180, 1440)):
        kit.olive(go, got, x, 96, 2.0, seed=700 + i, z=44)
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
    gst = pt.g(mixc(AH["bronze"], 0x5F9484, 0.7), finish="bronze", outline=0.5)
    s_ = 1.5
    b0 = 90.0
    gst.capsule((824, 78, b0), (824, 78, b0 + 16 * s_), 3.0 * s_, 3.6 * s_)
    gst.capsule((836, 78, b0), (834, 78, b0 + 16 * s_), 3.0 * s_, 3.6 * s_)
    gst.blob((830, 78, b0 + 26 * s_), (7.6 * s_, 5 * s_, 11 * s_), p=2.4)
    gst.sphere((830, 77, b0 + 42 * s_), 5.2 * s_)
    gst.capsule((830 + 8 * s_, 78, b0 + 32 * s_), (830 + 20 * s_, 76, b0 + 54 * s_), 2.0 * s_, 1.6 * s_)
    gst.lathe([(0.01, 0), (2.4 * s_, 0), (0.01, 10 * s_)], (830 + 21 * s_, 76, b0 + 55 * s_), (830 + 23 * s_, 76, b0 + 65 * s_), segs=8)
    gst.capsule((830 - 8 * s_, 78, b0 + 32 * s_), (830 - 14 * s_, 76, b0 + 18 * s_), 2.0 * s_, 1.8 * s_)
    gst.lathe([(0.01, 0), (10 * s_, 1), (10.4 * s_, 2.4), (0.01, 3)], (830 - 16 * s_, 72, b0 + 18 * s_), (830 - 17 * s_, 66, b0 + 19 * s_), segs=16)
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
SB_SKY = {"top": "#A8B0B0", "bottom": "#EEDDBC", "horizon": "#F2E4C8", "cloudTint": "#F6EEDC", "celestial": "sun",
          "sunAt": [240, -520, 44], "clouds": 0.5, "smog": 0.16}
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


def _smoke_plume(pt, x, y, z, H, lean, seed=0):
    """A smoke column painted into the strip: sooty and narrow at its foot, widening and paling as it rises and leans
    with the wind, its edge broken by puffs of their own sizes (job 6: in place of a string of equal balls; the moving
    smoke is an emitter at its foot)."""
    rnd = random.Random(seed)
    gs = [pt.g(SB["smoke_dk"], outline=0.0), pt.g(SB["smoke"], outline=0.0), pt.g(SB["smoke_lt"], outline=0.0)]
    t = 0.0
    while t < 1.0:
        r = 4.0 + 26.0 * t ** 1.25
        cx = x + lean * H * t ** 1.6
        cz = z + H * t
        g = gs[min(2, int(t * 3.2))]
        g.blob((cx, y, cz), (r * rnd.uniform(0.8, 1.0), r * 0.55, r * rnd.uniform(0.55, 0.7)), p=2.0, cuts=3)
        for j in range(2 + int(t * 3)):
            a = rnd.uniform(0, 2 * math.pi)
            rr = r * rnd.uniform(0.3, 0.6)
            g.blob((cx + math.cos(a) * r * 0.7, y + 1.5 + j, cz + math.sin(a) * r * 0.45), (rr, rr * 0.6, rr * rnd.uniform(0.6, 0.9)), p=2.0, cuts=2)
        t += (r * 0.55) / H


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
    # 1. the dusty plain (golden swells) and the low tell the city stands on
    g, g2 = pt.g(SB["plain"], outline=0.0), pt.g(SB["plain_dk"], outline=0.0)
    for i in range(12):
        x = -300 + i * 160 + rnd.uniform(-20, 20)
        kit.hill(g if i % 2 else g2, x, 620, -10, rnd.uniform(150, 190), 90, rnd.uniform(58, 68), seed=10 + i, jag=0.03, p=2.6)
    for i in range(14):
        x = -300 + i * 130 + rnd.uniform(-20, 20)
        kit.hill(g2 if i % 2 else g, x, 360, -10, rnd.uniform(110, 150), 80, zg + 6 + rnd.uniform(-2, 2), seed=40 + i, jag=0.03, p=2.8)
    # the tell: three terraces of packed earth and retaining walls stepping up behind the front wall
    gt, gt2 = pt.g(SB["brick_dk"], outline=0.3), pt.g(SB["plain_dk"], outline=0.2)
    terraces = ((480, 640, 250, 70, 40, 90), (530, 650, 200, 60, 90, 112), (590, 652, 140, 46, 112, 128))   # y0, y1, half width, -, z0, z1
    for (y0, y1, hw, _, z0, z1) in terraces:
        box(gt, (560, (y0 + y1) / 2, (z0 + z1) / 2), (hw, (y1 - y0) / 2, (z1 - z0) / 2), p=8, cuts=2, taper=(1.0, 0.97))
        box(gt2, (560, (y0 + y1) / 2, z1 + 0.6), (hw - 2, (y1 - y0) / 2 - 2, 0.8), p=8, cuts=1)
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
                w, d, h = rnd.uniform(14, 24), rnd.uniform(12, 16), rnd.uniform(12, 20)
                if abs(x - 560) > 70 or row == 0 or z0 > 70:
                    hx_ = x + w / 2
                    _ = rnd.uniform(-4, 4)       # (job 6: square to the terrace; the draw keeps the scene's other numbers)
                    box((gh2, gh, gh3, gh2, gh4)[k % 5], (hx_, yy, z1 + h / 2), (w / 2, d / 2, h / 2), p=8, cuts=1)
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
                x += w + rnd.uniform(1, 4)
    gcy, gtk = pt.g(SB["cypress"], outline=0.3), pt.g(SB["wood_dk"], outline=0.0)
    for (x, y, z, h) in ((372, 520, 90, 30), (388, 526, 90, 24), (476, 560, 112, 28), (664, 556, 112, 30), (742, 518, 90, 26), (756, 524, 90, 32)):
        kit.cypress(gcy, gtk, x, y, h, h * 0.17, seed=int(x), z=z)
    cx, cy, cz = 560.0, 640.0, 128.0
    gs, gs2 = pt.g(SB["stone"], outline=0.5), pt.g(SB["stone_dk"], outline=0.4)
    box(gs2, (cx, cy, cz + 6), (86, 30, 8), p=8, cuts=2, taper=(1.0, 0.95))
    box(gs, (cx, cy + 6, cz + 30), (44, 18, 18), p=8, cuts=2)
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
    for (x, y, z, H, lean) in ((452, 548, 112, 150, 0.42), (704, 540, 112, 128, 0.5)):
        for dx in (-9, 8):
            box(gch, (x + dx, y, z + 7), (7, 6, 7), p=8, cuts=1, rot=(0, 0, dx))
        gfi.blob((x, y - 6.4, z + 9), (4.6, 0.8, 2.6), p=2.4, cuts=2)
        st.light((x, y - 8, z + 10), 4)
        _smoke_plume(pt, x, y + 4, z + 12, H, lean, seed=int(x))
        st.amb("emit", "fx.p.smoke", (x, y - 4, z + 16), rate=0.9, speed=14, scale=1.8, tint=0x5E5650, alpha=0.6, life=4200)
    # 3. the front wall (battered mud brick on a stone footing) with its towers and the great gate
    x0, x1, wy, wh = SB_WALL
    gw, gw2, gtp = pt.g(SB["brick"], outline=0.6), pt.g(SB["stone"], outline=0.5), pt.g(SB["brick_lt"], outline=0.4)
    gcs = pt.g(SB["brick_dk"], outline=0.0, highlight=False)
    for (ax, bx) in ((x0, SB_GATE - 30), (SB_GATE + 30, x1)):
        L = bx - ax
        box(gw, ((ax + bx) / 2, wy, zg + wh / 2), (L / 2, 8, wh / 2), p=8, cuts=2, taper=(1.0, 0.9))
        box(gw2, ((ax + bx) / 2, wy, zg + 6), (L / 2 + 1, 9.5, 6), p=8, cuts=1)
        for zz in (zg + 22, zg + 40):
            box(gcs, ((ax + bx) / 2, wy - 7.6 + (zz - zg) * 0.05, zz), (L / 2 - 1, 0.6, 0.7), p=6, cuts=1)
        n = int(L / 8)
        for k in range(n):
            box(gtp, (ax + 4 + k * L / n, wy - 6, zg + wh + 2.4), (2.4, 1.6, 2.6), p=8, cuts=1)
        for k in range(int(L / 26)):
            sx_ = ax + 13 + k * 26
            gd.slab([(sx_ - 0.9, zg + wh - 12), (sx_ + 0.9, zg + wh - 12), (sx_ + 0.9, zg + wh - 5), (sx_ - 0.9, zg + wh - 5)], wy - 8.4, 0.6)
    tops = []
    for x in (420, 650, 730):
        tops.append(_sb_tower(pt, gw, gtp, x, wy - 2, zg, 28, 24, wh + 18))
    for x in (x0 - 4, x1 + 4):          # (job 6: the corner towers that end the front wall, bigger, square to it)
        tops.append(_sb_tower(pt, gw, gtp, x, wy + 4, zg, 40, 36, wh + 28))
    gate_tops = [_sb_tower(pt, gw, gtp, SB_GATE + sx, wy - 4, zg, 34, 28, wh + 30) for sx in (-30, 30)]
    # the gateway: a dark opening under a great lintel with the lion relief above it, bronze-studded doors ajar
    gd.slab([(SB_GATE - 14, zg), (SB_GATE + 14, zg), (SB_GATE + 12, zg + 40), (SB_GATE - 12, zg + 40)], wy - 9, 1.0)
    box(gw2, (SB_GATE, wy - 9, zg + 43), (18, 2.4, 3.2), p=8, cuts=1)
    pt.g(SB["brick_lt"], outline=0.3).slab([(SB_GATE - 12, zg + 46.5), (SB_GATE + 12, zg + 46.5), (SB_GATE, zg + 60)], wy - 9.4, 1.2)
    gdoor = pt.g(SB["wood_dk"], outline=0.3)
    gdoor.slab([(SB_GATE - 12, zg), (SB_GATE - 4, zg), (SB_GATE - 5, zg + 38), (SB_GATE - 12, zg + 38)], wy - 10.6, 1.2, rot=(0, 0, -24),
               origin=(SB_GATE - 12, wy - 10, 0))
    gbz = pt.g(SB["bronze"], outline=0.0, highlight=False)
    for k in range(4):
        gbz.sphere((SB_GATE - 9.6, wy - 13.2, zg + 8 + k * 8), 0.9)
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
        gl.capsule((380 + sx, wy - 30, zg), (380 + sx, wy - 10, zg + wh + 2), 0.9)
    for k in range(9):
        z = zg + 6 + k * 6
        t = (z - zg) / (wh + 2)
        gl.capsule((376, wy - 30 + 20 * t, z), (384, wy - 30 + 20 * t, z), 0.6)
    _siege_tower(pt, 690.0, wy - 34, zg, 104.0)
    st.mark("gate", "landmark", (SB_GATE - 48, wy - 30, zg), (SB_GATE + 48, wy, zg + wh + 30))       # (job 6: the HUD fit guard)
    # 4. the besiegers' far tents (the wooden horse stands in the camp, on the mid strip)
    gc, gc2 = pt.g(SB["canvas"], outline=0.3), pt.g(SB["canvas_dk"], outline=0.2)
    for k in range(18):
        x = rnd.choice((rnd.uniform(-260, 160), rnd.uniform(900, 1460)))
        y = rnd.uniform(400, 440)
        w = rnd.uniform(9, 14)
        (gc if k % 2 else gc2).slab([(x - w, zg), (x + w, zg), (x, zg + w * 0.9)], y, w * 1.4)
    # olive groves in rows on the plain either side of the city
    # (job 6: the groves before the city are felled, stumps and trunks left by the besiegers' axes; living olives stand
    # only on the far slopes, in loose rows along them with gaps; four rows of one tree stood on the plain before)
    golv, golv2, gtk2 = pt.g(mixc(SB["olive"], SB["cypress"], 0.35), outline=0.3), pt.g(SB["olive"], outline=0.3), pt.g(SB["wood_dk"], outline=0.2)
    for i, (sx_, sy_) in enumerate(kit.scatter(-250, 140, 470, 540, 14, seed=901, clusters=3, gap=12) + kit.scatter(880, 1300, 470, 540, 14, seed=902,
                                                                                                                   clusters=3, gap=12)):
        cyl(gtk2, (sx_, sy_, zg - 1), (sx_, sy_, zg + rnd.uniform(2.5, 5)), rnd.uniform(1.6, 2.4), bevel=0.4, segs=8)
    for (fx_, fy_, a_) in ((40, 490, 0.3), (980, 506, -0.4), (1150, 496, 0.2)):
        gtk2.capsule((fx_, fy_, zg + 1.4), (fx_ + 30 * math.cos(a_), fy_ + 10 * math.sin(a_), zg + 1.6), 1.8, 1.2)
    Gf = kit.Ground(g, g2)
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
    # the bank: dusty grass with trampled earth
    g, g2 = pt.g(SB["plain"], outline=0.0), pt.g(SB["dust"], outline=0.0)
    for i in range(15):
        x = -300 + i * 130
        rock(g if i % 2 else g2, (x, 80, 8), (96, 60, 40 + rnd.uniform(0, 10)), seed=i, jag=0.05, p=2.4)
    # the siege camp: ridge tents seen three-quarter in loose rows (canvas, hide), the command pavilion
    gc, gc2, gcd = pt.g(SB["canvas"], outline=0.5), pt.g(SB["canvas_dk"], outline=0.5), pt.g(SB["dark"], outline=0.0, highlight=False)
    gch = pt.g(SB["hide"], outline=0.5)
    lights = []
    # (job 5, T-R3: three builds in clusters with lanes between them, in place of thirteen ridge tents in loose rows: ridge
    # tents of three sizes, round bell tents on a short wall, lean-to shelters on poles)
    gpo_ = pt.g(SB["wood_dk"], outline=0.3)
    for k, (x, y, w, d, h, yaw) in enumerate(((-196, 112, 46, 72, 46, 32), (-110, 128, 30, 48, 28, -28), (440, 112, 40, 64, 40, -30),
                                             (1150, 110, 48, 74, 48, -30), (1262, 124, 32, 50, 30, 28))):
        g = (gc, gc2, gch)[k % 3]
        door = _ridge_tent(g, gcd, gpo_, x, y, 40, w, d, h, yaw)
        if k % 2 == 0:
            lights.append(door)
    for k, (x, y, r, h) in enumerate(((-30, 110, 22, 52), (520, 128, 18, 44), (1330, 104, 24, 56), (1210, 136, 16, 40))):
        g = (gc2, gc, gch, gc)[k]
        cyl(g, (x, y, 40), (x, y, 50), r, bevel=0.6, segs=20)
        g.lathe([(0.01, 0), (r + 1.4, 0), (r * 0.5, h * 0.42), (1.2, h * 0.8), (0.01, h * 0.82)], (x, y, 50), (x, y, 50 + h * 0.82), segs=20)
        gcd.slab([(x - r * 0.25, 40), (x + r * 0.25, 40), (x + r * 0.2, 52), (x - r * 0.2, 52)], y - r - 0.6, 0.6)
        gpo_.capsule((x, y, 50 + h * 0.78), (x, y, 50 + h * 0.98), 0.9)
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
    # a battering ram in its shed (x 340): six wheels, a hide-covered gable roof, the bronze-capped ram log (job 5: nearer and a third bigger, the near piece)
    def _ram(tp):
        rx_, ry_, yaw_ = 356.0, 72.0, -32.0
        sn, cs = math.sin(math.radians(yaw_)), math.cos(math.radians(yaw_))
        at = lambda lx, ly, z: (rx_ + lx * cs - ly * sn, ry_ + lx * sn + ly * cs, z)  # noqa: E731
        gwr, gdk = tp.g(SB["wood_dk"], outline=0.5), tp.g(SB["dark"], outline=0.4)
        for ly in (-22, 0, 22):
            for lx in (-15, 15):
                a_, b_ = at(lx, ly, 45), at(lx * 1.13, ly, 45)
                cyl(gdk, a_, b_, 5.0, bevel=0.5, segs=12)
        box(gwr, (rx_, ry_, 52), (14, 30, 2.4), p=6, cuts=1, rot=(0, 0, yaw_))
        for ly in (-26, 26):
            for lx in (-12, 12):
                gwr.capsule(at(lx, ly, 52), at(lx, ly, 70), 1.1)
        kit.gable_roof(tp.g(SB["hide"], outline=0.5), rx_, ry_, 70, 34, 60, 20, oh=2.0, yaw=yaw_, along_x=False)
        gwr.capsule(at(0, -40, 61), at(0, 28, 61), 3.4)
        tp.g(SB["bronze"], outline=0.4).lathe([(0.01, 0), (4.6, 0), (4.0, 5), (0.01, 7)], at(0, -40, 61), at(0, -47, 61), segs=12)

    kit.scaled(pt, 1.32, (356.0, 72.0, 40.0), _ram)
    # the wooden horse (the signature) on its wheeled platform in the camp, beside the ram's shed: on the mid strip with
    # the shed, so the HUD fit (which scales the far strip on a phone) never slides one behind the other
    hx, hy = SB_HORSE
    fauna.wooden_horse(size=1.45)(kit.StaticRig(pt, (hx, hy, 40.0)))
    # (job 6) the HUD fit guard's near pieces, composed beside the city's gate
    st.mark("wooden horse", "near", (hx - 64, hy - 20, 40), (hx + 64, hy + 20, 190))
    st.mark("ram shed", "near", (296, 50, 40), (416, 95, 106))
    st.mark("chariot", "near", (424, 62, 38), (536, 84, 92))
    # shield racks, spear stacks, amphorae, a parked chariot
    for (x, y) in ((-20, 70), (616, 74), (700, 72), (1380, 70)):
        _shield_rack(pt, x, y, 40)
    gw = pt.g(SB["wood"], outline=0.3)
    for (x, y) in ((236, 64), (560, 62), (1060, 64)):
        for k in range(6):
            a = 2 * math.pi * k / 6
            gw.capsule((x + math.cos(a) * 6, y + math.sin(a) * 3, 40), (x, y, 78), 0.45)
    gam = pt.g(SB["brick_lt"], outline=0.4)
    for (x, y) in ((300, 60), (312, 64), (306, 52), (860, 58), (872, 62)):
        gam.lathe([(0.01, 0), (2.6, 0.6), (4.6, 5), (4.0, 11), (1.6, 14), (1.8, 17), (0.01, 17.4)], (x, y, 40), (x, y, 57.4), segs=12)
    fauna.chariot(size=1.6)(kit.StaticRig(pt, (480, 70, 38), flip=True))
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
                     # (job 5: less haze, the volcano and the limestone keep their colour)
                     look={"far": (0.12, 0.05, 0.12)}),
    "aegean_harbour": Scene("bronze", "aegean_harbour", AH_PAL, ah_far, ah_mid, back=ah_back, sky=AH_SKY, props=ah_props,
                            hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth"),
    "bronze_city_siege": Scene("bronze", "bronze_city_siege", SB_PAL, sb_far, sb_mid, back=sb_back, sky=SB_SKY, props=sb_props,
                               hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.45}, ground="earth",
                               look={"far": (0.13, 0.05, 0.12)}),
}
