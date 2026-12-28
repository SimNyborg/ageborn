"""Ion Ranger: Cosmic Age ranged (docs/design-lane-ages.md A17.11). Ion bolt (proj.ion) that arcs to
one more enemy, laser damage, ~70 lu.

Look (A17.12, Cosmic palette): a lean sharpshooter in a void undersuit with violet armour, a
tall pointed team hood (its tip follows through) with a violet lining over a dark cowl face with
one big round lens in a star-white bezel: a violet cyclops robot eye that acts (angry while
aiming, a slit on the shot, > < when hit, X on death). A short antenna with a violet tip, a team
chest plate with the pale Cosmic star, team shoulder pads, a belt with pouches and a mint
buckle, a violet power pack with a cable to the rifle. The long ion rifle (the reach cue): a
void and star-white stock and shroud, four mint coil rings along the barrel, a forked emitter.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_v3 (item 57 C4): two breaths at low ready; he peers along the barrel on the second
  walk    walk v3 bounce jog at ground speed (ANIM_SPEC G1, 81.25 lu/s, 656 ms): the rifle carried at port
          across the chest and bobbing a frame late, planted feet, the hood tip, antenna and cable
          swinging
  attack  SHOULDER SHOT WITH TRAVELLING RINGS: snaps the rifle to the shoulder, the coils light up
          one after another from the stock to the muzzle (a ring of light runs forward) while a
          charge ball swells between the forks (the held extreme), one flash, and the kick knocks
          him into a little back-hop; he lands, the coils vent, back to low ready. The bolt
          leaves `muzzle` on the fire frame.
  attack_b  HIP-FIRE: drops into a wide low crouch with the rifle braced at the hip, the coils
          whining (the held extreme), snaps one bolt off from the hip; the kick throws the muzzle up
  attack_c  KNEELING SHOT: drops onto one knee, tucks the rifle in tight and squints down the barrel
          with the lens (the held extreme), fires low and level; the kick rocks him back on his heel
  hit     moves.hit_v2 light (C3): knocked back and down, the hood tip whips, eye > <
  die     D1 v2 "kneel" (C10): down on his knees with the rifle, a sway back, and he folds forward over it, X eye
"""
import math

from ageborn_art import aimed as AIMED
from ageborn_art import face as FC
from ageborn_art import kit_bronze_detail as KB
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_future as KF
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_medieval as KM
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "ion_ranger"
GAIT_NAME = "biped"
NAME = "Ion Ranger"
HEIGHT_LU = 70
CANVAS = (330, 254)
FEET = (104, 212)
ANCHORS = {"head": (2, 68), "hitCenter": (0, 32), "muzzle": (60, 28)}
NO_RETIME = True

# the detail standard (art round W4): the soldiers' lifts on the Cosmic violet and star-white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
LOOK_SHADE = FW.SHADE_SOLDIER
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42)
MATERIAL_KINDS = FW.kinds_cosmic()

G0 = (4.0, -15.0, 27.0)      # rifle grip at rest (character space); the rifle is a torso child
L = 56.0                     # grip to the emitter tip
FORE = 16.0                  # the far hand holds the fore-grip this far along
MUZZLE = (G0[0] + L + 3.0, G0[1], G0[2] + 3.5)
COILS = (18.0, 25.0, 32.0, 39.0)
LENS = (10.4, -2.2, 50.4)


RIG = None


def build(rig):
    rig.visor_rest = "bar"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    KC.skeleton_v3(rig, head=(1, 0, 39))
    KC.legs_v3(rig, team_shin=True, knee=None)
    gx, gy, gz = G0
    rig.joint("gun", "torso", G0)

    # antenna behind the hood (follow-through)
    rig.secondary("antenna", "head", (-6.5, 7.0, 57.0), (-10.5, 8.0, 69.0), max_deg=16, gain=1.3)
    g = Geo().capsule((-6.5, 7.0, 57.0), (-10.2, 8.0, 68.0), 0.9)
    rig.part("antenna", g, K.STAR_TRIM, outline=1.0)
    g = Geo().sphere((-10.5, 8.0, 69.0), 1.9, cuts=3)
    rig.part("antenna", g, glow=K.VIOLET_GLOW, outline=1.0, outline_hex=K.VOID)

    # power pack cable from the pack to the rifle butt (follow-through)
    rig.secondary("cable", "torso", (-12.0, -5.0, 25.0), (-6.0, -10.0, 13.0), max_deg=16, gain=1.2)
    g = Geo()
    pts = [(-12.0, -5.0, 25.0), (-11.5, -8.0, 18.0), (-7.0, -10.5, 14.0), (-1.0, -12.5, 15.5)]
    for a, b in zip(pts, pts[1:]):
        g.capsule(a, b, 1.3, segs=8, rings=2)
    rig.part("cable", g, K.VOID_LT, outline=0.6)

    K.arm_parts(rig, "l")
    K.torso(rig, pack=True)
    g = Geo().blob((-11.4, 0, 36.6), (4.8, 8.8, 2.2), p=3.4)          # team band on the pack
    rig.part("torso", g, team=True, outline=0.6)
    g = Geo().blob((0.6, 0, 16.6), (10.4, 10.2, 4.0), p=2.8, taper=(1.1, 1.0))
    g.clip((0, 0, 13.2), (0, 0, -1))
    rig.part("hips", g, K.VIOLET_DK, finish="gloss")
    g = Geo().blob((5.0, -9.6, 20.2), (2.6, 1.8, 2.8), p=3.2).blob((-2.8, -9.6, 20.4), (2.4, 1.8, 2.6), p=3.2)
    rig.part("torso", g, K.VOID_LT, outline=0.6)
    chest = Geo().blob((1.8, 0, 31.4), (9.8, 10.5, 8.0), p=3.0, taper=(0.88, 1.0))
    cf = FC.Face(rig, "torso", [chest])
    g = KC.starmark(cf, Geo(), KM.scr(cf, (6.0, -9.0, 31.4)), s=0.95)
    rig.part("torso", g, KC.STAR_PALE, highlight=False, outline=0)

    # the hood: a team outer layer (its tall tip on a follow-through joint) with a violet lining
    # at the face opening, over a dark cowl face with the cyclops lens
    g = Geo().blob((1.0, 0, 50.0), (10.6, 10.2, 10.6), p=2.4)
    g.blob((1, 0, 42.4), (7.8, 7.8, 3.2), p=2.4)
    rig.part("head", g, K.VISOR, finish="gloss", outline_hex=K.VOID)
    hood = Geo().blob((-1.0, 0, 53.0), (12.6, 12.4, 13.0), p=2.3, taper=(1.0, 0.7), shift=(-0.25, 0))
    hood.clip((7.2, 0, 0), (1, 0, 0))
    rig.part("head", hood, team=True)
    rig.secondary("hood_tip", "head", (-5.0, 0, 60.0), (-13.0, 0, 70.0), max_deg=16, gain=1.2)
    g = Geo().blob((-8.0, 0, 64.0), (5.4, 5.0, 8.0), p=2.2, rot=(0, -38, 0))
    rig.part("hood_tip", g, team=True)
    g = Geo().lathe([(9.8, -0.9), (11.2, 0), (9.8, 0.9)], (7.6, 0, 50.0), (8.6, 0, 50.0), segs=28, squash=(1.0, 1.12))
    rig.part("head", g, K.VIOLET, finish="gloss", outline=0.6)                     # hood rim (lining)
    g = Geo().blob((-3.0, 0, 40.0), (9.0, 12.4, 4.0), p=2.4)                          # cowl on the shoulders
    rig.part("head", g, K.VOID_LT, outline=0.6)
    # the cyclops lens: a star-white bezel and a dark lens disc carrying one glyph eye
    x, y, z = LENS
    ax, ay = 1.0 / math.hypot(1.0, 0.3), -0.3 / math.hypot(1.0, 0.3)
    r = 5.0
    g = Geo().lathe([(0, -1.0), (r + 1.2, -1.0), (r + 1.7, 0.4), (r + 1.0, 1.7), (0, 1.2)], (x, y, z),
                    (x + ax, y + ay, z), segs=22)
    rig.part("head", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    lens = Geo().lathe([(0, 0), (r, 0), (r * 0.94, 1.0), (0, 1.5)], (x + ax * 1.2, y + ay * 1.2, z),
                       (x + ax * 2.2, y + ay * 2.2, z), segs=22)
    tf = FC.Face(rig, "head", [lens])
    ex, ez = KM.scr(tf, (x + ax * 2.6, y + ay * 2.6, z))
    KF.visor_face(rig, "head", [lens], (ex, ez), eye_dx=(0.0,), eye_rx=2.3, eye_rz=2.9, color=KC.VIO_EYE,
                  core=KC.VIO_CORE)
    rig.part("head", lens, K.VISOR, finish="gloss", outline=0.6, outline_hex=K.VOID)

    K.arm_parts(rig, "r")
    K.shoulders(rig)

    # the ion rifle, along +X from the grip
    y1 = gy + 1
    g = Geo().blob((gx + 8, y1, gz + 3.2), (13.0, 3.2, 4.0), p=3.6)             # receiver
    g.blob((gx - 7, y1, gz + 2.2), (5.8, 2.6, 3.8), p=3.4, rot=(0, 10, 0))       # stock
    g.blob((gx + 0.5, y1, gz - 1.5), (2.2, 2.0, 4.2), p=2.8, rot=(0, -12, 0))    # grip
    g.blob((gx + FORE, y1 + 1, gz - 0.6), (2.0, 1.8, 3.4), p=2.8, rot=(0, -8, 0))  # fore-grip
    rig.part("gun", g, K.VOID_LT)
    g = Geo().blob((gx + 9, y1, gz + 7.0), (11.0, 2.8, 2.2), p=3.4)             # top shroud
    g.blob((gx + 10, y1, gz + 10.2), (4.2, 1.6, 1.6), p=3.0)                    # scope
    g.lathe([(2.2, 0), (2.2, L - 14.0), (0, L - 13.8)], (gx + 14, y1, gz + 3.5), (gx + L, y1, gz + 3.5), segs=12)
    rig.part("gun", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((gx - 7.5, y1 - 0.4, gz + 2.6), (4.6, 2.9, 3.0), p=3.2, rot=(0, 10, 0))   # team stock plate
    g.blob((gx + 8.0, y1 - 2.4, gz + 3.8), (5.0, 0.8, 1.8), p=3.2)                            # team side panel
    rig.part("gun", g, team=True, outline=0.6)
    g = Geo().blob((gx + 13.6, y1 - 2.4, gz + 10.2), (0.8, 0.8, 1.2), p=2.0)
    rig.part("gun", g, glow=K.MINT, outline=0)
    for i, cx in enumerate(COILS):
        g = Geo().lathe([(0, -1.0), (3.9, -0.9), (4.2, 0), (3.9, 0.9), (0, 1.0)], (gx + cx, y1, gz + 3.5),
                        (gx + cx + 1, y1, gz + 3.5), segs=18)
        rig.part("gun", g, glow="#2FA884", outline=1.0, outline_hex=K.VOID)
        rig.joint(f"coil{i}", "gun", (gx + cx, y1, gz + 3.5), hidden=True)     # lit: a bigger pale ring
        g = Geo().lathe([(0, -1.3), (5.2, -1.1), (5.6, 0), (5.2, 1.1), (0, 1.3)], (gx + cx, y1 - 0.4, gz + 3.5),
                        (gx + cx + 1, y1 - 0.4, gz + 3.5), segs=18)
        rig.part(f"coil{i}", g, glow=K.MINT_CORE, outline=1.0, outline_hex=K.MINT)
    # emitter: two forks at the muzzle and a violet ring
    g = Geo()
    for dz in (3.4, -3.4):
        g.blob((gx + L - 1.0, y1, gz + 3.5 + dz), (5.4, 1.9, 1.3), p=2.6, rot=(0, -dz * 2.5, 0))
    g.lathe([(0, -0.5), (3.4, -0.4), (3.6, 1.6), (0, 1.8)], (gx + L - 6.0, y1, gz + 3.5), (gx + L - 4, y1, gz + 3.5), segs=16)
    rig.part("gun", g, K.VOID_LT, finish="gloss")
    g = Geo().lathe([(2.4, 0), (4.2, 0.2), (4.2, 1.4), (2.4, 1.6)], (gx + L - 4.0, y1, gz + 3.5),
                    (gx + L - 2.0, y1, gz + 3.5), segs=16)
    rig.part("gun", g, glow=K.VIOLET_GLOW, outline=0.8, outline_hex=K.VIOLET)
    g = Geo().blob((gx + 0.6, y1 - 1.6, gz + 1.8), (3.6, 3.2, 3.4), p=2.6)
    rig.part("gun", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    rig.track("muzzle", "gun", MUZZLE)

    mx, my, mz = MUZZLE
    K.orb(rig, "gun", (mx - 2.0, my - 1, mz), 3.0, name="charge", hidden=True)
    rig.joint("flash", "gun", MUZZLE, hidden=True)
    g = Geo().star((mx + 3.0, my - 3, mz), 10.0, 3.4, 1.4, points=4)
    rig.part("flash", g, glow=K.MINT, outline=0)
    g = Geo().blob((mx + 8.5, my - 2.5, mz), (10.0, 1.5, 2.4), p=2.0)
    rig.part("flash", g, glow=K.MINT, outline=0)
    g = Geo().sphere((mx + 2.0, my - 4.5, mz), 3.6, cuts=3)
    rig.part("flash", g, glow=K.MINT_CORE, outline=0)
    K.puff(rig, "gun", (gx + 28, y1, gz + 9.0), size=0.9, name="vent")
    # (W4) seams round the barrel between the coils and along the receiver
    g = Geo()
    for cx in (21.5, 35.5, 46.0):
        g.lathe([(0, -0.3), (2.45, -0.25), (2.45, 0.25), (0, 0.3)], (gx + cx, y1, gz + 3.5), (gx + cx + 1, y1, gz + 3.5),
                segs=12)
    g.blob((gx + 8, y1 - 3.0, gz + 5.0), (9.0, 0.3, 0.35), p=3.0)
    rig.part("gun", g, FW.LINE_ON_STAR, outline=0, highlight=False)
    FW.cosmic_body(rig, team_shin=True, pad_r=(7.0, 6.0, 5.6))
    hc, hrad, ht, hs = (-1.0, 0, 53.0), (12.6, 12.4, 13.0), (1.0, 0.7), (-0.25, 0)
    hf = FC.Face(rig, "head", [Geo().blob(hc, hrad, p=2.3, taper=ht, shift=hs)])
    # (the W4 review's nit 3) two broad cloth planes down the hood's side, each a ridge of the team cloth whose upper
    # edge takes the light, with a team-dark crease along its lower edge (r6's two thin folds read as cracks at x3)
    for pts, rs in ((((-0.6, 62.4), (-4.0, 57.0), (-6.0, 51.0), (-6.0, 45.4)), [1.5, 1.9, 1.9, 1.5]),
                    (((-7.6, 60.0), (-10.2, 54.4), (-11.4, 48.4)), [1.4, 1.7, 1.4])):
        g = KB.ridge(hc, hrad, pts, rs, p=2.3, taper=ht, shift=hs, bulge=0.55)
        rig.part("head", g, team=True, outline=0)
        crease = [(x + 1.9, z - 0.7) for x, z in pts]
        FW.folds(rig, "head", hf, [[FW.sc(hf, x, z, KB.blob_y(hc, hrad, x, z, p=2.3, taper=ht, shift=hs))
                                    for x, z in crease]], w=0.8, team=True)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the side of the hood (the back and the chest sit behind the near arm and the rifle), the crystal shards
    growing from the crown of the hood, swept back, the crystal chimes hanging from the back of the hood"""
    rig.mark_spot_at("token", "head", -6.0, 48.0, 7.5, 4, "stud", team=True)
    rig.mark_spot("crest", "head", (4.0, -2.0, 64.9), 14.0, 7, "shards")
    rig.mark_spot_at("motion", "head", -10.3, 44.0, 19.0, 10, "chimes", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier; never on the face): the team hood, the near team pad, the
    pack's team band, the violet hip skirt, the near team greave."""
    rig.damage_spot_at("hood", "head", -7.0, 50.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("pack", "torso", -11.4, 36.6, 5.0, "metal", team=True)
    rig.damage_spot_at("skirt", "hips", -4.0, 15.0, 5.0, "metal", fill=K.VIOLET_DK)
    rig.damage_spot("greave", "shin_r", (1.9, -K.LEG_Y - 4.2, 8.8), 5.0, "metal", team=True, normal=(0, -1, 0))


# -- poses -----------------------------------------------------------------------------------
LOW = (6.0, 25.5, -6.0)     # low ready: grip x, z (torso space), rifle angle
AIM = (7.5, 34.5, 0.0)


def hold(gx, gz, deg):
    return K.hold2("gun", G0, FORE, gx, gz, deg)


STANCE = merge(hold(*LOW), {"torso": {"r": -2.0}})


def _lit(n):
    return {f"coil{i}": {"show": True} for i in range(n)}


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths at low ready, the muzzle riding them a beat late; on the second he lifts
    # the rifle to peer along the barrel at the emitter (keys 3-5: it lights on 4, a squint on 5)
    peer = [0.0, 0.0, 0.0, 0.5, 1.0, 0.7][f]

    def extra(ctx):
        return merge(hold(LOW[0] + 1.5 * peer, LOW[1] + 8.0 * peer, LOW[2] + 22.0 * peer + 1.2 * ctx["lag"]),
                     {"head": {"r": -9.0 * peer}})
    pose = M.idle_v3(f, {"torso": {"r": -2.0}}, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f == 4:
        pose.update(_lit(1))
    if f == 5:
        pose = merge(pose, KF.glyph("g_squint"))
    return pose


# -- walk v3: G1 bounce jog at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 77 ms -------------
SPEED = 81.25
LEGS = KC.legs_ik()
GAIT = KC.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
# walk carry: the long rifle at port, slanted up across the chest, the far hand on the receiver
PORT = (0.0, 23.0, 40.0)
PORT_FORE = 11.0


def carry(gx, gz, deg):
    return K.hold2("gun", G0, PORT_FORE, gx, gz, deg)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(carry(PORT[0], PORT[1] + 1.0 * lag, PORT[2] - 4.0 * lag),
                     {"antenna": {"r": 0.0}, "hood_tip": {"r": 0.0}, "head": {"r": 4.0 - 2.0 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -3.0}}, GAIT, legs=LEGS, lean=-10.0, twist=6.0, nod=3.0,
                     extra=extra, report=report)


# -- attack: shoulder shot with travelling rings (748 ms, impact at 374 ms = 0.5, as shipped) ------
ATTACK_MS = [50, 60, 80, 184, 90, 70, 70, 60, 84]
ATTACK_IMPACT = 4
#     raise  aim  charge HOLD  FIRE  hop  land  vent settle
GX = [7.0, 7.5, 7.5, 7.0, 7.5, 3.5, 4.5, 5.5, 6.0]
GZ = [30.0, 34.5, 34.5, 34.2, 34.5, 38.0, 33.0, 29.0, 26.0]
DEG = [-4.0, 0.0, 0.0, 1.0, 0.0, 16.0, 8.0, 2.0, -5.0]
BX = [0.0, 0.5, 0.8, 1.2, 0.0, -5.0, -7.0, -4.0, -1.0]
BZ = [0.0, -0.4, -0.9, -1.6, -0.6, 4.5, 0.0, 0.0, 0.0]
BQ = [0.0, -0.02, -0.04, -0.08, 0.04, 0.06, -0.12, -0.02, 0.0]
TR = [-2, -4, -5, -7, -3, 10, 5, 0, -2]
HD = [-2, -6, -8, -9, -6, 8, 3, 0, -1]
LIT = [1, 2, 3, 4, 0, 0, 0, 0, 0]
CHG = [0, 0, 0.55, 1.3, 0, 0, 0, 0, 0]
THR = [4, 10, 14, 18, 14, 34, 8, 6, 2]
SHR = [0, -4, -8, -10, -8, -30, -6, -2, 0]
THL = [-4, -10, -14, -18, -18, 6, -12, -8, -4]
SHL = [0, -2, -6, -8, -6, -34, -4, 0, 0]
EYES = ["eyes", "g_angry", "g_angry", "g_angry", "g_squint", "g_wide", "g_hurt", "eyes", "g_happy"]


# aimed shots (queue item 44, ageborn_art/aimed.py; W4): the Pulse Trooper's rule, a turn of `turn` degrees up raises
# the rifle toward the cheek and leans the torso back (the torso carries the rifle, so its lean is part of the turn)
AIM_LEAN = 0.22           # torso r per degree of turn (positive leans back)
AIM_RISE = 0.10           # grip z per degree up (torso space, lu)
AIM_DRAW = 0.05           # grip x per degree up (drawn back toward the shoulder)
AIM_HEAD = 0.30           # head r per degree, on top of the torso's lean
#        raise aim charge HOLD FIRE hop land vent settle
AIM_W = [0.0, 0.6, 1.0, 1.0, 1.0, 0.8, 0.5, 0.2, 0.0]


def _aim(gx, gz, deg, turn):
    """The grip and the rifle's angle (torso space) turned `turn` degrees up, with the torso's lean taken out."""
    if not turn:
        return gx, gz, deg
    up = max(0.0, turn)
    return gx - AIM_DRAW * up, gz + AIM_RISE * up, deg + turn - AIM_LEAN * turn


def _attack_pose(f, turn=0.0):
    pose = merge(hold(*_aim(GX[f], GZ[f], DEG[f], turn)), _lit(LIT[f]), {
        "torso": {"r": TR[f] + AIM_LEAN * turn},
        "head": {"r": HD[f] + AIM_HEAD * turn, "x": 1.0 if f in (1, 2, 3, 4) else 0.0},
        "thigh_r": {"r": THR[f]}, "shin_r": {"r": SHR[f]},
        "thigh_l": {"r": THL[f]}, "shin_l": {"r": SHL[f]},
        "charge": {"show": CHG[f] > 0, "s": max(CHG[f], 0.01)},
        "flash": {"show": f == 4},
        "vent": {"show": f in (6, 7), "s": 0.8 if f == 6 else 1.25, "z": 0.0 if f == 6 else 3.0},
    }, M.body_about((0, 0, 22), x=BX[f], z=BZ[f], q=BQ[f]))
    if f == 3:
        pose["body"]["x"] += 0.35          # a charge tremble
    return KI.ground_feet(RIG, merge(pose, KF.glyph(EYES[f])), LEGS)


def _attack_clip():
    gx, gy, gz = G0

    def ring(cx, radii):
        return {"kind": "rings", "joint": "gun", "point": (gx + cx, gy, gz + 3.5), "radii_lu": radii,
                "a0": -80.0, "a1": 80.0, "color": K.MINT_CORE}
    ov = {
        1: [ring(COILS[1] + 2.0, (6.0,))],
        2: [ring(COILS[3] + 2.0, (6.5,))],
        3: [ring(L + 4.0, (7.0, 10.5))],
        4: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 8.0, "r1_lu": 14.0, "n": 5,
             "a0": -60.0, "arc": 120.0, "color": K.MINT_CORE}],
        6: [{"kind": "dust", "ground": (-3.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 5, "spread": 0.8,
             "color": "#DCD6E8"}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov)


# -- attack B: hip-fire (A's 748 ms, impact at 374 ms) ------------------------------------------
# steps: drop 50, brace 70, HOLD 194 (a wide low crouch, the rifle braced at the hip, coils whining),
# snap 60 | FIRE 90, kick 70 (the muzzle thrown up), rise 70, A vent 60, A settle 84
B_MS = [50, 70, 194, 60, 90, 70, 70, 60, 84]
#      drop  brace HOLD  snap  FIRE  kick  rise
B_GX = [5.0, 2.5, 1.5, 3.0, 3.0, 0.0, 3.5]
B_GZ = [26.0, 21.0, 19.5, 20.0, 20.0, 23.5, 26.5]
B_DEG = [-6.0, 4.0, 8.0, 3.0, 3.0, 34.0, 12.0]
B_BX = [0.0, -0.5, -1.0, 0.5, -1.0, -4.5, -2.0]
B_BZ = [-2.0, -6.0, -8.0, -7.5, -7.0, -5.0, -2.5]
B_BQ = [-0.03, -0.06, -0.09, 0.0, 0.05, -0.08, 0.02]
B_TR = [-4, 4, 7, 4, 6, 14, 5]
B_HR = [-4, -6, -8, -6, -4, 10, 2]
B_THR = [10, 24, 30, 30, 30, 24, 12]
B_SHR = [-6, -18, -24, -24, -22, -16, -8]
B_THL = [-10, -22, -28, -28, -30, -24, -12]
B_SHL = [-4, -16, -22, -22, -20, -12, -6]
B_LIT = [1, 2, 4, 4, 0, 0, 0]
B_EYES = ["g_angry", "g_angry", "g_angry", "g_squint", "g_squint", "g_hurt", "eyes"]


def _b_pose(i, turn=0.0):
    if i in (7, 8):
        return _attack_pose(i, turn)
    k = i
    pose = merge(hold(*_aim(B_GX[k], B_GZ[k], B_DEG[k], turn)), _lit(B_LIT[k]), {
        "torso": {"r": B_TR[k] + AIM_LEAN * turn}, "head": {"r": B_HR[k] + AIM_HEAD * turn},
        "thigh_r": {"r": B_THR[k]}, "shin_r": {"r": B_SHR[k]},
        "thigh_l": {"r": B_THL[k]}, "shin_l": {"r": B_SHL[k]},
        "charge": {"show": k in (2, 3), "s": 0.8 if k == 2 else 1.1},
        "flash": {"show": k == 4},
        "vent": {"show": k == 6, "s": 1.1, "z": 2.0},
    }, M.body_about((0, 0, 22), x=B_BX[k], z=B_BZ[k], q=B_BQ[k]))
    if k == 2:
        pose["body"]["x"] += 0.3      # a charge tremble
    return KI.ground_feet(RIG, merge(pose, KF.glyph(B_EYES[k])), LEGS)


def _attack_b():
    gx, gy, gz = G0
    ov = {
        2: [{"kind": "rings", "joint": "gun", "point": (gx + L + 4.0, gy, gz + 3.5), "radii_lu": (6.0, 9.0),
             "a0": -80.0, "a1": 80.0, "color": K.MINT_CORE}],
        4: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 8.0, "r1_lu": 14.0, "n": 5,
             "a0": -60.0, "arc": 120.0, "color": K.MINT_CORE},
            {"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 71, "spread": 0.8,
             "color": "#DCD6E8"}],
    }
    reuse = {7: ("attack", 7), 8: ("attack", 8)}
    return M.clip("attack_b", [_b_pose(i) for i in range(9)], B_MS, impact=4, overlays=ov, reuse=reuse,
                  extra={"holdStep": 2})


# -- attack C: kneeling shot (A's timing) ---------------------------------------------------------
# steps: A raise 50, kneel 60, tuck 80, HOLD 184 (on one knee, the rifle tucked in tight, squinting
# down the barrel) | FIRE 90, rock back 70, rock 70, rise 60, A settle 84
C_MS = [50, 60, 80, 184, 90, 70, 70, 60, 84]
#      kneel tuck  HOLD  FIRE  rock  rock2 rise
C_GX = [6.5, 8.0, 8.5, 8.5, 5.0, 6.0, 6.5]
C_GZ = [30.0, 31.5, 31.5, 31.5, 34.0, 32.0, 29.0]
C_DEG = [-2.0, 0.0, 0.0, 0.0, 16.0, 6.0, 0.0]
C_DROP = [8.0, 14.0, 14.0, 14.0, 14.0, 12.0, 6.0]
C_TR = [-6, -9, -10, -8, 4, -2, -3]
C_HR = [-6, -10, -12, -8, 6, 0, -2]
C_BX = [0.0, 0.5, 0.8, 0.0, -3.0, -1.5, -0.5]
C_LIT = [1, 3, 4, 0, 0, 0, 0]
C_EYES = ["g_angry", "g_squint", "g_squint", "g_squint", "g_hurt", "g_angry", "eyes"]


def _c_pose(i, turn=0.0):
    if i in (0, 8):
        return _attack_pose(i, turn)
    k = i - 1
    pose = merge(hold(*_aim(C_GX[k], C_GZ[k], C_DEG[k], turn)), _lit(C_LIT[k]), {
        "torso": {"r": C_TR[k] + AIM_LEAN * turn},
        "head": {"r": C_HR[k] + AIM_HEAD * turn, "x": 1.0 if k in (1, 2, 3) else 0.0},
        "charge": {"show": k in (1, 2), "s": 0.6 if k == 1 else 1.2},
        "flash": {"show": k == 3},
        "vent": {"show": k in (4, 5), "s": 1.0 if k == 4 else 1.2, "z": 0.0 if k == 4 else 3.0},
    }, M.body_about((0, 0, 22), x=C_BX[k]))
    if k == 2:
        pose["body"]["x"] += 0.3
    pose = merge(pose, KF.glyph(C_EYES[k]))
    return KI.kneel(RIG, pose, LEGS, drop=C_DROP[k], front=13.0)


def _attack_c():
    gx, gy, gz = G0
    ov = {
        3: [{"kind": "rings", "joint": "gun", "point": (gx + L + 4.0, gy, gz + 3.5), "radii_lu": (6.5, 10.0),
             "a0": -80.0, "a1": 80.0, "color": K.MINT_CORE}],
        4: [{"kind": "burst", "joint": "gun", "point": MUZZLE, "r0_lu": 8.0, "r1_lu": 14.0, "n": 5,
             "a0": -60.0, "arc": 120.0, "color": K.MINT_CORE},
            {"kind": "dust", "ground": (-14.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 72, "spread": 0.9,
             "color": "#DCD6E8"}],
    }
    reuse = {0: ("attack", 0), 8: ("attack", 8)}
    return M.clip("attack_c", [_c_pose(i) for i in range(9)], C_MS, impact=4, overlays=ov, reuse=reuse,
                  extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light: knocked back and down, the muzzle kicks up, the hood tip whips
    def recoil(a):
        up = max(a, 0)
        return hold(LOW[0] - 2 * up, LOW[1] + 2 * up, LOW[2] + 18 * a)
    return K2.hit_v2(k, {"torso": {"r": -2.0}}, extra=recoil, arms=False, face_hurt=KF.glyph("g_hurt"))


# die D1 v2 "kneel" (C10): the knees go and he drops onto them with the rifle still in his hands, sways back, then
# folds forward over it, the muzzle sinking to the ground in front
DIE_NAME = "d1.kneel"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 14.0
# the rifle in torso space: on screen it tips from level to resting its muzzle on the ground in front as he folds
GUN_DEG = [0, -2, 22, 4, 42, 96, 80, 92]


def _die(k):
    def extra(kk, ctx):
        return hold(LOW[0] + 1, LOW[1] - 2 * ctx["knees"], LOW[2] + GUN_DEG[kk])
    return K2.die_d1v2(k, "kneel", {"torso": {"r": -2.0}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       kneel_lu=6.0, skip=("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l"), face=KF.death_face)


def _die_clip():
    land = M.d1v2_land_x("kneel", DIE_CZ, HEIGHT_LU)
    ov = {6: [M.ground_dust(land + 8.0, size_lu=8.0, seed=213, puffs=3, spread=1.4, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


def clips():
    attack, attack_b, attack_c = _attack_clip(), _attack_b(), _attack_c()
    # aimed up about 45 and 70 degrees at flyers (the Ion Ranger hits air; the shoulder, hip and kneeling shots, as
    # the Pulse Trooper's; they go to the extras sheet). The hip shot's (B) since REVIEW's aim nit (Track FACES
    # 2026-12): its shots left about 16 degrees steeper than the barrel on the runtime's lean alone.
    aimed = (AIMED.variants(RIG, attack, _attack_pose, AIM_W, aims=("up45", "up70")) +
             AIMED.variants(RIG, attack_b, _b_pose, AIM_W, aims=("up45", "up70")) +
             AIMED.variants(RIG, attack_c, _c_pose, AIM_W, aims=("up45", "up70")))
    for v in aimed:
        base = attack_c if v.name.startswith("attack_c_") else attack_b if v.name.startswith("attack_b_") else attack
        AIMED.check_timing(base, v)
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        attack,
        attack_b,
        attack_c,
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ] + aimed
    return M.check_variants(M.check_contract_v2(cl, attack_ms=748, attack_impact_at=0.5))
