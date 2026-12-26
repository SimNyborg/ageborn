"""Switches on the owner's picks from the ElevenLabs test batch for every player (item 55 audit 2, P7 step 2).

The owner answers the listening page (E1): which menu take, which voice, and which of the ten new effects are better.
This script writes those effect ids and music cues into `LIVE_PICKS` in `src/audio/soundSet.ts`, the one line that
decides what of the batch every player hears (the dev switch `?dev=1&sound=eleven` still plays all of it). It checks
that every id and cue is in the batch's manifest (`src/audio/eleven.gen.ts`).

A menu take other than the installed one is installed first, so `music.menu` points at it:

    python tools/audio/eleven/install.py --sfx <masters/sfx> --music music.menu=<menu_loops/menu_takeN.wav>:0.0 \
        [--menu-take <name>=<take.wav> ...]   (whole takes: kept in tools/audio/eleven/takes/, never shipped)

The voice has no switch here: the announcer's lines have no place in the game yet, and the narrator's voice is
chosen by its own A/B (P7 step 5).

Usage: python switch_on.py --sfx hit_pierce,hit_slash [--music music.menu] [--root <repo>]
       python switch_on.py --none          (back to no picks)
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LINE = re.compile(r"^export const LIVE_PICKS: LivePicks = \{.*\};$", re.M)


def batch_ids(gen: str, export: str) -> set[str]:
    part = gen.split(f"export const {export}")[1].split("};")[0]
    return set(re.findall(r'^\s+"?([a-z0-9_.]+)"?: \{', part, re.M))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--sfx", default="", help="comma-separated effect ids the owner picked")
    ap.add_argument("--music", default="", help="comma-separated music cues the owner picked (music.menu)")
    ap.add_argument("--none", action="store_true", help="clear the picks")
    ap.add_argument("--root", type=Path, default=ROOT)
    args = ap.parse_args(argv)
    gen = (args.root / "src" / "audio" / "eleven.gen.ts").read_text()
    sfx = [] if args.none else [s for s in args.sfx.split(",") if s]
    music = [] if args.none else [s for s in args.music.split(",") if s]
    bad = sorted(set(sfx) - batch_ids(gen, "ELEVEN_SFX_FILES")) + sorted(set(music) - batch_ids(gen, "ELEVEN_MUSIC_FILES"))
    if bad:
        raise SystemExit(f"not in the test batch: {', '.join(bad)}")
    path = args.root / "src" / "audio" / "soundSet.ts"
    text = path.read_text()
    if not LINE.search(text):
        raise SystemExit("LIVE_PICKS line not found in soundSet.ts")
    q = lambda xs: "[" + ", ".join(f"'{x}'" for x in xs) + "]"  # noqa: E731
    text = LINE.sub(f"export const LIVE_PICKS: LivePicks = {{ sfx: {q(sfx)}, music: {q(music)} }};", text)
    path.write_text(text)
    print(f"LIVE_PICKS: {len(sfx)} effects ({', '.join(sfx) or 'none'}), music: {', '.join(music) or 'none'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
