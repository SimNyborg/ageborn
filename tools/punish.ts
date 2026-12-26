/**
 * Item 58 change 3 "Opponents that punish", steps 1-3 (docs/design-history/item58-strategic-depth.md): the measurements
 * behind the AI experiment rules of `src/ai/rules.ts`. The rules are off in the game; every bot seat here asks for them
 * by name (`SeatSpec.rules`), so the same run measures the live AI and the rule beside it.
 *
 * Parts (`--parts trace,floor,stand,ab,step4a`):
 *
 * - `trace` (step 1): Arena 1 (L1, Short War), tiers 0-II against the new player (the starter plan, `new_player`) and
 *   cheapest-unit spam. Every decision with the bot's gate threatened (2+ enemy troops within 450 lu, or a hit in the
 *   last 2 s) is logged with the first reason its Home power did not go out. With `--ai-rules floor` the same cells run
 *   with the floor on, for the "≥ 80% of eligible moments" row.
 * - `floor` (step 1's guards): `bait_wave` minus `plain_wave` against tier VII (today +0.8 / +2.4 points; the floor
 *   must not raise it), and `bait_switch` against the floor bots minus against the live bots, tiers 0-II, same seeds
 *   (no more than 5 points; the lead's decision 2). SK7, SK9 and SK9b run on the board (`sim-cli skill`), which plays the
 *   phase-in floor by default.
 * - `stand` (step 2): tiers III, V and VII with `last-stand` against the same tier without it: the win rate and the
 *   troops each side lost to the other's Last Stand. Reported only: the −40% target is dropped until a verb can keep
 *   troops out of the band (the lead's decision 3), and the rule stays off.
 * - `step4a` (phase B's step 4a, the lead's decision 4): tier VIII with `step-4a` (one base turret) against tier VIII
 *   live, and the 8v7 pair with `step-4a` on both seats against the live 8v7 on the same seeds.
 * - `ab` (step 3): which lever pairs the tiers. Each even tier with the interpolated counter depth against itself live;
 *   the adjacent pairs II-I to VII-VI with the interpolation on both seats; each even-tier switch alone (the tier live
 *   against the tier with that switch off).
 */
import type { CompiledContent, FormatId, Side } from '../src/contracts';
import { content as gameContent } from '../src/content';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob, type SeatSpec } from './lib/jobs';
import { HOME_ELIGIBLE, type HomeTraceSummary, type MatchSummary } from './lib/metrics';
import { baselinePlan } from './lib/plans';
import { runJobs } from './lib/runner';
import { meanDiff, type Estimate } from './lib/stats';
import { STRATEGIES, type ProxyId } from './proxies';
import { crashCheck, fmtNum, markdownTable, startReport, type Check, type Report } from './report';
import { h2h, type H2H } from './skill';

export const PUNISH_PARTS = ['trace', 'floor', 'stand', 'ab', 'step4a'] as const;
export type PunishPart = (typeof PUNISH_PARTS)[number];

export interface PunishOptions {
  mode: 'smoke' | 'full';
  parts: readonly PunishPart[];
  /** Matches per trace cell (two per seed). */
  traceMatches: number;
  /** The tiers the trace runs on (default 0-II, where the floor's Home defence is new). */
  traceTiers?: readonly number[];
  /** Matches per guard and Last Stand cell. */
  guardMatches: number;
  /** Matches per A/B cell (the design's 800 detects 3-5 points). */
  abMatches: number;
  /** Rules for the "with" seats of `trace`, `floor` and the rules-on side of the guards (default: the floor). */
  rules: readonly string[];
  /** `floor` part: also run each floor rule alone (arms `home`, `counter`, `turrets`). */
  floorAblation?: boolean;
  floorLevel: number;
  level: number;
  format: FormatId;
  seed: number;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export function punishDefaults(mode: 'smoke' | 'full'): Omit<PunishOptions, 'workers' | 'onProgress'> {
  return {
    mode,
    parts: PUNISH_PARTS,
    traceMatches: mode === 'full' ? 100 : 20,
    guardMatches: mode === 'full' ? 200 : 40,
    abMatches: mode === 'full' ? 800 : 40,
    rules: ['floor'],
    floorLevel: 1,
    level: 7,
    format: 'short',
    seed: 58301,
  };
}

const bot = (tier: number, rules: readonly string[] = []): SeatSpec => ({ kind: 'bot', generalId: BALANCED_GENERAL, tier, ...(rules.length > 0 ? { rules: [...rules] } : {}) });
const proxy = (p: ProxyId): SeatSpec => ({ kind: 'proxy', proxy: p });

interface Cell {
  tag: string;
  a: SeatSpec;
  b: SeatSpec;
  matches: number;
  level: number;
}

/** The interpolation and switch cells of step 3. */
export const AB_SWITCHES: readonly { tier: number; rule: string; what: string }[] = [
  { tier: 2, rule: 'ab-no-forts', what: 'II: forts (walls and traps)' },
  { tier: 4, rule: 'ab-no-punish', what: 'IV: punishThin' },
  { tier: 6, rule: 'ab-no-craft', what: 'VI: econPlan, waveCommit, readsHeldLine, 1 base turret' },
  { tier: 8, rule: 'ab-no-turret2', what: 'VIII: the second base turret' },
];

export function punishCells(o: Omit<PunishOptions, 'workers' | 'onProgress'>): Cell[] {
  const cells: Cell[] = [];
  const want = new Set(o.parts);
  const withTrace = (r: readonly string[]): string[] => [...new Set([...r, 'trace'])];
  if (want.has('trace')) {
    for (const t of o.traceTiers ?? [0, 1, 2]) {
      for (const p of ['new_player', 'cheap_spam'] as const) {
        cells.push({ tag: `trace.live.${p}.${t}`, a: proxy(p), b: bot(t, ['trace']), matches: o.traceMatches, level: o.floorLevel });
        if (o.rules.length > 0) cells.push({ tag: `trace.rules.${p}.${t}`, a: proxy(p), b: bot(t, withTrace(o.rules)), matches: o.traceMatches, level: o.floorLevel });
      }
    }
  }
  if (want.has('floor')) {
    const arms: [string, readonly string[]][] = [['live', []], ['rules', o.rules], ...(o.floorAblation ? ([['home', ['floor-home']], ['counter', ['floor-counter']], ['turrets', ['floor-turrets']]] as [string, string[]][]) : [])];
    for (const [arm, r] of arms) {
      if (arm === 'rules' && r.length === 0) continue;
      // Tier VII as the design names it; tiers 0-II in Arena 1 as well, since Home defence reaches tiers 0-VI only and
      // both scripts lose (nearly) every match against tiers V and VII today.
      if (arm === 'live' || arm === 'rules') {
        for (const p of ['bait_wave', 'plain_wave'] as const) cells.push({ tag: `floor.${arm}.${p}.7`, a: proxy(p), b: bot(7, r), matches: o.guardMatches, level: o.level });
        for (const t of [0, 1, 2]) for (const p of ['bait_wave', 'plain_wave'] as const) cells.push({ tag: `floor.${arm}.${p}.${t}`, a: proxy(p), b: bot(t, r), matches: o.guardMatches, level: o.floorLevel });
      }
      for (const t of [0, 1, 2]) for (const p of ['bait_switch', 'cheap_spam'] as const) cells.push({ tag: `floor.${arm}.${p}.${t}`, a: proxy(p), b: bot(t, r), matches: o.guardMatches, level: o.floorLevel });
    }
  }
  if (want.has('stand')) {
    for (const t of [3, 5, 7]) cells.push({ tag: `stand.${t}`, a: bot(t, ['last-stand']), b: bot(t), matches: o.guardMatches, level: o.level });
    for (const t of [3, 5, 7]) cells.push({ tag: `stand4.${t}`, a: bot(t, ['last-stand-4']), b: bot(t), matches: o.guardMatches, level: o.level });
  }
  if (want.has('ab')) {
    for (const t of [2, 4, 6]) cells.push({ tag: `ab.interp.${t}`, a: bot(t, ['ab-counter']), b: bot(t), matches: o.abMatches, level: o.level });
    for (let t = 2; t <= 7; t += 1) cells.push({ tag: `ab.pair.${t}v${t - 1}`, a: bot(t, ['ab-counter']), b: bot(t - 1, ['ab-counter']), matches: o.abMatches, level: o.level });
    for (const s of AB_SWITCHES) cells.push({ tag: `ab.switch.${s.tier}`, a: bot(s.tier), b: bot(s.tier, [s.rule]), matches: o.abMatches, level: o.level });
  }
  if (want.has('step4a')) {
    cells.push({ tag: 'step4a.8', a: bot(8, ['step-4a']), b: bot(8), matches: o.abMatches, level: o.level });
    cells.push({ tag: 'step4a.live.8v7', a: bot(8), b: bot(7), matches: o.abMatches, level: o.level });
    cells.push({ tag: 'step4a.on.8v7', a: bot(8, ['step-4a']), b: bot(7, ['step-4a']), matches: o.abMatches, level: o.level });
  }
  return cells;
}

/** Two jobs per seed, A on side 0 then on side 1 (seats and plans swapped); A is the subject. */
export function punishJobs(content: CompiledContent, o: Omit<PunishOptions, 'workers' | 'onProgress'>): MatchJob[] {
  const jobs: MatchJob[] = [];
  const planOf = (s: SeatSpec) => (s.kind === 'proxy' ? STRATEGIES[s.proxy].plan(content) : baselinePlan(content));
  for (const c of punishCells(o)) {
    const pa = planOf(c.a);
    const pb = planOf(c.b);
    for (let i = 0; i < Math.ceil(c.matches / 2); i += 1) {
      const seed = o.seed + i;
      jobs.push({ id: jobs.length, tag: c.tag, seed, format: o.format, level: c.level, plans: [pa, pb], seats: [c.a, c.b], subject: 0 });
      jobs.push({ id: jobs.length, tag: c.tag, seed, format: o.format, level: c.level, plans: [pb, pa], seats: [c.b, c.a], subject: 1 });
    }
  }
  return jobs;
}

// ---------------------------------------------------------------------------------------------
// Reducers.

/** The causes a decision can have, in the order `rules.ts` checks them. "Eligible": loaded, affordable, a target. */
export const TRACE_CAUSES = ['actionCap', 'noPower', 'reload', 'gold', 'noTarget', 'roiBar', 'discipline', 'outscored', 'mistake', 'opening', 'cast'] as const;
const ELIGIBLE = HOME_ELIGIBLE;

export interface TraceRow {
  tag: string;
  matches: number;
  decisions: number;
  causes: Record<string, number>;
  /** Cast share of the eligible decisions (%). */
  castOfEligiblePct: number;
  /** Eligible moments (runs of eligible decisions, `HomeTraceSummary.episodes`) that ended in a cast (%). */
  castOfMomentsPct: number;
  moments: number;
  /** Matches with at least one eligible moment in which the bot never cast its Home power while threatened (%). */
  neverCastPct: number;
  goldHeldAvg: number;
  goldCostAvg: number;
  roiAvgBp: number;
  barAvgBp: number;
}

export function traceRow(tag: string, rs: readonly JobResult[]): TraceRow {
  const causes: Record<string, number> = {};
  let goldHeld = 0;
  let goldCost = 0;
  let roi = 0;
  let bar = 0;
  let never = 0;
  let withEligible = 0;
  let moments = 0;
  let momentsCast = 0;
  for (const r of rs) {
    const botSide = (1 - (r.subject ?? 0)) as Side;
    const s: HomeTraceSummary | null | undefined = r.summary.homeTrace?.[botSide];
    if (!s) continue;
    let eligible = 0;
    for (const [k, n] of Object.entries(s.causes)) {
      causes[k] = (causes[k] ?? 0) + n;
      if (ELIGIBLE.has(k)) eligible += n;
    }
    moments += s.episodes;
    momentsCast += s.episodesCast;
    goldHeld += s.goldHeld;
    goldCost += s.goldCost;
    roi += s.roiSum;
    bar += s.barSum;
    if (eligible > 0) {
      withEligible += 1;
      if ((s.causes['cast'] ?? 0) === 0) never += 1;
    }
  }
  const decisions = Object.values(causes).reduce((a, n) => a + n, 0);
  const eligible = [...ELIGIBLE].reduce((a, k) => a + (causes[k] ?? 0), 0);
  const nGold = causes['gold'] ?? 0;
  const nRoi = causes['roiBar'] ?? 0;
  return {
    tag,
    matches: rs.length,
    decisions,
    causes,
    castOfMomentsPct: moments > 0 ? (momentsCast * 100) / moments : Number.NaN,
    moments,
    castOfEligiblePct: eligible > 0 ? ((causes['cast'] ?? 0) * 100) / eligible : Number.NaN,
    neverCastPct: withEligible > 0 ? (never * 100) / withEligible : Number.NaN,
    goldHeldAvg: nGold > 0 ? goldHeld / nGold : Number.NaN,
    goldCostAvg: nGold > 0 ? goldCost / nGold : Number.NaN,
    roiAvgBp: nRoi > 0 ? roi / nRoi : Number.NaN,
    barAvgBp: nRoi > 0 ? bar / nRoi : Number.NaN,
  };
}

const scoreOf = (m: MatchSummary, side: Side): number => (m.winner === null ? 0.5 : m.winner === side ? 1 : 0);

/** A's score minus B's score per seed, where A and B played the same bot on the same seeds (both seats averaged). */
export function pairedGap(a: readonly JobResult[], b: readonly JobResult[]): Estimate {
  const per = (rs: readonly JobResult[]): Map<number, number[]> => {
    const m = new Map<number, number[]>();
    for (const r of rs) {
      const l = m.get(r.summary.seed) ?? [];
      l.push(scoreOf(r.summary, (r.subject ?? 0) as Side));
      m.set(r.summary.seed, l);
    }
    return m;
  };
  const ma = per(a);
  const mb = per(b);
  const avg = (xs: number[]): number => xs.reduce((s, x) => s + x, 0) / xs.length;
  const diffs: number[] = [];
  for (const [seed, xs] of ma) {
    const ys = mb.get(seed);
    if (ys) diffs.push(avg(xs) - avg(ys));
  }
  return meanDiff(diffs);
}

/** Troops each seat lost to the other's Last Stand, summed over a cell. */
export function standLosses(rs: readonly JobResult[]): { withRule: number; without: number } {
  let withRule = 0;
  let without = 0;
  for (const r of rs) {
    const a = (r.subject ?? 0) as Side;
    const b = (1 - a) as Side;
    withRule += r.summary.sides[b].kills.lastStand;
    without += r.summary.sides[a].kills.lastStand;
  }
  return { withRule, without };
}

// ---------------------------------------------------------------------------------------------
// The run.

export interface PunishData {
  trace: TraceRow[];
  h2h: Record<string, H2H>;
  guards: { id: string; arm: string; gap: Estimate }[];
  stand: { tier: number; variant: string; rate: H2H; losses: { withRule: number; without: number } }[];
  matches: number;
}

const pts = (e: Estimate): string => (Number.isFinite(e.value) ? `${e.value >= 0 ? '+' : ''}${fmtNum(e.value, 1)} [${fmtNum(e.lo, 1)}, ${fmtNum(e.hi, 1)}] (n ${e.n} seeds)` : '-');
const rate = (x: H2H | undefined): string => (x ? `${fmtNum(x.rate.value, 1)}% [${fmtNum(x.rate.lo, 1)}, ${fmtNum(x.rate.hi, 1)}] (n ${x.matches})` : '-');

export async function runPunish(o: PunishOptions, content: CompiledContent = gameContent): Promise<Report<PunishData>> {
  const rep = startReport<PunishData>('punish', 'Ageborn item 58 change 3: opponents that punish (trace, floor, Last Stand, tier A/B)', {
    mode: o.mode,
    parts: o.parts,
    traceMatches: o.traceMatches,
    guardMatches: o.guardMatches,
    abMatches: o.abMatches,
    rules: o.rules,
    floorLevel: o.floorLevel,
    level: o.level,
    format: o.format,
    seed: o.seed,
    workers: o.workers,
    contentHash: content.hash,
  });
  const run = await runJobs(punishJobs(content, o), { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const by = new Map<string, JobResult[]>();
  for (const r of playedResults(run.results)) {
    const l = by.get(r.tag) ?? [];
    l.push(r);
    by.set(r.tag, l);
  }
  const H: Record<string, H2H> = {};
  for (const [t, rs] of by) if (!t.startsWith('trace.')) H[t] = h2h(rs);
  const checks: Check[] = [crashCheck('crashes', run.results)];
  const trace = [...by.keys()].filter((t) => t.startsWith('trace.')).map((t) => traceRow(t, by.get(t) ?? []));
  for (const row of trace) {
    const arm = row.tag.split('.')[1];
    checks.push({
      id: row.tag,
      metric: `Home power at a threatened gate (${row.tag.slice(6)}): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast`,
      target: arm === 'rules' ? '≥ 80% of eligible moments (tiers 0-VI, floor on)' : 'traced (step 1)',
      value: `${fmtNum(row.castOfMomentsPct, 1)}% of ${row.moments}; ${fmtNum(row.castOfEligiblePct, 1)}%; ${fmtNum(row.neverCastPct, 1)}% (${row.decisions} decisions, ${row.matches} matches)`,
      verdict: 'info',
    });
  }
  const guards: PunishData['guards'] = [];
  const gap = (arm: string, a: string, b: string, tiers: readonly number[]): Estimate =>
    pairedGap(
      tiers.flatMap((t) => by.get(`floor.${arm}.${a}.${t}`) ?? []),
      tiers.flatMap((t) => by.get(`floor.${arm}.${b}.${t}`) ?? []),
    );
  for (const arm of ['live', 'rules', 'home', 'counter', 'turrets']) {
    if (!by.has(`floor.${arm}.bait_switch.0`)) continue;
    if (by.has(`floor.${arm}.bait_wave.7`)) {
      const bw = gap(arm, 'bait_wave', 'plain_wave', [7]);
      guards.push({ id: 'bait_wave', arm, gap: bw });
      const wins = `bait ${rate(H[`floor.${arm}.bait_wave.7`])}, plain ${rate(H[`floor.${arm}.plain_wave.7`])}`;
      checks.push({ id: `floor.${arm}.bait_wave`, metric: `Guard (${arm}): bait_wave minus plain_wave vs tier VII, points`, target: 'no better than today (+0.8 / +2.4); the floor does not reach tier VII', value: `${pts(bw)} (${wins})`, verdict: 'info' });
    }
    if (by.has(`floor.${arm}.bait_wave.0`)) {
      const bw = gap(arm, 'bait_wave', 'plain_wave', [0, 1, 2]);
      guards.push({ id: 'bait_wave.low', arm, gap: bw });
      checks.push({ id: `floor.${arm}.bait_wave.low`, metric: `Guard (${arm}): bait_wave minus plain_wave vs tiers 0-II (L${o.floorLevel}), points`, target: 'the rules arm no better than the live arm', value: pts(bw), verdict: 'info' });
    }
    // The lead's decision 2: the guard is the switch against the floor bots minus the switch against live bots.
    if (arm !== 'live' && by.has('floor.live.bait_switch.0')) {
      const sw = pairedGap(
        [0, 1, 2].flatMap((t) => by.get(`floor.${arm}.bait_switch.${t}`) ?? []),
        [0, 1, 2].flatMap((t) => by.get(`floor.live.bait_switch.${t}`) ?? []),
      );
      guards.push({ id: 'bait_switch', arm, gap: sw });
      checks.push({ id: `floor.${arm}.bait_switch`, metric: `Guard (${arm}): bait_switch against the floor bots minus against live bots, tiers 0-II (L${o.floorLevel}), points`, target: '≤ +5', verdict: Number.isFinite(sw.value) ? (sw.value <= 5 ? 'pass' : 'fail') : 'info', value: pts(sw) });
    }
    const bs = gap(arm, 'bait_switch', 'cheap_spam', [0, 1, 2]);
    guards.push({ id: 'switch_minus_spam', arm, gap: bs });
    checks.push({ id: `floor.${arm}.switch_minus_spam`, metric: `Reported (${arm}): bait_switch minus cheap_spam vs tiers 0-II (L${o.floorLevel}), points`, target: "reported (the first guard; plain spam is SK9's row)", value: pts(bs), verdict: 'info' });
  }
  const stand: PunishData['stand'] = [];
  for (const [key, what] of [['stand', 'more than 6 troops in the band'], ['stand4', '4 or more troops in the band (variant)']] as const) {
    for (const t of [3, 5, 7]) {
      const rs = by.get(`${key}.${t}`);
      if (!rs) continue;
      const losses = standLosses(rs);
      stand.push({ tier: t, variant: key, rate: h2h(rs), losses });
      const cut = losses.without > 0 ? ((losses.withRule - losses.without) * 100) / losses.without : Number.NaN;
      checks.push({ id: `${key}.${t}`, metric: `Last Stand play (${what}), tier ${t}: the rule vs the same tier without it; troops lost to the enemy horn`, target: 'reported (the −40% target is dropped until a verb exists; the rule stays off)', value: `${rate(H[`${key}.${t}`])}; lost ${losses.withRule} vs ${losses.without} (${fmtNum(cut, 0)}%)`, verdict: 'info' });
    }
  }
  for (const t of [2, 4, 6]) if (H[`ab.interp.${t}`]) checks.push({ id: `ab.interp.${t}`, metric: `A/B: tier ${t} with the interpolated counter depth vs itself live`, target: 'reported (a lever if > 50% with the interval above 50)', value: rate(H[`ab.interp.${t}`]), verdict: 'info' });
  const pairs = Object.keys(H).filter((t) => t.startsWith('ab.pair.'));
  if (pairs.length > 0) checks.push({ id: 'ab.pairs', metric: 'A/B: adjacent pairs with the interpolation on both seats (higher tier)', target: '55-65% each after retune 4a', value: pairs.map((t) => `${t.slice(8)} ${fmtNum(H[t]?.rate.value ?? Number.NaN, 1)}%`).join(', '), verdict: 'info' });
  for (const s of AB_SWITCHES) if (H[`ab.switch.${s.tier}`]) checks.push({ id: `ab.switch.${s.tier}`, metric: `A/B: tier ${s.tier} live vs the same tier without ${s.what}`, target: 'reported (a lever if > 50% with the interval above 50)', value: rate(H[`ab.switch.${s.tier}`]), verdict: 'info' });
  if (H['step4a.8']) checks.push({ id: 'step4a.8', metric: 'Step 4a: tier VIII with one base turret vs tier VIII live', target: 'reported (the first A/B: 56.6% for the one-turret side)', value: rate(H['step4a.8']), verdict: 'info' });
  if (by.has('step4a.on.8v7') && by.has('step4a.live.8v7')) {
    const lift = pairedGap(by.get('step4a.on.8v7') ?? [], by.get('step4a.live.8v7') ?? []);
    checks.push({
      id: 'step4a.8v7',
      metric: 'Step 4a: 8v7 with step 4a minus 8v7 live, same seeds (points for tier VIII)',
      target: 'about +6.6 (the lead: 8v7 should rise by about what the second turret cost)',
      value: `${pts(lift)}; 8v7 ${rate(H['step4a.on.8v7'])} with step 4a, ${rate(H['step4a.live.8v7'])} live`,
      verdict: 'info',
    });
  }
  return rep.finish(checks, { trace, h2h: H, guards, stand, matches: run.results.length });
}

export function punishSections(r: Report<PunishData>): string[] {
  const d = r.data;
  const out: string[] = [];
  if (d.trace.length > 0) {
    out.push('## Step 1: the threatened-gate trace (first reason the Home power did not go out)', '');
    out.push(
      markdownTable(
        ['Cell', 'Decisions', ...TRACE_CAUSES, 'Moments cast', 'Cast of eligible', 'Never cast', 'Gold held / cost (gold)', 'ROI / bar (roiBar)'],
        d.trace.map((t) => [
          t.tag.slice(6),
          t.decisions,
          ...TRACE_CAUSES.map((c) => (t.decisions > 0 ? `${fmtNum(((t.causes[c] ?? 0) * 100) / t.decisions, 1)}%` : '-')),
          `${fmtNum(t.castOfMomentsPct, 1)}% of ${t.moments}`,
          `${fmtNum(t.castOfEligiblePct, 1)}%`,
          `${fmtNum(t.neverCastPct, 1)}%`,
          `${fmtNum(t.goldHeldAvg, 0)} / ${fmtNum(t.goldCostAvg, 0)}`,
          `${fmtNum(t.roiAvgBp, 0)} / ${fmtNum(t.barAvgBp, 0)}`,
        ]),
      ),
      '',
    );
  }
  out.push('## Every head-to-head cell (A\'s win rate from paired seeds)', '');
  out.push(markdownTable(['Cell', 'Matches', 'A wins [95% CI]', 'Bell', 'Median length'], Object.entries(d.h2h).map(([t, x]) => [t, x.matches, rate(x), `${fmtNum(x.bellPct, 0)}%`, `${fmtNum(x.medianSec, 0)} s`])), '');
  out.push(`${d.matches} matches.`);
  return out;
}
