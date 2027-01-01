"""Item 57, batches 4 and 5 (MOTION-B45): more death paths for the Rares, Epics and Legendaries (C1, C9, C10).

Batch 1 gave every age's Commons the six D1 v2 variants and the two D3 v2 variants of `moves.py`, one per troop. An
age has 14 to 16 humans, so its Rares, Epics and Legendaries need paths of their own, or two troops of one age would
die alike side by side (ai-tells X-1). This module adds six, additive and opt-in: nothing in `moves.py` changes, so
no sheet changes until its unit asks for one of these.

  d1.blast   caught by a blast: a flinch from the flash, popped up off the feet with the limbs splayed, lands on the
             seat (contact, squash), bounces, keels over onto the back. For troops whose own charge goes off.
  d3.rock    the round body's sit: totters back, sits down hard, rolls back onto the shoulders with the legs in the
             air, rocks forward again and settles reclined on the elbows.
  d1.reel    spun round by the blow: turns to face the viewer (yaw, at most 30 degrees a step), the knees go, a sway,
             then a fall sideways across the screen onto the side, still facing the viewer.
  d1.heap    a vertical collapse: the knees fold, it sinks onto its heels, the hips slide out to one side and the
             body slumps over sideways into a heap; no travel, the lowest end pose.
  d3.sag     slides down onto the seat (a troop that leans on a staff or a great bow), sits with the legs out
             ahead, then folds forward over them until the head hangs above the knees.
  d1.fell    the rigid fall backward: struck, the body locks, teeters back on the heels and goes over stiff like a
             felled post onto the back (timber's mirror), the arms rising ahead as it goes.

A pose: x (lu at 68 lu height, scaled), z (air as a share of the height, or below 0 a share of `kneel_lu`), r (the
side-plane angle, + = back), rx (roll toward the viewer, negative), rz (yaw toward the viewer, positive), q (squash),
lie (how far the pivot has come down to its lying height), sit (the sitting legs), s (scale); `flail` and `knees`
drive the limbs. Each path has 8 unique poses in 10 steps (the shipped budget), its table in timing_tables.json.
"""
import math

from . import face as F
from . import moves as M
from .anim import merge, squash

REEL = 1.0   # the reel's roll direction: +1 falls back, away from the foe (checked on the Herald's renders)

V3 = {
    "d1.blast": dict(pivot="center", seq=[0, 0, 1, 2, 3, 4, 5, 6, 7, 7], poses=[
        dict(x=-1.0, z=-0.25, r=-6.0, q=-0.14),                          # 0 the flash: a flinch, crouched
        dict(x=-5.0, z=0.30, r=10.0, q=0.12),                            # 1 popped up (stretch), splayed
        dict(x=-9.0, z=0.46, r=18.0, q=0.04),                            # 2 the top
        dict(x=-12.0, z=0.20, r=26.0, q=0.02, sit=0.6),                  # 3 coming down, the legs come forward
        dict(x=-14.0, z=0.0, r=30.0, q=-0.22, sit=1.0),                  # 4 CONTACT on the seat
        dict(x=-14.5, z=0.04, r=24.0, q=0.06, sit=1.0),                  # 5 the bounce
        dict(x=-15.0, z=0.03, r=54.0, q=0.0, sit=1.0, lie=0.5),          # 6 keeling over
        dict(x=-15.0, z=0.05, r=78.0, q=-0.05, sit=1.0, lie=1.0),        # 7 on the back
    ], flail=[0.3, 1.0, 0.9, 0.6, 0.2, 0.4, 0.15, 0.0], knees=[0.6, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]),
    "d3.rock": dict(pivot="center", seq=[0, 1, 2, 3, 4, 5, 6, 7, 7, 7], poses=[
        dict(x=-2.0, z=0.0, r=8.0, q=-0.12),                             # 0 struck: the head snaps back
        dict(x=-3.5, z=0.0, r=14.0, q=0.02, sit=0.3),                    # 1 tottering back
        dict(x=-4.5, z=0.0, r=10.0, q=0.0, sit=0.8),                     # 2 dropping
        dict(x=-5.0, z=0.0, r=6.0, q=-0.15, sit=1.0),                    # 3 CONTACT: the hard sit
        dict(x=-5.0, z=0.11, r=36.0, q=0.02, sit=1.0, roll=6.0),          # 4 rolling back, the legs come up
        dict(x=-5.0, z=0.14, r=62.0, q=-0.04, sit=1.0, roll=6.0),         # 5 on the shoulders, legs in the air
        dict(x=-5.0, z=0.10, r=34.0, q=0.02, sit=1.0, roll=6.0),          # 6 rocks forward again
        dict(x=-5.0, z=0.11, r=46.0, q=-0.03, sit=1.0, roll=6.0),         # 7 settled, reclined on the elbows
    ], flail=[0.4, 0.7, 0.5, 0.2, 0.8, 1.0, 0.5, 0.3], knees=[0.0] * 8),
    "d1.reel": dict(pivot="feet", seq=[0, 1, 2, 3, 4, 4, 5, 6, 7, 7], poses=[
        # turned to face the viewer (rz < 0), the fall across the screen is a roll about the body's own forward axis
        # (rx: Euler XYZ rolls before the yaw, so the roll stays in the screen plane)
        dict(x=-1.5, z=0.0, r=10.0, q=-0.12),                                     # 0 struck on the shoulder
        dict(x=-3.5, z=0.0, r=6.0, rz=-30.0, q=0.02),                             # 1 spun round
        dict(x=-5.0, z=-0.3, r=2.0, rz=-58.0, q=0.0),                             # 2 turning on, the knees go
        dict(x=-5.5, z=-0.75, rz=-82.0, r=0.0, q=-0.04),                          # 3 facing the viewer, sinking
        dict(x=-6.0, z=-1.0, r=0.0, rz=-90.0, rx=REEL * 22.0, q=0.0),             # 4 a sway (held two steps)
        dict(x=-6.0, z=-0.6, r=0.0, rz=-90.0, rx=REEL * 52.0, q=0.02, lie=0.4),   # 5 going over sideways
        dict(x=-6.0, z=0.0, r=0.0, rz=-90.0, rx=REEL * 84.0, q=-0.08, lie=1.0),   # 6 CONTACT on the side
        dict(x=-6.0, z=0.0, r=0.0, rz=-90.0, rx=REEL * 87.0, q=-0.03, lie=1.0, s=0.98),  # 7 lies
    ], flail=[0.4, 0.9, 0.7, 0.4, 0.3, 0.5, 0.2, 0.0], knees=[0.0, 0.2, 0.5, 0.8, 1.0, 0.6, 0.2, 0.2]),
    "d1.heap": dict(pivot="center", seq=[0, 1, 2, 2, 3, 4, 5, 6, 7, 7], poses=[
        dict(x=-1.5, z=0.0, r=8.0, q=-0.12),                             # 0 struck
        dict(x=-1.0, z=-0.4, r=2.0, q=-0.06),                            # 1 the knees buckle
        dict(x=0.0, z=-1.0, r=-6.0, q=-0.08),                            # 2 on the knees, sagging (held)
        dict(x=0.5, z=-1.3, r=-10.0, rx=-16.0, q=-0.04),                 # 3 the hips slide out to one side
        dict(x=1.5, z=-1.4, r=-22.0, rx=-34.0, q=-0.02, lie=0.3),        # 4 slumping over
        dict(x=2.5, z=-1.2, r=-36.0, rx=-50.0, q=-0.16, lie=0.7),        # 5 CONTACT: in a heap
        dict(x=2.5, z=-1.15, r=-33.0, rx=-47.0, q=0.04, lie=0.7),        # 6 the bounce
        dict(x=2.5, z=-1.2, r=-35.0, rx=-49.0, q=-0.03, lie=0.7, s=0.98),  # 7 still
    ], flail=[0.4, 0.15, 0.1, 0.2, 0.35, 0.15, 0.2, 0.0], knees=[0.0, 0.6, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]),
    "d3.sag": dict(pivot="center", seq=[0, 1, 2, 3, 4, 5, 6, 7, 7, 7], poses=[
        dict(x=-1.5, z=0.0, r=8.0, q=-0.12),                             # 0 struck
        dict(x=0.5, z=0.0, r=0.0, q=-0.02, sit=0.4),                     # 1 the legs go: sliding down
        dict(x=1.0, z=0.0, r=-4.0, q=0.0, sit=0.8),                      # 2 sliding on down
        dict(x=1.0, z=0.0, r=-6.0, q=-0.20, sit=1.0),                    # 3 CONTACT: on the seat
        dict(x=1.0, z=0.0, r=0.0, q=0.05, sit=1.0),                      # 4 the bounce, sat up
        dict(x=1.0, z=0.0, r=-26.0, q=0.0, sit=1.0, fold=1),             # 5 folding forward
        dict(x=1.0, z=0.0, r=-44.0, q=-0.03, sit=1.0, fold=1),           # 6 the head goes down
        dict(x=1.0, z=0.0, r=-49.0, q=-0.02, sit=1.0, fold=1),           # 7 still, folded over the knees
    ], flail=[0.4, 0.2, 0.1, 0.3, 0.35, 0.2, 0.1, 0.0], knees=[0.0] * 8),
    "d1.fell": dict(pivot="feet", seq=[0, 1, 2, 2, 3, 4, 5, 6, 7, 7], poses=[
        dict(x=-1.5, z=0.0, r=10.0, q=-0.12),                            # 0 struck: the head snaps back
        dict(x=-1.0, z=0.0, r=4.0, q=0.0),                               # 1 locked rigid
        dict(x=-0.5, z=0.0, r=14.0, q=0.01),                             # 2 teetering back on the heels (held)
        dict(x=-0.5, z=0.0, r=34.0, q=0.02),                             # 3 going over
        dict(x=-0.5, z=0.0, r=60.0, q=0.02, lie=0.2),                    # 4 falling fast
        dict(x=-0.5, z=0.0, r=91.0, q=-0.10, lie=1.0),                   # 5 CONTACT: flat on the back
        dict(x=-0.5, z=0.05, r=86.0, q=0.06, lie=1.0),                   # 6 the bounce
        dict(x=-0.5, z=0.0, r=90.0, q=-0.04, lie=1.0),                   # 7 lies
    ], flail=[0.3, 0.0, 0.1, 0.4, 0.8, 1.0, 0.5, 0.3], knees=[0.0] * 8),
}


def seq(name):
    return list(V3[name]["seq"])


def pose(name, k, over=None):
    """Unique pose k of path `name`, with a unit's own per-pose changes `over` ({k: {channel: value}}) laid on top.
    The override is opt-in per troop and never changes the path's timing table (push 20: the Drum Shaman's rock)."""
    b = V3[name]["poses"][k]
    return dict(b, **over[k]) if over and k in over else b


def path(name, over=None):
    """The body angles per unique pose (die_meta_v2's strobe measure)."""
    out = []
    for k in range(len(V3[name]["poses"])):
        p = pose(name, k, over)
        out.append(dict(r=p["r"], rx=p.get("rx", 0.0), rz=p.get("rz", 0.0)))
    return out


def contact_pose(name):
    return V3[name]["seq"][M.table("die", name)["contact"]]


def die_v3(k, name, center_z, lie_z, height, kneel_lu=None, seat_z=None, dist=1.0, lift=1.0, over=None):
    """The body channels of unique pose k. `center_z`: the belly above the feet (the pivot of the "center" paths);
    `lie_z`: the lying body's centre (a lying "feet" path is lifted onto its thickness by it); `seat_z`: the pivot of
    a sitting body that keels over (default a third of `center_z`); `lift` scales the blast's air, `dist` the travel."""
    v = V3[name]
    b = pose(name, k, over)
    sc = M._clamp(height / 68.0, 0.7, 1.4)
    x = b["x"] * sc * dist
    rx, rz = b.get("rx", 0.0), b.get("rz", 0.0)
    if b["z"] >= 0:
        air = b["z"] * height * lift
    else:
        air = b["z"] * (kneel_lu if kneel_lu is not None else 0.16 * height)
    qa = "x" if abs(b["r"]) > 60 else "z"
    if v["pivot"] == "feet":
        if rz:      # the reel: the roll lies the body on its side; no in-plane squash axis swap
            qa = "z"
        return M.body_about((0, 0, 0), x=x, z=air + lie_z * b.get("lie", 0.0), r=b["r"], rx=rx, rz=rz, q=b["q"],
                            s=b.get("s", 1.0), q_axis=qa)
    if b.get("roll") is not None:   # the round body rolls on its back: a ball rolling without slipping
        rr = seat_z if seat_z is not None else 0.55 * center_z
        x -= rr * math.radians(b["r"] - b["roll"]) * 0.8
        return M.body_about((0, 0, rr), x=x, z=air, r=b["r"], rx=rx, rz=rz, q=b["q"], s=b.get("s", 1.0),
                            q_axis="x" if b["r"] > 50 else "z")
    if b.get("sit") and (b.get("lie") or b.get("fold")):
        sz = seat_z if seat_z is not None else center_z / 3.0
        return M.body_about((0, 0, sz), x=x, z=air - 2.0 * b.get("lie", 0.0), r=b["r"], rx=rx, rz=rz, q=b["q"],
                            s=b.get("s", 1.0))
    if b.get("lie"):        # the heap: settling about the belly onto its own thickness
        land = -(center_z - lie_z) * b["lie"] * 0.5
        return M.body_about((0, 0, center_z), x=x, z=air + land, r=b["r"], rx=rx, rz=rz, q=b["q"],
                            s=b.get("s", 1.0))
    z = air
    if b["q"] and not v["knees"][k]:
        z -= center_z * (1.0 - squash(b["q"])["sz"])     # a squash keeps the feet (or the seat) on the ground
    return M.body_about((0, 0, center_z), x=x, z=z, r=b["r"], rx=rx, rz=rz, q=b["q"], s=b.get("s", 1.0))


def land_x(name, center_z, height, dist=1.0, over=None):
    """Where the landed body's middle lies (lu from the feet), for the dust poof on the contact step."""
    v = V3[name]
    b = pose(name, contact_pose(name), over)
    x = b["x"] * M._clamp(height / 68.0, 0.7, 1.4) * dist
    if v["pivot"] == "feet":
        x -= center_z * math.sin(math.radians(b["r"] + REEL * b.get("rx", 0.0) * (1 if b.get("rz") else 0)))
    elif b.get("sit"):
        x -= 0.3 * center_z * math.sin(math.radians(b["r"]))
    return x


def ctx(k, name, over=None):
    v = V3[name]
    b = pose(name, k, over)
    return {"flail": v["flail"][k], "knees": v["knees"][k], "sit": b.get("sit", 0.0), "pose": b}


def limbs(k, name, side=1.0, over=None):
    """The limbs of a standard biped (thigh_*, shin_*, arm_*, fore_*, torso, head, hips) through pose k, each path its
    own way. Merge it over the stance; add the props."""
    v = V3[name]
    b = pose(name, k, over)
    f, kn, sit = v["flail"][k], v["knees"][k], b.get("sit", 0.0)
    seat = {"hips": {"z": -12.0 * sit}, "thigh_r": {"r": 82 * sit}, "shin_r": {"r": -20 * sit},
            "thigh_l": {"r": 80 * sit}, "shin_l": {"r": -16 * sit}}
    if name == "d1.blast":
        # flinched in a crouch, then splayed wide in the air, the arms flung up; on the seat the arms prop behind
        crouch = kn
        return merge(seat, {
            "torso": {"r": -10 * crouch + 8 * f + 16 * sit}, "head": {"r": 10 * f - 6 * crouch - 8 * sit},
            "arm_r": {"r": 110 * f * side + 20 * sit - 20 * crouch}, "fore_r": {"r": 30 * f + 20 * crouch},
            "arm_l": {"r": 130 * f + 30 * sit - 16 * crouch}, "fore_l": {"r": 35 * f + 20 * crouch},
            "thigh_r": {"r": 18 * crouch + 24 * f * (1 - sit)}, "shin_r": {"r": -40 * crouch - 30 * f * (1 - sit)},
            "thigh_l": {"r": 14 * crouch - 18 * f * (1 - sit)}, "shin_l": {"r": -34 * crouch - 26 * f * (1 - sit)}})
    if name == "d3.rock":
        # the round body: the arms windmill as it rolls, the legs ride up with the roll and kick on the rock forward
        roll = max(0.0, b["r"] - 10.0) / 52.0
        return merge(seat, {
            "torso": {"r": 18 * sit}, "head": {"r": -10 * sit + 6 * f},
            "arm_r": {"r": 40 * f + 50 * sit}, "fore_r": {"r": 30 * f},
            "arm_l": {"r": 60 * f + 55 * sit}, "fore_l": {"r": 30 * f},
            "thigh_r": {"r": 10 * roll}, "shin_r": {"r": 18 * roll - 10 * f},
            "thigh_l": {"r": -4 * roll}, "shin_l": {"r": 10 * roll + 8 * f}})
    if name == "d1.reel":
        # the arms trail the spin, then hang as the knees fold; the near arm reaches for the ground on the fall
        return {"torso": {"r": 6 * f - 10 * kn}, "head": {"r": 10 * f - 6 * kn},
                "arm_r": {"r": 70 * f * side - 20 * kn}, "fore_r": {"r": 30 * f - 20 * kn},
                "arm_l": {"r": -50 * f + 40 * (1 - kn) * f}, "fore_l": {"r": 25 * f},
                "thigh_r": {"r": 14 * kn}, "shin_r": {"r": -100 * kn},
                "thigh_l": {"r": 8 * kn}, "shin_l": {"r": -95 * kn}}
    if name == "d1.heap":
        # the knees fold under, the body sinks onto the heels, the arms go limp and fall forward
        return {"torso": {"r": -18 * kn + 6 * f}, "head": {"r": 8 * f - 14 * kn},
                "arm_r": {"r": -30 * kn + 40 * f}, "fore_r": {"r": -35 * kn + 20 * f},
                "arm_l": {"r": -18 * kn + 50 * f}, "fore_l": {"r": -30 * kn + 25 * f},
                "thigh_r": {"r": 14 * kn}, "shin_r": {"r": -118 * kn},
                "thigh_l": {"r": 8 * kn}, "shin_l": {"r": -114 * kn}}
    if name == "d3.sag":
        # the legs stay flat on the ground as the body folds over them (the thighs take back the body's turn)
        fold = -b["r"] if b.get("fold") else 0.0
        return merge(seat, {
            "torso": {"r": 10 * sit - 0.25 * fold}, "head": {"r": -6 * sit - 0.3 * fold},
            "arm_r": {"r": 30 * f + 25 * sit - 0.6 * fold}, "fore_r": {"r": 10 * f - 0.3 * fold},
            "arm_l": {"r": 40 * f + 30 * sit - 0.6 * fold}, "fore_l": {"r": 15 * f - 0.3 * fold},
            "thigh_r": {"r": fold}, "thigh_l": {"r": fold}})
    if name == "d1.fell":
        # rigid, the arms rising ahead as it goes over (reaching out), slapping down on the contact
        return {"torso": {"r": 3 * f}, "head": {"r": -6 * f + (12 if k == 0 else 0)},
                "arm_r": {"r": -60 * f + (14 if k == 0 else 0)}, "fore_r": {"r": -20 * f},
                "arm_l": {"r": -75 * f + (20 if k == 0 else 0)}, "fore_l": {"r": -15 * f},
                "thigh_r": {"r": 4 * f}, "shin_r": {"r": -6 * f}, "thigh_l": {"r": -3 * f}, "shin_l": {"r": -4 * f}}
    raise KeyError(name)


def _death_face(k, contact):
    if k == 0:
        return F.expr("squeeze", "yell")
    if k < contact:
        return merge(F.expr("o"), {"brow": {"z": 1.8}})
    return F.expr("x", "tongue")


def biped(k, name, stance, height, extra=None, center_z=27.0, lie_z=10.0, seat_z=None, kneel_lu=None, dist=1.0,
          lift=1.0, skip=(), side=1.0, face=None, over=None):
    """A biped's pose k on path `name`, with the standard limbs and the kit's faces (as biped_v2.die_d1v2 does for
    the D1 v2 paths); `extra(k, ctx)` adds the props, `skip` the limb joints the unit poses itself, `face(k,
    contact)` the kit's own death faces."""
    lm = {j: val for j, val in limbs(k, name, side, over).items() if j not in skip}
    out = merge(stance, die_v3(k, name, center_z, lie_z, height, kneel_lu=kneel_lu, seat_z=seat_z, dist=dist,
                               lift=lift, over=over), lm, extra(k, ctx(k, name, over)) if extra else {})
    return merge(out, (face or _death_face)(k, contact_pose(name)))


def step_times(name, tempo):
    return M.step_times(name, tempo, seq=seq(name))


def prop_fall(name, tempo, detach, start, v0, floor_z, **kw):
    return M.prop_fall(name, tempo, detach, start, v0, floor_z, seq=seq(name), **kw)


def die_clip(poses, name, slug, height_lu, land_x_lu=0.0, overlays=None, stars_lu=None, tempo=None, over=None,
             fall_from=None):
    """The `die` Clip on one of these paths (8 unique poses, the path's sequence and strobe measure). `fall_from`
    (opt-in) writes the step the body starts to fall (moves.die_meta_v2)."""
    return M.die_clip(poses, name, slug, height_lu, land_x_lu=land_x_lu, path=path(name, over), overlays=overlays,
                      stars_lu=stars_lu, seq=seq(name), tempo=tempo, fall_from=fall_from)
