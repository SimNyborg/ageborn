/**
 * String keys of the signature drops (DESIGN A18.17.9): the keyword chips, the formations and every key a drop's
 * content references. The strings live in `src/i18n/content.en.json` (English now, Danish in v1.1); the screens
 * show them only for cards whose content has a `signature` (or a `formation` role), which the live content gets
 * only at the switch-on (A18.17.13).
 */
import type { FormationKind, FormationRole, SignatureFamily } from '@/contracts/content';
import type { Content } from '../../types';
import { overlaysUpTo } from './index';

/** A family's keyword chip name (`kw.<family>.name`). */
export function kwNameKey(family: SignatureFamily): string {
  return `kw.${family}.name`;
}

/** A family's one-line rule, shown when the chip is tapped (`kw.<family>.rule`). */
export function kwRuleKey(family: SignatureFamily): string {
  return `kw.${family}.rule`;
}

/** A formation's name (`formation.<kind>.name`). */
export function formationNameKey(kind: FormationKind): string {
  return `formation.${kind}.name`;
}

/** A formation's one-line rule (`formation.<kind>.rule`). */
export function formationRuleKey(kind: FormationKind): string {
  return `formation.${kind}.rule`;
}

/**
 * The formations each role can join (A18.17.5), for the "Forms: ..." chip: a Cover troop walls up and fronts a
 * Phalanx, a Shove troop fronts a Phalanx, a Reach troop is its spear, chargers form a Wedge, beasts a Pack, line
 * troops a Firing Line and a Square (drop 2).
 */
export const FORMATIONS_OF_ROLE: Readonly<Record<FormationRole, readonly FormationKind[]>> = {
  cover: ['shieldWall', 'phalanx'],
  shove: ['phalanx'],
  reach: ['phalanx'],
  charger: ['wedge'],
  beast: ['pack'],
  line: ['firingLine', 'square'],
};

/** The formations a content switches on: those in its link table, and the testudo when a card has one. */
export function formationsIn(c: Pick<Content, 'economy' | 'units'>): FormationKind[] {
  const links = c.economy.formation?.links;
  const kinds: FormationKind[] = [];
  if (Object.values(c.units).some((u) => u.abilities.some((a) => a.kind === 'testudo'))) kinds.push('testudo');
  if (links) for (const k of ['square', 'shieldWall', 'phalanx', 'firingLine', 'wedge', 'pack'] as const) if (links[k]) kinds.push(k);
  return kinds;
}

/** The formations a role joins in a content (the "Forms: ..." chip; only those switched on). */
export function formationsOfRole(c: Pick<Content, 'economy' | 'units'>, role: FormationRole): FormationKind[] {
  const on = formationsIn(c);
  return FORMATIONS_OF_ROLE[role].filter((k) => on.includes(k));
}

/** The lore-line keys a drop points at instead of an age's flavour line (A18.17.6). */
export function dropFlavourKeys(drop: number): string[] {
  const keys: string[] = [];
  for (const o of overlaysUpTo(drop)) for (const k of Object.values(o.ageFlavourKeys ?? {}) as (string | undefined)[]) if (k) keys.push(k);
  return keys;
}

/**
 * Every string key a signature drop's content references beyond the live content's own kinds of key: each signature
 * card's name, card text, "Strong:" and "Weak:" lines, the keyword of every family in use, the formations switched
 * on and the drop's lore lines. Sorted, without duplicates.
 */
export function signatureStringKeys(c: Pick<Content, 'economy' | 'units'>, drop: number): string[] {
  const keys = new Set<string>();
  for (const u of Object.values(c.units)) {
    const s = u.signature;
    if (!s) continue;
    keys.add(u.nameKey).add(u.descKey).add(s.strongKey).add(s.weakKey).add(kwNameKey(s.family)).add(kwRuleKey(s.family));
  }
  for (const k of formationsIn(c)) keys.add(formationNameKey(k)).add(formationRuleKey(k));
  for (const k of dropFlavourKeys(drop)) keys.add(k);
  return [...keys].sort();
}
