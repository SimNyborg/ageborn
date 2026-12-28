"""Carbineer: Industrial Age ranged (docs/design-lane-ages.md A17.10). Bullet (proj.bullet), 250 lu,
~68 lu.

Look (A17.12, Industrial palette): a frontier-style rifleman in a very wide-brimmed coal slouch hat
(the brim dips at the front and back) with a team band, a long team duster coat down to the shins
(lapels, brass buttons, a leather belt, a cream cog on the coat skirt, long coat tails that swing
behind him on follow-through), a cream neckerchief whose tails flutter, iron-blue trousers tucked
into tall boots with brass spurs, a dark moustache and a cartridge bandolier across the chest. He
carries a short lever-action carbine (brass receiver, wooden stock, big lever loop) at port arms.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_v3 (item 57 C4): tips his hat with the far hand on the second breath
  walk    C8 march (G2, no flight, 81 lu/s): forward lean, the carbine
          at port arms bobbing a frame late, the coat tails and kerchief swinging, planted feet
  attack  SNAP SHOT AND LEVER FLOURISH: snaps the carbine to his shoulder, squints down the sights
          (the held extreme), fires (one flash, a smoke puff), kicks, then flips the carbine up
          to the vertical with a crescent smear and throws the lever (a brass casing arcs away),
          snaps it home and brings the carbine down to port arms. The bullet leaves `muzzle` on
          the fire frame. While the sim wind-up lasts he holds the aim and the barrel wobbles
          (holdLoop: hold and wobble frames)
  attack_b  KNEELING AIMED SHOT: drops to one knee, the carbine to the shoulder, aims (the held
          extreme, holdLoop), fires, rides the kick, works the lever without the flip (a casing
          flies) and rises
  hit     moves.hit_v2 light (C3): the carbine jolts, the hat lifts
  die     D3 v2 "slump" (C9): sits down hard on the carbine's butt, keels onto his back, the gun along his legs
  kneel_fire  (signatures drop 2, the front rank of a Firing Line; the extras sheet) A STANCE: from port arms he
          drops to one knee, the carbine coming up to his shoulder, and the knee lands with a squash and a puff of
          dust (200 ms, played once); then he holds attack B's kneeling aim, the barrel rising and settling with his
          breath (`loopFrom` 2). One new frame (the landing); the rest are attack B's
  kneel_shot  (drop 2, the extras sheet) THE SHOT FROM THE KNEE, in place of the attack while he kneels: the
          attack's timing and fire step (765 ms, the shot at 291 ms), from the held aim to the held aim: aim, wobble,
          FIRE, kick, the lever (a casing flies), home and back to the aim, never rising. Every frame is attack B's
  square  (drop 2, the Square against a charger; the extras sheet) A BRACED LUNGE, the Fusilier's language in his own
          kit: from port arms he steps the near foot out and drops into a deep lunge, the far leg driven back, the
          duster's tails flaring, and snaps the carbine to his shoulder, the cheek on the stock, aimed up at a rider's
          chest (a carbine has no bayonet to present, so his hedge is the held aim); the plant with a squash, a yell
          and dust (180 ms, played once), then he holds it, breathing, the muzzle rising and settling, the brim tipped
          up and his eyes down the sights (`loopFrom` 2)

Detail standard (art round W3, Track INDUSTRIAL): the duster as worn canvas (a team-dark yoke seam over the
shoulders and a seam down the back, a pocket flap, pleats and a team-dark hem band down the long skirt, the cog
whole), the slouch hat in a mid-grey felt with a lit crown (the coal felt read as a hole), a stitched binding on the
brim, the carbine's barrel with a polished band and the stock with a grain line. Aimed (item 44): both shots up 45
and 70 degrees (aimed.variants on the carbine: the stock rises to the cheek, the body leans back). Damage spots
(posed frames measured): the coat's back (r 7.5), its skirt, the near sleeve, the hat, a strip torn from the hem.
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import look
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_bronze as RB
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "carbineer"
GAIT_NAME = "biped"
NAME = "Carbineer"
HEIGHT_LU = 68
CANVAS = (296, 236)
FEET = (108, 208)
ANCHORS = {"head": (2, 67), "hitCenter": (0, 32), "muzzle": (54, 36)}
NO_RETIME = True

G0 = (4.0, -15.0, 27.0)     # carbine grip at rest (character space)
FORE = 12.0
LENGTH = 38.0
HAT_C = (1.0, 0.0, 57.8)
KERCHIEF = "#D8CDB6"
HAT_FELT = "#5C5751"        # W3: a mid-grey felt (the coal felt read as a hole at 62 px)
HAT_BIND = "#47433F"        # the brim's stitched binding
GRAIN = "#7E6249"           # the stock's grain line
IRON_HI = "#9AA2AC"         # the barrel's polished band

# the detail standard (art round W3): the pilot's soldier lifts; cloth, felt, leather, wood, iron and brass apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2           # under the soldier lift (1.35): brass receiver, buttons, cartridges and spurs shine
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the head (Track FACES, item 55 T-R2): the Industrial lean type (a long face, a long nose, a narrowed squint) with
# stubble under his own curled moustache: the grim starter rifleman, a lean build
HEAD_TYPE = H.card("industrial", "lean", hair=None, moustache=None, beard="stubble", look=(0.4, 0.0), tone="tan")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.SKIN: "skin", I.HAIR: "fur", KERCHIEF: "cloth", HAT_FELT: "cloth", HAT_BIND: "cloth",
                           I.COAL: "cloth", I.COAL_LT: "cloth", I.DENIM: "cloth", I.LEATHER: "leather",
                           I.LEATHER_DK: "leather", I.BOOT: "leather", I.BRASS: "bronze", I.BRASS_LT: "bronze",
                           I.WOOD_LT: "wood", GRAIN: "wood", I.IRON_DK: "iron", I.IRON_LT: "iron", IRON_HI: "iron",
                           KI.CREAM: "cloth", I.SMOKE: "cloth", "team": "cloth"})


RIG = None


def build(rig):
    global RIG
    RIG = rig
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=I.DENIM, gaiter=I.LEATHER_DK, spur=I.BRASS_LT)   # brass spurs at the heels
    # the duster's back panel ends at the knee and the tails above the boots (hems >= 9 lu up)
    I.long_coat(rig, tail_len=6.0, long=True, hem_z=13.0, skirt_z=10.0)
    _coat_detail(rig)
    # bandolier across the chest (leather with brass cartridge tips)
    g = Geo().capsule((10.4, -7.0, 36.0), (8.0, 8.0, 19.0), 1.8)
    rig.part("torso", g, I.LEATHER, outline=0.6)
    g = Geo()
    for t in (0.2, 0.4, 0.6, 0.8):
        g.blob((10.4 - 2.4 * t + 0.9, -7.0 + 15.0 * t, 36.0 - 17.0 * t), (0.9, 1.1, 1.6), p=2.6)
    rig.part("torso", g, I.BRASS_LT, finish="metal", outline=0)
    # neckerchief knot and fluttering tails
    g = Geo().lathe([(7.2, 0), (7.8, 1.6), (7.4, 3.0)], (1.2, 0, 36.2), (1.2, 0, 39.2), segs=18)
    g.blob((8.6, -2.0, 36.4), (2.4, 2.6, 2.2), p=2.4)
    rig.part("torso", g, KERCHIEF, outline=0.6)
    rig.secondary("kerchief", "torso", (8.6, -2.0, 36.0), (6.0, -3.0, 29.0), max_deg=26, gain=1.5)
    g = Geo().blob((7.6, -2.6, 32.4), (1.8, 1.2, 3.6), p=2.4, rot=(0, 20, 0))
    rig.part("kerchief", g, KERCHIEF, outline=0.5)

    KI.head_face(rig, spec=HEAD_TYPE, brow=I.HAIR, brow_angry=False, mouth_dz=-9.2)
    I.moustache(rig, I.HAIR, curl=True)
    I.back_hair(rig, I.HAIR)
    I.ear(rig)
    rig.joint("hat", "head", HAT_C)
    I.slouch_hat(rig, c=HAT_C, joint="hat", color=HAT_FELT)
    _hat_detail(rig, "hat")
    KI.loose(rig, "hat_loose", HAT_C, lambda j: I.slouch_hat(rig, c=HAT_C, joint=j, color=HAT_FELT))

    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=None, team_sleeve=True, fist=4.4, cuff=I.COAL_LT)
    I.shoulders(rig)

    rig.joint("gun", "torso", G0)
    muzzle = I.lever_carbine(rig, "gun", G0, length=LENGTH, k=1.1)
    _carbine_detail(rig)
    g = Geo().blob((G0[0] + FORE, G0[1] + 2.4, G0[2] - 0.2), (3.6, 3.0, 3.4), p=2.4)
    rig.part("gun", g, I.SKIN)
    rig.track("muzzle", "gun", muzzle)
    I.muzzle_flash(rig, "gun", muzzle, size=1.8)
    rig.joint("smoke", "gun", muzzle, hidden=True)
    g = Geo()
    for dx, dz, r in ((6.0, 1.0, 4.0), (11.0, 3.0, 3.3), (3.0, 4.6, 3.0), (8.0, 6.4, 2.6)):
        g.sphere((muzzle[0] + dx, muzzle[1] - 2, muzzle[2] + dz), r, cuts=4)
    rig.part("smoke", g, I.SMOKE, finish="dust", outline=0.8)
    rig.joint("casing", "root", (G0[0] + 2, G0[1] - 2, G0[2] + 7), hidden=True)
    g = Geo().capsule((G0[0] + 0.5, G0[1] - 3, G0[2] + 6.2), (G0[0] + 4.0, G0[1] - 3, G0[2] + 8.0), 1.2)
    rig.part("casing", g, I.BRASS_LT, finish="metal", outline=0.5)
    MUZ.append(muzzle)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.5, 48.36), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _coat_detail(rig):
    """W3: the duster as worn canvas (rigs_industrial.long_coat's surfaces rebuilt for the ray casts)."""
    body = Geo().blob((0, 0, 27.6), (10.8, 9.8, 12.0), p=2.4, taper=(1.1, 0.94))
    body.blob((0.3, 0, 17.4), (11.2, 10.2, 5.0), p=2.6)
    tface = F.Face(rig, "torso", [body])
    # a yoke seam over the shoulders and a seam down the back
    IW.folds(rig, "torso", tface, [[(-9.6, 31.6), (-4.0, 33.6), (2.0, 34.2), (6.4, 33.0)],
                                   [(-8.2, 31.0), (-7.4, 25.0), (-7.0, 22.0)]], w=1.1, team=True)
    upper = Geo().blob((0.4, 0, 15.2), (11.6, 10.6, 5.4), p=2.6, taper=(1.12, 1.0))
    upper.clip((0, 0, 13.0), (0, 0, -1))
    skirt = Geo().blob((-1.0, 0, 11.0), (11.6, 11.4, 9.0), p=2.6, taper=(1.2, 0.98))
    skirt.clip((0, 0, 10.0), (0, 0, -1)).clip((0, 0, 16.0), (0, 0, 1)).clip((-1.0, 0, 0), (1, 0, 0))
    skirt.clip((0, -3.0, 0), (0, -1, 0))
    hface = F.Face(rig, "hips", [upper, skirt])
    # a pocket flap with a brass button, pleats down the back skirt and a team-dark hem band
    IW.panel(rig, "hips", hface, [(1.6, 16.4), (7.6, 16.2), (7.2, 13.8), (2.0, 14.0)], team=True)
    IW.rivets(rig, "hips", hface, [(4.6, 14.6)], r=0.9, fill=I.BRASS_LT)
    IW.folds(rig, "hips", hface, [[(-8.6, 15.4), (-9.2, 11.2)], [(-4.8, 15.6), (-5.0, 11.0)]], w=1.0, team=True)
    IW.folds(rig, "hips", hface, [[(-11.0, 11.0), (-6.0, 10.6), (-1.8, 10.8)]], w=1.6, team=True)
    g = IW.cog(hface, Geo(), (4.4, 11.6), s=0.85)     # the cog whole (conforming)
    rig.part("hips", g, KI.CREAM, highlight=False, outline=0)


def _hat_detail(rig, joint):
    """W3: a stitched binding round the slouch hat's brim and a lit crown top (the felt's planes read)."""
    x, y, z = HAT_C
    g = Geo().blob((x + 0.8, y, z + 0.6), (22.0, 19.0, 1.5), p=2.2)
    for v in g.bm.verts:
        dx, dy = (v.co.x - x) / 22.0, (v.co.y - y) / 19.0
        v.co.z -= 3.6 * dx * dx - 1.2 * dy * dy
    brim = F.Face(rig, joint, [g])
    pts = [(x - 20.4, z - 2.6), (x - 12.0, z + 0.2), (x - 2.0, z + 0.9), (x + 8.0, z + 0.4), (x + 17.0, z - 1.8),
           (x + 22.0, z - 3.6)]
    IW.stitches(rig, joint, brim, pts, HAT_BIND, w=0.8, dash=1.4, gap=0.8)
    # a second, team-dark band above the team hat band (a wider band in two tones: the team cue on the hat reads
    # at 62 px and keeps the team fill over 18% on the fire frames, where the flash widens the silhouette)
    g = Geo().lathe([(10.1, 0), (10.2, 1.0), (9.6, 2.2), (9.2, 2.6)], (x, y, z + 4.8), (x, y, z + 7.4), segs=24)
    look.team_part(rig, joint, g, outline=0.5)


def _carbine_detail(rig):
    """W3: a polished band along the barrel's top and a grain line down the stock."""
    gx, gy, gz = G0
    k = 1.1
    g = Geo().capsule((gx + 7.0, gy - 0.9, gz + 3.15 * k), (gx + LENGTH - 2.0, gy - 0.9, gz + 3.15 * k), 0.42,
                      segs=8, rings=2)
    rig.part("gun", g, IRON_HI, finish="metal", outline=0)
    g = Geo().capsule((gx - 13.0, gy - 2.1, gz - 3.4), (gx - 4.6, gy - 2.1, gz - 1.6), 0.4, segs=8, rings=2)
    g.capsule((gx + 8.0, gy - 1.7, gz + 0.2), (gx + 20.0, gy - 1.7, gz + 0.5), 0.36, segs=8, rings=2)
    rig.part("gun", g, GRAIN, outline=0, highlight=False)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the long-
    service medal pinned at the near breast by the shoulder, where his arms and his tool never cover it; the goggles
    on the crown of the slouch hat, above its team band; he already wears a fluttering neckerchief, so his L10 ace's
    scarf is tied round the hat's crown and streams back from its brim, clear of the carbine."""
    rig.mark_spot_at("token", "arm_r", -2.5, 36.0, 7.5, 4, "medal", team=True)
    rig.mark_spot("crest", "hat", (0.0, -2.0, 68.0), 14.0, 7, "goggles")
    rig.mark_spot("motion", "hat", (-8.0, 1.0, 62.0), 18.0, 10, "scarf", turn=-65)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin), measured in the posed frames: the
    coat's back (the biggest team field the arms and the carbine leave clear, r 7.5), the coat's skirt, the near
    sleeve, the hat's crown, a strip torn from the coat's hem."""
    rig.damage_spot_at("coat", "torso", -4.0, 27.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("skirt", "hips", -4.0, 12.6, 5.0, "cloth", team=True)
    rig.damage_spot_at("sleeve", "arm_r", -1.0, 34.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("hat", "hat", -2.0, 67.0, 5.0, "cloth", fill=HAT_FELT)
    rig.damage_spot_at("hem", "hips", -2.0, 9.6, 8.0, "cloth", kind="strip", team=True)


MUZ = []
PORT = (4.0, 27.0, 52.0)     # port arms: the carbine held diagonally across the chest


def hold(gx, gz, deg):
    return I.hold2("gun", G0, FORE, gx, gz, deg)


STANCE = merge(hold(*PORT), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths with the carbine at port arms; on the second the far hand leaves the
    # fore-end (key 3), touches the brim and dips it (key 4) and comes back (key 5)
    tip = [0.0, 0.0, 0.0, 0.5, 1.0, 0.3][f]

    def extra(ctx):
        return hold(PORT[0], PORT[1] + 0.6 * ctx["c"], PORT[2] + 2 * ctx["lag"])
    pose = M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=1)
    if tip > 0:
        a, fo = I.ik2(I.SH, (9.0, 55.0))
        la, lf = pose["arm_l"]["r"] - 90.0, pose["fore_l"]["r"] + pose["arm_l"]["r"] - 90.0
        na, nf = la + (a - la) * tip, lf + (fo - lf) * tip
        pose.update(I.arm("l", na, nf))
        pose["hat"] = {"r": -9 * tip, "z": -0.8 * tip, "x": 0.8 * tip}
        pose["head"] = dict(pose.get("head", {}), r=pose.get("head", {}).get("r", 0.0) - 4 * tip)
        if f == 4:
            pose = merge(pose, F.expr("grit"))
    return pose


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 77 ms --------------
SPEED = 81.25
LEGS = KI.legs_ik()
GAIT = M.march_gait(KI.jog_gait(LEGS, SPEED, cycle_ms=616))   # C8: stride and contacts kept


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(hold(PORT[0], PORT[1] + 0.5 * lag, PORT[2] - 2.5 * lag),   # the carbine steady at the port
                     {"hat": {"r": -2.0 * lag}, "kerchief": {"r": 6 * lag}, "coattail": {"r": 6 * lag}})
    return M.march_v1(RIG, f, {"torso": {"r": -2.0}}, GAIT, legs=LEGS, lean=-5.0, extra=extra, report=report)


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


# aimed shots (queue item 44, ageborn_art/aimed.py): a turn of `turn` degrees up raises the stock toward the cheek
# (the grip rises and draws back), leans the body back into the shot and tips the head up with it. The torso carries
# the carbine, so its lean is part of the turn.
AIM_LEAN = 0.22           # torso r per degree of turn (positive leans back)
AIM_RISE = 0.10           # grip z per degree up (torso space, lu)
AIM_DRAW = 0.05           # grip x per degree up (drawn back toward the shoulder)
AIM_HEAD = 0.30           # head r per degree, on top of the torso's lean
#        raise snap HOLD wob FIRE kick flip snap down settle settle
AIM_W = [0.0, 0.5, 1.0, 1.0, 1.0, 0.8, 0.35, 0.15, 0.0, 0.0, 0.0]
#        A    drop HOLD wob FIRE kick lever home rise  A    A
AIM_W_B = [0.0, 0.4, 1.0, 1.0, 1.0, 1.0, 0.8, 0.6, 0.25, 0.0, 0.0]


def _aim(gx, gz, deg, turn):
    """The grip and the carbine's angle (torso space) turned `turn` degrees up, with the torso's lean taken out."""
    if not turn:
        return gx, gz, deg
    up = max(0.0, turn)
    return gx - AIM_DRAW * up, gz + AIM_RISE * up, deg + turn - AIM_LEAN * turn


def _attack_pose(f, turn=0.0):
    wob = f == 3
    f = U_OF[f]
    lean = AIM_LEAN * turn
    gx, gz, deg = _aim(GX[f], GZ[f] + (0.7 if wob else 0.0), DEG[f] + (1.8 if wob else 0.0), turn)
    pose = merge(hold(gx, gz, deg), {
        "torso": {"r": TR[f] + lean},
        "head": {"r": HR[f] + AIM_HEAD * turn, "x": 1.2 if f in (1, 2, 3) else 0.0},
        "hat": {"r": [0, 0, 0, 0, 6, -4, -2, 0, 0, 0][f]},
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
            "color": I.IRON_LT, "white": 0.4, "taper": 0.2, "lines": 2}
    ov = {
        6: [dict(flip, **{"from": 5, "t0": 0.0, "t1": 0.9})],
        4: [{"kind": "burst", "joint": "gun", "point": muz, "r0_lu": 8.0, "r1_lu": 13.0, "n": 5,
             "a0": -60.0, "arc": 120.0}],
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
        "hat": {"r": [0, 0, 0, 0, 7, -3, -1, 0][k]},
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


# The kneel (signatures drop 2, the front rank of a Firing Line; the extras sheet, pipeline.POSE_CLIPS): a stance and
# a shot, as the Fusilier's. Until drop 2 `kneel_fire` was one kneeling shot the view could not hold as a stance.
#
# kneel_fire: steps 0-1 the 200 ms kneel, played once: attack B's drop (the carbine coming up), then the knee landing a
# touch below the hold with a squash and dust; steps 2-3 the 560 ms held aim (`loopFrom` 2): attack B's HOLD and its
# wobble, the barrel rising and settling with his breath.
STANCE_MS = [90, 110, 300, 260]


def _land_pose():
    """The knee lands: attack B's HOLD a little lower, squashed, the carbine still settling to the shoulder."""
    k = 1
    pose = merge(hold(KB_GX[k], KB_GZ[k] - 0.4, KB_DEG[k] + 3.0), {
        "torso": {"r": KB_TR[k] - 1.0}, "head": {"r": KB_HR[k] + 2.0, "x": 0.6}, "hat": {"r": 2.0},
        "lever": {"r": 0},
    }, M.body_about((0, 0, 22), x=KB_BX[k] + 0.3, q=-0.07))
    pose = KI.kneel(RIG, pose, LEGS, drop=15.4, front=KB_FRONT[k])
    return merge(pose, F.expr("grit"), {"brow": {"z": -0.8}})


def _kneel_stance():
    ov = {1: [{"kind": "dust", "ground": (-6.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 22, "spread": 0.8}]}
    return M.clip("kneel_fire", [_b_pose(1), _land_pose(), _b_pose(2), _b_pose(3)], STANCE_MS, loop=True,
                  overlays=ov, reuse={0: ("attack_b", 1), 2: ("attack_b", 2), 3: ("attack_b", 3)},
                  extra={"loopFrom": 2})


# kneel_shot: the attack's 765 ms and fire step (step 4, impactAt 0.3804), the held aim at step 2 looping with its
# wobble while the sim wind-up lasts (ANIM_SPEC R5). Its unique frames are attack B's (B_OF): the HOLD three times over
# (level, rising and held: the aimed variants turn them by their own weights), the wobble, FIRE, the kick, the lever,
# home twice. It starts and ends on the HOLD the stance holds.
B_OF = [2, 2, 2, 3, 4, 5, 6, 7, 7]
SHOT_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 0]
#             HOLD rise HOLD wob FIRE kick lever home home
SHOT_AIM_W = [0.0, 0.5, 1.0, 1.0, 1.0, 1.0, 0.8, 0.6, 0.25]


def _kneel_shot():
    return M.clip("kneel_shot", [_b_pose(i) for i in B_OF], ATTACK_MS, impact=4, sequence=SHOT_SEQ,
                  reuse={j: ("attack_b", i) for j, i in enumerate(B_OF)},
                  extra={"holdStep": 2, "holdLoop": [2, 3]})


def _reuse_aimed_b(aimed_k, aimed_b):
    """The kneeling shot aimed up (drop 2) turns attack B's kneeling frames by attack B's own aim, so a frame it poses
    exactly as attack B's aimed variant does (the same solved turn at the same weight) is that variant's frame, reused:
    only the rising and the lowering frames are new."""
    by = {v.name: v for v in aimed_b}
    for v in aimed_k:
        b = by[v.name.replace("kneel_shot", "attack_b", 1)]
        reuse = dict(getattr(v, "reuse", None) or {})
        b_reuse = getattr(b, "reuse", None) or {}
        for u, i in enumerate(B_OF):
            if u not in reuse and v.pose(u) == b.pose(i):
                reuse[u] = b_reuse.get(i, (b.name, i))
        v.reuse = reuse
        print(f"  {v.name}: {v.frames - len(reuse)} new frames (the rest attack B's)")


# square (signatures drop 2, the Square a line forms against a charger; the extras sheet, pipeline.POSE_CLIPS): the
# Fusilier's braced lunge in the Carbineer's kit. Steps 0-1 the 180 ms brace-in, played once (from port arms the near
# foot steps out and the carbine comes up to his shoulder; the foot plants in a deep lunge with a squash, a yell and
# dust, a touch past the hold); steps 2-5 the 960 ms held loop (`loopFrom` 2: he breathes, the muzzle rising and
# falling a little, the brim tipped up and his eyes down the sights). The feet are solved onto fixed marks from the
# plant on. Shouldered, not hip-braced: the short carbine at the hip hid behind the bodies of a Square at game scale.
SQUARE_MS = [80, 100, 260, 220, 260, 220]
# (the carbine is shouldered, its angle in torso space: the lean tips it down by as much, so it aims about 32 degrees
# up at a rider's chest; the cheek on the stock)
#          (grip x, z, deg)    lean   head  hat   body (x, z, q)        near foot (x, lift, ang)  far foot
SQUARE = [((4.0, 30.0, 40.0), -3.0, -2.0, 1.0, (0.4, -1.0, -0.03), (6.0, 4.0, 10.0), (-5.0, 0.0, 0.0)),    # step
          ((4.6, 32.4, 36.0), -7.0, -4.0, 3.0, (3.2, -4.8, -0.08), (10.0, 0.0, 0.0), (-12.5, 0.0, -20.0)),  # PLANT
          ((4.8, 33.0, 36.0), -4.0, -2.0, 4.0, (2.8, -3.8, -0.02), (10.0, 0.0, 0.0), (-12.5, 0.0, -20.0)),  # held
          ((4.8, 33.3, 36.6), -3.6, -1.6, 4.4, (2.8, -3.4, -0.01), (10.0, 0.0, 0.0), (-12.5, 0.0, -20.0)),
          ((4.8, 33.6, 37.2), -3.2, -1.2, 4.8, (2.8, -3.0, 0.0), (10.0, 0.0, 0.0), (-12.5, 0.0, -20.0))]


def _square(f):
    (gx, gz, deg), lean, head, hat, (bx, bz, q), near, far = SQUARE[f]
    pose = merge(hold(gx, gz, deg), {
        "torso": {"r": lean}, "head": {"r": head}, "hat": {"r": hat}, "pupils": {"z": 0.6},
        "lever": {"r": 0}, "coattail": {"r": [4, 12, 8, 7, 6][f]},
    }, M.body_about((0, 0, 22), x=bx, z=bz, q=q))
    pose = RB.plant(RIG, pose, LEGS, r=near, l=far, max_drop=5.0)
    if f == 1:
        return merge(pose, F.expr("yell"), {"brow": {"z": -1.4}})
    return merge(pose, F.expr("grit"), {"brow": {"z": -0.8 if f else -0.5}})


def _square_clip():
    ov = {1: [{"kind": "dust", "ground": (10.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 23, "spread": 0.8}]}
    return M.clip("square", [_square(f) for f in range(5)], SQUARE_MS, loop=True, sequence=[0, 1, 2, 3, 4, 3],
                  overlays=ov, extra={"loopFrom": 2})


def _hit(k):
    # item 57 C3 light: knocked back and down, the carbine jolts up, the slouch hat lifts
    def recoil(a):
        return merge(hold(PORT[0], PORT[1], PORT[2] + 16 * a), {"hat": {"z": 3.5 * max(a, 0), "r": 12 * a}})
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False)


# die D3 v2 "slump" (C9): shot through, he sits down hard and the carbine's butt hits the ground beside him; he
# leans on it a beat, it slides away under his hand and he keels onto his back with the gun lying across him; the
# slouch hat drops off behind (C7)
DIE_NAME = "d3.slump"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ = 30.0


def _die(k):
    def extra(kk, ctx):
        s, lie, pr = ctx["sit"], ctx["pose"].get("lie", 0.0), ctx["pose"]["r"]
        deg = (PORT[2] + 30 * s) * (1 - lie) + (-pr - 26.0) * lie    # butt down beside him, then low across his hips
        out = merge(hold(PORT[0] + 4 * s, PORT[1] - 2 * s - 9 * lie, deg),   # (the coat stays in view: team fill)
                    {"hips": {"z": 4.0 * s * (1 - 0.5 * lie)},       # his long legs: he sits a little higher
                     "thigh_r": {"r": -44 * lie}, "thigh_l": {"r": -52 * lie},
                     "shin_r": {"r": 10 * lie}, "shin_l": {"r": 4 * lie}})
        return out    # (the coal hat stays on: thrown off, it took the team fill under 18% on the lying frames)
    return K2.die_d3v2(k, "slump", {"torso": {"r": -2.0}}, HEIGHT_LU, center_z=DIE_CZ, seat_z=27.0, extra=extra,
                       arms=False)


def _die_clip():
    x = M.D3_V2["slump"]["poses"][4]["x"] * max(0.7, min(1.4, HEIGHT_LU / 68.0))
    ov = {4: [M.ground_dust(x, size_lu=8.5, seed=102, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=x, overlays=ov)


def clips():
    attack, attack_b = _attack_clip(), _attack_b()
    # aimed up about 45 and 70 degrees at flyers (Carbineer hits air; they go to the extras sheet)
    aimed_a = AIMED.variants(RIG, attack, _attack_pose, AIM_W, aims=("up45", "up70"))
    aimed_b = AIMED.variants(RIG, attack_b, _b_pose, AIM_W_B, aims=("up45", "up70"))
    for v in aimed_a:
        AIMED.check_timing(attack, v)
    for v in aimed_b:
        AIMED.check_timing(attack_b, v)
    # and the kneeling shot (drop 2), so the Firing Line's front member shoots flyers on his knee
    kneel_shot = _kneel_shot()
    aimed_k = AIMED.variants(RIG, kneel_shot, lambda u, t: _b_pose(B_OF[u], t), SHOT_AIM_W, aims=("up45", "up70"))
    for v in aimed_k:
        AIMED.check_timing(kneel_shot, v)
    _reuse_aimed_b(aimed_k, aimed_b)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed_a + aimed_b + [_kneel_stance(), kneel_shot] + aimed_k + [_square_clip()]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=765, attack_impact_at=0.3804))
