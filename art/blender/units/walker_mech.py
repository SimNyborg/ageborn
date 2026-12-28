"""Walker Mech: Future Age heavy (DESIGN A5.6). Armoured mech melee with Reach (60 lu), blunt
damage, ~112 lu, large. Walker rig (A11): hull on two IK legs.

Look (A11, Future palette): a chunky reverse-jointed walker. A rounded white hull with a wide team
chest band carrying the pale Future hex, a team roof stripe, a charcoal belly with hazard chevrons,
panel rivets, a wide dark canopy visor whose mint "eyes" act (angry on the wind-up, slits on the
slam, > < when hit, X when it dies), a magenta vent strip, an engine pack with mint cells, and an
antenna with a team pennant (follow-through). The near arm is an oversized piston ram ending in a
big white hammer-fist with a team knuckle plate, fed by a hose that swings; the far arm is a
smaller claw. Bird-like legs (knees bend back) with piston shins and wide clawed feet.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    idle.large on moves.IDLE_V3_KEYS (item 57 C4): two slow piston strokes; the antenna twitches and the vents
          puff on the second
  walk    walk v3 clank at ground speed (ANIM_SPEC G7, 62.5 lu/s, 10 frames in 1000 ms): legs by IK
          with planted feet, a hard contact (the hull jolts, the foot pad squashes, the visor
          squints, a vent puff), a deep down, a slow passing with the foot lifted 12 lu, the hull
          pitching and yawing with no squash, antenna, pennant and hose a beat late
  attack  TWIN-FIST HAMMER: shifts its weight, dips, then rears up tall with both arms swung
          overhead behind the hull (the held extreme), hammers both fists down in a white arc
          (two smear frames) and SLAMS them into the ground in front with the piston ram at full
          reach: the legs buckle on their pistons, impact lines, a ground dust ring and the vents
          flare; then it rocks back and pulls the arms in
  attack_b  STRAIGHT PISTON PUNCH: twists back with the ram cocked at its shoulder and the claw
          aimed forward (the held extreme), then a straight punch, the piston firing out level
  attack_c  LOW BACKHAND SWEEP: drops into a deep crouch, nose down, with the ram swung back low
          behind its legs (the held extreme), then sweeps it forward low and flat (a dust spray)
  hit     mech (C3 heavy timing): a late, hard jolt with no squash, a hull panel pops out and back, sparks
  die     the heavy.l table (C2): sputters, the antenna pops off, the ram arm drops off at the elbow (both fly
          and land, C7), the knees buckle and the hull slams down nose first with smoke and dust, X eyes
"""
import math

from ageborn_art import face as FC
from ageborn_art import gait as GK
from ageborn_art import kit_future as KF
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "walker_mech"
GAIT_NAME = "walker"
NAME = "Walker Mech"
HEIGHT_LU = 120
YAW_DEG = -20.0
CANVAS = (392, 320)
FEET = (140, 296)
ANCHORS = {"head": (6, 116), "hitCenter": (0, 78)}
NO_RETIME = True

# the detail standard (art round W4): the big machines' lifts on the off-white Future armour (FW.ARMOR), the trims and
# gunmetal as iron, the charcoal suit as cloth (the glows are never lifted)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.8
LOOK_SHADE = FW.SHADE_BIG
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.5)
HAZARD = "#D9CFA8"
MATERIAL_KINDS = FW.kinds_future({HAZARD: "polymer"})

# Kaiju Walker (legendary skin, DESIGN A5.8 "Dinosaur-head plating"): scaly green plates, a lower jaw with teeth under
# the visor, brow horns and dorsal spikes down the back (the silhouette sign), radioactive lime eyes and lights, violet
# vents (yellow lights and orange vents broke the A11 colour rule: their dark outer outlines sit in the orange team's
# hue band, 12% of the dying frame)
PLATE, BONE, DORSAL = "#86A57E", "#EDE3C8", "#4E6A48"
SKINS = {"kaiju_walker": {
    "palette": FW.skin_palette({FW.ARMOR: PLATE, F.ARMOR: "#CFDDB4", F.TRIM: "#A8B89A", F.STEEL: "#8C9A80",
                                F.GUNMETAL: "#46553F", F.SUIT: "#36432F", F.VISOR_DARK: "#1C2619", F.MINT: "#A6F06A",
                                F.MINT_CORE: "#EAFFD0", F.MAGENTA: "#B45AF0", F.MAGENTA_CORE: "#EED6FF",
                                HAZARD: "#D6CB98", FW.LINE_ON_WHITE: "#5E7A57", FW.WEAR_ON_WHITE: "#A4BE98"}),
    # the plates take the hide kind's blotches (scales at game scale), the teeth and horns bone
    "kinds": FW.kinds({PLATE: "hide", "#CFDDB4": "hide", "#5E7A57": "hide", "#A4BE98": "hide", DORSAL: "hide",
                       BONE: "bone", "#A8B89A": "iron", "#8C9A80": "iron", "#46553F": "iron", "#36432F": "cloth",
                       "#1C2619": "glass", "#D6CB98": "polymer"})}}

HIP_Z = 50.0
THIGH, SHIN = 27.0, 34.0
ANK_REST = HIP_Z - THIGH - SHIN      # the leg is modelled straight down
ANKLE_H = 7.0                        # ankle height when the foot is flat on the ground
LEG_Y = {"r": -12.0, "l": 12.0}
STANCE_X = {"r": 8.0, "l": -8.0}     # planted foot x at rest

HULL = (0.0, 0.0, 74.0)
SH_R = (6.0, -25.0, 80.0)            # near shoulder (ram arm)
SH_L = (4.0, 22.0, 80.0)             # far shoulder (claw)
UP_L, FORE_L = 16.0, 18.0
FIST = (SH_R[0], SH_R[1], SH_R[2] - UP_L - FORE_L - 6.0)
FIST_BOT = (SH_R[0], SH_R[1] - 2, SH_R[2] - UP_L - FORE_L - 13.0)
ELBOW_R = (SH_R[0], SH_R[1], SH_R[2] - UP_L)
ANT = (-15.0, 8.0, 90.0)


def _ram_parts(rig, j_fore, j_ram):
    """The piston forearm, rod and hammer fist (on two joints, or one for the loose copy)."""
    x, y, z = SH_R
    g = Geo().lathe([(0, -3.6), (5.6, -3.4), (6.0, 0), (5.6, 3.4), (0, 3.6)], (x, y, z - UP_L), (x, y + 1, z - UP_L),
                    segs=18)
    rig.part(j_fore, g, F.GUNMETAL, finish="metal")
    g = Geo().blob((x, y, z - UP_L - 9.0), (6.4, 6.0, 10.0), p=3.2)    # cylinder housing
    rig.part(j_fore, g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().blob((x + 5.8, y - 2.0, z - UP_L - 9.0), (1.0, 2.0, 6.0), p=3.0)
    rig.part(j_fore, g, glow=F.MAGENTA, outline=0)
    KF.rivets(rig, j_fore, [(x - 3.0, y - 6.0, z - UP_L - 4.0 - 4.0 * i) for i in range(3)], r=0.9)
    fz = z - UP_L - FORE_L
    g = Geo().capsule((x, y, fz + 8.0), (x, y, fz - 2.0), 2.8)          # piston rod
    rig.part(j_ram, g, F.STEEL, finish="metal", outline=0.8)
    g = Geo().blob((x, y, fz - 7.0), (9.4, 8.6, 7.2), p=3.6)            # hammer fist (bigger)
    rig.part(j_ram, g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().blob((x, y - 0.2, fz - 13.4), (9.0, 8.2, 1.9), p=3.4)     # team knuckle plate
    g.blob((x, y - 8.6, fz - 7.0), (7.2, 1.2, 4.8), p=3.2)
    rig.part(j_ram, g, team=True, outline=0.7)
    g = Geo()
    for dx in (-5.0, 0.0, 5.0):
        g.blob((x + dx, y - 9.4, fz - 7.0), (1.3, 0.8, 1.3), p=2.4)
    rig.part(j_ram, g, F.TRIM, finish="metal", outline=0)
    # W4: the housing's two seams, the fist's top seam and its chipped edges (no team colour on the ram: the lunge
    # proxy reads the team layer's box)
    hz = z - UP_L - 9.0
    for z0 in (hz + 6.2, hz - 6.6):
        FW.band(rig, j_fore, (x, y, hz), (6.4, 6.0, 10.0), 3.2, z0, z0 + 0.7, fill=FW.LINE_ON_WHITE)
    FW.band(rig, j_ram, (x, y, fz - 7.0), (9.4, 8.6, 7.2), 3.6, fz - 2.4, fz - 1.7, fill=FW.LINE_ON_WHITE)
    ff = FC.Face(rig, j_ram, [Geo().blob((x, y, fz - 7.0), (9.4, 8.6, 7.2), p=3.6)], yaw_deg=YAW_DEG)
    FW.wear(rig, j_ram, ff, [(*FW.sc(ff, x + 8.4, fz - 3.6, y - 5.0), 1.3, 0.7),
                             (*FW.sc(ff, x - 6.8, fz - 1.4, y - 6.0), 1.1, 0.6),
                             (*FW.sc(ff, x + 3.0, fz - 0.6, y - 4.0), 0.9, 0.5)])


RIG = None


def build(rig):
    global RIG
    RIG = rig
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("hips", "body", (0, 0, HIP_Z))
    rig.joint("hull", "hips", HULL)
    for s in ("r", "l"):
        F.walker_leg(rig, s, (0.0, LEG_Y[s], HIP_Z), THIGH, SHIN)

    # legs: charcoal thighs with a white shell, knee discs, piston shins, team shin guards, feet
    for s in ("r", "l"):
        y = LEG_Y[s]
        sg = 1 if s == "r" else -1
        kz = HIP_Z - THIGH
        g = Geo().capsule((0, y, HIP_Z), (0, y, kz), 4.6, 3.8)
        rig.part(f"thigh_{s}", g, F.SUIT)
        g = Geo().blob((1.6, y - 1.2 * sg, HIP_Z - 8.0), (6.0, 5.4, 9.0), p=2.8, taper=(0.75, 1.05))
        rig.part(f"thigh_{s}", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
        g = Geo().lathe([(0, -3.6), (5.6, -3.4), (6.0, 0), (5.6, 3.4), (0, 3.6)], (0, y, kz), (0, y + 1, kz), segs=18)
        rig.part(f"shin_{s}", g, F.GUNMETAL, finish="metal")
        g = Geo().capsule((0, y, kz), (0, y, ANK_REST), 3.6, 3.0)
        rig.part(f"shin_{s}", g, F.SUIT)
        g = Geo().capsule((2.6, y - 2.0 * sg, kz - 4.0), (2.2, y - 2.0 * sg, ANK_REST + 8.0), 2.2, 1.8)
        rig.part(f"shin_{s}", g, F.STEEL, finish="metal", outline=0.8)
        g = Geo().blob((-0.4, y, kz - 12.0), (5.6, 5.6, 12.5), p=2.8, taper=(0.8, 1.15))
        rig.part(f"shin_{s}", g, team=True)
        g = Geo().blob((-0.4, y - 5.4 * sg, kz - 7.0), (3.0, 0.8, 1.2), p=3.0)
        rig.part(f"shin_{s}", g, glow=F.MINT, outline=0)
        a = ANK_REST
        g = Geo().blob((4.0, y, a - 3.8), (11.5, 7.2, 3.6), p=3.0, taper=(1.0, 0.8))
        g.blob((-6.0, y, a - 3.4), (4.4, 4.6, 3.0), p=2.8)
        rig.part(f"foot_{s}", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
        g = Geo()
        for dy in (-4.6, 0.0, 4.6):
            g.lathe([(2.2, 0), (1.6, 2.4), (0, 4.6)], (14.0, y + dy, a - 5.0), (18.6, y + dy, a - 5.8), segs=10)
        rig.part(f"foot_{s}", g, F.GUNMETAL, finish="metal", outline=0.8)
        g = Geo().sphere((0, y, a), 3.6, cuts=4)
        rig.part(f"foot_{s}", g, F.GUNMETAL, finish="metal")
    rig.track("_foot", "foot_r", (4.0, LEG_Y["r"], ANK_REST - 7.0))
    rig.track("_foot_l", "foot_l", (4.0, LEG_Y["l"], ANK_REST - 7.0))

    # far arm (behind the hull): a smaller claw
    rig.joint("arm_l", "hull", SH_L)
    rig.joint("fore_l", "arm_l", (SH_L[0], SH_L[1], SH_L[2] - UP_L))
    x, y, z = SH_L
    g = Geo().sphere((x, y, z), 6.4, cuts=4)
    rig.part("arm_l", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().capsule((x, y, z), (x, y, z - UP_L), 3.6)
    rig.part("arm_l", g, F.SUIT)
    g = Geo().capsule((x, y, z - UP_L), (x, y, z - UP_L - 13.0), 3.4, 3.0)
    g.lathe([(2.2, 0), (1.5, 4.4), (0, 7.6)], (x + 2.0, y, z - UP_L - 13.0), (x + 5.4, y, z - UP_L - 19.6), segs=10)
    g.lathe([(2.2, 0), (1.5, 4.4), (0, 7.6)], (x - 2.0, y, z - UP_L - 13.0), (x - 4.4, y, z - UP_L - 20.0), segs=10)
    rig.part("fore_l", g, F.GUNMETAL, finish="metal")

    # hull: charcoal belly with hazard chevrons, white shell, team chest band with a hex, roof stripe
    g = Geo().blob((0, 0, 60.0), (17.0, 15.0, 9.0), p=2.6)
    rig.part("hull", g, F.SUIT)
    belly = Geo().blob((0.5, 0, 60.0), (17.4, 15.4, 9.4), p=2.6)
    bf = FC.Face(rig, "hull", [belly], yaw_deg=YAW_DEG)
    g = KI.stripes(bf, Geo(), K.scr(bf, (4.0, -14.0, 57.5)), 16.0, 3.4, n=5, slant=0.7)
    rig.part("hull", g, HAZARD, highlight=False, outline=0)
    g = Geo().blob((0, 0, 76.0), (25.0, 20.0, 17.0), p=3.0, taper=(0.9, 1.0))
    rig.part("hull", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    band = Geo().blob((0.5, 0, 76.4), (25.6, 20.6, 17.6), p=3.0, taper=(0.9, 1.0))
    band.clip((0, 0, 67.5), (0, 0, -1)).clip((0, 0, 82.5), (0, 0, 1))
    hf = FC.Face(rig, "hull", [band], yaw_deg=YAW_DEG)
    g = KF.hexmark(hf, Geo(), K.scr(hf, (-6.0, -19.5, 75.0)), s=1.25, w=1.3)
    rig.part("hull", g, KF.HEX_PALE, highlight=False, outline=0)
    band.blob((-4.0, -20.4, 64.0), (12.0, 2.0, 3.6), p=3.2)   # skirt plate
    rig.part("hull", band, team=True)
    g = Geo().blob((-3.0, 0, 92.4), (15.0, 3.4, 2.2), p=3.0)
    rig.part("hull", g, team=True, outline=0.7)
    KF.rivets(rig, "hull", [(x_, -19.4 + 0.02 * x_, 85.4) for x_ in (-16.0, -9.0, -2.0, 5.0)], r=1.0)
    visor = Geo().blob((20.2, -2.0, 77.0), (6.0, 16.0, 5.6), p=3.4, rot=(0, -10, 0))
    KF.visor_face(rig, "hull", [visor], (19.0, 77.4), eye_dx=(0.0, 5.4), eye_rx=2.2, eye_rz=3.0,
                  yaw_deg=YAW_DEG)
    rig.part("hull", visor, F.VISOR_DARK, finish="gloss", outline_hex=F.SUIT)
    g = Geo()
    for z in (66.0, 69.5):
        g.blob((-6.0, -20.8, z), (9.0, 0.8, 0.9), p=3.0)
    rig.part("hull", g, glow=F.MAGENTA, outline=0)
    g = Geo().blob((-22.0, 0, 80.0), (6.0, 12.0, 9.0), p=3.4)   # engine pack
    rig.part("hull", g, F.SUIT, finish="gloss")
    g = Geo()
    for y in (-6.0, 0.0, 6.0):
        g.capsule((-28.2, y, 76.0), (-28.2, y, 85.0), 1.5)
    rig.part("hull", g, glow=F.MINT, outline=0.8, outline_hex=F.SUIT)
    rig.joint("flare", "hull", (-30.0, 0, 80.0), hidden=True)     # vents flaring on the slam
    g = Geo()
    for y in (-6.0, 0.0, 6.0):
        g.capsule((-31.0, y - 1.0, 74.0), (-31.0, y - 1.0, 87.0), 2.6, segs=10, rings=3)
    rig.part("flare", g, glow=F.MINT_CORE, outline=1.0, outline_hex=F.MINT)
    F.puff(rig, "hull", (-34.0, -4.0, 90.0), size=1.6, name="steam_back", spread=1.4)
    # antenna and team pennant (the antenna pops off in the death)
    rig.joint("antenna", "hull", ANT)
    g = Geo().capsule(ANT, (-16.0, 8.0, 112.0), 1.1)
    rig.part("antenna", g, F.GUNMETAL, outline=0.8)
    g = Geo().sphere((-16.0, 8.0, 112.5), 1.9, cuts=3)
    rig.part("antenna", g, glow=F.MAGENTA, outline=0.8, outline_hex=F.MAGENTA)
    rig.secondary("pennant", "antenna", (-15.6, 8.0, 109.0), (-34.0, 8.0, 104.0), max_deg=20, gain=1.3)
    g = Geo().slab([(-15.6, 110.0), (-36.0, 106.5), (-15.4, 100.0)], 8.0, 1.6)
    rig.part("pennant", g, team=True, outline=0.8)
    # a side panel that pops open when hit
    rig.joint("panel", "hull", (-10.0, -20.0, 74.0))
    g = Geo().blob((-10.0, -20.6, 74.0), (5.4, 1.2, 4.0), p=3.4)
    rig.part("panel", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    F.sparks(rig, "hull", (26.0, -12.0, 70.0), size=1.4, name="hit_spark", rays=6, seed=5)

    # hose from the hull to the ram forearm (follow-through)
    rig.secondary("hose", "hull", (-2.0, -22.0, 70.0), (4.0, -27.0, 58.0), max_deg=16, gain=1.2)
    g = Geo()
    pts = [(-2.0, -21.5, 70.0), (-2.0, -25.0, 63.0), (2.0, -27.5, 58.0)]
    for a_, b_ in zip(pts, pts[1:]):
        g.capsule(a_, b_, 1.5, segs=8, rings=2)
    rig.part("hose", g, F.GUNMETAL, outline=0.6)

    # near arm: the piston ram with a hammer fist (telescoping `ram` joint in the forearm)
    rig.joint("arm_r", "hull", SH_R)
    rig.joint("fore_r", "arm_r", ELBOW_R)
    rig.joint("ram", "fore_r", (SH_R[0], SH_R[1], SH_R[2] - UP_L - FORE_L))
    x, y, z = SH_R
    g = Geo().blob((x, y - 1.0, z + 1.0), (9.6, 8.0, 8.4), p=2.6)
    rig.part("arm_r", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().blob((x, y - 1.4, z + 1.0), (10.0, 8.4, 8.8), p=2.6)
    g.clip((x, y, z + 3.5), (0, 0, 1)).clip((x, y, z - 2.5), (0, 0, -1))
    rig.part("arm_r", g, team=True, outline=0.7)
    g = Geo().blob((x + 2.0, y - 9.0, z + 1.0), (4.6, 0.8, 1.0), p=3.0)
    rig.part("arm_r", g, glow=F.MINT, outline=0)
    g = Geo().capsule((x, y, z), (x, y, z - UP_L), 4.6, 4.2)
    rig.part("arm_r", g, F.SUIT)
    _ram_parts(rig, "fore_r", "ram")
    rig.track("fist", "ram", FIST)
    F.sparks(rig, "ram", (x, y - 3.0, z - UP_L - FORE_L - 15.0), size=2.2, name="sparks", rays=8, seed=1)
    F.puff(rig, "fore_r", (x - 5.0, y - 2.0, z - UP_L - 4.0), size=1.4, name="steam", spread=1.3)

    # loose copies for the death: the ram forearm (drops off at the elbow) and the antenna
    rig.joint("arm_loose", "root", ELBOW_R, hidden=True)
    _ram_parts(rig, "arm_loose", "arm_loose")
    rig.joint("ant_loose", "root", ANT, hidden=True)
    g = Geo().capsule(ANT, (-16.0, 8.0, 112.0), 1.1)
    rig.part("ant_loose", g, F.GUNMETAL, outline=0.8)
    g = Geo().sphere((-16.0, 8.0, 112.5), 1.9, cuts=3)
    rig.part("ant_loose", g, glow=F.MAGENTA, outline=0.8, outline_hex=F.MAGENTA)
    g = Geo().slab([(-15.6, 110.0), (-33.0, 106.5), (-15.4, 100.0)], 8.0, 1.6)
    rig.part("ant_loose", g, team=True, outline=0.8)
    F.puff(rig, "root", (0.0, -10.0, 30.0), size=3.0, name="smoke", color="#B9BEC6", spread=1.6)
    _detail(rig)
    if getattr(rig, "skin", None) == "kaiju_walker":
        _kaiju(rig)
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _kaiju(rig):
    """Kaiju Walker: two rows of dorsal spikes standing up from the dome on either side of the team roof stripe (the
    near row taller; they stand clear of the dome's silhouette), bone brow horns over the visor, and a lower jaw
    with four teeth jutting out under the hull's front (the snout reads in profile at game scale)."""
    g = Geo()
    rows = ((-8.0, ((13.0, 6.0, 2.5), (5.0, 8.5, 3.0), (-3.0, 9.5, 3.2), (-11.0, 8.5, 3.0), (-18.0, 6.0, 2.5))),
            (8.0, ((9.0, 6.5, 2.6), (1.0, 7.5, 2.8), (-7.0, 7.0, 2.7))))       # (clear of the antenna at x -15)
    lean = math.radians(18.0)
    for y, spikes in rows:
        for x, h, r in spikes:
            k = max(0.0, 1.0 - abs(x / 25.0) ** 3 - abs(y / 20.0) ** 3)
            base = (x, y, 76.0 + 17.0 * k ** (1.0 / 3.0) - 1.4)          # sunk into the dome's surface
            g.lathe([(r, 0.0), (r * 0.55, h * 0.5), (0.0, h)], base,
                    (base[0] - math.sin(lean), y, base[2] + math.cos(lean)), segs=10)
    rig.part("hull", g, DORSAL, finish="gloss", outline_hex=F.SUIT)
    g = Geo()
    a = math.radians(35.0)
    for y in (-6.5, 5.5):
        base = (19.0, y, 88.2)
        g.lathe([(2.3, 0.0), (1.2, 3.2), (0.0, 6.0)], base, (base[0] + math.sin(a), y, base[2] + math.cos(a)), segs=10)
    rig.part("hull", g, BONE, finish="gloss", outline_hex=F.SUIT)
    g = Geo().blob((23.5, -1.0, 64.0), (8.5, 12.5, 3.2), p=2.6)
    rig.part("hull", g, FW.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo()
    for x, y, z in ((19.0, -7.5, 66.4), (23.0, -8.0, 66.8), (27.0, -7.5, 66.4), (30.0, -6.0, 65.4)):
        g.lathe([(1.35, 0.0), (0.7, 1.8), (0.0, 3.4)], (x, y, z - 0.8), (x, y, z + 0.2), segs=8)
    rig.part("hull", g, BONE, finish="gloss", outline=0.5, outline_hex=F.SUIT)


def _armor_col():
    """The colour of the attack smears: the plates' (the overlays take no skin palette)."""
    return PLATE if getattr(RIG, "skin", None) == "kaiju_walker" else FW.ARMOR


def _detail(rig):
    """W4: the detail standard on the hull, the shoulder and the legs (char space; decals cast at the unit's yaw):
    the dome's plates (two seams over the top, a brow seam over the visor) with chipped edges, the team band split
    into plates with a team-dark lower rim, the shoulder's seam and wear, seams round the thigh shells, team-dark
    grooves on the shin guards and seams round the feet."""
    shell = Geo().blob((0, 0, 76.0), (25.0, 20.0, 17.0), p=3.0, taper=(0.9, 1.0))
    sf = FC.Face(rig, "hull", [shell], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "hull", sf, [[FW.sc(sf, xx, zz, yy) for yy, zz in ((-18.6, 83.2), (-16.4, 88.0), (-11.5, 91.6))]
                                     for xx in (-14.0, 12.0)] +
                   [[FW.sc(sf, 17.0, 86.2, -13.0), FW.sc(sf, 20.6, 86.6, -4.0), FW.sc(sf, 20.6, 86.6, 6.0)]], w=0.9)
    FW.wear(rig, "hull", sf, [(*FW.sc(sf, -21.0, 88.4, -13.6), 1.4, 0.7), (*FW.sc(sf, -6.0, 89.6, -16.0), 1.2, 0.6),
                              (*FW.sc(sf, 17.0, 89.0, -13.4), 1.3, 0.6), (*FW.sc(sf, 23.2, 84.6, -6.0), 1.0, 0.6)])
    band = Geo().blob((0.5, 0, 76.4), (25.6, 20.6, 17.6), p=3.0, taper=(0.9, 1.0))
    bf = FC.Face(rig, "hull", [band], yaw_deg=YAW_DEG)
    FW.folds(rig, "hull", bf, [[FW.sc(bf, -17.0, zz, -20.4) for zz in (81.8, 75.0, 68.4)]], w=0.9, team=True)
    FW.folds(rig, "hull", bf, [[FW.sc(bf, xx, 68.7, -19.6) for xx in (-19.0, -12.0, -5.0, 2.0, 9.0, 16.0, 19.0)]],
             w=0.8, team=True)
    # the ram arm's shoulder: a seam over its white dome, chipped edges
    x, y, z = SH_R
    sh = FC.Face(rig, "arm_r", [Geo().blob((x, y - 1.0, z + 1.0), (9.6, 8.0, 8.4), p=2.6)], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "arm_r", sh, [[FW.sc(sh, x, z + 3.8, y - 7.6), FW.sc(sh, x, z + 6.8, y - 5.6),
                                       FW.sc(sh, x, z + 8.6, y - 2.0)]], w=0.8)
    FW.wear(rig, "arm_r", sh, [(*FW.sc(sh, x + 6.6, z + 5.2, y - 5.6), 1.2, 0.6),
                               (*FW.sc(sh, x - 5.6, z + 6.4, y - 5.0), 1.0, 0.6)])
    # the legs
    for s in ("r", "l"):
        yy = LEG_Y[s]
        sg = 1 if s == "r" else -1
        kz = HIP_Z - THIGH
        FW.band(rig, f"thigh_{s}", (1.6, yy - 1.2 * sg, HIP_Z - 8.0), (6.0, 5.4, 9.0), 2.8, HIP_Z - 4.4, HIP_Z - 3.7,
                fill=FW.LINE_ON_WHITE, taper=(0.75, 1.05))
        for z0 in (kz - 3.4, kz - 19.2):
            FW.band(rig, f"shin_{s}", (-0.4, yy, kz - 12.0), (5.6, 5.6, 12.5), 2.8, z0, z0 + 0.7, team=True,
                    taper=(0.8, 1.15))
        a = ANK_REST
        FW.band(rig, f"foot_{s}", (4.0, yy, a - 3.8), (11.5, 7.2, 3.6), 3.0, a - 2.0, a - 1.4, fill=FW.LINE_ON_WHITE,
                taper=(1.0, 0.8))
    tf = FC.Face(rig, "thigh_r", [Geo().blob((1.6, LEG_Y["r"] - 1.2, HIP_Z - 8.0), (6.0, 5.4, 9.0), p=2.8,
                                             taper=(0.75, 1.05))], yaw_deg=YAW_DEG)
    FW.wear(rig, "thigh_r", tf, [(*FW.sc(tf, 6.0, HIP_Z - 14.0, LEG_Y["r"] - 5.6), 1.2, 0.6)])
    of = FC.Face(rig, "foot_r", [Geo().blob((4.0, LEG_Y["r"], ANK_REST - 3.8), (11.5, 7.2, 3.6), p=3.0,
                                            taper=(1.0, 0.8))], yaw_deg=YAW_DEG)
    FW.wear(rig, "foot_r", of, [(*FW.sc(of, 13.0, ANK_REST - 2.6, LEG_Y["r"] - 5.0), 1.3, 0.6)])


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the hull's flank; the hardlight vane on top of the hull as its finial; the hardlight ribbons from the
    back of the hull"""
    rig.mark_spot_at("token", "hull", 8.0, 62.0, 12.0, 4, "stripe")
    rig.mark_spot("crest", "hull", (2.0, -2.0, 92.0), 20.5, 7, "vane")
    rig.mark_spot_at("motion", "hull", -27.0, 80.0, 20.0, 10, "hardlight", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, mech: dents and scratches, steam and sparks; never on the visor):
    the team band behind the ram arm, the white dome, the fist's team side plate, the near shin guard, the near thigh
    shell; steam from the engine pack and sparks at the near knee."""
    # (screen positions, spotdebug.py: the band between the pop panel and the dome, the fist's team side plate
    # between its studs and its seam)
    rig.damage_spot_at("band", "hull", -19.5, 74.5, 5.0, "metal", team=True)
    rig.damage_spot_at("dome", "hull", -14.0, 83.5, 5.5, "metal", fill=FW.ARMOR)
    rig.damage_spot_at("fist", "ram", -7.0, 30.5, 5.0, "metal", team=True)
    rig.damage_spot_at("shin", "shin_r", -6.5, 4.0, 5.0, "metal", team=True)
    rig.damage_spot_at("thigh", "thigh_r", -3.5, 35.0, 5.0, "metal", fill=FW.ARMOR)
    rig.damage_spot("steam", "hull", (-29.0, -4.0, 86.0), 5.0, "steam", kind="emit", normal=(-0.6, 0, 0.8))
    rig.damage_spot("knee", "shin_r", (0.0, LEG_Y["r"] - 3.8, HIP_Z - THIGH), 4.0, "spark", kind="emit",
                    normal=(0, -1, 0))


# -- poses -----------------------------------------------------------------------------------
def legs(foot_r, foot_l, hips=(0.0, 0.0)):
    """Feet (x, lift) targets in character space for both legs, given the hips offset."""
    pose = {}
    for s, (fx_, lift) in (("r", foot_r), ("l", foot_l)):
        tgt = (fx_ - hips[0], ANKLE_H + lift - hips[1])
        pose.update(F.leg_ik(s, (0.0, HIP_Z), tgt, THIGH, SHIN, knee_fwd=False))
    pose["hips"] = {"x": hips[0], "z": hips[1]}
    return pose


def arms(ra, rf, la=-100.0, lf=-60.0, ram=0.0):
    """Ram arm (upper, fore directions, ram extension) and claw arm."""
    return merge(F.arm("r", ra, rf), F.arm("l", la, lf), {"ram": {"z": -ram}})


REST_ARMS = arms(-100, -25, -85, -25)
CROUCH = 8.0    # the hips are lifted this far above their modelled height


def _stand(bob=0.0, dx=0.0, spread=0.0):
    return legs((STANCE_X["r"] + spread, 0.0), (STANCE_X["l"] - spread, 0.0), (dx, CROUCH + bob))


def _idle(f):
    # item 57 C4 (idle.large on moves.IDLE_V3_KEYS): the hull sinks and rises on its pistons in two slow, uneven
    # strokes, the arms swinging a beat late; on the second stroke the antenna twitches (keys 3-4) and the back vents
    # puff (key 4)
    c = -M.IDLE_V3_KEYS[f][0]
    lag = -M.IDLE_V3_KEYS[(f - 1) % 6][0]
    pose = merge(_stand(1.3 * c), REST_ARMS, {
        "hull": {"r": 1.2 * c, "z": 0.4 * lag},
        "arm_r": {"r": 3.0 * lag}, "arm_l": {"r": 2.5 * lag},
        "antenna": {"r": [0, 0, 0, -6, 5, 0][f]},
    })
    if f == 4:
        pose["steam_back"] = {"show": True, "s": 0.7}
    if f == 1:
        pose = merge(pose, KF.glyph("g_blink"))
    return pose


# -- walk (ANIM_SPEC G7): ground speed 50 x 1.25 = 62.5 lu/s, 10 frames in 1000 ms ---------------
SPEED = 62.5
WALK_N = 10
LEGS_G = {s: GK.Leg(f"thigh_{s}", f"shin_{s}", (0.0, LEG_Y[s], ANK_REST), foot=f"foot_{s}", bend=-1.0,
                    toe=(15.0, LEG_Y[s], ANK_REST - 7.0), heel=(-10.0, LEG_Y[s], ANK_REST - 7.0))
          for s in ("r", "l")}
GAIT = GK.Gait(WALK_N, 1000, SPEED, GK.biped_feet(LEGS_G["l"], LEGS_G["r"], x_mid=0.0, ground=ANKLE_H), 0.55,
               yaw_deg=YAW_DEG, lift=12.0, kick=2.0, reach=1.5, toe_off=8.0, heel_strike=4.0, lift_peak=0.45,
               early_lift=2.5)
# hips per frame of each half cycle: CONTACT (hard, with the jolt), DOWN (deep), PASSING, UP, pre-contact
W_BOB = [-2.0, -5.0, -2.0, 0.8, 0.4]
W_LAG = [0.4, -2.0, -5.0, -2.0, 0.8]


def _walk(f, report=None):
    h = f % 5
    bob, lag = W_BOB[h], W_LAG[h]
    p = 2 * math.pi * f / WALK_N
    pose = merge(REST_ARMS, {
        "hips": {"z": CROUCH + bob},
        "hull": dict(r=-3.5 + 1.6 * math.cos(2 * p) - (1.6 if h == 0 else 0.0), rz=4.0 * math.sin(p),
                     z=-0.35 * lag),
        "arm_r": {"r": -10 * math.cos(p - 0.8) + 1.0 * lag}, "fore_r": {"r": 5 * math.cos(p - 0.8)},
        "ram": {"z": 1.2 * max(0.0, -lag)},
        "arm_l": {"r": 9 * math.cos(p - 0.8)}, "fore_l": {"r": -5 * math.cos(p - 0.8)},
        "antenna": {"r": 2.5 * lag},
        "steam_back": {"show": h in (0, 1), "s": [0.55, 0.8, 1, 1, 1][h], "z": [0, 2.5, 0, 0, 0][h]},
        "foot_r": {"sz": 0.86 if f == 0 else 1.0}, "foot_l": {"sz": 0.86 if f == 5 else 1.0},
    })
    if h == 0:
        pose = merge(pose, {"eyes": {"sz": 0.7}})      # the visor eyes squint on the contact
    return GK.solve(RIG, pose, GAIT.targets(f), report=report)


# -- attack: twin-fist hammer (heavy timing: impact on pose 6 at 570 of 1230 ms) ----------------
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 0]
#      shift  dip  coil  HOLD  smear smear SLAM shock follow recover
RA = [-104, -125, 60, 100, 50, 8, -28, -26, -40, -80]
RF = [-30, -70, 105, 150, 70, 0, -40, -38, -30, -40]
LA = [-88, -110, 68, 96, 46, 4, -32, -30, -44, -82]
LF = [-30, -70, 110, 150, 66, -6, -46, -44, -34, -40]
RAM = [0, 0, 0, 0, 6, 12, 22, 20, 10, 2]
BOB = [-1.0, -4.5, 1.5, 4.0, 1.0, -3.0, -11.0, -9.0, -5.0, -1.5]
DX = [-1.0, -2.5, -3.5, -4.5, 0.0, 3.0, 6.0, 5.5, 3.5, 1.0]
HULL_R = [2.0, 5.0, 12.0, 16.0, 2.0, -10.0, -20.0, -18.0, -10.0, -3.0]
SPREAD = [0, 1.0, 1.5, 2.0, 2.0, 3.0, 5.0, 5.0, 3.0, 1.0]
EYES = ["eyes", "g_angry", "g_angry", "g_angry", "g_squint", "g_squint", "g_squint", "g_angry", "g_angry", "eyes"]


def _attack_pose(f):
    pose = merge(_stand(BOB[f], DX[f], SPREAD[f]),
                 arms(RA[f], RF[f], LA[f], LF[f], RAM[f]), {
        "hull": {"r": HULL_R[f]},
        "antenna": {"r": [0, 3, -4, -8, 6, 10, 14, -6, 4, 0][f]},
        "flare": {"show": f in (6, 7)},
        "steam": {"show": f in (7, 8), "s": 1.3 if f == 8 else 1.0, "z": 3.0 if f == 8 else 0.0},
        "steam_back": {"show": f in (7, 8), "s": 1.3 if f == 8 else 1.0, "z": 4.0 if f == 8 else 0.0},
    })
    if f in (4, 5):
        pose["ram"]["sz"] = 1.15
    return merge(pose, KF.glyph(EYES[f]))


def _attack_clip():
    swing = {"kind": "arc", "joint": "ram", "inner": (FIST[0], FIST[1], FIST[2] + 8.0), "outer": FIST_BOT,
             "color": _armor_col(), "white": 0.15, "taper": 0.2, "lines": 3, "t0": 0.0, "t1": 0.95}
    ov = {
        # W4: two-tone arcs (one flat light crescent held the smear frames' micro down)
        4: FW.smear_two_tone(dict(swing, **{"from": 3}), band=0.55),
        5: FW.smear_two_tone(dict(swing, **{"from": 4}), band=0.55),
        6: FW.smear_two_tone(dict(swing, **{"from": 5, "t0": 0.3, "lines": 2}), band=0.55) + [
            {"kind": "burst", "joint": "ram", "point": FIST_BOT, "r0_lu": 10.0, "r1_lu": 20.0, "n": 7,
             "a0": 10.0, "arc": 160.0},
            {"kind": "dust", "ground": (24.0, 0.0), "size_lu": 7.0, "puffs": 3, "seed": 11, "spread": 1.0, "dir": -1.0},
            {"kind": "dust", "ground": (62.0, 0.0), "size_lu": 7.0, "puffs": 3, "seed": 14, "spread": 1.0, "dir": 1.0},
            {"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 12, "spread": 1.0}],
        7: [{"kind": "dust", "ground": (20.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 13, "spread": 1.2, "dir": -1.0},
            {"kind": "dust", "ground": (68.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 15, "spread": 1.2, "dir": 1.0},
            {"kind": "rings", "joint": "ram", "point": FIST_BOT, "radii_lu": (12.0, 18.0), "a0": 20.0, "a1": 160.0}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=ov)


# -- attack B: straight piston punch (heavy timing, A's sequence; impact on frame 6) --------------
# frames: 0 = A shift, 1 turn, 2 cock, 3 HOLD (twisted back, the ram cocked at its shoulder, the claw
# aimed forward), 4-5 smears (the punch), 6 IMPACT (the piston fired out level), 7 shock, 8 follow,
# 9 = A recover
#        turn  cock  HOLD  coil  smear smear IMP  shock follow
B_RA = [-125, 195, 178, 215, -12, -6, -8, -30]
B_RF = [-60, 172, 180, 360, -6, -2, -4, -22]
B_RAM = [0, -2, -4, 8, 18, 24, 22, 8]
B_HR = [2, 6, 9, -4, -10, -12, -10, -4]
B_RZ = [2, 4, 6, 2, -6, -8, -6, -2]
B_DX = [-1.5, -3.5, -5.0, 1.0, 5.0, 7.0, 6.5, 3.0]
B_BOB = [-1.5, -3.0, -4.0, -2.0, -5.0, -7.0, -6.0, -2.5]
B_LA = [-60, -40, -28, -60, -92, -100, -98, -88]
B_LF = [-30, -12, -4, -40, -66, -72, -70, -56]
B_SPREAD = [0.5, 1.5, 2.5, 3.0, 4.0, 5.0, 5.0, 2.5]
B_EYES = ["g_angry", "g_angry", "g_angry", "g_squint", "g_squint", "g_squint", "g_angry", "eyes"]


def _b_pose(i):
    if i in (0, 9):
        return _attack_pose(i)
    k = i - 1
    pose = merge(_stand(B_BOB[k], B_DX[k], B_SPREAD[k]), arms(B_RA[k], B_RF[k], B_LA[k], B_LF[k], B_RAM[k]), {
        "hull": {"r": B_HR[k], "rz": B_RZ[k]},
        "antenna": {"r": [2, 4, 6, -6, -10, -12, 8, 2][k]},
        "sparks": {"show": k == 5},
        "flare": {"show": k in (5, 6)},
        "steam": {"show": k in (2, 6, 7), "s": [1, 1, 0.7, 1, 1, 1, 1.1, 1.3][k], "z": [0, 0, 0, 0, 0, 0, 2, 4][k]},
        "steam_back": {"show": k in (6, 7), "s": 1.1 if k == 7 else 1.0, "z": 3.0 if k == 7 else 0.0},
    })
    if k in (3, 4):
        pose["ram"]["sz"] = 1.15
    return merge(pose, KF.glyph(B_EYES[k]))


# -- attack C: low backhand sweep ---------------------------------------------------------------
# frames: 0 = A shift, 1 dip, 2 crouch, 3 HOLD (a deep crouch, nose down, the ram swung back low behind
# its legs), 4-5 smears (the low sweep), 6 IMPACT (the ram swept forward low and flat), 7 shock,
# 8 follow, 9 = A recover
C_RA = [-110, -130, -150, -156, -120, -72, -62, -80]
C_RF = [-100, -130, -158, -165, -90, -32, -22, -40]
C_RAM = [0, 0, 0, 0, 8, 14, 12, 4]
C_HR = [-2, -6, -10, -12, -14, -16, -14, -6]
C_RZ = [-4, -8, -12, -14, 0, 12, 10, 4]
C_DX = [-1.0, -2.0, -3.0, -3.5, 1.0, 5.0, 5.0, 2.5]
C_BOB = [-3.0, -6.0, -9.0, -10.0, -9.0, -8.0, -7.0, -3.0]
C_LA = [-60, -40, -20, -10, -50, -80, -78, -75]
C_LF = [-30, -10, 0, 10, -30, -50, -48, -40]
C_SPREAD = [1.0, 2.0, 3.5, 4.0, 4.0, 5.0, 5.0, 2.0]
C_EYES = ["g_angry", "g_angry", "g_angry", "g_angry", "g_squint", "g_squint", "g_angry", "eyes"]


def _c_pose(i):
    if i in (0, 9):
        return _attack_pose(i)
    k = i - 1
    pose = merge(_stand(C_BOB[k], C_DX[k], C_SPREAD[k]), arms(C_RA[k], C_RF[k], C_LA[k], C_LF[k], C_RAM[k]), {
        "hull": {"r": C_HR[k], "rz": C_RZ[k]},
        "antenna": {"r": [2, 4, 8, 10, -6, -10, 6, 2][k]},
        "sparks": {"show": k == 5},
        "flare": {"show": k in (5, 6)},
        "steam": {"show": k in (6, 7), "s": 1.1, "z": 2.0 if k == 7 else 0.0},
        "steam_back": {"show": k in (2, 6), "s": 0.9},
    })
    if k in (3, 4):
        pose["ram"]["sz"] = 1.12
    return merge(pose, KF.glyph(C_EYES[k]))


def _variant(name, pose_fn, dust, streak=False):
    swing = {"kind": "arc", "joint": "ram", "inner": (FIST[0], FIST[1], FIST[2] + 8.0), "outer": FIST_BOT,
             "color": _armor_col(), "white": 0.15, "taper": 0.2, "lines": 3, "t0": 0.0, "t1": 0.95}
    if streak:
        swing = {"kind": "streak", "joint": "ram", "point": FIST, "color": _armor_col(), "width_lu": 14.0,
                 "white": 0.2, "t0": 0.0, "t1": 0.95}
    def sm(spec):
        return [spec] if streak else FW.smear_two_tone(spec, band=0.55)
    ov = {
        4: sm(dict(swing, **{"from": 3})),
        5: sm(dict(swing, **{"from": 4})),
        6: sm(dict(swing, **{"from": 5, "t0": 0.3, "lines": 2})) + [
            {"kind": "burst", "joint": "ram", "point": FIST_BOT, "r0_lu": 10.0, "r1_lu": 20.0, "n": 7,
             "a0": -70.0, "arc": 140.0}] + dust,
        7: [{"kind": "rings", "joint": "ram", "point": FIST_BOT, "radii_lu": (12.0, 18.0), "a0": -60.0, "a1": 60.0}],
    }
    return M.clip(name, [pose_fn(i) for i in range(10)], M.HEAVY_MELEE_MS, impact=6, sequence=ATTACK_SEQ,
                  overlays=ov, reuse={0: ("attack", 0), 9: ("attack", 9)})


def _attack_b():
    return _variant("attack_b", _b_pose, [
        {"kind": "dust", "ground": (-14.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 101, "spread": 1.0,
         "dir": -1.0}], streak=True)


def _attack_c():
    return _variant("attack_c", _c_pose, [
        {"kind": "dust", "ground": (40.0, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 102, "spread": 1.4, "dir": 1.0},
        {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 103, "spread": 1.0}])


def _hit(k):
    # item 57 C3 heavy (moves.hit_beast_v2 timing): the blow lands a step late, a hard jolt with no squash; a hull
    # panel pops out and back, sparks on the front, the back vents cough
    def recoil(a, shake):
        return merge(_stand(-2.0 * max(a, 0)), REST_ARMS, {
            "hull": {"r": 6 * a, "rz": 2 * shake}, "arm_r": {"r": 14 * a}, "arm_l": {"r": 10 * a},
            "antenna": {"r": 14 * a},
            "panel": {"x": [-1.0, -2.5, -1.5, -0.5, 0, 0][k], "y": [-2.0, -4.5, -2.5, -1.0, 0, 0][k],
                      "r": [8, 22, 12, 4, 0, 0][k]},
            "hit_spark": {"show": k <= 1},
            "steam_back": {"show": k in (2, 3), "s": 0.8},
        })
    pose = M.hit_beast_v2(k, "heavy", {}, recoil)
    pose.pop("body", None)                     # no squash on steel
    g = "g_hurt" if k <= 2 else ("g_angry" if k == 3 else "eyes")
    return merge(pose, KF.glyph(g))


# die (item 57 C2/C7, the heavy.l table): the mech falls apart. 8 unique poses in 12 steps: 0 sputter (held); 1 the
# pistons sag; 2 the antenna pops off (held); 3 the ram arm drops off at the elbow; 4 CONTACT: the knees buckle and
# the hull slams down nose first (smoke, dust); 5 a bounce; 6-7 it slumps and smokes. The antenna and the arm fly one
# arc each and land on the ground (C7).
DIE_NAME = "heavy.l"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
#        sputter sag  pops  arm-off SLAM bounce slump settle
D_BOB = [-2.0, -8.0, -12.0, -18.0, -34.0, -31.0, -34.5, -35.0]
D_DX = [-2.0, -3.0, -2.0, 0.0, 6.0, 6.0, 6.0, 6.0]
D_HULL = [6.0, 2.0, -4.0, -12.0, -26.0, -21.0, -25.0, -27.0]
ANT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(2.0, 6.0), v0=(-40.0, 110.0), floor_z=-41.0, r0=-20.0,
                       spin_dps=-240.0, g=1500.0, bounce=0.2, lie_at=-90.0, lie_every=180.0)
ARM_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=3, start=(6.0, -8.0), v0=(50.0, 20.0), floor_z=-54.0, r0=56.0,
                       spin_dps=120.0, g=1500.0, bounce=0.0, lie_at=90.0, lie_every=180.0)


def _die(k):
    feet = legs((STANCE_X["r"] + [0, 2, 4, 6, 10, 10, 10, 10][k], 0.0), (STANCE_X["l"] - [0, 1, 2, 3, 5, 5, 5, 5][k], 0.0),
                (D_DX[k], CROUCH + D_BOB[k]))
    pose = merge(feet, arms(-100 + [8, 20, 30, 0, 0, 0, 0, 0][k], -25 + [0, 10, 20, 0, 0, 0, 0, 0][k],
                            -85 + [10, 25, 45, 60, 80, 76, 79, 80][k], -25 + [0, 5, 10, 15, 25, 25, 25, 25][k]), {
        "hull": {"r": D_HULL[k], "x": [0, 0.8, -0.8, 0, 0, 0, 0, 0][k]},
        "sparks": {"show": k in (0, 3)},
        "hit_spark": {"show": k in (0, 2)},
        "smoke": {"show": k >= 4, "s": [1, 1, 1, 1, 0.8, 1.0, 1.1, 1.25][k], "z": [0, 0, 0, 0, 0, 2, 4, 6][k]},
        "panel": {"x": -3.0 * min(1, k), "y": -5.0 * min(1, k), "r": 30 * min(1, k)},
    })
    if ANT_FALL[k] is not None:
        x, z, r = ANT_FALL[k]
        pose["antenna"] = {"hide": True}
        pose["ant_loose"] = {"show": True, "x": x, "z": z, "r": r}
    if ARM_FALL[k] is not None:
        x, z, r = ARM_FALL[k]
        pose["fore_r"] = {"hide": True}
        pose["arm_loose"] = {"show": True, "x": x, "z": z, "r": r}
    g = ["g_wide", "g_hurt", "g_spiral", "g_spiral", "eyes_x", "eyes_x", "eyes_x", "eyes_x"][k]
    return merge(pose, KF.glyph(g))


def _die_clip():
    ov = {4: [M.ground_dust(14.0, size_lu=18.0, seed=191, puffs=4, spread=2.2, soft=True)]}
    path = [dict(r=D_HULL[k]) for k in range(8)]
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=6.0, path=path, overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "walker"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(len(M.HIT_V2["heavy"]["amt"]))], "heavy", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
