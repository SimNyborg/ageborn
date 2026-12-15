"""Future Age turrets (DESIGN A5.6, A14.2): Pulse Laser, Arc Coil, Plasma Mortar, Gravity Well.

Same contract as the other ages (common.turret_module): a static `mount` frame and a rotating head
(`idle`, `fire` with a per-frame muzzle anchor), plus `build` and `destroyed`. Cartoon kit v2 (art
director plan 2026-09-30): every turret stands on the Future hover plinth (a charcoal hex foot, a
mint hover gap, a team hex deck with corner running lights and a holo pennant), has a 6-frame idle
with character and an anticipation pose before its one-frame flash.

  Pulse Laser    a white sensor pod with a mint robot eye and an iris lens: the iris breathes and
                 the eye blinks; on fire the pod pulls back, the iris opens wide (a charge ring),
                 then the flash, a recoil and a heat vent
  Arc Coil       three rings with running lights spin up the mast under a sparking orb; on fire the
                 orb shrinks as the rings flare, then it bursts into arcs
  Plasma Mortar  a white tube with a pulsing glow band and a plasma glob in its mouth; on fire it
                 squashes, then stretches and lobs the glob with a flash and steam from its vents
  Gravity Well   a void orb in a floating ring with debris orbiting it; on fire the debris and the
                 ring are sucked in, then the orb is released (it regrows)

Palette (A11 Future): charcoal and white, mint and magenta energy (outside the team hue bands).
"""
import math

from ageborn_art import face as FC
from ageborn_art import kit_future as KF
from ageborn_art import kit_medieval as K
from ageborn_art.geometry import Geo

from ageborn_art import look

from world import kit_wa as KW
from world import kit_wd as KD
from world import look_world as LW
from world.common import TURRET_YAW, cyl, pennant, turret_module

CHARCOAL = "#23262E"
CHAR_LT = "#3A3F4A"
WHITE = "#E9EDF2"
TRIM = "#A9B1BD"
MINT = "#3AF0B4"
MINT_CORE = "#D6FFF1"
MAGENTA = "#F03AA8"
MAGENTA_CORE = "#FFD6EE"
VOID = "#2A1E3A"
VISOR = "#1B1E25"
STEAM = "#E6EAEE"

CANVAS = (280, 230)
FEET = (100, 185)


def hover_pad(rig, r=15.0):
    """The Future plinth: a charcoal hex foot, a mint hover gap, a team hex deck with a white rim,
    running lights on the corners and a holo pennant at the back."""
    g = Geo()
    cyl(g, (0, 0, 0), (0, 0, 3.0), r - 2.5, r - 3.5, bevel=0.8, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, CHARCOAL)
    g = Geo()
    cyl(g, (0, 0, 2.6), (0, 0, 4.0), r - 3.2, bevel=0.2, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, glow=MINT, outline=0)
    g = Geo()
    cyl(g, (0, 0, 4.0), (0, 0, 7.4), r, r - 0.6, bevel=0.8, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, WHITE, finish="gloss", outline_hex=TRIM)
    g = Geo()
    cyl(g, (0, 0, 7.0), (0, 0, 8.0), r - team_in, bevel=0.3, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, team=True, outline=0.4)
    g = Geo()
    for k in range(6):
        a = math.radians(60 * k)
        g.sphere(((r - 0.2) * math.cos(a), (r - 0.2) * math.sin(a) * 0.8, 5.8), 1.1, cuts=2)
    rig.part("mount", g, glow=MINT_CORE, outline=0.4, outline_hex=MINT)
    pennant(rig, "mount", -r + 2.5, 5, 7, h=28, length=14.0, width=8.0, pole=CHAR_LT, finial=MINT)


def glow_flash(rig, joint, at, color=MINT, core=MINT_CORE, size=1.0, name="flash"):
    x, y, z = at
    rig.joint(name, joint, at, hidden=True)
    g = Geo().star((x + 3 * size, y - 3, z), 7.5 * size, 2.8 * size, 1.4, points=6)
    rig.part(name, g, glow=color, outline=0)
    g = Geo().sphere((x + 2 * size, y - 4, z), 3.4 * size, cuts=3)
    rig.part(name, g, glow=core, outline=0)


def steam(rig, joint, at, size=1.0, name="steam"):
    x, y, z = at
    rig.joint(name, joint, at, hidden=True)
    g = Geo()
    for dx, dz, rr in ((0, 0, 3.0), (-3.4, 1.8, 2.4), (2.4, 2.6, 2.2), (-1.2, 4.4, 1.9)):
        g.sphere((x + dx * size, y - 2, z + dz * size), rr * size, cuts=3)
    rig.part(name, g, STEAM, finish="dust", outline=0.6)


# -- world wave D: the hover plinth at the detail standard ---------------------------------------
# `hover_pad`'s footprint and top (the team hex top at z 7-8, no wider: the mount frame keeps its size) a value step
# below the head (wave B's S2-1): the charcoal hex foot, the hover gap a dark recess (it was a mint glow), the deck in
# a shadow ceramic under a lit coping (its one bright edge), the team hex top with a team-dark inner hex (two tones,
# team area kept), no running lights (decorative glow, T-R5), and the two-tone pennant on a gunmetal pole with a
# steel finial (kit_wa).
def hover_pad_wd(rig, r=15.0, team_in=1.8):
    g = Geo()
    cyl(g, (0, 0, 0), (0, 0, 3.0), r - 2.5, r - 3.5, bevel=0.8, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, KD.CHAR)
    g = Geo()
    cyl(g, (0, 0, 2.6), (0, 0, 4.0), r - 3.2, bevel=0.2, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, "#15181D", outline=0, highlight=False)
    g = Geo()
    cyl(g, (0, 0, 4.0), (0, 0, 6.6), r, r - 0.3, bevel=0.8, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, KD.CER_SH[0])
    g = Geo()
    cyl(g, (0, 0, 6.2), (0, 0, 7.4), r - 0.3, r - 0.6, bevel=0.5, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, KD.CER_LIT[0], outline=0.3)
    g = Geo()
    cyl(g, (0, 0, 7.0), (0, 0, 8.0), r - team_in, bevel=0.3, segs=6, squash=(1.0, 0.8))
    rig.part("mount", g, team=True, outline=0.4)
    g = Geo()
    cyl(g, (0, 0, 7.7), (0, 0, 8.3), r - 5.0, r - 5.4, bevel=0.2, segs=6, squash=(1.0, 0.8))
    look.team_part(rig, "mount", g, outline=0)
    KW.pennant(rig, "mount", -r + 2.5, 5, 7, h=28, length=14.0, width=8.0, pole=KD.GUNMETAL, finial=KD.STEEL_LT,
               tie="pole")


# -- Pulse Laser ----------------------------------------------------------------------------------
PL_MUZ = (25.0, 0.0, 21.0)


# World wave D (the detail standard; opted in below with look_world): the hover plinth a value step below the head
# (hover_pad_wd); the pod in a ceramic white held under 0.86 so its lit top and core shadow show, with a charcoal
# spine over its crown (dark on light: a new shape that reads at game scale) and the team side panel in two tones
# (a team-dark frame round it, the pale hex); the visor dark glass with the sky on its upper half, the mint eye the
# head's one light; the neck's glow ring a charcoal collar; the status light a small mint lamp; the barrel gunmetal
# with ceramic fins, the coils anodized magenta (cel-shaded: they glow only on the shot, `heat`), a bright steel lip
# round a violet glass lens at the mouth (the business end reads at game scale); a dark heat sink on the pod's back.
PL_WHITE = "#DADDE1"
PL_COIL = "#8E3C74"          # anodized magenta (hue 322: outside the team bands)
PL_LENS = "#5E3A66"          # the lens: a violet glass (cel-shaded; the shot's charge is the overlay's)
PL_KINDS = {PL_WHITE: "ceramic", KD.GUNMETAL: "iron", KD.CHAR_LT: "iron", KD.STEEL_LT: "iron", PL_COIL: "iron",
            KD.GLASS_DK: "glass", KD.GLASS_SKY: "glass", PL_LENS: "glass", "team": "polymer"}


def pulse_build(rig):
    hover_pad_wd(rig)
    g = Geo()
    cyl(g, (0, 0, 7), (0, 0, 14), 4.6, 3.6, bevel=0.5)
    rig.part("mount", g, KD.GUNMETAL, finish="metal", outline=0.5)
    g = Geo()
    cyl(g, (0, 0, 12.4), (0, 0, 14.0), 5.4, 5.0, bevel=0.3, segs=16)
    rig.part("mount", g, KD.CHAR, outline=0.4)
    # the pod: ceramic, a team side panel framed in team-dark with the pale hex, a dark glass visor with one mint eye
    pod = Geo().blob((0, 0, 20), (11, 9, 7.4), p=2.4, taper=(1.0, 0.8))
    frame = Geo().blob((-2.4, -6.9, 21), (7.2, 1.7, 4.7), p=2.6)
    panel = Geo().blob((-2.4, -7.3, 21), (5.9, 1.8, 3.5), p=2.4)
    pf = FC.Face(rig, "head", [panel], yaw_deg=TURRET_YAW)
    g = KF.hexmark(pf, Geo(), K.scr(pf, (-2.4, -8.9, 21.0)), s=0.66, w=1.2, dot=True)
    rig.part("head", g, KD.HEX_PALE, highlight=False, outline=0)
    rig.part("head", panel, team=True, outline=0)
    look.team_part(rig, "head", frame, outline=0.4)
    visor = Geo().blob((6.4, -3.2, 23.4), (4.2, 5.6, 3.0), p=3.0)
    sky = Geo().blob((6.6, -3.4, 24.8), (3.9, 5.4, 1.5), p=3.0)
    KF.visor_face(rig, "head", [visor, sky], (7.0, 23.6), eye_dx=(0.0,), eye_rx=1.6, eye_rz=2.1, yaw_deg=TURRET_YAW)
    rig.part("head", visor, KD.GLASS_DK, finish="gloss", outline=0.4, outline_hex=KD.CHAR)
    rig.part("head", sky, KD.GLASS_SKY, finish="gloss", outline=0)
    rig.part("head", pod, PL_WHITE, finish="gloss")
    g = Geo().blob((-1.6, 0, 26.6), (8.6, 2.2, 1.5), p=3.0)            # the charcoal spine over the crown
    rig.part("head", g, KD.CHAR_LT, outline=0.4)
    g = Geo()                                                            # the heat sink on the pod's back
    for k in range(3):
        g.blob((-10.4, 0, 17.0 + k * 2.6), (1.3, 5.0, 0.8), p=3.0)
    rig.part("head", g, KD.CHAR, outline=0.3)
    g = Geo().capsule((-6.0, 3.0, 26.0), (-8.0, 3.0, 32.0), 0.7)
    rig.part("head", g, KD.CHAR_LT, outline=0.4)
    rig.joint("status", "head", (-8.1, 3.0, 32.6))
    g = Geo()
    cyl(g, (-8.1, 3.0, 31.4), (-8.1, 3.0, 32.8), 1.6, 1.4, bevel=0.3, segs=12)
    rig.part("status", g, KD.CHAR, outline=0.3)
    g = Geo().sphere((-8.1, 3.0, 33.2), 1.1, cuts=2)
    rig.part("status", g, glow=KD.MINT_LAMP, outline=0)
    # the barrel: gunmetal with ceramic fins, two anodized coils, a steel lip round a violet glass lens
    rig.joint("gun", "head", (0, 0, 21))
    g = Geo()
    cyl(g, (4, 0, 21), (22, 0, 21), 3.0, 2.4, bevel=0.4, segs=16)
    rig.part("gun", g, KD.GUNMETAL, finish="metal", outline=0.5)
    g = Geo()
    for x in (7.0, 9.4):
        cyl(g, (x, 0, 21), (x + 1.0, 0, 21), 4.4, bevel=0.2, segs=16)
    rig.part("gun", g, PL_WHITE, finish="gloss", outline=0.4, outline_hex=TRIM)
    g = Geo()
    for x in (13, 17):
        cyl(g, (x, 0, 21), (x + 1.2, 0, 21), 3.5, bevel=0.2, segs=16)
    rig.part("gun", g, PL_COIL, finish="metal", outline=0.3)
    rig.joint("heat", "gun", (15, 0, 21), hidden=True)
    g = Geo()
    for x in (13, 17):
        cyl(g, (x - 0.3, 0, 21), (x + 1.5, 0, 21), 4.3, bevel=0.2, segs=16)
    rig.part("heat", g, glow=MAGENTA_CORE, outline=0.5, outline_hex=MAGENTA)
    g = Geo().lathe([(2.2, 0), (4.4, 0.2), (4.6, 2.4), (2.6, 2.6)], (21.4, 0, 21), (24.4, 0, 21), segs=18)
    rig.part("gun", g, KD.STEEL_LT, finish="metal", outline=0.4)
    rig.joint("iris", "gun", (24.0, 0, 21))
    g = Geo().sphere((24.0, -0.4, 21), 2.4, cuts=3)
    rig.part("iris", g, PL_LENS, finish="gloss", outline=0.5)
    glow_flash(rig, "gun", PL_MUZ, MAGENTA, MAGENTA_CORE, 1.1)
    steam(rig, "gun", (12.0, 0, 26.0), 0.8, name="vent")


def pulse_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = {"gun": {"r": 1.2 * w}, "iris": {"s": 0.8 + 0.18 * math.cos(2 * math.pi * f / 6)},
            "head": {"z": 0.4 * w}, "status": {"s": 1.25 if f in (0, 3) else 0.75}}
    if f == 4:
        pose.update(KF.glyph("g_blink"))
    return pose


def pulse_fire(f):
    pose = {"gun": {"x": [-1.6, 0.6, -2.6, -1.2, -0.3][f], "r": [2.0, 0.0, 3.0, 1.0, 0.3][f]},
            "head": {"x": [-0.8, 0.3, -1.2, -0.4, 0][f]},
            "iris": {"s": [1.45, 1.6, 1.1, 0.9, 0.8][f]},
            "heat": {"show": f in (1, 2, 3)},
            "vent": {"show": f in (2, 3), "s": 1.0 if f == 2 else 1.3, "z": 0.0 if f == 2 else 2.0}}
    pose.update(KF.glyph(["g_angry", "g_squint", "g_squint", "g_angry", "eyes"][f]))
    return pose


PL_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gun", "point": (24.5, 0, 21.0), "radii_lu": (4.4, 7.0), "a0": -110.0,
         "a1": 110.0, "color": MAGENTA_CORE}],
    1: [{"kind": "burst", "joint": "gun", "point": (26.0, 0, 21.0), "r0_lu": 7.0, "r1_lu": 12.0, "n": 5,
         "a0": -60.0, "arc": 120.0, "color": MAGENTA_CORE}]}}


# -- Arc Coil ----------------------------------------------------------------------------------------
# World wave D (the detail standard; opted in below): the hover plinth a value step below the head; the three
# rings as ceramic insulators, the middle one in team with a team-dark rim (the coil carried 11% team: now more),
# their mint running lights dark insulator studs (they still show the spin); the big mint orb is a capacitor
# terminal of polished steel with a charcoal equator and a small mint core window (the coil's one light: the glow
# that was a 9 lu ball is 3 lu); the rings' heat glow (`hot`) and the arcs stay the shot's events.
AC_CER = "#D3D6DA"
AC_KINDS = {AC_CER: "ceramic", KD.CHAR_LT: "iron", KD.CHAR: "polymer", KD.STEEL_LT: "iron", KD.GUNMETAL: "iron",
            "team": "polymer"}


def arc_build(rig):
    hover_pad_wd(rig, 14)
    g = Geo()
    cyl(g, (0, 0, 7), (0, 0, 34), 4.2, 3.0, bevel=0.5, segs=16)
    rig.part("mount", g, KD.GUNMETAL, finish="metal")
    for i, (z, r) in enumerate(((12, 9.4), (19, 8.4), (26, 7.4))):
        rig.joint(f"ring{i}", "head", (0, 0, z))
        g = Geo()
        cyl(g, (0, 0, z - 1.5), (0, 0, z + 1.5), r, bevel=0.6, segs=20)
        if i == 1:
            rig.part(f"ring{i}", g, team=True, outline=0.4)
            g = Geo()
            cyl(g, (0, 0, z - 1.7), (0, 0, z - 0.7), r + 0.25, bevel=0.3, segs=20)
            look.team_part(rig, f"ring{i}", g, outline=0)
        else:
            rig.part(f"ring{i}", g, AC_CER, finish="gloss", outline=0.5, outline_hex=TRIM)
        g = Geo()
        for k in range(3):
            a = math.radians(120 * k)
            g.blob(((r + 0.2) * math.cos(a), (r + 0.2) * math.sin(a), z), (1.4, 1.4, 1.2), p=2.4)
        rig.part(f"ring{i}", g, KD.CHAR, outline=0.3)
        rig.joint(f"hot{i}", f"ring{i}", (0, 0, z), hidden=True)
        g = Geo()
        cyl(g, (0, 0, z - 0.8), (0, 0, z + 0.8), r + 1.2, bevel=0.2, segs=20)
        rig.part(f"hot{i}", g, glow=MINT, outline=0.5, outline_hex="#1E8A66")
    g = Geo()
    cyl(g, (0, 0, 15.4), (0, 0, 16.6), 8.9, bevel=0.2, segs=20)
    rig.part("mount", g, team=True, outline=0.3)
    # the capacitor terminal (no aim): polished steel, a charcoal equator band, a small mint core window
    g = Geo().sphere((0, 0, 41), 8.8, cuts=4)
    rig.part("head", g, KD.STEEL_LT, finish="metal", outline=0.6)
    g = Geo()
    cyl(g, (0, 0, 39.4), (0, 0, 42.2), 9.05, bevel=0.5, segs=24)
    rig.part("head", g, KD.CHAR, outline=0.4)
    g = Geo()
    cyl(g, (0, 0, 32.4), (0, 0, 34.6), 4.4, 5.6, bevel=0.4, segs=16)
    rig.part("head", g, KD.CHAR_LT, outline=0.3)
    g = Geo().blob((0.4, -8.6, 40.8), (2.4, 1.0, 1.6), p=2.4)
    rig.part("head", g, glow=MINT_CORE, outline=0.4, outline_hex="#1E8A66")
    for i in range(3):
        rig.joint(f"spark{i}", "head", (0, 0, 40), hidden=True)
        a = math.radians(30 + i * 120)
        pts = [(0, -2, 40)]
        for k in range(1, 4):
            pts.append((math.cos(a) * 5.4 * k + (k % 2) * 2.4, -2, 40 + math.sin(a) * 5.4 * k - (k % 2) * 2.4))
        g = Geo()
        for p0, p1 in zip(pts, pts[1:]):
            g.capsule(p0, p1, 0.9)
        rig.part(f"spark{i}", g, glow=MINT_CORE, outline=0.5, outline_hex=MINT)


def arc_idle(f):
    pose = {"head": {"s": 1 + 0.05 * math.sin(2 * math.pi * f / 6)}, f"spark{f % 3}": {"show": f % 2 == 0}}
    for i in range(3):
        pose[f"ring{i}"] = {"rz": (20.0 if i != 1 else -20.0) * f}
    return pose


def arc_fire(f):
    pose = {"head": {"s": [0.8, 1.28, 1.12, 1.02, 1.0][f]},
            "spark0": {"show": f in (1, 2)}, "spark1": {"show": f in (1, 3)}, "spark2": {"show": f in (1, 2)}}
    for i in range(3):
        pose[f"ring{i}"] = {"rz": [40, 80, 110, 125, 130][f] * (1 if i != 1 else -1)}
        pose[f"hot{i}"] = {"show": f in (0, 1) or (f == 2 and i == 2)}
    return pose


ARC_OVERLAYS = {"fire": {
    1: [{"kind": "burst", "joint": "head", "point": (0, 0, 41.0), "r0_lu": 11.0, "r1_lu": 17.0, "n": 8,
         "a0": 0.0, "arc": 360.0, "color": MINT_CORE}],
    0: [{"kind": "rings", "joint": "head", "point": (0, 0, 41.0), "radii_lu": (11.0, 14.0), "a0": -180.0,
         "a1": 180.0, "color": MINT_CORE}]}}


# -- Plasma Mortar -----------------------------------------------------------------------------------
PM_MUZ = (7.0, 0.0, 34.0)


# World wave D (the detail standard; opted in below): the hover plinth a value step below the head; a gunmetal
# turntable with two trunnion brackets that hold the tube (secondary shapes); the tube in ceramic, its constant mint
# glow band a charcoal reinforcing ring with a lit top edge (the band glows only on the shot, `hot`), the team band
# with a team-dark ring under it (two tones); the vents darker and longer; a bright steel lip at the muzzle; the
# plasma round in the mouth smaller (it is the shot's load: the mortar's one light).
PM_WHITE = "#D6D9DD"
PM_KINDS = {PM_WHITE: "ceramic", KD.GUNMETAL: "iron", KD.CHAR_LT: "iron", KD.CHAR: "polymer", KD.STEEL_LT: "iron",
            "team": "polymer"}


def mortar_build(rig):
    hover_pad_wd(rig, 16, team_in=0.9)
    g = Geo().blob((0, 0, 10.0), (9, 7, 3.4), p=5)
    rig.part("mount", g, KD.GUNMETAL, finish="metal")
    g = Geo()
    for y in (-7.4, 7.4):
        g.blob((-1.0, y, 14.0), (3.4, 1.2, 5.0), p=4.0)
    rig.part("mount", g, KD.CHAR_LT, finish="metal", outline=0.4)
    rig.joint("gun", "head", (0, 0, 14))
    g = Geo()
    cyl(g, (-2, 0, 12), (6, 0, 32), 7.6, 6.6, bevel=1.0, segs=20)
    rig.part("gun", g, PM_WHITE, finish="gloss", outline_hex=TRIM)
    g = Geo()
    cyl(g, (3.6, 0, 25), (4.4, 0, 27), 7.2, bevel=0.2, segs=20)
    rig.part("gun", g, team=True, outline=0.4)
    g = Geo()
    cyl(g, (3.2, 0, 24.0), (3.6, 0, 25.0), 7.25, bevel=0.2, segs=20)
    look.team_part(rig, "gun", g, outline=0)
    g = Geo()
    cyl(g, (0.4, 0, 18), (1.4, 0, 20.4), 7.9, bevel=0.3, segs=20)
    rig.part("gun", g, KD.CHAR, outline=0.3)
    g = Geo()
    cyl(g, (1.2, 0, 19.9), (1.5, 0, 20.6), 7.6, bevel=0.2, segs=20)
    rig.part("gun", g, KD.CHAR_LIT, outline=0)
    rig.joint("hot", "gun", (1.0, 0, 19.2), hidden=True)
    g = Geo()
    cyl(g, (0.2, 0, 17.4), (1.6, 0, 21.0), 8.8, bevel=0.2, segs=20)
    rig.part("hot", g, glow=MINT_CORE, outline=0.6, outline_hex=MINT)
    g = Geo()
    for k in range(3):
        g.blob((-2.4 + 1.2 * k, -6.9, 15.0 + 2.6 * k), (3.0, 0.9, 0.8), p=3.0, rot=(0, -22, 0))
    rig.part("gun", g, KD.CHAR, outline=0.3)
    g = Geo().blob((6.2, 0, 32.4), (6.6, 6.6, 1.4), p=2.2, rot=(0, -22, 0))
    rig.part("gun", g, KD.STEEL_LT, finish="metal", outline=0.5)
    rig.joint("glob", "gun", (6.4, 0, 33.4))
    g = Geo().sphere((6.4, 0, 33.4), 3.6, cuts=3)
    rig.part("glob", g, glow=MINT, outline=0.7, outline_hex="#1E8A66")
    g = Geo().sphere((6.0, -2.2, 34.4), 1.9, cuts=2)
    rig.part("glob", g, glow=MINT_CORE, outline=0)
    glow_flash(rig, "gun", PM_MUZ, MINT, MINT_CORE, 1.2)
    steam(rig, "gun", (-4.0, -4.0, 18.0), 1.0, name="smoke")


def mortar_idle(f):
    c = math.cos(2 * math.pi * f / 6)
    # (the band glows only on the shot: at rest the plasma round in the mouth is the mortar's one light)
    return {"gun": {"sz": 1 + 0.02 * math.sin(2 * math.pi * f / 6)}, "glob": {"s": 0.94 + 0.08 * c, "z": 0.3 * c}}


def mortar_fire(f):
    return {"gun": {"sz": [0.8, 1.12, 0.96, 1.02, 1.0][f], "sx": [1.08, 0.94, 1.02, 1.0, 1.0][f],
                    "sy": [1.08, 0.94, 1.02, 1.0, 1.0][f], "z": [-2, 1.5, -0.5, 0, 0][f]},
            "hot": {"show": f in (0, 1)},
            "glob": {"hide": f in (1, 2), "s": [1.25, 1, 1, 0.5, 0.85][f]},
            "smoke": {"show": f in (2, 3), "s": 1.0 if f == 2 else 1.3, "z": 0.0 if f == 2 else 3.0}}


PM_OVERLAYS = {"fire": {
    1: [{"kind": "burst", "joint": "gun", "point": (7.0, 0, 35.0), "r0_lu": 7.0, "r1_lu": 12.0, "n": 6,
         "a0": 20.0, "arc": 140.0, "color": MINT_CORE}],
    0: [{"kind": "rings", "joint": "gun", "point": (6.4, 0, 33.8), "radii_lu": (6.5, 9.0), "a0": -40.0,
         "a1": 220.0, "color": MINT_CORE}]}}


# -- Gravity Well ------------------------------------------------------------------------------------
# World wave D (the detail standard; opted in below): the hover plinth a value step below the head; the field posts
# gunmetal with steel caps and a dark band (their magenta glow balls were decoration); the floating ring charcoal
# with its team arc in two tones (a team-dark inner stripe), its magenta lights dark studs; the void orb a dark gloss
# sphere with a cel-shaded violet rim and a pale gloss glint (no glow at rest: the pull and the release are the
# shot's events and the overlays'); the debris in two metals.
GW_RIM = "#7C4F96"           # the orb's violet rim (cel-shaded)
GW_GLINT = "#C9B8E0"
GW_KINDS = {KD.GUNMETAL: "iron", KD.CHAR_LT: "iron", KD.CHAR: "polymer", KD.STEEL_LT: "iron", TRIM: "iron",
            VOID: "glass", GW_RIM: "glass", "team": "polymer"}


def gravity_build(rig):
    hover_pad_wd(rig, 15)
    g = Geo()
    for s_ in (-1, 1):
        g.capsule((s_ * 8, 0, 7), (s_ * 10.5, 0, 24), 1.9, 1.3)
    rig.part("mount", g, KD.GUNMETAL, finish="metal", outline=0.5)
    g = Geo()
    for s_ in (-1, 1):
        g.sphere((s_ * 10.5, 0, 24.5), 2.0, cuts=2)
    rig.part("mount", g, KD.STEEL_LT, finish="metal", outline=0.4)
    g = Geo()
    for s_ in (-1, 1):
        cyl(g, (s_ * 10.0, 0, 20.0), (s_ * 10.3, 0, 21.6), 2.0, bevel=0.3, segs=12)
    rig.part("mount", g, KD.CHAR, outline=0.3)
    rig.joint("ring", "head", (0, 0, 32))
    g = Geo()
    for i in range(24):
        a0, a1 = 2 * math.pi * i / 24, 2 * math.pi * (i + 1) / 24
        g.capsule((11 * math.cos(a0) * 0.35, 11 * math.sin(a0) * 0.2, 32 + 11 * math.sin(a0)),
                  (11 * math.cos(a1) * 0.35, 11 * math.sin(a1) * 0.2, 32 + 11 * math.sin(a1)), 2.3)
    rig.part("ring", g, KD.CHAR_LT, finish="metal")
    g = Geo()
    for i in range(7):
        a0, a1 = 2 * math.pi * (i + 2) / 24, 2 * math.pi * (i + 3) / 24
        g.capsule((11 * math.cos(a0) * 0.35, 11 * math.sin(a0) * 0.2 - 1.2, 32 + 11 * math.sin(a0)),
                  (11 * math.cos(a1) * 0.35, 11 * math.sin(a1) * 0.2 - 1.2, 32 + 11 * math.sin(a1)), 1.2)
    rig.part("ring", g, team=True, outline=0.3)
    g = Geo()
    for i in range(7):
        a0, a1 = 2 * math.pi * (i + 2) / 24, 2 * math.pi * (i + 3) / 24
        g.capsule((10.3 * math.cos(a0) * 0.35, 10.3 * math.sin(a0) * 0.2 - 1.9, 32 + 10.3 * math.sin(a0)),
                  (10.3 * math.cos(a1) * 0.35, 10.3 * math.sin(a1) * 0.2 - 1.9, 32 + 10.3 * math.sin(a1)), 0.55)
    look.team_part(rig, "ring", g, outline=0)
    g = Geo()
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        g.blob((3.8 * math.cos(a), -1.4, 32 + 11.4 * math.sin(a)), (1.3, 1.3, 1.5), p=2.0)
    rig.part("ring", g, KD.CHAR, outline=0.3)
    rig.joint("orb", "head", (0, 0, 32))
    g = Geo().sphere((0, 0, 32), 6.4, cuts=4)
    rig.part("orb", g, VOID, finish="gloss", outline=0.8, outline_hex=GW_RIM)
    g = Geo().blob((-2.2, -5.2, 34.4), (2.0, 0.8, 1.3), p=2.0)
    rig.part("orb", g, GW_GLINT, highlight=False, outline=0)
    g = Geo().lathe([(6.6, -0.3), (7.4, 0), (6.6, 0.3), (6.2, 0)], (0, -0.5, 32), (0, -1.5, 32), segs=24)
    rig.part("orb", g, GW_RIM, finish="gloss", outline=0.3)
    for i, (rad, sz) in enumerate(((15.0, 2.2), (17.0, 1.7), (14.0, 1.5))):
        rig.joint(f"deb{i}", "head", (0, 0, 32))
        a = math.radians(40 + 120 * i)
        g = Geo().blob((rad * math.cos(a), -3.0, 32 + rad * math.sin(a)), (sz, sz * 0.9, sz * 0.85), p=2.2,
                       rot=(0, 30 * i, 0))
        rig.part(f"deb{i}", g, KD.STEEL_LT if i != 1 else KD.CHAR_LT, finish="metal", outline=0.5)
    glow_flash(rig, "head", (0, 0, 32), MAGENTA, MAGENTA_CORE, 1.1)


def gravity_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = {"ring": {"z": 1.2 * w, "rz": 8 * w}, "orb": {"s": 1 + 0.06 * w}, "head": {"z": 0.8 * w}}
    for i in range(3):
        pose[f"deb{i}"] = {"r": -(60.0 * f) * (1 if i != 1 else 0.8)}
    return pose


def gravity_fire(f):
    pull = [0.55, 0.9, 1.25, 1.0, 1.0][f]
    pose = {"orb": {"s": [0.7, 1.3, 0.2, 0.55, 0.9][f], "x": [0, 4, 8, 0, 0][f], "hide": f == 2},
            "ring": {"s": [0.88, 1.12, 1.04, 1.0, 1.0][f]},
            "head": {"sz": [1.05, 0.94, 1.02, 1.0, 1.0][f]}}
    for i in range(3):
        pose[f"deb{i}"] = {"s": pull, "r": -[50, 110, 150, 175, 190][f] * (1 if i != 1 else 0.8)}
    return pose


GW_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "head", "point": (0, 0, 32.0), "radii_lu": (13.0, 17.0), "a0": -180.0,
         "a1": 180.0, "color": MAGENTA_CORE}],
    1: [{"kind": "burst", "joint": "head", "point": (4.0, 0, 32.0), "r0_lu": 9.0, "r1_lu": 15.0, "n": 7,
         "a0": -70.0, "arc": 140.0, "color": MAGENTA_CORE}]}}


TURRETS = [
    turret_module("pulse_laser", "Pulse Laser", "future", 30, CANVAS, FEET, (0, 20), PL_MUZ, pulse_build,
                  pulse_idle, pulse_fire, muzzle_joint="gun", fire_kind="beam", idle_frames=6,
                  overlays=PL_OVERLAYS),
    turret_module("arc_coil", "Arc Coil", "future", 48, CANVAS, FEET, (0, 40), (0, 0, 40), arc_build, arc_idle, arc_fire,
                  aim=(0, 0), fire_kind="arc", idle_frames=6, overlays=ARC_OVERLAYS),
    turret_module("plasma_mortar", "Plasma Mortar", "future", 36, CANVAS, FEET, (0, 14), PM_MUZ, mortar_build,
                  mortar_idle, mortar_fire, aim=(0, 0), muzzle_joint="gun", idle_frames=6, overlays=PM_OVERLAYS),
    turret_module("gravity_well", "Gravity Well", "future", 44, CANVAS, FEET, (0, 32), (0, 0, 32), gravity_build,
                  gravity_idle, gravity_fire, aim=(0, 0), fire_kind="orb", muzzle_joint="orb", idle_frames=6,
                  overlays=GW_OVERLAYS),
]

# -- W7 Future wave: Cryo Pod ---------------------------------------------------------------------
CRYO_MUZ = (20.0, 0.0, 20.0)
FROSTC = "#E6FFF7"


# World wave D (the detail standard; opted in below): the hover plinth a value step below the head; the tank in
# ceramic with its team band in two tones (a team-dark ring at its top edge), the frost-white coolant ribs a steel
# grey (pale on the white tank they did not read: now a value step), the visor dark glass with the sky, the intake's
# constant mint lens ring a dark glass lens in a steel rim (the frost is the shot's event); a coolant canister on the
# tank's back in team-dark with steel hoops (a new shape that reads at game scale).
CRYO_WHITE = "#D8DCE0"
CRYO_RIB = "#9EA8B2"
CRYO_KINDS = {CRYO_WHITE: "ceramic", CRYO_RIB: "iron", KD.GUNMETAL: "iron", KD.CHAR_LT: "iron", KD.STEEL_LT: "iron",
              KD.GLASS_DK: "glass", KD.GLASS_SKY: "glass", "team": "polymer"}


def cryo_build(rig):
    hover_pad_wd(rig)
    g = Geo()
    cyl(g, (0, 0, 7), (0, 0, 12), 4.2, 3.4, bevel=0.5)
    rig.part("mount", g, KD.GUNMETAL, finish="metal", outline=0.5)
    rig.joint("pod", "head", (0, 0, 20))
    pod = Geo().blob((0, 0, 20), (10.5, 9.0, 9.0), p=2.2)
    band = Geo().blob((-1.0, 0, 20), (10.8, 9.3, 4.2), p=3.0)
    band.blob((-1.5, 0, 28.4), (6.4, 5.6, 1.8), p=2.4)
    bf = FC.Face(rig, "pod", [band], yaw_deg=TURRET_YAW)
    g = KF.hexmark(bf, Geo(), K.scr(bf, (-3.0, -8.6, 20.0)), s=0.56, w=1.1, dot=True)
    rig.part("pod", pod, CRYO_WHITE, finish="gloss", outline_hex=TRIM)
    rig.part("pod", band, team=True, outline=0.4)
    rig.part("pod", g, KD.HEX_PALE, highlight=False, outline=0)
    g = Geo().blob((-1.0, 0, 23.9), (10.9, 9.4, 0.7), p=3.0)
    look.team_part(rig, "pod", g, outline=0)
    g = Geo()
    for z in (26.0, 13.6):
        g.blob((-1.0, 0, z), (8.4, 7.4, 0.9), p=3.0)
    rig.part("pod", g, CRYO_RIB, finish="metal", outline=0.3)
    g = Geo()
    cyl(g, (-10.6, 2.0, 15.0), (-10.6, 2.0, 25.0), 3.0, bevel=0.6, segs=14)
    look.team_part(rig, "pod", g, outline=0.4)
    g = Geo()
    for z in (17.0, 23.0):
        cyl(g, (-10.6, 2.0, z - 0.6), (-10.6, 2.0, z + 0.6), 3.25, bevel=0.2, segs=14)
    rig.part("pod", g, KD.STEEL_LT, finish="metal", outline=0.3)
    visor = Geo().blob((7.6, -3.4, 24.0), (3.4, 4.4, 2.4), p=3.0)
    sky = Geo().blob((7.8, -3.6, 25.2), (3.1, 4.2, 1.2), p=3.0)
    KF.visor_face(rig, "pod", [visor, sky], (8.0, 24.2), eye_dx=(0.0,), eye_rx=1.4, eye_rz=1.8, yaw_deg=TURRET_YAW)
    rig.part("pod", visor, KD.GLASS_DK, finish="gloss", outline=0.4, outline_hex=KD.CHAR)
    rig.part("pod", sky, KD.GLASS_SKY, finish="gloss", outline=0)
    g = Geo().lathe([(0, 0), (4.6, 0.2), (5.2, 2.6), (3.6, 3.6), (0, 3.4)], (9.0, 0, 18.0), (12.6, 0, 18.4), segs=18)
    rig.part("pod", g, KD.GUNMETAL, finish="metal", outline=0.5)
    g = Geo().lathe([(2.6, -0.6), (3.6, -0.5), (3.6, 0.5), (2.6, 0.6)], (12.4, -0.3, 18.4), (13.0, -0.3, 18.4), segs=18)
    rig.part("pod", g, KD.STEEL_LT, finish="metal", outline=0.3)
    g = Geo().lathe([(0, -0.5), (2.8, -0.4), (2.8, 0.4), (0, 0.5)], (12.5, -0.3, 18.4), (13.0, -0.3, 18.4), segs=18)
    rig.part("pod", g, KD.GLASS_DK, finish="gloss", outline=0)
    rig.joint("frost", "pod", (14.0, 0, 18.6), hidden=True)
    g = Geo().sphere((15.5, -0.6, 18.6), 3.0, cuts=3)
    rig.part("frost", g, glow=FROSTC, outline=0.6, outline_hex=MINT)
    glow_flash(rig, "pod", CRYO_MUZ, MINT, FROSTC, 1.0)
    steam(rig, "pod", (-4.0, 0, 30.0), 0.8, name="vent")


def cryo_idle(f):
    t = 2 * math.pi * f / 6
    pose = {"pod": {"sz": 1.0 + 0.03 * math.cos(t), "sx": 1.0 - 0.02 * math.cos(t), "r": 1.0 * math.sin(t)},
            "vent": {"show": f == 3, "s": 0.7}}
    if f == 4:
        pose.update(KF.glyph("g_blink"))
    return pose


def cryo_fire(f):
    # the inhale (squash, the mouth glows) and then the frost spit (stretch forward)
    pose = {"pod": {"sz": [0.88, 1.08, 1.04, 0.98, 1.0][f], "sx": [1.08, 0.94, 0.97, 1.01, 1.0][f],
                    "x": [-1.2, 1.4, -0.6, -0.2, 0][f], "r": [3.0, -2.0, 1.0, 0.4, 0][f]},
            "frost": {"show": f == 0}, "vent": {"show": f in (2, 3), "s": 1.0 if f == 2 else 1.3}}
    pose.update(KF.glyph(["g_squint", "g_wide", "g_angry", "eyes", "eyes"][f]))
    return pose


CRYO_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "pod", "point": (14.0, 0, 18.4), "radii_lu": (4.0, 7.0), "a0": -110.0,
         "a1": 110.0, "color": FROSTC}],
    1: [{"kind": "burst", "joint": "pod", "point": (16.0, 0, 18.4), "r0_lu": 6.0, "r1_lu": 11.0, "n": 6,
         "a0": -60.0, "arc": 120.0, "color": FROSTC}]}}


# -- W7 Future wave: Tractor Beam -----------------------------------------------------------------
TB_DISH = (6.0, 0.0, 30.0)
TB_MUZ = (17.0, -0.6, 30.0)


# World wave D (the detail standard; opted in below): the hover plinth a value step below the head; the gimbal fork
# gunmetal on a charcoal turntable; the dish's bowl ceramic, its back and rim in team with a team-dark band round the
# back (two tones), its constant magenta coil anodized (cel-shaded), the prong gunmetal with a steel collar, the
# emitter a small mint lens (the beam's one light; its rings are the shot's and the idle's pulse).
TB_WHITE = "#D6DADE"
TB_KINDS = {TB_WHITE: "ceramic", KD.GUNMETAL: "iron", KD.CHAR_LT: "iron", KD.CHAR: "polymer", KD.STEEL_LT: "iron",
            PL_COIL: "iron", "team": "polymer"}


def tractor_build(rig):
    hover_pad_wd(rig, 16, team_in=0.9)
    g = Geo()
    for y in (-6.0, 6.0):
        g.capsule((-2.0, y, 7.0), (0.0, y, 26.0), 1.8)
    rig.part("mount", g, KD.GUNMETAL, finish="metal", outline=0.5)
    g = Geo()
    cyl(g, (0, 0, 7), (0, 0, 10), 7.0, 6.0, bevel=0.6, segs=16)
    rig.part("mount", g, KD.CHAR_LT, finish="metal", outline=0.5)
    dx, dy, dz = TB_DISH
    g = Geo().blob((dx - 6.0, dy, dz), (5.0, 7.4, 7.4), p=2.6)
    rig.part("head", g, team=True)
    g = Geo()
    cyl(g, (dx - 8.6, dy, dz), (dx - 7.0, dy, dz), 6.0, 6.6, bevel=0.4, segs=20)
    look.team_part(rig, "head", g, outline=0)
    g = Geo().lathe([(0, -2.6), (8.0, -0.8), (12.6, 3.2), (13.0, 4.6), (11.6, 4.6), (7.4, 1.8), (0, 0.6)],
                    (dx - 3.0, dy, dz), (dx - 2.0, dy, dz), segs=28)
    rig.part("head", g, TB_WHITE, finish="gloss", outline_hex=TRIM)
    g = Geo().lathe([(11.4, 3.6), (13.2, 4.0), (13.2, 5.4), (11.2, 5.2)], (dx - 3.0, dy, dz), (dx - 2.0, dy, dz), segs=28)
    rig.part("head", g, team=True, outline=0.4)
    g = Geo().lathe([(0, -0.8), (3.6, -0.7), (3.6, 0.7), (0, 0.8)], (dx + 1.0, dy - 0.3, dz), (dx + 2.0, dy - 0.3, dz), segs=18)
    rig.part("head", g, PL_COIL, finish="metal", outline=0.4, outline_hex=CHARCOAL)
    g = Geo().capsule((dx, dy - 0.5, dz), (TB_MUZ[0] - 1.0, TB_MUZ[1], TB_MUZ[2]), 1.3, 0.7)
    rig.part("head", g, KD.GUNMETAL, finish="metal", outline=0.5)
    g = Geo()
    cyl(g, (TB_MUZ[0] - 3.4, TB_MUZ[1], TB_MUZ[2]), (TB_MUZ[0] - 2.2, TB_MUZ[1], TB_MUZ[2]), 1.6, bevel=0.3, segs=12)
    rig.part("head", g, KD.STEEL_LT, finish="metal", outline=0.3)
    rig.joint("emit", "head", TB_MUZ)
    g = Geo().sphere((TB_MUZ[0], TB_MUZ[1] - 0.4, TB_MUZ[2]), 1.6, cuts=3)
    rig.part("emit", g, glow=MINT_CORE, outline=0.5, outline_hex=MINT)
    for i, r in enumerate((10.0, 6.6)):
        rig.joint(f"tring{i}", "head", (dx, dy, dz), hidden=True)
        g = Geo().lathe([(r - 0.7, 0), (r + 0.7, 0), (r + 0.7, 0.5), (r - 0.7, 0.5)], (dx - 1.2 + i, dy - 0.3, dz),
                        (dx - 0.2 + i, dy - 0.3, dz), segs=24)
        rig.part(f"tring{i}", g, glow=MINT, outline=0.5, outline_hex=MINT)
    glow_flash(rig, "head", TB_MUZ, MINT, MINT_CORE, 1.1)


def tractor_idle(f):
    t = 2 * math.pi * f / 6
    return {"head": {"r": 2.0 * math.sin(t)}, "emit": {"s": 0.85 + 0.2 * math.cos(t)},
            "tring0": {"show": f in (1, 4)}}


def tractor_fire(f):
    return {"head": {"x": [-1.0, 0.4, -2.0, -0.8, 0][f], "r": [1.5, 0.0, 2.5, 1.0, 0][f]},
            "tring0": {"show": f in (0, 1)}, "tring1": {"show": f == 0}, "emit": {"s": [1.5, 1.7, 1.1, 0.9, 0.85][f]}}


TB_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "head", "point": TB_MUZ, "radii_lu": (5.0, 8.5), "a0": -110.0, "a1": 110.0,
         "color": MINT_CORE}],
    1: [{"kind": "burst", "joint": "head", "point": (TB_MUZ[0] + 2.0, TB_MUZ[1], TB_MUZ[2]), "r0_lu": 7.0,
         "r1_lu": 12.0, "n": 6, "a0": -60.0, "arc": 120.0, "color": MINT_CORE}]}}


TURRETS += [
    # W7 Future wave (CONTENT_PLAN 5.7)
    turret_module("cryo_pod", "Cryo Pod", "future", 34, CANVAS, FEET, (0, 20), CRYO_MUZ, cryo_build,
                  cryo_idle, cryo_fire, muzzle_joint="pod", idle_frames=6, overlays=CRYO_OVERLAYS),
    turret_module("tractor_beam", "Tractor Beam", "future", 44, CANVAS, FEET, (0, 30), TB_MUZ, tractor_build,
                  tractor_idle, tractor_fire, aim=(-35, 25), fire_kind="beam", idle_frames=6, overlays=TB_OVERLAYS),
]

# world wave D: the items brought to the detail standard (look_world.opt_in; the others render as before). The
# finish highlight at most 1.6 on the team-heavy heads (COMMON lesson 1)
LW.opt_in(TURRETS[0], PL_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[1], AC_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[2], PM_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[3], GW_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[4], CRYO_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[5], TB_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
