/**
 * REV-A27 cost check: plays the probe's 32 live bot matches once on this checkout, keeps each as a replay, then times
 * only the sim by re-simulating the replays (`verifyReplay`, no bots) `--runs` times, interleaved per run.
 *
 *   npx tsx docs/reviews/a2-7/costReplay.ts [--seeds 32] [--runs 5]
 */
import type { FormatId, ReplayDoc, Side } from '../../../src/contracts';
import { content } from '../../../src/content';
import { buildReplay, createSim, verifyReplay } from '../../../src/sim';
import { HeadlessMatch } from '../../../tools/lib/driver';
import { BALANCED_GENERAL, matchTickCap } from '../../../tools/lib/jobs';
import { loadBots } from '../../../tools/lib/modules';
import { baselinePlan, sideConfig } from '../../../tools/lib/plans';

const argv = process.argv.slice(2);
const opt = (k: string, d: string): number => {
  const i = argv.indexOf(`--${k}`);
  return Number(i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : d);
};
const seeds = opt('seeds', '32');
const runs = opt('runs', '5');
const bots = await loadBots();
const plan = baselinePlan(content);
const docs: ReplayDoc[] = [];
let ticks = 0;
for (let seed = 1; seed <= seeds; seed += 1) {
  const format = (['short', 'standard'] as const)[(seed - 1) % 2] as FormatId;
  const tier = [3, 5, 7, 9][(seed - 1) % 4] as number;
  const sim = createSim({ seed, format, content, sides: [sideConfig(content, plan, { level: 7, label: 'AI', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI', isBot: true })] });
  const ctl = (side: Side) => bots.create(content, { generalId: BALANCED_GENERAL, tier, side, seed, format });
  new HeadlessMatch(sim, [{ side: 0, controller: ctl(0) }, { side: 1, controller: ctl(1) }]).run({ maxTicks: matchTickCap(content, format) });
  ticks += sim.state.tick;
  docs.push(buildReplay(sim));
}
const per: number[] = [];
for (let k = 0; k < runs; k += 1) {
  const t0 = performance.now();
  for (const d of docs) if (!verifyReplay(d, content).ok) throw new Error('replay failed');
  per.push(((performance.now() - t0) * 1000) / ticks);
}
const sorted = [...per].sort((a, b) => a - b);
console.log(`content ${content.hash}: ${seeds} matches, ${ticks} ticks; sim-only us/tick per run ${per.map((x) => x.toFixed(2)).join(' ')}; median ${(sorted[Math.floor(runs / 2)] as number).toFixed(2)}, min ${(sorted[0] as number).toFixed(2)}`);
