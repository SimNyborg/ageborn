/**
 * The Samurai Age's copy checks (queue item 15 phase 3, `docs/design-history/item15-samurai-age.md` 5.2 and 5.6; the
 * cultural review's S17 and M6; review of phase 3a, F2). The age is behind its switch, so these read the overlay
 * (`contentFor({ shogun: true })`) and the strings it brings.
 *
 * - **The word lint (5.2):** none of the cultural review's words as whole words, case-insensitive, in any string keyed
 *   to the age (its cards, `age.shogun`, `kw.draw`, its War Path region), in its ids or in its Commander names; nor
 *   the -san, -sama and -dono suffixes or "ki" as a word. In the age's strings also the glossary's words ("free",
 *   "draw", "bait", "hangs", "ashigaru", "katana", "the Japanese") and "honour" or "honor"; in any string about Lady
 *   Angler (her quote included), also her list (cunning, treacherous, sly, serpent, spider, web). The First Cut's War
 *   Path caption counts as the age's; the generated player names (profile names, online tags) get the cultural list.
 * - **The font test (5.6):** every character of every English string is in the faces that draw it, read from each
 *   shipped WOFF2's own cmap (not from the subset list `tools/fonts/make_fonts.py` asks for: a source face can lack a
 *   code point the list names). The text faces draw every string; the display face draws names and headings, so the
 *   age's strings must be in all four. Today's gaps elsewhere sit in an allowlist that may only shrink.
 * - **Quoted names:** a Strong or Weak line that lists cards ("...: the Pike Pair, the Whistle Archer and the Pot
 *   Lobber.") quotes each by its display name, and a Weak line names every card its signature lists as a counter, so
 *   a rename cannot leave a stale name behind.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import { ANGLER, SHOGUN } from '../../src/content/raw/shogun';
import { FONT_FILES } from '../../src/core/fonts';
import { ROOT, SRC } from './helpers/source';

const I18N = path.join(SRC, 'i18n');

function flatten(value: unknown, prefix: string, out: Map<string, string>): void {
  if (typeof value === 'string') out.set(prefix, value);
  else if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  }
}

/** Every English string, by key. */
const EN = new Map<string, string>();
for (const f of fs.readdirSync(I18N).filter((n) => n.endsWith('.en.json'))) flatten(JSON.parse(fs.readFileSync(path.join(I18N, f), 'utf8')), '', EN);

const c = contentFor({ signatures: 2, shogun: true });
const ageOf = (id: string): string | undefined => (c.units[id] ?? c.turrets[id] ?? c.powers[id] ?? c.forts[id])?.age;

/** The age's own card ids: troops (the levies included), turrets, powers and forts (a fort is also a unit row). */
const CARD_IDS = [...new Set([...Object.keys(c.units), ...Object.keys(c.turrets), ...Object.keys(c.powers), ...Object.keys(c.forts)])].filter((id) => ageOf(id) === SHOGUN);

/** True when a key belongs to the age: one of its cards, the age itself, the First Cut or its War Path region. */
function isAgeKey(key: string): boolean {
  const parts = key.split('.');
  if (parts.includes(SHOGUN)) return true;
  if (key === 'kw.draw' || key.startsWith('kw.draw.')) return true;
  // the First Cut's War Path caption (4.11) sits under the War Path's teach keys, not the age's
  if (key === 'warPath.teach.firstCut') return true;
  return parts.some((p) => CARD_IDS.includes(p)) && ['card', 'hud', 'paths', 'forts'].includes(parts[0]!);
}

/** True when a string is about Lady Angler. */
const isAnglerKey = (key: string, text: string): boolean => key.split('.').includes(ANGLER) || /\bAngler\b/.test(text);

const AGE_STRINGS = [...EN].filter(([k]) => isAgeKey(k));
const ANGLER_STRINGS = [...EN].filter(([k, v]) => isAnglerKey(k, v));
const COMMANDERS = c.names.commanders[SHOGUN];

/** The cultural review's list (5.2), for every string, id and name of the age. */
const CULTURAL = [
  'ninja', 'shinobi', 'geisha', 'katana', 'bushido', 'seppuku', 'hara-kiri', 'kamikaze', 'banzai', 'oriental', 'orient',
  'jap', 'japs', 'coolie', 'nip', 'onna-bugeisha', 'onna-musha', 'female samurai', 'ki',
];
/** The glossary's words (5.2) and the review's additions, for the age's player strings. */
const GLOSSARY = ['free', 'draw', 'bait', 'hangs', 'ashigaru', 'the japanese', 'honour', 'honor'];
/**
 * Retired names and words the reviews took out (push 29's ruling 4: Tall Grass became Reed Beds; push 29's FIX 3:
 * "sacred" had nothing behind it). They may not come back in the age's strings or ids.
 */
const RETIRED = ['tall grass', 'sacred'];
/** Lady Angler's list (5.2). */
const ANGLER_WORDS = ['cunning', 'treacherous', 'sly', 'serpent', 'spider', 'web'];

const escape = (w: string): string => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A whole-word, case-insensitive pattern; "-" and spaces inside a word stay literal. */
const wholeWord = (w: string): RegExp => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(w)}(?![\\p{L}\\p{N}])`, 'iu');
const SUFFIX = /\p{L}-(san|sama|dono)(?![\p{L}\p{N}])/iu;

/** The words of `list` found in `text`, and an honorific suffix. */
function hits(text: string, list: readonly string[]): string[] {
  const out = list.filter((w) => wholeWord(w).test(text));
  if (SUFFIX.test(text)) out.push('-san/-sama/-dono');
  return out;
}

describe('the Samurai Age\'s word lint (5.2)', () => {
  it('covers the age\'s strings, ids and Commander names', () => {
    expect(CARD_IDS.length).toBe(42);
    expect(AGE_STRINGS.length).toBeGreaterThan(120);
    expect(AGE_STRINGS.some(([k]) => k === 'age.shogun.flavour')).toBe(true);
    expect(AGE_STRINGS.some(([k]) => k === 'kw.draw.rule')).toBe(true);
    expect(AGE_STRINGS.some(([k]) => k.startsWith('warPath.level.shogun.'))).toBe(true);
    expect(AGE_STRINGS.some(([k]) => k === 'warPath.teach.firstCut')).toBe(true);
    expect(ANGLER_STRINGS.some(([k]) => k === 'general.angler.line')).toBe(true);
    expect(ANGLER_STRINGS.some(([k]) => k === 'general.angler.quote')).toBe(true);
    expect(COMMANDERS?.given.length).toBeGreaterThan(0);
  });

  it('no banned word in any string keyed to the age', () => {
    const bad = AGE_STRINGS.flatMap(([k, v]) => hits(v, [...CULTURAL, ...GLOSSARY]).map((w) => `${k}: "${w}" in "${v}"`));
    expect(bad).toEqual([]);
  });

  it('no retired name or word in the age\'s strings or ids (push 29 ruling 4 and FIX 3)', () => {
    const bad = AGE_STRINGS.flatMap(([k, v]) => hits(v, RETIRED).map((w) => `${k}: "${w}" in "${v}"`));
    const badIds = CARD_IDS.flatMap((id) => hits(id.replace(/_/g, ' '), RETIRED).map((w) => `${id}: "${w}"`));
    expect([...bad, ...badIds]).toEqual([]);
    expect(CARD_IDS).toContain('reed_beds');
    expect(hits('Tall Grass drops two Foot Samurai.', RETIRED)).toEqual(['tall grass']);
  });

  it('no banned word in any string about Lady Angler', () => {
    const bad = ANGLER_STRINGS.flatMap(([k, v]) => hits(v, [...CULTURAL, ...GLOSSARY, ...ANGLER_WORDS]).map((w) => `${k}: "${w}" in "${v}"`));
    expect(bad).toEqual([]);
  });

  it('no banned word in the age\'s ids or Commander names', () => {
    // ids are snake_case: each part is a word
    const ids = [...CARD_IDS, SHOGUN, ANGLER, ...c.order.ages.filter((a) => a === SHOGUN)];
    const badIds = ids.flatMap((id) => hits(id.replace(/_/g, ' '), CULTURAL).map((w) => `${id}: "${w}"`));
    const names = [...(COMMANDERS?.given ?? []), ...(COMMANDERS?.surnames ?? [])];
    const badNames = names.flatMap((n) => hits(n, CULTURAL).map((w) => `${n}: "${w}"`));
    expect([...badIds, ...badNames]).toEqual([]);
  });

  it('no word of the cultural list in the generated player names (5.2)', () => {
    // the auto profile names and the simulated online players' tags: titles, bynames, words and given names
    const n = c.names;
    const words = [...n.player.titles, ...n.player.bynames, ...n.online.adjectives, ...n.online.nouns, ...n.online.titles, ...n.online.given.flatMap((g) => g.names)];
    expect(words.length).toBeGreaterThan(100);
    const bad = words.flatMap((w) => hits(w, CULTURAL).map((h) => `${w}: "${h}"`));
    expect(bad).toEqual([]);
  });

  it('the lint catches what it should (whole words, suffixes, not inside other words)', () => {
    expect(hits('A katana and a free swing.', [...CULTURAL, ...GLOSSARY])).toEqual(['katana', 'free']);
    expect(hits('Kihei-dono bows.', CULTURAL)).toEqual(['-san/-sama/-dono']);
    expect(hits('Hara-kiri', CULTURAL)).toEqual(['hara-kiri']);
    expect(hits('Japan\'s warring states, a kite, the night, a snip, freed and drawn', [...CULTURAL, ...GLOSSARY])).toEqual([]);
    expect(hits('as the Japanese say', GLOSSARY)).toEqual(['the japanese']);
  });
});

// --- The font test (5.6) -------------------------------------------------------------------------------------------

/** WOFF2's known table tags, indexed by the low six bits of a directory entry's flags (WOFF2 2.0, 5.2). */
const KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT',
  'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH',
  'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar',
  'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill',
];

/**
 * The code points a WOFF2 face maps to a glyph: its table directory, then the one Brotli stream, then the cmap
 * (never transformed in WOFF2), formats 4 and 12 of the Unicode subtables.
 */
export function woff2CodePoints(bytes: Buffer): Set<number> {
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
  const tables: { tag: string; length: number }[] = [];
  for (let n = bytes.readUInt16BE(12); n > 0; n--) {
    const flags = bytes[at++]!;
    let tag = KNOWN_TAGS[flags & 0x3f] ?? '';
    if ((flags & 0x3f) === 63) {
      tag = bytes.subarray(at, at + 4).toString('latin1');
      at += 4;
    }
    let length = base128();
    // glyf and loca are transformed at version 0, every other table at a version other than 0; a transformed table
    // stores its transformed length next
    if ((tag === 'glyf' || tag === 'loca') === (flags >> 6 === 0)) length = base128();
    tables.push({ tag, length });
  }
  const data = zlib.brotliDecompressSync(bytes.subarray(at, at + bytes.readUInt32BE(20)));
  let offset = 0;
  let cmap: Buffer | null = null;
  for (const t of tables) {
    if (t.tag === 'cmap') cmap = data.subarray(offset, offset + t.length);
    offset += t.length;
  }
  if (cmap === null) throw new Error('the face has no cmap');
  const out = new Set<number>();
  for (let i = 0, n = cmap.readUInt16BE(2); i < n; i++) {
    const rec = 4 + i * 8;
    const platform = cmap.readUInt16BE(rec);
    const o = cmap.readUInt32BE(rec + 4);
    if (platform !== 0 && platform !== 3) continue;
    const format = cmap.readUInt16BE(o);
    if (format === 4) {
      const segX2 = cmap.readUInt16BE(o + 6);
      const ends = o + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const ranges = deltas + segX2;
      for (let s = 0; s < segX2; s += 2) {
        const end = cmap.readUInt16BE(ends + s);
        const start = cmap.readUInt16BE(starts + s);
        const delta = cmap.readInt16BE(deltas + s);
        const range = cmap.readUInt16BE(ranges + s);
        for (let cp = start; cp <= end && cp !== 0xffff; cp++) {
          let glyph = range === 0 ? (cp + delta) & 0xffff : cmap.readUInt16BE(ranges + s + range + 2 * (cp - start));
          if (range !== 0 && glyph !== 0) glyph = (glyph + delta) & 0xffff;
          if (glyph !== 0) out.add(cp);
        }
      }
    } else if (format === 12) {
      for (let g = 0, groups = cmap.readUInt32BE(o + 12); g < groups; g++) {
        const at12 = o + 16 + g * 12;
        const first = cmap.readUInt32BE(at12);
        const last = cmap.readUInt32BE(at12 + 4);
        const glyph = cmap.readUInt32BE(at12 + 8);
        for (let cp = first; cp <= last; cp++) if (glyph + cp - first !== 0) out.add(cp);
      }
    }
  }
  return out;
}

const FACES = FONT_FILES.map((f) => ({ file: f.file, family: f.family, points: woff2CodePoints(fs.readFileSync(path.join(ROOT, 'public', f.file))) }));
const DISPLAY = FONT_FILES[0]!.family;
const TEXT_FACES = FACES.filter((f) => f.family !== DISPLAY);
const DISPLAY_FACE = FACES.find((f) => f.family === DISPLAY)!;

/**
 * Today's characters outside the faces, outside the age; this list may only shrink. `hud.power.reload`'s ⟳ (U+27F3)
 * is in the subset list `make_fonts.py` asks for, but the source faces lack it, so it draws from a system font.
 */
const KNOWN_GAPS: readonly string[] = ['hud.power.reload U+27F3'];

/** The characters of `text` a face lacks, as "U+XXXX". */
const missing = (text: string, points: Set<number>): string[] =>
  [...new Set([...text].map((ch) => ch.codePointAt(0)!).filter((cp) => cp >= 0x20 && !points.has(cp)))].map((cp) => `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);

describe('every character of every English string is in the face that draws it (5.6)', () => {
  it('reads each shipped face\'s cmap', () => {
    for (const f of FACES) {
      // Basic Latin and Latin-1 (with æ, ø and å) in every face
      for (let cp = 0x21; cp < 0x7f; cp++) expect(f.points.has(cp), `${f.file} U+${cp.toString(16)}`).toBe(true);
      for (const ch of 'æøåÆØÅéü') expect(f.points.has(ch.codePointAt(0)!), `${f.file} ${ch}`).toBe(true);
      // and no macron vowel: 5.6's rule (Teppo, Jiro, Saburo) holds while this does
      for (const cp of [0x14c, 0x14d, 0x16a, 0x16b]) expect(f.points.has(cp), `${f.file} U+${cp.toString(16)}`).toBe(false);
    }
  });

  it('the text faces draw every string (but the known gaps, which may only shrink)', () => {
    const gaps = [...EN].flatMap(([k, v]) => [...new Set(TEXT_FACES.flatMap((f) => missing(v, f.points)))].map((u) => `${k} ${u}`));
    expect(gaps.filter((g) => !KNOWN_GAPS.includes(g))).toEqual([]);
    expect(KNOWN_GAPS.filter((g) => !gaps.includes(g)), 'a fixed gap must leave KNOWN_GAPS').toEqual([]);
  });

  it('every face, the display face included, draws the age\'s strings and Commander names', () => {
    const names = [...(COMMANDERS?.given ?? []), ...(COMMANDERS?.surnames ?? [])].map((n, i) => [`names.commanders.shogun.${i}`, n] as const);
    const bad = [...AGE_STRINGS, ...ANGLER_STRINGS, ...names].flatMap(([k, v]) => [...TEXT_FACES, DISPLAY_FACE].flatMap((f) => missing(v, f.points).map((u) => `${k} ${u} (${f.file})`)));
    expect(bad).toEqual([]);
  });
});

// --- Quoted names ---------------------------------------------------------------------------------------------------

const NAMES = new Set([...Object.keys(c.units), ...Object.keys(c.turrets), ...Object.keys(c.powers), ...Object.keys(c.forts)].map((id) => EN.get(`card.${id}.name`)).filter((n): n is string => n !== undefined));

/** The card names a line lists after its colon: "...: the A, the B and the C." */
function listed(line: string): string[] {
  const tail = line.slice(line.lastIndexOf(': ') + 2).replace(/\.$/, '');
  return tail.split(/, | and /).map((s) => s.replace(/^the /, '').trim()).filter((s) => /^\p{Lu}/u.test(s));
}

describe('the age\'s Strong and Weak lines quote cards by their display names', () => {
  const lines = CARD_IDS.flatMap((id) => (['strong', 'weak'] as const).map((k) => [id, k, EN.get(`card.${id}.${k}`)] as const)).filter(([, , v]) => v !== undefined) as [string, 'strong' | 'weak', string][];

  it('every listed name is a card\'s name', () => {
    expect(lines.length).toBeGreaterThan(30);
    const bad = lines.filter(([, , v]) => v.includes(': ')).flatMap(([id, k, v]) => listed(v).filter((n) => !NAMES.has(n)).map((n) => `card.${id}.${k}: "${n}"`));
    expect(bad).toEqual([]);
  });

  it('a Weak line names every counter its signature lists', () => {
    const bad: string[] = [];
    for (const id of CARD_IDS) {
      const sig = c.units[id]?.signature; // turrets carry no signature
      const weak = EN.get(`card.${id}.weak`);
      if (!sig || weak === undefined) continue;
      for (const counter of sig.counters) {
        const name = EN.get(`card.${counter}.name`);
        if (name === undefined || !weak.includes(name)) bad.push(`card.${id}.weak lacks ${counter} (${name ?? 'no name'})`);
      }
    }
    expect(bad).toEqual([]);
  });
});
