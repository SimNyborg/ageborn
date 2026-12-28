"""Wall Gunner: Gunpowder Age rare ranged Anti-heavy (CONTENT_PLAN 5.4). Wall-gun on a rest, 220 lu, ~70 lu.

Look (A11, Gunpowder palette): a burly grey-moustached veteran in a team bicorne with a cream edge,
a team coat with cream crossbelts and a brass gorget, cream breeches and black gaiters. He carries a
huge, long wall-gun (a punt-gun barrel twice a musket's girth) and a forked iron-shod rest slung on
his back.

"A viewer expects him to plant the forked rest, lay the long gun on it, sight down the barrel and be
shoved back a step by a huge kick, and to stomp along with the gun on his shoulder."

Animation (ANIM_SPEC G1 stomp, appendix B for guns: kneeling shot off the rest, standing shot):
  idle      moves.idle_v3 (item 57 C4): checks the pan, then bounces the long gun on his shoulder
  walk      walk v3 stomp at ground speed (card 65 x 1.25 = 81.25 lu/s), the wall-gun sloped on his
            shoulder, the rest bouncing on his back
  attack    HIP FIRE OFF THE REST (art round W2, queue item 44): plants the forked rest, lays the barrel
            in the fork at hip height and braces the butt under his arm, leaning into it (the held aim),
            BOOM, the huge kick throws the barrel up off the fork and shoves him back a step, then he
            reloads. Until W2 this was a kneeling shot off a low rest: with the standing shot B the two
            variants made him kneel and stand every few shots, so both now stand (the kneeling keys stay
            below as the unused `_kneel_pose`)
  attack_b  STANDING SHOT OFF THE TALL REST: stands braced behind the planted rest with the barrel in
            the fork at chest height (the held extreme), BOOM, the kick shoves him back a step
  aim       (items 51/52, extras sheet, unused until they ship) the held aim from the tall rest, breathing
  hit       biped_v2 light (C3): knocked back, the bicorne lifts, the gun kicks up in his arms
  die       deaths_v3 d1.fell (C1, C10): the weight of the gun takes him over: rigid, he topples back and slaps
            down flat with the gun across him, the bicorne knocked over his eyes
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import colors as CL
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import gait as GT  # noqa: F401
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_gunpowder as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import gunpowder_w2 as GW

SLUG = "wall_gunner"
GAIT_NAME = "biped"
NAME = "Wall Gunner"
HEIGHT_LU = 70
CANVAS = (360, 270)
FEET = (108, 218)
ANCHORS = {"head": (2, 68), "hitCenter": (0, 32), "muzzle": (72, 35)}
NO_RETIME = True

HAIR = "#9E9890"
HAIR_DK = "#7E7870"      # W2: darker roots in the grey hair (two-tone hair)
GAITER = "#38383E"       # W2: a lit side on the black gaiters (was rigs_gunpowder.BLACK)
SHOE = "#3B3432"         # W2: a lit side that separates from the outline (was #2F2B2B)

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Wall Gunner is the bicorne, the coat with its crossbelt and gorget, the tails and the
# long wall-gun on its rest: a team-dark band round the bicorne and a team-dark lapel (the team zone in two tones),
# team-dark hems on the skirts and the tails, larger brass buttons, brass buttons on the cream cuffs, two-tone hair,
# lighter gaiters and shoes. As the Fusilier, a lower finish highlight: the thin cream belts and brass read
# as highlights already.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.65
# (a stronger gradient and cavity than the Fusilier: the long wall-gun and its rest are smooth and his coat fills
# more of him; at 2.0 / 0.6 the sheets read micro 4.32 / 4.26)
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.6, "cavity": 0.8, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder elder (high cheekbones, a hooked nose, heavy drooping lids,
# crow's feet) with a square jaw and his own droopy moustache: the grim old wall gun's gunner, a stocky build
HEAD_TYPE = H.card("gunpowder", "elder", hair=None, beard=None, moustache=None, jaw="square", lid=0.45, lid_tilt=-0.6,
                   mouth="grim", tone="porcelain")
BUILD = "stocky"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {B.SKIN: "skin", HAIR: "fur", HAIR_DK: "fur", B.CREAM: "cloth", _FAR(B.CREAM): "cloth",
                  GAITER: "leather", _FAR(GAITER): "leather", SHOE: "leather", _FAR(SHOE): "leather",
                  B.BLACK: "leather", B.BRASS: "bronze", _FAR(B.BRASS): "bronze", B.WOOD: "wood",
                  B.GUNWOOD: "wood", B.GUNMETAL: "iron", B.STEEL: "iron", B.IRON: "iron", B.LEATHER: "leather",
                  "team": "hide"}     # W2: the team kind's breakup on his big coat (as the Grenadier's)
H_HIP = 20.5             # W2: the rest for the hip fire (the fork at hip height; its foot on the ground on the hold)

ARM_Y = {"r": -12.5, "l": 10.5}
SH = (0.0, B.SHOULDER_Z)            # shoulder in torso space (x, z)
G0 = (4.0, -14.5, 27.0)              # musket grip at rest (character space)
FORE = 12.0                          # far hand: this far along the musket from the grip
LENGTH, BAYONET = 60.0, 0.0
MUZZLE = (G0[0] + LENGTH + 1.0, G0[1], G0[2] + 1.6)
HAT_C = (1.0, 0.0, 58.0)


def _shako(rig, joint):
    """A team bicorne worn athwart, a cream edge and a cream cockade (rigs_gunpowder.bicorne)."""
    x, y, z = HAT_C
    g = Geo().blob((x - 1.0, y, z + 3.4), (17.0, 7.4, 8.4), p=2.2)
    g.clip((x, y, z - 0.6), (0, 0, -1))
    rig.part(joint, g, team=True)
    g = Geo().blob((x - 1.0, y, z + 3.6), (17.6, 7.0, 8.8), p=2.2)
    g.clip((x, y, z + 11.6), (0, 0, 1))
    rig.part(joint, g, B.CREAM, outline=0.5)
    g = Geo().blob((x + 4.0, y - 6.0, z + 4.0), (2.6, 1.2, 2.6), p=2.2)
    rig.part(joint, g, B.CREAM, outline=0.5)
    # W2: a team-dark band round the bicorne's base (the team zone in two tones)
    g = KD.band_z((x - 1.0, y, z + 3.4), (17.0, 7.4, 8.4), z - 0.6, z + 2.2, p=2.2, grow=0.3)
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
    # W2: folds down the coat's back (a big plain team field needs creases, W1 review; his coat is 60% of what shows)
    for pts in (((-3.0, 35.0), (-3.8, 30.5), (-3.2, 26.4)), ((-6.8, 34.0), (-7.6, 30.0), (-7.2, 26.2)),
                ((-9.8, 32.0), (-10.4, 28.6), (-10.0, 26.0))):
        GW.team_line(rig, "torso", Geo().blob((0, 0, 28.0), (10.8, 10.0, 11.8), p=2.4, taper=(1.08, 0.94)), pts, 1.3)
    g = Geo().blob((5.2, -1.0, 27.5), (6.8, 4.8, 9.2), p=2.6, taper=(1.05, 0.7))
    g.clip((7.8, 0, 0), (-1, 0, 0))
    look.team_part(rig, "torso", g)   # buttoned lapel front (W2: team-dark, with brass buttons)
    g = Geo().capsule((1.0, -10.4, 37.0), (10.6, 0.0, 22.0), 1.5).capsule((10.6, 0.0, 22.0), (2.0, 9.8, 18.5), 1.5)
    rig.part("torso", g, B.CREAM, outline=0.8)
    g = Geo().blob((10.9, -1.4, 23.5), (1.4, 2.2, 2.2), p=2.4)   # crossbelt plate
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.5)
    g = Geo()
    for z in (33.0, 29.0, 25.0):
        g.sphere((11.8, -2.4, z), 1.35, cuts=3)      # W2: 1.15 -> 1.35 lu (they read at game scale)
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.5)
    g = Geo().blob((1.2, 0, 37.2), (6.8, 7.2, 2.4), p=2.4)     # black neck stock
    rig.part("torso", g, B.BLACK)
    g = Geo().blob((0.4, 0, 19.6), (11.2, 10.4, 1.4), p=3.0)
    rig.part("torso", g, B.LEATHER)                             # waist belt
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
    g = Geo()                                  # W2: darker roots in the grey hair (two-tone hair, W1 review)
    for (x, z), r in (((-9.2, 50.6), (2.3, 1.6, 2.2)), ((-11.0, 45.6), (2.2, 1.6, 2.3)),
                      ((-6.8, 42.8), (2.1, 1.6, 2.0))):
        g.blob(tuple(hf.hit(x, z)), r, p=2.2)
    rig.part("head", g, HAIR_DK, finish="hair", outline=0)
    B.moustache(rig, HAIR, cx=14.0, z=44.4)
    g = Geo().blob((7.6, -2.0, 34.4), (3.6, 5.0, 2.6), p=2.2, rot=(0, -20, 0))
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.6)     # gorget
    # the forked rest slung across his back (shown while it is not planted)
    rig.joint("rest_back", "torso", (-9.0, 6.0, 26.0))
    g = Geo().capsule((-12.0, 7.0, 12.0), (-4.0, 7.0, 46.0), 1.2)
    g.capsule((-4.0, 7.0, 46.0), (-6.5, 7.0, 51.0), 0.9).capsule((-4.0, 7.0, 46.0), (-0.5, 7.0, 50.5), 0.9)
    rig.part("rest_back", g, B.WOOD, outline=0.6)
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
    # a fatter barrel band near the muzzle so the big gun reads
    g = Geo().capsule((G0[0] + 20.0, G0[1], G0[2] + 1.8), (G0[0] + LENGTH, G0[1], G0[2] + 1.8), 1.9, 1.7)
    rig.part("gun", g, B.GUNMETAL, finish="metal", outline=0.9)
    g = Geo().lathe([(2.4, -1.0), (2.6, 0), (2.4, 1.0)], (G0[0] + LENGTH - 1.0, G0[1], G0[2] + 1.8),
                    (G0[0] + LENGTH + 1.0, G0[1], G0[2] + 1.8), segs=14)
    rig.part("gun", g, B.BRASS, finish="metal", outline=0.6)
    # W2: two iron bands round the long barrel (a plain smooth barrel half his length is one flat field)
    g = Geo()
    for bx in (27.0, 37.0):
        g.lathe([(2.1, -0.9), (2.35, 0), (2.1, 0.9)], (G0[0] + bx - 0.9, G0[1], G0[2] + 1.8),
                (G0[0] + bx + 0.9, G0[1], G0[2] + 1.8), segs=14)
    rig.part("gun", g, B.IRON, finish="metal", outline=0.5)
    # the planted rests: a low fork (kneeling) and a tall fork (standing) under the barrel
    rx, rz = G0[0] + 0.62 * LENGTH, G0[2]
    for name, h in (("rest_lo", 21.0), ("rest_hi", 31.0), ("rest_hip", H_HIP)):
        rig.joint(name, "gun", (rx, G0[1] + 1.0, rz), hidden=True)
        g = Geo().capsule((rx, G0[1] + 1.0, rz - 0.6), (rx, G0[1] + 1.0, rz - h), 1.2)
        g.capsule((rx, G0[1] + 1.0, rz - 0.6), (rx - 3.0, G0[1] + 1.0, rz + 3.6), 0.9)
        g.capsule((rx, G0[1] + 1.0, rz - 0.6), (rx + 3.0, G0[1] + 1.0, rz + 3.6), 0.9)
        rig.part(name, g, B.WOOD, outline=0.6)
        g = Geo().lathe([(1.4, 0), (0.0, -2.4)], (rx, G0[1] + 1.0, rz - h), (rx, G0[1] + 1.0, rz - h - 2.4), segs=8)
        rig.part(name, g, B.IRON, finish="metal", outline=0.5)
    rig.track("muzzle", "gun", muzzle)
    B.muzzle_flash(rig, "gun", muzzle, size=2.4)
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
    G.smoke_cloud(rig, "root", (MUZZ_KNEEL[0] + 19.0, -16.0, MUZZ_KNEEL[1]), size=1.55)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.04, 48.23), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): he already
    wears a brass gorget, so the token is the second form, the gilt plate where his crossbelts meet at his back (the
    wall-gun hides his chest); the white hackle at the back point of the bicorne and the crimson sash at the back of
    the hip."""
    rig.mark_spot_at("token", "torso", -9.0, 27.0, 8.0, 4, "belt_plate", team=True)
    rig.mark_spot("crest", "hat", (-9.0, -2.0, 65.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "torso", -9.0, 22.0, 18.0, 10, "sash", turn=-20, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. Placed where the posed frames
    show them (the probe's camera rays in idle, walk and both shots, W1 lesson 4): the coat skirt's front flap
    (the largest team surface the wall-gun and the near arm leave clear), the coat's back edge behind the arm, the
    coat tails, the bicorne's team body; a torn strip from the skirt's back hem."""
    rig.damage_spot_at("coat", "hips", 8.0, 16.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("back", "torso", -10.0, 26.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("tails", "tails", -8.0, 14.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("hat", "hat", -8.0, 65.0, 5.5, "cloth", team=True)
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
    along the stock (W2: the hip fire)."""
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
    # item 57 C4 (moves.idle_v3): at port arms; on the first breath he dips his head to check the pan (keys 1-3), on
    # the second he bounces the heavy gun once on his shoulder to settle it (key 4), the gun riding a beat behind
    chk = [0.0, 0.5, 1.0, 0.6, 0.0, 0.0][f]
    bounce = [0.0, 0.0, 0.0, 0.0, 1.0, 0.3][f]

    def extra(ctx):
        return merge(hold(PORT[0] + 0.4 * ctx["lag"], PORT[1] + 0.6 * ctx["lag"] + 1.4 * bounce,
                          PORT[2] + 1.5 * ctx["lag"] - 4 * chk),
                     {"head": {"r": -6 * chk + 3 * bounce}, "pupils": {"z": -0.6 * chk}})
    return M.idle_v3(f, {"torso": {"r": -1}}, extra=extra, face_blink=F.expr("blink"), blink=5)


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


CARRY = merge(slope(*SLOPE), {"torso": {"r": -2}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"gun": {"z": 0.8 * lag, "r": 4.0 * lag}, "tails": {"r": 5 * lag}, "queue": {"r": 6 * lag}}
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
B_X = [0.0, 0.5, 0.5, 1.0, 1.0, 0.0, -6.0, -4.5, -1.5, 0.0, 0.0, 0.0]
B_Q = [0.0, -0.08, -0.03, -0.04, -0.05, 0.03, -0.1, -0.04, 0.05, -0.04, 0.03, 0.0]
# reload beat: the near hand goes to the cartridge box, to the mouth (bites it open), to the pan
RELOAD = {8: (-6.0, 21.0), 9: (11.0, 42.0), 10: None}



def _kneel(k):
    """Down on the far knee, the near foot planted forward (the walk v3 legs, as the Longbowman)."""
    return merge({
        "thigh_r": {"r": 88 * k}, "shin_r": {"r": -92 * k}, "foot_r": {"r": 4 * k},
        "thigh_l": {"r": -4 * k}, "shin_l": {"r": -96 * k}, "foot_l": {"r": -30 * k},
    }, M.body_about((0, 0, 22), z=-10.5 * k))


def _kneel_pose(f):
    """The shipped kneeling shot off the low rest (unused since W2; kept for a later signature stance)."""
    gx, gz, deg = GUN[f]
    near = None
    if f in RELOAD:
        # the reload: cartridge box, mouth, then the pan
        near = RELOAD[f] if f != 10 else gun_point(gx, gz, deg, (G0[0] + 3.0, G0[2] + 5.0))
    pose = merge(hold(gx, gz, deg, near=near), _kneel(KN[f]), {
        "torso": {"r": LEAN[f]},
        "head": {"r": HEAD[f], "x": [0, 0.4, 1.0, 1.4, 1.4, 1.2, 0, 0, 0, 0, 0, 0][f]},
        "pan": {"show": f == 4},
        "flash": {"show": f == 5},
        "rest_lo": {"show": 2 <= f <= 7}, "rest_back": {"hide": 2 <= f <= 7},
        "smoke": {"show": f in (6, 7, 8), "s": [1, 1, 1, 1, 1, 1, 0.8, 1.0, 1.0, 1, 1, 1][f],
                  "x": [0, 0, 0, 0, 0, 0, -4, 2, 8, 0, 0, 0][f], "z": [0, 0, 0, 0, 0, 0, 0, 3, 8, 0, 0, 0][f]},
    }, M.body_about((0, 0, 20), x=B_X[f], q=B_Q[f]))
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


# attack (W2): HIP FIRE OFF THE REST, the same 790 ms, shot (impact) at 374 ms (impactAt 0.4734) and 12 steps as
# the kneeling shot it replaced: the fork planted under the barrel at hip height, the butt braced under his arm,
# the far hand closer along the stock, the body at the standing height of B.
#            read                lower               brace               AIM (held)          pan
HIP_GUN = [(6.0, 25.0, 30.0), (4.0, 25.0, 14.0), (2.6, 23.4, 9.0), (2.0, 23.0, 8.0), (2.0, 23.2, 8.6),
           #  FIRE               kick                cloud               box                 bite
           (2.0, 23.0, 8.0), (0.2, 24.6, 22.0), (1.0, 24.0, 15.0), (6.0, 25.0, 16.0), (6.0, 26.0, 22.0),
           #  prime              port
           (6.0, 27.0, 14.0), (6.0, 25.0, 48.0)]
HIP_FORE = [FORE, 7.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, FORE, FORE, FORE, FORE]
HIP_LEAN = [-2, -5, -7, -8, -8, -8, 0, -3, -2, -2, -3, -1]
HIP_HEAD = [-2, -4, -6, -7, -7, -6, 6, 2, -4, -10, -8, 0]
HIP_X = [0.0, 0.5, 0.8, 1.0, 1.0, 0.6, -5.0, -3.5, -1.5, 0.0, 0.0, 0.0]
HIP_Q = [0.0, -0.05, -0.03, -0.04, -0.05, 0.03, -0.1, -0.04, 0.05, -0.04, 0.03, 0.0]
HIP_FEET = [None, ((3.5, 0, 0), (-3.5, 0, 0)), ((5.0, 0, 0), (-5.0, 0, 0)), ((5.5, 0, 0), (-5.5, 0, 0)),
            ((5.5, 0, 0), (-5.5, 0, 0)), ((5.5, 0, 0), (-5.5, 0, 0)), ((4.5, 0, 0), (-10.5, 0, -8)),
            ((3.5, 0, 0), (-6.5, 0, 0)), None, None, None, None]
HIP_SMOKE_Z = 9.0      # the cloud sits this much higher than it did for the kneeling muzzle
KEEP = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11]   # the unique poses (the kick is held while the cloud billows)


def _attack_pose(f):
    gx, gz, deg = HIP_GUN[f]
    near = None
    if f in RELOAD:
        near = RELOAD[f] if f != 10 else gun_point(gx, gz, deg, (G0[0] + 3.0, G0[2] + 5.0))
    sz = [0, 0, 0, 0, 0, 0, HIP_SMOKE_Z, HIP_SMOKE_Z + 3, HIP_SMOKE_Z + 8, 0, 0, 0][f]
    pose = merge(hold(gx, gz, deg, near=near, fore=HIP_FORE[f]), {
        "torso": {"r": HIP_LEAN[f]},
        "head": {"r": HIP_HEAD[f], "x": [0, 0.4, 1.0, 1.4, 1.4, 1.2, 0, 0, 0, 0, 0, 0][f]},
        "pan": {"show": f == 4},
        "flash": {"show": f == 5},
        "rest_hip": {"show": 2 <= f <= 7}, "rest_back": {"hide": 2 <= f <= 7},
        "smoke": {"show": f in (6, 7, 8), "s": [1, 1, 1, 1, 1, 1, 0.8, 1.0, 1.0, 1, 1, 1][f],
                  "x": [0, 0, 0, 0, 0, 0, -4, 2, 8, 0, 0, 0][f], "z": sz},
    }, M.body_about((0, 0, 20), x=HIP_X[f], q=HIP_Q[f]))
    if f in RELOAD:
        pose["cart"] = {"show": True}
    if HIP_FEET[f]:
        r, l = HIP_FEET[f]
        pose = G.plant(RIG, pose, LEGS, r=r, l=l)
    elif f in (0, 11):
        pose = merge(pose, {"thigh_r": {"r": 4}})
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
GUN_B = [None, (5.0, 30.0, 12.0), (4.0, 33.5, 2.0), (3.6, 34.0, -1.0), (3.6, 34.0, -1.0),
         (3.0, 34.2, 0.0), (0.4, 35.6, 16.0), (4.0, 28.0, 24.0)]
LEAN_B = [0, 0, 1, 2, 2, 2, 8, 0]
HEAD_B = [0, -3, -7, -10, -10, -9, 6, 0]
BX_B = [0, 0.5, 0.5, 0.5, 0.5, 0.0, -7.0, -3.0]
BQ_B = [0, -0.04, -0.02, -0.05, -0.06, 0.04, -0.1, 0.03]
FEET_B = [None, ((3.5, 0, 0), (-3.5, 0, 0)), ((4.5, 0, 0), (-4.0, 0, 0)), ((5.0, 0, 0), (-4.5, 0, 0)),
          ((5.0, 0, 0), (-4.5, 0, 0)), ((5.0, 0, 0), (-4.5, 0, 0)), ((4.0, 0, 0), (-9.0, 0, -8)),
          ((3.0, 0, 0), (-5.0, 0, 0))]


def _b_pose(f):
    gx, gz, deg = GUN_B[f]
    pose = merge(hold(gx, gz, deg), {
        "torso": {"r": LEAN_B[f]},
        "head": {"r": HEAD_B[f], "x": [0, 0.4, 1.0, 1.4, 1.4, 1.2, 0, 0][f]},
        "pan": {"show": f == 4},
        "flash": {"show": f == 5},
        "rest_hi": {"show": 2 <= f <= 7}, "rest_back": {"hide": 2 <= f <= 7},
        # the cloud billows in front of the standing muzzle (about 11 lu higher than the kneel)
        "smoke": {"show": f in (6, 7), "s": [1, 1, 1, 1, 1, 1, 1.05, 1.1][f],
                  "x": [0, 0, 0, 0, 0, 0, 0, 6][f], "z": [0, 0, 0, 0, 0, 0, 11, 17][f]},
    }, M.body_about((0, 0, 20), x=BX_B[f], q=BQ_B[f]))
    r, l = FEET_B[f]
    pose = G.plant(RIG, pose, LEGS, r=r, l=l)
    if f in (2, 3, 4):
        pose = merge(pose, F.expr("squeeze", "grit"), {"brow": {"z": -1.0}})
    elif f == 5:
        pose = merge(pose, F.expr("squeeze", "yell"))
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
    poses = [_attack_pose(0)] + [_b_pose(f) for f in range(1, 8)] + [_attack_pose(f) for f in (9, 10, 11)]
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", poses, ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  sequence=[0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10], reuse=reuse,
                  extra={"holdStep": 3, "holdLoop": [3, 4]})


STANCE = hold(*PORT)


def _aim(k):
    """Items 51/52 `aim` (W2): the held aim from the tall rest (B's hold), breathing; 2 frames, looped."""
    pose = _b_pose(3)
    bob = (0.0, -0.4)[k]
    pose["body"] = dict(pose.get("body", {}), z=pose.get("body", {}).get("z", 0.0) + bob)
    pose["head"] = dict(pose.get("head", {}), r=pose.get("head", {}).get("r", 0.0) + (0.0, 0.8)[k])
    return pose


def _hit(k):
    # item 57 C3 light (biped_v2): knocked back, the gun kicks up in his arms, the bicorne lifts
    def recoil(a):
        return merge(hold(PORT[0], PORT[1], PORT[2] + 12 * a), {"hat": {"z": 3.0 * max(a, 0), "r": 10 * a}})
    return K2.hit_v2(k, {}, extra=recoil, arms=False)


# die (C1, C10; deaths_v3 "d1.fell", unused by the other Gunpowder troops): the weight of the long gun takes him over.
# Struck, he totters back with the gun still in his arms, goes rigid and topples back like a felled post, slaps down
# flat (the contact step, dust) with the gun lying across him, the bicorne knocked down over his eyes
DIE_NAME = "d1.fell"
DIE_CZ, DIE_LIE = 28.0, 10.0
D_GUN = [6.0, 10.0, 14.0, 16.0, 12.0, -2.0, 8.0, 10.0]   # the gun swings up and back, then drops across his chest
FEET_SLIP = [0.0, 1.0, 4.0, 10.0, 18.0, 25.0, 26.0, 26.0]   # his boots skid out forward as he goes over (else
#   his head and the long gun ran off the left of the canvas)


def _die(k):
    def extra(kk, ctx):
        tip = [0.0, 0.1, 0.2, 0.4, 0.7, 1.0, 1.0, 1.0][kk]
        return merge(hold(PORT[0], PORT[1], PORT[2] + D_GUN[kk]), {"hat": {"r": -16 * tip, "z": -2.0 * tip},
                                                                   "body": {"x": FEET_SLIP[kk]}})
    return D3.biped(k, DIE_NAME, {"torso": {"r": -1}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=("arm_r", "fore_r", "arm_l", "fore_l"),
                    face=lambda kk, c: (merge(F.expr("squeeze", "o"), {"brow": {"z": 1.8}}) if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 2.4}}) if kk < c else
                                        F.expr("x", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU) + FEET_SLIP[5]
    ov = {5: [M.ground_dust(land, size_lu=9.5, seed=149, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.clip("aim", [_aim(k) for k in range(2)], [460, 460], loop=True),
    ]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=790, attack_impact_at=0.4734))
