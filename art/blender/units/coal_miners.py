"""Coal Miners: Industrial Age common infantry pair (CONTENT_PLAN 5.5, X0 M1 squad). Pickaxe, ~66 lu.

One card trains two miners; this sheet is one miner (the game plays the two desynchronised).

Look (A11, Industrial palette): a stocky young pitman in a soft team miner's cap with a brass
headlamp (a cream glow), a sooty face with a smudge on the cheek and the nose, a team waistcoat
with a cream cog over a grey work shirt with the sleeves rolled up, a leather belt with a lamp tin,
iron-blue trousers tied under the knee with cord, gaiters and hobnail boots. He carries a pickaxe:
a long pale-wood haft and a curved iron double pick with a bright tip.

"A viewer expects him to swing the pick point-first down into the target with a clink spark,
and to trudge-jog along with the pick on his shoulder and his headlamp bobbing."

Animation (ANIM_SPEC G1, appendix B for a pick: overhead chop, low hack, butt jab):
  idle      moves.idle_v3 (item 57 C4): leans on the pick, wipes his brow on the second breath, the lamp swings
  ready     (C6) feet wide, the pick reared back over his shoulder
  walk      walk v3 bounce jog at ground speed (card 82 x 1.25 = 102.5 lu/s): the pick sloped on
            the shoulder bobbing a frame late, the far fist pumping, the lamp tin swinging
  attack    OVERHEAD PICK CHOP: both hands high, the pick reared back over his head (the held
            extreme), then he chops it point-first down in front (a crescent smear), CLINK (spark,
            dust), and pries it back out onto the shoulder
  attack_b  KNEELING HACK: drops to one knee and hacks the pick low and flat into the target's feet
  attack_c  HAFT JAB: chokes up on the haft and rams the butt end forward with a twist
  hit       moves.hit_v2 light (C3): the cap lifts
  die       D1 v2 "kneel" (C10): onto his knees, the pick clatters down ahead (C7), folds forward; the cap tips off

Detail standard (art round W3, Track INDUSTRIAL): a pitman's worn work clothes. The soft cap's crown in panels
(team-dark seams from the button) over a leather lamp band; the waistcoat's cog whole (conforming), a team-dark welt
pocket, a stitched top edge and a team-dark back strap with a brass buckle; a second roll on the near sleeve and
soot on it; the belt stitched and riveted with a brass buckle; leather straps buckled round the gaiters; the pick
head's polished band and grain down the haft. Damage spots (posed frames measured; never on the face or the
sooty skin): the waistcoat's back (r 7.5), the cap's crown, the near trouser leg, the near sleeve, a strip torn
from the hem under the belt.
"""
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "coal_miners"
GAIT_NAME = "biped"
NAME = "Coal Miners"
HEIGHT_LU = 66
CANVAS = (296, 272)
FEET = (128, 244)
ANCHORS = {"head": (2, 64), "hitCenter": (0, 31)}
NO_RETIME = True

FIST = (0.4, I.ARM_Y["r"] - 1.4, I.HAND_Z - 0.4)
HAFT = 34.0
HEAD_Z = FIST[2] + HAFT - 1.0
TIP = (FIST[0] + 13.0, FIST[1], HEAD_Z - 5.0)       # the pick point (leads the downward chop)
CAP_C = (1.0, 0.0, 57.4)
SHIRT = "#9C9A94"          # grey work shirt
SHIRT_DK = "#85837D"
SOOT = "#5E5652"
HAFT_C = "#C9AE84"
CORD = "#D9CCB0"
SHIRT_SOOT = "#77746F"     # W3: soot on the grey sleeve (a darker grey under the colour rule)
THREAD = "#CFC6B2"         # cream thread
GRAIN = "#A68A63"          # the haft's grain
IRON_HI = "#AEB5BD"        # the pick head's polished band

# the detail standard (art round W3): the pilot's soldier lifts; cloth, leather, iron, brass, wood and skin apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2           # under the soldier lift (1.35): the brass lamp, the buckles and the polished pick shine
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the head (Track FACES, item 55 T-R2): the Industrial youth (a button nose, big bright eyes) with his own soot
# smudges, grinning: the miners, a stocky build
HEAD_TYPE = H.card("industrial", "youth", hair=None, marks=(), mouth="grin", tone="brown")
BUILD = "stocky"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.SKIN: "skin", I.HAIR: "fur", SOOT: "skin", SHIRT: "cloth", SHIRT_DK: "cloth",
                           SHIRT_SOOT: "cloth", THREAD: "cloth", CORD: "cloth", KI.CREAM: "cloth", I.DENIM: "cloth",
                           HAFT_C: "wood", GRAIN: "wood", I.LEATHER: "leather", I.LEATHER_DK: "leather",
                           I.BOOT: "leather", I.COAL: "leather", I.IRON: "iron", I.IRON_LT: "iron", IRON_HI: "iron",
                           I.BRASS: "bronze", I.BRASS_LT: "bronze", "team": "cloth"})


def _pick(rig, joint, fist):
    cx, cy, cz = fist
    g = Geo().capsule((cx, cy, cz - 5.0), (cx, cy, cz + HAFT), 1.5, 1.3)
    rig.part(joint, g, HAFT_C, outline=0.6)
    g = Geo().capsule((cx, cy, cz - 5.0), (cx, cy, cz + 3.0), 1.9, 1.8)
    rig.part(joint, g, I.LEATHER, outline=0.5)                         # grip wrap
    hz = cz + HAFT - 1.0
    g = Geo().blob((cx, cy, hz), (3.0, 2.4, 3.2), p=2.6)              # the eye of the head
    g.capsule((cx, cy, hz), (cx + 9.0, cy, hz - 1.6), 2.2, 1.5)
    g.capsule((cx + 9.0, cy, hz - 1.6), (cx + 13.0, cy, hz - 5.0), 1.5, 0.6)   # front pick, curving down
    g.capsule((cx, cy, hz), (cx - 8.0, cy, hz - 1.2), 2.2, 1.6)
    g.capsule((cx - 8.0, cy, hz - 1.2), (cx - 11.0, cy, hz - 4.0), 1.6, 0.8)   # back pick
    rig.part(joint, g, I.IRON, finish="metal", outline=0.8)
    g = Geo().capsule((cx + 10.6, cy - 0.6, hz - 2.8), (cx + 13.0, cy - 0.6, hz - 5.0), 0.9, 0.5)
    rig.part(joint, g, I.IRON_LT, finish="metal", outline=0)          # bright worn tip
    # W3: a polished band along the head's top edge and the haft's grain (two lines down its near face)
    g = Geo().capsule((cx + 1.4, cy - 1.5, hz + 1.2), (cx + 8.6, cy - 1.2, hz - 0.2), 0.55, segs=10, rings=2)
    g.capsule((cx - 1.4, cy - 1.5, hz + 1.2), (cx - 7.6, cy - 1.3, hz + 0.2), 0.5, segs=10, rings=2)
    rig.part(joint, g, IRON_HI, finish="metal", outline=0)
    g = Geo().capsule((cx + 0.75, cy - 1.15, cz + 4.6), (cx + 0.7, cy - 1.0, cz + 15.0), 0.36, segs=8, rings=2)
    g.capsule((cx - 0.6, cy - 1.1, cz + 18.0), (cx - 0.55, cy - 0.95, cz + 29.0), 0.36, segs=8, rings=2)
    rig.part(joint, g, GRAIN, outline=0, highlight=False)
    return (cx + 13.0, cy, hz - 5.0)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=I.DENIM, gaiter=I.LEATHER_DK)
    for s in ("r", "l"):   # knee cords
        y = I.LEG_Y * I.SIDE_Y[s]
        g = Geo().lathe([(4.4, 0), (4.6, 0.8), (4.4, 1.6)], (0.6, y, KI.V3_KNEE_Z + 1.0), (0.6, y, KI.V3_KNEE_Z + 2.6),
                        segs=14)
        rig.part(f"thigh_{s}", g, CORD, outline=0.4)
    # grey shirt with a team waistcoat, a cog emblem and a belt with a lamp tin
    g = Geo().blob((0, 0, 28.0), (10.4, 9.4, 11.4), p=2.4, taper=(1.06, 0.94))
    rig.part("torso", g, SHIRT)
    rig.part("torso", _vest(), team=True)
    g = Geo()
    for z in (24.0, 29.5):
        g.sphere((11.3, -2.4, z), 0.9, cuts=2)
    rig.part("torso", g, I.BRASS_LT, finish="metal", outline=0.3)
    g = Geo().blob((1.2, 0, 37.0), (7.0, 7.6, 2.4), p=2.4)
    rig.part("torso", g, SHIRT_DK)
    g = Geo().blob((0.4, 0, 18.0), (11.6, 10.6, 2.0), p=3.2)
    rig.part("hips", g, I.LEATHER)
    _work_clothes(rig)
    g = Geo().blob((0.5, 0, 15.6), (11.0, 10.2, 4.4), p=2.6, taper=(1.08, 1.0))
    g.clip((0, 0, 13.0), (0, 0, -1))
    rig.part("hips", g, team=True)
    rig.secondary("lamptin", "hips", (-6.0, -10.6, 17.6), (-6.4, -11.4, 12.0), max_deg=26, gain=1.4)
    g = Geo().capsule((-6.2, -11.4, 16.4), (-6.4, -11.6, 13.0), 2.0, 2.2)
    rig.part("lamptin", g, I.BRASS, finish="metal", outline=0.6)

    face = KI.head_face(rig, spec=HEAD_TYPE, brow=I.HAIR, brow_angry=True, mouth_dz=-9.0, mouth_w=5.6)
    g = Geo()
    face.decal(g, face.hit(9.4, 44.0), F.ellipse(0, 0, 2.0, 1.2, 10), 0.4)    # soot on the cheek
    face.decal(g, face.hit(4.0, 52.4), F.ellipse(0, 0, 1.6, 0.9, 10), 0.4)    # and on the brow
    rig.part("head", g, SOOT, highlight=False, outline=0)
    I.back_hair(rig, I.HAIR)
    I.ear(rig)
    rig.joint("hat", "head", CAP_C)
    _cap(rig, "hat")
    _cap_detail(rig)
    KI.loose(rig, "hat_loose", CAP_C, lambda j: _cap(rig, j))

    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=SHIRT, team_sleeve=False, rolled=True, fist=4.6)
        y = I.ARM_Y[s]
        g = Geo().blob((2.6, y - 1.5 * (1 if s == "r" else -1), I.HAND_Z + 0.6), (1.7, 1.6, 2.3), p=2.2)
        rig.part(f"hand_{s}", g, I.SKIN)
        g = Geo().blob((0.2, y, I.ELBOW_Z - 3.0), (4.1, 4.1, 2.4), p=2.4)
        rig.part(f"fore_{s}", g, SOOT, highlight=False, outline=0)      # soot up to the elbows
    I.shoulders(rig, team=True)
    _sleeve_and_gaiters(rig)

    rig.joint("pick", "hand_r", FIST)
    tip = _pick(rig, "pick", FIST)
    KI.loose(rig, "pick_loose", FIST, lambda j: _pick(rig, j, FIST))
    rig.track("pickTip", "pick", tip)
    I.fuse_spark(rig, "pick", (tip[0] + 1.0, tip[1] - 2.0, tip[2] - 1.0), size=2.0, name="clink", hidden=True)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.5, 48.36), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _vest():
    g = Geo().blob((0.4, 0, 27.0), (11.0, 10.0, 10.6), p=2.6, taper=(1.05, 0.92))
    g.clip((0, 0, 36.0), (0, 0, 1))
    return g


def _work_clothes(rig):
    """W3: the waistcoat and the belt as a pitman's worn work clothes (see the module doc); the surfaces are rebuilt
    for the ray casts."""
    face = F.Face(rig, "torso", [_vest()])
    g = IW.cog(face, Geo(), (9.6, 28.0), s=0.9)
    rig.part("torso", g, KI.CREAM, highlight=False, outline=0)
    # a team-dark welt pocket low on the front, the top edge stitched in cream thread
    IW.panel(rig, "torso", face, [(4.8, 20.6), (9.8, 20.9), (9.8, 22.5), (4.8, 22.2)])
    IW.stitches(rig, "torso", face, [(-9.4, 34.9), (-3.0, 35.3), (3.0, 35.3), (9.2, 34.9)], THREAD)
    # the back's adjuster strap (team-dark) with a brass buckle
    IW.seam(rig, "torso", face, [(-10.4, 23.4), (-7.0, 23.6), (-3.8, 23.8)], w=1.5, team=True)
    g = Geo()
    IW.field(g, face, [(-6.6, 22.4), (-5.0, 22.4), (-5.0, 25.0), (-6.6, 25.0)], 0.5)
    rig.part("torso", g, I.BRASS_LT, finish="metal", outline=0.3)
    # the belt: stitched along its top, brass rivets and a brass buckle at the front
    belt = Geo().blob((0.4, 0, 18.0), (11.6, 10.6, 2.0), p=3.2)
    bface = F.Face(rig, "hips", [belt])
    IW.stitches(rig, "hips", bface, [(-10.0, 19.1), (-2.0, 19.3), (6.0, 19.2), (10.4, 18.9)], I.LEATHER_DK, w=0.6,
                dash=1.0, gap=0.8)
    IW.rivets(rig, "hips", bface, [(-8.4, 17.8), (-2.6, 17.9)], r=0.8, fill=I.BRASS_LT)
    g = Geo().blob((11.9, -2.6, 18.0), (1.0, 2.2, 1.8), p=3.2)
    rig.part("hips", g, I.BRASS_LT, finish="metal", outline=0.4)


def _sleeve_and_gaiters(rig):
    """W3: a second roll on the near sleeve and soot on it; leather straps buckled round the gaiters."""
    y = I.ARM_Y["r"]
    g = Geo().lathe([(4.6, 0), (4.8, 1.8), (4.5, 3.0)], (0, y, I.ELBOW_Z + 1.0), (0, y, I.ELBOW_Z + 4.0), segs=16)
    rig.part("arm_r", g, SHIRT_DK, outline=0.5)
    arm = Geo().capsule((0, y, I.SHOULDER_Z), (0, y, I.ELBOW_Z), 4.4, 4.1)
    IW.soot(rig, "arm_r", F.Face(rig, "arm_r", [arm]), [(-1.2, 30.4, 1.6, 1.1)], fill=SHIRT_SOOT)
    for s in ("r", "l"):
        ly = I.LEG_Y * I.SIDE_Y[s]
        k = 1.0 if s == "r" else 0.8
        g = Geo().lathe([(3.85, 0), (4.05, 0.6), (4.05, 1.4), (3.8, 2.0)], (0.75, ly, 8.6), (0.8, ly, 10.6), segs=16)
        rig.part(f"shin_{s}", g, I.LEATHER if k == 1.0 else "#564337", outline=0.4)
        if s == "r":
            g = Geo().blob((2.4, ly - 3.6, 9.6), (1.2, 0.6, 1.3), p=3.0)
            rig.part(f"shin_{s}", g, I.BRASS_LT, finish="metal", outline=0.3)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the long-
    service medal pinned at the near breast by the shoulder, where his arms and his tool never cover it; the goggles
    on the soft cap above the headlamp; the ace's scarf knotted at the near side of the collar, so its ends stream
    back over his shoulder."""
    rig.mark_spot_at("token", "arm_r", 0.0, 33.0, 7.5, 4, "medal", team=True)
    rig.mark_spot("crest", "hat", (2.0, -2.0, 65.0), 14.0, 7, "goggles")
    rig.mark_spot_at("motion", "arm_r", -3.0, 38.0, 18.0, 10, "scarf", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or the sooty skin), measured in the posed
    frames: the waistcoat's back (the biggest team field the arm and the pick leave clear, r 7.5), the cap's crown,
    the near trouser leg (the waistcoat's front hides behind the pick in most frames: 20% seen), the near sleeve, a
    strip torn from the hem under the belt."""
    rig.damage_spot_at("vest", "torso", -5.0, 29.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("cap", "hat", -1.0, 61.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("trousers", "thigh_r", -1.6, 16.0, 5.0, "cloth", fill=I.DENIM)
    rig.damage_spot_at("sleeve", "arm_r", -1.0, 31.0, 5.0, "cloth", fill=SHIRT)
    rig.damage_spot_at("hem", "hips", 5.0, 13.0, 7.0, "cloth", kind="strip", team=True)


def _cap(rig, joint):
    x, y, z = CAP_C
    g = Geo().blob((x, y, z + 1.4), (12.2, 11.6, 6.6), p=2.4)
    g.clip((x, y, z - 2.0), (0, 0, -1))
    rig.part(joint, g, team=True)
    g = Geo().blob((x + 11.0, y, z - 1.6), (5.0, 9.0, 1.1), p=2.8, rot=(0, -10, 0))
    rig.part(joint, g, I.LEATHER_DK, finish="gloss")
    g = Geo().lathe([(0, 0), (3.0, 0), (3.4, 2.6), (0, 3.0)], (x + 9.0, y, z + 2.6), (x + 12.6, y, z + 3.2), segs=16)
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0.6)         # the headlamp
    g = Geo().blob((x + 12.8, y, z + 3.2), (0.8, 2.4, 2.4), p=2.2)
    rig.part(joint, g, glow="#FFF1C8", outline=0)


def _cap_detail(rig):
    """W3: the soft cap's crown in panels (team-dark seams from a team-dark button) over a leather band that carries
    the lamp."""
    x, y, z = CAP_C
    crown = Geo().blob((x, y, z + 1.4), (12.2, 11.6, 6.6), p=2.4)
    crown.clip((x, y, z - 2.0), (0, 0, -1))
    cface = F.Face(rig, "hat", [crown])
    bx, bz = x + 0.6, z + 7.2
    lines = [[(bx - 0.8, bz - 0.6), (x - 7.0, z + 1.6)], [(bx, bz - 1.0), (x + 0.6, z + 0.6)],
             [(bx + 0.8, bz - 0.6), (x + 7.6, z + 2.4)]]
    IW.folds(rig, "hat", cface, lines, w=1.0, team=True)
    g = Geo().sphere((bx, -2.4, bz + 0.2), 1.3, cuts=2)
    IW.team_dark(rig, "hat", g, outline=0.3)
    IW.seam(rig, "hat", cface, [(x - 11.2, z - 0.2), (x - 2.0, z - 1.0), (x + 5.0, z - 1.0), (x + 9.6, z - 0.4)],
            fill=I.LEATHER, w=2.2)


# -- poses ---------------------------------------------------------------------------------
def grip(a, f, w, la=-80.0, lf=-50.0, lean=0.0):
    """World angles: near arm (a, f) with the pick pointing w; far arm (la, lf)."""
    return merge(KI.aim_arm("r", a, f, lean, w), KI.aim_arm("l", la, lf, lean))


REST = (-60.0, 18.0, 132.0)     # pick sloped back on the shoulder
STANCE = merge(grip(-66.0, 0.0, 100.0, -70.0, -20.0, lean=-2.0), {"torso": {"r": -2.0}})   # leaning on it


def _idle(f):
    # item 57 C4 (moves.idle_v3): two tired breaths leaning on the pick, the lamp tin swinging a beat behind; on the
    # second he drags the far forearm across his brow (key 4) and lets it drop (key 5)
    wipe = [0.0, 0.0, 0.0, 0.4, 1.0, 0.2][f]

    def extra(ctx):
        return merge(grip(-66.0, 0.0 + 2 * ctx["c"], 100.0 + 2 * ctx["c"],
                          -70.0 + 150 * wipe, -20.0 + 180 * wipe, lean=-2.0),
                     {"head": {"r": -4 * wipe}, "lamptin": {"r": 4 * ctx["lag"]}})
    pose = M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, face_blink=F.expr("blink"), blink=1)
    if f == 4:
        pose = merge(pose, F.expr("squeeze"))
    return pose


SPEED = 102.5
LEGS = KI.legs_ik()
GAIT = KI.jog_gait(LEGS, SPEED, cycle_ms=576)
CARRY = merge(grip(*REST, lean=-8.0), {"torso": {"r": -3.0}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": -8 * lag}, "arm_r": {"r": 4 * lag}, "fore_r": {"r": -3 * lag},
                "hat": {"r": -2.0 * lag}, "lamptin": {"r": 8 * lag}}
    return M.walk_v3(RIG, f, CARRY, GAIT, legs=LEGS, lean=-9.0, twist=7.0, nod=3.0,
                     arms={"l": KI.ArmChain("l")}, arm=36.0, extra=extra, report=report)


# -- attack A: overhead pick chop (moves.SMALL_MELEE_MS, impact on 6) -------------------------------
# frames: read, hitch, rise, HOLD (pick reared back over his head, both hands up), smear, smear,
# IMPACT (point-first in front, deep squash), pry, recoil, settle, settle. World angles.
#        read  hitch rise HOLD smear smear IMP pry  recoil settle settle
A_A = [-60, -40, 50, 100, 66, 18, -16, -24, -40, -52, -58]
A_F = [18, 50, 110, 132, 52, -2, -30, -40, -14, 4, 14]
A_W = [132, 140, 150, 172, 74, 4, -36, -44, 10, 90, 126]
A_LA = [-70, -50, 40, 92, 60, 12, -30, -36, -60, -70, -72]
A_LF = [-30, 20, 100, 126, 46, -8, -48, -56, -34, -26, -28]
A_T = [-3, 0, 6, 10, -6, -14, -22, -20, -10, -5, -3]
A_X = [0.0, -0.5, -1.0, -2.0, 1.5, 4.5, 7.0, 7.0, 4.0, 1.5, 0.5]
A_Z = [0.0, 0.0, 1.0, 2.4, 2.0, 0.0, -4.4, -3.4, -1.4, -0.4, 0.0]
A_Q = [0.0, 0.02, 0.05, 0.10, 0.08, 0.02, -0.16, -0.08, -0.05, 0.0, 0.0]
A_THR = [2, 0, -4, -6, 12, 20, 30, 28, 14, 6, 2]
A_SHR = [0, -4, -8, -12, -14, -18, -34, -30, -10, -4, 0]
A_THL = [-2, 2, 8, 10, -8, -16, -26, -26, -12, -6, -2]
A_SHL = [0, -6, -10, -12, -8, -8, -22, -18, -6, -2, 0]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(grip(A_A[f], A_F[f], A_W[f], A_LA[f], A_LF[f], lean=t), {
        "torso": {"r": t, "rz": -6 if f in (2, 3) else 4 if f in (5, 6, 7) else 0},
        "head": {"r": -0.5 * t},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
        "clink": {"show": f == 6},
        "lamptin": {"r": [0, 0, -6, -10, 4, 10, 14, 10, 4, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if f == 3:
        pose = merge(pose, {"foot_r": {"r": -14}, "foot_l": {"r": -16}})
    if f in (4, 5):
        pose["pick"] = {"sz": 1.16}
    if f in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return KI.ground_feet(RIG, pose, LEGS, toes={"r": -14, "l": -16} if f == 3 else None)


ARC = {"kind": "arc", "joint": "pick", "inner": (FIST[0], FIST[1], FIST[2] + HAFT * 0.5),
       "outer": (FIST[0] + 6.0, FIST[1], HEAD_Z), "color": I.IRON_LT, "white": 0.35, "taper": 0.15, "lines": 3}


def _impact_fx(seed):
    return [{"kind": "burst", "joint": "pick", "point": TIP, "r0_lu": 7.0, "r1_lu": 14.0, "n": 7,
             "a0": 20.0, "arc": 160.0, "color": "#FFF4D6"},
            {"kind": "dust", "joint": "pick", "point": TIP, "ground_snap": True, "size_lu": 7.0,
             "puffs": 4, "seed": seed, "spread": 1.2}]


def _attack_clip():
    ov = {
        4: [dict(ARC, **{"from": 3, "t0": 0.0, "t1": 0.95})],
        5: [dict(ARC, **{"from": 3, "t0": 0.35, "t1": 1.0})],
        6: [dict(ARC, **{"from": 5, "t0": 0.2, "t1": 1.0, "lines": 2})] + _impact_fx(41),
    }
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, extra=M.attack_timing("club", holdStep=3))


# -- attack B: kneeling hack: drops to one knee, the pick cocked back low behind his hip (the held
# extreme), then hacks it flat and low into the target's feet. Unique frames 0, 1, 9, 10 are A's.
#        drop HOLD smear smear IMP  bounce recoil
B_A = [-110, -150, -120, -60, -12, -10, -30]
B_F = [-130, -170, -110, -40, -8, -6, -20]
B_W = [190, 200, 120, 40, -6, -8, 20]
B_LA = [-60, -40, -90, -110, -40, -40, -60]
B_LF = [-40, -10, -80, -110, -30, -30, -40]
B_T = [-4, 4, -8, -16, -20, -18, -10]
B_TZ = [12, 22, 6, -10, -16, -14, -6]
B_DROP = [8.0, 14.0, 14.0, 14.0, 13.0, 13.5, 8.0]


def _b_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    t = B_T[k]
    pose = merge(grip(B_A[k], B_F[k], B_W[k], B_LA[k], B_LF[k], lean=t), {
        "torso": {"r": t, "rz": B_TZ[k]},
        "head": {"r": -0.4 * t, "rz": -0.5 * B_TZ[k]},
        "clink": {"show": k == 4},
    }, M.body_about((0, 0, 22), x=[0.0, -1.0, 1.0, 3.0, 5.0, 5.0, 2.0][k], q=[0.0, -0.06, 0.04, 0.06, -0.12, 0.03, 0.0][k]))
    if k in (2, 3):
        pose["pick"] = {"sz": 1.14}
    pose = KI.kneel(RIG, pose, LEGS, drop=B_DROP[k], front=12.0)
    if k in (0, 1):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (2, 3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return pose


def _attack_b():
    hack = dict(ARC, t0=0.0, t1=0.95, lines=3)
    ov = {
        4: [dict(hack, **{"from": 3})],
        5: [dict(hack, **{"from": 3, "t0": 0.35, "t1": 1.0})],
        6: [dict(hack, **{"from": 5, "t0": 0.2, "t1": 1.0, "lines": 2})] + _impact_fx(43),
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse, extra=M.attack_timing("club", holdStep=3))


# -- attack C: haft jab: chokes up, the pick held level at his chest with the butt forward, then rams
# the butt end straight ahead with a twist. Steps: A read 30, tuck 40, draw 70, HOLD 105, smear 25,
# lead 20 | IMPACT 120, twist 60, recoil 50, A settle 70, A settle 90
C_MS = [30, 40, 70, 105, 25, 20, 120, 60, 50, 70, 90]
#        tuck draw HOLD smear lead IMP  twist recoil
C_A = [-74, -120, -150, -96, -50, -20, -18, -40]
C_F = [10, -30, -50, -20, -10, -12, -6, 10]
C_W = [196, 186, 182, 180, 178, 176, 196, 160]
C_LA = [-70, -40, -20, -40, -60, -70, -66, -70]
C_LF = [-10, 20, 30, 10, -10, -20, -16, -20]
C_T = [-6, -2, 4, -8, -14, -18, -16, -10]
C_TZ = [8, 20, 30, 12, -4, -16, -18, -8]
C_X = [0.5, -1.5, -3.0, 2.0, 6.0, 10.0, 10.5, 7.0]
C_Z = [-1.0, -2.4, -3.6, -3.0, -2.8, -3.4, -2.8, -1.6]


def _c_pose(i):
    if i in (0, 9, 10):
        return _attack_pose(i)
    k = i - 1
    t = C_T[k]
    pose = merge(grip(C_A[k], C_F[k], C_W[k], C_LA[k], C_LF[k], lean=t), {
        "torso": {"r": t, "rz": C_TZ[k]},
        "head": {"r": -0.3 * t, "rz": -0.5 * C_TZ[k]},
        "thigh_r": {"r": [6, 14, 22, 26, 30, 36, 34, 22][k]}, "shin_r": {"r": [-8, -24, -36, -30, -26, -28, -24, -14][k]},
        "thigh_l": {"r": [-6, -14, -22, -26, -32, -38, -34, -20][k]}, "shin_l": {"r": [-6, -14, -20, -12, -6, -4, -4, -4][k]},
        "pick": {"z": [0, -6, -10, -10, -10, -10, -10, -6][k]},
    }, M.body_about((0, 0, 22), x=C_X[k], z=C_Z[k], q=[-0.04, -0.08, -0.10, 0.06, 0.04, -0.12, 0.03, -0.04][k]))
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return KI.ground_feet(RIG, pose, LEGS)


BUTT = (FIST[0], FIST[1], FIST[2] - 5.0)


def _attack_c():
    jab = {"kind": "streak", "joint": "pick", "point": BUTT, "color": I.WOOD_LT, "width_lu": 7.0, "white": 0.35}
    ov = {
        4: [dict(jab, **{"from": 3, "t0": 0.0, "t1": 1.0})],
        5: [dict(jab, **{"from": 3, "t0": 0.2, "t1": 1.0, "width_lu": 6.0})],
        6: [dict(jab, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 5.0}),
            {"kind": "burst", "joint": "pick", "point": BUTT, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6,
             "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 47, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], C_MS, impact=6, overlays=ov,
                  reuse=reuse, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light: knocked back and down, the cap lifts
    def recoil(a):
        return {"hand_r": {"r": 12 * a}, "hat": {"z": 3.0 * max(a, 0), "r": 10 * a}}
    return K2.hit_v2(k, CARRY, extra=recoil)


# die D1 v2 "kneel" (C10): the blow drops him onto his knees; the pick slides out of his hands and clatters down in
# front of him (C7); he sways back, then folds forward over his knees, and the lamp cap tips off ahead of him
DIE_NAME = "d1.kneel"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 14.0
PICK_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(6.0, 6.0), v0=(70.0, 40.0), floor_z=-5.0,
                        r0=-20.0, spin_dps=-160.0, g=1600.0, lie_at=-90.0, lie_every=180.0)
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=5, start=(12.0, -16.0), v0=(80.0, 30.0), floor_z=-50.0,
                       r0=-40.0, spin_dps=-200.0, g=1600.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {}
        if PICK_FALL[kk] is not None:
            x, z, r = PICK_FALL[kk]
            out.update({"pick": {"hide": True}, "pick_loose": {"show": True, "x": x, "z": z, "r": r}})
        if HAT_FALL[kk] is not None:
            x, z, r = HAT_FALL[kk]
            out.update({"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d1v2(k, "kneel", CARRY, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE, kneel_lu=6.0)


def _die_clip():
    land = M.d1v2_land_x("kneel", DIE_CZ, HEIGHT_LU)
    ov = {6: [M.ground_dust(land, size_lu=8.5, seed=103, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): feet wide, both hands on the haft, the pick reared back over his shoulder
def _ready(f):
    def extra(ctx):
        return grip(-110.0 + 3 * ctx["rock"], 60.0 + 3 * ctx["lift"], 150.0 - 5 * ctx["lift"], -100.0, 30.0)
    guard = merge({"torso": {"r": -7}, "head": {"r": 5}, "thigh_r": {"r": 16}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -12}, "shin_l": {"r": -8}, "hips": {"z": -2.0}},
                  F.expr("grit"), {"brow": {"z": -0.8}})
    return M.ready_v1(f, guard, bob=1.6, rock=1.3, extra=extra)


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
