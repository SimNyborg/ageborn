#!/usr/bin/env python3
"""
Measures a hardlight Cover card's held screen on every frame its sheets can show while the EMP has it switched off
(REVIEW-D3V 4), and writes `src/render/hardlightScreens.ts`: per unique frame its drawn extent (the atlas view's
`extentLu()`, which the view matches to know the frame on screen), the lit face's rect and the face as polygons.

How: the face is the screen's pale mint (and its pale highlights where they touch the mint); a vertical close joins its
scan lines; components that are thin, ragged, small or long (the blade's highlight, a smear arc) are dropped; each kept
part is grown 3 px (hd) and traced, then simplified by 2.5 px, so the polygon always covers the drawn face (by 0.2-1.2
lu) and stops at a blade or an arm in front of it. On the idle's and the lock's pulse frames the bezel's lit rim is
added (it is the hardlight too); on every frame, the face's light joined to it past the traced parts (a pale highlight
by the fist, the bezel's lit rim on the bash frames) is added as thin parts, pieces within 2 px of each other as one,
never the blade's saturated mint (REVIEW-D3V round 4 N1, N2). The clips are every one a switched-off trooper can show,
the melee guard loop (`ready`, which the atlas view plays in place of the idle in contact) among them. Run it again
whenever the card is re-rendered (ART-3, the motion library), then `npx vitest run
src/render/test/hardlightScreens.test.ts` (it checks the extents against the sheets of both densities, and the parts
and points against the dead glass's caps).

Usage (Python 3 with Pillow and numpy; from the repository root):
  python3 docs/signatures/reports/d3-view-tools/hardlight_screens.py > src/render/hardlightScreens.ts
"""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw

CARD = 'barrier_trooper'
BASE = 'public/art/units/future/'
SHEETS = [CARD, CARD + '.x', CARD + '.sig.x']
CLIPS = ['idle', 'walk', 'ready', 'attack', 'attack_b', 'attack_c', 'hit', 'shield_lock']
# a part beside the face longer than this many times its width is a smear arc (REVIEW-D3V round 5 item 7)
SMEAR_ASPECT = 4.0
# the idle's and the lock's pulse frames: the bezel's rim lights up with the face (main's idle_v3: keys 2 and 5)
PULSE = {CARD + '_idle_02', CARD + '_idle_05', CARD + '_shield_lock_01', CARD + '_shield_lock_03'}


def load():
    out = []
    for s in SHEETS:
        d = json.load(open(BASE + s + '.hd.json'))
        out.append((d, Image.open(BASE + d['meta']['image']).convert('RGBA')))
    return out


def find(sheets, name):
    for d, img in sheets:
        if name in d['frames']:
            return d, img
    raise KeyError(name)


def source(d, img, name):
    f = d['frames'][name]
    r, s, S = f['frame'], f['spriteSourceSize'], f['sourceSize']
    c = Image.new('RGBA', (S['w'], S['h']), (0, 0, 0, 0))
    c.paste(img.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])), (s['x'], s['y']))
    return c


def extent(d, name):
    """The atlas view's `extentLu()`: the trimmed frame from its anchor (front, back, top; lu)."""
    k = 1 / d['meta']['ageborn']['pxPerLu']
    f = d['frames'][name]
    s, S, a = f['spriteSourceSize'], f['sourceSize'], f['anchor']
    ax, ay = a['x'] * S['w'], a['y'] * S['h']
    return ((s['x'] + s['w'] - ax) * k, (ax - s['x']) * k, (ay - s['y']) * k)


def shift(m, dy, dx):
    out = np.zeros_like(m)
    H, W = m.shape
    ys, yd = (slice(0, H - dy), slice(dy, H)) if dy >= 0 else (slice(-dy, H), slice(0, H + dy))
    xs, xd = (slice(0, W - dx), slice(dx, W)) if dx >= 0 else (slice(-dx, W), slice(0, W + dx))
    out[yd, xd] = m[ys, xs]
    return out


def dilate(m, r, vertical=False):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in ([0] if vertical else range(-r, r + 1)):
            if dx * dx + dy * dy <= r * r + r:
                out |= shift(m, dy, dx)
    return out


def erode(m, r, vertical=False):
    return ~dilate(~m, r, vertical)


def comps(m):
    H, W = m.shape
    lab = np.zeros(m.shape, int)
    n, out = 0, []
    for y in range(H):
        for x in range(W):
            if m[y, x] and lab[y, x] == 0:
                n += 1
                st, pts = [(y, x)], []
                lab[y, x] = n
                while st:
                    cy, cx = st.pop()
                    pts.append((cx, cy))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            yy, xx = cy + dy, cx + dx
                            if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and lab[yy, xx] == 0:
                                lab[yy, xx] = n
                                st.append((yy, xx))
                out.append((n, pts))
    return lab, out


def hull(pts):
    pts = sorted(set(pts))
    if len(pts) < 3:
        return pts
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0:
            up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def min_rect(h):
    """The smallest rect around a hull: centre, width, height (the longer side up) and lean (degrees, y down)."""
    best = None
    for i in range(len(h)):
        p, q = h[i], h[(i + 1) % len(h)]
        ang = math.atan2(q[1] - p[1], q[0] - p[0])
        c, s = math.cos(ang), math.sin(ang)
        xs = [x * c + y * s for x, y in h]
        ys = [-x * s + y * c for x, y in h]
        area = (max(xs) - min(xs)) * (max(ys) - min(ys))
        if best is None or area < best[0]:
            best = (area, ang, min(xs), max(xs), min(ys), max(ys))
    _, ang, x0, x1, y0, y1 = best
    c, s = math.cos(ang), math.sin(ang)
    cu, cv = (x0 + x1) / 2, (y0 + y1) / 2
    w, hh, deg = x1 - x0, y1 - y0, math.degrees(ang)
    if w > hh:
        w, hh, deg = hh, w, deg - 90
    while deg > 45:
        deg -= 90
    while deg < -45:
        deg += 90
    return cu * c - cv * s, cu * s + cv * c, w, hh, deg


def rect_of(pts):
    cps = []
    for x, y in hull(pts):
        cps += [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)]
    return min_rect(hull(cps))


def hull_mask(shape, pts):
    im = Image.new('L', (shape[1], shape[0]), 0)
    h = hull(pts)
    if len(h) >= 3:
        ImageDraw.Draw(im).polygon([(x + 0.5, y + 0.5) for x, y in h], fill=255, outline=255)
    return np.asarray(im) > 0


def poly_mask(shape, polys):
    im = Image.new('L', (shape[1], shape[0]), 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon(p, fill=255, outline=255)
    return np.asarray(im) > 0


def face_mask(f):
    a = np.asarray(f).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    full = (al > 140) & (g >= 196) & (r >= 104) & (r <= 232) & (b >= 168) & (g - r >= 14)
    # the mint itself (not its pale highlights), joined across its scan lines; the pale only where it touches it
    core = erode(dilate(full & (r < 196), 1, True), 1, True)
    _, cs = comps(core)
    big = max((len(p) for _, p in cs), default=0)
    allow = np.zeros_like(full)
    for _, pts in cs:
        if len(pts) >= max(80, 0.08 * big):
            allow |= hull_mask(full.shape, pts)
    return full & dilate(allow, 1)


def contour(mask):
    """The outer boundary of a blob, on the pixel-corner grid."""
    H, W = mask.shape
    p = np.zeros((H + 2, W + 2), bool)
    p[1:-1, 1:-1] = mask
    nxt = {}
    ys, xs = np.nonzero(p)
    for y, x in zip(ys.tolist(), xs.tolist()):
        if not p[y - 1, x]:
            nxt.setdefault((x, y), []).append((x + 1, y))
        if not p[y, x + 1]:
            nxt.setdefault((x + 1, y), []).append((x + 1, y + 1))
        if not p[y + 1, x]:
            nxt.setdefault((x + 1, y + 1), []).append((x, y + 1))
        if not p[y, x - 1]:
            nxt.setdefault((x, y + 1), []).append((x, y))
    loops, used = [], set()
    for s in list(nxt.keys()):
        for e in nxt[s]:
            if (s, e) in used:
                continue
            loop, a, b = [s], s, e
            while True:
                used.add((a, b))
                loop.append(b)
                cand = [c for c in nxt.get(b, []) if (b, c) not in used]
                if not cand:
                    break
                dx0, dy0 = b[0] - a[0], b[1] - a[1]
                cand.sort(key=lambda c: -(dx0 * (c[1] - b[1]) - dy0 * (c[0] - b[0])))
                a, b = b, cand[0]
            loops.append(loop)
    loops.sort(key=lambda l: -abs(area(l)))
    return [(x - 1, y - 1) for x, y in loops[0]]


def area(poly):
    n = len(poly)
    return 0.5 * sum(poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1] for i in range(n))


def dp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1e-9
    best, bi = -1, 0
    for i in range(1, len(pts) - 1):
        d = abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / L
        if d > best:
            best, bi = d, i
    if best <= eps:
        return [a, b]
    return dp(pts[:bi + 1], eps)[:-1] + dp(pts[bi:], eps)


def simplify(loop, eps):
    loop = loop[:-1] if loop[0] == loop[-1] else loop
    far = max(range(len(loop)), key=lambda i: (loop[i][0] - loop[0][0]) ** 2 + (loop[i][1] - loop[0][1]) ** 2)
    a = dp(loop[:far + 1], eps)
    b = dp(loop[far:] + [loop[0]], eps)
    poly = a[:-1] + b[:-1]
    return poly[::-1] if area(poly) < 0 else poly


def lean_of(f, face):
    """The screen's turn (degrees, clockwise on the sheet: toward the facing) from its own scan lines: the angle at
    which the darker mint lines inside the face stack most sharply (the static on the dead glass runs along them)."""
    a = np.asarray(f).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    line = face & (g >= 176) & (g <= 228) & (r >= 64) & (r <= 128) & (b >= 144) & (b <= 200)
    ys, xs = np.nonzero(line)
    if len(xs) < 40:
        return 0.0
    best = (-1.0, 0.0)
    for tenth in range(-400, 401, 5):
        t = math.radians(tenth / 10)
        v = np.round(-xs * math.sin(t) + ys * math.cos(t)).astype(int)
        cnt = np.bincount(v - v.min())
        score = float((cnt.astype(float) ** 2).sum())
        if score > best[0]:
            best = (score, tenth / 10)
    return best[1]


def traced(blob, grow, eps):
    return simplify(contour(dilate(blob, grow)), eps)


def flood(seed, allowed):
    out = seed & allowed
    while True:
        nxt = dilate(out, 1) & allowed
        if (nxt == out).all():
            return out
        out = nxt


def lit_edge(f, polys):
    """The face's light past its traced parts (REVIEW-D3V round 4 N1, N2): a pale highlight the mint's hull leaves out
    (the wedge between the fist and the glass on the walk) and the bezel's lit rim where it touches the face (the bash
    frames). The screen's light, joined to the face within 6 px of its parts, as thin extra parts; never the blade's
    saturated mint (red under 128), so a blade in front stays in front."""
    a = np.asarray(f).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    lit = (al > 140) & (g >= 190) & (b >= 160) & (g - r >= 10)
    cov = poly_mask(lit.shape, polys)
    reach = flood(cov & lit, lit & (r >= 128) & dilate(cov, 6))
    edge = reach & ~cov
    # pieces within 2 px of each other are one part (the 1 px growth of the trace joins them)
    lab, cs = comps(dilate(edge, 1))
    parts = [traced((lab == n) & edge, 1, 1.0) for n, pts in cs if ((lab == n) & edge).sum() >= 4]
    # (a speck under 4 lu square does not show at game scale)
    return [p for p in parts if abs(area(p)) >= 25]


def measure(sheets, name):
    d, img = find(sheets, name)
    f = source(d, img, name)
    meta = d['meta']['ageborn']
    k = 1 / meta['pxPerLu']
    fx, fy = meta['feetPx']
    m = erode(dilate(face_mask(f), 1, True), 1, True)
    lab, cs = comps(m)
    info = []
    for n, pts in cs:
        if len(pts) < 60:
            continue
        _, _, w, h, _ = rect_of(pts)
        info.append((n, pts, len(pts) / max(1, w * h), min(w, h), max(w, h) / max(1, min(w, h))))
    info.sort(key=lambda c: -len(c[1]))
    big = len(info[0][1]) if info else 0
    keep = [c for c in info if len(c[1]) >= max(100, 0.12 * big) and c[2] >= 0.42 and c[3] >= 5]
    # a part beside the face more than 4 times as long as it is wide is a swing's smear arc, the blade's light (the
    # stab's crescent by the tip on attack_b_06, the rising cut's arc on attack_c_06), never a piece of the screen
    keep = keep[:1] + [c for c in keep[1:] if c[4] <= SMEAR_ASPECT]
    polys = [traced(lab == n, 3, 2.5) for n, _, _, _, _ in keep]
    deg = lean_of(f, poly_mask(m.shape, polys))
    if name in PULSE:
        a = np.asarray(f).astype(int)
        pale = (a[..., 3] > 140) & (a[..., 0] >= 180) & (a[..., 1] >= 228) & (a[..., 2] >= 200)
        face = poly_mask(pale.shape, polys)
        rl, rc = comps(pale & dilate(face, 7) & ~face)
        for n, pts in rc:
            if len(pts) >= 60:
                polys.append(traced(rl == n, 2, 1.5))
    # the glass's rect: square to the face's lean, around every traced part (a glass that fills it covers them all)
    t = math.radians(deg)
    c, sn = math.cos(t), math.sin(t)
    pts = [q for p in polys for q in p]
    us = [x * c + y * sn for x, y in pts]
    vs = [-x * sn + y * c for x, y in pts]
    cu, cv = (min(us) + max(us)) / 2, (min(vs) + max(vs)) / 2
    cx, cy, w, h = cu * c - cv * sn, cu * sn + cv * c, max(us) - min(us), max(vs) - min(vs)
    polys += lit_edge(f, polys)
    lu = lambda x, y: ((x - fx) * k, (fy - y) * k)
    return {
        'e': extent(d, name),
        'r': (*lu(cx, cy), w * k, h * k, deg),
        'p': [[c for x, y in p for c in lu(x, y)] for p in polys],
    }


def fmt(v):
    s = f'{v:.1f}'
    return '0' if s in ('0.0', '-0.0') else s.rstrip('0').rstrip('.') if '.' in s else s


def main():
    sheets = load()
    names = []
    for clip in CLIPS:
        for d, _ in sheets:
            for n in d['animations'].get(clip, []):
                if n not in names:
                    names.append(n)
    rows, seen = [], {}
    for n in names:
        r = measure(sheets, n)
        key = json.dumps([[round(v, 1) for v in r['e']], [[round(v, 1) for v in p] for p in r['p']]])
        if key in seen:
            continue  # the same drawing again (a walk's two contacts, the lock's two holds)
        seen[key] = n
        rows.append((n[len(CARD) + 1:], r))
    w = sys.stdout.write
    w(HEADER)
    w(f'  {CARD}: [\n')
    for f, r in rows:
        e = ', '.join(fmt(v) for v in r['e'])
        rr = ', '.join(fmt(v) for v in r['r'])
        pp = ', '.join('[' + ', '.join(fmt(v) for v in p) + ']' for p in r['p'])
        w(f"    {{ f: '{f}', e: [{e}], r: [{rr}], p: [{pp}] }},\n")
    w('  ],\n};\n')


HEADER = '''/**
 * A hardlight Cover card's held screen on every frame its art can show while the EMP has it switched off (REVIEW-D3V 4),
 * until ART-3 draws a screen anchor or an "off" frame. Measured on the card's sheets at 2.46 px/lu by
 * `docs/signatures/reports/d3-view-tools/hardlight_screens.py` (generated: run it again when the art changes; the test
 * `test/hardlightScreens.test.ts` checks every extent against the sheets of both densities).
 *
 * Per unique frame: `e` its drawn extent from the feet (front, back, top; lu), which the atlas view reports as
 * `extentLu()` and the overlay matches to know the frame on screen; `r` the lit face's rect (centre x along the facing
 * and y up from the feet, width, height; lu) and its lean (degrees, toward the facing); `p` the face as drawn, as
 * polygons (x along the facing, y up; lu): one part, or two or three where a blade or an arm crosses in front of it,
 * on the idle's and the lock's pulse frames the bezel's lit rim too, and thin parts where the face's light runs past
 * them (a pale highlight by the fist, the bezel's lit rim on the bash frames; outside the rect). Each polygon covers
 * its part by 0.2-1.2 lu and stops at what is in front of it, so the dead glass leaves the blade and the arm in front.
 */
export interface ScreenFrame {
  readonly f: string;
  readonly e: readonly [front: number, back: number, top: number];
  readonly r: readonly [x: number, y: number, w: number, h: number, lean: number];
  readonly p: readonly (readonly number[])[];
}

export const HARDLIGHT_SCREEN_FRAMES: Readonly<Record<string, readonly ScreenFrame[]>> = {
'''

if __name__ == '__main__':
    main()
