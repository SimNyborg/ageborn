"""The card portrait preview sheets (POLISH's request docs/requests/polish-portrait-still-decode.md, option 2).

A long list (the Collection's 272 cards) shows every tile's 48 px preview first. Drawn from the cards' own 320 px
stills, each preview decoded two stills: about 320 decodes, which held the last preview to about 1.5 s after the
list mounted at desktop speed and far longer on a slow phone. Every card's base and grey team stills are packed
here at 48 px into two sheets, so all the previews draw from two decodes (`src/visuals/adapters/portraitPreview.ts`).

Reads the installed art, so it needs no Blender: a card's `public/art/portraits/<slug>.webp` with its
`<slug>_team.webp` (troops and troop skins, `<slug>@<skin>`), a fort's `public/art/forts/<age>/<slug>.portrait.png`
with its `.portrait_team.png`, and a turret card's world sheet `public/art/turrets/<age>/<slug>.json` (its portrait is
drawn from the sheet's frames, `src/visuals/adapters/worldPortrait.ts`: each preview decoded the whole sheet). A
turret takes one cell per drawn frame, back to front (the mount, then the head at rest), each frame's base and grey
team layer placed as the card draws them: the frames' union fitted to the cell's side and centred. Writes:

- `public/art/previews/portraits.<hash>.webp` and `portraits_team.<hash>.webp`: the cells in rows of COLS, each
  CELL px with a PAD px transparent gutter around it (a filtered draw of one cell never picks up its neighbour). The
  hash of the two sheets' bytes is in their names, so a browser never pairs a new index with an old sheet; older
  sheets are removed.
- `src/visuals/portraitPreviews.gen.ts`: the sheets' paths, the cell geometry, each still's cell with a hash of its
  two files, and each turret sheet's cells with a hash of its JSON and image (`tests/integrity/portraitPreviews.test.ts`
  checks it against the installed art and the content's cards, so a new or re-rendered still or sheet cannot be missed).

Deterministic: stills, then turret sheets, in path order, a premultiplied Lanczos resize in float32 (as
`render_portraits.py` makes the stills), WebP at the stills' own qualities and a fixed method. Run after installing
stills or turret sheets:

  .venv-blender/bin/python art/blender/pack_portrait_previews.py [--check]

`--check` writes nothing and exits 1 when the index on disk is not what the installed art gives.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
PUBLIC = os.path.join(ROOT, "public")
OUT_DIR = os.path.join(PUBLIC, "art", "previews")
INDEX = os.path.join(ROOT, "src", "visuals", "portraitPreviews.gen.ts")

# a preview is 48 px (`src/ui/components/portraitPx.ts` PORTRAIT_PREVIEW_PX); 2 px of transparent gutter per side
CELL = 48
PAD = 2
COLS = 16


def stills():
    """Every installed still as (base path without extension, base file, team file), sorted by path."""
    out = []
    pdir = os.path.join(PUBLIC, "art", "portraits")
    names = set(os.listdir(pdir))
    for n in sorted(names):
        if not n.endswith(".webp"):
            continue
        stem = n[: -len(".webp")]
        if f"{stem}_team.webp" in names:
            out.append((f"art/portraits/{stem}", os.path.join(pdir, n), os.path.join(pdir, f"{stem}_team.webp")))
    fdir = os.path.join(PUBLIC, "art", "forts")
    for age in sorted(os.listdir(fdir)):
        adir = os.path.join(fdir, age)
        if not os.path.isdir(adir):
            continue
        for n in sorted(os.listdir(adir)):
            if n.endswith(".portrait.png"):
                team = os.path.join(adir, n[: -len(".png")] + "_team.png")
                if os.path.exists(team):
                    out.append((f"art/forts/{age}/{n[: -len('.png')]}", os.path.join(adir, n), team))
    return sorted(out)


def unpaired():
    """Card still files that are neither a base with its team layer nor such a team layer (a half-installed still)."""
    pdir = os.path.join(PUBLIC, "art", "portraits")
    names = {n for n in os.listdir(pdir) if n.endswith(".webp")}
    used = set()
    for n in names:
        stem = n[: -len(".webp")]
        if f"{stem}_team.webp" in names:
            used |= {n, f"{stem}_team.webp"}
    return sorted(names - used)


def turret_sheets():
    """Every installed turret world sheet (not its HD twin) as (its source, `art/turrets/<age>/<slug>.json`, the JSON
    file, the image file), sorted by source."""
    out = []
    tdir = os.path.join(PUBLIC, "art", "turrets")
    for age in sorted(os.listdir(tdir)):
        adir = os.path.join(tdir, age)
        if not os.path.isdir(adir):
            continue
        for n in sorted(os.listdir(adir)):
            if n.endswith(".json") and not n.endswith(".hd.json"):
                path = os.path.join(adir, n)
                with open(path, encoding="utf-8") as f:
                    image = json.load(f)["meta"]["image"]
                out.append((f"art/turrets/{age}/{n}", path, os.path.join(adir, image)))
    return sorted(out)


def turret_frames(j):
    """The frames a turret card draws, back to front (`worldPortrait.ts` `worldPortraitFrames`): the mount, the head
    at rest."""
    names = [j["animations"].get(clip, [None])[0] for clip in ("mount", "idle")]
    return [n for n in names if n and n in j["frames"]]


def turret_layers(json_path, image_path):
    """A turret card's frames back to front, each as (base, grey team layer) at CELL px, and where the frames' union
    ends in the cell (a fraction of its side). The union in the sheet's shared source space (`drawnBounds`) is fitted to
    the cell's side and centred, as the card fits it to its plate (`renderWorldPortrait`), so a preview draws each cell
    into the card's square; without the plate (an unowned card's silhouette) the picture stands on the square's edge."""
    with open(json_path, encoding="utf-8") as f:
        j = json.load(f)
    frames = j["frames"]
    names = turret_frames(j)
    if not names:
        raise SystemExit(f"{json_path}: no mount or idle frame to draw")
    boxes = [frames[n]["spriteSourceSize"] for n in names]
    x0 = min(b["x"] for b in boxes)
    y0 = min(b["y"] for b in boxes)
    x1 = max(b["x"] + b["w"] for b in boxes)
    y1 = max(b["y"] + b["h"] for b in boxes)
    side = max(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    arr = np.asarray(Image.open(image_path).convert("RGBA"), dtype=np.float32) / 255.0
    pm = arr.copy()
    pm[..., :3] *= pm[..., 3:4]
    src = frames[names[0]]["sourceSize"]
    margin = int(np.ceil(side)) + 8

    def layer(name):
        out = np.zeros((CELL, CELL, 4), dtype=np.uint8)
        f = frames.get(name)
        if f is None:
            return out
        if f.get("rotated"):
            raise SystemExit(f"{json_path}: frame {name} is rotated; the preview pack does not unrotate frames")
        r, s = f["frame"], f["spriteSourceSize"]
        # the frame untrimmed into the shared source space, with a margin so the cell's box lies inside it
        space = np.zeros((src["h"] + 2 * margin, src["w"] + 2 * margin, 4), dtype=np.float32)
        space[margin + s["y"] : margin + s["y"] + r["h"], margin + s["x"] : margin + s["x"] + r["w"]] = pm[r["y"] : r["y"] + r["h"], r["x"] : r["x"] + r["w"]]
        box = (margin + cx - side / 2, margin + cy - side / 2, margin + cx + side / 2, margin + cy + side / 2)
        ch = [np.asarray(Image.fromarray(space[..., i]).resize((CELL, CELL), Image.LANCZOS, box=box)) for i in range(4)]
        o = np.clip(np.stack(ch, -1), 0, 1)
        al = o[..., 3:4]
        o[..., :3] = np.where(al > 1e-4, o[..., :3] / np.maximum(al, 1e-4), 0)
        return (np.clip(o, 0, 1) * 255 + 0.5).astype(np.uint8)

    return [(layer(n), layer(f"{n}_team")) for n in names], (y1 - (cy - side / 2)) / side


def file_hash(*paths):
    h = hashlib.sha1()
    for p in paths:
        with open(p, "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:12]


def down(path, size):
    """A still at size x size: premultiplied Lanczos in float32, straight alpha out (as `render_portraits.py` `_down`)."""
    arr = np.asarray(Image.open(path).convert("RGBA"), dtype=np.float32) / 255.0
    pm = arr.copy()
    pm[..., :3] *= pm[..., 3:4]
    ch = [np.asarray(Image.fromarray(pm[..., i]).resize((size, size), Image.LANCZOS)) for i in range(4)]
    out = np.clip(np.stack(ch, -1), 0, 1)
    al = out[..., 3:4]
    out[..., :3] = np.where(al > 1e-4, out[..., :3] / np.maximum(al, 1e-4), 0)
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


def sheet(cells):
    """These CELL px cells in rows of COLS, each inside a PAD px transparent gutter."""
    stride = CELL + 2 * PAD
    rows = (len(cells) + COLS - 1) // COLS
    img = np.zeros((rows * stride, COLS * stride, 4), dtype=np.uint8)
    for i, c in enumerate(cells):
        x = (i % COLS) * stride + PAD
        y = (i // COLS) * stride + PAD
        img[y : y + CELL, x : x + CELL] = c
    return Image.fromarray(img, "RGBA")


# The stills' own WebP qualities (`render_portraits.py` QUALITY): a sheet of 251 cells is 357 KB and 185 KB this way
# (1.07 MB lossless), and a 48 px preview of a q80 still loses nothing more at q80.
QUALITY = {"base": 80, "team": 70}


def webp_bytes(im, layer):
    import io

    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=QUALITY[layer], method=6)
    return buf.getvalue()


def index_ts(entries, world, base_name, team_name, sheet_size):
    cells = "\n".join(f"    {json.dumps(k)}: [{i}, {json.dumps(h)}]," for i, (k, h) in enumerate(entries))
    worlds = "\n".join(f"    {json.dumps(k)}: [[{', '.join(str(c) for c in cs)}], {json.dumps(h)}, {bottom:.6f}]," for k, cs, h, bottom in world)
    return f"""// Generated by art/blender/pack_portrait_previews.py from the installed card stills and turret sheets; do not edit.
// The preview sheets: every card's base and grey team stills, and every turret card's frames, at {CELL} px, for the
// long lists' previews (`adapters/portraitPreview.ts`); tests/integrity/portraitPreviews.test.ts checks it against the
// installed art and the cards.

export interface PortraitPreviewSheet {{
  /** The sheets' paths under the app's base URL: the base stills and their grey team layers, cell for cell. */
  base: string;
  team: string;
  /** The sheets' size (px). */
  width: number;
  height: number;
  /** A cell's side (px), the transparent gutter around it, and cells per row. */
  cell: number;
  pad: number;
  cols: number;
  /** A still's base path (`portraitStillBase`) → its cell, and a hash of its two files when packed. */
  cells: Readonly<Record<string, readonly [cell: number, hash: string]>>;
  /**
   * A turret card's world sheet (its source) → the cells of its drawn frames back to front (the mount, the head at
   * rest), the frames' union fitted to a cell's side and centred; a hash of the sheet's JSON and image when packed; and
   * where the union ends in the cell (a fraction of its side), for the picture without its plate, which stands on its
   * square's edge.
   */
  world: Readonly<Record<string, readonly [cells: readonly number[], hash: string, bottom: number]>>;
}}

export const PORTRAIT_PREVIEW_SHEET: PortraitPreviewSheet = {{
  base: {json.dumps(base_name)},
  team: {json.dumps(team_name)},
  width: {sheet_size[0]},
  height: {sheet_size[1]},
  cell: {CELL},
  pad: {PAD},
  cols: {COLS},
  cells: {{
{cells}
  }},
  world: {{
{worlds}
  }},
}};
"""


def main():
    check = "--check" in sys.argv[1:]
    odd = unpaired()
    if odd:
        print("half-installed card stills (a base without its team layer, or the reverse):", ", ".join(odd))
        sys.exit(1)
    found = stills()
    entries = [(k, file_hash(b, t)) for k, b, t in found]
    base_cells = [down(b, CELL) for _, b, _ in found]
    team_cells = [down(t, CELL) for _, _, t in found]
    world = []
    for key, json_path, image_path in turret_sheets():
        layers, bottom = turret_layers(json_path, image_path)
        world.append((key, list(range(len(base_cells), len(base_cells) + len(layers))), file_hash(json_path, image_path), bottom))
        base_cells += [b for b, _ in layers]
        team_cells += [t for _, t in layers]
    base_im = sheet(base_cells)
    team_im = sheet(team_cells)
    base_bytes = webp_bytes(base_im, "base")
    team_bytes = webp_bytes(team_im, "team")
    tag = hashlib.sha1(base_bytes + team_bytes).hexdigest()[:10]
    base_name = f"art/previews/portraits.{tag}.webp"
    team_name = f"art/previews/portraits_team.{tag}.webp"
    ts = index_ts(entries, world, base_name, team_name, base_im.size)
    if check:
        have = ""
        if os.path.exists(INDEX):
            with open(INDEX, encoding="utf-8") as f:
                have = f.read()
        ok = have == ts and all(os.path.exists(os.path.join(PUBLIC, n)) for n in (base_name, team_name))
        print("preview sheets", "match the installed art" if ok else "are stale: run art/blender/pack_portrait_previews.py")
        sys.exit(0 if ok else 1)
    os.makedirs(OUT_DIR, exist_ok=True)
    for n in os.listdir(OUT_DIR):
        if n.startswith("portraits") and n.endswith(".webp") and n not in (os.path.basename(base_name), os.path.basename(team_name)):
            os.remove(os.path.join(OUT_DIR, n))
    with open(os.path.join(PUBLIC, base_name), "wb") as f:
        f.write(base_bytes)
    with open(os.path.join(PUBLIC, team_name), "wb") as f:
        f.write(team_bytes)
    with open(INDEX, "w", encoding="utf-8") as f:
        f.write(ts)
    print(
        json.dumps(
            {
                "stills": len(found),
                "turrets": len(world),
                "cells": len(base_cells),
                "sheet": list(base_im.size),
                "baseBytes": len(base_bytes),
                "teamBytes": len(team_bytes),
                "decodedBytes": base_im.size[0] * base_im.size[1] * 4 * 2,
                "base": base_name,
            }
        )
    )


if __name__ == "__main__":
    main()
