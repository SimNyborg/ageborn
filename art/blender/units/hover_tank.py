"""Hover Tank: Cosmic Age heavy (docs/design-lane-ages.md A17.11). Plasma cannon (proj.plasma, range
90), blast damage, armored mech. Hovers but is a ground unit. ~100 lu with the pennant.

Look (A17.12 vehicle rig, Cosmic palette): a low wedge hull with no wheels, floating on four
glowing hover pads. The upper hull is star white with a sloped violet nose and a void belly
skirt; big team side panels with pale Cosmic stars run the length of the hull, mint panel seams
run along the deck. A low violet turret with team cheeks and an open hatch: the pilot sits in it,
a star-white helmet with a team stripe and a dark visor with mint robot eyes that act. A long
plasma cannon: a star-white barrel with three coil rings (they light up in turn on the charge)
and a violet emitter ring at the muzzle. Each pad is a void disc with a mint glow ring and a
mint thrust cone. An antenna at the back of the turret flies a team pennant.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_v3 keys (item 57 C4): two slow strokes on its pads; the pilot pops up for a look on the second
  walk    walk v3 hover (ANIM_SPEC G8): glides 6 degrees nose-down, the thrust cones pulse between 0.8x
          and 1.3x on a 2-frame beat (the rear pair harder), the turret, barrel and pilot lag a beat,
          the pennant whips; the hover bob itself is code motion (R8). The `odo` joint runs at the
          ground speed (55 x 1.25 = 68.75 lu/s)
  attack  NOSE-DIP PLASMA SHOT: the hull dips its nose and the front pads flare, the coils light up
          one by one and a plasma ball swells at the muzzle (the held extreme, the pilot squints),
          FIRE: a big mint flash, the barrel slams back, the hull rears and slides back on its
          pads with a smoke puff, then drifts forward and settles; the pilot cheers
  attack_b  SIDE-SLIP STRAFE SHOT: the hull slips sideways toward the camera and banks, the turret
          swings in toward the camera with the near pads flaring (the held extreme, the coils charging
          and pulsing in a hold loop), a quick flash, and the kick rocks the hull back the other way
  hit     C3 heavy: the hull rocks back on its pads, the pilot ducks into the hatch, sparks
  die     the vehicle table (C12): the pads sputter out and the hull slams down; the pilot pops out on his jet
          pack, it sputters and he drops back to sit dazed on the deck behind the turret
          on a mint jet (X eyes), smoke
  charge  (items 51/52, Momentum's tell; the extras sheet) HOVER RUSH: the hull dips 11 degrees nose-down at the
          charge speed (+50%: 103.1 lu/s), every thrust cone long and swept back, the pilot ducked, the pennant
          streaming, a dust trail under the pads

Art round W4: the detail standard (below), damage spots and the fire and smoke places (item 40), the down-aimed
plasma shot (item 44) and the `charge` pose clip.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import face as FC
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_future as KF
from ageborn_art import kit_medieval as KM
from ageborn_art import moves as M
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "hover_tank"
GAIT_NAME = "hover"
NAME = "Hover Tank"
HEIGHT_LU = 112
YAW_DEG = -10.0
CANVAS = (500, 360)
FEET = (214, 330)
ANCHORS = {"head": (0, 100), "hitCenter": (0, 36), "muzzle": (59, 66)}
SCALE = 1.25              # the whole vehicle: the Heavy reads big next to 68 lu infantry
NO_RETIME = True

# the detail standard (art round W4): the machines' lifts (W3's SHADE_BIG) on the star-white deck and violet nose
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.6
LOOK_SHADE = FW.SHADE_BIG
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
MATERIAL_KINDS = FW.kinds_cosmic({K.SMOKE: "stone", "#8C869A": "stone"})

HOVER = 16.0                  # hull bottom above the ground
CONE_BAND, FLASH_IN = "#5ED6B2", "#C2FFEA"   # (W4 r26) the cones' band, the flash's inner star
TURRET = (-6.0, 0.0, 40.0)
BARREL_Z = 44.0
MUZZLE = (62.0, -1.0, BARREL_Z)
PADS = ((-26.0, -16.0), (24.0, -16.0), (-26.0, 16.0), (24.0, 16.0))
COILS = (20.0, 27.0, 34.0)
SPEED = 55.0                  # sim speed, lu/s


RIG = None


def build(rig):
    global RIG
    RIG = rig
    rig.joint("body", "root", (0, 0, 0), scale=SCALE)
    rig.joint("odo", "root", (0, 0, 0))
    rig.joint("hull", "body", (0, 0, HOVER + 10.0))
    rig.joint("turret", "hull", TURRET)
    rig.joint("barrel", "turret", (8.0, 0, BARREL_Z))

    # hover pads (far pads first), each with a pulsing thrust cone
    for i, (x, y) in enumerate(sorted(PADS, key=lambda p: -p[1])):
        j = f"pad{i}"
        rig.joint(j, "hull", (x, y, HOVER))
        g = Geo().lathe([(0, -1.6), (9.0, -1.6), (10.0, 0.4), (8.6, 2.6), (0, 2.8)], (x, y, HOVER),
                        (x, y, HOVER + 1), segs=24, squash=(1.0, 0.7))
        rig.part(j, g, K.VOID_LT, finish="gloss")
        g = Geo().lathe([(6.8, -0.6), (9.2, -0.4), (9.2, 0.4), (6.8, 0.6)], (x, y - 0.4, HOVER - 1.8),
                        (x, y - 0.4, HOVER - 0.8), segs=24, squash=(1.0, 0.7))
        rig.part(j, g, glow=K.MINT, outline=0)
        rig.joint(f"cone{i}", j, (x, y, HOVER - 2.0))
        g = Geo().lathe([(8.6, 0), (7.0, 3.0), (4.0, 6.4), (0, 8.0)], (x, y, HOVER - 2.0), (x, y, HOVER - 3.0),
                        segs=16, squash=(1.0, 0.7))
        rig.part(f"cone{i}", g, glow="#9CF3D8", outline=0)
        g = Geo().lathe([(8.0, 1.5), (7.3, 2.8), (6.95, 3.3)], (x, y - 0.3, HOVER - 2.0), (x, y - 0.3, HOVER - 3.0),
                        segs=16, squash=(1.0, 0.72))
        rig.part(f"cone{i}", g, glow=CONE_BAND, outline=0)      # (W4 r26: a band round the cone's mouth)
        g = Geo().lathe([(3.6, 0), (2.4, 4.0), (0, 7.0)], (x, y - 1.0, HOVER - 2.2), (x, y - 1.0, HOVER - 3.2),
                        segs=12, squash=(1.0, 0.7))
        rig.part(f"cone{i}", g, glow=K.MINT_CORE, outline=0)

    # hull: void belly skirt, star-white upper deck, sloped violet nose, team side panels
    hz = HOVER + 10.0
    g = Geo().blob((0, 0, hz - 3.0), (44.0, 21.0, 6.0), p=4.0, taper=(0.9, 1.0))
    rig.part("hull", g, K.VOID, finish="gloss")
    g = Geo().blob((-4.0, 0, hz + 5.0), (40.0, 19.0, 7.0), p=4.2, taper=(1.0, 0.86))
    rig.part("hull", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((33.0, 0, hz + 1.8), (16.0, 18.0, 6.8), p=3.2, rot=(0, 18, 0), taper=(1.0, 0.7))
    rig.part("hull", g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
    g = Geo().blob((47.0, -8.0, hz - 0.5), (1.6, 3.0, 1.6), p=2.4)
    g.blob((47.0, 8.0, hz - 0.5), (1.6, 3.0, 1.6), p=2.4)
    rig.part("hull", g, glow=K.MINT, outline=0.8, outline_hex=K.VOID)
    for s in (-1, 1):
        g = Geo().blob((-8.0, s * 20.2, hz + 1.8), (30.0, 2.2, 6.4), p=4.0, taper=(1.0, 0.9))
        if s < 0:
            pf = FC.Face(rig, "hull", [g])
            m = KC.starmark(pf, Geo(), KM.scr(pf, (4.0, -22.4, hz + 2.0)), s=1.25)
            m = KC.starmark(pf, m, KM.scr(pf, (-22.0, -22.4, hz + 2.0)), s=1.0)
            rig.part("hull", m, KC.STAR_PALE, highlight=False, outline=0)
        rig.part("hull", g, team=True)
        g = Geo().blob((-8.0, s * 21.0, hz - 3.6), (31.0, 1.6, 1.3), p=3.6)
        rig.part("hull", g, K.VIOLET_LT, finish="gloss", outline=0.6)
    g = Geo().blob((-40.0, 0, hz + 3.0), (5.0, 17.0, 7.0), p=3.6)            # rear engine block
    rig.part("hull", g, K.VOID_LT, finish="gloss")
    g = Geo()
    for y in (-10.0, 0.0, 10.0):
        g.blob((-45.2, y, hz + 3.4), (1.0, 3.2, 3.6), p=2.4)
    rig.part("hull", g, glow=K.MINT, outline=0.6, outline_hex=K.VOID)
    KC.seam(rig, "hull", [(26.0, -17.4, hz + 7.4), (8.0, -18.8, hz + 8.4), (-16.0, -18.8, hz + 8.4),
                          (-34.0, -17.0, hz + 7.0)], r=0.8)
    KC.seam(rig, "hull", [(40.0, -12.0, hz + 6.0), (46.0, -10.0, hz + 1.0)], r=0.7, color=K.VIOLET_GLOW)
    # top team stripe down the deck
    g = Geo().blob((-4.0, 0, hz + 11.6), (34.0, 5.0, 1.2), p=3.8)
    rig.part("hull", g, team=True, outline=0.6)

    # turret: low violet dome with team cheeks, a sensor, the antenna with the pennant
    tx, ty, tz = TURRET
    g = Geo().blob((tx, ty, tz + 1.0), (19.0, 15.0, 8.0), p=2.6, taper=(1.05, 0.8))
    rig.part("turret", g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
    for s in (-1, 1):
        g = Geo().blob((tx - 1.0, s * 11.6, tz + 1.0), (12.0, 3.4, 5.0), p=3.0)
        rig.part("turret", g, team=True)
    g = Geo().blob((tx + 6.0, -6.0, tz + 8.4), (4.2, 3.2, 2.2), p=2.6)
    rig.part("turret", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((tx + 10.0, -6.2, tz + 8.4), (0.8, 2.2, 1.2), p=2.4)
    rig.part("turret", g, glow=K.MINT, outline=0)
    K.pennant(rig, "turret", (tx - 14.0, 6.0, tz + 5.0), 40.0, length=18.0, w=9.5)
    # the pilot in an open hatch on top of the turret: a star-white helmet with a team stripe and a
    # dark visor with mint robot eyes that act (squint on the charge, yell on the shot, duck on hits)
    hx, hz = tx - 2.0, tz + 7.0
    g = Geo().lathe([(6.4, -0.8), (8.0, -0.6), (8.2, 1.2), (6.4, 1.4)], (hx, 0, hz), (hx, 0, hz + 1), segs=24,
                    squash=(1.0, 0.85))
    rig.part("turret", g, K.STAR, finish="gloss", outline=0.6, outline_hex=K.STAR_TRIM)
    g = Geo().lathe([(0, 0), (6.4, 0), (6.4, 0.6), (0, 0.8)], (hx, 0, hz + 0.6), (hx, 0, hz + 1.6), segs=24,
                    squash=(1.0, 0.85))
    rig.part("turret", g, K.VISOR, outline=0)
    rig.joint("hatch", "turret", (hx - 7.0, 0, hz + 1.4))
    g = Geo().blob((hx - 9.0, 0.0, hz + 5.0), (1.4, 6.6, 5.2), p=3.0, rot=(0, -12, 0))
    rig.part("hatch", g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
    pc = (hx + 0.5, 0.0, hz + 6.0)
    rig.joint("pilot", "turret", (hx, 0, hz))
    g = Geo().blob((pc[0] - 0.5, 0, hz + 1.2), (4.6, 4.8, 3.0), p=2.4)          # shoulders
    rig.part("pilot", g, K.VOID_LT)
    helmet = Geo().blob(pc, (5.6, 5.4, 5.6), p=2.4)
    rig.part("pilot", helmet, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((pc[0] - 0.4, 0, pc[2] + 0.8), (5.9, 1.6, 5.4), p=2.4)
    g.clip((0, 0, pc[2] + 1.0), (0, 0, -1))
    rig.part("pilot", g, team=True, outline=0.5)
    KC.visor(rig, "pilot", pc, (5.6, 5.4, 5.6), x0=pc[0] + 1.2, z_top=pc[2] + 2.2, z_bot=pc[2] - 2.6,
             eye_at=(pc[0] + 4.4, pc[2] - 0.1), eye_dx=(0.0, 2.2), eye_rx=1.25, eye_rz=1.6, color=K.MINT,
             core=K.MINT_CORE, grow=0.5)

    # the plasma cannon, along +X
    bx = 8.0
    g = Geo().blob((bx + 2.0, 0, BARREL_Z), (6.0, 5.0, 4.6), p=3.0)        # mantlet
    rig.part("barrel", g, K.VOID_LT, finish="gloss")
    g = Geo().lathe([(3.6, 0), (3.4, 40.0), (0, 40.2)], (bx + 4.0, -1.0, BARREL_Z), (MUZZLE[0], -1.0, BARREL_Z),
                    segs=16)
    rig.part("barrel", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo()
    for x in COILS:
        g.lathe([(0, -1.0), (4.8, -0.9), (5.1, 0), (4.8, 0.9), (0, 1.0)], (x, -1.0, BARREL_Z), (x + 1, -1.0, BARREL_Z),
                segs=18)
    rig.part("barrel", g, glow="#2FA884", outline=1.0, outline_hex=K.VOID)
    for i, x in enumerate(COILS):         # lit coils: a bigger pale ring each (the charge runs forward)
        rig.joint(f"coil{i}", "barrel", (x, -1.0, BARREL_Z), hidden=True)
        g = Geo().lathe([(0, -1.3), (6.0, -1.1), (6.4, 0), (6.0, 1.1), (0, 1.3)], (x, -1.4, BARREL_Z),
                        (x + 1, -1.4, BARREL_Z), segs=18)
        rig.part(f"coil{i}", g, glow=K.MINT_CORE, outline=1.0, outline_hex=K.MINT)
    g = Geo().lathe([(0, -0.5), (4.6, -0.4), (5.6, 2.0), (5.2, 5.0), (3.2, 5.4), (0, 5.4)], (MUZZLE[0] - 6.0, -1.0, BARREL_Z),
                    (MUZZLE[0], -1.0, BARREL_Z), segs=18)
    rig.part("barrel", g, K.VOID_LT, finish="gloss")
    g = Geo().lathe([(3.2, 0), (5.8, 0.2), (5.8, 1.6), (3.2, 1.8)], (MUZZLE[0] - 1.4, -1.0, BARREL_Z),
                    (MUZZLE[0] + 1.0, -1.0, BARREL_Z), segs=18)
    rig.part("barrel", g, glow=K.VIOLET_GLOW, outline=0.8, outline_hex=K.VIOLET)
    rig.track("muzzle", "barrel", MUZZLE)

    mx, my, mz = MUZZLE
    K.orb(rig, "barrel", (mx + 1.0, my - 1, mz), 3.6, name="charge", hidden=True, line="#1C8A6A")
    rig.joint("flash", "barrel", MUZZLE, hidden=True)
    g = Geo().star((mx + 6.0, my - 4, mz), 13.0, 4.6, 1.4, points=6)
    rig.part("flash", g, glow=K.MINT, outline=0)
    g = Geo().star((mx + 6.0, my - 4.9, mz), 8.2, 3.2, 1.0, points=6, rot=(0, 30, 0))
    rig.part("flash", g, glow=FLASH_IN, outline=0)              # (W4 r26: the flash in two tones)
    g = Geo().blob((mx + 12.0, my - 3, mz), (12.0, 1.6, 3.6), p=2.0)
    rig.part("flash", g, glow=K.MINT, outline=0)
    g = Geo().sphere((mx + 4.0, my - 6, mz), 5.0, cuts=3)
    rig.part("flash", g, glow=K.MINT_CORE, outline=0)
    # smoke / vapour (left in place: parented to the body)
    rig.joint("smoke", "body", (mx + 10, -12, BARREL_Z + 10), hidden=True)
    g = Geo()
    for dx, dz, r in ((0, 0, 6.0), (7, 3, 4.8), (-4, 5, 4.4), (4, 8, 4.0), (11, -2, 3.6)):
        g.sphere((mx + 10 + dx, -12, BARREL_Z + 10 + dz), r, cuts=4)
    rig.part("smoke", g, K.SMOKE, finish="dust", outline=0.8)
    rig.joint("wreck", "body", (-10, -24, 40), hidden=True)
    g = Geo()
    for dx, dz, r in ((0, 0, 7.0), (8, 5, 5.6), (-6, 7, 5.0), (3, 12, 4.4)):
        g.sphere((-10 + dx, -24, 40 + dz), r, cuts=4)
    rig.part("wreck", g, "#8C869A", finish="dust", outline=0.8)
    rig.track("_foot", "odo", (0, 0, 0))
    K.sparks(rig, "hull", (20.0, -22.0, HOVER + 16.0), color=K.MINT, size=1.6, name="sparks")
    # the pilot's ejection seat jet (death)
    rig.joint("jet", "pilot", (tx - 2.0, 0, tz + 2.0), hidden=True)
    g = Geo().lathe([(3.4, 0), (2.4, -5.0), (0, -9.0)], (tx - 2.0, -1.0, tz + 2.0), (tx - 2.0, -1.0, tz + 3.0),
                    segs=12)
    rig.part("jet", g, glow=K.MINT, outline=0.6, outline_hex="#1C8A6A")
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _detail(rig):
    """W4: the detail standard (char space; decals cast at the unit's yaw): the star-white deck in plates (seams down
    its flank) with chipped edges; the team side panels in plates (team-dark seams between the stars) with a team-dark
    rim; a seam over the violet nose; a seam round the turret's dome; seams round the barrel between the coils."""
    hz = HOVER + 10.0
    deck = Geo().blob((-4.0, 0, hz + 5.0), (40.0, 19.0, 7.0), p=4.2, taper=(1.0, 0.86))
    df = FC.Face(rig, "hull", [deck], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "hull", df, [[FW.sc(df, x, hz + 10.6, -14.6), FW.sc(df, x, hz + 6.0, -18.4),
                                      FW.sc(df, x, hz + 1.0, -18.6)] for x in (-30.0, -9.0, 14.0)], fill=FW.LINE_ON_STAR,
                   w=0.9)
    FW.wear(rig, "hull", df, [(*FW.sc(df, x, z, -17.6), 1.6, 0.7) for x, z in ((-40.0, hz + 8.4), (-20.0, hz + 10.2),
                                                                              (26.0, hz + 9.0))], fill=FW.LINE_ON_STAR)
    side = Geo().blob((-8.0, -20.2, hz + 1.8), (30.0, 2.2, 6.4), p=4.0, taper=(1.0, 0.9))
    sf = FC.Face(rig, "hull", [side], yaw_deg=YAW_DEG)
    FW.folds(rig, "hull", sf, [[FW.sc(sf, x, hz + 7.4, -22.4), FW.sc(sf, x, hz - 3.6, -22.4)] for x in (-32.0, -9.0, 15.0)],
             w=0.9, team=True)
    FW.band(rig, "hull", (-8.0, -20.2, hz + 1.8), (30.0, 2.2, 6.4), 4.0, hz + 7.0, hz + 7.8, team=True, taper=(1.0, 0.9))
    nf = FC.Face(rig, "hull", [Geo().blob((33.0, 0, hz + 1.8), (16.0, 18.0, 6.8), p=3.2, rot=(0, 18, 0),
                                          taper=(1.0, 0.7))], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "hull", nf, [[FW.sc(nf, 30.0, hz + 7.0, -14.0), FW.sc(nf, 33.0, hz + 2.0, -16.6),
                                      FW.sc(nf, 36.0, hz - 3.0, -15.4)]], fill=FW.LINE_ON_VIOLET, w=0.9)
    tx, ty, tz = TURRET
    FW.band(rig, "turret", (tx, ty, tz + 1.0), (19.0, 15.0, 8.0), 2.6, tz + 4.4, tz + 5.2, fill=FW.LINE_ON_VIOLET,
            taper=(1.05, 0.8))
    g = Geo()
    for x in (16.0, 23.5, 30.5, 41.0, 49.0):
        g.lathe([(0, -0.35), (3.65, -0.3), (3.65, 0.3), (0, 0.35)], (x, -1.0, BARREL_Z), (x + 1, -1.0, BARREL_Z), segs=16)
    rig.part("barrel", g, FW.LINE_ON_STAR, outline=0, highlight=False)
    # r26 (r25 measured micro 3.34 core and 3.20 extras against the war machines' 3.4): the deck's flank split along
    # its lower edge with proud rivets where the seams meet, a vent grille on the nose's flank, a seam down the
    # turret's cheek, two team-dark stripes on the pennant
    FW.panel_lines(rig, "hull", df, [[FW.sc(df, x, hz + 3.0, -18.6) for x in (-42.0, -30.0, -9.0, 14.0, 26.0)]],
                   fill=FW.LINE_ON_STAR, w=0.9)
    FW.rivets(rig, "hull", df, [FW.sc(df, x, hz + 4.6, -18.6) for x in (-31.6, -28.4, -10.6, -7.4, 12.4, 15.6)],
              r=0.9, fill=K.STAR_TRIM, finish="gloss")
    FW.panel_lines(rig, "hull", nf, [[FW.sc(nf, x0, z, -16.2), FW.sc(nf, x0 + 5.0, z - 1.0, -15.4)]
                                     for x0, z in ((38.0, hz + 4.0), (38.6, hz + 1.6), (39.2, hz - 0.8))],
                   fill=FW.LINE_ON_VIOLET, w=0.8)
    tf = FC.Face(rig, "turret", [Geo().blob((tx, ty, tz + 1.0), (19.0, 15.0, 8.0), p=2.6, taper=(1.05, 0.8))],
                 yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "turret", tf, [[FW.sc(tf, tx + 9.0, tz + 7.6, -11.0), FW.sc(tf, tx + 10.0, tz + 1.0, -13.4)]],
                   fill=FW.LINE_ON_VIOLET, w=0.8)
    top = (tx - 14.0 - 2.4, 6.0, tz + 5.0 + 40.0 - 1.5)
    pen = Geo().slab([(top[0] + a, top[2] + b) for a, b in ((0.0, 0.0), (-18.0, -1.0), (-12.96, -4.75), (-18.0, -8.55),
                                                             (0.0, -9.5))], 6.0, 1.2)
    pf = FC.Face(rig, "pennant", [pen], yaw_deg=YAW_DEG)
    FW.folds(rig, "pennant", pf, [[FW.sc(pf, top[0] - 1.6, top[2] - dz, 5.4), FW.sc(pf, top[0] - 12.0, top[2] - dz, 5.4)]
                                  for dz in (3.0, 6.4)], w=1.1, team=True)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud,
    larger, on the hull's flank; the crystal spire on the turret roof as its finial; the crystal chimes hanging from
    the back of the turret"""
    rig.mark_spot_at("token", "hull", 10.0, 36.0, 12.0, 4, "stud")
    rig.mark_spot("crest", "turret", (-1.6, -2.0, 49.6), 29.0, 7, "spire")   # body-scaled by SCALE
    rig.mark_spot_at("motion", "turret", -26.0, 56.0, 20.0, 10, "chimes", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, vehicle: dents and scorches; the vehicle burns), measured in the posed
    frames: the team side panel, the star-white deck, the violet nose, the turret; smoke (and fire) from the rear
    engine block and the deck."""
    rig.damage_spot("side", "hull", (-20.0, -22.3, HOVER + 12.0), 7.0, "metal", team=True, normal=(0, -1, 0))
    rig.damage_spot("deck", "hull", (-20.0, -15.0, HOVER + 19.0), 6.0, "metal", normal=(0, -0.6, 0.8))
    rig.damage_spot("nose", "hull", (34.0, -14.0, HOVER + 15.0), 5.0, "metal", normal=(0.3, -0.8, 0.5))
    rig.damage_spot("turret", "turret", (TURRET[0] - 4.0, -13.5, TURRET[2] + 3.0), 5.0, "metal", normal=(0, -1, 0.3))
    rig.damage_spot("engine", "hull", (-42.0, 0.0, HOVER + 16.0), 6.0, "smoke", kind="emit", normal=(-0.7, 0, 0.7))
    rig.damage_spot("deck_fire", "hull", (-14.0, 0.0, HOVER + 22.0), 7.0, "smoke", kind="emit", normal=(0, 0, 1))


# -- poses -----------------------------------------------------------------------------------
def _cones(k, flicker=None, front=1.0):
    """Thrust cone length k (pads 0-1 are the far pads, sorted; 1 and 3 are the front ones)."""
    pose = {}
    for i in range(4):
        v = k * (1.0 if flicker is None else flicker[i % len(flicker)])
        x = sorted(PADS, key=lambda p: -p[1])[i][0]
        if x > 0:
            v *= front
        pose[f"cone{i}"] = {"sz": max(0.05, v), "s": 0.9 + 0.1 * min(1.2, v)}
    return pose


def _lit(n):
    return {f"coil{i}": {"show": True} for i in range(n)}


def _idle(f):
    # item 57 C4 (idle.large on moves.IDLE_V3_KEYS): the hull sinks and rises on its pads in two slow strokes, the
    # turret a beat late; on the second the pilot pops up for a look round (keys 3-5)
    ph = 2 * math.pi * f / 6
    c, lag = -M.IDLE_V3_KEYS[f][0], -M.IDLE_V3_KEYS[(f - 1) % 6][0]
    peek = [0.0, 0.0, 0.0, 0.6, 1.0, 0.4][f]
    pose = merge(_cones(1.0 + 0.18 * c), {
        "hull": dict(squash(0.012 * c), z=1.6 * c, r=0.6 * lag),
        "turret": {"r": 0.6 * lag},
        "barrel": {"r": 0.8 * lag},
        "pilot": {"z": 2.2 * peek, "rz": 14.0 * math.sin(ph)},
        "hatch": {"r": 10.0 * peek},
    })
    if f == 1:
        pose = merge(pose, KF.glyph("g_blink"))
    if f in (3, 4):
        pose = merge(pose, KF.glyph("g_happy" if f == 4 else "g_wide"))
    return pose


GROUND_SPEED = SPEED * 1.25      # the sim moves it at card speed x 1.25 (A17.2)
PULSE = [1.3, 0.82, 1.22, 0.88, 1.3, 0.82, 1.22, 0.88]


def _walk(f):
    p = 2 * math.pi * f / 8
    a = GROUND_SPEED * 0.5 / 4.0   # odo amplitude: stride = 4a per 0.5 s cycle = ground speed (odo is unscaled)
    k, k2 = PULSE[f], PULSE[(f + 1) % 8]
    pose = {"odo": {"x": a * math.cos(p)},
            "hull": dict(z=0.8 * math.sin(2 * p), r=-6.0 + 0.8 * math.sin(p)),
            "turret": {"r": 1.2 * math.sin(p - 0.8)},
            "barrel": {"r": 1.6 * math.sin(p - 1.2)},
            "pilot": {"z": -0.8 * math.sin(2 * p - 1.0), "r": 4.0 * math.sin(p - 1.5)}}
    for i in range(4):
        x = sorted(PADS, key=lambda q: -q[1])[i][0]
        v = 1.3 * (k if i % 2 == 0 else k2) if x < 0 else 1.0 * (k2 if i % 2 == 0 else k)
        pose[f"cone{i}"] = {"sz": v, "s": 0.9 + 0.1 * min(1.2, v), "r": 14.0 if x < 0 else 8.0}
    return pose


# -- attack: nose-dip plasma shot (790 ms, impact at 291 ms = 0.3684, as shipped) ------------------
ATTACK_MS = [50, 80, 161, 90, 100, 90, 100, 119]
ATTACK_IMPACT = 3
#      aim   dip   HOLD  FIRE  slide drift return settle
BX = [0.0, 1.0, 1.5, -4.0, -8.0, -6.0, -2.5, 0.0]
BZ = [0.0, -1.5, -2.5, 1.5, 2.0, 1.0, 0.0, 0.0]
HR = [0.0, -3.5, -5.0, 4.0, 5.0, 2.0, -1.0, 0.0]       # hull pitch (negative = nose down)
HQ = [0.0, -0.02, -0.03, 0.05, -0.04, 0.01, 0.0, 0.0]
BAR_X = [0.0, 0.0, 0.0, -7.0, -5.0, -2.0, 0.0, 0.0]
BAR_R = [2.0, 4.0, 5.0, 2.0, 1.0, 0.5, 0.0, 0.0]
CONE = [1.0, 1.25, 1.4, 1.8, 1.6, 1.25, 1.05, 1.0]
FRONT = [1.0, 1.6, 1.7, 0.8, 1.0, 1.1, 1.0, 1.0]
CHG = [0.0, 0.5, 1.3, 0, 0, 0, 0, 0]
LIT = [1, 2, 3, 0, 0, 0, 0, 0]
PILOT = [0.0, -1.0, -1.5, -2.0, -1.0, 0.5, 1.5, 0.5]
EYES = ["g_angry", "g_squint", "g_squint", "g_wide", "g_hurt", "eyes", "g_happy", "eyes"]


# aimed down at the ground row in front (queue item 44, ageborn_art/aimed.py; W4): a turn of `turn` degrees (negative:
# down) dips the hull's nose by AIM_HULL of it and tips the barrel by the rest
AIM_HULL = 0.35
#        aim  dip  HOLD FIRE slide drift return settle
AIM_W = [0.4, 0.8, 1.0, 1.0, 0.8, 0.5, 0.2, 0.0]


def _attack_pose(f, turn=0.0):
    # (r26: the down aim no longer flares the front cones: lengthened on a nose-down hull, their tips left the canvas
    # on attack_down_02; they shorten a little instead)
    pose = merge(_cones(CONE[f], front=FRONT[f] * (1.0 + 0.004 * turn)), _lit(LIT[f]), {
        "body": {"x": BX[f], "z": BZ[f]},
        "hull": dict(squash(HQ[f]), r=HR[f] + AIM_HULL * turn),
        "turret": {"r": [0.5, 1.0, 1.0, 2.0, 1.5, 1.0, 0.3, 0.0][f]},
        "barrel": {"x": BAR_X[f], "r": BAR_R[f] + (1 - AIM_HULL) * turn, "sz": [1, 1, 1, 1.12, 1.04, 1, 1, 1][f]},
        "charge": {"show": CHG[f] > 0, "s": max(CHG[f], 0.01)},
        "flash": {"show": f == 3},
        "smoke": {"show": f in (4, 5, 6), "s": [1, 1, 1, 1, 0.8, 1.1, 1.3, 1][f],
                  "x": [0, 0, 0, 0, -6, 0, 4, 0][f], "z": [0, 0, 0, 0, -6, 0, 5, 0][f]},
        "pilot": {"z": PILOT[f]},
    })
    return merge(pose, KF.glyph(EYES[f]))


def _attack_clip():
    ov = {
        2: [{"kind": "rings", "joint": "barrel", "point": (MUZZLE[0] + 2.0, MUZZLE[1], MUZZLE[2]),
             "radii_lu": (6.0, 9.5), "a0": -80.0, "a1": 80.0, "color": K.MINT_CORE}],
        3: [{"kind": "burst", "joint": "barrel", "point": (MUZZLE[0] + 6.0, MUZZLE[1], MUZZLE[2]), "r0_lu": 10.0,
             "r1_lu": 17.0, "n": 6, "a0": -65.0, "arc": 130.0, "color": K.MINT_CORE}],
        4: [{"kind": "dust", "ground": (-10.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 2, "spread": 1.2,
             "color": "#DCD6E8", "dir": -1.0}],
    }
    # the sim wind-up is 2.58x the authored 291 ms: the coils pulse between the dip and the held
    # extreme while it waits (holdLoop, ANIM_SPEC 2.2 rule 8)
    return M.clip("attack", [_attack_pose(f) for f in range(8)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  extra={"holdStep": 2, "holdLoop": [1, 2]})


# -- attack B: side-slip strafe shot (A's steps: 790 ms, the shot at 291 ms) ------------------------
# 0 = A aim, 1 slip (the hull slides toward the camera and banks, the turret swings in), 2 HOLD (full
# slip and bank, the near pads flaring, the coils lit, a charge ball), 3 FIRE (a quick flash), 4 rock (the
# kick rocks the hull back the other way), 5 drift, 6-7 = A return and settle
#      slip-y bank  yaw  turret pitch cone  near  chg  lit
B_T = [(-4.0, 5.0, -6.0, -14.0, -1.5, 1.25, 1.5, 0.5, 2),
       (-7.0, 8.0, -10.0, -24.0, -2.0, 1.35, 1.8, 1.2, 3),
       (-6.0, -4.0, -8.0, -22.0, 3.0, 1.7, 1.0, 0.0, 0),
       (-3.0, -7.0, -4.0, -12.0, 2.0, 1.4, 1.1, 0.0, 0),
       (-1.0, -2.0, -1.0, -4.0, 0.5, 1.15, 1.0, 0.0, 0)]


def _b_pose(i):
    if i in (0, 6, 7):
        return _attack_pose(i)
    y, bank, yaw, tz, pitch, cone, near, chg, lit = B_T[i - 1]
    pose = merge(_cones(cone), _lit(lit), {
        "body": {"y": y, "x": [0, 0.5, 0.5, -3.0, -4.0, -2.0][i - 1] if i <= 5 else 0.0, "z": -1.0 if i == 2 else 0.0},
        "hull": dict(squash(-0.03 if i == 3 else 0.0), r=pitch, rx=bank, rz=yaw),
        "turret": {"rz": tz, "r": 1.0},
        "barrel": {"x": -6.0 if i == 3 else (-3.0 if i == 4 else 0.0), "r": 2.0,
                   "sz": 1.1 if i == 3 else 1.0},
        "charge": {"show": chg > 0, "s": max(chg, 0.01)},
        "flash": {"show": i == 3},
        "smoke": {"show": i in (4, 5), "s": 0.9 if i == 4 else 1.15, "x": -4.0, "z": 2.0 if i == 5 else 0.0},
        "pilot": {"z": [-1.0, -1.5, -2.0, -0.5, 0.5][i - 1], "rz": 0.6 * tz},
    })
    # the near pads (front of the slip) flare
    for c in ("cone2", "cone3"):
        pose[c]["sz"] = pose[c]["sz"] * near
    return merge(pose, KF.glyph(["g_angry", "g_squint", "g_wide", "g_hurt", "eyes"][i - 1]))


def _attack_b():
    ov = {
        2: [{"kind": "rings", "joint": "barrel", "point": (MUZZLE[0] + 2.0, MUZZLE[1], MUZZLE[2]),
             "radii_lu": (6.0, 9.5), "a0": -80.0, "a1": 80.0, "color": K.MINT_CORE},
            {"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 6.0, "puffs": 4, "seed": 61, "spread": 1.2,
             "color": "#DCD6E8"}],
        3: [{"kind": "burst", "joint": "barrel", "point": (MUZZLE[0] + 6.0, MUZZLE[1], MUZZLE[2]), "r0_lu": 9.0,
             "r1_lu": 15.0, "n": 6, "a0": -65.0, "arc": 130.0, "color": K.MINT_CORE}],
    }
    return M.clip("attack_b", [_b_pose(i) for i in range(8)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse={0: ("attack", 0), 6: ("attack", 6), 7: ("attack", 7)},
                  extra={"holdStep": 2, "holdLoop": [1, 2]})


# -- charge (items 51/52, Momentum's tell): the hover rush at the charge speed, the walk's 68.75 lu/s + 50% --------------
CHARGE_SPEED = GROUND_SPEED * 1.5
CHARGE_MS = list(M.WALK_MS)


def _charge(f):
    p = 2 * math.pi * f / 8
    a = CHARGE_SPEED * 0.5 / 4.0          # the odometer's stride per 0.5 s cycle at the charge speed
    k, k2 = PULSE[f], PULSE[(f + 1) % 8]
    pose = {"odo": {"x": a * math.cos(p)},
            "hull": dict(z=-1.0 + 0.6 * math.sin(2 * p), r=-11.0 + 0.8 * math.sin(p)),
            "turret": {"r": 2.0 + 0.8 * math.sin(p - 0.8)},
            "barrel": {"r": 3.0 + 1.0 * math.sin(p - 1.2)},
            "pilot": {"z": -1.8, "r": 6.0}, "hatch": {"r": -4.0}}
    for i in range(4):
        x = sorted(PADS, key=lambda q: -q[1])[i][0]
        v = 1.65 * (k if i % 2 == 0 else k2) if x < 0 else 1.3 * (k2 if i % 2 == 0 else k)
        pose[f"cone{i}"] = {"sz": v, "s": 0.95 + 0.1 * min(1.2, v), "r": 24.0 if x < 0 else 16.0}
    return merge(pose, KF.glyph("g_angry"))


def _charge_clip():
    # a dust trail under the rear pads, a fresh cloud every frame
    ov = {f: [{"kind": "dust", "ground": (-40.0 - 5.0 * (f % 4), 0.0), "size_lu": 6.0 + 1.3 * (f % 4), "puffs": 4,
               "seed": 90 + f, "spread": 1.2, "dir": -1.0, "color": "#DCD6E8"}] for f in range(8)}
    return M.clip("charge", [_charge(f) for f in range(8)], CHARGE_MS, loop=True, overlays=ov,
                  extra={"gait": "hover", "gaitSpeedLuPerS": CHARGE_SPEED, "cycleMs": sum(CHARGE_MS)})


def _hit(k):
    # item 57 C3 heavy (moves.HIT_V2 timing): the hull rocks back on its pads, the pilot ducks into the hatch
    a = M.HIT_V2["heavy"]["amt"][k]
    up = max(a, 0)
    pose = merge(_cones(1.0 - 0.45 * up), {
        "body": {"x": -4.0 * a, "z": -3.0 * up},
        "hull": dict(squash(M.HIT_V2["heavy"]["q"][k]), r=5.0 * a),
        "turret": {"r": 2 * a},
        "pilot": {"z": -5.0 * up},
        "hatch": {"r": -6.0 * up},
        "sparks": {"show": k == 0, "s": 0.8},
    })
    return merge(pose, KF.glyph("g_hurt" if k <= 1 else ("g_angry" if k == 2 else "eyes")))


# die (item 57 C12, the vehicle table): 8 unique poses in 12 steps. 0 struck, sparks; 1 the pads sputter and the
# pilot pops the hatch on his little jet pack; 2 the hull drops (held), he rises; 3 the hull bounces off the ground,
# his pack sputters out at the top of the climb; 4 CONTACT: the hull slams down to stay, he falls back; 5-7 he lands
# sitting on the deck behind the turret, dazed, as the wreck smokes. Never a spin: the hull rocks at most 6 degrees.
DIE_NAME = "vehicle"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
B_R = [5.0, 2.0, 0.0, 4.0, 6.0, 5.0, 6.0, 6.0]
P_Z = [0.0, 10.0, 26.0, 36.0, 24.0, 2.0, 4.0, 3.0]
P_X = [0.0, -1.0, -4.0, -8.0, -12.0, -14.0, -14.0, -14.0]
P_R = [0.0, 8.0, 20.0, 30.0, 12.0, -6.0, 2.0, 0.0]


def _die(k):
    drop = [0.0, 0.3, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0][k]
    body = {"x": [-3.0, -4.0, -5.0, -5.5, -6.0, -6.0, -6.0, -6.0][k],
            "z": [2.0, -2.0, -HOVER * SCALE + 1.0, -HOVER * SCALE + 3.0, -HOVER * SCALE + 1.5,
                  -HOVER * SCALE + 1.5, -HOVER * SCALE + 1.5, -HOVER * SCALE + 1.5][k],
            "r": B_R[k]}
    body.update(squash([0.0, 0.02, -0.14, 0.05, -0.04, -0.02, -0.04, -0.03][k]))
    pose = merge(_cones([0.8, 0.35, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05][k], [1.0, 0.4, 0.8, 0.2]), {"body": body}, {
        "turret": {"z": [0, 2, 4, 6, 5, 5, 5, 5][k], "r": [4, 8, 14, 20, 16, 16, 16, 16][k], "x": -3.0 * drop},
        "barrel": {"r": [-4, -8, -16, -22, -24, -24, -24, -24][k]},
        "hatch": {"r": [10, 50, 80, 80, 80, 80, 80, 80][k]},
        "pilot": {"z": P_Z[k], "x": P_X[k], "r": P_R[k]},
        "jet": {"show": k in (1, 2)},
        "sparks": {"show": k in (0, 2, 3), "s": 1.0 if k == 0 else 1.3},
        "wreck": {"show": k >= 2, "s": [0.7, 0.7, 0.8, 1.0, 1.15, 1.25, 1.3, 1.35][k],
                  "z": [0, 0, 0, 3, 6, 9, 11, 12][k]},
        "smoke": {"show": k == 3, "s": 0.9},
    })
    g = ["g_hurt", "g_wide", "g_wide", "g_wide", "g_hurt", "g_spiral", "eyes_x", "eyes_x"][k]
    return merge(pose, KF.glyph(g))


def _die_clip():
    path = [dict(r=B_R[f]) for f in range(8)]
    ov = {4: [M.ground_dust(0.0, size_lu=16.0, seed=219, puffs=4, spread=2.4, soft=True)]}
    return M.die_clip([_die(f) for f in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=0.0, path=path,
                      overlays=ov, stars_lu=HEIGHT_LU * 0.5)


def clips():
    attack = _attack_clip()
    # aimed down at the ground row in front (the extras sheet)
    aimed = AIMED.variants(RIG, attack, _attack_pose, AIM_W, aims=("down",))
    for v in aimed:
        AIMED.check_timing(attack, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        attack,
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
        _charge_clip(),
    ] + aimed
    return M.check_variants(M.check_contract_v2(cl, heavy=True, attack_ms=790, attack_impact_at=0.3684))
