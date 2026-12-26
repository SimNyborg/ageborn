"""Samurai Age art pilot review sheets (docs/design-history/item15-samurai-age.md 6.11).

The pilot units are not in the manifest or render_all; this tool renders them (and their neighbours) straight from
their unit modules, as preview.py does, and composes the owner's look-check sheets.

    cd art/blender
    <venv>/bin/python tools/samurai_pilot_sheet.py render <unit> <dir> [--crest ring|diamond] [--frames idle:0,...]
    <venv>/bin/python tools/samurai_pilot_sheet.py compose <dir> <out_dir>

`render` writes, per unique frame, the finished frame tinted blue and orange (render scale 2, RGBA) and a
stats.json with each frame's team share (DESIGN A11: >= 18% of the silhouette), its colour-rule share (<= 10%),
whether it touches the canvas edge, and the clip timing. Without --frames it renders every unique frame of every
clip. `compose` builds, from the rendered dirs (<dir>/<unit>[.diamond]):

  contact_62px.png    the three troops at game scale (Footman 68 lu = 62 px), the player (blue, ring) facing the
                      enemy (orange, diamond) across a lane, idle / attack hold / impact, plus the same pixels
                      enlarged 3x nearest so the owner can see what the 62 px pixels hold
  silhouettes.png     black silhouettes at game scale: the three troops beside the Footman, Longbowman, Destrier
                      Knight, Corsair, Fusilier and Cuirassier
  strip_<unit>.png    every clip's unique frames in a row at 1.6x game scale (one crop box per sheet), the impact
                      frame marked, the frame's ms under it
  stats.md            every frame's team share and colour rule share, for the report
"""
import argparse
import importlib
import json
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.dont_write_bytecode = True

PILOT = ("foot_samurai", "whistle_archer", "stirrup_spear")
NEIGHBOURS = ("footman", "longbowman", "destrier_knight", "corsair", "fusilier", "cuirassier")
RENDER_SCALE = 2.0
PX_PER_LU_1X = 0.82          # config: a render at scale 1
GAME_PX_PER_LU = 62.0 / 68.0  # the Footman's 68 lu at 62 px (phone landscape)
SHOW = {"foot_samurai": [("idle", 0), ("attack", 3), ("attack", 6), ("first_cut", 3)],
        "whistle_archer": [("idle", 0), ("attack", 3), ("attack", 4), ("attack", 6)],
        "stirrup_spear": [("idle", 0), ("attack", 3), ("attack", 6), ("walk", 2)]}


# -- render (inside the Blender venv) ----------------------------------------------------------------------------------
def render(unit, out, crest, frames, scale=RENDER_SCALE):
    from ageborn_art import config as C
    from ageborn_art import look, pipeline, render as R, retime, scene, sheet
    from ageborn_art.rig import Rig
    os.environ["AGEBORN_CREST"] = crest
    C.set_render_scale(scale)
    world = "." in unit          # a world module (world.base_shogun): its MODULE, no retime, its own outline
    mod = importlib.import_module(unit).MODULE if world else importlib.import_module(f"units.{unit}")
    look.begin(mod)
    scene.reset()
    canvas = (C.px(mod.CANVAS[0]), C.px(mod.CANVAS[1]))
    feet = (C.px(mod.FEET[0]), C.px(mod.FEET[1]))
    scene.camera(*canvas, feet)
    rig = Rig(mod.SLUG, yaw=getattr(mod, "YAW_DEG", C.CHARACTER_YAW_V3))
    rig.crest = crest
    mod.build(rig)
    look.after_build(rig)
    clips = {c.name: c for c in (mod.clips() if world else retime.retime(mod, mod.clips()))}
    spec = pipeline.default_outline(mod)
    if not world and not hasattr(mod, "OUTER_OUTLINE"):
        spec = C.UNIT_OUTLINE_V3
    spec = look.outline_spec(spec)
    want = None
    if frames:
        want = {}
        for item in frames.split(","):
            n, i = item.split(":")
            want.setdefault(n, []).append(int(i))
    os.makedirs(out, exist_ok=True)
    tmp = tempfile.mkdtemp()
    stats = {"unit": unit, "crest": crest, "canvas": list(canvas), "feet": list(feet),
             "height_lu": getattr(mod, "HEIGHT_LU", None), "clips": {}}
    for name, clip in clips.items():
        idxs = want.get(name, []) if want is not None else list(range(clip.frames))
        if not idxs:
            continue
        poses = R.clip_poses(rig, clip)
        seq = list(clip.sequence) if clip.sequence else list(range(clip.frames))
        ms = {}
        for step, f in enumerate(seq):
            ms[f] = ms.get(f, 0) + int(clip.durations[step])
        entry = {"frames": clip.frames, "impact": clip.impact, "loop": bool(clip.loop),
                 "duration_ms": int(sum(clip.durations)), "ms": {str(k): v for k, v in ms.items()}, "stats": {}}
        for idx in idxs:
            smear = R.smear_for(rig, clip, poses, idx, getattr(mod, "SMEAR", None))
            raw = R.render_frame(rig, poses[idx], os.path.join(tmp, f"{name}_{idx}.png"),
                                 getattr(mod, "TEAM", True), smear)
            base, team = pipeline.finish_frame(*raw, spec)
            if getattr(clip, "overlays2", None):
                from ageborn_art import smear2
                s2 = os.path.join(tmp, f"{name}_{idx}_smear2.png")
                if smear2.paint_frame(rig, clip, poses, idx, s2) is not None or os.path.exists(s2):
                    base = sheet.over(sheet.load(s2), base)
            rb = sheet.load(raw[0])
            rt = sheet.load(raw[1]) if raw[1] else None
            a = base[..., 3]
            edge = bool(a[0, :].max() > 0.05 or a[-1, :].max() > 0.05 or a[:, 0].max() > 0.05
                        or a[:, -1].max() > 0.05)
            entry["stats"][str(idx)] = {"team_pct": round(float(sheet.team_share(rb, rt)), 2),
                                        "rule_pct": round(float(sheet._rule_pct(rb, rt)), 2), "clipped": edge}
            for t in ("blue", "orange"):
                sheet.to_image(sheet.composite(base, team, C.TEAM_COLORS[t])).save(
                    os.path.join(out, f"{name}_{idx}_{t}.png"))
            print(unit, crest, f"{name}:{idx}", entry["stats"][str(idx)], flush=True)
        stats["clips"][name] = entry
    with open(os.path.join(out, "stats.json"), "w") as fh:
        json.dump(stats, fh, indent=1)


# -- compose (plain Python with Pillow and numpy) ----------------------------------------------------------------------
def _game(img, scale=1.0):
    """A render-scale frame drawn at game scale (bilinear, as the GPU draws the sheet)."""
    from PIL import Image
    k = GAME_PX_PER_LU / (PX_PER_LU_1X * RENDER_SCALE) * scale
    return img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.Resampling.BILINEAR)


def _load(d, unit, clip, idx, tint, crest="ring"):
    from PIL import Image
    sub = os.path.join(d, unit + (".diamond" if crest == "diamond" else ""))
    p = os.path.join(sub, f"{clip}_{idx}_{tint}.png")
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None


def _stats(d, unit, crest="ring"):
    p = os.path.join(d, unit + (".diamond" if crest == "diamond" else ""), "stats.json")
    with open(p) as fh:
        return json.load(fh)


def _feet_px(st, scale=1.0):
    k = GAME_PX_PER_LU / (PX_PER_LU_1X * RENDER_SCALE) * scale
    return st["feet"][0] * k, st["feet"][1] * k


def _save(img, out, colors=256):
    """A small committed PNG: 256 colours (the sheets are flat cel shading on a plain backdrop)."""
    from PIL import Image
    img.convert("RGB").quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(out, optimize=True)


def _crop(img, feet):
    """Trim a frame to its silhouette, keeping the feet point."""
    b = img.getbbox() or (0, 0, img.width, img.height)
    return img.crop(b), (feet[0] - b[0], feet[1] - b[1])


def _font(size):
    from PIL import ImageFont
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _lane(w, h):
    """A plain lane backdrop: sky, a far hill band and the ground strip (value only, so the units read)."""
    from PIL import Image, ImageDraw
    img = Image.new("RGBA", (w, h), (201, 220, 230, 255))
    dr = ImageDraw.Draw(img)
    dr.rectangle((0, int(h * 0.58), w, int(h * 0.74)), fill=(170, 190, 160, 255))
    dr.rectangle((0, int(h * 0.74), w, h), fill=(150, 132, 104, 255))
    dr.rectangle((0, int(h * 0.74), w, int(h * 0.74) + 2), fill=(120, 104, 80, 255))
    return img


def contact(d, out):
    from PIL import Image, ImageDraw
    cells = []
    for unit in PILOT:
        st, sd = _stats(d, unit), _stats(d, unit, "diamond")
        for clip, idx in SHOW[unit]:
            b = _load(d, unit, clip, idx, "blue")
            o = _load(d, unit, clip, idx, "orange", "diamond")
            if b is None or o is None:
                continue
            gb, fb = _crop(_game(b), _feet_px(st))
            go = _game(o).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            fo0 = _feet_px(sd)
            go, fo = _crop(go, (go.width - fo0[0], fo0[1]))
            cells.append((unit, clip, idx, gb, go, fb, fo))
    pad = 6
    cw = max(max(c[3].width, c[4].width) for c in cells) * 2 + 24
    ch = max(max(c[3].height, c[4].height) for c in cells) + 22
    cols = 4
    rows = (len(cells) + cols - 1) // cols
    W, H = cols * cw + pad, rows * ch + pad
    game = Image.new("RGBA", (W, H), (201, 220, 230, 255))
    dr = ImageDraw.Draw(game)
    for r in range(rows):      # one lane per row: a far hill band and the ground under the feet
        g = pad + r * ch + ch - 12
        dr.rectangle((0, g - 16, W, g), fill=(178, 198, 168, 255))
        dr.rectangle((0, g, W, pad + (r + 1) * ch), fill=(150, 132, 104, 255))
        dr.line((0, g, W, g), fill=(120, 104, 80, 255))
    f = _font(9)
    for i, (unit, clip, idx, b, o, fb, fo) in enumerate(cells):
        x0, y0 = pad + (i % cols) * cw, pad + (i // cols) * ch
        ground = y0 + ch - 12
        game.alpha_composite(b, (int(x0 + cw * 0.27 - fb[0]), int(ground - fb[1])))
        game.alpha_composite(o, (int(x0 + cw * 0.73 - fo[0]), int(ground - fo[1])))
        dr.text((x0 + 2, y0 + ch - 11), f"{unit} {clip}:{idx}", fill=(245, 240, 228, 255), font=f)
    big = game.resize((W * 3, H * 3), Image.Resampling.NEAREST)
    sheet = Image.new("RGBA", (W * 3, H + H * 3 + 30), (236, 231, 219, 255))
    sd = ImageDraw.Draw(sheet)
    sheet.alpha_composite(game, (0, 14))
    sd.text((4, 1), "1x: as on a phone in landscape (844x390), Footman = 62 px. Blue = player (ring), orange = enemy "
            "(diamond, mirrored)", fill=(30, 30, 30, 255), font=_font(11))
    sd.text((4, H + 16), "the same pixels enlarged 3x (nearest)", fill=(30, 30, 30, 255), font=_font(11))
    sheet.alpha_composite(big, (0, H + 30))
    _save(sheet, out)


def silhouettes(d, out):
    from PIL import Image, ImageDraw
    import numpy as np
    units = list(PILOT) + list(NEIGHBOURS)
    tiles = []
    for u in units:
        st = _stats(d, u)
        b = _load(d, u, "idle", 0, "blue")
        g = _game(b)
        a = np.asarray(g)[..., 3]
        s = np.zeros((g.height, g.width, 4), np.uint8)
        s[..., 3] = np.where(a > 40, 255, 0)
        im, fp = _crop(Image.fromarray(s, "RGBA"), _feet_px(st))
        tiles.append((u, im, fp))
    pad = 14
    ch = max(t[1].height for t in tiles) + 24
    xs, x = [], pad
    for u, im, fp in tiles:
        w = max(im.width, 64)
        xs.append(x + w // 2)
        x += w + pad
    W = x
    img = Image.new("RGBA", (W, ch + pad), (236, 231, 219, 255))
    dr = ImageDraw.Draw(img)
    f = _font(10)
    ground = ch - 8
    dr.line((0, ground, W, ground), fill=(160, 150, 130, 255))
    for i, (u, s, fp) in enumerate(tiles):
        x = xs[i]
        img.alpha_composite(s, (int(x - s.width / 2), int(ground - fp[1])))
        label = u.replace("_", " ")
        dr.text((x - dr.textlength(label, font=f) / 2, ground + 3), label,
                fill=(180, 60, 40, 255) if u in PILOT else (60, 60, 60, 255), font=f)
    big = img.resize((img.width * 2, img.height * 2), Image.Resampling.NEAREST)
    _save(big, out)


def strip(d, unit, out):
    from PIL import Image, ImageDraw
    st = _stats(d, unit)
    order = [c for c in ("idle", "walk", "attack", "first_cut", "sheathe", "idle_spent", "hit", "die")
             if c in st["clips"]]
    rows = []
    for c in order:
        e = st["clips"][c]
        rows.append((c, e, [(int(k), _game(_load(d, unit, c, int(k), "blue"), 1.6)) for k in sorted(e["stats"], key=int)]))
    # one crop box: the union of every silhouette
    boxes = [im.getbbox() for _, _, fr in rows for _, im in fr if im.getbbox()]
    x0 = min(b[0] for b in boxes) - 2
    y0 = min(b[1] for b in boxes) - 2
    x1 = max(b[2] for b in boxes) + 2
    y1 = max(b[3] for b in boxes) + 2
    tw, th = x1 - x0, y1 - y0
    label_w, gap = 92, 4
    ncol = max(len(fr) for _, _, fr in rows)
    W = label_w + ncol * (tw + gap)
    H = len(rows) * (th + 16)
    img = Image.new("RGBA", (W, H), (201, 220, 230, 255))
    dr = ImageDraw.Draw(img)
    f, fs = _font(11), _font(9)
    for r, (c, e, fr) in enumerate(rows):
        y = r * (th + 16)
        dr.text((4, y + th // 2 - 12), c, fill=(20, 20, 20, 255), font=f)
        dr.text((4, y + th // 2 + 2), f"{e['duration_ms']} ms" + (" loop" if e["loop"] else ""),
                fill=(70, 70, 70, 255), font=fs)
        for i, (k, im) in enumerate(fr):
            x = label_w + i * (tw + gap)
            if e["impact"] is not None and k == e["impact"]:
                dr.rectangle((x - 1, y, x + tw, y + th), fill=(255, 238, 200, 255))
            img.alpha_composite(im.crop((x0, y0, x1, y1)), (x, y))
            ms = e["ms"].get(str(k), 0)
            dr.text((x + 2, y + th + 1), f"{k}: {ms}" + (" HIT" if k == e["impact"] else ""),
                    fill=(150, 40, 20, 255) if k == e["impact"] else (60, 60, 60, 255), font=fs)
    _save(img, out, 160)


def bases(d, out):
    """The Tenshu blockout beside the Medieval Keep at game scale, a Foot Samurai and a Footman at the gate for
    scale, both teams; then the same pixels 2x nearest."""
    from PIL import Image, ImageDraw
    items = []
    for slug, unit in (("world.base_medieval", "footman"), ("world.base_shogun", "foot_samurai")):
        b = _load(d, slug, "body", 0, "blue")
        u = _load(d, unit, "idle", 0, "blue")
        items.append((slug, _crop(_game(b), _feet_px(_stats(d, slug))), _crop(_game(u), _feet_px(_stats(d, unit)))))
    pad = 20
    H = max(it[1][0].height for it in items) + 40
    W = pad + sum(it[1][0].width + 90 for it in items)
    img = Image.new("RGBA", (W, H), (201, 220, 230, 255))
    dr = ImageDraw.Draw(img)
    ground = H - 18
    dr.rectangle((0, ground, W, H), fill=(150, 132, 104, 255))
    x = pad
    f = _font(10)
    for slug, (bi, bf), (ui, uf) in items:
        img.alpha_composite(bi, (int(x), int(ground - bf[1])))
        img.alpha_composite(ui, (int(x + bf[0] + 12 - uf[0]), int(ground - uf[1])))
        dr.text((x, ground + 3), slug.split(".")[1], fill=(245, 240, 228, 255), font=f)
        x += bi.width + 90
    big = img.resize((W * 2, H * 2), Image.Resampling.NEAREST)
    sheet = Image.new("RGBA", (W * 2, H * 3 + 6), (236, 231, 219, 255))
    sheet.alpha_composite(img, (0, 0))
    sheet.alpha_composite(big, (0, H + 6))
    _save(sheet, out)


def stats_md(d, out):
    lines = ["| unit | clip | frames | ms | team share min (frame) | colour rule max | clipped |",
             "|---|---|---|---|---|---|---|"]
    for u in PILOT:
        st = _stats(d, u)
        for c, e in st["clips"].items():
            s = e["stats"]
            k_min = min(s, key=lambda k: s[k]["team_pct"])
            rmax = max(v["rule_pct"] for v in s.values())
            clipped = [k for k, v in s.items() if v["clipped"]]
            lines.append(f"| {u} | {c} | {e['frames']} | {e['duration_ms']} | {s[k_min]['team_pct']:.1f}% ({k_min}) | "
                         f"{rmax:.1f}% | {','.join(clipped) or 'none'} |")
    with open(out, "w") as fh:
        fh.write("\n".join(lines) + "\n")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("render")
    r.add_argument("unit")
    r.add_argument("dir")
    r.add_argument("--crest", default="ring", choices=("ring", "diamond"))
    r.add_argument("--frames", default="")
    r.add_argument("--scale", type=float, default=RENDER_SCALE,
                   help="render scale for close-up checks (the sheets and compose expect the default)")
    c = sub.add_parser("compose")
    c.add_argument("dir")
    c.add_argument("out")
    a = ap.parse_args()
    if a.cmd == "render":
        out = os.path.join(a.dir, a.unit + (".diamond" if a.crest == "diamond" else ""))
        render(a.unit, out, a.crest, a.frames, a.scale)
    else:
        os.makedirs(a.out, exist_ok=True)
        contact(a.dir, os.path.join(a.out, "contact_62px.png"))
        silhouettes(a.dir, os.path.join(a.out, "silhouettes.png"))
        for u in PILOT:
            strip(a.dir, u, os.path.join(a.out, f"strip_{u}.png"))
        stats_md(a.dir, os.path.join(a.out, "stats.md"))
        if os.path.exists(os.path.join(a.dir, "world.base_shogun")):
            bases(a.dir, os.path.join(a.out, "tenshu_62px.png"))
        print("wrote", a.out)


if __name__ == "__main__":
    main()
