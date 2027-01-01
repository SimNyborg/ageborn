/**
 * The narrator's first-time moments as the eager part of the narration needs them (`./index.ts`): the director
 * (`./director.ts`, a lazy chunk) says the lines, and the announcer stands down while one is due on its beat (P7,
 * review r1 ruling 8), which the eager part must know before the director loads.
 */
import type { CompiledContent, SaveDoc } from '@/contracts';
import type { ShowRecord } from '../capsules/capsuleFlow';

/** True when no Legendary card was owned before this show (the ones it reveals as NEW are new). */
export function firstLegendaryEver(save: SaveDoc, content: CompiledContent, record: ShowRecord): boolean {
  if (record.kind !== 'capsules') return false;
  const fresh = new Set(record.reveals.flatMap((r) => r.capsule.contents.stacks.filter((x) => x.rarity === 'legendary' && x.isNew).map((x) => x.card)));
  return Object.keys(save.collection).every((card) => content.units[card]?.rarity !== 'legendary' || fresh.has(card));
}

/** True when the show reveals a Legendary card as NEW. */
export function revealsNewLegendary(record: ShowRecord): boolean {
  return record.kind === 'capsules' && record.reveals.some((x) => x.capsule.contents.stacks.some((s) => s.rarity === 'legendary' && s.isNew));
}

/**
 * The narrator will name this show's first Legendary (`NarrationDirector.capsule`, the `firstLegendary` moment). Like
 * {@link firstVictoryAhead} it does not ask whether the voices are on: one setting switches both voices, so with them off
 * the announcer is silent anyway, and with them switched on meanwhile the narrator still names the moment alone.
 */
export function firstLegendaryDue(save: SaveDoc, content: CompiledContent, record: ShowRecord): boolean {
  return save.flags['narrator.firstLegendary'] !== true && revealsNewLegendary(record) && firstLegendaryEver(save, content, record);
}

/**
 * The narrator will name the first win if this battle is won (the Result's `firstVictory` moment, `./index.ts`: a win
 * that makes `stats.wins` 1, once per profile).
 */
export function firstVictoryAhead(save: SaveDoc): boolean {
  return save.stats.wins === 0 && save.flags['narrator.firstVictory'] !== true;
}
