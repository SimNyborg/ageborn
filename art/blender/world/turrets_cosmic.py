"""Cosmic Age turrets (docs/design-lane-ages.md A17.11, A17.12): Ion Turret, Starburst Gun, Starfall
Battery, Tachyon Lance. The turret contract is common.turret_module (mount, idle, fire, build,
destroyed); palette as the Cosmic units (ageborn_art.rigs_cosmic): void, nebula violet, star
white, mint energy; team colour on the plinth ring, the pennant and head bands.

Cartoon kit v2 (art director plan 2026-09-30): every turret stands on the Cosmic star plinth (a void
five-point star foot, a mint hover gap, a star-white deck with a team ring and a pale star inlay,
running lights on the star points and a team pennant), has a 6-frame idle with character and an
anticipation pose before its one-frame flash.

  Ion Turret        a violet pod with a dark visor and a violet robot eye: the coils hum in turn and
                    the eye blinks; on fire the coils all light and a charge ball swells at the tip
                    (angry eye), then the beam flash, a recoil and a vent puff
  Starburst Gun     three violet petal barrels: they breathe open and shut; on fire they spread wide
                    with lit cores, burst, then fold back
  Starfall Battery  a dish that turns slowly with a violet shard floating over it; on fire the dish
                    squashes and the shard glows hot, then it is released with a flash and regrows
  Tachyon Lance     a long prism with rail fins and three lights chasing along it; on fire the rails
                    spread and the lights all run to the tip, then the snap

W8 Cosmic wave (CONTENT_PLAN 5.8):

  Shard Spitter     a lilac crystal geode with a visor eye and a crown of crystal spikes that shimmer in
                    turn; a triangle of three crystal barrels; on fire the geode squeezes and the three
                    barrel tips glow (angry eye), then it spits with a kick and a crystal sparkle
  Event Horizon     a tiny black hole held in three struts: a void orb with a violet rim, a team accretion
                    ring with dust lumps that turns, and a sleepy eye; on fire the orb shrinks and the ring
                    tightens (the inward suck), then a violet pulse rings out
"""
import math

from ageborn_art import face as FC
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_cosmic_wave as CW
from ageborn_art import kit_future as KF
from ageborn_art import kit_medieval as KM
from ageborn_art import rigs_cosmic as K
from ageborn_art.geometry import Geo

from ageborn_art import look

from world import kit_wa as KW
from world import kit_wd as KD
from world import look_world as LW
from world.common import TURRET_YAW, cyl, pennant, smoke_puff, turret_module

CANVAS = (280, 230)
FEET = (100, 185)


def pad(rig, r=15.0):
    """The Cosmic star plinth: a void five-point star foot, a mint hover gap, a star-white deck
    with a team ring and a pale star inlay, lights on the star points, a team pennant."""
    g = Geo().star((0, 0, 1.6), r + 2.5, r - 4.0, 3.2, points=5, rot=(90, 0, 0))
    rig.part("mount", g, K.VOID_LT, finish="gloss")
    g = Geo()
    for k in range(5):
        a = math.radians(90 + 72 * k)
        g.sphere(((r + 1.2) * math.cos(a), (r + 1.2) * math.sin(a) * 0.8, 3.6), 1.2, cuts=2)
    rig.part("mount", g, glow=K.MINT_CORE, outline=0.4, outline_hex=K.MINT)
    g = Geo()
    cyl(g, (0, 0, 3.0), (0, 0, 4.4), r - 3.6, bevel=0.2, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, glow=K.MINT, outline=0)
    g = Geo()
    cyl(g, (0, 0, 4.2), (0, 0, 7.6), r - 1.0, r - 1.8, bevel=0.8, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo()
    cyl(g, (0, 0, 7.2), (0, 0, 8.2), r - 2.4, bevel=0.3, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, team=True, outline=0.4)
    g = Geo().star((0, -(r - 2.2) * 0.8, 6.0), 2.4, 1.0, 0.8, points=5)
    rig.part("mount", g, KC.STAR_PALE, outline=0.4, outline_hex=K.STAR_TRIM)
    pennant(rig, "mount", -r + 2, 5, 7, h=30, pole=K.STAR_TRIM, finial=K.MINT)


# -- world wave D: the star plinth at the detail standard ------------------------------------------
# `pad`'s footprint and top (the team ring's top at z 8.2, no wider: the mount frame keeps its size) a value step below
# the violet heads (wave B's S2-1): the void star foot, the hover gap a dark recess (it was a mint glow), the deck in a
# dark lavender grey under a star-white lit coping (its one bright edge), the team ring with a team-dark inner ring (two
# tones), the pale star on the deck's front a little bolder, no running lights on the star points (decorative glow,
# T-R5), and the two-tone pennant on a star-trim pole (kit_wa).
DECK = "#575078"
DECK_DK = "#120C1C"


def pad_wd(rig, r=15.0):
    g = Geo().star((0, 0, 1.6), r + 2.5, r - 4.0, 3.2, points=5, rot=(90, 0, 0))
    rig.part("mount", g, K.VOID_LT, finish="gloss")
    g = Geo()
    cyl(g, (0, 0, 3.0), (0, 0, 4.4), r - 3.6, bevel=0.2, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, DECK_DK, outline=0, highlight=False)
    g = Geo()
    cyl(g, (0, 0, 4.2), (0, 0, 6.8), r - 1.0, r - 1.4, bevel=0.8, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, DECK, finish="gloss")
    g = Geo()
    cyl(g, (0, 0, 6.4), (0, 0, 7.6), r - 1.4, r - 1.8, bevel=0.5, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, K.STAR, outline=0.3)
    g = Geo()
    cyl(g, (0, 0, 7.2), (0, 0, 8.2), r - 2.4, bevel=0.3, segs=24, squash=(1.0, 0.8))
    rig.part("mount", g, team=True, outline=0.4)
    g = Geo()
    cyl(g, (0, 0, 7.9), (0, 0, 8.5), r - 6.2, r - 6.6, bevel=0.2, segs=24, squash=(1.0, 0.8))
    look.team_part(rig, "mount", g, outline=0)
    g = Geo().star((0, -(r - 1.2) * 0.8, 5.4), 2.7, 1.1, 0.8, points=5)
    rig.part("mount", g, KC.STAR_PALE, outline=0.3, outline_hex=K.STAR_TRIM)
    KW.pennant(rig, "mount", -r + 2, 5, 7, h=30, pole=K.STAR_TRIM, finial=K.STAR, tie="pole")


def glow_flash(rig, joint, at, color=K.MINT, core=K.MINT_CORE, size=1.0, name="flash", points=6):
    x, y, z = at
    rig.joint(name, joint, at, hidden=True)
    g = Geo().star((x + 3 * size, y - 3, z), 7.5 * size, 2.8 * size, 1.4, points=points)
    rig.part(name, g, glow=color, outline=0)
    g = Geo().sphere((x + 2 * size, y - 4, z), 3.2 * size, cuts=3)
    rig.part(name, g, glow=core, outline=0)


def pod_eye(rig, joint, center, radii, x0, z_top, z_bot, eye_at, rx=1.6, rz=2.0, color=KC.VIO_EYE,
            core=KC.VIO_CORE):
    """A dark visor patch with one robot eye on a turret pod (glyph joints as the units)."""
    KC.visor(rig, joint, center, radii, x0=x0, z_top=z_top, z_bot=z_bot, eye_at=eye_at, eye_dx=(0.0,),
             eye_rx=rx, eye_rz=rz, color=color, core=core, grow=0.4, yaw_deg=TURRET_YAW)


# -- Ion Turret: a compact emitter (instant beam, fast) -----------------------------------------
ION_MUZ = (23.0, 0.0, 21.0)
ION_COILS = (10.5, 14.5)


# World wave D (the detail standard; opted in below): the star plinth a value step below the head (pad_wd); the
# violet pod with its team band, the power pack at the back in team-dark (two tones, team area kept); the status
# light a small mint lamp in a dark cup; the barrel star white, its constantly glowing coils a dark mint metal
# (cel-shaded: they light only on the shot and in turn in the idle, `coil0`/`coil1`), a pale star-white lip round the
# muzzle (the business end reads at game scale), the emitter tip a small mint lens (the turret's one light at rest).
ION_COIL = "#3A6E62"
ION_KINDS = {K.VIOLET: "polymer", K.VIOLET_DK: "polymer", K.STAR: "ceramic", K.STAR_TRIM: "iron", K.VOID_LT: "iron",
             ION_COIL: "iron", DECK: "polymer", "team": "polymer"}


def ion_build(rig):
    pad_wd(rig)
    g = Geo()
    cyl(g, (0, 0, 7), (0, 0, 14), 5.5, 4.2, bevel=0.6)
    rig.part("mount", g, K.VIOLET_DK, finish="gloss")
    g = Geo().blob((0, 0, 20), (10.5, 9.0, 7.0), p=2.4, taper=(1.0, 0.82))
    rig.part("head", g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
    g = Geo().blob((-1.0, 0, 19.4), (10.9, 9.4, 3.0), p=2.8)
    rig.part("head", g, team=True, outline=0.4)
    g = Geo().blob((-9.0, 0, 21.0), (3.6, 7.6, 5.0), p=3.0)                  # the power pack in team-dark
    look.team_part(rig, "head", g)
    pod_eye(rig, "head", (0, 0, 20), (10.5, 9.0, 7.0), x0=3.0, z_top=26.2, z_bot=21.4, eye_at=(6.4, 24.0))
    g = Geo().capsule((-6.0, 3.0, 25.0), (-8.0, 3.0, 31.0), 0.7)
    rig.part("head", g, K.STAR_TRIM, outline=0.4)
    rig.joint("status", "head", (-8.1, 3.0, 31.6))
    g = Geo()
    cyl(g, (-8.1, 3.0, 30.4), (-8.1, 3.0, 31.8), 1.6, 1.4, bevel=0.3, segs=12)
    rig.part("status", g, K.VOID, outline=0.3)
    g = Geo().sphere((-8.1, 3.0, 32.2), 1.1, cuts=2)
    rig.part("status", g, glow=KD.MINT_LAMP, outline=0)
    rig.joint("gun", "head", (0, 0, 21))
    g = Geo()
    cyl(g, (6, 0, 21), (20, 0, 21), 3.0, 2.4, bevel=0.4, segs=16)
    rig.part("gun", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo()
    for x in ION_COILS:
        cyl(g, (x, 0, 21), (x + 1.2, 0, 21), 3.5, bevel=0.2, segs=16)
    rig.part("gun", g, ION_COIL, finish="metal", outline=0.4, outline_hex=K.VOID)
    for i, x in enumerate(ION_COILS):
        rig.joint(f"coil{i}", "gun", (x, 0, 21), hidden=True)
        g = Geo()
        cyl(g, (x - 0.3, 0, 21), (x + 1.5, 0, 21), 4.4, bevel=0.2, segs=16)
        rig.part(f"coil{i}", g, glow=K.MINT_CORE, outline=0.5, outline_hex=K.MINT)
    g = Geo().lathe([(0, 0), (3.4, 0.2), (4.2, 2.2), (3.0, 3.4), (0, 3.4)], (19, 0, 21), (22.4, 0, 21), segs=16)
    rig.part("gun", g, K.VOID_LT, finish="gloss")
    g = Geo().lathe([(3.2, 1.6), (4.5, 1.9), (4.5, 2.7), (3.2, 2.9)], (19, 0, 21), (22.4, 0, 21), segs=16)
    rig.part("gun", g, K.STAR, finish="gloss", outline=0.3)
    rig.joint("tip", "gun", (22.6, 0, 21))
    g = Geo().sphere((22.6, 0, 21), 1.7, cuts=3)
    rig.part("tip", g, glow=K.MINT_CORE, outline=0.5, outline_hex=K.MINT)
    rig.joint("charge", "gun", ION_MUZ, hidden=True)
    g = Geo().sphere((24.0, -0.6, 21), 3.6, cuts=3)
    rig.part("charge", g, glow=K.MINT_CORE, outline=1.0, outline_hex=K.MINT)
    glow_flash(rig, "gun", ION_MUZ, size=1.1)
    smoke_puff(rig, "gun", (12.0, 0, 25.5), 0.6, name="vent")


def ion_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = {"gun": {"r": 0.9 * w}, "head": {"z": 0.4 * w}, "tip": {"s": 0.85 + 0.2 * (0.5 + 0.5 * w)},
            f"coil{f % 2}": {"show": f in (0, 1, 3, 4)}, "status": {"s": 1.3 if f in (0, 3) else 0.7}}
    if f == 4:
        pose.update(KF.glyph("g_blink"))
    return pose


def ion_fire(f):
    pose = {"gun": {"x": [-1.0, 0.6, -2.4, -1.0, -0.2][f], "r": [1.5, 0.0, 2.6, 1.0, 0.3][f]},
            "head": {"x": [-0.8, 0.3, -1.0, -0.4, 0][f], "sz": [0.94, 1.04, 0.98, 1.0, 1.0][f]},
            "charge": {"show": f == 0}, "coil0": {"show": f in (0, 1)}, "coil1": {"show": f in (0, 1)},
            "vent": {"show": f in (2, 3)}}
    pose.update(KF.glyph(["g_angry", "g_squint", "g_squint", "g_angry", "eyes"][f]))
    return pose


ION_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gun", "point": (24.0, 0, 21.0), "radii_lu": (5.0, 8.0), "a0": -110.0,
         "a1": 110.0, "color": K.MINT_CORE}],
    1: [{"kind": "burst", "joint": "gun", "point": (26.0, 0, 21.0), "r0_lu": 7.0, "r1_lu": 12.0, "n": 5,
         "a0": -60.0, "arc": 120.0, "color": K.MINT_CORE}]}}


# -- Starburst Gun: three petal barrels that open (a spread burst) -----------------------------
FAN = (14.0, 0.0, -14.0)
SB_MUZ = (26.0, -1.0, 20.0)


# World wave D (the detail standard; opted in below): the star plinth a value step below the head; the star-white
# head with its team band, the back pack in team-dark (two tones) and a bolder pale star; the three violet petals with
# their constantly glowing tips now a dark violet metal with a pale star-white lip at each mouth (the business end:
# three pale rings that read at game scale; the lit cores are the shot's event), the hub's mint glow a dark lens.
SB_KINDS = {K.VIOLET: "polymer", K.VIOLET_DK: "polymer", K.STAR: "ceramic", K.STAR_TRIM: "iron", K.VOID_LT: "iron",
            DECK: "polymer", "team": "polymer"}


def starburst_build(rig):
    pad_wd(rig, 16)
    g = Geo()
    cyl(g, (0, 0, 7), (0, 0, 13), 6.5, 5.0, bevel=0.6)
    rig.part("mount", g, K.VOID_LT, finish="gloss")
    g = Geo().blob((-1, 0, 20), (11, 10, 8), p=2.8, taper=(1.05, 0.85))
    rig.part("head", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((-2, 0, 21), (11.3, 10.3, 3.0), p=3.0)
    rig.part("head", g, team=True, outline=0.4)
    g = Geo().blob((-9, 0, 24), (4.4, 8.6, 4.6), p=3.2)
    look.team_part(rig, "head", g)
    g = Geo().star((-4.0, -9.6, 20.8), 2.8, 1.1, 0.8, points=5)
    rig.part("head", g, KC.STAR_PALE, outline=0.4, outline_hex=K.STAR_TRIM)
    rig.joint("gun", "head", (4, 0, 20))
    for i, a in enumerate(FAN):
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
        j = f"petal{i}"
        rig.joint(j, "gun", (6.0, -1.0, 20.0))
        p0 = (6.0, -1.0 + (i - 1) * 0.2, 20.0)
        p1 = (6.0 + 17.0 * c, -1.0, 20.0 + 17.0 * s_)
        g = Geo()
        cyl(g, p0, p1, 2.3, 2.0, bevel=0.3, segs=12)
        rig.part(j, g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
        g = Geo()
        cyl(g, (p1[0] - 2.5 * c, -1.0, p1[2] - 2.5 * s_), (p1[0] - 0.4 * c, -1.0, p1[2] - 0.4 * s_), 2.9, bevel=0.3,
            segs=12)
        rig.part(j, g, K.VIOLET_DK, finish="metal", outline=0.5)
        g = Geo()
        cyl(g, (p1[0] - 0.5 * c, -1.0, p1[2] - 0.5 * s_), (p1[0] + 0.6 * c, -1.0, p1[2] + 0.6 * s_), 3.0, 2.8, bevel=0.3,
            segs=12)
        rig.part(j, g, K.STAR, finish="gloss", outline=0.4)
        rig.joint(f"core{i}", j, p1, hidden=True)
        g = Geo().sphere((p1[0] + 1.2 * c, -2.2, p1[2] + 1.2 * s_), 2.4, cuts=3)
        rig.part(f"core{i}", g, glow=K.VIOLET_CORE, outline=0.6, outline_hex=K.VIOLET_GLOW)
    g = Geo().blob((7, -1, 20), (4.4, 4.4, 5.6), p=2.6)
    rig.part("gun", g, K.VOID_LT, finish="gloss")
    g = Geo().sphere((8.5, -4.6, 20), 1.6, cuts=3)
    rig.part("gun", g, K.VISOR, finish="gloss", outline=0)
    rig.joint("flash", "gun", (24, 0, 20), hidden=True)
    for a in (22.0, 0.0, -22.0):
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
        x, z = 6.0 + 21.0 * c, 20.0 + 21.0 * s_
        g = Geo().star((x + 2, -4, z), 6.0, 2.2, 1.2, points=5)
        rig.part("flash", g, glow=K.VIOLET_GLOW, outline=0)
        g = Geo().sphere((x + 1, -5, z), 2.2, cuts=3)
        rig.part("flash", g, glow=K.VIOLET_CORE, outline=0)


def _petals(k):
    """Petal spread: 0 = as built, 1 = wide open (+-8 degrees more), negative = folded."""
    return {"petal0": {"r": 8.0 * k}, "petal2": {"r": -8.0 * k}}


def starburst_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = _petals(0.35 * w)
    pose.update({"gun": {"r": 0.8 * w}, "head": {"z": 0.4 * w}})
    return pose


def starburst_fire(f):
    pose = _petals([1.0, 1.0, 0.5, -0.3, 0.0][f])
    pose.update({"gun": {"x": [-1.2, -3.0, -1.8, -0.6, 0][f], "sz": [0.95, 1.08, 1.02, 1.0, 1.0][f]},
                 "head": {"r": [-1.5, 3, 1.5, 0.5, 0][f]}})
    for i in range(3):
        pose[f"core{i}"] = {"show": f == 0}
    return pose


SB_OVERLAYS = {"fire": {
    1: [{"kind": "burst", "joint": "gun", "point": (28.0, -1.0, 20.0), "r0_lu": 10.0, "r1_lu": 16.0, "n": 7,
         "a0": -70.0, "arc": 140.0, "color": K.VIOLET_CORE}]}}


# -- Starfall Battery: a shard launcher on a dish (arc) -----------------------------------------
SHARD = (4.0, 0.0, 27.0)


# World wave D (the detail standard; opted in below): the star plinth a value step below the head; the dish star
# white with its team rim and a team-dark inner rim (two tones), its mint rim lights dark studs (they still show the
# turn); the cradle's mint glow a dark cradle; the shard (the round it fires) cel-shaded violet glass with a pale facet
# (it glows only on the charge, `hot`); the struts star trim.
SF_SHARD = "#8A62C2"
SF_FACET = "#D9C8F4"
SF_KINDS = {K.STAR: "ceramic", K.STAR_TRIM: "iron", K.VIOLET_DK: "polymer", K.VOID_LT: "iron", SF_SHARD: "glass",
            DECK: "polymer", "team": "polymer"}


def starfall_build(rig):
    pad_wd(rig, 17)
    g = Geo()
    cyl(g, (0, 0, 6), (0, 0, 12), 7.0, 5.0, bevel=0.8)
    rig.part("mount", g, K.VIOLET_DK, finish="gloss")
    rig.joint("gun", "head", (0, 0, 14))
    rig.joint("dish", "gun", (0, 0, 14))
    g = Geo().lathe([(0, 0), (6.0, 0.4), (13.0, 3.0), (16.0, 6.4), (15.0, 7.2), (12.0, 4.6), (5.0, 2.0), (0, 1.6)],
                    (0, 0, 12.5), (1.6, 0, 16.5), segs=28)
    rig.part("dish", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    d = (0.371, 0.0, 0.928)
    u = (0.928, 0.0, -0.371)
    c0 = (d[0] * 7.0, 0.0, 12.5 + d[2] * 7.0)
    g = Geo()
    gd = Geo()
    n = 28
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        p0 = (c0[0] + 15.6 * math.cos(a0) * u[0], 15.6 * math.sin(a0), c0[2] + 15.6 * math.cos(a0) * u[2])
        p1 = (c0[0] + 15.6 * math.cos(a1) * u[0], 15.6 * math.sin(a1), c0[2] + 15.6 * math.cos(a1) * u[2])
        g.capsule(p0, p1, 1.3, segs=8, rings=2)
        q0 = (c0[0] + 13.9 * math.cos(a0) * u[0], 13.9 * math.sin(a0), c0[2] + 13.9 * math.cos(a0) * u[2] + 0.5)
        q1 = (c0[0] + 13.9 * math.cos(a1) * u[0], 13.9 * math.sin(a1), c0[2] + 13.9 * math.cos(a1) * u[2] + 0.5)
        gd.capsule(q0, q1, 0.6, segs=6, rings=2)
    rig.part("dish", g, team=True, outline=0.4)
    look.team_part(rig, "dish", gd, outline=0)
    g = Geo()
    for k in range(6):
        a = 2 * math.pi * k / 6
        g.sphere((c0[0] + 15.8 * math.cos(a) * u[0], 15.8 * math.sin(a) - 0.8, c0[2] + 15.8 * math.cos(a) * u[2] + 1.0),
                 1.1, cuts=2)
    rig.part("dish", g, K.VOID, outline=0.3)
    g = Geo().lathe([(0, 1.2), (8.0, 2.4), (9.0, 3.4), (0, 2.6)], (0, 0, 12.5), (1.6, 0, 16.5), segs=24)
    rig.part("gun", g, K.VOID_LT, finish="gloss", outline=0.3)
    rig.joint("shard", "gun", SHARD)
    sx, sy, sz = SHARD
    g = Geo().lathe([(0, -7.0), (3.6, -2.0), (3.2, 5.0), (0, 10.0)], (sx, sy, sz - 1), (sx + 2.2, sy, sz + 5), segs=6)
    rig.part("shard", g, SF_SHARD, finish="gloss", outline=0.8, outline_hex=K.VIOLET_DK)
    g = Geo().lathe([(0, -4.0), (1.4, -1.0), (1.2, 4.0), (0, 6.0)], (sx - 0.6, sy - 2.4, sz), (sx + 1.6, sy - 2.4, sz + 6),
                    segs=6)
    rig.part("shard", g, SF_FACET, highlight=False, outline=0)
    rig.joint("hot", "shard", SHARD, hidden=True)
    g = Geo().lathe([(0, -8.4), (4.8, -2.0), (4.4, 6.0), (0, 11.6)], (sx, sy - 0.4, sz - 1), (sx + 2.2, sy - 0.4, sz + 5),
                    segs=6)
    rig.part("hot", g, glow=K.VIOLET_CORE, outline=1.2, outline_hex=K.VIOLET_GLOW)
    g = Geo()
    for a in (-40, 40, 180):
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
        g.capsule((sx + 7 * c, sy + 7 * s_ * 0.8, 17.0), (sx + 3.4 * c, sy + 3.4 * s_ * 0.8, sz - 3.0), 1.1, 0.8)
    rig.part("gun", g, K.STAR_TRIM, finish="metal", outline=0.5)
    glow_flash(rig, "gun", (sx + 2, sy, sz + 8), K.VIOLET_GLOW, K.VIOLET_CORE, 1.3)
    smoke_puff(rig, "gun", (sx, sy, sz + 2), 0.6)


def starfall_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    return {"shard": {"z": 1.4 * w, "rz": 30 * f}, "gun": {"sz": 1 + 0.015 * w}, "dish": {"rz": 10.0 * f}}


def starfall_fire(f):
    return {"gun": {"sz": [0.82, 1.08, 1.02, 1.0, 1.0][f], "z": [-2.0, 0.8, 0.2, 0, 0][f]},
            "shard": {"hide": f in (1, 2), "s": [1.15, 1.0, 1.0, 0.5, 0.9][f], "z": [3, 0, 0, -3, 0][f]},
            "hot": {"show": f == 0},
            "smoke": {"show": f in (2, 3)}, "dish": {"rz": [0, 20, 30, 35, 36][f]}}


SF_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gun", "point": (SHARD[0] + 1.0, 0.0, SHARD[2] + 2.0), "radii_lu": (9.0, 12.5),
         "a0": -180.0, "a1": 180.0, "color": K.VIOLET_CORE}]}}


# -- Tachyon Lance: a long prism barrel with rail fins (instant, pierce) ---------------------------
TL_MUZ = (41.0, 0.0, 21.0)
TL_LIGHTS = (14.0, 24.0, 33.0)


# World wave D (the detail standard; opted in below): the star plinth a value step below the head; the violet gimbal
# with its team band; the prism barrel star white, its constant inner glow a violet glass (cel-shaded), the collars in
# void, the rail fins violet with their mint glow strips now pale star-white edges (a light line on the dark fins that
# reads at game scale); the chasing lights stay the idle's life and the charge's event; the tip a small lens; the back
# pack in team with team-dark facets (two tones).
TL_INNER = "#6A4C9C"
TL_KINDS = {K.VIOLET: "polymer", K.VIOLET_DK: "polymer", K.STAR: "ceramic", K.STAR_TRIM: "iron", K.VOID_LT: "iron",
            TL_INNER: "glass", DECK: "polymer", "team": "polymer"}


def tachyon_build(rig):
    pad_wd(rig, 15)
    g = Geo()
    for s_ in (-1, 1):
        g.capsule((s_ * 7.5, 0, 6), (s_ * 5.0, 0, 20), 2.0, 1.4)
    rig.part("mount", g, K.STAR_TRIM, finish="metal", outline=0.5)
    g = Geo()
    cyl(g, (0, -6, 20), (0, 6, 20), 3.4, bevel=0.5, segs=16)
    rig.part("mount", g, K.VOID_LT, finish="gloss")
    g = Geo().blob((0, 0, 21), (8.5, 6.5, 5.4), p=3.0)
    rig.part("head", g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
    g = Geo().blob((-1, 0, 21), (8.8, 6.8, 1.8), p=3.0)
    rig.part("head", g, team=True, outline=0.4)
    rig.joint("gun", "head", (0, 0, 21))
    g = Geo().lathe([(0, 0), (4.4, 0.6), (4.0, 24.0), (2.4, 34.0), (0, 36.0)], (4, 0, 21), (40, 0, 21), segs=6)
    rig.part("gun", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().lathe([(0, 0), (2.2, 0.6), (2.0, 24.0), (0, 30.0)], (6, -2.6, 22.0), (38, -2.6, 22.0), segs=6)
    rig.part("gun", g, TL_INNER, finish="gloss", outline=0)
    g = Geo()
    for x in (12.0, 22.0):
        cyl(g, (x, 0, 21), (x + 1.4, 0, 21), 4.8, bevel=0.3, segs=6)
    rig.part("gun", g, K.VOID_LT, finish="gloss")
    for name, sgn in (("rail_t", 1), ("rail_b", -1)):
        rig.joint(name, "gun", (10.0, 0, 21.0 + 3.6 * sgn))
        pts = [(8.0, 21.0 + 3.6 * sgn), (34.0, 21.0 + 3.0 * sgn), (37.0, 21.0 + 5.2 * sgn), (30.0, 21.0 + 6.4 * sgn),
               (10.0, 21.0 + 6.4 * sgn)]
        g = Geo().slab(pts, 0.0, 2.4)
        rig.part(name, g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
        g = Geo().capsule((12.0, -1.5, 21.0 + 5.6 * sgn), (31.0, -1.5, 21.0 + 5.4 * sgn), 0.75)
        rig.part(name, g, K.STAR, finish="gloss", outline=0)
    for i, x in enumerate(TL_LIGHTS):
        rig.joint(f"light{i}", "gun", (x, -3.2, 22.0), hidden=True)
        g = Geo().sphere((x, -3.4, 22.2), 2.0, cuts=3)
        rig.part(f"light{i}", g, glow=K.VIOLET_CORE, outline=0.6, outline_hex=K.VIOLET_GLOW)
    g = Geo().sphere((40.5, 0, 21), 1.6, cuts=3)
    rig.part("gun", g, glow=K.VIOLET_CORE, outline=0.5, outline_hex=K.VIOLET)
    g = Geo().blob((-8, 0, 23), (5.0, 5.4, 4.6), p=3.0)
    rig.part("gun", g, team=True)
    g = Geo().lathe([(0, -3.4), (5.0, -3.2), (5.0, 3.2), (0, 3.4)], (17.0, 0, 21), (18.0, 0, 21), segs=6)
    g.lathe([(0, -1.8), (4.4, -1.6), (4.4, 1.6), (0, 1.8)], (29.0, 0, 21), (30.0, 0, 21), segs=6)
    look.team_part(rig, "gun", g, outline=0.4)
    pod_eye(rig, "gun", (-8, 0, 23), (5.0, 5.4, 4.6), x0=-5.2, z_top=26.0, z_bot=21.4, eye_at=(-3.6, 23.9),
            rx=1.3, rz=1.7, color=K.MINT, core=K.MINT_CORE)
    glow_flash(rig, "gun", TL_MUZ, K.VIOLET_GLOW, K.VIOLET_CORE, 1.2, points=4)


def tachyon_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = {"gun": {"r": 0.6 * w}, "rail_t": {"z": 0.3 * w}, "rail_b": {"z": -0.3 * w}}
    pose[f"light{f % 3}"] = {"show": True}
    if f == 5:
        pose.update(KF.glyph("g_blink"))
    return pose


def tachyon_fire(f):
    spread = [2.2, 2.6, 1.2, 0.4, 0.0][f]
    pose = {"gun": {"x": [-1.0, -4.0, -2.4, -0.8, 0][f], "sz": [0.96, 1.1, 1.03, 1.0, 1.0][f]},
            "head": {"r": [-1, 2, 1, 0.3, 0][f]},
            "rail_t": {"z": spread}, "rail_b": {"z": -spread}}
    if f == 0:
        for i in range(3):
            pose[f"light{i}"] = {"show": True}
    pose.update(KF.glyph(["g_angry", "g_squint", "g_squint", "eyes", "eyes"][f]))
    return pose


TL_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gun", "point": (41.0, 0, 21.0), "radii_lu": (4.5, 7.5), "a0": -110.0,
         "a1": 110.0, "color": K.VIOLET_CORE}],
    1: [{"kind": "burst", "joint": "gun", "point": (43.0, 0, 21.0), "r0_lu": 6.0, "r1_lu": 11.0, "n": 5,
         "a0": -60.0, "arc": 120.0, "color": K.VIOLET_CORE}]}}


# -- Shard Spitter (W8): a crystal geode spitting three shards (volley, pierce) -----------------------
SS_MUZ = (24.0, -1.0, 21.0)
SS_BARRELS = ((0.0, 2.6), (2.4, -1.4), (-2.4, -1.4))       # (y, z) offsets of the barrel triangle


def _hexrod(g, a, b, r0, r1, tip=2.0):
    """A hexagonal crystal rod from a to b (x axis) with a pointed tip."""
    L = b[0] - a[0]
    g.lathe([(0, 0), (r0, 0.2), (r1, L - tip), (0, L)], a, b, segs=6)


# World wave D (the detail standard; opted in below): the star plinth a value step below the head; the geode's lilac
# crystal cel-shaded (gloss) with its team band and its back plate in team-dark (two tones); the crown of spikes and
# the three barrels cel-shaded lilac glass in place of glow (the stock glowing crystal), each spike's shimmer a pale
# facet flash (cel) on its turn; the barrels' charge the shot's event glow.
SSP_KINDS = {CW.LILAC: "glass", CW.LILAC_DK: "glass", CW.ROCK: "stone", CW.ROCK_LT: "stone", K.STAR_TRIM: "iron",
             DECK: "polymer", "team": "polymer"}


def shard_build(rig):
    pad_wd(rig, 16)
    g = Geo().blob((0, 0, 9.5), (7.0, 6.4, 3.4), p=1.8)
    rig.part("mount", g, CW.ROCK, finish="gloss", outline_hex=CW.ROCK_DK)
    g = Geo().blob((-2.0, -2.0, 11.0), (2.6, 2.4, 1.8), p=1.8)
    rig.part("mount", g, CW.ROCK_LT, outline=0.4)
    g = Geo().blob((0, 0, 20.0), (10.0, 9.0, 7.6), p=2.2, taper=(1.0, 0.85))
    rig.part("head", g, CW.LILAC, finish="gloss", outline_hex=CW.LILAC_DK)
    g = Geo().blob((-1.0, 0, 16.6), (10.4, 9.4, 3.3), p=2.8)
    rig.part("head", g, team=True, outline=0.4)
    g = Geo().blob((-8.6, 0, 21.0), (3.6, 7.8, 5.6), p=3.0)
    look.team_part(rig, "head", g)
    g = Geo().star((-3.0, -9.2, 18.0), 2.4, 1.0, 0.8, points=5)
    rig.part("head", g, KC.STAR_PALE, outline=0.4, outline_hex=K.STAR_TRIM)
    pod_eye(rig, "head", (0, 0, 20.0), (10.0, 9.0, 7.6), x0=3.4, z_top=26.6, z_bot=21.6, eye_at=(6.6, 24.2))
    for i, (x, y, h, lean) in enumerate(((-4.0, 1.0, 11.0, -14.0), (0.5, 2.0, 8.5, 6.0), (-7.0, -1.5, 7.0, -30.0))):
        j = f"spike{i}"
        rig.joint(j, "head", (x, y, 25.0))
        a = math.radians(90 + lean)
        b = (x + h * math.cos(a), y, 25.0 + h * math.sin(a))
        g = Geo().lathe([(0, 0), (2.4, 0.4), (2.0, h - 2.6), (0, h)], (x, y, 24.0), b, segs=6)
        rig.part(j, g, CW.LILAC, finish="gloss", outline=0.8, outline_hex=CW.LILAC_DK)
        rig.joint(f"spark{i}", j, b, hidden=True)
        g = Geo().lathe([(0, 0), (1.4, 0.4), (1.1, h - 2.4), (0, h - 0.6)], (x - 0.4, y - 1.6, 24.4),
                        (b[0] - 0.4, b[1] - 1.6, b[2] - 0.4), segs=6)
        rig.part(f"spark{i}", g, CW.LILAC_CORE, highlight=False, outline=0)
    rig.joint("gun", "head", (6, 0, 21))
    g = Geo().blob((8.0, -0.6, 21.0), (3.8, 5.6, 5.6), p=2.4)
    rig.part("gun", g, CW.ROCK, finish="gloss", outline_hex=CW.ROCK_DK)
    g = Geo()
    for y, z in SS_BARRELS:
        _hexrod(g, (9.0, -1.0 + y, 21.0 + z), (22.0, -1.0 + y, 21.0 + z), 1.9, 1.5, tip=1.8)
    rig.part("gun", g, CW.LILAC, finish="gloss", outline=0.7, outline_hex=CW.LILAC_DK)
    g = Geo()
    cyl(g, (10.6, -1.0, 21.0), (13.4, -1.0, 21.0), 5.2, bevel=0.3, segs=16)
    rig.part("gun", g, team=True, outline=0.4)
    rig.joint("charge", "gun", SS_MUZ, hidden=True)
    g = Geo()
    for y, z in SS_BARRELS:
        g.sphere((21.4, -2.0 + y, 21.0 + z), 1.9, cuts=2)
    rig.part("charge", g, glow=CW.LILAC_CORE, outline=0.6, outline_hex=CW.GLOW)
    glow_flash(rig, "gun", SS_MUZ, CW.LILAC, CW.LILAC_CORE, 1.0, points=6)


def shard_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = {"gun": {"r": 0.8 * w}, "head": {"z": 0.4 * w, "sz": 1 + 0.012 * w},
            f"spark{f % 3}": {"show": f in (0, 1, 2, 3, 4, 5)}, f"spike{f % 3}": {"s": 1.06}}
    if f == 5:
        pose.update(KF.glyph("g_blink"))
    return pose


def shard_fire(f):
    pose = {"gun": {"x": [-1.4, 1.0, -2.6, -1.0, -0.2][f], "r": [1.8, -0.5, 2.4, 1.0, 0.2][f]},
            "head": {"x": [-0.8, 0.4, -1.0, -0.4, 0][f], "sz": [0.9, 1.06, 0.98, 1.0, 1.0][f],
                     "sx": [1.06, 0.96, 1.01, 1.0, 1.0][f]},
            "charge": {"show": f == 0}}
    for i in range(3):
        pose[f"spark{i}"] = {"show": f in (0, 1)}
    pose.update(KF.glyph(["g_angry", "g_squint", "g_squint", "g_angry", "eyes"][f]))
    return pose


SS_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gun", "point": (23.0, -1.0, 21.0), "radii_lu": (5.0, 8.0), "a0": -110.0,
         "a1": 110.0, "color": CW.LILAC_CORE}],
    1: [{"kind": "burst", "joint": "gun", "point": (26.0, -1.0, 21.0), "r0_lu": 7.0, "r1_lu": 13.0, "n": 6,
         "a0": -50.0, "arc": 100.0, "color": CW.LILAC_CORE}]}}


# -- Event Horizon (W8): a tiny black hole in three struts (a gate zone pulse) -------------------------
EH_C = (0.0, 0.0, 30.0)


def _ring(g, c, R, r, tilt=0.26, n=32):
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        p0 = (c[0] + R * math.cos(a0), c[1] + R * math.sin(a0), c[2] - tilt * R * math.sin(a0))
        p1 = (c[0] + R * math.cos(a1), c[1] + R * math.sin(a1), c[2] - tilt * R * math.sin(a1))
        g.capsule(p0, p1, r, segs=8, rings=2)


# World wave D (the detail standard; opted in below): the star plinth a value step below the head; the struts' mint
# glow balls steel caps; the orb a void sphere inside a cel-shaded violet rim (the shipped glow shell) and the sleepy
# eye; the accretion ring in team with a team-dark inner ring in place of the mint glow ring (two tones); the dust lumps
# as shipped; the pulse the shot's event.
EH_RIM = "#7A4FB0"
EH_KINDS = {K.STAR_TRIM: "iron", K.STAR: "ceramic", K.VOID_DK: "glass", EH_RIM: "glass", CW.ROCK_LT: "stone",
            DECK: "polymer", "team": "polymer"}


def horizon_build(rig):
    pad_wd(rig, 17)
    cx, cy, cz = EH_C
    g = Geo()
    for k in range(3):
        a = math.radians(90 + 120 * k)
        x0, y0 = 11.0 * math.cos(a), 11.0 * math.sin(a) * 0.8
        g.capsule((x0, y0, 7.0), (x0 * 0.9, y0 * 0.9, 18.0), 1.8, 1.4)
        g.capsule((x0 * 0.9, y0 * 0.9, 18.0), (x0 * 0.55, y0 * 0.55, 24.0), 1.4, 1.0)
    rig.part("mount", g, K.STAR_TRIM, finish="metal", outline=0.5)
    g = Geo()
    for k in range(3):
        a = math.radians(90 + 120 * k)
        g.sphere((6.2 * math.cos(a), 6.2 * math.sin(a) * 0.8 - 0.6, 24.4), 1.3, cuts=2)
    rig.part("mount", g, K.STAR, finish="metal", outline=0.3)
    rig.joint("gun", "head", (cx, cy, cz))
    rig.joint("orb", "gun", (cx, cy, cz))
    g = Geo().sphere((cx, cy + 2.6, cz), 9.4, cuts=4)
    rig.part("orb", g, EH_RIM, finish="gloss", outline=0.8, outline_hex=K.VIOLET_DK)
    g = Geo().sphere((cx + 0.4, cy - 0.4, cz), 8.2, cuts=4)
    rig.part("orb", g, K.VOID_DK, finish="gloss", outline=0)
    pod_eye(rig, "orb", (cx + 0.4, cy - 0.4, cz), (8.2, 8.2, 8.2), x0=1.0, z_top=cz + 6.4, z_bot=cz + 0.4,
            eye_at=(cx + 3.6, cz + 3.4))
    rig.joint("ring", "gun", (cx, cy, cz))
    g = Geo()
    _ring(g, (cx, cy, cz - 3.0), 15.0, 2.2, tilt=0.42)
    rig.part("ring", g, team=True, outline=0.5)
    g = Geo()
    _ring(g, (cx, cy, cz - 3.0), 11.6, 0.9, tilt=0.42)
    look.team_part(rig, "ring", g, outline=0.3)
    g = Geo()
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3
        g.blob((cx + 15.0 * math.cos(a), cy + 15.0 * math.sin(a), cz - 3.0 - 0.42 * 15.0 * math.sin(a)),
               (1.9, 1.7, 1.6), p=1.8)
    rig.part("ring", g, CW.ROCK_LT, finish="gloss", outline_hex=CW.ROCK_DK)
    rig.joint("pulse", "gun", (cx, cy, cz), hidden=True)
    g = Geo()
    _ring(g, (cx, cy - 1.0, cz), 12.5, 1.6, tilt=0.0)
    rig.part("pulse", g, glow=K.VIOLET_CORE, outline=0.6, outline_hex=K.VIOLET_GLOW)
    glow_flash(rig, "gun", (cx + 6.0, cy, cz), K.VIOLET_GLOW, K.VIOLET_CORE, 1.4, points=8)


def horizon_idle(f):
    w = math.sin(2 * math.pi * f / 6)
    pose = {"ring": {"rz": 12.0 * f, "z": 0.5 * w}, "orb": {"s": 1.0 + 0.03 * w}, "gun": {"z": 0.5 * w}}
    pose.update(KF.glyph("g_squint" if f in (2, 3) else "g_blink" if f == 5 else "eyes"))
    return pose


def horizon_fire(f):
    pose = {"orb": {"s": [0.82, 1.12, 1.03, 1.0, 1.0][f]},
            "ring": {"s": [0.86, 1.1, 1.04, 1.0, 1.0][f], "rz": [0, 30, 50, 60, 64][f]},
            "pulse": {"show": f == 1}, "gun": {"z": [-1.0, 1.0, 0.4, 0, 0][f]}}
    pose.update(KF.glyph(["g_angry", "g_squint", "g_angry", "eyes", "eyes"][f]))
    return pose


EH_OVERLAYS = {"fire": {
    1: [{"kind": "rings", "joint": "gun", "point": EH_C, "radii_lu": (16.0, 22.0), "a0": -180.0, "a1": 180.0,
         "color": K.VIOLET_CORE}],
    2: [{"kind": "rings", "joint": "gun", "point": EH_C, "radii_lu": (22.0, 27.0), "a0": -180.0, "a1": 180.0,
         "color": K.VIOLET_GLOW}]}}


TURRETS = [
    turret_module("ion_turret", "Ion Turret", "cosmic", 30, CANVAS, FEET, (0, 20), ION_MUZ, ion_build,
                  ion_idle, ion_fire, muzzle_joint="gun", fire_kind="beam", idle_frames=6, overlays=ION_OVERLAYS),
    turret_module("starburst_gun", "Starburst Gun", "cosmic", 34, CANVAS, FEET, (0, 20), SB_MUZ,
                  starburst_build, starburst_idle, starburst_fire, muzzle_joint="gun", idle_frames=6,
                  overlays=SB_OVERLAYS),
    turret_module("starfall_battery", "Starfall Battery", "cosmic", 38, CANVAS, FEET, (0, 14),
                  (SHARD[0] + 2, 0, SHARD[2] + 8), starfall_build, starfall_idle, starfall_fire, aim=(0, 0),
                  muzzle_joint="gun", idle_frames=6, overlays=SF_OVERLAYS),
    turret_module("tachyon_lance", "Tachyon Lance", "cosmic", 30, (300, 230), FEET, (0, 21), TL_MUZ,
                  tachyon_build, tachyon_idle, tachyon_fire, muzzle_joint="gun", fire_kind="beam", idle_frames=6,
                  overlays=TL_OVERLAYS),
    turret_module("shard_spitter", "Shard Spitter", "cosmic", 36, CANVAS, FEET, (0, 20), SS_MUZ, shard_build,
                  shard_idle, shard_fire, muzzle_joint="gun", idle_frames=6, overlays=SS_OVERLAYS),
    turret_module("event_horizon", "Event Horizon", "cosmic", 46, CANVAS, FEET, (0, 30), (6.0, 0, 30.0),
                  horizon_build, horizon_idle, horizon_fire, aim=(0, 0), muzzle_joint="gun", fire_kind="beam",
                  idle_frames=6, overlays=EH_OVERLAYS),
]

# world wave D: the items brought to the detail standard (look_world.opt_in; the others render as before). The heads
# are team-heavy (28-33% of the silhouette): the finish highlight at most 1.6 (COMMON lesson 1)
LW.opt_in(TURRETS[0], ION_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[1], SB_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[2], SF_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[3], TL_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[4], SSP_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[5], EH_KINDS, highlight=1.5, shade=KW.SHADE_WORLD)
