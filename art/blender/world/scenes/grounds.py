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
    g, g2 = Geo(), Geo()
    for i in range(110):
        x = rnd.uniform(xa, xb)
        sy = rnd.uniform(-24, 26)
        s = rnd.uniform(1.6, 4.2)
        rock(g if i % 3 else g2, (x, dpt(sy), s * 0.4), (s * 1.3, s * 1.1, s * 0.8), seed=i, jag=0.2, p=2.4, cuts=2)
    st.part(g, lt(G["top"], 0.12), outline=0.4)
    st.part(g2, dk(G["top"], 0.15), outline=0.4)
    # the grass edge where the lane meets the verge (tufts on both edges; the Chrono Rift's basalt moon has basalt chips)
    if arena == "chrono_rift":
        basalt_chips(st, rnd, xa, xb)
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
    x = xa + 80
    pools = []
    while x < xb - 60:
        sy = rnd.uniform(70, 190)
        rx = rnd.uniform(40, 80) * (0.8 + (sy - 60) / 200)
        pools.append((x, sy, rx))
        x += rx * 2 + rnd.uniform(80, 240)
    rim, tar, sheen = Geo(), Geo(), Geo()
    for px, sy, rx in pools:
        y = dpt(sy)
        rz = rx * 0.9
        rock(rim, (px, y, -8), (rx * 1.18, rz * 1.18, 9), seed=int(px), jag=0.12, p=2.4, cuts=3)
        tar.blob((px, y, -0.6), (rx, rz, 1.2), p=2.2, cuts=3)
        sheen.blob((px - rx * 0.3, y + rz * 0.35, 1.0), (rx * 0.42, rz * 0.16, 0.3), p=2.0, cuts=2)
        sheen.blob((px + rx * 0.3, y + rz * 0.2, 1.0), (rx * 0.08, rz * 0.08, 0.3), p=2.0, cuts=2)
        for b in range(rnd.randint(1, 3)):
            br = rnd.uniform(2, 5)
            tar.sphere((px + rnd.uniform(-0.5, 0.5) * rx, y + rnd.uniform(-0.4, 0.3) * rz, 0.6), br, cuts=2)
    st.part(rim, lt(G["face"], 0.06), outline=0.5)
    st.part(tar, 0x2A2224, outline=0.6, finish="gloss")
    st.part(sheen, 0xE8DCC8, outline=0.0, highlight=False)
    # shaded bones
    gb = Geo()
    for i in range(8):
        bx = xa + 120 + i * (xb - xa) / 8 + rnd.uniform(0, 80)
        by = dpt(rnd.uniform(60, 220))
        a = rnd.uniform(-0.5, 0.5)
        dx, dy = math.cos(a) * 18, math.sin(a) * 18
        gb.capsule((bx - dx, by - dy, -2), (bx + dx, by + dy, -2), 3.2)
        for e in (-1, 1):
            gb.sphere((bx + e * dx, by + e * dy + 3.6, -1.6), 4.4, cuts=2)
            gb.sphere((bx + e * dx, by + e * dy - 3.6, -1.6), 4.4, cuts=2)
    st.part(gb, 0xE8DCC4, outline=0.6)
    soil_rocks(st, G, rnd, xa, xb, 50)


def soil_rocks(st, G, rnd, xa, xb, n, color=None):
    g = Geo()
    for i in range(n):
        x = rnd.uniform(xa, xb)
        sy = rnd.uniform(44, 240)
        s = rnd.uniform(2, 6) * (1 + (sy - 30) / 180)
        rock(g, (x, dpt(sy), s * 0.3 - 6), (s * 1.3, s * 1.1, s * 0.9), seed=i + 300, jag=0.2, p=2.4, cuts=2)
    st.part(g, color if color is not None else mixc(G["top"], G["face"], 0.4), outline=0.5)


def decor_frostfang(st, G, rnd, xa, xb):
    g = Geo()
    for i in range(16):
        x = xa + i * 120 + rnd.uniform(-30, 30)
        rock(g, (x, dpt(rnd.uniform(60, 200)), -6), (rnd.uniform(40, 80), 40, 10), seed=i, jag=0.08, p=2.2, cuts=3)
    st.part(g, 0xF2F6FA, outline=0.3)
    g = Geo()
    for i in range(12):
        x = xa + i * 150 + rnd.uniform(-30, 30)
        y = dpt(rnd.uniform(60, 200))
        g.capsule((x, y, 0.5), (x + 20, y - 30, 0.5), 1.2).capsule((x + 20, y - 30, 0.5), (x + 8, y - 60, 0.5), 1.0)
    st.part(g, 0x9AAAB8, outline=0.0, highlight=False)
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
    g, g2 = Geo(), Geo()
    for i in range(8):
        x = xa + 120 + i * 210 + rnd.uniform(-40, 40)
        y = dpt(rnd.uniform(60, 160))
        rock(g, (x, y, -8), (62, 50, 10), seed=i, jag=0.1, p=2.4, cuts=3)
        g2.blob((x, y, -1), (44, 34, 1.5), p=2.2, cuts=3)
    st.part(g, dk(G["face"], 0.1), outline=0.5)
    st.part(g2, dk(G["face"], 0.4), outline=0.4, highlight=False)
    g = Geo()
    for i in range(30):
        x = xa + i * 60
        g.capsule((x, dpt(130), 0), (x, dpt(130), 18), 1.4)
    for i in range(29):
        x = xa + i * 60
        for k in range(6):
            a, b = k / 6, (k + 1) / 6
            g.capsule((x + 60 * a, dpt(130), 12 + 3 * math.sin(a * 12)), (x + 60 * b, dpt(130), 12 + 3 * math.sin(b * 12)), 0.6)
    st.part(g, 0x3A3632, outline=0.3, finish="metal")
    soil_rocks(st, G, rnd, xa, xb, 40)


def decor_neon_harbor(st, G, rnd, xa, xb):
    g, g2 = Geo(), Geo()
    for i in range(22):
        (g if i % 2 else g2).blob((xa + i * 80 + 38, (dpt(34) + dpt(104)) / 2, -3), (37, (dpt(34) - dpt(104)) / 2, 2), p=6, cuts=2)
    st.part(g, G["face"], outline=0.4)
    st.part(g2, dk(G["face"], 0.08), outline=0.4)
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(34), -0.5), ((xb - xa) / 2, 1.2, 0.6), p=4, cuts=2)
    st.part(g, None, glow="#7FE8C4")
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(104), -0.5), ((xb - xa) / 2, 1.2, 0.6), p=4, cuts=2)
    st.part(g, None, glow="#E89CC8")
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(110) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(110) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x30343E, outline=0.0, finish="gloss")


def decor_orbital_ring(st, G, rnd, xa, xb):
    g, g2 = Geo(), Geo()
    for i in range(30):
        (g if i % 2 else g2).blob((xa + i * 60 + 28, (dpt(36) + dpt(76)) / 2, -3), (27, (dpt(36) - dpt(76)) / 2, 2), p=6, cuts=2)
    st.part(g, G["top"], outline=0.4, finish="metal")
    st.part(g2, dk(G["top"], 0.06), outline=0.4, finish="metal")
    g = Geo()
    box(g, ((xa + xb) / 2, dpt(78), -0.5), ((xb - xa) / 2, 1.2, 0.6), p=4, cuts=2)
    st.part(g, None, glow="#7FE8C4")
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(80) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(80) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x23262E, outline=0.0)
    g = Geo()
    for i in range(90):
        g.sphere((rnd.uniform(xa, xb), dpt(rnd.uniform(96, 250)), -3.2), rnd.uniform(0.6, 1.4), cuts=1)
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
