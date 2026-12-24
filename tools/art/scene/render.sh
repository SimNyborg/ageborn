#!/bin/bash
# Item 56 (art/blender/world/SCENE_GUIDE.md): render backdrop scenes into a scratch folder without installing them.
#   tools/art/scene/render.sh <out dir> <age.scene>[,<age.scene>...]
# Uses the Blender venv at .venv-blender (art/blender/README.md: python3.11 -m venv .venv-blender &&
# .venv-blender/bin/pip install bpy==5.0.1 pillow numpy), or the python in BLENDER_PY. Prints each strip's size, any
# lint finding and the scene's total; a lint error on a strict scene stops the render (exit code not 0). Rerunning
# gives identical files. Install with tools/art/scene/install.py.
set -euo pipefail
OUT=$1
ONLY=$2
ROOT=$(cd "$(dirname "$0")/../../.." && pwd)
PY=${BLENDER_PY:-$ROOT/.venv-blender/bin/python}
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
cd "$ROOT"
"$PY" art/blender/world/backdrop.py --out "$OUT" --only "$ONLY" --no-install 2>&1 | grep --line-buffered -v "^Fra:\|^Saved\|Time:"
