"""Builds the splash's marching column (queue item 3 and item 55, T-U4) from the game's own unit sheets.

One WebP atlas: a row per unit, the 8 frames of its walk clip in the player's team colour, each frame placed on the
unit's feet so a CSS `steps(8)` animation plays the real walk. Each frame carries its troop's soft contact shadow, so
the shadows arrive with the troops (a slow first visit never shows shadows on an empty road). Rows share one height and
one feet line; each row is as wide as its unit's own ink and its shadow need. Prints what the splash's CSS uses: every
row's cell width and feet x, the common cell height and feet y, and each unit's cycle, retimed so every stride matches
one ground speed (no foot slides).

Also writes the road they march on (`road.webp`): the Stone arena's ground strip (grass edge and dirt road, the top of
`public/art/ground/tar_pits.webp`, which tiles), scaled to the troops' size.

usage: python tools/splash/build_troops.py [--out public/splash/troops.webp] [--px 1.23] [--q 74] [--aq 60]
needs: pip install pillow. Dev tool: not part of the build.
"""
import argparse
import json
import os

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
UNITS = ['stone/bonker', 'medieval/footman', 'future/pulse_trooper']
TEAM = (0x2F, 0x7D, 0xF6)  # the player's team colour (theme --ui-team-me)
GROUND_LU_PER_S = 86.7  # the Stone walk's natural speed; every unit's cycle is retimed to it
ROAD_ROWS = 104  # the ground strip's grass edge and dirt road
ROAD_H = 64  # the road's height in atlas px
# the contact shadow under each troop's feet, in atlas px: an ellipse 56 x 11 centred half a px below the feet line,
# warm black at 0.55 in its middle fading to nothing at its edge (the splash's earlier CSS shadow, now in the frames)
SH_W, SH_H, SH_DY, SH_A, SH_RGB = 56, 11, 0.5, 0.55, (20, 12, 4)


def frames(unit: str, px_per_lu: float):
    base = os.path.join(ROOT, 'public', 'art', 'units', unit)
    sheet = json.load(open(base + '.hd.json'))
    img = Image.open(base + '.hd.png').convert('RGBA')
    k = px_per_lu / sheet['meta']['ageborn']['pxPerLu']
    out = []
    for name in sheet['animations']['walk']:
        f = sheet['frames'][name]
        src = f['sourceSize']
        canvas = Image.new('RGBA', (src['w'], src['h']), (0, 0, 0, 0))
        for key, tint in ((name + '_team', TEAM), (name, None)):
            fr = sheet['frames'].get(key)
            if not fr:
                continue
            piece = img.crop((fr['frame']['x'], fr['frame']['y'], fr['frame']['x'] + fr['frame']['w'], fr['frame']['y'] + fr['frame']['h']))
            if tint:
                # the grey team surfaces, tinted (multiplied) like the game's team sprite, drawn under the base frame
                r, g, b, a = piece.split()
                piece = Image.merge('RGBA', (r.point(lambda v: v * tint[0] // 255), g.point(lambda v: v * tint[1] // 255), b.point(lambda v: v * tint[2] // 255), a))
            layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
            layer.paste(piece, (fr['spriteSourceSize']['x'], fr['spriteSourceSize']['y']))
            canvas = Image.alpha_composite(canvas, layer)
        out.append((canvas, (f['anchor']['x'] * src['w'], f['anchor']['y'] * src['h']), k))
    return out, sheet['meta']['ageborn']['clips']['walk']['strideLu']


def shadow(w: int, h: int, cx: float, cy: float) -> Image.Image:
    """The contact shadow on a w x h transparent cell, centred at (cx, cy); drawn 4x and scaled down for a smooth edge."""
    ss = 4
    big = Image.new('L', (w * ss, h * ss), 0)
    rx, ry = SH_W / 2 * ss, SH_H / 2 * ss
    px = big.load()
    x0, x1 = max(0, int((cx * ss) - rx)), min(w * ss, int((cx * ss) + rx) + 1)
    y0, y1 = max(0, int((cy * ss) - ry)), min(h * ss, int((cy * ss) + ry) + 1)
    for y in range(y0, y1):
        for x in range(x0, x1):
            r = (((x + 0.5) - cx * ss) / rx) ** 2 + (((y + 0.5) - cy * ss) / ry) ** 2
            if r < 1:
                px[x, y] = round(255 * SH_A * (1 - r ** 0.5))
    alpha = big.resize((w, h), Image.LANCZOS)
    out = Image.new('RGBA', (w, h), SH_RGB + (0,))
    out.putalpha(alpha)
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'public', 'splash', 'troops.webp'))
    ap.add_argument('--px', type=float, default=1.23, help='atlas px per lu (the 1x sheets)')
    ap.add_argument('--q', type=int, default=74)
    ap.add_argument('--aq', type=int, default=60)
    a = ap.parse_args()
    units = [(u, *frames(u, a.px)) for u in UNITS]
    rows, T, B = [], 0.0, 0.0
    for u, fr, stride in units:
        L = R = 0.0
        for canvas, (fx, fy), k in fr:
            bx = canvas.getbbox()
            if bx:
                L, R = max(L, (fx - bx[0]) * k), max(R, (bx[2] - fx) * k)
                T, B = max(T, (fy - bx[1]) * k), max(B, (bx[3] - fy) * k)
        fx0 = max(int(L + 2), SH_W // 2 + 2)  # room for the shadow's left half inside the cell
        rows.append((u, fr, stride, fx0, max(int(L + R + 4) + fx0 - int(L + 2), fx0 + SH_W // 2 + 2)))
    ch, fy0 = int(T + B + 4), int(T + 2)
    width = max(cw for *_, cw in rows) * 8
    atlas = Image.new('RGBA', (width, ch * len(rows)), (0, 0, 0, 0))
    for row, (u, fr, stride, fx0, cw) in enumerate(rows):
        sh = shadow(cw, ch, fx0, fy0 + SH_DY)
        for col, (canvas, (fx, fy), k) in enumerate(fr):
            small = canvas.convert('RGBa').resize((max(1, round(canvas.width * k)), max(1, round(canvas.height * k))), Image.LANCZOS).convert('RGBA')
            atlas.alpha_composite(sh, (col * cw, row * ch))
            atlas.alpha_composite(small, (col * cw + round(fx0 - fx * k), row * ch + round(fy0 - fy * k)))
        print(f'{u}: row {row} y {row * ch}, cell {cw} px wide, feet x {fx0}, cycle {stride / GROUND_LU_PER_S * 1000:.0f} ms (stride {stride} lu)')
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    atlas.save(a.out, 'WEBP', quality=a.q, alpha_quality=a.aq, method=6)
    print(f'{a.out}: {os.path.getsize(a.out)} bytes, {atlas.width}x{atlas.height}, cell height {ch}, feet y {fy0}, {a.px} px/lu, ground {GROUND_LU_PER_S} lu/s')
    ground = Image.open(os.path.join(ROOT, 'public', 'art', 'ground', 'tar_pits.webp')).convert('RGB')
    band = ground.crop((0, 0, ground.width, ROAD_ROWS))
    road = band.resize((round(band.width * ROAD_H / ROAD_ROWS), ROAD_H), Image.LANCZOS)
    road_path = os.path.join(os.path.dirname(a.out), 'road.webp')
    road.save(road_path, 'WEBP', quality=70, method=6)
    print(f'{road_path}: {os.path.getsize(road_path)} bytes, {road.width}x{road.height} (one tile; scroll it {road.width} px every {road.width / (GROUND_LU_PER_S * a.px):.2f} s)')


if __name__ == '__main__':
    main()
