"""Yeoman Archer: Medieval Age rare ranged, long range (CONTENT_PLAN 5.3, DESIGN H6). Great longbow, ~68 lu.

The owner's longbowmen: a great longbow taller than the archer, arrows lobbed in a high arc.

Look (A11, PLAN.md): a weathered yeoman with a short brown beard under a broad-brimmed team felt hat
with a long parchment feather, a team tabard with a parchment bear paw over a leather jerkin, team-dyed
sleeves rolled to the elbow with a leather bracer, slate hose and boots, a leather quiver on his back.
His great longbow is taller than he is (80 lu), so he reads apart from the Longbowman at once, and
in the attack he plucks his arrows from a sheaf stuck in the ground in front of his feet.

"A viewer expects him to pluck an arrow from the ground, draw a huge bow while leaning far back and
loose it high into the sky, and to jog along with the bow carried low."

Animation (ANIM_SPEC G1, appendix B for a bow: high-arc full draw, kneeling shot):
  idle      moves.idle_v3 (item 57 C4): squints down the spare arrow's shaft, then tests the great bow's string
            with a thumb and lets it twang
  walk      walk v3 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s): the bow carried low and
            tipped forward, the spare arrow in the pumping hand, the hat feather late
  attack    HIGH ARC: bends and plucks an arrow from the sheaf in the ground, nocks it, leans far back
            into a full draw aimed high at the sky (the held extreme; a hold loop with a draw quiver
            while the sim wind-up lasts), the big string snaps (twang rings), the great bow kicks
  attack_b  KNEEL AND LOOSE: drops to one knee and looses on a lower arc
  hit       moves.hit_v2 light (C3): knocked back, the hat brim flips up
  die       deaths_v3 "d3.sag" (C1, C10): slides down his great bow onto his seat, then folds forward over his
            knees as the bow tips over ahead, the hat slipping over his eyes
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "yeoman_archer"
GAIT_NAME = "biped"
NAME = "Yeoman Archer"
HEIGHT_LU = 68
CANVAS = (280, 268)
FEET = (112, 234)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32), "muzzle": (33, 34)}  # muzzle: release frame
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval lean sculpt as a weathered countryman (a long face under a short
# brown beard, a plain broad nose, crow's feet, calm heavy lids): the yeoman, a lean build
HEAD_TYPE = H.card("medieval", "lean", beard="short", nose="ball", nose_k=1.12, eye_shape="oval", eye_k=0.9,
                   pupil_k=0.9, lid=0.36, low_lid=0.0, marks=("crow",), mouth="grim", tone="tan")
BUILD = "lean"
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#EBC4A0", "#5A3F2C")
LEATHER = "#7A6352"
DARK_LEATHER = "#584839"
HOSE = "#6B7682"
SLEEVE = "#6A6152"
FELT = "#6E6450"
BEARD = "#6A5040"
BOOT = "#4F433B"
WOOD = "#B89C78"
GRIP = "#8E2A4A"
STRING = "#EDE6D6"
PARCH = "#E8DFC8"
STEEL = "#A7B0BB"
GOLD = "#D4A437"

# the detail standard (art round W2): the tabard per fess (its lower half team-dark) under a whole bear paw, pleats
# down its skirt, the great bow in two woods (a yew self bow's pale sapwood back)
BOW_BACK = "#C4AC86"      # under the Longbowman's: the great bow is long and a paler back over-lights him
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = dict(MW.RIM_SOLDIER, lift=0.42)   # the pale bow and feather already light him (highlight share 0.10)
MATERIAL_KINDS = MW.kinds({SKIN: "skin", HAIR: "fur", LEATHER: "leather", DARK_LEATHER: "leather", HOSE: "cloth",
                           SLEEVE: "cloth", FELT: "cloth", BEARD: "fur", BOOT: "leather", WOOD: "wood",
                           BOW_BACK: "wood", GRIP: "leather", STRING: "cloth", PARCH: "cloth", STEEL: "iron",
                           GOLD: "gold", "team": "cloth"})

HL = (0.0, B.ARM_Y["r"] - 1.5, B.HAND_Z)   # bow hand (near side, so bow and arrow read)
BOW_HALF = 40.0                       # grip to tip
BOW_BEND = 7.0                        # tips sit this far behind the grip (toward the archer)
DRAWS = (0.0, 11.0, 20.0, -3.6, 2.6)   # string draw beyond the tips (rest, half, full, twang fwd, twang back)
ARROW = 38.0
AZ, AY = 4.5, 4.5   # the arrow rides above the fist and in front of the bow arm
SHOULDER_L = (0.0, B.SHOULDER_Z)
SHOULDER_R = (0.0, B.SHOULDER_Z)


def _bow_x(z):
    return -BOW_BEND * (z / BOW_HALF) ** 2


def _hat(rig, joint):
    g = Geo().blob((1.0, 0.0, 57.6), (10.6, 10.4, 8.6), p=2.2)
    g.clip((0, 0, 55.0), (0, 0, -1))
    rig.part(joint, g, team=True)
    g = Geo().lathe([(0, -0.8), (17.0, -0.8), (18.0, 0.2), (17.0, 1.0), (0, 1.0)], (2.0, 0.0, 55.4),
                    segs=28, squash=(1.0, 0.86), rot=(0, -8, 0))
    rig.part(joint, g, FELT)
    g = Geo().lathe([(10.4, 0), (10.8, 0.4), (10.8, 2.0), (10.4, 2.4)], (1.0, 0.0, 55.4), segs=28)
    rig.part(joint, g, DARK_LEATHER, outline=0.5)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    K.legs_v3(rig, HOSE, BOOT, cuff=DARK_LEATHER)

    # quiver on the back (drawn first so the body covers its lower end)
    g = Geo().capsule((-9.5, 5.0, 26.0), (-13.0, 5.0, 44.0), 3.2, 3.6)
    rig.part("torso", g, DARK_LEATHER)
    g = Geo()
    for dx, dy, dz in ((0, -1.2, 0.0), (-2.8, 1.0, -0.8), (2.4, 1.2, -0.6), (-1.0, 0.0, 1.2)):
        g.slab([(-14.6 + dx, 45.5 + dz), (-12.0 + dx, 46.5 + dz), (-12.6 + dx, 52.5 + dz), (-15.4 + dx, 51.5 + dz)],
               5.0 + dy, 1.4, rot=(0, -12, 0), origin=(-14.0, 5.0, 46.0))
    rig.part("torso", g, PARCH, outline=0.8)
    g = Geo()
    for dx, dy in ((0, -1.2), (-2.8, 1.0), (2.4, 1.2)):
        g.capsule((-13.8 + dx, 5.0 + dy, 44.0), (-14.4 + dx, 5.0 + dy, 46.2), 0.7)
    rig.part("torso", g, WOOD, outline=0)
    g = Geo()   # two leather bands round the quiver
    for z in (27.0, 38.0):
        t = (z - 22.0) / 22.0
        g.lathe([(4.2, 0), (4.5, 0.4), (4.5, 1.6), (4.2, 2.0)], (-9.5 - 4.0 * t, 5.0, z), (-9.5 - 4.0 * t - 0.36, 5.0, z + 2.0), segs=14)
    rig.part("torso", g, LEATHER, outline=0.5)

    # torso: team tunic, leather jerkin, belt
    g = Geo().blob((0, 0, 27.0), (10.2, 9.4, 11.6), p=2.3, taper=(1.12, 0.92))
    rig.part("torso", g, team=True)
    rig.secondary("hem", "hips", (0.5, 0, 17.5), (0.5, 0, 9.0), max_deg=12, gain=1.0)
    rig.rest_offset["hem"] = (0, 0, K.V3_LIFT + 0.6)
    g = Geo().blob((0.6, 0, 14.8), (11.4, 10.4, 4.8), p=2.7, taper=(1.12, 1.0))
    hface = F.Face(rig, "hem", [g])
    rig.part("hem", g, team=True)
    MW.folds(rig, "hem", hface, [[(x, 15.8), (x + 0.5, 10.6)] for x in (-8.0, -4.0, 0.0, 4.0, 8.0)], w=1.3)
    g = Geo().blob((0.4, 0, 28.5), (10.8, 9.9, 8.4), p=2.8, taper=(1.02, 0.94))
    g.clip((0, 0, 36.0), (0, 0, 1))
    tface = F.Face(rig, "torso", [g])
    rig.part("torso", g, team=True)
    # W2: the tabard per fess (its lower half team-dark), the paw whole over both halves
    MW.panel(rig, "torso", tface, [(-10.2, 27.0), (10.0, 27.0), (10.4, 22.4), (-10.4, 22.4)], depth=0.2)
    g = MW.paw(tface, Geo(), (4.0, 28.0), s=1.0)
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    g = Geo().blob((0.4, 0, 20.4), (11.4, 10.4, 1.8), p=3.2)
    rig.part("torso", g, DARK_LEATHER)
    g = Geo().blob((11.3, -2.2, 20.4), (1.2, 2.0, 2.0), p=3.0)
    rig.part("torso", g, GOLD, finish="metal", outline=0.8)
    # quiver strap across the chest
    g = Geo().capsule((9.4, -3.0, 22.5), (4.0, -9.0, 35.5), 1.3)
    rig.part("torso", g, DARK_LEATHER, outline=0.8)

    # head (heads.py): the weathered countryman under a broad-brimmed felt hat with a long feather
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=BEARD, c=(2, 0, 48.2), r=(11.0, 10.4, 11.2), cx=11.8, cz=48.4,
           nose=(13.6, -0.6, 45.8), eye_r=(3.7, 3.4, 4.3), mouth_x=12.6, mouth_dz=-6.8, mouth_w=5.0, capped=True)
    rig.joint("hat", "head", (1.0, 0, 56.0))
    _hat(rig, "hat")
    rig.secondary("feather", "hat", (-4.0, 6.0, 60.0), (-20.0, 6.0, 64.0), max_deg=16, gain=1.2)
    g = Geo().blob((-12.0, 6.6, 62.0), (10.0, 1.0, 2.4), p=2.0, rot=(0, 18, 0))
    rig.part("feather", g, PARCH, outline=0.8)
    rig.joint("hat_loose", "root", (1.0, 0, 56.0), hidden=True)
    _hat(rig, "hat_loose")
    # the sheaf of arrows stuck in the ground in front (shown while he shoots)
    rig.joint("sheaf", "root", (16.0, -6.0, 0.0), hidden=True)
    g = Geo()
    for dx, dy, a in ((0.0, 0.0, 8.0), (2.4, 1.6, -6.0), (-2.0, 2.4, 14.0)):
        t = math.radians(a)
        x0, x1 = 16.0 + dx, 16.0 + dx + 22.0 * math.sin(t)
        g.capsule((x0, -6.0 + dy, -1.0), (x1, -6.0 + dy, 22.0 * math.cos(t)), 0.9)
    rig.part("sheaf", g, WOOD, outline=0.5)
    g = Geo()
    for dx, dy, a in ((0.0, 0.0, 8.0), (2.4, 1.6, -6.0), (-2.0, 2.4, 14.0)):
        t = math.radians(a)
        x1, z1 = 16.0 + dx + 20.0 * math.sin(t), 20.0 * math.cos(t)
        g.slab([(x1 - 1.5, z1 - 2.0), (x1 + 1.5, z1 - 2.0), (x1 + 1.2, z1 + 3.0), (x1 - 1.2, z1 + 3.0)], -6.6 + dy, 0.8)
    rig.part("sheaf", g, PARCH, outline=0.5)

    # arms: green linen sleeves, leather bracer on the bow arm, bare hands
    B.arm_parts(rig, "r", None, hand=SKIN, team_sleeve=True, cuff=LEATHER, glove_finish="matte")
    B.arm_parts(rig, "l", None, hand=SKIN, team_sleeve=True, cuff=LEATHER)

    # the longbow in the far hand, modelled upright (rest direction 90): a D-shaped stave
    hx, hy, hz = HL
    g = Geo()
    n = 10
    for i in range(n):
        z0 = -BOW_HALF + 2 * BOW_HALF * i / n
        z1 = -BOW_HALF + 2 * BOW_HALF * (i + 1) / n
        r0 = 0.9 + 1.4 * (1 - abs(z0) / BOW_HALF)
        r1 = 0.9 + 1.4 * (1 - abs(z1) / BOW_HALF)
        g.capsule((hx + _bow_x(z0), hy, hz + z0), (hx + _bow_x(z1), hy, hz + z1), r0, r1, segs=10, rings=2)
    bow_face = F.Face(rig, "hand_r", [g])
    rig.part("hand_r", g, WOOD)
    # W2: a yew self bow in two woods: the pale sapwood back (the side toward the foe) along each limb
    g = Geo()
    for i in range(1, n - 1):
        z0 = -BOW_HALF + 2 * BOW_HALF * i / n
        z1 = -BOW_HALF + 2 * BOW_HALF * (i + 1) / n
        r = 0.9 + 1.4 * (1 - abs(z0 + z1) / (2 * BOW_HALF))
        p0 = K.scr(bow_face, (hx + _bow_x(z0) + 0.5 * r, hy, hz + z0))
        p1 = K.scr(bow_face, (hx + _bow_x(z1) + 0.5 * r, hy, hz + z1))
        m = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
        bow_face.stroke(g, bow_face.hit(*m), [(p0[0] - m[0], p0[1] - m[1]), (p1[0] - m[0], p1[1] - m[1])],
                        0.8 * r, 0.3)
    rig.part("hand_r", g, BOW_BACK, outline=0, highlight=False)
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
    H.pin_head(rig, (2.61, 47.1))   # the head tracker stays where the shipped head put it
    _damage_spots(rig)
    _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of his bow arm, the bear paw on the crown of his hat and the mantling from its back brim."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour", team=True)
    rig.mark_spot("crest", "hat", (5.0, -2.0, 67.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "hat", -9.0, 58.0, 22.0, 10, "mantling", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the tabard (the largest team
    field the bow arm leaves clear), the felt hat's crown, a strip torn from the skirt."""
    rig.damage_spot_at("tabard", "torso", -4.0, 28.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("hat", "hat", -3.0, 61.0, 6.0, "cloth", team=True)
    rig.damage_spot_at("skirt", "hem", 0.0, 15.0, 8.0, "cloth", kind="strip", team=True)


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
    # item 57 C4 (moves.idle_v3): on the first breath he lifts the spare arrow to his eye and squints down the shaft
    # (keys 1-2), lowers it (3); on the second he tests the great bow's string with a thumb (key 4: a tug, the bow
    # hand checks the bow) and lets it go (5)
    look = [0.0, 0.7, 1.0, 0.35, 0.0, 0.0][f]
    tug = [0.0, 0.0, 0.0, 0.0, 1.0, 0.3][f]

    def extra(ctx):
        return merge(B.arm("l", -78 + 88 * look + 30 * tug, -62 + 150 * look + 40 * tug), {
            "arm_r": {"r": 2 * ctx["lag"] - 4 * tug}, "hand_r": {"r": -3 * ctx["lag"] + 5 * tug},
            "head": {"r": -4 * look - 3 * tug}, "arrow_hand": {"r": 70 * look},
            "brow": {"z": -0.6 * look + 0.5 * tug}, "feather": {"r": 4 * ctx["sh"]}}, strings(4 if f == 5 else 0))
    base = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l")}
    return M.idle_v3(f, merge(base, spare(), {"sheaf": {"show": True}}), extra=extra, blink=0,
                     face_blink=F.expr("blink"))


# -- walk v3: G1 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s), 8 x 77 ms -------------
SPEED = 75.0
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED)
# walk carry: the bow low in the bow hand, tipped forward (not the guard), the spare arrow in
# the pumping draw hand
CARRY = merge(bow(-76, -40, 128), spare(r=-20), {"torso": {"r": -2}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])
        return merge(bow(-76 + 10 * c, -40 + 8 * c, 128 + 5 * lag), {"feather": {"r": 5 * lag}, "hem": {"r": 4 * lag}})
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0,
                     arms={"l": K.ArmChain("l")}, arm=34.0, elbow=(50.0, 85.0), extra=extra,
                     report=report)


# attack: 799 ms, the release (impact) at 433 ms (impactAt 0.5419, the Longbowman's timing). 10 unique
# frames played in 10 steps: pluck nock+raise half FULL(held) quiver | RELEASE twang twang lower reload.
# The sim wind-up (1,300 ms) is 3x the authored pre-impact time, so the hold loops with the quiver frame.
ATTACK_MS = [55, 60, 70, 160, 88, 60, 55, 55, 80, 116]
ATTACK_SEQ = [0, 1, 2, 3, 9, 4, 5, 6, 7, 8]
ATTACK_IMPACT = 4
AIM = 40.0   # the high arc is aimed this far above level


def _attack_pose(f, aim=AIM, kneel=None):
    AIM = aim
    q = f == 9           # the hold-loop partner: the full draw with a strain quiver
    g = 3 if q else f
    lean = [6, 7, 11, 15, 12, 8, 4, 0, -2][g]
    body = merge({
        "torso": {"r": lean + (1.5 if q else 0.0),
                  "rz": [8, DRAW_TWIST - 6, DRAW_TWIST, DRAW_TWIST, DRAW_TWIST, 26, 20, 12, 4][g]},
        "head": {"r": [-10, 4, 8, 12, 8, 4, 2, 0, 0][g], "rz": [-6, -22, -24, -24, -24, -20, -14, -8, -3][g]},
        "thigh_r": {"r": [6, 8, 12, 18, 18, 14, 10, 6, 2][g]}, "shin_r": {"r": [-8, -2, -4, -6, -6, -4, -2, 0, 0][g]},
        "thigh_l": {"r": [-6, -8, -12, -18, -18, -14, -10, -6, -2][g]},
    }, M.body_about((0, 0, 22), x=[1.5, 0.5, -0.5, -2.5 - (0.4 if q else 0), 1.5, 1.0, 0.5, 0.0, 0.0][g],
                    z=[-3.5, 0, 0, 0, 0, 0, 0, 0, 0][g],
                    q=[-0.06, 0.0, -0.03, -0.07, 0.07, 0.03, -0.02, 0.0, 0.0][g]))
    sheaf = {"sheaf": {"show": True}}
    if f == 0:   # bends down and plucks an arrow from the sheaf in the ground
        pose = merge(bow(-40, -10, 60), B.arm("l", -40, -60), spare(r=150), body, strings(0), sheaf,
                     {"torso": {"r": -26}})
        pose = merge(pose, F.expr("o"))
    elif g in (1, 2, 3):
        k = g - 1
        w = [AIM * 0.5 + 92, AIM + 91, AIM + 90][k]
        a = [-18 + AIM * 0.5, -16 + AIM, -14 + AIM][k]
        pose = merge(draw_to(a, a + 8, w + (1.5 if q else 0), k, extra=(-0.6, 0.4) if q else (0.0, 0.0)), body, sheaf)
        pose["arrow"] = {"show": True, "x": DRAWS[2] - DRAWS[k]}
        pose = merge(pose, F.expr("squeeze" if q else "grit"), {"brow": {"z": -1.1 if q else -0.9}})
    elif f == 4:   # RELEASE: the big string snaps forward, the great bow kicks, the hand flies back
        a = -8 + AIM
        pose = merge(bow(a, a + 12, AIM + 84), B.arm("l", 168, 150), body, strings(3), sheaf,
                     {"arm_r": {"x": REACH}})
        pose = merge(pose, F.expr("yell"))
    elif f in (5, 6):
        k = 4 if f == 5 else 3
        a = [-10, -14][f - 5] + AIM * [0.85, 0.7][f - 5]
        pose = merge(bow(a, a + 10, 84 + AIM * [0.6, 0.4][f - 5]),
                     B.arm("l", [175, -170][f - 5], [150, 140][f - 5]), body, strings(k), sheaf,
                     {"arm_r": {"x": REACH * 0.7}})
        pose = merge(pose, F.expr("o"))
    elif f == 7:   # lowers the great bow
        pose = merge(bow(-30, -6, 62), B.arm("l", -60, -30), body, strings(0), sheaf)
    else:          # reaches down toward the sheaf for the next arrow
        pose = merge(bow(-42, -10, 50), B.arm("l", -50, -40), spare(r=60), body, strings(0), sheaf)
    if kneel:
        pose = merge(pose, _kneel(kneel))
    return pose


def _kneel(t):
    """Down on the far knee, the near foot planted forward (t 0..1)."""
    return merge({
        "thigh_r": {"r": 88 * t}, "shin_r": {"r": -92 * t}, "foot_r": {"r": 4 * t},
        "thigh_l": {"r": -4 * t}, "shin_l": {"r": -96 * t}, "foot_l": {"r": -30 * t},
        "torso": {"r": -10 * t},
    }, M.body_about((0, 0, 22), z=-10.5 * t))


def _ov():
    return {
        4: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 18.0),
             "radii_lu": (7.0, 12.0), "a0": -50.0, "a1": 70.0, "color": "#FFF4D6"},
            {"kind": "burst", "joint": "hand_r", "point": (HL[0] + 6.0, HL[1], HL[2] + 4.0),
             "r0_lu": 5.0, "r1_lu": 10.0, "n": 4, "a0": -40.0, "arc": 80.0}],
        5: [{"kind": "rings", "joint": "hand_r", "point": (HL[0] + 2.0, HL[1], HL[2] + 18.0),
             "radii_lu": (10.0,), "a0": -40.0, "a1": 60.0, "color": "#FFF4D6"}],
    }


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(10)], ATTACK_MS, impact=ATTACK_IMPACT,
                  sequence=ATTACK_SEQ, overlays=_ov(), extra={"holdStep": 3, "holdLoop": [3, 4]})


# -- attack B: kneel and loose on a lower arc --------------------------------------------------------
AIM_B = 22.0
B_KNEEL = [0.0, 0.85, 1.0, 1.0, 1.0, 1.0, 1.0, 0.45, 0.0, 1.0]


def _b_pose(f):
    if f in (0, 8):
        return _attack_pose(f)
    return _attack_pose(f, aim=AIM_B, kneel=B_KNEEL[f])


def _attack_b():
    ov = _ov()
    ov[1] = [{"kind": "dust", "ground": (-8.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 92, "spread": 0.7}]
    reuse = {0: ("attack", 0), 8: ("attack", 8)}
    return M.clip("attack_b", [_b_pose(f) for f in range(10)], ATTACK_MS, impact=ATTACK_IMPACT,
                  sequence=ATTACK_SEQ, overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 light: knocked back and down, the hat brim flips up, the great bow rocks in his hand
    def recoil(a):
        # the arms are his own (arms=False): the spare-arrow hand flies back, clear of the string, so the recoil
        # never reads as a draw
        return {"arm_r": {"r": 16 * a}, "hand_r": {"r": 12 * a}, "arm_l": {"r": -14 * a}, "fore_l": {"r": -10 * a},
                "hat": {"r": 10 * a}, "feather": {"r": -12 * a}}
    return K2.hit_v2(k, merge(STANCE, spare()), extra=recoil, arms=False, face_hurt=F.expr("squeeze", "grit"))


# die (C1, C10): deaths_v3 "d3.sag", the archer who leans on his great bow: the knees go and he slides down it onto his
# seat, the bow still upright in his fist, bounces, then folds forward over his knees and the bow tips over ahead;
# the hat slips down over his eyes
DIE_NAME = "d3.sag"
DIE_CZ = 28.0
#          struck slide  slide  sat   bounce fold  down  still
D_BOW_A = [-45.0, -45.0, -45.0, -45.0, -45.0, -45.0, -45.0, -45.0]   # the bow arm's swing (body space)
D_BOW_W = [48.0, 42.0, 34.0, 26.0, 28.0, 24.0, 38.0, 42.0]       # the bow hand: the bow upright, then tipping ahead


def _die(k):
    def extra(kk, ctx):
        return merge(bow(D_BOW_A[kk], -12.0, D_BOW_W[kk]), spare(show=kk < 3), {
            "hat": {"r": -14.0 if kk >= 5 else 6 * ctx["flail"], "z": -2.0 if kk >= 5 else 0.0},
            "feather": {"r": 20 * ctx["flail"]}, "hem": {"r": -8 * ctx["sit"]}})
    base = {j: v for j, v in STANCE.items() if j not in ("arm_r", "fore_r", "hand_r")}
    return D3.biped(k, DIE_NAME, base, HEIGHT_LU, extra=extra, center_z=DIE_CZ, skip=("arm_r", "fore_r"),
                    face=lambda kk, c: (F.expr("squeeze", "yell") if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 1.8}}) if kk < c else
                                        F.expr("x", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {3: [M.ground_dust(land, size_lu=7.5, seed=97, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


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
