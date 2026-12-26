/**
 * B3 for the Mint (queue item 42, design 5.5 go/no-go 8): a headless Full War with Mints within 850 ms.
 * `sim-cli mintbench --mint [--runs 5] [--rounds 3] [--seed 1]`; a measurement, so run it with nothing else on the
 * machine (the quiet lock).
 *
 * The battle is G9's worst case (`tools/signatures/bench.ts` `recordWorstCase`: both sides showered with gold sit at
 * the pop cap for a whole Full War, the Balanced script on both) with every age's Mint in both Fort slots and both
 * sides re-placing it whenever the rules allow (`MintDriver`, the `mint_turtle` placement on the rearward pad), so a
 * Mint stands and pays all match long. The same battle without a Fort card on the live content is timed beside it for
 * scale. Each battle is recorded and timed in its own worker thread (a cold JIT, as G9 does), its replays pooled over
 * the rounds; the gate reads the Mint battle's median.
 */
import { Worker } from 'node:worker_threads';
import type { CompiledContent, FormatId, MatchConfig, ReplayDoc, Side } from '../../src/contracts';
import { buildReplay, createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { planWithForts } from '../lib/fortMatch';
import { baselinePlan, sideConfig } from '../lib/plans';
import { median } from '../lib/stats';
import { createProxy, MintDriver } from '../proxies';
import { infoCheck, markdownTable, maxCheck, startReport, type Report } from '../report';
import { BENCH_BUDGET_MS, timeReplay } from '../signatures/bench';

export type MintBenchBattle = 'live' | 'mint';
export interface MintBenchTask {
  id: MintBenchBattle;
  seed: number;
  runs: number;
  format?: FormatId;
}
export interface MintBenchRow {
  id: MintBenchBattle;
  contentHash: string;
  ticks: number;
  spawned: number;
  mintsPlaced: number;
  mintPayouts: number;
  ms: number[];
  medianMs: number;
  minMs: number;
}

/** Records the worst-case Full War on `content`; with `mint`, both sides carry and keep re-placing their age's Mint. */
export function recordMintWorstCase(content: CompiledContent, mint: boolean, seed: number, format: FormatId = 'full'): { doc: ReplayDoc; spawned: number; mintsPlaced: number; mintPayouts: number } {
  const plan = planWithForts(content, baselinePlan(content), mint ? 'mint' : 'none');
  const cfg: MatchConfig = {
    seed,
    format,
    content,
    sides: [sideConfig(content, plan, { level: 7, label: 'Bench A', isBot: false }), sideConfig(content, plan, { level: 7, label: 'Bench B', isBot: false })],
    training: { script: Array.from({ length: 380 }, (_, i) => ({ tick: 1 + i * 30, side: (i % 2) as Side, grantGold: 400 })) },
  };
  const sim = createSim(cfg);
  const ctl = (side: Side) => {
    const p = createProxy('balanced', content, side, seed, format);
    return mint ? new MintDriver(p, { fromTick: 0, clearLu: null, pad: 'rear', save: false }) : p;
  };
  const m = new HeadlessMatch(sim, [
    { side: 0, controller: ctl(0) },
    { side: 1, controller: ctl(1) },
  ]);
  let spawned = 0;
  let mintsPlaced = 0;
  let mintPayouts = 0;
  m.run({
    onEvents: (es) => {
      for (const e of es) {
        if (e.e === 'unitSpawned') spawned += 1;
        else if (e.e === 'fortPlaced' && content.forts[e.card]?.mint) mintsPlaced += 1;
        else if (e.e === 'goldEarned' && e.reason === 'mint') mintPayouts += 1;
      }
    },
  });
  return { doc: buildReplay(sim), spawned, mintsPlaced, mintPayouts };
}

/** Records and times one battle in this thread (the worker's job). */
export function mintBenchBattle(t: MintBenchTask, live: CompiledContent, mint: CompiledContent): MintBenchRow {
  const content = t.id === 'mint' ? mint : live;
  const rec = recordMintWorstCase(content, t.id === 'mint', t.seed, t.format);
  const r = timeReplay(rec.doc, content, t.runs);
  return { id: t.id, contentHash: content.hash, ticks: r.ticks, spawned: rec.spawned, mintsPlaced: rec.mintsPlaced, mintPayouts: rec.mintPayouts, ms: r.ms, medianMs: median(r.ms), minMs: Math.min(...r.ms) };
}

function isolated(t: MintBenchTask): Promise<MintBenchRow> {
  const entry = new URL('./benchWorker.ts', import.meta.url).href;
  const boot = new URL('../lib/worker-boot.mjs', import.meta.url);
  return new Promise<MintBenchRow>((resolve, reject) => {
    const w = new Worker(boot, { workerData: { entry, task: t } });
    w.once('message', (m: { row?: MintBenchRow; error?: string }) => {
      void w.terminate();
      if (m.row) resolve(m.row);
      else reject(new Error(`mint bench worker (${t.id}): ${m.error ?? 'no result'}`));
    });
    w.once('error', reject);
  });
}

export interface MintBenchData {
  rows: MintBenchRow[];
}

export async function runMintBench(o: { runs: number; rounds: number; seed: number }): Promise<Report<MintBenchData>> {
  const rep = startReport<MintBenchData>('mintbench', 'Worst-case Full War with Mints (queue item 42, B3)', { ...o });
  const by = new Map<MintBenchBattle, MintBenchRow>();
  const order: MintBenchBattle[] = ['live', 'mint'];
  for (let r = 0; r < Math.max(1, o.rounds); r += 1) {
    for (let i = 0; i < order.length; i += 1) {
      const id = order[(i + r) % order.length] as MintBenchBattle;
      const row = await isolated({ id, seed: o.seed, runs: o.runs });
      const prev = by.get(id);
      if (prev && (prev.ticks !== row.ticks || prev.contentHash !== row.contentHash)) throw new Error(`mint bench: two rounds of "${id}" played different battles`);
      const ms = prev ? [...prev.ms, ...row.ms] : row.ms;
      by.set(id, { ...row, ms, medianMs: median(ms), minMs: Math.min(...ms) });
    }
  }
  const live = by.get('live') as MintBenchRow;
  const mint = by.get('mint') as MintBenchRow;
  const checks = [
    maxCheck('mintbench.fullwar', 'Worst-case Full War with Mints', mint.medianMs, BENCH_BUDGET_MS, { target: `≤ ${BENCH_BUDGET_MS} ms (B3)`, show: (v) => `${v.toFixed(0)} ms (fastest ${mint.minMs.toFixed(0)} ms)` }),
    infoCheck('info.mintbench.live', 'The same battle without Fort cards, live content', `${live.medianMs.toFixed(0)} ms (fastest ${live.minMs.toFixed(0)} ms)`),
    infoCheck('info.mintbench.size', 'Battle sizes', [live, mint].map((x) => `${x.id}: ${x.ticks} ticks, ${x.spawned} units, ${x.mintsPlaced} Mints, ${x.mintPayouts} payouts`).join('; ')),
  ];
  return rep.finish(checks, { rows: [live, mint] });
}

export function mintBenchSections(r: Report<MintBenchData>): string[] {
  return [
    '## Replays\n\n' +
      markdownTable(
        ['Battle', 'Content', 'Ticks', 'Units spawned', 'Mints placed', 'Payouts', 'Median', 'Fastest', 'Runs (ms)'],
        r.data.rows.map((x) => [x.id, x.contentHash, x.ticks, x.spawned, x.mintsPlaced, x.mintPayouts, `${x.medianMs.toFixed(0)} ms`, `${x.minMs.toFixed(0)} ms`, x.ms.map((m) => m.toFixed(0)).join(', ')]),
      ),
  ];
}
