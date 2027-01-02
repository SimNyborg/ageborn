/**
 * The level step's ladder table (queue item 58, change 3 steps 5 and 6; `docs/reports/cloud-depth-b.md`). Data only:
 * `meta/levelStep.ts` reads it when `DEPTH_B_LIVE` is on, and nothing reads it while the switch is off. It sits outside
 * the compiled content, so the content hash and every seeded match stay as they are.
 *
 * - `anchors`: each AI tier's measured strength in rating points at equal card levels (tier 0 to X), refitted by
 *   `tools/rating.ts` on the item 58 phase B tiers (`ai/tiers.ts` `depthBTier`) and the +3% level step (depth-b
 *   round 4, refitted on SIM 10.1.0 by depth-b-recheck), tier V kept
 *   at 1,300. Never falling.
 * - `levelPoints`: the rating points one card level is worth at +3% a level, by the arena's bot level (index 1-10;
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
  // `rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch tools/patches/item58-change5.json`,
  // seeds 1 and 10001 pooled (2027-01-01, SIM 10.1.0, +3% a level, 15,200 matches; depth-b-recheck push 2): the
  // refit with tier V at 1,300; VII-X measure within 24 points of each other (phase C's step 4b retunes them).
  // Every seat had the whole floor; in the game Arena 1's tiers 0-II play `depth-b-a1` without the counter floor
  // (today's counter depth), so their true strength there may sit a little below these anchors (not measured).
  anchors: [550, 631, 683, 996, 1094, 1300, 1342, 1429, 1436, 1440, 1453],
  // The same pool's level edge: L3 147 [133, 161], L5 133 [120, 147], L8 142 [128, 156]; each arena level takes the
  // nearest measured level's (L4 ties to L3, as `tools/rating.ts` does), rounded to 10 (index 0 is unused).
  levelPoints: [150, 150, 150, 150, 150, 130, 130, 140, 140, 140, 140],
  range: 2,
  liftCost: 30,
  aim: 70,
};
