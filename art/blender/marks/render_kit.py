"""Renders an age's level-mark kit (P3 phase 1, `docs/design-history/p3-levels-you-can-see.md` 4.5) into one marks
page per age, beside the age's marks bundle:

    public/art/marks/<age>.kit.hd.png   2.46 px/lu, the HD unit sheets' density
    public/art/marks/<age>.kit.png      1.23 px/lu, downsampled from the same frames (premultiplied 2:1)
    public/art/marks/<age>.kit.hd.json  a Pixi spritesheet over the HD page: a frame per piece "<piece>@<lu>[.<seg>]"
    public/art/marks/<age>.kit.json     with its anchor, and meta.ageborn = {"v": 1, "age", "pxPerLu", "pieces":
                                         {name: {"tier", "piece", "lu", "seg"?, "len"?, "bits"?}}} (the 1x sheet's twin)

Each piece is rendered like a unit frame (`pipeline`'s scene, camera and toon materials, the detail standard's lifts,
`render.render_frame`, `pipeline.finish_frame`): the game camera's 16 degree tilt, the units' -10 degree yaw, outline
v4 round a crest's silhouette (where it stands clear of the body it meets the troop's own line), the thin line round
a tassel and a token (a token's ink edge lets the paint read on light skin at DPR 2). A frame's anchor is the spot's point in the piece; `bits` is the colour of the bits a piece sheds as it pops on. A tassel is three
segments (`.0`, `.1`, `.2`), each hanging from its own anchor, `len` lu to the next segment's.

Usage (from the repository root, after art/blender/README.md "Install"; `--only` renders a trial page into `--out`):
  .venv-blender/bin/python art/blender/marks/render_kit.py --age stone [--only crescent,tassel --out <dir>]

Deterministic (no randomness): the same kit gives the same pixels on the same machine and Blender build.
"""
import argparse
import importlib
import json
import math
import os
import shutil
import sys
import tempfile
import time
import types

HERE = os.path.dirname(os.path.abspath(__file__))
BLENDER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BLENDER))
sys.path.insert(0, BLENDER)
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

PAD_LU = 4.0     # room round a piece for the outline (2.8 lu) and the filter
THIN_OUTLINE_PX = 0.9   # px at render scale 1 (x 3 = 2.7 px = 1.1 lu on the HD page)
TOKEN_INK_FACTOR = 0.22   # a token's ink line: its edge colour times this...
TOKEN_INK_MAX_V = 0.11    # ...at most this value (the units' line: 0.40 and 0.38)
SEAM_BELOW_LU = 0.4   # a seamless segment keeps no ink line down to this far below its anchor (lu)
SEAM_FADE_LU = 0.8    # and fades its top edge in over this much (lu)
GUTTER_PX = 4    # empty pixels between packed pieces on the page (bilinear sampling never bleeds a neighbour in)


def _screen_box(objs, se, ce):
    import numpy as np
    lo = [math.inf, math.inf]
    hi = [-math.inf, -math.inf]
    for o in objs:
        me = o.data
        n = len(me.vertices)
        if not n:
            continue
        co = np.empty(n * 3)
        me.vertices.foreach_get("co", co)
        co = co.reshape(n, 3)
        M = np.array(o.matrix_world)
        w = co @ M[:3, :3].T + M[:3, 3]
        sx, sy = w[:, 0], w[:, 1] * se + w[:, 2] * ce
        lo = [min(lo[0], sx.min()), min(lo[1], sy.min())]
        hi = [max(hi[0], sx.max()), max(hi[1], sy.max())]
    return lo, hi


def render_piece(kit, name, builder, k, outline, tmp, seamless=False, tier=0):
    """One piece (or segment) at size class k: (HD RGBA array, anchor px in it). `seamless`: a lower segment of a
    piece in the kit's SEAMLESS, whose top reaches over the segment above it: the rows above its own anchor (and a
    little below) keep no ink line, so at runtime the joint shows no band across the cloth."""
    import bpy
    import numpy as np
    from ageborn_art import config as C, look, pipeline, render, scene
    from ageborn_art.rig import Rig
    C.set_render_scale(C.UNIT_SCALE_V3)
    C.FILTER_WIDTH = 1.0
    mod = types.SimpleNamespace(SLUG=f"marks_{name}", DETAIL_STANDARD=True, MATERIAL_KINDS=kit.MATERIAL_KINDS,
                                HEIGHT_LU=0.001, LOOK_HIGHLIGHT=1.2)
    look.begin(mod)
    scene.reset()
    rig = Rig(mod.SLUG, yaw=C.CHARACTER_YAW_V3)
    builder(rig, k)
    look.after_build(rig)
    rig.apply({})
    bpy.context.view_layer.update()
    e = math.radians(C.CAMERA_ELEVATION_DEG)
    se, ce = math.sin(e), math.cos(e)
    objs = [o for p in rig.parts for o in (p["obj"], p["hull"]) if o is not None]
    lo, hi = _screen_box(objs, se, ce)
    P = C.PX_PER_LU
    x0, y0, x1, y1 = lo[0] - PAD_LU, lo[1] - PAD_LU, hi[0] + PAD_LU, hi[1] + PAD_LU
    W, H = int(math.ceil((x1 - x0) * P)) // 2 * 2 + 2, int(math.ceil((y1 - y0) * P)) // 2 * 2 + 2
    # the camera puts the character origin (0, 0, 0) on `feet` (px from the top left); the anchor is (0, 0, Z0)
    feet = (int(round(-x0 * P)), int(round(y1 * P)))
    scene.camera(W, H, feet)
    raw = os.path.join(tmp, f"{name}.png")
    base, team, _ = render.render_frame(rig, {}, raw, team=True)
    spec = look.outline_spec(pipeline.default_outline(mod)) if outline else None
    if outline == "thin":
        # a hanging piece's thin line (1.1 lu): the units' 2.8 lu line round a 1.2 lu thong would swallow it
        spec = (THIN_OUTLINE_PX,) + tuple(spec[1:])
    if tier == 4 and spec is not None:
        # a token's ink line is darker than the units' line (value at most TOKEN_INK_MAX_V, not 0.38): the Lv 4 rule
        # wants its outer edge 40 luminance levels off the surface it is painted on, on mid-tone cloth and steel too
        spec = (spec[0], TOKEN_INK_FACTOR, TOKEN_INK_MAX_V) + tuple(spec[3:])
    b, t = pipeline.finish_frame(base, team, None, spec)
    if t is not None:
        raise RuntimeError(f"{name}: a Stone mark has no team parts (the colour rule: ivory, clay and hide)")
    look.end()
    anchor = (feet[0], feet[1] - kit.Z0 * ce * P)
    if seamless and spec is not None:
        bare, _ = pipeline.finish_frame(base, team, None, None)
        if bare.shape != b.shape:
            raise RuntimeError(f"{name}: the bare render ({bare.shape}) does not match the outlined one ({b.shape})")
        cut = int(round(anchor[1] + SEAM_BELOW_LU * ce * P))
        b = b.copy()
        b[:cut] = bare[:cut]
        # the cap's top edge fades in over SEAM_FADE_LU, so the slab's lit top face leaves no light line either
        rows = np.nonzero(b[..., 3].max(axis=1) > 0.004)[0]
        if len(rows):
            top, span = int(rows[0]), max(1, int(round(SEAM_FADE_LU * ce * P)))
            ramp = np.clip((np.arange(b.shape[0]) - top) / span, 0.0, 1.0)
            b[..., 3] *= ramp[:, None]
    return b, anchor


def trim(arr, anchor):
    import numpy as np
    a = arr[..., 3]
    ys, xs = np.nonzero(a > 0.004)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    # even offsets, so the 2:1 downsample keeps the anchor on the same lu
    x0, y0 = x0 // 2 * 2, y0 // 2 * 2
    x1, y1 = x0 + (x1 - x0 + 1) // 2 * 2, y0 + (y1 - y0 + 1) // 2 * 2
    pad = np.zeros((max(y1, arr.shape[0]), max(x1, arr.shape[1]), 4), arr.dtype)
    pad[:arr.shape[0], :arr.shape[1]] = arr
    return pad[y0:y1, x0:x1], (float(anchor[0] - x0), float(anchor[1] - y0))


def pack(items, gutter):
    """Shelf packing, tallest first: {name: (x, y)} and the page size (a power of two wide)."""
    order = sorted(items, key=lambda n: (-items[n].shape[0], -items[n].shape[1], n))
    width = 128
    while True:
        x = y = shelf = 0
        out = {}
        ok = True
        for n in order:
            h, w = items[n].shape[:2]
            if w + gutter > width:
                ok = False
                break
            if x + w + gutter > width:
                x, y, shelf = 0, y + shelf + gutter, 0
            out[n] = (x + gutter, y + gutter)
            x += w + gutter
            shelf = max(shelf, h)
        height = y + shelf + 2 * gutter
        if ok and height <= width:
            return out, (width, (height + 3) // 4 * 4)
        width *= 2


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--age", required=True)
    ap.add_argument("--only", help="comma-separated pieces (a preview: writes into --out only)")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    if args.out is None:
        if args.only:   # a partial page must never replace the shipped one
            raise SystemExit("--only is a preview: give --out <dir> (not public/art/marks)")
        args.out = os.path.join(REPO, "public", "art", "marks")
    import numpy as np
    from ageborn_art import config as C, pipeline, sheet
    kit = importlib.import_module(f"kit_{args.age}")
    only = set(args.only.split(",")) if args.only else None
    tmp = tempfile.mkdtemp(prefix="marks_kit_")
    hd, meta = {}, {}
    t0 = time.time()
    try:
        for piece, (tier, builder, lu, classes, outline) in kit.PIECES.items():
            if only and piece not in only:
                continue
            for k in classes:
                key = f"{piece}@{round(lu * k)}"
                segs = builder if isinstance(builder, tuple) else (builder,)
                for si, b in enumerate(segs):
                    name = key if len(segs) == 1 else f"{key}.{si}"
                    seamless = si > 0 and piece in getattr(kit, "SEAMLESS", {})
                    arr, anchor = render_piece(kit, name.replace("@", "_").replace(".", "_"), b, k, outline, tmp,
                                               seamless, tier)
                    arr, anchor = trim(arr, anchor)
                    hd[name] = arr
                    m = {"tier": tier, "piece": piece, "lu": round(lu * k, 1), "anchor": anchor}
                    if len(segs) > 1:
                        m["seg"] = si
                        m["len"] = round(kit.TASSEL_LEN[si] * k, 2)
                    meta[name] = m
                    print(f"  {name}: {arr.shape[1]}x{arr.shape[0]} px", flush=True)
        pos, size = pack(hd, GUTTER_PX)
        page = np.zeros((size[1], size[0], 4), np.float32)
        for n, (x, y) in pos.items():
            a = hd[n]
            page[y:y + a.shape[0], x:x + a.shape[1]] = a
        os.makedirs(args.out, exist_ok=True)
        stem = os.path.join(args.out, f"{args.age}.kit")
        sheet.save(page, f"{stem}.hd.png")
        sd = pipeline._half(page)
        sheet.save(sd, f"{stem}.png")
        # two Pixi spritesheets (HD and 1x) over the two pages: a frame per piece (and per tassel segment) with its
        # anchor, and the kit's own data under meta.ageborn (tier, piece, native long side, segment and chain length)
        px_hd = round(C.PX_PER_LU_1X * C.UNIT_SCALE_V3, 4)
        info = {}
        bits = getattr(kit, "BITS", {})
        for n in sorted(meta):
            m = dict(meta[n])
            m.pop("anchor")
            if m["piece"] in bits:
                m["bits"] = bits[m["piece"]]
            info[n] = m
        for tag, div, img, ppl in (("hd", 1, f"{args.age}.kit.hd.png", px_hd), ("sd", 2, f"{args.age}.kit.png", round(px_hd / 2, 4))):
            frames = {}
            for n in sorted(meta):
                x, y = pos[n]
                h, w = hd[n].shape[:2]
                ox, oy = meta[n]["anchor"]
                x, y, w, h = int(x) // div, int(y) // div, int(w) // div, int(h) // div
                frames[n] = {"frame": {"x": x, "y": y, "w": w, "h": h}, "rotated": False, "trimmed": False,
                             "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h}, "sourceSize": {"w": w, "h": h},
                             "anchor": {"x": round(ox / div / w, 4), "y": round(oy / div / h, 4)}}
            doc = {"frames": frames,
                   "meta": {"app": "ageborn art/blender marks kit", "version": "1", "image": img, "format": "RGBA8888",
                            "size": {"w": size[0] // div, "h": size[1] // div}, "scale": "1",
                            "ageborn": {"v": 1, "age": args.age, "pxPerLu": ppl, "pieces": info}}}
            out = f"{stem}.hd.json" if tag == "hd" else f"{stem}.json"
            with open(out, "w") as fh:
                fh.write(json.dumps(doc, separators=(",", ":"), sort_keys=True) + "\n")
        print(f"wrote {os.path.relpath(stem, REPO)}.{{hd.png,png,hd.json,json}}: {size[0]}x{size[1]} px HD, "
              f"{len(meta)} pieces in {time.time() - t0:.0f} s")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
