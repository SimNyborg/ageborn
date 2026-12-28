"""Dragoon: Gunpowder Age common heavy, Gunner (CONTENT_PLAN 5.4). Mounted carbine, range 90, splash, ~120 lu.

Look (A11, Gunpowder palette): a dark bay horse with a team shabraque (cream edge, a cream anchor) and a
black holster, ridden by a dragoon (1.2x, so he reads) in a team coat with cream facings, buff gauntlets,
tall black boots and a brass helmet with a long black horsehair mane and a team turban band. He carries
a short, stout carbine in his near fist.

"A viewer expects him to halt, aim the carbine from the saddle and fire a big smoke cloud while the
horse sidesteps, and to trot."

Animation (ANIM_SPEC G5 trot, appendix B for guns on horseback: aimed shot, low snap shot):
  idle      item 57 C4 (idle.large): slow breaths and a weight rock; the horse shakes its head, then the rider
            leans forward and pats its neck, the carbine upright on his thigh
  walk      walk v3 trot at ground speed (card 55 x 1.25 = 68.75 lu/s): diagonal pairs with planted
            hooves, the rider posting a frame late with the carbine upright, the mane trailing
  attack    AIMED SADDLE SHOT: the horse checks and sidesteps while he raises the carbine level and
            sights along it (the held extreme), BANG with a big smoke cloud, the kick throws the barrel
            up and the horse flinches, then he brings it back upright
  attack_b  LOW SNAP SHOT: leans out of the saddle over the horse's shoulder with the carbine pointed
            down at a close foe (the held extreme, a low silhouette), BANG, the cloud rolls along
            the ground
  wheel_back (items 51/52, extras sheet, unused until they ship) a short hop back after the shot: the horse
            gathers, rears a little and hops back with its forelegs tucked, lands and settles
  hit       C3 heavy beast: the horse shakes its head, the rider rocks back and squeezes his eyes
  die       heavy.m foundered (C2): the horse drops onto its knees, then settles on its belly, chin down; the
            dragoon slumps forward over its neck and stays there
"""
import math

from ageborn_art import aimed as AIMED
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

SLUG = "dragoon"
GAIT_NAME = "rider"
NAME = "Dragoon"
HEIGHT_LU = 120
YAW_DEG = -10.0
CANVAS = (480, 356)
FEET = (232, 312)
ANCHORS = {"head": (0, 116), "hitCenter": (0, 50), "muzzle": (52, 72)}
NO_RETIME = True

COAT = "#705C4E"       # dark bay (W2: a mid-value lit side, was #5E4E44)
COAT_DK = "#5A493F"
COAT_LT = "#88715F"    # W2: the bay's lit planes (neck crest)
POINTS = "#3A3230"     # dark lower legs
MANE = "#2C2826"
HOOF = "#2F2E30"
STEEL = "#B8C0C9"
DARK = "#23262E"
BLADE = "#C9D0D8"
EYE = "#FAF6EE"
NOSE = "#6E5A4E"
BRAID = "#CFC3A6"
BOOT = "#3A3638"       # W2: the rider's tall boots with a lit side (was rigs_gunpowder.BLACK)
HORSEHAIR = "#38363A"  # W2: the helmet's horsehair mane with a lit side (was rigs_gunpowder.BLACK)
HELM = "#B8A570"       # dull brass helmet

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Dragoon is the shabraque, the bay's neck, chest and legs, and the rider with his carbine:
# a team-dark band under the shabraque's brass studs, a team-dark turban band and team-dark epaulettes (the team zone
# in two tones), a leather breastplate strap with a brass boss across the chest, creases at the throat and over the
# forearm and a lighter plane on the neck's crest (big plain hide fields need bands and creases, W1 review), a
# lighter bay, boots and horsehair (dark materials need a lit side), larger braid dashes and studs.
DETAIL_STANDARD = True
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# the head (Track FACES, item 55 T-R2): the Gunpowder lean type (a long face, a long nose) with a short beard and his
# own moustache: the stern mounted musketeer, his eyes open (REVIEW job 8: the age's half-lidded slits repeated)
HEAD_TYPE = H.card("gunpowder", "lean", hair=None, moustache=None, beard="short", nose="long", nose_k=1.1,
                   brow="stern", lid=0.08, tone="warm")
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = {COAT: "hide", COAT_DK: "hide", COAT_LT: "hide", POINTS: "hide", MANE: "fur", HOOF: "bone",
                  STEEL: "iron", BLADE: "iron", NOSE: "hide", B.CREAM: "cloth", BRAID: "cloth", B.BRASS: "bronze",
                  B.WOOD: "leather", B.BLACK: "leather", BOOT: "leather", HORSEHAIR: "fur", HELM: "bronze",
                  B.GUNWOOD: "wood", B.GUNMETAL: "iron", B.SKIN: "skin", B.LEATHER: "leather", "team": "cloth"}

# sabre: joint in the near hand (rider space, rest pose); blade modelled pointing up (+Z)
SX, SY, SZ = 9.5, -14.0, 65.5
SABRE = 46.0
CARB = 30.0    # carbine barrel length from the fist


RIG = None
LEGS = {}


def build(rig):
    global RIG
    RIG = rig
    rig.joint("body", "root", (0, 0, 0))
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
    cap = Geo().blob((-3.5, 0, 43.0), (23.5, 14.4, 14.4), p=3.2, taper=(1.12, 0.92))
    cap.clip((0, 0, 26.0), (0, 0, -1))
    cf = F.Face(rig, "horse", [cap])
    rig.part("horse", cap, team=True)
    g = Geo().blob((-3.5, 0, 27.4), (24.2, 14.9, 2.0), p=3.4)
    g.blob((-26.6, 0, 39.0), (2.0, 14.6, 10.6), p=3.2)
    rig.part("horse", g, B.CREAM)
    g = Geo()
    for x in range(-22, 18, 4):                                # braid dashes on the edge (W2: larger)
        g.blob((x, -15.2, 29.0), (1.5, 0.7, 1.7), p=2.2, rot=(0, 30, 0))
    rig.part("horse", g, BRAID, outline=0)
    # W2: a team-dark band under the brass studs (the shabraque in two tones)
    g = KD.band_z((-3.5, 0, 43.0), (23.5, 14.4, 14.4), 30.8, 36.6, p=3.2, taper=(1.12, 0.92), grow=0.3)
    look.team_part(rig, "horse", g)
    g = G.anchor(cf, Geo(), K.scr(cf, (-6.0, -14.0, 40.5)), s=1.45, w=1.7)
    rig.part("horse", g, B.CREAM, highlight=False, outline=0)
    g = Geo()
    for x in (-18, -8, 2, 12):
        g.sphere((x, -14.9, 33.8), 1.45, cuts=3)
    rig.part("horse", g, B.BRASS, finish="metal", outline=0.8)
    # W2: a leather breastplate strap across the chest with a brass boss, the bay's creases and lit planes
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
    # W2: a lighter plane along the neck's crest and two creases at the throat
    g = Geo().capsule((19.0, -1.2, 51.5), (28.4, -1.0, 67.0), 6.2, 4.4)
    g.clip((0, -7.4, 0), (0, -1, 0))
    rig.part("neck", g, COAT_LT, outline=0)
    neck = Geo().capsule((20, 0, 46), (31, 0, 64), 9.2, 6.8)
    KD.surface_line(rig, "neck", neck, [(29.5, 47.0), (33.0, 51.5), (35.5, 55.5)], 1.0, COAT_DK)
    neck = Geo().capsule((20, 0, 46), (31, 0, 64), 9.2, 6.8)
    KD.surface_line(rig, "neck", neck, [(26.5, 44.5), (29.6, 48.6), (31.8, 52.0)], 1.0, COAT_DK)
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
    rig.part("rider", g, team=True)                                 # team riding breeches
    g = Geo().capsule((8, -11.5, 53), (7, -11.5, 40), 4.8, 4.2)
    g.blob((9.5, -11.5, 38.0), (5.8, 4.2, 3.0), p=2.8)
    g.blob((7.6, -11.5, 53.0), (5.6, 5.0, 2.4), p=2.6)        # boot top
    rig.part("rider", g, BOOT, finish="gloss")
    g = Geo().lathe([(2.6, 0), (3.0, 0.4), (3.0, 1.4), (2.6, 1.8)], (9.5, -12.0, 34.6), segs=12)
    rig.part("rider", g, STEEL, finish="metal", outline=0.4)   # stirrup
    # torso: team coat, steel cuirass with brass rivets and a glint, coat tails
    g = Geo().blob((-1, 0, 69.5), (9.4, 10.4, 11.6), p=2.4, taper=(1.0, 1.06))
    rig.part("ktorso", g, team=True)
    g = Geo().blob((7.6, -1.0, 70.5), (2.8, 5.2, 8.0), p=2.6)
    g.clip((6.8, 0, 0), (-1, 0, 0))
    rig.part("ktorso", g, B.CREAM, outline=0.5)                     # cream facings
    g = Geo().capsule((-1.0, 9.6, 79.0), (8.0, -6.0, 64.0), 1.4)
    rig.part("ktorso", g, B.CREAM, outline=0.5)                     # carbine belt
    g = Geo().blob((-0.6, 0, 63.4), (10.8, 11.6, 1.8), p=3.0)
    rig.part("ktorso", g, B.WOOD)
    rig.secondary("ktails", "ktorso", (-8.0, 0, 63.0), (-15.0, 0, 55.0), max_deg=16, gain=1.1)
    g = Geo().blob((-12.0, 0, 58.5), (6.0, 9.6, 3.2), p=2.6, rot=(0, -35, 0))
    rig.part("ktails", g, team=True)
    # head: face kit, moustache, helmet with a brass comb and a streaming team crest
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=MANE, c=(1.5, 0, 87), r=(8.8, 8.4, 8.6), cx=8.8, cz=87.0,
           nose=(10.4, -0.5, 85.8), eye_dy=(-3.6, 3.2), eye_r=(3.0, 2.8, 3.3), pupil_r=(1.2, 1.7, 2.0), mouth_x=9.6,
           mouth_dz=-5.2, mouth_w=4.2, capped=True, joint="khead", brow_hex=MANE)
    g = Geo().blob((9.4, -3.2, 82.6), (2.4, 3.8, 1.7), p=2.2, rot=(20, 0, 0))
    g.blob((9.4, 2.4, 82.6), (2.4, 3.8, 1.7), p=2.2, rot=(-20, 0, 0))
    rig.part("khead", g, MANE, finish="hair")
    g = Geo().blob((0.4, 0, 92.8), (9.6, 9.4, 8.2), p=2.4)
    g.clip((0, 0, 91.6), (0, 0, -1))
    g.lathe([(0, -0.6), (8.4, -0.6), (9.2, 0.0), (8.4, 0.6), (0, 0.6)], (3.2, 0, 92.0), segs=24,
            squash=(1.0, 0.9), rot=(0, -8, 0))   # peak
    rig.part("khead", g, HELM, finish="metal")                       # dull brass helmet
    g = Geo().lathe([(9.4, 0), (9.9, 0.3), (9.9, 2.6), (9.4, 2.9)], (0.4, 0, 91.8), segs=24)
    look.team_part(rig, "khead", g)                                 # team turban band (W2: team-dark)
    g = Geo().blob((0.0, 0, 100.4), (8.6, 2.3, 3.6), p=2.4)        # comb
    rig.part("khead", g, HELM, finish="metal", outline=0.7)
    rig.secondary("crest", "khead", (-2, 0, 102), (-22, 0, 82), max_deg=14, gain=1.2)
    g = Geo()
    for x, z, r in ((2.0, 103.0, 3.0), (-4.0, 103.0, 3.6), (-10.0, 99.0, 3.8), (-15.0, 93.0, 3.4),
                    (-18.5, 86.0, 2.8), (-20.0, 80.0, 2.0)):
        g.blob((x * 1.1, 0, 100.0 + (z - 100.0) * 1.25), (r * 1.3, r * 0.9, r * 1.3), p=2.1)
    rig.part("crest", g, HORSEHAIR, finish="hair")                  # black horsehair mane

    # far arm: reins
    rig.joint("karm_l", "ktorso", (0, 10.5, 77))
    rig.joint("kfore_l", "karm_l", (3, 12, 68))
    g = Geo().capsule((0, 10.5, 77), (3, 12, 68), 4.0, 3.6)
    rig.part("karm_l", g, team=True)
    g = Geo().capsule((3, 12, 68), (10, 11, 65.5), 3.6, 3.4).blob((10.5, 11, 65), (3.8, 3.8, 3.8), p=2.6)
    rig.part("kfore_l", g, B.CREAM)
    # near arm: team sleeve, cream gauntlet, sabre
    rig.joint("karm_r", "ktorso", (0, -10.5, 77))
    rig.joint("kfore_r", "karm_r", (3, -12, 68))
    rig.joint("sabre", "kfore_r", (SX, SY, SZ))
    g = Geo().capsule((0, -10.5, 77), (3, -12, 68), 4.2, 3.8)
    rig.part("karm_r", g, team=True)
    g = Geo().capsule((3, -12, 68), (8.5, -13, 66), 3.8, 3.6)
    g.blob((6.8, -12.6, 66.8), (3.6, 5.0, 5.0), p=2.4)
    rig.part("kfore_r", g, B.CREAM)
    for y in (-10.5, 10.5):   # team epaulettes with a cream fringe (W2: team-dark)
        g = Geo().blob((-0.5, y * 1.02, 78.5), (6.8, 5.8, 4.6), p=2.4)
        look.team_part(rig, "ktorso" if y > 0 else "karm_r", g)
        g = Geo().blob((-0.5, y * 1.06, 75.0), (6.4, 5.2, 1.4), p=2.6)
        rig.part("ktorso" if y > 0 else "karm_r", g, B.CREAM, outline=0.5)
    g = Geo().blob((SX + 0.6, SY, SZ), (3.8, 3.6, 3.8), p=2.3)    # fist
    rig.part("sabre", g, B.CREAM)
    # the carbine, modelled pointing up from the fist (the sabre joint keeps its helpers)
    g = Geo().blob((SX + 0.6, SY - 0.6, SZ - 7.0), (2.2, 2.0, 7.0), p=2.6, rot=(0, -10, 0), taper=(1.0, 0.8))
    g.capsule((SX + 0.6, SY - 0.6, SZ - 1.0), (SX + 1.4, SY - 0.6, SZ + CARB * 0.72), 1.9, 1.5)
    rig.part("sabre", g, B.GUNWOOD)
    g = Geo().capsule((SX + 1.8, SY - 0.6, SZ + 3.0), (SX + 2.0, SY - 0.6, SZ + CARB), 1.35, 1.25)
    rig.part("sabre", g, B.GUNMETAL, finish="metal", outline=0.9)
    g = Geo().blob((SX + 2.2, SY - 1.2, SZ + 3.0), (1.6, 1.4, 2.4), p=2.4)
    g.capsule((SX + 1.0, SY - 0.6, SZ + CARB * 0.5), (SX + 2.4, SY - 0.6, SZ + CARB * 0.5), 1.9)
    rig.part("sabre", g, B.BRASS, finish="metal", outline=0.6)
    TIPC = (SX + 2.0, SY, SZ + CARB + 1.0)
    rig.track("muzzle", "sabre", TIPC)
    rig.joint("flash", "sabre", TIPC, hidden=True)
    g = Geo().blob((TIPC[0], TIPC[1] - 1, TIPC[2] + 7.0), (3.4, 2.0, 8.0), p=2.0)
    g.blob((TIPC[0] + 2.6, TIPC[1] - 1, TIPC[2] + 4.5), (2.0, 1.8, 5.0), p=2.0, rot=(0, 38, 0))
    g.blob((TIPC[0] - 2.6, TIPC[1] - 1, TIPC[2] + 4.5), (2.0, 1.8, 5.0), p=2.0, rot=(0, -38, 0))
    rig.part("flash", g, glow=B.FIRE, outline=0)
    g = Geo().blob((TIPC[0], TIPC[1] - 2, TIPC[2] + 4.6), (2.0, 1.8, 4.6), p=2.0)
    rig.part("flash", g, glow=B.FLASH_CORE, outline=0)
    G.smoke_cloud(rig, "root", (64.0, -18.0, 72.0), size=1.15)
    G.smoke_cloud(rig, "root", (58.0, -18.0, 40.0), size=1.1, name="smoke_lo")
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at the rider's collar on the near side, the white hackle on the side of the brass helmet, in front of its black
    horsehair mane, and the crimson sash at the rider's waist, hanging over the saddle."""
    rig.mark_spot_at("token", "karm_r", 0.0, 81.0, 9.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "khead", (-3.0, -2.0, 104.0), 16.0, 7, "hackle")
    rig.mark_spot_at("motion", "ktorso", -2.0, 62.0, 18.0, 10, "sash", turn=-20, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. The shabraque (the largest team
    surface, under the rider's leg), the bay's neck, the rider's coat skirt over the saddle (his chest hides behind
    the carbine arm), the brass helmet; a torn strip from the shabraque's cream edge."""
    rig.damage_spot_at("shabraque", "horse", -12.0, 42.0, 9.0, "cloth", team=True)
    rig.damage_spot_at("neck", "neck", 24.0, 54.0, 7.0, "hide", fill=COAT)
    rig.damage_spot_at("coat", "ktorso", -8.0, 66.0, 6.0, "cloth", team=True)    # the skirt, clear of the arm
    rig.damage_spot_at("helmet", "khead", -2.0, 110.0, 5.0, "metal", fill=HELM)
    rig.damage_spot_at("hem", "horse", -14.0, 27.0, 9.0, "cloth", kind="strip", fill=B.CREAM)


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
IDLE_SABRE = 92.0
HX = (0.0, 0.0, 40.0)
HOOF_B = (-19.0, 0.0, 0.0)
H_BLINK = {"hlid": {"show": True}, "hpupil": {"hide": True}}


def _idle(f):
    # item 57 C4 (the idle_v3 keys on the idle.large table): the horse breathes slowly and rocks its weight; on the
    # first breath it shakes its head, the mane flying (key 2); on the second the dragoon leans forward and pats its
    # neck (key 4) and sits back (key 5), the carbine upright on his thigh
    c, sh, _ = M.IDLE_V3_KEYS[f]
    shake = [0.0, 0.0, 1.0, 0.0, 0.0, 0.0][f]
    pat = [0.0, 0.0, 0.0, 0.3, 1.0, 0.2][f]
    pose = merge(STANCE, {
        "horse": {"z": -1.0 * c, "x": 0.6 * sh, "r": 0.8 * sh},
        "body": squash(-0.02 * c),
        "neck": {"r": 3.0 * c + 4 * shake}, "hhead": {"r": -2.5 * c - 4 * shake, "rx": 18 * shake},
        "rider": {"z": -0.8 * c},
        "ktorso": {"r": -1.2 * c - 10 * pat}, "khead": {"r": 1.0 * c + 4 * pat},
        "karm_l": {"r": -30 * pat}, "kfore_l": {"r": -20 * pat},
        "karm_r": {"r": -2.0 * c},
        "tail": {"r": [0, 6, -6, -4, 4, 0][f]},
        "leg_fr": {"r": -1.0 * c - 1.0 * sh}, "leg_br": {"r": 1.0 * c - 1.0 * sh},
    })
    if f == 2:
        pose = merge(pose, H_BLINK)
    if f == 4:
        pose = merge(pose, F.expr("blink"))
    return sabre_at(pose, IDLE_SABRE - 1.5 * c)


# -- walk v3: G5 trot at ground speed (card 55 x 1.25 = 68.75 lu/s), 8 x 97.5 ms ---------------------
SPEED = 68.75
GAIT = None


def _gait():
    global GAIT
    if GAIT is None:
        GAIT = GT.Gait(8, 780, SPEED, GT.quad_feet(LEGS, GT.TROT, x_off={"fr": -1.0, "fl": -1.0, "br": -1.0,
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
            "karm_r": {"r": 3.0 * post}, "ktails": {"r": 6 * post}, "crest": {"r": 5 * post},
            "tail": {"r": 8 * math.sin(2 * p - 1.3)}, "forelock": {"r": 6 * math.cos(2 * p - 1.2)},
        })
    out = GT.quad_walk(RIG, f, g, {}, trunk="horse", base_z=-5.6, bob=2.0, beats=2, pitch=2.0, roll=1.5,
                       extra=extra, report=report)
    post = -math.cos(2 * (lagp - math.pi * g.stance / 2))
    return sabre_at(out, IDLE_SABRE + 5.0 * post)


# attack: 10 unique poses in the 12 heavy steps (moves.HEAVY_MELEE_MS), the shot on pose 6, the aim held on 3
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#      shift check raise HOLD  tight squeeze FIRE kick lower settle
A_X = [-0.5, -2.0, -2.5, -2.5, -2.5, -2.5, -4.0, -4.5, -2.0, 0.0]
A_R = [1, 2, 1, 0, 0, 0, 2, 3, 1, 0]                   # horse pitch (it flinches on the shot)
LFR = [(4, -8), (-6, 0), (-4, 0), (-2, 0), (-2, 0), (-2, 0), (10, -20), (6, -8), (2, 0), (0, 0)]
LFL = [(0, 0), (8, -18), (4, -6), (2, 0), (2, 0), (2, 0), (-4, 0), (-2, 0), (0, 0), (0, 0)]
LBR = [(2, 0), (10, 6), (8, 4), (6, 2), (6, 2), (6, 2), (12, 6), (8, 2), (4, 0), (0, 0)]
LBL = [(2, 0), (-6, 0), (-4, 0), (-2, 0), (-2, 0), (-2, 0), (-8, 0), (-4, 0), (0, 0), (0, 0)]
NECK = [0, 6, 4, 2, 2, 2, 14, 10, 4, 0]
HHEAD = [0, -4, -2, 0, 0, 0, -10, -6, -2, 0]
KT = [0, -2, -4, -6, -7, -7, 6, 8, 2, 0]               # rider lean (+ = back)
KARM_R = [26, 60, 90, 96, 97, 97, 104, 110, 70, 24]
KFORE_R = [48, 40, 30, 28, 27, 27, 40, 60, 60, 48]
SAB = [96, 60, 20, 2, 1, 1, 8, 32, 70, IDLE_SABRE]
A_TAIL = [0, 4, 6, 4, 4, 4, -6, -4, 0, 0]


# down-aimed shots (queue item 44, ageborn_art/aimed.py; the "down" target, 35 degrees below the facing): a turn of
# `turn` degrees (negative: down) tips the carbine in the fist, lowers the arm with it, leans the rider forward over
# the horse's shoulder and drops his head along the barrel; the cloud billows lower in front of the lowered muzzle.
AIM_ARM, AIM_LEAN, AIM_HEAD, AIM_SMOKE = 0.5, 0.25, 0.3, 0.4
AIM_W = [0.0, 0.4, 0.85, 1.0, 1.0, 1.0, 1.0, 0.7, 0.3, 0.0]       # per unique frame of A; the shot is frame 6
AIM_W_B = [0.0, 0.4, 0.85, 1.0, 1.0, 1.0, 1.0, 0.7, 0.0, 0.0]     # B (frames 0, 8 and 9 are A's)


def _attack_pose(f, turn=0.0):
    pose = merge(STANCE, M.body_about(HX, x=A_X[f]), {
        "horse": {"r": A_R[f]},
        "leg_fr": {"r": LFR[f][0]}, "leg_fr2": {"r": LFR[f][1]},
        "leg_fl": {"r": LFL[f][0]}, "leg_fl2": {"r": LFL[f][1]},
        "leg_br": {"r": LBR[f][0]}, "leg_br2": {"r": LBR[f][1]},
        "leg_bl": {"r": LBL[f][0]}, "leg_bl2": {"r": LBL[f][1]},
        "neck": {"r": NECK[f]}, "hhead": {"r": HHEAD[f]},
        "ktorso": {"r": KT[f] + AIM_LEAN * turn},
        "khead": {"r": -0.5 * KT[f] - (6 if 3 <= f <= 5 else 0) + AIM_HEAD * turn},
        "karm_r": {"r": KARM_R[f] - KR0 + AIM_ARM * turn}, "kfore_r": {"r": KFORE_R[f] - KF0},
        "tail": {"r": A_TAIL[f]},
        "flash": {"show": f == 6},
        "smoke": {"show": f in (7, 8), "s": [1, 1, 1, 1, 1, 1, 1, 0.9, 1.1, 1][f],
                  "x": [0, 0, 0, 0, 0, 0, 0, 0, 6, 0][f],
                  "z": [0, 0, 0, 0, 0, 0, 0, 0, 5, 0][f] + AIM_SMOKE * min(turn, 0.0)},
    })
    if f in (2, 3, 4, 5):
        pose = merge(pose, F.expr("squeeze", "grit"), {"brow": {"z": -0.7}})
    elif f in (6, 7):
        pose = merge(pose, F.expr("squeeze", "yell"))
    if f in (6, 7):
        pose = merge(pose, H_BLINK)
    return sabre_at(pose, SAB[f] + turn)


def _attack_clip():
    ov = {6: [{"kind": "burst", "joint": "sabre", "point": (SX + 2.0, SY, SZ + CARB + 1.0), "r0_lu": 8.0,
               "r1_lu": 15.0, "n": 6, "a0": -70.0, "arc": 140.0, "color": "#FFF4D6"}],
          1: [{"kind": "dust", "ground": (20.0, 0.0), "size_lu": 7.0, "puffs": 3, "seed": 71, "spread": 1.0}]}
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=ov, extra={"holdStep": 3})


# attack B: the low snap shot, leaning out over the horse's shoulder (frames 0, 8, 9 are A's)
B_KT = [0, -8, -16, -20, -21, -21, -14, -10, 0, 0]
B_ARM = [26, 40, 52, 50, 50, 50, 58, 70, 70, 24]
B_FORE = [48, 10, -6, -10, -10, -10, 2, 20, 60, 48]
B_SAB = [96, 20, -14, -24, -25, -25, -18, 4, 70, IDLE_SABRE]
B_RZ = [0, -0.5, -1.5, -2.0, -2.0, -2.0, -1.0, -0.5, 0.0, 0.0]


def _b_pose(f, turn=0.0):
    if f in (0, 8, 9):
        return _attack_pose(f)
    pose = merge(_attack_pose(f), {
        "ktorso": {"r": B_KT[f] + AIM_LEAN * turn, "rz": -8}, "khead": {"r": -0.4 * B_KT[f] + AIM_HEAD * turn},
        "rider": {"z": B_RZ[f]},
        "karm_r": {"r": B_ARM[f] - KR0 + AIM_ARM * turn}, "kfore_r": {"r": B_FORE[f] - KF0},
        "smoke": {"hide": True},
        "smoke_lo": {"show": f in (7,), "s": 1.0},
        "neck": {"r": [0, 4, 8, 10, 10, 10, 16, 12, 4, 0][f]},
    })
    return sabre_at(pose, B_SAB[f] + turn)


def _attack_b():
    ov = {6: [{"kind": "burst", "joint": "sabre", "point": (SX + 2.0, SY, SZ + CARB + 1.0), "r0_lu": 8.0,
               "r1_lu": 15.0, "n": 6, "a0": -70.0, "arc": 140.0, "color": "#FFF4D6"}],
          7: [{"kind": "dust", "ground": (30.0, 0.0), "size_lu": 9.0, "puffs": 4, "seed": 72, "spread": 1.2}]}
    return M.clip("attack_b", [_b_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=ov, reuse={0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9)},
                  extra={"holdStep": 3})


# items 51/52 `wheel_back` (W2): gather, push, air, land, settle (6 poses, 500 ms, not looped)
WB_X = [0.0, -1.0, -5.0, -9.0, -11.0, -11.0]
WB_Z = [0.0, -1.5, 3.5, 4.0, 0.0, 0.0]
WB_R = [0, -2, 8, 6, -2, 0]                  # horse pitch (+: the forehand rises)
WB_LF = [(0, 0), (6, -10), (30, -60), (20, -40), (-4, 4), (0, 0)]
WB_LB = [(0, 0), (10, 4), (-10, -6), (-6, -4), (4, 2), (0, 0)]
WB_NECK = [0, 6, 14, 8, 2, 0]
WB_HH = [0, -4, -10, -6, 0, 0]
WB_KT = [0, 2, 6, 4, 0, 0]


def _wheel_back(k):
    pose = merge(STANCE, M.body_about(HX, x=WB_X[k], z=WB_Z[k], r=WB_R[k]), {
        "leg_fr": {"r": WB_LF[k][0]}, "leg_fr2": {"r": WB_LF[k][1]},
        "leg_fl": {"r": WB_LF[k][0] - 4}, "leg_fl2": {"r": WB_LF[k][1] + 6},
        "leg_br": {"r": WB_LB[k][0]}, "leg_br2": {"r": WB_LB[k][1]},
        "leg_bl": {"r": WB_LB[k][0] + 3}, "leg_bl2": {"r": WB_LB[k][1]},
        "neck": {"r": WB_NECK[k]}, "hhead": {"r": WB_HH[k]},
        "ktorso": {"r": WB_KT[k]}, "khead": {"r": -0.5 * WB_KT[k]},
        "tail": {"r": [0, 6, 14, 10, -4, 0][k]},
    })
    if k in (2, 3):
        pose = merge(pose, F.expr("grit"))
    return sabre_at(pose, IDLE_SABRE + [0, 4, 10, 6, -2, 0][k])


def _hit(k):
    def recoil(a, shake):
        return {"body": dict(squash(-0.06 * max(a, 0)), x=-4.0 * max(a, 0) + 1.0 * min(a, 0)),
                "horse": {"r": 4 * a},
                "neck": {"r": 12 * a}, "hhead": {"r": -6 * a + 8 * shake, "rx": 10 * shake},
                "ktorso": {"r": 12 * a}, "khead": {"r": 8 * a},
                "karm_r": {"r": 16 * max(a, 0)}, "tail": {"r": 10 * a},
                "leg_br": {"r": -8 * max(a, 0)}, "leg_bl": {"r": -6 * max(a, 0)}}
    # item 57 C3 heavy beast: the blow lands a step late, the horse shakes its head, the rider rocks back
    pose = M.hit_beast_v2(k, "heavy", STANCE, recoil, face_hurt=merge(F.expr("squeeze", "grit"), H_BLINK))
    return sabre_at(pose, IDLE_SABRE + 14 * M.HIT_V2["heavy"]["amt"][k])


# die (item 57 C2, heavy.m) foundered: the horse takes the blow, its forelegs buckle and it drops onto its knees, nose
# down (held); the hinds give and it settles onto its belly with its chin on the ground (the contact step, dust). The
# dragoon is not thrown: he slumps forward over the horse's neck and stays there, the carbine hanging from his hand
#        struck buckle KNEEL kneel hinds FLAT bounce lie
DIE_NAME = "heavy.m"
D_HR = [3, -6, -14, -13, -6, -2, -3, -2]
D_Z = [0, 0, 0, 0, -11, -15.5, -13.5, -15]
D_X = [-2, 0, 2, 2, 3, 3, 3, 3]
D_Q = [-0.08, 0.02, -0.06, 0.0, 0.02, -0.12, 0.04, -0.02]
D_LF = [(4, -6), (16, -50), (30, -105), (30, -105), (34, -115), (38, -128), (36, -124), (38, -128)]
D_LB = [(-4, 0), (-2, 0), (2, -6), (2, -6), (-26, 70), (-50, 120), (-48, 116), (-50, 120)]
D_NECK = [12, -6, -18, -16, -24, -42, -36, -44]
D_HH = [-6, 6, 10, 8, 12, 16, 12, 16]
D_TAIL = [0, 10, -6, -4, -10, -20, -16, -20]
D_RX = [0, 0, 1, 1, 2, 3, 3, 3]
D_RZ = [0, 0, 0, 0, -1, -2, -1.5, -2]
D_RR = [5, -4, -16, -18, -18, -24, -20, -26]
D_KAL = [20, 10, -10, -16, -30, -50, -44, -52]
D_KAR = [10, 0, -20, -24, -36, -60, -52, -62]
D_KT = [8, -4, -10, -10, -14, -24, -20, -26]
D_KH = [6, -4, -6, -6, -10, -16, -12, -18]
D_SABRE = [IDLE_SABRE + 8, IDLE_SABRE - 12, 30, 20, -20, -70, -62, -76]
DUST_X = (18.0, 50.0)
SEED = 96


def _die(k):
    pose = merge(STANCE, M.body_about(HOOF_B, x=D_X[k], z=D_Z[k], r=D_HR[k], q=D_Q[k]), {
        "leg_fr": {"r": D_LF[k][0]}, "leg_fr2": {"r": D_LF[k][1]},
        "leg_fl": {"r": D_LF[k][0] - 6}, "leg_fl2": {"r": D_LF[k][1] - 8},
        "leg_br": {"r": D_LB[k][0]}, "leg_br2": {"r": D_LB[k][1]},
        "leg_bl": {"r": D_LB[k][0] - 4}, "leg_bl2": {"r": D_LB[k][1] + 6},
        "neck": {"r": D_NECK[k]}, "hhead": {"r": D_HH[k]},
        "tail": {"r": D_TAIL[k]},
        "rider": {"x": D_RX[k], "z": D_RZ[k], "r": D_RR[k] - D_HR[k]},
        "karm_l": {"r": D_KAL[k]}, "karm_r": {"r": D_KAR[k]},
        "ktorso": {"r": D_KT[k]}, "khead": {"r": D_KH[k]},
    })
    pose = sabre_at(pose, D_SABRE[k])
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"), H_BLINK)
    elif k < 4:
        pose = merge(pose, F.expr("o"))
    else:
        pose = merge(pose, F.expr("x", "tongue"), H_BLINK)
    return pose


def _die_clip():
    ov = {4: [M.ground_dust(DUST_X[0], size_lu=12.5, seed=SEED, puffs=4, spread=1.5, soft=True),
              M.ground_dust(DUST_X[1], size_lu=9.5, seed=SEED + 1, puffs=3, spread=1, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=DUST_X[0],
                      path=[dict(r=r, rx=0.0) for r in D_HR], overlays=ov, stars_lu=HEIGHT_LU * 0.25)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed down about 35 degrees at close foes (both attacks; the extras sheet)
    aimed_a = AIMED.variants(RIG, attack, _attack_pose, AIM_W, aims=("down",))
    aimed_b = AIMED.variants(RIG, attack_b, _b_pose, AIM_W_B, aims=("down",))
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.walk_clip("walk", RIG, _walk, _gait(), "rider"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b + [
        M.clip("wheel_back", [_wheel_back(k) for k in range(6)], [80, 70, 90, 90, 80, 90]),
    ]
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
