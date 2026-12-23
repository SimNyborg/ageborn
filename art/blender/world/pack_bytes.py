"""A sheet packer that minimises the shipped PNG8's bytes (WORLD-F, the finish wave: the Foundry's opening load).

`look2d.maxrects` picks the smallest sheet area. On a base, whose four crumble frames are nearly the same picture, the
layout also decides how well deflate compresses the sheet: with the frames side by side in the same rows, each row of
a frame finds its match in the frame beside it within deflate's 32 KB window. This packer tries the MaxRects layouts at
more widths (every 32 px) and keeps the one whose PNG8, encoded exactly as `sheet.build_atlas` encodes it, is the
smallest, among the layouts whose pixel area stays within `AREA_SLACK` of the smallest layout's (the sheet governor and
`look_world`'s +2% pixel contract count area, so a layout may cost GPU memory only inside that bound).

A module opts in with `MODULE.LOOK_PACKER = pack_bytes.packer` after `look_world.opt_in` (`ageborn_art/look.py` reads
it); every other item keeps `look2d.maxrects`, so its sheet re-renders byte for byte.
"""
import io

from PIL import Image

from ageborn_art import look2d, sheet as SH

AREA_SLACK = 1.015


def _png8_bytes(img):
    pal = img.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    b = io.BytesIO()
    pal.save(b, "PNG", optimize=True)
    return len(b.getvalue())


def _compose(images, size, pos):
    out = Image.new("RGBA", size, (0, 0, 0, 0))
    for im, p in zip(images, pos):
        out.paste(im, p)
    return out


def _min_height(sizes, width, key, pad, lo):
    """The smallest height (a multiple of 4) at which MaxRects fits, by a linear search up from `lo` (a few hundred
    steps at most for a base: the caller bounds the area)."""
    h = (lo + 3) // 4 * 4
    while h <= 4096:
        pos = look2d._maxrects(sizes, width, h, pad, key)
        if pos is not None:
            return h, pos
        h += 4
    return None, None


def packer(images, pad=2):
    base, bpos = look2d.maxrects(images, pad=pad, shelf=SH.pack)
    limit = base.size[0] * base.size[1] * AREA_SLACK
    best = (_png8_bytes(base), base, bpos)
    sizes = [im.size for im in images]
    area_px = sum((w + 2 * pad) * (h + 2 * pad) for w, h in sizes)
    tallest = max(s[1] for s in sizes) + 2 * pad
    w0 = (max(s[0] for s in sizes) + 2 * pad + 31) // 32 * 32
    for width in range(w0, 4097, 32):
        lo = max(tallest, area_px // width)
        if width * lo > limit:
            if area_px // width > tallest:
                continue
            break                      # every wider sheet is at least as tall as the tallest frame: only larger
        for key in look2d.ORDERS:
            h, pos = _min_height(sizes, width, key, pad, lo)
            if h is None or width * h > limit:
                continue
            img = _compose(images, (width, h), pos)
            n = _png8_bytes(img)
            if n < best[0]:
                best = (n, img, pos)
    return best[1], best[2]
