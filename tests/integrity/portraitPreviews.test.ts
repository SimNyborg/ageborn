/**
 * The portrait preview sheets (POLISH's request, docs/requests/polish-portrait-still-decode.md, option 2;
 * `art/blender/pack_portrait_previews.py`) against the installed stills and the cards: the index holds every installed
 * still with a hash of its two files (a re-rendered still without a new pack fails here), every card the art draws
 * from a still has a cell (a new card or skin cannot be missed), and the sheets on disk are the ones it names, at its
 * size, one cell per still.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { portraitStillBase } from '../../src/visuals/adapters/atlasPortrait';
import { MANIFEST } from '../../src/visuals/manifest';
import { PORTRAIT_PREVIEW_SHEET as SHEET } from '../../src/visuals/portraitPreviews.gen';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public');

const exists = (f: string): boolean => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};

/** The installed stills as the packing step finds them: base path → its two files. */
function installed(): Map<string, readonly [string, string]> {
  const out = new Map<string, readonly [string, string]>();
  const pdir = path.join(PUBLIC, 'art/portraits');
  const names = new Set(readdirSync(pdir));
  for (const n of names) {
    if (!n.endsWith('.webp')) continue;
    const stem = n.slice(0, -'.webp'.length);
    if (names.has(`${stem}_team.webp`)) out.set(`art/portraits/${stem}`, [path.join(pdir, n), path.join(pdir, `${stem}_team.webp`)]);
  }
  const fdir = path.join(PUBLIC, 'art/forts');
  for (const age of readdirSync(fdir)) {
    const adir = path.join(fdir, age);
    if (!statSync(adir).isDirectory()) continue;
    for (const n of readdirSync(adir)) {
      if (!n.endsWith('.portrait.png')) continue;
      const team = path.join(adir, n.replace(/\.png$/, '_team.png'));
      if (exists(team)) out.set(`art/forts/${age}/${n.slice(0, -'.png'.length)}`, [path.join(adir, n), team]);
    }
  }
  return out;
}

const hashOf = (files: readonly string[]): string => {
  const h = createHash('sha1');
  for (const f of files) h.update(readFileSync(f));
  return h.digest('hex').slice(0, 12);
};

/** A WebP file's canvas size from its header (VP8X, VP8L or VP8). */
function webpSize(file: string): [number, number] {
  const b = readFileSync(file);
  expect(b.toString('ascii', 0, 4)).toBe('RIFF');
  expect(b.toString('ascii', 8, 12)).toBe('WEBP');
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
  }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

describe('the preview sheets and their index', () => {
  it('holds every installed still, each with the hash of its two files (re-pack after rendering stills)', () => {
    const files = installed();
    expect(Object.keys(SHEET.cells).sort()).toEqual([...files.keys()].sort());
    for (const [still, pair] of files) expect(SHEET.cells[still]?.[1], `${still}: run art/blender/pack_portrait_previews.py`).toBe(hashOf(pair));
  });

  it('every card the art draws from a still has a cell (a new card or skin cannot be missed)', () => {
    let n = 0;
    for (const [id, def] of Object.entries(MANIFEST)) {
      if (def.kind !== 'atlas') continue;
      const still = portraitStillBase(def.source);
      if (still === null) continue;
      n++;
      expect(SHEET.cells[still], `${id} (${still})`).toBeDefined();
    }
    expect(n).toBeGreaterThan(200);
  });

  it('the sheets it names are on disk at its size, the cells in rows, one per still', () => {
    for (const file of [SHEET.base, SHEET.team]) {
      expect(file).toMatch(/^art\/previews\/portraits(_team)?\.[0-9a-f]{10}\.webp$/);
      expect(webpSize(path.join(PUBLIC, file))).toEqual([SHEET.width, SHEET.height]);
    }
    // only the named sheets are installed (the packing step removes older ones)
    expect(readdirSync(path.join(PUBLIC, 'art/previews')).sort()).toEqual([SHEET.base, SHEET.team].map((p) => p.split('/').pop()).sort());
    const stride = SHEET.cell + 2 * SHEET.pad;
    expect(SHEET.width).toBe(SHEET.cols * stride);
    const cells = Object.values(SHEET.cells).map(([c]) => c);
    expect(new Set(cells).size).toBe(cells.length);
    expect(Math.max(...cells)).toBe(cells.length - 1);
    expect(Math.ceil(cells.length / SHEET.cols) * stride).toBe(SHEET.height);
    expect(SHEET.cell).toBe(48);
  });
});
