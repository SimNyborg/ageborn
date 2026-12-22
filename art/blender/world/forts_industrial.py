"""Industrial forts in the cartoon style (DESIGN A16.14.4; the MVP release check flagged the realistic ones;
CONTENT_PLAN 5.5 adds the Rail Barricade and the Tesla Pylon).

Built with `world/fort_toon.py` (the cartoon unit look, the fort sheet contract of
`src/visuals/fortViews/atlasFortView.ts`). Heights, hit points, flag and crew points follow the realistic forts
they replace, so the game's placement and the crew on the nest line up unchanged. Palette: the Industrial
turrets' iron, coal, brick, brass and sandbag khaki (under 40% saturation, A11 colour rule); team colour on
painted sheets and plates, each with a cream cog.

  trench_parapet    wall   a timber revetment topped with sandbags on an earth bank, a team corrugated sheet,
                           barbed wire on iron pickets in front
  sniper_nest       tower  a riveted iron lattice tower with a timber deck and a team shield plate; a Carbineer crew
  recruiting_depot  camp   a brick hut with a slate roof and a smoking chimney, a team poster board, a gas lamp,
                           team bunting; the plank door swings open
  tripwire_charge   trap   an ammunition box charge dug in, a tripwire across the lane between two pickets
  rail_barricade    wall   (heavy) stacked sleepers and steel rails, two rail hedgehogs, a team buffer beam with
                           hazard stripes
  tesla_pylon       tower  (crewless, chain) an iron lattice pylon with brass coil rings and a glowing copper
                           sphere on top (the muzzle the arcs leave from)

Run: `<venv>/bin/python art/blender/world/render_forts.py --age industrial --out <scratch> [--only a,b] [--install]`.
"""
import math

from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wc as KC
from world import look_world as LW
from world.common import rock
from world.fort_toon import make, scaffold

AGE = "industrial"
IRON = "#5B6168"
IRON_LT = "#7E858E"
IRON_DK = "#454A51"
COAL = "#2E2D31"
CREAM = "#E6DFCE"
BRICK = "#8E6A62"
BRICK_LT = "#A07C72"
BRICK_DK = "#735852"
MORTAR = "#B9AFA2"
SLATE = "#4A4950"
SLATE_LT = "#5E5D66"
COPPER = "#A87050"
BRASS = "#A8976A"
BRASS_LT = "#C2B286"
TIMBER = "#8E7660"
TIMBER_DK = "#6A5848"
KHAKI = "#B4A886"
KHAKI_DK = "#94896C"
EARTH = "#8A7A66"
EARTH_DK = "#6E604F"
CONCRETE = "#A9A59C"
STRIPE_DK = "#2F2E33"
STRIPE_LT = "#D9CFA8"
KC_STEEL = "#A3AAB2"       # bright worked steel (kit_wc.STEEL): a slit frame, the buffers' faces
WIRE = "#3C3A3A"
FIRE = "#FFE3B0"
ARC = "#E4DAFF"
SCORCH = "#4A423A"


def _cog(f, c, s, y, fam="body", lo=0, hi=1):
    """A cream cog on a team surface facing -y: a toothed wheel with a dark hub hole."""
    x, z = c
    g = Geo().star((x, y, z), 3.0 * s, 2.3 * s, 0.6, points=8)
    g.lathe([(0, -0.4), (2.4 * s, -0.4), (2.4 * s, 0.4), (0, 0.4)], (x, y, z), (x, y - 0.01, z), segs=20)
    f.add(g, CREAM, fam, lo, hi, outline=0.2)
    f.add(Geo().blob((x, y - 0.55, z), (0.9 * s, 0.3, 0.9 * s), p=2.0), COAL, fam, lo, hi, outline=0)


def _cog_x(f, c, s, x, fam="body", lo=0, hi=1):
    """The same cog on a team surface facing +x (the lane side)."""
    y, z = c
    g = Geo().star((x, y, z), 3.0 * s, 2.3 * s, 0.6, points=8, rot=(0, 0, 90))
    f.add(g, CREAM, fam, lo, hi, outline=0.2)
    f.add(Geo().blob((x + 0.55, y, z), (0.3, 0.9 * s, 0.9 * s), p=2.0), COAL, fam, lo, hi, outline=0)


def _sandbag(g, x, y, z, ln=9.0, ang=0.0):
    """One plump sandbag (a pillow blob) along `ang` degrees in the ground plane."""
    g.blob((x, y, z), (ln * 0.5, 3.0, 2.0), p=2.6, rot=(0, 0, ang))
    return g


def _wire(f, pts, lo, hi, fam="body", r=0.35):
    """Barbed wire: a loose zigzag of thin strands with little barbs."""
    g = Geo()
    for (a, b) in zip(pts, pts[1:]):
        g.capsule(a, b, r)
        mx, my, mz = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
        g.capsule((mx - 0.5, my, mz - 0.8), (mx + 0.5, my, mz + 0.8), r * 0.7)
    f.add(g, "#6E6C6A", fam, lo, hi, outline=0.15)


# ============================================================================== Trench Parapet (wall)
# World wave C (the detail standard; opted in below): the sandbags in three tones (the top course a lit khaki, the
# middle khaki, the foot row darker: a lit top and a dark foot), each with its tied ends; the corrugated sheets in two
# tones (lit ridges and dark valleys: the team sheet's valleys in team-dark, so its team area holds), a dark iron
# loophole plate with a slit in the top course (a new shape, dark on the light bags), stones bedded in the earth
# bank, iron eyes on the wire pickets, the flag's team-dark hem (kit_wa.banner_hems). Second pass: weeds in the bank
# (wave A's fort grass), and the stages add breaks, not only falls: each fallen plank leaves a snapped stump with a
# fresh-split top (light on the dark timber), and a split bag of the slumped top course runs sand down the grey
# sheet into a pale heap on the bank.
SAND_LT = "#C6BA98"
STONE_BANK = "#A8A194"
# Job 2 (game scale): the light split (kit_wc's note): the planks in three tone groups, lit at the near end, a mid group,
# a shadowed group at the far end (two close tones each, so the planks still read one by one), their feet stained dark
# up to 11-13 lu (a core shadow toward the base: a value step with no line), the sheets' feet a step darker (the team
# sheet's in team-dark, its team area kept); a trench sign (a cream board with a dark stencilled arrow, 10 x 8 lu: light
# on the dark planks) on the far end's planks.
TP_LEAN = 4.0
TP_PLANK = (("#C2A98E", "#B8A085"), ("#9C846D", "#937B64"), ("#7E6956", "#76614F"))
TP_FOOT = "#4E4036"
SIGN_LT = "#DDD3B6"
TP_KINDS = {TIMBER: "wood", TIMBER_DK: "wood", KHAKI: "cloth", KHAKI_DK: "cloth", SAND_LT: "cloth", EARTH: "leather",
            EARTH_DK: "leather", IRON: "iron", IRON_LT: "iron", IRON_DK: "iron", "#6E6C6A": "iron",
            STONE_BANK: "stone", BRASS_LT: "bronze", KC.GRASS: "fur", KC.TIP: "wood", KC.SAND: "cloth",
            TP_PLANK[0][0]: "wood", TP_PLANK[0][1]: "wood", TP_PLANK[1][0]: "wood", TP_PLANK[1][1]: "wood",
            TP_PLANK[2][0]: "wood", TP_PLANK[2][1]: "wood", TP_FOOT: "wood", SIGN_LT: "wood",
            "team": "cloth"}


def _tied(ties, x, y, z, ln=9.0, ang=0.0):
    """The two tied ends of a `_sandbag` (pinched knots at its ends, along its length)."""
    a = math.radians(ang)
    for s_ in (-1, 1):
        ties.blob((x + s_ * ln * 0.47 * math.cos(a), y + s_ * ln * 0.47 * math.sin(a), z + 0.25), (1.0, 1.35, 1.35),
                  p=2.2)


def _trench_parapet(f):
    f.add(Geo().blob((-4, 0, 0), (18, 42, 6.0), p=2.4), EARTH, "body", 0, 3)          # the spoil bank
    f.add(Geo().blob((-4, 0, 0), (21, 45, 4.6), p=2.4), EARTH, "rubble")
    g = Geo()                                                                          # stones bedded in the bank
    for x, y, r in ((12.0, -30.0, 2.6), (13.5, -18.0, 2.0), (12.5, 25.0, 2.4), (8.5, 36.0, 2.1)):
        rock(g, (x, y, 2.4), (r, r * 1.2, r * 0.8), seed=int(abs(y)), jag=0.2, p=3.0)
    f.add(g, STONE_BANK, "body", 0, 3, outline=0.3)
    f.add(KC.weeds_geo([(11.2, -38.0, 3.0), (12.0, -24.0, 2.8), (12.4, -11.5, 2.6), (12.0, 19.0, 2.7),
                        (10.4, 31.0, 3.0)], seed=3), KC.GRASS, "body", 0, 3, outline=0.4)    # (second pass) weeds
    # the timber revetment: upright planks that tip over toward the lane as the wall breaks; (job 2) in the light
    # split's tone groups, their feet stained
    for i in range(12):
        y = -33.0 + i * 6.0
        st = 4 if i in (0, 11) else [2, 3, 4, 3, 1, 3, 2, 4, 3, 1, 3, 2][i]
        tone = TP_PLANK[0 if i <= 3 else (1 if i <= 7 else 2)][i % 2]

        def make_(fallen, y=y, i=i, tone=tone):
            if not fallen:
                return Geo().blob((0.4, y, 14.0), (1.3, 2.75, 14.0), p=4.0, rot=(0, -TP_LEAN, 0)), tone
            return Geo().blob((16.0 + (i % 3) * 3, y + (i % 2) * 2 - 1, 1.3), (13.0, 2.75, 1.2), p=4.0,
                              rot=(0, 0, (i % 3 - 1) * 14)), TIMBER_DK
        f.breakable(make_, st)
        foot = Geo().blob((0.4, y, 14.0), (1.42, 2.87, 14.1), p=4.0, rot=(0, -TP_LEAN, 0))
        f.add(foot.clip((0, 0, 11.0 + (i * 7 % 3) * 0.8), (0, 0, 1)), TP_FOOT, "body", 0, min(3, st - 1), outline=0)
        if st <= 3:          # (second pass) the snapped stump it leaves, its top split fresh: a break, not only a fall
            h = 9.0 + (i * 7 % 5) * 0.7
            f.add(Geo().blob((0.4, y, h / 2), (1.3, 2.75, h / 2), p=4.0), TIMBER_DK, "body", st, 3, outline=0.4)
            f.add(KC.splinters_geo(0.4, y, h, w=2.3, seed=i), KC.TIP, "body", st, 3, outline=0.3)
    g = Geo()
    for y in (-34.0, -12.0, 12.0, 34.0):
        g.capsule((-1.6, y, -1.0), (-2.4, y, 31.0), 1.3)
    f.add(g, TIMBER_DK, "body", 0, 3, outline=0.4)
    # sandbags: two courses along the top (they slump first), one in front of the planks; three tones
    for row, (x, z, st, col) in enumerate(((-2.4, 30.0, 1, KHAKI), (-2.4, 34.0, 1, SAND_LT), (6.2, 2.2, 3, KHAKI_DK))):
        g, ties = Geo(), Geo()
        n = 8 if row < 2 else 7
        for k in range(n):
            y = -35.0 + (k + (0.5 if row == 1 else 0.0)) * (70.0 / (n - (1 if row == 1 else 0)))
            if row == 1 and y > 32:
                continue
            _sandbag(g, x, y, z)
            _tied(ties, x, y, z)
        f.add(g, col, "body", 0, st - 1)
        f.add(ties, KHAKI_DK if col != KHAKI_DK else TIMBER_DK, "body", 0, st - 1, outline=0.15)
    g, ties = Geo(), Geo()
    for k in range(5):
        x, y, z, a = -2.4 + (k % 2) * 3.0, -20.0 + k * 9.0, 22.0 + (k % 2) * 2.2, 10 * (k - 2)
        _sandbag(g, x, y, z, ang=a)
        _tied(ties, x, y, z, ang=a)
    f.add(g, KHAKI, "body", 1, 1)                                                      # 66%: the top slumped
    f.add(ties, KHAKI_DK, "body", 1, 1, outline=0.15)
    # (second pass) a split bag of the slumped course runs sand down the grey sheet into a heap on the bank (66%),
    # the heap stays after
    f.add(KC.spill_geo((3.8, -26.0, 21.0), (4.8, -26.0, 6.2)), KC.SAND, "body", 1, 1, outline=0.3)
    f.add(KC.heap_geo((6.6, -26.0, 5.6), (4.2, 3.8, 1.7)), KC.SAND, "body", 1, 3, outline=0.3)
    # the loophole plate in the top course: dark iron with a slit (a new shape, dark on the lit bags)
    f.add(Geo().blob((2.4, 17.0, 32.6), (0.8, 3.8, 3.0), p=4.0), IRON_DK, "body", 0, 0, outline=0.35, finish="metal")
    f.add(Geo().blob((3.25, 17.0, 33.0), (0.3, 2.0, 0.55), p=3.0), COAL, "body", 0, 0, outline=0)
    # a corrugated iron sheet (grey) and a team-painted one with a cream cog, nailed over the planks: lit ridges over
    # dark valleys (the team sheet's valleys in team-dark: two tones, its team area kept)
    for (y0, y1, team, lo, hi) in ((-30.0, -14.0, False, 0, 2), (-6.0, 14.0, True, 0, 1)):
        ridge, valley, foot = Geo(), Geo(), Geo()
        for k in range(5):
            yy = y0 + (k + 0.5) * (y1 - y0) / 5
            (ridge if k % 2 == 0 else valley).blob((2.4 + (0.15 if k % 2 == 0 else 0.0), yy, 13.0),
                                                     (0.9, (y1 - y0) / 10 + 0.3, 11.0), p=2.2)
            foot.blob((2.47 + (0.15 if k % 2 == 0 else 0.0), yy, 13.0), (0.98, (y1 - y0) / 10 + 0.36, 11.07), p=2.2)
        foot.clip((0, 0, 10.6), (0, 0, 1))         # (job 2) the sheet's foot a step darker: the core shadow
        if team:
            f.add(ridge, None, "body", lo, hi, team=True, outline=0.35)
            look.team_part(f.rig, f.group("body", lo, hi), valley, outline=0.35)
            look.team_part(f.rig, f.group("body", lo, hi), foot, outline=0)
        else:
            f.add(ridge, IRON_LT, "body", lo, hi, outline=0.35, finish="metal")
            f.add(valley, IRON, "body", lo, hi, outline=0.35, finish="metal")
            f.add(foot, IRON_DK, "body", lo, hi, outline=0, finish="metal")
    _cog_x(f, (4.0, 14.0), 1.5, 3.4, lo=0, hi=1)
    # (job 2) a trench sign on the far end's planks: a cream board with a dark stencilled arrow toward the lane (light
    # on the dark planks, 10 x 8 lu); it lies on the bank once its plank falls
    f.add(Geo().blob((2.25, 28.6, 16.4), (0.45, 5.1, 4.0), p=5.0), SIGN_LT, "body", 0, 2, outline=0.4)
    f.add(KC.arrow_slab(24.8, 32.6, 16.4, 1.7, 3.4, 2.75, depth=0.3, on_x=True), COAL, "body", 0, 2, outline=0)
    f.add(Geo().blob((9.5, 29.0, 1.4), (5.1, 4.0, 0.45), p=5.0, rot=(0, 0, 18)), SIGN_LT, "body", 3, 3, outline=0.4)
    f.add(Geo().blob((3.0, 2.0, 9.0), (1.0, 8.0, 7.0), p=3.0, rot=(18, 0, 0)), None, "body", 2, 2, team=True, outline=0.35)
    # barbed wire on angle-iron pickets in front (the lane side), each with an iron eye at its head
    g = Geo()
    for y in (-30.0, -10.0, 10.0, 30.0):
        g.capsule((22.0, y, 0), (22.0, y, 12.0), 0.6)
        g.lathe([(0.9, -0.35), (1.5, 0.0), (0.9, 0.35), (0.5, 0.0)], (22.0, y, 12.6), (22.0, y + 0.01, 12.6), segs=10)
    f.add(g, IRON_DK, "body", 0, 2, outline=0.3, finish="metal")
    # (second pass) a gas-alarm gong at the near end: a brass shell case hung from an iron arm on the end post (bright
    # brass on the dark timber: a new shape that reads at 50 px), its striker hanging beside it
    g = Geo().capsule((-1.0, -36.0, 26.0), (5.6, -36.0, 26.0), 0.55)
    g.capsule((5.0, -36.0, 26.0), (5.0, -36.0, 23.2), 0.3)
    f.add(g, IRON_DK, "body", 0, 1, outline=0.3, finish="metal")
    f.add(Geo().lathe([(0, 0), (2.5, 0.3), (2.7, 1.6), (2.4, 7.4), (1.4, 8.2), (0, 8.2)], (5.0, -36.0, 14.8),
                      (5.0, -36.0, 23.0), segs=16), BRASS_LT, "body", 0, 1, outline=0.4, finish="metal")
    f.add(Geo().capsule((7.6, -35.0, 22.6), (8.0, -35.0, 16.4), 0.45), TIMBER_DK, "body", 0, 1, outline=0.25)
    pts = [(22.0, -34.0 + k * 8.5, 7.0 + (2.0 if k % 2 else -1.4)) for k in range(9)]
    _wire(f, pts, 0, 1, r=0.28)
    # rubble: sandbags, planks and the team sheet
    g = Geo()
    for k in range(10):
        _sandbag(g, -6 + (k * 7) % 26, -32 + k * 7.0, 2.0, ang=k * 37)
    f.add(g, KHAKI, "rubble")
    g = Geo()
    for k in range(4):
        g.blob((4 + k * 4, -20 + k * 12, 1.2 + k * 0.3), (2.8, 13.0, 1.0), p=4.0, rot=(0, 0, (k - 1.5) * 22))
    f.add(g, TIMBER_DK, "rubble")
    f.add(Geo().blob((20, 4, 1.2), (10, 7, 0.9), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -10, 8, -40, 40, 40)


TRENCH_PARAPET = make("trench_parapet", "Trench Parapet", AGE, "wall", _trench_parapet, canvas=(300, 250),
                      feet=(150, 218), height=80, hit=(3, 26), material="wood", flag=(-8.0, 0.0, 0.0, 76.0),
                      flag_len=22.0, foot=28.0, yaw=-38.0, pole_fill=TIMBER_DK, tip_fill=BRASS_LT)


# ================================================================================= Sniper Nest (tower)
PZ = 46.0


def _lattice(f, legs, z0, z1, lo, hi, r=1.3, fill=IRON_LT, fills=None):
    """Four splayed iron legs with X braces between them (z0..z1). (Job 2) `fills` = (front, side, back): the light
    split, the front face toward the camera (legs 0 and 1 and their braces) lit, the lane side mid, the back and the far
    side dark."""
    fr, sd, bk = fills or (fill, fill, fill)
    gs = {}
    for i, (x, y) in enumerate(legs):
        gs.setdefault(fr if i in (0, 1) else (sd if i == 3 else bk), Geo()).capsule((x * 1.3, y * 1.3, z0), (x, y, z1),
                                                                                   r, r * 0.85)
    for zz0, zz1 in ((z0 + 2, (z0 + z1) / 2), ((z0 + z1) / 2, z1 - 1)):
        def at(x, y, z):
            t = (z - z0) / max(1.0, z1 - z0)
            k = 1.3 - 0.3 * t
            return (x * k, y * k, z)
        for (a, b), tone in (((legs[0], legs[1]), fr), ((legs[1], legs[3]), sd), ((legs[3], legs[2]), bk),
                             ((legs[2], legs[0]), bk)):
            g = gs.setdefault(tone, Geo())
            g.capsule(at(a[0], a[1], zz0), at(b[0], b[1], zz1), r * 0.5)
            g.capsule(at(b[0], b[1], zz0), at(a[0], a[1], zz1), r * 0.5)
    for tone, g in gs.items():
        f.add(g, tone, "body", lo, hi, outline=0.35)


CRATE_LT = "#B49A78"        # (second pass) pale crate timber, a step lighter than TIMBER


# World wave C (the detail standard; opted in below): the lattice, deck, ladder and lamp take their kinds; the sandbags
# on the deck with tied ends; the shield plate in two tones (a team-dark top rim over the team plate, its team area
# kept; a little larger than shipped, as v4's line costs team; a steel slit frame cost the front frames 2 points of
# team and was dropped); the flag's team-dark hem. Second pass: two pale ammunition crates stacked at the foot (light
# timber with dark iron bands: a new shape that reads at 50 px), each with a team stencil panel that pays for the area
# the crates and the weeds round the footings add (stones there cost the body frame 0.5 points of team share).
# Job 2 (game scale): the lattice's light split (the front face's legs and braces lit, the lane side mid, the back
# dark: the front X braces stand out against the tower's dark core) and a hessian screen lashed across the front lattice
# under the deck (a sniper's hide: pale on the dark lattice, 21 x 11 lu; the lattice's silhouette is solid, so it costs
# no team share), torn and hanging on the buckled tower at 33%.
LAT_LT = "#979EA7"
HESSIAN = "#BFB18C"
HESSIAN_DK = "#9E916E"
SN_KINDS = {IRON: "iron", IRON_LT: "iron", IRON_DK: "iron", TIMBER: "wood", TIMBER_DK: "wood", KHAKI: "cloth",
            KHAKI_DK: "cloth", CONCRETE: "stone", BRASS_LT: "bronze", KC.GRASS: "fur",
            CRATE_LT: "wood", LAT_LT: "iron", HESSIAN: "cloth", HESSIAN_DK: "cloth", "team": "iron"}


def _sniper_nest(f):
    legs = [(-10.0, -9.0), (10.0, -9.0), (-10.0, 9.0), (10.0, 9.0)]
    g = Geo()
    for (x, y) in legs:
        g.lathe([(3.4, 0), (3.4, 2.6), (2.6, 3.4), (0, 3.4)], (x * 1.3, y * 1.3, 0), (x * 1.3, y * 1.3, 3.4), segs=14)
    f.add(g, CONCRETE, "body", 0, 3)                                                   # footings
    # (second pass) weeds round the footings; two pale ammunition crates stacked at the foot, team stencil panels
    f.add(KC.weeds_geo([(-16.5, -14.0, 0.2, 0.9), (-3.0, -15.5, 0.2, 0.85), (9.0, -15.5, 0.2, 0.9),
                        (15.6, 7.0, 0.2, 0.85)], seed=13), KC.GRASS, "body", 0, 3, outline=0.4)
    for (cx, cy, cz, rz, lo, hi) in ((4.0, -16.0, 2.6, 6, 0, 3), (3.4, -15.6, 7.6, -8, 0, 1)):
        f.add(Geo().blob((cx, cy, cz), (4.2, 2.8, 2.5), p=5.0, rot=(0, 0, rz)), CRATE_LT, "body", lo, hi, outline=0.4)
        g = Geo()
        for dx in (-2.6, 2.6):
            g.blob((cx + dx, cy - 0.15, cz), (0.55, 2.95, 2.6), p=4.0, rot=(0, 0, rz))
        f.add(g, IRON_DK, "body", lo, hi, outline=0.2, finish="metal")
        f.add(Geo().blob((cx, cy - 2.85, cz), (1.9, 0.3, 1.5), p=4.0, rot=(0, 0, rz)), None, "body", lo, hi, team=True,
              outline=0.2)
    sn_fills = (LAT_LT, IRON, IRON_DK)
    _lattice(f, legs, 2.0, PZ, 0, 1, fills=sn_fills)
    # 33%: the tower buckles, the deck drops to half height; 12%: a stump of legs
    _lattice(f, [(-10.0, -9.0), (10.0, -9.0), (-10.0, 9.0), (10.0, 9.0)], 2.0, 30.0, 2, 2, fills=sn_fills)
    _lattice(f, legs, 2.0, 14.0, 3, 3, fills=sn_fills)
    # (job 2) the hessian screen across the front lattice under the deck, lashed at its corners; torn at 33%
    f.add(Geo().blob((0.0, -10.35, 38.8), (10.2, 0.45, 5.5), p=3.2, rot=(-3.5, 0, 0)), HESSIAN, "body", 0, 1,
          outline=0.4)
    g = Geo()                                       # two folds where it sags between the lashings, and the sniper's slot
    for x in (-3.4, 3.8):
        g.blob((x, -10.75, 37.4), (0.55, 0.3, 3.8), p=2.4, taper=(1.0, 0.4))
    f.add(g, HESSIAN_DK, "body", 0, 1, outline=0)
    f.add(Geo().blob((0.4, -10.9, 41.2), (5.0, 0.3, 0.75), p=4.0), COAL, "body", 0, 1, outline=0)
    g = Geo()
    for (x, z) in ((-9.6, 43.6), (9.6, 43.6), (-10.1, 34.0), (10.1, 34.0)):
        g.blob((x, -10.9, z), (0.9, 0.5, 1.4), p=2.2)
    f.add(g, TIMBER_DK, "body", 0, 1, outline=0.2)
    f.add(Geo().blob((-2.0, -10.0, 24.2), (7.4, 0.45, 4.2), p=3.0, rot=(-4, 0, 9)), HESSIAN, "body", 2, 2, outline=0.4)
    g = Geo()
    for (x, y) in legs:
        g.capsule((x, y, 30.0), (x + 6.0, y * 0.9, 38.0), 1.1)
    f.add(g, IRON_DK, "body", 2, 2, outline=0.35, finish="metal")
    # the deck (timber planks on an iron frame), sinking with the broken tower
    for (z, rot, lo, hi) in ((PZ, (0, 0, 0), 0, 1), (37.0, (0, 9, 0), 2, 2), (15.0, (0, -12, 4), 3, 3)):
        g = Geo()
        for k in range(5):
            g.blob((-12.0 + k * 6.0, 0, z + 0.9), (2.8, 14.0, 1.0), p=4.0)
        f.add(Geo().blob((0, 0, z + 0.9), (15.0, 14.0, 1.0), p=4.0, rot=rot), TIMBER_DK, "body", lo, hi, outline=0.3)
        if lo == 0:
            f.add(g, TIMBER, "body", lo, hi, outline=0.25)                             # planks over the frame
    g = Geo()
    for k in range(9):
        g.sphere((-13.0 + k * 3.25, -14.2, PZ + 0.6), 0.6, cuts=2)
    f.add(g, IRON_LT, "body", 0, 1, finish="metal", outline=0.15)                      # rivets on the deck edge
    # a ladder up the back
    g = Geo()
    for s in (-1, 1):
        g.capsule((-26.0, s * 3.5, 0), (-15.0, s * 3.5, PZ + 2.0), 0.55)
    for k in range(1, 10):
        t = k / 10
        g.capsule((-26.0 + 11 * t, -3.5, (PZ + 2) * t), (-26.0 + 11 * t, 3.5, (PZ + 2) * t), 0.4)
    f.add(g, IRON_DK, "body", 0, 1, finish="metal", outline=0.3)
    # sandbags on the back corners, a side plate and a lamp on a hook
    g, ties = Geo(), Geo()
    for (x, y) in ((-11.0, 9.0), (-11.0, -2.0), (11.0, 9.0)):
        _sandbag(g, x, y, PZ + 3.6, ln=8.0, ang=90)
        _tied(ties, x, y, PZ + 3.6, ln=8.0, ang=90)
    f.add(g, KHAKI, "body", 0, 1)
    f.add(ties, KHAKI_DK, "body", 0, 1, outline=0.15)
    f.add(Geo().blob((14.6, 0, PZ + 6.5), (1.0, 11.0, 5.0), p=4.0), None, "body", 0, 1, team=True, outline=0.4)
    f.add(Geo().blob((13.0, -4.0, 30.0), (1.0, 7.0, 4.0), p=4.0, rot=(0, 0, 0)), None, "body", 2, 2, team=True, outline=0.4)
    f.add(Geo().blob((12.0, -4.0, 4.0), (1.0, 6.0, 3.0), p=4.0, rot=(0, 30, 0)), None, "body", 3, 3, team=True, outline=0.4)
    f.add(Geo().capsule((-14.0, 12.0, PZ + 2.0), (-14.0, 12.0, PZ + 12.0), 0.5), IRON_DK, "body", 0, 1)
    f.add(Geo().blob((-14.0, 12.0, PZ + 10.4), (1.6, 1.6, 2.0), p=2.6), None, "body", 0, 1, glow=FIRE, outline=0.4)
    # the team shield plate across the front, drawn over the crew (front family), a slit and rivets
    for st in range(4):
        if st >= 3:
            continue
        z = PZ if st < 2 else 37.0
        w, h = ((13.0, 6.3), (13.0, 5.3), (8.3, 4.7))[st]     # (world wave C: a little larger, v4's line costs team)
        rot = ((0, 0, 0), (0, 0, 0), (12, 6, 0))[st]
        f.add(Geo().blob((0 if st < 2 else -4.0, -12.8, z + 7.4), (w, 0.9, h), p=4.0, rot=rot), None, "front", st, st,
              team=True, outline=0.5)
        if st < 2:                  # the plate in two tones (the shot-up, tilted plate keeps one)
            rim = Geo().blob((0, -13.55, z + 7.4 + h - 0.9), (w - 0.2, 0.3, 0.85), p=4.0, rot=rot)
            look.team_part(f.rig, f.group("front", st, st), rim, outline=0)
        if st < 2:
            f.add(Geo().blob((5.0, -13.8, z + 10.2), (2.8, 0.4, 0.7), p=3.0), COAL, "front", st, st, outline=0)
            g = Geo()
            for k in range(6):
                g.sphere((-11.0 + k * 4.4, -13.8, z + 12.4 - (st * 1.0)), 0.5, cuts=2)
            f.add(g, IRON_LT, "front", st, st, finish="metal", outline=0.15)
    _cog(f, (-4.0, PZ + 7.0), 1.2, -13.9, fam="front", lo=0, hi=1)
    # rubble: girders, the team plate, concrete
    g = Geo()
    for k in range(6):
        a = k * 1.1
        x0, y0 = -14 + k * 5.0, -9 + (k % 3) * 8.0
        g.capsule((x0, y0, 1.2), (x0 + 26 * math.cos(a), y0 + 18 * math.sin(a), 1.2), 1.2)
    f.add(g, IRON, "rubble", finish="metal")
    g = Geo()
    for k in range(6):
        rock(g, (-6 + k * 4.0, -8 + (k % 2) * 10, 1.8), (3.4, 2.8, 1.8), seed=20 + k, jag=0.2)
    f.add(g, CONCRETE, "rubble")
    f.add(Geo().blob((12, -8, 1.3), (11.6, 6.4, 0.9), p=4.0, rot=(0, 0, 18)), None, "rubble", team=True)   # (a touch larger)
    scaffold(f, -16, 16, -14, 14, PZ + 6)


SNIPER_NEST = make("sniper_nest", "Sniper Nest", AGE, "tower", _sniper_nest, canvas=(240, 260), feet=(118, 228),
                   height=100, hit=(0, 30), material="metal", flag=(-12.0, 10.0, 47.8, 32.0), flag_len=14.0, foot=18.0,
                   yaw=-14.0, crew=dict(visualId="unit.carbineer", at=(2.0, 0.0, 47.8), scale=0.6),
                   lights=[((-14.0, 12.0, PZ + 10.4), 7, 1)], pole_fill=IRON_DK, tip_fill=BRASS_LT)


# ============================================================================ Recruiting Depot (camp)
W, D, H = 44.0, 26.0, 22.0


def _bricks(z0, z1, skip_door=True, skip=None, group=None):
    """Cartoon bricks on the two faces the camera sees (-y and +x), courses z0..z1; `skip` = (x0, x1, za, zb) leaves a
    window opening on the -y face. (Job 2) `group(face, u, z)` (face "front" or "side", u the brick's x or y, z its
    centre) sorts the bricks into the light split's tone groups: returns {group: Geo} ({0: Geo} without it)."""
    gs = {}
    ch = 3.4
    ci = int(z0 // ch)
    z = ci * ch
    while z < z1 - 0.1:
        off = 3.4 if ci % 2 else 0.0
        x = -W / 2 + 1.0 - off
        while x < W / 2 - 1.0:
            cx = x + 3.3
            if -W / 2 + 1.5 < cx < W / 2 - 1.5 and not (skip_door and -10.0 < cx < 2.0 and z < 15.0) and not (
                    skip and skip[0] < cx < skip[1] and skip[2] < z + ch / 2 < skip[3]):
                k = group("front", cx, z + ch / 2) if group else 0
                gs.setdefault(k, Geo()).blob((cx, -D / 2 - 0.4, z + ch / 2), (3.0, 1.0, ch / 2 - 0.25), p=4.0)
            x += 6.8
        y = -D / 2 + 1.0 - off
        while y < D / 2 - 1.0:
            cy = y + 3.3
            if -D / 2 + 1.5 < cy < D / 2 - 1.5:
                k = group("side", cy, z + ch / 2) if group else 0
                gs.setdefault(k, Geo()).blob((W / 2 + 0.4, cy, z + ch / 2), (1.0, 3.0, ch / 2 - 0.25), p=4.0)
            y += 6.8
        ci += 1
        z += ch
    return gs


def _rd_group(face, u, z):
    """The depot's light split (job 2): the front face's upper courses lit (the left end more), a mid band, the foot
    courses in shadow; the lane side (in the toon light's shadow band) a group darker. A brick's seeded jitter keeps the
    groups' borders ragged, as courses of real brick are."""
    jit = ((int(u * 7.0 + z * 13.0) * 2654435761) % 1000) / 1000.0 * 0.12 - 0.06
    if face == "front":
        t = 0.30 * (u + W / 2) / W + 0.70 * (1.0 - z / H) + jit
    else:
        t = 0.30 + 0.70 * (1.0 - z / H) + jit
    return KC.lit_group(t, (0.36, 0.62))


# World wave C (the detail standard; opted in below): a lit window left of the door (warm glass in a dark frame with a
# stone sill: light on the brick, a new shape), the team bunting in two tones (every other pennant team-dark), the
# poster in a team-dark border, the bricks, slate, timber and iron in their kinds; the flag's team-dark hem. Second
# pass: the recruiting office's sign board on the roof ridge (team with a team-dark frame and cream lettering: a new
# shape that reads at 50 px against the dark slate; a cream board cost 0.3 points of visible team share), the window
# broken at 33% (dark, with pale shards: a break, not only a fall), weeds along the walls' foot.
GLASS = "#C9D1D3"           # (second pass) the broken window's shards
# Job 2 (game scale): the light split: the bricks in three tone groups (the front face's upper courses lit, the left
# end more, a mid band, the foot courses in shadow, the lane side a group darker), the mortar a soft joint near the mid
# brick (the pale grid read as fine texture over the split), the roof's near slope a lit slate over the dark far slope;
# the two crates by the door in pale timber with dark iron straps (light on the dark brick foot, 7 lu).
RD_BRICK = ("#AC897E", BRICK, BRICK_DK)
RD_MORTAR = "#9F8E84"
RD_SLATE_LT = "#64636E"
RD_KINDS = {BRICK: "stone", BRICK_DK: "stone", BRICK_LT: "stone", MORTAR: "stone", SLATE: "stone", SLATE_LT: "stone",
            TIMBER: "wood", TIMBER_DK: "wood", IRON_DK: "iron", BRASS_LT: "bronze", "#C2AE86": "cloth", KC.GRASS: "fur",
            GLASS: "glass", RD_BRICK[0]: "stone", RD_MORTAR: "stone", RD_SLATE_LT: "stone", CRATE_LT: "wood",
            "team": "cloth"}
RD_WIN = (-19.4, -13.0, 6.0, 15.0)      # the window opening on the front face: x0, x1, z0, z1


def _recruiting_depot(f):
    # the core walls (mortar colour shows between the bricks), in three bands that break from the top
    for (z0, z1, st) in ((0.0, 10.2, 4), (10.2, 17.0, 3), (17.0, H, 2)):
        f.add(Geo().blob((0, 0, (z0 + z1) / 2), (W / 2, D / 2, (z1 - z0) / 2 + 0.2), p=6.0), RD_MORTAR, "body", 0,
              min(3, st - 1), outline=0.5)
        for k, g in sorted(_bricks(z0, z1, skip=RD_WIN, group=_rd_group).items()):     # (job 2) the light split
            f.add(g, RD_BRICK[k], "body", 0, min(3, st - 1), outline=0.2)
        if st <= 3:
            g = Geo()
            for k in range(7):
                rock(g, (W / 2 + 6 + (k % 3) * 5, -D / 2 + k * 4.0, 1.8 + (k % 2) * 1.6), (3.0, 2.0, 1.8), seed=st * 9 + k,
                     jag=0.15)
            f.add(g, BRICK_DK, "body", st, 3)
    f.add(Geo().blob((0, -D / 2 + 0.2, 6.6), (5.6, 0.6, 7.0), p=4.0), COAL, "body", 0, 3, outline=0)   # the doorway
    x0, x1, wz0, wz1 = RD_WIN
    f.add(Geo().blob(((x0 + x1) / 2, -D / 2 - 0.5, (wz0 + wz1) / 2), ((x1 - x0) / 2 + 0.6, 0.6, (wz1 - wz0) / 2 + 0.6),
                     p=4.0), TIMBER_DK, "body", 0, 2, outline=0.3)                     # the window: frame, glass, bars
    f.add(Geo().blob(((x0 + x1) / 2, -D / 2 - 0.9, (wz0 + wz1) / 2), ((x1 - x0) / 2 - 0.6, 0.4, (wz1 - wz0) / 2 - 0.6),
                     p=4.0), None, "body", 0, 1, glow="#FFE0A8", outline=0)
    g = Geo().blob(((x0 + x1) / 2, -D / 2 - 1.3, (wz0 + wz1) / 2), (0.35, 0.3, (wz1 - wz0) / 2 - 0.6), p=3.0)
    g.blob(((x0 + x1) / 2, -D / 2 - 1.3, (wz0 + wz1) / 2), ((x1 - x0) / 2 - 0.6, 0.3, 0.35), p=3.0)
    f.add(g, TIMBER_DK, "body", 0, 1, outline=0)
    f.add(Geo().blob(((x0 + x1) / 2, -D / 2 - 1.2, wz0 - 0.9), ((x1 - x0) / 2 + 1.4, 1.2, 0.8), p=4.0), CREAM, "body",
          0, 2, outline=0.3)
    # (second pass) 33%: the window broken, dark with pale shards in its frame
    xm, zm = (x0 + x1) / 2, (wz0 + wz1) / 2
    f.add(Geo().blob((xm, -D / 2 - 0.85, zm), ((x1 - x0) / 2 - 0.6, 0.4, (wz1 - wz0) / 2 - 0.6), p=4.0), COAL, "body",
          2, 2, outline=0)
    g = Geo().slab([(x0 + 0.6, wz1 - 0.6), (x0 + 3.0, wz1 - 0.6), (x0 + 0.6, wz1 - 4.6)], -D / 2 - 1.15, 0.3)
    g.slab([(x1 - 0.6, wz0 + 0.6), (x1 - 0.6, wz0 + 4.2), (x1 - 2.6, wz0 + 0.6)], -D / 2 - 1.15, 0.3)
    g.slab([(xm - 1.4, wz1 - 0.6), (xm + 1.0, wz1 - 0.6), (xm - 0.4, wz1 - 5.2)], -D / 2 - 1.15, 0.3)
    f.add(g, GLASS, "body", 2, 2, outline=0.15)
    # a brick quoin trim and a door frame
    g = Geo()
    for x in (-W / 2, W / 2):
        g.blob((x, -D / 2, H / 2), (1.6, 1.6, H / 2), p=5.0)
    f.add(g, BRICK_LT, "body", 0, 1, outline=0.4)
    g = Geo().capsule((-10.4, -D / 2 - 1.2, 0), (-10.4, -D / 2 - 1.2, 14.6), 1.1)
    g.capsule((1.4, -D / 2 - 1.2, 0), (1.4, -D / 2 - 1.2, 14.6), 1.1)
    g.capsule((-11.2, -D / 2 - 1.2, 14.6), (2.2, -D / 2 - 1.2, 14.6), 1.2)
    f.add(g, TIMBER_DK, "body", 0, 2, outline=0.4)
    # slate roof (two slopes with a ridge), a chimney (the smoke point). (Job 2: the slopes pitched as a gable, falling
    # from the ridge to the eaves; shipped, each was tilted the other way, so the roof was a V whose near slope showed
    # the camera its dark underside and whose course lines floated over it: two dark bars at game scale. The near
    # slope now faces the light: a lit slate top over the brick.)
    for s, (lo, hi) in ((-1, (0, 0)), (1, (0, 1))):
        g = Geo().blob((0, s * (D / 4 + 0.4), H + 5.6), (W / 2 + 3.0, D / 4 + 3.2, 1.3), p=4.0, rot=(-s * 30, 0, 0))
        f.add(g, RD_SLATE_LT if s < 0 else SLATE, "body", lo, hi, outline=0.5)
        g = Geo()
        for k in range(3):
            g.blob((0, s * (D / 4 + 0.4) + s * (k - 1) * 3.4, H + 5.6 + 2.0 * (1 - k) * 0.85 + 1.2),
                   (W / 2 + 3.1, 0.5, 0.35), p=3.0, rot=(-s * 30, 0, 0))
        f.add(g, SLATE_LT, "body", lo, hi, outline=0)
    f.add(Geo().capsule((-W / 2 - 3, 0, H + 11.0), (W / 2 + 3, 0, H + 11.0), 1.3), SLATE_LT, "body", 0, 0, outline=0.4)
    # (second pass) the office's sign board on two iron posts on the ridge, three cream bars of lettering
    g = Geo().capsule((-0.6, -0.6, H + 10.0), (-0.6, -0.6, H + 13.4), 0.5)
    g.capsule((11.6, -0.6, H + 10.0), (11.6, -0.6, H + 13.4), 0.5)
    f.add(g, IRON_DK, "body", 0, 0, outline=0.25, finish="metal")
    look.team_part(f.rig, f.group("body", 0, 0), Geo().blob((5.5, -0.9, H + 16.0), (8.6, 0.5, 3.5), p=5.0),
                   outline=0.4)                                        # the board in two tones: a team-dark frame,
    f.add(Geo().blob((5.5, -1.4, H + 16.0), (7.6, 0.4, 2.6), p=5.0), None, "body", 0, 0, team=True, outline=0)  # team
    g = Geo()
    for (bx, bw) in ((1.0, 2.4), (5.8, 1.8), (10.0, 2.0)):
        g.blob((bx, -1.9, H + 16.0), (bw, 0.2, 1.0), p=3.0)
    f.add(g, CREAM, "body", 0, 0, outline=0)                           # cream lettering
    g = Geo().blob((W * 0.2, -D / 4 - 0.6, H + 4.4), (W * 0.32, D / 4 + 2.6, 1.3), p=4.0, rot=(30, 10, 0))
    f.add(g, RD_SLATE_LT, "body", 1, 2, outline=0.5)                                   # 66%: half the roof left
    f.add(Geo().blob((-14.0, 4.0, H + 9.0), (3.2, 3.2, 9.0), p=5.0), BRICK, "body", 0, 2, outline=0.5)
    f.add(Geo().blob((-14.0, 4.0, H + 18.4), (3.8, 3.8, 1.0), p=5.0), BRICK_DK, "body", 0, 2, outline=0.4)
    f.add(Geo().blob((-14.0, 4.0, H + 19.0), (2.2, 2.2, 0.6), p=3.0), COAL, "body", 0, 2, outline=0)
    # the plank door (door family: closed, half open, open), hinged at the right jamb
    for i, ang in enumerate((0.0, 45.0, 85.0)):
        a = math.radians(ang)
        hx, hy = 0.8, -D / 2 - 0.9
        cx, cy = hx - 5.2 * math.cos(a), hy - 5.2 * math.sin(a)
        g = Geo().blob((cx, cy, 7.0), (5.2, 0.7, 7.0), p=4.0, rot=(0, 0, ang))
        f.add(g, TIMBER, "door", i, i, outline=0.4)
        g = Geo()
        for z in (3.0, 11.0):
            g.blob((cx, cy - 0.6 * math.cos(a), z), (5.0, 0.4, 0.6), p=3.0, rot=(0, 0, ang))
        f.add(g, IRON_DK, "door", i, i, outline=0.2, finish="metal")
    # the recruiting poster board (team colour, a cream cog) and a gas lamp
    f.add(Geo().blob((12.0, -D / 2 - 1.6, 12.0), (6.4, 0.7, 7.6), p=4.0), TIMBER_DK, "body", 0, 1, outline=0.4)
    f.add(Geo().blob((12.0, -D / 2 - 2.3, 12.4), (5.2, 0.5, 6.4), p=4.0), None, "body", 0, 1, team=True, outline=0.3)
    g = Geo()                                                                          # the poster's team-dark border
    for zz in (17.9, 6.9):
        g.blob((12.0, -D / 2 - 2.65, zz), (5.0, 0.2, 0.55), p=3.0)
    look.team_part(f.rig, f.group("body", 0, 1), g, outline=0)
    _cog(f, (12.0, 14.0), 1.2, -D / 2 - 2.9)
    g = Geo()
    for z in (8.0, 9.6):
        g.blob((12.0, -D / 2 - 2.9, z), (3.6, 0.3, 0.45), p=3.0)
    f.add(g, CREAM, "body", 0, 1, outline=0)
    f.add(Geo().blob((10.0, -D / 2 - 2.3, 9.0), (4.0, 0.5, 4.0), p=4.0, rot=(0, 24, 0)), None, "body", 2, 2, team=True,
          outline=0.3)
    g = Geo().capsule((22.0, -18.0, 0), (22.0, -18.0, 27.0), 0.7)
    g.capsule((22.0, -18.0, 27.0), (20.0, -18.0, 29.0), 0.5)
    f.add(g, IRON_DK, "body", 0, 2, outline=0.35, finish="metal")
    f.add(Geo().lathe([(0, 0), (1.9, 0.6), (1.6, 3.4), (0, 4.0)], (22.0, -18.0, 27.2), (22.0, -18.0, 31.2), segs=12), None,
          "body", 0, 2, glow=FIRE, outline=0.4)
    f.add(Geo().lathe([(0, 0), (2.4, 0), (0, 1.4)], (22.0, -18.0, 31.0), (22.0, -18.0, 32.4), segs=12), IRON_DK, "body", 0,
          2, finish="metal")
    # team bunting along the near eave
    g, gd = Geo(), Geo()
    for k in range(7):
        x = -W / 2 + 3 + k * (W - 6) / 6
        sag = 1.4 * math.sin(math.pi * k / 6)
        (g if k % 2 == 0 else gd).slab([(x - 2.4, H + 1.6 - sag), (x + 2.4, H + 1.6 - sag), (x, H - 3.0 - sag)],
                                       -D / 2 - 2.8, 0.5)
    f.add(g, None, "body", 0, 1, team=True, outline=0.3)
    look.team_part(f.rig, f.group("body", 0, 1), gd, outline=0.3)                    # bunting in two tones
    g = Geo()
    for k in range(6):
        x0 = -W / 2 + 3 + k * (W - 6) / 6
        x1 = x0 + (W - 6) / 6
        g.capsule((x0, -D / 2 - 2.8, H + 1.6 - 1.4 * math.sin(math.pi * k / 6)),
                  (x1, -D / 2 - 2.8, H + 1.6 - 1.4 * math.sin(math.pi * (k + 1) / 6)), 0.3)
    f.add(g, "#C2AE86", "body", 0, 1, outline=0.2)
    # (second pass) weeds along the walls' foot
    f.add(KC.weeds_geo([(-21.6, -14.8, 0.2, 0.85), (4.0, -14.6, 0.2, 0.85), (20.4, -14.8, 0.2, 0.9),
                        (23.4, -3.0, 0.2, 0.85), (23.4, 8.0, 0.2, 0.8)], seed=21), KC.GRASS, "body", 0, 3, outline=0.4)
    # crates by the door ((job 2) pale timber with dark iron straps: light on the dark brick foot)
    f.add(Geo().blob((-18.0, -D / 2 - 6.0, 3.2), (3.6, 3.2, 3.2), p=5.0), CRATE_LT, "body", 0, 3, outline=0.4)
    f.add(Geo().blob((-17.0, -D / 2 - 6.0, 8.6), (2.8, 2.6, 2.4), p=5.0, rot=(0, 0, 12)), CRATE_LT, "body", 0, 1,
          outline=0.4)
    g = Geo()
    for dx in (-2.2, 2.2):
        g.blob((-18.0 + dx, -D / 2 - 6.2, 3.2), (0.55, 3.35, 3.3), p=4.0)
    f.add(g, IRON_DK, "body", 0, 3, outline=0.2, finish="metal")
    g = Geo()
    for dx in (-1.6, 1.6):
        g.blob((-17.0 + dx * 0.98, -D / 2 - 6.2 + dx * 0.2, 8.6), (0.5, 2.75, 2.5), p=4.0, rot=(0, 0, 12))
    f.add(g, IRON_DK, "body", 0, 1, outline=0.2, finish="metal")
    # rubble
    g = Geo()
    for k in range(14):
        rock(g, (-18 + (k * 9) % 40, -12 + (k * 5) % 22, 1.8 + (k % 3) * 0.8), (3.2, 2.2, 1.8), seed=50 + k, jag=0.15)
    f.add(g, BRICK, "rubble")
    f.add(Geo().blob((0, 0, 3), (W / 2 - 4, D / 2 - 3, 3.0), p=4.0), BRICK_DK, "rubble")
    f.add(Geo().blob((14, -10, 1.0), (8, 6, 0.8), p=3.0, rot=(0, 0, 14)), SLATE, "rubble")
    f.add(Geo().blob((-8, -12, 1.4), (8, 5, 1.0), p=3.0), None, "rubble", team=True)
    scaffold(f, -W / 2 - 3, W / 2 + 3, -D / 2 - 3, D / 2 + 3, H + 8, levels=1)


RECRUITING_DEPOT = make("recruiting_depot", "Recruiting Depot", AGE, "camp", _recruiting_depot, canvas=(300, 250),
                        feet=(150, 214), height=76, hit=(0, 16), material="stone", flag=(20.0, 12.0, 0.0, 64.0),
                        flag_len=18.0, foot=28.0, yaw=-24.0, lights=[((22.0, -18.0, 29.0), 10, 2)],
                        smoke=[((-14.0, 4.0, 40.0), 0)], pole_fill=IRON_DK, tip_fill=BRASS_LT,
                        extra_meta={"flag": {"crumbleMax": 2, "z": "front"}})


# ============================================================================== Tripwire Charge (trap)
def _ammo_box(f, lo, hi, z=0.0, team_band=False, burst_z=2.6, s=1.0):
    # (job 2) the trap's bold sign: a dark ammunition tin with a cream stencilled burst on its front (an explosive
    # charge at a glance: dark on the pale bags and earth, the burst 5.4 lu across; the Minefield's pale discs and the
    # Wire Snare's pale coil read apart), pale straps at its ends; `s` (job 4) scales it about its foot
    cx, cy = -2.0, 4.0
    f.add(Geo().blob((cx, cy, z + 3.0 * s), (5.0 * s, 3.6 * s, 3.0 * s), p=5.0), BOX_DK, "trap", lo, hi, outline=0.4)
    g = Geo()
    for xx in ((3.6,) if team_band else (-3.6, 3.6)):
        g.blob((cx + xx * s, cy, z + 3.0 * s), (0.6 * s, 3.8 * s, 3.1 * s), p=4.0)
    f.add(g, BOX_STRAP, "trap", lo, hi, outline=0.25)
    if team_band:           # (job 2: the tin's left end painted in team, so the burst has the front to itself)
        f.add(Geo().blob((cx - 3.9 * s, cy, z + 3.0 * s), (1.3 * s, 3.8 * s, 3.1 * s), p=4.0), None, "trap", lo, hi,
              team=True, outline=0.3)
    f.add(KC.burst_geo((cx + (0.6 if team_band else 0.0) * s, cy - 3.75 * s, z + burst_z * s), 2.7 * s, 1.25 * s, 0.4,
                       points=8), CREAM, "trap", lo, hi, outline=0)


# World wave C (the detail standard; opted in below): the box, wire, pickets and sandbags in their kinds (the bags
# with tied ends); a hazard board on the marker stake (cream with dark stripes, 7 lu: a new shape, light on the dark
# stake), the marker pennant in two tones (a team-dark fly edge). Second pass: weeds round the dug earth.
BOX_DK = "#4C4E44"          # (job 2) the charge's dark ammunition tin
BOX_STRAP = "#B9AE90"       # its pale straps
TC_KINDS = {TIMBER: "wood", TIMBER_DK: "wood", KHAKI: "cloth", KHAKI_DK: "cloth", EARTH: "leather", EARTH_DK: "leather",
            IRON_DK: "iron", WIRE: "iron", KC.GRASS: "fur", BOX_DK: "iron", BOX_STRAP: "cloth", "team": "cloth"}


def _tripwire_charge(f):
    f.add(Geo().blob((0, 2, 0.3), (18, 11, 0.7), p=2.4), EARTH, "trap", 0, 3, outline=0)
    f.add(KC.weeds_geo([(-11.0, -7.2, 0.4, 0.75), (8.0, -7.6, 0.4, 0.75), (16.2, 2.0, 0.4, 0.7)], seed=31), KC.GRASS,
          "trap", 0, 3, outline=0.4)                                                   # (second pass) weeds
    # unarmed: the box sits on the ground, the wire still coiled beside it
    _ammo_box(f, 0, 0)
    g = Geo()
    for k in range(10):
        a0, a1 = k * 0.9, (k + 1) * 0.9
        g.capsule((-12 + 3 * math.cos(a0), -8 + 2 * math.sin(a0), 1.0 + 0.1 * k),
                  (-12 + 3 * math.cos(a1), -8 + 2 * math.sin(a1), 1.0 + 0.1 * (k + 1)), 0.3)
    f.add(g, WIRE, "trap", 0, 0, outline=0.15)
    # armed: dug in with a team band, the wire stretched across the lane between two pickets ((job 2) sunk a little
    # less, so its burst shows over the dug earth)
    # (job 4, the 1x read: the tin a third larger and no longer sunk, its burst 7 lu across, and the pickets 11 lu with
    # the wire stretched between their heads: a dark charge with a pale burst between two dark posts at 1x)
    f.add(Geo().blob((-2.0, 4.0, 0.8), (9.0, 6.4, 1.2), p=2.4), EARTH_DK, "trap", 1, 1, outline=0)
    _ammo_box(f, 1, 1, z=0.0, team_band=True, burst_z=3.0, s=1.3)
    g, g0 = Geo(), Geo()
    for y in (-12.0, 12.0):
        g.capsule((14.0, y, 0), (14.0, y, 11.0), 0.85)
        g0.capsule((14.0, y, 0), (14.0, y, 7.0), 0.55)                 # (unarmed: the shipped pickets)
    f.add(g, IRON_DK, "trap", 1, 2, finish="metal", outline=0.3)
    f.add(g0, IRON_DK, "trap", 0, 0, finish="metal", outline=0.3)
    g = Geo().capsule((14.0, -12.0, 9.6), (14.0, 0.0, 8.8), 0.3).capsule((14.0, 0.0, 8.8), (14.0, 12.0, 9.6), 0.3)
    g.capsule((14.0, 0.0, 8.8), (8.0, 2.0, 5.0), 0.26).capsule((8.0, 2.0, 5.0), (4.0, 4.0, 4.6), 0.26)
    f.add(g, WIRE, "trap", 1, 1, outline=0.15)
    g, ties = Geo(), Geo()
    for k in range(3):
        _sandbag(g, -10.0 + k * 5.0, 12.0, 2.2, ln=7.0)
        _tied(ties, -10.0 + k * 5.0, 12.0, 2.2, ln=7.0)
    f.add(g, KHAKI, "trap", 0, 1)
    f.add(ties, KHAKI_DK, "trap", 0, 1, outline=0.15)
    # sprung: a burst with flung planks; spent: a scorched crater with shards
    f.add(Geo().blob((0, 2, 0.5), (14, 9, 0.7), p=2.4), SCORCH, "trap", 2, 3, outline=0)
    f.add(Geo().blob((0, 2, 5.0), (7.0, 5.0, 5.0), p=2.0), None, "trap", 2, 2, glow=FIRE, outline=0.4)
    g = Geo()
    for k in range(7):
        a = k * 2 * math.pi / 7
        g.blob((math.cos(a) * 11.0, 2 + math.sin(a) * 7.0, 4.0 + (k % 3) * 3.0), (2.6, 1.0, 0.8), p=3.0,
               rot=(0, 25 * (k % 3), k * 40))
    f.add(g, TIMBER, "trap", 2, 2, outline=0.3)
    g = Geo()
    for k in range(8):
        a = k * 2 * math.pi / 8 + 0.3
        g.blob((math.cos(a) * 13.0, 2 + math.sin(a) * 8.0, 0.8), (2.4, 1.2, 0.6), p=3.0, rot=(0, 0, k * 50))
    f.add(g, TIMBER_DK, "trap", 3, 3, outline=0.25)
    g = Geo()
    for k in range(7):
        a = k * 2 * math.pi / 7
        rock(g, (math.cos(a) * 15.0, 2 + math.sin(a) * 9.0, 1.2), (2.4, 1.8, 1.2), seed=70 + k, jag=0.2)
    f.add(g, EARTH_DK, "trap", 3, 3)
    # a team marker pennant on a stake (every frame)
    f.add(Geo().capsule((-22.0, 10.0, 0), (-22.6, 10.0, 16.0), 0.9), TIMBER_DK, "trap", 0, 3)
    g = Geo().slab([(-22.6, 15.6), (-30.0, 14.0), (-28.0, 9.6), (-22.6, 10.2)], 10.0, 1.0)   # (job 4: 1.4 lu deeper,
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)                               # for the taller pickets)
    g = Geo().slab([(-29.8, 14.0), (-28.0, 9.6), (-26.9, 9.85), (-28.5, 13.7)], 9.4, 0.3)
    look.team_part(f.rig, f.group("trap", 0, 3), g, outline=0)                      # its fly edge in team-dark
    hz = Geo().blob((-22.0, 9.0, 8.4), (2.4, 0.45, 1.5), p=4.0, rot=(0, -4, 0))       # the hazard board on the stake
    f.add(hz, STRIPE_LT, "trap", 0, 3, outline=0.3)                    # (between the team sack and the pennant)
    g = Geo()
    for k in range(3):
        g.blob((-23.6 + k * 1.6, 8.45, 8.4), (0.45, 0.2, 1.35), p=3.0, rot=(0, 30, 0))
    f.add(g, STRIPE_DK, "trap", 0, 3, outline=0)
    f.add(Geo().blob((-19.4, 12.0, 2.3), (3.9, 2.9, 2.5), p=2.2), None, "trap", 0, 3, team=True, outline=0.5)


TRIPWIRE_CHARGE = make("tripwire_charge", "Tripwire Charge", AGE, "trap", _tripwire_charge, canvas=(200, 120),
                       feet=(100, 92), height=24, hit=(0, 6), material="metal", foot=28.0, yaw=-12.0)


# ============================================================================= Rail Barricade (heavy wall)
def _hedgehog(g, x, y, s=1.0):
    """A rail hedgehog: three crossed I-beam rails (chunky capsules)."""
    L = 15.0 * s
    for (dx, dy, dz) in ((1.0, 0.3, 0.9), (-0.9, 0.4, 0.9), (0.1, -1.0, 0.75)):
        n = math.sqrt(dx * dx + dy * dy + dz * dz)
        ux, uy, uz = dx / n, dy / n, dz / n
        c = (x, y, 9.0 * s)
        g.capsule((c[0] - ux * L * 0.6, c[1] - uy * L * 0.6, max(0.8, c[2] - uz * L * 0.6)),
                  (c[0] + ux * L * 0.6, c[1] + uy * L * 0.6, c[2] + uz * L * 0.6), 1.5 * s)
    return g


# World wave C (the detail standard; opted in below): the sleepers, rails and hedgehogs in their kinds, the sleepers'
# pale sawn ends on the lane face; the buffer beam in two tones (a team-dark band along its foot), its two buffers
# with bright steel faces (light discs on the dark iron: the new shape that reads); the flag's team-dark hem. Second
# pass: stones and weeds in the bank.
# Job 2 (game scale): the light split: the sleepers in three tone groups (the upper courses lit, the near end more, the
# foot courses in shadow) in place of courses alternating light and dark (stripes at game scale); a heap of pale
# railway ballast at the crib's foot on the lane side (light on the dark foot courses; it replaces a stone and two weeds).
RB_SLEEPER = ("#C3AB91", TIMBER, "#5F4E40")
BALLAST = "#B8B4AA"
BALLAST_LT = "#C8C4BA"
RB_KINDS = {TIMBER: "wood", TIMBER_DK: "wood", IRON: "iron", IRON_LT: "iron", IRON_DK: "iron", KC_STEEL: "iron",
            EARTH: "leather", EARTH_DK: "leather", BRASS_LT: "bronze", KC.GRASS: "fur", KC.STONE: "stone",
            RB_SLEEPER[0]: "wood", RB_SLEEPER[2]: "wood", BALLAST: "stone", BALLAST_LT: "stone", "team": "iron"}


def _rail_barricade(f):
    f.add(Geo().blob((-2, 0, 0), (18, 44, 4.0), p=2.4), EARTH, "body", 0, 3)
    f.add(Geo().blob((-2, 0, 0), (21, 46, 3.4), p=2.4), EARTH, "rubble")
    f.add(KC.stones_geo([(13.0, 31.0, 1.4, 2.0), (9.0, 41.0, 1.8, 1.8)], seed=41), KC.STONE,
          "body", 0, 3, outline=0.3)                                                   # (second pass) stones, weeds
    f.add(KC.weeds_geo([(11.6, -38.0, 2.2), (13.6, 13.0, 1.6), (11.0, 37.0, 2.2)], seed=42), KC.GRASS,
          "body", 0, 3, outline=0.4)
    # (job 2) a heap of pale railway ballast at the crib's foot on the lane side (light on the dark lower courses, 34 x
    # 6 lu), loose stones on it
    f.add(Geo().blob((9.6, -9.0, 3.2), (4.6, 18.0, 4.4), p=2.4), BALLAST, "body", 0, 3, outline=0.4)
    g = Geo()
    for k, (x, y, r) in enumerate(((11.6, -21.0, 1.6), (10.4, -13.0, 1.8), (12.0, -5.0, 1.5), (9.8, 2.0, 1.7),
                                   (11.0, -26.0, 1.4), (8.4, -17.0, 1.5), (8.8, 5.6, 1.3), (12.2, -13.6, 1.2))):
        rock(g, (x, y, 6.4 + (k % 2) * 0.5), (r, r * 1.15, r * 0.8), seed=60 + k, jag=0.2, p=3.0)
    f.add(g, BALLAST_LT, "body", 0, 3, outline=0.25)
    # a crib of stacked timber sleepers, breaking from the top; (job 2) in the light split's tone groups (the upper
    # courses lit, the near end more, the foot courses in shadow) in place of alternating courses (stripes)
    courses = [(0.0, 4), (4.6, 4), (9.2, 3), (13.8, 3), (18.4, 2), (23.0, 1)]
    for ci, (z, st) in enumerate(courses):
        gs = {}
        for k in range(4):
            y = -36.0 + k * 24.0 + (6.0 if ci % 2 else 0.0)
            t = 0.62 * (1.0 - (z + 2.3) / 27.3) + 0.38 * (y + 36.0) / 78.0 + ((ci * 7 + k * 3) % 5 - 2) * 0.025
            gs.setdefault(KC.lit_group(t, (0.36, 0.60)), Geo()).blob((0, y, z + 2.3), (6.0, 10.6, 2.2), p=4.0)
        for grp, g in sorted(gs.items()):
            f.add(g, RB_SLEEPER[grp], "body", 0, min(3, st - 1))
        if st <= 3:
            g = Geo()
            for k in range(3):
                g.blob((16 + k * 5, -26 + k * 22 + ci * 3, 1.2 + k * 0.3), (2.2, 10.0, 1.1), p=4.0, rot=(0, 0, 18 * (k - 1)))
            f.add(g, TIMBER_DK, "body", st, 3)
    # steel rails laid along the crib between courses (they bend and slip as it breaks)
    for (z, st) in ((9.0, 3), (18.2, 2), (27.4, 1)):
        g = Geo()
        for x in (-3.0, 3.0):
            g.blob((x, 0, z + 1.0), (1.0, 42.0, 1.1), p=4.0)
            g.blob((x, 0, z + 2.2), (1.6, 42.0, 0.5), p=4.0)
        f.add(g, IRON_LT, "body", 0, st - 1, finish="metal", outline=0.35)
    g = Geo()
    g.capsule((2.0, -40.0, 18.0), (3.0, -20.0, 24.0), 1.1).capsule((3.0, -20.0, 24.0), (6.0, -6.0, 36.0), 1.1)
    f.add(g, IRON_LT, "body", 0, 1, finish="metal", outline=0.35)                         # one rail bent up
    # the team buffer beam across the lane face with hazard stripes and a cream cog, two buffers
    for st, (z, rot) in enumerate(((18.0, (0, 0, 0)), (18.0, (0, 0, 0)), (12.0, (14, 0, 0)))):
        f.add(Geo().blob((7.2, 0, z), (1.6, 22.0, 4.2), p=4.0, rot=rot), None, "body", st, st, team=True, outline=0.5)
        if st < 2:
            band = Geo().blob((7.75, 0, z - 3.2), (1.15, 21.9, 1.0), p=4.0)
            look.team_part(f.rig, f.group("body", st, st), band, outline=0)       # the beam in two tones
        g = Geo()
        for k in range(6):
            yy = -19.0 + k * 7.6
            g.blob((8.6, yy, z), (0.4, 1.4, 4.0), p=3.0, rot=(30, 0, 0))
        f.add(g, STRIPE_LT if st != 2 else STRIPE_DK, "body", st, st, outline=0.1)
    _cog_x(f, (0.0, 18.0), 1.5, 9.2, lo=0, hi=1)
    g = Geo()
    for y in (-14.0, 14.0):
        g.lathe([(2.6, 0), (2.6, 3.0), (3.6, 3.4), (3.6, 4.8), (0, 4.8)], (8.8, y, 18.0), (13.6, y, 18.0), segs=16)
    f.add(g, IRON_DK, "body", 0, 1, finish="metal", outline=0.4)
    g = Geo()                                                                          # the buffers' bright faces
    for y in (-14.0, 14.0):
        g.lathe([(0, 0), (3.2, 0), (3.2, 0.4), (0, 0.7)], (12.9, y, 18.0), (13.7, y, 18.0), segs=16)
    f.add(g, KC_STEEL, "body", 0, 1, finish="metal", outline=0.3)
    # two rail hedgehogs in front, one bigger behind the crib end
    g = Geo()
    _hedgehog(g, 20.0, -28.0)
    _hedgehog(g, 20.0, 22.0, s=0.9)
    f.add(g, IRON, "body", 0, 2, finish="metal", outline=0.4)
    g = Geo()
    _hedgehog(g, -14.0, 36.0, s=1.1)
    f.add(g, IRON, "body", 0, 3, finish="metal", outline=0.4)
    g = Geo()
    for (x, y) in ((20.0, -28.0), (20.0, 22.0)):
        g.blob((x, y, 0.6), (5.0, 4.0, 0.8), p=2.4)
    f.add(g, EARTH_DK, "body", 0, 2, outline=0)
    # rivets on the beam, a lamp on a hook at the crib end
    g = Geo()
    for k in range(8):
        g.sphere((8.8, -20.0 + k * 5.7, 22.6), 0.55, cuts=2)
    f.add(g, IRON_LT, "body", 0, 1, finish="metal", outline=0.15)
    f.add(Geo().capsule((-4.0, -40.0, 27.0), (-4.0, -40.0, 36.0), 0.6), IRON_DK, "body", 0, 1)
    f.add(Geo().blob((-4.0, -41.4, 34.4), (1.6, 1.6, 2.0), p=2.6), None, "body", 0, 1, glow=FIRE, outline=0.4)
    # rubble: sleepers, rails, the team beam
    g = Geo()
    for k in range(7):
        g.blob((-6 + (k * 7) % 28, -34 + k * 10.0, 1.2 + (k % 2) * 1.6), (2.4, 10.0, 1.2), p=4.0, rot=(0, 0, k * 31))
    f.add(g, TIMBER_DK, "rubble")
    g = Geo()
    for k in range(3):
        g.capsule((-8 + k * 8, -36 + k * 6, 1.0), (4 + k * 10, 30 - k * 10, 1.0), 1.0)
    f.add(g, IRON_LT, "rubble", finish="metal")
    f.add(Geo().blob((16, 0, 1.4), (4.0, 20.0, 1.2), p=4.0, rot=(0, 0, 24)), None, "rubble", team=True)
    scaffold(f, -10, 10, -42, 42, 44)


RAIL_BARRICADE = make("rail_barricade", "Rail Barricade", AGE, "wall", _rail_barricade, canvas=(300, 250),
                      feet=(150, 218), height=84, hit=(3, 26), material="metal", flag=(-10.0, 0.0, 0.0, 80.0),
                      flag_len=22.0, foot=28.0, yaw=-38.0, pole_fill=IRON_DK, tip_fill=BRASS_LT)


# ================================================================================ Tesla Pylon (tower)
TOP = 58.0


# World wave C (the detail standard; opted in below): the concrete, lattice, coils, insulators and sphere in their
# kinds; the plinth's team plate in two tones (a team-dark rim along its top); the warning sign larger (8 lu, a hazard
# diamond that reads); the flag's team-dark hem. (Second pass: stones and weeds round the plinth widened the sprite
# 3.2 lu past the contract and cost the stage-2 frame 1.6 points of team share; none.)
# Job 2 (game scale; no silhouette headroom): the lattice's light split (the front face's legs and braces lit, the lane
# side mid, the far side dark), the plinth's foot a step darker, the warning sign on the lattice's front face, larger,
# with a lightning bolt; the plinth's team plate a little larger (8.5 x 2.75 lu half sizes, from 8 x 2.6: the visible
# team share sat exactly at the tolerance).
TY_LAT = ("#979EA7", IRON, IRON_DK)
TY_PLINTH_DK = "#8B877E"
TY_KINDS = {CONCRETE: "stone", IRON: "iron", IRON_LT: "iron", IRON_DK: "iron", BRASS: "bronze", BRASS_LT: "bronze",
            COPPER: "bronze", CREAM: "ceramic", COAL: "polymer", TY_LAT[0]: "iron", TY_PLINTH_DK: "stone",
            "team": "iron"}


def _tesla_pylon(f):
    # a concrete plinth with a team plate and a cream cog
    f.add(Geo().blob((0, 0, 3.4), (13.0, 13.0, 3.4), p=5.0).clip((0, 0, 2.5), (0, 0, -1)), CONCRETE, "body", 0, 3,
          outline=0.5)
    f.add(Geo().blob((0, 0, 3.4), (13.0, 13.0, 3.4), p=5.0).clip((0, 0, 2.5), (0, 0, 1)), TY_PLINTH_DK, "body", 0, 3,
          outline=0.5)                     # (job 2) the plinth's foot a step darker (the core shadow), no larger
    f.add(Geo().blob((0, -13.4, 3.6), (8.5, 0.7, 2.75), p=4.0), None, "body", 0, 2, team=True, outline=0.3)
    look.team_part(f.rig, f.group("body", 0, 2), Geo().blob((0, -14.0, 5.85), (8.3, 0.3, 0.6), p=4.0), outline=0)
    _cog(f, (0.0, 3.6), 0.8, -14.2, lo=0, hi=2)
    # the tapering iron lattice (four legs and X braces), losing its top as it breaks
    legs = [(-5.0, -5.0), (5.0, -5.0), (-5.0, 5.0), (5.0, 5.0)]

    def lattice(z1, lo, hi, lean=0.0):
        # (job 2) the light split: the front face's legs and braces lit, the lane side mid, the far side dark
        gs = {TY_LAT[0]: Geo(), TY_LAT[1]: Geo(), TY_LAT[2]: Geo()}
        for i, (x, y) in enumerate(legs):
            gs[TY_LAT[0 if i in (0, 1) else (1 if i == 3 else 2)]].capsule((x * 1.9, y * 1.9, 6.0),
                                                                             (x * (1.0 - 0.0) + lean, y, z1), 1.1, 0.9)
        nb = int((z1 - 6.0) // 9.0)
        for b in range(nb):
            za, zb = 6.0 + b * 9.0, 6.0 + (b + 1) * 9.0

            def at(x, y, z):
                t = (z - 6.0) / max(1.0, z1 - 6.0)
                k = 1.9 - 0.9 * t
                return (x * k + lean * t, y * k, z)
            for (a, c), tone in (((legs[0], legs[1]), TY_LAT[0]), ((legs[1], legs[3]), TY_LAT[1]),
                                 ((legs[0], legs[2]), TY_LAT[2])):
                gs[tone].capsule(at(a[0], a[1], za), at(c[0], c[1], zb), 0.45)
                gs[tone].capsule(at(c[0], c[1], za), at(a[0], a[1], zb), 0.45)
        for tone, g in gs.items():
            f.add(g, tone, "body", lo, hi, outline=0.35)
    lattice(TOP - 6.0, 0, 1)
    lattice(34.0, 2, 2, lean=3.0)
    lattice(18.0, 3, 3)
    # brass coil rings up the mast (the lowest stays longest), porcelain insulators
    for (z, r, hi) in ((20.0, 9.0, 2), (32.0, 7.6, 1), (44.0, 6.2, 1)):
        g = Geo().lathe([(r, -0.9), (r + 1.0, 0), (r, 0.9), (r - 0.6, 0)], (0, 0, z), (0, 0, z + 0.01), segs=24)
        f.add(g, BRASS, "body", 0, hi, finish="metal", outline=0.35)
    g = Geo()
    for z in (TOP - 6.0, TOP - 3.2):
        g.lathe([(2.4, -0.8), (3.2, 0), (2.4, 0.8)], (0, 0, z), (0, 0, z + 0.01), segs=16)
    g.capsule((0, 0, TOP - 8.0), (0, 0, TOP - 1.0), 1.6)
    f.add(g, CREAM, "body", 0, 1, outline=0.3)
    # the copper sphere on top (the muzzle; it glows) with a brass collar
    f.add(Geo().lathe([(0, 0), (3.6, 0), (3.0, 1.6), (0, 1.6)], (0, 0, TOP - 1.0), (0, 0, TOP + 0.6), segs=18), BRASS_LT,
          "body", 0, 1, finish="metal")
    f.add(Geo().sphere((0, 0, TOP + 5.2), 5.4, cuts=5), COPPER, "body", 0, 0, finish="metal", outline=0.5)
    f.add(Geo().sphere((-1.6, -2.4, TOP + 6.8), 1.8, cuts=3), None, "body", 0, 0, glow=ARC, outline=0)
    f.add(Geo().sphere((0, 0, TOP + 4.8), 4.6, cuts=4), COPPER, "body", 1, 1, finish="metal", outline=0.5)  # 66%: dented
    # little arcs crackling between the rings (light family stays in the meta; drawn as glow strokes)
    g = Geo()
    for k, (z0, z1, a) in enumerate(((32.0, 44.0, 0.6), (20.0, 32.0, 2.4))):
        r0, r1 = 7.6 if k == 0 else 9.0, 6.2 if k == 0 else 7.6
        p0 = (r0 * math.cos(a), r0 * math.sin(a), z0)
        pm = ((r0 + r1) / 2 * math.cos(a + 0.4) + 1.6, (r0 + r1) / 2 * math.sin(a + 0.4), (z0 + z1) / 2)
        p1 = (r1 * math.cos(a), r1 * math.sin(a), z1)
        g.capsule(p0, pm, 0.35).capsule(pm, p1, 0.35)
    f.add(g, None, "body", 0, 0, glow=ARC, outline=0.15)
    # a hazard-striped warning sign on the leg, a cable to a junction box; (job 2) the sign moved to the lattice's front
    # face and made larger (a pale diamond 11 lu across, a dark lightning bolt on it: high voltage at a glance, light on
    # the tower's dark core; the lattice's silhouette is solid there, so it costs no team share)
    f.add(Geo().blob((1.5, -9.6, 13.5), (4.0, 0.5, 4.0), p=3.0, rot=(0, 45, 0)), STRIPE_LT, "body", 0, 2, outline=0.4)
    f.add(Geo().slab([(0.4, 17.4), (3.1, 17.4), (1.9, 14.1), (3.6, 14.1), (0.6, 9.4), (1.3, 12.6), (-0.4, 12.6)],
                     -10.25, 0.3), STRIPE_DK, "body", 0, 2, outline=0)
    f.add(Geo().blob((-16.0, -6.0, 3.6), (3.2, 2.6, 3.6), p=5.0), IRON_DK, "body", 0, 3, finish="metal", outline=0.4)
    g = Geo().capsule((-13.0, -6.0, 3.0), (-9.0, -6.0, 1.0), 0.6).capsule((-9.0, -6.0, 1.0), (-6.0, -4.0, 6.4), 0.6)
    f.add(g, COAL, "body", 0, 3, outline=0.2)
    # rubble: girders, the sphere, ring pieces
    g = Geo()
    for k in range(5):
        a = k * 1.2 + 0.3
        g.capsule((-10 + k * 4.0, -8 + k * 3.0, 1.0), (-10 + k * 4.0 + 24 * math.cos(a), -8 + k * 3.0 + 16 * math.sin(a), 1.0),
                  1.0)
    f.add(g, IRON, "rubble", finish="metal")
    f.add(Geo().sphere((18.0, -6.0, 4.2), 4.4, cuts=4), COPPER, "rubble", finish="metal")
    f.add(Geo().lathe([(7.0, -0.8), (8.0, 0), (7.0, 0.8)], (-4, 8, 1.0), (-4, 8, 1.01), segs=20, rot=(10, 0, 0)), BRASS,
          "rubble", finish="metal")
    f.add(Geo().blob((0, 0, 2.4), (12, 12, 2.4), p=4.0), CONCRETE, "rubble")
    f.add(Geo().blob((4, -14, 1.0), (6, 3, 0.8), p=4.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -12, 12, -12, 12, TOP)


TESLA_PYLON = make("tesla_pylon", "Tesla Pylon", AGE, "tower", _tesla_pylon, canvas=(240, 300), feet=(118, 266),
                   height=100, hit=(0, 30), material="metal", flag=(-16.0, 8.0, 0.0, 44.0), flag_len=16.0, foot=18.0,
                   yaw=-14.0, muzzle=(0.0, 0.0, TOP + 5.2), lights=[((0.0, 0.0, TOP + 5.2), 14, 1)],
                   pole_fill=IRON_DK, tip_fill=BRASS_LT)


FORTS = [TRENCH_PARAPET, SNIPER_NEST, RECRUITING_DEPOT, TRIPWIRE_CHARGE, RAIL_BARRICADE, TESLA_PYLON]

# world wave C: the items brought to the detail standard (look_world.opt_in; the others render as before)
KW.banner_hems(TRENCH_PARAPET, (-8.0, 0.0, 0.0), 76.0, 22.0, 10.0)
LW.opt_in(TRENCH_PARAPET, TP_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
KW.banner_hems(SNIPER_NEST, (-12.0, 10.0, 47.8), 32.0, 14.0, 10.0)
# (the Sniper Nest and the Tripwire Charge: the top rim's white over team surfaces at 0.08, not 0.3, and the finish
# highlight at 1.4: together they put the upper edges of the small all-team plates and pennant over the team mask's
# 0.5 base alpha, a point of team share)
LW.opt_in(SNIPER_NEST, SN_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(RECRUITING_DEPOT, (20.0, 12.0, 0.0), 64.0, 18.0, 10.0)
LW.opt_in(RECRUITING_DEPOT, RD_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TRIPWIRE_CHARGE, TC_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(RAIL_BARRICADE, (-10.0, 0.0, 0.0), 80.0, 22.0, 10.0)
LW.opt_in(RAIL_BARRICADE, RB_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
KW.banner_hems(TESLA_PYLON, (-16.0, 8.0, 0.0), 44.0, 16.0, 10.0)
LW.opt_in(TESLA_PYLON, TY_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
