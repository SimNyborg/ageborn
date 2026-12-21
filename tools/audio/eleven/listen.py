"""Builds the owner's before/after listening page for an ElevenLabs batch (queue items 53 and 54).

The page is for the owner, so its text is Danish (CLAUDE.md); everything else here is English. It is one
self-contained HTML file: every clip is an MP3 inside it, turned into a playable file when the page opens, so it can
be sent as one link or one file and plays on a phone.

Clips (all from the shipped files and the batch's masters; nothing is generated here):

- music: the shipped menu cue and the new one at equal loudness (the new one played through its loop point, so the
  seam can be heard), and every take of the new cue, also level-matched;
- effects: per sound id, the shipped variants and the new ones one after the other, each at its designed loudness;
- a short fight on one timeline, once with the shipped effects and once with the new ones, over the shipped Stone
  battle music at the game's mix (the music 20.7 dB under the effects, as the buses and trims put it);
- the announcer: each line in both designed voices, the countdown on the game's 700 ms grid.

Usage: python listen.py --root <repo> --masters <S/audio/masters> --takes <S/audio/takes> --ledger <ledger.jsonl>
         --page-json <page.json> --out <dir>
`page.json` holds the Danish texts, the chosen takes and the ledger rows to show.
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402

SR = A.SR
GAP = 0.45
# The game's mix (src/audio/mixer.ts, music.ts): effects through the battle trim (-1.5 dB), UI through the ui bus
# (0.8), battle music through FILE_GAIN_DB.battle (-12 dB) and the music bus (0.31).
MUSIC_REL_DB = -12 + 20 * np.log10(0.31) + 1.5
UI_REL_DB = 20 * np.log10(0.8) + 1.5


def mp3(x: np.ndarray, path: Path, kbps: int) -> None:
    ch = A.channels_of(x)
    data = np.ascontiguousarray(np.clip(x, -1, 1), dtype=np.float32).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", "-map_metadata", "-1", str(path)], input=data, check=True)


def shipped_entries(root: Path) -> tuple[dict, dict, dict]:
    text = (root / "src" / "audio" / "assets.gen.ts").read_text()
    sheets = {m.group(1): m.group(2) for m in re.finditer(r'^  (\w+): \{ src: "([^"]+)"', text, re.M)}
    files = {}
    for m in re.finditer(r'^  (\w+): \{ sheet: "(\w+)", variants: \[(.*?)\] ?\}', text, re.M):
        spans = [(float(a), float(b)) for a, b in re.findall(r"\[([\d.]+), ([\d.]+)\]", m.group(3))]
        files[m.group(1)] = (m.group(2), spans)
    music = {m.group(1): m.group(2) for m in re.finditer(r'^  "([\w.]+)": \{ src: "([^"]+)"', text, re.M)}
    return sheets, files, music


def seq(clips: list[np.ndarray], gap: float = GAP) -> np.ndarray:
    g = np.zeros(int(gap * SR))
    out = []
    for c in clips:
        out += [c, g]
    return np.concatenate(out) if out else np.zeros(1)


def to_lufs(x: np.ndarray, lufs: float) -> np.ndarray:
    y = x * 10 ** ((lufs - A.integrated_lufs(x)) / 20)
    return A.limit(y, -1.0, 0.003, 0.1)


def stereo(x: np.ndarray) -> np.ndarray:
    return x if x.ndim == 2 else np.stack([x, x], axis=1)


def place(mix: np.ndarray, x: np.ndarray, t: float, db: float, pan: float) -> None:
    at = int(t * SR)
    if at >= len(mix):
        return
    g = 10 ** (db / 20)
    l, r = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2), np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    n = min(len(x), len(mix) - at)
    m = A.mono(x)[:n] * g
    mix[at : at + n, 0] += m * l
    mix[at : at + n, 1] += m * r


def fight(variants: dict[str, list[np.ndarray]], music: np.ndarray, seed: int = 7) -> np.ndarray:
    """A 15 s skirmish: spawns, swings and hits, a heavy, deaths with coins, base hits, a clash, a tap."""
    rng = np.random.default_rng(seed)
    dur = 15.0
    mix = np.zeros((int(dur * SR), 2))
    mus = stereo(music)[: len(mix)]
    mix[: len(mus)] += mus * 10 ** (MUSIC_REL_DB / 20)
    pick = {k: 0 for k in variants}

    def play(sid: str, t: float, pan: float, db: float = 0.0) -> None:
        vs = variants[sid]
        k = pick[sid] % len(vs)
        pick[sid] += 1
        rate = float(rng.uniform(0.94, 1.06))
        x = vs[k]
        idx = np.arange(0, len(x) - 1, rate)
        y = np.interp(idx, np.arange(len(x)), x)
        place(mix, y, t, db + float(rng.uniform(-1.5, 1.5)) + (UI_REL_DB if sid == "ui_click" else 0.0), pan)

    play("ui_click", 0.2, 0.0)
    play("spawn_pop", 0.35, -0.5)
    play("spawn_pop", 1.1, -0.45)
    for k, t in enumerate([2.2, 2.9, 3.6, 4.3]):
        hit = ["hit_blunt", "hit_slash", "hit_blunt", "hit_pierce"][k]
        play("swing_whoosh", t, -0.1 + 0.05 * k)
        play(hit, t + 0.14, 0.05 * k)
    play("hit_heavy", 5.2, 0.15)
    play("die_bio", 5.5, 0.2)
    play("coin_gain", 5.75, 0.2)
    for t in (6.6, 7.4, 8.2):
        play("base_hit", t, 0.6)
    for k in range(9):
        t = 9.2 + 0.11 * k + float(rng.uniform(0, 0.05))
        play(["hit_blunt", "hit_slash", "hit_pierce"][k % 3], t, float(rng.uniform(-0.3, 0.3)))
        if k % 3 == 0:
            play("swing_whoosh", t - 0.12, float(rng.uniform(-0.3, 0.3)))
    play("die_bio", 10.6, -0.1)
    play("coin_gain", 10.85, -0.1)
    play("die_bio", 11.3, 0.1)
    play("coin_gain", 11.55, 0.1)
    play("hit_heavy", 12.4, 0.0)
    play("ui_click", 13.2, 0.0)
    play("spawn_pop", 13.35, -0.5)
    fade = int(0.8 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return mix


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, required=True)
    ap.add_argument("--masters", type=Path, required=True)
    ap.add_argument("--takes", type=Path, required=True)
    ap.add_argument("--page-json", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args(argv)
    cfg = json.loads(args.page_json.read_text())
    out = args.out
    (out / "clips").mkdir(parents=True, exist_ok=True)
    sheets, files, music = shipped_entries(args.root)
    clips: dict[str, Path] = {}

    def save(name: str, x: np.ndarray, kbps: int) -> None:
        p = out / "clips" / f"{name}.mp3"
        mp3(x, p, kbps)
        clips[name] = p

    # music
    old_menu = A.decode(args.root / "public" / music["music.menu"], channels=2)
    save("menu_before", to_lufs(old_menu, -18), 112)
    new = A.decode(args.masters / "music" / "music.menu.wav", channels=2)
    meta = json.loads((args.masters / "music" / "music.menu.json").read_text())
    a, ln = int(meta["loopStart"] * SR), int(meta["loopLength"] * SR)
    through = np.concatenate([new[: a + ln], new[a : a + int(12 * SR)]])
    env = A.window_lufs(new, 0.4, 0.3)
    cfg["wave"] = [round(float(v), 1) for v in np.maximum(env, float(np.max(env)) - 30)]
    cfg["seconds"] = round(len(new) / SR, 2)
    cfg["loop"] = [meta["loopStart"], round(meta["loopStart"] + meta["loopLength"], 3)]
    save("menu_after", to_lufs(through, -18), 112)
    for k, take in enumerate(cfg["menu_takes"]):
        x = A.decode(next(args.takes.rglob(f"{take}.mp3")), channels=2)
        save(f"menu_take_{k + 1}", to_lufs(x, -18), 96)

    # effects, before and after, each at its designed loudness (+6 dB for the page)
    page_db = 6.0
    old_sheet_audio: dict[str, np.ndarray] = {}
    new_variants: dict[str, list[np.ndarray]] = {}
    old_variants: dict[str, list[np.ndarray]] = {}
    for sid in cfg["sfx"]:
        sheet, spans = files[sid]
        if sheet not in old_sheet_audio:
            old_sheet_audio[sheet] = A.mono(A.decode(args.root / "public" / sheets[sheet]))
        sx = old_sheet_audio[sheet]
        old_variants[sid] = [sx[int(o * SR) : int((o + d) * SR)] for o, d in spans]
        new_variants[sid] = [A.mono(A.decode(p)) for p in sorted((args.masters / "sfx").glob(f"{sid}.*.wav"))]
        g = 10 ** (page_db / 20)
        save(f"sfx_{sid}_before", seq([v * g for v in old_variants[sid]]), 96)
        save(f"sfx_{sid}_after", seq([v * g for v in new_variants[sid]]), 96)

    # the fight, over the shipped Stone battle music at the game's mix
    stone = A.decode(args.root / "public" / music["music.stone"], channels=2)[int(8 * SR) :]
    before = fight(old_variants, stone)
    after = fight(new_variants, stone)
    pg = 10 ** ((-16 - A.integrated_lufs(before)) / 20)
    save("fight_before", A.limit(before * pg, -1.0), 112)
    save("fight_after", A.limit(after * pg, -1.0), 112)

    # the announcer, alone and in the game's mix: the voice bus (0.5) over the music bus (0.31), the music ducked
    # 6 dB while a line plays (A13); the countdown over the Stone battle cue's opening, "Victory!" over the victory
    # stinger, "Legendary!" after the Legendary burst (capsule sheet, effects bus)
    voice_db = 20 * np.log10(0.5)
    stinger_db = -3 + 20 * np.log10(0.31)
    stone_db = -12 + 20 * np.log10(0.31)
    stone_head = A.decode(args.root / "public" / music["music.stone"], channels=2)[: int(6 * SR)]
    victory = A.decode(args.root / "public" / music["stinger.victory"], channels=2)
    cap_sheet, cap_spans = files["rarity_legendary"]
    cap = A.mono(A.decode(args.root / "public" / sheets[cap_sheet]))
    burst = cap[int(cap_spans[0][0] * SR) : int(sum(cap_spans[0]) * SR)]

    def context(bed: np.ndarray, bed_db: float, line: np.ndarray, at: float, length: float) -> np.ndarray:
        mix = np.zeros((int(length * SR), 2))
        b = stereo(bed)[: len(mix)]
        duck = np.ones(len(mix))
        s, e = int(at * SR), int(at * SR) + len(line)
        duck[s:e] = 10 ** (-6 / 20)
        ramp = int(0.05 * SR)
        duck[max(0, s - ramp) : s] = np.linspace(1, 10 ** (-6 / 20), s - max(0, s - ramp))
        tail = min(len(duck), e + int(0.35 * SR)) - e
        if tail > 0:
            duck[e : e + tail] = np.linspace(10 ** (-6 / 20), 1, tail)
        mix[: len(b)] += b * (10 ** (bed_db / 20)) * duck[: len(b), None]
        place(mix, line, at, voice_db, 0.0)
        return mix

    for voice, takes in cfg["voices"].items():
        for line, take in takes.items():
            name = "countdown_grid" if line == "countdown" else line
            x = A.mono(A.decode(args.masters / "vo" / voice / f"{name}.{take}.wav"))
            save(f"vo_{voice}_{line}", x, 96)
            if line == "countdown":
                ctx = context(stone_head, stone_db, x, 0.6, 5.0)
            elif line == "victory":
                ctx = context(victory, stinger_db, x, 0.25, 6.0)
            elif line == "legendary":
                bed = np.zeros(int(4.5 * SR))
                bed[: len(burst)] = burst[: len(bed)]
                ctx = context(bed, 0.0, x, 0.9, 4.5)
            else:
                continue
            save(f"vo_{voice}_{line}_ctx", A.limit(ctx * 10 ** (8 / 20), -1.0), 112)

    # the page
    data = {k: base64.b64encode(p.read_bytes()).decode() for k, p in clips.items()}
    tpl = (Path(__file__).resolve().parent / "listen_page.html").read_text()
    page = tpl.replace("/*CLIPS*/{}", json.dumps(data)).replace("/*PAGE*/{}", json.dumps(cfg, ensure_ascii=False))
    (out / "index.html").write_text(page)
    total = sum(p.stat().st_size for p in clips.values())
    print(f"{len(clips)} clips, {total / 1024 / 1024:.1f} MB; page {(out / 'index.html').stat().st_size / 1024 / 1024:.1f} MB at {out / 'index.html'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
