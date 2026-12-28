"""Level marks (P3 phase 1, `docs/design-history/p3-levels-you-can-see.md` 2.5 and 4.5): the spots a troop wears its
level marks at, one JSON per age, `public/art/marks/<age>.json`, beside the damage bundles and built the same way.

    {"v": 1, "units": {"<slug>": {"spots": [{"id", "tier", "piece", "size", "layer", "turn"}, ...],
                                  "clips": {"<clip>": {"<id>": [[x, y, rotDeg, scalePct, visPct], ...]}}}}}

A troop wears a token at L4, a crest at L7 and a piece in motion at L10 (the tiers of the ring trims: bronze, silver,
gold), and marks accumulate. A unit script authors them in `build()` with `rig.mark_spot` / `rig.mark_spot_at`; the
probe (`probe.py`) measures each spot on every unique frame of every clip exactly as it measures damage spots, so the
runtime places the kit's pieces (`art/blender/marks/`, one page per age) over the shipped frames without a re-render.
No unit sheet changes. A render writes `<out>/<slug>.marks.json`, the install merges it; `anchors_only.py --marks`
writes the same entries without Cycles. One unit per line, sorted: the same data gives the same bytes.
"""
import json
import os

TIERS = (4, 7, 10)
LAYERS = ("front", "behind")
# the kit's pieces by tier (art/blender/marks/kit_<age>.py renders them; the runtime picks the size class closest to
# the spot's size), named for what they are: Stone's clay, ivory and hide, Bronze's olive, palm and wool.
KIT_PIECES = {
    4: ("stripes", "stripes_long", "dots", "wreath", "wreath_long", "sprig", "favour", "favour_long",
        "gorget", "belt_plate", "medal", "patch", "stripe", "stud"),
    7: ("crescent", "pins", "cap", "palm", "palm_bronze", "crest", "hackle", "anchor", "goggles", "cog", "scrim", "foliage", "fin", "vane", "shards", "spire"),
    10: ("tassel", "ribbons", "mantling", "sash", "aiguillette", "scarf", "cape", "hardlight", "chimes"),
}
# the grammar's floors (design 2.5): a token 5-8 lu (a beast's or a Legendary's up to 14), a crest at least 10 lu
# (a cap on an antler tine is one of several: at least 5), a moving piece at least 12 lu
SIZE_MIN = {4: 5.0, 7: 10.0, 10: 12.0}
SIZE_MIN_PIECE = {"cap": 5.0}

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MARKS_DIR = os.path.join(REPO, "public", "art", "marks")
BUNDLE_VERSION = 1


def check_spot(name, tier, piece, layer, size):
    if tier not in TIERS:
        raise ValueError(f"mark spot {name!r}: tier {tier!r} is not one of {TIERS}")
    if piece not in KIT_PIECES[tier]:
        raise ValueError(f"mark spot {name!r}: piece {piece!r} is not a tier-{tier} piece {KIT_PIECES[tier]}")
    if layer not in LAYERS:
        raise ValueError(f"mark spot {name!r}: layer {layer!r} is not one of {LAYERS}")
    floor = SIZE_MIN_PIECE.get(piece, SIZE_MIN[tier])
    if not size >= floor:
        raise ValueError(f"mark spot {name!r}: a {piece} is at least {floor} lu (got {size})")


def entry(mod, rig, clips):
    """The unit's marks entry from the probe that measured its frames, or None when it authors no mark spots."""
    if not rig.mark_spots:
        return None
    probe = rig.__dict__.get("_probe")
    if probe is None:
        raise RuntimeError(f"{mod.SLUG}: no probe data (render.render_clips measures every frame)")
    tiers = {s["tier"] for s in rig.mark_spots.values()}
    if tiers != set(TIERS):
        raise ValueError(f"{mod.SLUG}: mark spots cover tiers {sorted(tiers)}, not all of {TIERS}")
    spots = []
    for sid, s in rig.mark_spots.items():
        spot = {"id": sid, "tier": s["tier"], "piece": s["piece"], "size": round(s["size"], 1), "layer": s["layer"]}
        if s["turn"]:
            spot["turn"] = round(s["turn"])
        spots.append(spot)
    names = [c.name for c in clips]
    for n in names:
        for sid in rig.mark_spots:
            if any(v is None for v in probe.data[n]["marks"][sid]):
                raise RuntimeError(f"{mod.SLUG}.{n}: mark spot {sid} has a frame without data")
    return {"spots": spots, "clips": {n: {sid: probe.data[n]["marks"][sid] for sid in rig.mark_spots} for n in names}}


def dumps_entry(e):
    return json.dumps(e, separators=(",", ":"))


def write_entry(mod, rig, clips, out_dir, file_slug=None):
    """A render's marks entry, `<out>/<slug>.marks.json` (merged into the age bundle on install); nothing for a unit
    without mark spots."""
    e = entry(mod, rig, clips)
    if e is None:
        return None
    path = os.path.join(out_dir, f"{file_slug or mod.SLUG}.marks.json")
    with open(path, "w") as fh:
        fh.write(dumps_entry(e) + "\n")
    return path


def bundle_path(age):
    return os.path.join(MARKS_DIR, f"{age}.json")


def read_bundle(age):
    p = bundle_path(age)
    if not os.path.exists(p):
        return {"v": BUNDLE_VERSION, "units": {}}
    with open(p) as fh:
        b = json.load(fh)
    if b.get("v") != BUNDLE_VERSION:
        raise ValueError(f"{p}: marks bundle version {b.get('v')} (this pipeline writes {BUNDLE_VERSION})")
    return b


def write_bundle(age, units):
    """Writes the age's marks bundle: one unit per line, sorted by key (the same data gives the same bytes)."""
    os.makedirs(MARKS_DIR, exist_ok=True)
    keys = sorted(units)
    lines = [f"{json.dumps(k)}:{dumps_entry(units[k])}" for k in keys]
    text = '{"v":%d,"units":{\n' % BUNDLE_VERSION + ",\n".join(lines) + "\n}}\n"
    p = bundle_path(age)
    old = open(p).read() if os.path.exists(p) else None
    if old != text:
        with open(p, "w") as fh:
            fh.write(text)
    return p


UNITS_DIR = os.path.join(REPO, "public", "art", "units")
SHEET_FILES = ("{slug}.json", "{slug}.x.json")   # the core sheet and its extras, the frames the probe measured
# The 1x pose sheets (`<slug>.sig.x.json`, `<slug>.sig1.x.json`, ...): the probe measures their clips as well
# (N1, motion-b45 R5), so a pose re-render must restamp the marks too. Their HD twins (`.x.hd.json`) are left out:
# they mirror the 1x sheet and the probe never reads them.
POSE_SHEET_RE = r"^{slug}\.sig[0-9]*\.x\.json$"


def sheet_files(age, slug):
    """The installed sheet files a marks entry is measured against, in hashing order: the core sheet, its extras
    sheet when present, then the 1x pose sheets sorted by file name (plain code-point order, as the test sorts)."""
    import re
    d = os.path.join(UNITS_DIR, age)
    core = os.path.join(d, SHEET_FILES[0].format(slug=slug))
    if not os.path.exists(core):
        raise FileNotFoundError(f"{core}: no installed sheet to measure the marks of {slug} against")
    out = [core]
    extras = os.path.join(d, SHEET_FILES[1].format(slug=slug))
    if os.path.exists(extras):
        out.append(extras)
    pose = re.compile(POSE_SHEET_RE.format(slug=re.escape(slug)))
    out += [os.path.join(d, n) for n in sorted(os.listdir(d)) if pose.match(n)]
    return out


def sheet_hash(age, slug):
    """The installed sheets a marks entry was measured against: sha256 over the bytes of the unit's 1x core sheet
    JSON, its extras sheet JSON when it has one, and its 1x pose sheet JSONs (see `sheet_files`), first 16 hex
    digits. A re-render rewrites them, so a test (`tests/integrity/levelMarksStale.test.ts`) fails when a sheet
    changes and its marks are not measured again."""
    import hashlib
    h = hashlib.sha256()
    for p in sheet_files(age, slug):
        with open(p, "rb") as fh:
            h.update(fh.read())
    return h.hexdigest()[:16]


def merge_entries(age, entries):
    """Replaces (or adds) these units' entries in the age's marks bundle, each stamped with the hash of the installed
    sheet it was measured against (the install copies the sheet first); the other units stay."""
    b = read_bundle(age)
    units = dict(b["units"])
    for slug, e in entries.items():
        units[slug] = {**{k: v for k, v in e.items() if k != "sheet"}, "sheet": sheet_hash(age, slug)}
    return write_bundle(age, units)


def install_entry(slug, out_dir, age):
    """render_all / render_industrial install: merge the render's `<slug>.marks.json` into the bundle."""
    src = os.path.join(out_dir, f"{slug}.marks.json")
    if not os.path.exists(src):
        return None
    with open(src) as fh:
        e = json.load(fh)
    p = merge_entries(age, {slug: e})
    print(f"  merged {slug} marks into {os.path.relpath(p, REPO)}", flush=True)
    return p
