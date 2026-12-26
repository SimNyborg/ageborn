/**
 * The bots' First Cut rules (the Samurai Age, `docs/design-history/item15-samurai-age.md` 4.8). This module holds the
 * book and estimate part: a ready enemy Draw troop counts ×1.5 against the bot's big hitters in the counter sample (the
 * charger's ×2 pattern), and army totals keep card values.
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

/** 4.8: a ready enemy Draw troop weighs this much in the counter sample when the bot scores a big hitter. */
export const READY_DRAW_WEIGHT_BP = 15000;

/**
 * A big hitter the First Cut punishes (4.8): a melee Heavy, a charger (Momentum), a leaper (a diver), an Epic or a
 * Legendary. Its fresh first swing meets the cut, so ready samurai in front of it weigh more.
 */
export function bigHitter(c: UnitCard | undefined): boolean {
  if (!c || c.fort !== null) return false;
  return (c.melee && c.group === 'heavy') || (c.sig?.momentum ?? null) !== null || c.diver || c.epic || c.legendary;
}

/** A seen enemy that is a ready Draw troop (its card has the cut and the sim reports it sheathed). */
export function readyDraw(u: Pick<SeenUnit, 'ready' | 'def'>): boolean {
  return u.ready === true && u.def?.sig?.draw === true;
}

/** A counter sample's weight when the bot scores `card`: ×1.5 for a ready Draw troop against a big hitter, else as given. */
export function drawWeight(weight: number, ready: boolean, card: UnitCard | undefined): number {
  return ready && bigHitter(card) ? Math.trunc((weight * READY_DRAW_WEIGHT_BP) / BP) : weight;
}
