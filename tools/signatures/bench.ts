/**
 * Gate G9's headless part (DESIGN A18.17.14: "worst-case Full War bench within +15% (about 256 ms against 223 ms
 * today; budget 850 ms)"); the 80-unit stress battle is SIG-VIEW's. `sim-cli bench --signatures <n>` (a measurement:
 * run it through `S/bin/quiet.sh`).
 *
 * The worst case of `src/sim/test/stress.ts` on the real content: both sides showered with gold (400 every 1.5 s,
 * alternating) sit at the pop cap for a whole Full War, the Balanced script training the drop's formation plan
 * (side 0) and its Cover plan (side 1), so every drop-1 rule runs (charges, shoves, walls, wedges, packs, phalanxes).
 * The battle is recorded once on the live content and once on the drop's content (the plans are the same cards),
 * then each replay is timed `--runs` times; the gate compares the medians (drop at most +15% over live) and holds
 * the drop's median to the 850 ms budget. A third battle with the Legion (the drop's Legion push plan) is timed on
 * the drop's content and held to the budget. The numbers are this machine's under tsx (the B3 bench bundles the sim
 * with esbuild and reads about 10-20% lower); the ratio is what the gate reads.
 *
 * Reported next to the ratio: the time per unit-tick (each tick's living units, summed over the battle), so a drop
 * battle that is slower because its troops live longer (Cover, walls and Hardened keep them alive) reads apart from
 * a sim that is slower per unit (the lead's proposal, 2026-12-15).
 */
import type { CompiledContent, MatchConfig, ReplayDoc, Side } from '../../src/contracts';
import { buildReplay, createSim, replayMatch } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { sideConfig, type Plan } from '../lib/plans';
import { median } from '../lib/stats';
import { createProxy, STRATEGIES } from '../proxies';
import { infoCheck, markdownTable, maxCheck, startReport, type Check, type Report } from '../report';

/** G9: the drop's worst-case Full War at most this much slower than the live one (percent), and the B3 budget. */
export const BENCH_MAX_SLOWDOWN_PCT = 15;
export const BENCH_BUDGET_MS = 850;

export interface BenchOptions {
  runs: number;
  seed: number;
}

export interface BenchRow {
  name: string;
  contentHash: string;
  ticks: number;
  /** Units spawned over the battle (a size signal). */
  spawned: number;
  /** Living units summed over every tick of the battle. */
  unitTicks: number;
  /** Median replay time per unit-tick, microseconds. */
  usPerUnitTick: number;
  ms: number[];
  medianMs: number;
}

/** A worst-case Full War with gold showers, recorded on `content`: side 0 plays `plans[0]`, side 1 `plans[1]`. */
export function recordWorstCase(content: CompiledContent, plans: [Plan, Plan], seed: number): { doc: ReplayDoc; spawned: number; unitTicks: number } {
  const cfg: MatchConfig = {
    seed,
    format: 'full',
    content,
    sides: [sideConfig(content, plans[0], { level: 7, label: 'Bench A', isBot: false }), sideConfig(content, plans[1], { level: 7, label: 'Bench B', isBot: false })],
    training: { script: Array.from({ length: 380 }, (_, i) => ({ tick: 1 + i * 30, side: (i % 2) as Side, grantGold: 400 })) },
  };
  const sim = createSim(cfg);
  const m = new HeadlessMatch(sim, [
    { side: 0, controller: createProxy('balanced', content, 0, seed, 'full') },
    { side: 1, controller: createProxy('balanced', content, 1, seed, 'full') },
  ]);
  let spawned = 0;
  let unitTicks = 0;
  m.run({
    onEvents: (es) => {
      for (const e of es) if (e.e === 'unitSpawned') spawned += 1;
      for (const u of sim.state.units) if (u.hp > 0) unitTicks += 1;
    },
  });
  return { doc: buildReplay(sim), spawned, unitTicks };
}

/** Times `runs` replays of `doc` on `content` (one warm-up first). */
export function timeReplay(doc: ReplayDoc, content: CompiledContent, runs: number): { ms: number[]; ticks: number } {
  let ticks = replayMatch(doc, content).state.tick;
  const ms: number[] = [];
  for (let i = 0; i < runs; i += 1) {
    const t0 = performance.now();
    ticks = replayMatch(doc, content).state.tick;
    ms.push(performance.now() - t0);
  }
  return { ms, ticks };
}

export interface BenchData {
  rows: BenchRow[];
  slowdownPct: number;
  /** The drop's time per unit-tick over the live content's (percent; reported). */
  perUnitTickSlowdownPct: number;
}

export function runBench(o: BenchOptions, live: CompiledContent, drop: CompiledContent): Report<BenchData> {
  const rep = startReport<BenchData>('bench', 'Worst-case Full War bench, live and drop content (DESIGN A18.17.14 G9)', { runs: o.runs, seed: o.seed, contentHash: drop.hash, liveContentHash: live.hash });
  // The same cards on both contents: the drop's formation and Cover plans (no Legion: the live content has none).
  const plans: [Plan, Plan] = [STRATEGIES.formation_ball.plan(drop), STRATEGIES.cover_ball.plan(drop)];
  const rows: BenchRow[] = [];
  const bench = (name: string, content: CompiledContent, ps: [Plan, Plan]): BenchRow => {
    const { doc, spawned, unitTicks } = recordWorstCase(content, ps, o.seed);
    const t = timeReplay(doc, content, o.runs);
    const medianMs = median(t.ms);
    const row = { name, contentHash: content.hash, ticks: t.ticks, spawned, unitTicks, usPerUnitTick: unitTicks > 0 ? (medianMs * 1000) / unitTicks : Number.NaN, ms: t.ms, medianMs };
    rows.push(row);
    return row;
  };
  const a = bench('live content', live, plans);
  const b = bench('drop content', drop, plans);
  const c = bench('drop content with the Legion', drop, [STRATEGIES.legion_push.plan(drop), STRATEGIES.legion_screen.plan(drop)]);
  const slowdownPct = ((b.medianMs - a.medianMs) * 100) / a.medianMs;
  const perUnitTickSlowdownPct = ((b.usPerUnitTick - a.usPerUnitTick) * 100) / a.usPerUnitTick;
  const checks: Check[] = [
    maxCheck('bench.fullwar.slowdown', 'Worst-case Full War: the drop over the live content', slowdownPct, BENCH_MAX_SLOWDOWN_PCT, {
      target: `≤ +${BENCH_MAX_SLOWDOWN_PCT}%`,
      show: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}% (${b.medianMs.toFixed(0)} against ${a.medianMs.toFixed(0)} ms)`,
    }),
    maxCheck('bench.fullwar.drop', 'Worst-case Full War on the drop\'s content', b.medianMs, BENCH_BUDGET_MS, { target: `≤ ${BENCH_BUDGET_MS} ms (B3)`, show: (v) => `${v.toFixed(0)} ms` }),
    maxCheck('bench.fullwar.legion', 'Worst-case Full War with the Legion', c.medianMs, BENCH_BUDGET_MS, { target: `≤ ${BENCH_BUDGET_MS} ms (B3)`, show: (v) => `${v.toFixed(0)} ms` }),
    infoCheck(
      'info.bench.perUnitTick',
      'Worst-case Full War per unit-tick: the drop over the live content',
      `${perUnitTickSlowdownPct >= 0 ? '+' : ''}${perUnitTickSlowdownPct.toFixed(1)}% (${b.usPerUnitTick.toFixed(2)} against ${a.usPerUnitTick.toFixed(2)} µs; unit-ticks ${b.unitTicks} against ${a.unitTicks})`,
      'reported next to the gated ratio: a longer-lived army costs more without a slower sim',
    ),
    infoCheck('info.bench.size', 'Battle sizes (ticks, units spawned, unit-ticks)', rows.map((r) => `${r.name}: ${r.ticks} ticks, ${r.spawned} units, ${r.unitTicks} unit-ticks`).join('; ')),
  ];
  return rep.finish(checks, { rows, slowdownPct, perUnitTickSlowdownPct });
}

export function benchSections(r: Report<BenchData>): string[] {
  return [
    '## Replays',
    '',
    markdownTable(
      ['Battle', 'Content', 'Ticks', 'Units spawned', 'Unit-ticks', 'Median', 'Per unit-tick', 'Runs (ms)'],
      r.data.rows.map((x) => [x.name, x.contentHash, x.ticks, x.spawned, x.unitTicks, `${x.medianMs.toFixed(0)} ms`, `${x.usPerUnitTick.toFixed(2)} µs`, x.ms.map((m) => m.toFixed(0)).join(', ')]),
    ),
  ];
}
