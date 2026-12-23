"""Medieval forts in the cartoon style (DESIGN A16.14.4; the MVP release check flagged the realistic ones;
CONTENT_PLAN 5.3 adds the Bear Snares and the Crossbow Keep).

Built with `world/fort_toon.py` (the cartoon unit look, the fort sheet contract of
`src/visuals/fortViews/atlasFortView.ts`). Heights, hit points, flag and crew points follow the realistic forts
they replace, so the game's placement and the crew on the towers line up unchanged.

  shield_barricade  wall   a row of team pavises (heraldic divisions, iron bosses) on a timber frame on an earth bank
  longbow_tower     tower  a square limestone tower with a timber hoarding; a Longbowman crew
  crossbow_keep     tower  a round stone keep with arrow slits and a team shield; a Crossbowman crew (slow tower)
  levy_camp         camp   a striped team bell tent with a scalloped valance, its door flap, a cook fire
  wolf_pits         trap   a stake pit under a woven wattle hurdle, a team rag marker
  bear_snares       trap   three iron jaw snares hidden in leaves, chained to a stake with a team rag (chip trap)

Run: `<venv>/bin/python art/blender/world/render_forts.py --age medieval --out <scratch> [--only a,b] [--install]`.
"""
import math
import random

from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wb as KB
from world import look_world as LW
from world.common import box, rock
from world.fort_toon import make, scaffold

AGE = "medieval"
STONE = "#B3B0A6"
STONE_LT = "#C6C3B8"
STONE_DK = "#8E8B82"
MORTAR = "#77746C"
WOOD = "#9C8266"
WOOD_DK = "#6E5A48"
OAK = "#7E6A56"
IRON = "#5A6068"
IRON_LT = "#8E96A0"
ROPE = "#C2AE86"
EARTH = "#8A7660"
EARTH_DK = "#6E5E4C"
PARCH = "#E8DFC8"
CANVAS = "#DCD2BA"
LEAF = "#869A5E"
LEAF_DK = "#6A7E48"
TIP = "#C9B08A"
FIRE = "#FFE3B0"
ASH = "#5A524A"
CHAR = "#4E4038"


# ============================================================================= Shield Barricade (wall)
# World wave B (the detail standard; opted in below): each pavise a little wider (6 lu, they overlap), its face divided
# in two tones in turn as heraldry does (per bend, per pale, a team-dark chief; the dark field a step darker than the
# team-dark default, nit 3); an iron boss on each (their parchment paws read as pale blobs at 1x, nit 1); arrows
# stuck in the standing pavises from the first crumble stage and one pavise split across, its top lying in front (the
# stages add breaks, not just falls); the frame lashed where the rails cross the posts; stones bedded in the earth bank;
# the banner's hems in team-dark. The stages each pavise falls at come from the same random draws as before.
TILT = -10.0
SPLINTER = "#C8AE88"
SB_STONE = "#CCC8BC"          # (job 2) the bank's stones, pale on the dark earth
SB_RIM = "#A58B6C"            # (job 2) the pavises' rims a lit oak: a light frame round each dark-blue face
SB_KINDS = {EARTH: "leather", EARTH_DK: "leather", OAK: "wood", WOOD: "wood", WOOD_DK: "wood", IRON: "iron",
            IRON_LT: "iron", ROPE: "leather", STONE: "stone", STONE_DK: "stone", SPLINTER: "wood",
            "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather", "team": "wood", SB_STONE: "stone",
            SB_RIM: "wood"}


def _tilted(local, c):
    """A point given in a pavise's own frame (x out of its face, y across, z up, about its centre c) in character
    space: the pavise leans back TILT degrees about y, as its blob does (rot=(0, TILT, 0))."""
    t = math.radians(TILT)
    x, y, z = local
    return (c[0] + x * math.cos(t) + z * math.sin(t), c[1] + y, c[2] - x * math.sin(t) + z * math.cos(t))


def _tilt_vec(v):
    """A direction in a pavise's own frame in character space (the lean of _tilted, without the centre)."""
    t = math.radians(TILT)
    x, y, z = v
    return (x * math.cos(t) + z * math.sin(t), y, -x * math.sin(t) + z * math.cos(t))


# each pavise's face is divided in two tones, heraldry's partitions in turn (a plane through the face in its own frame:
# the lit side keeps the team, the other side is team-dark): the face is cut, so its outline and team area stay
DIVISIONS = {0: ((0.0, 0.0, 0.0), (0.0, 0.7, 0.7)),         # per bend
             1: ((0.0, 0.0, 7.0), (0.0, 0.0, 1.0)),         # per fess (a dark chief)
             2: ((0.0, 0.0, 0.0), (0.0, 1.0, 0.0)),         # per pale
             3: ((0.0, 0.0, 0.0), (0.0, -0.7, 0.7)),        # per bend sinister
             4: ((0.0, 0.0, 7.0), (0.0, 0.0, 1.0)),
             5: ((0.0, 0.0, 0.0), (0.0, 1.0, 0.0))}


def _pavise_face(f, i, y, h, lo, hi, geo_fn):
    """Pavise i's face in two tones on body frames lo..hi: `geo_fn()` makes the face's geometry (fresh each call)."""
    c = (2.0, y, h * 0.5)
    pt, n = DIVISIONS[i]
    p_w = _tilted(pt, c)
    n_w = _tilt_vec(n)
    g = geo_fn()
    g.clip(p_w, n_w)
    f.add(g, None, "body", lo, hi, team=True)
    g = geo_fn()
    g.clip(p_w, tuple(-v for v in n_w))
    # (milestone 1 review, nit 3: the dark field one step darker than the team-dark default 0.62, so the division reads
    # at 1x in battle)
    look.team_part(f.rig, f.group("body", lo, hi), g, tone=0.5)


def _pavise_detail(f, i, y, h, st, rnd):
    """The boss and arrows of pavise i (standing in body frames 0..st-1)."""
    last = min(3, st - 1)
    c = (2.0, y, h * 0.5)
    # an iron boss on every pavise (milestone 1 review, nit 1: the parchment paws on two of them read as pale blobs at
    # 1x, so the heraldic division carries the charge alone)
    g = Geo().blob(_tilted((2.9, 0.0, h * -0.02), c), (1.3, 1.9, 1.9), p=2.2)
    f.add(g, IRON_LT, "body", 0, last, finish="metal", outline=0.4)
    # an arrow stuck in each of the two middle faces from the first crumble stage (they stand while it does; more
    # arrows over the faces cost the frames' team share)
    if st >= 2 and i in (2, 3):
        g, fl = Geo(), Geo()
        u, v = rnd.uniform(-3.0, 3.0), rnd.uniform(-h * 0.2, h * 0.3)
        p0 = _tilted((2.0, u, v), c)
        d = (0.86, -0.15, 0.48)
        g.capsule(p0, tuple(a + b * 9.0 for a, b in zip(p0, d)), 0.5)
        fl.capsule(tuple(a + b * 6.8 for a, b in zip(p0, d)), tuple(a + b * 9.6 for a, b in zip(p0, d)), 1.0, 0.7)
        f.add(g, WOOD, "body", 1, last, outline=0.3)
        f.add(fl, PARCH, "body", 1, last, outline=0.3)


def _shield_barricade(f):
    f.add(Geo().blob((-2, 0, 0), (13, 40, 5.0), p=2.4), EARTH, "body", 0, 3)
    f.add(Geo().blob((-2, 0, 0), (16, 43, 4.0), p=2.4), EARTH, "rubble")
    rnd = random.Random(31)       # (the new details' own draws: the stages keep f.rnd's sequence)
    # stones bedded in the earth bank's top (every stage; inside the bank's outline, so the frames keep their size)
    # (job 2, S1-a: larger and pale, 6-7 lu, light on the dark earth at game scale; the bank's top lit, its foot dark)
    g = Geo()
    for k, (y, r) in enumerate(((-30.0, 3.2), (-16.5, 2.9), (-2.0, 3.4), (12.5, 3.0), (27.0, 3.1))):
        x = 5.6 - 2.6 * (abs(y) / 30.0) ** 2
        rock(g, (x, y, 3.4), (r, r * 1.15, r * 0.7), seed=70 + k, jag=0.16, p=2.4, cuts=3)
    f.add(g, SB_STONE, "body", 0, 3, outline=0.5)
    # the frame: posts and two rails behind the shields, lashed where they cross
    post_st = {}
    for y in (-30, -10, 10, 30):
        st = 4 if abs(y) < 20 else 3
        post_st[y] = st
        f.breakable(lambda fallen, y=y: ((Geo().capsule((-4, y, -1), (-6, y, 54), 2.2) if not fallen
                                          else Geo().capsule((2, y, 2), (30, y + 4, 2.4), 2.0)), OAK), st)
    for z, st in ((20.0, 3), (42.0, 2)):
        f.breakable(lambda fallen, z=z: ((Geo().capsule((-4.5, -34, z), (-5.5, 34, z), 1.8) if not fallen
                                           else Geo().capsule((8, -28, 2.0), (12, 28, 2.4), 1.8)), WOOD_DK), st)
        for y, pst in post_st.items():
            x = -4.0 - 2.0 * (z + 1.0) / 55.0
            g = KW.wrap_geo((x, y, z - 2.6), (x - 0.2, y, z + 2.6), 2.2, 2, w=0.7)
            f.add(g, ROPE, "body", 0, min(st, pst) - 1, outline=0.4)
    # six tall pavises leaning back: team faces, an oak rim, iron bosses, the two-tone divisions
    ws = [-28.0, -17.0, -5.6, 5.6, 17.0, 28.0]
    for i, y in enumerate(ws):
        h = 62.0 if i % 2 else 66.0
        st = f.stage_for(h / 66.0, edge=abs(y) / 28.0)
        split = i == 3 and st <= 3

        def make_(fallen, y=y, h=h):
            g = Geo()
            if not fallen:
                g.blob((2.0, y, h * 0.5), (2.2, 6.0, h * 0.5), p=3.4, rot=(0, TILT, 0), taper=(0.9, 1.0))
            else:
                g.blob((16.0, y, 2.4), (h * 0.45, 5.6, 2.0), p=3.4)
            return g, None
        face_fn = (lambda y=y, h=h: Geo().blob((2.0, y, h * 0.5), (2.2, 6.0, h * 0.5), p=3.4, rot=(0, TILT, 0),
                                               taper=(0.9, 1.0)))
        if split:
            # split across: its lower part stands with a splintered break, the top lies in front
            _pavise_face(f, i, y, h, 0, st - 1, face_fn)
            g = Geo().blob(_tilted((0.0, 0.0, -h * 0.5 + h * 0.21), (2.0, y, h * 0.5)), (2.2, 6.0, h * 0.21), p=3.4,
                           rot=(0, TILT, 0), taper=(0.9, 0.97))
            f.add(g, None, "body", st, 3, team=True)
            g = Geo()
            for k, (u, hh) in enumerate(((-4.2, 3.4), (-1.6, 2.0), (1.0, 3.8), (3.8, 2.6))):
                p0 = _tilted((0.6, u, -h * 0.5 + h * 0.42 - 0.8), (2.0, y, h * 0.5))
                g.lathe([(1.2, 0), (0, hh)], p0, (p0[0] - 0.4, p0[1], p0[2] + hh), segs=6)
            f.add(g, SPLINTER, "body", st, 3, outline=0.4)
            g = Geo().blob((15.0, y + 1.0, 2.4), (h * 0.27, 5.6, 2.0), p=3.4, rot=(0, 0, 8))
            f.add(g, None, "body", st, 3, team=True)
        else:
            _pavise_face(f, i, y, h, 0, min(3, st - 1), face_fn)
            if st <= 3:
                g, _ = make_(True)
                f.add(g, None, "body", st, 3, team=True)

        def rim(fallen, y=y, h=h):
            g = Geo()
            if not fallen:
                g.blob((1.4, y, h * 0.5), (1.8, 6.8, h * 0.5 + 1.0), p=3.4, rot=(0, TILT, 0), taper=(0.9, 1.0))
            else:
                return None, None
            return g, SB_RIM
        f.breakable(rim, st, fall=False)
        _pavise_detail(f, i, y, h, st, rnd)
    for k in range(6):
        y = -30 + k * 11
        # (world wave B: the fallen pavises a little larger, 9.4 x 5.2: outline v4's inner cover took a pixel off every
        # team edge of the small rubble frame, 0.7 points of its team share)
        f.add(Geo().blob((14 + (k % 2) * 6, y, 2.2), (9.4, 5.2, 1.8), p=3.0), None, "rubble", team=True)
        f.add(Geo().capsule((8, y + 3, 2.0), (26, y + 8, 2.4), 1.8), OAK, "rubble")
    scaffold(f, -12, 12, -36, 36, 64)


# (world wave B: the banner 10.6 lu wide, was 10: outline v4's inner cover took a pixel off its edges, and with the
# tall pole's share of the frame the flag frames lost up to 0.7 points of team share)
SHIELD_BARRICADE = make("shield_barricade", "Shield Barricade", AGE, "wall", _shield_barricade, canvas=(300, 250),
                        feet=(150, 218), height=88, hit=(4, 30), material="wood", flag=(-9.0, 1.0, 0.0, 82.0),
                        flag_len=22.0, flag_width=10.6, foot=28.0, yaw=-38.0)
KW.banner_hems(SHIELD_BARRICADE, (-9.0, 1.0, 0.0), 82.0, 22.0, 10.6)
# (team-heavy, its fallen pavises lying lit: highlight 1.4 and a faint white top rim on team, so the two white
# overlays together stay under half cover and the lit team still counts as team)
LW.opt_in(SHIELD_BARRICADE, SB_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})


# ================================================================================ Longbow Tower (tower)
# (job 2, S1-a: the Keep's light split) the courses in three tone groups, bottom up: the upper two lit, the middle two
# a step down, the lower two in the core shadow toward the base (groups about 30 levels apart, each two close tones);
# the joints are soft steps in the course's own shade (about 0.85 of its tone) instead of dark mortar lines, and the
# quoins and chips lose their lines, so the lit face reads as one mass against the shadowed side face at game scale
# (the review: the quoins and chips small at 1x, no lit side)
LT_COURSE = ("#8E8C84", "#9A9890", "#AEACA4", "#BAB8B0", "#D0CEC6", "#D8D6CE")
LT_JOINT = ("#79776F", "#838179", "#94928A", "#9E9C94", "#B1AFA7", "#B8B6AE")
LT_QUOIN = ("#9A9890", "#A6A49C", "#BAB8B0", "#C6C4BC", "#DCDAD2", "#E4E2DA")    # the lit corner, a step over its course
LT_BLOCK_LT = ("#95938B", "#A19F97", "#B5B3AB", "#C1BFB7", "#D7D5CD", "#DFDDD5")  # each course's second block tone
PLANK_LT = "#CDB690"          # the hoarding's lit front plank


def _course_face(f, r, za, h, x0, x1, y0, y1, st, tones):
    """(Job 2) course r's two visible faces in flat dressed blocks over its rounded course stone (which shows only in
    their soft 0.6 lu joints, in the joint tone): on the front between the quoins two or three blocks with staggered
    joints, on the right (shadowed) side two; the blocks in the course's tone and a step over it in turn. Flat faces,
    so the courses no longer draw a lit edge and a dark crease every 8 lu, and the light split reads."""
    ins = r * 0.2
    yf, xr = y0 + ins, x1 - ins
    last = min(3, st - 1)
    lq = 6.5 if r % 2 else 3.8                      # the quoins' lengths (as _stone_courses lays them)
    rq = 6.5 if (r + 1) % 2 else 3.8
    a0, a1 = x0 + 0.3 + lq + 0.3, x1 - 0.3 - rq - 0.3
    cut = a0 + (a1 - a0) * (0.45 if r % 2 else 0.6)
    tone = (tones[r], LT_BLOCK_LT[r])
    gs = (Geo(), Geo())
    zc, hz = za + h / 2, h / 2 - 0.3
    for k, (a, b) in enumerate(((a0, cut), (cut, a1))):
        box(gs[(k + r) % 2], ((a + b) / 2, yf - 0.25, zc), ((b - a) / 2 - 0.3, 0.25, hz), p=6, cuts=2)
    ys_ = (y0 + ins + 0.6, (y0 + y1) / 2 + (2.0 if r % 2 else -2.0), y1 - ins - 0.6)
    for k, (a, b) in enumerate(zip(ys_, ys_[1:])):
        box(gs[(k + r + 1) % 2], (xr + 0.25, (a + b) / 2, zc), (0.25, (b - a) / 2 - 0.3, hz), p=6, cuts=2)
    for g, col in zip(gs, tone):
        f.add(g, col, "body", 0, last, outline=0)


def _stone_courses(f, x0, x1, y0, y1, z0, z1, rows, name_fill=STONE, stages=None, quoins=False, tones=None,
                   joint=None):
    """A square block of dressed stone in courses; upper courses break first (`stages` fixes the stage
    each course falls at, bottom first, so a platform can follow the broken top). `tones` and `joint` (bottom up,
    one per course) give the courses a light split with soft joints (job 2); without them the shipped two tones."""
    h = (z1 - z0) / rows
    for r in range(rows):
        za = z0 + r * h
        st = stages[r] if stages else f.stage_for((r + 1) / rows, edge=0.0)

        def make_(fallen, za=za, r=r):
            g = Geo()
            if not fallen:
                g.blob(((x0 + x1) / 2, (y0 + y1) / 2, za + h / 2), ((x1 - x0) / 2 - r * 0.2, (y1 - y0) / 2 - r * 0.2, h / 2 + 0.2),
                       p=6.0)
                return g, (joint[r] if tones else STONE if r % 2 else STONE_LT)   # (job 2: the joints' tone behind)
            g = Geo()
            for k in range(3):
                rock(g, (x1 + 8 + k * 7, (y0 + y1) / 2 - 8 + k * 6, 2.2), (4.0, 3.4, 2.4), seed=r * 3 + k, jag=0.15)
            return g, STONE_DK
        f.breakable(make_, st)
        if tones:
            _course_face(f, r, za, h, x0, x1, y0, y1, st, tones)
        else:
            g = Geo()   # mortar line on the near face
            g.capsule((x0 + 1, y0 - 0.3, za + h), (x1 - 1, y0 - 0.3, za + h), 0.5)
            for k in range(3):
                xx = x0 + 3 + ((k * 7 + r * 4) % int(x1 - x0 - 4))
                g.capsule((xx, y0 - 0.3, za + 0.6), (xx, y0 - 0.3, za + h - 0.6), 0.5)
            f.add(g, MORTAR, "body", 0, min(3, st - 1), outline=0)
        if quoins:
            # (world wave B) quoins at the near corners, long and short in turn, in the other course's tone, and a
            # chip off one block of every second course (job 2: the lit corner's quoins a step over the course, the
            # other corner's in the course's tone, no lines)
            g, gl = Geo(), Geo()
            for side in (-1, 1):
                L = 6.5 if (r + (side > 0)) % 2 else 3.8
                xc = (x0 + L / 2 + 0.3) if side < 0 else (x1 - L / 2 - 0.3)
                box(gl if (tones and side < 0) else g, (xc, y0 - 0.45, za + h / 2), (L / 2, 0.45, h / 2 - 0.45), p=5,
                    cuts=2)
            if tones:
                f.add(gl, LT_QUOIN[r], "body", 0, min(3, st - 1), outline=0)
                f.add(g, tones[r], "body", 0, min(3, st - 1), outline=0)
            else:
                f.add(g, STONE_LT if r % 2 else STONE, "body", 0, min(3, st - 1), outline=0.3)
            if r % 2 == 0:
                j = f.group("body", 0, min(3, st - 1))
                xx = x0 + 3 + ((7 + r * 4) % int(x1 - x0 - 4))
                KB.chips(f.rig, j, [(xx + 0.7, za + h - 0.6, 2.6, 2.4, -1)], CHIP, y0 - 0.75, outline=0 if tones else 0.3)


# World wave B (the detail standard; opted in below): quoins at the near corners and chips on the courses, the banner
# in two tones (a team-dark head and point) with the bold three-toe paw drawn flat on the cloth (milestone 1 review,
# nit 1), the parapet's middle shield team-dark, the flag's hems.
LT_KINDS = {STONE: "stone", STONE_LT: "stone", STONE_DK: "stone", OAK: "wood", WOOD: "wood", WOOD_DK: "wood",
            ROPE: "leather", "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather", "team": "cloth",
            PLANK_LT: "wood", **{c: "stone" for c in LT_COURSE + LT_JOINT + LT_QUOIN + LT_BLOCK_LT}}
CHIP = "#D6D3CA"


def _longbow_tower(f):
    # the top two courses fall at stage 2, the next two at stage 3, the base stands (the platform follows)
    _stone_courses(f, -11, 11, -11, 11, 0, 50, 6, stages=[4, 4, 3, 3, 2, 2], quoins=True, tones=LT_COURSE,
                   joint=LT_JOINT)
    # a timber hoarding (platform) at z 56 on corbels, the crew stands on it; it sinks with the broken top
    g = Geo()
    for x in (-10, 0, 10):
        g.capsule((x, -12, 49), (x, -12, 55), 1.4)
    f.add(g, OAK, "body", 0, 1, outline=0.4)
    f.add(Geo().blob((1, 0, 56.0), (15, 15, 2.4), p=4.0), WOOD, "body", 0, 1)
    # (job 2, S1-a: new shapes that read at game scale) the hoarding's skirt, dark boards hung under the platform's
    # front edge over the corbels (a 5 lu dark band across the tower's top, dark on the lit courses) with two shooting
    # slots, and the platform's front plank lit (light on dark); inside the platform's outline, so the frame keeps
    # its size
    g = Geo()
    box(g, (0.6, -13.0, 51.9), (11.6, 1.2, 2.5), p=5, cuts=2)
    f.add(g, WOOD_DK, "body", 0, 1, outline=0.4)
    g = Geo()
    for x in (-5.0, 6.0):
        box(g, (x, -14.3, 51.6), (1.0, 0.3, 1.6), p=4, cuts=1)
    f.rig.part(f.group("body", 0, 1), g, "#3A3632", outline=0, highlight=False)
    g = Geo()
    box(g, (1.0, -14.9, 56.4), (13.6, 0.7, 1.35), p=5, cuts=2)
    f.add(g, PLANK_LT, "body", 0, 1, outline=0.3)
    f.add(Geo().blob((2, 0, 35.0), (14, 13, 2.2), p=4.0, rot=(0, 6, 0)), WOOD, "body", 2, 2)
    f.add(Geo().blob((3, 0, 18.8), (13, 12, 2.0), p=4.0, rot=(0, -9, 0)), WOOD_DK, "body", 3, 3)
    # a team banner hanging down the near face with a parchment paw, an arrow slit
    # (world wave B: 13.2 lu wide, was 12: outline v4 and the lifts cost the composed item 0.6 points of team share)
    g = Geo().slab([(-6.6, 47), (6.6, 47), (6.6, 22), (0, 17.6), (-6.6, 22)], -11.8, 1.0)
    f.add(g, None, "body", 0, 1, team=True, outline=0.5)
    g = Geo().slab([(-6.6, 47), (6.6, 47), (6.6, 43.6), (-6.6, 43.6)], -12.45, 0.3)
    g.slab([(-6.6, 24.8), (0, 20.4), (6.6, 24.8), (6.6, 22), (0, 17.6), (-6.6, 22)], -12.45, 0.3)
    look.team_part(f.rig, f.group("body", 0, 1), g, outline=0)
    bf = KB.flat_face(f.rig, f.group("body", 0, 1), [Geo().slab([(-6.6, 47), (6.6, 47), (6.6, 22), (0, 17.6),
                                                                 (-6.6, 22)], -11.8, 1.0)])   # (the paw flat on the cloth)
    f.rig.part(f.group("body", 0, 1), KB.paw(bf, Geo(), K.scr(bf, (0.0, -12.6, 33.0)), s=1.15), PARCH,
               highlight=False, outline=0)          # (the bold three-toe paw: nit 1)
    f.add(Geo().blob((7.0, -11.6, 16.0), (0.6, 0.8, 3.6), p=2.4), "#3A3632", "body", 0, 2, outline=0)
    # wooden parapet with team shields over the crew (front family)
    for st in range(4):
        h = [9.0, 7.0, 0.0, 0.0][st]
        if h <= 0:
            continue
        g = Geo().blob((11.0, 0, 56.0 + h * 0.5), (2.2, 14.0, h * 0.55 + 0.5), p=3.6)
        f.add(g, WOOD_DK, "front", st, st)
        for y in (-8.0, 0.0, 8.0):
            g = Geo().blob((13.0, y, 56.0 + h * 0.5), (1.3, 3.3, h * 0.5 + 0.3), p=2.6)
            if y == 0.0:
                look.team_part(f.rig, f.group("front", st, st), g, outline=0.4)
            else:
                f.add(g, None, "front", st, st, team=True, outline=0.4)
    for k in range(6):
        g = Geo()
        rock(g, (8 + k * 4, -10 + k * 4, 2.4), (4.4, 3.8, 2.6), seed=40 + k, jag=0.15)
        f.add(g, STONE_DK, "rubble")
    f.add(Geo().blob((14, 2, 2), (7, 8, 1.4), p=2.4), None, "rubble", team=True)
    scaffold(f, -13, 13, -13, 13, 58)


LONGBOW_TOWER = make("longbow_tower", "Longbow Tower", AGE, "tower", _longbow_tower, canvas=(240, 300), feet=(118, 266),
                     height=112, hit=(0, 32), material="stone", flag=(-8.0, 9.0, 57.5, 40.0), flag_len=16.0, foot=17.0,
                     yaw=-14.0, crew=dict(visualId="unit.longbowman", at=(1.5, 0.0, 58.2), scale=0.6))
KW.banner_hems(LONGBOW_TOWER, (-8.0, 9.0, 57.5), 40.0, 16.0, 10.0)
# (highlight 1.6: at 1.8 the team highlight's white overlay, 0.3 x 1.8, passes the 0.5 team cut on the lit shields)
LW.opt_in(LONGBOW_TOWER, LT_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)


# ================================================================================ Crossbow Keep (tower)
def _ck_sector(r, za, lo, hi):
    """Course r's ring between the angles lo and hi (radians; the camera looks along +y, so pi..2*pi is the near half,
    screen left to right): the ring cut by two planes through the keep's axis (the cuts capped). Two more profile rings
    just inside the bevels keep the face's smooth normals level (with the bevels' rings alone every course split into
    a lit top and a dark bottom: the Keep's gate tower's lesson); the top course stops 0.2 lu under the platform's top
    (its cap was coplanar with the platform's, and the sectors' seams showed through)."""
    r0, r1 = 12.4 - 0.15 * r, 12.6 - 0.15 * r
    top = 7.8 if r == 5 else 8.0
    g = Geo().lathe([(r0, 0), (r1, 0.6), (r1, 0.85), (r1, top - 0.85), (r1, top - 0.6), (r0, top)],
                    (0, 0, za), (0, 0, za + top), segs=56)
    g.clip((0, 0, za + 4.0), (math.sin(lo), -math.cos(lo), 0.0))
    g.clip((0, 0, za + 4.0), (-math.sin(hi), math.cos(hi), 0.0))
    return g


# (job 2, S1-a: the Keep's light split on a round keep) each course in three sectors cut at its own block joints (so
# the tone steps follow the masonry, staggered course by course): the left blocks lit, the front ones a step down, the
# right ones in the core shadow; and the courses in three groups bottom up as the Longbow Tower's (the upper two lit,
# a core shadow toward the plinth). Rows bottom up, each (lit, mid, shadow), the groups and sectors 14-20 levels apart.
CK_TONES = (("#AEACA4", "#9A9890", "#828078"), ("#B4B2AA", "#A09E96", "#88867E"),
            ("#C0BEB6", "#ACAAA2", "#94928A"), ("#C6C4BC", "#B2B0A8", "#9A9890"),
            ("#D4D2CA", "#C0BEB6", "#A8A69E"), ("#DAD8D0", "#C6C4BC", "#AEACA4"))
CK_JOINT = ("#8D8A82", "#928F87", "#9C9990", "#A29F96", "#ABA89F", "#B0ADA4")
CK_CORBEL = "#D2CFC4"
CK_SLOT = "#4A4642"


def _crossbow_keep(f):
    # a round keep in courses, a battered plinth, arrow slits, a team shield with a parchment cross-bolt
    f.add(Geo().lathe([(15.0, 0), (14.0, 6.0), (13.0, 8.0), (0, 8.0)], (0, 0, 0), (0, 0, 8.0), segs=28),
          STONE_DK, "body", 0, 3)
    rows = 6
    for r in range(rows):
        za = 8.0 + r * 8.0
        st = [4, 4, 3, 3, 2, 2][r]   # the top two courses fall at stage 2, the next two at 3 (the platform follows)
        # the course's joints round its near half (world wave B), staggered course by course; the sectors' cuts at the
        # second and fourth joints (job 2)
        joints_a = [math.pi * (1.1 + (i + (0.5 if r % 2 else 0.0)) * 0.16) for i in range(5)]
        cuts = (math.pi * 0.5, joints_a[2], joints_a[4], math.pi * 2.5)

        def make_(fallen, za=za, r=r):
            if not fallen:
                return None, None
            g = Geo()
            for k in range(3):
                rock(g, (16 + k * 6, -6 + k * 6, 2.2), (4.0, 3.4, 2.4), seed=60 + r * 3 + k, jag=0.15)
            return g, STONE_DK
        # (the standing ring in its three sectors on the same frames as the shipped ring; the fallen stones as before)
        for si in range(3):
            f.add(_ck_sector(r, za, cuts[si], cuts[si + 1]), CK_TONES[r][si], "body", 0, min(3, st - 1))
        if st <= 3:
            g, fill = make_(True)
            f.add(g, fill, "body", st, 3)
        g = Geo().lathe([(12.7, -0.25), (12.9, 0), (12.7, 0.25)], (0, 0, za + 8.0), (0, 0, za + 8.05), segs=28)
        rr = 12.75 - 0.15 * r
        for a in joints_a[1:]:                     # (job 2: four a course, the far left one dropped)
            g.capsule((rr * math.cos(a), rr * math.sin(a), za + 0.7), (rr * math.cos(a), rr * math.sin(a), za + 7.3),
                      0.36)
        f.add(g, CK_JOINT[r], "body", 0, min(3, st - 1), outline=0)    # (job 2: soft steps, not dark mortar lines)
    for z, last in ((22.0, 2), (42.0, 1)):
        f.add(Geo().blob((4.0, -11.6, z), (0.8, 0.8, 3.6), p=2.4), "#3A3632", "body", 0, last, outline=0)
    g = Geo().blob((-4.0, -12.4, 34.0), (5.4, 1.4, 6.4), p=2.6, taper=(0.4, 1.0))
    f.add(g, None, "body", 0, 1, team=True, outline=0.5)
    g = Geo().blob((-4.0, -12.55, 34.0), (5.42, 1.5, 6.42), p=2.6, taper=(0.4, 1.0))   # (two tones: a team-dark chief,
    g.clip((0, 0, 36.4), (0, 0, -1))                                                  # cut from the shield's shape)
    look.team_part(f.rig, f.group("body", 0, 1), g, outline=0)
    g = Geo().capsule((-7.4, -13.6, 37.0), (-0.6, -13.6, 31.0), 0.7)
    g.capsule((-1.4, -13.6, 31.6), (-0.4, -13.6, 30.6), 1.1)
    f.add(g, PARCH, "body", 0, 1, outline=0.2)
    # a stone platform at z 56 with a projecting wooden hoarding
    f.add(Geo().lathe([(13.0, 0), (15.0, 2.0), (15.0, 4.0), (0, 4.0)], (0, 0, 52.0), (0, 0, 56.0), segs=28),
          STONE_LT, "body", 0, 1)
    # (job 2, S1-a: a new shape at game scale) machicolations under the platform's lip: stepped corbels in the lit
    # stone over dark slots, a 5 lu band that reads dark under the lit rim (inside the platform's outline)
    g = Geo().lathe([(12.05, 0), (12.25, 0.3), (12.25, 4.9), (12.05, 5.2)], (0, 0, 47.2), (0, 0, 52.4), segs=40)
    f.rig.part(f.group("body", 0, 1), g, CK_SLOT, outline=0, highlight=False)
    g = Geo()
    for i in range(8):
        a = math.pi * (1.06 + i * 0.88 / 7)
        d = math.degrees(a)
        box(g, (13.3 * math.cos(a), 13.3 * math.sin(a), 50.4), (1.5, 1.3, 1.9), p=5, cuts=2, rot=(0, 0, d))
        box(g, (12.6 * math.cos(a), 12.6 * math.sin(a), 47.9), (0.9, 1.1, 0.8), p=5, cuts=2, rot=(0, 0, d))
    f.add(g, CK_CORBEL, "body", 0, 1, outline=0.3)
    f.add(Geo().blob((2, 0, 41.0), (14, 13, 2.2), p=4.0, rot=(0, 6, 0)), WOOD, "body", 2, 2)
    f.add(Geo().blob((3, 0, 25.0), (13, 12, 2.0), p=4.0, rot=(0, -9, 0)), WOOD_DK, "body", 3, 3)
    # crenellated parapet over the crew (front family), team pennons on the merlons
    for st in range(4):
        h = [9.0, 7.0, 0.0, 0.0][st]
        if h <= 0:
            continue
        g = Geo()
        for k in range(5):
            a = math.radians(-70 + 35 * k)
            g.blob((13.0 * math.cos(a), 13.0 * math.sin(a), 56.0 + h * 0.5), (2.6, 3.0, h * 0.55), p=4.0)
        f.add(g, STONE_LT, "front", st, st)
        # (world wave B: the band 2.6 lu tall, was 1.2: the shipped v3 line round the thin ring was team-coloured)
        g = Geo().lathe([(14.6, -1.3), (15.2, -0.8), (15.2, 0.8), (14.6, 1.3)], (0, 0, 56.6 + h * 0.3),
                        (0, 0, 56.7 + h * 0.3), segs=28)
        f.add(g, None, "front", st, st, team=True, outline=0.3)
    for k in range(6):
        g = Geo()
        rock(g, (10 + k * 4, -8 + k * 3, 2.4), (4.4, 3.8, 2.6), seed=80 + k, jag=0.15)
        f.add(g, STONE_DK, "rubble")
    f.add(Geo().blob((16, 2, 2), (7, 8, 1.4), p=2.4), None, "rubble", team=True)
    scaffold(f, -15, 15, -15, 15, 58)


CROSSBOW_KEEP = make("crossbow_keep", "Crossbow Keep", AGE, "tower", _crossbow_keep, canvas=(240, 300), feet=(118, 266),
                     height=112, hit=(0, 32), material="stone", flag=(-9.0, 9.0, 57.5, 40.0), flag_len=16.0,
                     flag_width=10.6, foot=18.0,
                     yaw=-14.0, crew=dict(visualId="unit.crossbowman", at=(1.5, 0.0, 58.2), scale=0.6))
# World wave B (the detail standard): the joints of the courses' blocks, the team shield in two tones, the flag's hems
CK_KINDS = {STONE: "stone", STONE_LT: "stone", STONE_DK: "stone", OAK: "wood", WOOD: "wood", WOOD_DK: "wood",
            "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather", "team": "cloth", CK_CORBEL: "stone",
            **{c: "stone" for row in CK_TONES for c in row}, **{c: "stone" for c in CK_JOINT}}
KW.banner_hems(CROSSBOW_KEEP, (-9.0, 9.0, 57.5), 40.0, 16.0, 10.6)   # (10.6 wide: outline v4 took 0.6 points)
LW.opt_in(CROSSBOW_KEEP, CK_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)


# =================================================================================== Levy Camp (camp)
# (job 2, S1-a: the canvas's lit side against its shadow side) the tent's canvas wall in three sectors, the left lit,
# the front a step down, the right (toward the cook fire and the door) in shadow, about 20 levels apart; the seams in
# each sector's own shade
LC_CANVAS = ("#F0E8D2", "#C2B79E", "#8F846D")     # (WORLD-F: the sectors 25-50 levels apart, so the split reads at 1x)
LC_SEAM = ("#D3CAB2", "#A99E86", "#776D5A")
LC_HEM = ("#7D725D", "#625948", "#4C4538")       # (WORLD-F) the wall's muddy hem: a dark band under the pale canvas
LC_CUTS = (math.pi * 0.5, math.pi * 1.36, math.pi * 1.7, math.pi * 2.5)
BARREL = "#5A4A3E"
HOOP_LT = "#D9CDB0"


def _lc_wall(r, z1, lo, hi):
    """The canvas wall's sector between the angles lo and hi (pi..2*pi the near half, screen left to right)."""
    g = Geo().lathe([(r, 0), (r, z1)], (0, 0, 0), (0, 0, z1), segs=56)
    g.clip((0, 0, z1 / 2), (math.sin(lo), -math.cos(lo), 0.0))
    g.clip((0, 0, z1 / 2), (-math.sin(hi), math.cos(hi), 0.0))
    return g


def _levy_camp(f):
    # a striped bell tent: a cone roof in team and parchment stripes, a wall, a scalloped team valance
    def tent(lo, hi, sag=0.0, k_=1.0):
        # (world wave B: `k_` widens the roof, the stripes and the valance: the sagging roof of stage 2 slumps out)
        for si in range(3):
            f.add(_lc_wall(20.0, 20.0 - sag, LC_CUTS[si], LC_CUTS[si + 1]), LC_CANVAS[si], "body", lo, hi)
        g = Geo().lathe([(23.0 * k_, 0), (14.0 * k_, 16.0), (5.0 * k_, 30.0 - sag), (0, 34.0 - sag)], (0, 0, 20.0 - sag),
                        (0, 0, 54.0 - 2 * sag), segs=28)
        f.add(g, None, "body", lo, hi, team=True)
        g = Geo()
        for k in range(8):   # parchment stripes on the roof
            a = k * math.pi / 4
            g.capsule((math.cos(a) * 22.0 * k_, math.sin(a) * 22.0 * k_, 20.6 - sag),
                      (math.cos(a) * 2.0, math.sin(a) * 2.0, 52.0 - 2 * sag), 2.2, 0.8)
        f.add(g, PARCH, "body", lo, hi, outline=0.3)
        g = Geo()
        for k in range(14):   # scalloped valance (world wave B: team-dark, so the tent is a two-tone team zone)
            a = k * 2 * math.pi / 14
            g.blob((math.cos(a) * 23.2 * k_, math.sin(a) * 23.2 * k_, 18.6 - sag), (3.6, 3.6, 2.6), p=2.0)
        look.team_part(f.rig, f.group("body", lo, hi), g, outline=0.4)
        gs = [Geo(), Geo(), Geo()]    # (world wave B) seams down the canvas wall's near half (job 2: in its sector's shade)
        for k in range(5):
            a = math.pi * (1.12 + k * 0.19)
            si = 0 if a < LC_CUTS[1] else (1 if a < LC_CUTS[2] else 2)
            gs[si].capsule((math.cos(a) * 20.15, math.sin(a) * 20.15, 0.6), (math.cos(a) * 20.15, math.sin(a) * 20.15,
                                                                              15.6 - sag), 0.42)
        for si, g in enumerate(gs):
            f.add(g, LC_SEAM[si], "body", lo, hi, outline=0)
        # (WORLD-F, the finish wave: the camp's value step at the Gabion Wall's size) the canvas wall's lower 6.5 lu
        # splashed with mud in each sector's own dark, just proud of the wall, so the pale canvas stands on a dark hem
        # (inside the silhouette: the sheet keeps its pixels)
        for si in range(3):
            g = Geo().lathe([(20.12, 0), (20.12, 6.5)], (0, 0, 0), (0, 0, 6.5), segs=56)
            g.clip((0, 0, 3.25), (math.sin(LC_CUTS[si]), -math.cos(LC_CUTS[si]), 0.0))
            g.clip((0, 0, 3.25), (-math.sin(LC_CUTS[si + 1]), math.cos(LC_CUTS[si + 1]), 0.0))
            f.add(g, LC_HEM[si], "body", lo, hi, outline=0)
    tent(0, 1, k_=1.04)            # (the shipped v3 line round the left guy rope was team-coloured: 1.8 points)
    tent(2, 2, sag=5.0, k_=1.08)
    g = Geo().lathe([(21.0, 0), (21.0, 10.0), (12.0, 18.0), (0, 20.0)], (0, 0, 0), (0, 0, 20.0), segs=28)
    f.add(g, CANVAS, "body", 3, 3)
    g = Geo().capsule((0, 0, 50.0), (0, 0, 64.0), 1.1)
    f.add(g, OAK, "body", 0, 1, outline=0.4)
    g = Geo().sphere((0, 0, 65.0), 1.8, cuts=3)
    f.add(g, "#D4A437", "body", 0, 1, finish="metal", outline=0.5)
    g = Geo().capsule((0, 0, 41.0), (0, 0, 55.0), 1.1)              # (world wave B: stage 2's pole sinks with the roof)
    f.add(g, OAK, "body", 2, 2, outline=0.4)
    g = Geo().sphere((0, 0, 56.0), 1.8, cuts=3)
    f.add(g, "#D4A437", "body", 2, 2, finish="metal", outline=0.5)
    # guy ropes and pegs
    g = Geo()
    for k in range(5):
        a = math.radians(-150 + 60 * k)
        g.capsule((math.cos(a) * 22.0, math.sin(a) * 22.0, 19.0), (math.cos(a) * 34.0, math.sin(a) * 30.0, 0.5), 0.5)
    f.add(g, ROPE, "body", 0, 2, outline=0.3)
    # (job 2, S1-a: a new shape at game scale) a dark water barrel with pale hoops in front of the lit canvas, dark on
    # light (7 lu across; inside the camp's frame: its foot stays above the front peg's)
    bx, by = -8.0, -24.0
    f.add(Geo().lathe([(3.2, 0), (3.7, 3.8), (3.2, 7.6), (0, 7.6)], (bx, by, 0), (bx, by, 7.6), segs=20), BARREL,
          "body", 0, 3)
    g = Geo()
    for z in (1.4, 6.1):
        g.lathe([(3.45, -0.65), (3.85, 0.0), (3.45, 0.65)], (bx, by, z), (bx, by, z + 0.05), segs=20)
    f.add(g, HOOP_LT, "body", 0, 3, outline=0.3)
    # (a band painted in the side's colour between the hoops: the barrel's new silhouette cost the first body frame
    # 0.6 points of team share, and the band pays it back)
    g = Geo().lathe([(3.55, -1.15), (3.86, -0.9), (3.86, 0.9), (3.55, 1.15)], (bx, by, 3.75), (bx, by, 3.8), segs=20)
    f.add(g, None, "body", 0, 3, team=True, outline=0.3)
    g = Geo()
    for k in range(5):
        a = math.radians(-150 + 60 * k)
        g.capsule((math.cos(a) * 33.4, math.sin(a) * 29.4, 0.0), (math.cos(a) * 34.6, math.sin(a) * 30.4, 3.2), 0.8, 0.6)
    f.add(g, OAK, "body", 0, 3, outline=0.3)
    # the door flap (door family: closed, half open, open)
    for i, (ang, w) in enumerate(((0.0, 8.0), (30.0, 6.0), (60.0, 3.6))):
        g = Geo().slab([(20.6, 0.0), (20.6 + w * 0.4, 0.0), (20.0, 18.0), (18.0, 18.0)], -6.0 - ang * 0.12, 1.2)
        f.add(g, CANVAS, "door", i, i)
        f.add(Geo().blob((19.6, -6.0, 3.0), (2.6, 3.6, 3.0 + 2 * i), p=2.2), "#3A322E", "door", i, i, outline=0)
    # the cook fire: a ring of stones, a tripod and a pot, a small pale flame
    g = Geo()
    for k in range(7):
        a = k * 2 * math.pi / 7
        rock(g, (34.0 + math.cos(a) * 5.0, -14.0 + math.sin(a) * 4.0, 1.4), (1.8, 1.6, 1.4), seed=k, jag=0.2)
    f.add(g, STONE_DK, "body", 0, 3)
    f.add(Geo().blob((34.0, -14.0, 1.2), (4.0, 3.4, 1.0), p=2.2), ASH, "body", 0, 3)
    f.add(Geo().lathe([(0, 0), (2.4, 1.0), (2.2, 3.4), (0, 6.0)], (34.0, -14.0, 1.0), (34.0, -14.0, 7.0), segs=10),
          None, "body", 0, 1, glow=FIRE, outline=0.4)
    g = Geo()
    for k in range(3):
        a = k * 2 * math.pi / 3
        g.capsule((34.0 + math.cos(a) * 6.0, -14.0 + math.sin(a) * 5.0, 0.0), (34.0, -14.0, 16.0), 0.7)
    f.add(g, OAK, "body", 0, 2, outline=0.3)
    f.add(Geo().blob((34.0, -14.0, 10.0), (3.6, 3.4, 3.0), p=2.2), IRON, "body", 0, 2, finish="metal")
    for k in range(5):
        a = k * 1.3
        f.add(Geo().capsule((math.cos(a) * 14, math.sin(a) * 14, 1.2), (math.cos(a) * 14 + 30 * math.cos(a + 1.4),
                                                                        math.sin(a) * 14 + 22 * math.sin(a + 1.4), 1.4), 1.2), OAK, "rubble")
    f.add(Geo().blob((6, -10, 3), (16, 9, 2.4), p=2.4), None, "rubble", team=True)
    f.add(Geo().blob((-4, 6, 2), (12, 10, 2.0), p=2.4), CANVAS, "rubble")
    scaffold(f, -20, 20, -20, 20, 50, levels=1)


LEVY_CAMP = make("levy_camp", "Levy Camp", AGE, "camp", _levy_camp, canvas=(300, 250), feet=(140, 214), height=86,
                 hit=(0, 24), material="wood", flag=(-26.0, -20.0, 0.0, 74.0), flag_len=20.0, foot=30.0, yaw=-24.0,
                 lights=[((34.0, -14.0, 5.0), 12, 1)], smoke=[((34.0, -14.0, 12.0), 0)],
                 extra_meta={"flag": {"crumbleMax": 2, "z": "front"}})
# World wave B (the detail standard): the valance in team-dark (the tent was one flat team cone), seams down the canvas
# wall, pegs at the guy ropes' feet, the flag's hems; the parchment stripes kept
LC_KINDS = {CANVAS: "cloth", "#BDB29A": "cloth", PARCH: "cloth", OAK: "wood", WOOD: "wood", ROPE: "leather",
            STONE_DK: "stone", ASH: "stone", IRON: "iron", "#6E5A45": "wood", "#9C8468": "wood", "#CDBB92": "leather",
            "team": "cloth", BARREL: "wood", HOOP_LT: "wood", **{c: "cloth" for c in LC_CANVAS + LC_SEAM}, **{c: "leather" for c in LC_HEM}}
KW.banner_hems(LEVY_CAMP, (-26.0, -20.0, 0.0), 74.0, 20.0, 10.0)
LW.opt_in(LEVY_CAMP, LC_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)     # (team-heavy: highlight at most 1.6)


# ==================================================================================== Wolf Pits (trap)
POINT = "#E8DEC6"             # (job 2, S1-b) the stakes' bleached points, the trap's sign
WP_POINTS = ((-13.0, -2.0, -2.2), (-6.5, 3.0, -1.0), (0.0, -3.0, 0.0), (6.5, 3.0, 1.0), (13.0, -2.0, 2.2))   # (job 4)
HURDLE_DK = "#55473A"
HURDLE_WITHY = "#806C56"


def _wolf_pits(f):
    rim = Geo().lathe([(14.0, 0), (17.0, 1.6), (15.4, 3.0), (12.0, 2.0)], (0, 0, 0), (0, 0, 3.0), segs=28, squash=(1.6, 1.0))
    f.add(rim, EARTH, "trap", 0, 3)
    f.add(Geo().blob((0, 0, 0.4), (21, 13, 0.8), p=2.4), EARTH_DK, "trap", 0, 3, outline=0)
    stakes = [((-12 + k * 4.0), (-6 + (k % 3) * 6.0) * 0.9) for k in range(7)]

    def spikes(lo, hi, broken=False):
        g, t = Geo(), Geo()
        for i, (x, y) in enumerate(stakes):
            h = 9.0 if not broken or i % 2 else 4.0
            g.capsule((x, y, 0.5), (x + 1.5, y, h), 1.2, 1.0)
            if not broken or i % 2:
                t.lathe([(1.0, 0), (0, 3.6)], (x + 1.5, y, h), (x + 2.2, y, h + 3.4), segs=8)
        f.add(g, TIP, "trap", lo, hi, outline=0.4)
        # (world wave B: fire-hardened points; job 2, S1-b: bleached pale, so the points are the trap's sign)
        f.add(t, POINT, "trap", lo, hi, outline=0.4)
    spikes(0, 0)
    spikes(2, 2)
    spikes(3, 3, broken=True)
    # armed: a woven wattle hurdle with a scatter of straw hides the pit (job 2, S1-b: the hurdle a dark step, so the
    # pale stake points that pierce it read as the trap's one bold sign at game scale: a row of seven, 3.2 lu across
    # and 6 lu tall; inside the trap frame's bounds)
    g = Geo().blob((0, 0, 2.6), (19.0, 11.0, 0.9), p=3.4)
    f.add(g, WOOD_DK, "trap", 1, 1)
    g, w = Geo(), Geo()
    for k in range(7):
        x = -15 + k * 5.0
        g.capsule((x, -10.0, 3.4), (x + 1.0, 10.0, 3.4), 0.7)
    for k in range(4):        # (world wave B) withies woven across the rods in a lighter tone
        y = -7.5 + k * 5.0
        w.capsule((-17.0, y, 3.9), (17.0, y + 0.6, 3.9), 0.75)
    f.add(g, HURDLE_DK, "trap", 1, 1, outline=0.3)
    f.add(w, HURDLE_WITHY, "trap", 1, 1, outline=0.3)
    # (job 4, the 1x read: five big points in place of seven small ones and the straw tufts: a fan of pale spikes,
    # 5.6 lu thick and 10.6 lu tall, through the dark hurdle, light on dark at 1x; the straw cluttered it)
    g = Geo()
    for x, y, lean in WP_POINTS:
        g.lathe([(2.8, 0), (2.2, 3.4), (0, 10.6)], (x, y, 2.6), (x + lean, y, 13.2), segs=12)
    f.add(g, POINT, "trap", 1, 1, outline=0.4)
    g = Geo()   # sprung: the hurdle snapped in two, its halves flung up
    g.blob((-9, -3, 7.0), (9.0, 6.0, 0.9), p=3.4, rot=(0, -30, 0))
    g.blob((9, 3, 7.0), (9.0, 6.0, 0.9), p=3.4, rot=(0, 30, 0))
    f.add(g, WOOD, "trap", 2, 2)
    # a marker stick with a team rag (every frame), its tail end in team-dark
    f.add(Geo().capsule((-17.0, 8.0, 0), (-18.0, 8.0, 16.0), 0.9), OAK, "trap", 0, 3)
    # (world wave B: the rag 0.4 lu deeper at its foot; its top and the pile keep the team frame's bounds; job 2: its
    # foot 0.8 lu deeper again, for the stake points' new silhouette on the armed frame)
    g = Geo().slab([(-18.0, 15.5), (-26.0, 14.0), (-24.0, 9.8), (-18.0, 10.3)], 8.0, 1.0)
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)
    g = Geo().slab([(-22.4, 14.75), (-26.0, 14.0), (-24.0, 9.8), (-21.6, 10.0)], 7.4, 0.3)
    look.team_part(f.rig, f.group("trap", 0, 3), g, outline=0)
    g = Geo().blob((-15.0, 10.0, 2.0), (3.6, 2.6, 2.2), p=2.2)
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)


WOLF_PITS = make("wolf_pits", "Wolf Pits", AGE, "trap", _wolf_pits, canvas=(200, 120), feet=(100, 92), height=24,
                 hit=(0, 6), material="wood", foot=28.0, yaw=-12.0)
# World wave B (the detail standard): fire-hardened stake points, withies woven across the hurdle, the rag in two tones
WP_KINDS = {EARTH: "leather", EARTH_DK: "leather", TIP: "wood", CHAR: "wood", WOOD: "wood", WOOD_DK: "wood",
            "#B49A78": "wood", "#CDBB92": "fur", OAK: "wood", "team": "cloth", POINT: "wood", HURDLE_DK: "wood",
            HURDLE_WITHY: "wood", "#B2A27C": "fur"}
LW.opt_in(WOLF_PITS, WP_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)


# ================================================================================== Bear Snares (trap)
STEEL_LT = "#B6BEC7"          # (job 2, S1-b) the armed jaws' lit steel, the trap's sign
BS_JAW = "#43474D"            # (job 4) the armed jaws' dark iron, so their pale teeth read on it


def _jaw_set(x, y, r, lift, teeth=5, tooth=3.2):
    """(job 4) A big iron jaw snare, its two half-rings hinged along y and raised `lift` degrees (0: open flat, 90:
    snapped shut), with `teeth` wide teeth per jaw standing off each jaw's inner face; returns (jaws, teeth) Geos."""
    jaws, tg = Geo(), Geo()
    lf = math.radians(lift)
    z0 = 1.2
    for side in (-1, 1):
        def at(phi, rr=r):
            dx = rr * math.cos(phi)
            return (x + dx * math.cos(lf), y + rr * math.sin(phi), z0 + abs(dx) * math.sin(lf))
        phis = [math.radians(90 + 180 * k / 12) if side < 0 else math.radians(-90 + 180 * k / 12) for k in range(13)]
        for a, b in zip(phis, phis[1:]):
            jaws.capsule(at(a), at(b), 0.75)
        n = (math.sin(lf), 0.0, math.cos(lf)) if side < 0 else (-math.sin(lf), 0.0, math.cos(lf))   # (inner face)
        for k in range(teeth):
            phi = phis[1 + k * (len(phis) - 3) // max(1, teeth - 1)]
            q = at(phi)
            tip = (q[0] + n[0] * tooth, q[1] + n[1] * tooth, q[2] + n[2] * tooth)
            tg.lathe([(1.05, 0), (0, tooth)], q, tip, segs=6)
    jaws.lathe([(0, 0), (2.2, 0), (2.2, 0.5), (0, 0.6)], (x, y, z0 - 0.3), (x, y, z0 + 0.3), segs=14)   # the pan
    return jaws, tg


def _bear_snares(f):
    f.add(Geo().blob((0, 0, 0.3), (22, 13, 0.8), p=2.4), EARTH, "trap", 0, 3, outline=0)
    # (job 4, the 1x read: two big snares in place of three small ones; armed, their jaws stand raised with big pale
    # teeth, two toothed V's of dark iron, where three flat rings of small teeth read as a smudge at 1x; the leaves
    # lie round them, not over them)
    spots = ((-8.0, -2.0), (9.4, 3.0))
    for i, (x, y) in enumerate(spots):
        for lo, lift, jaw, teeth in ((0, 0.0, IRON_LT, STEEL_LT), (1, 50.0, BS_JAW, STEEL_LT), (2, 88.0, IRON_LT, STEEL_LT),
                                     (3, 88.0 if i == 0 else 0.0, IRON, IRON_LT)):
            j, t = _jaw_set(x, y, 6.6, lift, tooth=3.8)
            f.add(j, jaw, "trap", lo, lo, finish="metal", outline=0.4)
            f.add(t, teeth, "trap", lo, lo, finish="metal", outline=0.35)
    g = Geo()
    for lx, ly in ((-1.0, -8.0), (0.6, 9.0), (17.8, -4.0), (-16.0, -7.0)):
        g.blob((lx, ly, 1.6), (3.0, 2.4, 0.9), p=2.0)
    f.add(g, LEAF, "trap", 1, 1)
    g = Geo()
    for lx, ly in ((-19.0, -1.4), (18.4, 6.4)):
        g.blob((lx, ly, 2.0), (2.4, 1.8, 0.8), p=2.0)
    f.add(g, LEAF_DK, "trap", 1, 1, outline=0.3)
    # chains to a stake with a team rag (every frame). (World wave B: the whole marker 1 lu toward the snares, MX: the
    # detail standard's team highlight over the rag's tip widened the trap frames by 3 px, and the HD sheet's packing
    # jumped to 1.13 x; the rag 0.4 lu deeper at its foot)
    MX = 1.0
    g = Geo()
    for x, y in spots:
        g.capsule((x, y, 1.0), (-19.0 + MX, 8.0, 3.0), 0.5)
    f.add(g, IRON, "trap", 0, 3, finish="metal", outline=0.3)
    f.add(Geo().capsule((-19.0 + MX, 8.0, 0), (-20.0 + MX, 8.0, 16.0), 1.0), OAK, "trap", 0, 3)
    g = Geo().slab([(-20.0 + MX, 15.5), (-28.0 + MX, 14.0), (-26.0 + MX, 8.0), (-20.0 + MX, 8.6)], 8.0, 1.0)
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)     # (its foot 1.2 lu deeper: the marker's move cost 0.7 points;
    #                                                          job 4: 1.8 lu deeper again, for the raised jaws)
    g = Geo().slab([(-24.4 + MX, 14.75), (-28.0 + MX, 14.0), (-26.0 + MX, 8.0), (-23.6 + MX, 8.3)], 7.4, 0.3)
    look.team_part(f.rig, f.group("trap", 0, 3), g, outline=0)
    g = Geo().blob((-17.0 + MX, 10.0, 2.0), (3.6, 2.6, 2.2), p=2.2)
    f.add(g, None, "trap", 0, 3, team=True, outline=0.5)
    # (world wave B) the stake's iron ring the chains run to
    g = Geo().lathe([(1.2, -0.5), (1.9, 0.0), (1.2, 0.5)], (-19.2 + MX, 8.0, 3.0), (-19.2 + MX, 8.0, 3.1), segs=12)
    f.add(g, IRON_LT, "trap", 0, 3, finish="metal", outline=0.3)


BEAR_SNARES = make("bear_snares", "Bear Snares", AGE, "trap", _bear_snares, canvas=(200, 120), feet=(100, 92), height=20,
                   hit=(0, 6), material="wood", foot=28.0, yaw=-12.0)
# World wave B (the detail standard): the rag in two tones, an iron ring on the stake; the jaws and leaves keep their
# shapes and take the lifts
BS_KINDS = {EARTH: "leather", IRON: "iron", IRON_LT: "iron", LEAF: "fur", LEAF_DK: "fur", OAK: "wood",
            "team": "cloth", STEEL_LT: "iron", BS_JAW: "iron"}
LW.opt_in(BEAR_SNARES, BS_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)


FORTS = [SHIELD_BARRICADE, LONGBOW_TOWER, CROSSBOW_KEEP, LEVY_CAMP, WOLF_PITS, BEAR_SNARES]
