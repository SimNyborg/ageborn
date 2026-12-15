"""Turns the logo's lettering into SVG paths (queue item 55, T-U1: the logo never depends on a font).

Shapes "AGEBORN" in the display face (Lilita One, OFL: artwork made with a font is not bound by its licence) with its
kerning plus extra tracking, lifts the letters' tops on a gentle arch (the baseline stays straight: the middle letters
stand a little taller, the logo's one flourish), and prints one path in a box `height` units tall with the baseline at
`baseline`. The output goes into src/ui/components/wordmarkPaths.ts and the splash in index.html.

usage: python tools/fonts/wordmark.py <LilitaOne-Regular.ttf> [--text AGEBORN] [--cap 31] [--baseline 41]
         [--track 30] [--arch 0.12]
needs: pip install -r tools/fonts/requirements.txt (fonttools, uharfbuzz). Dev tool: not part of the build.
"""
import argparse
import json

import uharfbuzz as hb
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('font')
    ap.add_argument('--text', default='AGEBORN')
    ap.add_argument('--cap', type=float, default=31.0, help='cap height in output units')
    ap.add_argument('--baseline', type=float, default=41.0)
    ap.add_argument('--track', type=float, default=30.0, help='extra space between letters, font units')
    ap.add_argument('--arch', type=float, default=0.12, help='how much taller the middle letters stand (0 = flat)')
    a = ap.parse_args()

    font = TTFont(a.font)
    blob = hb.Blob.from_file_path(a.font)
    face = hb.Face(blob)
    hbfont = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(a.text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf, {'kern': True, 'liga': False})
    cap = font['OS/2'].sCapHeight
    k = a.cap / cap
    order = font.getGlyphOrder()
    gs = font.getGlyphSet()

    # lay the glyphs out in font units
    pens, x = [], 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        rec = RecordingPen()
        gs[order[info.codepoint]].draw(TransformPen(rec, (1, 0, 0, 1, x + pos.x_offset, pos.y_offset)))
        pens.append(rec)
        x += pos.x_advance + a.track
    # the ink's own left and right edges, so the box starts at the first stroke
    xs = [pt[0] for rec in pens for _, pts in rec.value for pt in pts if pt is not None]
    x0, x1 = min(xs), max(xs)
    cx, hw = (x0 + x1) / 2, (x1 - x0) / 2

    def warp(pt):
        if pt is None:
            return None
        px, py = pt
        w = max(0.0, 1 - ((px - cx) / hw) ** 2)
        return ((px - x0) * k, a.baseline - py * (1 + a.arch * w) * k)

    def ntos(v: float) -> str:
        s = f'{v:.1f}'
        return s[:-2] if s.endswith('.0') else s

    svg = SVGPathPen(None, ntos=ntos)
    for rec in pens:
        for op, pts in rec.value:
            getattr(svg, op)(*[warp(p) for p in pts])
    d = svg.getCommands()
    print(json.dumps({'text': a.text, 'width': round((x1 - x0) * k, 1), 'baseline': a.baseline, 'cap': a.cap, 'arch': a.arch, 'd': d}))


if __name__ == '__main__':
    main()
