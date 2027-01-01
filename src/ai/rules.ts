/**
 * AI experiment rules (item 58 change 3 "Opponents that punish", steps 1-3; docs/design-history/item58-strategic-depth.md).
 *
 * `createBotWithRules` builds the same utility bot as `createBot` with named switches on. The game never calls it: it is
 * for the headless tools (`sim-cli skill --ai-rules`, `sim-cli punish`), so live play, the goldens and `SIM_VERSION` stay
 * as they are until a rule is adopted into the tier rows. With no rules it returns exactly the bot `createBot` returns.
 *
 * Rules:
 *
 * - `trace`: records every decision while the bot's gate is threatened (2 or more enemy troops within 450 lu of its gate,
 *   or its base hit in the last 2 s) with what the Home power needed: reload, gold, a target, the ROI bar, and what the
 *   bot did instead (step 1's trace). Behaviour is unchanged; the trace reads no random numbers.
 * - `floor-home`: tiers 0-VI cast a loaded, affordable Home power on auto-aim while the gate is threatened.
 * - `floor-counter`: tiers whose counter depth is 0 train the counter to the largest enemy role group with chance
 *   (m − 1) × 50%, m = 1 + 2.5 × max(0, s − 0.4) capped at 2, s that group's share of the visible enemy army value.
 * - `floor-turrets`: no lone troop into the enemy turrets: with no own troop on the lane or in the queue, the bot trains
 *   only when it can pay for two of the card, against 2 or more turrets at tiers 0-II and 1 or more from tier III.
 * - `floor`: the three floor rules together.
 * - `last-stand` (tier III+): while the enemy's Last Stand is armed or charging and more than 6 own troops stand within
 *   its radius of the enemy gate, the bot holds at the farthest flag (800 lu) for at most 15 s, and charges again once
 *   the stand has fired or the enemy base is at 15% or less.
 * - `last-stand-4`: `last-stand` started at 4 or more own troops in the band (the count at which the bots fire their own
 *   horn), an A/B variant of the design's "more than 6".
 * - `age-window` (item 58 change 1's AI term, tier V+): for 20 s after reaching a new age before the enemy, the push gate
 *   asks 0.75 of its usual army; while the enemy is ahead in age, the bot holds inside its turret cover until its own
 *   Ascension. Neither applies in Overdrive or Siege, where the gate is already at parity.
 * - `ab-counter`: the counter depth interpolates between the two listed rows as a per-decision chance (tier II: 0 or 1,
 *   IV: 1 or 3, VI: 3 or all), instead of taking the lower row (step 3's A/B).
 * - `ab-no-forts`, `ab-no-punish`, `ab-no-craft`, `ab-no-turret2`: each even-tier switch off alone (II forts, IV
 *   punishThin, VI econPlan, waveCommit, readsHeldLine and the first base turret, VIII the second base turret).
 * - `step-4a`: step 4a's tier changes ahead of their release (`step4aTier` in `tiers.ts`): tier VIII builds one base
 *   turret (the lead's decision 4).
 * - `depth-b`: the whole of step 4a (phase B, `depthBTier` in `tiers.ts`): tier VIII's one base turret and the counter
 *   depth spread over the paired tiers, drawn per decision where a tier sits between two depths. With the floor rules
 *   that {@link depthBRules} picks for a profile it is what the game plays once `DEPTH_B_LIVE` is on.
 * - `first-cut-bait` (item 15 4.8, the Samurai Age only): bait before the hit from tier V (`cutBait`), off in the game
 *   until it passes after the A2.7 fix (the orchestrator's ruling 2 on push 37's review).
 * - `first-cut-off` (item 15 4.8, 4d's `strength` rows): the First Cut hints off: no ×1.5 against a ready Draw troop, a
 *   Draw troop's drop at its plain value, and no Hold against chargers (`cutHints`, `cutHold`).
 * - `depth-b-a1` (with `depth-b` only): Arena 1's step 4a, where the tiers below III keep today's counter depth (0),
 *   so a new player meets tier II as today (SK9b); from Arena 2 the counter floor gives those tiers counters anyway.
 *
 * - `near-tie-off`, `near-tie-250`, `near-tie-300` (DROP2-BOTS): drop 2's near-tie rule of the train choice off, or
 *   its band at 250 or 300 bp instead of `NEAR_TIE_BP` (the A/B and the band reads).
 *
 * Every random draw a rule makes comes from its own stream (`bot:<seed>:<side>:rules`), so turning one rule on does not
 * reshuffle the brain's other draws.
 */
import type { BotProfile, CompiledContent, Side } from '@/contracts';
import { BP, type Sfc32State } from '@/core';
import { UtilityController, botSeed, type AiBotController } from './controller';
import { personalityFor } from './personalities';
import { COUNTER_DEPTH_ALL, CUT_BAIT_FROM, depthBTier, step4aTier, tierParams, type TierParams } from './tiers';

export const AI_RULES = ['trace', 'floor', 'floor-home', 'floor-counter', 'floor-turrets', 'last-stand', 'last-stand-4', 'age-window', 'ab-counter', 'ab-no-forts', 'ab-no-punish', 'ab-no-craft', 'ab-no-turret2', 'step-4a', 'depth-b', 'depth-b-a1', 'first-cut-bait', 'first-cut-off', 'near-tie-off', 'near-tie-250', 'near-tie-300'] as const;
export type AiRuleId = (typeof AI_RULES)[number];

/** The parsed switches the brain and controller read. */
export interface AiRules {
  trace: boolean;
  floorHome: boolean;
  floorCounter: boolean;
  floorTurrets: boolean;
  lastStand: boolean;
  /** `last-stand-4`: the same play, started at 4 or more own troops in the band instead of more than 6. */
  lastStandWide: boolean;
  ageWindow: boolean;
  abCounter: boolean;
  /** `depth-b`: step 4a's counter depth, drawn per decision where a tier sits between two depths. */
  depthB: boolean;
  /** `depth-b-a1`: Arena 1's step 4a (tiers below III at today's counter depth). */
  depthBArena1: boolean;
}

export function isAiRule(x: string): x is AiRuleId {
  return (AI_RULES as readonly string[]).includes(x);
}

/** Parses a rule list; unknown names throw, so a typo never runs a live bot by mistake. */
export function parseRules(list: readonly string[]): { rules: AiRules; tierOff: readonly AiRuleId[] } {
  const bad = list.filter((r) => !isAiRule(r));
  if (bad.length > 0) throw new Error(`unknown AI rule ${bad.join(', ')} (${AI_RULES.join(', ')})`);
  const has = (r: AiRuleId): boolean => list.includes(r);
  if (has('ab-counter') && has('depth-b')) throw new Error('AI rules ab-counter and depth-b both set the counter depth; pick one');
  if (has('depth-b-a1') && !has('depth-b')) throw new Error('AI rule depth-b-a1 needs depth-b');
  return {
    rules: {
      trace: has('trace'),
      floorHome: has('floor') || has('floor-home'),
      floorCounter: has('floor') || has('floor-counter'),
      floorTurrets: has('floor') || has('floor-turrets'),
      lastStand: has('last-stand') || has('last-stand-4'),
      lastStandWide: has('last-stand-4'),
      ageWindow: has('age-window'),
      abCounter: has('ab-counter'),
      depthB: has('depth-b'),
      depthBArena1: has('depth-b-a1'),
    },
    tierOff: (['ab-no-forts', 'ab-no-punish', 'ab-no-craft', 'ab-no-turret2', 'step-4a', 'depth-b', 'depth-b-a1', 'first-cut-bait', 'first-cut-off', 'near-tie-off', 'near-tie-250', 'near-tie-300'] as const).filter(has),
  };
}

/** A copy of the tier row with the `ab-no-*` switches off (each sets its column to the odd tier below's value). */
export function tierWithSwitchesOff(base: TierParams, off: readonly AiRuleId[]): TierParams {
  const t: TierParams = { ...base };
  if (off.includes('ab-no-forts') && t.tier < 5) t.fortKinds = [];
  if (off.includes('ab-no-punish')) t.punishThin = false;
  if (off.includes('ab-no-craft')) {
    t.econPlan = false;
    t.waveCommit = false;
    t.readsHeldLine = false;
    if (t.tier < 8) t.baseTurrets = 0;
  }
  if (off.includes('ab-no-turret2')) t.baseTurrets = Math.min(t.baseTurrets, 1);
  if (off.includes('first-cut-bait')) t.cutBait = t.tier >= CUT_BAIT_FROM;
  if (off.includes('first-cut-off')) {
    t.cutHints = false;
    t.cutHold = false;
  }
  if (off.includes('near-tie-off')) t.nearTieBp = 0;
  if (off.includes('near-tie-250')) t.nearTieBp = 250;
  if (off.includes('near-tie-300')) t.nearTieBp = 300;
  if (off.includes('depth-b')) return depthBTier(t, off.includes('depth-b-a1'));
  return off.includes('step-4a') ? step4aTier(t) : t;
}

/**
 * The counter depth's interpolation for `ab-counter`: the lower and upper listed rows' depths and the chance (bp) of the
 * upper one. The listed rows are those of A7.3 (tiers 0, I, III, V, VII, X); `tierParams` takes the lower row.
 */
export function counterDepthSpan(tier: number): { lo: number; hi: number; hiBp: number } {
  const rows: readonly [number, number][] = [
    [0, 0],
    [1, 0],
    [3, 1],
    [5, 3],
    [7, COUNTER_DEPTH_ALL],
    [10, COUNTER_DEPTH_ALL],
  ];
  const t = Math.min(10, Math.max(0, Math.trunc(tier))) * 100;
  let lo = rows[0] as [number, number];
  for (const r of rows) if (r[0] * 100 <= t) lo = r;
  const hi = rows.find((r) => r[0] * 100 >= t) ?? lo;
  const span = (hi[0] - lo[0]) * 100;
  const hiBp = span === 0 ? 0 : Math.trunc(((t - lo[0] * 100) * BP) / span);
  return { lo: tierParams(lo[0]).counterDepth, hi: tierParams(hi[0]).counterDepth, hiBp };
}

/**
 * One threatened-gate decision under `trace`: what the Home power needed and what the bot did. Gold is whole gold.
 * `cause` is the first reason the Home power did not go out, in the order a player would check: the bot was not
 * deciding (action cap), no Home power, reloading, too little gold, no target in reach, below the ROI bar, held back
 * by bait discipline, beaten by another action, replaced by a mistake, still in its opening, or cast.
 */
export interface HomeTraceEntry {
  tick: number;
  tier: number;
  near: number;
  hit: boolean;
  gold: number;
  cost: number;
  value: number;
  roiBp: number;
  barBp: number;
  cause: 'pending' | 'actionCap' | 'noPower' | 'reload' | 'gold' | 'noTarget' | 'roiBar' | 'discipline' | 'outscored' | 'mistake' | 'opening' | 'cast';
  /** The action the bot took instead (its kind), or null. */
  did: string | null;
}

/** The rule state a controller hands its brain. */
export interface RuleKit {
  rules: AiRules;
  rng: Sfc32State;
}

/**
 * Matches before the floor's Home defence applies (the lead's decision 1: from a player's match 3, after the two
 * onboarding matches) and the first arena of the counter floor (Arena 2).
 */
export const FLOOR_HOME_FROM_MATCHES = 2;
export const FLOOR_COUNTER_FROM_ARENA = 2;

/**
 * The rules the game plays for a profile once `DEPTH_B_LIVE` is on (item 58 phase B): step 4a's tiers (`depth-b`),
 * Home defence (`floor-home`, tiers 0-VI) once the player has played its two onboarding matches, and the counter floor
 * (`floor-counter`, counter depth 0) from Arena 2; in Arena 1 the tiers below III keep today's counter depth
 * (`depth-b-a1`). A profile without `matchesPlayed` or `arena` (the tools, Skirmish
 * built by hand, dev pages) is treated as a player past both, so the bot plays the whole phase-in floor.
 */
export function depthBRules(profile: Pick<BotProfile, 'arena' | 'matchesPlayed'>): string[] {
  const out = ['depth-b'];
  if ((profile.matchesPlayed ?? FLOOR_HOME_FROM_MATCHES) >= FLOOR_HOME_FROM_MATCHES) out.push('floor-home');
  if ((profile.arena ?? FLOOR_COUNTER_FROM_ARENA) >= FLOOR_COUNTER_FROM_ARENA) out.push('floor-counter');
  else out.push('depth-b-a1');
  return out;
}

/**
 * The utility bot with experiment rules (see the file comment); `createBotWithRules` (`createBot.ts`) and the game's
 * `createBot` with `DEPTH_B_LIVE` on build it. The list must not be empty.
 */
export function utilityWithRules(profile: BotProfile, side: Side, seed: number, content: CompiledContent, rules: readonly string[]): AiBotController {
  const { rules: r, tierOff } = parseRules(rules);
  if (personalityFor(content, profile.generalId).scripted) throw new Error('AI rules apply to the utility brain only');
  const kit: RuleKit = { rules: r, rng: botSeed(seed, profile.seedSide ?? side, 'rules') };
  return new UtilityController(profile, side, seed, content, { kit, tierOff });
}
