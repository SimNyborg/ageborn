"""Mortar Team: Modern Age rare Long range (CONTENT_PLAN 5.6, DESIGN H6). A two-man bipod mortar, ~68 lu.

Look (A11, Modern palette): two mortar men with a light bipod mortar (a long gunmetal tube with a team band,
a bipod and a square baseplate). The gunner (the full figure) wears a team-covered round helmet, a team tunic
with team sleeves and cream chevrons, khaki webbing with shell pouches, olive trousers and puttees; the mate
behind him (a smaller, simpler figure) wears a team helmet and a team tunic and carries a spare bomb.

"A viewer expects the mortar to be set on its bipod, a bomb dropped down the tube, both men ducking with their
hands over their ears (thoomp), and the two to jog with the tube carried between them."

Animation (ANIM_SPEC G1 jog for both men, appendix B artillery: aimed shot, quick shot):
  idle      moves.idle_v3 medium (item 57 C4): the gunner squints down the range, the mate weighs the bomb
  walk      walk v3 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s), both men's feet planted by IK on
            one gait (the mate half a step behind), the tube swinging between them
  attack    DROP THE BOMB: the gunner kneels by the tube and holds the bomb over its mouth (the held extreme,
            a hold loop), lets go, THOOMP (a flash and a puff from the mouth, the baseplate hops), both duck
            with hands over their ears, then he takes a fresh bomb from the mate
  attack_b  QUICK DROP: the mate drops the bomb in at arm's length while the gunner stands turned away with
            his hands over his ears (a tall silhouette against A's kneel)
  hit       biped_v2 light (C3): the gunner is knocked back, the mate flinches
  die       d3.sag timing (C1, C10): both men's legs go and they slide down onto their seats, sit up on the
            bounce, then fold slowly forward, the gunner over the tube, the mate over his knees; helmets strapped (C7)

Art round W3 (the detail standard): damage spots and a smoke place measured in posed frames (item 40; a crewed
weapon of the soldier family smokes but never burns).
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import gait as GT
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import kit_modern as KM
from ageborn_art import kit_modern_wave as W
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_modern as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import modern_w3 as MW

SLUG = "mortar_team"
GAIT_NAME = "biped"
NAME = "Mortar Team"
HEIGHT_LU = 68
CANVAS = (460, 300)
FEET = (280, 262)
ANCHORS = {"head": (2, 66), "hitCenter": (-8, 30), "muzzle": (30, 27)}
NO_RETIME = True

SHOE = MW.BOOT                       # W3: a lit side on the mate's boots too (was rigs_modern.BOOT)
MORTAR = B.GUNMETAL
BED = "#4E5238"
CREAM = "#E8DFC8"
MATE_X = -30.0                       # the mate's hips (character space)
MORT = (20.0, -4.0, 18.0)           # the mortar sits in front of the gunner, clear of his body
AX = 62.0                            # tube elevation (deg)
TUBE = 24.0
MOUTH = (MORT[0] + TUBE * math.cos(math.radians(AX)) - 4.0, MORT[1], MORT[2] + TUBE * math.sin(math.radians(AX)) - 2.0)
HAT_C = (1.0, 0.0, 57.0)
TROUSERS = "#767B5A"                 # kit_modern.legs_v3's olive trousers
MATE_COAT = ((MATE_X, 0, 26.0), (8.8, 8.2, 9.0))     # the mate's team waistcoat (p 2.4, taper (1.05, 0.95))

# the detail standard (art round W3, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of a Mortar Team is the two men in team helmets and tunics and the mortar in front: a team-dark
# band round both helmet covers, the gunner's team-dark hem, pocket flap and cuffs with a side seam and the khaki
# front brace, a khaki strap across the mate's waistcoat and its team-dark hem, studs on the baseplate, lighter
# boots on both men.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.0     # (the soldiers' 0.7 left the two crewmen near the 0.06 highlight floor in look-dev)
LOOK_SHADE = MW.SHADE_SOLDIER
# the head (Track FACES, item 55 T-R2): the Modern round type (jowls, a bulb nose, smiling crescent eyes): the mortar
# team, a standard build
HEAD_TYPE = H.card("modern", "round", hair=None, moustache=None, tone="rosy")
BUILD = "standard"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = MW.kinds({B.SKIN: "skin", B.HAIR: "fur", B.KHAKI: "cloth", B.KHAKI_LT: "cloth", KM.NET: "cloth",
                           KM.FELT: "cloth", KM.CREAM: "cloth", TROUSERS: "cloth", B.OLIVE_LT: "cloth",
                           B.OLIVE: "iron", BED: "iron", MW.BOOT: "leather", "#2B2A2E": "leather",
                           B.LEATHER: "leather", B.GUNMETAL: "iron", B.STEEL: "iron", KM.BRASS: "bronze",
                           "team": "cloth"})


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
        rig.part(f"m_thigh_{s}", g, C.scale(B.OLIVE_LT, k))
        g = Geo().capsule((mx + 0.5, y, K.V3_KNEE_Z - 0.6), (mx + 1.0, y, K.V3_ANKLE_Z + 0.4), 3.4, 3.2)
        rig.part(f"m_shin_{s}", g, C.scale(B.KHAKI, k))
        g = Geo().blob((mx + 2.5, y, 2.3), (3.8, 3.8, 2.3), p=2.8, taper=(1.02, 0.86))
        rig.part(f"m_foot_{s}", g, C.scale(SHOE, k), finish="gloss")
    g = Geo().blob(*MATE_COAT, p=2.4, taper=(1.05, 0.95))
    rig.part("m_torso", g, team=True)                                # team waistcoat
    # W3: a khaki strap across the waistcoat (shoulder to hip) and its team-dark hem above the belt
    g = MW.diag_band(*MATE_COAT, 22.4, 3.0, 5.8, p=2.4, taper=(1.05, 0.95), grow=0.45,
                     keep=[((0, 0, 35.0), (0, 0, 1)), ((0, 0, 19.0), (0, 0, -1)), ((0, 0, 0), (0, 1, 0))])
    rig.part("m_torso", g, B.KHAKI, outline=0.5)
    look.team_part(rig, "m_torso", KD.band_z(*MATE_COAT, 20.6, 23.0, p=2.4, taper=(1.05, 0.95), grow=0.3))
    g = Geo().blob((mx + 0.4, 0, 18.4), (8.6, 8.0, 3.6), p=2.6)
    rig.part("m_torso", g, B.KHAKI)
    rig.joint("m_head", "m_torso", (mx + 1.0, 0, 34.0))
    hd = Geo().blob((mx + 1.4, 0, 41.0), (8.6, 8.2, 8.4), p=2.3)
    hd.blob((mx + 10.2, -0.4, 40.0), (2.6, 2.4, 2.6), p=2.0)
    rig.part("m_head", hd, B.SKIN)
    g = Geo()
    for y in (-3.4, 3.2):
        g.blob((mx + 8.6, y, 42.6), (1.4, 1.2, 1.9), p=2.2)
    rig.part("m_head", g, B.PUPIL, outline=0, highlight=False)       # dot eyes
    g = Geo().blob((mx + 0.6, 0, 46.0), (9.6, 9.4, 6.6), p=2.3)
    g.clip((0, 0, 44.0), (0, 0, -1))
    rig.part("m_head", g, team=True)                                 # team helmet cover
    look.team_part(rig, "m_head", KD.band_z((mx + 0.6, 0, 46.0), (9.6, 9.4, 6.6), 44.0, 46.4, p=2.3, grow=0.35))
    g = Geo().lathe([(9.6, 0), (10.6, -0.6), (10.6, -1.6), (9.4, -1.8)], (mx + 0.6, 0, 44.6), (mx + 0.6, 0, 42.8), segs=22)
    rig.part("m_head", g, B.OLIVE, finish="gloss")
    # arms holding the poles / the linstock
    for s, y in (("r", -9.4), ("l", 9.0)):
        rig.joint(f"m_arm_{s}", "m_torso", (mx, y, 31.0))
        rig.joint(f"m_fore_{s}", f"m_arm_{s}", (mx, y, 24.0))
        g = Geo().capsule((mx, y, 31.0), (mx, y, 24.0), 3.4, 3.0)
        rig.part(f"m_arm_{s}", g, team=True)
        g = Geo().capsule((mx, y, 24.0), (mx, y, 18.6), 3.0, 2.8)
        g.blob((mx + 0.3, y, 17.6), (3.4, 3.2, 3.4), p=2.3)
        rig.part(f"m_fore_{s}", g, B.SKIN)
    rig.joint("linstock", "m_fore_r", (mx, -10.0, 18.0))            # the spare bomb in the mate's hand
    _bomb(rig, "linstock", (mx + 0.6, -11.0, 21.0))


def build(rig):
    global RIG
    RIG = rig
    W.trooper(rig, head_spec=HEAD_TYPE, hat=None, brow_angry=False, mouth_w=5.4, boot=MW.BOOT)
    MW.hat(rig, "round")                 # W3: a team-dark band round the helmet cover
    MW.tunic_w3(rig, pocket=KM.BRASS)    # W3: the tunic's team-dark hem and pocket flap, a side seam, the brace
    MW.cuffs(rig)
    KM.pouches(rig, "torso", [(9.4, -6.6, 19.4), (5.2, -10.2, 19.2), (0.2, -11.4, 19.2)], size=(2.3, 1.7, 2.8))
    rig.joint("bomb", "hand_r", (0.4, B.ARM_Y["r"] - 0.6, B.HAND_Z - 0.4), hidden=True)
    _bomb(rig, "bomb", (1.0, B.ARM_Y["r"] - 1.0, B.HAND_Z + 2.0))

    _mate(rig)

    # the mortar: a long tube on a bipod and a square baseplate
    rig.joint("mortar", "body", MORT)
    rig.rest_scale["mortar"] = 1.2
    mx, my, mz = MORT
    g = Geo().blob((mx - 3.0, my, mz - 3.4), (6.4, 6.4, 1.2), p=4.0)                 # baseplate
    rig.part("mortar", g, BED, finish="metal", outline=0.6)
    g = Geo()   # W3: studs on the baseplate's corners
    for dx in (-7.6, 1.6):
        g.sphere((mx + dx, my - 6.4, mz - 3.0), 1.25, cuts=2)
    rig.part("mortar", g, B.OLIVE_LT, finish="metal", outline=0.3)
    ax = (math.cos(math.radians(AX)), 0, math.sin(math.radians(AX)))
    p0 = (mx - 3.0, my, mz - 2.4)
    p1 = (p0[0] + ax[0] * TUBE, my, p0[2] + ax[2] * TUBE)
    g = Geo().capsule(p0, p1, 2.2, 2.0)
    rig.part("mortar", g, MORTAR, finish="metal", outline=0.8)
    g = Geo().lathe([(2.6, -0.8), (2.8, 0), (2.6, 0.8)], (p1[0] - ax[0] * 2.4, my, p1[2] - ax[2] * 2.4),
                    (p1[0] - ax[0] * 1.0, my, p1[2] - ax[2] * 1.0), segs=16)
    rig.part("mortar", g, "#2B2A2E", outline=0.4)                                      # muzzle ring
    g = Geo().lathe([(2.5, -1.4), (2.7, 0), (2.5, 1.4)], (p0[0] + ax[0] * 9.0, my, p0[2] + ax[2] * 9.0),
                    (p0[0] + ax[0] * 12.0, my, p0[2] + ax[2] * 12.0), segs=16)
    rig.part("mortar", g, team=True, outline=0.4)                                      # team band
    knee = (p0[0] + ax[0] * 14.0, my, p0[2] + ax[2] * 14.0)
    g = Geo()
    for dy in (-3.0, 3.0):
        g.capsule(knee, (mx + 10.0, my + dy, mz - 3.0), 0.8)                          # bipod
    g.capsule((mx + 9.0, my - 3.0, mz + 1.0), (mx + 9.0, my + 3.0, mz + 1.0), 0.6)
    rig.part("mortar", g, MORTAR, finish="metal", outline=0.5)
    mouth = (p1[0], my, p1[2])
    rig.track("muzzle", "mortar", mouth)
    rig.joint("flash", "mortar", mouth, hidden=True)
    g = Geo().blob((mouth[0] + ax[0] * 5.0, my - 1, mouth[2] + ax[2] * 5.0), (3.6, 2.0, 6.0), p=2.0, rot=(0, -28, 0))
    rig.part("flash", g, glow=B.FIRE, outline=0)
    g = Geo().blob((mouth[0] + ax[0] * 3.0, my - 2, mouth[2] + ax[2] * 3.0), (2.2, 1.6, 3.4), p=2.0, rot=(0, -28, 0))
    rig.part("flash", g, glow=B.FLASH_CORE, outline=0)
    G.smoke_cloud(rig, "root", (mouth[0] + 6.0, -14.0, mouth[2] + 10.0), size=1.0)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.7, 48.37), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Modern vocabulary): the unit patch on
    the near upper sleeve, the helmet scrim with its sprigs on the crown of the helmet, the camouflage cape from the
    back of the collar, all on the loader; his mate wears none"""
    rig.mark_spot_at("token", "arm_r", 0.0, 35.0, 8.0, 4, "patch", team=True)
    rig.mark_spot("crest", "hat", (1.0, -2.0, 67.2), 14.0, 7, "scrim")
    rig.mark_spot_at("motion", "head", -9.0, 42.0, 20.0, 10, "cape", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md), measured in posed frames: never on the face or skin.
    A crewed weapon of the soldier family: its smoke rises from the mortar's baseplate and never burns."""
    rig.damage_spot_at("back", "torso", 4.0, 22.0, 8.0, "cloth", team=True)        # 95-100% (at (-7, 27): 12%)
    rig.damage_spot_at("mate", "m_torso", MATE_X - 4.0, 22.0, 7.0, "cloth", team=True)   # 96-100% (was 40%)
    rig.damage_spot_at("skirt", "hips", 5.0, 12.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("hem", "hips", -8.0, 12.0, 7.0, "cloth", kind="strip", team=True)
    rig.damage_spot_at("smoke", "mortar", MORT[0] - 2.0, MORT[2] - 6.0, 5.0, "smoke", kind="emit", fill=BED)


def _bomb(rig, joint, at):
    x, y, z = at
    g = Geo().blob((x, y, z), (1.8, 1.8, 3.2), p=2.2)
    rig.part(joint, g, B.OLIVE, finish="gloss", outline=0.5)
    g = Geo().capsule((x, y, z - 3.0), (x, y, z - 5.6), 0.7)
    for dy in (-1.4, 1.4):
        g.blob((x, y + dy, z - 5.4), (0.4, 1.0, 1.2), p=2.2)
    rig.part(joint, g, B.GUNMETAL, finish="metal", outline=0.4)
    g = Geo().lathe([(1.85, -0.4), (1.9, 0), (1.85, 0.4)], (x, y, z + 0.6), (x, y, z + 1.4), segs=12)
    rig.part(joint, g, CREAM, outline=0.3)


# -- poses ---------------------------------------------------------------------------------
LEGS = KM.legs_ik()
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
    # item 57 C4 (moves.idle_v3, medium): the mortar rests on its baseplate. On the first breath the gunner squints
    # down the range with a hand over his eyes (keys 1-3); on the second the mate weighs the bomb in his hands, a
    # little toss and catch (keys 3-5)
    peer = [0.0, 0.4, 1.0, 0.8, 0.2, 0.0][f]
    blow = [0.0, 0.0, 0.0, 0.5, 1.0, 0.4][f]

    def extra(ctx):
        return merge(_mate_arms(ra=-30 + 30 * blow, rf=60 + 40 * blow, link=-20 * blow, mz=0.6 * ctx["lag"],
                                lean=2 * ctx["c"]),
                     {"head": {"r": -4 * peer}, "pupils": {"x": 0.8 * peer}, "arm_l": {"r": 60 * peer},
                      "fore_l": {"r": 70 * peer}, "m_head": {"r": -8 * blow + 2 * ctx["lag"]}, "mortar": {"z": -14.0}})
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=1)


SPEED = 75.0
GAIT = KM.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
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
A_MAIN = [(-112, -100), (-60, -20), (-18, 6), (-10, 12), (-9, 14), (-10, 12), (70, 125), (74, 130), (-30, 10), (-10, 50), (-112, -100)]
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
        "flash": {"show": f == 6}, "bomb": {"show": 1 <= f <= 5 or f == 9},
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
    # item 57 C3 light (biped_v2): the gunner is knocked back, his helmet lifts; the mate flinches behind him
    def recoil(a):
        return {"hat": {"z": 3.0 * max(a, 0), "r": 8 * a}, "m_torso": {"r": 9 * a}, "m_head": {"r": 12 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, arms=False)


# die (C1, C10; the "d3.sag" timing, unused by the other Modern troops; the Bulldog Sergeant has the plank fall): both
# men's legs go and they slide down onto their seats (the contact step, dust under both), sit up on the bounce, then
# fold slowly forward until their heads hang, the gunner draped over the tube and the mate a beat behind him over his
# knees; the mortar tips on its baseplate. The helmets stay strapped on (C7). The rig's two men share one body root,
# so the poses are the unit's own on the path's timing; `DIE_PATH` is the gunner's turn.
DIE_NAME = "d3.sag"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
#        struck slide  slide  SEAT   bounce fold   down   still
G_R = [6.0, 0.0, -4.0, -6.0, 0.0, -24.0, -42.0, -47.0]             # the gunner's hips (at most 28 degrees a step)
G_X = [-1.0, 0.5, 1.0, 1.0, 1.0, 1.5, 2.0, 2.0]
G_Z = [0.0, -3.0, -7.0, -10.5, -9.0, -10.0, -10.5, -10.5]
SIT = [0.0, 0.4, 0.8, 1.0, 1.0, 1.0, 1.0, 1.0]
FL = [0.4, 0.2, 0.1, 0.3, 0.35, 0.2, 0.1, 0.0]
M_R = [0.0, 2.0, 1.0, 0.0, -3.0, -6.0, -12.0, -32.0]                # the mate a full beat behind: he bounces as
M_Z = [0.0, -1.0, -4.0, -8.0, -10.5, -9.5, -9.0, -10.5]             # the gunner folds, then folds himself
M_SIT = [0.0, 0.0, 0.4, 0.8, 1.0, 1.0, 1.0, 1.0]
DIE_PATH = [dict(r=r, rx=0.0, rz=0.0) for r in G_R]


def _die(k):
    fl, sit, ms = FL[k], SIT[k], M_SIT[k]
    fold = max(0.0, -G_R[k] - 6.0) / 40.0
    pose = merge(STANCE, {
        "hips": {"r": G_R[k], "x": G_X[k], "z": G_Z[k]},
        "thigh_r": {"r": -70 * sit}, "shin_r": {"r": 30 * sit}, "thigh_l": {"r": -60 * sit}, "shin_l": {"r": 36 * sit},
        "torso": {"r": -10 * fold + 4 * fl}, "head": {"r": -12 * fold + (10 if k == 0 else 0)},
        "arm_r": {"r": 30 * fl + 40 * fold}, "arm_l": {"r": 40 * fl + 30 * fold},
        "m_hips": {"r": M_R[k], "z": M_Z[k]},
        "m_thigh_r": {"r": -70 * ms}, "m_shin_r": {"r": 30 * ms}, "m_thigh_l": {"r": -60 * ms}, "m_shin_l": {"r": 40 * ms},
        "m_torso": {"r": 6 * fl}, "m_head": {"r": -6 * fl - 10 * max(0.0, -M_R[k] - 6.0) / 32.0},
        "m_arm_r": {"r": 30 * fl}, "m_arm_l": {"r": 40 * fl},
        "mortar": {"z": -14.0, "r": [0, 1, 3, 6, 5, 8, 10, 10][k]},
    })
    return merge(pose, F.expr("squeeze", "yell") if k == 0 else
                 merge(F.expr("o"), {"brow": {"z": 1.8}}) if k < 4 else F.expr("x", "tongue"))


def _die_clip():
    ov = {3: [M.ground_dust(-2.0, size_lu=7.5, seed=171, puffs=3, spread=1.2, soft=True),
              M.ground_dust(MATE_X - 4.0, size_lu=6.5, seed=172, puffs=3, spread=1, soft=True)]}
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
