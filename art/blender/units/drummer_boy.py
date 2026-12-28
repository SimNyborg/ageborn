"""Drummer Boy: Gunpowder Age rare support, attack-speed aura (CONTENT_PLAN 5.4). Drum, a boom ring, ~62 lu.

Look (A11, Gunpowder palette): a small, earnest drummer boy with round cheeks, a team shako with a
cream cord and a little team pompom, a team coatee with cream lace bars ("drummer's lace") across
the chest, cream breeches, black gaiters and buckled shoes. A big team side drum with cream hoops and
a zigzag of cream cords hangs at his near hip on a cream sling; he holds a drumstick in each fist.

"A viewer expects him to rattle a drumroll and boom the drum at the foe, and to march drumming."

Animation (ANIM_SPEC G1 march, appendix B for a drum: roll and boom, cross-stick flourish):
  idle      moves.idle_v3 (item 57 C4): taps a soft paradiddle a beat behind his breath, then spins a stick
            and catches it, chin up
  walk      walk v3 march at ground speed (card 65 x 1.25 = 81.25 lu/s), high knees, both sticks
            beating the drum on the contact frames, the pompom bobbing
  attack    DRUMROLL BOOM: a fast roll (both sticks low over the head of the drum), then both
            sticks up high over his shoulders (the held extreme, a loop of the roll while the wind-up
            lasts), then BOOM: both sticks smash down and a ring blasts from the drum
  attack_b  CROSS-STICK FLOURISH: crosses the sticks high over his head and twirls them (the held
            extreme, a tall X silhouette), then a single big beat on the rim
  hit       biped_v2 light (C3): knocked back, the drum bumps his hip, the shako tips, eyes squeezed
  die       deaths_v3 d3.rock (C9, C10): sits down hard, rolls onto his shoulders with the drum on his tummy
            and the shoes in the air, rocks forward and settles on his elbows, the shako over his eyes
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import colors as CL
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import rigs_gunpowder as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import gunpowder_w2 as GW

SLUG = "drummer_boy"
GAIT_NAME = "biped"
NAME = "Drummer Boy"
HEIGHT_LU = 64
CANVAS = (300, 280)
FEET = (130, 240)
ANCHORS = {"head": (2, 62), "hitCenter": (0, 30), "muzzle": (20, 22)}
NO_RETIME = True

SKIN = "#EDC6A2"
HAIR = "#5E4D40"
HAIR_LT = "#7E6A5A"      # W2: lighter tufts in the hair (two-tone hair)
SHOE = "#3B3432"         # W2: a lit side that separates from the outline (was #2E2A2A)
GAITER = "#38383E"       # W2: a lit side on the black gaiters (was rigs_gunpowder.BLACK)
STICK = "#A88E6C"        # W2: mid wood (pale sticks, cords and drumskin put the sheets at highlight 0.11-0.12)
DRUMSKIN = "#D8D0BE"     # W2: two steps darker (was #EFE9DA)
CORD = "#D3C6A6"         # W2: linen cords on the shell (were the bright cream)
HOOP = "#7E6450"         # W2: the drum's hoops in a mid wood
CREAM = "#E2D8C1"        # W2: his cream a step duller than the palette's #EFE6CF (lace bars, hoops, sling,
                         # trousers and cuffs: on the small boy they took the highlight share over 0.10)
CHEEK = "#E8A99A"

# the detail standard (art round W2, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of the Drummer Boy is the shako, the coatee with its lace bars, the big side drum and the
# sticks: a team-dark band round the shako, team-dark wings and a team-dark band over the tails (the team zone in
# two tones), brass buttons at the ends of the lace bars, a team-dark lower shell and brass lugs on the drum, wider
# cords, lighter tufts in the hair and lighter gaiters and shoes (dark materials need a lit side).
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.45      # W2: the small boy is mostly light details (lace, cords, drum, sticks)
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
_FAR = lambda c: CL.scale(c, 0.8)        # noqa: E731 (kit_gunpowder.legs_v3 darkens the far leg)
# the head (Track FACES, item 55 T-R2): the Gunpowder youth (round cheeks, a button nose, wide earnest eyes looking
# up): the drummer boy, a lean build
HEAD_TYPE = H.card("gunpowder", "youth", hair=None, marks=("cheeks",), mouth="open", look=(0.3, 0.3),
                   tone="porcelain")
BUILD = "lean"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, SKIN, derived=(_FAR,))   # the complexion on every skin part
MATERIAL_KINDS = {SKIN: "skin", HAIR: "fur", HAIR_LT: "fur", CREAM: "cloth", _FAR(CREAM): "cloth",
                  GAITER: "leather", _FAR(GAITER): "leather", SHOE: "leather", _FAR(SHOE): "leather",
                  B.BLACK: "leather", B.BRASS: "bronze", _FAR(B.BRASS): "bronze", STICK: "wood", DRUMSKIN: "hide",
                  CORD: "cloth", CHEEK: "skin", HOOP: "wood", "team": "cloth"}
COAT = ((0, 0, 27.6), (10.2, 9.4, 10.6))   # the coatee's blob (centre, radii)
DRUM_C = (9.0, -14.0, 20.0)          # drum centre (torso space, at the near hip)
DRUM_R, DRUM_H = 8.0, 9.0
HAT_C = (1.0, 0.0, 56.0)
SL = 13.0                            # stick length


def _shako(rig, joint):
    x, y, z = HAT_C
    g = Geo().lathe([(0, 0), (8.6, 0), (9.6, 5.6), (10.0, 11.0), (0, 11.2)], (x, y, z - 1.0),
                    (x, y, z + 10.2), segs=24, squash=(1.0, 0.94))
    rig.part(joint, g, team=True)
    g = Geo().lathe([(0, 9.4), (10.05, 9.4), (10.05, 11.4), (0, 11.6)], (x, y, z - 1.0), (x, y, z + 10.2),
                    segs=24, squash=(1.0, 0.94))
    rig.part(joint, g, B.BLACK, finish="gloss", outline=0.4)
    g = Geo().blob((x + 7.4, y, z - 0.6), (5.6, 8.6, 1.0), p=2.6)
    g.clip((x + 1.0, 0, 0), (-1, 0, 0))
    rig.part(joint, g, B.BLACK, finish="gloss", outline=0.6)
    g = Geo()
    for a, b in (((x + 8.6, -5.0, z + 2.0), (x + 3.4, -9.4, z + 0.6)), ((x + 3.4, -9.4, z + 0.6), (x - 3.0, -9.2, z + 2.6))):
        g.capsule(a, b, 0.75)
    rig.part(joint, g, CREAM, outline=0.4)
    g = Geo().sphere((x + 6.0, y, z + 13.4), 3.2, cuts=4)
    rig.part(joint, g, team=True, outline=0.8)
    # W2: a team-dark band round the shako's body (the team zone in two tones)
    g = Geo().lathe([(9.1, 0), (9.65, 0.3), (9.85, 2.2), (9.35, 2.5)], (x, y, z + 2.6), (x, y, z + 13.8),
                    segs=24, squash=(1.0, 0.94))
    look.team_part(rig, joint, g, outline=0.4)


def _drum(rig, joint):
    x, y, z = DRUM_C
    # the drum hangs tilted (skin facing up and forward), axis in the side plane
    ax = (math.sin(math.radians(20)), 0.0, math.cos(math.radians(20)))
    p0 = (x - ax[0] * DRUM_H / 2, y, z - ax[2] * DRUM_H / 2)
    p1 = (x + ax[0] * DRUM_H / 2, y, z + ax[2] * DRUM_H / 2)
    g = Geo().lathe([(DRUM_R, 0), (DRUM_R + 0.2, DRUM_H * 0.5), (DRUM_R, DRUM_H)], p0, p1, segs=24)
    df = F.Face(rig, joint, [g])
    rig.part(joint, g, team=True)
    # W2: the shell's lower half in team-dark (two tones) and brass lugs round the shell
    g = Geo().lathe([(DRUM_R + 0.25, 0.4), (DRUM_R + 0.4, DRUM_H * 0.45), (DRUM_R + 0.25, DRUM_H * 0.47)], p0, p1,
                    segs=24)
    look.team_part(rig, joint, g, outline=0)
    g = Geo()
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8
        r = DRUM_R + 0.5
        c = (x + r * math.cos(a) * ax[2], y + r * math.sin(a), z - r * math.cos(a) * ax[0])
        g.sphere(c, 1.25, cuts=2)
    rig.part(joint, g, B.BRASS, finish="metal", outline=0.3)
    g = Geo()
    for t in (0.0, 1.0):
        c = (p0[0] + (p1[0] - p0[0]) * t, y, p0[2] + (p1[2] - p0[2]) * t)
        g.lathe([(DRUM_R + 0.4, -0.9), (DRUM_R + 0.9, 0), (DRUM_R + 0.4, 0.9)],
                (c[0] - ax[0] * 0.9, y, c[2] - ax[2] * 0.9), (c[0] + ax[0] * 0.9, y, c[2] + ax[2] * 0.9), segs=24)
    rig.part(joint, g, HOOP, finish="matte", outline=0.5)          # W2: wooden hoops (cream ones were the drum's
                                                                   # brightest rings: highlight over 0.10)
    g = Geo().lathe([(0, 0), (DRUM_R - 0.3, 0), (DRUM_R - 0.3, 0.4), (0, 0.4)], p1,
                    (p1[0] + ax[0] * 0.4, y, p1[2] + ax[2] * 0.4), segs=24)
    rig.part(joint, g, DRUMSKIN, finish="matte", outline=0.4)       # the skin
    # zigzag cords on the shell (decal)
    pts = []
    for i in range(7):
        u = -6.4 + i * 2.1
        pts.append((u, 3.0 if i % 2 == 0 else -3.0))
    c = df.hit(*K.scr(df, (x, y - DRUM_R, z)))
    df.stroke(g2 := Geo(), c, pts, 1.2, 0.4)                       # W2: 0.8 -> 1.2 lu (it reads at game scale)
    rig.part(joint, g2, CORD, outline=0, highlight=False)
    # the sling up to the far shoulder
    g = Geo().capsule((x - 2.0, y + 2.0, z + 4.0), (-2.0, 10.0, 37.0), 1.1)
    rig.part(joint, g, CREAM, outline=0.5)


RIG = None


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig, head=(1, 0, 36))
    G.legs_v3(rig, CREAM, SHOE, stocking=GAITER, gaiter_buttons=B.BRASS, thigh_r=4.4)

    coat = Geo().blob((0, 0, 27.6), (10.2, 9.4, 10.6), p=2.4, taper=(1.06, 0.95))
    coat.blob((0, 0, 18.6), (9.8, 9.0, 4.4), p=2.6)
    cf = F.Face(rig, "torso", [coat])
    rig.part("torso", coat, team=True)
    g = G.stripes(cf, Geo(), (32.0, 28.6, 25.2, 21.8), 5.0, 12.4, 1.4)
    rig.part("torso", g, CREAM, highlight=False, outline=0)        # drummer's lace bars
    GW.studs(rig, "torso", [Geo().blob(*COAT, p=2.4, taper=(1.06, 0.95))],
             [(4.6, 32.0), (4.6, 28.6), (4.6, 25.2), (4.6, 21.8)], r=1.25)   # W2: a brass button at each bar's end
    g = Geo().blob((0.4, 0, 19.6), (10.6, 9.8, 1.6), p=3.0)
    rig.part("torso", g, CREAM)
    g = Geo().blob((2.6, 0, 35.4), (6.6, 7.6, 2.4), p=2.4)
    rig.part("torso", g, CREAM)
    # short coat tails
    rig.secondary("tails", "hips", (-4.0, 0, 18.0), (-7.0, 0, 9.0), max_deg=14, gain=1.1)
    rig.rest_offset["tails"] = (0, 0, K.V3_LIFT + 4.0)
    g = Geo().blob((-5.0, 0, 13.4), (4.6, 9.4, 5.6), p=2.6, taper=(0.7, 1.0), rot=(0, 10, 0))
    rig.part("tails", g, team=True)
    g = KD.band_z((-5.0, 0, 13.4), (4.6, 9.4, 5.6), 8.0, 10.4, p=2.6, taper=(0.7, 1.0), rot=(0, 10, 0))
    look.team_part(rig, "tails", g)          # W2: a team-dark band over the tails' hem

    for s in ("r", "l"):
        B.arm_parts(rig, s, team_sleeve=True, cuff=CREAM, hand=SKIN, r0=4.0, r1=3.5, fist=4.0)
        g = Geo().blob((0, B.ARM_Y[s], 37.0), (5.4, 4.8, 4.2), p=2.4)
        look.team_part(rig, f"arm_{s}", g)                           # W2: team-dark wings
        # a drumstick from each fist (modelled pointing up, w_rest 90)
        hx, hy, hz = 0.0, B.ARM_Y[s], B.HAND_Z
        g = Geo().capsule((hx + 0.4, hy - 0.4, hz - 2.0), (hx + 0.6, hy - 0.4, hz + SL), 0.9, 0.7)
        g.sphere((hx + 0.6, hy - 0.4, hz + SL + 0.6), 1.5, cuts=3)
        rig.part(f"hand_{s}", g, STICK, finish="matte", outline=0.6)
        rig.track(f"stick_{s}", f"hand_{s}", (hx + 0.6, hy, hz + SL))

    hair = Geo().blob((-6.0, 0, 46.0), (6.2, 11.0, 7.2), p=2.2)
    H.head(rig, HEAD_TYPE, skin=SKIN, hair=HAIR, c=(2, 0, 46.6), r=(12.0, 11.4, 11.8), cx=12.4, cz=48.0,
           nose=(14.2, -0.6, 45.0), eye_dy=(-4.8, 4.6), eye_r=(4.1, 3.8, 4.8), pupil_r=(1.7, 2.6, 2.9), mouth_x=13.6,
           mouth_dz=-7.4, capped=True, extra_geos=[hair], brow_hex=HAIR)
    rig.part("head", hair, HAIR, finish="hair")
    hf = F.Face(rig, "head", [Geo().blob((-6.0, 0, 46.0), (6.2, 11.0, 7.2), p=2.2)])
    g = Geo()                                  # W2: lighter rounded tufts (two-tone hair, W1 review)
    for (x, z), r in (((-8.4, 49.6), (2.4, 1.6, 2.2)), ((-10.2, 44.6), (2.2, 1.6, 2.4)),
                      ((-5.6, 41.6), (2.2, 1.6, 2.0))):
        g.blob(tuple(hf.hit(x, z)), r, p=2.2)
    rig.part("head", g, HAIR_LT, finish="hair", outline=0)
    g = Geo().blob((11.0, -7.0, 43.6), (2.2, 1.0, 1.8), p=2.2)
    rig.part("head", g, CHEEK, outline=0, highlight=False)          # round cheek
    rig.joint("hat", "head", HAT_C)
    _shako(rig, "hat")

    rig.joint("drum", "torso", DRUM_C)
    _drum(rig, "drum")
    rig.track("muzzle", "drum", (DRUM_C[0] + 6.0, DRUM_C[1], DRUM_C[2] + 4.0))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (2.18, 46.55))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Gunpowder vocabulary): the gilt gorget
    at his collar on the near side, where it shows over the shoulder (his chin and his weapon hide the throat
    itself), the white hackle on the side of the shako and the crimson sash at the back of the hip, clear of the
    drum at the front."""
    rig.mark_spot_at("token", "arm_r", 0.0, 33.0, 8.0, 4, "gorget", team=True)
    rig.mark_spot("crest", "hat", (-4.0, -2.0, 69.0), 14.0, 7, "hackle")
    rig.mark_spot_at("motion", "torso", -9.0, 22.0, 18.0, 10, "sash", turn=-20, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. The coatee's back half (the
    largest team surface the sticks and the drum leave clear), the drum's team shell, the shako; a torn strip from
    the coat tails."""
    rig.damage_spot_at("coat", "torso", -6.0, 24.0, 7.0, "cloth", team=True)     # below the arm in every frame
    rig.damage_spot_at("drum", "drum", 9.0, 12.0, 5.0, "wood", team=True)
    rig.damage_spot_at("shako", "hat", -3.0, 62.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("tails", "tails", -6.0, 13.0, 7.0, "cloth", kind="strip", team=True)


# -- poses ---------------------------------------------------------------------------------
def sticks(ra, rf, rw, la, lf, lw):
    return merge(B.arm("r", ra, rf, rw, w_rest=90.0), B.arm("l", la, lf, lw, w_rest=90.0))


# beating position: both sticks over the drum skin (the drum sits at the near hip, forward)
REST = (-70, -10, -10, -64, -4, -20)
STANCE = merge(sticks(*REST), {"torso": {"r": -2}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths, the sticks ticking soft on the skin a beat behind them (a paradiddle:
    # right, left, right-right); on the second breath he spins the near stick once in his fingers and catches it
    # (keys 4-5), proud of it, chin up
    tap = [0.0, 1.0, 0.0, 0.0, 0.0, 0.4][f]
    tapl = [0.6, 0.0, 1.0, 0.0, 0.0, 0.0][f]
    spin = [0.0, 0.0, 0.0, 0.3, 1.0, 0.0][f]

    def extra(ctx):
        return merge(sticks(REST[0] + 10 * tap + 20 * spin, REST[1] + 18 * tap + 40 * spin,
                            REST[2] + 30 * tap + 150 * spin,
                            REST[3] + 10 * tapl, REST[4] + 18 * tapl, REST[5] + 30 * tapl),
                     {"head": {"r": -4 + 2 * ctx["lag"] - 6 * spin}, "drum": {"r": 1.5 * ctx["lag"]}})
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=1)


SPEED = 81.25
LEGS = K.legs_ik()
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=640, stance=0.36, lift=7.5)


def _walk(f, report=None):
    # a beat on each contact frame (0 right stick, 4 left stick)
    br = [1.0, 0.2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.5][f]
    bl = [0.0, 0.0, 0.0, 0.5, 1.0, 0.2, 0.0, 0.0][f]

    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        up_r, up_l = 1.0 - br, 1.0 - bl
        return merge(sticks(REST[0] + 14 * up_r, REST[1] + 26 * up_r, REST[2] + 50 * up_r,
                            REST[3] + 14 * up_l, REST[4] + 26 * up_l, REST[5] + 50 * up_l),
                     {"drum": {"r": 3 * lag}, "tails": {"r": 5 * lag}, "hat": {"r": 2 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -2}}, GAIT, legs=LEGS, lean=-3.0, twist=4.0, nod=3.0, extra=extra,
                     report=report)


# attack A: drumroll boom. moves.SMALL_MELEE_MS (680 ms, impact 6 at 290 ms); hold on step 3 looping with 2.
#        read   roll1  roll2  HOLD   lift   smash  BOOM   rebound lower  settle settle
A_R = [REST, (-60, 0, 10, -72, -14, -30), (-72, -14, -30, -60, 0, 10), (60, 100, 115, 66, 106, 125),
       (66, 108, 122, 72, 114, 132), (-10, 40, 60, -4, 46, 66), (-74, -24, -40, -68, -18, -46),
       (-66, -6, 6, -60, 0, 0), (-64, 0, 0, -60, 4, -10), (-70, -8, -8, -64, -2, -18), REST]
A_LEAN = [-2, -4, -4, 8, 10, 0, -10, -8, -4, -2, -2]
A_X = [0.0, 0.0, 0.0, -1.5, -2.0, 0.5, 2.0, 2.0, 1.0, 0.0, 0.0]
A_Z = [0.0, -0.5, -0.5, 0.5, 1.0, -0.5, -2.5, -2.0, -1.0, 0.0, 0.0]
A_Q = [0.0, -0.02, -0.02, 0.04, 0.05, -0.02, -0.1, -0.04, 0.0, 0.0, 0.0]


def _a_pose(f):
    pose = merge(sticks(*A_R[f]), {
        "torso": {"r": A_LEAN[f]}, "head": {"r": -0.5 * A_LEAN[f]},
        "drum": {"r": [0, 2, -2, 0, 0, 0, -6, 3, 0, 0, 0][f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    pose = G.plant(RIG, pose, LEGS, r=(3.0, 0, 0), l=(-3.0, 0, 0), max_drop=3.0)
    if f in (1, 2):
        pose = merge(pose, F.expr("grit"))
    elif f in (3, 4):
        pose = merge(pose, F.expr("squeeze", "o"))
    elif f in (6, 7):
        pose = merge(pose, F.expr("yell"))
    return pose


RING_PT = (DRUM_C[0] + 8.0, DRUM_C[1], DRUM_C[2] + 4.0)


BOOM = "#DCCDA6"   # W2: the boom's rings a warm mid cream (#FFF4D6 rings over a dark outline were a third of the
                   # highlight share on the boom frames)


def _ov():
    return {
        6: [{"kind": "rings", "joint": "drum", "point": RING_PT, "radii_lu": (8.0, 15.0), "a0": -70.0,
             "a1": 70.0, "color": BOOM}],     # W2: the rings alone carry the boom (the burst over the drum was noise)
        7: [{"kind": "rings", "joint": "drum", "point": RING_PT, "radii_lu": (17.0,), "a0": -60.0,
             "a1": 60.0, "color": BOOM}],
    }


def _attack_clip():
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=_ov(), extra={"holdStep": 3, "holdLoop": [2, 3]})


# attack B: cross-stick flourish: the sticks crossed high over his head in an X (hold), twirled, then a
# single big beat on the rim (frames 0, 1, 8, 9, 10 are A's)
B_R = {2: (60, 100, 60, 66, 106, 120), 3: (70, 112, 50, 76, 118, 130), 4: (72, 116, 40, 78, 120, 140),
       5: (0, 50, 30, 6, 56, 40), 6: (-76, -26, -34, -60, 0, 20), 7: (-68, -8, 0, -60, 2, 10)}


def _b_pose(f):
    if f not in B_R:
        return _a_pose(f)
    pose = merge(sticks(*B_R[f]), {
        "torso": {"r": [0, 0, 6, 8, 8, 0, -10, -8][f]}, "head": {"r": [0, 0, -6, -8, -8, 0, 4, 2][f]},
        "drum": {"r": [0, 0, 0, 0, 0, 0, -6, 3][f]},
    }, M.body_about((0, 0, 22), x=[0, 0, -1, -1.5, -1.5, 0.5, 2, 2][f], z=[0, 0, 1.5, 2.0, 2.0, 0, -2.5, -2][f],
                    q=[0, 0, 0.04, 0.05, 0.05, -0.02, -0.1, -0.04][f]))
    feet = ((3.0, 0, -14), (-3.0, 0, -14)) if f in (3, 4) else ((3.0, 0, 0), (-3.0, 0, 0))   # up on his toes
    pose = G.plant(RIG, pose, LEGS, r=feet[0], l=feet[1], max_drop=3.0)
    if f in (2, 3, 4):
        pose = merge(pose, F.expr("squeeze", "grit"))
    else:
        pose = merge(pose, F.expr("yell"))
    return pose


def _attack_b():
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=_ov(), reuse=reuse, extra={"holdStep": 3, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 light: knocked back a step, the drum bumps against his hip, the shako tips, the sticks jump
    def recoil(a):
        return {"drum": {"r": 8 * a}, "hat": {"r": 10 * a, "z": 2.0 * max(a, 0)}, "brow": {"z": 1.4 * max(a, 0)},
                "hand_r": {"r": 20 * a}, "hand_l": {"r": 16 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, face_hurt=F.expr("squeeze", "o"))


# die (C9, C10): deaths_v3 "d3.rock", the round body's sit: he totters back under the weight of the drum, sits down
# hard, rolls back onto his shoulders with his shoes in the air and the drum on his tummy, rocks forward and settles
# reclined on his elbows, the shako tipped down over his eyes; the sticks stay in his fists, beating the air
DIE_NAME = "d3.rock"
DIE_CZ = 22.0


def _die(k):
    def extra(kk, ctx):
        f = ctx["flail"]
        sit = ctx["sit"]
        # rolled back, he tucks his knees up behind the drum (the legs out straight widened the sheet past its +2%
        # budget, as on the Friar)
        roll = max(0.0, D3.V3[DIE_NAME]["poses"][kk]["r"] - 10.0) / 52.0
        return {"drum": {"r": -14 * f - 20 * sit}, "hand_r": {"r": 70 * f}, "hand_l": {"r": -50 * f},
                "hat": {"r": -22 * sit, "x": 1.5 * sit, "z": -1.5 * sit},
                "thigh_r": {"r": 40 * roll}, "shin_r": {"r": -60 * roll},
                "thigh_l": {"r": 40 * roll}, "shin_l": {"r": -60 * roll}}
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lift=0.25,
                    face=lambda kk, c: (F.expr("squeeze", "o") if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 1.6}}) if kk < c else
                                        F.expr("spiral", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {3: [M.ground_dust(land, size_lu=7.5, seed=131, puffs=3, spread=1.2, soft=True)]}
    c = D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)
    # R5 review (d3.rock): the runtime's gravity drop starts on step 2, where he drops into the sit, not at the
    # path's start; clip meta only, the d3.rock row in timing_tables.json stays as it is (a fallFrom there re-times)
    c.extra["fallFromStep"] = 2
    return c


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
