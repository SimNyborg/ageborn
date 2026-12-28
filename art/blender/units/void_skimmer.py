"""Void Skimmer: Cosmic Age common infantry, Raider (CONTENT_PLAN 5.8). A hover-board rider with a void knife,
~68 lu.

Look (A11, Cosmic palette): a lean legion scout in the void undersuit with violet armour, the legion dome helmet
(team brow band, a dark visor with light violet eyes that act) with a swept tail fin off its back (team root, violet blade) and a lower
crouch on the board (item 55 audit 2, art-7: the four legion troopers wore one dome), a team chest plate with the
pale star, team shoulder pads and a long team scarf that streams behind. He rides standing on a hover board: a flat
violet deck with a team stripe and star-white nose and tail caps, two mint pads glowing under it. In the near hand a
short curved void knife (a violet glow blade with a white core).

"A viewer expects a hoverboard raider: he carves in low and fast, flips the board under his feet for a kick,
and slashes with his knife as he skids past."

Animation (ANIM_SPEC G8 hover, the odometer at 110 x 1.25 = 137.5 lu/s; the hover bob is code motion):
  idle      moves.idle_v3 keys (item 57 C4): the board bobs in two breaths; he rides a wobble on the second
  walk      carving glide: crouched forward, the board nose down, the scarf streaming, the pads flaring
  attack    BOARD-FLIP KICK: crouches and chambers the near knee (the held extreme), hops, the board flips under
            him and the leg snaps out in a kick (a straight hit, the board spinning ring)
  attack_b  SKID SLASH: the board skids sideways, the knife cocked far back low (the held extreme), then a flat
            slash across the front (a horizontal hit)
  attack_c  NOSE-UP CHOP: the board rears nose-up with the knife raised high (the held extreme), then slams down
            with an overhead knife chop
  hit       C3 light: the board bounces on its pads, he ducks, eyes > <
  die       the vehicle table (C12): the pads cut out, he windmills back as the board skids on, it slams flat and
            he sits down hard on it, then keels over backward across it, X eyes

W4 (the detail standard): the Cosmic body's plates and seams, the dome's seam; the board's deck in plates (seams down
its side, team-dark joints across the stripe, bolts on the caps), the scarf's folds; rider damage spots (the scout as a
soldier, the board as a small machine that smokes); two-tone slashes.
"""
import math

from ageborn_art import kit_cosmic_wave as CW
from ageborn_art import kit_future as KF
from ageborn_art import moves as M
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from ageborn_art import face as FC
from units import futcos_w4 as FW

SLUG = "void_skimmer"
GAIT_NAME = "hover"
NAME = "Void Skimmer"
HEIGHT_LU = 70
YAW_DEG = -12.0
CANVAS = (340, 270)
FEET = (150, 232)
ANCHORS = {"head": (2, 70), "hitCenter": (0, 34)}
NO_RETIME = True

# W4 detail standard (look.py)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_SOLDIER
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
MATERIAL_KINDS = FW.kinds_cosmic()

HR = (0.0, K.ARM_Y["r"], K.HAND_Z)
KNIFE = 14.0
TIP = (HR[0], HR[1] - 0.6, HR[2] + 4.0 + KNIFE)
MID = (HR[0], HR[1] - 0.6, HR[2] + 4.0 + KNIFE * 0.5)
BOARD_Z = 6.0
FOOT_TIP = (6.0, -6.0, 1.0)
SPEED = 110.0


RIG = None


def build(rig):
    rig.visor_rest = "tall"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    CW.trooper(rig, helmet_kind="dome", crest=False, team_shin=True, knee=None, bulk=0.96)
    rig.trackers.pop("_foot_l", None)
    rig.trackers.pop("_foot", None)
    # the scarf (two team tails streaming from the neck)
    rig.secondary("scarf", "torso", (-6.0, 0, 40.0), (-22.0, 0, 36.0), max_deg=20, gain=1.4)
    g = Geo().blob((-4.0, -2.0, 40.0), (6.0, 8.4, 2.6), p=2.4)
    rig.part("torso", g, team=True, outline=0.6)
    g = Geo().slab([(-6.0, 41.5), (-24.0, 38.0), (-21.0, 35.5), (-27.0, 33.0), (-6.0, 37.5)], 1.0, 3.0)
    rig.part("scarf", g, team=True)
    # the hover board, a child of `root`: the rider stands on it
    rig.joint("board", "root", (0, 0, BOARD_Z))
    g = Geo().blob((0.0, 0, BOARD_Z), (24.0, 8.0, 1.8), p=2.8)
    rig.part("board", g, CW.VIOLET, finish="gloss", outline_hex=CW.VIOLET_DK)
    g = Geo().blob((0.0, 0, BOARD_Z + 0.9), (19.0, 7.0, 1.4), p=3.0)
    rig.part("board", g, team=True, outline=0.4)
    # (W4 r31) a team stripe under the deck too: the board-flip kick turns the underside to the camera, and A's flip
    # frame held 16.8% team (the floor 18%; the shipped sheet about 17%). Shorter than the top stripe, so the team box
    # of the flip frames (the scarf's tail to the helmet) keeps its ends: the lunge proxy does not move.
    g = Geo().blob((0.0, 0, BOARD_Z - 0.8), (15.0, 5.8, 1.2), p=3.0)
    rig.part("board", g, team=True, outline=0.4)
    g = Geo().blob((0.0, -1.0, BOARD_Z + 2.0), (9.0, 1.6, 0.6), p=3.0)
    rig.part("board", g, CW.STAR, outline=0.3, outline_hex=CW.STAR_TRIM)
    g = Geo().blob((21.0, 0, BOARD_Z + 0.4), (4.0, 7.8, 2.0), p=2.6)
    g.blob((-21.0, 0, BOARD_Z + 0.4), (4.0, 7.8, 2.0), p=2.6)
    rig.part("board", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
    for i, x in enumerate((-12.0, 12.0)):
        g = Geo().lathe([(0, 0), (4.4, 0.2), (4.4, 1.0), (0, 1.2)], (x, 0, BOARD_Z - 1.6), (x, 0, BOARD_Z - 2.8), segs=18)
        rig.part("board", g, glow=CW.MINT, outline=0.6, outline_hex=CW.VOID)
        rig.joint(f"cone{i}", "board", (x, 0, BOARD_Z - 3.0))
        g = Geo().lathe([(3.8, 0), (2.8, 1.4), (1.2, 2.8), (0, 3.4)], (x, 0, BOARD_Z - 3.0), (x, 0, BOARD_Z - 4.0), segs=14)
        rig.part(f"cone{i}", g, glow=CW.MINT_CORE, outline=0.8, outline_hex=CW.MINT)
    rig.joint("spin", "board", (0, 0, BOARD_Z), hidden=True)
    K.sparks(rig, "board", (0.0, -8.0, BOARD_Z), color=CW.MINT, size=1.0, name="sparks", seed=4)
    # the void knife
    rig.joint("knife", "hand_r", HR)
    hx, hy, hz = HR
    g = Geo().capsule((hx, hy, hz - 3.0), (hx, hy, hz + 3.0), 1.5)
    rig.part("knife", g, CW.VOID_LT, outline=0.8)
    g = Geo().blob((hx, hy, hz + 3.6), (3.6, 2.2, 1.2), p=2.6)
    rig.part("knife", g, CW.STAR, finish="gloss", outline_hex=CW.STAR_TRIM)
    g = Geo().blob((hx + 0.6, hy - 0.6, hz + 4.0 + KNIFE / 2), (2.6, 1.2, KNIFE / 2 + 0.4), p=2.3, taper=(1.0, 0.3),
                   rot=(0, -8, 0))
    rig.part("knife", g, glow=CW.GLOW, outline=1.0, outline_hex=CW.VIOLET)
    g = Geo().blob((hx + 0.8, hy - 1.3, hz + 3.6 + KNIFE / 2), (1.0, 0.7, KNIFE / 2 - 1.5), p=2.3, taper=(1.0, 0.3),
                   rot=(0, -8, 0))
    rig.part("knife", g, glow=CW.GLOW_CORE, outline=0)
    rig.track("bladeTip", "knife", TIP)
    rig.joint("odo", "root", (0, 0, 0))
    rig.track("_foot", "odo", (0, 0, 0))
    FW.cosmic_helmet(rig, "dome")
    CW.fin_crest(rig)
    FW.cosmic_body(rig, bulk=0.96, pad_r=(7.6 * 0.96, 6.6, 6.2))
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _detail(rig):
    """W4: the board's deck seams down its side, team-dark joints across its stripe, bolts on the nose and tail caps;
    the scarf's team-dark folds."""
    deck = FC.Face(rig, "board", [Geo().blob((0.0, 0, BOARD_Z), (24.0, 8.0, 1.8), p=2.8)], yaw_deg=YAW_DEG)
    FW.panel_lines(rig, "board", deck, [[FW.sc(deck, x, BOARD_Z + 0.9, -7.6), FW.sc(deck, x, BOARD_Z - 1.1, -7.6)]
                                        for x in (-14.0, -4.0, 6.0, 16.0)], fill=FW.LINE_ON_VIOLET, w=0.8)
    stripe = FC.Face(rig, "board", [Geo().blob((0.0, 0, BOARD_Z + 0.9), (19.0, 7.0, 1.4), p=3.0)], yaw_deg=YAW_DEG)
    FW.folds(rig, "board", stripe, [[FW.sc(stripe, x, BOARD_Z + 2.2, -4.0), FW.sc(stripe, x, BOARD_Z + 1.2, -6.8)]
                                    for x in (-11.0, 11.0)], w=0.8, team=True)
    KF.rivets(rig, "board", [(x, -7.4, BOARD_Z + 0.8) for x in (-22.4, -19.6, 19.6, 22.4)], r=0.7, color=CW.STAR_TRIM)
    scarf = FC.Face(rig, "scarf", [Geo().slab([(-6.0, 41.5), (-24.0, 38.0), (-21.0, 35.5), (-27.0, 33.0), (-6.0, 37.5)],
                                              1.0, 3.0)], yaw_deg=YAW_DEG)
    FW.folds(rig, "scarf", scarf, [[FW.sc(scarf, -8.0, 39.4, -0.6), FW.sc(scarf, -15.0, 38.2, -0.6),
                                    FW.sc(scarf, -21.0, 36.4, -0.6)]], w=0.9, team=True)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the back plate of the cuirass, below the shoulder, the crystal shards growing from the crown of the helmet,
    swept back, the crystal chimes hanging from the back of the helmet"""
    rig.mark_spot_at("token", "torso", -9.0, 30.0, 7.5, 4, "stud")
    rig.mark_spot("crest", "head", (2.0, -2.0, 62.3), 14.0, 7, "shards")
    rig.mark_spot_at("motion", "head", -10.0, 58.0, 19.0, 10, "chimes", turn=-30, surface=False, team=True)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, rider: the scout as a soldier and the board as a small machine): the
    violet dome, the near team pad, the near team greave, the board's deck, the scarf (a strip); smoke from the board's
    rear pad."""
    rig.damage_spot_at("helmet", "head", -6.0, 48.0, 5.0, "metal", fill=CW.VIOLET)
    rig.damage_spot("pauldron", "arm_r", (0.5, -12.2 - 6.0, 38.4), 5.0, "metal", team=True, normal=(0, -1, 0))
    rig.damage_spot("greave", "shin_r", (1.9, -K.LEG_Y - 4.2, 8.8), 5.0, "metal", team=True, normal=(0, -1, 0))
    rig.damage_spot("deck", "board", (-8.0, -7.8, BOARD_Z), 5.0, "metal", normal=(0, -1, 0.2))
    rig.damage_spot("scarf", "scarf", (-15.0, -0.6, 37.6), 5.0, "cloth", kind="strip", team=True, normal=(0, -1, 0))
    rig.damage_spot("exhaust", "board", (-12.0, 0.0, BOARD_Z - 3.0), 4.0, "smoke", kind="emit", normal=(-0.4, 0, -0.9))


# the rider stands on the deck: knees soft, feet on the board (the body sits BOARD_Z + 2 lu higher)
STAND = {"hips": {"z": BOARD_Z - 0.5}, "thigh_r": {"r": 18}, "shin_r": {"r": -30}, "foot_r": {"r": 12},
         "thigh_l": {"r": -12}, "shin_l": {"r": -18}, "foot_l": {"r": 30}}


def arms(hand, w, far=(-6.0, 26.0)):
    a, f = K.ik2(K.SH, hand)
    la, lf = K.ik2(K.SH, far)
    return merge(K.arm("r", a, f, w, 90.0), K.arm("l", la, lf))


def cones(k=1.0, k2=None):
    return {"cone0": {"sz": k}, "cone1": {"sz": k2 if k2 is not None else k}}


STANCE = merge(STAND, arms((7.0, 24.0), 40.0), {"torso": {"r": -6.0}})
# (art-7) the idle rides lower: the hips 5 lu down, both knees deeper and the feet still flat on the deck at the same
# heel x (the near leg thigh 52 / shin -100 / foot 48, the far leg 14 / -92 / 78: each foot's drop under the hips 5 lu
# shorter; thigh 8 lu, shin 7.5 lu), the chest further over the nose
CROUCH = {"hips": {"z": -5.0}, "thigh_r": {"r": 34}, "shin_r": {"r": -70}, "foot_r": {"r": 36},
          "thigh_l": {"r": 26}, "shin_l": {"r": -74}, "foot_l": {"r": 48}, "torso": {"r": -7.0}}


def crouch(w):
    """CROUCH at weight w (merge is additive): the hit rides it, the death lets it go as he sits down."""
    return {j: {c: v * w for c, v in ch.items()} for j, ch in CROUCH.items()}


def _idle(f):
    # item 57 C4 (idle.small on moves.IDLE_V3_KEYS): the board bobs on its pads in two breaths, his knees giving a
    # beat late; on the second he rides a wobble, the free arm out for balance (keys 3-5)
    c = -M.IDLE_V3_KEYS[f][0]
    lag = -M.IDLE_V3_KEYS[(f - 1) % 6][0]
    wob = [0, 0, 0, 1.0, -0.8, 0.3][f]
    pose = merge(STANCE, CROUCH, cones(1.0 + 0.15 * c, 1.0 - 0.15 * c), {
        "board": {"z": 0.8 * c, "r": 2.5 * wob}, "hips": {"z": BOARD_Z - 0.5 + 0.8 * lag - 0.6},
        "torso": {"r": -6.0 + 1.2 * lag - 2.0 * wob}, "head": {"r": [0, 0, 0, 3, 1, 0][f]},
        "arm_l": {"r": 4 * lag + 14 * abs(wob)}})
    if f == 1:
        pose = merge(pose, KF.glyph("g_blink"))
    return pose


GROUND = SPEED * 1.25
PULSE = [1.3, 0.82, 1.22, 0.88, 1.3, 0.82, 1.22, 0.88]


def _walk(f):
    p = 2 * math.pi * f / 8
    a = GROUND * 0.5 / 4.0
    return merge(STAND, arms((8.0, 26.0), 10.0, (-10.0, 30.0)), {
        "odo": {"x": a * math.cos(p)}, "cone0": {"sz": 0.9 + 0.2 * PULSE[f]}, "cone1": {"sz": 0.85 + 0.15 * PULSE[(f + 1) % 8]},
        "board": {"r": -4.0 + 1.0 * math.sin(p), "z": 0.5 * math.sin(2 * p)},
        "hips": {"z": BOARD_Z - 2.5 + 0.5 * math.sin(2 * p), "x": 1.0},
        "thigh_r": {"r": 34}, "shin_r": {"r": -56}, "thigh_l": {"r": 2}, "shin_l": {"r": -40},
        "torso": {"r": -20.0 + 1.5 * math.sin(p - 1.0), "rz": 4.0 * math.sin(p)}, "head": {"r": 10.0},
        "scarf": {"r": 0.0},
    })


def _pose(hand, w, t, k, x=0.0, z=0.0, br=0.0, bz=0.0, legs=None, far=(-6.0, 26.0), brz=0.0):
    pose = merge(STAND, arms(hand, w - t, far), cones(1.15 if k in (3, 4, 5, 6) else 1.0),
                 {"torso": {"r": t}, "head": {"r": -0.3 * t}, "hips": {"x": x, "z": BOARD_Z - 0.5 + z},
                  "board": {"r": br, "z": bz, "rz": brz}})
    if legs:
        pose = merge(pose, legs)
    g = "g_angry" if k in (1, 2, 3, 6, 7) else ("g_squint" if k in (4, 5) else "eyes")
    return merge(pose, KF.glyph(g))


#        read  crouch chamber HOLD  hop   flip  IMP   over  land  settle   (A: board-flip kick)
A_Z = [0.0, -3.0, -4.0, -4.5, 2.0, 6.0, 7.0, 5.0, 1.0, 0.0]
A_BZ = [0.0, 0.0, 0.0, 0.0, 3.0, 6.0, 5.0, 3.0, 0.5, 0.0]
A_SPIN = [0, 0, 0, 0, 90, 220, 330, 360, 360, 360]
A_TR = [18, 50, 66, 70, 74, 80, 84, 78, 40, 18]
A_SR = [-30, -90, -110, -116, -80, -30, -6, -10, -40, -30]
A_T = [-6, -14, -18, -20, -12, -2, 6, 4, -4, -6]


def _a_pose(f):
    legs = {"thigh_r": {"r": A_TR[f]}, "shin_r": {"r": A_SR[f]}, "foot_r": {"r": -10 if f in (5, 6, 7) else 12}}
    p = _pose((2.0, 28.0), 30.0, A_T[f], f, x=[0, -1, -2, -2.5, 0, 1, 2, 2, 1, 0][f], z=A_Z[f], bz=A_BZ[f], legs=legs,
              far=(-10.0, 32.0))
    p["board"]["rx"] = A_SPIN[f] % 360
    p["spin"] = {"show": f in (5, 6)}
    return p


#      read     crouch   cock     HOLD     smear    smear    IMP      over     recoil   settle   (B: skid slash)
B_H = [(7, 24), (2, 22), (-6, 22), (-9, 23), (2, 26), (11, 29), (15, 30), (15, 30), (11, 27), (7, 24)]
B_W = [40, -120, -160, -170, -90, -10, 20, 24, 30, 40]
B_T = [-6, -12, -14, -14, -16, -18, -20, -18, -10, -6]
B_BRZ = [0, 10, 22, 26, 14, -6, -16, -14, -6, 0]


def _b_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(B_H[f], B_W[f], B_T[f], f, x=[0, -1, -2, -2, 1, 3, 5, 5, 2, 0][f], z=-3.0 if f in (2, 3) else -1.5,
                 brz=-B_BRZ[f], legs={"thigh_r": {"r": 34}, "shin_r": {"r": -56}})


#      read     rear     rear2    HOLD     smear    smear    IMP      over     recoil   settle   (C: nose-up chop)
C_H = [(7, 24), (5, 36), (2, 44), (1, 46), (9, 44), (14, 36), (15, 27), (15, 26), (11, 25), (7, 24)]
C_W = [40, 100, 130, 140, 70, 0, -40, -44, 10, 40]
C_BR = [0, 8, 16, 20, 10, 0, -4, -2, 0, 0]


def _c_pose(f):
    if f in (0, 9):
        return _a_pose(f)
    return _pose(C_H[f], C_W[f], [-6, 0, 6, 8, -4, -12, -18, -16, -10, -6][f], f, z=[0, 2, 4, 5, 3, 0, -2, -1, 0, 0][f],
                 br=C_BR[f], bz=[0, 2, 4, 5, 3, 0, -1, 0, 0, 0][f])


SLASH = {"kind": "arc", "joint": "knife", "inner": MID, "outer": TIP, "color": CW.GLOW, "taper": 0.15, "white": 0.35,
         "t0": 0.0, "t1": 0.95, "lines": 3, "samples": 16}
KICK = {"kind": "streak", "joint": "foot_r", "point": FOOT_TIP, "color": CW.STAR, "width_lu": 8.0, "white": 0.4}


def _ring():
    return [{"kind": "rings", "joint": "board", "point": (0.0, -6.0, BOARD_Z), "radii_lu": (14.0, 20.0), "a0": -180.0,
             "a1": 180.0, "color": CW.MINT_CORE}]


def _fx(joint, point, seed, a0):
    return [{"kind": "burst", "joint": joint, "point": point, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6, "a0": a0,
             "arc": 150.0, "color": CW.GLOW_CORE}] + CW.dust_fx(22.0, seed)


def _a_clip():
    ov = {4: [dict(KICK, **{"from": 3})], 5: [dict(KICK, **{"from": 4})] + _ring(), 6: [dict(KICK, **{"from": 5})] +
          _fx("foot_r", FOOT_TIP, 381, -40.0)}
    return M.clip("attack", [_a_pose(f) for f in range(10)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT, smear=4,
                  overlays=ov, sequence=list(range(10)) + [0], extra={"holdStep": 3})


# -- board_hop (drop 3's Overrun, the Board Bandit, A18.17.18; a drop-only pose sheet) -------------------------------
# Drop 3 (ART-3): the Board Bandit skates its board OVER small troops and kicks each one it passes (Overrun "small";
# the Hover Biker, its twin, runs past as a Raider and never leaves the ground). The view plays this one-shot on each
# troop it tramples (`trampled`, `docs/requests/d3-art-board-hop.md`), from its carve: he sinks onto the deck (the load),
# POPS it nose-up, rides it high over the troop with his knees tucked and the board kept under him, stamps the near
# foot down at the troop below (the kick: a star-white streak and burst under the deck, impact step 3, 200 ms in),
# tucks it back, lands on the pads with a squash, the pads flaring and a puff of dust, and settles into the carve. It
# starts and ends on the walk's carving stance, so it cuts in from the walk and hands back to it. The sim owns no time
# here (a trample is instant), so its length is the view's: 590 ms, shorter than the trample's 2 s per troop.
HOP_MS = [50, 70, 80, 90, 90, 100, 110]
HOP_IMPACT = 3
#        load   POP    air    KICK   over   land   settle
H_Z = [-4.0, -1.0, -4.0, -2.0, -3.0, -5.0, -2.0]   # the rider's crouch on the deck (hips, from the walk's)
H_BZ = [-1.0, 8.0, 21.0, 23.0, 17.0, 0.0, 0.0]     # the board off the ground
H_BR = [-6.0, 16.0, 4.0, -2.0, -6.0, -8.0, -5.0]   # board pitch (nose up = +)
H_T = [-24, -10, -8, 2, -12, -24, -20]           # torso lean
H_TR = [50, 46, 72, 56, 66, 44, 36]                # near thigh
H_SR = [-96, -86, -118, -8, -96, -88, -60]        # near shin: tucked, then stamped straight down on the kick
H_FR = [30, 24, 40, -12, 34, 34, 20]               # near foot
H_FL = [(10, -60), (8, -54), (40, -110), (44, -112), (36, -100), (14, -66), (4, -44)]   # far thigh, shin
H_HAND = [((10.0, 22.0), -10.0, (-14.0, 22.0)), ((6.0, 34.0), 40.0, (-12.0, 36.0)), ((8.0, 36.0), 50.0, (-14.0, 38.0)),
          ((10.0, 32.0), 30.0, (-16.0, 34.0)), ((9.0, 30.0), 20.0, (-14.0, 32.0)), ((9.0, 24.0), 0.0, (-12.0, 26.0)),
          ((8.0, 26.0), 10.0, (-10.0, 30.0))]
H_CONE = [0.8, 1.4, 1.0, 1.0, 0.9, 1.45, 1.1]


def _hop_pose(f):
    hand, w, far = H_HAND[f]
    pose = merge(STAND, arms(hand, w, far), cones(H_CONE[f], H_CONE[f] * 0.92), {
        "board": {"r": H_BR[f], "z": H_BZ[f]}, "hips": {"z": BOARD_Z - 2.5 + H_Z[f] + H_BZ[f], "x": 1.0},
        "thigh_r": {"r": H_TR[f]}, "shin_r": {"r": H_SR[f]}, "foot_r": {"r": H_FR[f]},
        "thigh_l": {"r": H_FL[f][0]}, "shin_l": {"r": H_FL[f][1]},
        "torso": {"r": H_T[f]}, "head": {"r": 10.0 - 0.3 * H_T[f] - 6.0}, "scarf": {"r": [0, -10, -18, -14, -10, 4, 0][f]},
    })
    if f == 5:
        pose["body"] = squash(-0.10)
    return merge(pose, KF.glyph("g_angry" if f in (1, 2, 3) else ("g_squint" if f == 5 else "eyes")))


def _board_hop():
    kick = dict(KICK, **{"white": 0.5})
    ov = {3: [dict(kick, **{"from": 2})] + [{"kind": "burst", "joint": "foot_r", "point": FOOT_TIP, "r0_lu": 6.0,
                                            "r1_lu": 12.0, "n": 5, "a0": -150.0, "arc": 120.0, "color": CW.STAR}],
          5: CW.dust_fx(0.0, 384, size=6.0, puffs=4, spread=1.4)}
    return M.clip("board_hop", [_hop_pose(f) for f in range(7)], HOP_MS, impact=HOP_IMPACT, overlays=ov)


def _hit(k):
    # item 57 C3 light (moves.HIT_V2 timing): the board bounces down on its pads, he is knocked back and ducks,
    # no stretch
    a = M.HIT_V2["light"]["amt"][k]
    pose = merge(STANCE, CROUCH, cones(1.0 + 0.15 * max(a, 0)), {
        "hips": {"x": -3.0 * max(a, 0), "z": BOARD_Z - 0.5 - 3.0 * max(a, 0)}, "board": {"z": -1.5 * max(a, 0)},
        "torso": {"r": 12 * a}, "head": {"r": 14 * a}, "sparks": {"show": k == 0},
        "body": squash(M.HIT_V2["light"]["q"][k])})
    return merge(pose, KF.glyph("g_hurt" if k <= 1 else ("g_angry" if k == 2 else "eyes")))


# die (item 57 C12, the vehicle table): 8 unique poses in 12 steps. 0 struck, sparks; 1 the pads cut out and the
# board drops, his knees buckle and the arms go up; 2 the board skids on nose-down, he windmills backward (held);
# 3 his weight goes back and the nose lifts; 4 CONTACT: the board slams flat on the ground and he sits down hard on
# it; 5 a bounce; 6 he keels over backward across the board; 7 flat on his back, the board smoking. He rides it down
# instead of being thrown (the Hover Bike throws its rider): never a spin.
DIE_NAME = "vehicle"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
B_R = [0.0, -4.0, -8.0, 6.0, 0.0, -2.0, 0.0, 0.0]        # the board's pitch (+ nose up)
B_Z = [0.0, -2.0, -3.0, -2.5, -5.0, -4.2, -5.0, -5.0]     # the board's drop onto the ground
B_X = [0.0, 0.0, 2.0, 4.0, 7.0, 9.0, 10.0, 10.0]          # it skids on
H_R = [0.0, 4.0, 16.0, 30.0, 30.0, 32.0, 54.0, 66.0]      # the rider's lean (+ back; push 21: 80 put his head 8 lu in the ground)
# (push 21: this H_Z, defined after board_hop's, is also the one _hop_pose reads at render time, so the drop-3 pose
# sheet was drawn with these values: keep entries 0-6 as they are, or the shipped board_hop sheet stops matching)
H_Z = [0.0, -2.0, -2.0, -1.0, -12.0, -10.5, -9.0, -8.0] # the rider's hips, from standing
H_X = [0.0, -1.0, -2.0, -3.0, -2.0, -1.0, -3.0, -5.0]


def _die(k):
    # item 57 (the push 21 rock-back fix): the bounce (5) stays a small give, 1-2 lu above the sit, instead of
    # flinging the arms up and stretching him back to almost standing height for a step (the contact squash eases
    # out over three steps instead of snapping to a stretch)
    flail = [0.3, 1.0, 1.0, 0.55, 0.2, 0.25, 0.1, 0.0][k]
    sit = [0, 0, 0, 0.3, 1.0, 1.0, 1.0, 1.0][k]
    lie = [0, 0, 0, 0, 0, 0, 0.5, 1.0][k]
    pose = merge(STANCE, crouch(1.0 - sit), {
        "board": {"r": B_R[k], "z": B_Z[k], "x": B_X[k]}, "cone0": {"s": 0.6 if k == 0 else 0.01},
        "cone1": {"s": 0.6 if k == 0 else 0.01}, "sparks": {"show": k in (0, 2, 4), "z": 7.0 if k in (2, 4) else 0.0},   # (push 21: the sparks off the board, not under the ground)
        "hips": {"x": B_X[k] + H_X[k], "z": BOARD_Z - 0.5 + H_Z[k], "r": H_R[k]},
        "torso": {"r": 16 * flail - 6 + 34 * lie}, "head": {"r": 14 * flail - 10 * sit + 10 * lie},
        "scarf": {"r": 50 * lie},
        "arm_r": {"r": 70 * flail + 40 * sit}, "arm_l": {"r": 110 * flail + 50 * sit},
        "thigh_r": {"r": -20 * flail - 70 * sit + 30 * lie}, "shin_r": {"r": 30 * flail + 50 * sit},
        "thigh_l": {"r": -10 * flail - 60 * sit}, "shin_l": {"r": 20 * flail + 40 * sit},
    })
    if k >= 4:
        pose["body"] = squash([0, 0, 0, 0, -0.10, -0.05, -0.03, -0.02][k])
    g = "g_hurt" if k == 0 else ("g_wide" if k < 4 else ("g_spiral" if k == 4 else "eyes_x"))
    return merge(pose, KF.glyph(g))


def _die_clip():
    path = [dict(r=H_R[f]) for f in range(8)]
    ov = {4: [M.ground_dust(10.0, size_lu=10.0, seed=218, puffs=3, spread=1.8, soft=True)]}
    return M.die_clip([_die(f) for f in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=10.0, path=path,
                      overlays=ov, stars_lu=HEIGHT_LU * 0.2)


def clips():
    rr = {0: ("attack", 0), 9: ("attack", 9)}
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        _a_clip(),
        FW.melee_clip("attack_b", _b_pose, SLASH, _fx("knife", TIP, 382, -20.0), rr),      # (W4: two-tone arcs)
        FW.melee_clip("attack_c", _c_pose, SLASH, _fx("knife", TIP, 383, -120.0), rr),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        _board_hop(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
