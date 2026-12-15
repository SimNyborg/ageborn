"""The numerical listening test for ElevenLabs takes (queue items 53 and 54): we cannot listen, so we measure.

For every take under a takes folder (as `fetch.py` lays it out: `<kind>/<name>/<generation>.mp3`) it prints and
saves (JSON) the numbers the curation needs:

- length, onset (first 5 ms block within 40 dB of the loudest) and tail (last block within 60 dB);
- sample and true peak, clipped samples, DC offset;
- loudness: the loudest 200 ms window (effects, voice) and the integrated loudness and range (music);
- crest factor (true peak minus loudest 200 ms window: how spiky the sound is);
- energy per band, the 2-5 kHz presence peak (harshness), the spectral centroid (brightness);
- the phone-speaker gap (effects) and the noise floor (quietest 50 ms in the body of the take).

Usage: python measure.py <takes dir> [--only sfx/hit_blunt,...] [--json out.json]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402


def measure(path: Path, kind: str) -> dict:
    x = A.decode(path)
    env = A.envelope_db(x)
    top = float(np.max(env))
    on = int(np.argmax(env > top - 40)) * 5
    tail = (len(env) - int(np.argmax(env[::-1] > top - 60))) * 5
    xk = A.kweight(x)
    win = A.window_lufs(x, 0.2, 0.01, xk)
    out = {
        "seconds": round(len(x) / A.SR, 3),
        "onset_ms": on,
        "tail_ms": tail,
        "peak": round(A.peak_db(x), 2),
        "true_peak": round(A.true_peak(x), 2),
        "clipped": int(np.sum(np.abs(x) >= 0.999)),
        "dc": round(float(np.mean(A.mono(x))), 5),
        "max200": round(float(np.max(win)), 2),
        "centroid": round(A.centroid(x)),
        "presence_peak": round(A.presence_peak(x), 1),
        "bands": {k: round(v, 1) for k, v in A.band_energy(x).items()},
    }
    out["crest"] = round(out["true_peak"] - out["max200"], 1)
    body = env[on // 5 : max(on // 5 + 1, tail // 5)]
    if len(body) >= 10:
        k = 10
        floors = np.convolve(10 ** (body / 10), np.ones(k) / k, mode="valid")
        out["floor50"] = round(float(10 * np.log10(max(1e-12, float(np.min(floors))))), 1)
    if kind == "music" or out["seconds"] > 8:
        out["integrated"] = round(A.integrated_lufs(x, xk), 2)
        out["lra"] = round(A.loudness_range(x, xk), 1)
    else:
        out["phone_gap"] = round(A.phone_gap(x), 1)
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("takes", type=Path)
    ap.add_argument("--only", default="", help="comma-separated take names (e.g. sfx/hit_blunt)")
    ap.add_argument("--json", type=Path, default=None)
    args = ap.parse_args(argv)
    only = {s.strip() for s in args.only.split(",") if s.strip()}
    rows: dict[str, dict] = {}
    files = sorted(p for p in args.takes.rglob("*") if p.suffix in (".mp3", ".wav", ".ogg", ".m4a") and p.is_file())
    for p in files:
        rel = p.relative_to(args.takes)
        name = str(rel.parent)
        if only and name not in only:
            continue
        kind = rel.parts[0]
        m = measure(p, kind)
        rows[str(rel)] = {"name": name, **m}
        b = m["bands"]
        extra = f"I {m['integrated']:6.1f} LRA {m['lra']:4.1f}" if "integrated" in m else f"phone {m['phone_gap']:5.1f}"
        print(
            f"{str(rel):58s} {m['seconds']:6.2f}s on {m['onset_ms']:4d} tail {m['tail_ms']:5d} pk {m['peak']:6.1f} tp {m['true_peak']:6.1f} "
            f"L200 {m['max200']:6.1f} crest {m['crest']:5.1f} {extra} pres {m['presence_peak']:5.1f} cen {m['centroid']:5d} "
            f"sub {b['sub']:5.1f} low {b['low']:5.1f} mid {b['mid']:5.1f} prs {b['pres']:5.1f} air {b['air']:5.1f} floor {m.get('floor50', 0):6.1f} clip {m['clipped']}"
        )
    if args.json:
        args.json.write_text(json.dumps(rows, indent=1, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
