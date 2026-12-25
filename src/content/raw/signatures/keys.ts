/**
 * String keys of the signature drops (DESIGN A18.17.9): the keyword chips and the formations (`signatureStringKeys`
 * in `src/content/drops.ts` lists every key a drop's content references). The strings live in
 * `src/i18n/content.en.json` (English now, Danish in v1.1); the screens show them only for cards whose content has a
 * `signature` (or a `formation` role), which the live content gets only at the switch-on (A18.17.13).
 */
import type { FormationKind, FormationRole, SignatureDef, SignatureFamily } from '@/contracts/content';
import type { Content } from '../../types';

/** A family's keyword chip name (`kw.<family>.name`). */
export function kwNameKey(family: SignatureFamily): string {
  return `kw.${family}.name`;
}

/** A family's one-line rule, shown when the chip is tapped (`kw.<family>.rule`). */
export function kwRuleKey(family: SignatureFamily): string {
  return `kw.${family}.rule`;
}

/**
 * The chip a signature shows: its name key and its rule key (drop 3, A18.17.18 "Signature variants"). A variant outside
 * Flying (Heal `repair`/`mend`, Summon `decoys`/`brood`) has its own chip, `kw.<family>.<variant>.name` and `.rule`;
 * Flying keeps its old exception and its chip, its variant only feeds the signature count, so a Flying variant and a
 * card without a variant read the family's keys. `signatureStringKeys` and the screens both call this.
 */
export function kwChipKeys(signature: Pick<SignatureDef, 'family' | 'variant'>): { name: string; rule: string } {
  const { family, variant } = signature;
  if (variant === undefined || family === 'flying') return { name: kwNameKey(family), rule: kwRuleKey(family) };
  return { name: `kw.${family}.${variant}.name`, rule: `kw.${family}.${variant}.rule` };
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
