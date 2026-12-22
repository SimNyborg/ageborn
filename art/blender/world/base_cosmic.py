"""Cosmic Age base: the Star Ark (docs/design-lane-ages.md A17.12).

A grounded starship standing nose-up on a landing ring. The hull is a tall void-and-violet
lathe with star-white armour bands, cut by dark panel seams with mint light strips, broad team
hull bands and a glowing bridge window band near the top; a star-white nose cone with a mint
beacon crowns it. At its foot a star-white landing ring on four splayed legs rings the hull over
a mint engine glow, and a violet boarding ramp with mint edge lights leads down from a lit team
doorway to the gate. Side fins, and hovering disc platforms on struts for the turret mounts
(common.BASE_MOUNTS). Team colour: the hull bands, the doorway, the fin tips and the flags.
Crumble: cracked panels and a lost fin (75%), a broken landing leg and rubble (50%), the nose cone
knocked askew and the top flag gone (25%). Cartoon kit v2 (2026-09-30): crumble stages that read at
a glance (see `_damage`: a chunk bitten out of the upper team band with sparking wires; then a
violet plasma fire in the gap, scorch marks, the bridge windows and viewports gone dark and the nose
knocked askew; then a breach at the foot with a hanging cable and a second fire, the nose snapped to a
burning stump and the nose cone lying in the rubble). Treasury, the star forge: energy cells (1), a forge
anvil with a glowing crystal (2), a forge ring around a star core (3).

World wave D (the detail standard; look_world.opt_in at the end), with waves A-C's lessons and the AI-tells rules
(T-R5: no decorative glow):
- the void hull is clad in panels (kit_wd.lathe_panels) in three violet tone groups lit from the upper left (about 15
  levels apart: a lit side, a mid front, a shadow side), whose joints are soft value steps, in place of seam lines and
  mint light strips; the star-white armour bands take the same turned form;
- the two team hull bands carry a team-dark stripe each (two tones, a shape that reads at game scale);
- the twenty small glowing viewports in bezels (they read as rows of beads) are two window strips of dark glass in
  star-white frames with mullions on the team bands' left, one pane of each lit (life aboard), and one round port on
  the armour band between them (round ports in pairs read as eyes); the bridge's glowing violet band is a dark glass
  canopy; the portholes, the engine glow, the landing ring's glow, the ramp's edge lights and the nose's glow strips
  and halo are gone; the code's lights (meta lightsLu) now come from small mint lamps on the hull, the nose beacon and
  a lit strip in the bridge visor (a dark glass band across the nose: an oval cockpit pane read as an eye), and the
  open doorway's light: a light only where the fiction needs one, in one colour family (the lit ports a mint white);
- the panels are plain cel parts in fewer, larger plates (lifted, each caught its own lit top and dark foot and the
  armour read as rows of tiles);
- the turret boxes (45 lu to either side of a mount, 75 lu up) are calm: the panels' first tones only, no ports or
  lamps; the hover discs' glow rings are dark skirts under star-white decks with a team rim.
"""
import math

from ageborn_art import face as F
from ageborn_art import look
from ageborn_art import rigs_cosmic as K
from ageborn_art.geometry import Geo

from world import kit_wa as KWA
from world import kit_wd as KD
from world import look_world as LW
from world.common import BASE_YAW, base_module, box, chipped_cracks, cyl, flag, project, rubble

HULL = "#3A2D56"          # void-violet hull (the large dark area)
HULL_LT = "#4B3B6E"
ARMOR = "#C9C3DD"         # star white held at ~0.8 albedo so the shading shows
ARMOR_LT = "#D8D3EA"
SEAM = "#1E1630"
VIEWPORT = "#FFF1D6"
CRACK = "#150F22"

DEPTHS = [-40, -24, -40, -24]
SP = (-92.0, 26.0)
PROFILE = [(0, 0), (44, 0), (50, 22), (50, 66), (46, 118), (39, 160), (30, 192), (22, 212), (0, 218)]
Z0 = 20.0                 # hull bottom (sits in the landing ring)


def radius_at(z):
    h = z - Z0
    for (r0, z0), (r1, z1) in zip(PROFILE[1:], PROFILE[2:]):
        if z0 <= h <= z1 and z1 > z0:
            return r0 + (r1 - r0) * (h - z0) / (z1 - z0)
    return 20


def on_hull(a_deg, z, out=0.6):
    a = math.radians(a_deg)
    r = radius_at(z) + out
    return (SP[0] + r * math.cos(a), SP[1] + r * math.sin(a) * 0.8, z)


PLASMA_OUT = "#7A38B8"
PLASMA = "#B77BFF"
PLASMA_CORE = "#F4EAFF"
HOLE = "#120C1E"


def front(z, dx=0.0, push=1.2):
    """A point on the hull's camera-facing surface at height z (x offset dx from the axis)."""
    r = radius_at(z)
    return (SP[0] + dx, SP[1] - 0.8 * math.sqrt(max(1.0, r * r - dx * dx)) - push, z)


def _jagged(cx, cz, rx, rz, n=11, seed=0, amp=0.28):
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        f = 1.0 + amp * (1 if (k + seed) % 2 else -1) * (0.6 + 0.4 * math.sin(k * 2.3 + seed))
        pts.append((cx + rx * f * math.cos(a), cz + rz * f * math.sin(a)))
    return pts


def plasma(rig, joint, spots):
    """Void-plasma fire: violet teardrop tongues with a pale core (outside the team hue bands)."""
    o, g, c = Geo(), Geo(), Geo()
    for x, y, z, k in spots:
        for dx, lean, r, h in ((0.0, 0.25, 6.0, 19.0), (-5.5, -0.35, 4.0, 12.0), (5.5, 0.45, 3.8, 10.0)):
            cx, cz = x + dx * k, z + h * 0.42 * k
            o.blob((cx, y + 2, cz), (r * 1.3 * k, r * 0.9 * k, h * 0.62 * k), p=2.0, taper=(1.0, 0.08),
                   shift=(lean * 1.2, 0.0))
            g.blob((cx, y, cz - 0.6 * k), (r * k, r * 0.7 * k, h * 0.5 * k), p=2.0, taper=(1.0, 0.1),
                   shift=(lean, 0.0))
            c.blob((cx, y - 2.5, cz - 2.4 * k), (r * 0.5 * k, r * 0.4 * k, h * 0.28 * k), p=2.0,
                   taper=(1.0, 0.2), shift=(lean * 0.6, 0.0))
    rig.part(joint, o, glow=PLASMA_OUT, outline=0)
    rig.part(joint, g, glow=PLASMA, outline=0)
    rig.part(joint, c, glow=PLASMA_CORE, outline=0)


def _damage(rig):
    """Crumble parts per stage (each stage reads at a glance)."""
    for j in ("notch", "sparks1", "fire1", "scorch", "darkwin", "breach", "fire2", "stump", "cable", "tipfallen"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)
    # 1: a chunk bitten out of the upper team band, sparking wires
    x, y, z = front(Z0 + 146, -7.0, push=1.0)
    g = Geo().slab(_jagged(x, z, 19.0, 20.0, seed=1), y, 2.2)
    rig.part("notch", g, HULL_LT, outline=0.6)
    g = Geo().slab(_jagged(x + 0.5, z - 0.5, 13.5, 15.0, seed=2), y - 1.4, 1.0)
    rig.part("notch", g, HOLE, outline=0, highlight=False)
    g = Geo()
    g.capsule((x - 2.0, y - 2.4, z + 3.0), (x + 4.0, y - 3.4, z - 6.0), 0.9)
    g.capsule((x + 2.0, y - 2.4, z + 1.0), (x - 3.0, y - 3.6, z - 8.0), 0.9)
    rig.part("notch", g, K.STAR_TRIM, finish="metal", outline=0.4)
    g = Geo().star((x + 5.4, y - 4.0, z - 9.0), 7.0, 2.4, 1.0, points=5)
    rig.part("sparks1", g, glow=K.MINT_CORE, outline=0.6, outline_hex=K.MINT)
    # 2: plasma fire out of the gap, soot, the bridge windows and viewports dark
    plasma(rig, "fire1", [(x, y - 3.0, z - 8.0, 1.5)])
    g = Geo()
    g.slab(_jagged(x + 2.0, z + 17.0, 8.0, 9.0, seed=3, amp=0.35), y + 0.4, 0.8)
    xx, yy, zz = front(Z0 + 70, 14.0, push=0.8)
    g.slab(_jagged(xx, zz + 8.0, 9.0, 7.0, seed=4, amp=0.3), yy, 0.8)
    rig.part("scorch", g, "#2C2440", outline=0, highlight=False)
    g = Geo()
    for z, a0, a1, la in WINDOW_STRIPS:
        KD.sector_panel(g, SP, radius_at, math.radians(la - 5.0), math.radians(la + 5.0), z - 3.7, z + 3.7, relief=3.2,
                        depth=0.5, squash=0.8)
    rig.part("darkwin", g, "#2A2140", outline=0, highlight=False)
    # 3: a breach at the foot with a cable hanging out and fire, the nose snapped to a burning stump
    bx, by, bz = front(Z0 + 52, 18.0, push=1.0)
    g = Geo().slab(_jagged(bx, bz, 17.0, 19.0, seed=5, amp=0.3), by, 2.4)
    rig.part("breach", g, HULL_LT, outline=0.6)
    g = Geo().slab(_jagged(bx, bz - 1.0, 12.0, 14.0, seed=6, amp=0.3), by - 1.4, 1.0)
    rig.part("breach", g, HOLE, outline=0, highlight=False)
    g = Geo()
    g.capsule((bx - 4.0, by - 3.0, bz + 6.0), (bx + 6.0, by - 7.0, bz - 10.0), 1.6)
    g.capsule((bx + 6.0, by - 7.0, bz - 10.0), (bx + 10.0, by - 8.0, bz - 22.0), 1.4)
    rig.part("cable", g, SEAM, outline=0.5)
    g = Geo().star((bx + 10.0, by - 9.5, bz - 23.0), 4.0, 1.5, 1.0, points=5)
    rig.part("cable", g, glow=K.MINT_CORE, outline=0.6, outline_hex=K.MINT)
    plasma(rig, "fire2", [(bx - 4.0, by - 4.0, bz - 12.0, 1.5)])
    zt = Z0 + 206.0
    rt = radius_at(zt) + 0.5
    pts = []
    for k in range(9):
        a = math.radians(-160 + 140 * k / 8)
        pts.append((SP[0] + rt * math.cos(a), zt + (6.0 if k % 2 else -3.0)))
    g = Geo().slab([(SP[0] - rt, zt - 8.0)] + pts + [(SP[0] + rt, zt - 8.0)], SP[1] - rt * 0.8 + 3.0, 3.0)
    rig.part("stump", g, ARMOR_LT, outline=0.6)
    plasma(rig, "stump", [(SP[0] + 2.0, SP[1] - rt * 0.8 - 1.0, zt - 2.0, 1.5)])
    g = Geo().lathe([(0, 0), (22, 0), (18, 22), (9, 46), (0, 60)], (-20.0, -60.0, 12.0), (-78.0, -64.0, 20.0), segs=20)
    rig.part("tipfallen", g, ARMOR_LT, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().sphere((-80.0, -64.0, 20.5), 5.0, cuts=3)
    rig.part("tipfallen", g, "#6B6A80", finish="gloss", outline=0.6)


# hull, armour and glass tones (wave D): the hull's three violet groups (lit, mid, shadow; two close tones each), the
# joints' core a step darker; the star-white armour in three groups
HULL_T = (("#5B4B82", "#55467B"), ("#4A3C6C", "#463866"), ("#3A2E58", "#372B53"))
HULL_CORE = "#2E2448"
ARM_T = (("#DAD5EA", "#D3CEE4"), ("#C3BDD6", "#BEB8D1"), ("#A7A1BE", "#A19BB8"))
ARM_CORE = "#8E88A6"
GLASS = "#241D36"            # dark glass (cel-shaded): ports, the canopy
GLASS_SKY = "#4E4670"
PORT_LIT = "#DDF7EC"         # a lit port (life aboard, in the age's one light colour: a mint white)
BOXES = [(mx - 45, mx + 45, my - 4, my + 75) for mx, my in ((-6, 46), (-50, 112), (-8, 178), (-56, 246))]


def in_box(p):
    sx, sy = project(p, BASE_YAW)
    return any(x0 <= sx <= x1 and y0 <= sy <= y1 for x0, x1, y0, y1 in BOXES)


def _tone(groups):
    def tone(p, u, v, row, col, rnd):
        t = groups[KD.turned_group(u, v)]
        return t[0] if in_box(p) else t[rnd.random() < 0.4]
    return tone


# the window strips: (z, a0, a1, the lit pane's angle) in char degrees, on the two team bands' left
WINDOW_STRIPS = ((Z0 + 63, -154.0, -112.0, -143.0), (Z0 + 144, -150.0, -110.0, -121.0))


def _bays(rig):
    """Job 3 (REVIEW job 7, S2-2): the value anchor and tertiary detail between the turret boxes, each checked outside
    them: a cargo bay on the lower armour band's left between two legs (a star-white frame round a dark recess with
    two ribs and a lit sill: the base's darkest shape), and a row of three service hatches on the middle armour band's
    left (dark, each in a frame with a lit sill)."""
    fr, dark, sill, rib = Geo(), Geo(), Geo(), Geo()

    def sec(g, a0, a1, z0, z1, relief, depth=0.6):
        KD.sector_panel(g, SP, radius_at, math.radians(a0), math.radians(a1), z0, z1, relief=relief, depth=depth,
                        squash=0.8)
    a0, a1, z0, z1 = -118.0, -96.0, Z0 + 9.0, Z0 + 25.0
    for a in (a0, a1, (a0 + a1) / 2):
        for z in (z0, z1):
            assert not in_box(on_hull(a, z, 2.0))
    sec(fr, a0, a1, z0, z1, 2.4, 1.0)
    sec(dark, a0 + 2.4, a1 - 2.4, z0 + 2.4, z1 - 2.0, 2.9)
    sec(sill, a0 + 1.6, a1 - 1.6, z0 + 1.0, z0 + 2.6, 3.0)
    for a in (a0 + 8.0, a1 - 8.0):
        sec(rib, a - 0.7, a + 0.7, z0 + 2.6, z1 - 2.0, 3.1, 0.4)
    for a in (-140.0, -128.0, -116.0):
        z = Z0 + 107.0
        assert not in_box(on_hull(a, z, 2.0))
        sec(fr, a - 4.2, a + 4.2, z - 4.2, z + 4.2, 2.6, 1.0)
        sec(dark, a - 3.0, a + 3.0, z - 2.8, z + 2.8, 3.1)
        sec(sill, a - 3.6, a + 3.6, z - 4.2, z - 3.0, 3.2)
    rig.part("body", fr, ARM_T[0][0], finish="gloss", outline=0.4, outline_hex=K.STAR_TRIM)
    rig.part("body", dark, HOLE, outline=0, highlight=False)
    rig.part("body", sill, ARM_T[0][1], outline=0, highlight=False)
    rig.part("body", rib, HULL_T[2][0], outline=0, highlight=False)


def build(rig, M):
    for j, pos in (("tip", (SP[0], SP[1], Z0 + 210)), ("fin", (SP[0] - 44, SP[1], 70)), ("leg", (0, 0, 0)),
                   ("strut", (0, 0, 0))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3", "legbroken"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)

    # the engine skirt under the hull (its glow is gone: a dark nozzle ring)
    g = Geo()
    cyl(g, (SP[0], SP[1], 2), (SP[0], SP[1], 6), 38, 42, bevel=0.6, segs=40, squash=(1.0, 0.72))
    rig.part("body", g, K.VOID_DK)
    g = Geo()
    cyl(g, (SP[0], SP[1], 5), (SP[0], SP[1], Z0 + 2), 40, 44, bevel=1.0, segs=40, squash=(1.0, 0.72))
    rig.part("body", g, SEAM, finish="gloss")

    # the hull: a dark core clad in panels (the joints show the core: soft value steps)
    g = Geo().lathe(PROFILE, (SP[0], SP[1], Z0), (SP[0], SP[1], Z0 + 218), segs=40, squash=(1.0, 0.8))
    rig.part("body", g, HULL_CORE, finish="gloss")
    hull_rows = [(Z0 + 30, Z0 + 40, list(range(-212, 61, 46))), (Z0 + 86, Z0 + 100, list(range(-200, 61, 44))),
                 (Z0 + 114, Z0 + 126, list(range(-226, 46, 46))), (Z0 + 162, Z0 + 186, list(range(-206, 64, 45)))]
    panels = KD.lathe_panels(rig, "body", SP, radius_at, hull_rows, _tone(HULL_T), relief=0.5, squash=0.8, seed=7)
    # the star-white armour bands, in panels
    arm_rows = [(Z0 + 4, Z0 + 30, list(range(-210, 61, 45))), (Z0 + 100, Z0 + 114, list(range(-224, 47, 45))),
                (Z0 + 186, Z0 + 204, list(range(-200, 60, 52)))]
    arm = KD.lathe_panels(rig, "body", SP, lambda z: radius_at(z) + 1.4, arm_rows, _tone(ARM_T), relief=0.6,
                          squash=0.8, seed=9)
    g = Geo()
    for z0, z1, _ in arm_rows:
        g.lathe([(radius_at(z0) + 1.0, 0), (radius_at((z0 + z1) / 2) + 1.4, (z1 - z0) / 2), (radius_at(z1) + 1.0, z1 - z0)],
                (SP[0], SP[1], z0), (SP[0], SP[1], z1), segs=40, squash=(1.0, 0.8))
    rig.part("body", g, ARM_CORE)
    # (plain cel panels, as on the Spire: lifted, each panel caught its own lit top and dark foot and the armour read
    # as rows of tiles; look-dev run r2)
    KD.give(rig, "body", panels, highlight=False, finish="gloss")
    KD.give(rig, "body", arm, highlight=False, finish="gloss")
    # team hull bands (the big team areas), each with a team-dark stripe at its middle (two tones)
    # (each band 4 lu short of the shipped height: with the bead rows gone the bands showed 2.4 points more team than
    # shipped, and the skins' contract holds each skin model to at least the standard base's body team share minus 3)
    for z0, z1 in ((Z0 + 42, Z0 + 84), (Z0 + 128, Z0 + 160)):
        g = Geo().lathe([(radius_at(z0) + 1.0, 0), (radius_at((z0 + z1) / 2) + 1.6, (z1 - z0) / 2),
                         (radius_at(z1) + 1.0, z1 - z0)], (SP[0], SP[1], z0), (SP[0], SP[1], z1), segs=40,
                        squash=(1.0, 0.8))
        rig.part("body", g, team=True)
        zm = (z0 + z1) / 2
        g = Geo()
        cyl(g, (SP[0], SP[1], zm - 2.6), (SP[0], SP[1], zm + 2.6), radius_at(zm) + 2.0, bevel=0.4, segs=40,
            squash=(1.0, 0.8))
        look.team_part(rig, "body", g, outline=0)
    # violet trim rings
    for z in (Z0 + 38, Z0 + 88, Z0 + 122, Z0 + 164):
        g = Geo()
        cyl(g, (SP[0], SP[1], z - 1.2), (SP[0], SP[1], z + 1.2), radius_at(z) + 2.4, bevel=0.3, segs=40,
            squash=(1.0, 0.8))
        rig.part("body", g, K.VIOLET, finish="gloss")
    # the bridge canopy: a dark glass band on the hull's left front (the sky on its upper half), in a star-white frame
    zc = Z0 + 177
    fr, gl, sky = Geo(), Geo(), Geo()
    KD.sector_panel(fr, SP, radius_at, math.radians(-158), math.radians(-96), zc - 7.0, zc + 7.0, relief=0.9, depth=1.0,
                    squash=0.8)
    KD.sector_panel(gl, SP, radius_at, math.radians(-154), math.radians(-100), zc - 5.0, zc + 1.0, relief=1.3,
                    depth=0.6, squash=0.8)
    KD.sector_panel(sky, SP, radius_at, math.radians(-154), math.radians(-100), zc + 1.0, zc + 5.0, relief=1.3,
                    depth=0.6, squash=0.8)
    rig.part("body", fr, ARM_T[1][0], finish="gloss", outline=0.4)
    rig.part("body", gl, GLASS, finish="gloss", outline=0)
    rig.part("body", sky, GLASS_SKY, finish="gloss", outline=0)
    # window strips on the two team bands' left (outside the turret boxes): a star-white frame round dark glass with
    # the sky on its upper half, mullions, one lit pane each (life aboard); one round port on the armour band between
    # them (round ports in pairs read as eyes; look-dev r5)
    fr, gl, sky, lt, mul = Geo(), Geo(), Geo(), Geo(), Geo()
    for z, a0, a1, la in WINDOW_STRIPS:
        KD.sector_panel(fr, SP, radius_at, math.radians(a0), math.radians(a1), z - 5.0, z + 5.0, relief=2.0, depth=1.0,
                        squash=0.8)
        KD.sector_panel(gl, SP, radius_at, math.radians(a0 + 2.5), math.radians(a1 - 2.5), z - 3.4, z + 0.4, relief=2.6,
                        depth=0.6, squash=0.8)
        KD.sector_panel(sky, SP, radius_at, math.radians(a0 + 2.5), math.radians(a1 - 2.5), z + 0.4, z + 3.4, relief=2.6,
                        depth=0.6, squash=0.8)
        KD.sector_panel(lt, SP, radius_at, math.radians(la - 4.5), math.radians(la + 4.5), z - 3.4, z + 3.4, relief=2.8,
                        depth=0.5, squash=0.8)
        for a in range(int(a0) + 11, int(a1) - 4, 11):
            KD.sector_panel(mul, SP, radius_at, math.radians(a - 0.9), math.radians(a + 0.9), z - 3.6, z + 3.6, relief=3.0,
                            depth=0.4, squash=0.8)
    rig.part("body", fr, ARM_T[0][0], finish="gloss", outline=0.4, outline_hex=K.STAR_TRIM)
    rig.part("body", gl, GLASS, finish="gloss", outline=0)
    rig.part("body", sky, GLASS_SKY, finish="gloss", outline=0)
    rig.part("body", lt, glow=PORT_LIT, outline=0)
    rig.part("body", mul, ARM_T[1][0], outline=0, highlight=False)
    bez, port, glint = Geo(), Geo(), Geo()
    p = on_hull(-124, Z0 + 94, 0.9)
    bez.blob(p, (5.4, 1.5, 5.4), p=2.4, rot=(0, 0, -124 + 90))
    port.blob(on_hull(-124, Z0 + 94, 1.9), (3.7, 0.9, 3.7), p=2.4, rot=(0, 0, -124 + 90))
    glint.blob(on_hull(-121, Z0 + 95.6, 2.6), (1.2, 0.5, 1.0), p=2.0, rot=(0, 0, -124 + 90))
    rig.part("body", bez, ARM_T[0][0], finish="gloss", outline=0.5, outline_hex=K.STAR_TRIM)
    rig.part("body", port, GLASS, finish="gloss", outline=0)
    rig.part("body", glint, GLASS_SKY, highlight=False, outline=0)
    _bays(rig)
    # small mint lamps where the code's hull lights glow (60, 140, 204)
    for z, r in ((60, 2.4), (140, 2.2), (204, 2.0)):
        KD.lamp(rig, "body", (SP[0], SP[1] - radius_at(z) * 0.8 - 3.4, z), r=r)

    # nose cone (falls in stage 3): star white in two tones (its shadow half a lathe sector), a violet collar, a lit
    # cockpit pane where the code's light glows, the beacon a small mint lamp at the tip
    g = Geo().lathe([(0, 0), (24, 0), (19, 24), (10, 50), (0, 66)], (SP[0], SP[1], Z0 + 208),
                    (SP[0], SP[1], Z0 + 274), segs=32, squash=(1.0, 0.8))
    rig.part("tip", g, ARM_T[0][0], finish="gloss", outline_hex=K.STAR_TRIM)
    nose_r = lambda z: max(0.5, 24.0 - 5.0 * (z - Z0 - 208) / 24 if z <= Z0 + 232 else 19.0 - 9.0 * (z - Z0 - 232) / 26 if z <= Z0 + 258 else 10.0 - 10.0 * (z - Z0 - 258) / 16)  # noqa: E731
    g = KD.sector_panel(Geo(), SP, nose_r, math.radians(-40), math.radians(60), Z0 + 209.0, Z0 + 268.0, relief=0.25,
                        depth=1.0, nz=6, squash=0.8)
    rig.part("tip", g, ARM_T[2][0], outline=0, highlight=False)
    g = Geo()
    cyl(g, (SP[0], SP[1], Z0 + 222), (SP[0], SP[1], Z0 + 225), 21.4, bevel=0.4, segs=32, squash=(1.0, 0.8))
    rig.part("tip", g, K.VIOLET, finish="gloss")
    g = Geo()
    cyl(g, (SP[0], SP[1], Z0 + 213), (SP[0], SP[1], Z0 + 216.5), 24.2, bevel=0.3, segs=32, squash=(1.0, 0.8))
    rig.part("tip", g, K.VIOLET_DK, finish="gloss", outline=0.4)
    # the bridge visor: a dark glass band across the nose's front (the sky on its upper half; an oval pane read as an
    # eye), one short lit strip in it where the code's light glows
    vis, vsky, vlit = Geo(), Geo(), Geo()
    KD.sector_panel(vis, SP, nose_r, math.radians(-150), math.radians(-36), Z0 + 236.0, Z0 + 240.0, relief=0.9,
                    depth=0.8, squash=0.8)
    KD.sector_panel(vsky, SP, nose_r, math.radians(-150), math.radians(-36), Z0 + 240.0, Z0 + 243.4, relief=0.9,
                    depth=0.8, squash=0.8)
    KD.sector_panel(vlit, SP, nose_r, math.radians(-104), math.radians(-80), Z0 + 237.0, Z0 + 239.4, relief=1.3,
                    depth=0.5, squash=0.8)
    rig.part("tip", vis, GLASS, finish="gloss", outline=0.4, outline_hex=SEAM)
    rig.part("tip", vsky, GLASS_SKY, finish="gloss", outline=0)
    rig.part("tip", vlit, glow=PORT_LIT, outline=0)
    # the beacon on a short mast over the nose (the shipped halo set the base's height band, which the skin models'
    # contract measures against: the mast keeps it without the glow)
    g = Geo().capsule((SP[0], SP[1], Z0 + 270), (SP[0], SP[1], Z0 + 281), 1.1, 0.8)
    rig.part("tip", g, K.STAR_TRIM, finish="metal", outline=0.4)
    KD.lamp(rig, "tip", (SP[0], SP[1] - 1.2, Z0 + 282.4), r=2.4, normal=(0, -1, 0.5))

    # fins: a back fin (lost at stage 1) and a front fin, star-white leading edges and team tips
    g = Geo().slab([(SP[0] - 44, 20), (SP[0] - 78, 12), (SP[0] - 62, 70), (SP[0] - 46, 120)], SP[1] + 2, 6)
    rig.part("fin", g, HULL_T[0][0], finish="gloss")
    g = Geo().slab([(SP[0] - 62, 70), (SP[0] - 66, 66), (SP[0] - 50, 118), (SP[0] - 46, 120)], SP[1] + 1.4, 6.8)
    rig.part("fin", g, ARM_T[1][0], finish="gloss", outline=0.4)
    g = Geo().slab([(SP[0] - 72, 12), (SP[0] - 80, 12), (SP[0] - 72, 36)], SP[1] + 2, 6.6)
    rig.part("fin", g, team=True, outline=0.6)
    g = Geo().slab([(SP[0] + 44, 26), (SP[0] + 66, 16), (SP[0] + 54, 70), (SP[0] + 45, 106)], SP[1] + 10, 6)
    rig.part("body", g, HULL_T[2][0], finish="gloss")
    g = Geo().slab([(SP[0] + 54, 70), (SP[0] + 58, 66), (SP[0] + 49, 104), (SP[0] + 45, 106)], SP[1] + 9.4, 6.8)
    rig.part("body", g, ARM_T[2][0], finish="gloss", outline=0.4)

    # landing ring on four legs (its glow is gone: a dark skid ring under it)
    g = Geo()
    for a in range(0, 360, 10):
        a0, a1 = math.radians(a), math.radians(a + 10)
        g.capsule((SP[0] + 62 * math.cos(a0), SP[1] + 62 * math.sin(a0) * 0.72, 22),
                  (SP[0] + 62 * math.cos(a1), SP[1] + 62 * math.sin(a1) * 0.72, 22), 3.2, segs=10, rings=2)
    rig.part("body", g, ARM_T[1][0], finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo()
    for a in range(0, 360, 10):
        a0, a1 = math.radians(a), math.radians(a + 10)
        g.capsule((SP[0] + 62 * math.cos(a0), SP[1] - 1.2 + 62 * math.sin(a0) * 0.72, 18.6),
                  (SP[0] + 62 * math.cos(a1), SP[1] - 1.2 + 62 * math.sin(a1) * 0.72, 18.6), 1.2, segs=8, rings=2)
    rig.part("body", g, K.VOID_DK, outline=0)
    for i, a in enumerate((-135, -45, 45, 135)):
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)) * 0.72
        top = (SP[0] + 44 * c, SP[1] + 44 * s_, 40)
        foot = (SP[0] + 74 * c, SP[1] + 74 * s_, 3)
        joint = "leg" if i == 1 else "body"
        g = Geo().capsule(top, foot, 3.4, 2.6)
        rig.part(joint, g, HULL_T[1][0], finish="metal")
        g = Geo()
        cyl(g, (foot[0], foot[1], 0), (foot[0], foot[1], 4), 7.0, 6.0, bevel=0.8, segs=16, squash=(1.0, 0.72))
        rig.part(joint, g, ARM_T[1][0], finish="gloss", outline_hex=K.STAR_TRIM)
    c, s_ = math.cos(math.radians(-45)), math.sin(math.radians(-45)) * 0.72
    g = Geo().capsule((SP[0] + 50 * c, SP[1] + 50 * s_ - 6, 4), (SP[0] + 84 * c, SP[1] + 84 * s_ - 6, 3), 3.4, 2.6)
    rig.part("legbroken", g, HULL_T[1][0], finish="metal")

    # boarding ramp (star-white edge rails in place of mint edge lights) and the lit team doorway (the gate; the code's
    # gate light glows from its open hatch)
    g = Geo().slab([(-64, 0), (-64, 14), (-4, 1.6), (-4, 0)], -30, 24)
    rig.part("body", g, K.VIOLET_DK, finish="gloss")
    g = Geo()
    for yy in (-42.5, -17.5):
        g.capsule((-64, yy, 14.8), (-4, yy, 2.4), 1.1, segs=8, rings=2)
    rig.part("body", g, ARM_T[1][0], finish="gloss", outline=0.4)
    door = on_hull(-62, Z0 + 18, 0.0)
    g = Geo().blob((door[0] + 2, door[1] - 2, Z0 + 16), (15, 5, 17), p=4.0, rot=(0, 0, -28))
    rig.part("body", g, ARM_T[0][0], finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((door[0] + 3.2, door[1] - 4.4, Z0 + 15), (11, 4, 13.5), p=4.0, rot=(0, 0, -28))
    rig.part("body", g, team=True)
    g = Geo().blob((door[0] + 3.4, door[1] - 4.9, Z0 + 25.0), (11.2, 4.1, 2.0), p=4.0, rot=(0, 0, -28))
    look.team_part(rig, "body", g, outline=0)
    # (job 3: the open hatch a dark opening, in place of a mint glow slab: the code's gate light glows in it)
    g = Geo().blob((door[0] + 4.2, door[1] - 6.8, Z0 + 13), (7, 3, 9.5), p=4.0, rot=(0, 0, -28))
    rig.part("body", g, HOLE, outline=0, highlight=False)

    # hover decks at the mounts (a star-white deck, a team rim, a dark skirt), on struts back into the hull
    for i, (x, y, z) in enumerate(M):
        r = radius_at(z - 20)
        anchor = (SP[0] + r * 0.6, SP[1] - r * 0.55, z - 22)
        if i == 0:
            anchor = (x - 4, y + 12, 24)   # down onto the landing ring
        _deck(rig, "strut" if i == 2 else "body", (x, y, z), anchor)

    chipped_cracks(rig, "crack1", [[on_hull(-100, 150, 2), on_hull(-94, 140, 2), on_hull(-100, 128, 2)],
                                   [on_hull(-70, 200, 2), on_hull(-64, 192, 2)]], CRACK, ARMOR_LT, w=1.8)
    chipped_cracks(rig, "crack2", [[on_hull(-116, 76, 2), on_hull(-110, 66, 2), on_hull(-116, 54, 2)],
                                   [on_hull(-60, 120, 2), on_hull(-54, 110, 2)]], CRACK, ARMOR_LT, w=1.8)
    chipped_cracks(rig, "crack3", [[on_hull(-90, 212, 2), on_hull(-84, 204, 2), on_hull(-90, 194, 2)],
                                   [on_hull(-130, 110, 2), on_hull(-124, 100, 2)]], CRACK, ARMOR_LT, w=1.8)
    rubble(rig, "rubble1", [(-162, -40), (-138, -50)], HULL_LT, seed=3)
    rubble(rig, "rubble2", [(-98, -58), (-70, -60)], ARMOR, seed=13)
    rubble(rig, "rubble3", [(-150, -60), (-120, -62), (16, -56)], HULL_LT, seed=23, size=1.2)

    _damage(rig)

    flag(rig, "root", "flagA", (SP[0] - 26, SP[1] + 6, Z0 + 266), length=30, height=16, pole=Z0 + 190,
         pole_color=K.STAR_TRIM, finial=K.STAR_TRIM)
    flag(rig, "root", "flagB", (-156, 34, 140), length=24, height=14, pole=14, pole_color=K.STAR_TRIM, finial=K.STAR_TRIM)

    # Treasury: the star forge
    g = Geo()
    for k, x in enumerate((-162, -152, -142)):
        cyl(g, (x, -58, 0), (x, -58, 18 - k * 2), 4.2, bevel=0.8)
    rig.part("treasury1", g, HULL_LT, finish="gloss")
    g = Geo()
    for k, x in enumerate((-162, -152, -142)):
        cyl(g, (x, -62.4, 4), (x, -62.4, 14 - k * 2), 1.4, bevel=0.3)
    rig.part("treasury1", g, glow=K.MINT, outline=0)
    g = Geo()
    box(g, (-128, -62, 5), (9, 7, 5), p=5, taper=(1.0, 0.8))
    box(g, (-128, -62, 12), (12, 6, 2.6), p=5)
    rig.part("treasury2", g, K.STAR_TRIM, finish="metal")
    g = Geo().lathe([(0, 0), (3.4, 3), (3.0, 10), (0, 15)], (-128, -62, 14), (-127, -62, 29), segs=6)
    rig.part("treasury2", g, glow=K.VIOLET_GLOW, outline=0.8, outline_hex=K.VIOLET)
    g = Geo()
    for i in range(24):
        a0, a1 = 2 * math.pi * i / 24, 2 * math.pi * (i + 1) / 24
        g.capsule((-102 + 11 * math.cos(a0), -64, 14 + 11 * math.sin(a0)),
                  (-102 + 11 * math.cos(a1), -64, 14 + 11 * math.sin(a1)), 1.8, segs=8, rings=2)
    g.capsule((-110, -64, 0), (-106, -64, 6), 2.0).capsule((-94, -64, 0), (-98, -64, 6), 2.0)
    rig.part("treasury3", g, ARMOR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().star((-102, -66, 14), 7.0, 3.0, 2.4, points=5)
    rig.part("treasury3", g, glow="#FFF6D8", outline=0.8, outline_hex=K.MINT)


def _deck(rig, joint, m, anchor):
    """A hover deck whose top is exactly at the mount point m: a star-white deck (calm: one mid tone), a team rim, a
    dark skirt (no glow), and a strut back to `anchor`."""
    x, y, z = m
    rx, t = 24.0, 5.0
    g = Geo()
    cyl(g, (x - 1, y + 4, z - t), (x - 1, y + 4, z), rx, rx + 1.5, bevel=1.2, segs=32, squash=(1.0, 0.72))
    rig.part(joint, g, ARM_T[1][1], finish="gloss")
    g = Geo()
    cyl(g, (x - 1, y + 4, z - t - 1.2), (x - 1, y + 4, z - t + 1.6), rx + 0.4, rx + 1.0, bevel=0.5, segs=32,
        squash=(1.0, 0.72))
    rig.part(joint, g, team=True, outline=0.3)
    g = Geo()
    cyl(g, (x - 1, y + 4, z - t - 4.2), (x - 1, y + 4, z - t - 1.0), rx * 0.74, rx * 0.8, bevel=0.5, segs=32,
        squash=(1.0, 0.72))
    rig.part(joint, g, K.VOID_DK)
    g = Geo().capsule((x - rx * 0.4, y + 8, z - t - 2), anchor, 2.6, 1.8)
    rig.part(joint, g, HULL_T[1][0], finish="metal", outline=0.6)


def crumble(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "fin": {"hide": True}, "rubble1": {"show": True},
                     "notch": {"show": True}, "sparks1": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "leg": {"hide": True},
                     "legbroken": {"show": True}, "fire1": {"show": True}, "scorch": {"show": True},
                     "darkwin": {"show": True}, "sparks1": {"hide": True}, "tip": {"r": 12.0, "x": -4.0, "z": -6.0}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "tip": {"hide": True},
                     "breach": {"show": True}, "cable": {"show": True}, "fire2": {"show": True},
                     "stump": {"show": True}, "tipfallen": {"show": True}})
    return pose


MODULE = base_module(
    "cosmic", "Star Ark", height=330, width=180, canvas=(470, 740), feet=(360, 690),
    build=build, crumble=crumble, mount_depth=DEPTHS,
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((-40, -46, 30), 3, 30), ((SP[0], SP[1] - 40, 60), 3, 30), ((SP[0], SP[1] - 34, 140), 2, 24),
            ((SP[0], SP[1] - 26, 204), 1, 20), ((SP[0], SP[1] - 20, Z0 + 274), 2, 22),
            ((SP[0] - 2, SP[1] - 20, Z0 + 240), 2, 18)],
    smoke=[((SP[0], SP[1], 236), 2), ((SP[0] - 20, -10, 90), 3), ((-40, -20, 30), 3)],
    horn=(-110, 350), yaw=BASE_YAW,
)

# world wave D (the detail standard; look_world.opt_in): the hull and armour panels, the bands and the ring take no
# material kind (large surfaces: at 1.025 px/lu drawn 1.79x a fine breakup turns to grain; their material is the
# panels' tone groups and joints), the legs and the struts take metal; a lit top and a dark underside on every form
COS_BASE_KINDS = {HULL_T[1][0]: "iron", K.STAR_TRIM: "iron", GLASS: "glass", GLASS_SKY: "glass"}
LW.opt_in(MODULE, COS_BASE_KINDS, highlight=2.0,
          shade=dict(KWA.SHADE_WORLD, top=0.24, core=0.40, core_width=0.34, shadow=0.76))
