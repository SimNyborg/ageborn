"""Future forts in the cartoon style (DESIGN A16.14.4; the MVP release check flagged the realistic ones;
CONTENT_PLAN 5.7 adds the Skyguard Pylon and the Mech Bay).

Built with `world/fort_toon.py` (the cartoon unit look, the fort sheet contract of
`src/visuals/fortViews/atlasFortView.ts`). Heights, hit points, flag points and the crewless towers' muzzles
follow the realistic forts they replace, so the game's placement lines up unchanged. Palette: the Future
units' glossy white, charcoal and trim, mint and magenta energy (outside the team hue bands, A11); team colour
on panels and plates, each with the pale Future hex.

  hardlight_barrier  wall   two white emitter posts with team caps and a wide mint hardlight wall between them
                            (cracking and flickering out as it breaks), a team base plate, warning chevrons
  sentry_pylon       tower  (crewless) a white pylon on a hex foot with a team collar and a sensor head: a dark
                            visor with mint robot eyes and a short laser barrel (the muzzle)
  clone_bay          camp   a white dome lab on a charcoal plinth, a team band with the hex, glowing clone vats
                            in the window, a mint door that slides open
  grav_mire          trap   a charcoal hex floor plate with a dim ring (unarmed), a mint gravity well (armed),
                            a violet-white implosion (sprung), a scorched spent plate
  skyguard_pylon     tower  (crewless, sky) a tall white mast with a team collar and a radar dish, a twin
                            anti-air laser angled up at the top (the muzzle)
  mech_bay           camp   a white hangar under a barrel vault with a team roof band and the hex, a jib crane, a team
                            rolling shutter door (the door family), a mint hazard light

Run: `<venv>/bin/python art/blender/world/render_forts.py --age future --out <scratch> [--only a,b] [--install]`.
"""
import math

from mathutils import Matrix

from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wd as KD
from world import look_world as LW
from world.common import rock
from world.fort_toon import make, scaffold

AGE = "future"
WHITE = "#E9EDF2"
WHITE_DK = "#C9D0D9"
TRIM = "#A9B1BD"
CHARCOAL = "#2E323C"
CHAR_LT = "#444A57"
GUNMETAL = "#3A3F4A"
VISOR = "#1B1E25"
MINT = "#3AF0B4"
MINT_CORE = "#D6FFF1"
HOLO = "#9FF5D8"
MAGENTA = "#F03AA8"
HEX = "#E9EDF2"
SCORCH = "#3A3640"
STRIPE = "#D9DEE5"


def _hex(f, c, s, y, fam="body", lo=0, hi=1):
    """The pale Future hex ring with a dot on a team surface facing -y."""
    x, z = c
    g = Geo()
    pts = [(x + 3.2 * s * math.cos(math.radians(30 + 60 * k)), z + 3.2 * s * math.sin(math.radians(30 + 60 * k))) for k in range(7)]
    for (a, b) in zip(pts, pts[1:]):
        g.capsule((a[0], y, a[1]), (b[0], y, b[1]), 0.55 * s)
    g.sphere((x, y, z), 0.9 * s, cuts=2)
    f.add(g, HEX, fam, lo, hi, outline=0)


def _hex_x(f, c, s, x, fam="body", lo=0, hi=1):
    """The same hex on a team surface facing +x (the lane side)."""
    y, z = c
    g = Geo()
    pts = [(y + 3.2 * s * math.cos(math.radians(30 + 60 * k)), z + 3.2 * s * math.sin(math.radians(30 + 60 * k))) for k in range(7)]
    for (a, b) in zip(pts, pts[1:]):
        g.capsule((x, a[0], a[1]), (x, b[0], b[1]), 0.55 * s)
    g.sphere((x, y, z), 0.9 * s, cuts=2)
    f.add(g, HEX, fam, lo, hi, outline=0)


def _hexfoot(f, r, h, lo=0, hi=3, fam="body", x=0.0, y=0.0):
    """A charcoal hex foot with a white rim and a mint glow seam."""
    g = Geo().lathe([(0, 0), (r, 0), (r, h), (0, h)], (x, y, 0), (x, y, 1), segs=6, squash=(1.0, 0.85))
    f.add(g, CHARCOAL, fam, lo, hi, outline=0.5)
    g = Geo().lathe([(r - 0.6, h - 0.6), (r + 0.6, h - 0.6), (r + 0.6, h + 0.8), (r - 0.6, h + 0.8)], (x, y, 0), (x, y, 1),
                    segs=6, squash=(1.0, 0.85))
    f.add(g, WHITE, fam, lo, hi, outline=0.4, finish="gloss")
    g = Geo().lathe([(r - 1.6, 1.0), (r + 0.2, 1.0), (r + 0.2, 1.8), (r - 1.6, 1.8)], (x, y, 0), (x, y, 1), segs=6,
                    squash=(1.0, 0.85))
    f.add(g, None, fam, lo, hi, glow=MINT, outline=0)


def _hexfoot_wd(f, r, h, lo=0, hi=3, fam="body", x=0.0, y=0.0):
    """`_hexfoot` at the detail standard (world wave D): the charcoal hex foot, a lit ceramic coping in place of the
    white rim, and a dark recess in place of the mint glow seam (decorative glow, T-R5)."""
    g = Geo().lathe([(0, 0), (r, 0), (r, h), (0, h)], (x, y, 0), (x, y, 1), segs=6, squash=(1.0, 0.85))
    f.add(g, KD.CHAR, fam, lo, hi, outline=0.5)
    g = Geo().lathe([(r - 0.6, h - 0.6), (r + 0.6, h - 0.6), (r + 0.6, h + 0.8), (r - 0.6, h + 0.8)], (x, y, 0), (x, y, 1),
                    segs=6, squash=(1.0, 0.85))
    f.add(g, KD.CER_LIT[0], fam, lo, hi, outline=0.4, finish="gloss")
    g = Geo().lathe([(r - 1.6, 1.0), (r + 0.2, 1.0), (r + 0.2, 1.8), (r - 1.6, 1.8)], (x, y, 0), (x, y, 1), segs=6,
                    squash=(1.0, 0.85))
    f.add(g, "#15181D", fam, lo, hi, outline=0)


# ========================================================================== Hardlight Barrier (wall)
# World wave D (the detail standard; opted in at the end), the Future starter wall: the shipped wall was one flat
# mint glow slab. The hardlight is the wall's own light (the fiction needs it), so it stays luminous, but it is built:
# - three hardlight panes between the emitter posts, each in two light tones (the upper two thirds pale, the lower
#   third a step deeper) under a bright coping, with one diagonal glint across the near pane; gunmetal mullions
#   between them (the pane structure reads at game scale where one slab did not);
# - the emitter posts in ceramic (the near one lit, the far one a step darker), each with a charcoal emitter rail on
#   its inner face and a thin mint lens along it;
# - the team caps in two tones (a team-dark collar under each), a team-dark plate with the pale hex (8 lu) on the near
#   post's face (a new shape that reads at game scale), the base plate's team strip with team-dark ends;
# - the base plate a charcoal plinth with a lit ceramic coping on its lane edge and bold pale chevrons (6 lu) on it;
# - the stages break: a pane cracks (66%), the far pane is gone and the others stand lower with a jagged top (33%),
#   the panes are gone and the lenses dark (12%); pane shards lie at the foot.
HL_LIT = ("#B6F5E0", "#8EE0C6")      # hardlight (glow): the near pane, its lower third a step deeper
HL_MID = ("#A6EED6", "#82D7BC")
HL_SH = ("#97E5CC", "#77CDB2")
HL_COPE = "#E2FFF5"                  # the panes' bright coping and the glint
HL_SHARD = "#6FB5A0"                 # pane shards at the foot (spent hardlight: cel-shaded)
HL_KINDS = {KD.CER_LIT[0]: "ceramic", KD.CER_MID[0]: "ceramic", KD.CER_SH[0]: "ceramic", KD.CHAR: "polymer",
            KD.CHAR_LT: "iron", KD.GUNMETAL: "iron", HL_SHARD: "glass", "team": "polymer"}
HL_PANES = [(-31.5, -11.5, HL_LIT), (-10.5, 10.5, HL_MID), (11.5, 31.5, HL_SH)]     # (y0, y1, tones): near to far


def _pane(f, y0, y1, z_top, tones, st, jag=False, glint=False):
    """One hardlight pane (y0..y1, from the plate to z_top) in stage st: two light tones (the lower third a step
    deeper), a bright coping along its top (jagged when broken)."""
    zl = 3.0 + (z_top - 3.0) * 0.34
    g = Geo().blob((0, (y0 + y1) / 2, (zl + z_top) / 2 + 0.6), (1.3, (y1 - y0) / 2, (z_top - zl) / 2), p=5.0)
    if jag:
        for k, y in enumerate((y0 + 4.0, (y0 + y1) / 2, y1 - 4.0)):
            g.clip((0, y, z_top - (2.0 + 3.0 * (k % 2))), (0, 0.5 if k % 2 else -0.5, 1))
    f.add(g, None, "body", st, st, glow=tones[0], outline=0.6)
    g = Geo().blob((0, (y0 + y1) / 2, (3.0 + zl) / 2 + 0.4), (1.32, (y1 - y0) / 2, (zl - 3.0) / 2 + 0.4), p=5.0)
    f.add(g, None, "body", st, st, glow=tones[1], outline=0.6)
    if not jag:
        g = Geo().blob((0.6, (y0 + y1) / 2, z_top - 0.6), (0.9, (y1 - y0) / 2 - 0.6, 0.9), p=4.0)
        f.add(g, None, "body", st, st, glow=HL_COPE, outline=0)
    if glint:
        yc = (y0 + y1) / 2
        g = Geo().blob((1.0, yc + 1.0, (zl + z_top) / 2 + 2.0), (0.5, 1.6, (z_top - zl) * 0.42), p=3.0, rot=(32, 0, 0))
        g.blob((1.0, yc + 5.0, (zl + z_top) / 2 + 1.0), (0.5, 0.8, (z_top - zl) * 0.3), p=3.0, rot=(32, 0, 0))
        f.add(g, None, "body", st, st, glow=HL_COPE, outline=0)


def _hardlight(f):
    # the base plate: a charcoal plinth, a lit ceramic coping on its lane edge, the team strip with team-dark ends
    f.add(Geo().blob((0, 0, 1.0), (14, 44, 2.0), p=3.0), KD.CHAR, "body", 0, 3, outline=0.5)
    f.add(Geo().blob((10.8, -4.0, 2.6), (1.6, 34.0, 0.9), p=3.4), KD.CER_LIT[0], "body", 0, 3, outline=0.3)
    f.add(Geo().blob((6.0, 0, 1.6), (2.6, 40, 1.4), p=3.4), None, "body", 0, 2, team=True, outline=0.3)
    g = Geo()
    for y in (-37.0, 37.0):
        g.blob((6.0, y, 1.7), (2.7, 3.4, 1.45), p=3.4)
    look.team_part(f.rig, f.group("body", 0, 2), g, outline=0)
    # bold pale chevrons laid flat on the plate's lane side, pointing along the wall (6 lu: they read by shape)
    gc = Geo()
    for k in range(4):
        y = -27.0 + k * 15.0
        pts = [(y - 3.0, -2.4), (y + 0.2, -2.4), (y + 3.0, 0.0), (y + 0.2, 2.4), (y - 3.0, 2.4), (y - 0.2, 0.0)]
        verts = [(8.4 + v * 0.7, u, 3.05) for u, v in pts] + [(8.4 + v * 0.7, u, 3.45) for u, v in pts]
        n = len(pts)
        faces = [list(range(n - 1, -1, -1)), list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        gc._add(verts, faces, Matrix.Identity(4), smooth=False)
    f.add(gc, KD.HAZARD_LT, "body", 0, 2, outline=0)
    # the two emitter posts (ceramic, team caps in two tones, a charcoal emitter rail with a mint lens on the inner
    # face); the near one breaks at 33%
    for (y, st, tone, side) in ((-36.0, 3, KD.CER_LIT[0], 1.0), (36.0, 4, KD.CER_MID[0], -1.0)):
        def post(fallen, y=y, tone=tone):
            if not fallen:
                return Geo().blob((0, y, 30.0), (5.0, 5.0, 30.0), p=3.4, taper=(0.85, 1.0)), tone
            return Geo().blob((14.0, y + 6.0, 4.0), (16.0, 4.2, 4.0), p=3.4, rot=(0, 0, 30)), KD.CER_SH[0]
        f.breakable(post, st, finish="gloss")
        hi = min(3, st - 1)
        f.add(Geo().blob((0, y, 61.0), (6.0, 6.0, 3.6), p=3.0), None, "body", 0, hi, team=True, outline=0.4)
        look.team_part(f.rig, f.group("body", 0, hi), Geo().blob((0, y, 57.6), (5.6, 5.6, 1.4), p=3.0), outline=0)
        f.add(Geo().blob((0.4, y + side * 2.9, 31.0), (2.2, 1.6, 25.0), p=4.0), KD.CHAR_LT, "body", 0, hi,
              finish="metal", outline=0.3)
        f.add(Geo().capsule((0.9, y + side * 4.5, 9.0), (0.9, y + side * 4.5, 54.0), 0.7), None, "body", 0,
              min(2, hi), glow=KD.MINT_LAMP, outline=0)
    # the near post's team-dark plate with the pale hex (on the face the camera sees: -y)
    plate = Geo().blob((0, -41.2, 40.0), (4.4, 0.9, 5.0), p=4.0)
    look.team_part(f.rig, f.group("body", 0, 2), plate, outline=0.3)
    _hex(f, (0.0, 40.0), 1.25, -42.4, lo=0, hi=2)
    # the hardlight panes: intact (0), the near pane cracked (1), the far pane gone and the rest lower with a jagged
    # top (2), gone (3)
    for st, z_top in ((0, 56.0), (1, 52.0)):
        for i, (y0, y1, tones) in enumerate(HL_PANES):
            _pane(f, y0, y1, z_top, tones, st, glint=(i == 0))
    g = Geo()
    g.capsule((1.6, -24.0, 44.0), (1.6, -19.0, 36.0), 0.55)
    g.capsule((1.6, -19.0, 36.0), (1.6, -21.5, 27.0), 0.5)
    g.capsule((1.6, -19.0, 36.0), (1.6, -14.0, 31.0), 0.45)
    f.add(g, KD.CHAR_LT, "body", 1, 1, outline=0)                                          # the crack
    for i, (y0, y1, tones) in enumerate(HL_PANES[:2]):
        _pane(f, y0, y1, 30.0 + 4.0 * (1 - i), tones, 2, jag=True)
    # charcoal mullions between the panes (they stand while the panes do)
    g = Geo()
    for y in (-11.0, 11.0):
        g.blob((0.2, y, 28.0), (1.6, 0.75, 27.0), p=4.0)
    f.add(g, KD.GUNMETAL, "body", 0, 1, finish="metal", outline=0.3)
    g = Geo().blob((0.2, -11.0, 18.0), (1.6, 0.75, 17.0), p=4.0)
    f.add(g, KD.GUNMETAL, "body", 2, 2, finish="metal", outline=0.3)
    # pane shards at the foot from 33%
    g = Geo()
    for k, (x, y, rot) in enumerate(((-9.0, 16.0, 20), (-12.0, 22.0, -30), (-8.0, 27.0, 50))):
        g.blob((x, y, 2.4), (3.2, 2.0, 0.8), p=3.0, rot=(0, 10 * (k % 2), rot))
    f.add(g, HL_SHARD, "body", 2, 3, finish="gloss", outline=0.4)
    _hex_x(f, (0.0, 1.6), 1.2, 13.0, lo=0, hi=2)
    # rubble: post pieces, the plate, team panel shards, pane shards
    g = Geo()
    for k in range(6):
        g.blob((-8 + k * 5.0, -30 + k * 11.0, 2.0), (3.6, 2.6, 2.0), p=3.0, rot=(0, 0, k * 40))
    f.add(g, KD.CER_MID[0], "rubble", finish="gloss")
    f.add(Geo().blob((0, 0, 1.0), (14, 44, 2.0), p=3.0), KD.CHAR, "rubble")
    g = Geo()
    for k in range(3):
        g.blob((-10 + k * 3.0, 6 + k * 9.0, 3.0), (3.0, 2.0, 0.8), p=3.0, rot=(0, 0, k * 35))
    f.add(g, HL_SHARD, "rubble", finish="gloss")
    f.add(Geo().blob((12, 4, 2.2), (6, 9, 0.8), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -8, 8, -42, 42, 58, wood=KD.GUNMETAL, rope=KD.CHAR_LT)


HARDLIGHT_BARRIER = make("hardlight_barrier", "Hardlight Barrier", AGE, "wall", _hardlight, canvas=(300, 250),
                         feet=(150, 218), height=90, hit=(2, 32), material="energy", flag=(-10.0, 0.0, 0.0, 84.0),
                         flag_len=20.0, foot=28.0, yaw=-38.0, pole_fill=CHAR_LT, tip_fill=MINT)


# ============================================================================== Sentry Pylon (tower)
SP_TOP = 44.0
SP_MUZ = (19.0, 0.0, 50.8)


# World wave D (the detail standard; opted in at the end): the hex foot with a lit coping and a dark recess (no
# glow seam); the pylon in ceramic with its light split (the lower pieces a step darker, the top lit), its mint light
# strip gone; a team-dark armour plate on its front with the pale hex (a dark shape on the light pylon, 8 lu: it reads
# at game scale) and the team collar with a team-dark lip (two tones); the sensor head in ceramic under its team cap,
# the visor dark glass with the mint eyes (the tower's one light, where its code light glows), the barrel gunmetal with
# a bright steel lip in place of the saturated magenta ring.
SP_KINDS = {KD.CER_LIT[0]: "ceramic", KD.CER_MID[0]: "ceramic", KD.CER_SH[0]: "ceramic", KD.CHAR: "polymer",
            KD.GUNMETAL: "iron", KD.STEEL_LT: "iron", KD.GLASS_DK: "glass", "team": "polymer"}


def _sentry(f):
    _hexfoot_wd(f, 12.0, 4.0)
    for (z0, z1, st, tone) in ((4.0, 18.0, 4, KD.CER_SH[0]), (18.0, 32.0, 3, KD.CER_MID[0]), (32.0, SP_TOP, 2, KD.CER_LIT[0])):
        def piece(fallen, z0=z0, z1=z1, tone=tone):
            if not fallen:
                k0, k1 = 1.0 - 0.25 * z0 / SP_TOP, 1.0 - 0.25 * z1 / SP_TOP
                return Geo().lathe([(0, z0), (6.0 * k0, z0), (6.0 * k1, z1), (0, z1)], (0, 0, 0), (0, 0, 1), segs=16), tone
            return Geo().blob((14.0 + z0 * 0.2, -6.0 + z0 * 0.3, 3.0), (7.0, 4.0, 3.0), p=3.0, rot=(0, 0, z0 * 3)), KD.CER_SH[0]
        f.breakable(piece, st, finish="gloss")
    f.add(Geo().lathe([(0, 22.0), (5.8, 22.0), (5.8, 27.0), (0, 27.0)], (0, 0, 0), (0, 0, 1), segs=16), None, "body", 0, 2,
          team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 2), Geo().lathe([(0, 21.0), (6.0, 21.0), (6.0, 22.4), (0, 22.4)], (0, 0, 0),
                                                            (0, 0, 1), segs=16), outline=0)
    _hex(f, (0.0, 24.5), 0.7, -6.2, lo=0, hi=2)
    # the team-dark armour plate with the pale hex on the pylon's front (below the collar)
    look.team_part(f.rig, f.group("body", 0, 3), Geo().blob((0.6, -5.6, 12.5), (4.0, 1.0, 5.2), p=4.0), outline=0.3)
    _hex(f, (0.6, 12.5), 1.05, -6.8, lo=0, hi=3)
    # the sensor head: ceramic, a team cap, a dark glass visor with the mint eyes, a gunmetal barrel with a steel lip
    f.add(Geo().blob((2.0, 0, SP_TOP + 6.0), (9.0, 7.6, 6.4), p=2.4), KD.CER_LIT[1], "body", 0, 1, finish="gloss")
    f.add(Geo().blob((-1.0, 0, SP_TOP + 10.0), (7.0, 7.8, 2.4), p=2.6), None, "body", 0, 1, team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 1), Geo().blob((-1.0, 0, SP_TOP + 8.6), (7.2, 8.0, 0.8), p=2.6), outline=0)
    f.add(Geo().blob((8.6, -2.6, SP_TOP + 7.2), (3.0, 4.6, 2.6), p=3.0), KD.GLASS_DK, "body", 0, 1, finish="gloss", outline=0.4)
    g = Geo().sphere((10.6, -4.2, SP_TOP + 7.6), 1.2, cuts=2).sphere((10.4, -0.8, SP_TOP + 7.6), 1.0, cuts=2)
    f.add(g, None, "body", 0, 1, glow=MINT, outline=0)
    f.add(Geo().capsule((8.0, 0, SP_MUZ[2]), (SP_MUZ[0] - 1.0, 0, SP_MUZ[2]), 1.8, 1.4), KD.GUNMETAL, "body", 0, 1,
          finish="metal", outline=0.4)
    f.add(Geo().lathe([(1.0, 0), (2.6, 0.2), (2.6, 1.2), (1.2, 1.4)], (SP_MUZ[0] - 2.0, 0, SP_MUZ[2]), (SP_MUZ[0], 0, SP_MUZ[2]),
                      segs=14), KD.STEEL_LT, "body", 0, 1, finish="metal", outline=0.3)
    f.add(Geo().blob((4.0, 0, SP_TOP + 2.0), (8.0, 7.0, 5.0), p=2.4, rot=(0, 30, 20)), KD.CER_SH[0], "body", 2, 2, finish="gloss")
    # rubble
    g = Geo()
    for k in range(5):
        g.blob((-10 + k * 6.0, -8 + (k % 2) * 10, 2.4), (4.0, 3.0, 2.4), p=3.0, rot=(0, 0, k * 50))
    f.add(g, KD.CER_MID[0], "rubble", finish="gloss")
    f.add(Geo().blob((10, -6, 3.0), (8.0, 6.4, 3.0), p=2.4), KD.CER_LIT[0], "rubble", finish="gloss")
    f.add(Geo().blob((-6, 8, 1.0), (6, 4, 0.8), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -12, 12, -10, 10, SP_TOP + 8, wood=KD.GUNMETAL, rope=KD.CHAR_LT)


SENTRY_PYLON = make("sentry_pylon", "Sentry Pylon", AGE, "tower", _sentry, canvas=(240, 260), feet=(118, 228),
                    height=72, hit=(0, 30), material="metal", flag=(-9.0, 8.0, 14.0, 42.0), flag_len=12.0, foot=16.0,
                    yaw=-14.0, muzzle=SP_MUZ, lights=[((10.6, -4.2, SP_TOP + 7.6), 6, 1)], pole_fill=CHAR_LT,
                    tip_fill=MINT)


# ================================================================================= Clone Bay (camp)
CB_R = 22.0


# World wave D (the detail standard; opted in at the end): the plinth's mint glow ring a lit ceramic coping; the dome in
# ceramic (its top crumble shells as shipped); the team band with a team-dark lower lip and the hex; a tall clone tank
# beside the dome (a ceramic cylinder with a dark glass window and two charcoal bands: a new silhouette shape of 9 lu
# that reads at game scale), the vats in the window the camp's one light; the door family a dark glass panel in a pale
# frame that slides (it glowed); the beacon a small mint lamp where the code's light glows; pale hazard chevrons on the
# plinth's apron by the door.
CB_KINDS = {KD.CER_LIT[0]: "ceramic", KD.CER_LIT[1]: "ceramic", KD.CER_MID[0]: "ceramic", KD.CER_SH[0]: "ceramic",
            KD.CHAR: "polymer", KD.CHAR_LT: "iron", KD.GUNMETAL: "iron", KD.GLASS_DK: "glass", "team": "polymer"}


def _clone_bay(f):
    f.add(Geo().blob((0, 0, 3.0), (CB_R + 6.0, CB_R * 0.75 + 4.0, 3.0), p=3.0), KD.CHAR, "body", 0, 3, outline=0.5)
    f.add(Geo().blob((0, 0, 5.8), (CB_R + 5.6, CB_R * 0.75 + 3.6, 0.7), p=3.0), KD.CER_LIT[0], "body", 0, 3, outline=0.3)
    for (st, zcut) in ((0, None), (1, 26.0), (2, 17.0), (3, 11.0)):
        g = Geo().blob((0, 0, 6.0), (CB_R, CB_R * 0.75, 26.0), p=2.2)
        g.clip((0, 0, 6.0), (0, 0, -1))
        if zcut:
            g.clip((0, 0, zcut), (0, 0, 1))
        f.add(g, KD.CER_LIT[1], "body", st, st, finish="gloss")
    # (the band a little taller: the clone tank in front of it cost the cracked frame a point of team share)
    band = Geo().blob((0, 0, 14.4), (CB_R + 0.4, CB_R * 0.75 + 0.4, 4.2), p=3.0)
    f.add(band, None, "body", 0, 2, team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 2), Geo().blob((0, 0, 10.9), (CB_R + 0.5, CB_R * 0.75 + 0.5, 0.9), p=3.0),
                   outline=0)
    _hex(f, (10.0, 14.0), 1.0, -CB_R * 0.75 - 0.9, lo=0, hi=2)
    # the window with the clone vats (the camp's one light)
    f.add(Geo().blob((-9.0, -CB_R * 0.62, 22.0), (6.0, 1.6, 4.0), p=3.0), KD.GLASS_DK, "body", 0, 1, finish="gloss", outline=0.4)
    g = Geo()
    for k in range(3):
        g.capsule((-13.0 + k * 4.0, -CB_R * 0.62 - 1.0, 19.6), (-13.0 + k * 4.0, -CB_R * 0.62 - 1.0, 24.4), 1.3)
    f.add(g, None, "body", 0, 1, glow=HOLO, outline=0)
    # the clone tank beside the dome (left, toward the camera): it stands until 33%
    def tank(fallen):
        if not fallen:
            return Geo().lathe([(0, 4.0), (4.6, 4.0), (4.6, 30.0), (3.6, 33.0), (0, 33.6)], (-CB_R - 1.0, -6.0, 0), (-CB_R - 1.0, -6.0, 1),
                               segs=18), KD.CER_MID[0]
        return Geo().blob((-CB_R - 4.0, -10.0, 4.0), (14.0, 4.6, 4.0), p=2.6, rot=(0, 0, 20)), KD.CER_SH[0]
    f.breakable(tank, 2, finish="gloss")
    g = Geo()
    for z in (9.0, 27.0):
        g.lathe([(4.2, z - 1.3), (4.9, z - 1.1), (4.9, z + 1.1), (4.2, z + 1.3)], (-CB_R - 1.0, -6.0, 0), (-CB_R - 1.0, -6.0, 1), segs=18)
    f.add(g, KD.CHAR, "body", 0, 1, outline=0.3)
    f.add(Geo().blob((-CB_R - 1.6, -10.4, 18.0), (2.6, 1.0, 6.0), p=3.0), KD.GLASS_DK, "body", 0, 1, finish="gloss", outline=0.3)
    f.add(Geo().capsule((-CB_R - 1.8, -11.2, 14.0), (-CB_R - 1.8, -11.2, 21.0), 0.9), None, "body", 0, 1, glow=HOLO, outline=0)
    # the doorway and the sliding door (door family: closed, half, open): dark glass in a pale frame
    f.add(Geo().blob((8.0, -CB_R * 0.72, 9.0), (5.0, 1.4, 6.6), p=4.0), KD.CHAR, "body", 0, 3, outline=0)
    for i, dx in enumerate((0.0, 5.0, 9.4)):
        f.add(Geo().blob((8.0 + dx, -CB_R * 0.74 - 0.8, 9.0), (4.6, 0.8, 6.2), p=4.0), KD.CER_LIT[0], "door", i, i,
              outline=0.5)
        f.add(Geo().blob((8.0 + dx, -CB_R * 0.74 - 1.4, 9.0), (3.4, 0.6, 5.0), p=4.0), KD.GLASS_DK, "door", i, i,
              finish="gloss", outline=0)
    # chevrons on the plinth's apron, left of the door (pale on charcoal: they read by shape)
    g = Geo()
    for k in range(3):
        xs = -4.0 + k * 3.4
        g.slab([(xs - 1.4, 1.2), (xs + 0.2, 3.0), (xs - 1.4, 4.8), (xs - 0.2, 4.8), (xs + 1.4, 3.0), (xs - 0.2, 1.2)],
               -CB_R * 0.75 - 4.2, 0.5)
    f.add(g, KD.HAZARD_LT, "body", 0, 3, outline=0)
    # the antenna with its lamp (the code's light), roof vents
    f.add(Geo().capsule((-6.0, 6.0, 28.0), (-7.0, 6.0, 44.0), 0.7), KD.CHAR_LT, "body", 0, 1)
    f.add(Geo().blob((-7.0, 6.0, 44.0), (1.8, 1.8, 1.0), p=3.0), KD.CHAR, "body", 0, 1, outline=0.3)
    f.add(Geo().sphere((-7.0, 6.0, 44.9), 1.2, cuts=3), None, "body", 0, 1, glow=KD.MINT_LAMP, outline=0)
    f.add(Geo().blob((6.0, 4.0, 30.0), (4.0, 3.0, 1.6), p=3.0), KD.GUNMETAL, "body", 0, 0, outline=0.4)
    # rubble
    g = Geo()
    for k in range(10):
        g.blob((-18 + (k * 7) % 36, -12 + (k * 5) % 20, 2.4 + (k % 3) * 0.8), (4.0, 3.0, 1.6), p=2.4, rot=(0, 0, k * 33))
    f.add(g, KD.CER_MID[0], "rubble", finish="gloss")
    f.add(Geo().blob((0, 0, 3.0), (CB_R + 6.0, CB_R * 0.75 + 4.0, 3.0), p=3.0), KD.CHAR, "rubble")
    f.add(Geo().blob((-10, -10, 6.4), (8, 5, 1.0), p=3.0), None, "rubble", team=True)
    scaffold(f, -CB_R - 3, CB_R + 3, -CB_R * 0.75 - 3, CB_R * 0.75 + 3, 34, levels=1, wood=KD.GUNMETAL, rope=KD.CHAR_LT)


CLONE_BAY = make("clone_bay", "Clone Bay", AGE, "camp", _clone_bay, canvas=(300, 250), feet=(150, 214), height=70,
                 hit=(0, 14), material="metal", flag=(-30.0, 16.0, 0.0, 58.0), flag_len=18.0, foot=30.0, yaw=-24.0,
                 lights=[((-7.0, 6.0, 44.6), 6, 1)], pole_fill=CHAR_LT, tip_fill=MINT)


# ================================================================================= Grav Mire (trap)
# World wave D (the detail standard; opted in at the end), a trap whose sign must read at game scale by shape. The
# job 3 pass (REVIEW job 7, S2-3): six 5 lu pale fins on a lit plate read at x2 but not at 1x on the pale Future deck,
# so fewer, larger shapes with a value step from the deck, inside the shipped box:
# - the hex plate a charcoal slab (2.4 lu) under a thin lit lip, in place of the shipped plate's tall pale coping (a
#   flat top reads pale at the game's low view, so the slab's front carries the dark);
# - three charcoal claws, 4 lu thick: folded flat while unarmed, raised 10 lu when armed with their tips hooked down
#   over the plate like talons (a dark three-clawed grab at 1x, its back claw centred on screen), a small mint core
#   held between them (the armed state's one light);
# - sprung: the claws snapped shut round the implosion (the event's glow, in the age's mint);
# - spent: the plate scorched, the claws snapped to stubs;
# - the team marker post as shipped, its pennant (3 lu deeper: the claws and their outline cover more of the deck
#   behind the plate) with a team-dark tip.
GM_RECESS = "#15181D"
GM_CLAWS = (102.0, 222.0, 342.0)        # plate angles (deg): the back claw and the two front corners, on screen
                                        # symmetric under the yaw (-12)
GM_H = 2.4                              # the slab's height
GM_KINDS = {KD.CER_LIT[0]: "ceramic", KD.CHAR: "polymer", KD.CHAR_LT: "iron", GM_RECESS: "stone", SCORCH: "stone",
            "team": "polymer"}


def _claw(a, pts, radii):
    """A claw at plate angle `a` (deg) through `pts` [(distance from the centre, z)], tapering through `radii`."""
    c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)) * 0.85
    g = Geo()
    for (r0, z0), (r1, z1), w0, w1 in zip(pts, pts[1:], radii, radii[1:]):
        g.capsule((r0 * c, r0 * s_, z0), (r1 * c, r1 * s_, z1), w0, w1)
    return g


def _grav(f):
    r, h = 13.0, GM_H
    sq = (1.0, 0.85)
    f.add(Geo().lathe([(0, 0), (r, 0), (r, h), (0, h)], (0, 0, 0), (0, 0, 1), segs=6, squash=sq), KD.CHAR, "trap", 0, 2,
          outline=0.5)
    f.add(Geo().lathe([(r - 0.6, h - 0.3), (r + 0.5, h - 0.3), (r + 0.5, h + 0.4), (r - 0.6, h + 0.4)], (0, 0, 0),
                      (0, 0, 1), segs=6, squash=sq), KD.CER_LIT[0], "trap", 0, 2, outline=0.4, finish="gloss")
    f.add(Geo().lathe([(r - 1.6, 0.9), (r + 0.2, 0.9), (r + 0.2, 1.5), (r - 1.6, 1.5)], (0, 0, 0), (0, 0, 1), segs=6,
                      squash=sq), GM_RECESS, "trap", 0, 2, outline=0)
    f.add(Geo().blob((0, 0, 1.6), (13.5, 11.5, 1.0), p=3.0), SCORCH, "trap", 3, 3, outline=0)
    # the claws: folded (unarmed), raised and hooked (armed), snapped shut (sprung), stubs (spent)
    for a in GM_CLAWS:
        f.add(_claw(a, [(10.0, h + 0.7), (4.2, h + 1.1)], (1.9, 1.2)), KD.CHAR_LT, "trap", 0, 0, outline=0.4)
        f.add(_claw(a, [(9.6, h + 0.2), (10.4, h + 6.0), (7.6, h + 9.6), (5.2, h + 7.8)], (2.1, 1.8, 1.2, 0.25)),
              KD.CHAR_LT, "trap", 1, 1, finish="gloss", outline=0.4)
        f.add(_claw(a, [(9.6, h + 0.2), (9.6, h + 4.6), (4.4, h + 8.4), (1.6, h + 6.6)], (2.1, 1.8, 1.2, 0.25)),
              KD.CHAR_LT, "trap", 2, 2, finish="gloss", outline=0.4)
        f.add(_claw(a, [(9.6, 1.4), (9.9, 4.2)], (2.1, 1.7)), KD.CHAR_LT, "trap", 3, 3, outline=0.4)
    # armed: the core held between the claws; sprung: the implosion and the pull
    f.add(Geo().sphere((0, -1.0, h + 3.4), 1.8, cuts=3), None, "trap", 1, 1, glow=MINT, outline=0.3)
    f.add(Geo().sphere((0, 0, h + 4.0), 4.4, cuts=4), None, "trap", 2, 2, glow=MINT_CORE, outline=0.4)
    g = Geo()
    for k in range(8):
        a = k * 2 * math.pi / 8
        g.capsule((13.0 * math.cos(a), 11.0 * math.sin(a), 3.0), (7.0 * math.cos(a), 6.0 * math.sin(a), 5.0), 0.6, 0.2)
    f.add(g, None, "trap", 2, 2, glow=MINT, outline=0)
    # a team marker post (every frame)
    f.add(Geo().capsule((-17.0, 9.0, 0), (-17.4, 9.0, 14.0), 0.8), KD.CHAR_LT, "trap", 0, 3)
    # (the pennant hangs lower: the armed frame lost team share with the well's dark recess in place of the glow; a team
    # ring round the well would stretch every team frame's trimmed box and grow the sheet, so the extra team stays in
    # the pennant, inside the box the pole and the stone already span)
    f.add(Geo().slab([(-17.4, 13.6), (-24.0, 12.4), (-22.8, 4.6), (-17.4, 5.2)], 9.0, 1.0), None, "trap", 0, 3, team=True,
          outline=0.5)
    look.team_part(f.rig, f.group("trap", 0, 3), Geo().slab([(-22.0, 12.6), (-24.0, 12.4), (-22.8, 4.6), (-21.4, 4.8)], 8.4, 0.4),
                   outline=0)
    f.add(Geo().blob((-14.0, 11.0, 1.8), (3.0, 2.4, 1.8), p=2.4), None, "trap", 0, 3, team=True, outline=0.5)


GRAV_MIRE = make("grav_mire", "Grav Mire", AGE, "trap", _grav, canvas=(200, 120), feet=(100, 92), height=24, hit=(0, 6),
                 material="energy", foot=28.0, yaw=-12.0)


# ====================================================================== Skyguard Pylon (sky tower)
SG_TOP = 58.0
SG_MUZ = (14.0, 0.0, SG_TOP + 14.0)
SG_DISH = ((-12.0, 1.0, 51.0), (-0.40, -0.25, 0.88))    # the radar dish's centre and the way it faces (to the sky)


# World wave D (the detail standard; opted in at the end): the hex foot with a lit coping and a dark recess; the
# mast in ceramic with its light split (the lower pieces a step darker), its mint light strip gone; the base fins in a
# shadow ceramic; the team collar with a team-dark lip; the radar dish pale with a dark rim and feed horn, turned up and
# toward the camera so its bowl reads at game scale (the game-scale pass), a second team band under the head; the head in ceramic under its team cap with a team-dark lip, the visor dark glass with
# the mint eye (the tower's one light), the twin barrels gunmetal with bright steel lips.
SG_KINDS = {KD.CER_LIT[0]: "ceramic", KD.CER_LIT[1]: "ceramic", KD.CER_MID[0]: "ceramic", KD.CER_SH[0]: "ceramic",
            KD.CHAR: "polymer", KD.CHAR_LT: "iron", KD.GUNMETAL: "iron", KD.STEEL_LT: "iron", KD.GLASS_DK: "glass",
            "team": "polymer"}


def _skyguard(f):
    _hexfoot_wd(f, 13.0, 4.0)
    for (z0, z1, st, tone) in ((4.0, 22.0, 4, KD.CER_SH[0]), (22.0, 40.0, 3, KD.CER_MID[0]), (40.0, SG_TOP, 2, KD.CER_LIT[0])):
        def piece(fallen, z0=z0, z1=z1, tone=tone):
            if not fallen:
                k0, k1 = 1.0 - 0.35 * z0 / SG_TOP, 1.0 - 0.35 * z1 / SG_TOP
                return Geo().lathe([(0, z0), (5.6 * k0, z0), (5.6 * k1, z1), (0, z1)], (0, 0, 0), (0, 0, 1), segs=16), tone
            return Geo().blob((16.0 + z0 * 0.15, -4.0 + z0 * 0.2, 3.0), (8.0, 3.6, 3.0), p=3.0, rot=(0, 0, z0 * 4)), KD.CER_SH[0]
        f.breakable(piece, st, finish="gloss")
    g = Geo()
    for a in (0, 120, 240):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        g.blob((6.0 * ca, 6.0 * sa, 12.0), (3.6 * abs(ca) + 1.0, 3.6 * abs(sa) + 1.0, 8.0), p=2.6)
    f.add(g, KD.CER_SH[1], "body", 0, 3, finish="gloss")
    f.add(Geo().lathe([(0, 30.0), (5.0, 30.0), (5.0, 35.0), (0, 35.0)], (0, 0, 0), (0, 0, 1), segs=16), None, "body", 0, 2,
          team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 2), Geo().lathe([(0, 29.0), (5.2, 29.0), (5.2, 30.4), (0, 30.4)], (0, 0, 0),
                                                            (0, 0, 1), segs=16), outline=0)
    _hex(f, (0.0, 32.5), 0.7, -5.6, lo=0, hi=2)
    # the radar dish on its arm, larger and turned to the sky (the game-scale pass: seen edge-on it read as a grey lump
    # behind the mast): a pale bowl with a dark rim, the feed horn on a dark stalk
    c, n = SG_DISH
    tip = (c[0] + n[0], c[1] + n[1], c[2] + n[2])
    f.add(Geo().capsule((-2.0, 1.0, 47.0), (c[0] + 2.0, c[1] + 1.0, c[2] - 2.0), 1.0), KD.GUNMETAL, "body", 0, 1,
          finish="metal")
    # (the bowl a shallow lens: its concave face, turned to the camera, rendered dark in the toon light)
    f.add(Geo().lathe([(0, -1.2), (8.2, -0.5), (9.2, 0.5), (8.2, 1.3), (0, 1.9)], c, tip, segs=24), KD.CER_LIT[0], "body",
          0, 1, finish="gloss", outline=0.4)
    f.add(Geo().lathe([(8.4, -0.4), (9.8, 0.1), (9.8, 1.0), (8.4, 1.4)], c, tip, segs=24), KD.CHAR, "body", 0, 1, outline=0.3)
    f.add(Geo().capsule((c[0] + n[0] * 1.6, c[1] + n[1] * 1.6, c[2] + n[2] * 1.6),
                        (c[0] + n[0] * 6.2, c[1] + n[1] * 6.2, c[2] + n[2] * 6.2), 0.55), KD.CHAR, "body", 0, 1, outline=0)
    f.add(Geo().sphere((c[0] + n[0] * 6.6, c[1] + n[1] * 6.6, c[2] + n[2] * 6.6), 1.3, cuts=2), KD.CHAR_LT, "body", 0, 1,
          outline=0.3)
    # a second team band on the mast under the head (the dish's bowl is new silhouette; this keeps the team share)
    f.add(Geo().lathe([(0, 45.0), (4.7, 45.0), (4.7, 48.6), (0, 48.6)], (0, 0, 0), (0, 0, 1), segs=16), None, "body", 0, 1,
          team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 1), Geo().lathe([(0, 44.2), (4.9, 44.2), (4.9, 45.2), (0, 45.2)], (0, 0, 0),
                                                            (0, 0, 1), segs=16), outline=0)
    # the head: ceramic, a team cap with a team-dark lip, a dark glass visor with the mint eye, twin barrels
    f.add(Geo().blob((0, 0, SG_TOP + 4.0), (7.4, 7.0, 5.4), p=2.4), KD.CER_LIT[1], "body", 0, 1, finish="gloss")
    f.add(Geo().blob((-1.0, 0, SG_TOP + 7.6), (6.0, 7.2, 2.0), p=2.6), None, "body", 0, 1, team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 1), Geo().blob((-1.0, 0, SG_TOP + 6.4), (6.2, 7.4, 0.7), p=2.6), outline=0)
    f.add(Geo().blob((5.6, -3.0, SG_TOP + 4.6), (2.4, 3.6, 2.2), p=3.0), KD.GLASS_DK, "body", 0, 1, finish="gloss", outline=0.4)
    f.add(Geo().sphere((7.4, -4.4, SG_TOP + 5.0), 1.0, cuts=2), None, "body", 0, 1, glow=MINT, outline=0)
    g = Geo()
    for y in (-2.6, 2.6):
        g.capsule((3.0, y, SG_TOP + 6.0), (SG_MUZ[0] - 1.0, y, SG_MUZ[2]), 1.3, 1.0)
    f.add(g, KD.GUNMETAL, "body", 0, 1, finish="metal", outline=0.4)
    g = Geo()
    for y in (-2.6, 2.6):
        g.lathe([(0.8, 0), (2.0, 0.2), (2.0, 1.0), (1.0, 1.2)], (SG_MUZ[0] - 1.6, y, SG_MUZ[2] - 0.9),
                (SG_MUZ[0] - 0.6, y, SG_MUZ[2] - 0.3), segs=12)
    f.add(g, KD.STEEL_LT, "body", 0, 1, finish="metal", outline=0.3)
    f.add(Geo().blob((4.0, 0, SG_TOP - 14.0), (7.0, 6.0, 4.4), p=2.4, rot=(0, 40, 10)), KD.CER_SH[0], "body", 2, 2, finish="gloss")
    # rubble
    g = Geo()
    for k in range(6):
        g.blob((-12 + k * 6.0, -8 + (k % 2) * 10, 2.4), (4.4, 3.0, 2.4), p=3.0, rot=(0, 0, k * 47))
    f.add(g, KD.CER_MID[0], "rubble", finish="gloss")
    f.add(Geo().blob((12, -6, 3.0), (7.4, 6.0, 3.0), p=2.4), KD.CER_LIT[0], "rubble", finish="gloss")
    f.add(Geo().blob((-6, 8, 1.0), (6, 4, 0.8), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -12, 12, -10, 10, SG_TOP + 6, wood=KD.GUNMETAL, rope=KD.CHAR_LT)


SKYGUARD_PYLON = make("skyguard_pylon", "Skyguard Pylon", AGE, "tower", _skyguard, canvas=(240, 300), feet=(118, 266),
                      height=100, hit=(0, 30), material="metal", flag=(-16.0, 8.0, 0.0, 44.0), flag_len=16.0, foot=18.0,
                      yaw=-14.0, muzzle=SG_MUZ, lights=[((7.4, -4.4, SG_TOP + 5.0), 6, 1)], pole_fill=CHAR_LT,
                      tip_fill=MINT)


# ==================================================================================== Mech Bay (camp)
MW, MD, MH = 46.0, 26.0, 24.0
MB_VAULT_R, MB_VAULT_DROP = 15.8, 6.8      # the barrel vault: its radius and how far its axis sits under the eaves
MB_CRANE = (-MW / 2 - 1.0, 6.0)            # the jib crane's mast, on the plinth at the hangar's left end


# World wave D (the detail standard; opted in at the end): the hangar's three wall bands in a light split (the top
# band lit, the foot in shadow, about 20 levels apart: it was one white), the roof charcoal; the team roof band with a
# team-dark lower lip and the hex; the rolling shutter (the door family) in team with team-dark slats (two tones, it
# had pale stripes); the mint hazard light a small lamp where the code's light glows; bold pale chevrons (6 lu)
# beside the door. The game-scale pass: the roof a barrel vault (the dome and the pale crane boom read as a flat-iron
# and its handle), the crane a dark jib with a counterweight and a hook.
MB_KINDS = {KD.CER_LIT[0]: "ceramic", KD.CER_MID[0]: "ceramic", KD.CER_SH[0]: "ceramic", KD.CHAR: "polymer",
            KD.CHAR_LT: "iron", KD.GUNMETAL: "iron", KD.STEEL_LT: "iron", KD.GLASS_DK: "glass", "team": "polymer"}


def _mech_bay(f):
    f.add(Geo().blob((0, 0, 1.6), (MW / 2 + 6, MD / 2 + 4, 1.6), p=4.0), KD.CHAR, "body", 0, 3, outline=0.5)
    for (z0, z1, st, tone) in ((1.6, 10.0, 4, KD.CER_SH[0]), (10.0, 18.0, 3, KD.CER_MID[0]), (18.0, MH, 2, KD.CER_LIT[0])):
        f.add(Geo().blob((0, 0, (z0 + z1) / 2), (MW / 2, MD / 2, (z1 - z0) / 2 + 0.2), p=6.0), tone, "body", 0,
              min(3, st - 1), finish="gloss", outline=0.5)
        if st <= 3:
            g = Geo()
            for k in range(6):
                g.blob((MW / 2 + 6 + (k % 3) * 5, -MD / 2 + k * 4.0, 2.4), (3.4, 2.4, 2.0), p=3.0, rot=(0, 0, k * 30))
            f.add(g, KD.CER_SH[0], "body", st, 3, finish="gloss")
    # the roof a barrel vault along the hangar (a segment of a cylinder, 9 lu high: the hangar's own shape, where the
    # shipped dome read as a flat-iron at game scale); the left half falls at 66%
    for (x0, x1, st) in ((-MW / 2 - 1.4, MW / 2 + 1.4, 0), (-MW * 0.1, MW / 2 + 1.4, 1)):
        g = Geo().lathe([(0, 0), (MB_VAULT_R, 0), (MB_VAULT_R, x1 - x0), (0, x1 - x0)], (x0, 0, MH - MB_VAULT_DROP),
                        (x1, 0, MH - MB_VAULT_DROP), segs=28)
        g.clip((0, 0, MH), (0, 0, -1))
        f.add(g, KD.CHAR_LT, "body", st, st, outline=0.5)
    # a team-dark gutter along the vault's front eave (the vault's corners cost the team share some points)
    look.team_part(f.rig, f.group("body", 0, 1), Geo().blob((0, -MD / 2 - 1.5, MH + 0.5), (MW / 2 + 0.6, 0.8, 0.8), p=4.0),
                   outline=0)
    # (the band a little deeper: the crane's mast on the sky cost the team share some points)
    f.add(Geo().blob((0, -MD / 2 - 0.2, MH - 2.9), (MW / 2 - 1.0, 0.9, 2.8), p=4.0), None, "body", 0, 1, team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 1), Geo().blob((0, -MD / 2 - 0.3, MH - 6.1), (MW / 2 - 0.8, 0.9, 0.7), p=4.0),
                   outline=0)
    _hex(f, (MW / 2 - 7.0, MH - 2.9), 0.6, -MD / 2 - 1.2, lo=0, hi=1)
    # the doorway and the team rolling shutter in two tones (door family: closed, half, open)
    f.add(Geo().blob((-6.0, -MD / 2 + 0.2, 8.6), (8.0, 0.6, 8.0), p=4.0), KD.GLASS_DK, "body", 0, 3, outline=0)
    for i, frac in enumerate((1.0, 0.5, 0.08)):
        h = 8.0 * frac
        g = Geo().blob((-6.0, -MD / 2 - 1.0, 16.6 - h), (8.0, 0.8, h), p=4.0)
        f.add(g, None, "door", i, i, team=True, outline=0.4)
        g = Geo()
        nz = max(1, int(h * 2 / 3.0))
        for k in range(nz):
            g.blob((-6.0, -MD / 2 - 1.8, 16.6 - 2 * h + 1.5 + k * 3.0), (7.6, 0.3, 0.45), p=3.0)
        look.team_part(f.rig, f.group("door", i, i), g, outline=0)
    # the jib crane on the plinth at the hangar's left end, dark on the sky (the shipped pale boom over the dome read as a
    # flat-iron's handle): a tall gunmetal mast, a slim jib reaching out past the hangar's end with its counterweight
    # over the roof, the cable and a hook block with a lit steel hook (inside the fort's width: forts keep it to 3 lu)
    cx, cy = MB_CRANE
    f.add(Geo().capsule((cx, cy, 6.0), (cx, cy, MH + 30.0), 1.4), KD.GUNMETAL, "body", 0, 1, finish="metal")
    f.add(Geo().capsule((cx + 5.0, cy + 0.4, MH + 28.8), (cx - 6.2, cy - 1.0, MH + 30.0), 0.9), KD.GUNMETAL, "body", 0, 1,
          finish="metal")
    f.add(Geo().blob((cx + 5.6, cy + 0.4, MH + 27.2), (2.4, 2.0, 2.2), p=4.0), KD.CHAR, "body", 0, 1, outline=0.3)
    hx, hy = cx - 4.8, cy - 0.8
    f.add(Geo().capsule((hx, hy, MH + 30.0), (hx, hy, MH + 19.0), 0.3), KD.CHAR, "body", 0, 1)
    f.add(Geo().blob((hx, hy, MH + 18.2), (1.5, 1.2, 1.3), p=4.0), KD.CHAR_LT, "body", 0, 1, outline=0.3)
    f.add(Geo().lathe([(0, 0), (1.5, 0.4), (1.1, 2.2), (0, 2.4)], (hx, hy, MH + 14.4), (hx, hy, MH + 16.8), segs=12),
          KD.STEEL_LT, "body", 0, 1, finish="metal")
    # the hazard lamp (the code's light) and bold chevrons beside the door
    f.add(Geo().blob((MW / 2 - 2.0, -MD / 2 - 0.6, MH + 1.0), (2.0, 1.4, 1.2), p=3.0), KD.CHAR, "body", 0, 2, outline=0.3)
    f.add(Geo().sphere((MW / 2 - 2.0, -MD / 2 - 1.4, MH + 1.8), 1.3, cuts=3), None, "body", 0, 2, glow=KD.MINT_LAMP, outline=0)
    g = Geo()
    for k in range(2):
        z = 4.0 + k * 6.4
        g.slab([(3.0, z - 2.2), (6.4, z + 0.4), (9.8, z - 2.2), (9.8, z), (6.4, z + 2.6), (3.0, z)], -MD / 2 - 1.0, 0.5)
    f.add(g, KD.HAZARD_LT, "body", 0, 2, outline=0)
    # rubble
    g = Geo()
    for k in range(12):
        g.blob((-18 + (k * 9) % 40, -12 + (k * 5) % 22, 2.0 + (k % 3) * 0.8), (3.6, 2.6, 1.8), p=3.0, rot=(0, 0, k * 29))
    f.add(g, KD.CER_MID[0], "rubble", finish="gloss")
    f.add(Geo().blob((0, 0, 2.4), (MW / 2 - 4, MD / 2 - 3, 2.4), p=4.0), KD.CHAR, "rubble")
    f.add(Geo().blob((-8, -12, 1.4), (8, 5, 1.0), p=3.0), None, "rubble", team=True)
    scaffold(f, -MW / 2 - 3, MW / 2 + 3, -MD / 2 - 3, MD / 2 + 3, MH + 8, levels=1, wood=KD.GUNMETAL, rope=KD.CHAR_LT)


MECH_BAY = make("mech_bay", "Mech Bay", AGE, "camp", _mech_bay, canvas=(300, 250), feet=(150, 214), height=76, hit=(0, 16),
                material="metal", flag=(20.0, 12.0, 0.0, 64.0), flag_len=18.0, foot=28.0, yaw=-24.0,
                lights=[((MW / 2 - 2.0, -MD / 2 - 1.0, MH + 1.6), 8, 2)], pole_fill=CHAR_LT, tip_fill=MINT,
                extra_meta={"flag": {"crumbleMax": 2, "z": "front"}})


FORTS = [HARDLIGHT_BARRIER, SENTRY_PYLON, CLONE_BAY, GRAV_MIRE, SKYGUARD_PYLON, MECH_BAY]

# world wave D: the items brought to the detail standard (look_world.opt_in; the others render as before)
KW.banner_hems(HARDLIGHT_BARRIER, (-10.0, 0.0, 0.0), 84.0, 20.0, 10.0)
LW.opt_in(HARDLIGHT_BARRIER, HL_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
KW.banner_hems(SENTRY_PYLON, (-9.0, 8.0, 14.0), 42.0, 12.0, 10.0)
LW.opt_in(SENTRY_PYLON, SP_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(CLONE_BAY, (-30.0, 16.0, 0.0), 58.0, 18.0, 10.0)
LW.opt_in(CLONE_BAY, CB_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(GRAV_MIRE, GM_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(SKYGUARD_PYLON, (-16.0, 8.0, 0.0), 44.0, 16.0, 10.0)
LW.opt_in(SKYGUARD_PYLON, SG_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(MECH_BAY, (20.0, 12.0, 0.0), 64.0, 18.0, 10.0)
LW.opt_in(MECH_BAY, MB_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
