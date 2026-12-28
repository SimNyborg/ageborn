/**
 * A quick side and tier check for the A2.7 reach retarget (SIM_VERSION 10.1.0): live bot matches, the Balanced General
 * at tiers `--t0` and `--t1`, the same seeds every run; prints side 0's wins, side 1's wins and draws.
 *
 *   npx tsx tools/retargetSides.ts [--seeds 64] [--first 1] [--t0 7] [--t1 7]
 */
import type { FormatId, Side } from '../src/contracts';
import { content } from '../src/content';
import { createSim } from '../src/sim';
import { HeadlessMatch } from './lib/driver';
import { BALANCED_GENERAL, matchTickCap } from './lib/jobs';
import { loadBots } from './lib/modules';
import { baselinePlan, sideConfig } from './lib/plans';

const argv = process.argv.slice(2);
const opt = (k: string, d: string): number => {
  const i = argv.indexOf(`--${k}`);
  return Number(i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : d);
};
const seeds = opt('seeds', '64');
const first = opt('first', '1');
const tiers = [opt('t0', '7'), opt('t1', '7')] as const;
const FORMATS: readonly FormatId[] = ['short', 'standard'];

const bots = await loadBots();
const plan = baselinePlan(content);
const wins = [0, 0, 0];
for (let seed = first; seed < first + seeds; seed += 1) {
  const format = FORMATS[(seed - 1) % 2] as FormatId;
  const sim = createSim({ seed, format, content, sides: [sideConfig(content, plan, { level: 7, label: 'AI', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI', isBot: true })] });
  const ctl = (side: Side) => bots.create(content, { generalId: BALANCED_GENERAL, tier: tiers[side], side, seed, format });
  const m = new HeadlessMatch(sim, [
    { side: 0, controller: ctl(0) },
    { side: 1, controller: ctl(1) },
  ]);
  const out = m.run({ maxTicks: matchTickCap(content, format) });
  const w = out?.winner;
  const slot = w === 0 ? 0 : w === 1 ? 1 : 2;
  wins[slot] = (wins[slot] ?? 0) + 1;
}
console.log(`content ${content.hash}; tiers ${tiers[0]} vs ${tiers[1]}, ${seeds} seeds from ${first}: side 0 ${wins[0]}, side 1 ${wins[1]}, draws ${wins[2]}`);
