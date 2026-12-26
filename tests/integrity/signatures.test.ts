/**
 * Signature drops (DESIGN A18.17.1-A18.17.2; gate "20 distinct signatures per age", docs/signatures/gates-1.md task 4;
 * drop 3's variant rule and vanguard test, A18.17.18 and PLAN-3 G3a): in every age a drop gives signatures, every
 * collectable card has one, no two cards share a family unless each carries its own variant (Flying excepted: its
 * variants are separate signatures with or without the field), the age uses at least 20 signatures (a family plus its
 * variant), every named counter (`signature.counters`, gate G2) is another collectable card of the same age, so the
 * drop's counter matrix has its row, and no age's vanguard is a raider or an overrunner.
 *
 * The rules live in `helpers/signatureRules.ts` and are proved on hand-made rows first, so a rule that cannot fail is
 * caught here and not on drop 3's content.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CompiledContent, UnitDef } from '../../src/contracts';
import { kwChipKeys } from '../../src/content';
import { contentFor, SIGNATURE_DROP_IDS } from '../../src/content/drops';
import { stringTables } from '../../src/i18n';
import { rulesFor } from '../../src/sim/rules';
import {
  familyBreaches,
  familyCount,
  MIN_SIGNATURES,
  missingVariantKeys,
  signatureCount,
  type SigRow,
  vanguardBreach,
} from './helpers/signatureRules';

const drops = SIGNATURE_DROP_IDS.filter((d) => d > 0);

const row = (id: string, family: SigRow['family'], variant?: string): SigRow => ({ id, family, variant });

/** Nineteen distinct non-Flying families, the shape of an age without variants. */
const NINETEEN: SigRow['family'][] = [
  'momentum', 'cover', 'hardened', 'shatter', 'shove', 'aimedShot', 'raider', 'warCry', 'cleave', 'snag',
  'lob', 'longRange', 'callIn', 'heal', 'summon', 'squad', 'frenzy', 'fuse', 'dive',
];

describe('the family rule on hand-made rows (A18.17.1 as amended by drop 3)', () => {
  it('passes distinct families', () => {
    expect(familyBreaches(NINETEEN.map((f, i) => row(`c${i}`, f)))).toEqual([]);
  });

  it('refuses a plain repeat of a family', () => {
    expect(familyBreaches([row('a', 'heal'), row('b', 'heal')])).toEqual([{ family: 'heal', ids: ['a', 'b'], why: 'plain repeat' }]);
  });

  it('refuses a repeat where only one card carries a variant', () => {
    expect(familyBreaches([row('a', 'heal'), row('b', 'heal', 'mend')])).toEqual([{ family: 'heal', ids: ['a', 'b'], why: 'plain repeat' }]);
  });

  it('refuses a repeat with the same variant', () => {
    expect(familyBreaches([row('a', 'summon', 'brood'), row('b', 'summon', 'brood')])).toEqual([
      { family: 'summon', ids: ['a', 'b'], why: 'same variant' },
    ]);
  });

  it('passes a repeat with distinct variants, and three cards need three', () => {
    expect(familyBreaches([row('a', 'heal', 'repair'), row('b', 'heal', 'mend')])).toEqual([]);
    expect(familyBreaches([row('a', 'heal', 'repair'), row('b', 'heal', 'mend'), row('c', 'heal', 'mend')])).toEqual([
      { family: 'heal', ids: ['a', 'b', 'c'], why: 'same variant' },
    ]);
  });

  it('keeps Flying\'s exception: plain, mixed and equal variants all pass', () => {
    expect(familyBreaches([row('a', 'flying'), row('b', 'flying')])).toEqual([]);
    expect(familyBreaches([row('a', 'flying'), row('b', 'flying', 'carpet')])).toEqual([]);
    expect(familyBreaches([row('a', 'flying', 'carpet'), row('b', 'flying', 'carpet')])).toEqual([]);
  });

  it('counts a family plus its variant: Modern\'s shape is 20 signatures over 19 families', () => {
    // A18.17.18: the Gyrocopter keeps plain Flying and the Sky Fortress is Flying `carpet`.
    const modern = [...NINETEEN.slice(0, 18).map((f, i) => row(`m${i}`, f)), row('gyrocopter', 'flying'), row('sky_fortress', 'flying', 'carpet')];
    expect(modern).toHaveLength(20);
    expect(familyBreaches(modern)).toEqual([]);
    expect(familyCount(modern)).toBe(19);
    expect(signatureCount(modern)).toBe(MIN_SIGNATURES);
    // Without the variant the same roster falls one short.
    expect(signatureCount(modern.map((r) => ({ ...r, variant: undefined })))).toBe(MIN_SIGNATURES - 1);
  });

  it('counts the merged Future\'s shape: 40 signatures over 38 families', () => {
    const families = [...NINETEEN, 'ricochet', 'pierce', 'cone', 'volley', 'reach', 'sunder', 'hook', 'barrier', 'aura', 'dread',
      'riders', 'deathBlast', 'siege', 'emp', 'timeStop', 'leap', 'backstep', 'overrun', 'burn', 'focus'] as SigRow['family'][];
    const others = families.filter((f) => f !== 'heal' && f !== 'summon').slice(0, 36);
    const future = [
      ...others.map((f, i) => row(`f${i}`, f)),
      row('repair_drone', 'heal', 'repair'), row('tendril_nurse', 'heal', 'mend'),
      row('projectionist', 'summon', 'decoys'), row('swarm_matron', 'summon', 'brood'),
    ];
    expect(future).toHaveLength(40);
    expect(familyBreaches(future)).toEqual([]);
    expect(familyCount(future)).toBe(38);
    expect(signatureCount(future)).toBe(40);
  });
});

describe('the variant chip strings (A18.17.18: kwChipKeys, kw.<family>.<variant>.name and .rule)', () => {
  it('names every variant row whose chip string is missing, and passes plain rows', () => {
    const table = { 'kw.heal.mend.name': 'Mend', 'kw.heal.mend.rule': 'x', 'kw.heal.repair.rule': 'x' };
    expect(missingVariantKeys([row('a', 'heal', 'mend'), row('b', 'heal', 'repair'), row('c', 'cleave')], table)).toEqual(['b: kw.heal.repair.name']);
    expect(missingVariantKeys([row('a', 'heal', 'mend')], { 'kw.heal.mend.name': 'Mend' })).toEqual(['a: kw.heal.mend.rule']);
    // Flying keeps its own chip: the carpet variant needs no string of its own
    expect(missingVariantKeys([row('sky_fortress', 'flying', 'carpet')], {})).toEqual([]);
  });

  it.each(drops)('drop %i: every card with a variant has its chip string', (drop) => {
    const rows = Object.values(contentFor({ signatures: drop }).units)
      .filter((u) => u.signature !== undefined)
      .map((u) => row(u.id, u.signature?.family as SigRow['family'], u.signature?.variant));
    expect(missingVariantKeys(rows, stringTables.en ?? {})).toEqual([]);
  });

  // PLAN-3 14.1 REVIEW-D3S 3: the reworded shared rules show on drops 1 and 2 from C3a's merge, so every card's chip
  // in every drop's preview reads a real name and rule (the copy lint, copyLint.test.ts, checks the words themselves)
  it.each(drops)('drop %i: every card\'s chip name and rule (kwChipKeys) is a real string', (drop) => {
    const en = stringTables.en ?? {};
    const bad = Object.values(contentFor({ signatures: drop }).units)
      .filter((u) => u.signature !== undefined)
      .flatMap((u) => {
        const keys = kwChipKeys(u.signature as NonNullable<UnitDef['signature']>);
        return [keys.name, keys.rule].filter((k) => typeof en[k] !== 'string' || (en[k] as string).trim() === '' || (en[k] as string).includes('kw.')).map((k) => `${u.id}: ${k}`);
      });
    expect(bad).toEqual([]);
  });
});

describe('the vanguard rule on hand-made rows (A2.4, A18.17.18)', () => {
  it('flags a raider and an overrunner, and passes a front-line fighter', () => {
    expect(vanguardBreach({ abilities: [{ kind: 'raider' }] })).toBe('raider');
    expect(vanguardBreach({ abilities: [{ kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }] })).toBe('overrunner');
    expect(vanguardBreach({ abilities: [] })).toBeNull();
  });

  it('the sim passes over a raider at the head of the table, so the rule reads the vanguard it really sends', () => {
    // Drop 3 makes Modern's first Common Infantry, the Commando, a raider; its vanguard must become the Trench Raider.
    const base = contentFor({ signatures: 2 }) as CompiledContent;
    const commando = base.units.commando as UnitDef;
    const content: CompiledContent = { ...base, units: { ...base.units, commando: { ...commando, abilities: [...commando.abilities, { kind: 'raider' }] } } };
    expect(rulesFor(base).vanguard.modern).toBe('commando');
    expect(rulesFor(content).vanguard.modern).toBe('trench_raider');
    // An overrunner next in line is not skipped by the sim: the rule catches it (so the content must not ship it).
    const tr = base.units.trench_raider as UnitDef;
    const bad: CompiledContent = {
      ...content,
      units: { ...content.units, trench_raider: { ...tr, abilities: [...tr.abilities, { kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }] } },
    };
    const id = rulesFor(bad).vanguard.modern as string;
    expect(vanguardBreach(bad.units[id] as UnitDef)).toBe('overrunner');
  });
});

describe.each(SIGNATURE_DROP_IDS)('the vanguard of signature drop %i', (drop) => {
  it('no age marches a raider or an overrunner as its vanguard', () => {
    const content = contentFor({ signatures: drop }) as CompiledContent;
    const vanguard = rulesFor(content).vanguard;
    const breaches = (Object.keys(vanguard) as AgeId[])
      .sort()
      .flatMap((age) => {
        const id = vanguard[age];
        const def = id === null ? undefined : content.units[id];
        const why = def === undefined ? null : vanguardBreach(def);
        return why === null ? [] : [`${age}: ${id} is a ${why}`];
      });
    expect(breaches).toEqual([]);
  });
});

describe.each(drops)('signature drop %i', (drop) => {
  const content = contentFor({ signatures: drop });
  const units = Object.values(content.units);
  const collectable = (age: AgeId): UnitDef[] => units.filter((u) => u.age === age && u.hidden !== true && u.group !== 'fort');
  const ages = [...new Set(units.filter((u) => u.signature !== undefined).map((u) => u.age))];

  it('gives signatures to at least one age', () => {
    expect(ages.length).toBeGreaterThan(0);
  });

  it.each(ages)('%s: one signature per collectable card, distinct within the age (variants counted), at least 20', (age) => {
    const cards = collectable(age);
    expect(cards.filter((u) => u.signature === undefined).map((u) => u.id)).toEqual([]);
    const rows = cards.map((u) => row(u.id, u.signature?.family as SigRow['family'], u.signature?.variant));
    expect(familyBreaches(rows)).toEqual([]);
    expect(signatureCount(rows)).toBeGreaterThanOrEqual(MIN_SIGNATURES);
  });

  it.each(ages)('%s: every named counter is another collectable card of the same age', (age) => {
    for (const u of units.filter((x) => x.age === age && x.signature !== undefined)) {
      const counters = u.signature?.counters ?? [];
      expect(counters.length, u.id).toBeGreaterThan(0);
      for (const c of counters) {
        const cu = content.units[c];
        expect(cu, `${u.id}: counter ${c}`).toBeDefined();
        expect(cu?.age, `${u.id}: counter ${c}`).toBe(age);
        expect(cu?.hidden === true, `${u.id}: counter ${c} is hidden`).toBe(false);
        expect(c, `${u.id} names itself`).not.toBe(u.id);
      }
    }
  });
});
