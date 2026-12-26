/**
 * What a card's keyword chips show (DESIGN A18.17.9, queue items 51 and 52): its signature family and the formations
 * its role joins. Pure; it reads only the content's own fields, so a card without a `signature` (every live card
 * until the switch-on, A18.17.13) has no chip and no screen changes.
 *
 * The string keys and the role table mirror `src/content/raw/signatures/keys.ts` (the content test proves they
 * agree): the UI imports nothing from the drops' overlay modules, so they never reach the boot bundle. The one
 * content helper it calls is `kwChipKeys` (which variant a chip reads), from the same pure keys module.
 */
import type { CardId, CompiledContent, FormationKind, FormationRole, SignatureFamily, UnitDef } from '@/contracts';
// type-only imports inside, and already in the content barrel: no drop data reaches the boot bundle through it
import { kwChipKeys } from '@/content/raw/signatures/keys';

/**
 * A chip's name: the family's (`kw.<family>.name`), or its variant's (`kw.<family>.<variant>.name`, drop 3,
 * A18.17.18) when the chip reads one ({@link chipVariant}).
 */
export function kwName(family: SignatureFamily, variant?: string | null): string {
  return variant ? `kw.${family}.${variant}.name` : `kw.${family}.name`;
}

/** A chip's one-line rule, shown when the chip is tapped (`kw.<family>.rule`, or `kw.<family>.<variant>.rule`). */
export function kwRule(family: SignatureFamily, variant?: string | null): string {
  return variant ? `kw.${family}.${variant}.rule` : `kw.${family}.rule`;
}

/**
 * The variant a signature's chip reads, or null (no variant, or a family that keeps its plain chip). The choice is the
 * content's (`kwChipKeys`, the lead's ruling PLAN-3 14.1): Flying's `carpet` still reads "Flying", which tells a player
 * only attacks that hit air reach it; there the variant only feeds the integrity count.
 */
export function chipVariant(sig: { family: SignatureFamily; variant?: string } | undefined): string | null {
  if (!sig?.variant) return null;
  return kwChipKeys(sig).name === kwName(sig.family) ? null : sig.variant;
}

/**
 * A chip's key in the Collection's filter: the family, or `<family>.<variant>` for a variant chip, so the album lists
 * "Repair" and "Mend" apart from the drop-1 and drop-2 healers' "Heal".
 */
export type KeywordKey = string;

/** The filter key of a signature's chip ({@link KeywordKey}), or null for a card without a signature. */
export function keywordKey(sig: { family: SignatureFamily; variant?: string } | undefined): KeywordKey | null {
  if (!sig) return null;
  const v = chipVariant(sig);
  return v ? `${sig.family}.${v}` : sig.family;
}

/** The family and variant of a filter key. */
export function parseKeywordKey(k: KeywordKey): { family: SignatureFamily; variant: string | null } {
  const dot = k.indexOf('.');
  return dot < 0 ? { family: k as SignatureFamily, variant: null } : { family: k.slice(0, dot) as SignatureFamily, variant: k.slice(dot + 1) };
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
  /** The variant its chip reads (drop 3: Repair, Mend, Decoys, Brood; {@link chipVariant}), absent for a plain chip. */
  variant?: string;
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
  if (family === null && formations.length === 0) return null;
  const variant = chipVariant(def.signature);
  return variant ? { family, variant, formations } : { family, formations };
}

/** {@link unitKeywords} by card id (turrets, powers, forts and unknown ids have none). */
export function cardKeywords(c: Pick<CompiledContent, 'economy' | 'units'>, id: CardId): CardKeywords | null {
  const u = c.units[id];
  return u && !u.fort ? unitKeywords(c, u) : null;
}

/**
 * The chips the content's cards carry, by filter key ({@link KeywordKey}), in the content's card order (the
 * Collection's keyword filter): a variant chip apart from its family's plain one.
 */
export function keywordsIn(c: Pick<CompiledContent, 'units'> & { order?: { units?: readonly CardId[] } }): KeywordKey[] {
  const out: KeywordKey[] = [];
  const ids = c.order?.units ?? Object.keys(c.units);
  for (const id of ids) {
    const k = keywordKey(c.units[id]?.signature);
    if (k && !out.includes(k)) out.push(k);
  }
  return out;
}

/** The families the content's cards carry, in the content's card order. */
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
  // drop 3 (A18.17.18)
  'fuse',
  'dive',
];

/** The families a flyer's beat can stage (drop 3: the dive, a drone's Heal variant), as render's `AIR_BEAT_FAMILIES`. */
export const AIR_BEAT_FAMILIES: readonly SignatureFamily[] = ['dive', 'heal'];

/** The cycles a primed card's own beat spends on a bait (drop 3), as render's `PRIMED_ABILITIES`. */
export const PRIMED_ABILITIES: readonly string[] = ['emp', 'timeStop', 'dive'];

/**
 * One part of a card's signature move, as its caption names it: the family's beat (with its variant when the beat
 * stages one, drop 3), then the formation.
 */
export type SignaturePart = { family: SignatureFamily; variant?: string } | { formation: FormationKind };

/**
 * Whether a family gets a beat in the Info preview: a family with a beat of its own, a Heal variant (its tag scene),
 * or a primed card's bait when its family has none (drop 3, A18.17.18; render's `signatureShow` applies the same rules).
 */
function hasBeat(u: Pick<UnitDef, 'signature' | 'abilities'>, family: SignatureFamily): boolean {
  if (BEAT_FAMILIES.includes(family)) return true;
  if (family === 'heal' && u.signature?.variant) return true;
  return u.signature?.primed === true && u.abilities.some((a) => PRIMED_ABILITIES.includes(a.kind));
}

/**
 * The parts of a troop's signature move in the card detail's showcase, in order (render's `SigShow.parts`; a test
 * proves they agree): the family when it has a beat, then the first formation its role joins. Empty for a card without
 * one (every live card), a flyer or a non-troop.
 */
export function signatureParts(c: Pick<CompiledContent, 'economy' | 'units'>, id: CardId): SignaturePart[] {
  const u = c.units[id];
  if (!u || u.fort) return [];
  const air = u.tags.includes('air');
  // a flyer stages only a dive or a drone's Heal variant (drop 3), and never a formation
  if (air && !(u.signature && AIR_BEAT_FAMILIES.includes(u.signature.family))) return [];
  const k = unitKeywords(c, u);
  if (!k) return [];
  const out: SignaturePart[] = [];
  if (k.family && hasBeat(u, k.family)) out.push(k.family === 'heal' && k.variant ? { family: k.family, variant: k.variant } : { family: k.family });
  const f = air ? undefined : k.formations[0];
  if (f) out.push({ formation: f });
  return out;
}
