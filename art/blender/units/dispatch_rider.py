"""Dispatch Rider: Industrial Age common infantry Raider (CONTENT_PLAN 5.5). A despatch motorcycle, ~66 lu.

Look (A11, Industrial palette): a goggled motorcycle courier hunched over an early motorbike: a team
leather helmet with ear flaps, brass goggles, a cream scarf streaming behind (a follow-through
secondary), a team jacket with a leather despatch satchel, breeches and tall boots on the foot pegs.
The bike: a team fuel tank with a cream cog, a black frame, a dark engine block with a brass
cylinder, a leather saddle, wide handlebars, a headlamp, an exhaust pipe and two wire wheels, each
with one bold cream rim mark so the roll reads. A big spanner hangs at his hip.

"A viewer expects a skidding wheelie bump and a spanner swing, and the motorbike to race along with
exhaust puffs and the scarf flapping."

Animation (ANIM_SPEC G6 wheeled, appendix B for a raider: ram, club swing, skid):
  idle      on moves.IDLE_V3_KEYS (item 57 C4): two breaths in the saddle, the engine ticking over; he blips the
            throttle on the second (a puff, the bike squats)
  walk      the wheels turn 2 full turns per cycle at the ground speed (110 x 1.25 = 137.5
            lu/s; one rim mark at 90 degrees a frame, 952 ms cycle), the bike bounces, exhaust puffs, the scarf streams
  attack    WHEELIE BUMP: the front wheel rears up (the held extreme), then slams down onto the target
            with a dust burst and impact lines
  attack_b  SPANNER SWING: leans out of the saddle and swings the big spanner overhead and down
  attack_c  SKID KICK: the bike slews sideways in a spray of dust and he kicks out with his boot
  hit       light (C3 timing): he wobbles in the saddle, the bike bounces
  die       vehicle table (C12): an unheld wheelie, the front slams down and pitches him over the bars; the bike
            goes over onto its side and he slides face down ahead of it, the cap rolling off (C7)

Detail standard (art round W3, Track INDUSTRIAL): the machine and the courier's kit. The tank's cog whole
(conforming) with a team-dark pinstripe and a brass filler cap; cooling fins across the engine block; the exhaust's
polished band and its soot-black tail; the saddle stitched on two coil springs; treads round the tyres (16 to a turn,
so they land on the same places at a quarter turn a frame and never crawl); the helmet's crown in team-dark panels;
the jacket's yoke and back seams and a team-dark pocket flap; the breeches' side seam; the scarf's folds; strapped
gaiters; a polished band on the spanner. Damage spots (rider; posed frames measured): the jacket's back (r 7.5), the
tank, the helmet, the near breeches, a strip from the jacket's hem; smoke from the engine.
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "dispatch_rider"
GAIT_NAME = "wheeled"
NAME = "Dispatch Rider"
HEIGHT_LU = 74
YAW_DEG = -10.0
CANVAS = (400, 310)
FEET = (190, 272)
ANCHORS = {"head": (6, 72), "hitCenter": (0, 30)}
NO_RETIME = True

R_W = 8.0
REAR, FRONT = -18.0, 20.0
BIKE_S = 1.3                                   # the bike is modelled small and scaled about the rear contact
R_EFF = R_W * BIKE_S
WALK_MS = 119                                 # 952 ms cycle: 137.3 lu/s
STRIDE = 2 * (2 * math.pi * R_EFF)            # two full turns per cycle (one rim mark): 130.7 lu
STEP = STRIDE / 8
ODO_AMP = STRIDE / 4
SEAT_Z = 11.5                                 # the rider sits this much above his standing pose
BODY_X = -3.0
CAP_C = (1.0, 0.0, 56.0)
FIST = (0.4, I.ARM_Y["r"] - 1.4, I.HAND_Z - 0.4)
SCARF = "#E8DFC8"
TYRE = "#2B2A2E"
SOOT = "#2F2D2E"
TREAD = "#46454A"          # W3: the tyres' tread blocks
IRON_HI = "#AEB5BD"        # the exhaust's and the spanner's polished bands
SCARF_DK = "#CDC2A8"       # the scarf's folds
TWEED_DK = "#655D4D"       # the breeches' seams

# the detail standard (art round W3): the soldier's lifts on the courier; cloth, leather, iron, brass and the
# black frame apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the head (Track FACES, item 55 T-R2): the Industrial lean type with a pointed nose and grinning crescent eyes under
# his own moustache and goggles: the dispatch rider, a lean build
HEAD_TYPE = H.card("industrial", "lean", hair=None, beard=None, moustache=None, nose="pointed", smile_lid=0.4,
                   mouth="grin", tone="porcelain")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.SKIN: "skin", I.HAIR: "fur", SCARF: "cloth", SCARF_DK: "cloth", I.TWEED: "cloth",
                           TWEED_DK: "cloth", I.CREAM: "cloth", I.LEATHER: "leather", I.LEATHER_DK: "leather",
                           I.BOOT: "leather", TYRE: "polymer", TREAD: "polymer", SOOT: "iron", I.IRON: "iron",
                           I.IRON_DK: "iron", I.IRON_LT: "iron", IRON_HI: "iron", I.BRASS: "bronze",
                           I.BRASS_LT: "bronze", I.COPPER: "bronze", I.GLASS: "glass", "team": "cloth"})


def _wheel(rig, name, x, y, far=False):
    from ageborn_art import colors as C
    k = 0.8 if far else 1.0
    sh = (lambda c: C.scale(c, k))
    rig.joint(name, "bike", (x, y, R_W))
    g = Geo()
    n = 18
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        g.capsule((x + (R_W - 1.2) * math.cos(a0), y, R_W + (R_W - 1.2) * math.sin(a0)),
                  (x + (R_W - 1.2) * math.cos(a1), y, R_W + (R_W - 1.2) * math.sin(a1)), 1.8, segs=10, rings=2)
    rig.part(name, g, sh(TYRE))
    g = Geo()   # W3: tread blocks, 16 to a turn (the walk turns the wheel 90 degrees a frame: they never crawl)
    for i in range(16):
        a = 2 * math.pi * (i + 0.5) / 16
        g.blob((x + (R_W - 0.2) * math.cos(a), y - 1.1, R_W + (R_W - 0.2) * math.sin(a)), (0.9, 0.7, 0.9), p=2.6,
               rot=(0, -math.degrees(a), 0))
    rig.part(name, g, sh(TREAD), outline=0)
    g = Geo()
    for i in range(8):
        a = math.radians(45 * i)
        g.capsule((x, y, R_W), (x + (R_W - 2.0) * math.cos(a), y, R_W + (R_W - 2.0) * math.sin(a)), 0.45)
    rig.part(name, g, sh(I.IRON_LT), finish="metal", outline=0)
    g = Geo().blob((x + (R_W - 1.2), y - 1.4, R_W), (1.6, 0.8, 2.2), p=2.4)   # the bold rim mark
    rig.part(name, g, sh(I.CREAM), outline=0)
    g = Geo().sphere((x, y - 1.0, R_W), 1.6, cuts=2)
    rig.part(name, g, sh(I.BRASS_LT), finish="metal", outline=0.3)


def _cap(rig, joint):
    x, y, z = CAP_C
    g = Geo().blob((x - 0.4, y, z + 0.8), (12.4, 11.8, 7.0), p=2.3)
    g.clip((x, y, z - 2.4), (0, 0, -1))
    g.blob((x - 1.0, -11.0, z - 4.0), (3.4, 1.6, 5.0), p=2.4)               # ear flaps
    g.blob((x - 1.0, 11.0, z - 4.0), (3.4, 1.6, 5.0), p=2.4)
    rig.part(joint, g, team=True)
    I.goggles(rig, at=(x + 9.6, 0, z - 1.0), joint=joint, rim=I.BRASS_LT)
    # W3: the leather helmet's crown in panels (team-dark seams over the top)
    crown = Geo().blob((x - 0.4, y, z + 0.8), (12.4, 11.8, 7.0), p=2.3)
    crown.clip((x, y, z - 2.4), (0, 0, -1))
    cface = F.Face(rig, joint, [crown])
    IW.folds(rig, joint, cface, [[(x - 1.0, z + 7.4), (x - 8.6, z + 1.4)], [(x - 0.4, z + 7.6), (x + 0.4, z + 0.6)],
                                 [(x + 0.6, z + 7.4), (x + 6.4, z + 3.0)]], w=0.9, team=True)


def build(rig):
    rig.joint("bike", "root", (REAR, 0, 0))
    rig.rest_scale["bike"] = BIKE_S
    _wheel(rig, "wf", REAR, 3.0, far=True)
    _wheel(rig, "ff", FRONT, 3.0, far=True)
    # the motorbike (between the wheels)
    g = Geo().capsule((REAR, -2.0, R_W), (2.0, -2.0, 20.0), 1.3)
    g.capsule((2.0, -2.0, 20.0), (15.0, -2.0, 24.0), 1.3)
    g.capsule((-8.0, -2.0, 22.0), (2.0, -2.0, 20.0), 1.2)
    rig.part("bike", g, SOOT, finish="metal", outline=0.5)                  # frame
    g = Geo().blob((0.0, 0, 13.0), (6.0, 4.0, 4.4), p=2.8)
    rig.part("bike", g, I.IRON_DK, finish="metal", outline=0.6)             # engine
    g = Geo().lathe([(2.4, 0), (2.6, 2.0), (2.4, 4.0)], (2.0, -3.0, 16.0), (2.0, -3.0, 21.0), segs=12)
    rig.part("bike", g, I.BRASS_LT, finish="metal", outline=0.4)            # cylinder
    tank = Geo().blob((6.0, 0, 23.0), (8.0, 4.4, 3.6), p=2.6)
    tface = F.Face(rig, "bike", [Geo().blob((6.0, 0, 23.0), (8.0, 4.4, 3.6), p=2.6)])
    rig.part("bike", tank, team=True)
    g = IW.cog(tface, Geo(), (6.0, 23.0), s=0.6)       # W3: the cog whole (conforming)
    rig.part("bike", g, I.CREAM, highlight=False, outline=0)
    IW.seam(rig, "bike", tface, [(-1.0, 25.0), (5.0, 25.7), (12.4, 24.6)], w=0.8, team=True)   # pinstripe
    g = Geo().lathe([(0, 0), (1.3, 0), (1.3, 0.9), (0, 1.2)], (9.0, 0, 26.3), (9.0, 0, 27.5), segs=12)
    rig.part("bike", g, I.BRASS_LT, finish="metal", outline=0.3)            # filler cap
    eface = F.Face(rig, "bike", [Geo().blob((0.0, 0, 13.0), (6.0, 4.0, 4.4), p=2.8)])
    g = Geo()
    for z in (10.6, 12.4, 14.2, 16.0):                                       # cooling fins across the block
        IW.ribbon(g, eface, [(-4.8, z), (4.8, z)], 0.65, 0.35)
    rig.part("bike", g, I.IRON_LT, outline=0, highlight=False)
    g = Geo().blob((-6.0, 0, 23.4), (5.0, 3.6, 1.6), p=2.6)
    rig.part("bike", g, I.LEATHER, outline=0.5)                            # saddle
    sface = F.Face(rig, "bike", [Geo().blob((-6.0, 0, 23.4), (5.0, 3.6, 1.6), p=2.6)])
    IW.stitches(rig, "bike", sface, [(-10.4, 23.2), (-6.0, 22.6), (-1.6, 23.2)], I.LEATHER_DK, w=0.5, dash=0.9,
                gap=0.7)
    g = Geo()   # W3: the saddle on two coil springs
    for sx in (-9.0, -3.4):
        for k in range(3):
            z = 21.9 - k * 0.9
            g.capsule((sx - 0.9, -2.6, z), (sx + 0.9, -2.6, z - 0.45), 0.36, segs=8, rings=2)
    rig.part("bike", g, I.IRON_LT, finish="metal", outline=0.3)
    g = Geo().capsule((15.0, -2.0, 25.0), (FRONT, -2.0, R_W), 1.2)
    rig.part("bike", g, I.IRON_LT, finish="metal", outline=0.5)             # fork
    g = Geo().capsule((10.0, -10.0, 31.0), (10.0, 6.0, 31.0), 0.9)
    g.capsule((15.0, -2.0, 25.0), (10.0, -2.0, 31.0), 1.0)
    rig.part("bike", g, SOOT, finish="metal", outline=0.4)                  # handlebars
    g = Geo().lathe([(0, 0), (2.2, 0), (2.6, 1.8), (0, 2.2)], (17.0, -2.0, 26.0), (19.6, -2.0, 26.0), segs=14)
    rig.part("bike", g, I.BRASS_LT, finish="metal", outline=0.4)
    g = Geo().blob((19.8, -2.0, 26.0), (0.5, 1.8, 1.8), p=2.2)
    rig.part("bike", g, glow="#FFF1C8", outline=0)                          # headlamp
    g = Geo().capsule((-2.0, -5.0, 11.0), (-24.0, -5.0, 12.0), 1.2)
    rig.part("bike", g, I.IRON_LT, finish="metal", outline=0.4)             # exhaust
    g = Geo().capsule((-3.0, -5.9, 11.6), (-18.0, -5.9, 12.3), 0.42, segs=8, rings=2)
    rig.part("bike", g, IRON_HI, finish="metal", outline=0)                 # W3: its polished band
    g = Geo().capsule((-20.4, -5.0, 11.85), (-24.3, -5.0, 12.0), 1.32)
    rig.part("bike", g, SOOT, outline=0.3)                                   # and its soot-black tail
    g = Geo()
    for x in (REAR, FRONT):
        pts = [(x + 10.0 * math.cos(math.radians(a)), R_W + 10.0 * math.sin(math.radians(a))) for a in range(20, 161, 35)]
        for p0, p1 in zip(pts, pts[1:]):
            g.capsule((p0[0], -1.0, p0[1]), (p1[0], -1.0, p1[1]), 1.1)
    rig.part("bike", g, I.IRON_DK, finish="metal", outline=0.4)             # mudguards
    I.steam_puff(rig, "bike", (-27.0, -5.0, 13.0), size=1.0, name="exhaust", color=I.SMOKE_DK)

    # the rider (an Industrial biped; his body sits on the saddle)
    KI.skeleton_v3(rig)
    KI.legs_v3(rig, trousers=I.TWEED, gaiter=I.LEATHER_DK)
    del rig.trackers["_foot_l"]
    I.jacket(rig, hem_z=13.0)
    g = Geo().blob((-8.0, 9.0, 21.0), (5.0, 2.6, 5.0), p=2.6)
    rig.part("torso", g, I.LEATHER, outline=0.6)                           # despatch satchel
    _jacket_detail(rig)
    g = Geo().capsule((10.0, -8.0, 36.0), (-8.0, 8.0, 24.0), 1.1)
    rig.part("torso", g, I.LEATHER_DK, outline=0.4)
    rig.secondary("scarf", "torso", (2.0, -4.0, 37.0), (-12.0, -4.0, 38.0), max_deg=26, gain=1.6)
    g = Geo().blob((-5.0, -4.0, 37.6), (7.0, 2.4, 1.8), p=2.4, rot=(0, -8, 0))
    rig.part("scarf", g, SCARF, outline=0.5)
    g = Geo()   # W3: folds down the streaming end
    for dz in (-0.7, 0.7):
        g.capsule((-1.0, -6.2, 37.6 + dz), (-10.0, -6.2, 38.9 + dz * 1.3), 0.35, segs=8, rings=2)
    rig.part("scarf", g, SCARF_DK, outline=0)
    g = Geo().lathe([(7.0, 0), (7.6, 1.6), (7.2, 3.0)], (1.2, 0, 36.0), (1.2, 0, 39.0), segs=18)
    rig.part("torso", g, SCARF, outline=0.5)
    KI.head_face(rig, spec=HEAD_TYPE, brow=I.HAIR, brow_angry=True, mouth_dz=-9.0, mouth_w=5.6)
    I.moustache(rig, I.HAIR, curl=False, big=0.9)
    I.ear(rig)
    rig.joint("hat", "head", CAP_C)
    _cap(rig, "hat")
    KI.loose(rig, "hat_loose", CAP_C, lambda j: _cap(rig, j))
    for s in ("r", "l"):
        I.arm_parts(rig, s, sleeve=None, team_sleeve=True, fist=4.4, cuff=I.LEATHER_DK)
    I.shoulders(rig, team=True)
    rig.joint("spanner", "hand_r", FIST)
    I.wrench(rig, "spanner", FIST, length=20.0, jaw=8.0)
    g = Geo().capsule((FIST[0] + 0.7, FIST[1] - 1.7, FIST[2] + 6.4), (FIST[0] + 0.7, FIST[1] - 1.7, FIST[2] + 17.6),
                      0.45, segs=8, rings=2)
    rig.part("spanner", g, IRON_HI, finish="metal", outline=0)              # W3: the shank's polished band
    rig.rest_scale["spanner"] = 1.1
    rig.track("spannerHead", "spanner", (FIST[0], FIST[1], FIST[2] + 24.0))

    # near wheels last
    _wheel(rig, "wn", REAR, -6.0)
    _wheel(rig, "fn", FRONT, -6.0)
    rig.joint("odo", "root", (0, 0, 0))
    rig.track("_foot", "odo", (0, 0, 0))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.67, 48.41), torso=("bike",))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _jacket_detail(rig):
    """W3: the jacket's team-dark yoke and back seams and pocket flap, the breeches' side seam and the gaiters' straps
    (the surfaces rebuilt for the ray casts)."""
    body = Geo().blob((0, 0, 28.0), (10.6, 9.6, 11.6), p=2.4, taper=(1.08, 0.94))
    body.blob((0, 0, 18.4), (10.4, 9.6, 4.6), p=2.6)
    face = F.Face(rig, "torso", [body])
    IW.folds(rig, "torso", face, [[(-10.0, 33.6), (-4.0, 35.0), (2.0, 35.4)], [(-7.0, 34.6), (-7.6, 27.0), (-7.2, 22.6)]],
             w=1.1, team=True)
    IW.panel(rig, "torso", face, [(4.0, 27.4), (9.6, 27.8), (9.4, 29.6), (4.2, 29.4)])
    for s, ly in (("r", -I.LEG_Y), ("l", I.LEG_Y)):
        g = Geo().lathe([(3.85, 0), (4.05, 0.6), (4.05, 1.4), (3.8, 2.0)], (0.75, ly, 8.6), (0.8, ly, 10.6), segs=16)
        rig.part(f"shin_{s}", g, I.LEATHER if s == "r" else "#564337", outline=0.4)
    thigh = Geo().capsule((0, -I.LEG_Y, KI.V3_THIGH_Z), (0.5, -I.LEG_Y, KI.V3_KNEE_Z), 4.6, 4.2)
    IW.seam(rig, "thigh_r", F.Face(rig, "thigh_r", [thigh]), [(0.4, 18.6), (0.6, 12.4)], fill=TWEED_DK, w=0.7)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the long-
    service medal pinned at the near breast by the shoulder, where his arms and his tool never cover it; he already
    wears goggles, so his crest is the age's cog on the leather helmet; he already streams a cream scarf, so his L10
    ace's scarf is tied round the back of his helmet and streams back above his own."""
    rig.mark_spot_at("token", "arm_r", 0.0, 33.0, 9.0, 4, "medal", team=True)
    rig.mark_spot("crest", "hat", (1.0, -2.0, 63.0), 14.0, 7, "cog")
    rig.mark_spot("motion", "hat", (-9.0, 1.0, 57.0), 18.0, 10, "scarf", turn=-60)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, rider; never on the face or skin), measured in the posed frames: the
    jacket's back (the biggest team field the arms and the bike leave clear, r 7.5), the fuel tank's front, the
    helmet, the near breeches, a strip torn from the jacket's hem; smoke from the engine (a rider smokes; only
    vehicles burn)."""
    rig.damage_spot_at("jacket", "torso", -5.0, 28.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("tank", "bike", 19.0, 30.0, 5.5, "metal", team=True)
    rig.damage_spot_at("helmet", "hat", -3.0, 60.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("breeches", "thigh_r", -2.0, 16.0, 5.0, "cloth", fill=I.TWEED)
    rig.damage_spot_at("hem", "hips", -4.0, 16.6, 7.0, "cloth", kind="strip", team=True)
    rig.damage_spot("engine", "bike", (-2.0, -5.0, 16.0), 5.0, "smoke", kind="emit", normal=(0, 0, 1))


# -- poses -----------------------------------------------------------------------------------
def _roll(d):
    a = -math.degrees(d / R_EFF)
    return {w: {"r": a} for w in ("wn", "wf", "fn", "ff")}


def ride(lean=-30.0, la=-30.0, lf=-20.0, ra=-30.0, rf=-20.0, rw=-90.0, z=0.0):
    """The seated rider: hips on the saddle, feet on the pegs, hands on the bars (world angles)."""
    return merge(KI.aim_arm("r", ra, rf, lean, rw), KI.aim_arm("l", la, lf, lean), {
        "body": {"z": SEAT_Z + z, "x": BODY_X},
        "torso": {"r": lean}, "head": {"r": -0.6 * lean},
        "thigh_r": {"r": 72}, "shin_r": {"r": -82}, "foot_r": {"r": 10},
        "thigh_l": {"r": 66}, "shin_l": {"r": -78}, "foot_l": {"r": 10},
    })


def about_rear(r=0.0, z=0.0, x=0.0):
    """The bike and the rider tilt together about the rear wheel contact."""
    rr = math.radians(r)
    ox = REAR - 6.0
    # the rider's body origin (x -6, z SEAT_Z) rotated about the rear contact (REAR, 0)
    dx, dz = BODY_X - REAR, SEAT_Z
    nx = REAR + dx * math.cos(rr) - dz * math.sin(rr)
    nz = dx * math.sin(rr) + dz * math.cos(rr)
    del ox
    return {"bike": {"r": r, "z": z, "x": x}, "body": {"r": r, "x": nx + x, "z": nz + z}}


STANCE = ride()


def _idle(f):
    # item 57 C4 (on moves.IDLE_V3_KEYS, idle.small timing): two breaths in the saddle, the engine ticking over under
    # him (the bike shivers on alternate poses); on the second breath he blips the throttle (key 4: the wrist rolls,
    # an exhaust puff, the bike squats on its springs), then lets it idle down (key 5)
    c, sh, acc = M.IDLE_V3_KEYS[f]
    rev = [0.0, 0.0, 0.0, 0.3, 1.0, 0.2][f]
    pose = merge(ride(lean=-20.0 - 2.0 * c + 3 * rev, rw=-90.0 - 14 * rev, z=0.5 * c), _roll(0), {
        "bike": {"z": 0.3 * ((-1) ** f) - 0.6 * rev}, "exhaust": {"show": f in (4, 5), "s": 0.7 + 0.4 * rev},
        "scarf": {"r": -6 * rev + 2 * sh}, "head": {"r": 6.0 + 1.5 * c},
    })
    if f == 1:
        pose = merge(pose, F.expr("blink"))
    return pose


def _walk(f):
    p = 2 * math.pi * f / 8
    bob = 0.8 * math.cos(2 * p)
    return merge(ride(z=bob * 0.7), _roll(STEP * f), {
        "odo": {"x": ODO_AMP * math.cos(p)},
        "bike": {"z": bob, "r": 0.8 * math.sin(2 * p)},
        "exhaust": {"show": f % 2 == 0, "s": [0.8, 1, 1.1, 1, 0.8, 1, 1.1, 1][f]},
        "scarf": {"r": 8 * math.sin(2 * p)}, "head": {"r": 14 + 2 * math.sin(2 * p - 1.0)},
    })


WALK_DUST = {k: [{"kind": "dust", "ground": (REAR - 10.0, 0.0), "size_lu": 5.0 if k % 2 else 3.5, "puffs": 3,
                  "seed": 320 + k, "spread": 1.0, "dir": -1.0}] for k in range(8)}

# -- attack A: wheelie bump (SMALL_MELEE_MS, impact 6) ------------------------------------------------
#        read rev  rear HOLD smear smear BUMP  bounce recoil settle settle
A_R = [0.0, 2.0, 12.0, 20.0, 12.0, 2.0, -3.0, 1.5, -0.5, 0.0, 0.0]
A_X = [0.0, -1.0, -1.0, -1.5, 2.0, 5.0, 7.0, 5.0, 2.0, 0.5, 0.0]


def _attack_pose(f):
    pose = merge(ride(lean=[-24, -20, -12, -8, -16, -26, -32, -28, -26, -24, -24][f]), _roll(A_X[f]),
                 about_rear(r=A_R[f], x=A_X[f]), {
        "exhaust": {"show": f in (1, 2, 3), "s": 1.2},
        "scarf": {"r": [0, 0, 10, 16, 0, -14, -20, -10, 0, 0, 0][f]},
    })
    if f in (2, 3):
        pose = merge(pose, F.expr("grit"))
    elif f in (4, 5, 6):
        pose = merge(pose, F.expr("yell"))
    return pose


def _bump_fx(seed):
    pt = (FRONT + 6.0, 0, 6.0)
    return [{"kind": "burst", "joint": "fn", "point": (FRONT + 7.0, -6.0, R_W + 2.0), "r0_lu": 7.0, "r1_lu": 14.0, "n": 6,
             "a0": -30.0, "arc": 150.0, "color": "#FFF4D6"},
            {"kind": "dust", "ground": (pt[0], 0.0), "size_lu": 7.0, "puffs": 4, "seed": seed, "spread": 1.2}]


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays={6: _bump_fx(331)}, extra={"holdStep": 3})


# -- attack B: spanner swing from the saddle. Unique frames 0, 1, 9, 10 are A's.
#        lift HOLD smear smear IMP  bounce recoil
B_A = [40, 100, 70, 20, -18, -24, -40]
B_F = [96, 130, 60, 0, -30, -36, -10]
B_W = [128, 150, 70, 0, -24, -30, 14]


def _b_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    lean = [-14, -8, -18, -26, -32, -30, -26][k]
    pose = merge(ride(lean=lean, ra=B_A[k], rf=B_F[k], rw=B_W[k]), _roll(0), {
        "bike": {"r": [0, 0, -1, -2, -3, -1, 0][k]}, "torso": {"rz": [-10, -16, -6, 6, 12, 10, 4][k]},
    })
    pose = merge(pose, F.expr("yell" if k in (2, 3, 4) else "grit"))
    return pose


def _attack_b():
    arc = {"kind": "arc", "joint": "spanner", "inner": (FIST[0], FIST[1], FIST[2] + 10.0),
           "outer": (FIST[0], FIST[1], FIST[2] + 24.0), "color": I.IRON_LT, "white": 0.35, "taper": 0.15, "lines": 3}
    ov = {4: [dict(arc, **{"from": 3, "t0": 0.0, "t1": 0.95})],
          5: [dict(arc, **{"from": 4, "t0": 0.2, "t1": 1.0})],
          6: [{"kind": "burst", "joint": "spanner", "point": (FIST[0], FIST[1], FIST[2] + 24.0), "r0_lu": 6.0,
               "r1_lu": 12.0, "n": 6, "a0": -20.0, "arc": 160.0, "color": "#FFF4D6"}]}
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  smear=4, overlays=ov, reuse=reuse, extra={"holdStep": 3})


# -- attack C: skid kick: the bike slews (yaw) with a dust spray, he kicks out with the near boot.
def _c_pose(i):
    if i in (0, 1, 9, 10):
        return _attack_pose(i)
    k = i - 2
    yaw = [10, 24, 30, 26, 18, 10, 4][k]
    pose = merge(ride(lean=[-20, -14, -18, -22, -24, -24, -24][k]), _roll(0), {
        "bike": {"rz": yaw, "r": [0, -2, -3, -2, -1, 0, 0][k]}, "body": {"rz": yaw},
        "thigh_r": {"r": [60, 40, 20, 10, 20, 40, 60][k]}, "shin_r": {"r": [-70, -40, -10, -4, -20, -50, -70][k]},
        "exhaust": {"show": True, "s": 1.1},
    })
    pose = merge(pose, F.expr("yell" if k in (2, 3, 4) else "grit"))
    return pose


def _attack_c():
    ov = {4: [{"kind": "dust", "ground": (REAR - 4.0, 0.0), "size_lu": 9.0, "puffs": 5, "seed": 335, "spread": 1.6, "dir": -1.0}],
          6: [{"kind": "burst", "joint": "foot_r", "point": (8.0, -6.0, 2.0), "r0_lu": 6.0, "r1_lu": 12.0, "n": 6,
               "a0": -40.0, "arc": 140.0, "color": "#FFF4D6"},
              {"kind": "dust", "ground": (REAR, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 336, "spread": 1.4, "dir": -1.0}]}
    reuse = {0: ("attack", 0), 1: ("attack", 1), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=ov, reuse=reuse, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light timing: he wobbles in the saddle, the bike bounces on its springs and settles
    a = M.HIT_V2["light"]["amt"][k]
    pose = merge(ride(lean=-24 + 14 * a), _roll(-2 * a), {
        "bike": {"z": [-1.0, 1.0, 0.4, -0.2, 0][k], "r": 2 * a}, "head": {"r": 16 * a},
        "hat": {"z": 2.0 * max(a, 0)}, "scarf": {"r": 10 * a},
    })
    if k < 2:
        pose = merge(pose, F.expr("squeeze", "grit"))
    return pose


# die (item 57 C12, the vehicle table): 8 unique poses in 12 steps. 0 struck, the bike jolts; 1 the front wheel rears
# up (a wheelie he cannot hold); 2 it hangs (held); 3 it comes down; 4 CONTACT: the front wheel slams down and he is
# pitched over the bars; 5 the bike goes over onto its side; 6 he lands face down ahead of it and slides; 7 both lie,
# the rear wheel still turning. The cap rolls off on the landing (C7).
DIE_NAME = "vehicle"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
WHEELIE = [3, 18, 24, 10, -3, 0, 0, 0]              # the bike about its rear contact (+ nose up)
TIP = [0, 0, 0, 0, 10, 38, 64, 84]                 # the bike going over onto its side (rx, away from the camera)
RIDER = [   # the rider's own offset from the saddle (x, z, r: + leans back) once he leaves it
    None, None, None, (1.0, 1.0, -14.0), (3.0, 8.0, -46.0), (7.0, 8.0, -72.0), (10.0, 7.0, -88.0),
    (11.0, 8.5, -90.0)]
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=4, start=(30.0, -6.0), v0=(90.0, 50.0), floor_z=-49.0,
                       r0=-50.0, spin_dps=-320.0, g=1700.0, lie_at=0.0, lie_every=180.0, seq=M.VEHICLE_SEQ)


def _die(k):
    tilt = about_rear(WHEELIE[k])
    rp = RIDER[k]
    fly = [0.0, 0.0, 0.0, 0.2, 0.8, 1.0, 0.4, 0.0][k]
    pose = merge(ride(lean=-24.0 + 10 * fly), _roll(-[0, 30, 60, 90, 120, 160, 200, 230][k]), tilt, {
        "bike": {"rx": -TIP[k], "z": tilt["bike"]["z"] + 6.5 * math.sin(math.radians(TIP[k]))},
        "exhaust": {"show": k in (0, 1, 2), "s": 1.2},
        "scarf": {"r": 30 * fly},
    })
    if rp is not None:
        x, z, r = rp
        pose["body"] = {"x": BODY_X + x, "z": SEAT_Z + z, "r": r}
        lie = max(0.0, (k - 4) / 2.0) if k >= 5 else 0.0
        lie = min(lie, 1.0)
        pose = merge(pose, {
            "arm_r": {"r": 110 * fly + 140 * lie}, "fore_r": {"r": 20 * fly},
            "arm_l": {"r": 130 * fly + 150 * lie}, "fore_l": {"r": 30 * fly},
            "thigh_r": {"r": -50 * fly - 66 * lie}, "shin_r": {"r": 60 * fly + 70 * lie},
            "thigh_l": {"r": -30 * fly - 60 * lie}, "shin_l": {"r": 40 * fly + 76 * lie},
            "torso": {"r": 4 * fly + 24 * lie}, "head": {"r": -20 * lie},
        })
    if HAT_FALL[k] is not None:
        x, z, r = HAT_FALL[k]
        pose["hat"] = {"hide": True}
        pose["hat_loose"] = {"show": True, "x": x, "z": z, "r": r}
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "yell"))
    elif k < 4:
        pose = merge(pose, F.expr("o"), {"brow": {"z": 2.0}})
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def _die_clip():
    path = [dict(r=WHEELIE[f], rx=TIP[f]) for f in range(8)]
    ov = {4: [M.ground_dust(FRONT, size_lu=7.5, seed=109, puffs=3, spread=1.2, soft=True)],
          6: [M.ground_dust(30.0, size_lu=8.5, seed=110, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(f) for f in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=30.0, path=path,
                      overlays=ov, stars_lu=HEIGHT_LU * 0.2)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], [WALK_MS] * 8, loop=True, overlays=WALK_DUST),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
