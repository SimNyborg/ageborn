/**
 * The signature drops the live game does not play yet (DESIGN A18.17.13, docs/signatures/PLAN.md section 6):
 * `import { contentFor } from '@/content/drops'`.
 *
 * This module is a separate entry on purpose. It holds every drop's data, the overlays (`raw/signatures/drop<n>.ts`)
 * and the counter matrices (`generated/counters.sig<n>.json`, about 500 KB each), and the code that compiles them.
 * `src/content/index.ts` neither imports nor re-exports it, so the live game's content chunk holds none of it, and a
 * production build puts it in a lazy chunk of its own that only its importers load: tools, tests, dev pages and the
 * app's signatures preview (`src/app/sigPreview.ts`). The live game plays `content` from `@/content`, built from
 * `LIVE_OVERLAYS` (`raw/signatures/index.ts`).
 */
import type { SignatureFamily } from '@/contracts/content';
import type { AgeId, CardId } from '@/contracts/ids';
import { ALBUM, ALBUM_NO } from './album';
import { ageFlavourKey } from './ages';
import { compileContent } from './compile';
import { parseCounterFile } from './counters/matrix';
import countersSig1Json from './generated/counters.sig1.json';
import countersSig2Json from './generated/counters.sig2.json';
import { baseMetaTables, content, counterFile } from './index';
import { raw } from './raw';
import { LIVE_SIGNATURE_DROP, applyOverlays, overlaysUpTo, type SignatureOverlay } from './raw/signatures';
import { drop1 } from './raw/signatures/drop1';
import { drop2 } from './raw/signatures/drop2';
import { drop3Modern } from './raw/signatures/drop3';
import { formationNameKey, formationRuleKey, formationsIn, kwNameKey, kwRuleKey } from './raw/signatures/keys';
import type { RawContent } from './raw/types';
import { skinList } from './skins';
import type { Content, CounterFile, MetaTables } from './types';

/**
 * Every signature drop defined so far, in drop order: drop n applies on top of drops 1..n-1.
 *
 * Drop 3 (CONTENT-3, A18.17.18): its Modern half alone. `drop3Future` joins once item 15's `merge15` overlay exists
 * (C3b, PLAN-3 7a); until then `contentFor({ signatures: 3 })` leaves the Future and Cosmic as live, unsigned.
 */
export const SIGNATURE_DROPS: readonly SignatureOverlay[] = [drop1, drop2, drop3Modern];

/** The highest drop defined so far (`contentFor` accepts 0 to this). */
export const LATEST_SIGNATURE_DROP: number = SIGNATURE_DROPS.length;

/** Every drop `contentFor` accepts, 0 (no drop) to the latest defined. */
export const SIGNATURE_DROP_IDS: readonly number[] = Array.from({ length: LATEST_SIGNATURE_DROP + 1 }, (_, i) => i);

/** The overlays that make up drop `drop` (drops 1..drop, in order). Throws on a drop that is not defined. */
export function dropOverlays(drop: number): SignatureOverlay[] {
  return overlaysUpTo(drop, SIGNATURE_DROPS);
}

/**
 * The raw and meta tables with signature drops 1..`drop` applied, as patched copies (the inputs are never mutated;
 * unpatched rows are shared). Drop 0 returns the inputs themselves. Pass the tables without drops: `raw` and
 * `baseMetaTables` (the same as `metaTables` while the live game plays drop 0).
 */
export function applySignatures(rawTables: RawContent, meta: MetaTables, drop: number): { raw: RawContent; meta: MetaTables } {
  return applyOverlays(rawTables, meta, drop, SIGNATURE_DROPS);
}

/**
 * The counter matrices of drops above the live one, by drop: `generated/counters.sig<drop>.json`, written by
 * `npx tsx tools/counters.ts --signatures <drop>` (CONTENT C5). A drop without its own file uses the file of the
 * highest drop below it that has one, else the live one. Drop 2 has its own since X2 (F2, docs/signatures/PLAN-2.md
 * 8.1 item 1: generated on drop 1's F1e numbers and regenerated with every tuning commit). Drop 3 compiles with drop
 * 2's file until X3 writes `generated/counters.sig3.json` (PLAN-3 section 4: fine for building and smoke runs, not for
 * tuning).
 */
const SIGNATURE_COUNTERS: Readonly<Record<number, unknown>> = { 1: countersSig1Json, 2: countersSig2Json };

/** The counter file a drop's content compiles with (see {@link SIGNATURE_COUNTERS}). */
export function counterFileFor(drop: number): CounterFile {
  for (let d = drop; d > LIVE_SIGNATURE_DROP; d--) {
    const json = SIGNATURE_COUNTERS[d];
    if (json !== undefined) return parseCounterFile(json);
  }
  return counterFile;
}

const byDrop = new Map<number, Content>([[LIVE_SIGNATURE_DROP, content]]);

/**
 * The content of a signature drop (DESIGN A18.17.13): `{ signatures: 0 }` is the game before drop 1,
 * `{ signatures: 1 }` drop 1 (Stone, Bronze and Medieval with the Legion), `{ signatures: 2 }` drops 1 and 2
 * (Gunpowder and Industrial, and three Legendaries' showpieces), `{ signatures: 3 }` drops 1 to 3 (Modern; the merged
 * Future joins with C3b), and so on. The live drop
 * (`LIVE_SIGNATURE_DROP`) returns `content` itself; any other drop is compiled once, on its first call, and frozen.
 * Tools, tests and dev pages use it (the tools' `--signatures`, the app's `?dev=1&sig=1`); the game itself plays
 * `content`. Throws on a drop that is not defined.
 */
export function contentFor(opts: { signatures: number }): Content {
  const drop = opts.signatures;
  const hit = byDrop.get(drop);
  if (hit) return hit;
  const tables = applySignatures(raw, baseMetaTables, drop);
  const c = compileContent({ raw: tables.raw, meta: tables.meta, skins: skinList, counters: counterFileFor(drop) });
  byDrop.set(drop, c);
  return c;
}

/**
 * The flavour line key of an age in a signature drop: the drop's lore line where it has one (the Bronze line with
 * the first legions, A18.17.6), else `ageFlavourKey`.
 */
export function ageFlavourKeyFor(id: AgeId, signatures: number): string {
  let key = ageFlavourKey(id);
  for (const o of dropOverlays(signatures)) key = o.ageFlavourKeys?.[id] ?? key;
  return key;
}

/**
 * The Card Album of a signature drop: `ALBUM` with the cards each drop up to `drop` appends (drop 1: the Legion,
 * No. 321). Drop 0 is `ALBUM` itself. Throws on a drop that is not defined.
 */
export function albumFor(drop: number): readonly CardId[] {
  const extra = dropOverlays(drop).flatMap((o) => o.album ?? []);
  return extra.length === 0 ? ALBUM : [...ALBUM, ...extra];
}

/** Album numbers of a signature drop's album ({@link albumFor}); drop 0 is `ALBUM_NO` itself. */
export function albumNoFor(drop: number): Readonly<Record<CardId, number>> {
  const list = albumFor(drop);
  return list === ALBUM ? ALBUM_NO : Object.freeze(Object.fromEntries(list.map((id, i) => [id, i + 1])));
}

/** The lore-line keys a drop points at instead of an age's flavour line (A18.17.6). */
export function dropFlavourKeys(drop: number): string[] {
  const keys: string[] = [];
  for (const o of dropOverlays(drop)) for (const k of Object.values(o.ageFlavourKeys ?? {}) as (string | undefined)[]) if (k) keys.push(k);
  return keys;
}

/** A signature variant's chip name (`kw.<family>.<variant>.name`, drop 3, A18.17.18). */
export function kwVariantNameKey(family: SignatureFamily, variant: string): string {
  return `kw.${family}.${variant}.name`;
}

/** A signature variant's one-line rule (`kw.<family>.<variant>.rule`, drop 3, A18.17.18). */
export function kwVariantRuleKey(family: SignatureFamily, variant: string): string {
  return `kw.${family}.${variant}.rule`;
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
    // Drop 3 (A18.17.18): a variant's own chip and rule. Flying's variants keep the Flying chip and rule: their chip key
    // exists (the chip reads it for every variant) and says "Flying"; the field otherwise only feeds the count
    if (s.variant !== undefined) {
      keys.add(kwVariantNameKey(s.family, s.variant));
      if (s.family !== 'flying') keys.add(kwVariantRuleKey(s.family, s.variant));
    }
  }
  for (const k of formationsIn(c)) keys.add(formationNameKey(k)).add(formationRuleKey(k));
  for (const k of dropFlavourKeys(drop)) keys.add(k);
  return [...keys].sort();
}
