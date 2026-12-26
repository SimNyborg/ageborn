/**
 * Paired arms on the skill board (item 58 phase B, `docs/reports/cloud-depth-b.md`): the same SK cells and seeds
 * played twice, under arm A and arm B, each with its own AI rules (`--ai-rules`'s switches on every bot seat) and its
 * own content patch (`--patch`'s JSON). Per cell it reports both arms' rates and the paired difference B − A: one
 * difference per seed (the mean of its two seats' scores under B minus under A), with a normal 95% interval. The
 * seed's own luck cancels, so a change of 3-5 points is visible at 800 matches an arm (design section 4, "Sample
 * sizes").
 *
 * Uses: step 4a's tier rows against today's (SK7), change 5's levels against today's (SK10 cells with `--patch-b`),
 * and SK8's worsening under change 1 (depth-board REVIEW-3 nit N1: `--rows SK8 --patch-b
 * tools/patches/item58-change1.json`). Library entry: `runArms`.
 */
import path from 'node:path';
import type { AgeId, CompiledContent, Side } from '../src/contracts';
import { playedResults, type JobResult, type MatchJob, type SeatSpec } from './lib/jobs';
import type { MatchSummary } from './lib/metrics';
import { PATCH_ENV, patchedGameContent } from './lib/patch';
import { runJobs } from './lib/runner';
import { mean, meanDiff, type Estimate } from './lib/stats';
import { personalityFor } from '../src/ai';
import { crashCheck, fmtNum, infoCheck, markdownTable, startReport, type Check, type Report } from './report';
import { generalPlan, newPlayerPlan, warPathLevels } from './signatures/rows';
import { baselinePlan, type Plan } from './lib/plans';
import { h2h, skillCells, skillJobs, type SkillOptions } from './skill';

/** One arm: the AI rules every bot seat plays and the content patch file (null: the live content). */
export interface ArmSpec {
  name: string;
  rules: string[];
  patch: string | null;
}

export interface ArmsOptions {
  /** The board options both arms share (rows, sizes, formats, seeds); their `botRules` are replaced by each arm's. */
  board: Omit<SkillOptions, 'botRules' | 'workers' | 'onProgress'>;
  arms: [ArmSpec, ArmSpec];
  /**
   * War Path role rows (A18.7.2's bands): every level of `regions` (null: all), `seeds` seeds a level and seat, the
   * new-player stand-in (proxy 'balanced', `newPlayerPlan`) against the level's General at its Normal tier with the
   * arm's rules, both sides at the level's bot level. Modifiers and the boss's extra HP and turret are not played
   * (the jobs carry neither), so a row is a stand-in for the band, read for the arm's paired change. Null: no rows.
   */
  warPath?: { seeds: number; regions: AgeId[] | null } | null;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export interface ArmCell {
  tag: string;
  a: Estimate;
  b: Estimate;
  /** B − A in points, one paired difference per seed, with its 95% interval. */
  delta: Estimate;
  /** A War Path role row's A18.7.2 band, in percent. */
  band?: [number, number];
}

export interface ArmsData {
  arms: [ArmSpec, ArmSpec];
  hashes: [string, string];
  cells: ArmCell[];
  matches: number;
}

const score = (m: MatchSummary, side: Side): number => (m.winner === null ? 0.5 : m.winner === side ? 1 : 0);

/** Each seed's mean score for the cell's subject (its two seats). */
export function seedScores(rs: readonly JobResult[]): Map<number, number> {
  const by = new Map<number, number[]>();
  for (const r of rs) {
    const list = by.get(r.summary.seed) ?? [];
    list.push(score(r.summary, (r.subject ?? 0) as Side));
    by.set(r.summary.seed, list);
  }
  return new Map([...by].map(([seed, xs]) => [seed, mean(xs)]));
}

/** The paired difference B − A over the seeds both arms played, in points with a 95% interval. */
export function armDelta(a: readonly JobResult[], b: readonly JobResult[]): Estimate {
  const sa = seedScores(a);
  const sb = seedScores(b);
  const diffs: number[] = [];
  for (const [seed, x] of sa) {
    const y = sb.get(seed);
    if (y !== undefined) diffs.push(y - x);
  }
  return meanDiff(diffs);
}

/** A18.7.2: the win-rate band of each War Path role (levels 1-10 of a region), in percent. */
export const ROLE_BANDS: Readonly<Record<string, [number, number]>> = {
  intro: [85, 95],
  practice: [65, 80],
  mix: [65, 80],
  feature: [60, 75],
  lieutenant: [40, 55],
  relief: [80, 90],
  ramp: [60, 75],
  puzzle: [50, 65],
  spike: [35, 50],
  boss: [25, 40],
};

interface RoleLevel {
  id: string;
  region: AgeId;
  role?: string;
}

/** The War Path role rows' jobs (`ArmsOptions.warPath`), ids from `firstId`, tagged `wp.<role>`. */
export function warPathJobs(content: CompiledContent, wp: { seeds: number; regions: AgeId[] | null }, rules: readonly string[], seed: number, firstId: number): MatchJob[] {
  const all = (content as unknown as { warPath?: { regions: { age: AgeId }[] } }).warPath?.regions.map((r) => r.age) ?? [];
  const me = newPlayerPlan(content);
  const stand: SeatSpec = { kind: 'proxy', proxy: 'balanced' };
  const jobs: MatchJob[] = [];
  // Each level gets its own seeds, so a seed names one level's pair of matches (the pairing across arms is per seed).
  warPathLevels(content, wp.regions ?? all).forEach((l, li) => {
    const role = (l as unknown as RoleLevel).role;
    if (role === undefined || ROLE_BANDS[role] === undefined) return;
    const plan: Plan = generalPlan(content, l.general) ?? baselinePlan(content);
    // A scripted General (Old Grogg) plays its script whatever the rules say, as the game's `liveBot` does.
    const scripted = personalityFor(content, l.general).scripted;
    const bot: SeatSpec = { kind: 'bot', generalId: l.general, tier: l.tier, ...(rules.length > 0 && !scripted ? { rules: [...rules] } : {}) };
    for (let k = 0; k < wp.seeds; k += 1) {
      const tag = `wp.${role}`;
      const s = seed + li * wp.seeds + k;
      jobs.push({ id: firstId + jobs.length, tag, seed: s, format: l.format, level: l.botLevel, plans: [me, plan], seats: [stand, bot], subject: 0 });
      jobs.push({ id: firstId + jobs.length, tag, seed: s, format: l.format, level: l.botLevel, plans: [plan, me], seats: [bot, stand], subject: 1 });
    }
  });
  return jobs;
}

/** Both arms' job list: the board's cells, then the War Path role rows. */
function armJobs(content: CompiledContent, o: ArmsOptions, rules: readonly string[]): MatchJob[] {
  const board = skillJobs(content, { ...o.board, botRules: [...rules], workers: o.workers });
  if (!o.warPath) return board;
  return [...board, ...warPathJobs(content, o.warPath, rules, o.board.seed, board.length)];
}

function withPatch<T>(file: string | null, f: () => T): T {
  const before = process.env[PATCH_ENV];
  if (file) process.env[PATCH_ENV] = path.resolve(file);
  else delete process.env[PATCH_ENV];
  try {
    return f();
  } finally {
    if (before === undefined) delete process.env[PATCH_ENV];
    else process.env[PATCH_ENV] = before;
  }
}

async function playArm(o: ArmsOptions, arm: ArmSpec, offset: number, total: number): Promise<{ content: CompiledContent; byTag: Map<string, JobResult[]>; n: number; results: readonly JobResult[] }> {
  const content = withPatch(arm.patch, () => patchedGameContent());
  const jobs = armJobs(content, o, arm.rules);
  // Workers inherit the environment when they start, so the arm's patch must be set while they run.
  const before = process.env[PATCH_ENV];
  if (arm.patch) process.env[PATCH_ENV] = path.resolve(arm.patch);
  else delete process.env[PATCH_ENV];
  try {
    const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: (d: number) => o.onProgress?.(offset + d, total) } : {}) });
    const byTag = new Map<string, JobResult[]>();
    for (const r of playedResults(run.results)) {
      const list = byTag.get(r.tag) ?? [];
      list.push(r);
      byTag.set(r.tag, list);
    }
    return { content, byTag, n: run.results.length, results: run.results };
  } finally {
    if (before === undefined) delete process.env[PATCH_ENV];
    else process.env[PATCH_ENV] = before;
  }
}

export async function runArms(o: ArmsOptions): Promise<Report<ArmsData>> {
  const rep = startReport<ArmsData>('arms', 'Ageborn paired arms on the skill board (item 58 phase B)', {
    rows: o.board.rows,
    detectMatches: o.board.detectMatches,
    guardMatches: o.board.guardMatches,
    formats: o.board.formats,
    level: o.board.level,
    sk7Tiers: o.board.sk7Tiers ?? null,
    seed: o.board.seed,
    warPath: o.warPath ?? null,
    armA: o.arms[0],
    armB: o.arms[1],
    workers: o.workers,
  });
  const perArm = armJobs(patchedGameContent(), o, []).length;
  const total = perArm * 2;
  const A = await playArm(o, o.arms[0], 0, total);
  const B = await playArm(o, o.arms[1], perArm, total);
  const cells: ArmCell[] = [];
  for (const c of skillCells({ ...o.board, botRules: [], workers: o.workers })) {
    const ra = A.byTag.get(c.tag) ?? [];
    const rb = B.byTag.get(c.tag) ?? [];
    if (ra.length === 0 || rb.length === 0) continue;
    cells.push({ tag: c.tag, a: h2h(ra).rate, b: h2h(rb).rate, delta: armDelta(ra, rb) });
  }
  if (o.warPath) {
    for (const role of Object.keys(ROLE_BANDS)) {
      const tag = `wp.${role}`;
      const ra = A.byTag.get(tag) ?? [];
      const rb = B.byTag.get(tag) ?? [];
      if (ra.length === 0 || rb.length === 0) continue;
      cells.push({ tag, a: h2h(ra).rate, b: h2h(rb).rate, delta: armDelta(ra, rb), band: ROLE_BANDS[role] as [number, number] });
    }
  }
  // A crashed job would silently drop a seed from its cell (review S1-1), so a crash fails the run.
  const checks: Check[] = [crashCheck('arms.crashes', [...A.results, ...B.results])];
  checks.push(...cells.map((c) =>
    infoCheck(`arms.${c.tag}`, `${c.tag}: ${o.arms[0].name} → ${o.arms[1].name} (paired, B − A)${c.band ? `, band ${c.band[0]}-${c.band[1]}%` : ''}`, `${pctOf(c.a)} → ${pctOf(c.b)}; ${signed(c.delta.value)} [${signed(c.delta.lo)}, ${signed(c.delta.hi)}] (${c.delta.n} seeds)`),
  ));
  return rep.finish(checks, { arms: o.arms, hashes: [A.content.hash, B.content.hash], cells, matches: A.n + B.n });
}

const pctOf = (e: Estimate): string => `${fmtNum(e.value, 1)}% [${fmtNum(e.lo, 1)}, ${fmtNum(e.hi, 1)}]`;
const signed = (x: number): string => `${x >= 0 ? '+' : ''}${fmtNum(x, 1)}`;

export function armsSections(r: Report<ArmsData>): string[] {
  const d = r.data;
  const label = (a: ArmSpec): string => `${a.name} (rules: ${a.rules.join(', ') || 'none'}; patch: ${a.patch ?? 'none'})`;
  return [
    `Arm A: ${label(d.arms[0])}, content ${d.hashes[0]}.`,
    `Arm B: ${label(d.arms[1])}, content ${d.hashes[1]}.`,
    '',
    markdownTable(
      ['Cell', 'A [95%]', 'B [95%]', 'B − A, paired [95%]', 'Seeds', 'Band'],
      d.cells.map((c) => [c.tag, pctOf(c.a), pctOf(c.b), `${signed(c.delta.value)} [${signed(c.delta.lo)}, ${signed(c.delta.hi)}]`, c.delta.n, c.band ? `${c.band[0]}-${c.band[1]}%` : '']),
    ),
    '',
    `${d.matches} matches.`,
  ];
}
