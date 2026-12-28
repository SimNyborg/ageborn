"""Encodes the mastered ElevenLabs test batch for the game and writes its manifest (queue items 53 and 54).

The test batch plays only behind the dev switch (`?dev=1&sound=eleven`, `src/audio/soundSet.ts`) until the owner
has heard it, so it does not touch the shipped manifest (`src/audio/assets.gen.ts`) or the files `build.py` owns:

- the effects go into one extra sprite sheet, `public/audio/eleven/eleven.<hash>.ogg` (and `.m4a`), packed and
  encoded exactly as `build.py` packs and encodes a sound group: a 3 ms sync burst at 20 ms, 150 ms lead, 50 ms
  between variants, mono Ogg Opus 40 kbps and AAC-LC 48 kbps;
- each music cue becomes `public/audio/eleven/<cue>.<hash>.ogg` (stereo Opus 48 kbps) and `.m4a` (AAC 56 kbps), with
  its loop window;
- each whole menu take (`--menu-take`, P7: every paid take of the menu cue, mastered to play through once by
  `master_music.py --whole`) becomes `tools/audio/eleven/takes/<name>.<hash>.ogg` and `.m4a` in the same formats,
  without a loop window. They stay out of `public/` and the manifest (nothing plays them, so they would only be deploy
  weight; release review F13) until a menu pool (`music.ts`) plays them;
- each announcer line (`--announcer`, P7: the owner's voice B; `three`, `two`, `one`, `fight`, `victory`, `defeat`,
  `legendary`) becomes `announce_<line>.<hash>.ogg` (mono Opus 64 kbps, as the narrator's lines) and `.m4a` (AAC
  48 kbps), with its text and language (`<line>.json` beside the master). Until a hook says them
  (docs/requests/p7-announcer-hooks.md) they wait in `tools/audio/eleven/announcer/` with an `announcer.json` index
  and stay out of `public/` and the manifest, as the menu takes do (audio release pass A6). `--ship-announcer` puts
  them in `public/audio/eleven/` and `ELEVEN_ANNOUNCER`, for the change that lands the hooks. Given alone (no
  `--sfx`, no `--announcer`), it ships the held files as they are, byte for byte, from the index: the masters need
  not be on disk, nothing is encoded again, and the rest of the manifest is kept;
- `src/audio/eleven.gen.ts` lists them in the shipped manifest's shapes, plus each cue's level trim (dB, in place of
  `FILE_GAIN_DB`) so the new cue plays as loud in the game as the one it stands in for.

`build.py` prunes only `public/audio/sfx` and `public/audio/music`, so a full rebuild of the in-house audio keeps
these files. Stale files of this script (an earlier hash) are deleted.

An announcer line's AAC copy keeps its true peak at or under `AAC_CEILING_DBTP` (-1.5 dBTP, the Ogg files' level;
AA-14 hygiene): AAC at 48 kbps overshoots a peak by up to about 1.3 dB, so a copy over the ceiling is encoded again
through a peak limiter, as lightly as reaches it (`aac_under_ceiling`). `--retrim-aac <line> ...` does this for shipped
lines from their Ogg file (the masters need not be on disk), renames the copy by its new hash and updates the manifest.

Usage: python install.py --sfx <masters/sfx> --music <cue=master.wav[:gainDb]> ... [--menu-take <name=take.wav> ...]
       [--announcer <line=line.wav> ...] [--ship-announcer] [--root <repo>]
       python install.py --ship-announcer [--root <repo>]     (ship the held announcer lines as they are)
       python install.py --retrim-aac <line> ... [--root <repo>]   (a shipped line's AAC copy under the ceiling)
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


def encode(wav: Path, out_dir: Path, name: str, kbps: int, aac_kbps: int, mono: bool, application: str = "audio") -> tuple[str, int, str]:
    """`build.py`'s `_encode`: bit-exact Ogg Opus and AAC-LC, named by content hash. `application` is libopus's:
    "audio" lets the encoder switch to SILK/CELT hybrid on quiet, dark passages; "lowdelay" keeps every packet CELT,
    which the era beds need (in hybrid mode a dark bed loses its mids and a loop's two margins code differently)."""
    out_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        ogg, m4a = Path(tmp) / "x.ogg", Path(tmp) / "x.m4a"
        ch = ["-ac", "1"] if mono else []
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), *ch, "-c:a", "libopus", "-b:a", f"{kbps}k", "-vbr", "constrained", "-compression_level", "10", "-application", application, "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-serial_offset", "1", str(ogg)], check=True)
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
        files[name] = {"src": oname, "bytes": size, "seconds": meta["seconds"], "alt": aname}
        print(f"  {name} {oname}: {meta['seconds']} s, played through, {size / 1024:.0f} KB")
    return files


VOICE_KBPS, VOICE_AAC = 64, 48
AAC_CEILING_DBTP = -1.5
# Peak limiter ceilings tried in turn (linear, from -1 dB down in 0.5 dB steps): the first whose AAC copy is under
# `AAC_CEILING_DBTP` is kept, so the limiter touches only the peaks it must.
LIMITS = [round(10 ** (-db / 20), 4) for db in (1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0)]


def true_peak_db(path: Path) -> float:
    """The file's true peak (dBTP, ffmpeg's EBU R128 meter with 4x oversampling)."""
    out = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    peak = [ln for ln in out.splitlines() if ln.strip().startswith("Peak:")]
    return float(peak[-1].split()[1])


def aac_under_ceiling(src: Path, out: Path, aac_kbps: int) -> float:
    """Encodes `src` (mono) to AAC at `out` with its true peak at or under the ceiling; returns that peak (dBTP)."""
    base = ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ac", "1"]
    tail = ["-c:a", "aac", "-b:a", f"{aac_kbps}k", "-ar", str(SR), "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-movflags", "+faststart", str(out)]
    subprocess.run(base + tail, check=True)
    peak = true_peak_db(out)
    for limit in LIMITS:
        if peak <= AAC_CEILING_DBTP:
            break
        # oversampled, so the limiter sees the peaks between samples too
        subprocess.run(base + ["-af", f"aresample={4 * SR},alimiter=limit={limit}:level=false:attack=1:release=50,aresample={SR}"] + tail, check=True)
        peak = true_peak_db(out)
    if peak > AAC_CEILING_DBTP:
        raise SystemExit(f"{src}: AAC copy still peaks at {peak} dBTP")
    return peak


def retrim_aac(root: Path, lines: list[str]) -> int:
    """Puts shipped announcer lines' AAC copies under the ceiling, from their Ogg files; renames them and the manifest's alt."""
    out_dir = root / "public" / "audio" / "eleven"
    gen = root / "src" / "audio" / "eleven.gen.ts"
    text = gen.read_text()
    for line in lines:
        oggs = sorted(out_dir.glob(f"announce_{line}.*.ogg"))
        olds = sorted(out_dir.glob(f"announce_{line}.*.m4a"))
        if len(oggs) != 1 or len(olds) != 1:
            raise SystemExit(f"announce_{line}: expected one .ogg and one .m4a in {out_dir}")
        before = true_peak_db(olds[0])
        with tempfile.TemporaryDirectory() as tmp:
            m4a = Path(tmp) / "x.m4a"
            peak = aac_under_ceiling(oggs[0], m4a, VOICE_AAC)
            data = m4a.read_bytes()
        name = f"announce_{line}.{hashlib.sha1(data).hexdigest()[:8]}.m4a"
        old_ref, new_ref = f'"audio/eleven/{olds[0].name}"', f'"audio/eleven/{name}"'
        if text.count(old_ref) != 1:
            raise SystemExit(f"{old_ref} is not listed once in {gen}")
        text = text.replace(old_ref, new_ref)
        if name != olds[0].name:
            olds[0].unlink()
        (out_dir / name).write_bytes(data)
        print(f"  announce_{line}: AAC {before} -> {peak} dBTP, {name}")
    gen.write_text(text)
    return 0


def install_announcer(specs: list[str], out_dir: Path) -> dict:
    files = {}
    for spec in specs:
        line, path = spec.split("=", 1)
        wav = Path(path)
        meta = json.loads(wav.with_suffix(".json").read_text())
        oname, size, aname = encode(wav, out_dir, f"announce_{line}", VOICE_KBPS, VOICE_AAC, mono=True)
        aname = ceil_aac(out_dir, f"announce_{line}", aname, wav)
        files[line] = {"src": f"audio/eleven/{oname}", "alt": f"audio/eleven/{aname}", "seconds": meta["seconds"], "bytes": size, "text": meta["text"], "lang": meta["lang"]}
        print(f"  announcer {line} {oname}: {meta['seconds']} s, {size / 1024:.0f} KB")
    return files


def ceil_aac(out_dir: Path, name: str, aname: str, wav: Path) -> str:
    """The AAC copy `encode` wrote, under the ceiling: encoded again from the master if it peaks over; its new name."""
    if true_peak_db(out_dir / aname) <= AAC_CEILING_DBTP:
        return aname
    with tempfile.TemporaryDirectory() as tmp:
        m4a = Path(tmp) / "x.m4a"
        aac_under_ceiling(wav, m4a, VOICE_AAC)
        data = m4a.read_bytes()
    (out_dir / aname).unlink()
    fixed = f"{name}.{hashlib.sha1(data).hexdigest()[:8]}.m4a"
    (out_dir / fixed).write_bytes(data)
    return fixed


def hold_announcer(specs: list[str], out_dir: Path) -> None:
    """The announcer lines while no hook says them: next to the tools with an index, stale hashes pruned (A6)."""
    if not specs:
        return
    out_dir.mkdir(parents=True, exist_ok=True)
    old = {p.name for p in out_dir.glob("announce_*")}
    files = install_announcer(specs, out_dir)
    index = {line: {**f, "src": Path(f["src"]).name, "alt": Path(f["alt"]).name} for line, f in files.items()}
    (out_dir / "announcer.json").write_text(json.dumps(index, indent=2) + "\n")
    for name in old - {f["src"] for f in index.values()} - {f["alt"] for f in index.values()}:
        (out_dir / name).unlink()


def ts(v) -> str:
    return json.dumps(v)


ANNOUNCER_NOTE = {
    False: [
        " *   Empty until those hooks land: the lines wait in `tools/audio/eleven/announcer/` (`install.py --ship-announcer`",
        " *   lists them here and puts them in `public/`; audio release pass A6).",
    ],
    True: [
        " *   Shipped with the hooks that say them (`install.py --ship-announcer`), behind the release switch",
        " *   `ANNOUNCER_LIVE` (`announcer.ts`).",
    ],
}


def announcer_block(announcer: dict) -> list[str]:
    lines = ["export const ELEVEN_ANNOUNCER: Readonly<Record<string, AnnouncerFile>> = {"]
    for line, f in announcer.items():
        lines.append(f"  {line}: {{ src: {ts(f['src'])}, alt: {ts(f['alt'])}, seconds: {f['seconds']}, bytes: {f['bytes']}, text: {ts(f['text'])}, lang: {ts(f['lang'])} }},")
    return lines + ["};"]


def ship_held(root: Path) -> int:
    """Ships the held announcer lines as they are (A6 → the hooks): moved into public/, listed in the manifest.

    The files keep their bytes and names (their hashes are of their contents), so nothing is encoded again and the
    masters need not be on disk. Only the manifest's announcer list and its note change.
    """
    held = root / "tools" / "audio" / "eleven" / "announcer"
    out_dir = root / "public" / "audio" / "eleven"
    index = json.loads((held / "announcer.json").read_text())
    announcer = {}
    for line, f in index.items():
        for key in ("src", "alt"):
            src = held / f[key]
            if not src.exists() or src.stat().st_size == 0:
                raise SystemExit(f"missing held file {src}")
        announcer[line] = {**f, "src": f"audio/eleven/{f['src']}", "alt": f"audio/eleven/{f['alt']}"}
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in index.values():
        for key in ("src", "alt"):
            (held / f[key]).replace(out_dir / f[key])
    (held / "announcer.json").unlink()
    if not any(held.iterdir()):
        held.rmdir()
    gen = root / "src" / "audio" / "eleven.gen.ts"
    text = gen.read_text()
    start = text.index("export const ELEVEN_ANNOUNCER")
    end = text.index("};", start) + 2
    text = text[:start] + "\n".join(announcer_block(announcer)) + text[end:]
    old_note, new_note = "\n".join(ANNOUNCER_NOTE[False]), "\n".join(ANNOUNCER_NOTE[True])
    if old_note in text:
        text = text.replace(old_note, new_note)
    gen.write_text(text)
    total = sum(f["bytes"] for f in index.values())
    print(f"shipped {len(index)} announcer lines ({2 * len(index)} files, Ogg {total / 1024:.0f} KB) into {out_dir}")
    return 0


def write_manifest(path: Path, sheets: dict, entries: dict, music: dict, gains: dict, announcer: dict) -> None:
    lines = [
        "/**",
        " * Generated by `tools/audio/eleven/install.py`: the ElevenLabs test batch (owner queue items 53 and 54). Do not edit",
        " * by hand. The dev switch (`?dev=1&sound=eleven`, `soundSet.ts`) plays all of it; every player hears the ids and",
        " * cues the owner picked (`LIVE_PICKS` in `soundSet.ts`). The shipped manifest is `assets.gen.ts`, whose shapes these are.",
        " *",
        " * - `ELEVEN_SFX_SHEETS` / `ELEVEN_SFX_FILES`: one extra sprite sheet and the sound ids it replaces.",
        " * - `ELEVEN_MUSIC_FILES`: the cues it replaces, with their loop windows; `ELEVEN_MUSIC_GAIN_DB`: their level trims",
        " *   (in place of `FILE_GAIN_DB`), set so each plays as loud in the game as the cue it stands in for.",
        " * - The paid whole takes of the menu cue are not shipped: `install.py --menu-take` keeps them in",
        " *   `tools/audio/eleven/takes/` until a menu pool plays them (release review F13).",
        " * - `ELEVEN_ANNOUNCER`: the announcer's lines in the owner's voice B (P7), each with its text and language; the audio",
        " *   service plays them on the voice bus (`announce`), where the countdown, the result and the reveal ask for them.",
        *ANNOUNCER_NOTE[bool(announcer)],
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
    lines += ["};", "", *announcer_block(announcer), ""]
    path.write_text("\n".join(lines))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--sfx", type=Path, help="masters/sfx (index.json and <id>.<k>.wav); required unless --ship-announcer is given alone")
    ap.add_argument("--music", nargs="*", default=[], help="cue=path/to/master.wav[:gainDb]")
    ap.add_argument("--menu-take", nargs="*", default=[], help="name=path/to/whole_take.wav (master_music.py --whole)")
    ap.add_argument("--announcer", nargs="*", default=[], help="line=path/to/line.wav (a line.json beside it: seconds, text, lang)")
    ap.add_argument("--ship-announcer", action="store_true", help="ship the announcer lines (public/ and the manifest) once a hook says them")
    ap.add_argument("--retrim-aac", nargs="*", default=[], help="shipped announcer lines whose AAC copy to put under the ceiling (from the Ogg)")
    ap.add_argument("--root", type=Path, default=ROOT)
    args = ap.parse_args(argv)
    if args.retrim_aac:
        return retrim_aac(args.root, args.retrim_aac)
    if args.sfx is None:
        if args.ship_announcer and not args.announcer and not args.music and not args.menu_take:
            return ship_held(args.root)
        ap.error("--sfx is required (only --ship-announcer alone ships the held lines without it)")
    out_dir = args.root / "public" / "audio" / "eleven"
    old = set(p.name for p in out_dir.glob("*")) if out_dir.exists() else set()
    sheets, entries = pack_sfx(args.sfx, out_dir)
    music, gains = install_music(args.music, out_dir)
    # The whole takes go next to the tools, not into public/: nothing plays them yet (release review F13).
    install_takes(args.menu_take, args.root / "tools" / "audio" / "eleven" / "takes")
    # The announcer lines ship only with the hooks that say them (A6); until then they wait next to the tools.
    if args.ship_announcer:
        announcer = install_announcer(args.announcer, out_dir)
    else:
        hold_announcer(args.announcer, args.root / "tools" / "audio" / "eleven" / "announcer")
        announcer = {}
    keep = {Path(s["src"]).name for s in sheets.values()} | {Path(s["alt"]).name for s in sheets.values()}
    keep |= {Path(m["src"]).name for m in music.values()} | {Path(m["alt"]).name for m in music.values()}
    keep |= {Path(m["src"]).name for m in announcer.values()} | {Path(m["alt"]).name for m in announcer.values()}
    for name in old - keep:
        (out_dir / name).unlink()
    write_manifest(args.root / "src" / "audio" / "eleven.gen.ts", sheets, entries, music, gains, announcer)
    total = sum((out_dir / n).stat().st_size for n in keep)
    print(f"installed {len(keep)} files, {total / 1024:.0f} KB in {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
