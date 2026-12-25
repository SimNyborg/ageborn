#!/usr/bin/env python3
"""Measures every sound and music file the live game plays (the maintained copy of item 55 audit 2's analyse.py).

Run from the repository root:  python3 tools/audio/audit/analyse.py [out_dir] [--views | --phone | --eleven]

The audit's own copy (`docs/design-history/item55-audit-2/audio/analyse.py`) stays as the record of what that audit
measured. This copy is the one to run and change (P7 step 1). It differs in one method, the spectrum:

- The audit took the power spectrum from Hann frames that started at the clip's first sample and stopped at the last
  whole frame. A clip under 85 ms was one zero-padded frame, and a clip of up to about 125 ms was still one frame.
  The window is zero at its start, so the attack, where the hit classes differ most, was weighted to almost nothing,
  and the tail after the last frame was dropped. The hits measured as low thumps (centroids of 336 to 951 Hz).
- `spec()` here pads half a frame of silence on both sides and slides 2048-sample Hann frames by a quarter frame, so
  every sample of the clip, the first and the last included, carries the same weight (Hann squared at 75% overlap
  sums to a constant). Clips shorter than a frame are the same: centred padding, so the window's middle covers them.
  Music keeps its longer frames for pitch (chroma), through the same function.
- `--whole` measures each clip with one periodogram over the whole clip instead (a rectangular window: more leakage,
  no time weighting at all), as a check on the framed numbers.

Needs numpy and ffmpeg/ffprobe only (it reuses the BS.1770 code of tools/audio/eleven/audio_np.py). It reads the
shipped manifests (src/audio/assets.gen.ts, recorded.gen.ts, voice.gen.ts), decodes every sheet, cue and voice line
from public/, and writes JSON to out_dir (default: tools/audio/.cache/audit/, which git ignores):

- sfx.json      one row per sound id: variants, length, loudest-200-ms loudness (file and as played, after the
                bus trims), peak, clipped samples, spectral centroid, band shares, crest, leading silence,
                how alike its variants are (spectral cosine and envelope correlation)
- dupes.json    pairs of different ids that look like the same source: near-identical spectra and envelopes,
                with and without a pitch shift (a re-pitched copy of one sample)
- music.json    per cue: integrated loudness (file and as played), loudness range, true peak, crest, centroid,
                band shares, the loop seam and whether the loop jump adds a click, a tempo estimate, and per bar
                (110 BPM, 4/4) the loudness and pitch-class profile
- music_pairs.json  how alike the ages' cues are: bar-by-bar loudness and chroma correlation
- voice.json    per narrator line: loudness, length, a rough pitch range
- meta.json     every container tag of every shipped audio file (generator residue, AUD-8)
- views.json    the hit family, the ages' attack-sound profiles, the share under 500 Hz of the frequent sounds
- phone.json    a crude phone-speaker model: what the frequent sounds and four battle cues lose
- eleven.json   the ElevenLabs test batch behind the dev switch (not live), for comparison

Nothing here listens. Every number is a proxy for what an ear would hear.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools" / "audio" / "eleven"))
import audio_np as A  # noqa: E402

SR = A.SR
PUB = ROOT / "public"
_ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
OUT = Path(_ARGS[0]) if _ARGS else ROOT / "tools" / "audio" / ".cache" / "audit"
WHOLE = "--whole" in sys.argv

# Mix trims as played (src/audio/mixer.ts, music.ts): dB added on top of the file's own level. The master trim
# (0.7) is common to all and left out.
BATTLE_TRIM = -1.5
UI_BUS = 20 * np.log10(0.8)
MUSIC_BUS = 20 * np.log10(0.31)
FILE_GAIN = {"battle": -12.0, "menu": -4.0, "stinger": -3.0}
REC_GROUPS: set[str] = set()
MUSIC_ROLE = {"music.menu": "menu", "music.capsule": "menu"}

# ---------------------------------------------------------------------------------------------------------------
# Manifests


def parse_sheets(ts: str) -> dict[str, dict]:
    out = {}
    for m in re.finditer(r'^\s+([a-z0-9_]+): \{ src: "([^"]+)", bytes: (\d+), seconds: ([\d.]+)(?:, alt: "([^"]+)")?(?:, sync: ([\d.]+))?', ts, re.M):
        out[m[1]] = {"src": m[2], "seconds": float(m[4]), "alt": m[5], "sync": float(m[6]) if m[6] else None}
    return out


def parse_entries(ts: str) -> dict[str, dict]:
    out = {}
    for m in re.finditer(r'^\s+([a-z0-9_]+): \{ sheet: "([a-z0-9]+)", variants: \[(.*?)\](?:, loop: \[([\d., ]+)\])? \},', ts, re.M):
        vs = [(float(a), float(b)) for a, b in re.findall(r"\[([\d.]+), ([\d.]+)\]", m[3])]
        out[m[1]] = {"sheet": m[2], "variants": vs, "loop": m[4]}
    return out


def parse_music(ts: str) -> dict[str, dict]:
    out = {}
    for m in re.finditer(r'^\s+"([a-z0-9_.]+)": \{ src: "([^"]+)", bytes: \d+, seconds: ([\d.]+)(?:, loopStart: ([\d.]+), loopLength: ([\d.]+))?', ts, re.M):
        out[m[1]] = {"src": m[2], "seconds": float(m[3]), "loopStart": float(m[4]) if m[4] else None, "loopLength": float(m[5]) if m[5] else None}
    return out


# ---------------------------------------------------------------------------------------------------------------
# Features

EDGES = np.geomspace(40, 16000, 25)  # 24 bands, about 1/2.7 octave each
FINE = np.geomspace(50, 16000, 24 * 8 + 1)  # 1/24 octave grid for shift matching


def spec(x: np.ndarray, nfft: int = 2048) -> tuple[np.ndarray, np.ndarray]:
    """Mean power spectrum over the whole clip: Hann frames of nfft samples every nfft/4, with nfft/2 of silence
    padded on both sides, so every sample carries the same weight (see the module docstring). With --whole, one
    periodogram of the whole clip instead."""
    x = np.asarray(x, dtype=float)
    if WHOLE:
        n = max(len(x), nfft)
        p = np.abs(np.fft.rfft(x, n)) ** 2 / max(len(x), 1)
        return np.fft.rfftfreq(n, 1 / SR), p
    hop = nfft // 4
    pad = nfft // 2
    xp = np.concatenate([np.zeros(pad), x, np.zeros(pad + hop)])
    w = np.hanning(nfft)
    starts = range(0, max(len(xp) - nfft, 0) + 1, hop)
    frames = np.array([np.abs(np.fft.rfft(xp[i : i + nfft] * w)) ** 2 for i in starts])
    p = frames.mean(axis=0) if len(frames) else np.zeros(nfft // 2 + 1)
    f = np.fft.rfftfreq(nfft, 1 / SR)
    return f, p


def bands(f: np.ndarray, p: np.ndarray, edges: np.ndarray) -> np.ndarray:
    idx = np.digitize(f, edges) - 1
    out = np.zeros(len(edges) - 1)
    for i in range(len(edges) - 1):
        sel = idx == i
        out[i] = p[sel].sum() if sel.any() else 0.0
    return out


def lognorm(v: np.ndarray) -> np.ndarray:
    v = 10 * np.log10(np.maximum(v, 1e-14))
    v = v - v.max()
    v = np.maximum(v, -60)
    v = v - v.mean()
    n = np.linalg.norm(v)
    return v / n if n else v


def envelope(x: np.ndarray, n: int = 48) -> np.ndarray:
    """RMS envelope over the active part (from -40 dB below peak), resampled to n points, unit norm."""
    win = int(0.004 * SR)
    e = np.sqrt(np.convolve(x * x, np.ones(win) / win, mode="same") + 1e-18)
    thr = e.max() * 0.01
    act = np.where(e > thr)[0]
    if len(act) < 4:
        return np.zeros(n)
    e = e[act[0] : act[-1] + 1]
    e = np.interp(np.linspace(0, len(e) - 1, n), np.arange(len(e)), e)
    e = 20 * np.log10(e / e.max())
    e = np.maximum(e, -40) + 40
    e = e - e.mean()
    nn = np.linalg.norm(e)
    return e / nn if nn else e


def active_len(x: np.ndarray) -> float:
    a = np.abs(x)
    if a.max() <= 0:
        return 0.0
    idx = np.where(a > a.max() * 0.01)[0]
    return (idx[-1] - idx[0]) / SR


def lead_silence_ms(x: np.ndarray) -> float:
    a = np.abs(x)
    if a.max() <= 0:
        return float(len(x) / SR * 1000)
    return float(np.argmax(a > a.max() * 0.05) / SR * 1000)


def centroid(f: np.ndarray, p: np.ndarray) -> float:
    sel = f > 20
    return float((f[sel] * p[sel]).sum() / max(p[sel].sum(), 1e-20))


def band_share(f: np.ndarray, p: np.ndarray) -> dict[str, float]:
    tot = p[f > 20].sum() or 1e-20
    def s(lo, hi):
        return round(float(p[(f >= lo) & (f < hi)].sum() / tot), 3)
    return {"sub<120": s(20, 120), "low120-500": s(120, 500), "mid500-2k": s(500, 2000), "pres2-6k": s(2000, 6000), "air>6k": s(6000, 24000)}


def cos(a: np.ndarray, b: np.ndarray) -> float:
    na, nb = np.linalg.norm(a), np.linalg.norm(b)
    return float(a @ b / (na * nb)) if na and nb else 0.0


def shift_match(a: np.ndarray, b: np.ndarray, max_shift: int = 24) -> tuple[float, int]:
    """Best cosine of two 1/24-octave log spectra over shifts of up to an octave; returns (cos, shift in bins)."""
    best, arg = -1.0, 0
    for s in range(-max_shift, max_shift + 1):
        if s >= 0:
            x, y = a[s:], b[: len(b) - s]
        else:
            x, y = a[: len(a) + s], b[-s:]
        x = x - x.mean()
        y = y - y.mean()
        c = cos(x, y)
        if c > best:
            best, arg = c, s
    return best, arg


# ---------------------------------------------------------------------------------------------------------------
# Sound effects


def analyse_sfx() -> tuple[list[dict], dict]:
    ts = (ROOT / "src/audio/assets.gen.ts").read_text()
    rec = (ROOT / "src/audio/recorded.gen.ts").read_text()
    global REC_GROUPS
    REC_GROUPS = set(parse_sheets(rec.split("export const RECORDED_SFX_FILES")[0]))
    sheets = {**parse_sheets(ts.split("export const SFX_FILES")[0]), **parse_sheets(rec.split("export const RECORDED_SFX_FILES")[0])}
    entries = {**parse_entries(ts.split("export const MUSIC_FILES")[0]), **parse_entries(rec)}
    rows, feats = [], {}
    cache: dict[str, tuple[np.ndarray, np.ndarray]] = {}
    for name, sh in sheets.items():
        x = A.decode(PUB / sh["src"], channels=1)
        cache[name] = (x, A.kweight(x))
    for sid, e in sorted(entries.items()):
        x, xk = cache[e["sheet"]]
        group = e["sheet"]
        if group in ("ui", "currency"):
            trim = UI_BUS
        elif group == "capsule":
            trim = 0.0
        else:
            trim = BATTLE_TRIM
        vrows, specs, envs, fines = [], [], [], []
        for off, dur in e["variants"]:
            a, b = int(off * SR), int((off + dur) * SR)
            seg, segk = x[a:b], xk[a:b]
            f, p = spec(seg)
            pk = float(np.max(np.abs(seg))) if len(seg) else 0.0
            rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
            vrows.append({
                "dur": round(dur, 3),
                "active": round(active_len(seg), 3),
                "lufs200": round(float(np.max(A.window_lufs(seg, 0.2, 0.01, segk))), 2),
                "peak": round(20 * np.log10(max(pk, 1e-9)), 2),
                "crest": round(20 * np.log10(max(pk, 1e-9) / max(rms, 1e-9)), 1),
                "clip": int(np.sum(np.abs(seg) >= 0.999)),
                "centroid": round(centroid(f, p)),
                "lead_ms": round(lead_silence_ms(seg), 1),
                "bands": band_share(f, p),
            })
            specs.append(lognorm(bands(f, p, EDGES)))
            fines.append(lognorm(bands(f, p, FINE)))
            envs.append(envelope(seg))
        n = len(vrows)
        sims = [cos(specs[i], specs[j]) for i in range(n) for j in range(i + 1, n)]
        esims = [cos(envs[i], envs[j]) for i in range(n) for j in range(i + 1, n)]
        lu = [v["lufs200"] for v in vrows]
        row = {
            "id": sid,
            "group": group,
            "recorded": group in REC_GROUPS,
            "variants": n,
            "dur_mean": round(float(np.mean([v["dur"] for v in vrows])), 3),
            "lufs200_file": round(float(np.mean(lu)), 2),
            "lufs200_played": round(float(np.mean(lu)) + trim, 2),
            "variant_lu_spread": round(max(lu) - min(lu), 2),
            "peak_max": max(v["peak"] for v in vrows),
            "clip": sum(v["clip"] for v in vrows),
            "centroid": round(float(np.mean([v["centroid"] for v in vrows]))),
            "crest": round(float(np.mean([v["crest"] for v in vrows])), 1),
            "lead_ms_max": max(v["lead_ms"] for v in vrows),
            "variant_spec_sim_min": round(min(sims), 4) if sims else None,
            "variant_env_sim_min": round(min(esims), 4) if esims else None,
            "bands": vrows[0]["bands"],
            "variant_rows": vrows,
        }
        if e["loop"]:
            ls, ll = (float(v) for v in e["loop"].split(","))
            off0 = e["variants"][0][0]
            row["loop_splice_click_db"] = splice_click(x, int((off0 + ls) * SR), int((off0 + ls + ll) * SR))
        rows.append(row)
        feats[sid] = {"spec": np.mean(specs, axis=0), "env": np.mean(envs, axis=0), "fine": np.mean(fines, axis=0), "dur": row["dur_mean"], "group": group}
    return rows, feats


def find_dupes(feats: dict) -> list[dict]:
    ids = sorted(feats)
    S = np.array([feats[i]["spec"] for i in ids])
    E = np.array([feats[i]["env"] for i in ids])
    S = S / np.maximum(np.linalg.norm(S, axis=1, keepdims=True), 1e-12)
    E = E / np.maximum(np.linalg.norm(E, axis=1, keepdims=True), 1e-12)
    cs, ce = S @ S.T, E @ E.T
    out = []
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            # Pre-filter: shapes alike in time; then the shift search on the fine spectrum.
            if ce[i, j] < 0.93:
                continue
            fs, sh = shift_match(feats[ids[i]]["fine"], feats[ids[j]]["fine"])
            if cs[i, j] > 0.97 or fs > 0.97:
                out.append({
                    "a": ids[i], "b": ids[j],
                    "spec_cos": round(float(cs[i, j]), 4),
                    "env_cos": round(float(ce[i, j]), 4),
                    "shifted_cos": round(fs, 4),
                    "shift_semitones": round(sh / 2, 1),
                    "dur_a": feats[ids[i]]["dur"], "dur_b": feats[ids[j]]["dur"],
                })
    out.sort(key=lambda r: -(r["shifted_cos"] + r["env_cos"]))
    return out


# ---------------------------------------------------------------------------------------------------------------
# Music

PC_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]


def chroma(seg: np.ndarray, nfft: int = 8192) -> np.ndarray:
    f, p = spec(seg, nfft)
    sel = (f > 60) & (f < 4000)
    pc = np.round(12 * np.log2(f[sel] / 261.6256)).astype(int) % 12
    out = np.zeros(12)
    np.add.at(out, pc, p[sel])
    n = out.sum()
    return out / n if n else out


def tempo(x: np.ndarray) -> float:
    """Onset-strength autocorrelation tempo between 60 and 180 BPM."""
    hop = 512
    nfft = 1024
    w = np.hanning(nfft)
    frames = np.array([np.abs(np.fft.rfft(x[i : i + nfft] * w)) for i in range(0, len(x) - nfft, hop)])
    flux = np.maximum(np.diff(np.log1p(frames), axis=0), 0).sum(axis=1)
    flux = flux - flux.mean()
    ac = np.correlate(flux, flux, mode="full")[len(flux) - 1 :]
    fps = SR / hop
    lags = np.arange(len(ac))
    bpm = 60 * fps / np.maximum(lags, 1)
    sel = (bpm >= 60) & (bpm <= 180)
    return float(bpm[sel][np.argmax(ac[sel])])


def splice_click(x: np.ndarray, a: int, b: int) -> float:
    """Whether the loop jump (x[b-1] -> x[a]) adds a click: the high-band energy (second difference) of the
    6 ms blocks right at the splice, against the same blocks of the file played straight on past b (the audio
    that would follow without a jump; downbeat drums at the loop point are in both). dB; about 0 means the jump
    adds nothing, above +6 dB a click is likely. Robust to codec error, unlike the seam comparison."""
    n = int(0.05 * SR)
    blk = int(0.006 * SR)
    def hf(y):
        hp = np.diff(np.diff(y))
        mid = len(hp) // 2
        return float(np.mean(hp[mid - blk : mid + blk] ** 2))
    if b + n > len(x) or a - n < 0:
        return 0.0
    spliced = np.concatenate([x[b - n : b], x[a : a + n]])
    natural = x[b - n : b + n]
    return round(float(10 * np.log10((hf(spliced) + 1e-20) / (hf(natural) + 1e-20))), 1)


def analyse_music() -> tuple[list[dict], list[dict]]:
    ts = (ROOT / "src/audio/assets.gen.ts").read_text()
    files = parse_music(ts.split("export const MUSIC_FILES")[1])
    rows, barfeat = [], {}
    for cue, m in sorted(files.items()):
        if re.search(r"\.k\d$", cue):
            continue  # transposed stinger copies: same recording a key up
        xs = A.decode(PUB / m["src"], channels=2)
        x = A.mono(xs)
        xk = A.kweight(xs)
        f, p = spec(x, 8192)
        pk = float(np.max(np.abs(xs)))
        rms = float(np.sqrt(np.mean(x * x)))
        role = "stinger" if cue.startswith("stinger") else ("layer" if cue.startswith("layer") else MUSIC_ROLE.get(cue, "battle"))
        played = None
        lufs = A.integrated_lufs(xs, xk)
        if role in FILE_GAIN:
            played = lufs + MUSIC_BUS + FILE_GAIN[role]
        row = {
            "cue": cue, "role": role, "seconds": m["seconds"],
            "lufs_i": round(lufs, 2),
            "lufs_played": round(played, 2) if played is not None else None,
            "lra": round(A.loudness_range(xs, xk), 2),
            "true_peak": round(A.true_peak(xs), 2),
            "crest": round(20 * np.log10(pk / max(rms, 1e-9)), 1),
            "centroid": round(centroid(f, p)),
            "bands": band_share(f, p),
            "clip": int(np.sum(np.abs(xs) >= 0.999)),
        }
        # Loop seam (as tools/audio/analyze.py): the 200 ms just past the loop end must equal the 200 ms just past
        # the loop start; dB of the difference relative to the signal (below -30 dB reads as seamless; Opus
        # encoding alone leaves about -20 to -30 dB, so only a large value means an audible seam).
        if m["loopStart"] is not None and m["loopLength"]:
            a = int(round(m["loopStart"] * SR))
            b = int(round((m["loopStart"] + m["loopLength"]) * SR))
            k = min(int(0.2 * SR), len(x) - b)
            if k > 0:
                s1, s2 = x[a : a + k], x[b : b + k]
                err = np.sqrt(np.mean((s1 - s2) ** 2))
                ref = np.sqrt(np.mean(s1 ** 2)) + 1e-12
                row["loop_seam_db"] = round(float(20 * np.log10(err / ref + 1e-12)), 1)
                row["splice_click_db"] = splice_click(x, a, b)
        if role in ("battle", "menu"):
            row["tempo_bpm"] = round(tempo(x[: int(min(len(x), 60 * SR))]), 1)
            bar = 60 / 110 * 4
            nb = int(len(x) / SR / bar)
            lu_bars, ch_bars, sp_bars = [], [], []
            for k in range(nb):
                a, b = int(k * bar * SR), int((k + 1) * bar * SR)
                seg = x[a:b]
                lu_bars.append(float(A._lufs(np.mean(A._power(xk[a:b])))))
                ch_bars.append(chroma(seg))
                ff, pp = spec(seg)
                sp_bars.append(lognorm(bands(ff, pp, EDGES)))
            ch = np.array(ch_bars)
            sp = np.array(sp_bars)
            # Distinct bars: greedy clustering on chroma and band spectrum together.
            reps: list[int] = []
            for k in range(nb):
                if not any(cos(ch[k], ch[r]) > 0.97 and cos(sp[k], sp[r]) > 0.97 for r in reps):
                    reps.append(k)
            row["bars"] = nb
            row["distinct_bars"] = len(reps)
            row["bar_loudness_range_lu"] = round(float(np.percentile(lu_bars, 95) - np.percentile(lu_bars, 5)), 2)
            row["bar_loudness"] = [round(v, 1) for v in lu_bars]
            top = ch.mean(axis=0)
            row["chroma_top"] = [PC_NAMES[i] for i in np.argsort(-top)[:4]]
            barfeat[cue] = {"lu": np.array(lu_bars), "ch": ch, "sp": sp}
        rows.append(row)
    pairs = []
    cues = sorted(c for c in barfeat if c not in ("music.menu", "music.capsule"))
    for i in range(len(cues)):
        for j in range(i + 1, len(cues)):
            a, b = barfeat[cues[i]], barfeat[cues[j]]
            n = min(len(a["lu"]), len(b["lu"]))
            lu_c = float(np.corrcoef(a["lu"][:n], b["lu"][:n])[0, 1])
            # Chroma per bar after removing each cue's key: compare with the best of 12 rotations.
            best = max(float(np.mean([cos(np.roll(a["ch"][k], r), b["ch"][k]) for k in range(n)])) for r in range(12))
            sp_c = float(np.mean([cos(a["sp"][k], b["sp"][k]) for k in range(n)]))
            pairs.append({"a": cues[i], "b": cues[j], "bar_loudness_corr": round(lu_c, 3), "bar_chroma_sim": round(best, 3), "bar_timbre_sim": round(sp_c, 3)})
    return rows, pairs


# ---------------------------------------------------------------------------------------------------------------
# Voice


def f0_track(x: np.ndarray) -> np.ndarray:
    win, hop = int(0.04 * SR), int(0.01 * SR)
    lo, hi = int(SR / 300), int(SR / 70)
    out = []
    for i in range(0, len(x) - win, hop):
        seg = x[i : i + win]
        if np.sqrt(np.mean(seg * seg)) < 0.02:
            continue
        seg = seg - seg.mean()
        ac = np.correlate(seg, seg, mode="full")[win - 1 :]
        if ac[0] <= 0:
            continue
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] / ac[0] > 0.5:
            out.append(SR / lag)
    return np.array(out)


def analyse_voice() -> list[dict]:
    ts = (ROOT / "src/audio/voice.gen.ts").read_text()
    rows = []
    for m in re.finditer(r'"([^"]+)": \{"src": "([^"]+)".*?"seconds": ([\d.]+).*?"text": "((?:[^"\\]|\\.)*)"', ts):
        x = A.decode(PUB / m[2], channels=1)
        f0 = f0_track(x)
        semis = 12 * np.log2(f0 / np.median(f0)) if len(f0) > 5 else np.array([0.0])
        rows.append({
            "line": m[1], "text": m[4], "seconds": float(m[3]),
            "lufs_i": round(A.integrated_lufs(x), 2),
            "f0_median": round(float(np.median(f0)), 1) if len(f0) else None,
            "f0_range_p10_p90_st": round(float(np.percentile(semis, 90) - np.percentile(semis, 10)), 1),
        })
    return rows


# ---------------------------------------------------------------------------------------------------------------
# Metadata (AUD-8)


def metadata() -> list[dict]:
    rows = []
    for p in sorted((PUB / "audio").rglob("*")):
        if not p.is_file():
            continue
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags:format=format_name", "-of", "json", str(p)], capture_output=True, text=True)
        j = json.loads(r.stdout or "{}")
        tags = dict(j.get("format", {}).get("tags", {}))
        for s in j.get("streams", []):
            tags.update({f"stream.{k}": v for k, v in s.get("tags", {}).items()})
        rows.append({"file": str(p.relative_to(PUB)), "tags": tags})
    return rows


# ---------------------------------------------------------------------------------------------------------------


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    sfx, feats = analyse_sfx()
    (OUT / "sfx.json").write_text(json.dumps(sfx, separators=(",", ":")))
    dupes = find_dupes(feats)
    (OUT / "dupes.json").write_text(json.dumps(dupes, indent=1))
    music, pairs = analyse_music()
    (OUT / "music.json").write_text(json.dumps(music, indent=1))
    (OUT / "music_pairs.json").write_text(json.dumps(pairs, indent=1))
    voice = analyse_voice()
    (OUT / "voice.json").write_text(json.dumps(voice, indent=1))
    meta = metadata()
    (OUT / "meta.json").write_text(json.dumps(meta, indent=1))
    print(f"sfx ids {len(sfx)}, dupe pairs {len(dupes)}, music cues {len(music)}, voice lines {len(voice)}, files {len(meta)}")




# ---------------------------------------------------------------------------------------------------------------
# Follow-up views on the saved results (run: analyse.py --views [out_dir]); no decoding.


def views(out: Path) -> dict:
    s = {r["id"]: r for r in json.loads((out / "sfx.json").read_text())}

    def vec(r):
        b = r["bands"]
        return np.array([b["sub<120"], b["low120-500"], b["mid500-2k"], b["pres2-6k"], b["air>6k"]])

    res: dict = {}
    hits = ["hit_blunt", "hit_slash", "hit_pierce", "hit_bullet", "hit_laser", "hit_heavy", "hit_effective"]
    res["hit_family"] = {a: {b: round(cos(np.sqrt(vec(s[a])), np.sqrt(vec(s[b]))), 3) for b in hits} for a in hits}
    res["hit_centroids"] = {h: s[h]["centroid"] for h in hits}
    ages = ["stone", "bronze", "medieval", "gunpowder", "industrial", "modern", "future", "cosmic"]
    prof = {}
    for g in ages:
        rows = [r for r in s.values() if r["group"] == g and not r["id"].startswith(("pw_", "evolve_"))]
        prof[g] = {
            "attack_ids": len(rows),
            "centroid_median": int(np.median([r["centroid"] for r in rows])),
            "bands_mean": {k: round(float(np.mean([r["bands"][k] for r in rows])), 3) for k in rows[0]["bands"]},
            "dur_median": round(float(np.median([r["dur_mean"] for r in rows])), 3),
        }
    res["age_profiles"] = prof
    res["age_similarity"] = {
        a: {b: round(cos(np.sqrt(np.array(list(prof[a]["bands_mean"].values()))), np.sqrt(np.array(list(prof[b]["bands_mean"].values())))), 3) for b in ages} for a in ages
    }
    # Low-frequency reliance: share of energy under 500 Hz that a phone speaker (roll-off near 400-500 Hz)
    # mostly drops. Listed for the battle's frequent sounds.
    freq = ["hit_blunt", "base_hit", "swing_whoosh", "hit_pierce", "squire_jab", "hit_slash", "mat_armour", "spawn_pop", "dagger_stab", "hit_heavy", "kill_accent", "shield_bash", "die_bio", "flail_smash", "mat_wood", "kopis_hack", "torch_jab", "shot_sling", "heal_tick", "coin_gain", "shot_bow", "xp_tick", "hit_laser", "shot_musket", "shot_rifle", "shot_ion"]
    res["below_500hz_share"] = {i: round(s[i]["bands"]["sub<120"] + s[i]["bands"]["low120-500"], 3) for i in freq if i in s}
    (out / "views.json").write_text(json.dumps(res, indent=1))
    return res



# ---------------------------------------------------------------------------------------------------------------
# Phone-speaker view (run: analyse.py --phone [out_dir]): a crude small-speaker model (two 2nd-order high passes
# at 450 Hz and a low pass at 9 kHz) applied to the frequent battle sounds and a battle cue, then the same
# loudness measures as played. A model, not a phone: it says which sounds lose most, not how a phone sounds.

PHONE = "highpass=f=450:p=2,highpass=f=450:p=2,lowpass=f=9000"


def phone_view(out: Path) -> dict:
    ts = (ROOT / "src/audio/assets.gen.ts").read_text()
    sheets = parse_sheets(ts.split("export const SFX_FILES")[0])
    entries = parse_entries(ts.split("export const MUSIC_FILES")[0])
    ids = ["hit_blunt", "hit_pierce", "hit_slash", "hit_heavy", "hit_bullet", "hit_laser", "kill_accent", "swing_whoosh", "base_hit", "die_bio", "spawn_pop", "squire_jab", "dagger_stab", "shield_bash", "shot_musket", "shot_cannon", "coin_gain"]
    cache = {}
    res = {}
    for sid in ids:
        e = entries[sid]
        if e["sheet"] not in cache:
            x = A.decode(PUB / sheets[e["sheet"]]["src"], channels=1)
            cache[e["sheet"]] = (A.kweight(x), A.kweight(A.filt(x, PHONE)))
        full, ph = cache[e["sheet"]]
        f_l, p_l = [], []
        for off, dur in e["variants"]:
            a, b = int(off * SR), int((off + dur) * SR)
            f_l.append(float(np.max(A.window_lufs(full[a:b], 0.2, 0.01, full[a:b]))))
            p_l.append(float(np.max(A.window_lufs(ph[a:b], 0.2, 0.01, ph[a:b]))))
        res[sid] = {"full": round(float(np.mean(f_l)) + BATTLE_TRIM, 1), "phone": round(float(np.mean(p_l)) + BATTLE_TRIM, 1), "loss": round(float(np.mean(f_l) - np.mean(p_l)), 1)}
    files = parse_music(ts.split("export const MUSIC_FILES")[1])
    for cue in ["music.stone", "music.medieval", "music.future", "music.cosmic"]:
        x = A.decode(PUB / files[cue]["src"], channels=2)
        xk, pk = A.kweight(x), A.kweight(A.filt(x, PHONE))
        trim = MUSIC_BUS + FILE_GAIN["battle"]
        res[cue] = {
            "full_i": round(A.integrated_lufs(x, xk) + trim, 1),
            "phone_i": round(A.integrated_lufs(x, pk) + trim, 1),
            "full_max200": round(float(np.max(A.window_lufs(x, 0.2, 0.05, xk))) + trim, 1),
            "phone_max200": round(float(np.max(A.window_lufs(x, 0.2, 0.05, pk))) + trim, 1),
        }
    (out / "phone.json").write_text(json.dumps(res, indent=1))
    return res


def eleven_view(out: Path) -> dict:
    """The ElevenLabs test batch behind the dev switch (not live): the same per-id numbers, to compare with sfx.json."""
    ts = (ROOT / "src/audio/eleven.gen.ts").read_text()
    sheets = parse_sheets(ts.split("export const ELEVEN_SFX_FILES")[0])
    entries = parse_entries(ts.split("export const ELEVEN_MUSIC_FILES")[0])
    x = A.decode(PUB / sheets["eleven"]["src"], channels=1)
    xk = A.kweight(x)
    res = {}
    for sid, e in sorted(entries.items()):
        cs, bs, lu = [], [], []
        for off, dur in e["variants"]:
            a, b = int(off * SR), int((off + dur) * SR)
            f, p = spec(x[a:b])
            cs.append(centroid(f, p))
            bs.append(band_share(f, p))
            lu.append(float(np.max(A.window_lufs(x[a:b], 0.2, 0.01, xk[a:b]))))
        res[sid] = {"centroid": int(np.mean(cs)), "lufs200_file": round(float(np.mean(lu)), 1), "bands": {k: round(float(np.mean([b[k] for b in bs])), 3) for k in bs[0]}}
    (out / "eleven.json").write_text(json.dumps(res, indent=1))
    return res


if __name__ == "__main__":
    if "--views" in sys.argv:
        print(json.dumps(views(OUT), indent=1))
    elif "--phone" in sys.argv:
        print(json.dumps(phone_view(OUT), indent=1))
    elif "--eleven" in sys.argv:
        print(json.dumps(eleven_view(OUT), indent=1))
    else:
        main()
        views(OUT)
        phone_view(OUT)
        eleven_view(OUT)
