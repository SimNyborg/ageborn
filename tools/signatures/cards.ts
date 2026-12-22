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

/** A G1 baseline probe (A18.17.14's G1 reading): an unchanged card read in place of a changed baseline card. */
export interface BaselineProbe {
  age: AgeId;
  /** The baseline card the drop changed. */
  baseline: CardId;
  /** The unchanged card whose row (drop against reference) reads the baseline card's change, or null when none fits. */
  probe: CardId | null;
  /** How the probe was chosen, or why there is none. */
  how: string;
}

const RARITY_RANK: Readonly<Record<UnitDef['rarity'], number>> = { common: 0, rare: 1, epic: 2, legendary: 3 };

/**
 * The G1 baseline probes of a drop (A18.17.14's G1 reading; PLAN-2 6.7): for each baseline-plan card of `ages` the
 * drop changed (`changed`), an unchanged collectable card that its card row swaps in for it: the same group first
 * (the row replaces the baseline card of its group, `cardTest`), the cheapest rarity first, then table order. Drop 1's
 * lead chose by hand (the Pelt Rager for the Bonker); this picks by the same rule. A group with no unchanged card
 * gets null: the lead picks a stand-in or reads the baseline change another way.
 */
export function baselineProbes(drop: CompiledContent, baseline: Readonly<Partial<Record<AgeId, { units: readonly (CardId | null)[] }>>>, changed: readonly ChangedCard[], ages: readonly AgeId[]): BaselineProbe[] {
  const changedSet = new Set(changed.map((c) => c.card));
  const out: BaselineProbe[] = [];
  for (const age of ages) {
    const inPlan = (baseline[age]?.units ?? []).filter((c): c is CardId => c !== null);
    for (const card of inPlan.filter((c) => changedSet.has(c))) {
      const u = drop.units[card];
      if (!u) continue;
      const pool = unitsOfAge(drop, age)
        .map((x, i) => ({ x, i }))
        .filter(({ x }) => x.group === u.group && x.id !== card && x.released !== false && !changedSet.has(x.id) && !inPlan.includes(x.id))
        .sort((a, b) => RARITY_RANK[a.x.rarity] - RARITY_RANK[b.x.rarity] || a.i - b.i);
      const pick = pool[0]?.x;
      out.push(pick ? { age, baseline: card, probe: pick.id, how: `the first unchanged ${u.group} card (${pick.rarity})` } : { age, baseline: card, probe: null, how: `no unchanged ${u.group} card in ${age}: the lead picks a stand-in` });
    }
  }
  return out;
}
