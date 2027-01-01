"""Trench Mortar: Industrial Age rare Long range (CONTENT_PLAN 5.5, DESIGN H6). A two-man stovepipe mortar, ~66 lu.

Look (A11, Industrial palette): two trench gunners carrying a little stovepipe mortar on its square
baseplate, slung between two carrying poles. The gunner (the full figure) wears a team steel helmet,
a team jacket with a leather crossbelt and a canvas shell bag, iron-blue trousers and khaki puttees;
the mate behind him (a smaller figure) wears a team knitted cap and a team jerkin and carries a
finned mortar bomb.

"A viewer expects the loader to drop a bomb down the stovepipe, both cover their ears, thoomp; and
the two to jog with the tube and baseplate slung between them."

Animation (ANIM_SPEC G1 jog for both men, appendix B for artillery: aimed shot, quick shot):
  idle      moves.idle_v3 medium (item 57 C4): the gunner shades his eyes down the range, the mate blows on the match
  walk      walk v3 bounce jog at ground speed (card 60 x 1.25 = 75 lu/s), both men's feet planted by
            IK on one gait (the mate half a step behind), the mortar swinging on its poles
  attack    DROP AND DUCK: they set the mortar down, the gunner kneels and steadies the bipod while
            the mate holds the bomb over the muzzle (the held extreme, a hold loop), lets it drop,
            THOOMP (a flash and a puff from the muzzle, the baseplate hops), both duck with hands
            over their ears
  attack_b  QUICK DROP: the mate drops the bomb at arm's length while the gunner stands, turns away
            and covers his ears (a tall silhouette against A's kneel)
  hit       biped_v2 light (C3): the gunner is knocked back, the mate flinches
  die       d1.heap timing (C1, C10): the gunner slumps forward over the tube; the mate
            sits down hard and keels over backward

Detail standard (art round W3, Track INDUSTRIAL): a trench crew's kit. The gunner's helmet with a team-dark rim and
its rivets, the jacket's team-dark yoke and back seams and a pocket flap, the canvas shell bag's flap and strap,
puttees wound in spirals; the mate's knitted cap ribbed in team-dark and his waistcoat's seam; the mortar's tube
blackened at its mouth, the baseplate riveted, a polished band down the tube and the bomb's fins. They are a crew,
not a vehicle (soldier family): smoke rises from the mortar's mouth, nothing burns. Damage spots (posed frames
measured): the gunner's jacket (r 7.5), his helmet, the mate's waistcoat, the shell bag, a strip from the jacket's hem;
smoke from the mortar's mouth.
"""
import math

from ageborn_art import biped_v2 as K2
from ageborn_art import deaths_v3 as D3
from ageborn_art import face as F
from ageborn_art import gait as GT
from ageborn_art import heads as H
from ageborn_art import kit_gunpowder as G
from ageborn_art import kit_medieval as K
from ageborn_art import moves as M
from ageborn_art import rigs_industrial as I
from ageborn_art import rigs_gunpowder as B
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import industrial_w3 as IW

SLUG = "trench_mortar"
GAIT_NAME = "biped"
NAME = "Trench Mortar"
HEIGHT_LU = 66
CANVAS = (460, 300)
FEET = (280, 262)
ANCHORS = {"head": (2, 64), "hitCenter": (-8, 30), "muzzle": (2, 40)}  # shells leave over the gunner's head
NO_RETIME = True

SHOE = "#3A302B"
MORTAR = "#4F555C"
BED = "#5A4A3C"
PUTTEE = "#8F8670"
SHELL = "#7C8288"
MATE_X = -30.0                       # the mate's hips (character space)
MORT = (21.0, 0.0, 18.0)             # the mortar sits in front of the gunner (carried height)
MOUTH = (MORT[0] + 4.0, MORT[1], MORT[2] + 13.0)
HAT_C = (1.0, 0.0, 57.0)
PUTTEE_DK = "#77705C"      # W3: the puttees' spiral wraps
CANVAS_DK = "#6F6756"      # the shell bag's flap
SOOT = "#2F2D2E"           # the mortar's blackened mouth
TUBE_HI = "#7E858D"        # the tube's polished band

# the detail standard (art round W3): the pilot's soldier lifts; cloth, canvas, leather, iron and skin apart
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 1.2
LOOK_SHADE = IW.SHADE_SOLDIER
LOOK_RIM = IW.RIM_SOLDIER
# the head (Track FACES, item 55 T-R2): the Industrial bruiser (a square jaw, a broken nose, small deep-set eyes) with
# stubble: the mortar's gunner
HEAD_TYPE = H.card("industrial", "bruiser", hair=None, beard="stubble", moustache=None, tone="warm")
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, B.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = IW.kinds({B.SKIN: "skin", B.HAIR: "fur", I.DENIM: "cloth", PUTTEE: "cloth", PUTTEE_DK: "cloth",
                           "#8C826C": "cloth", CANVAS_DK: "cloth", I.LEATHER: "leather", B.LEATHER: "leather",
                           SHOE: "leather", I.COAL_LT: "cloth", MORTAR: "iron", TUBE_HI: "iron", SOOT: "iron",
                           I.IRON: "iron", I.IRON_DK: "iron", SHELL: "iron", BED: "wood", B.PUPIL: "skin",
                           "team": "cloth"})


def _cap(rig, joint):
    """A round team steel helmet with a wide brim and a leather chinstrap band."""
    x, y, z = HAT_C
    g = Geo().blob((x, y, z + 1.6), (11.6, 11.2, 6.6), p=2.2)
    g.clip((x, y, z - 2.0), (0, 0, -1))
    g.blob((x + 0.6, y, z - 1.6), (15.4, 14.2, 1.2), p=2.4)
    rig.part(joint, g, team=True, finish="metal")
    g = Geo().sphere((x + 1.0, y, z + 8.0), 1.4, cuts=2)
    rig.part(joint, g, I.IRON_DK, finish="metal", outline=0.4)
    # W3: a team-dark rim round the brim and rivets round the dome's foot
    g = Geo().lathe([(15.3, -0.6), (15.6, 0), (15.3, 0.6)], (x + 0.6, y, z - 1.6), (x + 0.6, y, z - 1.2), segs=28)
    IW.team_dark(rig, joint, g, outline=0.3)
    g = Geo()
    for a in (200.0, 235.0, 270.0, 305.0, 340.0):
        t = math.radians(a)
        g.sphere((x + 11.2 * math.cos(t), y + 10.8 * math.sin(t), z + 0.4), 0.8, cuts=2)
    rig.part(joint, g, I.IRON_LT, finish="metal", outline=0.3)


RIG = None


def _mate(rig):
    """The mate: a simpler second figure (hips, torso, head with dot eyes, arms, IK legs)."""
    mx = MATE_X
    rig.joint("m_hips", "body", (mx, 0, 15.0))
    rig.joint("m_torso", "m_hips", (mx, 0, 17.0))
    for s, y in (("r", -4.6), ("l", 4.6)):
        k = 1.0 if s == "r" else 0.8
        rig.joint(f"m_thigh_{s}", "m_hips", (mx, y, K.V3_THIGH_Z - 1.0))
        rig.joint(f"m_shin_{s}", f"m_thigh_{s}", (mx + 0.5, y, K.V3_KNEE_Z - 0.6))
        rig.joint(f"m_foot_{s}", f"m_shin_{s}", (mx + 1.0, y, K.V3_ANKLE_Z))
        from ageborn_art import colors as C
        g = Geo().capsule((mx, y, K.V3_THIGH_Z - 1.0), (mx + 0.5, y, K.V3_KNEE_Z - 0.6), 4.0, 3.6)
        rig.part(f"m_thigh_{s}", g, C.scale(I.DENIM, k))
        g = Geo().capsule((mx + 0.5, y, K.V3_KNEE_Z - 0.6), (mx + 1.0, y, K.V3_ANKLE_Z + 0.4), 3.4, 3.2)
        rig.part(f"m_shin_{s}", g, C.scale(PUTTEE, k))
        g = Geo().blob((mx + 2.5, y, 2.3), (3.8, 3.8, 2.3), p=2.8, taper=(1.02, 0.86))
        rig.part(f"m_foot_{s}", g, C.scale(SHOE, k), finish="gloss")
    g = Geo().blob((mx, 0, 26.0), (8.8, 8.2, 9.0), p=2.4, taper=(1.05, 0.95))
    rig.part("m_torso", g, team=True)                                # team waistcoat
    mface = F.Face(rig, "m_torso", [Geo().blob((mx, 0, 26.0), (8.8, 8.2, 9.0), p=2.4, taper=(1.05, 0.95))])
    IW.folds(rig, "m_torso", mface, [[(mx - 4.0, 33.0), (mx - 4.4, 22.0)], [(mx + 4.0, 33.0), (mx + 4.2, 22.0)]],
             w=1.0)                                                  # W3: the waistcoat's seams
    g = Geo().blob((mx + 0.4, 0, 18.4), (8.6, 8.0, 3.6), p=2.6)
    rig.part("m_torso", g, I.LEATHER)
    rig.joint("m_head", "m_torso", (mx + 1.0, 0, 34.0))
    hd = Geo().blob((mx + 1.4, 0, 41.0), (8.6, 8.2, 8.4), p=2.3)
    hd.blob((mx + 10.2, -0.4, 40.0), (2.6, 2.4, 2.6), p=2.0)
    rig.part("m_head", hd, B.SKIN)
    g = Geo()
    for y in (-3.4, 3.2):
        g.blob((mx + 8.6, y, 42.6), (1.4, 1.2, 1.9), p=2.2)
    rig.part("m_head", g, B.PUPIL, outline=0, highlight=False)       # dot eyes
    g = Geo().blob((mx + 0.6, 0, 46.0), (8.8, 8.6, 5.0), p=2.4)
    g.clip((0, 0, 44.4), (0, 0, -1))
    g.blob((mx - 6.0, 0, 47.8), (2.8, 2.8, 2.4), p=2.2)
    rig.part("m_head", g, team=True)                                 # knitted cap
    cap = Geo().blob((mx + 0.6, 0, 46.0), (8.8, 8.6, 5.0), p=2.4)
    cap.clip((0, 0, 44.4), (0, 0, -1))
    kface = F.Face(rig, "m_head", [cap])
    IW.folds(rig, "m_head", kface, [[(mx + x, 50.4), (mx + x * 1.1, 45.2)] for x in (-5.0, -2.0, 1.0, 4.0)], w=0.8)
    # arms holding the poles / the linstock
    for s, y in (("r", -9.4), ("l", 9.0)):
        rig.joint(f"m_arm_{s}", "m_torso", (mx, y, 31.0))
        rig.joint(f"m_fore_{s}", f"m_arm_{s}", (mx, y, 24.0))
        g = Geo().capsule((mx, y, 31.0), (mx, y, 24.0), 3.4, 3.0)
        rig.part(f"m_arm_{s}", g, team=True)
        g = Geo().capsule((mx, y, 24.0), (mx, y, 18.6), 3.0, 2.8)
        g.blob((mx + 0.3, y, 17.6), (3.4, 3.2, 3.4), p=2.3)
        rig.part(f"m_fore_{s}", g, B.SKIN)
    rig.joint("linstock", "m_fore_r", (mx, -10.0, 18.0))
    g = Geo().capsule((mx + 0.4, -11.4, 15.0), (mx + 0.4, -11.4, 23.0), 2.6, 2.2)
    rig.part("linstock", g, SHELL, finish="metal", outline=0.6)          # the finned bomb
    g = Geo().blob((mx + 0.4, -11.4, 14.0), (3.0, 3.0, 1.0), p=2.6)
    rig.part("linstock", g, I.IRON_DK, finish="metal", outline=0.4)


def _jacket_detail(rig):
    """W3: the gunner's jacket (team-dark yoke and back seams, a pocket flap), the shell bag's flap, the puttees
    wound in spirals (the surfaces rebuilt for the ray casts)."""
    coat = Geo().blob((0, 0, 28.0), (10.6, 9.8, 11.4), p=2.4, taper=(1.06, 0.95))
    coat.blob((0, 0, 18.8), (10.2, 9.4, 4.6), p=2.6)
    face = F.Face(rig, "torso", [coat])
    IW.folds(rig, "torso", face, [[(-10.0, 34.0), (-4.0, 35.4), (2.0, 35.8)], [(-6.8, 34.6), (-7.2, 27.0), (-6.8, 22.6)]],
             w=1.1)
    IW.panel(rig, "torso", face, [(3.4, 26.4), (8.4, 26.8), (8.2, 28.4), (3.6, 28.0)])
    g = Geo().blob((-5.2, 6.8, 23.4), (3.2, 0.7, 1.6), p=2.8, rot=(0, 20, 0))
    rig.part("torso", g, CANVAS_DK, outline=0.3)
    for s_ in ("r", "l"):
        y = 6.0 * (-1 if s_ == "r" else 1)
        shin = Geo().capsule((0.5, y, K.V3_KNEE_Z), (1.0, y, K.V3_ANKLE_Z + 0.4), 3.7, 3.7)
        pface = F.Face(rig, f"shin_{s_}", [shin])
        g = Geo()
        for z in (6.4, 8.6, 10.8):
            IW.ribbon(g, pface, [(-3.4, z - 1.2), (4.4, z + 1.2)], 0.7, 0.3)
        rig.part(f"shin_{s_}", g, PUTTEE_DK if s_ == "r" else "#5F5A4A", outline=0, highlight=False)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Industrial vocabulary): the long-
    service medal pinned at the near breast by the shoulder, where his arms and his tool never cover it; the goggles
    on the gunner's steel helmet; the ace's scarf knotted at the near side of the collar, so its ends stream back
    over his shoulder; the mate behind him wears none."""
    rig.mark_spot_at("token", "arm_r", 0.0, 33.0, 7.5, 4, "medal", team=True)
    rig.mark_spot("crest", "hat", (2.0, -2.0, 65.0), 14.0, 7, "goggles")
    rig.mark_spot_at("motion", "arm_r", -3.0, 38.0, 18.0, 10, "scarf", team=True, turn=-50, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, soldier: a crew; never on the face or skin), measured in the posed
    frames: the gunner's jacket front (r 7.5; the mate stands against his back), his helmet, the mate's back (his arms
    and the shell cover his front), the gunner's near trouser leg (the shell bag rides on the far hip, behind the
    coat), a strip torn from the jacket's hem; smoke from the mortar's mouth (a crew smokes; only vehicles burn)."""
    rig.damage_spot_at("jacket", "torso", 3.0, 28.0, 7.5, "cloth", team=True)
    rig.damage_spot_at("helmet", "hat", -2.0, 62.0, 5.5, "metal", team=True)
    rig.damage_spot_at("mate", "m_torso", MATE_X - 6.0, 26.0, 5.5, "cloth", team=True)
    rig.damage_spot_at("leg", "thigh_r", -0.6, 14.0, 5.0, "cloth", fill=I.DENIM)
    rig.damage_spot_at("hem", "torso", 4.0, 18.0, 7.0, "cloth", kind="strip", team=True)
    rig.damage_spot("mouth", "mortar", MOUTH, 5.0, "smoke", kind="emit", normal=(0, 0, 1))


def build(rig):
    global RIG
    RIG = rig
    K.skeleton_v3(rig)
    G.legs_v3(rig, I.DENIM, SHOE, stocking=PUTTEE, buckle=False, thigh_r=4.4)

    coat = Geo().blob((0, 0, 28.0), (10.6, 9.8, 11.4), p=2.4, taper=(1.06, 0.95))
    coat.blob((0, 0, 18.8), (10.2, 9.4, 4.6), p=2.6)
    rig.part("torso", coat, team=True)
    g = Geo().capsule((1.0, -10.0, 37.0), (10.4, 1.0, 22.0), 1.6)
    rig.part("torso", g, I.LEATHER, outline=0.6)                     # crossbelt
    g = Geo().blob((-6.0, 9.0, 21.0), (3.4, 2.6, 4.4), p=2.6, rot=(0, 20, 0))
    rig.part("torso", g, "#8C826C", outline=0.5)                     # canvas shell bag
    _jacket_detail(rig)
    g = Geo().blob((0.4, 0, 19.8), (10.6, 9.8, 1.6), p=3.0)
    rig.part("torso", g, B.LEATHER)

    hair = Geo().blob((-5.6, 0, 47.0), (6.0, 10.6, 6.6), p=2.2)
    H.head(rig, HEAD_TYPE, skin=B.SKIN, hair=B.HAIR, c=(2, 0, 48.6), r=(11.6, 11.0, 11.4), cx=12.2, cz=50.0,
           nose=(14.2, -0.6, 47.0), eye_dy=(-4.6, 4.4), eye_r=(3.8, 3.6, 4.5), mouth_x=13.6, mouth_dz=-8.4,
           capped=True, extra_geos=[hair], brow_hex=B.HAIR)
    rig.part("head", hair, B.HAIR, finish="hair")
    rig.joint("hat", "head", HAT_C)
    _cap(rig, "hat")
    rig.joint("hat_loose", "root", HAT_C, hidden=True)
    _cap(rig, "hat_loose")
    for s in ("r", "l"):
        B.arm_parts(rig, s, team_sleeve=True, cuff=I.COAL_LT)

    _mate(rig)

    # the stovepipe mortar: a square baseplate, a long tube at 65 degrees and a bipod, slung on two poles
    rig.joint("mortar", "body", MORT)
    rig.rest_scale["mortar"] = 1.55
    mx, my, mz = MORT
    g = Geo().blob((mx - 3.0, my, mz - 3.0), (7.0, 6.0, 1.4), p=4.0)
    rig.part("mortar", g, I.IRON_DK, finish="metal", outline=0.6)       # baseplate
    g = Geo()
    for y in (-7.0, 7.0):
        g.capsule((mx - 14.0, y, mz - 1.0), (mx + 12.0, y, mz - 1.0), 1.0)
    rig.part("mortar", g, BED, outline=0.6)                             # carrying poles
    ax = (math.cos(math.radians(65)), 0, math.sin(math.radians(65)))
    p0 = (mx - 3.0, my, mz - 2.0)
    p1 = (p0[0] + ax[0] * 20.0, my, p0[2] + ax[2] * 20.0)
    g = Geo().capsule(p0, p1, 2.6, 2.6)
    rig.part("mortar", g, MORTAR, finish="metal", outline=0.8)          # tube
    g = Geo().capsule((p0[0] + ax[0] * 2.0 + 1.3, my - 2.0, p0[2] + ax[2] * 2.0 - 0.6),
                      (p0[0] + ax[0] * 16.0 + 1.3, my - 2.0, p0[2] + ax[2] * 16.0 - 0.6), 0.5, segs=8, rings=2)
    rig.part("mortar", g, TUBE_HI, finish="metal", outline=0)          # W3: its polished band
    g = Geo().lathe([(2.65, 0), (2.75, 1.4), (2.65, 2.8)], (p0[0] + ax[0] * 17.2, my, p0[2] + ax[2] * 17.2),
                    (p0[0] + ax[0] * 20.0, my, p0[2] + ax[2] * 20.0), segs=18)
    rig.part("mortar", g, SOOT, outline=0)                              # its blackened mouth
    g = Geo()
    for dx in (-8.0, -3.0, 2.0):
        g.sphere((mx + dx, my - 6.0, mz - 2.4), 0.7, cuts=2)
    rig.part("mortar", g, I.IRON_LT, finish="metal", outline=0.3)      # the baseplate's rivets
    g = Geo().lathe([(2.8, -0.8), (3.1, 0), (2.8, 0.8)], (p0[0] + ax[0] * 8.0, my, p0[2] + ax[2] * 8.0),
                    (p0[0] + ax[0] * 10.0, my, p0[2] + ax[2] * 10.0), segs=18)
    rig.part("mortar", g, team=True, outline=0.4)                       # a team band on the tube
    g = Geo()
    for y in (-3.0, 3.0):                                               # bipod legs
        g.capsule((p0[0] + ax[0] * 11.0, my, p0[2] + ax[2] * 11.0), (mx + 8.0, y * 1.6, mz - 3.0), 0.8)
    rig.part("mortar", g, I.IRON, finish="metal", outline=0.5)
    mouth = p1
    rig.track("muzzle", "mortar", mouth)
    rig.joint("flash", "mortar", mouth, hidden=True)
    g = Geo().blob((mouth[0] + ax[0] * 5.0, my - 1, mouth[2] + ax[2] * 5.0), (4.0, 2.0, 6.4), p=2.0, rot=(0, -25, 0))
    rig.part("flash", g, glow=B.FIRE, outline=0)
    g = Geo().blob((mouth[0] + ax[0] * 3.0, my - 2, mouth[2] + ax[2] * 3.0), (2.4, 1.6, 3.6), p=2.0, rot=(0, -25, 0))
    rig.part("flash", g, glow=B.FLASH_CORE, outline=0)
    G.smoke_cloud(rig, "root", (mouth[0] + 6.0, -14.0, mouth[2] + 10.0), size=1.0)
    H.pin_head(rig, (2.88, 48.37))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


# -- poses ---------------------------------------------------------------------------------
LEGS = K.legs_ik()
M_LEGS = {s: GT.Leg(f"m_thigh_{s}", f"m_shin_{s}", (MATE_X + 1.0, y, K.V3_ANKLE_Z), foot=f"m_foot_{s}",
                    toe=(MATE_X + K.V3_TOE, y, 0.3), heel=(MATE_X + K.V3_HEEL, y, 0.3))
          for s, y in (("r", -4.6), ("l", 4.6))}
# both men hold the poles behind / in front of them
CARRY_MAIN = merge(B.arm("r", -112, -100), B.arm("l", -110, -96), {"torso": {"r": -4}})


def _mate_arms(ra=-70, rf=-50, la=-64, lf=-46, mz=0.0, lean=0.0, link=0.0):
    pose = {"m_arm_r": {"r": ra + 90}, "m_fore_r": {"r": rf - ra}, "m_arm_l": {"r": la + 90},
            "m_fore_l": {"r": lf - la}, "m_hips": {"z": mz}, "m_torso": {"r": lean}, "linstock": {"r": link}}
    return pose


STANCE = merge(CARRY_MAIN, _mate_arms(), {"mortar": {"z": -14.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3, medium): the mortar rests between them. On the first breath the gunner shades his
    # eyes and peers down the range (keys 1-3), on the second the mate blows on the linstock's slow match (keys 3-5)
    peer = [0.0, 0.4, 1.0, 0.8, 0.2, 0.0][f]
    blow = [0.0, 0.0, 0.0, 0.5, 1.0, 0.4][f]

    def extra(ctx):
        return merge(_mate_arms(ra=-30 + 30 * blow, rf=60 + 40 * blow, link=-20 * blow, mz=0.6 * ctx["lag"],
                                lean=2 * ctx["c"]),
                     {"head": {"r": -4 * peer}, "pupils": {"x": 0.8 * peer}, "arm_l": {"r": 60 * peer},
                      "fore_l": {"r": 70 * peer}, "m_head": {"r": -8 * blow + 2 * ctx["lag"]}, "mortar": {"z": -14.0}})
    return M.idle_v3(f, STANCE, extra=extra, face_blink=F.expr("blink"), blink=1)


SPEED = 75.0
GAIT = K.jog_gait(LEGS, SPEED, cycle_ms=656, stance=0.36)
# the mate's feet on the same gait, a quarter cycle behind
GAIT.feet["mr"] = (M_LEGS["r"], 0.25 - 0.03, MATE_X + 1.6, M_LEGS["r"].end.z)
GAIT.feet["ml"] = (M_LEGS["l"], 0.75 - 0.03, MATE_X + 1.6, M_LEGS["l"].end.z)


def _walk(f, report=None):
    p = 2 * math.pi * f / 8

    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        mb = -2.0 + 2.0 * math.cos(2 * (p - math.pi / 4))   # the mate bobs on his own beat
        return merge(_mate_arms(ra=-40, rf=-20, la=-36, lf=-18, mz=mb, lean=-6 + 2 * math.cos(2 * p)),
                     {"mortar": {"z": 0.6 * lag, "r": 4 * math.sin(p)}, "m_head": {"r": 3 * math.sin(p - 1.0)}})
    return M.walk_v3(RIG, f, CARRY_MAIN, GAIT, legs=LEGS, lean=-6.0, twist=5.0, nod=3.0, extra=extra, report=report)


# attack A: aimed shot (moves.SMALL_MELEE_MS, impact 6, hold step 3 looping with 2: the fuse fizz)
#        read  set   kneel HOLD  fizz  touch THUMP duck  rise  load  settle
A_KN = [0.0, 0.4, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.6, 0.2, 0.0]
A_MR = [(-70, -50), (-40, 0), (-10, 20), (-4, 24), (-2, 26), (0, 28), (60, 120), (70, 130), (20, 60), (-40, -20), (-70, -50)]
A_ML = [(-64, -46), (-60, -30), (-50, -20), (-50, -20), (-50, -20), (-50, -20), (66, 126), (72, 132), (0, 30), (-50, -30), (-64, -46)]
A_MAIN = [(-112, -100), (-80, -60), (-50, -20), (-44, -16), (-44, -16), (-44, -16), (70, 125), (74, 130), (-30, 10), (-10, 50), (-112, -100)]
A_LEAN = [0, 6, 10, 12, 12, 12, 18, 20, 8, 4, 0]
A_MORZ = [-14, -14, -14, -14, -14, -14, -12.5, -14, -14, -14, -14]


def _kneel(k):
    return merge({
        "thigh_r": {"r": 88 * k}, "shin_r": {"r": -92 * k}, "foot_r": {"r": 4 * k},
        "thigh_l": {"r": -4 * k}, "shin_l": {"r": -96 * k}, "foot_l": {"r": -30 * k},
    }, M.body_about((0, 0, 22), z=-10.5 * k))


def _a_pose(f):
    ma, mf = A_MAIN[f]
    ra, rf = A_MR[f]
    la, lf = A_ML[f]
    pose = merge(B.arm("r", ma, mf), B.arm("l", ma + 4, mf + 4), _kneel(A_KN[f]),
                 _mate_arms(ra=ra, rf=rf, la=la, lf=lf, lean=A_LEAN[f], link=-40 if 2 <= f <= 5 else 0,
                            mz=[0, 0, -1, -2, -2, -2, -4, -4, -2, 0, 0][f]), {
        "torso": {"r": [-4, -6, -8, -10, -10, -10, 14, 16, 4, -6, -4][f]},
        "head": {"r": [0, 2, 4, 6, 6, 6, 10, 12, 0, -4, 0][f]},
        "mortar": {"z": A_MORZ[f], "r": [0, 0, 2, 3, 3, 3, -4, 2, 0, 0, 0][f]},
        "flash": {"show": f == 6},
        "smoke": {"show": f in (7, 8), "z": [0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0][f]},
        "linstock": {"hide": f in (6, 7, 8)},
        "m_head": {"r": [0, 0, 6, 8, 8, 8, 20, 22, 6, 0, 0][f]},
    })
    if f in (6, 7):
        pose = merge(pose, F.expr("squeeze", "o"))
    elif f in (3, 4, 5):
        pose = merge(pose, F.expr("grit"))
    return pose


def _ov_a():
    return {6: [{"kind": "burst", "joint": "mortar", "point": MOUTH, "r0_lu": 6.0, "r1_lu": 12.0, "n": 6,
                 "a0": 20.0, "arc": 100.0, "color": "#FFF4D6"},
                {"kind": "dust", "ground": (MORT[0], 0.0), "size_lu": 7.0, "puffs": 4, "seed": 151, "spread": 1.2}],
            4: [{"kind": "burst", "joint": "mortar", "point": (MORT[0] - 3.0, 0, MORT[2] + 3.0), "r0_lu": 1.5,
                 "r1_lu": 4.0, "n": 4, "a0": 60.0, "arc": 120.0, "color": "#FFE3B0"}]}


def _attack_clip():
    return M.clip("attack", [_a_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=_ov_a(), extra={"holdStep": 3, "holdLoop": [2, 3]})


# attack B: quick shot: the gunner stands and turns away covering his ears, the mate at arm's length
def _b_pose(f):
    if f in (0, 1, 8, 9, 10):
        return _a_pose(f)
    ra, rf = [(0, 0), (0, 0), (10, 10), (14, 12), (14, 12), (16, 14), (60, 120), (70, 130)][f]
    pose = merge(B.arm("r", 80, 150), B.arm("l", 80, 150),
                 _mate_arms(ra=ra, rf=rf, la=70, lf=130, lean=-4 if f < 6 else 16, link=-30 if 2 <= f <= 5 else 0), {
        "torso": {"r": 10, "rz": 30}, "head": {"r": 8, "rz": 40},
        "mortar": {"z": -14.0 if f != 6 else -12.0},
        "flash": {"show": f == 6}, "smoke": {"show": f == 7}, "linstock": {"hide": f in (6, 7)},
        "m_head": {"r": 10 if f >= 6 else -4},
    })
    pose = G.plant(RIG, pose, LEGS, r=(5.0, 0, 0), l=(-5.0, 0, 0), max_drop=2.0)
    return merge(pose, F.expr("squeeze", "o" if f >= 6 else "grit"))


def _attack_b():
    reuse = {0: ("attack", 0), 1: ("attack", 1), 8: ("attack", 8), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_b", [_b_pose(f) for f in range(11)], M.SMALL_MELEE_MS, impact=M.SMALL_MELEE_IMPACT,
                  overlays=_ov_a(), reuse=reuse, extra={"holdStep": 3, "holdLoop": [2, 3]})


def _hit(k):
    # item 57 C3 light (biped_v2): the gunner is knocked back, his helmet lifts; the mate flinches behind him
    def recoil(a):
        return {"hat": {"z": 3.0 * max(a, 0), "r": 8 * a}, "m_torso": {"r": 9 * a}, "m_head": {"r": 12 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil, arms=False)


# die (C1, C10; deaths_v3 "d1.heap" timing): the crew goes down where it stands. The gunner's knees fold and he slumps
# forward over the mortar, draped on the tube (the helmet stays on: it is strapped). The mate
# sits down hard behind him and keels over backward, the linstock falling from his hand. (The rig's two men share one
# body root, so the poses are the unit's own on the path's timing; `DIE_PATH` is the gunner's turn for the strobe.)
DIE_NAME = "d1.heap"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
KN = [0.0, 0.6, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]
G_HZ = [0.0, -4.0, -10.0, -11.0, -12.0, -13.5, -13.0, -13.5]       # the gunner sinks onto his knees
G_TR = [6.0, 0.0, -8.0, -22.0, -42.0, -62.0, -56.0, -60.0]         # ...and slumps forward over the tube
G_HR = [10.0, -2.0, -8.0, -10.0, -14.0, -18.0, -14.0, -16.0]
M_HZ = [0.0, -2.0, -9.0, -12.0, -13.5, -14.5, -14.0, -14.5]        # the mate sits down hard...
M_HR = [0.0, 4.0, 6.0, 12.0, 36.0, 74.0, 68.0, 72.0]               # ...and keels over backward
M_LEG = [0.0, 0.3, 1.0, 1.0, 0.9, 0.7, 0.7, 0.7]                    # his legs out in front of him as he sits
DIE_PATH = [dict(r=-t, rx=0.0, rz=0.0) for t in G_TR]


def _die(k):
    kn, f = KN[k], [0.4, 0.15, 0.1, 0.2, 0.35, 0.15, 0.2, 0.0][k]
    ml = M_LEG[k]
    pose = merge(STANCE, {
        "hips": {"z": G_HZ[k]},
        "thigh_r": {"r": 30 * kn}, "shin_r": {"r": -110 * kn}, "thigh_l": {"r": 20 * kn}, "shin_l": {"r": -106 * kn},
        "foot_r": {"r": 20 * kn}, "foot_l": {"r": 20 * kn},
        "torso": {"r": G_TR[k]}, "head": {"r": G_HR[k] + 8 * f},
        "arm_r": {"r": 50 * kn + 30 * f}, "fore_r": {"r": 20 * kn}, "arm_l": {"r": 44 * kn + 40 * f},
        "fore_l": {"r": 24 * kn},
        "m_hips": {"z": M_HZ[k], "r": M_HR[k]},
        "m_thigh_r": {"r": -70 * ml}, "m_shin_r": {"r": 30 * ml}, "m_thigh_l": {"r": -60 * ml}, "m_shin_l": {"r": 40 * ml},
        "m_torso": {"r": 10 * f}, "m_head": {"r": -10 * ml + 10 * f},
        "m_arm_r": {"r": -30 * ml}, "m_arm_l": {"r": -40 * ml},
        "linstock": {"r": -40 * ml},
        "mortar": {"z": -14.0, "r": [0, 0, 0, -2, -6, -10, -9, -10][k]},
    })
    return merge(pose, F.expr("squeeze", "yell") if k == 0 else
                 merge(F.expr("o"), {"brow": {"z": 1.8}}) if k < 5 else F.expr("x", "tongue"))


def _die_clip():
    ov = {5: [M.ground_dust(30.0, size_lu=8.5, seed=165, puffs=3, spread=1.2, soft=True),
              M.ground_dust(MATE_X - 16.0, size_lu=7.5, seed=166, puffs=3, spread=1, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=0.0, path=DIE_PATH,
                      overlays=ov, seq=D3.seq(DIE_NAME), tempo=DIE_TEMPO)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "medium", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
