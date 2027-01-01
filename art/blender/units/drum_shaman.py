"""Drum Shaman: Stone Age support (DESIGN A5.2). War drum aura, rock projectile, 66 lu.

Look (A11): a hunched old shaman with a long grey beard (follow-through), a horned animal
skull worn as a headdress, a team hide cloak over his back and shoulders with a ragged hem
(follow-through), a bone bead necklace and a big team-painted hand drum slung at his belly
with a pale hide head and bone lacing. His near hand holds a bone drumstick. Idle is a slow
swaying rhythm; the attack raises the stick high, holds, smears down and hits the drum: the
drum squashes and a pale beat ring flares (the rock projectile spawns at `muzzle`, the drum
head, on the impact frame).

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_v3 (item 57 C4): two uneven breaths, eyes closed; nods and taps the drum on the second
  walk    walk v3 (ANIM_SPEC G2): a hunched trot with a side-to-side roll, the stick tapping the
          drum on every footfall
  attack_b  lifts the drum overhead and slams it down with both hands
  attack  DOUBLE BEAT LAUNCH: a small beat that makes the stone on the drum hop, then both
          hands go high and come down in a big beat that bounces the stone off the skin (the
          projectile leaves the drum `muzzle` on impact; beat rings flare); his off hand puts
          a new stone on the drum at the end
  hit     moves.hit_v2 light (C3): knocked back and down, never up
  die     deaths_v3 "d3.rock" (C9, C10): sits down hard on his rump, rolls back over the drum with the feet in the
          air, rocks a little way forward and sinks back to rest on his back, still hugging the drum; the stick flies off
Details: a bone spiral painted on the drum shell, bead strings hanging off the drum, belt
rattles, face kit eyes and mouths.
"""
import math

from ageborn_art import colors as CC
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import gait as G
from ageborn_art import moves as M
from ageborn_art import deaths_v3 as D3
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from ageborn_art.rigs_stone import CaveBody
from ageborn_art import look
from units import stone_w1 as W1

SLUG = "drum_shaman"
GAIT_NAME = "biped"
NAME = "Drum Shaman"
HEIGHT_LU = 66
CANVAS = (256, 236)
FEET = (120, 210)
ANCHORS = {"head": (0, 64), "hitCenter": (0, 30)}
NO_RETIME = True
ROCK = "#9A948A"
RATTLE = "#B8A07A"

# the head (Track FACES, item 55 T-R2): the Stone elder (high cheekbones, a big hooked nose, drooping sad lids looking
# down, crow's feet) with his own white brows, long grey beard and horned skull: the old drum shaman
HEAD_TYPE = H.card("stone", "elder", hair=None, beard=None, moustache=None, look=(0.2, -0.3), tone=None)
SKIN = "#E9BCA2"   # the kit's rosy (was #86695A, deep; REVIEW job 8 item 2: complexions re-dealt so no feature follows skin tone)
BEARD = "#D8D2C6"
BROW = "#BDB5A8"
FUR = "#6E6152"
BONE = "#EDE3C8"
BONE_DK = "#C9BC9C"
HIDE = "#E2D3B0"
WOOD = "#8A7560"
EYE = "#FAF6EE"
PUPIL = "#221C19"
MOUTH = "#3E2020"
RING = "#FFF3D2"
SOCKET = "#3A3029"
# W1 (the detail standard)
BEARD_DK = "#A69F92"      # darker grey strands in the white beard (two tones, 40 levels under it)
LEATHER_DK = "#56412F"    # the headdress strap, the necklace thong, the rattles' cords
CHEEK = "#76594B"         # a darker cheek on the weathered face (16 levels under the skin)

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = W1.HIGHLIGHT_SOLDIER
LOOK_SHADE = W1.SHADE_SOLDIER
LOOK_RIM = W1.RIM_SOLDIER
MATERIAL_KINDS = W1.kinds({ROCK: "stone", RATTLE: "wood", SKIN: "skin", BEARD: "fur", BEARD_DK: "fur", BROW: "fur",
                           FUR: "fur", BONE: "bone", BONE_DK: "bone", HIDE: "hide", WOOD: "wood", SOCKET: "bone",
                           LEATHER_DK: "leather", CHEEK: "skin", "team": "hide"})

# drum: axis from the bottom to the head, tilted forward so the head faces the camera a bit
DRUM_BOT = (9.5, -3.0, 12.5)
DRUM_TOP = (15.5, -6.5, 24.5)
DRUM_R = 9.2
STICK = 14.0


THIGH_Z, KNEE_Z, ANKLE_Z = 18.0, 10.6, 3.6   # walk v3: longer legs (ANIM_SPEC 2.0 rule 5)
LIFT = 2.0


def build(rig):
    global ARM_R, ARM_L, STICK_TIP, RIG
    RIG = rig
    body = CaveBody(rig, SKIN, FUR, hip_z=14.5, knee_z=KNEE_Z, ankle_z=ANKLE_Z, waist_z=15.5,
                    shoulder_z=34.0, neck_z=35.5, hip_y=5.8, shoulder_y=11.6,
                    elbow=(1.5, 27.0), wrist=(3.8, 20.5), leg_r=(3.9, 3.4, 3.1),
                    arm_r=(3.9, 3.4, 3.3), fist_r=3.8, torso=((0, 26.5), (10.4, 9.6, 10.4)),
                    torso_taper=(1.1, 0.94), foot_len=4.2, thigh_z=THIGH_Z, foot_joint=True,
                    far_shade=0.8)
    rig.rest_offset["torso"] = (0, 0, LIFT)
    fr = body.fist["r"]

    # team hide cloak over the back and shoulders; the hem swings
    g = Geo().blob((-3.0, 0, 30.0), (10.2, 12.8, 8.2), p=2.4, taper=(1.1, 0.9))
    g.clip((6.5, 0, 0), (1, 0, 0))
    g.blob((0.0, 0, 33.8), (8.6, 12.6, 3.8), p=2.4)
    rig.part("torso", g, team=True)
    rig.secondary("cloak", "torso", (-7.0, 0, 30.0), (-10.5, 0, 14.0), max_deg=10, gain=1.0)
    g = Geo().blob((-8.6, 0, 22.4), (5.4, 12.0, 9.8), p=2.4, taper=(1.25, 0.9))
    for y in (-9.0, -4.0, 1.0, 6.0, 10.0):
        g.lathe([(2.6, 0), (0, -4.0)], (-9.6, y, 13.8), segs=8)
    cloak_face = F.Face(rig, "cloak", [g])
    rig.part("cloak", g, team=True)
    # W1: the cloak in two tones: a team-dark band above its ragged hem and two painted spots, still team; a fur
    # mantle over the shoulders (a breaker on the hunched back) with lighter tufts
    W1.stripes(rig, "cloak", cloak_face, [[(-15.6, 18.2), (-10.6, 17.0)], [(-10.6, 17.0), (-5.2, 16.4)]], w=2.6)
    W1.team_spots(rig, "cloak", cloak_face, [(-11.8, 25.6, 1.6, 1.3), (-8.0, 21.6, 1.3, 1.1)])
    # the mantle is dyed (team-dark: in attack B 5 it hid the cloak's top, team 17.2%), its tufts natural fur
    g = Geo().blob((-1.6, 0, 35.4), (8.8, 13.0, 4.2), p=2.4, rot=(0, -10, 0))
    look.team_part(rig, "torso", g, finish="hair")
    g = Geo()
    for x, y in ((-8.6, -10.6), (-4.0, -12.6), (1.6, -12.4), (-9.4, -4.0)):
        g.lathe([(2.2, 0), (0, 3.6)], (x, y, 33.6), (x - 1.4, y - 0.6, 30.4), segs=8)
    rig.part("torso", g, FUR, finish="hair")
    g = Geo().capsule((1.0, -9.0, 20.0), (1.0, 9.0, 20.0), 1.6)
    rig.part("torso", g, FUR, finish="hair")
    # bone bead necklace
    g = Geo()
    for x, y, z in ((6.6, -6.0, 31.0), (8.4, -3.0, 29.6), (9.0, 0.5, 29.2), (8.2, 4.0, 29.8)):
        g.sphere((x, y - 0.6, z), 1.5, cuts=2)
    rig.part("torso", g, BONE, finish="gloss", outline=0.6)
    W1.thong(rig, "torso", (0.4, 0, 30.4), 8.0, LEATHER_DK, tilt_to=(2.0, 0, 32.0))
    g = Geo().lathe([(1.6, 0), (1.3, 2.0), (0, 4.6)], (8.8, -1.6, 28.6), (9.4, -2.0, 24.2), segs=8)
    rig.part("torso", g, BONE_DK, finish="gloss", outline=0.5)

    # head: bald crown under a horned skull, bushy white brows, big nose, long beard
    # (Track FACES, heads.py) the Stone elder's sculpt, big hooked nose and drooping lids in his own head frame; his
    # white brows, mouth, long beard and skull headdress stay his own
    face = H.head(rig, HEAD_TYPE, skin=SKIN, hair=BEARD, c=(2.0, 0, 46.0), r=(9.6, 9.4, 9.8), cx=11.4, cz=46.6,
                  nose=(12.2, -0.4, 44.6), eye_dy=(-4.2, 3.6), eye_r=(3.1, 3.3, 3.2), pupil_r=(1.2, 1.9, 2.0),
                  mouth_x=10.6, mouth_dz=-6.6, mouth_w=4.6, capped=True, own=("brow", "mouth", "hair"))
    rig.joint("brow", "head", (11.0, 0, 49.6))
    g = Geo().capsule((9.6, -7.4, 50.2), (12.2, -1.8, 49.4), 2.2, 1.7)
    g.capsule((12.2, 1.8, 49.4), (10.0, 6.4, 50.2), 1.7, 2.2)
    rig.part("brow", g, BROW, finish="hair", outline=0.6)
    rig.joint("mouth", "head", (10.6, 0, 40.0))
    g = Geo().blob((10.8, -0.4, 40.2), (1.2, 3.0, 0.9), p=2.4)
    rig.part("mouth", g, MOUTH, outline=0, highlight=False)
    face.mouths((11.2, 40.0), 4.6)
    rig.secondary("beard", "head", (8.0, 0, 41.0), (8.5, 0, 25.0), max_deg=12, gain=1.1)
    g = Geo().blob((8.0, 0, 38.4), (6.2, 8.4, 4.2), p=2.2)
    g.lathe([(6.2, 0), (4.8, -5.0), (2.6, -9.5), (0, -13.0)], (8.2, 0, 38.0), segs=14,
            squash=(0.8, 1.0))
    rig.part("beard", g, BEARD, finish="hair")
    W1.locks(rig, "beard", [((10.0, 37.0), (9.6, 29.0), 1.35), ((7.0, 37.4), (7.6, 27.4), 1.3),
                            ((12.2, 38.4), (11.4, 33.0), 1.25)], BEARD_DK, -7.8)   # W1: darker strands
    g = Geo().blob((11.0, -0.2, 41.8), (2.4, 5.4, 1.6), p=2.2)  # moustache
    rig.part("head", g, BEARD, finish="hair", outline=0.7)
    # skull headdress: a bone cranium cap worn on the back of the crown, dark eye holes,
    # and branching antlers that sweep up and back (the shaman's silhouette)
    g = Geo().blob((-1.6, 0, 53.8), (8.8, 9.8, 5.8), p=2.4, rot=(0, -14, 0))
    g.blob((6.2, 0, 54.4), (4.6, 5.4, 3.0), p=2.4, rot=(0, 10, 0))  # snout over the brow
    rig.part("head", g, BONE)
    g = Geo()
    for y in (-3.4, 3.4):
        g.blob((9.4, y, 55.0), (1.2, 1.6, 1.4), p=2.2)
    rig.part("head", g, SOCKET, outline=0)
    # W1: a dark leather strap that ties the skull to his head, round the crown above the ear (3 lu)
    W1.ring(rig, "head", (1.2, 0, 49.2), 9.55, height=2.6, ry=9.35, fill=LEATHER_DK, p1=(-0.6, 0, 58.0), bulge=0.4,
            outline=0.6)
    W1.blush(rig, "head", face, 7.6, 43.6, 2.6, 1.9, CHEEK)
    g = Geo()
    for y in (-1, 1):
        base, a1, a2 = (-3.0, 6.5 * y, 57.5), (-9.0, 9.0 * y, 66.0), (-16.5, 10.0 * y, 71.0)
        g.capsule(base, a1, 1.9, 1.5).capsule(a1, a2, 1.5, 0.8)
        g.capsule(a1, (-5.0, 9.5 * y, 72.5), 1.3, 0.7)          # front tine
        g.capsule(((a1[0] + a2[0]) / 2, 9.5 * y, (a1[2] + a2[2]) / 2), (-14.0, 10.0 * y, 76.0), 1.2, 0.6)
        g.capsule(base, (-12.0, 8.0 * y, 60.0), 1.4, 0.7)       # brow tine back
    rig.part("head", g, BONE_DK, outline=0.9)

    # the drum: team shell, pale hide head, bone lacing; slung at the belly
    rig.joint("drum", "torso", DRUM_BOT)
    ax = tuple(b - a for a, b in zip(DRUM_BOT, DRUM_TOP))
    L = (ax[0] ** 2 + ax[1] ** 2 + ax[2] ** 2) ** 0.5
    g = Geo().lathe([(0, 0), (DRUM_R * 0.8, 0.2), (DRUM_R * 0.92, 3.0), (DRUM_R, L - 1.6),
                     (DRUM_R * 0.97, L - 0.6), (0, L - 0.5)], DRUM_BOT, DRUM_TOP, segs=22)
    rig.part("drum", g, team=True)
    # W1: team-dark bands round the shell's top and bottom (the drum in two tones, still team)
    for h0 in (0.8, L - 4.6):
        look.team_part(rig, "drum", Geo().lathe([(DRUM_R * 0.96, h0), (DRUM_R + 0.45, h0 + 0.3),
                                                 (DRUM_R + 0.45, h0 + 2.5), (DRUM_R * 0.96, h0 + 2.8)],
                                                DRUM_BOT, DRUM_TOP, segs=24), outline=0)
    g = Geo().lathe([(0, L - 1.0), (DRUM_R + 0.6, L - 1.0), (DRUM_R + 0.7, L + 0.2),
                     (DRUM_R * 0.8, L + 0.8), (0, L + 0.9)], DRUM_BOT, DRUM_TOP, segs=22)
    rig.part("drum", g, HIDE)
    g = Geo()
    import math
    for i in range(7):
        a = 2 * math.pi * (i + 0.25) / 7
        u = (math.cos(a) * DRUM_R * 1.02, math.sin(a) * DRUM_R * 1.02)
        # lacing: diagonal bone cords down the shell (built in the drum's local frame)
        g.capsule((u[0], u[1], L - 1.2), (u[0] * 0.9, u[1] * 0.9 + 1.5, 2.2), 0.55)
    from mathutils import Matrix, Vector
    m = Matrix.Translation(Vector(DRUM_BOT)) @ Vector((0, 0, 1)).rotation_difference(
        Vector(ax).normalized()).to_matrix().to_4x4()
    for v in g.bm.verts:
        v.co = m @ v.co
    rig.part("drum", g, BONE_DK, outline=0)
    top_c = tuple(t + a / L * 0.9 for t, a in zip(DRUM_TOP, ax))
    rig.track("muzzle", "drum", top_c)
    # a bone spiral painted on the shell (a decal on the near side)
    shell = Geo().lathe([(0, 0), (DRUM_R, 0.0), (DRUM_R, L), (0, L)], DRUM_BOT, DRUM_TOP, segs=22)
    dface = F.Face(rig, "drum", [shell])
    c = dface.hit(12.5, 16.5)
    g = Geo()
    sp = [(3.6 * (t / 16) * math.cos(t * 0.7), 3.6 * (t / 16) * math.sin(t * 0.7)) for t in range(1, 17)]
    dface.stroke(g, c, sp, 1.2, 0.4)
    rig.part("drum", g, BONE, highlight=False, outline=0)
    shell.bm.free()
    # bead strings hanging off the drum rim (follow-through)
    rig.secondary("beads", "drum", (8.0, -10.5, 18.0), (6.5, -11.5, 7.0), max_deg=22, gain=1.4)
    g = Geo().capsule((8.0, -10.5, 18.0), (6.8, -11.2, 8.5), 0.5)
    for k, z in enumerate((15.5, 12.5, 9.5)):
        g.sphere((7.8 - 0.4 * k, -11.0, z), 1.6, cuts=2)
    rig.part("beads", g, BONE, outline=0.5)
    # the stone that sits on the drum skin and is bounced off it
    rig.joint("stone", "drum", top_c)
    g = Geo().blob((top_c[0] + 0.5, top_c[1] - 1.0, top_c[2] + 2.6), (3.4, 3.0, 2.8), p=2.1)
    rig.part("stone", g, ROCK, outline=0.8)
    # beat arcs: two pale arcs facing the camera that flare over the drum on impact
    import math as _m
    cx, cy, cz = DRUM_TOP[0] + 1.0, DRUM_TOP[1] - 8.0, DRUM_TOP[2] + 2.0
    rig.joint("ring", "drum", (cx, cy, cz), hidden=True)
    g = Geo()
    for r, w in ((12.0, 1.5), (17.0, 1.2)):
        pts = [(cx + r * _m.cos(_m.radians(t)), cy, cz + r * 0.8 * _m.sin(_m.radians(t)))
               for t in range(-10, 111, 15)]
        for p0, p1 in zip(pts, pts[1:]):
            g.capsule(p0, p1, w)
    rig.part("ring", g, glow=RING, outline=0)

    # drumstick: a bone with a knob, in the near fist, along +Z at rest
    rig.joint("stick", "fore_r", fr)
    g = Geo().capsule((fr[0], fr[1] - 0.5, fr[2] - 2.0), (fr[0], fr[1] - 0.5, fr[2] + STICK - 2.0), 1.1, 1.0)
    rig.part("stick", g, BONE)
    g = Geo().blob((fr[0], fr[1] - 0.5, fr[2] + STICK), (3.0, 3.0, 3.2), p=2.2)
    rig.part("stick", g, HIDE)
    tip = (fr[0], fr[1] - 0.5, fr[2] + STICK)
    STICK_TIP = tip
    # a loose copy for the death (hidden; centred on its joint, along +Z at r 0)
    rig.joint("stick_loose", "root", (0.0, fr[1] - 0.5, 0.0), hidden=True)
    g = Geo().capsule((0.0, fr[1] - 0.5, -STICK / 2.0), (0.0, fr[1] - 0.5, STICK / 2.0), 1.1, 1.0)
    rig.part("stick_loose", g, BONE)
    g = Geo().blob((0.0, fr[1] - 0.5, STICK / 2.0 + 2.0), (3.0, 3.0, 3.2), p=2.2)
    rig.part("stick_loose", g, HIDE)
    # team-dyed forearm wraps and a team sash across the belly
    for side, y in (("r", -11.6), ("l", 11.6)):
        g = Geo().capsule((2.6, y, 23.6), (3.2, y, 20.8), 4.0, 3.9)
        rig.part(f"fore_{side}", g, team=True, outline=0.7)
    g = Geo().capsule((8.2, -6.2, 21.0), (-2.0, 9.0, 31.0), 3.4, 3.2)
    g.lathe([(10.4, 0), (11.2, 0.5), (11.2, 3.6), (10.4, 4.0)], (0.5, 0, 17.0), segs=22)
    rig.part("torso", g, team=True, outline=0.7)
    # belt rattles (two gourds on cords at the hip)
    g = Geo().blob((-3.0, -9.8, 17.0), (2.4, 2.0, 3.0), p=2.2).blob((1.2, -10.4, 16.0), (2.0, 1.8, 2.6), p=2.2)
    rig.part("hips", g, RATTLE, outline=0.6)
    # W1: the rattles' dark cords and a painted ring on each gourd (two-tone gourds)
    g = Geo().capsule((-3.0, -10.4, 20.0), (-3.0, -10.4, 19.6), 0.6).capsule((1.2, -10.9, 18.6), (1.2, -10.9, 18.2), 0.6)
    g.lathe([(2.3, 0), (2.55, 0.3), (2.55, 1.0), (2.3, 1.3)], (-3.0, -9.8, 16.6), segs=12, squash=(1.0, 0.85))
    rig.part("hips", g, LEATHER_DK, outline=0)
    rig.track("_foot", "foot_r", (2.0, -5.8, 0.0))
    rig.track("_foot_l", "foot_l", (2.0, 5.8, 0.0))
    ARM_R = body.arm("r", "stick", tip)
    ARM_L = body.arm("l")
    H.pin_head(rig, (-1.74, 57.76), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5 and 3.1): Stripes on the dyed mantle over his
    shoulders (on the cloak his drumming arm covered them; the cloak already wears two painted spots), the
    crescent tied to the cloak's strap between his shoulder blades and standing up behind his back (another spot, as
    2.5 asks of a card that already wears the form: his white skull headdress and antlers are ivory already, and a
    crescent among them was lost, review round 1), and a tassel hanging from its binding that nods with the drumming."""
    rig.mark_spot_at("token", "torso", -6.0, 36.0, 7.5, 4, "stripes", team=True)
    rig.mark_spot("crest", "torso", (-15.0, 0.0, 33.0), 17.0, 7, "crescent", layer="behind", turn=70)
    rig.mark_spot("motion", "torso", (-16.0, 0.0, 31.0), 20.0, 10, "tassel", turn=-10)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, Stone soldier; never on the face or skin): the team drum (its
    shell is the biggest surface he always shows), the cloak's back, the belly sash and the near forearm wrap; a
    strip torn from the cloak's ragged hem."""
    rig.damage_spot_at("drum", "drum", 8.5, 14.5, 7.0, "hide", team=True)   # W1 art gate nit 1: r 7 (6.5)
    rig.damage_spot_at("cloak", "cloak", -11.0, 22.0, 6.0, "hide", team=True)
    rig.damage_spot_at("sash", "torso", -5.0, 27.0, 5.0, "hide", team=True)
    rig.damage_spot_at("wrap", "fore_r", 3.0, 24.0, 5.0, "hide", team=True)
    rig.damage_spot_at("hem", "cloak", -10.0, 15.5, 9.0, "hide", kind="strip", team=True)


ARM_R = ARM_L = STICK_TIP = None


# -- poses ---------------------------------------------------------------------------------
def stick_arm(a, b, c):
    return ARM_R.pose(a, b, c)


def off_arm(a, b):
    return ARM_L.pose(a, b)


def stance():
    # hunched; stick poised over the drum; far hand steadies the drum's rim
    return merge(stick_arm(-45, 20, 50), off_arm(-40, -10), {"torso": {"r": -8}, "head": {"r": 6}})


def _idle(f):
    # item 57 C4: eyes closed through the breath; on the second breath he lifts the stick (key 3) and taps the drum
    # (key 4), the beads jumping a key late
    tap = [0.0, 0.0, 0.2, -0.5, 1.0, 0.3][f]
    lag = [0.0, 0.0, 0.0, 0.2, -0.4, 1.0][f]

    def extra(ctx):
        return {"arm_r": {"r": -7 * tap}, "stick": {"r": -10 * tap},
                "head": {"r": -4 * tap}, "torso": {"rz": 3 * ctx["sh"]}, "beads": {"r": 5 * lag},
                "beard": {"r": 3 * lag}}
    pose = M.idle_v3(f, stance(), extra=extra)
    if f != 3:                       # eyes closed to the rhythm; open as he lifts the stick
        pose = merge(pose, F.expr("blink"))
    return pose


# -- walk v3: G2 hunched trot at ground speed (card 65 x 1.25 = 81.25 lu/s), 8 x 65 ms -------------
RIG = None
SPEED = 81.25
LEGS = {s: G.Leg(f"thigh_{s}", f"shin_{s}", (1.0, y, ANKLE_Z), foot=f"foot_{s}",
                 toe=(4.7, y, 0.4), heel=(-1.4, y, 0.4)) for s, y in (("r", -5.8), ("l", 5.8))}
GAIT = G.Gait(8, 520, SPEED, G.biped_feet(LEGS["l"], LEGS["r"], x_mid=1.4), 0.36,
              lift=6.0, kick=2.0, reach=0.0, toe_off=20.0, early_lift=1.4, drag=0.3, lift_peak=0.38)
for _k, (_leg, _ph, _x, _gz) in list(GAIT.feet.items()):
    GAIT.feet[_k] = (_leg, _ph - 0.03, _x, _gz)


def _walk(f, report=None):
    # the stick taps the drum on each footfall (DOWN frames 1 and 5), the drum and beads bob late
    tap = [0.4, 1.0, -0.3, -0.6][f % 4]

    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return {"body": {"rx": 4 * math.sin(ctx["p"])}, "torso": {"rx": -3 * math.sin(ctx["p"])},
                "arm_r": {"r": -7 * tap}, "stick": {"r": -10 * tap},
                "drum": {"r": 2.5 * lag}, "beads": {"r": 6 * lag}, "beard": {"r": 5 * lag}}
    return M.walk_v3(RIG, f, stance(), GAIT, legs=LEGS, bob=M.BRISK_BOB, sq=M.BRISK_SQ, lean=-6.0,
                     twist=5.0, nod=3.0, extra=extra, report=report)


# 11 unique frames, moves.SMALL_MELEE_MS
#          read small-beat wind HOLD smear lead IMP  rebound recoil place settle
D_A = [-45, -40, 40, 70, 20, -30, -46, -38, -42, -45, -45]
D_B = [20, -10, 110, 130, 60, -5, -8, 25, 15, 20, 20]
D_C = [50, 0, 140, 160, 70, -10, -32, 30, 40, 50, 50]
D_OA = [-40, -40, 45, 75, 25, -30, -42, -36, -20, 10, -40]
D_OB = [-10, -10, 100, 125, 55, -8, -12, -6, 30, 60, -10]
D_T = [-8, -12, 4, 8, -8, -16, -22, -16, -12, -10, -8]
D_Q = [0.0, -0.06, 0.05, 0.1, 0.04, -0.02, -0.16, 0.05, -0.04, 0.0, 0.0]
D_Z = [0.0, -1.0, 1.0, 2.2, 0.5, -0.5, -2.4, 0.4, -0.6, 0.0, 0.0]
D_H = [6, 10, -6, -10, 4, 10, 14, 8, 10, 6, 6]
D_STONE = [0.0, 5.0, 1.0, 0.0, 0.0, 0.0, None, None, None, 0.0, 0.0]
D_DRUM_SZ = [1.0, 0.9, 1.04, 1.0, 1.0, 1.0, 0.8, 1.1, 0.96, 1.0, 1.0]


def _attack_pose(f):
    pose = merge(stick_arm(D_A[f], D_B[f], D_C[f]), off_arm(D_OA[f], D_OB[f]), {
        "torso": {"r": D_T[f]}, "head": {"r": D_H[f]},
        "drum": {"sz": D_DRUM_SZ[f], "sx": 1.0 / max(0.8, D_DRUM_SZ[f]) ** 0.5},
        "thigh_r": {"r": [0, 2, -4, -6, 2, 8, 12, 8, 4, 2, 0][f]},
        "thigh_l": {"r": [0, -2, 4, 6, -2, -6, -10, -6, -3, -1, 0][f]},
        "ring": {"show": f in (6, 7), "s": 1.0 if f == 6 else 1.5, "sz": 1.0 if f == 6 else 0.7},
    }, M.body_about((0, 0, 20), z=D_Z[f], q=D_Q[f]))
    st = D_STONE[f]
    pose["stone"] = {"hide": True} if st is None else {"z": st, "r": 25 * st}
    if f in (2, 3, 4, 5):
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.0}})
    elif f in (6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    elif f == 1:
        pose = merge(pose, F.expr("grit"))
    return pose


def _attack_clip():
    ov = {
        1: [{"kind": "rings", "joint": "drum", "point": DRUM_TOP, "radii_lu": (7.0,), "a0": -20.0, "a1": 70.0}],
        4: [{"kind": "arc", "joint": "stick", "inner": (STICK_TIP[0], STICK_TIP[1], STICK_TIP[2] - 5.0),
             "outer": (STICK_TIP[0], STICK_TIP[1], STICK_TIP[2] + 3.0), "color": HIDE, "taper": 0.2,
             "lines": 2}],
        5: [{"kind": "arc", "joint": "stick", "inner": (STICK_TIP[0], STICK_TIP[1], STICK_TIP[2] - 5.0),
             "outer": (STICK_TIP[0], STICK_TIP[1], STICK_TIP[2] + 3.0), "color": HIDE, "taper": 0.2,
             "lines": 2}],
        6: [{"kind": "rings", "joint": "drum", "point": DRUM_TOP, "radii_lu": (9.0, 15.0, 21.0), "a0": -30.0,
             "a1": 100.0},
            {"kind": "burst", "joint": "drum", "point": DRUM_TOP, "r0_lu": 6.0, "r1_lu": 11.0, "n": 3,
             "a0": 40.0, "arc": 100.0}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov,
                  extra={"holdStep": 3, "holdLoop": [3, 4]})


# -- attack B: the drum overhead, one big two-handed slam (ANIM_SPEC appendix B) -----------------
# unique: 0 = A read, 1 = A small beat, 2 lift (the drum up at the chest), 3 HOLD (the drum high
# over his head, leaning back), 4 the drum coming down (loops with 3 while the wind-up lasts),
# 5 IMPACT (the drum back at the belly, both hands slam the skin, rings), 6 rebound, 7-9 = A
B_SEQ = [0, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9]
#          lift  HOLD  down   IMP  rebound
# Review N1 (2026-10-02): A's hold is a standing figure with the stick up; B must not read the
# same at 62 px. B's hold arches far back on one leg (the near knee pulled up high, the big drum
# held over and behind the head) and the impact drops him to a deep kneel, the drum slammed down
# in front of his knee: a different body level on both key poses.
B_DX = [3.0, -4.0, 2.0, 6.0, 4.0]
B_DZ = [16.0, 46.0, 18.0, 5.0, 6.0]
B_DR = [20, 20, 30, -6, -8]
B_SA = [30, 100, 60, -50, -40]
B_SB = [80, 100, 100, -30, 0]
B_SC = [90, 110, 110, -40, 10]
B_OA = [30, 98, 50, -46, -40]
B_OB = [80, 98, 90, -26, -10]
B_T = [-2, 20, 0, -26, -20]
B_H = [2, -14, 4, 18, 12]
B_Z = [0.8, 3.6, 0.5, -8.0, -6.0]
B_Q = [0.03, 0.10, 0.04, -0.14, 0.05]
B_THR = [2, 72, 10, 80, 70]
B_SHR = [0, -84, -10, -95, -85]
B_THL = [-2, -4, -4, -30, -26]
B_SHL = [0, -6, 0, -70, -60]


def _b_pose(i):
    if i in (0, 1):
        return _attack_pose(i)
    if i >= 7:
        return _attack_pose(i + 1)
    k = i - 2
    pose = merge(stick_arm(B_SA[k], B_SB[k], B_SC[k]), off_arm(B_OA[k], B_OB[k]), {
        "torso": {"r": B_T[k]}, "head": {"r": B_H[k]},
        "drum": {"x": B_DX[k], "z": B_DZ[k], "r": B_DR[k],
                 "sz": 0.82 if k == 3 else 1.0, "sx": 1.1 if k == 3 else 1.0},
        "thigh_r": {"r": B_THR[k]}, "shin_r": {"r": B_SHR[k]},
        "thigh_l": {"r": B_THL[k]}, "shin_l": {"r": B_SHL[k]},
        "ring": {"show": k == 3},
        "stone": {"hide": k >= 3},
    }, M.body_about((0, 0, 20), z=B_Z[k], q=B_Q[k]))
    if k in (0, 1, 2):
        pose = merge(pose, F.expr("o"), {"brow": {"z": 1.0}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.0}})
    return pose


def _attack_b():
    ov = {
        3: [{"kind": "rings", "joint": "drum", "point": DRUM_TOP, "radii_lu": (6.0, 10.0), "a0": 40.0, "a1": 140.0}],
        4: [{"kind": "streak", "joint": "drum", "point": DRUM_TOP, "color": HIDE, "width_lu": 9.0, "from": 3}],
        5: [{"kind": "rings", "joint": "drum", "point": DRUM_TOP, "radii_lu": (10.0, 17.0, 24.0), "a0": -40.0,
             "a1": 120.0},
            {"kind": "burst", "joint": "drum", "point": DRUM_TOP, "r0_lu": 7.0, "r1_lu": 13.0, "n": 4,
             "a0": 30.0, "arc": 120.0},
            {"kind": "dust", "ground": (4.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 24, "spread": 1.2}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 7: ("attack", 8), 8: ("attack", 9), 9: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(10)], M.SMALL_MELEE_MS, impact=5,
                  sequence=B_SEQ, overlays=ov, reuse=reuse, extra={"holdStep": 3, "holdLoop": [3, 4]})


def _hit(k):
    def recoil(a):
        return {"head": {"r": 14 * a}, "torso": {"r": 10 * a},
                "thigh_r": {"r": 14 * max(a, 0)}, "shin_r": {"r": -20 * max(a, 0)},
                "arm_r": {"r": 18 * a}, "stick": {"r": 18 * a}, "arm_l": {"r": 22 * a},
                "brow": {"z": 1.4 * max(a, 0)}, "beard": {"r": 10 * a}}
    return M.hit_v2(k, "light", stance(), recoil, face_hurt=F.expr("squeeze", "o"))


# die (C9, C10): deaths_v3 "d3.rock". The hunched old man sits down hard on his rump, rolls back over the drum (his
# round middle) with the feet in the air, rocks a little way forward and sinks back onto his back, both arms round the drum; the
# stick leaves his fist as he rolls and falls on its own arc. Not the Bolas Thrower's wobble-and-sit: no wobble, a
# roll and a rock instead of a slump. The rock decays (R5 review): he rolls onto his shoulders, rocks a little way
# forward and sinks back to rest on his back, his weight on the ground, rather than sitting back up unsupported
DIE_NAME = "d3.rock"
DIE_OVER = {6: dict(r=50.0, q=0.02), 7: dict(r=61.0, q=-0.03)}
DIE_CZ = 24.0
# his back is long and his cloak hangs below the seat, not the Friar's ball: settle each rolled pose onto the ground
# (measured: the lowest point of the body per pose, 0 = on the ground)
DIE_DZ = [0.0, 0.0, 0.0, 2.0, -2.0, -5.6, -1.6, -2.0]
DIE_TEMPO = D3.M.tempo_for(SLUG, "die", DIE_NAME)
STICK_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=4, start=(-32.0, 30.5), v0=(-40.0, 60.0), floor_z=2.6,
                          r0=140.0, spin_dps=-300.0, g=1500.0, bounce=0.18, lie_at=90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        sit = ctx["sit"]
        roll = max(0.0, D3.pose(DIE_NAME, kk, DIE_OVER)["r"] - 10.0) / 52.0
        out = {
            # the knees ride up as he rolls (legs out straight would widen the sheet past its budget)
            "thigh_r": {"r": 46.0 * roll}, "shin_r": {"r": -64.0 * roll},
            "thigh_l": {"r": 46.0 * roll}, "shin_l": {"r": -64.0 * roll},
            "drum": {"r": -14 * sit}, "stone": {"hide": True},
            "beard": {"r": 18 * ctx["flail"] - 10 * roll}, "beads": {"r": 20 * ctx["flail"]},
            "stick": {"r": 30 * ctx["flail"]}, "body": {"z": DIE_DZ[kk]},
        }
        out = merge(out, off_arm(-40 + 30 * sit, -10 + 40 * sit))      # the far arm hugs the drum
        if STICK_FALL[kk] is not None:
            x, z, r = STICK_FALL[kk]
            out = merge(out, {"stick": {"hide": True}, "stick_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    base = {j: v for j, v in stance().items() if j not in ("arm_l", "fore_l")}
    return D3.biped(k, DIE_NAME, base, HEIGHT_LU, extra=extra, center_z=DIE_CZ, skip=("arm_l", "fore_l"), over=DIE_OVER,
                    face=lambda kk, c: (F.expr("squeeze", "o") if kk == 0 else
                                        merge(F.expr("o"), {"brow": {"z": 1.4}}) if kk < c else
                                        F.expr("spiral", "tongue")))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {3: [M.ground_dust(land, size_lu=8.5, seed=37, puffs=3, spread=1.2, soft=True)]}
    c = D3.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov,
                    over=DIE_OVER)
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
