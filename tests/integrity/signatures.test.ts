/**
 * Signature drops (DESIGN A18.17.1-A18.17.2; gate "20 distinct signatures per age", docs/signatures/gates-1.md task 4):
 * in every age a drop gives signatures, every collectable card has one, no two cards share a family (Flying excepted:
 * its variants are separate signatures), the age uses at least 20 families, and every named counter
 * (`signature.counters`, gate G2) is another collectable card of the same age, so the drop's counter matrix has its
 * row.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, UnitDef } from '../../src/contracts';
import { contentFor, SIGNATURE_DROP_IDS } from '../../src/content/drops';

/** A18.17.2: every age uses at least this many distinct families. */
const MIN_FAMILIES = 20;
/** A18.17.1: the one family that may appear more than once in an age. */
const REPEATABLE = new Set(['flying']);

const drops = SIGNATURE_DROP_IDS.filter((d) => d > 0);

describe.each(drops)('signature drop %i', (drop) => {
  const content = contentFor({ signatures: drop });
  const units = Object.values(content.units);
  const collectable = (age: AgeId): UnitDef[] => units.filter((u) => u.age === age && u.hidden !== true && u.group !== 'fort');
  const ages = [...new Set(units.filter((u) => u.signature !== undefined).map((u) => u.age))];

  it('gives signatures to at least one age', () => {
    expect(ages.length).toBeGreaterThan(0);
  });

  it.each(ages)('%s: one signature per collectable card, distinct within the age, at least 20 families', (age) => {
    const cards = collectable(age);
    expect(cards.filter((u) => u.signature === undefined).map((u) => u.id)).toEqual([]);
    const by = new Map<string, string[]>();
    for (const u of cards) {
      const f = u.signature?.family as string;
      by.set(f, [...(by.get(f) ?? []), u.id]);
    }
    const shared = [...by.entries()].filter(([f, cs]) => cs.length > 1 && !REPEATABLE.has(f));
    expect(shared).toEqual([]);
    expect(by.size).toBeGreaterThanOrEqual(MIN_FAMILIES);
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
