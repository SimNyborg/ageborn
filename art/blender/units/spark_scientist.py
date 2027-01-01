"""Spark Scientist: Industrial Age epic Caster (CONTENT_PLAN 5.5). Coil gun (fx.coil_arc), chain 2, ~68 lu.

Look (A11, Industrial palette): a wiry inventor with wild white hair standing on end, round brass
goggles pushed up on his forehead, a long team lab coat (cream cog on the skirt, brass buttons, coat
tails), a cream shirt and bow tie, grey trousers, rubber boots and thick rubber gloves. He aims a
two-handed coil gun: a brass stock, a copper coil wound round the barrel, two glass insulator bulbs
and a forked emitter that crackles with small mint-white sparks (A11 colour rule: never saturated).

"A viewer expects him to aim the crackling coil gun and zap, the arc jumping to a second foe, and to
shuffle along hurriedly in his lab coat."

Animation (ANIM_SPEC G1, appendix B for a gun: aimed shot, kneeling shot):
  idle      moves.idle_v3 (item 57 C4): a stray spark makes his hair twitch, then he taps the bulb
  walk      walk v3 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s), the coil gun at port
            arms, the coat tails flapping
  attack    CHARGED ZAP: snaps the gun up and squints (the held extreme, the coils charge in a hold
            loop), ZAP (a flash and sparks at the emitter; the arc is the shared effect), the gun
            kicks up and vents, back to port arms
  attack_b  KNEELING ZAP: drops to one knee, aims, zaps, rides the kick, rises
  hit       biped_v2 light (C3): knocked back, the carbine kicks up, the hair stands up
  die       D1 v2 "back" (C1, C10): blown back by his own spark onto his back, hair frizzed, the goggles fly
            off behind him (C7)

Detail standard (art round W3, Track INDUSTRIAL): the lab coat's cog whole on its skirt (conforming), team-dark
yoke and back seams, a breast pocket with a pencil and a team-dark pleat down the skirt; scorch marks on the coat's
sleeve-ends (a scientist's wear); a crease down the grey trousers; a polished band on the brass stock. Aimed (queue
item 44): A and B up about 45 and 70 degrees (aimed.variants on the coil gun, as the Carbineer: the stock rises to
the cheek and the body leans back). Damage spots (posed frames measured): the coat's back (r 7.5), its skirt, the
near sleeve, the trousers, a strip from the coat's hem.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import biped_v2 as K2
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "spark_scientist"
GAIT_NAME = "biped"
NAME = "Spark Scientist"
HEIGHT_LU = 68
CANVAS = (296, 236)
FEET = (108, 208)
ANCHORS = {"head": (2, 67), "hitCenter": (0, 32), "muzzle": (54, 36)}
NO_RETIME = True

G0 = (4.0, -15.0, 27.0)     # carbine grip at rest (character space)
FORE = 12.0
LENGTH = 38.0
HAT_C = (1.0, 0.0, 56.0)
WHITE = "#ECE6DA"
RUBBER = "#3E3B3C"
COPPER = "#A87A5E"
SPARK = "#E6FFF2"
GREY = "#7E7C78"
GREY_DK = "#686662"        # W3: the trousers' crease
SCORCH = "#4A4542"         # scorch marks on the sleeve-ends
BRASS_HI = "#C9BA8A"       # the stock's polished band
PENCIL = "#C9A94E"

# the detail standard (art round W3): the pilot's soldier lifts; cloth, rubber, brass, copper, glass and skin apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.85          # (1.2 and 1.0 held the extras' highlight share at 0.101-0.105: sparks and brass)
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = dict(IW.RIM_SOLDIER, lift=0.42)   # a softer rim (its edge light counted as highlight)
# the head (Track FACES, item 55 T-R2): the Industrial elder with a pointed nose, wide manic eyes with tiny pupils and
# bushy white brows under his own wild white hair, grinning: the scientist, a lean build
HEAD_TYPE = H.card("industrial", "elder", hair=None, beard=None, moustache=None, nose="pointed", eyes="wide", lid=0.0,
                   pupil_k=0.6, brow="bushy", brow_w=1.4, mouth="grin", tone="ebony")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.SKIN: "skin", WHITE: "fur", I.CREAM: "cloth", KI.CREAM: "cloth", GREY: "cloth",
                           GREY_DK: "cloth", SCORCH: "cloth", RUBBER: "polymer", I.COAL_LT: "cloth", I.COAL: "leather",
                           I.LEATHER: "leather", I.BRASS: "bronze", I.BRASS_LT: "bronze", BRASS_HI: "bronze",
                           COPPER: "bronze", I.IRON_DK: "iron", I.GLASS: "glass", PENCIL: "wood",
                           SPARK: "energy", I.STEAM: "cloth", "team": "cloth"})


RIG = None


def _gun(rig, joint, grip, length):
    gx, gy, gz = grip
    g = Geo().blob((gx - 7.0, gy, gz - 2.0), (7.4, 2.2, 3.4), p=2.8, rot=(0, 16, 0), taper=(1.0, 0.75))
    rig.part(joint, g, I.BRASS, finish="metal", outline=0.7)               # stock
    g = Geo().capsule((gx - 11.8, gy - 2.15, gz - 1.6), (gx - 3.0, gy - 2.15, gz + 0.4), 0.45, segs=8, rings=2)
    rig.part(joint, g, BRASS_HI, finish="metal", outline=0)                 # W3: its polished band
    g = Geo().capsule((gx + 2.0, gy, gz + 1.0), (gx + length - 4.0, gy, gz + 1.0), 2.0, 1.6)
    rig.part(joint, g, I.IRON_DK, finish="metal", outline=0.8)            # barrel
    g = Geo()
    for k in range(6):                                                    # the copper coil
        x = gx + 8.0 + k * 3.2
        g.lathe([(2.6, 0), (2.9, 0.8), (2.6, 1.6)], (x, gy, gz + 1.0), (x + 1.6, gy, gz + 1.0), segs=14)
    rig.part(joint, g, COPPER, finish="metal", outline=0.4)
    g = Geo()
    for x in (gx + 4.0, gx + 14.0):                                       # glass insulator bulbs
        g.sphere((x, gy - 0.4, gz + 5.0), 2.0, cuts=3)
    rig.part(joint, g, I.GLASS, finish="gloss", outline=0.5)
    g = Geo()
    for dz in (-2.2, 2.2):                                                # forked emitter
        g.capsule((gx + length - 4.0, gy, gz + 1.0 + dz * 0.5), (gx + length, gy, gz + 1.0 + dz), 0.8, 0.6)
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0.5)
    rig.joint("lever", joint, (gx + 1.0, gy, gz - 1.0))                    # the charge dial
    g = Geo().blob((gx + 1.0, gy - 1.6, gz - 2.4), (1.6, 1.0, 1.6), p=2.4)
    rig.part("lever", g, I.BRASS_LT, finish="metal", outline=0.4)
    return (gx + length + 1.0, gy, gz + 1.0)


def build(rig):
    global RIG
    RIG = rig
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=GREY, boot=RUBBER)
    I.long_coat(rig, tail_len=6.0, long=True, hem_z=13.0, skirt_z=10.0)
    skirt = Geo().blob((0.4, 0, 12.0), (11.9, 10.9, 5.0), p=2.6)
    sface = F.Face(rig, "hips", [skirt])
    g = IW.cog(sface, Geo(), (5.0, 11.6), s=0.85)      # W3: the cog whole (conforming)
    rig.part("hips", g, KI.CREAM, highlight=False, outline=0)
    _coat_detail(rig)
    g = Geo().lathe([(7.2, 0), (7.8, 1.6), (7.4, 3.0)], (1.2, 0, 36.2), (1.2, 0, 39.2), segs=18)
    rig.part("torso", g, I.CREAM, outline=0.6)                            # shirt collar
    g = Geo().blob((8.8, -1.6, 36.8), (1.6, 3.2, 1.6), p=2.4)
    rig.part("torso", g, I.COAL_LT, outline=0.4)                          # bow tie

    KI.head_face(rig, spec=HEAD_TYPE, brow=WHITE, brow_angry=False, mouth_dz=-9.2)
    I.moustache(rig, WHITE, curl=False, big=0.9)
    rig.secondary("hair", "head", (-4.0, 0, 52.0), (-6.0, 0, 60.0), max_deg=20, gain=1.4)
    g = Geo()
    for dy, dz, rot in ((-8.0, 56.0, 30), (0.0, 59.0, 0), (8.0, 56.0, -30), (-4.0, 58.0, 15), (4.0, 58.0, -15)):
        g.blob((-5.0, dy, dz - 1.0), (2.8, 2.2, 4.0), p=2.0, rot=(rot, -30, 0))
    g.blob((-7.0, 0, 49.0), (4.6, 9.8, 5.2), p=2.2)
    rig.part("hair", g, WHITE, finish="hair")
    I.ear(rig)
    rig.joint("hat", "head", HAT_C)
    I.goggles(rig, at=(10.4, 0, HAT_C[2] + 0.4), joint="hat", rim=I.BRASS_LT)
    KI.loose(rig, "hat_loose", HAT_C, lambda j: I.goggles(rig, at=(10.4, 0, HAT_C[2] + 0.4), joint=j, rim=I.BRASS_LT))

    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=None, team_sleeve=True, hand=RUBBER, fist=4.6, cuff=I.CREAM, glove_finish="gloss")
    I.shoulders(rig)

    rig.joint("gun", "torso", G0)
    muzzle = _gun(rig, "gun", G0, LENGTH)
    rig.track("muzzle", "gun", muzzle)
    rig.joint("flash", "gun", muzzle, hidden=True)
    g = Geo().blob((muzzle[0] + 3.0, muzzle[1] - 1, muzzle[2]), (4.6, 1.6, 4.0), p=1.8)
    rig.part("flash", g, glow=SPARK, outline=0)
    g = Geo().blob((muzzle[0] + 2.0, muzzle[1] - 2, muzzle[2]), (2.0, 1.0, 1.8), p=1.8)
    rig.part("flash", g, glow="#FFFFFF", outline=0)
    rig.joint("smoke", "gun", muzzle, hidden=True)
    g = Geo()
    for dx, dz, r in ((4.0, 1.0, 2.6), (7.0, 3.0, 2.0), (2.0, 4.0, 1.8)):
        g.sphere((muzzle[0] + dx, muzzle[1] - 2, muzzle[2] + dz), r, cuts=3)
    rig.part("smoke", g, I.STEAM, finish="dust", outline=0.6)
    rig.joint("casing", "root", (G0[0] + 2, G0[1] - 2, G0[2] + 7), hidden=True)
    g = Geo().sphere((G0[0] + 2.0, G0[1] - 3, G0[2] + 7.0), 1.2, cuts=2)
    rig.part("casing", g, glow=SPARK, outline=0)
    I.fuse_spark(rig, "gun", (muzzle[0] - 1.0, muzzle[1] - 1.0, muzzle[2] + 2.0), size=1.4, name="crackle")
    MUZ.append(muzzle)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.67, 48.41), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _coat_detail(rig):
    """W3: the lab coat's team-dark yoke and back seams, a breast pocket with a pencil, a team-dark pleat down the
    skirt, scorch marks at the sleeve-ends; the trousers' crease (the surfaces rebuilt for the ray casts)."""
    body = Geo().blob((0, 0, 27.6), (10.8, 9.8, 12.0), p=2.4, taper=(1.1, 0.94))
    body.blob((0.3, 0, 17.4), (11.2, 10.2, 5.0), p=2.6)
    face = F.Face(rig, "torso", [body])
    IW.folds(rig, "torso", face, [[(-10.0, 34.6), (-4.0, 36.0), (2.0, 36.4)], [(-6.8, 35.2), (-7.2, 27.0), (-6.8, 22.4)]],
             w=1.1)
    IW.panel(rig, "torso", face, [(2.6, 29.6), (6.6, 29.8), (6.4, 31.4), (2.8, 31.2)])
    g = Geo().capsule((4.0, -9.6, 31.0), (4.6, -9.4, 34.0), 0.42, segs=8, rings=2)
    rig.part("torso", g, PENCIL, outline=0.3)
    skirt = Geo().blob((0.4, 0, 12.0), (11.9, 10.9, 5.0), p=2.6)
    IW.folds(rig, "hips", F.Face(rig, "hips", [skirt]), [[(-4.4, 16.0), (-5.0, 8.6)]], w=1.2)
    for s_ in ("r", "l"):
        y = I.ARM_Y[s_]
        lo = Geo().capsule((0, y, I.ELBOW_Z), (0, y, I.HAND_Z + 2.0), 4.1, 3.9)
        IW.soot(rig, f"fore_{s_}", F.Face(rig, f"fore_{s_}", [lo]), [(-1.4, 24.6, 1.4, 1.0), (1.6, 25.6, 1.0, 0.8)],
                fill=SCORCH)
    ly = -I.LEG_Y
    shin = Geo().capsule((0.5, ly, KI.V3_KNEE_Z), (1.0, ly, KI.V3_ANKLE_Z + 0.6), 3.9, 3.3)
    IW.seam(rig, "shin_r", F.Face(rig, "shin_r", [shin]), [(2.4, 11.0), (2.8, 6.0)], fill=GREY_DK, w=0.6)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the long-
    service medal pinned at the near breast by the shoulder, where his arms and his tool never cover it; he already
    wears goggles on his forehead, so his crest is the age's cog in his standing hair; the ace's scarf knotted at
    the near side of the collar, so its ends stream back over his shoulder."""
    rig.mark_spot_at("token", "arm_r", 0.0, 33.0, 9.0, 4, "medal", team=True)
    rig.mark_spot("crest", "head", (-3.0, -2.0, 63.0), 14.0, 7, "cog")
    rig.mark_spot_at("motion", "arm_r", -3.0, 38.0, 18.0, 10, "scarf", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin), measured in the posed frames: the
    coat's back (the biggest team field the coil gun and the arms leave clear, r 7.5), its skirt, the near sleeve,
    the trousers, a strip torn from the coat's hem."""
    rig.damage_spot_at("coat", "torso", -7.0, 26.0, 7.5, "cloth", team=True,
                       on=("torso", "hips", "arm_r", "fore_r", "arm_l", "fore_l"))   # the coat's skirt and sleeves too
    rig.damage_spot_at("skirt", "hips", 6.0, 12.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("sleeve", "arm_r", -1.0, 33.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("trousers", "shin_r", -1.4, 8.0, 5.0, "cloth", fill=GREY)
    rig.damage_spot_at("hem", "hips", -7.0, 11.5, 7.0, "cloth", kind="strip", team=True)


MUZ = []
PORT = (4.0, 27.0, 52.0)     # port arms: the carbine held diagonally across the chest


def hold(gx, gz, deg):
    return I.hold2("gun", G0, FORE, gx, gz, deg)


STANCE = merge(hold(*PORT), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): the carbine at port arms, the coils humming; on the first breath a stray spark
    # crackles off the emitter and makes his hair twitch up (keys 1-2), on the second he taps the bulb with a fingertip
    # to settle it (keys 4-5), the far hand leaving the fore-end
    zap = [0.0, 1.0, 0.4, 0.0, 0.0, 0.0][f]
    tap = [0.0, 0.0, 0.0, 0.3, 1.0, 0.4][f]

    def extra(ctx):
        return {"hair": {"r": -3.0 * ctx["c"] + 18 * zap}, "coattail": {"r": 4 * ctx["c"]},
                "brow": {"z": 0.8 * zap}}
    pose = M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=5)
    if tap > 0:
        a, fo = I.ik2(I.SH, (PORT[0] + 13.0, PORT[1] + 10.0))
        la, lf = pose["arm_l"]["r"] - 90.0, pose["fore_l"]["r"] + pose["arm_l"]["r"] - 90.0
        pose.update(I.arm("l", la + (a - la) * tap, lf + (fo - lf) * tap))
    if zap > 0.5:
        pose = merge(pose, F.expr("squeeze", "o"))
    return pose


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 77 ms --------------
SPEED = 75.0
LEGS = KI.legs_ik()
GAIT = KI.jog_gait(LEGS, SPEED, cycle_ms=640)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(hold(PORT[0], PORT[1] + 0.9 * lag, PORT[2] - 4.0 * lag),
                     {"hair": {"r": -4.0 * lag}, "coattail": {"r": 6 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -2.0}}, GAIT, legs=LEGS, lean=-10.0, twist=7.0, nod=3.0,
                     extra=extra, report=report)


# 11 unique frames in 765 ms; impact (fire) on frame 4 at 291 ms (impactAt 0.3804, as shipped). The
# shipped 191 ms hold is split into the hold (130) and a wobble partner (61) for the holdLoop.
ATTACK_MS = [40, 60, 130, 61, 60, 70, 60, 50, 70, 80, 84]
ATTACK_IMPACT = 4
U_OF = [0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9]     # unique frame -> row of the pose tables below
#       raise snap HOLD FIRE kick flip snap down settle settle
GX = [5.0, 5.0, 5.0, 5.0, 2.5, 3.0, 3.0, 4.0, 4.5, 4.0]
GZ = [30.0, 33.0, 33.0, 33.0, 35.0, 37.0, 38.0, 32.0, 28.0, 27.0]
DEG = [18.0, 4.0, 0.0, 0.0, 16.0, 78.0, 86.0, 46.0, 50.0, 52.0]
LEVER = [0, 0, 0, 0, 0, 62, 6, 0, 0, 0]
BX = [0.0, 0.5, 1.0, 0.0, -3.5, -2.0, -1.0, -0.5, 0.0, 0.0]
BQ = [0.0, -0.03, -0.06, 0.03, -0.10, 0.05, 0.02, -0.02, 0.0, 0.0]
BZ = [0.0, -0.5, -1.2, -1.2, -0.8, 1.2, 0.8, 0.0, 0.0, 0.0]
TR = [-2, -4, -5, -5, 5, 4, 2, 0, -1, -2]
HR = [-2, -7, -10, -9, 5, 6, 4, 0, 0, 0]
CAS = [None, None, None, None, None, (-3, 4, 60), (-9, 13, 200), (-15, 10, 330), (-19, -2, 420),
       None]


# aimed shots (queue item 44, ageborn_art/aimed.py), as the Carbineer: a turn of `turn` degrees up raises the stock
# toward the cheek and leans the body back; the torso carries the coil gun, so its lean is part of the turn.
AIM_LEAN = 0.22           # torso r per degree of turn (positive leans back)
AIM_RISE = 0.10           # grip z per degree up (torso space, lu)
AIM_DRAW = 0.05           # grip x per degree up (drawn back toward the shoulder)
AIM_HEAD = 0.30           # head r per degree, on top of the torso's lean
# per unique frame of A and B: 0 at rest, 1.0 on the hold, the fire (the release frame 4) and the kick
AIM_W = [0.0, 0.5, 1.0, 1.0, 1.0, 0.8, 0.35, 0.15, 0.0, 0.0, 0.0]
AIM_W_B = [0.0, 0.4, 1.0, 1.0, 1.0, 1.0, 0.8, 0.6, 0.25, 0.0, 0.0]


def _aim(gx, gz, deg, turn):
    """The grip and the gun's angle (torso space) turned `turn` degrees up, with the torso's lean taken out."""
    if not turn:
        return gx, gz, deg
    up = max(0.0, turn)
    return gx - AIM_DRAW * up, gz + AIM_RISE * up, deg + turn - AIM_LEAN * turn


def _attack_pose(f, turn=0.0):
    wob = f == 3
    f = U_OF[f]
    lean = AIM_LEAN * turn
    pose = merge(hold(*_aim(GX[f], GZ[f] + (0.7 if wob else 0.0), DEG[f] + (1.8 if wob else 0.0), turn)), {
        "torso": {"r": TR[f] + lean},
        "head": {"r": HR[f] + AIM_HEAD * turn, "x": 1.2 if f in (1, 2, 3) else 0.0},
        "hair": {"r": [0, 0, 4, 6, -10, -6, -2, 0, 0, 0][f]}, "crackle": {"show": f in (1, 2, 3)},
        "thigh_r": {"r": [4, 10, 14, 14, 10, 8, 6, 4, 2, 0][f]},
        "shin_r": {"r": [0, -4, -8, -8, -6, -2, -2, 0, 0, 0][f]},
        "thigh_l": {"r": [-4, -10, -14, -16, -16, -12, -10, -6, -4, -2][f]},
        "shin_l": {"r": [0, -2, -6, -6, -4, 0, 0, 0, 0, 0][f]},
        "lever": {"r": LEVER[f]},
        "flash": {"show": f == 3},
        "smoke": {"show": f == 4, "s": 1.1},
    }, M.body_about((0, 0, 22), x=BX[f], z=BZ[f], q=BQ[f]))
    if CAS[f] is not None:
        x, z, r = CAS[f]
        pose["casing"] = {"show": True, "x": x, "z": z, "r": r}
    if f in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0 - (0.4 if wob else 0.0)}})
    if f in (5, 6):
        pose = merge(pose, F.expr("grit"))
    return KI.ground_feet(RIG, pose, LEGS)


def _attack_clip():
    muz = MUZ[0] if MUZ else (G0[0] + LENGTH + 1.0, G0[1], G0[2] + 2.6)
    flip = {"kind": "arc", "joint": "gun", "inner": (G0[0] + 16.0, G0[1], G0[2] + 2.4), "outer": muz,
            "color": SPARK, "white": 0.4, "taper": 0.2, "lines": 2}
    ov = {
        6: [dict(flip, **{"from": 5, "t0": 0.0, "t1": 0.9})],
        4: [{"kind": "burst", "joint": "gun", "point": muz, "r0_lu": 8.0, "r1_lu": 14.0, "n": 7,
             "a0": -80.0, "arc": 160.0, "color": SPARK}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], ATTACK_MS, impact=ATTACK_IMPACT,
                  overlays=ov, extra={"holdStep": 2, "holdLoop": [2, 3]})


# -- attack B: kneeling aimed shot (ANIM_SPEC appendix B) ----------------------------------------
# unique frames: 0 = A raise, 1 drop, 2 HOLD (kneeling, the carbine at his shoulder, squinting),
# 3 wobble (holdLoop), 4 FIRE, 5 kick, 6 lever down (a casing flies), 7 lever home, 8 rising,
# 9 = A settle, 10 = A settle
#        drop HOLD wob  FIRE kick lever home rise
KB_DROP = [7.0, 14.0, 14.0, 14.0, 13.5, 14.0, 14.0, 7.0]
KB_GX = [5.0, 6.0, 6.0, 6.0, 3.5, 5.0, 5.0, 4.5]
KB_GZ = [31.0, 34.0, 34.6, 34.0, 35.5, 33.5, 33.5, 30.0]
KB_DEG = [10.0, 2.0, 3.6, 2.0, 20.0, 6.0, 4.0, 36.0]
KB_LEVER = [0, 0, 0, 0, 0, 64, 4, 0]
KB_TR = [-6, -8, -8, -8, 4, -4, -6, -2]
KB_HR = [-6, -10, -11, -10, 6, -2, -4, 0]
KB_BX = [0.5, 1.0, 1.0, 0.0, -3.0, -1.0, -0.5, 0.0]
KB_BQ = [-0.04, -0.06, -0.06, 0.04, -0.10, 0.02, 0.0, 0.0]
KB_CAS = [None, None, None, None, None, (-3, 3, 60), (-10, 9, 200), (-16, 0, 330)]
KB_FRONT = [8.0, 12.5, 12.5, 12.5, 12.0, 12.5, 12.5, 7.0]


def _b_pose(i, turn=0.0):
    if i in (0, 9, 10):
        return _attack_pose(i, turn)
    k = i - 1
    lean = AIM_LEAN * turn
    pose = merge(hold(*_aim(KB_GX[k], KB_GZ[k], KB_DEG[k], turn)), {
        "torso": {"r": KB_TR[k] + lean},
        "head": {"r": KB_HR[k] + AIM_HEAD * turn, "x": 1.2 if k in (1, 2, 3) else 0.0},
        "hair": {"r": [0, 4, 6, 6, -10, -4, -1, 0][k]}, "crackle": {"show": k in (1, 2, 3)},
        "lever": {"r": KB_LEVER[k]},
        "flash": {"show": k == 3, "s": 0.8 if k == 3 else 1.0},
        "smoke": {"show": k == 4, "s": 0.9},
    }, M.body_about((0, 0, 22), x=KB_BX[k], q=KB_BQ[k]))
    if KB_CAS[k] is not None:
        x, z, r = KB_CAS[k]
        pose["casing"] = {"show": True, "x": x, "z": z - KB_DROP[k], "r": r}
    pose = KI.kneel(RIG, pose, LEGS, drop=KB_DROP[k], front=KB_FRONT[k])
    if k in (1, 2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0 - (0.4 if k == 2 else 0.0)}})
    elif k in (5, 6):
        pose = merge(pose, F.expr("grit"))
    return pose


def _attack_b():
    muz = MUZ[0] if MUZ else (G0[0] + LENGTH + 1.0, G0[1], G0[2] + 2.6)
    ov = {
        4: [{"kind": "burst", "joint": "gun", "point": muz, "r0_lu": 8.0, "r1_lu": 13.0, "n": 5,
             "a0": -60.0, "arc": 120.0},
            {"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 21, "spread": 0.7,
             "dir": -1.0}],
        6: [{"kind": "arc", "joint": "lever", "inner": (G0[0] + 1.0, G0[1], G0[2] - 2.0),
             "outer": (G0[0] + 3.0, G0[1], G0[2] - 7.0), "color": I.IRON_LT, "white": 0.4, "taper": 0.3,
             "lines": 1, "from": 5, "t0": 0.0, "t1": 1.0}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse=reuse, extra={"holdStep": 2, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 light: knocked back, the carbine kicks up in his hands, his hair stands on end
    def recoil(a):
        return merge(hold(PORT[0], PORT[1], PORT[2] + 16 * a), {"hair": {"r": 20 * max(a, 0)},
                                                                 "brow": {"z": 1.6 * max(a, 0)}})
    base = {j: v for j, v in STANCE.items() if j not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l",
                                                        "gun")}
    return K2.hit_v2(k, base, extra=recoil, arms=False, face_hurt=F.expr("squeeze", "grit"))


# die D1 v2 "back" (C1, C10; the audit: blown back by his own spark): the coils overload, a spark bursts from the
# emitter and throws him back off his feet in an arc onto his back, the carbine across him, his white hair frizzed
# straight up; the goggles fly off backward over his head and land behind him (C7)
DIE_NAME = "d1.back"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 14.0
DIE_DIST = 0.7     # a short throw: the long one ran him off the left of his canvas
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(-4.0, 2.0), v0=(-70.0, 100.0), floor_z=-HAT_C[2] + 2.0,
                       r0=30.0, spin_dps=420.0, g=1700.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    r = M.D1_V2["back"]["poses"][k]["r"]
    p = min(1.0, max(0.0, r / 90.0))

    def extra(kk, ctx):
        out = merge(hold(PORT[0], PORT[1], PORT[2] * (1 - p) + (176.0 - r) * p),
                    {"hair": {"r": 30 * ctx["flail"] + 16}})
        if HAT_FALL[kk] is not None:
            x, z, rr = HAT_FALL[kk]
            out.update({"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": rr}})
        return out
    return K2.die_d1v2(k, "back", {"torso": {"r": -1}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       dist=DIE_DIST, skip=("arm_r", "fore_r", "arm_l", "fore_l"))


def _die_clip():
    land = M.d1v2_land_x("back", DIE_CZ, HEIGHT_LU, DIE_DIST)
    ov = {0: [{"kind": "burst", "joint": "gun", "point": (G0[0] + LENGTH, G0[1], G0[2]), "r0_lu": 5.0, "r1_lu": 15.0, "n": 8, "a0": 0.0,
               "arc": 360.0, "color": "#BFE8FF"}],
          5: [M.ground_dust(land, size_lu=9.5, seed=163, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (the Spark Scientist hits air; they go to the extras sheet)
    aimed_a = AIMED.variants(RIG, attack, _attack_pose, AIM_W, aims=("up45", "up70"))
    aimed_b = AIMED.variants(RIG, attack_b, _b_pose, AIM_W_B, aims=("up45", "up70"))
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b
    return M.check_variants(M.check_contract_v2(cl, attack_ms=765, attack_impact_at=0.3804))
