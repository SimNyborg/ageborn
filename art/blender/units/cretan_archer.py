"""Cretan Archer: Bronze Age Rare Long range (CONTENT_PLAN 5.2 #6, decided H6). 99 HP, 39 splash r35 / 2.6 s,
range 330, arc; ~68 lu.

A viewer expects an archer to kneel and draw, then rise and loose a high arc, the recurve
snapping, and to jog with the bow in hand.

Look: a lean Cretan bowman in a team Phrygian cap whose tip curls forward (a sandstone lambda on
its side), a linen tunic with a team belt sash and hem, a leather quiver of sandstone-fletched
arrows on the back, laced sandals, a bracer on the bow arm. The bow is a short composite
recurve: horn-pale limbs that curl forward at the tips, a plum grip, held in the near hand.

Animation (cartoon kit v2, built on the Longbowman's draw-and-nock rig):
  idle    moves.idle_v3 (item 57 C4): two uneven breaths; on the second he lifts the spare arrow to his eye and
          squints down the shaft, blink
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1, card 60 x 1.25 = 75 lu/s): the bow low in
          the bow hand, tipped forward, the draw hand pumping with the spare arrow
  attack_b  STANDING HIGH SHOT: stays on his feet, draws to the cheek aimed high (held extreme,
          upright; W1: raised from nearly flat so the drawn arrow matches the high lob it launches,
          about 45 degrees like A) and looses; A and B hold the full draw with a small aim wobble while
          the sim wind-up lasts (holdLoop)
  attack  KNEEL, DRAW, RISE AND LOOSE: drops to one knee and nocks, draws to the cheek while
          kneeling (held extreme: full draw aimed high), rises onto his feet as he looses (the
          string snaps, a twang ring, the bow arm follows through), then reaches back into
          the quiver. The arrow leaves `muzzle` on the release frame.
  hit     moves.hit_v2 light (C3): head snaps back, the cap tip flicks
  die     deaths_v3 "d1.fell" turned forward (C1, C10): shot through, he jackknifes at the waist and goes over stiff onto
          his face, the bow still in his hand
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import kit_bronze as KB
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import look
from ageborn_art import rigs_bronze as BZ
from ageborn_art import moves as M
from ageborn_art import deaths_v3 as D3
from ageborn_art import biped_v2 as K2
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo

SLUG = "cretan_archer"
GAIT_NAME = "biped"
NAME = "Cretan Archer"
HEIGHT_LU = 68
CANVAS = (270, 250)
FEET = (112, 222)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32), "muzzle": (33, 34)}  # muzzle: release frame
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Bronze lean type with a pointed chin, a long nose and a goatee, squinting
# along the arrow: the Cretan bowman, a lean build
HEAD_TYPE = H.card("bronze", "lean", hair=None, beard="goatee", jaw="pointed", nose="long", nose_k=1.05, lid=0.42,
                   low_lid=0.2, look=(0.5, 0.1), mouth="grim", tone="mahogany")
BUILD = "lean"
SKIN, HAIR = H.head_colors(HEAD_TYPE, BZ.SKIN, BZ.HAIR)
LEATHER = BZ.LEATHER
DARK_LEATHER = BZ.LEATHER_DK
HOSE = BZ.LINEN
SLEEVE = SKIN
BOOT = BZ.LEATHER
WOOD = "#E2D6BC"
GRIP = BZ.PLUM
STRING = "#EDE6D6"
PARCH = BZ.SAND_LT
STEEL = BZ.BRONZE
GOLD = BZ.BRONZE_HI

# the detail standard (art round W1, ageborn_art/look.py, kit_bronze_detail.py): the lifts and the model detail
# of audit 5.1 / 5.2: aged-bronze bands on the quiver, a team sash tail with a team-dark fringe that swings a
# frame late, a team-dark curl on the Phrygian cap (the cap in two tones), sinew bindings on the horn limbs, a
# plum clavus down the linen tunic, a verdigris arm ring and a dagger on the near hip
DETAIL_STANDARD = True
# the glossy horn bow: a slightly softer finish highlight (the pale strings and fletching already read as small
# highlights at 62 px; no polished bronze here, so no colour-rule cost); the roster's shading structure as is
LOOK_HIGHLIGHT = 0.9
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, BZ.V3_FAR)        # noqa: E731 (sandal_legs_v3 darkens the far leg)
MATERIAL_KINDS = {SKIN: "skin", _FAR(SKIN): "skin", HAIR: "fur", BZ.LINEN: "cloth", LEATHER: "leather",
                  _FAR(LEATHER): "leather", DARK_LEATHER: "leather", _FAR(DARK_LEATHER): "leather", WOOD: "bone",
                  GRIP: "leather", STRING: "cloth", PARCH: "cloth", STEEL: "bronze", BZ.AGED: "bronze",
                  BZ.AGED_DK: "bronze", BZ.SAND: "cloth", BZ.VERD: "bronze", "team": "cloth"}

HL = (0.0, B.ARM_Y["r"] - 1.5, B.HAND_Z)   # bow hand (near side, so bow and arrow read)
BOW_HALF = 26.0                       # grip to tip
BOW_BEND = 6.5                        # tips sit this far behind the grip (toward the archer)
RECURVE = 4.5                         # the last fifth of each limb curls forward again
DRAWS = (0.0, 8.0, 15.0, -3.2, 2.2)   # string draw beyond the tips (rest, half, full, twang fwd, twang back)
ARROW = 30.0
AZ, AY = 4.5, 4.5   # the arrow rides above the fist and in front of the bow arm
SHOULDER_L = (0.0, B.SHOULDER_Z)
SHOULDER_R = (0.0, B.SHOULDER_Z)


def _bow_x(z):
    u = abs(z) / BOW_HALF
    return -BOW_BEND * u ** 2 + RECURVE * max(0.0, (u - 0.72) / 0.28) ** 2


def build(rig):
    global RIG
    RIG = rig
    BZ.skeleton_v3(rig)          # walk v3: longer legs, planted feet (ANIM_SPEC 2.0 rule 5)
    BZ.sandal_legs_v3(rig, skin=SKIN, greaves=False)

    # quiver on the back (drawn first so the body covers its lower end)
    g = Geo().capsule((-9.5, 5.0, 22.0), (-13.5, 5.0, 44.0), 3.6, 4.0)
    rig.part("torso", g, LEATHER)
    g = Geo()
    for dx, dy, dz in ((0, -1.2, 0.0), (-2.8, 1.0, -0.8), (2.4, 1.2, -0.6), (-1.0, 0.0, 1.2)):
        g.slab([(-14.6 + dx, 45.5 + dz), (-12.0 + dx, 46.5 + dz), (-12.6 + dx, 52.5 + dz), (-15.4 + dx, 51.5 + dz)],
               5.0 + dy, 1.4, rot=(0, -12, 0), origin=(-14.0, 5.0, 46.0))
    rig.part("torso", g, PARCH, outline=0.8)
    g = Geo()
    for z in (27.0, 38.0):
        t = (z - 22.0) / 22.0
        g.lathe([(4.2, 0), (4.5, 0.4), (4.5, 1.6), (4.2, 2.0)], (-9.5 - 4.0 * t, 5.0, z), (-9.5 - 4.0 * t - 0.36, 5.0, z + 2.0), segs=14)
    rig.part("torso", g, BZ.AGED, finish="metal", outline=0.5)        # aged bronze bands (W1: were leather)

    # linen tunic, team sash, a team skirt with a team-dark band; a plum clavus down the tunic front (3 lu)
    tunic = Geo().blob((0.2, 0, 28.0), (10.2, 9.4, 11.4), p=2.4, taper=(1.1, 0.92))
    tf = F.Face(rig, "torso", [tunic])
    g = Geo()
    tf.stroke(g, tf.hit(4.0, 29.0), [(0.5, 6.0), (-0.3, -5.6)], 3.0, 0.35)
    rig.part("torso", g, BZ.PLUM, outline=0)
    KB.tunic(rig, team=False, color=BZ.LINEN, hem_color=None, belt=None, skirt=False)
    # the skirt team-dyed (W1 review nit 2): the team zone reads below the belt as well as on the cap, the damage
    # marks get a team surface of their own, and the pale linen no longer fills the whole figure (its edges were most
    # of the highlight share's 0.102); the same skirt as kit_bronze.tunic's, on the same follow-through joint
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    g = Geo().blob((0.6, 0, 14.6), (11.6, 10.6, 5.6), p=2.4, taper=(1.16, 0.92))
    rig.part("hem", g, team=True)
    g = Geo().blob((0.6, 0, 10.6), (11.8, 10.8, 1.8), p=3.0)
    rig.part("hem", g, team=True, outline=0.6)
    g = Geo().blob((0.6, 0, 13.6), (12.25, 11.25, 1.35), p=3.0)       # a team-dark band over it (two tones)
    look.team_part(rig, "hem", g, outline=0)
    rig.rest_offset["hem"] = (0, 0, BZ.V3_LIFT + 1.0)       # hem >= 9 lu above the soles
    g = Geo().blob((0.4, 0, 20.6), (11.2, 10.3, 2.6), p=3.2)
    rig.part("torso", g, team=True, outline=0.6)
    g = Geo().capsule((9.4, -3.0, 22.5), (4.0, -9.0, 35.5), 1.3)       # quiver strap
    rig.part("torso", g, DARK_LEATHER, outline=0.8)
    # the sash's tail on the near hip: a team cloth end with a team-dark fringe, swinging a frame late
    rig.secondary("sash", "torso", (-4.0, -10.8, 21.0), (-7.0, -11.4, 9.5), max_deg=16, gain=1.3)
    g = Geo().slab([(-2.6, 22.0), (-5.8, 22.4), (-9.0, 11.4), (-5.2, 10.6)], -11.4, 1.2)
    rig.part("sash", g, team=True, outline=0.6)
    g = Geo().slab([(-8.3, 13.9), (-4.6, 13.2), (-5.2, 10.6), (-9.0, 11.4)], -11.6, 1.3)
    look.team_part(rig, "sash", g, outline=0)
    # a dagger in a dark sheath behind the near hip (an aged bronze locket, chape and pommel)
    KD.scabbard(rig, "dagger", "torso", (-6.4, -10.2, 21.4), (-10.6, -10.6, 13.0), r=(1.8, 1.3), hilt=3.4)

    # head (heads.py): the lean type with a goatee, the team Phrygian cap with a forward-curling tip
    cap = Geo().blob((0.5, 0, 52.4), (11.8, 11.4, 9.6), p=2.3, taper=(1.02, 0.78))
    cap.clip((0, 0, 50.5), (0, 0, -1))
    cap.clip((10.0, 0, 50.0), (1, 0, 0.6))
    cap.capsule((-1.0, 0, 58.5), (4.0, 0, 64.0), 5.2, 3.6)
    cap.capsule((4.0, 0, 64.0), (9.5, 0, 63.0), 3.6, 2.4)
    cap.capsule((9.5, 0, 63.0), (11.5, 0, 59.5), 2.4, 1.4)
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.2), r=(11.0, 10.4, 11.2), cx=11.8, cz=48.4,
           nose=(13.6, -0.6, 45.8), eye_r=(3.7, 3.4, 4.3), mouth_x=12.6, mouth_dz=-6.8, mouth_w=5.0, capped=True,
           extra_geos=[cap])
    rig.part("head", cap, team=True)
    g = Geo().capsule((7.6, 0, 64.0), (9.6, 0, 63.1), 3.2, 2.7)          # the cap's curl in team-dark (two tones)
    g.capsule((9.6, 0, 63.1), (11.6, 0, 59.3), 2.7, 1.7)
    look.team_part(rig, "head", g, outline=0)
    g = Geo().blob((0.2, 0, 50.6), (12.6, 12.0, 1.6), p=2.8)        # a leather band round the cap's brim
    rig.part("head", g, LEATHER, outline=0.6)
    KB.lambda_mark(rig, "head", (-1.0, -12.2, 55.0), size=0.9)
    rig.secondary("tail", "head", (-9.0, 0, 50.0), (-14.0, 0, 40.0), max_deg=14, gain=1.2)
    g = Geo().blob((-8.4, 0, 46.0), (3.4, 8.6, 5.2), p=2.4)          # neck flap of the cap
    rig.part("tail", g, team=True)

    # arms: green linen sleeves, leather bracer on the bow arm, bare hands
    B.arm_parts(rig, "r", SLEEVE, hand=SKIN, cuff=LEATHER, glove_finish="matte")
    B.arm_parts(rig, "l", SLEEVE, hand=SKIN)
    g = Geo().blob((0.3, B.ARM_Y["l"], 32.6), (4.7, 4.5, 1.5), p=2.8)    # a verdigris arm ring on the draw arm
    rig.part("arm_l", g, BZ.VERD, finish="metal", outline=0.5)

    # the longbow in the far hand, modelled upright (rest direction 90): a D-shaped stave
    hx, hy, hz = HL
    g = Geo()
    n = 10
    for i in range(n):
        z0 = -BOW_HALF + 2 * BOW_HALF * i / n
        z1 = -BOW_HALF + 2 * BOW_HALF * (i + 1) / n
        r0 = 1.0 + 1.6 * (1 - abs(z0) / BOW_HALF)
        r1 = 1.0 + 1.6 * (1 - abs(z1) / BOW_HALF)
        g.capsule((hx + _bow_x(z0), hy, hz + z0), (hx + _bow_x(z1), hy, hz + z1), r0, r1, segs=10, rings=2)
    rig.part("hand_r", g, WOOD, finish="gloss")
    g = Geo()                                   # sinew bindings round the horn limbs (2.4 lu bands)
    for zc in (-14.0, -9.5, 9.5, 14.0):
        r = 1.0 + 1.6 * (1 - abs(zc) / BOW_HALF) + 0.35
        g.capsule((hx + _bow_x(zc - 1.0), hy, hz + zc - 1.0), (hx + _bow_x(zc + 1.0), hy, hz + zc + 1.0), r,
                  segs=10, rings=2)
    rig.part("hand_r", g, LEATHER, outline=0.4)          # (W1 review nit 2: mid leather, not dark: less glare)
    g = Geo().capsule((hx + 0.2, hy, hz - 4.0), (hx + 0.2, hy, hz + 4.0), 2.8)
    rig.part("hand_r", g, GRIP)
    g = Geo()
    for sgn in (-1, 1):
        g.sphere((hx + _bow_x(BOW_HALF), hy, hz + sgn * BOW_HALF), 1.5, cuts=3)
    rig.part("hand_r", g, DARK_LEATHER, outline=0.8)
    # the bow hand sits in front of the grip
    g = Geo().blob((hx + 0.6, hy - 2.5, hz), (3.8, 2.8, 4.0), p=2.3)
    rig.part("hand_r", g, SKIN)

    # strings: rest, half draw and full draw (one visible per frame)
    tx = hx + _bow_x(BOW_HALF)
    for k, d in enumerate(DRAWS):
        rig.joint(f"string{k}", "hand_r", (tx, hy, hz), hidden=k != 0)
        nock = (tx - d, hy, hz + AZ)
        g = Geo().capsule((tx, hy, hz + BOW_HALF), nock, 0.55, segs=8, rings=2)
        g.capsule(nock, (tx, hy, hz - BOW_HALF), 0.55, segs=8, rings=2)
        rig.part(f"string{k}", g, STRING, outline=0.5, outline_hex=DARK_LEATHER)

    # the arrow, modelled nocked at full draw; poses slide it along the bow
    ax0 = tx - DRAWS[2]
    rig.joint("arrow", "hand_r", (ax0, hy - AY, hz + AZ), hidden=True)
    g = Geo().capsule((ax0, hy - AY, hz + AZ), (ax0 + ARROW - 4, hy - AY, hz + AZ), 1.1, segs=8, rings=2)
    rig.part("arrow", g, WOOD, outline=0.6)
    g = Geo().lathe([(0, 0), (2.7, 0.8), (0, 6.0)], (ax0 + ARROW - 4.5, hy - AY, hz + AZ),
                    (ax0 + ARROW + 4, hy - AY, hz + AZ), segs=10)
    rig.part("arrow", g, STEEL, finish="metal", outline=0.6)
    g = Geo().slab([(ax0 + 1, hz + AZ), (ax0 + 6.5, hz + AZ), (ax0 + 4.5, hz + AZ + 3.1), (ax0 - 0.5, hz + AZ + 2.7)],
                   hy - AY, 0.8)
    g.slab([(ax0 + 1, hz + AZ), (ax0 + 6.5, hz + AZ), (ax0 + 4.5, hz + AZ - 3.1), (ax0 - 0.5, hz + AZ - 2.7)],
           hy - AY, 0.8)
    rig.part("arrow", g, PARCH, outline=0.6)
    # the spare arrow held in the draw hand (point down-forward), shown when not on the bow
    lx, ly, lz = 0.0, B.ARM_Y["l"], B.HAND_Z
    rig.joint("arrow_hand", "hand_l", (lx, ly, lz), hidden=True)
    g = Geo().capsule((lx, ly - 2.5, lz + 10.0), (lx, ly - 2.5, lz - 18.0), 1.1, segs=8, rings=2)
    rig.part("arrow_hand", g, WOOD, outline=0.6)
    g = Geo().lathe([(0, 0), (2.7, 0.8), (0, 6.0)], (lx, ly - 2.5, lz - 17.5), (lx, ly - 2.5, lz - 24.5), segs=10)
    rig.part("arrow_hand", g, STEEL, finish="metal", outline=0.6)
    g = Geo().slab([(lx, lz + 5.0), (lx, lz + 10.5), (lx + 3.1, lz + 8.5), (lx + 2.7, lz + 3.5)], ly - 2.5, 0.8)
    g.slab([(lx, lz + 5.0), (lx, lz + 10.5), (lx - 3.1, lz + 8.5), (lx - 2.7, lz + 3.5)], ly - 2.5, 0.8)
    rig.part("arrow_hand", g, PARCH, outline=0.6)
    # the arrow spawns where its head rests at full draw
    rig.track("muzzle", "hand_r", (ax0 + ARROW + 3, hy - AY, hz + AZ))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (1.82, 51.64))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Bronze vocabulary): an olive wreath on
    the near upper arm, on its light skin (the bow and the arrow hand cross his chest in the idle and the walk), the palm in his
    hair at the back of the head, the ribbons from its root."""
    rig.mark_spot_at("token", "arm_r", 0.0, 36.0, 7.5, 4, "wreath")
    rig.mark_spot("crest", "head", (-10.0, -3.0, 63.0), 16.0, 7, "palm", turn=35)
    rig.mark_spot("motion", "head", (-10.0, -5.0, 60.0), 16.0, 10, "ribbons")


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, Bronze soldier; never on the face or skin): the team skirt (the
    largest team surface the bow arm leaves clear, r 8: the first mark goes there, not on the small cap above the
    face), the linen tunic behind the bow arm (the arm and the bow cross its front in the idle and the walk), the
    team cap, the leather quiver; a strip torn from the team hem band."""
    rig.damage_spot_at("skirt", "hem", 5.0, 15.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("tunic", "torso", -7.0, 31.0, 6.5, "cloth")
    rig.damage_spot_at("cap", "head", -1.0, 63.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("quiver", "torso", -12.6, 36.0, 5.0, "hide", fill=LEATHER)
    rig.damage_spot_at("hem", "hem", -6.0, 11.5, 9.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def bow(a, f, w):
    return B.arm("r", a, f, w, w_rest=90.0)


# While drawing, the torso turns side-on (rz 30, the near shoulder forward), so the bow arm
# reaches well clear of the body. The far hand then sits ~24 lu deeper than the string and
# the net 12 degree turn shows it this much further back on screen; the solve compensates.
DRAW_TWIST = 30.0
REACH = 4.0  # the bow shoulder pushes forward while drawing
DEPTH_SHIFT = -24.0 * 0.21


def strings(k):
    """Only string k visible (0 rest, 1 half, 2 full, 3 twang forward, 4 twang back)."""
    return {f"string{i}": {"show": i == k, "hide": i != k} for i in range(len(DRAWS))}


def draw_to(a, f, w, k, flip=False, extra=(0.0, 0.0)):
    """Bow arm (a, f, w), string k drawn, and the near hand solved onto the nock."""
    d = DRAWS[k]
    bx, bz = B.fk_hand(SHOULDER_L, a, f)
    bx += REACH
    t = math.radians(w - 90.0)
    lx, lz = _bow_x(BOW_HALF) - d, AZ   # nock in bow space
    nx = bx + lx * math.cos(t) - lz * math.sin(t) + extra[0]
    nz = bz + lx * math.sin(t) + lz * math.cos(t) + extra[1]
    ra, rf = B.ik2(SHOULDER_R, (nx - DEPTH_SHIFT, nz), elbow_down=not flip)
    pose = merge(bow(a, f, w), B.arm("l", ra, rf), {"arm_r": {"x": REACH}})
    pose.update(strings(k))
    return pose


STANCE = merge(bow(-45, -12, 48), B.arm("l", -78, -62), {"torso": {"r": -2}})




def spare(show=True, r=0.0):
    return {"arrow_hand": {"show": show, "r": r}}


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths; on the second he lifts the spare arrow to his eye (key 3) and
    # squints down the shaft (key 4), then lowers it (key 5)
    look = [0.0, 0.0, 0.1, 0.8, 1.0, 0.3][f]

    def extra(ctx):
        return merge(B.arm("l", -78 + 88 * look, -62 + 150 * look), {
            "arm_r": {"r": 2 * ctx["c"]}, "hand_r": {"r": -3 * ctx["c"]},
            "head": {"r": -4 * look}, "arrow_hand": {"r": 70 * look},
            "brow": {"z": -0.6 * look}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l")}
    return M.idle_v3(f, merge(base, spare()), extra=extra, blink=1, face_blink=F.expr("blink"))


# -- walk v3: G1 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s), 8 x 80 ms ----------------
RIG = None
SPEED = 75.0
LEGS = BZ.walk_legs_v3()
GAIT = BZ.jog_gait(SPEED, LEGS, cycle_ms=640)
# walk carry: the bow low in the bow hand, tipped forward (not the guard), the spare arrow in the
# pumping draw hand
CARRY = merge(bow(-76, -40, 128), spare(r=-20), {"torso": {"r": -2}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])
        cc = math.cos(ctx["lag_p"])
        return merge(bow(-76 + 10 * c, -40 + 8 * c, 128 + 5 * lag),
                     B.arm("l", -90 + 34 * cc, -90 + 34 * cc + 60 + 15 * cc), {"tail": {"r": 6 * lag}})
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0, extra=extra,
                     report=report)


# attack: 799 ms, the release (impact) at 433 ms (impactAt 0.5419); 10 unique frames:
#            nock raise half FULL wobble | RELEASE twang twang lower reload
# the full draw holds 170 ms then loops with its aim wobble while the sim wind-up lasts (holdLoop)
ATTACK_MS = [55, 60, 70, 170, 78, 60, 55, 55, 80, 116]
ATTACK_IMPACT = 5
OLD = [0, 1, 2, 3, 3, 4, 5, 6, 7, 8]     # the 9-pose table each unique frame is built from
AIM = 28.0   # the volley is aimed this far above level
# kneels to nock and draw, rises onto his feet on the release
KNEEL = [0.7, 1.0, 1.0, 1.0, 0.25, 0.0, 0.0, 0.0, 0.0]
# planted feet when standing (ankle x)
FEET_R = [2.0, 3.0, 4.0, 5.0, 6.0, 5.0, 4.0, 3.0, 2.0]
FEET_L = [-2.0, -4.0, -5.0, -6.0, -6.0, -5.0, -4.0, -3.0, -2.0]


def _feet(pose, fr, fl, lr=0.0, ll=0.0, ar=0.0, al=0.0):
    return BZ.plant(RIG, pose, LEGS, r=(fr, lr, ar), l=(fl, ll, al))


def _kneel(t):
    """Down on the far knee, the near foot planted forward (t 0..1)."""
    return merge({
        "thigh_r": {"r": 88 * t}, "shin_r": {"r": -92 * t}, "foot_r": {"r": 4 * t},
        "thigh_l": {"r": -4 * t}, "shin_l": {"r": -96 * t}, "foot_l": {"r": -30 * t},
    }, M.body_about((0, 0, 22), z=-10.5 * t))


def _pose9(f, aim=AIM, kneel=None, wobble=0.0):
    """Frame f of the 9-pose draw-and-loose table, aimed `aim` degrees up; `kneel` (0..1) per frame."""
    lean = [3, 6, 11, 16, 12, 8, 4, 0, -2][f]
    body = merge({
        "torso": {"r": lean + wobble, "rz": [10, DRAW_TWIST - 6, DRAW_TWIST, DRAW_TWIST, DRAW_TWIST, 26, 20, 12, 4][f]},
        # the head turns back toward the camera so the aiming face stays visible; tips up to aim
        "head": {"r": [2, 4, 6, 8, 6, 4, 2, 0, 0][f], "rz": [-8, -22, -24, -24, -24, -20, -14, -8, -3][f]},
    }, M.body_about((0, 0, 22), x=[0.0, 0.5, -0.5, -2.0, 1.5, 1.0, 0.5, 0.0, 0.0][f],
                    q=[0.02, 0.0, -0.03, -0.07, 0.07, 0.03, -0.02, 0.0, 0.0][f] + 0.02 * wobble))
    if f == 0:   # brings the spare arrow across to the bow
        pose = merge(bow(-30, 2, 70), B.arm("l", -20, 60), spare(r=140), body, strings(0))
        pose = merge(pose, F.expr("o"))
    elif f in (1, 2, 3):
        k = f - 1
        w = [aim * 0.5 + 92, aim + 91, aim + 90][k] + wobble
        a = [-18 + aim * 0.5, -16 + aim, -14 + aim][k] + wobble
        pose = merge(draw_to(a, a + 8, w, k), body)
        pose["arrow"] = {"show": True, "x": DRAWS[2] - DRAWS[k]}
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9 - 0.3 * abs(wobble)}})
    elif f == 4:   # RELEASE: string snaps forward, the bow kicks, the draw hand flies back open
        a = -8 + aim
        pose = merge(bow(a, a + 12, aim + 84), B.arm("l", 168, 150), body, strings(3),
                     {"arm_r": {"x": REACH}})
        pose = merge(pose, F.expr("yell"))
    elif f in (5, 6):   # the string vibrates while the bow hangs at the aim
        k = 4 if f == 5 else 3
        a = [-10, -14][f - 5] + aim * [0.85, 0.7][f - 5]
        pose = merge(bow(a, a + 10, 84 + aim * [0.6, 0.4][f - 5]),
                     B.arm("l", [175, -170][f - 5], [150, 140][f - 5]), body, strings(k),
                     {"arm_r": {"x": REACH * 0.7}})
        pose = merge(pose, F.expr("o"))
    elif f == 7:   # lowers the bow, reaches over the shoulder into the quiver
        pose = merge(bow(-30, -6, 62), B.arm("l", 120, 175), body, strings(0))
    else:          # pulls the next arrow and brings it down to the ready
        pose = merge(bow(-42, -10, 50), B.arm("l", -40, 60), spare(r=40), body, strings(0))
    kn = kneel[f] if kneel else 0.0
    if kn >= 0.5:
        return merge(pose, _kneel(kn))
    pose = _feet(pose, FEET_R[f] + 4.0 * kn, FEET_L[f] - 4.0 * kn)
    if kn > 0.0:
        pose = merge(pose, M.body_about((0, 0, 22), z=-6.0 * kn))
    return pose


def _attack_pose(u):
    return _pose9(OLD[u], AIM, KNEEL, wobble=1.5 if u == 4 else 0.0)


RELEASE_OV = [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 16.0),
               "radii_lu": (6.0, 10.5), "a0": -50.0, "a1": 70.0, "color": "#FFF4D6"},
              {"kind": "burst", "joint": "hand_r", "point": (HL[0] + 6.0, HL[1], HL[2] + 4.0),
               "r0_lu": 5.0, "r1_lu": 10.0, "n": 4, "a0": -40.0, "arc": 80.0}]
TWANG_OV = [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 16.0),
             "radii_lu": (9.0,), "a0": -40.0, "a1": 60.0, "color": "#FFF4D6"}]


def _attack_clip():
    ov = {5: RELEASE_OV, 6: TWANG_OV}
    return M.clip("attack", [_attack_pose(u) for u in range(10)], ATTACK_MS, impact=ATTACK_IMPACT,
                  overlays=ov, extra={"holdStep": 3, "holdLoop": [3, 4]})


# -- attack B: standing snap shot, drawn to the cheek and aimed nearly flat --------------------------
# frames: 0 = A nock, 1 raise (standing), 2 half, 3 FULL DRAW standing tall (the held extreme, flat),
# 4 wobble, 5 RELEASE, 6-7 twang, 8-9 = A lower and reload
AIM_B = 23.0       # W1: was 8 (drawn 30 degrees); now about 45 drawn, the high lob it launches
STAND = [0.0] * 9


def _b_pose(u):
    if u in (0, 8, 9):
        return _attack_pose(u)
    return _pose9(OLD[u], AIM_B, STAND, wobble=1.5 if u == 4 else 0.0)


def _attack_b():
    ov = {5: RELEASE_OV + [{"kind": "dust", "ground": (8.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 41, "spread": 0.7}],
          6: TWANG_OV}
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_b", [_b_pose(u) for u in range(10)], ATTACK_MS, impact=ATTACK_IMPACT,
                  overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    def recoil(a):
        return {"hand_r": {"r": 10 * a}, "tail": {"r": 10 * a}}
    return K2.hit_v2(k, merge(STANCE, spare()), extra=recoil, face_hurt=F.expr("squeeze", "grit"))


# die (C1, C10): deaths_v3 "d1.fell" turned round. Shot through, he jackknifes at the waist, teeters forward on his
# toes and goes over stiff onto his face, the bow arm thrown out ahead. The library's d1.fell falls backward (the
# Atlatl Thrower's felled post); his timing table stays d1.fell's, only the body angles are his own (R5 review: he
# fell on his back while the card said onto his face). Not the Phalangite's timber: the fold at the waist comes first
DIE_NAME = "d1.fell"
DIE_OVER = {0: dict(x=-1.5, r=8.0), 1: dict(x=0.5, r=-6.0), 2: dict(x=1.0, r=-14.0), 3: dict(x=1.0, r=-34.0),
            4: dict(x=1.0, r=-60.0), 5: dict(x=1.0, r=-90.0), 6: dict(x=1.0, r=-85.0), 7: dict(x=1.0, r=-89.0)}
FOLD = [0.0, 30.0, 38.0, 30.0, 18.0, 4.0, 8.0, 4.0]      # the jackknife at the waist, straightening as he lands
DIE_CZ, DIE_LIE = 28.0, 11.0
DIE_DZ = [0.1, 0.6, 1.4, 3.5, 3.6, 9.2, 8.3, 10.4]      # settles each pose on the ground (measured)
BOW_ARM = [0.0, -10.0, -20.0, -70.0, -70.0, -110.0, -100.0, -104.0]   # the bow arm thrown out ahead of the fall


def _die(k):
    def extra(kk, ctx):
        # the spare arrow drops from his fingers at the blow
        return {"body": {"z": DIE_DZ[kk]}, "tail": {"r": 14 * ctx["flail"]}, "arrow_hand": {"hide": kk >= 1},
                "arm_r": {"r": BOW_ARM[kk]}, "torso": {"r": -FOLD[kk]}, "head": {"r": -0.4 * FOLD[kk]}}
    return D3.biped(k, DIE_NAME, merge(STANCE, spare()), HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    over=DIE_OVER)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU, over=DIE_OVER)
    ov = {5: [M.ground_dust(land, size_lu=8.0, seed=85, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov,
                       over=DIE_OVER)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=799, attack_impact_at=0.5419))
