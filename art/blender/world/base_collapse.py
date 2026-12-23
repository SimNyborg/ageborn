"""Collapse kits of the bases (DESIGN A11 destroyed collapse): per age, the 3D debris a falling base
throws and the rubble heaps its ruin settles into, in the base's own materials and palette.

The game cuts the base frame itself into the big tumbling pieces at runtime (src/visuals/adapters/
world/collapse); these sheets add what a frame cannot: small solid debris with real shading and
outlines (boulders and logs, sandstone blocks, masonry and timber, cannonballs and barrel staves,
bricks, girders and cogs, concrete slabs with rebar and sandbags, ceramic panels and collars, hull and armour plates),
two rubble heaps for the ruin, and a torn team banner scrap that flutters down.

Sheet contract (`public/art/bases/<age>.collapse.{png,json}`, `.hd` at 2.46 px/lu):

| Clip    | Frames | Content |
|---------|--------|---------|
| `piece` | 8      | one debris piece each, centred on the anchor (the game spins them about it) |
| `heap`  | 2      | a wide and a narrow rubble heap, centred on the anchor (the game seats the bottom edge on the ground) |
| `rag`   | 1      | a torn banner scrap, team coloured (`rag_team`) |

Run: `<venv>/bin/python art/blender/world/render_collapse.py --out <scratch> [--only stone,medieval]`.
"""
import math
import random
from types import SimpleNamespace

from ageborn_art.anim import Clip
from ageborn_art.geometry import Geo

from world.common import BASE_YAW, box, cyl, rock

PIECES = 8
HEAPS = 2

# -- palettes (the bases' own large-area colours, world/base_<age>.py) ---------------------------
P = {
    "stone": dict(stone="#8C7B68", stone_lt="#A08E78", stone_dk="#76685A", moss="#6E8B3D", moss_lt="#7E9A4A",
                  wood="#7A5E44", wood_dk="#5E4836", bone="#EDE3C8"),
    "bronze": dict(sand="#CDBE9E", sand_lt="#DCCFB2", sand_dk="#B0A282", verd="#4F8F7F", bronze="#B09C78",
                   wood="#8E7658", wood_dk="#5E4C3C", clay="#B98A66"),
    "medieval": dict(stone="#9A9C98", stone_lt="#AEB0AA", stone_dk="#7C7F80", mortar="#5E6166", wood="#7A5E44",
                     wood_dk="#5A4634", iron="#4A4E56", slate="#6B7682"),
    "gunpowder": dict(sand="#B8A88A", sand_lt="#CABB9C", sand_dk="#9A8C72", wood="#4A3B2E", wood_lt="#7A6652",
                      iron="#3C3F45", brass="#C9A227", earth="#857860"),
    "industrial": dict(brick="#8A6A63", brick_lt="#9C7C74", brick_dk="#735852", mortar="#B9AFA2", iron="#5B6168",
                       iron_lt="#767D86", iron_dk="#454A51", coal="#2B2A2E", copper="#B06A3B", slate="#403F45"),
    "modern": dict(concrete="#A29F96", concrete_lt="#B6B3A9", concrete_dk="#86837B", rebar="#6E5446",
                   olive="#62664A", khaki="#B8A67A", steel="#8C949C", gunmetal="#3A3F45"),
    # world wave D, job 3: the Spire's and the Star Ark's own materials (world/kit_wd.py, base_future.py,
    # base_cosmic.py); the kits threw the old models' mint strips, glowing crystals and a glow slab
    "future": dict(cer_lt="#CDCFD1", cer_mid="#B3B7BC", cer_sh="#989DA5", cer_core="#9398A0", char="#262A31",
                   char_lt="#3A3F48", char_lit="#4C525C", gunmetal="#4A5059", steel="#9AA1AA", glass="#2B3440",
                   glass_sky="#566A7C", hazard="#D8D6CC"),
    "cosmic": dict(armor="#C9C3DD", armor_lt="#D8D3EA", arm_core="#8E88A6", hull="#3A2D56", hull_lt="#4B3B6E",
                   hull_core="#2E2448", seam="#1E1630", glass="#241D36", glass_sky="#4E4670", trim="#ABA3C6",
                   char="#262A31"),
}


# -- shared debris shapes -----------------------------------------------------------------------
def boulder(rig, j, r, color, seed, cap=None, jag=0.18):
    g = Geo()
    rock(g, (0, 0, 0), r, seed=seed, jag=jag)
    rig.part(j, g, color)
    if cap:
        # a moss patch over one shoulder (a tilted cut of a slightly larger lump, not a flat lid)
        g = Geo()
        rock(g, (r[0] * 0.15, 0, r[2] * 0.1), (r[0] * 1.05, r[1] * 1.06, r[2] * 1.02), seed=seed, jag=jag)
        g.clip((r[0] * 0.1, 0, r[2] * 0.35), (-0.45, 0.0, -0.9))
        rig.part(j, g, cap, finish="hair")


def block(rig, j, r, color, rot=(0, 0, 0), chip=None, seed=0):
    """A cut stone or brick: a rounded box with a knocked-off corner."""
    g = Geo()
    box(g, (0, 0, 0), r, p=6, rot=rot)
    if chip:
        rnd = random.Random(seed)
        g.clip((r[0] * 0.55, 0, r[2] * 0.4), (0.7, rnd.uniform(-0.2, 0.2), 0.7))
    rig.part(j, g, color)


def beam(rig, j, length, w, color, dark, rot=(0, 0, 0), seed=0):
    """A timber beam with a splintered end (a broken palisade log, a roof joist)."""
    rnd = random.Random(seed)
    g = Geo()
    box(g, (-length * 0.08, 0, 0), (length * 0.42, w / 2, w / 2), p=5, rot=rot)
    rig.part(j, g, color)
    g = Geo()
    for k in range(4):
        a = rnd.uniform(-0.6, 0.6)
        x0 = length * 0.33
        g.blob((x0 + rnd.uniform(3, 9), rnd.uniform(-w * 0.3, w * 0.3), rnd.uniform(-w * 0.3, w * 0.3)),
               (rnd.uniform(4, 8), w * 0.12, w * 0.12), p=2.0, rot=(0, math.degrees(a), rnd.uniform(-20, 20)))
    rig.part(j, g, dark, outline=0.6)


def log(rig, j, length, r, color, end, seed=0):
    g = Geo().capsule((-length / 2, 0, 0), (length / 2, 0, 0), r, r * 0.92)
    rig.part(j, g, color)
    g = Geo()
    cyl(g, (length / 2 - 1.0, 0, 0), (length / 2 + 0.6, 0, 0), r * 0.8, bevel=0.3)
    rig.part(j, g, end, outline=0.5)


def plate(rig, j, w, h, color, rivet=None, rot=(0, 0, 0), bend=0.0):
    g = Geo()
    box(g, (0, 0, 0), (w / 2, 1.6, h / 2), p=7, rot=(rot[0], rot[1] + bend, rot[2]))
    rig.part(j, g, color, finish="metal")
    if rivet:
        g = Geo()
        for sx in (-1, 1):
            for sz in (-1, 1):
                g.sphere((sx * w * 0.36, -1.8, sz * h * 0.34), 1.1, cuts=2)
        rig.part(j, g, rivet, finish="metal", outline=0.4)


def ibeam(rig, j, length, color, dark):
    g = Geo()
    box(g, (0, 0, 3.6), (length / 2, 4.2, 1.0), p=6)
    box(g, (0, 0, -3.6), (length / 2, 4.2, 1.0), p=6)
    box(g, (0, 0, 0), (length / 2, 1.0, 3.6), p=6)
    rig.part(j, g, color, finish="metal")
    g = Geo()
    box(g, (length / 2 + 0.6, 0, 0), (0.8, 4.4, 4.6), p=4)
    rig.part(j, g, dark, finish="metal", outline=0.5)


def cog(rig, j, r, teeth, color, hub):
    g = Geo()
    cyl(g, (0, -2.2, 0), (0, 2.2, 0), r, bevel=0.6, segs=24)
    for k in range(teeth):
        a = 2 * math.pi * k / teeth
        box(g, (math.cos(a) * (r + 1.6), 0, math.sin(a) * (r + 1.6)), (1.8, 2.0, 1.4), p=4,
            rot=(0, -math.degrees(a), 0))
    rig.part(j, g, color, finish="metal")
    g = Geo()
    cyl(g, (0, -2.8, 0), (0, 2.8, 0), r * 0.32, bevel=0.4, segs=16)
    rig.part(j, g, hub, finish="metal", outline=0.5)


def slab_rebar(rig, j, r, color, rebar, seed=0):
    rnd = random.Random(seed)
    g = Geo()
    rock(g, (0, 0, 0), r, seed=seed, jag=0.08, p=4.0)
    rig.part(j, g, color)
    g = Geo()
    for k in range(2):
        z = rnd.uniform(-r[2] * 0.3, r[2] * 0.3)
        g.capsule((r[0] * 0.6, rnd.uniform(-2, 2), z), (r[0] + rnd.uniform(6, 11), rnd.uniform(-3, 3), z + rnd.uniform(-4, 6)), 0.9)
    rig.part(j, g, rebar, finish="metal", outline=0.5)


def crystal(rig, j, h, r, glow, core, tilt=0.0):
    g = Geo().lathe([(0, -h * 0.5), (r, -h * 0.1), (r * 0.8, h * 0.2), (0, h * 0.5)], (0, 0, 0), segs=6,
                    rot=(0, tilt, 0))
    rig.part(j, g, glow=glow, outline=0)
    g = Geo().lathe([(0, -h * 0.3), (r * 0.42, -h * 0.05), (0, h * 0.32)], (0, -r * 0.4, 0), segs=6, rot=(0, tilt, 0))
    rig.part(j, g, glow=core, outline=0)


def sandbag(rig, j, color, seed=0):
    g = Geo().blob((0, 0, 0), (11, 7, 5.4), p=2.6, rot=(0, random.Random(seed).uniform(-15, 15), 0))
    rig.part(j, g, color, finish="hair")
    g = Geo().capsule((-4, -6.4, 1.5), (4, -6.4, 1.5), 0.6)
    rig.part(j, g, "#8A7A58", outline=0.3)


def heap(rig, j, w, h, colors, seed, extras=None):
    """A low rubble mound: big dark lumps at the back, mixed blocks and slabs in front, small stones
    scattered on top and at the foot (sizes vary, so it reads as rubble, not a row of potatoes)."""
    rnd = random.Random(seed)
    n = int(w / 10)
    spots = []
    for k in range(n):
        u = (k + 0.5) / n
        x = -w / 2 + w * u + rnd.uniform(-5, 5)
        top = h * max(0.18, (1 - (2 * u - 1) ** 2)) ** 0.8
        spots.append((x, top))
    rows = ((2, 9, 1.15, 0.0), (0, -2, 0.9, 0.0), (1, -9, 0.5, 0.45))
    for row, (col_i, dy, scale, lift) in enumerate(rows):
        g = Geo()
        for x, top in spots:
            if row == 2 and rnd.random() < 0.45:
                continue
            big = rnd.random() < 0.25
            rx = rnd.uniform(6, 11) * scale * (1.5 if big else 1)
            rz = min(rx * 0.85, max(3.5, top * rnd.uniform(0.4, 0.7) * scale))
            if rnd.random() < 0.3 and row == 1:
                box(g, (x, dy, rz * 0.6 + top * lift), (rx, rx * 0.7, rz * 0.7), p=5,
                    rot=(rnd.uniform(-15, 15), rnd.uniform(-25, 25), rnd.uniform(-20, 20)))
            else:
                rock(g, (x, dy + rnd.uniform(-3, 3), rz * 0.55 + top * lift), (rx, rx * 0.8, rz),
                     seed=seed * 31 + row * 7 + int(x * 3), jag=0.24)
        rig.part(j, g, colors[col_i % len(colors)])
    # pebbles at the foot
    g = Geo()
    for k in range(int(w / 14)):
        x = rnd.uniform(-w * 0.55, w * 0.55)
        rock(g, (x, -12 + rnd.uniform(-2, 2), 1.5), (rnd.uniform(2.2, 4.2), 2.6, rnd.uniform(1.6, 2.6)), seed=seed + k * 13, jag=0.3)
    rig.part(j, g, colors[2 % len(colors)], outline=0.6)
    if extras:
        extras(rig, j, rnd)


# -- per-age kits -------------------------------------------------------------------------------
def kit_stone(rig, c):
    yield lambda j: boulder(rig, j, (13, 11, 10), c["stone"], 3, cap=c["moss"])
    yield lambda j: boulder(rig, j, (11, 9, 8), c["stone_lt"], 5)
    yield lambda j: boulder(rig, j, (9, 8, 6), c["stone_dk"], 7)
    yield lambda j: boulder(rig, j, (15, 9, 7), c["stone"], 11, cap=c["moss_lt"], jag=0.12)
    yield lambda j: log(rig, j, 30, 3.8, c["wood"], "#B8A47E", seed=1)
    yield lambda j: beam(rig, j, 26, 6, c["wood"], c["wood_dk"], seed=2)
    yield lambda j: (rig.part(j, Geo().capsule((-11, 0, -3), (11, 0, 4), 3.0, 1.6), c["bone"]))
    yield lambda j: boulder(rig, j, (7, 6, 5), c["stone_lt"], 13)


def kit_bronze(rig, c):
    yield lambda j: block(rig, j, (13, 9, 8), c["sand"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 8, 7), c["sand_lt"], rot=(0, 18, 8))
    yield lambda j: (rig.part(j, cyl(Geo(), (0, 0, -7), (0, 0, 7), 9, bevel=1.2, segs=20), c["sand_lt"]))
    yield lambda j: block(rig, j, (16, 6, 6), c["sand_dk"], rot=(0, -10, 0), chip=True, seed=4)
    yield lambda j: plate(rig, j, 16, 12, c["verd"], rivet=c["bronze"], bend=12)
    yield lambda j: beam(rig, j, 24, 5, c["wood"], c["wood_dk"], seed=6)
    yield lambda j: boulder(rig, j, (8, 7, 6), c["sand_dk"], 7)
    yield lambda j: block(rig, j, (8, 6, 5), c["clay"], rot=(10, 20, 0))


def kit_medieval(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["stone"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 7, 6), c["stone_lt"], rot=(0, 15, 6))
    yield lambda j: block(rig, j, (14, 7, 6), c["stone_dk"], rot=(0, -12, 0), chip=True, seed=3)
    yield lambda j: beam(rig, j, 30, 6, c["wood"], c["wood_dk"], seed=4)
    yield lambda j: beam(rig, j, 22, 5, c["wood_dk"], c["wood"], seed=5)
    yield lambda j: plate(rig, j, 14, 10, c["slate"], rot=(0, 25, 0))
    yield lambda j: boulder(rig, j, (8, 7, 6), c["stone_dk"], 7)
    yield lambda j: block(rig, j, (8, 6, 5), c["stone"], rot=(12, 30, 0))


def kit_gunpowder(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["sand"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 7, 6), c["sand_lt"], rot=(0, 15, 6))
    yield lambda j: (rig.part(j, Geo().sphere((0, 0, 0), 6.5, cuts=4), c["iron"], finish="metal"))
    yield lambda j: beam(rig, j, 28, 5, c["wood_lt"], c["wood"], seed=4)
    yield lambda j: plate(rig, j, 18, 6, c["wood"], rivet=c["iron"], bend=18)
    yield lambda j: boulder(rig, j, (9, 8, 6), c["earth"], 6, jag=0.25)
    yield lambda j: block(rig, j, (14, 6, 6), c["sand_dk"], rot=(0, -14, 0), chip=True, seed=7)
    yield lambda j: (rig.part(j, cyl(Geo(), (0, -1.2, 0), (0, 1.2, 0), 8, bevel=0.4, segs=22), c["iron"], finish="metal"),
                     rig.part(j, cyl(Geo(), (0, -1.6, 0), (0, 1.6, 0), 5.6, bevel=0.4, segs=22), c["wood"]))


def kit_industrial(rig, c):
    yield lambda j: block(rig, j, (11, 6, 5), c["brick"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 6, 5), c["brick_lt"], rot=(0, 20, 8))
    yield lambda j: (block(rig, j, (11, 6, 4), c["brick_dk"], rot=(0, 0, 0)),
                     rig.part(j, box(Geo(), (2, 0, 9), (11, 6, 4), p=6), c["brick"]))
    yield lambda j: ibeam(rig, j, 32, c["iron"], c["iron_dk"])
    yield lambda j: cog(rig, j, 9, 10, c["iron_lt"], c["copper"])
    yield lambda j: (rig.part(j, cyl(Geo(), (-12, 0, 0), (12, 0, 0), 5, bevel=0.8, segs=18), c["iron"], finish="metal"))
    yield lambda j: plate(rig, j, 16, 12, c["iron_dk"], rivet=c["iron_lt"], bend=14)
    yield lambda j: boulder(rig, j, (7, 6, 5), c["coal"], 8)


def kit_modern(rig, c):
    yield lambda j: slab_rebar(rig, j, (14, 9, 7), c["concrete"], c["rebar"], seed=1)
    yield lambda j: slab_rebar(rig, j, (11, 8, 6), c["concrete_lt"], c["rebar"], seed=2)
    yield lambda j: boulder(rig, j, (9, 8, 7), c["concrete_dk"], 3, jag=0.1)
    yield lambda j: sandbag(rig, j, c["khaki"], seed=4)
    yield lambda j: ibeam(rig, j, 30, c["steel"], c["gunmetal"])
    yield lambda j: plate(rig, j, 18, 10, c["olive"], rivet=c["gunmetal"], bend=20)
    yield lambda j: boulder(rig, j, (7, 6, 5), c["concrete"], 7, jag=0.1)
    yield lambda j: (rig.part(j, Geo().capsule((-12, 0, -2), (12, 0, 3), 0.9), c["rebar"], finish="metal", outline=0.5),
                     rig.part(j, Geo().capsule((-10, 1, 3), (11, 1, -3), 0.9), c["rebar"], finish="metal", outline=0.5))


def _arc(rig, j, r, h, t, deg, color, lit=None, seed=0):
    """A broken arc of a ring (a collar, a band): `deg` degrees of a ring of radius r, h tall and t thick, centred on
    the anchor, its ends cut at a slant; `lit` paints its upper bevel (light on dark)."""
    rnd = random.Random(seed)
    g = Geo().lathe([(r - t, -h / 2), (r, -h / 2), (r, h / 2), (r - t, h / 2)], (0, r - t / 2, 0), (0, r - t / 2, 1), segs=40)
    a0, a1 = math.radians(-90 - deg / 2), math.radians(-90 + deg / 2)
    for a, sgn in ((a0, -1), (a1, 1)):
        g.clip((math.cos(a) * r, r - t / 2 + math.sin(a) * r, 0), (-sgn * math.sin(a), sgn * math.cos(a), rnd.uniform(-0.3, 0.3)))
    rig.part(j, g, color, finish="metal")
    if lit:
        g = Geo().lathe([(r - t * 0.8, h / 2 - 1.2), (r - 0.2, h / 2 - 1.2), (r - 0.4, h / 2 + 0.2), (r - t * 0.7, h / 2 + 0.2)],
                        (0, r - t / 2, 0), (0, r - t / 2, 1), segs=40)
        for a, sgn in ((a0, -1), (a1, 1)):
            g.clip((math.cos(a) * r, r - t / 2 + math.sin(a) * r, 0), (-sgn * math.sin(a), sgn * math.cos(a), 0))
        rig.part(j, g, lit, outline=0)


def _panel(rig, j, w, h, color, edge, bend=0.0, rot=(0, 0, 0), seed=0):
    """A cladding panel torn from its drum: a thin curved slab with one darker joint edge (no rivets)."""
    rnd = random.Random(seed)
    g = Geo()
    box(g, (0, 0, 0), (w / 2, 1.3, h / 2), p=6, rot=(rot[0], rot[1] + bend, rot[2]))
    g.clip((w * 0.36, 0, h * 0.3), (0.8, rnd.uniform(-0.2, 0.2), 0.6))
    rig.part(j, g, color, finish="gloss")
    g = Geo()
    box(g, (-w / 2 + 0.9, -0.4, 0), (0.9, 1.45, h / 2 - 0.6), p=5, rot=(rot[0], rot[1] + bend, rot[2]))
    rig.part(j, g, edge, outline=0.3)


def _dead_lamp(rig, j, c, housing, lens):
    """A lamp torn off with its bracket, its lens dark (the lights die on their pieces)."""
    g = Geo()
    cyl(g, (0, -1.0, 0), (0, 2.0, 0), 4.0, 3.4, bevel=0.6, segs=16)
    rig.part(j, g, housing, finish="metal")
    g = Geo().blob((0, -1.6, 0), (2.6, 1.0, 2.6), p=2.0, cuts=3)
    rig.part(j, g, lens, finish="gloss", outline=0.3)
    g = Geo()
    box(g, (0, 2.6, -5.0), (1.2, 1.0, 4.0), p=5, rot=(0, 15, 0))
    rig.part(j, g, housing, finish="metal", outline=0.4)


def kit_future(rig, c):
    """The Spire's debris (world wave D, job 3): its ceramic panels in their tone groups, a charcoal collar arc with its
    lit bevel, a riser pipe in its bracket, a window slit, a fin, a plinth chunk with a pale hazard chevron and a dead
    lamp; no glow (the lamps die with the base)."""
    yield lambda j: _panel(rig, j, 20, 13, c["cer_lt"], c["cer_core"], bend=12, seed=1)
    yield lambda j: _arc(rig, j, 14, 7, 3.4, 70, c["char"], lit=c["char_lit"], seed=2)
    yield lambda j: _panel(rig, j, 15, 11, c["cer_mid"], c["cer_core"], bend=-18, rot=(0, 20, 0), seed=3)
    yield lambda j: (rig.part(j, Geo().capsule((-12, 0, -1), (12, 0, 2), 2.0), c["gunmetal"], finish="metal"),
                     rig.part(j, box(Geo(), (3, 0, 0.4), (2.2, 3.0, 3.0), p=5), c["char"], finish="metal", outline=0.4))
    yield lambda j: (rig.part(j, box(Geo(), (0, 0, 0), (7.0, 2.0, 5.0), p=6, rot=(0, 14, 0)), c["cer_lt"], finish="gloss"),
                     rig.part(j, box(Geo(), (0, -1.6, 0), (4.6, 0.8, 2.8), p=5, rot=(0, 14, 0)), c["glass"], finish="gloss",
                              outline=0.3))
    yield lambda j: (rig.part(j, Geo().slab([(-10, -4), (9, -4), (4, 6), (-6, 5)], 0, 2.4, rot=(0, -12, 0)), c["cer_sh"],
                              finish="gloss"),
                     rig.part(j, Geo().capsule((-10, -1.6, -4), (-6, -1.6, 5), 1.1), c["char"], outline=0.3))
    yield lambda j: (block(rig, j, (11, 6, 5), c["char"], rot=(0, 10, 0), chip=True, seed=7),
                     rig.part(j, Geo().slab([(-5, -2.2), (-1.4, -2.2), (2, 0.4), (-1.4, 3.0), (-5, 3.0), (-1.6, 0.4)], -6.4, 0.6,
                                            rot=(0, 10, 0)), c["hazard"], outline=0))
    yield lambda j: _dead_lamp(rig, j, c, c["char"], c["glass"])


def kit_cosmic(rig, c):
    """The Star Ark's debris (world wave D, job 3): a star-white armour band arc, a violet hull panel with its seam, a
    window strip with its mullions, a round port in its bezel, a landing leg, a visor band piece, an armour chunk and
    a dead beacon lamp; no glow (the plasma crystals and the glow slab were the old model's)."""
    yield lambda j: _arc(rig, j, 16, 8, 3.0, 64, c["armor"], lit=c["armor_lt"], seed=1)
    yield lambda j: _panel(rig, j, 18, 12, c["hull_lt"], c["seam"], bend=14, seed=2)
    yield lambda j: (rig.part(j, box(Geo(), (0, 0, 0), (10.0, 1.8, 3.6), p=6, rot=(0, 8, 0)), c["armor_lt"], finish="gloss"),
                     rig.part(j, box(Geo(), (0, -1.4, 0), (8.6, 0.8, 2.4), p=5, rot=(0, 8, 0)), c["glass"], finish="gloss",
                              outline=0.3),
                     rig.part(j, Geo().capsule((-3.0, -2.4, -2.2), (-2.6, -2.4, 2.4), 0.55).capsule((3.2, -2.4, -2.2), (3.6, -2.4, 2.4), 0.55),
                              c["armor_lt"], outline=0))
    yield lambda j: (rig.part(j, cyl(Geo(), (0, -1.2, 0), (0, 1.6, 0), 6.4, bevel=0.6, segs=24), c["armor"], finish="gloss"),
                     rig.part(j, cyl(Geo(), (0, -1.8, 0), (0, 1.0, 0), 4.2, bevel=0.4, segs=24), c["glass"], finish="gloss",
                              outline=0.3))
    yield lambda j: (rig.part(j, Geo().capsule((-11, 0, 4), (8, 0, -3), 1.6), c["trim"], finish="metal"),
                     rig.part(j, Geo().blob((9.5, 0, -3.6), (4.6, 3.6, 1.6), p=3.0, rot=(0, -20, 0)), c["armor"], finish="gloss"))
    yield lambda j: (_panel(rig, j, 16, 7, c["hull"], c["seam"], bend=-10, seed=6),
                     rig.part(j, box(Geo(), (0, -1.8, 0.6), (6.4, 0.6, 1.6), p=5, rot=(0, -10, 0)), c["glass_sky"], outline=0))
    yield lambda j: block(rig, j, (10, 6, 6), c["armor_lt"], rot=(0, 25, 10), chip=True, seed=8)
    yield lambda j: (rig.part(j, Geo().capsule((0, 0, -12), (1.0, 0, 4), 0.9), c["trim"], finish="metal", outline=0.5),
                     _dead_lamp(rig, j, c, c["char"], c["glass"]))


KITS = {"stone": kit_stone, "bronze": kit_bronze, "medieval": kit_medieval, "gunpowder": kit_gunpowder,
        "industrial": kit_industrial, "modern": kit_modern, "future": kit_future, "cosmic": kit_cosmic}

HEAP_COLORS = {
    "stone": ("stone", "stone_lt", "stone_dk"), "bronze": ("sand", "sand_lt", "sand_dk"),
    "medieval": ("stone", "stone_lt", "stone_dk"), "gunpowder": ("sand", "sand_lt", "sand_dk"),
    "industrial": ("brick", "brick_lt", "brick_dk"), "modern": ("concrete", "concrete_lt", "concrete_dk"),
    "future": ("cer_mid", "cer_lt", "char_lt"), "cosmic": ("armor", "armor_lt", "hull_lt"),
}


def heap_extras(age, c):
    """What sticks out of the rubble: beams, girders, rebar, a broken collar and a strut."""
    def extras(rig, j, rnd):
        g = Geo()
        if age in ("stone", "bronze", "medieval", "gunpowder"):
            wood = c.get("wood_lt", c.get("wood"))
            for k in range(2):
                x = rnd.uniform(-30, 30)
                box(g, (x, -2, 12), (16, 2.6, 2.6), p=5, rot=(0, rnd.uniform(-40, 40), rnd.uniform(-20, 20)))
            rig.part(j, g, wood)
        elif age in ("industrial", "modern"):
            col = c.get("iron", c.get("steel"))
            for k in range(2):
                x = rnd.uniform(-30, 30)
                box(g, (x, -2, 12), (18, 1.6, 1.6), p=6, rot=(0, rnd.uniform(-45, 45), rnd.uniform(-20, 20)))
            rig.part(j, g, col, finish="metal")
        else:
            # (world wave D, job 3: a broken collar or band and a strut stick out of the Future and Cosmic heaps, in
            # place of a glowing crystal shard: the new models carry no crystals)
            x = rnd.uniform(-24, 18)
            gg = Geo().capsule((x - 9, -3, 8), (x + 9, -5, 15), 1.4)
            rig.part(j, gg, c.get("gunmetal", c.get("trim")), finish="metal")
            gg = Geo()
            box(gg, (x + 14, -6, 11), (7.0, 1.6, 2.4), p=6, rot=(0, -30, rnd.uniform(-20, 20)))
            rig.part(j, gg, c.get("char", c.get("hull_lt")), finish="metal", outline=0.5)
    return extras


def rag(rig, j):
    """A torn banner scrap (team coloured), a little bent."""
    pts = [(-9, 8), (2, 9), (9, 6), (11, -1), (6, -4), (8, -9), (1, -7), (-3, -10), (-6, -5), (-10, -6)]
    g = Geo().slab(pts, 0, 1.4, rot=(0, 0, 18))
    rig.part(j, g, team=True, outline=0.5)


def kit_module(age):
    c = P[age]

    def build(rig):
        rig.joint("pieces", "root", (0, 0, 0))
        for i, make in enumerate(KITS[age](rig, c)):
            j = rig.joint(f"p{i}", "pieces", (0, 0, 0), hidden=True)
            make(j)
        cols = [c[k] for k in HEAP_COLORS[age]]
        for i, (w, h) in enumerate(((150, 30), (84, 24))):
            j = rig.joint(f"h{i}", "root", (0, 0, 0), hidden=True)
            heap(rig, j, w, h, cols, seed=17 + i * 5, extras=heap_extras(age, c))
        j = rig.joint("rag", "root", (0, 0, 0), hidden=True)
        rag(rig, j)

    mod = _kit_namespace(age, f"{age}_kit", f"{age}.collapse", build, f"base.{age}.collapse", f"{age} collapse kit")
    if age in WD_AGE_KIT_KINDS:
        # world wave D, job 3: the Spire's and the Star Ark's kits take their models' light structure and material
        # kinds, as the skins' kits do (skin_kit_module)
        from ageborn_art import look
        from world import kit_wa as KW
        from world import look_world as LW
        LW.opt_in(mod, WD_AGE_KIT_KINDS[age](c), highlight=1.6, shade=KW.SHADE_WORLD)
        mod.LOOK_OUTLINE = (1.9, 0.5, 0.45, look.UNIT_OUTLINE_V4[3])
    return mod


# world wave D, job 3: the material kinds of the Future and Cosmic age kits (the charcoal and the hulls take none,
# as on the bases)
WD_AGE_KIT_KINDS = {
    "future": lambda c: {c["cer_lt"]: "ceramic", c["cer_mid"]: "ceramic", c["cer_sh"]: "ceramic", c["gunmetal"]: "iron",
                         c["steel"]: "iron", c["glass"]: "glass"},
    "cosmic": lambda c: {c["armor"]: "ceramic", c["armor_lt"]: "ceramic", c["trim"]: "iron", c["glass"]: "glass"},
}


# -- base skin models' own kits (PLAN 2c: strong material changes; art/bases/skins/<skin>.collapse) ------
SKIN_P = {
    "rose_keep": dict(stone="#D0A69C", stone_lt="#DAB4AA", stone_dk="#AB857E", trim="#ECDFCF", trim_dk="#CDBBA8",
                      wood="#7A5E44", wood_dk="#5A4634", leaf="#4C7A30", leaf_lt="#79A84C", bloom="#8E2A4A",
                      bloom_lt="#B9476B", pink="#C9637F", pink_lt="#E790A8", slate="#6F6062"),
    "mossy_den": dict(bark="#6A4E3A", bark_lt="#7E604A", bark_dk="#56402F", bark_dkr="#45352A", heart="#B48C62",
                      rings="#9A764F", stone="#8C7B68", stone_lt="#A08E78", stone_dk="#76685A", moss="#6E8B3D",
                      moss_lt="#7E9A4A", shelf="#C2A26E", shelf_rim="#E9D8B4", shelf_dk="#9A7A52", glow="#F1F0C8",
                      glow_stem="#D9D2B0", cream="#EDE3C8"),
    "coral_fort": dict(stone="#A2A7AA", stone_lt="#B2B7B9", stone_dk="#878D92", stone_pink="#B4A6A1", coral="#D8907A",
                       coral_lt="#E8AA96", brain="#D6B061", brain_dk="#B08A44", star="#E07A4F", wood="#5E4A38",
                       wood_lt="#7E654C", wood_dk="#47382B", iron="#3C3F45", shell="#F0E2CC", shell_pink="#E7B7A2",
                       cream="#EFE6CF"),
    "copper_foundry": dict(stone="#CFC6B2", stone_lt="#DDD5C3", stone_dk="#B3A994", verd="#4F8F7F", verd_lt="#67A594",
                           verd_dk="#3E7366", copper="#C27A48", copper_lt="#D9935E", copper_dk="#99593A", brass="#C9A54A",
                           iron="#5B6168", iron_dk="#454A51"),
    "desert_bunker": dict(sand="#CDB88A", sand_lt="#DCC9A0", sand_dk="#B39E72", adobe="#C8A27C", adobe_dk="#AE8963",
                          bag="#C9B48A", wood="#7A5F48", wood_dk="#5E4836", tin="#B9B2A0", olive="#7C7D58", rebar="#6E5446",
                          frond="#6E8C3E", frond_lt="#86A24C", steel="#8C949C"),
}


def rose_tuft(rig, j, c, seed=0, r=4.6):
    """A torn-off tuft of the climbing roses: leaves round one or two blooms."""
    from world.base_skins_kit import Roses
    rnd = random.Random(seed)
    ro = Roses(c["bloom"], c["bloom_lt"], "#5C1A31", c["leaf"], c["leaf_lt"], "#5C6B36")
    for k in range(6):
        a = 360.0 * k / 6 + rnd.uniform(-20, 20)
        ro.leaf((math.cos(math.radians(a)) * 2.0, -1.0, math.sin(math.radians(a)) * 2.0), 6.0, a, light=k % 2 == 0)
    ro.bloom((0.0, -3.4, 0.6), r)
    ro.parts(rig, j)


def kit_rose_keep(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["stone"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 7, 6), c["stone_lt"], rot=(0, 15, 6))
    yield lambda j: block(rig, j, (14, 7, 6), c["stone_dk"], rot=(0, -12, 0), chip=True, seed=3)
    yield lambda j: block(rig, j, (9, 6, 6), c["trim"], rot=(10, 25, 0), chip=True, seed=4)
    yield lambda j: beam(rig, j, 28, 6, c["wood"], c["wood_dk"], seed=5)
    yield lambda j: rose_tuft(rig, j, c, seed=6, r=4.8)
    yield lambda j: plate(rig, j, 14, 10, c["slate"], rot=(0, 25, 0))
    yield lambda j: rose_tuft(rig, j, c, seed=8, r=4.0)


def rose_keep_extras(c):
    """Beams, a cream trim block and torn roses sticking out of the Rose Keep's rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            box(g, (x, -2, 12), (16, 2.6, 2.6), p=5, rot=(0, rnd.uniform(-40, 40), rnd.uniform(-20, 20)))
        rig.part(j, g, c["wood"])
        g = Geo()
        box(g, (rnd.uniform(-20, 20), -6, 9), (6, 4, 4), p=5, rot=(0, rnd.uniform(-30, 30), 0))
        rig.part(j, g, c["trim"])
        from world.base_skins_kit import Roses
        ro = Roses(c["pink"], c["pink_lt"], "#86283F", c["leaf"], c["leaf_lt"], "#5C6B36")
        for k in range(3):
            x = rnd.uniform(-32, 32)
            for a in (30, 150, 90):
                ro.leaf((x, -12, 9 + rnd.uniform(0, 5)), 5.4, a + rnd.uniform(-20, 20), light=a == 90)
            ro.bloom((x, -14, 13 + rnd.uniform(0, 4)), 4.2)
        ro.parts(rig, j)
    return extras


def bark_shard(rig, j, c, w, h, seed=0, curve=0.35):
    """A curved shard of the stump's shell: grooved bark outside, pale heartwood on the broken edges."""
    rnd = random.Random(seed)
    g = Geo()
    box(g, (0, 0, 0), (w / 2, 2.6, h / 2), p=4, rot=(0, rnd.uniform(-10, 10), 0))
    rig.part(j, g, c["heart"])
    g = Geo()
    box(g, (0, -1.4, 0), (w / 2 - 1.2, 2.2, h / 2 - 1.0), p=4, rot=(0, rnd.uniform(-10, 10), 0))
    rig.part(j, g, c["bark"])
    g = Geo()
    for k in range(3):
        x = -w * 0.3 + k * w * 0.3 + rnd.uniform(-1, 1)
        g.capsule((x, -3.8, -h * 0.36), (x + rnd.uniform(-1.5, 1.5), -3.8, h * 0.36), 0.7)
    rig.part(j, g, glow=c["bark_dkr"], outline=0)


def stump_log(rig, j, c, length, r, seed=0):
    """A broken log of the stump: bark round it, growth rings on the cut end, splinters on the other."""
    rnd = random.Random(seed)
    g = Geo().capsule((-length / 2, 0, 0), (length / 2, 0, 0), r, r * 0.92)
    rig.part(j, g, c["bark"])
    g = Geo()
    cyl(g, (length / 2 - 1.0, 0, 0), (length / 2 + 0.6, 0, 0), r * 0.82, bevel=0.3)
    rig.part(j, g, c["heart"], outline=0.5)
    g = Geo()
    for rr in (r * 0.3, r * 0.58):
        cyl(g, (length / 2 + 0.5, 0, 0), (length / 2 + 0.9, 0, 0), rr, rr, bevel=0.0)
    rig.part(j, g, glow=c["rings"], outline=0)
    g = Geo()
    for k in range(4):
        a = rnd.uniform(0, 2 * math.pi)
        g.blob((-length / 2 - rnd.uniform(1, 4), math.cos(a) * r * 0.5, math.sin(a) * r * 0.5),
               (rnd.uniform(3, 6), r * 0.18, r * 0.18), p=2.0)
    rig.part(j, g, c["heart"], outline=0.5)


def shelf_chunk(rig, j, c):
    """A broken-off shelf fungus: a tan top with a cream rim and a dark gilled underside."""
    g = Geo().blob((0, 0, -1.6), (13, 9, 4.2), p=2.4, cuts=5)
    g.clip((0, 0, 0), (0, 0, 1))
    rig.part(j, g, c["shelf"])
    g = Geo().blob((0, 0, -1.8), (14, 10, 1.9), p=2.4, cuts=5)
    g.clip((0, 0, -0.4), (0, 0, 1))
    rig.part(j, g, c["shelf_rim"])
    g = Geo().blob((0, 1, -3.4), (11, 7.4, 3.0), p=2.2, cuts=5)
    g.clip((0, 0, -1.8), (0, 0, 1))
    rig.part(j, g, c["shelf_dk"])


def glow_tuft(rig, j, c, seed=0):
    """A clump of moss torn off with three glowing mushrooms in it."""
    rnd = random.Random(seed)
    g = Geo()
    rock(g, (0, 0, 0), (9, 7, 4), seed=seed, jag=0.25, p=2.4)
    rig.part(j, g, c["moss"], finish="hair")
    st, cap = Geo(), Geo()
    for k in range(3):
        x = -4 + k * 4 + rnd.uniform(-1, 1)
        h = rnd.uniform(5, 8)
        st.capsule((x, -1, 2), (x, -1, 2 + h), 0.9, 0.7, segs=8, rings=2)
        r = rnd.uniform(2.6, 3.6)
        cap.lathe([(0, 0), (r, 0), (r * 0.8, r * 0.45), (0.1, r * 0.7)], (x, -1, 2 + h - 0.5), segs=12)
    rig.part(j, st, c["glow_stem"], outline=0.4)
    rig.part(j, cap, glow=c["glow"], outline=0.4)


def kit_mossy_den(rig, c):
    yield lambda j: bark_shard(rig, j, c, 22, 16, seed=1)
    yield lambda j: stump_log(rig, j, c, 26, 5.5, seed=2)
    yield lambda j: boulder(rig, j, (12, 10, 9), c["stone"], 3, cap=c["moss"])
    yield lambda j: bark_shard(rig, j, c, 14, 20, seed=4)
    yield lambda j: shelf_chunk(rig, j, c)
    yield lambda j: glow_tuft(rig, j, c, seed=6)
    yield lambda j: (rig.part(j, Geo().blob((0, 0, 0), (12, 2.6, 3.2), p=2.0, cuts=4, taper=(1.0, 0.15)), c["bark_lt"]))
    yield lambda j: boulder(rig, j, (8, 7, 6), c["stone_dk"], 7)


def mossy_den_extras(c):
    """Broken logs, bark shards, moss and glowing mushrooms in the stump's rubble."""
    def extras(rig, j, rnd):
        g, ends = Geo(), Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            a = rnd.uniform(-35, 35)
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            g.capsule((x - ca * 15, -2, 10 - sa * 15), (x + ca * 15, -2, 10 + sa * 15), 4.2, 3.8)
            cyl(ends, (x + ca * 15.2, -2, 10 + sa * 15.2), (x + ca * 16.2, -2, 10 + sa * 16.2), 3.4, bevel=0.2)
        rig.part(j, g, c["bark"])
        rig.part(j, ends, c["heart"], outline=0.5)
        g = Geo()
        for k in range(3):
            rock(g, (rnd.uniform(-34, 34), -8, 8 + rnd.uniform(0, 5)), (7, 5, 3), seed=k + 70, jag=0.3, p=2.4)
        rig.part(j, g, c["moss"], finish="hair")
        st, cap = Geo(), Geo()
        for k in range(4):
            x = rnd.uniform(-36, 36)
            h = rnd.uniform(4, 7)
            st.capsule((x, -12, 4), (x, -12, 4 + h), 0.8, 0.6, segs=8, rings=2)
            cap.lathe([(0, 0), (3.0, 0), (2.4, 1.4), (0.1, 2.2)], (x, -12, 4 + h - 0.5), segs=12)
        rig.part(j, st, c["glow_stem"], outline=0.4)
        rig.part(j, cap, glow=c["glow"], outline=0.4)
    return extras


def coral_chunk(rig, j, c, seed=0):
    """A broken-off branch of pink coral: a stub with two forks and knobbly lighter tips."""
    rnd = random.Random(seed)
    g, t = Geo(), Geo()
    p0, p1 = (-6.0, 0.0, -5.0), (0.0, 0.0, 2.0)
    g.capsule(p0, p1, 2.6, 2.2, segs=10, rings=2)
    for d in (-1, 1):
        a = math.radians(90 + d * rnd.uniform(28, 40))
        q = (p1[0] + math.cos(a) * 9.0, 0.0, p1[2] + math.sin(a) * 9.0)
        g.capsule(p1, q, 2.1, 1.7, segs=10, rings=2)
        t.sphere(q, 2.1, cuts=2)
    rig.part(j, g, c["coral"], outline=0.4)
    rig.part(j, t, c["coral_lt"], outline=0.3)


def brain_lump(rig, j, c, r=7.0):
    g = Geo().blob((0, 0, 0), (r, r * 0.9, r * 0.72), p=2.2, cuts=5)
    rig.part(j, g, c["brain"])
    g = Geo()
    for k in range(3):
        z = -r * 0.3 + k * r * 0.3
        pts = [(math.cos(math.radians(a)) * r * 0.98 * math.cos(z / r), math.sin(math.radians(a)) * r * 0.9 * math.cos(z / r) * 1.01,
                z + math.sin(math.radians(a * 3)) * 0.8) for a in range(200, 345, 15)]
        for a, b in zip(pts, pts[1:]):
            g.capsule(a, b, 0.5, segs=6, rings=1)
    rig.part(j, g, glow=c["brain_dk"], outline=0)


def kit_coral_fort(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["stone"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 7, 6), c["stone_pink"], rot=(0, 15, 6))
    yield lambda j: coral_chunk(rig, j, c, seed=3)
    yield lambda j: beam(rig, j, 28, 6, c["wood"], c["wood_dk"], seed=4)
    yield lambda j: (rig.part(j, Geo().sphere((0, 0, 0), 6.0, cuts=4), c["iron"], finish="metal"))
    yield lambda j: (rig.part(j, Geo().star((0, 0, 0), 8.0, 3.4, 2.6, points=5, rot=(0, 12, 0)), c["star"], outline=0.5))
    yield lambda j: brain_lump(rig, j, c)
    yield lambda j: block(rig, j, (14, 7, 6), c["stone_dk"], rot=(0, -12, 0), chip=True, seed=8)


def coral_fort_extras(c):
    """Broken hull planks, coral branches and shells in the sea fort's rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            box(g, (x, -2, 12), (16, 2.4, 2.4), p=5, rot=(0, rnd.uniform(-40, 40), rnd.uniform(-20, 20)))
        rig.part(j, g, c["wood_lt"])
        g, t = Geo(), Geo()
        for k in range(3):
            x = rnd.uniform(-34, 34)
            b = (x, -10, 6 + rnd.uniform(0, 4))
            for d in (-1, 1):
                a = math.radians(90 + d * rnd.uniform(20, 40))
                q = (b[0] + math.cos(a) * 7, b[1], b[2] + math.sin(a) * 7)
                g.capsule(b, q, 1.7, 1.4, segs=8, rings=1)
                t.sphere(q, 1.8, cuts=2)
        rig.part(j, g, c["coral"], outline=0.4)
        rig.part(j, t, c["coral_lt"], outline=0.3)
        g = Geo()
        for k in range(4):
            x = rnd.uniform(-38, 38)
            g.blob((x, -13, 3.0), (3.2, 1.2, 2.6), p=2.2, cuts=3, rot=(0, rnd.uniform(-30, 30), 0))
        rig.part(j, g, c["shell"], outline=0.4)
    return extras


def copper_pipe(rig, j, c, length=24.0, r=3.0):
    """A torn length of copper pipe with a flange at one end and a ragged split at the other."""
    g = Geo().capsule((-length / 2, 0, 0), (length / 2, 0, 0), r, r, segs=12, rings=2)
    rig.part(j, g, c["copper"], finish="metal")
    g = Geo()
    cyl(g, (-length / 2 + 0.6, 0, 0), (-length / 2 + 2.6, 0, 0), r + 1.3, bevel=0.4, segs=14)
    rig.part(j, g, c["copper_dk"], finish="metal", outline=0.4)
    g = Geo()
    cyl(g, (length / 2 + 0.2, 0, 0), (length / 2 + 0.8, 0, 0), r * 0.62, bevel=0.1, segs=12)
    rig.part(j, g, glow="#3A2A22", outline=0)


def kit_copper_foundry(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["stone"], chip=True, seed=1)
    yield lambda j: block(rig, j, (10, 7, 6), c["stone_lt"], rot=(0, 15, 6))
    yield lambda j: copper_pipe(rig, j, c)
    yield lambda j: plate(rig, j, 16, 12, c["verd"], rivet=c["copper_lt"], bend=14)
    yield lambda j: cog(rig, j, 7.0, 8, c["brass"], c["copper_dk"])
    yield lambda j: plate(rig, j, 14, 10, c["copper"], rivet=c["copper_dk"], rot=(0, 20, 0), bend=-12)
    yield lambda j: ibeam(rig, j, 26, c["iron"], c["iron_dk"])
    yield lambda j: block(rig, j, (14, 7, 6), c["stone_dk"], rot=(0, -12, 0), chip=True, seed=8)


def copper_foundry_extras(c):
    """Copper pipes, a bent verdigris plate and a girder sticking out of the copper works' rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            a = math.radians(rnd.uniform(-35, 35))
            g.capsule((x - math.cos(a) * 14, -2, 10 - math.sin(a) * 14), (x + math.cos(a) * 14, -2, 10 + math.sin(a) * 14), 2.6, 2.6)
        rig.part(j, g, c["copper"], finish="metal")
        g = Geo()
        box(g, (rnd.uniform(-24, 24), -6, 11), (9, 1.4, 7), p=7, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-20, 20)))
        rig.part(j, g, c["verd"], finish="metal")
        g = Geo()
        x = rnd.uniform(-30, 30)
        box(g, (x, -2, 12), (18, 1.6, 1.6), p=6, rot=(0, rnd.uniform(-45, 45), rnd.uniform(-20, 20)))
        rig.part(j, g, c["iron"], finish="metal")
    return extras


def frond(rig, j, c, seed=0):
    """A torn-off palm frond: a curved spine with paired leaflets."""
    from world.base_skins_kit import leaf
    g, gl = Geo(), Geo()
    pts = [(-10 + 4 * i, 0, 3 - 0.35 * (i - 2.5) ** 2) for i in range(6)]
    for a, b in zip(pts, pts[1:]):
        g.capsule(a, b, 0.7, 0.55, segs=6, rings=1)
    for i, p in enumerate(pts[1:], 1):
        for side in (-1, 1):
            leaf(gl if (i + side) % 2 else g, p, 6.0 - i * 0.6, 1.8, (0 if i < 3 else -20) + side * 60, tilt=-20)
    rig.part(j, g, c["frond"], finish="hair", outline=0.4)
    rig.part(j, gl, c["frond_lt"], finish="hair", outline=0.4)


def kit_desert_bunker(rig, c):
    yield lambda j: slab_rebar(rig, j, (12, 8, 6), c["sand"], c["rebar"], seed=1)
    yield lambda j: block(rig, j, (10, 7, 6), c["adobe"], rot=(0, 15, 6), chip=True, seed=2)
    yield lambda j: sandbag(rig, j, c["bag"], seed=3)
    yield lambda j: plate(rig, j, 18, 9, c["tin"], rot=(0, 20, 0), bend=16)
    yield lambda j: log(rig, j, 22, 2.4, c["wood"], c["adobe"], seed=5)
    yield lambda j: frond(rig, j, c, seed=6)
    yield lambda j: sandbag(rig, j, c["bag"], seed=7)
    yield lambda j: slab_rebar(rig, j, (9, 6, 5), c["sand_dk"], c["rebar"], seed=8)


def desert_bunker_extras(c):
    """Rebar, a bent corrugated sheet, sandbags and a beam end sticking out of the outpost's rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-30, 30)
            g.capsule((x, -2, 8), (x + rnd.uniform(-8, 8), -4, 18 + rnd.uniform(0, 6)), 0.8)
        rig.part(j, g, c["rebar"], finish="metal", outline=0.4)
        g = Geo()
        box(g, (rnd.uniform(-24, 24), -6, 11), (10, 1.2, 6), p=7, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-20, 20)))
        rig.part(j, g, c["tin"], finish="metal")
        g = Geo()
        for k in range(3):
            g.blob((rnd.uniform(-36, 36), -10, 5), (5.2, 4.2, 3.0), p=2.6, rot=(0, rnd.uniform(-15, 15), rnd.uniform(-40, 40)))
        rig.part(j, g, c["bag"], finish="hair")
        g = Geo()
        x = rnd.uniform(-20, 20)
        g.capsule((x - 10, -3, 12), (x + 10, -3, 16), 2.0)
        rig.part(j, g, c["wood"])
    return extras


# -- round 2: Frost Cave, Gilded Ziggurat, Snowbound Keep, Midnight Neon, Crystal Spire, Nebula Ark ----------
SKIN_P.update({
    "frost_cave": dict(rock="#868994", rock_lt="#989BA6", rock_dk="#71737E", ice="#CFE6F0", ice_lt="#E4F2F7", crys="#B6D9E8",
                       crys_dk="#7FA9BF", crys_glow="#EAF7FC", snow="#F2F4F4", snow_dk="#DCE3E7", bone="#EDE3C8"),
    "gilded_ziggurat": dict(sand="#CDBE9E", sand_lt="#E3D8BE", sand_dk="#A99A7A", gold="#E3B84E", gold_lt="#F2D58A",
                            gold_dk="#B98F35", terra="#B66E52", wood="#8E7658", wood_dk="#5E4C3C"),
    "snowy_keep": dict(slate="#6E7985", slate_lt="#808B98", slate_dk="#5B6571", snow="#F2F4F4", snow_dk="#DCE3E7",
                       ice_lt="#E4F2F7", wood="#7A5E44", wood_dk="#5A4634", pine="#3F6B4A", pine_lt="#55835C", berry="#8E2A4A"),
    "midnight_neon": dict(char="#23262E", char_lt="#363A46", char_mid="#2C303A", glass="#3B4554", glass_lt="#5A6A7E",
                          trim="#8E97A4", magenta="#F03AA8", magenta_core="#FFD6EE", mint="#3AF0B4", mint_core="#D6FFF1"),
    "crystal_spire": dict(crystal="#F0E8FF", crystal_mid="#D9CCF2", crystal_dk="#B8A6DE", violet="#6A5A8A", rock="#5C5468",
                          rock_lt="#6E6680", rock_dk="#4A4356", glow="#E7DCFF"),
    "nebula_ark": dict(hull="#30254A", hull_lt="#45376A", armor="#D2CCE6", armor_lt="#E2DEF0", seam="#1E1630", neb="#9A5FD2",
                       neb_lt="#B98BE4", neb_edge="#D6B8FF", star="#FFFFFF", trim="#ABA3C6"),
})


def ice_shard(rig, j, c, L=18.0, r=4.4, seed=0, color="crys"):
    """A broken crystal or ice shard: a faceted prism with a lit facet strip, snapped at the base."""
    from world.base_skins_kit import crystal_prism
    rnd = random.Random(seed)
    g, gl = Geo(), Geo()
    a = math.radians(rnd.uniform(-30, 30))
    b = (-math.sin(a) * L * 0.5, 0.0, -math.cos(a) * L * 0.5)
    t = (math.sin(a) * L * 0.5, 0.0, math.cos(a) * L * 0.5)
    crystal_prism(g, b, t, r, twist=rnd.uniform(0, 60))
    gl.capsule((b[0] * 0.6, -r * 0.8, b[2] * 0.6), (t[0] * 0.2, -r * 0.7, t[2] * 0.2), r * 0.2, segs=6, rings=1)
    rig.part(j, g, c[color], finish="gloss", outline_hex=c.get(color + "_dk", c.get("crys_dk", "#7FA9BF")))
    rig.part(j, gl, glow=c.get("crys_glow", c.get("glow", "#FFFFFF")), outline=0)


def snow_chunk(rig, j, c, r=(10, 8, 6), seed=0):
    """A clump of packed snow."""
    g = Geo()
    rock(g, (0, 0, 0), r, seed=seed, jag=0.12, p=2.2)
    rig.part(j, g, c["snow"], finish="gloss")


def icicle_piece(rig, j, c, L=16.0, r=2.4):
    g = Geo().lathe([(0, 0), (r, 0), (r * 0.8, -L * 0.25), (r * 0.4, -L * 0.6), (0, -L)], (0, 0, L * 0.5), segs=8, rot=(0, 30, 0))
    rig.part(j, g, c["ice_lt"], finish="gloss", outline=0.4)


def kit_frost_cave(rig, c):
    yield lambda j: ice_shard(rig, j, c, 22, 5.4, seed=1)
    yield lambda j: boulder(rig, j, (12, 10, 9), c["rock"], 3)
    yield lambda j: snow_chunk(rig, j, c, (11, 8, 6), seed=3)
    yield lambda j: ice_shard(rig, j, c, 14, 4.0, seed=4)
    yield lambda j: icicle_piece(rig, j, c)
    yield lambda j: boulder(rig, j, (9, 8, 7), c["rock_lt"], 6)
    yield lambda j: (rig.part(j, Geo().capsule((-11, 0, -3), (11, 0, 4), 3.0, 1.6), c["bone"]))
    yield lambda j: snow_chunk(rig, j, c, (8, 6, 5), seed=8)


def frost_cave_extras(c):
    """Ice shards and snow clumps sticking out of the frozen mound's rubble."""
    def extras(rig, j, rnd):
        from world.base_skins_kit import crystal_prism
        g, gl = Geo(), Geo()
        for k in range(4):
            x = rnd.uniform(-34, 34)
            a = math.radians(rnd.uniform(-35, 35))
            L = rnd.uniform(10, 18)
            crystal_prism(g, (x, -6, 4), (x + math.sin(a) * L, -7, 4 + math.cos(a) * L), rnd.uniform(2.6, 4.0))
            gl.capsule((x, -9, 6), (x + math.sin(a) * L * 0.5, -9.5, 6 + math.cos(a) * L * 0.5), 0.7, segs=6, rings=1)
        rig.part(j, g, c["crys"], finish="gloss", outline_hex=c["crys_dk"])
        rig.part(j, gl, glow=c["crys_glow"], outline=0)
        g = Geo()
        for k in range(3):
            g.blob((rnd.uniform(-36, 36), -11, 4.4), (6.0, 4.4, 3.4), p=2.2, cuts=3)
        rig.part(j, g, c["snow"], finish="gloss", outline=0.5)
    return extras


def gold_bit(rig, j, c, kind=0):
    """A gold piece: a capstone pyramid, a sun ray, a coin pile."""
    g = Geo()
    if kind == 0:
        g.lathe([(0, 0), (6.4, 0), (0, 10.0)], (0, 0, -4.0), segs=4, rot=(0, 20, 45))
    elif kind == 1:
        g.slab([(-3.0, -8.0), (3.0, -8.0), (0.0, 10.0)], 0.0, 2.4, rot=(0, 30, 0))
    else:
        for dx, dz in ((-3, 0), (2, 0.6), (0, 2.4), (4, 2.0), (-2, 3.4)):
            g.blob((dx, 0, dz), (3.0, 3.0, 1.2), p=2.0)
    rig.part(j, g, c["gold"], finish="bronze_rich", outline=0.5)


def kit_gilded_ziggurat(rig, c):
    yield lambda j: block(rig, j, (13, 9, 8), c["sand"], chip=True, seed=1)
    yield lambda j: gold_bit(rig, j, c, 0)
    yield lambda j: block(rig, j, (10, 8, 7), c["sand_lt"], rot=(0, 18, 8))
    yield lambda j: gold_bit(rig, j, c, 1)
    yield lambda j: block(rig, j, (9, 6, 6), c["terra"], rot=(10, 20, 0), chip=True, seed=5)
    yield lambda j: beam(rig, j, 24, 5, c["wood"], c["wood_dk"], seed=6)
    yield lambda j: gold_bit(rig, j, c, 2)
    yield lambda j: block(rig, j, (16, 6, 6), c["sand_dk"], rot=(0, -10, 0), chip=True, seed=8)


def gilded_ziggurat_extras(c):
    """Gold capstones, sun rays and terracotta tiles in the gilded temple's rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            box(g, (x, -2, 12), (16, 2.6, 2.6), p=5, rot=(0, rnd.uniform(-40, 40), rnd.uniform(-20, 20)))
        rig.part(j, g, c["wood"])
        g = Geo()
        for k in range(4):
            x = rnd.uniform(-36, 36)
            if k % 2:
                g.lathe([(0, 0), (4.4, 0), (0, 7.0)], (x, -10, 3.0), segs=4, rot=(0, rnd.uniform(-30, 30), 45))
            else:
                g.slab([(x - 2.4, 2.0), (x + 2.4, 2.0), (x + rnd.uniform(-3, 3), 12.0)], -11, 2.0)
        rig.part(j, g, c["gold"], finish="bronze_rich", outline=0.5)
        g = Geo()
        for k in range(3):
            box(g, (rnd.uniform(-34, 34), -12, 3.0), (4.0, 3.0, 1.4), p=5, rot=(0, rnd.uniform(-30, 30), rnd.uniform(0, 90)))
        rig.part(j, g, c["terra"], outline=0.4)
    return extras


def kit_snowy_keep(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["slate"], chip=True, seed=1)
    yield lambda j: snow_chunk(rig, j, c, (11, 8, 6), seed=2)
    yield lambda j: block(rig, j, (14, 7, 6), c["slate_dk"], rot=(0, -12, 0), chip=True, seed=3)
    yield lambda j: beam(rig, j, 30, 6, c["wood"], c["wood_dk"], seed=4)
    yield lambda j: icicle_piece(rig, j, c)
    yield lambda j: block(rig, j, (10, 7, 6), c["slate_lt"], rot=(0, 15, 6))
    yield lambda j: snow_chunk(rig, j, c, (8, 6, 5), seed=7)
    yield lambda j: (rig.part(j, Geo().blob((0, 0, 0), (10, 3.0, 3.6), p=2.0, cuts=3), c["pine"], finish="hair"),
                     rig.part(j, Geo().sphere((3, -3, 1), 1.4, cuts=2).sphere((-4, -3, -1), 1.3, cuts=2), c["berry"], finish="gloss", outline=0.3))


def snowy_keep_extras(c):
    """Beams, snow clumps and slate in the winter keep's rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            box(g, (x, -2, 12), (16, 2.6, 2.6), p=5, rot=(0, rnd.uniform(-40, 40), rnd.uniform(-20, 20)))
        rig.part(j, g, c["wood"])
        g = Geo()
        for k in range(4):
            g.blob((rnd.uniform(-38, 38), -11, 4.6), (6.4, 4.4, 3.6), p=2.2, cuts=3)
        rig.part(j, g, c["snow"], finish="gloss", outline=0.5)
        g = Geo()
        for k in range(3):
            box(g, (rnd.uniform(-30, 30), -6, 9), (5.6, 3.6, 1.4), p=5, rot=(rnd.uniform(-30, 30), rnd.uniform(-30, 30), 0))
        rig.part(j, g, c["slate_dk"], outline=0.4)
    return extras


def neon_tube(rig, j, c, color="magenta", L=22.0):
    """A broken neon tube on a bracket: the glowing tube and its hot core, a charcoal holder."""
    g = Geo().capsule((-L / 2, 0, -2), (L / 2, 0, 2), 1.6, segs=8, rings=2)
    rig.part(j, g, glow=c[color], outline=0)
    g = Geo().capsule((-L / 2, -1.2, -2), (L / 2, -1.2, 2), 0.7, segs=6, rings=1)
    rig.part(j, g, glow=c[color + "_core"], outline=0)
    g = Geo()
    box(g, (-L / 2 - 1.0, 1.4, -2.2), (2.0, 1.4, 2.4), p=5)
    rig.part(j, g, c["char_lt"], finish="metal", outline=0.4)


def glass_shard(rig, j, c, w=12.0, h=16.0, seed=0):
    rnd = random.Random(seed)
    pts = [(-w / 2, -h / 2), (w / 2, -h / 2 + rnd.uniform(0, 4)), (w * 0.3, h / 2), (-w * 0.2, h * 0.3)]
    g = Geo().slab(pts, 0, 1.2, rot=(0, rnd.uniform(-20, 20), 0))
    rig.part(j, g, c["glass"], finish="gloss", outline=0.5)
    g = Geo().capsule((-w * 0.2, -1.0, -h * 0.3), (w * 0.1, -1.0, h * 0.2), 0.6, segs=6, rings=1)
    rig.part(j, g, c["glass_lt"], outline=0)


def kit_midnight_neon(rig, c):
    yield lambda j: plate(rig, j, 18, 12, c["char_lt"], rivet=c["trim"], bend=10)
    yield lambda j: neon_tube(rig, j, c, "magenta")
    yield lambda j: glass_shard(rig, j, c, seed=3)
    yield lambda j: (block(rig, j, (11, 7, 6), c["char_mid"]),
                     rig.part(j, box(Geo(), (0, -7.4, 0), (8, 0.6, 1.2), p=6), glow=c["mint"], outline=0))
    yield lambda j: neon_tube(rig, j, c, "mint", L=16.0)
    yield lambda j: glass_shard(rig, j, c, 9, 12, seed=6)
    yield lambda j: plate(rig, j, 14, 10, c["char"], rivet=c["char_lt"], rot=(0, 20, 0))
    yield lambda j: (rig.part(j, Geo().capsule((-11, 0, 0), (11, 0, 0), 2.2), c["trim"], finish="metal"),
                     rig.part(j, cyl(Geo(), (8, 0, 0), (12, 0, 0), 3.2, bevel=0.4), glow=c["magenta"], outline=0))


def midnight_neon_extras(c):
    """Neon tubes, glass and girders in the night tower's rubble."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            box(g, (x, -2, 12), (18, 1.6, 1.6), p=6, rot=(0, rnd.uniform(-45, 45), rnd.uniform(-20, 20)))
        rig.part(j, g, c["trim"], finish="metal")
        for k, col in enumerate(("magenta", "mint")):
            x = rnd.uniform(-30, 30)
            a = math.radians(rnd.uniform(-30, 30))
            g = Geo().capsule((x - math.cos(a) * 10, -8, 8 - math.sin(a) * 10), (x + math.cos(a) * 10, -8, 8 + math.sin(a) * 10), 1.4, segs=8, rings=2)
            rig.part(j, g, glow=c[col], outline=0)
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-36, 36)
            g.slab([(x - 3, 1), (x + 3, 1), (x + 1, 8)], -12, 0.8)
        rig.part(j, g, c["glass_lt"], outline=0.3)
    return extras


def kit_crystal_spire(rig, c):
    cc = dict(c, crys=c["crystal"], crys_dk=c["violet"], crys_glow=c["glow"], crystal_dk_dk=c["violet"])
    yield lambda j: ice_shard(rig, j, cc, 24, 6.0, seed=1, color="crys")
    yield lambda j: boulder(rig, j, (11, 9, 8), c["rock"], 3, jag=0.2)
    yield lambda j: ice_shard(rig, j, dict(cc, crys=c["crystal_mid"]), 16, 4.6, seed=3, color="crys")
    yield lambda j: ice_shard(rig, j, dict(cc, crys=c["crystal_dk"]), 12, 4.0, seed=4, color="crys")
    yield lambda j: boulder(rig, j, (9, 8, 6), c["rock_lt"], 5, jag=0.22)
    yield lambda j: ice_shard(rig, j, cc, 20, 5.0, seed=6, color="crys")
    yield lambda j: (rig.part(j, cyl(Geo(), (0, 0, -3), (0, 0, 3), 11, 12, bevel=0.8, segs=6), c["crystal_mid"], finish="gloss", outline_hex=c["violet"]))
    yield lambda j: boulder(rig, j, (7, 6, 5), c["rock_dk"], 8, jag=0.2)


def crystal_spire_extras(c):
    """Crystal shards standing in the outcrop's rubble."""
    def extras(rig, j, rnd):
        from world.base_skins_kit import crystal_prism
        g, gl = Geo(), Geo()
        for k in range(5):
            x = rnd.uniform(-36, 36)
            a = math.radians(rnd.uniform(-30, 30))
            L = rnd.uniform(10, 20)
            crystal_prism(g, (x, -6, 4), (x + math.sin(a) * L, -7, 4 + math.cos(a) * L), rnd.uniform(2.6, 4.4))
            gl.capsule((x, -9.4, 6), (x + math.sin(a) * L * 0.5, -10, 6 + math.cos(a) * L * 0.5), 0.7, segs=6, rings=1)
        rig.part(j, g, c["crystal"], finish="gloss", outline_hex=c["violet"])
        rig.part(j, gl, glow=c["glow"], outline=0)
    return extras


def nebula_puff(rig, j, c, seed=0):
    rnd = random.Random(seed)
    g, gl, s = Geo(), Geo(), Geo()
    for k in range(4):
        (g if k % 2 else gl).sphere((rnd.uniform(-6, 6), rnd.uniform(-2, 2), rnd.uniform(-4, 4)), rnd.uniform(4.0, 6.4), cuts=3)
    s.star((0, -7, 1), 2.0, 0.8, 0.6, points=4, rot=(90, 0, 0))
    rig.part(j, g, c["neb"], finish="dust", outline=0.5, outline_hex="#4A2A78")
    rig.part(j, gl, c["neb_lt"], finish="dust", outline=0.5, outline_hex="#4A2A78")
    rig.part(j, s, glow=c["star"], outline=0)


def kit_nebula_ark(rig, c):
    yield lambda j: plate(rig, j, 18, 12, c["armor"], rivet=c["hull_lt"], bend=12)
    yield lambda j: nebula_puff(rig, j, c, seed=2)
    yield lambda j: plate(rig, j, 16, 10, c["hull"], rivet=c["seam"], rot=(0, 18, 0))
    yield lambda j: (rig.part(j, Geo().lathe([(0, -10), (5, -2), (4.2, 3), (0, 11)], (0, 0, 0), segs=6, rot=(0, 15, 0)), glow=c["neb_edge"], outline=0))
    yield lambda j: plate(rig, j, 20, 8, c["armor_lt"], bend=24)
    yield lambda j: nebula_puff(rig, j, c, seed=6)
    yield lambda j: (block(rig, j, (11, 7, 6), c["hull_lt"]),
                     rig.part(j, box(Geo(), (0, -7.4, 0), (8, 0.6, 1.2), p=6), glow=c["neb_edge"], outline=0))
    yield lambda j: block(rig, j, (9, 6, 5), c["armor"], rot=(0, 25, 10), chip=True, seed=8)


def nebula_ark_extras(c):
    """Hull plates, star crystals and wisps of nebula in the ark's wreck."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            box(g, (x, -2, 12), (16, 1.8, 6.0), p=7, rot=(0, rnd.uniform(-40, 40), rnd.uniform(-20, 20)))
        rig.part(j, g, c["armor"], finish="gloss")
        gl, s = Geo(), Geo()
        for k in range(3):
            x = rnd.uniform(-34, 34)
            gl.lathe([(0, -6), (3.2, -1), (0, 8)], (x, -8, 9), segs=6, rot=(0, rnd.uniform(-25, 25), 0))
            s.star((x + rnd.uniform(-6, 6), -13, 4 + rnd.uniform(0, 6)), 1.8, 0.7, 0.6, points=4, rot=(90, 0, 0))
        rig.part(j, gl, glow=c["neb_edge"], outline=0)
        rig.part(j, s, glow=c["star"], outline=0)
        g = Geo()
        for k in range(3):
            g.sphere((rnd.uniform(-36, 36), -10, 6 + rnd.uniform(0, 4)), rnd.uniform(4, 6), cuts=3)
        rig.part(j, g, c["neb"], finish="dust", outline=0.5, outline_hex="#4A2A78")
    return extras


# -- round 3 (2026-10-25): the new base skins' kits -------------------------------------------------------
SKIN_P["mammoth_bone_lodge"] = dict(bone="#EDE3C8", bone_lt="#F6EFDD", bone_dk="#CDBF9E", hide="#A88A66", hide_lt="#BC9E7A",
                                    hide_dk="#8D7153", earth="#8C7B68", earth_dk="#76685A", wall="#6E5A46", socket="#3A2E26",
                                    rope="#B8A47E", red="#9E4A32")


def long_bone(rig, j, c, L=24.0, r=3.0, bend=0.0, color="bone"):
    """A long mammoth bone (a femur or a rib): a shaft with knobbed ends, bent a little."""
    g = Geo()
    mid = (0.0, 0.0, bend)
    g.capsule((-L / 2, 0, 0), mid, r, r * 0.8, segs=10, rings=2)
    g.capsule(mid, (L / 2, 0, 0), r * 0.8, r, segs=10, rings=2)
    for sgn in (-1, 1):
        g.blob((sgn * L / 2, 0, 0.6), (r * 1.4, r * 1.3, r * 1.5), p=2.3)
    rig.part(j, g, c[color])


def tusk_piece(rig, j, c, L=26.0, r=3.6):
    """A snapped length of tusk: a curve tapering from the break."""
    g = Geo()
    pts = [(-L / 2 + L * i / 6, 0.0, 6.0 * math.sin(math.pi * i / 6) - 3.0) for i in range(7)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        g.capsule(a, b, r - 1.6 * i / 6, r - 1.6 * (i + 1) / 6, segs=10, rings=2)
    rig.part(j, g, c["bone_lt"], finish="gloss")
    g = Geo().blob((-L / 2, 0, -3.0), (1.2, r * 0.9, r * 0.9), p=2.6)
    rig.part(j, g, c["bone_dk"], outline=0.4)


def skull_chunk(rig, j, c, r=10.0):
    """A broken piece of a mammoth skull: a dome shard with an eye socket."""
    g = Geo().blob((0, 0, 0), (r, r * 0.8, r * 0.7), p=2.3)
    g.clip((0, 0, -r * 0.2), (0, 0, -1))
    rig.part(j, g, c["bone"])
    g = Geo().blob((r * 0.4, -r * 0.7, r * 0.1), (r * 0.25, r * 0.2, r * 0.25), p=2.0)
    rig.part(j, g, c["socket"], outline=0, highlight=False)


def hide_scrap(rig, j, c, w=14.0, h=10.0, color="hide"):
    pts = [(-w / 2, h / 2), (0, h / 2 + 1), (w / 2, h / 2 - 1), (w / 2 + 1, -h / 4), (w / 4, -h / 2), (-w / 3, -h / 2 + 1), (-w / 2 - 1, 0)]
    g = Geo().slab(pts, 0, 1.4, rot=(0, 0, 16))
    rig.part(j, g, c[color], outline=0.5)


def kit_mammoth_bone_lodge(rig, c):
    yield lambda j: skull_chunk(rig, j, c, r=10.0)
    yield lambda j: tusk_piece(rig, j, c, L=28.0)
    yield lambda j: long_bone(rig, j, c, L=24.0, r=3.0, bend=2.0)
    yield lambda j: hide_scrap(rig, j, c, 14, 11)
    yield lambda j: long_bone(rig, j, c, L=18.0, r=2.4, bend=-3.0, color="bone_dk")
    yield lambda j: block(rig, j, (9, 7, 6), c["earth"], chip=True, seed=6)
    yield lambda j: tusk_piece(rig, j, c, L=18.0, r=2.8)
    yield lambda j: skull_chunk(rig, j, c, r=7.0)


def mammoth_bone_lodge_extras(c):
    """Bones, a tusk and torn hides sticking out of the lodge's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(4):
            x = rnd.uniform(-34, 34)
            a, b = (x - 9, -6, 10 + rnd.uniform(0, 4)), (x + 9, -8, 12 + rnd.uniform(0, 6))
            g.capsule(a, b, 2.4, 2.0, segs=10, rings=2)
            g.blob(a, (3.2, 3.0, 3.2), p=2.3)
            g.blob(b, (3.0, 2.8, 3.0), p=2.3)
        rig.part(j, g, c["bone"])
        g = Geo()
        x = rnd.uniform(-20, 20)
        pts = [(x - 12 + 4 * i, -10, 8 + 7 * math.sin(math.pi * i / 6)) for i in range(7)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            g.capsule(a, b, 3.2 - 0.3 * i, 3.2 - 0.3 * (i + 1), segs=10, rings=2)
        rig.part(j, g, c["bone_lt"], finish="gloss")
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            g.slab([(x - 7, 14), (x + 6, 15), (x + 8, 6), (x - 2, 3), (x - 8, 7)], -12, 1.2)
        rig.part(j, g, c["hide"], outline=0.5)
    return extras



SKIN_P["acropolis_temple"] = dict(marble="#E8E2D4", marble_lt="#F4F0E6", marble_sh="#D3CBB9", marble_dk="#B8AF9E",
                                  rock="#B7AD97", rock_lt="#C9C0AC", rock_dk="#9C9281", verd="#4F8F7F", verd_dk="#3E6F64",
                                  bronze="#B8863B")


def column_drum(rig, j, c, r=5.0, h=10.0, tilt=0.0):
    """A fallen drum of a fluted marble column: a short cylinder with flute grooves round it, a chipped top."""
    g = Geo()
    g.lathe([(0.0, 0.0), (r, 0.0), (r, h), (0.0, h)], (0, 0, -h / 2), (0, 0, h / 2), segs=20, rot=(tilt, 0, 0))
    rig.part(j, g, c["marble"], finish="gloss")
    f = Geo()
    for k in range(10):
        a = 2 * math.pi * k / 10
        f.capsule((math.cos(a) * (r - 0.3), math.sin(a) * (r - 0.3), -h / 2 + 0.8), (math.cos(a) * (r - 0.3), math.sin(a) * (r - 0.3), h / 2 - 0.8),
                  0.42, segs=6, rings=1)
    if tilt:
        from mathutils import Matrix
        m = Matrix.Rotation(math.radians(tilt), 4, "X")
        for v in f.bm.verts:
            v.co = m @ v.co
    rig.part(j, f, c["marble_sh"], outline=0, highlight=False)


def doric_capital(rig, j, c):
    """A broken-off Doric capital: the echinus under its square abacus, a stub of shaft."""
    g = Geo()
    g.lathe([(0.0, -3.0), (4.2, -3.0), (4.3, 0.0), (6.6, 2.6), (6.8, 3.2), (0.0, 3.2)], (0, 0, 0), (0, 0, 1), segs=20, rot=(14, 0, 0))
    rig.part(j, g, c["marble"], finish="gloss")
    g = Geo()
    box(g, (0, 0.8, 4.4), (7.6, 7.6, 1.2), p=8, cuts=2, rot=(14, 0, 0))
    rig.part(j, g, c["marble_lt"])


def bronze_shield(rig, j, c, r=6.0):
    """A hoplite shield knocked off the wall: a verdigris dome, a bronze rim and boss, lying tilted."""
    g = Geo().blob((0, 0, 0), (r * 0.86, r * 0.86, 1.6), p=2.0, cuts=4, rot=(24, 0, 0))
    rig.part(j, g, c["verd"], finish="metal", outline=0.4)
    g = Geo().lathe([(r * 0.84, -0.9), (r, -0.5), (r, 0.5), (r * 0.84, 0.9)], (0, 0, 0), (0, 0, 1), segs=24, rot=(24, 0, 0))
    rig.part(j, g, c["bronze"], finish="bronze", outline=0.4)
    g = Geo().sphere((0, -0.6, 1.6), r * 0.2, cuts=3)
    rig.part(j, g, c["bronze"], finish="bronze", outline=0.3)


def triglyph_block(rig, j, c):
    """A block of the frieze: marble with a dark verdigris triglyph on its face."""
    g = Geo()
    box(g, (0, 0, 0), (9.0, 5.0, 6.0), p=6, rot=(0, 12, 0))
    g.clip((6.0, 0, 3.0), (0.7, 0.1, 0.7))
    rig.part(j, g, c["marble"])
    g = Geo()
    box(g, (-1.0, -5.2, 0.0), (2.6, 0.6, 4.6), p=6, cuts=2, rot=(0, 12, 0))
    rig.part(j, g, c["verd_dk"], outline=0.3)


def kit_acropolis_temple(rig, c):
    yield lambda j: column_drum(rig, j, c, r=5.0, h=11.0, tilt=80.0)
    yield lambda j: block(rig, j, (12, 8, 7), c["marble"], chip=True, seed=2)
    yield lambda j: bronze_shield(rig, j, c)
    yield lambda j: doric_capital(rig, j, c)
    yield lambda j: block(rig, j, (10, 8, 7), c["rock"], rot=(0, 16, 8), chip=True, seed=5)
    yield lambda j: triglyph_block(rig, j, c)
    yield lambda j: column_drum(rig, j, c, r=4.6, h=9.0, tilt=90.0)
    yield lambda j: block(rig, j, (14, 6, 6), c["marble_sh"], rot=(0, -10, 0), chip=True, seed=8)


def acropolis_temple_extras(c):
    """Column drums, a shield and marble blocks sticking out of the temple's limestone heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            g.lathe([(0.0, 0.0), (4.6, 0.0), (4.6, 10.0), (0.0, 10.0)], (x, -6, 6.0), segs=18, rot=(90, 0, rnd.uniform(-40, 40)))
        rig.part(j, g, c["marble"], finish="gloss")
        g = Geo()
        for k in range(3):
            box(g, (rnd.uniform(-34, 34), -10, 4.0), (5.0, 3.6, 3.0), p=6, rot=(0, rnd.uniform(-30, 30), rnd.uniform(0, 60)))
        rig.part(j, g, c["marble_lt"], outline=0.5)
        x = rnd.uniform(-20, 20)
        g = Geo().blob((x, -12, 6.0), (5.0, 1.4, 5.0), p=2.0, cuts=3, rot=(0, 0, rnd.uniform(-30, 30)))
        rig.part(j, g, c["verd"], finish="metal", outline=0.4)
        g = Geo().lathe([(4.2, -0.6), (5.6, -0.3), (5.6, 0.3), (4.2, 0.6)], (x, -12, 6.0), (x, -13, 6.0), segs=20)
        rig.part(j, g, c["bronze"], finish="bronze", outline=0.4)
    return extras



SKIN_P["windmill_redoubt"] = dict(brick="#82594F", brick_lt="#937062", brick_dk="#6C4B42", brick_dkr="#5E3B2F", cream="#EFE6CF",
                                  cream_sh="#D9CFB6", wood="#7A6552", wood_dk="#5A4B3E", wood_lt="#937A64", pink="#C9A0A8",
                                  lav="#A99BC1", leaf="#6F8A5A")
# (world F: the woods at saturation 0.33 or under, from 0.40-0.44: the beam piece's shadow tones carried them past the
# colour rule's 40%, 18% of the piece)


def brick_chunk(rig, j, c, r=(9.0, 6.0, 5.0), color="brick", seed=0):
    """A chunk of brickwork: a block with two mortar courses across it and a knocked-off corner."""
    block(rig, j, r, c[color], rot=(0, 12, 6), chip=True, seed=seed)
    g = Geo()
    for z in (-r[2] * 0.3, r[2] * 0.35):
        g.capsule((-r[0] * 0.8, -r[1] - 0.2, z), (r[0] * 0.6, -r[1] - 0.2, z + 0.6), 0.35, segs=4, rings=1)
    rig.part(j, g, c["brick_dkr"], outline=0, highlight=False)


def sail_piece(rig, j, c):
    """A snapped piece of a sail: a length of the whip with lattice bars and a torn scrap of team canvas."""
    g = Geo().capsule((-14.0, 0, -2.0), (14.0, 0, 3.0), 1.3, 1.0, segs=8, rings=1)
    rig.part(j, g, c["wood_dk"], outline=0.4)
    g = Geo()
    for k in range(5):
        x = -11.0 + k * 5.5
        g.capsule((x, -0.8, -1.4 + k * 0.9), (x + 1.0, -0.8, 9.0 + k * 0.9), 0.55, segs=6, rings=1)
    g.capsule((-11.0, -0.8, 8.6), (11.0, -0.8, 12.2), 0.6, segs=6, rings=1)
    rig.part(j, g, c["wood_lt"], outline=0.3)
    # (world F: a scrap a quarter larger, so the team canvas keeps its share under the detail standard's finish)
    k = 1.25
    pts = [(-10.0, 1.0), (6.0, 4.0), (8.0, 10.0), (1.0, 8.0), (-4.0, 11.0), (-10.0, 8.0)]
    g = Geo().slab([(-1.0 + (x + 1.0) * k, 6.0 + (y - 6.0) * k) for x, y in pts], -1.2, 0.8)
    rig.part(j, g, team=True, outline=0.4)


def coping_block(rig, j, c):
    """A cream coping stone off the parapet."""
    block(rig, j, (11.0, 5.0, 2.6), c["cream"], rot=(0, -14, 10), chip=True, seed=3)


def kit_windmill_redoubt(rig, c):
    yield lambda j: brick_chunk(rig, j, c, seed=1)
    yield lambda j: sail_piece(rig, j, c)
    yield lambda j: brick_chunk(rig, j, c, (11.0, 7.0, 6.0), color="brick_dk", seed=2)
    yield lambda j: coping_block(rig, j, c)
    yield lambda j: beam(rig, j, 22, 4.4, c["wood"], c["wood_dk"], seed=5)
    yield lambda j: brick_chunk(rig, j, c, (8.0, 5.0, 4.0), color="brick_lt", seed=6)
    yield lambda j: block(rig, j, (7.0, 4.0, 3.0), c["cream_sh"], rot=(10, 20, 0), chip=True, seed=7)
    yield lambda j: brick_chunk(rig, j, c, (13.0, 6.0, 5.0), seed=8)


def windmill_redoubt_extras(c):
    """Sail laths, a beam and spilled flowers in the redoubt's brick heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-30, 30)
            g.capsule((x - 10, -6, 6 + rnd.uniform(0, 4)), (x + 10, -8, 12 + rnd.uniform(0, 6)), 0.9, segs=6, rings=1)
        rig.part(j, g, c["wood_lt"], outline=0.4)
        g = Geo()
        x = rnd.uniform(-24, 24)
        g.capsule((x - 14, -4, 9), (x + 12, -6, 15), 2.2, 1.8, segs=8, rings=1)
        rig.part(j, g, c["wood_dk"], outline=0.5)
        lf, b1, b2 = Geo(), Geo(), Geo()
        for k in range(5):
            x = rnd.uniform(-34, 34)
            lf.blob((x, -12, 3.0), (2.4, 1.8, 1.6), p=2.2, cuts=2)
            (b1 if k % 2 else b2).sphere((x + 0.8, -13.4, 4.2), 1.3, cuts=2)
        rig.part(j, lf, c["leaf"], finish="hair")
        rig.part(j, b1, c["pink"], outline=0.3)
        rig.part(j, b2, c["lav"], outline=0.3)
    return extras



SKIN_P["rail_depot"] = dict(brick="#8A6A63", brick_lt="#9C7C74", brick_dk="#735852", brick_dkr="#624B46", iron="#5B6168",
                            iron_lt="#767D86", iron_dk="#454A51", armor="#4C5158", coal="#2B2A2E", red="#8E3A34", slate="#403F45")


def loco_wheel(rig, j, c, r=8.0):
    """A locomotive wheel knocked loose: an iron tyre, red spokes and centre, lying tilted."""
    g = Geo().lathe([(r - 1.4, -1.0), (r, -0.8), (r, 0.8), (r - 1.4, 1.0)], (0, 0, 0), (0, 1, 0), segs=24, rot=(0, 0, 0))
    rig.part(j, g, c["iron_dk"], finish="metal", outline=0.5)
    g = Geo()
    for k in range(8):
        a = 2 * math.pi * k / 8
        g.capsule((math.cos(a) * r * 0.25, -0.4, math.sin(a) * r * 0.25), (math.cos(a) * (r - 1.2), -0.4, math.sin(a) * (r - 1.2)), 0.5, segs=4, rings=1)
    g.sphere((0, -0.4, 0), r * 0.28, cuts=2)
    rig.part(j, g, c["red"], outline=0.3)


def rail_piece(rig, j, c):
    """A bent length of rail on a broken sleeper."""
    g = Geo()
    box(g, (0, 0, -1.6), (8.0, 3.0, 1.2), p=5, rot=(0, 8, 20))
    rig.part(j, g, "#5E4E40")
    g = Geo()
    for i in range(5):
        x = -14.0 + i * 7.0
        g.capsule((x, 0, 0.8 + 0.06 * x * x / 7.0), (x + 7.0, 0, 0.8 + 0.06 * (x + 7.0) ** 2 / 7.0), 0.9, segs=6, rings=1)
    rig.part(j, g, c["iron_lt"], finish="metal", outline=0.4)


def kit_rail_depot(rig, c):
    yield lambda j: plate(rig, j, 18, 12, c["armor"], rivet=c["iron_lt"], rot=(0, 18, 8), bend=10)
    yield lambda j: loco_wheel(rig, j, c)
    yield lambda j: block(rig, j, (10, 7, 6), c["brick"], chip=True, seed=2)
    yield lambda j: rail_piece(rig, j, c)
    yield lambda j: boulder(rig, j, (6, 5, 4), c["coal"], seed=4, jag=0.25)
    yield lambda j: plate(rig, j, 14, 10, c["iron"], rivet=c["iron_lt"], rot=(10, -14, 0), bend=-8)
    yield lambda j: block(rig, j, (12, 6, 5), c["brick_dk"], rot=(0, 14, 6), chip=True, seed=7)
    yield lambda j: ibeam(rig, j, 22, c["iron"], c["iron_dk"])


def rail_depot_extras(c):
    """Bent rails, an armour plate and coal sticking out of the depot's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            g.capsule((x - 14, -6, 6 + rnd.uniform(0, 4)), (x + 14, -8, 12 + rnd.uniform(0, 6)), 1.0, segs=6, rings=1)
        rig.part(j, g, c["iron_lt"], finish="metal", outline=0.4)
        g = Geo()
        x = rnd.uniform(-20, 20)
        box(g, (x, -8, 9.0), (9.0, 1.4, 7.0), p=5, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-20, 20)))
        rig.part(j, g, c["armor"], finish="metal", outline=0.5)
        g = Geo()
        for k in range(6):
            g.blob((rnd.uniform(-36, 36), -12, 2.6), (2.6, 2.2, 2.0), p=2.6, cuts=2)
        rig.part(j, g, c["coal"], outline=0.4)
    return extras


SKIN_P["jungle_outpost"] = dict(conc="#A29F96", conc_lt="#B6B3A9", conc_dk="#86837B", conc_dkr="#74716A", rebar="#6E5446",
                                leaf="#4F7A4A", leaf_lt="#64905A", leaf_dk="#3E6239", bamboo="#B5A770", bamboo_dk="#8E8456",
                                moss="#6E8B3D")


def bamboo_bundle(rig, j, c):
    """A few snapped bamboo poles lying crossed, their nodes darker."""
    g, n = Geo(), Geo()
    for k, (a, L) in enumerate(((10.0, 26.0), (-14.0, 22.0), (4.0, 18.0))):
        ar = math.radians(a)
        p0 = (-L / 2 * math.cos(ar), -k * 2.0, -L / 2 * math.sin(ar) + k * 1.4)
        p1 = (L / 2 * math.cos(ar), -k * 2.0, L / 2 * math.sin(ar) + k * 1.4)
        g.capsule(p0, p1, 1.6, 1.4, segs=8, rings=1)
        for t in (0.3, 0.65):
            cc = tuple(u + (v - u) * t for u, v in zip(p0, p1))
            n.sphere(cc, 1.8, cuts=1)
    rig.part(j, g, c["bamboo"], outline=0.45)
    rig.part(j, n, c["bamboo_dk"], outline=0)


def leaf_tuft(rig, j, c, seed=0):
    """A torn-off tuft of jungle leaves."""
    from world.base_skins_kit import leaf
    rnd = random.Random(seed)
    a_, b_ = Geo(), Geo()
    for i in range(5):
        leaf(a_ if i % 2 else b_, (0, -0.6 * i, 0), 11.0 + rnd.uniform(-2, 2), 5.6, 30.0 + i * 30.0, tilt=rnd.uniform(-20, 20))
    rig.part(j, a_, c["leaf"], finish="hair")
    rig.part(j, b_, c["leaf_lt"], finish="hair")


def kit_jungle_outpost(rig, c):
    yield lambda j: slab_rebar(rig, j, (11, 7, 6), c["conc"], c["rebar"], seed=1)
    yield lambda j: bamboo_bundle(rig, j, c)
    yield lambda j: block(rig, j, (10, 8, 7), c["conc_dk"], chip=True, seed=3)
    yield lambda j: leaf_tuft(rig, j, c, seed=4)
    yield lambda j: slab_rebar(rig, j, (13, 6, 5), c["conc_lt"], c["rebar"], seed=5)
    yield lambda j: block(rig, j, (8, 6, 5), c["conc"], rot=(10, 20, 0), chip=True, seed=6)
    yield lambda j: leaf_tuft(rig, j, c, seed=7)
    yield lambda j: block(rig, j, (12, 6, 6), c["conc_dkr"], rot=(0, -10, 0), chip=True, seed=8)


def jungle_outpost_extras(c):
    """Rebar, bamboo and torn leaves sticking out of the outpost's concrete heaps."""
    def extras(rig, j, rnd):
        from world.base_skins_kit import leaf
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-32, 32)
            g.capsule((x, -6, 6), (x + rnd.uniform(-8, 8), -8, 16 + rnd.uniform(0, 6)), 0.8, segs=6, rings=1)
        rig.part(j, g, c["rebar"], finish="metal", outline=0.4)
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-26, 26)
            g.capsule((x - 12, -10, 4 + k * 3), (x + 12, -10, 8 + k * 3), 1.4, segs=8, rings=1)
        rig.part(j, g, c["bamboo"], outline=0.45)
        a_ = Geo()
        for k in range(4):
            leaf(a_, (rnd.uniform(-34, 34), -12, 2.0), 9.0, 4.6, rnd.uniform(30, 150))
        rig.part(j, a_, c["leaf"], finish="hair")
    return extras



SKIN_P["bio_dome_arcology"] = dict(white="#D8DCE1", white_lt="#E6E9EC", white_dk="#B4BAC2", glass="#A3B9B6", glass_lt="#C3D3D0",
                                   leaf="#5C8E4C", leaf_lt="#74A45E", trunk="#6A5644", soil="#6E5B47", mint="#3AF0B4")


def dome_glass_shard(rig, j, c, w=10.0, h=8.0, seed=0):
    """A shard of a dome pane: a thin grey-teal triangle in a broken white frame. (World wave D: it was a second
    `glass_shard`, which shadowed Midnight Neon's and broke that kit with KeyError 'white_lt'.)"""
    rnd = random.Random(seed)
    pts = [(-w / 2, -h / 2), (w / 2, -h / 2 + rnd.uniform(-1, 2)), (rnd.uniform(-1, 2), h / 2)]
    g = Geo().slab(pts, 0, 0.8, rot=(0, rnd.uniform(-20, 20), 0))
    rig.part(j, g, c["glass"], finish="gloss", outline=0.4)
    f = Geo()
    f.capsule((pts[0][0], -0.6, pts[0][1]), (pts[1][0], -0.6, pts[1][1]), 0.8, segs=6, rings=1)
    rig.part(j, f, c["white_lt"], outline=0.3)


def potted_tree(rig, j, c):
    """A small tree torn out with its soil ball."""
    g = Geo().blob((0, 0, -3.0), (5.0, 4.0, 3.4), p=2.2, cuts=3)
    rig.part(j, g, c["soil"])
    g = Geo().capsule((0, 0, -1.0), (2.0, 0, 8.0), 1.2, 0.9, segs=8, rings=1)
    rig.part(j, g, c["trunk"], outline=0.4)
    g = Geo()
    for dx, dz, r in ((-3.0, 10.0, 4.6), (3.0, 11.0, 4.8), (0.0, 14.0, 5.0)):
        g.blob((dx, 0, dz), (r, r * 0.8, r * 0.75), p=2.2, cuts=3)
    rig.part(j, g, c["leaf"], finish="hair")


def kit_bio_dome_arcology(rig, c):
    yield lambda j: block(rig, j, (11, 7, 5), c["white"], chip=True, seed=1)
    yield lambda j: dome_glass_shard(rig, j, c, seed=2)
    yield lambda j: potted_tree(rig, j, c)
    yield lambda j: block(rig, j, (9, 6, 6), c["white_dk"], rot=(10, 20, 0), chip=True, seed=4)
    yield lambda j: dome_glass_shard(rig, j, c, 12.0, 9.0, seed=5)
    yield lambda j: crystal(rig, j, 10, 2.4, c["mint"], c["white_lt"], tilt=30)
    yield lambda j: block(rig, j, (13, 5, 5), c["white_lt"], rot=(0, -10, 0), chip=True, seed=7)
    yield lambda j: dome_glass_shard(rig, j, c, 8.0, 7.0, seed=8)


def bio_dome_arcology_extras(c):
    """Frame struts, glass and greenery sticking out of the arcology's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(4):
            x = rnd.uniform(-32, 32)
            g.capsule((x - 10, -6, 6 + rnd.uniform(0, 4)), (x + 10, -8, 12 + rnd.uniform(0, 6)), 0.9, segs=6, rings=1)
        rig.part(j, g, c["white_lt"], outline=0.4)
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-30, 30)
            g.slab([(x - 5, 4), (x + 5, 5), (x, 13)], -10, 0.7)
        rig.part(j, g, c["glass"], finish="gloss", outline=0.4)
        g = Geo()
        for k in range(3):
            g.blob((rnd.uniform(-34, 34), -12, 4.0), (4.0, 3.0, 3.0), p=2.2, cuts=3)
        rig.part(j, g, c["leaf"], finish="hair")
    return extras


SKIN_P["asteroid_citadel"] = dict(rock="#6A6470", rock_lt="#7C7683", rock_dk="#56505C", white="#D2CCE6", white_lt="#E2DEF0",
                                  mint="#3FE0B0", mint_core="#D9FFF2", hull="#3A2D56")


def kit_asteroid_citadel(rig, c):
    yield lambda j: boulder(rig, j, (12, 10, 8), c["rock"], 1, jag=0.2)
    yield lambda j: crystal(rig, j, 14, 3.0, c["mint"], c["mint_core"], tilt=24)
    yield lambda j: block(rig, j, (10, 7, 5), c["white"], chip=True, seed=3)
    yield lambda j: boulder(rig, j, (9, 8, 6), c["rock_dk"], 4, jag=0.22)
    yield lambda j: plate(rig, j, 14, 10, c["white_lt"], rivet=c["rock_dk"], rot=(10, 16, 0), bend=10)
    yield lambda j: boulder(rig, j, (7, 6, 5), c["rock_lt"], 6, jag=0.2)
    yield lambda j: crystal(rig, j, 9, 2.2, c["mint"], c["mint_core"], tilt=-30)
    yield lambda j: block(rig, j, (12, 6, 5), c["white"], rot=(0, -12, 6), chip=True, seed=8)


def asteroid_citadel_extras(c):
    """Rock, crystal and white panels sticking out of the citadel's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-30, 30)
            box(g, (x, -8, 8.0), (7.0, 1.4, 5.0), p=5, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-20, 20)))
        rig.part(j, g, c["white"], outline=0.5)
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-30, 30)
            g.lathe([(0.0, -1.0), (2.0, -1.0), (2.4, 0.0), (2.0, 7.0), (0.0, 10.0)], (x, -10, 3.0), (x + rnd.uniform(-4, 4), -12, 13.0), segs=6)
        rig.part(j, g, glow=c["mint"], outline=0.5, outline_hex="#1F8F70")
    return extras


SKIN_P["galleon_bastion"] = dict(wood="#4A3B2E", wood_lt="#5E4C3C", wood_dk="#3A2E24", deck="#7A6652", gold="#D6B04A",
                                 canvas="#E6DCC4", rope="#8A7A5E", iron="#3C3F45", sand="#CDB98E", sand_dk="#B4A07A", sand_lt="#DCCBA2")


def kit_galleon_bastion(rig, c):
    yield lambda j: beam(rig, j, 26, 5, c["wood_lt"], c["wood_dk"], seed=1)
    yield lambda j: plate(rig, j, 16, 9, c["wood"], rivet=c["gold"], rot=(0, 14, 10), bend=6)
    yield lambda j: log(rig, j, 18, 2.6, c["wood_lt"], c["deck"], seed=3)
    yield lambda j: (rig.part(j, Geo().capsule((-10, 0, 0), (10, 0, 2), 2.2, 1.8), c["iron"], finish="metal"))
    yield lambda j: beam(rig, j, 20, 4, c["deck"], c["wood_dk"], rot=(0, 12, 0), seed=5)
    yield lambda j: rag(rig, j)
    yield lambda j: block(rig, j, (9, 6, 5), c["wood"], rot=(10, 20, 0), chip=True, seed=7)
    yield lambda j: (rig.part(j, Geo().lathe([(2.0, 0.0), (6.0, 0.0), (6.0, 2.4), (2.0, 2.4)], (0, 0, -1), (0, 0, 1.4), segs=16), c["rope"], finish="hair"))


def galleon_bastion_extras(c):
    """Planks, a spar and torn canvas sticking out of the wreck's sand heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-30, 30)
            box(g, (x, -6, 8.0), (12.0, 1.4, 2.0), p=5, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-20, 20)))
        rig.part(j, g, c["wood_lt"], outline=0.5)
        g = Geo()
        x = rnd.uniform(-20, 20)
        g.capsule((x - 16, -4, 6), (x + 14, -6, 16), 2.0, 1.6, segs=8, rings=1)
        rig.part(j, g, c["wood_dk"], outline=0.5)
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            g.slab([(x - 7, 12), (x + 6, 14), (x + 8, 5), (x - 2, 2), (x - 8, 6)], -12, 1.0)
        rig.part(j, g, c["canvas"], outline=0.5)
    return extras


SKIN_P["arctic_radar_station"] = dict(conc="#A8ACB0", conc_lt="#BCC0C4", conc_dk="#8D9196", conc_dkr="#787C82", snow="#F2F4F4",
                                      snow_dk="#DCE3E7", ice="#CFE6F0", ice_lt="#E4F2F7", crys="#B6D9E8", crys_dk="#7FA9BF",
                                      crys_glow="#EAF7FC", rebar="#6E5446", steel="#8C949C")


def kit_arctic_radar_station(rig, c):
    yield lambda j: slab_rebar(rig, j, (11, 7, 6), c["conc"], c["rebar"], seed=1)
    yield lambda j: snow_chunk(rig, j, c, (10, 7, 5), seed=2)
    yield lambda j: ice_shard(rig, j, c, 16, 4.0, seed=3, color="ice")
    yield lambda j: block(rig, j, (10, 8, 7), c["conc_dk"], chip=True, seed=4)
    yield lambda j: plate(rig, j, 14, 10, c["steel"], rivet=c["conc_dkr"], rot=(10, 16, 0), bend=12)
    yield lambda j: snow_chunk(rig, j, c, (8, 6, 4), seed=6)
    yield lambda j: icicle_piece(rig, j, c)
    yield lambda j: block(rig, j, (12, 6, 6), c["conc_lt"], rot=(0, -10, 0), chip=True, seed=8)


def arctic_radar_station_extras(c):
    """Rebar, snow and ice sticking out of the station's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-32, 32)
            g.capsule((x, -6, 6), (x + rnd.uniform(-8, 8), -8, 16 + rnd.uniform(0, 6)), 0.8, segs=6, rings=1)
        rig.part(j, g, c["rebar"], finish="metal", outline=0.4)
        g = Geo()
        for k in range(4):
            g.blob((rnd.uniform(-34, 34), -10, 6.0), (5.0, 4.0, 3.0), p=2.4, cuts=3)
        rig.part(j, g, c["snow"])
    return extras


SKIN_P["clocktower_works"] = dict(brick="#8A6A63", brick_lt="#9C7C74", brick_dk="#735852", brick_dkr="#624B46", stone="#C3BCAC",
                                  stone_dk="#A69F90", slate="#403F45", slate_lt="#56555C", iron="#5B6168", iron_lt="#767D86",
                                  iron_dk="#454A51", brass="#B8A776", brass_dk="#9A8A62", dial="#FBF5E2")


def dial_piece(rig, j, c, r=12.0):
    """A broken wedge of the clock face: cream enamel with two hour marks, a brass rim along its arc."""
    pts = [(0.0, 0.0)] + [(r * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for a in range(20, 101, 16)]
    g = Geo().slab([(x - r * 0.3, z - r * 0.4) for x, z in pts], 0.0, 1.6)
    rig.part(j, g, c["dial"], finish="gloss", outline=0.5)
    g = Geo()
    arc = [(r * math.cos(math.radians(a)) - r * 0.3, -0.6, r * math.sin(math.radians(a)) - r * 0.4) for a in range(20, 101, 10)]
    for a_, b_ in zip(arc, arc[1:]):
        g.capsule(a_, b_, 1.1, segs=6, rings=1)
    rig.part(j, g, c["brass"], finish="metal", outline=0.4)
    g = Geo()
    for a in (40.0, 70.0):
        u, w = math.cos(math.radians(a)), math.sin(math.radians(a))
        g.capsule((u * (r - 2.0) - r * 0.3, -1.0, w * (r - 2.0) - r * 0.4), (u * (r - 5.0) - r * 0.3, -1.0, w * (r - 5.0) - r * 0.4), 0.6, segs=4, rings=1)
    rig.part(j, g, c["iron_dk"], finish="metal", outline=0)


def clock_hand(rig, j, c):
    """The fallen minute hand: a long tapered iron hand with its counterweight, a little bent."""
    g = Geo()
    g.capsule((-6.0, 0.0, -1.0), (8.0, 0.0, 0.4), 1.3, 1.0, segs=6, rings=1)
    g.capsule((8.0, 0.0, 0.4), (17.0, 0.0, 2.4), 1.0, 0.5, segs=6, rings=1)
    g.blob((-7.0, 0.0, -1.2), (2.2, 0.8, 2.2), p=2.0, cuts=2)
    rig.part(j, g, c["iron_dk"], finish="metal", outline=0.5)


def slate_tiles(rig, j, c):
    """A few slate tiles from the spire, lying overlapped."""
    g = Geo()
    for k in range(3):
        box(g, (-5.0 + k * 5.0, -k * 1.2, k * 1.0), (5.0, 3.6, 0.7), p=6, cuts=2, rot=(8 - k * 6, 14 * (k - 1), 10 * k))
    rig.part(j, g, c["slate_lt"], outline=0.4)


def kit_clocktower_works(rig, c):
    yield lambda j: brick_chunk(rig, j, c, seed=1)
    yield lambda j: cog(rig, j, 7, 10, c["brass"], c["iron_dk"])
    yield lambda j: dial_piece(rig, j, c)
    yield lambda j: brick_chunk(rig, j, c, (11.0, 7.0, 6.0), color="brick_dk", seed=3)
    yield lambda j: clock_hand(rig, j, c)
    yield lambda j: ibeam(rig, j, 22, c["iron"], c["iron_dk"])
    yield lambda j: slate_tiles(rig, j, c)
    yield lambda j: block(rig, j, (10.0, 5.0, 4.0), c["stone"], rot=(0, 14, 8), chip=True, seed=8)


def clocktower_works_extras(c):
    """Gears, an iron band, glass and bricks sticking out of the works' brick heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        x = rnd.uniform(-26, 26)
        cyl(g, (x, -6, 7.0), (x, -9, 7.0), 6.0, bevel=0.4, segs=20)
        for k in range(9):
            a = 2 * math.pi * k / 9
            box(g, (x + math.cos(a) * 7.0, -7.5, 7.0 + math.sin(a) * 7.0), (1.2, 1.4, 1.0), p=4, cuts=1, rot=(0, -math.degrees(a), 0))
        rig.part(j, g, c["brass"], finish="metal", outline=0.45)
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-30, 30)
            g.capsule((x - 12, -6, 6 + rnd.uniform(0, 4)), (x + 12, -8, 12 + rnd.uniform(0, 6)), 1.0, segs=6, rings=1)
        rig.part(j, g, c["iron"], finish="metal", outline=0.4)
        g = Geo()
        for k in range(4):
            box(g, (rnd.uniform(-34, 34), -11, 3.0), (3.6, 2.0, 1.8), p=6, rot=(0, rnd.uniform(-30, 30), rnd.uniform(0, 60)))
        rig.part(j, g, c["brick_lt"], outline=0.45)
    return extras


SKIN_P["colossus_lighthouse"] = dict(sand="#CDBE9E", sand_lt="#DCCFB2", sand_dk="#B0A282", sea="#9AA0A6", sea_lt="#AEB3B8",
                                     sea_dk="#80868C", bronze="#B8863B", bronze_dk="#8E6A35", verd="#4F8F7F", verd_lt="#67A594",
                                     glass="#3E4448", wood="#7A5E44")


def guardian_helm(rig, j, c):
    """The guardian's crested helm knocked off: a bronze dome with a cheek guard and a verdigris crest."""
    g = Geo().blob((0, 0, 0), (6.0, 5.6, 5.0), p=2.4, cuts=3, rot=(0, 18, 0))
    rig.part(j, g, c["bronze"], finish="bronze", outline=0.5)
    g = Geo().blob((4.6, -1.2, -2.6), (1.6, 4.0, 3.0), p=2.0, cuts=2, rot=(0, 18, 0))
    rig.part(j, g, c["bronze_dk"], finish="bronze", outline=0.4)
    g = Geo()
    pts = [(4.0, 0.0, 4.0), (0.6, 0.0, 7.4), (-4.4, 0.0, 7.6), (-8.6, 0.0, 3.6)]
    for i, (a_, b_) in enumerate(zip(pts, pts[1:])):
        g.capsule(a_, b_, 2.4 - i * 0.4, 2.0 - i * 0.4, segs=8, rings=1)
    rig.part(j, g, c["verd_lt"], finish="metal", outline=0.5)


def torch_arm(rig, j, c):
    """A bronze forearm still gripping the torch, its cup cold and dark."""
    g = Geo()
    g.capsule((-10.0, 0.0, -2.0), (2.0, 0.0, 1.0), 2.2, 1.9, segs=8, rings=1)
    g.blob((3.4, 0.0, 1.4), (2.4, 2.2, 2.2), p=2.2, cuts=2)
    rig.part(j, g, c["bronze"], finish="bronze", outline=0.5)
    g = Geo()
    g.capsule((3.4, 0.0, 1.4), (12.0, 0.0, 5.0), 1.2, 1.4, segs=8, rings=1)
    g.lathe([(0.0, 0.0), (1.8, 0.0), (4.2, 3.0), (4.4, 3.8), (0.0, 3.0)], (12.0, 0.0, 4.6), (15.0, 0.0, 6.0), segs=16)
    rig.part(j, g, c["bronze_dk"], finish="bronze", outline=0.5)


def lantern_shard(rig, j, c):
    """A piece of the lantern room: dark glass panes between bronze mullions."""
    g = Geo().slab([(-7.0, -6.0), (7.0, -5.0), (6.0, 7.0), (-1.0, 9.0), (-6.0, 6.0)], 0.0, 1.0)
    rig.part(j, g, c["glass"], finish="gloss", outline=0.4)
    g = Geo()
    for x in (-3.0, 3.0):
        g.capsule((x, -0.8, -6.0), (x * 0.8, -0.8, 8.0), 0.8, segs=4, rings=1)
    rig.part(j, g, c["bronze_dk"], finish="metal", outline=0.3)


def kit_colossus_lighthouse(rig, c):
    yield lambda j: block(rig, j, (12, 8, 7), c["sand"], chip=True, seed=1)
    yield lambda j: guardian_helm(rig, j, c)
    yield lambda j: block(rig, j, (11, 8, 7), c["sea"], rot=(0, 16, 8), chip=True, seed=3)
    yield lambda j: torch_arm(rig, j, c)
    yield lambda j: bronze_shield(rig, j, c, r=6.4)
    yield lambda j: block(rig, j, (10, 7, 6), c["sand_lt"], rot=(10, 20, 0), chip=True, seed=6)
    yield lambda j: lantern_shard(rig, j, c)
    yield lambda j: block(rig, j, (14, 6, 6), c["sea_dk"], rot=(0, -10, 0), chip=True, seed=8)


def colossus_lighthouse_extras(c):
    """Bronze scraps, a spar and sandstone blocks in the harbour's sea-stone heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            box(g, (rnd.uniform(-34, 34), -10, 4.0), (5.0, 3.6, 3.0), p=6, rot=(0, rnd.uniform(-30, 30), rnd.uniform(0, 60)))
        rig.part(j, g, c["sand_lt"], outline=0.5)
        g = Geo()
        x = rnd.uniform(-20, 20)
        g.blob((x, -12, 6.0), (5.4, 1.6, 4.0), p=2.0, cuts=3, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-30, 30)))
        rig.part(j, g, c["bronze"], finish="bronze", outline=0.45)
        g = Geo()
        x = rnd.uniform(-24, 24)
        g.capsule((x - 14, -4, 8), (x + 12, -6, 14), 1.6, 1.3, segs=8, rings=1)
        rig.part(j, g, c["wood"], outline=0.45)
    return extras


SKIN_P["solar_sail_ark"] = dict(white="#DCD8E6", white_lt="#E9E6F0", white_dk="#B6B0C6", void="#2E2446", void_lt="#45376A",
                                sail="#EEE4C6", sail_dk="#D6C9A4", rib="#CDB27C", rib_dk="#A08C5C", sun="#FFE9AE", mint="#3FE0B0")


def sail_scrap(rig, j, c, seed=0):
    """A torn piece of solar sail: champagne film on a snapped gold rib, a ragged edge."""
    rnd = random.Random(seed)
    pts = [(-12.0, -2.0), (10.0, -4.0), (13.0, 3.0)] + [(13.0 - k * 5.0, 8.0 + rnd.uniform(-2.5, 2.5)) for k in range(1, 6)]
    g = Geo().slab(pts, 0.0, 1.0)
    rig.part(j, g, c["sail"], finish="gloss", outline=0.45)
    g = Geo().capsule((-13.0, -1.2, -2.6), (14.0, -1.2, -4.4), 1.2, 1.0, segs=8, rings=1)
    rig.part(j, g, c["rib"], finish="metal", outline=0.4)


def hull_plate(rig, j, c, w=16.0, h=11.0, bend=10.0, color="white"):
    """A curved plate of the white hull with a gold trim edge."""
    plate(rig, j, w, h, c[color], rot=(0, 12, 6), bend=bend)
    g = Geo().capsule((-w / 2, -1.8, h / 2 - 0.4), (w / 2, -1.8, h / 2 - 1.6), 0.9, segs=6, rings=1)
    rig.part(j, g, c["rib"], finish="metal", outline=0.3)


def light_cell(rig, j, c):
    """A spilled light cell: a white canister with a warm glowing window."""
    g = Geo()
    cyl(g, (0, 0, -5.0), (0, 0, 5.0), 3.6, bevel=0.6, segs=16, squash=(1.0, 1.0))
    rig.part(j, g, c["white_dk"], finish="gloss")
    g = Geo()
    cyl(g, (0, -3.0, -3.0), (0, -3.0, 3.0), 1.4, bevel=0.3, segs=12)
    rig.part(j, g, glow=c["sun"], outline=0)


def kit_solar_sail_ark(rig, c):
    yield lambda j: hull_plate(rig, j, c)
    yield lambda j: sail_scrap(rig, j, c, seed=2)
    yield lambda j: plate(rig, j, 12, 9, c["void_lt"], rivet=c["rib"], rot=(10, -14, 0), bend=-8)
    yield lambda j: light_cell(rig, j, c)
    yield lambda j: (rig.part(j, Geo().capsule((-12, 0, -1), (12, 0, 2), 1.4, 1.1, segs=8, rings=1), c["rib"], finish="metal", outline=0.4))
    yield lambda j: hull_plate(rig, j, c, 12.0, 9.0, -8.0, color="white_lt")
    yield lambda j: sail_scrap(rig, j, c, seed=7)
    yield lambda j: crystal(rig, j, 14, 4.0, c["mint"], "#D8FFF0", tilt=30)


def solar_sail_ark_extras(c):
    """Sail film, gold ribs and white plates sticking out of the ark's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(2):
            x = rnd.uniform(-28, 28)
            g.slab([(x - 9, 6), (x + 8, 9), (x + 10, 16), (x + 1, 19), (x - 8, 14)], -10 - k * 2, 0.9)
        rig.part(j, g, c["sail"], finish="gloss", outline=0.45)
        g = Geo()
        for k in range(3):
            x = rnd.uniform(-32, 32)
            g.capsule((x - 11, -6, 6 + rnd.uniform(0, 4)), (x + 11, -8, 11 + rnd.uniform(0, 6)), 1.0, segs=6, rings=1)
        rig.part(j, g, c["rib"], finish="metal", outline=0.4)
        g = Geo()
        for k in range(3):
            box(g, (rnd.uniform(-34, 34), -10, 4.0), (5.0, 1.4, 3.6), p=6, rot=(0, rnd.uniform(-30, 30), rnd.uniform(0, 60)))
        rig.part(j, g, c["white"], finish="gloss", outline=0.45)
    return extras


SKIN_P["wyrm_coil_keep"] = dict(slate="#7E8792", slate_lt="#8F98A2", slate_mid="#868F99", slate_dk="#69727D", slate_dkr="#59616B",
                                trim="#B9BEC4", gold="#D4A437", green="#4F7A4A", green_dk="#3E6239", horn="#E8DFC8",
                                wood="#7A5E44", wood_dk="#5A4634")


def scale_plate(rig, j, c):
    """A shed dragon scale: a big green leaf-shaped plate with a darker ridge."""
    pts = [(math.cos(math.radians(a)) * (7.0 if 0 < a < 180 else 5.0), math.sin(math.radians(a)) * 6.0 + (2.0 if 0 < a < 180 else 0.0))
           for a in range(0, 360, 24)]
    g = Geo().slab(pts, 0.0, 1.6)
    rig.part(j, g, c["green"], outline=0.5)
    g = Geo().capsule((0.0, -1.0, -5.0), (0.0, -1.0, 7.0), 0.8, segs=6, rings=1)
    rig.part(j, g, c["green_dk"], outline=0, highlight=False)


def coin_spill(rig, j, c):
    """A spill of the hoard's gold coins."""
    g = Geo()
    for k, (x, y, z) in enumerate(((-4, 0, 0), (2, -1, 0.6), (6, 1, 0), (-1, 2, 1.2), (3, 3, 0.4))):
        cyl(g, (x, y, z), (x, y - 0.4, z + 0.8), 2.4, bevel=0.2, segs=12)
    rig.part(j, g, c["gold"], finish="metal", outline=0.35)


def kit_wyrm_coil_keep(rig, c):
    yield lambda j: block(rig, j, (11, 7, 6), c["slate"], chip=True, seed=1)
    yield lambda j: scale_plate(rig, j, c)
    yield lambda j: block(rig, j, (10, 8, 7), c["slate_dk"], rot=(0, 16, 8), chip=True, seed=3)
    yield lambda j: coin_spill(rig, j, c)
    yield lambda j: block(rig, j, (8, 5, 4), c["trim"], rot=(10, 20, 0), chip=True, seed=5)
    yield lambda j: beam(rig, j, 22, 4.4, c["wood"], c["wood_dk"], seed=6)
    yield lambda j: block(rig, j, (12, 6, 6), c["slate_lt"], rot=(0, -10, 0), chip=True, seed=7)
    yield lambda j: scale_plate(rig, j, c)


def wyrm_coil_keep_extras(c):
    """Slate blocks, a shed scale and spilled gold in the keep's heaps."""
    def extras(rig, j, rnd):
        g = Geo()
        for k in range(3):
            box(g, (rnd.uniform(-34, 34), -10, 4.0), (5.0, 3.6, 3.0), p=6, rot=(0, rnd.uniform(-30, 30), rnd.uniform(0, 60)))
        rig.part(j, g, c["trim"], outline=0.5)
        g = Geo()
        x = rnd.uniform(-24, 24)
        g.blob((x, -12, 6.0), (5.0, 1.4, 4.4), p=2.0, cuts=3, rot=(0, rnd.uniform(-30, 30), rnd.uniform(-30, 30)))
        rig.part(j, g, c["green"], outline=0.45)
        g = Geo()
        for k in range(4):
            xx = rnd.uniform(-30, 30)
            cyl(g, (xx, -12, 2.0), (xx, -12.4, 2.6), 1.8, bevel=0.2, segs=10)
        rig.part(j, g, c["gold"], finish="metal", outline=0.35)
    return extras


# skin -> (age, pieces, heap colour keys (back, middle, front + pebbles), what sticks out of the heaps)
SKIN_KITS = {
    "rose_keep": ("medieval", kit_rose_keep, ("stone", "stone_lt", "stone_dk"), rose_keep_extras),
    "mossy_den": ("stone", kit_mossy_den, ("bark_dk", "stone", "bark_lt"), mossy_den_extras),
    "coral_fort": ("gunpowder", kit_coral_fort, ("stone_dk", "stone", "stone_lt"), coral_fort_extras),
    "copper_foundry": ("industrial", kit_copper_foundry, ("stone_dk", "stone", "stone_lt"), copper_foundry_extras),
    "desert_bunker": ("modern", kit_desert_bunker, ("sand_dk", "sand", "sand_lt"), desert_bunker_extras),
    "frost_cave": ("stone", kit_frost_cave, ("rock_dk", "rock", "snow"), frost_cave_extras),
    "gilded_ziggurat": ("bronze", kit_gilded_ziggurat, ("sand_dk", "sand", "sand_lt"), gilded_ziggurat_extras),
    "snowy_keep": ("medieval", kit_snowy_keep, ("slate_dk", "slate", "snow"), snowy_keep_extras),
    "midnight_neon": ("future", kit_midnight_neon, ("char", "char_lt", "char_mid"), midnight_neon_extras),
    "crystal_spire": ("future", kit_crystal_spire, ("rock_dk", "rock", "rock_lt"), crystal_spire_extras),
    "nebula_ark": ("cosmic", kit_nebula_ark, ("hull", "hull_lt", "armor"), nebula_ark_extras),
    "mammoth_bone_lodge": ("stone", kit_mammoth_bone_lodge, ("earth_dk", "earth", "bone_dk"), mammoth_bone_lodge_extras),
    "acropolis_temple": ("bronze", kit_acropolis_temple, ("rock_dk", "rock", "marble_sh"), acropolis_temple_extras),
    "windmill_redoubt": ("gunpowder", kit_windmill_redoubt, ("brick_dkr", "brick", "brick_lt"), windmill_redoubt_extras),
    "rail_depot": ("industrial", kit_rail_depot, ("brick_dkr", "brick", "iron"), rail_depot_extras),
    "jungle_outpost": ("modern", kit_jungle_outpost, ("conc_dkr", "conc", "conc_lt"), jungle_outpost_extras),
    "bio_dome_arcology": ("future", kit_bio_dome_arcology, ("white_dk", "white", "white_lt"), bio_dome_arcology_extras),
    "asteroid_citadel": ("cosmic", kit_asteroid_citadel, ("rock_dk", "rock", "rock_lt"), asteroid_citadel_extras),
    "galleon_bastion": ("gunpowder", kit_galleon_bastion, ("sand_dk", "sand", "sand_lt"), galleon_bastion_extras),
    "arctic_radar_station": ("modern", kit_arctic_radar_station, ("conc_dkr", "conc", "snow"), arctic_radar_station_extras),
    "clocktower_works": ("industrial", kit_clocktower_works, ("brick_dkr", "brick", "brick_lt"), clocktower_works_extras),
    "colossus_lighthouse": ("bronze", kit_colossus_lighthouse, ("sea_dk", "sand", "sand_lt"), colossus_lighthouse_extras),
    "solar_sail_ark": ("cosmic", kit_solar_sail_ark, ("void_lt", "white_dk", "white"), solar_sail_ark_extras),
    "wyrm_coil_keep": ("medieval", kit_wyrm_coil_keep, ("slate_dkr", "slate", "slate_lt"), wyrm_coil_keep_extras),
}


def skin_kit_module(skin):
    age, kit, heap_keys, extras = SKIN_KITS[skin]
    c = SKIN_P[skin]

    def build(rig):
        rig.joint("pieces", "root", (0, 0, 0))
        for i, make in enumerate(kit(rig, c)):
            j = rig.joint(f"p{i}", "pieces", (0, 0, 0), hidden=True)
            make(j)
        cols = [c[k] for k in heap_keys]
        for i, (w, h) in enumerate(((150, 30), (84, 24))):
            j = rig.joint(f"h{i}", "root", (0, 0, 0), hidden=True)
            heap(rig, j, w, h, cols, seed=17 + i * 5, extras=extras(c))
        j = rig.joint("rag", "root", (0, 0, 0), hidden=True)
        rag(rig, j)

    mod = _kit_namespace(age, f"{skin}_kit", f"{skin}.collapse", build, f"base.{age}@{skin}.collapse", f"{skin} collapse kit")
    mod.EXTRA_META["skin"] = skin
    mod.SKIN = skin
    if skin in WA_KIT_KINDS or skin in WB_KIT_KINDS or skin in WC_KIT_KINDS or skin in WD_KIT_KINDS:
        # world wave A part 2: the Stone and Bronze skins' kits take the detail standard with their models (world wave
        # B: the Medieval and Gunpowder skins' kits too, WB_KIT_KINDS; world wave C: the Industrial and Modern skins'
        # kits, WC_KIT_KINDS; world wave D: the Future and Cosmic skins' kits, WD_KIT_KINDS)
        from world import kit_wa as KW
        from world import look_world as LW
        # (the world items' shading: the bases' stronger core shadow turns the moss's shadow tone into the colour
        # rule's yellow band on the small pieces)
        # (the Ziggurat's gold bits take no core shadow: darkened in linear light, the gold's sRGB saturation rose past
        # the colour rule's 40% on the small gold piece)
        shade = dict(KW.SHADE_WORLD, core=0.0) if skin == "gilded_ziggurat" else KW.SHADE_WORLD
        # (a skin in KIT_FINISH takes its own finish: no core shadow, a softer highlight, less white on team)
        fin = KIT_FINISH.get(skin, {})
        LW.opt_in(mod, (WA_KIT_KINDS.get(skin) or WB_KIT_KINDS.get(skin) or WC_KIT_KINDS.get(skin) or WD_KIT_KINDS[skin])(c),
                  highlight=fin.get("highlight", 1.6), shade=dict(shade, **fin["shade"]) if "shade" in fin else shade,
                  rim=fin.get("rim"))
        # the kits keep their own lighter line (render_collapse: 1.9 px, fill x 0.5, value <= 0.45) with v4's inner
        # cover, as the decorations keep theirs: v4's wider, darker line added the moss's dark green to the colour
        # rule's yellow band on the small pieces and grew the sheet
        from ageborn_art import look
        mod.LOOK_OUTLINE = (1.9, 0.5, 0.45, look.UNIT_OUTLINE_V4[3])
    return mod


# world wave A part 2: the Mossy Den kit's moss a few degrees greener (hue 87 and 86, from 82 and 81): lifted, its shadow
# and lit tones drifted into the colour rule's yellow band (hue 81 and under) on the small glowing-mushroom piece
SKIN_P["mossy_den"].update(moss="#6A8C42", moss_lt="#7A9C4E")

# world wave A part 2: the material kinds of the Stone and Bronze skins' kits (their rock and plaster take none, as on
# the bases), from each kit's palette
WA_KIT_KINDS = {
    "mossy_den": lambda c: {c["bark"]: "wood", c["bark_lt"]: "wood", c["bark_dk"]: "wood", c["bark_dkr"]: "wood",
                            c["heart"]: "wood", c["rings"]: "wood", c["moss"]: "fur", c["moss_lt"]: "fur",
                            c["shelf"]: "hide", c["shelf_rim"]: "hide", c["shelf_dk"]: "hide", c["cream"]: "bone",
                            "team": "leather"},
    "frost_cave": lambda c: {c["ice"]: "glass", c["ice_lt"]: "glass", c["crys"]: "glass", c["crys_dk"]: "glass",
                             c["bone"]: "bone", "team": "leather"},
    "mammoth_bone_lodge": lambda c: {c["bone"]: "bone", c["bone_lt"]: "bone", c["bone_dk"]: "bone", c["hide"]: "hide",
                                     c["hide_lt"]: "hide", c["hide_dk"]: "hide", c["wall"]: "wood",
                                     c["rope"]: "leather", "team": "hide"},
    "gilded_ziggurat": lambda c: {c["gold"]: "gold", c["gold_lt"]: "gold", c["gold_dk"]: "gold", c["terra"]: "ceramic",
                                  c["wood"]: "wood", c["wood_dk"]: "wood"},
    "acropolis_temple": lambda c: {c["verd"]: "bronze", c["verd_dk"]: "bronze", c["bronze"]: "bronze"},
    # (the Colossus Lighthouse's kit keeps its shipped look: lifted, its bronze helm, shield and lantern pieces rose 2-3
    # points over the colour rule's share on every try; the kit shows only while the base falls)
}

# world wave B: the material kinds of the Medieval and Gunpowder skins' kits (their rose stone, slate, sea stone, brick,
# hull and sand take none, as on the skins), from each kit's palette
WB_KIT_KINDS = {
    "snowy_keep": lambda c: {c["wood"]: "wood", c["wood_dk"]: "wood", c["ice_lt"]: "glass", c["pine"]: "fur",
                             c["pine_lt"]: "fur", c["berry"]: "cloth"},
    "wyrm_coil_keep": lambda c: {c["wood"]: "wood", c["wood_dk"]: "wood", c["gold"]: "gold", c["horn"]: "bone"},
    "coral_fort": lambda c: {c["coral"]: "bone", c["coral_lt"]: "bone", c["brain"]: "bone", c["brain_dk"]: "bone",
                             c["star"]: "hide", c["wood"]: "wood", c["wood_lt"]: "wood", c["wood_dk"]: "wood",
                             c["iron"]: "iron", c["shell"]: "ceramic", c["shell_pink"]: "ceramic", c["cream"]: "cloth"},
    # world F: the Galleon Bastion's kit (its own finish, KIT_FINISH: with the kits' shared one its gilded chest broke
    # the colour rule once encoded)
    "galleon_bastion": lambda c: {c["deck"]: "wood",
                                  c["canvas"]: "cloth", c["rope"]: "leather", c["iron"]: "iron"},
    # world F: the Rose Keep's and the Windmill Redoubt's kits (their own finish, KIT_FINISH)
    "rose_keep": lambda c: {c["leaf"]: "fur", c["leaf_lt"]: "fur"},
    "windmill_redoubt": lambda c: {c["leaf"]: "fur"},
}

# world F: a kit's own finish where the kits' shared one (highlight 1.6, wave A's world shading, the team's white rim)
# breaks a check: the Galleon's gilded chest rose over the colour rule's share with the core shadow and the full highlight
KIT_FINISH = {
    "galleon_bastion": dict(highlight=1.4, shade=dict(core=0.0), rim={"team_white": 0.08}),
    "rose_keep": dict(highlight=1.4, shade=dict(core=0.0), rim={"team_white": 0.08}),
    "windmill_redoubt": dict(highlight=1.0, shade=dict(core=0.0), rim={"team_white": 0.0}),
}

# world wave C: the material kinds of the Industrial and Modern skins' kits (their stone, brick, slate, sand, adobe,
# concrete and snow take none, as on the skins; the depot's red as an accent), from each kit's palette
WC_KIT_KINDS = {
    "rail_depot": lambda c: {c["iron"]: "iron", c["iron_lt"]: "iron", c["iron_dk"]: "iron", c["armor"]: "iron",
                             c["coal"]: "iron", c["red"]: "bronze"},
    "clocktower_works": lambda c: {c["iron"]: "iron", c["iron_lt"]: "iron", c["iron_dk"]: "iron", c["brass"]: "bronze",
                                   c["brass_dk"]: "bronze"},
    "desert_bunker": lambda c: {c["wood"]: "wood", c["wood_dk"]: "wood", c["olive"]: "iron", c["steel"]: "iron",
                                c["bag"]: "cloth", c["frond"]: "fur", c["frond_lt"]: "fur"},
    "jungle_outpost": lambda c: {c["leaf"]: "fur", c["leaf_lt"]: "fur", c["leaf_dk"]: "fur", c["moss"]: "fur",
                                 c["bamboo"]: "wood", c["bamboo_dk"]: "wood"},
    "arctic_radar_station": lambda c: {c["ice"]: "glass", c["ice_lt"]: "glass", c["crys"]: "glass", c["crys_dk"]: "glass",
                                       c["steel"]: "iron"},
    # (the Copper Foundry's kit keeps its shipped look: lifted, its polished copper piece rose 5.7 points over the
    # colour rule's share; the kit shows only while the base falls)
}

# world wave D: the material kinds of the Future and Cosmic skins' kits (their rock, crystal outcrop stone, charcoal
# and dark hulls take none, as on the skins; the neon, nebula and lamp glows stay light), from each kit's palette
# (Midnight Neon's kit renders again since the Bio-Dome kit's shard is `dome_glass_shard`: a second `glass_shard` of
# the same name shadowed the first, which kit_midnight_neon calls)
WD_KIT_KINDS = {
    "midnight_neon": lambda c: {c["trim"]: "iron", c["glass"]: "glass", c["glass_lt"]: "glass"},
    "crystal_spire": lambda c: {c["crystal"]: "glass", c["crystal_mid"]: "glass", c["crystal_dk"]: "glass"},
    "nebula_ark": lambda c: {c["armor"]: "ceramic", c["armor_lt"]: "ceramic", c["trim"]: "iron"},
    "bio_dome_arcology": lambda c: {c["white"]: "ceramic", c["white_lt"]: "ceramic", c["white_dk"]: "ceramic",
                                    c["glass"]: "glass", c["glass_lt"]: "glass", c["leaf"]: "fur", c["leaf_lt"]: "fur",
                                    c["trunk"]: "wood"},
    "asteroid_citadel": lambda c: {c["white"]: "ceramic", c["white_lt"]: "ceramic"},
    "solar_sail_ark": lambda c: {c["white"]: "ceramic", c["white_lt"]: "ceramic", c["white_dk"]: "ceramic",
                                 c["sail"]: "cloth", c["sail_dk"]: "cloth", c["rib"]: "bronze", c["rib_dk"]: "bronze"},
}


def _kit_namespace(age, slug, file_slug, build, visual_id, name):
    """The pipeline module of a collapse kit (frame names start with `slug`: `<age>_kit_` or `<skin>_kit_`)."""

    def clips():
        return [
            Clip("piece", PIECES, lambda f: {f"p{f}": {"show": True}}, durations=[100] * PIECES),
            Clip("heap", HEAPS, lambda f: {f"h{f}": {"show": True}}, durations=[1000] * HEAPS),
            Clip("rag", 1, lambda f: {"rag": {"show": True}}, durations=[1000]),
        ]

    return SimpleNamespace(
        SLUG=slug, FILE_SLUG=file_slug, VISUAL_ID=visual_id, NAME=name,
        # the canvas fits the wide heap; pieces and the rag sit at the anchor in its middle
        HEIGHT_LU=40, CANVAS=(300, 140), FEET=(150, 78), YAW_DEG=BASE_YAW,
        ANCHORS={"head": (0, 20), "hitCenter": (0, 0)},
        EXTRA_META={"kind": "baseCollapseKit", "age": age, "pieces": PIECES, "heaps": HEAPS},
        build=build, clips=clips, AGE=age, TEAM=True,
    )
