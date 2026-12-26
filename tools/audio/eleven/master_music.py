"""Masters a generated music take into a game cue with a seamless loop (queue item 53).

The game plays a cue from its start and then loops [loopStart, loopStart + loopLength) (`src/audio/musicEngine.ts`),
and the manifest promises that any window of that length a little later also loops (the decoders' start padding).
For a loop window [a, b) found by `music_loop.py`:

- the `xfade_s` before b are an equal-power cross-fade from the take into the `xfade_s` before a, so at b the music
  arrives exactly where it was at a, and the jump back to a continues it;
- after b the file holds `margin_s` of the music after a, so a window shifted by up to the margin still loops;
- everything before a stays: it plays once, as the cue's intro.

Then the cue is mastered: a 30 Hz high pass, an optional EQ (an ffmpeg filter string), its integrated loudness over
the loop brought to `--lufs` (music sits under the effects: about -21 LUFS, queue item 53), and a look-ahead limiter
at `--ceiling` dBTP checked on the 4x oversampled peak. The seam is measured as analyze.py does: the audio one loop
apart, inside the margin, must match.

`--whole` masters a take to play through once instead (no loop window, P7: the menu pool's takes, `music.ts`): the
same high pass, EQ, loudness (integrated over the whole take) and limiter, the trailing silence cut and the last
`--fade-out` seconds faded, so the take's own ending stays.

Usage: python master_music.py take.mp3 --a 12.34 --b 70.12 --out cue.wav [--xfade 0.3] [--lufs -21] [--eq "..."]
       python master_music.py take.mp3 --whole --out take.wav [--fade-out 1.5] [--lufs -21] [--eq "..."]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402


def best_jump(x: np.ndarray, a: int, b: int, search: int) -> int:
    """Shift (samples, |s| <= search) of the loop end that best lines the waveform before b up with the one before
    a (mono, 40 ms), so the cross-fade sums in phase."""
    m = A.mono(x)
    w = int(0.04 * A.SR)
    ref = m[a - w : a]
    best, best_s = -2.0, 0
    for s in range(-search, search + 1, 4):
        seg = m[b + s - w : b + s]
        c = float(np.dot(ref, seg) / (np.linalg.norm(ref) * np.linalg.norm(seg) + 1e-12))
        if c > best:
            best, best_s = c, s
    return best_s


def make_loop(x: np.ndarray, a: int, b: int, xf: int, margin: int) -> np.ndarray:
    """The take up to b, the last `xf` samples cross-faded into the ones before a, then `margin` samples of the
    music after a."""
    t = np.linspace(0, np.pi / 2, xf)
    fo, fi = np.cos(t), np.sin(t)
    if x.ndim == 2:
        fo, fi = fo[:, None], fi[:, None]
    out = x[: b + margin].copy()
    out[b - xf : b] = x[b - xf : b] * fo + x[a - xf : a] * fi
    out[b : b + margin] = x[a : a + margin]
    return out


def seam_error_db(y: np.ndarray, a: int, length: int, margin: int) -> float:
    """RMS of (the margin after the loop end minus the same span after the loop start), in dB under the music."""
    p = A.mono(y[a : a + margin])
    q = A.mono(y[a + length : a + length + margin])
    n = min(len(p), len(q))
    return float(20 * np.log10((np.sqrt(np.mean((p[:n] - q[:n]) ** 2)) + 1e-12) / (np.sqrt(np.mean(p[:n] ** 2)) + 1e-12)))


def master_whole(args: argparse.Namespace, x: np.ndarray, chain: str) -> int:
    """A take that plays through once: trailing silence (under -60 dBFS) cut, the end faded, the loudness over the
    whole take brought to --lufs, the limiter at --ceiling."""
    m = np.abs(A.mono(x))
    loud = np.where(m > 10 ** (-60 / 20))[0]
    end = int(loud[-1]) + int(0.05 * A.SR) if len(loud) else len(x)
    y = x[: min(end, len(x))].copy()
    if args.fade_in > 0:
        n = int(args.fade_in * A.SR)
        y[:n] *= np.linspace(0, 1, n)[:, None]
    n = min(int(args.fade_out * A.SR), len(y))
    if n > 0:
        y[-n:] *= (np.cos(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]
    for _ in range(3):
        y = y * 10 ** ((args.lufs - A.integrated_lufs(y)) / 20)
        y = A.limit(y, args.ceiling - 0.5, lookahead_s=0.003, release_s=0.15)
    info = {
        "take": args.take.name,
        "seconds": round(len(y) / A.SR, 6),
        "whole": True,
        "integrated_file": round(A.integrated_lufs(y), 2),
        "lra": round(A.loudness_range(y), 1),
        "true_peak": round(A.true_peak(y), 2),
        "bands": {k: round(v, 1) for k, v in A.band_energy(y).items()},
        "eq": chain,
    }
    A.encode_wav(args.out, y)
    args.out.with_suffix(".json").write_text(json.dumps(info, indent=1))
    print(json.dumps(info))
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("take", type=Path)
    ap.add_argument("--a", type=float, help="loop start, seconds")
    ap.add_argument("--b", type=float, help="loop end, seconds")
    ap.add_argument("--whole", action="store_true", help="no loop: master the take to play through once")
    ap.add_argument("--fade-out", type=float, default=1.5, help="with --whole: fade the last seconds (after the trailing silence is cut)")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--xfade", type=float, default=0.3)
    ap.add_argument("--margin", type=float, default=0.3)
    ap.add_argument("--lufs", type=float, default=-21.0)
    ap.add_argument("--ceiling", type=float, default=-1.5)
    ap.add_argument("--eq", default="")
    ap.add_argument("--fade-in", type=float, default=0.0, help="fade in the intro (seconds)")
    args = ap.parse_args(argv)

    x = A.decode(args.take, channels=2)
    chain = "highpass=f=30:poles=2" + (f",{args.eq}" if args.eq else "")
    x = A.filt(x, chain)
    if args.whole:
        return master_whole(args, x, chain)
    if args.a is None or args.b is None:
        raise SystemExit("--a and --b are required without --whole")
    a, b = int(round(args.a * A.SR)), int(round(args.b * A.SR))
    xf, margin = int(args.xfade * A.SR), int(args.margin * A.SR)
    if b + margin > len(x):
        raise SystemExit("the loop end plus the margin runs past the take")
    shift = best_jump(x, a, b, int(0.012 * A.SR))
    b += shift
    y = make_loop(x, a, b, xf, margin)
    if args.fade_in > 0:
        n = int(args.fade_in * A.SR)
        y[:n] *= np.linspace(0, 1, n)[:, None]
    length = b - a
    loop = y[a : a + length]
    for _ in range(3):
        y = y * 10 ** ((args.lufs - A.integrated_lufs(y[a : a + length])) / 20)
        y = A.limit(y, args.ceiling - 0.5, lookahead_s=0.003, release_s=0.15)
    tp = A.true_peak(y)
    info = {
        "take": args.take.name,
        "seconds": round(len(y) / A.SR, 6),
        "loopStart": round(a / A.SR, 6),
        "loopLength": round(length / A.SR, 6),
        "jump_shift_ms": round(1000 * shift / A.SR, 2),
        "integrated_loop": round(A.integrated_lufs(y[a : a + length]), 2),
        "integrated_file": round(A.integrated_lufs(y), 2),
        "lra": round(A.loudness_range(loop), 1),
        "true_peak": round(tp, 2),
        "seam_error_db": round(seam_error_db(y, a, length, margin), 1),
        "bands": {k: round(v, 1) for k, v in A.band_energy(y).items()},
        "eq": chain,
    }
    A.encode_wav(args.out, y)
    args.out.with_suffix(".json").write_text(json.dumps(info, indent=1))
    print(json.dumps(info))
    return 0


if __name__ == "__main__":
    sys.exit(main())
