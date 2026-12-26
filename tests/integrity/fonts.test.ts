/**
 * The game's fonts ship (queue item 55, T-U1; docs/ui-plan.md 3.3; ai-tells UI-7):
 * - every `--ui-font-*` token in `src/ui/theme.css` names, first, a face that theme.css declares with `@font-face`;
 * - every `@font-face` there loads a WOFF2 file that is in `public/`, with `font-display: swap`, and matches the table in
 *   `src/core/fonts.ts` (family, file, weights), which the canvas texts read;
 * - `index.html` preloads only the faces the table marks (none: a font preload holds Chrome's first paint), and the
 *   boot code's loader fetches the faces;
 * - each shipped face has its OFL licence text next to it;
 * - canvas text in production code names the game's faces (no system stack of its own);
 * - the logo's letters are paths, the same in the Wordmark and in the splash;
 * - the splash paints before any script, holds no text and stands still under Reduce motion; its troops bring their
 *   own contact shadows.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FONT_DISPLAY, FONT_FILES, FONT_TEXT } from '@/core/fonts';
import { WORDMARK } from '@/ui/components/wordmarkPaths';
import { productionFiles, rel, ROOT } from './helpers/source';

const THEME = fs.readFileSync(path.join(ROOT, 'src/ui/theme.css'), 'utf8');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const unquote = (s: string): string => s.trim().replace(/^['"]|['"]$/g, '');

/** The `@font-face` blocks of theme.css: family, src url, weight and display. */
function faces(css: string): { family: string; url: string; weight: string; display: string }[] {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => {
    const body = m[1] ?? '';
    const get = (prop: string): string => new RegExp(`${prop}\\s*:\\s*([^;]+);`).exec(body)?.[1]?.trim() ?? '';
    return {
      family: unquote(get('font-family')),
      url: /url\(\s*['"]?([^'")]+)['"]?\s*\)/.exec(get('src'))?.[1] ?? '',
      weight: get('font-weight'),
      display: get('font-display'),
    };
  });
}

/** The `--ui-font-*` tokens of the first `:root` block. */
function fontTokens(css: string): Map<string, string> {
  const start = css.indexOf(':root {');
  const block = css.slice(start, css.indexOf('\n}', start));
  const out = new Map<string, string>();
  for (const m of block.matchAll(/(--ui-font(?:-[\w-]+)?)\s*:\s*([^;]+);/g)) out.set(m[1]!, m[2]!.trim());
  return out;
}

/** The first family a token names, following `var(--ui-font-...)` references. */
function firstFamily(tokens: Map<string, string>, name: string, depth = 0): string {
  const value = tokens.get(name) ?? '';
  const ref = /^var\(\s*(--ui-font[\w-]*)\s*(?:,[^)]*)?\)$/.exec(value);
  if (ref && depth < 5) return firstFamily(tokens, ref[1]!, depth + 1);
  return unquote(value.split(',')[0] ?? '');
}

/** The table tags of a WOFF2 file, read from its table directory (WOFF2 2.0, section 5.2). */
function woff2Tables(bytes: Buffer): string[] {
  // the known-tag table, indexed by the low six bits of each entry's flags (63: the tag follows in full)
  const KNOWN = [
    'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT',
    'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH',
    'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar',
    'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill',
  ];
  let at = 48;
  const base128 = (): number => {
    let v = 0;
    for (let i = 0; i < 5; i++) {
      const b = bytes[at++]!;
      v = v * 128 + (b & 0x7f);
      if ((b & 0x80) === 0) return v;
    }
    return v;
  };
  const tags: string[] = [];
  for (let n = bytes.readUInt16BE(12); n > 0; n--) {
    const flags = bytes[at++]!;
    let tag = KNOWN[flags & 0x3f] ?? '';
    if ((flags & 0x3f) === 63) {
      tag = bytes.subarray(at, at + 4).toString('latin1');
      at += 4;
    }
    base128();
    const version = flags >> 6;
    if ((tag === 'glyf' || tag === 'loca') === (version === 0)) base128();
    tags.push(tag);
  }
  return tags;
}

describe('the game fonts ship (item 55, T-U1)', () => {
  const declared = faces(THEME);
  const tokens = fontTokens(THEME);

  it('every --ui-font-* token names a face the build ships', () => {
    expect(tokens.size).toBeGreaterThanOrEqual(2);
    const families = new Set(declared.map((f) => f.family));
    for (const name of tokens.keys()) {
      const family = firstFamily(tokens, name);
      expect(families.has(family), `${name} names "${family}", which no @font-face in theme.css declares`).toBe(true);
    }
    expect(firstFamily(tokens, '--ui-font-display')).toBe(FONT_FILES[0]?.family);
    expect(firstFamily(tokens, '--ui-font-text')).toBe(FONT_FILES[1]?.family);
  });

  it('every @font-face loads a WOFF2 file in public/ and matches the canvas table (src/core/fonts.ts)', () => {
    expect(declared.map((f) => `${f.family} ${f.url}`).sort()).toEqual(FONT_FILES.map((f) => `${f.family} /${f.file}`).sort());
    for (const f of declared) {
      const row = FONT_FILES.find((r) => `/${r.file}` === f.url)!;
      expect(f.family, f.url).toBe(row.family);
      expect(f.weight, f.url).toBe(row.weight);
      expect(f.display, f.family).toBe('swap');
      const file = path.join(ROOT, 'public', row.file);
      expect(fs.existsSync(file), `${row.file} is missing from public/`).toBe(true);
      const bytes = fs.readFileSync(file);
      expect(bytes.subarray(0, 4).toString('latin1'), `${row.file} is not WOFF2`).toBe('wOF2');
      // a subset (Latin-1 with æ ø å), not a whole family: the boot path stays small
      expect(bytes.length, row.file).toBeLessThan(60 * 1024);
    }
    expect(FONT_DISPLAY.startsWith(`'${FONT_FILES[0]!.family}'`)).toBe(true);
    expect(FONT_TEXT.startsWith(`'${FONT_FILES[1]!.family}'`)).toBe(true);
  });

  it('every shipped face is static: no variation tables, so -webkit-text-stroke draws clean letters', () => {
    // a variable font keeps overlapping outlines, and Chrome strokes each one: lines showed inside stroked letters
    for (const row of FONT_FILES) {
      const tags = woff2Tables(fs.readFileSync(path.join(ROOT, 'public', row.file)));
      expect(tags, row.file).toContain('glyf');
      expect(tags.filter((t) => ['fvar', 'gvar', 'avar', 'HVAR', 'MVAR', 'STAT'].includes(t)), row.file).toEqual([]);
    }
    // the weights the files answer never overlap, so the browser never picks between two files for one weight
    const ranges = FONT_FILES.filter((r) => r.family === FONT_FILES[1]!.family).map((r) => r.weight.split(' ').map(Number) as [number, number]);
    for (const [i, a] of ranges.entries()) for (const b of ranges.slice(i + 1)) expect(a[1] < b[0] || b[1] < a[0], `${a} and ${b} overlap`).toBe(true);
  });

  it('index.html preloads only the faces the table marks, and the boot code fetches the faces', () => {
    // a font preload holds Chrome's first paint, so the table marks none; the boot chunk's loader fetches them instead
    expect(fs.readFileSync(path.join(ROOT, 'src/render/canvasFonts.ts'), 'utf8')).toMatch(/^if \(typeof document !== 'undefined'\) void loadCanvasFonts\(\);$/m);
    for (const row of FONT_FILES) {
      const tag = [...INDEX.matchAll(/<link\b[^>]*rel="preload"[^>]*>/g)].map((m) => m[0]).find((t) => t.includes(`href="/${row.file}"`));
      if (!row.preload) {
        expect(tag, row.file).toBeUndefined();
        continue;
      }
      expect(tag, `index.html does not preload /${row.file}`).toBeDefined();
      expect(tag).toMatch(/as="font"/);
      expect(tag).toMatch(/type="font\/woff2"/);
      expect(tag).toMatch(/\bcrossorigin\b/);
    }
  });

  it('each shipped face has its OFL licence next to it', () => {
    const dir = path.join(ROOT, 'public/fonts');
    const licences = fs.readdirSync(dir).filter((f) => /^OFL-.*\.txt$/.test(f));
    // one licence per family (the text face ships as several files)
    expect(licences.length).toBeGreaterThanOrEqual(new Set(FONT_FILES.map((r) => r.family)).size);
    for (const l of licences) expect(fs.readFileSync(path.join(dir, l), 'utf8')).toMatch(/SIL OPEN FONT LICENSE Version 1\.1/i);
    const sources = fs.readFileSync(path.join(dir, 'SOURCES.txt'), 'utf8');
    for (const row of FONT_FILES) expect(sources).toContain(path.basename(row.file));
  });

  it('canvas text in production code names the game faces', () => {
    const bad: string[] = [];
    for (const f of productionFiles()) {
      if (rel(f).startsWith('src/dev/')) continue;
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/fontFamily:\s*(['"`])([^'"`]*)\1/g)) {
        // a literal stack in canvas code is the device's font in battle (ai-tells UI-7); monospace debug labels pass
        if (!/monospace/.test(m[2]!)) bad.push(`${rel(f)}: ${m[2]}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the logo letters are paths, the same in the Wordmark and in the splash', () => {
    expect(WORDMARK.text).toBe('Ageborn');
    expect(WORDMARK.d.length).toBeGreaterThan(500);
    expect(WORDMARK.d).toMatch(/^M[\d.\s]+/);
    expect(INDEX.includes(`d="${WORDMARK.d}"`), 'index.html draws the splash lettering from another path').toBe(true);
  });

  it('the splash paints before any script: no script ahead of it, no text to translate, still under Reduce motion', () => {
    const splash = INDEX.slice(INDEX.indexOf('<div id="splash"'), INDEX.indexOf('<script'));
    expect(splash.length).toBeGreaterThan(1000);
    expect(INDEX.slice(0, INDEX.indexOf('<div id="splash"'))).not.toMatch(/<script\b/);
    // only images and vector art: no words in the markup
    expect(splash.replace(/<[^>]*>/g, '').trim()).toBe('');
    // its images are small and wait behind the app's own requests
    for (const m of splash.matchAll(/<img\b[^>]*>/g)) {
      expect(m[0]).toMatch(/fetchpriority="low"/);
      const src = /src="\/([^"]+)"/.exec(m[0])?.[1] ?? '';
      expect(fs.existsSync(path.join(ROOT, 'public', src)), src).toBe(true);
      expect(fs.statSync(path.join(ROOT, 'public', src)).size, src).toBeLessThan(64 * 1024);
    }
    // and so are the images its inline CSS paints (the road)
    for (const m of INDEX.matchAll(/url\(\/([^)]+)\)/g)) {
      const src = m[1] ?? '';
      expect(fs.existsSync(path.join(ROOT, 'public', src)), src).toBe(true);
      expect(fs.statSync(path.join(ROOT, 'public', src)).size, src).toBeLessThan(64 * 1024);
    }
    // the march holds the road and the troops only: their contact shadows are drawn into the troops' atlas, so on a
    // slow first visit no shadow waits on the road for its troop
    // (the march element itself, up to its closing tag: the upright state's phone and line follow it, item 60)
    const from = splash.lastIndexOf('<div', splash.indexOf('class="sp-march"'));
    let depth = 0;
    let to = from;
    for (const m of splash.slice(from).matchAll(/<\/?div\b/g)) {
      depth += m[0] === '<div' ? 1 : -1;
      if (depth === 0) {
        to = from + (m.index ?? 0);
        break;
      }
    }
    const march = splash.slice(from, to);
    expect(march.length).toBeGreaterThan(0);
    expect([...march.matchAll(/class="([^"]+)"/g)].map((m) => m[1] ?? '').filter((c) => !/^sp-(march|road|u)\b/.test(c))).toEqual([]);
    expect(INDEX).toMatch(/@media \(prefers-reduced-motion: reduce\)[^@]*animation: none/);
  });
});
