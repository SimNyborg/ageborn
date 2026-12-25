"""A strip's skyline (job 6, owner item 56): the highest point of its art and of the props drawn on it, in lu above the
ground line. The runtime fits the far and mid strips under the HUD band on short screens by it (layers.json `top`;
backdropView `bandFit`). Numpy only: the render writes it for new scenes, and `migrate()` adds it to installed ones.

usage (installed scenes): python skyline.py [--write]
"""
import json
import os
import sys

import numpy as np

FRAMES = {"back": {"yTop": -600.0, "ppl": 0.7}, "far": {"yTop": -560.0, "ppl": 0.9}, "mid": {"yTop": -300.0, "ppl": 1.2}}
LAYERS = ("far", "mid")


def strip_top(arr, layer, min_alpha=0.5):
    """lu above the ground line of a strip's highest opaque row (0 when it is empty)."""
    a = arr[..., 3] if arr.ndim == 3 else arr
    rows = np.nonzero((a > min_alpha).any(axis=1))[0]
    if len(rows) == 0:
        return 0.0
    f = FRAMES[layer]
    return -(f["yTop"] + rows[0] / f["ppl"])


def _names(v):
    """A sprite's frame list, with the compact range "a_0-3" expanded (common.frame_range)."""
    import re
    if isinstance(v, str):
        m = re.fullmatch(r"(.*_)(\d+)-(\d+)", v)
        return [f"{m.group(1)}{i}" for i in range(int(m.group(2)), int(m.group(3)) + 1)] if m else [v]
    return list(v or [])


def sprite_tops(sprites, frames):
    """{layer: lu above the ground line of its props' highest point}: loops and bobs at their anchors (a bob's lift
    added), paths along their keys with each group member's offset; emitters are left out (smoke may rise behind the
    HUD)."""
    out = {}
    for sp in sprites or []:
        layer = sp.get("layer")
        kind = sp.get("kind")
        if kind == "emit" or layer not in FRAMES:
            continue
        tops = []
        if kind in ("loop", "bob"):
            at = sp.get("at") or [0, 0]
            amp = sp.get("amp", [0, 3])
            lift = abs(float(amp[1] if isinstance(amp, list) else amp)) if kind == "bob" else 0.0
            for name in _names(sp.get("frames")):
                fr = frames.get(name)
                if fr:
                    tops.append(-float(at[1]) + lift + fr[5] * fr[3] / fr[6])
        elif kind == "path":
            ys = [float(k[2]) for k in sp.get("keys", []) if len(k) >= 4 and float(k[3]) > 0.05]
            for m in sp.get("group", []):
                names = _names(m.get("frames"))
                dy = float(m.get("dy", 0))
                for name in names:
                    fr = frames.get(name)
                    if fr and ys:
                        tops.append(-(min(ys) + dy) + fr[5] * fr[3] / fr[6])
        if tops:
            out[layer] = max(out.get(layer, 0.0), max(tops))
    return out


def frames_of(doc):
    """layers.json props frames as name -> [x, y, w, h, ax, ay, ppl]."""
    fr = ((doc.get("props") or {}).get("frames") or {})
    out = {}
    for k, v in fr.items():
        if isinstance(v, list) and len(v) >= 7:
            out[k] = [float(n) for n in v[:7]]
        elif isinstance(v, dict):
            out[k] = [float(v.get(n, d)) for n, d in (("x", 0), ("y", 0), ("w", 0), ("h", 0), ("ax", 0.5), ("ay", 1), ("ppl", 1))]
    return out


def tops_for(doc, arrays):
    """{layer: rounded top} for a scene's far and mid strips from their RGBA arrays and its props."""
    sp = sprite_tops((doc.get("props") or {}).get("sprites"), frames_of(doc))
    out = {}
    for layer in LAYERS:
        if layer not in doc or layer not in arrays:
            continue
        t = max(strip_top(arrays[layer], layer), sp.get(layer, 0.0))
        out[layer] = int(round(t + 0.49))
    return out


def migrate(root, write=False, log=print):
    """Adds each installed scene's far and mid `top` to its layers.json (the strips and props read from disk)."""
    from PIL import Image
    changed = []
    for age in sorted(os.listdir(root)):
        ad = os.path.join(root, age)
        if not os.path.isdir(ad):
            continue
        for sid in sorted(os.listdir(ad)):
            d = os.path.join(ad, sid)
            p = os.path.join(d, "layers.json")
            if not os.path.exists(p):
                continue
            text = open(p).read()
            doc = json.loads(text)
            arrays = {}
            for layer in LAYERS:
                if layer in doc:
                    im = Image.open(os.path.join(d, doc[layer]["image"])).convert("RGBA")
                    arrays[layer] = np.asarray(im, dtype=np.float32) / 255.0
            tops = tops_for(doc, arrays)
            for layer, t in tops.items():
                doc[layer]["top"] = t
            new = json.dumps(doc, separators=(",", ":"))
            log(f"{age}.{sid}: " + ", ".join(f"{k} {v}" for k, v in tops.items()) + ("" if new == text else "  (changed)"))
            if new != text:
                changed.append(f"{age}.{sid}")
                if write:
                    with open(p, "w") as fh:
                        fh.write(new)
    return changed


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(here))))
    ch = migrate(os.path.join(repo, "public", "art", "backdrops"), write="--write" in sys.argv)
    print(f"{len(ch)} scenes {'written' if '--write' in sys.argv else 'would change'}")
