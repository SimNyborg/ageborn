/**
 * Item 55 design-4, the War Path gate rows: every War Path level on the new General plans against the plans they
 * replace, the same seeds and the same reference player. The reference is a save's own War Plan at the level's bot
 * level, played by the Balanced brain at the level's Normal tier. OLD=<json> swaps in the old plans (a dump of every
 * General's `warPlan`, made on the commit before the change, or a file with only the Generals to swap); NOSWAP=1 drops
 * the Twins' per-age weights (the AI before item 55); AGES=<json> sets per-age weights by General, in place of the
 * content's.
 * LEVELS=<id,...> plays only those levels; FROM=<n> starts the seeds at n (fresh seeds for a rerun).
 * Run: npx tsx docs/reports/fix55-opponents/warpath.ts <seeds> [generalId,...]  (prints "level general seed result")
 */
import { readFileSync } from 'node:fs';
import { content as live } from '@/content';
import { createMeta } from '@/meta';
import { createBot, botProfile, BALANCED_BRAIN_ID } from '@/ai';
import { createSim } from '@/sim';
import type { Clock, SaveDoc } from '@/contracts';
import { matchSetupFor } from '@/app/matchSetup';
import { botSeed } from '@/app/battle';
import { scripted } from '@/meta/test/helpers';
import { HeadlessMatch } from '../../../tools/lib/driver';

/**
 * The content with the old plans swapped in and, with NOSWAP=1, without the Twins' per-age weights (a shallow copy:
 * the compiled content is frozen).
 */
function variant(file: string | undefined, noSwap: boolean): typeof live {
  const old = file ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, (typeof live.generals.list)[string]['warPlan']>) : {};
  const ages = process.env.AGES ? (JSON.parse(readFileSync(process.env.AGES, 'utf8')) as Record<string, unknown>) : {};
  const list = Object.fromEntries(
    Object.entries(live.generals.list).map(([id, g]) => {
      const { ageWeights: _drop, ...rest } = g as typeof g & { ageWeights?: unknown };
      const swap = ages[id] ? { ageWeights: ages[id] } : {};
      return [id, { ...(noSwap ? rest : g), ...(id in old ? { warPlan: old[id]! } : {}), ...swap }];
    }),
  );
  return { ...live, generals: { ...live.generals, list } } as typeof live;
}
const content = process.env.OLD || process.env.NOSWAP || process.env.AGES ? variant(process.env.OLD, process.env.NOSWAP === '1') : live;
const M = createMeta();
const clock: Clock = { now: () => Date.UTC(2026, 11, 20, 12) } as Clock;
const seeds = Number(process.argv[2] ?? 10);
const only = process.argv[3]?.split(',');
const levels = process.env.LEVELS?.split(',');
const from = Number(process.env.FROM ?? 0);
const wp = content.warPath;
for (const id of wp.order) {
  const level = wp.levels[id]!;
  if (only && !only.includes(level.general)) continue;
  if (levels && !levels.includes(id)) continue;
  const region = content.order.ages.indexOf(level.region);
  for (let k = from; k < from + seeds; k += 1) {
    const s0 = scripted(1 + k, Math.min(region, content.arenas.list.length - 1));
    const collection = Object.fromEntries(Object.entries(s0.collection).map(([c, e]) => [c, { ...e, level: level.botLevel }]));
    const s: SaveDoc = { ...s0, collection, matchesPlayed: 20 + k };
    const o = M.pickOpponent(s, 'warPath', content, clock, { warPath: { level: id, difficulty: 'normal' } });
    if (process.env.DEBUG && k === 0) console.log(JSON.stringify(o.side.loadouts[level.region]?.units));
    const setup = matchSetupFor(s, o, 'warPath', content, {});
    const sim = createSim(setup.config);
    const foe = createBot(setup.brain.profile, 1, botSeed(setup.config.seed, 1), content);
    const me = createBot(botProfile(content, { generalId: BALANCED_BRAIN_ID, tier: o.tier }), 0, botSeed(setup.config.seed, 0), content);
    new HeadlessMatch(sim, [{ side: 0, controller: me }, { side: 1, controller: foe }]).run({ maxTicks: 40_000 });
    const w = sim.state.outcome?.winner;
    console.log(`${id} ${level.general} ${k} ${w === 0 ? 'W' : w === 1 ? 'L' : 'D'}`);
  }
}
