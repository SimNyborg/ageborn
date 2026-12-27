"""The primed anchors of signature drop 3 (DESIGN A18.17.18 "Primed"; PLAN-3 6.9, ART-3): where the one shared glint
sits on each primed card, measured on the card's own rig, frame by frame, without Cycles.

The five primed cards are the Dive Bomber, the Strafer, the EMP Saboteur, the Clock Titan and the Sky Hermit, plus the
Grandfather Clock skin of the Clock Titan. Each anchor is a point on a joint of the model (the place the cycle lives:
the bomb under the Dive Bomber's belly, the Strafer's nose guns, the Saboteur's backpack coil, the hub of the Clock
Titan's clock halo (its chest dial is edge-on and behind the blade at rest), the Sky Hermit's orb). The tool adds a tracker for that point to the unit's own build (the shipped scripts and
sheets are untouched: no live sheet changes), runs the unit's real setup up to the render step (`anchors_only.py`'s
probe, `render.PROBE_ONLY`), and writes:

- `art/blender/primed_anchors.gen.json`: per sheet, its card, the anchor's joint and point, the rest anchor (the idle's
  first frame, screen lu from the feet, x along the facing, y up) and the anchor on every unique frame of every clip;
- `src/render/primedAnchors.gen.ts`: the rest anchor per card as the view's glint reads it (from the hit centre, in
  shares of the body height measured from the head anchor, x along the facing, y up); `signatureFeel.ts` reads it as
  `PRIMED_ANCHORS` (route 1 of `docs/requests/d3-art-primed-anchors.md`; `render` may not import `visuals`).

Usage (from the repository root; nothing is rendered, about 5 s a unit):
  .venv-blender/bin/python art/blender/primed_anchors.py            # write both files
  .venv-blender/bin/python art/blender/primed_anchors.py --check    # fail if either file is out of date
"""
import argparse
import json
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

OUT_JSON = os.path.join(HERE, "primed_anchors.gen.json")
OUT_TS = os.path.join(REPO, "src", "render", "primedAnchors.gen.ts")

# sheet slug -> (card id, joint, character-space point at rest, what it marks)
PRIMED = {
    "dive_bomber": ("dive_bomber", "bomb", (2.0, 0.0, 9.0), "the bomb under its belly"),
    "star_fighter": ("star_fighter", "gun", (20.0, -9.0, 19.0), "its nose guns, behind the muzzle"),
    "emp_saboteur": ("emp_saboteur", "ring", (-19.0, 6.0, 47.0), "the hub of its backpack coil"),
    "chrono_titan": ("chrono_titan", "halo", (-30.0, 12.0, 140.0), "the hub of the clock halo behind its shoulders"),
    "chrono_titan@grandfather_clock": ("chrono_titan", "halo", (-30.0, 12.0, 140.0), "the hub of its ivory clock halo"),
    "gravity_sage": ("gravity_sage", "orb", (2.0, None, None), "the orb it holds out (the pulse's source)"),
}


def _point(mod, slug, spec):
    """The anchor point in character space (the Sky Hermit's orb is read from the script's ORB)."""
    _, joint, p, _ = spec
    if slug == "gravity_sage":
        return joint, tuple(mod.ORB)
    return joint, p


def measure(slug, points=None):
    """{clip: [[x, y] per unique frame]} of the anchor, and the unit's ANCHORS and HEIGHT_LU. With `points`
    ({tracker: (joint, point)}) it measures those instead and returns {tracker: clips} (`deck_anchors.py`)."""
    from ageborn_art import skins
    mod = skins.load(slug)
    if points is None:
        joint, point = _point(mod, slug, PRIMED[slug])
        want = {"primed": (joint, point)}
    else:
        want = points
    base_build = mod.build

    def build(rig):
        base_build(rig)
        for name, (j, pt) in want.items():
            rig.track(name, j, pt)
    mod.build = build
    # anchors_only.probe_unit imports `units.<slug>`: hand it the (skin) module directly
    from ageborn_art import pipeline, render
    with tempfile.TemporaryDirectory() as tmp:
        render.PROBE_ONLY = True
        try:
            pipeline.run_unit(mod, tmp, os.path.join(tmp, "_frames"), log=lambda *a, **k: None, previews=False, v3=True)
        except render.ProbeOnly as done:
            tracks = done.tracks
        else:
            raise RuntimeError(f"{slug}: run_unit returned without reaching the render step")
        finally:
            render.PROBE_ONLY = False
            mod.build = base_build
    by = {k: {name: [[round(v[0], 2), round(v[1], 2)] for v in t[k]] for name, t in tracks.items() if k in t} for k in want}
    if points is not None:
        return by, dict(mod.ANCHORS), mod.HEIGHT_LU
    return by["primed"], dict(mod.ANCHORS), mod.HEIGHT_LU, joint, point


def build_data():
    out = {}
    for slug, spec in PRIMED.items():
        clips, anchors, height, joint, point = measure(slug)
        rest = clips["idle"][0]
        hc = anchors["hitCenter"]
        h = abs(anchors["head"][1]) if abs(anchors["head"][1]) > 10 else 62
        out[slug] = {
            "card": spec[0], "marks": spec[3], "joint": joint, "point": [round(c, 2) for c in point],
            "restLu": rest, "share": [round((rest[0] - hc[0]) / h, 3), round((rest[1] - hc[1]) / h, 3)],
            "headLu": list(anchors["head"]), "hitCenterLu": list(anchors["hitCenter"]), "clips": clips,
        }
        print(f"{slug}: rest {rest} share {out[slug]['share']}", file=sys.stderr)
    return out


def render_json(data):
    lines = ["{", ' "note": "Generated by art/blender/primed_anchors.py (signature drop 3, ART-3). Do not edit by hand.",',
             ' "sheets": {']
    items = list(data.items())
    for i, (slug, d) in enumerate(items):
        lines.append(f'  {json.dumps(slug)}: {json.dumps(d, separators=(",", ":"))}' + ("," if i < len(items) - 1 else ""))
    lines += [" }", "}", ""]
    return "\n".join(lines)


def render_ts(data):
    cards, skins = {}, {}
    for slug, d in data.items():
        (skins if "@" in slug else cards)[slug if "@" in slug else d["card"]] = d
    rows = lambda m: "\n".join(f"  {k if k.isidentifier() else repr(k)}: [{d['share'][0]}, {d['share'][1]}], // {d['marks']}"
                               for k, d in m.items())
    return f"""/**
 * Generated by art/blender/primed_anchors.py (signature drop 3, ART-3; DESIGN A18.17.18 "Primed"). Do not edit by hand.
 *
 * The primed glint's anchor per card, measured on the card's rig at rest (the idle's first frame): from the view's hit
 * centre, as shares of the body height measured from the head anchor (x along the drawn facing, y up). The view's glint
 * reads it as `PRIMED_ANCHORS` (src/render/signatureFeel.ts). The per-frame anchors of every clip are in
 * art/blender/primed_anchors.gen.json.
 */
export const PRIMED_ANCHORS_ART: Readonly<Record<string, readonly [x: number, y: number]>> = {{
{rows(cards)}
}};

/** A skin's own anchor where its sheet differs from its card's (keyed by the skin sheet's slug). */
export const PRIMED_SKIN_ANCHORS_ART: Readonly<Record<string, readonly [x: number, y: number]>> = {{
{rows(skins)}
}};
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="fail if a generated file is out of date")
    args = ap.parse_args()
    data = build_data()
    js, ts = render_json(data), render_ts(data)
    if args.check:
        stale = [p for p, t in ((OUT_JSON, js), (OUT_TS, ts)) if not os.path.exists(p) or open(p).read() != t]
        if stale:
            sys.exit(f"out of date: {stale}")
        print("primed anchors up to date")
        return
    with open(OUT_JSON, "w") as fh:
        fh.write(js)
    with open(OUT_TS, "w") as fh:
        fh.write(ts)
    print(f"wrote {OUT_JSON} and {OUT_TS}")


if __name__ == "__main__":
    main()
