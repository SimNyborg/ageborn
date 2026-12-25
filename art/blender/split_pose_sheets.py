"""File the installed sheets' drop-only poses into their pose sheets (ART-2, 2026-12-24), without a render.

  .venv-blender/bin/python art/blender/split_pose_sheets.py [--check] [<age>/<slug> ...]   (from the repository root)

The signature and formation poses (`pipeline.POSE_CLIPS` and their aimed variants) play only on the content of a
signature drop, so they live in drop-only pose sheets next to the extras sheet: drop N's poses in `<slug>.sig<N>.x`,
poses no drop owns yet in `<slug>.sig.x` (`ageborn_art/pose_sheets.py`, `art/blender/pose_drops.gen.json`). A new render
files them itself; this tool files the sheets installed before (or again, after the table changed: a drop that claims
poses of `.sig.x`), for every installed unit and skin sheet or the ones named.

Each sheet's extras and pose files (1x and HD) are gathered, every clip is filed by the table, and each file is
re-packed from the installed PNGs' palette indices, so every frame keeps its pixels exactly and every clip its meta (a
file whose frames come from PNGs with different palettes gets their union, which must fit 256 colours). A frame a live
clip and a pose share stays in the extras sheet and the pose names it (the game merges the extras sheet first). A sheet
already filed is left untouched. Every result is proved before it is written: each clip's frames decode to the same
pixels, with the same frame data and clip meta, from the new files. `--check` writes nothing and exits 1 when a sheet
would change. Afterwards run the generators (`node art/blender/gen_unit_manifest.mjs`, the pixel tables).
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

from ageborn_art import look2d, pose_sheets, sheet
from ageborn_art.pipeline import POSE_CLIPS

UNITS = os.path.join(HERE, "..", "..", "public", "art", "units")


def _load(path):
    with open(path) as fh:
        return json.load(fh)


def family(directory, base, hd):
    """The extras and pose files of a sheet at one density: [(stem, json path, png path)], the extras sheet first."""
    d = ".hd" if hd else ""
    out = []
    x = os.path.join(directory, f"{base}.x{d}.json")
    if os.path.exists(x):
        out.append((f"{base}.x{d}", x, x[:-len(".json")] + ".png"))
    for f in pose_sheets.stale_files(directory, base):
        if f.endswith(".json") and f.endswith(f".x{d}.json") and (hd or not f.endswith(".hd.json")):
            p = os.path.join(directory, f)
            out.append((f[:-len(".json")], p, p[:-len(".json")] + ".png"))
    return out


def _palette(im):
    """(RGB palette bytes, per-index alpha bytes) of a P image."""
    pal = bytes(im.getpalette() or [])
    trns = im.info.get("transparency", b"")
    if isinstance(trns, int):           # a single transparent index
        trns = bytes(255 if i != trns else 0 for i in range(len(pal) // 3))
    return pal, bytes(trns)


def _rgba_table(pal, trns):
    n = len(pal) // 3
    t = np.zeros((256, 4), np.uint8)
    for i in range(n):
        t[i, :3] = list(pal[i * 3:i * 3 + 3])
        t[i, 3] = trns[i] if i < len(trns) else 255
    return t


def _stem(base, pose_sheet, d):
    """The file a clip goes into: the extras sheet, or the pose sheet (`sig2`), at a density (`d`: "" or ".hd")."""
    return f"{base}.x{d}" if pose_sheet is None else f"{base}.{pose_sheet}.x{d}"


def _crop(src, rect):
    x, y, w, h = rect["x"], rect["y"], rect["w"], rect["h"]
    return np.asarray(src.crop((x, y, x + w, y + h)))


def split_sheet(directory, base, table, check=False, log=print):
    """Files one sheet's extras and pose clips at both densities. Returns the list of files it (re)writes or removes."""
    changed = []
    for hd in (False, True):
        files = family(directory, base, hd)
        if not files:
            continue
        d = ".hd" if hd else ""
        srcs = []
        for stem, jp, pp in files:
            im = Image.open(pp)
            im.load()   # in memory before any file of the family is rewritten
            if im.mode != "P":
                raise ValueError(f"{pp}: a palette PNG is expected, got {im.mode}")
            srcs.append({"stem": stem, "json": _load(jp), "img": im, "pal": _palette(im)})
        # every clip, where it is now and where it belongs
        clips, where_now, meta_of, anims = [], {}, {}, {}
        for s in srcs:
            for name, names in s["json"]["animations"].items():
                clip = name.removesuffix("_team")
                if clip not in where_now:
                    clips.append(clip)
                    where_now[clip] = s["stem"]
                    meta_of[clip] = s["json"]["meta"]["ageborn"]["clips"].get(clip)
                anims[name] = names
        target = {c: _stem(base, pose_sheets.sheet_of(base, c, POSE_CLIPS, table), d) for c in clips}
        if all(target[c] == where_now[c] for c in clips):
            continue
        # the frames with pixels in this family, and the file that owns each
        owner_src = {}
        for i, s in enumerate(srcs):
            for f in s["json"]["frames"]:
                owner_src.setdefault(f, i)
        users = {}
        for name, names in anims.items():
            clip = name.removesuffix("_team")
            for f in names:
                if f in owner_src:
                    users.setdefault(f, set()).add(target[clip])
        owner = {}
        for f, ts in users.items():
            if len(ts) == 1:
                owner[f] = next(iter(ts))
            elif f"{base}.x{d}" in ts:
                owner[f] = f"{base}.x{d}"
            else:
                raise ValueError(f"{base}: frame {f} is used by {sorted(ts)}: one pose sheet cannot name another's frame")
        # the new files
        outs = {}
        for t in sorted(set(target.values())):
            t_clips = [c for c in clips if target[c] == t]
            frames = [f for s in srcs for f in s["json"]["frames"] if owner.get(f) == t and owner_src[f] == srcs.index(s)]
            pals = {srcs[owner_src[f]]["pal"] for f in frames}
            if len(pals) <= 1:
                pal, trns = next(iter(pals)) if pals else srcs[0]["pal"]
                remap = {i: None for i in range(len(srcs))}
            else:
                # frames from PNGs with different palettes: their union, exact while it fits 256 colours
                colours, remap = [], {}
                for i, s in enumerate(srcs):
                    if not any(owner_src[f] == i for f in frames):
                        continue
                    tbl = _rgba_table(*s["pal"])
                    m = np.zeros(256, np.uint8)
                    for k in range(256):
                        c = tuple(int(v) for v in tbl[k])
                        if c not in colours:
                            colours.append(c)
                        m[k] = colours.index(c)
                    remap[i] = m
                if len(colours) > 256:
                    raise ValueError(f"{t}: its frames need {len(colours)} colours; re-render the unit instead")
                pal = bytes(v for c in colours for v in c[:3])
                trns = bytes(c[3] for c in colours)
            alpha = list(trns) + [255] * (len(pal) // 3 - len(trns))
            clear = next((i for i, a in enumerate(alpha) if a == 0), None)
            if clear is None:
                raise ValueError(f"{t}: its palette has no transparent colour")
            crops = []
            for f in frames:
                i = owner_src[f]
                a = _crop(srcs[i]["img"], srcs[i]["json"]["frames"][f]["frame"])
                crops.append(a if remap.get(i) is None else remap[i][a])
            names = list(frames)
            entries = {f: dict(srcs[owner_src[f]]["json"]["frames"][f]) for f in frames}
            if not crops:   # every frame named elsewhere: a 1x1 placeholder keeps the PNG valid (as build_atlas does)
                empty = f"{base}_{t}_empty"
                names, crops = [empty], [np.full((1, 1), clear, np.uint8)]
                src0 = next(iter(srcs[0]["json"]["frames"].values()))
                entries = {empty: {"frame": {"x": 0, "y": 0, "w": 1, "h": 1}, "rotated": False, "trimmed": True,
                                   "spriteSourceSize": {"x": 0, "y": 0, "w": 1, "h": 1}, "sourceSize": src0["sourceSize"],
                                   "anchor": src0["anchor"]}}
            dummies = [Image.new("RGBA", (c.shape[1], c.shape[0])) for c in crops]
            packed, pos = look2d.maxrects(dummies, pad=sheet.PAD, shelf=sheet.pack)
            img = np.full((packed.size[1], packed.size[0]), clear, np.uint8)
            for f, c, (x, y) in zip(names, crops, pos):
                img[y:y + c.shape[0], x:x + c.shape[1]] = c
                e = dict(entries[f])
                e["frame"] = {"x": x, "y": y, "w": c.shape[1], "h": c.shape[0]}
                entries[f] = e
            # the meta of the file that held the target's first clip
            first = next(s for s in srcs if s["stem"] == where_now[t_clips[0]])
            js = json.loads(json.dumps(first["json"]))
            js["frames"] = {f: entries[f] for f in names}
            js["animations"] = {n: v for n, v in anims.items() if n.removesuffix("_team") in t_clips}
            js["meta"]["image"] = f"{t}.png"
            js["meta"]["size"] = {"w": int(img.shape[1]), "h": int(img.shape[0])}
            ab = js["meta"]["ageborn"]
            ab["clips"] = {c: meta_of[c] for c in t_clips if meta_of[c] is not None}
            sheet_name = t[len(base) + 1:-len(f".x{d}")]
            if sheet_name == "x":
                ab.pop("poseSheet", None)
                ab.pop("drop", None)
            else:
                ab["poseSheet"] = sheet_name
                ab["drop"] = pose_sheets.drop_of(sheet_name)
            out = Image.fromarray(img, "P")
            out.putpalette(pal)
            outs[t] = {"json": js, "img": out, "trns": trns}
        _prove(base, srcs, anims, outs)
        for t, o in outs.items():
            changed.append(f"{t}.json")
            if not check:
                with open(os.path.join(directory, f"{t}.json"), "w") as fh:
                    json.dump(o["json"], fh, indent=1)
                o["img"].save(os.path.join(directory, f"{t}.png"), optimize=True, transparency=o["trns"])
        for s in srcs:
            if s["stem"] not in outs:
                changed.append(f"{s['stem']}.json (removed)")
                if not check:
                    for ext in ("json", "png"):
                        os.remove(os.path.join(directory, f"{s['stem']}.{ext}"))
        if not check:
            # the files as written decode to the same frames too
            disk = {}
            for t in outs:
                im = Image.open(os.path.join(directory, f"{t}.png"))
                im.load()
                disk[t] = {"json": _load(os.path.join(directory, f"{t}.json")), "img": im, "trns": _palette(im)[1]}
            _prove(base, srcs, anims, disk)
        log(f"  {os.path.basename(directory)}/{base}{d}: " + ", ".join(
            f"{t.split('.', 1)[1]} {len([c for c in o['json']['meta']['ageborn']['clips']])} clips "
            f"{o['json']['meta']['size']['w']}x{o['json']['meta']['size']['h']}" for t, o in sorted(outs.items())))
    return changed


def _frames_rgba(img, trns, frames):
    """Each frame's pixels (RGBA) and its data but its place in the sheet."""
    a = np.asarray(img)
    tbl = _rgba_table(bytes(img.getpalette() or []), trns)
    out = {}
    for f, e in frames.items():
        r = e["frame"]
        out[f] = (tbl[a[r["y"]:r["y"] + r["h"], r["x"]:r["x"] + r["w"]]], {k: v for k, v in e.items() if k != "frame"})
    return out


def _prove(base, srcs, anims, outs):
    """Every animation's frames decode to the same pixels with the same frame data before and after; every clip keeps
    its meta; no clip is lost or doubled."""
    before = {}
    for s in srcs:
        for f, v in _frames_rgba(s["img"], s["pal"][1], s["json"]["frames"]).items():
            before.setdefault(f, v)
    after = {}
    for o in outs.values():
        after.update(_frames_rgba(o["img"], o["trns"], o["json"]["frames"]))
    seen = {}
    for t, o in outs.items():
        for n in o["json"]["animations"]:
            if n in seen:
                raise AssertionError(f"{base}: {n} is in both {seen[n]} and {t}")
            seen[n] = t
    if set(seen) != set(anims):
        raise AssertionError(f"{base}: animations lost or added: {sorted(set(anims) ^ set(seen))}")
    for n, names in anims.items():
        if [*outs[seen[n]]["json"]["animations"][n]] != [*names]:
            raise AssertionError(f"{base}: {n} names other frames")
        for f in names:
            if f not in before:
                continue   # a core frame, named as before
            if f not in after:
                raise AssertionError(f"{base}: frame {f} of {n} has no pixels any more")
            (pa, ea), (pb, eb) = before[f], after[f]
            if ea != eb or pa.shape != pb.shape or not np.array_equal(pa, pb):
                raise AssertionError(f"{base}: frame {f} of {n} changed")
    old = {c: m for s in srcs for c, m in s["json"]["meta"]["ageborn"]["clips"].items()}
    new = {c: m for o in outs.values() for c, m in o["json"]["meta"]["ageborn"]["clips"].items()}
    if json.dumps(old, sort_keys=True) != json.dumps(new, sort_keys=True):
        raise AssertionError(f"{base}: clip meta changed")


def sheets(names=None):
    """Installed sheets: [(age dir, base)], every unit and skin sheet or the named `<age>/<slug>`."""
    out = []
    for age in sorted(os.listdir(UNITS)):
        d = os.path.join(UNITS, age)
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            if re.match(r"^[a-z0-9_]+(@[a-z0-9_]+)?\.json$", f) and (names is None or f"{age}/{f[:-5]}" in names):
                out.append((d, f[:-5]))
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    check = "--check" in sys.argv
    table = pose_sheets.load_table()
    if not table["units"]:
        sys.exit("art/blender/pose_drops.gen.json is missing: UPDATE_POSE_DROPS=1 npx vitest run tests/integrity/poseDrops.test.ts")
    changed = []
    for d, base in sheets(set(args) if args else None):
        changed += [f"{os.path.basename(d)}/{c}" for c in split_sheet(d, base, table, check)]
    print(f"{len(changed)} files {'would change' if check else 'written or removed'}")
    if check and changed:
        sys.exit(1)


if __name__ == "__main__":
    main()
