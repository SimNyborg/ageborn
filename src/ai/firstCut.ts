/**
 * The bots' First Cut rules (the Samurai Age, `docs/design-history/item15-samurai-age.md` 4.8). This module holds the
 * book part: which cards the cut punishes (`bigHitter`), which seen troops are ready Draw troops, and the VII+ Hold.
 * The counter term adds no weight for a ready Draw troop: the matrix is measured with the cut live (ruling on push 43's
 * question 2, which removed the ×1.5 hint); army totals keep card values.
 *
 * Same commands and public information as a player (A7.1): the rules read the card's `SigCard.draw` (never a card id)
 * and the sim's public `Observation.units[].ready` (a sheathed Draw troop). No content without the age has a Draw card
 * (`CardBook.drawActive` false) and the sim reports `ready` only for Draw troops, so nothing here moves a score there.
 *
 * Scores in bp.
 */
import type { CardBook, UnitCard } from './book';
import type { SeenUnit } from './view';

/** The First Cut's rules are on for this content: a card has the `draw` ability (false on every content without the age). */
export function drawOn(book: CardBook): boolean {
  return book.drawActive;
}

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
