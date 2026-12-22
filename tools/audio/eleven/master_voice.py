"""Masters the announcer's lines (queue item 54) and measures their delivery.

For every take under `<takes>/vo/<voice>/<line>/` (as `fetch.py` lays them out):

- the delivery numbers that stand in for listening (AUD-6, text-to-speech prosody): the median pitch, the pitch range
  (5th to 95th percentile, semitones), how much of the line is voiced, and its length;
- the master: a 70 Hz high pass, trimmed to 15 ms before the first syllable and 60 ms after the last (20 ms fades),
  its loudest 200 ms window at `--lufs` (about where the narrator's lines sit: they are mastered to -16 LUFS
  integrated, about -12 in their loudest window), under a -1.5 dBTP limiter;
- the countdown take ("Three... Two... One... FIGHT!") is mastered as one piece, so the build-up keeps its levels,
  then cut into its four words at the pauses, and laid out again on the game's countdown grid (700 ms a step,
  `COUNTDOWN_STEP_MS` in `src/app/controller.ts`) for listening.

Writes `<out>/<voice>/<line>.<generation>.wav` (and `countdown_3/2/1/fight`), `<out>/<voice>/countdown_grid.<generation>.wav`
and `<out>/index.json`.

Usage: python master_voice.py <takes dir> --out <dir> [--lufs -12]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402

STEP_S = 0.7
WORDS = ["countdown_3", "countdown_2", "countdown_1", "countdown_fight"]


def f0_track(x: np.ndarray, fmin: float = 60, fmax: float = 500, thresh: float = 0.25) -> np.ndarray:
    """Pitch per 40 ms frame (10 ms hop) by YIN (the cumulative-mean-normalised difference function, first dip under
    `thresh`), which avoids the octave errors of a plain autocorrelation peak; 0 where unvoiced."""
    n, hop = int(0.04 * A.SR), int(0.01 * A.SR)
    lo, hi = int(A.SR / fmax), int(A.SR / fmin)
    w = n - hi
    out = []
    peak = float(np.max(np.abs(x))) + 1e-12
    for s in range(0, len(x) - n, hop):
        fr = x[s : s + n]
        if np.sqrt(np.mean(fr[:w] ** 2)) < peak * 0.03:
            out.append(0.0)
            continue
        base = fr[:w]
        d = np.array([np.sum((base - fr[t : t + w]) ** 2) for t in range(hi + 1)])
        cm = np.cumsum(d[1:])
        dn = np.ones_like(d)
        dn[1:] = d[1:] * np.arange(1, hi + 1) / np.maximum(cm, 1e-12)
        cand = np.nonzero(dn[lo:] < thresh)[0]
        if len(cand) == 0:
            out.append(0.0)
            continue
        t = lo + int(cand[0])
        while t + 1 <= hi and dn[t + 1] < dn[t]:
            t += 1
        if 1 <= t < hi:
            a, b, c = dn[t - 1], dn[t], dn[t + 1]
            den = a - 2 * b + c
            t = t + (0.5 * (a - c) / den if den != 0 else 0.0)
        out.append(A.SR / t)
    return np.array(out)


def delivery(x: np.ndarray) -> dict:
    f0 = f0_track(x)
    v = f0[f0 > 0]
    if len(v) < 5:
        return {"f0_median": 0, "range_st": 0, "voiced": round(len(v) / max(1, len(f0)), 2)}
    st = 12 * np.log2(v / np.median(v))
    return {"f0_median": round(float(np.median(v)), 1), "range_st": round(float(np.percentile(st, 95) - np.percentile(st, 5)), 1), "voiced": round(len(v) / len(f0), 2)}


def trim(x: np.ndarray, pre: float = 0.015, post: float = 0.06) -> np.ndarray:
    env = A.envelope_db(x, 0.005)
    above = np.nonzero(env > float(np.max(env)) - 45)[0]
    if len(above) == 0:
        return x
    s = max(0, int(above[0]) * 240 - int(pre * A.SR))
    e = min(len(x), (int(above[-1]) + 1) * 240 + int(post * A.SR))
    y = x[s:e].copy()
    f = int(0.02 * A.SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    return y


def level(x: np.ndarray, lufs: float) -> np.ndarray:
    y = x
    for _ in range(3):
        y = y * 10 ** ((lufs - A.max_window_lufs(y)) / 20)
        y = A.limit(y, -2.0, lookahead_s=0.003, release_s=0.08)
    return y


def split_words(x: np.ndarray, n: int = 4) -> list[np.ndarray]:
    """Cuts at the n-1 longest pauses (envelope 32 dB under the peak for 80 ms or more)."""
    env = A.envelope_db(x, 0.01)
    quiet = env < float(np.max(env)) - 32
    runs, s = [], None
    for i, q in enumerate(quiet):
        if q and s is None:
            s = i
        if (not q or i == len(quiet) - 1) and s is not None:
            if i - s >= 8:
                runs.append((i - s, s, i))
            s = None
    cuts = sorted(sorted(runs, reverse=True)[: n - 1], key=lambda r: r[1])
    bounds = [0] + [((a + b) // 2) * int(0.01 * A.SR) for _, a, b in cuts] + [len(x)]
    return [trim(x[bounds[k] : bounds[k + 1]], 0.008, 0.05) for k in range(len(bounds) - 1)]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("takes", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--lufs", type=float, default=-12.0)
    args = ap.parse_args(argv)
    index: dict = {}
    for f in sorted((args.takes / "vo").rglob("*.mp3")):
        voice, line, gen = f.parent.parent.name, f.parent.name, f.stem
        x = A.filt(A.mono(A.decode(f)), "highpass=f=70:poles=2,highpass=f=70:poles=2")
        d = delivery(trim(x))
        y = level(trim(x), args.lufs)
        od = args.out / voice
        od.mkdir(parents=True, exist_ok=True)
        A.encode_wav(od / f"{line}.{gen}.wav", y)
        row = {"voice": voice, "line": line, "take": gen, "seconds": round(len(y) / A.SR, 3), "max200": round(A.max_window_lufs(y), 1), "true_peak": round(A.true_peak(y), 1), **d}
        if line == "countdown":
            words = split_words(y)
            row["words"] = [round(len(w) / A.SR, 3) for w in words]
            grid = np.zeros(int((STEP_S * 3 + 1.2) * A.SR))
            step, fade = int(STEP_S * A.SR), int(0.04 * A.SR)
            for k, w in enumerate(words[:4]):
                A.encode_wav(od / f"{WORDS[k]}.{gen}.wav", w)
                at = k * step
                if k < 3 and len(w) > step:
                    # the game cuts a line with a short fade when the next one starts (narrator.ts)
                    w = w[:step].copy()
                    w[-fade:] *= np.linspace(1, 0, fade)
                m = min(len(w), len(grid) - at)
                grid[at : at + m] += w[:m]
            A.encode_wav(od / f"countdown_grid.{gen}.wav", grid)
        index[f"{voice}/{line}/{gen}"] = row
        print(" ".join(f"{k}={v}" for k, v in row.items()))
    (args.out / "index.json").write_text(json.dumps(index, indent=1, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
