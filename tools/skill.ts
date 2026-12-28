/**
 * Item 58's skill board (`docs/design-history/item58-strategic-depth.md` 3.1 change 0 and section 4): seventeen rows
 * that make "a better player wins more with the same cards" a number every change must move the right way.
 *
 *   npx tsx tools/sim-cli.ts skill --mode smoke|full [--rows SK1,SK3] [--patch f.json] [--signatures n]
 *
 * Every scripted pairing plays both seats on the same seed (A on side 0, then on side 1), at L7 unless the row says
 * otherwise, in Short War (full mode adds Standard War for SK3, SK5, SK8 and SK10). A head-to-head row reports the
 * paired estimate: one score per seed (the mean of its two matches), so the seed's own variance cancels (section 4,
 * "Sample sizes"). The AI mirrors play each seed twice with the two bots' random streams swapped (F1d).
 *
 * Row kinds (section 4): `gate` rows fail the run when they miss their target (full mode; smoke only stops a clear
 * failure: a 0% or 100% cell where the target lies between, or a point estimate more than 15 points off); `trigger`
 * rows (SK4b, SK6b) print their verdict and never fail the run; `report` rows print their value (their target applies
 * at a later phase or to a change not built yet); `stub` rows wait for a change or a tool that does not exist yet.
 *
 * The board's scripts are the steady family in `tools/proxies.ts` (`SKILL_PROXIES`). The design pass's own scratch
 * scripts and timeline reducer (its `depth58/` notes) are not in the repository: everything here is rebuilt from the
 * design's text, and `docs/reports/cloud-depth-board.md` lists where a choice had to be made.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { CompiledContent, FormatId, Side } from '../src/contracts';
import { asContent, content as gameContent } from '../src/content';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob, type SeatSpec } from './lib/jobs';
import type { MatchSummary } from './lib/metrics';
import { baselinePlan, type Plan } from './lib/plans';
import { runJobs } from './lib/runner';
import { mean, median, pairedDelta, proportion, quantile, type Estimate } from './lib/stats';
import { STRATEGIES, type ProxyId } from './proxies';
import { eloPoints, fitEdge, refitAnchors, type EdgeObs } from './rating';
import { crashCheck, fmtNum, markdownTable, REPORTS_DIR, startReport, type Check, type Report, type Verdict } from './report';

export type SkillMode = 'smoke' | 'full';

/** The seventeen rows, in the design's order. */
export const FLOOR_MODES = ['phase-in', 'whole', 'live'] as const;
export type FloorMode = (typeof FLOOR_MODES)[number];

/** The floor rules of an arena under a floor mode (the lead's decision 1: Home defence from match 3, the counter floor from Arena 2). */
export function floorRules(mode: FloorMode, arena: 1 | 2): string[] {
  if (mode === 'live') return [];
  if (mode === 'whole') return ['floor'];
  return arena === 2 ? ['floor-home', 'floor-counter'] : ['floor-home'];
}

export const SKILL_ROWS = ['SK1', 'SK2', 'SK3', 'SK4', 'SK4b', 'SK5', 'SK6', 'SK6b', 'SK7', 'SK8', 'SK9', 'SK9b', 'SK10', 'SK11', 'SK12', 'SK13', 'SK14'] as const;
export type SkillRow = (typeof SKILL_ROWS)[number];

export interface SkillOptions {
  mode: SkillMode;
  /** Rows to run (null: all). Derived rows pull in what they need (SK11 needs SK7 and SK10; SK6, SK6b, SK14 share SK5's mirror). */
  rows: SkillRow[] | null;
  /** Matches per guard row (bands of 10 points or wider): 200 full (section 4). */
  guardMatches: number;
  /** Matches per row that must detect 3-5 points (SK3, SK7, SK8, SK10, SK13): 800 full. */
  detectMatches: number;
  /** Matches per pair of SK2's round robin. */
  robinMatches: number;
  /** Formats of the rows that run in more than Short War (SK3, SK5, SK8, SK10). */
  formats: FormatId[];
  level: number;
  /** The level the floor rows play at (SK9, SK9b: Arena 1's bot level). */
  floorLevel: number;
  /** Arena 2's bot level (SK9's Arena 2 row). */
  floorLevel2: number;
  /**
   * The floor the floor rows' bots play (the lead's decision 1): `phase-in` (Home defence in Arena 1, Home defence and
   * the counter floor from Arena 2, the default), `whole` (the whole floor, turrets included, in both) or `live`.
   */
  floor: FloorMode;
  /** AI rule switches every bot seat plays with (`src/ai` experiments, item 58 change 3; none: the live AI). */
  botRules: string[];
  /** SK3's levers to run (null: every built one). */
  levers?: string[] | null;
  /**
   * SK7's tiers (depth-b, step 4a): the adjacent pairs among these play (sorted; null or absent: 0-X, with VII vs V and
   * X vs VII). A subset skips the two long pairs unless both of their tiers are in it.
   */
  sk7Tiers?: number[] | null;
  seed: number;
  workers: number;
  /** Item 12's tree is on (the content carries the turret paths): the paths-only levers play. Set by `runSkill`. */
  paths?: boolean;
  onProgress?: (done: number, total: number) => void;
}

export function skillDefaults(mode: SkillMode): Omit<SkillOptions, 'workers' | 'onProgress'> {
  return {
    mode,
    rows: null,
    guardMatches: mode === 'full' ? 200 : 40,
    detectMatches: mode === 'full' ? 800 : 40,
    robinMatches: mode === 'full' ? 40 : 4,
    formats: mode === 'full' ? ['short', 'standard'] : ['short'],
    level: 7,
    floorLevel: 1,
    floorLevel2: 2,
    floor: 'phase-in',
    botRules: [],
    seed: 58_001,
  };
}

/** SK7's tiers, sorted and deduplicated (default 0-X). */
export function sk7TierList(list?: readonly number[] | null): number[] {
  if (!list || list.length === 0) return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  for (const t of list) if (!Number.isInteger(t) || t < 0 || t > 10) throw new Error(`SK7 tier ${t} is not a whole tier 0-10`);
  return [...new Set(list)].sort((a, b) => a - b);
}

/** SK2's round robin: the reference, its two halves, the plain script and one knob variant per lever (systems 3.4). */
export const ROBIN: readonly ProxyId[] = [
  'steady_ctrbank',
  'steady_counter',
  'steady_wave',
  'steady',
  'steady_no_research',
  'steady_no_turret',
  'steady_two_turrets',
  'steady_eco',
  'steady_late_evolve',
  'steady_no_power',
];

/** SK3's levers: the proxy that adds the habit to the reference, its change, and whether the design gates it. */
export const LEVERS: readonly { id: string; proxy: ProxyId | null; change: string; built: boolean; note: string; ref?: ProxyId; pathsOnly?: boolean }[] = [
  { id: 'age_window', proxy: 'ctrbank_age_window', change: '1', built: false, note: "change 1's age-window lever (≥ +5 with change 1 on)" },
  { id: 'horn_aware', proxy: null, change: '2', built: false, note:
      "excluded until a verb exists (the lead's decisions 3 and 6): `ctrbank_horn_aware` holds at the 800 lu flag, the farthest the sim allows, which on the 2,000 lu lane pulls the army past mid-lane, 750 lu behind the band's edge; it returns with item 28's lead or change 2's band-edge rule" },
  { id: 'siege_aware', proxy: 'ctrbank_siege_aware', change: '2', built: false, note: 'reported; the Siege advice and the Charge glow ship only at ≥ +5' },
  { id: 'cheapest_answer', proxy: 'ctrbank_cheap_answer', change: '4', built: false, note: "change 4's lever (≥ +5)" },
  { id: 'fall_back', proxy: 'ctrbank_fall_back', change: '7', built: false, note: "change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); the script counts its own turrets before it falls back" },
  // ECON-MEASURE: the steady scripts never rank a turret (their picks hold no Arsenal), so on item 12's tree the plain
  // row plays unranked turrets; this twin pair ranks its turret to III (Tar Shot) on both sides, the same habit apart.
  { id: 'fall_back_ranked', proxy: 'ranked_fall_back', ref: 'ctrbank_ranked', pathsOnly: true, change: '7', built: false, note: "change 7 with ranked turrets: both scripts take their turret to rank III (Tar Shot) on item 12's tree (`--upgrades 1` only)" },
  { id: 'power_read', proxy: null, change: '8', built: false, note: 'needs change 8 (caught committed) and drop 1 states' },
  { id: 'muster_punish', proxy: null, change: '9', built: false, note: 'needs change 9 (the Legendary musters)' },
  { id: 'single_value', proxy: null, change: '11', built: false, note: 'needs change 11 (Single out)' },
  { id: 'lead', proxy: null, change: 'item 28', built: false, note: "needs item 28's Lead (prototype on lead-proto)" },
  { id: 'cache_aware', proxy: null, change: '13', built: false, note: 'needs change 13 (the Supply Cache, conditional)' },
];

/** Section 4's targets, as numbers. */
export const SKILL_TARGETS = {
  sk1: { ctrbank: 85, wave: 70, counter: 70 },
  sk2: { bestMax: 85, spreadMin: 50 },
  sk3: { min: 3, max: 12, ceiling: 15 },
  sk4: 70,
  sk4b: 40,
  /** Change 7 (a gate on item 12): `fall_back` scores ≥ 50% against the reference with item 12's tree on. */
  change7: 50,
  sk5: { winnerFirst: 70, gapMedian: [5, 15] as const, gapP90: 30, firstWins: [55, 65] as const },
  sk6: { changes: 2, trailed: [10, 30] as const },
  sk6b: { share: 15, timeLeftSec: 90 },
  sk7: { pair: [55, 65] as const, sevenFive: 65, tenSeven: 60, fiveTen: 300, arena: 150 },
  sk8: { seven: 45, ten: 30 },
  /** The lead's decision 1: Arena 1 relative (spam ≥ 5 points under the new player), Arena 2 absolute (≤ 40% vs 0 and II). */
  sk9: { relative: 5, arena2: 40 },
  sk9b: [60, 70] as const,
  sk10: { one: [66, 74] as const, two: 85 },
  sk11: 1.8,
  sk12: { card: 3, ball: 45 },
  /** Two-sided since the lead's decision 5: |fast − slow| ≤ 10 points. */
  sk13: 10,
  sk14: { mirror: 75 },
} as const;

/** The lead definitions of the timeline rows (the design's scratch reducer is not in the repository; data here). */
export const TIMELINE_RULES = {
  /** An army lead changes hands only when the other side's army is worth ≥ 1.25× the leader's and ≥ 100 gold more ... */
  leadRatioX100: 125,
  leadMinGold: 100,
  /** ... for 5 s in a row. */
  leadHoldSec: 5,
  /** "Trailed by ≥ 20 base points at some time"; "the first 25-point base lead". */
  trailBp: 2000,
  leadBp: 2500,
} as const;

// ---------------------------------------------------------------------------------------------
// Jobs.

const proxy = (p: ProxyId): SeatSpec => ({ kind: 'proxy', proxy: p });

interface CellSpec {
  tag: string;
  a: SeatSpec;
  b: SeatSpec;
  /** Plans for A and B (default: each proxy's own plan, the A2.14 baseline for bots). */
  matches: number;
  format: FormatId;
  level: number;
  levels?: [number, number];
  timeline?: boolean;
  /** An AI mirror: the second game swaps the bots' random streams (F1d) instead of the seats. */
  mirror?: boolean;
}

function botSeat(tier: number, rules: readonly string[], seedSide?: Side): SeatSpec {
  return { kind: 'bot', generalId: BALANCED_GENERAL, tier, ...(rules.length > 0 ? { rules: [...rules] } : {}), ...(seedSide !== undefined ? { seedSide } : {}) };
}

function planOf(content: CompiledContent, s: SeatSpec): Plan {
  return s.kind === 'proxy' ? STRATEGIES[s.proxy].plan(content) : baselinePlan(content);
}

/** The cells a set of rows needs (deduplicated by tag). */
export function skillCells(o: SkillOptions): CellSpec[] {
  const want = new Set<SkillRow>(o.rows ?? SKILL_ROWS);
  if (want.has('SK11')) {
    want.add('SK7');
    want.add('SK10');
  }
  if (want.has('SK6') || want.has('SK6b') || want.has('SK14')) want.add('SK5');
  const cells = new Map<string, CellSpec>();
  const add = (c: CellSpec): void => {
    if (!cells.has(c.tag)) cells.set(c.tag, c);
  };
  const L = o.level;
  const g = o.guardMatches;
  const d = o.detectMatches;
  const bot = (t: number): SeatSpec => botSeat(t, o.botRules);
  if (want.has('SK1') || want.has('SK5')) {
    for (const p of ['steady_ctrbank', 'steady_wave', 'steady_counter'] as const) add({ tag: `sk1.${p}`, a: proxy(p), b: proxy('steady'), matches: g, format: 'short', level: L });
  }
  if (want.has('SK2')) {
    for (let i = 0; i < ROBIN.length; i += 1) {
      for (let j = i + 1; j < ROBIN.length; j += 1) add({ tag: `sk2.${ROBIN[i]}.${ROBIN[j]}`, a: proxy(ROBIN[i] as ProxyId), b: proxy(ROBIN[j] as ProxyId), matches: o.robinMatches, format: 'short', level: L });
    }
  }
  if (want.has('SK3')) {
    for (const lv of LEVERS) {
      if (!lv.proxy || (o.levers && !o.levers.includes(lv.id)) || (lv.pathsOnly === true && !o.paths)) continue;
      for (const f of o.formats) add({ tag: `sk3.${lv.id}.${f}`, a: proxy(lv.proxy), b: proxy(lv.ref ?? 'steady_ctrbank'), matches: d, format: f, level: L });
    }
  }
  if (want.has('SK4')) add({ tag: 'sk4', a: proxy('steady_ctrbank'), b: proxy('greedy_open'), matches: g, format: 'short', level: L });
  if (want.has('SK4b')) add({ tag: 'sk4b', a: proxy('steady'), b: proxy('greedy_open'), matches: g, format: 'short', level: L });
  if (want.has('SK5')) {
    for (const f of o.formats) add({ tag: `mirror7.${f}`, a: bot(7), b: bot(7), matches: g, format: f, level: L, timeline: true, mirror: true });
  }
  if (want.has('SK7')) {
    const tiers = sk7TierList(o.sk7Tiers);
    for (let i = 0; i + 1 < tiers.length; i += 1) {
      const lo = tiers[i] as number;
      const hi = tiers[i + 1] as number;
      add({ tag: `sk7.${hi}v${lo}`, a: bot(hi), b: bot(lo), matches: d, format: 'short', level: L });
    }
    if (tiers.includes(5) && tiers.includes(7)) add({ tag: 'sk7.7v5', a: bot(7), b: bot(5), matches: d, format: 'short', level: L });
    if (tiers.includes(7) && tiers.includes(10)) add({ tag: 'sk7.10v7', a: bot(10), b: bot(7), matches: d, format: 'short', level: L });
  }
  if (want.has('SK8')) {
    for (const f of o.formats) {
      add({ tag: `sk8.7.${f}`, a: proxy('steady_ctrbank'), b: bot(7), matches: d, format: f, level: L });
      add({ tag: `sk8.10.${f}`, a: proxy('steady_ctrbank'), b: bot(10), matches: d, format: f, level: L });
    }
  }
  // The floor rows' bots add the arena's floor rules to `botRules`.
  // With `depth-b`, Arena 1's bots also play Arena 1's step 4a (`depth-b-a1`), as the game's `depthBRules` gives them.
  const a1 = (arena: 1 | 2): string[] => (arena === 1 && o.floor === 'phase-in' && o.botRules.includes('depth-b') && !o.botRules.includes('depth-b-a1') ? ['depth-b-a1'] : []);
  const floorBot = (t: number, arena: 1 | 2): SeatSpec => botSeat(t, [...new Set([...o.botRules, ...floorRules(o.floor, arena), ...a1(arena)])]);
  if (want.has('SK9') || want.has('SK9b')) {
    // Arena 1: the new player and cheap spam against the same tiers (SK9's Arena 1 row is relative to SK9b).
    for (const t of [0, 1, 2]) add({ tag: `sk9b.${t}`, a: proxy('new_player'), b: floorBot(t, 1), matches: g, format: 'short', level: o.floorLevel });
  }
  if (want.has('SK9')) {
    for (const t of [0, 2]) add({ tag: `sk9.a1.${t}`, a: proxy('cheap_spam'), b: floorBot(t, 1), matches: g, format: 'short', level: o.floorLevel });
    for (const t of [0, 2]) add({ tag: `sk9.a2.${t}`, a: proxy('cheap_spam'), b: floorBot(t, 2), matches: g, format: 'short', level: o.floorLevel2 });
  }
  if (want.has('SK10')) {
    // The tier V mirror with one side +k levels (the rating tool's level edge); full mode pools L3, L5 and L8.
    const cellsK: [number, number][] = o.mode === 'full' ? [[5, 1], [5, 2], [3, 1], [8, 1]] : [[5, 1], [5, 2]];
    for (const f of o.formats) {
      for (const [lv, k] of cellsK) add({ tag: `sk10.L${lv}.${k}.${f}`, a: bot(5), b: bot(5), matches: d, format: f, level: lv, levels: [lv + k, lv] });
    }
  }
  if (want.has('SK12')) {
    for (const p of ['longrange_ball', 'shield_ball'] as const) add({ tag: `sk12.${p}`, a: proxy(p), b: bot(7), matches: g, format: 'short', level: L });
  }
  if (want.has('SK13')) add({ tag: 'sk13', a: proxy('ctrbank_hyst_slow'), b: proxy('ctrbank_hyst'), matches: d, format: 'short', level: L });
  return [...cells.values()];
}

/** Two jobs per seed: A on side 0, then A on side 1 (an AI mirror swaps the bots' streams instead). Subject: A's side. */
export function skillJobs(content: CompiledContent, o: SkillOptions): MatchJob[] {
  const jobs: MatchJob[] = [];
  for (const c of skillCells(o)) {
    const seeds = Math.ceil(c.matches / 2);
    const pa = planOf(content, c.a);
    const pb = planOf(content, c.b);
    for (let i = 0; i < seeds; i += 1) {
      const seed = o.seed + i;
      const extra = { ...(c.timeline ? { timeline: true } : {}) };
      if (c.mirror && c.a.kind === 'bot' && c.b.kind === 'bot') {
        jobs.push({ id: jobs.length, tag: c.tag, seed, format: c.format, level: c.level, plans: [pa, pb], seats: [c.a, c.b], subject: 0, ...extra });
        const swap = (s: SeatSpec, side: Side): SeatSpec => (s.kind === 'bot' ? { ...s, seedSide: side } : s);
        jobs.push({ id: jobs.length, tag: c.tag, seed, format: c.format, level: c.level, plans: [pa, pb], seats: [swap(c.a, 1), swap(c.b, 0)], subject: 0, ...extra });
        continue;
      }
      const lv = c.levels;
      jobs.push({ id: jobs.length, tag: c.tag, seed, format: c.format, level: c.level, ...(lv ? { levels: lv } : {}), plans: [pa, pb], seats: [c.a, c.b], subject: 0, ...extra });
      jobs.push({ id: jobs.length, tag: c.tag, seed, format: c.format, level: c.level, ...(lv ? { levels: [lv[1], lv[0]] as [number, number] } : {}), plans: [pb, pa], seats: [c.b, c.a], subject: 1, ...extra });
    }
  }
  return jobs;
}

// ---------------------------------------------------------------------------------------------
// Reducers.

/** A head-to-head result: A's win rate from paired seeds (rate = 50 + the paired delta), Bells and length. */
export interface H2H {
  rate: Estimate;
  matches: number;
  bellPct: number;
  medianSec: number;
}

const score = (m: MatchSummary, side: Side): number => (m.winner === null ? 0.5 : m.winner === side ? 1 : 0);

export function h2h(rs: readonly JobResult[]): H2H {
  const bySeed = new Map<number, number[]>();
  for (const r of rs) {
    const list = bySeed.get(r.summary.seed) ?? [];
    list.push(score(r.summary, (r.subject ?? 0) as Side));
    bySeed.set(r.summary.seed, list);
  }
  const pairs = [...bySeed.values()].map((xs) => mean(xs));
  const d = pairedDelta(pairs);
  // The pair-level interval is a normal approximation: it collapses to a point when every pair scores
  // the same (a 10-0 sweep reads [100, 100]) and can leave 0-100. Widen it to at least the Wilson
  // interval over single games (draws as half), so a small sample never looks certain.
  const w = proportion(Math.round(rs.reduce((t, r) => t + score(r.summary, (r.subject ?? 0) as Side), 0)), rs.length);
  return {
    rate: { value: 50 + d.value, lo: Math.max(0, Math.min(50 + d.lo, w.lo)), hi: Math.min(100, Math.max(50 + d.hi, w.hi)), n: rs.length },
    matches: rs.length,
    bellPct: rs.length ? (rs.filter((r) => r.summary.finalBell).length * 100) / rs.length : Number.NaN,
    medianSec: median(rs.map((r) => r.summary.ticks / 20)),
  };
}

/** First evolve (the `ascendStart` tick) of a side, or +∞ when it never evolved. */
const firstEvolve = (m: MatchSummary, side: Side): number => m.sides[side].evolveTicks[0] ?? Number.POSITIVE_INFINITY;

/** The difference of two rates in percent (a − b, points) with a 95% normal interval; the samples count as independent. */
export function proportionGap(a: Estimate, b: Estimate): Estimate {
  const value = a.value - b.value;
  if (a.n <= 0 || b.n <= 0) return { value: Number.NaN, lo: Number.NaN, hi: Number.NaN, n: 0 };
  const se = Math.sqrt((a.value * (100 - a.value)) / a.n + (b.value * (100 - b.value)) / b.n);
  return { value, lo: value - 1.96 * se, hi: value + 1.96 * se, n: a.n + b.n };
}

/** SK5's decisive-pair row: of the decided matches, the share where the winner pressed Evolve first (ties count against). */
export function winnerEvolvedFirst(rs: readonly JobResult[]): Estimate {
  let yes = 0;
  let n = 0;
  for (const r of rs) {
    const w = r.summary.winner;
    if (w === null) continue;
    n += 1;
    if (firstEvolve(r.summary, w) < firstEvolve(r.summary, (1 - w) as Side)) yes += 1;
  }
  return proportion(yes, n);
}

export interface MirrorStats {
  matches: number;
  gapMedianSec: number;
  gapP90Sec: number;
  firstWins: Estimate;
  leadChangesMedian: number;
  trailed: Estimate;
  /** SK6b: the loser's base damage share landed before Overdrive (median), and the time left at the first 25-point lead. */
  earlyShareMedianPct: number;
  timeLeftMedianSec: number;
  /** SK14 (partial): the side with the longer army lead wins; the side with more enemy card value killed wins. */
  leadTimeWins: Estimate;
  tradeWins: Estimate;
  /** Change 1's guards: the first evolve's median (both sides; 60-75 s) and the army leader at 3:00 wins (≤ 80%). */
  firstEvolveMedianSec: number;
  leaderAt3Wins: Estimate;
  bellPct: number;
  medianSec: number;
}

/** The army lead holder per second (0, 1, or −1 before anyone leads), with the dead band and hold of TIMELINE_RULES. */
export function leadHolders(tl: readonly number[]): number[] {
  const R = TIMELINE_RULES;
  const out: number[] = [];
  let holder = -1;
  let pending = -1;
  let since = 0;
  for (let i = 0; i + 3 < tl.length; i += 4) {
    const a0 = tl[i + 2] as number;
    const a1 = tl[i + 3] as number;
    const leads = (x: number, y: number): boolean => x * 100 >= y * R.leadRatioX100 && x - y >= R.leadMinGold;
    const challenger = leads(a0, a1) ? 0 : leads(a1, a0) ? 1 : -1;
    if (challenger >= 0 && challenger !== holder) {
      if (challenger === pending) since += 1;
      else {
        pending = challenger;
        since = 1;
      }
      if (since >= R.leadHoldSec) {
        holder = challenger;
        pending = -1;
        since = 0;
      }
    } else {
      pending = -1;
      since = 0;
    }
    out.push(holder);
  }
  return out;
}

export function mirrorStats(rs: readonly JobResult[], content: CompiledContent): MirrorStats {
  const R = TIMELINE_RULES;
  const gaps: number[] = [];
  let firstWin = 0;
  let firstN = 0;
  const changes: number[] = [];
  let trailed = 0;
  let decided = 0;
  const early: number[] = [];
  const left: number[] = [];
  let leadWin = 0;
  let leadN = 0;
  let tradeWin = 0;
  let tradeN = 0;
  const firsts: number[] = [];
  let at3Win = 0;
  let at3N = 0;
  for (const r of rs) {
    const m = r.summary;
    const e0 = firstEvolve(m, 0);
    const e1 = firstEvolve(m, 1);
    for (const e of [e0, e1]) if (Number.isFinite(e)) firsts.push(e / 20);
    if (Number.isFinite(e0) && Number.isFinite(e1)) gaps.push(Math.abs(e0 - e1) / 20);
    if (m.winner !== null && e0 !== e1) {
      firstN += 1;
      if ((e0 < e1 ? 0 : 1) === m.winner) firstWin += 1;
    }
    const tl = m.timeline ?? [];
    const holders = leadHolders(tl);
    let ch = 0;
    for (let i = 1; i < holders.length; i += 1) if (holders[i] !== holders[i - 1] && (holders[i - 1] as number) >= 0) ch += 1;
    changes.push(ch);
    if (m.winner === null) continue;
    decided += 1;
    const w = m.winner;
    const l = (1 - w) as Side;
    let trail = false;
    let firstLead = -1;
    for (let i = 0, s = 0; i + 3 < tl.length; i += 4, s += 1) {
      const bw = tl[i + w] as number;
      const bl = tl[i + l] as number;
      if (bl - bw >= R.trailBp) trail = true;
      if (firstLead < 0 && Math.abs(bw - bl) >= R.leadBp) firstLead = s;
    }
    if (trail) trailed += 1;
    left.push(firstLead < 0 ? 0 : Math.max(0, m.ticks / 20 - firstLead));
    const od = content.formats[m.format]?.overdriveMs ?? null;
    const lost = 10_000 - m.baseHpBp[l];
    if (od !== null && lost > 0) {
      const s = Math.trunc(od / 1000);
      const at = s * 4 + l < tl.length ? (tl[s * 4 + l] as number) : m.baseHpBp[l];
      early.push(((10_000 - at) * 100) / lost);
    }
    const leadSec: [number, number] = [0, 0];
    for (const h of holders) if (h >= 0) leadSec[h as Side] += 1;
    if (leadSec[0] !== leadSec[1]) {
      leadN += 1;
      if ((leadSec[0] > leadSec[1] ? 0 : 1) === w) leadWin += 1;
    }
    const i3 = 180 * 4;
    if (i3 + 3 < tl.length && tl[i3 + 2] !== tl[i3 + 3]) {
      at3N += 1;
      if (((tl[i3 + 2] as number) > (tl[i3 + 3] as number) ? 0 : 1) === w) at3Win += 1;
    }
    const kv: [number, number] = [m.sides[0].power?.killValue ?? 0, m.sides[1].power?.killValue ?? 0];
    if (kv[0] !== kv[1]) {
      tradeN += 1;
      if ((kv[0] > kv[1] ? 0 : 1) === w) tradeWin += 1;
    }
  }
  return {
    matches: rs.length,
    gapMedianSec: median(gaps),
    gapP90Sec: quantile(gaps, 0.9),
    firstWins: proportion(firstWin, firstN),
    leadChangesMedian: median(changes),
    trailed: proportion(trailed, decided),
    earlyShareMedianPct: median(early),
    timeLeftMedianSec: median(left),
    leadTimeWins: proportion(leadWin, leadN),
    tradeWins: proportion(tradeWin, tradeN),
    firstEvolveMedianSec: median(firsts),
    leaderAt3Wins: proportion(at3Win, at3N),
    bellPct: rs.length ? (rs.filter((r) => r.summary.finalBell).length * 100) / rs.length : Number.NaN,
    medianSec: median(rs.map((r) => r.summary.ticks / 20)),
  };
}

// ---------------------------------------------------------------------------------------------
// Verdicts.

export type RowKind = 'gate' | 'trigger' | 'report' | 'stub';

/** A target band in points or units: `min` and/or `max` (inclusive). */
export interface Band {
  min?: number;
  max?: number;
}

const inBand = (v: number, b: Band): boolean => Number.isFinite(v) && (b.min === undefined || v >= b.min) && (b.max === undefined || v <= b.max);
const offBy = (v: number, b: Band): number => (b.min !== undefined && v < b.min ? b.min - v : b.max !== undefined && v > b.max ? v - b.max : 0);

/**
 * A row's verdict. Full mode judges the band (and, for a lever, an interval excluding 0). Smoke only stops a clear
 * failure of a percentage row: 0% or 100% where the band lies between, or more than 15 points off; otherwise `info`.
 */
export function judge(mode: SkillMode, kind: RowKind, value: number, band: Band, o: { percent?: boolean } = {}): Verdict {
  if (kind === 'stub') return 'skipped';
  if (kind === 'report' || !Number.isFinite(value)) return 'info';
  let pass: boolean;
  if (mode === 'smoke') {
    if (!o.percent) return 'info';
    const extreme = (value <= 0 && (band.min ?? 0) > 0) || (value >= 100 && (band.max ?? 100) < 100);
    pass = !(extreme || offBy(value, band) > 15);
    if (pass) return 'info';
  } else pass = inBand(value, band);
  if (kind === 'trigger') return 'info';
  return pass ? 'pass' : 'fail';
}

const pct = (e: Estimate): string => (Number.isFinite(e.value) ? `${fmtNum(e.value, 1)}% [${fmtNum(e.lo, 1)}, ${fmtNum(e.hi, 1)}] (n ${e.n})` : '-');
const band = (b: Band, unit = '%'): string => (b.min !== undefined && b.max !== undefined ? `${b.min}-${b.max}${unit}` : b.min !== undefined ? `≥ ${b.min}${unit}` : `≤ ${b.max}${unit}`);

/** One printed row: the design's row id, what it measures, today's value, the target and the verdict. */
export interface BoardRow {
  row: SkillRow;
  kind: RowKind;
  metric: string;
  value: string;
  target: string;
  verdict: Verdict;
  note?: string;
}

// ---------------------------------------------------------------------------------------------
// The run.

export interface SkillData {
  bots: { source: string; reason: string | null };
  board: BoardRow[];
  h2h: Record<string, H2H>;
  levers: { id: string; change: string; format: FormatId; points: Estimate; bellPct: number }[];
  robin: { policy: ProxyId; mean: Estimate }[];
  mirrors: Record<string, MirrorStats>;
  pairs: { tag: string; rate: Estimate; points: number }[];
  anchors: number[] | null;
  edge: { value: number; lo: number; hi: number } | null;
  matches: number;
}

export async function runSkill(opts: SkillOptions, content: CompiledContent = gameContent): Promise<Report<SkillData>> {
  const o: SkillOptions = { ...opts, paths: opts.paths ?? content.turretPaths !== undefined };
  const rep = startReport<SkillData>('skill', 'Ageborn skill board (item 58, change 0): does a better player win more with the same cards?', {
    mode: o.mode,
    rows: o.rows ?? 'all',
    guardMatches: o.guardMatches,
    detectMatches: o.detectMatches,
    robinMatches: o.robinMatches,
    formats: o.formats,
    level: o.level,
    floorLevel: o.floorLevel,
    floorLevel2: o.floorLevel2,
    floor: o.floor,
    botRules: o.botRules,
    seed: o.seed,
    workers: o.workers,
    contentHash: content.hash,
  });
  const jobs = skillJobs(content, o);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const byTag = new Map<string, JobResult[]>();
  for (const r of playedResults(run.results)) {
    const list = byTag.get(r.tag) ?? [];
    list.push(r);
    byTag.set(r.tag, list);
  }
  const tags = (prefix: string): string[] => [...byTag.keys()].filter((t) => t === prefix || t.startsWith(`${prefix}.`));
  const H: Record<string, H2H> = {};
  for (const [t, rs] of byTag) if (!t.startsWith('mirror')) H[t] = h2h(rs);
  const want = new Set<SkillRow>(o.rows ?? SKILL_ROWS);
  const board: BoardRow[] = [];
  const T = SKILL_TARGETS;
  const M = o.mode;
  const row = (r: Omit<BoardRow, 'verdict'> & { verdict?: Verdict }): void => {
    board.push({ verdict: 'info', ...r });
  };
  const h = (t: string): H2H | undefined => H[t];

  // SK1
  if (want.has('SK1')) {
    const parts: [ProxyId, number, string][] = [
      ['steady_ctrbank', T.sk1.ctrbank, 'two-rule script'],
      ['steady_wave', T.sk1.wave, 'bank only'],
      ['steady_counter', T.sk1.counter, 'counter only'],
    ];
    const vals = parts.map(([p]) => h(`sk1.${p}`));
    const verdicts = parts.map(([, min], i) => judge(M, 'gate', vals[i]?.rate.value ?? Number.NaN, { min }, { percent: true }));
    row({
      row: 'SK1',
      kind: 'gate',
      metric: 'Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats)',
      value: parts.map(([, , name], i) => `${name} ${pct(vals[i]?.rate ?? proportion(0, 0))}`).join('; '),
      target: `≥ ${T.sk1.ctrbank} / ${T.sk1.wave} / ${T.sk1.counter}%`,
      verdict: worst(verdicts),
    });
  }

  // SK2
  const robin: SkillData['robin'] = [];
  if (want.has('SK2')) {
    for (const p of ROBIN) {
      const scores: number[] = [];
      for (const q of ROBIN) {
        if (p === q) continue;
        const ab = byTag.get(`sk2.${p}.${q}`);
        const ba = byTag.get(`sk2.${q}.${p}`);
        for (const r of ab ?? []) scores.push(score(r.summary, (r.subject ?? 0) as Side));
        for (const r of ba ?? []) scores.push(1 - score(r.summary, (r.subject ?? 0) as Side));
      }
      robin.push({ policy: p, mean: proportion(scores.reduce((a, x) => a + x, 0), scores.length) });
    }
    robin.sort((a, b) => b.mean.value - a.mean.value);
    const best = robin[0];
    const worstP = robin[robin.length - 1];
    const spread = best && worstP ? best.mean.value - worstP.mean.value : Number.NaN;
    const v1 = judge(M, 'gate', best?.mean.value ?? Number.NaN, { max: T.sk2.bestMax }, { percent: true });
    const v2 = M === 'full' ? (spread >= T.sk2.spreadMin ? 'pass' : 'fail') : 'info';
    row({
      row: 'SK2',
      kind: 'gate',
      metric: `No single line: the best policy's round-robin mean over ${ROBIN.length - 1} others; best minus worst`,
      value: best && worstP ? `${best.policy} ${pct(best.mean)}; spread ${fmtNum(spread, 1)} points (worst ${worstP.policy})` : '-',
      target: `≤ ${T.sk2.bestMax}% while best − worst ≥ ${T.sk2.spreadMin} points`,
      verdict: worst([v1, v2 as Verdict]),
    });
  }

  // SK3
  const levers: SkillData['levers'] = [];
  if (want.has('SK3')) {
    for (const lv of LEVERS) {
      if (o.levers && !o.levers.includes(lv.id)) continue;
      if (lv.pathsOnly === true && !o.paths) continue;
      if (!lv.proxy) {
        row({ row: 'SK3', kind: 'stub', metric: `Lever ${lv.id} (change ${lv.change}) with against without`, value: '-', target: `+${T.sk3.min} to +${T.sk3.max} points`, verdict: 'skipped', note: lv.note });
        continue;
      }
      for (const f of o.formats) {
        const x = h(`sk3.${lv.id}.${f}`);
        if (!x) continue;
        const pts: Estimate = { value: x.rate.value - 50, lo: x.rate.lo - 50, hi: x.rate.hi - 50, n: x.matches };
        levers.push({ id: lv.id, change: lv.change, format: f, points: pts, bellPct: x.bellPct });
        const would = M === 'full' ? (pts.value >= T.sk3.min && pts.value <= T.sk3.max && pts.lo > 0 ? 'would pass' : 'would fail') : 'smoke';
        row({
          row: 'SK3',
          kind: 'report',
          metric: `Lever ${lv.id} (change ${lv.change}, ${f}): the reference with the habit vs without, paired seeds (a phase C target)`,
          value: `${fmtNum(pts.value, 1)} points [${fmtNum(pts.lo, 1)}, ${fmtNum(pts.hi, 1)}] (n ${x.matches}; Bell ${fmtNum(x.bellPct, 0)}%)`,
          target: `+${T.sk3.min} to +${T.sk3.max} points, interval excludes 0, none above +${T.sk3.ceiling}`,
          note: `${lv.note}; ${would} (judged when the change is built)`,
        });
        // Change 7's own gate (design 3.2): on item 12's tree the fall-back script scores at least 50% against its reference.
        if (lv.change === '7' && o.paths) {
          row({
            row: 'SK3',
            kind: 'report',
            metric: `Change 7's gate (${lv.id}, ${f}): the fall-back script vs its reference with item 12's tree on, paired seeds`,
            value: `${pct(x.rate)} (n ${x.matches})`,
            target: `≥ ${T.change7}%`,
            note: M === 'full' ? (x.rate.value >= T.change7 ? 'would pass' : 'would fail') : 'smoke',
          });
        }
      }
    }
  }

  // SK4, SK4b
  if (want.has('SK4')) {
    const x = h('sk4');
    row({ row: 'SK4', kind: 'gate', metric: 'Greed is punishable by banking: the two-rule script vs greedy_open', value: x ? pct(x.rate) : '-', target: `≥ ${T.sk4}%`, verdict: judge(M, 'gate', x?.rate.value ?? Number.NaN, { min: T.sk4 }, { percent: true }) });
    row({ row: 'SK4', kind: 'stub', metric: 'The same with the Mint in the greedy plan', value: '-', target: `≥ ${T.sk4}%`, verdict: 'skipped', note: "needs item 42's Mint (MINT-42, behind its switch)" });
  }
  if (want.has('SK4b')) {
    const x = h('sk4b');
    const v = x?.rate.value ?? Number.NaN;
    row({
      row: 'SK4b',
      kind: 'trigger',
      metric: 'Greed is punishable early: the steady opener (trains from 0:06, does not bank) vs greedy_open',
      value: x ? pct(x.rate) : '-',
      target: `≥ ${T.sk4b}% (trigger: decides change 13, never blocks)`,
      note: M === 'full' ? (v >= T.sk4b ? 'trigger passes' : 'trigger fails') : 'smoke',
    });
  }

  // SK5, SK6, SK6b, SK14
  const mirrors: Record<string, MirrorStats> = {};
  for (const t of tags('mirror7')) mirrors[t] = mirrorStats(byTag.get(t) ?? [], content);
  if (want.has('SK5')) {
    const dec = winnerEvolvedFirst(byTag.get('sk1.steady_ctrbank') ?? []);
    row({
      row: 'SK5',
      kind: 'gate',
      metric: 'The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first',
      value: pct(dec),
      target: `≥ ${T.sk5.winnerFirst}%`,
      verdict: judge(M, 'gate', dec.value, { min: T.sk5.winnerFirst }, { percent: true }),
    });
    for (const f of o.formats) {
      const s = mirrors[`mirror7.${f}`];
      if (!s) continue;
      const vGap = M === 'full' ? (inBand(s.gapMedianSec, { min: T.sk5.gapMedian[0], max: T.sk5.gapMedian[1] }) && s.gapP90Sec <= T.sk5.gapP90 ? 'pass' : 'fail') : 'info';
      row({ row: 'SK5', kind: 'gate', metric: `Tier VII mirror (${f}): gap between first evolves, median and p90`, value: `${fmtNum(s.gapMedianSec, 1)} s; p90 ${fmtNum(s.gapP90Sec, 1)} s (n ${s.matches})`, target: `median ${T.sk5.gapMedian[0]}-${T.sk5.gapMedian[1]} s, p90 ≤ ${T.sk5.gapP90} s`, verdict: vGap as Verdict });
      row({ row: 'SK5', kind: 'gate', metric: `Tier VII mirror (${f}): the first evolver wins (of the decided matches where one side evolved first; draws, same-tick evolves and matches without an evolve left out, n shown)`, value: pct(s.firstWins), target: band({ min: T.sk5.firstWins[0], max: T.sk5.firstWins[1] }), verdict: judge(M, 'gate', s.firstWins.value, { min: T.sk5.firstWins[0], max: T.sk5.firstWins[1] }, { percent: true }) });
      row({
        row: 'SK5',
        kind: 'report',
        metric: `Change 1's guards, tier VII mirror (${f}): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length`,
        value: `${fmtNum(s.firstEvolveMedianSec, 1)} s; ${pct(s.leaderAt3Wins)}; ${pct(s.trailed)}; ${fmtNum(s.bellPct, 1)}%; ${fmtNum(s.medianSec, 0)} s`,
        target: '60-75 s; ≤ 80%; ≥ 10%; reported; reported',
      });
    }
  }
  const short = mirrors['mirror7.short'];
  if (want.has('SK6') && short) {
    const vC = M === 'full' ? (short.leadChangesMedian >= T.sk6.changes ? 'pass' : 'fail') : 'info';
    row({ row: 'SK6', kind: 'gate', metric: 'The arc, tier VII mirror (Short): army-lead changes, median', value: `${fmtNum(short.leadChangesMedian, 1)}`, target: `≥ ${T.sk6.changes}`, verdict: vC as Verdict, note: 'lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s)' });
    row({ row: 'SK6', kind: 'gate', metric: 'The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time', value: pct(short.trailed), target: band({ min: T.sk6.trailed[0], max: T.sk6.trailed[1] }), verdict: judge(M, 'gate', short.trailed.value, { min: T.sk6.trailed[0], max: T.sk6.trailed[1] }, { percent: true }) });
  }
  if (want.has('SK6b')) {
    for (const f of o.formats) {
      const s = mirrors[`mirror7.${f}`];
      if (!s) continue;
      const pass = s.earlyShareMedianPct >= T.sk6b.share && s.timeLeftMedianSec >= T.sk6b.timeLeftSec;
      row({
        row: 'SK6b',
        kind: f === 'short' ? 'trigger' : 'report',
        metric: `The early score, tier VII mirror (${f}): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median)`,
        value: `${fmtNum(s.earlyShareMedianPct, 1)}%; ${fmtNum(s.timeLeftMedianSec, 0)} s`,
        target: f === 'short' ? `≥ ${T.sk6b.share}%; ≥ ${T.sk6b.timeLeftSec} s (trigger: decides change 13, never blocks)` : 'reported',
        note: f === 'short' && M === 'full' ? (pass ? 'trigger passes' : 'trigger fails') : undefined,
      } as BoardRow);
    }
  }

  // SK7, SK11
  const pairs: SkillData['pairs'] = [];
  let anchors: number[] | null = null;
  if (want.has('SK7')) {
    for (const t of tags('sk7')) {
      const x = H[t];
      if (x) pairs.push({ tag: t, rate: x.rate, points: eloPoints(x.rate.value / 100) });
    }
    const adj = new Map<number, number>();
    for (let t = 0; t < 10; t += 1) {
      const p = pairs.find((q) => q.tag === `sk7.${t + 1}v${t}`);
      if (p) adj.set(t, p.points);
    }
    if (adj.size === 10) anchors = refitAnchors(adj);
    const adjRows = pairs.filter((p) => /^sk7\.\d+v\d+$/.test(p.tag) && !['sk7.7v5', 'sk7.10v7'].includes(p.tag));
    row({
      row: 'SK7',
      kind: 'report',
      metric: 'Tier ladder: adjacent tiers head to head (higher tier, L7, Short)',
      value: adjRows.map((p) => `${p.tag.slice(4)} ${fmtNum(p.rate.value, 1)}%`).join(', '),
      target: `each pair ${T.sk7.pair[0]}-${T.sk7.pair[1]}% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all)`,
    });
    const sf = pairs.find((p) => p.tag === 'sk7.7v5');
    const ts = pairs.find((p) => p.tag === 'sk7.10v7');
    row({ row: 'SK7', kind: 'report', metric: 'Tier VII vs V; tier X vs VII', value: `${sf ? pct(sf.rate) : '-'}; ${ts ? pct(ts.rate) : '-'}`, target: `≥ ${T.sk7.sevenFive}%; ≥ ${T.sk7.tenSeven}% (after phase C)` });
    if (anchors) {
      const arenaRanges = asContent(content).arenas.list.map((a) => ({ id: a.id, range: (anchors as number[])[a.botTiers[1]]! - (anchors as number[])[a.botTiers[0]]! }));
      const minArena = arenaRanges.reduce((m, a) => (a.range < m.range ? a : m), arenaRanges[0] ?? { id: '-', range: Number.NaN });
      row({ row: 'SK7', kind: 'report', metric: 'V → X in rating points (refitted anchors, tier V kept); the narrowest arena range', value: `${anchors[10]! - anchors[5]!} points; narrowest ${minArena.id}, ${minArena.range} points (anchors ${anchors.join(', ')}, pooled where a pair measured below zero)`, target: `≥ ${T.sk7.fiveTen}; ≥ ${T.sk7.arena} (after phase C)` });
    }
  }
  let edge: SkillData['edge'] = null;
  if (want.has('SK10')) {
    const obs: EdgeObs[] = [];
    const cells: string[] = [];
    for (const t of tags('sk10')) {
      const m = /^sk10\.L(\d+)\.(\d+)\.(\w+)$/.exec(t);
      const x = H[t];
      if (!m || !x) continue;
      const k = Number(m[2]);
      const rs = byTag.get(t) ?? [];
      obs.push({ k, score: rs.reduce((a, r) => a + score(r.summary, (r.subject ?? 0) as Side), 0), n: rs.length });
      cells.push(`L${m[1]} +${k} ${m[3]} ${fmtNum(x.rate.value, 1)}%`);
    }
    const fit = fitEdge(obs);
    edge = fit;
    row({ row: 'SK10', kind: 'report', metric: 'Level edge: tier V mirror with one side +1 / +2 levels; the edge pooled (maximum likelihood)', value: `${cells.join('; ')}; edge ${fmtNum(fit.value, 0)} [${fmtNum(fit.lo, 0)}, ${fmtNum(fit.hi, 0)}] points per level`, target: `reported; ${T.sk10.one[0]}-${T.sk10.one[1]}% for +1 and ≤ ${T.sk10.two}% for +2 if change 5 is adopted` });
  }
  if (want.has('SK11')) {
    const v = anchors && edge && Number.isFinite(edge.value) ? (anchors[10]! - anchors[5]!) / edge.value : Number.NaN;
    row({ row: 'SK11', kind: 'report', metric: 'Decisions over levels: rating points of X vs V ÷ rating points of +1 level', value: fmtNum(v, 2), target: `reported until phase C; then ≥ ${T.sk11}` });
  }

  // SK8
  if (want.has('SK8')) {
    for (const f of o.formats) {
      const a = h(`sk8.7.${f}`);
      const b = h(`sk8.10.${f}`);
      if (!a || !b) continue;
      row({ row: 'SK8', kind: 'gate', metric: `Ceiling (${f}): the two-rule script vs tier VII`, value: `${pct(a.rate)}; Bell ${fmtNum(a.bellPct, 0)}%`, target: `≤ ${T.sk8.seven}%`, verdict: judge(M, 'gate', a.rate.value, { max: T.sk8.seven }, { percent: true }) });
      row({ row: 'SK8', kind: 'gate', metric: `Ceiling (${f}): the two-rule script vs tier X`, value: `${pct(b.rate)}; Bell ${fmtNum(b.bellPct, 0)}%`, target: `≤ ${T.sk8.ten}%`, verdict: judge(M, 'gate', b.rate.value, { max: T.sk8.ten }, { percent: true }) });
    }
  }

  // SK9, SK9b (the lead's decision 1: the floor phases in; SK9 is relative in Arena 1, absolute in Arena 2)
  const fr1 = floorRules(o.floor, 1);
  const fr2 = floorRules(o.floor, 2);
  const floorName = (r: string[]): string => (r.length === 0 ? 'live AI' : r.join('+'));
  const sk9b = h2h(['sk9b.0', 'sk9b.1', 'sk9b.2'].flatMap((t) => byTag.get(t) ?? []));
  if (want.has('SK9')) {
    const spam = h2h(['sk9.a1.0', 'sk9.a1.2'].flatMap((t) => byTag.get(t) ?? []));
    const np = h2h(['sk9b.0', 'sk9b.2'].flatMap((t) => byTag.get(t) ?? []));
    const gap = proportionGap(np.rate, spam.rate);
    row({
      row: 'SK9',
      kind: 'gate',
      metric: `Floor, Arena 1 (L${o.floorLevel}, ${floorName(fr1)}): the new player minus cheap spam against tiers 0 and II, points`,
      value: `${fmtNum(gap.value, 1)} points [${fmtNum(gap.lo, 1)}, ${fmtNum(gap.hi, 1)}] (new player ${pct(np.rate)}; spam ${pct(spam.rate)}: 0 ${fmtNum(h('sk9.a1.0')?.rate.value ?? Number.NaN, 1)}%, II ${fmtNum(h('sk9.a1.2')?.rate.value ?? Number.NaN, 1)}%)`,
      target: `≥ +${T.sk9.relative} points`,
      verdict: judge(M, 'gate', gap.value, { min: T.sk9.relative }),
    });
    for (const t of [0, 2]) {
      const x = h(`sk9.a2.${t}`);
      row({
        row: 'SK9',
        kind: 'gate',
        metric: `Floor, Arena 2 (L${o.floorLevel2}, ${floorName(fr2)}): cheap spam vs tier ${t === 0 ? '0' : 'II'}`,
        value: x ? pct(x.rate) : '-',
        target: `≤ ${T.sk9.arena2}%`,
        verdict: judge(M, 'gate', x?.rate.value ?? Number.NaN, { max: T.sk9.arena2 }, { percent: true }),
      });
    }
  }
  if (want.has('SK9b')) {
    const kind: RowKind = fr1.length > 0 ? 'gate' : 'report';
    row({
      row: 'SK9b',
      kind,
      metric: `The new player, Arena 1: matches 3-20 proxy (starter plan, L${o.floorLevel}) vs tiers 0-II, pooled, ${floorName(fr1)}`,
      value: `${pct(sk9b.rate)} (0: ${fmtNum(h('sk9b.0')?.rate.value ?? Number.NaN, 1)}%, I: ${fmtNum(h('sk9b.1')?.rate.value ?? Number.NaN, 1)}%, II: ${fmtNum(h('sk9b.2')?.rate.value ?? Number.NaN, 1)}%)`,
      target: `${T.sk9b[0]}-${T.sk9b[1]}% with Arena 1's floor (Home defence)`,
      verdict: judge(M, kind, sk9b.rate.value, { min: T.sk9b[0], max: T.sk9b[1] }, { percent: true }),
    });
  }

  // SK12
  if (want.has('SK12')) {
    for (const p of ['longrange_ball', 'shield_ball'] as const) {
      const x = h(`sk12.${p}`);
      row({ row: 'SK12', kind: 'gate', metric: `Meta health: held ball ${p} vs tier VII (Short)`, value: x ? `${pct(x.rate)}; Bell ${fmtNum(x.bellPct, 0)}%` : '-', target: `≤ ${T.sk12.ball}%`, verdict: judge(M, 'gate', x?.rate.value ?? Number.NaN, { max: T.sk12.ball }, { percent: true }) });
    }
    const cards = balanceCardRows();
    if (cards) {
      const out = cards.rows.filter((c) => Math.abs(c.delta) > T.sk12.card);
      row({ row: 'SK12', kind: 'report', metric: `Per-card match rows (from ${cards.file}, ${cards.rows.length} cards)`, value: out.length === 0 ? 'every card within ±3' : out.slice(0, 8).map((c) => `${c.card} ${c.delta >= 0 ? '+' : ''}${fmtNum(c.delta, 1)}`).join(', '), target: `each card ±${T.sk12.card} points`, note: 'read from the balance report on disk; run `sim-cli balance --mode full` to refresh' });
    } else row({ row: 'SK12', kind: 'stub', metric: 'Per-card match rows in their one-age windows', value: '-', target: `each card ±${T.sk12.card} points`, verdict: 'skipped', note: 'no reports/balance.json: run `sim-cli balance --mode full` (the release gate)' });
    row({ row: 'SK12', kind: 'stub', metric: 'Plan families (A16.13): no family wins ≥ 60% against every other', value: '-', target: '< 60%', verdict: 'skipped', note: "needs change 4's family check (drop 1 on)" });
  }

  // SK13
  if (want.has('SK13')) {
    const x = h('sk13');
    const pts = x ? 50 - x.rate.value : Number.NaN;
    row({
      row: 'SK13',
      kind: 'gate',
      metric: 'Attention: the frequency-neutral two-rule script deciding every 3 s vs every 0.5 s (points the slow twin loses)',
      value: x ? `${fmtNum(pts, 1)} points (slow twin ${pct(x.rate)})` : '-',
      target: `|fast − slow| ≤ ${T.sk13} points`,
      verdict: judge(M, 'gate', x?.rate.value ?? Number.NaN, { min: 50 - T.sk13, max: 50 + T.sk13 }, { percent: true }),
      note: 'ctrbank_hyst(_slow): the pick changes only with the largest enemy group, the bank spends exactly 400',
    });
  }

  // SK14
  if (want.has('SK14')) {
    if (short) {
      row({ row: 'SK14', kind: 'report', metric: 'Legibility (partial): tier VII mirror, the side with the longer army lead wins; the side with more enemy value killed wins', value: `${pct(short.leadTimeWins)}; ${pct(short.tradeWins)}`, target: `≥ ${T.sk14.mirror}% of tier VII mirrors (the match story's definitions are change 6's)` });
    }
    row({ row: 'SK14', kind: 'stub', metric: "The Result's reason names the measured cause in 200 replayed losses", value: '-', target: '≥ 80% (rope ≥ 90%)', verdict: 'skipped', note: "needs change 2's reasons and change 6's classifier" });
  }

  const checks: Check[] = [crashCheck('skill.crashes', run.results)];
  for (const [i, b] of board.entries()) {
    checks.push({ id: `skill.${b.row}.${i}`, metric: `${b.row} (${b.kind}): ${b.metric}`, target: b.target, value: b.value, verdict: b.verdict, ...(b.note ? { note: b.note } : {}) });
  }
  const notes: string[] = [];
  if (run.botSource !== 'src/ai') notes.push(`Bots: the scripted Balanced proxy stood in for the AI (${run.botReason ?? 'src/ai unavailable'}). Bot rows do not judge the AI.`);
  if (o.mode === 'smoke') notes.push('Smoke size: a row only fails on a clear failure (0% or 100% where the target lies between, or more than 15 points off); no row passes at this size (section 4).');
  return rep.finish(checks, { bots: { source: run.botSource, reason: run.botReason }, board, h2h: H, levers, robin, mirrors, pairs, anchors, edge, matches: run.results.length }, notes);
}

function worst(vs: readonly Verdict[]): Verdict {
  if (vs.includes('fail')) return 'fail';
  if (vs.includes('pass') && vs.every((v) => v === 'pass')) return 'pass';
  return vs.includes('pass') ? 'info' : (vs[0] ?? 'info');
}

/** The per-card rows of the balance report on disk, if any (`reports/balance.json`, A2.14's card deltas). */
function balanceCardRows(): { file: string; rows: { card: string; delta: number }[] } | null {
  const file = path.join(REPORTS_DIR, 'balance.json');
  if (!existsSync(file)) return null;
  try {
    const r = JSON.parse(readFileSync(file, 'utf8')) as { data?: { cards?: { card: string; delta?: { value: number } }[] } };
    const rows = (r.data?.cards ?? []).filter((c) => c.delta && Number.isFinite(c.delta.value)).map((c) => ({ card: c.card, delta: (c.delta as { value: number }).value }));
    return rows.length > 0 ? { file: 'reports/balance.json', rows } : null;
  } catch {
    return null;
  }
}

export function skillSections(r: Report<SkillData>): string[] {
  const d = r.data;
  const out: string[] = [];
  out.push('## The board', '');
  out.push(markdownTable(['Row', 'Kind', 'What it measures', 'Value', 'Target', 'Verdict'], d.board.map((b) => [b.row, b.kind, b.metric + (b.note ? ` (${b.note})` : ''), b.value, b.target, b.verdict])), '');
  if (d.robin.length > 0) {
    out.push('## SK2 round robin (each policy against the other nine, both seats)', '');
    out.push(markdownTable(['Policy', 'Mean score [95% CI]'], d.robin.map((x) => [x.policy, pct(x.mean)])), '');
  }
  const mk = Object.keys(d.mirrors);
  if (mk.length > 0) {
    out.push('## Tier VII mirrors (timeline rows)', '');
    out.push(
      markdownTable(
        ['Mirror', 'Matches', 'Median length', 'Bell', 'Evolve gap median / p90', 'First evolver wins (ties left out)', 'Lead changes', 'Winner trailed ≥ 20', 'Loser damage before Overdrive', 'Time left at first 25-point lead', 'Army-lead holder wins', 'Trade leader wins', 'First evolve (median)', 'Army leader at 3:00 wins'],
        mk.map((k) => {
          const s = d.mirrors[k] as MirrorStats;
          return [k, s.matches, `${fmtNum(s.medianSec, 0)} s`, `${fmtNum(s.bellPct, 1)}%`, `${fmtNum(s.gapMedianSec, 1)} / ${fmtNum(s.gapP90Sec, 1)} s`, pct(s.firstWins), fmtNum(s.leadChangesMedian, 1), pct(s.trailed), `${fmtNum(s.earlyShareMedianPct, 1)}%`, `${fmtNum(s.timeLeftMedianSec, 0)} s`, pct(s.leadTimeWins), pct(s.tradeWins), `${fmtNum(s.firstEvolveMedianSec, 1)} s`, pct(s.leaderAt3Wins)];
        }),
      ),
      '',
    );
  }
  out.push('## Every head-to-head cell (A\'s win rate from paired seeds)', '');
  out.push(markdownTable(['Cell', 'Matches', 'A wins [95% CI]', 'Bell', 'Median length'], Object.entries(d.h2h).map(([t, x]) => [t, x.matches, pct(x.rate), `${fmtNum(x.bellPct, 0)}%`, `${fmtNum(x.medianSec, 0)} s`])), '');
  out.push(`Bots: ${d.bots.source}${d.bots.reason ? ` (${d.bots.reason})` : ''}. ${d.matches} matches.`);
  return out;
}
