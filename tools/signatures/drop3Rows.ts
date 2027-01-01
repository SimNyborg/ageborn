/**
 * Drop 3's static and row specs beside the gate tools (DESIGN A18.17.18 "Gates", PLAN-3 6.10): G4 as a hard gate on
 * Modern and the merged Future with its watch list, G1's reported unchanged air-hitting Commons, the WP rows, and the
 * smoke table's event rows (lesson 14).
 *
 * The merged Future is one age on `--signatures 3` (item 15's `merge15` overlay compiles it, 40 cards) and the
 * fixture's Future and Cosmic together on `--fixture`: `drop3AgeGroups` reads one group per drop-3 age from the
 * content, so the same code reads both.
 */
import type { CounterFile } from '../../src/content/types';
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { unitsOfAge } from '../lib/plans';
import { changedCards } from './cards';
import { type Drop3Counts, eventRows, sumDrop3Counts } from './drop3Events';
import { isFighter, pearson } from './static';

/** G4's hard threshold (no same-age fighting pair at or above it). */
export const G4_HARD_R = 0.92;

/** Item 51 2.2's strongest twins first, then Modern's (DESIGN A18.17.18 G4), by card id. */
export const G4_WATCH: readonly (readonly [CardId, CardId])[] = [
  ['star_legionnaire', 'crystal_guard'],
  ['walker_mech', 'crab_mech'],
  ['photon_knight', 'barrier_trooper'],
  ['star_legionnaire', 'void_skimmer'],
  ['walker_mech', 'hover_tank'],
  ['crab_mech', 'asteroid_golem'],
  ['photon_knight', 'star_legionnaire'],
  ['barrier_trooper', 'crystal_guard'],
  ['pulse_trooper', 'ion_ranger'],
  ['rail_gunner', 'antimatter_rifler'],
  ['graviton_halberdier', 'plasma_lancer'],
  ['arc_lobber', 'star_mortar'],
  ['hover_bike', 'void_skimmer'],
  ['overload_android', 'warp_stalker'],
  ['commando', 'bulldog_sergeant'],
  ['trench_raider', 'bulldog_sergeant'],
  ['tankette', 'assault_gun'],
];

/** Drop 3's ages as groups of content ages: Modern, and the merged Future (one age, or the fixture's Future and Cosmic). */
export function drop3AgeGroups(content: CompiledContent): { name: 'modern' | 'future'; ages: AgeId[] }[] {
  const has = (a: AgeId): boolean => unitsOfAge(content, a).length > 0;
  const groups: { name: 'modern' | 'future'; ages: AgeId[] }[] = [];
  if (has('modern')) groups.push({ name: 'modern', ages: ['modern'] });
  const future = (['future', 'cosmic'] as AgeId[]).filter(has);
  if (future.length > 0) groups.push({ name: 'future', ages: future });
  return groups;
}

export interface G4Row3 {
  group: 'modern' | 'future';
  a: CardId;
  b: CardId;
  r: number;
  /** On the watch list. */
  watched: boolean;
  /** Both cards unchanged by drop 3 in Modern: reported instead of failed (the one exemption). */
  reportOnly: boolean;
}

/**
 * Every fighting pair of each drop-3 age group with its duel-profile correlation (`static.ts`'s method: a card's
 * profile is its scores against every other card of the group and theirs against it), over the merged group.
 *
 * `matrix` is drop 3's own counter file (`npx tsx tools/counters.ts --signatures 3`), never `content.counters`: until X3
 * drop 3 compiles with drop 2's matrix, whose duels hold none of drop 3's changes. Another drop's file is refused.
 */
export function drop3G4(content: CompiledContent, reference: CompiledContent, matrix: Pick<CounterFile, 'inputHash' | 'matrixBp'>): G4Row3[] {
  if (!/(^|-)sig3-/.test(matrix.inputHash)) throw new Error(`G4 on drop 3 needs drop 3's own matrix, got "${matrix.inputHash}" (npx tsx tools/counters.ts --signatures 3)`);
  const changed = new Set(changedCards(reference, content).map((c) => c.card));
  const watch = new Set(G4_WATCH.map(([a, b]) => [a, b].sort().join('|')));
  const rows: G4Row3[] = [];
  for (const g of drop3AgeGroups(content)) {
    const all = g.ages.flatMap((a) => unitsOfAge(content, a)).filter((u) => u.hidden !== true && matrix.matrixBp[u.id] !== undefined);
    const pool = all.filter(isFighter);
    const m = (p: CardId, q: CardId): number => matrix.matrixBp[p]?.[q] ?? 5000;
    for (let i = 0; i < pool.length; i += 1) {
      for (let j = i + 1; j < pool.length; j += 1) {
        const a = (pool[i] as UnitDef).id;
        const b = (pool[j] as UnitDef).id;
        const others = all.map((u) => u.id).filter((c) => c !== a && c !== b);
        const r = pearson([...others.map((c) => m(a, c)), ...others.map((c) => m(c, a))], [...others.map((c) => m(b, c)), ...others.map((c) => m(c, b))]);
        rows.push({ group: g.name, a, b, r, watched: watch.has([a, b].sort().join('|')), reportOnly: g.name === 'modern' && !changed.has(a) && !changed.has(b) });
      }
    }
  }
  return rows.sort((x, y) => (Number.isNaN(y.r) ? -1 : y.r) - (Number.isNaN(x.r) ? -1 : x.r));
}

/** G4's failures: pairs at or above the threshold that are not report-only. */
export const g4Fails3 = (rows: readonly G4Row3[]): G4Row3[] => rows.filter((r) => r.r >= G4_HARD_R && !r.reportOnly);

/** G1's reported rows: every unchanged Common that hits air in drop 3's ages (dives make them worth more). */
export function airHittingCommons(content: CompiledContent, reference: CompiledContent): CardId[] {
  const changed = new Set(changedCards(reference, content).map((c) => c.card));
  return drop3AgeGroups(content)
    .flatMap((g) => g.ages.flatMap((a) => unitsOfAge(content, a)))
    .filter((u) => u.hidden !== true && u.rarity === 'common' && !u.tags.includes('air') && u.attacks.some((a) => a.hitsAir) && !changed.has(u.id))
    .map((u) => u.id);
}

/** WP: the War Path's Modern and Future regions at Normal tier, drop content against the reference, every level within 10 points. */
export const WP3 = { regions: ['modern', 'future'] as AgeId[], tier: 'normal', withinPoints: 10 } as const;

/** Whether a WP row passes: the drop's win rate within 10 points of the reference's (both in points, 0-100). */
export const wp3Pass = (drop: number, reference: number): boolean => Math.abs(drop - reference) <= WP3.withinPoints;

/**
 * The smoke table's event rows (lesson 14): charges stuck, blasts, duds, dives, spoils, switches, splash staggers and
 * charges per match, per kind, over a batch of matches' counts. A kind whose events are all 0 is listed in `silent`:
 * a rule or AI question before any number is tuned.
 */
export function smokeEventTable(perMatch: readonly Drop3Counts[]): { rows: ReturnType<typeof eventRows>; silent: string[]; matches: number } {
  const rows = eventRows(sumDrop3Counts(perMatch), perMatch.length);
  return { rows, silent: rows.filter((r) => r.total === 0).map((r) => r.kind), matches: perMatch.length };
}
