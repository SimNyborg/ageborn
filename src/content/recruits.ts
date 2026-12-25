/**
 * The found players of Ranked (item 55 design-1; owner decision 2026-10-07, DESIGN A7.1): a found player is a
 * recruit with a collection of its own, not a General's War Plan under a gamer tag. Meta draws its seven
 * troops per age from what a player with those trophies plausibly owns (the arena's drop pool, the starter kit,
 * the rarity allowance) with the leanings below, and spreads its card levels around the arena's bot level.
 *
 * Numbers only (content is data, CLAUDE.md); the rules live in `src/meta/matchmaking.ts` (`recruitPlan`).
 * Every weight is a whole number; a lean is a percent multiplier on a card's ownership weight.
 */
import type { AgeId, RoleGroup } from '@/contracts';

export interface RecruitTables {
  /**
   * How likely a player at these trophies owns and fields a card (weights): the starter kit is in every
   * collection, Commons and Rares drop from Arena 1, Epics arrive from Arena 2 and are fewer.
   */
  ownership: { starter: number; common: number; rare: number; epic: number };
  /**
   * The role groups every age of a recruit's plan fields once where its pool has one (a plan a player builds),
   * except a group its brain's lean sets to 0.
   */
  core: readonly RoleGroup[];
  /** The most Epics in one age's seven, by arena (index 0 = Arena 1). */
  epicCap: readonly number[];
  /**
   * Leanings by the brain the recruit plays (a ladder General's id, `commanderPersonalities`): percent
   * multipliers on troop weights by role group, and on turret weights by rarity. 100 = no lean.
   */
  lean: Readonly<Record<string, { troops: Partial<Record<RoleGroup, number>>; turrets?: Partial<Record<'common' | 'rare' | 'epic', number>> }>>;
  /**
   * The per-card level spread around the recruit's level (weights for −1, 0 and +1; symmetric, so the
   * expected mean is the recruit's level and the gates hold). A recruit at the floor or the top level plays
   * every card at its level, so its mean never drifts.
   */
  levelSpread: { minus: number; zero: number; plus: number };
  /**
   * Per-arena overrides (by arena index, 1-based), on top of the tables above. For the A6.8 check: a found player
   * replaces the labelled bot the tier choice is fitted on, so it must not play clearly stronger than that bot.
   */
  byArena: Readonly<Partial<Record<number, { ownership?: Partial<RecruitTables['ownership']>; fromAge?: AgeId }>>>;
}

export const recruits: RecruitTables = {
  ownership: { starter: 9, common: 4, rare: 3, epic: 3 },
  core: ['infantry', 'ranged', 'heavy', 'antiArmor'],
  epicCap: [0, 1, 1, 2, 2, 2, 3, 3],
  lean: {
    // Pip's brain: opens Ranged and leans on Heavies, and like Pip never fields an Anti-heavy card (A8 match 2).
    pip: { troops: { ranged: 140, heavy: 160, support: 70, antiArmor: 0 } },
    // Kettle's brain: infantry spam, all-in before each evolve.
    kettle: { troops: { infantry: 260, ranged: 80, support: 50 } },
    // Moss's brain: turrets early, Hold, pushes in Overdrive; ranged behind a wall.
    moss: { troops: { ranged: 200, support: 150, infantry: 70 }, turrets: { rare: 160, epic: 220 } },
    // Ledger's brain: Treasury first and big late cards.
    ledger: { troops: { heavy: 170, epic: 160, infantry: 80 } },
    // Boomsworth's brain: artillery and siege range.
    boomsworth: { troops: { ranged: 190, antiArmor: 120, infantry: 80 }, turrets: { rare: 140, epic: 170 } },
    // The Twins' brain: a bit of everything for the answer.
    twins: { troops: { antiArmor: 140, support: 130 } },
    // Rook's brain: counter-picks, so a collection of answers.
    rook: { troops: { antiArmor: 200, ranged: 120, support: 110, heavy: 80 } },
    // Tempest's brain: powers on evolve moments and supports.
    tempest: { troops: { support: 220, epic: 120, heavy: 80 } },
  },
  levelSpread: { minus: 25, zero: 50, plus: 25 },
  byArena: {
    // Arena 8 (A6.8 check, review round 2): from Gunpowder on, the Rares and Epics a recruit drew made it 15-19
    // points stronger than the labelled bots in Standard and Full War (Short, Stone to Medieval, was level). A player
    // there fields Commons in those ages instead; measured to within 7 points in Short, Standard, Full and Last Base.
    // Item 58 phase B refits the tier anchors on found players and can drop this.
    8: { fromAge: 'gunpowder', ownership: { common: 12, rare: 1, epic: 1 } },
  },
};
