"""Cartoon animation kit v2 (art director plan 2026-09-30, tools T1, T2 and T4).

Units that use this module author their final clips directly (set `NO_RETIME = True` in the
unit module so `retime.py` leaves them alone). Everything here keeps the shipped sheet
contract: the same clip names, the same `durationMs` per clip, the same attack `impactAt`,
the same death FX times and `hideUnitAtMs` as the v3 retimed clips.

What it gives a unit:

  timing        SMALL_MELEE (11 unique frames, 680 ms, impact at 290 ms) and HEAVY_MELEE
                (10 unique frames played in 12 steps, 1230 ms, impact at 570 ms), the hit
                (45/75/60/60/70) and die tables (small 10 frames, heavy 8 unique in 12 steps)
  clip()        a Clip from a list of pose dicts (or a pose function) plus a timing table
  die_meta()    the death FX hand-off, identical to retime.py's (same atMs and offsets)
  about()       body offsets that make a rotation/scale of the `body` joint pivot about a
                point (the body joint sits at the feet; spins look right about the belly)
  walk_v2()     biped walk: contact, DOWN (lowest, squash), passing, UP (highest, stretch),
                a foot lift that reads at 1x, arms swinging against the legs, lagging head
  idle_v2()     an 8-frame breathing loop with a weight shift and one blink frame
  hit_*()       hit variants by mass (light biped, beast)
  die_*()       death styles: D1 fling-and-spin, D3 dizzy sit, D4 legs-up flop (beasts)

Face channels (`face.py`) are merged by the unit on the frames it wants.
"""
import math

import bpy  # noqa: F401 (bpy provides mathutils)
from mathutils import Euler, Matrix, Vector

from .anim import Clip, merge, squash

# -- timing tables (ms per playback step) ------------------------------------------------------
# small melee: read, dip, wind-up, HELD EXTREME, smear, smear/lead-in | IMPACT, overshoot,
# recoil, settle, settle. Pre-impact 290 of 680 ms (impactAt 0.4265, as shipped).
SMALL_MELEE_MS = [30, 45, 50, 110, 35, 20, 120, 60, 50, 70, 90]
SMALL_MELEE_IMPACT = 6
# heavy melee: weight shift, dip, coil, HELD EXTREME, smear, smear | IMPACT, shock,
# follow-through, recover, settle, settle. Pre-impact 570 of 1230 ms (impactAt 0.4634).
HEAVY_MELEE_MS = [70, 90, 100, 200, 60, 50, 150, 90, 110, 100, 100, 110]
HEAVY_MELEE_IMPACT = 6
HIT_MS = [45, 75, 60, 60, 70]
DIE_MS = [45, 60, 70, 60, 50, 60, 70, 90, 90, 100]
DIE_MS_HEAVY = [60, 70, 80, 80, 60, 70, 80, 90, 90, 100, 100, 110]
DIE_SEQ_HEAVY = [0, 1, 1, 2, 3, 4, 4, 5, 5, 6, 6, 7]   # 8 unique poses (atlas budget)
IDLE_MS, IDLE_FRAMES = 115, 8          # 920 ms
IDLE_MS_HEAVY, IDLE_FRAMES_HEAVY = 150, 6   # 900 ms
WALK_MS = [62, 63, 62, 63, 62, 63, 62, 63]   # 500 ms


def die_meta(height_lu, heavy=False):
    """The death hand-off (same numbers as retime._die): poof 40 ms before the last two
    steps, KO stars 40 ms after, the body hidden at the end of the clip."""
    ms = DIE_MS_HEAVY if heavy else DIE_MS
    total = sum(ms)
    handoff = sum(ms[:len(ms) - 2])
    h = height_lu
    return {
        "fx": [
            {"id": "fx.dust_poof", "atMs": handoff - 40, "offsetLu": [0, round(h * 0.36, 1)]},
            {"id": "fx.ko_stars", "atMs": handoff + 40, "offsetLu": [0, round(h * 0.55, 1)],
             "loops": 2, "scalePow": 0.5},
        ],
        "hideUnitAtMs": total,
    }


def clip(name, poses, durations, loop=False, impact=None, smear=None, sequence=None, extra=None,
         overlays=None, reuse=None):
    """A Clip from a list of poses (dicts) or a pose function with len(durations) frames.
    `overlays` = {unique frame: [smear2 spec, ...]}: 2D smears and accents (smear2.py).
    `reuse` = {unique frame: (clip name, frame)}: the frame is that clip's frame (an attack
    variant pointing at A's read or settle frames, ANIM_SPEC P3); it is not rendered again."""
    if callable(poses):
        n = (max(sequence) + 1) if sequence else len(durations)
        fn = poses
    else:
        n = len(poses)
        table = list(poses)
        fn = lambda f: table[f]
    c = Clip(name, n, fn, loop=loop, impact=impact, smear=smear, sequence=sequence,
             durations=durations, extra=extra)
    if overlays:
        c.overlays2 = {k: list(v) for k, v in overlays.items()}
    if reuse:
        c.reuse = dict(reuse)
    return c


def check_variants(clips):
    """ANIM_SPEC 2.2 timing: every attack variant has the attack's durationMs and impactAt
    and the same sum of steps before the impact frame."""
    by = {c.name: c for c in clips}
    a = by.get("attack")
    for name in ("attack_b", "attack_c"):
        v = by.get(name)
        if v is None or a is None:
            continue
        ma, mv = a.meta(), v.meta()
        pre = lambda c: sum(c.durations[:c.sequence.index(c.impact)])
        assert mv["durationMs"] == ma["durationMs"], (name, mv["durationMs"], ma["durationMs"])
        assert mv["impactAt"] == ma["impactAt"], (name, mv["impactAt"], ma["impactAt"])
        assert pre(v) == pre(a), (name, pre(v), pre(a))
    return clips


def check_contract(clips, heavy=False, attack_ms=None, attack_impact_at=None):
    """Asserts the frozen timing: clip totals and the attack impactAt (to 4 decimals)."""
    by = {c.name: c for c in clips}
    want = {"idle": 900 if heavy else 920, "hit": 310, "die": 990 if heavy else 695}
    for k, v in want.items():
        if k in by:
            assert by[k].total_ms() == v, (k, by[k].total_ms(), v)
    a = by.get("attack")
    if a is not None:
        m = a.meta()
        tot = attack_ms or (1230 if heavy else 680)
        imp = attack_impact_at if attack_impact_at is not None else (0.4634 if heavy else 0.4265)
        assert m["durationMs"] == tot, ("attack total", m["durationMs"], tot)
        assert abs(m["impactAt"] - imp) < 1e-9, ("impactAt", m["impactAt"], imp)
    return clips


# -- pivot helper -----------------------------------------------------------------------------
def about(center, r=0.0, rx=0.0, rz=0.0, sx=1.0, sy=1.0, sz=1.0, s=1.0):
    """x, y, z offsets for a joint whose pivot is at the origin of `center`'s space so that
    the rotation (r = side-plane angle, ccw on screen; rx roll; rz yaw) and scale happen
    about `center` (lu, relative to the joint's pivot) instead. rig.apply uses Euler XYZ =
    (rx, -r, rz) and location + R @ S @ p."""
    R = Euler((math.radians(rx), -math.radians(r), math.radians(rz)), "XYZ").to_matrix()
    c = Vector(center)
    S = Matrix.Diagonal((s * sx, s * sy, s * sz))
    d = c - R @ (S @ c)
    return {"x": d.x, "y": d.y, "z": d.z}


def body_about(center, x=0.0, z=0.0, r=0.0, rx=0.0, rz=0.0, q=0.0, s=1.0, extra_y=0.0, q_axis="z"):
    """Body channels: a squash `q` (volume preserving), rotation and translation, all about
    `center` (x, y, z) above the feet. `q_axis="x"` squashes along the body's own x (a body lying on
    its back or front, so the landing squash is vertical on screen)."""
    sq = squash(q) if q else {"sx": 1.0, "sy": 1.0, "sz": 1.0}
    if q and q_axis == "x":
        sq = {"sx": 1.0 + q, "sy": 1.0 - q * 0.9, "sz": 1.0 - q * 0.9}
    off = about(center, r=r, rx=rx, rz=rz, sx=sq["sx"], sy=sq["sy"], sz=sq["sz"], s=s)
    ch = dict(sq)
    ch.update(x=off["x"] + x, y=off["y"] + extra_y, z=off["z"] + z, r=r)
    if rx:
        ch["rx"] = rx
    if rz:
        ch["rz"] = rz
    if s != 1.0:
        ch["s"] = s
    return {"body": ch}


# -- walk v2 ----------------------------------------------------------------------------------
# frame: 0 contact R, 1 DOWN, 2 passing (L foot up), 3 UP, 4 contact L, 5 DOWN, 6 passing (R), 7 UP
WALK_BOB = [-0.25, -1.0, 0.25, 1.0, -0.25, -1.0, 0.25, 1.0]
WALK_SQ = [-0.01, -0.06, 0.0, 0.04, -0.01, -0.06, 0.0, 0.04]


def walk_v2(f, stance, height, *, thigh=34.0, knee=62.0, lift_lu=6.5, bob_pct=0.06, lean=-7.0,
            arm=30.0, fore=18.0, twist=6.0, sway=0.0, arms=("r", "l"), extra=None,
            bow=0.0, heavy_down=1.0):
    """Biped walk, 8 frames. `stance` is the unit's base pose; `extra(ctx)` adds the unit's
    prop and personality motion (ctx: p, lag_p, bob, bob_lag, lift_r, lift_l, f).
    The swing foot lifts `lift_lu` (thigh z plus knee bend) so it reads at game size; the
    arms in `arms` swing opposite the legs; the head lags one frame."""
    p = 2 * math.pi * f / 8
    lag_p = 2 * math.pi * (f - 1) / 8
    # the right foot swings forward during frames 5-7, the left during 1-3
    lift_r = max(0.0, -math.sin(p))
    lift_l = max(0.0, math.sin(p))
    amp = bob_pct * height / 2
    bob = WALK_BOB[f] * amp
    bob_lag = WALK_BOB[(f - 1) % 8] * amp
    down = heavy_down if WALK_BOB[f] < -0.5 else 1.0
    pose = {
        "hips": {"z": bob * down, "r": sway * math.sin(p)},
        "body": squash(WALK_SQ[f] * down),
        "torso": {"r": lean + 1.5 * math.cos(2 * p), "rz": twist * math.sin(p), "rx": sway * 0.5 * math.sin(p)},
        "head": {"r": -lean * 0.5 - 2.5 * bob_lag / max(amp, 1e-3)},
        "thigh_r": {"r": thigh * math.cos(p) + 18 * lift_r, "z": lift_lu * 0.55 * lift_r, "rx": -bow},
        "shin_r": {"r": -knee * lift_r},
        "thigh_l": {"r": -thigh * math.cos(p) + 18 * lift_l, "z": lift_lu * 0.55 * lift_l, "rx": bow},
        "shin_l": {"r": -knee * lift_l},
    }
    if "r" in arms:
        pose["arm_r"] = {"r": -arm * math.cos(lag_p)}
        pose["fore_r"] = {"r": fore * max(0.0, -math.cos(lag_p))}
    if "l" in arms:
        pose["arm_l"] = {"r": arm * math.cos(lag_p)}
        pose["fore_l"] = {"r": fore * max(0.0, math.cos(lag_p))}
    ctx = dict(p=p, lag_p=lag_p, bob=bob, bob_lag=bob_lag, lift_r=lift_r, lift_l=lift_l, f=f, amp=amp)
    return merge(stance, pose, extra(ctx) if extra else {})


# -- idle v2 ----------------------------------------------------------------------------------
def idle_v2(f, stance, frames=IDLE_FRAMES, bob=1.4, chest=0.03, shift=1.2, blink=5, extra=None,
            face_blink=None):
    """A breathing loop: chest in and out, the weight shifting from foot to foot once per
    loop, the head one frame behind, and one blink frame. `extra(ctx)` adds the unit's
    rhythm (ctx: c = breath -1..1, lag, sh = weight shift -1..1, f)."""
    c = math.cos(2 * math.pi * f / frames)          # 1 = exhaled (low), -1 = inhaled
    lag = math.cos(2 * math.pi * (f - 1) / frames)
    sh = math.sin(2 * math.pi * f / frames)
    pose = {
        "hips": {"z": -bob * 0.5 * c, "x": shift * 0.3 * sh},
        "body": squash(-chest * c),
        "torso": {"r": 1.4 * c, "rx": 1.5 * sh},
        "head": {"r": -2.2 * lag, "z": -0.3 * lag},
    }
    out = merge(stance, pose, extra(dict(c=c, lag=lag, sh=sh, f=f)) if extra else {})
    if face_blink and f == blink:
        out = merge(out, face_blink)
    return out


# -- hit variants (2.4) ----------------------------------------------------------------------
HIT_AMT = [0.75, 1.0, 0.45, -0.22, 0.04]   # contact, held recoil, return, overshoot, settle


def hit_light(k, stance, recoil, face_hurt=None, face_back=None):
    """Light biped: the head snaps back, the torso bends, the front foot leaves the ground,
    the eyes squeeze and the hat lifts, then an overshoot forward. `recoil(a)` is the unit's
    pose at full recoil scaled by a (a < 0 is the forward overshoot)."""
    a = HIT_AMT[k]
    q = [-0.10, 0.06, 0.02, -0.03, 0.0][k]
    out = merge(stance, {"body": dict(squash(q), x=-4.5 * max(a, 0) + 1.2 * min(a, 0))}, recoil(a))
    if k <= 1 and face_hurt:
        out = merge(out, face_hurt)
    elif face_back:
        out = merge(out, face_back)
    return out


def hit_beast(k, stance, recoil, face_hurt=None):
    """Beast: a head shake with the ears back and a hop of the hind legs."""
    a = HIT_AMT[k]
    shake = [0.0, 1.0, -0.8, 0.45, 0.0][k]
    out = merge(stance, recoil(a, shake))
    if k <= 1 and face_hurt:
        out = merge(out, face_hurt)
    return out


# -- death styles (2.5) ---------------------------------------------------------------------
# D1 fling and spin (light infantry): struck, launched back and up spinning 1.25 turns, a
# ground hit, a bounce, then a sprawl on the back. (x back, z up, r spin, q squash)
D1_PATH = [
    dict(x=-2.0, z=0.0, r=10.0, q=-0.14),
    dict(x=-5.0, z=9.0, r=70.0, q=0.14),
    dict(x=-8.0, z=16.0, r=190.0, q=0.08),
    dict(x=-11.0, z=12.0, r=320.0, q=0.02),
    dict(x=-13.0, z=0.0, r=435.0, q=-0.22),
    dict(x=-14.0, z=3.5, r=445.0, q=0.08),
    dict(x=-15.0, z=0.0, r=450.0, q=-0.10),
    dict(x=-15.0, z=0.0, r=450.0, q=-0.04),
    dict(x=-15.0, z=0.0, r=450.0, q=-0.08, s=0.96),
    dict(x=-15.0, z=0.0, r=450.0, q=-0.12, s=0.9),
]


def die_d1(k, center_z, lie_z, height):
    """Body channels of the D1 path, step k of 10: the spin pivots about the belly
    (`center_z` above the feet) and the landed body lies with its centre `lie_z` up."""
    b = D1_PATH[k]
    sc = max(0.7, min(1.4, height / 68.0))
    air = b["z"] * sc
    land = 0.0
    if abs(b["r"]) > 380:
        # on the ground: lower the centre from standing height to lying height
        land = -(center_z - lie_z) * min(1.0, (b["r"] - 380) / 55.0)
    return body_about((0, 0, center_z), x=b["x"] * sc, z=air + land, r=b["r"], q=b["q"], s=b.get("s", 1.0))


# D3 dizzy sit: wobbles and spins in place (yaw), then sits down hard.
D3_PATH = [
    dict(x=-2.0, z=0.0, r=8.0, rz=0.0, q=-0.12),
    dict(x=-4.0, z=3.0, r=-6.0, rz=90.0, q=0.08),
    dict(x=-5.0, z=4.0, r=8.0, rz=200.0, q=0.04),
    dict(x=-5.5, z=2.0, r=-8.0, rz=335.0, q=0.0),
    dict(x=-6.0, z=0.0, r=6.0, rz=360.0, q=-0.18),
    dict(x=-6.0, z=0.0, r=-4.0, rz=360.0, q=0.06),
    dict(x=-6.0, z=0.0, r=3.0, rz=360.0, q=-0.06),
    dict(x=-6.0, z=0.0, r=0.0, rz=360.0, q=-0.02),
    dict(x=-6.0, z=0.0, r=0.0, rz=360.0, q=-0.06, s=0.96),
    dict(x=-6.0, z=0.0, r=0.0, rz=360.0, q=-0.10, s=0.9),
]


def die_d3(k, center_z, height):
    b = D3_PATH[k]
    sc = max(0.7, min(1.4, height / 68.0))
    return body_about((0, 0, center_z), x=b["x"] * sc, z=b["z"] * sc, r=b["r"], rz=b["rz"],
                      q=b["q"], s=b.get("s", 1.0))


# D4 legs-up flop (beasts): a stagger, a roll onto the back (rx toward the camera), the legs
# in the air and kicking once. 8 unique heavy poses or 10 small ones.
D4_PATH = [  # x back, z up, r pitch, rx roll, q squash
    dict(x=-2.0, z=0.0, r=4.0, rx=0.0, q=-0.08),
    dict(x=-4.0, z=4.0, r=10.0, rx=-15.0, q=0.06),
    dict(x=-6.0, z=6.0, r=14.0, rx=-70.0, q=0.03),
    dict(x=-7.0, z=3.0, r=10.0, rx=-130.0, q=0.0),
    dict(x=-8.0, z=0.0, r=6.0, rx=-175.0, q=-0.14),
    dict(x=-8.5, z=1.5, r=4.0, rx=-180.0, q=0.05),
    dict(x=-8.5, z=0.0, r=2.0, rx=-180.0, q=-0.06),
    dict(x=-8.5, z=0.0, r=0.0, rx=-180.0, q=-0.02),
    dict(x=-8.5, z=0.0, r=0.0, rx=-180.0, q=-0.05, s=0.97),
    dict(x=-8.5, z=0.0, r=0.0, rx=-180.0, q=-0.08, s=0.92),
]


def die_d4(k, center_z, back_z, height, heavy=False, roll=1.0):
    """Beast flop, step k of 10. Upside down, the body's centre sits `back_z` above the
    ground (half the trunk's depth), so the back rests on the ground. roll scales the roll:
    1 = onto the back, legs toward the viewer on the way; -0.65 = a heavy topple onto the
    side with the back (and its caparison) toward the viewer and the legs up behind."""
    b = D4_PATH[k]
    sc = max(0.8, min(1.6, height / 68.0)) if not heavy else 1.2
    rx = b["rx"] * roll
    amount = abs(b["rx"]) / 180.0
    land = -(center_z - back_z) * amount ** 1.5
    return body_about((0, 0, center_z), x=b["x"] * sc, z=b["z"] * sc + land, r=b["r"], rx=rx,
                      q=b["q"], s=b.get("s", 1.0))


HEAVY_DIE_KEEP = [0, 1, 3, 4, 5, 7, 8, 9]   # D-path steps kept as the 8 unique heavy poses


# -- walk v3 (ANIM_SPEC 2.1, P1): planted feet at ground speed ------------------------------------
# the four key poses of each half cycle: CONTACT, DOWN (lowest, squash), PASSING, UP (highest)
JOG_BOB = [-3.3, -3.9, -0.5, 2.4]          # hips z (lu) per key pose, bounce jog with flight
JOG_TBOB = [-0.8, -2.6, 0.0, 1.0]          # extra torso drop: the upper body bobs more than the legs bend
JOG_SQ = [-0.02, -0.08, 0.0, 0.05]          # torso squash per key pose (0.92 on DOWN, 1.05 on UP)
BRISK_BOB = [-1.6, -3.4, 0.4, 1.6]
BRISK_SQ = [-0.02, -0.07, 0.0, 0.04]


def walk_v3(rig, f, stance, g, *, legs, bob=JOG_BOB, sq=JOG_SQ, tbob=JOG_TBOB, lean=-10.0, twist=7.0,
            nod=3.0, squash_joint="torso", hip="hips", sway=0.0, arms=None, arm=35.0,
            elbow=(60.0, 90.0), extra=None, report=None):
    """Biped walk v3 (G1 bounce jog, G2 brisk walk): frame f of `g.frames` (8: R contact, R DOWN,
    R passing, flight-UP, then the same with L). The hips bob and the torso squashes by key
    pose, the torso leans and twists, the head counter-nods one frame late, `arms` (a dict
    side -> Chain) pump +-`arm` degrees against the legs with the elbows bent `elbow` (deg,
    back and front of the swing), and the legs are solved by IK so the planted foot moves
    backward at exactly the ground speed (`gait.Gait`). `extra(ctx)` adds the unit's carry
    pose and secondary motion (ctx: f, n, p, lag_p, key, bob, bob_lag, amp)."""
    from . import gait as G
    n = g.frames
    q = n // 2
    key = int(round((f % q) * 4 / q)) % 4      # 0 contact, 1 DOWN, 2 passing, 3 UP
    key_lag = int(round(((f - 1) % q) * 4 / q)) % 4
    p = 2 * math.pi * f / n
    lag_p = 2 * math.pi * (f - 1) / n
    amp = (max(bob) - min(bob)) / 2
    b = bob[key]
    b_lag = bob[key_lag]
    pose = {
        hip: {"z": b, "r": sway * math.sin(p)},
        squash_joint: squash(sq[key]),
        "torso": {"r": lean + 1.5 * math.cos(2 * p), "rz": twist * math.sin(p),
                  "z": tbob[key] if tbob else 0.0},
        "head": {"r": -lean * 0.5 - nod * (b_lag / max(amp, 1e-3))},
    }
    if squash_joint != "torso":
        pose["torso"] = dict(pose["torso"])
    if arms:
        # the right arm swings forward while the left leg does (frames 0-3 the right foot is
        # planted and moves back, so the right arm moves forward)
        for side, chain in arms.items():
            s = -1.0 if side == "r" else 1.0
            c = math.cos(lag_p) * s          # +1 = arm forward
            a = -90.0 + arm * c
            bend = elbow[0] + (elbow[1] - elbow[0]) * (0.5 + 0.5 * c)
            pose = merge(pose, chain.pose(a, a + bend))
    ctx = dict(f=f, n=n, p=p, lag_p=lag_p, key=key, bob=b, bob_lag=b_lag, amp=amp)
    out = merge(stance, pose, extra(ctx) if extra else {})
    return G.solve(rig, out, g.targets(f), report=report)


def walk_clip(name, rig, poses_fn, g, gait_name, extra=None):
    """The walk Clip for a Gait: durations from the cycle, gait meta for the pipeline."""
    from . import gait as G
    ex = dict(G.walk_meta(gait_name, g))
    ex.update(extra or {})
    c = clip(name, [poses_fn(f) for f in range(g.frames)], g.durations(), loop=True, extra=ex)
    c.gait = g
    return c


# =============================================================================================
# Motion library v2 (owner item 57; docs/art-round/motion-audit.md, batch 0)
#
# Everything above stays as it was, so a unit that has not been re-rendered keeps its sheet.
# A unit opts into v2 per clip. The timing lives in `timing_tables.json` (shared with
# check_timing.mjs); a clip that uses a table writes `timing` and `tempo` in its sheet meta, and
# the check holds every such clip to its table. The sim never reads idle, hit or die lengths
# (the runtime plays them and lies a dead body for DEATH_LIE_MS after the clip), so those may
# change; an attack keeps its durationMs and impactAt exactly and only moves the beats inside.
#
#   C1  die_d1v2      light death, variants "back" (knocked onto the back) and "crumple" (the
#                     knees buckle, a topple forward): a quarter turn, never more than about 32
#                     degrees a step, on an arc of about 0.4 x the height, a hard contact, a bounce
#   C9  die_d3v2      the support's death without the strobe: "wobble" (30-40 degrees of yaw a
#                     step, back and forth, then the sit) and "slump" (a sit, then a keel over)
#   C2  die_heavy     beasts and mounts: the blow lands a step late, the front knees buckle, a held
#                     kneel, the hinds give, the body drops onto the ground (squash; `ground_dust`),
#                     a slow settle; end poses "belly", "side" and "head"; tables heavy.m/l/xl
#   C3  hit_v2        three hit tables and recoil amounts by mass; the recoil sinks and rocks back,
#                     it never stretches the body up; hit_beast_v2 for quadrupeds
#   C4  idle_v3       two breaths per loop with uneven steps (a held top, a slower exhale), the
#                     weight on the back foot for one breath and the front foot for the next, one
#                     secondary action (`acc`) on the second breath; tables idle.small/medium/large
#   C5  attack_ms     weapon timing families (club, thrust, throw, sling, bow) at the small and heavy
#                     lengths; the impact step and the totals stay where the sim needs them
#   C7  prop_fall     a helmet, hat or weapon leaving the body falls in one ballistic arc from where
#                     it really is and lands; never hangs over the head
#   C8  march_v1      armoured and pike infantry: the jog's stride and contacts, no flight, a low bob that drops
#                     onto the planted foot, a quiet upright torso (`march_gait` turns a jog Gait into it)
#   C11 die_d8v2      a flyer's tumble; its steps match the runtime's fall (`fallFrom` / `contact`, flyer_fall_ms)
#                     tell the runtime when to drop the craft from its altitude
#   C12 die_vehicle   vehicle timing scaled by mass
#   C10 vary()        per-troop variation (tempo, arc height, distance) from the slug, so two troops
#                     on the same path do not die alike side by side
# =============================================================================================
import json as _json
import os as _os
import zlib as _zlib

with open(_os.path.join(_os.path.dirname(__file__), "timing_tables.json"), encoding="utf-8") as _fh:
    TABLES = _json.load(_fh)


def table(kind, name):
    return TABLES[kind][name]


def vary(slug, key, lo, hi):
    """A deterministic value in [lo, hi] for this troop and key (crc32 of the slug), so troops that share a
    path still differ in tempo, height and distance (C10), and a re-render gives the same numbers."""
    u = (_zlib.crc32(f"{slug}:{key}".encode("utf-8")) % 1001) / 1000.0
    return lo + (hi - lo) * u


def tempo_for(slug, kind, name):
    lo, hi = table(kind, name).get("tempo", [1.0, 1.0])
    return round(vary(slug, f"{kind}.{name}", lo, hi), 3)


def timed(kind, name, tempo=1.0):
    """The table's step durations at `tempo` (round half up, as check_timing.mjs does)."""
    t = table(kind, name)
    lo, hi = t.get("tempo", [1.0, 1.0])
    assert lo - 1e-9 <= tempo <= hi + 1e-9, (kind, name, tempo, lo, hi)
    return [int(math.floor(ms * tempo + 0.5)) for ms in t["ms"]]


# The runtime's fall of a dead flyer (motion-runtime C11, `flyerFall` in src/visuals/adapters/atlasCombat.ts): a beat
# in the air of 60 + 0.45 x the height (ms), then a drop of 430 + 2.4 x the height (ms) from the reference altitude of
# 118 lu, the height clamped to 20-220 lu. A fall table's clip matches it: its steps before `fallFrom` fill the beat,
# those up to `contact` the drop (check_timing.mjs mirrors this).
FALL_BEAT = (60.0, 0.45)
FALL_DROP = (430.0, 2.4)


def flyer_fall_ms(height_lu):
    """(fallFromMs, groundAtMs) of the runtime's fall for a flyer this tall, rounded to whole ms."""
    size = _clamp(float(height_lu), 20.0, 220.0)
    beat = FALL_BEAT[0] + FALL_BEAT[1] * size
    drop = max(160.0, FALL_DROP[0] + FALL_DROP[1] * size)
    return int(math.floor(beat + 0.5)), int(math.floor(beat + drop + 0.5))


def _fit(ms, total):
    """Steps scaled to sum to `total`: each rounded, the last takes the remainder."""
    k = total / float(sum(ms))
    out = [int(math.floor(v * k + 0.5)) for v in ms[:-1]]
    return out + [total - sum(out)]


def die_steps(name, tempo=1.0, height_lu=None):
    """A death table's step durations: `timed`, except on a fall table (`fallFrom`), where the steps before the
    fall fill the runtime's beat and those up to the contact its drop (`flyer_fall_ms`); the rest keep `tempo`."""
    ms = timed("die", name, tempo)
    t = table("die", name)
    if "fallFrom" not in t:
        return ms
    assert height_lu is not None, f"{name}: a fall table needs the flyer's height"
    f, c = t["fallFrom"], t["contact"]
    beat, ground = flyer_fall_ms(height_lu)
    return _fit(t["ms"][:f], beat) + _fit(t["ms"][f:c], ground - beat) + ms[c:]


def timing_meta(kind, name, tempo=1.0, **more):
    m = {"timing": f"{kind}.{name}", "tempo": tempo}
    m.update(more)
    return m


def max_turn(path, seq=None, keys=("r", "rx", "rz")):
    """The largest change of any body angle between two consecutive steps (the strobe measure)."""
    steps = [path[i] for i in (seq or range(len(path)))]
    worst = 0.0
    for a, b in zip(steps, steps[1:]):
        for k in keys:
            worst = max(worst, abs(b.get(k, 0.0) - a.get(k, 0.0)))
    return round(worst, 1)


def _clamp(v, lo, hi):
    return max(lo, min(hi, v))


def mass_of(height_lu, heavy=False):
    """The hit table for a body: light up to 80 lu, heavy over 140 lu or anything with the heavy timing."""
    if heavy or height_lu > 140:
        return "heavy"
    return "light" if height_lu <= 80 else "medium"


def size_of(height_lu, heavy=False):
    """The idle table for a body: small up to 90 lu, large over 150 lu (or a heavy beast over 100)."""
    if height_lu > 150 or (heavy and height_lu > 100):
        return "large"
    return "small" if height_lu <= 90 else "medium"


# -- C3: hits by mass ------------------------------------------------------------------------------
HIT_V2 = {   # per step: recoil amount (a < 0 = the overshoot forward), squash (never a stretch)
    "light": dict(amt=[0.9, 1.0, 0.35, -0.18, 0.03], q=[-0.12, -0.05, -0.01, -0.02, 0.0], back=5.5, sink=2.4,
                  gain=1.15, shake=[0.6, 1.0, -0.8, 0.4, 0.0]),
    "medium": dict(amt=[0.75, 1.0, 0.45, -0.22, 0.04], q=[-0.10, -0.04, -0.01, -0.02, 0.0], back=4.5, sink=2.0,
                   gain=1.0, shake=[0.0, 1.0, -0.8, 0.45, 0.0]),
    "heavy": dict(amt=[0.25, 0.75, 1.0, 0.42, 0.08], q=[-0.07, -0.05, -0.03, -0.01, 0.0], back=2.6, sink=1.6,
                  gain=0.65, shake=[0.0, 0.45, 1.0, -0.4, 0.1]),
}


def hit_v2(k, mass, stance, recoil, face_hurt=None, face_back=None, hips="hips"):
    """C3 biped hit, step k of 5: the body is knocked back and its hips sink (the head snaps back, the
    knees give), with a squash on the contact step and no stretch on any step, so the silhouette never
    rises; `recoil(a)` is the unit's pose at full recoil scaled by a (already scaled by mass)."""
    h = HIT_V2[mass]
    a = h["amt"][k]
    body = dict(squash(h["q"][k]), x=-h["back"] * max(a, 0.0) + 1.2 * min(a, 0.0))
    out = merge(stance, {"body": body, hips: {"z": -h["sink"] * max(a, 0.0)}}, recoil(a * h["gain"]))
    if k <= (2 if mass == "heavy" else 1) and face_hurt:
        out = merge(out, face_hurt)
    elif face_back:
        out = merge(out, face_back)
    return out


def hit_beast_v2(k, mass, stance, recoil, face_hurt=None):
    """C3 beast hit: `recoil(a, shake)` as `hit_beast`, on the mass's amounts (a heavy beast takes the blow
    a step late and settles slowly)."""
    h = HIT_V2[mass]
    a = h["amt"][k] * h["gain"]
    out = merge(stance, {"body": squash(h["q"][k])}, recoil(a, h["shake"][k]))
    if k <= (2 if mass == "heavy" else 1) and face_hurt:
        out = merge(out, face_hurt)
    return out


def hit_clip(poses, mass, slug, name="hit"):
    tempo = tempo_for(slug, "hit", mass)
    return clip(name, poses, timed("hit", mass, tempo), extra=timing_meta("hit", mass, tempo))


# -- C1: light deaths -------------------------------------------------------------------------------
# Unique poses (x back in lu at 68 lu, z = air as a share of the height, r side-plane angle, q squash,
# lie = how far the pivot has come down to lying height, s scale). The struck pose plays two steps.
D1_V2 = {
    "back": dict(seq=[0, 0, 1, 2, 3, 4, 5, 6, 6, 7], poses=[
        dict(x=-2.5, z=0.0, r=16.0, q=-0.14),                    # 0 struck: snapped back, squashed, leaning
        dict(x=-8.0, z=0.22, r=44.0, q=0.10),                    # 1 launched (stretch)
        dict(x=-14.0, z=0.40, r=68.0, q=0.03),                   # 2 the top of the arc
        dict(x=-19.0, z=0.19, r=88.0, q=0.02, lie=0.55),         # 3 coming down
        dict(x=-22.0, z=0.0, r=98.0, q=-0.24, lie=1.0),          # 4 CONTACT: a hard squash
        dict(x=-24.0, z=0.07, r=93.0, q=0.07, lie=1.0),          # 5 one bounce
        dict(x=-25.0, z=0.0, r=90.0, q=-0.07, lie=1.0),          # 6 settle
        dict(x=-25.0, z=0.0, r=90.0, q=-0.03, lie=1.0, s=0.98),  # 7 lie
    ], flail=[0.5, 1.0, 0.9, 0.6, 0.15, 0.4, 0.1, 0.0], knees=[0.0] * 8),
    "crumple": dict(seq=[0, 0, 1, 2, 3, 4, 5, 6, 7, 7], poses=[
        dict(x=-2.0, z=0.0, r=12.0, q=-0.12),                    # 0 struck: the head snaps back
        dict(x=-1.0, z=-0.06, r=2.0, q=-0.06),                   # 1 the knees buckle
        dict(x=1.0, z=-0.12, r=-8.0, q=-0.04),                   # 2 on the knees (held)
        dict(x=5.0, z=-0.12, r=-40.0, q=0.0, lie=0.3),           # 3 tipping forward
        dict(x=10.0, z=-0.06, r=-72.0, q=0.02, lie=0.7),         # 4 falling
        dict(x=13.0, z=0.0, r=-94.0, q=-0.22, lie=1.0),          # 5 CONTACT on the front
        dict(x=14.0, z=0.05, r=-87.0, q=0.06, lie=1.0),          # 6 bounce
        dict(x=14.0, z=0.0, r=-90.0, q=-0.04, lie=1.0),          # 7 lie
    ], flail=[0.4, 0.15, 0.1, 0.5, 0.8, 0.2, 0.3, 0.0], knees=[0.0, 0.6, 1.0, 0.7, 0.3, 0.1, 0.0, 0.0]),
    # batch 1 (C10): three more, so no two troops of an age share a death. They turn about the feet ("pivot"), so
    # the body topples like a felled post instead of flying: x is a step's travel, `lie` lifts the lying body onto
    # its own thickness
    "stagger": dict(seq=[0, 0, 1, 2, 3, 4, 5, 6, 6, 7], pivot="feet", poses=[
        dict(x=-2.5, z=0.0, r=12.0, q=-0.12),                    # 0 struck: rocked back on the heels
        dict(x=-7.0, z=0.0, r=16.0, q=0.02),                     # 1 a stumbling step back
        dict(x=-11.0, z=-0.03, r=22.0, q=-0.03),                 # 2 a second, deeper (the knees give)
        dict(x=-12.5, z=0.0, r=40.0, q=0.02),                    # 3 the heels catch: teetering (held)
        dict(x=-12.5, z=0.0, r=66.0, q=0.02, lie=0.2),           # 4 falling flat back
        dict(x=-12.5, z=0.0, r=92.0, q=-0.10, lie=1.0),          # 5 CONTACT: flat on the back (a long body: a small squash)
        dict(x=-12.5, z=0.04, r=87.0, q=0.06, lie=1.0),          # 6 the bounce
        dict(x=-12.5, z=0.0, r=90.0, q=-0.04, lie=1.0),          # 7 lie
    ], flail=[0.5, 0.8, 1.0, 0.7, 0.5, 0.15, 0.3, 0.0], knees=[0.0, 0.5, 0.8, 0.3, 0.1, 0.0, 0.0, 0.0]),
    "timber": dict(seq=[0, 1, 2, 2, 3, 4, 5, 6, 7, 7], pivot="feet", poses=[
        dict(x=-1.5, z=0.0, r=10.0, q=-0.12),                    # 0 struck: the head snaps back
        dict(x=-1.0, z=0.0, r=2.0, q=0.0),                       # 1 stiff: the body has gone rigid
        dict(x=0.0, z=0.0, r=-14.0, q=0.01),                     # 2 teetering forward (held)
        dict(x=0.5, z=0.0, r=-36.0, q=0.02),                     # 3 going over like a felled post
        dict(x=1.0, z=0.0, r=-62.0, q=0.02, lie=0.2),            # 4 falling fast
        dict(x=1.0, z=0.0, r=-92.0, q=-0.10, lie=1.0),           # 5 CONTACT: flat on the face (a small squash)
        dict(x=1.0, z=0.05, r=-86.0, q=0.06, lie=1.0),           # 6 the bounce
        dict(x=1.0, z=0.0, r=-90.0, q=-0.04, lie=1.0),           # 7 lie
    ], flail=[0.4, 0.0, 0.0, 0.1, 0.5, 0.9, 0.4, 0.2], knees=[0.0] * 8),
    "kneel": dict(seq=[0, 1, 2, 2, 3, 4, 5, 6, 7, 7], poses=[
        dict(x=-2.0, z=0.0, r=12.0, q=-0.12),                    # 0 struck
        dict(x=-1.0, z=-0.45, r=4.0, q=-0.05),                   # 1 the knees buckle
        dict(x=0.0, z=-1.3, r=-4.0, q=-0.08),                    # 2 down on the knees (held)
        dict(x=-1.0, z=-1.0, r=8.0, q=-0.02),                    # 3 swaying back
        dict(x=2.0, z=-1.0, r=-24.0, q=0.0),                     # 4 folding forward
        dict(x=4.0, z=-1.6, r=-52.0, q=-0.16),                   # 5 CONTACT: the head and hands on the ground
        dict(x=4.0, z=-1.5, r=-47.0, q=0.04),                    # 6 the bounce
        dict(x=4.0, z=-1.85, r=-50.0, q=-0.03),                  # 7 still, folded over the knees
    ], flail=[0.4, 0.2, 0.1, 0.3, 0.5, 0.2, 0.3, 0.0], knees=[0.0, 0.5, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]),
    # the eager troop's death: the blow catches it mid-stride, it stumbles on forward, the toe catches and it dives
    # flat onto its front with the arms thrown out ahead, sliding on a little after the contact; the only D1 that
    # travels toward the foe
    "trip": dict(seq=[0, 1, 2, 3, 4, 5, 6, 7, 7, 7], poses=[
        dict(x=-1.5, z=0.0, r=10.0, q=-0.12),                    # 0 struck: the head snaps back
        dict(x=3.0, z=0.0, r=-10.0, q=0.02),                     # 1 a stumbling step on forward
        dict(x=7.0, z=0.05, r=-32.0, q=0.0),                     # 2 the toe catches: pitching over
        dict(x=12.0, z=0.13, r=-56.0, q=0.06, lie=0.3),          # 3 the dive (stretch)
        dict(x=16.0, z=0.05, r=-78.0, q=0.02, lie=0.7),          # 4 coming down
        dict(x=19.0, z=0.0, r=-93.0, q=-0.20, lie=1.0),          # 5 CONTACT: a belly flop (squash)
        dict(x=21.5, z=0.05, r=-87.0, q=0.06, lie=1.0),          # 6 the bounce
        dict(x=23.0, z=0.0, r=-90.0, q=-0.03, lie=1.0),          # 7 slid to a stop
    ], flail=[0.4, 0.6, 0.9, 1.0, 0.8, 0.3, 0.5, 0.0], knees=[0.0] * 8),
}


def die_d1v2(k, center_z, lie_z, height, variant="back", lift=0.4, dist=1.0, kneel_lu=None):
    """C1 light death, unique pose k of 8 (play it with D1_V2[variant]["seq"]): body channels about the
    belly (`center_z` above the feet), or about the feet for a variant with `pivot: feet`; the landed body lies
    with its centre `lie_z` up. `lift` is the arc's height as a share of the troop's height (0.32-0.46), `dist`
    scales how far it travels. A drop below the stance (z < 0) is a share of `kneel_lu`, how far the hips fall
    when the troop kneels (its shin length; default 0.16 x the height)."""
    v = D1_V2[variant]
    b = v["poses"][k]
    sc = _clamp(height / 68.0, 0.7, 1.4)
    if b["z"] >= 0:
        air = b["z"] * height * (lift / 0.4)
    else:
        air = b["z"] * (kneel_lu if kneel_lu is not None else 0.16 * height) * (1.0 if variant == "kneel" else 0.75)
    qa = "x" if abs(b["r"]) > 60 else "z"
    if v.get("pivot") == "feet":
        return body_about((0, 0, 0), x=b["x"] * sc * dist, z=air + lie_z * b.get("lie", 0.0), r=b["r"], q=b["q"],
                          s=b.get("s", 1.0), q_axis=qa)
    land = -(center_z - lie_z) * b.get("lie", 0.0)
    if not b.get("lie") and b["q"] and qa == "z" and not v["knees"][k]:
        land -= center_z * (1.0 - squash(b["q"])["sz"])    # a squash on its feet keeps the feet on the ground
    return body_about((0, 0, center_z), x=b["x"] * sc * dist, z=air + land, r=b["r"], q=b["q"], s=b.get("s", 1.0),
                      q_axis=qa)


def d1v2_land_x(variant, center_z, height, dist=1.0):
    """Where the landed body's middle lies (lu from the feet): for the dust poof on the contact step."""
    v = D1_V2[variant]
    k = DIE_SEQS["d1." + variant][table("die", "d1." + variant)["contact"]]
    b = v["poses"][k]
    x = b["x"] * _clamp(height / 68.0, 0.7, 1.4) * dist
    if v.get("pivot") == "feet":
        x -= center_z * math.sin(math.radians(b["r"]))
    return x


def biped_d1v2_limbs(k, variant="back", side=1.0):
    """C1/C10: the limbs of a standard biped (thigh_*, shin_*, arm_*, fore_*, torso, head) through a D1 v2
    death, from its flail and knee curves: each variant moves the limbs its own way (thrown back: flung
    open; crumple and kneel: the knees fold and the arms hang; stagger: the arms windmill, a leg steps back;
    timber: rigid, the arms thrown forward only as it lands). Merge it over the stance; add the props."""
    p = D1_V2[variant]
    f, kn = p["flail"][k], p["knees"][k]
    if variant == "back":
        return {"torso": {"r": 10 * f}, "head": {"r": 14 * f - 6},
                "arm_r": {"r": 80 * f + 30}, "fore_r": {"r": 30 * f}, "arm_l": {"r": 110 * f + 30},
                "fore_l": {"r": 40 * f}, "thigh_r": {"r": 40 * f + 20}, "shin_r": {"r": -30 * f},
                "thigh_l": {"r": -20 * f + 10}, "shin_l": {"r": -20 * f}}
    if variant in ("crumple", "kneel"):
        fold = 1.0 if variant == "kneel" else 0.75
        return {"torso": {"r": -14 * kn * fold + 6 * f}, "head": {"r": 10 * f - 8 * kn},
                "arm_r": {"r": -20 * kn + 50 * f}, "fore_r": {"r": -30 * kn + 20 * f},
                "arm_l": {"r": -10 * kn + 60 * f}, "fore_l": {"r": -25 * kn + 25 * f},
                "thigh_r": {"r": 12 * kn * fold}, "shin_r": {"r": -100 * kn * fold},
                "thigh_l": {"r": 6 * kn * fold}, "shin_l": {"r": -95 * kn * fold}}
    if variant == "stagger":
        return {"torso": {"r": 8 * f}, "head": {"r": 16 * f - 4},
                "arm_r": {"r": 95 * f * side + 10}, "fore_r": {"r": 45 * f},
                "arm_l": {"r": -60 * f + 20}, "fore_l": {"r": 35 * f},
                "thigh_r": {"r": -26 * kn}, "shin_r": {"r": -22 * kn}, "thigh_l": {"r": 18 * kn + 6 * f},
                "shin_l": {"r": -34 * kn}}
    if variant == "trip":
        # the arms windmill as it stumbles, then are thrown out ahead for the dive; one leg steps on, the other
        # trails, and the lower legs kick up off the ground on the bounce
        arm = [12, 30, 60, 80, 88, 92, 86, 92][k]
        return {"torso": {"r": [8, -4, -8, -6, -2, 0, 0, 0][k]}, "head": {"r": [12, -4, 10, 18, 22, 16, 20, 18][k]},
                "arm_r": {"r": arm - 6 * f}, "fore_r": {"r": 20 * f},
                "arm_l": {"r": arm + 10 * f}, "fore_l": {"r": 15 * f},
                "thigh_r": {"r": [0, 26, 8, -8, -12, -6, -10, -8][k]}, "shin_r": {"r": [0, -10, -30, -20, -10, -4, -36, -12][k]},
                "thigh_l": {"r": [0, -16, -32, -24, -16, -8, -14, -10][k]}, "shin_l": {"r": [0, -24, -40, -30, -16, -6, -48, -20][k]}}
    if variant == "timber":
        return {"torso": {"r": -3 * f}, "head": {"r": 6 * f - 3 if k else 12},
                "arm_r": {"r": -70 * f + (14 if k == 0 else 0)}, "fore_r": {"r": -20 * f},
                "arm_l": {"r": -85 * f + (20 if k == 0 else 0)}, "fore_l": {"r": -15 * f},
                "thigh_r": {"r": -4 * f}, "shin_r": {"r": -6 * f}, "thigh_l": {"r": 3 * f}, "shin_l": {"r": -4 * f}}
    raise KeyError(variant)


def d1v2_ctx(k, variant="back"):
    p = D1_V2[variant]
    return {"flail": p["flail"][k], "knees": p["knees"][k], "pose": p["poses"][k]}


# -- C9: the support's death without the strobe ---------------------------------------------------
D3_V2 = {
    "wobble": dict(seq=[0, 0, 1, 2, 3, 4, 5, 6, 7, 7], poses=[
        dict(x=-2.0, z=0.0, r=8.0, rz=0.0, q=-0.12, sit=0.0),     # 0 struck
        dict(x=-3.5, z=0.03, r=-6.0, rz=32.0, q=0.05, sit=0.0),   # 1 wobble away
        dict(x=-4.5, z=0.03, r=7.0, rz=-4.0, q=0.03, sit=0.1),    # 2 wobble back past the front
        dict(x=-5.0, z=0.01, r=-5.0, rz=24.0, q=0.0, sit=0.35),   # 3 a smaller wobble, the knees go
        dict(x=-5.5, z=0.0, r=3.0, rz=6.0, q=-0.04, sit=0.8),     # 4 dropping
        dict(x=-6.0, z=0.0, r=0.0, rz=0.0, q=-0.20, sit=1.0),     # 5 CONTACT: the hard sit
        dict(x=-6.0, z=0.0, r=-3.0, rz=0.0, q=0.06, sit=1.0),     # 6 bounce
        dict(x=-6.0, z=0.0, r=2.0, rz=0.0, q=-0.05, sit=1.0),     # 7 slumped
    ]),
    "slump": dict(seq=[0, 1, 2, 3, 4, 5, 6, 7, 7, 7], poses=[
        dict(x=-2.0, z=0.0, r=8.0, rz=0.0, q=-0.12, sit=0.0),     # 0 struck
        dict(x=-3.0, z=0.0, r=2.0, rz=-8.0, q=-0.04, sit=0.5),    # 1 the knees go
        dict(x=-4.0, z=0.0, r=-2.0, rz=-12.0, q=0.0, sit=0.85),   # 2 sinking
        dict(x=-4.5, z=0.0, r=0.0, rz=-10.0, q=-0.06, sit=1.0),   # 3 dropping onto the seat
        dict(x=-5.0, z=0.0, r=0.0, rz=-6.0, q=-0.20, sit=1.0),    # 4 CONTACT: the sit
        dict(x=-5.0, z=0.0, r=6.0, rz=-4.0, q=0.05, sit=1.0),     # 5 bounce, swaying back
        dict(x=-5.5, z=0.0, r=30.0, rz=-2.0, q=0.0, sit=1.0, lie=0.4),    # 6 keeling over
        dict(x=-6.0, z=0.0, r=64.0, rz=0.0, q=-0.06, sit=1.0, lie=1.0),   # 7 on the back
    ]),
}


def die_d3v2(k, center_z, height, variant="wobble", seat_z=None):
    """C9 support death, unique pose k of 8 (play it with D3_V2[variant]["seq"]). The keel-over of
    "slump" pivots about the seat (`seat_z`, default a third of `center_z`)."""
    b = D3_V2[variant]["poses"][k]
    sc = _clamp(height / 68.0, 0.7, 1.4)
    if b.get("lie"):
        sz = seat_z if seat_z is not None else center_z / 3.0
        return body_about((0, 0, sz), x=b["x"] * sc, z=b["z"] * height - 2.0 * b["lie"], r=b["r"], rz=b["rz"],
                          q=b["q"], s=b.get("s", 1.0))
    z = b["z"] * height
    if b["q"]:
        z -= center_z * (1.0 - squash(b["q"])["sz"])       # a squash keeps the feet (or the seat) on the ground
    return body_about((0, 0, center_z), x=b["x"] * sc, z=z, r=b["r"], rz=b["rz"], q=b["q"], s=b.get("s", 1.0))


def d3v2_ctx(k, variant="wobble"):
    b = D3_V2[variant]["poses"][k]
    return {"sit": b["sit"], "pose": b}


# -- C2: heavy deaths --------------------------------------------------------------------------------
# 8 unique poses in 12 steps; bf / bh = how far the front / hind legs have folded, roll = how far it has
# rolled toward its end pose, head = how far the head has dropped onto the ground, ground = 1 once the
# trunk rests on the ground (the pivot at `lie_z`), z = a share of the height above that.
HEAVY_SEQ = [0, 0, 1, 2, 2, 3, 4, 5, 6, 6, 7, 7]
HEAVY_SEQ7 = [0, 0, 1, 2, 2, 3, 4, 5, 6, 6, 6, 6]   # 7 unique poses (pose 6 is the last): a big body's sheet budget
HEAVY_SEQ6 = [0, 0, 1, 2, 2, 3, 4, 4, 5, 5, 5, 5]   # 6 unique poses (HEAVY_KEEP6 of the 8): the contact held, no rebound
HEAVY_KEEP6 = (0, 1, 2, 3, 4, 6)
HEAVY_V2 = [
    dict(x=-2.0, z=0.0, r=3.0, q=-0.06, bf=0.0, bh=0.0, roll=0.0, head=0.0, ground=0.0),   # 0 struck (held)
    dict(x=-1.0, z=-0.05, r=-7.0, q=-0.03, bf=0.55, bh=0.1, roll=0.0, head=0.0, ground=0.0),  # 1 front knees go
    dict(x=0.5, z=-0.11, r=-12.0, q=-0.02, bf=1.0, bh=0.25, roll=0.0, head=0.1, ground=0.0),  # 2 kneeling (held)
    dict(x=1.5, z=-0.05, r=-5.0, q=0.0, bf=1.0, bh=0.75, roll=0.45, head=0.2, ground=0.6),    # 3 the hinds give
    dict(x=2.0, z=0.0, r=-2.0, q=-0.10, bf=1.0, bh=1.0, roll=0.9, head=0.4, ground=1.0),      # 4 CONTACT
    dict(x=2.0, z=0.01, r=-1.0, q=0.03, bf=1.0, bh=1.0, roll=1.0, head=0.55, ground=1.0),     # 5 rebound
    dict(x=2.0, z=0.0, r=-1.5, q=-0.04, bf=1.0, bh=1.0, roll=1.0, head=1.0, ground=1.0),      # 6 the head drops
    dict(x=2.0, z=0.0, r=-1.0, q=-0.02, bf=1.0, bh=1.0, roll=1.0, head=1.0, ground=1.0),      # 7 lies
]
HEAVY_END = {   # the end pose: rx at roll 1 (negative = the legs toward the viewer) and a pitch offset
    "belly": dict(rx=-10.0, r=0.0),     # collapsed on the belly, legs folded under, chin on the ground
    "side": dict(rx=-42.0, r=1.0),      # tipped onto the side, the legs out toward the viewer (never edge-on)
    "head": dict(rx=-6.0, r=-5.0),      # down on the knees and the chest, the rump last (huge bodies)
}


def die_heavy(k, center, lie_z, height, end="belly", dist=1.0, scale=1.0):
    """C2 heavy death, unique pose k of 8 (play it with HEAVY_SEQ): body channels about `center` (x, y, z
    above the feet); on the ground the pivot sits `lie_z` above it. `scale` is the body joint's rest scale (the
    drop is measured in the body's own space). Returns the body channels; the unit poses its legs, neck and head
    from heavy_ctx(k, end)."""
    b = HEAVY_V2[k]
    e = HEAVY_END[end]
    cz = center[2]
    sc = _clamp(height / 104.0, 0.7, 1.8)
    land = -(cz - lie_z) * scale * b["ground"]
    return body_about(center, x=b["x"] * sc * dist, z=b["z"] * height * (1.0 - b["ground"]) + land
                      + (0.02 * height if k == 5 else 0.0), r=b["r"] + e["r"] * b["roll"],
                      rx=e["rx"] * b["roll"], q=b["q"])


def heavy_ctx(k, end="belly"):
    b = HEAVY_V2[k]
    return {"bf": b["bf"], "bh": b["bh"], "roll": b["roll"], "head": b["head"], "ground": b["ground"], "end": end,
            "contact": k == 4}


def heavy_path(end="belly"):
    e = HEAVY_END[end]
    return [dict(r=b["r"] + e["r"] * b["roll"], rx=e["rx"] * b["roll"]) for b in HEAVY_V2]


# -- C2 / C10: a rider thrown from a falling horse (heavy.m, "unhorsed") ----------------------------------------
# The horse rears at the blow, comes down hard on its forehooves with the knees already giving, drops onto its knees
# with the rump still up (held), then the hinds give and it rolls onto its chest and side (the contact step), so it
# never goes from standing to lying in one step. The rider is placed in WORLD space (`rider_d`, `rider_r`): his arc
# does not inherit the horse's pitch and roll, so he can be thrown back off the saddle while the horse pitches forward.
#              struck rear  buckle KNEEL  FLOP  bounce settle lie
UNHORSED = dict(
    hr=[4.0, 24.0, -6.0, -14.0, -2.0, -3.0, 0.0, 0.0],           # pitch about the hind hooves (+ = nose up)
    rx=[0.0, 0.0, 0.0, 3.0, 14.0, 18.0, 16.0, 18.0],           # the roll onto the side, the back toward the viewer
    x=[-3.0, -4.0, 0.0, 2.0, 1.0, 1.0, 1.0, 1.0],
    z=[0.0, 0.0, 0.0, 0.0, -13.5, -12.0, -14.0, -14.0],
    q=[-0.08, 0.06, 0.02, -0.06, -0.12, 0.04, -0.03, -0.02],
    lf=[(6, -10), (44, -90), (16, -50), (30, -105), (34, -124), (44, -136), (46, -138), (48, -140)],
    lb=[(-4, 0), (-6, 0), (-2, 0), (2, -6), (-36, 90), (-48, 116), (-50, 120), (-50, 120)],
    neck=[10, 18, -6, -18, -36, -42, -48, -50],
    hh=[-6, -8, 6, 10, 14, 12, 16, 16],
    tail=[0, 20, 10, -6, -20, -16, -20, -20],
)


def unhorsed(k, hoof_b, rider_d, rider_r, rider_joint=(-2.0, 0.0, 57.0)):
    """The horse's channels for unhorsed pose k of 8 (play it with HEAVY_SEQ, contact on pose 4), plus the rider
    joint placed so its pivot moves by `rider_d` = (dx, dz) lu from where it stands at rest and turns `rider_r`
    degrees on screen, in world space (the body's pitch, roll and squash are taken back out). `rider_joint` is the
    rider joint's rest position in the body's space."""
    u = UNHORSED
    body = body_about(hoof_b, x=u["x"][k], z=u["z"][k], r=u["hr"][k], rx=u["rx"][k], q=u["q"][k])
    ch = body["body"]
    rot = Euler((math.radians(ch.get("rx", 0.0)), -math.radians(ch["r"]), math.radians(ch.get("rz", 0.0))),
                "XYZ").to_matrix()
    sq = Matrix.Diagonal((ch["sx"], ch["sy"], ch["sz"]))
    pj = Vector(rider_joint)
    loc = Vector((ch["x"], ch["y"], ch["z"]))
    off = (rot @ sq).inverted() @ (pj + Vector((rider_d[0], 0.0, rider_d[1])) - loc) - pj
    e = (rot.inverted() @ Euler((0.0, -math.radians(rider_r), 0.0), "XYZ").to_matrix()).to_euler("XYZ")
    lf, lb = u["lf"][k], u["lb"][k]
    return merge(body, {
        "leg_fr": {"r": lf[0]}, "leg_fr2": {"r": lf[1]},
        "leg_fl": {"r": lf[0] - 6}, "leg_fl2": {"r": lf[1] - 8},
        "leg_br": {"r": lb[0]}, "leg_br2": {"r": lb[1]},
        "leg_bl": {"r": lb[0] - 4}, "leg_bl2": {"r": lb[1] + 6},
        "neck": {"r": u["neck"][k]}, "hhead": {"r": u["hh"][k]}, "tail": {"r": u["tail"][k]},
        "rider": {"x": off.x, "y": off.y, "z": off.z, "r": -math.degrees(e.y), "rx": math.degrees(e.x),
                  "rz": math.degrees(e.z)},
    })


def unhorsed_path():
    """The die_clip path of the unhorsed horse (its pitch and roll per pose)."""
    return [dict(r=UNHORSED["hr"][k], rx=UNHORSED["rx"][k]) for k in range(8)]


# Unhorsed v2 (REV-MOTION batch 2 note, opt-in): HEAVY_SEQ holds the horse's buckle (pose 2) for two steps, and the
# rider, at the top of his arc in that pose, hung still for about 165 ms. Here the held step gets its own frame with
# the horse unchanged and the rider further along the arc; the settle frame (barely apart from the lie) goes, so the
# clip keeps 8 unique frames and the table's contact step (6). Frame k shows the horse's unhorsed pose
# UNHORSED_OF2[k]; `unhorsed_rows2(a)` maps a unit's 8 per-pose rows (rider x, z, turn, arms) onto the new frames.
UNHORSED_SEQ2 = [0, 0, 1, 2, 3, 4, 5, 6, 6, 7, 7, 7]
UNHORSED_OF2 = [0, 1, 2, 2, 3, 4, 5, 7]


def unhorsed_rows2(a, mid=0.5):
    """A unit's 8 per-pose rows for HEAVY_SEQ, re-laid for UNHORSED_SEQ2: frame 3 sits `mid` of the way from the old
    pose 2 to the old pose 3 (the rider keeps moving through the horse's held buckle); the old settle pose drops."""
    m = a[2] + (a[3] - a[2]) * mid
    return [a[0], a[1], a[2], m, a[3], a[4], a[5], a[7]]


def unhorsed2(k, hoof_b, rider_d, rider_r, rider_joint=(-2.0, 0.0, 57.0)):
    """`unhorsed` for frame k of UNHORSED_SEQ2 (the horse's pose UNHORSED_OF2[k]; the rider as given)."""
    return unhorsed(UNHORSED_OF2[k], hoof_b, rider_d, rider_r, rider_joint=rider_joint)


def unhorsed_path2():
    """The die_clip path for UNHORSED_SEQ2."""
    return [dict(r=UNHORSED["hr"][h], rx=UNHORSED["rx"][h]) for h in UNHORSED_OF2]


def ground_dust(x_lu=0.0, size_lu=10.0, seed=1, puffs=5, spread=1.4, soft=False):
    """The ground impact in the art (C2): a dust burst along the ground under the landing body. `soft` (opt-in,
    push 20) draws three or four puffs of different sizes in a heap instead of the row of equal balls."""
    d = {"kind": "dust", "ground": (x_lu, 0.0), "size_lu": size_lu, "puffs": puffs, "seed": seed, "spread": spread}
    if soft:
        d["soft"] = True
    return d


# -- C11 / C12: flyers and vehicles -----------------------------------------------------------------
D8_SEQ = [0, 1, 2, 3, 4, 4, 5, 6, 7, 7, 7, 7]
D8_V2 = [   # r = nose angle (+ up), q squash. The clip carries only the tumble: the runtime holds the craft for a beat,
    # drops it with gravity, then squashes and rocks it on the impact (motion-runtime C11), so no crash squash here
    dict(x=-2.0, z=0.0, r=8.0, q=-0.06),     # 0 the blast jolts the nose up
    dict(x=-3.0, z=0.0, r=-6.0, q=0.03),     # 1 a sputter (the runtime's beat in the air ends with it)
    dict(x=-2.0, z=0.0, r=-24.0, q=0.02),    # 2 the nose goes over: the fall begins
    dict(x=0.0, z=0.0, r=-44.0, q=0.03),     # 3 diving
    dict(x=2.0, z=0.0, r=-60.0, q=0.03),     # 4 diving fast (held two steps)
    dict(x=4.0, z=0.0, r=-30.0, q=0.0),      # 5 on the ground: the hull levels as it hits (the runtime squashes it)
    dict(x=5.0, z=0.0, r=-16.0, q=0.0),      # 6 tips back
    dict(x=5.0, z=0.0, r=-10.0, q=0.0),      # 7 the wreck lies (smoke)
]
VEHICLE_SEQ = [0, 1, 2, 2, 3, 4, 5, 6, 6, 7, 7, 7]
VEHICLE_V2 = [   # z = a share of the height
    dict(x=-2.0, z=0.0, r=4.0, q=-0.10),     # 0 the blast jolt
    dict(x=-3.0, z=0.10, r=9.0, q=0.06),     # 1 the hull hops, nose up
    dict(x=-3.5, z=0.13, r=11.0, q=0.04),    # 2 it hangs (held)
    dict(x=-3.0, z=0.05, r=5.0, q=0.02),     # 3 drops back
    dict(x=-2.5, z=0.0, r=-3.0, q=-0.18),    # 4 CONTACT: a hard squash on the springs
    dict(x=-2.5, z=0.01, r=3.0, q=0.04),     # 5 rocks back
    dict(x=-2.5, z=0.0, r=-2.0, q=-0.05),    # 6 settles with a list
    dict(x=-2.5, z=0.0, r=-1.5, q=-0.03),    # 7 the wreck burns
]


def die_d8v2(k, center_z, height):
    """C11 flyer death, unique pose k of 8 (play it with D8_SEQ on the fall.d8 table)."""
    b = D8_V2[k]
    sc = _clamp(height / 68.0, 0.7, 2.0)
    return body_about((0, 0, center_z), x=b["x"] * sc, z=b["z"] * sc, r=b["r"], q=b["q"])


def die_vehicle(k, center_z, height):
    """C12 vehicle death, unique pose k of 8 (play it with VEHICLE_SEQ on the vehicle table)."""
    b = VEHICLE_V2[k]
    sc = _clamp(height / 68.0, 0.7, 2.0)
    return body_about((0, 0, center_z), x=b["x"] * sc, z=b["z"] * height, r=b["r"], q=b["q"])


# -- the death clip and its hand-off ---------------------------------------------------------------
DIE_SEQS = {"d1.back": D1_V2["back"]["seq"], "d1.crumple": D1_V2["crumple"]["seq"],
            "d1.stagger": D1_V2["stagger"]["seq"], "d1.timber": D1_V2["timber"]["seq"],
            "d1.kneel": D1_V2["kneel"]["seq"], "d1.trip": D1_V2["trip"]["seq"],
            "d3.wobble": D3_V2["wobble"]["seq"], "d3.slump": D3_V2["slump"]["seq"],
            "heavy.m": HEAVY_SEQ, "heavy.l": HEAVY_SEQ, "heavy.xl": HEAVY_SEQ,
            "vehicle": VEHICLE_SEQ, "fall.d8": D8_SEQ}
DIE_PATHS = {"d1.back": D1_V2["back"]["poses"], "d1.crumple": D1_V2["crumple"]["poses"],
             "d1.stagger": D1_V2["stagger"]["poses"], "d1.timber": D1_V2["timber"]["poses"],
             "d1.kneel": D1_V2["kneel"]["poses"], "d1.trip": D1_V2["trip"]["poses"],
             "d3.wobble": D3_V2["wobble"]["poses"], "d3.slump": D3_V2["slump"]["poses"],
             "vehicle": VEHICLE_V2, "fall.d8": D8_V2}


def die_meta_v2(height_lu, name, tempo, land_x_lu=0.0, path=None, stars_lu=None, seq=None, fall_from=None):
    """The death hand-off for a v2 death: the dust poof on the contact step (where the body meets the ground,
    `land_x_lu` along it), the KO stars two steps later over the lying body, the body hidden at the end.
    Also writes the table, the tempo, the contact step and the largest turn between two steps. `fall_from` (opt-in,
    push 21) names the step the body starts to fall on a ground table, written as `fallFromStep` / `fallFromMs` so
    the battle view starts the killing blow's throw there (WP4 deathFallMs) instead of guessing from the 75 ms floor;
    a fall table (C11) writes its own and refuses another."""
    ms = die_steps(name, tempo, height_lu)
    t = table("die", name)
    c = t["contact"]
    at = sum(ms[:c])
    seq = seq or DIE_SEQS[name]
    turn = max_turn(path if path is not None else DIE_PATHS[name], seq)
    assert turn <= t["maxTurnDeg"], (name, turn, t["maxTurnDeg"])
    h = height_lu
    # groundAtMs: when the body meets the ground, which the runtime's landing beat reads (atlasCombat.deathGroundMs)
    m = timing_meta("die", name, tempo, contactStep=c, maxTurnDeg=turn, groundAtMs=at)
    if "fallFrom" in t:
        assert fall_from is None, (name, "a fall table writes its own fallFrom")
        m["fallFromStep"] = t["fallFrom"]
        m["fallFromMs"] = sum(ms[:t["fallFrom"]])
    elif fall_from is not None:
        assert 0 < fall_from <= c, (name, fall_from, c)
        m["fallFromStep"] = fall_from
        m["fallFromMs"] = sum(ms[:fall_from])
    m.update({
        "fx": [
            {"id": "fx.dust_poof", "atMs": at, "offsetLu": [round(land_x_lu, 1), round(h * 0.14, 1)]},
            {"id": "fx.ko_stars", "atMs": sum(ms[:c + 2]) + 40,
             "offsetLu": [round(land_x_lu, 1), round(stars_lu if stars_lu is not None else h * 0.3, 1)],
             "loops": 2, "scalePow": 0.5},
        ],
        "hideUnitAtMs": sum(ms),
    })
    return m


def die_clip(poses, name, slug, height_lu, land_x_lu=0.0, path=None, overlays=None, stars_lu=None, seq=None,
             tempo=None, fall_from=None):
    """The `die` Clip on a v2 table: `poses` are the unique poses, played in the table's sequence (or `seq`, e.g.
    HEAVY_SEQ7 for 7 poses). `tempo` overrides the slug's varied tempo (inside the table's range) where the body
    asks for one end of it, e.g. a light beast on the heavy.m table takes it at the quick end."""
    tempo = tempo if tempo is not None else tempo_for(slug, "die", name)
    seq = list(seq or DIE_SEQS[name])
    assert len(seq) == len(table("die", name)["ms"]) and len(poses) == max(seq) + 1, (name, len(poses), seq)
    return clip("die", poses, die_steps(name, tempo, height_lu), sequence=seq, overlays=overlays,
                extra=die_meta_v2(height_lu, name, tempo, land_x_lu=land_x_lu, path=path, stars_lu=stars_lu,
                                  seq=seq, fall_from=fall_from))


def step_times(name, tempo, seq=None, height_lu=None):
    """Start time (ms) of each unique pose's first step, for props timed against the death (prop_fall)."""
    ms = die_steps(name, tempo, height_lu)
    seq = seq or DIE_SEQS[name]
    out = {}
    t = 0
    for i, f in enumerate(seq):
        out.setdefault(f, (t, ms[i]))
        t += ms[i]
    return out


# -- C7: props that leave the body --------------------------------------------------------------------
def on_body(point, center_z, body):
    """Where a point of the standing body (x, z, lu above the feet) is drawn under side-plane body channels
    `body` (the dict body_about made: rotation r about the pivot plus its offsets)."""
    b = body.get("body", body)
    r = math.radians(b.get("r", 0.0))
    s = b.get("s", 1.0)
    # rig.apply: location + R @ S @ p with Euler (rx, -r, rz); in the side plane x' = cos r x - sin r z
    x, z = point
    sz = b.get("sz", 1.0) * s
    sx = b.get("sx", 1.0) * s
    xr = math.cos(r) * x * sx - math.sin(r) * z * sz
    zr = math.sin(r) * x * sx + math.cos(r) * z * sz
    return (xr + b.get("x", 0.0), zr + b.get("z", 0.0))


def prop_fall(name, tempo, detach, start, v0, floor_z, r0=0.0, spin_dps=420.0, g=1400.0, bounce=0.22,
              lie_every=180.0, lie_at=90.0, seq=None):
    """C7: a prop (helmet, hat, weapon) that leaves the body on unique pose `detach` and falls in one ballistic arc
    to the ground. `start` is where it is drawn on that pose (x, z of the loose copy's joint, lu) and `v0` its
    velocity then (lu/s: the body's own motion plus the fling); gravity `g` brings it down to `floor_z` (its joint's
    height when it lies on the ground), where it hops once (`bounce`) and turns over onto its side (the nearest
    `lie_at + n * lie_every` degrees) as it rolls to a stop. Returns per unique pose (x, z, r) for a hidden
    root-level copy of the prop, None on the poses before it leaves. The arc only rises while it still moves
    away from the body: by the second step after the release it is on its way down (the rule of C7)."""
    times = step_times(name, tempo, seq)
    n = len(times)
    t0, _ = times[detach]
    x0, z0 = start
    vx, vz = v0
    disc = vz * vz + 2 * g * (z0 - floor_z)
    tl = (vz + math.sqrt(max(0.0, disc))) / g          # when it lands
    out = []
    for k in range(n):
        if k < detach:
            out.append(None)
            continue
        tk, dk = times[k]
        t = (tk - t0) / 1000.0 if k == detach else (tk + dk * 0.5 - t0) / 1000.0
        if t <= tl:
            x = x0 + vx * t
            z = z0 + vz * t - 0.5 * g * t * t
            rot = r0 + spin_dps * t
        else:
            after = t - tl
            rl = r0 + spin_dps * tl
            target = lie_at + lie_every * round((rl - lie_at) / lie_every)
            x = x0 + vx * tl + vx * 0.3 * min(after, 0.2)
            vb = abs(vz - g * tl) * bounce
            z = floor_z + max(0.0, vb * after - 0.5 * g * after * after)
            rot = rl + (target - rl) * min(1.0, after / 0.15)
        out.append((round(x, 2), round(z, 2), round(rot, 1)))
    return out


# -- C4: idles by size --------------------------------------------------------------------------------
# 6 unique key poses (the shipped budget); the table's sequence plays them in 9 uneven steps:
#   0 exhaled, centred | 1 halfway, weight on the back foot | 2 inhaled top, back foot (held) | 1 | 0 |
#   3 halfway, weight on the front foot | 4 top, front foot, the secondary action raised | 5 its release
#   (the tap, a quick exhale) | 3
IDLE_V3_KEYS = [  # (breath c: 1 exhaled low, -1 inhaled high; weight sh: -1 back foot, 1 front foot; acc)
    (1.0, 0.0, 0.0), (0.0, -0.75, 0.0), (-1.0, -1.0, 0.0), (0.05, 0.75, 0.0), (-1.0, 1.0, 1.0), (0.6, 0.85, -1.0),
]


def idle_v3(f, stance, bob=1.4, chest=0.03, shift=1.2, lean=1.6, extra=None, face_blink=None, blink=5):
    """C4 idle key pose f of 6: the chest rises and falls, the hips bob, the torso leans onto the front or the
    back foot, the head follows the breath a little behind, and `extra(ctx)` adds the unit's secondary action
    (ctx: c, sh, acc = 1 raised / -1 released / 0, f). Play with idle_clip (6 poses, 9 steps)."""
    c, sh, acc = IDLE_V3_KEYS[f]
    pose = {
        "hips": {"z": -bob * 0.5 * c, "x": shift * 0.3 * sh},
        "body": squash(-chest * c),
        "torso": {"r": 1.2 * c - lean * sh, "rx": 1.2 * sh},
        "head": {"r": -1.6 * c + 0.8 * lean * sh, "z": -0.25 * c},
    }
    out = merge(stance, pose, extra(dict(c=c, sh=sh, acc=acc, f=f, lag=c)) if extra else {})
    if face_blink and f == blink:
        out = merge(out, face_blink)
    return out


def idle_quad_v3(f, bob=1.4, shift=0.8, extra=None, face_blink=None, blink=1):
    """C4 idle key pose f of 6 for a four-legged beast on the Quad rig (trunk, neck, head, leg_*, tail): the
    barrel rises and falls with the breath, the weight rocks from the hinds to the forehand on its own longer
    cycle, the head follows the breath a little behind, the tail swings with the weight. `extra(ctx)` adds the
    beast's secondary action (a snort, an ear flick, a hoof stamp) on the second breath (ctx: c, sh, acc, f)."""
    c, sh, acc = IDLE_V3_KEYS[f]
    pose = {
        "trunk": {"z": -bob * c, "x": shift * sh, "r": 0.6 * c - 0.6 * sh},
        "body": squash(-0.025 * c),
        "neck": {"r": 2.5 * c - 1.0 * sh}, "head": {"r": -3.0 * c + 1.0 * sh},
        "leg_fr": {"r": -1.0 * c - 1.2 * sh}, "leg_fl": {"r": -0.6 * c - 1.2 * sh},
        "leg_br": {"r": 1.0 * c - 1.2 * sh}, "leg_bl": {"r": 0.6 * c - 1.2 * sh},
        "tail": {"r": 8.0 * sh},
    }
    out = merge(pose, extra(dict(c=c, sh=sh, acc=acc, f=f)) if extra else {})
    if face_blink and f == blink:
        out = merge(out, face_blink)
    return out


def ready_quad_v1(f, bob=1.6, rock=1.2, extra=None):
    """C6 ready key pose f of 3 for a beast on the Quad rig: the head lowered at the foe, the weight rocking onto
    the forehand as it settles and back as it rises, the near forehoof pawing the ground on the rise.
    `extra(ctx)` (ctx: down, rock, lift, f) adds the tusks, the horn, the ears or the rider."""
    d, r, w = READY_KEYS[f]
    up = max(0.0, w)
    pose = {
        "trunk": {"z": -bob * d, "x": rock * r, "r": -1.5 * r},
        "body": squash(-0.02 * d),
        "neck": {"r": -8.0 - 3.0 * d}, "head": {"r": -4.0 + 4.0 * w},
        "leg_fr": {"r": -16.0 * up}, "leg_fr2": {"r": 28.0 * up},
        "tail": {"r": 6.0 * r},
    }
    return merge(pose, extra(dict(down=d, rock=r, lift=w, f=f)) if extra else {})


def idle_clip(poses, size, slug, name="idle", overlays=None):
    t = table("idle", size)
    tempo = tempo_for(slug, "idle", size)
    assert len(poses) == max(t["sequence"]) + 1, (len(poses), t["sequence"])
    return clip(name, poses, timed("idle", size, tempo), loop=True, sequence=list(t["sequence"]),
                overlays=overlays, extra=timing_meta("idle", size, tempo))


# -- C6: the ready loop (a melee troop in contact, between swings) ---------------------------------------
READY_KEYS = [  # (down: 1 settled low on the front foot, -1 risen; rock: -1 back, 1 forward; the weapon's lift)
    (1.0, 1.0, -1.0), (0.0, 0.0, 0.0), (-1.0, -0.6, 1.0),
]


def ready_v1(f, guard, bob=1.6, rock=1.2, extra=None):
    """C6 ready key pose f of 3, played 0, 1, 2, 1 (ready_clip): the troop stands in its guard (`guard`, the
    stance with the weight on the front foot and the weapon lowered so it meets the foe's weapon, not its head)
    and bobs on the balls of its feet: it settles low and forward, rises and rocks back, the weapon dips and
    lifts a beat against the body. `extra(ctx)` (ctx: down, rock, lift, f) moves the weapon and the free arm."""
    d, r, w = READY_KEYS[f]
    pose = {
        "hips": {"z": -bob * 0.5 * d, "x": rock * 0.4 * r},
        "body": squash(-0.025 * d),
        "torso": {"r": -1.5 * r - 0.8 * d},
        "head": {"r": 1.2 * r + 0.6 * d},
    }
    return merge(guard, pose, extra(dict(down=d, rock=r, lift=w, f=f)) if extra else {})


def ready_clip(poses, size, slug, overlays=None):
    """The `ready` loop (3 poses, played ping-pong on the ready table by size), which the runtime plays in place
    of the idle while the troop is in melee contact (motion-runtime C6, atlas.ts `READY_CLIP`)."""
    t = table("ready", size)
    tempo = tempo_for(slug, "ready", size)
    assert len(poses) == max(t["sequence"]) + 1, (len(poses), t["sequence"])
    return clip("ready", poses, timed("ready", size, tempo), loop=True, sequence=list(t["sequence"]),
                overlays=overlays, extra=timing_meta("ready", size, tempo))


# -- C8: the march (armoured and pike infantry) --------------------------------------------------------
# The G2 march in place of the G1 jog for troops in armour or carrying a pike or a big shield: the same ground
# speed, cycle, stride length and touchdown frames (so the sim, the runtime's frame lock and the walk check read
# the walk as before), but no flight frame (both feet down around each contact), a lower bob whose lowest point
# lands on the contact (the weight drops onto the planted foot), a lower foot lift, a more upright, quieter torso.
# Opt-in per troop: units that keep `jog_gait` and `walk_v3`'s defaults are unchanged.
MARCH_BOB = [-3.4, -2.8, 0.4, 1.2]          # hips z per key pose: lowest on the contact (the plant), a low top
MARCH_TBOB = [-1.2, -0.8, 0.0, 0.4]         # the torso settles onto the hips on the plant
MARCH_SQ = [-0.05, -0.03, 0.0, 0.015]       # the heavy plant: the squash peaks on the contact frame
MARCH_STANCE = 0.56                          # share of the cycle a foot is planted (> 0.5: no flight)


def march_gait(jog, stance=MARCH_STANCE, lift=0.72, kick=0.4, drag=0.2, toe_off=None, heel_strike=None):
    """C8: the march version of a jog Gait. It keeps `frames`, `cycle_ms`, `speed`, the feet and their touchdown
    phases (so the stride and the contact frames are unchanged) and plants each foot longer (`stance`, no
    flight), lifts it `lift` x as high and kicks the heel back `kick` x as far; `drag` is the trailing toe's
    share of the swing. `toe_off` / `heel_strike` (degrees) override the roll of the back foot onto its toe and the
    front foot's toe-up landing: on short-legged troops in long kit, more roll keeps the two boots apart on the
    double-support frames, where they would otherwise touch at phone scale."""
    import copy
    g = copy.copy(jog)
    g.feet = dict(jog.feet)
    g.stance = stance
    g.travel = g.stride * stance
    g.lift = jog.lift * lift
    g.kick = jog.kick * kick
    g.early_lift = min(jog.early_lift, g.lift * 0.4)
    g.drag = drag if jog.drag > 0 else 0.0
    if toe_off is not None:
        g.toe_off = toe_off
    if heel_strike is not None:
        g.heel_strike = heel_strike
    return g


def march_v1(rig, f, stance, g, *, legs, lean=-4.0, twist=3.0, nod=1.6, extra=None, report=None, bob_scale=1.0,
             **kw):
    """C8 march frame f: `walk_v3` with the march bob, squash and torso settle, a more upright lean, less twist
    and a smaller head nod. `g` is a `march_gait`; `extra(ctx)` carries the shield and the pike (ctx as walk_v3:
    keep their swing small, a few degrees, and let them settle a frame late on the plant via ctx["bob_lag"]).
    `bob_scale` (opt-in, default 1.0) deepens the body bob for a troop whose kit hides it (a big helmet, a shield
    held in front of the torso), so the measured bob still reads as G2."""
    bob = [v * bob_scale for v in MARCH_BOB]
    return walk_v3(rig, f, stance, g, legs=legs, bob=bob, sq=MARCH_SQ, tbob=MARCH_TBOB, lean=lean,
                   twist=twist, nod=nod, extra=extra, report=report, **kw)


# -- C5: weapon timing families -----------------------------------------------------------------------
def attack_ms(family, length="small"):
    """The step durations of a weapon family (club, thrust, throw, sling, bow) at the small (680 ms, impact
    at 290 ms) or heavy (1230 ms, impact at 570 ms) length: the same steps, total and impact step as
    SMALL_MELEE_MS / HEAVY_MELEE_MS, so a clip keeps its durationMs and impactAt."""
    t = table("attack", f"{family}.{length}")
    base = SMALL_MELEE_MS if length == "small" else HEAVY_MELEE_MS
    imp = SMALL_MELEE_IMPACT if length == "small" else HEAVY_MELEE_IMPACT
    ms = list(t["ms"])
    assert len(ms) == len(base) and sum(ms) == sum(base), (family, length, sum(ms), sum(base))
    assert sum(ms[:imp]) == sum(base[:imp]) and t["impact"] == imp, (family, length)
    return ms


def attack_timing(family, length="small", **more):
    return timing_meta("attack", f"{family}.{length}", 1.0, **more)


def check_contract_v2(clips, heavy=False, attack_ms=None, attack_impact_at=None):
    """check_contract for a unit on the v2 tables: idle, hit and die follow their tables (checked here and
    by check_timing.mjs), the attack keeps its frozen length and impact."""
    by = {c.name: c for c in clips}
    for k in ("idle", "hit", "die", "ready"):
        c = by.get(k)
        if c is None:
            continue
        tag = c.extra.get("timing")
        assert tag or k != "ready", "a ready loop follows the ready table"
        if tag:
            kind, name = tag.split(".", 1)
            if kind == "die" and "fallFrom" in table("die", name):
                # a fall table (C11): the steps up to the contact follow the runtime's fall for the flyer's height
                # (die_steps), which the clip's own groundAtMs says; the rest follow the table
                t = table("die", name)
                assert sum(c.durations[:t["contact"]]) == c.extra["groundAtMs"], (k, tag)
                assert c.durations[t["contact"]:] == timed(kind, name, c.extra["tempo"])[t["contact"]:], (k, tag)
                continue
            assert c.durations == timed(kind, name, c.extra["tempo"]), (k, tag)
        else:
            want = {"idle": 900 if heavy else 920, "hit": 310, "die": 990 if heavy else 695}[k]
            assert c.total_ms() == want, (k, c.total_ms(), want)
    a = by.get("attack")
    if a is not None:
        m = a.meta()
        tot = attack_ms or (1230 if heavy else 680)
        imp = attack_impact_at if attack_impact_at is not None else (0.4634 if heavy else 0.4265)
        assert m["durationMs"] == tot, ("attack total", m["durationMs"], tot)
        assert abs(m["impactAt"] - imp) < 1e-9, ("impactAt", m["impactAt"], imp)
    return clips
