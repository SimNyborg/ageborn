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
    g = Geo()
    for i in range(40):
        box(g, (xa + i * 44 + rnd.uniform(-4, 4), dpt(48), -4), (18, 16, 3), p=4)
    st.part(g, 0x9AA7AE, outline=0.5)
    g = Geo()
    box(g, ((xa + xb) / 2, (dpt(150) + dpt(260)) / 2, -5.4), ((xb - xa) / 2, (dpt(150) - dpt(260)) / 2, 2), p=8)
    st.part(g, 0x7F9AA8, outline=0.0, finish="gloss")
    g = Geo()
    for i in range(18):
        g.blob((xa + i * 100 + rnd.uniform(0, 40), dpt(rnd.uniform(165, 240)), -3.2), (20, 3, 0.3), p=2.0)
    st.part(g, 0xDCE8EE, outline=0.0, highlight=False)
    soil_rocks(st, G, rnd, xa, xb, 20)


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
