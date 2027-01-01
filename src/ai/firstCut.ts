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


/** Playing the First Cut (4.8, tier VII+): Hold while this many enemy chargers or leapers are scouted. */
export const CUT_HOLD_CHARGERS = 2;

/** A tray slot as the rules read it (`View.tray`). */
export interface CutSlot {
  slot: number;
  card: UnitCard;
}

/** A ground melee charger (Momentum) or leaper (a diver): what the Hold of 4.8's "Playing the First Cut" waits for. */
export function chargerOrLeaper(c: UnitCard | undefined): boolean {
  return !!c && c.melee && !c.air && ((c.sig?.momentum ?? null) !== null || c.diver);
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
