"""Measures the era ambience beds as shipped (A2 and A3 of the R4 review): loudness through a phone-speaker model, the
share of energy under 250 Hz, how alike the beds' long-term spectra are (`likeness`), and the loop seams.

The phone-speaker model (`PHONE_SPEAKER`): a fourth-order high-pass at 300 Hz (a phone's small driver gives almost
nothing below it), a broad +3 dB rise round 2.5 kHz where such drivers are loudest, and a roll-off from 12 kHz; then
the usual K-weighted integrated loudness (`audio_np.integrated_lufs`). `audio_np.PHONE` (350 Hz, flat) is reported
beside it so the numbers line up with the older `phone_gap`.

The seam (how the Web Audio loop plays the bed): the loop window [start, start + length] of the clip, played round and
round, so the sample after the window's last is the window's first. Reported: the one-sample step across the wrap
against the 99.9th percentile of the steps inside the loop, and the 1 ms RMS above 3 kHz at the wrap against the
loop's own 99.9th percentile (dB).

Reads the installed sheets through `src/audio/recorded.gen.ts` (and `assets.gen.ts` for the old battle bed), so it
measures exactly what ships. Usage: python eras_measure.py [--json out.json] [--root <repo>]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402
from install import detect_sync  # noqa: E402

SR = A.SR
ROOT = Path(__file__).resolve().parents[3]
PHONE_SPEAKER = "highpass=f=300:poles=2,highpass=f=300:poles=2,equalizer=f=2500:t=q:w=0.8:g=3,lowpass=f=12000:poles=2"
BEDS = ("ambience_ancient", "ambience_powder", "ambience_machine", "ambience_future")
ERA_OF_BED = {"ambience_ancient": "era_ancient", "ambience_powder": "era_powder", "ambience_machine": "era_machine", "ambience_future": "era_future"}


def manifest(root: Path, gen: str) -> tuple[dict, dict]:
    """The sheets and entries of a generated sound manifest (`recorded.gen.ts` or `assets.gen.ts`)."""
    text = (root / "src" / "audio" / gen).read_text()
    sheets, entries = {}, {}
    for m in re.finditer(r'^\s+(\w+): \{ src: "([^"]+)", bytes: \d+, seconds: ([\d.]+), alt: "([^"]+)", sync: ([\d.]+) \},$', text, re.M):
        sheets[m.group(1)] = {"src": m.group(2), "seconds": float(m.group(3)), "alt": m.group(4), "sync": float(m.group(5))}
    for m in re.finditer(r'^\s+(\w+): \{ sheet: "(\w+)", variants: \[(.*?)\](?:, loop: \[([\d.]+), ([\d.]+)\])? \},$', text, re.M):
        spans = [[float(a), float(b)] for a, b in re.findall(r"\[([\d.]+), ([\d.]+)\]", m.group(3))]
        e = {"sheet": m.group(2), "variants": spans}
        if m.group(4):
            e["loop"] = [float(m.group(4)), float(m.group(5))]
        entries[m.group(1)] = e
    return sheets, entries


def load_sheet(root: Path, sheet: dict, alt: bool = False) -> tuple[np.ndarray, float]:
    """The decoded sheet (mono, 48 kHz) and its offset (s) against the manifest's times, from the sync burst, as the
    app applies it."""
    x = A.mono(A.decode(root / "public" / (sheet["alt"] if alt else sheet["src"])))
    d = detect_sync(x) - sheet["sync"]
    # the app's rule (`syncShift` in src/audio/files.ts): a shift under 2 ms or over 80 ms is ignored
    return x, d if 0.002 <= abs(d) <= 0.08 else 0.0


def clip(x: np.ndarray, off: float, span: list[float]) -> np.ndarray:
    a = int(round((span[0] + off) * SR))
    return x[a : a + int(round(span[1] * SR))].copy()


def loop_of(c: np.ndarray, loop: list[float]) -> np.ndarray:
    a = int(round(loop[0] * SR))
    return c[a : a + int(round(loop[1] * SR))]


def low_share(x: np.ndarray, hz: float = 250.0) -> float:
    f, p = A.spectrum(x)
    return float(np.sum(p[f < hz]) / (np.sum(p) + 1e-20))


def likeness(a: np.ndarray, b: np.ndarray, phone: bool = False) -> float:
    """How alike two long-term spectra are in shape: the correlation of their third-octave levels in dB (50 Hz-12 kHz),
    1.0 for the same tilt and peaks at any level. (The R4 review's 0.98 for powder/machine and machine/future reads
    0.986 and 0.982 here on the shipped beds.) With `phone`, both go through `PHONE_SPEAKER` first and only the bands
    from 250 Hz count, where a phone plays."""
    lo = 250 if phone else 50
    if phone:
        a, b = A.filt(a, PHONE_SPEAKER), A.filt(b, PHONE_SPEAKER)
    _, la = A.third_octaves(a, lo, 12000)
    _, lb = A.third_octaves(b, lo, 12000)
    return float(np.corrcoef(la, lb)[0, 1])


def seam(lp: np.ndarray) -> dict:
    """The wrap of a loop as it plays round: step and 1 ms RMS above 3 kHz, each against the loop's 99.9th percentile."""
    n = len(lp)
    steps = np.abs(np.diff(lp))
    wrap_step = float(abs(lp[0] - lp[-1]))
    hf = A.filt(np.concatenate([lp, lp, lp]), "highpass=f=3000:poles=2,highpass=f=3000:poles=2")[n : 2 * n]
    w = int(0.001 * SR)
    # 1 ms windows centred on every sample of the loop, read circularly
    sq = np.concatenate([hf[-w:], hf, hf[:w]]) ** 2
    cs = np.concatenate([[0.0], np.cumsum(sq)])
    rms = np.sqrt((cs[w + w // 2 + np.arange(n)] - cs[w - w // 2 + np.arange(n)]) / w)
    db = 20 * np.log10(rms + 1e-12)
    at_wrap = float(max(db[0], db[-1]))
    return {
        "step": round(wrap_step, 5),
        "step_p999": round(float(np.percentile(steps, 99.9)), 5),
        "hf_db": round(at_wrap, 1),
        "hf_median_db": round(float(np.median(db)), 1),
        "hf_p999_db": round(float(np.percentile(db, 99.9)), 1),
    }


def measure(root: Path) -> dict:
    sheets, entries = manifest(root, "recorded.gen.ts")
    bsheets, bentries = manifest(root, "assets.gen.ts")
    out: dict = {"beds": {}, "events": {}}
    loops = {}
    cache: dict = {}

    def sheet_of(name: str, sh: dict) -> tuple[np.ndarray, float]:
        if name not in cache:
            cache[name] = load_sheet(root, sh)
        return cache[name]

    for bed in ("ambience_battle", *BEDS):
        src, ent = (bsheets, bentries) if bed == "ambience_battle" else (sheets, entries)
        e = ent[bed]
        x, off = sheet_of(e["sheet"], src[e["sheet"]])
        c = clip(x, off, e["variants"][0])
        lp = loop_of(c, e["loop"])
        loops[bed] = lp
        full = A.integrated_lufs(lp)
        ph = A.integrated_lufs(A.filt(lp, PHONE_SPEAKER))
        out["beds"][bed] = {
            "lufs": round(full, 1),
            "phone_lufs": round(ph, 1),
            "phone_gap": round(ph - full, 1),
            "phone350_lufs": round(A.integrated_lufs(A.filt(lp, A.PHONE)), 1),
            "under_250": round(low_share(lp), 3),
            "centroid_hz": round(A.centroid(lp)),
            "seam": seam(lp),
        }
    names = list(BEDS)
    out["likeness"] = {}
    out["likeness_phone"] = {}
    for i, a in enumerate(names):
        for b in names[i + 1 :]:
            key = f"{a.split('_')[1]}/{b.split('_')[1]}"
            out["likeness"][key] = round(likeness(loops[a], loops[b]), 3)
            out["likeness_phone"][key] = round(likeness(loops[a], loops[b], phone=True), 3)
    for sid, e in entries.items():
        if "loop" in e:
            continue
        x, off = sheet_of(e["sheet"], sheets[e["sheet"]])
        for k, span in enumerate(e["variants"]):
            y = clip(x, off, span)
            f, p = A.spectrum(y)
            out["events"][f"{sid}.{k}"] = {
                "max_lufs": round(A.max_window_lufs(y), 1),
                "phone_gap": round(A.max_window_lufs(A.filt(y, PHONE_SPEAKER)) - A.max_window_lufs(y), 1),
                "centroid_hz": round(A.centroid(y)),
                "over_4k": round(float(np.sum(p[f > 4000]) / (np.sum(p) + 1e-20)), 4),
            }
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=ROOT)
    ap.add_argument("--json", type=Path)
    args = ap.parse_args(argv)
    res = measure(args.root)
    text = json.dumps(res, indent=1)
    if args.json:
        args.json.write_text(text)
    print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
