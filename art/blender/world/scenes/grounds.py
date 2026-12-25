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
    "orbital_ring": dict(top=0xB8BCC6, path=0xC4C8D0, rut=0xA0A6B0, grass=0x9AA0AC, face=0x9AA0AC, deep=0x23262E),
    "chrono_rift": dict(top=0x6A5A86, path=0x7A6A94, rut=0x584A72, grass=0x5A4C78, face=0x4C4064, deep=0x2E2640),
}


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
    # worn centre and wheel ruts
    if arena == "orbital_ring":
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
    st.part(g, None, glow="#9CF0D4")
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


ARENA_DECOR = {"tar_pits": decor_tar_pits, "frostfang": decor_frostfang, "kingsmoat": decor_kingsmoat,
               "powder_bay": decor_powder_bay, "iron_front": decor_iron_front, "neon_harbor": decor_neon_harbor,
               "orbital_ring": decor_orbital_ring, "chrono_rift": decor_chrono_rift}


def finish_ground(arr):
    """Opaque ground with a soft darker front lip toward the bottom (under the HUD)."""
    rgb, a = arr[..., :3], arr[..., 3:4]
    h = arr.shape[0]
    f = FRAMES["ground"]
    rows = (np.arange(h, dtype=np.float32) / f["ppl"] + f["yTop"])[:, None, None]   # screen lu
    shade = np.clip((rows - 40) / 210, 0, 1) ** 1.3 * 0.42
    rgb = rgb * (1 - shade)
    # fill any gap with the darkest soil
    rgb = rgb * a + (1 - a) * rgb.mean(axis=(0, 1), keepdims=True) * 0.6
    return np.concatenate([np.clip(rgb, 0, 1), np.ones_like(a)], -1)


def render_ground(arena, out, install=True, log=print):
    st = Stage("ground")
    ground_scene(st, arena)
    raw = st.render(os.path.join(out, f"ground_{arena}_raw.png"))
    arr = finish_ground(sheet.load(raw))
    os.remove(raw)
    dst = os.path.join(out, f"ground_{arena}.webp")
    size = save_webp(arr, dst, alpha=False, q=84)
    log(f"[ground.{arena}] {size // 1024} KB")
    if install:
        dest = os.path.join(REPO, "public", "art", "ground")
        os.makedirs(dest, exist_ok=True)
        shutil.copyfile(dst, os.path.join(dest, f"{arena}.webp"))
    return size
