"""Stirrup Spear: Samurai Age starter heavy (docs/design-history/item15-samurai-age.md 3 row 3, 6.4), rider rig. ~104 lu.

ART PILOT (6.11): not in the manifest, the content or render_all; rendered only by tools/samurai_pilot_sheet.py.

Look (6.1-6.4, the cultural review's guards): a mounted samurai on the stocky native horse (short legs, a round barrel
longer than the horse is tall, a thick neck raised at about 48 degrees, a big head with the muzzle forward and down, a
heavy mane and forelock; never the Destrier's build), a dun with dark points, a dark muzzle and a dorsal stripe, no
caparison: a lacquer saddle with short leather flaps (the belly line shows), slipper stirrups, and team tassels hung
high on the breast strap and the crupper. The rider (1.2x the horse's scale) wears the close laced cuirass of his class with small squared
shoulder guards and a laced skirt over the saddle, a helmet with a medium laced neck guard and a crest of a plain
half-open fan (never a disc or a crescent), and the back banner with the side's ring or diamond. He carries a straight
spear with a long bright blade and a team tassel at its collar. The face is bare (the shared kit's lean, a droopy
moustache and a goatee).

Animation (6.4; timing as the Destrier Knight's heavy contract, 1230 ms, impactAt 0.4634):
  idle    the horse shakes its heavy mane and stamps, the rider sits with the spear sloped up, blink
  walk    walk v3 trot at ground speed (card 60 x 1.25 = 75 lu/s), 740 ms; the rider posts a frame late
  attack  RISING THRUST: the horse gathers while the rider stands in the stirrups and lifts the spear high, the
          point cocked forward and down (the held extreme), then drives it down two-handed at the target as the
          horse lunges (a streak smear), impact lines and dust, the spear comes back up to the slope
  hit     the horse tosses its head, the rider rocks back and squeezes his eyes
  die     D5 unhorsed: the horse rears, the rider is thrown off the back, the horse buckles and flops down
"""
import math

from ageborn_art import face as F
from ageborn_art import gait as GT
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import kit_samurai as S
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "stirrup_spear"
GAIT_NAME = "rider"
NAME = "Stirrup Spear"
HEIGHT_LU = 104
YAW_DEG = -10.0
CANVAS = (540, 340)
FEET = (300, 300)
ANCHORS = {"head": (0, 100), "hitCenter": (0, 44)}
NO_RETIME = True

COAT = "#8A7461"          # a dun
COAT_DK = "#71604F"
COAT_LT = "#A08A76"
POINTS = "#4A403A"
MANE = "#3B322D"
HOOF = "#2F2E30"
DARK = "#23262E"
EYE = "#FAF6EE"
NOSE = "#54463C"           # the dun's dark muzzle ends the face clearly at 62 px
LEATHER = "#5E4A3C"

HEAD_TYPE = H.card("shogun", "lean", look=(0.3, 0.0))
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#E0B490", H.HAIRS["black"])
HAKAMA = S.RED
SLEEVE = "#6C7282"

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_BEAST
LOOK_SHADE = MW.SHADE_MOUNT
LOOK_RIM = MW.RIM_BEAST
MATERIAL_KINDS = MW.kinds(dict(S.KINDS, **{COAT: "hide", COAT_DK: "hide", COAT_LT: "hide", POINTS: "hide",
                                           MANE: "fur", HOOF: "bone", DARK: "skin", EYE: "skin", NOSE: "skin",
                                           LEATHER: "leather", SKIN: "skin"}))

DZ = -7.5                 # the rider sits this much lower than on the Destrier's tall horse
SX, SY, SZ = 9.5, -14.0, 65.5 + DZ     # the spear's joint in the near hand (rider space, rest)
SHAFT_UP, SHAFT_DN = 48.0, 30.0        # the shaft above and below the hand
BLADE_L = 13.0

RIG = None
LEGS = {}


def z(v):
    return v + DZ


def build(rig):
    global RIG
    RIG = rig
    n = S.NATIVE
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("horse", "body", (0, 0, 34))
    for name, x, y, top, front in (("leg_fl", n["x_f"], n["y"], n["leg_top_f"], True),
                                   ("leg_bl", n["x_b"], n["y"], n["leg_top_b"], False),
                                   ("leg_fr", n["x_f"], -n["y"], n["leg_top_f"], True),
                                   ("leg_br", n["x_b"], -n["y"], n["leg_top_b"], False)):
        end = S.native_leg(rig, name, "horse", x, y, top, front, COAT, POINTS, HOOF)
        key = name[4:]
        LEGS[key] = GT.Leg(name, f"{name}2", end, bend=1.0 if front else -1.0)
        rig.track(f"_foot_{key}", f"{name}2", end)

    # the round barrel, longer than the horse is tall, a deep chest and a round rump, a dark dorsal stripe, and a
    # lighter belly so the belly line reads above the legs
    g = Geo().blob(n["barrel"], n["barrel_r"], p=2.15)
    g.blob((17.5, 0, 35.8), (10.6, 12.2, 11.6), p=2.2)
    g.blob((-19.0, 0, 36.2), (9.8, 11.8, 10.8), p=2.2)          # the round rump
    bface = F.Face(rig, "horse", [Geo().blob(n["barrel"], n["barrel_r"], p=2.15)])
    rig.part("horse", g, COAT)
    g = Geo().capsule((-25.5, -0.4, 45.2), (12.0, -0.4, 46.0), 1.4)
    rig.part("horse", g, COAT_DK, outline=0, highlight=False)
    MW.seam(rig, "horse", bface, [(-13.0, 27.2), (-4.4, 25.4), (4.4, 25.2), (13.0, 26.6)], fill=COAT_LT, w=1.6)
    # the saddle: lacquer tree with gold rims, short leather flaps (the belly line shows under them), a girth
    g = Geo().blob((-1.5, 0, 46.8), (10.5, 9.0, 3.0), p=2.6)
    g.blob((8.4, 0, 49.0), (2.2, 8.0, 3.6), p=2.4)
    g.blob((-11.0, 0, 49.4), (2.4, 8.4, 4.0), p=2.4)
    rig.part("horse", g, S.LACQUER, finish="gloss")
    g = Geo()
    for x in (8.4, -11.0):
        g.lathe([(2.4, -0.5), (2.6, 0.0), (2.4, 0.5)], (x, 0, 52.4 if x < 0 else 52.0), (x, 1, 52.2), segs=12,
                squash=(1.0, 3.4))
    rig.part("horse", g, S.OLDGOLD, finish="metal", outline=0.4)     # the gold rims of the saddle's bows
    for y in (-12.0, 12.0):
        g = Geo().blob((-1.5, y, 41.4), (8.2, 0.9, 5.0), p=3.2)
        rig.part("horse", g, LEATHER, outline=0.7)
        g = Geo().blob((-1.5, y * 1.04, 36.8), (8.4, 0.9, 1.1), p=3.0)
        rig.part("horse", g, S.OLDGOLD, finish="metal", outline=0)
    g = Geo().capsule((5.0, -12.4, 44.0), (5.4, -11.6, 24.6), 0.9)
    rig.part("horse", g, S.HEMP_DK, outline=0.3)
    # the breast strap and the crupper with big team tassels (the horse's share of the team zone)
    chest = Geo().blob((17.5, 0, 35.8), (11.0, 12.6, 12.0), p=2.2)
    MW.seam(rig, "horse", F.Face(rig, "horse", [chest]), [(14.0, 45.0), (20.5, 42.0), (25.5, 37.5), (27.5, 32.5)],
            w=4.4, team=True)
    rump = Geo().blob((-19.0, 0, 36.2), (10.2, 12.2, 11.2), p=2.2)
    rf = F.Face(rig, "horse", [rump])
    MW.seam(rig, "horse", rf, [(-15.0, 46.6), (-21.0, 45.4), (-26.6, 41.6), (-29.4, 36.0)], w=4.6, team=True)
    MW.seam(rig, "horse", rf, [(-9.0, 46.0), (-13.0, 42.4), (-18.0, 40.0), (-24.0, 39.2), (-29.0, 38.6)],
            fill=S.LACQUER, w=1.3)
    # big team tassels, hung high on the strap and the crupper so the belly line stays clear under them
    for (x, zz), ln in (((-17.0, 43.0), 7.6), ((-23.6, 41.4), 7.4), ((-28.6, 38.0), 6.8), ((16.6, 43.0), 7.6),
                        ((21.6, 40.4), 7.2)):
        c = (x, -12.8 if x < 0 else -12.4, zz)
        g = Geo().sphere(c, 1.4, cuts=2)
        rig.part("horse", g, S.LACQUER, outline=0.4)
        k = ln / 9.9
        g = Geo().lathe([(1.3, 0.0), (3.4, -3.4 * k), (3.7, -7.4 * k), (2.5, -9.4 * k), (0.0, -9.9 * k)], c, segs=12)
        rig.part("horse", g, team=True, outline=0.7)
        g = Geo().lathe([(3.08, -2.6 * k), (3.35, -3.4 * k), (3.15, -4.2 * k)], c, segs=12)
        look.team_part(rig, "horse", g, outline=0)

    # the thick neck raised at about 48 degrees with a heavy mane, the big head with a forelock: the Destrier's
    # head pieces moved (dx, dz) = (7, -4) onto the native frame at 1.15x, so the poll sits at the rider's elbow and the
    # muzzle points forward and down, well clear of the chest (review round 1, item 1)
    def q(x, y, zz):
        return (x + 7.0, y, zz - 4.0)
    rig.joint("neck", "horse", (21.0, 0, 42.0))
    rig.joint("hhead", "neck", q(32, 0, 65), scale=1.15)
    g = Geo().capsule((18.0, 0, 37.5), q(30, 0, 62), 11.0, 7.2)
    rig.part("neck", g, COAT)
    # the neck's lit crest plane under the mane
    g = Geo().capsule((19.5, -1.2, 46.0), q(27.6, -1.0, 63.0), 6.6, 4.4)
    g.clip((0, -7.2, 0), (0, -1, 0))
    rig.part("neck", g, COAT_LT, outline=0)
    # the heavy mane as one roached crest along the top of the neck (not a row of lumps), thick at the withers and
    # ending behind the poll, below the ears (review round 2 nit: its end and the forelock hid the ears, the horse
    # tell of the Destrier and the Cuirassier); the forelock on the head
    g = Geo().capsule((13.0, 0, 50.0), (33.0, 0, 65.6), 5.8, 3.0)
    g.capsule((13.0, 0, 50.0), (7.0, 0, 46.6), 5.8, 3.6)
    rig.part("neck", g, MANE, finish="hair")
    g = Geo()
    for t in (0.12, 0.38, 0.64):                             # three heavy locks falling over the near side
        a = (14.0 + 19.0 * t, -4.0, 50.0 + 15.6 * t)
        g.capsule(a, (a[0] + 2.6, -5.0, a[2] - 6.2), 2.2, 1.0)
    rig.part("neck", g, MANE, finish="hair", outline=0)
    head = Geo().blob(q(38, 0, 63), (12.0, 6.8, 7.6), p=2.4, rot=(0, 40, 0))
    head.blob(q(45.4, 0, 55.6), (6.8, 6.4, 6.2), p=2.2)
    head.blob(q(33.0, 0, 62.0), (6.8, 7.0, 6.6), p=2.2)
    ears = Geo()
    for y, dx in ((-3.4, 0.0), (3.4, 2.2)):                  # pricked and tall, the far one a step ahead, so both
        ears.lathe([(2.5, 0), (2.0, 3.6), (0, 8.4)], q(30.2 + dx, y, 69.2),  # tips show clear of mane and forelock
                   q(31.4 + dx, y * 1.2, 77.5), segs=10)
    eye = Geo().blob(q(34.6, -5.6, 66.2), (2.4, 1.5, 2.7))
    hf = F.Face(rig, "hhead", [head, eye])
    rig.part("hhead", head, COAT)
    rig.part("hhead", ears, COAT)
    g = Geo().blob(q(47.2, -1.0, 54.6), (4.6, 5.6, 4.4), p=2.2)
    rig.part("hhead", g, NOSE)
    rig.part("hhead", eye, EYE, highlight=False, outline=0.8)
    rig.joint("hpupil", "hhead", q(35.4, -6.6, 65.8))
    g = Geo().sphere(q(35.5, -6.6, 66.0), 1.35, cuts=3)
    rig.part("hpupil", g, DARK, outline=0)
    rig.joint("hlid", "hhead", q(35.0, -6.3, 66.0), hidden=True)
    g = Geo().blob(q(34.6, -6.0, 66.2), (2.6, 1.3, 2.9))
    rig.part("hlid", g, COAT_DK, outline=0.6)
    g = Geo().sphere(q(49.8, -4.6, 56.0), 1.2, cuts=3)
    rig.part("hhead", g, DARK, outline=0)
    g = Geo().capsule(q(44.0, -6.6, 58.8), q(43.0, -6.4, 55.0), 1.0).capsule(q(43.0, -6.4, 55.0), q(47.0, -6.0, 52.0), 1.0)
    g.capsule(q(33.0, -6.8, 70.0), q(43.6, -6.8, 58.0), 1.0)
    rig.part("hhead", g, S.LACQUER, outline=0.5)
    g = Geo().capsule(q(47.5, -5.8, 52.5), q(47.5, 5.8, 52.5), 1.3)
    rig.part("hhead", g, S.IRON_HI, finish="metal", outline=0.7)
    hf.mouths(K.scr(hf, q(48.0, -6.0, 50.8)), 5.0)
    # (no tassel under the jaw: it filled the throat, the gap that makes the head read as a horse's at 62 px)
    rig.secondary("forelock", "hhead", q(32.4, 0, 69.0), q(38.0, 0, 61.6), max_deg=16, gain=1.2)
    g = Geo().capsule(q(32.4, -1.4, 69.0), q(35.6, -2.0, 66.0), 2.6, 2.3)    # from between the ears, low
    g.capsule(q(35.6, -2.0, 66.0), q(38.0, -2.4, 61.8), 2.3, 1.0)
    rig.part("forelock", g, MANE, finish="hair")
    rig.secondary("tail", "horse", (-27.5, 0, 42), (-32.5, 0, 24), max_deg=16, gain=1.1)
    g = Geo().capsule((-27.5, 0, 42), (-32.5, 0, 35), 3.4, 4.2).capsule((-32.5, 0, 35), (-33.5, 0, 24), 4.2, 2.0)
    rig.part("tail", g, MANE, finish="hair")

    # the rider (1.2x about the saddle)
    rig.joint("rider", "horse", (-2, 0, z(57)), scale=1.2)
    rig.joint("ktorso", "rider", (-1, 0, z(58)))
    rig.joint("khead", "ktorso", (0, 0, z(79)))
    # the back banner first (behind him)
    S.sashimono(rig, "ktorso", (-10.6, z(66.0)), z(111.0), flag=(14.0, 26.6), crest_r=3.9, y=2.0)
    # the near leg: trousers, a shin guard, the slipper stirrup
    g = Geo().capsule((-1, -8.5, z(58)), (8, -11.5, z(52)), 5.2, 4.6)
    rig.part("rider", g, HAKAMA)
    g = Geo().capsule((8, -11.5, z(53)), (7.4, -11.5, z(41)), 4.4, 3.8)
    rig.part("rider", g, S.IRON, finish="metal")
    g = Geo().blob((9.6, -11.5, z(38.4)), (5.4, 3.8, 2.6), p=2.8)
    rig.part("rider", g, S.TABI)
    g = Geo().blob((10.4, -12.0, z(36.6)), (6.6, 4.6, 2.2), p=3.4, taper=(1.0, 0.8))
    g.blob((4.6, -12.0, z(38.6)), (2.0, 4.4, 3.4), p=3.0)
    rig.part("rider", g, S.LACQUER, finish="gloss", outline=0.7)
    g = Geo().capsule((4.6, -12.6, z(50.0)), (4.8, -12.6, z(40.0)), 0.7)
    rig.part("rider", g, LEATHER, outline=0.4)
    # the laced cuirass, the skirt over the saddle
    S.laced_cuirass(rig, "ktorso", center=(-1, 0, z(70.0)), radii=(9.2, 10.0, 10.6), top=z(79.6), bottom=z(61.6),
                    lames=3)
    S.kusazuri(rig, "ktorso", top=z(62.6), bottom=z(54.4), r_top=10.4, r_bot=12.8, lames=2, center_x=-0.6)
    g = Geo().blob((0.6, 0, z(79.6)), (5.6, 5.6, 1.8), p=2.6)
    rig.part("ktorso", g, S.LACQUER, finish="gloss", outline=0.5)
    # head under the helmet with the fan crest
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(1.5, 0, z(87)), r=(8.8, 8.4, 8.6), cx=8.8, cz=z(87.0),
           nose=(10.4, -0.5, z(85.8)), eye_dy=(-3.6, 3.2), eye_r=(3.0, 2.8, 3.3), pupil_r=(1.2, 1.7, 2.0),
           mouth_x=9.6, mouth_dz=-5.2, mouth_w=4.2, capped=True, joint="khead", brow_hex=HAIR)
    S.kabuto(rig, "khead", c=(1.0, 0.0, z(92.4)), r=(9.8, 9.4, 8.0), crest="fan")

    # the far arm: on the reins (it joins the spear on the thrust)
    rig.joint("karm_l", "ktorso", (0, 10.5, z(77)))
    rig.joint("kfore_l", "karm_l", (3, 12, z(68)))
    g = Geo().capsule((0, 10.5, z(77)), (3, 12, z(68)), 4.0, 3.6)
    rig.part("karm_l", g, SLEEVE)
    g = Geo().capsule((3, 12, z(68)), (10, 11, z(65.5)), 3.6, 3.4).blob((10.5, 11, z(65)), (3.6, 3.6, 3.6), p=2.4)
    rig.part("kfore_l", g, SKIN)
    # the near arm with the spear
    rig.joint("karm_r", "ktorso", (0, -10.5, z(77)))
    rig.joint("kfore_r", "karm_r", (3, -12, z(68)))
    rig.joint("yari", "kfore_r", (SX, SY, SZ))
    g = Geo().capsule((0, -10.5, z(77)), (3, -12, z(68)), 4.2, 3.8)
    rig.part("karm_r", g, SLEEVE)
    g = Geo().capsule((3, -12, z(68)), (8.5, -13, z(66)), 3.8, 3.6)
    g.blob((4.2, -13.6, z(69.0)), (2.4, 1.1, 3.0), p=3.0)
    rig.part("kfore_r", g, SLEEVE)
    S.sode(rig, "karm_r", (-0.8, -14.4, z(81.0)), size=(7.4, 8.2), lames=3)
    S.sode(rig, "ktorso", (-0.8, 14.0, z(81.0)), size=(7.4, 8.2), lames=3)
    g = Geo().blob((SX + 0.4, SY - 0.6, SZ), (3.6, 3.4, 3.6), p=2.3)
    rig.part("yari", g, SKIN)
    g = Geo().capsule((SX, SY + 0.6, SZ - SHAFT_DN), (SX, SY + 0.6, SZ + SHAFT_UP), 1.05, 0.95, segs=10, rings=2)
    rig.part("yari", g, S.LACQUER, finish="gloss")
    g = Geo().capsule((SX, SY + 0.6, SZ - SHAFT_DN - 1.6), (SX, SY + 0.6, SZ - SHAFT_DN + 0.4), 1.3, 1.2)
    rig.part("yari", g, S.IRON, finish="metal", outline=0.4)
    g = Geo().lathe([(1.5, -1.0), (1.6, 1.6), (1.2, 2.4)], (SX, SY + 0.6, SZ + SHAFT_UP - 1.0), segs=12)
    rig.part("yari", g, S.GOLD, finish="metal", outline=0.4)
    bz = SZ + SHAFT_UP + 1.4
    blade = Geo().lathe([(0.0, 0.0), (1.5, 0.4), (1.3, BLADE_L * 0.55), (0.0, BLADE_L)], (SX, SY + 0.6, bz), segs=4,
                        squash=(0.5, 1.0))
    rig.part("yari", blade, S.BLADE, finish="metal", outline_hex="#6F7780")
    g = Geo().capsule((SX - 0.2, SY - 0.2, bz + 1.0), (SX - 0.2, SY - 0.2, bz + BLADE_L - 2.4), 0.28)
    rig.part("yari", g, S.BLADE_HI, finish="metal", outline=0, highlight=False)
    tz = SZ + SHAFT_UP - 2.6                    # the team tassel under the collar
    g = Geo().lathe([(0.9, 0.0), (2.4, -2.4), (2.6, -5.6), (1.6, -7.2), (0.0, -7.6)], (SX, SY + 0.6, tz), segs=12)
    rig.part("yari", g, team=True, outline=0.6)
    rig.track("spearTip", "yari", (SX, SY, bz + BLADE_L))


# -- poses ---------------------------------------------------------------------------------------------------------------
SPEAR_CHAIN = ("body", "horse", "rider", "ktorso", "karm_r", "kfore_r")


def spear_at(pose, deg):
    chain = sum(pose.get(j, {}).get("r", 0.0) for j in SPEAR_CHAIN)
    pose.setdefault("yari", {})["r"] = deg - 90.0 - chain
    return pose


KR0, KF0 = 24.0, 44.0
STANCE = {"karm_l": {"r": 22}, "kfore_l": {"r": 20}, "karm_r": {"r": KR0}, "kfore_r": {"r": KF0},
          "neck": {"r": 10}, "hhead": {"r": 2}}
IDLE_SPEAR = 60.0
HX = (0.0, 0.0, 34.0)
HOOF_B = (-16.0, 0.0, 0.0)
H_BLINK = {"hlid": {"show": True}, "hpupil": {"hide": True}}


def _idle(f):
    n = M.IDLE_FRAMES_HEAVY
    c = math.cos(2 * math.pi * f / n)
    lag = math.cos(2 * math.pi * (f - 1) / n)
    shake = [0.0, 0.0, 0.5, 1.0, -0.6, 0.0][f]     # the horse shakes its heavy mane
    stamp = [0.0, 0.0, 0.0, 0.6, 1.0, 0.2][f]
    pose = merge(STANCE, {
        "horse": {"z": 0.9 * c}, "body": squash(0.02 * c),
        "neck": {"r": -2.5 * lag + 5 * shake}, "hhead": {"r": 2.0 * lag - 4 * shake, "rx": 8 * shake},
        "forelock": {"r": 10 * shake},
        "rider": {"z": 0.7 * lag}, "ktorso": {"r": 1.0 * lag}, "khead": {"r": -1.0 * lag},
        "banner": {"r": 2.0 * lag},
        "tail": {"r": [0, 6, 12, 4, -6, -3][f]},
        "leg_fr": {"r": 1.0 * c + 10 * stamp}, "leg_fr2": {"r": -24 * stamp},
        "leg_br": {"r": -1.0 * c},
    })
    if f == 5:
        pose = merge(pose, F.expr("blink"))
    if f == 3:
        pose = merge(pose, H_BLINK)
    return spear_at(pose, IDLE_SPEAR + 1.5 * lag)


SPEED = 75.0
GAIT = None


def _gait():
    global GAIT
    if GAIT is None:
        GAIT = GT.Gait(8, 740, SPEED, GT.quad_feet(LEGS, GT.TROT, x_off={"fr": -1.0, "fl": -1.0, "br": -1.0,
                                                                          "bl": -1.0}),
                       0.48, lift=8.0, kick=3.5, reach=3.5, toe_off=0.0, heel_strike=0.0)
    return GAIT


def _walk(f, report=None):
    g = _gait()
    lagp = 2 * math.pi * (f - 1) / g.frames

    def extra(ctx):
        p = ctx["p"]
        post = -math.cos(2 * (lagp - ctx["low"] / 2))
        return merge(STANCE, {
            "neck": {"r": -6 * math.cos(2 * p - 0.5)}, "hhead": {"r": 4 * math.cos(2 * p - 1.1)},
            "rider": {"z": 1.4 * post}, "ktorso": {"r": -3.0 * post}, "khead": {"r": 2.0 * post},
            "karm_r": {"r": 3.0 * post}, "banner": {"r": 6 * post},
            "tail": {"r": 8 * math.sin(2 * p - 1.3)}, "forelock": {"r": 7 * math.cos(2 * p - 1.2)},
        })
    out = GT.quad_walk(RIG, f, g, {}, trunk="horse", base_z=-4.6, bob=1.8, beats=2, pitch=2.0, roll=1.5,
                       extra=extra, report=report)
    post = -math.cos(2 * (lagp - math.pi * g.stance / 2))
    return spear_at(out, IDLE_SPEAR + 4.0 * post)


# attack: 10 unique poses in the 12 heavy steps (moves.HEAVY_MELEE_MS), impact on pose 6
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#      shift  dip  rise HOLD burst reach IMPACT skid follow settle
A_X = [-1.0, -2.5, -5.0, -6.5, 0.0, 4.0, 6.0, 5.0, 3.0, 1.0]
A_Z = [0.0, -1.5, -2.5, -3.0, 3.0, 4.0, 0.0, -1.0, 0.0, 0.0]
A_R = [2, 4, 8, 10, 6, 2, -5, -4, -2, 0]
A_Q = [-0.02, -0.05, -0.07, -0.08, 0.06, 0.04, -0.08, 0.02, 0.0, 0.0]
A_SX = [1.0, 1.0, 0.97, 0.96, 1.07, 1.05, 1.0, 1.0, 1.0, 1.0]
LFR = [(4, -8), (8, -20), (10, -32), (12, -40), (40, -70), (44, -40), (20, 0), (26, -4), (10, 0), (0, 0)]
LFL = [(0, 0), (4, -10), (6, -22), (8, -28), (30, -80), (38, -58), (14, 0), (20, 0), (6, 0), (0, 0)]
LBR = [(2, 0), (6, 4), (14, 8), (20, 10), (-28, 0), (-34, 12), (-16, 0), (6, 0), (2, 0), (0, 0)]
LBL = [(2, 0), (4, 2), (10, 6), (16, 8), (-32, 0), (-26, 14), (-12, 0), (10, 0), (4, 0), (0, 0)]
NECK = [2, -2, 6, 10, -6, -10, 6, 10, 4, 0]
HHEAD = [0, 4, -4, -6, 4, 6, -8, -10, -2, 0]
KT = [2, 4, 8, 10, 0, -10, -22, -18, -6, 0]           # rider lean (+ back)
RZ = [0, 1.0, 4.5, 7.0, 5.0, 2.0, -1.0, -0.5, 0.0, 0.0]   # rises in the stirrups
# both hands go up over the helmet on the rise and the hold (upper arm about 70 deg, forearm straight up), then
# drive forward and down through the thrust
KARM_R = [30, 70, 130, 166, 140, 106, 84, 75, 40, KR0]
KFORE_R = [50, 10, -14, -12, -56, -62, -42, -59, 40, KF0]
KARM_L = [22, 40, 122, 158, 134, 100, 80, 70, 30, 22]
KFORE_L = [20, 20, -10, -8, -52, -58, -40, -56, 20, 20]
# the held extreme (3): standing in the stirrups, the spear high over his head with the point cocked forward and down
# at the target (6.3, 6.4; review item 10: it was a level couch), then driven down two-handed
SP = [74, 60, 8, -22, -27, -30, -32, -34, 20, IDLE_SPEAR - 4]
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
        "karm_l": {"r": KARM_L[f] - 22}, "kfore_l": {"r": KFORE_L[f] - 20},
        "banner": {"r": [0, 2, 4, 6, -4, -8, -12, -8, -2, 0][f]},
        "tail": {"r": A_TAIL[f]},
    })
    if f in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.7}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -0.8}})
    pose = spear_at(pose, SP[f])
    if f in (4, 5):
        pose["yari"]["sz"] = 1.1
    return pose


TIP = (SX, SY, SZ + SHAFT_UP + 1.4 + BLADE_L)
THRUST = {"kind": "streak", "joint": "yari", "point": TIP, "color": "#DDE3EA", "width_lu": 9.0, "white": 0.4}


def _attack_clip():
    ov = {
        4: [dict(THRUST, **{"from": 3, "t0": 0.0, "t1": 1.0}),
            {"kind": "dust", "ground": (-20.0, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 81, "spread": 1.1,
             "dir": -1.0}],
        5: [dict(THRUST, **{"from": 4, "t0": 0.2, "t1": 1.0, "width_lu": 8.0})],
        6: [dict(THRUST, **{"from": 5, "t0": 0.4, "t1": 1.0, "width_lu": 7.0}),
            {"kind": "burst", "joint": "yari", "point": TIP, "r0_lu": 8.0, "r1_lu": 15.0, "n": 6,
             "a0": -110.0, "arc": 150.0},
            {"kind": "dust", "ground": (30.0, 0.0), "size_lu": 9.0, "puffs": 5, "seed": 82, "spread": 1.2}],
        7: [{"kind": "dust", "ground": (32.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 83, "spread": 1.4}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6, smear=4,
                  sequence=ATTACK_SEQ, overlays=ov)


def _hit(k):
    def recoil(a, shake):
        return {"body": dict(squash(-0.06 * max(a, 0)), x=-4.0 * max(a, 0) + 1.0 * min(a, 0)),
                "horse": {"r": 4 * a},
                "neck": {"r": 12 * a}, "hhead": {"r": -6 * a + 8 * shake, "rx": 10 * shake},
                "ktorso": {"r": 12 * a}, "khead": {"r": 8 * a}, "banner": {"r": 10 * a},
                "karm_r": {"r": 14 * max(a, 0)}, "tail": {"r": 10 * a},
                "leg_br": {"r": -8 * max(a, 0)}, "leg_bl": {"r": -6 * max(a, 0)}}
    pose = M.hit_beast(k, STANCE, recoil, face_hurt=merge(F.expr("squeeze", "grit"), H_BLINK))
    return spear_at(pose, IDLE_SPEAR + 12 * M.HIT_AMT[k])


#        struck rear  thrown  air  buckle flop settle shrink
D_HR = [4, 24, 20, 4, -6, -2, 0, 0]
D_Z = [0, 0, 0, 0, -10, -18, -17, -17]
D_X = [-3, -4, -4, -2, 0, 0, 0, 0]
D_Q = [-0.08, 0.06, 0.03, 0.0, -0.1, -0.06, -0.03, -0.05]
D_S = [1, 1, 1, 1, 1, 1, 1, 0.94]
D_LF = [(6, -10), (44, -90), (40, -80), (6, -6), (-40, 110), (-62, 128), (-64, 130), (-64, 130)]
D_LB = [(-4, 0), (-6, 0), (-4, 0), (0, 0), (20, -30), (58, -118), (60, -122), (60, -122)]
D_NECK = [10, 18, 14, 0, -18, -30, -32, -32]
D_HH = [-6, -8, -6, 0, 8, 14, 16, 16]
D_RX = [0, -4, -22, -40, -48, -50, -50, -50]
D_RZ = [0, 3, 22, 10, -20, -14, -14, -14]
D_RR = [4, 25, 110, 250, 450, 450, 450, 450]


def _die(k):
    pose = merge(STANCE, M.body_about(HOOF_B, x=D_X[k], z=D_Z[k], r=D_HR[k], q=D_Q[k], s=D_S[k]), {
        "leg_fr": {"r": D_LF[k][0]}, "leg_fr2": {"r": D_LF[k][1]},
        "leg_fl": {"r": D_LF[k][0] - 6}, "leg_fl2": {"r": D_LF[k][1] - 8},
        "leg_br": {"r": D_LB[k][0]}, "leg_br2": {"r": D_LB[k][1]},
        "leg_bl": {"r": D_LB[k][0] - 4}, "leg_bl2": {"r": D_LB[k][1] + 6},
        "neck": {"r": D_NECK[k]}, "hhead": {"r": D_HH[k]},
        "tail": {"r": [0, 20, 16, 6, -10, -20, -20, -20][k]},
        "rider": {"x": D_RX[k], "z": D_RZ[k], "r": D_RR[k] - D_HR[k]},
        "karm_l": {"r": [20, 60, 120, 80, 40, 40, 40, 40][k]},
        "karm_r": {"r": [10, 40, 90, 60, 30, 30, 30, 30][k]},
        "ktorso": {"r": [6, 10, 0, 0, 0, 0, 0, 0][k]},
        "banner": {"r": [0, 6, 40, 10, 2, -2, -4, -4][k]},
    })
    pose = spear_at(pose, [IDLE_SPEAR + 8, IDLE_SPEAR + 20, 120, 150, 168, 174, 174, 174][k])
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"), H_BLINK)
    elif k < 4:
        pose = merge(pose, F.expr("o"))
    else:
        pose = merge(pose, F.expr("x", "tongue"), H_BLINK)
    return pose


def clips():
    cl = [
        M.clip("idle", [_idle(f) for f in range(M.IDLE_FRAMES_HEAVY)],
               [M.IDLE_MS_HEAVY] * M.IDLE_FRAMES_HEAVY, loop=True),
        M.walk_clip("walk", RIG, _walk, _gait(), "rider"),
        _attack_clip(),
        M.clip("hit", [_hit(k) for k in range(5)], M.HIT_MS),
        M.clip("die", [_die(k) for k in range(8)], M.DIE_MS_HEAVY, sequence=M.DIE_SEQ_HEAVY,
               extra=M.die_meta(HEIGHT_LU, heavy=True)),
    ]
    return M.check_variants(M.check_contract(cl, heavy=True))
