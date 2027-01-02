/**
 * The leaderboard's skill gate (item 58 3.5 as ruled in the BOARD-L0 review, item 41): do the Daily's points tell good
 * play from plain play, over a day and over a season? With the same army against the same opponent on the same date,
 * a script that counter-picks and banks (`steady_ctrbank`, the skill board's two-rule script, "a") must place above
 * the plain steady script (`steady`, "b"), and far above a floor script (`--floor`, e.g. `cheap_spam`).
 *
 * Each seed is one date. On it every script plays all three difficulties, each run built by `meta/board.ts` exactly as
 * the board builds it, and each script with its own dice (its own nonce), as two players on one day would have. The
 * gate (rows and bars from the review):
 *   One day, pooled     a places above b on one board (a date and a difficulty; a tie counts half): at least 60%,
 *                       the 95% interval above 55%, and no difficulty under 50%.
 *   Season (a over b)   a's season total beats b's (`seasonTotal`: the best 10 day values, a day's value its best run
 *                       of the three), seasons of 30 dates drawn from the seeds: at least 80%, lower bound at least 65%.
 *   Season (a over floor)  the same against `--floor`: at least 95%.
 * The season rows are a seeded bootstrap: `SEASONS` seasons of 30 dates drawn with replacement give the estimate; an
 * outer bootstrap over the dates (`OUTER` resamples of the seed set) gives the interval. The old paired gap (a's mean
 * points minus b's per board) is reported without a bar.
 *
 *   npx tsx tools/boardDaily.ts [--seeds 800] [--from 2031-01-01] [--days 800] [--workers N] [--a steady_ctrbank]
 *                               [--b steady] [--floor cheap_spam] [--season 10/30] [--out reports/board-daily]
 *
 * Writes `<out>.md` and `<out>.json` (the gate and every raw run) and prints the table.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { DailyDifficulty } from '../src/content';
import { content as gameContent } from '../src/content';
import { randInt, seedSfc32, type Sfc32State } from '../src/core';
import { BOARD_DIFFICULTIES, SEASON_BEST_DAYS, seasonTotal } from '../src/meta/board';
import { dayFromKey, dayKeyOf } from '../src/meta/time';
import { parseArgs } from './lib/args';
import { nonceFor, type BoardJob, type BoardJobResult } from './lib/boardPlay';
import { runBoardJobs } from './lib/boardPool';
import { mean, proportion, quantile, stdev, Z95, type Estimate } from './lib/stats';
import { isProxyId, type ProxyId } from './proxies';
import { fmtNum, markdownTable } from './report';

/** The gate's bars (the BOARD-L0 review's second ruling). */
export const DAILY_GATE = { dayMin: 60, dayLoMin: 55, dayPerDiffMin: 50, seasonMin: 80, seasonLoMin: 65, floorMin: 95 } as const;
/** Bootstrap sizes: seasons per estimate and outer resamples of the seed set. */
export const SEASONS = 2000;
export const OUTER = 200;

export interface DailyOptions {
  seeds: number;
  from: string;
  days: number;
  a: ProxyId;
  b: ProxyId;
  floor: ProxyId | null;
  /** Best `count` of `days` days make a season total. */
  season: { best: number; days: number };
}

/** The date of seed `i`: spread over the window (37 is prime to the window lengths used; seeds ≤ days keeps them distinct when the two are coprime). */
export function dailyDate(o: Pick<DailyOptions, 'from' | 'days'>, i: number): string {
  const start = dayFromKey(o.from);
  if (start === null) throw new Error(`boardDaily: bad date ${o.from}`);
  return dayKeyOf(start + ((i * 37) % o.days));
}

/** The scripts in play: a, b and the floor (if any). */
export function scriptsOf(o: DailyOptions): ProxyId[] {
  return o.floor ? [o.a, o.b, o.floor] : [o.a, o.b];
}

/** Per seed (date), per difficulty, one run per script, each script with its own nonce (separate dice). */
export function dailyJobs(o: DailyOptions): BoardJob[] {
  const jobs: BoardJob[] = [];
  const scripts = scriptsOf(o);
  const seen = new Set<string>();
  for (let i = 0; i < o.seeds; i += 1) {
    const date = dailyDate(o, i);
    if (seen.has(date)) throw new Error(`boardDaily: seed ${i} repeats ${date}; use --days coprime to 37 and at least --seeds`);
    seen.add(date);
    BOARD_DIFFICULTIES.forEach((difficulty, d) => {
      // its own dice per script and per difficulty
      scripts.forEach((proxy, k) => jobs.push({ id: jobs.length, date, difficulty, nonce: nonceFor(i * BOARD_DIFFICULTIES.length + d, 58 + k), pilot: { kind: 'proxy', proxy } }));
    });
  }
  return jobs;
}

/** The mean of differences with a normal 95% interval (in points). */
export function meanDelta(diffs: readonly number[]): Estimate {
  const n = diffs.length;
  if (n === 0) return { value: Number.NaN, lo: Number.NaN, hi: Number.NaN, n };
  const m = mean(diffs);
  const half = n > 1 ? (Z95 * stdev(diffs)) / Math.sqrt(n) : Number.NaN;
  return { value: m, lo: m - half, hi: m + half, n };
}

/** One date's points: per script, per difficulty. */
export type DatePoints = Record<string, Record<DailyDifficulty, number>>;

/** Folds the raw results into one record per date (in seed order). */
export function datePoints(results: readonly BoardJobResult[], jobs: readonly BoardJob[]): { date: string; points: DatePoints }[] {
  const byDate = new Map<string, DatePoints>();
  results.forEach((r, i) => {
    const j = jobs[i] as BoardJob;
    if (j.id !== r.id) throw new Error('boardDaily: results out of order');
    if (j.pilot.kind !== 'proxy') throw new Error('boardDaily: a proxy job expected');
    const d = byDate.get(j.date) ?? {};
    byDate.set(j.date, d);
    const s = (d[j.pilot.proxy] ??= { recruit: 0, veteran: 0, warlord: 0 });
    s[j.difficulty] = r.points;
  });
  return [...byDate].map(([date, points]) => ({ date, points }));
}

/** a places above b on a board: 1, a tie 0.5, below 0. */
const above = (a: number, b: number): number => (a > b ? 1 : a === b ? 0.5 : 0);

/** The share of boards where a places above b, in percent with a Wilson interval (ties half). */
export function dayRow(days: readonly { points: DatePoints }[], a: string, b: string, only?: DailyDifficulty): Estimate {
  let s = 0;
  let n = 0;
  for (const d of days) {
    for (const diff of only ? [only] : BOARD_DIFFICULTIES) {
      const pa = d.points[a]?.[diff];
      const pb = d.points[b]?.[diff];
      if (pa === undefined || pb === undefined) continue;
      s += above(pa, pb);
      n += 1;
    }
  }
  return proportion(s, n);
}

/**
 * A season total from a list of dates: the best `best` of their day values (a day's value: its best of three runs, or
 * the one difficulty `only`). With the board's own count it is the board's own rule (`meta/board.ts seasonTotal`).
 */
export function seasonOf(days: readonly { points: DatePoints }[], script: string, best: number, only?: DailyDifficulty): number {
  const values = days.map((d) => Math.max(...(only ? [only] : BOARD_DIFFICULTIES).map((x) => d.points[script]?.[x] ?? 0)));
  if (best === SEASON_BEST_DAYS) return seasonTotal(values);
  return [...values].sort((x, y) => y - x).slice(0, best).reduce((s, v) => s + v, 0);
}

function sample<T>(rng: Sfc32State, xs: readonly T[], n: number): T[] {
  return Array.from({ length: n }, () => xs[randInt(rng, xs.length)] as T);
}

/** The share of drawn seasons in which a's total beats b's (a tie half), in percent. */
export function seasonShare(rng: Sfc32State, days: readonly { points: DatePoints }[], a: string, b: string, o: DailyOptions['season'], seasons: number, only?: DailyDifficulty): number {
  let s = 0;
  for (let k = 0; k < seasons; k += 1) {
    const season = sample(rng, days, o.days);
    s += above(seasonOf(season, a, o.best, only), seasonOf(season, b, o.best, only));
  }
  return (s * 100) / seasons;
}

/** The season row: the estimate from `seasons` seasons, the 95% interval from `outer` resamples of the date set. */
export function seasonRow(days: readonly { points: DatePoints }[], a: string, b: string, o: DailyOptions['season'], seed: string, seasons = SEASONS, outer = OUTER, only?: DailyDifficulty): Estimate {
  const rng = seedSfc32(seed);
  const value = seasonShare(rng, days, a, b, o, seasons, only);
  const xs: number[] = [];
  for (let k = 0; k < outer; k += 1) xs.push(seasonShare(rng, sample(rng, days, days.length), a, b, o, Math.max(100, Math.floor(seasons / 10)), only));
  return { value, lo: quantile(xs, 0.025), hi: quantile(xs, 0.975), n: days.length };
}

export interface DailyGate {
  day: Estimate;
  dayBy: Record<DailyDifficulty, Estimate>;
  season: Estimate;
  /** Reported without a bar: the season decided by one difficulty only (a player who plays only it). */
  seasonBy: Record<DailyDifficulty, Estimate>;
  floor: Estimate | null;
  /** The old paired gap (a − b per board), reported without a bar; pooled and per difficulty. */
  gap: Record<DailyDifficulty | 'all', Estimate>;
  /** Win rates per script and difficulty (percent). */
  wins: Record<string, Record<DailyDifficulty, Estimate>>;
  pass: { day: boolean; season: boolean; floor: boolean | null; all: boolean };
}

export function dailyGate(results: readonly BoardJobResult[], jobs: readonly BoardJob[], o: DailyOptions): DailyGate {
  const days = datePoints(results, jobs);
  const by = (d: DailyDifficulty) => dayRow(days, o.a, o.b, d);
  const day = dayRow(days, o.a, o.b);
  const dayBy = { recruit: by('recruit'), veteran: by('veteran'), warlord: by('warlord') };
  const season = seasonRow(days, o.a, o.b, o.season, `board-daily:${o.a}:${o.b}`);
  const one = (d: DailyDifficulty) => seasonRow(days, o.a, o.b, o.season, `board-daily:${o.a}:${o.b}:${d}`, SEASONS, OUTER, d);
  const seasonBy = { recruit: one('recruit'), veteran: one('veteran'), warlord: one('warlord') };
  const floor = o.floor ? seasonRow(days, o.a, o.floor, o.season, `board-daily:${o.a}:${o.floor}`) : null;
  const diffs = (only?: DailyDifficulty) => days.flatMap((d) => (only ? [only] : BOARD_DIFFICULTIES).map((x) => (d.points[o.a]?.[x] ?? 0) - (d.points[o.b]?.[x] ?? 0)));
  const gap = { recruit: meanDelta(diffs('recruit')), veteran: meanDelta(diffs('veteran')), warlord: meanDelta(diffs('warlord')), all: meanDelta(diffs()) };
  const wins: DailyGate['wins'] = {};
  for (const sc of scriptsOf(o)) {
    const w = (d: DailyDifficulty) => {
      const rs = results.filter((_, i) => {
        const j = jobs[i] as BoardJob;
        return j.difficulty === d && j.pilot.kind === 'proxy' && j.pilot.proxy === sc;
      });
      return proportion(rs.filter((r) => r.r === 'w').length + rs.filter((r) => r.r === 'd').length / 2, rs.length);
    };
    wins[sc] = { recruit: w('recruit'), veteran: w('veteran'), warlord: w('warlord') };
  }
  const G = DAILY_GATE;
  const pDay = day.value >= G.dayMin && day.lo > G.dayLoMin && BOARD_DIFFICULTIES.every((d) => dayBy[d].value >= G.dayPerDiffMin);
  const pSeason = season.value >= G.seasonMin && season.lo >= G.seasonLoMin;
  const pFloor = floor ? floor.value >= G.floorMin : null;
  return { day, dayBy, season, seasonBy, floor, gap, wins, pass: { day: pDay, season: pSeason, floor: pFloor, all: pDay && pSeason && pFloor !== false } };
}

export function dailyMarkdown(g: DailyGate, o: DailyOptions, extra: { seconds: number; workers: number; contentHash: string; runs: number }): string {
  const pct = (e: Estimate): string => `${fmtNum(e.value, 0)}% (${fmtNum(e.lo, 0)}-${fmtNum(e.hi, 0)})`;
  const ci = (e: Estimate): string => `${fmtNum(e.value, 1)} (${fmtNum(e.lo, 1)} to ${fmtNum(e.hi, 1)})`;
  const v = (b: boolean | null): string => (b === null ? '-' : b ? 'pass' : '**fail**');
  const G = DAILY_GATE;
  const scripts = scriptsOf(o);
  return [
    '# The leaderboard skill gate (item 58 3.5 as ruled, item 41)',
    '',
    `Content ${extra.contentHash}; a = ${o.a}, b = ${o.b}${o.floor ? `, floor = ${o.floor}` : ''}; ${o.seeds} dates from ${o.from} over ${o.days} days, all three difficulties, each script with its own dice; ${extra.runs} runs, ${fmtNum(extra.seconds / 60, 1)} min on ${extra.workers} workers. Seasons: best ${o.season.best} of ${o.season.days} days, ${SEASONS} seasons per estimate, ${OUTER} outer resamples for the interval.`,
    '',
    `**Gate: ${g.pass.all ? 'pass' : 'fail'}.**`,
    '',
    markdownTable(
      ['Row', 'Bar', 'Measured', 'Verdict'],
      [
        ['One day, pooled: a places above b', `≥ ${G.dayMin}%, interval above ${G.dayLoMin}%, no difficulty under ${G.dayPerDiffMin}%`, `${pct(g.day)}; R ${fmtNum(g.dayBy.recruit.value, 0)}, V ${fmtNum(g.dayBy.veteran.value, 0)}, W ${fmtNum(g.dayBy.warlord.value, 0)}%`, v(g.pass.day)],
        [`Season, best ${o.season.best} of ${o.season.days}: a over b`, `≥ ${G.seasonMin}%, lower bound ≥ ${G.seasonLoMin}%`, pct(g.season), v(g.pass.season)],
        [`Season: a over ${o.floor ?? 'a floor'}`, `≥ ${G.floorMin}%`, g.floor ? pct(g.floor) : '-', v(g.pass.floor)],
      ],
    ),
    '',
    `Reported without a bar: a season on one difficulty only (a over b, best ${o.season.best} of ${o.season.days}): Recruit ${pct(g.seasonBy.recruit)}, Veteran ${pct(g.seasonBy.veteran)}, Warlord ${pct(g.seasonBy.warlord)}. The old paired gap (a − b points on one board) and the win rates:`,
    '',
    markdownTable(
      ['Difficulty', 'a − b points (95% CI)', 'a above b on the day', ...scripts.map((s) => `Win ${s}`)],
      (['recruit', 'veteran', 'warlord', 'all'] as const).map((d) => [
        d,
        ci(g.gap[d]),
        d === 'all' ? pct(g.day) : pct(g.dayBy[d]),
        ...scripts.map((s) => (d === 'all' ? fmtNum(mean(BOARD_DIFFICULTIES.map((x) => g.wins[s]?.[x].value ?? Number.NaN)), 0) + '%' : pct(g.wins[s]?.[d] as Estimate))),
      ]),
    ),
  ].join('\n');
}

export async function cli(argv: readonly string[]): Promise<number> {
  const { flags } = parseArgs(argv);
  const str = (k: string, d: string): string => (typeof flags[k] === 'string' ? (flags[k] as string) : d);
  const a = str('a', 'steady_ctrbank');
  const b = str('b', 'steady');
  const floorId = str('floor', 'cheap_spam');
  for (const x of [a, b, floorId]) if (x !== 'none' && !isProxyId(x)) throw new Error(`boardDaily: unknown script ${x}`);
  const [best, of] = str('season', '10/30').split('/').map(Number) as [number, number];
  const o: DailyOptions = {
    seeds: Number(str('seeds', '800')),
    from: str('from', '2031-01-01'),
    days: Number(str('days', '800')),
    a: a as ProxyId,
    b: b as ProxyId,
    floor: floorId === 'none' ? null : (floorId as ProxyId),
    season: { best, days: of },
  };
  if (!Number.isInteger(o.seeds) || o.seeds < 2 || !Number.isInteger(o.days) || o.days < 1) throw new Error('boardDaily: --seeds must be at least 2 and --days positive');
  if (!Number.isInteger(best) || !Number.isInteger(of) || best < 1 || of < best) throw new Error('boardDaily: --season is best/days, for example 10/30');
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
  const gate = dailyGate(results, jobs, o);
  const md = dailyMarkdown(gate, o, { seconds, workers, contentHash: gameContent.hash, runs: jobs.length });
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(`${out}.md`, `${md}\n`);
  const raw = results.map((r, i) => {
    const j = jobs[i] as BoardJob;
    return { ...r, date: j.date, difficulty: j.difficulty, nonce: j.nonce, script: j.pilot.kind === 'proxy' ? j.pilot.proxy : null };
  });
  writeFileSync(`${out}.json`, JSON.stringify({ options: o, contentHash: gameContent.hash, seconds, workers, gate, runs: raw }, null, 1));
  console.log(md);
  return gate.pass.all ? 0 : 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await cli(process.argv.slice(2));
}
