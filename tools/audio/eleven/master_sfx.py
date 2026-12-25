"""Masters the chosen ElevenLabs effect takes into game variants (queue items 53 and 54).

Reads the recipe (`test_batch.json`, "sfx") and the takes folder(s) `fetch.py` filled, and writes one mono 48 kHz
24-bit WAV per variant to `<out>/<id>.<k>.wav` plus `<out>/index.json` with the numbers. Per variant, as the
in-house renderer does (`tools/audio/sfx/render_sfx.py`):

1. the take (or a mix of `layers`, each with its own window of the take, high pass, low pass, playback rate or
   `semitones`, gain, start `at` (ms) and length `max_s`) summed to mono;
2. a 4th-order high pass at the id's `hp`, then the recipe's `eq` (an ffmpeg filter string);
3. trimmed: from 3 ms before the onset (with a 2 ms fade in) to where it falls 50 dB under its loudest 5 ms block,
   at most `max_s`, with a 20 ms fade out (`fade_s` for a take the model cut off while it still sounded);
4. the 2-5 kHz harshness dip when one 1/3 octave sticks out more than 6 dB above the median;
5. the phone-speaker check: while it loses more than `phone_gap` LU (default -4) through the 350 Hz-12 kHz model,
   the lows are lowered in 3 dB steps (at most 12 dB);
6. its loudest 200 ms window brought to the id's `target` LUFS under the peak `ceiling` (look-ahead limiter,
   three passes).

Usage: python master_sfx.py --recipe test_batch.json --takes <takes dir> [<more takes dirs>] --out <dir>
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402


def find_take(dirs: list[Path], gen: str) -> Path:
    for d in dirs:
        hits = list(d.rglob(f"{gen}.*"))
        if hits:
            return hits[0]
    raise SystemExit(f"take {gen} not found in {', '.join(map(str, dirs))}")


def hp_chain(hz: float) -> str:
    return f"highpass=f={hz}:poles=2,highpass=f={hz}:poles=2"


def load_layer(dirs: list[Path], layer: dict) -> np.ndarray:
    """One layer, from its onset: `from_ms`/`to_ms` (a window of the take), `rate` (or `semitones`, a varispeed: the
    pitch and the length change together), `hp`/`lp` (Hz), `max_s` (cut with a 10 ms fade), `ramp_db` (a gain ramp
    across it), `norm_db` (its sample peak), `gain` (dB) and `at` (ms of silence before it)."""
    x = A.mono(A.decode(find_take(dirs, layer["take"])))
    # a window of the take (ms, before the rate change): a part to level on its own, such as a quiet creak
    lo, hi = int(float(layer.get("from_ms", 0)) / 1000 * A.SR), layer.get("to_ms")
    x = x[lo : int(float(hi) / 1000 * A.SR) if hi is not None else len(x)]
    rate = float(layer.get("rate", 2 ** (float(layer.get("semitones", 0.0)) / 12)))
    filters = []
    if rate != 1.0:
        filters.append(f"asetrate={int(round(A.SR * rate))},aresample={A.SR}")
    if layer.get("hp"):
        filters.append(hp_chain(layer["hp"]))
    if layer.get("lp"):
        filters.append(f"lowpass=f={layer['lp']}:poles=2,lowpass=f={layer['lp']}:poles=2")
    if filters:
        x = A.filt(x, ",".join(filters))
    on = onset(x)
    x = x[max(0, on - int(0.003 * A.SR)) :]
    if layer.get("max_s"):
        n = min(len(x), int(float(layer["max_s"]) * A.SR))
        x = x[:n].copy()
        fo = min(int(0.01 * A.SR), n // 2)
        if fo > 0:
            x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    # a swell drawn onto a take that decays (`ramp_db`: the gain in dB at its start and end, linear in dB), then the
    # layer's sample peak set to `norm_db` (dBFS) so a recipe states each layer's level against the others
    if layer.get("ramp_db"):
        a, b = (float(v) for v in layer["ramp_db"])
        x = x * 10 ** (np.linspace(a, b, len(x)) / 20)
    if layer.get("norm_db") is not None:
        pk = float(np.max(np.abs(x))) or 1.0
        x = x * (10 ** (float(layer["norm_db"]) / 20) / pk)
    pad = int(float(layer.get("at", 0.0)) / 1000 * A.SR)
    if pad > 0:
        x = np.concatenate([np.zeros(pad), x])
    return x * 10 ** (float(layer.get("gain", 0.0)) / 20)


def onset(x: np.ndarray) -> int:
    env = A.envelope_db(x, 0.001)
    return int(np.argmax(env > float(np.max(env)) - 40)) * int(0.001 * A.SR)


def trim(x: np.ndarray, max_s: float, fade_s: float = 0.02, keep_start: bool = False) -> np.ndarray:
    # `keep_start`: the variant starts at 0, its layers where their `at` puts them, so a cue timed to an animation
    # (an impact so many ms after the call) keeps its timing; otherwise it starts 3 ms before its onset
    on = 0 if keep_start else onset(x)
    start = max(0, on - int(0.003 * A.SR))
    x = x[start:]
    env = A.envelope_db(x, 0.005)
    above = np.nonzero(env > float(np.max(env)) - 50)[0]
    end = (int(above[-1]) + 1) * int(0.005 * A.SR) if len(above) else len(x)
    end = min(end, int(max_s * A.SR), len(x))
    x = x[:end].copy()
    fi, fo = int(0.002 * A.SR), min(int(fade_s * A.SR), len(x) // 2)
    x[:fi] *= np.linspace(0, 1, fi)
    if fo > 0:
        x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    return x


def tame_presence(x: np.ndarray) -> tuple[np.ndarray, float]:
    excess = A.presence_peak(x) - 6
    if excess <= 0 or len(x) < 2048:
        return x, 0.0
    c, lv = A.third_octaves(x, 2000, 5000)
    f0 = float(c[int(np.argmax(lv))])
    dip = min(6.0, excess)
    return A.filt(x, f"equalizer=f={f0:.0f}:t=q:w=1.4:g={-dip:.1f}"), dip


def fit_phone(x: np.ndarray, want: float) -> tuple[np.ndarray, float]:
    cut = 0.0
    y = x
    while A.phone_gap(y) < want and cut > -12:
        cut -= 3
        y = A.filt(x, f"bass=g={cut}:f=150:t=q:w=0.7")
    return y, cut


def loudness_to(x: np.ndarray, target: float, ceiling: float) -> np.ndarray:
    y = x
    for _ in range(3):
        y = y * 10 ** ((target - A.max_window_lufs(y)) / 20)
        y = A.limit(y, ceiling)
    return y


def master_variant(dirs: list[Path], spec: dict, var: dict | str) -> tuple[np.ndarray, dict]:
    if isinstance(var, str):
        layers = [{"take": var}]
    else:
        layers = var["layers"]
    parts = [load_layer(dirs, l) for l in layers]
    n = max(len(p) for p in parts)
    x = np.zeros(n)
    for p in parts:
        x[: len(p)] += p
    chain = [hp_chain(spec.get("hp", 45))]
    if spec.get("eq"):
        chain.append(spec["eq"])
    x = A.filt(x, ",".join(chain))
    x = trim(x, float(spec.get("max_s", 1.0)), float(spec.get("fade_s", 0.02)), bool(spec.get("keep_start", False)))
    x, dip = tame_presence(x)
    x, cut = fit_phone(x, float(spec.get("phone_gap", -4.0)))
    x = loudness_to(x, float(spec["target"]), float(spec.get("ceiling", -1.5)))
    info = {
        "takes": [l["take"] for l in layers],
        "seconds": round(len(x) / A.SR, 4),
        "max200": round(A.max_window_lufs(x), 2),
        "true_peak": round(A.true_peak(x), 2),
        "phone_gap": round(A.phone_gap(x), 1),
        "presence_dip_db": round(dip, 1),
        "low_cut_db": cut,
        "centroid": round(A.centroid(x)),
    }
    return x, info


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--recipe", type=Path, required=True)
    ap.add_argument("--takes", type=Path, nargs="+", required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--only", default="")
    args = ap.parse_args(argv)
    recipe = json.loads(args.recipe.read_text())["sfx"]
    only = {s for s in args.only.split(",") if s}
    args.out.mkdir(parents=True, exist_ok=True)
    index_file = args.out / "index.json"
    index = json.loads(index_file.read_text()) if index_file.exists() else {}
    for sid, spec in recipe.items():
        if only and sid not in only:
            continue
        variants = spec.get("variants") or spec["takes"]
        rows = []
        for k, var in enumerate(variants):
            x, info = master_variant(args.takes, spec, var)
            A.encode_wav(args.out / f"{sid}.{k}.wav", x)
            rows.append(info)
            print(f"{sid:18s} v{k} {info['seconds']:5.3f}s L200 {info['max200']:6.1f} tp {info['true_peak']:5.1f} phone {info['phone_gap']:5.1f} dip {info['presence_dip_db']:3.1f} lowcut {info['low_cut_db']:4.0f} cen {info['centroid']:5d}")
        index[sid] = {"target": spec["target"], "ceiling": spec.get("ceiling", -1.5), "variants": rows}
    index_file.write_text(json.dumps(index, indent=1, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
