"""Gunpowder Age turrets (DESIGN A5.4, A14.2): Swivel Gun, Grapeshot Gun, Congreve Rack,
Chainshot Cannon.

Cartoon kit v2 (art director plan 2026-09-30): every turret stands on a Gunpowder fort plinth
(a sandstone gun platform with coursing lines, a timber deck, a team banner with a cream anchor,
a powder keg and a little pyramid of shot) instead of the shared plinth with a pennant, has a
6-frame idle loop with character, a readable anticipation in `fire` and 2D accents:

  Swivel Gun        idle: the gun swivels, scanning left and right on its post, the tiller
                    tassel swings; fire: it dips and tucks back (anticipation), BANG with a
                    kick up and back, a smoke puff, then it settles
  Grapeshot Gun     idle: it sways on its trunnions, the flared mouth breathing; fire: the
                    carriage crouches, then a WIDE flash with a spray of shot (impact lines in
                    a fan), a big kick and a cloud of smoke
  Congreve Rack     idle: the fuses smoulder (sparks flicker, a wisp rises); fire: the fuse of
                    the top rocket flares, then it launches with a flame burst at the back of
                    the rack and a trail of smoke, and a new rocket slides up
  Chainshot Cannon  idle: the chain between the twin barrels sways; fire: the barrels quiver,
                    then a double BOOM (two flashes) with the chain whipping out, a hop and smoke
  Carronade         (W4 Gunpowder wave) a short, fat iron gun on a wooden slide; idle: it rocks on the
                    slide, the breeching rope sways; fire: it squats, then BOOM and slams back hard
                    along the slide (a big recoil), smoke, and is run out again
  Sea Mortar        (W4 Gunpowder wave) a squat bronze mortar on a heavy oak bed, mouth to the sky;
                    idle: the fuse smoulders (a spark, a wisp); fire: the bed squats, THUMP with a
                    flash straight up, the whole bed hops and a smoke ring rises
"""
import math

from ageborn_art import face as F
from ageborn_art import kit_gunpowder as KG
from ageborn_art import kit_medieval as K
from ageborn_art import look
from ageborn_art.geometry import Geo

from world import kit_wa as KW
from world import kit_wb as KB
from world import look_world as LW
from world.common import box, cyl, muzzle_flash, smoke_puff, turret_module

SAND = "#B8A88A"
SAND_LT = "#CABB9C"
SAND_DK = "#9A8C72"
WOOD = "#7A6652"
WOOD_DK = "#4A3B2E"
BRONZE = "#B09A76"
BRONZE_DK = "#8C7A5E"
IRON = "#3C3F45"
BRASS = "#C9A227"
GREEN = "#2E5E4E"
BORE = "#1E1C1C"
CREAM = "#EFE6CF"
ROCKET = "#8A7A66"
ROPE = "#C2AE86"
FIRE = "#FFD08A"
FIRE_CORE = "#FFF3D6"

CANVAS = (280, 220)
FEET = (100, 180)


def fort_plinth(rig, r=15.0, h=10.0):
    """Gunpowder gun platform: a battered sandstone block with coursing lines, a timber deck,
    a team banner with a cream anchor on the near face, a powder keg and a pyramid of shot."""
    d = r * 0.8
    blk = Geo()
    box(blk, (0, 2, h / 2), (r, d, h / 2), p=6, taper=(1.0, 0.9))
    pf = F.Face(rig, "mount", [blk])
    rig.part("mount", blk, SAND)
    g = Geo()
    box(g, (0, 2, h - 0.2), (r + 0.6, d + 0.6, 1.2), p=6)
    rig.part("mount", g, WOOD)                                 # timber deck
    g = Geo()
    for x in range(int(-r) + 3, int(r) - 1, 5):                # deck plank lines
        c = pf.hit(*K.scr(pf, (x, 2 - d, h - 0.2)))
        pf.stroke(g, c, [(0.0, 0.6), (0.0, -0.6)], 0.6, 0.3)
    rig.part("mount", g, WOOD_DK, highlight=False, outline=0)
    g = Geo()
    c = pf.hit(*K.scr(pf, (0.0, 2 - d, h * 0.45)))
    pf.stroke(g, c, [(-r + 1.5, 0.0), (r - 1.5, 0.0)], 0.7, 0.3)
    for x in (-8.0, 2.0, 11.0):
        c2 = pf.hit(*K.scr(pf, (x, 2 - d, h * 0.22)))
        pf.stroke(g, c2, [(0.0, -h * 0.2), (0.0, h * 0.2)], 0.7, 0.3)
    rig.part("mount", g, SAND_DK, highlight=False, outline=0)
    # the team banner on the near face with a cream anchor
    bx, by = -r * 0.45, 2 - d - 1.0
    g = Geo().capsule((bx - 5.5, by, h - 1.2), (bx + 5.5, by, h - 1.2), 0.8)
    rig.part("mount", g, BRASS, finish="metal", outline=0.5)
    ban = Geo().slab([(bx - 4.8, h - 1.6), (bx + 4.8, h - 1.6), (bx + 4.8, 0.8), (bx, 3.0), (bx - 4.8, 0.8)],
                     by, 0.9)
    bf = F.Face(rig, "mount", [ban])
    rig.part("mount", ban, team=True, outline=0.5)
    g = KG.anchor(bf, Geo(), K.scr(bf, (bx, by - 0.5, h * 0.5)), s=0.62, w=1.5)
    rig.part("mount", g, CREAM, highlight=False, outline=0)
    # a powder keg at the back and a pyramid of shot at the front corner
    g = Geo().lathe([(0, 0), (3.2, 0), (3.7, 3.4), (3.2, 6.8), (0, 6.8)], (-r + 4.0, d - 1.0, h), (-r + 4.0, d - 1.0, h + 6.8), segs=14)
    rig.part("mount", g, WOOD)
    g = Geo()
    for z in (h + 1.2, h + 5.6):
        g.lathe([(3.5, -0.5), (3.6, 0.5)], (-r + 4.0, d - 1.0, z), (-r + 4.0, d - 1.0, z + 1), segs=14)
    rig.part("mount", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    for dx, dy, dz in ((0, 0, 1.6), (3.2, 0, 1.6), (1.6, 0, 4.2), (1.6, 2.6, 1.6)):
        g.sphere((r - 6.0 + dx, 2 - d + 4.0 + dy, h + dz), 1.7, cuts=3)
    rig.part("mount", g, IRON, finish="gloss", outline=0.4)


# world wave B (the detail standard, with wave A's lessons from the start): the gun platform in a dark grey granite, a
# clear step darker than the Star Fort's sandstone behind it (wave A's S3), in two courses of long dressed blocks (the
# upper set back: a batter) in tones within about 10 levels, soft joints and one chip (the milestone 1 review's S2-1
# check); a pine deck in three planks; the team banner in two tones under a brass rod, its cream anchor; the powder keg
# and the shot as before
GRAN = "#7D7970"
GRAN_LT = "#87827A"
GRAN_DK = "#736F67"
GJOINT = "#67635C"          # (milestone 1 review, S2-1's check: a soft joint, a value step, not a dark line)
PINE = "#A2845F"
PINE_DK = "#5E4B37"
GCHIP = "#948F86"


def _anchor(face, g, c, s=1.0):
    return KG.anchor(face, g, c, s=s, w=1.5)


def fort_plinth_wb(rig, r=15.0, h=10.0, seed=1, banner_x=None, banner=(9.6, 0.8, 2.2)):
    """fort_plinth's footprint and deck (its top at h + 1.0; no wider: the mount frame sets the width) in granite;
    `banner_x` moves the team banner along the face (default -0.45 r, where the shipped banner hung), `banner` is its
    (width, foot, notch) in lu."""
    d = r * 0.8
    y0, y1 = 2.0 - d, 2.0 + d
    top = h - 1.4
    if h >= 8.5:
        lo = top * 0.52
        # (milestone 1 review, S2-1's check: long blocks, soft joints, the tones within about 10 levels, one chip)
        KB.ashlar(rig, "mount", [(0.0, lo, [-r, -r * 0.3, r * 0.36, r])], (GRAN, GRAN_LT, GRAN_DK),
                  (y0, y1), gap=0.4, seed=seed, core=(GJOINT, 0.7), tone_of=lambda ci, k: (k + seed) % 3)
        KB.ashlar(rig, "mount", [(lo, top, [-r + 0.7, -r * 0.62, -r * 0.02, r * 0.58, r - 0.7])],
                  (GRAN, GRAN_LT, GRAN_DK), (y0 + 0.7, y1 - 0.7), gap=0.4, seed=seed + 3, core=(GJOINT, 0.7),
                  tone_of=lambda ci, k: (k + seed + 2) % 3)
        KB.chips(rig, "mount", [(r * 0.58 - 0.4, top - 0.4, 2.2, 1.8, 1)], GCHIP, y0 + 0.45, outline=0.2)
    else:
        KB.ashlar(rig, "mount", [(0.0, top, [-r, -r * 0.3, r * 0.34, r])], (GRAN, GRAN_LT, GRAN_DK),
                  (y0, y1), gap=0.4, seed=seed, core=(GJOINT, 0.7), tone_of=lambda ci, k: (k + seed) % 3)
        KB.chips(rig, "mount", [(r * 0.34 + 0.4, top - 0.4, 2.4, 1.9, -1)], GCHIP, y0 - 0.25, outline=0.2)
    g = Geo()                                           # the deck: three pine planks (their gaps read as lines)
    w = (2 * d + 1.2) / 3
    for k in range(3):
        box(g, (0, y0 - 0.6 + (k + 0.5) * w, h - 0.2), (r + 0.6, w / 2 - 0.3, 1.2), p=6, cuts=2)
    rig.part("mount", g, PINE)
    g = Geo()
    box(g, (0, 2, h - 0.4), (r + 0.3, d + 0.3, 0.9), p=6, cuts=2)
    rig.part("mount", g, PINE_DK, outline=0, highlight=False)
    bw, bz, bn = banner
    KB.hanging_banner(rig, "mount", -r * 0.45 if banner_x is None else banner_x, y0 - 1.0, h - 1.6, bz, bw, bn,
                      BRASS, CREAM, emblem_s=0.62,
                      emblem_z=h * 0.5, hem=1.2, head=1.4, emblem=_anchor, rod_finish="metal")
    # a powder keg at the back and a pyramid of shot at the front corner
    g = Geo().lathe([(0, 0), (3.2, 0), (3.7, 3.4), (3.2, 6.8), (0, 6.8)], (-r + 4.0, d - 1.0, h), (-r + 4.0, d - 1.0, h + 6.8), segs=14)
    rig.part("mount", g, WOOD)
    g = Geo()
    for z in (h + 1.2, h + 5.6):
        g.lathe([(3.5, -0.5), (3.6, 0.5)], (-r + 4.0, d - 1.0, z), (-r + 4.0, d - 1.0, z + 1), segs=14)
    rig.part("mount", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    for dx, dy, dz in ((0, 0, 1.6), (3.2, 0, 1.6), (1.6, 0, 4.2), (1.6, 2.6, 1.6)):
        g.sphere((r - 6.0 + dx, 2 - d + 4.0 + dy, h + dz), 1.7, cuts=3)
    rig.part("mount", g, IRON, finish="gloss", outline=0.4)


def barrel(rig, joint, x0, x1, z, r0, r1, color=BRONZE, dark=BRONZE_DK, y=0.0, rings=(0.1, 0.5, 0.92), knob=True,
           finish="metal", line=None):
    """A gun barrel. (Job 2: `finish` and `line`, the interior line's colour, for the Swivel Gun's bronze; the
    defaults are the shipped barrel.)"""
    L = x1 - x0
    prof = [(0, -2.4), (1.6, -2.2), (1.4, -1.0), (r0, -0.6), (r0, 0.0), (r0 * 0.98, L * 0.3), (r1, L * 0.86),
            (r1 * 1.18, L * 0.9), (r1 * 1.2, L), (r1 * 0.7, L), (0, L)]
    if not knob:
        prof = prof[3:]
        prof.insert(0, (0, -0.6))
    g = Geo().lathe(prof, (x0, y, z), (x0 + 1, y, z), segs=20)
    rig.part(joint, g, color, finish=finish, outline_hex=line or dark)
    g = Geo()
    for t in rings:
        x = x0 + L * t
        rr = r0 + (r1 - r0) * t + 0.9
        g.lathe([(rr - 1.0, -0.8), (rr, -0.5), (rr, 0.5), (rr - 1.0, 0.8)], (x, y, z), (x + 1, y, z), segs=20)
    rig.part(joint, g, dark, finish="metal", outline=0.5)
    g = Geo().lathe([(0, -0.2), (r1 * 0.66, -0.2), (r1 * 0.66, 0.4), (0, 0.4)], (x1 + 0.1, y, z), (x1 + 1, y, z), segs=16)
    rig.part(joint, g, BORE, outline=0)


def recoil_idle(joint):
    """Shared 4-frame recoil idle (also used by turrets_modern)."""
    return lambda f: {joint: {"r": 0.8 * math.sin(f / 4 * 2 * math.pi)}}


def recoil_fire(joint, kick=4.0, lift=5.0):
    """Shared recoil fire (also used by turrets_modern)."""
    def fn(f):
        return {joint: {"x": [0.8, -kick, -kick * 0.7, -kick * 0.3, 0][f], "r": [0, lift, lift * 0.6, lift * 0.2, 0][f],
                        "sz": [1.0, 0.92, 1.03, 1.0, 1.0][f]},
                "smoke": {"show": f in (1, 2, 3), "s": [1, 0.8, 1.1, 1.3, 1][f]}}
    return fn


def _burst(joint, point, r0=4.0, r1=9.0, n=5, a0=-60.0, arc=120.0):
    return {"kind": "burst", "joint": joint, "point": point, "r0_lu": r0, "r1_lu": r1, "n": n, "a0": a0,
            "arc": arc, "color": "#FFF4D6"}


# -- Swivel Gun: a small bronze gun on a swivel post with a wooden tiller --------------------------
# World wave B: the granite platform; the gun's team cloth and the tiller's tassel in two tones (a team-dark hem and
# cord), a brass ferrule on the tiller.
# (its barrel in a greyer bronze than BRONZE: lifted and shaded in linear light, the shared bronze's dark underside and
# its line encoded as saturated dark yellow, 12.6% of a head frame against the colour rule's 10%)
# (the barrel takes the iron kind: "bronze" is an accent kind, so its dark underside escaped the saturation clamp
# and its line encoded as saturated dark yellow, and the bands are iron hoops: with brass bands the head frames kept
# 10.6% against the colour rule's 10%)
# (job 2, S2-2: the review saw the iron-finished barrel read as steel, live's brass hoops gone. The barrel's lit side
# in a warm bronze of low saturation (0.34) under the polished bronze finish, whose shadow band is desaturated, so its
# underside, and the dark line beside it, are a grey brown; the brass hoops back as a small gold accent with grey
# interior lines (the colour rule's trouble was the dark encoded line, not the accent))
SG_BRONZE = "#B59E78"
SG_BRONZE_DK = "#7E776B"
SG_LINE = "#77726A"
SG_KINDS = {GRAN: "stone", GRAN_LT: "stone", GRAN_DK: "stone", PINE: "wood", WOOD: "wood", WOOD_DK: "wood",
            SG_BRONZE: "iron", SG_BRONZE_DK: "iron", IRON: "iron", BRASS: "gold", CREAM: "cloth", "team": "cloth"}


def swivel_build(rig):
    # (a wider banner to the plinth's foot with a shallow notch: the shipped one, a plain block to the foot, held more
    # team than the notched one on the gun's small plinth)
    fort_plinth_wb(rig, seed=21, banner=(10.4, 0.0, 1.2))
    g = Geo()
    cyl(g, (0, 0, 9), (0, 0, 20), 2.8, bevel=0.4)
    rig.part("mount", g, IRON, finish="metal", outline=0.6)
    g = Geo()                                   # (the post's collar in iron, was brass: with the bands, the ferrule
    cyl(g, (0, 0, 17.5), (0, 0, 19.5), 4.0, bevel=0.4)      # and their dark line it took the head frames past 10%)
    rig.part("mount", g, IRON, finish="metal", outline=0.5)
    g = Geo()
    for s in (-1, 1):
        g.capsule((0, s * 4.6, 19), (0, s * 4.6, 25), 1.3)
    g.capsule((0, -4.6, 19), (0, 4.6, 19), 1.3)
    rig.part("head", g, IRON, finish="metal", outline=0.5)
    rig.joint("gun", "head", (0, 0, 24))
    barrel(rig, "gun", -8, 22, 24, 3.8, 2.8, color=SG_BRONZE, dark=SG_BRONZE_DK, finish="bronze", line=SG_LINE)
    # (job 2: brass hoops again, 1.2 lu as live's, the rear one forward of the team cloth that hid it; each the front
    # arc of a ring, stopping short of the barrel's silhouette, so the dark encoded line round the gun stays the
    # bronze's grey brown and not a saturated dark yellow; their interior line grey)
    g = Geo()
    for x in (2.6, 12.0):
        g.lathe([(4.15, -0.6), (4.4, 0), (4.15, 0.6)], (x, 0, 24), (x + 1, 0, 24), segs=16)
    g.clip((0, -1.3, 0), (0, 1, 0))
    rig.part("gun", g, BRASS, finish="metal", outline=0.4, outline_hex=SG_LINE)
    g = Geo().capsule((-8, 0, 24), (-19, 0, 21.5), 1.5, 1.2)
    rig.part("gun", g, WOOD, outline=0.5)
    g = Geo().lathe([(1.25, -0.6), (1.65, -0.3), (1.65, 0.8), (1.25, 1.1)], (-17.6, 0, 21.8), (-16.6, 0, 22.0), segs=12)
    rig.part("gun", g, IRON, finish="metal", outline=0.3)     # (job 2: the ferrule iron, the hoops the gold accent)
    g = Geo().blob((-3, -4.1, 24), (3.6, 0.8, 2.4), p=2.4)
    rig.part("gun", g, team=True, outline=0.4)
    g = Geo().blob((-3, -4.5, 22.5), (3.3, 0.55, 0.85), p=2.6)
    look.team_part(rig, "gun", g, outline=0)
    rig.secondary("tassel", "gun", (-19.0, -1.6, 21.0), (-20.0, -1.8, 14.0), max_deg=20, gain=1.4)
    g = Geo().blob((-19.5, -1.8, 16.8), (1.3, 1.2, 1.9), p=2.2)
    rig.part("tassel", g, team=True, outline=0.4)
    g = Geo().capsule((-19.0, -1.6, 21.0), (-19.4, -1.8, 17.6), 0.6).blob((-19.45, -1.8, 18.0), (1.0, 0.95, 0.6), p=2.4)
    look.team_part(rig, "tassel", g, outline=0.4)
    muzzle_flash(rig, "gun", (23, 0, 24), 1.1)
    smoke_puff(rig, "gun", (27, 0, 25), 0.85)


def swivel_idle(f):
    t = f / 6 * 2 * math.pi
    return {"head": {"rz": 16.0 * math.sin(t)}, "gun": {"r": 1.5 * math.sin(2 * t)},
            "tassel": {"r": 10 * math.cos(t)}}


def swivel_fire(f):
    return {"gun": {"x": [1.4, -4.4, -3.0, -1.2, 0][f], "r": [-4, 7, 4, 1.5, 0][f],
                    "sz": [0.94, 1.06, 1.0, 1.0, 1.0][f], "sx": [1.04, 0.95, 1.0, 1.0, 1.0][f]},
            "smoke": {"show": f in (1, 2, 3), "s": [1, 0.8, 1.15, 1.35, 1][f], "z": [0, 0, 1.0, 2.5, 0][f]},
            "tassel": {"r": [0, -20, 14, -6, 0][f]}}


SWIVEL_OVERLAYS = {"fire": {1: [_burst("gun", (26, 0, 24))]}}


# -- Grapeshot Gun: a stubby blunderbuss with a flared mouth on a green carriage -------------------
# World wave B: the granite platform; the carriage's cheeks strapped in iron along their top edge, the team panel in two
# tones (a team-dark band); the wheels with spokes, a felloe and an iron tyre (they were plain discs).
GREEN_LT = "#578B79"          # (job 2, S2-2) the cheek's lit upper edge
GG_KINDS = {GRAN: "stone", GRAN_LT: "stone", GRAN_DK: "stone", PINE: "wood", WOOD: "wood", WOOD_DK: "wood",
            GREEN: "wood", BRONZE: "bronze", BRONZE_DK: "bronze", IRON: "iron", "#2A2C30": "iron", BRASS: "gold",
            CREAM: "cloth", "#3A2E24": "wood", "team": "cloth", GREEN_LT: "wood"}


def grapeshot_build(rig):
    fort_plinth_wb(rig, r=17, h=8, seed=23, banner_x=-10.6)   # (clear of the near wheel when the carriage tips)
    rig.joint("carr", "head", (0, 0, 8))
    g = Geo()
    for y in (-6, 6):
        g.slab([(-14, 8), (12, 8), (10, 22), (-2, 24), (-14, 14)], y, 3.0)
    rig.part("carr", g, GREEN)
    # (job 2, S2-2: the review saw the cheeks one flat dark green at 1x) the near cheek's upper edge lit, a band of 3.5 lu
    # in a lighter green under the iron strap, its lower part the shadowed green: a lit top over a dark body
    g = Geo().slab([(-14, 14), (-2, 24), (10, 22), (10.5, 18.5), (-2, 20.4), (-14, 10.4)], -7.62, 0.3)
    rig.part("carr", g, GREEN_LT, outline=0)
    g = Geo()                                           # iron straps along the near cheek's top edge
    g.capsule((-13.4, -7.65, 14.4), (-2.2, -7.65, 23.2), 0.55).capsule((-1.6, -7.65, 23.3), (9.4, -7.65, 21.5), 0.55)
    rig.part("carr", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (-5, -7.8, 16), (6, 0.8, 2.2), p=4, cuts=2)
    rig.part("carr", g, team=True, outline=0.4)
    g = Geo()
    box(g, (-5, -8.45, 16), (6.05, 0.3, 0.75), p=4, cuts=2)
    look.team_part(rig, "carr", g, outline=0)
    g = Geo()
    for x, z in ((6.0, 12.0), (-8.0, 12.0), (2.0, 18.0)):
        g.sphere((x, -7.8, z), 0.9, cuts=2)
    rig.part("carr", g, IRON, finish="metal", outline=0)
    g = Geo()
    for y in (-10, 10):
        cyl(g, (-2, y, 12), (-2, y * 1.3, 12), 5.5, bevel=0.6, segs=14)
    rig.part("carr", g, WOOD_DK)
    g = Geo()                                           # the near wheel's spokes, inside a felloe, under an iron tyre
    for k in range(6):
        a = math.radians(30 + 60 * k)
        box(g, (-2 + 2.9 * math.cos(a), -13.25, 12 + 2.9 * math.sin(a)), (1.75, 0.3, 0.55), p=4, cuts=1,
            rot=(0, -math.degrees(a), 0))
    rig.part("carr", g, "#3A2E24", outline=0, highlight=False)
    g = Geo().lathe([(4.75, -0.35), (5.45, -0.35), (5.45, 0.35), (4.75, 0.35)], (-2, -13.15, 12), (-2, -13.25, 12),
                    segs=18)
    rig.part("carr", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    for y in (-13.6, 13.6):
        cyl(g, (-2, y, 12), (-2, y * 1.05, 12), 2.2, bevel=0.3, segs=10)
    rig.part("carr", g, BRASS, finish="metal", outline=0.4)
    rig.joint("gun", "carr", (0, 0, 24))
    barrel(rig, "gun", -8, 16, 24, 5.4, 6.2, color=IRON, dark="#2A2C30")
    g = Geo().lathe([(6.4, 0), (7.6, 2.0), (9.8, 5.0), (10.6, 6.4), (8.8, 6.6), (6.2, 3.0)],
                    (15, 0, 24), (16, 0, 24), segs=24)                   # the flared bell mouth
    rig.part("gun", g, BRONZE, finish="metal", outline_hex=BRONZE_DK)
    g = Geo().lathe([(0, -0.2), (8.2, -0.2), (8.2, 0.4), (0, 0.4)], (21.2, 0, 24), (22, 0, 24), segs=18)
    rig.part("gun", g, BORE, outline=0)
    muzzle_flash(rig, "gun", (22, 0, 24), 1.6)
    smoke_puff(rig, "gun", (28, 0, 25), 1.2)


def grapeshot_idle(f):
    t = f / 6 * 2 * math.pi
    return {"gun": {"r": 2.0 * math.sin(t), "s": 1.0 + 0.015 * math.cos(2 * t)},
            "carr": {"r": 0.8 * math.sin(t + 1.0)}}


def grapeshot_fire(f):
    return {"gun": {"x": [1.0, -5.5, -4.0, -1.5, 0][f], "r": [-3, 8, 5, 2, 0][f],
                    "sx": [1.05, 0.93, 1.02, 1.0, 1.0][f], "sz": [0.95, 1.08, 1.0, 1.0, 1.0][f]},
            "carr": {"sz": [0.94, 1.04, 1.0, 1.0, 1.0][f], "x": [0, -2.0, -1.5, -0.5, 0][f],
                     "z": [0, 1.0, 0, 0, 0][f]},
            "smoke": {"show": f in (1, 2, 3), "s": [1, 0.9, 1.25, 1.45, 1][f], "z": [0, 0, 1.5, 3, 0][f]}}


GRAPE_OVERLAYS = {"fire": {1: [_burst("gun", (24, 0, 24), r0=6.0, r1=14.0, n=9, a0=-55.0, arc=110.0)],
                           2: [_burst("gun", (28, 0, 24), r0=11.0, r1=16.0, n=6, a0=-45.0, arc=90.0)]}}


# -- Congreve Rack: a rack of rockets on a tripod ----------------------------------------------------
# World wave B: the granite platform; iron shoes on the tripod's feet; the rack's trough with a plank seam and an iron
# end plate, the team panel in two tones (a team-dark band); each rocket's case with a dark iron head (they read as one
# grey tube).
CR_KINDS = {GRAN: "stone", GRAN_LT: "stone", GRAN_DK: "stone", PINE: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", ROCKET: "iron", BRASS: "gold", CREAM: "cloth", "team": "cloth"}


def congreve_build(rig):
    fort_plinth_wb(rig, r=15, h=8, seed=25)
    g = Geo()
    for dx, dy in ((-9, -6), (9, -6), (0, 8)):
        g.capsule((dx, dy, 8), (0, 0, 22), 1.5)
    rig.part("mount", g, WOOD_DK, outline=0.5)
    g = Geo()
    for dx, dy in ((-9, -6), (9, -6)):
        g.capsule((dx * 0.97, dy * 0.97, 8.4), (dx * 0.86, dy * 0.86, 10.4), 1.75)
    rig.part("mount", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (2, 0, 24), (14, 6, 2.4), p=5)
    rig.part("head", g, WOOD)
    g = Geo()
    box(g, (8.0, -6.1, 24.3), (7.4, 0.25, 0.3), p=4, cuts=1)              # the trough's plank seam
    rig.part("head", g, WOOD_DK, outline=0, highlight=False)
    g = Geo()
    box(g, (15.3, 0, 24), (0.9, 6.25, 2.6), p=4, cuts=2)                 # the iron plate on the trough's end
    rig.part("head", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (-6, -6.4, 24), (5, 0.8, 2.6), p=4, cuts=2)
    rig.part("head", g, team=True, outline=0.4)
    g = Geo()
    box(g, (-6, -7.25, 22.2), (5.05, 0.3, 0.75), p=4, cuts=2)
    look.team_part(rig, "head", g, outline=0)
    g = Geo()
    for x in (-8.0, 12.0):
        g.capsule((x, -6.6, 24.5), (x, -6.6, 33.0), 0.9)
    rig.part("head", g, IRON, finish="metal", outline=0.4)
    for i, (y, z) in enumerate(((-3.4, 27.8), (3.4, 27.8), (0, 32.0))):
        rig.joint(f"r{i}", "head", (0, y, z))
        g = Geo()
        cyl(g, (-10, y, z), (12, y, z), 2.4, bevel=0.3, segs=12)
        rig.part(f"r{i}", g, ROCKET, finish="metal", outline=0.5)
        g = Geo().lathe([(2.4, -0.6), (2.4, 0.0), (0.1, 5.4)], (12, y, z), (17.4, y, z), segs=12)
        rig.part(f"r{i}", g, IRON, finish="metal", outline=0.5)
        g = Geo()
        cyl(g, (4, y, z), (6.4, y, z), 2.6, bevel=0.2, segs=12)
        rig.part(f"r{i}", g, CREAM, outline=0.3)
        g = Geo()                       # (world wave B: the rear band team-dark: the fallen rack hid its team panel)
        cyl(g, (-9, y, z), (-7, y, z), 2.6, bevel=0.2, segs=12)
        look.team_part(rig, f"r{i}", g, outline=0.3)
        g = Geo().capsule((-10, y, z), (-22, y, z - 3), 0.6)
        rig.part(f"r{i}", g, WOOD_DK, outline=0.3)
        rig.joint(f"fz{i}", f"r{i}", (-10.5, y - 1.0, z - 0.4))
        g = Geo().star((-11.0, y - 2.4, z - 0.4), 2.2, 0.9, 0.8, points=5)
        rig.part(f"fz{i}", g, glow=FIRE, outline=0)
    rig.joint("wisp", "head", (-12, -2, 30), hidden=True)
    g = Geo().sphere((-13, -3, 32), 1.6, cuts=3).sphere((-14.5, -3, 35.0), 1.3, cuts=3)
    rig.part("wisp", g, "#E9E6DE", finish="dust", outline=0.4)
    # the launch flame at the back of the rack
    rig.joint("flash", "head", (-12, 0, 32), hidden=True)
    g = Geo().blob((-18, -3, 32), (7.0, 2.4, 3.6), p=2.0)
    g.blob((-14, -3, 34.4), (4.4, 2.0, 2.2), p=2.0, rot=(0, 30, 0))
    g.blob((-14, -3, 29.6), (4.4, 2.0, 2.2), p=2.0, rot=(0, -30, 0))
    rig.part("flash", g, glow=FIRE, outline=0)
    g = Geo().blob((-14.5, -4, 32), (3.4, 1.6, 2.0), p=2.0)
    rig.part("flash", g, glow=FIRE_CORE, outline=0)
    smoke_puff(rig, "head", (-16, 0, 31), 1.1)


def congreve_idle(f):
    t = f / 6 * 2 * math.pi
    return {"head": {"r": 0.8 * math.sin(t)},
            "fz0": {"s": [0.6, 1.0, 0.7, 1.1, 0.5, 0.9][f], "r": 30 * f},
            "fz1": {"s": [1.0, 0.6, 1.1, 0.7, 0.9, 0.5][f], "r": -25 * f},
            "fz2": {"s": [0.8, 1.1, 0.5, 0.9, 1.2, 0.7][f], "r": 20 * f},
            "wisp": {"show": f in (1, 2, 3, 4), "z": [0, 0, 1.5, 3.0, 4.5, 0][f], "s": [1, 0.8, 1.0, 1.1, 1.2, 1][f]}}


def congreve_fire(f):
    return {"r2": {"x": [-1.0, 0, 0, 0, -4][f], "hide": f in (1, 2, 3), "s": [1, 1, 1, 1, 0.9][f]},
            "fz2": {"s": [2.2, 1, 1, 1, 0.6][f]},
            "smoke": {"show": f in (1, 2, 3), "s": [1, 0.8, 1.2, 1.45, 1][f], "x": [0, 0, -4, -8, 0][f],
                      "z": [0, 0, 1, 2.5, 0][f]},
            "head": {"x": [0.6, -1.8, -1.2, -0.4, 0][f], "r": [-1.5, 3, 1.5, 0.5, 0][f]}}


CONGREVE_OVERLAYS = {"fire": {
    0: [_burst("r2", (-11, 0, 31.6), r0=2.5, r1=5.5, n=6, a0=0.0, arc=360.0)],
    1: [_burst("head", (-20, 0, 32), r0=4.0, r1=9.0, n=5, a0=120.0, arc=120.0)]}}


# -- Chainshot Cannon: twin barrels joined by a chain ------------------------------------------------
# World wave B: the granite platform; the carriage's cheeks strapped in iron along their top edge, the team panel in two
# tones (a team-dark band).
CC_KINDS = {GRAN: "stone", GRAN_LT: "stone", GRAN_DK: "stone", PINE: "wood", WOOD: "wood", WOOD_DK: "wood",
            GREEN: "wood", BRONZE: "bronze", BRONZE_DK: "bronze", IRON: "iron", BRASS: "gold", CREAM: "cloth",
            "team": "cloth"}


def chainshot_build(rig):
    fort_plinth_wb(rig, r=17, h=8, seed=27)
    rig.joint("carr", "head", (0, 0, 8))
    g = Geo()
    for y in (-7, 7):
        g.slab([(-14, 8), (10, 8), (8, 20), (-4, 22), (-14, 13)], y, 3.0)
    rig.part("carr", g, GREEN)
    g = Geo()                                           # iron straps along the near cheek's top edge
    g.capsule((-13.4, -8.65, 13.4), (-4.2, -8.65, 21.2), 0.55).capsule((-3.6, -8.65, 21.3), (7.6, -8.65, 19.4), 0.55)
    rig.part("carr", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (-4, -8.8, 15), (6, 0.8, 3.2), p=4, cuts=2)
    rig.part("carr", g, team=True, outline=0.4)
    g = Geo()
    box(g, (-4, -9.45, 12.55), (6.05, 0.3, 0.75), p=4, cuts=2)
    look.team_part(rig, "carr", g, outline=0)
    g = Geo()
    for x, z in ((5.0, 11.0), (-9.0, 11.0), (-2.0, 17.0)):
        g.sphere((x, -8.8, z), 0.9, cuts=2)
    rig.part("carr", g, IRON, finish="metal", outline=0)
    rig.joint("gun", "carr", (0, 0, 23))
    barrel(rig, "gun", -8, 20, 21, 3.5, 2.9, y=-3.8)
    barrel(rig, "gun", -8, 20, 26.5, 3.5, 2.9, y=3.8, knob=False)
    g = Geo()
    box(g, (-6, 0, 23.5), (4, 7, 5), p=4)
    rig.part("gun", g, BRONZE_DK, finish="metal")
    # the chain draped between the two muzzles (a secondary: it sways and whips)
    rig.secondary("chain", "gun", (21.0, 0, 23.7), (21.0, 0, 15.0), max_deg=24, gain=1.5)
    g = Geo()
    for k in range(7):
        t = k / 6
        x = 22.5 + 2.0 * math.sin(math.pi * t)
        y = -3.8 + 7.6 * t
        z = 21.0 + 5.5 * t - 9.5 * math.sin(math.pi * t)
        axis = (0, 1, 0) if k % 2 == 0 else (0, 0, 1)
        g.lathe([(0.4, -1.6), (1.6, -1.1), (1.6, 1.1), (0.4, 1.6)], (x, y, z),
                (x + axis[0], y + axis[1], z + axis[2]), segs=8)
    rig.part("chain", g, IRON, finish="metal", outline=0.3)
    muzzle_flash(rig, "gun", (21, -3.8, 21.0), 1.1)
    muzzle_flash(rig, "gun", (21, 3.8, 26.5), 1.1, name="flash2")
    smoke_puff(rig, "gun", (26, 0, 24), 1.05)


def chainshot_idle(f):
    t = f / 6 * 2 * math.pi
    return {"gun": {"r": 1.2 * math.sin(t)}, "chain": {"r": 14 * math.sin(t + 0.8)},
            "carr": {"z": 0.3 * math.sin(2 * t)}}


def chainshot_fire(f):
    return {"gun": {"x": [0.8, -5.0, -3.5, -1.2, 0][f], "r": [-2, 6, 4, 1.5, 0][f],
                    "sz": [0.95, 1.05, 1.0, 1.0, 1.0][f]},
            "carr": {"z": [0, 2.0, 0.6, 0, 0][f], "r": [0, 3, 1, 0, 0][f]},
            "chain": {"hide": f in (1, 2), "r": [10, 0, 0, -25, 8][f]},
            "flash2": {"show": f == 1},
            "smoke": {"show": f in (1, 2, 3), "s": [1, 0.85, 1.2, 1.4, 1][f], "z": [0, 0, 1.2, 2.6, 0][f]}}


CHAIN_OVERLAYS = {"fire": {
    0: [{"kind": "rings", "joint": "gun", "point": (8, 0, 23.7), "radii_lu": (8.0, 11.0), "a0": 60.0,
         "a1": 120.0, "color": "#FFE7B0"}],
    1: [_burst("gun", (25, 0, 23.7), r0=6.0, r1=12.0, n=7, a0=-70.0, arc=140.0)]}}


# -- Carronade (W4 Gunpowder wave): a short fat iron gun on a slide carriage -----------------------
# World wave B: the granite platform; the slide's end capped in iron, the team stripe in two tones (a team-dark band).
CA_KINDS = {GRAN: "stone", GRAN_LT: "stone", GRAN_DK: "stone", PINE: "wood", WOOD: "wood", WOOD_DK: "wood",
            IRON: "iron", "#2A2C30": "iron", BRASS: "gold", CREAM: "cloth", ROPE: "cloth", "team": "cloth"}


def carronade_build(rig):
    fort_plinth_wb(rig, r=16, h=8, seed=29)
    rig.joint("carr", "head", (0, 0, 8))
    g = Geo()
    box(g, (-2, 0, 11.5), (15.0, 7.0, 2.4), p=4, cuts=2)              # the slide
    rig.part("carr", g, WOOD)
    g = Geo()
    box(g, (12.2, 0, 11.5), (0.85, 7.2, 2.55), p=4, cuts=2)           # its iron end cap
    rig.part("carr", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (-2, -7.4, 11.5), (12.0, 0.8, 1.8), p=4, cuts=2)
    rig.part("carr", g, team=True, outline=0.4)
    g = Geo()
    box(g, (-2, -8.05, 10.25), (12.05, 0.3, 0.55), p=4, cuts=2)
    look.team_part(rig, "carr", g, outline=0)
    g = Geo()
    for x in (-12.0, 8.0):
        g.capsule((x, -7.6, 9.0), (x, 7.6, 9.0), 1.6)
    rig.part("carr", g, WOOD_DK, outline=0.5)
    rig.joint("gun", "carr", (0, 0, 20))
    g = Geo()
    for y in (-5.6, 5.6):
        g.slab([(-9, 14), (5, 14), (3, 21), (-7, 21)], y, 2.4)        # the bed cheeks
    rig.part("gun", g, WOOD_DK)
    barrel(rig, "gun", -9, 13, 20, 6.4, 5.0, color=IRON, dark="#2A2C30")
    g = Geo().lathe([(5.6, 0), (6.4, 1.6), (6.4, 3.0), (5.2, 3.2)], (12.5, 0, 20), (13.5, 0, 20), segs=20)
    rig.part("gun", g, IRON, finish="metal", outline_hex="#2A2C30")
    g = Geo().lathe([(0, -0.2), (4.6, -0.2), (4.6, 0.4), (0, 0.4)], (16.0, 0, 20), (16.6, 0, 20), segs=18)
    rig.part("gun", g, BORE, outline=0)
    g = Geo()
    for x in (-4.0, 6.0):
        g.lathe([(6.6, -0.7), (7.0, 0), (6.6, 0.7)], (x, 0, 20), (x + 1, 0, 20), segs=18)
    rig.part("gun", g, team=True, outline=0.4)                       # team bands on the barrel
    rig.secondary("rope", "carr", (-12.0, -7.0, 16.0), (-12.0, -7.0, 8.0), max_deg=14, gain=1.2)
    g = Geo().capsule((-12.0, -7.6, 16.0), (-6.0, -7.6, 12.0), 0.8).capsule((-6.0, -7.6, 12.0), (2.0, -7.6, 15.0), 0.8)
    rig.part("rope", g, ROPE, finish="hair", outline=0.4)
    muzzle_flash(rig, "gun", (17, 0, 20), 1.7)
    smoke_puff(rig, "gun", (24, 0, 21), 1.3)


def carronade_idle(f):
    t = f / 6 * 2 * math.pi
    return {"gun": {"x": 0.6 * math.sin(t), "r": 1.2 * math.sin(t + 0.8)}, "rope": {"r": 6 * math.cos(t)}}


def carronade_fire(f):
    return {"gun": {"x": [1.2, -9.0, -7.0, -3.5, 0][f], "r": [-2, 6, 4, 1.5, 0][f],
                    "sx": [1.05, 0.92, 1.02, 1.0, 1.0][f], "sz": [0.94, 1.07, 1.0, 1.0, 1.0][f]},
            "carr": {"sz": [0.95, 1.03, 1.0, 1.0, 1.0][f]},
            "rope": {"r": [0, -22, 14, -6, 0][f]},
            "smoke": {"show": f in (1, 2, 3), "s": [1, 0.9, 1.25, 1.45, 1][f], "z": [0, 0, 1.5, 3, 0][f]}}


CARRONADE_OVERLAYS = {"fire": {1: [_burst("gun", (19, 0, 20), r0=6.0, r1=12.0, n=7, a0=-60.0, arc=120.0)]}}


# -- Sea Mortar (W4 Gunpowder wave): a squat bronze mortar on a heavy oak bed ------------------------
MORTAR_TILT = 50.0


# World wave B: the granite platform; the oak bed bound in iron at its ends, the team panel in two tones (a team-dark
# band).
SM_KINDS = {GRAN: "stone", GRAN_LT: "stone", GRAN_DK: "stone", PINE: "wood", WOOD: "wood", WOOD_DK: "wood",
            BRONZE: "bronze", BRONZE_DK: "bronze", IRON: "iron", BRASS: "gold", CREAM: "cloth", "team": "cloth"}


def sea_mortar_build(rig):
    fort_plinth_wb(rig, r=17, h=8, seed=31)
    rig.joint("carr", "head", (0, 0, 8))
    g = Geo()
    box(g, (0, 0, 12.0), (12.0, 9.0, 4.0), p=4, cuts=2)               # the oak bed
    rig.part("carr", g, WOOD_DK)
    g = Geo()
    for x in (-10.9, 10.9):                                            # iron bands round its ends (no lower than
        box(g, (x, 0, 12.0), (0.75, 9.15, 3.8), p=4, cuts=2)           # the bed: the frames keep their size)
    rig.part("carr", g, IRON, finish="metal", outline=0.3)
    g = Geo()
    box(g, (0, -9.4, 11.8), (9.0, 0.8, 3.0), p=4, cuts=2)           # (0.4 lu deeper: outline v4 took 0.7 points)
    rig.part("carr", g, team=True, outline=0.4)
    g = Geo()
    box(g, (0, -10.05, 9.55), (9.05, 0.3, 0.75), p=4, cuts=2)
    look.team_part(rig, "carr", g, outline=0)
    g = Geo()
    for x in (-8.0, 8.0):
        g.capsule((x, -9.8, 12.0), (x, 9.8, 12.0), 1.0)
    rig.part("carr", g, IRON, finish="metal", outline=0.5)
    rig.joint("gun", "carr", (0, 0, 17.0))
    ax = (math.cos(math.radians(MORTAR_TILT)), 0, math.sin(math.radians(MORTAR_TILT)))
    p0 = (-ax[0] * 4.0, 0, 17.0 - ax[2] * 4.0)
    p1 = (ax[0] * 12.0, 0, 17.0 + ax[2] * 12.0)
    g = Geo().lathe([(7.4, 0), (7.6, 4.0), (6.2, 10.0), (6.8, 14.0), (7.6, 15.4), (6.0, 16.0)], p0, p1, segs=22)
    rig.part("gun", g, BRONZE, finish="metal", outline_hex=BRONZE_DK)
    g = Geo()
    for t in (0.3, 0.75):
        c = (p0[0] + (p1[0] - p0[0]) * t, 0, p0[2] + (p1[2] - p0[2]) * t)
        g.lathe([(7.0, -1.0), (7.5, -0.4), (7.5, 0.4), (7.0, 1.0)], (c[0] - ax[0] * 0.8, 0, c[2] - ax[2] * 0.8),
                (c[0] + ax[0] * 0.8, 0, c[2] + ax[2] * 0.8), segs=20)
    rig.part("gun", g, team=True, outline=0.4)
    g = Geo().lathe([(0, -0.2), (5.4, -0.2), (5.4, 0.4), (0, 0.4)], p1, (p1[0] + ax[0] * 0.5, 0, p1[2] + ax[2] * 0.5), segs=18)
    rig.part("gun", g, BORE, outline=0)
    g = Geo()
    for y in (-8.2, 8.2):
        cyl(g, (0, y, 17.0), (0, y * 1.1, 17.0), 2.6, bevel=0.3, segs=12)
    rig.part("gun", g, BRONZE_DK, finish="metal", outline=0.5)      # trunnions
    # the smouldering fuse at the vent
    rig.joint("spark", "gun", (p0[0] - 2.0, 0, p0[2] + 6.0))
    g = Geo().star((p0[0] - 2.0, -1.0, p0[2] + 7.0), 2.0, 0.8, 0.8, points=5)
    rig.part("spark", g, glow=FIRE, outline=0)
    mouth = (p1[0] + ax[0] * 1.0, 0, p1[2] + ax[2] * 1.0)
    muzzle_flash(rig, "gun", mouth, 1.6)
    smoke_puff(rig, "gun", (mouth[0] + 3.0, 0, mouth[2] + 6.0), 1.3)


def sea_mortar_idle(f):
    t = f / 6 * 2 * math.pi
    return {"spark": {"s": 0.8 + 0.3 * abs(math.sin(2 * t))}, "gun": {"r": 0.6 * math.sin(t)},
            "carr": {"sz": 1.0 + 0.01 * math.cos(t)}}


def sea_mortar_fire(f):
    return {"carr": {"sz": [0.92, 1.06, 1.0, 1.0, 1.0][f], "z": [0, 3.0, 1.0, 0, 0][f]},
            "gun": {"r": [2, -4, -2, 0, 0][f], "sx": [1.04, 0.95, 1.0, 1.0, 1.0][f]},
            "spark": {"hide": f in (1, 2)},
            "flash": {"r": MORTAR_TILT},
            "smoke": {"show": f in (1, 2, 3), "s": [1, 0.9, 1.3, 1.5, 1][f], "z": [0, 0, 3, 7, 0][f]}}


MORTAR_OVERLAYS = {"fire": {1: [{"kind": "rings", "joint": "carr", "point": (0, 0, 10), "radii_lu": (10.0, 15.0),
                                 "a0": 160.0, "a1": 380.0, "color": "#FFF4D6"},
                                _burst("gun", (11, 0, 30), r0=5.0, r1=11.0, n=6, a0=10.0, arc=110.0)]}}


TURRETS = [
    turret_module("swivel_gun", "Swivel Gun", "gunpowder", 34, CANVAS, FEET, (0, 24), (23, 0, 24), swivel_build,
                  swivel_idle, swivel_fire, muzzle_joint="gun", idle_frames=6, overlays=SWIVEL_OVERLAYS),
    turret_module("grapeshot_gun", "Grapeshot Gun", "gunpowder", 34, CANVAS, FEET, (0, 18), (22, 0, 24), grapeshot_build,
                  grapeshot_idle, grapeshot_fire, muzzle_joint="gun", idle_frames=6, overlays=GRAPE_OVERLAYS),
    turret_module("congreve_rack", "Congreve Rack", "gunpowder", 38, CANVAS, FEET, (0, 24), (17, 0, 31.5),
                  congreve_build, congreve_idle, congreve_fire, fire_kind="launch", idle_frames=6,
                  overlays=CONGREVE_OVERLAYS),
    turret_module("chainshot_cannon", "Chainshot Cannon", "gunpowder", 36, CANVAS, FEET, (0, 18), (21, 0, 23.7),
                  chainshot_build, chainshot_idle, chainshot_fire, muzzle_joint="gun", idle_frames=6,
                  overlays=CHAIN_OVERLAYS),
    # W4 Gunpowder wave (CONTENT_PLAN 5.4)
    turret_module("carronade", "Carronade", "gunpowder", 32, CANVAS, FEET, (0, 18), (17, 0, 20), carronade_build,
                  carronade_idle, carronade_fire, muzzle_joint="gun", idle_frames=6, overlays=CARRONADE_OVERLAYS),
    turret_module("sea_mortar", "Sea Mortar", "gunpowder", 34, CANVAS, FEET, (0, 18), (12, 0, 30), sea_mortar_build,
                  sea_mortar_idle, sea_mortar_fire, muzzle_joint="gun", idle_frames=6, overlays=MORTAR_OVERLAYS),
]

# world wave B: the items brought to the detail standard (look_world.opt_in; the others render as before)
LW.opt_in(TURRETS[0], SG_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[1], GG_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[2], CR_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[3], CC_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[4], CA_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
LW.opt_in(TURRETS[5], SM_KINDS, highlight=1.6, shade=KW.SHADE_WORLD)
