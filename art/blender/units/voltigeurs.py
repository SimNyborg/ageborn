"""Voltigeurs: Gunpowder Age common ranged, Trio (CONTENT_PLAN 5.4). Light musket, 210 lu, ~66 lu.

One card trains three skirmishers; the sheet draws one, played desynchronised (CONTENT_PLAN 11).

Look (A11, Gunpowder palette): a wiry light infantryman, smaller and quicker than the Fusilier: a team
shako with a tall cream-and-team plume (the 32 px read: a feather spike over the head), a short team
jacket with cream epaulettes and a cream sash, cream trousers in black gaiters, and a short light
musket without a bayonet, carried low in the hand.

"A viewer expects them to drop to a knee and fire in a ripple, and to jog light and fast."

Animation (ANIM_SPEC G1, appendix B for guns: kneeling shot, hip snap shot):
  idle      moves.idle_v3 (item 57 C4): crouched and alert, glances back along the line, then blows on the pan
  walk      walk v3 light skirmish jog at ground speed (card 65 x 1.25 = 81.25 lu/s), the musket
            trailed low in the near hand, the plume whipping a frame late
  attack    KNEEL, FIRE AND HOP: drops to one knee and aims (the held extreme), BANG with a puff,
            then springs up and hops forward, priming as he lands
  attack_b  HIP SNAP SHOT: stays crouched on his feet, swings the musket level at the hip and snaps
            off a shot without aiming (the held extreme is the low crouch with the gun at the hip)
  hit       moves.hit_v2 light (C3): the musket jolts, the plume flops
  die       D1 v2 "back" (C1): thrown back in an arc onto his back, the musket across him; the shako flips off
            behind him (C7)
  hop_back  (signatures drop 2, Backstep; the extras sheet) A HOP BACK FROM THE BAYONETS: a spring off both feet,
            knees tucked under him in the air with the musket snatched across his chest, the legs reaching for the
            ground and a crouched landing, eyes on the foe the whole way; the view's leap carries the arc
"""
import math

from ageborn_art import aimed as AIMED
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

SLUG = "voltigeurs"
GAIT_NAME = "biped"
NAME = "Voltigeurs"
HEIGHT_LU = 66
CANVAS = (320, 256)
FEET = (108, 218)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 30), "muzzle": (54, 33)}
NO_RETIME = True

HAIR = "#5A4B40"
HAIR_LT = "#76665A"      # W2: lighter tufts in the hair (two-tone hair)
GAITER = "#38383E"       # W2: a lit side on the black gaiters (was rigs_gunpowder.BLACK)
SHOE = "#3B3432"         # W2: a lit side that separates from the outline (was #2F2B2B)

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of a Voltigeur is the shako with its plume, the jacket with its crossbelt, the tails and the
# musket: a team-dark band round the shako and a team-dark lapel (the team zone in two tones), team-dark hems on the
# skirts and the tails, larger brass buttons, brass buttons on the cream cuffs, lighter gaiters and shoes. As the
# Fusilier, a lower finish highlight: the thin cream belts and brass read as highlights already.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.65
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder lean type with a pointed nose and chin, sly heavy lids glancing
# back, a smirk: the skirmisher pair, a lean build
HEAD_TYPE = H.card("gunpowder", "lean", hair=None, moustache=None, nose="pointed", jaw="pointed", lid=0.46,
                   lid_tilt=0.5, look=(-0.5, 0.0), brow="arched", mouth="smirk", tone="olive")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {B.SKIN: "skin", HAIR: "fur", HAIR_LT: "fur", B.CREAM: "cloth", _FAR(B.CREAM): "cloth",
                  GAITER: "leather", _FAR(GAITER): "leather", SHOE: "leather", _FAR(SHOE): "leather",
                  B.BLACK: "leather", B.BRASS: "bronze", _FAR(B.BRASS): "bronze", B.WOOD: "wood",
                  B.GUNWOOD: "wood", B.GUNMETAL: "iron", B.STEEL: "iron", "team": "cloth"}

ARM_Y = {"r": -12.5, "l": 10.5}
SH = (0.0, B.SHOULDER_Z)            # shoulder in torso space (x, z)
G0 = (4.0, -14.5, 27.0)              # musket grip at rest (character space)
FORE = 12.0                          # far hand: this far along the musket from the grip
LENGTH, BAYONET = 42.0, 0.0
MUZZLE = (G0[0] + LENGTH + 1.0, G0[1], G0[2] + 1.6)
HAT_C = (1.0, 0.0, 58.0)


def _shako(rig, joint):
    x, y, z = HAT_C
    g = Geo().lathe([(0, 0), (9.6, 0), (10.6, 6.0), (11.2, 13.0), (0, 13.2)], (x, y, z - 1.0),
                    (x, y, z + 12.2), segs=24, squash=(1.0, 0.94))
    rig.part(joint, g, team=True)
    g = Geo().lathe([(0, 11.2), (11.25, 11.2), (11.25, 13.4), (0, 13.6)], (x, y, z - 1.0),
                    (x, y, z + 12.2), segs=24, squash=(1.0, 0.94))
    rig.part(joint, g, B.BLACK, finish="gloss", outline=0.4)   # black leather top
    g = Geo().blob((x + 8.4, y, z - 0.6), (6.4, 9.6, 1.1), p=2.6)          # visor
    g.clip((x + 1.0, 0, 0), (-1, 0, 0))
    rig.part(joint, g, B.BLACK, finish="gloss", outline=0.6)
    g = Geo().lathe([(9.8, 0), (10.4, 0.4), (10.4, 1.8), (9.8, 2.2)], (x, y, z - 0.4), segs=24)
    g.lathe([(11.2, 0), (11.6, 0.4), (11.6, 1.6), (11.2, 2.0)], (x, y, z + 10.8), segs=24)
    rig.part(joint, g, B.CREAM, outline=0.4)                             # cream bands
    plate = Geo().blob((x + 10.0, y - 1.6, z + 6.0), (1.4, 5.0, 4.8), p=2.4, rot=(0, -6, -10))
    pf = F.Face(rig, joint, [plate])
    rig.part(joint, plate, B.BRASS, finish="metal", outline=0.5)
    g = G.anchor(pf, Geo(), K.scr(pf, (x + 11.2, y - 1.8, z + 6.0)), s=0.62, w=1.5)
    rig.part(joint, g, B.WOOD, highlight=False, outline=0)
    g = Geo()                                                              # cream cords swag
    for a, b in (((x + 9.6, -6.0, z + 2.0), (x + 4.0, -10.4, z + 0.4)),
                 ((x + 4.0, -10.4, z + 0.4), (x - 3.0, -10.4, z + 2.8))):
        g.capsule(a, b, 0.8)
    rig.part(joint, g, B.CREAM, outline=0.4)
    g = Geo().capsule((x + 6.0, y, z + 13.0), (x + 4.6, y, z + 22.0), 2.4, 2.8)   # tall plume
    g.capsule((x + 4.6, y, z + 22.0), (x + 2.6, y, z + 27.0), 2.8, 1.2)
    rig.part(joint, g, team=True, outline=0.8)
    g = Geo().capsule((x + 6.1, y - 0.4, z + 13.0), (x + 5.4, y - 0.4, z + 17.0), 2.5, 2.6)
    rig.part(joint, g, B.CREAM, outline=0.5)
    # W2: a team-dark band round the shako's body (the team zone in two tones)
    g = Geo().lathe([(9.95, 0), (10.5, 0.3), (10.7, 2.3), (10.2, 2.6)], (x, y, z + 2.8), (x, y, z + 15.0),
                    segs=24, squash=(1.0, 0.94))
    look.team_part(rig, joint, g, outline=0.4)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig, arm_y=ARM_Y)
    G.legs_v3(rig, B.CREAM, SHOE, stocking=GAITER, gaiter_buttons=B.BRASS)

    # torso: team coat, cream waistcoat front, cream crossbelts (X), brass buttons, black stock
    g = Geo().blob((0, 0, 28.0), (10.8, 10.0, 11.8), p=2.4, taper=(1.08, 0.94))
    g.blob((0, 0, 18.0), (10.4, 9.8, 4.6), p=2.6)
    rig.part("torso", g, team=True)
    g = Geo().blob((5.2, -1.0, 27.5), (6.8, 4.8, 9.2), p=2.6, taper=(1.05, 0.7))
    g.clip((7.8, 0, 0), (-1, 0, 0))
    look.team_part(rig, "torso", g)   # buttoned lapel front (W2: team-dark, with brass buttons)
    g = Geo().capsule((1.0, 10.0, 37.0), (10.4, -3.0, 25.0), 2.1).capsule((10.4, -3.0, 25.0), (1.0, -10.6, 18.5), 2.1)
    rig.part("torso", g, B.CREAM, outline=0.8)   # one cream crossbelt
    g = Geo().blob((0.4, 0, 21.0), (11.6, 10.6, 2.6), p=3.0)
    rig.part("torso", g, B.CREAM, outline=0.6)   # cream sash
    g = Geo().blob((10.9, -1.4, 23.5), (1.4, 2.2, 2.2), p=2.4)   # crossbelt plate
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.5)
    g = Geo()
    for z in (33.0, 29.0, 25.0):
        g.sphere((11.8, -2.4, z), 1.35, cuts=3)      # W2: 1.15 -> 1.35 lu (they read at game scale)
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.5)
    g = Geo().blob((1.2, 0, 37.2), (6.8, 7.2, 2.4), p=2.4)     # black neck stock
    rig.part("torso", g, B.BLACK)
    g = Geo().blob((0.4, 0, 19.6), (11.2, 10.4, 1.8), p=3.0)
    rig.part("torso", g, B.CREAM)                               # waist belt
    g = Geo().blob((-8.2, -8.0, 19.0), (4.2, 3.0, 3.6), p=3.0)  # cartridge box at the back hip
    rig.part("torso", g, B.BLACK, finish="gloss")
    g = Geo().blob((-8.4, -11.2, 19.4), (1.8, 0.8, 1.8), p=2.4)
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.4)
    # coat skirts over the thighs (front flaps), team
    g = Geo().blob((0.5, 0, 17.6), (11.8, 10.8, 6.6), p=2.6, taper=(1.12, 1.0))
    g.clip((0, 0, 13.4), (0, 0, -1))
    rig.part("hips", g, team=True)
    g = KD.band_z((0.5, 0, 17.6), (11.8, 10.8, 6.6), 13.4, 15.6, p=2.6, taper=(1.12, 1.0))
    look.team_part(rig, "hips", g)                  # W2: a team-dark hem on the coat skirts
    # coat tails with cream turnbacks and a cream anchor, swinging behind the legs (lifted with
    # the upper body so the longer legs show; they kick with the knees)
    rig.secondary("tails", "hips", (-4.0, 0, 18.0), (-7.5, 0, 6.0), max_deg=16, gain=1.2)
    rig.rest_offset["tails"] = (0, 0, K.V3_LIFT + 4.5)
    tl = Geo().blob((-5.2, 0, 12.0), (5.4, 10.2, 8.0), p=2.6, taper=(0.7, 1.0), rot=(0, 10, 0))
    tf = F.Face(rig, "tails", [tl])
    rig.part("tails", tl, team=True)
    g = G.anchor(tf, Geo(), (-6.4, 12.6), s=0.9)
    rig.part("tails", g, B.CREAM, highlight=False, outline=0)
    g = Geo().blob((-6.5, 0, 5.4), (3.8, 10.8, 2.4), p=2.6, rot=(0, 10, 0))
    rig.part("tails", g, B.CREAM)
    g = KD.band_z((-5.2, 0, 12.0), (5.4, 10.2, 8.0), 6.8, 9.4, p=2.6, taper=(0.7, 1.0), rot=(0, 10, 0))
    look.team_part(rig, "tails", g)          # W2: a team-dark band over the cream hem

    # head: face kit, hair with a queue at the back, the shako on its own joint
    hair = Geo().blob((-6.4, 0, 48.0), (6.0, 10.2, 7.6), p=2.2)
    hair.blob((-3.0, -10.4, 45.5), (3.2, 1.8, 4.4), p=2.2)   # side curl
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=HAIR, c=(2, 0, 48.5), r=(11.6, 11.0, 11.4), cx=12.0, cz=49.6,
           nose=(13.6, -0.6, 46.8), eye_dy=(-4.6, 4.4), eye_r=(3.8, 3.5, 4.4), mouth_x=12.6, mouth_dz=-7.4,
           capped=True, extra_geos=[hair], brow_hex=HAIR)
    rig.part("head", hair, HAIR, finish="hair")
    hf = F.Face(rig, "head", [Geo().blob((-6.4, 0, 48.0), (6.0, 10.2, 7.6), p=2.2)])
    g = Geo()                                  # W2: lighter rounded tufts (two-tone hair, W1 review)
    for (x, z), r in (((-8.6, 50.4), (2.3, 1.6, 2.2)), ((-10.6, 46.0), (2.2, 1.6, 2.3)),
                      ((-6.6, 43.6), (2.1, 1.6, 2.0))):
        g.blob(tuple(hf.hit(x, z)), r, p=2.2)
    rig.part("head", g, HAIR_LT, finish="hair", outline=0)
    rig.secondary("queue", "head", (-10.0, 0, 46.0), (-13.0, 0, 37.0), max_deg=16, gain=1.1)
    g = Geo().capsule((-10.5, 0, 45.5), (-13.0, 0, 38.0), 2.2, 1.6)
    rig.part("queue", g, HAIR, finish="hair")
    g = Geo().blob((-11.2, 0, 43.0), (1.8, 2.8, 1.6), p=2.4)
    rig.part("queue", g, B.BLACK, outline=0.6)
    rig.joint("hat", "head", HAT_C)
    _shako(rig, "hat")
    rig.joint("hat_loose", "root", HAT_C, hidden=True)
    _shako(rig, "hat_loose")

    # arms: team sleeves, cream cuffs
    for s in ("r", "l"):
        B.arm_parts(rig, s, team_sleeve=True, cuff=B.CREAM, arm_y=ARM_Y)
        y = ARM_Y[s]                                 # W2: two brass buttons on each cream cuff
        cuff = Geo().blob((0, y, B.HAND_Z + 3.4), (5.0, 5.0, 2.0), p=2.6)
        GW.studs(rig, f"fore_{s}", [cuff], [(-1.9, B.HAND_Z + 3.4), (1.9, B.HAND_Z + 3.4)], r=1.25)
    for s, y in (("r", -12.4), ("l", 10.4)):
        g = Geo().blob((0, y, 37.0), (5.8, 5.2, 4.4), p=2.4)  # shoulder with a cream wing
        rig.part(f"arm_{s}", g, team=True)
        g = Geo().blob((0.4, y * 1.05, 40.2), (3.6, 2.6, 1.4), p=2.4)
        rig.part(f"arm_{s}", g, B.CREAM, outline=0.5)

    # musket on its own joint under the torso; the far hand is part of the musket
    rig.joint("gun", "torso", G0)
    muzzle = B.musket(rig, "gun", G0, length=LENGTH, bayonet=BAYONET, r=1.12)
    # the far hand gripping the fore-stock is part of the musket (its own joint, so the walk can
    # hide it while that arm pumps free)
    rig.joint("gunhand", "gun", (G0[0] + FORE, G0[1] + 2.4, G0[2] - 0.4))
    g = Geo().blob((G0[0] + FORE, G0[1] + 2.4, G0[2] - 0.4), (3.8, 3.2, 3.6), p=2.4)
    rig.part("gunhand", g, B.SKIN)
    g = Geo().capsule((G0[0] + 2.0, G0[1] - 1.8, G0[2] - 1.4), (G0[0] + 28.0, G0[1] - 1.8, G0[2] - 1.0), 0.6)
    rig.part("gun", g, B.CREAM, outline=0.3)   # the sling
    rig.track("muzzle", "gun", muzzle)
    B.muzzle_flash(rig, "gun", muzzle, size=2.0)
    # the pan flash (a puff at the lock)
    rig.joint("pan", "gun", (G0[0] + 3.0, G0[1], G0[2] + 3.5), hidden=True)
    g = Geo().star((G0[0] + 3.0, G0[1] - 2.0, G0[2] + 5.4), 3.4, 1.4, 1.0, points=6)
    rig.part("pan", g, glow=B.FIRE, outline=0)
    g = Geo().sphere((G0[0] + 3.0, G0[1] - 2.6, G0[2] + 5.4), 1.4, cuts=3)
    rig.part("pan", g, glow="#FFFFFF", outline=0)
    # a paper cartridge in the near hand for the reload beat (bitten open, poured in the pan)
    hx, hy, hz = 0.0, ARM_Y["r"], B.HAND_Z
    rig.joint("cart", "hand_r", (hx + 2.0, hy - 3.0, hz), hidden=True)
    g = Geo().capsule((hx + 2.0, hy - 3.6, hz - 1.0), (hx + 2.0, hy - 3.6, hz + 5.5), 1.5)
    rig.part("cart", g, B.CREAM, outline=0.5)
    # the big powder cloud (world placed in front of the kneeling muzzle)
    G.smoke_cloud(rig, "root", (MUZZ_KNEEL[0] + 9.0, -16.0, MUZZ_KNEEL[1]), size=1.6)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.14, 48.23), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at the throat, which shows above his low-carried musket; the shako's tall plume is already a feather, so the
    crest is the cream anchor on a black cockade beside it, and he already wears a cream sash, so the moving piece
    is the crimson aiguillette from the near shoulder."""
    rig.mark_spot_at("token", "torso", 5.0, 33.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "hat", (-5.0, -2.0, 70.0), 14.0, 7, "anchor")
    rig.mark_spot_at("motion", "arm_r", -3.0, 38.0, 18.0, 10, "aiguillette", team=True, turn=-5, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. Placed where the posed frames
    show them (the probe's camera rays in idle, walk and both shots, W1 lesson 4): the coat skirt's front flap
    (the largest team surface the musket and the near arm leave clear), the jacket's back edge behind the arm, the
    coat tails, the shako's team body; a torn strip from the skirt's back hem."""
    rig.damage_spot_at("coat", "hips", 4.0, 12.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("back", "torso", -10.0, 30.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("tails", "tails", -8.0, 14.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("shako", "hat", -4.0, 64.0, 6.0, "cloth", team=True)
    rig.damage_spot_at("hem", "hips", -8.0, 12.0, 8.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
KNEEL = 7.5          # hips drop to kneel on the far knee
MUZZ_KNEEL = (57.0, 26.0)


def gun_point(gx, gz, deg, p):
    """Torso-space (x, z) of a gun-rest point p (x, z) for a grip at (gx, gz) and angle deg."""
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    dx, dz = p[0] - G0[0], p[1] - G0[2]
    return (gx + dx * c - dz * s, gz + dx * s + dz * c)


def hold(gx, gz, deg, near=None, fore=FORE):
    """Musket grip at (gx, gz) in torso space pointing `deg`; both arms solved to hold it.
    near=(x, z) moves the near hand off the grip to that point (the reload beat); `fore` slides the far hand
    along the stock (W2: the aimed shots)."""
    pose = {"gun": {"x": gx - G0[0], "z": gz - G0[2], "r": deg}}
    if fore != FORE:
        pose["gunhand"] = {"x": fore - FORE}
    tx, tz = near if near else (gx - 0.4, gz + 0.4)
    a, f = B.ik2(SH, (tx, tz))
    pose.update(B.arm("r", a, f))
    fx_, fz = gx + fore * math.cos(math.radians(deg)), gz + fore * math.sin(math.radians(deg))
    a, f = B.ik2(SH, (fx_ - 1.0, fz - 1.0))
    pose.update(B.arm("l", a, f))
    return pose


PORT = (6.0, 25.0, 48.0)   # grip x, z, musket angle: port arms, bayonet up


def _idle(f):
    # item 57 C4 (moves.idle_v3): crouched and alert. On the first breath he glances back along the line (keys 1-2);
    # on the second he lifts the musket and blows on the pan (key 4), then settles it back (key 5)
    look = [0.0, 0.6, 1.0, 0.0, 0.0, 0.0][f]
    blow = [0.0, 0.0, 0.0, 0.3, 1.0, 0.2][f]

    def extra(ctx):
        return merge(hold(PORT[0] + 0.4 * ctx["c"] + 3 * blow, PORT[1] + 0.6 * ctx["c"] + 6 * blow,
                          PORT[2] + 1.5 * ctx["c"] - 18 * blow),
                     {"head": {"r": -6 * blow, "rz": -24 * look}, "pupils": {"y": -0.9 * look, "z": -0.5 * blow},
                      "hips": {"z": -1.2}, "thigh_r": {"r": 6}, "shin_r": {"r": -8}})
    pose = M.idle_v3(f, {"torso": {"r": -4}}, extra=extra, face_blink=F.expr("blink"), blink=3)
    return merge(pose, F.expr("o")) if f == 4 else pose


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 82 ms -------------
SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
SLOPE = (7.0, 33.0, 135.0)   # slope arms: the grip in front of the chest, the barrel on the shoulder


def slope(gx, gz, deg):
    """The musket sloped on the near shoulder, the near hand on the grip; the far hand lets go."""
    a, f = B.ik2(SH, (gx - 0.4, gz + 0.4))
    return merge({"gun": {"x": gx - G0[0], "z": gz - G0[2], "r": deg}, "gunhand": {"hide": True}},
                 B.arm("r", a, f))


TRAIL = (6.0, 21.0, -14.0)   # trail arms: the musket carried low in the near hand, muzzle forward-down
CARRY = merge(slope(*TRAIL), {"torso": {"r": -4}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"gun": {"z": 0.8 * lag, "r": 4.0 * lag}, "tails": {"r": 5 * lag}, "queue": {"r": 6 * lag},
                "hat": {"r": 3 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-8.0, twist=6.0, nod=3.0,
                     arms={"l": K.ArmChain("l")}, extra=extra, report=report)


# attack: 790 ms, the shot (impact) at 374 ms (impactAt 0.4734, as shipped); 12 unique frames
#            lower kneel shoulder AIM(held) pan | FIRE kick cloud rise ram ram port
ATTACK_MS = [40, 50, 54, 160, 70, 70, 60, 60, 56, 50, 50, 70]
ATTACK_IMPACT = 5
#         (grip x, grip z, musket angle) in torso space
GUN = [(6.0, 25.0, 30.0), (5.0, 28.0, 14.0), (5.0, 31.5, 3.0), (5.0, 32.0, 1.0), (5.0, 32.0, 1.0),
       (4.6, 32.0, 0.0), (1.8, 33.8, 14.0), (3.0, 32.8, 7.0), (6.0, 25.0, 16.0), (6.0, 26.0, 22.0),
       (6.0, 27.0, 14.0), (6.0, 25.0, 48.0)]
KN = [0.0, 0.7, 1.0, 1.0, 1.0, 1.0, 1.0, 0.9, 0.3, 0.0, 0.0, 0.0]   # kneel amount
LEAN = [-2, -8, -9, -11, -11, -9, 2, 0, -2, -2, -3, -1]
HEAD = [-2, -4, -8, -11, -11, -9, 6, 2, -4, -10, -8, 0]
B_X = [0.0, 0.5, 0.5, 1.0, 1.0, 0.0, -3.5, -2.5, -1.0, 0.0, 0.0, 0.0]
B_Q = [0.0, -0.08, -0.03, -0.04, -0.05, 0.03, -0.1, -0.04, 0.05, -0.04, 0.03, 0.0]
# reload beat: the near hand goes to the cartridge box, to the mouth (bites it open), to the pan
RELOAD = {8: (-6.0, 21.0), 9: (11.0, 42.0), 10: None}
# the hop forward as he springs up from the kneel (frames 8-9), landing on 10
HOP_X = [0, 0, 0, 0, 0, 0, 0, 0, 3.0, 6.0, 6.0, 4.0]
HOP_Z = [0, 0, 0, 0, 0, 0, 0, 0, 4.5, 3.0, 0.0, 0.0]



def _kneel(k):
    """Down on the far knee, the near foot planted forward (the walk v3 legs, as the Longbowman)."""
    return merge({
        "thigh_r": {"r": 88 * k}, "shin_r": {"r": -92 * k}, "foot_r": {"r": 4 * k},
        "thigh_l": {"r": -4 * k}, "shin_l": {"r": -96 * k}, "foot_l": {"r": -30 * k},
    }, M.body_about((0, 0, 22), z=-10.5 * k))


# aimed attacks (queue item 44, ageborn_art/aimed.py): a turn of `turn` degrees up tips the musket up about the grip
# (kneeling, the grip rises and draws back toward the cheek; at the hip the butt drops along the thigh), leans the
# body back into the shot and the head with it; the far hand slides down the stock as the muzzle climbs, and the
# powder cloud follows the raised muzzle a little.
AIM_LEAN, AIM_RISE, AIM_DRAW = 0.24, 0.11, 0.05           # the kneeling shoulder shot (as the Fusilier's B)
AIM_LEAN_H, AIM_RISE_H, AIM_DRAW_H = 0.12, 0.04, 0.03     # the hip snap shot
AIM_HEAD = 0.30
AIM_W = [0.0, 0.45, 0.85, 1.0, 1.0, 1.0, 0.75, 0.3, 0.0, 0.0, 0.0]   # per unique frame; the reload stays A's
KEEP = [f for f in range(12) if f != 7]     # A's unique poses (the kick is held while the cloud billows)


def _attack_pose(f, turn=0.0):
    gx, gz, deg = GUN[f]
    up = max(0.0, turn)
    lean = AIM_LEAN * turn
    if turn:
        gx, gz, deg = gx - AIM_DRAW * up, gz + AIM_RISE * up, deg + turn - lean
    near = None
    if f in RELOAD:
        # the reload: cartridge box, mouth, then the pan
        near = RELOAD[f] if f != 10 else gun_point(gx, gz, deg, (G0[0] + 3.0, G0[2] + 5.0))
    pose = merge(hold(gx, gz, deg, near=near, fore=FORE - 0.06 * up), _kneel(KN[f]), {
        "torso": {"r": LEAN[f] + lean},
        "head": {"r": HEAD[f] + AIM_HEAD * turn, "x": [0, 0.4, 1.0, 1.4, 1.4, 1.2, 0, 0, 0, 0, 0, 0][f]},
        "pan": {"show": f == 4},
        "flash": {"show": f == 5},
        "smoke": {"show": f in (6, 7, 8), "s": [1, 1, 1, 1, 1, 1, 0.8, 1.0, 1.0, 1, 1, 1][f],
                  "x": [0, 0, 0, 0, 0, 0, -4, 2, 8, 0, 0, 0][f] + 0.1 * up,
                  "z": [0, 0, 0, 0, 0, 0, 0, 3, 8, 0, 0, 0][f] + 0.35 * up},
    }, M.body_about((0, 0, 20), x=B_X[f] + HOP_X[f], z=HOP_Z[f], q=B_Q[f]))
    if f in RELOAD:
        pose["cart"] = {"show": True}
    if f in (0, 1, 7, 8, 11):
        pose = merge(pose, {"thigh_r": {"r": [4, 0, 0, 0, 0, 0, 0, 2, 8, 0, 0, 4][f]}})
    if f in (2, 3, 4):
        pose = merge(pose, F.expr("squeeze", "grit"), {"brow": {"z": -1.0}})
    elif f in (5, 6):
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif f in (9, 10):
        pose = merge(pose, F.expr("grit"))
    return pose


def _attack_clip():
    ov = {
        5: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 9.0, "r1_lu": 15.0, "n": 6,
             "a0": -70.0, "arc": 140.0, "color": "#FFF4D6"}],
        1: [{"kind": "dust", "ground": (-8.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 32, "spread": 0.8}],
        6: [{"kind": "dust", "ground": (-10.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 31, "spread": 0.8,
             "dir": -1.0}],
    }
    # 11 unique poses (atlas budget): the kick pose is held while the cloud billows (no frame 7)
    keep = KEEP
    ov = {keep.index(k): v for k, v in ov.items() if k in keep}
    # the hold loops with the pan-fizz frame while the sim wind-up lasts (2.7x, ANIM_SPEC R5)
    return M.clip("attack", [_attack_pose(f) for f in keep], ATTACK_MS, impact=keep.index(ATTACK_IMPACT),
                  overlays=ov, sequence=[0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10],
                  extra={"holdStep": 3, "holdLoop": [3, 4]})


# -- attack B: standing shoulder shot (ANIM_SPEC appendix B) -------------------------------------
# unique frames: 0 = A read, 1 raise, 2 shoulder, 3 AIM (held: a wide braced stance, leaning into
# the level musket), 4 aim + pan fizz, 5 FIRE (flash), 6 kick (a step back, the cloud), 7 lower,
# 8-10 = A's reload (bite, prime, port arms). Same steps as A.
GUN_B = [None, (5.0, 26.0, -6.0), (3.4, 24.0, -2.0), (3.0, 23.0, 0.0), (3.0, 23.0, 0.0),
         (2.6, 23.0, 2.0), (0.0, 25.0, 20.0), (4.0, 26.0, 24.0)]
LEAN_B = [0, -6, -10, -13, -13, -11, 4, 0]
HEAD_B = [0, -2, 2, 5, 5, 4, 10, 0]
BX_B = [0, 0.5, 0.5, 0.5, 0.5, 0.0, -4.5, -2.0]
BZ_B = [0, -2.5, -4.0, -5.0, -5.0, -5.0, -3.0, -1.0]
BQ_B = [0, -0.04, -0.06, -0.08, -0.08, 0.04, -0.1, 0.03]
FEET_B = [None, ((4.5, 0, 0), (-4.5, 0, 0)), ((6.5, 0, 0), (-7.0, 0, 0)), ((7.5, 0, 0), (-8.0, 0, -4)),
          ((7.5, 0, 0), (-8.0, 0, -4)), ((7.5, 0, 0), (-8.0, 0, -4)), ((5.0, 0, 0), (-11.0, 0, -8)),
          ((3.0, 0, 0), (-5.0, 0, 0))]


def _b_pose(f, turn=0.0):
    gx, gz, deg = GUN_B[f]
    up = max(0.0, turn)
    lean = AIM_LEAN_H * turn
    if turn:
        gx, gz, deg = gx - AIM_DRAW_H * up, gz + AIM_RISE_H * up, deg + turn - lean
    pose = merge(hold(gx, gz, deg, fore=FORE - 0.06 * up), {
        "torso": {"r": LEAN_B[f] + lean},
        "head": {"r": HEAD_B[f] + AIM_HEAD * turn, "x": [0, 0.4, 1.0, 1.4, 1.4, 1.2, 0, 0][f]},
        "pan": {"show": f == 4},
        "flash": {"show": f == 5},
        # the cloud billows in front of the standing muzzle (about 11 lu higher than the kneel)
        "smoke": {"show": f in (6, 7), "s": [1, 1, 1, 1, 1, 1, 0.9, 1.0][f],
                  "x": [0, 0, 0, 0, 0, 0, -6, 0][f] + 0.1 * up, "z": [0, 0, 0, 0, 0, 0, 1, 6][f] + 0.35 * up},
    }, M.body_about((0, 0, 20), x=BX_B[f], z=BZ_B[f], q=BQ_B[f]))
    r, l = FEET_B[f]
    pose = G.plant(RIG, pose, LEGS, r=r, l=l, max_drop=6.0)
    if f in (2, 3, 4):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif f == 5:
        pose = merge(pose, F.expr("yell"))
    elif f == 6:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.4}})
    return pose


def _attack_b():
    ov = {
        5: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 9.0, "r1_lu": 15.0, "n": 6,
             "a0": -70.0, "arc": 140.0, "color": "#FFF4D6"}],
        6: [{"kind": "dust", "ground": (-14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 33, "spread": 0.8,
             "dir": -1.0}],
    }
    poses = [_b_turned(u, 0.0) for u in range(11)]
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", poses, ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  sequence=[0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10], reuse=reuse,
                  extra={"holdStep": 3, "holdLoop": [3, 4]})


def _b_turned(u, t):
    """B's unique pose u (A's read, B's own 1-7, A's reload 9-11) turned t degrees up."""
    return _attack_pose(0) if u == 0 else _b_pose(u, t) if u <= 7 else _attack_pose(u + 1)


STANCE = hold(*PORT)


def _hit(k):
    # item 57 C3 light: knocked back and down, the musket jolts, the plume flops
    def recoil(a):
        return merge(hold(PORT[0], PORT[1], PORT[2] + 12 * a), {"hat": {"z": 3.0 * max(a, 0), "r": 10 * a}})
    return K2.hit_v2(k, {}, extra=recoil, arms=False)


# die D1 v2 "back" (C1): the light skirmisher is thrown back off his feet in an arc and lands flat on his back, the
# musket across him; the shako flips off backward over his head and lands behind him (C7)
DIE_NAME = "d1.back"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_DIST = round(M.vary(SLUG, "d1.dist", 0.8, 0.95), 3)
DIE_CZ, DIE_LIE = 28.0, 14.0
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(-6.0, 2.0), v0=(-110.0, 80.0), floor_z=-45.0,
                       r0=30.0, spin_dps=380.0, g=1700.0, lie_at=90.0, lie_every=180.0)


def _die(k):
    r = M.D1_V2["back"]["poses"][k]["r"]
    p = min(1.0, max(0.0, r / 90.0))

    def extra(kk, ctx):
        out = hold(PORT[0], PORT[1], PORT[2] * (1 - p) + (176.0 - r) * p)   # across him, flat, once he is down
        if HAT_FALL[kk] is not None:
            x, z, rr = HAT_FALL[kk]
            out.update({"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": rr}})
        return out
    return K2.die_d1v2(k, "back", {"torso": {"r": -1}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       dist=DIE_DIST, skip=("arm_r", "fore_r", "arm_l", "fore_l"))


def _die_clip():
    land = M.d1v2_land_x("back", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {5: [M.ground_dust(land, size_lu=9.5, seed=93, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# -- hop_back (signatures drop 2, Backstep: A18.17.17; pipeline.POSE_CLIPS, the extras sheet) ------------------------
# The view plays it over the sim's 300 ms hop (`unitLeap`: the arc, the take-off stretch, the landing squash and dust
# are the view's), so the body stays over its feet here and the clip draws the legs and arms: the spring (both knees
# give, the weight over the toes), the push (the legs whip straight, up on his toes), the tuck (knees up under him,
# the musket snatched across the chest, the plume and coat tails a frame late), the reach (the legs stretch down for
# the ground) and the crouched landing, his eyes on the foe the whole way. 6 unique frames, 350 ms: the landing
# frame lands with the hop at about 300 ms and holds through the view's landing squash.
HOP_MS = [40, 50, 70, 70, 60, 60]
#         body (x, z, q), torso, head, musket (grip x, z, deg), near foot (x, lift, ang), far foot (x, lift, ang)
HOP = [((1.0, -5.0, -0.06), -14, -6, (4.0, 27.0, 55.0), (3.0, 0.0, 0.0), (-5.0, 0.0, 0.0)),       # spring
       ((-1.5, 3.0, 0.07), 6, -2, (6.0, 33.0, 40.0), (-3.0, 0.5, -40.0), (-8.0, 2.0, -50.0)),    # push
       ((-2.0, 7.0, 0.0), 2, -8, (7.0, 37.0, 28.0), (9.0, 16.0, 20.0), (0.0, 13.0, 10.0)),       # tuck
       ((-2.5, 6.0, 0.0), -2, -6, (7.0, 36.0, 30.0), (9.0, 13.0, 16.0), (1.0, 11.0, 8.0)),       # tuck, falling
       ((-1.5, 2.5, 0.03), -6, -4, (6.0, 32.0, 40.0), (6.0, 4.0, 12.0), (-4.0, 3.0, 4.0)),       # reach
       ((0.5, -6.0, -0.09), -15, -4, (4.0, 26.0, 52.0), (4.0, 0.0, 0.0), (-5.0, 0.0, 0.0))]       # land


def _hop_pose(f):
    (bx, bz, q), lean, head, (gx, gz, deg), near, far = HOP[f]
    pose = merge(hold(gx, gz, deg), {"torso": {"r": lean}, "head": {"r": head}, "pupils": {"x": 0.6}},
                 M.body_about((0, 0, 20), x=bx, z=bz, q=q))
    pose = G.plant(RIG, pose, LEGS, r=near, l=far, max_drop=6.0)
    if f in (1, 2, 3):
        return merge(pose, F.expr("o"), {"brow": {"z": 1.6}})
    return merge(pose, F.expr("grit"), {"brow": {"z": -1.0 if f == 5 else -0.6}})


def _hop_back():
    return M.clip("hop_back", [_hop_pose(f) for f in range(len(HOP_MS))], HOP_MS)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (both attacks; the extras sheet)
    aimed_a = AIMED.variants(RIG, attack, lambda u, t: _attack_pose(KEEP[u], turn=t), AIM_W, aims=("up45", "up70"))
    aimed_b = AIMED.variants(RIG, attack_b, _b_turned, AIM_W, aims=("up45", "up70"))
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b + [_hop_back()]
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    return M.check_variants(M.check_contract_v2(cl, attack_ms=790, attack_impact_at=0.4734))
