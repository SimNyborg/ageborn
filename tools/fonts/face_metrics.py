"""The advance widths and kerning pairs of one text face, for tests that must know how wide a name is without a
browser (queue item 55, REVIEW job 10: every troop's tray name fits the tightest tray at 844 x 390).

Writes the face's units per em, its advance width for each printable ASCII character and every non-zero kerning pair
between them from the face's GPOS `kern` feature (pair positioning, formats 1 and 2), plus the face file's SHA-256 so
a test can tell when the face changed. It matches Chrome's canvas `measureText` within 0.3 px at 11 px (the "fi"
ligature makes Chrome a little narrower; the table errs wide).

usage: python tools/fonts/face_metrics.py public/fonts/ageborn-text-700.woff2 src/ui/hud/test/fixtures/ageborn-text-700.metrics.json
needs: pip install -r tools/fonts/requirements.txt (fonttools, brotli). Dev tool: not part of the build.
"""
import hashlib, json, sys
from fontTools.ttLib import TTFont

path, out = sys.argv[1], sys.argv[2]
chars = ''.join(chr(c) for c in range(0x20, 0x7F))
f = TTFont(path)
upem = f['head'].unitsPerEm
cmap = f.getBestCmap()
hmtx = f['hmtx']
glyph = {c: cmap[ord(c)] for c in chars if ord(c) in cmap}
adv = {c: hmtx[g][0] for c, g in glyph.items()}

gpos = f['GPOS'].table
lookups = set()
for fr in gpos.FeatureList.FeatureRecord:
    if fr.FeatureTag == 'kern':
        lookups.update(fr.Feature.LookupListIndex)


def class_of(cd, g):
    return cd.classDefs.get(g, 0) if cd else 0


def pair_value(l, r):
    total = 0
    for li in sorted(lookups):
        lk = gpos.LookupList.Lookup[li]
        subs = lk.SubTable
        if lk.LookupType == 9:
            subs = [s.ExtSubTable for s in subs]
        found = False
        for st in subs:
            if l not in st.Coverage.glyphs:
                continue
            if st.Format == 1:
                i = st.Coverage.glyphs.index(l)
                for rec in st.PairSet[i].PairValueRecord:
                    if rec.SecondGlyph == r:
                        v = rec.Value1
                        total += getattr(v, 'XAdvance', 0) or 0
                        found = True
                        break
            elif st.Format == 2:
                c1 = class_of(st.ClassDef1, l)
                c2 = class_of(st.ClassDef2, r)
                rec = st.Class1Record[c1].Class2Record[c2]
                v = rec.Value1
                total += (getattr(v, 'XAdvance', 0) or 0) if v else 0
                found = True  # a class-pair subtable applies once it covers the first glyph, zero or not
            if found:
                break  # within a lookup, the first subtable that applies wins
    return total


kern = {}
for a, ga in glyph.items():
    for b, gb in glyph.items():
        v = pair_value(ga, gb)
        if v:
            kern[a + b] = v
sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
with open(out, 'w') as fh:
    json.dump({'source': path.split('/')[-1], 'sha256': sha, 'unitsPerEm': upem, 'advance': adv, 'kern': kern}, fh, separators=(',', ':'), sort_keys=True)
    fh.write('\n')
print(len(adv), 'glyphs', len(kern), 'kern pairs', sha[:12])
