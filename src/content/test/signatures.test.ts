/**
 * The release switch of the signature drops (DESIGN A18.17.13, docs/signatures/PLAN.md, CONTENT C1): the live
 * content, its hash and its tables never move before the switch-on; `contentFor` compiles a drop's overlay on
 * top of the same tables, once, without touching them; and the drops are an entry of their own
 * (`@/content/drops`), so the content index the game loads at boot never reaches a drop's data.
 */
import { describe, expect, it } from 'vitest';
import type { UnitDef } from '@/contracts/content';
import { ALBUM, ALBUM_NO } from '../album';
import { compileContent } from '../compile';
import {
  LATEST_SIGNATURE_DROP,
  SIGNATURE_DROPS,
  SIGNATURE_DROP_IDS,
  ageFlavourKeyFor,
  albumFor,
  albumNoFor,
  applySignatures,
  contentFor,
  counterFileFor,
  dropOverlays,
} from '../drops';
import * as contentIndex from '../index';
import { LIVE_SIGNATURE_DROP, ageFlavourKey, baseMetaTables, content, counterFile, metaTables } from '../index';
import { raw } from '../raw';
import { LIVE_OVERLAYS, applyOverlays, overlaysUpTo, patchUnit, type SignatureOverlay } from '../raw/signatures';
import { skinList } from '../skins';
import { cloneData, deepFreeze } from '../util';

/**
 * The live content hash on the day the switch was built (2026-12-08); `compile.test.ts` pins it too. Re-pinned for the A2.7
 * reach retarget (SIM_VERSION 10.1.0, `battle.reachRetarget`; it was 7261ed9b).
 */
const LIVE_HASH = 'ae96420f';

describe('the release switch (A18.17.13)', () => {
  it('is off: the live game plays no signature drop until the switch-on commit', () => {
    expect(LIVE_SIGNATURE_DROP).toBe(0);
    expect(LATEST_SIGNATURE_DROP).toBeGreaterThanOrEqual(1);
    expect(SIGNATURE_DROP_IDS).toEqual(Array.from({ length: LATEST_SIGNATURE_DROP + 1 }, (_, i) => i));
  });

  it('keeps the live content hash', () => {
    expect(content.hash).toBe(LIVE_HASH);
  });

  it('compiles the live content from the live tables themselves', () => {
    // the live tables are the tables before the drops with the live overlays applied (the tables themselves at drop 0)
    const live = applyOverlays(raw, baseMetaTables, LIVE_SIGNATURE_DROP, LIVE_OVERLAYS);
    expect(live.meta).toEqual(metaTables);
    expect(applySignatures(raw, baseMetaTables, LIVE_SIGNATURE_DROP).raw).toEqual(live.raw);
    if ((LIVE_SIGNATURE_DROP as number) === 0) {
      expect(live.raw).toBe(raw);
      expect(metaTables).toBe(baseMetaTables);
    }
    expect(compileContent({ raw: live.raw, meta: metaTables, skins: skinList, counters: counterFile }).hash).toBe(LIVE_HASH);
  });

  it('plays exactly the drops up to the live one: LIVE_OVERLAYS are the first LIVE_SIGNATURE_DROP drops', () => {
    // The switch-on sets both: LIVE_SIGNATURE_DROP 1 and LIVE_OVERLAYS [drop1] (raw/signatures/index.ts).
    expect(LIVE_OVERLAYS).toHaveLength(LIVE_SIGNATURE_DROP);
    LIVE_OVERLAYS.forEach((o, i) => expect(o, `live overlay ${i + 1}`).toBe(SIGNATURE_DROPS[i]));
  });

  it('contentFor the live drop is `content` itself', () => {
    expect(contentFor({ signatures: LIVE_SIGNATURE_DROP })).toBe(content);
    expect(counterFileFor(LIVE_SIGNATURE_DROP)).toBe(counterFile);
  });

  it('compiles every other drop once, frozen', () => {
    for (const drop of SIGNATURE_DROP_IDS) {
      const c = contentFor({ signatures: drop });
      expect(contentFor({ signatures: drop }), `drop ${drop}`).toBe(c);
      expect(Object.isFrozen(c), `drop ${drop}`).toBe(true);
      expect(Object.isFrozen(c.units.bonker), `drop ${drop}`).toBe(true);
    }
  });

  it('refuses drops that are not defined', () => {
    for (const bad of [-1, 0.5, LATEST_SIGNATURE_DROP + 1]) {
      expect(() => contentFor({ signatures: bad }), String(bad)).toThrow(/Unknown signature drop/);
      expect(() => albumFor(bad), String(bad)).toThrow(/Unknown signature drop/);
    }
  });

  it('leaves the album, its numbers and the lore lines live at drop 0', () => {
    expect(albumFor(0)).toBe(ALBUM);
    expect(albumNoFor(0)).toBe(ALBUM_NO);
    for (const age of content.order.ages) expect(ageFlavourKeyFor(age, 0)).toBe(ageFlavourKey(age));
  });
});

/** A synthetic overlay that touches every kind of patch the drops use. */
const TEST_OVERLAY: SignatureOverlay = {
  drop: 1,
  units: {
    bonker: { hp: 161, attackPatches: { 0: { shove: { every: 3, knockback: 20 } } }, formation: 'shove' },
    woolly_rhino: { attackPatches: { 0: { cleave: undefined } }, abilities: [{ kind: 'hardened', perHit: 5 }] },
    hoplite: { abilities: [] },
  },
  newUnits: [
    {
      ...(cloneData(raw.ages[1]?.units.find((u) => u.id === 'hoplite')) as UnitDef),
      id: 'test_cohort', visualId: 'unit.test_cohort', nameKey: 'card.test_cohort.name', descKey: 'card.test_cohort.desc', starter: undefined,
    },
  ],
  economy: { formation: { links: { linkLu: 48, pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 } } } },
  meta: {
    rosterShape: { bronze: { ...baseMetaTables.rosterShape.bronze, units: { common: 9, rare: 6, epic: 4, legendary: 2 } } },
    cardArena: { test_cohort: 2 },
    planSwaps: [{ general: 'kettle', age: 'bronze', out: 'amazon_rider', in: 'test_cohort' }],
  },
  album: ['test_cohort'],
  ageFlavourKeys: { bronze: 'age.bronze.flavour' },
};

describe('applyOverlays (A18.17.13)', () => {
  const frozenRaw = deepFreeze(cloneData(raw));
  const frozenMeta = deepFreeze(cloneData(baseMetaTables));
  const before = JSON.stringify([frozenRaw, frozenMeta]);
  const out = applyOverlays(frozenRaw, frozenMeta, 1, [TEST_OVERLAY]);

  it('never mutates its inputs (they are frozen here, so a write would throw)', () => {
    expect(JSON.stringify([frozenRaw, frozenMeta])).toBe(before);
    expect(out.raw).not.toBe(frozenRaw);
    expect(out.meta).not.toBe(frozenMeta);
  });

  it('patches unit rows as shallow merges, attacks by index, and removes fields set to undefined', () => {
    const unit = (id: string): UnitDef | undefined => out.raw.ages.flatMap((t) => t.units).find((u) => u.id === id);
    const was = (id: string): UnitDef | undefined => raw.ages.flatMap((t) => t.units).find((u) => u.id === id);
    expect(unit('bonker')?.hp).toBe(161);
    expect(unit('bonker')?.formation).toBe('shove');
    expect(unit('bonker')?.attacks[0]).toEqual({ ...was('bonker')?.attacks[0], shove: { every: 3, knockback: 20 } });
    expect(unit('woolly_rhino')?.attacks[0]?.cleave).toBeUndefined();
    expect('cleave' in (unit('woolly_rhino')?.attacks[0] ?? {})).toBe(false);
    expect(unit('woolly_rhino')?.attacks[0]?.damage).toBe(was('woolly_rhino')?.attacks[0]?.damage);
    expect(unit('woolly_rhino')?.abilities).toEqual([{ kind: 'hardened', perHit: 5 }]);
    expect(unit('hoplite')?.abilities).toEqual([]);
    // Unpatched rows are shared, not copied.
    expect(unit('pebbler')).toBe(frozenRaw.ages[0]?.units.find((u) => u.id === 'pebbler'));
  });

  it('appends new rows to their age and deep-merges the economy', () => {
    const bronze = out.raw.ages.find((t) => t.age === 'bronze');
    expect(bronze?.units.at(-1)?.id).toBe('test_cohort');
    expect(out.raw.economy.formation?.links).toEqual({ linkLu: 48, pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 } });
    expect(out.raw.economy.formation?.meleeRangeLu).toBe(raw.economy.formation?.meleeRangeLu);
  });

  it('patches the meta tables: roster shape, card arenas and General plans', () => {
    expect(out.meta.rosterShape.bronze.units.common).toBe(9);
    expect(out.meta.rosterShape.stone).toEqual(baseMetaTables.rosterShape.stone);
    expect(out.meta.cardArena.test_cohort).toBe(2);
    expect(out.meta.cardArena.hide_shield).toBe(baseMetaTables.cardArena.hide_shield);
    const plan = out.meta.generals.list.kettle.warPlan?.bronze?.units ?? [];
    expect(plan).toContain('test_cohort');
    expect(plan).not.toContain('amazon_rider');
    expect(baseMetaTables.generals.list.kettle.warPlan?.bronze?.units).toContain('amazon_rider');
  });

  it('reaches the compiled content', () => {
    const c = compileContent({ raw: out.raw, meta: out.meta, skins: skinList, counters: counterFile });
    expect(c.hash).not.toBe(LIVE_HASH);
    expect(c.units.bonker?.hp).toBe(161);
    expect(c.units.bonker?.attacks[0]?.shove).toEqual({ every: 3, knockback: 20 });
    expect(c.units.test_cohort?.age).toBe('bronze');
    expect(c.order.units).toContain('test_cohort');
    expect(c.economy.formation?.links?.linkLu).toBe(48);
    expect(c.generals.list.kettle.warPlan?.bronze?.units).toContain('test_cohort');
  });

  it('refuses patches of unknown units, swaps out of a plan that lacks the card, and misnumbered overlays', () => {
    const bad = (o: Partial<SignatureOverlay>) => () => applyOverlays(raw, baseMetaTables, 1, [{ ...TEST_OVERLAY, ...o }]);
    expect(bad({ units: { no_such_unit: { hp: 1 } } })).toThrow(/unknown unit/);
    expect(bad({ newUnits: [{ ...(raw.ages[0]?.units[0] as UnitDef) }] })).toThrow(/exists already/);
    expect(bad({ meta: { planSwaps: [{ general: 'kettle', age: 'bronze', out: 'hydra', in: 'test_cohort' }] } })).toThrow(/not in kettle/);
    expect(bad({ drop: 2 })).toThrow(/says it is drop 2/);
    expect(() => patchUnit(raw.ages[0]?.units[0] as UnitDef, { attackPatches: { 3: { damage: 1 } } })).toThrow(/no attack 3/);
  });

  it('applies drops in order, each on top of the ones before', () => {
    expect(dropOverlays(0)).toEqual([]);
    expect(dropOverlays(LATEST_SIGNATURE_DROP).map((o) => o.drop)).toEqual(SIGNATURE_DROP_IDS.slice(1));
    expect(overlaysUpTo(1, [TEST_OVERLAY])).toEqual([TEST_OVERLAY]);
    expect(() => overlaysUpTo(1, [])).toThrow(/Unknown signature drop 1/);
  });
});

/** The content modules' source text (Vite's raw import), to walk the static import graph of the content index. */
const SOURCES = import.meta.glob<string>(['../**/*.ts', '!../**/test/**'], { query: '?raw', import: 'default', eager: true });

/** `path` relative to the test folder, with `.` and `..` resolved (`../raw/./x/../y.ts` is `../raw/y.ts`). */
function normalize(path: string): string {
  const out: string[] = [];
  for (const part of path.split('/')) {
    if (part === '.' || part === '') continue;
    if (part === '..' && out.length > 0 && out[out.length - 1] !== '..') out.pop();
    else out.push(part);
  }
  return out.join('/');
}

/**
 * The files a content module imports statically for its values (type-only imports and `import()` left out), as keys
 * of {@link SOURCES} (a JSON file or a missing module as its resolved path).
 */
function valueImports(file: string): string[] {
  const text = SOURCES[file] ?? '';
  const dir = file.slice(0, file.lastIndexOf('/'));
  const out: string[] = [];
  for (const m of text.matchAll(/^\s*(?:import|export)\s+(type\s+)?[^;'"`]*?\bfrom\s+['"]((?:\.|@\/content)[^'"]*)['"]/gm)) {
    if (m[1]) continue;
    const spec = m[2] as string;
    const base = spec.startsWith('@/content') ? normalize(`..${spec.slice('@/content'.length)}`) : normalize(`${dir}/${spec}`);
    const hit = [base, `${base}.ts`, `${base}/index.ts`].find((p) => p in SOURCES);
    out.push(hit ?? base);
  }
  return out;
}

describe('the drops are a separate entry (content-2 task 3)', () => {
  // Rollup puts every module the content index reaches statically into the content chunk the game loads at boot,
  // so the drops' data (their overlays and counter matrices) must stay out of that graph: only `@/content/drops`
  // reaches it, and the app loads that module lazily (the signatures preview).
  const reached = new Set<string>(['../index.ts']);
  const queue = ['../index.ts'];
  while (queue.length > 0) {
    for (const f of valueImports(queue.shift() as string)) {
      if (reached.has(f)) continue;
      reached.add(f);
      if (f.endsWith('.ts')) queue.push(f);
    }
  }

  it('the walk sees the content index graph', () => {
    expect(Object.keys(SOURCES)).toContain('../drops.ts');
    expect(reached).toContain('../raw/signatures/index.ts');
    expect(reached).toContain('../generated/counters.json');
    expect(reached).toContain('../compile.ts');
  });

  it('the content index reaches no drop data beyond the live drops', () => {
    const live = Array.from({ length: LIVE_SIGNATURE_DROP }, (_, i) => `../raw/signatures/drop${i + 1}.ts`);
    const dropData = [...reached].filter((f) => /(^|\/)drops\.ts$|\/raw\/signatures\/drop\d+\.ts$|\/counters\.sig\d+\.json$/.test(f));
    expect(dropData.sort()).toEqual(live);
  });

  it('the content index neither exports contentFor nor any other drop entry point', () => {
    for (const name of ['contentFor', 'counterFileFor', 'applySignatures', 'SIGNATURE_DROPS', 'SIGNATURE_DROP_IDS', 'LATEST_SIGNATURE_DROP', 'albumFor', 'ageFlavourKeyFor', 'signatureStringKeys']) {
      expect(name in contentIndex, name).toBe(false);
    }
  });
});
