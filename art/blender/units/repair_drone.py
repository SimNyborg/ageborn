"""Repair Drone: Future Age air support (DESIGN A5.6). Heal beam (fx.heal_beam) to the two
lowest-HP allies; air mech, small. Flyer rig (A11): body, rotors/jets.

Look (A11, Future palette): a friendly round hover drone. A glossy white orb with a team
upper dome, a big dark visor ring with one mint "eye" lens, a mint heal plus on the near side,
two team thruster pods with mint jet flames that pulse, a whip antenna with a magenta tip
(follow-through), and a small two-segment manipulator arm under the belly ending in a white
emitter nozzle with a mint core. Flyers are authored with the origin at their lowest point
(the jet tips); the battle view lifts air units to their flight altitude.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`): the one big lens eye acts
(wide on the charge, ^ happy while healing, > < when hit, X on death).
  idle    item 57 C4: the hover on the idle table's two breaths, a bob and roll, the antenna bobbles
  walk    walk v3 flight (ANIM_SPEC G8): nose down 7 degrees, the jets swept back and pulsing on a
          2-frame beat (0.85-1.3x), the arm and wrench trailing a beat late; the hover bob itself is
          code motion (R8). The odometer runs at the ground speed (70 x 1.25 = 87.5 lu/s)
  attack  WRENCH SPIN AND BEAM: tilts in, reaches the arm out and spins its little wrench (a ring
          smear), charges the emitter (a growing ball, the eye wide, the held extreme), then the
          mint flare (the game draws the heal beam from the per-frame `beam` anchor) with a
          happy eye, retracts and wobbles
  attack_b  DIVE-AND-SPRAY: rises with its nose up, the arm cocked back under the belly and the jets
          flaring forward (the held extreme, a charge ball), then pitches nose down and sweeps the
          nozzle forward through a mint flare
  hit     item 57 C3 (light table): a tilt and a drop, a wobble back up
  die     item 57 C11 (fall.d8): the jets die and the orb tips back as it falls (the runtime drops it), lands
          on its bottom and rolls onto its back, the arm in the air, X eye
"""
import math

from ageborn_art import face as FC
from ageborn_art import kit_future as KF
from ageborn_art import moves as M
from ageborn_art import rigs_future as F
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "repair_drone"
GAIT_NAME = "fly"
NAME = "Repair Drone"
HEIGHT_LU = 54
YAW_DEG = -18.0
CANVAS = (240, 224)
FEET = (104, 178)
ANCHORS = {"head": (0, 52), "hitCenter": (0, 28), "muzzle": (18, 15)}
NO_RETIME = True

# the detail standard (art round W4): the machines' lifts (W3's SHADE_BIG) on the white orb, a darker kit white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.8
LOOK_SHADE = FW.SHADE_BIG
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.5)
SKIN_PALETTE = FW.KIT_WHITE
MATERIAL_KINDS = FW.kinds_future()

C = (0.0, 0.0, 30.0)                 # orb centre
R = (14.5, 13.5, 13.0)
POD_Y = 15.0
SHOULDER = (3.0, -3.0, 18.0)
ELBOW = (3.0, -3.0, 10.0)
WRIST = (3.0, -3.0, 3.0)
BEAM = (WRIST[0], WRIST[1] - 1.0, WRIST[2] - 7.0)


def build(rig):
    rig.joint("body", "root", (0, 0, 0))
    rig.joint("orb", "body", C)
    cx, cy, cz = C

    # thruster pods (far one first) with pulsing jet flames
    for s, y in (("l", POD_Y), ("r", -POD_Y)):
        rig.joint(f"pod_{s}", "orb", (cx - 2.0, y, cz - 4.0))
        g = Geo().capsule((cx - 2.0, y * 0.6, cz - 2.0), (cx - 2.0, y, cz - 4.0), 2.4)
        rig.part(f"pod_{s}", g, F.SUIT, outline=0.8)
        g = Geo().lathe([(0, 5.0), (4.2, 4.6), (5.2, 1.0), (4.6, -3.2), (3.4, -4.4), (0, -4.6)],
                        (cx - 2.0, y, cz - 4.0), (cx - 2.0, y, cz - 3.0), segs=20)
        rig.part(f"pod_{s}", g, team=True)
        g = Geo().lathe([(3.6, 0), (3.8, 1.2), (2.4, 1.6)], (cx - 2.0, y, cz - 9.2), (cx - 2.0, y, cz - 8.0), segs=18)
        rig.part(f"pod_{s}", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
        rig.joint(f"jet_{s}", f"pod_{s}", (cx - 2.0, y, cz - 9.0))
        g = Geo().lathe([(2.8, 0), (2.6, 3.0), (1.6, 7.0), (0, 10.0)], (cx - 2.0, y, cz - 9.0),
                        (cx - 2.0, y, cz - 10.0), segs=14)
        rig.part(f"jet_{s}", g, glow=F.MINT, outline=1.0, outline_hex=F.MINT)
        g = Geo().lathe([(1.4, 0), (1.2, 2.5), (0, 5.0)], (cx - 2.0, y - 0.8, cz - 9.2),
                        (cx - 2.0, y - 0.8, cz - 10.2), segs=12)
        rig.part(f"jet_{s}", g, glow=F.MINT_CORE, outline=0)

    # antenna (behind), follow-through
    rig.secondary("antenna", "orb", (-6.0, 4.0, cz + 11.0), (-11.0, 5.0, cz + 26.0), max_deg=20, gain=1.3)
    g = Geo().capsule((-6.0, 4.0, cz + 11.0), (-10.6, 5.0, cz + 24.5), 0.9)
    rig.part("antenna", g, F.SUIT, outline=0.8)
    g = Geo().sphere((-11.0, 5.0, cz + 25.5), 1.7, cuts=3)
    rig.part("antenna", g, glow=F.MAGENTA, outline=1.0, outline_hex=F.MAGENTA)

    # the orb: white shell, team dome, charcoal belly ring
    g = Geo().blob(C, R, p=2.2)
    rig.part("orb", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().blob((cx, cy, cz + 0.4), (R[0] + 0.5, R[1] + 0.5, R[2] + 0.5), p=2.2)
    g.clip((0, 0, cz + 5.0), (0, 0, -1))
    g.clip((cx + 7.0, 0, cz + 3.0), (1, 0, -0.9))     # leave the brow white over the eye
    rig.part("orb", g, team=True)
    g = Geo().lathe([(R[0] - 1.0, -1.5), (R[0] + 0.8, -0.8), (R[0] + 0.8, 0.8), (R[0] - 1.0, 1.5)],
                    (cx, cy, cz - 6.0), (cx, cy, cz - 5.0), segs=28, squash=(1.0, R[1] / R[0]))
    rig.part("orb", g, F.SUIT, finish="gloss")
    # visor ring with a big mint eye lens
    g = Geo().lathe([(0, 0), (7.4, 0.2), (7.8, 2.6), (6.6, 3.4), (0, 3.4)], (cx + 11.0, -3.5, cz - 0.5),
                    (cx + 14.5, -4.6, cz - 0.5), segs=22)
    rig.part("orb", g, F.VISOR_DARK, finish="gloss", outline_hex=F.SUIT)
    lens = Geo().lathe([(0, 0), (6.6, 0.1), (6.6, 1.2), (0, 1.6)], (cx + 13.6, -4.3, cz - 0.5),
                       (cx + 15.2, -4.9, cz - 0.5), segs=24)
    KF.visor_face(rig, "orb", [lens], (cx + 12.6, cz - 0.3), eye_dx=(0.0,), eye_rx=2.6, eye_rz=3.4,
                  yaw_deg=YAW_DEG)
    rig.part("orb", lens, F.VISOR_DARK, finish="gloss", outline=0)
    # panel lines and a team toolbox under the belly
    KF.rivets(rig, "orb", [(cx - 10.0 + 4.0 * i, -12.4 + 0.6 * abs(i - 1.5), cz + 3.0) for i in range(4)], r=0.8)
    g = Geo().blob((cx - 2.0, 0, cz - 12.4), (6.4, 6.0, 3.0), p=3.4)
    rig.part("orb", g, team=True, outline=0.7)
    g = Geo().blob((cx - 2.0, -6.0, cz - 12.2), (2.4, 0.6, 1.0), p=3.0)
    rig.part("orb", g, F.TRIM, finish="metal", outline=0)
    # a mint heal plus on the near side of the dome (W4: laid on the dome facing the camera, where it reads at 1x;
    # it floated flat over the crown, seen edge-on)
    df = FC.Face(rig, "orb", [Geo().blob((cx, cy, cz + 0.4), (R[0] + 0.5, R[1] + 0.5, R[2] + 0.5), p=2.2)],
                 yaw_deg=YAW_DEG)
    FW.glow_seam(rig, "orb", df, [FW.sc(df, 0.5, 34.6, -13.0), FW.sc(df, 0.5, 41.0, -10.6)], color=F.MINT, w=1.7)
    FW.glow_seam(rig, "orb", df, [FW.sc(df, -3.2, 37.9, -12.4), FW.sc(df, 4.2, 37.9, -11.8)], color=F.MINT, w=1.7)

    # manipulator arm under the belly, emitter nozzle at the wrist
    rig.joint("arm", "orb", SHOULDER)
    rig.joint("fore", "arm", ELBOW)
    rig.joint("tool", "fore", WRIST)
    g = Geo().sphere(SHOULDER, 2.8, cuts=3)
    g.capsule(SHOULDER, ELBOW, 1.6)
    rig.part("arm", g, F.GUNMETAL, finish="metal", outline=0.8)
    g = Geo().sphere(ELBOW, 2.2, cuts=3)
    g.capsule(ELBOW, WRIST, 1.5)
    rig.part("fore", g, F.GUNMETAL, finish="metal", outline=0.8)
    wx, wy, wz = WRIST
    g = Geo().lathe([(2.6, 1.0), (3.0, -1.0), (3.8, -4.0), (4.2, -6.0), (2.8, -6.6)], (wx, wy, wz),
                    (wx, wy, wz - 1.0), segs=16)
    rig.part("tool", g, F.ARMOR, finish="gloss", outline_hex=F.TRIM)
    g = Geo().sphere((wx, wy - 0.8, wz - 6.2), 2.0, cuts=3)
    rig.part("tool", g, glow=F.MINT, outline=0)
    rig.track("beam", "tool", BEAM)
    # a little spinning wrench beside the nozzle
    rig.joint("wrench", "tool", (wx + 3.6, wy - 1.8, wz - 3.0))
    g = Geo().capsule((wx + 3.6, wy - 1.8, wz - 3.0), (wx + 9.6, wy - 1.8, wz - 3.0), 0.9)
    g.blob((wx + 10.6, wy - 1.8, wz - 1.8), (1.6, 1.0, 1.1), p=2.6)
    g.blob((wx + 10.6, wy - 1.8, wz - 4.2), (1.6, 1.0, 1.1), p=2.6)
    rig.part("wrench", g, F.TRIM, finish="metal", outline=0.6)
    # emitter charge and flare
    rig.joint("charge", "tool", BEAM, hidden=True)
    g = Geo().sphere((BEAM[0], BEAM[1] - 1.0, BEAM[2]), 3.2, cuts=4)
    rig.part("charge", g, glow=F.MINT_CORE, outline=1.4, outline_hex=F.MINT)
    rig.joint("flare", "tool", BEAM, hidden=True)
    g = Geo()
    for a in range(0, 360, 45):
        r0, r1 = 3.4, (9.0 if a % 90 == 0 else 6.0)
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        g.capsule((BEAM[0] + r0 * ca, BEAM[1] - 2.0, BEAM[2] + r0 * sa),
                  (BEAM[0] + r1 * ca, BEAM[1] - 2.0, BEAM[2] + r1 * sa), 1.1, 0.4, segs=8, rings=2)
    rig.part("flare", g, glow=F.MINT, outline=0)
    g = Geo().sphere((BEAM[0], BEAM[1] - 2.4, BEAM[2]), 3.6, cuts=4)
    rig.part("flare", g, glow=F.WHITE, outline=0)
    F.sparks(rig, "orb", (cx + 4.0, -8.0, cz + 6.0), color=F.MINT, size=1.3, name="sparks", seed=3)
    # a virtual ground contact that slides back at flight speed, so the walk clip exports a
    # natural speed (70 lu/s, the sim speed) like the walkers do
    rig.joint("odo", "root", (0, 0, 0))
    rig.track("_foot", "odo", (0.0, 0.0, 0.0))
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _orb_pt(phi, z, grow=0.0):
    """The char-space point of the orb's surface (grown by `grow`) at azimuth `phi` (degrees from +X toward the
    camera's -Y) and height z."""
    cx, cy, cz = C
    rz = R[2] + grow
    k = max(0.0, 1.0 - abs((z - cz) / rz) ** 2.2) ** (1 / 2.2)
    a = math.radians(phi)
    return cx + (R[0] + grow) * k * math.cos(a), cy - (R[1] + grow) * k * math.sin(a), z


def _orb_sc(face, phi, z, grow=0.0):
    """The screen position of `_orb_pt` (as Face.hit takes it)."""
    x, y, zz = _orb_pt(phi, z, grow)
    return FW.sc(face, x, zz, y)


def _detail(rig):
    """W4: the detail standard on the orb (char space; decals cast at the unit's yaw): the white band in four plates
    (meridian seams, a seam under the rivets) with chipped edges, the lower bowl's seams, the team dome in plates
    (team-dark meridian grooves and a crown ring), light vents on the charcoal belly ring, team-dark rings round the
    thruster pods and a seam round the toolbox."""
    cx, cy, cz = C
    shell = FC.Face(rig, "orb", [Geo().blob(C, R, p=2.2)], yaw_deg=YAW_DEG)

    def line(phi0, phi1, z0, z1, n=4, grow=0.0):
        return [_orb_sc(shell, phi0 + (phi1 - phi0) * i / (n - 1), z0 + (z1 - z0) * i / (n - 1), grow)
                for i in range(n)]
    # the white band: meridians (the visor sits at about 18 degrees, the near pod at about 100) and a seam
    FW.panel_lines(rig, "orb", shell, [line(48, 48, 34.4, 25.6), line(138, 138, 34.4, 25.6),
                                       line(28, 155, 30.2, 30.2, n=8)], w=0.8)
    FW.wear(rig, "orb", shell, [(*_orb_sc(shell, 56, 33.6), 1.3, 0.6), (*_orb_sc(shell, 128, 26.8), 1.1, 0.5),
                                (*_orb_sc(shell, 80, 26.4), 1.0, 0.5), (*_orb_sc(shell, 150, 33.4), 1.2, 0.6)])
    # the lower bowl under the belly ring: two short meridians and a ring seam
    FW.panel_lines(rig, "orb", shell, [line(60, 60, 23.4, 19.0, n=3), line(132, 132, 23.4, 19.0, n=3),
                                       line(32, 152, 21.0, 21.0, n=8)], w=0.75)
    # the team dome in plates: team-dark meridian grooves and a crown ring
    dome = FC.Face(rig, "orb", [Geo().blob((cx, cy, cz + 0.4), (R[0] + 0.5, R[1] + 0.5, R[2] + 0.5), p=2.2)],
                   yaw_deg=YAW_DEG)

    def dline(phi, z0, z1, n=4):
        return [_orb_sc(dome, phi, z0 + (z1 - z0) * i / (n - 1), 0.5) for i in range(n)]
    FW.folds(rig, "orb", dome, [dline(40, 36.2, 41.6), dline(150, 36.2, 41.6)], w=0.8, team=True)
    FW.band(rig, "orb", (cx, cy, cz + 0.4), (R[0] + 0.5, R[1] + 0.5, R[2] + 0.5), 2.2, cz + 10.2, cz + 10.9, team=True)
    # light vents on the charcoal belly ring
    g = Geo()
    for phi in (36, 54, 72, 126, 144, 162):
        x, y, z = _orb_pt(phi, cz - 5.5, 1.0)
        g.capsule((x, y, z - 0.6), (x, y, z + 0.6), 0.45, segs=6, rings=2)
    rig.part("orb", g, FW.WEAR_ON_SUIT, outline=0, highlight=False)
    # team-dark rings round the thruster pods, a seam round the toolbox
    for s, y in (("l", POD_Y), ("r", -POD_Y)):
        g = Geo().lathe([(0, -0.35), (5.05, -0.3), (5.05, 0.3), (0, 0.35)], (cx - 2.0, y, cz - 3.4),
                        (cx - 2.0, y, cz - 2.4), segs=20)
        FW.team_dark(rig, f"pod_{s}", g)
    FW.band(rig, "orb", (cx - 2.0, 0, cz - 12.4), (6.4, 6.0, 3.0), 3.4, cz - 11.6, cz - 10.9, team=True)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Future vocabulary): the mint light
    stripe on the side of the orb; the hardlight vane on top of the orb as its finial; the hardlight ribbons from
    the back of the orb, streaming behind it as it flies"""
    rig.mark_spot_at("token", "orb", 2.0, 26.0, 8.0, 4, "stripe")
    rig.mark_spot("crest", "orb", (4.0, -2.0, 42.0), 16.0, 7, "vane")
    rig.mark_spot_at("motion", "orb", -13.0, 33.0, 18.0, 10, "hardlight", team=True, turn=-60)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, flyer): the team dome, the white band, the near thruster pod, and smoke
    from the near jet once it is hurt (fire: only vehicles burn)."""
    rig.damage_spot_at("dome", "orb", -10.0, 37.5, 5.5, "metal", team=True)
    rig.damage_spot_at("band", "orb", -4.0, 27.6, 5.0, "metal", fill=FW.ARMOR)
    rig.damage_spot_at("pod", "pod_r", -7.0, 22.0, 5.0, "metal", team=True)
    rig.damage_spot("jet", "pod_r", (C[0] - 2.0, -POD_Y, C[2] - 9.0), 4.0, "smoke", kind="emit", normal=(0, 0, -1))


# -- poses -----------------------------------------------------------------------------------
REST = {"arm": {"r": 30}, "fore": {"r": 40}, "tool": {"r": 20}}   # tool tucked forward


def jets(f, k=1.0, sweep=0.0):
    s = [1.0, 0.82, 1.12, 0.9, 1.06, 0.86][f % 6] * k
    return {"jet_r": {"sz": s, "r": sweep}, "jet_l": {"sz": [0.9, 1.1, 0.84, 1.05, 0.88, 1.12][f % 6] * k, "r": sweep}}


def _idle(f):
    # item 57 C4: the hover on the idle table's two uneven "breaths" (moves.IDLE_V3_KEYS): the orb sinks and rises,
    # rolling toward the weight key, the arm and wrench trailing a beat late; on the second breath the antenna
    # bobbles and the eye blinks
    c, sh, acc = M.IDLE_V3_KEYS[f]
    lag = M.IDLE_V3_KEYS[f - 1][0]
    pose = merge(REST, jets(f, 1.0 - 0.08 * c), {
        "body": {"z": -2.4 * c},
        "orb": {"r": 3.0 * lag, "rx": 2.0 * sh},
        "arm": {"r": -6.0 * lag}, "fore": {"r": -5.0 * lag}, "wrench": {"r": 10.0 * lag},
        "antenna": {"r": 12.0 * acc},
    })
    if f == 4:
        pose = merge(pose, KF.glyph("g_blink"))
    return pose


SPEED = 87.5            # ground speed 70 x 1.25: the odometer stride 2 x 21.9 lu per 500 ms
PULSE = [1.3, 0.85, 1.22, 0.9, 1.3, 0.85, 1.22, 0.9]


def _walk(f):
    p = 2 * math.pi * f / 8
    odo, _, _ = F.walker_cycle(f, 8, SPEED * 0.25, 0.0)
    k = PULSE[f]
    return merge(REST, {
        "jet_r": {"sz": 1.15 * k, "r": 24.0}, "jet_l": {"sz": 1.15 * PULSE[(f + 1) % 8], "r": 24.0},
        "odo": {"x": odo},
        "body": {"z": 1.2 * math.sin(p)},
        "orb": {"r": -7.0 + 1.5 * math.cos(p), "rx": 3.0 * math.sin(p)},
        "arm": {"r": 16 + 6 * math.sin(p - 0.8)}, "fore": {"r": 10 + 6 * math.sin(p - 1.2)},
        "tool": {"r": 14 + 4 * math.sin(p - 1.6)},
        "wrench": {"r": 12 * math.sin(p - 1.6)},
    })


# attack: 832 ms, the beam starts at 291 ms (impactAt 0.3498, as shipped)
ATTACK_MS = [50, 60, 60, 121, 140, 100, 90, 110, 101]
ATTACK_IMPACT = 4
#        tilt  reach spin  HOLD  FLARE hold  retract wobble settle
ORB_R = [-6, -10, -12, -14, -2, -5, -8, 3, 0]
ARM = [45, 72, 78, 80, 84, 80, 60, 40, 30]
FORE = [38, 22, 14, 10, 6, 8, 25, 36, 40]
TOOL = [18, 8, 4, 2, 0, 2, 10, 18, 20]
WR = [0, 60, 200, 320, 360, 360, 360, 370, 360]
BZ = [0.5, 1.0, 1.2, 0.8, 2.4, 1.6, 0.6, -0.8, 0.0]
BX = [0.5, 1.5, 2.0, 2.5, -2.5, -1.5, -0.5, 0.4, 0.0]
BQ = [0.0, -0.04, -0.05, -0.08, 0.10, 0.03, 0.0, -0.03, 0.0]
EYES = ["eyes", "eyes", "g_wide", "g_wide", "g_happy", "g_happy", "eyes", "g_blink", "eyes"]


def _attack_pose(f):
    pose = merge(jets(f, [1, 1.1, 1.15, 1.25, 1.35, 1.2, 1.05, 1.0, 1.0][f]), {
        "body": dict(squash(BQ[f]), z=BZ[f], x=BX[f]),
        "orb": {"r": ORB_R[f]},
        "arm": {"r": ARM[f]}, "fore": {"r": FORE[f]}, "tool": {"r": TOOL[f]},
        "wrench": {"r": WR[f]},
        "charge": {"show": f in (2, 3), "s": [0, 0, 0.6, 1.2, 0, 0, 0, 0, 0][f] or 0.01},
        "flare": {"show": f in (4, 5), "s": 1.2 if f == 4 else 0.85},
    })
    return merge(pose, KF.glyph(EYES[f]))


def _attack_clip():
    spin = {"kind": "arc", "joint": "wrench", "inner": (3.0 + 3.6 + 2.0, -3.0 - 1.8, 3.0 - 3.0),
            "outer": (3.0 + 10.6, -3.0 - 1.8, 3.0 - 3.0), "color": F.TRIM, "white": 0.35, "taper": 0.2,
            "band": 0.45, "lines": 1}
    ov = {
        2: [dict(spin, **{"from": 1})],
        3: [dict(spin, **{"from": 2}),
            {"kind": "rings", "joint": "tool", "point": BEAM, "radii_lu": (5.5, 8.5), "a0": -150.0, "a1": 150.0,
             "color": F.MINT_CORE}],
        4: [{"kind": "burst", "joint": "tool", "point": BEAM, "r0_lu": 7.0, "r1_lu": 12.0, "n": 8,
             "a0": 0.0, "arc": 360.0, "color": F.MINT_CORE}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov)


# -- attack B: dive-and-spray (A's 832 ms, the beam at 291 ms) -----------------------------------
# steps: rise 50, cock 60, charge 60, HOLD 121 (nose up, the arm cocked back under the belly, the jets
# flaring forward, a charge ball) | FLARE 140 (nose down, the nozzle swept forward), hold 100,
# retract 90, A wobble 110, A settle 101
#        rise cock  chg  HOLD FLARE hold retract
B_ORB = [6, 10, 13, 15, -16, -12, -6]
B_ARM = [20, 0, -20, -30, 50, 46, 36]
B_FORE = [50, 64, 76, 80, 12, 16, 30]
B_TOOL = [24, 30, 36, 40, -6, 0, 14]
B_BZ = [1.5, 3.5, 5.0, 5.5, -2.5, -1.5, -0.5]
B_BX = [-0.5, -1.5, -2.5, -3.0, 3.5, 2.5, 1.0]
B_BQ = [0.0, 0.03, 0.05, 0.07, -0.10, 0.03, 0.0]
B_JET = [1.1, 1.2, 1.3, 1.4, 1.35, 1.2, 1.05]
B_SWEEP = [0, -8, -14, -18, 20, 14, 6]
B_WR = [20, 60, 120, 180, 360, 360, 360]
B_EYES = ["eyes", "g_wide", "g_wide", "g_wide", "g_happy", "g_happy", "eyes"]


def _b_pose(i):
    if i in (7, 8):
        return _attack_pose(i)
    k = i
    j = jets(k, B_JET[k], B_SWEEP[k])
    pose = merge(j, {
        "body": dict(squash(B_BQ[k]), z=B_BZ[k], x=B_BX[k]),
        "orb": {"r": B_ORB[k]},
        "arm": {"r": B_ARM[k]}, "fore": {"r": B_FORE[k]}, "tool": {"r": B_TOOL[k]},
        "wrench": {"r": B_WR[k]},
        "charge": {"show": k in (2, 3), "s": 0.7 if k == 2 else 1.3},
        "flare": {"show": k in (4, 5), "s": 1.3 if k == 4 else 0.9},
    })
    return merge(pose, KF.glyph(B_EYES[k]))


def _attack_b():
    ov = {
        3: [{"kind": "rings", "joint": "tool", "point": BEAM, "radii_lu": (5.5, 8.5), "a0": -150.0, "a1": 150.0,
             "color": F.MINT_CORE}],
        4: [{"kind": "burst", "joint": "tool", "point": BEAM, "r0_lu": 7.0, "r1_lu": 13.0, "n": 8,
             "a0": 0.0, "arc": 360.0, "color": F.MINT_CORE}],
    }
    return M.clip("attack_b", [_b_pose(i) for i in range(9)], ATTACK_MS, impact=ATTACK_IMPACT, overlays=ov,
                  reuse={7: ("attack", 7), 8: ("attack", 8)}, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light (the hit table's amounts, no stretch): a tilt and a drop, a wobble back up
    h = M.HIT_V2["light"]
    a = h["amt"][k] * h["gain"]
    pose = merge(REST, jets(k), {
        "body": dict(squash(h["q"][k]), x=-4.0 * max(a, 0), z=-4.0 * max(a, 0) + 1.5 * min(a, 0)),
        "orb": {"r": 18 * a, "rx": [6, 12, -8, 4, 0][k]},
        "arm": {"r": 22 * a}, "fore": {"r": 16 * a},
        "sparks": {"show": k == 0},
    })
    return merge(pose, KF.glyph("g_hurt" if k <= 1 else ("g_wide" if k == 2 else "eyes")))


# die (C11): the fall.d8 table, the runtime drops the craft (motion-runtime C11). Not the Attack Drone's nose dive:
# the round orb loses its jets and tips back as it falls, the arm flailing up, lands on its round bottom (the
# runtime's squash), rolls back and settles on its back with the arm in the air and the antenna drooping (no full
# turn: the crown would face the camera)
DIE_NAME = "fall.d8"
DIE_PATH = [dict(x=-2.0, z=0.0, r=-8.0), dict(x=-3.0, z=0.0, r=6.0), dict(x=-3.0, z=0.0, r=24.0),
            dict(x=-3.0, z=0.0, r=40.0), dict(x=-3.0, z=0.0, r=54.0), dict(x=-4.0, z=0.0, r=66.0),
            dict(x=-5.0, z=0.0, r=82.0), dict(x=-5.0, z=0.0, r=78.0)]
DIE_DZ = [0.0, 0.0, 0.0, 0.0, -6.0, -13.3, -13.9, -13.6]   # the wreck on the ground (measured; the runtime drops the origin onto it)


def _die(k):
    d = DIE_PATH[k]
    pose = merge(REST, M.body_about((0, 0, 30), x=d["x"], z=d["z"] + DIE_DZ[k], r=d["r"]), {
        "arm": {"r": [50, 70, 40, 80, 60, 40, 30, 32][k]}, "fore": {"r": [-20, -40, 10, -30, -10, 10, 0, 0][k]},
        "jet_r": {"s": [0.6, 0.3, 0.45, 0.12, 0.01, 0.01, 0.01, 0.01][k]},
        "jet_l": {"s": [0.5, 0.4, 0.2, 0.2, 0.01, 0.01, 0.01, 0.01][k]},
        "sparks": {"show": k in (0, 2, 5)},
        "antenna": {"r": [10, -20, 25, -15, 30, -30, -40, -44][k]},
    })
    g = ["g_hurt", "g_wide", "g_spiral", "g_spiral", "g_spiral", "eyes_x", "eyes_x", "eyes_x"][k]
    return merge(pose, KF.glyph(g))


def _die_clip():
    c = M.DIE_SEQS[DIE_NAME][M.table("die", DIE_NAME)["contact"]]
    ov = {c: [M.ground_dust(-4.0, size_lu=8.0, seed=79, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=-4.0, path=DIE_PATH,
                      overlays=ov)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.clip("walk", [_walk(f) for f in range(8)], M.WALK_MS, loop=True),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl, attack_ms=832, attack_impact_at=0.3498))
