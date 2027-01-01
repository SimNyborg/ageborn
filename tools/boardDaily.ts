/**
 * Item 58's offline Daily row for the leaderboard (item 58 design 3.5, item 41): "the two-rule script out-scores the
 * plain script by ≥ 150 Daily points on the same seeds before the board opens". The test of whether the Daily's
 * points measure decisions: with the same army, the same opponent and the same dice, a script that counter-picks and
 * banks (`steady_ctrbank`, the skill board's two-rule script) must score clearly more than the plain steady script
 * (`steady`) that does neither.
 *
 * Each seed is one leaderboard run (a date, a difficulty and a nonce, built by `meta/board.ts` exactly as the board
 * builds it: Today's army at L7 against the day's AI General at the difficulty's tier). Both scripts play side 0 on
 * the same seed; the row is the mean paired difference of their Daily points (design 4.3) with a normal 95% interval.
 * Pass rule (item 58 section 4): the point estimate reaches 150 and the interval excludes 0. The row is judged on all
 * three difficulties pooled (the board has three, and a player plays each); each difficulty is reported beside it.
 *
 *   npx tsx tools/boardDaily.ts [--seeds 200] [--from 2027-01-01] [--days 365] [--workers N]
 *                               [--a steady_ctrbank] [--b steady] [--out reports/board-daily]
 *
 * `--seeds` is per difficulty. Writes `<out>.md` and `<out>.json` and prints the table.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { DailyDifficulty } from '../src/content';
import { content as gameContent } from '../src/content';
import { dayFromKey, dayKeyOf } from '../src/meta/time';
import { BOARD_DIFFICULTIES } from '../src/meta/board';
import { parseArgs } from './lib/args';
import { nonceFor, type BoardJob, type BoardJobResult } from './lib/boardPlay';
import { runBoardJobs } from './lib/boardPool';
import { mean, proportion, stdev, Z95, type Estimate } from './lib/stats';
import { isProxyId, type ProxyId } from './proxies';
import { fmtNum, markdownTable } from './report';

/** Item 58 3.5's margin. */
export const DAILY_MARGIN = 150;

export interface DailyOptions {
  seeds: number;
  from: string;
  days: number;
  a: ProxyId;
  b: ProxyId;
}

/** The seed of index `i`: a date spread over the window (37 is prime to any window length used) and a nonce. */
export function dailySeed(o: Pick<DailyOptions, 'from' | 'days'>, i: number): { date: string; nonce: number } {
  const start = dayFromKey(o.from);
  if (start === null) throw new Error(`boardDaily: bad date ${o.from}`);
  return { date: dayKeyOf(start + ((i * 37) % o.days)), nonce: nonceFor(i, 58) };
}

/** Two jobs per seed and difficulty: script a, then script b, on the same date and nonce. */
export function dailyJobs(o: DailyOptions): BoardJob[] {
  const jobs: BoardJob[] = [];
  for (const difficulty of BOARD_DIFFICULTIES) {
    for (let i = 0; i < o.seeds; i += 1) {
      const s = dailySeed(o, i);
      for (const proxy of [o.a, o.b]) jobs.push({ id: jobs.length, ...s, difficulty, pilot: { kind: 'proxy', proxy } });
    }
  }
  return jobs;
}

/** The mean of paired differences with a normal 95% interval (in points). */
export function meanDelta(diffs: readonly number[]): Estimate {
  const n = diffs.length;
  if (n === 0) return { value: Number.NaN, lo: Number.NaN, hi: Number.NaN, n };
  const m = mean(diffs);
  const half = n > 1 ? (Z95 * stdev(diffs)) / Math.sqrt(n) : Number.NaN;
  return { value: m, lo: m - half, hi: m + half, n };
}

export interface DailyCell {
  difficulty: DailyDifficulty | 'all';
  delta: Estimate;
  pointsA: number;
  pointsB: number;
  winA: Estimate;
  winB: Estimate;
  /** Seeds where a scored more, the same, less. */
  better: number;
  same: number;
  worse: number;
  pass: boolean;
}

/** Item 58 section 4's pass rule for a "+N points" target. */
export function dailyPass(e: Estimate, margin = DAILY_MARGIN): boolean {
  return e.value >= margin && e.lo > 0;
}

/** Pairs the results (a then b per seed, as `dailyJobs` orders them) and folds them per difficulty and pooled. */
export function dailyCells(results: readonly BoardJobResult[], jobs: readonly BoardJob[]): DailyCell[] {
  const pairs: { difficulty: DailyDifficulty; a: BoardJobResult; b: BoardJobResult }[] = [];
  for (let i = 0; i + 1 < results.length; i += 2) {
    const ja = jobs[i] as BoardJob;
    const jb = jobs[i + 1] as BoardJob;
    if (ja.date !== jb.date || ja.nonce !== jb.nonce || ja.difficulty !== jb.difficulty) throw new Error('boardDaily: jobs are not paired');
    pairs.push({ difficulty: ja.difficulty, a: results[i] as BoardJobResult, b: results[i + 1] as BoardJobResult });
  }
  const fold = (difficulty: DailyDifficulty | 'all', ps: typeof pairs): DailyCell => {
    const diffs = ps.map((p) => p.a.points - p.b.points);
    const wins = (rs: BoardJobResult[]): Estimate => proportion(rs.filter((r) => r.r === 'w').length + rs.filter((r) => r.r === 'd').length / 2, rs.length);
    const delta = meanDelta(diffs);
    return {
      difficulty,
      delta,
      pointsA: mean(ps.map((p) => p.a.points)),
      pointsB: mean(ps.map((p) => p.b.points)),
      winA: wins(ps.map((p) => p.a)),
      winB: wins(ps.map((p) => p.b)),
      better: diffs.filter((d) => d > 0).length,
      same: diffs.filter((d) => d === 0).length,
      worse: diffs.filter((d) => d < 0).length,
      pass: dailyPass(delta),
    };
  };
  return [...BOARD_DIFFICULTIES.map((d) => fold(d, pairs.filter((p) => p.difficulty === d))), fold('all', pairs)];
}

export function dailyMarkdown(cells: readonly DailyCell[], o: DailyOptions, extra: { seconds: number; workers: number; contentHash: string }): string {
  const all = cells.find((c) => c.difficulty === 'all');
  const ci = (e: Estimate): string => `${fmtNum(e.value, 1)} (${fmtNum(e.lo, 1)} to ${fmtNum(e.hi, 1)})`;
  const pct = (e: Estimate): string => `${fmtNum(e.value, 0)}% (${fmtNum(e.lo, 0)}-${fmtNum(e.hi, 0)})`;
  const lines = [
    '# The Daily row (item 58 3.5, for item 41)',
    '',
    `Content ${extra.contentHash}; ${o.a} (a) against ${o.b} (b) on the same seeds; ${o.seeds} seeds per difficulty, dates from ${o.from} over ${o.days} days; ${fmtNum(extra.seconds / 60, 1)} min on ${extra.workers} workers.`,
    '',
    `**Row: a out-scores b by ${all ? ci(all.delta) : '-'} Daily points** (target ≥ ${DAILY_MARGIN}, the interval excluding 0): **${all?.pass ? 'pass' : 'fail'}**.`,
    '',
    markdownTable(
      ['Difficulty', 'a − b points (95% CI)', 'Mean points a / b', 'Win a', 'Win b', 'Seeds a better / same / worse', 'Verdict'],
      cells.map((c) => [c.difficulty, ci(c.delta), `${fmtNum(c.pointsA, 1)} / ${fmtNum(c.pointsB, 1)}`, pct(c.winA), pct(c.winB), `${c.better} / ${c.same} / ${c.worse}`, c.pass ? 'pass' : 'fail']),
    ),
  ];
  return lines.join('\n');
}

export async function cli(argv: readonly string[]): Promise<number> {
  const { flags } = parseArgs(argv);
  const str = (k: string, d: string): string => (typeof flags[k] === 'string' ? (flags[k] as string) : d);
  const a = str('a', 'steady_ctrbank');
  const b = str('b', 'steady');
  if (!isProxyId(a) || !isProxyId(b)) throw new Error(`boardDaily: unknown script ${isProxyId(a) ? b : a}`);
  const o: DailyOptions = { seeds: Number(str('seeds', '200')), from: str('from', '2027-01-01'), days: Number(str('days', '365')), a, b };
  if (!Number.isInteger(o.seeds) || o.seeds < 2 || !Number.isInteger(o.days) || o.days < 1) throw new Error('boardDaily: --seeds must be at least 2 and --days positive');
  const workers = Number(str('workers', String(Math.max(1, availableParallelism() - 1))));
  const out = path.resolve(str('out', path.join('reports', 'board-daily')));
  const jobs = dailyJobs(o);
  const t0 = performance.now();
  let last = -1;
  const results = await runBoardJobs(jobs, workers, (done, total) => {
    const p = Math.floor((done * 100) / total);
    if (p === last || (p % 5 !== 0 && done !== total)) return;
    last = p;
    process.stderr.write(`\rdaily: ${done}/${total} (${p}%) ${((performance.now() - t0) / 1000).toFixed(0)} s   `);
    if (done === total) process.stderr.write('\n');
  });
  const seconds = (performance.now() - t0) / 1000;
  const cells = dailyCells(results, jobs);
  const md = dailyMarkdown(cells, o, { seconds, workers, contentHash: gameContent.hash });
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(`${out}.md`, `${md}\n`);
  writeFileSync(`${out}.json`, JSON.stringify({ options: o, contentHash: gameContent.hash, seconds, workers, cells }, null, 2));
  console.log(md);
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await cli(process.argv.slice(2));
}
