"""Item 56 (art/blender/world/SCENE_GUIDE.md): the review boards of one scene's proof set, from the shots that real.mjs
and lite.mjs wrote into a proof folder (<tag>_p844{L,M,R}_<age>_<scene>.png, <tag>_deskM_..., <tag>_lite_..._shot):
  board_hud_<age>_<scene>.png     the phone at L/M/R under the battle HUD's boxes (judge the scene where a player sees
                                  it: the hero clear of the HUD at every pan)
  board_1x_<age>_<scene>.png      the phone at L/M/R at 1x (844 x 390, the size a player sees): no lids, no bead rows
  board_value_<age>_<scene>.png   phone M and desktop beside their luminance posterized to five steps (the value ladder)
  board_pairs_<age>_<scene>.png   before | after for every shot that has both tags (needs a "before" run first)
  board_lite_<age>_<scene>.png    the Lite battle shot (structural parts present on Lite)
usage: .venv-blender/bin/python tools/art/scene/boards.py <proof dir> <age.scene> [--before before] [--after after]"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

argv = sys.argv[1:]
opt = lambda k, d: argv[argv.index(k) + 1] if k in argv else d  # noqa: E731
d, key = argv[0], argv[1]
age, sid = key.split(".")
BT, AT = opt("--before", "before"), opt("--after", "after")
# the battle HUD's footprint on a phone 844 x 390 at DPR 2 (1688 x 780), measured from a real-game shot
HUD = [(15, 5, 395, 90), (465, 5, 688, 90), (710, 8, 785, 82), (862, 5, 1258, 90), (1276, 8, 1480, 82), (1496, 8, 1570, 82),
       (1590, 8, 1667, 82), (420, 85, 490, 150), (500, 90, 1188, 145), (1200, 85, 1268, 150),
       (18, 605, 212, 675), (226, 605, 716, 765), (726, 610, 1080, 770), (15, 680, 115, 775), (1090, 625, 1386, 752), (1395, 615, 1530, 760)]


def shot(tag, name):
    p = os.path.join(d, f"{tag}_{name}_{age}_{sid}.png")
    return Image.open(p).convert("RGB") if os.path.exists(p) else None


def stack(ims, gap=8, label=None):
    ims = [i for i in ims if i is not None]
    if not ims:
        return None
    top = 18 if label else 0
    w = max(i.width for i in ims)
    board = Image.new("RGB", (w, top + sum(i.height for i in ims) + gap * (len(ims) - 1)), (20, 20, 24))
    if label:
        ImageDraw.Draw(board).text((4, 3), label, fill=(240, 240, 240))
    y = top
    for i in ims:
        board.paste(i, (0, y))
        y += i.height + gap
    return board


def side(a, b, gap=8):
    t = Image.new("RGB", (a.width + b.width + gap, max(a.height, b.height)), (30, 30, 34))
    t.paste(a, (0, 0))
    t.paste(b, (a.width + gap, 0))
    return t


def hud(im):
    im = im.convert("RGBA")
    sx, sy = im.width / 1688, im.height / 780
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dr = ImageDraw.Draw(ov)
    for (x0, y0, x1, y1) in HUD:
        dr.rounded_rectangle((x0 * sx, y0 * sy, x1 * sx, y1 * sy), radius=14 * sx, fill=(28, 34, 52, 200), outline=(230, 230, 240, 160), width=2)
    return Image.alpha_composite(im, ov).convert("RGB")


def value(im):
    a = np.asarray(im, np.float32) / 255.0
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    q = np.clip(np.floor(lum * 5.0), 0, 4) / 4.0
    return Image.fromarray((q * 255).astype(np.uint8), "L").convert("RGB")


half = lambda im: im.resize((im.width // 2, im.height // 2), Image.LANCZOS)  # noqa: E731
made = []
phone = [shot(AT, f"p844{p}") for p in "LMR"]
b = stack([hud(i) for i in phone if i is not None], label=f"{key} {AT}: phone 844x390 at L/M/R under the HUD (DPR 2)")
if b:
    b.save(os.path.join(d, f"board_hud_{age}_{sid}.png"))
    made.append("hud")
b = stack([i.resize((844, 390), Image.LANCZOS) for i in phone if i is not None], label=f"{key} {AT}: phone at 1x (what a player sees)")
if b:
    b.save(os.path.join(d, f"board_1x_{age}_{sid}.png"))
    made.append("1x")
rows = [side(half(i), value(half(i))) for i in (phone[1], shot(AT, "deskM")) if i is not None]
b = stack(rows, label=f"{key} {AT}: phone M and desktop | luminance in five steps")
if b:
    b.save(os.path.join(d, f"board_value_{age}_{sid}.png"))
    made.append("value")
rows = []
for name in ("p844L", "p844M", "p844R", "deskM"):
    bi, ai = shot(BT, name), shot(AT, name)
    if bi is not None and ai is not None:
        rows.append(stack([side(half(bi), half(ai))], label=f"{name}: {BT} | {AT}"))
b = stack(rows)
if b:
    b.save(os.path.join(d, f"board_pairs_{age}_{sid}.png"))
    made.append("pairs")
li = [Image.open(os.path.join(d, f"{t}_lite_{age}_{sid}_shot.png")).convert("RGB") for t in (BT, AT)
      if os.path.exists(os.path.join(d, f"{t}_lite_{age}_{sid}_shot.png"))]
if li:
    b = stack([half(i) for i in li], label=f"{key}: Lite battle ({' | '.join(t for t in (BT, AT) if os.path.exists(os.path.join(d, f'{t}_lite_{age}_{sid}_shot.png')))}, top to bottom)")
    b.save(os.path.join(d, f"board_lite_{age}_{sid}.png"))
    made.append("lite")
print(key, "boards:", ", ".join(made) or "none (no shots found)")
