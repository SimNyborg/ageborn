"""Powder Monkey: Gunpowder Age common infantry, Raider (CONTENT_PLAN 5.4). Powder scoop, ×2 to bases, ~60 lu.

Look (A11, Gunpowder palette): a cheeky ship's boy with big eyes, freckles and a gap-toothed grin, a
floppy team stocking cap with a cream tassel, a team neckerchief, a cream striped shirt with team
bands, rolled cream trousers over bare shins and little black shoes. A small dark powder cask with
iron hoops is tucked under his far arm, and he swings a long iron powder scoop whose cup smokes, a
spark flicking off it.

"A viewer expects him to swing the smoking scoop like a club and to scamper at a sprint."

Animation (ANIM_SPEC G1 sprint, appendix B for a club: overhead bonk, side sweep, jab):
  idle      moves.idle_v3 (item 57 C4): bobs on his toes, then peeks into the cask; the scoop smokes
  ready     (C6) crouched over the cask, the scoop cocked back over his shoulder
  walk      walk v3 scampering sprint at ground speed (card 100 x 1.25 = 125 lu/s): low and forward,
            the cask hugged, the scoop trailing back, the cap tassel flying
  attack    OVERHEAD BONK: rears back with the scoop high behind his head (the held extreme), then
            bonks it down on the target (a crescent, a spark flick off the cup)
  attack_b  SIDE SWEEP: crouches with the scoop held low behind him (the held extreme), then sweeps
            it flat through the target like a bat
  attack_c  HANDLE JAB: pulls the scoop back along his side, handle first (the held extreme), and jabs
            the handle end into the target (a thrust streak)
  hit       moves.hit_v2 light (C3): the cap flops
  die       D1 v2 "trip" (C10): trips over his own feet and dives onto his front; the cask flies on ahead (C7)
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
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

SLUG = "powder_monkey"
GAIT_NAME = "biped"
NAME = "Powder Monkey"
HEIGHT_LU = 62
CANVAS = (340, 290)
FEET = (150, 250)
ANCHORS = {"head": (2, 60), "hitCenter": (0, 30)}
NO_RETIME = True

SKIN = "#EDC6A2"
HAIR = "#5E4D40"
HAIR_LT = "#7E6A5A"      # W2: lighter tufts in the hair (two-tone hair, W1 review)
TROUSER = "#E6DCC4"
SHOE = "#3B3432"         # W2: a lit side that separates from the outline (was #2E2A2A)
CASK = "#6E5E50"
CASK_DK = "#46372C"
IRON = "#55504C"         # W2: a lit side on the cask's hoops (was #3E3B3A)
SCOOP = "#6F7780"
FRECKLE = "#B8957E"
ROPE = "#B8A27E"

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Powder Monkey is the stocking cap, the shirt's back half, the cask and the scoop, so the
# detail goes there: a short team waistcoat over the back of the striped shirt with team-dark piping (a team surface
# for his marks), team-dark rings round the cap's flop and a team-dark neckerchief (the team zone in two tones),
# lighter tufts in the hair, lighter hoops on the cask and lighter shoes (dark materials need a lit side).
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.93
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder youth (a small chin, a button nose, big bright eyes) with his
# own freckles and gap-tooth grin: a lean build
HEAD_TYPE = H.card("gunpowder", "youth", hair=None, marks=(), mouth="grin", tone="brown")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {SKIN: "skin", _FAR(SKIN): "skin", HAIR: "fur", HAIR_LT: "fur", TROUSER: "cloth",
                  _FAR(TROUSER): "cloth", "#D8CDB2": "cloth", "#ADA48E": "cloth", SHOE: "leather",
                  _FAR(SHOE): "leather", CASK: "wood", CASK_DK: "wood", IRON: "iron", SCOOP: "iron",
                  B.CREAM: "cloth", ROPE: "cloth", B.WOOD: "wood", "team": "cloth"}
SHIRT = ((0, 0, 27.6), (10.2, 9.4, 10.4))   # the shirt's blob (centre, radii)

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand: scoop
SC = 30.0                            # scoop length from the hand
CUP = (HR[0] + 1.5, HR[1], HR[2] + 4 + SC)
CASK_C = (8.0, 11.0, 24.0)           # cask (torso space, under the far arm)


def _cask(rig, joint, c):
    x, y, z = c
    g = Geo().lathe([(5.4, -6.4), (6.4, -3.0), (6.8, 0), (6.4, 3.0), (5.4, 6.4)], (x - 6.4, y, z),
                    (x + 6.4, y, z), segs=20)
    rig.part(joint, g, CASK, finish="matte")
    g = Geo()
    for dx in (-4.6, 4.6):
        g.lathe([(6.5, -0.7), (6.7, 0), (6.5, 0.7)], (x + dx - 0.7, y, z), (x + dx + 0.7, y, z), segs=20)
    rig.part(joint, g, IRON, finish="metal", outline=0.5)
    g = Geo().blob((x, y - 6.6, z), (2.6, 0.6, 2.6), p=2.4)          # cream powder label
    rig.part(joint, g, B.CREAM, outline=0.4)
    g = Geo().blob((x + 6.6, y, z), (0.8, 2.6, 2.6), p=2.4)
    rig.part(joint, g, CASK_DK, outline=0.4)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig, head=(1, 0, 36))
    # legs: rolled cream trousers to the knee, bare shins, little black shoes
    G.legs_v3(rig, TROUSER, SHOE, stocking=SKIN, thigh_r=4.4, buckle=False)
    for s, y in (("r", -B.LEG_Y), ("l", B.LEG_Y)):
        g = Geo().blob((0.5, y, K.V3_KNEE_Z + 0.4), (5.0, 4.9, 1.8), p=2.6)   # rolled cuff
        rig.part(f"thigh_{s}", g, "#D8CDB2" if s == "r" else "#ADA48E", outline=0.5)

    # torso: a cream shirt with team bands, a team neckerchief, a rope belt
    shirt = Geo().blob((0, 0, 27.6), (10.2, 9.4, 10.4), p=2.3, taper=(1.05, 0.95))
    shirt.blob((0, 0, 18.6), (9.8, 9.0, 4.4), p=2.6)
    sf = F.Face(rig, "torso", [shirt])
    rig.part("torso", shirt, B.CREAM)
    g = G.stripes(sf, Geo(), (31.4, 27.0, 22.6), -9.0, 12.0, 2.6)
    rig.part("torso", g, team=True, highlight=False, outline=0)
    # W2: a short team waistcoat over the back half of the shirt (his marks' team surface), team-dark piping
    g = KD.shell(*SHIRT, p=2.3, taper=(1.05, 0.95), grow=0.35,
                 keep=(((1.6, 0, 0), (1, 0, 0)), ((0, 0, 36.6), (0, 0, 1)), ((0, 0, 21.0), (0, 0, -1))))
    rig.part("torso", g, team=True)
    g = KD.stripe_x(*SHIRT, -0.6, 1.8, z0=21.0, z1=36.6, p=2.3, taper=(1.05, 0.95), grow=0.6)
    look.team_part(rig, "torso", g)
    g = Geo().blob((0.4, 0, 19.4), (10.6, 9.8, 1.6), p=3.0)
    rig.part("torso", g, ROPE, finish="hair")                        # rope belt
    g = Geo().blob((3.0, 0, 35.0), (7.4, 8.8, 3.0), p=2.4)           # neckerchief
    g.blob((8.6, -2.0, 31.0), (2.4, 3.0, 3.6), p=2.2)
    look.team_part(rig, "torso", g)                                  # W2: team-dark
    # team sleeves
    for s in ("r", "l"):
        B.arm_parts(rig, s, team_sleeve=True, hand=SKIN, r0=4.0, r1=3.5, fist=4.0)
    g = Geo()
    for s in ("r", "l"):
        y = B.ARM_Y[s]
        g = Geo().blob((0, y, B.HAND_Z + 3.4), (4.4, 4.4, 1.6), p=2.6)
        rig.part(f"fore_{s}", g, SKIN)

    # head: a big round boy's head, freckles, gap tooth grin, a floppy team stocking cap
    hair = Geo().blob((-6.0, 0, 46.0), (6.2, 11.0, 7.2), p=2.2)
    hair.blob((6.0, -6.0, 55.0), (4.4, 3.6, 2.4), p=2.2)              # a fringe tuft
    fc = H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 46.6), r=(12.2, 11.6, 12.0), cx=12.4, cz=48.0,
                nose=(14.4, -0.6, 45.0), eye_dy=(-4.8, 4.6), eye_r=(4.2, 3.9, 4.9), pupil_r=(1.7, 2.6, 2.9),
                mouth_x=13.6, mouth_dz=-7.4, capped=True, extra_geos=[hair], brow_hex=HAIR)
    rig.part("head", hair, HAIR, finish="hair")
    refs = [Geo().blob((-6.0, 0, 46.0), (6.2, 11.0, 7.2), p=2.2)]
    hf = F.Face(rig, "head", refs)
    g = Geo()                                  # W2: lighter rounded tufts (two-tone hair, W1 review)
    for (x, z), r in (((-8.4, 49.6), (2.4, 1.6, 2.2)), ((-10.2, 44.6), (2.2, 1.6, 2.4)),
                      ((-5.6, 41.6), (2.2, 1.6, 2.0))):
        g.blob(tuple(hf.hit(x, z)), r, p=2.2)
    rig.part("head", g, HAIR_LT, finish="hair", outline=0)
    g = Geo()
    for dx, dz in ((0.0, 0.0), (1.6, 0.8), (1.2, -1.2), (-1.0, -0.6)):
        c = fc.hit(10.2 + dx, 44.0 + dz)
        fc.decal(g, c, F.ellipse(0, 0, 0.55, 0.55, 8), 0.4)
    rig.part("head", g, FRECKLE, outline=0, highlight=False)
    # the cap: a stocking cap flopping back, cream tassel; the tip is a secondary
    g = Geo().blob((-0.6, 0, 56.2), (11.6, 11.4, 5.6), p=2.3)
    g.clip((0, 0, 54.6), (0, 0, -1))
    rig.part("head", g, team=True)
    g = Geo().lathe([(11.2, 0), (11.8, 0.4), (11.8, 2.0), (11.2, 2.4)], (-0.2, 0, 54.0), segs=24)
    rig.part("head", g, B.CREAM, outline=0.5)
    rig.secondary("cap", "head", (-6.0, 0, 58.0), (-15.0, 0, 52.0), max_deg=18, gain=1.4)
    g = Geo().capsule((-4.0, 0, 58.0), (-11.0, 0, 56.0), 6.0, 4.2).capsule((-11.0, 0, 56.0), (-15.5, 0, 51.0), 4.2, 2.4)
    rig.part("cap", g, team=True)
    g = Geo()                                  # W2: team-dark rings round the flop (the cap in two tones)
    for p0, p1, r0, r1, t in (((-4.0, 0, 58.0), (-11.0, 0, 56.0), 6.0, 4.2, 0.6),
                              ((-11.0, 0, 56.0), (-15.5, 0, 51.0), 4.2, 2.4, 0.45)):
        c = tuple(a + (b - a) * t for a, b in zip(p0, p1))
        d = tuple(b - a for a, b in zip(p0, p1))
        rr = r0 + (r1 - r0) * t + 0.25
        g.lathe([(rr - 0.2, -1.0), (rr, -0.6), (rr, 0.6), (rr - 0.2, 1.0)], c,
                tuple(a + b for a, b in zip(c, d)), segs=20)
    look.team_part(rig, "cap", g, outline=0)
    g = Geo().sphere((-16.6, 0, 49.4), 2.8, cuts=4)
    rig.part("cap", g, B.CREAM, finish="hair", outline=0.6)

    # the cask under the far arm (its own joint, it flies off in the death)
    rig.joint("cask", "torso", CASK_C)
    _cask(rig, "cask", CASK_C)
    rig.joint("cask_loose", "root", (CASK_C[0], CASK_C[1], CASK_C[2] + 18.0), hidden=True)
    _cask(rig, "cask_loose", (CASK_C[0], CASK_C[1], CASK_C[2] + 18.0))

    # the powder scoop: a long iron handle with a wooden grip and a deep cup at the top, a smoke
    # wisp and a spark (shown on the impact)
    hx, hy, hz = HR
    g = Geo().capsule((hx, hy, hz - 4.0), (hx, hy, hz + 4.0), 1.6)
    rig.part("hand_r", g, B.WOOD)
    g = Geo().capsule((hx, hy, hz + 3.0), (CUP[0], hy, CUP[2] - 3.0), 0.9)
    rig.part("hand_r", g, SCOOP, finish="metal", outline=0.7)
    g = Geo().lathe([(0, -2.6), (3.0, -2.2), (3.6, 0), (3.6, 2.6), (3.0, 2.6)], (CUP[0], hy, CUP[2] - 2.0),
                    (CUP[0] + 0.6, hy, CUP[2] + 2.0), segs=16)
    rig.part("hand_r", g, SCOOP, finish="metal", outline=0.7)
    rig.joint("wisp", "hand_r", CUP)
    g = Geo().sphere((CUP[0] - 1.0, hy - 0.5, CUP[2] + 4.6), 2.2, cuts=3)
    g.sphere((CUP[0] - 2.6, hy - 0.5, CUP[2] + 7.8), 1.6, cuts=3)
    rig.part("wisp", g, G.SMOKE, finish="dust", outline=0.5)
    rig.joint("spark", "hand_r", CUP, hidden=True)
    g = Geo().star((CUP[0] + 1.0, hy - 2.0, CUP[2] + 2.0), 4.4, 1.6, 1.0, points=6)
    rig.part("spark", g, glow=B.FIRE, outline=0)
    rig.track("bladeTip", "hand_r", CUP)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.28, 48.51))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at the boy's collar on the near side, the white hackle on his floppy stocking cap and the crimson sash at the
    back of his hip, clear of the powder cask."""
    rig.mark_spot_at("token", "arm_r", 0.0, 34.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "cap", (-6.0, -2.0, 62.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "torso", -9.0, 20.0, 18.0, 10, "sash", turn=-20, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. The waistcoat's side below the
    arms (the largest team surface the scoop arm leaves clear in every frame), the stocking cap, the near trouser
    leg (the cask hides behind him); a torn strip from the shirt's cream tail."""
    rig.damage_spot_at("vest", "torso", 0.0, 22.0, 7.0, "cloth", team=True)     # clear of the arms in every frame
    rig.damage_spot_at("cap", "head", -3.0, 60.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("trousers", "thigh_r", -1.0, 16.0, 5.0, "cloth", fill=TROUSER)
    rig.damage_spot_at("tail", "torso", -6.0, 17.0, 7.0, "cloth", kind="strip", fill=B.CREAM)


# -- poses ---------------------------------------------------------------------------------
def scoop_arm(a, f, w):
    return B.arm("r", a, f, w, w_rest=90.0)


def cask_arm(a=-70, f=-10):
    return B.arm("l", a, f)


STANCE = merge(scoop_arm(-50, 20, 75), cask_arm(-68, 4), {"torso": {"r": -5}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): fidgety. On the first breath he bobs up on his toes (key 1); on the second he
    # peeks into the cask under his arm (key 4) and pops back up (key 5); the scoop's smoke wisp rises behind
    bounce = [0.0, 1.0, 0.3, 0.0, 0.0, 0.6][f]
    peek = [0.0, 0.0, 0.0, 0.4, 1.0, 0.0][f]

    def extra(ctx):
        return {"body": {"z": 1.2 * bounce}, "head": {"r": -10 * peek, "rz": 12 * peek},
                "pupils": {"z": -0.8 * peek, "y": 0.8 * peek}, "cap": {"r": 5 * ctx["sh"] + 4 * bounce},
                "wisp": {"z": -1.0 * ctx["c"], "s": 1.0 - 0.1 * ctx["c"]},
                "arm_r": {"r": 3 * ctx["c"]}}
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=2)


# -- walk v3: scampering sprint (card 100 x 1.25 = 125 lu/s), 8 x 64 ms ------------------------
SPEED = 125.0
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=512, stance=0.32, lift=7.0, x_mid=3.5)
SPRINT_BOB = [-5.0, -6.0, -2.6, 0.0]
CARRY = merge(scoop_arm(-110, -150, -150), cask_arm(-60, 10), {"torso": {"r": -6}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"cap": {"r": 10 * lag}, "hand_r": {"r": 6 * lag}, "arm_r": {"r": 4 * lag},
                "wisp": {"x": -2.0, "r": 10}, "cask": {"r": 3 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, bob=SPRINT_BOB, lean=-16.0, twist=6.0, nod=2.5,
                     extra=extra, report=report)


def _pose(sa, sf, sw, t, yaw, x, z, q, feet, k, hold_ks, smear_ks, impact_k=6):
    pose = merge(scoop_arm(sa - t, sf - t, sw - t), cask_arm(-68 - 0.5 * t, 4 - 0.5 * t), {
        "torso": {"r": t, "rz": yaw},
        "head": {"r": -0.5 * t, "rz": -0.4 * yaw},
        "spark": {"show": k == impact_k},
        "wisp": {"hide": k in smear_ks or k == impact_k},
    }, M.body_about((0, 0, 22), x=x, z=z, q=q))
    r, l = feet
    pose = G.plant(RIG, pose, LEGS, r=r, l=l, max_drop=6.0)
    if k in smear_ks:
        pose["hand_r"]["sz"] = 1.15
    if k in hold_ks:
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})
    elif k in smear_ks or k in (impact_k, impact_k + 1):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return pose


FEET_LUNGE = [((2.0, 0, 0), (-2.0, 0, 0)), ((3.0, 0, 0), (-5.0, 0, -4)), ((4.0, 0, 0), (-7.0, 0, -6)),
              ((5.0, 0, 0), (-8.0, 0, -8)), ((8.0, 0, 0), (-6.0, 0, -10)), ((11.0, 0, 0), (-5.0, 0, -12)),
              ((13.0, 0, 0), (-5.0, 0, -10)), ((13.0, 0, 0), (-5.0, 0, -8)), ((10.0, 0, 0), (-4.0, 0, -4)),
              ((3.0, 0, 0), (-2.0, 0, 0))]

# attack A: overhead bonk (moves.SMALL_MELEE_MS, impact 6, hold on step 3)
#        read  rear  cock  HOLD  smear smear IMP   over  recoil settle
A_SA = [-50, 40, 95, 110, 90, 40, -20, -35, -40, -48]
A_SF = [20, 80, 130, 145, 100, 30, -40, -55, -30, 18]
A_SW = [75, 110, 140, 150, 100, 30, -50, -70, -30, 72]
A_T = [-5, 4, 10, 14, 0, -10, -20, -18, -10, -5]
A_YAW = [0, 6, 12, 16, 6, -6, -12, -10, -4, 0]
A_X = [0.0, -1.0, -2.5, -3.0, 1.0, 5.0, 8.0, 8.0, 5.0, 1.0]
A_Z = [0.0, -1.5, -2.0, -2.5, -2.0, -3.0, -5.0, -4.5, -2.5, 0.0]
A_Q = [0.0, -0.04, -0.06, -0.08, 0.06, 0.06, -0.12, -0.06, -0.03, 0.0]


def _a_pose(f):
    return _pose(A_SA[f], A_SF[f], A_SW[f], A_T[f], A_YAW[f], A_X[f], A_Z[f], A_Q[f], FEET_LUNGE[f], f,
                 (1, 2, 3), (4, 5))


# attack B: side sweep. The scoop low behind him on the hold, then flat through the target.
B_SA = [-50, -110, -140, -150, -100, -40, -5, 10, -20, -48]
B_SF = [20, -120, -160, -170, -110, -30, 0, 20, 10, 18]
B_SW = [75, -150, -170, -175, -120, -30, 5, 30, 40, 72]
B_T = [-5, -10, -16, -18, -10, -6, -14, -12, -8, -5]
B_YAW = [0, 20, 32, 38, 10, -14, -28, -30, -14, 0]
B_X = [0.0, -0.5, -1.5, -2.0, 2.0, 5.0, 8.0, 8.0, 5.0, 1.0]
B_Z = [0.0, -3.5, -6.0, -7.0, -6.0, -5.0, -5.0, -4.5, -2.5, 0.0]
B_Q = [0.0, -0.06, -0.08, -0.1, 0.06, 0.06, -0.1, -0.05, -0.03, 0.0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_SA[f], B_SF[f], B_SW[f], B_T[f], B_YAW[f], B_X[f], B_Z[f], B_Q[f], FEET_LUNGE[f], f,
                 (1, 2, 3), (4, 5))


# attack C: handle jab. The scoop turned handle first (cup back) and pulled along his side, then jabbed.
C_SA = [-50, -100, -145, -150, -60, -10, 0, 4, -20, -48]
C_SF = [20, -120, -170, -175, -40, -5, 0, 4, 0, 18]
C_SW = [75, 160, 172, 175, 178, 180, 180, 182, 150, 72]   # cup back: the handle end leads   # the scoop flipped: handle end forward
C_T = [-5, -6, -4, -2, -14, -18, -22, -20, -10, -5]
C_YAW = [0, -8, -14, -16, 4, 12, 16, 14, 6, 0]
C_X = [0.0, 0.0, -1.5, -2.5, 4.0, 8.0, 11.0, 11.0, 6.0, 1.0]
C_Z = [0.0, -2.0, -3.5, -4.0, -4.5, -5.0, -6.0, -5.5, -3.0, 0.0]
C_Q = [0.0, -0.04, -0.06, -0.08, 0.06, 0.04, -0.1, -0.05, -0.02, 0.0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(C_SA[f], C_SF[f], C_SW[f], C_T[f], C_YAW[f], C_X[f], C_Z[f], C_Q[f], FEET_LUNGE[f], f,
                 (1, 2, 3), (4, 5))


SIN = (HR[0] + 0.8, HR[1], HR[2] + 18.0)
SLASH = {"kind": "arc", "joint": "hand_r", "inner": SIN, "outer": CUP, "color": SCOOP,
         "taper": 0.2, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 18}
HANDLE = (HR[0], HR[1], HR[2] - 4.0)
JAB = {"kind": "streak", "joint": "hand_r", "point": HANDLE, "color": B.WOOD, "width_lu": 6.0, "white": 0.35}


def _fx(seed, ground=18.0, point=CUP, a0=-80.0):
    return [{"kind": "burst", "joint": "hand_r", "point": point, "r0_lu": 5.0, "r1_lu": 11.0,
             "n": 5, "a0": a0, "arc": 140.0, "color": "#FFF1C8"},
            {"kind": "dust", "ground": (ground, 0.0), "size_lu": 5.0, "puffs": 3, "seed": seed, "spread": 0.9}]


def _attack_clip():
    ov = {4: [dict(SLASH, **{"from": 3, "band": 0.35, "lines": 4})],     # W2: hollow smears (the floors per frame)
          5: [dict(SLASH, **{"from": 3, "t0": 0.35, "band": 0.35, "lines": 4})],
          6: [dict(SLASH, **{"from": 5, "t1": 1.0, "lines": 2})] + _fx(51)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_a_pose(f) for f in range(10)], M.attack_ms("club"), impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=ov, sequence=list(range(10)) + [0], extra=M.attack_timing("club", holdStep=3))


def _attack_b():
    ov = {4: [dict(SLASH, **{"from": 3, "band": 0.35, "lines": 4})],
          5: [dict(SLASH, **{"from": 3, "t0": 0.35, "band": 0.35, "lines": 4})],
          6: [dict(SLASH, **{"from": 5, "t1": 1.0, "lines": 2})] + _fx(52, a0=-40.0)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(f) for f in range(10)], M.attack_ms("club"), impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=ov, sequence=list(range(10)) + [0], reuse={0: ("attack", 0), 9: ("attack", 9)},
                  extra=M.attack_timing("club", holdStep=3))


def _attack_c():
    ov = {4: [dict(JAB, **{"from": 3})], 5: [dict(JAB, **{"from": 4, "width_lu": 5.0})],
          6: [dict(JAB, **{"from": 5, "width_lu": 4.0})] + _fx(53, ground=22.0, point=HANDLE, a0=-60.0)}
    # item 57 C5: the thrust beat (moves.attack_ms("thrust")) inside the same total and impact
    return M.clip("attack_c", [_c_pose(f) for f in range(10)], M.attack_ms("thrust"), impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=ov, sequence=list(range(10)) + [0], reuse={0: ("attack", 0), 9: ("attack", 9)},
                  extra=M.attack_timing("thrust", holdStep=3))


def _hit(k):
    # item 57 C3 light: knocked back and down, the cap flops
    def recoil(a):
        return {"hand_r": {"r": 14 * a}, "cap": {"r": 14 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D1 v2 "trip" (C10): caught mid-scamper, he stumbles on, trips over his own feet and dives flat onto his front;
# the cask flies out from under his arm, bounces once and comes to rest on its side ahead of him (C7)
DIE_NAME = "d1.trip"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_DIST = round(M.vary(SLUG, "d1.dist", 0.85, 1.0), 3)
DIE_CZ, DIE_LIE = 26.0, 18.0
CASK_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(10.0, -4.0), v0=(150.0, 70.0), floor_z=-34.0,
                        r0=20.0, spin_dps=520.0, g=2200.0, bounce=0.3, lie_at=0.0, lie_every=180.0)


def _die(k):
    p = min(1.0, max(0.0, -M.D1_V2["trip"]["poses"][k]["r"] / 90.0))

    def extra(kk, ctx):
        out = {"hand_r": {"r": -85 * p}}        # the scoop laid flat ahead of him as he dives
        if CASK_FALL[kk] is not None:
            x, z, r = CASK_FALL[kk]
            out.update({"cask": {"hide": True}, "cask_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "trip", STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, dist=DIE_DIST)


def _die_clip():
    land = M.d1v2_land_x("trip", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {5: [M.ground_dust(land, size_lu=7.5, seed=91, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): crouched over the cask, the scoop cocked back over his shoulder, bouncing on his toes
def _ready(f):
    def extra(ctx):
        return scoop_arm(-10 + 4 * ctx["rock"], 40 + 4 * ctx["lift"], 130 - 6 * ctx["lift"])
    guard = merge({k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")},
                  {"torso": {"r": -8}, "head": {"r": 6}, "thigh_r": {"r": 14}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -10}, "hips": {"z": -1.8}},
                  F.expr("grit"), {"brow": {"z": -0.8}})
    return M.ready_v1(f, guard, bob=2.4, rock=1.4, extra=extra)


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
