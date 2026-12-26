/**
 * The level step (queue item 58, change 3 steps 5 and 6; the owner said yes to ±2 on 2026-12-25). Matchmaking picks
 * the ladder bot's tier and card level together: the tier's measured anchor plus `levelPoints` a level above or below
 * the arena's level, nearest to the player's rating + card edge − `aim`, within ±`range` of the arena's level and
 * never above `economy.maxLevel` (L10) or below L1. MMR then moves against the opponent's shown rating, the anchor
 * less the player's card edge over the bot's actual level.
 *
 * Base functions only: `matchmaking.ts` and `rewards.ts` call them once `DEPTH_B_LIVE` is on
 * (`docs/requests/depth-b-level-step.md`). With the switch off nothing calls this module. Integer math (B2): levels
 * in hundredths, ratings in whole points, ties to the lower tier and then the lower level, the same order as the
 * rating tool's model (`tools/rating.ts` `tierAndLevel`), so the model's criterion 3 measures what ships.
 */
import type { LadderResult } from './trophies';
import type { Content, LadderRules, LevelStepTable } from '@/content';
import { roundDiv } from '@/core';
import { expectedScoreBp } from './mmr';

/** The rating points one card level is worth at the arena's bot level (the nearest stored level). */
export function levelPointsAt(table: Pick<LevelStepTable, 'levelPoints'>, arenaLevel: number): number {
  const i = Math.max(0, Math.min(table.levelPoints.length - 1, Math.trunc(arenaLevel)));
  return table.levelPoints[i] as number;
}

/**
 * The player's card edge over a bot at `botLevel`, in rating points (positive: the player's cards are higher), a level
 * worth `levelPointsAt(arenaLevel)`.
 */
export function cardEdgePoints(table: Pick<LevelStepTable, 'levelPoints'>, planAvgCenti: number | null, botLevel: number, arenaLevel: number = botLevel): number {
  if (planAvgCenti === null) return 0;
  return roundDiv((Math.trunc(planAvgCenti) - Math.trunc(botLevel) * 100) * levelPointsAt(table, arenaLevel), 100);
}

export interface LevelStepPick {
  tier: number;
  /** The bot's card level: the arena's level plus `lift`. */
  level: number;
  /** Levels above (+) or below (−) the arena's level, within ±`range`. */
  lift: number;
  /** The opponent's rating as matchmaking sees it: anchor + lift × points − the arena edge. */
  shown: number;
}

export interface LevelStepInput {
  mmr: number;
  /** The player's plan average level over the war's ages, in hundredths (`planAverageLevelCenti`); null: none. */
  planAvgCenti: number | null;
  /** The arena's bot level and tier range. */
  botLevel: number;
  tiers: readonly [number, number];
  maxLevel: number;
}

/**
 * The tier and card level whose shown strength is nearest rating + edge − aim, each level of step counting
 * `liftCost` points against it (ties: lower tier, then lower level).
 */
export function pickTierAndLevel(table: LevelStepTable, i: LevelStepInput): LevelStepPick {
  const last = table.anchors.length - 1;
  const lo = Math.max(0, Math.min(last, Math.trunc(i.tiers[0])));
  const hi = Math.max(lo, Math.min(last, Math.trunc(i.tiers[1])));
  const points = levelPointsAt(table, i.botLevel);
  const edge = cardEdgePoints(table, i.planAvgCenti, i.botLevel);
  const target = Math.trunc(i.mmr) + edge - table.aim;
  let best: LevelStepPick | null = null;
  let bestGap = 0;
  for (let tier = lo; tier <= hi; tier += 1) {
    for (let lift = -table.range; lift <= table.range; lift += 1) {
      const level = i.botLevel + lift;
      if (level < 1 || level > i.maxLevel) continue;
      const strength = (table.anchors[tier] as number) + lift * points;
      const gap = Math.abs(strength - target) + table.liftCost * Math.abs(lift);
      if (best === null || gap < bestGap) {
        best = { tier, level, lift, shown: strength - edge };
        bestGap = gap;
      }
    }
  }
  // Every lift was outside L1-maxLevel (an arena level outside the range): the arena's level, clamped.
  if (best === null) {
    const level = Math.max(1, Math.min(i.maxLevel, i.botLevel));
    return { tier: lo, level, lift: level - i.botLevel, shown: (table.anchors[lo] as number) - cardEdgePoints(table, i.planAvgCenti, level, i.botLevel) };
  }
  return best;
}

/**
 * The opponent's shown rating after the match: the tier's anchor less the player's card edge over the bot's level
 * (a level worth `levelPointsAt(arenaLevel)`).
 */
export function opponentRating(table: LevelStepTable, tier: number, botLevel: number, planAvgCenti: number | null, arenaLevel: number = botLevel): number {
  const t = Math.max(0, Math.min(table.anchors.length - 1, Math.trunc(tier)));
  return (table.anchors[t] as number) - cardEdgePoints(table, planAvgCenti, botLevel, arenaLevel);
}

/** The MMR after a ladder match against an opponent of shown rating `rating` (A6.8's Elo, K from the ladder rules). */
export function updateMmrVsRating(mmr: number, rating: number, result: LadderResult, rules: LadderRules): number {
  const score = result === 'win' ? 10000 : result === 'draw' ? 5000 : 0;
  return mmr + roundDiv(rules.mmr.k * (score - expectedScoreBp(mmr - rating)), 10000);
}

/** The level step's input for a save's arena: its bot level and tier range, the content's top level. */
export function levelStepArena(t: Content, arena: { botLevel: number; botTiers: readonly [number, number] }): Pick<LevelStepInput, 'botLevel' | 'tiers' | 'maxLevel'> {
  return { botLevel: arena.botLevel, tiers: arena.botTiers, maxLevel: t.economy.maxLevel };
}

/**
 * The skill tier (DESIGN A15.9: counting wins, the Daily's default difficulty) on the level step's anchors, as item 58
 * change 3 step 5 asks ("the skill tier reads the same anchors"): the tier whose anchor is nearest MMR − aim (ties to
 * the lower tier), 0 to the last tier. On A6.8's even anchors it is today's `roundDiv` formula except at exact half
 * steps (MMR 920, 1,020, ...), where it takes the lower tier and `roundDiv` the upper. With the switch off, `warChest.ts` and the UI keep A6.8's formula; the diffs are
 * in `docs/requests/depth-b-level-step.md`, on hold while phase B is for the Ladder only (depth-b round 4, O2): the
 * skill tier serves the War Path, Conquest and the Daily, which keep today's mapping.
 */
export function skillTierFromAnchors(table: Pick<LevelStepTable, 'anchors' | 'aim'>, mmr: number): number {
  const target = Math.trunc(mmr) - table.aim;
  let best = 0;
  for (let t = 1; t < table.anchors.length; t += 1) {
    if (Math.abs((table.anchors[t] as number) - target) < Math.abs((table.anchors[best] as number) - target)) best = t;
  }
  return best;
}

