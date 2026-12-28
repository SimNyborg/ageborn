"""Clockwork Tinker: Industrial Age rare Summoner (CONTENT_PLAN 5.5, X0 M3). Big wind-up key, ~64 lu.

Look (A11, Industrial palette): a small, round old inventor with a white walrus moustache and wild
white hair, round brass spectacles, a team waistcoat with a cream cog over a cream shirt, a leather
apron with pockets, iron-blue trousers and boots, and a backpack of brass gears and springs. He
carries an oversized brass wind-up key (a butterfly bow, a long stem, a leather grip).

"A viewer expects him to bonk foes with the big key, and to hurry along in a waddle, the gears on his
back ticking round." (His summon, the Clockwork Soldier, appears with a puff; no clip.)

Animation (ANIM_SPEC G2 hurried waddle, appendix B for a club: tap-tap-BONK, jab, low hook):
  idle      moves.idle_v3 (item 57 C4): winds the key and listens to the pack, then the spring boings
  walk      walk v3 brisk waddle at ground speed (card 65 x 1.25 = 81.25 lu/s): the key on the
            shoulder bobbing a frame late, the far fist pumping, the gear pack bouncing
  attack    TAP-TAP-BONK: two little taps with the key, then he rears it high over his head (the held
            extreme) and bonks it down on the target (a crescent smear, a ring of stars)
  attack_b  WIND-UP JAB: jabs the key's bow forward like winding a clock and twists it (a turning ring)
  attack_c  LOW HOOK: crouches with the key trailing behind his knee, then hooks it up into the legs
  hit       biped_v2 light (C3): knocked back, the cap and the spring bounce
  die       deaths_v3 d3.sag (C1, C10): runs down like a toy: sits, folds over his knees, the key drops (C7)
  ready     moves.ready_v1 (C6): the key choked up like a club, bouncing on his toes

Detail standard (art round W3, Track INDUSTRIAL): the inventor's workshop clothes. The waistcoat's cog whole
(conforming), team-dark ribs down its back and a stitched top edge; creases across the cream shirt's belly; the
leather apron's pocket stitched with tools in it (a screwdriver, a little wrench); the gear pack's frame riveted with
brass corner plates; a polished band down the key's stem; creases at the sleeves' elbows. He is a man, not a machine:
the soldier family (item 40 appendix A; the Clockwork Soldier is the mech), with sparks from the gear pack for his
trade. Damage spots (posed frames measured): the waistcoat's back (r 7.5), the pack's frame, the near sleeve, the
apron, a strip from the waistcoat's hem; sparks from the gears.
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "clockwork_tinker"
GAIT_NAME = "biped"
NAME = "Clockwork Tinker"
HEIGHT_LU = 64
CANVAS = (296, 272)
FEET = (128, 244)
ANCHORS = {"head": (2, 62), "hitCenter": (0, 30)}
NO_RETIME = True

FIST = (0.4, I.ARM_Y["r"] - 1.4, I.HAND_Z - 0.4)
HAFT = 24.0
HEAD_Z = FIST[2] + HAFT - 1.0
TIP = (FIST[0] + 6.0, FIST[1], HEAD_Z + 2.0)        # the key bow (the bonking end)
CAP_C = (1.0, 0.0, 57.4)
SHIRT = "#9C9A94"          # grey work shirt
SHIRT_DK = "#85837D"
WHITE = "#ECE6DA"
APRON = "#6B5444"
HAFT_C = "#C9AE84"
THREAD = "#CFC6B2"
BRASS_HI = "#D2C28E"       # W3: the key stem's polished band
CREAM_FOLD = "#C9C2B2"     # the shirt's creases

# the detail standard (art round W3): the pilot's soldier lifts; cloth, leather, brass, iron and skin apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the head (Track FACES, item 55 T-R2): the Industrial elder (a big hooked nose, crow's feet) with a round jowly face,
# kind lids and his own white walrus moustache: the tinker, a stocky build
HEAD_TYPE = H.card("industrial", "elder", hair=None, beard=None, moustache=None, jaw="jowl", lid=0.2, lid_tilt=-0.5,
                   mouth="smile", tone="fair")
BUILD = "stocky"   # (heavy overshoots the +2% pixel budget: the Friar measured 1.060)
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.SKIN: "skin", WHITE: "fur", I.CREAM: "cloth", I.CREAM_DK: "cloth", KI.CREAM: "cloth",
                           CREAM_FOLD: "cloth", THREAD: "cloth", I.DENIM: "cloth", APRON: "leather",
                           I.LEATHER: "leather", I.LEATHER_DK: "leather", I.BOOT: "leather", I.COAL: "leather",
                           I.COAL_LT: "leather", I.BRASS: "bronze", I.BRASS_LT: "bronze", BRASS_HI: "bronze",
                           I.IRON_DK: "iron", I.IRON_LT: "iron", I.GLASS: "glass", I.WOOD_LT: "wood",
                           "team": "cloth"})


def _pick(rig, joint, fist):
    """The big brass wind-up key along +Z from the fist; returns the bow centre."""
    cx, cy, cz = fist
    g = Geo().capsule((cx, cy, cz - 4.0), (cx, cy, cz + 3.0), 1.9, 1.8)
    rig.part(joint, g, I.LEATHER, outline=0.5)
    g = Geo().capsule((cx, cy, cz + 3.0), (cx, cy, cz + HAFT - 6.0), 1.5, 1.5)
    g.blob((cx, cy, cz - 5.0), (2.6, 1.6, 1.8), p=2.6)                  # the bit
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0.6)
    hz = cz + HAFT - 1.0
    g = Geo()
    for sx in (-1, 1):                                                   # butterfly bow
        g.blob((cx + sx * 5.6, cy, hz + 1.0), (5.0, 1.6, 4.4), p=2.4)
    g.blob((cx, cy, hz - 3.0), (2.6, 1.8, 2.6), p=2.6)
    rig.part(joint, g, I.BRASS, finish="metal", outline=0.8)
    g = Geo()
    for sx in (-1, 1):
        g.blob((cx + sx * 5.6, cy - 1.0, hz + 1.0), (2.0, 1.0, 1.6), p=2.4)
    rig.part(joint, g, I.COAL_LT, outline=0, highlight=False)           # holes in the bow
    g = Geo()   # W3: a raised rim round each lobe of the bow (the big brass butterfly read flat at 1x)
    for sx in (-1, 1):
        pts = [(cx + sx * 5.6 + 4.1 * math.cos(math.radians(a)), cy - 1.05, hz + 1.0 + 3.6 * math.sin(math.radians(a)))
               for a in range(0, 361, 30)]
        for p, q in zip(pts, pts[1:]):
            g.capsule(p, q, 0.42, segs=8, rings=2)
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0)
    g = Geo().capsule((cx + 0.75, cy - 1.15, cz + 4.6), (cx + 0.75, cy - 1.15, cz + HAFT - 7.0), 0.42, segs=8, rings=2)
    rig.part(joint, g, BRASS_HI, finish="metal", outline=0)            # W3: the stem's polished band
    return (cx, cy, hz + 1.0)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=I.DENIM)
    g = Geo().blob((0, 0, 27.6), (11.2, 10.6, 11.4), p=2.4, taper=(1.12, 0.9))   # round belly
    rig.part("torso", g, I.CREAM)
    vest = Geo().blob((0.4, 0, 27.0), (11.8, 11.0, 10.6), p=2.6, taper=(1.08, 0.9))
    vest.clip((0, 0, 35.0), (0, 0, 1))
    vface = F.Face(rig, "torso", [Geo().blob((0.4, 0, 27.0), (11.8, 11.0, 10.6), p=2.6, taper=(1.08, 0.9))])
    rig.part("torso", vest, team=True)
    g = IW.cog(vface, Geo(), (10.4, 28.4), s=0.9)       # W3: the cog whole (conforming)
    rig.part("torso", g, KI.CREAM, highlight=False, outline=0)
    _work_clothes(rig, vface)
    g = Geo().blob((0.5, 0, 15.6), (11.4, 10.6, 4.4), p=2.6, taper=(1.08, 1.0))
    g.clip((0, 0, 13.0), (0, 0, -1))
    rig.part("hips", g, team=True)
    rig.secondary("apron", "hips", (9.0, 0, 20.0), (10.0, 0, 12.0), max_deg=18, gain=1.2)
    g = Geo().blob((11.0, 0, 17.0), (1.8, 8.0, 6.0), p=2.6)
    rig.part("apron", g, APRON, outline=0.6)
    g = Geo().blob((12.6, -2.6, 16.2), (0.8, 2.6, 2.0), p=2.6)
    rig.part("apron", g, I.LEATHER_DK, outline=0.4)
    aface = F.Face(rig, "apron", [Geo().blob((12.6, -2.6, 16.2), (0.8, 2.6, 2.0), p=2.6)])
    IW.stitches(rig, "apron", aface, [(11.9, 14.4), (13.1, 14.3), (13.3, 17.9)], THREAD, w=0.45, dash=0.8, gap=0.6)
    g = Geo().capsule((12.4, -4.0, 17.6), (12.0, -4.2, 20.6), 0.55, segs=8, rings=2)      # a screwdriver in it
    rig.part("apron", g, I.WOOD_LT, outline=0.3)
    g = Geo().capsule((13.0, -1.6, 17.8), (13.6, -1.5, 20.2), 0.5, segs=8, rings=2)       # and a little wrench
    g.blob((13.7, -1.5, 20.6), (0.9, 0.5, 0.7), p=2.6)
    rig.part("apron", g, I.IRON_LT, finish="metal", outline=0.3)
    # the gear pack: a brass frame with cogs that tick round on their own joint
    rig.joint("pack", "torso", (-11.0, 0, 29.0))
    g = Geo().blob((-12.0, 0, 28.0), (4.0, 8.4, 8.6), p=3.0)
    rig.part("pack", g, team=True, outline=0.7)
    pface = F.Face(rig, "pack", [Geo().blob((-12.0, 0, 28.0), (4.0, 8.4, 8.6), p=3.0)])
    g = Geo()   # W3: brass corner plates riveted to the frame
    for x0, z0 in ((-16.2, 34.4), (-16.2, 20.4)):
        IW.field(g, pface, [(x0, z0), (x0 + 2.8, z0), (x0 + 2.8, z0 + 2.0), (x0, z0 + 2.0)], 0.45)
    rig.part("pack", g, I.BRASS_LT, finish="metal", outline=0.3)
    IW.rivets(rig, "pack", pface, [(-10.2, 35.2), (-10.2, 21.4)], r=0.75, fill=I.IRON_LT)
    rig.joint("gears", "pack", (-14.0, -3.0, 31.0))
    g = Geo().star((-14.0, -6.0, 32.0), 5.2, 4.0, 1.6, points=9)
    g.star((-15.0, -5.6, 23.4), 3.6, 2.7, 1.4, points=7)
    rig.part("gears", g, I.BRASS_LT, finish="metal", outline=0.6)
    g = Geo().sphere((-14.0, -7.2, 32.0), 1.4, cuts=2)
    rig.part("gears", g, I.IRON_DK, finish="metal", outline=0.3)
    rig.secondary("spring", "pack", (-11.0, 0, 37.0), (-12.0, 0, 44.0), max_deg=28, gain=1.6)
    g = Geo()
    for k in range(4):
        g.lathe([(1.6, 0), (1.8, 0.6), (1.6, 1.2)], (-11.5, 0, 37.5 + k * 1.6), (-11.5, 0, 38.7 + k * 1.6), segs=12)
    rig.part("spring", g, I.IRON_LT, finish="metal", outline=0.3)

    face = KI.head_face(rig, spec=HEAD_TYPE, brow=WHITE, brow_angry=False, mouth_dz=-9.2, mouth_w=5.6)
    del face
    I.moustache(rig, WHITE, curl=True, big=1.2)
    g = Geo().blob((-6.0, 0, 50.0), (6.0, 11.4, 6.4), p=2.0)            # wild white hair (a fringe at the back)
    g.blob((-1.0, -10.8, 53.0), (3.6, 2.6, 3.6), p=2.0)
    g.blob((-1.0, 10.8, 53.0), (3.6, 2.6, 3.6), p=2.0)
    rig.part("head", g, WHITE, finish="hair")
    I.ear(rig)
    rig.joint("hat", "head", CAP_C)
    _cap(rig, "hat")
    KI.loose(rig, "hat_loose", CAP_C, lambda j: _cap(rig, j))

    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=None, team_sleeve=True, fist=4.4, cuff=I.CREAM_DK)
        y = I.ARM_Y[s]
        g = Geo().blob((2.6, y - 1.5 * (1 if s == "r" else -1), I.HAND_Z + 0.6), (1.7, 1.6, 2.3), p=2.2)
        rig.part(f"hand_{s}", g, I.SKIN)

    rig.joint("key", "hand_r", FIST)
    rig.rest_scale["key"] = 1.15
    tip = _pick(rig, "key", FIST)
    KI.loose(rig, "key_loose", FIST, lambda j: _pick(rig, j, FIST))
    rig.track("keyBow", "key", tip)
    I.fuse_spark(rig, "key", (tip[0] + 1.0, tip[1] - 2.0, tip[2] - 1.0), size=2.0, name="clink", hidden=True)
    for s_ in ("r", "l"):   # W3: creases bunched at the sleeves' elbows (team-dark)
        y = I.ARM_Y[s_]
        lo = Geo().capsule((0, y, I.ELBOW_Z), (0, y, I.HAND_Z + 2.0), 4.1, 3.9)
        IW.folds(rig, f"fore_{s_}", F.Face(rig, f"fore_{s_}", [lo]), [[(-2.8, 26.4), (0.2, 25.6), (2.8, 26.6)]],
                 w=0.9, team=True)
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.52, 48.36), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _work_clothes(rig, vface):
    """W3: the waistcoat's ribs down its back and its stitched top edge; creases across the shirt's belly."""
    IW.folds(rig, "torso", vface, [[(x, 34.0), (x + 0.2, 21.0)] for x in (-8.2, -5.0, -1.8)], w=0.9)
    IW.stitches(rig, "torso", vface, [(-9.8, 34.4), (-3.0, 34.8), (3.0, 34.8), (9.6, 34.4)], THREAD)
    belly = Geo().blob((0, 0, 27.6), (11.2, 10.6, 11.4), p=2.4, taper=(1.12, 0.9))
    bface = F.Face(rig, "torso", [belly])
    IW.folds(rig, "torso", bface, [[(-4.0, 36.6), (2.0, 37.4)], [(-6.4, 35.8), (-1.0, 36.0)]], w=0.8, team=False,
             fill=CREAM_FOLD)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the long-
    service medal pinned at the near breast by the shoulder, where his arms and his tool never cover it; he already
    wears round brass spectacles, so his crest is the age's cog stuck in his wild hair; the ace's scarf knotted at
    the near side of the collar, so its ends stream back over his shoulder."""
    rig.mark_spot_at("token", "arm_r", 0.0, 33.0, 9.0, 4, "medal", team=True)
    rig.mark_spot("crest", "head", (-1.0, -2.0, 60.0), 14.0, 7, "cog")
    rig.mark_spot_at("motion", "arm_r", -3.0, 38.0, 18.0, 10, "scarf", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face or skin), measured in the posed frames: the
    waistcoat's back (the biggest team field the arm and the key leave clear, r 7.5), the gear pack's frame, the near
    sleeve, the apron, a strip torn from the waistcoat's hem; sparks from the gears (his trade, not damage to him)."""
    rig.damage_spot_at("vest", "torso", -7.0, 26.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("pack", "pack", -13.0, 27.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("sleeve", "arm_r", -1.0, 32.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("apron", "apron", 11.0, 13.0, 5.0, "cloth", fill=APRON)
    rig.damage_spot_at("hem", "hips", 4.0, 13.0, 7.0, "cloth", kind="strip", team=True)
    rig.damage_spot("gears", "gears", (-14.0, -7.6, 32.0), 3.5, "spark", kind="emit", normal=(-0.4, -1.0, 0.0))


def _cap(rig, joint):
    """Round brass spectacles (they bounce on hits and pop off in the death)."""
    x, y, z = CAP_C
    g = Geo()
    for yy in (-4.6, 4.2):
        g.lathe([(3.0, 0), (3.4, 0.4), (3.0, 0.8)], (x + 11.6, yy, z - 7.0), (x + 12.4, yy, z - 7.0), segs=16)
    g.capsule((x + 12.2, -1.6, z - 7.0), (x + 12.2, 1.2, z - 7.0), 0.5)
    rig.part(joint, g, I.BRASS_LT, finish="metal", outline=0.5)
    g = Geo()
    for yy in (-4.6, 4.2):
        g.blob((x + 12.3, yy, z - 7.0), (0.4, 2.8, 2.8), p=2.2)
    rig.part(joint, g, I.GLASS, finish="gloss", outline=0)


# -- poses ---------------------------------------------------------------------------------
def grip(a, f, w, la=-80.0, lf=-50.0, lean=0.0):
    """World angles: near arm (a, f) with the pick pointing w; far arm (la, lf)."""
    return merge(KI.aim_arm("r", a, f, lean, w), KI.aim_arm("l", la, lf, lean))


REST = (-60.0, 18.0, 132.0)     # the key sloped back on the shoulder
STANCE = merge(grip(-70.0, 10.0, 96.0, -70.0, -20.0, lean=-2.0), {"torso": {"r": -2.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): on the first breath he winds the key in the air with the far hand cupped to his ear,
    # listening to the pack (keys 1-3, head cocked); on the second the gears catch and the spring on his back gives
    # a little boing that makes him glance back over his shoulder (keys 4-5)
    wind = [0.0, 0.6, 1.0, 0.6, 0.0, 0.0][f]
    boing = [0.0, 0.0, 0.0, 0.0, 1.0, 0.3][f]

    def extra(ctx):
        return merge(grip(-70.0, 10.0, 96.0 + 22 * wind, -50.0 + 30 * wind, 30.0 + 40 * wind, lean=-2.0),
                     {"head": {"r": -4 + 6 * boing, "rz": 10 * wind - 14 * boing}, "gears": {"r": 40 * f},
                      "spring": {"r": 3 * ctx["lag"] + 24 * boing, "s": 1.0 + 0.12 * boing},
                      "pupils": {"x": -1.0 * boing}})
    return M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, face_blink=F.expr("blink"), blink=2)


SPEED = 81.25
LEGS = KI.legs_ik()
GAIT = KI.jog_gait(LEGS, SPEED, cycle_ms=560, stance=0.44)
CARRY = merge(grip(*REST, lean=-8.0), {"torso": {"r": -3.0}})


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"hand_r": {"r": -8 * lag}, "arm_r": {"r": 4 * lag}, "fore_r": {"r": -3 * lag},
                "hat": {"r": -2.0 * lag}, "gears": {"r": 8 * lag}}
    return M.walk_v3(RIG, f, merge(CARRY, {"gears": {"r": 45 * f}}), GAIT, legs=LEGS, bob=M.BRISK_BOB, sq=M.BRISK_SQ,
                     lean=-6.0, twist=9.0, nod=3.0,
                     arms={"l": KI.ArmChain("l")}, arm=36.0, extra=extra, report=report)


# -- attack A: tap-tap-BONK. Unique frames: 0 read, 1 raise, 2 tap, 3 HOLD (key high over his head),
# 4 smear, 5 IMPACT (bonk, squash), 6 recoil, 7 settle, 8 settle. Steps: read, raise, tap, tap held, HOLD,
# smear | IMPACT, recoil, settle, settle (pre-impact 290 of 680 ms, as SMALL_MELEE). Item 57 audit: the raise-tap-
# raise flicker on 30-35 ms steps read as a twitch; now one dip into the tap, held 65 ms, then the rear (same steps)
A_SEQ = [0, 1, 2, 2, 3, 4, 5, 6, 7, 8]
A_MS = [30, 35, 30, 35, 125, 35, 120, 100, 90, 80]
#       read raise tap HOLD smear IMP recoil settle settle
A_A = [-60, -20, -40, 90, 50, -16, -30, -50, -58]
A_F = [18, 40, 0, 130, 60, -26, -10, 6, 14]
A_W = [132, 110, 30, 176, 70, -34, 0, 90, 126]
A_LA = [-70, -60, -60, -120, -90, -50, -60, -66, -70]
A_LF = [-20, -10, -10, -150, -100, -40, -30, -24, -20]
A_T = [-2, 0, -4, 8, -6, -18, -10, -5, -3]
A_X = [0.0, 0.0, 1.0, -1.5, 2.0, 6.0, 4.0, 1.5, 0.5]
A_Z = [0.0, 0.0, 0.0, 2.0, 1.0, -4.0, -1.4, -0.4, 0.0]
A_Q = [0.0, 0.0, -0.03, 0.10, 0.06, -0.16, -0.05, 0.0, 0.0]
A_THR = [2, 4, 8, -6, 14, 28, 14, 6, 2]
A_SHR = [0, -2, -6, -12, -14, -32, -10, -4, 0]
A_THL = [-2, -4, -6, 10, -10, -24, -12, -6, -2]
A_SHL = [0, 0, -4, -12, -8, -20, -6, -2, 0]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(grip(A_A[f], A_F[f], A_W[f], A_LA[f], A_LF[f], lean=t), {
        "torso": {"r": t}, "head": {"r": -0.5 * t},
        "thigh_r": {"r": A_THR[f]}, "shin_r": {"r": A_SHR[f]},
        "thigh_l": {"r": A_THL[f]}, "shin_l": {"r": A_SHL[f]},
        "clink": {"show": f == 5},
        "gears": {"r": 30 * f}, "spring": {"r": [0, 0, 4, -8, 4, 12, 6, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if f == 3:
        pose = merge(pose, {"foot_r": {"r": -14}, "foot_l": {"r": -16}})
    if f == 4:
        pose["key"] = {"sz": 1.16}
    if f in (1, 2):
        pose = merge(pose, F.expr("grit"))
    elif f in (3, 4, 5):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return KI.ground_feet(RIG, pose, LEGS, toes={"r": -14, "l": -16} if f == 3 else None)


ARC = {"kind": "arc", "joint": "key", "inner": (FIST[0], FIST[1], FIST[2] + HAFT * 0.5),
       "outer": TIP, "color": I.BRASS_LT, "white": 0.35, "taper": 0.15, "lines": 3}


def _bonk(seed):
    return [{"kind": "burst", "joint": "key", "point": TIP, "r0_lu": 7.0, "r1_lu": 14.0, "n": 7,
             "a0": 20.0, "arc": 160.0, "color": "#FFF4D6"},
            {"kind": "rings", "joint": "key", "point": TIP, "radii_lu": (5.0, 8.0), "a0": 0.0, "a1": 180.0,
             "color": "#FFF4D6"},
            {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": seed, "spread": 0.8}]


def _attack_clip():
    ov = {
        2: [{"kind": "burst", "joint": "key", "point": TIP, "r0_lu": 3.0, "r1_lu": 6.0, "n": 4, "a0": 0.0, "arc": 120.0}],
        4: IW.smear_two_tone(dict(ARC, **{"from": 3, "t0": 0.0, "t1": 0.95}), band=0.5),     # W3: two-tone arcs
        5: IW.smear_two_tone(dict(ARC, **{"from": 4, "t0": 0.3, "t1": 1.0, "lines": 2}), band=0.5) + _bonk(71),
    }
    return M.clip("attack", [_attack_pose(f) for f in range(9)], A_MS, impact=5, smear=4, sequence=A_SEQ,
                  overlays=ov, extra={"holdStep": 4})


# -- attack B: wind-up jab: the key drawn back level at his chest, bow forward, then jabbed straight
# ahead and twisted like winding a clock. Unique frames: 0 = A read, 1 tuck, 2 HOLD, 3 smear,
# 4 IMPACT, 5 twist, 6 recoil, 7 = A settle, 8 = A settle; steps keep A's pre-impact 290 and 680 total.
B_SEQ = [0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 8]
B_MS = [30, 35, 30, 70, 90, 35, 120, 60, 40, 80, 90]
#        tuck HOLD smear IMP twist recoil
B_A = [-100, -150, -90, -20, -18, -40]
B_F = [-20, -50, -20, -12, -6, 10]
B_W = [10, 4, 2, 0, 20, 40]
B_T = [-2, 4, -8, -18, -16, -10]
B_TZ = [14, 28, 10, -16, -18, -8]
B_X = [-1.0, -3.0, 2.0, 10.0, 10.5, 6.0]


def _b_pose(i):
    if i in (0, 7, 8):
        return _attack_pose(i)
    k = i - 1
    t = B_T[k]
    pose = merge(grip(B_A[k], B_F[k], B_W[k], -60 + 10 * k, -20, lean=t), {
        "torso": {"r": t, "rz": B_TZ[k]}, "head": {"r": -0.3 * t, "rz": -0.5 * B_TZ[k]},
        "thigh_r": {"r": [10, 22, 26, 36, 34, 22][k]}, "shin_r": {"r": [-14, -36, -30, -28, -24, -14][k]},
        "thigh_l": {"r": [-10, -22, -26, -38, -34, -20][k]}, "shin_l": {"r": [-10, -20, -12, -4, -4, -4][k]},
        "key": {"r": [0, 0, 0, 0, 0, 0][k]},
    }, M.body_about((0, 0, 22), x=B_X[k], z=-2.0, q=[-0.06, -0.10, 0.06, -0.12, 0.03, -0.04][k]))
    if k == 2:
        pose["key"] = dict(pose.get("key", {}), sz=1.14)
    pose = merge(pose, F.expr("yell" if k in (2, 3, 4) else "grit"))
    return KI.ground_feet(RIG, pose, LEGS)


def _attack_b():
    jab = {"kind": "streak", "joint": "key", "point": TIP, "color": I.BRASS_LT, "width_lu": 8.0, "white": 0.35}
    ov = {
        3: [dict(jab, **{"from": 2, "t0": 0.0, "t1": 1.0})],
        4: [dict(jab, **{"from": 3, "t0": 0.4, "t1": 1.0, "width_lu": 6.0})] + _bonk(73),
        5: [{"kind": "rings", "joint": "key", "point": TIP, "radii_lu": (6.0, 9.0), "a0": -60.0, "a1": 220.0,
             "color": "#FFF4D6"}],
    }
    reuse = {0: ("attack", 0), 7: ("attack", 7), 8: ("attack", 8)}
    return M.clip("attack_b", [_b_pose(i) for i in range(9)], B_MS, impact=4, smear=3, sequence=B_SEQ,
                  overlays=ov, reuse=reuse, extra={"holdStep": 4})


# -- attack C: low hook: crouches with the key trailing behind his knee, then hooks it up and across.
# Unique frames: 0 = A read, 1 drop, 2 HOLD, 3 smear, 4 IMPACT, 5 bounce, 6 recoil, 7-8 = A settle.
C_SEQ = [0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 8]
C_MS = [30, 35, 30, 70, 90, 35, 120, 60, 40, 80, 90]
#        drop HOLD smear IMP bounce recoil
C_A = [-110, -150, -60, -12, -10, -30]
C_F = [-130, -170, -40, -8, -6, -20]
C_W = [190, 200, 40, -6, -8, 20]
C_T = [-4, 4, -16, -20, -18, -10]
C_TZ = [12, 22, -10, -16, -14, -6]
C_DROP = [4.0, 7.0, 6.0, 5.0, 5.0, 3.0]


def _c_pose(i):
    if i in (0, 7, 8):
        return _attack_pose(i)
    k = i - 1
    t = C_T[k]
    pose = merge(grip(C_A[k], C_F[k], C_W[k], -60, -40, lean=t), {
        "torso": {"r": t, "rz": C_TZ[k]}, "head": {"r": -0.4 * t, "rz": -0.5 * C_TZ[k]},
        "clink": {"show": k == 3},
    }, M.body_about((0, 0, 22), x=[0.0, -1.0, 3.0, 5.0, 5.0, 2.0][k], z=-C_DROP[k],
                    q=[0.0, -0.06, 0.06, -0.12, 0.03, 0.0][k]))
    pose = merge(pose, F.expr("yell" if k in (2, 3, 4) else "grit"))
    return KI.ground_feet(RIG, pose, LEGS, max_drop=8.0)


def _attack_c():
    hook = dict(ARC, t0=0.0, t1=0.95, lines=3)
    ov = {
        3: IW.smear_two_tone(dict(hook, **{"from": 2}), band=0.5),     # W3: two-tone (flat 0.35 on frame 3)
        4: IW.smear_two_tone(dict(hook, **{"from": 3, "t0": 0.3, "t1": 1.0, "lines": 2}), band=0.5) + _bonk(77),
    }
    reuse = {0: ("attack", 0), 7: ("attack", 7), 8: ("attack", 8)}
    return M.clip("attack_c", [_c_pose(i) for i in range(9)], C_MS, impact=4, smear=3, sequence=C_SEQ,
                  overlays=ov, reuse=reuse, extra={"holdStep": 4})


def _hit(k):
    # item 57 C3 light: knocked back, the spectacles and cap bounce, the spring on his pack wobbles
    def recoil(a):
        return {"hand_r": {"r": 12 * a}, "hat": {"z": 3.0 * max(a, 0), "r": 10 * a}, "spring": {"r": 18 * a}}
    return K2.hit_v2(k, CARRY, extra=recoil)


# die (C1, C10; deaths_v3 "d3.sag"): he runs down like his own toys. The struck jolt, then the legs give out slowly
# and he slides down to sit, the gears slowing; he sits for a beat, then folds over his knees, the key dropping from
# his hand and landing at his feet; the spring on his back gives a last sad boing (C7)
DIE_NAME = "d3.sag"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ = 27.0
DIE_SEAT = 13.0     # the pack on his back: seated lower, he sank through the ground
D_GEARS = [0.0, 40.0, 70.0, 90.0, 100.0, 104.0, 106.0, 106.0]   # the gears turn slower and stop
KEY_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=2, start=(4.0, 18.0), v0=(95.0, 50.0), floor_z=-FIST[2] + 5.0,
                        r0=10.0, spin_dps=260.0, lie_at=90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {"gears": {"r": D_GEARS[kk]}, "spring": {"r": 30 * ctx["flail"] + (26 if kk == 6 else 0)},
               "hat": {"r": -10.0 if kk >= 5 else 6 * ctx["flail"]},
               "body": {"z": [0, 0, 0, 0, 1.5, 4.0, 3.6, 4.0][kk]}}     # folded over, the pack holds him up
        if KEY_FALL[kk] is not None:
            x, z, r = KEY_FALL[kk]
            out.update({"key": {"hide": True}, "key_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return D3.biped(k, DIE_NAME, CARRY, HEIGHT_LU, extra=extra, center_z=DIE_CZ, seat_z=DIE_SEAT)


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {3: [M.ground_dust(land, size_lu=7.5, seed=167, puffs=3, spread=1.2, soft=True)]}
    return D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): squared up, the key choked up in both hands like a club, bouncing on his toes
def _ready(f):
    def extra(ctx):
        return merge(grip(-100.0 + 4 * ctx["rock"], -40.0 + 4 * ctx["lift"], 150.0, -70.0, -10.0, lean=-4.0),
                     {"spring": {"r": 4 * ctx["lift"]}})
    guard = merge({"torso": {"r": -8}, "head": {"r": 6}, "thigh_r": {"r": 14}, "shin_r": {"r": -12},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.6}}, F.expr("grit"))
    return KI.ground_feet(RIG, M.ready_v1(f, guard, bob=1.4, rock=1.4, extra=extra), LEGS)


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
