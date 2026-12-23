"""Card portrait stills (Q5, audit finding T-R1, 2026-12): a dedicated render of each card's first idle frame,
framed head and shoulders on the card's own head, as RGBA WebP.

Writes `public/art/portraits/<slug>.webp` (the base) and `<slug>_team.webp` (the grey team layer the game tints in
the side's colour, `src/visuals/adapters/atlasPortrait.ts`), 320 x 320 px: twice the largest card art the game draws
(CardTile "lg", 160 CSS px). The sprite sheets, clips and damage bundles are not touched.

The frame, the same rule on every card:
- the head is the card's person: a rider over its mount, a crew member over the machine, a beast's own head;
- a head-kit head (`heads.head`) is drawn at 9 px/lu, its skull's top 12% under the frame's top edge and its skull
  centre 45% from the left (room on the side the card faces); headwear may rise to 3% under the top edge and no
  higher, a brim stops 2% inside the sides, and the chin stays above 80% (the shoulders show), the frame widening
  (a smaller head) only as far as that needs;
- any other head (a helmet with a visor, a beast, a machine's face) is framed the same way on its joint's subtree
  (a snout or a jaw stays inside), or, when a long appendage makes that half again taller or wider than the head's own
  parts (a trunk), on the own parts, the appendage free to leave the frame at a side or the bottom;
- a mount and its rider are one subject where the rider's face alone does not carry the card (`BUST`: a beast that
  carries riders, a horseman whose sabre crosses his face in the idle pose): the mount's own head and every rider's
  head (hat and hair included) share one frame, centred with 5% margins, a trunk, a blade or a banner free to leave it;
- the whole unit, centred with 5% margins, where no face carries the card: a machine whose only face is a pair of
  sensor eyes (the `eyes` joint), a machine whose crew is a face at a window or hidden in the idle pose (`OWN`
  "whole"), and a card with no head showing in its idle pose.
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
PX_PER_LU = 9.0       # a head-kit head's density
TOP = 0.12            # the skull's top, as a share of the frame under its top edge
HAT = 0.03            # the highest headwear may reach
SIDE = 0.02           # a brim's margin at the sides
CHIN = 0.80           # the chin no lower than this
LEAD = 0.45           # the skull's centre, from the left
MAX_ZOOM_OUT = 3.2    # the frame grows at most this much (a giant's head) before it is cut
OUTER_PX = 6.0        # outer outline at SIZE
HULL_PX = 3.0         # interior (hull) lines at SIZE
DST = os.path.join(HERE, "..", "..", "public", "art", "portraits")

# Joints tried for the head when the card has no head-kit head, people first: a rider over its mount, a crew member
# over its machine (the damage bundle's order, `probe.HEAD_NAMES`, leads with the mount's head instead).
HEADS = ("head", "khead", "chief_head", "c_head", "p_head", "crew_head", "cmdr", "pilot", "driver", "peek", "archer0",
         "g0", "m_head", "nh", "hhead", "bhead", "nbh", "eyes")
# A machine whose only face is a pair of sensor eyes frames the whole machine: framed head and shoulders on its eyes it
# read as two lights on a white blob (the Crab Mech, Drone Carrier, Particle Cannon, Walker Mech).
WHOLE_JOINTS = ("eyes",)
# Cards framed by another rule than the order above gives. "whole": a machine whose crew does not carry the card frames
# the whole machine: a face at a window (the Armoured Train's driver read as a porthole; the Mothership's pilot dome as
# a glass blob), a face hidden in the idle pose (the Scorpion's loader behind the bolt, the Rocket Cart's gunner behind
# his linstock, the Dive Bomber's and Sky Fortress's pilots down in the cockpit) or seen from behind in a hull far
# bigger than he is (the Land Dreadnought's gunner).
OWN = {"armoured_train": "whole", "mothership": "whole", "scorpion": "whole", "rocket_cart": "whole",
       "dive_bomber": "whole", "sky_fortress": "whole", "land_dreadnought": "whole"}
# A mount and its riders as one subject: the mount's own head (this joint's own parts: dome, ears, tusks, a horse's
# skull) and every rider's head (a visible head-kit head or `*_head` joint, with its subtree: hat and hair) share the
# frame. A beast card with riders (the Matriarch's cave kids, the War Elephant's mahout): the beast's head alone, framed
# head and shoulders at about 3 px/lu, read as a heap of trunk, tusk and knees, and a rider's head alone dropped the
# beast. A horseman whose sabre stands across his face in the idle pose (the Hussar, Grand Marshal, Cuirassier): framed
# on his own head the blade cut the face in two; with the horse's head in the frame the salute reads.
BUST = {"mammoth_matriarch": "head", "war_elephant": "head", "hussar": "hhead", "grand_marshal": "hhead",
        "cuirassier": "hhead"}

# -- recording what the build makes (patched in before any unit module is imported) ----------------------------------
KIT = []      # (joint, centre, radii) of each head-kit head of the rig being built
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
        return face

    H.head = rec_head
    hull = R.hull_mesh

    def rec_hull(src, thickness, name):
        me = hull(src, thickness, name)
        HULLS[me.name] = (src, thickness)
        return me

    R.hull_mesh = rec_hull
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


def whole_box(rig):
    """The screen box of every visible part."""
    return _box(_screen([tuple(p["obj"].matrix_world @ v.co) for p in rig.parts if not p["obj"].hide_render
                         for v in p["obj"].data.vertices]))


def bust_box(rig, joint, with_parts):
    """(box, rider joints): the screen box of a mount's own head (`joint`'s own parts) and its riders' heads (every
    visible head-kit head and `*_head` joint outside the mount's head, each with its subtree)."""
    mount = set(_subtree(rig, joint))
    names = [k[0] for k in KIT] + [n for n in rig.joints if n.endswith("_head")]
    riders = [n for n in dict.fromkeys(names) if n in rig.joints and n not in mount
              and any(j in with_parts for j in _subtree(rig, n))]
    boxes = [b for b in [joint_box(rig, joint, own=True)] + [joint_box(rig, n) for n in riders] if b]
    if not boxes:
        return None, riders
    return [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes),
            max(b[3] for b in boxes)], riders


def pick_head(rig, slug):
    """(joint, skull box, head box, kind) of the card's portrait head."""
    base = slug.split("@")[0]
    with_parts = {p["joint"] for p in rig.parts if not p["obj"].hide_render}
    want = OWN.get(slug) or OWN.get(base)
    kit = [k for k in KIT if k[0] in with_parts]       # a head hidden in the idle pose is not the portrait's
    if want == "whole":
        b = whole_box(rig)
        return "whole", b, b, "whole"
    bust = BUST.get(slug) or BUST.get(base)
    if bust:
        b, riders = bust_box(rig, bust, with_parts)
        return "+".join([bust] + riders), b, b, "bust"
    if want:
        hit = [k for k in kit if k[0] == want]
        if hit:
            j, c, r = hit[0]
            return j, skull_box(rig, j, c, r), joint_box(rig, j), "kit"
        return (want,) + _joint_head(rig, want)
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
            if name in WHOLE_JOINTS:
                b = whole_box(rig)
                return "whole", b, b, "whole"
            return (name,) + _joint_head(rig, name)
    from ageborn_art import probe
    spec = probe.resolve_body(rig, base)["head"]
    j = spec[1][0] if spec[0] == "joints" else spec[1]
    b = joint_box(rig, j)
    return j, b, b, "probe"


def _joint_head(rig, joint):
    """(skull, box, kind) of a head that is not the head kit's (a helmet, a beast, a machine): the whole head (its
    joint's subtree: a wolf's snout, a dragon's jaw) is the skull and stays inside the frame, unless a long appendage
    makes it half again taller or wider than the head's own parts (a mammoth's or an elephant's trunk): then the own
    parts are the skull and the appendage may leave the frame at a side or the bottom ("joint-own")."""
    sub = joint_box(rig, joint)
    own = joint_box(rig, joint, own=True)
    if own and sub:
        oh, ow = own[3] - own[1], own[2] - own[0]
        sh, sw = sub[3] - sub[1], sub[2] - sub[0]
        if sh > 1.5 * max(oh, 1e-6) or sw > 1.5 * max(ow, 1e-6):
            return own, sub, "joint-own"
    return sub, sub, "joint"


def frame_whole(box):
    """(left, top, size) framing a whole machine: centred, 5% margins."""
    x0, y0, x1, y1 = box
    F = max(x1 - x0, y1 - y0) / 0.90
    return (x0 + x1) / 2 - F / 2, (y0 + y1) / 2 + F / 2, F


def frame_for(skull, box, side_fit=True):
    """(left, top, size) of the portrait frame in screen lu, by the rule in the module docstring. `side_fit`: keep the
    box inside the sides (a head-kit head's brim); a beast's snout, trunk or jaw may leave the frame at the side."""
    sx0, sy0, sx1, sy1 = skull
    bx0, by0, bx1, by1 = box
    F0 = SIZE / PX_PER_LU
    F = F0
    cx = (sx0 + sx1) / 2
    while True:
        top = max(sy1 + TOP * F, by1 + HAT * F)
        pref = cx - LEAD * F
        # a brim or a snout wider than the margins allow: slide the frame (at most 10% of its size), then widen it
        if side_fit:
            lo, hi = bx1 - (1 - SIDE) * F, bx0 - SIDE * F
            left = min(max(pref, lo), hi) if lo <= hi else pref
            fits = sy0 >= top - CHIN * F and lo <= hi and abs(left - pref) <= 0.10 * F + 1e-9
        else:
            left = pref
            fits = sy0 >= top - CHIN * F
        if fits or F >= F0 * MAX_ZOOM_OUT:
            return left, top, F
        F *= 1.02


# -- one card ---------------------------------------------------------------------------------------------------------
def render_card(slug, out_dir, hull_fn, log=print):
    import numpy as np

    from ageborn_art import config as C
    from ageborn_art import look, pipeline, render, retime, scene, sheet, skins
    from ageborn_art.rig import Rig

    t0 = time.time()
    mod = skins.load(slug)
    look.begin(mod)
    C.FILTER_WIDTH = 1.0
    C.OUTLINE_LU = 1.2
    scene.reset()
    KIT.clear()
    HULLS.clear()
    rig = Rig(mod.SLUG, yaw=getattr(mod, "YAW_DEG", C.CHARACTER_YAW_V3))
    mod.build(rig)
    look.after_build(rig)
    clips = {c.name: c for c in retime.retime(mod, mod.clips())}
    pose = render.clip_poses(rig, clips["idle"])[0]
    rig.apply(pose)
    render._update()
    joint, skull, box, kind = pick_head(rig, slug)
    if skull is None or box is None:      # no visible head in the idle pose (a drone): the whole unit
        joint, kind = "whole", "whole"
        skull = box = whole_box(rig)
    left, top, F = (frame_whole(box) if kind in ("whole", "bust")
                    else frame_for(skull, box, side_fit=(kind != "joint-own")))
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
    raw = render.render_frame(rig, pose, os.path.join(tmp, "idle_00.png"), getattr(mod, "TEAM", True), None)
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
           "bytes": nb, "teamBytes": nt, "fill": round(float(a.mean()), 3),
           "teamShare": round(float((ta & a).sum()) / max(1, int(a.sum())), 3),
           "seconds": round(time.time() - t0, 1)}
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
    from ageborn_art import config as C
    from ageborn_art import look, render, retime, scene, skins
    from ageborn_art.rig import Rig
    mod = skins.load(slug)
    look.begin(mod)
    C.OUTLINE_LU = 1.2
    scene.reset()
    KIT.clear()
    HULLS.clear()
    rig = Rig(mod.SLUG, yaw=getattr(mod, "YAW_DEG", C.CHARACTER_YAW_V3))
    mod.build(rig)
    look.after_build(rig)
    clips = {c.name: c for c in retime.retime(mod, mod.clips())}
    rig.apply(render.clip_poses(rig, clips["idle"])[0])
    render._update()
    joint, skull, box, kind = pick_head(rig, slug)
    r1 = lambda v: round(float(v), 1)   # noqa: E731
    return {"slug": slug, "head": joint, "kind": kind, "centre": [r1((skull[0] + skull[2]) / 2), r1((skull[1] + skull[3]) / 2)],
            "skull": [r1(v) for v in skull], "box": [r1(v) for v in box]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cards", nargs="+")
    ap.add_argument("--probe", default=None, help="write each card's portrait head (no render) to this JSON file")
    ap.add_argument("--out", default=None, help="write here instead of public/art/portraits (a trial)")
    ap.add_argument("--report", default=None, help="append one JSON row per card to this file")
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
    out = os.path.abspath(args.out or DST)
    rows, failed = [], []
    for slug in cards(args.cards):
        try:
            rows.append(render_card(slug, out, hull_fn))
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
