/**
 * The A2.7 reach-retarget probe (`battle.reachRetarget`, SIM_VERSION 10.1.0; docs/requests/wp2-sticky-target-out-of-reach.md):
 * plays live bot matches (the Balanced General against itself, the same seeds every run) and counts, per unit's attack 0,
 *
 * - idle episodes: a troop that stands 2 s or longer (40 ticks) with no windup pending, not moving, aimed at a live
 *   enemy troop beyond its reach (`LaneRun.idle`'s definition, tools/signatures/scenarios.ts), split by whether another
 *   enemy troop its attack can hit stands within its reach at the moment the episode counts;
 * - target switches: the target changes from a live enemy unit to another enemy unit (a voluntary switch, not a death);
 * - class downgrades: switches to a target its priority class ranks lower than the one it left (A2.7 classes).
 *
 *   npx tsx tools/retargetProbe.ts [--seeds 32] [--first 1] [--time] [--json out.json]
 *
 * `--time` plays the same batch without the probe's per-tick hook and prints the sim time per match (the cost check).
 * A measuring tool only: it reads the sim's state through `simCtx` and never changes it.
 */
import { writeFileSync } from 'node:fs';
import type { FormatId, Side } from '../src/contracts';
import { content } from '../src/content';
import { createSim } from '../src/sim';
import { simCtx } from '../src/sim/debug';
import { isStunned } from '../src/sim/damage';
import { edgeDist } from '../src/sim/geometry';
import { raidPassable } from '../src/sim/signatures';
import type { UnitRt } from '../src/sim/state';
import { canHit, priorityClass, rangeOf } from '../src/sim/systems/targeting';
import { HeadlessMatch } from './lib/driver';
import { BALANCED_GENERAL, matchTickCap } from './lib/jobs';
import { loadBots } from './lib/modules';
import { baselinePlan, sideConfig } from './lib/plans';

const IDLE_TICKS = 40;
const TIERS = [3, 5, 7, 9] as const;
const FORMATS: readonly FormatId[] = ['short', 'standard'];

const argv = process.argv.slice(2);
const opt = (k: string, d: string): string => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] !== undefined ? (argv[i + 1] as string) : d;
};
const seeds = Number(opt('seeds', '32'));
const first = Number(opt('first', '1'));
const timeOnly = argv.includes('--time');
const jsonOut = opt('json', '');
const trace = argv.includes('--trace');

interface MatchProbe {
  seed: number;
  format: FormatId;
  tier: number;
  ticks: number;
  hash: string;
  idleAlt: number;
  idleNone: number;
  switches: number;
  downgrades: number;
  /** Longest idle run with an alternative in reach, ticks. */
  longestAlt: number;
  /** Switches away from a target beyond reach (the A2.7 reach retarget's own), by the switcher's kind. */
  outMelee: number;
  outRanged: number;
  /** Of those, switches by a unit that did not move on the tick before (blocked or holding). */
  outStill: number;
  /** Of the beyond-reach switches, class downgrades. */
  outDowngrades: number;
  /** Idle episodes whose alternative had stood in reach for 2 ticks or more when the episode counted (one tick: it arrived during that tick's movement, after targeting). */
  idleAlt2: number;
  /** Every change of attack 0's target, deaths and fresh picks included. */
  changes: number;
  /** Switches back to the target the unit left less than 1 s before (thrash). */
  flips: number;
}

async function main(): Promise<void> {
  const bots = await loadBots();
  const plan = baselinePlan(content);
  const out: MatchProbe[] = [];
  let simMs = 0;
  for (let k = 0; k < seeds; k += 1) {
    const seed = first + k;
    const format = FORMATS[(seed - 1) % FORMATS.length] as FormatId;
    const tier = TIERS[(seed - 1) % TIERS.length] as number;
    const sim = createSim({
      seed,
      format,
      content,
      sides: [sideConfig(content, plan, { level: 7, label: 'AI', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI', isBot: true })],
    });
    const ctl = (side: Side) => bots.create(content, { generalId: BALANCED_GENERAL, tier, side, seed, format });
    const match = new HeadlessMatch(sim, [
      { side: 0, controller: ctl(0) },
      { side: 1, controller: ctl(1) },
    ]);
    const max = matchTickCap(content, format);
    const p: MatchProbe = { seed, format, tier, ticks: 0, hash: '', idleAlt: 0, idleNone: 0, switches: 0, downgrades: 0, longestAlt: 0, outMelee: 0, outRanged: 0, outStill: 0, outDowngrades: 0, idleAlt2: 0, changes: 0, flips: 0 };
    const t0 = performance.now();
    if (timeOnly) {
      match.run({ maxTicks: max });
    } else {
      const ctx = simCtx(sim);
      const prevTarget = new Map<number, number>();
      const lastX = new Map<number, number>();
      const idleRun = new Map<number, number>();
      const altRun = new Map<number, number>();
      const left = new Map<number, { id: number; tick: number }>();
      const byId = new Map<number, UnitRt>();
      while (!match.ended && sim.state.tick < max) {
        match.step();
        byId.clear();
        for (const u of ctx.s.units) byId.set(u.id, u);
        for (const u of ctx.s.units) {
          if (u.hp <= 0 || u.fort) continue;
          const st = u.attacks[0];
          const r = ctx.rules.unitList[u.ci];
          const a = r?.attacks[0];
          if (!st || !r || !a) continue;
          // switches (attack 0): from a live enemy unit to another enemy unit
          const before = prevTarget.get(u.id) ?? 0;
          const now = st.targetId;
          if (now !== before && prevTarget.has(u.id)) p.changes += 1;
          if (before > 0 && now > 0 && now !== before) {
            const old = byId.get(before);
            const nu = byId.get(now);
            if (old && old.hp > 0 && nu) {
              p.switches += 1;
              const l = left.get(u.id);
              if (l && l.id === now && sim.state.tick - l.tick < 20) p.flips += 1;
              left.set(u.id, { id: before, tick: sim.state.tick });
              const or = ctx.rules.unitList[old.ci];
              const nr = ctx.rules.unitList[nu.ci];
              const down = or !== undefined && nr !== undefined && priorityClass(a.priority, nr) > priorityClass(a.priority, or);
              if (down) p.downgrades += 1;
              // was the old target beyond reach (by its position now, before this tick's movement is not kept)?
              if (or && !old.fort && edgeDist(u.x, r.half, old.x, or.half) > rangeOf(ctx, u, a)) {
                if (r.ranged) p.outRanged += 1;
                else p.outMelee += 1;
                if (lastX.get(u.id) === u.x) p.outStill += 1;
                if (down) p.outDowngrades += 1;
              }
            }
          }
          prevTarget.set(u.id, now);
          // idle in contact (LaneRun.idle)
          const t = now > 0 ? byId.get(now) : undefined;
          const tr = t ? ctx.rules.unitList[t.ci] : undefined;
          const out = t !== undefined && tr !== undefined && t.hp > 0 && !t.fort && st.impactTick === 0 && edgeDist(u.x, r.half, t.x, tr.half) > rangeOf(ctx, u, a);
          const n = out && lastX.get(u.id) === u.x ? (idleRun.get(u.id) ?? 0) + 1 : 0;
          idleRun.set(u.id, n);
          // an alternative: another live enemy troop the attack can hit within its reach
          let alt = false;
          if (n > 0) {
            const reach = rangeOf(ctx, u, a);
            const raider = (r.sig?.raider ?? null) !== null;
            for (const e of ctx.s.units) {
              if (e.side === u.side || e.hp <= 0 || e.fort || e.id === now || !canHit(a, e)) continue;
              const er = ctx.rules.unitList[e.ci];
              if (!er || (raider && raidPassable(ctx, er))) continue;
              const d = edgeDist(u.x, r.half, e.x, er.half);
              if (d <= reach && d >= a.minRange) {
                alt = true;
                break;
              }
            }
          }
          const m = n > 0 && alt ? (altRun.get(u.id) ?? 0) + 1 : 0;
          altRun.set(u.id, m);
          if (m > p.longestAlt) p.longestAlt = m;
          if (n === IDLE_TICKS) {
            if (alt) p.idleAlt += 1;
            if (alt && m >= 2) p.idleAlt2 += 1;
            if (!alt) p.idleNone += 1;
            if (alt && trace && t && tr) {
              const d = edgeDist(u.x, r.half, t.x, tr.half);
              console.log(
                `  idle with an alternative: tick ${sim.state.tick} unit ${u.id} ${r.def.id} side ${u.side} x ${u.x} target ${t.id} ${tr.def.id} edge ${d} reach ${rangeOf(ctx, u, a)} leash ${ctx.econ.leash} stunned ${isStunned(u)} mode ${u.mode} siegeOnly ${r.siegeOnly} ranged ${r.ranged} retargetTick ${st.retargetTick}`,
              );
            }
          }
        }
        for (const u of ctx.s.units) lastX.set(u.id, u.x);
      }
    }
    simMs += performance.now() - t0;
    p.ticks = sim.state.tick;
    p.hash = sim.hash();
    out.push(p);
    if (!timeOnly) console.log(`seed ${seed} ${format} tier ${tier}: ticks ${p.ticks}, idle alt ${p.idleAlt} none ${p.idleNone}, switches ${p.switches}, downgrades ${p.downgrades}, longest alt ${p.longestAlt}`);
  }
  const sum = (f: (m: MatchProbe) => number) => out.reduce((x, m) => x + f(m), 0);
  const ticks = sum((m) => m.ticks);
  console.log(`content ${content.hash}, bots ${bots.source}`);
  if (timeOnly) {
    console.log(`time: ${seeds} matches, ${ticks} ticks, ${simMs.toFixed(0)} ms, ${(simMs / seeds).toFixed(1)} ms/match, ${((simMs * 1000) / ticks).toFixed(2)} us/tick`);
  } else {
    const sw = sum((m) => m.switches);
    const dg = sum((m) => m.downgrades);
    console.log(
      `total: ${seeds} matches, ${ticks} ticks; idle episodes with an alternative in reach ${sum((m) => m.idleAlt)} (in ${out.filter((m) => m.idleAlt > 0).length} matches; ${sum((m) => m.idleAlt2)} with it in reach 2 ticks or more; longest idle beside one ${Math.max(...out.map((m) => m.longestAlt))} ticks), with nothing in reach ${sum((m) => m.idleNone)}; target changes ${sum((m) => m.changes)}; switches ${sw} (flips back within 1 s ${sum((m) => m.flips)}); downgrades ${dg} (${sw > 0 ? ((100 * dg) / sw).toFixed(2) : '0'}%); from beyond reach: melee ${sum((m) => m.outMelee)}, ranged ${sum((m) => m.outRanged)}, by a unit standing still ${sum((m) => m.outStill)}, downgrades ${sum((m) => m.outDowngrades)}`,
    );
  }
  if (jsonOut !== '') writeFileSync(jsonOut, `${JSON.stringify({ content: content.hash, timeOnly, simMs, matches: out }, null, 1)}\n`);
}

await main();
