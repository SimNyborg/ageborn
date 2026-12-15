"""Downloads finished ElevenLabs generations into the takes folder (queue items 53 and 54).

The connector's run status (`creative_get_flow_run_status`, saved as JSON) lists every generation of a run with a
signed `content_url` on elevenlabsusercontent.com. This script reads one or more of those saved status files, maps
each generation to a take name through its session id (`--map`, a JSON object session id -> name such as
"sfx/hit_blunt", written when the run was started), downloads the files with curl (it goes through the
environment's proxy) and keeps an index of every take: name, generation and session ids, model, prompt, length, the
credits the connector reports and the file's SHA-256.

The takes are source material: they stay in the scratch folder, never in the repository (only the encoded game
files are committed; see tools/audio/README.md, "ElevenLabs").

Usage:
  python fetch.py --map sessions.json --out <takes dir> status1.json [status2.json ...]
  python fetch.py --sigs lines.txt --workspace <id> --expires <unix> --out <takes dir>

`--sigs` takes compact lines instead of a whole status file: `<name> <session id> <generation id> <signature>
[credits]`, the parts of a generation's signed preview URL (`.../content_generation/<session>/<generation>/content.mp3
?Expires=..&KeyName=assets-cdn-key-1&Signature=..`), for runs whose status was read in pieces.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

PATH_RE = re.compile(r"/content_generation/(?P<session>[A-Za-z0-9]+)/(?P<gen>[A-Za-z0-9]+)/content\.(?P<ext>[a-z0-9]+)")


def load_generations(status_file: Path) -> list[dict]:
    data = json.loads(status_file.read_text())
    gens = data.get("generations") or []
    media = {m.get("generation_id"): m for m in data.get("media") or []}
    out = []
    for g in gens:
        m = media.get(g.get("id"), {})
        url = g.get("content_url") or m.get("master_url") or m.get("url")
        out.append({**g, "url": url, "settings": m.get("settings")})
    return out


def fetch(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    subprocess.run(["curl", "-sS", "--fail", "--retry", "2", "-o", str(tmp), url], check=True)
    tmp.rename(dest)


CDN = "https://elevenlabsusercontent.com/database/workspace"


def sig_generations(lines_file: Path, workspace: str, expires: str) -> tuple[list[dict], dict[str, str]]:
    """Generations and the session -> name map from compact `--sigs` lines."""
    gens, names = [], {}
    for line in lines_file.read_text().splitlines():
        parts = line.split()
        if len(parts) < 4 or line.startswith("#"):
            continue
        name, session, gen, sig = parts[:4]
        url = f"{CDN}/{workspace}/content_generation/{session}/{gen}/content.mp3?Expires={expires}&KeyName=assets-cdn-key-1&Signature={sig}"
        g = {"id": gen, "status": "completed", "url": url}
        if len(parts) > 4:
            g["price"] = {"credits": float(parts[4])}
        gens.append(g)
        names[session] = name
    return gens, names


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("status", nargs="*", type=Path, help="saved run status JSON files")
    ap.add_argument("--map", type=Path, help="JSON: session id -> take name (with status files)")
    ap.add_argument("--sigs", type=Path, help="compact lines: name session generation signature [credits]")
    ap.add_argument("--workspace", help="workspace id (with --sigs)")
    ap.add_argument("--expires", help="the URLs' Expires value (with --sigs)")
    ap.add_argument("--out", required=True, type=Path, help="the takes folder (scratch)")
    args = ap.parse_args(argv)

    names: dict[str, str] = json.loads(args.map.read_text()) if args.map else {}
    batches: list[list[dict]] = [load_generations(sf) for sf in args.status]
    if args.sigs:
        if not (args.workspace and args.expires):
            ap.error("--sigs needs --workspace and --expires")
        gens, sig_names = sig_generations(args.sigs, args.workspace, args.expires)
        names.update(sig_names)
        batches.append(gens)
    index_file = args.out / "index.json"
    index: dict[str, dict] = json.loads(index_file.read_text()) if index_file.exists() else {}
    new = skipped = 0
    for batch in batches:
        for g in batch:
            gid = g.get("id")
            if g.get("status") != "completed" or not g.get("url") or not gid:
                if gid and g.get("status") not in ("completed",):
                    print(f"  {gid}: status {g.get('status')}", file=sys.stderr)
                continue
            m = PATH_RE.search(g["url"])
            if not m:
                print(f"  {gid}: unexpected url", file=sys.stderr)
                continue
            session, ext = m.group("session"), m.group("ext")
            name = names.get(session)
            if not name:
                print(f"  {gid}: session {session} not in the map", file=sys.stderr)
                continue
            dest = args.out / name / f"{gid}.{ext}"
            if dest.exists() and gid in index:
                skipped += 1
                continue
            fetch(g["url"], dest)
            data = dest.read_bytes()
            price = g.get("price") or {}
            index[gid] = {
                "name": name,
                "session": session,
                "file": str(dest.relative_to(args.out)),
                "bytes": len(data),
                "sha256": hashlib.sha256(data).hexdigest(),
                "model_id": g.get("model_id"),
                "prompt": g.get("prompt"),
                "duration_secs": g.get("duration_secs"),
                "credits": price.get("credits"),
                "settings": g.get("settings"),
                "created_at_unix_ms": g.get("created_at_unix_ms"),
                "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            }
            new += 1
            print(f"  {name}/{gid}.{ext}: {len(data) / 1024:.0f} KB")
    args.out.mkdir(parents=True, exist_ok=True)
    index_file.write_text(json.dumps(index, indent=1, sort_keys=True))
    print(f"fetched {new}, already here {skipped}; index: {index_file}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
