"""Trench Raider: Modern Age infantry (DESIGN A5.5). Melee, slash, ~68 lu.

Look (A11, Modern palette): a stocky, stubbled raider under a wide olive Brodie "soup bowl" helmet
(team band, khaki netting, rim rivets), a team scarf whose tail flutters behind him, a team tunic
with breast pockets and team sleeves (cream rank chevrons on the near sleeve break up the team
slab), a khaki webbing belt with pouches, two round grenades and a canteen, olive trousers, khaki
puttees and muddy boots. He carries an oversized sharpened entrenching spade (a wood handle with a
leather wrap and a D-grip, a big mud-caked steel blade with rivets).

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    the spade bounces on his shoulder on the beat, he peeks left and right under the brim,
          weight shift, blink
  walk    sneak: low and crouched, long strides, the spade held low in both hands, the scarf and
          the grenades lagging
  attack  SCOOP, FLICK AND WHACK: he stabs the spade into the dirt (dust), flicks a spray of dirt
          at the enemy, cocks the spade high over his back shoulder (the held extreme), then
          lunges and whacks it down through the target at chest height (smear, CLANG lines, yell)
  hit     moves.hit_v2 light (item 57 C3): knocked back and down, the helmet lifts
  die     D3 v2 "wobble" (C9): the spade drops from his hand (C7), he wobbles away and back, dazed, and sits
          down hard; the helmet tips off behind him
  ready   (C6) crouched on the balls of his feet, the spade held short, edge forward

Animation standard (ANIM_SPEC 2026-10-02):
  walk      walk v3 bounce jog at ground speed (G1, 75 x 1.25 = 93.75 lu/s), hunched and low (a
            raider's sneak-jog): the spade sloped back on his near shoulder, the far arm pumping,
            the scarf and grenades lagging, planted feet
  attack    A as above (scoop, flick and overhead whack), feet planted on the longer legs
  attack_b  FLAT-SIDE BACKHAND SWAT: he winds the spade round behind him at hip height, twisted
            away (the held extreme), then swats it round flat at chest height, one-handed, the
            far arm flung back (a horizontal hit, against A's overhead one)
  attack_c  SPADE-EDGE STAB: he drops into a low crouch with the spade drawn back at his hip, the
            blade edge pointing at the enemy (the held extreme), then lunges and drives the edge
            straight in (a thrust from a low body level)

Art round W3 (the detail standard): damage spots measured in posed frames (item 40) and the Desert Raider skin
(item 46). A melee unit: no aimed clips.
"""
import math

from ageborn_art import colors as CL
from ageborn_art import face as F
from ageborn_art import heads as H
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_modern as KM
from ageborn_art import look
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_modern as R
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import modern_w3 as MW

SLUG = "trench_raider"
GAIT_NAME = "biped"
NAME = "Trench Raider"
HEIGHT_LU = 68
CANVAS = (300, 272)
FEET = (132, 244)
ANCHORS = {"head": (2, 66), "hitCenter": (0, 32)}
NO_RETIME = True

FIST = (0.4, R.ARM_Y["r"] - 1.2, R.HAND_Z - 0.4)
HANDLE = 26.0          # handle length from the fist to the blade socket
BLADE = 19.0           # blade length (1.3x: the weapon reads at 1x)
BLADE_W = 8.2          # half width
HELM_C = (1.5, 0.0, 59.6)
BLADE_C = (FIST[0], FIST[1], FIST[2] + HANDLE + BLADE * 0.55)
TIP = (FIST[0], FIST[1], FIST[2] + HANDLE + BLADE + 1.0)
GRAIN = "#6A5240"
EDGE = "#BCC3C9"
STUBBLE = "#C9A88E"
TROUSERS = "#767B5A"     # kit_modern.legs_v3's olive trousers
SOLE = "#2B2A2E"
BOOT = "#4A3F36"         # W3: a lit side on the boots (was rigs_modern.BOOT #3E342D)
CHIP = "#7E8264"         # W3: worn paint on the helmet (a step lighter than the olive)

# the detail standard (art round W3, ageborn_art/look.py): the lifts and the model detail of audit 5.1 / 5.2.
# What a player sees of a Trench Raider is the wide Brodie, the scarf, the tunic between his arms and the spade: the
# team zone in two tones (a team-dark knot and tail end on the scarf, a team-dark flap with a brass button on the
# near breast pocket, a team-dark hem on the tunic skirt, team-dark cuffs, a side seam), the webbing's khaki front
# brace (3 lu), worn paint chips on the olive helmet, lighter boots.
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = MW.HIGHLIGHT_SOLDIER
LOOK_SHADE = MW.SHADE_SOLDIER
# the head (Track FACES, item 55 T-R2): the Modern bruiser (a square jaw, a broken nose, small deep-set eyes) with his
# own stubble and a chin scar: the age's grim starter, a stocky build
HEAD_TYPE = H.card("modern", "bruiser", hair=None, beard=None, marks=("scar",), tone="tan")
BUILD = "stocky"
SKIN_PALETTE = H.tone_palette(HEAD_TYPE, R.SKIN)   # the complexion on every skin part
MATERIAL_KINDS = MW.kinds({R.SKIN: "skin", STUBBLE: "skin", R.HAIR: "fur", R.KHAKI: "cloth", R.KHAKI_LT: "cloth",
                           KM.NET: "cloth", KM.FELT: "cloth", KM.CREAM: "cloth", TROUSERS: "cloth", R.OLIVE: "iron",
                           CHIP: "iron", "#4E5238": "iron", BOOT: "leather", SOLE: "leather", R.LEATHER: "leather",
                           KM.MUD: "stone", R.WOOD: "wood", GRAIN: "wood", R.GUNMETAL: "iron", R.STEEL: "iron",
                           EDGE: "iron", KM.BRASS: "bronze", "team": "cloth"})


def _far(pal):
    """A skin palette plus the far side's shaded copies (the legs kit darkens the far leg by 0.8)."""
    out = dict(pal)
    for h, v in pal.items():
        out.setdefault(CL.scale(h, 0.8), CL.scale(v, 0.8))
    return out


# Desert Raider (DESIGN A5.8, rare: "a sand-coloured kit, goggles on the helmet and a scarf"): the same raider in
# desert kit: a sand-painted Brodie with dust goggles on its dome and a sand neck cloth hanging from the brim at the
# back, sand trousers, pale sand puttees and webbing, suede desert boots. The tunic, the scarf and the helmet band
# stay team.
SAND = "#B9A27A"
GOGGLE_RIM = "#5E4A3C"
LENS = "#93B4BA"
NECK_CLOTH = "#C8B48C"
DESERT = _far({R.OLIVE: SAND, CHIP: "#CDB993", TROUSERS: "#A8946E", R.KHAKI: "#D2C2A0", R.KHAKI_LT: "#DFD3B6",
               KM.NET: "#8C7958", BOOT: "#8A6E52", KM.MUD: "#9C8462"})
DESERT_KINDS = MW.kinds({SAND: "iron", "#CDB993": "iron", "#A8946E": "cloth", "#D2C2A0": "cloth", "#DFD3B6": "cloth",
                         "#8C7958": "cloth", "#8A6E52": "leather", "#9C8462": "stone", LENS: "glass",
                         GOGGLE_RIM: "leather", NECK_CLOTH: "cloth"})
SKINS = {"desert_raider": {"palette": dict(SKIN_PALETTE, **DESERT), "kinds": DESERT_KINDS}}


def _spade(rig, joint):
    cx, cy, cz = FIST
    g = Geo().capsule((cx, cy, cz - 5.0), (cx, cy, cz + HANDLE), 1.8, 2.0)
    rig.part(joint, g, R.WOOD)
    g = Geo()   # grain strokes and a leather grip wrap
    g.capsule((cx + 0.2, cy - 1.7, cz + 6.0), (cx + 0.2, cy - 1.7, cz + 12.0), 0.35)
    g.capsule((cx - 0.3, cy - 1.7, cz + 15.0), (cx - 0.3, cy - 1.7, cz + 19.0), 0.35)
    rig.part(joint, g, GRAIN, outline=0, highlight=False)
    g = Geo()
    for z in (cz + 2.4, cz + 4.4):
        g.blob((cx, cy, z), (2.4, 2.4, 0.9), p=2.4)
    rig.part(joint, g, R.LEATHER, outline=0.4)
    g = Geo()   # D-grip below the fist
    g.capsule((cx - 3.4, cy, cz - 5.0), (cx + 3.4, cy, cz - 5.0), 1.3)
    g.capsule((cx - 3.4, cy, cz - 5.0), (cx - 1.4, cy, cz - 9.8), 1.2)
    g.capsule((cx + 3.4, cy, cz - 5.0), (cx + 1.4, cy, cz - 9.8), 1.2)
    g.capsule((cx - 1.4, cy, cz - 9.8), (cx + 1.4, cy, cz - 9.8), 1.2)
    rig.part(joint, g, R.GUNMETAL, finish="metal", outline=0.7)
    g = Geo().lathe([(2.4, 0), (2.7, 3.0), (3.8, 5.2), (0, 5.4)], (cx, cy, cz + HANDLE - 3.5),
                    (cx, cy, cz + HANDLE + 2.0), segs=12)   # socket
    rig.part(joint, g, R.GUNMETAL, finish="metal", outline=0.8)
    bz = cz + HANDLE + BLADE / 2 + 1.0
    blade = Geo().blob((cx, cy, bz), (BLADE_W, 1.6, BLADE / 2), p=2.3, taper=(1.0, 0.42))
    face = F.Face(rig, joint, [blade])
    rig.part(joint, blade, R.STEEL, finish="metal")
    g = Geo().blob((cx, cy - 1.0, bz + 2.2), (BLADE_W * 0.5, 1.0, BLADE * 0.26), p=2.2, taper=(1.0, 0.5))
    rig.part(joint, g, EDGE, finish="metal", outline=0)   # sharpened bright edge
    g = Geo()   # rivets on the socket strap
    for dx in (-2.6, 2.6):
        g.sphere((cx + dx, cy - 1.5, cz + HANDLE + 3.0), 0.9, cuts=2)
    rig.part(joint, g, R.GUNMETAL, finish="metal", outline=0)
    g = KM.mud(face, Geo(), [((cx - 3.0, cz + HANDLE + BLADE * 0.62), 3.2, 3.6),
                             ((cx + 3.6, cz + HANDLE + BLADE * 0.35), 2.4, 2.0)])
    rig.part(joint, g, KM.MUD, highlight=False, outline=0)


RIG = None
# worn paint chips on the Brodie's dome (side-view centre, outline offsets): 3 lu across, above the team band
CHIPS = [((-6.1, 66.4), [(-1.7, -1.1), (1.3, -1.5), (1.8, 0.9), (-0.6, 1.5), (-1.9, 0.4)]),
         ((4.9, 67.9), [(-1.5, -1.2), (1.6, -1.0), (1.4, 1.2), (-1.2, 1.4)]),
         ((-1.2, 68.9), [(-1.3, -0.9), (1.5, -1.1), (1.2, 1.0), (-1.5, 1.1)])]


def _brodie(rig, joint):
    """The Brodie (kit_modern) with worn paint chips on the dome; the Desert Raider's dust goggles on the dome and
    a sand neck cloth hanging from the brim at the back."""
    KM.brodie(rig, joint, c=HELM_C)
    x, y, z = HELM_C
    dome = Geo().blob((x, y, z + 0.6), (12.6, 12.2, 9.4), p=2.2)
    MW.decals(rig, joint, [dome], CHIPS, CHIP)
    if getattr(rig, "skin", None) != "desert_raider":
        return
    g = Geo().lathe([(12.2, 0), (12.45, 0.7), (12.0, 1.5)], (x, y, z + 5.2), (x, y, z + 6.7), segs=24)
    rig.part(joint, g, GOGGLE_RIM, outline=0.4)                     # the goggles' strap round the dome
    dome = Geo().blob((x, y, z + 0.6), (12.6, 12.2, 9.4), p=2.2)
    lenses = [(x + 4.4, z + 6.4), (x + 9.4, z + 5.9)]
    MW.decals(rig, joint, [dome], [(c, F.ellipse(0, 0, 2.9, 2.7, 12)) for c in lenses], GOGGLE_RIM, depth=0.9,
              outline=0.5)
    dome = Geo().blob((x, y, z + 0.6), (12.6, 12.2, 9.4), p=2.2)
    MW.decals(rig, joint, [dome], [(c, F.ellipse(0, 0, 1.9, 1.8, 12)) for c in lenses], LENS, depth=1.5,
              finish="gloss", highlight=True)
    g = Geo().blob((x - 12.4, y, z - 6.6), (2.6, 10.6, 6.0), p=2.4, rot=(0, -10, 0))
    g.clip((x, y, z - 1.0), (0, 0, 1))
    rig.part(joint, g, NECK_CLOTH, outline=0.6)                     # the neck cloth under the brim


def build(rig):
    global RIG
    RIG = rig
    KM.skeleton_v3(rig)
    KM.legs_v3(rig, boot=BOOT, mud=True)       # muddy boot toes
    R.tunic(rig, hem_z=13.0)
    # W3: a team-dark hem on the tunic skirt, a side seam behind the arm, the webbing's front brace, a team-dark
    # flap with a brass button on the near breast pocket
    MW.tunic_w3(rig, pocket=KM.BRASS)
    # webbing: grenades at the front of the belt, pouches, a canteen at the back hip
    KM.grenade(rig, "torso", (9.6, -8.4, 17.4), r=2.4)
    KM.grenade(rig, "torso", (4.6, -11.0, 17.0), r=2.3)
    KM.canteen(rig, "torso", (-8.4, -9.8, 16.4), r=3.2)
    # a team scarf round the neck with a fluttering tail (W3: a team-dark knot and tail end)
    g = Geo().lathe([(8.0, 0), (8.7, 1.8), (8.2, 3.6)], (1.0, 0, 35.6), (1.0, 0, 39.4), segs=18)
    rig.part("torso", g, team=True, outline=0.6)
    look.team_part(rig, "torso", Geo().blob((7.6, -4.6, 36.6), (3.4, 3.2, 3.0), p=2.4), outline=0.6)
    rig.secondary("scarf", "torso", (-4.0, -6.0, 38.0), (-14.0, -6.5, 33.0), max_deg=28, gain=1.6)
    g = Geo().blob((-9.0, -6.5, 35.6), (5.6, 1.2, 2.2), p=2.4, taper=(1.0, 0.7), rot=(0, 18, 0))
    rig.part("scarf", g, team=True, outline=0.6)
    look.team_part(rig, "scarf", Geo().blob((-14.0, -6.5, 33.2), (2.2, 1.1, 2.0), p=2.2), outline=0.6)

    # head: stubble, angry brow, the face kit; the helmet on its own joint (it pops off)
    stub = Geo().blob((7.0, 0, 41.2), (8.2, 9.6, 4.4), p=2.2)
    stub.clip((3.0, 0, 0), (-1, 0, 0))
    KI.head_face(rig, spec=HEAD_TYPE, brow=R.HAIR, brow_angry=True, mouth_dz=-9.2, mouth_w=6.2, extra_geos=[stub])
    rig.part("head", stub, STUBBLE, outline=0.5)
    g = Geo().blob((-6.4, 0, 47.5), (6.0, 10.0, 7.0), p=2.2)
    rig.part("head", g, R.HAIR, finish="hair")
    g = Geo().blob((-2.0, -11.2, 50.0), (2.6, 1.6, 3.4), p=2.2)   # ear
    rig.part("head", g, R.SKIN)
    rig.joint("hat", "head", HELM_C)
    _brodie(rig, "hat")
    g = Geo().capsule((6.0, -9.8, 57.5), (9.5, -8.0, 40.5), 0.7)   # chin strap
    rig.part("hat", g, R.LEATHER, outline=0.4)
    KI.loose(rig, "hat_loose", HELM_C, lambda j: _brodie(rig, j))

    for s in ("r", "l"):
        R.arm_parts(rig, s, fist=4.6)
        y = R.ARM_Y[s]
        g = Geo().blob((2.6, y - 1.5 * (1 if s == "r" else -1), R.HAND_Z + 0.6), (1.7, 1.6, 2.3), p=2.2)
        rig.part(f"hand_{s}", g, R.SKIN)                     # thumb
    MW.cuffs(rig, dz=3.0)     # W3: team-dark cuffs above the fists
    R.shoulders(rig)
    # rank chevrons on the near sleeve (cream, the Modern emblem)
    sleeve = Geo().capsule((0, R.ARM_Y["r"], R.SHOULDER_Z), (0, R.ARM_Y["r"], R.ELBOW_Z), 4.4, 4.1)
    sface = F.Face(rig, "arm_r", [sleeve])
    g = KM.chevron(sface, Geo(), (0.6, 32.6), s=0.95, n=2, w=1.7, gap=2.9)
    rig.part("arm_r", g, KM.CREAM, highlight=False, outline=0)

    rig.joint("spade", "hand_r", FIST)
    _spade(rig, "spade")
    KI.loose(rig, "spade_loose", FIST, lambda j: _spade(rig, j))
    rig.track("spadeTip", "spade", TIP)
    # stocky above the belt only: with stocky legs too the Desert Raider (goggles, neck cloth) fell to 17.8% team fill
    H.apply_build(rig, BUILD, limbs=("arm_r", "arm_l", "fore_r", "fore_l"))
    H.pin_head(rig, (2.3, 48.2), torso=("torso", "hips"))   # the head tracker stays where the shipped head put it
    if getattr(rig, "skin", None) is None:     # a skin uses its unit's damage entry (COMMON C1)
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Modern vocabulary): the unit patch on
    the near upper sleeve, the helmet scrim with its sprigs on the crown of the helmet, the camouflage cape from the
    back of the collar (over his own neckerchief, which it does not hide)"""
    rig.mark_spot_at("token", "arm_r", 0.0, 35.0, 8.0, 4, "patch", team=True)
    rig.mark_spot("crest", "hat", (1.0, -2.0, 68.6), 14.0, 7, "scrim")
    rig.mark_spot_at("motion", "head", -8.0, 42.0, 20.0, 10, "cape", turn=-30, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40; art/blender/README.md): never on the face or skin. Placed where the posed frames
    show them (the probe's camera rays in idle, walk and the three attacks, W2 lesson 1): the tunic skirt's front
    (the largest team surface the spade and the arms leave clear, 92-100% visible: the first mark), the tunic's back
    edge (64-84%), the Brodie's dome (always visible); a torn strip from the skirt's back hem."""
    rig.damage_spot_at("skirt", "hips", 5.0, 13.0, 8.0, "cloth", team=True)
    rig.damage_spot_at("back", "torso", -10.5, 27.0, 7.0, "cloth", team=True)
    rig.damage_spot_at("helmet", "hat", 2.0, 66.0, 6.0, "metal", fill=R.OLIVE)
    rig.damage_spot_at("hem", "hips", -8.0, 12.0, 7.0, "cloth", kind="strip", team=True)


# -- poses (WORLD angles; KM.two_hand subtracts the torso lean) ------------------------------------
GRIP_D = 13.0     # the far hand grips the handle this far above the near fist


def grip(a, f, w, lean=0.0, far=True, d=GRIP_D):
    return KM.two_hand(a, f, w, d, lean=lean, far=far)


CARRY = (-52.0, 14.0, 58.0)      # the spade up and forward in both hands (port)
STANCE = merge(grip(*CARRY, lean=-3.0), {"torso": {"r": -3.0}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths, crouched with the spade up in both hands; he peeks left on the
    # held top of the first (keys 1-2), and on the second bounces the spade once (key 4) and peeks right (keys 4-5)
    lift = [0.0, 0.0, 0.0, 0.2, 0.7, -0.4][f]
    peek = [0.0, -12.0, -16.0, -4.0, 10.0, 12.0][f]

    def extra(ctx):
        a, fo, w = CARRY
        return merge(grip(a + 5 * lift, fo + 8 * lift, w + 6 * lift, lean=-3.0),
                     {"head": {"rz": peek}, "hat": {"r": -0.6 * lift},
                      "brow": {"z": 0.5 * max(0.0, -lift)}, "pupils": {"x": 0.03 * peek}})
    base = {k: v for k, v in STANCE.items() if not k.startswith(("arm_", "fore_", "hand_"))}
    pose = M.idle_v3(f, base, extra=extra, face_blink=F.expr("blink"), blink=3)
    return KM.ground_feet(RIG, pose, LEGS)


# -- walk v3: G1 bounce jog at ground speed (card 75 x 1.25 = 93.75 lu/s), 8 x 73 ms --------------
SPEED = 93.75
LEGS = KM.legs_ik()
GAIT = KM.jog_gait(LEGS, SPEED, cycle_ms=584)
CARRY_HAND = (7.5, 32.0)     # near fist in front of the shoulder (torso space)
CARRY_W = 142.0              # the spade sloped back over the shoulder, blade up behind (WORLD)
WALK_LEAN = -12.0


def _carry(lag=0.0, lean=WALK_LEAN):
    a, fo = R.ik2(R.SH, (CARRY_HAND[0], CARRY_HAND[1] + 0.8 * lag))
    return R.arm("r", a, fo, w=CARRY_W - 6.0 * lag - lean, w_rest=90.0)


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(_carry(lag), {"hat": {"r": -1.2 * lag}, "hips": {"z": -1.5}, "scarf": {"r": 6 * lag}})
    return M.walk_v3(RIG, f, {"torso": {"r": -2.0}}, GAIT, legs=LEGS, lean=WALK_LEAN + 2.0, twist=7.0, nod=3.0,
                     arms={"l": KI.ArmChain("l")}, arm=36.0, extra=extra, report=report)


# 11 unique frames, moves.SMALL_MELEE_MS (impact on 6 at 290 of 680 ms). World angles.
#        read  scoop flick HOLD smear smear IMP  over recoil settle settle
A_A = [-52, -38, 20, 100, 55, 22, -14, -24, -14, -34, -48]
A_F = [14, -48, 70, 138, 36, 8, -20, -34, -12, 2, 12]
A_W = [58, -62, 78, 126, 48, 14, -26, -46, -14, 30, 52]
A_T = [-3, -24, -2, 12, -6, -16, -22, -18, -12, -6, -4]
A_Q = [0.0, -0.08, 0.06, -0.10, 0.06, 0.08, 0.10, 0.03, -0.05, 0.0, 0.0]
A_X = [0.0, 2.0, 0.5, -3.0, 1.5, 5.0, 8.0, 8.0, 6.0, 3.0, 1.0]
A_Z = [0.0, -3.0, 0.5, -2.5, -0.5, 0.0, -1.0, -1.5, -1.0, -0.5, 0.0]
A_HEAD = [0, 10, -4, -6, -2, 4, 8, 4, 2, 0, 0]
A_TH_R = [2, 22, 8, 4, 18, 26, 30, 28, 22, 12, 4]
A_SH_R = [0, -20, -4, -8, -12, -8, -4, -6, -8, -4, 0]
A_TH_L = [-2, -18, -8, -22, -26, -30, -32, -30, -24, -14, -4]
A_SH_L = [0, -18, -4, -16, -12, -6, 0, 0, -4, -2, 0]
FAR = [True, True, True, True, True, True, False, False, True, True, True]


def _attack_pose(f):
    t = A_T[f]
    pose = merge(grip(A_A[f], A_F[f], A_W[f], lean=t, far=FAR[f]), {
        "torso": {"r": t},
        "head": {"r": A_HEAD[f] - 0.4 * t},
        "thigh_r": {"r": A_TH_R[f]}, "shin_r": {"r": A_SH_R[f]},
        "thigh_l": {"r": A_TH_L[f]}, "shin_l": {"r": A_SH_L[f]},
    }, M.body_about((0, 0, 22), x=A_X[f], z=A_Z[f], q=A_Q[f]))
    if not FAR[f]:   # one-handed follow-through: the far arm flings back for balance
        pose = merge(pose, R.arm("l", -150 - t, -170 - t))
    if f in (4, 5):
        pose["spade"] = {"sz": 1.16}
    if f == 3:
        pose["hat"] = {"r": 4.0, "z": 0.8}
    if f in (1, 3):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif f in (2,):
        pose = merge(pose, F.expr("o"))
    elif f in (4, 5, 6, 7):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    elif f == 8:
        pose = merge(pose, F.expr("grit"))
    return KM.ground_feet(RIG, pose, LEGS)


SWING = {"kind": "arc", "joint": "spade", "inner": (FIST[0], FIST[1], FIST[2] + HANDLE * 0.6),
         "outer": (FIST[0], FIST[1], FIST[2] + HANDLE + BLADE * 0.85), "color": R.STEEL, "white": 0.35,
         "taper": 0.15, "lines": 3, "band": 0.55}


def _attack_clip():
    fw = (FIST[0] + 9.0, FIST[1], FIST[2] + HANDLE + BLADE * 0.6)     # just in front of the blade
    ov = {
        1: [{"kind": "dust", "joint": "spade", "point": TIP, "ground_snap": True, "size_lu": 7.0, "puffs": 4,
             "seed": 41, "spread": 1.0, "color": "#CDBB9C"}],
        2: [{"kind": "dust", "joint": "spade", "point": (fw[0] + 6.0, fw[1], fw[2] + 4.0), "size_lu": 5.5,
             "puffs": 3, "seed": 42, "spread": 1.2, "color": "#A48C70"},
            {"kind": "dust", "joint": "spade", "point": (fw[0] + 17.0, fw[1], fw[2] - 2.0), "size_lu": 3.4,
             "puffs": 3, "seed": 43, "spread": 1.6, "color": "#957E66"},
            {"kind": "dust", "joint": "spade", "point": TIP, "size_lu": 4.4, "puffs": 2, "seed": 44,
             "spread": 0.8, "color": "#A48C70"}],
        4: [dict(SWING, **{"from": 3, "t0": 0.05, "t1": 0.95})],
        5: [dict(SWING, **{"from": 3, "t0": 0.45, "t1": 1.0, "lines": 2})],
        6: [{"kind": "burst", "joint": "spade", "point": BLADE_C, "r0_lu": 10.0, "r1_lu": 17.0, "n": 6,
             "a0": -70.0, "arc": 150.0},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 45, "spread": 0.8},
            {"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 46, "spread": 0.7,
             "dir": -1.0}],
    }
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, extra=M.attack_timing("club", holdStep=3))


# -- attack B: flat-side backhand swat (ANIM_SPEC appendix B) -------------------------------------
# One-handed (the near hand): the spade swings round from low behind his hip up to chest height in
# front, the flat of the blade leading. unique frames: 0 = A read, 1 tuck (the far hand lets go,
# the spade drops to his hip), 2 draw, 3 HOLD (twisted back, the spade pointing down and back
# behind his legs), 4 smear, 5 smear, 6 IMPACT (the spade level at chest height, lunging, the far
# arm flung back), 7 over (the swing carries on up), 8 recoil (both hands back on it), 9-10 = A
# settle. Arm angles are WORLD degrees; w is the spade.
#        tuck draw HOLD smear smear IMP  over recoil
B_A = [-72, -112, -124, -40, -20, -8, 10, -24]
B_F = [-44, -112, -128, -20, -8, -4, 18, 6]
B_W = [-32, -128, -142, -10, 0, 2, 26, 36]
B_T = [-6, 2, 8, -4, -12, -18, -16, -8]
B_TZ = [0, 10, 18, 6, -8, -14, -12, -4]
B_X = [0.5, -1.0, -2.5, 1.0, 4.5, 8.0, 8.0, 5.0]
B_Z = [-1.0, -2.6, -3.4, -2.6, -1.6, -1.2, -0.6, -0.6]
B_Q = [-0.03, -0.07, -0.10, 0.04, 0.07, -0.10, 0.04, -0.03]
B_THR = [6, 14, 18, 20, 24, 30, 28, 18]
B_SHR = [-6, -16, -22, -18, -14, -10, -10, -8]
B_THL = [-6, -14, -20, -22, -26, -30, -28, -18]
B_SHL = [-4, -12, -18, -14, -8, -4, -4, -4]
B_LA = [-70, -60, -50, -70, -110, -150, -150, None]     # the far arm (WORLD); None = back on the spade
B_LF = [-40, -20, -10, -40, -120, -170, -165, None]


def _b_pose(i):
    if i in (0, 9, 10):
        return _attack_pose(i)
    k = i - 1
    t = B_T[k]
    far = B_LA[k] is None
    pose = merge(grip(B_A[k], B_F[k], B_W[k], lean=t, far=far), {
        "torso": {"r": t, "rz": B_TZ[k]},
        "head": {"r": -0.4 * t, "rz": -0.5 * B_TZ[k]},
        "thigh_r": {"r": B_THR[k]}, "shin_r": {"r": B_SHR[k]},
        "thigh_l": {"r": B_THL[k]}, "shin_l": {"r": B_SHL[k]},
    }, M.body_about((0, 0, 22), x=B_X[k], z=B_Z[k], q=B_Q[k]))
    if not far:
        pose = merge(pose, R.arm("l", B_LA[k] - t, B_LF[k] - t))
    if k in (3, 4):
        pose["spade"] = {"sz": 1.16}
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return KM.ground_feet(RIG, pose, LEGS)


SWAT = dict(SWING, band=0.5)


def _attack_b():
    ov = {
        4: [dict(SWAT, **{"from": 3, "t0": 0.72, "t1": 1.0})],
        5: [dict(SWAT, **{"from": 4, "t0": 0.0, "t1": 1.0, "lines": 2})],
        6: [dict(SWAT, **{"from": 5, "t0": 0.0, "t1": 1.0, "lines": 2}),
            {"kind": "burst", "joint": "spade", "point": BLADE_C, "r0_lu": 10.0, "r1_lu": 17.0, "n": 6,
             "a0": -60.0, "arc": 140.0},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 47, "spread": 0.8},
            {"kind": "dust", "ground": (-12.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 48, "spread": 0.7,
             "dir": -1.0}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack_b", [_b_pose(i) for i in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, smear=4, overlays=ov, reuse=reuse, extra=M.attack_timing("club", holdStep=3))


# -- attack C: spade-edge stab ------------------------------------------------------------------------
# steps: A read 30, drop 40, draw 70, HOLD 105 (a low crouch, both hands at his hip, the blade edge
# pointing forward and up at the enemy), lunge smear 25, lead 20 | IMPACT (the lunge: the spade
# driven straight in, level) 120, twist 60 (the blade wrenched), recoil 50, A settle 70, A settle 90.
# The near fist (the D-grip end) is placed by IK at (hx, hz) in torso space; the far hand grips the
# handle `d` lu further along.
C_MS = [30, 40, 70, 105, 25, 20, 120, 60, 50, 70, 90]
#         drop  draw  HOLD  smear lead  IMP   twist recoil
C_HX = [-1.0, -4.5, -6.0, 0.5, 3.0, 4.5, 4.0, 1.0]
C_HZ = [24.0, 22.5, 22.0, 24.0, 25.5, 26.0, 26.0, 26.0]
C_W = [30.0, 18.0, 12.0, 6.0, 2.0, -2.0, 6.0, 30.0]
C_T = [-6, -8, -6, -12, -16, -20, -18, -10]
C_TZ = [2, 4, 4, 0, -6, -12, -10, -4]
C_X = [0.5, -1.0, -2.5, 2.5, 6.5, 11.0, 11.0, 7.0]
C_Z = [-2.0, -4.5, -6.0, -5.0, -4.0, -4.6, -4.0, -2.0]
C_Q = [-0.04, -0.08, -0.10, 0.06, 0.04, -0.12, 0.03, -0.04]
C_THR = [8, 16, 22, 26, 32, 38, 36, 22]
C_SHR = [-10, -24, -34, -28, -24, -26, -24, -14]
C_THL = [-8, -16, -22, -26, -32, -38, -34, -20]
C_SHL = [-6, -14, -20, -14, -8, -4, -4, -4]
C_D = 9.0


def stab(hx, hz, w, lean, d=C_D):
    a, fo = R.ik2(R.SH, (hx, hz))
    tw = w - lean
    pose = R.arm("r", a, fo, w=tw, w_rest=90.0)
    fx = hx + d * math.cos(math.radians(tw))
    fz = hz + d * math.sin(math.radians(tw))
    la, lf = R.ik2(R.SH, (fx, fz))
    return merge(pose, R.arm("l", la, lf))


def _c_pose(i):
    if i in (0, 9, 10):
        return _attack_pose(i)
    k = i - 1
    t = C_T[k]
    pose = merge(stab(C_HX[k], C_HZ[k], C_W[k], t), {
        "torso": {"r": t, "rz": C_TZ[k]},
        "head": {"r": -0.5 * t, "rz": -0.5 * C_TZ[k]},
        "thigh_r": {"r": C_THR[k]}, "shin_r": {"r": C_SHR[k]},
        "thigh_l": {"r": C_THL[k]}, "shin_l": {"r": C_SHL[k]},
    }, M.body_about((0, 0, 22), x=C_X[k], z=C_Z[k], q=C_Q[k]))
    if k == 6:
        pose["spade"] = {"rz": 50.0}     # the blade wrenched round in the wound
    if k in (3, 4):
        pose["spade"] = {"sz": 1.14}
    if k in (1, 2):
        pose = merge(pose, F.expr("grit"), {"brow": {"z": -1.0}})
    elif k in (3, 4, 5, 6):
        pose = merge(pose, F.expr("yell"), {"brow": {"z": -1.2}})
    else:
        pose = merge(pose, F.expr("grit"))
    return KM.ground_feet(RIG, pose, LEGS)


JAB = {"kind": "streak", "joint": "spade", "point": TIP, "color": R.STEEL, "width_lu": 9.0, "white": 0.35}


def _attack_c():
    ov = {
        4: [dict(JAB, **{"from": 3, "t0": 0.0, "t1": 1.0})],
        5: [dict(JAB, **{"from": 3, "t0": 0.2, "t1": 1.0, "width_lu": 8.0})],
        6: [dict(JAB, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 7.0}),
            {"kind": "burst", "joint": "spade", "point": TIP, "r0_lu": 7.0, "r1_lu": 14.0, "n": 6,
             "a0": -70.0, "arc": 140.0},
            {"kind": "dust", "ground": (20.0, 0.0), "size_lu": 6.0, "puffs": 3, "seed": 49, "spread": 0.8},
            {"kind": "dust", "ground": (-14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 50, "spread": 0.7,
             "dir": -1.0}],
        7: [{"kind": "rings", "joint": "spade", "point": BLADE_C, "radii_lu": (6.0, 9.5), "a0": -60.0,
             "a1": 200.0, "color": "#FFF4D6"}],
    }
    reuse = {0: ("attack", 0), 9: ("attack", 9), 10: ("attack", 10)}
    return M.clip("attack_c", [_c_pose(i) for i in range(11)], C_MS, impact=6, overlays=ov,
                  reuse=reuse, extra={"holdStep": 3})


def _hit(k):
    # item 57 C3 light: knocked back and down, the spade jerks up, the helmet lifts
    def recoil(a):
        return {"hat": {"z": 3.0 * max(a, 0), "r": 10 * a}}
    return K2.hit_v2(k, STANCE, extra=recoil)


# die D3 v2 "wobble" (C9): the spade slips from his hand on the first step and lands flat ahead (C7); he wobbles
# away and back, dazed, and sits down hard, the Brodie helmet tipping off behind him. (A stagger, flinging the spade
# back, took the sheet 3-5% over its budget.)
DIE_NAME = "d3.wobble"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ = 28.0
SPADE_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=1, start=(4.0, 14.0), v0=(20.0, 50.0), floor_z=-14.0,
                         r0=-30.0, spin_dps=-260.0, g=1600.0, lie_at=90.0, lie_every=180.0)
HAT_FALL = M.prop_fall(DIE_NAME, DIE_TEMPO, detach=4, start=(-10.0, -10.0), v0=(-20.0, 20.0), floor_z=-44.5,
                       r0=40.0, spin_dps=260.0, g=1600.0, lie_at=0.0, lie_every=180.0)


def _die(k):
    def extra(kk, ctx):
        out = {}
        if SPADE_FALL[kk] is not None:
            x, z, r = SPADE_FALL[kk]
            out.update({"spade": {"hide": True}, "spade_loose": {"show": True, "x": x, "z": z, "r": r}})
        if HAT_FALL[kk] is not None:
            x, z, r = HAT_FALL[kk]
            out.update({"hat": {"hide": True}, "hat_loose": {"show": True, "x": x, "z": z, "r": r}})
        return out
    return K2.die_d3v2(k, "wobble", STANCE, HEIGHT_LU, center_z=DIE_CZ, extra=extra)


def _die_clip():
    land = M.D3_V2["wobble"]["poses"][4]["x"] * max(0.7, min(1.4, HEIGHT_LU / 68.0))
    ov = {4: [M.ground_dust(land, size_lu=8.5, seed=112, puffs=3, spread=1.2, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): crouched low on the balls of his feet, the spade held short in both hands with the blade edge forward
def _ready(f):
    def extra(ctx):
        return grip(-40.0 + 3 * ctx["rock"], 30.0 + 4 * ctx["lift"], 20.0 - 4 * ctx["lift"], lean=-8.0)
    guard = merge({k: v for k, v in STANCE.items() if not k.startswith(("arm_", "fore_", "hand_"))},
                  {"torso": {"r": -10}, "head": {"r": 8}, "thigh_r": {"r": 18}, "shin_r": {"r": -18},
                   "thigh_l": {"r": -12}, "shin_l": {"r": -10}, "hips": {"z": -2.4}},
                  F.expr("grit"), {"brow": {"z": -0.8}})
    return M.ready_v1(f, guard, bob=1.6, rock=1.8, extra=extra)


def clips():
    cl = [
        M.idle_clip([_idle(f) for f in range(6)], "small", SLUG),
        M.walk_clip("walk", RIG, _walk, GAIT, "biped"),
        _attack_clip(),
        _attack_b(),
        _attack_c(),
        M.hit_clip([_hit(k) for k in range(5)], "light", SLUG),
        _die_clip(),
        M.ready_clip([_ready(f) for f in range(3)], "small", SLUG),
    ]
    return M.check_variants(M.check_contract_v2(cl))
