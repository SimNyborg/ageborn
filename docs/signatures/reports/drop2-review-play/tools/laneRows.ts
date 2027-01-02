/**
 * DROP2-NUMBERS: the Gunpowder lane rows on drop 2 on fresh seed blocks (not part of the build).
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/laneRows.ts <format> <seedStart,...> <seedsPerBlock> <out.json>
 *
 * Rows: mono Anti-heavy vs mono Heavy at equal level (L7), the same with the Heavy side one card level up (L8), and
 * mono Heavy vs the tier VII Balanced bot (exploits.ts's lane gate, A2.6). Each seed is played with the subject on both
 * sides; the interval is over seeds (both sides of a seed are one sample, review merge15 finding 7).
 */
import fs from 'node:fs';
import { setSignatureDrop } from '../../../../../tools/lib/signatures';

// LANE_DROP (default 2): the drop the rows play (0 = live content)
setSignatureDrop(Number(process.env['LANE_DROP'] ?? 2));

async function main(): Promise<void> {
  const { patchedGameContent } = await import('../../../../../tools/lib/patch');
  const { STRATEGIES } = await import('../../../../../tools/proxies');
  const { BALANCED_GENERAL } = await import('../../../../../tools/lib/jobs');
  const { runJobs } = await import('../../../../../tools/lib/runner');
  type Job = import('../../../../../tools/lib/jobs').MatchJob;
  const [format = 'w1.gunpowder', starts = '10001,20001', perArg = '500', out = 'lane.json'] = process.argv.slice(2);
  const per = Number(perArg);
  const content = patchedGameContent();
  const heavy = STRATEGIES.mono_heavy.plan(content);
  const anti = STRATEGIES.mono_antiheavy.plan(content);
  const bal = STRATEGIES.balanced.plan(content);
  const jobs: Job[] = [];
  // LANE_VARIANT: a content variant the rows play (`tools/signatures/variants.ts`), for a diagnosis
  const variant = process.env['LANE_VARIANT'] ? { variant: process.env['LANE_VARIANT'] } : {};
  const pair = (tag: string, seed: number, a: Job['seats'][number], pa: Job['plans'][number], b: Job['seats'][number], pb: Job['plans'][number], la: number, lb: number): void => {
    jobs.push({ id: jobs.length, tag, seed, format: format as Job['format'], level: 7, levels: [la, lb], plans: [pa, pb], seats: [a, b], subject: 0, ...variant });
    jobs.push({ id: jobs.length, tag, seed, format: format as Job['format'], level: 7, levels: [lb, la], plans: [pb, pa], seats: [b, a], subject: 1, ...variant });
  };
  for (const start of starts.split(',').map(Number)) {
    for (let k = 0; k < per; k += 1) {
      const s = start + k;
      pair(`b${start}.antiheavy.equal`, s, { kind: 'proxy', proxy: 'mono_antiheavy' }, anti, { kind: 'proxy', proxy: 'mono_heavy' }, heavy, 7, 7);
      pair(`b${start}.antiheavy.heavyUp`, s, { kind: 'proxy', proxy: 'mono_antiheavy' }, anti, { kind: 'proxy', proxy: 'mono_heavy' }, heavy, 7, 8);
      pair(`b${start}.heavy.vsVII`, s, { kind: 'proxy', proxy: 'mono_heavy' }, heavy, { kind: 'bot', generalId: BALANCED_GENERAL, tier: 7 }, bal, 7, 7);
    }
  }
  const run = await runJobs(jobs, { workers: 4 });
  const rows: Record<string, { seeds: number; pct: number; lo: number; hi: number }> = {};
  const byTag = new Map<string, Map<number, number[]>>();
  for (const r of run.results) {
    const score = r.summary.winner === null ? 0.5 : r.summary.winner === r.subject ? 1 : 0;
    const m = byTag.get(r.tag) ?? new Map<number, number[]>();
    const seed = jobs[r.id]?.seed ?? 0;
    m.set(seed, [...(m.get(seed) ?? []), score]);
    byTag.set(r.tag, m);
  }
  for (const [tag, m] of byTag) {
    const xs = [...m.values()].map((v) => v.reduce((a, b) => a + b, 0) / v.length);
    const n = xs.length;
    const mean = xs.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
    const half = (1.96 * sd) / Math.sqrt(n);
    rows[tag] = { seeds: n, pct: +(mean * 100).toFixed(1), lo: +((mean - half) * 100).toFixed(1), hi: +((mean + half) * 100).toFixed(1) };
  }
  fs.writeFileSync(out, JSON.stringify({ content: content.hash, format, rows, crashed: run.results.filter((r) => r.error).length }, null, 1));
  console.log(content.hash, JSON.stringify(rows, null, 1));
}

void main();
