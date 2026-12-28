"""Alchemist: Medieval Age epic caster (CONTENT_PLAN 5.3). Vials (proj.vial); every 9 s a flask bursts, ~64 lu.

Look (A11, PLAN.md; Track FACES): a hunched, wiry old alchemist, a woman with her grey hair in a top knot, bushy brows and big brass-
rimmed goggles pushed up on her forehead, in a team robe with a shortened, singed hem and a parchment
star patch, a leather apron with a row of corked vials (alchemical green and violet, never in the
team hue bands), a satchel and soft shoes. She holds a small green vial in the near hand; a big round
flask hangs at her belt for the special.

"A viewer expects her to toss bubbling potions, and to shuffle along with bottles clinking."

Animation (ANIM_SPEC G2 robed waddle, appendix B for a thrower: underhand toss, overhand hurl):
  idle      moves.idle_v3 (item 57 C4): swirls the vial and peers at it through the goggles; on the second breath
            the brew fizzes over and she raises it to the light, brows up, then lowers it again
  walk      walk v3 brisk waddle at ground speed (card 60 x 1.25 = 75 lu/s): hunched, the robe hem
            kicking, the apron vials jiggling a frame late
  attack    UNDERHAND TOSS: swings the vial back low (the held extreme; a hold loop with a swirl while
            the sim wind-up lasts), then flips it underhand in a lob (the vial leaves `muzzle`)
  attack_b  OVERHAND HURL: uncorks and rears back with the vial high behind her head, then hurls it
            over the top with a green fizz
  hit       moves.hit_v2 medium (C3, her own arms kept in): knocked back, the goggles drop onto her eyes
  die       deaths_v3 "d1.blast" (C10): her own vial goes off in her hand, she is popped up, lands on her seat in
            a puff of green smoke and keels over onto her back, spiral eyes

Detail standard (art round W2, Track MEDIEVAL): the robe in two tones (a team-dark yoke over the shoulders and
pleats round the bell skirt), the apron's stitched border, the beard in two greys (darker locks under the lighter
mass), a polished rim on the goggles. Damage spots: the robe's back (r 7.5), a sleeve, the apron, a strip torn from
the singed hem. Aimed (queue item 44): both throws up about 45 and 70 degrees at flyers in the extras sheet
(kit_bronze_detail.aimed_hand: a vial has no measured axis, so the turn is solved on the throwing forearm at the
release), the vial lobbed up at the target, the old man leaning back after it, her eyes on it.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import biped_v2 as K2
from ageborn_art import colors as C
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW
from units import stone_w1 as W1

SLUG = "alchemist"
GAIT_NAME = "biped"
NAME = "Alchemist"
HEIGHT_LU = 64
CANVAS = (280, 256)
FEET = (116, 224)
ANCHORS = {"head": (2, 62), "hitCenter": (0, 30), "muzzle": (20, 44)}
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval elder as a mad old scholar, a woman (owner item 55: a few women per
# age, on cards whose text uses no pronoun): her grey hair in a knot on the back of her crown tied with a dark plum
# ribbon (the violet family of her vials, dark so it reads on grey hair), a big hooked nose, wild bushy brows over wide
# manic eyes with tiny pupils, a grin, crow's feet, deep-skinned (REVIEW job 8 item 2: the age's hooked noses and bushy
# brows were all light); a lean build
# (the ribbon is not a team part: a team ribbon at head height made every team-layer frame tall enough to repack her
# HD sheet 1.105 x)
HEAD_TYPE = H.card("medieval", "elder", beard=None, hair="knot", hair_tie="#5C4466", eyes="wide", lid=0.0, pupil_k=0.6,
                   brow="bushy", brow_w=1.4, mouth="grin", nose_k=1.0, lash=True, marks=("crow", "fold"),
                   tone="deep")
BUILD = "lean"
SKIN, BEARD = H.head_colors(HEAD_TYPE, "#E6BE9A", "#C9C6C0")
LEATHER = "#6B5647"
LEATHER_DK = "#4E3F33"
SHOE = "#5A4A3D"
BRASS = "#B8A784"
LENS = "#CFE6DA"
GREEN = "#7BD88F"
GREEN_DK = "#4E9A62"
VIOLET = "#9C86C9"
PARCH = "#E8DFC8"
GLASS = "#DDE8E2"
BEARD_DK = "#A39F98"      # the beard's darker locks (two greys)
BRASS_HI = "#DCCFB0"      # the goggles' polished rims
SINGE = "#5A5560"
RIBBON = HEAD_TYPE["hair_tie"]   # (Track FACES) the knot's ribbon, a dark plum of the vials' violet family

# the detail standard (art round W2): the soldier's lifts; cloth, leather, glass and brass apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", BEARD: "fur", BEARD_DK: "fur", LEATHER: "leather", LEATHER_DK: "leather",
                           SHOE: "leather", "#6A6E5E": "cloth", BRASS: "bronze", BRASS_HI: "bronze", LENS: "glass",
                           GREEN: "glass", GREEN_DK: "glass", VIOLET: "glass", PARCH: "cloth", GLASS: "glass",
                           RIBBON: "cloth",
                           SINGE: "cloth", "team": "cloth"})

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)
VIAL = (HR[0] + 1.0, HR[1] - 2.0, HR[2] + 4.0)
RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig, head=(1, 0, 37))
    for s in ("r", "l"):
        y = B.LEG_Y * B.SIDE_Y[s]
        k = 1.0 if s == "r" else 0.8
        g = Geo().capsule((0, y, K.V3_THIGH_Z), (0.5, y, K.V3_KNEE_Z), 4.2, 3.6)
        rig.part(f"thigh_{s}", g, team=True)
        g = Geo().capsule((0.5, y, K.V3_KNEE_Z), (1.0, y, K.V3_ANKLE_Z + 0.4), 3.0, 2.8)
        rig.part(f"shin_{s}", g, C.scale("#6A6E5E", k))
        g = Geo().blob((2.8, y, 2.4), (4.6, 4.2, 2.4), p=2.6, taper=(1.02, 0.86))
        rig.part(f"foot_{s}", g, C.scale(SHOE, k))
    rig.track("_foot", "foot_r", (2.6, -B.LEG_Y, 0.0))
    rig.track("_foot_l", "foot_l", (2.6, B.LEG_Y, 0.0))

    # the robe: a hunched team body, a leather apron with vials, a bell skirt with a singed hem
    body = Geo().blob((0.5, 0, 27.5), (11.4, 10.6, 12.0), p=2.2, taper=(1.1, 0.9))
    bface = F.Face(rig, "torso", [body])
    rig.part("torso", body, team=True)
    # W2: a team-dark yoke over the shoulders and the back (the robe in two tones)
    MW.panel(rig, "torso", bface, [(-10.6, 37.0), (6.0, 37.0), (4.6, 33.4), (-10.2, 33.4)], depth=0.25)
    g = Geo()
    c = bface.hit(-2.0, 31.0)
    bface.decal(g, c, [(0.0, 3.0), (0.9, 0.9), (3.0, 0.6), (1.2, -0.6), (1.8, -3.0), (0.0, -1.4), (-1.8, -3.0),
                       (-1.2, -0.6), (-3.0, 0.6), (-0.9, 0.9)], 0.4)
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    g = Geo().blob((4.6, 0, 22.0), (9.6, 9.6, 9.6), p=2.8)
    g.clip((4.0, 0, 0), (-1, 0, 0))
    g.clip((0, 0, 30.0), (0, 0, 1))
    aface = F.Face(rig, "torso", [g])
    rig.part("torso", g, LEATHER)
    MW.seam(rig, "torso", aface, [(5.4, 29.2), (5.2, 14.8)], fill=LEATHER_DK, w=0.9)    # W2: the apron's border
    rig.secondary("vials", "torso", (11.0, 0, 25.0), (11.0, 0, 19.0), max_deg=14, gain=1.3)
    for i, (y, col) in enumerate(((-6.0, GREEN), (-2.0, VIOLET), (2.0, GREEN), (6.0, VIOLET))):
        g = Geo().capsule((12.6, y, 21.0), (12.8, y, 25.0), 1.5, 1.2)
        rig.part("vials", g, col, finish="gloss", outline=0.5)
        g = Geo().capsule((12.8, y, 25.0), (12.9, y, 26.4), 0.9)
        rig.part("vials", g, LEATHER_DK, outline=0.3)
    rig.secondary("skirt", "hips", (0.8, 0, 17.0), (0.0, 0, 8.0), max_deg=14, gain=1.1)
    rig.rest_offset["skirt"] = (0, 0, K.V3_LIFT)
    g = Geo().lathe([(0, 9.4), (12.4, 9.6), (13.0, 11.0), (11.8, 14.0), (10.6, 18.0), (0, 18.5)],
                    (1.0, 0, 0), segs=24, squash=(1.0, 0.9))
    kface = F.Face(rig, "skirt", [g])
    rig.part("skirt", g, team=True)
    # W2: pleats round the bell skirt, team-dark, flaring to the singed hem
    MW.folds(rig, "skirt", kface, [[(x, 17.0), (1.0 + (x - 1.0) * 1.2, 11.4)] for x in (-7.4, -3.2, 1.0, 5.2, 9.0)],
             w=1.2)
    g = Geo()
    for k in range(7):   # singed hem notches
        t = math.radians(-150 + 40 * k)
        g.blob((1.0 + 12.6 * math.cos(t), 11.6 * math.sin(t), 9.8), (2.0, 2.0, 1.2), p=2.0)
    rig.part("skirt", g, SINGE, outline=0.3)
    g = Geo().lathe([(11.8, -1.2), (12.6, 0), (11.8, 1.2)], (1.0, 0, 20.6), segs=24, squash=(1.0, 0.9))
    rig.part("torso", g, LEATHER_DK, outline=0.6)
    # the big flask at her belt
    g = Geo().sphere((-4.0, -11.8, 16.0), 4.0, cuts=3)
    rig.part("torso", g, GLASS, finish="gloss", outline=0.6)
    g = Geo().blob((-4.0, -12.2, 15.0), (3.0, 1.8, 2.6), p=2.0)
    rig.part("torso", g, GREEN, finish="gloss", outline=0)
    g = Geo().capsule((-4.0, -11.8, 19.6), (-4.0, -11.8, 22.0), 1.3)
    rig.part("torso", g, LEATHER_DK, outline=0.4)

    # head (heads.py): the elder as a mad old scholar, a woman: her grey hair in a top knot, wild brows over wide manic eyes,
    # goggles pushed up on her forehead
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=BEARD, c=(2, 0, 48.0), r=(11.2, 10.6, 11.6), cx=12.2, cz=48.6,
           nose=(14.2, -0.6, 45.2), eye_r=(3.6, 3.3, 4.2), mouth_x=12.6, mouth_dz=-7.4, capped=False)
    rig.secondary("beardtip", "head", (11.0, 0, 32.0), (12.0, 0, 26.0), max_deg=12, gain=1.2)   # no parts (poses drive it)
    # (Track FACES) the bald professor's fluffy ring of hair round the back, only for a head with no hair of its own:
    # as a woman her grey hair is in the kit's knot, which reads off the silhouette where the ring widened it. Data
    # only either way (the owner may veto the women): hair=None, beard="long", lash=False and hair_tie=None in
    # HEAD_TYPE give back the bearded old man with his ring
    if HEAD_TYPE["hair"] in (None, "bald"):
        g = Geo()
        for k in range(7):   # fluffy ring of hair round the back
            t = math.radians(110 + 140 * k / 6)
            g.blob((2.0 + 11.0 * math.cos(t), 10.6 * math.sin(t), 48.0), (3.6, 3.6, 4.2), p=2.1)
        rig.part("head", g, BEARD, finish="hair")
    rig.joint("goggles", "head", (8.0, 0, 55.0))
    g = Geo()
    for y in (-4.6, 4.4):
        g.lathe([(2.8, -1.0), (3.4, 0.0), (2.8, 1.0)], (10.6, y, 55.4), (11.6, y, 55.8), segs=16)
    rig.part("goggles", g, BRASS, finish="metal", outline=0.6)
    g = Geo()   # W2: the rims' polished outer edge
    for y in (-4.6, 4.4):
        g.lathe([(3.1, -0.35), (3.6, 0.0), (3.1, 0.35)], (11.3, y, 55.6), (12.3, y, 56.0), segs=16)
    rig.part("goggles", g, BRASS_HI, finish="metal", outline=0)
    g = Geo()
    for y in (-4.6, 4.4):
        g.blob((11.2, y, 55.6), (1.2, 2.6, 2.6), p=2.0)
    rig.part("goggles", g, LENS, finish="gloss", outline=0)
    g = Geo().lathe([(11.6, -0.8), (12.0, 0.0), (11.6, 0.8)], (1.0, 0, 55.0), segs=24, rot=(0, 12, 0))
    rig.part("goggles", g, LEATHER_DK, outline=0.3)

    for s in ("r", "l"):
        B.arm_parts(rig, s, None, hand=SKIN, team_sleeve=True, r0=4.6, r1=4.2)
        y = B.ARM_Y[s]
        g = Geo().blob((0, y, B.HAND_Z + 3.4), (5.0, 5.0, 2.2), p=2.4)   # wide cuffs
        rig.part(f"fore_{s}", g, team=True, outline=0.6)

    # the vial in the near hand (its own joint: hidden right after the throw)
    rig.joint("vial", "hand_r", HR)
    vx, vy, vz = VIAL
    g = Geo().blob((vx, vy, vz), (2.2, 2.2, 2.8), p=2.0)
    rig.part("vial", g, GREEN, finish="gloss", outline=0.6)
    g = Geo().capsule((vx, vy, vz + 2.4), (vx, vy, vz + 4.6), 1.0)
    rig.part("vial", g, GLASS, finish="gloss", outline=0.4)
    g = Geo().capsule((vx, vy, vz + 4.4), (vx, vy, vz + 5.6), 1.2)
    rig.part("vial", g, LEATHER_DK, outline=0.3)
    rig.joint("fizz", "vial", (vx, vy, vz + 6.0), hidden=True)
    g = Geo()
    for dx, dz, r in ((0.0, 7.6, 1.6), (1.6, 10.2, 1.2), (-1.0, 12.0, 1.0)):
        g.sphere((vx + dx, vy - 0.6, vz + dz), r, cuts=2)
    rig.part("fizz", g, glow=GREEN, outline=0)
    rig.track("muzzle", "vial", VIAL)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.73, 42.41))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of her vial arm, the bear paw on her crown in front of the top knot, behind the goggles, and the
    mantling from the back of her hair."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour", team=True)
    rig.mark_spot("crest", "head", (3.0, -2.0, 62.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "head", -10.0, 56.0, 22.0, 10, "mantling", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the robe's back (its largest team
    field the arms leave clear, r 7.5), the near sleeve, the apron, a strip torn from the singed hem."""
    rig.damage_spot_at("robe", "torso", -7.5, 26.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("sleeve", "arm_r", -1.0, 31.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("apron", "torso", 8.5, 22.0, 5.0, "hide", fill=LEATHER)
    rig.damage_spot_at("hem", "skirt", -3.0, 12.0, 8.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def thrower(a, f, w=90.0):
    return B.arm("r", a, f, w, w_rest=90.0)


STANCE = merge(thrower(-60, 10, 90), B.arm("l", -70, 20), {"torso": {"r": 8}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): swirls the vial at her chest through the first breath and peers at it through the
    # goggles; on the second the brew fizzes over (key 4: she raises it to the light, the brows up, the mouth round)
    # and lowers it again, pleased (key 5)
    look = [0.3, 0.7, 1.0, 0.8, 0.2, 0.6][f]
    out = [0.0, 0.0, 0.0, 0.2, 1.0, 0.3][f]
    swirl = [0.0, 1.0, 0.0, -1.0, 0.0, 0.6][f]

    def extra(ctx):
        return merge(thrower(-60 + 40 * look + 70 * out, 10 + 70 * look - 80 * out, 90 + 22 * swirl),
                     {"head": {"r": 4 * look - 5 * out}, "fizz": {"show": f in (2, 4)},
                      "vials": {"r": 3 * ctx["lag"]}, "brow": {"z": 0.6 * look + 1.0 * out},
                      "beardtip": {"r": 3 * ctx["sh"]}, "skirt": {"r": 2 * ctx["sh"]}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")}
    pose = M.idle_v3(f, base, chest=0.04, extra=extra, blink=1, face_blink=F.expr("blink"))
    if f == 4:
        pose = merge(pose, F.expr("o"))
    return pose


SPEED = 75.0
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=560, stance=0.44, lift=6.0, kick=2.0, toe_off=20.0, early_lift=1.4)
WADDLE_BOB = [-3.2, -3.8, 0.0, 1.4]


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"vials": {"r": 8 * lag}, "skirt": {"r": 5 * lag}, "beardtip": {"r": 5 * lag},
                "torso": {"rx": 5 * math.sin(ctx["p"])}, "body": {"rx": 3 * math.sin(ctx["p"])}}
    return M.walk_v3(RIG, f, STANCE, GAIT, legs=LEGS, bob=WADDLE_BOB, sq=M.BRISK_SQ, lean=-2.0, twist=5.0,
                     nod=3.0, sway=5.0, arms={"l": K.ArmChain("l")}, arm=26.0, elbow=(20.0, 50.0),
                     extra=extra, report=report)


# -- attack A: underhand toss (moves.SMALL_MELEE_MS; hold step 3 loops with the swirl step 2) ---------
#        read  dip  back HOLD swing swing LOB  over land reach settle
L_A = [-60, -90, -130, -150, -100, -50, 10, 30, -20, -50, -60]
L_F = [10, -60, -120, -150, -80, -20, 40, 60, -10, 0, 10]
L_W = [90, 40, -60, -100, -40, 20, 80, 110, 60, 80, 90]
T_R = [8, 10, 14, 16, 10, 4, -4, -2, 6, 8, 8]
B_X = [0.0, -1.0, -2.0, -3.0, -1.0, 2.0, 4.0, 4.5, 3.0, 1.0, 0.0]
B_Z = [0.0, -1.5, -0.8, -0.4, -1.0, 0.5, 3.0, 2.0, -1.2, -0.3, 0.0]
B_Q = [-0.03, -0.10, -0.04, -0.06, 0.02, 0.06, 0.12, 0.05, -0.12, 0.02, 0.0]

# aimed lobs at flyers (queue item 44; kit_bronze_detail.aimed_hand, a vial has no measured axis): a turn of `turn`
# degrees up swings the throwing arm higher through the release (the forearm points along the lob at the target),
# leans her back and tips her head and eyes up; the feet stay planted. The wind-up keeps the base frames; the swing
# rises into the aim and falls out of it in the follow-through.
AIM_LEAN = 0.15           # torso r per degree of turn (positive leans back)
AIM_ARM = (0.55, 0.85)    # upper arm and forearm: their share of the turn (world degrees); the vial takes it all
AIM_HEAD = 0.3            # head r per degree, on top of the lean
AIM_EYES = 0.010          # pupils z per degree
#        read dip  back HOLD swing swing LOB  over land reach settle
AIM_W = [0.0, 0.0, 0.0, 0.0, 0.3, 0.7, 1.0, 0.7, 0.3, 0.0, 0.0]
#          A    A   rear HOLD smear lead REL follow recoil A    A
AIM_W_B = [0.0, 0.0, 0.0, 0.0, 0.4, 0.8, 1.0, 0.6, 0.25, 0.0, 0.0]


def _aimed(pose, turn):
    """The eyes follow the aim."""
    if not turn:
        return pose
    return merge(pose, {"pupils": {"z": AIM_EYES * turn}})


def _attack_pose(f, turn=0.0):
    lean = AIM_LEAN * turn
    ka, kf = AIM_ARM
    pose = merge(thrower(L_A[f] + ka * turn - lean, L_F[f] + kf * turn - lean, L_W[f] + turn - lean),
                 B.arm("l", -40, 30), {
        "torso": {"r": T_R[f] + lean}, "head": {"r": [0, 2, 4, 6, 2, -2, -6, -4, 0, -2, 0][f] + AIM_HEAD * turn},
        "thigh_r": {"r": [0, -4, -8, -14, -8, 6, 16, 12, 8, 2, 0][f]},
        "thigh_l": {"r": [0, 4, 8, 10, 6, -6, -14, -10, -6, -2, 0][f]},
        "vial": {"hide": f in (7, 8)}, "fizz": {"show": f in (2, 3)},
        "vials": {"r": [0, 2, 4, 6, 0, -6, -10, -6, 0, 0, 0][f]},
    }, M.body_about((0, 0, 24), x=B_X[f], z=B_Z[f], q=B_Q[f]))
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.6}})
    elif f in (5, 6):
        pose = merge(pose, F.expr("o"))
    elif f in (7, 8):
        pose = merge(pose, F.expr("yell"))
    return _aimed(pose, turn)


SWING = {"kind": "arc", "joint": "hand_r", "inner": (HR[0], HR[1], HR[2]), "outer": VIAL, "color": "#BDEBC8",
         "taper": 0.1, "white": 0.3, "t0": 0.0, "t1": 0.95, "lines": 2}


def _attack_clip():
    ov = {4: [dict(SWING, **{"from": 3})], 5: [dict(SWING, **{"from": 4})],
          6: [{"kind": "burst", "joint": "hand_r", "point": VIAL, "r0_lu": 4.0, "r1_lu": 8.0, "n": 4,
               "a0": 20.0, "arc": 100.0, "color": "#BDEBC8"}]}
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, extra={"holdStep": 3, "holdLoop": [2, 3]})


# -- attack B: overhand hurl ------------------------------------------------------------------------------
OB_A = [96, 128, 104, 76, 58, 10, -40]
OB_F = [150, 158, 92, 58, 44, -20, -40]
OB_W = [150, 170, 120, 80, 60, -10, -40]
OB_T = [4, 10, 2, -6, -12, -12, -2]
OB_X = [-1.0, -2.5, 1.0, 3.5, 5.0, 5.5, 3.0]
OB_Z = [0.6, 1.0, 1.2, 0.8, 0.0, -1.4, -0.6]
OB_Q = [0.03, 0.07, 0.04, 0.0, -0.10, -0.12, -0.02]


def _b_pose(i, turn=0.0):
    if i in (0, 1, 9, 10):
        return _attack_pose(i, turn)
    k = i - 2
    lean = AIM_LEAN * turn
    ka, kf = AIM_ARM
    pose = merge(thrower(OB_A[k] + ka * turn - lean, OB_F[k] + kf * turn - lean, OB_W[k] + turn - lean),
                 B.arm("l", -20, 40), {
        "torso": {"r": OB_T[k] + lean}, "head": {"r": -0.5 * OB_T[k] + AIM_HEAD * turn},
        "thigh_r": {"r": [-6, -14, 4, 14, 22, 20, 8][k]}, "thigh_l": {"r": [8, 12, 0, -8, -16, -14, -6][k]},
        "vial": {"hide": k >= 5}, "fizz": {"show": k in (0, 1, 2)},
    }, M.body_about((0, 0, 24), x=OB_X[k], z=OB_Z[k], q=OB_Q[k]))
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.6}})
    elif k in (2, 3):
        pose = merge(pose, F.expr("o"))
    elif k == 4:
        pose = merge(pose, F.expr("yell"))
    return _aimed(pose, turn)


def _attack_b():
    ov = {4: [dict(SWING, **{"from": 3})], 5: [dict(SWING, **{"from": 3})],
          6: [{"kind": "burst", "joint": "hand_r", "point": VIAL, "r0_lu": 4.0, "r1_lu": 9.0, "n": 5,
               "a0": -10.0, "arc": 100.0, "color": "#BDEBC8"}]}
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra={"holdStep": 3, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 medium: knocked back and down, the goggles drop onto her eyes, the apron vials jump
    def recoil(a):
        # her own arms, kept in (biped_v2's flung arms widened the sheet past the +2% budget)
        return {"arm_r": {"r": 12 * a}, "arm_l": {"r": 10 * a}, "fore_l": {"r": 8 * a}, "goggles": {"z": -5.0 * max(a, 0)}, "beardtip": {"r": -10 * a},
                "vials": {"r": -8 * a}, "skirt": {"r": -6 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, mass="medium", arms=False, face_hurt=F.expr("squeeze", "o"))


# die (C1, C10): deaths_v3 "d1.blast", her own vial goes off in her hand: a green flash, she is popped up off her feet
# with the limbs splayed, lands on her seat in a puff of green smoke, bounces and keels over onto her back
DIE_NAME = "d1.blast"
DIE_CZ, DIE_LIE = 24.0, 11.0


def _die(k):
    def extra(kk, ctx):
        # in the air she curls forward over her middle (the torso against the body's tilt), which keeps the tall hat
        # over her and the frame narrow
        curl = [0.0, 1.0, 1.0, 0.7, 0.0, 0.0, 0.0, 0.0][kk]
        return {"torso": {"r": -18 * curl}, "head": {"r": -8 * curl},
                "skirt": {"sz": 1.0 - 0.35 * ctx["sit"], "sx": 1.0 + 0.12 * ctx["sit"], "r": 10 * ctx["flail"]},
                "goggles": {"z": -5.0 if kk >= 1 else 0.0}, "beardtip": {"r": -24 * ctx["flail"]},
                "vials": {"r": 14 * ctx["flail"]}, "fizz": {"show": kk == 0}, "vial": {"hide": kk >= 1}}
    # the arms stay bent in to her chest (she shields herself from her own flash) instead of the path's splay,
    # which widened the sheet past its +2% budget
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=("arm_r", "fore_r", "arm_l", "fore_l"),
                    face=lambda kk, c: (F.expr("squeeze", "o") if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 1.8}}) if kk < c else
                                        F.expr("spiral", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    flash = {"kind": "burst", "joint": "hand_r", "point": VIAL, "r0_lu": 5.0, "r1_lu": 11.0, "n": 7, "a0": 0.0,
             "color": "#BDEBC8"}
    puff = {"kind": "dust", "ground": (land, 0.0), "size_lu": 9.5, "puffs": 4, "seed": 95, "spread": 1.3,
            "color": "#A9D9B4", "soft": True}    # R5 review: a soft heap, not a row of beads
    ov = {0: [flash], 4: [puff]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (they go to the extras sheet); a vial has no axis, so the turn is
    # solved on the throwing forearm (fore_r's -Z, kit_bronze_detail.aimed_hand) at the release (the impact frame:
    # the arm reaching along the lob, the vial just gone); aimdata.SPEC gives the variants their aimDeg
    aimed_a = KD.aimed_hand(RIG, attack, _attack_pose, AIM_W, "fore_r", (0.0, 0.0, -1.0))
    aimed_b = KD.aimed_hand(RIG, attack_b, _b_pose, AIM_W_B, "fore_r", (0.0, 0.0, -1.0))
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b
    return M.check_variants(M.check_contract_v2(cl))
