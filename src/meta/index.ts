/**
 * Meta rules (DESIGN B9, A6, C2/WP7): new saves, match rewards, the Sundial and the Clay meter, daily
 * timers at 04:00, Time Capsules (bag, roll, pity, foils, script) and Wardrobe Crates, upgrades,
 * crafting and Dust, War Plan validation, auto-fill, Equip now and the advisor, trophies, arenas and
 * the Trophy Road, quests, Codex Level, Conquest, MMR, tier choice and opponent picking, and the
 * Daily Challenge modifier.
 *
 * Pure and deterministic (B2): every function is `(save, content, clock, …) → new save`, with no
 * mutation and no I/O; randomness comes from the save's seeded capsule stream (B8) or from seeds of
 * the save, and time only from the injected `Clock` (see {@link LocalClock} for the local 04:00).
 *
 * Use `meta` (bound to the game content) or `createMeta(content)`. The `Meta` contract methods that
 * take no content (`openCapsule`, `openWardrobe`, `tickTimers`) use the bound content.
 */
import type { AgeId, CardId, Clock, CompiledContent, FormatId, MatchResultInput, Meta, OpponentSpec, PendingCrate, Result, RewardStep, SaveDoc, SideLook, SkinId, WarPathDifficulty } from '@/contracts';
import { content as gameContent, type Content, type CosmeticItemDef, type ModifierId } from '@/content';
import { grantCapsuleAt, grantCrateAt, openCapsuleWith, openCrate } from './capsules';
import { conquestBoard, type ConquestEntry } from './conquest';
import { setWarPathDifficulty, warPathNodes, type WarPathNode } from './warPath';
import {
  botLook,
  collectionProgress,
  cosmeticOdds,
  craftCosmetic,
  equipCosmetic,
  markCosmeticsSeen,
  sideLook,
  syncEarnedCosmetics,
  type CosmeticEquip,
} from './cosmetics';
import { craft } from './dust';
import { buyNationalFlag, flagAtlasProgress, searchFlags, type FlagAtlasProgress, type FlagNames } from './flagAtlas';
import { claimDaily, dailyModifierAt } from './daily';
import { pickOpponentAt } from './matchmaking';
import { newSaveAt } from './newSave';
import { asOnlineOpponent } from './onlinePlayer';
import { claimQuest, rerollQuest } from './quests';
import { ageCapsuleChoices, ageCapsuleDue, applyMatchResultAt, questGrantsAgeCapsule } from './rewards';
import { tables } from './tables';
import { localNow, type LocalClock } from './time';
import { tickTimersAt } from './timers';
import { closeFounderWelcome, pickFounderSkin, restoreFounder, type FounderMemory } from './founder';
import { claimRoad } from './trophies';
import { upgradeCard } from './upgrades';
import { validatePlan, type WarPlan } from './advisor';
import { autoFill, equipNow, equipSkin, keepLegacyFuture, setActivePlan, setWarPlan, useLegacyCosmic } from './warplan';

/** The `Meta` contract plus the helpers the app and the meta screens need (WP9 `UiServices`). */
export interface MetaRules extends Meta {
  /** The content `openCapsule`, `openWardrobe` and `tickTimers` use. */
  readonly content: Content;
  /**
   * The contract's `applyMatchResult`; `o.age` is the age the player picked for an Age Capsule the
   * result grants (A6.4 dialog; ask first when {@link MetaRules.ageCapsuleDue} is true).
   */
  applyMatchResult(
    s: SaveDoc,
    r: MatchResultInput,
    c: CompiledContent,
    clock: Clock,
    o?: { age?: AgeId },
  ): { save: SaveDoc; rewards: RewardStep[] };
  /** True when this result grants an Age Capsule whose age the player should pick first (A6.4). */
  ageCapsuleDue(s: SaveDoc, r: MatchResultInput, c: CompiledContent, clock: Clock): boolean;
  /** The ages the A6.4 Age Capsule dialog offers, and the suggested (default) one. */
  ageCapsuleChoices(s: SaveDoc, c: CompiledContent): { ages: AgeId[]; suggested: AgeId };
  /** True when claiming this quest grants an Age Capsule (ask for the age first, A6.4). */
  questGrantsAgeCapsule(s: SaveDoc, slot: number | 'weekly', c: CompiledContent): boolean;
  /** Moves one banked Daily Capsule into the tray (A6.3). Reasons: noDailyCapsule. */
  claimDailyCapsule(s: SaveDoc, c: CompiledContent, clock: Clock): Result<SaveDoc>;
  /** Claims a finished quest; `age` is the Age Capsule age the player picked (A6.4, A6.7). */
  claimQuest(s: SaveDoc, slot: number | 'weekly', c: CompiledContent, clock: Clock, o?: { age?: AgeId }): Result<SaveDoc>;
  /** The free daily quest reroll (A6.7). */
  rerollQuest(s: SaveDoc, slot: number, c: CompiledContent): Result<SaveDoc>;
  /** Grants a Wardrobe Crate, rolled now (A6.4). */
  grantWardrobe(s: SaveDoc, source: PendingCrate['source'], c: CompiledContent, clock: Clock): SaveDoc;
  /** Today's Daily Challenge modifier (A9.1). */
  dailyModifier(c: CompiledContent, clock: Clock): ModifierId;
  /** The Conquest board with stars and open Generals (A6.10). */
  conquestBoard(s: SaveDoc, c: CompiledContent): ConquestEntry[];
  /** The War Path map: every level with its state, stars and crown (A18.7). */
  warPathNodes(s: SaveDoc, c: CompiledContent): WarPathNode[];
  /** Remembers the War Path difficulty (A18.7, default Normal). */
  setWarPathDifficulty(s: SaveDoc, d: WarPathDifficulty): SaveDoc;
  /** Stores a War Plan preset (0-2). */
  setWarPlan(s: SaveDoc, index: number, plan: WarPlan): Result<SaveDoc>;
  setActivePlan(s: SaveDoc, index: number): Result<SaveDoc>;
  /** Equips an owned skin on its card or base, or clears the target. */
  equipSkin(s: SaveDoc, target: string, skin: SkinId | null, c: CompiledContent): Result<SaveDoc>;
  /** Clears a card's NEW badge (the collection's `isNew`). */
  markSeen(s: SaveDoc, card: CardId): SaveDoc;
  /** Equips owned cosmetic collection items (A18.9.4). */
  equipCosmetic(s: SaveDoc, e: CosmeticEquip, c: CompiledContent): Result<SaveDoc>;
  /** Crafts a capsule or crate collection item with Dust (A18.9.4); a national flag is bought this way too. */
  craftCosmetic(s: SaveDoc, key: string, c: CompiledContent): Result<SaveDoc>;
  /**
   * Buys a national flag at its Dust price and grants what the purchase completes (the Flag Atlas's
   * region and total rewards, PLAN 2d; `flagAtlas.ts`, Track D).
   */
  buyNationalFlag(s: SaveDoc, key: string, c: CompiledContent): Result<SaveDoc>;
  /** The Flag Atlas's counts, rewards, the next flag's price and the equipped flag (PLAN 2d). */
  flagAtlas(s: SaveDoc, c: CompiledContent): FlagAtlasProgress;
  /** The released national flags matching a search (names, aliases, ISO codes; PLAN 2d). */
  searchFlags(c: CompiledContent, i18n: FlagNames, query: string): CosmeticItemDef[];
  /** Grants the road, feat, arena and Codex Level items the save has earned. */
  syncCosmetics(s: SaveDoc, c: CompiledContent): SaveDoc;
  /** Customize showed these collection items: their NEW pip goes (save v15 `cosmetics.fresh`); the same save when none was NEW. */
  markCosmeticsSeen(s: SaveDoc, keys: readonly string[]): SaveDoc;
  /** "12/40 found" per collection. */
  collectionProgress(s: SaveDoc, c: CompiledContent): ReturnType<typeof collectionProgress>;
  /** The disclosed cosmetic drop tables (A15.3). */
  cosmeticOdds(s: SaveDoc, c: CompiledContent): ReturnType<typeof cosmeticOdds>;
  /** The player's base look for a match (both sides see it, A18.9.4). */
  sideLook(s: SaveDoc, c: CompiledContent): SideLook;
  /** An AI opponent's base look, seeded by its name (never a national flag). */
  botLook(c: CompiledContent, seed: string): SideLook;
  /**
   * A Ladder opponent shown as the simulated online player of Home's Battle (owner decision 2026-10-07):
   * name, avatar, trophies, arena, banner, flag and connection bars seeded by the match; the bot that
   * plays (General, tier, level, plan, seed) is unchanged (`onlinePlayer.ts`).
   */
  onlineOpponent(s: SaveDoc, o: OpponentSpec, c: CompiledContent): OpponentSpec;
  /**
   * Queue item 35: a fresh save (after Reset progress or an unreadable save) made the same Founder again from the
   * device keepsake, with its hands and looks and no second Amber (`founder.ts` `restoreFounder`). The same save
   * with the switch off or no keepsake.
   */
  restoreFounder(s: SaveDoc, c: CompiledContent, memory: FounderMemory | null, clock: Clock): SaveDoc;
  /** Queue item 35: the hand-3 Rare skin pick (null takes the Dust when every pool skin is owned). */
  pickFounderSkin(s: SaveDoc, skin: SkinId | null, c: CompiledContent): Result<SaveDoc>;
  /** Queue item 35: the welcome card was closed; it never comes back. */
  closeFounderWelcome(s: SaveDoc): SaveDoc;
}

/** Meta rules bound to a content set (the game's by default). */
export function createMeta(bound: CompiledContent = gameContent): MetaRules {
  const t = tables(bound);
  return {
    content: t,
    newSave: (c, clock, seed) => newSaveAt(c, localNow(clock), seed),
    applyMatchResult: (s, r, c, clock, o) => {
      const out = applyMatchResultAt(s, r, tables(c), localNow(clock), o ?? {});
      return { ...out, save: syncEarnedCosmetics(out.save, tables(c)).save };
    },
    ageCapsuleDue: (s, r, c, clock) => ageCapsuleDue(s, r, tables(c), localNow(clock)),
    ageCapsuleChoices: (s, c) => ageCapsuleChoices(s, tables(c)),
    questGrantsAgeCapsule: (s, slot, c) => questGrantsAgeCapsule(s, slot, tables(c)),
    grantCapsule: (s, kind, c, clock, o) => grantCapsuleAt(s, kind, tables(c), clock.now(), o ?? {}).save,
    openCapsule: (s, id) => openCapsuleWith(s, id, t),
    openWardrobe: (s, id) => openCrate(s, id, t),
    upgrade: (s, card, c) => upgradeCard(s, card, tables(c)),
    craft: (s, id, c) => craft(s, id, tables(c)),
    validatePlan: (plan, s, c, format: FormatId) => validatePlan(plan, s, tables(c), format),
    autoFill: (s, c) => autoFill(s, tables(c)),
    cosmicDeck: (s, c, plan, choice) => (choice === 'use' ? useLegacyCosmic(s, tables(c), plan) : keepLegacyFuture(plan)),
    equipNow: (s, card, c) => equipNow(s, card, tables(c)),
    claimRoadNode: (s, trophies, c, clock) => {
      const r = claimRoad(s, trophies, tables(c), clock.now());
      return r.ok ? { ok: true, value: syncEarnedCosmetics(r.value, tables(c)).save } : r;
    },
    pickOpponent: (s, mode, c, clock, o) => pickOpponentAt(s, mode, tables(c), localNow(clock), o ?? {}),
    tickTimers: (s, clock) => tickTimersAt(s, t, localNow(clock)),
    claimDailyCapsule: (s, c, clock) => claimDaily(s, tables(c), localNow(clock)),
    claimQuest: (s, slot, c, clock, o) => claimQuest(s, slot, tables(c), clock.now(), o ?? {}),
    rerollQuest: (s, slot, c) => rerollQuest(s, slot, tables(c)),
    grantWardrobe: (s, source, c, clock) => grantCrateAt(s, source, tables(c), clock.now()).save,
    dailyModifier: (c, clock) => dailyModifierAt(tables(c), localNow(clock)),
    conquestBoard: (s, c) => conquestBoard(s, tables(c)),
    warPathNodes: (s, c) => warPathNodes(s, tables(c)),
    setWarPathDifficulty: (s, d) => setWarPathDifficulty(s, d),
    setWarPlan: (s, index, plan) => setWarPlan(s, index, plan),
    setActivePlan: (s, index) => setActivePlan(s, index),
    equipSkin: (s, target, skin, c) => equipSkin(s, target, skin, tables(c)),
    equipCosmetic: (s, e, c) => equipCosmetic(s, tables(c), e),
    craftCosmetic: (s, key, c) => craftCosmetic(s, tables(c), key),
    buyNationalFlag: (s, key, c) => buyNationalFlag(s, tables(c), key),
    flagAtlas: (s, c) => flagAtlasProgress(s, tables(c)),
    searchFlags: (c, i18n, query) => searchFlags(tables(c), i18n, query),
    syncCosmetics: (s, c) => syncEarnedCosmetics(s, tables(c)).save,
    markCosmeticsSeen: (s, keys) => markCosmeticsSeen(s, keys),
    collectionProgress: (s, c) => collectionProgress(s, tables(c)),
    cosmeticOdds: (s, c) => cosmeticOdds(s, tables(c)),
    sideLook: (s, c) => sideLook(s, tables(c)),
    botLook: (c, seed) => botLook(tables(c), seed),
    onlineOpponent: (s, o, c) => asOnlineOpponent(s, tables(c), o),
    restoreFounder: (s, c, m, clock) => restoreFounder(s, tables(c), m, clock.now()),
    pickFounderSkin: (s, skin, c) => pickFounderSkin(s, tables(c), skin),
    closeFounderWelcome: (s) => closeFounderWelcome(s),
    markSeen: (s, card) => {
      const e = s.collection[card];
      return e && e.isNew ? { ...s, collection: { ...s.collection, [card]: { ...e, isNew: false } } } : s;
    },
  };
}

/** The meta rules for the game content. */
export const meta: MetaRules = createMeta();

export type { LocalClock };
export type { WarPlan, PlanIssueCode } from './advisor';
export type { ConquestEntry } from './conquest';
export { closeFoldNotice, heldConquestStars } from './conquest';
export type { WarPathNode, WarPathNodeState } from './warPath';
export { BOSS_DISCLOSURE_KEY } from './matchmaking';
export type { CosmeticEquip, CosmeticPool, ExclusiveSetOdds, PoolOdds } from './cosmetics';
export type { FlagAtlasProgress, FlagNames, FlagRegionProgress } from './flagAtlas';
export { buyNationalFlag, flagAtlasProgress, searchFlags } from './flagAtlas';
export { avatarPart, ownsAvatarPart, setAvatarLook, wearablesOf } from './avatar';
export {
  COSMETIC_COLLECTIONS,
  cosmeticCraftPrice,
  cosmeticItem,
  cosmeticKey,
  cosmeticReleased,
  exclusiveSets,
  firstOfTierFlag,
  flagRegionComplete,
  nationalFlagPrice,
  ownedNationalFlags,
  ownsCosmetic,
  tierExclusiveItems,
} from './cosmetics';
export type { OpponentOptions } from './matchmaking';
export { commanderId, commanderInfo, ECHO_DISCLOSURE_KEY, ladderGenerals, newPlayerMistakeBonusBp, newPlayerMistakesApply, ROOKIE_DISCLOSURE_KEY } from './matchmaking';
export { asOnlineOpponent, onlinePlayerFor, onlineTag, onlineTrophyWindow, type OnlineWindow } from './onlinePlayer';
export { bagLeft, bagSize, bagTotal, legendaryPityBp, strikeCounts, strikePattern } from './capsules';
export { grantLegacySkillAeons, LEGACY_SKILL_AEON_FLAG, legacyGrantedFlag, legacySkillAeonCount } from './legacyAeons';
export { guaranteedLegendaries, tierIndex, tierOrder, topTier } from './tables';
export { claimSundial, nextChargeInMs, nextSundialAt, sundialReady } from './charges';
export { isRetreat } from './rewards';
export { craftCost } from './dust';
export { upgradeBlocker, upgradeCost } from './upgrades';
export { claimableRoadNodes, trophyDelta } from './trophies';
export { expectedScoreBp, ladderTier, tierRating } from './mmr';
export { codexLevelFor, codexPointsToNext } from './codex';
export { bagCapsuleAverages, copiesToMax, expectedCopiesX10k } from './economy';
export { keepLegacyFuture, planAverageLevelCenti, planHasLegendary, starterPlan, useLegacyCosmic } from './warplan';
export { DAILY_DIFFICULTIES, dailyDrawAt, dailyDrawOn, dailyInfoAt, dailyModifierOn, dailyRecord, defaultDailyDifficulty, type DailyDraw, type DailyInfo } from './daily';
export { BOARD_DIFFICULTIES, BOARD_POINTS, SEASON_BEST_DAYS, boardBotSeed, boardDay, boardDayIndex, boardRunSetup, dayResult, placeFor, runSeed, seasonOf, seasonTotal, todaysArmy, type BoardBots, type BoardRunSetup, type DayResult } from './board';
export { createFeatTracker, featFlag, featHintFlag, featList, grantFeats, showFeatHint, type FeatTracker, type FeatTrackerConfig } from './feats';
export { activeQuests } from './quests';
export { ladderWinFor } from './trophies';
export { FIELD_SLOT_IN_BATTLE, FORT_OWNED_AMBER, FORT_SLOT_TROPHIES, FORT_UNLOCK_LEVEL, META_FLAGS, POWER_FIELD_TROPHIES, POWER_OWNED_AMBER, SAVE_VERSION } from './rules';
export { applyPowerMatchRule, botMayUsePower, botPowers, fieldSlotLive, fieldSlotUnlocked, grantWarPathPower, warPathPowerOf } from './powers';
export {
  applyFortMatchRule,
  botForts,
  botMayUseFort,
  checkFortUnlock,
  fortSlotLive,
  fortSlotUnlocked,
  grantRoadFort,
  grantWarPathFort,
  roadFortsOf,
  unlockFortSlot,
  unlockSet,
  wallOf,
  warPathFortOf,
} from './forts';
export { allStarterPowers, starterPower, starterPowers } from './tables';
export { dayKeyOf, gameDay, nextResetAt, weekKeyOf } from './time';
export { countsForSupply, supplyMatchesLeft, supplyRules, type SupplyRules } from './supply';
export {
  addCountingWin,
  fillRankFrames,
  isServiceFrame,
  nextRank,
  onlineRankFor,
  opensArmy,
  rankAt,
  rankById,
  rankOf,
  rankProgress,
  ranksOn,
  serviceFrames,
  type RankProgress,
} from './ranks';
export {
  addFounderWin,
  closeFounderWelcome,
  FOUNDER_NOTICE_FLAG,
  founderEligible,
  founderOn,
  founderProgress,
  grantFounder,
  isFounder,
  pickableSkins,
  pickFounderSkin,
  restoreFounder,
  settleFounder,
  tickFounder,
  type FounderMemory,
  type FounderProgress,
  type PickFounderSkinFailure,
} from './founder';
export { isCountingWin, skillTier, warChestProgress, winsPerChest, type CountingFacts } from './warChest';
export { formatAges, formatKind, rewardFormat, windowOf } from './formats';
