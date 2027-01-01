"""Graviton Halberdier: Cosmic Age anti-armor Rare (docs/design-lane-ages.md A17.11). Reach 70,
melee anti-armour, laser damage, Brace, ~72 lu.

Look (A17.12, Cosmic palette): a heavy guard in star-white armour over a void suit. A tall
winged helm: a star-white shell over a violet cap, a star-white chin guard and a dark visor slot
whose violet robot eyes act (angry on the wind-up, slits on the chop, > < when hit, X on death),
swept team wings on both sides and a violet crest ridge. Big team shoulder pads with star-white
rivets, a team chest plate with the pale Cosmic star, a belt with pouches, a long team tabard
with a star-white hem and a short violet cape (both follow through). The halberd is the reach
cue: a long void shaft with star-white fittings, a broad violet crescent blade with a glowing
edge, a back spike and, between two forked prongs, a floating violet gravity orb in a mint ring.

Animation (art director plan 2026-09-30, `ageborn_art/moves.py`):
  idle    moves.idle_v3 (item 57 C4): two breaths, braced; the orb bobs a beat late and flares on the second
  walk    C8 march (G2, no flight, 87.5 lu/s): the halberd sloped back over
          the shoulder, planted feet, the shortened tabard and the cape swinging
  attack  HEAVE AND DIAGONAL CHOP: braces low with the head of the halberd down, heaves it up in
          a big arc in front of him (smear), holds it high behind the helm while the gravity orb
          flares with rings (the held extreme), then chops down diagonally in front (violet
          crescent smear); the crescent bites (impact lines, dust at the front foot) and the orb
          bursts
  attack_b  FLAT SWEEP: crouches low with the halberd swung back level behind his hips, the body turned
          away (the held extreme), then sweeps it round flat at waist height into a lunge (violet
          crescent smear), the crescent level at the target
  attack_c  ORB THRUST: draws the halberd back level at the hip, leaning back on the rear leg while the
          gravity orb charges (the held extreme), then drives it straight forward in a long lunge; the
          orb bursts in a ring pulse at the tip
  hit     armoured (C3 medium): a dip behind the shaft, the helm clanks down, eyes > <
  die     D1 v2 "back" (C10): lifted off his feet onto his back, the halberd swinging up and down across him,
          the orb flaring and fizzling out, X eyes
  ready   (C6) squared up, the halberd levelled at the foe, the orb glowing
  spear_set  (items 51/52, Brace's pose; the extras sheet) SET AGAINST THE CHARGE: down on the far knee with the
          near foot planted forward, the halberd's butt grounded behind, the crescent and the orb levelled up at a
          horse's chest (about 28 degrees); a held loop that breathes, the orb pulsing

Art round W4: the detail standard (below), damage spots (item 40) and the `spear_set` pose clip.
"""
import math

from ageborn_art import face as FC
from ageborn_art import kit_cosmic as KC
from ageborn_art import kit_future as KF
from ageborn_art import kit_industrial as KI
from ageborn_art import kit_medieval as KM
from ageborn_art import biped_v2 as K2
from ageborn_art import moves as M
from ageborn_art import rigs_cosmic as K
from ageborn_art.anim import merge
from ageborn_art.geometry import Geo
from units import futcos_w4 as FW

SLUG = "graviton_halberdier"
GAIT_NAME = "biped"
NAME = "Graviton Halberdier"
HEIGHT_LU = 72
CANVAS = (400, 300)
FEET = (150, 256)
ANCHORS = {"head": (2, 70), "hitCenter": (0, 33)}
NO_RETIME = True

# the detail standard (art round W4): the soldiers' lifts on the star-white armour, a step under the shipped white
DETAIL_STANDARD = True
LOOK_HIGHLIGHT = 0.5
# (r26b: the white soldiers' soft shade left micro at 3.77 / 3.55: the star-white is only the helm's shell, the
# hands and trims here; the soldiers' cel structure with more in-band gradient and cavity, as the Legionnaire's)
LOOK_SHADE = dict(FW.SHADE_SOLDIER, gradient=2.7, cavity=0.78)
LOOK_RIM = dict(FW.RIM_SOLDIER, lift=0.42, team_white=0.0)   # (r30: the team wings are the topmost part)
STAR_W4 = "#D6D1E8"
SKIN_PALETTE = FW.skin_palette({K.STAR: STAR_W4})
MATERIAL_KINDS = FW.kinds_cosmic({STAR_W4: "ceramic"})

G0 = (6.0, -13.0, 24.0)       # grip (pole joint), character space; the halberd points +X
BACK = 16.0                   # shaft behind the grip
FORE = 18.0                   # far hand this far along
SHAFT = 64.0                  # grip to the head's socket
HEAD_X = G0[0] + SHAFT
ORB = (HEAD_X + 11.0, G0[1] - 1.0, G0[2] + 1.0)
TIP = (HEAD_X + 20.0, G0[1], G0[2])
EDGE = (HEAD_X + 13.0, G0[1], G0[2] - 15.0)    # the crescent's belly (it bites first)
EDGE_IN = (HEAD_X + 3.0, G0[1], G0[2] - 6.0)
HOT_1, HOT_2 = "#D9C2FF", "#E6D6FF"            # the hot shell's outer and middle heat (under VIOLET_CORE)
SWIRL, SHAFT_BAND = "#A470EE", "#4E4170"       # (r30b) the orb's gravity swirls, the shaft's bands


RIG = None


def build(rig):
    rig.visor_rest = "slant"   # Track FACES: this card's resting visor glyph (kit_future)
    global RIG
    RIG = rig
    KC.skeleton_v3(rig, head=(1, 0, 39))
    KC.legs_v3(rig, boot=K.VIOLET, knee=K.STAR)
    rig.joint("pole", "torso", G0)
    K.arm_parts(rig, "l", bracer=K.STAR)

    # short violet cape (behind) and the long team tabard (both follow through)
    rig.secondary("cape", "torso", (-8.0, 0, 38.0), (-13.0, 0, 16.0), max_deg=16, gain=1.1)
    g = Geo().blob((-11.0, 0.5, 27.0), (3.2, 11.6, 12.4), p=3.0, taper=(1.28, 0.9))
    rig.part("cape", g, team=True)
    g = Geo().blob((-12.2, 0.5, 16.6), (2.2, 12.0, 1.4), p=3.0)
    rig.part("cape", g, K.STAR, outline=0.6, outline_hex=K.STAR_TRIM)
    # the tabard ends 9 lu above the soles so the feet read apart (ANIM_SPEC G1)
    rig.secondary("tabard", "hips", (7.0, 0, 20.0), (8.5, 0, 9.5), max_deg=16, gain=1.0)
    g = Geo().blob((8.4, -0.5, 15.4), (2.6, 8.0, 6.0), p=3.2, taper=(1.16, 0.9))
    rig.part("tabard", g, team=True)
    g = Geo().blob((9.4, -0.5, 10.4), (1.6, 8.0, 1.5), p=3.0)
    rig.part("tabard", g, K.STAR, outline=0.6, outline_hex=K.STAR_TRIM)
    K.torso(rig, pack=False, bulk=1.08, collar=K.STAR)
    g = Geo().blob((0.6, 0, 16.8), (11.0, 10.8, 4.4), p=2.8, taper=(1.12, 1.0))
    g.clip((0, 0, 12.8), (0, 0, -1))
    rig.part("hips", g, K.VIOLET, finish="gloss")
    g = Geo().blob((4.2, -10.2, 20.4), (2.6, 1.8, 2.6), p=3.2).blob((-4.2, -10.0, 20.6), (2.4, 1.8, 2.6), p=3.2)
    rig.part("torso", g, K.VOID_LT, outline=0.6)
    chest = Geo().blob((1.8, 0, 31.4), (10.6, 11.3, 8.0), p=3.0, taper=(0.88, 1.0))
    cf = FC.Face(rig, "torso", [chest])
    g = KC.starmark(cf, Geo(), KM.scr(cf, (6.6, -9.8, 31.6)), s=1.0)
    rig.part("torso", g, KC.STAR_PALE, highlight=False, outline=0)

    # winged helm: a violet cap under a star-white shell, a star-white chin guard, the visor
    g = Geo().blob((2.0, 0, 51.0), (11.8, 11.2, 13.4), p=2.6, taper=(1.05, 0.9))
    g.blob((4.5, 0, 42.2), (9.0, 9.2, 3.6), p=2.4)
    rig.part("head", g, K.VIOLET_DK, finish="gloss", outline_hex=K.VOID)
    g = Geo().blob((2.0, 0, 51.4), (12.2, 11.6, 13.6), p=2.6, taper=(1.05, 0.9))
    g.clip((0, 0, 53.0), (0, 0, -1))
    rig.part("head", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo().blob((2.0, 0, 51.0), (12.4, 11.8, 14.0), p=2.6, taper=(1.05, 0.9))
    g.clip((4.5, 0, 0), (-1, 0, 0)).clip((0, 0, 47.0), (0, 0, 1)).clip((0, 0, 40.0), (0, 0, -1))
    g.blob((10.4, 0, 42.4), (5.0, 7.4, 3.0), p=2.4)
    rig.part("head", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    KC.visor(rig, "head", (2.0, 0, 51.0), (11.8, 11.2, 13.4), x0=5.0, z_top=53.4, z_bot=46.8,
             eye_at=(9.6, 50.2), eye_dx=(0.0, 3.6), eye_rx=2.3, eye_rz=2.7, grow=1.3)
    g = Geo().blob((-1.0, 0, 64.6), (11.0, 2.6, 4.4), p=2.4, rot=(0, -10, 0))
    rig.part("head", g, K.VIOLET, finish="gloss", outline_hex=K.VIOLET_DK)
    g = Geo().star((3.0, -2.8, 64.2), 2.6, 1.1, 1.2, points=5)
    rig.part("head", g, glow=K.MINT, outline=0.6, outline_hex=K.VOID)
    K.wings(rig, "head", (-1.0, 0, 55.0), span=17.0, h=13.0, y_off=11.4, team=True)

    K.arm_parts(rig, "r", bracer=K.STAR)
    K.shoulders(rig, r=(7.6, 6.4, 6.0))
    g = Geo()
    for a in (-50, 0, 50):
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
        g.sphere((0.5 + 5.2 * s_, K.ARM_Y["r"] - 6.2, 38.4 + 3.0 * c), 0.95, cuts=2)
    rig.part("arm_r", g, K.STAR, finish="metal", outline=0)

    # the halberd along +X from the grip
    gx, gy, gz = G0
    g = Geo().capsule((gx - BACK, gy, gz), (HEAD_X, gy, gz), 1.6)
    rig.part("pole", g, K.VOID_LT, finish="gloss", outline=0.8)
    g = Geo()
    for x in (gx - BACK, gx + FORE + 5, HEAD_X - 2.0):
        g.lathe([(0, -1.6), (2.5, -1.4), (2.5, 1.4), (0, 1.6)], (x, gy, gz), (x + 1, gy, gz), segs=12)
    rig.part("pole", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    g = Geo()
    for x in (gx - 4.0, gx - 1.5, gx + 1.0):          # grip wrap
        g.lathe([(0, -0.6), (2.1, -0.5), (2.1, 0.5), (0, 0.6)], (x, gy, gz), (x + 1, gy, gz), segs=10)
    rig.part("pole", g, K.VIOLET, outline=0)
    # (r30b) thin bands down the bare shaft, a step over its dark violet (the long shaft was one flat stroke)
    g = Geo()
    for x in (gx - 12.0, gx - 8.0, gx + 5.0, gx + 9.0, gx + 29.0, gx + 35.0, gx + 47.0, gx + 53.0, gx + 58.0):
        g.lathe([(0, -0.35), (1.75, -0.3), (1.75, 0.3), (0, 0.35)], (x, gy, gz), (x + 1, gy, gz), segs=12)
    rig.part("pole", g, SHAFT_BAND, outline=0)
    # (the W4 review's nit 3) two thick star-white bands on the shaft, one under each hand's reach: they read at 1x
    # where the thin bands are a texture
    g = Geo()
    for x in (gx + 17.0, gx + 41.0):
        g.lathe([(0, -1.3), (2.25, -1.2), (2.4, 0), (2.25, 1.2), (0, 1.3)], (x, gy, gz), (x + 1, gy, gz), segs=14)
    rig.part("pole", g, K.STAR, finish="gloss", outline=0.6, outline_hex=K.STAR_TRIM)
    # crescent blade under the head (points down-forward), and a back spike on top
    blade = [(HEAD_X - 4, gz - 1.5), (HEAD_X + 8, gz - 1.5), (HEAD_X + 15, gz - 6), (HEAD_X + 16.5, gz - 14),
             (HEAD_X + 12, gz - 21), (HEAD_X + 7.5, gz - 14), (HEAD_X + 2, gz - 9.5), (HEAD_X - 4, gz - 6)]
    g = Geo().slab(blade, gy, 2.6)
    rig.part("pole", g, K.VIOLET, finish="metal", outline_hex=K.VIOLET_DK)
    # (the W4 review's nit 3) the crescent's lit edge runs the whole outer curve, from the socket to the tip (r30's
    # covered its lower half: at 1x the blade was one dark violet shape)
    edge = [(HEAD_X + 8.4, gz - 1.3), (HEAD_X + 15.4, gz - 5.8), (HEAD_X + 17.2, gz - 14.0), (HEAD_X + 12.4, gz - 22.0),
            (HEAD_X + 13.6, gz - 14.2), (HEAD_X + 12.6, gz - 7.6), (HEAD_X + 8.0, gz - 3.6)]
    g = Geo().slab(edge, gy - 0.4, 3.0)
    rig.part("pole", g, glow=K.VIOLET_CORE, outline=0)
    g = Geo().slab([(HEAD_X - 2, gz + 1.5), (HEAD_X + 4, gz + 1.5), (HEAD_X + 1, gz + 12)], gy, 2.4)
    rig.part("pole", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    # the prongs and the floating gravity orb with a mint ring
    g = Geo()
    for dz in (4.2, -4.2):
        g.capsule((HEAD_X, gy, gz), (HEAD_X + 6, gy, gz + dz * 2.0), 1.2)
        g.capsule((HEAD_X + 6, gy, gz + dz * 2.0), (HEAD_X + 20, gy, gz + dz * 0.6), 1.2, 0.5)
    rig.part("pole", g, K.STAR_TRIM, finish="metal", outline=0.7)
    K.orb(rig, "pole", ORB, 5.6, color=K.VIOLET_GLOW, core=K.VIOLET_CORE, name="orb", line=K.VIOLET)
    g = Geo()
    ox, oy, oz = ORB
    for i in range(16):
        a0, a1 = 2 * math.pi * i / 16, 2 * math.pi * (i + 1) / 16
        g.capsule((ox + 8.6 * math.cos(a0), oy - 0.6 + 3.0 * math.sin(a0), oz + 2.2 * math.sin(a0)),
                  (ox + 8.6 * math.cos(a1), oy - 0.6 + 3.0 * math.sin(a1), oz + 2.2 * math.sin(a1)), 0.8, segs=6, rings=2)
    rig.part("orb", g, glow=K.MINT, outline=0)
    # (r30b) two gravity swirls on the orb's face, a step under its glow (one flat violet disc at game scale)
    g = Geo()
    yf = oy - math.sqrt(5.6 ** 2 - 3.6 ** 2) - 0.15
    for a0, a1 in ((20, 140), (200, 320)):
        pts = [(ox + 3.6 * math.cos(math.radians(a)), yf, oz + 3.6 * math.sin(math.radians(a)))
               for a in range(a0, a1 + 1, 20)]
        for p, q in zip(pts, pts[1:]):
            g.capsule(p, q, 0.45, segs=6, rings=1)
    rig.part("orb", g, glow=SWIRL, outline=0)
    # the flare: a bright shell around the orb (charge) and a burst (impact). (W4: in three steps of heat toward a
    # white heart on the camera's side, each a step brighter: one pale disc was the flattest field of the sheet)
    rig.joint("orb_hot", "orb", ORB, hidden=True)
    g = Geo().sphere((ox, oy - 0.6, oz), 7.6, cuts=4)
    rig.part("orb_hot", g, glow=HOT_1, outline=1.2, outline_hex=K.VIOLET_GLOW)
    g = Geo().blob((ox - 0.8, oy - 7.4, oz + 0.8), (5.0, 1.6, 5.0), p=2.2)      # a lens standing out of the shell
    rig.part("orb_hot", g, glow=HOT_2, outline=0)
    g = Geo().blob((ox - 1.4, oy - 9.2, oz + 1.4), (2.6, 0.9, 2.6), p=2.2)
    rig.part("orb_hot", g, glow=K.VIOLET_CORE, outline=0)
    # hands on the shaft
    g = Geo().blob((gx + 0.4, gy - 1.0, gz), (3.6, 3.2, 3.6), p=2.4)
    g.blob((gx + FORE, gy + 3.0, gz), (3.4, 3.0, 3.4), p=2.4)
    rig.part("pole", g, K.STAR, finish="gloss", outline_hex=K.STAR_TRIM)
    # a team streamer tied under the head (follow-through; keeps the team share on the big swings)
    sx0 = HEAD_X - 5.0
    rig.secondary("streamer", "pole", (sx0, gy - 1.0, gz), (sx0 - 14.0, gy - 1.0, gz - 6.0), max_deg=20,
                  gain=1.3, rot_gain=0.7)
    pts = [(sx0, gz + 2.0), (sx0 - 15.0, gz - 1.0), (sx0 - 11.0, gz - 4.5), (sx0 - 16.0, gz - 8.0), (sx0 - 1.0, gz - 3.0)]
    g = Geo().slab(pts, gy - 1.6, 1.4)
    rig.part("streamer", g, team=True, outline=0.8)
    rig.track("bladeTip", "pole", TIP)
    K.sparks(rig, "pole", (ox, oy - 1, oz), color=K.VIOLET_GLOW, size=1.6, name="sparks")
    FW.cosmic_body(rig, bulk=1.08, team_shin=False, pad_r=(7.6, 6.4, 6.0), bracer_line=FW.LINE_ON_STAR)
    _detail(rig)
    if getattr(rig, "skin", None) is None:
        _damage_spots(rig)
        _mark_spots(rig)                       # ...and its unit's level marks (P3 2.5)


def _detail(rig):
    """W4: a seam over the helm's star-white shell with chipped edges, the tabard's team-dark pleats, seams round the
    shaft's fittings (char space; decals cast)."""
    hf = FC.Face(rig, "head", [Geo().blob((2.0, 0, 51.4), (12.2, 11.6, 13.6), p=2.6, taper=(1.05, 0.9))])
    FW.panel_lines(rig, "head", hf, [[FW.sc(hf, -5.0, 62.0, -8.4), FW.sc(hf, -8.4, 57.4, -9.6),
                                      FW.sc(hf, -9.6, 53.6, -9.4)]], fill=FW.LINE_ON_STAR, w=0.8)
    FW.wear(rig, "head", hf, [(*FW.sc(hf, -10.0, 54.4, -7.6), 1.2, 0.6), (*FW.sc(hf, 4.0, 62.4, -7.8), 1.1, 0.5)],
            fill=FW.LINE_ON_STAR)
    tb = FC.Face(rig, "tabard", [Geo().blob((8.4, -0.5, 15.4), (2.6, 8.0, 6.0), p=3.2, taper=(1.16, 0.9))])
    FW.folds(rig, "tabard", tb, [[FW.sc(tb, 9.0, 20.4, y), FW.sc(tb, 9.8, 11.6, y)] for y in (-5.4, -1.0)], w=0.8,
             team=True)
    # (r30) a second seam down the shell's front over the visor and rivets along its lower rim
    FW.panel_lines(rig, "head", hf, [[FW.sc(hf, 7.6, 62.4, -7.6), FW.sc(hf, 9.6, 58.0, -7.8),
                                      FW.sc(hf, 10.8, 54.6, -7.4)]], fill=FW.LINE_ON_STAR, w=0.7)
    FW.wear(rig, "head", hf, [(*FW.sc(hf, x, z, -9.0), 0.55, 0.55) for x, z in ((-0.6, 54.4), (3.4, 54.2), (7.0, 54.6))],
            fill=FW.LINE_ON_STAR)
    # (r30) the near wing's feathers: team-dark notch lines between the three feathers and a quill down each (the
    # wing was one flat team field beside the helm)
    wx, wz, span, h = -1.0, 55.0, 17.0, 13.0
    wing = [(wx + 2.0, wz - 2.0), (wx - 2.0, wz + h * 0.35), (wx - span * 0.55, wz + h), (wx - span, wz + h * 1.15),
            (wx - span * 0.8, wz + h * 0.72), (wx - span * 1.05, wz + h * 0.62), (wx - span * 0.8, wz + h * 0.32),
            (wx - span * 0.95, wz + h * 0.12), (wx - span * 0.5, wz - 0.8)]
    wf = FC.Face(rig, "head", [Geo().slab(wing, -11.4, 1.8)])
    yw = -12.3
    FW.folds(rig, "head", wf, [[FW.sc(wf, x0, z0, yw), FW.sc(wf, x1, z1, yw)] for x0, z0, x1, z1 in (
        (-4.0, 58.6, -14.0, 64.0), (-4.4, 56.2, -14.0, 59.4),                      # the notches
        (-6.4, 62.6, -16.2, 68.4), (-7.0, 60.2, -16.8, 62.8), (-7.6, 56.4, -15.6, 57.0))],   # the quills
             w=0.7, team=True)
    # (r30) the crescent blade: an engraved fuller following its curve and a bevel line inside the glowing edge
    _, gy, gz = G0
    bf = FC.Face(rig, "pole", [Geo().slab([(HEAD_X - 4, gz - 1.5), (HEAD_X + 8, gz - 1.5), (HEAD_X + 15, gz - 6),
                                           (HEAD_X + 16.5, gz - 14), (HEAD_X + 12, gz - 21), (HEAD_X + 7.5, gz - 14),
                                           (HEAD_X + 2, gz - 9.5), (HEAD_X - 4, gz - 6)], gy, 2.6)])
    yb = gy - 1.35
    FW.panel_lines(rig, "pole", bf, [[FW.sc(bf, HEAD_X + x, gz + z, yb) for x, z in
                                      ((-1.5, -3.8), (5.0, -4.6), (10.0, -7.6), (12.4, -12.6), (11.8, -17.0))],
                                     [FW.sc(bf, HEAD_X + x, gz + z, yb) for x, z in
                                      ((12.0, -6.6), (13.0, -10.6), (12.9, -14.6))]],
                   fill=K.VIOLET_DK, w=0.7)
    # (r30) the cape's pleats (team-dark), as the Legionnaire's
    cc, cr, ct, cs = (-11.0, 0.5, 27.0), (3.2, 11.6, 12.4), (1.28, 0.9), 0.0
    capef = FC.Face(rig, "cape", [Geo().blob(cc, cr, p=3.0, taper=ct)])

    def on_cape(x, z):
        zu = (z - cc[2]) / cr[2]
        t = (zu + 1) / 2
        k = ct[0] + (ct[1] - ct[0]) * t
        xu = (x - cc[0]) / (cr[0] * k)
        return FW.sc(capef, x, z, cc[1] - cr[1] * k * max(1 - abs(xu) ** 3 - abs(zu) ** 3, 0.0) ** (1 / 3))
    FW.folds(rig, "cape", capef, [[on_cape(x0 + 0.4, 36.0), on_cape(x0, 27.0), on_cape(x0 - 0.6, 18.4)]
                                  for x0 in (-13.2, -10.6)], w=0.8, team=True)


def _mark_spots(rig):
    """Level marks (P3, docs/design-history/p3-levels-you-can-see.md 2.5, the Cosmic vocabulary): the crystal stud
    on the near shoulder pad; the crystal shards on the halberd, growing from the back spike behind its blade, since
    the winged helm already wears a crest ridge; the crystal chimes hanging under the blade, swinging through every
    chop"""
    rig.mark_spot_at("token", "arm_r", -2.3, 37.0, 7.5, 4, "stud", team=True)
    rig.mark_spot("crest", "pole", (70.0, -2.0, 31.0), 14.0, 7, "shards")
    rig.mark_spot_at("motion", "pole", 60.0, 22.0, 18.0, 10, "chimes", turn=0, surface=False)


def _damage_spots(rig):
    """Damage spots (queue item 40 section 3.3, armoured: dents, cracks and a chipped plate; never on the face): the
    near team pad, the helm's star-white shell (its front, above the visor: the team wing covers its side), the team
    tabard, the violet hip skirt."""
    rig.damage_spot_at("pauldron", "arm_r", 0.5, 39.0, 5.0, "metal", team=True)
    rig.damage_spot_at("helm", "head", 4.0, 58.2, 5.0, "metal", fill=STAR_W4)     # (the shell in front of the wing)
    rig.damage_spot_at("tabard", "tabard", 9.0, 14.0, 5.0, "cloth", team=True)
    rig.damage_spot_at("skirt", "hips", -4.0, 15.0, 5.0, "metal", fill=K.VIOLET)


# -- poses -----------------------------------------------------------------------------------
def hold(gx, gz, deg):
    """Grip at (gx, gz) torso space, the halberd pointing `deg` degrees."""
    return K.hold2("pole", G0, FORE, gx, gz, deg, near_off=(-0.4, 0.2), far_off=(-0.6, -0.4))


STANCE = merge(hold(5.0, 25.0, 28.0), {"torso": {"r": -2}})


def _idle(f):
    # item 57 C4 (moves.idle_v3): two breaths, braced; the gravity orb bobs in its prongs a beat behind the breath and
    # flares once on the second (key 4)
    def extra(ctx):
        return {"pole": {"r": 1.2 * ctx["lag"]}, "orb": {"z": 1.3 * ctx["lag"], "s": 1.0 + 0.05 * ctx["lag"]}}
    pose = M.idle_v3(f, STANCE, bob=1.1, chest=0.035, extra=extra, blink=1, face_blink=KF.glyph("g_blink"))
    if f == 4:
        pose["orb_hot"] = {"show": True, "s": 0.85}
    return pose


# -- walk v3: G1 bounce jog at ground speed (card 70 x 1.25 = 87.5 lu/s), 8 x 77 ms --------------
SPEED = 87.5
LEGS = KC.legs_ik()
GAIT = M.march_gait(KC.jog_gait(LEGS, SPEED, cycle_ms=616))   # C8: stride and contacts kept
CARRY = (9.0, 31.0, 148.0)     # the halberd sloped back over the shoulder, the head behind


def _walk(f, report=None):
    def extra(ctx):
        lag = ctx["bob_lag"] / max(ctx["amp"], 1e-3)
        return merge(hold(CARRY[0], CARRY[1] + 1.0 * lag, CARRY[2] - 3.0 * lag),
                     {"orb": {"z": -1.0 * lag}, "tabard": {"r": 0.0}, "cape": {"r": 0.0}, "streamer": {"r": 0.0}})
    return M.march_v1(RIG, f, {"torso": {"r": -3}}, GAIT, legs=LEGS, lean=-5.0,
                     extra=extra, report=report)


# -- attack: twirl and diagonal chop (680 ms, impact at 290 ms) ------------------------------------
#        read  dip   twirl HOLD  smear lead  IMPACT over recoil settle settle
GX = [4.0, 2.0, 4.0, -6.5, 3.0, 8.0, 11.0, 11.5, 9.0, 7.0, 5.0]
GZ = [23.0, 20.0, 36.0, 38.5, 38.0, 32.0, 24.0, 23.0, 24.0, 24.5, 25.0]
DEG = [22.0, 12.0, 98.0, 126.0, 66.0, 18.0, -8.0, -12.0, 0.0, 12.0, 24.0]    # WORLD degrees
BX = [0.0, -1.5, -1.0, -3.0, 1.0, 4.0, 7.0, 7.5, 5.0, 2.0, 0.5]
BZ = [-0.6, -2.4, 1.6, 1.0, 0.4, -0.4, -2.8, -2.2, -0.8, 0.0, 0.0]
BQ = [-0.04, -0.10, 0.08, 0.05, 0.06, 0.02, -0.15, -0.09, -0.02, 0.01, 0.0]
TR = [0, 4, -2, 10, -4, -12, -20, -20, -12, -6, -2]
HD = [0, 2, -2, 6, -2, -6, -8, -6, -3, -1, 0]
THR = [6, 10, 2, -8, 10, 20, 30, 30, 20, 8, 2]
SHR = [-4, -12, 0, 0, -8, -14, -20, -18, -8, -2, 0]
THL = [-6, 12, -4, 10, -8, -14, -22, -20, -14, -6, -1]
SHL = [-2, -14, -2, -8, -6, -6, -8, -6, -4, -2, 0]
ORB_S = [1.0, 1.0, 1.1, 1.25, 1.15, 1.1, 1.35, 1.2, 1.05, 1.0, 1.0]
EYES = ["eyes", "g_angry", "g_squint", "g_angry", "g_squint", "g_squint", "g_angry", "g_angry", "eyes",
        "eyes", "eyes"]


def _attack_pose(f, deg=None):
    pose = merge(hold(GX[f], GZ[f], (DEG[f] if deg is None else deg) - TR[f]), {
        "torso": {"r": TR[f]}, "head": {"r": HD[f]},
        "thigh_r": {"r": THR[f]}, "shin_r": {"r": SHR[f]},
        "thigh_l": {"r": THL[f]}, "shin_l": {"r": SHL[f]},
        "orb": {"s": ORB_S[f]},
        # the hot shell only on the held charge: on the impact frame it covered the crescent blade
        # with a pale disc (read as a frying pan at game size); sparks and the burst carry the hit
        "orb_hot": {"show": f == 3},
        "sparks": {"show": f == 6},
    }, M.body_about((0, 0, 26), x=BX[f], z=BZ[f], q=BQ[f]))
    return KI.ground_feet(RIG, merge(pose, KF.glyph(EYES[f])), LEGS)


def _attack_clip():
    chop = {"kind": "arc", "joint": "pole", "inner": EDGE_IN, "outer": EDGE, "color": K.VIOLET_GLOW,
            "white": 0.35, "taper": 0.3, "lines": 3}
    # (W4: two-tone soft arcs, as the Legionnaire's: the full flat crescents held A's smear frames at micro 2.9-3.2)
    ov = {
        2: FW.smear_soft(dict(chop, **{"from": 1, "t0": 0.35, "t1": 1.0, "inner": (HEAD_X - 6.0, G0[1], G0[2]),
                                       "outer": ORB, "lines": 2}), band=0.5),
        3: [{"kind": "rings", "joint": "pole", "point": ORB, "radii_lu": (8.5, 12.0), "a0": -180.0, "a1": 180.0,
             "color": K.VIOLET_CORE}],
        4: FW.smear_soft(dict(chop, **{"from": 3, "t0": 0.0, "t1": 1.0}), band=0.5),
        5: FW.smear_soft(dict(chop, **{"from": 3, "t0": 0.4, "t1": 1.0}), band=0.55),
        6: [{"kind": "burst", "joint": "pole", "point": EDGE, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": 200.0, "arc": 140.0, "color": K.VIOLET_CORE},
            {"kind": "dust", "ground": (14.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 4, "spread": 0.9,
             "color": "#DCD6E8"}],
    }
    # item 57 C5: the club beat (moves.attack_ms("club")) inside the same total and impact
    return M.clip("attack", [_attack_pose(f) for f in range(11)], M.attack_ms("club"),
                  impact=M.SMALL_MELEE_IMPACT, overlays=ov, extra=M.attack_timing("club", holdStep=3))


# -- variants: A's 680 ms, impact at 290 ms, in 10 steps (pre-impact 40+60+115+45+30 = 290) --------
V_MS = [40, 60, 115, 45, 30, 120, 60, 50, 70, 90]
V_IMPACT = 5


def _v_pose(gx, gz, deg, tr, tz, bx, bz, bq, thr, shr, thl, shl, orb, eyes):
    pose = merge(hold(gx, gz, deg - tr), {
        "torso": {"r": tr, "rz": tz}, "head": {"r": -0.4 * tr, "rz": -0.5 * tz},
        "thigh_r": {"r": thr}, "shin_r": {"r": shr},
        "thigh_l": {"r": thl}, "shin_l": {"r": shl},
        "orb": {"s": orb},
    }, M.body_about((0, 0, 26), x=bx, z=bz, q=bq))
    return KI.ground_feet(RIG, merge(pose, KF.glyph(eyes)), LEGS)


# attack B: flat sweep. 0 sink, 1 swing back, 2 HOLD (crouched low, the halberd level behind the hips,
# turned away), 3 smear, 4 lead, 5 IMPACT (the crescent level at the target, lunge), 6 over, 7 recoil,
# 8-9 = A settle.   grip x, z, WORLD deg, torso r, torso rz, bx, bz, bq, thr, shr, thl, shl, orb, eyes
B_T = [(2.0, 24.0, 150.0, 2, 10, -0.5, -2.0, -0.04, 10, -14, -8, -12, 1.0, "g_angry"),
       (-3.0, 22.0, 178.0, 6, 24, -1.5, -4.5, -0.07, 20, -28, -16, -20, 1.05, "g_angry"),
       (-5.0, 21.0, 192.0, 8, 32, -2.0, -6.0, -0.09, 26, -36, -20, -26, 1.15, "g_angry"),
       (6.0, 23.0, 60.0, -6, 6, 3.0, -4.0, 0.04, 28, -28, -22, -20, 1.1, "g_squint"),
       (10.0, 24.0, 16.0, -12, -6, 6.0, -3.0, 0.04, 30, -26, -24, -18, 1.1, "g_squint"),
       (12.0, 24.0, -4.0, -18, -16, 8.5, -3.5, -0.14, 34, -28, -26, -20, 1.3, "g_angry"),
       (12.5, 24.0, -10.0, -18, -22, 9.0, -3.0, -0.06, 32, -26, -24, -18, 1.2, "g_angry"),
       (9.0, 24.5, 4.0, -10, -10, 6.0, -1.5, 0.0, 20, -14, -14, -10, 1.05, "eyes")]


def _b_pose(i):
    if i in (8, 9):
        return _attack_pose(i + 1)
    pose = _v_pose(*B_T[i])
    if i == 2:
        pose["orb_hot"] = {"show": True, "s": 0.9}
    if i == 5:
        pose["sparks"] = {"show": True}
    return pose


def _attack_b():
    sweep = {"kind": "arc", "joint": "pole", "inner": EDGE_IN, "outer": EDGE, "color": K.VIOLET_GLOW,
             "white": 0.35, "taper": 0.3, "lines": 3}
    ov = {
        2: [{"kind": "dust", "ground": (-10.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 31, "spread": 0.7,
             "color": "#DCD6E8", "dir": -1.0}],
        3: FW.smear_soft(dict(sweep, **{"from": 2, "t0": 0.0, "t1": 1.0}), band=0.5),
        4: FW.smear_soft(dict(sweep, **{"from": 2, "t0": 0.4, "t1": 1.0}), band=0.5),
        5: FW.smear_soft(dict(sweep, **{"from": 3, "t0": 0.3, "t1": 1.0, "lines": 2}), band=0.55) + [
            {"kind": "burst", "joint": "pole", "point": TIP, "r0_lu": 5.0, "r1_lu": 11.0, "n": 5,
             "a0": -70.0, "arc": 140.0, "color": K.VIOLET_CORE},
            {"kind": "dust", "ground": (16.0, 0.0), "size_lu": 5.0, "puffs": 3, "seed": 32, "spread": 0.9,
             "color": "#DCD6E8"}],
    }
    return M.clip("attack_b", [_b_pose(i) for i in range(10)], V_MS, impact=V_IMPACT, smear=3, overlays=ov,
                  reuse={8: ("attack", 9), 9: ("attack", 10)}, extra={"holdStep": 2})


# attack C: orb thrust. 0 draw, 1 coil, 2 HOLD (the halberd drawn back level at the hip, leaning back
# on the rear leg, the orb charging), 3 smear, 4 lead, 5 IMPACT (a long lunge, the halberd level, the
# orb bursts), 6 over, 7 recoil, 8-9 = A settle
C_T = [(0.0, 26.0, 8.0, 2, 8, -1.0, -1.0, -0.03, 6, -10, -6, -10, 1.1, "g_angry"),
       (-6.0, 27.0, 6.0, 8, 16, -3.0, -3.0, -0.06, 0, -12, 4, -22, 1.25, "g_angry"),
       (-9.0, 28.0, 4.0, 12, 22, -4.5, -4.0, -0.08, -4, -14, 10, -26, 1.4, "g_squint"),
       (5.0, 27.0, 2.0, -6, 4, 4.0, -3.0, 0.06, 24, -20, -20, -16, 1.3, "g_squint"),
       (11.0, 27.0, 1.0, -14, -4, 8.0, -3.5, 0.06, 32, -26, -26, -18, 1.3, "g_angry"),
       (14.0, 27.0, 0.0, -20, -8, 11.5, -4.0, -0.14, 38, -30, -32, -14, 1.5, "g_angry"),
       (14.5, 27.0, -1.0, -20, -8, 12.0, -3.5, -0.05, 38, -28, -30, -12, 1.3, "g_angry"),
       (10.0, 26.0, 6.0, -10, -4, 7.0, -1.5, 0.0, 22, -14, -16, -8, 1.05, "eyes")]


def _c_pose(i):
    if i in (8, 9):
        return _attack_pose(i + 1)
    pose = _v_pose(*C_T[i])
    if i in (1, 2):
        pose["orb_hot"] = {"show": True, "s": 0.8 if i == 1 else 1.0}
    if i == 5:
        pose["sparks"] = {"show": True}
    return pose


def _attack_c():
    streak = {"kind": "streak", "joint": "pole", "point": TIP, "color": K.VIOLET_GLOW, "width_lu": 7.0, "white": 0.35}
    ov = {
        2: [{"kind": "rings", "joint": "pole", "point": ORB, "radii_lu": (7.5, 11.0), "a0": -180.0, "a1": 180.0,
             "color": K.VIOLET_CORE}],
        3: [dict(streak, **{"from": 2, "t0": 0.0, "t1": 1.0})],
        4: [dict(streak, **{"from": 2, "t0": 0.3, "t1": 1.0, "width_lu": 6.0})],
        5: [dict(streak, **{"from": 4, "t0": 0.4, "t1": 1.0, "width_lu": 5.0}),
            {"kind": "rings", "joint": "pole", "point": TIP, "radii_lu": (6.0, 10.0, 14.0), "a0": -180.0,
             "a1": 180.0, "color": K.VIOLET_CORE},
            {"kind": "dust", "ground": (18.0, 0.0), "size_lu": 5.5, "puffs": 3, "seed": 33, "spread": 0.9,
             "color": "#DCD6E8"}],
    }
    return M.clip("attack_c", [_c_pose(i) for i in range(10)], V_MS, impact=V_IMPACT, overlays=ov,
                  reuse={8: ("attack", 9), 9: ("attack", 10)}, extra={"holdStep": 2})


def _hit(k):
    # item 57 C3 medium (armoured): a dip behind the shaft, the helm clanks down
    def recoil(a):
        up = max(a, 0)
        return merge(hold(5.0 - 3.0 * up, 25.0 + 7.0 * up, 28.0 + 30.0 * up), {"head": {"z": -1.2 * up}})
    return K2.hit_v2(k, {"torso": {"r": -2}}, extra=recoil, mass="medium", arms=False, face_hurt=KF.glyph("g_hurt"))


# die D1 v2 "back" (C10): the blow lifts him off his feet in one arc onto his back; the halberd stays in his hands,
# swinging up over him and coming down across his body, and the gravity orb flares once and fizzles out
DIE_NAME = "d1.back"
DIE_TEMPO = M.tempo_for(SLUG, "die", DIE_NAME)
DIE_CZ, DIE_LIE = 28.0, 16.0
POLE_DEG = [24, -14, -48, -78, -100, -95, -92, -92]   # (torso space: the pole near level on screen as he flies)
DIE_ORB_S = [1.2, 1.3, 0.9, 0.7, 0.5, 0.4, 0.35, 0.3]


def _die(k):
    def extra(kk, ctx):
        out = merge(hold(5.0, 25.0 + 3 * ctx["flail"], POLE_DEG[kk]), {"orb": {"s": DIE_ORB_S[kk] - 1.0},
                    "body": {"z": [0, 0, 0, 0, 3.2, 2.6, 4.4, 4.9][kk]}})   # the helm, cape and shaft on the ground
        if kk == 0:
            out["orb_hot"] = {"show": True}
        return out
    return K2.die_d1v2(k, "back", {"torso": {"r": -2}}, HEIGHT_LU, extra=extra, center_z=DIE_CZ, lie_z=DIE_LIE,
                       skip=("arm_r", "fore_r", "hand_r", "arm_l", "fore_l", "hand_l"), face=KF.death_face)


def _die_clip():
    land = M.d1v2_land_x("back", DIE_CZ, HEIGHT_LU)
    ov = {4: [M.ground_dust(land, size_lu=10.0, seed=211, puffs=3, spread=1.8, soft=True)]}
    return M.die_clip([_die(k) for k in range(8)], DIE_NAME, SLUG, HEIGHT_LU, land_x_lu=land, overlays=ov)


# ready (C6): squared up with the halberd levelled at the foe, the crescent forward and the orb glowing, rocking
def _ready(f):
    def extra(ctx):
        return merge(hold(6.0 + ctx["rock"], 27.0 + ctx["lift"], 14.0 - 4 * ctx["lift"]), {"orb": {"s": 0.04 * ctx["lift"]}})
    stance = merge({"torso": {"r": -8}, "head": {"r": 6}, "thigh_r": {"r": 16}, "shin_r": {"r": -16},
                    "thigh_l": {"r": -12}, "shin_l": {"r": -8}, "hips": {"z": -2.0}}, KF.glyph("g_angry"))
    pose = M.ready_v1(f, stance, bob=1.3, rock=1.2, extra=extra)
    if f == 1:
        pose["orb_hot"] = {"show": True, "s": 0.8}
    return pose


# -- items 51/52 pose: spear_set (drop 3: the Can Opener's Reach in a Phalanx, A18.17.18; a pose sheet) -------------
# Drop 3 (ART-3) makes the Can Opener a reach troop of the Future's Phalanx: the pose is no longer the kneel against
# a charge (the Brace set of the art round) but the halberd lowered over the shield troop in front, as drop 1's
# Phalangite and Pikeman. From the guard he lifts it to the port (the anticipation: the crescent swings up, he rocks
# back on the far foot), lowers it in one stroke past level as he sets onto the planted near foot (a squash, the orb
# flaring, a streak behind the head, dust at the near foot), and settles: braced wide, the halberd level at shoulder
# height so it rides over the rim in front, the crescent's hook a little down at the foe (the hook that pulls, the
# card's tell). Steps 0-2 are the 260 ms set, played once (the third is the first held frame); steps 3-6 the 800 ms
# held loop (`loopFrom` 3): the hook dips as he leans in and settles, the orb pulsing once.
SET_MS = [80, 90, 90, 220, 180, 220, 180]
#           grip x, z, WORLD deg, torso r, torso rz, bx, bz, bq, thr, shr, thl, shl, orb, eyes
SET_COCK = (2.0, 31.0, 72.0, 6, 4, -1.5, -0.6, 0.03, 6, -6, -6, -4, 1.0, "g_angry")
SET_DROP = (9.0, 36.5, -3.0, -15, -6, 3.6, -4.2, -0.08, 26, -30, -18, -16, 1.3, "g_angry")
SET_HOLD = (7.5, 37.5, -5.0, -10, -4, 2.8, -3.2, 0.0, 22, -26, -16, -14, 1.0, "g_angry")


def _set_pose(f):
    if f == 0:
        gx, gz, deg, tr, tz, bx, bz, bq, thr, shr, thl, shl, orb, eyes = SET_COCK
    elif f == 1:
        gx, gz, deg, tr, tz, bx, bz, bq, thr, shr, thl, shl, orb, eyes = SET_DROP
    else:
        br = [0.0, 0.5, 1.0][f - 2]
        gx, gz, deg, tr, tz, bx, bz, bq, thr, shr, thl, shl, orb, eyes = SET_HOLD
        gx, deg, tr, bx, bz, orb = gx + 0.5 * br, deg - 1.6 * br, tr - 1.5 * br, bx + 0.4 * br, bz - 0.4 * br, orb + 0.08 * br
        eyes = "g_squint" if f == 4 else eyes
    pose = _v_pose(gx, gz, deg, tr, tz, bx, bz, bq, thr, shr, thl, shl, orb, eyes)
    if f in (1, 3):
        pose["orb_hot"] = {"show": True, "s": 0.95 if f == 1 else 0.8}
    return pose


def _spear_set():
    ov = {1: [{"kind": "dust", "ground": (14.0, 0.0), "size_lu": 4.5, "puffs": 3, "seed": 66, "spread": 0.8}]}
    return M.clip("spear_set", [_set_pose(f) for f in range(5)], SET_MS, loop=True,
                  sequence=[0, 1, 2, 2, 3, 4, 3], overlays=ov, extra={"loopFrom": 3})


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
        _spear_set(),
    ]
    return M.check_variants(M.check_contract_v2(cl))
