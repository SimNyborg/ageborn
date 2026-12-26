/**
 * The art family of a card (queue item 15, design 3.7 and the drop-3 interface, section 7): the age whose art a card
 * is drawn in. Today every card's art family is its content age. In the merged build (`contentFor({ merge15: true })`)
 * the 21 ex-Cosmic units, 6 turrets and 6 forts carry `age: 'future'` in content but keep their Cosmic art, sheets
 * and puppets; this is the one place that says so, from the visual tables themselves (the puppets and fort lists are
 * keyed by art family), so a card never needs a content field for its look and art stays swappable (B5).
 *
 * `artAgesFor` widens a match's content ages to the art families its cards are drawn in (the merged Future needs
 * the Future's and the Cosmic's sheets). With live content it returns the ages unchanged.
 */
import type { AgeId, CardId } from '@/contracts/ids';
import { AGES } from './ages';
import { FORT_VISUALS, LEVY_VISUALS } from './forts';
import { AGE_PUPPETS } from './puppets';

const byCard: ReadonlyMap<CardId, AgeId> = (() => {
  const m = new Map<CardId, AgeId>();
  const add = (visualId: string, age: AgeId): void => {
    const id = visualId.replace(/^(unit|turret|fort)\./, '');
    if (!m.has(id)) m.set(id, age);
  };
  for (const age of AGES) {
    const p = AGE_PUPPETS[age];
    for (const u of p.units) add(u.id, age);
    for (const t of p.turrets) add(t.id, age);
  }
  for (const f of FORT_VISUALS) add(f.id, f.age);
  for (const l of LEVY_VISUALS) add(l.id, l.age);
  return m;
})();

/** The age whose art draws this card: its own art family, else its content age. */
export function artAgeOf(card: { id: CardId; age: AgeId }): AgeId {
  return byCard.get(card.id) ?? card.age;
}

/** The art families the cards of these content ages are drawn in (each age first, then the families it borrows). */
export function artAgesFor(ages: readonly AgeId[], cards: readonly { id: CardId; age: AgeId }[]): AgeId[] {
  const want = new Set(ages);
  const out: AgeId[] = [...ages];
  for (const c of cards) {
    if (!want.has(c.age)) continue;
    const a = artAgeOf(c);
    if (!out.includes(a)) out.push(a);
  }
  return out;
}
