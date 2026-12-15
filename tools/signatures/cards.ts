/**
 * Which cards a signature drop changed (DESIGN A18.17.14 G1: "every card whose content changed", measured in its
 * one-age window): a collectable unit whose rules differ from the live content's (presentation such as the card
 * text, the signature and the aim flag left out), a new card, or a summoner whose summon changed (the Kennel
 * Master's hounds now leap). Hidden cards are not cards a player fields; their summoners carry them.
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { stripPresentation } from '../../src/content/util';
import { unitsOfAge } from '../lib/plans';
import { summonOf } from './roles';

export interface ChangedCard {
  card: CardId;
  age: AgeId;
  /** `new` (not in the live content), `rules` (its own row changed), `summon` (only its summon changed). */
  why: 'new' | 'rules' | 'summon';
}

const rulesOf = (u: UnitDef | undefined): string => (u ? JSON.stringify(stripPresentation(u)) : '');

/** The collectable cards of `drop` whose rules differ from `live`, in age and table order. */
export function changedCards(live: CompiledContent, drop: CompiledContent, ages?: readonly AgeId[]): ChangedCard[] {
  const out: ChangedCard[] = [];
  const allAges = ages ?? [...new Set(Object.values(drop.units).map((u) => u.age))];
  for (const age of allAges) {
    for (const u of unitsOfAge(drop, age)) {
      const before = live.units[u.id];
      if (!before) {
        out.push({ card: u.id, age, why: 'new' });
        continue;
      }
      if (rulesOf(before) !== rulesOf(u)) {
        out.push({ card: u.id, age, why: 'rules' });
        continue;
      }
      const s = summonOf(u);
      if (s !== null && rulesOf(live.units[s]) !== rulesOf(drop.units[s])) out.push({ card: u.id, age, why: 'summon' });
    }
  }
  return out;
}
