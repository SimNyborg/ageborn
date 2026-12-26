"""Level-mark preview (P3 phase 1): draws a unit's shipped frames at L1, L4, L7 and L10 with the age's kit pieces placed
from its marks bundle, as the runtime places them (the tassel hanging still; the runtime swings it), at game scale.
No Blender needed (numpy and Pillow, e.g. the bpy venv). For placing spots and judging the pieces offline; the review
itself happens in the game (Playwright, the dev contact sheet).

  .venv-blender/bin/python art/blender/marks/mark_preview.py <slug>[,<slug>...] [--frames idle.0,walk.3,attack.5]
      [--team orange] [--px-per-lu 0.915] [--zoom 3] [--kit <dir>] --out <png>

`--px-per-lu` is the drawn density (0.915: an 844 x 390 phone at 1x; 1.83: the same phone at DPR 2); `--zoom` blows
the result up with nearest-neighbour so each game pixel shows.
"""
import argparse
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
BLENDER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BLENDER))
sys.path.insert(0, BLENDER)
import spot_preview as SP  # noqa: E402

TIERS = (1, 4, 7, 10)
BG = (176, 196, 160, 255)


def load_kit(kit_dir, age):
    """The age's HD kit sheet (a Pixi spritesheet) as {"pxPerLu": {"hd"}, "pieces": {name: {..., "hd": rect}}} and its
    page; a rect is [x, y, w, h, anchor x, anchor y] in page px."""
    with open(os.path.join(kit_dir, f"{age}.kit.hd.json")) as fh:
        sheet = json.load(fh)
    meta = sheet["meta"]["ageborn"]
    pieces = {}
    for name, info in meta["pieces"].items():
        f = sheet["frames"][name]
        r, a = f["frame"], f["anchor"]
        pieces[name] = dict(info, hd=[r["x"], r["y"], r["w"], r["h"], a["x"] * r["w"], a["y"] * r["h"]])
    page = Image.open(os.path.join(kit_dir, sheet["meta"]["image"])).convert("RGBA")
    return {"pxPerLu": {"hd": meta["pxPerLu"]}, "pieces": pieces}, page


def choose(doc, piece, size):
    """The size class of `piece` closest to `size` by ratio (the runtime's rule), its key and scale."""
    best = None
    for key, p in doc["pieces"].items():
        if p["piece"] != piece or p.get("seg", 0) != 0:
            continue
        r = abs(math.log(size / p["lu"]))
        if best is None or r < best[0]:
            best = (r, key.rsplit(".", 1)[0] if "seg" in p else key, size / p["lu"])   # "chimes@19.0" -> "chimes@19"
    return best[1], best[2]


def paste_piece(canvas, page, rect, at, rot_deg, sx, sy, k_draw, k_page, alpha=1.0):
    """Pastes a page rect so that its anchor lands on `at` (canvas px), turned `rot_deg` (counter-clockwise on screen)
    and scaled (piece px -> canvas px: k_draw / k_page times the class scale)."""
    x, y, w, h, ox, oy = rect
    im = page.crop((x, y, x + w, y + h))
    f = k_draw / k_page
    W, H = max(1, round(w * f * sx)), max(1, round(h * f * sy))
    im = im.resize((W, H), Image.Resampling.LANCZOS)
    ax, ay = ox * f * sx, oy * f * sy
    # rotate about the anchor: expand onto a square big enough, anchor in the middle
    S = int(2 * math.hypot(max(ax, W - ax), max(ay, H - ay))) + 4
    big = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    big.paste(im, (round(S / 2 - ax), round(S / 2 - ay)))
    big = big.rotate(rot_deg, resample=Image.Resampling.BICUBIC, center=(S / 2, S / 2))
    if alpha < 1:
        a = np.asarray(big).astype(np.float32)
        a[..., 3] *= alpha
        big = Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA")
    canvas.alpha_composite(big, (round(at[0] - S / 2), round(at[1] - S / 2)))


def draw_marks(canvas, entry, clip, idx, tier, layer, doc, page, feet, k_draw):
    k_page = doc["pxPerLu"]["hd"]
    P = lambda x, y: (feet[0] + x * k_draw, feet[1] - y * k_draw)
    for s in entry["spots"]:
        if s["tier"] > tier or s["layer"] != layer:
            continue
        x, y, rot, sc, vis = entry["clips"][clip][s["id"]][idx]
        a = max(0.0, min(1.0, (vis - 35) / 45))
        if a <= 0.02:
            continue
        key, cls = choose(doc, s["piece"], s["size"])
        turn = rot + s.get("turn", 0)
        f = max(0.3, sc / 100)
        if s["tier"] == 10:
            # hangs from its spot under gravity, leaning `turn` degrees (counter-clockwise), each segment a little
            # further toward straight down (the runtime's spring at rest)
            at = P(x, y)
            lean = s.get("turn", 0)
            for seg in range(3):
                p = doc["pieces"][f"{key}.{seg}"]
                ang = lean * (1 - 0.25 * seg)
                paste_piece(canvas, page, p["hd"], at, ang, cls, cls, k_draw, k_page, a)
                L = p["len"] * cls * k_draw
                r = math.radians(ang)
                at = (at[0] + math.sin(r) * L, at[1] + math.cos(r) * L)
            continue
        p = doc["pieces"][key]
        if s["tier"] == 4:
            paste_piece(canvas, page, p["hd"], P(x, y), turn, cls, cls * f, k_draw, k_page, a)
        else:
            u = min(1.2, max(0.8, f))
            paste_piece(canvas, page, p["hd"], P(x, y), turn, cls * u, cls * u, k_draw, k_page, a)


def composite(frames, base, team, tint):
    """The team layer tinted, the base frame on top, on a transparent ground."""
    out = Image.new("RGBA", frames[base].size, (0, 0, 0, 0))
    if team and team in frames:
        t = np.asarray(frames[team]).astype(np.float32)
        t[..., :3] *= np.array(tint, np.float32) / 255.0
        out.alpha_composite(Image.fromarray(t.clip(0, 255).astype(np.uint8), "RGBA"))
    out.alpha_composite(frames[base])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slugs")
    ap.add_argument("--frames", default="idle.0")
    ap.add_argument("--team", default="orange", choices=sorted(SP.TEAM))
    ap.add_argument("--px-per-lu", type=float, default=0.915)
    ap.add_argument("--zoom", type=int, default=3)
    ap.add_argument("--kit", default=os.path.join(REPO, "public", "art", "marks"))
    ap.add_argument("--marks", default=os.path.join(REPO, "public", "art", "marks"))
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    rows = []
    for slug in args.slugs.split(","):
        age = SP.find_sheet(slug.split("@")[0])
        doc, page = load_kit(args.kit, age)
        with open(os.path.join(args.marks, f"{age}.json")) as fh:
            entry = json.load(fh)["units"].get(slug.split("@")[0])
        if entry is None:
            raise SystemExit(f"{slug}: no entry in {age}.json")
        frames, clips, feet, k_sheet = SP.load_frames(age, slug)
        tiles = []
        for fr in args.frames.split(","):
            clip, idx = fr.rsplit(".", 1)
            idx = int(idx)
            meta = clips[clip]
            step = meta["sequence"].index(idx)
            base = meta["_names"][step]
            team = meta["_team"][step] if meta.get("_team") else None
            for tier in TIERS:
                # the frame at the sheet's density, then marks at the same density, then down to the drawn density
                body = composite(frames, base, team, SP.TEAM[args.team])
                w, h = body.size
                pad = int(30 * k_sheet)
                canvas = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), BG)
                f2 = (feet[0] + pad, feet[1] + pad)
                draw_marks(canvas, entry, clip, idx, tier, "behind", doc, page, f2, k_sheet)
                canvas.alpha_composite(body, (pad, pad))
                draw_marks(canvas, entry, clip, idx, tier, "front", doc, page, f2, k_sheet)
                bb = Image.fromarray((np.any(np.asarray(canvas)[..., :3] != np.array(BG[:3]), axis=-1) * 255).astype(np.uint8)).getbbox()
                if bb:
                    m = int(6 * k_sheet)
                    canvas = canvas.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(canvas.size[0], bb[2] + m), min(canvas.size[1], bb[3] + m)))
                s = args.px_per_lu / k_sheet
                small = canvas.resize((max(1, round(canvas.size[0] * s)), max(1, round(canvas.size[1] * s))),
                                      Image.Resampling.LANCZOS)
                small = small.resize((small.size[0] * args.zoom, small.size[1] * args.zoom), Image.Resampling.NEAREST)
                d = ImageDraw.Draw(small)
                d.text((4, 4), f"{slug} {clip}[{idx}] L{tier}", fill=(0, 0, 0, 255))
                tiles.append(small)
        rows.append(tiles)
    W = max(sum(t.size[0] for t in r) for r in rows)
    H = sum(max(t.size[1] for t in r) for r in rows)
    out = Image.new("RGBA", (W, H), (255, 255, 255, 255))
    y = 0
    for r in rows:
        x = 0
        for t in r:
            out.paste(t, (x, y))
            x += t.size[0]
        y += max(t.size[1] for t in r)
    out.convert("RGB").save(args.out)
    print(args.out)


if __name__ == "__main__":
    sys.exit(main())
