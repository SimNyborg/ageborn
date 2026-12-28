"""Spear Hunter: Stone Age anti-armor with reach (DESIGN A5.2). Long flint spear, pierce, 72 lu.

Look (A11): the tallest and leanest of the cave folk, darker skin, a swept-back black mane
with two big team feathers (follow-through), ochre cheek stripes (accent), a bone tooth
necklace, a team sash across the chest and a team loincloth. The oversized spear (about his
own height, polearm = reach) is held low and forward with both hands, flint head up front
so the role reads at a glance. Bone earrings, fur leg wraps and a quiver of spare flint
points on his back; two cream feathers hang from the spear binding.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_v3 (C4): two uneven breaths, peers out under his hand on the second, blink
  walk    walk v3 jog (ANIM_SPEC G1): the spear sloped back on the shoulder, the far arm pumping
  attack_b  low level two-handed thrust from a crouch
  attack_c  feint jab, pull back, full lunge
  attack  LEAPING FISH-STAB: coils, raises the spear overhead point-down, hops in and stabs
          down and forward (streak smear, dust, impact lines); the spear quivers, then he
          pulls it out
  hit     moves.hit_v2 light (item 57 C3);  die  moves.die_d1v2 "timber" (C1, C10): rigid, falls flat on his face
  ready   (C6) the spear level at the foe's chest, bobbing in a low guard
  spear_set  (items 51/52, extras sheet) THE SPEAR SET OVER THE SHIELD: cocks the spear up, swings it down level as
          he lunges onto the near foot, then holds it level at shoulder height (the Phalanx's second rank)
"""
import math

from ageborn_art import colors as CC
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import gait as G
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from ageborn_art.rigs_stone import CaveBody
from units import stone_w1 as W1

SLUG = "spear_hunter"
GAIT_NAME = "biped"
NAME = "Spear Hunter"
HEIGHT_LU = 72
CANVAS = (330, 224)
FEET = (130, 200)
ANCHORS = {"head": (2, 70), "hitCenter": (0, 34)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Stone lean sculpt (a long face and chin, a long straight nose, a narrowed
# almond squint looking far ahead) with his own swept-back mane: the tall spear hunter
HEAD_TYPE = H.card("stone", "lean", nose="long", hair=None, beard=None, lid=0.24, low_lid=0.16, look=(0.6, 0.0),
                   tone=None)
SKIN = H.tone("ebony")    # (Track FACES, the deep complexions, 2026-12-24; was #A8876F)
HAIR = "#3A302A"
FUR = "#6F6255"
WOOD = "#9C8468"
FLINT = "#77726B"
FLINT_HI = "#A39E96"
CORD = "#C9B99A"
BONE = "#EDE3C8"
OCHRE = "#C98A3D"
EYE = "#FAF6EE"
PUPIL = "#221C19"
MOUTH = "#4A2424"
TOOTH = "#F4EEDC"
QUIVER = "#7A5E48"
LEATHER_DK = "#56412F"    # the belt, the quiver's rim and ties, the thong (W1)
HAIR_LT = "#5C4A3E"       # lighter locks in the black mane (28 levels over it)

# the detail standard (art round W1, Track STONE; ageborn_art/look.py, the pilot's recipe in units/bonker.py)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = W1.HIGHLIGHT_SOLDIER
LOOK_SHADE = W1.SHADE_SOLDIER
LOOK_RIM = W1.RIM_SOLDIER
MATERIAL_KINDS = W1.kinds({SKIN: "skin", HAIR: "fur", HAIR_LT: "fur", FUR: "fur", WOOD: "wood", FLINT: "stone",
                           FLINT_HI: "stone", CORD: "leather", BONE: "bone", QUIVER: "leather",
                           LEATHER_DK: "leather", "team": "hide"})

SPEAR_FWD = 50.0   # tip distance ahead of the near fist (rest: the spear points +X)
SPEAR_BACK = 28.0


THIGH_Z, KNEE_Z, ANKLE_Z = 20.0, 11.8, 4.2   # walk v3: longer legs (ANIM_SPEC 2.0 rule 5)
LIFT = 1.5


def build(rig):
    global ARM_R, ARM_L, TIPSPEC, RIG
    RIG = rig
    body = CaveBody(rig, SKIN, FUR, hip_z=18.5, knee_z=KNEE_Z, ankle_z=ANKLE_Z, waist_z=19.5,
                    shoulder_z=39.0, neck_z=41.0, hip_y=5.4, shoulder_y=11.2,
                    elbow=(1.5, 31.0), wrist=(3.8, 24.0), leg_r=(3.8, 3.3, 3.0),
                    arm_r=(3.9, 3.4, 3.3), fist_r=3.9, torso=((0, 31.5), (9.4, 8.6, 11.2)),
                    torso_taper=(0.92, 1.06), foot_len=4.3, thigh_z=THIGH_Z, foot_joint=True,
                    far_shade=0.8)
    rig.rest_offset["torso"] = (0, 0, LIFT)
    fr = body.fist["r"]

    # team sash across the chest and a team loincloth that swings
    g = Geo().capsule((8.0, -6.0, 26.5), (-1.0, 8.0, 40.0), 3.8, 3.4)
    g.capsule((-7.8, -3.0, 26.5), (-1.0, 8.0, 40.0), 3.6, 3.4)
    g.blob((0.4, 0, 25.6), (10.3, 9.7, 4.6), p=2.8)
    sash_face = F.Face(rig, "torso", [g])
    rig.part("torso", g, team=True)
    # W1: a team-dark stripe down the sash's middle, laid in short pieces that follow its depth (two tones)
    pts = [(7.4, 27.6), (5.6, 30.4), (3.8, 33.2), (2.0, 36.0), (0.4, 38.6)]
    W1.stripes(rig, "torso", sash_face, [[a, b] for a, b in zip(pts, pts[1:])], w=2.6)
    rig.secondary("cloth", "hips", (0.8, 0, 23.0), (0.0, 0, 12.0), max_deg=12, gain=0.9)
    rig.rest_offset["cloth"] = (0, 0, LIFT + 1.0)
    g = Geo().blob((0.8, 0, 21.2), (10.4, 9.6, 3.4), p=2.6)
    g.blob((6.2, -3.5, 15.8), (5.2, 2.6, 7.4), p=2.4, taper=(0.7, 1.0))
    g.blob((-6.0, -2.0, 15.8), (5.2, 2.8, 7.4), p=2.4, taper=(0.7, 1.0))
    cloth_face = F.Face(rig, "cloth", [g])
    rig.part("cloth", g, team=True)
    # W1: team-dark bands across the flaps near their hems and a spot on each (two tones)
    W1.stripes(rig, "cloth", cloth_face, [[(2.4, 11.4), (9.6, 11.0)], [(-9.4, 11.6), (-2.6, 11.2)]], w=2.6)
    W1.team_spots(rig, "cloth", cloth_face, [(6.0, 16.6, 1.5, 1.25), (-6.4, 17.0, 1.4, 1.15)])
    # W1: a dark leather belt (3 lu) where the sash meets the loincloth, a carved bone buckle on the near front
    W1.ring(rig, "torso", (0.6, 0, 21.6), 10.75, height=3.0, ry=10.05, fill=LEATHER_DK, segs=40, outline=0.8)
    g = Geo().blob((9.2, -6.6, 23.1), (2.3, 1.3, 2.0), p=2.4, rot=(0, 0, -36))
    rig.part("torso", g, BONE, finish="gloss", outline=0.6)
    # bone tooth necklace (W1: bigger claws, 4 lu across, on a dark thong)
    W1.thong(rig, "torso", (0.3, 0, 36.3), 7.6, LEATHER_DK, tilt_to=(1.9, 0, 38.0))
    g = Geo()
    for x, y, z in ((7.6, -5.6, 36.0), (9.1, -1.6, 35.2), (8.9, 2.6, 35.6)):
        g.lathe([(2.0, 0), (1.7, 2.2), (0, 5.0)], (x, y - 0.6, z + 1.6), (x + 0.8, y - 0.8, z - 3.2), segs=8)
    rig.part("torso", g, BONE, finish="gloss", outline=0.6)

    # head: long lean face, strong nose, stern brow; mane swept back with team feathers
    # (Track FACES, heads.py) the Stone lean sculpt, long nose and narrowed eyes in his own head frame; his mane,
    # stern brow, ochre stripes and mouth stay his own
    face = H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2.2, 0, 52.0), r=(9.4, 9.2, 10.6), cx=11.0, cz=52.2,
                  nose=(12.2, -0.4, 50.0), eye_dy=(-4.2, 3.6), eye_r=(3.5, 3.4, 4.1), pupil_r=(1.3, 2.2, 2.4),
                  mouth_x=11.0, mouth_dz=-7.0, mouth_w=5.4, capped=True, own=("brow", "mouth", "hair"))
    g = Geo().blob((-2.0, 0, 58.6), (9.6, 9.8, 5.2), p=2.2, rot=(0, -12, 0))  # hair cap
    g.blob((-7.8, 0, 52.5), (5.8, 9.2, 8.8), p=2.2)
    for (x0, z0), (x1, z1), r in (((-6, 60), (-15.5, 62), 3.2), ((-8, 55), (-17, 54), 3.0),
                                  ((-8, 50), (-15, 46.5), 2.8)):
        g.capsule((x0, 0, z0), (x1, 0, z1), r, 1.2)
    rig.part("head", g, HAIR, finish="hair")
    # W1: lighter locks swept back along the mane (two-tone hair, 2.6-2.8 lu wide)
    W1.locks(rig, "head", [((-5.0, 60.6), (-13.6, 62.0), 1.35), ((-7.4, 55.6), (-15.4, 54.4), 1.35),
                           ((-7.6, 51.0), (-13.4, 47.8), 1.3)], HAIR_LT, -6.4)
    rig.secondary("feathers", "head", (-4.0, 1.0, 60.0), (-9.0, 1.0, 74.0), max_deg=14, gain=1.2)
    g = Geo()
    tips = Geo()
    for (x1, z1), rot in (((-7.0, 74.0), (0, -22, 0)), ((-12.8, 70.0), (0, -48, 0))):
        cx, cz = (-4.0 + x1) / 2, (60.0 + z1) / 2
        g.blob((cx, 1.5, cz), (3.4, 1.1, 8.6), p=2.2, rot=rot, taper=(0.5, 1.0))
        # W1: a team-dark band across each feather near its tip (two tones on the team feathers)
        tx, tz = cx + (x1 - cx) * 0.55, cz + (z1 - cz) * 0.55
        tips.blob((tx, 0.9, tz), (3.0, 1.0, 1.7), p=2.2, rot=rot)
    rig.part("feathers", g, team=True, outline=0.8)
    look.team_part(rig, "feathers", tips, outline=0)
    g = Geo().capsule((-4.0, 1.5, 59.5), (-6.0, 1.5, 64.5), 0.7).capsule((-4.0, 1.5, 59.5), (-9.0, 1.5, 63.0), 0.7)
    rig.part("feathers", g, BONE, outline=0.6)
    # stern brow, eyes (face kit), ochre cheek stripes, tight mouth, bone earring
    rig.joint("brow", "head", (11.0, 0, 55.6))
    g = Geo().capsule((9.0, -7.6, 57.0), (12.4, -1.2, 55.2), 1.9, 1.6)
    g.capsule((12.4, 1.2, 55.2), (9.8, 6.4, 56.8), 1.6, 1.9)
    rig.part("brow", g, HAIR, finish="hair", outline=0.6)
    g = Geo()
    for z in (47.8, 45.0):
        c = face.hit(7.6, z)
        face.stroke(g, c, [(-2.2, 0.5), (2.0, -0.3)], 1.5, 0.4)
    rig.part("head", g, OCHRE, highlight=False, outline=0)
    g = Geo().capsule((1.0, -9.4, 49.0), (1.4, -9.8, 44.6), 1.0).sphere((1.4, -9.8, 43.6), 1.5, cuts=2)
    rig.part("head", g, BONE, outline=0.5)
    rig.joint("mouth", "head", (11.0, 0, 45.2))
    c = face.hit(11.4, 45.0)
    g = Geo()
    face.decal(g, c, [(-2.0, 0.5), (1.8, 0.7), (1.9, -0.3), (-1.9, -0.5)], 0.4)
    rig.part("mouth", g, H.lip_col(SKIN), outline=0, highlight=False)   # his tight mouth: the kit's lip line
    face.mouths((11.2, 44.8), 5.4, dark=H.mouth_col(SKIN))

    # team armband on the near arm, fur pad on the far shoulder
    g = Geo().capsule((0.6, -11.6, 35.0), (1.1, -11.6, 31.6), 4.0, 3.8)
    rig.part("arm_r", g, team=True, outline=0.8)
    # W1: a dark leather cuff on the spear arm's wrist with a bone bead
    W1.ring(rig, "fore_r", (3.0, -11.7, 26.4), 3.4, height=2.8, fill=LEATHER_DK, p1=(3.8, -11.7, 24.0), bulge=0.5,
            outline=0.6)
    g = Geo().sphere((3.6, -15.6, 25.6), 1.3, cuts=2)
    rig.part("fore_r", g, BONE, finish="gloss", outline=0.4)
    g = Geo().blob((0.3, 11.4, 40.2), (5.8, 5.0, 4.4), p=2.4)
    rig.part("torso", g, FUR, finish="hair")

    # the spear: along +X from the near fist; wood shaft, cord binding, big flint head
    x0, y0, z0 = fr[0], fr[1] - 1.0, fr[2]
    rig.joint("spear", "fore_r", (x0, y0, z0))
    g = Geo().lathe([(0, -SPEAR_BACK - 1.0), (1.5, -SPEAR_BACK), (1.7, 0), (1.5, SPEAR_FWD - 9.0),
                     (0, SPEAR_FWD - 8.0)], (x0, y0, z0), (x0 + 1, y0, z0), segs=12)
    rig.part("spear", g, WOOD)
    g = Geo().lathe([(2.3, SPEAR_FWD - 11.0), (2.6, SPEAR_FWD - 9.5), (2.3, SPEAR_FWD - 7.2),
                     (0, SPEAR_FWD - 7.0)], (x0, y0, z0), (x0 + 1, y0, z0), segs=12)
    g.lathe([(0, -SPEAR_BACK + 5.4), (2.0, -SPEAR_BACK + 5.5), (2.0, -SPEAR_BACK + 8.0),
             (0, -SPEAR_BACK + 8.1)], (x0, y0, z0), (x0 + 1, y0, z0), segs=12)
    rig.part("spear", g, CORD, outline=0.7)
    # leaf-shaped flint head, flattened toward the camera so the blade shape reads
    hx = x0 + SPEAR_FWD - 9.5
    g = Geo().lathe([(0, 0), (3.2, 1.2), (4.6, 4.5), (3.9, 8.0), (1.6, 11.5), (0, 13.0)],
                    (hx, y0, z0), (hx + 1, y0, z0), segs=14, squash=(1.0, 0.42))
    rig.part("spear", g, FLINT, finish="gloss")
    g = Geo().lathe([(0, 0), (1.4, 1.5), (1.8, 5.0), (0.8, 8.5), (0, 9.5)],
                    (hx + 2.0, y0 - 1.2, z0 + 1.0), (hx + 3.0, y0 - 1.2, z0 + 1.0), segs=10,
                    squash=(0.9, 0.4))
    rig.part("spear", g, FLINT_HI, outline=0, highlight=False)
    # team streamers tied under the head
    bx = x0 + SPEAR_FWD - 12.0
    g = Geo().slab([(bx, z0 - 0.5), (bx - 2.5, z0 - 11.0), (bx - 6.5, z0 - 12.5), (bx - 3.0, z0 - 0.5)],
                   y0 - 2.4, 1.2)
    g.slab([(bx + 1.0, z0 - 0.5), (bx + 2.0, z0 - 9.0), (bx - 1.5, z0 - 10.0), (bx - 1.5, z0 - 0.5)],
           y0 - 3.4, 1.2)
    rig.part("spear", g, team=True, outline=0.8)
    tip = (x0 + SPEAR_FWD + 2.0, y0, z0)
    rig.track("spearTip", "spear", tip)
    TIPSPEC = {"joint": "spear", "inner": (x0 + SPEAR_FWD - 16.0, y0, z0), "outer": tip,
             "color": FLINT_HI, "taper": 0.3, "start": 0.2, "behind": 4.0}
    # two cream feathers hanging from the head binding (they flutter)
    rig.secondary("tassel", "spear", (x0 + SPEAR_FWD - 10.0, y0 - 2.0, z0 - 1.0),
                  (x0 + SPEAR_FWD - 12.0, y0 - 2.0, z0 - 11.0), max_deg=30, gain=1.4)
    fx0 = x0 + SPEAR_FWD - 10.0
    g = Geo().blob((fx0 - 0.8, y0 - 2.6, z0 - 6.0), (1.9, 0.8, 4.6), p=2.2, rot=(0, 10, 0))
    g.blob((fx0 + 1.4, y0 - 3.4, z0 - 5.0), (1.7, 0.8, 4.0), p=2.2, rot=(0, -12, 0))
    rig.part("tassel", g, BONE, outline=0.6)
    # team-dyed leg wraps
    for side, y in (("r", -5.4), ("l", 5.4)):
        g = Geo().capsule((0.7, y, 8.4), (1.0, y, 5.2), 4.2, 4.0)
        rig.part(f"shin_{side}", g, team=True, outline=0.7)
        # W1: leather cords crossed over the wraps (a second tone in the team zone)
        W1.laces(rig, f"shin_{side}", 1.4, y - 4.25 if side == "r" else y - 4.0, 4.8, 8.6,
                 LEATHER_DK if side == "r" else CC.scale(LEATHER_DK, 0.8), n=1)
    # a quiver of spare flint points on his back
    g = Geo().capsule((-8.5, 3.0, 26.0), (-12.5, 3.0, 42.0), 3.4, 3.8)
    rig.part("torso", g, QUIVER)
    # W1: a dark rolled rim at the quiver's mouth and a tie round its middle (3 lu bands on the tube)
    W1.ring(rig, "torso", (-12.05, 3.0, 40.2), 3.75, height=2.6, fill=LEATHER_DK, p1=(-12.5, 3.0, 42.0), outline=0.5)
    W1.ring(rig, "torso", (-10.3, 3.0, 33.2), 3.6, height=2.4, fill=LEATHER_DK, p1=(-12.5, 3.0, 42.0), outline=0.5)
    g = Geo()
    for dx, dz in ((0.0, 0.0), (-2.6, -1.0), (2.2, -1.4)):
        g.lathe([(0, 0), (1.8, 1.0), (2.1, 3.2), (0, 6.4)], (-12.8 + dx, 3.0, 42.6 + dz),
                (-14.0 + dx, 3.0, 49.0 + dz), segs=8, squash=(1.0, 0.5))
    rig.part("torso", g, FLINT, finish="gloss", outline=0.6)
    rig.track("_foot", "foot_r", (2.2, -5.4, 0.0))
    rig.track("_foot_l", "foot_l", (2.2, 5.4, 0.0))
    ARM_R = body.arm("r", "spear", tip)
    ARM_L = body.arm("l")
    H.pin_head(rig, (-1.62, 52.01))   # the head tracker stays where the shipped head put it
    # damage spots (queue item 40; art/blender/README.md, spot_preview.py): never on the face or skin
    # the team armband (the spear crosses the belly band), loincloth and leg wrap, the leather quiver; a torn
    # strip from the loincloth hem
    rig.damage_spot_at("armband", "arm_r", -1.0, 31.0, 5.0, "cloth", team=True)
    # W0 milestone 7 (review A-S2): the loincloth's waistband and flaps as one big surface, the back flap apart
    rig.damage_spot_at("loincloth", "cloth", 0.5, 23.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("loincloth_back", "cloth", -5.5, 15.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("quiver", "torso", -12.0, 38.0, 5.0, "hide", fill="#7A5E48")
    rig.damage_spot_at("wrap", "shin_r", -2.0, 7.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("hem", "cloth", -6.0, 12.0, 9.0, "cloth", kind="strip", team=True)
    _mark_spots(rig)                           # level marks (P3 2.5)


ARM_R = ARM_L = None
TIPSPEC = None  # set in build() (the v1 ribbon smear is replaced by smear2 overlays)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5 and 3.1): Stripes on the team loincloth (his cheeks already wear ochre stripes, so none go near the face), the
    crescent tied in the mane in front of the feathers, a tassel hanging from its back horn."""
    rig.mark_spot_at("token", "cloth", -3.5, 19.5, 7.5, 4, "stripes", team=True)
    rig.mark_spot("crest", "head", (3.0, 0.0, 67.0), 17.5, 7, "crescent", layer="behind", turn=-8)
    rig.mark_spot("motion", "head", (-4.0, 0.0, 69.5), 20.0, 10, "tassel", turn=-25)

# -- poses ---------------------------------------------------------------------------------
def spear_arm(a, b, c, torso=0.0):
    """Arm directions in torso space; the spear angle `c` is world-level (the torso's
    rotation is taken out, so c = 0 is a level thrust whatever the lean)."""
    return ARM_R.pose(a, b, c - torso)


def off_arm(a, b):
    return ARM_L.pose(a, b)


def stance():
    # spear low at the hip, pointing forward and a little up; far hand forward on the shaft
    return merge(spear_arm(-72, -8, 14, -4), off_arm(-28, 4), {"torso": {"r": -4}})


def _idle(f):
    peer = IDLE_PEER[f]

    def extra(ctx):
        return merge(off_arm(-28 + 118 * peer, 4 + 150 * peer), {
            "arm_r": {"r": 2 * ctx["lag"]}, "spear": {"r": -3 * ctx["lag"]},
            "head": {"r": -4 * peer}, "brow": {"z": -0.6 * peer}, "pupils": {"x": 0.5 * peer}})
    base = {k: v for k, v in stance().items() if k not in ("arm_l", "fore_l")}
    return M.idle_v3(f, base, extra=extra, face_blink=F.expr("blink"), blink=1)


# item 57 C4: he shades his eyes and peers down the lane on the second breath (keys 3-5), the spear riding the breath
IDLE_PEER = [0.0, 0.0, 0.0, 0.5, 1.0, 0.6]


# -- walk v3: G1 jog at ground speed (card 70 x 1.25 = 87.5 lu/s), 8 x 70 ms ------------------------
RIG = None
SPEED = 87.5
LEGS = {s: G.Leg(f"thigh_{s}", f"shin_{s}", (1.0, y, ANKLE_Z), foot=f"foot_{s}",
                 toe=(4.9, y, 0.4), heel=(-1.4, y, 0.4)) for s, y in (("r", -5.4), ("l", 5.4))}
GAIT = G.Gait(8, 616, SPEED, G.biped_feet(LEGS["l"], LEGS["r"], x_mid=1.6), 0.38,
              lift=7.0, kick=3.5, reach=0.0, toe_off=24.0, early_lift=1.6, drag=0.3, lift_peak=0.38)
for _k, (_leg, _ph, _x, _gz) in list(GAIT.feet.items()):
    GAIT.feet[_k] = (_leg, _ph - 0.03, _x, _gz)


class _OffArm:
    @staticmethod
    def pose(a, b):
        return off_arm(a, b)


# walk carry: the spear sloped back over the near shoulder (the point up behind him)
def carry():
    return merge(spear_arm(-62, 66, 154, -11), off_arm(-80, -20), {"torso": {"r": -4}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"spear": {"r": -5 * lag}, "arm_r": {"r": 3 * lag}, "feathers": {"r": 8 * lag}}
    return M.walk_v3(RIG, f, carry(), GAIT, legs=LEGS, lean=-11.0, twist=7.0, nod=3.0,
                     arms={"l": _OffArm}, arm=35.0, elbow=(40.0, 80.0), extra=extra, report=report)


# 11 unique frames, moves.SMALL_MELEE_MS
#         read  dip   wind  HOLD  hop  lead   IMP  quiver quiver pull settle
S_A = [-76, -120, 60, 100, 90, 30, -20, -18, -20, -60, -70]
S_B = [-10, -60, 100, 95, 75, 12, -26, -24, -26, -12, -8]
S_C = [12, 10, -10, -55, -50, -40, -36, -30, -41, 0, 12]
S_T = [-4, 6, 4, 8, 0, -14, -24, -20, -22, -10, -5]
S_Q = [-0.03, -0.12, 0.06, 0.11, 0.08, 0.02, -0.18, -0.06, -0.08, 0.0, 0.0]
S_X = [-0.5, -2.0, -2.5, -2.0, 5.0, 9.0, 12.0, 11.5, 11.0, 6.0, 1.5]
S_Z = [0.0, -2.8, 0.8, 2.4, 8.5, 4.5, -2.6, -1.2, -1.6, -0.4, 0.0]
S_H = [-2, 2, -6, -12, -10, 4, 12, 8, 8, 2, 0]
S_THR = [0, -10, -4, -6, 22, 30, 34, 28, 28, 10, 2]
S_SHR = [0, 8, 0, 0, -34, -24, -28, -22, -24, -6, 0]
S_THL = [4, 10, 4, 12, -8, -16, -22, -18, -18, -6, 0]
S_SHL = [-4, -12, -2, -14, -28, -10, -8, -6, -6, -2, 0]
S_OA = [-28, -80, 50, 100, 85, 25, -10, -10, -12, -30, -28]
S_OB = [4, -30, 90, 110, 80, 10, -14, -12, -14, 2, 4]


def _attack_pose(f):
    pose = merge(spear_arm(S_A[f], S_B[f], S_C[f], S_T[f]), off_arm(S_OA[f], S_OB[f]), {
        "torso": {"r": S_T[f]}, "head": {"r": S_H[f]},
        "thigh_r": {"r": S_THR[f]}, "shin_r": {"r": S_SHR[f]},
        "thigh_l": {"r": S_THL[f]}, "shin_l": {"r": S_SHL[f]},
    }, M.body_about((0, 0, 22), x=S_X[f], z=S_Z[f], q=S_Q[f]))
    if f == 3:   # on his toes
        pose = merge(pose, {"shin_r": {"r": -12}, "shin_l": {"r": -12}})
    if f in (4, 5):
        pose["spear"]["sx"] = 1.1
    if f in (7, 8):
        pose["spear"]["sz"] = 1.0 + (0.06 if f == 7 else -0.05)
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return pose


def _attack_clip():
    tip = TIPSPEC["outer"]
    ov = {
        4: [{"kind": "streak", "joint": "spear", "point": tip, "color": FLINT_HI, "width_lu": 7.0, "from": 3}],
        5: [{"kind": "streak", "joint": "spear", "point": tip, "color": FLINT_HI, "width_lu": 8.0}],
        6: [{"kind": "dust", "joint": "spear", "point": tip, "ground_snap": True, "size_lu": 8.0, "puffs": 4,
             "seed": 3},
            {"kind": "burst", "joint": "spear", "point": tip, "r0_lu": 7.0, "r1_lu": 13.0, "n": 4, "a0": 30.0,
             "arc": 120.0}],
        7: [{"kind": "burst", "joint": "spear", "point": (tip[0] - 26.0, tip[1], tip[2]), "r0_lu": 3.0,
             "r1_lu": 6.0, "n": 2, "a0": 60.0, "arc": 60.0, "color": "#FFFFFF"}],
    }
    # item 57 C5: the thrust's own beat (moves.attack_ms("thrust")): a short wind-up into a long aim, a snap
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("thrust"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, extra=M.attack_timing("thrust", holdStep=3))


# -- attack B: low level two-handed thrust from a crouch ------------------------------------------
# unique: 0 = A read, 1 coil, 2 HOLD (deep crouch, the spear drawn back level at the hip), 3 lunge
# (streak), 4 IMPACT (full level thrust, squash), 5 overshoot, 6 = A pull, 7 = A settle
B_SEQ = [0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7]
#        coil  HOLD  lunge  IMP  over
B_A = [-100, -122, -60, -22, -28]
B_B = [-40, -32, -10, -6, -10]
B_C = [4, 2, 0, -2, 0]
B_T = [6, -4, -14, -22, -18]
B_OA = [-60, -72, -24, -12, -16]
B_OB = [-10, -22, 0, 0, -2]
B_X = [-1.5, -3.0, 6.0, 12.0, 11.0]
B_Z = [-2.5, -5.0, -3.0, -3.5, -2.6]
B_Q = [-0.08, -0.10, 0.05, -0.14, -0.04]
B_THR = [20, 30, 30, 36, 30]
B_SHR = [-30, -50, -10, -14, -12]
B_THL = [-10, -16, -30, -34, -30]
B_SHL = [-20, -36, -10, -4, -6]


def _b_pose(i):
    if i == 0:
        return _attack_pose(0)
    if i >= 6:
        return _attack_pose(i + 3)
    k = i - 1
    pose = merge(spear_arm(B_A[k], B_B[k], B_C[k], B_T[k]), off_arm(B_OA[k], B_OB[k]), {
        "torso": {"r": B_T[k]}, "head": {"r": [2, 4, 6, 10, 8][k]},
        "thigh_r": {"r": B_THR[k]}, "shin_r": {"r": B_SHR[k]},
        "thigh_l": {"r": B_THL[k]}, "shin_l": {"r": B_SHL[k]},
    }, M.body_about((0, 0, 22), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    if k == 2:
        pose["spear"]["sx"] = 1.1
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return pose


def _attack_b():
    tip = TIPSPEC["outer"]
    ov = {
        2: [{"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 22, "dir": -1.0}],
        3: [{"kind": "streak", "joint": "spear", "point": tip, "color": FLINT_HI, "width_lu": 7.0, "from": 2}],
        4: [{"kind": "streak", "joint": "spear", "point": tip, "color": FLINT_HI, "width_lu": 6.0, "t0": 0.4},
            {"kind": "burst", "joint": "spear", "point": tip, "r0_lu": 7.0, "r1_lu": 13.0, "n": 5, "a0": -60.0,
             "arc": 120.0},
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 23, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 6: ("attack", 9), 7: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(8)], M.attack_ms("thrust"), impact=4,
                  sequence=B_SEQ, overlays=ov, reuse=reuse, extra=M.attack_timing("thrust", holdStep=3))


# -- attack C: feint jab, pull back, full lunge ---------------------------------------------------
# steps: feint 45, pull back 45, HOLD 110, lunge 45 + 45 | B's impact and overshoot, A's pull, settle
C_MS = [45, 45, 110, 45, 45, 120, 60, 50, 70, 90]
C_SEQ = [0, 1, 2, 3, 3, 4, 5, 5, 6, 7]


def _c_pose(i):
    if i >= 4:
        return _b_pose([4, 5, 6, 7][i - 4] if i < 6 else i)
    tab = [  # spear arm a, b, c, torso, off a, b, x, z, q, thigh r, shin r, thigh l, shin l
        (-50, -6, 6, -10, -12, 4, 3.0, -0.5, -0.04, 12, -6, -8, -4),     # feint jab
        (-110, -50, 10, 8, -50, -10, -1.5, 0.5, 0.03, 4, -4, 6, -2),    # pull back
        (-130, 30, 6, 14, -30, 20, -3.0, 1.5, 0.08, 14, -30, -6, -10),  # HOLD: cocked high, the front knee up
        (-40, -4, 0, -16, -60, -30, 8.0, 0.0, 0.05, 34, -24, -24, -6),  # lunge
    ][i]
    a, b, c, t, oa, ob, x, z, q, thr, shr, thl, shl = tab
    pose = merge(spear_arm(a, b, c, t), off_arm(oa, ob), {
        "torso": {"r": t}, "head": {"r": [4, -4, -10, 8][i]},
        "thigh_r": {"r": thr}, "shin_r": {"r": shr}, "thigh_l": {"r": thl}, "shin_l": {"r": shl},
    }, M.body_about((0, 0, 22), x=x, z=z, q=q))
    if i == 3:
        pose["spear"]["sx"] = 1.1
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    else:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    return pose


def _attack_c():
    tip = TIPSPEC["outer"]
    ov = {0: [{"kind": "burst", "joint": "spear", "point": tip, "r0_lu": 4.0, "r1_lu": 7.0, "n": 2, "a0": -30.0,
               "arc": 60.0}],
          3: [{"kind": "streak", "joint": "spear", "point": tip, "color": FLINT_HI, "width_lu": 8.0, "from": 2}]}
    reuse = {4: ("attack_b", 4), 5: ("attack_b", 5), 6: ("attack", 9), 7: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(8)], C_MS, impact=4, sequence=C_SEQ,
                  overlays=ov, reuse=reuse, extra={"holdStep": 2})


def _hit(k):
    # C3 light: rocked back and down (the knees give with the sinking hips), the spear point dips, no stretch
    def recoil(a):
        return {"head": {"r": 17 * a}, "torso": {"r": 12 * a},
                "thigh_r": {"r": 8 * max(a, 0)}, "shin_r": {"r": -14 * max(a, 0)},
                "thigh_l": {"r": -5 * max(a, 0)}, "shin_l": {"r": -9 * max(a, 0)},
                "arm_r": {"r": -8 * a}, "spear": {"r": -8 * a},
                "arm_l": {"r": 22 * a}, "brow": {"z": 1.4 * max(a, 0)}, "feathers": {"r": 12 * a}}
    return M.hit_v2(k, "light", stance(), recoil, face_hurt=F.expr("squeeze", "grit"))


# die D1 v2 "timber" (C1, C10): struck, he goes rigid and falls stiff onto his face like a felled post, the spear
# still in his fist, flat along the ground in front of him; the arms come forward only as he lands
DIE_NAME = "d1.timber"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_DIST = round(M.vary(SLUG, "d1.dist", 0.9, 1.1), 3)
DIE_CZ, DIE_LIE = 30.0, 20.0


def _die(k):
    flail = M.D1_V2["timber"]["flail"][k]
    pose = merge(stance(), M.die_d1v2(k, DIE_CZ, DIE_LIE, HEIGHT_LU, variant="timber", dist=DIE_DIST),
                 {j: v for j, v in M.biped_d1v2_limbs(k, "timber").items() if j not in ("arm_r", "fore_r")},
                 {"feathers": {"r": 14 * flail}})
    # the spear stays level in his fist as he goes over (its world angle kept), so it lies along the ground
    pose["spear"] = dict(pose.get("spear", {}), r=pose.get("spear", {}).get("r", 0.0) - M.D1_V2["timber"]["poses"][k]["r"])
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif k < 4:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.8}})
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def _die_clip():
    land = M.d1v2_land_x("timber", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {5: [M.ground_dust(land, size_lu=9.5, seed=41, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): the spear lowered level at the foe's chest, both hands on the shaft, the weight on the front foot and
# the knees bent; the point bobs against the body (it dips as he settles, lifts as he rises)
def _ready(f):
    def extra(ctx):
        return merge(spear_arm(-58 + 3 * ctx["lift"], -6, 4 + 3 * ctx["lift"], -9), off_arm(-6 + 4 * ctx["lift"], 12),
                     {"feathers": {"r": -4 * ctx["rock"]}})
    guard = merge(stance(), {"torso": {"r": -9}, "head": {"r": 6}, "thigh_r": {"r": 16}, "shin_r": {"r": -16},
                             "thigh_l": {"r": -10}, "shin_l": {"r": -10}, "hips": {"z": -1.6}},
                  F.expr("grit"), {"brow": {"z": -0.7}})
    return M.ready_v1(f, guard, extra=extra)


# -- items 51/52 pose: spear_set (the Phalanx's second rank; the extras sheet, pipeline.POSE_CLIPS) ----------------
# The spear lowered over a shield in front and held. From the guard he cocks the spear up (the anticipation: the
# point rises, he rocks back, the far foot steps back and the near one lifts), swings it down past level as he lunges
# onto the planted near foot (a 0.94 / 1.06 squash, the point overshooting low), and settles: braced in a lunge, the
# spear level at shoulder height in both hands (the near hand back by the shoulder, the far hand forward on the
# shaft), so it rides over the rim of the shield in front, the point a little down at the foe. Steps 0-2 are the
# 260 ms lowering, played once (the third step is the first held frame); steps 3-6 the 800 ms held loop (`loopFrom`
# 3: the point dips and he leans in, then settles back; the feathers and the tassel a frame late). The feet are
# solved onto fixed marks from the lunge on.
SET_MS = [80, 90, 90, 220, 180, 220, 180]
#              x     z     q     torso head  spear arm (a, b, c world)  off arm (a, b)  near foot (x, lift, ang)  far
SET_COCK = (-1.0, -1.0, 0.03, 4, -4, (-70, 30, 48), (-40, 30), (5.0, 3.0, 12.0), (-9.0, 0.0, -14.0))
SET_DROP = (2.6, -3.4, -0.06, -12, 8, (4, 76, -12), (26, 30), (10.0, 0.0, 0.0), (-12.0, 0.0, -24.0))
SET_HOLD = (2.0, -2.6, 0.0, -9, 6, (0, 80, -4), (24, 34), (10.0, 0.0, 0.0), (-12.0, 0.0, -24.0))


def _planted(s, x, lift=0.0, ang=0.0):
    """IK target of foot `s`: its ankle at x (when flat), rolled `ang` degrees about the toe (negative: the heel
    up), lifted `lift` lu."""
    leg = LEGS[s]
    gz = leg.end.z
    px, pz = x + leg.toe.x - leg.end.x, gz + leg.toe.z - leg.end.z
    dx, dz = x - px, gz - pz
    r = math.radians(ang)
    return (leg, px + dx * math.cos(r) - dz * math.sin(r), pz + dx * math.sin(r) + dz * math.cos(r) + lift, ang)


def _set_pose(f):
    br = 0.0
    if f == 0:
        x, z, q, t, h, (a, b, c), (oa, ob), nr, fl = SET_COCK
    elif f == 1:
        x, z, q, t, h, (a, b, c), (oa, ob), nr, fl = SET_DROP
    else:
        br = [0.0, 0.5, 1.0][f - 2]
        x, z, q, t, h, (a, b, c), (oa, ob), nr, fl = SET_HOLD
        x, z, t, h, c = x + 0.5 * br, z - 0.4 * br, t - 1.5 * br, h + 1.0 * br, c - 2.0 * br
        a, oa = a + 1.5 * br, oa + 1.5 * br
    pose = merge(spear_arm(a, b, c, t), off_arm(oa, ob), {
        "torso": {"r": t}, "head": {"r": h}, "pupils": {"x": 0.5}, "feathers": {"r": -4.0 * br},
    }, M.body_about((0, 0, 22), x=x, z=z, q=q))
    pose = G.solve(RIG, pose, {"r": _planted("r", *nr), "l": _planted("l", *fl)})
    if f == 1:
        pose["spear"]["sx"] = 1.06
        return merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})


def _spear_set():
    tip = TIPSPEC["outer"]
    ov = {1: [{"kind": "streak", "joint": "spear", "point": tip, "color": FLINT_HI, "width_lu": 6.0, "from": 0,
               "t0": 0.35},
              {"kind": "dust", "ground": (12.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 64, "spread": 0.8}]}
    return M.clip("spear_set", [_set_pose(f) for f in range(5)], SET_MS, loop=True,
                  sequence=[0, 1, 2, 2, 3, 4, 3], overlays=ov, extra={"loopFrom": 3})


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
        _spear_set(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
