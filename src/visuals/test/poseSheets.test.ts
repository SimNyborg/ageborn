/**
 * Drop-only pose sheets (ART-2, 2026-12-24): the signature and formation poses only a signature drop plays live in
 * their own sheets (`<slug>.sig<N>.x.json`, `.x.hd.json`), out of the extras sheet every battle loads. The atlas tier
 * loads a unit sheet's pose sheets owned by the content's drop or an earlier one with its extras sheet (`signatureDrop`)
 * and merges them after it (their frames may name the extras sheet's); a live battle (drop 0) loads none. Any other
 * pose sheet loads on a pose's first use (a dev page, a showcase), and the view takes the pose once it has merged. A
 * sheet that unloads lets go of its pose sheets' files with it. Visual only.
 */
import { Texture, type Container, type Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import type { UnitView, VisualDef } from '@/contracts/art';
import { AtlasAdapter, poseSheetUrl, type AtlasData, type AtlasOptions, type PoseSheet } from '@/visuals/adapters/atlas';
import { poseSheetsFor, poseSheetsOf, unitSheetDef, type UnitSheetSummary } from '@/visuals/manifest.units';
import { createArtProvider } from '@/visuals/provider';
import { unitSheetBytes } from '@/visuals/sheetBudget';

const tex = (n: number): Texture[] => Array.from({ length: n }, () => new Texture());
const SOURCE = 'art/units/gunpowder/fusilier.json';

/** A Fusilier-like summary: the core clips, attack B (the extras sheet) and drop poses (`pose`). */
function summary(): UnitSheetSummary {
  return {
    age: 'gunpowder',
    slug: 'fusilier',
    visualId: 'unit.fusilier',
    heightLu: 66,
    pxPerLu: 1.23,
    anchorsLu: { head: [0, 66], hitCenter: [0, 33], muzzle: [40, 30] },
    clips: {
      idle: { durationMs: 920, loop: true },
      walk: { durationMs: 656, loop: true },
      attack: { durationMs: 790, loop: false, impactAt: 0.4734 },
      hit: { durationMs: 310, loop: false },
      die: { durationMs: 695, loop: false },
      attack_b: { durationMs: 790, loop: false, impactAt: 0.4734 },
      shield_lock: { durationMs: 800, loop: true, pose: true },
      square: { durationMs: 1140, loop: true, pose: true },
      kneel_shot: { durationMs: 790, loop: false, impactAt: 0.4734, aimDeg: 0.8, pose: true },
      kneel_shot_up45: { durationMs: 790, loop: false, impactAt: 0.4734, aimOf: 'kneel_shot', aimDeg: 45 },
      charge: { durationMs: 560, loop: true, pose: true },
    },
  };
}

/** Drop 1 owns the stance, drop 2 the Square and the kneeling shot (and its aimed variant); no drop the charge yet. */
const POSES: readonly PoseSheet[] = [
  { sheet: 'sig1', drop: 1, clips: ['shield_lock'] },
  { sheet: 'sig2', drop: 2, clips: ['square', 'kneel_shot', 'kneel_shot_up45'] },
  { sheet: 'sig', drop: null, clips: ['charge'] },
];

interface Files {
  core: AtlasData;
  x: AtlasData;
  sig1: AtlasData;
  sig2: AtlasData;
  sig: AtlasData;
  /** Attack B's second frame: the Square's first frame names it (a pose frame that reuses an extras frame). */
  shared: Texture;
}

/** A pose sheet as Pixi's loader gives it: its own frames by name, and each clip's frame names (some may be another sheet's). */
function poseFile(clips: Record<string, { own: number; named?: readonly string[]; meta: Record<string, unknown> }>): AtlasData {
  const textures: Record<string, Texture> = {};
  const frameNames: Record<string, string[]> = {};
  const animations: Record<string, Texture[]> = {};
  const meta: Record<string, Record<string, unknown>> = {};
  for (const [clip, c] of Object.entries(clips)) {
    const own = Array.from({ length: c.own }, (_, i) => `fusilier_${clip}_${String(i + (c.named?.length ?? 0)).padStart(2, '0')}`);
    for (const n of own) textures[n] = new Texture();
    frameNames[clip] = [...(c.named ?? []), ...own];
    animations[clip] = own.map((n) => textures[n] as Texture);
    meta[clip] = c.meta;
  }
  return { luPerUnit: 1, animations, clips: meta, textures, frameNames };
}

function files(): Files {
  const ab = tex(3);
  const shared = ab[1] as Texture;
  return {
    core: { luPerUnit: 1, animations: { idle: tex(6), walk: tex(8), attack: tex(10), hit: tex(5), die: tex(8) }, clips: { idle: { loop: true }, walk: { loop: true } } },
    x: { luPerUnit: 1, animations: { attack_b: ab }, clips: { attack_b: { durationsMs: [300, 200, 290], impactAt: 0.4734 } }, textures: { fusilier_attack_b_00: ab[0] as Texture, fusilier_attack_b_01: shared, fusilier_attack_b_02: ab[2] as Texture } },
    sig1: poseFile({ shield_lock: { own: 4, meta: { durationsMs: [200, 200, 200, 200], loop: true } } }),
    sig2: poseFile({
      square: { own: 1, named: ['fusilier_attack_b_01'], meta: { durationsMs: [500, 640], loop: true, loopFrom: 1 } },
      kneel_shot: { own: 3, meta: { durationsMs: [300, 200, 290] } },
      kneel_shot_up45: { own: 3, meta: { durationsMs: [300, 200, 290] } },
    }),
    sig: poseFile({ charge: { own: 4, meta: { durationsMs: [140, 140, 140, 140], loop: true } } }),
    shared,
  };
}

/** An adapter on the fake files that records every URL it asks for. */
function adapter(o: { drop?: number; hd?: boolean; failHd?: boolean; lazy?: boolean; poses?: boolean } = {}): { a: AtlasAdapter; urls: string[]; unloaded: string[]; f: Files; def: VisualDef } {
  const def = unitSheetDef(summary());
  const f = files();
  const urls: string[] = [];
  const unloaded: string[] = [];
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({
    entries: () => [def],
    decor: art.procedural.baker,
    baseUrl: '/ageborn/',
    ...(o.hd ? { hd: true } : {}),
    ...(o.lazy ? { lazyUnits: true, leaseLingerMs: 0 } : {}),
    ...(o.drop !== undefined ? { signatureDrop: o.drop } : {}),
    ...(o.poses === false ? {} : { poseSheets: (s: string) => (s === SOURCE ? POSES : []) }),
    unload: (u) => {
      unloaded.push(u);
    },
    load: async (url) => {
      urls.push(url);
      if (o.failHd && url.endsWith('.hd.json') && !url.endsWith('fusilier.hd.json')) throw new Error('404');
      const file = /fusilier(?:\.hd)?\.json$/.test(url) ? f.core : /\.x(?:\.hd)?\.json$/.test(url) ? ({ x: f.x, sig1: f.sig1, sig2: f.sig2, sig: f.sig } as Record<string, AtlasData>)[/fusilier\.(?:(sig\d*)\.)?x/.exec(url)?.[1] ?? 'x'] : undefined;
      if (!file) throw new Error(`no file ${url}`);
      // every load hands out its own copy, as Pixi's loader does per URL
      return { ...file, animations: { ...file.animations }, clips: { ...file.clips } };
    },
  });
  return { a, urls, unloaded, f, def };
}

const rel = (urls: readonly string[]): string[] => urls.map((u) => u.replace('/ageborn/art/units/gunpowder/', ''));

/** The atlas view's duck-typed battle hooks used here. */
type PoseView = UnitView & { setPoses(o: { stand: string | null; move: string | null }): void; hasPose(name: string): boolean };
const shown = (v: PoseView): Texture => ((v.root.children[1] as Container).children[1] as Sprite).texture;

function unit(a: AtlasAdapter, def: VisualDef): PoseView {
  const v = a.createUnit({ key: 'unit.fusilier', def, side: 0, teamPreset: 'default', seed: 3 }) as PoseView;
  v.setPose({ x: 100, y: 0, facing: 1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'ranged' });
  v.play('idle', { loop: true });
  v.update(16);
  return v;
}

describe('drop-only pose sheets (ART-2)', () => {
  it('poseSheetUrl names the pose sheet next to the extras sheet, 1x and HD', () => {
    expect(poseSheetUrl('/ageborn/art/units/gunpowder/fusilier.json', 'sig2')).toBe('/ageborn/art/units/gunpowder/fusilier.sig2.x.json');
    expect(poseSheetUrl('/ageborn/art/units/gunpowder/fusilier.hd.json', 'sig2')).toBe('/ageborn/art/units/gunpowder/fusilier.sig2.x.hd.json');
    expect(poseSheetUrl('/ageborn/art/units/gunpowder/fusilier@toy_soldier.hd.json', 'sig')).toBe('/ageborn/art/units/gunpowder/fusilier@toy_soldier.sig.x.hd.json');
  });

  it('a live battle (no drop) loads the core and extras sheets only, and no pose sheet', async () => {
    for (const drop of [undefined, 0]) {
      const { a, urls } = adapter(drop === undefined ? {} : { drop });
      await a.extrasReady(SOURCE);
      expect(rel(urls)).toEqual(['fusilier.json', 'fusilier.x.json']);
      expect(a.sheetFor(SOURCE)?.animations['square']).toBeUndefined();
      expect(a.sheetFor(SOURCE)?.animations['attack_b']).toBeDefined();
    }
  });

  it("an aimed pose clip (the kneeling shot's) is no reason to load the extras sheet", async () => {
    const s = summary();
    const clips = { ...s.clips };
    delete (clips as Record<string, unknown>)['attack_b'];
    const def = unitSheetDef({ ...s, clips });
    const urls: string[] = [];
    const art = createArtProvider({ warn: () => {} });
    const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker, baseUrl: '/ageborn/', poseSheets: () => POSES, load: async (url) => (urls.push(url), files().core) });
    await a.extrasReady(SOURCE);
    expect(rel(urls)).toEqual(['fusilier.json']);
  });

  it("a battle on drop 2's content loads the drop-1 and drop-2 pose sheets after the extras sheet, never the unowned one", async () => {
    const { a, urls, f } = adapter({ drop: 2 });
    await a.extrasReady(SOURCE);
    expect(rel(urls).sort()).toEqual(['fusilier.json', 'fusilier.sig1.x.json', 'fusilier.sig2.x.json', 'fusilier.x.json']);
    const sheet = a.sheetFor(SOURCE);
    expect(sheet?.animations['shield_lock']).toHaveLength(4);
    expect(sheet?.animations['kneel_shot_up45']).toHaveLength(3);
    // the Square's first frame is attack B's, from the extras sheet that merged first
    expect(sheet?.animations['square']?.[0]).toBe(f.shared);
    expect(sheet?.animations['square']).toHaveLength(2);
    expect(sheet?.animations['charge']).toBeUndefined();
    // drop 1's content loads drop 1's
    const one = adapter({ drop: 1 });
    await one.a.extrasReady(SOURCE);
    expect(rel(one.urls).sort()).toEqual(['fusilier.json', 'fusilier.sig1.x.json', 'fusilier.x.json']);
  });

  it("on an HD screen the pose sheet's HD file loads, falling back to the plain one", async () => {
    const hd = adapter({ drop: 2, hd: true });
    await hd.a.extrasReady(SOURCE);
    expect(rel(hd.urls).filter((u) => u.includes('sig2'))).toEqual(['fusilier.sig2.x.hd.json']);
    const fall = adapter({ drop: 2, hd: true, failHd: true });
    const warn = console.warn;
    console.warn = () => {};
    await fall.a.extrasReady(SOURCE);
    console.warn = warn;
    expect(rel(fall.urls).filter((u) => u.includes('sig2'))).toEqual(['fusilier.sig2.x.hd.json', 'fusilier.sig2.x.json']);
    expect(fall.a.sheetFor(SOURCE)?.animations['square']).toHaveLength(2);
  });

  it('a pose sheet the drop does not load comes on its first use, and the view takes the pose once it has merged', async () => {
    const { a, urls, def, f } = adapter({ drop: 0 });
    await a.extrasReady(SOURCE);
    const v = unit(a, def);
    expect(v.hasPose('square')).toBe(false);
    v.setPoses({ stand: 'square', move: null });
    // the guard plays until the pose sheet is in
    v.update(16);
    expect(rel(urls)).toContain('fusilier.sig2.x.json');
    await a.extrasReady(SOURCE);
    expect(v.hasPose('square')).toBe(true);
    v.update(16);
    expect(shown(v)).toBe(f.shared);
    // a pose no drop owns yet loads the same way; each pose sheet loads once
    expect(v.hasPose('charge')).toBe(false);
    expect(v.hasPose('charge')).toBe(false);
    await a.extrasReady(SOURCE);
    expect(v.hasPose('charge')).toBe(true);
    v.setPoses({ stand: 'kneel_shot', move: null });
    expect(rel(urls).filter((u) => u.includes('.sig')).sort()).toEqual(['fusilier.sig.x.json', 'fusilier.sig2.x.json']);
    // a pose no pose sheet holds asks for nothing
    expect(v.hasPose('wheel_back')).toBe(false);
    expect(rel(urls).filter((u) => u.includes('.sig'))).toHaveLength(2);
    v.destroy();
  });

  it('an adapter without pose sheets (dev pages, tests) asks for none', async () => {
    const { a, urls, def } = adapter({ drop: 2, poses: false });
    await a.extrasReady(SOURCE);
    const v = unit(a, def);
    v.setPoses({ stand: 'square', move: null });
    await a.extrasReady(SOURCE);
    expect(rel(urls)).toEqual(['fusilier.json', 'fusilier.x.json']);
    v.destroy();
  });

  it("a sheet that unloads lets go of its pose sheets' files, and loads them again with it", async () => {
    const { a, urls, unloaded } = adapter({ drop: 2, lazy: true });
    const l = a.lease(SOURCE);
    await l.ready;
    l.release();
    await new Promise((r) => setTimeout(r, 5));
    await new Promise((r) => setTimeout(r, 5));
    expect(rel(unloaded).sort()).toEqual(['fusilier.json', 'fusilier.sig1.x.json', 'fusilier.sig2.x.json', 'fusilier.x.json']);
    const again = a.lease(SOURCE);
    await again.ready;
    expect(rel(urls).filter((u) => u === 'fusilier.sig2.x.json')).toHaveLength(2);
    expect(a.sheetFor(SOURCE)?.animations['square']).toHaveLength(2);
    again.release();
  });
});

describe('pose sheets in the manifest, the provider and the memory plan (ART-2)', () => {
  it("a summary's pose sheets come from its clips' `sheet`: drop N's `sig<N>`, no drop's `sig`", () => {
    const s = summary();
    const clips = Object.fromEntries(
      Object.entries(s.clips).map(([k, c]) => [k, k === 'shield_lock' ? { ...c, sheet: 'sig1' } : k === 'charge' ? { ...c, sheet: 'sig' } : ['square', 'kneel_shot', 'kneel_shot_up45'].includes(k) ? { ...c, sheet: 'sig2' } : c]),
    );
    expect(poseSheetsOf({ ...s, clips })).toEqual([
      { sheet: 'sig', drop: null, clips: ['charge'] },
      { sheet: 'sig1', drop: 1, clips: ['shield_lock'] },
      { sheet: 'sig2', drop: 2, clips: ['kneel_shot', 'kneel_shot_up45', 'square'] },
    ]);
    expect(poseSheetsOf(s)).toEqual([]);
    expect(poseSheetsFor('art/units/stone/no_such_unit.json')).toEqual([]);
  });

  it("the memory plan counts a sheet's pose sheets only on the content of a drop that owns them", () => {
    const tables = {
      units: { 'gunpowder/fusilier': [400, 100, 100, 25] as const, 'stone/bonker': [40, 10, 10, 2] as const },
      poses: { 'gunpowder/fusilier': { sig: [8, 2] as const, sig1: [40, 10] as const, sig2: [80, 20] as const } },
    };
    const at = (drop: number, source = SOURCE): { hd: number; sd: number } | null => unitSheetBytes(source, drop, tables);
    expect(at(0)).toEqual({ hd: 500 * 4, sd: 125 * 4 });
    expect(at(1)).toEqual({ hd: 540 * 4, sd: 135 * 4 });
    expect(at(2)).toEqual({ hd: 620 * 4, sd: 155 * 4 });
    expect(at(9)).toEqual({ hd: 620 * 4, sd: 155 * 4 });
    // a skin the tables do not list counts as its unit, pose sheets included; a sheet without pose sheets counts as before
    expect(at(2, 'art/units/gunpowder/fusilier@toy_soldier.json')).toEqual({ hd: 620 * 4, sd: 155 * 4 });
    expect(at(2, 'art/units/stone/bonker.json')).toEqual({ hd: 50 * 4, sd: 12 * 4 });
    expect(unitSheetBytes(SOURCE, 2)).not.toBeNull();
  });

  it("the provider hands its content's drop and the installed pose sheets to the atlas tier (none: drop 0)", () => {
    const o = (p: ReturnType<typeof createArtProvider>): AtlasOptions => (p.atlas as unknown as { o: AtlasOptions }).o;
    const live = createArtProvider({ warn: () => {} });
    expect(live.signatureDrop).toBe(0);
    expect(o(live).signatureDrop).toBe(0);
    expect(o(live).poseSheets).toBe(poseSheetsFor);
    const two = createArtProvider({ warn: () => {}, signatureDrop: 2 });
    expect(two.signatureDrop).toBe(2);
    expect(o(two).signatureDrop).toBe(2);
  });
});
