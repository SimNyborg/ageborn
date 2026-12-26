/**
 * AI General contracts (DESIGN B15 `bot.ts`, A7, B10). Implemented by WP3 in `src/ai`.
 *
 * Bots issue ordinary commands through the same queue as the player and see only a delayed
 * `Observation` (DESIGN A7.1, B10). Bots are always labeled AI (A7.1).
 */
import type { Command } from './commands';
import type { CompiledContent } from './content';
import type { Side } from './ids';
import type { Observation } from './observation';

/** A General at a tier (DESIGN A7.3 tiers, A7.4 generals, A7.2 utility weights). */
export interface BotProfile {
  generalId: string;
  tier: number;
  mistakeBonusBp: number;
  weights: { aggr: number; turret: number; economy: number; greed: number; patience: number; legendary: number; hold: number };
  openings: string[];
  /**
   * The side whose random streams the bot draws (A7.2 seeds them from the match seed and a side); its own side when
   * absent, and the game never sets it. The tools' mirror rows play each seed a second time with the two bots' streams
   * swapped, so the first-mover row reads the side and not the streams' luck (signatures drop 1, F1d, 2026-12-24).
   */
  seedSide?: Side;
  /**
   * Item 58 phase B, the floor's phase-in (docs/decisions.md, depth-b): the player's arena (`ArenaDef.index`, 1-based)
   * and the matches the player had played before this one (`SaveDoc.matchesPlayed`). The game sets them for Ladder
   * matches only (orchestrator, depth-b round 4): with `DEPTH_B_LIVE` on, a profile with `arena` plays phase B's bot
   * (Home defence from the player's third match, the counter floor from Arena 2), and one without it (War Path,
   * Skirmish, the Daily, Conquest) plays today's bot. The tools' rule lists read an absent field as a player past both.
   * Not part of any hash.
   */
  arena?: number;
  matchesPlayed?: number;
  /**
   * A procedural AI Commander (a labelled one, or a found player): it plays a ladder General's brain
   * (`generalId` is that General) but is not that General, so a General's own touches stay off (Ada & Ivo's weight
   * swap at every evolve, item 55 design-4). Set by `botProfile` for a `personalityOf` profile; absent otherwise.
   * Not part of any hash (release review D5).
   */
  commander?: boolean;
}

/**
 * A bot. The session stamps tick and seq on returned commands, and feeds `onTick` the observation
 * from `snapshotDelayTicks` ago (DESIGN B6, B10).
 */
export interface BotController {
  readonly snapshotDelayTicks: number;
  onTick(obs: Observation): Command[];
}

/** Signature of `createBot` in `src/ai/createBot.ts` (WP3, DESIGN B10). */
export type CreateBot = (profile: BotProfile, side: Side, seed: number, content: CompiledContent) => BotController;
