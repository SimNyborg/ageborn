"""Corsair: Gunpowder Age infantry (DESIGN A5.4). Cutlass, blunt, Boarding Hook, ~68 lu.

Look (A11, Gunpowder palette): a stocky pirate in a black tricorne (cream braid, a cream badge,
a team cockade) over a team bandana whose knot tails fly behind, a black beard and moustache, an
eyepatch on the far eye (the strap crosses his brow) and a brass earring. A team coat with long
tails and a cream anchor on its flank, open over a cream shirt with green stripes, a team sash with flying
tails, a leather belt with a big brass buckle, baggy dark breeches and tall black cuffed boots.
He swings an oversized curved cutlass with a brass basket hilt in the near hand and carries an
iron grapnel with a rope coil in the far hand, so the Boarding Hook trait reads at a glance.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`, `kit_medieval.py`):
  idle    moves.idle_v3 (item 57 C4): flips a brass coin off his hook on the second breath, catches it, taps the
          cutlass on his boot
  ready   (C6) en garde, the cutlass point at the foe's eyes
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1) with a swagger (hip sway, shoulder
          roll): the cutlass rests back on his near shoulder, the hook arm pumping, planted feet,
          the coat tails, sash and bandana knot late
  attack_b  RISING DIAGONAL SLASH: drops into a deep crouch with the cutlass hanging low behind
          his back knee (the held extreme, a low silhouette), then springs up onto his toes and
          rips the blade up and forward through the target (a rising crescent), tip high
  attack_c  SPIN CUT: winds his shoulders away with the blade level behind him (the held
          extreme), then whips round a full turn (a ring smear) and cuts flat through the target
  attack  HOOK YANK AND LUNGING SLASH: he flicks the grapnel out at the target (a streak), yanks
          it back to his hip and rears back with the cutlass cocked high behind his head (the
          held extreme), then throws a deep fencing lunge (front knee bent, back leg straight)
          and cuts the blade over and down through the target (a crescent smear), tip low in
          front with impact lines and dust, a yell, and the blade follows through past the target
  hit     moves.hit_v2 light (C3): the tricorne lifts off his head
  die     D1 v2 "stagger" (C10): two stumbling steps back, the cutlass arm windmilling, then flat on his back;
          the tricorne flies off on the teeter (C7)
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
from ageborn_art import gait as GT  # noqa: F401
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_gunpowder as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import gunpowder_w2 as GW

SLUG = "corsair"
GAIT_NAME = "biped"
NAME = "Corsair"
HEIGHT_LU = 68
CANVAS = (360, 310)
FEET = (156, 262)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True

BEARD = "#2F2724"
BEARD_LT = "#54463D"
BREECH = "#76644F"     # W2: lighter than the boots (was the dark #4A3B2E)
BOOT = "#3B3432"       # W2: a lit side that separates from the outline (was #2E2A2A)
BLADE = "#C9D0D8"
BLADE_DK = "#8C96A2"
ROPE = "#B8A27E"
STRIPE = "#5E7F72"
HAT = "#3A3637"        # W2: a mid-value lit side on the big hat (was #2E2B2C)
FEATHER = "#F4EEDC"
COIN = "#E2C25A"

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Corsair is the coat's back half, the sleeves, the tails, the tricorne and the boots, so
# the detail goes there: a leather baldric over the near shoulder (down the chest with a brass buckle and down the
# back), team-dark facings down the open front, a team-dark sash and a team-dark band over the tails' cream hem
# (the team zone in two tones), brass buttons on the cream cuffs, tan turned-down cuffs on the boots, lighter
# breeches and a lighter hat and boots (dark materials need a mid-value lit side, W1 review).
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.93
# a clearer light-to-shadow structure (look.SHADE), as the pilot's and W1's soldiers
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder bruiser (a square jaw, small deep-set eyes) with a hooked nose
# and his own black beard, moustache and eyepatch, grinning: a stocky build
HEAD_TYPE = H.card("gunpowder", "bruiser", hair=None, beard=None, moustache=None, nose="hook", nose_k=1.05,
                   mouth="grin", tone="tan")
BUILD = "stocky"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {B.SKIN: "skin", BEARD: "fur", BEARD_LT: "fur", B.CREAM: "cloth", STRIPE: "cloth", BREECH: "cloth",
                  _FAR(BREECH): "cloth", BOOT: "leather", _FAR(BOOT): "leather", B.TAN: "leather",
                  _FAR(B.TAN): "leather", HAT: "cloth", FEATHER: "bone", B.LEATHER: "leather", B.BRASS: "bronze",
                  BLADE: "iron", BLADE_DK: "iron", ROPE: "cloth", B.IRON: "iron", B.BLACK: "leather",
                  COIN: "gold", "#2A211D": "fur", "team": "cloth"}

# Ghost Corsair (DESIGN A5.8, epic): the same pirate come back as a sea ghost, the same model. Pale sea-green
# skin, a grey-green beard and pale grey-green clothes, verdigris for the brass, a pale spectral blade; the coat,
# sash, bandana and cockade stay team.
GHOST = {B.SKIN: "#C8DCD6", BEARD: "#7E968F", BEARD_LT: "#9DB3AC", "#2A211D": "#748C85", B.CREAM: "#E2ECE8", STRIPE: "#8FA9A2",
         BREECH: "#5C706B", _FAR(BREECH): CL.scale("#5C706B", 0.8), BOOT: "#3E4B48",
         _FAR(BOOT): CL.scale("#3E4B48", 0.8),
         B.TAN: "#9EB2AC", _FAR(B.TAN): CL.scale("#9EB2AC", 0.8), HAT: "#3C4A47", FEATHER: "#F0F6F4",
         B.LEATHER: "#6A7C77", B.BRASS: "#9DB8AE", BLADE: "#D6EEE8", BLADE_DK: "#9AB8B1", ROPE: "#A9BBB4",
         B.IRON: "#55646A", B.BLACK: "#34403E", COIN: "#C4D6CC"}
GHOST_KINDS = {"#C8DCD6": "skin", "#7E968F": "fur", "#9DB3AC": "fur", "#748C85": "fur", "#E2ECE8": "cloth", "#8FA9A2": "cloth", "#5C706B": "cloth",
               CL.scale("#5C706B", 0.8): "cloth", "#3E4B48": "leather", CL.scale("#3E4B48", 0.8): "leather",
               "#9EB2AC": "leather", CL.scale("#9EB2AC", 0.8): "leather", "#3C4A47": "cloth", "#F0F6F4": "bone",
               "#6A7C77": "leather", "#9DB8AE": "bronze", "#D6EEE8": "iron", "#9AB8B1": "iron", "#A9BBB4": "cloth",
               "#55646A": "iron", "#34403E": "leather", "#C4D6CC": "gold"}
SKINS = {"ghost_corsair": {"palette": dict(SKIN_PALETTE, **GHOST), "kinds": GHOST_KINDS}}

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand: cutlass
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)   # far hand: grapnel
BL = 35.0                            # blade length from the hand
HAT_C = (1.0, 0.0, 59.6)             # tricorne pivot (it pops off in the death)
VEST = ((-0.6, 0, 28.0), (11.9, 11.0, 11.6))   # the team coat's blob (centre, radii)


def _hat(rig, joint):
    B.tricorn(rig, joint=joint, c=HAT_C, color=HAT, trim=B.CREAM, team_cockade=True, scale=1.18)
    # a skull-and-bones badge on the front corner (cream, reads as a white dot at 1x)
    g = Geo().blob((HAT_C[0] + 13.0, -3.6, HAT_C[2] + 4.2), (1.6, 2.6, 2.6), p=2.2)
    rig.part(joint, g, FEATHER, outline=0.5)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    # legs (walk v3): baggy breeches, tall black boots with flared cuffs, short feet
    G.legs_v3(rig, BREECH, BOOT, thigh_r=5.6, tall_boot=True, cuff=B.TAN)
    g = Geo().blob((1.6, -B.LEG_Y - 4.4, 6.6), (1.8, 1.0, 1.6), p=2.4)
    rig.part("shin_r", g, B.BRASS, finish="metal", outline=0.5)

    # torso: cream shirt with green stripes, team waistcoat open at the front, sash, belt
    shirt = Geo().blob((0, 0, 28.5), (11.4, 10.2, 11.8), p=2.3, taper=(1.1, 0.95))
    shirt.blob((0, 0, 18.0), (10.8, 9.8, 4.8), p=2.6)
    sface = F.Face(rig, "torso", [shirt])
    rig.part("torso", shirt, B.CREAM)
    g = G.stripes(sface, Geo(), (33.0, 29.2, 25.4), 7.0, 14.0, 2.4)
    rig.part("torso", g, STRIPE, highlight=False, outline=0)
    vest = Geo().blob((-0.6, 0, 28.0), (11.9, 11.0, 11.6), p=2.5, taper=(1.12, 0.94))
    vest.clip((0, 0, 37.4), (0, 0, 1))
    vest.clip((8.2, 0, 0), (1, -0.35, 0))  # open front: the shirt shows
    rig.part("torso", vest, team=True)
    # W2: team-dark facings down the open front (the coat in two tones) and a leather baldric across the chest
    g = KD.shell(*VEST, p=2.5, taper=(1.12, 0.94), grow=0.3,
                 keep=(((8.2, 0, 0), (1, -0.35, 0)), ((5.0, 0, 0), (-1, 0.35, 0)), ((0, 0, 37.4), (0, 0, 1)),
                       ((0, 0, 24.6), (0, 0, -1))))
    look.team_part(rig, "torso", g)
    g = GW.diag_band(*VEST, 34.0, 2.2, 5.6, p=2.5, taper=(1.12, 0.94), grow=0.6,
                     keep=(((0, 0, 37.6), (0, 0, 1)), ((0, 0, 22.0), (0, 0, -1))))
    rig.part("torso", g, B.LEATHER, outline=0.4)
    g = GW.diag_band(*VEST, 146.0, 5.4, 8.8, p=2.5, taper=(1.12, 0.94), grow=0.6,
                     keep=(((0, 0, 37.6), (0, 0, 1)), ((0, 0, 22.0), (0, 0, -1))))
    rig.part("torso", g, B.LEATHER, outline=0.4)    # the baldric's back run (the side the arm leaves clear)
    p = GW.on_surface(rig, "torso", [Geo().blob(VEST[0], tuple(r + 0.6 for r in VEST[1]), p=2.5,
                                               taper=(1.12, 0.94))], 3.8, 29.6)
    g = Geo().blob(p, (2.0, 1.0, 2.0), p=2.4)
    g.blob((p[0], p[1] - 0.6, p[2]), (1.1, 0.8, 1.1), p=2.4)
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.5)
    g = Geo().blob((0.4, 0, 19.6), (12.2, 11.3, 3.2), p=3.0)
    look.team_part(rig, "torso", g)          # the sash (team-dark; team, so he keeps 18% team in the jog)
    g = Geo().blob((0.5, 0, 23.2), (12.0, 11.1, 1.7), p=3.2)
    rig.part("torso", g, B.LEATHER)
    g = Geo().blob((11.9, -3.2, 23.2), (1.7, 3.0, 2.6), p=2.4)
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.6)
    rig.secondary("sash", "hips", (-7.0, -8.0, 19.0), (-12.0, -9.5, 8.0), max_deg=18, gain=1.3)
    rig.rest_offset["sash"] = (0, 0, K.V3_LIFT + 3.0)
    g = Geo().capsule((-7.0, -8.6, 19.0), (-11.8, -9.8, 9.5), 2.6, 2.0)
    g.capsule((-6.0, -9.4, 19.0), (-7.8, -10.6, 10.5), 2.2, 1.6)
    g.blob((-6.5, -8.8, 19.4), (3.0, 2.2, 3.0), p=2.2)
    look.team_part(rig, "sash", g)
    # long coat tails behind the legs (team, a cream hem), swinging late
    rig.secondary("tails", "hips", (-5.0, 0, 18.0), (-8.5, 0, 5.0), max_deg=16, gain=1.2)
    rig.rest_offset["tails"] = (0, 0, K.V3_LIFT + 4.5)
    tl = Geo().blob((-6.0, 0, 11.0), (5.4, 10.8, 8.6), p=2.6, taper=(0.7, 1.0), rot=(0, 10, 0))
    tf = F.Face(rig, "tails", [tl])
    rig.part("tails", tl, team=True)
    g = G.anchor(tf, Geo(), (-7.0, 11.4), s=0.95)
    rig.part("tails", g, B.CREAM, highlight=False, outline=0)
    g = Geo().blob((-7.4, 0, 3.4), (4.2, 11.2, 1.9), p=2.6, rot=(0, 10, 0))
    rig.part("tails", g, B.CREAM)
    g = KD.band_z((-6.0, 0, 11.0), (5.4, 10.8, 8.6), 4.6, 8.4, p=2.6, taper=(0.7, 1.0), rot=(0, 10, 0))
    look.team_part(rig, "tails", g)          # W2: a team-dark band over the cream hem
    g = Geo().blob((4.0, 0, 36.5), (5.6, 6.4, 2.4), p=2.4)  # open collar
    rig.part("torso", g, B.CREAM)

    # head: beard, one visible eye, a patch on the far eye with a strap across the brow
    beard = Geo().blob((7.4, 0, 41.2), (8.6, 10.4, 5.6), p=2.3)
    beard.blob((10.4, 0, 37.6), (4.8, 5.4, 4.4), p=2.2)
    hair = Geo().blob((-5.5, 0, 47.0), (5.8, 10.6, 6.4), p=2.2)
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=BEARD, c=(2, 0, 49.0), r=(11.8, 11.2, 11.6), cx=12.2, cz=50.2,
           nose=(14.2, -0.6, 47.6), eye_dy=(-4.6, 4.4), eye_r=(3.8, 3.6, 4.5), mouth_x=13.6, mouth_dz=-8.8,
           capped=True, extra_geos=[beard, hair], brow_hex=BEARD)
    rig.part("head", beard, BEARD, finish="hair")
    g = Geo()                                  # W2: lighter rounded tufts in the beard (two-tone hair, W1 review)
    for c, r in (((12.2, -6.6, 40.6), (2.4, 1.6, 2.2)), ((9.2, -8.4, 43.6), (2.2, 1.6, 2.4)),
                 ((13.6, -3.6, 37.6), (2.2, 1.6, 2.0))):
        g.blob(c, r, p=2.2)
    rig.part("head", g, BEARD_LT, finish="hair", outline=0)
    rig.part("head", hair, BEARD, finish="hair")
    B.moustache(rig, BEARD, cx=13.8, z=44.8)
    g = Geo().blob((13.2, 5.0, 50.2), (2.8, 3.6, 4.4), p=2.4)          # the patch (far eye)
    g.capsule((13.4, 3.0, 52.4), (11.8, -2.0, 55.6), 0.9)             # strap over the brow
    g.capsule((11.8, -2.0, 55.6), (6.0, -9.6, 56.0), 0.9)
    g.capsule((6.0, -9.6, 56.0), (-4.0, -10.8, 53.0), 0.9)
    rig.part("head", g, B.BLACK, outline=0.6)
    g = Geo().lathe([(1.9, -0.5), (1.9, 0.5), (1.1, 0.5), (1.1, -0.5)], (-1.0, -12.4, 42.8),
                    (-1.0, -13.4, 42.8), segs=12)
    rig.part("head", g, B.BRASS, finish="metal", outline=0.5)
    # the team bandana under the hat (shows at the back) with knot tails that fly behind
    g = Geo().blob((-1.0, 0, 55.0), (12.0, 11.8, 6.6), p=2.4)
    g.clip((0, 0, 54.4), (0, 0, -1))
    g.clip((0.0, 0, 0), (1, 0, 0))
    g.blob((-10.6, 0, 54.0), (3.6, 4.2, 3.6), p=2.2)
    rig.part("head", g, team=True)
    rig.secondary("knot", "head", (-11.5, 0, 53.2), (-20.0, 0, 47.0), max_deg=18, gain=1.4)
    g = Geo().capsule((-11.5, -1.6, 53.2), (-20.0, -2.6, 49.0), 2.8, 1.9)
    g.capsule((-11.5, 1.6, 52.6), (-18.0, 2.6, 44.6), 2.5, 1.7)
    rig.part("knot", g, team=True)
    rig.joint("hat", "head", HAT_C)
    _hat(rig, "hat")
    rig.joint("hat_loose", "root", HAT_C, hidden=True)
    _hat(rig, "hat_loose")

    # arms: rolled cream sleeves with team waistcoat shoulders, bare forearms, leather cuffs
    for s in ("r", "l"):
        y = B.ARM_Y[s]
        g = Geo().capsule((0, y, B.SHOULDER_Z), (0, y, B.ELBOW_Z), 4.9, 4.4)
        rig.part(f"arm_{s}", g, team=True)                                  # coat sleeve
        g = Geo().blob((0, y, B.ELBOW_Z + 0.4), (5.3, 5.3, 2.2), p=2.6)   # big cream cuff
        rig.part(f"arm_{s}", g, B.CREAM)
        cuff = Geo().blob((0, y, B.ELBOW_Z + 0.4), (5.3, 5.3, 2.2), p=2.6)   # (rig.part takes its Geo)
        GW.studs(rig, f"arm_{s}", [cuff], [(-2.0, B.ELBOW_Z + 0.4), (2.0, B.ELBOW_Z + 0.4)], r=1.25)
        g = Geo().capsule((0, y, B.ELBOW_Z), (0, y, B.HAND_Z + 2.0), 4.0, 3.8)
        rig.part(f"fore_{s}", g, B.SKIN)
        g = Geo().blob((0, y, B.HAND_Z + 3.4), (4.6, 4.6, 1.8), p=2.6)
        rig.part(f"fore_{s}", g, B.LEATHER)
        g = Geo().blob((0.4, y, B.HAND_Z - 0.4), (4.5, 4.3, 4.5), p=2.3)
        g.blob((2.8, y - 1.4 * (1 if s == "r" else -1), B.HAND_Z + 0.8), (1.6, 1.5, 2.2), p=2.2)  # thumb
        rig.part(f"hand_{s}", g, B.SKIN)
    for s, y in (("r", -12.4), ("l", 11.8)):
        g = Geo().blob((0, y, 37.0), (6.0, 5.4, 4.8), p=2.4)
        rig.part(f"arm_{s}", g, team=True)

    # cutlass: modelled pointing up from the near fist; a broad curved blade with a fuller,
    # a big brass basket guard, a leather grip and a pommel
    hx, hy, hz = HR
    back = [(hx - 1.6, hz + 4.0), (hx - 0.8, hz + 15), (hx + 1.2, hz + 26), (hx + 4.4, hz + 35),
            (hx + 8.2, hz + 4 + BL)]
    edge = [(hx + 10.8, hz + 4 + BL - 4.0), (hx + 9.6, hz + 30), (hx + 7.2, hz + 19),
            (hx + 4.8, hz + 9), (hx + 2.6, hz + 4.0)]
    g = Geo().slab(back + edge, hy - 0.8, 1.6)
    rig.part("hand_r", g, BLADE, finish="metal", outline_hex="#6F7780")
    g = Geo().capsule((hx + 0.6, hy - 1.8, hz + 7.0), (hx + 3.0, hy - 1.8, hz + 30.0), 0.8)
    rig.part("hand_r", g, BLADE_DK, finish="metal", outline=0, highlight=False)
    g = Geo().capsule((hx, hy, hz - 5.0), (hx, hy, hz + 3.0), 1.6)
    rig.part("hand_r", g, B.LEATHER)
    g = Geo().blob((hx + 2.8, hy - 0.8, hz + 0.6), (6.0, 3.6, 5.4), p=2.2)  # basket guard
    g.clip((hx - 1.2, hy, hz), (-1, 0, 0))
    g.blob((hx, hy, hz + 4.4), (4.2, 2.8, 1.1), p=2.4)
    g.sphere((hx, hy, hz - 6.2), 1.9, cuts=3)
    rig.part("hand_r", g, B.BRASS, finish="metal", outline=0.7)

    # grapnel in the far hand: a 3-pronged iron hook, a rope coil hanging from the wrist
    fx_, fy, fz = HL
    g = Geo().capsule((fx_ + 1.0, fy, fz), (fx_ + 1.0, fy, fz + 10.0), 1.4)
    for ang in (-55, 0, 55):
        a = math.radians(ang)
        tip = (fx_ + 1.0 + 7.0 * math.sin(a), fy, fz + 11.5 + 1.5 * math.cos(a))
        g.capsule((fx_ + 1.0, fy, fz + 9.5), tip, 1.3, 1.1)
        g.capsule(tip, (fx_ + 1.0 + 8.8 * math.sin(a), fy, fz + 15.4), 1.1, 0.6)
    g.lathe([(1.6, -0.8), (2.2, 0), (1.6, 0.8), (1.0, 0.8), (1.0, -0.8)], (fx_ + 1.0, fy, fz - 1.6),
            (fx_ + 1.0, fy, fz - 0.6), segs=12)   # eye ring
    rig.part("hand_l", g, B.IRON, finish="metal", outline=0.8)
    g = Geo().lathe([(4.6, -2.0), (5.3, 0), (4.6, 2.0), (2.6, 2.0), (2.0, 0), (2.6, -2.0)],
                    (fx_ + 0.5, fy + 1.0, fz - 6.0), (fx_ + 0.5, fy + 3.0, fz - 6.0), segs=16)
    rig.part("hand_l", g, ROPE, finish="hair")
    # the coin he flips in the idle (a brass disc facing the camera)
    rig.joint("coin", "hand_l", (fx_ + 14.0, fy - 26.0, fz + 6.0), hidden=True)
    g = Geo().lathe([(0, -0.5), (3.0, -0.5), (3.0, 0.5), (0, 0.5)], (fx_ + 14.0, fy - 26.0, fz + 6.0),
                    (fx_ + 14.0, fy - 27.0, fz + 6.0), segs=16)
    rig.part("coin", g, COIN, finish="metal", outline=0.6)

    rig.track("bladeTip", "hand_r", (hx + 8.2, hy, hz + 4 + BL - 1.5))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (1.87, 47.67))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at his collar on the near side, where it shows over the shoulder (his chin and his weapon hide the throat
    itself), the white hackle pinned to the tricorne beside its team cockade, and, since he already wears a team
    sash, the second form: a crimson aiguillette looping from the back of the near shoulder."""
    rig.mark_spot_at("token", "arm_r", 2.0, 35.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "hat", (-4.0, -2.0, 67.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "arm_r", -6.0, 38.0, 18.0, 10, "aiguillette", team=True, turn=-5, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. The coat's back half
    (the largest team surface the cutlass arm leaves clear), the coat tails, the tricorne and the near boot; a
    torn strip from the tails' cream hem."""
    rig.damage_spot_at("coat", "torso", -6.0, 26.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("tails", "tails", -7.0, 13.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("hat", "hat", -5.0, 62.0, 6.0, "cloth", fill=HAT)
    rig.damage_spot_at("boot", "shin_r", 2.0, 5.5, 5.0, "hide", fill=BOOT)
    rig.damage_spot_at("hem", "tails", -9.0, 6.0, 8.0, "cloth", kind="strip", fill=B.CREAM)


# -- poses ---------------------------------------------------------------------------------
def blade_arm(a, f, w):
    return B.arm("r", a, f, w, w_rest=90.0)


def hook_arm(a, f, w=None):
    return B.arm("l", a, f, w, w_rest=90.0)


STANCE = merge(blade_arm(-48, 8, 62), hook_arm(-62, -12, 76), {"torso": {"r": -3}, "hat": {"r": 9}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths with a weight shift. On the second he flips a brass coin off the hook
    # (key 3 rising, spinning edge-on), watches it at the top (key 4) and catches it with a tap of the cutlass on the
    # boot (key 5)
    coin_z = [0.0, 0.0, 0.0, 9.0, 20.0, 3.0][f]
    tap = [0.0, 0.0, 0.0, 0.0, 0.3, 1.0][f]
    look = [0.0, 0.0, 0.0, 0.6, 1.0, 0.4][f]

    def extra(ctx):
        return {"arm_l": {"r": 8 * look}, "fore_l": {"r": 10 * look},
                "coin": {"show": f >= 3, "z": coin_z, "x": 1.0 * look, "sx": [1, 1, 1, 0.35, 1, 0.35][f]},
                "head": {"r": 6 * look}, "pupils": {"z": 0.8 * look},
                "arm_r": {"r": 3 * ctx["c"] + 6 * tap}, "hand_r": {"r": -4 * ctx["c"] - 14 * tap}}
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=1)


# -- walk v3: G1 bounce jog at ground speed (card 72 x 1.25 = 90 lu/s), 8 x 82 ms -----------------
SPEED = 90.0
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
# walk carry: the cutlass resting back on his near shoulder (not the guard), hat cocked
CARRY = merge(blade_arm(-78, 50, 165), {"torso": {"r": -3}, "hat": {"r": 9}})


def _walk(f, report=None):
    # swagger: hip sway and shoulder roll, the blade bobbing late on the shoulder
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": 6 * lag}, "arm_r": {"r": 3 * lag},
                "torso": {"rx": 5 * math.sin(ctx["p"])}, "head": {"r": -2 * lag},
                "tails": {"r": 5 * lag}, "sash": {"r": 6 * lag}, "knot": {"r": 6 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-8.0, twist=8.0, nod=3.0, sway=5.0,
                     arms={"l": K.ArmChain("l")}, arm=40.0, extra=extra, report=report)


# attack: 11 unique frames, moves.SMALL_MELEE_MS (impact 6 at 290 of 680 ms). Arm and blade
# angles are WORLD degrees here (the torso lean is subtracted in _attack_pose).
#        read  flick yank HOLD smear smear IMP  over recoil settle settle
CA = [-51, -66, 52, 100, 75, 30, -10, -25, -30, -40, -51]      # cutlass upper arm
CF = [5, -16, 112, 140, 80, 20, -25, -40, -30, 0, 5]           # cutlass forearm
CW = [59, 34, 132, 160, 95, 25, -30, -45, -20, 30, 59]         # blade direction
HA = [-53, 4, -94, -98, -80, -60, -50, -50, -55, -62, -65]     # hook arm (flick out, yank back)
HF = [-7, 6, -4, -48, -20, 0, 10, 0, -10, -14, -15]
HW = [77, 0, 124, 120, 110, 100, 90, 90, 85, 80, 79]
T_R = [-3, -6, 6, 12, -4, -14, -22, -20, -14, -6, -3]           # torso lean (+ back)
T_YAW = [0, -6, 16, 26, 12, -4, -12, -12, -8, -3, 0]
B_X = [0.0, -1.0, -3.0, -4.5, 1.0, 6.0, 10.0, 10.5, 8.0, 3.0, 1.0]
B_Z = [0.0, -1.6, -1.0, -1.6, -1.5, -3.5, -5.5, -5.0, -4.0, -1.2, 0.0]
B_Q = [0.0, -0.06, 0.02, -0.06, 0.06, 0.04, -0.12, -0.06, -0.04, 0.02, 0.0]
TH_R = [0, 6, 10, 16, 26, 36, 44, 42, 34, 12, 2]              # the lunge: front knee deep
SH_R = [0, -6, -8, -10, -24, -36, -46, -42, -34, -8, 0]
TH_L = [0, -4, -8, -12, -22, -32, -40, -38, -30, -10, -2]      # back leg thrown straight
SH_L = [0, -6, -6, -8, -10, -8, -6, -6, -8, -2, 0]
HEAD = [0, -2, 2, -4, -6, -6, -4, -2, -2, -1, 0]


def _attack_pose(f):
    t = T_R[f]
    pose = merge(blade_arm(CA[f] - t, CF[f] - t, CW[f] - t), hook_arm(HA[f] - t, HF[f] - t, HW[f] - t), {
        "torso": {"r": t, "rz": T_YAW[f]},
        "head": {"r": HEAD[f] - 0.5 * t, "rz": -0.6 * T_YAW[f]},
        "thigh_r": {"r": TH_R[f]}, "shin_r": {"r": SH_R[f]},
        "thigh_l": {"r": TH_L[f]}, "shin_l": {"r": SH_L[f]},
    }, M.body_about((0, 0, 22), x=B_X[f], z=B_Z[f], q=B_Q[f]))
    if f in (4, 5):
        pose["hand_r"]["sz"] = 1.18
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return pose


BLADE_IN = (HR[0] + 3.0, HR[1], HR[2] + 14.0)
BLADE_TIP = (HR[0] + 8.2, HR[1], HR[2] + 4 + BL)
SLASH = {"kind": "arc", "joint": "hand_r", "inner": BLADE_IN, "outer": BLADE_TIP, "color": BLADE,
         "taper": 0.2, "white": 0.3, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}


def _attack_clip():
    ov = {
        4: [dict(SLASH, **{"from": 3, "band": 0.35, "lines": 4})],     # W2: hollow smears (the floors per frame)
        5: [dict(SLASH, **{"from": 3, "t0": 0.35, "band": 0.35, "lines": 4})],
        6: [dict(SLASH, **{"from": 5, "t0": 0.0, "t1": 1.0, "lines": 3, "band": 0.6}),
            {"kind": "burst", "joint": "hand_r", "point": BLADE_TIP, "r0_lu": 6.0, "r1_lu": 12.0,
             "n": 5, "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (22.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 21, "spread": 0.9}],
        1: [{"kind": "streak", "joint": "hand_l", "point": (HL[0] + 1.0, HL[1], HL[2] + 15.0),
             "color": "#9CA3AD", "width_lu": 4.0, "white": 0.3, "from": 0}],
    }
    # frame 10 (settle) is close to frame 0: reuse it (atlas budget)
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, sequence=list(range(10)) + [0], extra=M.attack_timing("club", holdStep=3))


# -- attack B: rising diagonal slash (ANIM_SPEC appendix B) -------------------------------------
# unique frames: 0 = A read, 1 dip, 2 coil, 3 HOLD (deep crouch, the blade hanging low behind his
# back knee), 4 smear (rising), 5 lead, 6 IMPACT (up on his toes, the blade high in front), 7
# overshoot, 8 recoil, 9 = A settle; the last step is A's read frame (as A)
#        dip   coil  HOLD  smear lead  IMP   over  recoil
# B1' (item 38 Phase B, art round W2): the impact frame used to show the blade high over his own head (tip at
# (29, 61) lu, a tossed impact); now the blade rises through the target's waist on the impact frame and the high
# finish moves to the overshoot. Timing, impactAt and the lunge are unchanged.
BA_ = [-70, -110, -135, -75, -25, -4, 50, 45]      # cutlass upper arm, world deg
BF_ = [-60, -120, -150, -60, -10, 10, 66, 60]
BW_ = [-80, -140, -165, -55, -8, 22, 62, 80]
BT = [-4, -12, -20, -10, -4, -2, 8, 2]             # torso lean (- forward)
BYAW = [6, 18, 30, 10, -10, -18, -16, -8]
BX = [-0.5, -2.0, -3.0, 1.0, 5.0, 8.0, 8.5, 5.0]
BZ = [-2.5, -5.5, -8.0, -4.0, -1.0, 0.0, 2.0, 0.5]
BQ = [-0.05, -0.1, -0.12, 0.06, 0.08, -0.08, 0.04, -0.03]
BFEET = [((4.0, 0, 0), (-5.0, 0, 0)), ((7.0, 0, 0), (-8.0, 0, -6)), ((9.0, 0, 0), (-11.0, 0, -12)),
         ((11.0, 0, 0), (-9.0, 0, -10)), ((13.0, 0, 0), (-6.0, 0, -16)), ((14.0, 0, -12), (-4.0, 0, -22)),
         ((14.0, 0, -8), (-4.0, 0, -18)), ((12.0, 0, 0), (-5.0, 0, -6))]
BHOOK = [(-70, -30), (-40, 0), (-20, 10), (-50, -20), (-90, -60), (-110, -80), (-100, -70), (-75, -40)]


def _b_pose(i):
    if i == 0 or i == 9:
        return _attack_pose(i)
    k = i - 1
    t = BT[k]
    ha, hf = BHOOK[k]
    pose = merge(blade_arm(BA_[k] - t, BF_[k] - t, BW_[k] - t), hook_arm(ha - t, hf - t, 80 - t), {
        "torso": {"r": t, "rz": BYAW[k]},
        "head": {"r": -0.5 * t - (6 if k == 2 else 0), "rz": -0.5 * BYAW[k]},
    }, M.body_about((0, 0, 22), x=BX[k], z=BZ[k], q=BQ[k]))
    r, l = BFEET[k]
    pose = G.plant(RIG, pose, LEGS, r=r, l=l, max_drop=6.0)
    if k in (3, 4):
        pose["hand_r"]["sz"] = 1.18
    if k in (0, 1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


RISE = dict(SLASH, t0=0.0, t1=1.0, lines=3, samples=18)


def _attack_b():
    ov = {
        4: [dict(RISE, **{"from": 3, "band": 0.35, "lines": 4})],
        5: [dict(RISE, **{"from": 3, "t0": 0.4, "band": 0.35, "lines": 4})],
        6: [dict(RISE, **{"from": 5, "lines": 2}),
            {"kind": "burst", "joint": "hand_r", "point": BLADE_TIP, "r0_lu": 6.0, "r1_lu": 12.0,
             "n": 5, "a0": -20.0, "arc": 140.0},
            {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 23, "spread": 0.9}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(10)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, sequence=list(range(10)) + [0],
                  reuse=reuse, extra=M.attack_timing("club", holdStep=3))


# -- attack C: spin cut ------------------------------------------------------------------------------
# unique frames: 0 = A read, 1 turn away, 2 wind, 3 HOLD (shoulders wound away, the blade level
# behind him at the hip), 4 spin (his back to us, ring smear), 5 coming round, 6 IMPACT (flat cut
# through the target, blade level in front), 7 overshoot, 8 recoil, 9 = A settle
#        turn  wind  HOLD  spin  round IMP   over  recoil
CA_ = [-120, 160, 150, -20, -10, 0, 10, -20]
CF_ = [-120, 170, 168, -10, 0, 5, 20, 10]
CW_ = [-110, 175, 180, 10, 0, -2, 20, 40]
CYAW = [15, 30, 38, -175, -265, -350, -368, -362]   # the shoulders spin a full turn from the wind
CT = [-4, -6, -8, -10, -10, -12, -10, -6]
CX = [-0.5, -1.5, -2.0, 2.0, 5.0, 8.0, 8.5, 5.0]
CZ = [-2.5, -5.0, -7.0, -4.0, -3.0, -3.0, -2.5, -1.0]
CQ = [-0.04, -0.06, -0.08, 0.04, 0.06, -0.1, 0.04, -0.03]
CFEET = [((3.0, 0, 0), (-4.0, 0, 0)), ((5.0, 0, 0), (-6.0, 0, -6)), ((6.0, 0, 0), (-7.0, 0, -10)),
         ((8.0, 0, 0), (-5.0, 0, -12)), ((11.0, 0, 0), (-4.0, 0, -14)), ((13.0, 0, 0), (-4.0, 0, -12)),
         ((13.0, 0, 0), (-4.0, 0, -10)), ((10.0, 0, 0), (-4.0, 0, -4))]


def _c_pose(i):
    if i == 0 or i == 9:
        return _attack_pose(i)
    k = i - 1
    t = CT[k]
    yaw = CYAW[k]
    pose = merge(blade_arm(CA_[k] - t, CF_[k] - t, CW_[k] - t), hook_arm(-60 - t, -20 - t, 80 - t), {
        "torso": {"r": t, "rz": yaw},
        "head": {"r": -0.5 * t, "rz": -0.4 * yaw if abs(yaw) < 90 else (-0.4 * (yaw + 360) if yaw < -270 else 0)},
    }, M.body_about((0, 0, 22), x=CX[k], z=CZ[k], q=CQ[k]))
    r, l = CFEET[k]
    pose = G.plant(RIG, pose, LEGS, r=r, l=l, max_drop=5.0)
    if k in (3, 4):
        pose["hand_r"]["sz"] = 1.0 if k == 3 else 1.12
    if k in (0, 1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.1}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


RING = dict(SLASH, t0=0.0, t1=1.0, lines=2, samples=24, band=0.3, taper=0.0)   # W2: was 0.4


def _attack_c():
    ov = {
        4: [dict(RING, **{"from": 3, "t0": 0.55, "t1": 0.95})],
        5: [dict(RING, **{"from": 4})],
        6: [dict(SLASH, **{"from": 5, "t0": 0.0, "t1": 1.0, "lines": 2}),
            {"kind": "burst", "joint": "hand_r", "point": BLADE_TIP, "r0_lu": 6.0, "r1_lu": 12.0,
             "n": 5, "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 24, "spread": 0.9}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_c", [_c_pose(i) for i in range(10)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, sequence=list(range(10)) + [0],
                  reuse=reuse, extra=M.attack_timing("club", holdStep=3))


def _hit(k):
    # item 57 C3 light: knocked back and down, the tricorne lifts off his head
    def recoil(a):
        return {"hand_r": {"r": 14 * a}, "hat": {"z": 3.0 * max(a, 0), "r": 8 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D1 v2 "stagger" (C10): rocked back, two stumbling steps back with the cutlass arm windmilling, the heels
# catch, he teeters and falls flat on his back; the tricorne flies off on the teeter and lands crown down (C7)
DIE_NAME = "d1.stagger"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 18.0
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(2.0, 6.0), v0=(-50.0, 90.0), floor_z=-54.0, r0=20.0,
                       spin_dps=330.0, g=1600.0, lie_at=0.0, lie_every=360.0)


def _die(k):
    def extra(kk, ctx):
        if HAT_FALL[kk] is None:
            return {}
        x, z, r = HAT_FALL[kk]
        return {"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": r}}
    return K2.die_d1v2(k, "stagger", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE)


def _die_clip():
    land = M.d1v2_land_x("stagger", DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=8.5, seed=90, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): en garde, the cutlass point at the foe's eyes, the hook raised behind, light on his feet
def _ready(f):
    def extra(ctx):
        return blade_arm(-70 + 3 * ctx["rock"], 20 + 3 * ctx["lift"], 70 - 5 * ctx["lift"])
    guard = merge({k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")},
                  {"torso": {"r": -7}, "head": {"r": 6}, "thigh_r": {"r": 16}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -12}, "shin_l": {"r": -8}, "hips": {"z": -1.8}, "arm_l": {"r": 14}},
                  F.expr("grit"), {"brow": {"z": -0.8}})
    return M.ready_v1(f, guard, bob=1.8, rock=1.6, extra=extra)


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
    ]
    return M.check_variants(M.check_contract_v2(cl))
