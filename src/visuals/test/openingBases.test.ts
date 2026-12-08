/**
 * W4 review S2-b: a match's opening bases load first. On the reviewer's slow link (1.6 Mbps, 150 ms, CPU 4x) the
 * base sheet, asked for before the decks' unit sheets, landed after about 6-7 MB of them: Pixi's image workers take
 * the newest request first, and the bases shared the line with everything else. Now:
 * - `beginMatch` starts the opening ages' plain base sheets ahead of the rest, and the provider's opening gate holds
 *   every unit sheet, turret, fort, next age's base and damage bundle asked for meanwhile until they are in, at most
 *   `OPENING_BASES_FIRST_MS` (the battle view's own asks and VS's `prefetchMatch` go through it alike);
 * - the age world sheets (bases, turrets, forts) load outside Pixi's worker queue: their JSON and PNG are fetched on
 *   the main thread, both at once (the image's name is the sheet's), and the PNG decoded with `createImageBitmap`, as
 *   the workers decode it; the decoded copy counts in the memory hook as Pixi's cache counted it, and goes when the
 *   sheet is let go of.
 */
import { Assets, ImageSource, Texture } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VisualDef } from '@/contracts/art';
import { AtlasAdapter, type AtlasData, type AtlasOptions } from '../adapters/atlas';
import { LoadGate, sheetImageUrl, WorldAtlas, type WorldLoader, type WorldSheet } from '../adapters/worldAtlas';
import { MANIFEST } from '../manifest';
import { createArtProvider, OPENING_BASES_FIRST_MS } from '../provider';
import { textureMemory } from '../textureMemory';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function settle(n = 12): Promise<void> {
  for (let i = 0; i < n; i++) await Promise.resolve();
}

/** A stand-in ImageBitmap (Node has none): `close()` detaches it (0 x 0), as in the browser. */
class FakeBitmap {
  constructor(
    public width: number,
    public height: number,
  ) {}
  close(): void {
    this.width = 0;
    this.height = 0;
  }
}

function worldSheet(): WorldSheet {
  const source = new ImageSource({ resource: new FakeBitmap(64, 64) as unknown as ImageBitmap });
  return { animations: { body: [new Texture({ source })] }, luPerUnit: 1, meta: { heightLu: 50, pxPerLu: 1, clips: {} } };
}

function unitData(): AtlasData {
  const t = (): Texture[] => [new Texture(), new Texture()];
  return { luPerUnit: 1, animations: { idle: t(), walk: t(), attack: t() }, clips: { idle: { durationsMs: [100, 100], loop: true }, walk: { durationsMs: [100, 100], loop: true }, attack: { durationsMs: [100, 100], impactAt: 0.5 } } };
}

describe('the opening gate (LoadGate)', () => {
  it('holds the loads asked for while the first ones load, until they settle or the bound passes; loads start at once otherwise', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const gate = new LoadGate();
    const started: string[] = [];
    const go = (id: string) => (): Promise<string> => (started.push(id), Promise.resolve(id));
    void gate.after(go('free'));
    expect(started).toEqual(['free']);
    expect(gate.holding).toBe(false);
    let land: () => void = () => undefined;
    gate.hold(new Promise<void>((r) => (land = r)), 1000);
    expect(gate.holding).toBe(true);
    const held = gate.after(go('held'));
    await settle();
    expect(started).toEqual(['free']);
    land();
    expect(await held).toBe('held');
    expect(started).toEqual(['free', 'held']);
    expect(gate.holding).toBe(false);
    // a first load that never lands (or fails) holds nothing up past the bound
    gate.hold(new Promise<void>(() => undefined), 1000);
    void gate.after(go('late'));
    await vi.advanceTimersByTimeAsync(999);
    expect(started).not.toContain('late');
    await vi.advanceTimersByTimeAsync(1);
    await settle();
    expect(started).toContain('late');
    expect(gate.holding).toBe(false);
    gate.hold(Promise.reject(new Error('lost')), 1000);
    void gate.after(go('after a failure'));
    await settle();
    expect(started).toContain('after a failure');
  });

  it('world sheets: a first one starts at once (high priority), any other waits for the gate (then low priority)', async () => {
    const loads: string[] = [];
    const priorities: string[] = [];
    const lands = new Map<string, (s: WorldSheet) => void>();
    const w = new WorldAtlas(
      (s) => s,
      (url, o) => (loads.push(url), priorities.push(`${url} ${o?.priority ?? 'auto'}`), new Promise<WorldSheet>((r) => lands.set(url, r))),
    );
    const gate = new LoadGate();
    w.gate = gate;
    const base = w.ensure('art/bases/medieval.json', { first: true });
    gate.hold(base, 1000);
    const turret = w.ensure('art/turrets/medieval/crossbow_nest.json');
    const next = w.ensure('art/bases/gunpowder.json');
    await settle();
    expect(loads).toEqual(['art/bases/medieval.json']);
    lands.get('art/bases/medieval.json')!(worldSheet());
    await base;
    await settle();
    expect(loads).toEqual(['art/bases/medieval.json', 'art/turrets/medieval/crossbow_nest.json', 'art/bases/gunpowder.json']);
    lands.get('art/turrets/medieval/crossbow_nest.json')!(worldSheet());
    lands.get('art/bases/gunpowder.json')!(worldSheet());
    expect(await turret).not.toBeNull();
    expect(await next).not.toBeNull();
    // the gate open again: a sheet asked for now (an evolve's, a menu's) goes out at the browser's own priority
    const later = w.ensure('art/turrets/medieval/pitch_cauldron.json');
    await settle();
    lands.get('art/turrets/medieval/pitch_cauldron.json')!(worldSheet());
    expect(await later).not.toBeNull();
    expect(priorities).toEqual([
      'art/bases/medieval.json high',
      'art/turrets/medieval/crossbow_nest.json low',
      'art/bases/gunpowder.json low',
      'art/turrets/medieval/pitch_cauldron.json auto',
    ]);
  });

  it('unit sheets: a lease asked for while the gate holds loads its file once the gate opens', async () => {
    const def = MANIFEST['unit.footman'] as VisualDef & { source: string };
    const loads: string[] = [];
    const gate = new LoadGate();
    const art = createArtProvider({ warn: () => {} });
    const a = new AtlasAdapter({
      entries: () => [{ ...def, clips: { idle: def.clips['idle']! } }],
      decor: art.procedural.baker,
      baseUrl: '/ageborn/',
      lazyUnits: true,
      load: async (url) => (loads.push(url), unitData()),
      unload: () => undefined,
      gate,
    });
    let land: () => void = () => undefined;
    gate.hold(new Promise<void>((r) => (land = r)), 1000);
    const lease = a.lease(def.source);
    await settle();
    expect(loads).toEqual([]);
    land();
    await lease.core;
    expect(loads).toEqual(['/ageborn/art/units/medieval/footman.json']);
    expect(a.hasSheet(def.source)).toBe(true);
    lease.release();
  });
});

describe("a match's opening (the provider)", () => {
  /** A game provider whose loaders record what they load, in order; the base sheet lands when the test says. */
  function recorded() {
    const art = createArtProvider({ warn: () => {}, unitSheets: 'match' });
    // (the fake extras sheets add no clips: the atlas says so)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const order: string[] = [];
    // (the app's base path is the build's: recorded from `art/` on)
    const at = (url: string): string => url.slice(url.indexOf('art/'));
    let landBase: () => void = () => undefined;
    const baseIn = new Promise<void>((r) => (landBase = r));
    const worldLoad: WorldLoader = (url) => {
      order.push(`world ${at(url)}`);
      return url.endsWith('art/bases/medieval.json') ? baseIn.then(worldSheet) : Promise.resolve(worldSheet());
    };
    (art.atlas.world as unknown as { load: WorldLoader }).load = worldLoad;
    (art.forts as unknown as { load: WorldLoader }).load = (url) => (order.push(`fort ${at(url)}`), Promise.resolve(worldSheet()));
    (art.atlas as unknown as { o: AtlasOptions }).o.load = async (url) => (order.push(`unit ${at(url)}`), unitData());
    vi.stubGlobal('fetch', async (url: string) => {
      order.push(`fetch ${at(url)}`);
      throw new Error('404 (tests)');
    });
    return { art, order, landBase };
  }

  /** What the battle view asks for at its opening, in its order (`BattleView`'s constructor). */
  function openBattle(art: ReturnType<typeof createArtProvider>): { base: Promise<void> | null } {
    art.beginMatch({ sides: [{ age: 'medieval' }, { age: 'medieval' }], arena: 'tar_pits' });
    const base = art.baseSheetReady('medieval');
    void art.holdArt().set([{ visualId: 'unit.footman' }, { visualId: 'unit.longbowman' }, { visualId: 'fort.longbow_tower' }]);
    void art.preloadMatch({ ages: ['medieval', 'gunpowder'], turrets: [{ visualId: 'turret.crossbow_nest' }, { visualId: 'turret.swivel_gun' }] });
    void art.damageBundleReady('medieval');
    return { base };
  }

  it('the opening bases load first: the decks, turrets, forts, the next age and the damage bundle wait until they are in', async () => {
    const { art, order, landBase } = recorded();
    const { base } = openBattle(art);
    expect(base).not.toBeNull();
    await settle(30);
    expect(order).toEqual(['world art/bases/medieval.json']);
    expect(art.loadGate.holding).toBe(true);
    landBase();
    await base;
    await settle(30);
    expect(art.loadGate.holding).toBe(false);
    expect(order[0]).toBe('world art/bases/medieval.json');
    expect(order).toEqual(
      expect.arrayContaining([
        'unit art/units/medieval/footman.json',
        'unit art/units/medieval/longbowman.json',
        'fort art/forts/medieval/longbow_tower.json',
        'world art/turrets/medieval/crossbow_nest.json',
        'world art/turrets/gunpowder/swivel_gun.json',
        'world art/bases/gunpowder.json',
      ]),
    );
    expect(order.some((u) => u.startsWith('fetch ') && u.endsWith('art/damage/medieval.json'))).toBe(true);
    // the base sheet was asked for once, by `beginMatch`; the view's ask joined it
    expect(order.filter((u) => u.endsWith('art/bases/medieval.json'))).toHaveLength(1);
  });

  it('a base sheet that does not land holds the rest back for OPENING_BASES_FIRST_MS at most; VS goes through the same gate', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { art, order } = recorded();
    void art.prefetchMatch({ age: 'medieval', sides: [{}, {}], units: [{ visualId: 'unit.footman' }] });
    await settle(30);
    expect(order).toEqual(['world art/bases/medieval.json']);
    await vi.advanceTimersByTimeAsync(OPENING_BASES_FIRST_MS - 1);
    expect(order.some((u) => u.startsWith('unit '))).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await settle(30);
    expect(order).toContain('unit art/units/medieval/footman.json');
    expect(art.loadGate.holding).toBe(false);
  });

  it('a match whose bases are in holds nothing back; a forced tier other than the sheets asks for no base', async () => {
    const { art, order } = recorded();
    art.atlas.world.register('art/bases/medieval.json', worldSheet());
    openBattle(art);
    await settle(30);
    expect(art.loadGate.holding).toBe(false);
    expect(order).toContain('unit art/units/medieval/footman.json');
    const forced = createArtProvider({ warn: () => {}, unitSheets: 'match', force: 'procedural' });
    const ensure = vi.spyOn(forced.atlas.world, 'ensure');
    forced.beginMatch({ sides: [{ age: 'medieval' }, { age: 'gunpowder' }], arena: 'tar_pits' });
    expect(ensure).not.toHaveBeenCalled();
    expect(forced.loadGate.holding).toBe(false);
  });
});

describe('age world sheets load outside Pixi\'s image workers', () => {
  const SHEET = {
    frames: {
      body_00: { frame: { x: 0, y: 0, w: 32, h: 32 }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 32, h: 32 }, sourceSize: { w: 32, h: 32 } },
      body_01: { frame: { x: 32, y: 0, w: 32, h: 32 }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 32, h: 32 }, sourceSize: { w: 32, h: 32 } },
    },
    animations: { body: ['body_00', 'body_01'] },
    meta: { image: 'medieval.png', scale: '1', size: { w: 64, h: 32 }, ageborn: { kind: 'base', heightLu: 100, pxPerLu: 0.5, clips: {} } },
  };

  /** Stubs the page's fetch and decode: requests, reads and aborts go to `log` in order. */
  function stubPage(sheet: typeof SHEET = SHEET, o: { jsonLateMs?: number } = {}): { log: string[]; bitmaps: FakeBitmap[]; priorities: string[] } {
    vi.stubGlobal('document', {});
    vi.stubGlobal('ImageBitmap', FakeBitmap);
    const log: string[] = [];
    const priorities: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: { signal?: AbortSignal; priority?: RequestPriority }) => {
      log.push(`fetch ${url}`);
      priorities.push(`${url} ${init?.priority ?? 'auto'}`);
      init?.signal?.addEventListener('abort', () => log.push(`abort ${url}`));
      const json = async (): Promise<unknown> => {
        if (o.jsonLateMs) await new Promise((r) => setTimeout(r, o.jsonLateMs));
        log.push(`read ${url}`);
        const body = structuredClone(sheet);
        // the default sheet names its image after itself, as the pipeline does (`x.json` and `x.png`)
        if (sheet === SHEET) body.meta.image = url.slice(url.lastIndexOf('/') + 1).replace(/\.json$/, '.png');
        return body;
      };
      return url.endsWith('.json') ? { ok: true, json } : { ok: true, blob: async () => (log.push(`read ${url}`), new Blob([])) };
    });
    const bitmaps: FakeBitmap[] = [];
    vi.stubGlobal('createImageBitmap', async () => {
      const b = new FakeBitmap(64, 32);
      bitmaps.push(b);
      return b;
    });
    // an image element: loads when given its src, decodes on `decode()`
    class FakeImage {
      crossOrigin = '';
      decoding = '';
      fetchPriority = 'auto';
      width = 64;
      height = 32;
      naturalWidth = 64;
      naturalHeight = 32;
      complete = true;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private url = '';
      get src(): string {
        return this.url;
      }
      set src(v: string) {
        this.url = v;
        if (!v) return;
        priorities.push(`img ${v} ${this.fetchPriority}`);
        setTimeout(() => this.onload?.(), 0);
      }
      decode(): Promise<void> {
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Image', FakeImage);
    vi.stubGlobal('HTMLImageElement', FakeImage);
    return { log, bitmaps, priorities };
  }

  it("the opening bases' requests go out at high priority, the sheets the opening held back at low priority, their images as plain image elements", async () => {
    const { priorities, bitmaps } = stubPage();
    const w = new WorldAtlas((s) => `/ageborn/${s}`);
    const gate = new LoadGate();
    w.gate = gate;
    const base = w.ensure('art/bases/medieval.json', { first: true });
    gate.hold(base, 1000);
    const turret = w.ensure('art/turrets/medieval/crossbow_nest.json');
    expect(await base).not.toBeNull();
    const withBase = textureMemory().cpu;
    const sheet = await turret;
    expect(sheet).not.toBeNull();
    // (the browser serves any fetch, and an image with a priority hint even a low one, ahead of a plain image element:
    // the battle screen's backdrop layers and portraits, asked for earlier, are plain image elements)
    expect(priorities).toEqual([
      '/ageborn/art/bases/medieval.png high',
      '/ageborn/art/bases/medieval.json high',
      'img /ageborn/art/turrets/medieval/crossbow_nest.png auto',
      '/ageborn/art/turrets/medieval/crossbow_nest.json low',
    ]);
    expect(bitmaps).toHaveLength(1);
    const source = sheet!.animations['body']![0]!.source;
    expect(source.label).toBe('/ageborn/art/turrets/medieval/crossbow_nest.png');
    expect(source.alphaMode).toBe('premultiply-alpha-on-upload');
    // its decoded image counts in the memory hook as a bitmap does
    expect(textureMemory().cpu - withBase).toBe(64 * 32 * 4);
  });

  it('the JSON and the PNG next to it at once, on the main thread, decoded by createImageBitmap; counted while kept, closed when let go of', async () => {
    const { log, bitmaps } = stubPage();
    const assets = vi.spyOn(Assets, 'load');
    const before = textureMemory().cpu;
    const w = new WorldAtlas((s) => `/ageborn/${s}`);
    const sheet = await w.ensure('art/bases/medieval.json');
    expect(sheet).not.toBeNull();
    // both requests go out before the JSON is read (a battle's set-up holds the page meanwhile on a slow phone)
    const at = (e: string): number => log.indexOf(e);
    expect(log.filter((e) => e.startsWith('fetch ')).sort()).toEqual(['fetch /ageborn/art/bases/medieval.json', 'fetch /ageborn/art/bases/medieval.png']);
    expect(at('fetch /ageborn/art/bases/medieval.png')).toBeLessThan(at('read /ageborn/art/bases/medieval.json'));
    expect(log.some((e) => e.startsWith('abort '))).toBe(false);
    expect(assets).not.toHaveBeenCalled();
    expect(sheet!.animations['body']).toHaveLength(2);
    expect(sheet!.luPerUnit).toBe(2);
    const source = sheet!.animations['body']![0]!.source;
    expect(source.label).toBe('/ageborn/art/bases/medieval.png');
    expect(source.alphaMode).toBe('premultiply-alpha-on-upload');
    // its decoded copy counts in the memory hook, as Pixi's cache counted it
    expect(textureMemory().cpu - before).toBe(64 * 32 * 4);
    // a battle letting go of a passed age's sheets: the copy is closed and the textures go
    expect(w.release(() => true)).toBe(1);
    expect(bitmaps[0]!.width).toBe(0);
    expect(source.destroyed).toBe(true);
    expect(textureMemory().cpu).toBe(before);
    // asked for again, it loads again
    await w.ensure('art/bases/medieval.json');
    expect(log.filter((e) => e.startsWith('fetch '))).toHaveLength(4);
  });

  it('a sheet whose image is named otherwise drops the early image and loads its own; a sheet that fails drops it too', async () => {
    const other = structuredClone(SHEET);
    other.meta.image = 'medieval_v2.png';
    // (the JSON read late: the early image is decoded before it is found unwanted, and closed)
    const { log, bitmaps } = stubPage(other, { jsonLateMs: 5 });
    const w = new WorldAtlas((s) => `/ageborn/${s}`);
    const sheet = await w.ensure('art/bases/medieval.json');
    expect(sheet!.animations['body']![0]!.source.label).toBe('/ageborn/art/bases/medieval_v2.png');
    expect(log).toContain('abort /ageborn/art/bases/medieval.png');
    expect(log).toContain('fetch /ageborn/art/bases/medieval_v2.png');
    await new Promise((r) => setTimeout(r, 0));
    expect(bitmaps).toHaveLength(2);
    const open = bitmaps.filter((b) => b.width > 0);
    expect(open).toHaveLength(1);
    expect(open[0]).toBe(sheet!.animations['body']![0]!.source.resource);
    vi.unstubAllGlobals();
    // the JSON fails: the early image is dropped, the sheet counts as failed (the stand-in draws), nothing throws
    vi.stubGlobal('document', {});
    const aborted: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: { signal?: AbortSignal }) => {
      init?.signal?.addEventListener('abort', () => aborted.push(url));
      return url.endsWith('.json') ? { ok: false, status: 404, statusText: 'Not Found' } : { ok: true, blob: async () => new Blob([]) };
    });
    vi.stubGlobal('createImageBitmap', async () => new FakeBitmap(8, 8));
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const w2 = new WorldAtlas((s) => `/ageborn/${s}`);
    expect(await w2.ensure('art/bases/gunpowder.json')).toBeNull();
    expect(aborted).toEqual(['/ageborn/art/bases/gunpowder.png']);
    expect(w2.isFailed('art/bases/gunpowder.json')).toBe(true);
  });

  it('a sheet image resolves next to its JSON, as Pixi resolves it', () => {
    expect(sheetImageUrl('/ageborn/art/bases/medieval.json', 'medieval.png')).toBe('/ageborn/art/bases/medieval.png');
    expect(sheetImageUrl('/ageborn/art/turrets/stone/a.hd.json?v=2', 'a.hd.png')).toBe('/ageborn/art/turrets/stone/a.hd.png');
    expect(sheetImageUrl('art/forts/x/y.json', '/abs/y.png')).toBe('/abs/y.png');
  });
});
