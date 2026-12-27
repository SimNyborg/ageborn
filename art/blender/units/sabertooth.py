"""Sabertooth: Stone Age epic skirmisher (DESIGN A5.2), quadruped rig (A11). Bite, ~60 lu.

Look (A11): a chunky, front-heavy sabre-toothed cat: big head with a pale muzzle, angry eyes
and two long ivory sabre fangs (the silhouette), heavy forelegs and big paws, a sloping back
with dark tiger stripes and a stubby bobtail. It wears a team war pelt strapped over its
back and a team collar hung with bone teeth. It moves in a bounding gallop with a flexing
spine (fast: 100 lu/s). Shaped anatomy: shoulder blades and haunch masses on the legs, big
paws with toe notches, cheek ruffs, whiskers, a team collar with a bone tag.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_quad_v3 (item 57 C4, idle.medium): two breaths, the weight rocking fore and aft, the tail
          swinging with it; on the second it lifts the near paw and licks it (tongue out), blink
  walk    walk v3 (ANIM_SPEC G4): a rotary bounding gallop with a flight phase, planted paws
  attack_b  crouch and pounce bite
  attack_c  a single fast paw swipe
  attack  REAR-UP CLAW RAKE: a butt-wiggle crouch, rears up roaring, rakes down with one paw
          then the other (three-line claw smears), and bites on the second swipe (impact),
          then shakes its head
  hit     moves.hit_beast_v2 medium (C3): head shake, hind hop
  die     moves.die_heavy "belly" (C2, heavy.m) with its own momentum (C10): struck mid-stride, the forelegs give
          and it ploughs on forward on its chest, the chin and the sabres furrowing the dirt, the tail lashing once
          before it goes limp; X eyes, tongue out
  ready   (C6, moves.ready_quad_v1) crouched low on the forelegs, the sabres bared, the tail lashing
"""
import math

from ageborn_art import colors as CC
from ageborn_art import face as F
from ageborn_art import gait as G
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art.anim import merge, squash
from ageborn_art.geometry import Geo
from ageborn_art.rigs_stone import Quad, bound
from units import stone_w1 as W1

SLUG = "sabertooth"
GAIT_NAME = "quad"
NAME = "Sabertooth"
HEIGHT_LU = 60
YAW_DEG = -10.0
CANVAS = (296, 212)
FEET = (122, 194)
ANCHORS = {"head": (8, 58), "hitCenter": (0, 28)}
NO_RETIME = True
WHISKER = "#F4EEDC"

FUR = "#A88A68"
FUR_DK = "#8C7358"
STRIPE = "#5E4E40"
CREAM = "#DCCDB2"
NOSE = "#3E3230"
IVORY = "#F1E9D2"
STRAP = "#6B5646"
BONE = "#EDE3C8"
EYE = "#F4E9C6"
PUPIL = "#221C19"
MOUTH = "#5A2E2E"

FANG_TIP = (36.0, -3.8, 22.5)
# W1 (the detail standard)
IVORY_DK = "#CFC3A6"      # the sabres' roots (two-tone fangs: darker roots, the polished tips lighter)
CLAW = "#4A3E36"          # claws with lighter tips (IVORY)

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = W1.HIGHLIGHT_BEAST
LOOK_SHADE = W1.SHADE_BEAST
LOOK_RIM = W1.RIM_BEAST
MATERIAL_KINDS = W1.kinds({FUR: "fur", FUR_DK: "fur", STRIPE: "fur", CREAM: "fur", NOSE: "hide", IVORY: "bone",
                           IVORY_DK: "bone", STRAP: "leather", BONE: "bone", CLAW: "bone", "team": "hide"})

# -- skin: Fossil Sabertooth (DESIGN A5.8, epic; "fossil bone look, amber eyes") ---------------------------------
# Same joints, trackers, poses and clips. The coat becomes pale fossil bone (the stone kind: cracks and chips), the
# tiger stripes dark fossil bands, a rib cage of dark bands down the flank and a spine line, amber eyes; the team
# pelt, collar and bone teeth stay.
F_BONE = "#DCD2BA"
F_BONE_DK = "#B8AC92"
F_BAND = "#6E6152"
F_CREAM = "#EAE2D0"
AMBER = "#E2AE5A"         # the amber eyes (saturation 0.60: a small accent, far under the 10% colour rule)
SKINS = {"fossil_sabertooth": {
    "kinds": W1.kinds({F_BONE: "stone", F_BONE_DK: "stone", F_BAND: "stone", F_CREAM: "bone"}),
    "palette": {FUR: F_BONE, FUR_DK: F_BONE_DK, STRIPE: F_BAND, CREAM: F_CREAM, EYE: AMBER,
                CC.scale(FUR_DK, 0.8): CC.scale(F_BONE_DK, 0.8), CC.scale(STRIPE, 0.8): CC.scale(F_BAND, 0.8)}}}


def _leg(rig, name, p0, p1, front):
    x0, y, z0 = p0
    x1, _, z1 = p1
    col = FUR if y < 0 else FUR_DK
    g = Geo().capsule(p0, p1, 7.6 if front else 7.4, 5.0 if front else 4.4)
    # shoulder blade (front) or haunch (back) mass
    g.blob((x0 + (1.5 if front else -1.0), y * 0.8, z0 - 4.5), (7.6 if front else 8.2, 5.2, 8.0), p=2.2)
    rig.part(f"leg_{name}", g, col)
    g = Geo().capsule(p1, (x1 + (1.2 if front else 0.4), y, 4.2), 5.0 if front else 3.8, 4.2)
    g.blob((x1, y, z1), (5.4, 5.0, 4.4), p=2.2)   # elbow / hock
    rig.part(f"leg_{name}2", g, col)
    px = x1 + (3.0 if front else 1.8)
    g = Geo().blob((px, y, 2.9), (6.8 if front else 5.4, 5.0, 3.1), p=2.4, taper=(1.0, 0.8))
    for dz in (-1.2, 1.2):   # toe bumps
        g.blob((px + (5.6 if front else 4.4), y - 1.0 if y < 0 else y + 1.0, 2.6 + dz), (1.9, 2.2, 1.5), p=2.2)
    rig.part(f"leg_{name}2", g, CREAM if y < 0 else FUR_DK)
    # W1: tiger stripes round the legs (markings of 3 lu, the far legs' 20% darker) and the near paws' claws
    g = Geo()
    for t, w in ((0.3, 1.5), (0.62, 1.4)):
        cx, cz = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
        g.capsule((cx + 1.2, y - 6.2 if y < 0 else y - 4.6, cz + 1.4), (cx - 1.4, y - 5.4 if y < 0 else y - 3.8,
                                                                       cz - 2.4), w, w * 0.6)
    rig.part(f"leg_{name}", g, STRIPE if y < 0 else CC.scale(STRIPE, 0.8), outline=0)
    if y < 0:
        W1.claws(rig, f"leg_{name}2", [((px + (6.4 if front else 5.0), y - 1.6, 3.2 + dz), (1.0, -0.5))
                                       for dz in (-1.4, 0.0, 1.4)], CLAW, IVORY, r=0.9, length=2.8)


def build(rig):
    global CLAWS, RIG, LEGS
    RIG = rig
    q = Quad(rig, trunk=(0, 29), front_x=13.0, back_x=-14.0, leg_y=6.0, shoulder_z=30.0,
             hip_z=28.0, knee_z=14.0, hock_z=13.0, knee_dx=0.5, hock_dx=-3.0, far_dx=-3.0)
    rig.rest_scale["body"] = 1.08
    LEGS = {}
    for name in ("fl", "bl", "fr", "br"):
        p0, p1, _ = q.legs[name]
        _leg(rig, name, p0, p1, name[0] == "f")
        LEGS[name] = G.Leg(f"leg_{name}", f"leg_{name}2", (p1[0] + 1.5, p1[1], 0.6),
                           bend=1.0 if name[0] == "f" else -1.0)
        rig.track(f"_foot_{name}", f"leg_{name}2", (p1[0] + 1.5, p1[1], 0.4))

    # body: deep chest, sloping back, lean haunch; cream belly and chest
    g = Geo().blob((9, 0, 33), (13, 10.5, 12.5), p=2.2)
    g.blob((-4, 0, 31), (15, 9.6, 9.6), p=2.2)
    g.blob((-14, 0, 30), (9.5, 9.8, 10), p=2.2)
    rig.part("trunk", g, FUR)
    g = Geo().blob((12, 0, 27.5), (9, 8.6, 7.5), p=2.2).blob((-1, 0, 24.5), (11, 7.4, 3.6), p=2.4)
    rig.part("trunk", g, CREAM)
    # stripes over the back and haunch (curved slabs on the surface, near side mostly)
    g = Geo()
    for x, z, h in ((-19.0, 36.5, 7.5), (-13.5, 38.5, 9.0), (-8.0, 39.5, 8.0), (18.0, 42.0, 7.0)):
        g.capsule((x + 1.5, -9.6, z), (x - 1.0, -8.2, z - h), 1.5, 0.6)
        g.capsule((x + 1.5, -5.0, z + 2.8), (x + 1.5, 5.0, z + 2.8), 1.5, 1.5)
    rig.part("trunk", g, STRIPE, outline=0)
    # team war pelt over the back with a ragged hem, a strap, bone toggles
    g = Geo().blob((0.5, 0, 32.5), (18.6, 12.8, 11.6), p=3.2)
    g.clip((0, 0, 21.5), (0, 0, -1))
    for x in (-11.0, -5.5, 0.0, 5.5, 11.0):
        g.lathe([(2.6, 0), (0, -4.4)], (x, -11.6, 22.0), segs=8)
    pelt_face = F.Face(rig, "trunk", [g])
    rig.part("trunk", g, team=True)
    # W1: the war pelt in two tones: a team-dark band along its hem (in pieces round the barrel) and four tiger
    # stripes painted on its flank, clear of the tear's centre (1.8 x 6 lu; two round spots side by side read as a
    # face), still team
    hem = [(-15.0, 24.4), (-9.0, 24.0), (-3.0, 23.9), (3.0, 24.0), (9.0, 24.3), (14.0, 24.8)]
    W1.stripes(rig, "trunk", pelt_face, [[a, b] for a, b in zip(hem, hem[1:])], w=2.6)
    for x0 in (-11.6, -7.6, 4.6, 8.6):
        W1.seam(rig, "trunk", pelt_face, [(x0, 38.0), (x0 + 2.2, 32.0)], w=1.8, team=True)
    g = Geo().lathe([(0, -0.1), (11.0, 0), (11.6, 2.2), (0, 2.3)], (-10.0, 0, 31.5), (-9.0, 0, 31.5),
                    segs=22, squash=(1.1, 1.0))
    g.clip((0, 0, 20.0), (0, 0, -1))
    rig.part("trunk", g, STRAP, outline=0.7)

    # neck, collar and head
    rig.joint("neck", "trunk", (17, 0, 38))
    rig.joint("head", "neck", (24, 0, 43), scale=1.22)  # a big readable head (fangs)
    g = Geo().blob((19, 0, 40), (8.6, 9.4, 9.6), p=2.2)
    rig.part("neck", g, FUR)
    # W1: a dark scruff of fur clumps on the nape (a breaker on the top line, 3-4 lu)
    g = Geo()
    for x, z, L in ((13.6, 44.6, 4.4), (16.6, 47.0, 4.8), (19.6, 48.6, 4.2)):
        g.lathe([(2.3, 0), (1.2, L * 0.55), (0, L)], (x, 0, z - 1.4), (x - 2.6, 0, z + L - 1.8), segs=8,
                squash=(1.0, 0.7))
    rig.part("neck", g, FUR_DK, finish="hair", outline=0.5)
    g = Geo().lathe([(9.4, 0), (10.8, 0.8), (10.8, 4.6), (9.2, 5.4)], (16.0, 0, 35.5), (20.5, 0, 44.5),
                    segs=22)
    rig.part("neck", g, team=True, outline=0.8)
    g = Geo()
    for dy, dz in ((-6.5, 0), (-2.5, -1.0), (2.0, -1.0)):
        g.lathe([(1.6, 0), (1.2, 2.0), (0, 4.4)], (22.5, dy - 1.8, 38.5 + dz), (23.8, dy - 1.9, 33.8 + dz), segs=8)
    rig.part("neck", g, BONE, finish="gloss", outline=0.6)
    g = Geo().blob((26.5, 0, 46), (10.4, 9.8, 7.4), p=2.25)
    g.blob((33.0, 0, 42.2), (6.4, 7.0, 4.6), p=2.2)           # muzzle
    HEAD = g
    HEAD_BVH_EXTRA = Geo().blob((34.0, -2.0, 41.0), (4.4, 5.2, 3.8), p=2.2)
    from ageborn_art.face import Face as _Face
    _pre = _Face(rig, "head", [g, HEAD_BVH_EXTRA])
    HEAD_BVH_EXTRA.bm.free()
    rig.part("head", g, FUR)
    g = Geo()
    for y in (-1, 1):                                          # pointed cheek tufts
        g.lathe([(4.4, 0), (3.0, 4.0), (0, 9.0)], (24.0, 7.5 * y, 43.0), (17.5, 13.5 * y, 39.5), segs=10,
                squash=(1.0, 0.6))
    rig.part("head", g, CREAM, finish="hair")
    g = Geo().blob((34.0, -2.0, 41.0), (4.4, 5.2, 3.8), p=2.2)
    rig.part("head", g, CREAM)
    g = Geo().blob((38.0, -0.6, 44.2), (2.2, 2.6, 1.8), p=2.2)
    rig.part("head", g, NOSE, outline=0.6)
    g = Geo()
    for y in (-1, 1):
        g.lathe([(3.6, 0), (2.2, 2.6), (0, 5.8)], (21.5, 7.0 * y, 51.0), (19.5, 9.5 * y, 57.5), segs=10,
                squash=(1.0, 0.5))
    rig.part("head", g, FUR_DK)
    g = Geo()
    for x, z in ((25.0, 55.0), (21.0, 54.0)):
        g.capsule((x + 1, -2.0, z), (x - 2.5, -8.5, z - 3.0), 1.1, 0.5)
    rig.part("head", g, STRIPE, outline=0)
    g = Geo().capsule((29.6, -8.8, 50.4), (35.2, -5.4, 48.6), 1.6, 1.2)
    rig.part("head", g, STRIPE, finish="hair", outline=0.6)
    eye = Geo().blob((32.0, -6.9, 47.4), (3.5, 2.2, 2.8))
    pup = Geo().blob((34.2, -7.8, 47.2), (1.1, 1.0, 2.2))
    face = _pre
    face.trees += [F.BVHTree.FromBMesh(eye.bm), F.BVHTree.FromBMesh(pup.bm)]
    rig.part("head", eye, EYE, highlight=False)
    rig.joint("pupils", "head", (34.2, -7.8, 47.2))
    rig.part("pupils", pup, PUPIL, outline=0)
    face.eye_marks([(34.0, 47.4)], 2.8, FUR)
    g = Geo()   # whiskers
    c = face.hit(35.5, 42.2)
    for v, d in ((1.2, 0.8), (0.0, 0.0), (-1.2, -0.8)):
        face.stroke(g, c, [(0.0, v), (5.5, v + d * 1.6)], 0.9, 0.3)
    rig.part("head", g, WHISKER, highlight=False, outline=0)
    # sabre fangs from the upper jaw
    g = Geo()
    for y in (-3.6, 3.2):
        g.lathe([(2.5, 0), (2.4, 5.0), (1.9, 11.0), (1.0, 15.5), (0, 17.6)], (33.4, y, 40.0),
                (FANG_TIP[0], y, FANG_TIP[2]), segs=12)
    rig.part("head", g, IVORY, finish="gloss")
    # W1: the sabres' stained roots (a 4 lu collar in a darker ivory: two-tone fangs, the tips stay brightest)
    g = Geo()
    for y in (-3.6, 3.2):
        g.lathe([(2.75, 0), (2.7, 2.2), (2.62, 4.4), (2.4, 4.6)], (33.4, y, 40.0), (FANG_TIP[0], y, FANG_TIP[2]),
                segs=12)
    rig.part("head", g, IVORY_DK, finish="gloss", outline=0.4)
    rig.track("fangTip", "head", FANG_TIP)

    # lower jaw, opens wide; the mouth's inside shows
    rig.joint("jaw", "head", (27.0, 0, 39.5))
    g = Geo().blob((31.5, 0, 37.2), (6.4, 5.4, 2.6), p=2.2)
    rig.part("jaw", g, CREAM)
    g = Geo().blob((31.0, 0, 39.4), (6.0, 5.0, 1.4), p=2.2)
    rig.part("jaw", g, MOUTH, outline=0, highlight=False)
    jaw = Geo().blob((31.5, 0, 37.2), (6.4, 5.4, 2.6), p=2.2)
    jface = F.Face(rig, "jaw", [jaw])
    jaw.bm.free()
    jface.mouths((35.0, 36.8), 5.0)
    # a bone tag hanging from the collar
    rig.secondary("tag", "neck", (22.0, -9.5, 36.0), (23.0, -10.0, 29.0), max_deg=25, gain=1.4)
    g = Geo().capsule((22.0, -9.8, 36.0), (22.6, -10.0, 32.5), 0.6)
    g.blob((22.8, -10.2, 30.4), (2.4, 1.0, 2.8), p=2.4)
    rig.part("tag", g, BONE, outline=0.6)

    # stubby bobtail
    rig.secondary("tail", "trunk", (-22, 0, 36), (-29, 0, 38), max_deg=20, gain=1.3)
    g = Geo().capsule((-22, 0, 36), (-28.5, 0, 38.5), 3.0, 2.2)
    rig.part("tail", g, FUR)
    g = Geo().blob((-29.0, 0, 38.8), (2.6, 2.4, 2.4), p=2.2)
    rig.part("tail", g, STRIPE, finish="hair")
    if getattr(rig, "skin", None) == "fossil_sabertooth":
        # Fossil Sabertooth: a rib cage of dark fossil bands down the near flank below the pelt, a spine line on
        # the haunch and the shoulder (3 lu bands; the stripes above are recoloured by the palette)
        g = Geo()
        for x in (-6.0, -1.5, 3.0, 7.5):
            g.capsule((x + 1.4, -10.4, 25.6), (x - 0.6, -9.0, 19.8), 1.5, 0.8)
        g.capsule((-22.0, -4.0, 39.6), (-15.0, -5.6, 40.4), 1.4, 1.4)
        rig.part("trunk", g, F_BAND, outline=0)
    fx_, fz_ = q.legs["fr"][1][0] + 3.0 + 6.5, 2.9
    CLAWS = {"fr": [(fx_, -7.0, fz_ + 2.2), (fx_ + 0.8, -7.0, fz_), (fx_, -7.0, fz_ - 2.2)]}
    fl = q.legs["fl"][1][0] + 3.0 + 6.5
    CLAWS["fl"] = [(fl, 7.0, fz_ + 2.2), (fl + 0.8, 7.0, fz_), (fl, 7.0, fz_ - 2.2)]
    # damage spots (queue item 40; art/blender/README.md, spot_preview.py): never on the face or skin
    # the team blanket, scuffs on the near legs' hide below it, a crack in a sabre fang; a strip torn from the
    # blanket's fringe; breath puffs from the nose at the last stage
    if getattr(rig, "skin", None) is not None:     # a skin uses its unit's damage entry (W0 COMMON C1)
        return
    rig.damage_spot_at("blanket", "trunk", 0.0, 34.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("haunch", "leg_br", -18.0, 22.0, 5.5, "hide")
    rig.damage_spot_at("foreleg", "leg_fr", 14.0, 15.0, 5.0, "hide")
    rig.damage_spot_at("fang", "head", 39.0, 30.0, 5.0, "stone", fill="#F1E9D2")
    rig.damage_spot_at("fringe", "trunk", -2.0, 20.0, 8.0, "cloth", kind="strip", team=True)
    rig.damage_spot("breath", "head", (41.0, -1.0, 44.0), 4.0, "breath", kind="emit", normal=(1, 0, 0))
    _mark_spots(rig)                           # level marks (P3 2.5)


CLAWS = None


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5 and 3.1): Stripes across the team war pelt, the crescent strapped on the brow, a tassel on the collar."""
    rig.mark_spot_at("token", "trunk", -10.0, 38.0, 10.0, 4, "stripes", team=True)
    rig.mark_spot_at("crest", "head", 30.0, 60.0, 14.0, 7, "crescent", turn=-15, surface=False)
    rig.mark_spot_at("motion", "neck", 18.0, 44.0, 18.0, 10, "tassel", surface=False)

# -- poses ---------------------------------------------------------------------------------
def _idle(f):
    # item 57 C4 (moves.idle_quad_v3, idle.medium): two breaths, the weight rocking fore and aft; on the second it
    # lifts the near paw (key 3) and licks it with its eyes shut (key 4), then sets it down (key 5)
    lick = [0.0, 0.0, 0.0, 0.7, 1.0, 0.3][f]

    def extra(ctx):
        out = {"trunk": {"r": 3 * lick}, "neck": {"r": -18 * lick}, "head": {"r": -12 * lick},
               "jaw": {"r": -8 * lick}, "leg_fr": {"r": 55 * lick}, "leg_fr2": {"r": -85 * lick},
               "tail": {"r": [0, 12, 20, -6, -12, 4][f]}}
        if lick > 0.9:
            out = merge(out, F.expr("blink", "tongue", mouth=None))
        return out
    return M.idle_quad_v3(f, bob=1.0, extra=extra, face_blink=F.expr("blink"), blink=1)


# -- walk v3: G4 rotary bounding gallop, card 100 x 1.25 = 125 lu/s, 8 x 70 ms ----------------------
# the hind pair pushes off, a stretched flight, the fore pair lands and gathers (a short second
# flight); each paw is planted 28% of the cycle; the spine flexes about 9 degrees
RIG = None
LEGS = None
SPEED = 125.0
GAIT = None
GALLOP = {"bl": 0.0, "br": 0.125, "fl": 0.5, "fr": 0.625}   # touchdowns on frames


def _gait():
    global GAIT
    if GAIT is None:
        GAIT = G.Gait(8, 560, SPEED, G.quad_feet(LEGS, GALLOP, scale=1.08,
                                                 x_off={"fr": 1.0, "fl": 1.0, "br": -1.0, "bl": -1.0}),
                      0.28, lift=7.0, kick=3.0, reach=3.0, toe_off=0.0, heel_strike=0.0)
    return GAIT


def _walk(f, report=None):
    g = _gait()

    def extra(ctx):
        p = ctx["p"]
        return {"neck": {"r": -6.0 * math.cos(p - 0.6)}, "head": {"r": 4.0 * math.cos(p - 1.0)},
                "tail": {"r": 14 * math.cos(p - 1.4)}}
    return G.quad_walk(RIG, f, g, {}, base_z=-5.8, bob=4.2, beats=1, low_at=0.3, pitch=8.0,
                       pitch_phase=1.2, roll=1.5, extra=extra, report=report)


# 11 unique frames, moves.SMALL_MELEE_MS
#          read wiggle rear HOLD rake1 rake2 BITE shake recoil settle settle
C_X = [-1.0, -3.0, -4.0, -5.0, 1.0, 5.0, 9.0, 8.0, 6.0, 3.0, 0.5]
C_Z = [-1.0, -4.0, 1.0, 4.0, 3.0, 0.5, -2.5, -1.5, -1.0, -0.3, 0.0]
C_R = [-2, -8, 16, 34, 22, 8, -6, -4, -3, -1, 0]
C_Q = [-0.04, -0.12, 0.06, 0.12, 0.06, 0.0, -0.16, -0.06, -0.04, 0.0, 0.0]
C_N = [-4, 6, 4, 8, -14, -20, -22, -16, -10, -4, 0]
C_H = [-2, 8, 10, 18, -8, -16, -18, -12, -6, -2, 0]
C_J = [0, -6, -30, -44, -36, -40, 0, -4, -6, -2, 0]
C_FR = [(-4, 0), (-10, 0), (60, -70), (95, -60), (20, -40), (0, 0), (-4, 0), (-2, 0), (0, 0), (0, 0), (0, 0)]
C_FL = [(-2, 0), (-8, 0), (45, -60), (80, -70), (90, -60), (15, -30), (-2, 0), (-2, 0), (0, 0), (0, 0), (0, 0)]
C_BR = [(4, 8), (18, 30), (-6, 10), (-20, 10), (-18, 8), (-16, 8), (-20, 10), (-14, 8), (-8, 4), (-2, 0), (0, 0)]
C_BL = [(2, 6), (16, 28), (-4, 8), (-16, 8), (-14, 6), (-12, 6), (-16, 8), (-10, 6), (-6, 3), (-1, 0), (0, 0)]
C_TAIL = [0, 30, 10, -10, -20, -10, 0, 10, 5, 0, 0]


def _attack_pose(f):
    pose = merge(M.body_about((0, 0, 30), x=C_X[f], z=C_Z[f], q=C_Q[f]), {
        "trunk": {"r": C_R[f]},
        "neck": {"r": C_N[f]}, "head": {"r": C_H[f], "rx": [0, 0, 0, 0, 0, 0, 0, 12, -8, 0, 0][f]},
        "jaw": {"r": C_J[f]},
        "leg_fr": {"r": C_FR[f][0]}, "leg_fr2": {"r": C_FR[f][1]},
        "leg_fl": {"r": C_FL[f][0]}, "leg_fl2": {"r": C_FL[f][1]},
        "leg_br": {"r": C_BR[f][0]}, "leg_br2": {"r": C_BR[f][1]},
        "leg_bl": {"r": C_BL[f][0]}, "leg_bl2": {"r": C_BL[f][1]},
        "tail": {"r": C_TAIL[f]},
    })
    if f == 1:   # butt wiggle
        pose["trunk"]["rz"] = 6
    return pose


def _attack_clip():
    ov = {
        4: [{"kind": "claw", "joint": "leg_fr2", "points": CLAWS["fr"], "color": "#FFFFFF", "width_lu": 2.6,
             "white": 0.0}],
        5: [{"kind": "claw", "joint": "leg_fl2", "points": CLAWS["fl"], "color": "#FFFFFF", "width_lu": 2.6,
             "white": 0.0}],
        6: [{"kind": "burst", "joint": "head", "point": FANG_TIP, "r0_lu": 6.0, "r1_lu": 11.0, "n": 4,
             "a0": -40.0, "arc": 120.0},
            {"kind": "dust", "ground": (20.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 21}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov)


def _cat(x, z, q, r, n, h, j, fr, fl, br, bl, tail=0.0, rz=0.0):
    pose = merge(M.body_about((0, 0, 30), x=x, z=z, q=q), {
        "trunk": {"r": r, "rz": rz},
        "neck": {"r": n}, "head": {"r": h}, "jaw": {"r": j},
        "leg_fr": {"r": fr[0]}, "leg_fr2": {"r": fr[1]},
        "leg_fl": {"r": fl[0]}, "leg_fl2": {"r": fl[1]},
        "leg_br": {"r": br[0]}, "leg_br2": {"r": br[1]},
        "leg_bl": {"r": bl[0]}, "leg_bl2": {"r": bl[1]},
        "tail": {"r": tail},
    })
    return pose


# -- attack B: crouch and pounce bite (ANIM_SPEC appendix B) ---------------------------------------
# unique: 0 = A read, 1 = A butt wiggle, 2 HOLD (flattened low, hind legs coiled, eyes on the target),
# 3 leap (stretched in the air, forelegs reaching, jaws wide), 4 IMPACT (lands biting, squash),
# 5-8 = A head shake, recoil, settle
B_SEQ = [0, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8]


def _b_pose(i):
    if i in (0, 1):
        return _attack_pose(i)
    if i >= 5:
        return _attack_pose(i + 2)
    if i == 2:
        return _cat(-5.0, -7.0, -0.10, -4, -6, -2, 0, (-24, 30), (-20, 26), (30, 50), (28, 46), tail=24)
    if i == 3:
        return _cat(8.0, 10.0, 0.10, -6, 6, 8, -40, (70, -20), (60, -14), (-40, 16), (-36, 12), tail=-10)
    return _cat(13.0, -3.0, -0.16, -10, -18, -16, 0, (20, -6), (14, -4), (-24, 10), (-20, 8), tail=6)


def _attack_b():
    ov = {
        2: [{"kind": "dust", "ground": (-14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 25, "dir": -1.0}],
        3: [{"kind": "streak", "joint": "head", "point": FANG_TIP, "color": CREAM, "width_lu": 9.0,
             "white": 0.4, "from": 2},
            {"kind": "dust", "ground": (-16.0, 0.0), "size_lu": 7.0, "puffs": 4, "seed": 26, "dir": -1.0}],
        4: [{"kind": "burst", "joint": "head", "point": FANG_TIP, "r0_lu": 6.0, "r1_lu": 12.0, "n": 5,
             "a0": -50.0, "arc": 140.0},
            {"kind": "dust", "ground": (26.0, 0.0), "size_lu": 8.0, "puffs": 4, "seed": 27, "spread": 1.0}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 5: ("attack", 7), 6: ("attack", 8), 7: ("attack", 9),
             8: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(9)], M.SMALL_MELEE_MS, impact=4,
                  sequence=B_SEQ, overlays=ov, reuse=reuse)


# -- attack C: a single fast paw swipe --------------------------------------------------------------
# unique: 0 = A read, 1 wind (the near paw lifts, the head ducks), 2 HOLD (a low stalking crouch:
# chest near the ground, haunches loaded, the near paw cocked tight at the chest, snarling), 3 smear
# (the paw lashes out level), 4 IMPACT (paw down and across, claw marks), 5 follow-through,
# 6-7 = A settle. Review N1 (2026-10-02): A's hold rears up, so C's hold stays low.
C_SEQ = [0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7]


def _c_pose(i):
    if i == 0:
        return _attack_pose(0)
    if i >= 6:
        return _attack_pose(i + 3)
    tab = [
        (-2.0, -2.5, -0.06, -4, -8, -6, -10, (30, -60), (-6, 4), (14, 22), (12, 20), 14, 4),
        (-4.0, -4.5, -0.10, -8, -16, -10, -30, (58, -112), (-10, 8), (20, 34), (18, 30), 26, 8),
        (3.0, -2.0, 0.04, -2, -8, -10, -36, (62, -18), (-4, 2), (-8, 8), (-6, 6), -4, -4),
        (6.0, -2.0, -0.12, -6, -14, -12, -24, (-10, -6), (-6, 0), (-14, 8), (-12, 6), -10, -8),
        (5.0, -1.0, -0.03, -3, -8, -6, -8, (-4, -2), (-2, 0), (-8, 4), (-6, 4), 0, -4),
    ][i - 1]
    x, z, q, r, n, h, j, fr, fl, br, bl, tail, rz = tab
    return _cat(x, z, q, r, n, h, j, fr, fl, br, bl, tail=tail, rz=rz)


def _attack_c():
    ov = {
        3: [{"kind": "claw", "joint": "leg_fr2", "points": CLAWS["fr"], "color": "#FFFFFF", "width_lu": 2.8,
             "white": 0.0, "from": 2}],
        4: [{"kind": "claw", "joint": "leg_fr2", "points": CLAWS["fr"], "color": "#FFFFFF", "width_lu": 2.4,
             "white": 0.0, "t0": 0.4},
            {"kind": "burst", "joint": "leg_fr2", "point": CLAWS["fr"][1], "r0_lu": 5.0, "r1_lu": 10.0, "n": 4,
             "a0": -40.0, "arc": 120.0},
            {"kind": "dust", "ground": (22.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 28, "spread": 0.8}],
    }
    reuse = {0: ("attack", 0), 6: ("attack", 9), 7: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(8)], M.SMALL_MELEE_MS, impact=4,
                  sequence=C_SEQ, overlays=ov, reuse=reuse)


def _hit(k):
    def recoil(a, shake):
        return {"body": dict(squash(-0.1 * max(a, 0)), x=-4.0 * max(a, 0) + 1.0 * min(a, 0)),
                "trunk": {"r": 5 * a},
                "neck": {"r": 12 * a}, "head": {"r": 8 * a + 6 * shake, "rx": 14 * shake},
                "jaw": {"r": -18 * max(a, 0)},
                "leg_br": {"r": -12 * max(a, 0)}, "leg_bl": {"r": -10 * max(a, 0)},
                "leg_br2": {"r": 16 * max(a, 0)}, "leg_bl2": {"r": 14 * max(a, 0)},
                "leg_fr": {"r": -8 * a}, "tail": {"r": 25 * a}}
    return M.hit_beast_v2(k, "medium", {}, recoil, face_hurt=F.expr("squeeze"))


# die: moves.die_heavy "belly" (C2) on heavy.m at the quick end of its tempo, with the cat's own momentum (C10): it
# is struck mid-stride, the forelegs give and it ploughs on forward on its chest (SKID), the chin and the sabres
# furrowing the dirt, the hinds still pushing; the tail lashes once on the contact and then goes limp. The Tuskback
# and the Cave Pup also end on the belly but drop where they stand; only this one slides
DIE_NAME = "heavy.m"
DIE_END = "belly"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
CENTER = (0, 0, 30.0)
DIE_LIE_Z = 19.5
SKID = [0.0, 1.0, 4.0, 9.0, 14.0, 16.0, 17.0, 17.0]     # lu forward along the ground per unique pose (of 8)
TAIL_LASH = [10.0, 0.0, -10.0, 24.0, 40.0, -18.0, -8.0, -10.0]
FOLD_KNEEL_F = (-8.0, 13.0)
FOLD_LIE_F = (6.0, 9.0)        # on the belly the forepaws reach out ahead, as if still running
FOLD_LIE_H = (-8.0, 6.0)


def _ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def _die_pose(k):
    c = M.heavy_ctx(k, DIE_END)
    bf, bh, head, gr = c["bf"], c["bh"], c["head"], c["ground"]
    struck = 1.0 if k == 0 else 0.0
    pose = merge(M.die_heavy(k, CENTER, lie_z=DIE_LIE_Z, height=HEIGHT_LU, end=DIE_END), {
        "body": {"x": SKID[k]},
        "neck": {"r": 14 * struck - 8 * head - 6 * bf},
        "head": {"r": 8 * struck - 10 * head + 4 * bf},
        "jaw": {"r": -20},
        "tail": {"r": TAIL_LASH[k]},
    })
    targets = {}
    for n in ("fr", "fl", "br", "bl"):
        leg = LEGS[n]
        rx, rz = leg.end.x, leg.end.z
        if n[0] == "f":
            t = _ease(bf)
            dx = FOLD_KNEEL_F[0] + (FOLD_LIE_F[0] - FOLD_KNEEL_F[0]) * gr
            fz = FOLD_KNEEL_F[1] + (FOLD_LIE_F[1] - FOLD_KNEEL_F[1]) * gr
        else:
            t = _ease((bh - 0.2) / 0.8)
            dx, fz = FOLD_LIE_H
        if n in ("fl", "bl"):
            dx *= 0.7
        targets[n] = (leg, rx + dx * t, rz + (fz - rz) * t, 0.0)
    pose = G.solve(RIG, pose, targets)
    if k == 0:
        pose = merge(pose, F.expr("squeeze"))
    elif k >= 3:
        pose = merge(pose, F.expr("x"), F.expr("tongue", mouth=None))
    return pose


def _die_clip():
    # the dust ploughs up ahead of the chest on the contact, and again where the slide stops
    ov = {4: [M.ground_dust(26.0, size_lu=10.0, seed=61, puffs=5, spread=1.8)],
          5: [M.ground_dust(34.0, size_lu=7.0, seed=62, puffs=3, spread=1.2)]}
    path = M.heavy_path(DIE_END)
    return M.die_clip([_die_pose(k) for k in M.HEAVY_KEEP6], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=18.0,
                      path=[path[k] for k in M.HEAVY_KEEP6], overlays=ov, stars_lu=HEIGHT_LU * 0.32,
                      seq=M.HEAVY_SEQ6, tempo=DIE_TEMPO)


# ready (C6, moves.ready_quad_v1): crouched low on the forelegs with the sabres bared (jaw open), the ears flat, the
# tail lashing against the rock of the weight
def _ready(f):
    def extra(ctx):
        return {"jaw": {"r": -14.0 - 5.0 * ctx["lift"]}, "neck": {"r": -6.0},
                "tail": {"r": 10.0 - 14.0 * ctx["rock"]}}
    return M.ready_quad_v1(f, bob=1.3, rock=1.0, extra=extra)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "medium", SLUG),
        M.walk_clip("walk", RIG, _walk, _gait(), "quad"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "medium", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
