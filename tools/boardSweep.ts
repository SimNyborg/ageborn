/**
 * Leaderboard L0 criterion 4 (item 41 design 4.2 and 8.1): the pairings sweep. Every ordered pairing of the Daily's
 * Generals (Today's army against the day's opponent; 8 Generals give 56) plays at the three difficulties with the
 * autopilot (the AI) leading Today's army, `--seeds` runs per cell (design: 100):
 *
 *   Recruit  the opponent at tier II, the autopilot at tier V    band: the autopilot wins at least 50% (else "hopeless")
 *   Veteran  the opponent at tier V, the autopilot at tier V     reported (the design sets no band)
 *   Warlord  the opponent at tier VIII, the autopilot at VIII    band: the autopilot wins at most 90% (else "trivial")
 *
 * A pairing is inside the bands when both its Recruit and Warlord cells are. The go/no-go (8.1, criterion 4): at least
 * 40 of the 56 pairings inside. A draw counts half a win. Each pairing plays on its own real dates (the dates in the
 * window on which the board deals it, so the date's modifier is the one a player would meet), cycling through them;
 * the nonces (the run's dice) are fixed per seed index, so a rerun reproduces the table.
 *
 *   npx tsx tools/boardSweep.ts [--seeds 100] [--from 2027-01-01] [--days 730] [--workers N] [--pairs a>b,c>d]
 *                               [--out reports/board-sweep]
 *
 * Writes `<out>.md` (the table) and `<out>.json` (every cell) and prints the table. `nice -n 19` it on a shared
 * machine. Rerun after a content change that touches the Daily's Generals or their War Plans (merge15's shogun).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { DailyDifficulty } from '../src/content';
import { content as gameContent } from '../src/content';
import { parseArgs } from './lib/args';
import { allPairings, nonceFor, pairingDates, type BoardJob, type BoardJobResult } from './lib/boardPlay';
import { runBoardJobs } from './lib/boardPool';
import { proportion, type Estimate } from './lib/stats';
import { fmtNum, markdownTable } from './report';

/** The three cells of a pairing: the board's difficulty and the autopilot's tier. */
export const SWEEP_CELLS: readonly { difficulty: DailyDifficulty; pilotTier: number }[] = [
  { difficulty: 'recruit', pilotTier: 5 },
  { difficulty: 'veteran', pilotTier: 5 },
  { difficulty: 'warlord', pilotTier: 8 },
];

/** Design 4.2's starting bands: Recruit must not be hopeless, Warlord must not be trivial. */
export const SWEEP_BANDS = { recruitMinWin: 50, warlordMaxWin: 90, mustPass: 40 } as const;

export interface SweepOptions {
  seeds: number;
  from: string;
  days: number;
  /** Only these pairing keys (`army>opponent`); null: all. */
  pairs: string[] | null;
}

/** The jobs: per pairing, per cell, `seeds` runs on the pairing's own dates. Throws when a pairing has no date. */
export function sweepJobs(o: SweepOptions): { jobs: BoardJob[]; meta: Map<number, { pair: string; difficulty: DailyDifficulty }>; dates: Map<string, string[]> } {
  const dates = pairingDates(o.from, o.days);
  const pairs = allPairings().filter((p) => o.pairs === null || o.pairs.includes(p.key));
  const jobs: BoardJob[] = [];
  const meta = new Map<number, { pair: string; difficulty: DailyDifficulty }>();
  for (const p of pairs) {
    const ds = dates.get(p.key) ?? [];
    if (ds.length === 0) throw new Error(`boardSweep: ${p.key} never comes up in ${o.days} days from ${o.from}`);
    for (const c of SWEEP_CELLS) {
      for (let i = 0; i < o.seeds; i += 1) {
        const id = jobs.length;
        jobs.push({ id, date: ds[i % ds.length] as string, difficulty: c.difficulty, nonce: nonceFor(i), pilot: { kind: 'bot', tier: c.pilotTier } });
        meta.set(id, { pair: p.key, difficulty: c.difficulty });
      }
    }
  }
  return { jobs, meta, dates };
}

export interface SweepCell {
  win: Estimate;
  draws: number;
  /** The autopilot's mean Daily points (design 4.3). */
  points: number;
  /** Runs that hit the hard cap without an outcome (should be 0). */
  noOutcome: number;
}

export interface SweepRow {
  pair: string;
  dates: number;
  cells: Record<DailyDifficulty, SweepCell>;
  recruitOk: boolean;
  warlordOk: boolean;
  inside: boolean;
  /** The band's edge lies inside a failing or passing cell's 95% interval (a rerun could flip it). */
  borderline: boolean;
}

/** Folds the results into one row per pairing, judged against the bands. */
export function sweepRows(results: readonly BoardJobResult[], meta: ReadonlyMap<number, { pair: string; difficulty: DailyDifficulty }>, dates: ReadonlyMap<string, readonly string[]>): SweepRow[] {
  const acc = new Map<string, Map<DailyDifficulty, BoardJobResult[]>>();
  for (const r of results) {
    const m = meta.get(r.id);
    if (!m) throw new Error(`boardSweep: no meta for job ${r.id}`);
    const byDiff = acc.get(m.pair) ?? new Map<DailyDifficulty, BoardJobResult[]>();
    acc.set(m.pair, byDiff);
    const list = byDiff.get(m.difficulty) ?? [];
    byDiff.set(m.difficulty, list);
    list.push(r);
  }
  const cell = (rs: readonly BoardJobResult[]): SweepCell => {
    const wins = rs.filter((r) => r.r === 'w').length;
    const draws = rs.filter((r) => r.r === 'd').length;
    return {
      win: proportion(wins + draws / 2, rs.length),
      draws,
      points: rs.length === 0 ? Number.NaN : rs.reduce((s, r) => s + r.points, 0) / rs.length,
      noOutcome: rs.filter((r) => r.r === null).length,
    };
  };
  const rows: SweepRow[] = [];
  for (const [pair, byDiff] of acc) {
    const cells = {
      recruit: cell(byDiff.get('recruit') ?? []),
      veteran: cell(byDiff.get('veteran') ?? []),
      warlord: cell(byDiff.get('warlord') ?? []),
    };
    const recruitOk = cells.recruit.win.value >= SWEEP_BANDS.recruitMinWin;
    const warlordOk = cells.warlord.win.value <= SWEEP_BANDS.warlordMaxWin;
    const straddles = (e: Estimate, edge: number): boolean => e.lo < edge && e.hi > edge;
    rows.push({
      pair,
      dates: dates.get(pair)?.length ?? 0,
      cells,
      recruitOk,
      warlordOk,
      inside: recruitOk && warlordOk,
      borderline: straddles(cells.recruit.win, SWEEP_BANDS.recruitMinWin) || straddles(cells.warlord.win, SWEEP_BANDS.warlordMaxWin),
    });
  }
  return rows;
}

const pct = (e: Estimate): string => `${fmtNum(e.value, 0)}% (${fmtNum(e.lo, 0)}-${fmtNum(e.hi, 0)})`;

/** The report: the verdict, the table (failing pairings first) and per-General summaries. */
export function sweepMarkdown(rows: readonly SweepRow[], o: SweepOptions, extra: { seconds: number; workers: number; contentHash: string }): string {
  const inside = rows.filter((r) => r.inside).length;
  const go = rows.length === 56 ? inside >= SWEEP_BANDS.mustPass : null;
  const hopeless = rows.filter((r) => !r.recruitOk).map((r) => r.pair);
  const trivial = rows.filter((r) => !r.warlordOk).map((r) => r.pair);
  const lines: string[] = [];
  lines.push(`# Leaderboard pairings sweep (item 41 L0 criterion 4)`);
  lines.push('');
  lines.push(`Content ${extra.contentHash}; ${o.seeds} seeds per cell; dates from ${o.from} over ${o.days} days; ${rows.length} pairings, ${rows.length * SWEEP_CELLS.length * o.seeds} runs; ${fmtNum(extra.seconds / 60, 1)} min on ${extra.workers} workers.`);
  lines.push('');
  lines.push(`**Inside the bands: ${inside} of ${rows.length}** (Recruit: the tier V autopilot wins at least ${SWEEP_BANDS.recruitMinWin}% against tier II; Warlord: the tier VIII autopilot wins at most ${SWEEP_BANDS.warlordMaxWin}% against tier VIII).` + (go === null ? '' : ` Criterion 4 (at least ${SWEEP_BANDS.mustPass} of 56): **${go ? 'met' : 'not met'}**.`));
  lines.push('');
  lines.push(`Recruit hopeless (${hopeless.length}): ${hopeless.join(', ') || 'none'}. Warlord trivial (${trivial.length}): ${trivial.join(', ') || 'none'}. Borderline (the band's edge inside the 95% interval): ${rows.filter((r) => r.borderline).length}.`);
  lines.push('');
  const sorted = [...rows].sort((a, b) => Number(a.inside) - Number(b.inside) || a.pair.localeCompare(b.pair));
  lines.push(
    markdownTable(
      ['Army > opponent', 'Dates', 'Recruit win (V vs II)', 'Veteran win (V vs V)', 'Warlord win (VIII vs VIII)', 'Points R / V / W', 'Inside', 'Borderline'],
      sorted.map((r) => [
        r.pair,
        r.dates,
        pct(r.cells.recruit.win),
        pct(r.cells.veteran.win),
        pct(r.cells.warlord.win),
        `${fmtNum(r.cells.recruit.points, 0)} / ${fmtNum(r.cells.veteran.points, 0)} / ${fmtNum(r.cells.warlord.points, 0)}`,
        r.inside ? 'yes' : r.recruitOk ? 'no (W trivial)' : r.warlordOk ? 'no (R hopeless)' : 'no (both)',
        r.borderline ? 'yes' : '',
      ]),
    ),
  );
  lines.push('');
  const gens = gameContent.dailyModifiers.challenge.generals;
  const mean = (xs: number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((s, x) => s + x, 0) / xs.length);
  lines.push('Per General (mean win % over its pairings, as Today\'s army and as the opponent):');
  lines.push('');
  lines.push(
    markdownTable(
      ['General', 'As army: R / V / W', 'As opponent: R / V / W', 'Pairings outside (army / opponent)'],
      gens.map((g) => {
        const asArmy = rows.filter((r) => r.pair.startsWith(`${g}>`));
        const asOpp = rows.filter((r) => r.pair.endsWith(`>${g}`));
        const f = (rs: SweepRow[]): string => (['recruit', 'veteran', 'warlord'] as const).map((d) => fmtNum(mean(rs.map((r) => r.cells[d].win.value)), 0)).join(' / ');
        return [g, f(asArmy), f(asOpp), `${asArmy.filter((r) => !r.inside).length} / ${asOpp.filter((r) => !r.inside).length}`];
      }),
    ),
  );
  const noOutcome = rows.reduce((s, r) => s + r.cells.recruit.noOutcome + r.cells.veteran.noOutcome + r.cells.warlord.noOutcome, 0);
  lines.push('');
  lines.push(`Runs without an outcome at the hard cap: ${noOutcome}.`);
  return lines.join('\n');
}

export async function cli(argv: readonly string[]): Promise<number> {
  const { flags } = parseArgs(argv);
  const str = (k: string, d: string): string => (typeof flags[k] === 'string' ? (flags[k] as string) : d);
  const o: SweepOptions = {
    seeds: Number(str('seeds', '100')),
    from: str('from', '2027-01-01'),
    days: Number(str('days', '730')),
    pairs: typeof flags['pairs'] === 'string' ? (flags['pairs'] as string).split(',') : null,
  };
  const workers = Number(str('workers', String(Math.max(1, availableParallelism() - 1))));
  const out = path.resolve(str('out', path.join('reports', 'board-sweep')));
  if (!Number.isInteger(o.seeds) || o.seeds < 1 || !Number.isInteger(o.days) || o.days < 1) throw new Error('boardSweep: --seeds and --days must be positive integers');
  const { jobs, meta, dates } = sweepJobs(o);
  const t0 = performance.now();
  let last = -1;
  const results = await runBoardJobs(jobs, workers, (done, total) => {
    const p = Math.floor((done * 100) / total);
    if (p === last || (p % 5 !== 0 && done !== total)) return;
    last = p;
    process.stderr.write(`\rsweep: ${done}/${total} (${p}%) ${((performance.now() - t0) / 1000).toFixed(0)} s   `);
    if (done === total) process.stderr.write('\n');
  });
  const seconds = (performance.now() - t0) / 1000;
  const rows = sweepRows(results, meta, dates);
  const md = sweepMarkdown(rows, o, { seconds, workers, contentHash: gameContent.hash });
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(`${out}.md`, `${md}\n`);
  writeFileSync(`${out}.json`, JSON.stringify({ options: o, contentHash: gameContent.hash, seconds, workers, rows }, null, 2));
  console.log(md);
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await cli(process.argv.slice(2));
}
