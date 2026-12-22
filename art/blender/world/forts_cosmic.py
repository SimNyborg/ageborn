"""Cosmic forts in the cartoon style (DESIGN A16.14.4; the MVP release check flagged the realistic ones;
CONTENT_PLAN 5.8 adds the Star Bulwark and the Stardust Snare).

Built with `world/fort_toon.py` (the cartoon unit look, the fort sheet contract of
`src/visuals/fortViews/atlasFortView.ts`). Heights, hit points, flag points and the crewless spire's muzzle
follow the realistic forts they replace (`styles/realistic/forts/cosmic.py`), so the game's placement lines up
unchanged. Palette: the Cosmic units' void, star white, nebula violet, lilac crystal and mint energy (outside the
team hue bands, A11); team colour on facings, bands and plates, each with the pale five-point star.

  void_rampart    wall   a void plinth with five void-metal armour plates, their crowns sloped under star-white
                         copings, team facings;
                         the edge and top crystals snap off first
  ion_spire       tower  (crewless) a star-white spire on a void star foot with a team band, three struts holding a
                         floating ring and a floating violet crystal with a robot eye (the muzzle at its tip)
  warp_barracks   camp   a void dais with an upright team portal ring and the pale star, two pylons with mint cores;
                         the portal membrane is the door family (dim, swirling, open)
  void_mine       trap   a void orb on a star marker (unarmed), half sunk with a lilac core (armed), cracked open
                         and blazing (sprung), a crater (spent)
  star_bulwark    wall   (bunker family: cover) a low curved shield wall of star-white armour plates with team
                         panels and the pale star, a mint shield shimmer along the top, a step behind it
  stardust_snare  trap   a star plate: petals folded (unarmed), open with a glittering lilac dust cloud (armed), a
                         sparkling burst with mint streaks (sprung), a dulled dusty plate (spent)

Run: `<venv>/bin/python art/blender/world/render_forts.py --age cosmic --out <scratch> [--only a,b] [--install]`.
"""
import math

from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wd as KD
from world import look_world as LW
from world.common import rock
from world.fort_toon import make, scaffold

AGE = "cosmic"
VOID = "#241A38"
VOID_LT = "#3A2D56"
VOID_DK = "#170F26"
VIOLET = "#8E44C8"
VIOLET_DK = "#6B3399"
STAR = "#E4E0F4"
STAR_DK = "#C6C0DA"
STAR_TRIM = "#ABA3C6"
STAR_PALE = "#F4F1FF"
MINT = "#3FE0B0"
MINT_CORE = "#D8FFF0"
GLOW = "#C08CFF"
GLOW_CORE = "#F1E6FF"
LILAC = "#C9B6EE"
LILAC_DK = "#9C86C8"
LILAC_CORE = "#F2ECFF"
VISOR = "#140E22"
SCORCH = "#2E2838"


def _star_pts(cx, cz, r_out, r_in, points=5, rot=90.0):
    pts = []
    for k in range(points * 2):
        r = r_out if k % 2 == 0 else r_in
        a = math.radians(rot + 180.0 * k / points)
        pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts


def _star(f, c, s, y, fam="body", lo=0, hi=1, fill=STAR_PALE):
    """The pale five-point star on a team surface facing -y."""
    f.add(Geo().slab(_star_pts(c[0], c[1], 3.4 * s, 1.4 * s), y - 0.4, 0.8), fill, fam, lo, hi, outline=0.3)


def _star_x(f, c, s, x, fam="body", lo=0, hi=1):
    """The same star on a team surface facing +x (the lane side)."""
    y, z = c
    g = Geo()
    pts = _star_pts(y, z, 3.4 * s, 1.4 * s)
    for (a, b) in zip(pts, pts[1:] + pts[:1]):
        g.capsule((x, a[0], a[1]), (x, b[0], b[1]), 0.5 * s)
    g.sphere((x, y, z), 1.2 * s, cuts=2)
    f.add(g, STAR_PALE, fam, lo, hi, outline=0)


def _starfoot(f, r, h, lo=0, hi=3, fam="body", x=0.0, y=0.0):
    """A void five-point star foot with a star-white rim and a mint glow seam."""
    g = Geo().star((x, y, h / 2), r + 2.0, r - 3.0, h, points=5, rot=(90, 0, 0))
    f.add(g, VOID_LT, fam, lo, hi, outline=0.5, finish="gloss")
    g = Geo().lathe([(0, h - 0.2), (r - 2.4, h - 0.2), (r - 2.4, h + 1.4), (0, h + 1.4)], (x, y, 0), (x, y, 1), segs=24,
                    squash=(1.0, 0.85))
    f.add(g, STAR, fam, lo, hi, outline=0.4, finish="gloss")
    g = Geo().lathe([(r - 3.4, h + 1.2), (r - 2.2, h + 1.2), (r - 2.2, h + 1.9), (r - 3.4, h + 1.9)], (x, y, 0), (x, y, 1),
                    segs=24, squash=(1.0, 0.85))
    f.add(g, None, fam, lo, hi, glow=MINT, outline=0)


# world wave D: the Cosmic palette at the detail standard: star white in three tone groups (lit, mid, shadow: the
# painted light split), void glass for the monoliths (dark violet, three groups), a dark recess in place of glow seams
STAR_T = ("#E6E2F4", "#CEC8E2", "#B2ABCA")
VGLASS = ("#6E5C98", "#594A80", "#46396A")
RECESS = "#120C1C"


def _starfoot_wd(f, r, h, lo=0, hi=3, fam="body", x=0.0, y=0.0):
    """`_starfoot` at the detail standard (world wave D): the void star foot, a star-white lit coping, a dark recess in
    place of the mint glow seam (decorative glow, T-R5)."""
    g = Geo().star((x, y, h / 2), r + 2.0, r - 3.0, h, points=5, rot=(90, 0, 0))
    f.add(g, VOID_LT, fam, lo, hi, outline=0.5, finish="gloss")
    g = Geo().lathe([(0, h - 0.2), (r - 2.4, h - 0.2), (r - 2.4, h + 1.4), (0, h + 1.4)], (x, y, 0), (x, y, 1), segs=24,
                    squash=(1.0, 0.85))
    f.add(g, STAR_T[0], fam, lo, hi, outline=0.4, finish="gloss")
    g = Geo().lathe([(r - 3.4, h + 1.2), (r - 2.2, h + 1.2), (r - 2.2, h + 1.9), (r - 3.4, h + 1.9)], (x, y, 0), (x, y, 1),
                    segs=24, squash=(1.0, 0.85))
    f.add(g, RECESS, fam, lo, hi, outline=0)


def _obelisk(g, base, h, r, lean=0.0, tilt=0.0, cap=0.0):
    """A hewn square obelisk (in place of the hexagonal crystal: the stock crystal look) standing at `base` with height
    h, leaning by `lean` (x) and `tilt` (y); `cap` > 0 stops the shaft under a capstone of that height."""
    x, y, z = base
    top = (x + lean, y + tilt, z + h)
    hh = h - cap
    g.lathe([(0, 0), (r, 0.2), (r * 0.86, hh), (0, hh)], (x, y, z), top, segs=4, rot=(0, 0, 45))
    return g


def _capstone(g, base, h, r, lean=0.0, tilt=0.0, cap=8.0):
    """The obelisk's pyramidal capstone (light on the dark shaft)."""
    x, y, z = base
    top = (x + lean, y + tilt, z + h)
    g.lathe([(0, h - cap - 0.2), (r * 0.9, h - cap - 0.2), (r * 0.6, h - cap * 0.55), (0, h)], (x, y, z), top, segs=4,
            rot=(0, 0, 45))
    return g


def _plate(g, base, h, w, d, cap=0.0, lean=0.0):
    """A void-metal armour plate standing at `base`: a slab d deep and w wide along the wall, narrowing a little to its
    top, with a chamfered top edge; `cap` > 0 stops it under a cap block of that height."""
    x, y, z = base
    hh = h - cap
    g.blob((x, y, z + hh / 2), (d / 2, w / 2, hh / 2), p=7.0, cuts=2, taper=(1.0, 0.9), shift=(lean / max(1.0, d), 0.0))
    return g


def _crystal(g, base, h, r, lean=0.0, tilt=0.0):
    """A hexagonal crystal standing at `base` (x, y, z) with height h, leaning by `lean` (x) and `tilt` (y)."""
    x, y, z = base
    top = (x + lean, y + tilt, z + h)
    g.lathe([(0, 0), (r, 0.2), (r * 0.92, h * 0.72), (0, h)], (x, y, z), top, segs=6)


# ============================================================================== Void Rampart (wall)
# World wave D (the detail standard; opted in at the end), the Cosmic starter wall: the five glowing lilac crystal
# monoliths with mint seams and glow cores between them were the stock purple crystal look (T-R3, T-R5), and hewn
# obelisks with pyramid caps still read as crystals (look-dev run r2). Now an engineered rampart:
# - five void-metal armour plates (flat-faced slabs narrowing a little to the top, the tallest in the middle,
#   cel-shaded, no glow) in the wall's light split: the near ones lit, the far ones in shadow (about 15 levels apart);
#   their tops cut on a slope that falls away from the middle plate's gable (a stepped crown: the game-scale pass,
#   where the rounded cap blocks read as white mushroom caps), each slope under a thin star-white coping (a pale
#   line along the crown: light on dark), dark joints between them;
# - their team facings as shipped but squarer (plates, not pills), with a team-dark band across each at its foot;
# - the plinth's mint glow rim a lit star-white coping on its lane edge; the team strip with team-dark ends;
# - the stages: the caps and the top plates snap first (stumps with a broken top), plate shards at the foot.
VR_SLOPE = 0.42          # the plates' crown: lu of fall per lu across (the game-scale pass)
VR_KINDS = {VGLASS[0]: "iron", VGLASS[1]: "iron", VGLASS[2]: "iron", STAR_T[0]: "ceramic", STAR_T[1]: "ceramic",
            STAR_T[2]: "ceramic", VOID: "stone", VOID_LT: "stone", "team": "polymer"}


def _rampart(f):
    f.add(Geo().blob((0, 0, 2.0), (12.0, 38.0, 2.4), p=3.0), VOID, "body", 0, 3, outline=0.5)            # plinth
    f.add(Geo().blob((9.4, -3.0, 3.6), (1.5, 30.0, 0.8), p=3.4), STAR_T[0], "body", 0, 3, outline=0.3)
    f.add(Geo().blob((7.6, 0, 3.0), (2.0, 34.0, 1.6), p=3.4), None, "body", 0, 3, team=True, outline=0.3)
    g = Geo()
    for y in (-32.0, 32.0):
        g.blob((7.6, y, 3.05), (2.1, 2.6, 1.65), p=3.4)
    look.team_part(f.rig, f.group("body", 0, 3), g, outline=0)
    # five plates (the tallest in the middle), each with its sloped crown, its coping and a team facing; near lit,
    # far in shadow
    specs = ((-28.0, 46.0, 4.6, 2, 0), (-14.0, 58.0, 5.4, 3, 0), (0.0, 68.0, 6.0, 3, 1), (14.0, 56.0, 5.4, 3, 1),
             (28.0, 44.0, 4.6, 1, 2))
    k = VR_SLOPE
    for i, (y, h, r, st, grp) in enumerate(specs):
        lean = -1.0 if i % 2 else -1.6
        w, d = 12.6, r * 1.9

        def crown(g, y=y, h=h, w=w, drop=0.0):
            """Cut g along the plate's crown (`drop` lu under it): the slope falls away from the middle."""
            top = 4.0 + h - drop
            if abs(y) < 1.0:
                g.clip((0, 0, top), (0, -k, 1)).clip((0, 0, top), (0, k, 1))
            else:
                sd = 1.0 if y < 0 else -1.0
                g.clip((0, y + sd * w / 2, top), (0, -sd * k, 1))
            return g

        def mono(fallen, y=y, h=h, d=d, lean=lean, i=i, w=w, grp=grp):
            g = Geo()
            if not fallen:
                _plate(g, (0, y, 4.0), h + 4.0, w, d, lean=lean)
                return crown(g), VGLASS[grp]
            g.blob((7.0 + i + h * 0.22, y + 4.0, 4.6), (h * 0.24, w * 0.46, d * 0.4), p=7.0, cuts=2, rot=(0, 0, 18 + i * 6))
            return g, VGLASS[2]
        f.breakable(mono, st, finish="metal", outline=0.7)
        hi = min(3, st - 1)
        # the coping: the crown's top 2.4 lu, a little proud of the plate; the middle plate's in two halves, one under
        # each slope of its gable (sd: +1 where the slope falls toward -y)
        for sd in ((1.0, -1.0) if abs(y) < 1.0 else ((1.0 if y < 0 else -1.0),)):
            g = Geo()
            _plate(g, (0, y, 4.0), h + 4.0, w + 0.4, d + 0.9, lean=lean)
            ey = 0.0 if abs(y) < 1.0 else y + sd * w / 2          # the crown's high edge
            if abs(y) < 1.0:
                g.clip((0, 0, 0), (0, sd, 0))                     # keep the half the slope falls toward
            g.clip((0, ey, 4.0 + h), (0, -sd * k, 1))
            g.clip((0, ey, 4.0 + h - 2.4), (0, sd * k, -1))
            f.add(g, STAR_T[grp], "body", 0, hi, finish="gloss", outline=0.6)
        f.add(Geo().blob((d * 0.5 + 0.2, y, 4.0 + h * 0.37), (1.2, w * 0.34, h * 0.27), p=4.6, rot=(0, -3, 0)), None, "body",
              0, hi, team=True, outline=0.4)
        look.team_part(f.rig, f.group("body", 0, hi),
                       Geo().blob((d * 0.5 + 0.3, y, 4.0 + h * 0.12), (1.25, w * 0.32, 1.6), p=4.6, rot=(0, -3, 0)), outline=0)
        if st <= 3:      # the stump left on the plinth when the plate snaps: a broken top
            g = Geo()
            _plate(g, (0, y, 4.0), h * 0.32, w, d)
            g.clip((0, y, 4.0 + h * 0.28), (0.4, 0.3, 1))
            f.add(g, VGLASS[2], "body", st, 3, finish="metal", outline=0.6)
    # the joints between the plates: dark recesses (they read as the plates' edges at game scale), each under the lower
    # neighbour's crown
    g = Geo()
    for y, z1 in ((-21.0, 47.0), (-7.0, 58.0), (7.0, 58.0), (21.0, 45.0)):
        g.blob((0.4, y, (6.0 + z1) / 2), (4.0, 0.9, (z1 - 6.0) / 2), p=4.0, cuts=1)
    f.add(g, RECESS, "body", 0, 1, outline=0.0)
    _star_x(f, (0.0, 3.0), 1.0, 9.8, lo=0, hi=2)
    # rubble: obelisk pieces, capstones, the plinth, team facing shards
    g = Geo()
    for k in range(6):
        g.blob((-6 + k * 3.0, -30 + k * 11.0, 3.0), (3.4, 4.6, 2.4 + (k % 3) * 0.6), p=6.0, cuts=2, rot=(0, 0, 20 * (1 if k % 2 else -1)))
    f.add(g, VGLASS[2], "rubble", finish="metal")
    g = Geo()
    for k in range(2):
        g.blob((-2 + k * 8.0, -12 + k * 22.0, 2.4), (4.0, 5.6, 2.2), p=4.0, cuts=2, rot=(0, 0, 14))
    f.add(g, STAR_T[1], "rubble", finish="gloss")
    f.add(Geo().blob((0, 0, 1.6), (12.0, 38.0, 2.0), p=3.0), VOID, "rubble")
    f.add(Geo().blob((10, 4, 2.2), (5, 8, 0.8), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -8, 8, -40, 40, 62, wood=STAR_TRIM, rope=VOID_LT)


VOID_RAMPART = make("void_rampart", "Void Rampart", AGE, "wall", _rampart, canvas=(300, 250), feet=(150, 218),
                    height=92, hit=(2, 34), material="energy", flag=(-11.0, 0.0, 0.0, 86.0), flag_len=20.0, foot=28.0,
                    yaw=-38.0, pole_fill=VOID_LT, tip_fill=MINT)


# =============================================================================== Ion Spire (tower)
IS_TOP = 40.0
IS_MUZ = (0.0, 0.0, 63.0)


# World wave D (the detail standard; opted in at the end): the star foot with a lit coping and a dark recess; the
# spire in star white with its light split (the lower pieces a step darker); its mint light strip gone; the team band
# with a team-dark lip and the pale star; the floating ring in team with a team-dark inner ring, its glow dots gone;
# the floating violet glow crystal (the stock crystal look) a faceted emitter of dark void glass (cel-shaded) with a
# star-white collar at its waist and the robot eye: the eye and a small violet lens at the tip (the muzzle) are its
# lights, where the code's light glows.
IS_KINDS = {STAR_T[0]: "ceramic", STAR_T[1]: "ceramic", STAR_T[2]: "ceramic", STAR_TRIM: "iron", VOID_LT: "stone",
            VGLASS[0]: "glass", VGLASS[1]: "glass", VGLASS[2]: "glass", "team": "polymer"}


def _ion(f):
    _starfoot_wd(f, 13.0, 4.0)
    for (z0, z1, st, tone) in ((4.0, 17.0, 4, STAR_T[2]), (17.0, 29.0, 3, STAR_T[1]), (29.0, IS_TOP, 2, STAR_T[0])):
        def piece(fallen, z0=z0, z1=z1, tone=tone):
            if not fallen:
                k0, k1 = 1.0 - 0.45 * z0 / IS_TOP, 1.0 - 0.45 * z1 / IS_TOP
                return Geo().lathe([(0, z0), (6.4 * k0, z0), (6.4 * k1, z1), (0, z1)], (0, 0, 0), (0, 0, 1), segs=6), tone
            return Geo().blob((14.0 + z0 * 0.2, -6.0 + z0 * 0.3, 3.0), (7.0, 3.6, 3.0), p=3.0, rot=(0, 0, z0 * 3)), STAR_T[2]
        f.breakable(piece, st, finish="gloss")
    f.add(Geo().lathe([(0, 10.0), (6.0, 10.0), (5.6, 16.0), (0, 16.0)], (0, 0, 0), (0, 0, 1), segs=6), None, "body", 0, 3,
          team=True, outline=0.4)
    look.team_part(f.rig, f.group("body", 0, 3), Geo().lathe([(0, 8.8), (6.25, 8.8), (6.15, 10.4), (0, 10.4)], (0, 0, 0),
                                                            (0, 0, 1), segs=6), outline=0)
    _star(f, (0.0, 13.0), 0.7, -5.4, lo=0, hi=3)
    g = Geo()
    for k in range(3):
        a = math.radians(90 + 120 * k)
        x0, y0 = 3.2 * math.cos(a), 3.2 * math.sin(a) * 0.85
        x1, y1 = 9.0 * math.cos(a), 9.0 * math.sin(a) * 0.85
        g.capsule((x0, y0, IS_TOP - 2.0), (x1, y1, IS_TOP + 6.0), 1.1, 0.8)
    f.add(g, STAR_TRIM, "body", 0, 1, finish="metal", outline=0.5)
    g = Geo()
    n = 24
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        g.capsule((10.0 * math.cos(a0), 8.5 * math.sin(a0), IS_TOP + 7.0), (10.0 * math.cos(a1), 8.5 * math.sin(a1), IS_TOP + 7.0),
                  1.3, segs=8, rings=2)
    f.add(g, None, "body", 0, 1, team=True, outline=0.5)
    g = Geo()
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        g.capsule((8.7 * math.cos(a0), 7.3 * math.sin(a0), IS_TOP + 6.6), (8.7 * math.cos(a1), 7.3 * math.sin(a1), IS_TOP + 6.6),
                  0.6, segs=6, rings=2)
    look.team_part(f.rig, f.group("body", 0, 1), g, outline=0)
    # the faceted emitter: dark void glass, a star-white collar at its waist, the eye, a small violet lens at the tip
    g = Geo()
    g.lathe([(0, 0), (5.2, 6.0), (4.6, 14.0), (0, 20.0)], (0, 0, IS_TOP + 4.0), (0, 0, IS_TOP + 24.0), segs=6)
    f.add(g, VGLASS[1], "body", 0, 1, finish="gloss", outline=0.8)
    g = Geo()
    g.lathe([(4.9, 4.8), (5.6, 5.4), (5.6, 7.0), (4.9, 7.6)], (0, 0, IS_TOP + 4.0), (0, 0, IS_TOP + 24.0), segs=6)
    f.add(g, STAR_T[0], "body", 0, 1, finish="gloss", outline=0.4)
    f.add(Geo().blob((2.4, -3.0, IS_TOP + 13.0), (2.6, 2.6, 2.2), p=2.6), VISOR, "body", 0, 1, finish="gloss", outline=0.4)
    f.add(Geo().sphere((3.6, -4.2, IS_TOP + 13.2), 1.1, cuts=2), None, "body", 0, 1, glow=GLOW_CORE, outline=0)
    f.add(Geo().sphere((0.2, -0.6, IS_TOP + 22.4), 1.5, cuts=2), None, "body", 0, 1, glow=GLOW, outline=0)
    # the fallen emitter (stage 2+), dark
    g = Geo()
    g.lathe([(0, 0), (4.6, 0.2), (4.2, 12.0), (0, 18.0)], (6.0, -6.0, 4.0), (22.0, -2.0, 5.0), segs=6)
    f.add(g, VGLASS[2], "body", 2, 3, finish="gloss", outline=0.6)
    # rubble
    g = Geo()
    for k in range(5):
        g.blob((-10 + k * 6.0, -8 + (k % 2) * 10, 2.4), (4.0, 3.0, 2.4), p=3.0, rot=(0, 0, k * 50))
    f.add(g, STAR_T[2], "rubble", finish="gloss")
    g = Geo()
    g.lathe([(0, 0), (4.6, 0.2), (4.2, 12.0), (0, 18.0)], (4.0, -6.0, 3.0), (20.0, -2.0, 4.0), segs=6)
    f.add(g, VGLASS[2], "rubble", finish="gloss")
    f.add(Geo().blob((-6, 8, 1.0), (6, 4, 0.8), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -12, 12, -10, 10, IS_TOP + 10, wood=STAR_TRIM, rope=VOID_LT)


ION_SPIRE = make("ion_spire", "Ion Spire", AGE, "tower", _ion, canvas=(240, 260), feet=(118, 228), height=76, hit=(0, 32),
                 material="energy", flag=(-9.0, 9.0, 6.0, 48.0), flag_len=12.0, foot=16.0, yaw=-12.0, muzzle=IS_MUZ,
                 lights=[((0.0, 0.0, 50.0), 16, 2)], pole_fill=VOID_LT, tip_fill=MINT)


# ============================================================================= Warp Barracks (camp)
WB_R = 17.0          # portal ring radius
WB_Z = 24.0          # portal centre height


def _ring_yz(g, c, R, r, n=32):
    """A ring in the y-z plane (facing the lane, +x) centred at c."""
    x, y, z = c
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        g.capsule((x, y + R * math.cos(a0), z + R * math.sin(a0)), (x, y + R * math.cos(a1), z + R * math.sin(a1)), r,
                  segs=8, rings=2)


# World wave D (the detail standard; opted in at the end): the dais' mint glow rim a lit star-white coping; the deck in
# a mid star white; the portal's six mint glow dots dark studs; the team ring arcs with a team-dark inner ring (two
# tones); the membrane (the door family: dim, swirling, open) as shipped: it is the portal's event; the pylons in star
# white with their light split (the near one lit), their mint glow cores small lamps in dark cups, team bands with a
# team-dark lip; a star-white boarding step in front of the portal (a pale shape on the dark dais that reads at game
# scale).
WB_KINDS = {STAR_T[0]: "ceramic", STAR_T[1]: "ceramic", STAR_T[2]: "ceramic", STAR_TRIM: "iron", VOID: "stone",
            VOID_LT: "stone", VOID_DK: "stone", "team": "polymer"}


def _warp(f):
    f.add(Geo().blob((0, 0, 3.0), (20.0, 30.0, 3.0), p=3.0), VOID, "body", 0, 3, outline=0.5)              # dais
    f.add(Geo().blob((0, 0, 5.6), (19.4, 29.4, 0.8), p=3.0), STAR_T[0], "body", 0, 3, outline=0.3)
    f.add(Geo().blob((2.0, 0, 7.2), (13.0, 20.0, 1.6), p=3.0), STAR_T[1], "body", 0, 3, finish="gloss", outline=0.4)
    f.add(Geo().blob((14.6, 0, 5.4), (4.0, 11.0, 2.2), p=3.4), STAR_T[0], "body", 0, 3, finish="gloss", outline=0.4)
    g = Geo()
    _ring_yz(g, (0, 0, WB_Z), WB_R + 2.4, 1.2)
    f.add(g, STAR_T[0], "body", 0, 1, finish="gloss", outline=0.5)
    f.add(Geo().blob((-0.6, 0, WB_Z), (1.0, WB_R, WB_R), p=2.0), VOID_DK, "body", 0, 2, outline=0)
    for (st, a_lo, a_hi) in ((4, 200, 340), (3, -20, 80), (2, 80, 200)):
        g = Geo()
        gd = Geo()
        n = 12
        for i in range(n):
            a0 = math.radians(a_lo + (a_hi - a_lo) * i / n)
            a1 = math.radians(a_lo + (a_hi - a_lo) * (i + 1) / n)
            g.capsule((0, WB_R * math.cos(a0), WB_Z + WB_R * math.sin(a0)), (0, WB_R * math.cos(a1), WB_Z + WB_R * math.sin(a1)),
                      2.4, segs=8, rings=2)
            rr = WB_R - 1.9
            gd.capsule((1.2, rr * math.cos(a0), WB_Z + rr * math.sin(a0)), (1.2, rr * math.cos(a1), WB_Z + rr * math.sin(a1)),
                       0.8, segs=6, rings=2)
        f.add(g, None, "body", 0, min(3, st - 1), team=True, outline=0.6)
        look.team_part(f.rig, f.group("body", 0, min(3, st - 1)), gd, outline=0)
    g = Geo()
    for k in range(6):
        a = math.radians(30 + 60 * k)
        g.sphere((1.6, WB_R * math.cos(a), WB_Z + WB_R * math.sin(a)), 1.2, cuts=2)
    f.add(g, VOID_DK, "body", 0, 1, outline=0.3)
    _star_x(f, (0.0, WB_Z + WB_R + 4.6), 1.0, 1.4, lo=0, hi=1)
    f.add(Geo().blob((0.6, 0, WB_Z + WB_R + 4.6), (1.4, 4.4, 4.4), p=2.6), None, "body", 0, 1, team=True, outline=0.4)
    # the membrane (door family): dim, swirling, open
    f.add(Geo().blob((0.4, 0, WB_Z), (0.6, WB_R - 1.2, WB_R - 1.2), p=2.0), None, "door", 0, 0, glow=VOID_LT, outline=0)
    f.add(Geo().blob((0.4, 0, WB_Z), (0.6, WB_R - 1.2, WB_R - 1.2), p=2.0), None, "door", 1, 1, glow=VIOLET, outline=0)
    g = Geo()
    for k in range(3):
        pts = []
        for i in range(10):
            t = i / 9
            a = math.radians(120 * k + 300 * t)
            r = (WB_R - 3.0) * (1.0 - 0.8 * t)
            pts.append((1.0, r * math.cos(a), WB_Z + r * math.sin(a)))
        for p0, p1 in zip(pts, pts[1:]):
            g.capsule(p0, p1, 0.8, 0.6)
    f.add(g, None, "door", 1, 1, glow=GLOW, outline=0)
    f.add(Geo().blob((0.4, 0, WB_Z), (0.6, WB_R - 1.2, WB_R - 1.2), p=2.0), None, "door", 2, 2, glow=GLOW_CORE, outline=0)
    f.add(Geo().blob((1.0, 0, WB_Z), (0.6, WB_R * 0.5, WB_R * 0.5), p=2.0), None, "door", 2, 2, glow=MINT_CORE, outline=0)
    # pylons either side (the near one lit, the far one in shadow), small lamps on top; the near one breaks at 33%
    for (y, st, tone) in ((-WB_R - 7.0, 3, STAR_T[0]), (WB_R + 7.0, 4, STAR_T[2])):
        def pyl(fallen, y=y, tone=tone):
            if not fallen:
                return Geo().lathe([(0, 6.0), (4.2, 6.0), (3.0, 30.0), (0, 34.0)], (0, y, 0), (0, y, 1), segs=6), tone
            return Geo().blob((12.0, y * 0.9, 4.0), (12.0, 3.6, 3.4), p=3.0, rot=(0, 0, 24)), STAR_T[2]
        f.breakable(pyl, st, finish="gloss")
        hi = min(3, st - 1)
        f.add(Geo().lathe([(0, 33.0), (2.0, 33.0), (2.2, 35.4), (0, 35.4)], (0, y, 0), (0, y, 1), segs=12), VOID, "body", 0, hi,
              outline=0.3)
        f.add(Geo().sphere((0.3, y, 35.8), 1.4, cuts=3), None, "body", 0, hi, glow=KD.MINT_LAMP, outline=0)
        f.add(Geo().lathe([(0, 12.0), (4.0, 12.0), (3.8, 16.0), (0, 16.0)], (0, y, 0), (0, y, 1), segs=6), None, "body", 0, hi,
              team=True, outline=0.4)
        look.team_part(f.rig, f.group("body", 0, hi), Geo().lathe([(0, 10.8), (4.15, 10.8), (4.05, 12.2), (0, 12.2)],
                                                                (0, y, 0), (0, y, 1), segs=6), outline=0)
    # rubble
    g = Geo()
    for k in range(10):
        g.blob((-14 + (k * 7) % 28, -24 + (k * 11) % 48, 2.4 + (k % 3) * 0.8), (3.6, 2.6, 1.6), p=2.4, rot=(0, 0, k * 33))
    f.add(g, STAR_T[2], "rubble", finish="gloss")
    f.add(Geo().blob((0, 0, 3.0), (20.0, 30.0, 3.0), p=3.0), VOID, "rubble")
    f.add(Geo().blob((6, -10, 6.4), (6, 8, 1.0), p=3.0), None, "rubble", team=True)
    scaffold(f, -16, 16, -WB_R - 10, WB_R + 10, 46, levels=1, wood=STAR_TRIM, rope=VOID_LT)


WARP_BARRACKS = make("warp_barracks", "Warp Barracks", AGE, "camp", _warp, canvas=(300, 250), feet=(150, 214), height=76,
                     hit=(0, 22), material="metal", flag=(-16.0, 16.0, 4.0, 58.0), flag_len=16.0, foot=26.0, yaw=-24.0,
                     lights=[((0.0, 0.0, 21.0), 18, 1)], pole_fill=VOID_LT, tip_fill=MINT)


# ================================================================================== Void Mine (trap)
# World wave D (the detail standard; opted in at the end), a trap whose sign must read at game scale by shape. The
# job 3 pass (REVIEW job 7, S2-3): a dark orb with small pale studs on a dark plate read at x2 but not at 1x on the
# dark Cosmic deck, so fewer, larger shapes with a value step from the deck, inside the shipped box:
# - the star plate as shipped (dark);
# - unarmed: the mine sits on the star, a pale armour shell (12 lu) with a dark seam band and five stubby trim horns
#   (a sea mine's read by silhouette, light on the dark deck; dark horns ran into the outline as one dark smear);
# - armed: sunk to its band, the horns raised, a small lilac lens on its face (the armed state's one light);
# - sprung: the blaze (the event's glow); spent: a scorched crater with the split shell;
# - the team marker post as shipped, its pennant 2 lu deeper (the pale shell covers more of the deck behind it).
VM_KINDS = {STAR_T[0]: "ceramic", STAR_T[1]: "ceramic", STAR_T[2]: "ceramic", VOID: "stone", VOID_LT: "stone",
            SCORCH: "stone", STAR_TRIM: "iron", "team": "polymer"}
VM_R = 6.2                              # the shell's radius
# the horns (azimuth, elevation; deg), on screen symmetric under the yaw (-12)
VM_HORNS = ((192.0, 12.0), (12.0, 12.0), (162.0, 52.0), (42.0, 52.0), (102.0, 30.0))
VM_HORNS_ARMED = ((192.0, 24.0), (12.0, 24.0), (157.0, 62.0), (47.0, 62.0), (102.0, 40.0))


def _vm_horns(c, horns, length=2.8):
    g = Geo()
    for az, el in horns:
        a, e = math.radians(az), math.radians(el)
        d = (math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))
        g.capsule(tuple(c[i] + d[i] * (VM_R - 0.6) for i in range(3)), tuple(c[i] + d[i] * (VM_R + length) for i in range(3)),
                  1.5, 0.9)
    return g


def _vm_band(z):
    return Geo().lathe([(VM_R - 0.6, z - 0.7), (VM_R + 0.35, z - 0.7), (VM_R + 0.35, z + 0.7), (VM_R - 0.6, z + 0.7)],
                       (0, 0, 0), (0, 0, 1), segs=32)


def _void_mine(f):
    f.add(Geo().star((0, 0, 0.8), 12.0, 6.0, 1.6, points=5, rot=(90, 0, 0)), VOID_LT, "trap", 0, 2, outline=0.4,
          finish="gloss")
    f.add(Geo().blob((0, 0, 1.0), (13.0, 11.0, 1.0), p=3.0), SCORCH, "trap", 3, 3, outline=0)
    # unarmed: the mine on the star
    c = (0.0, 0.0, 1.6 + VM_R - 0.8)
    f.add(Geo().sphere(c, VM_R, cuts=5), STAR_T[0], "trap", 0, 0, finish="gloss", outline=0.5)
    f.add(_vm_band(c[2]), VOID, "trap", 0, 0, outline=0.3)
    f.add(_vm_horns(c, VM_HORNS), STAR_TRIM, "trap", 0, 0, finish="gloss", outline=0.4)
    # armed: sunk to its band, the horns raised, the lilac lens
    g = Geo().sphere((0, 0, 1.6), VM_R, cuts=5)
    g.clip((0, 0, 1.6), (0, 0, -1))
    f.add(g, STAR_T[0], "trap", 1, 1, finish="gloss", outline=0.5)
    f.add(_vm_band(2.3), VOID, "trap", 1, 1, outline=0.3)
    f.add(_vm_horns((0.0, 0.0, 1.6), VM_HORNS_ARMED), STAR_TRIM, "trap", 1, 1, finish="gloss", outline=0.4)
    f.add(Geo().sphere((1.0, -5.7, 3.6), 1.5, cuts=3), None, "trap", 1, 1, glow=GLOW, outline=0.3)
    # sprung: the shell blown open, blazing (a violet-white core and rays); spent: the crater with the split shell
    f.add(Geo().sphere((0, 0, 6.0), 6.6, cuts=4), None, "trap", 2, 2, glow=GLOW_CORE, outline=0.5)
    g = Geo()
    for k in range(8):
        a = k * 2 * math.pi / 8
        g.capsule((4.0 * math.cos(a), 3.4 * math.sin(a), 6.0), (14.0 * math.cos(a), 12.0 * math.sin(a), 6.0 + 4.0 * math.sin(a)),
                  0.9, 0.3)
    f.add(g, None, "trap", 2, 2, glow=GLOW, outline=0)
    for x, y, rz in ((-5.6, 1.6, 30.0), (5.4, -1.2, -20.0)):
        f.add(Geo().blob((x, y, 0.9), (4.0, 3.2, 1.5), p=2.0, rot=(0, 0, rz)), STAR_T[1], "trap", 3, 3, outline=0.4)
    g = Geo()
    for k in range(3):
        a = k * 2 * math.pi / 3 + 1.1
        rock(g, (10.0 * math.cos(a), 8.0 * math.sin(a), 1.2), (2.2, 1.7, 1.0), seed=90 + k, jag=0.2)
    f.add(g, VOID, "trap", 3, 3)
    # a team marker post (every frame), its pennant with a team-dark tip
    # (the pennant hangs lower, inside the team frames' trimmed box: a team ring on the plate stretched every team
    # frame's box and grew the sheet; the armed and spent frames lost team share with their glows gone)
    f.add(Geo().capsule((-17.0, 9.0, 0), (-17.4, 9.0, 14.0), 0.8), STAR_TRIM, "trap", 0, 3)
    f.add(Geo().slab([(-17.4, 13.8), (-24.0, 12.6), (-22.8, 4.6), (-17.4, 5.2)], 9.0, 1.0), None, "trap", 0, 3, team=True,
          outline=0.5)
    look.team_part(f.rig, f.group("trap", 0, 3), Geo().slab([(-22.0, 12.8), (-24.0, 12.6), (-22.8, 4.6), (-21.4, 4.8)], 8.4, 0.4),
                   outline=0)
    f.add(Geo().blob((-14.0, 11.0, 1.8), (3.0, 2.4, 1.8), p=2.4), None, "trap", 0, 3, team=True, outline=0.5)


VOID_MINE = make("void_mine", "Void Mine", AGE, "trap", _void_mine, canvas=(200, 120), feet=(100, 92), height=24, hit=(0, 6),
                 material="energy", foot=28.0, yaw=-12.0)


# ======================================================================== Star Bulwark (wall, cover)
SB_H = 34.0


# World wave D (the detail standard; opted in at the end): the footing's mint glow strip and the mint shield shimmer
# along the top are gone (decorative glow); the step behind the shield takes a lit star-white coping; the five curved
# armour plates in the wall's light split (the near plates lit, the far ones in shadow), each team panel with a
# team-dark rim at its foot (two tones); a dark firing slit across the three middle plates (dark on the pale plates,
# 6 lu and more: a cover wall reads at game scale); the pale star emblem as shipped.
SBW_KINDS = {STAR_T[0]: "ceramic", STAR_T[1]: "ceramic", STAR_T[2]: "ceramic", STAR_TRIM: "iron", VOID: "stone",
             VOID_LT: "stone", VOID_DK: "stone", "team": "polymer"}


def _bulwark(f):
    f.add(Geo().blob((0, 0, 2.0), (12.0, 42.0, 2.4), p=3.0), VOID, "body", 0, 3, outline=0.5)
    f.add(Geo().blob((-8.0, 0, 5.0), (5.0, 38.0, 2.6), p=3.4), VOID_LT, "body", 0, 3, finish="gloss", outline=0.4)
    f.add(Geo().blob((-6.6, -2.0, 7.4), (3.0, 34.0, 0.7), p=3.4), STAR_T[1], "body", 0, 3, outline=0.3)
    plates = ((-32.0, 0.70, 1, 0), (-16.0, 0.92, 3, 0), (0.0, 1.0, 4, 1), (16.0, 0.92, 2, 2), (32.0, 0.70, 1, 2))
    for i, (y, k, st, grp) in enumerate(plates):
        x = 3.0 * (1.0 - (y / 34.0) ** 2)
        h = SB_H * k

        def plate(fallen, x=x, y=y, h=h, i=i, grp=grp):
            if not fallen:
                return Geo().blob((x, y, 4.0 + h / 2), (3.4, 7.6, h / 2), p=3.4, taper=(0.92, 1.0)), STAR_T[grp]
            return Geo().blob((x + 12.0, y + 4.0, 3.4), (h / 2, 7.0, 3.0), p=3.4, rot=(0, 0, 18 * (1 if i % 2 else -1))), STAR_T[2]
        f.breakable(plate, st, finish="gloss", outline=0.6)
        hi = min(3, st - 1)
        f.add(Geo().blob((x + 3.0, y, 4.0 + h * 0.46), (0.9, 5.6, h * 0.3), p=3.4), None, "body", 0, hi, team=True,
              outline=0.4)
        look.team_part(f.rig, f.group("body", 0, hi), Geo().blob((x + 3.05, y, 4.0 + h * 0.16 + 0.8), (0.95, 5.7, 0.9), p=3.4),
                       outline=0)
        f.add(Geo().capsule((x + 3.2, y - 6.6, 8.0), (x + 3.2, y - 6.6, 4.0 + h - 3.0), 0.5), STAR_TRIM, "body", 0, hi,
              outline=0)
        if abs(y) < 20:          # the firing slit (dark on the pale plate), above the team panel
            f.add(Geo().blob((x + 3.3, y, 4.0 + h * 0.86), (0.7, 5.2, 1.3), p=4.0), VOID_DK, "body", 0, hi, outline=0)
    _star_x(f, (0.0, 4.0 + SB_H * 0.46), 1.2, 7.4, lo=0, hi=3)
    # rubble: plate pieces, the footing, team panel shards
    g = Geo()
    for k in range(6):
        g.blob((-6 + k * 4.0, -32 + k * 12.0, 2.2), (4.0, 3.0, 2.0), p=3.0, rot=(0, 0, k * 40))
    f.add(g, STAR_T[2], "rubble", finish="gloss")
    f.add(Geo().blob((0, 0, 1.6), (12.0, 42.0, 2.0), p=3.0), VOID, "rubble")
    f.add(Geo().blob((10, 4, 2.2), (5, 8, 0.8), p=3.0, rot=(0, 0, 20)), None, "rubble", team=True)
    scaffold(f, -10, 10, -42, 42, SB_H + 8, levels=1, wood=STAR_TRIM, rope=VOID_LT)


STAR_BULWARK = make("star_bulwark", "Star Bulwark", AGE, "wall", _bulwark, canvas=(300, 250), feet=(150, 218),
                    height=62, hit=(2, 22), material="metal", flag=(-12.0, 0.0, 0.0, 56.0), flag_len=18.0, foot=28.0,
                    yaw=-38.0, pole_fill=VOID_LT, tip_fill=MINT)


# ============================================================================ Stardust Snare (trap)
# World wave D (the detail standard; opted in at the end), a trap whose sign must read at game scale by shape. The
# job 3 pass (REVIEW job 7, S2-3): five thin petals laid flat on the plate under a lilac haze read as a pile of dust at
# 1x, so fewer, larger shapes with a value step from the deck, inside the shipped box:
# - the star plate as shipped (dark), the team hub at its centre;
# - five broad star-white petals (5.6 lu wide, 10 lu long, between the plate's points): closed into a bud while
#   unarmed, half open when armed (a pale crown on the dark plate at 1x) round a heap of lilac dust held at its back
#   (the payload and the armed state's light);
# - sprung: the petals flung open under the burst (the event's glow); spent: the petals broken short, lying flat and
#   dull, the dust spent;
# - the team marker post as shipped, its pennant 3 lu deeper (the raised petals cover more of the hub and the deck).
SS_KINDS = {STAR_T[0]: "ceramic", STAR_T[2]: "ceramic", STAR: "ceramic", STAR_TRIM: "iron", VOID_LT: "stone",
            SCORCH: "stone", LILAC_DK: "stone", "team": "polymer"}
SS_PETALS = tuple(90.0 + 72.0 * k for k in range(5))       # between the plate's points


def _petal(a, tilt, hinge=3.2, length=10.0, width=5.6, thick=1.2, z=1.8):
    """A petal hinged at `hinge` from the centre on plate angle `a` (deg), tilted `tilt` (deg) outward from upright."""
    ar, t = math.radians(a), math.radians(tilt)
    d = (math.sin(t) * math.cos(ar), math.sin(t) * math.sin(ar), math.cos(t))
    c = tuple(p + q * length / 2 for p, q in zip((hinge * math.cos(ar), hinge * math.sin(ar), z), d))
    return Geo().blob(c, (thick / 2, width / 2, length / 2), p=2.2, taper=(1.0, 0.25), rot=(0, tilt, a))


def _snare(f):
    f.add(Geo().star((0, 0, 0.8), 13.0, 7.0, 1.6, points=5, rot=(90, 0, 0)), VOID_LT, "trap", 0, 2, outline=0.4,
          finish="gloss")
    f.add(Geo().star((0, 0, 0.8), 13.0, 7.0, 1.4, points=5, rot=(90, 0, 0)), SCORCH, "trap", 3, 3, outline=0.3)
    for a in SS_PETALS:
        f.add(_petal(a, -13.0), STAR_T[0], "trap", 0, 0, finish="gloss", outline=0.4)
        f.add(_petal(a, 52.0), STAR_T[0], "trap", 1, 1, finish="gloss", outline=0.4)
        f.add(_petal(a, 80.0), STAR_T[0], "trap", 2, 2, finish="gloss", outline=0.4)
        f.add(_petal(a, 80.0, length=7.0, z=1.4), STAR_T[2], "trap", 3, 3, outline=0.4)
    f.add(Geo().sphere((0, 0, 3.4), 2.8, cuts=3), None, "trap", 0, 2, team=True, outline=0.4)
    # armed: the dust held in the crown's back half, behind the hub
    g = Geo()
    for x, y, z, r in ((-2.6, 3.4, 4.6, 2.4), (2.4, 3.8, 4.9, 2.3), (0.0, 2.2, 5.6, 2.2)):
        g.blob((x, y, z), (r, r * 0.9, r * 0.75), p=2.0)
    f.add(g, None, "trap", 1, 1, glow=LILAC, outline=0.3)
    # sprung: a sparkling burst (a big dust cloud, four-point sparkles, mint streaks)
    f.add(Geo().blob((0, 0, 8.0), (13.0, 10.0, 6.6), p=2.0), None, "trap", 2, 2, glow=LILAC, outline=0.5)
    g = Geo()
    for k in range(5):
        a = k * 2 * math.pi / 5 + 0.2
        x, y, z = 9.0 * math.cos(a), 7.0 * math.sin(a) - 3.0, 10.0 + (k % 2) * 4.0
        g.star((x, y, z), 3.0, 0.8, 0.8, points=4)
    f.add(g, None, "trap", 2, 2, glow=GLOW_CORE, outline=0)
    g = Geo()
    for k in range(6):
        a = k * 2 * math.pi / 6
        g.capsule((6.0 * math.cos(a), 5.0 * math.sin(a), 6.0), (15.0 * math.cos(a), 12.0 * math.sin(a), 4.0), 0.6, 0.2)
    f.add(g, None, "trap", 2, 2, glow=MINT, outline=0)
    g = Geo()
    for k in range(3):
        a = k * 2 * math.pi / 3 + 0.5
        g.blob((5.0 * math.cos(a), 4.2 * math.sin(a), 1.8), (2.6, 2.2, 1.0), p=2.0)
    f.add(g, LILAC_DK, "trap", 3, 3, outline=0.3)
    # (the pennant hangs lower, inside the team frames' trimmed box: a team ring on the plate stretched every team
    # frame's box and grew the sheet; the armed and spent frames lost team share with their glows gone)
    f.add(Geo().capsule((-17.0, 9.0, 0), (-17.4, 9.0, 14.0), 0.8), STAR_TRIM, "trap", 0, 3)
    f.add(Geo().slab([(-17.4, 13.8), (-24.0, 12.6), (-22.8, 4.6), (-17.4, 5.2)], 9.0, 1.0), None, "trap", 0, 3, team=True,
          outline=0.5)
    f.add(Geo().blob((-14.0, 11.0, 1.8), (3.0, 2.4, 1.8), p=2.4), None, "trap", 0, 3, team=True, outline=0.5)


STARDUST_SNARE = make("stardust_snare", "Stardust Snare", AGE, "trap", _snare, canvas=(200, 120), feet=(100, 92), height=24,
                      hit=(0, 6), material="energy", foot=28.0, yaw=-12.0)


FORTS = [VOID_RAMPART, ION_SPIRE, WARP_BARRACKS, VOID_MINE, STAR_BULWARK, STARDUST_SNARE]

# world wave D: the items brought to the detail standard (look_world.opt_in; the others render as before)
KW.banner_hems(VOID_RAMPART, (-11.0, 0.0, 0.0), 86.0, 20.0, 10.0)
LW.opt_in(VOID_RAMPART, VR_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
KW.banner_hems(ION_SPIRE, (-9.0, 9.0, 6.0), 48.0, 12.0, 10.0)
LW.opt_in(ION_SPIRE, IS_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(WARP_BARRACKS, (-16.0, 16.0, 4.0), 58.0, 16.0, 10.0)
LW.opt_in(WARP_BARRACKS, WB_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(VOID_MINE, VM_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
KW.banner_hems(STAR_BULWARK, (-12.0, 0.0, 0.0), 56.0, 18.0, 10.0)
LW.opt_in(STAR_BULWARK, SBW_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(STARDUST_SNARE, SS_KINDS, highlight=1.4, shade=KW.SHADE_WORLD, rim={"team_white": 0.08})
