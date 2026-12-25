/**
 * The level step's ladder table (queue item 58, change 3 steps 5 and 6; `docs/reports/cloud-depth-b.md`). Data only:
 * `meta/levelStep.ts` reads it when `DEPTH_B_LIVE` is on, and nothing reads it while the switch is off. It sits outside
 * the compiled content, so the content hash and every seeded match stay as they are.
 *
 * - `anchors`: each AI tier's measured strength in rating points at equal card levels (tier 0 to X), refitted by
 *   `tools/rating.ts` on the item 58 phase B tiers (`ai/tiers.ts` `depthBTier`) and the +3.5% level step, tier V kept
 *   at 1,300. Never falling.
 * - `levelPoints`: the rating points one card level is worth at +3.5% a level, by the arena's bot level (index 1-10;
 *   the rating run's fitted level edge at the measured level nearest, A6.8's "a level edge per level band").
 * - `range`: how far the bot's card level may step from the arena's level (the owner said ±2), never above
 *   `economy.maxLevel` and never below 1.
 * - `liftCost`: rating points a level of step costs in the choice, so a bot plays at the arena's level unless the
 *   step brings it clearly nearer (no strong cards on a weak tier for a near tie).
 * - `aim`: matchmaking picks the tier and level whose shown strength is nearest rating + edge − `aim` (70 points,
 *   about a 60% expected win, A6.8).
 */
export interface LevelStepTable {
  anchors: readonly number[];
  levelPoints: readonly number[];
  range: number;
  liftCost: number;
  aim: number;
}

export const LEVEL_STEP_LADDER: Readonly<LevelStepTable> = {
  anchors: [457, 598, 622, 1048, 1048, 1300, 1300, 1364, 1364, 1395, 1395],
  levelPoints: [220, 220, 220, 220, 220, 220, 220, 220, 220, 220, 220],
  range: 2,
  liftCost: 30,
  aim: 70,
};
