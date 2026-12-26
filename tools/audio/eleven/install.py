"""Encodes the mastered ElevenLabs test batch for the game and writes its manifest (queue items 53 and 54).

The test batch plays only behind the dev switch (`?dev=1&sound=eleven`, `src/audio/soundSet.ts`) until the owner
has heard it, so it does not touch the shipped manifest (`src/audio/assets.gen.ts`) or the files `build.py` owns:

- the effects go into one extra sprite sheet, `public/audio/eleven/eleven.<hash>.ogg` (and `.m4a`), packed and
  encoded exactly as `build.py` packs and encodes a sound group: a 3 ms sync burst at 20 ms, 150 ms lead, 50 ms
  between variants, mono Ogg Opus 40 kbps and AAC-LC 48 kbps;
- each music cue becomes `public/audio/eleven/<cue>.<hash>.ogg` (stereo Opus 48 kbps) and `.m4a` (AAC 56 kbps), with
  its loop window;
- each whole menu take (`--menu-take`, P7: every paid take of the menu cue, mastered to play through once by
  `master_music.py --whole`) becomes `public/audio/eleven/<name>.<hash>.ogg` and `.m4a` in the same formats, without a
  loop window, for the menu pool (`music.ts`);
- each announcer line (`--announcer`, P7: the owner's voice B; `three`, `two`, `one`, `fight`, `victory`, `defeat`,
  `legendary`) becomes `public/audio/eleven/announce_<line>.<hash>.ogg` (mono Opus 64 kbps, as the narrator's lines)
  and `.m4a` (AAC 48 kbps), with its text and language (`<line>.json` beside the master);
- `src/audio/eleven.gen.ts` lists them in the shipped manifest's shapes, plus each cue's level trim (dB, in place of
  `FILE_GAIN_DB`) so the new cue plays as loud in the game as the one it stands in for.

`build.py` prunes only `public/audio/sfx` and `public/audio/music`, so a full rebuild of the in-house audio keeps
these files. Stale files of this script (an earlier hash) are deleted.

Usage: python install.py --sfx <masters/sfx> --music <cue=master.wav[:gainDb]> ... [--menu-take <name=take.wav> ...]
       [--announcer <line=line.wav> ...] [--root <repo>]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_np as A  # noqa: E402

SR = 48000
GAP_S = 0.05
SYNC_AT_S = 0.02
LEAD_S = 0.15
SFX_KBPS, SFX_AAC = 40, 48
MUSIC_KBPS, MUSIC_AAC = 48, 56
ROOT = Path(__file__).resolve().parents[3]


def sync_burst() -> np.ndarray:
    n = int(0.003 * SR)
    t = np.arange(n) / SR
    return 0.5 * np.sin(2 * np.pi * 1000 * t) * np.hanning(n)


def detect_sync(x: np.ndarray) -> float:
    head = np.abs(x[: int(0.1 * SR)])
    peak = float(head.max()) if len(head) else 0.0
    return float(np.argmax(head > 0.1 * peak)) / SR if peak > 0 else 0.0


def encode(wav: Path, out_dir: Path, name: str, kbps: int, aac_kbps: int, mono: bool) -> tuple[str, int, str]:
    """`build.py`'s `_encode`: bit-exact Ogg Opus and AAC-LC, named by content hash."""
    out_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        ogg, m4a = Path(tmp) / "x.ogg", Path(tmp) / "x.m4a"
        ch = ["-ac", "1"] if mono else []
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), *ch, "-c:a", "libopus", "-b:a", f"{kbps}k", "-vbr", "constrained", "-compression_level", "10", "-application", "audio", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-serial_offset", "1", str(ogg)], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), *ch, "-c:a", "aac", "-b:a", f"{aac_kbps}k", "-ar", str(SR), "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-movflags", "+faststart", str(m4a)], check=True)
        data, adata = ogg.read_bytes(), m4a.read_bytes()
    oname = f"{name}.{hashlib.sha1(data).hexdigest()[:8]}.ogg"
    aname = f"{name}.{hashlib.sha1(adata).hexdigest()[:8]}.m4a"
    (out_dir / oname).write_bytes(data)
    (out_dir / aname).write_bytes(adata)
    return oname, len(data), aname


def read_wav(path: Path) -> np.ndarray:
    return A.decode(path)


def pack_sfx(masters: Path, out_dir: Path) -> tuple[dict, dict]:
    index = json.loads((masters / "index.json").read_text())
    burst = sync_burst()
    lead = np.zeros(int(LEAD_S * SR))
    at = int(SYNC_AT_S * SR)
    lead[at : at + len(burst)] = burst
    sync = round(detect_sync(lead), 5)
    gap = np.zeros(int(GAP_S * SR))
    chunks, pos, entries = [lead], len(lead), {}
    for sid in sorted(index):
        spans = []
        for k in range(len(index[sid]["variants"])):
            x = A.mono(read_wav(masters / f"{sid}.{k}.wav"))
            spans.append([round(pos / SR, 5), round(len(x) / SR, 5)])
            chunks += [x, gap]
            pos += len(x) + len(gap)
        entries[sid] = {"sheet": "eleven", "variants": spans}
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "eleven.wav"
        A.encode_wav(wav, np.concatenate(chunks))
        oname, size, aname = encode(wav, out_dir, "eleven", SFX_KBPS, SFX_AAC, mono=True)
    sheet = {"src": f"audio/eleven/{oname}", "bytes": size, "seconds": round(pos / SR, 3), "alt": f"audio/eleven/{aname}", "sync": sync}
    print(f"  eleven sheet {oname}: {len(entries)} ids, {pos / SR:.1f} s, {size / 1024:.0f} KB")
    return {"eleven": sheet}, entries


def install_music(specs: list[str], out_dir: Path) -> tuple[dict, dict]:
    files, gains = {}, {}
    for spec in specs:
        cue, rest = spec.split("=", 1)
        path, _, gain = rest.partition(":")
        wav = Path(path)
        meta = json.loads(wav.with_suffix(".json").read_text())
        oname, size, aname = encode(wav, out_dir, cue, MUSIC_KBPS, MUSIC_AAC, mono=False)
        files[cue] = {"src": f"audio/eleven/{oname}", "bytes": size, "seconds": meta["seconds"], "loopStart": meta["loopStart"], "loopLength": meta["loopLength"], "alt": f"audio/eleven/{aname}"}
        if gain:
            gains[cue] = float(gain)
        print(f"  {cue} {oname}: {meta['seconds']} s, loop {meta['loopStart']} + {meta['loopLength']}, {size / 1024:.0f} KB")
    return files, gains


def install_takes(specs: list[str], out_dir: Path) -> dict:
    files = {}
    for spec in specs:
        name, path = spec.split("=", 1)
        wav = Path(path)
        meta = json.loads(wav.with_suffix(".json").read_text())
        oname, size, aname = encode(wav, out_dir, name, MUSIC_KBPS, MUSIC_AAC, mono=False)
        files[name] = {"src": f"audio/eleven/{oname}", "bytes": size, "seconds": meta["seconds"], "alt": f"audio/eleven/{aname}"}
        print(f"  {name} {oname}: {meta['seconds']} s, played through, {size / 1024:.0f} KB")
    return files


VOICE_KBPS, VOICE_AAC = 64, 48


def install_announcer(specs: list[str], out_dir: Path) -> dict:
    files = {}
    for spec in specs:
        line, path = spec.split("=", 1)
        wav = Path(path)
        meta = json.loads(wav.with_suffix(".json").read_text())
        oname, size, aname = encode(wav, out_dir, f"announce_{line}", VOICE_KBPS, VOICE_AAC, mono=True)
        files[line] = {"src": f"audio/eleven/{oname}", "alt": f"audio/eleven/{aname}", "seconds": meta["seconds"], "bytes": size, "text": meta["text"], "lang": meta["lang"]}
        print(f"  announcer {line} {oname}: {meta['seconds']} s, {size / 1024:.0f} KB")
    return files


def ts(v) -> str:
    return json.dumps(v)


def write_manifest(path: Path, sheets: dict, entries: dict, music: dict, gains: dict, takes: dict, announcer: dict) -> None:
    lines = [
        "/**",
        " * Generated by `tools/audio/eleven/install.py`: the ElevenLabs test batch (owner queue items 53 and 54). Do not edit",
        " * by hand. The dev switch (`?dev=1&sound=eleven`, `soundSet.ts`) plays all of it; every player hears the ids and",
        " * cues the owner picked (`LIVE_PICKS` in `soundSet.ts`). The shipped manifest is `assets.gen.ts`, whose shapes these are.",
        " *",
        " * - `ELEVEN_SFX_SHEETS` / `ELEVEN_SFX_FILES`: one extra sprite sheet and the sound ids it replaces.",
        " * - `ELEVEN_MUSIC_FILES`: the cues it replaces, with their loop windows; `ELEVEN_MUSIC_GAIN_DB`: their level trims",
        " *   (in place of `FILE_GAIN_DB`), set so each plays as loud in the game as the cue it stands in for.",
        " * - `ELEVEN_MENU_TAKES`: every paid take of the menu cue, whole and without a loop window (`master_music.py --whole`),",
        " *   kept in the repository for the menu pool (item 55 audit 2, P7). Nothing plays them yet.",
        " * - `ELEVEN_ANNOUNCER`: the announcer's lines in the owner's voice B (P7), each with its text and language; the audio",
        " *   service plays them on the voice bus (`announce`), where the countdown, the result and the reveal ask for them.",
        " */",
        "import type { MusicFile, SfxFileEntry, SfxSheetFile } from './assets.gen';",
        "",
        "/** One announcer line: its Ogg Opus file and AAC copy, length, size, the words it says and their language. */",
        "export interface AnnouncerFile {",
        "  src: string;",
        "  alt: string;",
        "  seconds: number;",
        "  bytes: number;",
        "  text: string;",
        "  lang: string;",
        "}",
        "",
        "export const ELEVEN_SFX_SHEETS: Readonly<Record<string, SfxSheetFile>> = {",
    ]
    for g, s in sheets.items():
        lines.append(f"  {g}: {{ src: {ts(s['src'])}, bytes: {s['bytes']}, seconds: {s['seconds']}, alt: {ts(s['alt'])}, sync: {s['sync']} }},")
    lines += ["};", "", "export const ELEVEN_SFX_FILES: Readonly<Record<string, SfxFileEntry>> = {"]
    for sid, e in entries.items():
        spans = ", ".join(f"[{a}, {b}]" for a, b in e["variants"])
        lines.append(f"  {sid}: {{ sheet: {ts(e['sheet'])}, variants: [{spans}] }},")
    lines += ["};", "", "export const ELEVEN_MUSIC_FILES: Readonly<Record<string, MusicFile>> = {"]
    for cue, m in music.items():
        lines.append(f"  {ts(cue)}: {{ src: {ts(m['src'])}, bytes: {m['bytes']}, seconds: {m['seconds']}, loopStart: {m['loopStart']}, loopLength: {m['loopLength']}, alt: {ts(m['alt'])} }},")
    lines += ["};", "", "export const ELEVEN_MUSIC_GAIN_DB: Readonly<Record<string, number>> = {"]
    for cue, g in gains.items():
        lines.append(f"  {ts(cue)}: {g},")
    lines += ["};", "", "export const ELEVEN_MENU_TAKES: Readonly<Record<string, MusicFile>> = {"]
    for name, m in takes.items():
        lines.append(f"  {ts(name)}: {{ src: {ts(m['src'])}, bytes: {m['bytes']}, seconds: {m['seconds']}, alt: {ts(m['alt'])} }},")
    lines += ["};", "", "export const ELEVEN_ANNOUNCER: Readonly<Record<string, AnnouncerFile>> = {"]
    for line, f in announcer.items():
        lines.append(f"  {line}: {{ src: {ts(f['src'])}, alt: {ts(f['alt'])}, seconds: {f['seconds']}, bytes: {f['bytes']}, text: {ts(f['text'])}, lang: {ts(f['lang'])} }},")
    lines += ["};", ""]
    path.write_text("\n".join(lines))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--sfx", type=Path, required=True, help="masters/sfx (index.json and <id>.<k>.wav)")
    ap.add_argument("--music", nargs="*", default=[], help="cue=path/to/master.wav[:gainDb]")
    ap.add_argument("--menu-take", nargs="*", default=[], help="name=path/to/whole_take.wav (master_music.py --whole)")
    ap.add_argument("--announcer", nargs="*", default=[], help="line=path/to/line.wav (a line.json beside it: seconds, text, lang)")
    ap.add_argument("--root", type=Path, default=ROOT)
    args = ap.parse_args(argv)
    out_dir = args.root / "public" / "audio" / "eleven"
    old = set(p.name for p in out_dir.glob("*")) if out_dir.exists() else set()
    sheets, entries = pack_sfx(args.sfx, out_dir)
    music, gains = install_music(args.music, out_dir)
    takes = install_takes(args.menu_take, out_dir)
    announcer = install_announcer(args.announcer, out_dir)
    keep = {Path(s["src"]).name for s in sheets.values()} | {Path(s["alt"]).name for s in sheets.values()}
    keep |= {Path(m["src"]).name for m in music.values()} | {Path(m["alt"]).name for m in music.values()}
    keep |= {Path(m["src"]).name for m in takes.values()} | {Path(m["alt"]).name for m in takes.values()}
    keep |= {Path(m["src"]).name for m in announcer.values()} | {Path(m["alt"]).name for m in announcer.values()}
    for name in old - keep:
        (out_dir / name).unlink()
    write_manifest(args.root / "src" / "audio" / "eleven.gen.ts", sheets, entries, music, gains, takes, announcer)
    total = sum((out_dir / n).stat().st_size for n in keep)
    print(f"installed {len(keep)} files, {total / 1024:.0f} KB in {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
