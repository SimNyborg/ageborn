/**
 * Previews from the portrait preview sheets (POLISH's request, docs/requests/polish-portrait-still-decode.md, option 2):
 * a preview draws from its card's cell, a turret card's from its frames' cells; the sheets load once for a list's
 * previews and are let go when idle; a card without a cell, or sheets that do not load, draw as before; the provider's
 * `preview` flag reaches the atlas tier and is cached apart. The sheets against the installed art and the cards:
 * tests/integrity/portraitPreviews.test.ts.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetPortraitStills, portraitStillBase } from '../adapters/atlasPortrait';
import { PreviewSheets, renderPreviewPortrait, renderPreviewWorldPortrait } from '../adapters/portraitPreview';
import { MANIFEST } from '../manifest';
import { forgetPortraitCanvases } from '../portraitCanvas';
import { PORTRAIT_PREVIEW_SHEET as SHEET, type PortraitPreviewSheet } from '../portraitPreviews.gen';
import { createArtProvider } from '../provider';

class FakeBitmap {
  closed = false;
  constructor(readonly from: string) {}
  close(): void {
    this.closed = true;
  }
}

/** A canvas whose 2D context records drawImage calls and accepts every other call. */
function fakeDocument(draws: unknown[][]) {
  const ctx = new Proxy(
    {},
    {
      get: (_t, k) => {
        if (k === 'drawImage') return (...a: unknown[]) => draws.push(a);
        if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop: () => {} });
        return () => {};
      },
      set: () => true,
    },
  );
  return { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, toDataURL: () => 'data:image/png;base64,PREVIEW' }) };
}

const SMALL: PortraitPreviewSheet = {
  base: 'art/previews/portraits.0000000000.webp',
  team: 'art/previews/portraits_team.0000000000.webp',
  width: 208,
  height: 104,
  cell: 48,
  pad: 2,
  cols: 4,
  cells: { 'art/portraits/a': [0, 'x'], 'art/portraits/f': [5, 'y'] },
  world: { 'art/turrets/stone/t.json': [[2, 3], 'z', 0.9] },
};
const O = { url: '/ageborn/art/portraits/f', age: 'medieval' as const, size: 48, foil: 'none' as const, teamColor: 0x3366ff, plate: true };

function stubLoads(missing = false) {
  const fetch = vi.fn(async (url: string) => (missing ? new Response('', { status: 404 }) : new Response(new Blob([url]))));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('createImageBitmap', vi.fn(async (b: Blob) => new FakeBitmap(await b.text())));
  vi.stubGlobal('ImageBitmap', FakeBitmap);
  return fetch;
}

afterEach(() => {
  forgetPortraitStills();
  forgetPortraitCanvases();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('a preview from the sheets', () => {
  it("draws the plate, the team layer and the base from the card's cell", async () => {
    const draws: unknown[][] = [];
    vi.stubGlobal('document', fakeDocument(draws));
    stubLoads();
    const sheets = new PreviewSheets(SMALL, (p) => `/ageborn/${p}`);
    expect(await renderPreviewPortrait(sheets, 'art/portraits/f', O)).toBe('data:image/png;base64,PREVIEW');
    // cell 5 of 4 a row: column 1, row 1, inside its 2 px gutter
    const fromSheet = draws.filter((d) => d[0] instanceof FakeBitmap);
    expect(fromSheet.map((d) => [(d[0] as FakeBitmap).from, d[1], d[2], d[3], d[4]])).toEqual([
      ['/ageborn/art/previews/portraits_team.0000000000.webp', 54, 54, 48, 48],
      ['/ageborn/art/previews/portraits_team.0000000000.webp', 54, 54, 48, 48],
      ['/ageborn/art/previews/portraits.0000000000.webp', 54, 54, 48, 48],
    ]);
    // drawn into the portrait's inner square, as from the stills
    const into = (fromSheet[2] ?? []).slice(5) as number[];
    [48 * 0.04, 48 * 0.04, 48 * 0.92, 48 * 0.92].forEach((v, i) => expect(into[i]).toBeCloseTo(v, 9));
  });

  it("every portrait draws on the scratch pair of its size: no canvas per portrait (album-crash)", async () => {
    const made: { width: number; height: number; opts: unknown }[] = [];
    const doc = fakeDocument([]);
    vi.stubGlobal('document', {
      createElement: () => {
        const c = doc.createElement();
        const get = c.getContext;
        const rec = { ...c, opts: undefined as unknown, getContext: (_k: string, o?: unknown) => ((rec.opts = o), get()) };
        made.push(rec);
        return rec;
      },
    });
    stubLoads();
    const sheets = new PreviewSheets(SMALL, (p) => p);
    for (const still of ['art/portraits/a', 'art/portraits/f', 'art/portraits/a']) expect(await renderPreviewPortrait(sheets, still, O)).toBe('data:image/png;base64,PREVIEW');
    expect(made).toHaveLength(2);
    // a full size gets a pair of its own once, and every later portrait of that size reuses it
    for (const still of ['art/portraits/a', 'art/portraits/f', 'art/portraits/a']) await renderPreviewPortrait(sheets, still, { ...O, size: 256 });
    expect(made).toHaveLength(4);
    // CPU-backed contexts: each portrait ends in a full readback (its PNG encode)
    expect(made.every((c) => (c.opts as { willReadFrequently?: boolean } | undefined)?.willReadFrequently === true)).toBe(true);
    // past the sizes kept, the least recently used size's pair lets its pixels go
    for (const size of [64, 96, 128]) await renderPreviewPortrait(sheets, 'art/portraits/a', { ...O, size });
    expect(made).toHaveLength(10);
    expect(made.slice(0, 2).every((c) => c.width === 0 && c.height === 0)).toBe(true);
    expect(made.slice(2, 4).every((c) => c.width === 256)).toBe(true);
  });

  it('loads the sheets once for many previews, lets them go when idle, and loads them again for the next list', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('document', fakeDocument([]));
    const fetch = stubLoads();
    const sheets = new PreviewSheets(SMALL, (p) => p, 1000);
    await Promise.all([renderPreviewPortrait(sheets, 'art/portraits/a', O), renderPreviewPortrait(sheets, 'art/portraits/f', O)]);
    await renderPreviewPortrait(sheets, 'art/portraits/a', { ...O, size: 64 });
    expect(fetch).toHaveBeenCalledTimes(2);
    const first = await (sheets as unknown as { loading: Promise<{ base: FakeBitmap; team: FakeBitmap }> }).loading;
    await vi.advanceTimersByTimeAsync(999);
    expect(first.base.closed).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(first.base.closed && first.team.closed).toBe(true);
    await renderPreviewPortrait(sheets, 'art/portraits/a', O);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it('gives null (the caller draws from the stills) for a still without a cell, and while the sheets cannot load', async () => {
    vi.stubGlobal('document', fakeDocument([]));
    const fetch = stubLoads(true);
    const sheets = new PreviewSheets(SMALL, (p) => p);
    expect(await renderPreviewPortrait(sheets, 'art/portraits/none', O)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(await renderPreviewPortrait(sheets, 'art/portraits/a', O)).toBeNull();
    // the next preview tries again
    stubLoads();
    vi.stubGlobal('document', fakeDocument([]));
    expect(await renderPreviewPortrait(sheets, 'art/portraits/a', O)).toBe('data:image/png;base64,PREVIEW');
  });
});

describe("a turret card's preview from the sheets", () => {
  const W = { age: 'stone' as const, size: 48, foil: 'none' as const, teamColor: 0x3366ff, plate: true };

  it('draws its frames back to front, each over its team layer, into the square the card fits them to', async () => {
    const draws: unknown[][] = [];
    vi.stubGlobal('document', fakeDocument(draws));
    stubLoads();
    const sheets = new PreviewSheets(SMALL, (p) => `/ageborn/${p}`);
    expect(await renderPreviewWorldPortrait(sheets, 'art/turrets/stone/t.json', W)).toBe('data:image/png;base64,PREVIEW');
    const fromSheet = draws.filter((d) => d[0] instanceof FakeBitmap).map((d) => [(d[0] as FakeBitmap).from.replace('/ageborn/art/previews/', ''), d[1], d[2]]);
    // cells 2 and 3 of 4 a row: the mount, then the head, each team layer (tint, then its alpha) before its base
    expect(fromSheet).toEqual([
      ['portraits_team.0000000000.webp', 106, 2],
      ['portraits_team.0000000000.webp', 106, 2],
      ['portraits.0000000000.webp', 106, 2],
      ['portraits_team.0000000000.webp', 158, 2],
      ['portraits_team.0000000000.webp', 158, 2],
      ['portraits.0000000000.webp', 158, 2],
    ]);
    // the card's plate square without a foil frame (80 %), centred and set 4 % low (`renderWorldPortrait`)
    const into = (draws.find((d) => d[0] instanceof FakeBitmap && (d[0] as FakeBitmap).from.endsWith('portraits.0000000000.webp')) ?? []).slice(5) as number[];
    [4.8, 6.72, 38.4, 38.4].forEach((v, i) => expect(into[i]).toBeCloseTo(v, 9));
  });

  it("without the plate (an unowned card's silhouette) stands the frames on the square's bottom edge", async () => {
    const draws: unknown[][] = [];
    vi.stubGlobal('document', fakeDocument(draws));
    stubLoads();
    const sheets = new PreviewSheets(SMALL, (p) => p);
    expect(await renderPreviewWorldPortrait(sheets, 'art/turrets/stone/t.json', { ...W, plate: false })).toBe('data:image/png;base64,PREVIEW');
    // 96 % of the square, centred, the union's end (90 % down its cell) on the bottom edge less 2 % (`renderWorldPortrait`)
    const into = (draws.find((d) => d[0] instanceof FakeBitmap && (d[0] as FakeBitmap).from.endsWith('portraits.0000000000.webp')) ?? []).slice(5) as number[];
    [0.96, 48 * 0.98 - 46.08 * 0.9, 46.08, 46.08].forEach((v, i) => expect(into[i]).toBeCloseTo(v, 9));
  });

  it('gives null (the caller draws from the world sheet) without cells, and while the sheets cannot load', async () => {
    vi.stubGlobal('document', fakeDocument([]));
    const fetch = stubLoads(true);
    const sheets = new PreviewSheets(SMALL, (p) => p);
    expect(await renderPreviewWorldPortrait(sheets, 'art/turrets/stone/none.json', W)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(await renderPreviewWorldPortrait(sheets, 'art/turrets/stone/t.json', W)).toBeNull();
  });

  it('the atlas tier draws a turret card from the sheets without loading its world sheet', async () => {
    vi.stubGlobal('document', fakeDocument([]));
    const fetch = stubLoads();
    const art = createArtProvider({ warn: () => {}, dpr: 1 });
    const [key, def] = Object.entries(MANIFEST).find(([, d]) => d.kind === 'atlas' && /^art\/turrets\/[a-z]+\/[a-z_]+\.json$/.test(d.source))!;
    expect(SHEET.world[def.source]).toBeDefined();
    const url = await art.atlas.portrait({ key, def, size: 48, foil: 'none', side: 0, plate: true, teamPreset: 'default', preview: true });
    expect(url).toBe('data:image/png;base64,PREVIEW');
    expect(fetch.mock.calls.map(([u]) => String(u).replace(/^.*\/art\/previews\//, ''))).toEqual([SHEET.base, SHEET.team].map((p) => p.split('/').pop()));
  });
});

describe("the provider's preview flag", () => {
  it('reaches the atlas tier, and a preview is cached apart from a full size of the same size', async () => {
    const art = createArtProvider({ warn: () => {}, dpr: 1 });
    const seen: (boolean | undefined)[] = [];
    vi.spyOn(art.atlas, 'portrait').mockImplementation(async (r) => (seen.push(r.preview), `data:${r.preview ? 'pv' : 'full'}`));
    const full = art.portrait({ card: 'footman', size: 48 });
    const preview = art.portrait({ card: 'footman', size: 48, preview: true });
    expect(preview).not.toBe(full);
    expect(await preview).toBe('data:pv');
    expect(await full).toBe('data:full');
    expect(art.portrait({ card: 'footman', size: 48, preview: true })).toBe(preview);
    expect(seen).toEqual([false, true]);
  });

  it('the atlas tier draws a card with a cell from the sheets and one without from its stills', async () => {
    vi.stubGlobal('document', fakeDocument([]));
    stubLoads();
    const art = createArtProvider({ warn: () => {}, dpr: 1 });
    const def = MANIFEST['unit.footman']!;
    const still = portraitStillBase(def.source)!;
    expect(SHEET.cells[still]).toBeDefined();
    const url = await art.atlas.portrait({ key: 'unit.footman', def, size: 48, foil: 'none', side: 0, plate: true, teamPreset: 'default', preview: true });
    expect(url).toBe('data:image/png;base64,PREVIEW');
  });
});
