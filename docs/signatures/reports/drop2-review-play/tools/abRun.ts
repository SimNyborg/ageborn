/**
 * DROP2-BOTS: the bots with the near-tie rule against themselves without it (not part of the build). Each match is one
 * General's War Plan on both sides at one tier; side A plays today's bot, side B the same bot with `near-tie-off`.
 * Seeds 1..n, each on both sides, Generals in turn (Rook, the Twins, Ledger, Pip, Moss, Kettle, Boomsworth).
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/abRun.ts <format> <tiers> <matchesPerTier> <out.json> [rule]
 */
import fs from 'node:fs';
import { setSignatureDrop } from '../../../../../tools/lib/signatures';

setSignatureDrop(2);

async function main(): Promise<void> {
  const { patchedGameContent } = await import('../../../../../tools/lib/patch');
  const { runJobs } = await import('../../../../../tools/lib/runner');
  const { generalPlan } = await import('../../../../../tools/signatures/rows');
  const { baselinePlan } = await import('../../../../../tools/lib/plans');
  type Job = import('../../../../../tools/lib/jobs').MatchJob;
  const [format = 'w1.industrial', tiersArg = '3,5,7,9', nArg = '400', out = 'ab.json', rule = 'near-tie-off', startArg = '1'] = process.argv.slice(2);
  const content = patchedGameContent();
  // GENERALS (comma list): the War Plans to play, in turn (default: seven Generals)
  const generals = (process.env['GENERALS'] ?? 'rook,twins,ledger,pip,moss,kettle,boomsworth').split(',');
  const jobs: Job[] = [];
  for (const tier of tiersArg.split(',').map(Number)) {
    for (let k = 0; k < Number(nArg) / 2; k += 1) {
      const g = generals[k % generals.length] as string;
      const plan = generalPlan(content, g) ?? baselinePlan(content);
      const on: Job['seats'][number] = { kind: 'bot', generalId: g, tier };
      const off: Job['seats'][number] = { kind: 'bot', generalId: g, tier, rules: [rule] };
      const seed = k + Number(startArg);
      jobs.push({ id: jobs.length, tag: `t${tier}`, seed, format: format as Job['format'], level: 7, plans: [plan, plan], seats: [on, off], subject: 0 });
      jobs.push({ id: jobs.length, tag: `t${tier}`, seed, format: format as Job['format'], level: 7, plans: [plan, plan], seats: [off, on], subject: 1 });
    }
  }
  const run = await runJobs(jobs, { workers: 4 });
  // FIELDED (comma list of cards): the share of matches each seat spent gold on each card (`rule` = the seat with the rule)
  const fielded = (process.env['FIELDED'] ?? '').split(',').filter(Boolean);
  const rows: Record<string, { matches: number; pct: number; lo: number; hi: number; crashed: number; fielded?: Record<string, { plain: number; rule: number }> }> = {};
  for (const tag of [...new Set(jobs.map((j) => j.tag))]) {
    const rs = run.results.filter((r) => r.tag === tag && !r.error);
    const score = rs.reduce((a, r) => a + (r.summary.winner === null ? 0.5 : r.summary.winner === r.subject ? 1 : 0), 0);
    const n = rs.length;
    const p = score / n;
    const half = 1.96 * Math.sqrt((p * (1 - p)) / n);
    const f: Record<string, { plain: number; rule: number }> = {};
    for (const card of fielded) {
      const spent = (r: (typeof rs)[number], side: number): boolean => ((r.summary.sides[side]?.spent as Record<string, number> | undefined)?.[card] ?? 0) > 0;
      f[card] = { plain: rs.filter((r) => spent(r, r.subject ?? 0)).length, rule: rs.filter((r) => spent(r, 1 - (r.subject ?? 0))).length };
    }
    rows[tag] = { ...(fielded.length > 0 ? { fielded: f } : {}), matches: n, pct: +(p * 100).toFixed(1), lo: +((p - half) * 100).toFixed(1), hi: +((p + half) * 100).toFixed(1), crashed: run.results.filter((r) => r.tag === tag && r.error).length };
  }
  fs.writeFileSync(out, JSON.stringify({ content: content.hash, format, rule, rows }, null, 1));
  console.log(format, JSON.stringify(rows));
}

void main();
