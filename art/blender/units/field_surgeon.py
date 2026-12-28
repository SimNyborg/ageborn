"""Field Surgeon: Gunpowder Age support (DESIGN A5.4). Heals; pistol shot (proj.musket), ~72 lu.

Look (A11, Gunpowder palette): a round-faced army doctor in a black bicorne worn fore and aft
(a brass edge, a team cockade), little brass spectacles that glint and grey mutton-chop
whiskers, a team coat with cream cuffs under a long cream apron, a cream strap across his
chest to a big team doctor's bag with a cream cross on his near hip (so 'healer' reads at
56 px) and a bone saw hanging at the back of his belt. He carries a stubby flintlock pistol.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`, `kit_medieval.py`):
  idle    moves.idle_v3 (item 57 C4): pushes his spectacles up his nose, then peers over them down the line
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1): the pistol held up by his shoulder,
          barrel to the sky (not the hanging guard), the free arm pumping, planted feet, the bag
          bouncing on his hip, the apron and coat tails flapping late
  attack_b  ARM-EXTENDED AIMED SHOT: turns side-on like a duellist, the free fist on his hip, the
          pistol arm straight out at eye level (the held extreme, against A's hip-level draw),
          cocks, fires, the kick flips the arm up, then blows the smoke as in A
  attack  HIP QUICK-DRAW: he spins the pistol round his finger twice (a hollow ring smear),
          snaps it level at the hip and squints (the held aim), cocks it, fires from the hip
          without aiming (one flash; the ball leaves the per-frame `muzzle` anchor), the kick
          flips it up, and he raises it to his lips and blows the smoke off the barrel
  hit     biped_v2 light (C3): knocked back, the bicorne lifts, the spectacles bounce
  die     deaths_v3 d1.reel (C1, C10): reels round on his heels, the bag swinging out, and drops on his side,
          the spectacles skewed
"""
import math

from ageborn_art import aimed as AIMED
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

SLUG = "field_surgeon"
GAIT_NAME = "biped"
NAME = "Field Surgeon"
HEIGHT_LU = 72
CANVAS = (272, 244)
FEET = (112, 216)
ANCHORS = {"head": (2, 70), "hitCenter": (0, 32), "muzzle": (30, 38)}
NO_RETIME = True

HAIR = "#B8B2A8"      # grey whiskers
HAIR_DK = "#958F86"   # W2: the whiskers' darker roots (two-tone hair)
SHOE = "#3B3432"      # W2: a lit side that separates from the outline (was #2F2B2B)
BAG = "#6E5646"
BREECH = "#76644F"    # W2: lighter breeches (was the dark #4A3B2E)
SAW = "#B6BCC4"
HAT = "#423D3D"       # W2: a mid-value lit side on the black bicorne (was rigs_gunpowder.BLACK)
TRIM = "#D2C9B4"      # W2: the bicorne's lace a dull cream (bright cream on the dark hat was the extras' top highlight)

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Field Surgeon is the bicorne, the coat with its apron and strap, the doctor's bag and the
# pistol: a team-dark band round the bicorne, a team-dark flap on the bag and team-dark wings (the team zone in two
# tones), a team-dark band over the tails' hem, larger brass buttons, brass buttons on the cream cuffs, two-tone
# whiskers, a lighter hat, breeches and shoes (dark materials need a lit side).
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.78       # W2: 0.93 put the extras sheet at highlight 0.103 (the whiskers, apron and steel)
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder round type (jowls, a bulb nose, smiling crescent eyes) with his
# own grey mutton chops and spectacles: the kind surgeon (a soft jaw and a smaller nose: see BUILD)
HEAD_TYPE = H.card("gunpowder", "round", hair=None, beard=None, jaw="soft", nose_k=0.9, tone="brown")
BUILD = "standard"   # (the HD sheet is near a packing step: the round type's jowls and bulb nose 1 lu further out
# than the shipped face packed it at 1.022 x with either build, so a soft jaw and a smaller nose, as for the Friar)
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {B.SKIN: "skin", HAIR: "fur", HAIR_DK: "fur", B.CREAM: "cloth", _FAR(B.CREAM): "cloth",
                  BREECH: "cloth", _FAR(BREECH): "cloth", SHOE: "leather", _FAR(SHOE): "leather", HAT: "cloth",
                  TRIM: "cloth", BAG: "leather", SAW: "iron", B.BRASS: "bronze", B.LEATHER: "leather", B.GUNWOOD: "wood",
                  B.GUNMETAL: "iron", B.IRON: "iron", "team": "cloth"}


def _hat(rig, joint):
    """The bicorne (rigs_gunpowder.bicorne, a lighter black) with a team-dark band round its base (W2)."""
    B.bicorne(rig, joint=joint, c=HAT_C, scale=0.98, trim=TRIM, color=HAT)
    x, y, z = HAT_C
    k = 0.98
    g = KD.band_z((x, y, z + 4.0 * k), (16.5 * k, 3.4 * k, 8.4 * k), z - 0.5 * k, z + 2.4 * k, p=2.5,
                  taper=(1.0, 0.72), grow=0.3)
    look.team_part(rig, joint, g, outline=0.4)

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # pistol: near hand
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)
PMUZ = (HR[0] + 1.2, HR[1] - 0.6, HR[2] - 18.0)   # pistol muzzle (pistol modelled pointing down)
HAT_C = (0.5, 0.0, 57.5)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    G.legs_v3(rig, BREECH, SHOE, stocking=B.CREAM)

    # torso: team coat, long cream apron (bib and skirt), brass buttons, neck cloth
    g = Geo().blob((0, 0, 28.0), (11.8, 10.8, 12.0), p=2.4, taper=(1.1, 0.95))
    g.blob((0, 0, 18.0), (11.4, 10.4, 5.0), p=2.6)
    rig.part("torso", g, team=True)
    g = Geo().blob((0.0, 0, 17.0), (12.0, 11.1, 7.4), p=2.6, taper=(1.14, 1.0))
    g.clip((0, 0, 12.0), (0, 0, -1))
    rig.part("hips", g, team=True)
    g = Geo().blob((5.6, -0.8, 26.0), (7.2, 7.4, 10.6), p=3.0, taper=(1.1, 0.8))
    g.clip((8.6, 0, 0), (-1, 0, 0))
    rig.part("torso", g, B.CREAM)
    g = Geo()
    for z in (32.0, 27.5, 23.0):
        g.sphere((8.4, -8.8, z), 1.3, cuts=3)       # W2: 1.0 -> 1.3 lu (they read at game scale)
    rig.part("torso", g, B.BRASS, finish="metal", outline=0.5)
    g = Geo().blob((1.2, 0, 37.4), (6.8, 7.2, 2.4), p=2.4)
    rig.part("torso", g, B.CREAM)                # neck cloth
    rig.secondary("apron", "hips", (6.0, 0, 17.0), (7.5, 0, 6.0), max_deg=16, gain=1.2)
    rig.rest_offset["apron"] = (0, 0, K.V3_LIFT + 4.0)
    g = Geo().blob((7.8, -0.5, 11.0), (4.0, 9.2, 8.0), p=2.8, taper=(1.0, 1.1))
    g.clip((4.8, 0, 0), (-1, 0, 0))
    rig.part("apron", g, B.CREAM)
    rig.secondary("tails", "hips", (-4.0, 0, 18.0), (-7.5, 0, 6.0), max_deg=16, gain=1.2)
    rig.rest_offset["tails"] = (0, 0, K.V3_LIFT + 4.5)
    tl = Geo().blob((-5.6, 0, 11.5), (5.4, 10.4, 7.8), p=2.6, taper=(0.75, 1.0), rot=(0, 10, 0))
    tf = F.Face(rig, "tails", [tl])
    rig.part("tails", tl, team=True)
    g = G.anchor(tf, Geo(), (-6.6, 12.0), s=0.9)
    rig.part("tails", g, B.CREAM, highlight=False, outline=0)
    g = KD.band_z((-5.6, 0, 11.5), (5.4, 10.4, 7.8), 4.2, 7.0, p=2.6, taper=(0.75, 1.0), rot=(0, 10, 0))
    look.team_part(rig, "tails", g)          # W2: a team-dark hem band
    # the belt and a bone saw hanging at the back hip
    g = Geo().blob((0.4, 0, 19.6), (11.8, 10.9, 1.7), p=3.0)
    rig.part("torso", g, B.LEATHER)
    g = Geo().slab([(-9.0, 18.0), (-3.0, 18.0), (-3.0, 12.6), (-9.0, 11.0)], -11.0, 0.8)
    rig.part("hips", g, SAW, finish="metal", outline=0.5)
    g = Geo().capsule((-10.6, -11.0, 16.6), (-10.6, -11.0, 12.0), 1.4)
    rig.part("hips", g, B.GUNWOOD, outline=0.5)

    # the doctor's bag on a cream strap at the near hip (a cream cross), bouncing late
    g = Geo().capsule((-4.0, -11.0, 38.0), (9.0, -11.5, 30.0), 1.2).capsule((9.0, -11.5, 30.0), (4.0, -13.0, 20.0), 1.2)
    rig.part("torso", g, B.CREAM, outline=0.5)
    rig.secondary("bag", "hips", (3.0, -13.5, 19.0), (3.0, -14.0, 8.0), max_deg=16, gain=1.3)
    rig.rest_offset["bag"] = (0, 0, K.V3_LIFT + 6.0)
    bag = Geo().blob((3.4, -14.2, 12.4), (7.8, 4.4, 6.0), p=3.0, taper=(1.05, 0.86))
    bf = F.Face(rig, "bag", [bag])
    rig.part("bag", bag, team=True)          # a team doctor's bag (keeps 18% team in the jog)
    g = Geo().capsule((-1.2, -15.0, 18.0), (1.4, -15.0, 20.4), 0.9).capsule((1.4, -15.0, 20.4), (5.8, -15.0, 20.4), 0.9)
    g.capsule((5.8, -15.0, 20.4), (8.2, -15.0, 18.0), 0.9)
    g.blob((3.4, -18.4, 16.6), (2.0, 0.8, 1.4), p=2.4)
    rig.part("bag", g, B.IRON, finish="metal", outline=0.6)
    g = Geo()
    c = bf.hit(*K.scr(bf, (3.4, -18.6, 12.0)))
    bf.decal(g, c, [(-1.1, 3.4), (1.1, 3.4), (1.1, -3.4), (-1.1, -3.4)], 0.4)
    bf.decal(g, c, [(-3.4, 1.1), (3.4, 1.1), (3.4, -1.1), (-3.4, -1.1)], 0.4)
    rig.part("bag", g, B.CREAM, highlight=False, outline=0)
    g = KD.band_z((3.4, -14.2, 12.4), (7.8, 4.4, 6.0), 15.4, 18.6, p=3.0, taper=(1.05, 0.86), grow=0.3)
    look.team_part(rig, "bag", g)            # W2: a team-dark flap over the bag's top (two tones)

    # head: round, bald crown with grey whiskers, spectacles, bicorne
    hair = Geo().blob((6.0, -9.8, 43.5), (5.0, 2.8, 5.8), p=2.2)      # mutton chops
    hair.blob((6.0, 9.8, 43.5), (5.0, 2.8, 5.8), p=2.2)
    hair.blob((-6.0, 0, 46.0), (5.6, 10.2, 6.0), p=2.2)
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=HAIR, c=(2, 0, 48.5), r=(11.6, 11.0, 11.4), cx=12.0, cz=49.6,
           nose=(14.0, -0.6, 46.6), eye_dy=(-4.6, 4.4), eye_r=(3.4, 3.2, 4.0), mouth_x=12.8, mouth_dz=-7.6,
           capped=True, extra_geos=[hair], brow_hex=HAIR)
    rig.part("head", hair, HAIR, finish="hair")
    g = Geo()                                  # W2: darker roots along the near mutton chop (two-tone hair)
    for c, r in (((4.6, -11.4, 41.0), (2.4, 1.4, 2.6)), ((8.0, -11.0, 40.2), (2.2, 1.4, 2.4))):
        g.blob(c, r, p=2.2)
    rig.part("head", g, HAIR_DK, finish="hair", outline=0)
    rig.joint("specs", "head", (13.6, 0, 49.6))
    g = Geo()
    for y, ax in ((-5.2, (0.55, -1.0)), (4.4, (1.0, 0.0))):   # round brass spectacles (the near
        # lens turned toward the camera so it reads as a ring, not a line)
        c0 = (13.4, y, 49.7)
        g.lathe([(4.2, -0.4), (4.2, 0.4), (3.2, 0.4), (3.2, -0.4)], c0,
                (c0[0] + ax[0], c0[1] + ax[1], c0[2]), segs=18)
    g.capsule((14.3, -1.2, 50.2), (14.3, 1.0, 50.2), 0.6)
    g.capsule((13.0, -8.4, 50.4), (3.0, -10.6, 51.0), 0.6)
    rig.part("specs", g, B.BRASS, finish="metal", outline=0.4)
    g = Geo().blob((15.0, -8.0, 51.4), (0.6, 1.3, 1.5), p=2.2)       # glint
    rig.part("specs", g, glow="#FFFFFF", outline=0)
    rig.joint("hat", "head", HAT_C)
    _hat(rig, "hat")
    rig.joint("hat_loose", "root", HAT_C, hidden=True)
    _hat(rig, "hat_loose")

    # arms: team sleeves, cream cuffs, thumbs
    for s in ("r", "l"):
        B.arm_parts(rig, s, team_sleeve=True, cuff=B.CREAM)
        y = B.ARM_Y[s]
        g = Geo().blob((2.8, y - 1.4 * (1 if s == "r" else -1), B.HAND_Z + 1.0), (1.6, 1.5, 2.2), p=2.2)
        rig.part(f"hand_{s}", g, B.SKIN, outline=0.5)
        cuff = Geo().blob((0, y, B.HAND_Z + 3.4), (5.0, 5.0, 2.0), p=2.6)   # W2: brass buttons on the cuffs
        GW.studs(rig, f"fore_{s}", [cuff], [(-1.9, B.HAND_Z + 3.4), (1.9, B.HAND_Z + 3.4)], r=1.25)
    for s, y in (("r", -12.4), ("l", 11.8)):
        g = Geo().blob((0, y, 37.0), (5.8, 5.0, 4.4), p=2.4)
        look.team_part(rig, f"arm_{s}", g)                                  # W2: team-dark wings

    # pistol in the near fist, modelled pointing down: a curved wooden grip with a brass
    # butt cap, a long barrel with brass bands, a lock and a hammer; a trigger guard
    hx, hy, hz = HR
    g = Geo().blob((hx - 0.8, hy, hz + 2.0), (2.4, 2.1, 4.2), p=2.6, rot=(0, -22, 0))   # grip
    g.capsule((hx + 0.6, hy - 0.4, hz - 2.0), (hx + 1.0, hy - 0.4, hz - 10.0), 2.0, 1.6)  # stock
    rig.part("hand_r", g, B.GUNWOOD)
    g = Geo().capsule((hx + 1.6, hy - 0.8, hz - 3.0), (PMUZ[0] + 0.6, hy - 0.8, PMUZ[2] + 0.5), 1.45, 1.55)
    g.lathe([(0, 0), (2.1, 0), (2.1, 1.6), (0, 1.6)], (PMUZ[0] + 0.6, hy - 0.8, PMUZ[2] + 1.6),
            (PMUZ[0] + 0.6, hy - 0.8, PMUZ[2]), segs=12)
    rig.part("hand_r", g, B.GUNMETAL, finish="metal", outline=0.8)
    g = Geo().blob((hx + 2.4, hy - 1.6, hz - 1.4), (1.6, 1.1, 2.2), p=2.4)   # lock
    g.sphere((hx - 2.2, hy, hz + 5.4), 1.9, cuts=3)                          # butt cap
    for z in (hz - 8.0, hz - 14.0):
        g.lathe([(1.9, -0.5), (1.9, 0.5)], (hx + 1.2, hy - 0.8, z), (hx + 1.2, hy - 0.8, z + 1.0), segs=10)
    rig.part("hand_r", g, B.BRASS, finish="metal", outline=0.5)
    rig.joint("hammer", "hand_r", (hx + 2.4, hy - 1.6, hz + 1.0))
    g = Geo().capsule((hx + 2.4, hy - 1.6, hz + 0.6), (hx + 3.8, hy - 1.6, hz + 2.8), 0.8)
    rig.part("hammer", g, B.IRON, finish="metal", outline=0.4)
    rig.track("muzzle", "hand_r", PMUZ)
    mx, my, mz = PMUZ
    rig.joint("flash", "hand_r", PMUZ, hidden=True)
    g = Geo().blob((mx, my - 1, mz - 7.0), (3.4, 1.8, 7.6), p=2.0)
    g.blob((mx + 2.4, my - 1, mz - 4.2), (1.9, 1.6, 5.0), p=2.0, rot=(0, -36, 0))
    g.blob((mx - 2.4, my - 1, mz - 4.2), (1.9, 1.6, 5.0), p=2.0, rot=(0, 36, 0))
    rig.part("flash", g, glow=B.FIRE, outline=0)
    g = Geo().blob((mx, my - 2, mz - 4.4), (2.1, 1.6, 4.4), p=2.0)
    rig.part("flash", g, glow=B.FLASH_CORE, outline=0)
    rig.joint("smoke", "hand_r", PMUZ, hidden=True)
    g = Geo()
    for dx, dz, r in ((0, -4, 3.6), (2.6, -8, 3.0), (-2.4, -7, 2.6), (0.5, -11.5, 2.4)):
        g.sphere((mx + dx, my - 2, mz + dz), r, cuts=4)
    rig.part("smoke", g, B.SMOKE, finish="dust", outline=0.8)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.88, 47.49), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at his collar on the near side, where it shows over the shoulder (his chin and his weapon hide the throat
    itself), the white hackle at the back point of the bicorne, away from the team cockade at its front, and the
    crimson sash at the back of the hip, clear of the doctor's bag."""
    rig.mark_spot_at("token", "arm_r", 0.0, 38.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "hat", (-8.0, -2.0, 66.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "torso", -9.0, 22.0, 18.0, 10, "sash", team=True, turn=-20, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. The coat's back half (the
    largest team surface the pistol arm and the bag leave clear), the coat tails, the bicorne; a torn strip from
    the cream apron."""
    rig.damage_spot_at("coat", "torso", -8.0, 26.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("tails", "tails", -10.0, 18.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("hat", "hat", -6.0, 63.0, 5.5, "cloth", fill=HAT)
    rig.damage_spot_at("apron", "apron", 9.0, 13.0, 7.0, "cloth", kind="strip", fill=B.CREAM)



# -- poses ---------------------------------------------------------------------------------
def pistol(a, f, w):
    """Near arm; w = the pistol's barrel direction (it is modelled pointing down)."""
    return B.arm("r", a, f, w, w_rest=-90.0)


def free(a, f, w=None):
    return B.arm("l", a, f, w, w_rest=-90.0)


STANCE = merge(pistol(-78, -58, -70), free(-84, -60), {"torso": {"r": -1}})
SH = (0.0, B.SHOULDER_Z)


def _idle(f):
    # item 57 C4 (moves.idle_v3): on the first breath the far hand comes up and pushes the spectacles up his nose
    # (keys 1-3); on the second he dips his head and peers over the top of them down the line (keys 4-5), the
    # pistol hand easing a beat behind the breath
    push = [0.0, 0.6, 1.0, 0.5, 0.0, 0.0][f]
    peer = [0.0, 0.0, 0.0, 0.0, 1.0, 0.6][f]

    def extra(ctx):
        a, fo = B.ik2(SH, (12.0, 48.0), elbow_down=True)
        p = free(-84 + (a + 84) * push, -60 + (fo + 60) * push)
        return merge(p, {"arm_r": {"r": 2 * ctx["lag"]}, "hand_r": {"r": 4 * ctx["lag"]},
                         "specs": {"z": 0.8 * push - 0.9 * peer}, "head": {"r": 3 * push + 7 * peer},
                         "pupils": {"z": 0.9 * peer}, "brow": {"z": 0.8 * peer}})
    base = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l")}
    return M.idle_v3(f, base, extra=extra, face_blink=F.expr("blink"), blink=3)


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 82 ms -------------
SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
# walk carry: the pistol held up by his shoulder, barrel to the sky
CARRY = merge(pistol(-76, 44, 96), {"torso": {"r": -2}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": 5 * lag}, "arm_r": {"r": 3 * lag}, "specs": {"z": 0.3 * lag},
                "bag": {"r": 8 * lag}, "apron": {"r": 5 * lag}, "tails": {"r": 6 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-9.0, twist=6.0, nod=3.0,
                     arms={"l": K.ArmChain("l")}, extra=extra, report=report)


# attack: 832 ms, the shot (impact) at 333 ms (impactAt 0.4002, as shipped); 11 unique frames
#            twirl twirl twirl HIP-AIM cock | FIRE kick look blow blow holster
ATTACK_MS = [40, 45, 45, 140, 63, 80, 70, 70, 110, 90, 79]
ATTACK_IMPACT = 5
# pistol arm (upper, fore, barrel direction), WORLD degrees
PA = [(-40, 10, -30), (-30, 30, 120), (-30, 30, 290), (-60, -8, -2), (-60, -8, -2),
      (-58, -6, 0), (-40, 30, 40), (-10, 60, 100), (6, 96, 94), (8, 98, 96), (-60, -40, -60)]
FA = [(-84, -60), (-70, -40), (-60, -30), (-50, -10), (-50, -10), (-50, -10), (-55, -20),
      (-70, -40), (-80, -55), (-80, -55), (-84, -60)]
T_R = [-2, -3, -3, -8, -8, -6, 6, 2, -2, -2, -1]
HEAD = [0, -4, -6, -6, -6, -4, 6, 2, -6, -6, 0]
B_X = [0.0, 0.0, 0.5, 1.5, 1.5, 0.5, -3.0, -1.5, 0.0, 0.0, 0.0]
B_Z = [0.0, 0.0, 0.0, -3.0, -3.0, -2.6, -1.0, 0.0, 0.0, 0.0, 0.0]
B_Q = [0.0, 0.03, 0.03, -0.08, -0.07, 0.04, -0.08, 0.02, 0.02, 0.0, 0.0]
TH_R = [0, 4, 8, 22, 22, 22, 16, 10, 6, 6, 0]     # a wide gunslinger stance on the draw
SH_R = [0, 0, -2, -18, -18, -18, -12, -6, -2, -2, 0]
TH_L = [0, -4, -8, -20, -20, -20, -16, -10, -6, -6, 0]
SH_L = [0, 0, -2, -14, -14, -14, -10, -6, -2, -2, 0]


# aimed attacks (queue item 44, ageborn_art/aimed.py): a turn of `turn` degrees up raises the pistol arm about the
# shoulder (the barrel by the whole turn, the forearm by most of it, the upper arm by half at the hip and by all of
# it with the arm extended), leans him back a little and lifts his head with it.
AIM_LEAN, AIM_HEAD = 0.12, 0.3
AIM_W = [0.0, 0.0, 0.3, 0.85, 1.0, 1.0, 0.75, 0.3, 0.0, 0.0, 0.0]    # per unique frame (A); the shot is frame 5
AIM_W_B = [0.0, 0.3, 0.7, 1.0, 1.0, 1.0, 0.75, 0.3, 0.0, 0.0, 0.0]   # B (frames 0 and 8-10 are A's)


def _attack_pose(f, turn=0.0):
    t = T_R[f] + AIM_LEAN * turn
    a, fo, w = PA[f]
    a, fo, w = a + 0.5 * turn, fo + 0.85 * turn, w + turn
    fa, ff = FA[f]
    pose = merge(pistol(a - t, fo - t, w - t), free(fa - t, ff - t), {
        "torso": {"r": t},
        "head": {"r": HEAD[f] - 0.4 * t + AIM_HEAD * turn},
        "thigh_r": {"r": TH_R[f]}, "shin_r": {"r": SH_R[f]},
        "thigh_l": {"r": TH_L[f]}, "shin_l": {"r": SH_L[f]},
        "hammer": {"r": [0, 0, 0, 0, 38, 0, 0, 0, 0, 0, 0][f]},
        "flash": {"show": f == 5},
        "smoke": {"show": f in (6, 7, 8), "s": [1, 1, 1, 1, 1, 1, 0.8, 1.0, 1.25, 1, 1][f],
                  "z": [0, 0, 0, 0, 0, 0, 0, -1.5, -4.0, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=B_X[f], z=B_Z[f], q=B_Q[f]))
    if f in (3, 4):
        pose = merge(pose, F.expr("squeeze", "grit"), {"brow": {"z": -0.8}})
    elif f == 5:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif f in (8, 9):
        pose = merge(pose, F.expr("blink", "o"))
    elif f == 6:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.2}})
    return pose


GRIP = (HR[0], HR[1], HR[2])


def _attack_clip():
    twirl = {"kind": "arc", "joint": "hand_r", "inner": GRIP, "outer": PMUZ, "color": "#8C949E",
             "taper": 0.0, "white": 0.4, "t0": 0.0, "t1": 1.0, "lines": 2, "samples": 18, "band": 0.42}
    ov = {
        1: [dict(twirl, **{"from": 0})],
        2: [dict(twirl, **{"from": 1})],
        5: [{"kind": "burst", "joint": "hand_r", "point": (PMUZ[0], PMUZ[1], PMUZ[2] - 6.0), "r0_lu": 7.0,
             "r1_lu": 12.0, "n": 5, "a0": -60.0, "arc": 120.0, "color": "#FFF4D6"}],
        8: [{"kind": "rings", "joint": "head", "point": (15.0, 0.0, 42.0), "radii_lu": (4.0, 7.0),
             "a0": -40.0, "a1": 40.0, "color": "#FFF4D6"}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], ATTACK_MS, impact=ATTACK_IMPACT,
                  overlays=ov)


# -- attack B: arm-extended aimed shot (ANIM_SPEC appendix B) ------------------------------------
# unique frames: 0 = A's first twirl, 1 turns side-on, 2 raises the arm, 3 AIM (held: the arm
# straight out at eye level, the free fist on his hip), 4 cock, 5 FIRE, 6 kick (the arm flips up),
# 7 lowers toward his lips, 8-10 = A (blow, blow, holster). Same steps as A.
#        side-on        raise          AIM            cock           FIRE           kick           lower
PB = [(-50, -20, -10), (-10, 2, 6), (12, 12, 10), (12, 12, 10), (14, 14, 14), (36, 66, 74), (8, 92, 96)]
TB = [-2, -1, 2, 2, 2, 8, 2]
HB = [0, -3, -6, -6, -5, 6, 0]
YB = [4, 8, 10, 10, 10, 8, 2]
XB = [0.0, 0.5, 0.5, 0.5, 0.0, -3.5, -1.0]
QB = [0.0, 0.02, -0.03, -0.04, 0.04, -0.08, 0.02]
FTB = [((4.0, 0, 0), (-4.0, 0, 0)), ((6.0, 0, 0), (-6.0, 0, 0)), ((7.0, 0, 0), (-7.0, 0, 0)),
       ((7.0, 0, 0), (-7.0, 0, 0)), ((7.0, 0, 0), (-7.0, 0, 0)), ((5.0, 0, 0), (-10.0, 0, -8)),
       ((4.0, 0, 0), (-6.0, 0, 0))]
HIP = (6.0, 22.0)   # the free fist on the hip (torso space)


def _b_pose(k, turn=0.0):
    t = TB[k] + AIM_LEAN * turn
    a, fo, w = PB[k]
    a, fo, w = a + turn, fo + turn, w + turn       # the extended arm pivots at the shoulder
    fa, ff = B.ik2(SH, HIP, elbow_down=False)
    pose = merge(pistol(a - t, fo - t, w - t), free(fa, ff), {
        "torso": {"r": t, "rz": YB[k]},
        "head": {"r": HB[k] - 0.4 * t + AIM_HEAD * turn, "rz": -0.7 * YB[k]},
        "hammer": {"r": 38 if k == 3 else 0},
        "flash": {"show": k == 4},
        "smoke": {"show": k in (5, 6), "s": [1, 1, 1, 1, 1, 0.8, 1.1][k]},
    }, M.body_about((0, 0, 22), x=XB[k], q=QB[k]))
    r, l = FTB[k]
    pose = G.plant(RIG, pose, LEGS, r=r, l=l)
    if k in (2, 3):
        pose = merge(pose, F.expr("squeeze", "grit"), {"brow": {"z": -0.8}})
    elif k == 4:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif k == 5:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.2}})
    return pose


def _attack_b():
    ov = {
        4: [{"kind": "burst", "joint": "hand_r", "point": (PMUZ[0], PMUZ[1], PMUZ[2] - 6.0), "r0_lu": 7.0,
             "r1_lu": 12.0, "n": 5, "a0": -60.0, "arc": 120.0, "color": "#FFF4D6"}],
    }
    poses = [_b_turned(u, 0.0) for u in range(11)]
    ov = {k + 1: v for k, v in ov.items()}
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", poses, ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov, reuse=reuse,
                  extra={"holdStep": 3})


def _b_turned(u, t):
    """B's unique pose u (A's first twirl, B's own 1-7, A's 8-10) turned t degrees up."""
    return _attack_pose(0) if u == 0 else _b_pose(u - 1, t) if u <= 7 else _attack_pose(u)


def _hit(k):
    # item 57 C3 light: knocked back, the bicorne lifts, the spectacles bounce on his nose
    def recoil(a):
        return {"arm_r": {"r": 14 * a}, "hat": {"z": 3.0 * max(a, 0), "r": 8 * a}, "specs": {"z": 1.2 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die (C1, C10; deaths_v3 "d1.reel", unused by the other Gunpowder troops): struck, he reels round on his heels with
# the bag swinging out on its strap, staggers a half turn and drops on his side; the bicorne tips over his ear and
# the spectacles end skewed across his face (the dizzy end of his old sit, now a fall)
DIE_NAME = "d1.reel"
DIE_CZ, DIE_LIE = 26.0, 10.0


def _die(k):
    def extra(kk, ctx):
        f = ctx["flail"]
        tip = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.0, 1.0][kk]
        return {"bag": {"x": 4.0 * f, "z": 3.0 * f}, "hat": {"r": 20 * tip, "x": 1.5 * tip, "z": -1.0 * tip},
                "specs": {"z": -1.0 * tip, "r": 14 * tip}}
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    face=lambda kk, c: (F.expr("squeeze", "o") if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 2.0}}) if kk < c else
                                        F.expr("spiral", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {6: [M.ground_dust(land, size_lu=8.5, seed=147, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (both attacks; the extras sheet)
    aimed_a = AIMED.variants(RIG, attack, _attack_pose, AIM_W, aims=("up45", "up70"))
    aimed_b = AIMED.variants(RIG, attack_b, _b_turned, AIM_W_B, aims=("up45", "up70"))
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    return M.check_variants(M.check_contract_v2(cl, attack_ms=832, attack_impact_at=0.4002))
