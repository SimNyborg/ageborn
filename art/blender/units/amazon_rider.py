"""Amazon Rider: Bronze Age Epic Skirmisher (CONTENT_PLAN 5.2 #11). Pounce (search 180): rides round the
blocker to the back line; first strike x2. ~118 lu.

A viewer expects a horse archer-warrior to gallop in, lean out of the saddle and sweep her axe
flat through the enemy, and to ride at a quick trot.

Look: a dapple-grey steppe horse with a cream mane and tail, a team saddle cloth with a sandstone
fringe and lambda, a team saddle roll. The rider (1.2x) is an Amazon in a team Scythian cap with
ear flaps and a long braid that streams back, a team tunic with a sandstone zig-zag hem over
plum trousers, soft boots, a crescent pelte shield on the far arm, and a sagaris: a long haft
with a small bronze axe blade on one side and a spike on the other.

Animation (cartoon kit v2, built on the Cuirassier's rider rig):
  idle    item 57 C4 (idle.large): slow breaths and a weight rock; the tail swishes, then the horse paws and
          snorts while she sits a beat behind it, the sagaris turning in her fingers
  walk    walk v3 gallop at ground speed (ANIM_SPEC G5, card 95 x 1.25 = 118.75 lu/s, 8 frames in 600
          ms): IK hooves in a rotary gallop with a flight phase, the rider rising in the stirrups a
          frame late, the axe sloped back over her shoulder, mane and tail streaming
  attack_b  OVERHEAD CHOP: the horse rears a little, she stands in the stirrups with the axe straight
          up over her head (held extreme), then chops down over the horse's shoulder
  attack_c  LOW REAPING CUT: the horse lunges low, she leans far down the near side with the axe
          cocked low behind her (held extreme), then reaps it forward along the ground
  attack  LEAN-OUT FLAT SWEEP: the horse gathers, she draws the axe back level behind her with
          her torso twisted away (held extreme), the horse leaps, she leans out of the saddle
          and sweeps the axe flat through the target at chest height (a wide crescent smear),
          impact lines and dust as the forelegs land, the axe follows through and she sits up
  hit     C3 heavy beast: the blow lands a step late, the horse shakes its head, she rocks back
  die     heavy.m unhorsed forward (C2, C10): she dies as she rides, at the charge: the horse stumbles and pitches
          her forward over its neck in one arc (no spin); she lands face down ahead of it as it drops onto its
          knees and rolls onto its side (the Cuirassier, another age, goes off the back)
  ready   (C6) the horse's head down at the foe, rocking onto the forehand and pawing, the sagaris raised
"""
import math

from ageborn_art import face as F
from ageborn_art import gait as GT
from ageborn_art import heads as H
from ageborn_art import kit_bronze as KB
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import look
from ageborn_art import kit_gunpowder as G
from ageborn_art import rigs_bronze as BZ
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art import rigs_gunpowder as B
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo

SLUG = "amazon_rider"
GAIT_NAME = "rider"
NAME = "Amazon Rider"
HEIGHT_LU = 118
YAW_DEG = -10.0
CANVAS = (480, 356)
FEET = (232, 312)
ANCHORS = {"head": (0, 116), "hitCenter": (0, 50)}
NO_RETIME = True

COAT = "#B3ADA6"       # dapple grey
COAT_DK = "#958F88"
POINTS = "#6E6862"     # darker lower legs
MANE = "#E9E1CF"       # cream mane and tail
# the head (Track FACES, item 55 T-R2): the Bronze lean type as a fierce young rider (a pointed chin, a straight nose,
# narrowed angry lids, a lash line) under her Scythian cap, with her own long braid
HEAD_TYPE = H.card("bronze", "lean", hair=None, beard=None, jaw="pointed", nose="long", nose_k=0.9, lid=0.3,
                   lid_tilt=1.0, brow="angry", brow_w=0.75, lash=True, look=(0.3, 0.0), mouth="grim", tone="warm")
SKIN, HAIR = H.head_colors(HEAD_TYPE, BZ.SKIN, "#3A2C24")
HOOF = "#3A3634"
STEEL = "#B8C0C9"
DARK = "#23262E"
BLADE = BZ.BRONZE
EYE = "#FAF6EE"
NOSE = "#6E5A4E"
BLAZE = "#E4DED4"
FRINGE = "#CFC3A6"
EDGE = "#F4ECD6"

# the detail standard (art round W1, ageborn_art/look.py, kit_bronze_detail.py): the lifts and the model detail
# of audit 5.1 / 5.2 (cavalry). The team shabraque in two tones (a team-dark border under its studs) and the
# cap's team-dark ear flaps; the horse's coat gets its dapples where it shows (neck, chest) and a team-dark
# breast collar with an aged bronze phalera; item 38 B1' on attacks B and C (below).
DETAIL_STANDARD = True
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
MATERIAL_KINDS = {COAT: "hide", COAT_DK: "hide", POINTS: "hide", MANE: "fur", HAIR: "fur", HOOF: "bone",
                  NOSE: "hide", BLAZE: "hide", FRINGE: "cloth", BZ.SAND: "cloth", BZ.SAND_LT: "cloth",
                  BZ.BRONZE: "bronze", BZ.BRONZE_HI: "bronze", BZ.AGED: "bronze", EDGE: "bronze", B.WOOD: "wood",
                  BZ.WOOD_DK: "wood", BZ.PLUM: "cloth", BZ.LEATHER: "leather", BZ.LEATHER_DK: "leather",
                  SKIN: "skin", "team": "cloth"}
CHEST = ((14.0, 0, 42.0), (11.0, 12.0, 11.5))

# sagaris: joint in the near hand (rider space, rest pose); haft modelled pointing up (+Z)
SX, SY, SZ = 9.5, -14.0, 65.5
SABRE = 34.0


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
    cap = Geo().blob((-3.5, 0, 43.5), (21.5, 13.8, 12.8), p=3.2, taper=(1.12, 0.92))
    cap.clip((0, 0, 27.4), (0, 0, -1))
    cf = F.Face(rig, "horse", [cap])
    rig.part("horse", cap, team=True)
    g = KD.band_z((-3.5, 0, 43.5), (21.5, 13.8, 12.8), 30.6, 34.6, p=3.2, taper=(1.12, 0.92))   # team-dark border
    look.team_part(rig, "horse", g, outline=0)
    g = Geo().blob((-3.5, 0, 29.0), (22.4, 14.4, 2.4), p=3.4)
    g.blob((-24.4, 0, 40.0), (2.2, 14.2, 10.0), p=3.2)
    rig.part("horse", g, BZ.SAND)
    g = Geo()
    for x in range(-22, 18, 4):                                # fringe on the edge
        g.blob((x, -15.0, 29.0), (1.2, 0.6, 1.4), p=2.2, rot=(0, 30, 0))
    rig.part("horse", g, FRINGE, outline=0)
    KB.lambda_mark(rig, "horse", (-6.0, -14.9, 39.5), size=1.4)
    for x, z in ((-14.0, 42.0), (2.0, 44.0), (-20.0, 34.0), (8.0, 36.0)):     # dapples on the haunch
        rig.part("horse", Geo().blob((x, -11.8, z), (2.6, 0.8, 2.2), p=2.2), COAT_DK, outline=0)
    g = Geo()
    for x in (-18, -8, 2, 12):
        g.sphere((x, -14.6, 33.8), 1.3, cuts=3)
    rig.part("horse", g, BZ.BRONZE_HI, finish=BZ.POLISH, outline=0.8)
    g = Geo().blob((-2, 0, 54.5), (11.5, 9.5, 3.6), p=2.6)   # saddle
    g.blob((-11.5, 0, 57.0), (2.6, 8.5, 4.0), p=2.4)
    rig.part("horse", g, B.WOOD)
    # a team portmanteau (saddle roll) behind the cantle, cream end caps
    g = Geo().capsule((-15.0, -9.0, 57.5), (-15.0, 9.0, 57.5), 3.6)
    rig.part("horse", g, team=True)
    g = Geo()
    for y in (-9.6, 9.6):
        g.blob((-15.0, y, 57.5), (3.8, 1.2, 3.8), p=2.4)
    rig.part("horse", g, BZ.SAND, outline=0.5)
    # dapples where the coat shows (the chest and the quarters below the shabraque), a breast collar with an
    # aged bronze phalera
    g = Geo()
    for x, z, r in ((20.5, 36.0, 2.0), (23.4, 42.5, 1.7), (19.0, 47.5, 1.6)):
        g.blob((x, KD.blob_y(*CHEST, x, z, p=2.2) + 0.45, z), (r, 0.7, r * 0.85), p=2.2)
    rig.part("horse", g, COAT_DK, outline=0)
    g = KD.ridge(*CHEST, [(16.6, 49.5), (21.0, 46.6), (24.2, 42.6), (25.0, 38.0)], 1.05, p=2.2, bulge=0.75)
    look.team_part(rig, "horse", g, outline=0.4)              # a team-dark breast collar (team tack)
    x, z = 23.0, 44.6
    g = Geo().blob((x, KD.blob_y(*CHEST, x, z, p=2.2) - 0.5, z), (2.3, 0.9, 2.3), p=2.2)
    rig.part("horse", g, BZ.AGED, finish="metal", outline=0.5)

    # neck with a plaited mane, a 1.25x head with a white blaze, bridle and brass bit
    rig.joint("neck", "horse", (21, 0, 49))
    rig.joint("hhead", "neck", (32, 0, 66), scale=1.25)
    g = Geo().capsule((20, 0, 46), (31, 0, 64), 9.2, 6.8)
    rig.part("neck", g, COAT)
    g = Geo()
    for i in range(6):
        t = i / 5
        g.sphere((16.5 + 13 * t, 0, 56.5 + 15 * t), 3.0 - 0.3 * t, cuts=3)   # plaits
    rig.part("neck", g, MANE, finish="hair")
    g = Geo()
    for t, r in ((0.2, 2.0), (0.48, 1.8), (0.74, 1.5)):
        cx, cz, rr = 20 + 11 * t, 46 + 18 * t, 9.2 - 2.4 * t
        g.blob((cx + 1.0, -rr + 0.45, cz - 1.5), (r, 0.7, r * 0.85), p=2.2)
    rig.part("neck", g, COAT_DK, outline=0)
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
    rig.part("hhead", g, BLAZE, outline=0.6)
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
    rig.part("hhead", g, BZ.LEATHER_DK, outline=0.5)
    g = Geo().capsule((47.5, -5.4, 52.5), (47.5, 5.4, 52.5), 1.3)
    rig.part("hhead", g, BZ.BRONZE, finish=BZ.POLISH, outline=0.8)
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
    rig.part("rider", g, BZ.PLUM)
    g = Geo()
    for t in (0.25, 0.65):
        g.blob((-1 + 9 * t, -13.2 + -3 * t * 0.3, 58 - 6 * t), (1.6, 0.8, 1.6), p=2.0)
    rig.part("rider", g, BZ.SAND_LT, outline=0)
    g = Geo().capsule((8, -11.5, 53), (7, -11.5, 40), 4.8, 4.2)
    g.blob((9.5, -11.5, 38.0), (5.8, 4.2, 3.0), p=2.8)
    rig.part("rider", g, BZ.LEATHER)
    g = Geo().blob((7.6, -11.5, 51.0), (5.6, 5.0, 2.0), p=2.6)        # boot cuff
    rig.part("rider", g, BZ.SAND_LT, outline=0.5)
    # torso: team tunic, sandstone zig-zag hem, a leather belt with a gorytos strap
    g = Geo().blob((-1, 0, 69.5), (9.2, 10.2, 11.4), p=2.4, taper=(1.0, 1.04))
    rig.part("ktorso", g, team=True)
    g = Geo()
    for k in range(8):
        a = math.pi * (0.55 + 1.9 * k / 7)
        g.blob((-1 + 10.0 * math.cos(a), 10.8 * math.sin(a), 60.5 + (1.0 if k % 2 else -0.3)), (2.0, 1.8, 1.4),
               p=2.4, rot=(0, 0, math.degrees(a) + 90))
    rig.part("ktorso", g, BZ.SAND_LT, outline=0.5)
    g = Geo().blob((-0.6, 0, 63.6), (10.2, 11.0, 1.6), p=3.0)
    rig.part("ktorso", g, BZ.LEATHER_DK)
    rig.secondary("ktails", "ktorso", (-8.0, 0, 63.0), (-15.0, 0, 55.0), max_deg=16, gain=1.1)
    g = Geo().blob((-11.0, 0, 59.0), (5.0, 9.0, 3.0), p=2.6, rot=(0, -35, 0))
    rig.part("ktails", g, team=True)
    # head: face kit, the Scythian cap with ear flaps, a long braid
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(1.5, 0, 87), r=(8.8, 8.4, 8.6), cx=8.8, cz=87.0,
           nose=(10.4, -0.5, 85.8), eye_dy=(-3.6, 3.2), eye_r=(3.1, 2.9, 3.5), pupil_r=(1.2, 1.7, 2.0),
           mouth_x=9.6, mouth_dz=-5.2, mouth_w=4.0, capped=True, joint="khead")
    g = Geo().blob((0.0, 0, 91.6), (9.6, 9.4, 8.4), p=2.3, taper=(1.02, 0.8))
    g.clip((0, 0, 89.0), (0, 0, -1))
    g.capsule((-1.0, 0, 97.0), (2.0, 0, 103.5), 4.8, 2.6)
    g.capsule((2.0, 0, 103.5), (6.0, 0, 103.0), 2.6, 1.4)
    rig.part("khead", g, team=True)
    g = Geo()
    for y in (-8.6, 8.6):
        g.blob((0.0, y, 83.0), (3.6, 1.6, 6.0), p=2.3, taper=(0.7, 1.0))
    look.team_part(rig, "khead", g, outline=0.7)                  # team-dark ear flaps (the cap in two tones)
    g = Geo().blob((0.2, 0, 89.4), (9.9, 9.7, 1.4), p=2.8)
    rig.part("khead", g, BZ.SAND, outline=0.5)
    rig.secondary("crest", "khead", (-7, 0, 86), (-18, 0, 70), max_deg=16, gain=1.3)
    g = Geo()
    for k in range(5):
        t = k / 4
        g.blob((-8.0 - 7.0 * t, 1.0, 85.0 - 14.0 * t), (2.6 - 0.4 * t, 2.4, 2.8 - 0.4 * t), p=2.2)
    rig.part("crest", g, HAIR, finish="hair")
    g = Geo().blob((-15.6, 1.0, 69.6), (1.8, 2.0, 1.2), p=2.4)
    rig.part("crest", g, team=True, outline=0.4)

    # far arm: reins
    rig.joint("karm_l", "ktorso", (0, 10.5, 77))
    rig.joint("kfore_l", "karm_l", (3, 12, 68))
    g = Geo().capsule((0, 10.5, 77), (3, 12, 68), 3.8, 3.4)
    rig.part("karm_l", g, SKIN)
    g = Geo().capsule((3, 12, 68), (10, 11, 65.5), 3.4, 3.2).blob((10.5, 11, 65), (3.6, 3.6, 3.6), p=2.6)
    rig.part("kfore_l", g, SKIN)
    # the pelte: a crescent wicker shield on the far forearm (plum, a bronze rim)
    g = Geo().blob((5.0, 15.0, 70.0), (8.0, 1.6, 9.0), p=2.2)
    g.clip((11.0, 0, 76.0), (0.6, 0, 1))
    rig.part("kfore_l", g, BZ.PLUM)
    g = Geo().blob((5.0, 14.2, 70.0), (8.6, 1.2, 9.6), p=2.2)
    g.clip((11.0, 0, 76.0), (0.6, 0, 1))
    g.clip((0, 14.0, 0), (0, -1, 0))
    rig.part("kfore_l", g, BZ.BRONZE, finish=BZ.POLISH, outline=0.5)
    # near arm: team sleeve, cream gauntlet, sabre
    rig.joint("karm_r", "ktorso", (0, -10.5, 77))
    rig.joint("kfore_r", "karm_r", (3, -12, 68))
    rig.joint("sabre", "kfore_r", (SX, SY, SZ))
    g = Geo().capsule((0, -10.5, 77), (3, -12, 68), 4.0, 3.6)
    rig.part("karm_r", g, SKIN)
    g = Geo().capsule((3, -12, 68), (8.5, -13, 66), 3.6, 3.4)
    rig.part("kfore_r", g, SKIN)
    g = Geo().blob((5.0, -12.6, 67.2), (3.6, 4.2, 2.0), p=2.6, rot=(0, -60, 0))
    rig.part("kfore_r", g, BZ.LEATHER, outline=0.6)               # bracer
    for y in (-10.5, 10.5):   # short team sleeves
        g = Geo().blob((-0.5, y * 1.02, 77.5), (5.6, 5.0, 4.4), p=2.4)
        rig.part("ktorso" if y > 0 else "karm_r", g, team=True)
    g = Geo().blob((SX + 0.6, SY, SZ), (3.6, 3.4, 3.6), p=2.3)    # fist
    rig.part("sabre", g, SKIN)
    g = Geo().capsule((SX, SY - 0.6, SZ - 8.0), (SX, SY - 0.6, SZ + SABRE), 1.1, 1.0)
    rig.part("sabre", g, BZ.WOOD_DK, outline=0.6)
    g = Geo()
    for z in (SZ - 5.0, SZ + 4.0):
        g.blob((SX, SY - 0.6, z), (1.5, 1.5, 0.6), p=3.0)
    rig.part("sabre", g, BZ.LEATHER, outline=0.3)
    # the axe blade (forward) and the back spike at the top of the haft
    hz = SZ + SABRE - 3.0
    g = Geo().slab([(SX + 0.6, hz + 2.4), (SX + 7.0, hz + 5.6), (SX + 9.4, hz + 2.0), (SX + 9.0, hz - 3.6),
                    (SX + 6.4, hz - 5.2), (SX + 0.6, hz - 2.4)], SY - 1.2, 1.6)
    rig.part("sabre", g, BLADE, finish=BZ.POLISH, outline_hex="#6E5A3A")
    g = Geo().capsule((SX + 8.8, SY - 2.2, hz + 3.4), (SX + 9.0, SY - 2.2, hz - 3.4), 0.6)
    rig.part("sabre", g, EDGE, outline=0)
    g = Geo().lathe([(1.6, 0), (1.2, 2.0), (0, 6.0)], (SX - 0.6, SY - 1.0, hz), (SX - 6.6, SY - 1.0, hz), segs=8)
    rig.part("sabre", g, BZ.AGED, finish="metal", outline=0.5)
    g = Geo().blob((SX, SY - 0.8, hz), (2.2, 2.0, 3.0), p=2.6)
    rig.part("sabre", g, BZ.BRONZE_HI, finish=BZ.POLISH, outline=0.4)
    rig.track("sabreTip", "sabre", (SX + 9.4, SY, SZ + SABRE - 3.0))
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Bronze vocabulary): (rider and mount)
    an olive garland on the horse's team blanket, the palm on the horse's brow behind its forelock (the rider's
    helmet carries the team crest), the ribbons tied to the horse's collar."""
    rig.mark_spot_at("token", "horse", -10.0, 46.0, 12.0, 4, "wreath_long", team=True)
    rig.mark_spot("crest", "hhead", (34.0, 0.0, 76.0), 20.0, 7, "palm", layer="behind", turn=20)
    rig.mark_spot("motion", "neck", (24.0, -9.0, 56.0), 18.0, 10, "ribbons")


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, rider): the team shabraque (the largest team surface, twice), the
    rider's team tunic, the horse's neck; a strip torn from the shabraque's border."""
    rig.damage_spot_at("shabraque", "horse", -16.0, 38.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("shabraque_fore", "horse", -3.0, 45.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("tunic", "ktorso", -4.0, 70.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("neck", "neck", 25.0, 54.0, 5.0, "hide", fill=COAT)
    rig.damage_spot_at("hem", "horse", -20.0, 32.0, 9.0, "cloth", kind="strip", team=True)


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
    # item 57 C4 (the idle_v3 keys on the idle.large table): the horse breathes slowly and rocks its weight; on the
    # first breath its tail swishes (keys 1-2), on the second it paws with the near fore (key 3-4) and snorts (key 4);
    # she sits a beat behind the breath, the sagaris turning in her fingers (key 4)
    c, sh, _ = M.IDLE_V3_KEYS[f]
    paw = [0.0, 0.0, 0.0, 0.6, 1.0, 0.2][f]
    snort = [0.0, 0.0, 0.0, 0.3, 1.0, 0.3][f]
    twirl = [0.0, 0.0, 0.0, 0.0, 14.0, 4.0][f]
    pose = merge(STANCE, {
        "horse": {"z": -1.0 * c, "x": 0.6 * sh, "r": 0.8 * sh},
        "body": squash(-0.02 * c),
        "neck": {"r": 3.0 * c - 6 * snort}, "hhead": {"r": -2.5 * c + 6 * snort},
        "rider": {"z": -0.8 * c},
        "ktorso": {"r": -1.2 * c}, "khead": {"r": 1.0 * c},
        "karm_r": {"r": -2.0 * c},
        "tail": {"r": [0, 10, 14, -4, 4, 0][f]},
        "leg_fr": {"r": -1.0 * c - 1.0 * sh + 16 * paw}, "leg_fr2": {"r": -46 * paw},
        "leg_br": {"r": 1.0 * c - 1.0 * sh},
    })
    if f == 2:
        pose = merge(pose, F.expr("blink"))
    if f == 5:
        pose = merge(pose, H_BLINK)
    return sabre_at(pose, IDLE_SABRE - 1.5 * c + twirl)

# -- walk v3: G5 gallop at ground speed (card 95 x 1.25 = 118.75 lu/s), 8 x 75 ms --------------------
SPEED = 118.75
GALLOP = {"bl": 0.0, "br": 0.125, "fl": 0.5, "fr": 0.625}   # a rotary gallop with a flight phase
GAIT = None


def _gait():
    global GAIT
    if GAIT is None:
        GAIT = GT.Gait(8, 600, SPEED, GT.quad_feet(LEGS, GALLOP, x_off={"fr": 1.0, "fl": 1.0, "br": -1.0,
                                                                         "bl": -1.0}),
                       0.32, lift=11.0, kick=5.0, reach=5.0, toe_off=0.0, heel_strike=0.0)
    return GAIT


def _walk(f, report=None):
    g = _gait()
    lagp = 2 * math.pi * (f - 1) / g.frames

    def extra(ctx):
        p = ctx["p"]
        post = -math.cos(lagp)                       # she rises in the stirrups a frame late
        return merge(STANCE, {
            "neck": {"r": -10 * math.cos(p - 0.5)}, "hhead": {"r": 6 * math.cos(p - 1.1)},
            "rider": {"z": 2.0 * post},
            "ktorso": {"r": -6.0 - 3.0 * post}, "khead": {"r": 4.0 + 2.0 * post},
            "karm_r": {"r": 3.0 * post},
            "tail": {"r": 10 * math.sin(p - 1.3)},
        })
    out = GT.quad_walk(RIG, f, g, {}, trunk="horse", base_z=-5.0, bob=3.0, beats=1, pitch=5.0, roll=1.0,
                       extra=extra, report=report)
    post = -math.cos(lagp)
    return sabre_at(out, 128.0 + 5.0 * post)


# attack: 10 unique poses in the 12 heavy steps (moves.HEAVY_MELEE_MS), impact on pose 6
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#      shift  dip  coil HOLD leap  reach IMPACT skid follow settle
A_X = [-1.0, -3.0, -6.0, -8.0, 2.0, 9.0, 13.0, 12.0, 6.0, 1.0]
A_Z = [0.0, -1.5, -3.0, -4.0, 5.0, 7.0, 0.0, -1.0, 0.0, 0.0]
A_R = [2, 4, 9, 12, 10, 4, -6, -5, -2, 0]            # horse pitch (+ = forehand up)
A_Q = [-0.02, -0.05, -0.07, -0.08, 0.06, 0.04, -0.08, 0.02, 0.0, 0.0]
A_SX = [1.0, 1.0, 0.97, 0.96, 1.07, 1.05, 1.0, 1.0, 1.0, 1.0]
LFR = [(4, -8), (8, -20), (10, -32), (12, -42), (44, -76), (48, -46), (22, 0), (28, -4), (10, 0), (0, 0)]
LFL = [(0, 0), (4, -10), (6, -22), (8, -30), (34, -86), (42, -64), (16, 0), (22, 0), (6, 0), (0, 0)]
LBR = [(2, 0), (6, 4), (16, 8), (22, 10), (-32, 0), (-38, 12), (-18, 0), (6, 0), (2, 0), (0, 0)]
LBL = [(2, 0), (4, 2), (12, 6), (18, 8), (-36, 0), (-30, 16), (-14, 0), (10, 0), (4, 0), (0, 0)]
NECK = [2, -2, 6, 10, -6, -10, 6, 10, 4, 0]
HHEAD = [0, 4, -4, -6, 4, 6, -8, -10, -2, 0]
KT = [2, 6, 10, 12, 2, -14, -26, -22, -6, 0]         # rider lean (+ = back)
RZ = [0, 1.0, 2.5, 3.5, 2.0, 0.5, -1.5, -1.0, 0.0, 0.0]   # rises in the stirrups
KARM_R = [40, 80, 115, 130, 120, 100, 80, 60, 40, 26]
KFORE_R = [50, 70, 100, 115, 100, 85, 70, 60, 45, 48]
SAB = [100, 130, 168, 176, 130, 50, 2, -14, 30, IDLE_SABRE - 6]
KRZ = [0, -4, -10, -12, -6, 6, 8, 6, 2, 0]           # a small torso twist (away on the hold, into the sweep)
ARZ = [0, 0, 10, 15, 55, 35, 0, 0, 0, 0]              # the arm swings out about the vertical axis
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
        "ktorso": {"r": KT[f], "rz": KRZ[f]}, "khead": {"r": -0.5 * KT[f], "rz": -0.5 * KRZ[f]},
        "karm_r": {"r": KARM_R[f] - KR0, "rz": ARZ[f]}, "kfore_r": {"r": KFORE_R[f] - KF0},
        "tail": {"r": A_TAIL[f]},
    })
    if f in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.7}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -0.8}})
    pose = sabre_at(pose, SAB[f])
    if f in (4, 5):
        pose["sabre"]["sz"] = 1.12
    return pose


TIP = (SX + 9.4, SY, SZ + SABRE - 3.0)
SIN = (SX + 3.0, SY, SZ + SABRE * 0.78)
CUT = {"kind": "arc", "joint": "sabre", "inner": SIN, "outer": TIP, "color": BZ.SAND_LT, "taper": 0.2,
       "white": 0.3, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}


def _attack_clip():
    ov = {
        4: [dict(CUT, **{"from": 3}),
            {"kind": "dust", "ground": (-24.0, 0.0), "size_lu": 9.0, "puffs": 4, "seed": 61, "spread": 1.2,
             "dir": -1.0}],
        5: [dict(CUT, **{"from": 3, "t0": 0.2})],
        6: [{"kind": "burst", "joint": "sabre", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
             "a0": -80.0, "arc": 160.0},
            {"kind": "dust", "ground": (32.0, 0.0), "size_lu": 10.0, "puffs": 5, "seed": 62, "spread": 1.2}],
        7: [{"kind": "dust", "ground": (36.0, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 63, "spread": 1.5}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS,
                  impact=6, smear=4, sequence=ATTACK_SEQ, overlays=ov)


# -- attack B: overhead chop from the stirrups ---------------------------------------------------------
# 0-1 = A shift and dip, 2 rise, 3 HOLD (standing in the stirrups, the axe straight up over her head,
# the horse rearing a little), 4-5 the chop (smear), 6 IMPACT (chopped down over the horse's shoulder),
# 7 skid, 8-9 = A's
#      rise HOLD chop chop IMP  skid
B_HR = [6, 14, 8, 2, -6, -5]
B_RZ = [3.5, 6.0, 4.0, 1.0, -1.5, -1.0]
B_KT = [6, 4, -6, -16, -24, -20]
B_ARM = [150, 175, 150, 110, 80, 60]
B_FORE = [140, 170, 150, 100, 70, 60]
B_SAB = [130, 100, 60, 10, -40, -50]
B_ARZ = [0, 0, 0, 0, 0, 0]
# item 38 B1' (art round W1): B and C lunged 30.5 and 32.1 lu at the impact (the team layer's centre against the
# idle, the runtime's atlasCombat.lungeCurve), over the riders' 25 lu: the horse travels less on the strike and
# the skid (the axe still meets the target on the impact frame; timing and impactAt unchanged)
B_DX = [0.0, 0.0, -2.0, -5.0, -7.0, -6.0]
C_DX = [0.0, 0.0, -2.0, -6.0, -9.0, -6.0]


def _b_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    k = i - 2
    pose = _attack_pose(i)
    pose = merge(pose, {
        "body": {"x": B_DX[k]}, "horse": {"r": B_HR[k]}, "rider": {"z": B_RZ[k]},
        "ktorso": {"r": B_KT[k], "rz": 0}, "khead": {"r": -0.5 * B_KT[k], "rz": 0},
        "karm_r": {"r": B_ARM[k] - KR0, "rz": B_ARZ[k]}, "kfore_r": {"r": B_FORE[k] - KF0},
    })
    pose = merge(pose, F.expr("grit") if i in (2, 3) else F.expr("yell"), {"brow": {"z": -0.8}})
    pose = sabre_at(pose, B_SAB[k])
    if i in (4, 5):
        pose["sabre"]["sz"] = 1.12
    return pose


def _attack_b():
    ov = {
        4: [dict(CUT, **{"from": 3})],
        5: [dict(CUT, **{"from": 3, "t0": 0.2})],
        6: [{"kind": "burst", "joint": "sabre", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
             "a0": -120.0, "arc": 160.0},
            {"kind": "dust", "ground": (34.0 + B_DX[4], 0.0), "size_lu": 10.0, "puffs": 5, "seed": 71,
             "spread": 1.2}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_b", [_b_pose(i) for i in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=ov, reuse=reuse)


# -- attack C: low reaping cut along the ground ----------------------------------------------------------
# 0-1 = A's, 2 lean, 3 HOLD (leaning far down the near side, the axe cocked low behind her, the horse
# low and lunging), 4-5 the reap (smear), 6 IMPACT (the axe swept forward low along the ground), 7 skid,
# 8-9 = A's
#      lean HOLD reap reap IMP  skid
C_HR = [0, -4, -2, -4, -8, -6]
C_RZ = [-1.0, -2.5, -2.0, -2.0, -2.5, -2.0]
C_KT = [-16, -30, -32, -36, -40, -34]
C_KX = [20, 32, 28, 24, 20, 16]                # the rider leans out toward the camera (rx)
C_ARM = [150, 178, 120, 60, 20, 10]
C_FORE = [150, 175, 110, 50, 10, 0]
C_SAB = [190, 198, 140, 40, -10, -16]


def _c_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    k = i - 2
    pose = _attack_pose(i)
    pose = merge(pose, {
        "body": {"x": C_DX[k]}, "horse": {"r": C_HR[k]}, "rider": {"z": C_RZ[k]},
        "ktorso": {"r": C_KT[k], "rx": C_KX[k], "rz": 0}, "khead": {"r": -0.4 * C_KT[k], "rz": 0},
        "karm_r": {"r": C_ARM[k] - KR0, "rz": 20}, "kfore_r": {"r": C_FORE[k] - KF0},
    })
    pose = merge(pose, F.expr("grit") if i in (2, 3) else F.expr("yell"), {"brow": {"z": -0.8}})
    pose = sabre_at(pose, C_SAB[k])
    if i in (4, 5):
        pose["sabre"]["sz"] = 1.12
    return pose


def _attack_c():
    ov = {
        4: [dict(CUT, **{"from": 3})],
        5: [dict(CUT, **{"from": 3, "t0": 0.2})],
        6: [{"kind": "burst", "joint": "sabre", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
             "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (30.0 + C_DX[4], 0.0), "size_lu": 10.0, "puffs": 5, "seed": 72,
             "spread": 1.4}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_c", [_c_pose(i) for i in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=ov, reuse=reuse)


def _hit(k):
    def recoil(a, shake):
        return {"body": dict(squash(-0.06 * max(a, 0)), x=-4.0 * max(a, 0) + 1.0 * min(a, 0)),
                "horse": {"r": 4 * a},
                "neck": {"r": 12 * a}, "hhead": {"r": -6 * a + 8 * shake, "rx": 10 * shake},
                "ktorso": {"r": 12 * a}, "khead": {"r": 8 * a},
                "karm_r": {"r": 16 * max(a, 0)}, "tail": {"r": 10 * a},
                "leg_br": {"r": -8 * max(a, 0)}, "leg_bl": {"r": -6 * max(a, 0)}}
    # item 57 C3 heavy beast: the blow lands a step late, the horse shakes its head, she rocks back
    pose = M.hit_beast_v2(k, "heavy", STANCE, recoil, face_hurt=merge(F.expr("squeeze", "grit"), H_BLINK))
    return sabre_at(pose, IDLE_SABRE + 14 * M.HIT_V2["heavy"]["amt"][k])


# die (item 57 C2, heavy.m) unhorsed forward: she dies at the charge. The horse stumbles at the blow and pitches her
# forward over its neck in one arc, without a spin (C10), turning face down as she falls; it drops onto its knees
# (held), then rolls onto its chest and side as she lands flat ahead of it (the contact step; moves.unhorsed2), the
# sagaris still in her fist. R5 review: the key before the landing has her low in the air ahead of its head, so
# she comes down over two steps rather than from the top of the arc to the ground in one
DIE_NAME = "heavy.m"
R2 = M.unhorsed_rows2
D_RWX = R2([3.0, 14.0, 34.0, 62.0, 70.0, 72.0, 72.0, 72.0])
D_RWZ = R2([1.0, 8.0, 22.0, -12.0, -38.0, -33.0, -40.0, -37.0])
D_RR = R2([-4, -20, -50, -82, -92, -86, -90, -90])
D_KAL = R2([20, 60, 120, 140, 150, 150, 150, 150])
D_KAR = R2([10, 40, 90, 120, 140, 140, 140, 140])
D_KT = R2([-6, -10, 0, 0, 0, 0, 0, 0])
D_SABRE = R2([IDLE_SABRE + 8, IDLE_SABRE + 20, 140, 170, 190, 192, 192, 192])
DUST_X = (10.0, 80.0)
SEED = 97


def _die(k):
    pose = merge(STANCE, M.unhorsed2(k, HOOF_B, (D_RWX[k], D_RWZ[k]), D_RR[k]), {
        "karm_l": {"r": D_KAL[k]}, "karm_r": {"r": D_KAR[k]}, "ktorso": {"r": D_KT[k]},
    })
    pose = sabre_at(pose, D_SABRE[k])
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"), H_BLINK)
    elif k < 5:
        pose = merge(pose, F.expr("o"))
    else:
        pose = merge(pose, F.expr("x", "tongue"), H_BLINK)
    return pose


def _die_clip():
    ov = {5: [M.ground_dust(DUST_X[0], size_lu=13.0, seed=SEED, puffs=4, spread=1.5, soft=True),
              M.ground_dust(DUST_X[1], size_lu=8.0, seed=SEED + 1, puffs=3, spread=1.0, soft=True)]}   # her landing
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=DUST_X[0],
                      path=M.unhorsed_path2(), overlays=ov, stars_lu=HEIGHT_LU * 0.25, seq=M.UNHORSED_SEQ2)


# ready (C6): the horse's head down at the foe, rocking onto the forehand and back, the near fore pawing on the rise;
# she leans in over its neck with the sagaris raised for the next cut
def _ready(f):
    d, r, w = M.READY_KEYS[f]
    up = max(0.0, w)
    pose = merge(STANCE, {
        "horse": {"z": -1.6 * d, "x": 1.2 * r, "r": -1.5 * r},
        "body": squash(-0.02 * d),
        "neck": {"r": -8.0 - 3.0 * d}, "hhead": {"r": 4.0 - 4.0 * w},
        "leg_fr": {"r": 16.0 * up}, "leg_fr2": {"r": -40.0 * up},
        "tail": {"r": 6.0 * r},
        "ktorso": {"r": -8.0 - 2.0 * d}, "khead": {"r": 6.0},
        "karm_r": {"r": -10.0 - 4.0 * w},
    }, F.expr("grit"))
    return sabre_at(pose, IDLE_SABRE + 30 + 6 * w)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.walk_clip("walk", RIG, _walk, _gait(), "rider"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "large", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
