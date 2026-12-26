"""Remasters the shipped era ambience beds for phone speakers and clean loops (A2 and A3 of the R4 review).

The takes `master_eras.py` started from are not in the repository, so this works from the installed sheets
(`public/audio/sfx-rec/era_*.ogg`, read through `src/audio/recorded.gen.ts`): it decodes a sheet, cuts every sound out
at its manifest span, changes only what the review asked for and writes a masters folder that `install_rec.py` packs
back into the same layout (every id, span and loop window as before, so the sheet's length is unchanged). Re-encoding
a decoded Opus file costs a little (a second generation at 40 kbps); the beds are quiet, wide-band ambience, where
that loss is the least audible.

Per bed (the loop window is 30 s with a 0.25 s margin either side, cut from its own wrap as `master_eras.py` cut it):

1. **The seam (A3).** The take's wrap was cut after a non-circular high-pass and compressor, so the last sample does
   not run into the first (the machine bed clicked every 30 s). The loop's first `XF_S` are cross-faded, equal-power,
   with its last `XF_S` (which then play on into the loop's own body), which shortens the loop by `XF_S`; a circular FFT
   resample brings it back to exactly 30 s (0.13% slower, about 2 cents, inaudible on a bed) and keeps it seamless.
   Only a bed whose wrap measures above the loop's own 99.9th percentile (`eras_measure.seam`) gets it (machine and
   Future). Every later step on a bed is circular (filters and the limiter run on three copies and keep the middle;
   layers wrap round), so nothing undoes the seam.
2. **The tilt (A2).** A low shelf takes the weight under about 200 Hz down 8-9 dB and each bed gets a lift of its own
   where a phone speaker plays, so the three stop sharing one shape: the Gunpowder field round 600 Hz, the machine ages
   at 1.2 and 2.4 kHz (with a dip at 630 Hz), the Future a high shelf from 3 kHz.
3. **A mid-band layer of its own (A2).** Synthesised here, from nothing outside the repository, each from its age:
   - Gunpowder: a side drum's cadence far off across the field (march phrases with a roll, now and then, at their
     own times), and the dry crackle of a distant skirmish, grains of the shipped volley takes thinned and high-passed;
   - the machine ages (Industrial, Modern): a distant train, its wheels clacking over rail joints and its engine
     chuffing, rising and falling once a loop, and the odd clank of a works far off;
   - the Future: bright electrical crackle, arcs of it in bursts and a thin scatter between them.
   Each layer goes through a short, darkened room tail, convolved circularly, so it sits far away like the bed; its
   peaks are held to `LAYER_CREST_DB` over its own RMS and it sits `LAYER_UNDER_LU` under the tilted bed (full range),
   which on the phone model puts it level with the bed or a few LU under it.
4. **The level (A2).** Each bed is levelled so its loudness through the phone-speaker model
   (`eras_measure.PHONE_SPEAKER`) matches the old battle bed's on that model, but never louder full range than
   `FULL_CAP_LUFS`, so a desktop does not hear the beds jump.

The Future's far zap (`amb_future_zap`, A2): the shipped takes were low-passed at 6 kHz and are mostly a low thud, so
a bright electrical crack is laid over each, on the thud's own envelope and `ZAP_CRACK_UNDER_LU` under it, the thud's
weight under 150 Hz is turned down 9 dB, and each is levelled back to its old loudest 200 ms.

The Ancient sheet already plays well on a phone and loops cleanly; it is not touched. Every other sound of a sheet is
written back as decoded.

Usage: python remaster_eras.py --src-root <checkout of main's sheets> --out <masters dir>
       [--groups era_powder,era_machine,era_future] [--seam-only] [--install]
(`--seam-only` is A3 alone: the cross-fade on the beds whose wrap clicks, nothing else; `--install` runs
`install_rec.py` for each changed group, CELT-only (`OPUS_APPLICATION`); measure before and after with
`eras_measure.py`. The shipped sheets come from
`git archive f95ca19b src/audio public/audio | tar -x -C <checkout>` and
`python remaster_eras.py --src-root <checkout> --out <masters> --install`.)
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402
import eras_measure as M  # noqa: E402

SR = A.SR
ROOT = Path(__file__).resolve().parents[3]
XF_S = 0.04
MARGIN_S = 0.25
FULL_CAP_LUFS = -37.0
# main's sheets, the first generation every pass must start from (a second pass over its own output would tilt and
# layer the beds twice): the Ogg each group's manifest line must name under --src-root
SOURCE_SHEETS = {
    "era_powder": "audio/sfx-rec/era_powder.b6a80d20.ogg",
    "era_machine": "audio/sfx-rec/era_machine.ad62dece.ogg",
    "era_future": "audio/sfx-rec/era_future.e286372f.ogg",
}
# every era sheet is encoded CELT-only (`install.encode`): in SILK/CELT hybrid mode a dark bed loses its mids
OPUS_APPLICATION = "lowdelay"
GROUPS = ("era_powder", "era_machine", "era_future")
BED_OF = {"era_powder": "ambience_powder", "era_machine": "ambience_machine", "era_future": "ambience_future"}


# -- circular helpers ---------------------------------------------------------------------------------------------------
def cfilt(x: np.ndarray, filters: str) -> np.ndarray:
    """An ffmpeg filter chain run on a loop as a loop: three copies, the middle one kept."""
    n = len(x)
    return A.filt(np.concatenate([x, x, x]), filters)[n : 2 * n]


def climit(x: np.ndarray, ceiling_db: float) -> np.ndarray:
    """`audio_np.limit` run on a loop as a loop (three copies, the middle one kept)."""
    n = len(x)
    return A.limit(np.concatenate([x, x, x]), ceiling_db)[n : 2 * n]


def place(buf: np.ndarray, ev: np.ndarray, at: int) -> None:
    """Adds `ev` into the loop `buf` at sample `at`, wrapping round the end."""
    n = len(buf)
    at %= n
    k = min(len(ev), n - at)
    buf[at : at + k] += ev[:k]
    rest = ev[k:]
    while len(rest):
        k = min(len(rest), n)
        buf[:k] += rest[:k]
        rest = rest[k:]


def shape(x: np.ndarray, lo: float, hi: float, tilt_db_per_oct: float = 0.0, ref: float = 1000.0) -> np.ndarray:
    """Zero-phase band shaping in the frequency domain (circular): a smooth band from `lo` to `hi` Hz (fourth-order
    edges), with an optional tilt round `ref`."""
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = 1.0 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 8) / np.sqrt(1 + (f / hi) ** 8)
    if tilt_db_per_oct:
        g = g * 10 ** (tilt_db_per_oct * np.log2(np.maximum(f, 20.0) / ref) / 20)
    return np.fft.irfft(np.fft.rfft(x) * g, n)


def room(n_s: float, rng: np.random.Generator, dark_hz: float = 3500.0, decay_s: float = 0.35) -> np.ndarray:
    """A short far-away room tail: decaying noise, darkened, the direct sound first."""
    n = int(n_s * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay_s) * 0.18
    ir = shape(ir, 120.0, dark_hz)
    ir[0] += 1.0
    return ir / np.sqrt(np.sum(ir * ir))


def convolve_loop(x: np.ndarray, ir: np.ndarray) -> np.ndarray:
    n = len(x)
    h = np.zeros(n)
    h[: len(ir)] = ir
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h), n)


def resample_loop(y: np.ndarray, n: int) -> np.ndarray:
    """A circular FFT resample of a loop to exactly `n` samples (it stays seamless)."""
    m = len(y)
    Y = np.fft.rfft(y)
    Z = np.zeros(n // 2 + 1, dtype=complex)
    k = min(len(Y), len(Z))
    Z[:k] = Y[:k]
    return np.fft.irfft(Z, n) * (n / m)


def fix_seam(lp: np.ndarray) -> np.ndarray:
    """(A3) The loop's last XF_S cross-faded, equal-power, into the samples before its first: the loop
    [XF_S, L) + crossfade, resampled back to L. y[n] = x[n] for n >= xf; for n < xf, sin-in x[n] and cos-out x[L - xf + n],
    so the sample after y's last (x[L - xf - 1]) is x[L - xf], the take's own next sample."""
    n = len(lp)
    xf = int(XF_S * SR)
    src = lp
    short = n - xf
    t = np.linspace(0, np.pi / 2, xf)
    y = src[:short].copy()
    y[:xf] = src[:xf] * np.sin(t) + src[short : short + xf] * np.cos(t)
    return resample_loop(y, n)


# -- the layers ---------------------------------------------------------------------------------------------------------
def env_exp(n: int, tau_s: float) -> np.ndarray:
    return np.exp(-np.arange(n) / (tau_s * SR))


def snare(rng: np.random.Generator, vel: float) -> np.ndarray:
    """A side drum stroke: the snares' noise and the shell's short tone, as heard from across a field."""
    n = int(0.3 * SR)
    noise = shape(rng.standard_normal(n), 700.0, 5200.0, -1.5) * env_exp(n, 0.05)
    t = np.arange(n) / SR
    f0 = 196.0 * (1 + 0.15 * np.exp(-t / 0.02))
    body = np.sin(2 * np.pi * np.cumsum(f0) / SR) * env_exp(n, 0.06)
    return (noise * 0.75 + body * 0.35) * vel


def drum_layer(n: int, rng: np.random.Generator) -> np.ndarray:
    """Gunpowder: a side drum's march cadence far off, a few phrases a loop at their own times and strength."""
    out = np.zeros(n)
    beat = 60.0 / 112.0
    patterns = (
        "x.xx x.R. x.xx xxR.",
        "x..x x.x. R... x.x.",
        "xx.x x.R. xx.x x...",
    )
    starts = (1.3, 11.7, 21.9)
    for p, (pat, st) in enumerate(zip(patterns, starts)):
        vel0 = rng.uniform(0.6, 1.0)
        steps = [c for c in pat if c != " "]
        for i, c in enumerate(steps):
            at = st + i * beat / 2 + rng.normal(0, 0.006)
            if c == "x":
                place(out, snare(rng, vel0 * rng.uniform(0.8, 1.0) * (1.15 if i % 4 == 0 else 1.0)), int(at * SR))
            elif c == "R":                                    # a short roll, swelling into the next stroke
                for k in range(9):
                    place(out, snare(rng, vel0 * (0.35 + 0.06 * k)), int((at + k * beat / 18) * SR))
    return out


def crackle_grains(n: int, rng: np.random.Generator, src: list[np.ndarray]) -> np.ndarray:
    """Gunpowder: the dry crackle of a far skirmish: short grains of the volley takes, high-passed, thinned, scattered."""
    out = np.zeros(n)
    hp = [shape(s, 900.0, 7000.0) for s in src]
    t = 0.0
    while t < n / SR:
        t += rng.uniform(1.4, 4.2)
        s = hp[int(rng.integers(len(hp)))]
        a = int(rng.uniform(0.05, 0.6) * len(s))
        ln = int(rng.uniform(0.12, 0.35) * SR)
        g = s[a : a + ln].copy()
        if len(g) < 64:
            continue
        g *= np.hanning(len(g))
        g *= rng.uniform(0.35, 0.8) / (np.sqrt(np.mean(g * g)) + 1e-12)   # every grain at its own level, not the take's
        place(out, g, int(t * SR))
    return out


def clack(rng: np.random.Generator, vel: float) -> np.ndarray:
    """A wheel over a rail joint: a short knock and the rail's ring (three modes)."""
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    ring = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / d) for f, a, d in ((1180, 0.6, 0.03), (2350, 0.4, 0.022), (3620, 0.25, 0.015)))
    knock = shape(rng.standard_normal(n), 250.0, 1600.0) * env_exp(n, 0.008)
    return (ring * 0.6 + knock) * vel


def chuff(rng: np.random.Generator, vel: float) -> np.ndarray:
    """An engine's exhaust beat: a burst of breathy noise."""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    e = (1 - np.exp(-t / 0.01)) * np.exp(-t / 0.06)
    return shape(rng.standard_normal(n), 380.0, 2600.0, -2.0) * e * vel


def clank(rng: np.random.Generator, vel: float) -> np.ndarray:
    """A works' far clank: a struck plate (inharmonic modes, a longer ring)."""
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    tone = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((523, 0.5, 0.22), (1337, 0.45, 0.14), (2648, 0.3, 0.08), (3910, 0.15, 0.05)))
    hit = shape(rng.standard_normal(n), 400.0, 5000.0) * env_exp(n, 0.004)
    return (tone + hit * 0.8) * vel


def train_layer(n: int, rng: np.random.Generator) -> np.ndarray:
    """The machine ages: a distant train passing once a loop (wheels over the joints, the engine's beat), and the odd
    clank of a works far off."""
    out = np.zeros(n)
    dur = n / SR
    c0, span = 3.0, 19.0                                      # the train is heard from 3 s, for 19 s
    swell = lambda tt: np.sin(np.pi * np.clip((tt - c0) / span, 0, 1)) ** 1.6  # noqa: E731
    # wheels: each car's two bogies, two axles each ("da-dum ... da-dum"), a car every 1.45 s
    t = c0
    while t < c0 + span:
        for off in (0.0, 0.11, 1.0, 1.11):
            tt = t + off + rng.normal(0, 0.004)
            v = swell(tt)
            if v > 0.02:
                place(out, clack(rng, v * rng.uniform(0.75, 1.0)), int(tt * SR))
        t += 1.45
    # the engine's beat: four exhausts a turn, the first accented, at the head of the train
    t = c0
    while t < c0 + span * 0.7:
        for k in range(4):
            tt = t + k * 0.19
            v = swell(tt + span * 0.15) * (1.0 if k == 0 else 0.7)
            if v > 0.02:
                place(out, chuff(rng, v * 0.8), int(tt * SR))
        t += 0.76
    # the works: a few clanks between, their own times
    for tt in (24.6, 27.3, 0.9, 13.4):
        place(out, clank(rng, rng.uniform(0.25, 0.45)), int(((tt + rng.uniform(-0.3, 0.3)) % dur) * SR))
    return out


def arc(rng: np.random.Generator, dur_s: float, rate: float) -> np.ndarray:
    """A burst of electrical crackle: random clicks, their sizes heavy-tailed, at `rate` a second."""
    n = int(dur_s * SR)
    out = np.zeros(n + 64)
    t = 0.0
    while t < dur_s:
        t += rng.exponential(1 / rate)
        i = int(t * SR)
        if i >= n:
            break
        amp = min(1.0, 0.08 * rng.pareto(2.2) + 0.02) * (1 if rng.random() < 0.5 else -1)
        w = int(rng.integers(2, 12))
        out[i : i + w] += amp * np.hanning(w + 2)[1:-1]
    e = np.ones(len(out))
    k = min(len(out), int(0.03 * SR))
    e[-k:] = np.linspace(1, 0, k)
    return out * e


def crackle_layer(n: int, rng: np.random.Generator) -> np.ndarray:
    """The Future: bright electrical crackle, in arcs every few seconds and a thin scatter between them."""
    out = np.zeros(n)
    place(out, arc(rng, n / SR, 7.0) * 0.5, 0)
    t = 0.0
    while t < n / SR:
        t += rng.uniform(2.0, 5.5)
        d = rng.uniform(0.08, 0.45)
        place(out, arc(rng, d, rng.uniform(350, 1400)) * rng.uniform(0.5, 1.0), int(t * SR))
    return shape(out, 1700.0, 11000.0, 1.0, 4000.0)


# -- the beds and the zap -----------------------------------------------------------------------------------------------
TILT = {
    # a low shelf down under ~160 Hz and a broad lift on the bed's own mids (ffmpeg's equalizer and lowshelf)
    "era_powder": "lowshelf=f=200:g=-8:t=s:w=0.7,equalizer=f=600:t=o:w=1.2:g=6,equalizer=f=3000:t=o:w=1.5:g=2",
    "era_machine": "lowshelf=f=200:g=-9:t=s:w=0.7,equalizer=f=1250:t=o:w=1.0:g=6,equalizer=f=2400:t=o:w=1.0:g=6,"
    "equalizer=f=630:t=o:w=0.7:g=-5",
    "era_future": "lowshelf=f=200:g=-9:t=s:w=0.7,equalizer=f=1100:t=o:w=2.0:g=3,highshelf=f=3000:g=5:t=s:w=0.7",
}
# each layer's loudness under the tilted bed's (LU, full range): heard on a phone, a detail on a desktop
LAYER_UNDER_LU = {"era_powder": 5.0, "era_machine": 3.0, "era_future": 6.0}
LAYER_CREST_DB = 14.0
ZAP_CRACK_UNDER_LU = 2.0


def layer_for(group: str, n: int, rng: np.random.Generator, events: dict[str, list[np.ndarray]]) -> np.ndarray:
    if group == "era_powder":
        drums = drum_layer(n, rng)
        crack = crackle_grains(n, rng, events["amb_powder_volley"])
        lay = drums / (np.sqrt(np.mean(drums**2)) + 1e-12) + 0.6 * crack / (np.sqrt(np.mean(crack**2)) + 1e-12)
        return convolve_loop(lay, room(1.2, rng, 3800.0, 0.32))
    if group == "era_machine":
        return convolve_loop(train_layer(n, rng), room(1.4, rng, 3200.0, 0.4))
    return convolve_loop(crackle_layer(n, rng), room(0.9, rng, 6500.0, 0.22))


def seam_clicks(lp: np.ndarray) -> bool:
    """True when the wrap steps or sparkles above the loop's own 99.9th percentile (`eras_measure.seam`)."""
    s = M.seam(lp)
    return s["step"] > s["step_p999"] or s["hf_db"] > s["hf_p999_db"]


def remaster_bed(group: str, lp: np.ndarray, target_phone: float, events: dict[str, list[np.ndarray]], seed: int, seam_only: bool) -> tuple[np.ndarray, dict]:
    rng = np.random.default_rng(seed)
    fixed = seam_clicks(lp)
    y = fix_seam(lp) if fixed else lp.copy()
    if seam_only:
        return y, {"seam_fixed": fixed}
    y = cfilt(y, TILT[group])
    lay = layer_for(group, len(y), rng, events)
    # no stroke or grain may jump out of the bed: the layer's peaks held to LAYER_CREST_DB over its own RMS
    lay = climit(lay / (np.sqrt(np.mean(lay * lay)) + 1e-12), LAYER_CREST_DB)
    lay *= 10 ** ((A.integrated_lufs(y) - LAYER_UNDER_LU[group] - A.integrated_lufs(lay)) / 20)
    y = y + lay
    ph = A.integrated_lufs(A.filt(y, M.PHONE_SPEAKER))
    full = A.integrated_lufs(y)
    gain_db = min(target_phone - ph, FULL_CAP_LUFS - full)
    y = y * 10 ** (gain_db / 20)
    return y, {"seam_fixed": fixed, "gain_db": round(gain_db, 2)}


def zap_bright(y: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    """(A2) The Future's far zap: a bright crack on the thud's own envelope, the weight under 150 Hz turned down,
    levelled back to the old loudest 200 ms."""
    old = A.max_window_lufs(y)
    n = len(y)
    env = np.sqrt(np.convolve(y * y, np.ones(int(0.005 * SR)) / int(0.005 * SR), mode="same"))
    env /= env.max() + 1e-12
    on = int(np.argmax(env > 0.2))
    crack = shape(arc(rng, (n - on) / SR, 2600.0)[: n - on], 2000.0, 12000.0, 1.0, 4000.0)
    # the crack follows the thud's attack and dies faster than its boom
    e = env[on : on + len(crack)] ** 1.5 * np.exp(-np.arange(len(crack)) / (0.35 * SR))
    crack = crack[: len(e)] * e
    body = A.filt(y, "lowshelf=f=150:g=-9:t=s:w=0.7")
    out = body.copy()
    k = min(len(crack), n - on)
    lay = np.zeros(n)
    lay[on : on + k] = crack[:k]
    # the crack sits ZAP_CRACK_UNDER_LU under the thud on its loudest 200 ms, so the event keeps its body and gains its edge
    lay *= 10 ** ((A.max_window_lufs(body) - ZAP_CRACK_UNDER_LU - A.max_window_lufs(lay)) / 20)
    out = body + lay
    out *= 10 ** ((old - A.max_window_lufs(out)) / 20)
    fade = int(0.01 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    return A.limit(out, -3.0)


def remaster(root: Path, out: Path, groups: tuple[str, ...], seam_only: bool = False) -> dict:
    sheets, entries = M.manifest(root, "recorded.gen.ts")
    for group in groups:
        if sheets[group]["src"] != SOURCE_SHEETS[group]:
            raise SystemExit(f"{group}: --src-root names {sheets[group]['src']}, not main's {SOURCE_SHEETS[group]}; "
                             "remaster from a checkout of the first generation (see SOURCE_SHEETS)")
    bsheets, bentries = M.manifest(root, "assets.gen.ts")
    e = bentries["ambience_battle"]
    bx, boff = M.load_sheet(root, bsheets[e["sheet"]])
    old_bed = M.loop_of(M.clip(bx, boff, e["variants"][0]), e["loop"])
    target_phone = A.integrated_lufs(A.filt(old_bed, M.PHONE_SPEAKER))
    report: dict = {"target_phone_lufs": round(target_phone, 1), "groups": {}}
    m = int(round(MARGIN_S * SR))
    for gi, group in enumerate(groups):
        x, off = M.load_sheet(root, sheets[group])
        od = out / group
        od.mkdir(parents=True, exist_ok=True)
        index: dict = {}
        clips = {sid: [M.clip(x, off, sp) for sp in ent["variants"]] for sid, ent in entries.items() if ent["sheet"] == group}
        bed = BED_OF[group]
        loop = entries[bed]["loop"]
        c = clips[bed][0]
        lp = M.loop_of(c, loop)
        assert int(round(loop[0] * SR)) == m and len(c) == len(lp) + 2 * m, (group, len(c), len(lp))
        y, info = remaster_bed(group, lp, target_phone, clips, 7300 + gi, seam_only)
        clip = np.concatenate([y[-m:], y, y[:m]])
        assert len(clip) == len(c)
        A.encode_wav(od / f"{bed}.0.wav", clip)
        index[bed] = {"variants": ["remastered"], "loop": loop}
        report["groups"][group] = info
        for sid, cl in clips.items():
            if sid == bed:
                continue
            for k, v in enumerate(cl):
                if sid == "amb_future_zap" and not seam_only:
                    v2 = zap_bright(v, np.random.default_rng(7400 + k))
                    assert len(v2) == len(v)
                    v = v2
                A.encode_wav(od / f"{sid}.{k}.wav", v)
            index[sid] = {"variants": [f"v{k}" for k in range(len(cl))]}
        (od / "index.json").write_text(json.dumps(index, indent=1))
        print(group, json.dumps(info))
    return report


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--root", type=Path, default=ROOT, help="the repository to install into")
    ap.add_argument("--src-root", type=Path, required=True, help="a checkout of main's era sheets (`git archive f95ca19b "
                    "src/audio public/audio`), the first generation; checked against SOURCE_SHEETS")
    ap.add_argument("--groups", default=",".join(GROUPS))
    ap.add_argument("--seam-only", action="store_true", help="A3 alone: only the beds whose wrap clicks get the cross-fade")
    ap.add_argument("--install", action="store_true")
    args = ap.parse_args(argv)
    groups = tuple(g for g in args.groups.split(",") if g)
    rep = remaster(args.src_root, args.out, groups, args.seam_only)
    print(json.dumps(rep))
    if args.install:
        for g in groups:
            if args.seam_only and not rep["groups"][g]["seam_fixed"]:
                print(f"  {g}: nothing changed, not re-encoded")
                continue
            subprocess.run([sys.executable, str(Path(__file__).resolve().parent / "install_rec.py"), "--masters", str(args.out / g), "--group", g,
                            "--root", str(args.root), "--opus-application", OPUS_APPLICATION], check=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
