/**
 * `createBot` (DESIGN B10, B15 `bot.ts`): the controller for an AI General at a tier.
 *
 * - Old Grogg (a scripted General in content, or `grogg` without a General table) gets the scripted
 *   tutorial brain (scripted.ts); `profile.openings` carries his script.
 * - Every other General, Echo of You and procedural AI Commanders get the utility brain (A7.2) with
 *   their personality (personalities.ts).
 *
 * The controller only ever sees the `Observation` the session hands it (A7.1), and its RNG is seeded
 * from the match seed and its side, so the same match always plays the same way.
 */
import type { BotProfile, CompiledContent, CreateBot, Side } from '@/contracts';
import { DEPTH_B_LIVE } from '@/core';
import { UtilityController, type AiBotController } from './controller';
import { personalityFor } from './personalities';
import { depthBRules, utilityWithRules } from './rules';
import { ScriptedController } from './scripted';

/**
 * Creates the bot controller for a profile. The concrete type is exposed as `AiBotController`.
 *
 * Item 58 phase B: with `DEPTH_B_LIVE` on, a utility bot in a Ladder match (a profile with `arena`, which the game sets
 * for the Ladder only) plays step 4a's tiers and the phase-in floor for its profile (`depthBRules`); every other bot,
 * and every bot with the switch off (today), is the A7.3 bot, unchanged.
 */
export const createBot: CreateBot = (profile, side, seed, content): AiBotController => liveBot(profile, side, seed, content, DEPTH_B_LIVE);

/** Whether phase B's bot plays this profile once the switch is on: a Ladder match, the only mode that sets `arena`. */
export function isDepthBMatch(profile: Pick<BotProfile, 'arena'>): boolean {
  return profile.arena !== undefined;
}

/** `createBot` with the phase B switch as an argument, so tests can play the switched-on game while it is off. */
export function liveBot(profile: BotProfile, side: Side, seed: number, content: CompiledContent, depthB: boolean): AiBotController {
  const persona = personalityFor(content, profile.generalId);
  if (persona.scripted) return new ScriptedController(profile, side, seed, content);
  return depthB && isDepthBMatch(profile) ? utilityWithRules(profile, side, seed, content, depthBRules(profile)) : new UtilityController(profile, side, seed, content);
}

/**
 * `createBot` with experiment rules (item 58, `rules.ts`). The game never calls it: the headless tools find it as an
 * optional export of `src/ai`. With an empty list it is the A7.3 bot, as `createBot` plays it with the switch off.
 */
export function createBotWithRules(profile: BotProfile, side: Side, seed: number, content: CompiledContent, rules: readonly string[]): AiBotController {
  if (rules.length === 0) return liveBot(profile, side, seed, content, false);
  return utilityWithRules(profile, side, seed, content, rules);
}
