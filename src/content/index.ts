/**
 * The compiled content (DESIGN B4, C2/WP1 "Provides"): `import { content } from '@/content'`.
 *
 * `content` is a frozen `CompiledContent` (B15) whose open slots are typed ({@link Content}). It is
 * built once at import time from the raw Part A tables, the meta tables in this folder, the skins and
 * `generated/counters.json`. Validation (`schema.ts`, Valibot) runs in tests and dev boot, not here,
 * so production does not ship the schema. The signature drops the game does not play yet are a separate
 * entry, `@/content/drops` (`contentFor`).
 */
import type { CompiledContent } from '@/contracts/content';
import { arenas } from './arenas';
import { capsules } from './capsules';
import { cardArena } from './cardArena';
import { compileContent } from './compile';
import { cosmetics } from './cosmetics';
import { parseCounterFile } from './counters/matrix';
import { dailyModifiers } from './dailyModifiers';
import { feats } from './feats';
import countersJson from './generated/counters.json';
import { generals } from './generals';
import { names } from './names';
import { quests } from './quests';
import { ranks } from './ranks';
import { founder } from './founder';
import { rarities } from './rarities';
import { rosterShape } from './rosterShape';
import { raw } from './raw';
import { LIVE_OVERLAYS, LIVE_SIGNATURE_DROP, applyOverlays } from './raw/signatures';
import { applyMerge15 } from './raw/merge15';
import { MERGE15_LIVE } from './raw/merge15/live';
import { skinList } from './skins';
import { trophyRoad } from './trophyRoad';
import { withLiveRewardTiers } from './retiredTiers';
import { warPath } from './raw/warPath';
import type { Content, MetaTables } from './types';

export type * from './types';
export { AGE_ORDER, THEMED_AGES, ageFlavourKey } from './ages';
export { FORMAT_MODES, FORMAT_ORDER } from './formats';
export { formatKind, ladderWinFor, rewardFormat } from './ladder';
export { commanderName, playerName } from './names';
export { roadAmber } from './trophyRoad';
export { ranksPreview } from './ranks';
export { founderPreview, FOUNDER_PREVIEW_CLOSES_AT } from './founder';
export { isCosmeticReleased, isReleased, unreleasedIds } from './release';
export { FLAG_REGIONS } from './raw/nationalFlags';
export { ageCapsuleStacksFor, bagSlotTier, capsuleTierFor, grantedTier, heldTier, usesAllAgesTable } from './capsuleTiers';
export { BOARD_CONTACT, CALL_SIGN_BLOCKED_NUMBERS, CALL_SIGN_FIRST, CALL_SIGN_FIRST_BY_AGE, CALL_SIGN_NUMBERS, CALL_SIGN_SECOND } from './callSigns';
export * from './keys';
export { cardChapter, cardWarPathPlace, chapterLevelId, chapterLevels, chapterSideId, levelChapter, levelNumber, sideParentId } from './warPathChapters';
export { LEAD_TUNING } from './lead';
export { LEVEL_STEP_LADDER, type LevelStepTable } from './levelStep';
export { freeLookKey, freeLookOf, freeLooksOf, type FreeLookRef } from './freeLooks';

// The signature drops the live game does not play yet (`contentFor`, their overlays and counter matrices) are a
// separate entry, `@/content/drops`, which this module neither imports nor re-exports: the content chunk the game
// loads at boot holds no drop data.
export { LIVE_SIGNATURE_DROP } from './raw/signatures';
export type { SignatureOverlay, UnitPatch } from './raw/signatures';
export {
  FORMATIONS_OF_ROLE,
  formationNameKey,
  formationRuleKey,
  formationsIn,
  formationsOfRole,
  kwChipKeys,
  kwNameKey,
  kwRuleKey,
} from './raw/signatures/keys';

/**
 * The meta tables without signature drops (`@/content/drops` patches them per drop). Item 55 P1: every fixed
 * capsule reward on a live tier (`retiredTiers.ts`).
 */
export const baseMetaTables: MetaTables = withLiveRewardTiers({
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
  ranks,
  founder,
  warPath,
  rosterShape,
  cardArena,
});

/**
 * The live raw and meta tables: the raw tables with the live signature drops applied ({@link LIVE_OVERLAYS}: none
 * until drop 1 ships, so these are `raw` and the meta tables themselves, A18.17.13).
 */
const overlaid = applyOverlays(raw, baseMetaTables, LIVE_SIGNATURE_DROP, LIVE_OVERLAYS);
/** Once item 15's merge is live (`MERGE15_LIVE`), the live tables are the merged ones (the Future and Cosmic as one age). */
const live = MERGE15_LIVE ? applyMerge15(overlaid.raw, overlaid.meta) : overlaid;

/** The meta tables, before compilation (for tools and tests that compile other raw tables). */
export const metaTables: MetaTables = live.meta;

/** The counter-matrix file as loaded (DESIGN B4). */
export const counterFile = parseCounterFile(countersJson);

/** The game's compiled, frozen content. */
export const content: Content = compileContent({ raw: live.raw, meta: metaTables, skins: skinList, counters: counterFile });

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
