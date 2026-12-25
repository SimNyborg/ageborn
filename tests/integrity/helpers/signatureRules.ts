/**
 * The integrity rules of the signature drops as pure functions over card rows, so the tests can prove each rule on
 * hand-made rows before they read the real drops (lesson: a check that cannot fail proves nothing).
 *
 * - The family rule (A18.17.1, amended by drop 3, A18.17.18 "Signature variants"): no two cards of one age share a
 *   family, unless each of them carries its own, different `variant`. Flying keeps its old exception (its gunship,
 *   carpet bomber and dive bomber may repeat with or without the field); there the field only feeds the count.
 * - The count (A18.17.2): an age uses at least 20 signatures, a signature being a family plus its variant (drop 3:
 *   Modern has 20 signatures over 19 families, the merged Future 40 over 38).
 * - The vanguard rule (A2.4, A18.17.18 "Raider and overrun safeguards"): no age's vanguard is a raider or an
 *   overrunner, because either would run past the front it is meant to open.
 */
import type { AbilityDef, CardId, SignatureFamily, UnitDef } from '../../../src/contracts';
import { kwChipKeys } from '../../../src/content';

/** A18.17.1: the one family that may appear more than once in an age without distinct variants. */
export const REPEATABLE: ReadonlySet<SignatureFamily> = new Set<SignatureFamily>(['flying']);

/** A18.17.2: every age uses at least this many distinct signatures (family plus variant). */
export const MIN_SIGNATURES = 20;

/** The rows the family rule reads. */
export interface SigRow {
  id: CardId;
  family: SignatureFamily;
  variant?: string | undefined;
}

/** A signature's identity: its family plus its variant (`heal:mend`), or the family alone. */
export const signatureKey = (r: Pick<SigRow, 'family' | 'variant'>): string =>
  r.variant === undefined ? r.family : `${r.family}:${r.variant}`;

/** One breach of the family rule. */
export interface FamilyBreach {
  family: SignatureFamily;
  ids: CardId[];
  why: 'plain repeat' | 'same variant';
}

/**
 * The family rule over one age's collectable cards: every family outside `REPEATABLE` that more than one card uses
 * must have a variant on each of those cards, and the variants must differ. Returns the breaches (empty = the age
 * passes), sorted by family.
 */
export function familyBreaches(rows: readonly SigRow[]): FamilyBreach[] {
  const by = new Map<SignatureFamily, SigRow[]>();
  for (const r of rows) by.set(r.family, [...(by.get(r.family) ?? []), r]);
  const out: FamilyBreach[] = [];
  for (const [family, rs] of [...by.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (rs.length < 2 || REPEATABLE.has(family)) continue;
    const ids = rs.map((r) => r.id);
    if (rs.some((r) => r.variant === undefined)) {
      out.push({ family, ids, why: 'plain repeat' });
      continue;
    }
    if (new Set(rs.map((r) => r.variant)).size < rs.length) out.push({ family, ids, why: 'same variant' });
  }
  return out;
}

/** The number of distinct signatures (family plus variant) in one age's rows. */
export const signatureCount = (rows: readonly SigRow[]): number => new Set(rows.map(signatureKey)).size;

/** The number of distinct families in one age's rows. */
export const familyCount = (rows: readonly SigRow[]): number => new Set(rows.map((r) => r.family)).size;

/** The vanguard rule's two exclusions: why `def` may not march as a vanguard, or null when it may. */
export function vanguardBreach(def: Pick<UnitDef, 'abilities'>): 'raider' | 'overrunner' | null {
  const kinds = new Set(def.abilities.map((a: AbilityDef) => a.kind));
  if (kinds.has('raider')) return 'raider';
  if (kinds.has('overrun')) return 'overrunner';
  return null;
}

/**
 * The chip strings of a variant (A18.17.18: `kw.<family>.<variant>.name` and `.rule`), as CONTENT-3's `kwChipKeys`
 * gives them to the screens, or null: a plain card, or a variant that reads its family's chip (Flying: the Sky
 * Fortress's `carpet` only feeds the count), so the family's own check covers it.
 */
export function variantChipKeys(r: Pick<SigRow, 'family' | 'variant'>): readonly string[] | null {
  if (r.variant === undefined) return null;
  const chip = kwChipKeys(r);
  const plain = kwChipKeys({ family: r.family });
  return chip.name === plain.name && chip.rule === plain.rule ? null : [chip.name, chip.rule];
}

/** The variant rows whose chip strings are missing from `table` (a flat string table), as `<id>: <key>`, sorted. */
export function missingVariantKeys(rows: readonly SigRow[], table: Readonly<Record<string, string>>): string[] {
  return rows
    .flatMap((r) => (variantChipKeys(r) ?? []).filter((key) => !Object.hasOwn(table, key)).map((key) => `${r.id}: ${key}`))
    .sort();
}
