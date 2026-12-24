"""Drop-only pose sheets (ART-2, 2026-12-24).

The signature and formation poses (`pipeline.POSE_CLIPS` and their aimed variants, such as the kneeling shot's
`kneel_shot_up45`) play only on the content of a signature drop, so they are kept out of the extras sheet every battle
loads: drop N's poses go into `<slug>.sig<N>.x.png/.json` (and `.x.hd`), which the game loads only on content that
carries drop N, and poses no drop owns yet into `<slug>.sig.x`, loaded only on a pose's first use. Which drop owns a
unit's poses comes from `art/blender/pose_drops.gen.json` (written from the content by `tests/integrity/poseDrops.test.ts`):
the first drop that gives the unit a signature, or a per-clip exception. A skin's poses follow its unit.

A pose frame may name a core or extras frame (no pixels of its own: the game merges the pose sheet after them); a core
or extras clip never names a pose sheet's frame, and one pose sheet never names another's.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TABLE = os.path.join(HERE, "pose_drops.gen.json")
AIMS = ("up45", "up70", "down")


def load_table(path=TABLE):
    """{"units": {slug: drop}, "clips": {slug: {clip: drop}}} (empty when the table is not generated yet)."""
    if not os.path.exists(path):
        return {"units": {}, "clips": {}}
    with open(path) as fh:
        t = json.load(fh)
    return {"units": t.get("units", {}), "clips": t.get("clips", {})}


def base_of(clip):
    """The clip an aimed variant aims (`kneel_shot_up45` -> `kneel_shot`), else the clip itself."""
    m = re.match(r"^(.+)_(up45|up70|down)$", clip)
    return m.group(1) if m else clip


def unit_of(slug):
    """A skin's unit (`fusilier@toy_soldier` -> `fusilier`)."""
    return slug.split("@")[0]


def sheet_of(slug, clip, pose_clips, table):
    """The pose sheet a clip of `slug` goes into (`sig<N>`, or `sig` when no drop owns it yet), or None for a clip that
    is not a pose (core or extras)."""
    base = base_of(clip)
    if base not in pose_clips:
        return None
    unit = unit_of(slug)
    drop = table["clips"].get(unit, {}).get(base, table["units"].get(unit))
    return "sig" if drop is None else f"sig{int(drop)}"


def drop_of(sheet):
    """The drop a pose sheet's name says (`sig2` -> 2), or None for `sig`."""
    m = re.match(r"^sig(\d+)$", sheet)
    return int(m.group(1)) if m else None


def file_names(file_slug, sheet):
    """The four files of a pose sheet: 1x and HD, JSON and PNG."""
    return [f"{file_slug}.{sheet}.x{hd}.{ext}" for hd in ("", ".hd") for ext in ("json", "png")]


def stale_files(directory, file_slug):
    """Every installed or rendered pose sheet file of a sheet (`<file_slug>.sig*.x*.{json,png}`)."""
    if not os.path.isdir(directory):
        return []
    pat = re.compile(rf"^{re.escape(file_slug)}\.sig\d*\.x(\.hd)?\.(json|png)$")
    return sorted(f for f in os.listdir(directory) if pat.match(f))
