"""Legion: Bronze Age Epic infantry squad (queue item 45 Option A, DESIGN A18.17.6). One card trains four
legionaries; this is one legionary, about 68 lu, a gladius (pierce).

Look (item 45 4.1 and 6.2): a Roman legionary of the first legions that came to Hellas. A tall curved rectangular
scutum on the near arm carries the team colour: a team face with a team-dark border, a cream wing emblem, a polished
bronze boss on an aged bronze plate and an aged bronze rim. An iron galea with a bronze brow band, a wide neck guard,
big cheek guards and a short upright team crest brush; a banded lorica in desaturated steel grey with shoulder hoops
over a wine-plum tunic; a team neck scarf; a dark belt with a studded apron; strapped caligae; a short gladius in the
far hand. The rectangle of the scutum and the upright crest brush part it at 32 px from the Hoplite's round aspis and
arching crest, the Shield Bearer's oval thureos and pilos and the Phalangite's pike.

Animation (cartoon kit v2, ANIM_SPEC; a viewer expects a legionary to fight from behind his shield: a punch with the
boss and short thrusts past its edge):
  idle    moves.idle_v3 (item 57 C4): two uneven breaths behind the scutum; on the second he peeks over the rim and
          taps the gladius on the boss, blink
  walk    walk v3 march at ground speed (ANIM_SPEC G1, card 65 x 1.25 = 81.25 lu/s): the scutum carried on the near
          forearm, the gladius low at the hip, planted feet
  attack  BOSS PUNCH AND THRUST: he punches the boss forward (dust, lines), draws the gladius back low at the hip
          behind the shield (the held extreme), then thrusts it past the shield's edge (streak); impact on the thrust
  attack_b  LOW STAB: crouches behind the shield, the gladius drawn back low, and stabs under the rim
  attack_c  STEP AND STAB: steps in with the shield raised high, the gladius cocked overhand, and stabs down over
          the rim (a different body level at 62 px)
  hit     moves.hit_v2 medium (C3): ducks behind the shield, the galea clanks down over his eyes
  die     deaths_v3 "d1.reel" (C1, C10): struck on the shoulder he spins round behind his scutum, its team face to
          the viewer, sways and goes over sideways, the galea coming off in one arc and rolling clear
  ready   (C6) crouched behind the scutum, the gladius drawn back at the hip for the stab under the rim
Formation clips (the testudo, A18.17.6 and item 45 4.1; the extras sheet, pipeline.POSE_CLIPS), in three roles that
the view picks per member (the frontmost of the near depth row `front`, the rest of the near row `side`, the far row
`roof`): lock_<role> (0.4 s: an anticipation dip, then the slam with a 0.9 / 1.1 squash), walk_<role> (the covered
shuffle at the closed pace, 40.6 lu/s), hold_<role> (the closed idle), break_<role> (0.3 s: the shield swings down
and out, the sword comes up, a yell) and glance (a 2 lu shield shudder, no body flinch); per-frame anchors
shieldFront, shieldSide and shieldRoof (the scutum's boss, where sparks and stuck arrows go).
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
from ageborn_art import kit_bronze_detail as KD
from ageborn_art import heads as H
from ageborn_art import look
from ageborn_art import moves as M
from ageborn_art import deaths_v3 as D3
from ageborn_art import rigs_bronze as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo

SLUG = "legion"
GAIT_NAME = "biped"
NAME = "Legion"
HEIGHT_LU = 68
CANVAS = (320, 280)
FEET = (140, 244)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True
DAMAGE_FAMILY = "armoured"

# palette: the Bronze palette with a Roman steel; wine-plum cloth (hue 337: outside both team bands of the colour rule)
STEEL = "#8E959C"         # the lorica and the galea: desaturated steel grey (value 0.61)
STEEL_DK = "#646B73"      # the hoops' lower edges and the seams (24 levels under the steel)
STEEL_HI = "#C6CCD2"      # the gladius blade and the polished edges
WINE = "#7A4458"          # the tunic (saturation 0.44, hue 337)
WINE_DK = "#5E3444"
CREAM = "#EDE3C8"         # the wing emblem

DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.8      # steel and bronze over most of him: the highlight share back inside the audit's 0.06-0.10
LOOK_SHADE = {"shadow": 0.84, "core": 0.18, "core_width": 0.30, "gradient": 2.0, "cavity": 0.6, "rim_mix": 0.5,
              "top": 0.08, "top_t": 0.62, "team_core": 0.4}
# the head (Track FACES, item 55 T-R2): the Bronze bruiser (a square jaw, a broken nose, small deep-set eyes),
# clean-shaven with stubble: the four legionaries share one head (they are one squad), a stocky build
HEAD_TYPE = H.card("bronze", "bruiser", hair=None, beard="stubble", tone="olive")
BUILD = "stocky"
SKIN, HAIR = H.head_colors(HEAD_TYPE, B.SKIN, B.HAIR)
_FAR = lambda c: CL.scale(c, B.V3_FAR)        # noqa: E731 (sandal_legs_v3 darkens the far leg)
MATERIAL_KINDS = {SKIN: "skin", _FAR(SKIN): "skin", HAIR: "fur", STEEL: "iron", STEEL_DK: "iron",
                  STEEL_HI: "iron", WINE: "cloth", WINE_DK: "cloth", CREAM: "ceramic", B.LEATHER: "leather",
                  _FAR(B.LEATHER): "leather", B.LEATHER_DK: "leather", _FAR(B.LEATHER_DK): "leather",
                  B.BRONZE: "bronze", B.BRONZE_HI: "bronze", B.AGED: "bronze", B.AGED_DK: "bronze",
                  B.PLUM_DK: "wood", "team": "cloth"}

HR = (0.0, B.ARM_Y["r"], B.HAND_Z)   # near hand (the scutum's grip)
HL = (0.0, B.ARM_Y["l"], B.HAND_Z)   # far hand (the gladius), the blade modelled pointing up (+Z)
HELM_C = (1.5, 0, 55.0)
# the scutum: its face centre at rest (it faces the camera, -Y), half-width along the curve, half-height, the
# radius of its curve (the axis stands behind it), its thickness and the bronze rim
SC = (HR[0] + 1.0, HR[1] - 6.5, HR[2] + 4.0)
SC_W, SC_H, SC_R, SC_T, SC_RIM = 11.0, 19.0, 16.0, 1.8, 1.0
GLADIUS = 17.5                       # the blade's tip above the fist (rest)
G_TIP = (HL[0], HL[1] - 0.6, HL[2] + GLADIUS)


# -- the scutum ----------------------------------------------------------------------------------------------------
def _sc_pt(s, z, off=0.0, c=SC):
    """A point on the scutum's front at arc length s (forward +) and height z from its centre, `off` lu out of the
    face toward the viewer (the face is a cylinder of radius SC_R whose axis stands behind the shield)."""
    cx, cy, cz = c
    a = s / SC_R
    r = SC_R + off
    return (cx + r * math.sin(a), cy + SC_R - r * math.cos(a), cz + z)


def _sc_sheet(s0, s1, z0, z1, off0, off1, c=SC, ns=14, nz=18):
    """A closed curved panel of the scutum between arc lengths s0..s1 and heights z0..z1, from off0 (its back) to
    off1 (its front) out of the face: the board, the team face and the border bands are all such panels."""
    from mathutils import Matrix
    verts = []

    def vid(side, i, j):
        return side * (ns + 1) * (nz + 1) + j * (ns + 1) + i
    for side, off in ((0, off1), (1, off0)):
        for j in range(nz + 1):
            for i in range(ns + 1):
                verts.append(_sc_pt(s0 + (s1 - s0) * i / ns, z0 + (z1 - z0) * j / nz, off, c))
    faces = []
    for j in range(nz):
        for i in range(ns):
            faces.append([vid(0, i, j), vid(0, i, j + 1), vid(0, i + 1, j + 1), vid(0, i + 1, j)])
            faces.append([vid(1, i, j), vid(1, i + 1, j), vid(1, i + 1, j + 1), vid(1, i, j + 1)])
    edge = ([(i, 0) for i in range(ns)] + [(ns, j) for j in range(nz)] + [(i, nz) for i in range(ns, 0, -1)]
            + [(0, j) for j in range(nz, 0, -1)])
    for k in range(len(edge)):
        (i, j), (i2, j2) = edge[k], edge[(k + 1) % len(edge)]
        faces.append([vid(0, i, j), vid(0, i2, j2), vid(1, i2, j2), vid(1, i, j)])
    return Geo()._add(verts, faces, Matrix.Identity(4))


def _corners(g, w, h, cut, c=SC):
    """Rounds the panel's four corners with 45-degree chamfers `cut` lu deep (at 62 px they read as rounded)."""
    for ss in (-1, 1):
        for sz in (-1, 1):
            a = ss * w / SC_R
            p = _sc_pt(ss * (w - cut / 2), sz * (h - cut / 2), 0.0, c)
            n = (ss * math.cos(a), ss * math.sin(a), sz)
            g.clip(p, n)
    return g


def _scutum(rig, joint, c=SC):
    """The scutum on `joint`: the board (its back and edge in dark wood), the team face, a team-dark border inside the
    rim (the team zone in two tones), an aged bronze rim, a square aged bronze plate with a polished boss, and a cream
    wing emblem on either side of the boss."""
    w, h = SC_W, SC_H
    rig.part(joint, _corners(_sc_sheet(-w, w, -h, h, -SC_T, 0.0, c), w, h, 3.2, c), B.PLUM_DK,
             outline=0.6)
    rig.part(joint, _corners(_sc_sheet(-w + SC_RIM, w - SC_RIM, -h + SC_RIM, h - SC_RIM, -0.6, 0.25, c),
                             w - SC_RIM, h - SC_RIM, 2.6, c), team=True, outline=0)
    # the team-dark border: four bands 2.4 lu wide just inside the rim
    bw = 2.4
    for s0, s1, z0, z1 in ((-w + SC_RIM, w - SC_RIM, h - SC_RIM - bw, h - SC_RIM),
                           (-w + SC_RIM, w - SC_RIM, -h + SC_RIM, -h + SC_RIM + bw),
                           (-w + SC_RIM, -w + SC_RIM + bw, -h + SC_RIM + bw, h - SC_RIM - bw),
                           (w - SC_RIM - bw, w - SC_RIM, -h + SC_RIM + bw, h - SC_RIM - bw)):
        g = _sc_sheet(s0, s1, z0, z1, 0.0, 0.45, c, ns=8, nz=8)
        if abs(z1 - z0) < bw + 0.1:
            _corners(g, w - SC_RIM, h - SC_RIM, 2.6, c)
        look.team_part(rig, joint, g, outline=0)
    # the rim: an aged bronze frame round the edge (a capsule chain along the chamfered outline)
    g = Geo()
    cut = 3.2
    outline = [(-w + cut, h), (w - cut, h), (w, h - cut), (w, -h + cut), (w - cut, -h), (-w + cut, -h), (-w, -h + cut),
               (-w, h - cut)]
    pts = []
    for k in range(len(outline)):
        (s0, z0), (s1, z1) = outline[k], outline[(k + 1) % len(outline)]
        n = max(1, int(math.hypot(s1 - s0, z1 - z0) / 2.0))
        for i in range(n):
            t = i / n
            pts.append(_sc_pt(s0 + (s1 - s0) * t, z0 + (z1 - z0) * t, 0.15, c))
    for p, q in zip(pts, pts[1:] + pts[:1]):
        g.capsule(p, q, 0.95, segs=8, rings=2)
    rig.part(joint, g, B.AGED, finish="metal", outline=0.4)
    # the boss: a square aged bronze plate and a polished dome
    g = _corners(_sc_sheet(-3.6, 3.6, -3.6, 3.6, 0.0, 0.7, c, ns=6, nz=6), 3.6, 3.6, 1.6, c)
    rig.part(joint, g, B.AGED, finish="metal", outline=0.5)
    cx, cy, cz = _sc_pt(0.0, 0.0, 0.7, c)
    g = Geo().blob((cx, cy - 0.2, cz), (2.9, 2.4, 2.9), p=2.0)
    rig.part(joint, g, B.BRONZE, finish=B.POLISH, outline=0.5)
    # the wing emblem: three feathers fanning out and up on either side of the boss
    g = Geo()
    for ss in (-1, 1):
        for s0, z0, s1, z1, r0, r1 in ((4.4, 1.4, 8.6, 6.6, 1.35, 0.9), (4.6, 0.2, 9.0, 3.4, 1.3, 0.85),
                                        (4.4, -1.0, 8.4, 0.4, 1.2, 0.8)):
            g.capsule(_sc_pt(ss * s0, z0, 0.55, c), _sc_pt(ss * s1, z1, 0.55, c), r0, r1, segs=10, rings=3)
    # and a bolt above and below the boss (a short zigzag), the scutum's classic thunderbolt
    for sz in (-1, 1):
        zz = [(0.0, 5.0), (1.4, 7.6), (-1.0, 9.6), (0.6, 12.4)]
        for (s0, z0), (s1, z1) in zip(zz, zz[1:]):
            g.capsule(_sc_pt(s0, sz * z0, 0.55, c), _sc_pt(s1, sz * z1, 0.55, c), 0.95, 0.85, segs=8, rings=2)
    rig.part(joint, g, CREAM, outline=0.4)


# -- the galea -----------------------------------------------------------------------------------------------------
def _galea(rig, joint, c=HELM_C, crest=True, crest_joint="crest"):
    """An iron galea: a dome, a bronze brow band with a peak, a wide flared neck guard, big cheek guards with bronze
    studs (they leave the eyes free) and an upright crest brush on a bronze holder (team, a team-dark base)."""
    cx, cy, cz = c
    g = Geo().blob((cx, cy, cz + 0.8), (12.2, 11.6, 10.6), p=2.4)
    g.clip((0, 0, cz - 1.4), (0, 0, -1))
    rig.part(joint, g, STEEL, finish="metal")
    g = Geo().blob((cx + 0.3, cy, cz - 0.9), (12.8, 12.2, 1.6), p=2.8)            # the brow band
    g.capsule((cx + 11.6, -4.8, cz + 0.6), (cx + 12.0, 4.8, cz + 0.6), 1.25)       # the peak over the brows
    rig.part(joint, g, B.BRONZE, finish=B.POLISH, outline=0.6)
    g = Geo().blob((cx - 9.6, cy, cz - 3.6), (5.4, 12.8, 1.8), p=2.4, rot=(0, -28, 0))   # the neck guard
    rig.part(joint, g, STEEL, finish="metal", outline=0.6)
    g = Geo().blob((cx - 12.6, cy, cz - 6.0), (2.2, 13.0, 1.0), p=2.8, rot=(0, -28, 0))  # its rolled edge
    rig.part(joint, g, STEEL_DK, finish="metal", outline=0.4)
    g = Geo()
    for y in (-10.6, 10.6):
        g.blob((cx + 4.6, y, cz - 7.6), (4.4, 1.7, 6.0), p=2.4, taper=(0.62, 1.0), rot=(0, -6, 0))
    rig.part(joint, g, STEEL, finish="metal", outline=0.7)
    g = Geo().sphere((cx + 5.0, -12.2, cz - 6.6), 1.2, cuts=3)
    rig.part(joint, g, B.BRONZE_HI, finish=B.POLISH, outline=0.4)
    g = Geo().capsule((cx - 4.0, cy, cz + 10.8), (cx + 5.0, cy, cz + 10.8), 1.6)  # the crest holder
    rig.part(joint, g, B.AGED, finish="metal", outline=0.5)
    if not crest:
        return None
    if crest_joint != joint:      # the loose copy in the death carries its crest rigidly (it tumbles as a whole)
        rig.secondary(crest_joint, joint, (cx + 5.0, cy, cz + 12.0), (cx - 6.0, cy, cz + 18.0), max_deg=8, gain=0.8)
    g, base = Geo(), Geo()
    n = 7
    for i in range(n):
        t = i / (n - 1)
        x = cx + 6.0 - 12.5 * t
        top = 6.4 - 1.6 * (2 * t - 1) ** 2 + 0.8 * t                 # an upright brush, fullest behind the middle
        g.blob((x, cy, cz + 12.0 + top * 0.5), (2.6, 2.4, top * 0.62 + 0.8), p=2.1)
        base.blob((x, cy, cz + 12.2), (2.7, 2.55, 1.5), p=2.1)
    rig.part(crest_joint, g, team=True, outline=0.8)
    look.team_part(rig, crest_joint, base, outline=0)
    return crest_joint


# -- the gladius ---------------------------------------------------------------------------------------------------
def _gladius(rig, joint, grip=HL):
    """A short straight gladius through the fist, pointing up (+Z) at rest: a bone grip with a ball pommel and a
    round guard, a broad steel blade with a long point and a dark fuller."""
    gx, gy, gz = grip
    y = gy - 0.6
    g = Geo().capsule((gx, y, gz - 3.0), (gx, y, gz + 2.8), 1.25)
    rig.part(joint, g, CREAM, outline=0.5)
    g = Geo().sphere((gx, y, gz - 3.8), 1.7, cuts=3)
    g.blob((gx, y, gz + 3.6), (2.6, 1.6, 0.9), p=2.4)
    rig.part(joint, g, B.AGED, finish="metal", outline=0.5)
    pts = [(gx - 1.45, gz + 4.2), (gx + 1.45, gz + 4.2), (gx + 1.35, gz + 12.6), (gx + 0.2, gz + GLADIUS),
           (gx - 0.2, gz + GLADIUS), (gx - 1.35, gz + 12.6)]
    g = Geo().slab(pts, y, 1.0)
    rig.part(joint, g, STEEL_HI, finish="metal", outline=0.6)
    g = Geo().capsule((gx, y - 0.6, gz + 5.0), (gx, y - 0.6, gz + 12.0), 0.4)
    rig.part(joint, g, STEEL_DK, outline=0)
    rig.track("gladiusTip", joint, (gx, y, gz + GLADIUS))


# -- the build -----------------------------------------------------------------------------------------------------
def build(rig):
    global RIG
    RIG = rig
    B.skeleton_v3(rig)           # walk v3: longer legs, planted feet (ANIM_SPEC 2.0 rule 5)
    B.sandal_legs_v3(rig, skin=SKIN, greaves=False)       # caligae: sandals strapped up the calf

    # the tunic: a wine-plum skirt under the lorica (its hem on a follow-through joint, >= 9 lu above the soles)
    g = Geo().blob((0, 0, 20.0), (10.6, 9.8, 6.0), p=2.4)
    rig.part("torso", g, WINE)
    rig.secondary("hem", "hips", (0.5, 0, 17.0), (0.5, 0, 9.0), max_deg=10, gain=0.9)
    rig.rest_offset["hem"] = (0, 0, B.V3_LIFT + 0.8)
    skirt = ((0.6, 0, 14.6), (11.4, 10.6, 4.4))
    g = Geo().blob(*skirt, p=2.4, taper=(1.12, 0.94))
    rig.part("hem", g, WINE)
    g = KD.band_z(skirt[0], skirt[1], 10.0, 11.6, p=2.4, taper=(1.12, 0.94), grow=0.3)
    rig.part("hem", g, WINE_DK, outline=0.4)
    # the lorica: steel hoops round the belly and chest (dark lower edges), a breastplate seam, shoulder hoops
    lor = ((0.2, 0, 28.6), (11.0, 10.0, 11.4))
    g = Geo().blob(*lor, p=2.4, taper=(1.06, 0.96))
    rig.part("torso", g, STEEL, finish="metal")
    for z in (19.6, 23.0, 26.4, 29.8):
        g = KD.band_z(lor[0], lor[1], z, z + 1.1, p=2.4, taper=(1.06, 0.96), grow=0.28)
        rig.part("torso", g, STEEL_DK, finish="metal", outline=0)
    g = KD.band_z(lor[0], lor[1], 36.4, 37.6, p=2.4, taper=(1.06, 0.96), grow=0.28)
    rig.part("torso", g, B.AGED, finish="metal", outline=0)
    # the belt (cingulum) with its studded apron hanging in front
    g = Geo().blob((0.5, 0, 18.4), (11.6, 10.8, 1.6), p=3.2)
    rig.part("torso", g, B.LEATHER_DK, outline=0.6)
    g, studs = Geo(), Geo()
    for k, y in enumerate((-4.6, -1.6, 1.4)):
        top, bot = (10.6, y - 2.0, 18.0), (11.4, y - 2.0, 9.6 + 0.6 * k)
        g.capsule(top, bot, 0.95, 0.85)
        for t in (0.35, 0.7):
            studs.sphere(tuple(a + (b - a) * t + (-0.7 if i == 1 else 0.0) for i, (a, b) in enumerate(zip(top, bot))),
                         0.75, cuts=2)
        studs.sphere((bot[0] + 0.1, bot[1] - 0.4, bot[2] - 0.6), 0.95, cuts=2)
    rig.part("hem", g, B.LEATHER_DK, outline=0.5)
    rig.part("hem", studs, B.BRONZE_HI, finish=B.POLISH, outline=0)
    # the team neck scarf (focale), knotted at the throat
    g = Geo().blob((1.6, 0, 38.6), (8.6, 8.4, 2.6), p=2.4)
    g.blob((9.2, -1.2, 37.4), (2.2, 2.6, 2.2), p=2.2)
    rig.part("torso", g, team=True, outline=0.7)
    g = Geo().blob((10.2, -1.6, 34.8), (1.6, 1.4, 2.8), p=2.2)
    look.team_part(rig, "torso", g, outline=0.5)
    for s, y in (("r", -12.0), ("l", 11.5)):                          # the shoulder hoops
        sh = ((0.4, y, 36.4), (6.8, 6.0, 5.4))
        g = Geo().blob(*sh, p=2.6)
        rig.part(f"arm_{s}", g, STEEL, finish="metal")
        for z in (32.0, 34.8):
            g = KD.band_z(sh[0], sh[1], z, z + 1.0, p=2.6, grow=0.25)
            rig.part(f"arm_{s}", g, STEEL_DK, finish="metal", outline=0)

    # the head: the face kit (clean-shaven), the galea on its own joint (it clanks down, it rolls away in the death)
    B.face_kit(rig, spec=HEAD_TYPE, skin=SKIN, brow=HAIR, cx=13.4, cz=50.0, eye_r=(3.8, 3.4, 4.5), mouth_z=44.6,
               mouth_w=5.0)
    rig.joint("helm", "head", HELM_C)
    _galea(rig, "helm")
    rig.joint("helm_loose", "root", HELM_C, hidden=True)
    _galea(rig, "helm_loose", crest_joint="helm_loose")

    for s in ("r", "l"):
        B.arm_parts(rig, s, SKIN, hand=SKIN, r0=4.1, r1=3.7)
    for s in ("r", "l"):                                          # leather bracers
        g = Geo().blob((0, B.ARM_Y[s], B.HAND_Z + 3.4), (4.4, 4.4, 1.9), p=2.6)
        rig.part(f"fore_{s}", g, B.LEATHER, outline=0.7)

    rig.joint("gladius", "hand_l", HL)
    _gladius(rig, "gladius")
    rig.joint("scutum", "hand_r", HR)
    _scutum(rig, "scutum")
    # the boss, where sparks and stuck arrows go in every role (the view reads the one for the member's role)
    boss = _sc_pt(0.0, 0.0, 2.6)
    for name in ("shieldFront", "shieldSide", "shieldRoof"):
        rig.track(name, "scutum", boss)
    # the loose scutum the death leaves him lying on
    rig.joint("sc_loose", "root", (0, 0, 0), hidden=True)
    _scutum(rig, "sc_loose", c=(0.0, -14.0, 0.0))
    H.apply_build(rig, BUILD)
    H.pin_head(rig, (3.51, 49.08))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, armoured: dents, then cracks; never on the face or skin): the
    scutum's team face (the biggest surface, in front of him in every clip), the galea's dome, the lorica's hoops
    behind the shield arm, the team scarf, and a torn strip from the tunic's hem."""
    rig.damage_spot_at("shield", "scutum", -4.0, 14.0, 8.0, "wood", team=True)
    rig.damage_spot_at("helmet", "helm", -3.0, 64.0, 5.5, "metal")
    rig.damage_spot_at("lorica", "torso", 4.0, 27.0, 6.0, "metal")
    rig.damage_spot_at("hem", "hem", -8.0, 14.0, 8.0, "cloth", kind="strip")


# -- poses ---------------------------------------------------------------------------------------------------------
def shield(a, f, w=92.0):
    return B.arm("r", a, f, w, w_rest=90.0)


def sword(a, f, w):
    return B.arm("l", a, f, w, w_rest=90.0)


STANCE = merge(shield(-56, -18, 92), sword(-40, 8, 16), {"torso": {"r": -3}})
NO_SWORD = {k: v for k, v in STANCE.items() if k not in ("arm_l", "fore_l", "hand_l")}
NO_SHIELD = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r")}
NO_ARMS = {k: v for k, v in STANCE.items() if k not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l")}

RIG = None
SPEED = 81.25
LEGS = B.walk_legs_v3()
GAIT = B.jog_gait(SPEED, LEGS)


def _feet(pose, fr, fl, lr=0.0, ll=0.0, ar=0.0, al=0.0):
    """Planted feet by IK (near foot x, far foot x, lifts, foot angles)."""
    return B.plant(RIG, pose, LEGS, r=(fr, lr, ar), l=(fl, ll, al))


def _idle(f):
    # item 57 C4 (moves.idle_v3): two uneven breaths behind the scutum; on the second he peeks over the rim (keys 3
    # and 4) and taps the gladius on the boss (key 4)
    peek = [0.0, 0.0, 0.2, 0.9, 1.0, 0.3][f]
    tap = [0.0, 0.0, 0.0, 0.3, -0.8, 0.0][f]

    def extra(ctx):
        return merge(sword(-40 + 14 * tap, 8 + 22 * tap, 16 + 30 * tap), {
            "head": {"z": 0.8 * peek, "r": -3 * peek}, "pupils": {"x": 0.4 * peek},
            "arm_r": {"r": -1.5 * ctx["c"]}, "helm": {"z": 0.3 * peek}})
    return M.idle_v3(f, NO_SWORD, extra=extra, face_blink=F.expr("blink"), blink=1)


def _walk(f, report=None):
    # the march: the scutum high on the near forearm swinging a frame late, the gladius low at the hip, pumping
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        c = -math.cos(ctx["lag_p"])                  # +1 = the near (shield) arm forward
        return merge(shield(-50 + 6 * c, 10 + 6 * c, 92),
                     sword(-80 - 14 * c, -30 - 10 * c, 10 - 3 * lag),
                     {"helm": {"z": 0.35 * lag}})
    return M.walk_v3(RIG, f, NO_ARMS, GAIT, legs=LEGS, lean=-9.0, twist=5.0, nod=3.0, extra=extra, report=report)


# attack A, the boss punch and thrust: 11 unique frames, moves.SMALL_MELEE_MS
#        read  dip  PUNCH HOLD smear lead  IMP  over recoil settle settle
# the gladius is pulled back low on the punch, cocked back at the shoulder with its point behind him on the HOLD (so it
# reads in the black silhouette, clear of the body), swung over and driven level past the shield's edge on the IMPACT
S_A = [-40, -60, -100, 190, 100, 20, -6, -8, -24, -36, -40]       # gladius (far) arm, upper (world deg)
S_F = [8, -20, -150, 160, 40, 6, -4, -6, -12, 0, 6]               # forearm (world deg)
S_W = [16, 6, -170, 175, 60, -4, -8, -10, -4, 10, 14]             # the blade (world deg)
H_A = [-56, -40, -4, -36, -40, -44, -46, -48, -50, -54, -56]       # scutum arm (torso deg)
H_F = [-18, -4, 16, -2, -6, -10, -12, -14, -14, -16, -18]
A_T = [-3, -8, -14, 8, -4, -12, -18, -20, -12, -6, -3]
A_H = [0, 4, 6, -4, 0, 4, 8, 8, 4, 1, 0]
A_Q = [-0.02, -0.12, -0.06, 0.08, 0.05, 0.02, -0.14, -0.10, -0.04, 0.02, 0.0]
A_X = [-0.5, -1.5, 4.0, -1.5, 2.5, 5.5, 8.5, 9.0, 6.0, 2.0, 0.5]
A_Z = [0.0, -2.6, -1.0, -2.0, -1.0, -1.4, -2.6, -2.2, -1.4, -0.4, 0.0]
A_FR = [2.0, 2.0, 8.0, 5.0, 9.0, 12.0, 15.0, 15.0, 11.0, 5.0, 2.5]
A_FL = [-2.0, -2.5, -1.5, -3.0, -1.0, 1.0, 3.5, 3.5, 1.0, -1.0, -2.0]
A_LR = [0, 0, 1.0, 0, 2.0, 1.0, 0, 0, 0, 0, 0]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(sword(S_A[f] - t, S_F[f] - t, S_W[f] - t), shield(H_A[f], H_F[f], 92), {
        "torso": {"r": t}, "head": {"r": A_H[f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    pose = _feet(pose, A_FR[f], A_FL[f], lr=A_LR[f])
    if f in (4, 5):
        pose.setdefault("gladius", {})["sz"] = 1.16
    if f in (1, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})
    elif f in (2, 4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return pose


SHIELD_FACE = _sc_pt(0.0, 0.0, 2.0)
STREAK = {"kind": "streak", "joint": "gladius", "point": (G_TIP[0], G_TIP[1], G_TIP[2] - 2.0), "color": STEEL_HI,
          "width_lu": 5.0, "white": 0.35}


def _attack_clip():
    ov = {
        2: [{"kind": "burst", "joint": "scutum", "point": (SHIELD_FACE[0] + 12.0, SHIELD_FACE[1], SHIELD_FACE[2]),
             "r0_lu": 4.0, "r1_lu": 10.0, "n": 4, "a0": -50.0, "arc": 100.0},
            {"kind": "dust", "ground": (10.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 3, "spread": 0.9}],
        4: [dict(STREAK, **{"from": 3, "t1": 0.95})],
        5: [dict(STREAK, **{"from": 3, "t0": 0.25, "t1": 0.95})],
        6: [dict(STREAK, **{"from": 4, "t0": 0.2, "t1": 0.9, "width_lu": 4.5}),
            {"kind": "burst", "joint": "gladius", "point": G_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (-8.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 6, "spread": 0.8}],
    }
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov)


# -- attack B: the low stab under the rim ----------------------------------------------------------------------------
# 0-1 = A read and dip, 2 crouch, 3 HOLD (a deep crouch behind the shield, the gladius drawn back low at the hip),
# 4 smear, 5 lead, 6 IMPACT (a lunge, the blade driven low under the rim), 7 over, 8-10 = A's
#      crouch HOLD smear lead  IMP  over
B_SA = [-100, -130, -70, -40, -24, -22]
B_SF = [-110, -150, -50, -24, -14, -12]
B_SW = [-10, -16, -14, -16, -18, -20]
B_HA = [-44, -40, -40, -42, -44, -44]
B_HF = [-8, -4, -6, -8, -10, -10]
B_T = [-10, -16, -16, -20, -24, -24]
B_H = [6, 10, 8, 10, 12, 12]
B_X = [-1.0, -3.0, 2.0, 6.0, 9.5, 10.0]
B_Z = [-3.4, -6.4, -5.6, -6.0, -6.8, -6.6]
B_Q = [-0.06, -0.12, 0.04, 0.0, -0.14, -0.10]
B_FR = [5.0, 7.0, 9.0, 13.0, 17.0, 17.0]
B_FL = [-5.0, -7.0, -6.0, -5.0, -4.0, -4.0]
B_LR = [0.0, 0.0, 2.5, 1.5, 0.0, 0.0]


def _b_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    k = i - 2
    t = B_T[k]
    pose = merge(sword(B_SA[k] - t, B_SF[k] - t, B_SW[k] - t), shield(B_HA[k], B_HF[k], 92), {
        "torso": {"r": t}, "head": {"r": B_H[k]},
    }, M.body_about((0, 0, 22), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    pose = _feet(pose, B_FR[k], B_FL[k], lr=B_LR[k])
    if i in (4, 5):
        pose.setdefault("gladius", {})["sz"] = 1.16
    if i in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_b():
    ov = {
        4: [dict(STREAK, **{"from": 3, "t1": 0.95})],
        5: [dict(STREAK, **{"from": 3, "t0": 0.3, "t1": 0.95})],
        6: [dict(STREAK, **{"from": 4, "t0": 0.2, "t1": 0.9, "width_lu": 4.5}),
            {"kind": "burst", "joint": "gladius", "point": G_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -40.0, "arc": 120.0},
            {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 11, "spread": 0.9}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, overlays=ov, reuse=reuse)


# -- attack C: the step and stab over the rim, the shield raised high --------------------------------------------------
# 0-1 = A's, 2 the gladius lifted over the shoulder, 3 HOLD (up on his toes, the scutum raised high in front, the
# gladius cocked high over the helmet, clear in the silhouette), 4 smear, 5 lead, 6 IMPACT (a step in, the scutum
# dropped to the chest and the blade driven down over its rim, the point at the foe's chest), 7 over, 8-10 = A's
C_SA = [60, 125, 80, 60, 44, 38]
C_SF = [100, 155, 90, 50, 22, 16]
C_SW = [60, 125, -36, -30, -24, -26]
C_HA = [-20, 10, -14, -28, -40, -42]
C_HF = [30, 60, 30, 14, 2, 0]
C_T = [4, 10, -2, -10, -18, -20]
C_H = [-6, -10, -2, 6, 10, 10]
C_X = [-1.0, -2.5, 2.0, 5.0, 8.0, 8.5]
C_Z = [2.0, 6.0, 3.0, 0.0, -2.0, -1.8]
C_Q = [0.05, 0.10, 0.06, 0.0, -0.15, -0.10]
C_FR = [3.0, 4.0, 7.0, 10.0, 13.0, 13.0]
C_FL = [-3.0, -5.0, -4.0, -3.0, -3.0, -3.0]
C_LR = [1.0, 6.0, 4.0, 2.0, 0.0, 0.0]
C_LL = [0.0, 5.0, 3.0, 0.0, 0.0, 0.0]
C_AR = [-10, -28, -10, 0, 0, 0]
C_AL = [-10, -32, -12, 0, 0, 0]


def _c_pose(i):
    if i in (0, 1) or i >= 8:
        return _attack_pose(i)
    k = i - 2
    t = C_T[k]
    pose = merge(sword(C_SA[k] - t, C_SF[k] - t, C_SW[k] - t), shield(C_HA[k], C_HF[k], 92), {
        "torso": {"r": t}, "head": {"r": C_H[k]},
    }, M.body_about((0, 0, 22), x=C_X[k], z=C_Z[k], q=C_Q[k]))
    pose = _feet(pose, C_FR[k], C_FL[k], lr=C_LR[k], ll=C_LL[k], ar=C_AR[k], al=C_AL[k])
    if i in (4, 5):
        pose.setdefault("gladius", {})["sz"] = 1.14
    if i in (2, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    else:
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    return pose


def _attack_c():
    ov = {
        4: [dict(STREAK, **{"from": 3, "t1": 0.95})],
        5: [dict(STREAK, **{"from": 3, "t0": 0.3, "t1": 0.95})],
        6: [{"kind": "burst", "joint": "gladius", "point": G_TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -150.0, "arc": 140.0},
            {"kind": "dust", "ground": (24.0, 0.0), "size_lu": 6.0, "puffs": 4, "seed": 21, "spread": 1.0}],
    }
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], M.SMALL_MELEE_MS,
                  impact=M.SMALL_MELEE_IMPACT, overlays=ov, reuse=reuse)


def _hit(k):
    def recoil(a):
        return merge(shield(-56 + 16 * max(a, 0), -18 + 22 * max(a, 0), 92),
                     {"arm_l": {"r": 12 * a}, "gladius": {"r": 10 * a}, "brow": {"z": 1.2 * max(a, 0)}})
    return M.hit_v2(k, "medium", NO_SHIELD, recoil, face_hurt=F.expr("squeeze", "grit"))


# -- die (C1, C10): deaths_v3 "d1.reel". Struck on the shoulder he spins round behind his scutum, its team face to the
# viewer (never more than 30 degrees a step), sways and goes over sideways, and the galea comes off in one arc (C7) and
# rolls clear. The Hoplite goes over backward, the Shield Bearer crumples; he reels
DIE_NAME = "d1.reel"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 26.0, 12.0
DIE_DZ = [0.1, 0.8, 4.2, 6.5, 9.5, 9.4, 8.6, 8.8]      # settles each pose on the ground (measured)
GL_TUCK = [0.0] * 8   # the sword arm too
SC_TUCK = [0.0] * 8
SC_FACE = -1.0
SC_KEEP = [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.85, 0.85]   # settled, the scutum lies a touch flatter (sheet budget)
HELM_FALL = D3.prop_fall(DIE_NAME, DIE_TEMPO, detach=4, start=(-2.0, -8.0), v0=(30.0, 10.0), floor_z=-41.7, r0=-20.0,
                         spin_dps=-380.0, g=1600.0, bounce=0.2, lie_at=90.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        # the scutum turns on his arm against the spin, so its team face stays to the viewer (never edge-on)
        out = {"body": {"z": DIE_DZ[kk]}, "scutum": {"rz": SC_FACE * SC_KEEP[kk] * D3.path(DIE_NAME)[kk]["rz"]}, "arm_l": {"r": 30 * ctx["flail"] + GL_TUCK[kk]}, "arm_r": {"r": SC_TUCK[kk]}}
        if HELM_FALL[kk] is not None:
            x, z, r = HELM_FALL[kk]
            out.update({"helm": {"hide": True}, "helm_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return D3.biped(k, DIE_NAME, STANCE, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                    skip=("arm_r", "fore_r"))


def _die_clip():
    land = D3.land_x(DIE_NAME, DIE_CZ, HEIGHT_LU)
    ov = {5: [M.ground_dust(land, size_lu=8.0, seed=93, puffs=3, spread=1.2, soft=True)]}
    # seven of the eight keys (sheet budget: the reel lies wide, the scutum facing us): the last lying key differs
    # from the one before by 3 degrees of roll, so the settle holds key 6 instead
    return M.die_clip([_die(k) for k in range(7)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land,
                      path=D3.path(DIE_NAME)[:7], overlays=ov, seq=[0, 1, 2, 3, 4, 4, 5, 6, 6, 6])


# ready (C6): crouched behind the scutum held out in front, the gladius drawn back at the hip for the stab under the
# rim, rocking on bent knees
def _ready(f):
    def extra(ctx):
        return merge(shield(-54 + 2 * ctx["rock"], -24, 92), sword(-100 + 4 * ctx["lift"], -40 + 4 * ctx["lift"],
                                                                   6 + 2 * ctx["lift"]))
    guard = merge({k2: v for k2, v in STANCE.items() if k2 not in ("arm_r", "fore_r", "hand_r", "arm_l", "fore_l",
                                                                    "hand_l")},
                  {"torso": {"r": -8}, "head": {"r": 6}, "thigh_r": {"r": 14}, "shin_r": {"r": -14},
                   "thigh_l": {"r": -10}, "shin_l": {"r": -8}, "hips": {"z": -1.6}, "pupils": {"x": 0.5}},
                  F.expr("grit"), {"brow": {"z": -0.9}})
    return M.ready_v1(f, guard, extra=extra)


# -- the testudo's formation clips (extras sheet) ------------------------------------------------------------------
# Every role is a pose on the same rig. FRONT: crouched behind the scutum held out in front and turned 45 degrees to
# face the foe (its team face still reads, and it covers his own flank, so the wall holds whichever of the near row's
# members the view draws on top), the galea and the eyes over the rim, the gladius drawn back at the hip.
# SIDE: crouched behind the scutum held flat on the near side, a wall of team colour from shin to chin. ROOF: the far
# depth row: the scutum raised as high as the arm goes and tilted up toward the camera like a roof slab, so that drawn
# in the far row (12-16 lu up the screen) it covers the near row's helmets. The lock: a dip (the knees give, the
# shield drawn in), the slam (a 0.9 / 1.1 squash), a settle; the break: the shield swings down and out, the sword
# comes up with a yell.
# body (x, z, torso, head pitch, head drop), the scutum arm (a, f, w), the scutum's own roll and yaw, the gladius arm
# (a, f, w world) and the planted feet (near x, far x, far foot angle)
ROLE = {
    "front": dict(x=1.6, z=-7.0, t=-10, h=8, hz=0.0, shield=(-50, -40, 96), sc=(0.0, 45.0), lift=0.0,
                  sword=(-100, -40, 6), feet=(9.0, -9.0, -22.0), crest=False),
    "side": dict(x=0.8, z=-7.0, t=-6, h=6, hz=0.0, shield=(-70, -40, 92), sc=(0.0, 0.0), lift=0.0,
                 sword=(-100, -40, 6), feet=(6.0, -7.0, -18.0), crest=False),
    # the roof: the arm cannot lift a scutum above a head this big, so the slab rides 8 lu above the raised hand (its
    # near edge hides the grip) and the head tucks down into the scarf (a cartoon turtle tuck)
    "roof": dict(x=0.4, z=-4.0, t=-2, h=-10, hz=-9.0, shield=(70, 90, 5), sc=(0.0, -55.0), lift=8.0,
                 sword=(-100, -40, 6), feet=(4.0, -6.0, -12.0), crest=False),
}


def _role_pose(role, br=0.0, peek=0.0, dz=0.0, q=0.0, dip=0.0, face="grit"):
    """A formation pose: the role's hold, `br` a breath (0-1), `peek` the head up over the rim, `dz` an extra
    drop, `q` a squash, `dip` 0..1 toward the anticipation (the shield drawn in, the knees soft); `face` the
    mouth (None leaves the face to the caller)."""
    R = ROLE[role]
    sa, sf, sw = R["shield"]
    rx, rz = R["sc"]
    ka, kf, kw = R["sword"]
    fr, fl, al = R["feet"]
    t = R["t"] - 1.2 * br + 4.0 * dip
    h = R["h"] + 2.0 * peek - 3.0 * dip
    sa, sf = sa - 12.0 * dip + 1.0 * br, sf - 10.0 * dip + 1.0 * br
    pose = merge(shield(sa, sf, sw), sword(ka - t, kf - t, kw - t), {
        "scutum": {"rx": rx * (1.0 - 0.35 * dip), "rz": rz * (1.0 - 0.35 * dip), "x": -R["lift"] * (1.0 - dip)},
        "torso": {"r": t}, "head": {"r": h, "z": R["hz"] + 1.4 * peek}, "pupils": {"x": 0.5},
        "helm": {"z": 0.3 * peek},
    }, M.body_about((0, 0, 22), x=R["x"] - 1.0 * dip, z=R["z"] + dz - 0.3 * br - 1.5 * dip, q=q))
    if not R["crest"]:
        pose["crest"] = {"hide": True}
    pose = _feet(pose, fr, fl, al=al)
    return merge(pose, F.expr(face), {"brow": {"z": -0.9}}) if face else pose


ROLES = ("front", "side", "roof")
# the lock (A18.17.6 closeMs 400): the dip (shared by the roles), the swing into the role, the SLAM, the settle (the
# hold's first frame); the break (openMs 300): the release out of the role, the swing out with the sword up (shared),
# the open guard (the idle's first frame)
LOCK_MS = [120, 80, 100, 100]
BREAK_MS = [100, 100, 100]
HOLD_MS = [220, 200, 220, 200, 180, 180]
GLANCE_MS = [60, 70]
# the covered shuffle at the closed pace (81.25 x paceBp 5,000 = 40.6 lu/s): 6 frames in 720 ms, both feet down for
# most of the cycle, a low lift; the hips stay crouched with a 1.4 lu bob, so the shields stay steady
SHUFFLE_SPEED = 40.6
SHUFFLE = None
SHUFFLE_BOB = [-4.6, -5.2, -4.2, -3.8]
SHUFFLE_SQ = [-0.01, -0.03, 0.0, 0.02]


def _shuffle_gait():
    global SHUFFLE
    if SHUFFLE is None:
        from ageborn_art import gait as GT
        SHUFFLE = GT.Gait(6, 720, SHUFFLE_SPEED, GT.biped_feet(LEGS["l"], LEGS["r"], x_mid=1.6), 0.6, lift=3.0,
                          kick=1.0, reach=0.0, toe_off=14.0, early_lift=0.8, drag=0.3, lift_peak=0.4)
    return SHUFFLE


def _upper(role):
    """The role's arms, scutum and head without the legs (the shuffle solves the legs)."""
    R = ROLE[role]
    sa, sf, sw = R["shield"]
    rx, rz = R["sc"]
    ka, kf, kw = R["sword"]
    t = R["t"]
    pose = merge(shield(sa, sf, sw), sword(ka - t, kf - t, kw - t), {
        "scutum": {"rx": rx, "rz": rz, "x": -R["lift"]}, "head": {"z": R["hz"]}, "pupils": {"x": 0.5}})
    if not R["crest"]:
        pose["crest"] = {"hide": True}
    return pose


def _shuffle(role, f, report=None):
    R = ROLE[role]

    def extra(ctx):
        return {"body": {"x": R["x"]}, "head": {"r": R["h"] + 0.5 * R["t"]}}
    pose = M.walk_v3(RIG, f, _upper(role), _shuffle_gait(), legs=LEGS, bob=SHUFFLE_BOB, sq=SHUFFLE_SQ,
                     tbob=[0.0, -0.4, 0.0, 0.3], lean=R["t"], twist=2.0, nod=1.0, extra=extra, report=report)
    return merge(pose, F.expr("grit"), {"brow": {"z": -0.9}})


# the crest folds down as he ducks into the shell and springs back as he breaks out (hidden while closed, so the near
# row's brushes never cover the roof): flattened onto its holder in the lock's dip, half up in the break's release
CREST_DUCK = {"sz": 0.45, "sx": 0.9}
CREST_RISE = {"sz": 0.55, "sx": 0.92}
CREST_UP = {"sz": 0.85}


def _dip():
    """The lock's anticipation, the same for every role: the knees give, the shield is drawn in to the chest, the
    gladius drawn back, the crest folding down."""
    pose = merge(shield(-46, -10, 92), sword(-110, -60, 0), {"torso": {"r": 2}, "head": {"r": -2},
                                                             "crest": dict(CREST_DUCK)},
                 M.body_about((0, 0, 22), x=-1.0, z=-3.0, q=-0.04))
    pose = _feet(pose, 4.0, -5.0, al=-8.0)
    return merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})


def _break_out():
    """The break's swing out, the same for every role: the shield swung down and out, the gladius up, a yell."""
    pose = merge(shield(-80, -50, 80), sword(40, 90, 70), {"torso": {"r": -4}, "head": {"r": 4},
                                                           "crest": dict(CREST_UP)},
                 M.body_about((0, 0, 22), x=1.0, z=-1.2, q=0.04))
    pose = _feet(pose, 4.0, -4.0)
    return merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})


def _release(role):
    """The break's first frame: out of the role, the shield starting to swing down, the sword coming up."""
    pose = {k: v for k, v in _role_pose(role, dip=0.5, face=None).items() if k not in ("arm_l", "fore_l", "hand_l")}
    pose = merge(pose, sword(-20, 30, 50))
    pose["crest"] = dict(CREST_RISE)          # back from hidden: half up
    return merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})


def _glance(role, k):
    """A covered hit: the scutum alone shudders 2 lu (knocked back, then a small rebound); no body flinch."""
    pose = _role_pose(role)
    push = (-2.0, 0.8)[k]
    # the hand's local -X points up the arm in the roof's grip and back toward the body in the others: a roof slab is
    # knocked down, a wall shield back
    pose["scutum"]["x"] = -ROLE[role]["lift"] - push if role == "roof" else push
    return pose


def _formation_clips():
    out = []
    for role in ROLES:
        out.append(M.clip(f"hold_{role}", [_role_pose(role, br=b, peek=p) for b, p in ((0.0, 0.0), (1.0, 0.0),
                                                                                         (0.5, 1.0))],
                          HOLD_MS, sequence=[0, 1, 0, 1, 2, 0], loop=True))
    for role in ROLES:
        slam = {"kind": "dust", "ground": (16.0 if role == "front" else 8.0, 0.0), "size_lu": 5.5, "puffs": 3,
                "seed": 91 + ROLES.index(role), "spread": 0.9}
        reuse = {3: (f"hold_{role}", 0)}
        if role != "front":
            reuse[0] = ("lock_front", 0)
        out.append(M.clip(f"lock_{role}", [_dip(), _role_pose(role, dip=0.5), _role_pose(role, q=-0.10, dz=-1.2),
                                           _role_pose(role)], LOCK_MS, reuse=reuse,
                          overlays={2: [slam]} if role != "roof" else None))
    for role in ROLES:
        reuse = {2: ("idle", 0)}
        if role != "front":
            reuse[1] = ("break_front", 1)
        out.append(M.clip(f"break_{role}", [_release(role), _break_out(), _idle(0)], BREAK_MS, reuse=reuse))
    for role in ROLES:
        out.append(M.walk_clip(f"walk_{role}", RIG, lambda f, report=None, r=role: _shuffle(r, f, report),
                               _shuffle_gait(), "biped"))
        out.append(M.clip(f"glance_{role}", [_glance(role, k) for k in range(2)], GLANCE_MS))
    return out


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "medium", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ] + _formation_clips()
    return M.check_variants(M.check_contract_v2(cl))


# -- the card portrait: the four in a tortoise, one helmet peeking over the front shield ------------------------------
# gen_portraits.py makes every other card still from the first idle frame; the Legion's still is the squad closed
# (item 45 4.1), composed from the render's outlined formation frames the way the battle view stages a closed squad:
# the roof pair in the far row (up the screen and behind), the front and the side member in the near row, the front
# one peeking over his rim, the side member drawn last (his scutum over the front member's flank, as the spike found:
# the other way round the wall breaks up). gen_portraits.py calls this for the Legion (OWN_STILL), or by hand:
#   <venv>/bin/python -c "import sys; sys.path.insert(0, 'art/blender'); from units import legion; \
#       legion.portrait('<render out dir>')"     (after a render that kept its _frames/)
PORTRAIT = [("hold_roof_00", -12.0, 14.0), ("hold_roof_01", 6.0, 14.0), ("hold_front_02", 11.0, 0.0),
            ("hold_side_00", -4.0, 0.0)]


def portrait(out_dir):
    import os

    import gen_portraits as GP
    import numpy as np
    fin = os.path.join(out_dir, "_frames", SLUG, "final")
    ppl = 2.46                        # the HD render density (lu to px)
    base_acc = team_acc = None
    for name, x, y in PORTRAIT:
        b = GP.load(os.path.join(fin, f"{name}.png"))
        tp = os.path.join(fin, f"{name}_team.png")
        t = GP.load(tp) if os.path.exists(tp) else np.zeros_like(b)
        if base_acc is None:
            H, W = b.shape[:2]
            base_acc = np.zeros((H + 60, W + 80, 4), np.float32)
            team_acc = np.zeros_like(base_acc)
        dx, dy = round(40 + x * ppl), round(50 - y * ppl)
        a = np.maximum(b[..., 3], t[..., 3])[..., None]
        for acc, lay in ((base_acc, b), (team_acc, t)):
            sub = acc[dy:dy + b.shape[0], dx:dx + b.shape[1]]
            prem = np.dstack([lay[..., :3] * lay[..., 3:4], lay[..., 3:4]])
            sub[:] = prem + sub * (1.0 - a)
    out = []
    for acc in (base_acc, team_acc):
        al = acc[..., 3:4]
        out.append(np.dstack([np.where(al > 1e-4, acc[..., :3] / np.maximum(al, 1e-4), 0.0), al]))
    base, team = out
    al = np.maximum(base[..., 3], team[..., 3])
    ys, xs = np.nonzero(al > 0.05)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    side = max(x1 - x0, y1 - y0)
    pad = int(side * 0.05)
    side += 2 * pad
    sx0, sy0 = int((x0 + x1) / 2 - side / 2), int((y0 + y1) / 2 - side / 2)

    def crop(arr):
        o = np.zeros((side, side, 4), np.float32)
        ax0, ay0 = max(0, sx0), max(0, sy0)
        ax1, ay1 = min(arr.shape[1], sx0 + side), min(arr.shape[0], sy0 + side)
        o[ay0 - sy0:ay1 - sy0, ax0 - sx0:ax1 - sx0] = arr[ay0:ay1, ax0:ax1]
        return o
    os.makedirs(GP.DST, exist_ok=True)
    GP.save(GP.resize(crop(base), GP.SIZE), os.path.join(GP.DST, f"{SLUG}.png"))
    GP.save(GP.resize(crop(team), GP.SIZE), os.path.join(GP.DST, f"{SLUG}_team.png"))
    print("portrait", SLUG, "(the four in a tortoise)", flush=True)

