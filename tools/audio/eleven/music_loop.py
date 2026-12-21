"""Finds where a generated music take can loop (queue item 53), and describes its tempo, key and shape.

A generated cue is one through-composed take, so the game cannot loop the whole file as it loops the in-house cues.
This script finds a loop window [a, b) on the beat grid where jumping from b back to a continues the music: the beats
before b sound like the beats before a (and, where the take goes on, the beats after b like the beats after a).

1. Beat grid: spectral-flux onsets, tempo from their autocorrelation (a prior around `--bpm` breaks octave ties),
   phase from the strongest onsets.
2. Per beat: a 12-bin chroma (harmony) and 20 log-spaced band energies (timbre, density), plus its loudness.
3. Every pair (a, b) on whole bars, at least `--min-s` apart, ending before the take's closing cadence or fade, is
   scored by the cosine similarity of the 8 beats before each and the 4 after; the best few are printed.
4. Key: the chroma profile against the Krumhansl-Kessler major and minor profiles.

Usage: python music_loop.py take.mp3 [--bpm 100] [--min-s 40] [--json out.json]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402

NFFT, HOP = 4096, 1024
KK_MAJOR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
KK_MINOR = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]


def stft_mag(x: np.ndarray) -> np.ndarray:
    w = np.hanning(NFFT)
    n = 1 + (len(x) - NFFT) // HOP
    idx = np.arange(NFFT)[None, :] + HOP * np.arange(n)[:, None]
    return np.abs(np.fft.rfft(x[idx] * w, axis=1))


def analyse(path: Path, bpm_prior: float, min_s: float) -> dict:
    x2 = A.decode(path)
    x = A.mono(x2)
    S = stft_mag(x)
    f = np.fft.rfftfreq(NFFT, 1 / A.SR)
    fps = A.SR / HOP
    band = (f > 60) & (f < 8000)
    logS = np.log1p(1000 * S[:, band])
    flux = np.maximum(0, np.diff(logS, axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    flux = flux - np.convolve(flux, np.ones(16) / 16, mode="same")
    flux = np.maximum(flux, 0)
    # tempo
    ac = np.correlate(flux, flux, mode="full")[len(flux) - 1 :]
    lags = np.arange(len(ac))
    bpms = 60 * fps / np.maximum(lags, 1)
    ok = (bpms > 55) & (bpms < 190)
    prior = np.exp(-0.5 * (np.log2(bpms / bpm_prior) / 0.35) ** 2)
    score = ac * prior * ok
    lag = int(np.argmax(score))
    # refine the lag to sub-frame precision with a parabola
    if 1 <= lag < len(score) - 1:
        y0, y1, y2 = score[lag - 1], score[lag], score[lag + 1]
        d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2) if (y0 - 2 * y1 + y2) != 0 else 0.0
    else:
        d = 0.0
    beat_frames = lag + d
    bpm = 60 * fps / beat_frames
    # phase
    best_phase, best_val = 0.0, -1.0
    for ph in np.linspace(0, beat_frames, 48, endpoint=False):
        pos = np.round(np.arange(ph, len(flux) - 1, beat_frames)).astype(int)
        val = float(np.mean(flux[pos]))
        if val > best_val:
            best_val, best_phase = val, ph
    beats = np.arange(best_phase, len(flux) - 1, beat_frames)
    beat_t = beats / fps + (NFFT / 2) / A.SR
    # per-beat features
    chroma_bins = (f > 65) & (f < 4200)
    pc = (np.round(12 * np.log2(f[chroma_bins] / 440.0)) + 9) % 12
    pc = pc.astype(int)
    edges = np.geomspace(60, 12000, 21)
    bidx = np.digitize(f, edges) - 1
    feats_c, feats_b, loud = [], [], []
    for i in range(len(beats) - 1):
        s, e = int(beats[i]), max(int(beats[i]) + 1, int(beats[i + 1]))
        seg = S[s:e]
        p = (seg**2).mean(axis=0)
        ch = np.bincount(pc, weights=p[chroma_bins], minlength=12)
        feats_c.append(ch / (np.linalg.norm(ch) + 1e-12))
        bb = np.array([p[bidx == k].sum() for k in range(20)])
        lb = np.log10(bb + 1e-12)
        feats_b.append(lb)
        loud.append(10 * np.log10(p.sum() + 1e-12))
    C = np.array(feats_c)
    B = np.array(feats_b)
    B = (B - B.mean(axis=0)) / (B.std(axis=0) + 1e-9)
    L = np.array(loud)
    nb = len(L)
    # where the take closes: the last beat whose loudness is within 6 dB of the median of the loud part
    med = float(np.median(L[nb // 4 :])) if nb > 8 else float(np.median(L))
    live = np.nonzero(L > med - 6)[0]
    last_live = int(live[-1]) if len(live) else nb - 1
    # key
    prof = C.sum(axis=0)
    keys = []
    for r in range(12):
        keys.append((float(np.corrcoef(prof, np.roll(KK_MAJOR, r))[0, 1]), f"{NAMES[r]} major"))
        keys.append((float(np.corrcoef(prof, np.roll(KK_MINOR, r))[0, 1]), f"{NAMES[r]} minor"))
    keys.sort(reverse=True)

    def sim(i: int, j: int, w: int) -> float:
        """Mean cosine similarity of beats i..i+w and j..j+w (chroma and bands)."""
        if i < 0 or j < 0 or i + w > nb or j + w > nb:
            return np.nan
        c = float(np.mean(np.sum(C[i : i + w] * C[j : j + w], axis=1)))
        bi, bj = B[i : i + w].ravel(), B[j : j + w].ravel()
        b = float(np.dot(bi, bj) / (np.linalg.norm(bi) * np.linalg.norm(bj) + 1e-12))
        dl = float(np.mean(np.abs(L[i : i + w] - L[j : j + w])))
        return 0.5 * c + 0.5 * b - 0.03 * dl

    cands = []
    min_beats = int(min_s / (60 / bpm))
    for a in range(8, nb):
        for b in range(a + min_beats, last_live + 1):
            if (b - a) % 4:
                continue
            before = sim(a - 8, b - 8, 8)
            after = sim(a, b, 4)
            if np.isnan(before):
                continue
            sc = before if np.isnan(after) else 0.65 * before + 0.35 * after
            cands.append((sc, a, b))
    cands.sort(reverse=True)
    top = [{"score": round(s, 4), "a_beat": a, "b_beat": b, "a_s": round(float(beat_t[a]), 4), "b_s": round(float(beat_t[b]), 4), "length_s": round(float(beat_t[b] - beat_t[a]), 3), "bars": (b - a) // 4} for s, a, b in cands[:8]]
    shape = [round(float(v), 1) for v in L[:: max(1, int(round(4.0 / (60 / bpm))))]]
    return {
        "file": str(path),
        "seconds": round(len(x) / A.SR, 3),
        "bpm": round(bpm, 2),
        "beats": nb,
        "first_beat_s": round(float(beat_t[0]), 4),
        "last_live_beat_s": round(float(beat_t[last_live]), 3),
        "key": keys[0][1],
        "key_conf": round(keys[0][0], 3),
        "key_runner_up": keys[1][1],
        "loudness_per_4s": shape,
        "loops": top,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("takes", type=Path, nargs="+")
    ap.add_argument("--bpm", type=float, default=100)
    ap.add_argument("--min-s", type=float, default=40)
    ap.add_argument("--json", type=Path)
    args = ap.parse_args(argv)
    out = []
    for t in args.takes:
        r = analyse(t, args.bpm, args.min_s)
        out.append(r)
        best = r["loops"][0] if r["loops"] else {}
        print(f"{t.name}: {r['bpm']} BPM, key {r['key']} ({r['key_conf']}; then {r['key_runner_up']}), live to {r['last_live_beat_s']} s; best loop {best}")
        print(f"   loudness per 4 s: {r['loudness_per_4s']}")
        for c in r["loops"][1:4]:
            print(f"   alt {c}")
    if args.json:
        args.json.write_text(json.dumps(out, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
