"""Future Age base: the Spire (DESIGN A11 Bases).

A tall spire of engineered ceramic on a charcoal plinth, ringed by structural collars, with team panels, a reactor
beacon at the gate and cantilevered service decks on struts for the turret mounts (common.BASE_MOUNTS). Team colour:
the panels, the beacon's collar, the decks' rims and the flags. Crumble: cracked panels and a lost fin (75%), a broken
strut and rubble (50%), the tip knocked askew and the top flag gone (25%); crumble stages that read at a glance (see
`_damage`: a bitten chunk with sparking wires, then a plasma fire with dark windows and a dead collar lamp, then a
breach with a hanging cable and the tip snapped to a burning stump). Treasury: energy cells (1), hexagonal data cores
(2), a data vault cube (3).

World wave D (the detail standard; look_world.opt_in at the end), with waves A-C's lessons from the start and the
AI-tells rules (T-R5: no decorative glow):
- the spire is clad in ceramic panels (kit_wd.lathe_panels) whose joints are soft value steps (the core shows in the
  gaps), in place of charcoal seam lines and mint light strips; the panels carry a painted turned form lit from the
  upper left (tone groups about 20 levels apart: a lit side, a mid front, a shadow side), so the cone reads round at
  game scale and the face has a lit side and a shadow side;
- the three mint glow rings are charcoal collars with a lit upper bevel; the code's base lights (meta lightsLu, one
  per collar and one at the gate) now come from small mint lamps on the collars and a reactor beacon at the gate: a
  light only where the fiction needs one, in one colour family (the runtime tints them mint);
- the team panels follow the cone (team panels in two tones, a team-dark header, the pale hex 9 lu across);
- the turret boxes (45 lu to either side of a mount, 75 lu up) are calm, not plain: the panels' own tones at low
  contrast, no windows, emblems or lamps there; the windows, the emblems and the lit side sit outside them, on the
  spire's left;
- the plinth in two charcoal steps under a lit ceramic coping (a dark mass with a lit top edge), pale hazard chevrons
  at the gate apron; the hover discs' glow rings are dark thruster skirts under ceramic decks;
- the gate on the lowest drum's front (a charcoal frame round two ceramic leaves, a team-dark lintel under a team
  strip, two steps) and a service riser up the left front (two gunmetal pipes in charcoal brackets): secondary shapes
  that read at game scale where the clean ceramic read as one material (look-dev r3).
"""
import math

from ageborn_art import face as F
from ageborn_art.geometry import Geo

from world import kit_wa as KWA
from world import kit_wd as KD
from world import look_world as LW
from world.common import BASE_YAW, base_module, box, chipped_cracks, cyl, flag, place, rubble

CHARCOAL = KD.CHAR
CHAR_LT = KD.CHAR_LT
WHITE = "#BFC4CB"        # the rubble and the fallen pieces (the panels' mid ceramic)
WHITE_LT = "#CED3D9"
TRIM = "#8E97A4"
MINT = "#3AF0B4"
MINT_CORE = "#D6FFF1"
CRACK = "#2A2E36"

DEPTHS = [-40, -24, -40, -24]
SP = (-92.0, 26.0)
PROFILE = [(0, 0), (42, 0), (40, 40), (32, 110), (24, 170), (17, 226), (0, 226)]   # (radius, height above 16)
COLLARS = (56, 128, 196)
PANEL_HL = False         # plain cel panels: with the lifts each panel caught a lit top and a dark foot (tiles)
# the turret boxes on the screen (lu from the feet, y up): 45 lu to either side of a mount and 75 lu up
BOXES = [(mx - 45, mx + 45, my - 4, my + 75) for mx, my in ((-6, 46), (-50, 112), (-8, 178), (-56, 246))]


def radius_at(z):
    h = z - 16
    for (r0, z0), (r1, z1) in zip(PROFILE[1:], PROFILE[2:]):
        if z0 <= h <= z1 and z1 > z0:
            return r0 + (r1 - r0) * (h - z0) / (z1 - z0)
    return 17


def in_box(p):
    """A character-space point whose screen position lies in a turret box."""
    from world.common import project
    sx, sy = project(p, BASE_YAW)
    return any(x0 <= sx <= x1 and y0 <= sy <= y1 for x0, x1, y0, y1 in BOXES)


# world wave D, job 3 (REVIEW job 7, S2-2): the cladding a cooler ceramic, its mid and shadow groups a step darker,
# so the spire stands a value step under the pale Future city behind it (it held only on its outlines and collars);
# the lit group stays the bright edge of the turned form. The decks, the beacon and the plinth keep kit_wd's ceramic.
SP_LIT = ("#C6CBD1", "#BFC5CC")
SP_MID = ("#9FA7B2", "#99A1AC")
SP_SH = ("#828C98", "#7C8692")
SP_CORE = "#79828D"
BAY_DARK = "#15181D"     # the recessed bays and hatches: the value anchor and the tertiary detail (job 3)


def spire_tone(p, u, v, row, col, rnd):
    """The panels' painted turned form: lit at the upper left, a mid front, a shadow side, each group in two close
    tones in a seeded order; in a turret box the group's first tone only (calm, not plain)."""
    tones = (SP_LIT, SP_MID, SP_SH)[KD.turned_group(u, v)]
    if in_box(p):
        return tones[0]
    return tones[rnd.random() < 0.4]


# the team panels: one tall panel on each of the two middle drums, on the spire's left front (outside the turret
# boxes): (z0, z1, a0, a1) in char degrees (32 and 30 degrees wide: the skins' contract holds each model's body team
# share to at least the standard base's minus 3 points, and Bio-Dome Arcology's is 6.4)
TEAM_PANELS = [(61.0, 123.0, -112.0, -80.0), (133.0, 191.0, -120.0, -90.0)]


def build(rig, M):
    for j, pos in (("tip", (SP[0], SP[1], 242)), ("fin", (SP[0] - 36, SP[1], 60)), ("strut", (0, 0, 0))):
        rig.joint(j, "body", pos)
    for j in ("crack1", "crack2", "crack3", "rubble1", "rubble2", "rubble3"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)

    # the plinth: two charcoal steps (a dark foot) under a lit ceramic coping (the plinth's one bright edge)
    g = Geo()
    cyl(g, (SP[0], SP[1], 0), (SP[0], SP[1], 9), 72, 71, bevel=1.6, segs=40, squash=(1.0, 0.72))
    rig.part("body", g, KD.CHAR)
    g = Geo()
    cyl(g, (SP[0], SP[1], 8.6), (SP[0], SP[1], 14.6), 69, 67.5, bevel=1.2, segs=40, squash=(1.0, 0.72))
    rig.part("body", g, KD.CHAR_LT)
    g = Geo()
    cyl(g, (SP[0], SP[1], 14.2), (SP[0], SP[1], 17.4), 67.2, 65.2, bevel=0.8, segs=40, squash=(1.0, 0.72))
    rig.part("body", g, KD.CER_MID[0], outline=0.4)
    # the spire: a darker ceramic core (it shows in the panel joints) clad in panels; the tip that can fall
    g = Geo().lathe(PROFILE, (SP[0], SP[1], 16), (SP[0], SP[1], 16 + 226), segs=40)
    rig.part("body", g, SP_CORE)
    rows = [(17.0, 51.0, list(range(-219, 52, 45))), (61.0, 123.0, list(range(-194, 47, 40))),
            (133.0, 191.0, list(range(-226, 50, 46))), (201.0, 238.0, list(range(-210, 31, 60)))]

    def skip(p, ri, ci):
        # the team panels take their place (they are built below as panels of their own)
        for z0, z1, a0, a1 in TEAM_PANELS:
            a = math.degrees(math.atan2(p[1] - SP[1], p[0] - SP[0]))
            if z0 <= p[2] <= z1 and a0 - 8 <= a <= a1 + 8:
                return True
        return False
    panels = KD.lathe_panels(rig, "body", SP, radius_at, rows, spire_tone, skip=skip, seed=5, gap=0.5)
    tp = {}
    for z0, z1, a0, a1 in TEAM_PANELS:
        KD.sector_panel(tp.setdefault("team", Geo()), SP, radius_at, math.radians(a0), math.radians(a1), z0 + 0.3,
                        z1 - 9.0, relief=0.7)
        KD.sector_panel(tp.setdefault("team_dk", Geo()), SP, radius_at, math.radians(a0), math.radians(a1), z1 - 8.6,
                        z1 - 0.3, relief=0.75)
    # the pale hex on each team panel (9 lu across: it reads at game scale), laid on the panel's surface
    face = F.Face(rig, "body", [tp["team"]], yaw_deg=BASE_YAW, lift=1.1)
    hexes = Geo()
    for z0, z1, a0, a1 in TEAM_PANELS:
        am = math.radians((a0 + a1) / 2)
        zc = (z0 + z1 - 9.0) / 2
        r = radius_at(zc)
        KD.hex_ring(face, hexes, KD.face_xz((SP[0] + r * math.cos(am), SP[1] + r * math.sin(am), zc)), s=1.4, w=1.3)
    KD.give(rig, "body", panels, highlight=PANEL_HL)
    KD.give(rig, "body", tp, outline=0.4)
    rig.part("body", hexes, KD.HEX_PALE, highlight=False, outline=0)

    g = Geo().lathe([(0, 0), (17, 0), (11, 40), (4, 76), (0, 84)], (SP[0], SP[1], 240), (SP[0], SP[1], 324), segs=28)
    rig.part("tip", g, SP_LIT[0], finish="gloss")
    # the tip's shadow half (a lathe sector a hair proud: the cone reads turned at the top too)
    tipr = lambda z: max(0.5, (17.0 if z <= 240 else 17.0 - 6.0 * (z - 240) / 40 if z <= 280 else 11.0 - 7.0 * (z - 280) / 36))  # noqa: E731
    g = KD.sector_panel(Geo(), SP, tipr, math.radians(-40), math.radians(60), 241.0, 312.0, relief=0.25, depth=1.0,
                        nz=6)
    rig.part("tip", g, SP_SH[0], outline=0, highlight=False)
    KD.lamp(rig, "tip", (SP[0], SP[1] - 2.6, 314), r=1.7, normal=(0, -1, 0.4))
    # structural collars (in place of the glow rings), each with a small mint lamp where the code's light glows
    for z in COLLARS:
        r = radius_at(z)
        KD.collar(rig, "body", SP, z, r + 2.5, h=10.0)
    for z, r in ((56, 2.4), (128, 2.2), (196, 2.0)):
        KD.lamp(rig, "body", (SP[0], SP[1] - radius_at(z) - 3.6, z), r=r)
    # side fins: ceramic with a charcoal leading edge
    g = Geo().slab([(SP[0] - 36, 16), (SP[0] - 68, 16), (SP[0] - 46, 84), (SP[0] - 32, 116)], SP[1], 5)
    rig.part("fin", g, SP_MID[0])
    g = Geo().slab([(SP[0] - 68, 16), (SP[0] - 62, 16), (SP[0] - 42, 92), (SP[0] - 46, 84)], SP[1] - 0.6, 5.6)
    rig.part("fin", g, KD.CHAR_LT, outline=0.4)
    g = Geo().slab([(SP[0] + 36, 16), (SP[0] + 60, 16), (SP[0] + 42, 74), (SP[0] + 32, 104)], SP[1] + 6, 5)
    rig.part("body", g, SP_SH[0])
    g = Geo().slab([(SP[0] + 60, 16), (SP[0] + 54, 16), (SP[0] + 38, 80), (SP[0] + 42, 74)], SP[1] + 5.4, 5.6)
    rig.part("body", g, KD.CHAR_LT, outline=0.4)

    # the reactor beacon at the gate (the gate's code light glows from its lens): a charcoal pedestal, the team
    # collar, a ceramic dome held by two gunmetal arms, a mint lens on its face
    g = Geo()
    cyl(g, (-30, -34, 0), (-30, -34, 14), 16, 13, bevel=1.2, segs=28)
    rig.part("body", g, KD.CHAR)
    g = Geo()
    cyl(g, (-30, -34, 13), (-30, -34, 17), 13.5, bevel=0.6, segs=28)
    rig.part("body", g, team=True)
    g = Geo()
    cyl(g, (-30, -34, 16.6), (-30, -34, 18.6), 13.0, 12.0, bevel=0.5, segs=28)
    from ageborn_art import look
    look.team_part(rig, "body", g, outline=0)
    g = Geo().blob((-30, -34, 22.0), (10.4, 10.4, 12.0), p=2.0, cuts=5)
    g.clip((-30, -34, 18.0), (0, 0, -1))
    rig.part("body", g, KD.CER_LIT[0], finish="gloss")
    g = KD.sector_panel(Geo(), (-30.0, -34.0), lambda z: max(0.5, math.sqrt(max(0.0, 1 - ((z - 22.0) / 12.0) ** 2)) * 10.4),
                        math.radians(-50), math.radians(70), 18.4, 32.6, relief=0.2, depth=0.8, nz=6)
    rig.part("body", g, KD.CER_SH[0], outline=0, highlight=False)
    g = Geo()
    cyl(g, (-30, -34, 24.6), (-30, -34, 27.6), 10.6, 10.2, bevel=0.4, segs=28)
    rig.part("body", g, KD.CHAR_LT, outline=0.3)
    KD.lamp(rig, "body", (-30, -44.2, 27.0), r=2.6)
    g = Geo()
    for a in (-50, 50):
        g.capsule((-30 + 14 * math.sin(math.radians(a)), -34, 12), (-30 + 12 * math.sin(math.radians(a)), -34, 36), 2.0, 1.2)
    rig.part("body", g, KD.GUNMETAL, finish="metal", outline=0.5)
    # pale hazard chevrons on the plinth's face, left of the beacon (the gate apron): a marking that reads by shape
    apron = Geo()
    cyl(apron, (SP[0], SP[1], 0), (SP[0], SP[1], 9), 72, 71, bevel=1.6, segs=40, squash=(1.0, 0.72))
    af = F.Face(rig, "body", [apron], yaw_deg=BASE_YAW)
    g = KD.chevrons(af, Geo(), KD.face_xz((-62.0, -21.0, 5.0)), n=4, w=3.6, h=5.4, step=6.0, t=1.5)
    rig.part("body", g, KD.HAZARD_LT, highlight=False, outline=0)

    # cantilevered service decks at the mounts (a ceramic deck, a team rim, a dark thruster skirt), on struts back
    # into the spire; calm: they sit under the turrets
    for i, (x, y, z) in enumerate(M):
        r = radius_at(z - 16)
        anchor = (SP[0] + r * 0.6, SP[1] - r * 0.6, z - 22)
        if i == 0:
            anchor = (x - 4, y + 12, 2)   # a pylon down to the plinth
        _deck(rig, "strut" if i == 2 else "body", (x, y, z), anchor)

    chipped_cracks(rig, "crack1", [[(SP[0] - 16, SP[1] - 38, 96), (SP[0] - 10, SP[1] - 38, 86), (SP[0] - 16, SP[1] - 38, 74)],
                                   [(SP[0] + 8, SP[1] - 28, 160), (SP[0] + 13, SP[1] - 28, 150)]], CRACK, WHITE_LT, w=1.8)
    chipped_cracks(rig, "crack2", [[(SP[0] - 24, SP[1] - 40, 44), (SP[0] - 18, SP[1] - 40, 34), (SP[0] - 24, SP[1] - 40, 24)],
                                   [(SP[0] + 16, SP[1] - 32, 110), (SP[0] + 21, SP[1] - 32, 100)]], CRACK, WHITE_LT, w=1.8)
    chipped_cracks(rig, "crack3", [[(SP[0] - 6, SP[1] - 22, 214), (SP[0] - 1, SP[1] - 22, 204), (SP[0] - 6, SP[1] - 22, 192)],
                                   [(SP[0] + 22, SP[1] - 38, 44), (SP[0] + 27, SP[1] - 38, 34)]], CRACK, WHITE_LT, w=1.8)
    _windows(rig)
    _gate(rig)
    _bays(rig)
    _riser(rig)
    _damage(rig)
    rubble(rig, "rubble1", [(-158, -40), (-136, -48)], CHAR_LT, seed=3)
    rubble(rig, "rubble2", [(-96, -54), (-64, -58)], WHITE, seed=13)
    rubble(rig, "rubble3", [(-152, -58), (-120, -60), (18, -56)], CHAR_LT, seed=23, size=1.2)

    flag(rig, "root", "flagA", (SP[0] - 24, SP[1] + 6, 290), length=30, height=16, pole=210, pole_color=TRIM, finial=MINT)
    flag(rig, "root", "flagB", (-150, 34, 140), length=24, height=14, pole=14, pole_color=TRIM, finial=MINT)

    # Treasury: energy cells with mint lenses (1), hexagonal data cores (2), a data vault cube with a status lamp (3)
    g = Geo()
    for k, x in enumerate((-160, -150, -140)):
        cyl(g, (x, -58, 0), (x, -58, 18 - k * 2), 4.2, bevel=0.8)
    rig.part("treasury1", g, CHAR_LT)
    g = Geo()
    for k, x in enumerate((-160, -150, -140)):
        cyl(g, (x, -62.4, 4), (x, -62.4, 14 - k * 2), 1.4, bevel=0.3)
    rig.part("treasury1", g, glow=MINT, outline=0)
    # (job 3: hexagonal data cores in steel with charcoal caps, in place of a magenta crystal cluster)
    g, cap = Geo(), Geo()
    for dx, h, a in ((0, 20, 0), (-6, 14, -10), (6, 16, 12), (-2, 10, -24), (9, 9, 26)):
        p0 = (-134 + dx, -62, 0)
        p1 = (-134 + dx + h * math.sin(math.radians(a)), -62, h * math.cos(math.radians(a)))
        g.lathe([(0, 0), (3.4, 0.2), (3.4, h - 2.0), (0, h - 2.0)], p0, p1, segs=6)
        cap.lathe([(0, h - 2.2), (3.0, h - 2.2), (2.6, h), (0, h)], p0, p1, segs=6)
    rig.part("treasury2", g, KD.STEEL_LT, finish="metal", outline=0.6)
    rig.part("treasury2", cap, KD.CHAR, finish="metal", outline=0.4)
    g = Geo()
    box(g, (-106, -64, 10), (10, 10, 10), p=5, rot=(0, 0, 20))
    rig.part("treasury3", g, CHARCOAL, finish="metal")
    # (job 3: the vault's seam a charcoal band with one status lamp on its face, in place of a glowing seam)
    g = Geo()
    box(g, (-106, -64, 10), (10.6, 10.6, 1.4), p=5, rot=(0, 0, 20))
    rig.part("treasury3", g, KD.CHAR_LT, finish="metal", outline=0.3)
    KD.lamp(rig, "treasury3", (-103.0, -74.2, 14.0), r=1.6)


def _deck(rig, joint, m, anchor):
    """A service deck whose top is exactly at the mount point m: a ceramic deck (calm: one mid tone) on a dark
    thruster skirt, a team rim along its near edge, and a gunmetal strut back to `anchor`."""
    x, y, z = m
    rx, t = 24.0, 5.0
    g = Geo()
    cyl(g, (x - 1, y + 4, z - t), (x - 1, y + 4, z), rx, rx + 1.5, bevel=1.2, segs=32, squash=(1.0, 0.72))
    rig.part(joint, g, KD.CER_SH[0])
    g = Geo()
    cyl(g, (x - 1, y + 4, z - t - 0.8), (x - 1, y + 4, z - t + 1.2), rx + 0.4, rx + 1.0, bevel=0.5, segs=32,
        squash=(1.0, 0.72))
    rig.part(joint, g, team=True, outline=0.3)
    g = Geo()
    cyl(g, (x - 1, y + 4, z - t - 4.2), (x - 1, y + 4, z - t - 1.0), rx * 0.74, rx * 0.8, bevel=0.5, segs=32,
        squash=(1.0, 0.72))
    rig.part(joint, g, KD.CHAR)
    g = Geo().capsule((x - rx * 0.4, y + 8, z - t - 2), anchor, 2.6, 1.8)
    rig.part(joint, g, KD.GUNMETAL, finish="metal", outline=0.6)


# (job 3: the energy fire in the age's one light family, mint; the magenta was the old model's palette and fell as
# magenta bits in the collapse)
PLASMA_OUT = "#1E9C7C"
PLASMA = "#4FE3B9"
PLASMA_CORE = "#DFFFF4"
WIN = "#CFFFF0"
HOLE = "#16181E"


def front(z, dx=0.0, push=1.2):
    """A point on the spire's camera-facing surface at height z (x offset dx from the axis)."""
    r = radius_at(z)
    return (SP[0] + dx, SP[1] - math.sqrt(max(1.0, r * r - dx * dx)) - push, z)


def _jagged(cx, cz, rx, rz, n=11, seed=0, amp=0.28):
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        f = 1.0 + amp * (1 if (k + seed) % 2 else -1) * (0.6 + 0.4 * math.sin(k * 2.3 + seed))
        pts.append((cx + rx * f * math.cos(a), cz + rz * f * math.sin(a)))
    return pts


def plasma(rig, joint, spots):
    """Energy fire: mint teardrop tongues with a pale core (outside the team hue bands)."""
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


# the windows: tall slits in charcoal frames on the spire's left front (outside the turret boxes); three lit (life
# inside), the rest dark glass with the sky's reflection on their upper half; all go dark from stage 2
WINDOWS = [(78, -24.0, True), (78, -6.0, False), (100, -22.0, False), (150, -20.0, True), (172, -17.0, False),
           (210, -9.0, True)]


def _windows(rig):
    g, d, fr, gl, sky = Geo(), Geo(), Geo(), Geo(), Geo()
    for z, dx, lit in WINDOWS:
        x, y, zz = front(z, dx, push=0.6)
        fr.slab([(x - 3.4, zz - 7.0), (x + 3.4, zz - 7.0), (x + 3.4, zz + 7.0), (x - 3.4, zz + 7.0)], y + 0.5, 1.0)
        if lit:
            g.slab([(x - 2.0, zz - 5.5), (x + 2.0, zz - 5.5), (x + 2.0, zz + 5.5), (x - 2.0, zz + 5.5)], y, 1.0)
        else:
            gl.slab([(x - 2.0, zz - 5.5), (x + 2.0, zz - 5.5), (x + 2.0, zz + 0.6), (x - 2.0, zz + 0.6)], y, 1.0)
            sky.slab([(x - 2.0, zz + 0.6), (x + 2.0, zz + 0.6), (x + 2.0, zz + 5.5), (x - 2.0, zz + 5.5)], y, 1.0)
    rig.part("body", fr, KD.CHAR_LT, outline=0, highlight=False)
    rig.part("body", g, glow=WIN, outline=0)
    rig.part("body", gl, KD.GLASS_DK, outline=0, highlight=False)
    rig.part("body", sky, KD.GLASS_SKY, outline=0, highlight=False)
    rig.joint("darkwin", "body", (0, 0, 0), hidden=True)
    for z, dx, lit in WINDOWS:
        if lit:
            x, y, zz = front(z, dx, push=1.2)
            d.slab([(x - 2.3, zz - 5.8), (x + 2.3, zz - 5.8), (x + 2.3, zz + 5.8), (x - 2.3, zz + 5.8)], y, 1.0)
    rig.part("darkwin", d, "#2A2E36", outline=0, highlight=False)


def _gate(rig):
    """The spire's gate on the lowest drum's front (outside the turret boxes): a charcoal frame round an open bay, its
    two ceramic door leaves slid into the frame's sides (job 3: the bay's dark is the base's value anchor; the closed
    leaves were one more pale area), a pale threshold, a team-dark lintel with a team strip over it, two charcoal steps
    on the plinth."""
    from ageborn_art import look
    z0, z1, half = 18.0, 43.0, 9.0
    xl, yl, _ = front(30.0, -12.0 - half, push=0.0)
    xr, yr, _ = front(30.0, -12.0 + half, push=0.0)
    y = min(yl, yr) - 0.8
    xc = (xl + xr) / 2
    fr, lv, lv2, top, tdk = Geo(), Geo(), Geo(), Geo(), Geo()
    fr.slab([(xc - half - 2.2, z0 - 1.0), (xc + half + 2.2, z0 - 1.0), (xc + half + 2.2, z1 + 2.0), (xc - half - 2.2, z1 + 2.0)], y + 0.6, 1.4)
    lv.slab([(xc - half, z0), (xc - half + 2.8, z0), (xc - half + 2.8, z1), (xc - half, z1)], y - 0.3, 1.0)
    lv2.slab([(xc + half - 2.8, z0), (xc + half, z0), (xc + half, z1), (xc + half - 2.8, z1)], y - 0.3, 1.0)
    bay, sill, rib = Geo(), Geo(), Geo()
    bay.slab([(xc - half + 2.6, z0), (xc + half - 2.6, z0), (xc + half - 2.6, z1), (xc - half + 2.6, z1)], y + 0.2, 0.8)
    sill.slab([(xc - half + 2.6, z0), (xc + half - 2.6, z0), (xc + half - 2.6, z0 + 1.6), (xc - half + 2.6, z0 + 1.6)], y - 0.2, 0.8)
    for dx in (-2.6, 2.6):        # the bay's inner frame ribs (depth inside the dark)
        rib.slab([(xc + dx - 0.5, z0 + 1.6), (xc + dx + 0.5, z0 + 1.6), (xc + dx + 0.5, z1 - 3.0), (xc + dx - 0.5, z1 - 3.0)], y - 0.1, 0.6)
    tdk.slab([(xc - half - 2.6, z1 + 2.0), (xc + half + 2.6, z1 + 2.0), (xc + half + 2.6, z1 + 5.0), (xc - half - 2.6, z1 + 5.0)], y + 0.2, 1.6)
    top.slab([(xc - half - 2.6, z1 + 5.0), (xc + half + 2.6, z1 + 5.0), (xc + half + 2.6, z1 + 6.6), (xc - half - 2.6, z1 + 6.6)], y + 0.2, 1.6)
    rig.part("body", fr, KD.CHAR_LT, outline=0.4)
    rig.part("body", lv, SP_MID[0], outline=0, highlight=False)
    rig.part("body", lv2, SP_SH[0], outline=0, highlight=False)
    rig.part("body", bay, BAY_DARK, outline=0, highlight=False)
    rig.part("body", sill, SP_LIT[0], outline=0, highlight=False)
    rig.part("body", rib, "#262A31", outline=0, highlight=False)
    look.team_part(rig, "body", tdk, outline=0)
    rig.part("body", top, team=True, outline=0)
    g = Geo()
    box(g, (xc, y - 4.0, 15.6), (half + 3.0, 3.2, 1.4), p=6, cuts=1, rot=(0, 0, 0))
    box(g, (xc, y - 7.4, 12.4), (half + 4.0, 3.0, 1.4), p=6, cuts=1, rot=(0, 0, 0))
    rig.part("body", g, KD.CHAR_LT)


def _bays(rig):
    """Job 3 (REVIEW job 7, S2-2): tertiary detail between the turret boxes, each piece checked outside them: a
    recessed service bay on the middle drum right of the team panel (a charcoal frame round a dark recess with two
    ribs and a lit sill), a row of three hatches on the top drum above its window, and vent slats on the lowest drum
    left of the gate. Dark on the ceramic, 3.5-12 lu: they read at game scale."""
    fr, dark, sill, rib = Geo(), Geo(), Geo(), Geo()

    def rect(g, x0, z0, x1, z1, y, d=0.8):
        g.slab([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y, d)

    # the service bay (12 x 7 lu) on the middle drum, below box 2 and left of box 1
    x, y, z = front(82.0, 12.0, push=0.6)
    assert not in_box((x, y, z)) and not in_box((x - 7, y, z + 5)) and not in_box((x + 7, y, z - 5))
    rect(fr, x - 7.2, z - 4.6, x + 7.2, z + 4.6, y + 0.5, 1.0)
    rect(dark, x - 5.8, z - 3.2, x + 5.8, z + 3.2, y + 0.2)
    rect(sill, x - 6.4, z - 4.6, x + 6.4, z - 3.4, y - 0.2)
    for dx in (-2.0, 2.0):
        rect(rib, x + dx - 0.45, z - 3.2, x + dx + 0.45, z + 3.2, y - 0.1, 0.6)
    # the hatch row on the top drum (each 4.4 x 3.4 lu, a lit sill under it)
    for dx in (-12.0, -5.5, 1.0):
        x, y, z = front(228.0, dx, push=0.6)
        assert not in_box((x, y, z))
        rect(fr, x - 2.8, z - 2.3, x + 2.8, z + 2.3, y + 0.5, 1.0)
        rect(dark, x - 2.2, z - 1.7, x + 2.2, z + 1.7, y + 0.2)
        rect(sill, x - 2.6, z - 2.3, x + 2.6, z - 1.5, y - 0.2)
    # vent slats on the lowest drum, left of the gate
    for dx in (-33.0, -30.5, -28.0):
        x, y, z = front(32.0, dx, push=0.6)
        assert not in_box((x, y, z))
        rect(dark, x - 0.65, z - 5.0, x + 0.65, z + 5.0, y + 0.2)
    rig.part("body", fr, KD.CHAR_LT, outline=0, highlight=False)
    rig.part("body", dark, BAY_DARK, outline=0, highlight=False)
    rig.part("body", sill, SP_LIT[0], outline=0, highlight=False)
    rig.part("body", rib, KD.CHAR, outline=0, highlight=False)


def _riser(rig):
    """A service riser up the spire's left front, left of the team panels: two gunmetal pipes with charcoal brackets
    at each drum (a vertical secondary line on the turned form; outside the turret boxes)."""
    g, b = Geo(), Geo()
    for z0, z1 in ((60.0, 122.0), (134.0, 190.0)):
        for k, dx in enumerate((-26.0, -22.6)):
            xa, ya, _ = front(z0, dx * (radius_at(z0) / 37.0), push=1.6 + 0.4 * k)
            xb, yb, _ = front(z1, dx * (radius_at(z1) / 37.0), push=1.6 + 0.4 * k)
            g.capsule((xa, ya, z0), (xb, yb, z1), 1.1, 1.0)
        for zz in (z0 + 6.0, (z0 + z1) / 2, z1 - 6.0):
            xa, ya, _ = front(zz, -24.3 * (radius_at(zz) / 37.0), push=1.2)
            box(b, (xa, ya, zz), (3.4, 1.4, 1.1), p=6, cuts=1)
    rig.part("body", g, KD.GUNMETAL, finish="metal", outline=0.4)
    rig.part("body", b, KD.CHAR, outline=0.3)


def _damage(rig):
    """Crumble parts per stage (art plan: each stage reads at a glance).
    1: a chunk bitten out of the spire's side with sparking wires, the left fin lost;
    2: a plasma fire in the gap and scorch marks, the windows and the top collar's lamp gone dark, the tip knocked
       askew;
    3: a breach at the foot with a hanging cable and a second fire, the middle collar's lamp dead, the tip snapped
       off (a jagged stump with fire; the tip lies in the rubble)."""
    for j in ("notch", "sparks1", "fire1", "scorch", "ringdark", "lampdark", "breach", "fire2", "stump", "cable",
              "tipfallen"):
        rig.joint(j, "body", (0, 0, 0), hidden=True)
    # 1: the bitten chunk (left side, between the lower and the middle band) and sparking wires
    x, y, z = front(146, -14.0, push=1.0)
    g = Geo().slab(_jagged(x, z, 17.0, 20.0, seed=1), y, 2.2)
    rig.part("notch", g, CHAR_LT, outline=0.6)
    g = Geo().slab(_jagged(x + 0.5, z - 0.5, 12.0, 14.5, seed=2), y - 1.4, 1.0)
    rig.part("notch", g, HOLE, outline=0, highlight=False)
    g = Geo()
    g.capsule((x - 2.0, y - 2.4, z + 3.0), (x + 4.0, y - 3.4, z - 6.0), 0.9)
    g.capsule((x + 2.0, y - 2.4, z + 1.0), (x - 3.0, y - 3.6, z - 8.0), 0.9)
    rig.part("notch", g, TRIM, finish="metal", outline=0.4)
    g = Geo().star((x + 5.4, y - 4.0, z - 9.0), 7.0, 2.4, 1.0, points=5, rot=(90, 0, 0))
    rig.part("sparks1", g, glow=MINT_CORE, outline=0.6, outline_hex=MINT)
    # 2: plasma fire out of the gap, soot, windows dark
    plasma(rig, "fire1", [(x, y - 3.0, z - 8.0, 1.5)])
    g = Geo()
    g.slab(_jagged(x + 2.0, z + 18.0, 8.0, 9.0, seed=3, amp=0.35), y + 0.4, 0.8)
    xx, yy, zz = front(58, 12.0, push=0.8)
    g.slab(_jagged(xx, zz + 8.0, 9.0, 7.0, seed=4, amp=0.3), yy, 0.8)
    rig.part("scorch", g, "#3E3F48", outline=0, highlight=False)
    # 3: the middle collar's lamp dead (a dark lens over it: the code's light there goes at stage 3 too)
    g = Geo().blob((SP[0], SP[1] - radius_at(128) - 5.6, 128), (2.8, 1.2, 2.8), p=2.0, cuts=3)
    rig.part("ringdark", g, "#2A2E36", outline=0, highlight=False)
    # 2: the top collar's lamp dead (its code light goes at stage 2)
    g = Geo().blob((SP[0], SP[1] - radius_at(196) - 5.4, 196), (2.6, 1.2, 2.6), p=2.0, cuts=3)
    rig.part("lampdark", g, "#2A2E36", outline=0, highlight=False)
    # 3: a breach at the foot with a cable hanging out and fire, the tip snapped to a jagged stump
    bx, by, bz = front(40, 16.0, push=1.0)
    g = Geo().slab(_jagged(bx, bz, 20.0, 22.0, seed=5, amp=0.3), by, 2.4)
    rig.part("breach", g, CHAR_LT, outline=0.6)
    g = Geo().slab(_jagged(bx, bz - 1.0, 14.0, 16.0, seed=6, amp=0.3), by - 1.4, 1.0)
    rig.part("breach", g, HOLE, outline=0, highlight=False)
    g = Geo()
    g.capsule((bx - 4.0, by - 3.0, bz + 6.0), (bx + 6.0, by - 7.0, bz - 10.0), 1.6)
    g.capsule((bx + 6.0, by - 7.0, bz - 10.0), (bx + 10.0, by - 8.0, bz - 22.0), 1.4)
    rig.part("cable", g, CHARCOAL, outline=0.5)
    g = Geo().star((bx + 10.0, by - 9.5, bz - 23.0), 4.0, 1.5, 1.0, points=5, rot=(90, 0, 0))
    rig.part("cable", g, glow=MINT_CORE, outline=0.6, outline_hex=MINT)
    plasma(rig, "fire2", [(bx - 4.0, by - 4.0, bz - 12.0, 1.5)])
    zt = 16 + 224.0
    rt = radius_at(zt - 2) + 0.5
    pts = []
    for k in range(9):
        a = math.radians(-160 + 140 * k / 8)
        pts.append((SP[0] + rt * math.cos(a), zt + (5.0 if k % 2 else -3.0)))
    g = Geo().slab([(SP[0] - rt, zt - 8.0)] + pts + [(SP[0] + rt, zt - 8.0)], SP[1] - rt + 3.0, 3.0)
    rig.part("stump", g, WHITE, outline=0.6)
    plasma(rig, "stump", [(SP[0] + 2.0, SP[1] - rt - 1.0, zt - 4.0, 1.4)])
    g = Geo().lathe([(0, 0), (12, 0), (8, 30), (3, 56), (0, 62)], (18.0, -52.0, 10.0), (-40.0, -60.0, 16.0), segs=16)
    rig.part("tipfallen", g, SP_LIT[0], finish="gloss")


def crumble(stage):
    pose = {}
    if stage >= 1:
        pose.update({"crack1": {"show": True}, "fin": {"hide": True}, "rubble1": {"show": True},
                     "notch": {"show": True}, "sparks1": {"show": True}})
    if stage >= 2:
        pose.update({"crack2": {"show": True}, "rubble2": {"show": True}, "fire1": {"show": True},
                     "scorch": {"show": True}, "darkwin": {"show": True}, "lampdark": {"show": True},
                     "sparks1": {"hide": True}, "tip": {"r": 12.0, "x": -4.0, "z": -6.0}})
    if stage >= 3:
        pose.update({"crack3": {"show": True}, "rubble3": {"show": True}, "tip": {"hide": True},
                     "breach": {"show": True}, "cable": {"show": True}, "fire2": {"show": True},
                     "stump": {"show": True}, "tipfallen": {"show": True}, "ringdark": {"show": True}})
    return pose


MODULE = base_module(
    "future", "Spire", height=330, width=180, canvas=(470, 740), feet=(360, 690),
    build=build, crumble=crumble, mount_depth=DEPTHS,
    flags=[{"name": "flagA", "crumbleMax": 2}, {"name": "flagB", "crumbleMax": 3, "phase": 1.7, "z": "back"}],
    lights=[((-30, -44, 27), 3, 30), ((SP[0], SP[1] - 40, 56), 3, 30), ((SP[0], SP[1] - 32, 128), 2, 24),
            ((SP[0], SP[1] - 24, 196), 1, 20)],
    smoke=[((SP[0], SP[1], 244), 2), ((SP[0] - 20, -10, 90), 3), ((-40, -20, 30), 3)],
    horn=(-110, 350), yaw=BASE_YAW,
)

# world wave D (the detail standard; look_world.opt_in): the ceramic panels, the plinth and the collars take no
# material kind (large surfaces: at 1.025 px/lu drawn 1.79x a fine breakup turns to grain; their material is the
# panels' tone groups and joints), the gunmetal arms and struts and the glass take theirs; a lit top and a dark
# underside on every form, the finish highlight 2.0
FUT_BASE_KINDS = {KD.GUNMETAL: "iron", TRIM: "iron", KD.GLASS_DK: "glass", KD.GLASS_SKY: "glass"}
LW.opt_in(MODULE, FUT_BASE_KINDS, highlight=2.0,
          shade=dict(KWA.SHADE_WORLD, top=0.24, core=0.40, core_width=0.34, shadow=0.76))
