/**
 * BALANCE-WINDOW-1 (from CAUGHT-P0 and MUSTER-P0): one head-to-head row, seat A against seat B, every seed twice with the sides swapped,
 * each seat on its own plan (a proxy's strategy plan, a bot's baseline plan), at one card level. The content is the
 * tools' content: set `AGEBORN_SIGNATURES=2` for drop 2 and `AGEBORN_PATCH=<file>` for a numbers patch.
 * Prints A's win rate; with `--paired-with <file>` also the paired difference against an earlier run of the same seeds
 * (per seed, A's score over its two seats), which is how a "+N points" target is judged (section 4's pass rule).
 *
 *   npx tsx tools/balance1/pair.ts --a proxy:ctrbank_leg1_muster --b proxy:ctrbank_leg1 [--formats short]
 *                                [--n 400] [--seed 95000] [--level 7] [--workers 3] --out reports/cp/x.json
 *   seats: proxy:<id> or bot:<general>:<tier>
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { FormatId } from '../../src/contracts';
import { playedResults, type MatchJob, type SeatSpec } from '../lib/jobs';
import { patchedGameContent } from '../lib/patch';
import { baselinePlan, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { proportion } from '../lib/stats';
import { STRATEGIES, type ProxyId } from '../proxies';

const args = process.argv.slice(2);
const flag = (name: string, d: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : d;
};
const formats = flag('formats', 'short').split(',') as FormatId[];
const n = Number(flag('n', '400'));
const seed0 = Number(flag('seed', '95000'));
const level = Number(flag('level', '7'));
const workers = Number(flag('workers', '3'));
const out = flag('out', 'reports/cp/pair.json');
const pairedWith = flag('paired-with', '');
const content = patchedGameContent();

function seat(spec: string): { seat: SeatSpec; plan: Plan } {
  const [kind, id, tier] = spec.split(':');
  if (kind === 'proxy') return { seat: { kind: 'proxy', proxy: id as ProxyId }, plan: STRATEGIES[id as ProxyId].plan(content) };
  return { seat: { kind: 'bot', generalId: id as string, tier: Number(tier) }, plan: baselinePlan(content) };
}
const A = seat(flag('a', 'proxy:ctrbank_power_read'));
const B = seat(flag('b', 'proxy:steady_ctrbank'));
const jobs: MatchJob[] = [];
for (const format of formats) {
  for (let k = 0; k < n; k += 1) {
    const seed = seed0 + k;
    jobs.push({ id: jobs.length, tag: `${format}.${k}`, seed, format, level, plans: [A.plan, B.plan], seats: [A.seat, B.seat], subject: 0 });
    jobs.push({ id: jobs.length, tag: `${format}.${k}`, seed, format, level, plans: [B.plan, A.plan], seats: [B.seat, A.seat], subject: 1 });
  }
}
const t0 = performance.now();
const run = await runJobs(jobs, { workers });
const res = playedResults(run.results);
const score = (r: (typeof res)[number]): number => (r.summary.winner === null ? 0.5 : r.summary.winner === (r.subject ?? 0) ? 1 : 0);
const perSeed: Record<string, number> = {};
for (const r of res) perSeed[r.tag] = (perSeed[r.tag] ?? 0) + score(r);
const earlier = pairedWith !== '' ? (JSON.parse(readFileSync(pairedWith, 'utf8')) as { perSeed: Record<string, number> }).perSeed : null;
console.log(`${flag('a', '')} v ${flag('b', '')}, content ${content.hash}, level ${level}, seeds ${seed0}-${seed0 + n - 1} × 2 sides; ${res.length} of ${jobs.length} played, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
const rows = formats.map((f) => {
  const rs = res.filter((r) => r.tag.startsWith(`${f}.`));
  const rate = proportion(rs.reduce((a, r) => a + score(r), 0), rs.length);
  const bell = rs.filter((r) => r.summary.finalBell).length / Math.max(1, rs.length);
  let paired = '';
  if (earlier) {
    const d = Object.keys(perSeed).filter((k) => k.startsWith(`${f}.`) && earlier[k] !== undefined).map((k) => ((perSeed[k] as number) - (earlier[k] as number)) / 2);
    const mean = d.reduce((a, x) => a + x, 0) / d.length;
    const sd = Math.sqrt(d.reduce((a, x) => a + (x - mean) ** 2, 0) / Math.max(1, d.length - 1));
    const half = (1.96 * sd) / Math.sqrt(d.length);
    paired = `; paired vs ${path.basename(pairedWith)}: ${(mean * 100).toFixed(1)} [${((mean - half) * 100).toFixed(1)}, ${((mean + half) * 100).toFixed(1)}]`;
  }
  console.log(`  ${f}: A wins ${rate.value.toFixed(1)}% [${rate.lo.toFixed(1)}, ${rate.hi.toFixed(1)}], Final Bell ${(bell * 100).toFixed(0)}%${paired}`);
  return { format: f, rate, bell };
});
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ a: flag('a', ''), b: flag('b', ''), content: content.hash, n, seed0, level, rows, perSeed }, null, 1));
