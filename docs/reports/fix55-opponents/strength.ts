/**
 * Item 55 design-1, the A6.8 strength check: found players (recruits) against the labelled Ladder bots they
 * replace. For each save (an arena, a match number), both picks play the same reference player (the save's own
 * active War Plan at its own card levels, played by the Balanced brain at the opponent's tier) on the same seed.
 * The 60% target comes from the tier choice (A6.8), so it holds when the recruits win as often as the bots.
 * Run: npx tsx docs/reports/fix55-opponents/strength.ts <arenaIndex> <from> <to> <format>
 * Each line is "seed labelled found" (W: the bot won); a "skip" row is a Warden match, left out of both rates.
 */
import { content } from '@/content';
import { createMeta } from '@/meta';
import { createBot, botProfile, BALANCED_BRAIN_ID } from '@/ai';
import { createSim } from '@/sim';
import type { Clock, SaveDoc } from '@/contracts';
import { matchSetupFor } from '@/app/matchSetup';
import { botSeed } from '@/app/battle';
import { scripted } from '@/meta/test/helpers';
import { allowedPlan, commanderId, commanderInfo, generalDef, levelsFor } from '@/meta/matchmaking';
import { formatAges } from '@/meta/formats';
import type { OpponentSpec } from '@/contracts';
import { HeadlessMatch } from '../../../tools/lib/driver';

import { recruits } from '@/content/recruits';

// RECRUITS='{"epicCap":[...]}' tries other recruit numbers without editing the content (tuning runs only).
if (process.env.RECRUITS) Object.assign(recruits, JSON.parse(process.env.RECRUITS));
const M = createMeta();
const clock: Clock = { now: () => Date.UTC(2026, 11, 20, 12) } as Clock;
const [arena, from, to, format] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), process.argv[5] ?? 'short'];
for (let m = from; m < to; m += 1) {
  const s0 = scripted(3 + (m % 5), arena);
  // The reference player's cards at the arena's bot level (A6.8: the bot level follows the arena).
  const lvl = content.arenas.list[arena]!.botLevel;
  const collection = Object.fromEntries(Object.entries(s0.collection).map(([id, e]) => [id, { ...e, level: lvl }]));
  const s: SaveDoc = { ...s0, collection, matchesPlayed: 20 + m, lossStreak: 0, flags: { ...s0.flags, 'meta.ladderPlayed': true } };
  const row: string[] = [String(m)];
  const found = M.pickOpponent(s, 'ladder', content, clock, { format, online: true });
  // TWIN=1: the labelled side is the found player's twin, the same brain, tier and level with the brain General's
  // War Plan (what a Commander of that brain fields), so only the plan and the level spread differ.
  const twin = (): OpponentSpec => {
    const brain = commanderInfo(found.generalId)!.personalityOf;
    const a = content.arenas.list[arena]!;
    const plan = allowedPlan(M.content, generalDef(M.content, brain)!.warPlan, formatAges(M.content, format), a.botMaxRarity, {}, a.index - 1);
    return { ...found, generalId: commanderId(brain, null), side: { ...found.side, loadouts: plan, levels: levelsFor(M.content, found.level) } };
  };
  for (const online of [false, true]) {
    const o = online ? found : process.env.TWIN ? twin() : M.pickOpponent(s, 'ladder', content, clock, { format });
    // The Warden is the labelled Ladder's boss (A6.8, 1 in 5 Arena 8 matches): no found player replaces him, so the
    // row counts only the found side; leave these rows out of both rates.
    if (o.generalId === 'warden') { row.push('skip'); if (process.env.DETAIL) row.push('-'); continue; }
    const setup = matchSetupFor(s, o, 'ladder', content, {});
    const sim = createSim(setup.config);
    const foe = createBot(setup.brain.profile, 1, botSeed(setup.config.seed, 1), content);
    const me = createBot(botProfile(content, { generalId: BALANCED_BRAIN_ID, tier: Math.min(10, o.tier + Number(process.env.REF_UP ?? 0)) }), 0, botSeed(setup.config.seed, 0), content);
    const match = new HeadlessMatch(sim, [{ side: 0, controller: me }, { side: 1, controller: foe }]);
    const out = match.run({ maxTicks: 40_000 });
    const w = sim.state.outcome?.winner;
    row.push(w === 1 ? 'W' : w === 0 ? 'L' : 'D');
    if (process.env.DETAIL) row.push(`${o.generalId.split(':')[1] ?? o.generalId}@${o.level}`);
    void out;
  }
  console.log(row.join(' '));
}
