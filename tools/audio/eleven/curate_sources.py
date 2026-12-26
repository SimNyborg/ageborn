"""Cuts curated ElevenLabs takes into the source files the effect recipes layer (item 55 audit 2, P7).

The in-house effects are rendered by `sfx/render_sfx.py` from the recipes in `sfx/sounds*.py`. Where a recipe needs a
recorded body (a flintlock's report, a blast, a machine gun's burst, a wooden token), it reads a source file from
`tools/audio/sources/<set>/<family>.<k>.flac` through `kit.take()`. This script makes those files from the takes a
recipe JSON keeps: mono, 48 kHz, 16-bit FLAC, the leading silence cut to 3 ms before the first sound above -40 dB
of the peak, the tail cut where it falls 60 dB under the peak (or at `max_s`) with a short fade, the peak at -1 dBFS.
The level and colour are the recipe's to set; the source keeps the take's own shape.

Recipe JSON: {"set": "p7", "families": {"<family>": {"max_s": 0.6, "takes": ["<generation id>", ...]}}}
Usage: python curate_sources.py <recipe.json> --takes <takes dir> [--root <repo>]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402

ROOT = Path(__file__).resolve().parents[3]


def cut(x: np.ndarray, max_s: float | None, fade_s: float = 0.02) -> np.ndarray:
    a = np.abs(x)
    pk = float(a.max()) or 1.0
    on = int(np.argmax(a > pk * 10 ** (-40 / 20)))
    x = x[max(0, on - int(0.003 * A.SR)) :]
    env = A.envelope_db(x, 0.005)
    loud = np.where(env > env.max() - 60)[0]
    end = min(len(x), (int(loud[-1]) + 4) * int(0.005 * A.SR)) if len(loud) else len(x)
    if max_s:
        end = min(end, int(max_s * A.SR))
    y = x[:end].copy()
    n = min(int(fade_s * A.SR), len(y))
    y[-n:] *= np.linspace(1, 0, n) ** 2
    return y * (10 ** (-1 / 20) / (np.abs(y).max() or 1.0))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("recipe", type=Path)
    ap.add_argument("--takes", type=Path, required=True)
    ap.add_argument("--root", type=Path, default=ROOT)
    args = ap.parse_args(argv)
    import soundfile as sf  # the render venv's (tools/audio/requirements.txt)

    spec = json.loads(args.recipe.read_text())
    out = args.root / "tools" / "audio" / "sources" / spec["set"]
    out.mkdir(parents=True, exist_ok=True)
    keep = set()
    for fam, f in spec["families"].items():
        for k, gen in enumerate(f["takes"]):
            src = next(args.takes.rglob(f"{gen}.mp3"))
            y = cut(A.decode(src, channels=1), f.get("max_s"))
            name = f"{fam}.{k}.flac"
            sf.write(out / name, y, A.SR, subtype="PCM_16")
            keep.add(name)
            print(f"  {name}: {len(y) / A.SR:.3f} s from {gen}")
    for p in out.glob("*.flac"):
        if p.name not in keep:
            p.unlink()
    total = sum((out / n).stat().st_size for n in keep)
    print(f"{len(keep)} sources, {total / 1024:.0f} KB in {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
