/**
 * The compiled content (DESIGN B4, C2/WP1 "Provides"): `import { content } from '@/content'`.
 *
 * `content` is a frozen `CompiledContent` (B15) whose open slots are typed ({@link Content}). It is
 * built once at import time from the raw Part A tables, the meta tables in this folder, the skins and
 * `generated/counters.json`. Validation (`schema.ts`, Valibot) runs in tests and dev boot, not here,
 * so production does not ship the schema.
 */
import type { CompiledContent } from '@/contracts/content';
import type { AgeId } from '@/contracts/ids';
import { ageFlavourKey } from './ages';
import { arenas } from './arenas';
import { capsules } from './capsules';
import { cardArena } from './cardArena';
import { compileContent } from './compile';
import { cosmetics } from './cosmetics';
import { parseCounterFile } from './counters/matrix';
import { dailyModifiers } from './dailyModifiers';
import { feats } from './feats';
import countersJson from './generated/counters.json';
import countersSig1Json from './generated/counters.sig1.json';
import { generals } from './generals';
import { names } from './names';
import { quests } from './quests';
import { rarities } from './rarities';
import { rosterShape } from './rosterShape';
import { raw } from './raw';
import { LATEST_SIGNATURE_DROP, LIVE_SIGNATURE_DROP, applySignatures, overlaysUpTo } from './raw/signatures';
import { skinList } from './skins';
import { trophyRoad } from './trophyRoad';
import { warPath } from './raw/warPath';
import type { Content, CounterFile, MetaTables } from './types';

export type * from './types';
export { AGE_ORDER, THEMED_AGES, ageFlavourKey } from './ages';
export { FORMAT_MODES, FORMAT_ORDER } from './formats';
export { formatKind, ladderWinFor, rewardFormat } from './ladder';
export { commanderName, playerName } from './names';
export { roadAmber } from './trophyRoad';
export { isCosmeticReleased, isReleased, unreleasedIds } from './release';
export { FLAG_REGIONS } from './raw/nationalFlags';
export { ageCapsuleStacksFor, capsuleTierFor, usesAllAgesTable } from './capsuleTiers';
export * from './keys';

export { LATEST_SIGNATURE_DROP, LIVE_SIGNATURE_DROP, applySignatures } from './raw/signatures';
export type { SignatureOverlay, UnitPatch } from './raw/signatures';
export {
  FORMATIONS_OF_ROLE,
  formationNameKey,
  formationRuleKey,
  formationsIn,
  formationsOfRole,
  kwNameKey,
  kwRuleKey,
  signatureStringKeys,
} from './raw/signatures/keys';

/** The meta tables without signature drops (`applySignatures` patches them per drop). */
const baseMetaTables: MetaTables = {
  rarities,
  capsules,
  arenas,
  trophyRoad,
  generals,
  names,
  quests,
  dailyModifiers,
  cosmetics,
  feats,
  warPath,
  rosterShape,
  cardArena,
};

/**
 * The live raw and meta tables: the raw tables with the live signature drops applied (none until drop 1
 * ships, so these are `raw` and the meta tables themselves, A18.17.13).
 */
const live = applySignatures(raw, baseMetaTables, LIVE_SIGNATURE_DROP);

/** The meta tables, before compilation (for tools and tests that compile other raw tables). */
export const metaTables: MetaTables = live.meta;

/** The counter-matrix file as loaded (DESIGN B4). */
export const counterFile = parseCounterFile(countersJson);

/** The game's compiled, frozen content. */
export const content: Content = compileContent({ raw: live.raw, meta: metaTables, skins: skinList, counters: counterFile });

/**
 * The counter matrices of drops above the live one, by drop: `generated/counters.sig<drop>.json`, written by
 * `npx tsx tools/counters.ts --signatures <drop>` (CONTENT C5). A drop without its own file uses the live one.
 */
const SIGNATURE_COUNTERS: Readonly<Record<number, unknown>> = { 1: countersSig1Json };

/** The counter file a drop's content compiles with (see {@link SIGNATURE_COUNTERS}). */
export function counterFileFor(drop: number): CounterFile {
  if (drop === LIVE_SIGNATURE_DROP) return counterFile;
  const json = drop > LIVE_SIGNATURE_DROP ? SIGNATURE_COUNTERS[drop] : undefined;
  return json === undefined ? counterFile : parseCounterFile(json);
}

const byDrop = new Map<number, Content>([[LIVE_SIGNATURE_DROP, content]]);

/**
 * The content of a signature drop (DESIGN A18.17.13, docs/signatures/PLAN.md section 6): `{ signatures: 0 }` is
 * the game before drop 1, `{ signatures: 1 }` drop 1 (Stone, Bronze and Medieval with the Legion), and so on.
 * The live drop ({@link LIVE_SIGNATURE_DROP}) returns `content` itself; any other drop is compiled once, on its
 * first call, and frozen. Tools, tests and dev pages use it (the tools' `--signatures`, the app's `?dev=1&sig=1`);
 * the game itself plays `content`. Throws on a drop that is not defined.
 */
export function contentFor(opts: { signatures: number }): Content {
  const drop = opts.signatures;
  const hit = byDrop.get(drop);
  if (hit) return hit;
  overlaysUpTo(drop);
  const tables = applySignatures(raw, baseMetaTables, drop);
  const c = compileContent({ raw: tables.raw, meta: tables.meta, skins: skinList, counters: counterFileFor(drop) });
  byDrop.set(drop, c);
  return c;
}

/**
 * The flavour line key of an age in a signature drop: the drop's lore line where it has one (the Bronze line with
 * the first legions, A18.17.6), else {@link ageFlavourKey}.
 */
export function ageFlavourKeyFor(id: AgeId, signatures: number): string {
  let key = ageFlavourKey(id);
  for (const o of overlaysUpTo(signatures)) key = o.ageFlavourKeys?.[id] ?? key;
  return key;
}

/** Every drop `contentFor` accepts, 0 (no drop) to the latest defined. */
export const SIGNATURE_DROP_IDS: readonly number[] = Array.from({ length: LATEST_SIGNATURE_DROP + 1 }, (_, i) => i);

/**
 * Typed access to a `CompiledContent` that came through a contract (for example `MatchConfig.content`
 * or a `Meta` method argument). Throws on content without the typed tables, such as the fakes in
 * `src/contracts/fakes`, whose meta tables are null.
 */
export function asContent(c: CompiledContent): Content {
  const x = c as Partial<Content>;
  if (!x.int || !x.order || !x.capsules || !x.arenas || !x.generals || !x.quests) {
    throw new Error('asContent: this CompiledContent has no typed meta tables (fake content?). Use `content` from @/content.');
  }
  return c as Content;
}
