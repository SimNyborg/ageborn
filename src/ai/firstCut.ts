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
import { BP } from '@/core';
import type { CardBook, UnitCard } from './book';
import type { SeenUnit } from './view';

/** The First Cut's rules are on for this content: a card has the `draw` ability (false on every content without the age). */
export function drawOn(book: CardBook): boolean {
  return book.drawActive;
}

/**
 * 4.8: a ready enemy Draw troop counts this much as strong against a big hitter: the big hitter's counter cell against
 * it is divided by it (×1.5, so 8,005 becomes 5,336 for the Stirrup Spear).
 */
export const READY_DRAW_WEIGHT_BP = 15000;

/**
 * A big hitter the First Cut punishes (4.8: "Heavy, charger, leaper or Legendary"): a ground melee troop that is a
 * Heavy, a charger (Momentum), a leaper (a diver), an Epic or a Legendary. Its fresh first swing meets the cut. Ranged,
 * siege and air troops never step into a samurai's reach, so no Epic or Legendary of theirs counts (`melee` already
 * leaves out air and support followers).
 */
export function bigHitter(c: UnitCard | undefined): boolean {
  if (!c || c.fort !== null || !c.melee) return false;
  return c.group === 'heavy' || (c.sig?.momentum ?? null) !== null || c.diver || c.epic || c.legendary;
}

/** A seen enemy that is a ready Draw troop (its card has the cut and the sim reports it sheathed). */
export function readyDraw(u: Pick<SeenUnit, 'ready' | 'def'>): boolean {
  return u.ready === true && u.def?.sig?.draw === true;
}

/**
 * The counter cell of `card` against a sampled enemy, bp: divided by 1.5 ({@link READY_DRAW_WEIGHT_BP}) against a ready
 * Draw troop when `card` is a big hitter, else as given. The sample's weight stays the troop's threat value, so the
 * score of a big hitter falls with ready samurai in front, and every other card's is unchanged.
 */
export function drawCell(cell: number, ready: boolean, card: UnitCard | undefined): number {
  return ready && bigHitter(card) ? Math.trunc((cell * BP) / READY_DRAW_WEIGHT_BP) : cell;
}
