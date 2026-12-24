#!/bin/bash
# Item 56 (art/blender/world/SCENE_GUIDE.md "The proof set"): one scene's proof shots from this tree, then its boards.
#   tools/art/scene/proof.sh <age.scene> <tag> <proof dir> [port]
# Run it once with tag "before" before changing a scene and with tag "after" once the new render is installed: the
# boards pair the two. It serves this tree with tools/art/serveTree.mjs (no file watching, so it starts a fresh server
# each run and sees the files installed now), warms it, takes the real framing (real.mjs: phone L/M/R, desktop) and a
# Lite battle (lite.mjs), stops the server and writes the boards (boards.py). Port default 8211.
# Needs node_modules (npm ci), the Blender venv's python for the boards, and Playwright's chromium (PW_CHROMIUM_PATH,
# or `npx playwright install chromium`).
set -uo pipefail
KEY=$1
TAG=$2
OUT=$3
PORT=${4:-8211}
ROOT=$(cd "$(dirname "$0")/../../.." && pwd)
PY=${BLENDER_PY:-$ROOT/.venv-blender/bin/python}
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
cd "$ROOT"
node tools/art/serveTree.mjs --root "$ROOT" --port "$PORT" > "$OUT/server-$PORT.log" 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
for _ in $(seq 1 120); do curl -s -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done
if ! kill -0 $SRV 2>/dev/null; then
  echo "[proof] the server did not start (port $PORT in use?):"
  tail -5 "$OUT/server-$PORT.log"
  exit 1
fi
BASE="http://127.0.0.1:$PORT/"
node tools/art/scene/warm.mjs "$BASE"
STATUS=0
node tools/art/scene/real.mjs --base "$BASE" --scene "$KEY" --tag "$TAG" --out "$OUT" || STATUS=1
node tools/art/scene/lite.mjs --base "$BASE" --scene "$KEY" --tag "$TAG" --out "$OUT" || STATUS=1
[ "$TAG" = before ] || "$PY" tools/art/scene/boards.py "$OUT" "$KEY" --after "$TAG"
echo "[proof] $KEY $TAG done (status $STATUS): $OUT"
exit $STATUS
