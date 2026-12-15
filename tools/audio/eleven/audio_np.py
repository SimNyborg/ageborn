"""Small audio helpers for the ElevenLabs pipeline (queue items 53 and 54), with numpy and ffmpeg only.

The in-house pipeline (`tools/audio/lib`) uses scipy and soundfile; this one needs neither, so it runs with any
Python that has numpy (for example the Blender venv) next to the ffmpeg binary. Filtering runs inside ffmpeg
(exact biquad coefficients), the measurements in numpy.

- `decode` / `encode_wav`: any file to float samples at 48 kHz and back (float WAV masters).
- `kweight`, `window_lufs`, `max_window_lufs`, `integrated_lufs`: ITU-R BS.1770 loudness (K weighting at 48 kHz,
  EBU R128 gating for the integrated value), and the "loudest 200 ms window" the effects are normalised by
  (`tools/audio/README.md`, "Loudness targets").
- `true_peak`: 4x oversampled peak (dBTP).
- `band_energy`, `presence_peak`: the energy balance and the 2-5 kHz harshness check of `analyze.py`.
- `phone_gap`: loudness lost through the phone-speaker model (4th-order band pass 350 Hz-12 kHz).
- `limit`: a look-ahead peak limiter (the effects' ceiling).
"""
from __future__ import annotations

import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 48000

# ITU-R BS.1770-4 K weighting at 48 kHz: the high shelf ("pre-filter") and the RLB high pass.
K_SHELF = ((1.53512485958697, -2.69169618940638, 1.19839281085285), (1.0, -1.69065929318241, 0.73248077421585))
K_HP = ((1.0, -2.0, 1.0), (1.0, -1.99004745483398, 0.99007225036621))


def _ffmpeg(args: list[str], data: bytes | None = None) -> bytes:
    return subprocess.run(["ffmpeg", "-v", "error", "-nostdin", *args], input=data, check=True, capture_output=True).stdout


def decode(path: Path | str, channels: int | None = None, sr: int = SR, filters: str | None = None) -> np.ndarray:
    """Decodes a file to float64 samples, shape (n,) for mono or (n, ch). `channels` forces a channel count."""
    if channels is None:
        info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True).stdout
        channels = int(info.strip().split("\n")[0] or 1)
    args = ["-i", str(path)]
    if filters:
        args += ["-af", filters]
    args += ["-ac", str(channels), "-ar", str(sr), "-f", "f32le", "-"]
    x = np.frombuffer(_ffmpeg(args), dtype=np.float32).astype(np.float64)
    return x.reshape(-1, channels) if channels > 1 else x


def channels_of(x: np.ndarray) -> int:
    return 1 if x.ndim == 1 else x.shape[1]


def filt(x: np.ndarray, filters: str, sr: int = SR, out_sr: int | None = None) -> np.ndarray:
    """Runs samples through an ffmpeg filter chain (float in, float out)."""
    ch = channels_of(x)
    args = ["-f", "f32le", "-ar", str(sr), "-ac", str(ch), "-i", "-", "-af", filters, "-ac", str(ch)]
    if out_sr:
        args += ["-ar", str(out_sr)]
    args += ["-f", "f32le", "-"]
    y = np.frombuffer(_ffmpeg(args, np.ascontiguousarray(x, dtype=np.float32).tobytes()), dtype=np.float32).astype(np.float64)
    return y.reshape(-1, ch) if ch > 1 else y


def biquad(b: tuple[float, float, float], a: tuple[float, float, float]) -> str:
    return f"biquad=b0={b[0]!r}:b1={b[1]!r}:b2={b[2]!r}:a0={a[0]!r}:a1={a[1]!r}:a2={a[2]!r}"


def kweight(x: np.ndarray) -> np.ndarray:
    return filt(x, ",".join([biquad(*K_SHELF), biquad(*K_HP)]))


def _power(xk: np.ndarray) -> np.ndarray:
    """Per-sample power summed over channels (BS.1770 channel weights 1.0 for L and R)."""
    return xk * xk if xk.ndim == 1 else np.sum(xk * xk, axis=1)


def _lufs(ms: np.ndarray | float) -> np.ndarray | float:
    return -0.691 + 10 * np.log10(np.maximum(ms, 1e-20))


def window_lufs(x: np.ndarray, win_s: float = 0.2, hop_s: float = 0.01, xk: np.ndarray | None = None) -> np.ndarray:
    """Loudness of every `win_s` window (hop `hop_s`), LUFS."""
    p = _power(kweight(x) if xk is None else xk)
    n = max(1, int(win_s * SR))
    if len(p) < n:
        p = np.concatenate([p, np.zeros(n - len(p))])
    c = np.concatenate([[0.0], np.cumsum(p)])
    hop = max(1, int(hop_s * SR))
    starts = np.arange(0, len(p) - n + 1, hop)
    return _lufs((c[starts + n] - c[starts]) / n)


def max_window_lufs(x: np.ndarray, win_s: float = 0.2) -> float:
    return float(np.max(window_lufs(x, win_s)))


def integrated_lufs(x: np.ndarray, xk: np.ndarray | None = None) -> float:
    """EBU R128 integrated loudness: 400 ms blocks, 75% overlap, gates at -70 LUFS and -10 LU relative."""
    p = _power(kweight(x) if xk is None else xk)
    n, hop = int(0.4 * SR), int(0.1 * SR)
    if len(p) < n:
        return float(_lufs(np.mean(p)))
    c = np.concatenate([[0.0], np.cumsum(p)])
    starts = np.arange(0, len(p) - n + 1, hop)
    ms = (c[starts + n] - c[starts]) / n
    lk = _lufs(ms)
    ms = ms[lk > -70]
    if len(ms) == 0:
        return -70.0
    rel = _lufs(np.mean(ms)) - 10
    ms = ms[_lufs(ms) > rel]
    return float(_lufs(np.mean(ms)))


def loudness_range(x: np.ndarray, xk: np.ndarray | None = None) -> float:
    """EBU R128 loudness range (LRA): 3 s windows, 10th to 95th percentile after the gates."""
    lk = window_lufs(x, 3.0, 0.1, xk)
    lk = lk[lk > -70]
    if len(lk) < 2:
        return 0.0
    ms = 10 ** ((lk + 0.691) / 10)
    rel = float(_lufs(np.mean(ms))) - 20
    lk = lk[lk > rel]
    return float(np.percentile(lk, 95) - np.percentile(lk, 10)) if len(lk) > 1 else 0.0


def peak_db(x: np.ndarray) -> float:
    return float(20 * np.log10(max(1e-12, float(np.max(np.abs(x))))))


def true_peak(x: np.ndarray) -> float:
    """4x oversampled peak, dBTP."""
    up = filt(x, "aresample=192000:filter_size=64:cutoff=0.97", out_sr=192000)
    return peak_db(up)


def mono(x: np.ndarray) -> np.ndarray:
    return x if x.ndim == 1 else np.mean(x, axis=1)


def spectrum(x: np.ndarray, nfft: int = 8192) -> tuple[np.ndarray, np.ndarray]:
    """Averaged power spectrum (Hann windows, 50% overlap) of the mono sum."""
    m = mono(x)
    if len(m) < nfft:
        m = np.concatenate([m, np.zeros(nfft - len(m))])
    w = np.hanning(nfft)
    hop = nfft // 2
    acc = np.zeros(nfft // 2 + 1)
    k = 0
    for s in range(0, len(m) - nfft + 1, hop):
        acc += np.abs(np.fft.rfft(m[s : s + nfft] * w)) ** 2
        k += 1
    return np.fft.rfftfreq(nfft, 1 / SR), acc / max(1, k)


BANDS = (("sub", 0, 100), ("low", 100, 300), ("mid", 300, 2000), ("pres", 2000, 5000), ("air", 5000, 10000), ("top", 10000, 24000))


def band_energy(x: np.ndarray) -> dict[str, float]:
    """Share of the energy per band, dB relative to the total."""
    f, p = spectrum(x)
    tot = float(np.sum(p)) + 1e-20
    return {name: float(10 * np.log10(max(1e-20, float(np.sum(p[(f >= lo) & (f < hi)])) / tot))) for name, lo, hi in BANDS}


def third_octaves(x: np.ndarray, lo: float = 100, hi: float = 12000) -> tuple[np.ndarray, np.ndarray]:
    f, p = spectrum(x)
    centres = 1000 * 2 ** (np.arange(-10, 14) / 3)
    centres = centres[(centres >= lo) & (centres <= hi)]
    lv = []
    for c in centres:
        band = (f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))
        lv.append(10 * np.log10(max(1e-20, float(np.sum(p[band])))))
    return centres, np.array(lv)


def presence_peak(x: np.ndarray) -> float:
    """How far the strongest 1/3 octave in 2-5 kHz sticks out above the 300 Hz-10 kHz median (dB)."""
    c, lv = third_octaves(x, 300, 10000)
    pres = lv[(c >= 2000) & (c <= 5000)]
    return float(np.max(pres) - np.median(lv)) if len(pres) else 0.0


def centroid(x: np.ndarray) -> float:
    f, p = spectrum(x)
    return float(np.sum(f * p) / (np.sum(p) + 1e-20))


PHONE = "highpass=f=350:poles=2,highpass=f=350:poles=2,lowpass=f=12000:poles=2,lowpass=f=12000:poles=2"


def phone_gap(x: np.ndarray) -> float:
    """Loudest-window loudness through the phone-speaker model minus full range (LU, negative)."""
    return max_window_lufs(filt(x, PHONE)) - max_window_lufs(x)


def envelope_db(x: np.ndarray, win_s: float = 0.005) -> np.ndarray:
    """RMS envelope in dBFS per `win_s` block (mono sum)."""
    m = mono(x)
    n = max(1, int(win_s * SR))
    k = len(m) // n
    if k == 0:
        return np.array([-120.0])
    blocks = m[: k * n].reshape(k, n)
    return 20 * np.log10(np.maximum(1e-9, np.sqrt(np.mean(blocks * blocks, axis=1))))


def limit(x: np.ndarray, ceiling_db: float, lookahead_s: float = 0.002, release_s: float = 0.06) -> np.ndarray:
    """Look-ahead peak limiter: the gain needed to keep every sample under `ceiling_db`, held over the
    look-ahead window, ramped in over it and released exponentially. Sample-accurate, no overshoot."""
    ceil = 10 ** (ceiling_db / 20)
    a = np.abs(x) if x.ndim == 1 else np.max(np.abs(x), axis=1)
    need = np.minimum(1.0, ceil / np.maximum(a, 1e-12))
    if np.all(need >= 1.0):
        return x
    la = max(1, int(lookahead_s * SR))
    # running minimum of `need` over [i, i + la]: the gain must already be down when the peak arrives
    padded = np.concatenate([need, np.ones(la)])
    from numpy.lib.stride_tricks import sliding_window_view

    g = sliding_window_view(padded, la + 1).min(axis=1)[: len(need)]
    # release: the gain may rise only by the exponential release per sample; falls are instant (already
    # anticipated by the look-ahead minimum)
    rel = np.exp(-1.0 / (release_s * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i, t in enumerate(g):
        cur = t if t < cur else t + (cur - t) * rel
        out[i] = cur
    # smooth the attack over the look-ahead (a short raised-cosine ramp) and never exceed the need
    ramp = np.hanning(2 * la + 1)
    ramp /= ramp.sum()
    sm = np.convolve(np.concatenate([np.ones(la), out, np.ones(la)]), ramp, mode="valid")[: len(out)]
    gain = np.minimum(sm, g)
    y = x * gain if x.ndim == 1 else x * gain[:, None]
    return y


def encode_wav(path: Path | str, x: np.ndarray, sr: int = SR) -> None:
    """Writes 24-bit PCM WAV (the masters; Python's `wave` takes integer PCM only)."""
    ch = channels_of(x)
    y = np.clip(x, -1.0, 1.0 - 2 ** -23)
    q = np.round(y * 2**23).astype(np.int32)
    b = q.astype("<i4").tobytes()
    # keep the low 3 bytes of each little-endian int32
    raw = np.frombuffer(b, dtype=np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(ch)
        w.setsampwidth(3)
        w.setframerate(sr)
        w.writeframes(raw)


def tempdir() -> tempfile.TemporaryDirectory:
    return tempfile.TemporaryDirectory()
