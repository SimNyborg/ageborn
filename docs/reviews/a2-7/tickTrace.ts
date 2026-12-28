/**
 * REV-A27 tick trace: one live bot match (the probe's setup), printing attack 0 of one unit every tick in a window,
 * with the edge distance to its target and to listed enemies.
 *
 *   npx tsx docs/reviews/a2-7/tickTrace.ts --seed 60 --unit 640 --from 13905 --to 13930 --watch 621,634
 */
import type { FormatId, Side } from '../../../src/contracts';
import { content } from '../../../src/content';
import { createSim } from '../../../src/sim';
import { simCtx } from '../../../src/sim/debug';
import { edgeDist } from '../../../src/sim/geometry';
import { rangeOf } from '../../../src/sim/systems/targeting';
import { HeadlessMatch } from '../../../tools/lib/driver';
import { BALANCED_GENERAL, matchTickCap } from '../../../tools/lib/jobs';
import { loadBots } from '../../../tools/lib/modules';
import { baselinePlan, sideConfig } from '../../../tools/lib/plans';

const argv = process.argv.slice(2);
const opt = (k: string, d: string): string => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] !== undefined ? (argv[i + 1] as string) : d;
};
const seed = Number(opt('seed', '60'));
const unit = Number(opt('unit', '0'));
const from = Number(opt('from', '0'));
const to = Number(opt('to', '0'));
const watch = opt('watch', '').split(',').filter((x) => x !== '').map(Number);
const format = (['short', 'standard'] as const)[(seed - 1) % 2] as FormatId;
const tier = [3, 5, 7, 9][(seed - 1) % 4] as number;
const bots = await loadBots();
const plan = baselinePlan(content);
const sim = createSim({ seed, format, content, sides: [sideConfig(content, plan, { level: 7, label: 'AI', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI', isBot: true })] });
const ctl = (side: Side) => bots.create(content, { generalId: BALANCED_GENERAL, tier, side, seed, format });
const match = new HeadlessMatch(sim, [{ side: 0, controller: ctl(0) }, { side: 1, controller: ctl(1) }]);
const ctx = simCtx(sim);
const max = matchTickCap(content, format);
while (!match.ended && sim.state.tick < Math.min(max, to)) {
  match.step();
  if (sim.state.tick < from) continue;
  const u = ctx.s.units.find((x) => x.id === unit);
  if (!u) continue;
  const r = ctx.rules.unitList[u.ci];
  const st = u.attacks[0];
  if (!r || !st) continue;
  const a = r.attacks[0];
  const ed = (id: number) => {
    const e = ctx.s.units.find((x) => x.id === id);
    const er = e ? ctx.rules.unitList[e.ci] : undefined;
    return e && er ? `${id}:${er.def.id} edge ${(edgeDist(u.x, r.half, e.x, er.half) / 1000).toFixed(1)} hp ${e.hp} st[${e.statuses.map((s) => s.kind).join(',')}] mode ${e.mode}` : `${id}:gone`;
  };
  console.log(`t${sim.state.tick} ${unit}:${r.def.id} x ${u.x} mode ${u.mode} reach ${a ? rangeOf(ctx, u, a) / 1000 : '-'} target ${st.targetId} impact ${st.impactTick} next ${st.nextAttackTick} recheck ${st.retargetTick} | ${[st.targetId, ...watch.filter((w) => w !== st.targetId)].map(ed).join(' | ')}`);
}
