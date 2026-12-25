/**
 * The provider's portrait cache (POLISH's request, docs/requests/polish-portrait-cache-bound.md): drawn portraits stay
 * within a byte bound, the least recently used going first; requests still drawing and sprite strips are never
 * evicted; the UI can let go of a size it no longer shows; the bound is lower on WebKit.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VisualDef } from '@/contracts/art';
import { setStripDeps, type StripArt } from '../adapters/spriteStrip';
import { MANIFEST, PROCEDURAL_MANIFEST } from '../manifest';
import { PORTRAIT_CACHE_BYTES, PortraitCache, portraitCacheBytes, WEBKIT_PORTRAIT_CACHE_BYTES } from '../portraitCache';
import { createArtProvider } from '../provider';
import { SKIN_PUPPETS } from '../skins';

/** A unit skin's id with a procedural entry (every skin keeps one, sheet or not). */
const PUPPET_SKIN = SKIN_PUPPETS.find((p) => p.id.startsWith('unit.') && PROCEDURAL_MANIFEST[p.id])!.id;

/** A data URL of `n` characters (bytes). */
const url = (n: number): string => `data:image/png;base64,${'A'.repeat(n - 22)}`;
const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** Strips drawn by a stand-in worker (`spriteStrip.ts` deps): 4,000 bytes and a layout. */
const STRIP: StripArt = { url: url(4000), info: { frames: 6, cell: 160, ms: 920, feet: [70, 150], pxPerLu: 1.4, headLu: 66, box: [40, 110, 20, 155] } };
function stripWorker(): void {
  const worker = Object.assign(async () => STRIP, { warm: () => {} });
  setStripDeps({ fetch: async () => new Response('', { status: 404 }), keep: null, store: null, worker, mainSlot: async () => undefined, keepPuppets: true });
}

function later(): { promise: Promise<string>; resolve(u: string): void } {
  let resolve: (u: string) => void = () => {};
  const promise = new Promise<string>((r) => (resolve = r));
  return { promise, resolve };
}

const held = (c: PortraitCache, keys: readonly string[]): string[] => keys.filter((k) => c.has(k));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  setStripDeps(null);
});

describe('PortraitCache', () => {
  it('keeps drawn portraits within the bound, the least recently used going first', async () => {
    const c = new PortraitCache(3000);
    for (const k of ['a', 'b', 'c']) c.set(k, Promise.resolve(url(1000)));
    await settle();
    expect(c.stats()).toMatchObject({ entries: 3, bytes: 3000, evicted: 0 });
    // an ask makes `a` the most recently used: `b` goes when `d` comes in
    expect(c.get('a')).toBeDefined();
    c.set('d', Promise.resolve(url(1000)));
    await settle();
    expect(held(c, ['a', 'b', 'c', 'd'])).toEqual(['a', 'c', 'd']);
    expect(c.stats()).toMatchObject({ entries: 3, bytes: 3000, evicted: 1, peakBytes: 3000 });
    // the evicted request is gone: the next ask misses and draws again
    expect(c.get('b')).toBeUndefined();
  });

  it('never evicts a request still drawing or a kept strip, and neither counts toward the bound', async () => {
    const c = new PortraitCache(2000);
    const slow = later();
    c.set('slow', slow.promise);
    c.set('strip|idle', Promise.resolve(url(5000)), { keep: true });
    for (const k of ['a', 'b', 'c']) c.set(k, Promise.resolve(url(1000)));
    await settle();
    expect(held(c, ['slow', 'strip|idle', 'a', 'b', 'c'])).toEqual(['slow', 'strip|idle', 'b', 'c']);
    expect(c.stats()).toMatchObject({ entries: 2, bytes: 2000, pending: 1, kept: { entries: 1, bytes: 5000 }, evicted: 1 });
    // a portrait coming in is the most recently used (just handed to its askers): the oldest drawn one goes
    slow.resolve(url(1000));
    await settle();
    expect(held(c, ['slow', 'strip|idle', 'b', 'c'])).toEqual(['slow', 'strip|idle', 'c']);
    // a lower bound evicts every portrait it must at once, never the strip
    c.bound = 0;
    expect(held(c, ['slow', 'strip|idle', 'c'])).toEqual(['strip|idle']);
    expect(c.stats()).toMatchObject({ entries: 0, bytes: 0, peakBytes: 0, pending: 0, kept: { entries: 1, bytes: 5000 }, evicted: 4 });
  });

  it('lets the UI drop a portrait: at once when drawn, once drawn when still drawing unless asked again; never a strip', async () => {
    const c = new PortraitCache(10_000);
    c.set('a', Promise.resolve(url(1000)));
    c.set('strip|idle', Promise.resolve(url(1000)), { keep: true });
    await settle();
    expect(c.drop('a')).toBe(true);
    expect(c.get('a')).toBeUndefined();
    expect(c.drop('strip|idle')).toBe(false);
    expect(c.drop('none')).toBe(false);
    const p = later();
    const q = later();
    c.set('p', p.promise);
    c.set('q', q.promise);
    expect(c.drop('p')).toBe(true);
    expect(c.drop('q')).toBe(true);
    // asked for again while drawing: kept after all
    expect(c.get('q')).toBe(q.promise);
    p.resolve(url(2000));
    q.resolve(url(3000));
    await settle();
    expect(held(c, ['p', 'q', 'strip|idle'])).toEqual(['q', 'strip|idle']);
    expect(c.stats()).toMatchObject({ entries: 1, bytes: 3000, dropped: 2, evicted: 0 });
  });

  it('a request replaced while it drew never counts', async () => {
    const c = new PortraitCache(10_000);
    const old = later();
    c.set('a', old.promise);
    c.set('a', Promise.resolve(url(1000)));
    await settle();
    old.resolve(url(4000));
    await settle();
    expect(c.stats()).toMatchObject({ entries: 1, bytes: 1000 });
  });

  it('keeps no failed portrait (an empty URL, a rejection), so the next ask draws again; a strip without one stays', async () => {
    const c = new PortraitCache(10_000);
    c.set('empty', Promise.resolve(''));
    c.set('threw', Promise.reject(new Error('no art')));
    c.set('strip|none', Promise.resolve(''), { keep: true });
    // still drawing: a second ask joins it
    expect(c.has('empty')).toBe(true);
    await settle();
    expect(held(c, ['empty', 'threw', 'strip|none'])).toEqual(['strip|none']);
    expect(c.stats()).toMatchObject({ entries: 0, bytes: 0, failed: 2, kept: { entries: 1, bytes: 0 } });
  });

  it('the bound is lower on WebKit, whose tabs plan with 200 MB', () => {
    expect(portraitCacheBytes(true)).toBe(WEBKIT_PORTRAIT_CACHE_BYTES);
    expect(portraitCacheBytes(false)).toBe(PORTRAIT_CACHE_BYTES);
    expect(WEBKIT_PORTRAIT_CACHE_BYTES).toBeLessThan(PORTRAIT_CACHE_BYTES);
  });
});

describe("the provider's portraits", () => {
  it('stay within the bound and draw again after eviction; sprite strips stay', async () => {
    stripWorker();
    const art = createArtProvider({ warn: () => {}, dpr: 1 });
    art.portraitBudget = 2500;
    const draw = vi.fn(async () => url(1000));
    vi.spyOn(art.atlas, 'portrait').mockImplementation(draw);
    vi.spyOn(art.procedural, 'portrait').mockImplementation(draw);
    const a = art.portrait({ card: 'bonker', size: 64 });
    await a;
    await art.portrait({ card: 'bonker', size: 72 });
    const c = art.portrait({ card: 'bonker', size: 80 });
    await c;
    await settle();
    expect(draw).toHaveBeenCalledTimes(3);
    expect(art.portraitStats()).toMatchObject({ entries: 2, bytes: 2000, bound: 2500, evicted: 1 });
    // the least recently used size went: asked again, it draws again; the newest is still held
    expect(art.portrait({ card: 'bonker', size: 80 })).toBe(c);
    const again = art.portrait({ card: 'bonker', size: 64 });
    expect(again).not.toBe(a);
    expect(await again).toBe(url(1000));
    expect(draw).toHaveBeenCalledTimes(4);
    // a strip and its layout are kept outside the bound, whatever it is
    const strip = art.portrait({ card: 'strip:idle:footman', size: 160 });
    expect(await strip).toBe(STRIP.url);
    await settle();
    art.portraitBudget = 0;
    expect(art.portraitStats()).toMatchObject({ entries: 0, bytes: 0, kept: { entries: 2 } });
    expect(art.portraitStats().kept.bytes).toBeGreaterThan(STRIP.url.length);
    expect(art.portrait({ card: 'strip:idle:footman', size: 160 })).toBe(strip);
  });

  it('dropPortrait lets go of a size by the request the UI asked with', async () => {
    stripWorker();
    // a troop skin drawn as its puppet (no card still), in a manifest of the test's own: every skin has its sheet now
    const [visualId, skin] = PUPPET_SKIN.split('@') as [string, string];
    const card = visualId.slice('unit.'.length);
    const art = createArtProvider({ warn: () => {}, dpr: 1, manifest: { ...MANIFEST, [PUPPET_SKIN]: PROCEDURAL_MANIFEST[PUPPET_SKIN] as VisualDef } });
    const draw = vi.fn(async () => url(1000));
    vi.spyOn(art.atlas, 'portrait').mockImplementation(draw);
    vi.spyOn(art.procedural, 'portrait').mockImplementation(draw);
    const a = art.portrait({ card, size: 88 });
    await a;
    await settle();
    // the HUD's training card asks for a skin without a still: the card's own portrait, under the same key
    expect(art.hasSkinStill(visualId, skin)).toBe(false);
    expect(art.portrait({ card, skin, skinStill: true, size: 88 })).toBe(a);
    expect(art.dropPortrait({ card, skin, skinStill: true, size: 88 })).toBe(true);
    expect(art.dropPortrait({ card, size: 88 })).toBe(false);
    expect(art.portrait({ card, size: 88 })).not.toBe(a);
    expect(art.portraitStats().dropped).toBe(1);
    // strips stay
    await art.portrait({ card: 'strip:idle:footman', size: 160 });
    expect(art.dropPortrait({ card: 'strip:idle:footman', size: 160 })).toBe(false);
  });

  it('draw a failed portrait again on the next ask (REVIEW: failures were cached as an empty URL)', async () => {
    const art = createArtProvider({ warn: () => {}, dpr: 1 });
    const draw = vi.fn<() => Promise<string>>().mockResolvedValueOnce('').mockResolvedValue(url(1000));
    vi.spyOn(art.atlas, 'portrait').mockImplementation(draw);
    vi.spyOn(art.procedural, 'portrait').mockImplementation(draw);
    expect(await art.portrait({ card: 'bonker', size: 64 })).toBe('');
    await settle();
    const again = art.portrait({ card: 'bonker', size: 64 });
    expect(await again).toBe(url(1000));
    await settle();
    expect(draw).toHaveBeenCalledTimes(2);
    // drawn, it is kept
    expect(art.portrait({ card: 'bonker', size: 64 })).toBe(again);
    expect(art.portraitStats()).toMatchObject({ entries: 1, failed: 1 });
  });

  it('take the lower bound on WebKit', () => {
    expect(createArtProvider({ warn: () => {} }).portraitBudget).toBe(PORTRAIT_CACHE_BYTES);
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' });
    expect(createArtProvider({ warn: () => {} }).portraitBudget).toBe(WEBKIT_PORTRAIT_CACHE_BYTES);
  });
});
