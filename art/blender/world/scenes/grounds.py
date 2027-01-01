"""Arena grounds (the lane surface under every age; the arenas own them, not the scenes).

The lane surface (a worn path with ruts, pebbles with cel shading and a clear edge where lane meets
grass) and the front soil under the HUD (tar pools with a raised rim and a glossy highlight, shaded
bones, snow drifts, cobbles and a moat, planks and sea, craters, neon deck, orbital deck, the basalt moon's
fissures and column stubs), with a soft darker front lip. Grounds are flat emissive planes (the toon rim light would
tint a grazing plane) with shaded props on top. Moved here unchanged from backdrop.py.

Output: public/art/ground/<arena>.webp
"""
import math
import os
import random
import shutil

import numpy as np

from ageborn_art import sheet
from ageborn_art.geometry import Geo

from world.scenes.common import FRAMES, REPO, WIDTH, X0, Stage, box, dk, hx, lt, mixc, rock, save_webp

ARENAS = ["tar_pits", "frostfang", "kingsmoat", "powder_bay", "iron_front", "neon_harbor", "orbital_ring", "chrono_rift"]


# -- grounds ------------------------------------------------------------------------------------
GROUNDS = {
    "tar_pits": dict(top=0x8A7A62, path=0x9A8A70, rut=0x77684F, grass=0x7E8350, face=0x6B5B48, deep=0x4E4236),
    "frostfang": dict(top=0xE2E8EE, path=0xD2DAE2, rut=0xB8C4CF, grass=0xC8D6E0, face=0xB8C4CF, deep=0x8C98A6),
    "kingsmoat": dict(top=0x86906A, path=0x9C9478, rut=0x7C745E, grass=0x6E8A4E, face=0x6C6252, deep=0x4F4A42),
    "powder_bay": dict(top=0xD4C49E, path=0xDCCDA8, rut=0xBCAA84, grass=0x9AA070, face=0xB49E78, deep=0x8C7A5C),
    "iron_front": dict(top=0x7A7060, path=0x857A68, rut=0x655C4E, grass=0x6E6E4E, face=0x5C5448, deep=0x433D36),
    "neon_harbor": dict(top=0x5A5E6A, path=0x646874, rut=0x4A4E58, grass=0x40434E, face=0x40434E, deep=0x2C2E36),
    # (item 55 audit 2, art-5: Nebula Shipyard, the deck's one scene, is a hangar under sodium light) warm greys
    "orbital_ring": dict(top=0xBCB4A8, path=0xC8BFB2, rut=0xA49C90, grass=0xA09888, face=0x9C9486, deep=0x26232A),
    "chrono_rift": dict(top=0x6A5A86, path=0x7A6A94, rut=0x584A72, grass=0x5A4C78, face=0x4C4064, deep=0x2E2640),
    # item 55 audit 2, art-1: the grounds the ages own that no arena ground suited (`src/visuals/ageGround.ts`)
    "stone_trail": dict(top=0x8C7C5E, path=0x9C8C6C, rut=0x786A4E, grass=0x76884A, face=0x6E5E46, deep=0x4E4234),
    "bronze_road": dict(top=0xC6B088, path=0xD2BE96, rut=0xAE9870, grass=0x9C9C62, face=0xA88C66, deep=0x7C664A),
    "desert_apron": dict(top=0xB4AE9E, path=0xBEB8A8, rut=0xA29C8C, grass=0xC8B48C, face=0xC2AC84, deep=0x947E5C),
    "future_promenade": dict(top=0xBCC0C2, path=0xC6CACC, rut=0xA8AEB2, grass=0x7A946A, face=0x76925E, deep=0x56724E),
}

# the lane's surface: a worn soil path (the default), the orbital deck, or paved slabs (art-1)
LANE_STYLE = {"orbital_ring": "deck", "desert_apron": "slab", "future_promenade": "slab"}
# the grounds the ages own (`src/visuals/ageGround.ts` GROUNDS); the arena ids stay for their verge strips
AGE_GROUNDS = ["stone_trail", "bronze_road", "kingsmoat", "powder_bay", "iron_front", "neon_harbor", "desert_apron",
               "future_promenade", "orbital_ring", "chrono_rift"]


def dpt(sy, e=16.0):
    """Depth of a ground point that shows at screen y `sy` (lu, down)."""
    return -sy / math.sin(math.radians(e))


def ground_scene(st, arena):
    G = GROUNDS[arena]
    rnd = random.Random(sum(map(ord, arena)))
    xa, xb = X0 - 140, X0 + WIDTH + 140
    # the terrain: the back grass edge, the lane path, the lip, the front soil
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(-33), -2), ((xb - xa) / 2, dpt(-40) - dpt(-26) + 30, 2), p=6)
    st.part(g, None, glow=hx(G["grass"]))
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(-27) + dpt(29)) / 2, -1), ((xb - xa) / 2, (dpt(-27) - dpt(29)) / 2, 1), p=8)
    st.part(g, None, glow=hx(G["top"]))
    style = LANE_STYLE.get(arena, "soil")
    # worn centre and wheel ruts
    if style == "slab":
        slab_lane(st, G, arena, xa, xb)
    elif arena == "orbital_ring":
        # (job 6: on the paved deck the worn centre's pale blotches read as clouds and the ruts' rows of dark ovals as holes)
        # traffic scuffs along the lane instead: long faint streaks a shade under the plates
        g = Geo()
        for i in range(30):
            x = xa + i * 64 + rnd.uniform(-24, 24)
            g.blob((x, dpt(rnd.uniform(-16, 18)), 0.2), (rnd.uniform(36, 90), rnd.uniform(2.6, 4.6), 0.3), p=2.2, cuts=2)
        st.part(g, None, glow=hx(dk(G["top"], 0.035)))
    else:
        g = Geo()
        for i in range(60):
            x = xa + i * 30 + rnd.uniform(-8, 8)
            g.blob((x, dpt(rnd.uniform(-8, 10)), 0.2), (rnd.uniform(18, 34), rnd.uniform(18, 40), 0.3), p=2.2, cuts=2)
        st.part(g, None, glow=hx(G["path"]))
        g = Geo()
        for sy in (-14, 12):
            for i in range(34):
                x = xa + i * 54 + rnd.uniform(-10, 10)
                g.blob((x, dpt(sy + rnd.uniform(-2, 2)), 0.3), (rnd.uniform(18, 30), 6, 0.3), p=2.2, cuts=2)
        st.part(g, None, glow=hx(G["rut"]))
    # the lip: a raised bevel of the path edge, then the front face going down
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(29), -3), ((xb - xa) / 2, 8, 3), p=4)
    st.part(g, dk(G["top"], 0.12), outline=0.0)
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(33) + dpt(255)) / 2, -8), ((xb - xa) / 2, (dpt(33) - dpt(255)) / 2 + 10, 3), p=8)
    st.part(g, None, glow=hx(G["face"]))
    # soil variation on the front face: lighter and darker patches
    ga, gd = Geo(), Geo()
    for i in range(70):
        x = rnd.uniform(xa, xb)
        y = dpt(rnd.uniform(40, 250))
        (ga if i % 2 else gd).blob((x, y, -4.7), (rnd.uniform(40, 110), rnd.uniform(25, 60), 0.3), p=2.0, cuts=2)
    st.part(ga, None, glow=hx(lt(G["face"], 0.05)))
    st.part(gd, None, glow=hx(dk(G["face"], 0.06)))
    # pebbles on the lane, with a cel shade (lumpy rocks)
    # (job 6, REVIEW: grass tufts and loose pebbles on the orbital ring's paved deck belong to a field) the deck's own
    # marks there: plate joints, drains, hatch covers; its worn centre and ruts read as scuffs
    if arena == "orbital_ring":
        deck_marks(st, G, xa, xb)
    elif style == "slab":
        pass
    else:
        # (the coordinator's pebble pass, after REVIEW's shared nit: 110 stones of one size spread evenly read as a
        # sprinkle) stones lie as a worn path has them: in small clusters round a bigger stone, a size spread from grit
        # to fist, a few lone stones between, and few on the walking line down the middle of the lane, where feet and
        # wheels have pushed them to the sides and into the ruts. Their own stream; the shared one is moved on by what
        # the old field drew from it, so the tufts and the arena's decor below stay as they were.
        pr = random.Random(sum(map(ord, arena)) * 7 + 3)
        g, g2 = Geo(), Geo()
        n_ = [0]

        # (REVIEW's optional nit on the pebble pass: here and there a cluster sat on an edge tuft's base, stone and grass
        # one blob at 1x) the tufts' bases, read ahead from a copy of the shared stream just as the tufts below will draw
        # them; a stone that would sit on one moves along the lane clear of it
        tufts = []
        if arena != "chrono_rift":
            ahead = random.Random()
            ahead.setstate(rnd.getstate())
            for _ in range(330):
                ahead.uniform(0, 1)
            for tsy, tn in ((-27, 90), (29, 70)):
                for _ in range(tn):
                    tx = ahead.uniform(xa, xb)
                    ahead.uniform(-1.5, 1.5)
                    for _k in range(3):
                        ahead.uniform(-0.5, 0.5)
                        ahead.uniform(0, 5)
                    tufts.append((tx + 1.6, tsy))

        def stone(x, sy, s, dark):
            # (the near row's blades rise about 10 lu over their bases) a stone among a tuft's blades moves in toward the
            # lane's middle, out of the row
            for tx, tsy in tufts:
                if abs(x - tx) < s * 1.3 + 5:
                    j = 2.5 * ((abs(x) * 0.37) % 1.0)     # not all to one line
                    if tsy > 0 and tsy - 12 < sy < tsy + 2:
                        sy = tsy - 12.5 - j
                    elif tsy < 0 and tsy - 2 < sy < tsy + 5:
                        sy = tsy + 5.5 + j
            rock(g2 if dark else g, (x, dpt(sy), s * 0.4), (s * 1.3, s * 1.1, s * 0.8), seed=n_[0], jag=0.2, p=2.4, cuts=2)
            n_[0] += 1

        def lane_sy():
            while True:                                  # the walking line (|sy - 1| < 7) keeps one stone in four
                sy = pr.uniform(-24, 26)
                if abs(sy - 1) > 7 or pr.random() < 0.25:
                    return sy

        nc = int((xb - xa) / 95)
        for c in range(nc):                              # the clusters
            cx = xa + (c + pr.uniform(0.1, 0.9)) * (xb - xa) / nc
            cy = lane_sy()
            big = pr.uniform(3.4, 5.2)
            stone(cx, cy, big, pr.random() < 0.3)
            for k in range(pr.randint(2, 6)):
                a = pr.uniform(0, 2 * math.pi)
                rr = big * pr.uniform(1.2, 3.0)
                stone(cx + math.cos(a) * rr * 1.5, min(26.0, max(-24.0, cy + math.sin(a) * rr * 0.45)),
                      pr.uniform(1.0, 2.6), pr.random() < 0.35)
        for i in range(nc):                              # the lone stones
            stone(pr.uniform(xa, xb), lane_sy(), pr.uniform(1.6, 3.4), pr.random() < 0.33)
        st.part(g, lt(G["top"], 0.12), outline=0.4)
        st.part(g2, dk(G["top"], 0.15), outline=0.4)
        for _ in range(330):                             # what the old field drew from the shared stream
            rnd.uniform(0, 1)
    # the grass edge where the lane meets the verge (tufts on both edges; the Chrono Rift's basalt moon has basalt chips)
    if arena == "chrono_rift":
        basalt_chips(st, rnd, xa, xb)
    elif arena == "orbital_ring":
        pass
    elif style == "slab":
        slab_edges(st, G, arena, xa, xb)
    else:
        gt = Geo()
        for sy, n in ((-27, 90), (29, 70)):
            for i in range(n):
                x = rnd.uniform(xa, xb)
                y = dpt(sy + rnd.uniform(-1.5, 1.5))
                for k in range(3):
                    a = rnd.uniform(-0.5, 0.5)
                    gt.capsule((x + k * 1.6, y, 0), (x + k * 1.6 + math.sin(a) * 6, y, 7 + rnd.uniform(0, 5)), 0.9, 0.3, segs=5,
                               rings=2)
        st.part(gt, G["grass"] if arena not in ("neon_harbor", "orbital_ring") else lt(G["grass"], 0.2), outline=0.3,
                finish="hair")
    ARENA_DECOR[arena](st, G, rnd, xa, xb)


def decor_tar_pits(st, G, rnd, xa, xb):
    """(job 6, REVIEW: dark ovals with pale raised rims in a row read as manhole covers at phone 1x, and cartoon dog bones
    lay between them) tar seeps as a tar pit has them: flat glossy black pools sunk into the soil, of their own sizes and
    shapes (lobed where two run together), an oily stain soaking the soil round each, no rim; a few slow bubbles; the
    bones of what the tar caught: a great tusk rising out of the largest pool, long bones half sunk. Its own
    random stream for the pools and bones."""
    q = random.Random(5100)
    zf = -4.75                                           # just over the front soil's top
    pools = []
    x = xa + q.uniform(60, 200)
    while x < xb - 60:
        sy = q.uniform(80, 210)
        rx = q.uniform(26, 84) * (0.8 + (sy - 60) / 240)
        pools.append((x, sy, rx))
        x += rx * 2 + q.uniform(150, 460)
    stain, tar, sheen, edge = Geo(), Geo(), Geo(), Geo()
    for i, (px, sy, rx) in enumerate(pools):
        y = dpt(sy)
        for k in range(q.randint(1, 3)):                 # a pool, or two or three run together
            ox = q.uniform(-0.7, 0.7) * rx if k else 0.0
            oy = q.uniform(-6, 6) if k else 0.0
            s_ = rx * (1.0 if k == 0 else q.uniform(0.4, 0.7))
            rock(stain, (px + ox, y + oy, zf), (s_ * 1.3, s_ * 0.8 * 1.3, 0.2), seed=i * 10 + k, jag=0.26, p=2.0, cuts=3)
            rock(edge, (px + ox, y + oy, zf + 0.08), (s_ * 1.06, s_ * 0.8 * 1.08, 0.2), seed=i * 10 + k + 5, jag=0.2, p=2.0, cuts=3)
            rock(tar, (px + ox, y + oy, zf + 0.15), (s_, s_ * 0.8, 0.2), seed=i * 10 + k + 5, jag=0.2, p=2.0, cuts=3)
        sheen.blob((px - rx * 0.3, y + rx * 0.3, zf + 0.3), (rx * 0.2, rx * 0.05, 0.1), p=2.0, cuts=2)
        for b in range(q.randint(0, 2)):                 # a slow bubble
            br = q.uniform(2.2, 4.0)
            tar.blob((px + q.uniform(-0.4, 0.4) * rx, y + q.uniform(-4, 4), zf + 0.3), (br, br * 0.8, br * 0.55), p=2.0, cuts=2)
    # (the in-game captures: at phone 1x the seeps all lay under the frame's foot and the arena read as plain mud) smaller
    # seeps of their own sizes close under the lane's edge, where the phone sees the soil, one or two run together
    rs = random.Random(5102)
    x = xa + rs.uniform(30, 160)
    while x < xb - 30:
        sy = rs.uniform(42, 64)
        rx = rs.uniform(12, 30)
        y = dpt(sy)
        for k in range(rs.randint(1, 2)):
            ox = rs.uniform(-0.8, 0.8) * rx if k else 0.0
            s_ = rx * (1.0 if k == 0 else rs.uniform(0.45, 0.7))
            rock(stain, (x + ox, y, zf), (s_ * 1.35, s_ * 0.8 * 1.35, 0.2), seed=900 + int(x) % 97 + k, jag=0.28, p=2.0, cuts=3)
            rock(edge, (x + ox, y, zf + 0.08), (s_ * 1.07, s_ * 0.8 * 1.09, 0.2), seed=950 + int(x) % 97 + k, jag=0.22, p=2.0, cuts=3)
            rock(tar, (x + ox, y, zf + 0.15), (s_, s_ * 0.8, 0.2), seed=950 + int(x) % 97 + k, jag=0.22, p=2.0, cuts=3)
        sheen.blob((x - rx * 0.25, y + rx * 0.25, zf + 0.3), (rx * 0.18, rx * 0.05, 0.1), p=2.0, cuts=2)
        x += rx * 2 + rs.uniform(170, 420)
    # (REVIEW round 1: the tar mid-grey against the mud, grey puddles or slate) the tar the ground's darkest value, a
    # near-black warm brown, with a thin bright oily edge where it meets the mud and a tight glossy highlight
    st.part(stain, dk(G["face"], 0.22), outline=0.0, highlight=False)
    st.part(edge, 0xA8967E, outline=0.0, highlight=False)
    st.part(tar, 0x0E0A08, outline=0.25, finish="gloss", highlight=False)
    st.part(sheen, 0xE6DED0, outline=0.0, highlight=False)
    gb = Geo()
    big = max(pools, key=lambda p_: p_[2])
    bx, by, br_ = big[0], dpt(big[1]), big[2]
    # (REVIEW round 1: the rib cage read as a fishbone icon; round 2: the small skull dome with its socket and thin
    # tusk read as a tadpole at 1x) no skull: one great tusk tells it, a heavy ivory curve rising steeply out of the
    # largest seep's tar and curling over, its foot still coated black where it leaves the tar, a glossy tar collar
    # round it; the long bones half sunk in the soil
    gtar_, gcol = Geo(), Geo()
    tx, ty, tz = bx + br_ * 0.06, by - 3.0, zf + 0.1    # (l8 at 1:1: clear of the sheen's streak, which ran into its foot)
    rk = lambda k_: 3.3 - 2.6 * k_ / 9                   # noqa: E731  the taper, heavy at the foot, a point at the tip
    prev = (tx, ty, tz)
    for k in range(1, 10):                               # rising at 72 degrees, turning over by 122 degrees
        th = math.radians(72 - 122 * (k - 0.5) / 9)
        nxt = (prev[0] + math.cos(th) * 5.0, prev[1] - 0.25, prev[2] + math.sin(th) * 5.0)
        (gtar_ if k <= 2 else gb).capsule(prev, nxt, rk(k - 1), rk(k))
        prev = nxt
    gcol.blob((tx + 0.6, ty, zf + 0.25), (6.4, 4.8, 1.1), p=2.0, cuts=2)  # the tar collar where the tusk leaves it
    st.part(gcol, 0x0E0A08, outline=0.25, finish="gloss", highlight=False)
    st.part(gtar_, 0x30261E, outline=0.4, finish="gloss")
    for k in range(4):                                   # long bones, half sunk
        lx = xa + q.uniform(0.1, 0.9) * (xb - xa)
        ly = dpt(q.uniform(70, 220))
        a = q.uniform(-0.6, 0.6)
        L = q.uniform(14, 24)
        gb.capsule((lx, ly, zf + 0.6), (lx + math.cos(a) * L, ly + math.sin(a) * L * 0.5, zf + 0.9), 2.2, 1.8)
    st.part(gb, 0xD8CCB2, outline=0.45)
    soil_rocks(st, G, rnd, xa, xb, 50)


def soil_rocks(st, G, rnd, xa, xb, n, color=None, stakes=None):
    g = Geo()
    for i in range(n):
        x = rnd.uniform(xa, xb)
        sy = rnd.uniform(44, 240)
        s = rnd.uniform(2, 6) * (1 + (sy - 30) / 180)
        # (REVIEW's nit on iron_front: a stone just behind a stake showed on its top, a mushroom) `stakes` (base x, top x,
        # height, at screen y 130): a stone that would show on a stake is moved clear of it, the stream unchanged
        for (bx_, tx_, h_) in (stakes or ()):
            if 100 < sy < 134:
                u = max(0.0, min(1.0, (130 - sy - 5) / h_))
                sx_ = bx_ + (tx_ - bx_) * u
                if abs(x - sx_) < s * 1.4 + 2:
                    x = sx_ + math.copysign(s * 1.4 + 4, x - sx_)
        rock(g, (x, dpt(sy), s * 0.3 - 6), (s * 1.3, s * 1.1, s * 0.9), seed=i + 300, jag=0.2, p=2.4, cuts=2)
    st.part(g, color if color is not None else mixc(G["top"], G["face"], 0.4), outline=0.5)


def decor_frostfang(st, G, rnd, xa, xb):
    """(job 6, REVIEW: a row of rounded white lozenges and chevron cracks) the frozen bank: snowdrifts of their own sizes
    in loose groups, each wind-shaped with a long soft tail to the lee, on the blue-grey ice; long cracks wandering across
    the ice with short branches; rocks. Its own random stream for the drifts and cracks."""
    q = random.Random(5200)
    zf = -4.75
    gs, gs2 = Geo(), Geo()
    x = xa + q.uniform(30, 160)
    while x < xb:
        for k in range(q.randint(1, 3)):
            dx = q.uniform(-70, 70) if k else 0.0
            sy = q.uniform(60, 215)
            w = q.uniform(22, 86) * (0.8 + (sy - 60) / 300)
            rock(gs, (x + dx, dpt(sy), zf + 0.3), (w, w * 0.16 + 3, 0.6), seed=int(x + dx), jag=0.24, p=2.0, cuts=3)
            rock(gs2, (x + dx + w * 0.8, dpt(sy + 1.5), zf + 0.2), (w * 0.9, w * 0.1 + 2, 0.4), seed=int(x + dx) + 7, jag=0.3, p=2.0, cuts=3)
        x += q.uniform(190, 480)
    st.part(gs, 0xF2F6FA, outline=0.25)
    st.part(gs2, 0xDDE6EE, outline=0.0, highlight=False)
    g, gp = Geo(), Geo()
    for i in range(6):                                   # the cracks: long, wandering, with short branches
        x = xa + (i + q.uniform(0.1, 0.9)) * (xb - xa) / 6
        sy = q.uniform(70, 200)
        n = q.randint(7, 12)
        prev = (x, dpt(sy), zf + 0.35)
        for k in range(n):
            x += q.uniform(9, 18)
            sy += q.uniform(-7, 7)
            nxt = (x, dpt(sy), zf + 0.35)
            gp.capsule(prev, nxt, 1.5 * (1.0 - 0.5 * k / n), 1.5 * (1.0 - 0.5 * (k + 1) / n))
            g.capsule((prev[0], prev[1], prev[2] + 0.25), (nxt[0], nxt[1], nxt[2] + 0.25), 0.32 * (1.0 - 0.5 * k / n), 0.32 * (1.0 - 0.5 * (k + 1) / n))
            if q.random() < 0.18:                        # a short branch
                bx_ = (x + q.uniform(6, 14), dpt(sy + q.uniform(-10, 10)), zf + 0.35)
                gp.capsule(nxt, bx_, 0.9, 0.4)
                g.capsule((nxt[0], nxt[1], nxt[2] + 0.25), (bx_[0], bx_[1], bx_[2] + 0.25), 0.22, 0.1)
            prev = nxt
    # (REVIEW round 1: thin dark branching lines read as twigs lying on the ice) pale fracture lines, a thin dark core
    st.part(gp, 0xEEF3F8, outline=0.0, highlight=False)
    st.part(g, 0x6E7E92, outline=0.0, highlight=False)
    soil_rocks(st, G, rnd, xa, xb, 30, 0x8C98A6)


def decor_kingsmoat(st, G, rnd, xa, xb):
    """The castle's moat (item 56, in place of 40 identical blue pills and a bare bank): the earthen counterscarp going
    down from the lane, a few old palisade stakes in it at uneven spacing (some leaning, one broken); at the water a
    revetment of rubble stone laid in rough courses, every stone its own size, its wet foot darker with a weed line;
    a culvert arch in it with a dark stain under its mouth, and one stretch where the top courses have fallen into the
    moat; reeds at the wall's foot in clumps, a few lily pads, the water's glints. Its own random stream."""
    q = random.Random(5600)
    q2 = random.Random(5601)     # (item 56 review round 1 nits: the additions draw from their own stream)
    # the earthen bank: turf patches and the stakes of an old palisade
    # (item 56 review round 1 nit: the patches were smooth flat ovals) each patch a clump of tufts of their own sizes,
    # so its edge is broken
    gtf, gtf2 = Geo(), Geo()
    x = xa + q.uniform(0, 60)
    while x < xb:
        w = q.uniform(50, 140)
        sy = q.uniform(36, 60)
        hy = q.uniform(14, 34)
        for j in range(q2.randint(4, 7)):
            t = q2.uniform(0.0, 1.0)
            r = w * q2.uniform(0.12, 0.26)
            (gtf if j % 3 else gtf2).blob((x + w * t, dpt(sy + q2.uniform(-0.3, 0.3) * hy * 0.25), -4.2), (r, hy * q2.uniform(0.35, 0.75), 0.4),
                                          p=q2.uniform(1.6, 2.4), cuts=2)
        x += w + q.uniform(60, 260)
    st.part(gtf, mixc(G["grass"], G["face"], 0.45), outline=0.0, highlight=False)
    st.part(gtf2, mixc(G["grass"], G["face"], 0.6), outline=0.0, highlight=False)
    gs, gsb = Geo(), Geo()
    x = xa + q.uniform(20, 90)
    k = 0
    while x < xb - 20:
        n = q.choice((1, 2, 2, 3))
        for j in range(n):
            sx = x + j * q.uniform(16, 26)
            lean = q.uniform(-2.0, 2.0) if q.random() < 0.7 else q.uniform(-6, 6)
            top = q.uniform(2.0, 6.5) if (k + j) % 5 else q.uniform(-6, -2)      # one in five broken off low
            (gs if (k + j) % 3 else gsb).capsule((sx, dpt(52 + j * 1.5), -30), (sx + lean, dpt(52 + j * 1.5), top), 3.0, 2.4)
        k += 1
        x += q.uniform(150, 420)
    st.part(gs, 0x5E5040, outline=0.5)
    st.part(gsb, 0x4E4236, outline=0.5)
    # (item 56 review round 1 nit: the bank was empty between the stubs) a stake of the old palisade fallen along the
    # bank, its broken end splintered and its butt still muddy; and a path worn down the bank to where the wall fell,
    # where people climb down to the water
    fallen_x = xa + 1420.0
    glg, gle = Geo(), Geo()
    lx0, ly0, lx1, ly1 = xa + 470.0, 42.0, xa + 548.0, 56.0
    glg.capsule((lx0, dpt(ly0), -3.0), (lx1, dpt(ly1), -3.0), 4.4, 3.8, segs=10)
    gle.blob((lx0 - 3.4, dpt(ly0), -3.0), (1.4, 15.0, 4.0), p=2.0, cuts=2)
    for k in range(3):
        a = 0.9 + k * 0.7
        glg.capsule((lx1, dpt(ly1), -3.0), (lx1 + 6 + k * 2, dpt(ly1 + math.cos(a) * 4), -3.0 + math.sin(a) * 2.0), 1.4, 0.4, segs=5)
    st.part(glg, 0x5A4C3C, outline=0.45)
    st.part(gle, 0x8A7A62, outline=0.3, highlight=False)
    gpa = Geo()
    for k in range(40):
        t = k / 39
        sy = 30.0 + t * 60.0
        px = fallen_x - 110.0 + t * 150.0 + 10.0 * math.sin(t * 5.0) + q2.uniform(-2.5, 2.5)
        gpa.blob((px, dpt(sy), -4.05), (q2.uniform(8, 12) * (1.0 - 0.3 * t), q2.uniform(22, 30), 0.3), p=1.8, cuts=2)
    st.part(gpa, mixc(G["path"], G["face"], 0.35), outline=0.0, highlight=False)
    # the revetment: mortar behind, rubble courses of their own heights, every stone its own length
    wall_top, water = 92.0, 150.0
    culvert = xa + 760.0
    fallen = (xa + 1420.0, xa + 1560.0)
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(wall_top) + dpt(water)) / 2, -4.6), ((xb - xa) / 2, (dpt(wall_top) - dpt(water)) / 2, 1.6), p=8)
    st.part(g, 0x4A4238, outline=0.0)
    courses = ((92.0, 104.0, (16, 34), 0x8E8676, 0x847C6E), (105.0, 119.0, (20, 46), 0x867E70, 0x7A7366),
               (120.0, 133.0, (14, 30), 0x7C7466, 0x726B5E), (134.0, 149.0, (22, 44), 0x645E52, 0x5C564C))
    # (item 56 review round 1 nit: every stone had the same pale crescent) a few stones darker, a few green with moss and
    # dull, now and then a long through-stone across two lengths, and a patched repair of smaller paler stones
    patch = (xa + 1090.0, xa + 1170.0)
    gdk, gms, grp = Geo(), Geo(), Geo()
    for ci, (y0, y1, (w0, w1), c_a, c_b) in enumerate(courses):
        ga, gb = Geo(), Geo()
        x = xa - q.uniform(0, w1)
        j = 0
        while x < xb:
            w = q.uniform(w0, w1)
            roll = q2.random()
            if ci in (1, 2) and roll < 0.05:
                w = q2.uniform(64, 84)
            cx = x + w / 2
            if 0 < ci < 3 and patch[0] < cx < patch[1]:
                for ry in ((y0, (y0 + y1) / 2 - 0.5), ((y0 + y1) / 2 + 0.5, y1)):   # the repair: two thin courses of
                    px = x + q2.uniform(-6, 0)                                      # smaller stones, paler and newer
                    while px < x + w - 4:
                        sw = q2.uniform(10, 19)
                        grp.blob((px + sw / 2, (dpt(ry[0]) + dpt(ry[1])) / 2, -3.4), (sw / 2 - 0.8, (dpt(ry[0]) - dpt(ry[1])) / 2 - 0.6, 1.0),
                                 p=q2.uniform(9.0, 14.0), cuts=1)
                        px += sw + q2.uniform(1.0, 2.0)
                x += w + 1.6
                j += 1
                continue
            if ci < 2 and fallen[0] < cx < fallen[1]:
                x += w + 1.6
                continue
            if abs(cx - culvert) < 30 and ci > 0:
                x += w + 1.6
                continue
            hy0 = y0 + q.uniform(0, 1.6)
            hy1 = y1 - q.uniform(0, 1.6)
            tgt = (ga if (j * 5 + ci) % 3 else gb)
            if 0.05 <= roll < 0.12:
                tgt = gdk
            elif 0.12 <= roll < 0.19 or (ci == 3 and roll < 0.3):
                tgt = gms
            tgt.blob((cx, (dpt(hy0) + dpt(hy1)) / 2, -3.4 + q.uniform(-0.15, 0.15)),
                     (w / 2 - 0.9, (dpt(hy0) - dpt(hy1)) / 2 - 0.7, 1.0), p=q.uniform(9.0, 16.0), cuts=1)
            x += w + q.uniform(1.2, 2.4)
            j += 1
        st.part(ga, c_a, outline=0.35)
        st.part(gb, c_b, outline=0.35)
    st.part(gdk, 0x6E685C, outline=0.35)
    st.part(gms, 0x767C5C, outline=0.35)
    st.part(grp, 0x9C9482, outline=0.3)
    # the fallen stretch: the bank's earth showing where the top courses went, their stones in the water below
    g = Geo()
    box(g, ((fallen[0] + fallen[1]) / 2, (dpt(92) + dpt(119)) / 2, -4.0), ((fallen[1] - fallen[0]) / 2 - 6, (dpt(92) - dpt(119)) / 2, 0.4), p=3)
    st.part(g, dk(G["face"], 0.1), outline=0.0)
    g = Geo()
    for k in range(7):
        x = q.uniform(fallen[0] - 10, fallen[1] + 10)
        sy = q.uniform(152, 170)
        s = q.uniform(6, 13)
        rock(g, (x, dpt(sy), -4.0), (s * 1.3, s * 1.0, s * 0.6), seed=5600 + k, jag=0.15, p=3.4, cuts=2)
    st.part(g, 0x7A7366, outline=0.4)
    # the culvert: an arch of voussoirs in the wall, its dark mouth, a stain down the stones and into the water
    g, gv, gd = Geo(), Geo(), Geo()
    gd.blob((culvert, dpt(130), -3.2), (19, (dpt(108) - dpt(150)) / 2, 1.2), p=3.0, cuts=2)
    for k in range(7):
        a = math.pi * (k + 0.5) / 7
        gv.blob((culvert + math.cos(a) * 25, dpt(134 - math.sin(a) * 28), -3.0), (6.4, 17, 1.0), p=8, cuts=1)
    st.part(gd, 0x2A2826, outline=0.0)
    st.part(gv, 0xA49C8A, outline=0.35)
    g.blob((culvert, dpt(158), -2.2), (12, 22, 0.3), p=2.0, cuts=2)
    st.part(g, 0x5E6A60, outline=0.0, highlight=False)
    # the weed line along the water
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(148.6), -2.1), ((xb - xa) / 2, 3.2, 0.3), p=6)
    st.part(g, 0x4C5640, outline=0.0)
    # the moat's water and its glints
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(150) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(150) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x7A949C, outline=0.0, finish="gloss")
    g = Geo()
    for i in range(14):
        g.blob((xa + i * 130 + q.uniform(0, 70), dpt(q.uniform(175, 245)), -3.2), (q.uniform(10, 26), 2.6, 0.3), p=2.0)
    st.part(g, 0xD8E4E8, outline=0.0, highlight=False)
    # reeds in clumps at the wall's foot, lily pads in a few loose groups
    gr, gr2 = Geo(), Geo()
    x = xa + q.uniform(30, 120)
    while x < xb:
        if abs(x - culvert) < 50:
            x += 60
        for j in range(q.randint(5, 11)):
            rx = x + q.uniform(-14, 14)
            ry = dpt(q.uniform(151, 160))
            a = q.uniform(-0.35, 0.35)
            hh = q.uniform(14, 30)
            (gr if j % 3 else gr2).capsule((rx, ry, -3), (rx + math.sin(a) * hh * 0.5, ry, hh), 1.0, 0.35, segs=5, rings=2)
        x += q.uniform(180, 520)
    st.part(gr, 0x6E7A4A, outline=0.3, finish="hair")
    st.part(gr2, 0x8A8656, outline=0.3, finish="hair")
    gl = Geo()
    for c in range(4):
        cx, csy = q.uniform(xa + 100, xb - 100), q.uniform(180, 235)
        for j in range(q.randint(2, 5)):
            r = q.uniform(5, 9)
            gl.blob((cx + q.uniform(-26, 26), dpt(csy + q.uniform(-6, 6)), -3.0), (r, r * 2.2, 0.3), p=2.0, cuts=2)
    st.part(gl, 0x5E7448, outline=0.3, highlight=False)
    soil_rocks(st, G, rnd, xa, xb, 12)


def decor_powder_bay(st, G, rnd, xa, xb):
    """The harbour quay (job 6, in place of 44 identical pill stones, a bollard every third and a 260 lu gap): a dressed
    stone wall laid in courses and bonded, every stone its own length, the long coping stones on top lighter, the wet
    lowest course darker with a weed line at the water; mooring posts at uneven spacing (one with its rope), and a flight
    of steps down to the water. Its own random stream, so the other arenas' grounds come out byte for byte as before."""
    q = random.Random(4100)
    g = Geo()                                            # the mortar behind the stones
    box(g, ((xa + xb) / 2, (dpt(39) + dpt(99)) / 2, -4.6), ((xb - xa) / 2, (dpt(39) - dpt(99)) / 2, 1.6), p=8)
    st.part(g, 0x4E4438, outline=0.0)
    courses = ((39.0, 51.5, (34, 64), 0xA8957A, 0x9C8A70), (52.5, 66.5, (22, 42), 0x8E7A64, 0x857260), (67.5, 82.5, (24, 46), 0x84705C, 0x7A6856),
               (83.5, 98.5, (20, 40), 0x6A5C4E, 0x625548))
    steps = (604.0, 662.0)                               # the stair down to the water cuts the lower courses
    for ci, (y0, y1, (w0, w1), c_a, c_b) in enumerate(courses):
        ga, gb = Geo(), Geo()
        x = xa - q.uniform(0, w1)
        k = 0
        while x < xb:
            w = q.uniform(w0, w1)
            if ci > 0 and steps[0] - 4 < x + w / 2 < steps[1] + 4:
                x += w + 1.4
                continue
            jag = q.uniform(-0.6, 0.6)
            (ga if (k * 7 + ci) % 3 else gb).blob((x + w / 2, (dpt(y0) + dpt(y1)) / 2, -3.4 + jag * 0.15),
                                                  (w / 2 - 0.7, (dpt(y0) - dpt(y1)) / 2 - 0.6, 1.0), p=18, cuts=1)   # (dressed: flat faces, crisp arrises)
            x += w + 1.4
            k += 1
        st.part(ga, c_a, outline=0.35)
        st.part(gb, c_b, outline=0.35)
    g = Geo()                                            # the weed line at the waterline
    box(g, ((xa + xb) / 2, dpt(97.6), -2.1), ((xb - xa) / 2, 3.2, 0.3), p=6)
    st.part(g, 0x4E5844, outline=0.0)
    g = Geo()                                            # the stair: treads stepping down the wall
    for k in range(5):
        sy0, sy1 = 53 + k * 9.2, 61.6 + k * 9.2
        box(g, ((steps[0] + steps[1]) / 2 + k * 1.2, (dpt(sy0) + dpt(sy1)) / 2, -3.0), ((steps[1] - steps[0]) / 2 - 2, (dpt(sy0) - dpt(sy1)) / 2 - 0.5, 1.4),
            p=9, cuts=1)
    st.part(g, 0x988670, outline=0.35)
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(100) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(100) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x9CB6BC, outline=0.0, finish="gloss")
    g, gr = Geo(), Geo()                                 # mooring posts, unevenly spaced, one leaning, one with its rope
    x = xa + q.uniform(40, 120)
    k = 0
    while x < xb - 40:
        if not (steps[0] - 30 < x < steps[1] + 30):
            lean = q.uniform(-1.2, 1.2) if k % 3 else q.uniform(-3.4, 3.4)
            g.capsule((x, dpt(44), -30), (x + lean, dpt(44), 4.5 + q.uniform(-0.6, 0.8)), 4.0, 3.6)
            if k % 4 == 1:
                gr.capsule((x - 4, dpt(42), 1.5), (x + 16, dpt(30), 0.4), 0.8)
                gr.capsule((x + 16, dpt(30), 0.4), (x + 40, dpt(24), 0.3), 0.8)
            k += 1
        x += q.uniform(170, 430)
    st.part(g, 0x5E4E40, outline=0.5)
    st.part(gr, 0x8A7A5C, outline=0.3)


def decor_iron_front(st, G, rnd, xa, xb):
    """(job 6, REVIEW: shell craters as raised oval rims at even steps, and a fence with a post every 60 lu) the front's
    churned ground: shell holes of their own sizes at uneven spacing, each a dark wet floor sunk into the mud with a
    broken ring of thrown-up clods (no continuous rim); a duckboard track across the mud; the wire on stakes at uneven
    spacing, some leaning, one snapped, the wire sagging between them and broken in places. Its own random stream."""
    q = random.Random(5300)
    zf = -4.75
    # (REVIEW round 1: flat dark lenses with one pale streak read as slots or drains; round 2: a ring of 16 grey rounded
    # clods hid the hole and read as a heap of stones) a shell hole that shows as a hole: the far inner wall facing us,
    # lit; the floor dark below it; the near inner wall in shade under the near rim; the water low in the floor. The
    # thrown earth a broken raised rim in the mud's own colour, wide low banks with gaps, a lit band only on the far
    # rim; a few loose clods outside it. Opened up deeper than the lane's foreshortening so the inside has room to show.
    # The hole's shape and the rim come from their own stream; the shared one keeps its count, so the duckboard and the
    # wire below stay where round 2 put them.
    qh = random.Random(5302)
    gin, gwall, gfl, gsh, gw_, grim_f, grim_n, gc = Geo(), Geo(), Geo(), Geo(), Geo(), Geo(), Geo(), Geo()
    x = xa + q.uniform(60, 220)
    while x < xb - 40:
        sy = q.uniform(70, 200)
        r = q.uniform(18, 62) * (0.8 + (sy - 60) / 260)
        for _ in range(32):
            q.uniform(0, 1)
        for _ in range(3 * q.randint(5, 9)):
            q.uniform(0, 1)
        y = dpt(sy)
        A, B = r * 0.9, r * 0.86                         # the hole's half width and half depth on the ground
        s0 = int(x)
        # (l8 at 1:1: the inside one dark puddle, the far wall a shade off the mud) the hole dark all over, the far
        # wall a lit band across its top, the floor darkest, the water a lighter grey taking the sky
        rock(gin, (x, y, zf + 0.02), (A, B, 0.2), seed=s0, jag=0.14, p=2.0, cuts=3)                        # the hole
        rock(gwall, (x, y + B * 0.42, zf + 0.04), (A * 0.88, B * 0.5, 0.2), seed=s0 + 3, jag=0.12, p=2.0, cuts=3)  # the far wall
        rock(gfl, (x + A * 0.04, y - B * 0.26, zf + 0.06), (A * 0.7, B * 0.42, 0.2), seed=s0 + 1, jag=0.16, p=2.0, cuts=3)
        gsh.blob((x, y - B * 0.72, zf + 0.1), (A * 0.8, B * 0.2, 0.12), p=2.0, cuts=2)   # the near wall's shade
        rock(gw_, (x + A * 0.08, y - B * 0.3, zf + 0.14), (A * 0.4, B * 0.16, 0.1), seed=s0 + 2, jag=0.12, p=2.0, cuts=2)
        # the rim: ten banks round the hole, two of them missing (never side by side), the far ones lit
        gaps = {qh.randrange(10)}
        while len(gaps) < 2:
            gk = qh.randrange(10)
            if all(min((gk - g_) % 10, (g_ - gk) % 10) > 1 for g_ in gaps):
                gaps.add(gk)
        for kq in range(10):
            if kq in gaps:
                continue
            aq = 2 * math.pi * (kq + qh.uniform(-0.15, 0.15)) / 10
            ca, sa = math.cos(aq), math.sin(aq)
            far = sa > 0.3
            h = r * (0.045 if far else 0.075) * qh.uniform(0.8, 1.2)
            # (l8 at 1:1: short outlined lozenges read as a ring of flat stones) long low banks overlapping into a rim
            sx_ = r * (0.16 + 0.34 * abs(sa)) * qh.uniform(0.9, 1.15)
            syy = B * (0.14 + 0.32 * abs(ca)) * qh.uniform(0.9, 1.15)
            d = qh.uniform(1.06, 1.14)
            rock(grim_f if far else grim_n, (x + ca * A * d, y + sa * B * d, zf + h * 0.5), (sx_, syy, h),
                 seed=s0 * 3 + kq, jag=0.24, p=2.0, cuts=2)
        for k in range(qh.randint(2, 4)):                # a few loose clods thrown clear of the rim
            a = qh.uniform(0, 2 * math.pi)
            d = qh.uniform(1.4, 1.9)
            s_ = qh.uniform(1.6, 2.8) * (r / 40) + 0.6
            rock(gc, (x + math.cos(a) * A * d, y + math.sin(a) * B * d, zf + s_ * 0.2), (s_ * 1.2, s_, s_ * 0.4), seed=s0 + 7 + k,
                 jag=0.3, p=2.0, cuts=2)
        x += r * 2 + q.uniform(120, 420)
    st.part(gin, dk(G["face"], 0.28), outline=0.0, highlight=False)
    st.part(gwall, dk(G["face"], 0.12), outline=0.0, highlight=False)
    st.part(gfl, dk(G["face"], 0.44), outline=0.0, highlight=False)
    st.part(gsh, dk(G["face"], 0.58), outline=0.0, highlight=False)
    st.part(gw_, 0x646C6A, outline=0.0, highlight=False, finish="gloss")
    st.part(grim_f, lt(G["face"], 0.12), outline=0.0, highlight=False)
    st.part(grim_n, lt(G["face"], 0.05), outline=0.0, highlight=False)
    st.part(gc, G["face"], outline=0.25, highlight=False)
    gd = Geo()                                           # a duckboard track crossing the mud
    dx0 = xa + q.uniform(0.35, 0.55) * (xb - xa)
    # (the texture at 1:1: nine small boards in a diagonal read as a dotted line) a duckboard: two stringers along the
    # track and slats across them at close spacing, one missing, one knocked askew
    rd = random.Random(5301)
    ex, esy = 62.0, -34.0                                # the track on screen, from its near end to its far one
    L = math.hypot(ex, esy)
    ux, uy = ex / L, esy / L
    px_, py_ = -uy, ux
    W = lambda x_, sy_: (x_, dpt(sy_))                   # noqa: E731
    for s in (-4.2, 4.2):
        a_, b_ = W(dx0 + px_ * s, 122 + py_ * s), W(dx0 + ex + px_ * s, 122 + esy + py_ * s)
        gd.capsule((a_[0], a_[1], zf + 0.5), (b_[0], b_[1], zf + 0.5), 0.75)
    n_ = 19
    for k in range(n_):
        if k == 11:
            continue
        t = (k + 0.5) / n_
        cx_, csy = dx0 + ex * t, 122 + esy * t
        sk = 1.2 if k == 6 else rd.uniform(-0.15, 0.15)
        a_ = W(cx_ - px_ * 5.4 - ux * sk, csy - py_ * 5.4 - uy * sk)
        b_ = W(cx_ + px_ * 5.4 + ux * sk, csy + py_ * 5.4 + uy * sk)
        gd.capsule((a_[0], a_[1], zf + 1.1), (b_[0], b_[1], zf + 1.1), 0.95)
    st.part(gd, 0x6A5844, outline=0.35)
    g = Geo()                                            # the wire: stakes at their own spacing, sagging strands, gaps
    x = xa + q.uniform(10, 50)
    prev = None
    stakes = []
    while x < xb:
        lean = q.uniform(-0.25, 0.25) if q.random() < 0.7 else q.uniform(-0.6, 0.6)
        h_ = 18 if q.random() > 0.08 else 8               # one snapped short now and then
        top = (x + lean * h_, dpt(130), h_)
        g.capsule((x, dpt(130), 0), top, 1.3, 1.1)
        stakes.append((x, top[0], h_))
        if prev is not None and q.random() > 0.15:        # a span of wire, sagging, or broken
            for zz in (0.55, 0.85):
                a_, b_ = (prev[0], prev[1], prev[2] * zz), (top[0], top[1], top[2] * zz)
                for j in range(5):
                    t0, t1 = j / 5, (j + 1) / 5
                    sag0, sag1 = 3.2 * math.sin(math.pi * t0), 3.2 * math.sin(math.pi * t1)
                    g.capsule((a_[0] + (b_[0] - a_[0]) * t0, a_[1], a_[2] + (b_[2] - a_[2]) * t0 - sag0),
                              (a_[0] + (b_[0] - a_[0]) * t1, a_[1], a_[2] + (b_[2] - a_[2]) * t1 - sag1), 0.5)
        prev = top
        x += q.uniform(36, 92)
    st.part(g, 0x3A3632, outline=0.3, finish="metal")
    soil_rocks(st, G, rnd, xa, xb, 40, stakes=stakes)


def _flat_box(g, cx, cy, z0, z1, hx, hy):
    """A box with flat faces and crisp corners (a precast panel: no rounded shading)."""
    from mathutils import Matrix
    vs = [(cx - hx, cy - hy), (cx + hx, cy - hy), (cx + hx, cy + hy), (cx - hx, cy + hy)]
    verts = [(x_, y_, z0) for x_, y_ in vs] + [(x_, y_, z1) for x_, y_ in vs]
    faces = [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
    g._add(verts, faces, Matrix.Identity(4), smooth=False)


def decor_neon_harbor(st, G, rnd, xa, xb):
    """(job 6, REVIEW's rule 6 against the quay: a row of identical rounded pillows between a mint and a pink glow line)
    the harbour's concrete quay wall: precast panels of their own widths with crisp corners in two close tones and dark
    joints, a steel kerb along the top, rust running down under the bollards, black tyre fenders hanging at uneven
    spacing, a steel ladder down to the water; the water dark below. No glowing lines. Its own random stream."""
    q = random.Random(5400)
    g = Geo()                                            # the joints behind the panels
    box(g, ((xa + xb) / 2, (dpt(36) + dpt(104)) / 2, -4.6), ((xb - xa) / 2, (dpt(36) - dpt(104)) / 2, 1.6), p=8)
    st.part(g, 0x2A2C32, outline=0.0)
    ga, gb = Geo(), Geo()
    x = xa - q.uniform(0, 60)
    k = 0
    while x < xb:
        w = q.uniform(64, 150)
        # (the in-game captures: rounded blobs shaded a light arch at each panel's foot, a row of scallops) flat panels
        _flat_box(ga if k % 3 else gb, x + w / 2, (dpt(38) + dpt(102)) / 2, -4.4, -2.4, w / 2 - 0.9, (dpt(38) - dpt(102)) / 2 - 0.6)
        x += w + 1.8
        k += 1
    st.part(ga, G["face"], outline=0.35)
    st.part(gb, dk(G["face"], 0.06), outline=0.35)
    g = Geo()                                            # the steel kerb along the top
    box(g, ((xa + xb) / 2, dpt(35.4), -2.2), ((xb - xa) / 2, 1.6, 1.0), p=8, cuts=1)
    st.part(g, 0x5A5E66, outline=0.3, finish="metal")
    gr, gf, gl, go = Geo(), Geo(), Geo(), Geo()
    x = xa + q.uniform(60, 180)
    while x < xb - 40:
        # (the texture at 1:1: rust as fat orange capsules in mid-panel, and tyres sunk half into the wall as black domes)
        if q.random() < 0.7:                             # rust running down from a drain outlet in the kerb: a thin stain,
            rx_ = x + q.uniform(-4, 4)                   # narrow at its source, widening and fading as it runs down
            L_ = q.uniform(18, 46)
            box(go, (rx_, dpt(36.6), -1.4), (1.6, 1.0, 0.5), p=8, cuts=1)
            drift = q.uniform(-1.0, 1.0)
            for j in range(4):                           # a flat stain on the panels' faces, in four widening runs
                s0, s1 = 37.5 + L_ * j / 4, 37.5 + L_ * (j + 1) / 4
                gr.blob((rx_ + drift * (j + 0.5) / 4, (dpt(s0) + dpt(s1)) / 2, -2.32), (0.8 + 0.5 * j, (dpt(s0) - dpt(s1)) / 2 + 0.6, 0.08), p=2.0,
                        cuts=2)
        if q.random() < 0.75:                            # a tyre fender on its chain: a whole tyre, upright against the wall
            fx = x + q.uniform(20, 60)
            gl.capsule((fx, dpt(37), -1.8), (fx, dpt(60), 18.0), 0.45)
            # (REVIEW's nit: black balls with no hole) a wider hole, a thinner wall
            gf.lathe([(6.4, -2.4), (9.2, -2.4), (10.2, 0.0), (9.2, 2.4), (6.4, 2.4), (5.9, 0.0)], (fx, dpt(60) + 0.5, 7.8), (fx, dpt(60) - 0.5, 7.8),
                     segs=22)
        x += q.uniform(130, 380)
    st.part(gr, 0x56443A, outline=0.0, highlight=False)
    st.part(go, 0x2A2C32, outline=0.0, highlight=False)
    st.part(gf, 0x1E1E22, outline=0.25)
    st.part(gl, 0x45484E, outline=0.2, finish="metal")
    g = Geo()                                            # a ladder down to the water
    lx = xa + q.uniform(0.3, 0.6) * (xb - xa)
    for sx in (-5, 5):
        g.capsule((lx + sx, dpt(36), -1.6), (lx + sx, dpt(104), -1.6), 0.7)
    for k in range(8):
        sy = 42 + k * 8
        g.capsule((lx - 5, dpt(sy), -1.4), (lx + 5, dpt(sy), -1.4), 0.5)
    st.part(g, 0x5A5E66, outline=0.25, finish="metal")
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(110) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(110) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x30343E, outline=0.0, finish="gloss")


def deck_marks(st, G, xa, xb):
    """The orbital ring's lane deck (job 6): plate joints across it at their own spacings, a seam along each side, drain
    slots along the edges, a few square hatch covers with lit rims. Its own random stream."""
    q = random.Random(7400)
    gj, gh, gr = Geo(), Geo(), Geo()
    x = xa + q.uniform(0, 60)
    while x < xb:                                         # the joints across the lane, between plates of their own lengths
        gj.capsule((x, dpt(-25.5), 0.25), (x + q.uniform(-1.5, 1.5), dpt(27.5), 0.25), 0.55, 0.55, segs=5, rings=2)
        x += q.uniform(70, 150)
    for sy in (-21.0, 23.5):                              # the seams along the sides
        box(gj, ((xa + xb) / 2, dpt(sy), 0.2), ((xb - xa) / 2, 0.5, 0.06), p=6, cuts=1)
    x = xa + q.uniform(20, 80)
    while x < xb:                                         # drain slots along the near edge
        for k in range(3):
            box(gj, (x + k * 3.0, dpt(25.5), 0.22), (0.7, 1.6, 0.06), p=6, cuts=1)
        x += q.uniform(140, 260)
    x = xa + q.uniform(60, 200)
    while x < xb:                                         # hatch covers
        sy = q.uniform(-14, 16)
        box(gr, (x, dpt(sy), 0.24), (6.6, 6.6 * 1.0 / math.sin(math.radians(16)) * 0.28, 0.06), p=30, cuts=1)
        box(gh, (x, dpt(sy), 0.3), (5.6, 5.6 * 1.0 / math.sin(math.radians(16)) * 0.28, 0.06), p=30, cuts=1)
        x += q.uniform(260, 520)
    st.part(gj, None, glow=hx(dk(G["top"], 0.3)))
    st.part(gr, None, glow=hx(lt(G["top"], 0.12)))
    st.part(gh, None, glow=hx(dk(G["top"], 0.1)))


def decor_orbital_ring(st, G, rnd, xa, xb):
    """The orbital ring's deck edge (job 6, the review: thirty identical white pills at even steps and a glowing mint
    strip): the deck laid in ceramic plates of the age's Spire, each its own length, two tones, crisp dark joints, a
    service hatch here and there; a charcoal kerb along the edge with a lit upper bevel, small marker lamps on it at
    uneven spacing (a light with a reason: the deck's edge); beyond it the void, a few stars. Its own random stream, so
    the other arenas' grounds come out byte for byte as before."""
    q = random.Random(7300)
    g = Geo()                                            # the joints: the structure under the plates, a step darker
    box(g, ((xa + xb) / 2, (dpt(34) + dpt(78)) / 2, -4.8), ((xb - xa) / 2, (dpt(34) - dpt(78)) / 2, 1.6), p=8)
    st.part(g, 0x5A5E68, outline=0.0)
    # (the first look: two staggered courses of near-white plates read as a brick wall; rounded plate corners opened each
    # joint into an hourglass, a row of balusters) one course of long square-cornered deck plates, hairline joints
    # in two close mid tones, matte, a hatch here and there; under it the ring's dark fascia, its structural ribs at
    # uneven steps
    ga, gb, gh = Geo(), Geo(), Geo()
    x = xa - q.uniform(0, 150)
    k = 0
    y0, y1 = 35.0, 64.0
    cy, hy = (dpt(y0) + dpt(y1)) / 2, (dpt(y0) - dpt(y1)) / 2
    while x < xb:
        w = q.uniform(70, 150)
        box(ga if k % 3 else gb, (x + w / 2, cy, -3.4), (w / 2 - 0.5, hy - 0.6, 1.0), p=40, cuts=1)
        if q.random() < 0.3:                             # a service hatch, square, off the plate's centre
            box(gh, (x + w * q.uniform(0.25, 0.75), cy + hy * q.uniform(-0.3, 0.3), -2.3), (4.2, hy * 0.3, 0.2), p=14, cuts=1)
        x += w + 1.0
        k += 1
    st.part(ga, dk(G["top"], 0.12), outline=0.35)
    st.part(gb, dk(G["top"], 0.18), outline=0.35)
    st.part(gh, dk(G["top"], 0.34), outline=0.0)
    g, gr_ = Geo(), Geo()                                # the fascia and its ribs
    box(g, ((xa + xb) / 2, (dpt(65) + dpt(77)) / 2, -3.0), ((xb - xa) / 2, (dpt(65) - dpt(77)) / 2, 1.4), p=8, cuts=1)
    x = xa + q.uniform(10, 60)
    while x < xb:
        box(gr_, (x, (dpt(65) + dpt(77)) / 2, -1.5), (2.2, (dpt(65) - dpt(77)) / 2 - 0.6, 0.4), p=10, cuts=1)
        x += q.uniform(46, 120)
    st.part(g, 0x464A55, outline=0.25)
    st.part(gr_, 0x5A5F6B, outline=0.2)
    g, gb_ = Geo(), Geo()                                # the kerb along the edge and its lit bevel
    box(g, ((xa + xb) / 2, dpt(78.5), -2.6), ((xb - xa) / 2, 2.0, 2.2), p=10, cuts=1)
    box(gb_, ((xa + xb) / 2, dpt(77.2), -0.5), ((xb - xa) / 2, 0.7, 0.3), p=8, cuts=1)
    st.part(g, 0x2C2F38, outline=0.3)
    st.part(gb_, dk(G["top"], 0.02), outline=0.0)
    g = Geo()                                            # the marker lamps on the kerb, unevenly spaced
    x = xa + q.uniform(60, 160)
    while x < xb:
        g.sphere((x, dpt(78.6), -0.2), 1.1, cuts=1)
        x += q.uniform(180, 420)
    st.part(g, None, glow="#FFC27E")
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(80) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(80) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x23262E, outline=0.0)
    g = Geo()                                            # the void beyond the edge: a few stars of their own sizes
    for i in range(40):
        g.sphere((q.uniform(xa, xb), dpt(q.uniform(100, 250)), -3.2), q.uniform(0.4, 1.1), cuts=1)
    st.part(g, None, glow="#E8ECF4")


def basalt_chips(st, rnd, xa, xb):
    """The Chrono Rift's lane edges (world wave D, job 3): the Cosmic classic is a basalt moon, so its verges carry
    basalt chips, short six-sided stubs of the scene's columns with lit caps, in place of grass tufts."""
    from world.scenes.cosmic import B, hexcol
    gb, gm, gc = Geo(), Geo(), Geo()
    for sy, n in ((-27, 56), (29, 44)):
        for i in range(n):
            x = rnd.uniform(xa, xb)
            y = dpt(sy + rnd.uniform(-1.5, 1.5))
            for k in range(rnd.choice((1, 2, 2, 3))):
                hexcol(gb if (i + k) % 3 else gm, gc, x + k * 3.4, y + rnd.uniform(-4, 4), -1.0, rnd.uniform(3.5, 8.0),
                       rnd.uniform(1.5, 2.1), seed=rnd.randrange(1 << 20), cap=0.9)
    st.part(gb, B["basalt"], outline=0.3)
    st.part(gm, B["basalt_md"], outline=0.3)
    st.part(gc, B["basalt_lt"], outline=0.2)


def decor_chrono_rift(st, G, rnd, xa, xb):
    """World wave D, job 3 (REVIEW job 7's nit): the Cosmic classic's own fiction in place of the stock glowing
    zigzag rifts and lilac crystal clusters. The front soil of the basalt moon: a few dark fissures that wander
    across it (the rift: a crack in the cooled lava, unlit), stubs of the scene's six-sided columns standing out of
    the dust in small clusters with lit caps, two toppled columns, shallow craters with a lit far rim, rocks."""
    from world.scenes.cosmic import B, fallen, hexcol
    zf = -4.6                                       # just above the front soil's top
    # the fissures: flat dark cracks with a lit far lip, tapering at both ends
    gd, gl = Geo(), Geo()
    span = (xb - xa) / 3
    for i in range(3):
        x = xa + span * (i + rnd.uniform(0.05, 0.45))
        sy = rnd.uniform(46, 96)
        n = rnd.randint(16, 24)
        wmax = rnd.uniform(4.5, 6.5)
        for k in range(n):
            t = k / (n - 1)
            w = wmax * math.sin(math.pi * t) ** 0.6 + 0.6
            dx = rnd.uniform(8, 12)
            sy += rnd.uniform(-2.6, 2.6)
            gd.blob((x, dpt(sy), zf), (dx * 0.85, w / 0.28 / 2, 0.3), p=2.0, cuts=2)
            gl.blob((x, dpt(sy - w / 2 - 0.4), zf - 0.05), (dx * 0.85, 1.4 / 0.28, 0.3), p=2.0, cuts=2)
            x += dx
    st.part(gl, None, glow=hx(lt(G["face"], 0.14)))
    st.part(gd, None, glow=hx(B["vent"]))
    # shallow craters: a lit far rim under a dark bowl
    gr, gb = Geo(), Geo()
    for i in range(5):
        x = rnd.uniform(xa + 60, xb - 60)
        sy = rnd.uniform(60, 200)
        r = rnd.uniform(14, 26)
        gr.blob((x, dpt(sy - 1.6), zf), (r * 1.1, r * 1.1, 0.3), p=2.0, cuts=2)
        gb.blob((x, dpt(sy), zf + 0.02), (r, r * 0.9, 0.3), p=2.0, cuts=2)
    st.part(gr, None, glow=hx(lt(G["face"], 0.13)))
    st.part(gb, None, glow=hx(dk(G["face"], 0.2)))
    # basalt column stubs standing out of the dust in clusters, and two toppled columns
    gs, gm, gc = Geo(), Geo(), Geo()
    for i in range(6):
        x = xa + (i + rnd.uniform(0.2, 0.8)) * (xb - xa) / 6
        sy = rnd.uniform(56, 150)
        r = rnd.uniform(4.2, 5.6)
        hmax = rnd.uniform(12.0, 20.0) * (1 + (sy - 56) / 300)
        for k in range(rnd.randint(3, 6)):
            a = math.radians(60 * k + rnd.uniform(-8, 8))
            d = 0 if k == 0 else r * 1.78
            hexcol(gs if k % 2 else gm, gc, x + d * math.cos(a), dpt(sy) + d * math.sin(a), -5.0,
                   hmax * (1.0 if k == 0 else rnd.uniform(0.35, 0.8)), r, seed=rnd.randrange(1 << 20), cap=1.4)
    for i in range(2):
        x = rnd.uniform(xa + 200, xb - 200)
        y = dpt(rnd.uniform(70, 140))
        a = rnd.uniform(-0.4, 0.4)
        fallen(gs, gc, (x, y, -1.6), (x + 40 * math.cos(a), y + 40 * math.sin(a) * 2.0, -1.4), 3.8, seed=i * 7 + 3)
    st.part(gs, B["basalt"], outline=0.4)
    st.part(gm, B["basalt_md"], outline=0.4)
    st.part(gc, B["basalt_lt"], outline=0.3)
    soil_rocks(st, G, rnd, xa, xb, 30)


# -- the grounds the ages own (item 55 audit 2, art-1) ----------------------------------------------------------------
# Each age's half stands on a ground that fits its classic scene (`src/visuals/ageGround.ts`). Four of them had no arena
# ground that suited: the Stone trail (the Tar Pits ground without its tar), the Bronze road under a Cyclopean wall, the
# Modern airbase apron (Desert Airbase) and the Future's promenade (Spire City, a World's Fair lawn and pool). Each
# draws from its own random streams, so the arena grounds come out byte for byte as before.

def slab_lane(st, G, ground, xa, xb):
    """A paved lane: slabs of their own lengths in two courses with crisp dark joints, a seam along each side; the
    apron's oil stains and a painted taxiway edge line, or the promenade's two quiet mint inlays (the Future's signal
    colour) and its finer pavers."""
    q = random.Random(sum(map(ord, ground)) * 13 + 1)
    future = ground == "future_promenade"
    gj, ga, gb = Geo(), Geo(), Geo()
    rows = ((-26.0, 1.0), (1.0, 28.0))
    for ri, (s0, s1) in enumerate(rows):
        x = xa - q.uniform(0, 80)
        while x < xb:
            w = q.uniform(34, 62) if future else q.uniform(70, 130)
            (ga if q.random() < 0.6 else gb).blob((x + w / 2, (dpt(s0) + dpt(s1)) / 2, 0.15),
                                                   (w / 2 - 0.6, (dpt(s0) - dpt(s1)) / 2 - 1.4, 0.1), p=24, cuts=1)
            x += w
            gj.capsule((x, dpt(s0), 0.22), (x, dpt(s1), 0.22), 0.5, 0.5, segs=5, rings=2)
    box(gj, ((xa + xb) / 2, dpt(1.0), 0.2), ((xb - xa) / 2, 0.45, 0.06), p=6, cuts=1)
    for sy in (-25.0, 27.5):
        box(gj, ((xa + xb) / 2, dpt(sy), 0.2), ((xb - xa) / 2, 0.6, 0.06), p=6, cuts=1)
    st.part(ga, None, glow=hx(G["top"]))
    st.part(gb, None, glow=hx(dk(G["top"], 0.045)))
    st.part(gj, None, glow=hx(dk(G["top"], 0.26)))
    if future:
        gm = Geo()
        for sy in (-22.0, 24.0):                         # the inlays, a hair under the joints' height
            box(gm, ((xa + xb) / 2, dpt(sy), 0.26), ((xb - xa) / 2, 0.8, 0.05), p=6, cuts=1)
        st.part(gm, None, glow=hx(mixc(G["top"], 0x3AC8A0, 0.55)))
    else:
        gs, gl = Geo(), Geo()
        x = xa + q.uniform(40, 160)
        while x < xb:                                    # oil stains where aircraft stood, of their own sizes
            rock(gs, (x, dpt(q.uniform(-14, 18)), 0.3), (q.uniform(10, 26), q.uniform(14, 40), 0.1), seed=int(x), jag=0.3, p=2.0, cuts=3)
            x += q.uniform(180, 460)
        x = xa
        while x < xb:                                    # the taxiway edge line, worn through in places
            L = q.uniform(60, 220)
            box(gl, (x + L / 2, dpt(24.5), 0.3), (L / 2, 1.0, 0.05), p=6, cuts=1)
            x += L + q.uniform(6, 30)
        st.part(gs, None, glow=hx(dk(G["top"], 0.12)))
        st.part(gl, None, glow=hx(mixc(G["top"], 0xE0B040, 0.6)))


def slab_edges(st, G, ground, xa, xb):
    """The paved lane's edges: drifted sand along the apron's sides; the promenade's clipped box shrubs at the back."""
    q = random.Random(sum(map(ord, ground)) * 13 + 2)
    if ground == "desert_apron":
        g, g2 = Geo(), Geo()
        for sy, n in ((-27.5, 26), (29.0, 22)):
            x = xa + q.uniform(0, 60)
            for _ in range(n):
                w = q.uniform(24, 70)
                rock(g, (x, dpt(sy), 0.6), (w, 5.5, 1.0), seed=int(x) + 3, jag=0.3, p=2.0, cuts=3)
                rock(g2, (x + w * 0.4, dpt(sy + (2 if sy < 0 else -2)), 0.5), (w * 0.5, 3.0, 0.6), seed=int(x) + 9, jag=0.3, p=2.0, cuts=3)
                x += w * 1.6 + q.uniform(20, 110)
        st.part(g, lt(G["grass"], 0.06), outline=0.0, highlight=False)
        st.part(g2, lt(G["grass"], 0.16), outline=0.0, highlight=False)
    else:
        g = Geo()
        x = xa + q.uniform(10, 90)
        while x < xb:
            n = q.randint(2, 5)
            for k in range(n):                           # a short run of clipped balls of their own sizes
                r = q.uniform(3.2, 4.6)
                g.blob((x + k * 8.4, dpt(-31), r * 0.8), (r, r, r * 0.85), p=2.0, cuts=3)
            x += n * 8.4 + q.uniform(60, 260)
        st.part(g, dk(G["grass"], 0.08), outline=0.4)


def decor_stone_trail(st, G, rnd, xa, xb):
    """The Stone trail's bank: the soil the Tar Pits ground had, without its tar (the tar went to the Tar Pits' verge):
    knapped flint nodules lying in clusters, a mammoth's tusk half sunk in the bank, long bones, two smears of red
    ochre where someone dug for paint."""
    q = random.Random(6100)
    zf = -4.75
    go = Geo()
    for i in range(3):                                   # the ochre smears
        x = xa + (i + q.uniform(0.2, 0.8)) * (xb - xa) / 3
        rock(go, (x, dpt(q.uniform(80, 200)), zf + 0.05), (q.uniform(30, 60), q.uniform(16, 30), 0.1), seed=i + 61, jag=0.32, p=2.0, cuts=3)
    st.part(go, mixc(G["face"], 0xA0502E, 0.5), outline=0.0, highlight=False)
    gf, gfl = Geo(), Geo()
    x = xa + q.uniform(40, 160)
    while x < xb:                                        # flint: dark knapped nodules with a pale cortex
        sy = q.uniform(50, 220)
        for k in range(q.randint(2, 5)):
            s_ = q.uniform(2.2, 5.0) * (1 + (sy - 50) / 260)
            px = x + q.uniform(-18, 18)
            py = dpt(sy + q.uniform(-6, 6))
            rock(gf, (px, py, zf + s_ * 0.35), (s_ * 1.2, s_, s_ * 0.7), seed=int(px) + k, jag=0.34, p=2.0, cuts=2)
            if k == 0:
                rock(gfl, (px - s_ * 0.3, py, zf + s_ * 0.8), (s_ * 0.5, s_ * 0.4, s_ * 0.2), seed=int(px) + 40, jag=0.2, p=2.0, cuts=2)
        x += q.uniform(160, 380)
    st.part(gf, 0x4A4E58, outline=0.4)
    st.part(gfl, 0xD8D0C0, outline=0.0)
    # the tusk: a heavy ivory curve lying along the bank, its root end sunk in the soil
    gt = Geo()
    tx, ty = xa + q.uniform(0.55, 0.7) * (xb - xa), dpt(q.uniform(120, 160))
    prev = (tx, ty, zf - 1.0)
    for k in range(1, 10):
        th = math.radians(10 + 13 * k)
        nxt = (tx + 8.5 * k, ty + 2.6 * k, zf - 1.0 + 16.0 * math.sin(math.pi * k / 11))
        gt.capsule(prev, nxt, 5.0 - 0.45 * (k - 1), 5.0 - 0.45 * k)
        prev = nxt
    for k in range(5):                                   # long bones, half sunk
        lx = xa + q.uniform(0.05, 0.95) * (xb - xa)
        ly = dpt(q.uniform(60, 220))
        a = q.uniform(-0.6, 0.6)
        L = q.uniform(14, 24)
        gt.capsule((lx, ly, zf + 0.6), (lx + math.cos(a) * L, ly + math.sin(a) * L * 0.5, zf + 0.9), 2.2, 1.8)
    st.part(gt, 0xD8CCB2, outline=0.45)
    soil_rocks(st, G, rnd, xa, xb, 50)


def decor_bronze_road(st, G, rnd, xa, xb):
    """The Bronze road's bank: a Cyclopean retaining wall under the lane, huge unhewn blocks fitted without mortar and
    chinked with small stones (the walls of Mycenae and Troy), its foot in the dry field below; dry grass clumps and the
    shards of a broken storage jar in the field. (D8 of the R4 review: the wall's 3D lumps read as pale blobs with one
    even mortar band) the wall itself is painted after the render (`paint_cyclopean_wall`); the 3D pass lays only the
    shadowed void behind it, which the painter covers."""
    q = random.Random(6200)
    zf = -4.75
    g = Geo()                                            # the shadowed gaps behind the blocks
    box(g, ((xa + xb) / 2, (dpt(36) + dpt(104)) / 2, -4.6), ((xb - xa) / 2, (dpt(36) - dpt(104)) / 2, 1.6), p=8)
    st.part(g, dk(G["face"], 0.42), outline=0.0)
    gt = Geo()                                           # dry grass clumps in the field
    for i in range(70):
        x = q.uniform(xa, xb)
        sy = q.uniform(112, 240)
        y = dpt(sy)
        h = (6 + q.uniform(0, 5)) * (1 + (sy - 110) / 200)
        for k in range(4):
            a = q.uniform(-0.6, 0.6)
            gt.capsule((x + k * 1.8, y, zf), (x + k * 1.8 + math.sin(a) * h * 0.7, y, zf + h), 1.0, 0.3, segs=5, rings=2)
    st.part(gt, G["grass"], outline=0.3, finish="hair")
    gs = Geo()                                           # the jar's shards: curved terracotta pieces
    for i in range(4):
        x = xa + q.uniform(0.1, 0.9) * (xb - xa)
        sy = q.uniform(130, 220)
        for k in range(q.randint(3, 5)):
            r = q.uniform(4, 8)
            gs.lathe([(r, 0), (r * 0.94, 1.8)], (x + q.uniform(-14, 14), dpt(sy + q.uniform(-4, 4)), zf + 0.5),
                     (x + q.uniform(-14, 14) + 0.1, dpt(sy) + 0.1, zf + 2.4), segs=5)
    st.part(gs, 0xB4643C, outline=0.4)
    soil_rocks(st, G, rnd, xa, xb, 30)


def decor_desert_apron(st, G, rnd, xa, xb):
    """The airbase apron's edge: the concrete's thick edge, then the desert: wind ripples in the sand, the double tread
    of a vehicle that left the apron, a few dry tussocks and stones."""
    q = random.Random(6300)
    zf = -4.75
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(33), -3.0), ((xb - xa) / 2, 4.0, 2.4), p=10, cuts=1)
    st.part(g, dk(G["top"], 0.1), outline=0.3)
    gr = Geo()
    for i in range(90):                                  # wind ripples: thin pale arcs across the sand
        x = q.uniform(xa, xb)
        sy = q.uniform(48, 240)
        L = q.uniform(20, 60)
        gr.capsule((x, dpt(sy), zf + 0.1), (x + L, dpt(sy + q.uniform(-2, 2)), zf + 0.1), 0.6, 0.6, segs=5, rings=2)
    st.part(gr, None, glow=hx(lt(G["face"], 0.12)))
    gt = Geo()
    x0 = xa + q.uniform(0.2, 0.4) * (xb - xa)
    for side in (-5.0, 5.0):                             # the tread: a curve from the apron's edge out across the sand
        prev = None
        for k in range(26):
            t = k / 25
            px = x0 + t * 420
            sy = 44 + 150 * t * t + side * (1 - 0.2 * t)
            pt = (px, dpt(sy), zf + 0.12)
            if prev:
                gt.capsule(prev, pt, 1.6, 1.6, segs=5, rings=2)
            prev = pt
    st.part(gt, None, glow=hx(dk(G["face"], 0.1)))
    gg = Geo()
    for i in range(26):                                  # dry tussocks
        x = q.uniform(xa, xb)
        sy = q.uniform(60, 230)
        y = dpt(sy)
        h = (5 + q.uniform(0, 4)) * (1 + (sy - 60) / 220)
        for k in range(5):
            a = q.uniform(-0.8, 0.8)
            gg.capsule((x + k * 1.4, y, zf), (x + k * 1.4 + math.sin(a) * h, y, zf + h * 0.8), 0.9, 0.25, segs=5, rings=2)
    st.part(gg, 0x9C9060, outline=0.3, finish="hair")
    soil_rocks(st, G, rnd, xa, xb, 26, 0xA08868)


def decor_future_promenade(st, G, rnd, xa, xb):
    """The promenade's terrace (the City's World's Fair, item 15 3.2): a white kerb, a mown lawn stepping down from the
    lane with round white planters at uneven spacing, and a long reflecting pool with its coping below."""
    q = random.Random(6400)
    zf = -4.75
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(32), -2.6), ((xb - xa) / 2, 3.0, 2.2), p=10, cuts=1)
    st.part(g, lt(G["top"], 0.04), outline=0.3)
    gm = Geo()
    x = xa
    k = 0
    while x < xb:                                        # the mowing stripes
        w = q.uniform(46, 64)
        if k % 2:
            box(gm, (x + w / 2, (dpt(38) + dpt(124)) / 2, zf + 0.05), (w / 2, (dpt(38) - dpt(124)) / 2, 0.05), p=8, cuts=1)
        x += w
        k += 1
    st.part(gm, None, glow=hx(lt(G["face"], 0.07)))
    gp, gs = Geo(), Geo()
    x = xa + q.uniform(40, 140)
    while x < xb:                                        # round planters with a clipped ball in each
        sy = q.uniform(60, 104)
        y = dpt(sy)
        r = q.uniform(9.0, 12.0) * (1 + (sy - 60) / 200)
        gp.lathe([(r * 0.6, 0), (r, r * 0.55), (r * 1.08, r * 0.7), (r * 0.9, r * 0.72)], (x, y, zf), (x, y, zf + r * 0.72), segs=18)
        gs.blob((x, y, zf + r * 1.2), (r * 0.82, r * 0.82, r * 0.7), p=2.0, cuts=3)
        x += q.uniform(150, 360)
    st.part(gp, 0xE8EAEC, outline=0.4)
    st.part(gs, dk(G["face"], 0.1), outline=0.4)
    g = Geo()                                            # the pool's coping and its water
    box(g, ((xa + xb) / 2, dpt(127), -4.2), ((xb - xa) / 2, 3.4, 1.2), p=10, cuts=1)
    st.part(g, 0xE2E4E6, outline=0.3)
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(132) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(132) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x8EB8BC, outline=0.0, finish="gloss")
    gl = Geo()
    for i in range(18):                                  # glints on the water
        gl.blob((q.uniform(xa, xb), dpt(q.uniform(140, 240)), -3.3), (q.uniform(8, 22), 0.6, 0.1), p=2.0, cuts=2)
    st.part(gl, None, glow=hx(0xD8ECEE))


ARENA_DECOR = {"tar_pits": decor_tar_pits, "frostfang": decor_frostfang, "kingsmoat": decor_kingsmoat,
               "powder_bay": decor_powder_bay, "iron_front": decor_iron_front, "neon_harbor": decor_neon_harbor,
               "orbital_ring": decor_orbital_ring, "chrono_rift": decor_chrono_rift, "stone_trail": decor_stone_trail,
               "bronze_road": decor_bronze_road, "desert_apron": decor_desert_apron, "future_promenade": decor_future_promenade}


# -- painted passes over a rendered ground -------------------------------------------------------------------------
# (D8 of the R4 review) A ground that needs more than the 1x frame's 1.3 px per lu: the Bronze road's Cyclopean wall is
# the largest flat area in every Bronze battle, so it is rendered at the density a dense screen shows it at (a retina
# desktop draws the lane at about 1.8 device px per lu, and so does a 3x phone, since the renderer caps the device pixel
# ratio at 2: src/app/pixiHost.ts, `maxDpr` in src/render/presets.ts). 2.0 keeps the image 3440 px wide,
# under the 4096 px texture limit every GPU the game supports has. The game reads a ground's px per lu from its width
# (`src/visuals/adapters/procedural/backdropView.ts` groundPxPerLu), so the other grounds stay at 1.3 untouched.
GROUND_PPL = {"bronze_road": 2.0}


def _value_noise(xs, ys, cell, seed):
    """Smooth value noise (0..1) on a lattice of `cell` lu, sampled at the outer product of xs (columns) and ys (rows)."""
    r = np.random.RandomState(seed)
    gx0, gy0 = math.floor(xs.min() / cell) - 1, math.floor(ys.min() / cell) - 1
    nx = int(math.ceil(xs.max() / cell)) - gx0 + 3
    ny = int(math.ceil(ys.max() / cell)) - gy0 + 3
    lat = r.random_sample((ny, nx)).astype(np.float32)
    u, v = xs / cell - gx0, ys / cell - gy0
    iu, iv = np.floor(u).astype(int), np.floor(v).astype(int)
    fu, fv = u - iu, v - iv
    fu, fv = fu * fu * (3 - 2 * fu), fv * fv * (3 - 2 * fv)
    a = lat[iv[:, None], iu[None, :]]
    b = lat[iv[:, None], iu[None, :] + 1]
    c = lat[iv[:, None] + 1, iu[None, :]]
    d = lat[iv[:, None] + 1, iu[None, :] + 1]
    top = a + (b - a) * fu[None, :]
    bot = c + (d - c) * fu[None, :]
    return top + (bot - top) * fv[:, None]


def _rgb(v):
    return np.array([(v >> 16) & 255, (v >> 8) & 255, v & 255], np.float32) / 255.0


def _ink_of(c):
    """The troops' outline v4 for a fill (art/blender/README.md L3): the fill x 0.46, its value at most 0.42."""
    c = np.asarray(c, np.float32) * 0.46
    m = float(c.max())
    return c * (0.42 / m) if m > 0.42 else c


def _cyclopean_blocks(q, x_lo, x_hi, top, foot):
    """The wall's stones as power-diagram seeds (x, sy, weight): big unhewn blocks, never in courses (one block the
    wall's full height, or two or three stacked at their own splits, their centres pushed off any line), then the
    chinking stones at the corners where three blocks meet. Screen lu."""
    hb = foot - top
    seeds = []
    x = x_lo
    while x < x_hi:
        r = q.random()
        if r < 0.3:                                          # one great block the wall's height
            w = q.uniform(62, 104)
            rows = [(top + hb * 0.5, hb * 0.5)]
        elif r < 0.9:                                        # two, split at their own height
            w = q.uniform(54, 92)
            sp = q.uniform(0.36, 0.64)
            rows = [(top + hb * sp * 0.5, hb * sp * 0.5), (top + hb * (1 + sp) * 0.5, hb * (1 - sp) * 0.5)]
        else:                                                # three smaller ones
            w = q.uniform(38, 58)
            s1, s2 = sorted((q.uniform(0.24, 0.42), q.uniform(0.58, 0.78)))
            rows = [(top + hb * s1 * 0.5, hb * s1 * 0.5), (top + hb * (s1 + s2) * 0.5, hb * (s2 - s1) * 0.5),
                    (top + hb * (1 + s2) * 0.5, hb * (1 - s2) * 0.5)]
        for cy, half in rows:
            cx = x + w * 0.5 + q.uniform(-0.24, 0.24) * w
            cy += q.uniform(-0.22, 0.22) * half
            rad = min(w * 0.5, half * 1.6)
            seeds.append((cx, cy, rad * rad * q.uniform(0.55, 0.9)))
        x += w
    return seeds


def _power_cells(px, py, seeds, k=3):
    """The `k` nearest seeds of every pixel in the power metric |p - c|^2 - w, nearest first: (index, distance) arrays
    of shape (k, rows, cols). `px` (cols) and `py` (rows) are screen lu (already warped if wanted)."""
    sx = np.array([s[0] for s in seeds], np.float32)
    sy = np.array([s[1] for s in seeds], np.float32)
    sw = np.array([s[2] for s in seeds], np.float32)
    rows, cols = py.shape[0], px.shape[1]
    idx = np.zeros((k, rows, cols), np.int32)
    dist = np.zeros((k, rows, cols), np.float32)
    step = 256
    for c0 in range(0, cols, step):
        c1 = min(cols, c0 + step)
        xl, xh = float(px[:, c0:c1].min()), float(px[:, c0:c1].max())
        cand = np.nonzero((sx > xl - 150) & (sx < xh + 150))[0]
        X = px[:, c0:c1][None]
        Y = py[:, c0:c1][None] if py.shape[1] > 1 else py[None]
        d = (X - sx[cand][:, None, None]) ** 2 + (Y - sy[cand][:, None, None]) ** 2 - sw[cand][:, None, None]
        o = np.argsort(d, axis=0)[:k]
        idx[:, :, c0:c1] = cand[o]
        dist[:, :, c0:c1] = np.take_along_axis(d, o, axis=0)
    return idx, dist


def paint_cyclopean_wall(arr, f, G, seed=6210):
    """(D8 of the R4 review) The Bronze road's retaining wall, painted over the render at the ground's own density, in
    the troops' cel style: big unhewn Cyclopean blocks fitted to each other along their own crooked joints (a power
    diagram of block centres, the joints bent by a slow warp), chinking stones where three blocks meet, every stone
    with its ink edge (the troops' outline v4 of its fill), a lit top arris, a cel shadow band along its lower edge and
    a softer one down its right side (the sun is high on the left, as on the units), ambient occlusion into every
    joint, the joints' void darkest under each block, a slow mottle, chisel pits and a crack in a few. The foot is
    uneven and shades the field below it. Drawn at three times the density and averaged, so no edge stair-steps."""
    ppl = f["ppl"]
    S = 3
    top, foot = 36.0, 104.0
    h, w = arr.shape[:2]
    r0 = int(math.floor((top - 1.5 - f["yTop"]) * ppl))
    r1 = min(h, int(math.ceil((foot + 8.0 - f["yTop"]) * ppl)))
    H, W = (r1 - r0) * S, w * S
    ys = (f["yTop"] + (r0 + (np.arange(H, dtype=np.float32) + 0.5) / S) / ppl).astype(np.float32)
    xs = (f["x0"] + ((np.arange(W, dtype=np.float32) + 0.5) / S) / ppl).astype(np.float32)
    q = random.Random(seed)
    # the joints wander: a slow warp of the plane the blocks are cut in
    wx = (_value_noise(xs, ys, 23.0, seed + 1) - 0.5) * 5.0 + (_value_noise(xs, ys, 7.0, seed + 2) - 0.5) * 1.2
    wy = (_value_noise(xs, ys, 23.0, seed + 3) - 0.5) * 4.0 + (_value_noise(xs, ys, 7.0, seed + 4) - 0.5) * 1.0
    PX = xs[None, :] + wx
    PY = ys[:, None] + wy
    x_lo, x_hi = float(xs[0]) - 80.0, float(xs[-1]) + 80.0
    seeds = _cyclopean_blocks(q, x_lo, x_hi, top, foot)
    # chinking stones: where three blocks meet, found on a coarse pass of the big blocks alone
    cx_ = np.arange(x_lo, x_hi, 1.0, dtype=np.float32)
    cy_ = np.arange(top + 2.0, foot - 2.0, 1.0, dtype=np.float32)
    cidx, cdist = _power_cells(np.broadcast_to(cx_[None, :], (cy_.size, cx_.size)), np.broadcast_to(cy_[:, None], (cy_.size, cx_.size)),
                               seeds)
    near3 = (cdist[2] - cdist[0]) < 70.0
    corners = {}
    for yy, xx in zip(*np.nonzero(near3)):
        key = tuple(sorted(int(v) for v in cidx[:, yy, xx]))
        corners.setdefault(key, []).append((float(cx_[xx]), float(cy_[yy])))
    n_big = len(seeds)
    for key in sorted(corners):
        pts = corners[key]
        if len(pts) < 2 or q.random() > 0.45:
            continue
        mx = sum(p[0] for p in pts) / len(pts)
        my = sum(p[1] for p in pts) / len(pts)
        rad = q.uniform(2.6, 5.4)
        # a chink sits in the corner: its weight is the corner's own power distance plus its size, so it opens a hole
        dc = min((mx - seeds[i][0]) ** 2 + (my - seeds[i][1]) ** 2 - seeds[i][2] for i in key)
        seeds.append((mx + q.uniform(-1, 1), my + q.uniform(-1, 1), -dc + rad * rad * 2.2))
    print(f"[ground.bronze_road] wall: {n_big} blocks, {len(seeds) - n_big} chinking stones")
    idx, dist = _power_cells(PX, PY, seeds, k=3)
    i1, i2, i3 = idx[0], idx[1], idx[2]
    sx = np.array([s[0] for s in seeds], np.float32)
    sy = np.array([s[1] for s in seeds], np.float32)
    dxn, dyn = sx[i2] - sx[i1], sy[i2] - sy[i1]
    sep = np.maximum(np.sqrt(dxn * dxn + dyn * dyn), 1e-3)
    e = (dist[1] - dist[0]) / (2.0 * sep)                    # lu from the joint's centre line, inside the stone
    nx_, ny_ = dxn / sep, dyn / sep                          # the joint's outward normal (toward the neighbour)
    # the blocks' corners rounded off (unhewn stone): where the third-nearest block's joint is close too, the stone's
    # edge follows a quarter circle of 5 lu between the two joints, which leaves a void for the chinking stones
    d3x, d3y = sx[i3] - sx[i1], sy[i3] - sy[i1]
    e3 = (dist[2] - dist[0]) / (2.0 * np.maximum(np.sqrt(d3x * d3x + d3y * d3y), 1e-3))
    rc = 7.5
    both = (e < rc) & (e3 < rc)
    e = np.where(both, rc - np.sqrt((rc - e) ** 2 + (rc - e3) ** 2), np.minimum(e, e3 + rc))
    # the wall's top (under the lane's lip) and its uneven foot in the field are joints too
    foot_y = foot + (_value_noise(xs, np.array([0.0], np.float32), 19.0, seed + 5)[0] - 0.5) * 4.0
    e_top = PY - top - 0.3
    e_foot = foot_y[None, :] - PY
    use_top = e_top < e
    rt = 4.0                                                  # the top and foot corners rounded too
    e = np.where((e_top < rt) & (e < rt), rt - np.sqrt((rt - e_top) ** 2 + (rt - e) ** 2), np.minimum(e, e_top))
    nx_ = np.where(use_top, 0.0, nx_)
    ny_ = np.where(use_top, -1.0, ny_)
    use_foot = e_foot < e
    e = np.where((e_foot < rt) & (e < rt), rt - np.sqrt((rt - e_foot) ** 2 + (rt - e) ** 2), np.minimum(e, e_foot))
    nx_ = np.where(use_foot, 0.0, nx_)
    ny_ = np.where(use_foot, 1.0, ny_)
    # every joint its own width: 0.45 to 1.4 lu by the pair of blocks it parts, then up to 0.25 lu either way by noise
    pair = (np.minimum(i1, i2) * 7919 + np.maximum(i1, i2) * 104729) % 1000
    gap = 0.45 + 0.95 * (pair.astype(np.float32) / 1000.0)
    gap = np.where(use_top | use_foot, 0.35, gap) + (_value_noise(xs, ys, 5.0, seed + 6) - 0.5) * 0.5
    inside = e - gap                                          # lu inside the stone's edge (< 0: the joint's void)
    # each stone's fill: the age's limestone in its own tone, a few darker, a few with an ochre stain or lichen
    pal = [mixc(G["top"], 0x9C9A90, 0.30), mixc(G["top"], 0x8E8A80, 0.42), mixc(G["top"], 0xA8A296, 0.22),
           mixc(G["top"], 0x847E72, 0.50)]
    n = len(seeds)
    fills = np.zeros((n, 3), np.float32)
    for i in range(n):
        c = _rgb(pal[q.randrange(len(pal))]) * q.uniform(0.92, 1.06)
        r = q.random()
        if r < 0.09:
            c = c * 0.86
        elif r < 0.17:
            c = c * 0.9 + _rgb(0xB48A50) * 0.1
        elif r < 0.23:
            c = c * 0.88 + _rgb(0x8A9460) * 0.12
        if i >= n_big:                                       # chinking stones: smaller, darker, greyer field stones
            c = c * 0.86 + _rgb(0x7E7A72) * 0.14
        fills[i] = c
    base = fills[i1]
    ink = np.stack([_ink_of(fills[i]) for i in range(n)])[i1]
    # the face: a slight bulge lit from the upper left, a slow mottle, chisel pits
    bx = (PX - sx[i1]) / 30.0
    by = (PY - sy[i1]) / 22.0
    bulge = np.clip(-0.55 * bx - 0.8 * by, -1, 1)
    mott = _value_noise(xs, ys, 14.0, seed + 7) - 0.5 + (_value_noise(xs, ys, 4.5, seed + 8) - 0.5) * 0.35
    shade = 1.0 + 0.07 * bulge[..., None] + 0.08 * mott[..., None]
    col = base * shade
    # ambient occlusion into the joint
    ao = 1.0 - 0.16 * np.exp(-np.maximum(inside, 0) / 1.8)
    col = col * ao[..., None]
    # the cel bands: the lit top arris, the shadow band along the lower edge, a softer band down the right side
    lit = (ny_ < -0.45) & (inside < 2.0)
    under = (ny_ > 0.4) & (inside < 3.8)
    right = (nx_ > 0.55) & (np.abs(ny_) <= 0.4) & (inside < 2.2)
    leftl = (nx_ < -0.55) & (np.abs(ny_) <= 0.4) & (inside < 1.0)
    col = np.where(lit[..., None], col * 0.72 + 0.28 * np.array([1.0, 0.97, 0.9], np.float32), col)
    col = np.where(leftl[..., None], col * 0.84 + 0.16 * np.array([1.0, 0.97, 0.9], np.float32), col)
    col = np.where(under[..., None], col * np.array([0.74, 0.72, 0.75], np.float32), col)
    col = np.where(right[..., None], col * np.array([0.86, 0.85, 0.87], np.float32), col)
    # chisel pits and a crack in a few stones, in the stone's ink with a lit lip under each
    pits = _value_noise(xs, ys, 2.6, seed + 9)
    pit = (pits > 0.955) & (inside > 3.0)
    pit_lip = (np.roll(pits, -int(0.7 * ppl * S), axis=0) > 0.955) & ~pit & (inside > 3.0)
    col = np.where(pit[..., None], col * 0.72, col)
    col = np.where(pit_lip[..., None], col * 0.9 + 0.1, col)
    crack_id = np.full(i1.shape, -1, np.int32)
    cracked = [i for i in range(n_big) if q.random() < 0.22]
    for i in cracked:
        # a hairline crack: a few straight runs, each turning a little, from near the stone's edge inward
        a = q.uniform(-0.9, 0.9) + (math.pi / 2 if q.random() < 0.5 else 0.0)
        px_, py_ = float(sx[i]) + q.uniform(-7, 7), float(sy[i]) + q.uniform(-5, 5)
        for _seg in range(q.randint(2, 4)):
            ln = q.uniform(3.0, 6.5)
            qx, qy = px_ + math.cos(a) * ln, py_ + math.sin(a) * ln
            c0 = max(0, int((min(px_, qx) - 1 - float(xs[0])) * ppl * S))
            c1 = min(W, int((max(px_, qx) + 1 - float(xs[0])) * ppl * S) + 1)
            rr0 = max(0, int((min(py_, qy) - 1 - float(ys[0])) * ppl * S))
            rr1 = min(H, int((max(py_, qy) + 1 - float(ys[0])) * ppl * S) + 1)
            if c1 > c0 and rr1 > rr0:
                gx_ = xs[c0:c1][None, :]
                gy_ = ys[rr0:rr1][:, None]
                vx, vy = qx - px_, qy - py_
                t = np.clip(((gx_ - px_) * vx + (gy_ - py_) * vy) / (vx * vx + vy * vy), 0, 1)
                dd = np.hypot(gx_ - px_ - t * vx, gy_ - py_ - t * vy)
                sub = crack_id[rr0:rr1, c0:c1]
                sub[dd < 0.32] = i
            px_, py_ = qx, qy
            a += q.uniform(-0.7, 0.7)
    crack = (crack_id == i1) & (inside > 1.2)
    col = np.where(crack[..., None], ink * 1.15, col)
    # the ink edge round every stone (about 1 device px on a phone at 1x)
    col = np.where(((inside >= 0) & (inside < 0.75))[..., None], ink, col)
    # the joints' void: deep warm shadow, darkest just under the stone above it, with grit in it
    void = _rgb(dk(G["face"], 0.52))
    grit = _value_noise(xs, ys, 1.1, seed + 10)
    vcol = void[None, None, :] * (0.82 + 0.3 * np.clip(-ny_ * 0.5 + 0.5, 0, 1))[..., None]
    vcol = np.where((grit > 0.8)[..., None], vcol * 1.35, vcol)
    col = np.where((inside < 0)[..., None], vcol, col)
    # coverage: the band from just under the lip down to the uneven foot; the field below takes the foot's shadow
    cover = ((PY >= top - 1.2) & (PY <= foot_y[None, :] + 0.3)).astype(np.float32)
    under_lip = (PY < top) & (PY >= top - 1.2)
    col = np.where(under_lip[..., None], void[None, None, :] * 0.85, col)
    # down to the ground's own pixels: average each S x S block
    def down(a):
        return a.reshape(H // S, S, W // S, S, -1).mean(axis=(1, 3))
    col_d = down(col)
    cov_d = down(cover[..., None])
    band = arr[r0:r1].copy()
    rgb = band[..., :3]
    # the foot's contact shadow on the field (soft, fading over 6 lu)
    fy = foot_y.reshape(W // S, S).mean(axis=1)
    rows_lu = f["yTop"] + (r0 + np.arange(r1 - r0, dtype=np.float32) + 0.5) / ppl
    below = np.clip((rows_lu[:, None] - fy[None, :]) / 6.0, 0, 1)
    contact = 1.0 - 0.28 * (1.0 - below) * (rows_lu[:, None] > fy[None, :])
    rgb = rgb * contact[..., None]
    rgb = rgb * (1 - cov_d) + col_d * cov_d
    band[..., :3] = np.clip(rgb, 0, 1)
    band[..., 3:4] = np.maximum(band[..., 3:4], cov_d)
    out = arr.copy()
    out[r0:r1] = band
    return out


GROUND_PAINT = {"bronze_road": paint_cyclopean_wall}


def finish_ground(arr, ppl=None):
    """Opaque ground with a soft darker front lip toward the bottom (under the HUD)."""
    rgb, a = arr[..., :3], arr[..., 3:4]
    h = arr.shape[0]
    f = dict(FRAMES["ground"])
    if ppl:
        f["ppl"] = ppl
    rows = (np.arange(h, dtype=np.float32) / f["ppl"] + f["yTop"])[:, None, None]   # screen lu
    shade = np.clip((rows - 40) / 210, 0, 1) ** 1.3 * 0.42
    rgb = rgb * (1 - shade)
    # fill any gap with the darkest soil
    rgb = rgb * a + (1 - a) * rgb.mean(axis=(0, 1), keepdims=True) * 0.6
    return np.concatenate([np.clip(rgb, 0, 1), np.ones_like(a)], -1)


def render_ground(arena, out, install=True, log=print):
    ppl = GROUND_PPL.get(arena, FRAMES["ground"]["ppl"])
    st = Stage("ground", frame={"ppl": ppl})
    ground_scene(st, arena)
    raw = st.render(os.path.join(out, f"ground_{arena}_raw.png"))
    arr = sheet.load(raw)
    if arena in GROUND_PAINT:
        arr = GROUND_PAINT[arena](arr, st.f, GROUNDS[arena])
    arr = finish_ground(arr, ppl)
    os.remove(raw)
    dst = os.path.join(out, f"ground_{arena}.webp")
    size = save_webp(arr, dst, alpha=False, q=84)
    log(f"[ground.{arena}] {size // 1024} KB")
    if install:
        dest = os.path.join(REPO, "public", "art", "ground")
        os.makedirs(dest, exist_ok=True)
        shutil.copyfile(dst, os.path.join(dest, f"{arena}.webp"))
    return size



# -- the arenas' verge strips (item 55 audit 2, art-1) ----------------------------------------------------------------
# The age owns the ground and the arena owns the weather and a strip of props along the lane's back verge (DESIGN
# A11, amended 2026-12-25): never in the walking lane. A strip is transparent, drawn over the ground of every half whose
# ground kind takes it (`src/visuals/ageGround.ts` VERGE_ON): tar seeps belong to soil, beacons to a deck or the Moon.
VERGE_FRAME = {"yTop": -84.0, "height": 64.0}
VERGE_SY = (-38.0, -29.0)                                 # the verge band behind the lane (the lane's feet start at -16)


def _verge_runs(q, xa, xb, gap=(140, 420)):
    """Group centres along the verge at uneven spacing (a run of props, then a gap)."""
    x = xa + q.uniform(20, 120)
    while x < xb:
        yield x
        x += q.uniform(*gap)


def verge_tar_pits(st, q, xa, xb):
    """Tar seeps along the verge: flat glossy black pools with an oily edge, a slow bubble; blackened sedge round them;
    the long bones and a tusk of what the tar caught."""
    stain, edge, tar, sedge, bone, sheen = Geo(), Geo(), Geo(), Geo(), Geo(), Geo()
    # (review round 1 nit: matte ovals at a nearly even spacing read as holes in the grass) seeps in clusters with long
    # gaps between them: a pool, sometimes a smaller one or two beside it, each with a bright wet glint
    seeps = []
    for x in _verge_runs(q, xa, xb, (110, 560)):
        seeps.append((x, q.uniform(-36, -31), q.uniform(9, 24)))
        for _ in range(q.choice((0, 0, 1, 2))):
            seeps.append((x + q.choice((-1, 1)) * q.uniform(26, 48), q.uniform(-36, -30), q.uniform(5, 11)))
    for (x, sy, rx) in seeps:
        y = dpt(sy)
        # (in game at phone 1x: black ovals at the verge still read as holes) a raised oily rim the pool brims to, a
        # warm brown-black tar, a long sky glint across it
        rock(stain, (x, y, 0.1), (rx * 1.4, rx * 1.2, 0.1), seed=int(x), jag=0.26, p=2.0, cuts=3)
        rock(edge, (x, y, 0.6), (rx * 1.12, rx * 0.96, 0.7), seed=int(x) + 5, jag=0.2, p=2.0, cuts=3)
        rock(tar, (x, y, 1.0), (rx, rx * 0.84, 0.5), seed=int(x) + 5, jag=0.2, p=2.0, cuts=3)
        sheen.blob((x - rx * 0.12, y + rx * 0.25, 1.6), (rx * 0.62, 1.9, 0.05), p=2.0, cuts=2)
        sheen.blob((x + rx * 0.42, y + rx * 0.1, 1.6), (1.6, 1.3, 0.05), p=2.0, cuts=2)
        if q.random() < 0.6:
            br = q.uniform(1.8, 3.0)
            tar.blob((x + q.uniform(-0.4, 0.4) * rx, y, 0.5), (br, br, br * 0.6), p=2.0, cuts=2)
        for k in range(q.randint(2, 4)):                 # blackened sedge at the pool's back edge
            sx = x + q.uniform(-rx, rx)
            sh = q.uniform(6, 11)
            for j in range(3):
                a = q.uniform(-0.5, 0.5)
                sedge.capsule((sx + j * 1.4, y + rx, 0), (sx + j * 1.4 + math.sin(a) * sh * 0.6, y + rx, sh), 0.8, 0.25, segs=5, rings=2)
        if q.random() < 0.35:                            # a long bone half sunk at the pool's edge
            a = q.uniform(-0.3, 0.3)
            L = q.uniform(10, 16)
            bone.capsule((x + rx * 0.6, y - 2, 0.6), (x + rx * 0.6 + math.cos(a) * L, y - 2 + math.sin(a) * 3, 1.6), 1.8, 1.5)
    tx = xa + q.uniform(0.3, 0.45) * (xb - xa)            # the tusk rising out of one seep and curling over
    ty = dpt(-33)
    rock(stain, (tx, ty, 0.1), (36, 30, 0.1), seed=77, jag=0.24, p=2.0, cuts=3)
    rock(tar, (tx, ty, 0.26), (28, 22, 0.1), seed=78, jag=0.2, p=2.0, cuts=3)
    prev = (tx, ty, 0.2)
    for k in range(1, 10):
        th = math.radians(76 - 124 * (k - 0.5) / 9)
        nxt = (prev[0] + math.cos(th) * 4.6, prev[1], prev[2] + math.sin(th) * 4.6)
        bone.capsule(prev, nxt, 3.0 - 2.3 * (k - 1) / 9, 3.0 - 2.3 * k / 9)
        prev = nxt
    st.part(stain, 0x4A3E32, outline=0.0, highlight=False)
    st.part(edge, 0x7A6A58, outline=0.3, highlight=False)
    st.part(tar, 0x2A201A, outline=0.0, finish="gloss", highlight=False)
    st.part(sheen, None, glow=hx(0xE4E0D6))
    st.part(sedge, 0x4A4A30, outline=0.3, finish="hair")
    st.part(bone, 0xD8CCB2, outline=0.45)


def verge_frostfang(st, q, xa, xb):
    """The pass's snow: wind-shaped drifts along the verge with a long lee tail, frost-rimed boulders with snow caps,
    a few frozen stalks poking through."""
    gs, gs2, gr, gc, gk = Geo(), Geo(), Geo(), Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (90, 260)):
        sy = q.uniform(-37, -30)
        w = q.uniform(18, 52)
        rock(gs, (x, dpt(sy), 1.2), (w, 7, w * 0.12 + 2.5), seed=int(x), jag=0.22, p=2.0, cuts=3)
        rock(gs2, (x + w * 0.7, dpt(sy + 1), 0.8), (w * 0.8, 5, w * 0.06 + 1.6), seed=int(x) + 3, jag=0.3, p=2.0, cuts=3)
        if q.random() < 0.4:
            r = q.uniform(5, 9)
            rx = x - w * 0.6
            rock(gr, (rx, dpt(sy + 2), r * 0.6), (r * 1.3, r, r * 0.9), seed=int(x) + 11, jag=0.25, p=2.2, cuts=3)
            rock(gc, (rx - r * 0.1, dpt(sy + 2), r * 1.3), (r * 1.0, r * 0.8, r * 0.35), seed=int(x) + 13, jag=0.2, p=2.0, cuts=3)
        for k in range(q.randint(0, 3)):
            kx = x + q.uniform(-w, w)
            kh = q.uniform(6, 12)
            gk.capsule((kx, dpt(sy - 1), 0), (kx + q.uniform(-2, 2), dpt(sy - 1), kh), 0.6, 0.3, segs=5, rings=2)
    st.part(gs, 0xF2F6FA, outline=0.3)
    st.part(gs2, 0xDDE6EE, outline=0.0, highlight=False)
    st.part(gr, 0x7C8898, outline=0.4)
    st.part(gc, 0xF4F8FC, outline=0.25)
    st.part(gk, 0x8A8670, outline=0.25, finish="hair")


def verge_kingsmoat(st, q, xa, xb):
    """The moat country's verge: clumps of bulrushes with their brown heads, flag iris leaves, an old palisade stake
    leaning here and there."""
    gl, gh, gs = Geo(), Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (90, 280)):
        sy = q.uniform(-36, -30)
        y = dpt(sy)
        for k in range(q.randint(10, 20)):
            bx = x + q.uniform(-20, 20)
            h = q.uniform(14, 28)
            a = q.uniform(-0.18, 0.18)
            top = (bx + math.sin(a) * h, y, h)
            gl.capsule((bx, y, 0), top, 0.9, 0.4, segs=5, rings=2)
            if k % 3 == 0:                               # a bulrush head
                gh.capsule((top[0] - math.sin(a) * 4.5, y, h - 4.5), (top[0] - math.sin(a) * 0.5, y, h - 0.5), 1.8, 1.6, segs=8, rings=3)
        if q.random() < 0.3:
            sx = x + q.uniform(20, 40)
            lean = q.uniform(-4, 4)
            gs.capsule((sx, dpt(sy - 2), -1), (sx + lean, dpt(sy - 2), q.uniform(12, 18)), 1.8, 1.5)
    st.part(gl, 0x6E7E46, outline=0.3, finish="hair")
    st.part(gh, 0x6A4A30, outline=0.3)
    st.part(gs, 0x5E4E3C, outline=0.4)


def verge_powder_bay(st, q, xa, xb):
    """The bay's strand: marram grass in tussocks, bleached driftwood, a coil of old hawser, shells."""
    gg, gd, gr, gsh = Geo(), Geo(), Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (80, 260)):
        sy = q.uniform(-36, -30)
        y = dpt(sy)
        for k in range(q.randint(3, 6)):                 # a tussock
            tx = x + q.uniform(-22, 22)
            for j in range(8):
                a = q.uniform(-0.7, 0.7)
                h = q.uniform(11, 19)
                gg.capsule((tx + j * 1.1, y, 0), (tx + j * 1.1 + math.sin(a) * h, y, h * math.cos(a * 0.5)), 0.9, 0.25, segs=5, rings=2)
        r = q.random()
        if r < 0.45:                                     # driftwood, bleached, a stub of a branch
            L = q.uniform(18, 34)
            a = q.uniform(-0.15, 0.15)
            dx = x + 22
            gd.capsule((dx, y - 2, 2.0), (dx + L, y - 2 + a * 10, 2.4), 2.4, 1.8)
            gd.capsule((dx + L * 0.4, y - 2, 3.0), (dx + L * 0.5, y - 2, 8.0), 1.2, 0.8)
        elif r < 0.42:                                   # a coil of hawser
            cx = x + 26
            for k in range(3):
                rr = 5.6 - k * 1.5
                gr.lathe([(rr, 0), (rr + 1.3, 0.6), (rr, 1.2)], (cx, y - 2, 0.2 + k * 1.1), (cx, y - 2, 1.4 + k * 1.1), segs=16)
        for k in range(q.randint(0, 3)):
            sx = x + q.uniform(-30, 30)
            gsh.blob((sx, dpt(sy + q.uniform(-2, 3)), 0.5), (1.6, 1.3, 0.6), p=2.0, cuts=2)
    st.part(gg, 0x9CA068, outline=0.3, finish="hair")
    st.part(gd, 0xC8BCA8, outline=0.4)
    st.part(gr, 0x8A7A5C, outline=0.35)
    st.part(gsh, 0xF0E8DC, outline=0.25)


def verge_iron_front(st, q, xa, xb):
    """The front's verge: a low wall of sandbags in short runs, screw pickets with sagging wire between them."""
    gb, gp, gw = Geo(), Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (160, 420)):
        sy = q.uniform(-36, -32)
        y = dpt(sy)
        n = q.randint(3, 7)
        for k in range(n):                               # sandbags, two courses, each its own lumpy shape
            for c in range(2 if k < n - 1 else 1):
                bx = x + k * 9.0 + (4.5 if c else 0.0) + q.uniform(-0.8, 0.8)
                rock(gb, (bx, y, 2.6 + c * 4.6), (5.0, 4.0, 2.5), seed=int(bx) * 3 + c, jag=0.12, p=2.6, cuts=3)
        px = x + n * 9 + q.uniform(20, 40)
        prev = None
        for k in range(q.randint(2, 4)):                 # pickets and wire
            top = (px + q.uniform(-1.5, 1.5), dpt(sy - 2), q.uniform(12, 16))
            gp.capsule((px, dpt(sy - 2), -1), top, 0.9, 0.8)
            if prev:
                for zz in (0.5, 0.85):
                    for j in range(5):
                        t0, t1 = j / 5, (j + 1) / 5
                        p0 = (prev[0] + (top[0] - prev[0]) * t0, top[1], (prev[2] + (top[2] - prev[2]) * t0) * zz - 2.2 * math.sin(math.pi * t0))
                        p1 = (prev[0] + (top[0] - prev[0]) * t1, top[1], (prev[2] + (top[2] - prev[2]) * t1) * zz - 2.2 * math.sin(math.pi * t1))
                        gw.capsule(p0, p1, 0.35)
            prev = top
            px += q.uniform(22, 34)
    st.part(gb, 0x9A8C68, outline=0.4)
    st.part(gp, 0x4A4440, outline=0.3, finish="metal")
    st.part(gw, 0x3A3632, outline=0.2, finish="metal")


def verge_neon_harbor(st, q, xa, xb):
    """The harbour's rain: puddles along the verge taking the grey sky, a drain grate, wet stones at their edges."""
    gp, gl, gs, gg = Geo(), Geo(), Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (120, 360)):
        sy = q.uniform(-36, -31)
        w = q.uniform(16, 40)
        y = dpt(sy)
        rock(gp, (x, y, 0.2), (w, w * 0.8, 0.1), seed=int(x), jag=0.22, p=2.0, cuts=3)
        gl.blob((x - w * 0.2, y + w * 0.2, 0.32), (w * 0.4, 0.8, 0.05), p=2.0, cuts=2)
        for k in range(q.randint(1, 3)):
            s_ = q.uniform(1.6, 3.4)
            rock(gs, (x + q.uniform(-w, w), y + q.uniform(-w, w) * 0.6, s_ * 0.4), (s_ * 1.3, s_, s_ * 0.8), seed=int(x) + k, jag=0.2, p=2.4, cuts=2)
        if q.random() < 0.2:
            gx = x + w + 12
            for k in range(5):
                box(gg, (gx + k * 2.2 - 4.4, y, 0.3), (0.6, 6.0, 0.2), p=6, cuts=1)
    st.part(gp, 0x5C6672, outline=0.0, finish="gloss", highlight=False)
    st.part(gl, None, glow=hx(0xB8C4CE))
    st.part(gs, 0x6A6E76, outline=0.35)
    st.part(gg, 0x2E3036, outline=0.0)


def verge_orbital_ring(st, q, xa, xb):
    """The ring's verge: low marker beacons on short posts at uneven spacing, each with a mint lamp (a light with a
    reason: the edge of the way), and conduit boxes between them."""
    gp, gl, gb = Geo(), Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (110, 300)):
        y = dpt(q.uniform(-36, -32))
        gp.lathe([(3.6, 0), (3.0, 1.6), (1.6, 2.8), (1.4, 14.0), (2.6, 15.4), (2.6, 17.4)], (x, y, 0), (x, y, 17.4), segs=14)
        gl.sphere((x, y, 19.2), 2.1, cuts=2)
        if q.random() < 0.5:
            bx = x + q.uniform(24, 60)
            box(gb, (bx, y, 3.6), (8.0, 5.0, 3.6), p=8, cuts=1)
    st.part(gp, 0x5A5F6B, outline=0.35, finish="metal")
    st.part(gl, None, glow="#9CF0D4")
    st.part(gb, 0x7C828E, outline=0.35)


def verge_chrono_rift(st, q, xa, xb):
    """The rift's verge: clusters of the Moon's violet crystal breaking through, the tallest leaning outward."""
    from world.scenes.cosmic import B
    gc, gl = Geo(), Geo()
    for x in _verge_runs(q, xa, xb, (100, 300)):
        y = dpt(q.uniform(-36, -31))
        for k in range(q.randint(4, 8)):
            h = q.uniform(7, 20) * (1.0 if k else 1.4)
            a = q.uniform(-0.45, 0.45)
            bx = x + q.uniform(-13, 13)
            top = (bx + math.sin(a) * h, y, h * math.cos(a))
            r = h * 0.22
            gc.lathe([(r, 0), (r * 1.05, h * 0.75), (0.01, h)], (bx, y, 0), (top[0], y, top[2]), segs=6)
            if k == 0:
                gl.capsule((bx + math.sin(a) * h * 0.3, y - r, h * 0.3), (bx + math.sin(a) * h * 0.65, y - r, h * 0.62), r * 0.25, r * 0.15, segs=6,
                           rings=2)
    st.part(gc, 0x9A84D4, outline=0.4, finish="gloss")
    st.part(gl, None, glow="#D8CCF4")


VERGE = {"tar_pits": verge_tar_pits, "frostfang": verge_frostfang, "kingsmoat": verge_kingsmoat, "powder_bay": verge_powder_bay,
         "iron_front": verge_iron_front, "neon_harbor": verge_neon_harbor, "orbital_ring": verge_orbital_ring,
         "chrono_rift": verge_chrono_rift}


def render_verge(arena, out, install=True, log=print):
    """An arena's verge strip: transparent, the ground's camera and px per lu, screen y -84..-20 lu."""
    st = Stage("ground", frame=VERGE_FRAME)
    q = random.Random(sum(map(ord, arena)) * 17 + 5)
    VERGE[arena](st, q, X0 - 140, X0 + WIDTH + 140)
    raw = st.render(os.path.join(out, f"verge_{arena}_raw.png"))
    arr = sheet.load(raw)
    os.remove(raw)
    dst = os.path.join(out, f"verge_{arena}.webp")
    size = save_webp(arr, dst, alpha=True, q=84)
    log(f"[verge.{arena}] {size // 1024} KB")
    if install:
        dest = os.path.join(REPO, "public", "art", "ground", "verge")
        os.makedirs(dest, exist_ok=True)
        shutil.copyfile(dst, os.path.join(dest, f"{arena}.webp"))
    return size
