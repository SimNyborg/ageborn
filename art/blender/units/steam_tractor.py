"""Steam Tractor: Industrial Age common Heavy Brute, armored mech (CONTENT_PLAN 5.5). Plough blade, cleave 2,
~92 lu.

Look (A11 vehicle rig, Industrial palette): a stubby traction engine: a team-painted boiler with brass
bands and a cream cog on the side, a tall black smokestack at the front that puffs, a big iron rear
driving wheel with four cream spokes and a smaller front wheel, a flywheel turning on the side, a
riveted coal tender with a team canopy over the driver (a round face in a flat cap), and a heavy
curved plough blade on an arm at the front with hazard stripes.

"A viewer expects it to lurch forward and scoop sideways with the plough, tossing two foes, the
chimney puffing; and to clank along on its big wheels."

Animation (ANIM_SPEC G6 wheeled):
  idle      on moves.IDLE_V3_KEYS (item 57 C4): two uneven boiler breaths, the stack puffing on each exhale; the
            driver raps the gauge on the second
  walk      the rear wheel turns 2 spoke spacings per 728 ms cycle at the ground speed (50 x 1.25 =
            62.5 lu/s), the front wheel and the flywheel turn with it, the hull clanks (a jolt per half
            cycle), the stack puffs, dust from the rear wheel
  attack    PLOUGH SCOOP: it rocks back on the rear wheel with the blade dipped low (the held extreme),
            then lurches forward and the blade scoops up and across (a crescent smear), a big puff
  attack_b  BLADE SLAM: the front rears up with the blade raised high, then slams down (ground dust)
  hit       heavy timing (C3): a late, slow suspension bounce, the driver ducks
  die       vehicle table (C12): the boiler bursts and heaves it up, the front wheel blows off and rolls away (C7),
            the nose slams down on the bare axle in a steam cloud

Detail standard (art round W3, Track INDUSTRIAL): riveted steel, brass and soot. The team boiler in plates (team-dark
seams with rivet rows between the brass bands) with its cog whole (conforming) and soot round the smokebox and under
the stack; the tender in riveted plates with coal heaped in it; the canopy's team-dark fringe; the plough blade's
hazard bands laid conforming, its edge polished and scratched; a soot band round the stack's crown. Damage spots
(vehicle; posed frames measured): the boiler's side (r 9), the tender, the canopy, the blade; a smoke emitter at the
smokebox (low and well ahead of the driver, so the fire `fireAt` picks never starts on his face) and a second at the
stack's crown.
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

SLUG = "steam_tractor"
GAIT_NAME = "wheeled"
NAME = "Steam Tractor"
HEIGHT_LU = 103
YAW_DEG = -10.0
CANVAS = (540, 392)
FEET = (258, 338)
ANCHORS = {"head": (0, 96), "hitCenter": (0, 45)}
NO_RETIME = True

R_REAR, R_FRONT = 13.0, 8.0
REAR_X, FRONT_X = -26.0, 30.0
SPOKES = 4
S = 1.12                                          # modelled at 1/1.12, scaled up into the A11 Heavy band
WALK_MS = 91
STRIDE = 2 * (2 * math.pi * R_REAR / SPOKES)      # 40.8 model lu = 45.7 lu per 728 ms cycle = 62.8 lu/s
STEP = STRIDE / 8
ODO_AMP = STRIDE * S / 4
NY = -16.0                                        # near wheel plane
BLADE_P = (46.0, 0.0, 14.0)                       # the blade arm's pivot
BLADE_TIP = (60.0, -10.0, 6.0)
STACK = (34.0, 0.0, 44.0)
HULL_DK = I.IRON_DK
SOOT = "#2F2D2E"
SOOT_IRON = "#3B3A3D"      # W3: soot on the boiler and the stack
IRON_HI = "#AEB5BD"        # the blade's polished edge and scratches
COAL_LUMP = "#3A393F"      # the coal in the tender

# the detail standard (art round W3): a machine's lifts (big forms, a deeper core); iron, brass, cream paint and the
# team paint apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.0           # (1.2 put the highlight share at 0.101-0.102: the brass rivet rows and the polished blade shine)
LOOK_SHADE = IW.SHADE_BIG
LOOK_RIM = dict(IW.RIM_SOLDIER, lift=0.6)
# the head (Track FACES, item 55 T-R2): the Industrial round type (jowls, a bulb nose, smiling crescent eyes): the
# tractor's driver
HEAD_TYPE = H.card("industrial", "round", hair=None, beard=None, tone="fair")
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, I.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({I.IRON: "iron", I.IRON_DK: "iron", I.IRON_LT: "iron", IRON_HI: "iron", SOOT: "iron",
                           SOOT_IRON: "iron", COAL_LUMP: "stone", I.BRASS: "bronze", I.BRASS_LT: "bronze",
                           I.CREAM: "ceramic", I.SKIN: "skin", I.HAIR: "fur", I.DENIM: "cloth", I.STEAM: "cloth",
                           "team": "iron"})


def _wheel(rig, name, x, y, r, spokes, far=False):
    from ageborn_art import colors as C
    k = 0.8 if far else 1.0
    sh = (lambda c: C.scale(c, k))
    rig.joint(name, "chassis", (x, y, r))
    g = Geo()
    n = 18
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        g.capsule((x + (r - 1.6) * math.cos(a0), y, r + (r - 1.6) * math.sin(a0)),
                  (x + (r - 1.6) * math.cos(a1), y, r + (r - 1.6) * math.sin(a1)), 2.2, segs=10, rings=2)
    rig.part(name, g, sh(HULL_DK), finish="metal")
    g = Geo()
    for i in range(spokes):
        a = math.radians(360.0 / spokes * i)
        g.capsule((x, y, r), (x + (r - 2.4) * math.cos(a), y, r + (r - 2.4) * math.sin(a)), 1.8, 1.4, segs=8, rings=2)
    rig.part(name, g, sh(I.CREAM), outline=0.7)
    g = Geo().blob((x, y - 1.4, r), (3.2, 2.2, 3.2), p=2.4)
    rig.part(name, g, sh(I.BRASS_LT), finish="metal", outline=0.5)
    g = Geo()
    for i in range(12):   # grip cleats on the rim
        a = 2 * math.pi * (i + 0.5) / 12
        g.blob((x + r * math.cos(a), y - 0.6, r + r * math.sin(a)), (1.2, 2.6, 1.2), p=2.6)
    rig.part(name, g, sh(SOOT), finish="metal", outline=0)


def build(rig):
    rig.joint("all", "root", (0, 0, 0), scale=S)
    rig.joint("body", "all", (0, 0, 0))
    rig.joint("chassis", "body", (0, 0, 0))
    rig.joint("odo", "root", (0, 0, 0))
    _wheel(rig, "rear_f", REAR_X, 14.0, R_REAR, SPOKES, far=True)
    _wheel(rig, "front_f", FRONT_X, 12.0, R_FRONT, 3, far=True)
    rig.joint("hull", "chassis", (0, 0, 20.0))
    # the boiler: a team-painted cylinder lying along x with brass bands and a smokebox
    g = Geo().capsule((-6.0, 0, 30.0), (38.0, 0, 30.0), 11.0, 11.0)
    rig.part("hull", g, team=True)
    boiler_face = F.Face(rig, "hull", [Geo().capsule((-6.0, 0, 30.0), (38.0, 0, 30.0), 11.0, 11.0)])
    g = Geo()
    for x in (2.0, 18.0, 32.0):
        g.lathe([(11.2, -0.9), (11.6, 0), (11.2, 0.9)], (x, 0, 30.0), (x + 1.2, 0, 30.0), segs=24)
    rig.part("hull", g, I.BRASS_LT, finish="metal", outline=0.4)
    g = IW.cog(boiler_face, Geo(), (10.0, 30.0), s=1.0)     # W3: the cog whole (conforming)
    rig.part("hull", g, I.CREAM, highlight=False, outline=0)
    _boiler_detail(rig, boiler_face)
    g = Geo().lathe([(0, 0), (11.4, 0), (11.6, 2.0), (0, 3.0)], (40.0, 0, 30.0), (43.0, 0, 30.0), segs=24)
    rig.part("hull", g, SOOT, finish="metal", outline=0.8)
    # the frame under the boiler, the tender and the canopy
    g = Geo().blob((4.0, 0, 18.0), (40.0, 13.0, 2.4), p=4.0)
    rig.part("hull", g, HULL_DK, finish="metal")
    g = Geo().blob((-22.0, 0, 30.0), (12.0, 13.0, 12.0), p=4.0)
    rig.part("hull", g, I.IRON, finish="metal")
    g = Geo()
    I.rivets(g, [(-22.0 + dx, -13.4, z) for dx in (-9, -3, 3, 9) for z in (22.0, 38.0)], r=0.9)
    rig.part("hull", g, I.IRON_LT, finish="metal", outline=0)
    _tender_detail(rig)
    g = Geo()
    for x in (-32.0, -12.0):
        g.capsule((x, -10.0, 42.0), (x, -10.0, 60.0), 1.0)
    rig.part("hull", g, I.IRON_DK, finish="metal", outline=0.4)
    g = Geo().blob((-21.0, 0, 61.0), (16.0, 14.0, 2.0), p=3.0)
    rig.part("hull", g, team=True)                                      # canopy
    g = Geo().blob((-21.0, 0, 59.6), (16.4, 14.4, 0.9), p=3.0)          # W3: its team-dark fringe
    IW.team_dark(rig, "hull", g, outline=0.4)
    # the driver
    hx, hy, hz = -20.0, -4.0, 50.0
    rig.joint("driver", "hull", (hx, hy, hz))
    from ageborn_art import kit_medieval as K
    H.head(rig, HEAD_TYPE, skin=I.SKIN, hair=I.HAIR, c=(hx, hy, hz), r=(5.4, 5.2, 5.2), cx=hx + 4.4, cz=hz + 0.6,
           nose=(hx + 5.2, hy - 0.4, hz - 1.0), eye_dy=(hy - 2.2, hy + 2.2), eye_r=(2.0, 1.9, 2.4),
           pupil_r=(0.9, 1.3, 1.5), mouth_x=hx + 4.8, mouth_dz=-3.6, mouth_w=3.0, capped=True, joint="driver",
           brow_hex=I.HAIR)
    I.flat_cap(rig, c=(hx, hy, hz + 4.0), joint="driver", k=0.48, team=False)
    g = Geo().blob((hx, hy, hz - 7.0), (5.0, 5.4, 4.0), p=2.4)
    rig.part("driver", g, I.DENIM)
    # the smokestack, the steam dome and the flywheel
    sx, sy, sz = STACK
    g = Geo().capsule((sx, sy, sz - 6.0), (sx, sy, sz + 18.0), 3.8, 3.4)
    g.lathe([(0, 0), (3.6, 0), (6.4, 5.0), (6.6, 6.6), (0, 6.6)], (sx, sy, sz + 16.0), (sx, sy, sz + 22.6), segs=18)
    rig.part("hull", g, SOOT, finish="metal", outline=0.8)
    g = Geo()   # W3: a brass ring round the stack's foot and a riveted band below the crown
    g.lathe([(3.9, -0.6), (4.3, 0), (3.9, 0.6)], (sx, sy, sz + 1.0), (sx, sy, sz + 2.0), segs=16)
    rig.part("hull", g, I.BRASS_LT, finish="metal", outline=0.3)
    g = Geo().lathe([(3.6, -0.7), (3.95, 0), (3.6, 0.7)], (sx, sy, sz + 12.0), (sx, sy, sz + 13.0), segs=16)
    rig.part("hull", g, I.IRON_LT, finish="metal", outline=0.3)
    I.steam_puff(rig, "hull", (sx + 1.0, sy, sz + 30.0), size=1.8, name="puff", color=I.SMOKE)
    g = Geo().blob((14.0, 0, 42.0), (4.0, 4.0, 3.0), p=2.4)
    rig.part("hull", g, I.BRASS, finish="metal", outline=0.6)
    I.steam_puff(rig, "hull", (14.0, -4.0, 50.0), size=1.2, name="vent")
    rig.joint("fly", "hull", (-4.0, -13.0, 40.0))
    g = Geo()
    for i in range(6):
        a = math.radians(60 * i)
        g.capsule((-4.0, -13.6, 40.0), (-4.0 + 7.0 * math.cos(a), -13.6, 40.0 + 7.0 * math.sin(a)), 0.9)
    n = 14
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        g.capsule((-4.0 + 7.2 * math.cos(a0), -13.6, 40.0 + 7.2 * math.sin(a0)),
                  (-4.0 + 7.2 * math.cos(a1), -13.6, 40.0 + 7.2 * math.sin(a1)), 1.3, segs=8, rings=2)
    rig.part("fly", g, I.IRON_LT, finish="metal", outline=0.5)
    # the plough blade on its arm
    rig.joint("blade", "hull", BLADE_P)
    rig.rest_scale["blade"] = 1.4
    bx, by, bz = BLADE_P
    g = Geo().capsule((bx - 8.0, -8.0, bz + 6.0), (bx + 6.0, -8.0, bz), 1.6)
    g.capsule((bx - 8.0, 8.0, bz + 6.0), (bx + 6.0, 8.0, bz), 1.6)
    rig.part("blade", g, HULL_DK, finish="metal", outline=0.6)
    blade = Geo().blob((bx + 10.0, 0, bz - 2.0), (3.0, 16.0, 9.0), p=3.0, rot=(0, -18, 30))
    bface = F.Face(rig, "blade", [Geo().blob((bx + 10.0, 0, bz - 2.0), (3.0, 16.0, 9.0), p=3.0, rot=(0, -18, 30))])
    rig.part("blade", blade, I.IRON, finish="metal", outline=0.8)
    g = Geo()   # W3: the hazard bands laid conforming (flat decals sank into the curved blade)
    w, h, n, x0, z0 = 12.0, 7.0, 3, bx + 4.0, bz - 5.5
    for k in range(n):
        a = x0 + k * w / n
        b = a + w / n * 0.5
        IW.field(g, bface, [(a, z0), (b, z0), (min(b + 0.6 * h, x0 + w), z0 + h), (min(a + 0.6 * h, x0 + w), z0 + h)],
                 0.4)
    rig.part("blade", g, I.CREAM, highlight=False, outline=0)
    g = Geo()   # its edge polished and scratched
    IW.ribbon(g, bface, [(bx + 5.0, bz - 9.4), (bx + 12.0, bz - 8.0), (bx + 17.0, bz - 5.6)], 0.9, 0.45)
    for pts in ([(bx + 6.0, bz + 3.6), (bx + 9.0, bz + 2.2)], [(bx + 12.4, bz + 4.4), (bx + 14.2, bz + 2.4)]):
        IW.ribbon(g, bface, pts, 0.55, 0.45)
    rig.part("blade", g, IRON_HI, outline=0, highlight=False)
    rig.track("bladeTip", "blade", BLADE_TIP)
    # near wheels last
    _wheel(rig, "rear_n", REAR_X, NY, R_REAR, SPOKES)
    _wheel(rig, "front_n", FRONT_X, NY + 4.0, R_FRONT, 3)
    # wreck parts
    rig.joint("burst", "hull", (10.0, -10.0, 44.0), hidden=True)
    g = Geo()
    for dx, dz, r in ((0, 0, 12.0), (12, 4, 9.0), (-10, 6, 9.0), (2, 14, 8.0)):
        g.sphere((10.0 + dx, -16.0, 44.0 + dz), r, cuts=4)
    rig.part("burst", g, I.STEAM, finish="dust", outline=0.6)
    rig.track("_foot", "odo", (0, 0, 0))
    H.pin_head(rig, (-19.07, 47.0), joint="driver", torso=("hull",))   # the shipped head tracker
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _boiler_detail(rig, face):
    """W3: the boiler in plates: team-dark seams lathed round it between the brass bands with rivet rows beside them,
    soot round the smokebox and up under the stack (the big team field reads as riveted plate)."""
    g = Geo()
    for x in (6.6, 25.0):
        g.lathe([(11.05, -0.55), (11.3, 0), (11.05, 0.55)], (x, 0, 30.0), (x + 1.0, 0, 30.0), segs=24)
    IW.team_dark(rig, "hull", g, outline=0)
    pts = []
    for x in (5.4, 27.4):
        pts += IW.rivet_line((x, 22.0), (x, 38.0), 5)
    pts += IW.rivet_line((-3.6, 21.6), (-3.6, 30.0), 3)
    IW.rivets(rig, "hull", face, pts, r=0.85, fill=I.BRASS_LT)
    IW.soot(rig, "hull", face, [(36.6, 26.0, 2.2, 4.6), (33.0, 37.6, 3.0, 1.6), (36.8, 34.0, 1.6, 2.4)],
            fill=SOOT_IRON)


def _tender_detail(rig):
    """W3: the tender's plates (darker seams across the riveted iron) and the coal heaped in it."""
    tender = Geo().blob((-22.0, 0, 30.0), (12.0, 13.0, 12.0), p=4.0)
    face = F.Face(rig, "hull", [tender])
    IW.seam(rig, "hull", face, [(-33.0, 30.0), (-11.0, 30.0)], fill=HULL_DK, w=0.8)
    IW.seam(rig, "hull", face, [(-22.0, 19.4), (-22.0, 40.6)], fill=HULL_DK, w=0.8)
    g = Geo()
    for dx, dy, dz, r in ((-6.0, -6.0, 42.0, 3.0), (-1.0, -8.0, 42.6, 2.6), (4.0, -5.0, 41.8, 2.8), (-3.0, -1.0, 43.0, 3.0),
                          (2.0, 3.0, 42.4, 2.6), (7.0, -9.0, 41.6, 2.2)):
        g.blob((-22.0 + dx, dy, dz), (r, r * 0.9, r * 0.7), p=2.0)
    rig.part("hull", g, COAL_LUMP, outline=0.4)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the medal as a
    plate on the boiler's side; the cog as a finial on the canopy over the driver (the driver's flat cap is too
    small and too often hidden for goggles); the scarf on the driver, streaming back from his collar."""
    rig.mark_spot_at("token", "hull", 10.0, 45.0, 12.0, 4, "medal", team=True)
    rig.mark_spot("crest", "hull", (-18.0, -2.0, 66.0), 18.0, 7, "cog")
    rig.mark_spot_at("motion", "driver", -24.0, 50.0, 18.0, 10, "scarf", turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, vehicle with a driver), measured in the posed frames: the boiler's
    side (its team plate, r 9), the tender, the canopy, the blade; a smoke emitter at the smokebox, low and well ahead
    of the driver (DAMAGE's `fireAt` burns the first clear one), and a second at the stack's crown so the smoke reads
    above the machine."""
    rig.damage_spot_at("boiler", "hull", 22.0, 34.0, 9.0, "metal", team=True)
    rig.damage_spot_at("tender", "hull", -27.0, 40.0, 6.0, "metal", fill=I.IRON)
    rig.damage_spot_at("canopy", "hull", -24.0, 68.5, 5.0, "metal", team=True)
    rig.damage_spot_at("blade", "blade", 67.0, 12.5, 5.0, "metal", fill=I.IRON)
    rig.damage_spot("smokebox", "hull", (41.0, -6.0, 26.0), 7.0, "smoke", kind="emit", normal=(1, 0, 0))
    rig.damage_spot("stack", "hull", (STACK[0], 0.0, STACK[2] + 22.0), 6.0, "smoke", kind="emit", normal=(0, 0, 1))


WHEELS_REAR = ("rear_n", "rear_f")
WHEELS_FRONT = ("front_n", "front_f")


def _roll(d):
    """Wheel and flywheel angles after rolling d lu (clockwise on screen = negative r)."""
    rr = -math.degrees(d / R_REAR)
    rf = -math.degrees(d / R_FRONT)
    out = {w: {"r": rr} for w in WHEELS_REAR}
    out.update({w: {"r": rf} for w in WHEELS_FRONT})
    out["fly"] = {"r": rr * 1.6}
    return out


def _idle(f):
    # item 57 C4 (on moves.IDLE_V3_KEYS, idle.large timing): the boiler draws two uneven breaths (the hull swells and
    # rises, held at the top on key 2), the stack puffs on each exhale, the flywheel ticks over a notch a pose; on the
    # second breath the driver leans in and raps the gauge (key 4) and sits back (key 5)
    c0, sh, acc = M.IDLE_V3_KEYS[f]
    c = -c0
    tap = [0.0, 0.0, 0.0, 0.3, 1.0, 0.2][f]
    return merge(_roll(0), {
        "hull": dict(squash(0.015 * c), z=0.5 * c, r=0.4 * sh), "fly": {"r": [0, 25, 40, 70, 95, 130][f]},
        "puff": {"show": f in (0, 1, 5), "s": [1.0, 1.2, 1, 1, 1, 0.8][f], "z": [0, 3, 0, 0, 0, 0][f]},
        "driver": {"r": 2 * c - 8 * tap, "z": -0.6 * tap},
    })


def _walk(f):
    p = 2 * math.pi * f / 8
    jolt = -abs(math.sin(p))
    return merge(_roll(STEP * f), {
        "odo": {"x": ODO_AMP * math.cos(p)},
        "hull": dict(squash(0.025 * jolt), z=1.6 * jolt + 0.4, r=1.0 * math.sin(2 * p)),
        "puff": {"show": f in (0, 1, 4, 5), "s": [0.8, 1.15, 1, 1, 0.8, 1.15, 1, 1][f], "z": [0, 4, 0, 0, 0, 4, 0, 0][f]},
        "driver": {"z": 0.8 * math.sin(p - 1.0)}, "blade": {"r": 2 * math.sin(p - 0.8)},
    })


WALK_DUST = {k: [{"kind": "dust", "ground": (REAR_X - 12.0, 0.0), "size_lu": 6.0 if k % 2 else 4.5, "puffs": 3,
                  "seed": 260 + k, "spread": 1.0, "dir": -1.0}] for k in range(8)}

# attack: moves.HEAVY_MELEE_MS (1230 ms, impact at step 6); 10 unique poses on 12 steps
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#        ready rock  dip  HOLD smear smear SCOOP over  back  settle
A_X = [0.0, -2.0, -4.0, -5.0, 0.0, 5.0, 9.0, 8.0, 3.0, 0.0]
A_R = [0.0, -2.0, -4.0, -5.0, -2.0, 1.0, 3.0, 2.0, 0.5, 0.0]
A_BR = [0.0, -4.0, -9.0, -12.0, 14.0, 44.0, 62.0, 56.0, 18.0, 0.0]
A_BZ = [0.0, 0.0, 1.0, 1.0, 0.0, 2.0, 4.0, 3.0, 1.0, 0.0]
A_BRZ = [0, 0, 8, 12, 0, -18, -30, -26, -8, 0]
A_Q = [0.0, -0.01, -0.03, -0.04, 0.0, 0.04, 0.07, -0.03, 0.0, 0.0]


def _attack_pose(f, slam=False):
    if slam:
        br = [0.0, 10.0, 26.0, 34.0, 20.0, -4.0, -16.0, -12.0, -4.0, 0.0][f]
        rr = [0.0, 2.0, 5.0, 6.5, 4.0, -1.0, -3.0, -1.0, 0.0, 0.0][f]
        pose = merge(_roll(0), M.body_about((REAR_X, 0, 0), x=[0, -1, -2, -2, 1, 3, 4, 3, 1, 0][f], r=rr,
                                            q=[0, 0, 0.02, 0.03, 0, -0.03, -0.08, 0.02, 0, 0][f]), {
            "blade": {"r": br, "z": [0, 2, 6, 8, 4, 2, 1, 1, 0, 0][f]},
        })
    else:
        pose = merge(_roll(A_X[f]), M.body_about((REAR_X, 0, 0), x=A_X[f], r=A_R[f], q=A_Q[f]), {
            "blade": {"r": A_BR[f], "z": A_BZ[f], "rz": A_BRZ[f]},
        })
    pose = merge(pose, {
        "puff": {"show": f in (5, 6, 7), "s": [1, 1, 1, 1, 1, 0.8, 1.3, 1.5, 1, 1][f], "z": [0, 0, 0, 0, 0, 0, 4, 8, 0, 0][f]},
        "vent": {"show": f in (2, 3), "s": 0.9},
        "driver": {"r": [0, -4, -8, -10, -4, 6, 10, 8, 2, 0][f]},
    })
    return pose


def _ov(slam=False):
    arc = {"kind": "arc", "joint": "blade", "inner": (BLADE_P[0] + 6.0, -6.0, BLADE_P[2]), "outer": BLADE_TIP,
           "color": I.IRON_LT, "white": 0.35, "taper": 0.15, "lines": 3}
    hit = [{"kind": "burst", "joint": "blade", "point": BLADE_TIP, "r0_lu": 10.0, "r1_lu": 20.0, "n": 7,
            "a0": -20.0, "arc": 160.0, "color": "#FFF4D6"},
           {"kind": "dust", "ground": (BLADE_TIP[0] + 4.0, 0.0), "size_lu": 9.0, "puffs": 5, "seed": 281 if slam else 283,
            "spread": 1.4}]
    return {4: [dict(arc, **{"from": 3, "t0": 0.0, "t1": 0.95})],
            5: [dict(arc, **{"from": 4, "t0": 0.2, "t1": 1.0})],
            6: [dict(arc, **{"from": 5, "t0": 0.3, "t1": 1.0, "lines": 2})] + hit}


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, smear=4, overlays=_ov(), extra={"holdStep": 3})


def _attack_b():
    reuse = {0: ("attack", 0), 9: ("attack", 9)}
    return M.clip("attack_b", [_attack_pose(f, slam=True) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, smear=4, overlays=_ov(True), reuse=reuse, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 heavy timing (vehicle): the blow lands a step late, the springs give and bounce back slowly, the
    # driver ducks behind the boiler
    a = M.HIT_V2["heavy"]["amt"][k]
    duck = [0.6, 1.0, 0.8, 0.3, 0.0][k]
    return merge(_roll(-3 * a), {
        "body": dict(squash([-0.03, -0.06, 0.03, -0.02, 0.0][k]), x=-3.0 * max(a, 0) + 1.0 * min(a, 0)),
        "hull": {"r": 2.5 * a, "z": [-0.5, -1.5, 1.2, -0.3, 0.0][k]},
        "driver": {"z": -3.0 * duck, "r": 10 * a}, "blade": {"r": 6 * a},
    })


# die (item 57 C12, the vehicle table): 8 unique poses in 12 steps. 0 the boiler bursts with a jolt; 1 the blast heaves
# the tractor up off its springs, nose first, and blows the near front wheel off its axle; 2 it hangs (held) in the
# steam; 3 it drops back; 4 CONTACT: with the wheel gone the nose slams down on the axle with a hard squash; 5 it rocks
# back; 6-7 the wreck settles nose-down in its steam cloud. The wheel bounces once and rolls away ahead (C7).
DIE_NAME = "vehicle"
D_R = [3, 8, 10, 4, -5, -3.5, -6, -6]        # the hull's pitch (+ nose up); the turns stay under the table's 30 degrees
# (push 5 review, nit 2) the springs' squash after the slam: the table's rebound (q +0.04, then -0.05) sprang the
# chassis back to nearly its standing height and the wreck read as parked; without its wheel the nose stays down on
# the axle: a small rebound, then it sinks back and holds
D_Q = [None, None, None, None, None, -0.10, -0.13, -0.13]
D_WHEEL = [None, (3, 5, -30), (8, 8, -80), (14, 4, -140), (20, 0, -200), (25, 1, -245), (29, 0, -280), (30, 0, -288)]


def _die(k):
    b = M.VEHICLE_V2[k]
    sc = max(0.7, min(2.0, HEIGHT_LU / 68.0))
    pose = merge(_roll(-[0, 2, 4, 5, 6, 6, 6, 6][k]),
                 M.body_about((REAR_X, 0, 0), x=b["x"] * sc, z=b["z"] * HEIGHT_LU * 0.6, r=D_R[k], q=b["q"] if D_Q[k] is None else D_Q[k]), {
        "burst": {"show": k >= 1, "s": [1, 0.6, 0.8, 0.9, 0.95, 1.0, 1.0, 1.0][k], "z": [0, 0, 4, 8, 12, 16, 20, 24][k]},
        "blade": {"r": [0, -4, -8, -6, 24, 16, 34, 34][k]},          # the dozer blade knocks up as the nose lands
        "driver": {"z": [0, 3, 6, 4, 0, -2, -3, -3][k], "r": [0, 10, 20, 30, 40, 36, 40, 40][k]},
    })
    if k >= 1:
        pose["front_f"] = {"hide": True}                      # the far wheel is blown off behind the boiler
    if D_WHEEL[k] is not None:
        wx, wz, wr = D_WHEEL[k]
        # the wheel rolls on the ground, not in the pitched hull's space: take the pitch about the rear contact off
        tz = b["z"] * HEIGHT_LU * 0.6
        pose["front_n"] = {"x": wx, "z": wz - tz - (FRONT_X + wx - REAR_X) * math.sin(math.radians(D_R[k])), "r": wr}
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"))
    elif k < 3:
        pose = merge(pose, F.expr("o"))
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def _die_clip():
    path = [dict(r=D_R[f], rx=0.0) for f in range(8)]
    ov = {4: [M.ground_dust(FRONT_X, size_lu=11, seed=111, puffs=4, spread=1.5, soft=True)]}
    return M.die_clip([_die(f) for f in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=0.0, path=path,
                      overlays=ov, stars_lu=HEIGHT_LU * 0.3)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "large", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], [WALK_MS] * 8, loop=True, overlays=WALK_DUST),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
