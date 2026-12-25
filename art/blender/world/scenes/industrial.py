"""Industrial scenes (DESIGN A17.12: chimneys, gas holders, rail viaducts, smoke plumes).

Classic "Iron Valley" (format 2, the first Blender layers for Industrial): a smoky works valley under a
hazy cream sky. Far: a many-arched brick viaduct across the valley, tall banded chimneys, two lattice gas
holders, saw-tooth sheds, a pithead winding tower and a chapel spire on the hill. Mid: rows of terraced
houses with chimney pots, a brick works with a bottle kiln, a canal with a lock and a narrowboat, a gantry
crane loading coal, lamp posts. Ambient: chimney and kiln smoke, a steam train crossing the viaduct every
26 s, the crane swings, the winding wheel turns, the narrowboat bobs, lit windows under night skies.

Palette (A17.12): iron #5B6168, coal #2B2A2E, smoke cream #DCD6C8, muted brick #8A6A63; copper #B06A3B
only as a small accent (A11 colour rule).

Layout note: the arena ground covers everything below screen y = -40 lu, so mid-ground objects stand on
a bank whose visible top is at -50..-75 lu.

"Zeppelin Docks" (format 2, round 3; Epic, Trophy Road 3,300): an airship field under a bright sky with
drifting clouds. Back: hills with a far town and its chimneys. Far: two great vaulted hangars, a great
airship held low on the field by its ground lines, an airship's nose in the first hangar's door, the lattice mooring
mast with its cone head (the signature), gas holders with a rail siding of tank wagons, a second mast with a
smaller ship, a row of workshops, a boiler house with a smoking chimney, huts. Mid: the field's
edge: the ground crew's huts, cable winches with drums of mooring line, searchlight towers, fuel tanks,
gas cylinder racks, crates, a fence, a winch lorry, barrels and
ballast, gas lamps, a windsock. Ambient: the airship moored at the mast sways, a second
airship drifts across high over the field, gulls, smoke; hangar lamps, hut windows and the searchlights
glow under night skies.

Palette (PLAN 2b): iron #5B6168, canvas #D8D0BE, brick #8A6A63.
"""
import math
import random

from ageborn_art.geometry import Geo

from world.common import box, cyl, rock
from world.scenes import fauna, kit, skies
from world.scenes.common import PaintedProp, Prop, Scene, dk, lt, mixc, ridge
from world.scenes.kit import Parts

PAL = dict(skyTop=0x96A2AA, skyBottom=0xE2D8C4, light=0xF4E8D0, far=0x8A8682, mid=0x6E6A64, near=0x54504C)
K = dict(
    brick=0x8C6C64, brick_dk=0x765A54, brick_lt=0xA0827A, slate=0x5F6570, slate_dk=0x50555F, iron=0x5B6168, roof=0x737A86, roof_dk=0x646B77,
    iron_dk=0x45494F, coal=0x2E2D31, soot=0x48464C, smoke=0xDCD6C8, copper=0xB06A3B, verdigris=0x6E9A8A,
    hill=0x8C8C74, hill_dk=0x76786A, grass=0x7E8862, grass_dk=0x6A7454, stone=0xA8A296, water=0x7E9294,
    wood=0x6A5444, window=0x3C3B42, cream=0xD8D0BE,
)
SKY = {"top": "#96A2AA", "bottom": "#E2D8C4", "horizon": "#E8DECA", "cloudTint": "#D4CEC2", "celestial": "none",
       "sunAt": [380, -520, 40], "smog": 0.3, "clouds": 0.0}
FAR_E = math.radians(8.0)
MID_E = math.radians(12.0)
# the viaduct deck (far layer): the train runs on it
# (job 6, the review's second round: the scene still a frieze, the viaduct one band on the buildings' plane) the
# viaduct one plane back and at 0.7 of its size (arches of 70 lu, the deck 110 lu over its feet), a step hazier, higher
# on the screen; straight across the valley to x 900, then its right third turning away up the valley, each arch a
# step smaller and paler, the deck rising a little, till it runs into the valley's far side
DECK = {"y": 470.0, "z": 136.0, "x0": -300.0, "x1": 900.0}
DECK_SCREEN_Y = -round((DECK["z"] + 4) * math.cos(FAR_E) + DECK["y"] * math.sin(FAR_E), 1)
VIA_SPAN, VIA_FOOT, VIA_DEPTH, VIA_HAZE = 70.0, 26.0, 11.0, 0.16
VIA_RECEDE = dict(n=9, shrink=0.9, turn=14.0, rise=2.6)
TRAIN_S = 0.75                                # (the train at the viaduct's new size)


def recede_spans():
    """The receding arches: (x start, x end, depth) of each, from the straight deck's end up the valley."""
    out, x, y, span = [], DECK["x1"], DECK["y"], VIA_SPAN * 0.95
    for i in range(VIA_RECEDE["n"]):
        out.append((x, x + span, y))
        x += span
        y += VIA_RECEDE["turn"]
        span *= VIA_RECEDE["shrink"]
    return out


def recede_deck_z(x, y):
    """(job 6, the review's nit: the receding deck read as a staircase, one slab a step higher per arch) the deck's
    height at x on an arch at depth y, so that on the screen the deck is one line rising smoothly from the straight
    deck's end to the last arch (whatever each arch's depth)."""
    sp = recede_spans()
    x0, x1 = sp[0][0], sp[-1][1]
    n = VIA_RECEDE["n"]
    rise_screen = VIA_RECEDE["rise"] * (n - 1) * math.cos(FAR_E) + VIA_RECEDE["turn"] * (n - 1) * math.sin(FAR_E)
    h0 = DECK["z"] * math.cos(FAR_E) + DECK["y"] * math.sin(FAR_E)
    h = h0 + rise_screen * min(1.0, max(0.0, (x - x0) / (x1 - x0)))
    return (h - y * math.sin(FAR_E)) / math.cos(FAR_E)


def recede_deck():
    """The receding arches' deck: (x, y, z) at the far end of each arch (the train's path up the valley)."""
    return [(xb, y, recede_deck_z(xb, y)) for (xa, xb, y) in recede_spans()]
# the winding wheel (far) and the crane (mid). The moving props stay where your half shows them with your
# base at the left (far x < 800, mid x < 680 on a phone); from about 850 the seam cross-fades.
WHEEL = (330.0, 236.0, 156.0)
CRANE = (560.0, 64.0, 44.0)
BOAT = (630.0, 40.0, 42.0)


def scr(p, e):
    x, y, z = p
    return [round(x, 1), -round(z * math.cos(e) + y * math.sin(e), 1)]


def chimney(P, x, y, z, h, r, seed=0):
    """A tall tapering brick chimney with dark bands and a cap."""
    gb = P.g(K["brick_dk"], outline=0.5)
    gd = P.g(K["coal"], outline=0.0, highlight=False)
    cyl(gb, (x, y, z), (x, y, z + h), r, r * 0.68, bevel=0.8, segs=14)
    for t in (0.42, 0.78):
        cyl(gd, (x, y, z + h * t), (x, y, z + h * t + 3.2), r * (1 - 0.32 * t) + 0.5, bevel=0.3, segs=14)
    cyl(gd, (x, y, z + h - 1), (x, y, z + h + 5), r * 0.78, bevel=0.6, segs=14)
    return (x, y, z + h + 6)


def viaduct(P, x0, x1, y, z_deck, n, foot=-30.0, depth=16.0, haze=0.0, sky=0xE2D8C4, ends=(True, True)):
    """A many-arched brick viaduct: battered piers, open arches (the valley shows through), a stone
    cornice and a parapet along the deck. `haze` mixes its colours toward the sky (job 6: a plane back)."""
    gb = P.g(mixc(K["brick"], sky, haze) if haze else K["brick"], outline=0.5)
    gl = P.g(mixc(K["stone"], sky, haze) if haze else K["stone"], outline=0.4)
    span = (x1 - x0) / n
    pier = span * 0.22
    r = (span - pier) / 2
    spring = z_deck - r - 12
    for i in range(n + 1):
        px = x0 + i * span
        box(gb, (px, y, (foot + spring) / 2 + 1), (pier / 2, depth / 2, (spring - foot) / 2 + 1), p=6, taper=(1.25, 1.0), cuts=2)
        box(gl, (px, y - 0.6, spring + 1.2), (pier / 2 + 1.2, depth / 2 + 0.6, 1.4), p=5, cuts=1)
    for i in range(n):
        cx = x0 + (i + 0.5) * span
        pts = [(cx - span / 2, z_deck), (cx + span / 2, z_deck), (cx + span / 2, spring), (cx + r, spring)]
        pts += [(cx + r * math.cos(math.pi * k / 14), spring + r * math.sin(math.pi * k / 14)) for k in range(1, 14)]
        pts += [(cx - r, spring), (cx - span / 2, spring)]
        gb.slab(pts, y, depth)
        # voussoirs: a lighter ring round the arch
        ring = [(cx + (r + 2.4) * math.cos(math.pi * k / 14), spring + (r + 2.4) * math.sin(math.pi * k / 14)) for k in range(15)]
        ring += [(cx + r * math.cos(math.pi * k / 14), spring + r * math.sin(math.pi * k / 14)) for k in range(14, -1, -1)]
        gl.slab(ring, y - depth / 2 - 0.4, 0.8)
    box(gl, ((x0 + x1) / 2, y - 0.6, z_deck + 2.0), ((x1 - x0) / 2 + 4, depth / 2 + 1.4, 2.2), p=6, cuts=1)
    box(gb, ((x0 + x1) / 2, y + 3, z_deck + 7.5), ((x1 - x0) / 2 + 2, 2.6, 3.6), p=6, cuts=1)
    # (job 6) an abutment at each end: the deck lands on masonry founded in the embankment, not in the air
    for ax, sgn, on in ((x0, -1, ends[0]), (x1, 1, ends[1])):
        if not on:
            continue
        box(gb, (ax + sgn * (pier / 2 + 10), y, (foot + z_deck) / 2), (12, depth / 2 + 1.6, (z_deck - foot) / 2 + 1.0), p=7, taper=(1.3, 1.0), cuts=2)
        box(gl, (ax + sgn * (pier / 2 + 10), y - 0.6, z_deck + 2.0), (13.2, depth / 2 + 1.4, 2.2), p=6, cuts=1)


def viaduct_recede(P, x0, y0, z_deck, span0, n, foot=-10.0, depth=16.0, shrink=0.8, turn=10.0, sky=0xE2D8C4, rise=0.0, haze0=0.0, deck_z=None):
    """(job 6, the review: the scene a frieze) the viaduct's far end curving away up the valley into the haze: each
    arch a step smaller and a step paler than the one before it (the camera has no perspective, so the arches shrink
    as they would), the deck held at its height and turning back into the valley (`turn` lu deeper per arch), its
    piers' feet rising toward the horizon, till it lands on the embankment."""
    x, y, span = x0, y0, span0
    z_top = z_deck
    for i in range(n):
        z_deck = z_top + rise * i                         # (job 6, the review's second round: the deck rising a little)
        if deck_z is not None:                           # (its nit: one deck line rising smoothly, not a step per arch)
            za, zb = deck_z(x, y), deck_z(x + span, y)
            z_deck = max(za, zb)
        else:
            za = zb = z_deck
        t = min(1.0, haze0 + (0.75 - haze0) * min(1.0, (i + 1) / n))
        gb = P.g(mixc(K["brick"], sky, t), outline=0.4)
        gl = P.g(mixc(K["stone"], sky, t), outline=0.3)
        pier = span * 0.22
        r = (span - pier) / 2
        f_ = foot + (z_deck - foot) * (1.0 - shrink ** (i + 1)) * 0.45
        spring = z_deck - r - 12 * span / span0
        box(gb, (x + span, y, (f_ + spring) / 2 + 1), (pier / 2, depth / 2, (spring - f_) / 2 + 1), p=6, taper=(1.25, 1.0), cuts=2)
        cx = x + span / 2
        pts = [(cx - span / 2, za), (cx + span / 2, zb), (cx + span / 2, spring), (cx + r, spring)]
        pts += [(cx + r * math.cos(math.pi * k / 14), spring + r * math.sin(math.pi * k / 14)) for k in range(1, 14)]
        pts += [(cx - r, spring), (cx - span / 2, spring)]
        gb.slab(pts, y, depth)
        if deck_z is not None:                           # the cornice and the parapet as sloped bands, end to end
            xa_, xb_ = cx - span / 2 - 0.3, cx + span / 2 + 0.3
            gl.slab([(xa_, za - 0.2), (xb_, zb - 0.2), (xb_, zb + 4.2), (xa_, za + 4.2)], y - 0.6, depth + 2.8)
            ph = 7.2 * span / span0
            gb.slab([(xa_, za + 4.2), (xb_, zb + 4.2), (xb_, zb + 4.2 + ph), (xa_, za + 4.2 + ph)], y + 3, 5.2)
        else:
            box(gl, (cx, y - 0.6, z_deck + 2.0), (span / 2 + 0.6, depth / 2 + 1.4, 2.2), p=6, cuts=1)
            box(gb, (cx, y + 3, z_deck + 7.5 * span / span0), (span / 2 + 0.4, 2.6, 3.6 * span / span0), p=6, cuts=1)
        x += span
        y += turn
        span *= shrink
    return x, y


def gas_holder(P, x, y, z, r, h, fill=0.7):
    """A lattice gas holder: columns and girder rings round a drum with a shallow domed top."""
    gi = P.g(K["iron_dk"], outline=0.3)
    gdr = P.g(K["iron"], finish="metal", outline=0.5)
    cyl(gdr, (x, y, z), (x, y, z + h * fill), r * 0.94, bevel=1.0, segs=28)
    gdr.lathe([(0, 0), (r * 0.94, 0), (r * 0.6, r * 0.12), (0, r * 0.16)], (x, y, z + h * fill), (x, y, z + h * fill + r * 0.16),
              segs=28)
    for k in range(10):
        a = math.pi * 2 * k / 10 + 0.2
        px, py = x + math.cos(a) * r, y + math.sin(a) * r * 0.9
        if py > y + r * 0.45:
            continue
        gi.capsule((px, py, z), (px, py, z + h), 1.5)
    for t in (0.33, 0.66, 1.0):
        gi.lathe([(r - 1.2, -1.2), (r + 0.4, -1.2), (r + 0.4, 1.2), (r - 1.2, 1.2)], (x, y, z + h * t - 1), (x, y, z + h * t + 1),
                 segs=32)


def shed_row(P, x0, n, y, z, w, h, d, roof=None):
    """Saw-tooth roofed works sheds: brick walls with tall dark windows, glazed north lights on top."""
    gb = P.g(K["brick_dk"], outline=0.5)
    gr = P.g(roof or K["slate"], outline=0.5)
    gw = P.g(K["window"], outline=0.0, highlight=False)
    box(gb, (x0 + n * w / 2, y, z + h / 2), (n * w / 2, d / 2, h / 2), p=8, cuts=2)
    gg = P.g(K["window"], outline=0.0, highlight=False)
    for i in range(n):
        cx = x0 + i * w
        gr.slab([(cx, z + h), (cx + w, z + h), (cx + w * 0.18, z + h + w * 0.45)], y, d + 2)
        # (job 6) the north light's glazing on each tooth's steep face
        gg.slab([(cx + 0.6, z + h + 1.0), (cx + w * 0.16, z + h + w * 0.42), (cx + w * 0.12, z + h + w * 0.42), (cx + 0.2, z + h + 2.4)], y - 0.4, d + 1.0)
        for k in range(2):
            box(gw, (cx + w * (0.3 + 0.4 * k), y - d / 2 - 0.3, z + h * 0.5), (w * 0.08, 0.6, h * 0.28), p=5, cuts=1)


def terrace_row(P, st, x0, n, y, z, w=26.0, h=26.0, d=20.0, step=0.0, lights=True, seed=0, smoke=0, wall=None, loom=False, ground=None,
                haze=0.0, sky=0xE2D8C4):
    """A row of two-storey terraced houses: brick fronts, slate roofs, chimney stacks on the party walls, doors and
    windows. `wall` gives other fronts (job 5: stone), `loom` a weavers' row's long band of windows along the top floor.
    With `ground` (job 6: a kit.Ground) each house stands on the ground under it, its floor at its highest corner and a
    plinth down to its lowest, so a row climbing a hill steps with the slope (`z` and `step` then go unused)."""
    rnd = random.Random(seed)
    hz_ = (lambda c: mixc(c, sky, haze)) if haze else (lambda c: c)      # (job 6: a row further up the slope, a step hazier)
    wa, wb = wall or (K["brick"], K["brick_dk"])
    wa, wb = hz_(wa), hz_(wb)
    gb, gb2 = P.g(wa, outline=0.5), P.g(wb, outline=0.5)
    gr = P.g(hz_(K["slate"]), outline=0.5)
    gc = P.g(hz_(K["brick_dk"]), outline=0.4)
    gp = P.g(hz_(K["copper"]), outline=0.3)
    gw = P.g(hz_(K["window"]), outline=0.0, highlight=False)
    gs = P.g(hz_(K["cream"]), outline=0.0)
    gpl = P.g(dk(wb, 0.12), outline=0.4)
    lit, tops = [], []
    rh = d * 0.5
    for i in range(n):
        cx = x0 + i * w
        zz = z + i * step
        if ground is not None:
            fz = kit.footprint_z(ground, cx, y, w, d)
            if fz is None:
                continue
            zz, zf = fz
            if zz - zf > 0.4:
                box(gpl, (cx, y, (zz + zf) / 2), (w / 2 + 0.2, d / 2 + 0.4, (zz - zf) / 2 + 0.6), p=6, cuts=1)
            kit.note_base("terrace", cx, y, zf - 0.5, top=zz, row=True)
            kit.note_building(cx, y, zz, w, d, 0.0)
        (gb if i % 2 else gb2).blob((cx, y, zz + h / 2), (w / 2 - 0.4, d / 2, h / 2), p=8, cuts=2)
        kit.roof3(P, hz_(K["roof"]), cx, y, zz + h - 0.3, w + 0.4, d, rh, oh=0.8, courses=2)   # job 6: one roof line along the row, in three values
        if i % 2 == 0:              # a stack on the party wall, at the ridge, its pots on top
            sx = cx + w / 2
            box(gc, (sx, y + 1, zz + h + rh * 0.5 + 2), (3.0, 2.4, rh * 0.5 + 3.4), p=6, cuts=1)
            for k in (-1, 1):
                cyl(gp, (sx + k * 1.4, y + 1, zz + h + rh + 5), (sx + k * 1.4, y + 1, zz + h + rh + 8), 0.9, bevel=0.2, segs=8)
            tops.append((sx, y + 1, zz + h + rh + 10))
        fy = y - d / 2 - 0.3
        box(gw, (cx - w * 0.22, fy, zz + h * 0.22), (w * 0.09, 0.6, h * 0.2), p=5, cuts=1)
        box(gs, (cx - w * 0.22, fy, zz + h * 0.44), (w * 0.12, 0.7, 1.0), p=4, cuts=1)
        for k, wx in enumerate((cx + w * 0.16, cx - w * 0.16)):
            wz = zz + h * (0.28 if k == 0 else 0.72)
            if loom and k == 1:
                wx, wz = cx, zz + h * 0.74
                box(gw, (wx, fy, wz), (w * 0.38, 0.6, h * 0.08), p=5, cuts=1)
                box(gs, (wx, fy - 0.2, wz - h * 0.1), (w * 0.4, 0.8, 0.8), p=4, cuts=1)
            else:
                box(gw, (wx, fy, wz), (w * 0.1, 0.6, h * 0.12), p=5, cuts=1)
                box(gs, (wx, fy - 0.2, wz - h * 0.13), (w * 0.12, 0.8, 0.8), p=4, cuts=1)
            if lights and rnd.random() < 0.45:
                lit.append((wx, fy, wz))
    for p in lit:
        st.light(p, 4.5)
    for i in range(min(smoke, len(tops))):
        st.amb("emit", "fx.p.smoke", tops[min(len(tops) - 1, i * 2)], rate=0.45, speed=10, scale=1.0, tint=lt(K["smoke"], 0.2), alpha=0.4,
               life=2600)


def foundry(P, x0, L, y, z, h, d):
    """A foundry hall (job 5, in place of a second row of saw-tooth sheds): a long brick hall under a pitched slate roof,
    a raised iron lantern along its ridge, tall dark doors."""
    gb, gr = P.g(K["brick_dk"], outline=0.5), P.g(K["slate"], outline=0.5)
    gw = P.g(K["window"], outline=0.0, highlight=False)
    box(gb, (x0 + L / 2, y, z + h / 2), (L / 2, d / 2, h / 2), p=8, cuts=2)
    kit.roof3(P, K["roof"], x0 + L / 2, y, z + h, L, d, h * 0.34, kind="hip", courses=3)
    # (job 6) the lantern: a raised glazed strip along the ridge under its own small roof
    box(P.g(K["window"], outline=0.3), (x0 + L / 2, y + 1, z + h + h * 0.34 + 1.6), (L / 2 - 14, d * 0.14, 2.2), p=8, cuts=1)
    kit.roof3(P, K["slate_dk"], x0 + L / 2, y + 1, z + h + h * 0.34 + 3.8, L - 26, d * 0.3, 3.2, kind="hip", oh=0.8)
    for k in range(int(L / 36)):
        box(gw, (x0 + 18 + k * 36, y - d / 2 - 0.3, z + h * 0.32), (5, 0.6, h * 0.28), p=5, cuts=1)


def mill_chimney(P, x, y, z, h, r):
    """The mill's own chimney (job 5; Iron Valley's near piece): a square brick plinth with a stone cap, an octagonal
    shaft tapering to a corbelled stone crown, soot at its mouth. Returns the mouth point."""
    gb, gs = P.g(K["brick"], outline=0.6), P.g(K["stone"], outline=0.5)
    box(gb, (x, y, z + h * 0.06), (r * 1.3, r * 1.3, h * 0.06), p=8, cuts=1)
    box(gs, (x, y, z + h * 0.12 + 1.4), (r * 1.42, r * 1.42, 1.6), p=6, cuts=1)
    z1 = z + h * 0.12 + 3.0
    z2 = z + h * 0.92 + 3.0
    gb.lathe([(0.01, 0), (r, 0), (r * 0.66, z2 - z1), (0.01, z2 - z1)], (x, y, z1), (x, y, z2), segs=8, rot=(0, 0, 22.5))
    P.g(K["brick_dk"], outline=0.0).lathe([(r * 0.7, 0), (r * 0.69, 10), (r * 0.69, 10.4), (r * 0.7, 0.4)], (x, y, z2 - 14), (x, y, z2 - 3.6), segs=8,
                                          rot=(0, 0, 22.5))
    gs.lathe([(0.01, 0), (r * 0.7, 0), (r * 0.88, 3.0), (r * 0.88, 6.2), (r * 0.76, 7.6), (0.01, 7.6)], (x, y, z2), (x, y, z2 + 7.6), segs=8,
             rot=(0, 0, 22.5))
    P.g(K["soot"], outline=0.0, highlight=False).lathe([(0.01, 0), (r * 0.64, 0), (r * 0.64, 2.0), (0.01, 2.0)], (x, y, z2 + 7.4), (x, y, z2 + 9.4),
                                                       segs=8, rot=(0, 0, 22.5))
    return (x, y, z2 + 10)


def cotton_mill(P, st, x, y, z, w, floors, fh=26.0, d=40.0):
    """A cotton mill (job 5; Iron Valley's landmark, right of centre): a long block of brick storeys with stone string
    courses and rows of tall windows, a low slate roof, a stair tower at its left end with a pyramid cap, the engine
    house at its right end with its great arched window."""
    gb, gs = P.g(K["brick"], outline=0.6), P.g(K["stone"], outline=0.3)
    gr, gw = P.g(K["slate"], outline=0.5), P.g(K["window"], outline=0.0, highlight=False)
    H = floors * fh
    kit.faceted_box(P, K["brick"], (x, y, z + H / 2), (w / 2, d / 2, H / 2), outline=0.6)   # (job 6: crisp brick corners)
    fy = y - d / 2 - 0.3
    n = int(w / 17)
    rnd = random.Random(int(x))
    for f in range(floors):
        zf = z + f * fh
        if f:
            box(gs, (x, fy + 0.2, zf), (w / 2 + 0.6, 0.8, 1.0), p=4, cuts=1)
        for k in range(n):
            wx = x - w / 2 + (k + 0.5) * w / n
            box(gw, (wx, fy, zf + fh * 0.5), (w / n * 0.26, 0.6, fh * 0.3), p=5, cuts=1)
            if rnd.random() < 0.12:
                st.light((wx, fy - 0.6, zf + fh * 0.5), 4.5)
    kit.roof3(P, K["roof"], x, y, z + H, w + 2, d, 16, kind="hip", courses=3)     # (job 6: three values, courses, the hips show its pitch)
    tx = x - w / 2 - 9
    box(gb, (tx, y - 4, z + (H + 30) / 2), (11, 13, (H + 30) / 2), p=8, cuts=2)
    for f in range(floors + 1):
        box(gw, (tx, y - 17.3, z + f * fh + fh * 0.5), (2.6, 0.6, fh * 0.22), p=5, cuts=1)
    kit.pyramid3(P, K["roof"], tx, y - 4, z + H + 30, 22, 20, oh=1.0, courses=2)
    ex = x + w / 2 + 14
    box(gb, (ex, y + 2, z + 36), (14, 16, 36), p=8, cuts=2)
    kit.roof3(P, K["roof"], ex, y + 2, z + 72, 34, 30, 12, kind="gable", yaw=90.0, courses=2)    # (its gable to the camera)
    pts = [(ex - 6, z + 14), (ex + 6, z + 14), (ex + 6, z + 46)] + [(ex + 6 * math.cos(math.pi * k / 8), z + 46 + 6 * math.sin(math.pi * k / 8)) for k in range(1, 8)] + [(ex - 6, z + 46)]
    gw.slab(pts, y + 2 - 16.4, 1.0)
    st.light((ex, y - 15, z + 34), 5)


def back(st, P):
    """Distant smoky valley ridges with a faint row of chimneys."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    # low enough that a sky theme's moon (y -250) hangs above the ridge, not behind it
    ridge(st, hz(0x8A8A8E, 0.42), -300, 1500, -60, 160, 1400, 61, lumps=8, jag=0.08, peaks=False)
    g = pt.g(hz(0x7E7A80, 0.4), outline=0.0)
    for x, h in ((120, 110), (180, 140), (640, 120), (1180, 150), (1250, 110)):
        cyl(g, (x, 1300, 20), (x, 1300, 20 + h), 9, 6, bevel=0.5, segs=10)
    pt.flush(st)
    for x, h in ((180, 140), (1180, 150)):
        st.amb("emit", "fx.p.smoke", (x, 1300, 26 + h), rate=0.5, speed=7, scale=2.6, tint=hz(0xBCB6AC, 0.3), alpha=0.35, life=4400)


def far(st, P):
    pt = Parts()
    rnd = random.Random(31)
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    # the valley sides: hills left and right, the valley floor between
    ridge(st, hz(0x8E8C90, 0.32), -300, 1500, -20, 150, 560, 5, lumps=9, jag=0.08, peaks=False)
    g = pt.g(hz(K["hill"], 0.08), outline=0.0)
    kit.hill(g, -120, 330, -10, 300, 90, 170, seed=2, jag=0.05, p=2.4)
    kit.hill(g, 1530, 340, -10, 240, 90, 160, seed=3, jag=0.05, p=2.4)      # (job 6: further right, so the viaduct's far end shows)
    # job 6: the valley floor the sheds, the foundry and the pithead stand on (the strip had none under them); (the
    # review's second round) it rises gently up the valley to the viaduct's feet, so it shows between the works and the
    # viaduct (a swell in the middle of the valley hid it)
    floor_z = lambda x, y: 6.0 + max(0.0, y - 280.0) * 0.17 + 1.2 * math.sin(x * 0.009 + 1.3) * min(1.0, max(0.0, (y - 280.0) / 60.0))  # noqa: E731
    kit.terrain(pt.g(hz(K["grass_dk"], 0.1), outline=0.0), -300, 1500, 150, 560, floor_z, step_x=20.0, step_y=10.0, skirt=30.0)
    G = kit.Ground(*[grp for key, grp in pt.groups.items()])
    # job 6: the valley sides' fields, walled in dry stone that follows the ground, and trees in clumps along the walls
    # and down the flanks (in place of 70 bushes at random heights, many of them in the air over the valley). Nothing on
    # the railway's embankments (x -270..-30 and 1220..1460, depth 262..318), which are built after the ground.
    gwl = pt.g(hz(K["stone"], 0.16), outline=0.0)
    for k, (x0, x1, y) in enumerate(((-260, -90, 352), (-250, 120, 384), (1180, 1460, 356), (1100, 1460, 388))):
        kit.wall_on(gwl, G, x0, x1, y, h=3.4, seed=40 + k, block=7.0)
    gt = pt.g(hz(K["wood"], 0.14), outline=0.0)
    gl, gl2 = pt.g(hz(K["grass_dk"], 0.08), outline=0.2), pt.g(hz(0x5E6A4C, 0.1), outline=0.2)
    keep_out = ((-270, -30, 240, 320), (1140, 1600, 240, 380), (-240, -80, 320, 346), (1300, 1460, 320, 346),
                (-62, -18, 312, 346))     # the embankments, the rows and the chapel
    k = 0
    for (x, y) in kit.scatter(-260, 1460, 240, 520, 110, seed=311, clusters=16, gap=9):
        z = G.z(x, y)
        if z is None or z < 30 or any(a < x < b and c < y < d for a, b, c, d in keep_out):
            continue
        kit.tree(gt, gl, gl2, x, y, z - 1, rnd.uniform(20, 34), preset=("broadleaf", "oak", "plane")[k % 3], seed=3100 + k)
        k += 1
    # the chapel on the left hill's top; a row of terraces at the foot of each embankment and one on each hilltop behind,
    # each house on the ground under it (job 6: the rows were built 50 lu under the hill's surface; two roofs showed)
    gs = pt.g(K["stone"], outline=0.4)
    cz, _ = kit.footprint_z(G, -40, 330, 32, 20)
    box(gs, (-40, 330, cz + 14), (16, 10, 14), p=7, cuts=2)
    cyl(gs, (-58, 330, cz - 4), (-58, 330, cz + 52), 6, 5, bevel=0.4, segs=10)
    pt.g(K["slate"], outline=0.4).lathe([(0, 0), (7, 0), (0.4, 30), (0, 31)], (-58, 330, cz + 52), (-58, 330, cz + 83), segs=8)
    kit.roof3(pt, K["roof"], -40, 330, cz + 27.7, 32, 20, 13, oh=1.0, courses=2)   # job 6: the nave's gable, in three values
    # (the hills' faces under the embankments are too steep for a street: a row there stood on stilts)
    terrace_row(pt, st, -226, 7, 336, 0, w=20, h=18, d=14, lights=True, seed=5, ground=G)
    # (job 5: the right hill's row is stone weavers' cottages with their long top-floor windows, not more brick)
    terrace_row(pt, st, 1316, 7, 336, 0, w=20, h=18, d=14, lights=True, seed=6, wall=(K["stone"], dk(K["stone"], 0.1)), loom=True, ground=G)
    # (job 6, the review and the audit: the terraces climb the valley sides) a row stepping down each slope toward the
    # valley floor, behind the chapel on the left, behind the gas holder on the right
    terrace_row(pt, st, -4, 6, 380, 0, w=20, h=17, d=14, lights=True, seed=7, ground=G)
    terrace_row(pt, st, 1094, 6, 412, 0, w=20, h=17, d=14, lights=True, seed=8, wall=(K["stone"], dk(K["stone"], 0.1)), ground=G)
    # (the review's second round: the terraces climb the valley sides) two more rows up each hill behind the first, each a
    # step smaller and hazier, stacks on every row
    for k, (x0, n, y, w, h, d) in enumerate(((-252, 6, 364, 16, 14, 11), (-240, 5, 392, 13, 11, 9))):
        terrace_row(pt, st, x0, n, y, 0, w=w, h=h, d=d, lights=k == 0, seed=50 + k, ground=G, haze=0.1 + 0.1 * k, sky=P["skyBottom"])
    for k, (x0, n, y, w, h, d) in enumerate(((1338, 6, 364, 16, 14, 11), (1352, 5, 392, 13, 11, 9))):
        terrace_row(pt, st, x0, n, y, 0, w=w, h=h, d=d, lights=k == 0, seed=60 + k, wall=(K["stone"], dk(K["stone"], 0.1)), ground=G,
                    haze=0.1 + 0.1 * k, sky=P["skyBottom"])
    # saw-tooth weaving sheds and a foundry hall on the valley floor (below the viaduct's deck)
    shed_row(pt, 210, 8, 196, 10, 28, 34, 24)
    foundry(pt, 760, 186, 192, 10, 38, 26)
    # the viaduct across the valley
    # (job 6, the review: the frieze; its second round: still one band on the buildings' plane) the viaduct a plane back
    # at 0.7 of its size, a step hazier, from behind the left hill across the valley floor, then turning away up the
    # valley: its arches shrinking to half, paler, the deck rising a little, into the valley's far side
    n_ = int(round((DECK["x1"] - DECK["x0"]) / VIA_SPAN))
    viaduct(pt, DECK["x0"], DECK["x1"], DECK["y"], DECK["z"], n_, foot=VIA_FOOT, depth=VIA_DEPTH, haze=VIA_HAZE, sky=P["skyBottom"], ends=(True, False))
    viaduct_recede(pt, DECK["x1"], DECK["y"], DECK["z"], VIA_SPAN * 0.95, VIA_RECEDE["n"], foot=VIA_FOOT, depth=VIA_DEPTH,
                   shrink=VIA_RECEDE["shrink"], turn=VIA_RECEDE["turn"], sky=P["skyBottom"], rise=VIA_RECEDE["rise"], haze0=VIA_HAZE,
                   deck_z=recede_deck_z)
    # chimneys with their smoke
    # (job 5: three, of three heights, in place of five; the mill's own chimney stands near on the right)
    PLUMES.clear()
    for x, y, z, h, r, working in ((150, 330, 20, 230, 11.0, False), (470, 340, 10, 270, 13.0, True), (1290, 300, 80, 170, 9.0, True)):
        zg = G.z(x, y) - 2.0     # job 6: on the ground under it, its top where it was
        top = chimney(pt, x, y, zg, z + h - zg, r)
        if not working:          # (job 6, the review: one stack idle, its mouth cold)
            continue
        # (job 6: the plumes rise high and lean with one wind; the review: as columns that bend downwind and feed the
        # canopy, painted in this strip (far_paint), the emitter's puffs keep them moving at the mouth)
        st.amb("emit", "fx.p.smoke", top, rate=0.8, speed=13, scale=2.4, tint=lt(K["smoke"], 0.1), alpha=0.4, life=4200, drift=9)
        PLUMES.append((st.screen(top), r))
    # gas holders
    for x, y, z, r, h, fill in ((660, 360, 10, 54, 108, 0.62), (1180, 352, 30, 44, 90, 0.82)):
        zg = G.z(x, y - r * 0.9) - 2.0      # job 6: its front columns on the ground, its top where it was
        gas_holder(pt, x, y, zg, r, z + h - zg, fill=(z + h * fill - zg) / (z + h - zg))
    # the pithead winding tower (the wheel turns as a prop)
    gi = pt.g(K["iron_dk"], outline=0.4)
    wx, wy, wz = WHEEL
    pz = G.z(wx, wy) - 1.0            # job 6: the headframe's legs and the winding house on the valley floor
    for dx in (-18, 18):
        gi.capsule((wx + dx, wy, pz), (wx + dx * 0.25, wy, wz - 6), 2.2)
    gi.capsule((wx - 18, wy + 10, pz), (wx, wy, wz - 6), 1.8)
    for t in (0.35, 0.65):
        gi.capsule((wx - 18 * (1 - t * 0.75), wy, pz + (wz - 6 - pz) * t), (wx + 18 * (1 - t * 0.75), wy, pz + (wz - 6 - pz) * t), 1.2)
    box(pt.g(K["brick_dk"], outline=0.5), (wx + 30, wy - 4, pz + 15), (22, 14, 16), p=7, cuts=2)
    st.light((wx + 30, wy - 18, pz + 15), 5)
    # (job 6: the HUD fit guard) the landmark is the winding wheel over the headframe (its legs stand behind the brick
    # works' roof by design: the pithead rises over the valley floor's halls)
    st.mark("winding wheel", "landmark", (wx - 22, wy - 6, wz - 30), (wx + 22, wy + 6, wz + 18))
    # windows of the sheds light up at night
    for x in (300, 420, 560, 820, 920):
        st.light((x, 186, 36), 5)
    pt.flush(st)


def mid(st, P):
    pt = Parts()
    rnd = random.Random(41)
    # the ground: a sooty grass bank (job 6: one continuous bank, its top rolling gently, in place of fifteen cushions
    # side by side, which read as a row of clones with a seam at every join)
    g = pt.g(K["grass"], outline=0.0)
    for i in range(15):
        rnd.uniform(0, 10)                                 # (the draws the cushions took, so what follows keeps its place)
    bank_z = lambda x, y: 44.0 + 2.2 * math.sin(x * 0.011 + 0.7) + 1.4 * math.sin(x * 0.029 + 2.1) - max(0.0, -y) * 0.3  # noqa: E731
    kit.terrain(g, -320, 1520, -20, 140, bank_z, step_x=12.0, step_y=6.0, skirt=40.0)
    G = kit.Ground(g)
    gg = pt.g(K["grass_dk"], finish="hair", outline=0.3)
    # job 6: tufts in clumps on the bank's surface (they were at random heights, some in the air)
    for i, (x, y) in enumerate(kit.scatter(-250, 1450, 22, 48, 46, seed=1004, clusters=12, gap=5, spread=46)):
        z = G.z(x, y)
        if z is not None:
            kit.round_bush(gg, x, y, rnd.uniform(4, 7), seed=1000 + i, z=z - 1.5, flat=0.6)
    # terraced rows on the bank, left and right, each house on the bank under it
    terrace_row(pt, st, -240, 9, 76, 38, w=30, h=30, d=22, seed=3, smoke=2, ground=G)
    terrace_row(pt, st, 1066, 7, 76, 40, w=30, h=30, d=22, seed=4, smoke=1, ground=G)
    # the cotton mill by the canal (job 5: Iron Valley's landmark, its roof over the viaduct's deck) and the mill's own
    # chimney at the bank's front (the near piece), smoking
    cotton_mill(pt, st, 886, 116, 40, 168, 6)            # (job 6, the review: six storeys, its mass over the viaduct's deck)
    top = mill_chimney(pt, 958, 42, 34, 246, 15)
    # (job 6: the HUD fit guard) the mill is the hero; the near pieces composed beside the far pithead
    st.mark("cotton mill", "landmark", (782, 96, 40), (1004, 136, 40 + 6 * 26 + 50))
    st.mark("brick works", "near", (276, 66, 38), (444, 102, 116))
    st.mark("bottle kiln", "near", (444, 64, 38), (496, 116, 124))
    st.mark("crane", "near", (548, 56, 40), (578, 72, 140))
    st.amb("emit", "fx.p.smoke", top, rate=0.9, speed=13, scale=2.4, tint=lt(K["smoke"], 0.1), alpha=0.45, life=5600, drift=9)
    # the brick works with a bottle kiln (x 280-500)
    gb = pt.g(K["brick_dk"], outline=0.5)
    gr = pt.g(K["slate_dk"], outline=0.5)
    gw = pt.g(K["window"], outline=0.0, highlight=False)
    kit.faceted_box(pt, K["brick_dk"], (360, 84, 64), (78, 18, 26), outline=0.5)       # (job 6: crisp brick walls, not a rounded drum)
    # (job 6, the review: a grey box lid) one long hipped roof on its walls in three values with slate courses, and on
    # its ridge the lantern: a raised glazed strip under its own small roof
    kit.roof3(pt, K["roof_dk"], 360, 84, 89.7, 156, 36, 20, kind="hip", oh=1.6, courses=4)
    # (the review's second round: the lantern read as a second lid) its sides a band of light glass panes between thin
    # glazing bars, under its little roof
    box(pt.g(0xBCC4C6, finish="gloss", outline=0.3), (360, 84, 112.0), (54, 4.0, 2.6), p=8, cuts=1)
    gbar_ = pt.g(K["iron_dk"], outline=0.0, highlight=False)
    for k in range(-8, 9):
        box(gbar_, (360 + k * 6.3, 79.7, 112.0), (0.4, 0.4, 2.6), p=4, cuts=1)
    kit.roof3(pt, K["slate"], 360, 84, 114.4, 112, 10, 4.0, kind="hip", oh=1.0)
    for k in range(6):
        x = 302 + k * 23
        pts = [(x - 5, 52), (x + 5, 52), (x + 5, 70)]
        for j in range(1, 6):
            a = math.pi * j / 6
            pts.append((x + 5 * math.cos(a), 70 + 5 * math.sin(a)))
        pts.append((x - 5, 70))
        gw.slab(pts, 65.4, 1.0)
        if k % 2 == 0:
            st.light((x, 64, 62), 5)
    kiln = pt.g(K["brick"], outline=0.5)
    kiln.lathe([(0.2, 0), (26, 0), (27, 18), (22, 40), (10, 60), (7, 74), (8, 78), (0.2, 78)], (470, 90, 38), (470, 90, 116), segs=24)
    cyl(pt.g(K["soot"], outline=0.0, highlight=False), (470, 90, 112), (470, 90, 118), 8.4, bevel=0.4, segs=16)
    st.amb("emit", "fx.p.smoke", (470, 90, 124), rate=0.8, speed=11, scale=1.6, tint=lt(K["smoke"], 0.12), alpha=0.45, life=3000)
    # the canal on the bank top (x 430-770) with a lock gate; the narrowboat bobs as a prop
    gwt = pt.g(K["water"], finish="gloss", outline=0.0)
    box(gwt, (600, 46, 41), (170, 12, 1.2), p=6, cuts=2)
    gst = pt.g(K["stone"], outline=0.4)
    box(gst, (600, 60, 40), (176, 3.2, 3.2), p=6, cuts=1)
    gwd = pt.g(K["wood"], outline=0.4)
    for x in (726, 746):
        box(gwd, (x, 46, 46), (2.2, 12, 6), p=5, cuts=1)
        gwd.capsule((x, 36, 52), (x + 18, 30, 54), 1.1)
    # the gantry crane (static tower; the jib swings as a prop)
    gi = pt.g(K["iron_dk"], outline=0.4)
    cx, cy, cz = CRANE
    for dx in (-9, 9):
        gi.capsule((cx + dx, cy, cz - 4), (cx + dx * 0.6, cy, cz + 86), 1.6)
    for k in range(6):
        z0 = cz + k * 14
        gi.capsule((cx - 9 + k * 0.6, cy, z0), (cx + 9 - (k + 1) * 0.6, cy, z0 + 14), 0.9)
    box(pt.g(K["iron"], finish="metal", outline=0.4), (cx, cy - 2, cz + 92), (8, 7, 6), p=6, cuts=2)
    # coal heaps and barrels
    gcoal = pt.g(K["coal"], outline=0.4)
    for x, s in ((508, 1.0), (534, 0.7), (960, 0.9)):
        rock(gcoal, (x, 34, 38), (22 * s, 12, 12 * s), seed=int(x), jag=0.2, p=2.0)
    gbar = pt.g(K["iron"], finish="metal", outline=0.4)
    for x in (226, 234, 242, 980):
        cyl(gbar, (x, 30, 36), (x, 30, 46), 3.4, bevel=0.6, segs=12)
    # lamp posts (lit under night skies; job 5: three builds, in place of six of one): a swan-neck by the terrace, a
    # lantern on a fluted column with its ladder bar by the works, a double-armed lamp at the lock
    gp, glm = pt.g(K["iron_dk"], outline=0.3), pt.g(K["cream"], outline=0.3)
    gp.capsule((-130, 24, G.at(-130, 24, 35) - 1), (-130, 24, 96), 1.2)     # job 6: the posts stand on the bank, not over it
    gp.capsule((-130, 24, 96), (-124, 24, 98), 0.9)
    box(glm, (-123, 23, 95), (2.6, 2.2, 3.2), p=4, cuts=1)
    st.light((-123, 22, 95), 7)
    gp.capsule((236, 24, G.at(236, 24, 35) - 1), (236, 24, 44), 2.6, 1.8)
    gp.capsule((236, 24, 44), (236, 24, 88), 1.3)
    gp.capsule((229, 24, 80), (243, 24, 80), 0.7)
    box(glm, (236, 23, 93), (3.0, 2.6, 4.0), p=4, cuts=1)
    gp.lathe([(0.01, 0), (4.2, 0), (0.6, 4.0), (0.01, 4.6)], (236, 24, 97), (236, 24, 101.6), segs=6)
    st.light((236, 22, 93), 7)
    gp.capsule((700, 24, G.at(700, 24, 35) - 1), (700, 24, 104), 1.3)
    for sx in (-1, 1):
        gp.capsule((700, 24, 98), (700 + sx * 9, 24, 101), 0.8)
        box(glm, (700 + sx * 10, 23, 98), (2.4, 2.0, 3.0), p=4, cuts=1)
        st.light((700 + sx * 10, 22, 98), 6)
    pt.flush(st)


PLUMES = []          # (job 6) the far strip's working stacks' mouths (screen lu) and radii, filled by far(), painted by far_paint


def far_paint(arr, f, depth, normals):
    """(job 6) Light in the valley, laid on the ground plan: the smoke canopy thick over the right half shades the
    valley there (the foundry, the gas holder, the right slope), the low sun from the left finds the valley floor in
    the middle (the sheds, the pithead) through a break in it; the left slope half lit."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=(-0.85, -0.3, 0.42), kl=0.16, ks=0.28)      # the low sun at the left on every form
    # the working stacks' smoke: columns rising from the mouths, bending downwind to the right into the canopy
    for k, ((sx, sy), r) in enumerate(PLUMES):
        arr = skypaint.plume(arr, f, sx, sy, h=190 + 40 * k, w0=r * 1.8, w1=r * 9.0, tones=(0xE0D8CA, 0xC8BFB0, 0xA49A8E), lean=1.1, amax=0.5,
                             seed=40 + k)
    return skypaint.ground_light(arr, f, shadows=[(1160, 380, 640, 320), (-200, 420, 300, 200)], lights=[(380, 250, 640, 180)], top=120, bottom=900,
                                 shade=0x3A3836, sun=0xFFE8C8, ks=0.3, kl=0.2, seed=12, depth=depth)


far_paint.wants_depth = True
far_paint.wants_normals = True


def mid_paint(arr, f, normals):
    """(job 6) The bank's two ends, the terraced rows, under the smoke's shade; the mill and its chimney between them
    in the light: the hero lit, the near plane framing it."""
    from world.scenes import skypaint
    arr = skypaint.sun_shade(arr, normals, sun=(-0.85, -0.3, 0.42), kl=0.14, ks=0.26)
    return skypaint.ground_light(arr, f, shadows=[(-80, 0, 560, 0), (1320, 0, 520, 0)], columns=True, ks=0.2, seed=13)


mid_paint.wants_normals = True


# -- props ----------------------------------------------------------------------------------------
def _loco(rig, s=TRAIN_S):
    """A small tank engine facing right (+x): boiler, chimney, cab, buffers; the wheels' rods move. (job 6: built at
    `s`, the viaduct's size a plane back)"""
    v = lambda *a: tuple(c * s for c in a)  # noqa: E731
    rig.joint("body", "all", (0, 0, 0))
    rig.part("body", Geo().blob(v(4, 0, 9), v(12, 5, 4.6), p=3.0), "#3E3F45", finish="metal", outline=0.5)
    rig.part("body", Geo().capsule(v(-6, 0, 10), v(14, 0, 10), 4.4 * s), "#2E3034", finish="metal", outline=0.5)
    rig.part("body", Geo().blob(v(-9, 0, 13), v(5, 5, 6), p=4.0), "#4A2F2C", outline=0.5)
    rig.part("body", Geo().blob(v(-9, 0, 19.6), v(6, 5.6, 1.2), p=4.0), "#2E3034", outline=0.4)
    rig.part("body", Geo().capsule(v(13, 0, 13), v(13, 0, 19), 1.6 * s, 2.0 * s), "#2E3034", outline=0.4)
    rig.part("body", Geo().sphere(v(5, 0, 14.6), 2.0 * s), "#B06A3B", finish="metal", outline=0.3)
    for k in range(2):
        rig.joint(f"rod{k}", "all", (0, 0, 0), hidden=True)
        g = Geo().capsule(v(-4, -5.4, 3.6 + k * 1.6), v(10, -5.4, 3.6 + (1 - k) * 1.6), 0.6 * s)
        rig.part(f"rod{k}", g, "#8C8E92", finish="metal", outline=0.0)
    gw = Geo()
    for x in (-4, 3, 10):
        gw.lathe([(0, -0.8 * s), (3.2 * s, -0.8 * s), (3.2 * s, 0.8 * s), (0, 0.8 * s)], v(x, -5, 3.2), v(x, -6, 3.2), segs=14)
    rig.part("body", gw, "#2A2A2E", outline=0.4)


def _wagon(rig, s=TRAIN_S):
    v = lambda *a: tuple(c * s for c in a)  # noqa: E731
    rig.part("all", Geo().blob(v(0, 0, 8), v(10, 5, 4.4), p=4.0), "#6A5444", outline=0.5)
    rig.part("all", Geo().blob(v(0, 0, 12.4), v(9.4, 4.6, 1.6), p=3.0), "#2E2D31", outline=0.4)
    gw = Geo()
    for x in (-6, 6):
        gw.lathe([(0, -0.8 * s), (3.0 * s, -0.8 * s), (3.0 * s, 0.8 * s), (0, 0.8 * s)], v(x, -5, 3.0), v(x, -6, 3.0), segs=14)
    rig.part("all", gw, "#2A2A2E", outline=0.4)


def _wheel_build(rig):
    rig.joint("w", "all", (0, 0, 0))
    g = Geo().lathe([(13.0, -1.2), (14.6, -1.2), (14.6, 1.2), (13.0, 1.2)], (0, 0, 0), (0, -1, 0), segs=28)
    rig.part("w", g, "#3E4248", finish="metal", outline=0.3)
    gs = Geo()
    for k in range(4):
        a = math.pi * k / 4
        gs.capsule((-13.4 * math.cos(a), 0, -13.4 * math.sin(a)), (13.4 * math.cos(a), 0, 13.4 * math.sin(a)), 0.9)
    gs.sphere((0, -0.6, 0), 2.4)
    rig.part("w", gs, "#2E3238", outline=0.2)


def _jib_build(rig):
    """The crane's jib and hook, about the tower top (rotates in depth for the swing)."""
    rig.joint("jib", "all", (0, 0, 0))
    g = Geo()
    g.capsule((-14, 0, 0), (52, 0, 4), 1.4)
    g.capsule((-14, 0, 6), (52, 0, 6), 1.0)
    for k in range(9):
        x = -14 + k * 8
        g.capsule((x, 0, 0.5 + k * 0.45), (x + 8, 0, 6), 0.6)
    g.capsule((0, 0, 6), (0, 0, 16), 1.0)
    rig.part("jib", g, "#45494F", outline=0.3)
    rig.part("jib", Geo().blob((-12, 0, 3), (5, 4, 4), p=4.0), "#5B6168", finish="metal", outline=0.4)
    g = Geo().capsule((44, 0, 4), (44, 0, -22), 0.35)
    g.blob((44, 0, -24), (2.2, 1.2, 2.6), p=3.0)
    rig.part("jib", g, "#2E2D31", outline=0.2)


def _boat_build(rig):
    rig.part("all", Geo().blob((0, 0, 4), (26, 4.4, 3.6), p=3.6, taper=(0.9, 1.0)), "#3E5A4E", outline=0.5)
    rig.part("all", Geo().blob((-4, 0, 9.6), (16, 3.8, 3.2), p=4.0), "#7A3E3A", outline=0.5)
    rig.part("all", Geo().blob((-4, 0, 13.2), (16.6, 4.0, 0.8), p=4.0), "#D8D0BE", outline=0.3)
    rig.part("all", Geo().capsule((8, 0, 13), (8, 0, 18), 0.9), "#2E2D31", outline=0.2)


def props():
    wx, wy, wz = WHEEL
    cx, cy, cz = CRANE
    plist = [
        Prop("loco", "far", _loco, [{"rod0": {"show": True}}, {"rod1": {"show": True}}], (28, 20, 2), DECK_SCREEN_Y),
        Prop("wagon", "far", _wagon, [{}], (20, 14, 2), DECK_SCREEN_Y),
        Prop("wheel", "far", _wheel_build, [{"w": {"r": 22.5 * k}} for k in range(4)], (34, 17, 17), scr(WHEEL, FAR_E)[1]),
        Prop("jib", "mid", _jib_build, [{}], (140, 40, 40), scr((cx, cy, cz + 98), MID_E)[1]),
        Prop("boat", "mid", _boat_build, [{}], (60, 22, 4), scr(BOAT, MID_E)[1]),
    ]
    # (job 6, the review's second round: the train on the receding viaduct) along the deck to the turn, then up the
    # valley on the receding arches, fading into the haze as they shrink
    keys = [[0, -330, DECK_SCREEN_Y, 1], [9.0, DECK["x1"], DECK_SCREEN_Y, 1]]
    t, px = 9.0, DECK["x1"]
    for i, (x, y, z) in enumerate(recede_deck()):
        t += (x - px) / 136.0
        px = x
        keys.append([round(t, 1), round(x), round(scr((x, y, z + 4), FAR_E)[1]), round(max(0.0, 1.0 - (i + 1) / 5.0), 1)])
        if i >= 4:                                     # (the keys rounded: layers.json keeps to its 3 KB)
            break
    sprites = [
        {"kind": "path", "layer": "far", "fps": 8, "periodS": 26, "keys": keys,
         "group": [{"frames": ["loco_0", "loco_1"], "dx": 0, "dy": 0}, {"frames": ["wagon_0"], "dx": -20, "dy": 0},
                   {"frames": ["wagon_0"], "dx": -38, "dy": 0}, {"frames": ["wagon_0"], "dx": -55, "dy": 0}],
         "trail": {"part": "fx.p.smoke", "rate": 3.2, "dx": 10, "dy": -14, "speed": 9, "scale": 0.9, "tint": 0xE8E2D6, "alpha": 0.5,
                   "life": 2200}},
        {"kind": "loop", "layer": "far", "frames": [f"wheel_{k}" for k in range(4)], "fps": 6, "at": scr(WHEEL, FAR_E)},
        {"kind": "bob", "layer": "mid", "frames": ["jib_0"], "fps": 1, "at": scr((cx, cy, cz + 98), MID_E), "amp": [0, 0],
         "periodS": 9, "tilt": 8},
        {"kind": "bob", "layer": "mid", "frames": ["boat_0"], "fps": 1, "at": scr(BOAT, MID_E), "amp": [1.2, 0.8], "periodS": 5,
         "tilt": 1.5},
    ]
    return plist, sprites


# -- Viaduct Gorge (round 2; Rare, Time Capsule) ------------------------------------------------------
# A stone railway viaduct high over a pine gorge under a clear, crisp sky: grey stone where Iron Valley is
# brick, mountains and forest where it is smoke and sheds. Back: rocky mountains with a little snow. Far:
# the gorge's cliffs with pine forests on top, a waterfall down its back wall, the viaduct's tall piers
# and two tiers of arches across it, a tunnel portal in the left cliff. Mid: a grassy bank with pines, a
# signal box, a water tower, telegraph poles and boulders. Ambient: a steam train crosses every 25 s and
# runs into the tunnel, puffing; the waterfall shimmers; a hawk circles the gorge; the signal box's
# windows and the lamps glow under night skies.
# Palette (PLAN 2b): grey stone #9AA0A6, pine #4F6E4A, iron #5B6168.
VG_PAL = dict(skyTop=0x6FA0C8, skyBottom=0xE6ECEC, light=0xF6F8F4, far=0x8C949A, mid=0x6E766A, near=0x545C50)
VG = dict(
    stone=0x9AA0A6, stone_dk=0x80868D, stone_lt=0xB4B8BC, cliff=0x8A8C8E, cliff_dk=0x6E7074, pine=0x4F6E4A, pine_dk=0x3E5A3C,
    pine_lt=0x5E7E56, forest=0x5C7650, forest_dk=0x4E6646, ballast=0x8E8A84, grass=0x748A5A, grass_dk=0x5E7448, iron=0x5B6168, iron_dk=0x45494F, wood=0x6A5444, brick=0x8C6C64, roof=0x5F6570,
    water=0xD4E2E4, water2=0xB4C8CC, river=0x7E9A9C, window=0x3C3B42, cream=0xD8D0BE, mount=0x8E8C9A, snow=0xEEF0F0,
)
# (item 56, review round 0 #1: no bare sun disc; the light's direction carries it) (item 56 review round 1 #5: the
# runtime's band of round puffs gave way to a painted mountain sky, `vg_sky`)
VG_SKY = {"top": "#7AA4C6", "bottom": "#E6ECEC", "horizon": "#EEF2F0", "cloudTint": "#F6F8F8", "celestial": "none",
          "clouds": 0.0}
VG_FAR_E = math.radians(8.0)
VG_MID_E = math.radians(12.0)
VG_DECK = {"y": 330.0, "z": 168.0, "x0": -300.0, "x1": 1500.0}
VG_DECK_Y = -round((VG_DECK["z"] + 4) * math.cos(VG_FAR_E) + VG_DECK["y"] * math.sin(VG_FAR_E), 1)
VG_TUNNEL_X = 96.0
VG_FALL = (470.0, 556.0, 150.0, 146.0)   # the waterfall (far): x, depth, lip z, drop (item 56: in the gorge's back wall)
VG_GORGE = (214.0, 712.0)                 # the viaduct's abutments (far x): the gorge's near rims fall between them
VG_HEAD = (500.0, 880.0, 210.0)           # the snow peak at the valley's head (far): x, depth, height over its 150 lu base
VG_DIP = (490.0, 54.0, 24.0)              # the mid bank's dip where the river runs out (mid x, half width, depth)


def _vg_cliff_z(x):
    """Top of the gorge's cliffs (far): high either side, falling into the gorge between x 230 and 680."""
    if 230 < x < 680:
        return 0.0
    return VG_DECK["z"] - 6


def _vg_vtop(x):
    """(item 56 review round 1 #1: the piers stood on the meadow at the signal box's level, the viaduct spanned a
    meadow) The top of the gorge's near rims under the viaduct: a V from both abutments down to the river, steeper at
    the rims and easing toward the bottom, where the river runs out through a notch."""
    c = (VG_GORGE[0] + VG_GORGE[1]) / 2
    u = min(1.0, abs(x - c) / ((VG_GORGE[1] - VG_GORGE[0]) / 2))
    z = 2.0 + 156.0 * u ** 1.3
    if abs(x - c) < 20:
        z = min(z, 0.0)
    return z


def _vg_course(y):
    """The river's course down the valley behind the gorge (far): its x at depth `y`."""
    u = max(0.0, y - VG_FALL[1])
    return VG_FALL[0] + 16.0 * math.sin(u / 74.0) + 0.06 * u


def _vg_peak(x, y, cx, cy, h, rx, ry, rib_n=7, phase=0.0):
    """A massif's height at (x, y) with ribs: a soft cone whose camera-facing flanks are ribbed (rock ribs and the gullies
    between them, radiating from the summit); returns (height, rib, share of the height)."""
    r = math.hypot((x - cx) / rx, (y - cy) / ry)
    if r >= 1.0:
        return 0.0, 0.0, 0.0
    a = math.atan2(x - cx, cy - y)
    rib = math.cos(a * rib_n + phase)
    z = h * (1.0 - r) ** 1.2 * (1.0 + 0.07 * rib * min(1.0, r * 3.0))
    return z, rib, z / h


def _vg_valley(x, y):
    """(item 56 review round 1 #2 and #6: the river was a pale ribbon on a faceted green hill, starting at its top with
    sky behind it; the hills polygons with straight facets) The valley behind the gorge as one soft ground sheet: two
    forested slopes rising either side of the river's course, with shoulders and saddles along them; the valley floor
    climbing to a snow peak at its head; the river's cleft cut into the floor as a narrow V. Returns (height, distance
    from the course, the peak's rib, its share of the peak's height)."""
    fx, fy, fz, drop = VG_FALL
    u = max(0.0, y - fy)
    ax = _vg_course(y)
    d = abs(x - ax)
    floor = fz + 2.0 + min(u, 214.0) * 0.32
    side = 84.0 * (1.0 - math.exp(-(d / 160.0) ** 2))
    side *= 0.62 + 0.38 * min(1.0, u / 150.0)
    sh = (22.0 * math.sin(x / 140.0 + 0.6) + 10.0 * math.sin(x / 57.0 + 2.1)) * min(1.0, d / 220.0)
    z = floor + side + sh - max(0.0, y - 770.0) * 1.3          # the slopes' crests at about y 770; behind them they fall away
    z -= 15.0 * max(0.0, 1.0 - d / 19.0) * min(1.0, u / 24.0) * (1.0 - min(1.0, max(0.0, y - 740.0) / 40.0))
    best = (0.0, 0.0, 0.0)
    for (hx, hy, hh, rx, ry, n, ph) in ((VG_HEAD[0], VG_HEAD[1], VG_HEAD[2], 230.0, 130.0, 8, 0.7), (VG_HEAD[0] - 120, VG_HEAD[1] + 24, VG_HEAD[2] * 0.7, 160.0,
                                        110.0, 7, 2.6), (780.0, 900.0, 150.0, 170.0, 110.0, 7, 1.9)):
        zp, rib, share = _vg_peak(x, y, hx, hy, hh, rx, ry, rib_n=n, phase=ph)
        r = math.hypot((x - hx) / rx, (y - hy) / ry)
        if r < 1.0:
            zp += 150.0 * min(1.0, (1.0 - r) * 4.0)
        if zp > best[0]:
            best = (zp, rib, share)
    if best[0] > z:
        return best[0], d, best[1], best[2]
    return z, d, 0.0, 0.0


def _vg_near(x, y):
    """(item 56 review round 1 #6 and the nit on the tunnel) The gorge's near sides as one ground sheet: the ledge the
    line runs on either side of the gorge, the hillside falling toward the camera in front of it and rising behind it
    with shoulders; the hill over the tunnel wrapping round the portal's cutting, which comes down to the ledge east of
    the portal; nothing inside the gorge's plan (its rims and walls are rock)."""
    led = VG_DECK["z"] - 2.0
    if y >= 342:
        xl, xr = 236 + (y - 342) * 150 / 206, 690 - (y - 342) * 132 / 206
    elif y >= 306:
        xl, xr = 198 + (y - 306) * 38 / 36, 728 - (y - 306) * 38 / 36
    else:
        xl, xr = 198.0, 728.0
    if xl - 2 < x < xr + 2:
        return -60.0
    e = min(abs(x - xl), abs(x - xr))
    if y < 338:                                          # (the hillside keeps its height by the rims, wrapping their ends)
        # (item 56 review round 4 #1: right of the right rim that wrapping shoulder stood as a pale strip with a shaded
        # wedge beside it, a pane of glass by the viaduct) on the right the slope falls as it does elsewhere, so the
        # rim's rock end meets it with nothing between
        wrap = 0.15 if x < 460 else 1.0
        z = led - (338.0 - y) * 1.4 * min(1.0, wrap + e / 60.0)
    elif y < 374:
        z = led
    else:
        b = y - 374.0
        z = led + 118.0 * (1.0 - math.exp(-b / 62.0)) + (16.0 * math.sin(x / 120.0 + 1.3) + 8.0 * math.sin(x / 47.0)) * min(1.0, b / 60.0)
    tx = VG_TUNNEL_X
    if x < 200 and y >= 336:                            # the hill over the tunnel
        t = max(0.0, min(1.0, (200.0 - x) / 54.0))
        t = t * t * (3 - 2 * t)
        z = max(z, led + 48.0 * t + min(44.0, max(0.0, y - 336) * 0.9) * t + 18.0 * math.exp(-((x - tx + 40) / 90.0) ** 2) * t)
    if y > 380:                                          # the ground comes down to the gorge walls' tops at the rim
        z = min(z, 132.0 + 1.5 * max(0.0, e - 34.0))
    return max(-30.0, z - 8.0 * math.exp(-e / 10.0))


def vg_sky(arr, f):
    """(item 56 review round 1 #5) A mountain sky on a fine summer afternoon, lit from the upper left: cumulus building
    over the high massifs, their flat bases at their own heights just over the summits, their ends torn by the wind;
    smaller clouds lower toward the horizon, showing between the peaks; one cloud's shadow on the right massif."""
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    for (x, base, w, h, seed, peaks) in ((300, -272, 96, 18, 41, [(0.0, 1.0, 0.45)]), (760, -262, 130, 24, 42, [(-0.1, 1.0, 0.4), (0.35, 0.7, 0.3)]),
                                         (1010, -276, 80, 15, 43, [(0.0, 1.0, 0.5)]), (-140, -284, 110, 20, 44, [(0.1, 1.0, 0.42)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR)
    for (x, y, w, h, seed) in ((560, -300, 210, 7, 51), (1300, -296, 160, 6, 52), (-60, -318, 180, 6, 53)):
        sky.wisp(x, y, w, h, skies.STREAK, seed=seed, n=3)
    skies.cu(sky, 640, -352, 190, 50, [(-0.25, 1.0, 0.32), (0.3, 0.72, 0.26)], 45, skies.TONES_MID, lean=0.07)
    # the towers over the massifs: the left one the biggest, building; its base a dark flat band just over the summit
    skies.cu(sky, 150, -452, 420, 160, [(-0.32, 0.82, 0.26), (0.02, 1.0, 0.3), (0.42, 0.62, 0.22)], 46, skies.TONES_NEAR, lean=0.06,
             r_top=0.12, r_bot=0.21, height_k=0.7)
    skies.cu(sky, 1240, -420, 330, 118, [(-0.2, 1.0, 0.3), (0.32, 0.7, 0.24)], 47, skies.TONES_NEAR, lean=0.07, r_top=0.13, r_bot=0.22,
             height_k=0.7)
    for (x, y, w, h, seed) in ((-90, -446, 150, 8, 61), (420, -470, 120, 7, 62), (1460, -424, 140, 8, 63), (960, -440, 110, 6, 64)):
        sky.wisp(x, y, w, h, (0xF2F4F4, 0xE4E9EC, 0xD2DAE0), seed=seed, n=3, torn=0.5)
    arr = sp.ground_light(arr, f, shadows=[(1240, -300, 300, 120)], top=-560, bottom=-150, shade=0x4C5868, ks=0.3, seed=48, columns=True)
    return sp.over_under(arr, sky.buf)


def vg_back(st, P):
    """Rocky mountains with a little snow (low under the moons' place, x 820-980). (item 56, review round 0 #3: each
    massif a main summit with shoulders and a saddle) (item 56 review round 1 #6: white cones on grey bases) The range is
    one soft sheet: each massif a summit with lower shoulders and the saddles between them, its camera-facing flanks
    ribbed, the snow lying in the gullies between the rock ribs and only the highest parts white all over."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    gr, gs = pt.g(hz(VG["mount"], 0.26), outline=0.0), pt.g(hz(VG["snow"], 0.1), outline=0.0, highlight=False)
    gr2 = pt.g(hz(mixc(VG["mount"], VG["cliff_dk"], 0.4), 0.3), outline=0.0)
    gs2 = pt.g(hz(mixc(VG["snow"], VG["mount"], 0.25), 0.12), outline=0.0, highlight=False)
    rnd = random.Random(5)
    cones = []
    # (x, main height, half width, snowline) for each massif; its shoulders are lower summits off its flanks
    for i, (x, h, rx, sn) in enumerate(((-220, 250, 170, 0.62), (110, 352, 210, 0.56), (470, 214, 150, 0.7), (880, 104, 150, 1.1), (1180, 280, 190, 0.6),
                                        (1460, 300, 170, 0.6))):
        y = 1500 + rnd.uniform(-60, 60)
        cones.append((x, y, h, rx, sn, i * 1.3))
        for k, (dx, hk, rk) in enumerate(((-0.46, 0.8, 0.6), (0.42, 0.88, 0.55), (0.86, 0.66, 0.5))):
            if h < 150 and k > 0:
                break
            cones.append((x + dx * rx * rnd.uniform(0.85, 1.15), y - 30 + k * 20, h * hk * rnd.uniform(0.9, 1.04), rx * rk, min(1.1, sn + 0.08), i + k * 2.1))

    def at(x, y):
        best = (0.0, 0.0, 0.0, 1.0)
        for (cx, cy, h, rx, sn, ph) in cones:
            z, rib, share = _vg_peak(x, y, cx, cy, h, rx, rx * 0.8, rib_n=9, phase=ph)
            if z > best[0]:
                best = (z, rib, share, sn)
        return best

    def fz(x, y):
        return at(x, y)[0] - 60.0

    def pick(x, y):
        z, rib, share, sn = at(x, y)
        if share > sn + 0.3 or (share > sn and rib < 0.15):
            return 2 if rib < -0.4 or share > sn + 0.3 else 3
        return 0 if rib > -0.1 else 1

    kit.terrain_split([gr, gr2, gs, gs2], -320, 1560, 1280, 1720, fz, pick, step_x=6.0, step_y=8.0, skirt=30.0)
    pt.flush(st)


def _vg_scots_pine(gt, gt2, gc, gc2, gn, x, y, z, h, seed=0):
    """(job 6, item 56 #5: a bare trunk under six stacked flat pads wider than its limbs reach) a Scots pine: a grey-brown
    lower trunk turning orange above a kink, long crooked limbs from its upper third, each reaching out to a flat-topped
    clump of needles at its tip, so the crown is a few irregular plates at their own heights, flat on top, dark below.
    (item 56 review round 1 #3: outlined, highlighted lens pads read as an umbrella pine) The clumps are needle masses:
    ragged, broken flat tops, their edges and undersides bristling with needle tufts (`gn`), some dense and some thin
    with sky through them; `gc` (under) and `gc2` (lit top) want no outline and no gloss."""
    from world.common import _jitter
    rnd = random.Random(seed)
    r0 = h * 0.04
    k1 = (x + h * 0.02, y, z + h * 0.5)
    k2 = (x - h * 0.03, y, z + h * 0.8)
    gt.capsule((x, y, z - 2), k1, r0 * 1.15, r0 * 0.85)
    gt2.capsule(k1, k2, r0 * 0.85, r0 * 0.55)
    # limbs: (height share on the trunk, side, reach, rise, dense) and their clumps
    limbs = ((0.62, -1, 0.3, 0.1, True), (0.66, 1, 0.34, 0.06, False), (0.72, -1, 0.2, 0.16, False), (0.76, 1, 0.22, 0.18, True), (0.8, 0, 0.06, 0.14, True))
    for k, (u, side, reach, rise, dense) in enumerate(limbs):
        bz = z + h * u
        bx = x + (k2[0] - x) * (u - 0.5) / 0.3 if u > 0.5 else x
        mx = bx + side * h * reach * 0.55
        mz = bz + h * rise * 0.35 + h * rnd.uniform(-0.02, 0.02)
        tx_, tz_ = bx + side * h * reach + rnd.uniform(-1, 1) * h * 0.02, bz + h * rise
        gt2.capsule((bx, y, bz), (mx, y - 1, mz), r0 * 0.42, r0 * 0.3)
        gt2.capsule((mx, y - 1, mz), (tx_, y - 1, tz_), r0 * 0.3, r0 * 0.16)
        w = h * rnd.uniform(0.09, 0.13) * (1.0 if side else 1.15)
        if dense:
            subs = ((0.0, 0.0, 1.0), (-0.62, -0.02, 0.6), (0.7, 0.015, 0.55))
        else:                                           # a thin clump: small masses apart, the sky between them
            subs = ((-0.55, 0.0, 0.55), (0.45, 0.02, 0.5), (1.15, -0.01, 0.36))
        for j, (ox, oz, sc0) in enumerate(subs):
            cx_, cz_ = tx_ + (side or 1) * ox * w, tz_ + oz * h
            rw, rh = w * sc0, h * 0.034 * (0.6 + 0.4 * sc0)
            # the clump: a flat cloud of needle tufts, each a small mass of its own size, dark below, lit on top; its
            # top flat but broken, its edge ragged
            for gg, nn, lift, sh in ((gc, 16 if dense else 8, -0.35, 1.0), (gc2, 10 if dense else 5, 0.45, 0.8)):
                for t in range(nn):
                    a = rnd.uniform(0, 2 * math.pi)
                    rr = math.sqrt(rnd.random())
                    ex = cx_ + math.cos(a) * rw * rr * sh
                    ez = cz_ + math.sin(a) * rh * rr * 0.8 + lift * rh
                    s_ = rnd.uniform(0.2, 0.36) * rw
                    gg.bm.verts.ensure_lookup_table()
                    n0 = len(gg.bm.verts)
                    gg.blob((ex, y - 2 - (1.5 if gg is gc2 else 0) - rnd.uniform(0, 0.4) * rw, ez), (s_, s_ * 0.6, s_ * rnd.uniform(0.32, 0.5)), p=2.0,
                            cuts=2)
                    _jitter(gg, n0, (ex, y, ez), 0.3, seed + k * 31 + j * 7 + t, 0.1)
                    gg.bm.verts.ensure_lookup_table()
                    cap = cz_ + rh * 0.9
                    for v in gg.bm.verts[n0:]:
                        if v.co.z > cap:
                            v.co.z = cap + (v.co.z - cap) * 0.25
            yf = y - 3 - rw * 0.55                       # needle tufts bristling outward from the clump's ends and top edge
            for t in range(10 if dense else 6):
                end = -1 if t % 2 else 1
                a = (0.0 if end > 0 else math.pi) + end * rnd.uniform(-0.25, 0.7)
                L = rw * rnd.uniform(0.1, 0.2)
                ex = cx_ + end * rw * rnd.uniform(0.75, 1.0)
                ez = cz_ + rnd.uniform(-0.4, 0.8) * rh
                gn.capsule((ex, yf, ez), (ex + math.cos(a) * L, yf, ez + abs(math.sin(a)) * L), r0 * 0.1, r0 * 0.035)
    kit.note_base("tree:pine", x, y, z, h)


def _vg_birch(gt, gm, gw, gl, gl2, x, y, z, h, seed=0, lean=0.0):
    """(item 56 review round 1 #3: the birches' crowns were clusters of balls) a birch: a slender white trunk with dark
    marks, a narrow open crown of thin limbs rising steeply and arching over, and from them twig sprays hanging down,
    each a dark thread with small sparse leaf clusters along it (`gl`, `gl2`: no outline), the sky showing through."""
    rnd = random.Random(seed)
    r0 = h * 0.018
    top = (x + lean * h, y, z + h * 0.92)
    gt.capsule((x, y, z - 1), top, r0, r0 * 0.4)
    for k in range(6):
        t = 0.08 + k * 0.13 + rnd.uniform(-0.03, 0.03)
        px, pz = x + lean * h * t, z + h * 0.92 * t
        gm.blob((px + rnd.uniform(-0.2, 0.2) * r0, y - r0 * 0.9, pz), (r0 * rnd.uniform(0.7, 1.1), 0.4, r0 * 0.28), p=2.4)
    for k in range(9):                                   # the limbs: steep, arching over at their ends
        u = 0.36 + 0.065 * k + rnd.uniform(-0.02, 0.02)
        side = -1 if k % 2 else 1
        b = (x + lean * h * u, y + rnd.uniform(-1, 1), z + h * 0.92 * u)
        reach = h * rnd.uniform(0.1, 0.16) * (1.0 - 0.45 * (u - 0.36) / 0.56)
        m = (b[0] + side * reach * 0.5, b[1], b[2] + h * 0.13)
        e = (b[0] + side * reach, b[1], b[2] + h * rnd.uniform(0.1, 0.15))
        gw.capsule(b, m, r0 * 0.3, r0 * 0.2)
        gw.capsule(m, e, r0 * 0.2, r0 * 0.08)
        for s in range(5):                               # twig sprays: out from the limb, then hanging
            tt = 0.3 + 0.17 * s + rnd.uniform(-0.04, 0.04)
            sx = m[0] + (e[0] - m[0]) * tt if tt > 0.5 else b[0] + (m[0] - b[0]) * tt * 2
            sz = (m[2] + (e[2] - m[2]) * tt) if tt > 0.5 else b[2] + (m[2] - b[2]) * tt * 2
            L = h * rnd.uniform(0.1, 0.22)
            p1 = (sx + side * rnd.uniform(1.5, 3.5), y - 1.2, sz + rnd.uniform(0.5, 2.0))
            p2 = (p1[0] + side * rnd.uniform(0.3, 1.5), y - 1.2, p1[2] - L)
            gw.capsule((sx, y - 1.2, sz), p1, r0 * 0.07, r0 * 0.05)
            gw.capsule(p1, p2, r0 * 0.05, r0 * 0.03)
            for q in range(6):                           # small leaf clusters along the spray, sparse, of their own sizes
                qq = rnd.uniform(0.05, 1.0)
                lx = p1[0] + (p2[0] - p1[0]) * qq + rnd.uniform(-1.6, 1.6)
                lz = p1[2] + (p2[2] - p1[2]) * qq
                r_ = rnd.uniform(1.0, 2.2) * (1.0 - 0.35 * qq)
                (gl if rnd.random() < 0.55 else gl2).blob((lx, y - 1.8, lz), (r_, 1.0, r_ * rnd.uniform(1.0, 1.5)), p=2.0, cuts=1)
    kit.note_base("tree:birch", x, y, z, h)


def _vg_spruce(gs_, gt, x, y, z, h, seed):
    """(item 56 review round 1 nit: many near-identical cones) a spruce of its own make: its green from the given ones,
    its width and its number of tiers its own, a few lopsided or thin-topped."""
    rnd = random.Random(seed)
    kit.spruce(gs_[rnd.randrange(len(gs_))], None, gt, x, y, h, h * rnd.uniform(0.17, 0.3), seed=seed, z=z, tiers=rnd.choice((3, 4, 4, 5, 6)),
               snow=False)


def _vg_portal(pt, tx, vy, dz, seed=0):
    """(item 56 #3: the portal read as a boulder on two white stilts) a tunnel mouth: a bedded rock face across the
    line with the hillside rising over it, and in it a dressed stone portal (a rectangular face with a cornice, a
    semicircular arch ringed with voussoirs, wing walls splaying out to the cutting's sides), the dark bore behind."""
    rnd = random.Random(seed)
    gpo, gpo2 = pt.g(VG["stone_lt"], outline=0.5), pt.g(VG["stone"], outline=0.4)
    gv = pt.g(mixc(VG["stone_lt"], VG["cream"], 0.4), outline=0.3)
    # the rock face of the cutting (item 56 review round 1 nit: it stood proud of the slope as a block) its ends sunk in
    # the hill, which wraps round it
    kit.strata_cliff(pt, (0x6C6760, 0x5C5852), [(tx - 70, vy + 10), (tx - 30, vy - 2), (tx + 34, vy - 2), (tx + 60, vy + 10)], 26, dz - 8,
                     [(14, 1.5), (10, 4.0), (16, -0.5), (12, 3.4)], seed=seed, outline=0.4, joint=(10.0, 24.0), cap=VG["forest"])
    r, sp = 16.0, dz + 20.0
    face = [(tx - 26, dz - 1), (tx - r, dz - 1), (tx - r, sp)] + [(tx - r * math.cos(math.pi * k / 12), sp + r * math.sin(math.pi * k / 12)) for k in range(1, 12)] + \
        [(tx + r, sp), (tx + r, dz - 1), (tx + 26, dz - 1), (tx + 26, dz + 46), (tx - 26, dz + 46)]
    gpo.slab(face, vy - 8, 6)
    box(gpo2, (tx, vy - 9, dz + 48), (29, 3.6, 2.4), p=12, cuts=1)                       # the cornice
    box(gpo, (tx, vy - 8, dz + 53), (26, 3.0, 3.0), p=12, cuts=1)                        # the parapet over it
    for k in range(9):                                                                   # the voussoirs
        a0, a1 = math.pi * k / 9, math.pi * (k + 1) / 9
        q = [(tx + r * math.cos(a), sp + r * math.sin(a)) for a in (a0, a1)]
        q += [(tx + (r + 5.2) * math.cos(a), sp + (r + 5.2) * math.sin(a)) for a in (a1, a0)]
        (gv if k % 2 else gpo).slab(q, vy - 11.4, 0.8)
    for s in (-1, 1):                                                                    # wing walls
        gpo2.slab([(tx + s * 26, dz - 1), (tx + s * 46, dz - 1), (tx + s * 46, dz + 8), (tx + s * 26, dz + 36)], vy - 6, 4)
    bore = [(tx - r + 0.6, dz), (tx + r - 0.6, dz), (tx + r - 0.6, sp)] + [(tx + (r - 0.6) * math.cos(math.pi * k / 12), sp + (r - 0.6) * math.sin(math.pi * k / 12))
                                                                       for k in range(1, 12)] + [(tx - r + 0.6, sp)]
    pt.g(0x26262C, outline=0.0, highlight=False).slab(bore, vy - 5, 2)
    pt.g(VG["window"], outline=0.0, highlight=False).slab(bore, vy - 9.6, 0.4)
    _ = rnd


def _vg_rims(pt, rnd):
    """(item 56 review round 1 #1) The gorge's near rims in front of the viaduct: bedded rock falling in a V from both
    abutments to the river, in columns of their own widths split by dark joints, each standing a little in or out, beds
    dipping across them, a lit edge along the top where the sun catches the ledges, the darkest rock low in the gorge."""
    tones = (0x4A4540, 0x3A3632, 0x58524A, 0x433E39, 0x514A43)
    gj = pt.g(0x22201E, outline=0.0, highlight=False)
    glit = pt.g(0x8A8276, outline=0.0, highlight=False)
    gturf, gturf2 = pt.g(VG["forest"], outline=0.0), pt.g(VG["forest_dk"], outline=0.0)
    x = VG_GORGE[0] - 16
    k = 0
    while x < VG_GORGE[1] + 16:
        w = rnd.uniform(18, 42)
        x1 = min(VG_GORGE[1] + 16, x + w)
        # each column's top a ledge sloping toward the gorge less steeply than the rim: the rim breaks down into the
        # gorge in steps of their own sizes
        c = (VG_GORGE[0] + VG_GORGE[1]) / 2
        za, zb_ = _vg_vtop(x), _vg_vtop(x1)
        hi, lo = max(za, zb_), min(za, zb_)
        k_ = rnd.uniform(0.25, 0.65)
        j = rnd.uniform(-2.0, 4.0)
        top_hi, top_lo = hi + j, lo + (hi - lo) * k_ + j
        t0, t1 = (top_hi, top_lo) if za >= zb_ else (top_lo, top_hi)
        if abs(c - (x + x1) / 2) < 26:
            t0, t1 = za, zb_
        yy = 306 + rnd.uniform(0, 6)
        # the column's beds: layers of their own thickness and tone, dipping across it, each standing a little in or out
        tilt = math.tan(math.radians(rnd.uniform(6, 16)))
        za = -40.0
        b_ = k
        while za < max(t0, t1) - 0.5:
            th = rnd.uniform(9, 20)
            a0, a1 = za, za - (x1 - x) * tilt
            c0, c1 = min(t0, a0 + th), min(t1, a1 + th)
            if c0 > a0 + 0.5 or c1 > a1 + 0.5:
                pt.g(tones[b_ % len(tones)], outline=0.4).slab([(x, a0), (x1, a1), (x1, max(a1, c1)), (x, max(a0, c0))], yy + rnd.uniform(-1.6, 1.6), 10)
            za += th
            b_ += rnd.choice((1, 2))
        if min(t0, t1) > 70 and k % 3 != 1:          # turf and heather on the upper ledges, hanging over their edges
            (gturf if k % 2 else gturf2).slab([(x - 0.6, t0 - rnd.uniform(3, 7)), (x1 + 0.6, t1 - rnd.uniform(3, 7)), (x1 + 0.6, t1 + 1.6),
                                                (x - 0.6, t0 + 1.6)], yy - 1.0, 6.0)
        else:
            glit.slab([(x + 0.4, t0 - 2.6), (x1 - 0.4, t1 - 2.6), (x1 - 0.4, t1 + 0.4), (x + 0.4, t0 + 0.4)], yy - 0.6, 0.4)
        gj.slab([(x - 1.1, -40), (x + 1.1, -40), (x + 1.1, t0 - 1), (x - 1.1, t0 - 1)], yy - 0.8, 0.4)
        for q in range(2):                               # a cleft opening down the column's face
            if rnd.random() < 0.5:
                qx = x + (x1 - x) * rnd.uniform(0.3, 0.7)
                qt = min(t0, t1) - rnd.uniform(4, 16)
                gj.slab([(qx - 0.8, qt - rnd.uniform(20, 50)), (qx + 0.8, qt - rnd.uniform(20, 50)), (qx + 0.5, qt), (qx - 0.5, qt)], yy - 0.8, 0.4)
        x, k = x1, k + 1


def vg_far(st, P):
    pt = Parts()
    rnd = random.Random(53)
    dz = VG_DECK["z"]
    vy = VG_DECK["y"]
    gp, gp2, gt = pt.g(VG["pine"], outline=0.3), pt.g(VG["pine_dk"], outline=0.3), pt.g(VG["wood"], outline=0.0)
    gp3 = pt.g(mixc(VG["pine"], VG["pine_lt"], 0.5), outline=0.3)
    spr = (gp, gp2, gp2, gp3)
    gfo, gfo2 = pt.g(VG["forest"], outline=0.0), pt.g(VG["forest_dk"], outline=0.0)
    # (item 56: the gorge's rock warmer and darker than the viaduct's dressed stone, so the arches stand out against it)
    rocks = (0x625E58, 0x54504C, 0x6C6760)
    rocks_bk = (0x4A484C, 0x524F50, 0x444246)
    fx, fy, fz, drop = VG_FALL
    # 1. the valley behind the gorge (item 56 review round 1 #2, #6): one soft sheet, the river's course cut into it,
    #    the snow peak at its head; forest in belts along the slopes, bare rock and snow above them
    grk, grk2 = pt.g(mixc(VG["mount"], VG["cliff"], 0.5), outline=0.0), pt.g(mixc(VG["cliff_dk"], VG["mount"], 0.3), outline=0.0)
    gsn, gsn2 = pt.g(VG["snow"], outline=0.0, highlight=False), pt.g(mixc(VG["snow"], VG["mount"], 0.22), outline=0.0, highlight=False)
    gcl, gcl2 = pt.g(0x3A4238, outline=0.0, highlight=False), pt.g(mixc(VG["forest"], 0xD8D8C8, 0.3), outline=0.0, highlight=False)

    def vz(x, y):
        return _vg_valley(x, y)[0]

    def vpick(x, y):
        z, d, rib, share = _vg_valley(x, y)
        ax = _vg_course(y)
        if y < 760 and d < 22 and y > fy + 6:
            if d < 7:
                return 6
            return 7 if x > ax else 6
        # (item 56 review round 2 #2: the snow followed the sheet's 7 lu cells, a staircase of square steps) the peak is
        # rock here; `vg_far_paint` lays the snow on it as a soft mask from the same share and ribs (`_vg_snow`)
        if share > 0.18:
            return 2 if rib > 0.0 else 3
        if share > 0.0 and abs(x - _vg_course(760)) < 70 and y < 800:
            return 3
        return 1 if math.sin(z / 13.0 + x / 85.0) > 0.35 else 0

    kit.terrain_split([gfo, gfo2, grk, grk2, gsn, gsn2, gcl, gcl2], -320, 1520, fy + 4, 1020, vz, vpick, step_x=7.0, step_y=7.0, skirt=30.0)
    # the river in its cleft: from the snowfield under the head down to the gorge's lip, white where it steps down
    grv, gfoam = pt.g(VG["water2"], outline=0.0, highlight=False), pt.g(0xEEF2F2, outline=0.0, highlight=False)
    pts = [(_vg_course(fy + 6 + k * 8.0), fy + 6 + k * 8.0, k / 26) for k in range(27)]
    kit._ribbon(grv, pts, lambda u: 7.0 - 3.6 * u, lambda x, y: vz(x, y), lift=0.6)
    for k in range(2, 26, 4):
        yy = fy + 6 + k * 8.0
        seg = [(_vg_course(yy + s * 3.0), yy + s * 3.0, s / 2) for s in range(3)]
        kit._ribbon(gfoam, seg, lambda u, k=k: 8.0 - 3.6 * k / 26, lambda x, y: vz(x, y), lift=0.9)
    # trees along the cleft, then the forest on the slopes below the rock (item 56 review round 2 nit: sprinkled one by
    # one at an even density, a polka-dot forest) in a belt along the cleft and the valley floor, and in clumps on the
    # slopes with open pasture between; from their own stream (the draws the old loops took are kept, so the gorge's
    # beds and scree keep their places)
    for i in range(30):
        rnd.uniform(0, 1), rnd.uniform(0, 1), rnd.uniform(0, 1)
    for i in range(110):
        x, yy = rnd.uniform(-300, 1500), rnd.uniform(fy + 30, 770)
        z, d, rib, share = _vg_valley(x, yy)
        if not (d < 26 or share > 0.0):
            rnd.uniform(0, 1)
    rt = random.Random(1062)
    for i in range(48):
        yy = rt.uniform(fy + 20, 750)
        side = -1 if i % 2 else 1
        x = _vg_course(yy) + side * (24 + abs(rt.gauss(0, 14)))
        if _vg_valley(x, yy)[3] > 0.0:
            continue
        _vg_spruce(spr, gt, x, yy, vz(x, yy) - 3, rt.uniform(18, 30), 140 + i)
    clumps = [(rt.uniform(-300, 1500), rt.uniform(fy + 40, 760), rt.uniform(18, 46), rt.randint(4, 11)) for _ in range(14)]
    k = 0
    for (cx, cy, r, n) in clumps:
        for j in range(n):
            x, yy = cx + rt.gauss(0, r), cy + rt.gauss(0, r * 0.6)
            z, d, rib, share = _vg_valley(x, yy)
            if d < 26 or share > 0.0 or yy > 772:
                continue
            _vg_spruce(spr, gt, x, yy, z - 3, rt.uniform(20, 34), 100 + k)
            k += 1
    # 2. the gorge (item 56 #2: smooth grey blobs): walls of bedded rock with joints, the side walls running back from in
    #    front of the viaduct to the back wall, the back wall cut by the waterfall's cleft; scree at their feet; the floor
    #    a river over gravel
    beds = lambda n, s: [(rnd.uniform(14, 24), rnd.uniform(-1.5, 3.5)) for _ in range(n)]  # noqa: E731
    walls = (((236, 342), (306, 444), (386, 548)), ((558, 548), (622, 444), (690, 342)))
    _ = [kit.strata_cliff(pt, rocks[k:] + rocks[:k], line, 44, -8, beds(7, k), seed=501 + k, outline=0.4, joint=(18.0, 40.0), cap=VG["forest_dk"])
            for k, line in enumerate(walls)]
    kit.strata_cliff(pt, rocks_bk, [(380, 552), (fx - 26, 552)], 30, -8, beds(7, 2), seed=503, outline=0.4, joint=(16.0, 34.0), cap=VG["forest_dk"])
    kit.strata_cliff(pt, rocks_bk[1:] + rocks_bk[:1], [(fx + 26, 552), (566, 552)], 30, -8, beds(7, 3), seed=504, outline=0.4, joint=(16.0, 34.0),
                     cap=VG["forest_dk"])
    kit.strata_cliff(pt, (0x46464C, 0x4E4E52), [(fx - 30, 572), (fx + 30, 572)], 20, -8, [(fz + 8, 0.0)], seed=505, outline=0.3, joint=(12.0, 20.0))
    # the falls: an upper fall from the cleft's lip onto a ledge, a wider lower fall from the ledge into a plunge pool
    gw, gw2 = pt.g(VG["water"], finish="gloss", outline=0.4), pt.g(VG["water2"], finish="gloss", outline=0.3)
    ledge = fz - drop * 0.42
    for (x0, w, ztop, zbot, yy) in ((fx - 12, 24, fz, ledge, fy + 8), (fx - 20, 42, ledge - 3, fz - drop, fy)):
        for k in range(5):
            x = x0 + w * (k + 0.5) / 5
            L = (ztop - zbot) * rnd.uniform(0.94, 1.0)
            (gw if k % 2 == 0 else gw2).lathe([(0.01, 0), (w / 9 + 0.8, 2), (w / 10, L * 0.5), (w / 8, L * 0.96), (0.01, L)], (x, yy - 4, ztop),
                                              (x, yy - 4, ztop - L), segs=9)
    box(pt.g(VG["cliff_dk"], outline=0.4), (fx + 2, fy + 4, ledge - 5), (26, 10, 4), p=8, cuts=1, rot=(0, 3, 0))
    gfm = pt.g(0xEEF2F2, outline=0.0, highlight=False)
    for k, (dx, rx, rz) in enumerate(((-16, 10, 3.4), (-2, 14, 4.6), (13, 9, 3.0), (24, 6, 2.2), (-26, 6, 2.0))):
        gfm.blob((fx + dx, fy - 12 - k % 2 * 4, fz - drop + 2 + rz * 0.4), (rx, 8, rz), p=2.0, cuts=2)
    # the gorge floor: gravel and the river running out toward the viewer under the arches, at the bottom of the V
    kit.plate(pt.g(0x55524C, outline=0.0), [(300, 314), (640, 314), (560, 548), (388, 548)], -10, 1)
    kit.plate(pt.g(VG["river"], finish="gloss", outline=0.0), [(446, 300), (482, 300), (fx + 24, 540), (fx - 24, 540)], -10, 2.2)
    gsc = pt.g(VG["cliff_dk"], outline=0.3)
    for k in range(16):
        side = -1 if k % 2 else 1
        u = rnd.uniform(0.1, 0.95)
        x = (300 + (392 - 300) * u + 10) if side < 0 else (712 - (712 - 552) * u - 10)
        yy = 300 + 248 * u
        rock(gsc, (x, yy - 8, 0), (rnd.uniform(5, 10), 5, rnd.uniform(3, 6)), seed=520 + k, jag=0.22, p=2.6)
    # 3. the near sides (item 56 review round 1 #6): one soft sheet, the line's ledge along it, forest above
    kit.terrain_split([gfo, gfo2], -320, 1520, 240, fy + 8, _vg_near,
                      lambda x, y: 1 if y > 390 and math.sin(x / 53.0 + 1.7 * math.sin(y / 41.0)) * math.sin(y / 29.0 + x / 97.0) > 0.3 else 0, step_x=8.0,
                      step_y=6.0, skirt=170.0)
    for i in range(90):
        x, y = rnd.uniform(-280, 1480), rnd.uniform(384, 520)
        z = _vg_near(x, y)
        if z < 100:
            continue
        _vg_spruce(spr, gt, x, y, z - 3, rnd.uniform(28, 50), 300 + i)
    # 4. the viaduct: tall stone piers founded on rock ledges in the gorge, two tiers of arches, a parapet; its ends built
    #    into the gorge's rims (abutments in the rock); the near rims in front of its feet
    gs, gs2, gl = pt.g(VG["stone"], outline=0.5), pt.g(VG["stone_dk"], outline=0.5), pt.g(VG["stone_lt"], outline=0.4)
    vx0, vx1 = VG_GORGE
    n = 6
    span = (vx1 - vx0) / n
    pier = span * 0.24
    r1 = (span - pier) / 2
    spring2 = dz - r1 - 10
    tier = spring2 - 18
    spring1 = tier - r1 - 6
    gled = pt.g(VG["cliff_dk"], outline=0.4)
    for i in range(n + 1):
        px = vx0 + i * span
        box(gs, (px, vy, (spring1 - 8) / 2), (pier / 2 * 1.18, 9, spring1 / 2 + 5), p=12, taper=(1.25, 1.0), cuts=1)
        box(gs2, (px, vy, (spring1 + spring2) / 2), (pier / 2, 8.6, (spring2 - spring1) / 2 + 1), p=12, cuts=1)
        box(gl, (px, vy - 0.6, spring1 + 1.2), (pier / 2 + 1.4, 9.6, 1.6), p=10, cuts=1)
        if 0 < i < n:                                   # the rock ledge each pier is founded on, on the rim's slope
            zl = _vg_vtop(px)
            box(gled, (px + rnd.uniform(-2, 2), vy - 12, zl + 1.5), (pier * 0.9, 9, 4.5), p=10, cuts=1, rot=(0, rnd.uniform(-3, 3), 0))
    for i in range(n):
        cx = vx0 + (i + 0.5) * span
        for (sp, top) in ((spring1, tier), (spring2, dz)):
            pts = [(cx - span / 2, top), (cx + span / 2, top), (cx + span / 2, sp), (cx + r1, sp)]
            pts += [(cx + r1 * math.cos(math.pi * k / 14), sp + r1 * math.sin(math.pi * k / 14)) for k in range(1, 14)]
            pts += [(cx - r1, sp), (cx - span / 2, sp)]
            gs.slab(pts, vy, 16)
            ring = [(cx + (r1 + 2.6) * math.cos(math.pi * k / 14), sp + (r1 + 2.6) * math.sin(math.pi * k / 14)) for k in range(15)]
            ring += [(cx + r1 * math.cos(math.pi * k / 14), sp + r1 * math.sin(math.pi * k / 14)) for k in range(14, -1, -1)]
            gl.slab(ring, vy - 8.4, 0.8)
    box(gl, ((vx0 + vx1) / 2, vy - 0.6, tier - 1), ((vx1 - vx0) / 2 + 2, 9.4, 2.4), p=10, cuts=1)
    box(gl, ((vx0 + vx1) / 2, vy - 0.6, dz + 2), ((vx1 - vx0) / 2 + 4, 10, 2.4), p=10, cuts=1)
    box(gs2, ((vx0 + vx1) / 2, vy + 4, dz + 7.6), ((vx1 - vx0) / 2 + 2, 2.6, 3.6), p=10, cuts=1)
    st.mark("viaduct", "landmark", (vx0, vy - 10, 0), (vx1, vy + 10, dz + 12))
    _vg_rims(pt, rnd)
    for i in range(7):                                   # a few spruces on the rims' upper ledges
        x = rnd.choice((rnd.uniform(222, 300), rnd.uniform(626, 704)))
        _vg_spruce(spr, gt, x, 300, _vg_vtop(x) - 3, rnd.uniform(16, 26), 620 + i)
    # (item 56 review round 3 nit 2: with the tower and spruces moved out, the slope right of the gorge was an empty
    # green plane) a pasture with a few cattle grazing; all low, none reaching the viaduct (own stream). (Review round 4
    # nit: the dry-stone wall read as fallen poles at the far strip's scale, so it is dropped; its draws are kept so
    # the cattle stay where they were.)
    rp = random.Random(5631)
    for _ in range(14 * 6 - 3 * 6):
        rp.uniform(-0.45, 0.45)
    gcw, gcw2, gcw3 = pt.g(0x6A4A36, outline=0.3), pt.g(0xE6E0D4, outline=0.3), pt.g(0x2E2A28, outline=0.3)
    for k, (cx_, cy_) in enumerate(((860, 288), (884, 292), (918, 276), (1010, 262), (1032, 270))):
        cz_ = _vg_near(cx_, cy_)
        g_ = (gcw, gcw2, gcw3, gcw, gcw2)[k]
        fl = 1 if k % 2 else -1
        g_.blob((cx_, cy_, cz_ + 3.0), (4.4, 2.0, 2.0), p=2.2, cuts=1)                         # the body
        g_.blob((cx_ + fl * 4.8, cy_, cz_ + (1.6 if k % 3 else 3.4)), (1.6, 1.1, 1.2), p=2.0, cuts=1)  # the head, grazing or up
        for lx in (-2.8, 2.6):
            gcw3.capsule((cx_ + lx, cy_ - 0.8, cz_ + 1.6), (cx_ + lx, cy_ - 0.8, cz_ - 0.4), 0.45)
    # the track bed along the line, from the tunnel over the viaduct and on to the right
    tx = VG_TUNNEL_X
    gtr = pt.g(VG["iron_dk"], outline=0.0, highlight=False)
    box(gtr, (800 + tx / 2, vy - 6, dz + 4.4), (700 - tx / 2, 3.2, 0.8), p=4, cuts=1)
    box(pt.g(VG["ballast"], outline=0.0), (800 + tx / 2, vy - 2, dz + 1.6), (700 - tx / 2, 8, 2.4), p=4, cuts=1)
    # the tunnel: the hillside over the line on the left, a dressed portal in its rock face
    _vg_portal(pt, tx, vy, dz, seed=42)
    for i in range(9):
        x = tx - 130 + i * 24 + rnd.uniform(-6, 6)
        z = _vg_near(x, vy + 52)
        _vg_spruce(spr, gt, x, vy + 52, z - 3, rnd.uniform(28, 42), 600 + i)
    # 5. a linesman's hut on the right, telegraph poles along the line
    box(pt.g(VG["brick"], outline=0.5), (880, vy + 20, dz + 14), (18, 12, 14), p=12, cuts=1)
    kit.hip_roof(pt.g(VG["roof"], outline=0.5), 880, vy + 20, dz + 27.7, 36, 24, 13, oh=1.2)   # job 6: on its walls
    st.light((872, vy + 7, dz + 14), 5)
    gpl = pt.g(VG["wood"], outline=0.3)
    gwr = pt.g(VG["iron_dk"], outline=0.0, highlight=False)
    xs = (780, 960, 1160, 1360)
    for x in xs:
        gpl.capsule((x, vy - 14, dz), (x, vy - 14, dz + 40), 1.0)
        gpl.capsule((x - 6, vy - 14, dz + 36), (x + 6, vy - 14, dz + 36), 0.7)
    for a, b in zip(xs, xs[1:]):
        for dx in (-5, 5):
            pts = [(a + dx + (b - a) * t, vy - 14, dz + 37 - 7 * math.sin(math.pi * t)) for t in (0, 0.25, 0.5, 0.75, 1.0)]
            for p_, q_ in zip(pts, pts[1:]):
                gwr.capsule(p_, q_, 0.3)
    pt.flush(st)


def _vg_snow(arr, depth, normals):
    """(item 56 review round 2 #2) The snow on the valley's head peaks as a soft mask on the ground sheet: each pixel that
    shows the sheet (its position pass on the sheet's surface, not a tree) takes the peak's share of its height and its
    rib at that point (`_vg_valley`); the summits are white all over, lower down the snow lies in the gullies between the
    rock ribs and thins out; the edge is ragged with a little noise, and the snowfield at the peak's foot where the river
    starts. Lit snow faces the sun, the rest is blue-grey."""
    import numpy as np
    X, Y, Z, cov = depth[..., 0], depth[..., 1], depth[..., 2], depth[..., 3]
    fx, fy, fz, drop = VG_FALL
    cand = (cov > 0.5) & (Y > 640) & (Y < 1030) & (Z > 120)
    idx = np.nonzero(cand)
    if not len(idx[0]):
        return arr
    xs, ys, zs = X[idx], Y[idx], Z[idx]
    vals = np.array([_vg_valley(float(x), float(y)) for x, y in zip(xs, ys)], np.float32)
    on = np.abs(zs - vals[:, 0]) < 4.0                   # the sheet itself (a spruce stands above it)
    share, rib, d = vals[:, 3], vals[:, 2], vals[:, 1]
    noise = 0.05 * np.sin(xs / 7.3 + 1.3 * np.sin(ys / 11.0)) + 0.035 * np.sin(ys / 4.1 + xs / 9.7) + 0.025 * np.sin((xs + ys) / 2.3)
    sm = lambda a, b, v: np.clip((v - a) / (b - a), 0.0, 1.0) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0.0, 1.0))  # noqa: E731
    gully = sm(0.15, -0.35, rib + noise * 3.0)
    snow = np.maximum(sm(0.8, 0.92, share + noise), sm(0.46, 0.6, share + noise) * gully)
    cx = np.array([_vg_course(760.0)], np.float32)[0]
    field = sm(76.0, 52.0, np.abs(xs - cx) + noise * 200.0) * sm(812.0, 790.0, ys) * (share > 0.0)
    snow = np.maximum(snow, field * 0.92) * on * (d >= 0.0)
    n = normals[idx][:, :3]
    L = np.array([-0.8, -0.35, 0.45], np.float32)
    L /= np.linalg.norm(L)
    lit = np.clip((n @ L) * 1.6 + 0.35, 0.0, 1.0)[:, None]
    from world.scenes.skypaint import rgb
    hi, lo = rgb(VG["snow"]), rgb(mixc(VG["snow"], 0x5E6C84, 0.32))
    col = lo + (hi - lo) * lit
    out = arr.copy()
    px = out[idx]
    px[:, :3] = px[:, :3] + (col - px[:, :3]) * snow[:, None]
    out[idx] = px
    return out


def _vg_gorge_walls(arr, depth):
    """(item 56 review round 3 nit 1: a pale glass-like band beside the right rim) The near ground sheet drops into the
    gorge along its plan's edge, and that drop showed behind the rims as a pale turf wall. It is the gorge's side wall:
    painted as the rims' rock, in beds of two tones, opaque, so the rim meets the slope cleanly."""
    import numpy as np
    X, Y, Z, cov = depth[..., 0], depth[..., 1], depth[..., 2], depth[..., 3]
    xr = np.where(Y >= 342, 690.0 - (Y - 342) * 132 / 206, np.where(Y >= 306, 728.0 - (Y - 306) * 38 / 36, 728.0))
    xl = np.where(Y >= 342, 236.0 + (Y - 342) * 150 / 206, np.where(Y >= 306, 198.0 + (Y - 306) * 38 / 36, 198.0))
    e = np.minimum(np.abs(X - xr), np.abs(X - xl))
    wall = (cov > 0.5) & (Y > 300) & (Y < 620) & (e < 10.0) & (Z < VG_DECK["z"] - 14.0)
    bed = (np.floor((Z + 0.35 * X) / 11.0) % 2) > 0
    k = 1.0 if arr.max() > 1.5 else 1.0 / 255.0         # (the strip's own scale)
    rock = np.where(bed[..., None], np.array([0x58, 0x52, 0x4A], np.float32) * k, np.array([0x4A, 0x45, 0x40], np.float32) * k)
    out = arr.copy()
    out[..., :3] = np.where(wall[..., None], rock, arr[..., :3])
    return out


def vg_far_paint(arr, f, depth, normals):
    """(item 56 review round 1 #5) The light on the ground plan: the viaduct, the gorge's rims and the portal in a
    sunlit patch, cloud shadows on the valley's left slope and on the right-hand hills; the forms and the rock lit from
    the upper left."""
    from world.scenes import skypaint as sp
    arr = _vg_snow(arr, depth, normals)
    arr = _vg_gorge_walls(arr, depth)
    arr = sp.sun_shade(arr, normals, kl=0.14, ks=0.28)
    return sp.ground_light(arr, f, shadows=[(120, 720, 420, 220), (1240, 470, 440, 160), (900, 980, 300, 160)],
                           lights=[(450, 348, 600, 34), (560, 760, 200, 160)], top=260, bottom=1300, shade=0x2C3A34, sun=0xFFF2D8,
                           ks=0.5, kl=0.16, seed=31, depth=depth)


vg_far_paint.wants_depth = True
vg_far_paint.wants_normals = True


def vg_mid_paint(arr, f, normals):
    """(item 56 review round 1 #5) The near bank lit from the upper left, the right-hand trees under a cloud's shadow."""
    from world.scenes import skypaint as sp
    arr = sp.sun_shade(arr, normals, kl=0.12, ks=0.24)
    return sp.ground_light(arr, f, shadows=[(1260, 0, 300, 0)], columns=True, ks=0.18, seed=19)


vg_mid_paint.wants_normals = True


def _vg_bank_z(x, y):
    """(item 56 review round 1 #4: fifteen cushions at even steps) The near bank as one sheet: a gently rolling top,
    falling to the lane in front; (#1) it dips where the gorge's river runs out toward the camera, so the gorge floor
    shows between the signal box and the water tower."""
    z = 44.0 + 2.2 * math.sin(x * 0.011 + 0.7) + 1.4 * math.sin(x * 0.029 + 2.1) + 0.8 * math.sin(x * 0.07) - max(0.0, -y) * 0.3
    cx, hw, dep = VG_DIP
    t = math.exp(-((x - cx) / hw) ** 4)
    return z - dep * t


def vg_mid(st, P):
    pt = Parts()
    rnd = random.Random(59)
    # the grassy bank (item 56 review round 1 #4) one continuous sheet
    g = pt.g(VG["grass"], outline=0.0)
    for i in range(15):
        rnd.uniform(0, 10)                               # (the draws the cushions took, so what follows keeps its place)
    kit.terrain(g, -320, 1520, -20, 140, _vg_bank_z, step_x=8.0, step_y=6.0, skirt=40.0)
    G = kit.Ground(g)
    # the river running out of the gorge through the dip, over stones
    cx, hw, dep = VG_DIP
    grv = pt.g(mixc(VG["river"], 0x3E5258, 0.45), outline=0.0, highlight=False)
    kit._ribbon(grv, [(cx + 6 * math.sin(k * 0.5), 140 - k * 10.0, k / 16) for k in range(17)], lambda u: 12.0 + 14.0 * u, _vg_bank_z, lift=0.4)
    gst = pt.g(VG["stone_dk"], outline=0.4)
    for k in range(7):
        sx, sy = cx + rnd.uniform(-22, 22), rnd.uniform(0, 120)
        rock(gst, (sx, sy, _vg_bank_z(sx, sy) - 1), (rnd.uniform(3, 6), 3, rnd.uniform(2, 3.4)), seed=1200 + k, jag=0.2)
    gg = pt.g(VG["grass_dk"], finish="hair", outline=0.3)
    for (x, y) in kit.scatter(-250, 1450, 34, 46, 24, seed=1001, clusters=8, gap=16):
        if abs(x - cx) < hw + 10:
            continue
        kit.round_bush(gg, x, y, rnd.uniform(4, 8), seed=1000 + int(x), z=G.at(x, y, 40.0) - 2, flat=0.42)
    # pines in clusters (item 56 review round 1 nit: each its own height, width and tiers)
    gp, gp2, gt = pt.g(VG["pine"], outline=0.5), pt.g(VG["pine_dk"], outline=0.5), pt.g(VG["wood"], outline=0.4)
    gp3 = pt.g(mixc(VG["pine"], VG["pine_lt"], 0.45), outline=0.5)
    # (item 56 review round 2 #1: trees in front of the viaduct at the views the camera rests at) the bank between mid x 74
    # and 934 lies in front of the viaduct at one pan or another: no tree stands there; they gather in clumps either side
    for i, (x, h) in enumerate(((-220, 170), (-176, 126), (-120, 196), (1290, 150), (1330, 104), (1000, 168), (1110, 150), (1160, 200), (1380, 176),
                                (1430, 130))):
        if i == 5:
            continue                                     # (the water tower stands there now)
        yy = 66 + (i % 3) * 8
        _vg_spruce((gp, gp2, gp3), gt, x, yy, G.at(x, yy, 40.0) - 3, h, 700 + i)
        if x in (-120, 1110):
            st.mark(f"spruce{x}", "near", (x - h * 0.2, yy, 40), (x + h * 0.2, yy, 37 + h))
    glr = pt.g(mixc(VG["pine_lt"], VG["grass"], 0.35), outline=0.5)
    for i, (x, h) in enumerate(((-268, 122),)):     # a larch: slim, light, many short tiers
        kit.spruce(glr, None, gt, x, 72, h, h * 0.15, seed=760 + i, z=G.at(x, 72, 40.0) - 3, tiers=6, snow=False)
        st.mark("larch", "near", (x - h * 0.16, 72, 40), (x + h * 0.16, 72, 37 + h))
    gbt, gbm = pt.g(0xD8D4CA, outline=0.4), pt.g(0x45433F, outline=0.0)
    gbw = pt.g(0x4E4640, outline=0.0, highlight=False)
    gbl, gbl2 = pt.g(mixc(VG["grass"], VG["pine_lt"], 0.5), outline=0.0, highlight=False), pt.g(mixc(VG["grass"], 0xC8D088, 0.25), outline=0.0,
                                                                                                    highlight=False)
    _vg_birch(gbt, gbm, gbw, gbl, gbl2, 1214, 64, G.at(1214, 64, 40.0) - 2, 130, seed=731, lean=0.04)
    _vg_birch(gbt, gbm, gbw, gbl2, gbl, 1240, 72, G.at(1240, 72, 40.0) - 2, 100, seed=732, lean=-0.06)
    # the Scots pine at the bank's front (item 56 #5)
    gsc, gsc2 = pt.g(VG["pine_dk"], outline=0.0, highlight=False), pt.g(mixc(VG["pine"], VG["pine_lt"], 0.4), outline=0.0, highlight=False)
    gnd = pt.g(mixc(VG["pine_dk"], 0x2A3428, 0.4), outline=0.0, highlight=False)
    gbk, gbk2 = pt.g(0x6A564A, outline=0.5), pt.g(0x8E6A58, outline=0.5)
    _vg_scots_pine(gbk, gbk2, gsc, gsc2, gnd, 930, 40, G.at(930, 40, 38.0) - 2, 250, seed=741)
    st.mark("pine", "near", (870, 30, 150), (1000, 50, 290))
    # the signal box (x 330; item 56 #4: a skewed pyramid over three black squares that read as eyes): a brick locking
    # room, a timber cabin with a continuous band of framed windows with glazing bars, a hipped slate roof square on
    # its walls with a ridge vent, an outside stair to its door at the side, a lamp lit inside
    bx, by = -40.0, 84.0                                 # (item 56 review round 2 #1: at the portal end of the line)
    bz = G.at(bx, by - 18, 40.0) - 2
    gb, gw = pt.g(VG["brick"], outline=0.5), pt.g(VG["cream"], outline=0.5)
    box(gb, (bx, by, bz + 15), (30, 18, 17), p=12, cuts=1)
    box(gw, (bx, by, bz + 44), (32, 19.5, 13), p=12, cuts=1)
    box(pt.g(0x7A6A5A, outline=0.0), (bx, by, bz + 31.6), (33, 20.5, 1.2), p=10, cuts=1)
    kit.hip_roof(pt.g(VG["roof"], outline=0.5), bx, by, bz + 57, 64, 39, 15, oh=2.4)
    box(pt.g(VG["iron_dk"], outline=0.3), (bx + 6, by, bz + 73.6), (4, 3, 2.6), p=10, cuts=1)
    gwin = pt.g(VG["window"], outline=0.0, highlight=False)
    gfr = pt.g(0x6E5A48, outline=0.0)
    gglz = pt.g(0xF0E4C0, outline=0.0, highlight=False)
    yf = by - 19.5
    box(gfr, (bx - 2, yf - 0.4, bz + 45), (27, 0.5, 8.6), p=10, cuts=1)
    for k in range(5):
        wx = bx - 25 + k * 11.5
        lit = k in (1, 4)
        box(gglz if lit else gwin, (wx, yf - 0.8, bz + 45), (4.8, 0.5, 7.2), p=10, cuts=1)
        pt.g(0x5E4C3C, outline=0.0, highlight=False).capsule((wx, yf - 1.3, bz + 38.2), (wx, yf - 1.3, bz + 51.8), 0.32)
        pt.g(0x5E4C3C, outline=0.0, highlight=False).capsule((wx - 4.8, yf - 1.3, bz + 45.4), (wx + 4.8, yf - 1.3, bz + 45.4), 0.28)
        if lit:
            st.light((wx, yf - 2, bz + 45), 5)
    box(gwin, (bx - 14, by - 18.6, bz + 12), (4.2, 0.6, 6), p=10, cuts=1)                # the locking room's window, off the axis
    box(gfr, (bx - 14, by - 18.4, bz + 12), (5.4, 0.4, 7.2), p=10, cuts=1)
    # the stair to the cabin door on the right end
    gst = pt.g(VG["wood"], outline=0.4)
    for k in range(7):
        box(gst, (bx + 34 + k * 4.6, by - 6, bz + 30 - k * 4.4), (2.8, 6, 0.8), p=8, cuts=1)
    gst.capsule((bx + 31, by - 12.6, bz + 32), (bx + 64, by - 12.6, bz + 1), 0.9)
    gst.capsule((bx + 31, by - 12.6, bz + 40), (bx + 64, by - 12.6, bz + 9), 0.6)
    box(pt.g(0x5A4A3C, outline=0.3), (bx + 32.6, by - 4, bz + 40), (0.6, 5, 7.6), p=8, cuts=1)
    kit.note_base("house", bx, by, bz - 3, 60, top=bz)
    kit.note_building(bx, by, bz, 60, 36, 0.0)
    st.mark("signal box", "near", (bx - 34, by - 20, bz), (bx + 64, by + 20, bz + 76))
    # the semaphore signal by the box
    sx_ = bx + 88
    gst.capsule((sx_, 70, 40), (sx_, 70, 136), 1.4)
    box(pt.g(0xA8584A, outline=0.4), (sx_ + 8, 69, 128), (9, 1.0, 2.2), p=4, cuts=1, rot=(0, -30, 0))
    st.mark("semaphore", "near", (sx_ - 2, 68, 40), (sx_ + 18, 72, 136))
    # the water tower (item 56 review round 2 #1: moved past the viaduct's right abutment, out of its view): a round iron
    # tank on a trestle, a spout
    twx = 1040.0
    gi, gid = pt.g(VG["iron"], finish="metal", outline=0.5), pt.g(VG["iron_dk"], outline=0.4)
    for dx in (-14, 14):
        for dy in (-8, 8):
            gid.capsule((twx + dx, 80 + dy, 40), (twx + dx * 0.8, 80 + dy * 0.8, 100), 1.6)
    gid.capsule(((twx - 14), 72, 64), ((twx + 14), 72, 88), 1.0)
    gid.capsule(((twx + 14), 72, 64), ((twx - 14), 72, 88), 1.0)
    cyl(gi, (twx, 80, 100), (twx, 80, 132), 22, bevel=1.2, segs=24)
    gi.lathe([(0, 0), (23, 0), (0.4, 8), (0, 9)], (twx, 80, 132), (twx, 80, 141), segs=24)
    for t in (0.3, 0.7):
        cyl(gid, (twx, 80, 100 + 32 * t), (twx, 80, 101.6 + 32 * t), 22.6, bevel=0.3, segs=24)
    gid.capsule(((twx - 22), 70, 112), ((twx - 34), 66, 100), 2.0, 1.6)
    st.mark("water tower", "near", ((twx - 24), 70, 40), ((twx + 24), 90, 141))
    # telegraph poles with wires (review round 0 #5: two short runs at the ends, not one line across the frame)
    gpo = pt.g(VG["wood"], outline=0.4)
    gins, gwi = pt.g(VG["cream"], outline=0.0), pt.g(mixc(VG["iron_dk"], VG["grass"], 0.35), outline=0.0, highlight=False)
    poles = [(-300, 150, 0.0), (-205, 146, 1.5), (-112, 152, -1.0), (1090, 148, -1.0), (1250, 152, 1.5), (1410, 146, -0.5)]
    tops = []
    for x, h, lean in poles:
        gpo.capsule((x, 50, 40), (x + lean, 50, 40 + h), 1.6)
        gpo.capsule((x + lean - 9, 50, 32 + h), (x + lean + 9, 50, 32 + h), 1.0)
        for dx in (-7, 7):
            gins.sphere((x + lean + dx, 49, 34 + h), 1.4, cuts=2)
        tops.append((x + lean, 34 + h))
    for (ax, az), (bx_, bz_) in zip(tops, tops[1:]):
        if bx_ - ax > 200:
            continue
        for dx in (-7, 7):
            pts = [(ax + dx + (bx_ - ax) * t, 49, az + (bz_ - az) * t - 9 * math.sin(math.pi * t)) for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
            for p_, q_ in zip(pts, pts[1:]):
                gwi.capsule(p_, q_, 0.24)
    # boulders half in the turf, and a lamp by the box
    gr = pt.g(VG["stone_dk"], outline=0.5)
    for i in range(6):
        x, y = rnd.uniform(-240, 1440), rnd.uniform(34, 50)
        rock(gr, (x, y, G.at(x, y, 40.0) - 3), (rnd.uniform(7, 12), 7, rnd.uniform(5, 8)), seed=900 + i, jag=0.2)
    lpx = bx - 52
    gpo.capsule((lpx, 60, 40), (lpx, 60, 100), 1.2)
    box(pt.g(VG["cream"], outline=0.3), (lpx + 6, 59, 99), (2.8, 2.4, 3.4), p=4, cuts=1)
    st.light((lpx + 6, 58, 99), 7)
    pt.flush(st)


def _shimmer(i):
    """The waterfall's sheen: thin pale streaks sliding down (three frames), soft alpha."""
    import numpy as np
    w, h = 36, 150
    rnd = random.Random(11)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = np.zeros((h, w), np.float32)
    for k in range(7):
        x0 = 3 + k * 5 + rnd.uniform(-1, 1)
        y0 = (rnd.uniform(0, h) + i * h / 3) % h
        L = rnd.uniform(26, 44)
        dy = (yy - y0) % h
        a = np.maximum(a, np.clip(1 - np.abs(xx - x0) / 1.4, 0, 1) * np.clip(1 - np.abs(dy - L / 2) / (L / 2), 0, 1))
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = 1.0
    out[..., 3] = a * 0.55
    return out


def vg_props():
    hawk = fauna.bird_v(body="#7A6456", wing="#5A463A", tip="#3E3028", span=32, size=1.2)   # world wave C: the gull-wing M
    fx, fy, fz, drop = VG_FALL
    fall = [round(fx, 1), -round((fz - drop * 0.5) * math.cos(VG_FAR_E) + (fy - 30) * math.sin(VG_FAR_E), 1)]
    ring = [[i * 2.5, round(470 + 100 * math.cos(math.pi * i / 3)), round(-268 + 18 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    tx = VG_TUNNEL_X
    plist = [
        Prop("loco", "far", fauna.steam_loco(size=1.25), [{"rod0": {"show": True}}, {"rod1": {"show": True}}], (64, 40, 3), VG_DECK_Y),
        Prop("tender", "far", fauna.tender(size=1.25), [{}], (30, 28, 3), VG_DECK_Y),
        Prop("coach", "far", fauna.train_car(body="#6A4A44", roof="#45494F", size=1.25, length=22), [{}], (40, 26, 3), VG_DECK_Y),
        Prop("hawk", "far", hawk, [fauna.bird_v_pose(f) for f in range(5)], (50, 26, 26), ring[0][2]),
        PaintedProp("sheen", "far", _shimmer, 3, ax=0.5, ay=0.5),
    ]
    sprites = [
        {"kind": "path", "layer": "far", "fps": 8, "periodS": 25,
         "keys": [[0, 1600, VG_DECK_Y, 1], [13.2, tx + 30, VG_DECK_Y, 1], [13.6, tx - 4, VG_DECK_Y, 0], [14, tx - 30, VG_DECK_Y, 0]],
         "group": [{"frames": ["loco_0", "loco_1"]}, {"frames": ["tender_0"], "dx": -36}, {"frames": ["coach_0"], "dx": -68},
                   {"frames": ["coach_0"], "dx": -100}, {"frames": ["coach_0"], "dx": -132}],
         "trail": {"part": "fx.p.smoke", "rate": 3.0, "dx": 17, "dy": -30, "speed": 9, "scale": 1.2, "tint": 0xEEEEEA, "alpha": 0.55, "life": 2200}},
        {"kind": "loop", "layer": "far", "frames": ["sheen_0", "sheen_1", "sheen_2"], "fps": 6, "at": fall},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 15, "keys": ring,
         "group": [{"frames": ["hawk_4", "hawk_4", "hawk_4", "hawk_0", "hawk_1", "hawk_2", "hawk_3"]}]},
    ]
    return plist, sprites


# -- Zeppelin Docks (round 3; Epic, Trophy Road 3,300) ------------------------------------------------
ZD_PAL = dict(skyTop=0x7EA6C8, skyBottom=0xE6E8E2, light=0xFAF6EC, far=0x8E9294, mid=0x787A6C, near=0x5A5C52)
ZD = dict(
    iron=0x5B6168, iron_dk=0x45494F, canvas=0xD8D0BE, canvas_dk=0xBEB6A2, brick=0x8A6A63, brick_dk=0x745650, brick_lt=0x9E8078,
    glass=0x8E9C9E, grass=0x86906A, grass_dk=0x70795A, cinder=0x8A8478, hill=0x8E9478, wood=0x6E5A48, wood_dk=0x584838, dark=0x34363A,
    roof=0x6A6E74, tank=0xB8B4A8, lamp=0x4A4C50, cream=0xD8D0BE,
)
# (item 56, review round 0 #1: no bare sun disc) (item 56 review round 1 #5: the runtime's row of round puffs gave way to
# a painted sky, `zd_sky`)
ZD_SKY = {"top": "#7EA6C8", "bottom": "#E6E8E2", "horizon": "#EEF0EA", "cloudTint": "#FAFBF8", "celestial": "none",
          "clouds": 0.0, "smog": 0.1}
ZD_FAR_E = math.radians(8.0)
ZD_MID_E = math.radians(12.0)
ZD_FIELD_Z = 40.0
ZD_MAST = (690.0, 460.0, 176.0)       # the mooring mast (far): x, y, height
ZD_DRIFT_Y = -300.0                   # the drifting airship's height (far, screen lu)
ZD_HERO = 2.7                         # the moored airship's size (item 56 review round 1 #1: the biggest ship in the frame)


def zd_back(st, P):
    """Low hills on the horizon with a far town and its chimneys, hazed (lowest under the moons' place)."""
    hz = lambda c, t: mixc(c, P["skyBottom"], t)  # noqa: E731
    pt = Parts()
    g, g2 = pt.g(hz(ZD["hill"], 0.42), outline=0.0), pt.g(hz(ZD["grass_dk"], 0.42), outline=0.0)
    for x, rx, h, seed in ((-180, 220, 190, 1), (160, 200, 170, 2), (480, 200, 150, 3), (1180, 240, 186, 4), (1450, 170, 170, 5), (740, 110, 110, 6)):
        kit.hill(g if seed % 2 else g2, x, 1500, -40, rx, 70, h, seed=seed, jag=0.04, p=2.4)
    gt = pt.g(hz(ZD["brick_dk"], 0.44), outline=0.0)
    gtw = pt.g(hz(ZD["cream"], 0.4), outline=0.0)
    gro, gro2 = pt.g(hz(ZD["roof"], 0.4), outline=0.0), pt.g(hz(ZD["brick_dk"], 0.34), outline=0.0)
    rnd = random.Random(5)
    for k in range(16):
        x = 1050 + k * 26 + rnd.uniform(-6, 6)
        if k in (5, 6, 11):         # job 5: the town in three clusters, not one even row
            continue
        # (item 56 review round 1 nit: a row of pale cubes with stick chimneys) houses of their own widths and heights,
        # brick or limewashed, under slate or tile gables, some turned end on
        w, h = rnd.uniform(7, 12), rnd.uniform(6, 11)
        yy = 1440 + rnd.uniform(-8, 8)
        box(gt if k % 3 else gtw, (x, yy, 120 + h / 2), (w, 6, h / 2 + 0.5), p=8, cuts=1)
        kit.gable_roof(gro if k % 2 else gro2, x, yy, 120 + h, w * 2 + 1.5, 13, rnd.uniform(4, 7), oh=0.6, along_x=(k % 4 != 1))
    cyl(gt, (1200, 1440, 120), (1200, 1440, 150), 4.0, 3.6, bevel=0.3, segs=8)
    gt.lathe([(0.01, 0), (4.4, 0), (0.3, 22), (0.01, 23)], (1200, 1440, 150), (1200, 1440, 173), segs=8)
    for x in (1100, 1230, 1330):
        cyl(gt, (x, 1440, 120), (x, 1440, 120 + rnd.uniform(46, 60)), 3.0, 2.2, bevel=0.3, segs=10)
    pt.flush(st)


def _vault_hangar(pt, st, x, y, z, span, h, L, door=True):
    """A great airship hangar: a parabolic barrel vault of iron-framed sheeting `L` deep, brick end walls,
    the front end a giant open arch (the dark hall inside), iron ribs over the vault and a glazed band along
    its crown. Returns the door's lamp point."""
    gr, gr2 = pt.g(ZD["roof"], finish="metal", outline=0.6), pt.g(ZD["iron_dk"], outline=0.3)
    gb, gd = pt.g(ZD["brick"], outline=0.5), pt.g(ZD["dark"], outline=0.0, highlight=False)
    prof = [(x + span / 2 * math.cos(math.pi * k / 18), z + h * math.sin(math.pi * k / 18) ** 0.8) for k in range(19)]
    gr.slab(prof, y + L / 2, L)
    for k in range(7):
        yy = y + 4 + k * (L - 8) / 6
        pts = [(x + (span / 2 + 0.8) * math.cos(math.pi * j / 18), z + (h + 0.8) * math.sin(math.pi * j / 18) ** 0.8) for j in range(19)]
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            gr2.capsule((ax, yy, az), (bx, yy, bz), 0.9)
    pt.g(ZD["glass"], finish="gloss", outline=0.2).blob((x, y + L / 2, z + h + 0.4), (span * 0.12, L / 2 - 2, 2.0), p=4, cuts=2)
    ring = [(x + (span / 2 + 3) * math.cos(math.pi * k / 18), z + (h + 3) * math.sin(math.pi * k / 18) ** 0.8) for k in range(19)]
    ring += [(x + span / 2 * math.cos(math.pi * k / 18), z + h * math.sin(math.pi * k / 18) ** 0.8) for k in range(18, -1, -1)]
    gb.slab(ring, y - 1.2, 3.0)
    if door:
        gd.slab([(x + span * 0.43 * math.cos(math.pi * k / 18), z + h * 0.9 * math.sin(math.pi * k / 18) ** 0.8) for k in range(19)], y - 1.6, 1.2)
    box(gb, (x - span / 2 - 4, y + 2, z + 8), (5, 6, 8), p=8, cuts=1)
    box(gb, (x + span / 2 + 4, y + 2, z + 8), (5, 6, 8), p=8, cuts=1)
    return (x, y - 4, z + h * 0.92)


def zd_far(st, P):
    pt = Parts()
    rnd = random.Random(139)
    fz = ZD_FIELD_Z
    # 1. the airfield (item 56 review round 1 #3: the works on its far edge lost their feet in the haze): one level sheet
    #    of grass in long mown bands out to y 800, so every building on it stands on the ground; a cinder track
    g, g2 = pt.g(ZD["grass"], outline=0.0), pt.g(ZD["grass_dk"], outline=0.0)
    for i in range(26):
        rnd.uniform(0, 1)                                # (the draws the field's mounds took, so what follows keeps its place)
    kit.terrain_split([g, g2], -320, 1520, 300, 800, lambda x, y: fz + 1.2 * math.sin(x / 170.0) + 0.8 * math.sin(y / 60.0 + x / 300.0) - max(0.0, 330 - y) * 0.6,
                      lambda x, y: 1 if math.sin(x / 46.0 + y / 260.0) > 0.0 else 0, step_x=10.0, step_y=10.0, skirt=60.0)
    box(pt.g(ZD["cinder"], outline=0.0), (600, 420, fz + 1.2), (1100, 6, 0.8), p=6, cuts=1)
    # 2. the two great hangars (left), hazed a step back (item 56 review round 1 #1, #2): of their own spans; the first's
    #    doors half open with a ship's bow coming out nose first, the rest of her still in the hall; the second's doors
    #    almost shut, so only one mouth is a black hole
    lamps = [_zd_hangar(pt, P, 40, 540, fz, 196, 142, 320, door=0.62), _zd_hangar(pt, P, 300, 590, fz, 150, 110, 270, door=0.16)]
    # (item 56 #3: the nose seen head-on read as a fan or a clock) an airship being walked out of the first hangar, turned
    # toward the field so its bow and flank show in three-quarter view; the rest of it is still in the dark hall
    # (item 56 review round 1 #2) centred in the half-open doors, her stern still in the hall behind the door plane
    # (item 56 review round 2 nit: she was drawn whole in front of the dark hall) bigger and turned further, her centre
    # well inside the hall, so the door plane and the hall cut her and only her bow is out in the light
    fauna.airship(size=2.0)(_ZdYaw(kit.StaticRig(pt, (26, 566, fz + 36)), -45.0))
    gcr_ = pt.g(ZD["dark"], outline=0.0)
    for k, (dx, dy) in enumerate(((84, 528), (66, 536), (100, 522))):   # the handling lines down to the crew's winches
        gcr_.capsule((dx, dy, fz + 22), (dx + 12 + k * 4, dy - 30, fz), 0.3)
    # 3. the mooring mast (the signature): a tall lattice tower with its cone head and platform (the moored
    # airship sways at it: a prop), a winch house at its foot
    mx, my, mh = ZD_MAST
    gi = pt.g(ZD["iron_dk"], outline=0.3)
    kit.lattice_mast(gi, mx, my, fz, mh, base=18, segs=14)
    cyl(pt.g(ZD["iron"], outline=0.4), (mx, my, fz + mh - 6), (mx, my, fz + mh - 2), 8, bevel=0.4, segs=14)
    pt.g(ZD["iron"], outline=0.4).lathe([(0.01, 0), (4, 0), (1.2, 10), (0.01, 11)], (mx, my, fz + mh - 2), (mx, my, fz + mh + 9), segs=12)
    box(pt.g(ZD["brick"], outline=0.4), (mx + 22, my + 4, fz + 8), (12, 10, 8), p=8, cuts=1)
    kit.gable_roof(pt.g(ZD["roof"], outline=0.3), mx + 22, my + 4, fz + 16, 26, 22, 8)
    st.light((mx, my - 6, fz + mh - 4), 4)
    # (item 56 review round 1 #1) the handling party under the hero: lines from her belly down to knots of men on the
    # field, a winch lorry at the mast's foot
    s_ = ZD_HERO
    belly = fz + mh - 6 - 13 * s_
    gcrew, ghead = pt.g(ZD["dark"], outline=0.0, highlight=False), pt.g(0xC8B8A0, outline=0.0, highlight=False)
    for k, (bx, gx) in enumerate(((mx - 52, mx - 64), (mx - 98, mx - 118), (mx - 146, mx - 160))):
        gcrew.capsule((bx, my - 6, belly + 2), (gx, my - 40, fz + 5), 0.35)
        for q in range(4 if k != 1 else 5):
            px_ = gx - 4 + q * 3.4 + rnd.uniform(-0.6, 0.6)
            py_ = my - 42 + rnd.uniform(-2, 2)
            lean = 0.8
            gcrew.capsule((px_, py_, fz + 0.5), (px_ + lean, py_, fz + 4.4), 0.9, 0.8)
            ghead.sphere((px_ + lean, py_ - 0.3, fz + 5.6), 0.8, cuts=1)
    box(pt.g(ZD["brick_dk"], outline=0.3), (mx - 30, my - 30, fz + 4), (6, 4, 4), p=6, cuts=1)
    cyl(pt.g(ZD["iron"], outline=0.3), (mx - 40, my - 34, fz + 4), (mx - 40, my - 26, fz + 4), 3.0, bevel=0.3, segs=10)
    # a stub mast farther out on the field with a smaller airship moored nose-on to it (static; job 5: a squat tripod on its
    # rail bogie, not a second lattice tower)
    m2x, m2y, m2h = 1010.0, 520.0, 74.0
    for dx, dy in ((-18, -8), (18, -8), (0, 16)):
        gi.capsule((m2x + dx, m2y + dy, fz + 6), (m2x, m2y, fz + m2h - 4), 1.8, 1.2)
    for t in (0.3, 0.6):
        gi.capsule((m2x - 18 * (1 - t), m2y - 8 * (1 - t), fz + 6 + (m2h - 10) * t), (m2x + 18 * (1 - t), m2y - 8 * (1 - t), fz + 6 + (m2h - 10) * t), 0.8)
    box(pt.g(ZD["iron"], finish="metal", outline=0.4), (m2x, m2y, fz + 3), (24, 12, 3), p=6, cuts=1)
    cyl(pt.g(ZD["iron"], outline=0.4), (m2x, m2y, fz + m2h - 5), (m2x, m2y, fz + m2h - 1), 6, bevel=0.4, segs=12)
    # (item 56 review round 1 #2: four of one airship) a small non-rigid at it, a silvered gas bag of its own shape
    _zd_blimp(0.95)(kit.StaticRig(pt, (m2x - 30, m2y - 2, fz + m2h - 6)))
    st.light((m2x, m2y - 5, fz + m2h - 3), 3)
    # the works along the field's far edge (job 5: a saw-tooth shed, a row of poplars, the envelope works with a water tank
    # on its roof and a low store, in place of nine of one block)
    gws, gws2 = pt.g(mixc(ZD["brick"], ZD["hill"], 0.2), outline=0.3), pt.g(mixc(ZD["roof"], ZD["hill"], 0.2), outline=0.2)
    # (item 56 #2: the shed's base tapered to points, so it read as a ship) the envelope shop: square brick walls and
    # gable ends, a band of windows along the front, its saw-tooth roof's teeth with their glazed faces lit
    kit.plate(gws, [(640, 704), (860, 704), (860, 736), (640, 736)], fz - 2, fz + 24)
    gwl = pt.g(mixc(ZD["dark"], ZD["hill"], 0.25), outline=0.0, highlight=False)
    gwg = pt.g(mixc(ZD["glass"], 0xFAF6EC, 0.35), outline=0.0, highlight=False)
    for j in range(7):
        x0 = 640 + j * 31.4
        gws2.slab([(x0, fz + 24), (x0 + 31.4, fz + 24), (x0 + 31.4, fz + 36)], 720, 32)
        gwg.slab([(x0 + 29.6, fz + 25), (x0 + 31.2, fz + 25), (x0 + 31.2, fz + 35), (x0 + 29.6, fz + 34)], 719, 30)
        for i in range(2):
            wx = x0 + 9 + i * 13
            gwl.slab([(wx - 3.4, fz + 8), (wx + 3.4, fz + 8), (wx + 3.4, fz + 18), (wx - 3.4, fz + 18)], 703.4, 0.6)
    gwl.slab([(842, fz - 1), (854, fz - 1), (854, fz + 16), (842, fz + 16)], 703.2, 0.6)
    gpp = pt.g(mixc(ZD["grass_dk"], ZD["hill"], 0.15), outline=0.2)
    # (item 56 review round 2 nit: five poplars of one spindle at even spacing) three of their own heights and girths,
    # unevenly spaced, and a young one
    for k, (x, h, r) in enumerate(((882, 40, 4.2), (899, 64, 5.6), (934, 50, 4.8), (946, 26, 3.0))):
        gpp.blob((x, 734, fz + h * 0.5), (r, 4.0, h * 0.5), p=2.0, cuts=3)
    # (item 56 review round 1 #3: the envelope works and its store, far right behind the tripod, lost their feet in the
    # haze and read as two brown blocks floating; the field ends there in grass and poplars)
    # 4. gas holders between the hangars and the mast (the gas works that fill the airships), a rail siding
    # with tank wagons in front of them, a boiler house with its chimney far right, huts
    for (x, y, r, h, f) in ((468, 640, 44, 96, 0.72), (574, 664, 36, 80, 0.5)):
        _zd_gas_holder(pt, P, x, y, fz, r, h, f)
    grl, gwg, gwg2 = pt.g(ZD["iron_dk"], outline=0.0), pt.g(ZD["tank"], finish="metal", outline=0.4), pt.g(ZD["iron_dk"], outline=0.3)
    for dy in (-3, 3):
        grl.capsule((360, 486 + dy, fz + 0.6), (660, 486 + dy, fz + 0.6), 0.5)
    for k in range(4):
        x = 400 + k * 44
        box(gwg2, (x, 486, fz + 4), (18, 5, 1.6), p=6, cuts=1)
        cyl(gwg, (x - 16, 486, fz + 11), (x + 16, 486, fz + 11), 6.2, bevel=0.8, segs=16)
        cyl(gwg2, (x, 486, fz + 16), (x, 486, fz + 19), 1.6, bevel=0.3, segs=8)
        for sx in (-11, 11):
            cyl(gwg2, (x + sx, 480, fz + 2.6), (x + sx, 479, fz + 2.6), 2.6, bevel=0.3, segs=10)
    box(pt.g(ZD["iron"], outline=0.4), (588, 486, fz + 12), (16, 6, 9), p=8, cuts=1)
    box(pt.g(ZD["iron_dk"], outline=0.4), (578, 486, fz + 24), (6, 6, 4), p=8, cuts=1)
    cyl(pt.g(ZD["dark"], outline=0.3), (598, 486, fz + 20), (598, 486, fz + 30), 2.2, 2.8, bevel=0.3, segs=10)
    box(pt.g(ZD["brick"], outline=0.4), (1340, 500, fz + 16), (34, 18, 16), p=8, cuts=2)
    kit.gable_roof(pt.g(ZD["roof"], outline=0.3), 1340, 500, fz + 32, 72, 40, 14)
    cyl(pt.g(ZD["brick_dk"], outline=0.4), (1370, 508, fz), (1370, 508, fz + 96), 5.0, 3.4, bevel=0.5, segs=12)
    st.amb("emit", "bd.puff", (1370, 508, fz + 104), rate=0.6, speed=10, scale=1.1, tint=0xE2E0DA, alpha=0.4, life=3600, drift=7)
    # huts on the field (job 5: three builds, in place of five of one): a gabled crew hut, the brick field office with its
    # parapet, a lean-to store
    gh = pt.g(ZD["wood"], outline=0.3)
    box(gh, (-200, 440, fz + 7), (14, 9, 7), p=8, cuts=1)
    kit.gable_roof(pt.g(ZD["roof"], outline=0.2), -200, 440, fz + 14, 30, 20, 6)
    st.light((-204, 430, fz + 6), 3)
    gbo = pt.g(ZD["brick"], outline=0.3)
    box(gbo, (900, 440, fz + 10), (20, 10, 10), p=8, cuts=1)
    box(gbo, (900, 440, fz + 21), (21, 11, 1.4), p=6, cuts=1)
    box(pt.g(ZD["dark"], outline=0.0, highlight=False), (892, 429.6, fz + 9), (3, 0.5, 4), p=4, cuts=1)
    st.light((906, 429, fz + 10), 3)
    box(gh, (1440, 440, fz + 6), (12, 8, 6), p=8, cuts=1)
    pt.g(ZD["roof"], outline=0.2).slab([(1426, fz + 12), (1454, fz + 12), (1454, fz + 16), (1426, fz + 20)], 440, 20)
    for l in lamps:
        st.light(l, 5)
    pt.flush(st)


def _zd_hangar(pt, P, x, y, z, span, h, L, door=0.5):
    """(item 56 review round 1 #1, #2) A great airship hangar (Zeppelin Docks' copy of `_vault_hangar`, hazed a step
    toward the sky so the field's hero stands in front of it): a parabolic barrel vault of iron-framed sheeting `L` deep,
    brick end walls, iron ribs, a glazed band along its crown; in the front arch two leaves of sliding doors open to
    `door` (a share of the arch's width), the dark hall between them. Returns the door's lamp point."""
    hz = lambda c, t=0.2: mixc(c, P["skyBottom"], t)  # noqa: E731
    gr, gr2 = pt.g(hz(ZD["roof"]), finish="metal", outline=0.5), pt.g(hz(ZD["iron_dk"]), outline=0.3)
    gb, gd = pt.g(hz(ZD["brick"]), outline=0.5), pt.g(hz(ZD["dark"], 0.12), outline=0.0, highlight=False)
    gdr, gdl = pt.g(hz(mixc(ZD["roof"], ZD["cream"], 0.25)), finish="metal", outline=0.4), pt.g(hz(ZD["iron_dk"]), outline=0.0, highlight=False)
    prof = [(x + span / 2 * math.cos(math.pi * k / 18), z + h * math.sin(math.pi * k / 18) ** 0.8) for k in range(19)]
    gr.slab(prof, y + L / 2, L)
    for k in range(7):
        yy = y + 4 + k * (L - 8) / 6
        pts = [(x + (span / 2 + 0.8) * math.cos(math.pi * j / 18), z + (h + 0.8) * math.sin(math.pi * j / 18) ** 0.8) for j in range(19)]
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            gr2.capsule((ax, yy, az), (bx, yy, bz), 0.9)
    pt.g(hz(ZD["glass"]), finish="gloss", outline=0.2).blob((x, y + L / 2, z + h + 0.4), (span * 0.12, L / 2 - 2, 2.0), p=4, cuts=2)
    ring = [(x + (span / 2 + 3) * math.cos(math.pi * k / 18), z + (h + 3) * math.sin(math.pi * k / 18) ** 0.8) for k in range(19)]
    ring += [(x + span / 2 * math.cos(math.pi * k / 18), z + h * math.sin(math.pi * k / 18) ** 0.8) for k in range(18, -1, -1)]
    gb.slab(ring, y - 1.2, 3.0)
    arch = lambda xx: z + h * 0.9 * max(0.0, 1.0 - (2.0 * (xx - x) / (span * 0.86)) ** 2) ** 0.4  # noqa: E731
    gd.slab([(x + span * 0.43 * math.cos(math.pi * k / 18), z + h * 0.9 * math.sin(math.pi * k / 18) ** 0.8) for k in range(19)], y - 1.6, 1.2)
    half = span * 0.43
    o = half * door                                      # the opening's half width
    for sgn in (-1, 1):                                  # the door leaves, slid back to the opening's sides
        x0, x1 = (x + sgn * o, x + sgn * half)
        xa, xb = min(x0, x1), max(x0, x1)
        n = 6
        pts = [(xa + (xb - xa) * i / n, arch(xa + (xb - xa) * i / n)) for i in range(n + 1)]
        gdr.slab([(xa, z), (xb, z)] + pts[::-1], y - 2.6, 1.0)
        for i in range(1, 4):                            # the leaves' panel joints
            xx = xa + (xb - xa) * i / 4
            gdl.slab([(xx - 0.4, z), (xx + 0.4, z), (xx + 0.4, arch(xx) - 1), (xx - 0.4, arch(xx) - 1)], y - 3.3, 0.3)
    box(gb, (x - span / 2 - 4, y + 2, z + 8), (5, 6, 8), p=8, cuts=1)
    box(gb, (x + span / 2 + 4, y + 2, z + 8), (5, 6, 8), p=8, cuts=1)
    return (x, y - 4, z + h * 0.92)


def _zd_blimp(size=1.0, envelope="#B4B8BA", envelope_dk="#959A9E", fin="#7E8488", gondola="#5B6168"):
    """(item 56 review round 1 #2) A small non-rigid airship facing right: a plump gas bag with no frame (no ring seams,
    a blunt nose, its belly sagging a little), three tail fins, one small car slung close under its middle with an
    engine and its propeller disc."""
    def build(rig):
        s = size
        L = 64 * s
        prof = [(0.01, 0), (6 * s, 0.03 * L), (11.5 * s, 0.12 * L), (14 * s, 0.32 * L), (14 * s, 0.52 * L), (11 * s, 0.76 * L), (5.5 * s, 0.93 * L),
                (0.01, L)]
        rig.part("all", Geo().lathe(prof, (-L * 0.5, 0, 0), (L * 0.5, 0, 0), segs=22), envelope, outline=0.6)
        rig.part("all", Geo().lathe([(r * 1.006, z) for r, z in prof[2:6]], (-L * 0.5, 0, -1.6 * s), (L * 0.5, 0, -1.6 * s), segs=22).clip(
            (0, 0, -5 * s), (0, 0, 1)), envelope_dk, outline=0.0)
        fins = Geo()
        fins.slab([(-L * 0.46, 0), (-L * 0.3, 0), (-L * 0.4, 10 * s), (-L * 0.5, 10 * s)], 0, 1.2 * s)
        fins.slab([(-L * 0.46, 0), (-L * 0.3, 0), (-L * 0.4, -9 * s), (-L * 0.5, -9 * s)], 0, 1.2 * s)
        fins.blob((-L * 0.4, -4 * s, 0), (5 * s, 6 * s, 0.8 * s), p=3.0, cuts=2)
        rig.part("all", fins, fin, outline=0.5)
        rig.part("all", Geo().blob((L * 0.04, 0, -16 * s), (7 * s, 2.6 * s, 2.4 * s), p=3.0), gondola, outline=0.5)
        for dx in (-5, 5):
            rig.part("all", Geo().capsule((L * 0.04 + dx * s, 0, -14 * s), (L * 0.04 + dx * 1.6 * s, 0, -9 * s), 0.3 * s), gondola, outline=0.0)
        rig.part("all", Geo().blob((L * 0.04 - 8.6 * s, 0, -16 * s), (0.4 * s, 3.4 * s, 3.4 * s), p=2.0), "#8A8C90", outline=0.2)
    return build


def _zd_gas_holder(pt, P, x, y, z, r, h, fill):
    """A gas holder (Zeppelin Docks' copy of `_gas_holder_zd`), hazed a step back (item 56 review round 1 #1: the two
    dark drums were accents as strong as the hero)."""
    hz = lambda c: mixc(c, P["skyBottom"], 0.22)  # noqa: E731
    gi, gdr = pt.g(hz(ZD["iron_dk"]), outline=0.3), pt.g(hz(ZD["iron"]), finish="metal", outline=0.5)
    cyl(gdr, (x, y, z), (x, y, z + h * fill), r * 0.94, bevel=1.0, segs=28)
    gdr.lathe([(0, 0), (r * 0.94, 0), (r * 0.6, r * 0.12), (0, r * 0.16)], (x, y, z + h * fill), (x, y, z + h * fill + r * 0.16), segs=28)
    for k in range(10):
        a = math.pi * 2 * k / 10 + 0.2
        px, py = x + math.cos(a) * r, y + math.sin(a) * r * 0.9
        if py > y + r * 0.45:
            continue
        gi.capsule((px, py, z), (px, py, z + h), 1.5)
    for t in (0.33, 0.66, 1.0):
        gi.lathe([(r - 1.2, -1.2), (r + 0.4, -1.2), (r + 0.4, 1.2), (r - 1.2, 1.2)], (x, y, z + h * t - 1), (x, y, z + h * t + 1), segs=32)


def zd_sky(arr, f):
    """(item 56 review round 1 #5, #1) Calm airship weather in the late morning, lit from the upper left: high streaks of
    cirrus, a few fair-weather cumulus with flat bases at their own heights, smaller toward the horizon; and one broad
    cloud standing behind the mooring mast, its grey shaded belly the darkest mass in the sky, so the moored airship's
    pale hull reads against it at every pan."""
    from world.scenes import skypaint as sp
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    # (high streaks drawn too thin read as a jet's trail, out of the age: broad soft mares' tails, torn)
    for (x, y, w, h, seed) in ((-120, -500, 460, 22, 1), (1100, -486, 540, 26, 3), (1470, -470, 260, 16, 4), (560, -456, 240, 14, 5)):
        sky.wisp(x, y, w, h, (0xF6F8F8, 0xE6ECF0, 0xC8D4DE), seed=seed, n=5, torn=0.45)
    for (x, base, w, h, seed, peaks) in ((120, -236, 90, 16, 21, [(0.0, 1.0, 0.45)]), (1030, -240, 120, 20, 22, [(-0.1, 1.0, 0.4), (0.3, 0.7, 0.3)]),
                                         (1380, -232, 80, 14, 23, [(0.0, 1.0, 0.5)]), (-160, -270, 150, 34, 24, [(-0.2, 1.0, 0.36), (0.3, 0.7, 0.3)]),
                                         (1240, -300, 180, 44, 25, [(-0.25, 1.0, 0.3), (0.28, 0.74, 0.26)])):
        skies.cu(sky, x, base, w, h, peaks, seed, skies.TONES_FAR if base > -260 else skies.TONES_MID)
    # (item 56 review round 2 nit: the cumulus sat dead centre behind the mast, a backdrop) off the mast to the right,
    # its tower leaning downwind, so it reads as weather passing over
    lobes = sp.heap(800, -226, 540, 160, peaks=[(-0.34, 0.72, 0.24), (0.06, 1.0, 0.3), (0.4, 0.78, 0.24)], seed=32, lean=0.16, r_top=0.12, r_bot=0.22,
                    density=0.62)
    sp.paint_heap(sky, lobes, -226, -416, (0xE6E9EB, 0xB0B9C3, 0x848F9D, 0x6A7685), height_k=0.75, v0=0.5)
    sp.base_band(sky, 800, -226, 520, 26, 0x687482, 0x7E8A98, seed=32)
    arr = sp.ground_light(arr, f, shadows=[(800, -200, 460, 40)], top=-280, bottom=-150, shade=0x4A5460, ks=0.32, seed=33, columns=True)
    return sp.over_under(arr, sky.buf)


def zd_far_paint(arr, f, depth, normals):
    """(item 56 review round 1 #5) The light on the field's plan: the mast, its airship's handling party and the gas
    works in a sunlit patch, the hangars under a cloud's shadow (a step back behind the hero), another shadow on the
    field's right; the vaults lit from the side."""
    from world.scenes import skypaint as sp
    arr = sp.sun_shade(arr, normals, kl=0.14, ks=0.28)
    return sp.ground_light(arr, f, shadows=[(130, 560, 420, 200), (1220, 600, 380, 220)], lights=[(660, 460, 300, 120)], top=280, bottom=1300,
                           shade=0x34403C, sun=0xFFF4DC, ks=0.42, kl=0.18, seed=41, depth=depth)


zd_far_paint.wants_depth = True
zd_far_paint.wants_normals = True


def zd_mid_paint(arr, f, normals):
    """(item 56 review round 1 #5) The field's edge lit from the upper left, a cloud's shadow over its left end."""
    from world.scenes import skypaint as sp
    arr = sp.sun_shade(arr, normals, kl=0.12, ks=0.24)
    return sp.ground_light(arr, f, shadows=[(-120, 0, 320, 0)], columns=True, ks=0.16, seed=43)


zd_mid_paint.wants_normals = True


def _zd_bank_z(x, y):
    """(item 56 review round 1 #4: fifteen cushions at even steps) The field's edge as one sheet with a gently rolling top,
    falling to the lane in front."""
    return 42.0 + 1.6 * math.sin(x * 0.012 + 0.4) + 1.0 * math.sin(x * 0.031 + 1.7) - max(0.0, -y) * 0.3


def _gas_holder_zd(pt, x, y, z, r, h, fill):
    gi, gdr = pt.g(ZD["iron_dk"], outline=0.3), pt.g(ZD["iron"], finish="metal", outline=0.5)
    cyl(gdr, (x, y, z), (x, y, z + h * fill), r * 0.94, bevel=1.0, segs=28)
    gdr.lathe([(0, 0), (r * 0.94, 0), (r * 0.6, r * 0.12), (0, r * 0.16)], (x, y, z + h * fill), (x, y, z + h * fill + r * 0.16), segs=28)
    for k in range(10):
        a = math.pi * 2 * k / 10 + 0.2
        px, py = x + math.cos(a) * r, y + math.sin(a) * r * 0.9
        if py > y + r * 0.45:
            continue
        gi.capsule((px, py, z), (px, py, z + h), 1.5)
    for t in (0.33, 0.66, 1.0):
        gi.lathe([(r - 1.2, -1.2), (r + 0.4, -1.2), (r + 0.4, 1.2), (r - 1.2, 1.2)], (x, y, z + h * t - 1), (x, y, z + h * t + 1), segs=32)


def _searchlight_tower(pt, st, x, y, z, h):
    """A lattice searchlight tower with a platform and the lamp drum (lit at night)."""
    gi = pt.g(ZD["iron_dk"], outline=0.4)
    kit.lattice_mast(gi, x, y, z, h, base=5, segs=7)
    box(pt.g(ZD["iron"], outline=0.4), (x, y, z + h), (7, 7, 1.2), p=6, cuts=1)
    lamp = (x + 2, y - 4, z + h + 5)
    cyl(pt.g(ZD["lamp"], outline=0.4), (x - 2, y, z + h + 5), (x + 4, y - 3, z + h + 6), 3.4, bevel=0.4, segs=12)
    st.light(lamp, 6)
    return lamp


def zd_mid(st, P):
    pt = Parts()
    rnd = random.Random(149)
    # the field's edge: grass and a cinder apron
    # (item 56 review round 1 #4) one continuous sheet, the cinder apron lying on it
    g, g2 = pt.g(ZD["grass"], outline=0.0), pt.g(ZD["grass_dk"], outline=0.0)
    for i in range(15):
        rnd.uniform(0, 8)                                # (the draws the cushions took, so what follows keeps its place)
    kit.terrain_split([g, g2], -320, 1520, -20, 140, _zd_bank_z, lambda x, y: 1 if y > 96 and math.sin(x / 61.0 + y / 23.0) > 0.2 else 0, step_x=8.0,
                      step_y=6.0, skirt=40.0)
    kit._ribbon(pt.g(ZD["cinder"], outline=0.0), [(-320 + k * 40.0, 62 + 3 * math.sin(k * 0.7), k / 46) for k in range(47)],
                lambda u: 34.0 + 6 * math.sin(u * 19.0), _zd_bank_z, lift=0.3)
    # 1. the ground crew's huts (timber with corrugated roofs), lit windows
    # (job 5: three builds, in place of five of one: the crew hut, the mess hut with its veranda, the brick store)
    for k, (x, w, kind) in enumerate(((-180, 54, "hut"), (420, 50, "mess"), (1100, 56, "store"))):
        gd = pt.g(ZD["dark"], outline=0.0, highlight=False)
        if kind == "store":
            box(pt.g(ZD["brick"], outline=0.5), (x, 110, 40 + 16), (w / 2, 16, 16), p=8, cuts=2)
            box(pt.g(ZD["brick_dk"], outline=0.5), (x, 110, 40 + 33), (w / 2 + 1.5, 17, 1.8), p=6, cuts=1)
            gd.slab([(x - 8, 40), (x + 8, 40), (x + 8, 62), (x - 8, 62)], 93.6, 0.6)
            continue
        box(pt.g(ZD["wood"], outline=0.5), (x, 110, 40 + 14), (w / 2, 16, 14), p=8, cuts=2)
        kit.gable_roof(pt.g(ZD["roof"], finish="metal", outline=0.5), x, 110, 68, w + 4, 34, 12)
        for j in range(2):
            gd.slab([(x - w * 0.3 + j * w * 0.5 - 3, 50), (x - w * 0.3 + j * w * 0.5 + 3, 50), (x - w * 0.3 + j * w * 0.5 + 3, 58),
                     (x - w * 0.3 + j * w * 0.5 - 3, 58)], 93.6, 0.6)
        st.light((x - w * 0.3, 92, 54), 4)
        if kind == "mess":
            gvp = pt.g(ZD["wood_dk"], outline=0.4)
            for px in (x - w / 2, x, x + w / 2):
                gvp.capsule((px, 86, 40), (px, 86, 60), 1.0)
            pt.g(ZD["roof"], finish="metal", outline=0.4).slab([(x - w / 2 - 3, 60), (x + w / 2 + 3, 60), (x + w / 2 + 3, 64), (x - w / 2 - 3, 64)], 88, 16,
                                                               rot=(-14, 0, 0), origin=(x, 88, 62))
    # 2. cable winches: drums of mooring line on iron frames
    gi, gw = pt.g(ZD["iron_dk"], outline=0.4), pt.g(ZD["iron"], finish="metal", outline=0.4)
    for sx in (-8, 8):
        gi.capsule((160 + sx, 70, 40), (160 + sx, 70, 56), 1.2)
    cyl(gw, (153, 70, 54), (167, 70, 54), 6.0, bevel=0.6, segs=16)
    pt.g(ZD["dark"], outline=0.0).capsule((153, 63.8, 54), (167, 63.8, 54), 1.2)
    # (job 5: a capstan in place of a second and a third drum winch: an upright iron drum on its base, its bars)
    cyl(gi, (1086, 74, 40), (1086, 74, 44), 9.0, bevel=0.6, segs=16)
    cyl(gw, (1086, 74, 44), (1086, 74, 56), 6.0, 5.0, bevel=0.6, segs=16)
    for a in (0.3, 1.9, 3.5, 5.1):
        gi.capsule((1086, 74, 54), (1086 + math.cos(a) * 14, 74 + math.sin(a) * 8, 55), 0.8)
    # 3. searchlight towers (lit at night; job 5: two, the second a timber tower), fuel tanks, gas cylinder racks, crates
    _searchlight_tower(pt, st, 984, 96, 40, 110)   # (item 56 #3: it stood in front of the hangar's door)
    gtt_ = pt.g(ZD["wood_dk"], outline=0.4)
    for sx in (-6, 6):
        gtt_.capsule((1320 + sx, 96, 40), (1320 + sx * 0.5, 96, 140), 1.4)
    for k in range(5):
        gtt_.capsule((1320 - 6 + k * 0.6, 95, 44 + k * 19), (1320 + 6 - (k + 1) * 0.6, 95, 44 + (k + 1) * 19), 0.7)
    box(pt.g(ZD["wood"], outline=0.4), (1320, 96, 141), (8, 8, 1.4), p=5, cuts=1)
    cyl(pt.g(ZD["lamp"], outline=0.4), (1318, 96, 147), (1324, 93, 148), 3.6, bevel=0.4, segs=12)
    st.light((1324, 92, 147), 6)
    # the near piece (job 5): the tail of an airship's hull frame on its timber cradles on the apron, turned so its length
    # shows: main rings of duralumin girders narrowing to the tail cone's point, stringers, wire bracing in some panels
    _zd_hull_works(pt, 850, 60, 40, 58, 150, 9.0)
    gt = pt.g(ZD["tank"], finish="metal", outline=0.5)
    for (x, r) in ((290, 16), (320, 14)):
        cyl(gt, (x, 94, 40), (x, 94, 40 + r * 2.2), r, bevel=1.2, segs=20)
    gcy = pt.g(ZD["iron"], finish="metal", outline=0.3)
    for k in range(8):
        cyl(gcy, (1204 + k * 5 + (k // 4) * 3, 70, 40), (1204 + k * 5 + (k // 4) * 3, 70, 58), 2.0, bevel=0.4, segs=10)
    gcr = pt.g(ZD["wood_dk"], outline=0.4)
    for (x, s_) in ((520, 1.0), (536, 0.8), (1040, 0.9)):
        box(gcr, (x, 64, 40 + 9 * s_), (9 * s_, 9 * s_, 9 * s_), p=5, cuts=1)
    # a windsock on its pole (static, streaming right)
    pt.g(ZD["iron_dk"], outline=0.3).capsule((1430, 70, 40), (1430, 70, 130), 1.0)
    gso, gso2 = pt.g(ZD["canvas"], outline=0.4), pt.g(ZD["brick_lt"], outline=0.4)
    for k in range(4):
        r0, r1 = 5.0 - k * 0.9, 4.1 - k * 0.9
        (gso if k % 2 else gso2).lathe([(r0, 0), (r1, 7.5)], (1431 + k * 7.5, 70, 126 - k * 1.2), (1431 + (k + 1) * 7.5, 70, 126 - (k + 1) * 1.2), segs=14)
    # 4. the field's fence along the bank (posts and two wires, a gate gap), a ground crew lorry with its
    # winch drum, barrels and sandbag ballast, gas lamps (lit at night)
    gfp, gfw = pt.g(ZD["wood_dk"], outline=0.3), pt.g(ZD["iron_dk"], outline=0.0, highlight=False)
    xs = [x for x in range(-280, 1481, 30) if not 560 < x < 680]
    for x in xs:
        gfp.capsule((x, 48, 40), (x, 48, 52), 0.8)
    for a, b in zip(xs, xs[1:]):
        if b - a > 30:
            continue
        for zz in (46, 50.5):
            gfw.capsule((a, 47.4, zz), (b, 47.4, zz), 0.3)
    lx, ly = 530.0, 92.0
    gl1, gl2, gl3 = pt.g(ZD["brick_dk"], outline=0.5), pt.g(ZD["iron"], finish="metal", outline=0.4), pt.g(ZD["dark"], outline=0.3)
    box(gl1, (lx + 26, ly, 40 + 14), (9, 10, 9), p=8, cuts=1)
    box(gl3, (lx + 30, ly - 10.4, 40 + 17), (4, 0.6, 3), p=6, cuts=1)
    box(gl2, (lx - 4, ly, 40 + 7), (22, 11, 2.4), p=6, cuts=1)
    cyl(gl2, (lx - 12, ly - 8, 40 + 15), (lx - 12, ly + 8, 40 + 15), 6.4, bevel=0.6, segs=16)
    gl3.capsule((lx - 12, ly - 8.6, 40 + 15), (lx - 12, ly + 8.6, 40 + 15), 2.0)
    for sx in (-16, 6, 26):
        cyl(gl3, (lx + sx, ly - 11, 40 + 4.4), (lx + sx, ly - 13, 40 + 4.4), 4.4, bevel=0.5, segs=12)
    gbr, gsb = pt.g(ZD["iron"], finish="metal", outline=0.4), pt.g(ZD["canvas_dk"], outline=0.4)
    for (x, y) in ((220, 74), (232, 78), (226, 70), (860, 72), (872, 76)):
        cyl(gbr, (x, y, 40), (x, y, 50), 4.0, bevel=0.6, segs=12)
    for k in range(7):
        gsb.blob((470 + (k % 4) * 9 + (k // 4) * 4.5, 66, 42 + (k // 4) * 4.4), (5, 3.4, 2.4), p=2.6, cuts=2)
    for x, h in ((-40, 52), (1180, 64)):
        gfp.capsule((x, 60, 40), (x, 60, 40 + h), 0.9)
        box(pt.g(ZD["lamp"], outline=0.3), (x, 60, 43 + h), (2.6, 2.6, 3.4), p=4, cuts=1)
        st.light((x, 57, 43 + h), 4)
    pt.flush(st)


def _hull_section(pt, x, y, z, R, L, yaw):
    """The tail of an airship's hull frame (job 5; Zeppelin Docks' near piece): four main rings of duralumin girders
    along an axis turned `yaw` degrees from the strip, narrowing to the tail cone's point, stringers along their nodes,
    wire bracing in some panels, the frame on two timber cradles."""
    n = 15
    a = math.radians(yaw)
    d = (math.cos(a), math.sin(a))
    u = (-math.sin(a), math.cos(a))
    cz = z + R + 10
    gd, gd2 = pt.g(0xA8A69E, finish="metal", outline=0.45), pt.g(0x8E8C86, finish="metal", outline=0.3)
    gwi = pt.g(ZD["iron_dk"], outline=0.0, highlight=False)
    rings = []
    for s_, f in ((-0.5, 1.0), (-0.17, 0.97), (0.16, 0.84), (0.5, 0.52)):
        cx, cy = x + d[0] * L * s_, y + d[1] * L * s_
        r = R * f
        rings.append([(cx + u[0] * r * math.sin(2 * math.pi * k / n), cy + u[1] * r * math.sin(2 * math.pi * k / n), cz + r * math.cos(2 * math.pi * k / n))
                      for k in range(n)])
    tip = (x + d[0] * L * 0.74, y + d[1] * L * 0.74, cz)
    for q, ring in enumerate(rings):
        for k in range(n):
            gd.capsule(ring[k], ring[(k + 1) % n], 1.8 - 0.25 * q)
    for q in range(len(rings)):
        for k in range(n):
            p0 = rings[q][k]
            p1 = rings[q + 1][k] if q + 1 < len(rings) else tip
            gd2.capsule(p0, p1, 0.9)
            if q + 1 < len(rings) and (k + q) % 3 == 0:
                gwi.capsule(p0, rings[q + 1][(k + 1) % n], 0.3)
    gw = pt.g(ZD["wood"], outline=0.45)
    for s_ in (-0.5, -0.1):
        cx, cy = x + d[0] * L * s_, y + d[1] * L * s_
        box(gw, (cx, cy, z + 6), (14, 10, 6), p=6, cuts=1, rot=(0, 0, yaw))
        gw.capsule((cx - u[0] * 18, cy - u[1] * 18, z + 12), (cx - u[0] * 8, cy - u[1] * 8, cz - R * 0.86), 1.6)
        gw.capsule((cx + u[0] * 18, cy + u[1] * 18, z + 12), (cx + u[0] * 8, cy + u[1] * 8, cz - R * 0.86), 1.6)


def _zd_hull_frame(pt, x, y, z, R, L, yaw):
    """(Zeppelin Docks' copy of `_hull_section`) (item 56 review round 1 nit: the hull lay tilted, nose up, on two
    cradles) the tail of an airship's hull frame lying level: its axis horizontal, turned only a little from the strip,
    each main ring standing on its own timber trestle under its keel, so the keel's rise toward the tail cone reads as
    the hull's taper, not a tilt."""
    n = 15
    a = math.radians(yaw)
    d = (math.cos(a), math.sin(a))
    u = (-math.sin(a), math.cos(a))
    cz = z + R + 10
    gd, gd2 = pt.g(0xA8A69E, finish="metal", outline=0.45), pt.g(0x8E8C86, finish="metal", outline=0.3)
    gwi = pt.g(ZD["iron_dk"], outline=0.0, highlight=False)
    rings = []
    radii = []
    for s_, f in ((-0.5, 1.0), (-0.17, 0.97), (0.16, 0.84), (0.5, 0.52)):
        cx, cy = x + d[0] * L * s_, y + d[1] * L * s_
        r = R * f
        radii.append((cx, cy, r))
        rings.append([(cx + u[0] * r * math.sin(2 * math.pi * k / n), cy + u[1] * r * math.sin(2 * math.pi * k / n), cz + r * math.cos(2 * math.pi * k / n))
                      for k in range(n)])
    tip = (x + d[0] * L * 0.74, y + d[1] * L * 0.74, cz)
    for q, ring in enumerate(rings):
        for k in range(n):
            gd.capsule(ring[k], ring[(k + 1) % n], 1.8 - 0.25 * q)
    for q in range(len(rings)):
        for k in range(n):
            p0 = rings[q][k]
            p1 = rings[q + 1][k] if q + 1 < len(rings) else tip
            gd2.capsule(p0, p1, 0.9)
            if q + 1 < len(rings) and (k + q) % 3 == 0:
                gwi.capsule(p0, rings[q + 1][(k + 1) % n], 0.3)
    gw = pt.g(ZD["wood"], outline=0.45)
    for (cx, cy, r) in radii:                            # a trestle under each ring's keel, as tall as the keel stands
        keel = cz - r
        box(gw, (cx, cy, z + 2.4), (12, 9, 2.4), p=6, cuts=1, rot=(0, 0, yaw))
        for sg in (-1, 1):
            gw.capsule((cx + sg * u[0] * 11, cy + sg * u[1] * 11, z + 4), (cx + sg * u[0] * 3, cy + sg * u[1] * 3, keel), 1.4)
        box(gw, (cx, cy, keel - 1.2), (4, 8, 1.2), p=6, cuts=1, rot=(0, 0, yaw))


def _zd_hull_works(pt, x, y, z, R, L, yaw):
    """(item 56 #1: the frame read as a wire basket or a lobster trap) the tail of an airship being built: the bare
    frame (`_hull_section`), its forward bay already covered in doped fabric with the seams of its panels, a gas cell
    half filled and sagging inside the next bay, and a timber scaffold with planks and a ladder along its near side."""
    from world.common import _jitter
    _zd_hull_frame(pt, x, y, z, R, L, yaw)
    a = math.radians(yaw)
    d = (math.cos(a), math.sin(a))
    u = (-math.sin(a), math.cos(a))
    cz = z + R + 10
    at = lambda s_, off=0.0, dz=0.0: (x + d[0] * L * s_ - u[0] * off, y + d[1] * L * s_ - u[1] * off, cz + dz)  # noqa: E731
    # the covered bay: fabric over the first bay and a little of the second, its panel seams
    gsk, gsk2 = pt.g(ZD["canvas"], outline=0.5), pt.g(ZD["canvas_dk"], outline=0.0, highlight=False)
    p0, p1 = at(-0.17), at(0.16)
    gsk.lathe([(R * 0.99, 0.0), (R * 0.93, L * 0.165), (R * 0.86, L * 0.33)], p0, p1, segs=30)
    for s_ in (-0.06, 0.05):
        q0, q1 = at(s_), at(s_ + 0.006)
        rr = R * (0.99 - 0.13 * (s_ + 0.17) / 0.33) + 0.5
        gsk2.lathe([(rr, 0.0), (rr, L * 0.006)], q0, q1, segs=30)
    # the gas cell, half filled: a slack bag hanging low in the second and third bays
    gc = pt.g(0xCAC2A6, outline=0.3)
    gc.bm.verts.ensure_lookup_table()
    n0 = len(gc.bm.verts)
    c = at(-0.34, 0.0, -R * 0.3)
    gc.blob(c, (L * 0.14, R * 0.62, R * 0.52), p=2.0, cuts=3)
    _jitter(gc, n0, c, 0.12, 77, 0.09)
    # the scaffold on the near side of the second bay: standards, two lifts of planks, a ladder
    gsc, gpl = pt.g(ZD["wood"], outline=0.4), pt.g(ZD["wood_dk"], outline=0.3)
    off = R + 12
    for s_ in (-0.18, 0.0, 0.18):
        b0 = at(s_, off)
        gsc.capsule((b0[0], b0[1], z), (b0[0], b0[1], cz + R * 0.75), 1.0)
    for lift in (cz - R * 0.25, cz + R * 0.42):
        q0, q1 = at(-0.18, off - 3), at(0.18, off - 3)
        gpl.capsule((q0[0], q0[1], lift), (q1[0], q1[1], lift), 1.3)
        gsc.capsule((q0[0], q0[1] - 2, lift + 7), (q1[0], q1[1] - 2, lift + 7), 0.5)
    l0 = at(0.08, off + 3)
    for dx in (-3.2, 3.2):
        gsc.capsule((l0[0] + dx, l0[1], z), (l0[0] + dx + 2, l0[1] + 3, cz - R * 0.25), 0.6)
    for k in range(6):
        t = (k + 0.5) / 6
        gsc.capsule((l0[0] - 3.2 + 2 * t, l0[1] + 3 * t, z + (cz - R * 0.25 - z) * t), (l0[0] + 3.2 + 2 * t, l0[1] + 3 * t, z + (cz - R * 0.25 - z) * t),
                    0.4)


def zd_props():
    mx, my, mh = ZD_MAST
    moored = scr((mx - 2, my - 2, ZD_FIELD_Z + mh - 6), ZD_FAR_E)
    gull = fauna.bird_v(body="#EEEAE2", wing="#D6D2C8", tip="#55504C", span=27, size=0.9)   # world wave C: the gull-wing M
    ring = [[i * 2, round(980 + 90 * math.cos(math.pi * i / 3)), round(-200 + 14 * math.sin(math.pi * i / 3)), 1] for i in range(7)]
    plist = [
        Prop("moored", "far", _zd_moored_airship, [{}], (420, 84, 68), moored[1]),
        Prop("ship", "far", _zd_blimp(0.7), [{}], (110, 40, 34), ZD_DRIFT_Y),
        Prop("gull", "far", gull, [fauna.bird_v_pose(f) for f in range(5)], (40, 24, 24), ring[0][2]),
    ]
    sprites = [
        # the signature: the airship moored nose-on to the mast sways on its mooring
        {"kind": "bob", "layer": "far", "frames": ["moored_0"], "at": moored, "amp": [1.6, 2.4], "periodS": 9, "tilt": 1.6},
        # a second airship drifts across high over the field
        {"kind": "path", "layer": "far", "fps": 1, "periodS": 150, "keys": [[0, -400, ZD_DRIFT_Y, 1], [150, 1600, ZD_DRIFT_Y - 20, 1]],
         "group": [{"frames": ["ship_0"]}]},
        {"kind": "path", "layer": "far", "fps": 6, "periodS": 13, "keys": ring,
         "group": [{"frames": ["gull_4", "gull_4", "gull_0", "gull_1", "gull_2", "gull_3"]}, {"frames": ["gull_4", "gull_0", "gull_1", "gull_2"], "dx": -22, "dy": 8, "phase": 2}]},
    ]
    return plist, sprites


def _moored_airship(rig):
    """The moored airship, its nose at the anchor (the mast's head), the envelope streaming back to the left."""
    fauna.airship(size=1.6)(_Shift(rig, (-62.0, 0.0, -2.0)))


def _zd_moored_airship(rig):
    """(item 56: the hero made bigger) (item 56 review round 1 #1: the biggest ship in the frame) the moored airship, its
    nose at the mast's head, the envelope streaming back."""
    fauna.airship(size=ZD_HERO)(_Shift(rig, (-0.55 * 70 * ZD_HERO - 0.5, 0.0, -1.25 * ZD_HERO)))


class _Shift:
    """Moves every part a builder adds by an offset (the airship's nose to the prop's anchor)."""

    def __init__(self, rig, off):
        self.rig = rig
        self.off = off

    def joint(self, *a, **k):
        return self.rig.joint(*a, **k)

    def part(self, joint, geo, *a, **k):
        geo.bm.verts.ensure_lookup_table()
        ox, oy, oz = self.off
        for v in geo.bm.verts:
            v.co.x += ox
            v.co.y += oy
            v.co.z += oz
        return self.rig.part(joint, geo, *a, **k)


class _ZdYaw:
    """(item 56) Turns every part a builder adds by `deg` about the vertical axis through its origin, then hands it on."""

    def __init__(self, rig, deg):
        self.rig = rig
        self.c, self.s = math.cos(math.radians(deg)), math.sin(math.radians(deg))

    def joint(self, *a, **k):
        return self.rig.joint(*a, **k)

    def part(self, joint, geo, *a, **k):
        geo.bm.verts.ensure_lookup_table()
        for v in geo.bm.verts:
            x, y = v.co.x, v.co.y
            v.co.x, v.co.y = x * self.c - y * self.s, x * self.s + y * self.c
        return self.rig.part(joint, geo, *a, **k)


SCENES = {
    "classic": Scene("industrial", "classic", PAL, far, mid, back=back, sky=SKY, props=props,
                     hints={"celestial": "keep", "weather": "ground"}, ground="earth",
                     # job 5: the smog is the sky's; the far strip keeps its brick and slate. Job 6, the value ladder:
                     # the far strip paler toward its top (the hills, the chimneys' heads in the smoke), clear at its
                     # foot; the sky and the light in the valley painted
                     look={"back": (0.25, 0.28, 0.4), "far": (0.12, 0.3, 0.06), "mid": (0.02, 0.0, 0.0)},
                     paint={"back": skies.iron, "far": far_paint, "mid": mid_paint}),
    "viaduct_gorge": Scene("industrial", "viaduct_gorge", VG_PAL, vg_far, vg_mid, back=vg_back, sky=VG_SKY, props=vg_props,
                           hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                           look={"far": (0.12, 0.05, 0.12)},
                           paint={"back": vg_sky, "far": vg_far_paint, "mid": vg_mid_paint}),
    "zeppelin_docks": Scene("industrial", "zeppelin_docks", ZD_PAL, zd_far, zd_mid, back=zd_back, sky=ZD_SKY, props=zd_props,
                            hints={"celestial": "keep", "weather": "ground", "skyGrade": 0.5}, ground="earth",
                            # job 5: less haze (the hangars' iron and the brick keep their colour)
                            look={"far": (0.13, 0.05, 0.12)},
                            paint={"back": zd_sky, "far": zd_far_paint, "mid": zd_mid_paint}),
}
