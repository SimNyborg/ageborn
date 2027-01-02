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
import type { AgeId, CardId } from '@/contracts/ids';
import { ALBUM, ALBUM_NO } from './album';
import { ageFlavourKey } from './ages';
import { compileContent } from './compile';
import { parseCounterFile } from './counters/matrix';
import countersSig0Json from './generated/counters.sig0.json';
import countersSig1Json from './generated/counters.sig1.json';
import countersSig2Json from './generated/counters.sig2.json';
import countersM15Sig2Json from './generated/counters.m15.sig2.json';
import countersShogunSig2Json from './generated/counters.shogun.sig2.json';
import { baseMetaTables, content, counterFile } from './index';
import { raw } from './raw';
import { LIVE_SIGNATURE_DROP, applyOverlay, applyOverlays, overlaysUpTo, type SignatureOverlay } from './raw/signatures';
import { drop1 } from './raw/signatures/drop1';
import { drop2 } from './raw/signatures/drop2';
import { applyMerge15, MERGE15_AGE_KEYS, MERGE15_INTO, MERGE15_LIVE } from './raw/merge15';
import { drop3 } from './raw/signatures/drop3';
import { applyShogun, SHOGUN_LIVE, SHOGUN_MIN_DROP } from './raw/shogun';
import { formationNameKey, formationRuleKey, formationsIn, kwChipKeys } from './raw/signatures/keys';
import type { RawContent } from './raw/types';
import { skinList } from './skins';
import type { Content, CounterFile, MetaTables } from './types';

/**
 * Every signature drop defined so far, in drop order: drop n applies on top of drops 1..n-1.
 *
 * Drop 3 (CONTENT-3, A18.17.18) patches item 15's merged Future rows, so a build with it is always merged
 * ({@link isMerged}).
 */
export const SIGNATURE_DROPS: readonly SignatureOverlay[] = [drop1, drop2, drop3];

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
// Drop 0's own file (the game before the drops): the same matrix as `counters.json` while drop 0 is live (a test holds
// them equal), and the one drop 0 keeps once drop 1 is live (PLAN 9 R4 step 4 regenerates it at the switch-on).
const SIGNATURE_COUNTERS: Readonly<Record<number, unknown>> = { 0: countersSig0Json, 1: countersSig1Json, 2: countersSig2Json };

/**
 * The counter matrices of item 15's merged builds, by drop: `generated/counters.m15.sig<drop>.json`, written by
 * `npx tsx tools/counters.ts --merge15 --signatures <drop>`. A merged build without one compiles with the matrix of its
 * drop, which is wrong for the merge: the AI reads the matrix (`src/ai/book.ts` builds its counter scores from
 * `content.counters`, tiers V and up score counters with them, and the tier II-IV hints derive from it), and those
 * rows were measured at the ex-Cosmic cards' Cosmic stats (P 4.48), so its bots overrate the ex-Cosmic cards.
 * {@link merge15CounterDrop} says which matrix a merged build has; the tools' reports name it.
 */
const MERGE15_COUNTERS: Readonly<Record<number, unknown>> = { 2: countersM15Sig2Json };

/**
 * The drop whose merged matrix a merged build of `drop` compiles with (the nearest at or below it), or null when
 * there is none and the build uses its drop's unmerged matrix (see {@link MERGE15_COUNTERS}).
 */
export function merge15CounterDrop(drop: number): number | null {
  for (let d = drop; d >= 0; d--) if (MERGE15_COUNTERS[d] !== undefined) return d;
  return null;
}

/**
 * The counter matrices of the Samurai Age's builds, by drop: `generated/counters.shogun.sig<drop>.json`, written by
 * `npx tsx tools/counters.ts --shogun --signatures <drop>` (merged tables with the age; its 20 troops measured against
 * every card). A build with the age compiles with the nearest at or below its drop.
 */
const SHOGUN_COUNTERS: Readonly<Record<number, unknown>> = { 2: countersShogunSig2Json };

/** The drop whose Samurai matrix a build with the age compiles with (the nearest at or below it), or null when none. */
export function shogunCounterDrop(drop: number): number | null {
  for (let d = drop; d >= 0; d--) if (SHOGUN_COUNTERS[d] !== undefined) return d;
  return null;
}

/**
 * The counter file a drop's content compiles with (see {@link SIGNATURE_COUNTERS}; merged builds
 * {@link MERGE15_COUNTERS}; builds with the Samurai Age {@link SHOGUN_COUNTERS}, else the merged file, which has no row
 * for the age's cards).
 */
export function counterFileFor(drop: number, merged = false, shogun = false, unmerged = false): CounterFile {
  if (shogun && !SHOGUN_LIVE) {
    const d = shogunCounterDrop(drop);
    if (d !== null) return parseCounterFile(SHOGUN_COUNTERS[d]);
  }
  if (merged && !MERGE15_LIVE) {
    const d = merge15CounterDrop(drop);
    if (d !== null) return parseCounterFile(MERGE15_COUNTERS[d]);
  }
  // The unmerged content by name once the merge is live (`unmergedContent`): drop 2's unmerged matrix, which no other
  // build reads after drop 2's switch-on (PLAN-2 step 4).
  if (unmerged && !merged && MERGE15_LIVE) return parseCounterFile(countersSig2Json);
  for (let d = drop; d > LIVE_SIGNATURE_DROP; d--) {
    const json = SIGNATURE_COUNTERS[d];
    if (json !== undefined) return parseCounterFile(json);
  }
  // A drop below the live one (drop 0 once drop 1 is live, R4) reads its own file: the live matrix is another drop's,
  // and the content hash does not cover the matrix, so a wrong one would pass unseen.
  if (drop < LIVE_SIGNATURE_DROP) {
    const json = SIGNATURE_COUNTERS[drop];
    if (json === undefined) throw new Error(`drop ${drop} is below the live drop ${LIVE_SIGNATURE_DROP} and has no counter matrix of its own: run \`npx tsx tools/counters.ts --signatures ${drop}\` and register the file in SIGNATURE_COUNTERS (src/content/drops.ts)`);
    return parseCounterFile(json);
  }
  return counterFile;
}

/**
 * The cache key of a build: the drop, whether item 15's merge is applied (`docs/requests/sig3-item15-interface-answer.md`
 * 1) and whether the Samurai Age is.
 */
const cacheKey = (drop: number, merged: boolean, shogun = false): string => `${drop}${merged ? '+m15' : ''}${shogun ? '+shogun' : ''}`;

const byDrop = new Map<string, Content>([[cacheKey(LIVE_SIGNATURE_DROP, MERGE15_LIVE, SHOGUN_LIVE), content]]);

/** Options of a content build: the signature drop and item 15's merge (`contentFor`). */
export interface ContentBuild {
  /** The signature drop, 0 to {@link LATEST_SIGNATURE_DROP}. */
  signatures: number;
  /**
   * Item 15's merge of the Future and Cosmic ages (`raw/merge15`): true applies it after drops 1 and 2, false or absent
   * leaves the content as live has it (eight ages until the merge's switch-on, `MERGE15_LIVE`). Drop 3 implies it.
   */
  merge15?: boolean;
  /**
   * The eight-age content by name (MERGE15 push 57): true leaves the merge out even once it is live (drops 0-2 only,
   * without the Samurai Age). For tests that need eight ages to say anything; `unmergedContent()` is the live drop's.
   */
  unmerged?: boolean;
  /**
   * The Samurai Age (`raw/shogun`, item 15's phase 3): true adds it on top of the merged tables (it implies `merge15`,
   * since the age arrives with eight ages, `item15-samurai-age.md` 1.3); false or absent leaves it out until its
   * switch-on (`SHOGUN_LIVE`).
   */
  shogun?: boolean;
}

/** The last signature drop applied before item 15's merge; later drops apply on the merged tables (PLAN-3 7a). */
export const DROPS_BEFORE_MERGE15 = 2;

/**
 * Is the merge applied in this build? Always once it is live (the live tables are merged then); the Samurai Age and
 * drop 3 and later imply it (drop 3's Future patches are deltas over the merged rows).
 */
export function isMerged(opts: ContentBuild): boolean {
  // `unmerged` names the eight-age content, also once the merge is live (MERGE15 push 57: a test that needs eight ages
  // to say anything reads that by name, so on the switch-on day only pins move).
  if (opts.unmerged === true && opts.shogun !== true && opts.signatures <= DROPS_BEFORE_MERGE15) return false;
  return MERGE15_LIVE || opts.merge15 === true || opts.shogun === true || opts.signatures > DROPS_BEFORE_MERGE15;
}

/**
 * The live drop's content without the merge, by name: eight ages, as today; the same content as the live one until the
 * merge's switch-on, and still eight ages after it (see {@link isMerged}).
 */
export function unmergedContent(): Content {
  return contentFor({ signatures: LIVE_SIGNATURE_DROP, unmerged: true });
}

/** Does this build have the Samurai Age? (Always once it is live.) */
export function hasShogun(opts: ContentBuild): boolean {
  return SHOGUN_LIVE || opts.shogun === true;
}

/**
 * The raw and meta tables of a build, in the agreed order (PLAN-3 7a, `docs/requests/sig3-item15-interface-answer.md`
 * 1): signature drops 1 and 2 on the tables without drops, then item 15's merge when asked (and while it is not live
 * yet), then drop 3 and later on top, so drop 3's Future patches land on the merged rows, then the Samurai Age when
 * asked. Patched copies; the inputs are never mutated. Throws on a drop that is not defined.
 */
export function buildTables(opts: ContentBuild): { raw: RawContent; meta: MetaTables } {
  const overlays = dropOverlays(opts.signatures);
  let tables = applySignatures(raw, baseMetaTables, Math.min(opts.signatures, DROPS_BEFORE_MERGE15));
  // `raw` is the unmerged table set even once the merge is live, so every merged build applies the merge here
  if (isMerged(opts)) tables = applyMerge15(tables.raw, tables.meta);
  for (const o of overlays.slice(DROPS_BEFORE_MERGE15)) tables = applyOverlay(tables.raw, tables.meta, o);
  if (opts.shogun === true && !SHOGUN_LIVE) {
    if (opts.signatures < SHOGUN_MIN_DROP) throw new Error(`the Samurai Age needs signature drop ${SHOGUN_MIN_DROP} or later under it (its rows use drop 2's Spotting), got ${opts.signatures}`);
    tables = applyShogun(tables.raw, tables.meta);
  }
  return tables;
}

/**
 * The content of a signature drop (DESIGN A18.17.13): `{ signatures: 0 }` is the game before drop 1,
 * `{ signatures: 1 }` drop 1 (Stone, Bronze and Medieval with the Legion), `{ signatures: 2 }` drops 1 and 2
 * (Gunpowder and Industrial, and three Legendaries' showpieces), `{ signatures: 3 }` drops 1 to 3 (Modern and
 * the merged Future, so it always has item 15's merge), and so on. `merge15: true` adds item 15's merge of the Future
 * and Cosmic ages to a lower drop (`{ signatures: 0, merge15: true }` is item 15's own measuring build). The live
 * build returns `content` itself; any other build is compiled once, on its first call, and frozen. Tools, tests and
 * dev pages use it (the tools' `--signatures` and `--merge15`, the app's `?dev=1&sig=1` and `&merge=1`); the game
 * itself plays `content`. Throws on a drop that is not defined.
 */
export function contentFor(opts: ContentBuild): Content {
  const drop = opts.signatures;
  const merged = isMerged(opts);
  const key = cacheKey(drop, merged, hasShogun(opts));
  const hit = byDrop.get(key);
  if (hit) return hit;
  const tables = buildTables(opts);
  const c = compileContent({ raw: tables.raw, meta: tables.meta, skins: skinList, counters: counterFileFor(drop, merged, hasShogun(opts), opts.unmerged === true) });
  byDrop.set(key, c);
  return c;
}

/**
 * The flavour line key of an age in a signature drop: the drop's lore line where it has one (the Bronze line with
 * the first legions, A18.17.6), else `ageFlavourKey`.
 */
export function ageFlavourKeyFor(id: AgeId, signatures: number, merge15 = false): string {
  let key = ageFlavourKey(id);
  for (const o of dropOverlays(signatures)) key = o.ageFlavourKeys?.[id] ?? key;
  // Item 15: the merged Future's line (3.1), until the switch-on moves it to the plain key
  if (merge15 && id === MERGE15_INTO) key = MERGE15_AGE_KEYS.flavour;
  return key;
}

/** The mechanic line key of an age (item 15: the merged Future names both halves, 5.11). */
export function ageMechanicKeyFor(id: AgeId, merge15 = false): string {
  return merge15 && id === MERGE15_INTO ? MERGE15_AGE_KEYS.mechanic : `age.${id}.mechanic`;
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
    const chip = kwChipKeys(s);
    keys.add(u.nameKey).add(u.descKey).add(s.strongKey).add(s.weakKey).add(chip.name).add(chip.rule);
  }
  for (const k of formationsIn(c)) keys.add(formationNameKey(k)).add(formationRuleKey(k));
  for (const k of dropFlavourKeys(drop)) keys.add(k);
  return [...keys].sort();
}
