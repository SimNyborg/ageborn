"""Dive Bomber: Modern Age epic air bomber (CONTENT_PLAN 5.6). Bomb (proj.bomb), splash r40, never stops, ~46 lu.

Look (A11 flyer rig, Modern palette): a stubby, bent-winged cartoon dive bomber. A team-painted fuselage
with a cream chevron, an olive belly and wings, a fat radial cowling with a team ring and a three-blade
propeller that never stops (one blade phase over pale blur arcs), a long glass canopy with a goggled pilot
whose signal scarf streams behind, inverted gull wings with chunky fixed wheel spats, perforated dive
brakes under the wings, a team tail fin and a big round bomb slung under the belly. Flyers are authored
with the origin at their lowest point; the battle view lifts air units to their flight altitude.

"A viewer expects it to nose over into a whistling dive, let the bomb go and pull up, and otherwise to cruise
with a gentle bob."

Animation (ANIM_SPEC G8 fly, appendix B air):
  idle      cruising on 8 uneven steps (item 57 C4): an eased climb and settle, the roll a beat behind the
            pitch, the pilot cranes over the side looking for a target
  walk      forward flight at the ground speed (80 x 1.25 = 100 lu/s): nose down 6 degrees, the propeller
            blur, the scarf streaming; the game adds the hover bob (R8)
  attack    WHISTLING DIVE: it noses over steeply with the dive brakes out (the held extreme, holdLoop),
            the bomb drops away from the belly, then it pulls up hard (a stretch) and levels off
  attack_b  SIDE-SLIP DROP: it rolls toward the camera so both wings show (the held extreme, holdLoop),
            lets the bomb go from the bank, the wings rock and it rolls level
  hit       moves.HIT_V2 medium (C3): knocked back and down a step late, a wobble back up
  die       fall.d8 (C11, C12): the prop stutters to a stop, it stalls and wallows while the runtime drops
            it, pancakes onto its belly, bounces and skids with the nose ploughing in

Art round W3 (the detail standard): damage spots and the smoke place (item 40).
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_modern as KM
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_modern as R
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import modern_w3 as MW

SLUG = "dive_bomber"
GAIT_NAME = "fly"
NAME = "Dive Bomber"
HEIGHT_LU = 46
YAW_DEG = -10.0
CANVAS = (380, 300)
FEET = (190, 232)
ANCHORS = {"head": (0, 44), "hitCenter": (0, 22)}
NO_RETIME = True

FUS_Z = 22.0                 # fuselage axis height
NOSE_X = 34.0
PROP = (NOSE_X + 4.0, 0.0, FUS_Z)
PROP_R = 15.0
PHASES = 3                   # 3 blades: 120 degrees of symmetry in 3 steps of 40
BLUR = 3
BOMB = (2.0, 0.0, 9.0)
SCARF = "#B0306A"
BOMB_C = "#3E4236"
SOOT = "#45473F"             # W3: exhaust stains behind the stubs
FUS = dict(center=(0.0, 0, FUS_Z), radii=(32.0, 8.6, 8.6), p=2.4, taper=(0.75, 1.0), shift=(-0.15, 0))

# the detail standard (art round W3, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of a Dive Bomber is the team fuselage with its canopy, the olive cowling and gull wing, the
# tail fin and the bomb: the fuselage in two tones (a team-dark cheat line above the olive belly, a team panel
# seam), the fin's team-dark rudder, soot stains behind the exhaust stubs, worn chips on the cowling and the wing.
# A flyer reads against the sky by its outline and a lit top (SHADE_MACHINE's top light).
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_MACHINE
LOOK_SHADE = MW.SHADE_MACHINE
# the head (Track FACES, item 55 T-R2): the Modern youth (a button nose, big bright eyes, freckles), shouting: the
# dive bomber's young pilot
HEAD_TYPE = H.card("modern", "youth", hair=None, mouth="open", tone="porcelain")
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, R.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = MW.kinds({R.OLIVE: "iron", R.OLIVE_LT: "iron", MW.CHIP: "iron", SOOT: "iron", R.GUNMETAL: "iron",
                           R.STEEL: "iron", R.RUBBER: "polymer", BOMB_C: "iron", R.GLASS: "glass",
                           R.SIGNAL: "polymer", KM.CREAM: "polymer", SCARF: "cloth", R.LEATHER: "leather",
                           R.SKIN: "skin", R.HAIR: "fur", "team": "iron"})


def _fus():
    return Geo().blob(FUS["center"], FUS["radii"], p=FUS["p"], taper=FUS["taper"], shift=FUS["shift"])


def _prop_blade(g, ang):
    a = math.radians(ang)
    for k in range(3):
        b = a + 2 * math.pi * k / 3
        c = PROP_R * 0.55
        g.blob((PROP[0] + 0.6, PROP[1] + c * math.cos(b), PROP[2] + c * math.sin(b)), (0.8, 1.4 + 1.2 * abs(math.cos(b)),
               PROP_R * 0.45), p=2.6, rot=(math.degrees(b) - 90.0, 0, 0))


def build(rig):
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("odo", "root", (0, 0, 0))
    rig.joint("plane", "body", (0, 0, FUS_Z))
    # far wing (behind the fuselage), the far wheel spat
    g = Geo().blob((4.0, 22.0, FUS_Z - 7.0), (11.0, 22.0, 1.6), p=3.0, rot=(-12, 0, 0))
    rig.part("plane", g, R.OLIVE_LT, outline=0.6)
    g = Geo().blob((8.0, 12.0, 6.0), (6.4, 2.4, 4.6), p=2.4)
    g.capsule((8.0, 12.0, 9.0), (6.0, 12.0, 16.0), 1.4)
    rig.part("plane", g, R.OLIVE_LT, outline=0.6)
    # fuselage: team top, olive belly, a cream chevron
    fus = Geo().blob((0.0, 0, FUS_Z), (32.0, 8.6, 8.6), p=2.4, taper=(0.75, 1.0), shift=(-0.15, 0))
    fus.clip((0, 0, FUS_Z - 2.5), (0, 0, -1))
    fface = F.Face(rig, "plane", [fus])
    rig.part("plane", fus, team=True)
    g = KM.chevron(fface, Geo(), (-8.0, FUS_Z + 2.0), s=1.0, n=2, w=1.8, gap=2.8)
    rig.part("plane", g, KM.CREAM, highlight=False, outline=0)
    g = Geo().blob((0.0, 0, FUS_Z), (32.0, 8.6, 8.6), p=2.4, taper=(0.75, 1.0), shift=(-0.15, 0))
    g.clip((0, 0, FUS_Z - 2.5), (0, 0, 1))
    rig.part("plane", g, R.OLIVE)
    # W3: a team-dark cheat line above the belly, a team panel seam behind the canopy, soot behind the exhausts
    keep = [((0, 0, FUS_Z + 0.8), (0, 0, 1)), ((0, 0, FUS_Z - 2.5), (0, 0, -1)), ((27.0, 0, 0), (1, 0, 0)),
            ((-26.0, 0, 0), (-1, 0, 0))]
    look.team_part(rig, "plane", KD.shell(**FUS, grow=0.3, keep=keep))
    MW.team_line(rig, "plane", _fus(), [(-15.6, FUS_Z + 1.4), (-16.0, FUS_Z + 4.6), (-15.6, FUS_Z + 7.6)], 1.0)
    streak = [(-4.6, -0.7), (3.4, -1.3), (3.6, 1.1), (-4.4, 0.6)]
    MW.decals(rig, "plane", [_fus()], [((NOSE_X - 15.0, FUS_Z - 2.6), streak)], SOOT)
    # cowling with a team ring and the spinner
    g = Geo().lathe([(0, 0), (9.4, 0.4), (10.0, 3.0), (9.6, 7.0), (8.4, 8.4)], (NOSE_X - 8.0, 0, FUS_Z),
                    (NOSE_X + 1.0, 0, FUS_Z), segs=22)
    rig.part("plane", g, R.OLIVE, finish="gloss")
    cowl = Geo().lathe([(0, 0), (9.4, 0.4), (10.0, 3.0), (9.6, 7.0), (8.4, 8.4)], (NOSE_X - 8.0, 0, FUS_Z),
                       (NOSE_X + 1.0, 0, FUS_Z), segs=22)
    MW.decals(rig, "plane", [cowl], [((NOSE_X - 4.2, FUS_Z + 5.6), MW.CHIP_A)], MW.CHIP)    # W3: a worn chip
    g = Geo().lathe([(10.1, -1.2), (10.4, 0), (10.1, 1.2)], (NOSE_X - 1.5, 0, FUS_Z), (NOSE_X + 0.5, 0, FUS_Z), segs=22)
    rig.part("plane", g, team=True, outline=0.5)
    g = Geo().lathe([(3.2, 0), (2.6, 2.4), (0, 4.2)], (NOSE_X + 1.0, 0, FUS_Z), (NOSE_X + 5.4, 0, FUS_Z), segs=16)
    rig.part("plane", g, R.SIGNAL, outline=0.5)
    g = Geo()
    for k in range(5):                                       # exhaust stubs
        g.capsule((NOSE_X - 8.5 + 2.0 * k, -8.4, FUS_Z - 2.0), (NOSE_X - 9.5 + 2.0 * k, -9.4, FUS_Z - 3.4), 0.7)
    rig.part("plane", g, R.GUNMETAL, finish="metal", outline=0.4)
    # canopy and pilot
    g = Geo().blob((-2.0, 0, FUS_Z + 8.0), (13.0, 5.6, 4.6), p=2.4)
    g.clip((0, 0, FUS_Z + 6.0), (0, 0, -1))
    rig.part("plane", g, R.GLASS, finish="gloss", outline=0.7, outline_hex="#6F8A94")
    g = Geo()
    for x in (-9.0, -2.0, 5.0):
        g.capsule((x, -5.2, FUS_Z + 6.4), (x - 1.0, -2.0, FUS_Z + 12.0), 0.5)
    rig.part("plane", g, R.GUNMETAL, finish="metal", outline=0)
    rig.joint("pilot", "plane", (2.0, 0, FUS_Z + 6.0))
    hc = (3.0, 0.0, FUS_Z + 10.0)
    KM.crew_head(rig, "p_head", "pilot", hc, k=0.7, brow=R.HAIR, brow_angry=False, spec=HEAD_TYPE)
    g = Geo().blob((hc[0] - 0.4, 0, hc[2] + 2.4), (5.9, 5.6, 4.0), p=2.3)
    g.clip((hc[0], 0, hc[2] + 0.3), (0, 0, -1))
    rig.part("p_head", g, R.LEATHER)
    g = Geo()
    for y in (-2.8, 2.5):
        g.lathe([(0, 0), (2.0, 0.2), (2.1, 1.3), (0, 1.5)], (hc[0] + 4.4, y, hc[2] + 4.0), (hc[0] + 6.0, y, hc[2] + 4.5),
                segs=12)
    rig.part("p_head", g, R.GUNMETAL, finish="metal", outline=0.5)
    rig.secondary("scarf", "pilot", (-2.0, -2.0, FUS_Z + 9.0), (-15.0, -2.0, FUS_Z + 11.0), max_deg=24, gain=1.5)
    g = Geo().blob((-8.0, -2.0, FUS_Z + 9.6), (6.6, 1.2, 1.8), p=2.4, taper=(1.0, 0.8))
    g.blob((-14.5, -2.0, FUS_Z + 10.4), (2.4, 1.2, 2.4), p=2.2)
    rig.part("scarf", g, SCARF, outline=0.6)
    # tail: a team fin, an olive tailplane
    g = Geo().slab([(-24, FUS_Z + 4), (-33, FUS_Z + 5), (-38, FUS_Z + 18), (-31, FUS_Z + 19), (-26, FUS_Z + 9)], 0.0, 2.2)
    rig.part("plane", g, team=True, outline=0.8)
    # W3: the rudder team-dark (the fin in two tones)
    g = Geo().slab([(-30.4, FUS_Z + 4.6), (-33.0, FUS_Z + 5.0), (-38.0, FUS_Z + 18.0), (-35.2, FUS_Z + 18.6)],
                   -1.25, 0.3)
    look.team_part(rig, "plane", g)
    g = Geo().blob((-31.0, 0, FUS_Z + 2.0), (6.0, 12.0, 1.2), p=2.6)
    rig.part("plane", g, R.OLIVE_LT, outline=0.7)
    # near gull wing (in front of the fuselage), dive brakes, the near wheel spat
    g = Geo().blob((4.0, -14.0, FUS_Z - 7.0), (11.0, 10.0, 1.8), p=3.0, rot=(18, 0, 0))
    g.blob((5.0, -30.0, FUS_Z - 4.0), (10.0, 10.0, 1.6), p=3.0, rot=(-8, 0, 0))
    rig.part("plane", g, R.OLIVE, outline=0.7)
    wing = Geo().blob((4.0, -14.0, FUS_Z - 7.0), (11.0, 10.0, 1.8), p=3.0, rot=(18, 0, 0))
    wing.blob((5.0, -30.0, FUS_Z - 4.0), (10.0, 10.0, 1.6), p=3.0, rot=(-8, 0, 0))
    MW.decals(rig, "plane", [wing], [((0.0, FUS_Z - 10.6), MW.CHIP_B), ((10.0, FUS_Z - 8.4), MW.CHIP_C)], MW.CHIP)
    g = Geo().blob((5.0, -36.0, FUS_Z - 3.0), (4.0, 4.0, 1.7), p=3.0)
    rig.part("plane", g, team=True, outline=0.5)                              # team wing tip
    rig.joint("brake", "plane", (-2.0, -20.0, FUS_Z - 9.0))
    g = Geo().blob((-3.0, -22.0, FUS_Z - 9.4), (4.0, 9.0, 0.6), p=3.0)
    rig.part("brake", g, R.STEEL, finish="metal", outline=0.5)
    g = Geo().blob((8.0, -12.0, 6.0), (6.4, 2.6, 4.6), p=2.4)
    g.capsule((8.0, -12.0, 9.0), (6.0, -12.0, 16.0), 1.4)
    rig.part("plane", g, R.OLIVE, outline=0.6)
    g = Geo().blob((9.0, -12.6, 3.4), (2.6, 1.6, 2.6), p=2.2)
    rig.part("plane", g, R.RUBBER, outline=0.4)
    # the bomb under the belly
    rig.joint("bomb", "plane", BOMB)
    bx, by, bz = BOMB
    g = Geo().blob((bx, by, bz), (7.0, 3.6, 3.6), p=2.2)
    rig.part("bomb", g, BOMB_C, finish="gloss", outline=0.6)
    g = Geo()
    for dz in (-3.4, 3.4):
        g.blob((bx - 7.6, by, bz + dz * 0.7), (1.6, 0.4, 1.8), p=2.4)
    g.capsule((bx - 5.0, by, bz), (bx - 9.0, by, bz), 0.9)
    rig.part("bomb", g, R.GUNMETAL, finish="metal", outline=0.4)
    g = Geo().lathe([(3.65, -0.6), (3.75, 0), (3.65, 0.6)], (bx + 1.0, by, bz), (bx + 2.2, by, bz), segs=14)
    rig.part("bomb", g, KM.CREAM, outline=0.3)
    rig.track("muzzle", "plane", (bx + 6.0, by, bz - 2.0))   # just ahead of the bomb: shots leave in front (unitSheets test)
    # propeller: blades (phase copies) and pale blur arcs
    rig.joint("prop", "plane", PROP)
    for k in range(BLUR):
        name = f"blur{k}"
        rig.joint(name, "prop", PROP, hidden=True)
        g = Geo()
        for j in range(3):
            if j == k:
                continue
            a0 = math.radians(120 * j + 20 * k)
            pts = [(PROP[0] + 1.0, PROP_R * 0.9 * math.cos(a0 + t * 0.5), PROP[2] + PROP_R * 0.9 * math.sin(a0 + t * 0.5))
                   for t in range(4)]
            for a, b in zip(pts, pts[1:]):
                g.capsule(a, b, 1.3, segs=6, rings=2)
        rig.part(name, g, R.KHAKI_LT, highlight=False, outline=0)
    for k in range(PHASES):
        name = f"blade{k}"
        rig.joint(name, "prop", PROP, hidden=True)
        g = Geo()
        _prop_blade(g, 40.0 * k)
        rig.part(name, g, R.GUNMETAL, outline=0.6)
    rig.joint("smoke", "plane", (-6.0, -6.0, FUS_Z + 8.0), hidden=True)
    g = Geo()
    for dx, dz, r in ((0, 0, 6.0), (-8, 3, 5.0), (-4, 9, 4.6), (5, 6, 4.2), (-14, 1, 4.0), (-20, 6, 3.4)):
        g.sphere((-6.0 + dx, -6.0, FUS_Z + 8.0 + dz), r, cuts=4)
    rig.part("smoke", g, R.SMOKE_DK, finish="dust", outline=0.8)
    rig.track("_foot", "odo", (0, 0, 0))
    H.pin_head(rig, (3.56, 32.54), joint="p_head", torso=("plane",))   # the shipped head tracker
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Modern vocabulary): the patch painted
    on the fuselage as nose art; the lashed foliage behind the cockpit; the cape on the pilot's shoulders under his
    own scarf, streaming back"""
    rig.mark_spot_at("token", "plane", 14.8, 18.6, 12.0, 4, "patch")
    rig.mark_spot("crest", "plane", (-12.0, -2.0, 30.0), 20.5, 7, "foliage")
    rig.mark_spot_at("motion", "p_head", -2.0, 30.0, 18.0, 10, "cape", turn=-75, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md), measured in posed frames: dents and holes on the team
    fuselage behind the canopy (the largest surface, always in view), the olive cowling and the team fin; a flyer
    trails smoke from its engine (the cowling's top)."""
    rig.damage_spot_at("fuselage", "plane", -18.0, FUS_Z + 3.0, 6.0, "metal", team=True)
    rig.damage_spot_at("cowling", "plane", 28.0, 24.0, 5.0, "metal", fill=R.OLIVE)
    rig.damage_spot_at("fin", "plane", -32.0, FUS_Z + 12.0, 5.0, "metal", team=True)
    rig.damage_spot("engine", "plane", (NOSE_X - 6.0, 0.0, FUS_Z + 9.4), 5.0, "smoke", kind="emit", normal=(0, 0, 1))


def _prop(step, slow=1, blur=True):
    pose = {f"blade{(step // slow) % PHASES}": {"show": True}}
    if blur:
        pose[f"blur{(step // slow) % BLUR}"] = {"show": True}
    return pose


def _body(x=0.0, z=0.0, r=0.0, rx=0.0, rz=0.0, q=0.0):
    return {"body": dict(M.body_about((0, 0, FUS_Z), x=x, z=z, r=r, rx=rx, rz=rz, q=q)["body"])}


IDLE_MS = [115, 100, 135, 95, 120, 90, 145, 100]   # item 57 C4: uneven steps, one 900 ms loop (no metronome)


def _idle(f):
    # item 57 C4 (a flyer's own idle: the propeller steps round every step): cruising on 8 uneven steps, an eased
    # climb and settle with the roll a beat behind the pitch; on the second half the pilot cranes over the side to
    # look down for a target (steps 4-6), the plane dipping a wing toward it
    rise = [0.0, 0.55, 0.95, 1.0, 0.75, 0.35, 0.05, -0.15][f]
    lag = [0.3, -0.1, -0.5, -0.8, -0.6, -0.1, 0.4, 0.5][f]
    look = [0.0, 0.0, 0.0, 0.0, 0.6, 1.0, 0.7, 0.0][f]
    pose = merge(_prop(f), _body(z=1.8 * rise, r=1.6 * lag, rx=1.8 * lag + 5.0 * look), {
        "pilot": {"r": 7 * look},
        "p_head": {"r": 2.5 * lag + 12 * look, "rz": -6 * look}})
    if f == 2:
        pose = merge(pose, F.expr("blink"))
    return pose


def _walk(f):
    p = 2 * math.pi * f / 8
    return merge(_prop(f), _body(z=1.0 * math.sin(p), r=-6.0 + 1.4 * math.sin(p + 1.0)), {
        "odo": {"x": 12.5 * math.cos(p)},     # stride 50 lu per 0.5 s = 100 lu/s (ground speed)
        "p_head": {"r": 2.5 * math.sin(p - 1.0)},
    })


# 9 unique frames in 760 ms; the bomb leaves on frame 4 at 360 ms (impactAt 0.4737)
ATTACK_MS = [60, 80, 160, 60, 60, 80, 80, 100, 80]
ATTACK_IMPACT = 4
#        lift  over  HOLD  wob   DROP  pull  climb level settle
A_R = [4.0, -14.0, -32.0, -33.0, -30.0, 6.0, 14.0, 4.0, 0.0]
A_Z = [2.0, 0.0, -4.0, -4.6, -5.0, 1.0, 4.0, 2.0, 0.0]
A_X = [-1.0, 1.0, 3.0, 3.2, 3.0, -1.0, -3.0, -1.0, 0.0]
A_Q = [0.02, -0.02, -0.04, -0.03, 0.04, 0.06, 0.03, 0.0, 0.0]


def _attack(i):
    pose = merge(_prop(i), _body(x=A_X[i], z=A_Z[i], r=A_R[i], q=A_Q[i]), {
        "brake": {"r": [0, 40, 70, 70, 70, 30, 0, 0, 0][i]},
        "bomb": {"hide": 4 <= i <= 7},
        "pilot": {"r": [0, -4, -6, -6, -4, 6, 8, 2, 0][i]},
    })
    if i in (1, 2, 3):
        pose = merge(pose, F.expr("squeeze", "grit"))
    elif i in (4, 5):
        pose = merge(pose, F.expr("yell"))
    return pose


def _ov(seed):
    return {4: [{"kind": "burst", "joint": "plane", "point": (BOMB[0], 0.0, BOMB[2] - 4.0), "r0_lu": 5.0, "r1_lu": 10.0,
                 "n": 5, "a0": 200.0, "arc": 140.0, "color": "#FFF4D6"}],
            5: [{"kind": "rings", "joint": "plane", "point": (NOSE_X - 4.0, 0.0, FUS_Z), "radii_lu": (12.0, 16.0),
                 "a0": 120.0, "a1": 240.0, "color": "#EFE8D6"}]}


def _attack_clip():
    return M.clip("attack", [_attack(i) for i in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=_ov(1),
                  extra={"holdStep": 2, "holdLoop": [2, 3]})


#        roll  HOLD  wob   DROP  rock  back  level       (B: side-slip drop; 0 and 8 = A's)
B_RX = [-18.0, -38.0, -40.0, -36.0, -14.0, -26.0, -8.0]
B_R = [-4.0, -8.0, -8.5, -6.0, 2.0, -2.0, 0.0]
B_Z = [0.0, -2.0, -2.4, -2.0, 1.0, 0.0, 0.5]


def _b_pose(i):
    if i in (0, 8):
        return _attack(i)
    k = i - 1
    pose = merge(_prop(i), _body(z=B_Z[k], r=B_R[k], rx=B_RX[k], q=[0, -0.02, -0.02, 0.04, 0.02, 0, 0][k]), {
        "bomb": {"hide": k >= 3}, "pilot": {"rx": [6, 10, 10, 8, 2, 4, 0][k]},
    })
    if k in (1, 2):
        pose = merge(pose, F.expr("squeeze", "grit"))
    elif k == 3:
        pose = merge(pose, F.expr("yell"))
    return pose


def _attack_b():
    return M.clip("attack_b", [_b_pose(i) for i in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=_ov(2),
                  reuse={0: ("attack", 0), 8: ("attack", 8)}, extra={"holdStep": 2, "holdLoop": [2, 3]})


# dive (signature drop 3, A18.17.18 "Dive", ART-3): the whole 2 s telegraph, from the lock to the drop, then the pull-up.
# The view starts it when the dive is called (the sim's `dive` event) with `impactAtMs` set to the time left to the
# sim's strike, so the frames before the drop stretch or shrink to the sim's telegraph and the bomb leaves (frame 8)
# on the strike tick. As authored the drop sits at 2000 ms, today's `telegraphMs`, so nothing stretches. The view moves
# the plane toward the mark itself, so the clip only pitches, rolls and drops; it never travels.
#        climb  roll  over  roll-out dive  steep  wob   wob   DROP  pull  climb
DIVE_MS = [150, 200, 250, 300, 300, 300, 250, 250, 140, 140, 140]
DIVE_IMPACT = 8
V_R = [10.0, 6.0, -8.0, -26.0, -40.0, -46.0, -48.0, -47.0, -34.0, 6.0, 12.0]
V_RX = [0.0, -24.0, -46.0, -20.0, -6.0, -2.0, 0.0, 0.0, 0.0, 0.0, 0.0]
V_Z = [3.0, 4.0, 2.5, -1.5, -4.0, -6.0, -7.0, -7.5, -6.0, -2.0, 1.0]
V_X = [-1.0, -1.0, 0.0, 1.5, 3.0, 3.5, 3.6, 3.6, 3.0, -1.0, -2.0]
V_Q = [0.0, 0.0, 0.0, 0.0, -0.02, -0.03, 0.02, -0.02, 0.05, 0.04, 0.0]


def _dive(i):
    pose = merge(_prop(i), _body(x=V_X[i], z=V_Z[i], r=V_R[i], rx=V_RX[i], q=V_Q[i]), {
        "brake": {"r": [0, 0, 20, 50, 70, 70, 70, 70, 60, 20, 0][i]},
        "bomb": {"hide": i >= DIVE_IMPACT},
        "pilot": {"r": [4, 2, -2, -4, -6, -7, -7, -7, -4, 6, 6][i], "rx": [0, 8, 14, 6, 0, 0, 0, 0, 0, 0, 0][i]},
    })
    if i in (0, 1, 2):
        pose = merge(pose, F.expr("squeeze", "grit") if i == 2 else {})
    elif 3 <= i <= 7:
        pose = merge(pose, F.expr("squeeze", "grit"))
    elif i == 8:
        pose = merge(pose, F.expr("yell"))
    return pose


def _dive_clip():
    # the climb, the drop, the pull-up and the level-out are the attack's own frames (its burst and rings included), so
    # the sheet holds only the roll-over and the dive (ART-2's byte budget per pose clip)
    reuse = {0: ("attack", 0), DIVE_IMPACT: ("attack", ATTACK_IMPACT), DIVE_IMPACT + 1: ("attack", 5), DIVE_IMPACT + 2: ("attack", 7)}
    return M.clip("dive", [_dive(i) for i in range(len(DIVE_MS))], DIVE_MS, impact=DIVE_IMPACT, reuse=reuse)


def _hit(k):
    # item 57 C3 medium (a light plane): knocked back and down a step late, a wobble back up
    h = M.HIT_V2["medium"]
    a = h["amt"][k]
    pose = merge(_prop(k), _body(x=-3.0 * max(a, 0), z=-4.0 * max(a, 0) + 1.5 * min(a, 0), r=10 * a, q=h["q"][k]),
                 {"pilot": {"r": 10 * a}, "p_head": {"r": 8 * a}})
    if k <= 1:
        pose = merge(pose, F.expr("squeeze", "grit"))
    return pose


# die (C11, C12; the "fall.d8" table; unlike the Gyrocopter's nose-in, C10): the runtime holds the dead plane for a
# beat and drops it. The engine coughs and the prop stutters to a stop, the nose rears up into a stall, it wallows
# with the wings rocking as it falls, then pancakes onto its belly with a hard squash, bounces, and skids on with the
# nose ploughing into the dirt; it lies tail-up, smoking
DIE_NAME = "fall.d8"
#       cough stall wallow wallow flat  CRASH bounce plough
D_R = [-4.0, 20.0, 24.0, 12.0, 4.0, 0.0, -6.0, -14.0]
D_RX = [0.0, 6.0, -12.0, 14.0, -8.0, 3.0, -2.0, 0.0]
D_RZ = [0.0, 4.0, -6.0, 6.0, -3.0, 0.0, 0.0, 0.0]
D_X = [0.0, -2.0, -3.0, -3.0, -3.0, -2.0, 4.0, 9.0]    # the skid along the ground after the crash
D_Z = [1.0, 2.0, 1.0, 0.0, 0.0, -3.0, 2.0, -1.0]
D_Q = [0.03, 0.0, 0.0, 0.0, 0.0, -0.16, 0.06, -0.05]


def _die(k):
    pose = merge(_prop(k, slow=[1, 2, 3, 3, 3, 0, 0, 0][k] or 99, blur=k < 2),
                 _body(x=D_X[k], z=D_Z[k], r=D_R[k], rz=D_RZ[k], rx=D_RX[k], q=D_Q[k]), {
        "pilot": {"r": [10, -8, 12, -10, 6, 16, 8, 10][k]},
        "smoke": {"show": True, "s": [0.6, 0.8, 0.9, 1.0, 1.05, 1.15, 1.2, 1.3][k],
                  "x": [0, -1, -2, -3, -4, -5, -6, -7][k]},
        "bomb": {"hide": True},
    })
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"))
    elif k < 5:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": 1.4}})
    else:
        pose = merge(pose, F.expr("spiral", "tongue"))
    return pose


def _die_clip():
    ov = {5: [M.ground_dust(0.0, size_lu=9.5, seed=183, puffs=3, spread=1.2, soft=True)],
          # the skid (pose 6); none on the last pose, which the runtime holds (frozen dust)
          6: [M.ground_dust(14.0, size_lu=6.5, seed=184, puffs=3, spread=1.2, soft=True)]}
    path = [dict(r=r, rx=rx, rz=rz) for r, rx, rz in zip(D_R, D_RX, D_RZ)]
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=0.0, path=path,
                      overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(8)], "flyer", SLUG),   # the IDLE_MS table
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
        _dive_clip(),
    ]
    by = {c.name: c for c in cl}
    assert by["idle"].total_ms() == sum(IDLE_MS) == 900
    return M.check_contract_v2([by["attack"], by["hit"], by["die"]], attack_ms=760, attack_impact_at=0.4737) and \
        M.check_variants(cl)
