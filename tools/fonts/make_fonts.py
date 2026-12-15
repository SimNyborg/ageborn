"""Builds the game's two web fonts (queue item 55, T-U1) from their upstream OFL files.

The faces (docs/decisions.md, Track POLISH):
- "Ageborn Display": Lilita One 1.002 by Juan Montoreano (google/fonts ofl/lilitaone/LilitaOne-Regular.ttf).
- "Ageborn Text": Signika 2.003 by Anna Giedrys (google/fonts ofl/signika/Signika[GRAD,wght].ttf).

Each is subset to Basic Latin, Latin-1 (Danish ae, o-slash, a-ring and the other Western European letters) and the
punctuation the game's strings use, hinting dropped, written as WOFF2. Signika keeps its weight axis (400-700) with the
grade axis pinned at 0; the display face's digits get one width (tabular), so its counters never jiggle. Both are
renamed inside: a modified version of an OFL font may not use a Reserved Font Name
("Lilita One"), and one naming scheme for both keeps it simple. The copyright and licence name records are kept, and
the licence texts ship next to the files (public/fonts/OFL-*.txt, SOURCES.txt).

usage: python tools/fonts/make_fonts.py <LilitaOne-Regular.ttf> <Signika[GRAD,wght].ttf> [out dir, default public/fonts]
needs: pip install -r tools/fonts/requirements.txt (fonttools, brotli). Dev tool: not part of the build.
"""
import io
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

UNICODES = (
    list(range(0x20, 0x7F))
    + list(range(0xA0, 0x100))
    + [0x131, 0x152, 0x153, 0x160, 0x161, 0x178, 0x17D, 0x17E, 0x2C6, 0x2DA, 0x2DC]
    + [0x2009, 0x200A, 0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E]
    + [0x2020, 0x2021, 0x2022, 0x2026, 0x202F, 0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x2044, 0x20AC, 0x2122]
    + [0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2605, 0x27F3]
)
FEATURES = ['kern', 'liga', 'calt', 'clig', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'lnum', 'pnum', 'case', 'frac', 'numr', 'dnom']


def tabular_digits(font: TTFont, advance: int) -> None:
    """Gives the ten digits one advance, each centred in it, so counters in the display face never jiggle."""
    cmap, hmtx, glyf = font.getBestCmap(), font['hmtx'], font['glyf']
    for d in '0123456789':
        name = cmap[ord(d)]
        adv, lsb = hmtx[name]
        g = glyf[name]
        g.recalcBounds(glyf)
        dx = round((advance - (g.xMax - g.xMin)) / 2) - g.xMin
        if g.isComposite():
            for c in g.components:
                c.x += dx
        else:
            g.coordinates.translate((dx, 0))
        g.recalcBounds(glyf)
        hmtx[name] = (advance, g.xMin)


def build(src: str, out: str, family: str, pins: dict, limits: dict, digits: int = 0) -> None:
    font = TTFont(src, recalcTimestamp=False)
    original = font['name'].getDebugName(4)
    if digits:
        tabular_digits(font, digits)
    if 'fvar' in font and (pins or limits):
        font = instancer.instantiateVariableFont(font, {**pins, **limits}, updateFontNames=False)
        buf = io.BytesIO()
        font.save(buf)
        buf.seek(0)
        font = TTFont(buf, recalcTimestamp=False)
    opts = subset.Options()
    opts.layout_features = FEATURES
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]
    opts.name_languages = [0x409]
    opts.hinting = False
    opts.desubroutinize = True
    opts.notdef_outline = True
    opts.drop_tables += ['DSIG', 'FFTM', 'STAT']
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    ps = family.replace(' ', '') + '-Regular'
    for rec in font['name'].names:
        if rec.nameID in (1, 16, 4):
            rec.string = family
        elif rec.nameID in (2, 17):
            rec.string = 'Regular'
        elif rec.nameID == 6:
            rec.string = ps
        elif rec.nameID == 3:
            rec.string = f'{ps}; subset of {original}'
    font.flavor = 'woff2'
    font.save(out)
    print(f'{out}: {os.path.getsize(out)} bytes, {len(font.getBestCmap())} characters (from {original})')


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    lilita, signika = sys.argv[1], sys.argv[2]
    out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'fonts')
    os.makedirs(out, exist_ok=True)
    # Lilita's digits are proportional (406-639 units): tabular at 610, the zero's bearings trimmed a little
    build(lilita, os.path.join(out, 'ageborn-display.woff2'), 'Ageborn Display', {}, {}, digits=610)
    build(signika, os.path.join(out, 'ageborn-text.woff2'), 'Ageborn Text', {'GRAD': 0}, {'wght': (400, 700)})


if __name__ == '__main__':
    main()
