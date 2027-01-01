"""Grand Marshal: Gunpowder Age legendary commander (CONTENT_PLAN 5.4), rider rig at 1.3x. Sabre, ~156 lu.

Look (A11, Gunpowder palette, Legendary band): a magnificent white charger with a cream mane and tail,
a team shabraque edged in cream with a cream anchor and a brass-studded bridle, ridden by the Marshal
(1.2x on the horse): a huge team bicorne worn athwart with a cream edge and a cream plume, a team coat
with dull-brass epaulettes and a cream sash, white breeches, tall black boots, grand side-whiskers.
He carries a long curved sabre with a brass hilt.

"A viewer expects the white horse to rear while he points the sabre and calls the guns, then a wide
sabre sweep, and a proud parade trot with the plume and coat tails flapping."

Animation (ANIM_SPEC G5 trot, appendix B for a sabre rider):
  idle      idle_v3 keys, large (item 57 C4): the charger arches its neck and paws; the Marshal shades his
            eyes and surveys the field a beat behind the breath, sabre on his shoulder
  walk      walk v3 parade trot at ground speed (card 55 x 1.25 = 68.75 lu/s), high-stepping, the
            rider posting a frame late, the plume, coat tails, mane and tail streaming
  attack    REAR, POINT AND SWEEP: the horse rears while he points the sabre forward and up (the call
            beat, the held extreme), then the forelegs come down and he sweeps the sabre wide and flat
            through the line (a crescent smear)
  attack_b  BACKHAND SWEEP: the sabre low behind his knee, swept forward and up at the gallop
  attack_c  POINT THRUST: the blade level over the horse's head, then a long lunge along its neck
  hit       hit_beast_v2 heavy (C3): the horse shakes its head, the Marshal rocks back
  die       heavy.l (C2, C10), his own slow fall: the charger sinks onto its haunches while he salutes, then
            rolls onto its side; he slides off behind it and lies back, the bicorne still on

Art round W2: the detail standard (below), damage spots, and B1' (item 38 Phase B): A and C lunged 26.7 and
29.5 lu at the impact (the runtime's atlasCombat.lungeCurve), so the horse now travels less on the strike frames
(4.5 and 6 horse lu, about 7 and 9 lu at the Legendary scale); timing and impactAt unchanged.
"""
import math

from mathutils import Euler, Matrix, Vector

from ageborn_art import face as F
from ageborn_art import gait as GT
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_gunpowder as B
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import gunpowder_w2 as GW

SLUG = "grand_marshal"
GAIT_NAME = "rider"
NAME = "Grand Marshal"
HEIGHT_LU = 156
MS = 1.5    # the whole rider rig at 1.5x (the A11 Legendary band); the gait keeps the ground speed
YAW_DEG = -10.0
CANVAS = (720, 540)
FEET = (340, 490)
ANCHORS = {"head": (0, 150), "hitCenter": (0, 65)}
NO_RETIME = True

COAT = "#ECE8E0"       # white charger
COAT_DK = "#CFCAC0"
POINTS = "#DCD6CC"     # pale points
MANE = "#E6DCC4"
HOOF = "#2F2E30"
STEEL = "#B8C0C9"
DARK = "#23262E"
BLADE = "#C9D0D8"
EYE = "#FAF6EE"
NOSE = "#C9B8B0"
BRAID = "#CFC3A6"
BREECH = "#F2EEE6"
GILT = "#C8B88A"       # dull brass (epaulettes, buttons)
DAPPLE = "#DAD4CA"     # W2: faint dapples on the white charger

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Grand Marshal is the white charger's neck, chest and legs, the shabraque and the rider
# with his huge bicorne: a team-dark band under the shabraque's studs, a team-dark band round the bicorne and a
# team-dark hem on the coat tails (the team zone in two tones), a leather breastplate strap with a brass boss,
# throat creases and faint dapples on the charger (a big plain white field needs breakup, W1 review), and larger
# dull-brass buttons.
DETAIL_STANDARD = True
# (a stronger gradient and cavity than the other riders: the white charger and the big team fields need modelling)
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 3.0, "cavity": 0.8, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# W2 review nit 5: the hide kind's 3-5 lu blotches (and the small dapples) read as grey grit on the white coat at 1x;
# the coat takes the fur kind (fine hair streaks along the form: they read as a groomed coat, and keep the micro the
# extras sheet needs; a smooth porcelain coat lost 0.2 of it) and five larger, soft dapples carry the breakup
COAT_KIND = "fur"
# the head (Track FACES, item 55 T-R2): the Gunpowder elder (high cheekbones, a big hooked nose, crow's feet) with his
# own grand moustache, proud heavy lids and his nose in the air: the marshal
HEAD_TYPE = H.card("gunpowder", "elder", hair=None, moustache=None, beard=None, lid=0.42, lid_tilt=0.0,
                   look=(0.2, 0.35), mouth="smirk", tone="mahogany")
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = {COAT: COAT_KIND, COAT_DK: COAT_KIND, DAPPLE: COAT_KIND, POINTS: COAT_KIND, MANE: "fur", HOOF: "bone",
                  STEEL: "iron", BLADE: "iron", NOSE: "hide", B.CREAM: "cloth", BRAID: "cloth", BREECH: "cloth",
                  GILT: "gold", B.BRASS: "bronze", B.WOOD: "leather", B.BLACK: "leather", B.GUNWOOD: "wood",
                  B.SKIN: "skin", B.LEATHER: "leather", "#8C96A2": "iron", "team": "hide"}
# (the team kind as hide: his shabraque and coat fill half of him, and as cloth they read flat, micro 3.43)

# sabre: joint in the near hand (rider space, rest pose); blade modelled pointing up (+Z)
SX, SY, SZ = 9.5, -14.0, 65.5
SABRE = 46.0


RIG = None
LEGS = {}


def build(rig):
    global RIG
    RIG = rig
    rig.joint("body", "root", (0, 0, 0))
    rig.rest_scale["body"] = MS
    rig.joint("horse", "body", (0, 0, 40))
    for name, x, y, z, front in (("leg_fl", 17, 6.5, 36, True), ("leg_bl", -17, 6.5, 38, False),
                                 ("leg_fr", 17, -6.5, 36, True), ("leg_br", -17, -6.5, 38, False)):
        G.horse_leg(rig, name, "horse", x, y, z, front, COAT, POINTS, HOOF, feather=POINTS)
        # walk v3: the IK end is the bottom of the hoof; a tracker on every sole (planted hooves)
        x2 = x + (1.5 if front else -4.5)
        fx = x2 + (1.0 if front else 3.0)
        end = (fx + 1.2, y, 0.3)
        key = name[4:]
        LEGS[key] = GT.Leg(name, f"{name}2", end, bend=1.0 if front else -1.0)
        rig.track(f"_foot_{key}", f"{name}2", end)

    # barrel, the team shabraque (cream braided edge, brass studs, a cream anchor), saddle
    g = Geo().blob((0, 0, 41), (25, 11.5, 12), p=2.3)
    g.blob((14.0, 0, 42.0), (11.0, 12.0, 11.5), p=2.2)      # deep chest
    rig.part("horse", g, COAT)
    # W2 review nit 5: two larger, soft dapples on the chest in front of the shabraque
    hf = F.Face(rig, "horse", [Geo().blob((0, 0, 41), (25, 11.5, 12), p=2.3),
                               Geo().blob((14.0, 0, 42.0), (11.0, 12.0, 11.5), p=2.2)])
    g = Geo()
    for (x, z), r in (((18.8, 37.4), 3.0), ((21.0, 31.2), 2.3)):
        hf.decal(g, hf.hit(x, z), F.ellipse(0.0, 0.0, r, r * 0.85, 14))
    rig.part("horse", g, DAPPLE, highlight=False, outline=0)
    cap = Geo().blob((-3.5, 0, 43.5), (21.5, 13.8, 12.8), p=3.2, taper=(1.12, 0.92))
    cap.clip((0, 0, 27.4), (0, 0, -1))
    cf = F.Face(rig, "horse", [cap])
    rig.part("horse", cap, team=True)
    # W2: folds in the shabraque's hanging cloth either side of the anchor
    for x in (-20.0, -15.0, 8.0, 13.0):
        GW.team_line(rig, "horse", Geo().blob((-3.5, 0, 43.5), (21.5, 13.8, 12.8), p=3.2, taper=(1.12, 0.92)),
                     [(x, 43.4), (x - 0.4, 40.0), (x - 0.2, 37.0)], 1.2)     # (the band covers below 36.6)
    g = Geo().blob((-3.5, 0, 29.0), (22.4, 14.4, 2.4), p=3.4)
    g.blob((-24.4, 0, 40.0), (2.2, 14.2, 10.0), p=3.2)
    rig.part("horse", g, B.CREAM)
    g = Geo()
    for x in range(-22, 18, 4):                                # braid dashes on the edge
        g.blob((x, -15.0, 29.0), (1.2, 0.6, 1.4), p=2.2, rot=(0, 30, 0))
    rig.part("horse", g, BRAID, outline=0)
    # W2: a team-dark band under the brass studs (the shabraque in two tones)
    g = KD.band_z((-3.5, 0, 43.5), (21.5, 13.8, 12.8), 30.8, 36.6, p=3.2, taper=(1.12, 0.92), grow=0.3)
    look.team_part(rig, "horse", g)
    g = G.anchor(cf, Geo(), K.scr(cf, (-6.0, -14.0, 40.5)), s=1.45, w=1.7)
    rig.part("horse", g, B.CREAM, highlight=False, outline=0)
    g = Geo()
    for x in (-18, -8, 2, 12):
        g.sphere((x, -14.9, 33.8), 1.45, cuts=3)
    rig.part("horse", g, B.BRASS, finish="metal", outline=0.8)
    # W2: a leather breastplate strap across the chest with a brass boss, a crease over the forearm
    chest = Geo().blob((14.0, 0, 42.0), (11.4, 12.4, 11.9), p=2.2)
    KD.surface_line(rig, "horse", chest, [(13.0, 51.0), (19.5, 46.0), (24.0, 40.0), (25.5, 34.5)], 2.6, B.LEATHER)
    c = GW.on_surface(rig, "horse", [Geo().blob((14.0, 0, 42.0), (11.8, 12.8, 12.3), p=2.2)], 21.8, 43.2)
    rig.part("horse", Geo().blob(c, (2.2, 1.0, 2.2), p=2.2), B.BRASS, finish="metal", outline=0.6)
    KD.surface_line(rig, "horse", Geo().blob((14.0, 0, 42.0), (11.0, 12.0, 11.5), p=2.2),
                    [(17.0, 33.5), (20.5, 31.0), (23.5, 30.6)], 1.0, COAT_DK)
    g = Geo().blob((-2, 0, 54.5), (11.5, 9.5, 3.6), p=2.6)   # saddle
    g.blob((-11.5, 0, 57.0), (2.6, 8.5, 4.0), p=2.4)
    rig.part("horse", g, B.WOOD)
    # a team portmanteau (saddle roll) behind the cantle, cream end caps
    g = Geo().capsule((-15.0, -9.0, 57.5), (-15.0, 9.0, 57.5), 3.6)
    rig.part("horse", g, team=True)
    g = Geo()
    for y in (-9.6, 9.6):
        g.blob((-15.0, y, 57.5), (3.8, 1.2, 3.8), p=2.4)
    rig.part("horse", g, B.CREAM, outline=0.5)
    g = Geo().blob((11.0, -10.4, 50.0), (3.8, 3.2, 5.6), p=2.6, rot=(0, -22, 0))   # pistol holster
    rig.part("horse", g, B.BLACK, finish="gloss")
    g = Geo().blob((12.6, -11.4, 55.0), (2.4, 2.0, 1.8), p=2.4, rot=(0, -22, 0))
    rig.part("horse", g, B.GUNWOOD, outline=0.5)

    # neck with a plaited mane, a 1.25x head with a white blaze, bridle and brass bit
    rig.joint("neck", "horse", (21, 0, 49))
    rig.joint("hhead", "neck", (32, 0, 66), scale=1.25)
    g = Geo().capsule((20, 0, 46), (31, 0, 64), 9.2, 6.8)
    rig.part("neck", g, COAT)
    # W2: two creases at the throat; W2 review nit 5: three larger, soft dapples down the neck (were four of
    # 1.3-1.7 lu that read as grit at 1x)
    for pts in ([(29.5, 47.0), (33.0, 51.5), (35.5, 55.5)], [(26.5, 44.5), (29.6, 48.6), (31.8, 52.0)]):
        KD.surface_line(rig, "neck", Geo().capsule((20, 0, 46), (31, 0, 64), 9.2, 6.8), pts, 1.0, COAT_DK)
    fc = F.Face(rig, "neck", [Geo().capsule((20, 0, 46), (31, 0, 64), 9.2, 6.8)])
    g = Geo()
    for (x, z), r in (((21.6, 50.4), 3.0), ((26.4, 57.2), 2.6), ((17.6, 44.8), 2.4)):
        fc.decal(g, fc.hit(x, z), F.ellipse(0.0, 0.0, r, r * 0.85, 14))
    rig.part("neck", g, DAPPLE, highlight=False, outline=0)
    g = Geo()
    for i in range(6):
        t = i / 5
        g.sphere((16.5 + 13 * t, 0, 56.5 + 15 * t), 3.0 - 0.3 * t, cuts=3)   # plaits
    rig.part("neck", g, MANE, finish="hair")
    head = Geo().blob((38, 0, 63), (12.5, 6.4, 7.2), p=2.4, rot=(0, 40, 0))
    head.blob((46.0, 0, 55.2), (6.8, 6.0, 5.8), p=2.2)
    head.blob((33.0, 0, 62.0), (6.2, 6.6, 6.0), p=2.2)
    rig.part("hhead", head, COAT)
    g = Geo()
    for y in (-3.4, 3.4):
        g.lathe([(2.2, 0), (1.6, 2.4), (0, 5.0)], (30.5, y, 70), (29.4, y * 1.3, 76.0), segs=10)
    rig.part("hhead", g, COAT)
    g = Geo().blob((47.6, -1.0, 54.4), (4.4, 5.2, 4.2), p=2.2)        # nose pad
    rig.part("hhead", g, NOSE)
    g = Geo().blob((42.0, -2.8, 61.5), (7.2, 3.8, 2.4), p=2.4, rot=(0, 44, 0))   # blaze
    rig.part("hhead", g, B.CREAM, outline=0.6)
    g = Geo().blob((34.6, -5.2, 66.2), (2.4, 1.5, 2.7))
    rig.part("hhead", g, EYE, highlight=False, outline=0.8)
    rig.joint("hpupil", "hhead", (35.4, -6.3, 65.8))
    g = Geo().sphere((35.5, -6.2, 66.0), 1.35, cuts=3)
    rig.part("hpupil", g, DARK, outline=0)
    rig.joint("hlid", "hhead", (35.0, -6.0, 66.0), hidden=True)
    g = Geo().blob((35.0, -6.2, 66.2), (2.6, 1.2, 2.9))
    rig.part("hlid", g, COAT_DK, outline=0.6)
    g = Geo().sphere((50.2, -4.2, 55.8), 1.2, cuts=3)                  # nostril
    rig.part("hhead", g, DARK, outline=0)
    g = Geo().capsule((44.0, -6.2, 58.8), (43.0, -6.0, 55.0), 1.0).capsule((43.0, -6.0, 55.0), (47.0, -5.6, 52.0), 1.0)
    g.capsule((33.0, -6.4, 70.0), (43.6, -6.4, 58.0), 1.0)
    rig.part("hhead", g, B.BLACK, outline=0.5)
    g = Geo().capsule((47.5, -5.4, 52.5), (47.5, 5.4, 52.5), 1.3)
    rig.part("hhead", g, B.BRASS, finish="metal", outline=0.8)
    rig.secondary("forelock", "hhead", (31.0, 0, 71.0), (37.0, 0, 64.0), max_deg=16, gain=1.2)
    g = Geo().capsule((31.0, -1.0, 71.0), (35.0, -1.5, 67.0), 2.6, 2.0).capsule((35.0, -1.5, 67.0), (37.5, -1.8, 63.5), 2.0, 1.0)
    rig.part("forelock", g, MANE, finish="hair")
    rig.secondary("tail", "horse", (-26, 0, 49), (-32, 0, 34), max_deg=16, gain=1.1)
    g = Geo().capsule((-26, 0, 49), (-31, 0, 43), 2.8, 3.4).capsule((-31, 0, 43), (-32, 0, 34), 3.4, 1.6)
    rig.part("tail", g, MANE, finish="hair")

    # the rider, 1.2x relative to the horse, scaled about the saddle
    rig.joint("rider", "horse", (-2, 0, 57), scale=1.2)
    rig.joint("ktorso", "rider", (-1, 0, 58))
    rig.joint("khead", "ktorso", (0, 0, 79))
    g = Geo().capsule((-1, -8.5, 58), (8, -11.5, 52), 5.2, 4.6)
    rig.part("rider", g, BREECH)                                     # white breeches
    g = Geo().capsule((8, -11.5, 53), (7, -11.5, 40), 4.8, 4.2)
    g.blob((9.5, -11.5, 38.0), (5.8, 4.2, 3.0), p=2.8)
    g.blob((7.6, -11.5, 53.0), (5.6, 5.0, 2.4), p=2.6)        # boot top
    rig.part("rider", g, B.BLACK, finish="gloss")
    g = Geo().lathe([(2.6, 0), (3.0, 0.4), (3.0, 1.4), (2.6, 1.8)], (9.5, -12.0, 34.6), segs=12)
    rig.part("rider", g, STEEL, finish="metal", outline=0.4)   # stirrup
    # torso: team coat, steel cuirass with brass rivets and a glint, coat tails
    g = Geo().blob((-1, 0, 69.5), (9.4, 10.4, 11.6), p=2.4, taper=(1.0, 1.06))
    rig.part("ktorso", g, team=True)
    # W2: folds down the coat's back (a big plain team field needs creases, W1 review)
    for pts in (((-4.0, 77.0), (-4.8, 71.0), (-4.2, 64.6)), ((-7.6, 75.0), (-8.4, 69.6), (-8.0, 64.4))):
        GW.team_line(rig, "ktorso", Geo().blob((-1, 0, 69.5), (9.4, 10.4, 11.6), p=2.4, taper=(1.0, 1.06)),
                     pts, 1.2)
    g = Geo().capsule((-1.0, -10.4, 79.0), (9.0, 6.0, 64.0), 2.0)
    rig.part("ktorso", g, B.CREAM, outline=0.5)                     # the cream sash
    g = Geo()
    for z in (75.0, 71.0, 67.0):
        g.sphere((9.8, -2.6, z), 1.25, cuts=2)       # W2: 0.9 -> 1.25 lu (they read at game scale)
    rig.part("ktorso", g, GILT, finish="metal", outline=0.3)
    g = Geo().blob((-0.6, 0, 63.4), (10.8, 11.6, 1.8), p=3.0)
    rig.part("ktorso", g, B.WOOD)
    rig.secondary("ktails", "ktorso", (-8.0, 0, 63.0), (-15.0, 0, 55.0), max_deg=16, gain=1.1)
    g = Geo().blob((-12.0, 0, 58.5), (6.0, 9.6, 3.2), p=2.6, rot=(0, -35, 0))
    rig.part("ktails", g, team=True)
    g = KD.shell((-12.0, 0, 58.5), (6.0, 9.6, 3.2), p=2.6, rot=(0, -35, 0), grow=0.3,
                 keep=(((-14.0, 0, 0), (1, 0, 0)),))
    look.team_part(rig, "ktails", g)                 # W2: the tails' team-dark turnbacks
    # head: face kit, moustache, helmet with a brass comb and a streaming team crest
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=MANE, c=(1.5, 0, 87), r=(8.8, 8.4, 8.6), cx=8.8, cz=87.0,
           nose=(10.4, -0.5, 85.8), eye_dy=(-3.6, 3.2), eye_r=(3.0, 2.8, 3.3), pupil_r=(1.2, 1.7, 2.0), mouth_x=9.6,
           mouth_dz=-5.2, mouth_w=4.2, capped=True, joint="khead", brow_hex=MANE)
    g = Geo().blob((9.4, -3.2, 82.6), (2.4, 3.8, 1.7), p=2.2, rot=(20, 0, 0))
    g.blob((9.4, 2.4, 82.6), (2.4, 3.8, 1.7), p=2.2, rot=(-20, 0, 0))
    g.blob((4.0, -8.4, 85.0), (3.0, 1.6, 5.0), p=2.2)                 # side whiskers
    rig.part("khead", g, MANE, finish="hair")
    rig.joint("hat", "khead", (0.0, 0, 92.0))
    g = Geo().blob((-0.5, 0, 96.0), (19.0, 7.0, 9.2), p=2.2)
    g.clip((0, 0, 91.0), (0, 0, -1))
    rig.part("hat", g, team=True)                                    # the bicorne, athwart
    g = KD.band_z((-0.5, 0, 96.0), (19.0, 7.0, 9.2), 91.0, 94.2, p=2.2, grow=0.3)
    look.team_part(rig, "hat", g)                                    # W2: a team-dark band (two tones)
    g = Geo().blob((-0.5, 0, 96.2), (19.6, 6.6, 9.8), p=2.2)
    g.clip((0, 0, 104.6), (0, 0, 1))
    rig.part("hat", g, B.CREAM, outline=0.5)                         # cream edge
    rig.secondary("crest", "hat", (2, 0, 104), (-10, 0, 110), max_deg=14, gain=1.2)
    g = Geo()
    for x, z, r in ((3.0, 104.0, 3.0), (-1.0, 106.5, 3.4), (-5.5, 108.0, 3.4), (-10.0, 108.0, 3.0), (-14.0, 106.0, 2.4)):
        g.blob((x, 0, z), (r * 1.2, r * 1.0, r * 1.0), p=2.1)
    rig.part("crest", g, B.CREAM, finish="hair")                     # cream plume along the crown
    g = Geo().blob((3.0, -7.4, 98.0), (2.6, 1.2, 2.6), p=2.2)
    rig.part("hat", g, team=True, outline=0.5)                       # cockade
    # W2: a gilt loop over the cockade and gilt tassels at the bicorne's points (the big team field breaks up)
    g = Geo().capsule((3.4, -7.6, 100.4), (4.6, -7.2, 104.2), 0.95)
    for x in (-18.4, 17.4):
        g.blob((x, -1.0, 93.6), (2.0, 2.0, 2.8), p=2.2, taper=(1.2, 0.7))
    rig.part("hat", g, GILT, finish="metal", outline=0.4)
    rig.joint("hat_loose", "root", (0.0, 0, 92.0), hidden=True)
    g = Geo().blob((-0.5, 0, 96.0), (19.0, 7.0, 9.2), p=2.2)
    g.clip((0, 0, 91.0), (0, 0, -1))
    rig.part("hat_loose", g, team=True)

    # far arm: reins
    rig.joint("karm_l", "ktorso", (0, 10.5, 77))
    rig.joint("kfore_l", "karm_l", (3, 12, 68))
    g = Geo().capsule((0, 10.5, 77), (3, 12, 68), 4.0, 3.6)
    rig.part("karm_l", g, team=True)
    GW.team_line(rig, "karm_l", Geo().capsule((0, 10.5, 77), (3, 12, 68), 4.0, 3.6),
                 [(-2.4, 72.8), (0.6, 72.0), (4.0, 71.2)], 1.2)        # W2: a crease across the sleeve
    g = Geo().capsule((3, 12, 68), (10, 11, 65.5), 3.6, 3.4).blob((10.5, 11, 65), (3.8, 3.8, 3.8), p=2.6)
    rig.part("kfore_l", g, B.CREAM)
    # near arm: team sleeve, cream gauntlet, sabre
    rig.joint("karm_r", "ktorso", (0, -10.5, 77))
    rig.joint("kfore_r", "karm_r", (3, -12, 68))
    rig.joint("sabre", "kfore_r", (SX, SY, SZ))
    g = Geo().capsule((0, -10.5, 77), (3, -12, 68), 4.2, 3.8)
    rig.part("karm_r", g, team=True)
    GW.team_line(rig, "karm_r", Geo().capsule((0, -10.5, 77), (3, -12, 68), 4.2, 3.8),
                 [(-2.6, 72.8), (0.6, 72.0), (4.2, 71.2)], 1.2)        # W2: a crease across the sleeve
    g = Geo().capsule((3, -12, 68), (8.5, -13, 66), 3.8, 3.6)
    g.blob((6.8, -12.6, 66.8), (3.6, 5.0, 5.0), p=2.4)
    rig.part("kfore_r", g, B.CREAM)
    for y in (-10.5, 10.5):   # team epaulettes with a cream fringe
        g = Geo().blob((-0.5, y * 1.02, 78.5), (6.8, 5.8, 4.6), p=2.4)
        rig.part("ktorso" if y > 0 else "karm_r", g, team=True)
        g = Geo().blob((-0.5, y * 1.06, 75.0), (6.6, 5.4, 1.8), p=2.6)
        rig.part("ktorso" if y > 0 else "karm_r", g, GILT, finish="metal", outline=0.5)   # epaulette fringe
    g = Geo().blob((SX + 0.6, SY, SZ), (3.8, 3.6, 3.8), p=2.3)    # fist
    rig.part("sabre", g, B.CREAM)
    back = [(SX - 1.2, SZ + 4.0), (SX - 0.8, SZ + 18), (SX + 0.8, SZ + 30), (SX + 3.8, SZ + 40),
            (SX + 7.0, SZ + SABRE)]
    edge = [(SX + 8.8, SZ + SABRE - 4.5), (SX + 6.8, SZ + 33), (SX + 4.6, SZ + 20),
            (SX + 3.2, SZ + 10), (SX + 2.4, SZ + 4.0)]
    g = Geo().slab(back + edge, SY - 1.2, 1.5)
    rig.part("sabre", g, BLADE, finish="metal", outline_hex="#6F7780")
    g = Geo().capsule((SX + 0.8, SY - 2.2, SZ + 7.0), (SX + 3.0, SY - 2.2, SZ + 34.0), 0.7)
    rig.part("sabre", g, "#8C96A2", finish="metal", outline=0, highlight=False)
    g = Geo().capsule((SX + 0.4, SY - 0.4, SZ - 5.0), (SX + 0.4, SY - 0.4, SZ + 3.0), 1.3)
    g.blob((SX + 2.6, SY - 1.4, SZ + 2.0), (4.6, 2.2, 3.0), p=2.2)
    g.clip((SX - 1.0, SY, SZ), (-1, 0, 0))
    rig.part("sabre", g, B.BRASS, finish="metal", outline=0.7)
    rig.track("sabreTip", "sabre", (SX + 7.0, SY, SZ + SABRE))
    _damage_spots(rig)
    _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at the Marshal's collar on the near side; his bicorne already carries a cream plume, so the hackle goes on the
    charger's headstall, and he already wears a cream sash, so the moving piece is the crimson aiguillette looping
    from his near shoulder."""
    rig.mark_spot_at("token", "karm_r", 3.0, 120.0, 11.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "hhead", (42.0, -2.0, 71.0), 20.0, 7, "hackle")
    rig.mark_spot_at("motion", "karm_r", -6.0, 124.0, 20.0, 10, "aiguillette", team=True, turn=-5, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. The shabraque (the largest
    team surface, under the rider's leg), the charger's neck, the rider's coat and the bicorne; a torn strip from the
    shabraque's cream edge."""
    rig.damage_spot_at("shabraque", "horse", -28.0, 58.0, 10.0, "cloth", team=True)
    rig.damage_spot_at("neck", "neck", 31.0, 82.0, 9.0, "hide", fill=COAT)
    rig.damage_spot_at("coat", "ktorso", -16.0, 104.0, 8.0, "cloth", team=True)   # the back, clear of the arm
    rig.damage_spot_at("hat", "hat", -14.0, 155.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("hem", "horse", -20.0, 41.0, 10.0, "cloth", kind="strip", fill=B.CREAM)


# -- poses ---------------------------------------------------------------------------------
SABRE_CHAIN = ("body", "horse", "rider", "ktorso", "karm_r", "kfore_r")


def sabre_at(pose, deg):
    """Points the sabre `deg` above the horizon, whatever its parents do."""
    chain = sum(pose.get(j, {}).get("r", 0.0) for j in SABRE_CHAIN)
    pose.setdefault("sabre", {})["r"] = deg - 90.0 - chain
    return pose


KR0, KF0 = 22.0, 46.0     # near arm at rest: the sabre sloped back against the shoulder
STANCE = {"karm_l": {"r": 22}, "kfore_l": {"r": 20}, "karm_r": {"r": KR0}, "kfore_r": {"r": KF0},
          "neck": {"r": -9}, "hhead": {"r": 7}}
IDLE_SABRE = 98.0
HX = (0.0, 0.0, 40.0)
HOOF_B = (-19.0, 0.0, 0.0)
H_BLINK = {"hlid": {"show": True}, "hpupil": {"hide": True}}


def _idle(f):
    # item 57 C4 (the idle_v3 keys on the idle.large table): the big charger breathes slowly, arches its neck on the
    # first breath (keys 1-2) and paws once on the second (key 4), snorting as the hoof comes down (key 5); the Marshal
    # sits a beat behind the breath and surveys the field: he shades his eyes with his free hand and turns his head
    # along the line (keys 3-5), the sabre on his shoulder
    c, sh, _ = M.IDLE_V3_KEYS[f]
    arch = [0.0, 0.7, 1.0, 0.3, 0.0, 0.0][f]
    paw = [0.0, 0.0, 0.0, 0.3, 1.0, 0.1][f]
    snort = [0.0, 0.0, 0.0, 0.0, 0.3, 1.0][f]
    look = [0.0, 0.0, 0.0, 0.6, 1.0, 0.7][f]
    pose = merge(STANCE, {
        "horse": {"z": -1.0 * c, "x": 0.5 * sh, "r": 0.6 * sh},
        "body": squash(-0.02 * c),
        "neck": {"r": 3.0 * c + 8 * arch - 6 * snort}, "hhead": {"r": -2.5 * c - 14 * arch + 6 * snort},
        "rider": {"z": -0.8 * c},
        "ktorso": {"r": -1.2 * c}, "khead": {"r": 1.0 * c - 4 * look, "rz": 14 * look},
        "karm_r": {"r": -2.0 * c},
        "karm_l": {"r": -80 * look}, "kfore_l": {"r": 95 * look},
        "tail": {"r": [0, 8, 12, -4, 4, 0][f]},
        "leg_fr": {"r": -1.0 * c - 1.0 * sh + 16 * paw}, "leg_fr2": {"r": -46 * paw},
        "leg_br": {"r": 1.0 * c - 1.0 * sh},
    })
    if f == 2:
        pose = merge(pose, F.expr("blink"))
    if f == 5:
        pose = merge(pose, H_BLINK)
    return sabre_at(pose, IDLE_SABRE - 1.5 * c)


# -- walk v3: G5 parade trot at ground speed (card 55 x 1.25 = 68.75 lu/s), 8 x 107.5 ms, 1.3x rig -----
SPEED = 68.75
GAIT = None


def _gait():
    global GAIT
    if GAIT is None:
        GAIT = GT.Gait(8, 860, SPEED, GT.quad_feet(LEGS, GT.TROT, scale=MS, x_off={"fr": -1.0, "fl": -1.0, "br": -1.0,
                                                                                    "bl": -1.0}),
                       0.48, lift=10.0, kick=4.0, reach=4.0, toe_off=0.0, heel_strike=0.0)
    return GAIT


def _walk(f, report=None):
    g = _gait()
    lagp = 2 * math.pi * (f - 1) / g.frames

    def extra(ctx):
        p = ctx["p"]
        post = -math.cos(2 * (lagp - ctx["low"] / 2))     # the rider posts a frame late
        return merge(STANCE, {
            "neck": {"r": -7 * math.cos(2 * p - 0.5)}, "hhead": {"r": 5 * math.cos(2 * p - 1.1)},
            "rider": {"z": 1.6 * post},
            "ktorso": {"r": -3.0 * post}, "khead": {"r": 2.0 * post},
            "karm_r": {"r": 3.0 * post}, "ktails": {"r": 7 * post}, "crest": {"r": 6 * post},
            "tail": {"r": 8 * math.sin(2 * p - 1.3)}, "forelock": {"r": 6 * math.cos(2 * p - 1.2)},
        })
    out = GT.quad_walk(RIG, f, g, {}, trunk="horse", base_z=-5.6, bob=2.0, beats=2, pitch=2.0, roll=1.5,
                       extra=extra, report=report)
    post = -math.cos(2 * (lagp - math.pi * g.stance / 2))
    return sabre_at(out, IDLE_SABRE + 5.0 * post)


# attack: 10 unique poses in the 12 heavy steps (moves.HEAVY_MELEE_MS), impact on pose 6
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#      shift  dip  coil HOLD leap  reach IMPACT skid follow settle
A_X = [-1.0, -3.0, -6.0, -8.0, 1.0, 5.0, 8.5, 8.0, 4.0, 1.0]       # B1': 4.5 horse lu less at the strike (was 13)
A_Z = [0.0, -1.5, -3.0, -4.0, 5.0, 7.0, 0.0, -1.0, 0.0, 0.0]
A_R = [3, 10, 18, 22, 14, 4, -6, -5, -2, 0]          # horse pitch: it rears for the call
A_Q = [-0.02, -0.05, -0.07, -0.08, 0.06, 0.04, -0.08, 0.02, 0.0, 0.0]
A_SX = [1.0, 1.0, 0.97, 0.96, 1.07, 1.05, 1.0, 1.0, 1.0, 1.0]
LFR = [(10, -20), (30, -70), (44, -96), (50, -104), (40, -80), (30, -40), (22, 0), (28, -4), (10, 0), (0, 0)]
LFL = [(6, -10), (24, -60), (36, -90), (42, -98), (34, -86), (26, -50), (16, 0), (22, 0), (6, 0), (0, 0)]
LBR = [(2, 0), (6, 4), (16, 8), (22, 10), (-32, 0), (-38, 12), (-18, 0), (6, 0), (2, 0), (0, 0)]
LBL = [(2, 0), (4, 2), (12, 6), (18, 8), (-36, 0), (-30, 16), (-14, 0), (10, 0), (4, 0), (0, 0)]
NECK = [2, -2, 6, 10, -6, -10, 6, 10, 4, 0]
HHEAD = [0, 4, -4, -6, 4, 6, -8, -10, -2, 0]
KT = [-2, -6, -10, -12, -2, -8, -20, -18, -6, 0]     # rider leans into the horse's rear, then the sweep
RZ = [0, 1.0, 2.5, 3.5, 2.0, 0.5, -1.5, -1.0, 0.0, 0.0]   # rises in the stirrups
KARM_R = [40, 80, 105, 112, 120, 70, 20, 0, 30, 26]
KFORE_R = [50, 60, 70, 74, 60, 20, 0, 10, 35, 48]
SAB = [100, 70, 45, 40, 80, 10, -10, -30, 20, IDLE_SABRE - 6]
A_TAIL = [0, 4, 8, 10, -12, -16, -8, 6, 4, 0]


def _attack_pose(f):
    pose = merge(STANCE, M.body_about(HX, x=A_X[f], z=A_Z[f], q=A_Q[f]), {
        "body": {"sx": A_SX[f]},
        "horse": {"r": A_R[f]},
        "leg_fr": {"r": LFR[f][0]}, "leg_fr2": {"r": LFR[f][1]},
        "leg_fl": {"r": LFL[f][0]}, "leg_fl2": {"r": LFL[f][1]},
        "leg_br": {"r": LBR[f][0]}, "leg_br2": {"r": LBR[f][1]},
        "leg_bl": {"r": LBL[f][0]}, "leg_bl2": {"r": LBL[f][1]},
        "neck": {"r": NECK[f]}, "hhead": {"r": HHEAD[f]},
        "rider": {"z": RZ[f]},
        "ktorso": {"r": KT[f]}, "khead": {"r": -0.5 * KT[f]},
        "karm_r": {"r": KARM_R[f] - KR0}, "kfore_r": {"r": KFORE_R[f] - KF0},
        "tail": {"r": A_TAIL[f]},
    })
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -0.8}})   # the call
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -0.8}})
    pose = sabre_at(pose, SAB[f])
    if f in (4, 5):
        pose["sabre"]["sz"] = 1.12
    return pose


TIP = (SX + 7.0, SY, SZ + SABRE)
SIN = (SX + 3.0, SY, SZ + SABRE * 0.45)
CUT = {"kind": "arc", "joint": "sabre", "inner": SIN, "outer": TIP, "color": BLADE, "taper": 0.2,
       "white": 0.3, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}
# W2: hollow smears (the outer band of the swept area and four speed lines): a filled crescent the size of the
# charger is one flat field, so the smear frames fell under the cavalry floors (micro 2.4 on B's sweep; 3.1 with
# band 0.4)
HOLLOW = {"band": 0.28, "lines": 4}


def _attack_clip():
    ov = {
        4: [dict(CUT, **{"from": 3}, **HOLLOW),
            {"kind": "dust", "ground": (-24.0, 0.0), "size_lu": 9.0, "puffs": 4, "seed": 61, "spread": 1.2,
             "dir": -1.0}],
        5: [dict(CUT, **{"from": 3, "t0": 0.2}, **HOLLOW)],
        6: [dict(CUT, **{"from": 5, "t1": 1.0, "lines": 2, "band": HOLLOW["band"]}),
            {"kind": "burst", "joint": "sabre", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
             "a0": -80.0, "arc": 160.0},
            {"kind": "dust", "ground": (32.0, 0.0), "size_lu": 10.0, "puffs": 5, "seed": 62, "spread": 1.2}],
        7: [{"kind": "dust", "ground": (36.0, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 63, "spread": 1.5}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS,
                  impact=6, smear=4, sequence=ATTACK_SEQ, overlays=ov, extra={"holdStep": 3})


# -- attacks B and C (ANIM_SPEC appendix B): unique frames 0, 8, 9 are A's (shift, follow, settle);
# 1-7 are new (gather, coil, HOLD, smear, smear, IMPACT, follow-through), played on A's steps.
VAR = {
    # backhand sweep at the gallop: the sabre drops low behind his knee, then sweeps forward and up
    "b": dict(
        X=[-2.0, -4.0, -5.0, 3.0, 8.0, 11.0, 10.0], Z=[-1.0, -2.0, -2.5, 2.0, 3.0, 0.0, -0.5],
        R=[3, 6, 7, 4, 0, -4, -3], Q=[-0.03, -0.05, -0.06, 0.04, 0.03, -0.07, 0.02],
        SXX=[1.0, 0.98, 0.97, 1.05, 1.04, 1.0, 1.0],
        FR=[(10, -24), (20, -40), (24, -50), (40, -60), (36, -30), (18, 0), (14, -2)],
        FL=[(6, -14), (14, -30), (18, -40), (30, -70), (30, -40), (12, 0), (10, 0)],
        BR=[(4, 2), (12, 6), (18, 8), (-24, 0), (-28, 6), (-12, 0), (0, 0)],
        BL=[(2, 2), (8, 4), (14, 6), (-28, 0), (-24, 10), (-10, 0), (2, 0)],
        NECK=[0, 4, 8, -6, -10, 4, 6], HH=[2, -2, -4, 4, 6, -6, -6],
        KT=[0, 4, 8, -4, -12, -18, -14], KRZ=[6, 14, 20, 6, -8, -14, -10], RZ=[0.5, 1.0, 1.5, 1.5, 1.0, -1.0, -0.5],
        ARM=[10, -20, -40, 20, 70, 95, 100], FORE=[30, 0, -10, 30, 40, 10, 20],
        SAB=[40, -100, -140, -40, 10, 25, 45], TAIL=[2, 6, 10, -10, -14, -8, 4]),
    # point thrust: the arm drawn back with the blade level at his hip, then a long lunge
    "c": dict(
        X=[-1.0, -3.0, -5.0, 0.0, 4.0, 7.0, 7.0], Z=[-0.5, -1.5, -2.5, 0.0, 1.0, -0.5, -0.5],   # B1': was 13
        R=[2, 4, 6, 2, -2, -5, -4], Q=[-0.02, -0.04, -0.06, 0.04, 0.03, -0.08, 0.02],
        SXX=[1.0, 1.0, 0.97, 1.04, 1.04, 1.02, 1.0],
        FR=[(4, -10), (8, -20), (12, -30), (30, -50), (34, -30), (20, 0), (16, 0)],
        FL=[(2, -6), (6, -14), (10, -24), (24, -60), (28, -40), (14, 0), (12, 0)],
        BR=[(4, 2), (10, 4), (18, 8), (-20, 0), (-26, 4), (-14, 0), (-4, 0)],
        BL=[(2, 0), (8, 2), (14, 6), (-24, 0), (-20, 8), (-12, 0), (-2, 0)],
        NECK=[0, 4, 8, -8, -12, -14, -8], HH=[0, -2, -4, 6, 8, 8, 4],
        KT=[2, 6, 10, -8, -20, -28, -22], KRZ=[0, 0, 0, 0, 0, 0, 0], RZ=[0.3, 0.8, 1.2, 1.0, 0.5, -1.0, -0.5],
        ARM=[60, 86, 102, 100, 90, 78, 72], FORE=[40, 46, 52, 25, 10, 8, 20],
        SAB=[40, 28, 15, -2, -8, -6, 10], TAIL=[0, 4, 8, -8, -12, -10, -2]),
}


def _var_pose(v, i):
    if i in (0, 8, 9):
        return _attack_pose(i)
    T = VAR[v]
    k = i - 1
    pose = merge(STANCE, M.body_about(HX, x=T["X"][k], z=T["Z"][k], q=T["Q"][k]), {
        "body": {"sx": T["SXX"][k]},
        "horse": {"r": T["R"][k]},
        "leg_fr": {"r": T["FR"][k][0]}, "leg_fr2": {"r": T["FR"][k][1]},
        "leg_fl": {"r": T["FL"][k][0]}, "leg_fl2": {"r": T["FL"][k][1]},
        "leg_br": {"r": T["BR"][k][0]}, "leg_br2": {"r": T["BR"][k][1]},
        "leg_bl": {"r": T["BL"][k][0]}, "leg_bl2": {"r": T["BL"][k][1]},
        "neck": {"r": T["NECK"][k]}, "hhead": {"r": T["HH"][k]},
        "rider": {"z": T["RZ"][k]},
        "ktorso": {"r": T["KT"][k], "rz": T["KRZ"][k]}, "khead": {"r": -0.5 * T["KT"][k], "rz": -0.5 * T["KRZ"][k]},
        "karm_r": {"r": T["ARM"][k] - KR0}, "kfore_r": {"r": T["FORE"][k] - KF0},
        "tail": {"r": T["TAIL"][k]},
    })
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.7}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -0.8}})
    pose = sabre_at(pose, T["SAB"][k])
    if k in (3, 4):
        pose["sabre"]["sz"] = 1.12
    return pose


THRUST = {"kind": "streak", "joint": "sabre", "point": TIP, "color": BLADE, "width_lu": 9.0, "white": 0.35}


def _attack_v(v):
    if v == "b":
        ov = {
            4: [dict(CUT, **{"from": 3, "t0": 0.0, "t1": 1.0}, **HOLLOW),
                {"kind": "dust", "ground": (-24.0, 0.0), "size_lu": 9.0, "puffs": 4, "seed": 64,
                 "spread": 1.2, "dir": -1.0}],
            5: [dict(CUT, **{"from": 3, "t0": 0.3, "t1": 1.0}, **HOLLOW)],
            6: [dict(CUT, **{"from": 5, "t1": 1.0, "lines": 2, "band": HOLLOW["band"]}),
                {"kind": "burst", "joint": "sabre", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
                 "a0": -40.0, "arc": 160.0},
                {"kind": "dust", "ground": (32.0, 0.0), "size_lu": 10.0, "puffs": 5, "seed": 65, "spread": 1.2}],
        }
    else:
        ov = {
            4: [dict(THRUST, **{"from": 3, "t0": 0.0, "t1": 1.0, "width_lu": 7.0})],     # W2: narrower (the floors)
            5: [dict(THRUST, **{"from": 3, "t0": 0.3, "t1": 1.0, "width_lu": 6.0})],
            6: [dict(THRUST, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 5.0}),
                {"kind": "burst", "joint": "sabre", "point": TIP, "r0_lu": 7.0, "r1_lu": 14.0, "n": 6,
                 "a0": -70.0, "arc": 140.0},
                {"kind": "dust", "ground": (34.0, 0.0), "size_lu": 10.0, "puffs": 5, "seed": 66, "spread": 1.2}],
        }
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip(f"attack_{v}", [_var_pose(v, i) for i in range(10)], M.HEAVY_MELEE_MS,
                  impact=6, smear=4, sequence=ATTACK_SEQ, overlays=ov, reuse=reuse)


def _hit(k):
    def recoil(a, shake):
        return {"body": dict(squash(-0.06 * max(a, 0)), x=-4.0 * max(a, 0) + 1.0 * min(a, 0)),
                "horse": {"r": 4 * a},
                "neck": {"r": 12 * a}, "hhead": {"r": -6 * a + 8 * shake, "rx": 10 * shake},
                "ktorso": {"r": 12 * a}, "khead": {"r": 8 * a},
                "karm_r": {"r": 16 * max(a, 0)}, "tail": {"r": 10 * a},
                "leg_br": {"r": -8 * max(a, 0)}, "leg_bl": {"r": -6 * max(a, 0)}}
    # item 57 C3 heavy beast: the blow lands a step late on the big charger, it shakes its head, the Marshal rocks back
    pose = M.hit_beast_v2(k, "heavy", STANCE, recoil, face_hurt=merge(F.expr("squeeze", "grit"), H_BLINK))
    return sabre_at(pose, IDLE_SABRE + 14 * M.HIT_V2["heavy"]["amt"][k])


# die (item 57 C2 on the slow heavy.l table, C10): the Legendary's own fall, the slowest of the Gunpowder horses. The
# charger's hind legs give first and it sinks back onto its haunches like a sitting dog, the forelegs still propping it
# (held), while the Marshal, upright in the saddle, raises the sabre in a last salute; then the forelegs fold and it
# goes down onto its chest with all four legs folded under it (the contact step, dust), the head and neck sinking
# forward last. The Marshal slides off backward as it goes down, lands on his seat behind it and lies back, the bicorne
# still on his head. (The Cuirassier is thrown, the Dragoon settles on the belly, the Hussar's horse rolls onto its
# side with him pitched over the neck; REV-MOTION push 2 nit 2: two white horses flat on their sides looked alike.)
DIE_NAME = "heavy.l"
DIE_CENTER = (-1.0, 0.0, 42.0)
DIE_LIE_Z = 29.5          # the barrel's pivot once the chest and the folded legs rest on the ground
RIDER_J = (-2.0, 0.0, 57.0)
#        struck buckle HAUNCH roll  CONTACT rebound head  lies
D_HR = [3.0, 10.0, 22.0, 10.0, 1.0, 1.5, 0.5, 0.5]         # pitch about the hind hooves (+ = nose up)
D_RX = [0.0, 0.0, 0.0, -18.0, -42.0, -38.0, -42.0, -42.0]  # the roll onto the side, the legs toward the viewer
D_X = [-2.0, -3.0, -4.0, -2.0, 0.0, 0.0, 0.0, 0.0]
D_Z = [0.0, -6.0, -15.0, -19.0, -24.0, -22.0, -24.5, -24.5]
D_Q = [-0.06, -0.03, -0.05, 0.0, -0.10, 0.03, -0.04, -0.02]
D_BH = [0.0, 0.5, 1.0, 1.45, 1.1, 1.0, 1.0, 1.0]           # the hinds folded under the haunch
D_BF = [0.0, 0.0, 0.0, 0.6, 1.0, 0.9, 1.0, 1.0]            # the forelegs fold under the chest as it goes down
D_HEAD = [0.0, 0.0, 0.1, 0.3, 0.5, 0.6, 1.0, 1.0]
# the Marshal: in the saddle (horse space) for poses 0-2, then in world space (d from rest, turn) as he slides off
D_RLOCAL = [-2.0, -6.0, -14.0]
D_RD = [None, None, None, (-46.0, -38.0), (-92.0, -71.0), (-94.0, -69.0), (-96.0, -72.0), (-96.0, -72.0)]
D_RR = [None, None, None, 28.0, 66.0, 60.0, 84.0, 86.0]
D_SABRE = [IDLE_SABRE + 6, IDLE_SABRE + 30, 150, 150, 200, 196, 200, 200]
D_KAR = [10, -40, -90, -40, 30, 26, 30, 30]
D_KFR = [0, 20, 10, 20, 0, 0, 0, 0]
D_KAL = [20, 30, 40, 100, 70, 64, 60, 60]
DUST_X = (10.0, -98.0)
SEED = 143


def _rider_world(body, d, r):
    """The rider joint's channels so its pivot moves by d = (dx, dz) lu from where it stands at rest and turns r
    degrees on screen, in world space (the body's pitch, roll, squash and the Legendary rest scale taken out)."""
    ch = body["body"]
    rot = Euler((math.radians(ch.get("rx", 0.0)), -math.radians(ch.get("r", 0.0)), math.radians(ch.get("rz", 0.0))),
                "XYZ").to_matrix()
    sq = Matrix.Diagonal((ch.get("sx", 1.0) * MS, ch.get("sy", 1.0) * MS, ch.get("sz", 1.0) * MS))
    pj = Vector(RIDER_J)
    loc = Vector((ch.get("x", 0.0), ch.get("y", 0.0), ch.get("z", 0.0)))
    off = (rot @ sq).inverted() @ (pj * MS + Vector((d[0], 0.0, d[1])) - loc) - pj
    e = (rot.inverted() @ Euler((0.0, -math.radians(r), 0.0), "XYZ").to_matrix()).to_euler("XYZ")
    return {"rider": {"x": off.x, "y": off.y, "z": off.z, "r": -math.degrees(e.y), "rx": math.degrees(e.x),
                      "rz": math.degrees(e.z)}}


def _die(k):
    hr = D_HR[k]
    bh, bf, head = D_BH[k], D_BF[k], D_HEAD[k]
    struck = 1.0 if k == 0 else 0.0
    side = 0.0                  # it no longer rolls onto its side (the legs fold under the chest instead)
    if k < 3:
        body = M.body_about(HOOF_B, x=D_X[k], z=D_Z[k], r=hr, rx=D_RX[k], q=D_Q[k])
    else:   # down onto the chest (moves.die_heavy "head" from its pose 3 on), as the Ursa Paladin's bear
        body = M.die_heavy(k, DIE_CENTER, lie_z=DIE_LIE_Z, height=HEIGHT_LU, end="head", scale=MS)
    pose = merge(STANCE, body, {
        # the forelegs prop straight while it sits (they take back the pitch), fold as it rolls, lie out on the side
        # the forelegs prop straight while it sits (they take back the pitch) and fold as it rolls; on its side the
        # legs stretch out along the ground, the fores ahead and the hinds behind (they never dig into the ground)
        "leg_fr": {"r": 6 * struck - 0.9 * hr * (1 - side) + 30 * bf + 66 * side},
        "leg_fr2": {"r": -110 * bf - 16 * side},
        "leg_fl": {"r": 4 * struck - 0.9 * hr * (1 - side) + 26 * bf + 54 * side},
        "leg_fl2": {"r": -100 * bf - 34 * side},
        "leg_br": {"r": -44 * bh * (1 - side) - 58 * side}, "leg_br2": {"r": 96 * bh * (1 - side) + 12 * side},
        "leg_bl": {"r": -40 * bh * (1 - side) - 46 * side}, "leg_bl2": {"r": 90 * bh * (1 - side) + 30 * side},
        "neck": {"r": 10 * struck - 6 * hr / 22.0 - 26 * head}, "hhead": {"r": -6 * struck + 10 * hr / 22.0 + 14 * head},
        "tail": {"r": [0, -10, -20, -6, -18, -14, -18, -18][k]},
        "karm_r": {"r": D_KAR[k]}, "kfore_r": {"r": D_KFR[k]}, "karm_l": {"r": D_KAL[k]},
    })
    if D_RD[k] is None:
        pose = merge(pose, {"rider": {"r": D_RLOCAL[k]}, "ktorso": {"r": -4 * min(1.0, k / 2.0)}})
    else:
        pose = merge(pose, _rider_world(body, D_RD[k], D_RR[k]), {"ktorso": {"r": -6}, "khead": {"r": 10}})
    pose = sabre_at(pose, D_SABRE[k])
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"), H_BLINK)
    elif k < 4:
        pose = merge(pose, F.expr("grit") if k == 2 else F.expr("o"))
    else:
        pose = merge(pose, F.expr("x", "tongue"), H_BLINK)
    return pose


def _die_clip():
    ov = {4: [M.ground_dust(DUST_X[0], size_lu=17, seed=SEED, puffs=4, spread=1.6, soft=True),
              M.ground_dust(DUST_X[1], size_lu=9.5, seed=SEED + 1, puffs=3, spread=1, soft=True)]}
    hp = M.heavy_path("side")
    path = [dict(r=D_HR[k], rx=D_RX[k]) for k in range(3)] + hp[3:]
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=DUST_X[0], path=path,
                      overlays=ov, stars_lu=HEIGHT_LU * 0.22)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.walk_clip("walk", RIG, _walk, _gait(), "rider"),
        _attack_clip(),
        _attack_v("b"),
        _attack_v("c"),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
