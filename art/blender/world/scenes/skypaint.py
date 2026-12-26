"""Painted skies (job 6): clouds drawn in 2D under a scene's back strip after its render.

Built from 3D puffs, a cumulus read as plaster: every puff got its own terraced shading, a seam where it met the next
and a highlight spot. Painted, a cloud is one designed silhouette: turrets of lobes on a flat base, each lobe a soft
sphere lit from the scene's sun (a lit top, a cool shaded flank), the whole underside in grey shadow over the base, and
no outlines. The bands are soft-edged cel steps, not gradients that glow.

Coordinates are a layer's: x in lu, y in screen lu (up is negative), as `Stage.screen` gives them. Everything here is
numpy only (no Blender), so a sky can be previewed alone.
"""
import math
import random

import numpy as np


def rgb(c):
    return np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], np.float32) / 255.0


def mixhex(a, b, t):
    """The colour t of the way from hex `a` to hex `b` (as an int)."""
    ca, cb = ((a >> 16) & 255, (a >> 8) & 255, a & 255), ((b >> 16) & 255, (b >> 8) & 255, b & 255)
    return (int(ca[0] + (cb[0] - ca[0]) * t) << 16) | (int(ca[1] + (cb[1] - ca[1]) * t) << 8) | int(ca[2] + (cb[2] - ca[2]) * t)


def _smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


class Sky:
    """A cloud canvas the size of a layer frame (`f`: x0, width, yTop, height, ppl)."""

    def __init__(self, f, sun=(-0.55, 0.62, 0.56)):
        self.f = f
        self.ppl = f["ppl"]
        self.w = int(round(f["width"] * self.ppl))
        self.h = int(round(f["height"] * self.ppl))
        self.buf = np.zeros((self.h, self.w, 4), np.float32)
        s = np.array(sun, np.float32)
        self.sun = s / np.linalg.norm(s)

    def px(self, x, y):
        return (x - self.f["x0"]) * self.ppl, (y - self.f["yTop"]) * self.ppl

    def _over(self, y0, y1, x0, x1, col, a):
        """Composites a patch (colour h x w x 3, alpha h x w) over the buffer."""
        dst = self.buf[y0:y1, x0:x1]
        da = dst[..., 3:4]
        a = a[..., None]
        oa = a + da * (1.0 - a)
        safe = np.where(oa > 1e-6, oa, 1.0)
        dst[..., :3] = (col * a + dst[..., :3] * da * (1.0 - a)) / safe
        dst[..., 3:4] = oa

    def cloud(self, layers, base, top, tones, under_h=0.3, under_k=0.9, flank=0.25, rim=0.2, smooth_k=0.35, height_k=0.8,
              lit_t=0.74, shade_t=0.3, under_t=0.04, band_soft=0.035):
        """Paints one cloud: `layers` (back first) are lists of lobes [(x, y, r), ...]; each layer is one smooth union of
        its lobes, cut flat at `base` (screen y), shaded as an inflated shape: a rounded rim `rim` x the cloud's height
        wide, lit on the edges toward the sun, shaded on the far edges, a flat body between. A front layer's lit top
        edge over the layer behind it is what draws the turrets inside the silhouette. `tones` = (lit, body, shade,
        under) are cel bands: the light a point gets (its rim's facing, plus `height_k` x its height in the cloud, less
        `flank` on the side away from the sun) above `lit_t` is lit, below `shade_t` shaded, below `under_t` the
        underside (`under_k` < 1 softens that last step); `under_h` is kept for older callers."""
        lit, body, shade, under = (rgb(c) for c in tones)
        hgt = max(1.0, base - top)
        allx = [lx for lay in layers for lx, _, _ in lay]
        cx, half = 0.5 * (min(allx) + max(allx)), max(1.0, 0.5 * (max(allx) - min(allx)))
        L = self.sun
        c = max(2.0, rim * hgt)
        ks = smooth_k if isinstance(smooth_k, (list, tuple)) else [smooth_k] * len(layers)
        for lobes, sk in zip(layers, ks):
            if not lobes:
                continue
            x0l = min(lx - r for lx, _, r in lobes) - 4
            x1l = max(lx + r for lx, _, r in lobes) + 4
            y0l = min(ly - r for _, ly, r in lobes) - 4
            px0, py0 = self.px(x0l, y0l)
            px1, py1 = self.px(x1l, base + 2)
            x0, x1 = int(max(0, math.floor(px0))), int(min(self.w, math.ceil(px1)))
            y0, y1 = int(max(0, math.floor(py0))), int(min(self.h, math.ceil(py1)))
            if x1 <= x0 or y1 <= y0:
                continue
            yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
            X = (xx + 0.5) / self.ppl + self.f["x0"]
            Y = (yy + 0.5) / self.ppl + self.f["yTop"]
            D = None
            for (lx, ly, r) in lobes:
                d = np.sqrt((X - lx) ** 2 + (Y - ly) ** 2) - r
                if D is None:
                    D = d
                else:
                    k = sk * r
                    hh = np.clip(k - np.abs(D - d), 0.0, None) / k
                    D = np.minimum(D, d) - hh * hh * k * 0.25
            D = np.maximum(D, Y - base)                       # the flat base
            a = np.clip(-D * self.ppl + 0.5, 0.0, 1.0)
            if not a.any():
                continue
            t = np.clip(-D, 0.0, c)
            H = np.sqrt(t * (2.0 * c - t))
            gy, gx = np.gradient(H)
            gx *= self.ppl
            gy *= self.ppl
            nx, ny, nz = -gx, gy, np.ones_like(H)
            nn = np.sqrt(nx * nx + ny * ny + nz * nz)
            i = (nx * L[0] + ny * L[1] + nz * L[2]) / nn
            # the light a point gets: its rim's facing, plus height in the cloud (the mass shades its own lower part),
            # less on the flank away from the sun; then three cel bands with soft edges, and the underside below them
            v = np.clip((base - Y) / hgt, 0.0, 1.0)
            sx = (X - cx) / half
            fl = np.clip(sx * (-np.sign(L[0])), 0.0, 1.0) * flank
            ell = i + height_k * (v - 0.5) - fl
            s = band_soft
            col = under[None, None, :] + (shade - under)[None, None, :] * _smooth(under_t - s, under_t + s, ell)[..., None] ** (1.0 / max(0.05, under_k))
            col = col + (body - col) * _smooth(shade_t - s, shade_t + s, ell)[..., None]
            col = col + (lit - col) * _smooth(lit_t - s, lit_t + s, ell)[..., None]
            self._over(y0, y1, x0, x1, col.astype(np.float32), a.astype(np.float32))

    def wisp(self, x, y, w, h, tones, seed=0, n=4, torn=0.0, thin_at=None, fray=0.0, thin_min=0.35):
        """A far streak of cloud along the horizon as a few overlapping thin lenses of their own lengths and heights:
        the ends fray and thin out (a single rounded band reads as a white pill). Lit along its top, cooler below.
        `tones` = (lit, body, shade). `torn` (0..1) breaks it with holes and ragged gaps (smoke and stratus tear);
        `thin_at` (x, y, r): thinner round a point (the sun glowing through a thin part), to `thin_min` of itself there.
        `fray` (0..1, job 6, the review's second round: every bank ended in the same cigar tip): its ends tear into thin
        ragged strands along the wind, of their own lengths."""
        rnd = random.Random(seed)
        lit, body, shade = (rgb(c) for c in tones[:3])
        tph = [rnd.uniform(0, 6.28) for _ in range(6)]
        for k in range(n):
            if k == 0:
                cx, cy, rx, ry = x, y, w / 2, h / 2
            else:
                cx = x + rnd.uniform(-0.45, 0.45) * w
                rx = w / 2 * rnd.uniform(0.3, 0.62)
                ry = h / 2 * rnd.uniform(0.4, 0.75)
                cy = y + rnd.uniform(-0.55, 0.35) * h
            px0, py0 = self.px(cx - rx - 2, cy - ry - 2)
            px1, py1 = self.px(cx + rx + 2, cy + ry + 2)
            x0, x1 = int(max(0, math.floor(px0))), int(min(self.w, math.ceil(px1)))
            y0, y1 = int(max(0, math.floor(py0))), int(min(self.h, math.ceil(py1)))
            if x1 <= x0 or y1 <= y0:
                continue
            yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
            X = (xx + 0.5) / self.ppl + self.f["x0"]
            Y = (yy + 0.5) / self.ppl + self.f["yTop"]
            du, dv = (X - cx) / rx, (Y - cy) / ry
            d = du * du + dv * dv
            a = np.clip((1.0 - d) * ry * self.ppl * 0.9, 0.0, 1.0) * np.clip(1.0 - du * du, 0.0, 1.0) ** 0.6   # thinning to the tips
            if torn > 0:
                nz = (np.sin(X * 0.031 + tph[0]) * 0.55 + np.sin(X * 0.071 + Y * 0.05 + tph[1]) * 0.3 + np.sin(X * 0.12 - Y * 0.08 + tph[2]) * 0.15)
                a = a * ((1.0 - torn) + torn * _smooth(-0.35, 0.25, nz))
            if thin_at is not None:
                tx_, ty_, tr_ = thin_at
                a = a * (thin_min + (1.0 - thin_min) * _smooth(0.0, 1.0, np.sqrt((X - tx_) ** 2 + ((Y - ty_) * 1.6) ** 2) / tr_))
            if fray > 0:
                end = _smooth(0.35, 0.9, np.abs(du))
                strands = _smooth(-0.15, 0.55, np.sin(Y * 0.95 + tph[3] + np.sin(X * 0.021 + tph[4]) * 2.2))
                reach = _smooth(0.55, 1.0, np.abs(du) - 0.25 * np.sin(Y * 0.37 + tph[5]))
                a = a * (1.0 - fray * end * (1.0 - strands)) * (1.0 - fray * reach * 0.6)
            col = body[None, None, :] + (lit - body)[None, None, :] * _smooth(-0.1, -0.6, dv)[..., None]
            col = col + (shade - col) * _smooth(0.2, 0.8, dv)[..., None]
            self._over(y0, y1, x0, x1, col.astype(np.float32), (a * (0.92 if k == 0 else 0.85)).astype(np.float32))

    def disc(self, x, y, r, color, halo=0.0, halo_color=None, halo_alpha=0.12):
        """A low sun seen through haze: a pale, soft-edged disc (no rays, no ring), with an optional faint halo `halo` x r
        wide where the haze scatters its light (the light has a cause: smoke in front of it)."""
        c = rgb(color)
        R = r * (1.0 + halo) + 2.0
        px0, py0 = self.px(x - R, y - R)
        px1, py1 = self.px(x + R, y + R)
        x0, x1 = int(max(0, math.floor(px0))), int(min(self.w, math.ceil(px1)))
        y0, y1 = int(max(0, math.floor(py0))), int(min(self.h, math.ceil(py1)))
        if x1 <= x0 or y1 <= y0:
            return
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        X = (xx + 0.5) / self.ppl + self.f["x0"]
        Y = (yy + 0.5) / self.ppl + self.f["yTop"]
        d = np.sqrt((X - x) ** 2 + (Y - y) ** 2)
        if halo > 0:
            hc = rgb(halo_color if halo_color is not None else color)
            ha = halo_alpha * np.clip(1.0 - (d - r) / (r * halo), 0.0, 1.0) ** 2 * (d > r * 0.9)
            self._over(y0, y1, x0, x1, np.broadcast_to(hc, ha.shape + (3,)).astype(np.float32), ha.astype(np.float32))
        a = np.clip((r - d) * self.ppl * 0.8 + 0.5, 0.0, 1.0)
        self._over(y0, y1, x0, x1, np.broadcast_to(c, a.shape + (3,)).astype(np.float32), a.astype(np.float32))

    def veil(self, x, top, bottom, w, color, alpha=0.3, slant=0.12, seed=0):
        """Distant rain under a cloud: soft streaks falling from `top` to `bottom` (screen y), thinning out below."""
        rnd = random.Random(seed)
        c = rgb(color)
        px0, py0 = self.px(x - w / 2, top)
        px1, py1 = self.px(x + w / 2, bottom)
        y0, y1 = int(max(0, py0)), int(min(self.h, py1))
        x0, x1 = int(max(0, px0 - (py1 - py0) * slant - 4)), int(min(self.w, px1 + 4))
        if x1 <= x0 or y1 <= y0:
            return
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        t = (yy - py0) / max(1.0, py1 - py0)
        xs = xx + (yy - py0) * slant                       # slanting with the wind
        u = (xs - px0) / max(1.0, px1 - px0)
        edge = _smooth(0.0, 0.18, u) * (1.0 - _smooth(0.82, 1.0, u))
        streak = np.zeros_like(u)
        for k in range(9):                                 # a few broad streaks of uneven strength
            c0, wk, s = rnd.uniform(0.08, 0.92), rnd.uniform(0.05, 0.12), rnd.uniform(0.5, 1.0)
            streak = np.maximum(streak, s * np.exp(-((u - c0) / wk) ** 2))
        a = alpha * edge * (0.45 + 0.55 * streak) * (1.0 - _smooth(0.55, 1.0, t))
        col = np.broadcast_to(c, a.shape + (3,))
        self._over(y0, y1, x0, x1, col, a.astype(np.float32))


def ground_shadows(arr, f, blobs, top, bottom, tint=0x34463A, k=0.3, seed=0):
    """Cloud shadows lying on a strip's land: each blob (x, y, w, h) in layer lu (screen y) is a cluster of soft
    overlapping ellipses with an uneven edge, large and soft (a hard small oval reads as a pond). Everything under
    one (fields, houses, trees) darkens toward `tint` by up to `k`, only between screen rows `top` and `bottom`."""
    ppl = f["ppl"]
    h_, w_ = arr.shape[:2]
    yy, xx = np.mgrid[0:h_, 0:w_].astype(np.float32)
    X = xx / ppl + f["x0"]
    Y = yy / ppl + f["yTop"]
    m = np.zeros((h_, w_), np.float32)
    rnd = random.Random(seed)
    for (bx, by, bw, bh) in blobs:
        for _ in range(7):
            cx, cy = bx + rnd.uniform(-0.32, 0.32) * bw, by + rnd.uniform(-0.25, 0.25) * bh
            rx, ry = bw * rnd.uniform(0.22, 0.42), bh * rnd.uniform(0.3, 0.55)
            d = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2
            m = np.maximum(m, np.clip(1.0 - d, 0.0, 1.0) ** 0.7)
    m = _smooth(0.05, 0.6, m)
    band = _smooth(top - 4, top + 6, Y) * (1.0 - _smooth(bottom - 6, bottom + 4, Y))
    s = (m * band * k)[..., None]
    out = arr.copy()
    out[..., :3] = arr[..., :3] + (rgb(tint)[None, None, :] - arr[..., :3]) * s
    return out


def ground_light(arr, f, shadows=(), lights=(), top=-1e9, bottom=1e9, shade=0x34463A, sun=0xFFF2D6, ks=0.3, kl=0.16, seed=0, columns=False,
                 depth=None):
    """Light on the land under a cumulus sky: cloud shadows (`shadows`: (x, y, w, h) in layer lu, screen y) darken what
    lies under them toward `shade`, sunlit gaps (`lights`) lift it toward `sun`; each a cluster of soft ellipses with an
    uneven edge, bigger than a farm, crossing fields and objects alike. `columns`: a shadow covers its whole height span
    (`y` and `h` ignored): what stands in it is in shadow from foot to top. Only rows between `top` and `bottom`.

    With `depth` (the strip's position pass, Stage.render_depth) the patches lie on the ground PLAN: (x, depth, w, d)
    in world lu, `top`/`bottom` a depth range, and each pixel takes the light of the point it shows. A mill, a church or
    a tree is then in a cloud's shadow or out of it from its foot to its top, by where it stands (a band in screen rows
    would cut across it)."""
    ppl = f["ppl"]
    h_, w_ = arr.shape[:2]
    if depth is not None:
        X, Y = depth[..., 0], depth[..., 1]
        cover = np.clip(depth[..., 3] * 4.0, 0.0, 1.0)
    else:
        yy, xx = np.mgrid[0:h_, 0:w_].astype(np.float32)
        X = xx / ppl + f["x0"]
        Y = yy / ppl + f["yTop"]
        cover = 1.0
    rnd = random.Random(seed)

    def field(blobs):
        m = np.zeros((h_, w_), np.float32)
        for (bx, by, bw, bh) in blobs:
            for _ in range(7):
                cx = bx + rnd.uniform(-0.3, 0.3) * bw
                rx = bw * rnd.uniform(0.24, 0.42)
                if columns:
                    d = ((X - cx) / rx) ** 2
                else:
                    cy = by + rnd.uniform(-0.25, 0.25) * bh
                    ry = bh * rnd.uniform(0.32, 0.55)
                    d = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2
                m = np.maximum(m, np.clip(1.0 - d, 0.0, 1.0) ** 0.6)
        return _smooth(0.04, 0.5, m)

    if depth is not None:                               # a depth range on the plan, with soft ends
        band = _smooth(top - 30, top + 30, Y) * (1.0 - _smooth(bottom - 30, bottom + 30, Y)) * cover
    else:
        band = _smooth(top - 4, top + 6, Y) * (1.0 - _smooth(bottom - 6, bottom + 4, Y))
    out = arr.copy()
    if shadows:
        sm = (field(shadows) * band * ks)[..., None]
        out[..., :3] = out[..., :3] + (rgb(shade)[None, None, :] - out[..., :3]) * sm
    if lights:
        lm = (field(lights) * band * kl)[..., None]
        out[..., :3] = out[..., :3] + (rgb(sun)[None, None, :] - out[..., :3]) * lm
    return out


def sun_shade(arr, normals, sun=(-0.8, -0.35, 0.45), lit=0xFFF4E0, shade=0x2E3440, kl=0.14, ks=0.24, t_lit=0.5, t_shade=-0.02, soft=0.14,
              outline_px=0):
    """(job 6) The scene's sun at the side on every form a strip shows: the toon shader lights from the camera, so a
    hill, a rock, a crown or a roof's two planes all fall in one band; here each pixel turns by its surface normal (the
    strip's normal pass, Stage.render_normals), lifted toward `lit` where it faces the sun (from the left and a little
    in front by default), toward `shade` where it turns away, in soft bands, so forms stay round. Pixels the normal
    pass does not cover (a 2D outline) keep their colour."""
    n = normals[..., :3]
    cover = np.clip(normals[..., 3] * 4.0, 0.0, 1.0)[..., None]
    L = np.array(sun, np.float32)
    L /= np.linalg.norm(L)
    d = (n * L[None, None, :]).sum(-1)
    lm = _smooth(t_lit - soft, t_lit + soft, d)[..., None] * kl * cover
    sm = (1.0 - _smooth(t_shade - soft, t_shade + soft, d))[..., None] * ks * cover
    out = arr.copy()
    # light multiplies what a surface reflects: a pale wall lifts, near-black basalt stays near-black (a blend toward a
    # light colour lifted dark materials most); the lit side warmed, the shaded side cooled a touch by the sky
    lt_, sh_ = rgb(lit), rgb(shade)
    out[..., :3] = out[..., :3] * (1.0 + lm * (lt_ / max(1e-6, float(lt_.max())))[None, None, :] * 1.0)
    out[..., :3] = out[..., :3] * (1.0 - sm) + sh_[None, None, :] * sm * 0.12
    out[..., :3] = np.clip(out[..., :3], 0.0, 1.0)
    return out


def plume(arr, f, x, y, h, w0, w1, tones, lean=0.6, amax=0.5, seed=0, n=28, sun=(-0.7, -0.6)):
    """(job 6, the review: a stack's smoke must rise and feed the canopy, not stop in small puffs) a column of smoke
    painted into the chimney's own strip (so it stays on its stack as the camera pans): from the mouth at (x, y)
    (strip lu, y down) it rises `h`, bending downwind to the right (`lean` x h at its top), widening from `w0` to `w1`,
    thinning as it goes, its puffs lit on the sun's side and shaded on the other. Its alpha stays at or under 0.5, so a
    strip's skyline (skyline.strip_top) is the stack, not its smoke. `tones` = (lit, body, shade)."""
    rnd = random.Random(seed)
    lit, body, shade = (rgb(c) for c in tones)
    ppl = f["ppl"]
    h_, w_ = arr.shape[:2]
    out = arr.copy()
    L = np.array(sun, np.float32)
    L /= np.linalg.norm(L)
    for i in range(n):
        t = (i + rnd.uniform(0.0, 0.6)) / n
        cx = x + lean * h * t ** 1.6 + rnd.uniform(-0.12, 0.12) * (w0 + (w1 - w0) * t)
        cy = y - h * t
        r = (w0 + (w1 - w0) * t ** 0.8) * rnd.uniform(0.75, 1.15) / 2
        a0 = amax * (1.0 - t) ** 0.7 * rnd.uniform(0.75, 1.0)
        px, py = (cx - f["x0"]) * ppl, (cy - f["yTop"]) * ppl
        rp = r * ppl
        x0, x1 = int(max(0, px - rp - 2)), int(min(w_, px + rp + 2))
        y0, y1 = int(max(0, py - rp - 2)), int(min(h_, py + rp + 2))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        dx, dy = (xx + 0.5 - px) / rp, (yy + 0.5 - py) / rp
        d = np.sqrt(dx * dx + dy * dy)
        a = np.clip((1.0 - d) * 2.2, 0.0, 1.0) * a0
        ell = dx * L[0] + dy * L[1]
        col = body[None, None, :] + (lit - body)[None, None, :] * _smooth(0.1, 0.5, ell)[..., None]
        col = col + (shade - col) * _smooth(-0.1, -0.55, ell)[..., None]
        dst = out[y0:y1, x0:x1]
        da = dst[..., 3:4]
        aa = a[..., None]
        oa = da + aa * (1.0 - da)                       # the smoke behind what the strip already holds above its mouth
        safe = np.where(oa > 1e-6, oa, 1.0)
        dst[..., :3] = (dst[..., :3] * da + col * aa * (1.0 - da)) / safe
        dst[..., 3:4] = np.minimum(oa, np.maximum(da, 0.5))
    return out


def over_under(arr, under):
    """The strip `arr` (straight alpha) over the painted `under` (the clouds lie behind what the strip rendered)."""
    ta, ba = arr[..., 3:4], under[..., 3:4]
    oa = ta + ba * (1.0 - ta)
    safe = np.where(oa > 1e-6, oa, 1.0)
    rgb_ = (arr[..., :3] * ta + under[..., :3] * ba * (1.0 - ta)) / safe
    return np.concatenate([rgb_, oa], -1).astype(np.float32)


def tower(cx, base, w, h, seed, lean=0.06, cols=4, main=None):
    """Layers of lobes for a towering cumulus on a flat base (screen y `base`), `w` wide and `h` tall: the back layer
    holds the turrets (`cols` columns, the tallest, `main`, rising to `h`, the others lower, each narrowing upward and
    leaning downwind by `lean` per unit of height); the front layer is the broad lower body, a row of big bulges up to
    about half the height, whose lit top edge draws the turrets' feet inside the silhouette."""
    rnd = random.Random(seed)
    main = (cols - 1) // 2 if main is None else main
    xs = [cx - w / 2 + w * (k + 0.5) / cols + rnd.uniform(-0.08, 0.08) * w / cols for k in range(cols)]
    back = []
    for k in range(cols):
        hk = h if k == main else h * max(0.42, 0.82 - 0.18 * abs(k - main) + rnd.uniform(-0.08, 0.08))
        r = w / cols * rnd.uniform(0.62, 0.78)
        v = r * 0.6
        while v < hk - r * 0.5:
            rr = r * (1.0 - 0.45 * min(1.0, v / hk))
            yc = base - min(v + rr * 0.2, hk - rr)
            back.append((xs[k] + lean * (base - yc) + rnd.uniform(-0.15, 0.15) * rr, yc, rr))
            for side in (-1, 1):                          # cauliflower bulges on the turret's flanks
                if rnd.random() < 0.6:
                    sr = rr * rnd.uniform(0.42, 0.6)
                    back.append((xs[k] + lean * (base - yc) + side * rr * rnd.uniform(0.7, 0.9), yc + rr * rnd.uniform(-0.3, 0.4), sr))
            v += rr * rnd.uniform(0.75, 0.95)
    front = []
    n = cols + 2
    for k in range(n):
        t = (k + 0.5) / n
        x = cx - w / 2 + w * t + rnd.uniform(-0.25, 0.25) * w / n
        env = math.sin(math.pi * (0.1 + 0.8 * t)) ** 0.7
        r = w / n * rnd.uniform(0.7, 0.95) * (0.75 + 0.35 * env)
        top_ = h * (0.32 + 0.2 * env) * rnd.uniform(0.85, 1.1)
        front.append((x + lean * top_ * 0.5, base - max(r * 0.5, top_ - r), r))
    return [back, front]


def bank(cx, base, w, h, seed, n=None):
    """A low fair-weather cloud (distant, flat) as one layer: a row of small domes along a flat base, a few taller."""
    rnd = random.Random(seed)
    n = n or max(4, int(w / (h * 1.1)))
    lobes = []
    for k in range(n):
        t = (k + 0.5) / n
        x = cx - w / 2 + w * t + rnd.uniform(-0.3, 0.3) * w / n
        env = math.sin(math.pi * t) ** 0.6
        r = h * (0.45 + 0.55 * env) * rnd.uniform(0.75, 1.15)
        lobes.append((x, base - r * rnd.uniform(0.35, 0.65), r))
    return [lobes]


def heap(cx, base, w, h, peaks, seed=0, lean=0.05, body=0.34, r_top=0.09, r_bot=0.16, density=0.62):
    """Lobes of a cumulus built like a heap of fleece: the top edge follows a profile of turrets (`peaks`: (u, height,
    width) with u in -1..1 across the cloud, height as a fraction of `h`, width as a fraction of the half-width), over a
    `body` the full width; lobes fill it row by row from the top down, packed so each lower row overlaps the feet of the
    row above (painted in that order, only each lobe's upper arc shows: the cauliflower). Smaller lobes up top
    (`r_top` x h), bigger ones low down (`r_bot` x h)."""
    rnd = random.Random(seed)

    def prof(u):
        p = body * (1.0 - abs(u) ** 2.4) ** 0.5
        for (pu, ph, pw) in peaks:
            p = max(p, ph * math.exp(-((u - pu) / pw) ** 2))
        return p * (1.0 - abs(u) ** 6) ** 0.35

    lobes = []
    v = 1.0
    while v > 0.0:
        r = h * (r_top + (r_bot - r_top) * (1.0 - v))
        step = r * density * 1.5
        u = -1.0 + rnd.uniform(0, 0.5) * step / (w / 2)
        while u < 1.0:
            top = prof(u)
            if top >= v - 0.02:
                vv = min(v, top) - r / h * 0.9
                x = cx + u * w / 2 + lean * h * max(0.0, vv) + rnd.uniform(-0.2, 0.2) * r
                rr = r * rnd.uniform(0.6, 1.45)
                if top - v < 0.12:                     # at the silhouette's top edge: the lobe's crown on the profile
                    vv = top - rr / h
                lobes.append((x, base - max(vv * h, rr * 0.4), rr))
            u += step / (w / 2) * rnd.uniform(0.85, 1.15)
        v -= r * density / h
    lobes.sort(key=lambda l: l[1])
    return lobes


def paint_heap(sky, lobes, base, top, tones, height_k=0.65, lit_t=0.6, shade_t=0.2, under_t=-0.08, soft=0.04, flank=0.3, edge=0.06, v0=0.3,
               feather=3.0, corner=0.3):
    """Paints `heap` lobes in order (the highest first, each lower one over the feet of those above), each a soft-cel
    sphere lit from the sky's sun, plus the cloud's height in it (its mass shades its lower part); the flat base cuts
    them all, and rounds up into the silhouette's two ends (`corner` x the cloud's height: a cumulus base is flat, its
    corners are not). `edge` darkens each lobe's rim a touch where it lies over the one behind, so the turrets read."""
    lit, body, shade, under = (rgb(c) for c in tones)
    hgt = max(1.0, base - top)
    xs = [l[0] for l in lobes]
    cx, half = 0.5 * (min(xs) + max(xs)), max(1.0, 0.5 * (max(xs) - min(xs)))
    L = sky.sun
    yb = (base - sky.f["yTop"]) * sky.ppl
    low = [(lx, r) for (lx, ly, r) in lobes if ly + r > base]
    rc = corner * hgt if low else 0.0
    xL = min(lx - r for lx, r in low) if low else 0.0
    xR = max(lx + r for lx, r in low) if low else 0.0

    def cut(xx):
        """The base line under pixel columns `xx` (px): flat, a quarter circle of radius rc at each end."""
        if rc <= 0.0:
            return yb
        X = xx / sky.ppl + sky.f["x0"]
        s = np.clip(np.maximum(xL + rc - X, X - (xR - rc)) / rc, 0.0, 1.0)
        return yb - rc * (1.0 - np.sqrt(1.0 - s * s)) * sky.ppl

    for (lx, ly, r) in lobes:
        px, py = sky.px(lx, ly)
        rp = r * sky.ppl
        x0, x1 = int(max(0, math.floor(px - rp - 2))), int(min(sky.w, math.ceil(px + rp + 2)))
        y0 = int(max(0, math.floor(py - rp - 2)))
        y1 = int(min(sky.h, math.ceil(min(py + rp + 2, yb + 1))))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        xx += 0.5
        yy += 0.5
        dx, dy = (xx - px) / rp, (yy - py) / rp
        d = np.sqrt(dx * dx + dy * dy)
        # crisp toward the sun, soft and wispy on the downwind flank (`feather` px at the far side)
        lx_rel = np.clip(((lx - cx) / half) * (-np.sign(L[0])), 0.0, 1.0)
        fe = 1.0 + feather * lx_rel
        a = np.clip((1.0 - d) * rp / fe + 0.5 / fe, 0.0, 1.0) * np.clip(cut(xx) - yy + 0.5, 0.0, 1.0)
        if not a.any():
            continue
        nz = np.sqrt(np.clip(1.0 - dx * dx - dy * dy, 0.0, 1.0))
        i = dx * L[0] - dy * L[1] + nz * L[2]
        Y = yy / sky.ppl + sky.f["yTop"]
        X = xx / sky.ppl + sky.f["x0"]
        v = np.clip((base - Y) / hgt, 0.0, 1.0)
        fl = np.clip((X - cx) / half * (-np.sign(L[0])), 0.0, 1.0) * flank
        ell = 0.55 * i + height_k * (v - v0) - fl - edge * _smooth(0.82, 1.0, d)
        col = under[None, None, :] + (shade - under)[None, None, :] * _smooth(under_t - soft, under_t + soft, ell)[..., None]
        col = col + (body - col) * _smooth(shade_t - soft, shade_t + soft, ell)[..., None]
        col = col + (lit - col) * _smooth(lit_t - soft, lit_t + soft, ell)[..., None]
        sky._over(y0, y1, x0, x1, col.astype(np.float32), a.astype(np.float32))


def base_band(sky, cx, base, w, h, tone, top_tone, seed=0, amp=0.35, inset=0.72):
    """The flat, shadowed underside of a cumulus painted over the feet of its lowest lobes: a band from the base up to
    about `h` (lu), its top edge a gentle, uneven swell (not a row of domes), `tone` at the base, `top_tone` along its
    upper edge; the ends taper into the cloud's rounded corners."""
    rnd = random.Random(seed)
    w = w * inset                                        # (it ends inside the silhouette, not out past it like a plate)
    c0, c1 = rgb(tone), rgb(top_tone)
    px0, _ = sky.px(cx - w / 2, base)
    px1, py1 = sky.px(cx + w / 2, base)
    _, py0 = sky.px(cx, base - h * (1 + amp) - 2)
    x0, x1 = int(max(0, math.floor(px0))), int(min(sky.w, math.ceil(px1)))
    y0, y1 = int(max(0, math.floor(py0))), int(min(sky.h, math.ceil(py1 + 1)))
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    X = (xx + 0.5) / sky.ppl + sky.f["x0"]
    Y = (yy + 0.5) / sky.ppl + sky.f["yTop"]
    u = (X - cx) / (w / 2)
    ph = [rnd.uniform(0, 6.28) for _ in range(3)]
    swell = 1.0 + amp * (0.5 * np.sin(u * 3.1 + ph[0]) + 0.3 * np.sin(u * 7.3 + ph[1]) + 0.2 * np.sin(u * 13.0 + ph[2]))
    edge_h = h * swell * np.clip(1.0 - np.abs(u) ** 4, 0.0, 1.0) ** 0.5
    up = base - Y
    a = np.clip((edge_h - up) * sky.ppl + 0.5, 0.0, 1.0) * np.clip((base - Y) * sky.ppl + 0.5, 0.0, 1.0)
    a *= np.clip((1.0 - np.abs(u)) * w * 0.5 * sky.ppl, 0.0, 1.0)
    t = np.clip(up / np.maximum(edge_h, 1e-3), 0.0, 1.0)
    col = c0[None, None, :] + (c1 - c0)[None, None, :] * _smooth(0.55, 0.75, t)[..., None]
    sky._over(y0, y1, x0, x1, col.astype(np.float32), a.astype(np.float32))


def paint_lens(sky, x, y, w, h, tones, plates=1, seed=0, step=0.62, shrink=0.2, lean=0.0, under=0.42):
    """(item 55 audit 2, review round 1, FIX 1) A lenticular cloud: smooth almond plates, not a heap of lobes. Each plate
    is domed above and flatter below (`under` x its height under the axis), its ends tapering to points; `plates` of
    them stack upward (the pile of plates), each `step` x a plate's height above the one below, `shrink` narrower, set
    `lean` x the width downwind. Lit from the sky's sun: the dome's top and upwind end in the lit tone, the body below,
    a shaded band along the base, and the underside's line where an upper plate sits on the one below, so the plates
    read apart. `tones` = (lit, body, shade, under); (x, y) is the lowest plate's axis, w and h its size."""
    lit, body, shade, und = (rgb(c) for c in tones)
    rnd = random.Random(seed)
    L = sky.sun
    for k in range(plates):
        a = w / 2 * (1.0 - shrink * k) * rnd.uniform(0.94, 1.04)
        ht = h * (1.0 - under) * (1.0 - 0.12 * k)
        hb = h * under * (1.0 - 0.12 * k)
        cx = x + lean * w * k + rnd.uniform(-0.04, 0.04) * w
        cy = y - step * h * k
        px0, py0 = sky.px(cx - a - 2, cy - ht - 2)
        px1, py1 = sky.px(cx + a + 2, cy + hb + 2)
        x0, x1 = int(max(0, math.floor(px0))), int(min(sky.w, math.ceil(px1)))
        y0, y1 = int(max(0, math.floor(py0))), int(min(sky.h, math.ceil(py1)))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        X = (xx + 0.5) / sky.ppl + sky.f["x0"]
        Y = (yy + 0.5) / sky.ppl + sky.f["yTop"]
        u = (X - cx) / a
        sk = 0.12 * rnd.uniform(-1, 1)                    # a slight skew: the dome's crest off the middle
        p = np.clip(1.0 - (u - sk * (1 - u * u)) ** 2, 0.0, 1.0)
        top = cy - ht * p ** 0.9
        bot = cy + hb * p ** 1.6
        a_ = np.clip((Y - top) * sky.ppl + 0.5, 0.0, 1.0) * np.clip((bot - Y) * sky.ppl + 0.5, 0.0, 1.0)
        a_ *= _smooth(1.0, 0.82, np.abs(u))               # the ends thin to points
        if not a_.any():
            continue
        t = np.clip((Y - top) / np.maximum(bot - top, 1e-3), 0.0, 1.0)   # 0 on the dome, 1 on the base
        side = -u * np.sign(L[0])                          # +1 at the upwind (sunward) end
        ell = 0.95 - 1.15 * t + 0.22 * side + 0.15 * (1.0 - p)
        s = 0.04
        col = und[None, None, :] + (shade - und)[None, None, :] * _smooth(0.05 - s, 0.05 + s, ell)[..., None]
        col = col + (body - col) * _smooth(0.32 - s, 0.32 + s, ell)[..., None]
        col = col + (lit - col) * _smooth(0.62 - s, 0.62 + s, ell)[..., None]
        sky._over(y0, y1, x0, x1, col.astype(np.float32), (a_ * 0.97).astype(np.float32))
