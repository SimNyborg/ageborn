/**
 * The bots' First Cut rules (the Samurai Age, `docs/design-history/item15-samurai-age.md` 4.8). This module holds the
 * book and estimate part: a ready enemy Draw troop counts ×1.5 as strong against the bot's big hitters in the counter
 * term (their cell against it is divided by 1.5, so a ready samurai in front lowers a big hitter's score), and army
 * totals keep card values.
 *
 * Same commands and public information as a player (A7.1): the rules read the card's `SigCard.draw` (never a card id)
 * and the sim's public `Observation.units[].ready` (a sheathed Draw troop). No content without the age has a Draw card
 * (`CardBook.drawActive` false) and the sim reports `ready` only for Draw troops, so nothing here moves a score there.
 *
 * Scores in bp.
 */
import type { CardId } from '@/contracts';
import { BP, TICKS_PER_SECOND } from '@/core';
import type { CardBook, UnitCard } from './book';
import type { SeenUnit } from './view';

/** The First Cut's rules are on for this content: a card has the `draw` ability (false on every content without the age). */
export function drawOn(book: CardBook): boolean {
  return book.drawActive;
}

/**
 * 4.8: a ready enemy Draw troop counts ×1.5 as strong against a big hitter. This is the divisor on the big hitter's
 * counter cell against it (not a sample weight: the weight stays the threat value), so 8,005 becomes 5,336 for the
 * Stirrup Spear.
 */
export const READY_DRAW_CUT_BP = 15000;

/**
 * A big hitter the First Cut punishes (4.8: "Heavy, charger, leaper or Legendary"): a ground melee troop that is a
 * Heavy, a charger (Momentum), a leaper (a diver), an Epic or a Legendary. Its fresh first swing meets the cut. Ranged
 * and air troops never step into a samurai's reach, so no Epic or Legendary of theirs counts (`melee` leaves out forts,
 * air, support followers and attacks with range from `meleeRangeLu`). Melee siege troops do count, `siegeOnly` ones
 * (the Wall Miners, the Battering Ram) among them: a siege troop still swings at a troop that blocks it (`targeting.ts`),
 * so a samurai in its way meets its first swing with the cut.
 */
export function bigHitter(c: UnitCard | undefined): boolean {
  if (!c || !c.melee) return false;
  return c.group === 'heavy' || (c.sig?.momentum ?? null) !== null || c.diver || c.epic || c.legendary;
}

/** A seen enemy that is a ready Draw troop (its card has the cut and the sim reports it sheathed). */
export function readyDraw(u: Pick<SeenUnit, 'ready' | 'def'>): boolean {
  return u.ready === true && u.def?.sig?.draw === true;
}

/**
 * The counter cell of `card` against a sampled enemy, bp: divided by 1.5 ({@link READY_DRAW_CUT_BP}) against a ready
 * Draw troop when `card` is a big hitter, else as given. The sample's weight stays the troop's threat value, so the
 * score of a big hitter falls with ready samurai in front, and every other card's is unchanged.
 */
export function drawCell(cell: number, ready: boolean, card: UnitCard | undefined): number {
  return ready && bigHitter(card) ? Math.trunc((cell * BP) / READY_DRAW_CUT_BP) : cell;
}

/** Bait before the hit (4.8, tier V+): the longest the bot delays a big hitter's train for the bait, ticks (3 s). */
export const CUT_BAIT_WAIT_TICKS = 3 * TICKS_PER_SECOND;
/** After a bait episode ends, the rule rests this long before it starts again, ticks. */
export const CUT_REST_TICKS = 6 * TICKS_PER_SECOND;
/** Playing the First Cut (4.8, tier VII+): Hold while this many enemy chargers or leapers are scouted. */
export const CUT_HOLD_CHARGERS = 2;

/** A tray slot as the rules read it (`View.tray`). */
export interface CutSlot {
  slot: number;
  card: UnitCard;
}

/**
 * The bait (4.8, as the bait check picks it, 4.10): the cheapest Common melee troop with a cost and an attack-0 reach no
 * longer than the ready Draw troops' (`reach`, milli-lu), neither a raider, a Draw troop nor a big hitter, ties by id. Null when the
 * tray has none (or the book has no rarities: `UnitCard.common` is set only where the First Cut is in play). Pure.
 */
export function cutBaitSlot<T extends CutSlot>(tray: readonly T[], reach: number): T | null {
  let best: T | null = null;
  for (const x of tray) {
    const c = x.card;
    if (c.common !== true || c.cost <= 0 || !c.melee || c.air || c.levy || c.fort !== null || c.range > reach) continue;
    // nor a big hitter: the bait takes the cut so a big hitter does not (with a Heavy as its own bait, nothing is gained)
    if (c.sig?.raider === true || c.sig?.draw === true || bigHitter(c)) continue;
    if (!best || c.cost < best.card.cost || (c.cost === best.card.cost && c.id < best.card.id)) best = x;
  }
  return best;
}

/** A ground melee charger (Momentum) or leaper (a diver): what the Hold of 4.8's "Playing the First Cut" waits for. */
export function chargerOrLeaper(c: UnitCard | undefined): boolean {
  return !!c && c.melee && !c.air && ((c.sig?.momentum ?? null) !== null || c.diver);
}

/** The seen enemies that are ready Draw troops (own frame order kept). */
export function readyDraws<U extends Pick<SeenUnit, 'ready' | 'def'>>(foes: readonly U[]): U[] {
  return foes.filter(readyDraw);
}

/**
 * The state of bait before the hit (4.8): an episode starts when the bot's best train is a big hitter while enemy
 * Draw troops are ready; it remembers those troops, the bait and how many of the bait card the bot had, and ends when
 * one of them is seen drawn (`ready` false while it lives), none is ready any more, or {@link CUT_BAIT_WAIT_TICKS} pass.
 */
export interface CutBaitState {
  since: number;
  ids: readonly number[];
  bait: CardId;
  /** The bait card's units on the lane plus in the queue when the episode began: one more means it was trained. */
  baitCount: number;
}

/** The bait card's units on the lane and in the queue. Pure. */
export function baitCountOf(mine: readonly Pick<SeenUnit, 'card'>[], queue: readonly CardId[], bait: CardId): number {
  return mine.filter((u) => u.card === bait).length + queue.filter((c) => c === bait).length;
}

/** How a bait episode ended (the firing rows count each, ruling 4 on push 37's review). */
export type CutBaitEnd = 'drawn' | 'none' | 'wait';

/**
 * How the episode ends now, or null while it runs: a remembered Draw troop is seen drawn (`drawn`), else none is ready
 * (`none`), else the wait ran out (`wait`). Pure.
 */
export function cutBaitEnd(st: CutBaitState, foes: readonly Pick<SeenUnit, 'id' | 'ready' | 'def'>[], now: number): CutBaitEnd | null {
  if (foes.some((u) => st.ids.includes(u.id) && u.ready !== true)) return 'drawn';
  if (!foes.some(readyDraw)) return 'none';
  return now - st.since >= CUT_BAIT_WAIT_TICKS ? 'wait' : null;
}

/** The episode is over: a remembered Draw troop is seen drawn, none is ready, or the wait ran out. Pure. */
export function cutBaitOver(st: CutBaitState, foes: readonly Pick<SeenUnit, 'id' | 'ready' | 'def'>[], now: number): boolean {
  return cutBaitEnd(st, foes, now) !== null;
}

/**
 * A bot's bait episodes and how they ended, for the tools (behaviour never reads it). `cut`: cut short by an urgent,
 * siege, all-in or age-uncertain decision. An episode still running when the match ends has no ending, so
 * episodes = drawn + none + wait + cut + (0 or 1).
 */
export interface CutBaitTally {
  episodes: number;
  drawn: number;
  none: number;
  wait: number;
  cut: number;
}

/** The enemy chargers and leapers scouted on the lane (4.8 "Playing the First Cut"). Pure. */
export function scoutedChargers(foes: readonly Pick<SeenUnit, 'def' | 'summoned' | 'levy'>[]): number {
  return foes.filter((u) => !u.levy && chargerOrLeaper(u.def)).length;
}

/** The bot fields the First Cut itself: a Draw troop of its own on the lane or a Draw card in its tray. Pure. */
export function fieldsDraw(mine: readonly Pick<SeenUnit, 'def'>[], tray: readonly CutSlot[]): boolean {
  return mine.some((u) => u.def?.sig?.draw === true) || tray.some((x) => x.card.sig?.draw === true);
}

/**
 * Playing the First Cut (4.8, VII+): Hold while the bot fields a Draw troop and {@link CUT_HOLD_CHARGERS} or more enemy
 * chargers or leapers are scouted, so its samurai stay ready for the charge. Pure.
 */
export function cutHoldWanted(mine: readonly Pick<SeenUnit, 'def'>[], tray: readonly CutSlot[], foes: readonly Pick<SeenUnit, 'def' | 'summoned' | 'levy'>[]): boolean {
  return fieldsDraw(mine, tray) && scoutedChargers(foes) >= CUT_HOLD_CHARGERS;
}
