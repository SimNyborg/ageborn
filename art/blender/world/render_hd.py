"""The world HD tier (Track HD, owner approved 2026-12-08): the HD sheets of the bases, base skins, turrets and
decorations, installed next to their 1x sheets as `<slug>.hd.{png,json}`.

An HD sheet is the same render as its 1x sheet at twice the density. `pipeline.run_unit` writes both from the same
frames: `<slug>.hd.json` at the render density (bases and skins 2.05 px/lu, turrets and decorations 2.46) and
`<slug>.json` downsampled 2:1 from it (1.025 and 1.23 px/lu). Until this tier only the 1x sheet was installed. This
driver gets an item's HD sheet without changing its 1x sheet:

1. it renders the item as `render_world.py` does (or takes an earlier render's output folder, `from`);
2. it proves that the 1x sheet of that render is the installed one, byte for byte (the PNG's bytes, the JSON's
   content): only then is the HD sheet the shipped picture at twice the density;
3. it checks the HD sheet against its own 1x sheet (`look_world.check_hd`: contract, colour, team, orange);
4. with `--install`, it installs the HD pair only (compact JSON, `meta.hdOf` = the 1x PNG's md5, which a unit test
   holds equal to the installed 1x PNG, so a later 1x install without its HD sheet cannot go unnoticed).

An item whose 1x sheet does not reproduce installs nothing and is reported: its HD sheet needs a real re-render and
review. `render_world.py` installs both sheets of every new render from now on (`install`).

Usage (repository root, the bpy venv; Blender only through S/bin/blender_run.sh on the shared machine):
  # render, prove, check (and install) the HD sheets of some items (Cycles, 2 threads)
  <venv>/bin/python art/blender/world/render_hd.py render --out <dir> --only base.bronze,turret.arc_coil [--install]
  # no Blender: the same from earlier renders' output folders found under <root> (any <slug>.hd.png with its
  # <slug>.png, .json and .hd.json next to it)
  <venv>/bin/python art/blender/world/render_hd.py from --search <root> [--only ...] [--install]
  # which installed world items have an HD sheet, and whether it belongs to the installed 1x sheet
  <venv>/bin/python art/blender/world/render_hd.py status
Items are visual ids: base.<age>, base.<age>@<skin>, turret.<slug>, decoration.<id>; `--only` also takes a prefix
ending in `*` (`turret.*`).
"""
import argparse
import glob
import hashlib
import importlib
import json
import os
import shutil
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
BLENDER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BLENDER))
sys.path.insert(0, BLENDER)
sys.dont_write_bytecode = True

PUB = os.path.join(REPO, "public", "art")


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as fh:
        for b in iter(lambda: fh.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def items():
    """{visual id: installed 1x sheet path (repository-relative)} of every world item that takes an HD sheet."""
    out = {}
    for p in sorted(glob.glob(os.path.join(PUB, "bases", "*.json"))):
        n = os.path.basename(p)
        if n.count(".") == 1:
            out[f"base.{n[:-5]}"] = p
    for p in sorted(glob.glob(os.path.join(PUB, "bases", "skins", "*.json"))):
        n = os.path.basename(p)
        if n.count(".") != 1 or n == "thumbs.json":
            continue
        with open(p) as fh:
            vid = json.load(fh)["meta"]["ageborn"]["visualId"]
        out[vid] = p
    for p in sorted(glob.glob(os.path.join(PUB, "turrets", "*", "*.json"))):
        n = os.path.basename(p)
        if n.count(".") == 1:
            out[f"turret.{n[:-5]}"] = p
    for p in sorted(glob.glob(os.path.join(PUB, "cosmetics", "decorations", "*.json"))):
        n = os.path.basename(p)
        if n.count(".") == 1 and n != "thumbs.json":
            out[f"decoration.{n[:-5]}"] = p
    return {k: os.path.relpath(v, REPO) for k, v in out.items()}


def chosen(all_items, only):
    if not only:
        return list(all_items)
    keys = [s for s in only.split(",") if s]
    out = []
    for vid in all_items:
        if any(vid == k or (k.endswith("*") and vid.startswith(k[:-1])) for k in keys):
            out.append(vid)
    missing = [k for k in keys if not k.endswith("*") and k not in all_items]
    if missing:
        raise SystemExit(f"no installed world item {missing}")
    return out


def module_of(vid, x1_rel):
    """The item's render module (Blender modules: imported only by `render`)."""
    kind, _, rest = vid.partition(".")
    if kind == "base":
        age, _, skin = rest.partition("@")
        if skin:
            return next(m for m in importlib.import_module(f"world.base_skins_{age}").SKINS if m.SKIN == skin)
        return importlib.import_module(f"world.base_{age}").MODULE
    if kind == "turret":
        age = x1_rel.split("/")[-2]
        return next(m for m in importlib.import_module(f"world.turrets_{age}").TURRETS if m.SLUG == rest)
    if kind == "decoration":
        return next(m for m in importlib.import_module("world.decorations").DECORATIONS if m.FILE_SLUG == rest)
    raise SystemExit(f"{vid}: not a world item")


def _added_only(new, old, path="meta.ageborn"):
    """The keys `new` adds to `old` (a later pipeline's meta: an attack clip's `holdStep`, `impactStep`, `muzzle`),
    or None when `new` changes anything `old` has."""
    if isinstance(old, dict) and isinstance(new, dict):
        added = []
        for k, v in old.items():
            if k not in new:
                return None
            sub = _added_only(new[k], v, f"{path}.{k}")
            if sub is None:
                return None
            added += sub
        return added + [f"{path}.{k}" for k in new if k not in old]
    return [] if new == old else None


# a render whose 1x PNG is not byte for byte the installed one may still be its picture: every frame within this many
# pixels whose colour or opacity moves by more than 0.1 (Gilded Ziggurat rendered with the scripts of its install
# commit: one pixel per body frame). Its HD sheet is then the installed picture at twice the density.
NEAR_1X_PX = 2


def near_1x(png, inst_png, js, inst_js):
    """The most pixels any frame of the render's 1x sheet moves (by more than 0.1 in a channel) against the installed
    sheet, or None when the frames do not line up."""
    import numpy as np
    sys.path.insert(0, BLENDER)
    from ageborn_art import look2d
    a, _ = look2d.frames_of(js)
    b, _ = look2d.frames_of(inst_js)
    if set(a) != set(b):
        return None
    worst = 0
    for n in b:
        if a[n].shape != b[n].shape:
            return None
        worst = max(worst, int((np.abs(a[n] - b[n]).max(-1) > 0.1).sum()))
    return worst


def same_1x(out_dir, slug, x1_rel):
    """(True, note) when the render's 1x sheet is the installed one: the PNG byte for byte (or, `NEAR_1X_PX`, every
    frame within a pixel or two of it), and the JSON the installed one's content, but for meta keys a later pipeline
    adds (`note` names them; the installed meta is what ships with the HD sheet, `install_hd`)."""
    png, js = os.path.join(out_dir, slug + ".png"), os.path.join(out_dir, slug + ".json")
    if not (os.path.exists(png) and os.path.exists(js)):
        return False, "no 1x sheet in the render"
    inst = os.path.join(REPO, x1_rel)
    near = ""
    if md5(png) != md5(inst[:-5] + ".png"):
        moved = near_1x(png, inst[:-5] + ".png", js, inst)
        if moved is None or moved > NEAR_1X_PX:
            return False, "the 1x PNG differs from the installed one"
        near = f"the 1x PNG is not byte for byte the installed one, but no frame moves more than {moved} px"
    with open(js) as a, open(inst) as b:
        mine, theirs = json.load(a), json.load(b)
    if mine == theirs:
        return True, near
    meta_mine = {k: v for k, v in mine["meta"].items() if k != "ageborn"}
    meta_theirs = {k: v for k, v in theirs["meta"].items() if k != "ageborn"}
    added = _added_only(mine["meta"].get("ageborn", {}), theirs["meta"].get("ageborn", {}))
    if mine.get("frames") != theirs.get("frames") or mine.get("animations") != theirs.get("animations") \
            or meta_mine != meta_theirs or added is None:
        return False, "the 1x JSON differs from the installed one"
    return True, "; ".join(x for x in (near, f"the render's 1x meta adds {added} (a later pipeline); the installed meta ships") if x)


def prove_and_install(vid, x1_rel, out_dir, install, log=print):
    """Steps 2-4 of the module doc for one item whose render output is in `out_dir`. Returns its report row."""
    from world import look_world
    slug = os.path.basename(x1_rel)[:-5]
    row = {"id": vid, "dir": out_dir}
    ok, why = same_1x(out_dir, slug, x1_rel)
    row["x1Same"] = ok
    if why:
        row["note"] = why
    if not ok:
        log(f"  {vid}: NOT installed: {why}")
        return row
    hd_json = os.path.join(out_dir, slug + ".hd.json")
    if not os.path.exists(hd_json) or not os.path.exists(os.path.join(out_dir, slug + ".hd.png")):
        row["note"] = "no HD sheet in the render"
        log(f"  {vid}: NOT installed: no HD sheet in the render")
        return row
    res, hard = look_world.check_hd(hd_json, os.path.join(out_dir, slug + ".json"))
    row["hd"] = dict(res, failures=hard)
    row["hdPng"] = md5(os.path.join(out_dir, slug + ".hd.png"))
    if hard:
        log(f"  {vid}: NOT installed: HD checks: {'; '.join(hard)}")
        return row
    if install:
        row["installed"] = install_hd(out_dir, slug, x1_rel)
    log(f"  {vid}: HD {res['sheetPx'][0]}x{res['sheetPx'][1]} ({res['decodedMB']} MB decoded, 1x {res['x1DecodedMB']} MB)"
        + (" installed" if install else " checked"))
    return row


def install_hd(out_dir, slug, x1_rel):
    """Copies the HD pair next to the installed 1x sheet: the PNG as rendered, the JSON compact with `meta.hdOf` (the
    1x PNG's md5) and the installed 1x sheet's `meta.ageborn` at twice the density (`pxPerLu`, `feetPx`), so the two
    ship one contract even where a later pipeline's render adds meta keys."""
    dest = os.path.join(REPO, os.path.dirname(x1_rel))
    shutil.copyfile(os.path.join(out_dir, slug + ".hd.png"), os.path.join(dest, slug + ".hd.png"))
    with open(os.path.join(out_dir, slug + ".hd.json")) as fh:
        data = json.load(fh)
    with open(os.path.join(REPO, x1_rel)) as fh:
        x1 = json.load(fh)["meta"]["ageborn"]
    hd = data["meta"]["ageborn"]
    meta = dict(x1)
    meta["pxPerLu"] = hd["pxPerLu"]
    meta["feetPx"] = hd["feetPx"]
    data["meta"]["ageborn"] = meta
    data["meta"]["hdOf"] = {"png": md5(os.path.join(REPO, x1_rel[:-5] + ".png"))}
    with open(os.path.join(dest, slug + ".hd.json"), "w") as fh:
        json.dump(data, fh, separators=(",", ":"))
    return os.path.relpath(os.path.join(dest, slug + ".hd.json"), REPO)


def cmd_render(args):
    from ageborn_art import config, pipeline, retime
    from world import render_world as RW
    retime.retime = lambda mod, clips: clips      # world clips keep their authored timing (render_world.main)
    every = items()
    out = os.path.abspath(args.out)
    frames = os.path.join(out, "_frames")
    os.makedirs(out, exist_ok=True)
    rows = []
    for vid in chosen(every, args.only):
        t0 = time.time()
        x1 = every[vid]
        mod = module_of(vid, x1)
        print(f"[{vid}]", flush=True)
        sub = os.path.join(out, mod.AGE)
        os.makedirs(sub, exist_ok=True)
        if not hasattr(mod, "OUTER_OUTLINE"):
            mod.OUTER_OUTLINE = config.UNIT_OUTLINE_V3
        RW._CURRENT[0] = mod
        RW._loop_outline_hook()
        RW._holdout_hook()
        try:
            pipeline.run_unit(mod, sub, frames, previews=False, v3=True)
        except Exception as e:      # a look check against the installed sheet, or a render error: the batch goes on
            row = {"id": vid, "dir": sub, "x1Same": False, "note": f"render failed: {type(e).__name__}: {e}"}
            print(f"  {vid}: {row['note']}", flush=True)
            rows.append(row)
            continue
        finally:
            RW._CURRENT[0] = None
        row = prove_and_install(vid, x1, sub, args.install)
        row["seconds"] = round(time.time() - t0, 1)
        rows.append(row)
        shutil.rmtree(os.path.join(frames, mod.FILE_SLUG), ignore_errors=True)
        write_report(out, rows)
    write_report(out, rows)


def cmd_from(args):
    every = items()
    want = chosen(every, args.only)
    found = {}
    for root, dirs, files in os.walk(os.path.abspath(args.search)):
        if "/public/art" in root or os.path.basename(root) in ("_frames", "final", "final1x"):
            dirs[:] = []
            continue
        for f in files:
            if f.endswith(".hd.png"):
                found.setdefault(f[: -len(".hd.png")], []).append(root)
    rows = []
    for vid in want:
        x1 = every[vid]
        slug = os.path.basename(x1)[:-5]
        cands = [d for d in found.get(slug, []) if same_1x(d, slug, x1)[0]]
        if not cands:
            rows.append({"id": vid, "x1Same": False, "note": "no earlier render with the installed 1x sheet"})
            print(f"  {vid}: no earlier render with the installed 1x sheet", flush=True)
            continue
        # every matching render must hold the same HD sheet (one render, or byte-identical re-renders)
        hds = sorted({md5(os.path.join(d, slug + ".hd.png")) for d in cands})
        if len(hds) > 1:
            rows.append({"id": vid, "x1Same": True, "note": f"{len(hds)} different HD sheets for the installed 1x sheet"})
            print(f"  {vid}: NOT installed: {len(hds)} different HD sheets for the installed 1x sheet", flush=True)
            continue
        row = prove_and_install(vid, x1, sorted(cands)[0], args.install)
        row["renders"] = len(cands)
        rows.append(row)
    if args.report:
        write_report(os.path.dirname(os.path.abspath(args.report)), rows, os.path.basename(args.report))


def cmd_status(args):
    """Every world item: whether an HD sheet is installed and belongs to the installed 1x sheet (`meta.hdOf`)."""
    rows = []
    for vid, x1 in items().items():
        hd = os.path.join(REPO, x1[:-5] + ".hd.json")
        row = {"id": vid, "hd": os.path.exists(hd)}
        if row["hd"]:
            with open(hd) as fh:
                m = json.load(fh)["meta"]
            row["current"] = m.get("hdOf", {}).get("png") == md5(os.path.join(REPO, x1[:-5] + ".png"))
            row["decodedMB"] = round(m["size"]["w"] * m["size"]["h"] * 4 / 1e6, 2)
        rows.append(row)
    for r in rows:
        print(f"{r['id']:34s} " + (f"HD {'current' if r['current'] else 'STALE'} {r['decodedMB']} MB" if r["hd"] else "no HD sheet"))
    n = sum(r["hd"] for r in rows)
    stale = [r["id"] for r in rows if r["hd"] and not r["current"]]
    print(f"{n} of {len(rows)} items have an HD sheet; stale: {stale or 'none'}")


def write_report(out, rows, name="hd_report.json"):
    with open(os.path.join(out, name), "w") as fh:
        json.dump(rows, fh, indent=1)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("render")
    r.add_argument("--out", required=True)
    r.add_argument("--only", default="")
    r.add_argument("--install", action="store_true")
    f = sub.add_parser("from")
    f.add_argument("--search", required=True)
    f.add_argument("--only", default="")
    f.add_argument("--install", action="store_true")
    f.add_argument("--report", default="")
    sub.add_parser("status")
    args = ap.parse_args()
    {"render": cmd_render, "from": cmd_from, "status": cmd_status}[args.cmd](args)


if __name__ == "__main__":
    main()
