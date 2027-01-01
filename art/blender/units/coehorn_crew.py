"""Coehorn Crew: Gunpowder Age rare Long range (CONTENT_PLAN 5.4, DESIGN H6). A two-man hand mortar, ~66 lu.

Look (A11, Gunpowder palette): two artillerymen carrying a little bronze-dark coehorn mortar on a
wooden bed slung between two carrying poles. The front gunner (the full figure) wears a team round
cap with a cream band, a team jacket with a cream crossbelt and a powder flask, cream trousers and
black gaiters; the mate behind him (a smaller, simpler figure) wears a team knitted cap and a team
waistcoat and carries a smoking linstock.

"A viewer expects one gunner to hold the little mortar while the other touches the fuse: thump, both
duck; and the two to jog with it slung between them."

Animation (ANIM_SPEC G1 jog for both men, appendix B for artillery: aimed shot, quick shot):
  idle      moves.idle_v3 medium (item 57 C4): the gunner peers at the range, the mate blows on the match
  walk      walk v3 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s), both men's feet planted by
            IK on one gait (the mate half a step behind), the mortar swinging on its poles
  attack    AIMED SHOT: they set the mortar down, the gunner kneels and tips it to the range while the
            mate reaches the linstock to the vent (the held extreme, a fuse-fizz hold loop), THUMP
            (a flash and a puff from the mouth, the bed hops), both duck with hands over ears, then
            the gunner drops in a new shell
  attack_b  QUICK SHOT: the mate touches it off at arm's length while the gunner simply turns away
            and covers his ears, standing (a tall silhouette against A's kneel)
  hit       biped_v2 light (C3): the gunner is knocked back, the mate flinches
  die       d1.blast timing (C1, C10): the charge cooks off in the bed; both men are popped up and land on
            their seats, then keel over backward, the mortar hopping and tipping between them
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import colors as CL
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import gait as GT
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

SLUG = "coehorn_crew"
GAIT_NAME = "biped"
NAME = "Coehorn Crew"
HEIGHT_LU = 66
CANVAS = (460, 300)
FEET = (280, 262)
ANCHORS = {"head": (2, 64), "hitCenter": (-8, 30), "muzzle": (2, 40)}  # shells leave over the gunner's head
NO_RETIME = True

SHOE = "#3B3432"         # W2: a lit side that separates from the outline (was #2E2A2A)
GAITER = "#38383E"       # W2: a lit side on the black gaiters (was rigs_gunpowder.BLACK)
MORTAR = "#6A645C"       # W2: the coehorn's metal with a lit side (was #5E5850)
BED = "#6A5646"          # W2: the bed's wood with a lit side (was #5A4A3C)
HAIR_LT = "#76665A"      # W2: lighter tufts in the gunner's hair
FLASK = "#8C7C64"

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Coehorn Crew is the gunner's coat and cap, the mate's waistcoat and cap and the little
# mortar on its bed: brass buttons and a team-dark skirt band on the gunner's coat, team-dark wings, a team-dark cap
# on the mate (the team zones in two tones), iron straps and brass trunnion caps on the bed, a lighter mortar, bed,
# gaiters and shoes (dark materials need a lit side), lighter tufts in the gunner's hair. The smoke of item 40 rises
# from the mortar's bed, low and ahead of both men's heads on every frame (a soldier family smokes, it never burns).
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.93
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder bruiser (a square jaw, a broken nose, small deep-set eyes) with
# stubble: the mortar's gunner, eyes open on his aim (REVIEW job 8: the age's half-lidded slits repeated), a standard
# build
HEAD_TYPE = H.card("gunpowder", "bruiser", hair=None, beard="stubble", lid=0.05, tone="rosy")
BUILD = "standard"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {B.SKIN: "skin", B.HAIR: "fur", HAIR_LT: "fur", B.CREAM: "cloth", _FAR(B.CREAM): "cloth",
                  GAITER: "leather", _FAR(GAITER): "leather", SHOE: "leather", _FAR(SHOE): "leather",
                  B.BLACK: "leather", B.BRASS: "bronze", _FAR(B.BRASS): "bronze", B.LEATHER: "leather",
                  FLASK: "bone", MORTAR: "iron", BED: "wood", B.WOOD: "wood", B.IRON: "iron",
                  "team": "cloth"}
COAT = ((0, 0, 28.0), (10.6, 9.8, 11.4))     # the gunner's coat blob (centre, radii)
MATE_X = -30.0                       # the mate's hips (character space)
MORT = (14.0, 0.0, 18.0)             # the mortar sits in front of the gunner (carried height)
MOUTH = (MORT[0] + 3.0, MORT[1], MORT[2] + 8.0)
HAT_C = (1.0, 0.0, 57.0)


def _cap(rig, joint):
    x, y, z = HAT_C
    g = Geo().blob((x - 1.0, y, z + 1.6), (11.6, 11.2, 5.8), p=2.4)
    g.clip((x, y, z - 1.0), (0, 0, -1))
    rig.part(joint, g, team=True)
    g = Geo().lathe([(11.0, 0), (11.6, 0.3), (11.6, 2.0), (11.0, 2.3)], (x, y, z - 1.4), segs=24)
    rig.part(joint, g, B.CREAM, outline=0.5)
    g = Geo().blob((x + 9.0, y, z - 1.2), (5.0, 8.0, 0.9), p=2.6)
    g.clip((x + 1.0, 0, 0), (-1, 0, 0))
    rig.part(joint, g, B.BLACK, finish="gloss", outline=0.5)


RIG = None


def _mate(rig):
    """The mate: a simpler second figure (hips, torso, head with dot eyes, arms, IK legs)."""
    mx = MATE_X
    rig.joint("m_hips", "body", (mx, 0, 15.0))
    rig.joint("m_torso", "m_hips", (mx, 0, 17.0))
    for s, y in (("r", -4.6), ("l", 4.6)):
        k = 1.0 if s == "r" else 0.8
        rig.joint(f"m_thigh_{s}", "m_hips", (mx, y, K.V3_THIGH_Z - 1.0))
        rig.joint(f"m_shin_{s}", f"m_thigh_{s}", (mx + 0.5, y, K.V3_KNEE_Z - 0.6))
        rig.joint(f"m_foot_{s}", f"m_shin_{s}", (mx + 1.0, y, K.V3_ANKLE_Z))
        from ageborn_art import colors as C
        g = Geo().capsule((mx, y, K.V3_THIGH_Z - 1.0), (mx + 0.5, y, K.V3_KNEE_Z - 0.6), 4.0, 3.6)
        rig.part(f"m_thigh_{s}", g, C.scale(B.CREAM, k))
        g = Geo().capsule((mx + 0.5, y, K.V3_KNEE_Z - 0.6), (mx + 1.0, y, K.V3_ANKLE_Z + 0.4), 3.4, 3.2)
        rig.part(f"m_shin_{s}", g, C.scale(GAITER, k))
        g = Geo().blob((mx + 2.5, y, 2.3), (3.8, 3.8, 2.3), p=2.8, taper=(1.02, 0.86))
        rig.part(f"m_foot_{s}", g, C.scale(SHOE, k), finish="gloss")
    g = Geo().blob((mx, 0, 26.0), (8.8, 8.2, 9.0), p=2.4, taper=(1.05, 0.95))
    rig.part("m_torso", g, team=True)                                # team waistcoat
    g = Geo().blob((mx + 0.4, 0, 18.4), (8.6, 8.0, 3.6), p=2.6)
    rig.part("m_torso", g, B.CREAM)
    rig.joint("m_head", "m_torso", (mx + 1.0, 0, 34.0))
    hd = Geo().blob((mx + 1.4, 0, 41.0), (8.6, 8.2, 8.4), p=2.3)
    hd.blob((mx + 10.2, -0.4, 40.0), (2.6, 2.4, 2.6), p=2.0)
    rig.part("m_head", hd, B.SKIN)
    g = Geo()
    for y in (-3.4, 3.2):
        g.blob((mx + 8.6, y, 42.6), (1.4, 1.2, 1.9), p=2.2)
    rig.part("m_head", g, B.PUPIL, outline=0, highlight=False)       # dot eyes
    g = Geo().blob((mx + 0.6, 0, 46.0), (8.8, 8.6, 5.0), p=2.4)
    g.clip((0, 0, 44.4), (0, 0, -1))
    g.blob((mx - 6.0, 0, 47.8), (2.8, 2.8, 2.4), p=2.2)
    look.team_part(rig, "m_head", g)                                 # knitted cap (W2: team-dark)
    # arms holding the poles / the linstock
    for s, y in (("r", -9.4), ("l", 9.0)):
        rig.joint(f"m_arm_{s}", "m_torso", (mx, y, 31.0))
        rig.joint(f"m_fore_{s}", f"m_arm_{s}", (mx, y, 24.0))
        g = Geo().capsule((mx, y, 31.0), (mx, y, 24.0), 3.4, 3.0)
        rig.part(f"m_arm_{s}", g, B.CREAM)
        g = Geo().capsule((mx, y, 24.0), (mx, y, 18.6), 3.0, 2.8)
        g.blob((mx + 0.3, y, 17.6), (3.4, 3.2, 3.4), p=2.3)
        rig.part(f"m_fore_{s}", g, B.SKIN)
    rig.joint("linstock", "m_fore_r", (mx, -10.0, 18.0))
    g = Geo().capsule((mx, -10.4, 16.0), (mx, -10.4, 34.0), 0.8)
    rig.part("linstock", g, B.WOOD, outline=0.5)
    g = Geo().sphere((mx, -10.8, 34.6), 1.3, cuts=3)
    rig.part("linstock", g, glow="#FFE3B0", outline=0)


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    G.legs_v3(rig, B.CREAM, SHOE, stocking=GAITER, gaiter_buttons=B.BRASS, thigh_r=4.4)

    coat = Geo().blob((0, 0, 28.0), (10.6, 9.8, 11.4), p=2.4, taper=(1.06, 0.95))
    coat.blob((0, 0, 18.8), (10.2, 9.4, 4.6), p=2.6)
    rig.part("torso", coat, team=True)
    g = Geo().capsule((1.0, -10.0, 37.0), (10.4, 1.0, 22.0), 1.6)
    rig.part("torso", g, B.CREAM, outline=0.6)                       # crossbelt
    g = Geo().blob((-6.0, 9.0, 21.0), (2.4, 2.0, 4.0), p=2.4, rot=(0, 20, 0))
    rig.part("torso", g, FLASK, outline=0.5)                         # powder flask
    g = Geo().blob((0.4, 0, 19.8), (10.6, 9.8, 1.6), p=3.0)
    rig.part("torso", g, B.LEATHER)
    # W2: brass buttons down the coat's front and a team-dark band round the coat's skirt
    GW.studs(rig, "torso", [Geo().blob(*COAT, p=2.4, taper=(1.06, 0.95))], [(9.6, 33.0), (10.2, 28.6), (9.8, 24.2)],
             r=1.35)
    g = KD.band_z((0, 0, 18.8), (10.2, 9.4, 4.6), 14.4, 16.6, p=2.6)
    look.team_part(rig, "torso", g)

    hair = Geo().blob((-5.6, 0, 47.0), (6.0, 10.6, 6.6), p=2.2)
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=B.HAIR, c=(2, 0, 48.6), r=(11.6, 11.0, 11.4), cx=12.2, cz=50.0,
           nose=(14.2, -0.6, 47.0), eye_dy=(-4.6, 4.4), eye_r=(3.8, 3.6, 4.5), mouth_x=13.6, mouth_dz=-8.4,
           capped=True, extra_geos=[hair], brow_hex=B.HAIR)
    rig.part("head", hair, B.HAIR, finish="hair")
    hf = F.Face(rig, "head", [Geo().blob((-5.6, 0, 47.0), (6.0, 10.6, 6.6), p=2.2)])
    g = Geo()                                  # W2: lighter rounded tufts (two-tone hair, W1 review)
    for (hx_, hz_), r in (((-8.0, 49.2), (2.3, 1.6, 2.2)), ((-9.8, 44.6), (2.2, 1.6, 2.3)),
                          ((-5.4, 42.2), (2.1, 1.6, 2.0))):
        g.blob(tuple(hf.hit(hx_, hz_)), r, p=2.2)
    rig.part("head", g, HAIR_LT, finish="hair", outline=0)
    rig.joint("hat", "head", HAT_C)
    _cap(rig, "hat")
    rig.joint("hat_loose", "root", HAT_C, hidden=True)
    _cap(rig, "hat_loose")
    for s in ("r", "l"):
        B.arm_parts(rig, s, team_sleeve=True, cuff=B.CREAM)
        g = Geo().blob((0, B.ARM_Y[s] * 1.02, 37.0), (5.6, 5.0, 4.4), p=2.4)
        look.team_part(rig, f"arm_{s}", g)                           # W2: team-dark wings

    _mate(rig)

    # the coehorn: a stubby mortar on a little wooden bed with handles, slung on two poles
    rig.joint("mortar", "body", MORT)
    rig.rest_scale["mortar"] = 1.35
    mx, my, mz = MORT
    g = Geo().blob((mx, my, mz - 2.0), (8.0, 6.0, 2.6), p=3.0)
    for y in (-7.0, 7.0):
        g.capsule((mx - 12.0, y, mz - 1.0), (mx + 12.0, y, mz - 1.0), 1.0)       # carrying poles
    rig.part("mortar", g, BED, outline=0.6)
    # W2: two iron straps round the bed and brass caps on the trunnions
    g = Geo()
    for dx in (-5.0, 5.0):
        g.blob((mx + dx, my, mz - 2.0), (0.8, 6.3, 2.9), p=3.0)
    rig.part("mortar", g, B.IRON, finish="metal", outline=0.3)
    g = Geo()
    for y in (-4.9, 4.9):
        g.blob((mx - 0.6, y, mz + 0.8), (1.6, 0.7, 1.6), p=2.4)
    rig.part("mortar", g, B.BRASS, finish="metal", outline=0.4)
    ax = (math.cos(math.radians(55)), 0, math.sin(math.radians(55)))
    p0 = (mx - ax[0] * 3.0, my, mz + 0.5 - ax[2] * 3.0)
    p1 = (mx + ax[0] * 8.0, my, mz + 0.5 + ax[2] * 8.0)
    g = Geo().lathe([(4.6, 0), (4.4, 6.0), (3.6, 9.0), (4.2, 10.6), (3.0, 11.0)], p0, p1, segs=18)
    rig.part("mortar", g, MORTAR, finish="metal", outline=0.8)
    g = Geo().lathe([(4.8, -0.8), (5.1, 0), (4.8, 0.8)], (p0[0] + ax[0] * 2.0, my, p0[2] + ax[2] * 2.0),
                    (p0[0] + ax[0] * 3.6, my, p0[2] + ax[2] * 3.6), segs=18)
    rig.part("mortar", g, team=True, outline=0.4)                    # a team band on the barrel
    mouth = (p1[0], my, p1[2])
    rig.track("muzzle", "mortar", mouth)
    rig.joint("flash", "mortar", mouth, hidden=True)
    g = Geo().blob((mouth[0] + ax[0] * 5.0, my - 1, mouth[2] + ax[2] * 5.0), (4.0, 2.0, 6.4), p=2.0, rot=(0, -35, 0))
    rig.part("flash", g, glow=B.FIRE, outline=0)
    g = Geo().blob((mouth[0] + ax[0] * 3.0, my - 2, mouth[2] + ax[2] * 3.0), (2.4, 1.6, 3.6), p=2.0, rot=(0, -35, 0))
    rig.part("flash", g, glow=B.FLASH_CORE, outline=0)
    G.smoke_cloud(rig, "root", (mouth[0] + 6.0, -14.0, mouth[2] + 10.0), size=1.0)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.84, 48.37))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig, mouth)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at the front gunner's throat, the white hackle on the side of his round cap and the crimson sash at his near hip
    (his mate and the carrying poles hide the back of it)."""
    rig.mark_spot_at("token", "torso", 5.0, 33.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "hat", (-5.0, -2.0, 63.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "torso", 5.0, 22.0, 18.0, 10, "sash", team=True, turn=-20, surface=False)


def _damage_spots(rig, mouth):
    """Damage spots (queue item 40 section 3.3: two soldiers with a small machine): never on faces or skin. The
    gunner's coat skirt and the mate's waistcoat (team, clear of their arms in every frame), the mortar's bed
    (wood), a strip from the mate's cream shirt; two smoke emitters on the mortar for stages 2 and 3 (a soldier
    family smokes but does not burn: DAMAGE's fire is the vehicles'). The first sits on the bed's front end, low in
    every clip and about 24 lu ahead of the gunner's head, so the smoke rises in front of the mortar, clear of the
    crew's faces; the second, at the mouth, keeps the smoke rising above the little gun."""
    rig.damage_spot_at("coat", "torso", 3.0, 18.0, 7.0, "cloth", team=True)     # clear of the arms in every frame
    rig.damage_spot_at("mate", "m_torso", -36.0, 22.0, 6.0, "cloth", team=True)
    rig.damage_spot_at("bed", "mortar", 6.0, 14.0, 5.0, "wood", fill=BED)
    rig.damage_spot_at("shirt", "m_torso", -30.0, 17.0, 6.0, "cloth", kind="strip", fill=B.CREAM)
    rig.damage_spot_at("smoke", "mortar", 32.0, 19.0, 5.0, "smoke", kind="emit", fill=BED)
    rig.damage_spot("smoke_top", "mortar", (mouth[0], 0.0, mouth[2] + 1.5), 5.0, "smoke", kind="emit",
                    normal=(0, 0, 1))


# -- poses ---------------------------------------------------------------------------------
LEGS = K.legs_ik()
M_LEGS = {s: GT.Leg(f"m_thigh_{s}", f"m_shin_{s}", (MATE_X + 1.0, y, K.V3_ANKLE_Z), foot=f"m_foot_{s}",
                    toe=(MATE_X + K.V3_TOE, y, 0.3), heel=(MATE_X + K.V3_HEEL, y, 0.3))
          for s, y in (("r", -4.6), ("l", 4.6))}
# both men hold the poles behind / in front of them
CARRY_MAIN = merge(B.arm("r", -112, -100), B.arm("l", -110, -96), {"torso": {"r": -4}})


def _mate_arms(ra=-70, rf=-50, la=-64, lf=-46, mz=0.0, lean=0.0, link=0.0):
    pose = {"m_arm_r": {"r": ra + 90}, "m_fore_r": {"r": rf - ra}, "m_arm_l": {"r": la + 90},
            "m_fore_l": {"r": lf - la}, "m_hips": {"z": mz}, "m_torso": {"r": lean}, "linstock": {"r": link}}
    return pose


STANCE = merge(CARRY_MAIN, _mate_arms(), {"mortar": {"z": -14.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3, medium): the mortar rests between them. On the first breath the gunner shades his
    # eyes and peers down the range (keys 1-3), on the second the mate blows on the linstock's slow match (keys 3-5)
    peer = [0.0, 0.4, 1.0, 0.8, 0.2, 0.0][f]
    blow = [0.0, 0.0, 0.0, 0.5, 1.0, 0.4][f]

    def extra(ctx):
        return merge(_mate_arms(ra=-30 + 30 * blow, rf=60 + 40 * blow, link=-20 * blow, mz=0.6 * ctx["lag"],
                                lean=2 * ctx["c"]),
                     {"head": {"r": -4 * peer}, "pupils": {"x": 0.8 * peer}, "arm_l": {"r": 60 * peer},
                      "fore_l": {"r": 70 * peer}, "m_head": {"r": -8 * blow + 2 * ctx["lag"]}, "mortar": {"z": -14.0}})
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=1)


SPEED = 75.0
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
# the mate's feet on the same gait, a quarter cycle behind
GAIT.feet["mr"] = (M_LEGS["r"], 0.25 - 0.03, MATE_X + 1.6, M_LEGS["r"].end.z)
GAIT.feet["ml"] = (M_LEGS["l"], 0.75 - 0.03, MATE_X + 1.6, M_LEGS["l"].end.z)


def _walk(f, report=None):
    p = 2 * math.pi * f / 8

    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        mb = -2.0 + 2.0 * math.cos(2 * (p - math.pi / 4))   # the mate bobs on his own beat
        return merge(_mate_arms(ra=-40, rf=-20, la=-36, lf=-18, mz=mb, lean=-6 + 2 * math.cos(2 * p)),
                     {"mortar": {"z": 0.6 * lag, "r": 4 * math.sin(p)}, "m_head": {"r": 3 * math.sin(p - 1.0)}})
    return M.walk_v3(RIG, f, CARRY_MAIN, GAIT, legs=LEGS, lean=-6.0, twist=5.0, nod=3.0, extra=extra, report=report)


# attack A: aimed shot (moves.SMALL_MELEE_MS, impact 6, hold step 3 looping with 2: the fuse fizz)
#        read  set   kneel HOLD  fizz  touch THUMP duck  rise  load  settle
A_KN = [0.0, 0.4, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.6, 0.2, 0.0]
A_MR = [(-70, -50), (-40, 0), (-10, 20), (-4, 24), (-2, 26), (0, 28), (60, 120), (70, 130), (20, 60), (-40, -20), (-70, -50)]
A_ML = [(-64, -46), (-60, -30), (-50, -20), (-50, -20), (-50, -20), (-50, -20), (66, 126), (72, 132), (0, 30), (-50, -30), (-64, -46)]
A_MAIN = [(-112, -100), (-80, -60), (-50, -20), (-44, -16), (-44, -16), (-44, -16), (70, 125), (74, 130), (-30, 10), (-10, 50), (-112, -100)]
A_LEAN = [0, 6, 10, 12, 12, 12, 18, 20, 8, 4, 0]
A_MORZ = [-14, -14, -14, -14, -14, -14, -12.5, -14, -14, -14, -14]


def _kneel(k):
    return merge({
        "thigh_r": {"r": 88 * k}, "shin_r": {"r": -92 * k}, "foot_r": {"r": 4 * k},
        "thigh_l": {"r": -4 * k}, "shin_l": {"r": -96 * k}, "foot_l": {"r": -30 * k},
    }, M.body_about((0, 0, 22), z=-10.5 * k))


def _a_pose(f):
    ma, mf = A_MAIN[f]
    ra, rf = A_MR[f]
    la, lf = A_ML[f]
    pose = merge(B.arm("r", ma, mf), B.arm("l", ma + 4, mf + 4), _kneel(A_KN[f]),
                 _mate_arms(ra=ra, rf=rf, la=la, lf=lf, lean=A_LEAN[f], link=-40 if 2 <= f <= 5 else 0,
                            mz=[0, 0, -1, -2, -2, -2, -4, -4, -2, 0, 0][f]), {
        "torso": {"r": [-4, -6, -8, -10, -10, -10, 14, 16, 4, -6, -4][f]},
        "head": {"r": [0, 2, 4, 6, 6, 6, 10, 12, 0, -4, 0][f]},
        "mortar": {"z": A_MORZ[f], "r": [0, 0, 2, 3, 3, 3, -4, 2, 0, 0, 0][f]},
        "flash": {"show": f == 6},
        "smoke": {"show": f in (7, 8), "z": [0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0][f]},
        "m_head": {"r": [0, 0, 6, 8, 8, 8, 20, 22, 6, 0, 0][f]},
    })
    if f in (6, 7):
        pose = merge(pose, F.expr("squeeze", "o"))
    elif f in (3, 4, 5):
        pose = merge(pose, F.expr("grit"))
    return pose


def _ov_a():
    return {6: [{"kind": "burst", "joint": "mortar", "point": MOUTH, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6,
                 "a0": 20.0, "arc": 100.0, "color": "#FFF4D6"},
                {"kind": "dust", "ground": (MORT[0], 0.0), "size_lu": 7.0, "puffs": 4, "seed": 151, "spread": 1.2}],
            4: [{"kind": "burst", "joint": "mortar", "point": (MORT[0] - 3.0, 0, MORT[2] + 3.0), "r0_lu": 1.5,
                 "r1_lu": 4.0, "n": 4, "a0": 60.0, "arc": 120.0, "color": "#FFE3B0"}]}


def _attack_clip():
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=_ov_a(), extra={"holdStep": 3, "holdLoop": [2, 3]})


# attack B: quick shot: the gunner stands and turns away covering his ears, the mate at arm's length
def _b_pose(f):
    if f in (0, 1, 8, 9, 10):
        return _a_pose(f)
    ra, rf = [(0, 0), (0, 0), (10, 10), (14, 12), (14, 12), (16, 14), (60, 120), (70, 130)][f]
    pose = merge(B.arm("r", 80, 150), B.arm("l", 80, 150),
                 _mate_arms(ra=ra, rf=rf, la=70, lf=130, lean=-4 if f < 6 else 16, link=-30 if 2 <= f <= 5 else 0), {
        "torso": {"r": 10, "rz": 30}, "head": {"r": 8, "rz": 40},
        "mortar": {"z": -14.0 if f != 6 else -12.0},
        "flash": {"show": f == 6}, "smoke": {"show": f == 7},
        "m_head": {"r": 10 if f >= 6 else -4},
    })
    pose = G.plant(RIG, pose, LEGS, r=(5.0, 0, 0), l=(-5.0, 0, 0), max_drop=2.0)
    return merge(pose, F.expr("squeeze", "o" if f >= 6 else "grit"))


def _attack_b():
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=_ov_a(), reuse=reuse, extra={"holdStep": 3, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 light (biped_v2): the gunner is knocked back, his cap lifts; the mate flinches behind him
    def recoil(a):
        return {"hat": {"z": 3.0 * max(a, 0), "r": 8 * a}, "m_torso": {"r": 9 * a}, "m_head": {"r": 12 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, arms=False)


# die (C1, C10; deaths_v3 "d1.blast" timing, unused by the other Gunpowder troops): the charge cooks off in the bed.
# The flash, both men flinch; they are popped up off their feet, the gunner higher (he is over the bed), come down on
# their seats with the legs out (the contact step, dust), bounce and keel over backward, the gunner's cap tipped over
# his eyes. The mortar hops on its bed and tips back. (The rig's two men share one body root, so the poses are the
# unit's own on the path's timing; `DIE_PATH` is the gunner's turn for the strobe.)
DIE_NAME = "d1.blast"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
#        flash  pop   top   down  SEAT  bounce keel  back
G_HZ = [-2.0, 5.0, 9.0, 4.0, -9.0, -8.0, -10.0, -11.0]
G_HX = [0.0, -2.0, -4.0, -6.0, -7.0, -7.0, -7.0, -7.0]
G_HR = [-4.0, 10.0, 18.0, 26.0, 30.0, 24.0, 54.0, 80.0]
M_HZ = [-1.0, 3.0, 5.0, 2.0, -8.0, -7.0, -9.0, -10.0]
M_HR = [-2.0, 8.0, 14.0, 22.0, 28.0, 22.0, 48.0, 74.0]
SIT = [0.0, 0.2, 0.3, 0.6, 1.0, 1.0, 1.0, 1.0]
FL = [0.3, 1.0, 0.9, 0.6, 0.2, 0.4, 0.15, 0.0]
MORT_Z = [0.0, 3.0, 5.0, 2.0, 0.0, 0.5, 0.0, 0.0]
MORT_R = [0.0, 8.0, 14.0, 18.0, 16.0, 18.0, 17.0, 17.0]
DIE_PATH = [dict(r=r, rx=0.0, rz=0.0) for r in G_HR]


def _die(k):
    sit, fl = SIT[k], FL[k]
    msit = SIT[max(0, k - 1)]
    pose = merge(STANCE, {
        "hips": {"z": G_HZ[k], "x": G_HX[k], "r": G_HR[k]},
        "thigh_r": {"r": -70 * sit + 20 * fl}, "shin_r": {"r": 30 * sit}, "thigh_l": {"r": -60 * sit - 10 * fl},
        "shin_l": {"r": 36 * sit},
        "torso": {"r": 8 * fl}, "head": {"r": 12 * fl - 4},
        "arm_r": {"r": 70 * fl + 30}, "fore_r": {"r": 20 * fl}, "arm_l": {"r": 100 * fl + 30}, "fore_l": {"r": 30 * fl},
        "hat": {"r": -14 * sit, "z": -1.5 * sit},
        "m_hips": {"z": M_HZ[k], "r": M_HR[k]},
        "m_thigh_r": {"r": -70 * msit}, "m_shin_r": {"r": 30 * msit}, "m_thigh_l": {"r": -60 * msit},
        "m_shin_l": {"r": 40 * msit},
        "m_torso": {"r": 10 * fl}, "m_head": {"r": 10 * fl - 6 * msit},
        "m_arm_r": {"r": 40 * fl - 20 * msit}, "m_arm_l": {"r": 50 * fl - 30 * msit},
        "linstock": {"r": -40 * msit},
        "mortar": {"z": -14.0 + MORT_Z[k], "r": MORT_R[k]},
    })
    return merge(pose, F.expr("squeeze", "yell") if k == 0 else
                 merge(F.expr("o"), {"brow": {"z": 2.0}}) if k < 4 else F.expr("x", "tongue"))


def _die_clip():
    ov = {0: [{"kind": "burst", "joint": "mortar", "point": MOUTH, "r0_lu": 5.0, "r1_lu": 14.0, "n": 9, "a0": 0.0,
               "arc": 360.0, "color": "#F2C27A"}],
          4: [M.ground_dust(-12.0, size_lu=7.5, seed=167, puffs=3, spread=1.2, soft=True),
              M.ground_dust(MATE_X - 12.0, size_lu=6.5, seed=168, puffs=3, spread=1, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=0.0, path=DIE_PATH,
                      overlays=ov, seq=D3.seq(DIE_NAME), tempo=DIE_TEMPO)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "medium", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
