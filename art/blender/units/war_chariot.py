"""War Chariot: Bronze Age heavy (A17.9), rider rig. Scythe Charge (first hit x2, knockback), ~110 lu.

Look (A17.12): a stocky chestnut horse (a deep chest, a tucked waist, round haunches, jointed
legs with knees, hocks, fetlock tufts and dark hooves, an arched neck with a dark mane, a
muzzle with a nostril) in a team breast collar and a team saddle cloth with a verdigris trim,
a team plume on the bridle, pulls a light two-wheeled chariot: a plum wickerwork car with a
big team side panel, sandstone rails and bronze studs, six-spoked wheels (a team spoke and a
rim stud mark the roll) with polished-bronze scythe blades on the hubs that spin with the
wheels, and a tall team swallowtail pennant on a pole at the back. The charioteer (face kit,
open-faced helmet with a team crest, linen cuirass) holds the reins in the far hand and a
bronze khopesh in the near hand.

Animation (cartoon kit v2; a viewer expects a war chariot to charge and slash as it passes):
  idle    item 57 C4 (idle.large): slow breaths and a weight shift; the horse tosses its head, then paws the dirt
  walk    walk v3 (ANIM_SPEC G4/G6): the horse trots at the ground speed with planted hooves
          (diagonal pairs, legs solved by IK), the car bounces a frame late, the 4-spoke wheels roll
          exactly 2 spoke spacings per cycle (no strobe), the driver posts and the pennant whips
  attack_b  REAR AND CHOP: the horse rears and strikes down with its forehooves while the driver
          chops overhead
  attack_c  FISHTAIL SWEEP: the car swings out sideways, then whips round so the scythed hubs
          sweep the ground (ring smears, sparks) and the khopesh slashes flat
  attack  DRIVE-BY SCYTHE CHARGE: the horse gathers on its haunches and the driver cocks the
          khopesh high behind his head (the held extreme), the horse lunges, the car fishtails
          (hull tilt), the scythed hubs whirl (ring smears) and the driver slashes down and
          through (two smear frames); impact with sparks off the scythes, dust from the
          wheels, the horse's head thrown forward
  hit     C3 heavy: the blow lands a step late; the car bounces on its axle, the driver ducks
  die     C12 vehicle table: the horse stumbles onto its knees, the car tips onto its side and the
          driver is thrown (X eyes)
  charge  (items 51/52, extras sheet) THE SCYTHE CHARGE AT THE GALLOP: the horse flat out with its head stretched,
          the car bouncing with dirt off the wheels, the driver leaning in with the khopesh raised (Momentum)
"""
import math

from ageborn_art import face as F
from ageborn_art import gait as GT
from ageborn_art import heads as H
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_bronze as B
from ageborn_art import rigs_gunpowder as G
from ageborn_art.anim import Clip, merge, pick, squash
from ageborn_art.colors import scale as C_scale
from ageborn_art.geometry import Geo

SLUG = "war_chariot"
# planted hooves: the runtime frame-locks the body like a rider's mount (ANIM_SPEC R2); the wheels turn
# exactly one frame's advance per frame, so they stay consistent with the lock
GAIT_NAME = "rider"
NAME = "War Chariot"
HEIGHT_LU = 110
YAW_DEG = -10.0
CANVAS = (470, 300)
FEET = (250, 276)
ANCHORS = {"head": (-10, 104), "hitCenter": (0, 42)}
NO_RETIME = True

# a buckskin (W0 milestone 7: the dark chestnut read as one dark mass at 1x): a light tan coat with the dark mane,
# tail and hooves, so the value steps coat 0.74, car wood 0.61, harness leather 0.36, mane 0.16 carry the horse's
# shape at a glance; saturation under the A11 colour rule (orange is a team hue)
COAT = "#BC9A76"          # value 0.74, saturation 0.37
COAT_DK = "#9E8064"       # value 0.62
COAT_LT = "#D4B694"       # value 0.83: the lit planes of shoulder, haunch and neck crest, and dapples
MANE = "#2A211D"
HOOF = "#4A4038"
MARK = "#E9E1D2"          # the white blaze and socks (markings of 3 lu and more)
MANE_LT = "#4A3B33"       # lighter strands in the mane and tail (two tones)

# the detail standard (art round W0, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.25        # the glossy coat and the bronze: the highlight share floor (0.06)
# the head (Track FACES, item 55 T-R2): the Bronze lean type (a long face, a long nose, narrowed lids) with his own
# short beard: the chariot's driver, grim (a standard build)
HEAD_TYPE = H.card("bronze", "lean", hair=None, beard=None, nose="long", nose_k=1.1, lid=0.36, mouth="grim",
                   tone="warm")
BUILD = "standard"
SKIN, HAIR = H.head_colors(HEAD_TYPE, B.SKIN, B.HAIR)
MATERIAL_KINDS = {COAT: "hide", COAT_DK: "hide", COAT_LT: "hide", MANE: "fur", MANE_LT: "fur", HOOF: "bone", MARK: "hide",
                  B.VERD: "cloth", B.LEATHER_DK: "leather", B.LEATHER: "leather", B.BRONZE_HI: "bronze",
                  B.BRONZE: "bronze", B.AGED: "bronze", B.WOOD_DK: "wood", B.WOOD: "wood", B.PLUM: "wood",
                  B.SAND: "wood", B.SAND_LT: "cloth", B.LINEN: "cloth", HAIR: "fur", SKIN: "skin", "team": "cloth"}
# Sun Chariot (DESIGN A5.8, epic): white horses, a pale gold car, sunburst wheels and sun discs; the same model
SUN = "#E0B65A"           # bright gold for the small sun accents (an accent kind: keeps its saturation)
SUN_LT = "#F2D892"
SKINS = {"sun_chariot": {
    # big metal (the helmet, the scythes, the wheels) in a pale gold under the colour rule's 0.38; only the
    # small sun discs keep the rich gold (SUN)
    "palette": {COAT: "#EFEAE0", COAT_DK: "#D8D0C1", COAT_LT: "#FAF7F0", MANE: "#E2CFA0", MANE_LT: "#F0E2BC", HOOF: "#7A654C",
                MARK: "#FBF7EE", B.PLUM: "#DDCB9A", B.SAND: "#F0E6CC", B.WOOD: "#D9C79A", B.WOOD_DK: "#B39A68",
                B.AGED: "#D2C08F", B.BRONZE: "#E3C88E", B.BRONZE_HI: "#F0DCA0", B.LEATHER_DK: "#5E4B3A",
                B.VERD: "#D9BE86", B.VERD_DK: "#BFA36E"},
    # a clean white coat (the hide blotches read as dirt on white); dirt stays on the lower legs
    "kinds": {SUN: "gold", SUN_LT: "gold", "#EFEAE0": "skin", "#D8D0C1": "skin", "#FBF7EE": "skin"}}}

HX = 26.0                    # the horse is this far ahead of the unit origin
AX = -32.0                   # the chariot axle
WHEEL_R = 15.0            # 4 spokes; 2 spoke spacings (180 deg, 47 lu of rim) per 576 ms walk cycle
FLOOR_Z = 20.0
DRIVER = (-30.0, 0.0, 18.0)  # pose offset of the driver's skeleton (feet on the car floor)
HR = (0.0, G.ARM_Y["r"], G.HAND_Z)
BLADE = 22.0


LEGS = {}


def _leg(rig, name, x, y, z_top, front):
    """A jointed leg: forearm to the knee (front) or gaskin back to the hock (hind), then the
    cannon to the fetlock (a dark tuft), a pastern and a dark hoof with a lighter sole."""
    rig.joint(name, "horse", (x, y, z_top))
    kx = x + (1.2 if front else -4.5)
    kz = 18.0 if front else 19.0
    rig.joint(f"{name}2", name, (kx, y, kz))
    fx_ = kx + (0.6 if front else 1.8)
    g = Geo().capsule((x, y, z_top), (kx, y, kz), 6.8 if not front else 6.0, 3.6)
    rig.part(name, g, COAT)
    g = Geo().blob((kx, y, kz), (3.8, 3.4, 3.4), p=2.2)                          # knee / hock
    g.capsule((kx, y, kz), (fx_, y, 6.2), 3.0, 2.7)
    rig.part(f"{name}2", g, COAT)
    g = Geo().capsule((fx_ + 0.1, y, 6.8), (kx * 0.35 + fx_ * 0.65, y, 11.6), 3.2, 3.3)   # a white sock
    rig.part(f"{name}2", g, MARK if y < 0 else C_scale(MARK, 0.86), outline=0.6)
    if getattr(rig, "skin", None) == "sun_chariot":       # dark leather bands: the white legs read on pale sand
        g = Geo().capsule((fx_ + 0.15, y, 7.4), (fx_ + 0.3, y, 9.6), 3.55, 3.55)
        rig.part(f"{name}2", g, B.LEATHER_DK, outline=0.6)
    g = Geo().blob((fx_ + 0.4, y, 5.6), (3.3, 3.1, 2.8), p=2.2)                 # fetlock tuft
    g.lathe([(2.4, 0), (0, 3.0)], (fx_ - 0.6, y, 5.0), (fx_ - 3.0, y, 3.4), segs=8)
    rig.part(f"{name}2", g, MANE, finish="hair", outline=0.8)
    g = Geo().blob((fx_ + 1.5, y, 2.2), (4.6, 4.0, 2.5), p=3.0, taper=(1.08, 0.82))
    rig.part(f"{name}2", g, HOOF)
    key = name[4:]
    LEGS[key] = GT.Leg(name, f"{name}2", (fx_ + 1.5, y, 0.6), bend=1.0 if front else -1.0)
    rig.track(f"_foot_{key}", f"{name}2", (fx_ + 1.5, y, 0.4))


def _horse(rig):
    rig.joint("horse", "unit", (HX, 0, 38))
    _leg(rig, "leg_fl", HX + 15, 6.0, 34, True)
    _leg(rig, "leg_bl", HX - 15, 6.0, 36, False)
    _leg(rig, "leg_fr", HX + 15, -6.0, 34, True)
    _leg(rig, "leg_br", HX - 15, -6.0, 36, False)
    # a deep chest, a tucked waist and round haunches (not a box)
    g = Geo().blob((HX, 0, 39.5), (21, 10.2, 9.6), p=2.3)
    g.blob((HX + 12.5, 0, 38.0), (11.5, 10.8, 12.8), p=2.3)                   # chest
    g.blob((HX - 12.5, 0, 40.5), (12.5, 11.0, 11.8), p=2.3)                   # haunch
    bf = F.Face(rig, "horse", [g])        # before rig.part: the part's mesh frees the geometry
    rig.part("horse", g, COAT, finish="gloss")
    # muscle planes as value steps: the lit tops of the shoulder and the haunch (thin shells on the surface), a
    # darker belly; dapples on the haunch and the shoulder (3-3.6 lu)
    g = Geo()
    for (x, z), (rx, rz), rot in (((HX + 17.5, 45.5), (6.4, 5.8), -20), ((HX - 19.0, 46.5), (7.4, 6.0), 15)):
        h = bf.hit(x, z)
        g.blob((h.x, h.y + 0.5, h.z), (rx, 1.4, rz), p=2.4, rot=(0, rot, 0))
    rig.part("horse", g, COAT_LT, finish="gloss", outline=0)
    g = Geo().blob((HX + 1.0, -3.5, 31.0), (16.0, 5.0, 2.2), p=2.6)
    rig.part("horse", g, COAT_DK, outline=0)
    g = Geo()
    for x, z, r in ((HX - 22.6, 41.4, 2.1), (HX - 17.4, 39.4, 1.9), (HX - 20.4, 35.4, 1.8), (HX - 24.8, 46.0, 1.8),
                    (HX - 16.4, 45.2, 1.7), (HX - 25.6, 36.8, 1.6), (HX + 19.8, 39.2, 1.9), (HX + 15.6, 36.0, 1.7),
                    (HX + 21.6, 43.8, 1.6)):
        bf.decal(g, bf.hit(x, z), F.ellipse(0, 0, r, r * 0.92, 12), 0.35)
    rig.part("horse", g, COAT_LT, outline=0, highlight=False)
    g = Geo().blob((HX - 1, 0, 46.5), (13.5, 11.6, 6.0), p=2.8)        # team saddle cloth over the back
    g.clip((0, 0, 40.0), (0, 0, -1))
    rig.part("horse", g, team=True, outline=0.8)
    g = Geo().blob((HX - 1, 0, 40.2), (14.0, 12.0, 1.1), p=3.2)        # verdigris trim on the cloth
    rig.part("horse", g, B.VERD, outline=0.5)
    # a team caparison panel hanging on the near flank, with a verdigris hem and bronze studs
    g = Geo().slab([(HX - 12, 45.0), (HX + 10, 45.0), (HX + 12, 36.0), (HX + 6, 33.0), (HX - 1, 35.5),
                    (HX - 8, 33.0), (HX - 14, 36.0)], -11.2, 1.4)
    rig.part("horse", g, team=True, outline=0.8)
    g = Geo()
    for (x0, z0), (x1, z1) in (((HX + 12, 36.0), (HX + 6, 33.0)), ((HX + 6, 33.0), (HX - 1, 35.5)),
                               ((HX - 1, 35.5), (HX - 8, 33.0)), ((HX - 8, 33.0), (HX - 14, 36.0))):
        g.capsule((x0, -12.2, z0), (x1, -12.2, z1), 0.9)
    rig.part("horse", g, B.VERD, outline=0.4)
    g = Geo().capsule((HX + 3, -10.8, 49.0), (HX + 3, -11.4, 33.0), 1.0)     # girth strap
    rig.part("horse", g, B.LEATHER_DK, outline=0.4)
    # a crupper strap from the cloth over the haunch to the tail, with bronze studs
    g = Geo().capsule((HX - 13.6, -10.4, 45.4), (HX - 20.6, -7.6, 45.8), 1.2)
    g.capsule((HX - 20.6, -7.6, 45.8), (HX - 23.4, -2.6, 45.4), 1.2)
    rig.part("horse", g, B.LEATHER_DK, outline=0.4)
    g = Geo()
    for x, y in ((HX - 15.8, -10.5), (HX - 19.4, -8.6)):
        g.sphere((x, y - 0.9, 46.0), 1.25, cuts=2)
    rig.part("horse", g, B.BRONZE_HI, finish=B.POLISH, outline=0.4)
    # a team-dark chevron band across the caparison (the team zone in two tones)
    g = Geo()
    for k in range(4):
        x0 = HX - 9.5 + 5.0 * k
        g.slab([(x0, 41.6), (x0 + 2.5, 39.0), (x0 + 5.0, 41.6), (x0 + 5.0, 43.4), (x0 + 2.5, 40.8), (x0, 43.4)],
               -12.05, 0.5)
    look.team_part(rig, "horse", g, outline=0)
    # neck, head (1.2x), mane, team breast collar
    rig.joint("neck", "horse", (HX + 19, 0, 46))
    rig.joint("hhead", "neck", (HX + 29, 0, 62), scale=1.2)
    g = Geo().capsule((HX + 18, 0, 43), (HX + 28, 0, 60), 8.6, 6.6)
    rig.part("neck", g, COAT)
    g = Geo()
    for i in range(6):
        t = i / 5
        g.blob((HX + 14 + 11 * t, 0, 53 + 13 * t), (4.6, 3.0, 4.6), p=2.2, rot=(0, -35, 0))
    g.blob((HX + 27, 0, 68.5), (3.4, 2.6, 4.2), p=2.2)                  # forelock tuft
    rig.part("neck", g, MANE, finish="hair")
    g = Geo()
    for i in (0, 1.5, 3, 4.5):                                           # lighter clumps (two tones, 3 lu)
        t = i / 5
        g.blob((HX + 14.0 + 11 * t, -2.8, 53.2 + 13 * t), (4.0, 1.1, 1.75), p=2.2, rot=(0, -40, 0))
    rig.part("neck", g, MANE_LT, finish="hair", outline=0)
    g = Geo().capsule((HX + 21.0, -7.4, 52.0), (HX + 26.5, -5.6, 60.4), 2.4, 1.8)      # the lit crest of the neck
    rig.part("neck", g, COAT_LT, finish="gloss", outline=0)
    g = Geo().capsule((HX + 17, -9.0, 48.0), (HX + 27, 0.0, 41.0), 3.3)          # team breast collar (6.6 lu)
    g.capsule((HX + 27, 0.0, 41.0), (HX + 17, 9.0, 48.0), 3.3)
    rig.part("neck", g, team=True, outline=0.8)
    g = Geo()
    for i in range(3):
        g.sphere((HX + 20 + 2.8 * i, -8.2 + 2.8 * i, 46.2 - 1.6 * i), 1.1, cuts=2)
    rig.part("neck", g, B.BRONZE_HI, finish=B.POLISH, outline=0.5)
    # harness plates: two bronze phalerae (4.6 lu) on the breast collar, a darker leather bib behind them
    g = Geo().blob((HX + 23.2, -9.4, 43.0), (4.4, 1.2, 5.2), p=2.4)
    rig.part("neck", g, B.LEATHER_DK, outline=0.5)
    g = Geo()
    for x, z in ((HX + 21.4, 45.6), (HX + 25.0, 40.6)):
        g.blob((x, -10.8, z), (2.3, 0.9, 2.3), p=2.0)
    rig.part("neck", g, B.BRONZE, finish=B.POLISH, outline=0.5)
    g = Geo().blob((HX + 35, 0, 59), (11.5, 6.0, 6.8), p=2.4, rot=(0, 40, 0))
    g.blob((HX + 42.4, 0, 51.6), (6.2, 5.6, 5.4), p=2.2)
    g.blob((HX + 33.0, 0, 55.2), (5.4, 5.8, 4.8), p=2.2)                      # cheek
    for y in (-3.2, 3.2):
        g.lathe([(2.0, 0), (1.5, 2.8), (0, 6.0)], (HX + 27.5, y, 66), (HX + 26.5, y * 1.3, 73), segs=10)
    hf = F.Face(rig, "hhead", [g])        # before rig.part: the part's mesh frees the geometry
    rig.part("hhead", g, COAT)
    g2 = Geo()
    hf.stroke(g2, hf.hit(HX + 37.8, 60.6), [(-4.6, 4.2), (0.2, 0.4), (5.6, -4.6)], 2.6, 0.35)   # the blaze
    rig.part("hhead", g2, MARK, outline=0, highlight=False)
    g = Geo().blob((HX + 31.8, -4.9, 61.8), (1.9, 1.3, 2.2))
    rig.part("hhead", g, B.EYE, highlight=False, outline=0.8)
    g = Geo().sphere((HX + 32.6, -5.9, 61.6), 1.2, cuts=3)
    g.blob((HX + 46.2, -3.6, 52.6), (1.5, 1.0, 1.1), p=2.2)                    # nostril
    g.capsule((HX + 41.0, -5.2, 48.6), (HX + 47.0, -3.6, 49.4), 0.55)          # lip line
    rig.part("hhead", g, B.PUPIL, outline=0)
    g = Geo().capsule((HX + 30.4, -5.6, 64.6), (HX + 33.6, -5.8, 63.8), 0.8)   # brow over the eye
    rig.part("hhead", g, COAT_DK, outline=0.3)
    g = Geo().capsule((HX + 28.0, -5.6, 64.0), (HX + 43.6, -5.0, 53.0), 1.15)   # bridle (2.3 lu)
    g.capsule((HX + 36.0, -5.8, 63.0), (HX + 33.0, -6.0, 52.0), 1.15)
    rig.part("hhead", g, B.LEATHER_DK, outline=0.4)
    g = Geo().blob((HX + 34.8, -6.9, 57.6), (1.9, 0.8, 1.9), p=2.0)           # cheek disc (3.8 lu)
    rig.part("hhead", g, B.BRONZE, finish=B.POLISH, outline=0.4)
    rig.secondary("hplume", "hhead", (HX + 27.0, 0, 70.0), (HX + 18.0, 0, 79.0), max_deg=14, gain=1.1)
    g = Geo()
    for x, z, r in ((HX + 27.0, 72.0, 2.6), (HX + 24.5, 75.0, 3.0), (HX + 21.5, 77.0, 2.8), (HX + 18.5, 77.6, 2.2)):
        g.blob((x, 0, z), (r * 1.1, r * 0.8, r), p=2.1)
    rig.part("hplume", g, team=True)
    if getattr(rig, "skin", None) == "sun_chariot":       # a sun disc crest on the brow, behind the plume
        _sun_disc(rig, "hhead", (HX + 29.6, 2.0, 71.0), 3.8)
    rig.secondary("tail", "horse", (HX - 23, 0, 45), (HX - 29, 0, 30), max_deg=15, gain=1.0)
    g = Geo().capsule((HX - 23, 0, 45), (HX - 28, 0, 39), 2.4, 2.8).capsule((HX - 28, 0, 39), (HX - 29, 0, 30), 2.8, 1.2)
    # three clumps that flare from the dock (audit 5.2: the tail in 3-5 clumps of at least 3 lu, two tones)
    for (x0, z0), (x1, z1), r in ((((HX - 27.0, 40.0), (HX - 31.6, 30.6), 1.9)), (((HX - 27.4, 38.0), (HX - 27.0, 27.6), 1.7)),
                                  (((HX - 26.0, 41.0), (HX - 33.0, 34.0), 1.6))):
        g.capsule((x0, -0.6, z0), (x1, -0.6, z1), r, 0.7)
    rig.part("tail", g, MANE, finish="hair")
    g = Geo()
    for (x0, z0), (x1, z1) in (((HX - 26.4, 41.6), (HX - 30.4, 33.0)), ((HX - 28.0, 37.6), (HX - 28.4, 29.6))):
        g.capsule((x0, -2.2, z0), (x1, -2.2, z1), 0.9, 0.4)
    rig.part("tail", g, MANE_LT, finish="hair", outline=0)      # lighter strands (two tones)


def _wheel_detail(rig, joint, y):
    """Bronze nail heads round the felloe (texture that turns with the wheel); on the Sun Chariot, sunburst
    rays between the spokes and a sun-disc hub."""
    cx, cz = AX, WHEEL_R
    near = -1 if y < 0 else 1
    g = Geo()
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8
        g.sphere((cx + (WHEEL_R - 3.3) * math.cos(a), y + near * 1.6, cz + (WHEEL_R - 3.3) * math.sin(a)), 0.75,
                 cuts=2)
    rig.part(joint, g, B.BRONZE_HI, finish=B.POLISH, outline=0)
    if getattr(rig, "skin", None) != "sun_chariot":
        return
    g = Geo()
    for i in range(4):                       # four rays between the spokes (2 spoke spacings a cycle stay)
        a = 2 * math.pi * (i + 0.5) / 4
        u, w = math.cos(a), math.sin(a)
        t = (-w, u)
        r0, r1 = 4.8, WHEEL_R - 4.4
        g.slab([(cx + u * r0 + t[0] * 2.0, cz + w * r0 + t[1] * 2.0), (cx + u * r1, cz + w * r1),
                (cx + u * r0 - t[0] * 2.0, cz + w * r0 - t[1] * 2.0)], y + near * 0.4, 1.0)
    rig.part(joint, g, SUN, finish="metal", outline=0.5)
    g = Geo().lathe([(0, -0.6), (5.4, -0.6), (5.4, 0.6), (4.2, 1.6), (0, 1.9)], (cx, y + near * 1.4, cz),
                    (cx, y + near * 6.0, cz), segs=24)
    rig.part(joint, g, SUN_LT, finish="metal", outline=0.6)
    g = Geo()
    for i in range(8):
        a = 2 * math.pi * i / 8
        g.lathe([(0.9, 0), (0, 2.2)], (cx + 5.0 * math.cos(a), y + near * 2.8, cz + 5.0 * math.sin(a)),
                (cx + 7.2 * math.cos(a), y + near * 2.8, cz + 7.2 * math.sin(a)), segs=6)
    rig.part(joint, g, SUN, finish="metal", outline=0.4)


def _sun_disc(rig, joint, c, r, y_face=-1.0):
    """A gold sun disc with eight rays, facing the camera."""
    x, y, z = c
    g = Geo().blob((x, y, z), (r, 0.9, r), p=2.0)
    g2 = Geo()
    for i in range(8):
        a = 2 * math.pi * i / 8 + math.pi / 8
        u, w = math.cos(a), math.sin(a)
        g2.lathe([(r * 0.32, 0), (0, r * 0.75)], (x + u * r * 0.8, y, z + w * r * 0.8),
                 (x + u * r * 1.55, y, z + w * r * 1.55), segs=6, squash=(1.0, 0.5))
    rig.part(joint, g2, SUN, finish="metal", outline=0.5)
    rig.part(joint, g, SUN_LT, finish="metal", outline=0.6)
    g = Geo().blob((x, y + y_face * 0.9, z), (r * 0.55, 0.4, r * 0.55), p=2.0)
    rig.part(joint, g, SUN, finish="metal", outline=0)


def _marker(rig, joint, y):
    """One team-painted spoke and a bronze rim stud, so the roll reads (6 spokes alias)."""
    cx, cz = AX, WHEEL_R
    g = Geo().capsule((cx + 3.2, y - 0.8, cz), (cx + WHEEL_R - 4.0, y - 0.8, cz), 1.5, 1.2)
    rig.part(joint, g, team=True, outline=0.5)
    g = Geo().sphere((cx + WHEEL_R - 1.0, y - 1.8, cz), 1.9, cuts=3)
    rig.part(joint, g, B.BRONZE_HI, finish=B.POLISH, outline=0.5)


def _car(rig):
    rig.joint("cart", "unit", (AX, 0, WHEEL_R))
    rig.joint("wheel_l", "cart", (AX, 12.0, WHEEL_R))
    rig.joint("wheel_r", "cart", (AX, -12.0, WHEEL_R))
    G.wheel(rig, "wheel_l", (AX, 12.0, WHEEL_R), WHEEL_R, 3.0, rim=B.WOOD_DK, spokes=B.WOOD, hub=B.AGED,
            team_felloe=False, n_spokes=4)
    _marker(rig, "wheel_l", 12.0)
    _wheel_detail(rig, "wheel_l", 12.0)
    # draught pole from the car floor up to the yoke on the horse, and the traces
    g = Geo().capsule((AX + 14, 0, FLOOR_Z), (HX - 6, 0, 36.0), 1.6).capsule((HX - 6, 0, 36.0), (HX + 2, 0, 49.0), 1.6)
    rig.part("cart", g, B.WOOD_DK, outline=0.6)
    g = Geo().capsule((HX - 4, -12.0, 49.5), (HX - 4, 12.0, 49.5), 1.4)     # yoke
    rig.part("cart", g, B.WOOD, outline=0.6)
    # a scythed chariot's pole blade: a lance from the car's front, under the horse's belly and between its legs, its
    # bronze blade ahead of the horse's chest at knee height. It is the strike that reaches the foe at the staged
    # contact distance (item 38 B1': the khopesh alone landed 23 lu ahead of the feet, behind its own horse's head);
    # its tip is the `poleTip` tracker, the furthest-forward melee tip of every attack
    rig.joint("lance", "cart", (AX + 17.0, -1.5, 22.0))     # its own joint: the tracked body (the cart) leaves it out
    g = Geo().capsule((AX + 17.0, -1.5, 22.0), (HX + 38.6, -1.5, 25.6), 1.05, 0.95)
    rig.part("lance", g, B.WOOD_DK, outline=0.6)
    g = Geo().lathe([(0, 0), (1.4, 0.9), (2.2, 3.2), (1.3, 6.2), (0, 8.4)], (HX + 38.2, -1.5, 25.58),
                    (HX + 46.6, -1.5, 25.9), segs=12, squash=(1.0, 0.55))
    rig.part("lance", g, B.BRONZE, finish=B.POLISH, outline=0.5)
    g = Geo().capsule((HX + 36.2, -1.5, 25.5), (HX + 38.3, -1.5, 25.6), 1.4)
    rig.part("lance", g, B.LEATHER_DK, outline=0.4)                   # the binding behind the blade
    rig.track("poleTip", "lance", (HX + 46.6, -1.5, 25.9))
    # the car: floor, plum wicker body, team side panel, sandstone rails and bronze studs
    g = Geo().blob((AX + 1, 0, FLOOR_Z), (17, 12, 2.0), p=4.0)
    rig.part("cart", g, B.WOOD_DK)
    g = Geo().blob((AX + 1, 0, FLOOR_Z - 1.6), (16.4, 11.4, 1.6), p=4.0)   # team-painted underside
    rig.part("cart", g, team=True, outline=0.6)
    g = Geo().blob((AX + 3, 0, FLOOR_Z + 10.5), (14.5, 11.8, 10.0), p=3.0, taper=(1.0, 0.9), shift=(0.25, 0))
    g.clip((AX - 12, 0, 0), (-1, 0, 0))
    rig.part("cart", g, B.PLUM)
    g = Geo().slab([(AX - 9, FLOOR_Z + 1.5), (AX + 13, FLOOR_Z + 1.5), (AX + 18, FLOOR_Z + 18.0),
                    (AX + 10, FLOOR_Z + 20.0), (AX - 9, FLOOR_Z + 15.0)], -12.4, 1.4)
    rig.part("cart", g, team=True, outline=0.8)
    ex, ez = AX + 3.0, FLOOR_Z + 9.0
    if getattr(rig, "skin", None) == "sun_chariot":
        _sun_disc(rig, "cart", (ex, -13.6, ez), 4.5)
    else:
        g = Geo()                              # a sandstone rosette, 7 lu (the team zone in two tones)
        for i in range(8):
            a = 2 * math.pi * i / 8
            g.blob((ex + 2.4 * math.cos(a), -13.35, ez + 2.4 * math.sin(a)), (1.35, 0.5, 1.35), p=2.0)
        g.blob((ex, -13.5, ez), (1.5, 0.6, 1.5), p=2.0)
        rig.part("cart", g, B.SAND_LT, outline=0.5)
    g = Geo()
    for x, z in ((AX - 7.5, FLOOR_Z + 3.4), (AX + 11.5, FLOOR_Z + 3.4), (AX - 7.5, FLOOR_Z + 13.4)):
        g.sphere((x, -13.4, z), 1.0, cuts=2)
    rig.part("cart", g, B.BRONZE_HI, finish=B.POLISH, outline=0.4)
    g = Geo().capsule((AX - 11, -12.8, FLOOR_Z + 16.2), (AX + 10, -12.8, FLOOR_Z + 21.2), 1.3)
    g.capsule((AX + 10, -12.8, FLOOR_Z + 21.2), (AX + 18.5, -4.0, FLOOR_Z + 19.0), 1.3)
    g.capsule((AX + 18.5, -4.0, FLOOR_Z + 19.0), (AX + 18.5, 8.0, FLOOR_Z + 19.0), 1.3)
    g.capsule((AX - 11, -12.8, FLOOR_Z + 16.2), (AX - 11, -12.8, FLOOR_Z + 1.0), 1.2)
    rig.part("cart", g, B.SAND, outline=0.6)
    g = Geo()
    for x, z in ((AX - 5, FLOOR_Z + 8), (AX + 3, FLOOR_Z + 8), (AX + 11, FLOOR_Z + 9)):
        g.sphere((x, -13.4, z), 1.2, cuts=2)
    for k in range(5):                              # a stud row along the top rail
        t = (k + 0.5) / 5
        g.sphere((AX - 11 + 21 * t, -14.0, FLOOR_Z + 16.2 + 5.0 * t), 0.9, cuts=2)
    rig.part("cart", g, B.BRONZE_HI, finish=B.POLISH, outline=0.5)
    # team pennant on a tall pole at the back of the car
    px, py = AX - 11.0, 6.0
    g = Geo().capsule((px, py, FLOOR_Z), (px - 1.0, py, 106.0), 1.1)
    rig.part("cart", g, B.WOOD_DK, outline=0.6)
    if getattr(rig, "skin", None) == "sun_chariot":
        _sun_disc(rig, "cart", (px - 1.0, py - 1.2, 109.0), 3.6)      # its rays stay inside the frame
    else:
        g = Geo().sphere((px - 1.0, py, 107.6), 1.8, cuts=3)
        rig.part("cart", g, B.BRONZE, finish=B.POLISH, outline=0.5)
    rig.secondary("pennant", "cart", (px - 1.0, py - 0.6, 104.0), (px - 22.0, py - 0.6, 99.0), max_deg=14,
                  gain=1.2)
    pts = [(0.0, 0.0), (-22.0, -1.8), (-15.5, -6.0), (-22.0, -10.6), (0.0, -11.4)]
    g = Geo().slab([(px - 1.0 + x, 104.5 + z) for x, z in pts], py - 0.6, 1.4)
    rig.part("pennant", g, team=True, outline=0.8)
    g = Geo().slab([(px - 3.0, 104.2), (px - 6.0, 104.0), (px - 6.0, 93.4), (px - 3.0, 93.3)], py - 1.5, 0.4)
    look.team_part(rig, "pennant", g, outline=0)       # a team-dark stripe at the hoist
    # near wheel and the scythe blades on the hubs
    G.wheel(rig, "wheel_r", (AX, -12.0, WHEEL_R), WHEEL_R, 3.0, rim=B.WOOD_DK, spokes=B.WOOD, hub=B.AGED,
            team_felloe=False, n_spokes=4)
    _marker(rig, "wheel_r", -12.0)
    _wheel_detail(rig, "wheel_r", -12.0)
    # the scythed hubs: curved polished-bronze blades on the axle ends; they spin with the wheels
    for jn, y in (("scy_r", -19.5), ("scy_l", 17.5)):
        rig.joint(jn, "cart", (AX, y, WHEEL_R))
        g = Geo()
        for sgn in (1, -1):
            pts = [(AX, WHEEL_R + 1.4), (AX - 9, WHEEL_R + 2.6), (AX - 18, WHEEL_R + 1.0), (AX - 24, WHEEL_R - 3.5),
                   (AX - 17, WHEEL_R - 0.8), (AX - 9, WHEEL_R - 0.4), (AX, WHEEL_R - 1.4)]
            if sgn < 0:
                pts = [(2 * AX - x, 2 * WHEEL_R - z) for x, z in pts]
            g.slab(pts, y, 1.2)
        rig.part(jn, g, B.BRONZE, finish=B.POLISH, outline=0.6)
        if jn == "scy_r":
            g = Geo().capsule((AX - 9, -20.3, WHEEL_R + 2.2), (AX - 22, -20.3, WHEEL_R - 2.4), 0.5)
            g.capsule((AX + 9, -20.3, WHEEL_R - 2.2), (AX + 22, -20.3, WHEEL_R + 2.4), 0.5)
            rig.part(jn, g, B.SAND_LT, outline=0)
    B.sparks(rig, "cart", (AX - 20.0, -22.0, 4.0), size=1.6, name="sparks", seed=2)
    B.dust_puff(rig, "unit", (AX - 20.0, -8.0, 3.0), size=1.2, name="dust")


def _driver(rig):
    rig.joint("driver", "cart", (0, 0, 0))
    G.skeleton(rig, parent="driver")
    g = Geo().blob((0.4, 0, 16.0), (10.0, 9.4, 6.0), p=2.4)             # (hidden in the car)
    rig.part("hips", g, B.PLUM)
    B.cuirass(rig, B.LINEN, trim=B.VERD, z=28.5)
    for s, y in (("r", -12.0), ("l", 11.5)):
        g = Geo().blob((0.4, y, 37.0), (6.2, 5.4, 4.6), p=2.6)
        rig.part(f"arm_{s}", g, B.LINEN)
    beard = Geo()
    for x, y, z, r in ((11.6, -3.0, 40.6, 2.4), (12.6, 0.0, 39.8, 2.6), (11.6, 3.0, 40.6, 2.2)):
        beard.blob((x, y, z), (r, r, r * 0.95), p=2.1)
    B.face_kit(rig, spec=HEAD_TYPE, skin=SKIN, brow=HAIR, cx=13.4, cz=50.0, eye_r=(3.8, 3.4, 4.5), extra=[beard],
               mouth_z=44.8, mouth_w=4.8)
    rig.part("head", beard, HAIR, finish="hair")
    B.helmet(rig, crest_len=18.0, crest_h=8.0)
    for s in ("r", "l"):
        B.arm_parts(rig, s, SKIN, hand=SKIN, r0=4.0, r1=3.6)
    # reins from the far fist toward the horse's mouth (a short visible run)
    g = Geo().capsule((0.5, G.ARM_Y["l"], G.HAND_Z), (22.0, G.ARM_Y["l"] - 2, G.HAND_Z - 3.0), 0.6)
    rig.part("hand_l", g, B.LEATHER_DK, outline=0.3)
    # the khopesh in the near fist, modelled pointing up: a grip, a straight neck and the hook
    x, y, z = HR
    rig.joint("khopesh", "hand_r", HR)
    g = Geo().capsule((x, y - 1.0, z - 4.0), (x, y - 1.0, z + 3.5), 1.5)
    g.sphere((x, y - 1.0, z - 5.0), 1.9, cuts=3)
    rig.part("khopesh", g, B.WOOD_DK, outline=0.6)
    pts = [(x - 1.2, z + 3.5), (x + 1.2, z + 3.5), (x + 1.4, z + 11.0), (x + 4.5, z + 15.0), (x + 9.5, z + 18.0),
           (x + 12.5, z + 22.5), (x + 11.5, z + 25.0), (x + 7.0, z + 22.5), (x + 2.5, z + 19.0), (x - 1.2, z + 12.5)]
    g = Geo().slab(pts, y - 1.0, 1.6)
    rig.part("khopesh", g, B.AGED, finish="metal", outline=0.7)
    g = Geo().capsule((x + 1.8, y - 2.0, z + 11.2), (x + 5.0, y - 2.0, z + 15.2), 0.6)
    g.capsule((x + 5.0, y - 2.0, z + 15.2), (x + 11.6, y - 2.0, z + 21.4), 0.6)
    rig.part("khopesh", g, B.SAND_LT, outline=0)
    rig.track("bladeTip", "khopesh", (x + 12.0, y - 1.0, z + 24.0))
    rig.part("hand_r", Geo().blob((0.3, G.ARM_Y["r"], G.HAND_Z + 3.2), (4.3, 4.3, 1.7), p=2.6), B.LEATHER,
             outline=0.6)


def build(rig):
    global RIG
    RIG = rig
    LEGS.clear()
    rig.joint("unit", "root", (0, 0, 0))
    _horse(rig)
    _car(rig)
    _driver(rig)
    H.apply_build(rig, BUILD)
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Bronze vocabulary): (rider and mount)
    an olive garland over the horse's quarter (the wheel and the driver hide the cart's side), the palm standing
    behind the driver's back (his helmet carries the team crest, the horse a team plume), the ribbons tied to the
    horse's collar."""
    rig.mark_spot_at("token", "horse", 8.0, 43.0, 12.0, 4, "wreath_long")
    rig.mark_spot("crest", "torso", (-12.0, 0.0, 38.0), 26.5, 7, "palm", layer="behind", turn=40)
    rig.mark_spot("motion", "neck", (40.0, -9.0, 56.0), 18.0, 10, "ribbons")


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, a wooden machine pulled by a horse; art/blender/README.md,
    spot_preview.py): never on the driver's face or skin. The team car panel (the largest camera-facing part)
    twice, the caparison and the horse's haunch; a strip torn from the caparison; smoke from the car at the
    last stage (scorched, burning wood)."""
    rig.damage_spot_at("panel", "cart", AX + 10.0, FLOOR_Z + 14.0, 7.0, "wood", team=True)
    rig.damage_spot_at("panel_rear", "cart", AX - 6.0, FLOOR_Z + 12.0, 5.0, "wood", team=True)
    rig.damage_spot_at("caparison", "horse", HX - 6.0, 38.0, 6.0, "cloth", team=True)
    rig.damage_spot_at("haunch", "horse", HX - 20.0, 40.0, 5.0, "hide")
    rig.damage_spot_at("hem", "horse", HX + 6.0, 37.0, 11.0, "cloth", kind="strip", team=True)
    rig.damage_spot("smoke", "cart", (AX - 6.0, 0.0, FLOOR_Z + 20.0), 6.0, "smoke", kind="emit", normal=(0, 0, 1))


# -- poses ---------------------------------------------------------------------------------
def khopesh(a, f, w):
    return G.arm("r", a, f, w, w_rest=90.0)


def reins(a=-30, f=-10):
    return G.arm("l", a, f)


DRV = {"driver": {"x": DRIVER[0], "z": DRIVER[2]}}
STANCE = merge(DRV, khopesh(-30, 40, 70), reins(), {"torso": {"r": -4}})


def car(dx=0.0, dz=0.0, tilt=0.0, spin=0.0):
    return {"cart": {"x": dx, "z": dz, "r": tilt}, "wheel_r": {"r": -spin}, "wheel_l": {"r": -spin},
            "scy_r": {"r": -spin}, "scy_l": {"r": -spin}}


def _idle(f):
    # item 57 C4 (the idle_v3 keys on the idle.large table): the horse breathes slowly and shifts its weight from the
    # hinds to the forehand; on the first breath it tosses its head (key 2), on the second it lifts the near foreleg
    # (key 4) and paws the dirt (key 5, a scrape back); the car rocks on its axle a beat behind, the driver blinks
    c, sh, _ = M.IDLE_V3_KEYS[f]
    toss = [0.0, 0.3, 1.0, 0.0, 0.0, 0.0][f]
    paw = [0.0, 0.0, 0.0, 0.2, 1.0, 0.35][f]
    pose = merge(STANCE, car(tilt=0.4 * c - 0.3 * sh), {
        "horse": {"z": -1.0 * c, "x": 0.6 * sh, "r": 0.8 * sh},
        "neck": {"r": 2.0 * c + 8 * toss + 4 * paw}, "hhead": {"r": -2.0 * c - 10 * toss - 3 * paw},
        "leg_fr": {"r": 30 * paw - (10 if f == 5 else 0)}, "leg_fr2": {"r": -55 * paw},
        "leg_br": {"r": 1.0 * c - 1.0 * sh}, "leg_bl": {"r": 0.6 * c - 1.0 * sh},
        "hips": {"z": -0.8 * c}, "torso": {"r": -1.0 * c}, "head": {"r": 1.5 * c},
        "arm_r": {"r": -2 * c}, "hand_r": {"r": 3 * c},
    })
    if f == 1:
        pose = merge(pose, F.expr("blink"))
    return pose


# -- walk v3: trot at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 72 ms -----------------------
# the 4-spoke wheels (r 15 lu, 94 lu of rim) turn 22.5 degrees a frame: 2 spoke spacings (47 lu of
# rim) per 576 ms cycle = 82 lu/s in character space = the ground speed (yaw 10 degrees)
RIG = None
SPEED = 81.25
WALK_N, WALK_CYCLE = 8, 576
SPIN_PER_FRAME = 22.5
GAIT = None


def _gait():
    global GAIT
    if GAIT is None:
        GAIT = GT.Gait(WALK_N, WALK_CYCLE, SPEED, GT.quad_feet(LEGS, GT.TROT,
                                                              x_off={"fr": 2.0, "fl": 2.0, "br": -1.0, "bl": -1.0}),
                       0.42, lift=7.0, kick=2.0, reach=2.5, toe_off=0.0, heel_strike=0.0)
    return GAIT


def _walk(f, report=None):
    g = _gait()
    p = 2 * math.pi * f / WALK_N

    def extra(ctx):
        # the car rides a frame late on the pole, the driver posts (60-80% of the bob, a frame late)
        lag_z = -ctx["bob"] * math.cos(2 * (2 * math.pi * (f - 1) / WALK_N - ctx["low"]))
        nod = math.cos(2 * (p - ctx["low"]))
        return merge(STANCE, car(dz=0.9 * lag_z, tilt=0.8 * lag_z, spin=SPIN_PER_FRAME * f), {
            "neck": {"r": -5.0 * nod - 3.0}, "hhead": {"r": 3.0 * nod},
            "tail": {"r": 6 * math.sin(p)},
            "hips": {"z": 0.7 * lag_z}, "torso": {"r": -2.0 - 1.0 * lag_z},
            "arm_r": {"r": 3.0 * lag_z}, "hand_r": {"r": 3.0 * lag_z}, "arm_l": {"r": -2.0 * lag_z},
            "head": {"r": 1.5 * lag_z},
        })
    return GT.quad_walk(RIG, f, g, {}, trunk="horse", base_z=-2.6, bob=2.0, beats=2, pitch=1.6, roll=1.2,
                        extra=extra, report=report)


def _hooves(pose, fr=None, fl=None, br=None, bl=None):
    """Hooves placed by IK: (x, lift) in character space per leg (None keeps the leg's FK pose)."""
    tg = {}
    for k, v in (("fr", fr), ("fl", fl), ("br", br), ("bl", bl)):
        if v is not None:
            tg[k] = (LEGS[k], v[0], LEGS[k].end.z + v[1], 0.0)
    return GT.solve(RIG, pose, tg) if tg else pose


# 10 unique frames in the 12 heavy steps (moves.HEAVY_MELEE_MS; impact on step 6)
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#          shift gath  coil  HOLD  sm1  sm2  IMP  shock foll  rec
A_FWD = [-1, -3, -5, -6, 2, 8, 13, 12, 7, 2]
A_TILT = [0, -1, -2, -3, 2, 4, 5, 3, 1, 0]
A_YAW = [0, 0, 0, 0, 4, 8, 6, 2, -2, 0]
A_SPIN = [0, -8, -14, -16, 30, 110, 210, 280, 320, 340]
A_HR = [2, 6, 11, 14, 4, -4, -8, -6, -2, 0]
A_HZ = [0, 1, 2.5, 3.5, 1, -1, -2, -1, 0, 0]
L_FR = [8, 24, 36, 42, 10, -16, -26, -18, -6, 0]
L_FR2 = [-18, -50, -72, -80, -40, -6, 0, 0, 0, 0]
L_FL = [4, 16, 28, 34, 26, 16, 18, 10, 2, 0]
L_FL2 = [-12, -40, -58, -64, -50, -36, -28, -14, -4, 0]
L_BR = [4, 8, 12, 14, -4, -18, -26, -16, -6, 0]
L_BR2 = [0, 10, 18, 22, 10, 4, 0, 0, 0, 0]
L_BL = [2, 6, 10, 12, -2, -10, -16, -10, -4, 0]
L_BL2 = [0, 8, 14, 18, 8, 2, 0, 0, 0, 0]
A_NECK = [3, 8, 13, 16, 2, -4, -8, -6, -3, -1]
A_HH = [-2, -6, -9, -10, -2, 2, 4, 3, 2, 1]
A_Q = [-0.02, -0.06, 0.03, 0.06, 0.04, 0.02, -0.1, -0.06, -0.02, 0.0]
D_T = [4, 10, 16, 20, 0, -12, -22, -20, -12, -6]
D_H = [2, 4, 6, 6, 0, -4, -8, -6, -3, -1]
# khopesh arm in WORLD degrees (upper arm, forearm, blade); the driver's torso lean is subtracted
K_A = [20, 70, 120, 140, 90, 30, -20, -30, -30, -30]
K_F = [80, 120, 160, 175, 90, 20, -20, -10, 20, 40]
K_W = [90, 140, 175, 190, 110, 20, -30, -40, 20, 70]
R_A = [-30, -34, -38, -40, -24, -16, -10, -14, -24, -30]
R_F = [-10, -14, -18, -20, -4, 4, 6, 2, -6, -10]


def _attack(f):
    t = D_T[f]
    fwd = A_FWD[f]
    pose = merge(DRV, car(fwd * 0.9, 0, A_TILT[f], A_SPIN[f]), {
        "cart": {"rz": A_YAW[f]},
        "unit": dict(squash(A_Q[f]), x=fwd * 0.1),
        "horse": {"x": fwd, "r": A_HR[f], "z": A_HZ[f]},
        "leg_fr": {"r": L_FR[f]}, "leg_fr2": {"r": L_FR2[f]},
        "leg_fl": {"r": L_FL[f]}, "leg_fl2": {"r": L_FL2[f]},
        "leg_br": {"r": L_BR[f]}, "leg_br2": {"r": L_BR2[f]},
        "leg_bl": {"r": L_BL[f]}, "leg_bl2": {"r": L_BL2[f]},
        "neck": {"r": A_NECK[f]}, "hhead": {"r": A_HH[f]},
        "torso": {"r": t}, "head": {"r": D_H[f]},
        "hips": {"x": fwd * 0.3},
        "sparks": {"show": f in (6, 7), "s": 1.0 if f == 6 else 0.7},
        "dust": {"show": f in (6, 7, 8), "s": [0.8, 1.15, 1.35][min(2, max(0, f - 6))],
                 "z": [0, 2, 4][min(2, max(0, f - 6))]},
    }, khopesh(K_A[f] - t, K_F[f] - t, K_W[f] - t), reins(R_A[f] - t, R_F[f] - t))
    if f in (4, 5):
        pose.setdefault("khopesh", {})["sz"] = 1.2
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


BLADE_IN = (HR[0] + 3.0, HR[1] - 1.0, HR[2] + 12.0)
BLADE_OUT = (HR[0] + 12.0, HR[1] - 1.0, HR[2] + 24.0)
POLE_TIP = (HX + 46.6, -1.5, 25.9)


def _attack_clip():
    blade = {"kind": "arc", "joint": "khopesh", "inner": BLADE_IN, "outer": BLADE_OUT, "color": B.SAND_LT,
             "white": 0.3, "taper": 0.15, "lines": 3}
    ring = {"kind": "arc", "joint": "scy_r", "inner": (AX, -20.0, WHEEL_R), "outer": (AX - 24.0, -20.0, WHEEL_R - 3.5),
            "color": B.SAND_LT, "white": 0.3, "taper": 0.3, "band": 0.4, "lines": 2, "samples": 20}
    ov = {
        4: [dict(blade, **{"from": 3, "t1": 0.95})],
        5: [dict(blade, **{"from": 3, "t0": 0.3, "t1": 0.95}), dict(ring, **{"from": 4, "t1": 1.0})],
        6: [dict(ring, **{"from": 5, "t1": 1.0}),
            {"kind": "burst", "joint": "khopesh", "point": BLADE_OUT, "r0_lu": 7.0, "r1_lu": 14.0, "n": 5,
             "a0": -80.0, "arc": 140.0},
            {"kind": "burst", "joint": "lance", "point": POLE_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (AX - 6.0, 0.0), "size_lu": 9.0, "puffs": 5, "seed": 3, "spread": 1.1},
            {"kind": "dust", "ground": (HX + 18.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 6, "spread": 0.9}],
        7: [dict(ring, **{"from": 6, "t1": 1.0, "lines": 1})],
    }
    return M.clip("attack", [_attack(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=M.HEAVY_MELEE_IMPACT,
                  smear=4, sequence=ATTACK_SEQ, overlays=ov)


# -- attack B: the horse rears and strikes with its forehooves, the driver chops overhead ----------
# 0 = A shift, 1 = A gather, 2 rising, 3 HOLD (reared up on the hind legs, forelegs folded high, the
# khopesh raised over the driver's head), 4 smear, 5 smear, 6 IMPACT (the forehooves slam down, the
# chop lands, dust), 7 shock, 8-9 = A follow and recover
HIND = (HX - 15 - 4.5 + 1.8 + 1.5, 0.0)       # hind hoof x (the rear's pivot on the ground)
B_REAR = [18, 40, 26, 6, -3, -1]               # horse pitch (deg), about the hind hooves
B_FX = [4, 6, 8, 10, 12, 12]                    # forehooves reach forward (lu)
B_FL = [18, 30, 22, 8, 0, 0]                    # forehoof lift (lu)
B_CT = [3, 7, 4, 1, -1, 0]                      # the car tips up with the pole
B_KA = [80, 120, 80, 20, -30, -35]              # khopesh arm, world deg
B_KF = [130, 165, 90, 10, -40, -40]
B_KW = [140, 175, 100, 10, -50, -55]
B_DT = [6, 10, 0, -14, -24, -22]
B_Q = [0.02, 0.05, 0.04, 0.0, -0.10, -0.06]


def _b_pose(i):
    if i in (0, 1, 8, 9):
        return _attack(i)
    k = i - 2
    rear = B_REAR[k]
    off = M.about((HIND[0] - HX, 0.0, -38.0), r=rear)
    t = B_DT[k]
    pose = merge(DRV, car(0.0, 0.0, B_CT[k], [10, 20, 60, 120, 170, 190][k]), {
        "unit": dict(squash(B_Q[k])),
        "horse": {"r": rear, "x": off["x"], "z": off["z"]},
        "neck": {"r": [10, 16, 6, -4, -10, -6][k]}, "hhead": {"r": [-8, -14, -4, 4, 8, 4][k]},
        "torso": {"r": t}, "head": {"r": [-4, -8, 0, 6, 8, 6][k]},
        "sparks": {"show": False},
        "dust": {"show": k in (4, 5), "s": 1.0 if k == 4 else 1.3, "x": HX + 34.0, "z": 0.0 if k == 4 else 2.0},
    }, khopesh(B_KA[k] - t, B_KF[k] - t, B_KW[k] - t), reins(-40 - t, -20 - t))
    fx = LEGS["fr"].end.x + B_FX[k]
    pose = _hooves(pose, fr=(fx, B_FL[k]), fl=(fx - 3.0, B_FL[k] * 0.85),
                   br=(LEGS["br"].end.x + 1.0, 0.0), bl=(LEGS["bl"].end.x + 1.0, 0.0))
    if k in (2, 3):
        pose.setdefault("khopesh", {})["sz"] = 1.2
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_b():
    blade = {"kind": "arc", "joint": "khopesh", "inner": BLADE_IN, "outer": BLADE_OUT, "color": B.SAND_LT,
             "white": 0.3, "taper": 0.15, "lines": 3}
    ov = {
        4: [dict(blade, **{"from": 3, "t1": 0.95})],
        5: [dict(blade, **{"from": 3, "t0": 0.3, "t1": 0.95})],
        6: [{"kind": "burst", "joint": "khopesh", "point": BLADE_OUT, "r0_lu": 7.0, "r1_lu": 14.0, "n": 5,
             "a0": -100.0, "arc": 140.0},
            {"kind": "dust", "ground": (HX + 22.0, 0.0), "size_lu": 10.0, "puffs": 5, "seed": 31, "spread": 1.1},
            {"kind": "burst", "joint": "root", "point": (HX + 22.0, 0, 2.0), "r0_lu": 10.0, "r1_lu": 18.0,
             "n": 4, "a0": 10.0, "arc": 160.0}],
        7: [{"kind": "dust", "ground": (HX + 26.0, 0.0), "size_lu": 12.0, "puffs": 4, "seed": 32, "spread": 1.2}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_b", [_b_pose(i) for i in range(10)], M.HEAVY_MELEE_MS, impact=M.HEAVY_MELEE_IMPACT,
                  sequence=ATTACK_SEQ, overlays=ov, reuse=reuse)


# -- attack C: fishtail scythe sweep ---------------------------------------------------------------
# 2 the car swings out, 3 HOLD (the car slewed sideways toward the camera, tilted on one wheel, the
# driver braced low with the khopesh drawn back flat), 4-5 the car whips round (ring smears on the
# scythed hubs), 6 IMPACT (the car straight, the hub scythes and the flat slash land: sparks, dust),
# 7 shock, 8-9 = A follow and recover
C_YAW = [20, 44, 16, -8, -12, -4]               # the car slews (cart rz)
C_TILT = [2, 5, 2, -1, -2, -1]
C_RX = [-10, -26, -10, 2, 4, 1]                   # up on the near wheel
C_SPIN = [20, 40, 120, 220, 290, 320]
C_HX = [0, 2, 4, 6, 7, 6]
C_KA = [-40, -60, -10, -5, -20, -24]            # khopesh arm: drawn back flat, then a flat slash
C_KF = [-60, -90, -20, 0, -10, -14]
C_KW = [170, 180, 60, 0, -10, -14]
C_KRZ = [40, 70, 20, -10, -30, -20]
C_DT = [-14, -26, -4, -12, -18, -16]


def _c_pose(i):
    if i in (0, 1, 8, 9):
        return _attack(i)
    k = i - 2
    t = C_DT[k]
    pose = merge(DRV, car(-2.0, 0.0, C_TILT[k], C_SPIN[k]), {
        "cart": {"rz": C_YAW[k], "rx": C_RX[k]},
        "unit": dict(squash([-0.04, -0.06, 0.04, 0.02, -0.08, -0.04][k])),
        "horse": {"x": C_HX[k], "z": [-1, -2.5, -1, 0, -1.5, -1][k], "r": [-2, -4, 0, 2, -2, -1][k]},
        "neck": {"r": [4, 8, 0, -6, -10, -6][k]}, "hhead": {"r": [-2, -4, 0, 4, 6, 3][k]},
        "torso": {"r": t, "rz": [16, 30, 0, -10, -16, -8][k]}, "head": {"r": [4, 8, 0, -2, -4, -2][k]},
        "hips": {"z": [-1.5, -3.0, -1.0, -0.5, -2.0, -1.0][k]},
        "arm_r": {"rz": C_KRZ[k]},
        "sparks": {"show": k in (4, 5), "s": 1.2 if k == 4 else 0.8},
        "dust": {"show": k in (3, 4, 5), "s": [1, 1, 1, 0.9, 1.3, 1.5][k], "z": [0, 0, 0, 0, 2, 4][k]},
    }, khopesh(C_KA[k] - t, C_KF[k] - t, C_KW[k] - t), reins(-34 - t, -14 - t))
    # the horse digs in: forelegs braced forward, hind legs under
    pose = _hooves(pose, fr=(LEGS["fr"].end.x + C_HX[k] + 5.0, 0.0), fl=(LEGS["fl"].end.x + C_HX[k] + 3.0, 0.0),
                   br=(LEGS["br"].end.x + C_HX[k] - 1.0, 0.0), bl=(LEGS["bl"].end.x + C_HX[k] - 2.0, 0.0))
    if k in (2, 3):
        pose.setdefault("khopesh", {})["sz"] = 1.2
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_c():
    ring = {"kind": "arc", "joint": "scy_r", "inner": (AX, -20.0, WHEEL_R), "outer": (AX - 24.0, -20.0, WHEEL_R - 3.5),
            "color": B.SAND_LT, "white": 0.3, "taper": 0.3, "band": 0.4, "lines": 2, "samples": 20}
    blade = {"kind": "arc", "joint": "khopesh", "inner": BLADE_IN, "outer": BLADE_OUT, "color": B.SAND_LT,
             "white": 0.3, "taper": 0.15, "lines": 3}
    ov = {
        4: [dict(ring, **{"from": 3, "t1": 1.0}), dict(blade, **{"from": 3, "t1": 0.95})],
        5: [dict(ring, **{"from": 4, "t1": 1.0}), dict(blade, **{"from": 3, "t0": 0.3, "t1": 0.95})],
        6: [dict(ring, **{"from": 5, "t1": 1.0}),
            {"kind": "burst", "joint": "scy_r", "point": (AX - 22.0, -20.0, WHEEL_R - 3.0), "r0_lu": 7.0,
             "r1_lu": 14.0, "n": 5, "a0": -60.0, "arc": 160.0},
            {"kind": "dust", "ground": (AX - 10.0, 0.0), "size_lu": 11.0, "puffs": 5, "seed": 41, "spread": 1.3},
            {"kind": "dust", "ground": (AX + 16.0, 0.0), "size_lu": 7.0, "puffs": 3, "seed": 42, "spread": 0.9}],
        7: [dict(ring, **{"from": 6, "t1": 1.0, "lines": 1})],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_c", [_c_pose(i) for i in range(10)], M.HEAVY_MELEE_MS, impact=M.HEAVY_MELEE_IMPACT,
                  sequence=ATTACK_SEQ, overlays=ov, reuse=reuse)


def _hit(k):
    # item 57 C3 heavy (moves.HIT_V2): the blow lands a step late; the car bounces on its axle, the driver ducks
    # and squeezes his eyes, the horse throws its head, the pennant whips (follow-through)
    h = M.HIT_V2["heavy"]
    a = h["amt"][k] * 1.3
    b = h["shake"][k]
    pose = merge(STANCE, car(-2.0 * a, -1.5 * b, 2.0 * a), {
        "unit": dict(squash(h["q"][k]), x=-3.0 * max(a, 0)),
        "horse": {"r": 5 * a, "z": 1.5 * b}, "neck": {"r": 14 * a}, "hhead": {"r": -8 * a},
        "torso": {"r": -14 * max(a, 0) + 6 * min(a, 0)}, "head": {"r": -10 * max(a, 0)},
        "hips": {"z": -3.0 * max(a, 0)}, "arm_r": {"r": 14 * a},
    })
    if k <= 2:
        pose = merge(pose, F.expr("squeeze", "grit"))
    return pose


# death (item 57 C12, the vehicle table): 8 unique poses in 12 steps. 0 struck (the horse throws its head up, the car
# jolts), 1 the forelegs buckle and the car's near wheel lifts, 2 the horse drops onto its knees and the car rolls
# toward the camera (held), 3 tipping over, 4 CONTACT: the car lands on its side with a squash and the driver is
# thrown against the rail, 5 a small bounce (a few lu: the driver stays down, REVIEW N1), 6 settle (the horse's head sinks), 7 the wreck lies still
DIE_NAME = "vehicle"
ROLL = [0, 8, 26, 40, 52, 50, 51, 52]       # the car's roll onto its side (rx)
TILT = [4, 8, 12, 9, 5, 6, 5, 5]


def _die(f):
    pose = merge(STANCE, car(pick(f, [-3, -5, -6, -7, -8, -8, -8, -8]),
                             pick(f, [1, 3, 5, 3, 1.5, 2.5, 2, 2]),
                             pick(f, TILT),
                             pick(f, [-10, -40, -80, -115, -145, -162, -172, -176])), {   # the wheels freewheel to a stop
        "cart": {"rx": ROLL[f], "y": pick(f, [0, 1, 3, 5, 6, 6, 6, 6])},
        "unit": dict(squash(pick(f, [-0.06, 0.0, 0.0, 0.0, -0.08, 0.03, -0.01, 0.0])),
                     x=pick(f, [-3, -5, -6, -7, -7, -7, -7, -7])),
        "horse": {"r": pick(f, [6, -8, -18, -19, -20, -18, -19, -19]),
                  "z": pick(f, [1, -4, -12, -14, -15.5, -13.5, -15, -15.5])},
        "neck": {"r": pick(f, [22, 10, -6, -10, -14, -10, -18, -24])},
        "hhead": {"r": pick(f, [-14, -6, 4, 6, 8, 6, 10, 12])},
        # forelegs fold under the chest (kneeling), hind legs crouch
        "leg_fr": {"r": pick(f, [20, 40, 70, 76, 80, 78, 80, 80])},
        "leg_fr2": {"r": pick(f, [-30, -90, -140, -146, -150, -148, -150, -150])},
        "leg_fl": {"r": pick(f, [10, 30, 64, 70, 74, 72, 74, 74])},
        "leg_fl2": {"r": pick(f, [-20, -80, -134, -142, -146, -144, -146, -146])},
        "leg_br": {"r": pick(f, [-6, 10, 26, 30, 34, 32, 36, 38])},
        "leg_br2": {"r": pick(f, [10, 30, 50, 56, 60, 58, 62, 64])},
        "leg_bl": {"r": pick(f, [-2, 14, 30, 34, 38, 36, 40, 42])},
        "leg_bl2": {"r": pick(f, [6, 26, 46, 52, 56, 54, 58, 60])},
        "torso": {"r": pick(f, [18, 26, 36, 44, 52, 50, 51, 52])},
        "head": {"r": pick(f, [12, -4, -8, -9, -12, -8, -10, -10])},
        "hips": {"x": pick(f, [0, -2, -5, -7, -9, -9, -9, -9]), "z": pick(f, [0, 2, 4, 1, -2, -1.5, -2, -2])},
        "arm_r": {"r": pick(f, [60, 70, 90, 100, 112, 107, 110, 110])},
        "arm_l": {"r": pick(f, [90, 100, 120, 126, 132, 128, 130, 130])},
        "dust": {"show": f in (2, 3, 4, 5), "s": pick(f, [1, 1, 1.0, 1.15, 1.3, 1.5, 1, 1]),
                 "z": pick(f, [0, 0, 0, 0, 0, 2, 0, 0])},
        "sparks": {"show": f == 4},
    })
    if f == 0:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif f < 4:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 2.0}})
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def _die_clip():
    path = [dict(r=TILT[f], rx=ROLL[f]) for f in range(8)]
    return M.die_clip([_die(f) for f in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=-20.0, path=path,
                      stars_lu=HEIGHT_LU * 0.45)


# -- items 51/52 pose: charge (Momentum's run-up, the Scythe Charge; the extras sheet, pipeline.POSE_CLIPS) --------
# The horse flat out at a transverse gallop with one gathered suspension, its hooves planted like the walk's: the
# hinds land one after the other under the high forehand and drive, the forelegs take the weight as the body rocks
# down over them, the leading foreleg vaults it up. The head is stretched out low, the ears pinned; the car bounces a
# frame late on the pole with dirt flying off the wheels, the scythed hubs spinning; the driver leans into the charge
# with the khopesh raised high and the reins taut, the crest, the plume and the pennant streaming. 8 x 48 ms at 121.9
# lu/s (the walk's 81.25 x 1.5, the charge pace of A18.17.3): the 4-spoke wheels turn 22.5 degrees a frame like the
# walk's (2 spoke spacings a cycle), which matches the ground at that speed. The game plays it frame-locked at the
# charge's real speed from the clip's gait meta, as for the walk.
CHARGE_SPEED = 121.9
CHARGE_N, CHARGE_CYCLE = 8, 386
GALLOP = {"bl": 0.0, "br": 0.1, "fl": 0.375, "fr": 0.475}   # touchdown phases: hind, hind, fore, leading fore
C_LOW = 0.4        # the body is lowest where the weight passes from the hinds to the forelegs
C_UP = 0.05        # the forehand is highest as the hinds land
CHARGE_GAIT = None
NO_ARMS = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l")}


def _charge_gait():
    global CHARGE_GAIT
    if CHARGE_GAIT is None:
        CHARGE_GAIT = GT.Gait(CHARGE_N, CHARGE_CYCLE, CHARGE_SPEED,
                              GT.quad_feet(LEGS, GALLOP, x_off={"fr": 3.0, "fl": 3.0, "br": 1.0, "bl": 1.0}),
                              0.3, lift=12.0, kick=7.0, reach=7.0, toe_off=0.0, heel_strike=0.0, early_lift=8.0)
    return CHARGE_GAIT


def _charge(f, report=None):
    g = _charge_gait()
    t = f / g.frames
    rock_late = math.cos(2 * math.pi * (t - C_UP - 1.0 / g.frames))
    pump = math.cos(2 * math.pi * (t - 0.55))                   # +1 where the neck reaches down over the forelegs
    lag_z = -1.8 * math.cos(2 * math.pi * (t - C_LOW - 1.0 / g.frames))   # the car rides a frame late

    def extra(ctx):
        dt = -14 - 2 * rock_late
        return merge(NO_ARMS, car(dz=lag_z, tilt=1.6 * rock_late, spin=SPIN_PER_FRAME * f), {
            "neck": {"r": -12 - 5 * pump}, "hhead": {"r": 10 + 3 * pump},    # stretched out, the nose forward
            "tail": {"r": -14 + 6 * math.sin(2 * math.pi * t - 1.3)},
            "hips": {"z": 0.6 * lag_z}, "torso": {"r": dt}, "head": {"r": 6 - 0.5 * rock_late},
        }, khopesh(110 - dt, 150 - dt, 160 - dt + 4 * rock_late), reins(-14 - dt, -2 - dt))
    out = GT.quad_walk(RIG, f, g, {}, trunk="horse", base_z=-4.0, bob=3.0, beats=1, low_at=C_LOW, pitch=6.0,
                       pitch_phase=2 * math.pi * (C_LOW - C_UP) + math.pi / 2, roll=1.0, extra=extra, report=report)
    return merge(out, F.expr("yell"), {"brow": {"z": -1.2}})


def _charge_clip():
    # dirt thrown back off the wheels (every other frame, so the loop reads as a steady spray) and from the hinds' drive
    wheel = {"kind": "dust", "size_lu": 6.0, "puffs": 3, "dir": -1.0, "spread": 1.0}
    ov = {0: [dict(wheel, ground=(AX - 10.0, 0.0), seed=81)],
          2: [dict(wheel, ground=(AX - 14.0, 0.0), seed=82, size_lu=7.0),
              {"kind": "dust", "ground": (HX - 22.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 83, "dir": -1.0,
               "spread": 0.8}],
          4: [dict(wheel, ground=(AX - 10.0, 0.0), seed=84)],
          6: [dict(wheel, ground=(AX - 14.0, 0.0), seed=85, size_lu=7.0)]}
    c = M.walk_clip("charge", RIG, _charge, _charge_gait(), "rider")
    c.overlays2 = ov
    return c


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.walk_clip("walk", RIG, _walk, _gait(), "rider"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
        _charge_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
