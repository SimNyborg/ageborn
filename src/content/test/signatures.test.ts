/**
 * The release switch of the signature drops (DESIGN A18.17.13, docs/signatures/PLAN.md, CONTENT C1): the live
 * content, its hash and its tables never move before the switch-on; `contentFor` compiles a drop's overlay on
 * top of the same tables, once, without touching them.
 */
import { describe, expect, it } from 'vitest';
import type { UnitDef } from '@/contracts/content';
import { ALBUM, ALBUM_NO, albumFor, albumNoFor } from '../album';
import { compileContent } from '../compile';
import {
  LATEST_SIGNATURE_DROP,
  LIVE_SIGNATURE_DROP,
  SIGNATURE_DROP_IDS,
  ageFlavourKeyFor,
  ageFlavourKey,
  content,
  contentFor,
  counterFile,
  counterFileFor,
  metaTables,
} from '../index';
import { raw } from '../raw';
import { applySignatures, overlaysUpTo, patchUnit, type SignatureOverlay } from '../raw/signatures';
import { skinList } from '../skins';
import { cloneData, deepFreeze } from '../util';

/** The live content hash on the day the switch was built (2026-12-08); `compile.test.ts` pins it too. */
const LIVE_HASH = '7261ed9b';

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
    const live = applySignatures(raw, metaTables, LIVE_SIGNATURE_DROP);
    expect(live.raw).toBe(raw);
    expect(live.meta).toBe(metaTables);
    expect(compileContent({ raw, meta: metaTables, skins: skinList, counters: counterFile }).hash).toBe(LIVE_HASH);
  });

  it('contentFor the live drop is `content` itself', () => {
    expect(contentFor({ signatures: 0 })).toBe(content);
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
    rosterShape: { bronze: { ...metaTables.rosterShape.bronze, units: { common: 9, rare: 6, epic: 4, legendary: 2 } } },
    cardArena: { test_cohort: 2 },
    planSwaps: [{ general: 'kettle', age: 'bronze', out: 'amazon_rider', in: 'test_cohort' }],
  },
  album: ['test_cohort'],
  ageFlavourKeys: { bronze: 'age.bronze.flavour' },
};

describe('applySignatures (A18.17.13)', () => {
  const frozenRaw = deepFreeze(cloneData(raw));
  const frozenMeta = deepFreeze(cloneData(metaTables));
  const before = JSON.stringify([frozenRaw, frozenMeta]);
  const out = applySignatures(frozenRaw, frozenMeta, 1, [TEST_OVERLAY]);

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
    expect(out.meta.rosterShape.stone).toEqual(metaTables.rosterShape.stone);
    expect(out.meta.cardArena.test_cohort).toBe(2);
    expect(out.meta.cardArena.hide_shield).toBe(metaTables.cardArena.hide_shield);
    const plan = out.meta.generals.list.kettle.warPlan?.bronze?.units ?? [];
    expect(plan).toContain('test_cohort');
    expect(plan).not.toContain('amazon_rider');
    expect(metaTables.generals.list.kettle.warPlan?.bronze?.units).toContain('amazon_rider');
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
    const bad = (o: Partial<SignatureOverlay>) => () => applySignatures(raw, metaTables, 1, [{ ...TEST_OVERLAY, ...o }]);
    expect(bad({ units: { no_such_unit: { hp: 1 } } })).toThrow(/unknown unit/);
    expect(bad({ newUnits: [{ ...(raw.ages[0]?.units[0] as UnitDef) }] })).toThrow(/exists already/);
    expect(bad({ meta: { planSwaps: [{ general: 'kettle', age: 'bronze', out: 'hydra', in: 'test_cohort' }] } })).toThrow(/not in kettle/);
    expect(bad({ drop: 2 })).toThrow(/says it is drop 2/);
    expect(() => patchUnit(raw.ages[0]?.units[0] as UnitDef, { attackPatches: { 3: { damage: 1 } } })).toThrow(/no attack 3/);
  });

  it('applies drops in order, each on top of the ones before', () => {
    expect(overlaysUpTo(0)).toEqual([]);
    expect(overlaysUpTo(LATEST_SIGNATURE_DROP).map((o) => o.drop)).toEqual(SIGNATURE_DROP_IDS.slice(1));
  });
});
