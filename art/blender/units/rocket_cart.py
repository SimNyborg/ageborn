"""Rocket Cart: Gunpowder Age epic artillery (CONTENT_PLAN 5.4). A rack of 4 rockets (proj.rocket), ~70 lu.

Look (A11 vehicle rig, the Battering Ram's wheels and crew): a low four-wheeled cart with team planked
sides (a cream anchor), dark beams, a tilted iron-framed launching rack on top with four cream-bodied
rockets (dark nose caps, long guide sticks trailing behind), a team pennant on a pole at the back and
a bucket of slow-match. A gunner in a team knitted cap pushes from behind; in the attack he lights
the rack with a smoking linstock.

"A viewer expects the crew to light the rack, the rockets to whoosh out with a big backblast so the cart
rocks, and to push the cart along."

Animation (ANIM_SPEC G6 wheeled, appendix B for artillery: aimed shot, quick shot):
  idle      idle_v3 keys (item 57 C4): the rack creaks a beat behind the gunner's breath; he checks a fuse
            at the rack's foot, then wipes his brow; the pennant sways
  walk      walk v3 (G6): the wheels roll exactly with the ground (as the Mangonel, 56.2 lu/s, card 45
            x 1.25), the hull bumps once per cycle, the gunner's legs drive behind, dust, the pennant whips
  attack    AIMED SALVO: the gunner reaches the linstock to the rack fuse and leans away (the held
            extreme, a hold loop with the fuse fizzing while the wind-up lasts), WHOOSH: all four rockets
            leave in a burst of flame and a big backblast cloud, the cart rocks back on its wheels; then
            he slots in four new rockets
  attack_b  QUICK SALVO: he touches off the fuse and dives aside, hands over his ears; the blast rears
            the cart up on its back wheels
  hit       vehicle, heavy (C3): a bounce a step late, the rack quivers, the gunner ducks
  die       wreck: the rack tips and a rocket fizzes off, a wheel pops off, the gunner is knocked flat
"""
import math

from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import battering_ram as R
from units import gunpowder_w2 as GW

SLUG = "rocket_cart"
GAIT_NAME = "wheeled"
NAME = "Rocket Cart"
HEIGHT_LU = 70
YAW_DEG = -10.0
CANVAS = (380, 260)
FEET = (210, 232)
ANCHORS = {"head": (0, 64), "hitCenter": (0, 34), "muzzle": (26, 52)}
NO_RETIME = True

WOOD, DARK_WOOD, IRON, STEEL, GOLD = R.WOOD, R.DARK_WOOD, R.IRON, R.STEEL, R.GOLD
PARCH, ROPE, SKIN, HOSE, BOOT, HAIR = R.PARCH, R.ROPE, R.SKIN, "#626A74", R.BOOT, R.HAIR
LEATHER = "#6B5647"
STONE = "#8C8A86"
HOSE_FAR = "#4E555D"

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Rocket Cart is the team planked side, the rack with its rockets, the wheels, the pennant
# and the gunner: a team-dark bottom plank and a team-dark seam on the near side and a team-dark rack board (the team
# zones in two tones), a team-dark cap on the gunner. Item 40's fire and smoke come from the bed's front beam, below
# and well ahead of the gunner's head on every frame (W1 lesson 5); more smoke rises from the rack's rear.
# (The wheels and the wood, iron and crew colours come from the Battering Ram's script, units/battering_ram.py.)
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.93
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# the head (Track FACES, item 55 T-R2): the Gunpowder youth (a button nose, big bright eyes, freckles): the rocket
# cart's boy gunner
HEAD_TYPE = H.card("gunpowder", "youth", hair=None, mouth="open", tone="warm")
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, SKIN)   # the complexion on every skin part
MATERIAL_KINDS = {WOOD: "wood", DARK_WOOD: "wood", IRON: "iron", STEEL: "iron", GOLD: "gold", PARCH: "cloth",
                  ROPE: "cloth", SKIN: "skin", HOSE: "cloth", HOSE_FAR: "cloth", BOOT: "leather", HAIR: "fur",
                  LEATHER: "leather", STONE: "stone", "#E4DCC8": "cloth", "#3E3B3A": "iron", "team": "cloth"}

AXLES = (-20.0, 20.0)
PIVOT = (-6.0, 0.0, 34.0)             # the rack's pivot on the cart bed
RACK = 34.0                            # rack length, modelled pointing forward (+x)
TILT = 30.0                            # the rack's aim above the horizon
CREW_X = -50.0
ROCKET = "#E4DCC8"
CAP = "#3E3B3A"
TIPS = [(PIVOT[0] + RACK + 4.0, -6.0 + 4.0 * k, PIVOT[2] + 5.0 + (k % 2) * 5.0) for k in range(4)]
CUP = (PIVOT[0] + RACK + 4.0, 0.0, PIVOT[2] + 6.0)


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
    # pennant pole at the back
    g = Geo().capsule((-26.0, -2.0, 26.0), (-27.0, -2.0, 74.0), 1.2)
    rig.part("hull", g, DARK_WOOD, outline=0.8)
    rig.secondary("pennant", "hull", (-26.8, -2.0, 72.0), (-42.0, -2.0, 68.0), max_deg=16, gain=1.2, rot_gain=0.6)
    pts = [(0.0, 0.0), (-15.0, -1.0), (-11.0, -4.4), (-15.0, -7.8), (0.0, -8.6)]
    g = Geo().slab([(-26.8 + x, 72.5 + z) for x, z in pts], -2.0, 1.2)
    rig.part("pennant", g, team=True, outline=0.8)
    # the slow-match bucket
    g = Geo().lathe([(3.4, 0), (3.8, 6.0), (3.4, 6.4)], (-20.0, -12.0, 26.0), (-20.0, -12.0, 32.4), segs=14)
    rig.part("hull", g, WOOD, outline=0.5)

    # the rack: an iron frame on a trestle, four rockets (cream bodies, dark caps, sticks trailing)
    g = Geo()
    for y in (-9.0, 9.0):
        g.capsule((PIVOT[0] - 2.0, y, 26.0), (PIVOT[0], y, PIVOT[2]), 1.8)
    rig.part("hull", g, WOOD, outline=0.6)
    rig.joint("arm", "hull", PIVOT)
    px, py, pz = PIVOT
    g = Geo()
    for y in (-8.4, 8.4):
        g.capsule((px - 6.0, y, pz + 1.0), (px + RACK, y, pz + 1.0), 1.2)
    for x in (px - 4.0, px + 10.0, px + RACK - 2.0):
        g.capsule((x, -8.4, pz + 1.0), (x, 8.4, pz + 1.0), 1.1)
    rig.part("arm", g, IRON, finish="metal", outline=0.6)
    g = Geo().blob((px + RACK * 0.4, -9.6, pz + 1.0), (RACK * 0.55, 1.0, 2.6), p=3.0)
    look.team_part(rig, "arm", g, outline=0.5)                      # team rack side board (W2: team-dark)
    for k, tip in enumerate(TIPS):
        n = f"r{k}"
        rig.joint(n, "arm", (px, tip[1], tip[2] - 3.0))
        tx, ty, tz = tip
        g = Geo().capsule((tx - 20.0, ty, tz - 3.0), (tx - 4.0, ty, tz - 3.0), 2.5)
        rig.part(n, g, ROCKET, outline=0.6)
        g = Geo().lathe([(2.5, 0), (1.5, 2.6), (0, 4.6)], (tx - 4.0, ty, tz - 3.0), (tx + 0.6, ty, tz - 3.0), segs=10)
        rig.part(n, g, CAP, finish="metal", outline=0.5)
        g = Geo().capsule((tx - 18.0, ty, tz - 4.0), (tx - 36.0, ty, tz - 4.0), 0.5)
        rig.part(n, g, WOOD, outline=0.3)
        g = Geo().lathe([(2.0, -0.5), (2.1, 0), (2.0, 0.5)], (tx - 12.0, ty, tz - 3.0), (tx - 11.9, ty, tz - 3.0), segs=10)
        rig.part(n, g, team=True, outline=0)                        # a team band on each rocket
    rig.track("muzzle", "arm", (TIPS[1][0], 0, TIPS[1][2] - 3.0))
    # the launch blast (flame at the tips, backblast at the rear)
    rig.joint("flash", "arm", (px + RACK, 0, pz + 4.0), hidden=True)
    g = Geo()
    for tip in TIPS:
        g.blob((tip[0] + 5.0, tip[1] - 1.0, tip[2] - 3.0), (6.0, 2.0, 2.6), p=2.0)
    rig.part("flash", g, glow="#FFE3B0", outline=0)
    g = Geo()
    for tip in TIPS:
        g.blob((tip[0] + 3.0, tip[1] - 2.0, tip[2] - 3.0), (3.0, 1.6, 1.6), p=2.0)
    rig.part("flash", g, glow="#FFFFFF", outline=0)
    G.smoke_cloud(rig, "root", (-28.0, -18.0, 46.0), size=1.4)
    rig.track("_foot", "odo", (0, 0, 0))

    # the crewman behind the cart: legs, a leaning team body, a kettle hat
    for side, y in (("l", -2.0), ("r", -8.0)):
        n = f"c_{side}"
        rig.joint(n, "chassis", (CREW_X, y, 23.0))
        rig.joint(n + "2", n, (CREW_X + 1.0, y, 12.5))
        g = Geo().capsule((CREW_X, y, 24.0), (CREW_X + 1.0, y, 12.5), 3.4, 3.0)
        rig.part(n, g, HOSE if side == "r" else HOSE_FAR)
        g = Geo().capsule((CREW_X + 1.0, y, 12.5), (CREW_X + 1.5, y, 3.8), 3.0, 2.7)
        rig.part(n + "2", g, HOSE if side == "r" else HOSE_FAR)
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
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(hx0, hy0, hz0), r=(6.4, 6.0, 6.2), cx=hx0 + 5.2, cz=hz0 + 0.6,
           nose=(hx0 + 6.4, hy0 - 0.4, hz0 - 1.2), eye_dy=(hy0 - 2.6, hy0 + 2.6), eye_r=(2.4, 2.2, 2.8),
           pupil_r=(1.0, 1.55, 1.75), mouth_x=hx0 + 5.6, mouth_dz=-4.2, mouth_w=3.4, capped=True, joint="crew_head",
           brow_hex=HAIR)
    g = Geo().blob((hx0 - 1.0, hy0, hz0 + 3.0), (6.8, 6.6, 5.2), p=2.4)
    g.clip((0, 0, hz0 + 1.6), (0, 0, -1))
    g.blob((hx0 - 6.0, hy0, hz0 + 4.4), (3.0, 3.0, 2.4), p=2.2)
    look.team_part(rig, "crew_head", g)                               # knitted cap (W2: team-dark)
    # the linstock: a forked staff with a glowing match
    g = Geo().capsule((CREW_X + 13.6, -9.0, 26.0), (CREW_X + 13.6, -9.0, 46.0), 0.9)
    rig.part("crew_arm", g, WOOD, outline=0.5)
    g = Geo().sphere((CREW_X + 13.6, -9.4, 46.8), 1.4, cuts=3)
    rig.part("crew_arm", g, glow="#FFE3B0", outline=0)

    # the near side: team planks with a parchment paw, the winch wheel, then the near wheels
    pl = Geo().blob((0.0, -12.6, 30.0), (30.0, 1.6, 6.4), p=3.6)
    pf = F.Face(rig, "hull", [pl])
    rig.part("hull", pl, team=True)
    # W2: a team-dark bottom plank and a team-dark seam between the upper planks (the side in two tones)
    g = KD.band_z((0.0, -12.6, 30.0), (30.0, 1.6, 6.4), 23.4, 26.4, p=3.6, grow=0.25)
    look.team_part(rig, "hull", g)
    GW.team_line(rig, "hull", Geo().blob((0.0, -12.6, 30.0), (30.0, 1.6, 6.4), p=3.6),
                 [(-28.0, 31.6), (28.0, 31.6)], 1.2, tone=look.TEAM_DARK)
    g = G.anchor(pf, Geo(), K.scr(pf, (6.0, -14.0, 30.0)), s=0.9)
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
    H.pin_head(rig, (-42.46, 42.93), joint="crew_head", torso=("hull",))   # the shipped head tracker
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at the gunner's collar, the white hackle on the side of his knitted cap and the crimson sash at his hip as he
    pushes the cart."""
    rig.mark_spot_at("token", "crew", -44.0, 36.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "crew_head", (-47.0, -2.0, 48.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "crew", -48.0, 24.0, 18.0, 10, "sash", team=True, turn=-20, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, a wooden machine with a crewman): never on his face or skin. The
    near side's team planks (twice), the gunner's team coat, a strip from the pennant; two smoke emitters. The first
    sits on the bed's front beam (about 25 lu at rest, at most about 33 lu when the cart rears on its back wheels),
    70 lu ahead of the gunner and below his head on every frame, so DAMAGE's `fireAt` puts the stage-3 fire and the
    ignite flare on the cart (W1 lesson 5); the second, at the rack's rear, is the backblast's smoke above the
    rack."""
    rig.damage_spot_at("planks", "hull", 16.0, 28.0, 6.0, "wood", team=True)
    rig.damage_spot_at("planks_mid", "hull", 2.0, 25.0, 5.0, "wood", team=True)   # the rear is behind the crew
    rig.damage_spot_at("coat", "crew", CREW_X + 2.5, 30.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("pennant", "pennant", -34.0, 69.0, 6.0, "cloth", kind="strip", team=True)
    rig.damage_spot_at("smoke", "hull", 30.0, 25.0, 5.0, "smoke", kind="emit", fill=DARK_WOOD)
    px, py, pz = PIVOT
    rig.damage_spot("smoke_top", "arm", (px - 4.0, 0.0, pz + 6.0), 6.0, "smoke", kind="emit", normal=(0, 0, 1))


# -- poses ---------------------------------------------------------------------------------
WHEELS = ("wheel_bn", "wheel_fn", "wheel_bf", "wheel_ff")


def _wheels(deg):
    return {w: {"r": -deg} for w in WHEELS}


def arm(deg, loaded=True, quiver=0.0):
    pose = {"arm": {"r": deg + quiver}}
    for k in range(4):
        pose[f"r{k}"] = {"hide": not loaded}
    return pose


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
    # item 57 C4 (the idle_v3 keys on the idle.small table; the audit's nit: it was almost still): the rack creaks on
    # its frame a beat behind the gunner's breath; on the first breath he leans in and checks a fuse at the rack's
    # foot (keys 1-2, the rack quivers as he taps it), on the second he steps back and wipes his brow (keys 4-5)
    c, sh, _ = M.IDLE_V3_KEYS[f]
    check = [0.0, 0.7, 1.0, 0.3, 0.0, 0.0][f]
    wipe = [0.0, 0.0, 0.0, 0.0, 1.0, 0.6][f]
    pose = merge(arm(TILT, quiver=-1.0 * c + 2.4 * check * (1 if f == 2 else 0)), _crew(pull=0.1), {
        "hull": dict(squash(-0.014 * c), z=-0.6 * c, r=0.6 * sh), "pennant": {"r": [0, 4, 7, -3, 3, -1][f]},
        "crew": {"r": 16 * check - 2 * c, "x": 3.0 * check - 1.0 * wipe, "z": -0.8 * c},
        "crew_arm": {"r": -50 * check + 70 * wipe}, "crew_head": {"r": 8 * check - 4 * wipe}})
    if f == 2:
        pose = merge(pose, F.expr("blink"))
    if f == 4:
        pose = merge(pose, F.expr("squeeze"))
    return pose


def _walk(f):
    p = 2 * math.pi * f / 8
    bump = -math.cos(p)
    return merge(_wheels(R.WHEEL_STEP * f), _crew(step=p), arm(TILT, quiver=2.0 * math.sin(p - 1.0)), {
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
A_ARM = [TILT, TILT, TILT, TILT, TILT + 0.5, TILT, TILT - 2, TILT + 6, TILT + 2, TILT]
A_PULL = [0.0, 0.4, 0.8, 1.0, 0.95, 0.4, 0.0, 0.0, 0.2, 0.0]
A_HULL = [0.0, 0.0, -0.5, -1.0, -0.8, 0.5, -3.0, 2.5, 0.0, 0.0]
A_Z = [0.0, 0.0, -0.4, -0.8, -0.7, 1.0, 3.0, 0.5, 0.0, 0.0]
A_Q = [0.0, -0.01, -0.03, -0.05, -0.04, 0.04, 0.08, -0.06, 0.0, 0.0]
A_WINCH = [0, 0, 0, 0, 0, 0, 0, 0, 90, 180]


def _attack_pose(f, quick=False):
    loaded = f < 6 or f == 9
    pose = merge(arm(A_ARM[f], loaded=loaded, quiver=0.0), M.body_about((AXLES[0], 0, 0), z=A_Z[f], q=A_Q[f]), {
        "hull": {"r": A_HULL[f]}, "winch": {"r": A_WINCH[f]},
        "flash": {"show": f == 6},
        "smoke": {"show": f in (6, 7, 8), "s": [1, 1, 1, 1, 1, 1, 0.8, 1.05, 1.15, 1][f],
                  "x": [0, 0, 0, 0, 0, 0, 0, -4, -8, 0][f], "z": [0, 0, 0, 0, 0, 0, 0, 3, 7, 0][f]},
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


def _ov():
    return {
        6: [{"kind": "burst", "joint": "arm", "point": (PIVOT[0] + RACK + 6.0, 0, PIVOT[2] + 4.0), "r0_lu": 7.0,
             "r1_lu": 16.0, "n": 7, "a0": -50.0, "arc": 120.0, "color": "#FFF4D6"},
            {"kind": "dust", "ground": (AXLES[0] - 8.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 141, "spread": 1.2,
             "dir": -1.0}],
        4: [{"kind": "burst", "joint": "arm", "point": (PIVOT[0] - 4.0, 0, PIVOT[2] + 3.0), "r0_lu": 2.0,
             "r1_lu": 5.0, "n": 4, "a0": 60.0, "arc": 120.0, "color": "#FFE3B0"}],
    }


def _attack_clip():
    return M.clip("attack", [_attack_pose(f) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=_ov(), extra={"holdStep": 3, "holdLoop": [3, 4]})


def _attack_b():
    reuse = {0: ("attack", 0), 8: ("attack", 8), 9: ("attack", 9)}
    return M.clip("attack_b", [_attack_pose(f, quick=True) for f in range(10)], M.HEAVY_MELEE_MS, impact=6,
                  sequence=ATTACK_SEQ, overlays=_ov(), reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    # item 57 C3 heavy (a vehicle): the cart takes the blow a step late and rocks on its springs, the rack quivers,
    # the gunner ducks
    h = M.HIT_V2["heavy"]
    a = h["amt"][k]
    pose = merge(_wheels(-8 * a), _crew(duck=0.5 * max(a, 0)), arm(TILT, quiver=6 * a), {
        "body": dict(squash(h["q"][k]), x=-4.0 * max(a, 0) + 1.2 * min(a, 0)),
        "hull": {"r": 4 * a, "z": 1.5 * a}, "pennant": {"r": 8 * a},
    })
    if k <= 2:
        pose = merge(pose, F.expr("squeeze", "grit"))
    return pose


D_BODY = [dict(x=-2, z=0, r=2, q=-0.06), dict(x=-4, z=6, r=6, q=0.05), dict(x=-6, z=3, r=9, q=0.02),
          dict(x=-7, z=0, r=10, q=-0.12), dict(x=-7, z=-3, r=11, q=-0.16), dict(x=-7, z=-4, r=11, q=-0.14),
          dict(x=-7, z=-4, r=11, q=-0.15), dict(x=-7, z=-4, r=11, q=-0.18, s=0.95)]
D_WHEEL = [(0, 0, 0), (4, 5, -40), (10, 8, -90), (16, 3, -150), (20, -2, -200), (21, -2, -205),
           (21, -2, -205), (21, -2, -205)]


def _die(k):
    b = D_BODY[k]
    wx, wz, wr = D_WHEEL[k]
    pose = merge(M.body_about((AXLES[0], 0, 0), x=b["x"], z=b["z"], r=b["r"], q=b["q"], s=b.get("s", 1.0)), {
        "hull": {"r": [0, 2, 4, 5, 6, 6, 6, 6][k], "z": [0, 0, -1, -3, -5, -5, -5, -5][k]},
        "arm": {"r": [TILT, 30, 40, 20, 0, -6, -8, -8][k], "z": [0, 0, 2, 0, -6, -10, -10, -10][k]},
        "r0": {"x": [0, 10, 30, 60, 90, 90, 90, 90][k], "z": [0, 6, 16, 30, 46, 46, 46, 46][k], "hide": k >= 4},
        "wheel_fn": {"x": wx, "z": wz, "r": wr},
        "crew": {"r": [6, 20, 45, 70, 82, 84, 84, 84][k], "x": [0, -2, -5, -8, -10, -10, -10, -10][k],
                 "z": [0, 2, 1, -4, -10, -11, -11, -11][k]},
        "c_l": {"r": [10, 30, 50, 70, 80, 80, 80, 80][k], "z": [0, 2, 1, -2, -6, -7, -7, -7][k]},
        "c_r": {"r": [6, 24, 44, 64, 76, 76, 76, 76][k], "z": [0, 2, 1, -2, -6, -7, -7, -7][k]},
    })
    if k == 0:
        pose = merge(pose, F.expr("squeeze", "o"))
    elif k < 3:
        pose = merge(pose, F.expr("o"))
    else:
        pose = merge(pose, F.expr("x", "tongue"))
    return pose


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], R.WALK_DUR, loop=True, overlays=WALK_DUST),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "heavy", SLUG),
        M.clip("die", [_die(k) for k in range(8)], M.DIE_MS_HEAVY, sequence=M.DIE_SEQ_HEAVY,
               extra=M.die_meta(HEIGHT_LU, heavy=True)),
    ]
    return M.check_variants(M.check_contract_v2(cl, heavy=True))
