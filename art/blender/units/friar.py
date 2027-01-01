"""Friar: Medieval Age support (DESIGN A5.3). Heals allies; sling (proj.rock), ~64 lu.

Look (A11): a round, jolly friar with a bald tonsured head, a ring of brown hair, rosy
cheeks and a big nose, in a team-dyed habit with a parchment bear paw on the belly, a
parchment cowl with a wooden rosary, a knotted rope belt, a leather satchel with a bottle
and wooden sandals. He hugs a prayer book with a gold clasp in the far arm and carries a
leather sling in the near hand.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`, `kit_medieval.py`):
  idle    moves.idle_v3 (item 57 C4): reads his tiny book, nodding along on the first breath; on the second he
          lifts it to his nose to peer at a line and chuckles (the belly jiggles)
  walk    walk v3 brisk waddle at ground speed (ANIM_SPEC G2): the habit hem kicks with the
          knees so the sandals show, side sway, the belly bouncing, the sling swinging late
  attack_b  OVERHAND SLING: whirls the sling up and cocks it back over his head (the held
          extreme, leaning back), then flings it over the top and the stone flies off the front
  attack  BELLY-BUMP UNDERHAND LOB: sways back and swings the sling back and up behind him
          (the held extreme: coiled on the back foot, the front knee up), then a big
          underhand pendulum swing (a low ring smear) and a little hop that bumps the belly
          forward as the stone is lobbed high off the front; he lands, squashes, and plucks a
          new stone from his belt. The stone leaves `muzzle` (the pouch) on the lob frame.
  hit     moves.hit_v2 medium (C3, a stout man): knocked back, the belly jiggles, the sling jumps
  die     deaths_v3 "d3.rock" (C9, C10): totters back and sits down hard, rolls back onto his shoulders with the
          sandals in the air (the round body rocks), rocks forward again and settles reclined, hugging the book
  attack, attack_b  the sling beat (C5, moves.attack_ms("sling")) inside the same total, impact and hold loop

Detail standard (art round W2, Track MEDIEVAL): the habit in two tones (team-dark pleats round the bell skirt, wide
team-dark cuffs on the sleeves), the paw whole on the belly, folds in the parchment cowl. Aimed at flyers (queue item 44): A and B up about 45 and 70 degrees, hand-posed like W1's slingers
(kit_bronze_detail.aimed_hand: the turn is solved on the sling's cord at the release), the stone lobbed up at the
target. Damage spots: the habit's back, a sleeve, the cowl, a strip torn from the skirt.
W2 review (S1, the extras sheet's micro under the floor across every throw frame): the habit worn and textured at
every angle a throw shows: creases between the skirt's pleats and a team-dark hem band, folds where the rope belt
cinches the belly, a darned patch on the habit's side and one on the skirt (dark thread), creases at the sleeves'
elbows, and the rope belt knotted along its length.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import biped_v2 as K2
from ageborn_art import colors as C
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_medieval as B
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import medieval_w2 as MW

SLUG = "friar"
GAIT_NAME = "biped"
NAME = "Friar"
HEIGHT_LU = 64
CANVAS = (256, 240)
FEET = (112, 212)
ANCHORS = {"head": (2, 62), "hitCenter": (0, 30), "muzzle": (39, 27)}  # muzzle: release frame
NO_RETIME = True

# the head (Track FACES, item 55 T-R2): the Medieval round sculpt (jowls and a double chin, a big rosy bulb nose,
# smiling lidded eyes under worried-up brows) with his tonsure: the jolly one of the age (his robe already reads
# round)
HEAD_TYPE = H.card("medieval", "round", hair="tonsure", jaw="soft", nose_k=0.85, marks=(), lid=1.0, brow_dz=0.8,
                   tone="ebony")
BUILD = "standard"   # heavy measured 1.060 x the shipped HD pixels (limit 1.02): the robe already reads round
# (with the jowls and a full bulb nose the frames grew 3 px forward and the HD sheet packed 1.027 x: a soft jaw)
SKIN, HAIR = H.head_colors(HEAD_TYPE, "#EBC4A0", "#5E4C3E")
CHEEK = H.rosy(SKIN, 0.3)   # his rosy cheeks: the kit's rose for this skin (was #E2AE9E, on tan)
ROPE = "#CDBB92"
PARCH = "#E8DFC8"
LEATHER = "#6B5647"
SANDAL = "#8C765F"
GOLD = "#D4A437"
ROCK = "#8C8A86"
BOOK = "#6E3346"
BOTTLE = "#4E7A52"
CORK = "#B89C78"
BEAD = "#8A6A4E"

# the detail standard (art round W2): the friar's soft look (the soldier's lifts), cloth, leather and wood apart
PARCH_DK = "#CFC3A6"      # the cowl's folds
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2      # under the soldier lift (1.35): the W2 review's creases, patches and knots add edges
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({SKIN: "skin", CHEEK: "skin", HAIR: "fur", ROPE: "cloth", PARCH: "cloth", PARCH_DK: "cloth",
                           LEATHER: "leather", SANDAL: "leather", GOLD: "gold", ROCK: "stone", BOOK: "leather",
                           BOTTLE: "glass", CORK: "wood", BEAD: "wood", "team": "cloth"})

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)
SLING = 16.0   # cord length from the fist to the pouch
RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig, head=(1, 0, 37))
    # legs (walk v3): team habit cloth on the thighs, bare shins and sandalled feet below the
    # shortened habit; the far leg 20% darker
    for s in ("r", "l"):
        y = B.LEG_Y * B.SIDE_Y[s]
        k = 1.0 if s == "r" else 0.8
        g = Geo().capsule((0, y, K.V3_THIGH_Z), (0.5, y, K.V3_KNEE_Z), 4.6, 4.0)
        rig.part(f"thigh_{s}", g, team=True)
        g = Geo().capsule((0.5, y, K.V3_KNEE_Z), (1.0, y, K.V3_ANKLE_Z + 0.4), 3.4, 3.0)
        rig.part(f"shin_{s}", g, C.scale(SKIN, k))
        g = Geo().blob((2.6, y, 1.4), (4.6, 4.3, 1.5), p=3.0, taper=(1.02, 0.9))   # sole
        rig.part(f"foot_{s}", g, C.scale(SANDAL, k))
        g = Geo().blob((2.2, y, 3.2), (4.0, 3.7, 2.2), p=2.4)
        rig.part(f"foot_{s}", g, C.scale(SKIN, k))
        g = Geo().capsule((0.2, y - 3.6, 3.6), (4.6, y - 3.4, 2.6), 0.7)            # strap
        rig.part(f"foot_{s}", g, C.scale(SANDAL, k), outline=0.4)
    rig.track("_foot", "foot_r", (2.6, -B.LEG_Y, 0.0))
    rig.track("_foot_l", "foot_l", (2.6, B.LEG_Y, 0.0))

    # the habit: a round belly and a bell skirt that swings on its own joint
    belly = Geo().blob((1.5, 0, 26.5), (12.8, 11.4, 12.2), p=2.1, taper=(1.12, 0.84))
    bface = F.Face(rig, "torso", [belly])
    rig.part("torso", belly, team=True)
    g = MW.paw(bface, Geo(), (10.0, 25.5), s=1.4)       # W2: the paw whole (pad and four toes on the belly)
    rig.part("torso", g, PARCH, highlight=False, outline=0)
    # leather satchel on the far hip with a green bottle poking out
    g = Geo().blob((-6.5, 11.5, 19.0), (5.4, 2.6, 5.0), p=3.2)
    rig.part("torso", g, LEATHER)
    g = Geo().capsule((-8.0, 12.2, 22.0), (-9.4, 12.2, 29.0), 1.8, 1.2)
    rig.part("torso", g, BOTTLE, finish="gloss", outline=0.7)
    g = Geo().capsule((-9.2, 12.2, 28.6), (-9.6, 12.2, 30.6), 1.4)
    rig.part("torso", g, CORK, outline=0.5)
    # the habit, shortened for walk v3 (the hem 11 lu above the soles, ANIM_SPEC G2), swings
    rig.secondary("skirt", "hips", (0.8, 0, 17.0), (0.0, 0, 8.0), max_deg=14, gain=1.1)
    rig.rest_offset["skirt"] = (0, 0, K.V3_LIFT)
    g = Geo().lathe([(0, 9.0), (13.0, 9.2), (13.6, 10.8), (12.2, 14.0), (10.8, 18.0), (0, 18.5)],
                    (1.0, 0, 0), segs=24, squash=(1.0, 0.9))
    kface = F.Face(rig, "skirt", [g])
    rig.part("skirt", g, team=True)
    # W2: pleats round the bell skirt, team-dark, flaring to the hem (the habit reads as cloth)
    MW.folds(rig, "skirt", kface, [[(x, 17.0), (1.0 + (x - 1.0) * 1.2, 10.6)] for x in (-7.4, -3.2, 1.0, 5.2, 9.0)],
             w=1.3)
    _habit_wear(rig, kface)
    # rope belt with a hanging knotted end
    g = Geo().lathe([(12.4, -1.3), (13.4, 0), (12.4, 1.3)], (2.0, 0, 20.8), segs=24, squash=(1.0, 0.9))
    g.capsule((11.0, -8.5, 20.5), (11.6, -9.4, 10.5), 1.2)
    g.sphere((11.6, -9.4, 14.2), 1.8, cuts=3).sphere((11.7, -9.5, 10.2), 1.8, cuts=3)
    for a in (-150.0, -118.0, -62.0):    # W2 review S1: the belt knotted along its length (near side)
        t = math.radians(a)
        g.sphere((2.0 + 13.3 * math.cos(t), 13.3 * 0.9 * math.sin(t), 20.8), 1.55, cuts=2)
    rig.part("torso", g, ROPE, outline=0.8)
    _belly_wear(rig, bface)
    # parchment cowl around the neck and shoulders
    g = Geo().blob((0.2, 0, 36.2), (11.6, 12.4, 4.6), p=2.4, taper=(1.12, 0.9))
    g.blob((-9.0, 0, 38.5), (4.4, 9.5, 5.2), p=2.2)
    cface = F.Face(rig, "torso", [g])
    rig.part("torso", g, PARCH)
    # W2: folds hanging in the cowl (parchment-dark)
    MW.folds(rig, "torso", cface, [[(x, 35.6), (x - 0.4, 32.6)] for x in (-6.0, -1.6, 2.8)], w=1.1, team=False,
             fill=PARCH_DK)
    # a wooden rosary on the cowl with a little cross
    g = Geo()
    for k in range(7):
        t = math.radians(-70 + 20 * k)
        g.sphere((1.2 + 12.2 * math.cos(t), 12.6 * math.sin(t) * 0.9, 33.8 - 2.2 * math.cos(t * 1.4)), 1.25, cuts=2)
    g.capsule((12.8, -2.0, 31.6), (12.8, -2.0, 26.8), 0.9)
    g.capsule((12.8, -3.8, 29.8), (12.8, -0.2, 29.8), 0.9)
    rig.part("torso", g, BEAD, outline=0.5)

    # head (heads.py): the round sculpt, bare, with the tonsure ring; his own rosy cheeks
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 48.0), r=(11.8, 11.2, 11.6), cx=12.2, cz=48.8,
           nose=(14.2, -0.6, 45.6), eye_r=(3.6, 3.3, 4.0), mouth_x=12.6, mouth_dz=-7.4, mouth_w=5.4, capped=False)
    for y in (-6.8, 6.4):
        g = Geo().blob((10.8, y, 43.8), (2.6, 2.6, 2.1), p=2.0)
        rig.part("head", g, CHEEK, highlight=False, outline=0)

    # far arm hugs a prayer book; near arm swings the sling (both in team sleeves)
    B.arm_parts(rig, "l", None, hand=SKIN, team_sleeve=True, r0=4.8, r1=4.4)
    B.arm_parts(rig, "r", None, hand=SKIN, team_sleeve=True, r0=4.8, r1=4.4)
    for s in ("r", "l"):    # W2: the habit's wide sleeves end in team-dark cuffs
        g = Geo().blob((0.2, B.ARM_Y[s], B.HAND_Z + 3.0), (5.8, 5.8, 1.9), p=2.6)
        look.team_part(rig, f"fore_{s}", g, outline=0.5)
    for s in ("r", "l"):    # W2 review S1: creases bunched at the sleeves' elbows (team-dark)
        y = B.ARM_Y[s]
        up = Geo().capsule((0, y, B.SHOULDER_Z), (0, y, B.ELBOW_Z), 4.8, 4.6)
        lo = Geo().capsule((0, y, B.ELBOW_Z), (0, y, B.HAND_Z + 2.0), 4.6, 4.4)
        MW.folds(rig, f"arm_{s}", F.Face(rig, f"arm_{s}", [up]), [[(-3.4, 30.2), (0.0, 29.4), (3.2, 30.4)],
                                                                [(-2.8, 32.8), (0.4, 32.0), (2.6, 33.0)]], w=1.0)
        MW.folds(rig, f"fore_{s}", F.Face(rig, f"fore_{s}", [lo]), [[(-3.2, 26.4), (0.2, 25.6), (3.0, 26.6)]], w=1.0)
    g = Geo().blob((3.0, B.ARM_Y["l"] - 3.5, B.HAND_Z + 3.0), (5.2, 2.2, 6.8), p=4.0)
    rig.part("hand_l", g, BOOK)
    g = Geo().blob((3.0, B.ARM_Y["l"] - 3.9, B.HAND_Z + 3.0), (4.6, 2.2, 6.2), p=4.0)
    g.clip((0, B.ARM_Y["l"] - 3.2, 0), (0, 1, 0))
    rig.part("hand_l", g, PARCH, outline=0.6)
    g = Geo().blob((7.8, B.ARM_Y["l"] - 3.8, B.HAND_Z + 3.0), (1.2, 1.4, 1.8), p=3.0)
    rig.part("hand_l", g, GOLD, finish="metal", outline=0.6)

    # the sling hangs from the near fist (rest direction -90): two cords, pouch, rock
    x, y, z = HR
    rig.joint("sling", "hand_r", (x, y - 1.0, z))
    g = Geo().capsule((x + 0.8, y - 1.0, z), (x + 1.2, y - 1.0, z - SLING + 1.5), 0.55, segs=8, rings=2)
    g.capsule((x - 0.8, y - 1.0, z), (x - 1.2, y - 1.0, z - SLING + 1.5), 0.55, segs=8, rings=2)
    rig.part("sling", g, LEATHER, outline=0.5)
    g = Geo().blob((x, y - 1.0, z - SLING), (3.2, 2.2, 2.4), p=2.2)
    rig.part("sling", g, LEATHER)
    rig.joint("rock", "sling", (x, y - 1.0, z - SLING + 1.0))
    g = Geo().blob((x, y - 2.6, z - SLING + 1.4), (2.3, 2.0, 2.0), p=2.3)
    rig.part("rock", g, ROCK)
    rig.track("muzzle", "sling", (x, y - 1.0, z - SLING))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.23, 48.01))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _dashes(pts, dash=1.3, gap=0.9):
    """A polyline [(x, z)] cut into dashes `dash` long with `gap` between them (a running stitch)."""
    out, carry, on = [], 0.0, True
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L, t = math.dist((x0, z0), (x1, z1)), 0.0
        while t < L - 1e-6:
            step = min((dash if on else gap) - carry, L - t)
            if on:
                a, b = t / L, (t + step) / L
                out.append([(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a), (x0 + (x1 - x0) * b, z0 + (z1 - z0) * b)])
            t += step
            carry += step
            if carry >= (dash if on else gap) - 1e-6:
                carry, on = 0.0, not on
    return out


def _darn(rig, joint, face, pts):
    """A darned patch: a team-dark field over the convex polygon pts with a dark running stitch round it (a light
    thread lit up as highlight pixels at game scale)."""
    MW.panel(rig, joint, face, pts, depth=0.35)
    g = Geo()
    for seg in _dashes(list(pts) + [pts[0]]):
        MW.ribbon(g, face, seg, 0.75, 0.43)
    rig.part(joint, g, LEATHER, outline=0, highlight=False)


def _habit_wear(rig, kface):
    """W2 review S1: creases between the skirt's pleats, a team-dark hem band and a darned patch on the skirt."""
    MW.folds(rig, "skirt", kface, [[(x, 15.6), (1.0 + (x - 1.0) * 1.15, 11.4)] for x in (-5.3, -1.1, 3.1, 7.1)],
             w=0.9)
    g = Geo().lathe([(13.25, 9.3), (13.95, 10.0), (13.85, 11.3), (13.35, 11.7)], (1.0, 0, 0), segs=24,
                    squash=(1.0, 0.9))
    look.team_part(rig, "skirt", g, outline=0.5)
    _darn(rig, "skirt", kface, [(-10.4, 12.0), (-6.4, 11.8), (-6.2, 15.4), (-10.0, 15.6)])


def _belly_wear(rig, bface):
    """W2 review S1: folds where the rope belt cinches the habit and a darned patch on its side."""
    MW.folds(rig, "torso", bface, [[(x, 22.6), (x + 0.8 * d, 26.4)] for x, d in ((-6.4, -1), (-2.6, 0), (1.6, 1),
                                                                                  (5.0, 1))], w=1.0)
    _darn(rig, "torso", bface, [(-9.6, 26.0), (-5.2, 25.6), (-5.0, 30.4), (-9.2, 30.6)])


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a favour round
    the sleeve of his habit, the bear paw on his tonsured crown (the company's chaplain wears its crest bareheaded)
    and the mantling from the back of his ring of hair."""
    rig.mark_spot_at("token", "arm_r", -3.0, 36.0, 8.5, 4, "favour", team=True)
    rig.mark_spot("crest", "head", (1.0, -2.0, 61.0), 16.0, 7, "crest")
    rig.mark_spot_at("motion", "head", -11.0, 54.0, 22.0, 10, "mantling", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin): the habit's bell skirt (its largest
    team field the arms leave clear, r 7.5), the habit's back behind the sling arm, the near sleeve, the cowl, a strip
    torn from the skirt's hem."""
    rig.damage_spot_at("habit", "skirt", -4.0, 15.5, 7.5, "cloth", team=True)
    rig.damage_spot_at("back", "torso", -9.0, 26.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("sleeve", "arm_r", -2.0, 30.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("cowl", "torso", -8.0, 37.5, 5.0, "cloth", fill=PARCH)
    rig.damage_spot_at("skirt", "skirt", 6.0, 11.0, 8.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def slinger(a, f, w):
    pose = B.arm("r", a, f)
    # the sling joint is a child of the hand; rest direction -90 (hanging)
    pose["sling"] = {"r": w + 90.0 - (f + 90.0)}
    return pose


BOOK_ARM = B.arm("l", -70, 40)
STANCE = merge(BOOK_ARM, slinger(-80, -60, -95), {"torso": {"r": 2}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): reads the tiny book through the first breath (the head dips to the page and nods);
    # on the second he lifts it to his nose to peer at a line (key 4) and chuckles at it (key 5, the belly jiggles)
    read = [0.3, 0.6, 0.8, 0.6, 0.4, 0.5][f]
    peer = [0.0, 0.0, 0.0, 0.3, 1.0, 0.6][f]
    nod = [0.0, 0.6, 1.0, 0.2, -0.4, 0.3][f]

    def extra(ctx):
        lift = read + 0.5 * peer
        return merge(B.arm("l", -70 + 25 * lift, 40 + 35 * lift), {
            "head": {"r": -7 * read - 4 * nod + 6 * peer}, "sling": {"r": 6 * ctx["c"]},
            "arm_r": {"r": 3 * ctx["c"]}, "brow": {"z": 0.4 * read + 0.6 * peer},
            "body": squash(-0.03 * (1.0 if f == 5 else 0.0)), "skirt": {"r": 2 * ctx["sh"]}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l")}
    pose = M.idle_v3(f, base, chest=0.045, extra=extra, blink=1, face_blink=F.expr("blink"))
    if f == 5:
        pose = merge(pose, F.expr("squeeze"))
    return pose


# -- the card still (item 55 audit 2, art-2): render_portraits turns him to the camera; here he looks up from the
# book, held open at his chest (his idle lifts it to his nose), with his eyes open: the happy shut arcs of his battle
# face read as a closed face on a card
PORTRAIT_HEAD = {"lid": 0.18, "smile_lid": 0.5}


def still_pose(pose, head):
    pose = merge({k: v for k, v in pose.items() if k not in ("arm_l", "fore_l")}, B.arm("l", -62, 52))
    pose[head] = dict(pose.get(head, {}), r=pose.get(head, {}).get("r", 0.0) + 4.0)
    return pose


# -- walk v3: G2 brisk waddle at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 70 ms ------------
SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=560, stance=0.44, lift=6.0, kick=2.0, toe_off=20.0,
                  early_lift=1.4)


WADDLE_BOB = [-3.2, -3.8, 0.0, 1.4]


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])
        return {"sling": {"r": -16 * c + 6 * lag}, "rock": {"r": 0.0},
                "arm_l": {"r": -3 * lag}, "fore_l": {"r": 3 * lag},
                "body": {"rx": 3 * math.sin(ctx["p"])}, "torso": {"rx": 5 * math.sin(ctx["p"])},
                "skirt": {"r": 5 * lag}, "head": {"rx": -3 * math.sin(ctx["p"])}}
    return M.walk_v3(RIG, f, STANCE, GAIT, legs=LEGS, bob=WADDLE_BOB, sq=M.BRISK_SQ, lean=-4.0,
                     twist=5.0, nod=3.0, sway=5.0, arms={"r": K.ArmChain("r")}, arm=26.0,
                     elbow=(20.0, 50.0), extra=extra, report=report)


# 11 unique frames, moves.SMALL_MELEE_MS; the sling is swung underhand like a pendulum
#        read dip  back HOLD swing swing LOB  over land reach settle
L_A = [-80, -105, -140, -158, -110, -62, 2, 30, -20, -72, -80]
L_F = [-60, -95, -140, -160, -95, -44, 18, 55, -30, -40, -58]
L_W = [-95, -110, -170, -205, -150, -125, 48, 120, -40, -90, -95]   # sling direction
T_R = [2, 6, 12, 14, 6, -2, -10, -8, 2, 4, 2]
B_X = [0.0, -1.0, -2.5, -3.5, -1.0, 2.0, 5.0, 5.5, 4.5, 2.0, 0.5]
B_Z = [0.0, -1.5, -0.5, 0.0, -1.0, 0.5, 4.5, 3.0, -1.6, -0.4, 0.0]
B_Q = [-0.03, -0.12, -0.04, -0.06, 0.02, 0.06, 0.14, 0.06, -0.16, 0.02, 0.0]
TH_R = [0, -6, -12, -30, -18, 6, 20, 16, 12, 4, 0]           # front knee up on the hold
SH_R = [0, 8, 20, 36, 20, 0, -10, -8, -6, 0, 0]
TH_L = [0, 6, 10, 12, 8, -6, -18, -14, -10, -4, 0]
SH_L = [0, -8, -8, -8, -6, -4, -16, -12, -4, 0, 0]


# aimed lobs at flyers (queue item 44; kit_bronze_detail.aimed_hand, a sling has no measured axis): a turn of `turn`
# degrees up swings the arm and the sling higher through the release (the cord streams up at the target), leans him
# back and tips his head and eyes up; the feet stay planted. The wind-up keeps the base frames; the swing rises into
# the aim and falls out of it in the follow-through.
AIM_LEAN = 0.15           # torso r per degree of turn (positive leans back)
AIM_ARM = (0.55, 0.75)    # upper arm and forearm: their share of the turn (world degrees); the sling takes it all
AIM_HEAD = 0.3            # head r per degree, on top of the lean
AIM_EYES = 0.010          # pupils z per degree
#        read dip  back HOLD swing swing LOB  over land reach settle
AIM_W = [0.0, 0.0, 0.0, 0.0, 0.3, 0.7, 1.0, 0.7, 0.3, 0.0, 0.0]
#          A    A   whirl HOLD smear lead REL follow recoil A    A
AIM_W_B = [0.0, 0.0, 0.0, 0.0, 0.4, 0.8, 1.0, 0.6, 0.25, 0.0, 0.0]


def _aimed(pose, turn):
    """The eyes follow the aim."""
    if not turn:
        return pose
    return merge(pose, {"pupils": {"z": AIM_EYES * turn}})


def _attack_pose(f, turn=0.0):
    lean = AIM_LEAN * turn
    ka, kf = AIM_ARM
    pose = merge(BOOK_ARM, slinger(L_A[f] + ka * turn - lean, L_F[f] + kf * turn - lean, L_W[f] + turn - lean), {
        "torso": {"r": T_R[f] + lean},
        "head": {"r": [0, 2, 4, 6, 2, -2, -8, -6, 0, -4, 0][f] + AIM_HEAD * turn},
        "arm_l": {"r": [0, 4, 8, 10, 4, -4, -10, -6, 0, 0, 0][f]},
        "thigh_r": {"r": TH_R[f]}, "shin_r": {"r": SH_R[f]},
        "thigh_l": {"r": TH_L[f]}, "shin_l": {"r": SH_L[f]},
        "rock": {"hide": f in (6, 7, 8, 9)},
    }, M.body_about((0, 0, 24), x=B_X[f], z=B_Z[f], q=B_Q[f]))
    if f in (4, 5):
        pose["sling"]["sz"] = 1.25    # the cords stretch on the swing
    if f == 6:
        pose["sling"]["sz"] = 1.15
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.6}})
    elif f in (5, 6):
        pose = merge(pose, F.expr("o"))
    elif f in (7, 8):
        pose = merge(pose, F.expr("yell"))
    return _aimed(pose, turn)


HR_ = (HR[0], HR[1] - 1.0, HR[2])
POUCH = (HR[0], HR[1] - 1.0, HR[2] - SLING)
SWING = {"kind": "arc", "joint": "sling", "inner": (HR_[0], HR_[1], HR_[2] - SLING * 0.35), "outer": POUCH,
         "color": "#B8A48A", "taper": 0.1, "white": 0.3, "t0": 0.0, "t1": 0.95, "lines": 2}


def _attack_clip():
    ov = {
        4: [dict(SWING, **{"from": 3})],
        5: [dict(SWING, **{"from": 3})],
        6: [{"kind": "burst", "joint": "sling", "point": POUCH, "r0_lu": 4.0, "r1_lu": 8.0, "n": 4,
             "a0": 20.0, "arc": 100.0}],
        8: [{"kind": "dust", "ground": (4.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 41, "spread": 1.1}],
    }
    # the sim wind-up is 2.07x the authored 290 ms: the sling sways between the back swing and the
    # held extreme while he waits (holdLoop, ANIM_SPEC 2.2 rule 8)
    # item 57 C5: the sling beat (moves.attack_ms("sling")) inside the same total, impact and hold
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("sling"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov,
                  extra=M.attack_timing("sling", holdStep=3, holdLoop=[2, 3]))


# -- attack B: overhand sling (ANIM_SPEC appendix B) -------------------------------------------
# unique frames: 0 = A read, 1 = A dip, 2 whirl up, 3 HOLD (the sling cocked back over his head,
# hanging behind his shoulders, leaning back), 4 smear (over the top), 5 lead, 6 RELEASE (the arm
# up and forward, the sling flung out, the stone gone), 7 follow-through, 8 recoil, 9-10 = A
#        whirl HOLD smear lead REL  follow recoil
OB_A = [96, 128, 104, 76, 58, 10, -40]
OB_F = [150, 158, 92, 58, 44, -20, -40]
OB_W = [130, -128, 40, 64, 58, -20, -70]
OB_T = [8, 14, 4, -4, -10, -12, -2]
OB_X = [-1.0, -2.5, 1.0, 3.5, 5.0, 5.5, 3.0]
OB_Z = [0.6, 1.0, 1.2, 0.8, 0.0, -1.4, -0.6]
OB_Q = [0.03, 0.07, 0.04, 0.0, -0.10, -0.12, -0.02]
OB_THR = [-6, -14, 4, 14, 22, 20, 8]
OB_SHR = [4, 10, -2, -8, -14, -10, -4]
OB_THL = [8, 12, 0, -8, -16, -14, -6]
OB_SHL = [-6, -8, -4, -4, -10, -6, -2]


def _b_pose(i, turn=0.0):
    if i in (0, 1, 9, 10):
        return _attack_pose(i, turn)
    k = i - 2
    lean = AIM_LEAN * turn
    ka, kf = AIM_ARM
    pose = merge(BOOK_ARM, slinger(OB_A[k] + ka * turn - lean, OB_F[k] + kf * turn - lean, OB_W[k] + turn - lean), {
        "torso": {"r": OB_T[k] + lean},
        "head": {"r": -0.5 * OB_T[k] + AIM_HEAD * turn},
        "arm_l": {"r": 0.4 * OB_T[k]},
        "thigh_r": {"r": OB_THR[k]}, "shin_r": {"r": OB_SHR[k]},
        "thigh_l": {"r": OB_THL[k]}, "shin_l": {"r": OB_SHL[k]},
        "rock": {"hide": k >= 4},
    }, M.body_about((0, 0, 24), x=OB_X[k], z=OB_Z[k], q=OB_Q[k]))
    if k in (2, 3):
        pose["sling"]["sz"] = 1.25
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.6}})
    elif k in (2, 3):
        pose = merge(pose, F.expr("o"))
    elif k == 4:
        pose = merge(pose, F.expr("yell"))
    return _aimed(pose, turn)


OVER = dict(SWING, t0=0.0, t1=0.95, lines=2, samples=16)


def _attack_b():
    ov = {
        4: [dict(OVER, **{"from": 3})],
        5: [dict(OVER, **{"from": 3})],
        6: [{"kind": "burst", "joint": "sling", "point": POUCH, "r0_lu": 4.0, "r1_lu": 8.0, "n": 4,
             "a0": -10.0, "arc": 100.0}],
        7: [{"kind": "dust", "ground": (6.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 43, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("sling"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse,
                  extra=M.attack_timing("sling", holdStep=3, holdLoop=[2, 3]))


def _hit(k):
    # item 57 C3 medium: knocked back and down, the belly jiggles, the sling jumps, the habit swings
    def recoil(a):
        # medium mass (a stout man; the light snap leaned him out past the sheet's +2% budget), his own arms
        return {"sling": {"r": -20 * a}, "skirt": {"r": -6 * a}, "body": squash(-0.03 * max(a, 0.0)),
                "arm_r": {"r": -6 * a}, "arm_l": {"r": 8 * a}, "fore_l": {"r": 6 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, mass="medium", arms=False, face_hurt=F.expr("squeeze", "o"))


# die (C9, C10): deaths_v3 "d3.rock", the round body's sit: he sits down hard, rolls back onto his shoulders with the
# sandals in the air, rocks forward again and settles reclined on his elbows, the book still hugged to his chest
DIE_NAME = "d3.rock"
DIE_CZ = 24.0
# R5 review: the rolled-back poses ride the path's lift (a share of the height) and left his last frame 3 lu above
# the feet line; drop the roll-back and the settle by that much so the body rests on the ground (opt-in `over`)
DIE_DROP_LU = 3.0
DIE_OVER = {k: {"z": D3.V3[DIE_NAME]["poses"][k]["z"] - DIE_DROP_LU / HEIGHT_LU} for k in (4, 5, 6, 7)}


def _die(k):
    def extra(kk, ctx):
        sit = ctx["sit"]
        # rolled back, he hugs his knees up (the legs out straight widened the sheet past the +2% budget)
        roll = max(0.0, D3.V3[DIE_NAME]["poses"][kk]["r"] - 10.0) / 52.0
        tuck = {"thigh_r": {"r": 50.0 * roll}, "shin_r": {"r": -70.0 * roll},
                "thigh_l": {"r": 50.0 * roll}, "shin_l": {"r": -70.0 * roll}}
        return merge(tuck, B.arm("l", -70 + 40 * sit, 40 + 50 * sit), {
            "sling": {"r": 50 * ctx["flail"]}, "skirt": {"sz": 1.0 - 0.3 * sit, "sx": 1.0 + 0.12 * sit}})
    base = {j: v for j, v in STANCE.items() if j not in ("arm_l", "fore_l", "hand_l")}
    return D3.biped(k, DIE_NAME, base, HEIGHT_LU, extra=extra, center_z=DIE_CZ, skip=("arm_l", "fore_l"),
                    over=DIE_OVER,
                    face=lambda kk, c: (F.expr("squeeze", "o") if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 1.6}}) if kk < c else
                                        F.expr("spiral", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU, over=DIE_OVER)
    ov = {3: [M.ground_dust(land, size_lu=8.5, seed=91, puffs=3, spread=1.2, soft=True)]}
    c = D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov,
                    over=DIE_OVER)
    # R5 review (d3.rock): the runtime's gravity drop starts on step 2, where he drops into the sit, not at the
    # path's start; clip meta only, the d3.rock row in timing_tables.json stays as it is (a fallFrom there re-times)
    c.extra["fallFromStep"] = 2
    return c


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (they go to the extras sheet); a sling has no axis, so the turn is
    # solved on the sling's cord (the sling joint's -Z, kit_bronze_detail.aimed_hand) at the release (the impact frame:
    # the cord streaming at the target, the stone just gone); aimdata.SPEC gives the variants their aimDeg
    aimed_a = KD.aimed_hand(RIG, attack, _attack_pose, AIM_W, "sling", (0.0, 0.0, -1.0))
    aimed_b = KD.aimed_hand(RIG, attack_b, _b_pose, AIM_W_B, "sling", (0.0, 0.0, -1.0))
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
