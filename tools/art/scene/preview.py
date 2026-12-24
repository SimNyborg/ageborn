"""Item 56 (art/blender/world/SCENE_GUIDE.md): a quick look at an installed scene without a browser: the runtime-like
sky gradient, then the back, far and mid strips at their frames (no parallax: x as authored, 0.8 px per lu), with the
desktop's and the phone's view tops at zoom 1 (the phone's before the runtime fit) and the lane's back edge drawn
across. A first check after an install; the proof set (proof.sh) is what judges a scene.
usage: .venv-blender/bin/python tools/art/scene/preview.py <age/scene> <out.png>
       [--sky <design>]   (paint a sky design from scenes/skies.py over the installed back strip, as render_scene's
                           paint hook does; "<design>!" paints it over an empty back)"""
import importlib.util
import json
import os
import sys
import types

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
SC = os.path.join(ROOT, "art", "blender", "world", "scenes")
argv = sys.argv[1:]
design = "-"
if "--sky" in argv:
    i = argv.index("--sky")
    design = argv[i + 1]
    del argv[i:i + 2]
scene, out = argv[0], argv[1]
if design != "-":
    pkg, sub = types.ModuleType("world"), types.ModuleType("world.scenes")
    pkg.scenes = sub
    sys.modules["world"], sys.modules["world.scenes"] = pkg, sub
    for name in ("skypaint", "skies"):
        spec = importlib.util.spec_from_file_location(f"world.scenes.{name}", os.path.join(SC, f"{name}.py"))
        m = importlib.util.module_from_spec(spec)
        sys.modules[f"world.scenes.{name}"] = m
        setattr(sub, name, m)
        spec.loader.exec_module(m)
root = os.path.join(ROOT, "public", "art", "backdrops", scene)
doc = json.load(open(os.path.join(root, "layers.json")))
top, bottom = doc["sky"]["top"], doc["sky"]["bottom"]
PPL, X0, Y0, X1, Y1 = 0.8, -260.0, -600.0, 1460.0, 20.0
w, h = int((X1 - X0) * PPL), int((Y1 - Y0) * PPL)


def hexrgb(s):
    s = s.lstrip("#")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255.0


ys = np.arange(h, dtype=np.float32) / PPL + Y0
t = np.clip((ys + 600.0) / 410.0, 0, 1) ** 1.3
bg = hexrgb(top)[None, :] * (1 - t)[:, None] + hexrgb(bottom)[None, :] * t[:, None]
canvas = Image.fromarray((np.broadcast_to(bg[:, None, :], (h, w, 3)) * 255).astype(np.uint8), "RGB").convert("RGBA")
for layer in ("back", "far", "mid"):
    if layer not in doc:
        continue
    L = doc[layer]
    im = np.asarray(Image.open(os.path.join(root, L["image"])).convert("RGBA"), np.float32) / 255.0
    if layer == "back" and design.endswith("!"):
        im = np.zeros_like(im)
    if layer == "back" and design != "-":
        f = {"x0": float(L["x0"]), "width": float(L["width"]), "yTop": float(L["yTop"]), "height": float(L["height"]), "ppl": float(L["pxPerLu"])}
        im = getattr(sys.modules["world.scenes.skies"], design.rstrip("!"))(im.copy(), f)
    pim = Image.fromarray((np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    k = PPL / L["pxPerLu"]
    pim = pim.resize((max(1, int(pim.width * k)), max(1, int(pim.height * k))), Image.LANCZOS)
    canvas.alpha_composite(pim, (int((L["x0"] - X0) * PPL), int((L["yTop"] - Y0) * PPL)))
d = ImageDraw.Draw(canvas)
for y_lu, col, label in ((-498, (255, 80, 80), "desktop top (zoom 1)"), (-404, (255, 140, 80), "desktop HUD bottom"),
                         (-324, (255, 200, 60), "phone top (unfitted)"), (-247, (255, 230, 60), "phone HUD bottom (unfitted)"),
                         (-40, (60, 160, 255), "lane back edge")):
    py = (y_lu - Y0) * PPL
    d.line([(0, py), (w, py)], fill=col, width=1)
    d.text((6, py + 2), label, fill=col)
canvas.convert("RGB").save(out)
print(out, canvas.size)
