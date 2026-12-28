/**
 * The match story's thresholds (queue item 58 change 6, "The match story"; `docs/design-history/item58-strategic-depth.md`
 * 3.3 change 6). Data only: `src/app/matchStory.ts` reads it while the match-story switch is on, and nothing reads it
 * while the switch is off. It sits outside the compiled content (not in `schema.ts`, not in `compile.ts hashedSlice`),
 * so the content hash and every seeded match stay as they are, like `lead.ts` and `levelStep.ts`.
 *
 * The story is a reading of the public state, never a rule of the match: changing a number here changes what the
 * Result says, not how a match plays. SK14 (`tools/matchStory.ts`) measures whether the reading is true.
 */
export interface MatchStoryTuning {
  /** The public state is sampled once per this many ticks (20 = once a second at 20 ticks a second). */
  sampleTicks: number;
  /**
   * The army lead (trained troops on the lane, valued at their card cost) changes hands only when the other side's
   * army is worth at least `leadRatioX100` / 100 times the holder's and `leadMinGold` more, for `leadHoldSec` samples
   * in a row. The same rule as the skill board's timeline rows (`tools/skill.ts TIMELINE_RULES`), so SK6 and the
   * story count the same changes.
   */
  leadRatioX100: number;
  leadMinGold: number;
  leadHoldSec: number;
  /**
   * The decisive base lead: the winner's base lead (bp of max HP, as the bars show it) reaches this and never falls
   * back below `decisiveFloorBp` before the end. The turning point is the last army-lead change at or before it.
   */
  decisiveBaseLeadBp: number;
  decisiveFloorBp: number;
  /** A fight ends after this long without contact (a hit, a kill or base damage). */
  fightGapMs: number;
  /** Idle gold: gold above this (whole gold) held while the whole army stood behind its own flag ... */
  idleGold: number;
  /** ... for at least this long in one stretch. */
  idleHoldMs: number;
  /** The turning point's line is built from an event this long before it ... */
  momentBeforeMs: number;
  /** ... or this long after it. */
  momentAfterMs: number;
  /** A fight names the turning point only when the leader won it by this much troop value (what the other side lost minus what the leader lost, whole gold). */
  momentFightGold: number;
  /** Fresh troops the leader trained in the window name the turning point (a wave) at this much value (whole gold). */
  momentWaveGold: number;
}

export const MATCH_STORY_TUNING: Readonly<MatchStoryTuning> = {
  sampleTicks: 20,
  leadRatioX100: 125,
  leadMinGold: 100,
  leadHoldSec: 5,
  decisiveBaseLeadBp: 1500,
  decisiveFloorBp: 500,
  fightGapMs: 3000,
  idleGold: 400,
  idleHoldMs: 20_000,
  momentBeforeMs: 15_000,
  momentAfterMs: 5_000,
  momentFightGold: 150,
  momentWaveGold: 250,
};
