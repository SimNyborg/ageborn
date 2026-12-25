"""Item 56 (art/blender/world/SCENE_GUIDE.md): install rendered scenes from a `render.sh` output folder into this tree
(every .webp and layers.json of the scene's work folder, as backdrop.py's own install does), then rewrite
art/blender/world/scenes/checks.json keeping every entry that is not one of the installed scenes byte-identical
(sizes.py --write alone rewrites the whole file). Fails when a scene breaks a budget or the colour rule.
usage: .venv-blender/bin/python tools/art/scene/install.py <out dir> <age.scene> [<age.scene> ...]"""
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
SIZES = os.path.join(ROOT, "art", "blender", "world", "scenes", "sizes.py")
out, keys = sys.argv[1], sys.argv[2:]
for key in keys:
    age, sid = key.split(".")
    work = os.path.join(out, key)
    dest = os.path.join(ROOT, "public", "art", "backdrops", age, sid)
    os.makedirs(dest, exist_ok=True)
    names = [n for n in os.listdir(work) if n.endswith(".webp") or n == "layers.json"]
    for n in names:
        shutil.copyfile(os.path.join(work, n), os.path.join(dest, n))
    print("installed", key, sorted(names))
cj = os.path.join(ROOT, "art", "blender", "world", "scenes", "checks.json")
old = json.load(open(cj))
res = subprocess.run([sys.executable, SIZES, "--write"], cwd=ROOT, capture_output=True, text=True)
new = json.load(open(cj))
merged = {k: (new[k] if k in keys else old[k]) for k in old}
for k in new:
    if k not in merged:
        merged[k] = new[k]
with open(cj, "w") as fh:                       # (as sizes.py writes it)
    json.dump(merged, fh, indent=1, sort_keys=True)
    fh.write("\n")
print("checks.json entries changed:", [k for k in merged if old.get(k) != merged[k]])
if res.returncode != 0:
    print(res.stdout[-3000:])
    sys.exit("sizes.py: a scene breaks a budget or the colour rule (see above)")
