"""Card portrait stills (Q5, audit finding T-R1, 2026-12; the card's identifier, REVIEW job 10, 2026-12-23): a
dedicated render of each card's first idle frame, framed on what makes it this card, as RGBA WebP.

Writes `public/art/portraits/<slug>.webp` (the base) and `<slug>_team.webp` (the grey team layer the game tints in
the side's colour, `src/visuals/adapters/atlasPortrait.ts`), 320 x 320 px: twice the largest card art the game draws
(CardTile "lg", 160 CSS px). The sprite sheets, clips and damage bundles are not touched.

The frame, by the card's kind (the tables and `frame_card` below):
- "card", a person: a bust from the hat to the waist with the weapon or prop across the frame, the face large: the
  hat's top 4% under the frame's top edge, the waist at 97%, the body (trunk, shoulders, elbows, hands) inside the
  middle 74% of the width; a weapon or prop widens the frame by up to 15% (never so far that the skull drops under
  20% of the frame) and draws it its way (a pike's head, a banner) as far as the head and the waist stay in;
- "mount", a rider (`MOUNT`): the rider's bust with the mount's head and neck in the frame;
- "whole", a machine, a crew at its gun or mortar, a vehicle, a flyer, a beast or a beast that carries riders
  (`WHOLE_CARDS`, `WHOLE_HEADS`, and any head with no arms beside it): the whole unit inside 78% of the frame, centred
  across and 58% down, a team flag or antenna free to leave it at the top.
Each keeps its subject inside the middle of the width (the battle tray shows a still as a portrait card with
`object-fit: cover`, which cuts the sides to the middle 79%) and under the top fifth (the cost and class badges).
The render is made at twice the size and filtered down; its outlines are drawn for this size (6 px outer, 3 px
interior at 320 px), not the sheets' (about 3 lu and 1.2 lu, far too heavy this close).

  <venv>/bin/python art/blender/render_portraits.py <slug | slug@skin | age | all> ... [--out DIR] [--report JSONL]
      [--quality 80] [--team-quality 70]          (writes into public/art/portraits unless --out names a trial dir)
  <venv>/bin/python art/blender/render_portraits.py <cards> ... --probe heads.json   (each card's portrait head, no render)
"""
import argparse
import json
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

SIZE = 320            # px: twice CardTile "lg" (160 CSS px)
SS = 2                # rendered at SS x SIZE, then filtered down
SAMPLES = 4           # Cycles samples per pixel: rendered at SS x SIZE and filtered down, 4 give 16 per still pixel,
                      # no visible change from the sheets' 12 (mean 1.4/255 on the Fusilier) at half the render time
OUTER_PX = 6.0        # outer outline at SIZE
HULL_PX = 3.0         # interior (hull) lines at SIZE
DST = os.path.join(HERE, "..", "..", "public", "art", "portraits")

# Joints tried for the head when the card has no head-kit head, people first: a rider over its mount, a crew member
# over its machine (the damage bundle's order, `probe.HEAD_NAMES`, leads with the mount's head instead).
HEADS = ("head", "khead", "chief_head", "c_head", "p_head", "crew_head", "cmdr", "pilot", "driver", "peek", "archer0",
         "g0", "m_head", "nh", "hhead", "bhead", "nbh", "eyes")
# -- the card's identifier, not only its face (REVIEW job 10, S2, 2026-12-23) ------------------------------------------
# Head and shoulders made an age's deck read as one face: its troops share the army's coat and hat, and the weapon and
# the silhouette that told them apart on the old whole-unit crops were cut away. Every still now shows what makes it
# this card, in one of three frames:
#   "card"   a person: a bust from the hat to the waist, the weapon or prop across the frame, the face large;
#   "mount"  a rider: the rider's bust with the mount's head and neck;
#   "whole"  a machine, a crew at its gun, a vehicle, a flyer, a beast: the whole unit.
# Each keeps its subject inside the middle of the width, because the battle tray shows the still as a 52 x 72 CSS px
# card with `object-fit: cover` (at 844 x 390; 50 x 69 at 800 x 360, 31 x 43 at 667 x 375), which cuts its sides to the
# middle 79%; and each keeps the face under the top fifth, where the cost and class badges sit on the card's corners.
HAT_AT = 0.04          # a bust's hat top, as a share of the frame under its top edge
WAIST_AT = 0.97        # a bust's waist (a rider's seat, or the mount's head when that is lower)
CORE_W = 0.74          # the body (head, chest, arms, a mount's head) at most this wide: inside the tray's middle 79%
PROP_W = 0.96          # a weapon or prop may widen the frame until it fits this share,
PROP_GROW = 1.15       # by at most this much,
FACE_MIN = 0.20        # and never so far that the skull drops under this share of the frame's height
WHOLE_W = 0.78         # a whole unit: its box inside these shares of the frame,
WHOLE_H = 0.78
WHOLE_MID = 0.58       # centred this far down (between the badges' band and the foot)
# Head joints of a crew inside its machine, and a machine's own sensor eyes: these cards frame the whole unit.
WHOLE_HEADS = ("c_head", "p_head", "crew_head", "cmdr", "pilot", "driver", "peek", "archer0", "g0", "eyes")
# Cards whose person is not the subject, so the whole unit is framed: a crew at its gun or mortar (the Bronze Cannon,
# Coehorn Crew, Mortar Team, Trench Mortar, Scorpion), a rider whose vehicle is the card (the War Chariot, Dispatch
# Rider, Hover Bike), a flyer (the Balloon Admiral), a beast that carries riders (the Mammoth Matriarch, War Elephant),
# and the machines whose crew is a face at a window or hidden in the idle pose (the Armoured Train, Mothership, Rocket
# Cart, Dive Bomber, Sky Fortress, Land Dreadnought). (The Legion's sheet is one legionary, the game draws four: whole,
# he stood small in his frame; as a bust his scutum and crest tell him from the Hoplite.)
WHOLE_CARDS = {"bronze_cannon", "coehorn_crew", "mortar_team", "trench_mortar", "scorpion", "war_chariot",
               "dispatch_rider", "hover_bike", "balloon_admiral", "mammoth_matriarch", "war_elephant",
               "armoured_train", "mothership", "rocket_cart", "dive_bomber", "sky_fortress", "land_dreadnought"}
# A rider's mount: its head joint (the mount's head and neck share the rider's frame).
MOUNT = {"hussar": "hhead", "grand_marshal": "hhead", "cuirassier": "hhead", "dragoon": "hhead",
         "destrier_knight": "hhead", "amazon_rider": "hhead", "elk_chieftain": "head", "ursa_paladin": "bhead"}
# A person's waist: the first of these above the head; its arms: joints below it named like an arm.
WAIST_JOINTS = ("torso", "ktorso", "chief", "hips", "pelvis", "waist")
ARM_WORDS = ("arm", "fore", "hand", "elbow", "wrist", "fist", "shoulder", "sleeve", "cuff", "glove", "finger", "thumb")
LEG_WORDS = ("thigh", "shin", "leg", "foot", "knee", "boot", "hip")

# -- recording what the build makes (patched in before any unit module is imported) ----------------------------------
KIT = []      # (joint, centre, radii) of each head-kit head of the rig being built
FACE_AT = {}  # head-kit joint -> its face centre (between the eyes, at eye height), character space at rest
EYES_AT = {}  # head-kit joint -> (cx, cz, eye_dy, eye_r): the eyeballs' extents, for the card window
HULLS = {}    # hull mesh name -> (source mesh, thickness in lu)


def _patch():
    from ageborn_art import heads as H
    from ageborn_art import rig as R

    frames = []
    init = H.Frame.__init__

    def frame_init(self, *a, **kw):
        init(self, *a, **kw)
        frames.append(self)

    H.Frame.__init__ = frame_init
    head = H.head

    def rec_head(rig, s, **kw):
        n = len(frames)
        face = head(rig, s, **kw)
        for f in frames[n:]:
            KIT.append((kw.get("joint", "head"), tuple(f.c), tuple(f.r)))
            ey = sum(f.eye_dy) / len(f.eye_dy) if f.eye_dy else 0.0
            FACE_AT.setdefault(kw.get("joint", "head"), (f.cx, ey, f.cz))
            EYES_AT.setdefault(kw.get("joint", "head"), (f.cx, f.cz, tuple(f.eye_dy), tuple(f.eye_r)))
        return face

    H.head = rec_head
    from ageborn_art import rigs_bronze as RB
    face_kit = RB.face_kit

    def rec_face_kit(rig, cx=12.0, cz=50.0, *a, **kw):
        # the Bronze face kit (B.face_kit, its own head ball): its eye line is the lint's face too
        dy = kw.get("eye_dy", (-4.6, 4.4))
        FACE_AT.setdefault(kw.get("head", "head"), (cx, sum(dy) / len(dy), cz))
        EYES_AT.setdefault(kw.get("head", "head"), (cx, cz, tuple(dy), tuple(kw.get("eye_r", (3.4, 3.2, 4.2)))))
        return face_kit(rig, cx, cz, *a, **kw)

    RB.face_kit = rec_face_kit
    hull = R.hull_mesh

    def rec_hull(src, thickness, name):
        me = hull(src, thickness, name)
        HULLS[me.name] = (src, thickness)
        return me

    R.hull_mesh = rec_hull
    # damage spots and level-mark spots are empties that render no pixel, and the side-view ray that places one was
    # cast for the battle yaw: a still turned to the camera skips them (the Friar's sleeve spot missed its arm)
    R.Rig.damage_spot_at = lambda self, *a, **k: None
    R.Rig.mark_spot_at = lambda self, *a, **k: None
    # a still needs the first idle frame only: no aimed attack variants (each solves its aim pose by pose)
    from ageborn_art import aimed
    aimed.variants = lambda *a, **k: []
    return hull


# -- geometry on screen (lu from the feet: x right, y up; the sprite camera's 16 degree elevation) --------------------
def _screen(points):
    from ageborn_art import config as C
    e = math.radians(C.CAMERA_ELEVATION_DEG)
    se, ce = math.sin(e), math.cos(e)
    return [(p[0], p[1] * se + p[2] * ce) for p in points]


def _box(pts):
    if not pts:
        return None
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]


def _subtree(rig, joint):
    out = []
    for name in rig.joints:
        j = name
        while j is not None:
            if j == joint:
                out.append(name)
                break
            j = rig.parent_of[j]
    return out


def joint_box(rig, joint, own=False):
    """The screen box of the visible parts on `joint` and the joints under it (`own`: on `joint` alone)."""
    js = {joint} if own else set(_subtree(rig, joint))
    pts = []
    for p in rig.parts:
        o = p["obj"]
        if p["joint"] not in js or o.hide_render:
            continue
        M = o.matrix_world
        pts += [tuple(M @ v.co) for v in o.data.vertices]
    return _box(_screen(pts))


def skull_box(rig, joint, c, r):
    """The screen box of a head-kit skull (its frame's ellipsoid) as posed."""
    from mathutils import Vector
    J = rig.joints[joint].matrix_world
    rest = rig.rest[joint]
    pts = []
    for i in range(12):
        for k in range(1, 6):
            a, b = 2 * math.pi * i / 12, math.pi * k / 6
            d = (math.cos(a) * math.sin(b), math.sin(a) * math.sin(b), math.cos(b))
            pts.append(tuple(J @ (Vector(tuple(c[n] + r[n] * d[n] for n in range(3))) - rest)))
    pts += [tuple(J @ (Vector((c[0], c[1], c[2] + s * r[2])) - rest)) for s in (-1, 1)]
    return _box(_screen(pts))


# A team flag, pennant or antenna on its pole is free to leave a whole unit's frame at the top (under the cost and
# class badges): the box that frames a machine leaves them out (the Walker Mech's pennant made the mech small).
FLAG_WORDS = ("flag", "banner", "pennant", "pennon", "pole", "mast", "antenna", "aerial", "standard")


def whole_box(rig, flags=True):
    """The screen box of every visible part (`flags=False`: leaving out the parts on flag, pennant and antenna
    joints)."""
    return _box(_screen([tuple(p["obj"].matrix_world @ v.co) for p in rig.parts if not p["obj"].hide_render
                         and (flags or not _has(p["joint"], FLAG_WORDS)) for v in p["obj"].data.vertices]))


def pick_head(rig, slug):
    """(joint, skull box, head box, kind) of the card's person or face: a head-kit head first, in the order of `HEADS`
    (a rider over its mount, a crew member over its machine), else the first of `HEADS` with visible parts (a helmet,
    a beast's head, a machine's eyes), else the damage bundle's head."""
    base = slug.split("@")[0]
    with_parts = {p["joint"] for p in rig.parts if not p["obj"].hide_render}
    kit = [k for k in KIT if k[0] in with_parts]       # a head hidden in the idle pose is not the portrait's
    for name in HEADS:
        hit = [k for k in kit if k[0] == name]
        if hit:
            j, c, r = hit[0]
            return j, skull_box(rig, j, c, r), joint_box(rig, j), "kit"
    if kit:
        j, c, r = kit[0]
        return j, skull_box(rig, j, c, r), joint_box(rig, j), "kit"
    for name in HEADS:
        if name in rig.joints and any(j in with_parts for j in _subtree(rig, name)):
            return (name,) + _joint_head(rig, name)
    from ageborn_art import probe
    spec = probe.resolve_body(rig, base)["head"]
    j = spec[1][0] if spec[0] == "joints" else spec[1]
    b = joint_box(rig, j)
    return j, b, b, "probe"


def _joint_head(rig, joint):
    """(skull, box, kind) of a head that is not the head kit's (a helmet, a beast, a machine): its joint's subtree,
    or its own parts when a long appendage (a trunk) makes the subtree half again taller or wider."""
    sub = joint_box(rig, joint)
    own = joint_box(rig, joint, own=True)
    if own and sub:
        oh, ow = own[3] - own[1], own[2] - own[0]
        sh, sw = sub[3] - sub[1], sub[2] - sub[0]
        if sh > 1.5 * max(oh, 1e-6) or sw > 1.5 * max(ow, 1e-6):
            return own, sub, "joint-own"
    return sub, sub, "joint"


def _origin(rig, joint):
    """A joint's posed origin on screen."""
    return _screen([tuple(rig.joints[joint].matrix_world.translation)])[0]


def _pts(rig, joints):
    """The screen points of the visible parts on `joints`."""
    js = set(joints)
    pts = []
    for p in rig.parts:
        o = p["obj"]
        if p["joint"] in js and not o.hide_render:
            M = o.matrix_world
            pts += [tuple(M @ v.co) for v in o.data.vertices]
    return _screen(pts)


def _has(name, words):
    return any(w in name for w in words)


def _union(*boxes):
    bs = [b for b in boxes if b]
    if not bs:
        return None
    return [min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)]


def person(rig, head):
    """The person whose head is `head`: (waist joint, trunk joints, limb joints, prop joints), or None when no waist
    joint stands above it or no arm hangs from the joints between (a beast's head, a machine's face). The trunk is the
    head with its hat and hair and the joints down to the waist; the limbs are the arm chains (whose parts may hold a
    pike or a shield); the props are everything else they hold or carry (a weapon in the hand, a gun or a quiver on the
    chest), legs left out."""
    chain, j = [], rig.parent_of.get(head)
    while j is not None and j not in ("root", "body", "all"):
        chain.append(j)
        if j in WAIST_JOINTS:
            break
        j = rig.parent_of.get(j)
    if not chain or chain[-1] not in WAIST_JOINTS:
        return None
    trunk = set(_subtree(rig, head)) | set(chain)
    limbs, props = set(), set()
    for j in chain:
        for k in [n for n in rig.joints if rig.parent_of.get(n) == j and n not in trunk]:
            if _has(k, LEG_WORDS):
                continue
            for n in _subtree(rig, k):
                (limbs if _has(n, ARM_WORDS) else props).add(n)
    if not limbs:
        return None
    return chain[-1], trunk, limbs, props


def card_frame(rig, skull, hat, who, mount=None):
    """(left, top, size) of a bust: the hat's top at HAT_AT and the waist (or a lower mount's head) at WAIST_AT, the body
    (and a mount's head) inside CORE_W of the width. A weapon or prop widens the frame until it fits PROP_W, by at most
    PROP_GROW and never so far that the skull drops under FACE_MIN of the frame, and draws the frame its way as far as
    the head and the waist stay inside and the body inside CORE_W."""
    waist, trunk, limbs, props = who
    wy = _origin(rig, waist)[1]
    s_h = skull[3] - skull[1]
    # the body: the trunk's parts and where the shoulders, elbows and hands are (not the parts on them: a pike or a
    # shield in the hand is a prop)
    core = _box([p for p in _pts(rig, trunk) if p[1] >= wy - 2.0] + [_origin(rig, j) for j in limbs])
    m = joint_box(rig, mount) if mount else None
    if m:
        core = _union(core, m)
        wy = min(wy, m[1])
    top_y = max(hat[3], core[3])
    F = max((top_y - wy) / (WAIST_AT - HAT_AT), (core[2] - core[0]) / CORE_W)
    allp = _box(_pts(rig, props | limbs))
    u = _union(core, allp) if allp else core
    need = max((u[2] - u[0]) / PROP_W, (u[3] - u[1]) / PROP_W)
    if need > F:
        F = max(F, min(need, PROP_GROW * F, s_h / FACE_MIN))
    # the top edge: the head just in (HAT_AT) at the highest, the waist just in (WAIST_AT) at the lowest; within that,
    # as high as the props reach (a pike's head, a banner)
    t_lo, t_hi = top_y + HAT_AT * F, wy + WAIST_AT * F
    top = min(max(u[3] + HAT_AT * F, t_lo), t_hi)
    # the left edge: the body inside CORE_W; within that, centred on the body and its props
    l_lo, l_hi = core[2] - (1 + CORE_W) / 2 * F, core[0] - (1 - CORE_W) / 2 * F
    left = min(max((u[0] + u[2]) / 2 - F / 2, l_lo), l_hi)
    if os.environ.get("PORTRAIT_DEBUG"):
        r = lambda b: [round(v, 1) for v in b] if b else None   # noqa: E731
        print(f"  frame: waist {waist} y {wy:.1f} skull {r(skull)} hat {r(hat)} core {r(core)} props {r(allp)} "
              f"base {max((top_y - wy) / (WAIST_AT - HAT_AT), (core[2] - core[0]) / CORE_W):.1f} need {need:.1f} "
              f"F {F:.1f} limbs {sorted(limbs)[:10]} props {sorted(props)[:12]}", flush=True)
    return left, top, F


def whole_frame(box):
    """(left, top, size) of a whole unit: its box inside WHOLE_W x WHOLE_H, centred across and WHOLE_MID down."""
    x0, y0, x1, y1 = box
    F = max((x1 - x0) / WHOLE_W, (y1 - y0) / WHOLE_H)
    return (x0 + x1) / 2 - F / 2, (y0 + y1) / 2 + WHOLE_MID * F, F


def frame_card(rig, slug):
    """(label, kind, left, top, size) of the card's still: "card" (a person's bust), "mount" (a rider's bust with the
    mount's head) or "whole" (the unit), by the tables above and the rig: a head without arms beside it is a beast's or
    a machine's, and its card frames the whole unit."""
    base = slug.split("@")[0]
    joint, skull, hat, _ = pick_head(rig, slug)
    if base in WHOLE_CARDS or joint in WHOLE_HEADS or skull is None or hat is None:
        return ("whole", "whole") + whole_frame(whole_box(rig, flags=False) or whole_box(rig))
    who = person(rig, joint)
    if who is None:
        return (joint, "whole") + whole_frame(whole_box(rig, flags=False) or whole_box(rig))
    mount = MOUNT.get(base)
    if mount not in rig.joints:
        mount = None
    left, top, F = card_frame(rig, skull, hat, who, mount)
    return (f"{joint}+{mount}" if mount else joint), ("mount" if mount else "card"), left, top, F


# -- the still's pose: the face to the camera (item 55 audit 2, art-2, 2026-12) ---------------------------------------
# The stills reused the battle sheets' pose: the biped yaw of -10 degrees (closer to profile, so facing reads at 56 px)
# and idle frame 0, which showed the Friar's crown as he read his book, the Tragic Chorus's bun and the Rifleman and
# Boulder Hurler in hard profile with the face at the frame's edge. A card face exists to show a character, so a
# person's or a rider's still now turns toward the camera and lifts its head; a whole unit (a machine, a crew at its
# gun, a beast) keeps its battle yaw, where its silhouette reads.
PORTRAIT_YAW_DEG = 25.0   # a person turned this much further toward the camera than its battle yaw (a module may set
                          # its own PORTRAIT_YAW_DEG)
HEAD_TURN_DEG = 12.0      # the head turned this much more toward the camera on top of the body
HEAD_LIFT_DEG = 3.0       # and lifted this much over level: a head bowed in the idle comes up to look out
# A unit module may also give:
#   PORTRAIT_HEAD = {...}        overrides of its HEAD_TYPE for the still (the Friar's shut happy eyes open)
#   still_pose(pose, head) -> pose   its own still pose on top of the above (the prop raised near the face)
# The rig lint (`lint_card`): a still fails when its head's forward vector is more than LINT_DEG from the vector to the
# camera, or its face centre falls outside the middle LINT_MID of the frame, either way. Whole units have no face to
# show and are not linted.
LINT_DEG = 55.0
LINT_MID = 0.60
# The card tile shows the still through a 3:4 frame (cardTile.css, object-fit cover at 50% 32%): the middle 75% of its
# width. Both eyes, to their outer edges, must fall inside that window by CARD_EYE_MARGIN.
CARD_WINDOW = 0.75
CARD_EYE_MARGIN = 0.04


def _build_posed(mod, yaw):
    """Build `mod` at `yaw` and apply its first idle frame: (rig, pose)."""
    from ageborn_art import config as C
    from ageborn_art import look, render, retime, scene
    from ageborn_art.rig import Rig
    look.begin(mod)
    C.OUTLINE_LU = 1.2
    scene.reset()
    KIT.clear()
    FACE_AT.clear()
    EYES_AT.clear()
    HULLS.clear()
    rig = Rig(mod.SLUG, yaw=yaw)
    mod.build(rig)
    look.after_build(rig)
    clips = {c.name: c for c in retime.retime(mod, [c for c in mod.clips() if c.name == "idle"])}
    pose = render.clip_poses(rig, clips["idle"])[0]
    rig.apply(pose)
    render._update()
    return rig, pose


def pose_card(slug, battle=False):
    """(module, rig, pose, "still" | "battle") of the card's still, posed: a person or a rider turned to the camera
    (PORTRAIT_YAW_DEG, the head turned and lifted, the module's PORTRAIT_HEAD and still_pose); a whole unit, or any card
    with `battle`, in the battle sheets' pose (the stills as they were made before)."""
    from ageborn_art import config as C
    from ageborn_art import render, skins
    mod = skins.load(slug)
    base = slug.split("@")[0]
    unit = sys.modules[f"units.{base}"]
    yaw = getattr(mod, "YAW_DEG", C.CHARACTER_YAW_V3)
    rig, pose = _build_posed(mod, yaw)
    if battle or frame_card(rig, slug)[1] == "whole":
        return mod, rig, pose, "battle"
    over = getattr(unit, "PORTRAIT_HEAD", None)
    keep = getattr(unit, "HEAD_TYPE", None)
    if over and keep is not None:
        unit.HEAD_TYPE = dict(keep, **over)
    try:
        rig, pose = _build_posed(mod, yaw - getattr(unit, "PORTRAIT_YAW_DEG", PORTRAIT_YAW_DEG))
    finally:
        if over and keep is not None:
            unit.HEAD_TYPE = keep
    head = pick_head(rig, slug)[0]
    pose = {k: dict(v) for k, v in pose.items()}
    ch = pose.setdefault(head, {})
    ch["r"] = max(ch.get("r", 0.0), 0.0) + HEAD_LIFT_DEG
    ch["rz"] = ch.get("rz", 0.0) - HEAD_TURN_DEG
    hook = getattr(unit, "still_pose", None)
    if hook is not None:
        pose = hook(pose, head)
    rig.apply(pose)
    render._update()
    return mod, rig, pose, "still"


def lint_card(rig, slug, frame):
    """The rig lint on a posed still: {ok, angle (degrees from the camera), face [x, y] (shares of the frame from its
    left and top edges), eyes [x, x] (the same shares, checked against the card window), hidden (the part in front
    of the face, if any)}; {ok: True, skip: "whole"} for a whole unit."""
    from mathutils import Vector

    from ageborn_art import config as C
    label, kind, left, top, F = frame
    if kind == "whole":
        return {"ok": True, "skip": "whole"}
    joint = label.split("+")[0]
    M = rig.joints[joint].matrix_world
    fwd = (M.to_3x3() @ Vector((1.0, 0.0, 0.0))).normalized()
    e = math.radians(C.CAMERA_ELEVATION_DEG)
    cam = Vector((0.0, -math.cos(e), math.sin(e)))
    angle = math.degrees(math.acos(max(-1.0, min(1.0, fwd.dot(cam)))))
    eyes = None
    if joint in FACE_AT:
        sx, sy = _screen([tuple(M @ (Vector(FACE_AT[joint]) - rig.rest[joint]))])[0]
        ex, ez, edy, (erx, ery, _erz) = EYES_AT[joint]
        pts = [(ex + dx, y + sy, ez) for y in edy for dx, sy in ((0, -ery), (0, ery), (erx, 0), (-erx, 0))]
        xs = [(p[0] - left) / F for p in _screen([tuple(M @ (Vector(q) - rig.rest[joint])) for q in pts])]
        eyes = [min(xs), max(xs)]
    else:
        sk = pick_head(rig, slug)[1]
        sx, sy = (sk[0] + sk[2]) / 2, (sk[1] + sk[3]) / 2
    fx, fy = (sx - left) / F, (top - sy) / F
    lo, hi = (1 - LINT_MID) / 2, (1 + LINT_MID) / 2
    hidden = _face_hidden(rig, joint, cam)
    wlo, whi = (1 - CARD_WINDOW) / 2 + CARD_EYE_MARGIN, (1 + CARD_WINDOW) / 2 - CARD_EYE_MARGIN
    in_window = eyes is None or all(wlo <= x <= whi for x in eyes)
    ok = angle <= LINT_DEG and lo <= fx <= hi and lo <= fy <= hi and hidden is None and in_window
    row = {"ok": ok, "angle": round(angle, 1), "face": [round(fx, 3), round(fy, 3)]}
    if eyes is not None:
        row["eyes"] = [round(min(eyes), 3), round(max(eyes), 3)]
    if hidden:
        row["hidden"] = hidden
    return row


def _face_hidden(rig, joint, cam):
    """The joint of the first part that stands between the camera and the face (both eyes and the point between them
    are tried; the face is hidden when two of the three are), or None. A head without the head kit is not tried."""
    import bpy
    from mathutils import Vector
    if joint not in FACE_AT:
        return None
    head = set(_subtree(rig, joint))
    owner = {}
    for p in rig.parts:
        for o in (p["obj"], p["hull"]):
            if o is not None:
                owner[o.name] = (p["joint"], o is p["hull"])
    M = rig.joints[joint].matrix_world
    cx, ey, cz = FACE_AT[joint]
    dg = bpy.context.evaluated_depsgraph_get()
    scn = bpy.context.scene
    blocked = []
    for dy in (-4.0, 0.0, 4.0):
        o = M @ (Vector((cx, ey + dy, cz)) - rig.rest[joint])
        for _ in range(40):
            hit, loc, _n, _i, obj, _m = scn.ray_cast(dg, o, cam, distance=400.0)
            if not hit:
                break
            j, is_hull = owner.get(obj.name, (None, False))
            if j is not None and not is_hull and not obj.hide_render and j not in head:
                blocked.append(j)
                break
            o = loc + cam * 0.05
    return blocked[0] if len(blocked) >= 2 else None


# -- one card ---------------------------------------------------------------------------------------------------------
def render_card(slug, out_dir, hull_fn, log=print, battle=False):
    import numpy as np

    from ageborn_art import config as C
    from ageborn_art import look, pipeline, render, scene

    t0 = time.time()
    C.SAMPLES = SAMPLES
    C.FILTER_WIDTH = 1.0
    mod, rig, pose, posed = pose_card(slug, battle)
    t1 = time.time()
    joint, kind, left, top, F = frame_card(rig, slug)
    lint = lint_card(rig, slug, (joint, kind, left, top, F))
    p = SIZE / F                          # px per lu at SIZE
    # interior lines for this size: every hull rebuilt thinner (HULL_PX at SIZE for the default 1.2 lu hull), never
    # thicker than the sheet's own: a whole machine at under 2.5 px/lu (the Armoured Train at 0.85) got hulls of 3.5 lu
    # that stood out of its rails and chimney as dark smudges
    k = min(1.0, HULL_PX / (1.2 * p))
    for part in rig.parts:
        h = part["hull"]
        if h is None or h.data.name not in HULLS:
            continue
        src, t = HULLS[h.data.name]
        old = h.data
        new = hull_fn(src, t * k, old.name + ".p")
        for m in old.materials:
            new.materials.append(m)
        h.data = new
    C.set_render_scale(p * SS / C.PX_PER_LU_1X)
    W = SIZE * SS
    scene.camera(W, W, (-left * p * SS, top * p * SS))
    tmp = os.path.join(out_dir, "_raw", slug)
    os.makedirs(tmp, exist_ok=True)
    t2 = time.time()
    raw = render.render_frame(rig, pose, os.path.join(tmp, "idle_00.png"), getattr(mod, "TEAM", True), None)
    t3 = time.time()
    spec = pipeline.default_outline(mod)
    if spec is not None and not hasattr(mod, "OUTER_OUTLINE"):
        spec = C.UNIT_OUTLINE_V3
    spec = look.outline_spec(spec)
    if spec is not None:
        w1 = spec[0]
        inner = spec[3] if len(spec) > 3 else C.OUTER_OUTLINE_INNER_PX_1X
        px = OUTER_PX * SS / C.RENDER_SCALE
        spec = (px, spec[1], spec[2], inner * px / w1) + tuple(spec[4:])
    C.OUTLINE_LU = 1.2 * k                # the 2D outline's colour seed sits just inside the thinner hull line
    base, team = pipeline.finish_frame(*raw, spec)
    C.OUTLINE_LU = 1.2
    base = _down(base, SIZE)
    team = _down(team, SIZE) if team is not None else np.zeros_like(base)
    os.makedirs(out_dir, exist_ok=True)
    nb = _webp(base, os.path.join(out_dir, f"{slug}.webp"))
    nt = _webp(team, os.path.join(out_dir, f"{slug}_team.webp"), team=True)
    a = base[..., 3] > 0.5
    ta = team[..., 3] > 0.5
    row = {"slug": slug, "head": joint, "kind": kind, "pxPerLu": round(p, 2), "frameLu": round(F, 1),
           "pose": posed, "lint": lint, "bytes": nb, "teamBytes": nt, "fill": round(float(a.mean()), 3),
           "teamShare": round(float((ta & a).sum()) / max(1, int(a.sum())), 3),
           "seconds": round(time.time() - t0, 1), "buildSeconds": round(t1 - t0, 1),
           "hullSeconds": round(t2 - t1, 1), "renderSeconds": round(t3 - t2, 1)}
    log(json.dumps(row))
    return row


def _down(arr, size):
    """Premultiplied Lanczos down to size x size (straight alpha in and out)."""
    import numpy as np
    from PIL import Image
    pm = arr.astype(np.float32).copy()
    pm[..., :3] *= pm[..., 3:4]
    ch = [np.asarray(Image.fromarray(pm[..., i]).resize((size, size), Image.LANCZOS)) for i in range(4)]
    out = np.clip(np.stack(ch, -1), 0, 1)
    al = out[..., 3:4]
    out[..., :3] = np.where(al > 1e-4, out[..., :3] / np.maximum(al, 1e-4), 0)
    return np.clip(out, 0, 1)


# WebP quality: q80 is indistinguishable from q88 at twice the card size and costs 14% fewer bytes; the grey team
# layer only carries shading under a tint (the Q5 trial: 17 cards 358 KB as palette PNGs, 377 KB at these settings)
QUALITY = {"base": 80, "team": 70}


def _webp(arr, path, team=False):
    import numpy as np
    from PIL import Image
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    im.save(path, "WEBP", quality=QUALITY["team" if team else "base"], method=6)
    return os.path.getsize(path)


def cards(names):
    """Slugs and `slug@skin`s for the arguments (an age or `all` lists every unit of it and its skins)."""
    import render_all as RA
    from ageborn_art import skins
    out = []
    for n in names:
        units = RA.ALL_UNITS if n == "all" else RA.AGE_OF.get(n)
        if units is None:
            out.append(n)
            continue
        for u in units:
            out += [u] + [f"{u}@{k}" for k in skins.skin_ids(skins.load(u))]
    return out


def probe_card(slug):
    """The card's portrait head at idle frame 0, without rendering: {slug, head, kind, centre, skull, box} in screen lu
    from the feet (the zoom and deck boards centre a rider or a crew member on it, not on the damage bundle's head
    point, which is the mount's)."""
    mod, rig, pose, posed = pose_card(slug)
    joint, skull, box, _ = pick_head(rig, slug)
    label, kind, left, top, F = frame_card(rig, slug)
    r1 = lambda v: round(float(v), 1)   # noqa: E731
    skull = skull or [left, top - F, left + F, top]       # no head showing (a drone): its still's frame
    box = box or skull
    return {"slug": slug, "head": joint, "frame": label, "kind": kind,
            "centre": [r1((skull[0] + skull[2]) / 2), r1((skull[1] + skull[3]) / 2)],
            "skull": [r1(v) for v in skull], "box": [r1(v) for v in box], "still": [r1(left), r1(top), r1(F)]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cards", nargs="+")
    ap.add_argument("--probe", default=None, help="write each card's portrait head (no render) to this JSON file")
    ap.add_argument("--out", default=None, help="write here instead of public/art/portraits (a trial)")
    ap.add_argument("--report", default=None, help="append one JSON row per card to this file")
    ap.add_argument("--lint", default=None, help="run the rig lint on each card (no render), JSON lines to this file")
    ap.add_argument("--battle-pose", action="store_true",
                    help="pose every card as the battle sheets do (the stills made before the still pose)")
    ap.add_argument("--quality", type=int, default=None)
    ap.add_argument("--team-quality", type=int, default=None)
    args = ap.parse_args()
    if args.quality:
        QUALITY["base"] = args.quality
    if args.team_quality:
        QUALITY["team"] = args.team_quality
    hull_fn = _patch()
    if args.probe:
        got = {}
        for slug in cards(args.cards):
            try:
                got[slug] = probe_card(slug)
                print(json.dumps(got[slug]), flush=True)
            except Exception as e:   # noqa: BLE001
                print(f"FAILED {slug}: {e}", flush=True)
        with open(args.probe, "w") as fh:
            json.dump(got, fh, indent=1)
        return
    if args.lint:
        bad = []
        with open(args.lint, "w") as fh:
            for slug in cards(args.cards):
                try:
                    mod, rig, pose, posed = pose_card(slug, args.battle_pose)
                    frame = frame_card(rig, slug)
                    row = dict(slug=slug, kind=frame[1], pose=posed, **lint_card(rig, slug, frame))
                except Exception as e:   # noqa: BLE001
                    row = {"slug": slug, "ok": False, "error": str(e)}
                fh.write(json.dumps(row) + "\n")
                fh.flush()
                print(json.dumps(row), flush=True)
                if not row["ok"]:
                    bad.append(slug)
        print(f"lint: {len(bad)} failing: {' '.join(bad)}", flush=True)
        return
    out = os.path.abspath(args.out or DST)
    rows, failed = [], []
    for slug in cards(args.cards):
        try:
            rows.append(render_card(slug, out, hull_fn, battle=args.battle_pose))
        except Exception as e:   # one card's failure must not stop the batch
            import traceback
            traceback.print_exc()
            failed.append(slug)
            print(f"FAILED {slug}: {e}", flush=True)
        if args.report and rows:
            with open(args.report, "a") as fh:
                fh.write(json.dumps(rows[-1]) + "\n")
    import shutil
    shutil.rmtree(os.path.join(out, "_raw"), ignore_errors=True)
    print(f"done: {len(rows)} portraits, {sum(r['bytes'] + r['teamBytes'] for r in rows) / 1024:.0f} KB"
          + (f"; FAILED {failed}" if failed else ""), flush=True)
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
