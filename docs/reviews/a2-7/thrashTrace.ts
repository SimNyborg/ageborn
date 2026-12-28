/**
 * REV-A27 thrash trace for the A2.7 reach retarget: plays the same live bot matches as tools/retargetProbe.ts and, for
 * every switch of attack 0 away from a live enemy unit, records whether the unit swung at its new target before its
 * next switch (a productive switch) or switched again first (churn), and whether it went straight back (A -> B -> A
 * with no swing in between: a ping-pong). Optionally lists the switch sequence of the busiest units.
 *
 *   npx tsx docs/reviews/a2-7/thrashTrace.ts --seeds 64,60,48 [--grace 0] [--list 3]
 *
 * Read only: it reads the sim through `simCtx` and never changes it.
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

const TIERS = [3, 5, 7, 9] as const;
const FORMATS: readonly FormatId[] = ['short', 'standard'];
const argv = process.argv.slice(2);
const opt = (k: string, d: string): string => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] !== undefined ? (argv[i + 1] as string) : d;
};
const seeds = opt('seeds', '64').split(',').map(Number);
const list = Number(opt('list', '0'));

interface Sw { tick: number; from: number; to: number; out: boolean; dFrom: number; dTo: number; reach: number; still: boolean }

const bots = await loadBots();
const plan = baselinePlan(content);
const tot = { switches: 0, out: 0, productive: 0, churn: 0, pingpong: 0, pingpongOut: 0, lastOpen: 0, maxPerUnit: 0, maxIn1s: 0 };
for (const seed of seeds) {
  const format = FORMATS[(seed - 1) % 2] as FormatId;
  const tier = TIERS[(seed - 1) % 4] as number;
  const sim = createSim({ seed, format, content, sides: [sideConfig(content, plan, { level: 7, label: 'AI', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI', isBot: true })] });
  const ctl = (side: Side) => bots.create(content, { generalId: BALANCED_GENERAL, tier, side, seed, format });
  const match = new HeadlessMatch(sim, [{ side: 0, controller: ctl(0) }, { side: 1, controller: ctl(1) }]);
  const max = matchTickCap(content, format);
  const ctx = simCtx(sim);
  const prev = new Map<number, number>();
  const prevImp = new Map<number, number>();
  const lastX = new Map<number, number>();
  const seq = new Map<number, Sw[]>();
  const kind = new Map<number, string>();
  // per unit: the open switch waiting for a swing, and the one before it
  const open = new Map<number, { sw: Sw; prevFrom: number; swungSincePrev: boolean }>();
  const stats = { switches: 0, out: 0, productive: 0, churn: 0, pingpong: 0, pingpongOut: 0 };
  while (!match.ended && sim.state.tick < max) {
    match.step();
    const byId = new Map(ctx.s.units.map((u) => [u.id, u] as const));
    for (const u of ctx.s.units) {
      if (u.hp <= 0 || u.fort) continue;
      const st = u.attacks[0];
      const r = ctx.rules.unitList[u.ci];
      const a = r?.attacks[0];
      if (!st || !r || !a) continue;
      kind.set(u.id, r.def.id);
      const before = prev.get(u.id) ?? 0;
      const now = st.targetId;
      // a swing started this tick on the current target
      const started = (prevImp.get(u.id) ?? 0) === 0 && st.impactTick !== 0;
      if (before > 0 && now > 0 && now !== before) {
        const old = byId.get(before);
        const nu = byId.get(now);
        if (old && old.hp > 0 && nu) {
          const or = ctx.rules.unitList[old.ci];
          const nr = ctx.rules.unitList[nu.ci];
          const reach = rangeOf(ctx, u, a);
          const dFrom = or ? edgeDist(u.x, r.half, old.x, or.half) : -1;
          const dTo = nr ? edgeDist(u.x, r.half, nu.x, nr.half) : -1;
          const sw: Sw = { tick: sim.state.tick, from: before, to: now, out: !old.fort && dFrom > reach, dFrom, dTo, reach, still: lastX.get(u.id) === u.x };
          stats.switches += 1;
          if (sw.out) stats.out += 1;
          const o = open.get(u.id);
          if (o) {
            // the previous switch was followed by another before any swing: churn
            stats.churn += 1;
            if (o.sw.from === now) {
              stats.pingpong += 1;
              if (sw.out && o.sw.out) stats.pingpongOut += 1;
            }
          }
          open.set(u.id, { sw, prevFrom: before, swungSincePrev: false });
          const l = seq.get(u.id) ?? [];
          l.push(sw);
          seq.set(u.id, l);
        }
      }
      if (started) {
        const o = open.get(u.id);
        if (o && st.targetId === o.sw.to) stats.productive += 1;
        open.delete(u.id);
      }
      prev.set(u.id, now);
      prevImp.set(u.id, st.impactTick);
    }
    for (const u of ctx.s.units) lastX.set(u.id, u.x);
  }
  let maxPerUnit = 0;
  let maxIn1s = 0;
  for (const l of seq.values()) {
    maxPerUnit = Math.max(maxPerUnit, l.length);
    for (let i = 0; i < l.length; i += 1) {
      let k = i;
      while (k + 1 < l.length && (l[k + 1] as Sw).tick - (l[i] as Sw).tick < 20) k += 1;
      maxIn1s = Math.max(maxIn1s, k - i + 1);
    }
  }
  console.log(`seed ${seed} ${format} tier ${tier} ticks ${sim.state.tick} hash ${sim.hash()}: switches ${stats.switches} (beyond reach ${stats.out}), followed by a swing at the new target ${stats.productive}, switched again before any swing ${stats.churn} (straight back ${stats.pingpong}, both beyond-reach ${stats.pingpongOut}), still open at the end ${open.size}; most switches by one unit ${maxPerUnit}, most within 1 s ${maxIn1s}`);
  for (const k of Object.keys(stats) as (keyof typeof stats)[]) tot[k] += stats[k];
  tot.lastOpen += open.size;
  tot.maxPerUnit = Math.max(tot.maxPerUnit, maxPerUnit);
  tot.maxIn1s = Math.max(tot.maxIn1s, maxIn1s);
  if (list > 0) {
    const busiest = [...seq.entries()].sort((x, y) => y[1].length - x[1].length).slice(0, list);
    for (const [id, l] of busiest) {
      console.log(`  unit ${id} ${kind.get(id)}: ${l.length} switches`);
      for (const s of l) console.log(`    t${s.tick} ${s.from}(${kind.get(s.from)}) -> ${s.to}(${kind.get(s.to)}) edge ${(s.dFrom / 1000).toFixed(1)} -> ${(s.dTo / 1000).toFixed(1)} reach ${(s.reach / 1000).toFixed(1)}${s.out ? ' beyond-reach' : ''}${s.still ? ' still' : ''}`);
    }
  }
}
console.log(`content ${content.hash} total ${JSON.stringify(tot)}`);
