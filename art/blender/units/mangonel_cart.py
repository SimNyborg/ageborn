"""Mangonel: Medieval Age epic artillery cart (CONTENT_PLAN 5.3). Arcing stone (proj.boulder), ~72 lu.

Look (A11 vehicle rig, the Battering Ram's wheels and crew): a low four-wheeled siege cart with team
planked sides (a parchment bear paw), dark beams, a twisted-rope torsion drum at the back, a long
throwing arm with a leather cup and a round stone, two upright posts in front carrying a padded team
crossbar the arm slams into, a spoked winch wheel on the near side and a team pennant on a pole at the front. A
crewman in a kettle hat pushes from behind; in the attack he hauls the release rope.

"A viewer expects the crew to winch the arm down, let it fly so it slams the crossbar and the cart
hops, and to push the cart along."

Animation (ANIM_SPEC G6 wheeled, appendix B for artillery: aimed shot, quick shot):
  idle      moves.idle_v3 keys (item 57 C4): the cocked arm creaks and quivers under tension, the crewman checks
            the rope, then wipes his brow and shakes off the sweat; the pennant sways
  walk      walk v3 (G6): six-spoke wheels roll exactly with the ground (2 spoke spacings per 570 ms
            at radius 15.3 lu = 56.2 lu/s, card 45 x 1.25), the hull bumps once per cycle, the
            crewman's legs drive behind the cart, dust off the back wheels, the pennant whips
  attack    AIMED SHOT: the crewman takes the rope and leans back (the held extreme, a hold loop with
            the arm quivering while the sim wind-up lasts), the arm whips up (a smear) and SLAMS the
            crossbar, the cart hops and the stone flies from the cup (`muzzle`); the crewman winches
            the arm back down and drops in a new stone
  attack_b  QUICK SHOT: the crewman yanks and dives aside with his hands over his ears; the slam
            rears the whole cart up on its back wheels
  hit       vehicle, heavy (C3): a suspension bounce a step late, the crewman ducks
  die       wreck on the vehicle table (C12): the rope jolts loose, the arm whips over and hangs broken over
            the front, the axles give and the bed drops flat on its splayed wheels; the crewman dives flat

Detail standard (art round W2, Track MEDIEVAL): the near side's team planks in two tones (the plank between the
battens at the back team-dark, plank seams along the side), the paw whole, a grain line along the throwing arm, the
stone with a lit top. Damage spots: the planks (r 9), the crewman's tunic, the arm, a strip torn from the planks'
lower edge, and two smoke emitters: a low one on the bed at the back, below the crewman's head on every frame (also
when he dives aside in attack B: DAMAGE's `fireAt` takes it for the fire), and one on the crossbar so the smoke
reads above the cart.
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import battering_ram as R
from units import medieval_w2 as MW

SLUG = "mangonel_cart"
GAIT_NAME = "wheeled"
NAME = "Mangonel"
HEIGHT_LU = 72
YAW_DEG = -10.0
CANVAS = (380, 260)
FEET = (210, 232)
ANCHORS = {"head": (0, 66), "hitCenter": (0, 34), "muzzle": (8, 64)}
NO_RETIME = True

WOOD, DARK_WOOD, IRON, STEEL, GOLD = R.WOOD, R.DARK_WOOD, R.IRON, R.STEEL, R.GOLD
PARCH, ROPE, SKIN, HOSE, BOOT, HAIR = R.PARCH, R.ROPE, R.SKIN, "#626A74", R.BOOT, R.HAIR
# the crewman (Track FACES, item 55 T-R2): a small Medieval round face with a bushy moustache
CREW_TYPE = H.card("medieval", "round", moustache="bushy", marks=(), mouth="open")
LEATHER = "#6B5647"
STONE = "#8C8A86"
STONE_LT = "#ABA9A4"      # the stone's lit top
WOOD_DK = "#7E6A54"       # the throwing arm's grain line

# the detail standard (art round W2): wood, iron, rope, leather, stone and the team planks apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
LOOK_RIM = MW.RIM_SOLDIER
MATERIAL_KINDS = MW.kinds({WOOD: "wood", DARK_WOOD: "wood", WOOD_DK: "wood", IRON: "iron", STEEL: "iron", GOLD: "gold",
                           PARCH: "cloth", ROPE: "cloth", SKIN: "skin", HOSE: "cloth", "#4E555D": "cloth",
                           BOOT: "leather", HAIR: "fur", LEATHER: "leather", STONE: "stone", STONE_LT: "stone",
                           R.EYE: "glass", "team": "hide"})

AXLES = (-20.0, 20.0)
PIVOT = (-6.0, 0.0, 30.0)             # the throwing arm's pivot in the torsion drum
ARM = 34.0
CROSSBAR = (3.0, 0.0, 60.0)
CUP = (PIVOT[0] + ARM, 0.0, PIVOT[2])   # the arm is modelled pointing forward (+x)
CREW_X = -64.0
COCKED = 148.0                         # arm angle: lying back over the rear, the cup low
SLAM = 60.0                            # arm angle against the crossbar


def build(rig):
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("chassis", "body", (0, 0, R.R_WHEEL))
    rig.joint("odo", "root", (0, 0, 0))
    R._wheel(rig, "wheel_bf", AXLES[0], 14.0)
    R._wheel(rig, "wheel_ff", AXLES[1], 14.0)
    rig.joint("hull", "chassis", (0, 0, 24.0))

    # the bed: two long beams, cross pieces, the far side planks, the torsion drum
    g = Geo()
    for y in (-11.0, 11.0):
        g.blob((0.0, y, 25.0), (32.0, 2.8, 3.0), p=3.5)
    g.blob((-30.0, 0, 25.0), (2.8, 13.0, 3.0), p=3.5).blob((30.0, 0, 25.0), (2.8, 13.0, 3.0), p=3.5)
    rig.part("hull", g, DARK_WOOD)
    g = Geo().blob((0.0, 12.6, 30.0), (30.0, 1.6, 6.4), p=3.6)
    rig.part("hull", g, team=True)
    g = Geo().capsule((PIVOT[0], -11.0, PIVOT[2]), (PIVOT[0], 11.0, PIVOT[2]), 5.2)
    rig.part("hull", g, team=True, outline=0.6)
    g = Geo()
    for y in (-11.6, 11.6):
        g.lathe([(5.6, -1.2), (6.4, 0), (5.6, 1.2)], (PIVOT[0], y, PIVOT[2]), (PIVOT[0], y + 0.1, PIVOT[2]), segs=18)
    rig.part("hull", g, IRON, finish="metal", outline=0.6)
    # the uprights and the padded team crossbar
    g = Geo()
    for y in (-9.0, 9.0):
        g.capsule((8.0, y, 26.0), (CROSSBAR[0], y, CROSSBAR[2] + 2.0), 2.0)
        g.capsule((18.0, y, 26.0), (CROSSBAR[0] + 1.0, y, CROSSBAR[2] - 4.0), 1.6)
    rig.part("hull", g, WOOD)
    g = Geo().capsule((CROSSBAR[0], -10.4, CROSSBAR[2]), (CROSSBAR[0], 10.4, CROSSBAR[2]), 3.8)
    rig.part("hull", g, team=True, outline=0.7)
    g = Geo()
    for y in (-6.0, 0.0, 6.0):
        g.lathe([(3.9, -0.5), (4.3, 0), (3.9, 0.5)], (CROSSBAR[0], y, CROSSBAR[2]), (CROSSBAR[0], y + 0.1, CROSSBAR[2]),
                segs=14)
    rig.part("hull", g, ROPE, outline=0.3)
    # pennant pole at the back
    g = Geo().capsule((26.0, -2.0, 26.0), (25.0, -2.0, 76.0), 1.2)
    rig.part("hull", g, DARK_WOOD, outline=0.8)
    g = Geo().sphere((25.0, -2.0, 77.0), 1.8, cuts=3)
    rig.part("hull", g, GOLD, finish="metal", outline=0.8)
    rig.secondary("pennant", "hull", (25.2, -2.0, 74.0), (10.0, -2.0, 70.0), max_deg=16, gain=1.2, rot_gain=0.6)
    pts = [(0.0, 0.0), (-15.0, -1.0), (-11.0, -4.4), (-15.0, -7.8), (0.0, -8.6)]
    g = Geo().slab([(25.2 + x, 74.5 + z) for x, z in pts], -2.0, 1.2)
    rig.part("pennant", g, team=True, outline=0.8)

    # the throwing arm, modelled pointing forward from the pivot, a leather cup, the stone
    rig.joint("arm", "hull", PIVOT)
    px, py, pz = PIVOT
    g = Geo().capsule((px - 3.0, py, pz), (CUP[0] - 3.0, py, pz), 2.6, 2.0)
    rig.part("arm", g, WOOD)
    g = Geo().capsule((px + 1.0, py - 2.2, pz + 0.6), (CUP[0] - 6.0, py - 1.7, pz + 0.4), 0.5, 0.4, segs=8, rings=2)
    rig.part("arm", g, WOOD_DK, outline=0)     # W2: a grain line along the arm
    g = Geo()
    for x in (px + 6.0, px + 18.0):
        g.lathe([(2.8, -0.7), (3.2, 0), (2.8, 0.7)], (x, py, pz), (x + 0.1, py, pz), segs=14)
    rig.part("arm", g, IRON, finish="metal", outline=0.5)
    g = Geo().blob((CUP[0], py, pz + 2.4), (5.0, 4.6, 2.6), p=2.4)
    g.clip((0, 0, pz + 2.6), (0, 0, 1))
    rig.part("arm", g, LEATHER)
    rig.joint("stone", "arm", (CUP[0], py, pz + 4.0))
    g = Geo().blob((CUP[0], py - 0.4, pz + 5.4), (4.2, 4.0, 3.8), p=2.2)
    rig.part("stone", g, STONE)
    g = Geo().blob((CUP[0] - 0.6, py - 1.4, pz + 7.4), (2.6, 2.4, 1.4), p=2.2)
    rig.part("stone", g, STONE_LT, outline=0)   # W2: the stone's lit top (a second value on the rock)
    rig.track("muzzle", "arm", (CUP[0], py, pz + 5.0))
    rig.track("_foot", "odo", (0, 0, 0))

    # the crewman behind the cart: legs, a leaning team body, a kettle hat
    for side, y in (("l", -2.0), ("r", -8.0)):
        n = f"c_{side}"
        rig.joint(n, "chassis", (CREW_X, y, 23.0))
        rig.joint(n + "2", n, (CREW_X + 1.0, y, 12.5))
        g = Geo().capsule((CREW_X, y, 24.0), (CREW_X + 1.0, y, 12.5), 3.4, 3.0)
        rig.part(n, g, HOSE if side == "r" else "#4E555D")
        g = Geo().capsule((CREW_X + 1.0, y, 12.5), (CREW_X + 1.5, y, 3.8), 3.0, 2.7)
        rig.part(n + "2", g, HOSE if side == "r" else "#4E555D")
        g = Geo().blob((CREW_X + 3.8, y, 2.4), (5.2, 3.4, 2.6), p=2.8, taper=(1.02, 0.85))
        g.blob((CREW_X + 1.6, y, 5.0), (3.6, 3.4, 2.3), p=2.6)
        rig.part(n + "2", g, BOOT)
    rig.joint("crew", "chassis", (CREW_X, -4.0, 23.0))
    g = Geo().capsule((CREW_X, -4.0, 25.0), (CREW_X + 5.5, -4.0, 36.0), 6.0, 5.4)
    rig.part("crew", g, team=True)
    rig.joint("crew_arm", "crew", (CREW_X + 5.0, -8.0, 34.0))
    g = Geo().capsule((CREW_X + 5.0, -8.5, 34.0), (CREW_X + 13.0, -8.5, 29.0), 2.4, 2.2)
    g.blob((CREW_X + 13.6, -8.5, 28.6), (2.6, 2.4, 2.6), p=2.3)
    rig.part("crew_arm", g, SKIN)
    rig.joint("crew_head", "crew", (CREW_X + 8.0, -4.0, 40.0))
    hx0, hy0, hz0 = CREW_X + 8.5, -4.0, 43.0
    H.head(rig, CREW_TYPE, skin=SKIN, hair=HAIR, c=(hx0, hy0, hz0), r=(6.4, 6.0, 6.2), cx=hx0 + 5.2, cz=hz0 + 0.6,
           nose=(hx0 + 6.4, hy0 - 0.4, hz0 - 1.2), eye_dy=(hy0 - 2.6, hy0 + 2.6), eye_r=(2.4, 2.2, 2.8),
           pupil_r=(1.0, 1.55, 1.75), mouth_x=hx0 + 5.6, mouth_dz=-4.2, mouth_w=3.4, capped=True, joint="crew_head")
    H.pin_head(rig, (-56.71, 43.01), joint="crew_head", torso=('hull',))   # the shipped head tracker
    g = Geo().blob((hx0 - 0.5, hy0, hz0 + 3.6), (6.8, 6.4, 4.8), p=2.4)
    g.clip((0, 0, hz0 + 3.0), (0, 0, -1))
    g.lathe([(0, -0.6), (9.0, -0.6), (9.6, 0.0), (9.0, 0.6), (0, 0.6)], (hx0 - 0.5, hy0, hz0 + 3.2), segs=22)
    rig.part("crew_head", g, STEEL, finish="metal")

    # the near side: team planks with a parchment paw, the winch wheel, then the near wheels
    pl = Geo().blob((0.0, -12.6, 30.0), (30.0, 1.6, 6.4), p=3.6)
    pf = F.Face(rig, "hull", [pl])
    rig.part("hull", pl, team=True)
    # W2: the planks in two tones: the plank between the back battens team-dark, seams along the side
    MW.panel(rig, "hull", pf, [K.scr(pf, (x, -14.0, z)) for x, z in ((-21.0, 25.0), (-9.0, 25.0), (-9.0, 35.0),
                                                                     (-21.0, 35.0))], depth=0.3)
    MW.folds(rig, "hull", pf, [[K.scr(pf, (x0, -14.0, z)), K.scr(pf, (x1, -14.0, z))]
                               for z in (27.4, 32.6) for x0, x1 in ((-28.0, -21.0), (-7.0, 21.0))], w=0.9)
    g = MW.paw(pf, Geo(), K.scr(pf, (6.0, -14.0, 30.0)), s=1.4)       # W2: the paw whole
    rig.part("hull", g, PARCH, highlight=False, outline=0)
    g = Geo()
    for x in (-22.0, -8.0, 22.0):
        g.capsule((x, -14.4, 24.4), (x, -14.4, 35.6), 1.0)
    rig.part("hull", g, DARK_WOOD, outline=0.4)
    rig.joint("winch", "hull", (-14.0, -16.0, 36.0))
    g = Geo()
    for k in range(4):
        a = math.radians(45 * k)
        g.capsule((-14.0 - 8.0 * math.cos(a), -16.0, 36.0 - 8.0 * math.sin(a)),
                  (-14.0 + 8.0 * math.cos(a), -16.0, 36.0 + 8.0 * math.sin(a)), 1.1)
    g.sphere((-14.0, -16.6, 36.0), 2.4, cuts=2)
    rig.part("winch", g, WOOD, outline=0.6)
    R._wheel(rig, "wheel_bn", AXLES[0], -14.0)
    R._wheel(rig, "wheel_fn", AXLES[1], -14.0)
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Medieval vocabulary): a long favour
    tied round the front post's foot on the near side, the bear paw on top of the front post above the crossbar and
    the mantling from it."""
    rig.mark_spot_at("token", "hull", 6.0, 45.0, 12.0, 4, "favour_long")
    rig.mark_spot("crest", "hull", (24.0, -3.0, 78.0), 21.5, 7, "crest")
    rig.mark_spot("motion", "hull", (20.0, 1.0, 77.0), 22.0, 10, "mantling", turn=-50)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, vehicle with a crewman): the team planks (r 9), the crewman's team
    tunic, the throwing arm, a strip torn from the planks' lower edge, a low smoke emitter on the bed at the back
    (below the crewman's head on every frame, also when he dives aside in attack B: DAMAGE's `fireAt` takes it for
    the fire) and a high one on the crossbar."""
    rig.damage_spot_at("planks", "hull", -15.0, 30.0, 9.0, "wood", team=True)
    rig.damage_spot_at("tunic", "crew", CREW_X + 2.0, 30.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("arm", "arm", PIVOT[0] + 20.0, PIVOT[2] + 2.0, 5.0, "wood", fill=WOOD)
    rig.damage_spot_at("hem", "hull", 12.0, 25.0, 9.0, "wood", kind="strip", team=True)
    rig.damage_spot("smoke", "hull", (-26.0, -8.0, 26.0), 6.0, "smoke", kind="emit", normal=(0, 0, 1))
    rig.damage_spot("smoke_top", "hull", (CROSSBAR[0], 0.0, CROSSBAR[2] + 3.0), 6.0, "smoke", kind="emit",
                    normal=(0, 0, 1))


# -- poses ---------------------------------------------------------------------------------
WHEELS = ("wheel_bn", "wheel_fn", "wheel_bf", "wheel_ff")


def _wheels(deg):
    return {w: {"r": -deg} for w in WHEELS}


def arm(deg, loaded=True, quiver=0.0):
    return {"arm": {"r": deg + quiver}, "stone": {"hide": not loaded}}


def _crew(step=None, pull=0.0, duck=0.0):
    pose = {}
    if step is not None:
        for side, ph in (("l", 0.0), ("r", math.pi)):
            p = step + ph
            lift = max(0.0, math.sin(p))
            pose[f"c_{side}"] = {"r": -16 + 30 * math.cos(p) + 14 * lift, "z": 1.8 * lift}
            pose[f"c_{side}2"] = {"r": -55 * lift}
        pose["crew"] = {"z": 1.2 * abs(math.sin(step)), "r": -2 * math.cos(2 * step)}
        return pose
    pose["crew"] = {"r": 18 * pull - 30 * duck, "x": -2.0 * pull - 6.0 * duck, "z": -6.0 * duck}
    pose["crew_arm"] = {"r": -40 * pull + 90 * duck}
    pose["crew_head"] = {"r": -10 * pull + 20 * duck}
    pose["c_l"] = {"r": 14 * pull + 50 * duck}
    pose["c_r"] = {"r": -20 * pull + 40 * duck}
    pose["c_l2"] = {"r": -50 * duck}
    pose["c_r2"] = {"r": -60 * duck}
    return pose


def _idle(f):
    # item 57 C4 (the idle_v3 keys on the idle.small table): the cocked arm creaks and quivers under the rope's
    # tension a beat behind the cart's settle; on the first breath the crewman leans on the winch and checks the rope
    # (keys 1-2), on the second he wipes his brow (key 4) and shakes the sweat off his hand (key 5)
    c, sh, _ = M.IDLE_V3_KEYS[f]
    wipe = [0.0, 0.0, 0.0, 0.2, 1.0, 0.4][f]
    check = [0.0, 0.6, 1.0, 0.2, 0.0, 0.0][f]
    pose = merge(arm(COCKED, quiver=-0.8 * c + 0.6 * sh), _crew(pull=0.1 + 0.3 * check), {
        "hull": dict(squash(-0.012 * c), z=-0.4 * c, r=0.3 * sh), "pennant": {"r": [0, 4, 6, -2, 3, -1][f]},
        "crew_arm": {"r": 70 * wipe - 10 * (1.0 if f == 5 else 0.0)}, "crew_head": {"r": -4 * wipe + 6 * check}})
    if f == 2:
        pose = merge(pose, F.expr("blink"))
    if f == 4:
        pose = merge(pose, F.expr("squeeze"))
    return pose


def _walk(f):
    p = 2 * math.pi * f / 8
    bump = -math.cos(p)
    return merge(_wheels(R.WHEEL_STEP * f), _crew(step=p), arm(COCKED, quiver=2.0 * math.sin(p - 1.0)), {
        "odo": {"x": R.ODO_AMP * math.cos(p)},
        "hull": dict(squash(-0.03 * math.cos(p)), z=1.8 * bump + 0.4, r=2.0 * math.sin(p)),
        "crew_head": {"r": 3 * math.sin(p - 1.0)},
        "pennant": {"r": 8 * math.sin(p - 1.4)},
        "winch": {"r": -R.WHEEL_STEP * f * 0.5},
    })


WALK_DUST = {k: [{"kind": "dust", "ground": (AXLES[0] - (13.0 if k % 2 else 8.0), 0.0),
                  "size_lu": 6.0 if k % 2 else 4.5, "puffs": 3, "seed": 120 + k, "spread": 1.0, "dir": -1.0}]
             for k in range(8)}


# attack: moves.HEAVY_MELEE_MS (1230 ms, impact at step 6); 10 unique poses on 12 steps. Step 4 is the
# hold-loop partner (the arm quivers), step 5 the release smear.
ATTACK_SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9]
#        ready grab  lean HOLD quiver RELEASE SLAM  rock  winch  load
A_ARM = [COCKED, COCKED, COCKED + 2, COCKED + 3, COCKED + 1.5, 115, SLAM, SLAM + 6, 120, COCKED]
A_PULL = [0.0, 0.4, 0.8, 1.0, 0.95, 0.4, 0.0, 0.0, 0.2, 0.0]
A_HULL = [0.0, 0.0, -0.5, -1.0, -0.8, 0.5, 2.0, -1.5, 0.0, 0.0]
A_Z = [0.0, 0.0, -0.4, -0.8, -0.7, 1.0, 3.0, 0.5, 0.0, 0.0]
A_Q = [0.0, -0.01, -0.03, -0.05, -0.04, 0.04, 0.08, -0.06, 0.0, 0.0]
A_WINCH = [0, 0, 0, 0, 0, 0, 0, 0, 90, 180]


def _attack_pose(f, quick=False):
    loaded = f < 6 or f == 9
    pose = merge(arm(A_ARM[f], loaded=loaded, quiver=0.0), M.body_about((AXLES[0], 0, 0), z=A_Z[f], q=A_Q[f]), {
        "hull": {"r": A_HULL[f]}, "winch": {"r": A_WINCH[f]},
        "pennant": {"r": [0, 0, 2, 3, 2, -6, -12, 8, 2, 0][f]},
    })
    if quick and 1 <= f <= 7:
        duck = [0, 0.3, 0.8, 1.0, 1.0, 1.0, 1.0, 0.7][f]
        pose = merge(pose, _crew(pull=0.3 * (1 - duck), duck=duck))
        if f in (5, 6, 7):   # the slam rears the cart up on its back wheels
            pose = merge(pose, M.body_about((AXLES[0], 0, 0), r=[0, 0, 0, 0, 0, 3, 7, 3][f]))
    else:
        pose = merge(pose, _crew(pull=A_PULL[f]))
        if f == 8:
            pose = merge(pose, {"crew_arm": {"r": 30}})
    if f in (2, 3, 4):
        pose = merge(pose, F.expr("squeeze" if quick else "grit"))
    elif f in (5, 6):
        pose = merge(pose, F.expr("yell" if not quick else "squeeze"))
    return pose


SWING = {"kind": "arc", "joint": "arm", "inner": (PIVOT[0] + ARM * 0.4, 0, PIVOT[2]), "outer": CUP,
         "color": "#E0D5BE", "taper": 0.15, "white": 0.35, "t0": 0.0, "t1": 0.95, "lines": 3}


def _ov():
    return {
        5: [dict(SWING, **{"from": 4})],
        6: [dict(SWING, **{"from": 5, "lines": 2}),
            {"kind": "burst", "joint": "hull", "point": (CROSSBAR[0] + 2.0, 0, CROSSBAR[2] + 2.0), "r0_lu": 7.0,
             "r1_lu": 14.0, "n": 6, "a0": -40.0, "arc": 180.0},
            {"kind": "dust", "ground": (AXLES[1] + 6.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 131, "spread": 1.2},
            {"kind": "dust", "ground": (AXLES[0] - 6.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 132, "spread": 1.0,
             "dir": -1.0}],
    }


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=_ov(), extra={"holdStep": 3, "holdLoop": [3, 4]})


def _attack_b():
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_b", [_attack_pose(f, quick=True) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=_ov(), reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 heavy: the cart takes the blow on its springs a step late and settles slowly (moves.HIT_V2)
    h = M.HIT_V2["heavy"]
    a = h["amt"][k]
    pose = merge(_wheels(-8 * a), _crew(duck=0.5 * max(a, 0)), arm(COCKED, quiver=6 * a), {
        "body": dict(squash(h["q"][k]), x=-4.0 * max(a, 0) + 1.2 * min(a, 0)),
        "hull": {"r": 4 * a, "z": -1.5 * max(a, 0.0) + 0.6 * min(a, 0.0)}, "pennant": {"r": 8 * a},
    })
    if k <= 2:
        pose = merge(pose, F.expr("squeeze", "grit"))
    return pose


# die (item 57 C12, the vehicle table; C10): the cart that drops flat. The blow jolts the rope loose and the arm whips
# up and over on its own, slamming past the crossbar and hanging broken over the front; the cart hops on the recoil,
# its axles give, the four wheels splay out and the bed drops flat onto the ground (the contact, a squash and dust),
# bounces once and settles. The crewman dives flat on his face with his hands over his head. (The Battering Ram tips
# back; the Siege Belfry pitches forward onto its bridge.)
DIE_NAME = "vehicle"
#         struck  whip   over   snap   FLAT   bounce settle lies
D_ARM = [COCKED + 6, 92.0, 34.0, -6.0, -22.0, -16.0, -20.0, -20.0]
D_HULL = [dict(x=-2.0, z=0.0, r=0.0, q=-0.06), dict(x=-1.0, z=4.0, r=-3.0, q=0.05),
          dict(x=0.0, z=5.0, r=-4.0, q=0.03), dict(x=1.0, z=-3.0, r=-2.0, q=0.02),
          dict(x=1.5, z=-17.0, r=1.0, q=-0.16), dict(x=1.5, z=-15.0, r=0.0, q=0.04),
          dict(x=1.5, z=-17.0, r=0.5, q=-0.04), dict(x=1.5, z=-17.0, r=0.5, q=-0.02)]
D_SPLAY = [0.0, 0.0, 10.0, 34.0, 70.0, 64.0, 70.0, 70.0]     # the wheels splaying out (rx)
D_SINK = [0.0, 0.0, 0.0, -3.0, -9.0, -8.0, -9.0, -9.0]      # their hubs come down as they lean over
D_DIVE = [0.25, 0.7, 0.4, 0.75, 1.0, 1.0, 1.0, 1.0]         # 0..1: ducked, then flat on his face


def _die(k):
    b = D_HULL[k]
    dive = D_DIVE[k]
    flat = max(0.0, (dive - 0.5) * 2.0) if k >= 2 else 0.0
    pose = merge(M.body_about((0.0, 0, 20.0), x=b["x"], z=b["z"], r=b["r"], q=b["q"]), arm(D_ARM[k], loaded=k < 2), {
        "pennant": {"r": [6, 16, 12, -10, -18, -8, -12, -12][k]},
    })
    for w in WHEELS:
        near = w.endswith("n") or w[-2] == "n"
        sp = D_SPLAY[k] * (-1.0 if near else 1.0)
        pose[w] = {"rx": sp, "z": D_SINK[k] - b["z"]}
    if k < 2:
        pose = merge(pose, _crew(duck=dive))
    else:
        # the legs hang from the crew's own hip point (chassis joints), so they turn and move with him
        cr = -86 * flat - 30 * (1 - flat)
        cx = 4.0 * flat - 6 * (1 - flat)
        cz = -18.0 * flat - 6.0 * (1 - flat) - b["z"]
        pose = merge(pose, {"crew": {"r": cr, "x": cx, "z": cz},
                            "crew_arm": {"r": 130 * flat + 90 * (1 - flat)}, "crew_head": {"r": 20},
                            "c_l": {"r": cr + 4 * flat + 50 * (1 - flat), "x": cx, "z": cz},
                            "c_r": {"r": cr - 4 * flat + 40 * (1 - flat), "x": cx, "z": cz},
                            "c_l2": {"r": -10 * flat - 50 * (1 - flat)}, "c_r2": {"r": -6 * flat - 60 * (1 - flat)}})
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"))
    elif k < 4:
        pose = merge(pose, F.expr("squeeze", "grit"))
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def _die_clip():
    ov = {4: [M.ground_dust(0.0, size_lu=12.5, seed=115, puffs=4, spread=1.5, soft=True)]}
    path = [dict(r=b["r"], rx=0.0) for b in D_HULL]
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=0.0, path=path,
                      overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], R.WALK_DUR, loop=True, overlays=WALK_DUST),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
