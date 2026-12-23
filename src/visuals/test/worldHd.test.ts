/**
 * The world HD tier (Track HD, owner approved 2026-12-08; `../worldHd.ts`).
 *
 * - The installed HD sheets: the generated size table matches them (after new or re-rendered world art, regenerate it:
 *   `UPDATE_WORLD_HD=1 npx vitest run src/visuals/test/worldHd.test.ts`), and each one is its 1x sheet's render at twice
 *   the density: the same frames, clips, anchors and meta, and `meta.hdOf` names the installed 1x PNG (a 1x sheet
 *   installed again without its HD sheet fails here).
 * - The release switch: on since the release (`WORLD_HD_LIVE`); switched off, no world HD sheet loads and the governor
 *   plans as before, and `?dev=1&worldhd=1` still turns it on for a page.
 * - Where it applies: dense screens outside Lite, not on a device that reports little memory; the provider turns it on
 *   accordingly, menu stages keep the 1x sheets, and the opening's load order stays as it was (the HD sheets load
 *   after the bases and the decks' unit sheets).
 * - The memory governor counts the world HD sheets held: what they take above their room comes out of the unit
 *   sheets' budget (`unitSheetBudget`).
 * - The world atlas's holds (`hdLink`): one load per HD sheet, after the gate; drawable once uploaded; the last hold to
 *   go releases it (the drop-back), or `WORLD_HD_LINGER_MS` later when it lingers (a base that goes in its opening age,
 *   for a Restart); passed ages' releases never take one from under a view or out of its linger.
 * - The views: a turret and a base draw their 1x sheet, then cross-fade to the HD sheet; Lite goes back to 1x; an
 *   evolve asks for the next age's HD sheet at its build-up and lets go of the passed age's once the shards are gone.
 */
import { ImageSource, Texture, TextureSource } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VisualDef } from '@/contracts/art';
import { PartBaker } from '../bake';
import type { AtlasData, AtlasOptions } from '../adapters/atlas';
import { AtlasBaseView, BASE_HD_FADE_MS } from '../adapters/world/atlasBaseView';
import { AtlasTurretView, HD_FADE_MS } from '../adapters/world/atlasTurretView';
import { BaseDressing, PROP_FADE_MS, type DecorationProps } from '../cosmetics/dressing';
import { WORLD_HD_LINGER_MS, WORLD_RETRY_MS, WorldAtlas, sheetSource, type WorldHdLink, type WorldLoader, type WorldSheet, type WorldUploader } from '../adapters/worldAtlas';
import { WORLD_BASE_MOUNTS_LU } from '../manifest.world';
import { planSheetDensities, plannedBytes, SHEET_RANK, UNIT_SHEET_BUDGET_BYTES, unitSheetBudget, unitSheetBudgetBytes, WEBKIT_UNIT_SHEET_BUDGET_BYTES, WEBKIT_WORLD_HD_ROOM_BYTES, WORLD_HD_ROOM_BYTES, type SheetWant } from '../sheetBudget';
import { createArtProvider } from '../provider';
import { memoryKind } from '../textureMemory';
import {
  deviceMemoryGb,
  isWebKitAgent,
  pageSearch,
  webKitBrowser,
  WORLD_HD_LIVE,
  WORLD_HD_MIN_DEVICE_GB,
  wantsWorldHd,
  worldHdBytes,
  worldHdEnabled,
  worldHdOverride,
  worldHdRoomBytes,
  worldHdSource,
} from '../worldHd';
import { WORLD_HD_PIXELS } from '../worldHdSheets.gen';

/** The test runs in Node; `src` has no Node types, so its Node calls are reached untyped. */
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const nodeMod = async <T>(name: string): Promise<T> => (await import(/* @vite-ignore */ ['node', name].join(':'))) as T;

interface SheetJson {
  frames: Record<string, { sourceSize: { w: number; h: number }; anchor?: { x: number; y: number } }>;
  animations?: Record<string, string[]>;
  meta: { image: string; scale: string | number; size: { w: number; h: number }; hdOf?: { png?: string }; ageborn: Record<string, unknown> & { pxPerLu: number; feetPx?: number[] } };
}

const JSONS = import.meta.glob<SheetJson>(['/public/art/bases/*.json', '/public/art/bases/skins/*.json', '/public/art/turrets/*/*.json', '/public/art/cosmetics/decorations/*.json'], { eager: true, import: 'default' });

/** The world sheets that take an HD sheet: bases, skins, turrets, decorations (not collapse kits or atlases). */
function isItem(path: string): boolean {
  const name = path.slice(path.lastIndexOf('/') + 1);
  return name.split('.').length === 2 && name !== 'thumbs.json';
}

/** `art/...` source of a `/public/art/...` path. */
const sourceOf = (path: string): string => path.replace(/^\/public\//, '');

function installedTable(): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const path of Object.keys(JSONS).sort()) {
    if (!isItem(path)) continue;
    const hd = JSONS[path.replace(/\.json$/, '.hd.json')];
    const x1 = JSONS[path];
    if (!hd || !x1) continue;
    out[sourceOf(path)] = [hd.meta.size.w * hd.meta.size.h, x1.meta.size.w * x1.meta.size.h];
  }
  return out;
}

describe('the installed world HD sheets', () => {
  it('the size table matches them (else regenerate it, see the header)', async () => {
    const want = installedTable();
    if (env['UPDATE_WORLD_HD'] === '1') {
      const fs = await nodeMod<{ writeFileSync(path: URL, data: string): void }>('fs');
      const rows = Object.entries(want).map(([k, v]) => `  '${k}': [${v.join(', ')}],`);
      fs.writeFileSync(
        new URL('../worldHdSheets.gen.ts', import.meta.url),
        [
          '// Generated by `UPDATE_WORLD_HD=1 npx vitest run src/visuals/test/worldHd.test.ts` from the `meta.size` of the',
          '// world HD sheets in public/art (bases, base skins, turrets, decorations). Do not edit by hand.',
          '',
          '/** Pixels (w x h) of each world sheet that has an HD sheet, by its 1x source: [HD sheet, 1x sheet]. */',
          'export const WORLD_HD_PIXELS: Readonly<Record<string, readonly [number, number]>> = {',
          ...rows,
          '};',
          '',
        ].join('\n'),
      );
    }
    expect(WORLD_HD_PIXELS).toEqual(want);
  });

  it('each one is its 1x sheet at twice the density, made from the installed 1x PNG', async () => {
    const fs = await nodeMod<{ readFileSync(path: URL): Uint8Array; existsSync(path: URL): boolean }>('fs');
    const crypto = await nodeMod<{ createHash(alg: string): { update(b: Uint8Array): { digest(enc: string): string } } }>('crypto');
    const root = new URL('../../../', import.meta.url);
    for (const source of Object.keys(WORLD_HD_PIXELS)) {
      const x1 = JSONS[`/public/${source}`]!;
      const hd = JSONS[`/public/${source.replace(/\.json$/, '.hd.json')}`]!;
      const dir = source.slice(0, source.lastIndexOf('/') + 1);
      expect(fs.existsSync(new URL(`public/${dir}${hd.meta.image}`, root)), source).toBe(true);
      // the contract
      expect(Object.keys(hd.frames).sort(), source).toEqual(Object.keys(x1.frames).sort());
      expect(hd.animations ?? null, source).toEqual(x1.animations ?? null);
      const { pxPerLu: hdPx, feetPx: hdFeet, ...hdMeta } = hd.meta.ageborn;
      const { pxPerLu: x1Px, feetPx: x1Feet, ...x1Meta } = x1.meta.ageborn;
      expect(hdMeta, source).toEqual(x1Meta);
      expect(hdPx, source).toBeCloseTo(2 * x1Px, 6);
      expect(hdFeet, source).toEqual((x1Feet ?? []).map((v) => 2 * v));
      expect(Number(hd.meta.scale), source).toBeCloseTo(2 * Number(x1.meta.scale), 9);
      for (const [name, f] of Object.entries(x1.frames)) {
        const h = hd.frames[name]!;
        expect([h.sourceSize.w, h.sourceSize.h], `${source} ${name}`).toEqual([2 * f.sourceSize.w, 2 * f.sourceSize.h]);
        expect(h.anchor, `${source} ${name}`).toEqual(f.anchor);
      }
      // made from the installed 1x sheet's render
      const png = fs.readFileSync(new URL(`public/${dir}${x1.meta.image}`, root));
      expect(hd.meta.hdOf?.png, `${source}: its HD sheet belongs to another 1x PNG (render_hd.py)`).toBe(crypto.createHash('md5').update(png).digest('hex'));
    }
  });

  it('names an HD sheet only for the world sheets that have one, and counts its bytes', () => {
    for (const [source, [hd]] of Object.entries(WORLD_HD_PIXELS)) {
      expect(worldHdSource(source)).toBe(source.replace(/\.json$/, '.hd.json'));
      expect(worldHdBytes(source)).toBe(hd * 4);
    }
    expect(worldHdSource('art/units/stone/bonker.json')).toBeNull();
    expect(worldHdSource('art/forts/stone/palisade.json')).toBeNull();
    expect(worldHdSource('art/bases/stone.collapse.json')).toBeNull();
    expect(worldHdBytes('art/units/stone/bonker.json')).toBe(0);
  });

  it('counts the HD sheets as their own kind in the memory hook', () => {
    expect(memoryKind('/ageborn/art/bases/stone.hd.png')).toBe('worldHd');
    expect(memoryKind('/ageborn/art/bases/skins/rose_keep.hd.png')).toBe('worldHd');
    expect(memoryKind('/ageborn/art/turrets/stone/rock_tosser.hd.png')).toBe('worldHd');
    expect(memoryKind('/ageborn/art/cosmetics/decorations/fern.hd.png')).toBe('worldHd');
    expect(memoryKind('/ageborn/art/bases/stone.png')).toBe('world');
    expect(memoryKind('/ageborn/art/forts/stone/palisade.hd.png')).toBe('world');
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('where the world HD tier applies (wantsWorldHd)', () => {
  it('rule 1: only on a dense screen (the unit sheets\' rule: more than 1.3 device px per lu)', () => {
    expect(wantsWorldHd({ hdScreen: true, quality: 'high' })).toBe(true);
    expect(wantsWorldHd({ hdScreen: false, quality: 'high' })).toBe(false);
  });

  it('rule 2: only outside Lite', () => {
    expect(wantsWorldHd({ hdScreen: true, quality: 'high' })).toBe(true);
    expect(wantsWorldHd({ hdScreen: true, quality: 'lite' })).toBe(false);
  });

  it('rule 3: not on a device that reports less than 4 GB (none reported: on)', () => {
    expect(WORLD_HD_MIN_DEVICE_GB).toBe(4);
    for (const gb of [0.5, 1, 2, 3.9]) expect(wantsWorldHd({ hdScreen: true, quality: 'high', deviceMemoryGb: gb })).toBe(false);
    for (const gb of [4, 8]) expect(wantsWorldHd({ hdScreen: true, quality: 'high', deviceMemoryGb: gb })).toBe(true);
    expect(wantsWorldHd({ hdScreen: true, quality: 'high', deviceMemoryGb: undefined })).toBe(true);
    // a bogus report does not switch it off
    expect(wantsWorldHd({ hdScreen: true, quality: 'high', deviceMemoryGb: 0 })).toBe(true);
  });

  it('reads the device memory where the browser reports it (Chromium), and nothing elsewhere', () => {
    vi.stubGlobal('navigator', { deviceMemory: 2 });
    expect(deviceMemoryGb()).toBe(2);
    vi.stubGlobal('navigator', {});
    expect(deviceMemoryGb()).toBeUndefined();
  });
});

describe('the release switch (WORLD_HD_LIVE) and the dev override', () => {
  const dense = { warn: () => {}, unitSheets: 'match' as const, dpr: 2, hdDpr: 2, worldPxPerLu: 1 };

  it('is released: on by default wherever its rules allow (REVIEW job 6 item 3)', () => {
    expect(WORLD_HD_LIVE).toBe(true);
    expect(worldHdEnabled('')).toBe(true);
    expect(createArtProvider(dense).atlas.world.hd).toBe(true);
    // its rules still apply (Lite: off)
    expect(createArtProvider({ ...dense, quality: 'lite' }).atlas.world.hd).toBe(false);
  });

  it('switched off (worldHd: false): no world HD hold, no HD decoration loader, and the governor plans with its whole budget', () => {
    const art = createArtProvider({ ...dense, worldHd: false });
    expect(art.atlas.world.hd).toBe(false);
    for (const source of Object.keys(WORLD_HD_PIXELS)) expect(art.atlas.world.hdFor(source)).toBeNull();
    expect(art.atlas.world.hdLink('art/bases/stone.json')).toBeNull();
    // the decorations' props have no HD sheets to ask for
    const props = (art as unknown as { decorationProps(): { hd?: unknown } }).decorationProps();
    expect(props.hd ?? null).toBeNull();
    expect(art.sheetPlan()).toMatchObject({ budgetBytes: UNIT_SHEET_BUDGET_BYTES, worldHd: { held: 0, bytes: 0, ready: 0 } });
    // the unit sheets' budget is the whole budget: nothing held comes off it
    expect((art as unknown as { unitBudget(): number }).unitBudget()).toBe(UNIT_SHEET_BUDGET_BYTES);
  });

  it('unreleased, ?dev=1&worldhd=1 turns it on for a page (both keys needed), read from the page\'s query', () => {
    expect(worldHdEnabled('', false)).toBe(false);
    expect(worldHdEnabled('?dev=1&worldhd=1', false)).toBe(true);
    expect(worldHdEnabled('?worldhd=1&dev=1&left=stone', false)).toBe(true);
    expect(worldHdEnabled('?worldhd=1', false)).toBe(false);
    expect(worldHdEnabled('?dev=1', false)).toBe(false);
    expect(worldHdEnabled('?dev=1&worldhd=0', false)).toBe(false);
    expect(worldHdOverride('?dev=1&worldhd=1')).toBe(true);
    expect(pageSearch()).toBe('');
    vi.stubGlobal('location', { search: '?dev=1&worldhd=1' });
    expect(pageSearch()).toBe('?dev=1&worldhd=1');
  });
});

describe('the provider and the world HD tier (switched on)', () => {
  const dense = { warn: () => {}, unitSheets: 'match' as const, dpr: 2, hdDpr: 2, worldPxPerLu: 1, worldHd: true };

  it('turns the tier on for a dense screen outside Lite with memory to spare, and off for each rule it breaks', () => {
    expect(createArtProvider(dense).atlas.world.hd).toBe(true);
    // rule 1: a screen that draws the 1x sheets at their size (1 device px per lu)
    expect(createArtProvider({ ...dense, dpr: 1, hdDpr: 1 }).atlas.world.hd).toBe(false);
    // rule 2: Lite
    expect(createArtProvider({ ...dense, quality: 'lite' }).atlas.world.hd).toBe(false);
    // rule 3: a device that reports 2 GB
    vi.stubGlobal('navigator', { deviceMemory: 2 });
    expect(createArtProvider(dense).atlas.world.hd).toBe(false);
  });

  it('keeps a menu stage on the 1x sheets while its lease lives', () => {
    const art = createArtProvider(dense);
    const lease = art.showcaseLease({ visuals: [{ visualId: 'turret.rock_tosser' }] });
    expect(art.atlas.world.stageLive).toBe(true);
    expect(art.atlas.world.hdFor('art/turrets/stone/rock_tosser.json')).toBeNull();
    lease.release();
    lease.release();
    expect(art.atlas.world.stageLive).toBe(false);
    expect(art.atlas.world.hdFor('art/turrets/stone/rock_tosser.json')).not.toBeNull();
  });

  it("offers the decorations' HD sheets beside their 1x sheets (a dressing asks for them only outside Lite)", async () => {
    const art = createArtProvider(dense);
    const asked: string[] = [];
    (art.atlas.world as unknown as { load: WorldLoader }).load = async (url) => (asked.push(url.slice(url.indexOf('art/'))), sheetOf({ body: 1 }, { label: url }));
    const props = (art as unknown as { decorationProps(): { ensure(id: string): Promise<unknown>; hd: { ensure(id: string): Promise<unknown> } } }).decorationProps();
    await props.ensure('fire_bowl');
    await props.hd.ensure('fire_bowl');
    expect(asked).toEqual(['art/cosmetics/decorations/fire_bowl.json', 'art/cosmetics/decorations/fire_bowl.hd.json']);
  });

  it('gives the world HD sheets their room, none on WebKit', () => {
    expect(createArtProvider(dense).worldHdRoom).toBe(WORLD_HD_ROOM_BYTES);
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1' });
    expect(createArtProvider(dense).worldHdRoom).toBe(0);
  });

  it("plans the unit sheets within a lower budget on WebKit (CI-FIX: CI's WebKit lost its page in long DPR-2 wars)", () => {
    expect(unitSheetBudgetBytes(false)).toBe(UNIT_SHEET_BUDGET_BYTES);
    expect(unitSheetBudgetBytes(true)).toBe(WEBKIT_UNIT_SHEET_BUDGET_BYTES);
    expect(WEBKIT_UNIT_SHEET_BUDGET_BYTES).toBeLessThan(UNIT_SHEET_BUDGET_BYTES);
    // Chromium (its agent names AppleWebKit too) keeps the whole budget
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
    expect(createArtProvider(dense).sheetPlan().budgetBytes).toBe(UNIT_SHEET_BUDGET_BYTES);
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1' });
    const art = createArtProvider(dense);
    expect(art.sheetPlan().budgetBytes).toBe(WEBKIT_UNIT_SHEET_BUDGET_BYTES);
    expect((art as unknown as { unitBudget(): number }).unitBudget()).toBe(WEBKIT_UNIT_SHEET_BUDGET_BYTES);
  });

  it("has no HD loader for the decorations' props while a menu stage lives (the Customize diorama: 1x props)", () => {
    const art = createArtProvider(dense);
    const props = (art as unknown as { decorationProps(): { hd?: unknown } }).decorationProps();
    expect(props.hd).not.toBeNull();
    const lease = art.showcaseLease({ visuals: [{ visualId: 'base.stone' }] });
    expect(props.hd).toBeNull();
    lease.release();
    expect(props.hd).not.toBeNull();
  });

  it('reports the world HD sheets held in its plan, counted from the moment a view asks', () => {
    const art = createArtProvider(dense);
    expect(art.sheetPlan().worldHd).toEqual({ held: 0, bytes: 0, ready: 0 });
    const link = art.atlas.world.hdLink('art/bases/stone.json')!;
    expect(art.sheetPlan().worldHd).toMatchObject({ held: 1, bytes: worldHdBytes('art/bases/stone.json') });
    link.release();
    expect(art.sheetPlan().worldHd).toMatchObject({ held: 0, bytes: 0 });
  });
});

describe("the world HD tier leaves the opening's load order as it was (the provider)", () => {
  /** A stand-in ImageBitmap (Node has none). */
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
  const worldSheet = (): WorldSheet => {
    const source = new ImageSource({ resource: new FakeBitmap(64, 64) as unknown as ImageBitmap });
    return { animations: { body: [new Texture({ source })] }, luPerUnit: 1, meta: { heightLu: 50, pxPerLu: 1, clips: {} } };
  };
  const unitData = (): AtlasData => {
    const t = (): Texture[] => [new Texture(), new Texture()];
    return { luPerUnit: 1, animations: { idle: t(), walk: t(), attack: t() }, clips: { idle: { durationsMs: [100, 100], loop: true }, walk: { durationsMs: [100, 100], loop: true }, attack: { durationsMs: [100, 100], impactAt: 0.5 } } };
  };
  const settle = async (n = 40): Promise<void> => {
    for (let i = 0; i < n; i++) await Promise.resolve();
  };

  it('the bases first, then the decks, turrets, forts and the next age; the HD sheets only once the unit sheets are in', async () => {
    const art = createArtProvider({ warn: () => {}, unitSheets: 'match', dpr: 2, hdDpr: 2, worldPxPerLu: 1, worldHd: true });
    expect(art.atlas.world.hd).toBe(true);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const order: string[] = [];
    const at = (url: string): string => url.slice(url.indexOf('art/'));
    let landBase: () => void = () => undefined;
    const baseIn = new Promise<void>((r) => (landBase = r));
    let landUnits: () => void = () => undefined;
    const unitsIn = new Promise<void>((r) => (landUnits = r));
    (art.atlas.world as unknown as { load: WorldLoader }).load = (url) => {
      order.push(`world ${at(url)}`);
      return url.endsWith('art/bases/medieval.json') ? baseIn.then(worldSheet) : Promise.resolve(worldSheet());
    };
    (art.forts as unknown as { load: WorldLoader }).load = (url) => (order.push(`fort ${at(url)}`), Promise.resolve(worldSheet()));
    (art.atlas as unknown as { o: AtlasOptions }).o.load = async (url) => {
      order.push(`unit ${at(url)}`);
      await unitsIn;
      return unitData();
    };
    vi.stubGlobal('fetch', async (url: string) => {
      order.push(`fetch ${at(url)}`);
      throw new Error('404 (tests)');
    });
    // the battle view's opening, in its order (`BattleView`'s constructor), as in openingBases.test.ts
    art.beginMatch({ sides: [{ age: 'medieval' }, { age: 'medieval' }], arena: 'tar_pits' });
    const base = art.baseSheetReady('medieval');
    void art.holdArt().set([{ visualId: 'unit.footman' }, { visualId: 'unit.longbowman' }, { visualId: 'fort.longbow_tower' }]);
    void art.preloadMatch({ ages: ['medieval', 'gunpowder'], turrets: [{ visualId: 'turret.crossbow_nest' }, { visualId: 'turret.swivel_gun' }] });
    void art.damageBundleReady('medieval');
    // a view asks for an HD sheet during the opening (a turret already standing, a base made again)
    const early = art.atlas.world.hdFor('art/turrets/medieval/crossbow_nest.json')!();
    await settle();
    // as before the tier: only the opening base is on its way
    expect(order).toEqual(['world art/bases/medieval.json']);
    landBase();
    await base;
    await settle();
    // the base's view takes its hold with its first frame
    const baseHold = art.atlas.world.hdFor('art/bases/medieval.json')!();
    await settle();
    // the rest of the opening goes as it went (a dense screen: the units' and forts' HD copies, as before the tier), and
    // no world HD sheet while the decks' unit sheets are on their way
    expect(order[0]).toBe('world art/bases/medieval.json');
    expect(order).toEqual(
      expect.arrayContaining([
        'unit art/units/medieval/footman.hd.json',
        'unit art/units/medieval/longbowman.hd.json',
        'fort art/forts/medieval/longbow_tower.hd.json',
        'world art/turrets/medieval/crossbow_nest.json',
        'world art/turrets/gunpowder/swivel_gun.json',
        'world art/bases/gunpowder.json',
      ]),
    );
    expect(order.filter((u) => u.includes('.hd.json') && u.startsWith('world '))).toEqual([]);
    landUnits();
    await settle(80);
    const hd = order.filter((u) => u.startsWith('world ') && u.includes('.hd.json'));
    expect(hd.sort()).toEqual(['world art/bases/medieval.hd.json', 'world art/turrets/medieval/crossbow_nest.hd.json']);
    const lastUnit = Math.max(...order.map((u, i) => (u.startsWith('unit ') ? i : -1)));
    expect(order.findIndex((u) => u.startsWith('world ') && u.includes('.hd.json'))).toBeGreaterThan(lastUnit);
    early?.release();
    baseHold?.release();
  });
});

describe('the memory governor counts the world HD sheets', () => {
  const MB = 1_000_000;
  const want = (source: string, rank: number, hd: number): SheetWant => ({ source, rank, hdBytes: hd * MB, sdBytes: (hd / 4) * MB });

  it('keeps the unit sheets their budget while the world HD sheets fit their room, and takes what they hold above it', () => {
    expect(unitSheetBudget(UNIT_SHEET_BUDGET_BYTES, 0)).toBe(UNIT_SHEET_BUDGET_BYTES);
    expect(unitSheetBudget(UNIT_SHEET_BUDGET_BYTES, WORLD_HD_ROOM_BYTES)).toBe(UNIT_SHEET_BUDGET_BYTES);
    expect(unitSheetBudget(UNIT_SHEET_BUDGET_BYTES, WORLD_HD_ROOM_BYTES + 12 * MB)).toBe(UNIT_SHEET_BUDGET_BYTES - 12 * MB);
    expect(unitSheetBudget(10 * MB, 10_000 * MB)).toBe(0);
  });

  it('plans the unit sheets and the world HD sheets within one total', () => {
    const wants = [want('field', SHEET_RANK.field, 120), want('queue', SHEET_RANK.soon, 100), want('deck', SHEET_RANK.deck, 90)];
    const budget = 320 * MB;
    // a typical war: the world HD sheets fit their room, the units keep every HD copy
    const typical = planSheetDensities(wants, unitSheetBudget(budget, 40 * MB));
    expect(Object.fromEntries(typical)).toEqual({ field: 'hd', queue: 'hd', deck: 'hd' });
    // eight big turrets and both next bases at an evolve: 30 MB above the room, and the deck's copy steps down
    const heavy = 30 * MB + WORLD_HD_ROOM_BYTES;
    const plan = planSheetDensities(wants, unitSheetBudget(budget, heavy));
    expect(Object.fromEntries(plan)).toEqual({ field: 'hd', queue: 'hd', deck: 'sd' });
    expect(plannedBytes(wants, plan) + heavy).toBeLessThanOrEqual(budget + WORLD_HD_ROOM_BYTES);
  });

  it('on WebKit the world HD sheets get no room: their bytes come out of the unit budget, the deck copy steps down first', () => {
    expect(WEBKIT_WORLD_HD_ROOM_BYTES).toBe(0);
    expect(worldHdRoomBytes(true)).toBe(0);
    expect(worldHdRoomBytes(false)).toBe(WORLD_HD_ROOM_BYTES);
    expect(unitSheetBudget(UNIT_SHEET_BUDGET_BYTES, 30 * MB, 0)).toBe(UNIT_SHEET_BUDGET_BYTES - 30 * MB);
    const wants = [want('field', SHEET_RANK.field, 120), want('queue', SHEET_RANK.soon, 100), want('deck', SHEET_RANK.deck, 90)];
    const world = 30 * MB;
    const plan = planSheetDensities(wants, unitSheetBudget(320 * MB, world, worldHdRoomBytes(true)));
    expect(Object.fromEntries(plan)).toEqual({ field: 'hd', queue: 'hd', deck: 'sd' });
    // the war's planned total stays inside the unit sheets' budget, as before the tier
    expect(plannedBytes(wants, plan) + world).toBeLessThanOrEqual(320 * MB);
  });

  it('tells WebKit by the user agent: Safari, every iOS browser and Playwright\'s WebKit, not Chromium or Firefox', () => {
    const webkit = [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
    ];
    const other = [
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0',
      '',
    ];
    for (const ua of webkit) expect(isWebKitAgent(ua)).toBe(true);
    for (const ua of other) expect(isWebKitAgent(ua)).toBe(false);
    vi.stubGlobal('navigator', { userAgent: webkit[1] });
    expect(webKitBrowser()).toBe(true);
    vi.stubGlobal('navigator', { userAgent: other[0] });
    expect(webKitBrowser()).toBe(false);
  });

  it("the room holds a war's typical world HD: both sides' two biggest bases and six turrets of the median size", () => {
    const bytes = (prefix: string): number[] =>
      Object.entries(WORLD_HD_PIXELS)
        .filter(([s]) => s.startsWith(prefix))
        .map(([, p]) => p[0] * 4)
        .sort((a, b) => b - a);
    const bases = bytes('art/bases/');
    const turrets = bytes('art/turrets/');
    if (bases.length < 2 || turrets.length === 0) return; // (no HD sheets installed)
    const median = turrets[Math.floor(turrets.length / 2)]!;
    expect(bases[0]! + bases[1]! + 6 * median).toBeLessThanOrEqual(WORLD_HD_ROOM_BYTES);
  });
});

// ---------------------------------------------------------------------------------------------
// The world atlas's HD holds

/** A sheet whose frames all sit on one texture source of its own (so an uploader can tell them apart). */
function sheetOf(clips: Record<string, number>, o: { label: string; meta?: Partial<WorldSheet['meta']>; dispose?: () => void }): WorldSheet {
  const source = new TextureSource({ width: 8, height: 8, label: o.label });
  const animations: Record<string, Texture[]> = {};
  for (const [clip, n] of Object.entries(clips)) animations[clip] = Array.from({ length: n }, () => new Texture({ source }));
  return { animations, luPerUnit: 1, meta: { heightLu: 60, pxPerLu: 1, clips: {}, ...(o.meta ?? {}) }, ...(o.dispose ? { dispose: o.dispose } : {}) };
}

/** A fake uploader: queues sources until `flushAll`. */
function fakeUploader(): WorldUploader & { queued: Set<TextureSource>; forgotten: TextureSource[]; flushAll(): void } {
  const queued = new Set<TextureSource>();
  const forgotten: TextureSource[] = [];
  return {
    queued,
    forgotten,
    add: (s) => void queued.add(s),
    isQueued: (s) => queued.has(s),
    forget: (s) => {
      queued.delete(s);
      forgotten.push(s);
    },
    flushAll: () => queued.clear(),
  };
}

/** Lets every promise chain in flight settle (whatever its depth: the load gate, `ensure`, the landing). */
const flush = async (): Promise<void> => {
  for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0));
};

const BASE = 'art/bases/stone.json';
const BASE_HD = 'art/bases/stone.hd.json';

describe('WorldAtlas HD holds', () => {
  const atlas = (o: { fail?: boolean; gate?: () => Promise<void> } = {}) => {
    const loads: string[] = [];
    const disposed: string[] = [];
    const now = { t: 0 };
    const w = new WorldAtlas(
      (s) => s,
      async (url) => {
        loads.push(url);
        if (o.fail) throw new Error('dropped');
        return sheetOf({ body: 4 }, { label: url, dispose: () => disposed.push(url) });
      },
      null,
      () => now.t,
    );
    w.hd = true;
    if (o.gate) w.hdGate = o.gate;
    const up = fakeUploader();
    w.uploader = up;
    return { w, loads, disposed, up, now };
  };

  it('is null when the tier is off, the sheet has no HD sheet, or a menu stage is live', () => {
    const { w } = atlas();
    expect(w.hdLink('art/units/stone/bonker.json')).toBeNull();
    // a menu stage (its own WebGL context) draws the 1x sheets
    const close = w.openStage();
    expect(w.stageLive).toBe(true);
    expect(w.hdLink(BASE)).toBeNull();
    close();
    close();
    expect(w.stageLive).toBe(false);
    if (worldHdSource(BASE)) expect(w.hdLink(BASE)).not.toBeNull();
    w.hd = false;
    expect(w.hdLink(BASE)).toBeNull();
  });

  it('loads one HD sheet for every hold, after the gate, drawable once uploaded; the last hold to go releases it', async () => {
    let open: () => void = () => undefined;
    const gate = new Promise<void>((r) => (open = r));
    const { w, loads, disposed, up } = atlas({ gate: () => gate });
    const a = w.hdLink(BASE)!;
    const b = w.hdLink(BASE)!;
    expect(a.source).toBe(BASE_HD);
    expect(w.hdStats()).toMatchObject({ held: 1, bytes: worldHdBytes(BASE), ready: 0 });
    await flush();
    // the gate holds it back (the unit sheets on their way)
    expect(loads).toEqual([]);
    open();
    await flush();
    expect(loads).toEqual([BASE_HD]);
    // loaded, not yet on the GPU: the views keep their 1x sheet
    expect(a.sheet()).toBeUndefined();
    expect(up.queued.size).toBe(1);
    up.flushAll();
    expect(a.sheet()).toBe(b.sheet());
    expect(a.sheet()).toBeDefined();
    expect(w.hdStats().ready).toBe(1);
    a.release();
    a.release();
    expect(disposed).toEqual([]);
    expect(b.sheet()).toBeDefined();
    b.release();
    expect(disposed).toEqual([BASE_HD]);
    expect(w.get(BASE_HD)).toBeUndefined();
    expect(w.hdStats()).toMatchObject({ held: 0, bytes: 0 });
  });

  it('lets go of an HD sheet a view released (Lite), and loads it again for a new hold (High again)', async () => {
    const { w, loads, disposed, up } = atlas();
    const a = w.hdLink(BASE)!;
    await flush();
    up.flushAll();
    expect(a.sheet()).toBeDefined();
    a.release();
    expect(a.sheet()).toBeUndefined();
    expect(disposed).toEqual([BASE_HD]);
    expect(up.forgotten).toHaveLength(1);
    const b = w.hdLink(BASE)!;
    await flush();
    up.flushAll();
    expect(b.sheet()).toBeDefined();
    expect(loads).toEqual([BASE_HD, BASE_HD]);
    b.release();
  });

  it('keeps an HD sheet WORLD_HD_LINGER_MS after a lingering last hold: a Restart takes it back without a second load', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const { w, loads, disposed, up } = atlas();
      expect(w.hdLingerMs).toBe(WORLD_HD_LINGER_MS);
      const a = w.hdLink(BASE)!;
      await vi.advanceTimersByTimeAsync(0);
      up.flushAll();
      expect(a.sheet()).toBeDefined();
      // a Restart: the old base view goes (lingering), the new one holds the same sheet a moment later
      a.release(true);
      expect(disposed).toEqual([]);
      expect(w.hdStats()).toMatchObject({ held: 0, bytes: worldHdBytes(BASE) });
      // the battle's release of passed ages leaves a lingering sheet alone
      expect(w.release((s) => s === BASE_HD)).toBe(0);
      await vi.advanceTimersByTimeAsync(500);
      const b = w.hdLink(BASE)!;
      await vi.advanceTimersByTimeAsync(0);
      expect(b.sheet()).toBeDefined();
      expect(loads).toEqual([BASE_HD]);
      await vi.advanceTimersByTimeAsync(WORLD_HD_LINGER_MS * 2);
      expect(disposed).toEqual([]);
      // its last hold goes for good, lingering: the texture goes once the linger has passed
      b.release(true);
      await vi.advanceTimersByTimeAsync(WORLD_HD_LINGER_MS - 1);
      expect(disposed).toEqual([]);
      await vi.advanceTimersByTimeAsync(1);
      expect(disposed).toEqual([BASE_HD]);
      expect(w.hdStats()).toMatchObject({ held: 0, bytes: 0 });
      // any other last hold (a passed age's base, a turret, a drop to Lite) lets it go at once
      const c = w.hdLink(BASE)!;
      await vi.advanceTimersByTimeAsync(0);
      up.flushAll();
      expect(c.sheet()).toBeDefined();
      c.release();
      expect(disposed).toEqual([BASE_HD, BASE_HD]);
      expect(w.hdStats()).toMatchObject({ held: 0, bytes: 0 });
      // and a lingering release that is not the last hold changes nothing for the others
      const d = w.hdLink(BASE)!;
      const e = w.hdLink(BASE)!;
      await vi.advanceTimersByTimeAsync(0);
      up.flushAll();
      d.release(true);
      expect(e.sheet()).toBeDefined();
      e.release();
      expect(disposed).toEqual([BASE_HD, BASE_HD, BASE_HD]);
      expect(loads).toEqual([BASE_HD, BASE_HD, BASE_HD]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('hdFor: a way to the hold only where the tier is on, the sheet has an HD sheet and no menu stage is live', async () => {
    const { w, loads } = atlas();
    expect(w.hdFor('art/units/stone/bonker.json')).toBeNull();
    const close = w.openStage();
    expect(w.hdFor(BASE)).toBeNull();
    close();
    const take = w.hdFor(BASE);
    expect(take).not.toBeNull();
    // nothing is held or loaded until the view calls it
    await flush();
    expect(w.hdStats().held).toBe(0);
    expect(loads).toEqual([]);
    const link = take!()!;
    expect(w.hdStats().held).toBe(1);
    link.release();
    w.hd = false;
    expect(w.hdFor(BASE)).toBeNull();
  });

  it('disposes of an HD sheet that lands after its last hold went', async () => {
    let open: () => void = () => undefined;
    const gate = new Promise<void>((r) => (open = r));
    const { w, loads, disposed } = atlas({ gate: () => gate });
    const a = w.hdLink(BASE)!;
    open();
    await Promise.resolve();
    a.release();
    await flush();
    // (released before the gate let it go: never loaded; or loaded and disposed at once)
    expect(loads.length === 0 || disposed.includes(BASE_HD)).toBe(true);
    expect(w.get(BASE_HD)).toBeUndefined();
  });

  it("a battle's release of passed ages never takes an HD sheet from under a view", async () => {
    const { w, up } = atlas();
    const t = 'art/turrets/stone/rock_tosser.json';
    const link = w.hdLink(t);
    if (!link) return; // (no HD sheet installed for it: nothing to hold)
    await flush();
    up.flushAll();
    expect(w.release((s) => /art\/turrets\//.test(s))).toBe(0);
    expect(link.sheet()).toBeDefined();
    link.release();
  });

  it('asks for a failed HD sheet again once its retry window has passed', async () => {
    const { w, loads, now } = atlas({ fail: true });
    const a = w.hdLink(BASE)!;
    await flush();
    expect(loads).toEqual([BASE_HD]);
    expect(a.sheet()).toBeUndefined();
    await flush();
    expect(loads).toHaveLength(1);
    now.t = WORLD_RETRY_MS + 1;
    a.sheet();
    await flush();
    expect(loads).toHaveLength(2);
    a.release();
  });
});

// ---------------------------------------------------------------------------------------------
// The views

const baker = (): PartBaker => new PartBaker({ pxPerLu: 1, canvasFactory: () => null });

const turretDef: VisualDef = {
  kind: 'atlas',
  source: 'art/turrets/stone/rock_tosser.json',
  anchors: { feet: { x: 0, y: 0 }, head: { x: 0, y: -60 }, muzzle: { x: 20, y: -30 }, hitCenter: { x: 0, y: -30 } },
  heightLu: 60,
  team: { kind: 'mask', maskTextures: ['_team'] },
  clips: {},
  events: { attack: { impactAt: 0.1 } },
};

const TURRET_CLIPS = { mount: 1, mount_team: 1, idle: 4, idle_team: 4, fire: 5, fire_team: 5, build: 4, build_team: 4, destroyed: 3, destroyed_team: 3 };
const turretMeta = { heightLu: 60, pxPerLu: 1, pivotLu: [0, 30] as [number, number], aimLimits: [-55, 40] as [number, number], clips: {} };

/** A link the test drives: `ready` is the HD sheet `sheet()` hands over while held; `released` counts releases. */
function fakeLink(source: string): WorldHdLink & { ready: WorldSheet | undefined; released: number; held: boolean; lingered: boolean } {
  const l = {
    source,
    ready: undefined as WorldSheet | undefined,
    released: 0,
    held: true,
    /** Whether the release asked the sheet to linger (`release(true)`). */
    lingered: false,
    sheet: () => (l.held ? l.ready : undefined),
    release: (linger?: boolean) => {
      if (l.held) {
        l.released++;
        l.lingered = linger === true;
      }
      l.held = false;
    },
  };
  return l;
}

/** A turret's way to its hold (`WorldAtlas.hdFor`): each call takes a new hold; `holds` lists them; `ready` for all. */
function fakeHold(source: string): { take: () => WorldHdLink; holds: ReturnType<typeof fakeLink>[]; ready(s: WorldSheet): void } {
  const holds: ReturnType<typeof fakeLink>[] = [];
  let ready: WorldSheet | undefined;
  return {
    holds,
    take: () => {
      const l = fakeLink(source);
      l.ready = ready;
      holds.push(l);
      return l;
    },
    ready: (s) => {
      ready = s;
      for (const l of holds) l.ready = s;
    },
  };
}

/** The textures a turret's head draws now (base frame), and whether a cross-fade ghost is up. */
function turretState(v: AtlasTurretView): { head: Texture; ghosts: number } {
  const head = (v as unknown as { head: { base: { texture: Texture }; ghost: unknown } }).head;
  const pairs = ['mount', 'head', 'whole'].map((k) => (v as unknown as Record<string, { ghost: unknown }>)[k]!);
  return { head: head.base.texture, ghosts: pairs.filter((p) => p.ghost).length };
}

describe('AtlasTurretView on the world HD tier', () => {
  it('draws its 1x sheet until the HD sheet can be drawn, then cross-fades to it', () => {
    const x1 = sheetOf(TURRET_CLIPS, { label: 'x1', meta: turretMeta });
    const hd = sheetOf(TURRET_CLIPS, { label: 'hd', meta: turretMeta });
    const h = fakeHold('art/turrets/stone/rock_tosser.hd.json');
    const v = new AtlasTurretView({ def: turretDef, sheet: x1, decor: baker(), side: 0, teamColor: 0x2f7df6, seed: 1, hd: h.take });
    // no hold until its first frame
    expect(h.holds).toHaveLength(0);
    v.update(16);
    expect(h.holds).toHaveLength(1);
    const link = h.holds[0]!;
    expect(v.drawnSheet).toBe(x1);
    expect(x1.animations['idle']).toContain(turretState(v).head);
    h.ready(hd);
    v.update(16);
    expect(v.drawnSheet).toBe(hd);
    expect(hd.animations['idle']).toContain(turretState(v).head);
    // on screen: the 1x frames fade out over the HD ones, then go
    expect(turretState(v).ghosts).toBe(3);
    for (let t = 0; t < HD_FADE_MS + 50; t += 16) v.update(16);
    expect(turretState(v).ghosts).toBe(0);
    expect(v.drawnSheet).toBe(hd);
    v.destroy();
    expect(link.released).toBe(1);
    // a turret's sheet never lingers (a Restart's battle opens with no turret)
    expect(link.lingered).toBe(false);
  });

  it('takes the HD sheet at once in the air of its build drop; a drop to Lite goes back to 1x at once and lets go', () => {
    const x1 = sheetOf(TURRET_CLIPS, { label: 'x1', meta: turretMeta });
    const hd = sheetOf(TURRET_CLIPS, { label: 'hd', meta: turretMeta });
    const h = fakeHold('art/turrets/stone/rock_tosser.hd.json');
    const v = new AtlasTurretView({ def: turretDef, sheet: x1, decor: baker(), side: 0, teamColor: 0x2f7df6, seed: 1, hd: h.take });
    v.play('build');
    v.update(16);
    h.ready(hd);
    v.update(16);
    expect(v.drawnSheet).toBe(hd);
    expect(turretState(v).ghosts).toBe(0);
    // Graphics Auto drops to Lite mid-battle: the 1x sheet at once, the hold let go of, no new hold while Lite lasts
    v.setMotion({ reduce: false, lite: true });
    expect(v.drawnSheet).toBe(x1);
    expect(h.holds[0]!.released).toBe(1);
    for (let t = 0; t < 2000; t += 16) v.update(16);
    expect(v.drawnSheet).toBe(x1);
    expect(h.holds).toHaveLength(1);
    // High again (a Graphics setting change): a new hold
    v.setMotion({ reduce: false, lite: false });
    v.update(16);
    expect(h.holds).toHaveLength(2);
    v.destroy();
    expect(h.holds[1]!.released).toBe(1);
  });

  it('in a battle that starts at Lite never takes a hold', () => {
    const x1 = sheetOf(TURRET_CLIPS, { label: 'x1', meta: turretMeta });
    const h = fakeHold('art/turrets/stone/rock_tosser.hd.json');
    const v = new AtlasTurretView({ def: turretDef, sheet: x1, decor: baker(), side: 0, teamColor: 0x2f7df6, seed: 1, hd: h.take });
    // the battle view sets the motion right after it makes the view (`withMotion`), before its first frame
    v.setMotion({ reduce: false, lite: true });
    for (let t = 0; t < 3000; t += 16) v.update(16);
    expect(h.holds).toHaveLength(0);
    expect(v.drawnSheet).toBe(x1);
    v.destroy();
  });

  it('starts on the HD sheet when it is in already (its first frame: no cross-fade)', () => {
    const x1 = sheetOf(TURRET_CLIPS, { label: 'x1', meta: turretMeta });
    const hd = sheetOf(TURRET_CLIPS, { label: 'hd', meta: turretMeta });
    const h = fakeHold('art/turrets/stone/rock_tosser.hd.json');
    h.ready(hd);
    const v = new AtlasTurretView({ def: turretDef, sheet: x1, decor: baker(), side: 0, teamColor: 0x2f7df6, seed: 1, hd: h.take });
    v.update(16);
    expect(v.drawnSheet).toBe(hd);
    expect(turretState(v).ghosts).toBe(0);
    v.destroy();
  });
});

describe('AtlasBaseView on the world HD tier', () => {
  const BASE_CLIPS = { body: 4, body_team: 4, treasury: 3, treasury_team: 3 };
  const baseMeta = { heightLu: 300, widthLu: 180, pxPerLu: 1, mountsLu: WORLD_BASE_MOUNTS_LU.map(([x, y]) => [x, y] as [number, number]), clips: {} };
  const def: VisualDef = { ...turretDef, source: BASE, heightLu: 300 };

  /** Two ages' 1x sheets in a world atlas, and a fake HD link per source the view asks for. */
  function setup() {
    const sheets = {
      stone: sheetOf(BASE_CLIPS, { label: 'stone', meta: baseMeta }),
      bronze: sheetOf(BASE_CLIPS, { label: 'bronze', meta: baseMeta }),
      stoneHd: sheetOf(BASE_CLIPS, { label: 'stone.hd', meta: baseMeta }),
      bronzeHd: sheetOf(BASE_CLIPS, { label: 'bronze.hd', meta: baseMeta }),
    };
    const world = new WorldAtlas(() => '', async () => sheets.stone);
    world.register(BASE, sheets.stone);
    world.register('art/bases/bronze.json', sheets.bronze);
    const links = new Map<string, ReturnType<typeof fakeLink>[]>();
    const readyFor = new Map<string, WorldSheet>();
    const hdLink = vi.fn((source: string) => {
      const l = fakeLink(source.replace(/\.json$/, '.hd.json'));
      l.ready = readyFor.get(source);
      links.set(source, [...(links.get(source) ?? []), l]);
      return l;
    });
    /** The HD sheet of `source` can be drawn now (for its holds, taken or to come). */
    const ready = (source: string, sheet: WorldSheet): void => {
      readyFor.set(source, sheet);
      for (const l of links.get(source) ?? []) l.ready = sheet;
    };
    const v = new AtlasBaseView({ age: 'stone', side: 0, teamColor: 0x2f7df6, decor: baker(), seed: 3, world, sourceFor: (age) => `art/bases/${age}.json`, def, hdLink });
    return { v, sheets, links, hdLink, ready };
  }
  const body = (v: AtlasBaseView): Texture => (v as unknown as { bodyPair: { base: { texture: Texture } } }).bodyPair.base.texture;
  const ghosts = (v: AtlasBaseView): number => (v as unknown as { pairs(): { ghost?: unknown }[] }).pairs().filter((p) => p.ghost).length;

  it('draws its 1x base, then cross-fades to the HD sheet once it can be drawn', () => {
    const { v, sheets, links, hdLink, ready } = setup();
    // no hold until its first frame (or motion) outside Lite
    expect(hdLink).not.toHaveBeenCalled();
    v.update(16);
    expect(hdLink).toHaveBeenCalledTimes(1);
    expect(v.drawnSheet).toBe(sheets.stone);
    expect(sheets.stone.animations['body']).toContain(body(v));
    ready(BASE, sheets.stoneHd);
    v.update(16);
    expect(v.drawnSheet).toBe(sheets.stoneHd);
    expect(sheets.stoneHd.animations['body']).toContain(body(v));
    expect(ghosts(v)).toBeGreaterThan(0);
    for (let t = 0; t < BASE_HD_FADE_MS + 50; t += 16) v.update(16);
    expect(ghosts(v)).toBe(0);
    v.destroy();
    expect(links.get(BASE)![0]!.released).toBe(1);
    // the battle ended before this side left its opening age: the sheet lingers for a Restart's new base
    expect(links.get(BASE)![0]!.lingered).toBe(true);
  });

  it("asks for the next age's HD sheet at the build-up, assembles in it, and lets go of the passed age's (the drop-back)", () => {
    const { v, sheets, links, ready } = setup();
    ready(BASE, sheets.stoneHd);
    v.update(16);
    for (let t = 0; t < BASE_HD_FADE_MS + 50; t += 16) v.update(16);
    expect(v.drawnSheet).toBe(sheets.stoneHd);
    v.ascend(1000);
    const next = links.get('art/bases/bronze.json')?.[0];
    expect(next).toBeDefined();
    next!.ready = sheets.bronzeHd;
    for (let t = 0; t < 1000; t += 50) v.update(50);
    v.morphTo('bronze', 1800);
    v.update(16);
    // the new body is the next age's HD sheet; the passed age's HD hold stays while its shards fly
    expect(v.drawnSheet).toBe(sheets.bronzeHd);
    expect(links.get(BASE)![0]!.released).toBe(0);
    for (let t = 0; t < 4000; t += 50) v.update(50);
    expect(v.debug.morphing).toBe(false);
    expect(links.get(BASE)![0]!.released).toBe(1);
    // the drop-back never lingers: a passed age's HD sheet goes at once
    expect(links.get(BASE)![0]!.lingered).toBe(false);
    expect(next!.released).toBe(0);
    v.destroy();
    expect(next!.released).toBe(1);
    // this side left its opening age, so a Restart would not draw this sheet: nothing lingers
    expect(next!.lingered).toBe(false);
  });

  it('a drop to Lite mid-battle: the 1x sheet at once, the HD holds let go of, and no new hold or load while Lite lasts', () => {
    const { v, sheets, links, hdLink, ready } = setup();
    ready(BASE, sheets.stoneHd);
    v.update(16);
    expect(v.drawnSheet).toBe(sheets.stoneHd);
    v.setMotion({ reduce: false, lite: true });
    expect(v.drawnSheet).toBe(sheets.stone);
    expect(links.get(BASE)![0]!.released).toBe(1);
    expect(links.get(BASE)![0]!.lingered).toBe(false);
    // an evolve at Lite asks for no HD sheet either
    v.ascend(1000);
    for (let t = 0; t < 3000; t += 50) v.update(50);
    expect(v.drawnSheet).toBe(sheets.stone);
    expect(hdLink).toHaveBeenCalledTimes(1);
    v.destroy();
  });

  it('in a battle that starts at Lite never takes a hold, through an evolve too', () => {
    const { v, sheets, hdLink, ready } = setup();
    ready(BASE, sheets.stoneHd);
    // the battle view sets the motion right after it makes the view (`withMotion`), before its first frame
    v.setMotion({ reduce: false, lite: true });
    for (let t = 0; t < 1000; t += 50) v.update(50);
    v.ascend(1000);
    for (let t = 0; t < 1000; t += 50) v.update(50);
    v.morphTo('bronze', 1800);
    for (let t = 0; t < 4000; t += 50) v.update(50);
    expect(v.drawnSheet).toBe(sheets.bronze);
    expect(hdLink).not.toHaveBeenCalled();
    v.destroy();
  });

  it("an equipped base skin: the model's HD sheet once the model is in, the standard base's let go of after the bloom", () => {
    const { v, sheets, links, hdLink, ready } = setup();
    const SKIN = 'art/bases/skins/frost_cave.json';
    const skin = sheetOf(BASE_CLIPS, { label: 'frost_cave', meta: baseMeta });
    const skinHd = sheetOf(BASE_CLIPS, { label: 'frost_cave.hd', meta: baseMeta });
    // the side wears the skin: the view draws the standard base until the model is in (`checkModel`)
    (v as unknown as { o: { sourceFor: (age: string) => string } }).o.sourceFor = (age) => (age === 'stone' ? SKIN : `art/bases/${age}.json`);
    ready(BASE, sheets.stoneHd);
    v.update(16);
    expect(v.drawnSheet).toBe(sheets.stoneHd);
    (v as unknown as { o: { world: WorldAtlas } }).o.world.register(SKIN, skin);
    v.update(16);
    // the model blooms in on its 1x sheet; its HD hold starts once the bloom is over
    for (let t = 0; t < 3000; t += 50) v.update(50);
    expect(hdLink).toHaveBeenCalledWith(SKIN);
    const link = links.get(SKIN)![0]!;
    ready(SKIN, skinHd);
    for (let t = 0; t < 3000; t += 50) v.update(50);
    expect(v.drawnSheet).toBe(skinHd);
    // the standard base's HD sheet goes once the bloom's ghost is gone
    expect(links.get(BASE)![0]!.released).toBe(1);
    v.destroy();
    expect(link.released).toBe(1);
  });

  it('collapses along the 1x outline while drawing the HD pieces', () => {
    const { v, sheets, links, ready } = setup();
    ready(BASE, sheets.stoneHd);
    v.update(16);
    v.collapse();
    const cv = v.collapseView as unknown as { o: { sheet: WorldSheet; maskSheet?: WorldSheet } };
    expect(cv.o.sheet).toBe(sheets.stoneHd);
    expect(cv.o.maskSheet).toBe(sheets.stone);
    for (let t = 0; t < 3000; t += 50) v.update(50);
    // the collapse keeps the HD sheet it draws
    expect(links.get(BASE)![0]!.released).toBe(0);
    v.destroy();
  });

  it('sheetSource finds the texture source behind a sheet', () => {
    const s = sheetOf({ body: 1 }, { label: 'x' });
    expect(sheetSource(s)?.label).toBe('x');
  });
});

describe('decoration props on the world HD tier (the dressing)', () => {
  const prop = (label: string): WorldSheet =>
    sheetOf({ body: 1, body_team: 1, loop: 4, loop_team: 4 }, { label, meta: { heightLu: 52, pxPerLu: 1.23, clips: { loop: { durationsMs: [120, 120, 120, 120], loop: true } } } });
  const look = { decorations: ['decoration.fire_bowl', null, null] };

  /** The 1x prop is in; its HD sheet lands when the test says (`land`), or is in already (`hdIn`). */
  function setup(o: { hdIn?: boolean } = {}) {
    const x1 = prop('x1');
    const hd = prop('hd');
    const asked: string[] = [];
    let hdHave = o.hdIn === true;
    const props: DecorationProps = {
      has: (id) => id === 'fire_bowl',
      get: () => x1,
      ensure: async () => x1,
      hd: {
        get: () => (hdHave ? hd : undefined),
        ensure: async (id) => {
          asked.push(id);
          return hd;
        },
      },
    };
    const d = new BaseDressing({ age: 'stone', side: 0, look, team: 0x2f7df6, props, canvas: () => null });
    const model = (): { sheet: WorldSheet; hdFade: unknown } => (d as unknown as { props: { model: { sheet: WorldSheet; hdFade: unknown } }[] }).props[0]!.model;
    return { d, x1, hd, asked, model, land: () => (hdHave = true) };
  }

  it('outside Lite: asks for the HD sheet with its first frame, then fades the 1x frames out over it', () => {
    const { d, x1, hd, asked, model, land } = setup();
    expect(asked).toEqual([]);
    expect(model().sheet).toBe(x1);
    d.update(16);
    expect(asked).toEqual(['fire_bowl']);
    expect(model().sheet).toBe(x1);
    land();
    d.update(16);
    expect(model().sheet).toBe(hd);
    expect(model().hdFade).not.toBeNull();
    for (let t = 0; t < PROP_FADE_MS + 50; t += 16) d.update(16);
    expect(model().hdFade).toBeNull();
    // asked once
    expect(asked).toEqual(['fire_bowl']);
    d.destroy();
  });

  it('takes an HD sheet that is in already at once, before its first frame is drawn', () => {
    const { d, hd, model } = setup({ hdIn: true });
    d.update(16);
    expect(model().sheet).toBe(hd);
    expect(model().hdFade).toBeNull();
    d.destroy();
  });

  it('at Lite (a battle that starts at Lite) never asks for one', () => {
    const { d, x1, asked, model } = setup({ hdIn: true });
    d.setMotion({ reduce: false, lite: true });
    for (let t = 0; t < 2000; t += 50) d.update(50);
    expect(asked).toEqual([]);
    expect(model().sheet).toBe(x1);
    d.destroy();
  });
});
