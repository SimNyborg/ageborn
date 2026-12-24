/**
 * What a card's keyword chips show (DESIGN A18.17.9, queue items 51 and 52): its signature family and the formations
 * its role joins. Pure; it reads only the content's own fields, so a card without a `signature` (every live card
 * until the switch-on, A18.17.13) has no chip and no screen changes.
 *
 * The string keys and the role table mirror `src/content/raw/signatures/keys.ts` (the content test proves they
 * agree): the UI imports nothing from the drops' overlay modules, so they never reach the boot bundle.
 */
import type { CardId, CompiledContent, FormationKind, FormationRole, SignatureFamily, UnitDef } from '@/contracts';

/** A family's chip name (`kw.<family>.name`). */
export function kwName(family: SignatureFamily): string {
  return `kw.${family}.name`;
}

/** A family's one-line rule, shown when the chip is tapped (`kw.<family>.rule`). */
export function kwRule(family: SignatureFamily): string {
  return `kw.${family}.rule`;
}

/** A formation's name (`formation.<kind>.name`). */
export function formationName(kind: FormationKind): string {
  return `formation.${kind}.name`;
}

/** A formation's one-line rule (`formation.<kind>.rule`). */
export function formationRule(kind: FormationKind): string {
  return `formation.${kind}.rule`;
}

/** The formations each role can join (A18.17.5), as `FORMATIONS_OF_ROLE` in the content. */
export const ROLE_FORMATIONS: Readonly<Record<FormationRole, readonly FormationKind[]>> = {
  cover: ['shieldWall', 'phalanx'],
  shove: ['phalanx'],
  reach: ['phalanx'],
  charger: ['wedge'],
  beast: ['pack'],
  line: ['firingLine', 'square'],
};

/** The link formations in their priority order (A18.17.5). */
const LINK_KINDS: readonly Exclude<FormationKind, 'testudo'>[] = ['square', 'shieldWall', 'phalanx', 'firingLine', 'wedge', 'pack'];

type Links = Partial<Record<Exclude<FormationKind, 'testudo'>, unknown>>;

/** The link formations a content switches on (its `economy.formation.links`). */
function linksOn(c: Pick<CompiledContent, 'economy'>): FormationKind[] {
  const links = c.economy.formation?.links as Links | undefined;
  return links ? LINK_KINDS.filter((k) => links[k] !== undefined) : [];
}

/** What the chips of one card show: its family, and the formations it joins in this content (front first). */
export interface CardKeywords {
  family: SignatureFamily | null;
  formations: FormationKind[];
}

/**
 * The chips of a unit card, or null for a card that shows none (no signature and no formation role, or not a unit).
 * The Legion's testudo is its signature family; its role chip lists the link formations its role joins, except one
 * its family already names (a Fusilier's family is the Firing Line: its role chip says "Forms: Square", drop 2).
 */
export function unitKeywords(c: Pick<CompiledContent, 'economy'>, def: Pick<UnitDef, 'signature' | 'formation'> | undefined): CardKeywords | null {
  if (!def) return null;
  const family = def.signature?.family ?? null;
  const on = def.formation ? linksOn(c) : [];
  const formations = def.formation ? ROLE_FORMATIONS[def.formation].filter((k) => on.includes(k) && k !== family) : [];
  return family === null && formations.length === 0 ? null : { family, formations };
}

/** {@link unitKeywords} by card id (turrets, powers, forts and unknown ids have none). */
export function cardKeywords(c: Pick<CompiledContent, 'economy' | 'units'>, id: CardId): CardKeywords | null {
  const u = c.units[id];
  return u && !u.fort ? unitKeywords(c, u) : null;
}

/** The families the content's cards carry, in the content's card order (the Collection's keyword filter). */
export function familiesIn(c: Pick<CompiledContent, 'units'> & { order?: { units?: readonly CardId[] } }): SignatureFamily[] {
  const out: SignatureFamily[] = [];
  const ids = c.order?.units ?? Object.keys(c.units);
  for (const id of ids) {
    const f = c.units[id]?.signature?.family;
    if (f && !out.includes(f)) out.push(f);
  }
  return out;
}

/** The families whose Info preview has a beat of its own (A18.17.9), as render's showcase `BEAT_FAMILIES`. */
export const BEAT_FAMILIES: readonly SignatureFamily[] = [
  'momentum',
  'cover',
  'hardened',
  'shatter',
  'shove',
  'aimedShot',
  'raider',
  'warCry',
  'testudo',
  // drop 2 (A18.17.17)
  'burn',
  'focus',
  'backstep',
  'tunnel',
  'overrun',
  'rampage',
  'spotting',
  'firingLine',
];

/** One part of a card's signature move, as its caption names it: the family's beat, then the formation. */
export type SignaturePart = { family: SignatureFamily } | { formation: FormationKind };

/**
 * The parts of a troop's signature move in the card detail's showcase, in order (render's `SigShow.parts`; a test
 * proves they agree): the family when it has a beat, then the first formation its role joins. Empty for a card without
 * one (every live card), a flyer or a non-troop.
 */
export function signatureParts(c: Pick<CompiledContent, 'economy' | 'units'>, id: CardId): SignaturePart[] {
  const u = c.units[id];
  if (!u || u.fort || u.tags.includes('air')) return [];
  const k = unitKeywords(c, u);
  if (!k) return [];
  const out: SignaturePart[] = [];
  if (k.family && BEAT_FAMILIES.includes(k.family)) out.push({ family: k.family });
  const f = k.formations[0];
  if (f) out.push({ formation: f });
  return out;
}
