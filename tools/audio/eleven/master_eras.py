"""Masters the era ambience beds and their one-shots (item 55 audit 2, P7 step 3b; `eras.json`).

Per era (a recorded sound group, `install_rec.py`):

- the bed: a take generated as a 30 s seamless loop, mono, high-passed at 90 Hz, its distant events squeezed (a slow
  compressor on the 50 ms level, 3:1 above the bed's median level + 4 dB) so no single event stands out on the
  hundredth pass, levelled to `bed_lufs` (the old battle ambience's loop), and given `margin_s` on both sides from
  its own wrap (every step circular, the wrap cross-faded if it still clicks), so the clip is margin + loop +
  margin and the loop window is [margin, 30 s];
- the one-shots: two takes per event, cut to 2.6 s with a fade, high-passed at 120 Hz, the far ones low-passed
  (`far`, Hz), levelled so their loudest 200 ms sit `event_over_bed_lu` over the bed's integrated loudness.

Writes `<out>/<group>/index.json` and `<id>.<k>.wav`, the layout `install_rec.py` installs. The shipped powder,
machine and Future sheets were then remastered for phones by `remaster_eras.py` (A2 of the R4 review): if the takes
are mastered again with this script, run that remaster on the result too (pointing `SOURCE_SHEETS` at the new
sheets), or the phone tilt, the layers and the bright zap are lost.
Usage: python master_eras.py --takes <takes dir> --out <masters dir> [--spec eras.json]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402
from remaster_eras import cfilt, fix_seam, seam_clicks  # noqa: E402

SR = A.SR


def squeeze(x: np.ndarray, over_db: float = 4.0, ratio: float = 3.0) -> np.ndarray:
    w = int(0.05 * SR)
    lvl = 10 * np.log10(np.convolve(x * x, np.ones(w) / w, mode="same") + 1e-12)
    thr = float(np.median(lvl)) + over_db
    want = np.where(lvl > thr, (thr - lvl) * (1 - 1 / ratio), 0.0)
    # attack 50 ms, release 400 ms on the gain (dB)
    g = np.zeros_like(want)
    a, r = np.exp(-1 / (0.05 * SR)), np.exp(-1 / (0.4 * SR))
    cur = 0.0
    for i, t in enumerate(want):
        k = a if t < cur else r
        cur = k * cur + (1 - k) * t
        g[i] = cur
    return x * 10 ** (g / 20)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--takes", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--spec", type=Path, default=Path(__file__).resolve().parent / "eras.json")
    args = ap.parse_args(argv)
    spec = json.loads(args.spec.read_text())
    find = lambda gen: next(args.takes.rglob(f"{gen}.mp3"))  # noqa: E731
    m = int(spec["margin_s"] * SR)
    for group, era in spec["eras"].items():
        od = args.out / group
        od.mkdir(parents=True, exist_ok=True)
        index: dict = {}
        bed_id, gen = era["bed"]
        # every step on the loop runs round its wrap (three copies, the middle kept), and a wrap that still steps or
        # sparkles over the loop's own 99.9th percentile gets the 40 ms equal-power cross-fade (A3 of the R4 review:
        # the old non-circular high-pass and squeeze made the machine bed click every 30 s)
        x = cfilt(A.mono(A.decode(find(gen))), "highpass=f=90:poles=2")
        n = len(x)
        x = squeeze(np.concatenate([x, x, x]))[n : 2 * n]
        if seam_clicks(x):
            x = fix_seam(x)
        x = x * 10 ** ((spec["bed_lufs"] - A.integrated_lufs(x)) / 20)
        clip = np.concatenate([x[-m:], x, x[:m]])
        A.encode_wav(od / f"{bed_id}.0.wav", clip)
        index[bed_id] = {"variants": [gen], "loop": [round(m / SR, 5), round(len(x) / SR, 5)], "lra": round(A.loudness_range(x), 1), "lufs": round(A.integrated_lufs(x), 1)}
        target = spec["bed_lufs"] + spec["event_over_bed_lu"]
        for sid, gens in era["events"].items():
            for k, g in enumerate(gens):
                y = A.filt(A.mono(A.decode(find(g))), "highpass=f=120:poles=2")
                if sid in spec.get("far", {}):
                    y = A.filt(y, f"lowpass=f={spec['far'][sid]}:poles=2")
                a = np.abs(y)
                on = int(np.argmax(a > a.max() * 0.05))
                y = y[max(0, on - int(0.01 * SR)) :][: int(2.6 * SR)].copy()
                n = int(0.3 * SR)
                y[-n:] *= np.linspace(1, 0, n) ** 2
                y = y * 10 ** ((target - A.max_window_lufs(y)) / 20)
                y = A.limit(y, -3.0)
                A.encode_wav(od / f"{sid}.{k}.wav", y)
            index[sid] = {"variants": gens}
        (od / "index.json").write_text(json.dumps(index, indent=1))
        print(group, json.dumps({k: (v.get("lra"), v.get("lufs"), v.get("loop")) for k, v in index.items() if "loop" in v}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
