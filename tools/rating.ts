/**
 * Item 1's measuring step (P0 of `docs/design-history/item9-item1-ranks-and-rating.md`, 7.1): the numbers the
 * level-fair rating rests on, measured before any rule is built.
 *
 * 1. **The level edge.** The tier V Balanced bot plays itself on the A2.14 baseline plan, one side's cards
 *    `k` levels above the other's (k = 0, +1, +2), at base levels L3, L5 and L8, in Short and Standard War,
 *    half the matches with the higher cards on each side and the same seeds. Per base level, the edge in
 *    rating points per card level is the maximum-likelihood `E` of the Elo model P(k) = 1 / (1 + 10^(−kE/400))
 *    over every k > 0 cell, with a profile-likelihood 95% interval. The mirror (k = 0) is a sanity row.
 * 2. **Tier spacing.** Adjacent tiers head to head at L7 (mirrored seeds), each pair's win rate turned into Elo
 *    points; the tiers are ordered when every higher tier wins more than half, and the spacing is each pair's
 *    points. The refitted anchors (cumulative points, tier V kept at its A6.8 anchor) are reported as data.
 * 3. **The rating model** (design 6.12's `ratingModel` check, run here with the measured numbers): model players
 *    of fixed strength at equal levels, with card edges of −1, 0, +1 and +2 levels and the arena clamp off, play
 *    `battles` rated battles through the 6.4 rules (K 48 for the first 10, then 32; the found player's ±120
 *    spread; the warm-up after 3 losses). The truth uses the measured edge of the bot level's band and the
 *    measured tier strengths; the rules use one `levelPoints` and the A6.8 anchors (or the refitted ones).
 *
 * The go/no-go (design 7.1, written before the run) and how this tool reads each line are in
 * `docs/reports/cloud-ranks-code.md`. The model runs in Node with floats (tools may); the rule's own rounding
 * (whole rating points, bp expectations) is kept. Library entry: `runRating`.
 */
import type { CompiledContent, FormatId } from '../src/contracts';
import { content as gameContent } from '../src/content';
import { randRange, seedSfc32, sfc32Next, type Sfc32State } from '../src/core/rng';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from './lib/jobs';
import { baselinePlan } from './lib/plans';
import { runJobs } from './lib/runner';
import { proportion, type Estimate } from './lib/stats';
import { crashCheck, fmtNum, infoCheck, markdownTable, startReport, type Check, type Report } from './report';
import { rateOf, type Rate } from './strength';

export type RatingMode = 'smoke' | 'full';

/** The go/no-go of design 7.1, as numbers. */
export const RATING_TARGETS = {
  /** 1: the edge's 95% interval lies within ±30% of its mean at each measured level. */
  edgeCiPct: 30,
  /** 2: adjacent tiers imply 60-140 rating points per tier. */
  tierPointsMin: 60,
  tierPointsMax: 140,
  /** 3: the model's mean rating after `battles` ends within ±40 of its strength ... */
  modelTolerance: 40,
  /** ... and its win rate stays at 60 ± 3% (after the climb from the start rating). */
  modelWinPct: 60,
  modelWinTolPct: 3,
  /** The design's starting value for `levelPoints` (6.4). */
  startLevelPoints: 150,
} as const;

/** The rating rules of design 6.4 the model plays by (P1 moves them into content as `LadderRules.rating`). */
export const MODEL_RULES = {
  start: 1000,
  floor: 100,
  k: 32,
  kSettling: 48,
  settlingGames: 10,
  foundSpread: 120,
  tierOffset: 870,
  tierDivisor: 100,
  tierRatingBase: 800,
  tierRatingStep: 100,
  lossStreak: 3,
  maxTier: 10,
} as const;

export interface RatingOptions {
  mode: RatingMode;
  /** Matches per level-edge cell (base level, offset, format), rounded up to even. */
  matchesPerCell: number;
  /** Base card levels measured. */
  levels: number[];
  /** Level offsets of the higher side (0 is the mirror). */
  offsets: number[];
  formats: FormatId[];
  /** The tier both sides play in the level-edge cells. */
  tier: number;
  generalId: string;
  /** Tiers whose adjacent pairs play head to head (empty: none). */
  pairTiers: number[];
  pairLevel: number;
  matchesPerPair: number;
  /** The rule's `levelPoints` in the model; null: the measured mean, rounded to 10. */
  levelPoints: number | null;
  modelPlayers: number;
  modelBattles: number;
  /** Model strengths at equal levels. */
  modelStrength: number;
  /** AI rules on every bot seat (`src/ai/rules.ts`; item 58 phase B measures the `depth-b` tiers). Empty: live. */
  botRules: string[];
  /** The phase B level step's lift cost in the model (`LEVEL_STEP_LADDER.liftCost`). */
  liftCost: number;
  seed: number;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export function ratingDefaults(mode: RatingMode): Omit<RatingOptions, 'workers' | 'onProgress'> {
  return {
    mode,
    matchesPerCell: mode === 'full' ? 200 : 40,
    levels: [3, 5, 8],
    offsets: [0, 1, 2],
    formats: ['short', 'standard'],
    tier: 5,
    generalId: BALANCED_GENERAL,
    pairTiers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    pairLevel: 7,
    matchesPerPair: mode === 'full' ? 200 : 40,
    levelPoints: null,
    modelPlayers: mode === 'full' ? 200 : 50,
    modelBattles: 600,
    modelStrength: 1300,
    botRules: [],
    liftCost: 30,
    seed: 1,
  };
}

export const edgeTag = (level: number, k: number, format: FormatId): string => `edge.${level}.${k}.${format}`;
export const tierPairTag = (lo: number, hi: number, format: FormatId): string => `tpair.${lo}.${hi}.${format}`;

/** The level-edge jobs (the higher side is the subject) and the adjacent-tier jobs (the higher tier is). */
export function ratingJobs(content: CompiledContent, o: RatingOptions): MatchJob[] {
  const jobs: MatchJob[] = [];
  const plan = baselinePlan(content);
  const maxLevel = content.economy.maxLevel;
  const half = Math.ceil(o.matchesPerCell / 2);
  const bot = (tier: number): MatchJob['seats'][number] => ({ kind: 'bot', generalId: o.generalId, tier, ...(o.botRules.length > 0 ? { rules: [...o.botRules] } : {}) });
  for (const format of o.formats) {
    for (const level of o.levels) {
      for (const k of o.offsets) {
        const up = level + k;
        if (up > maxLevel || level < 1) throw new Error(`level ${level} + ${k} is outside 1-${maxLevel}`);
        const tag = edgeTag(level, k, format);
        for (let i = 0; i < half; i += 1) {
          const seed = o.seed + i;
          const seats: MatchJob['seats'] = [bot(o.tier), bot(o.tier)];
          jobs.push({ id: jobs.length, tag, seed, format, level, levels: [up, level], plans: [plan, plan], seats, subject: 0 });
          jobs.push({ id: jobs.length, tag, seed, format, level, levels: [level, up], plans: [plan, plan], seats, subject: 1 });
        }
      }
    }
    const pairHalf = Math.ceil(o.matchesPerPair / 2);
    const tiers = [...o.pairTiers].sort((a, b) => a - b);
    for (let i = 0; i + 1 < tiers.length && pairHalf > 0; i += 1) {
      const lo = tiers[i] as number;
      const hi = tiers[i + 1] as number;
      const tag = tierPairTag(lo, hi, format);
      for (let j = 0; j < pairHalf; j += 1) {
        const seed = o.seed + 5000 + j;
        jobs.push({ id: jobs.length, tag, seed, format, level: o.pairLevel, plans: [plan, plan], seats: [bot(hi), bot(lo)], subject: 0 });
        jobs.push({ id: jobs.length, tag, seed, format, level: o.pairLevel, plans: [plan, plan], seats: [bot(lo), bot(hi)], subject: 1 });
      }
    }
  }
  return jobs;
}

// ---------------------------------------------------------------------------------------------
// The Elo model.

/** Elo expected score (0-1) for a rating advantage `d`. */
export function eloP(d: number): number {
  return 1 / (1 + 10 ** (-d / 400));
}

/** Elo points implied by a win rate (0-1), clamped away from 0 and 1. */
export function eloPoints(p: number): number {
  const q = Math.min(0.999, Math.max(0.001, p));
  return 400 * Math.log10(q / (1 - q));
}

/** One level-edge cell: `k` levels up, `score` (wins + draws / 2) of `n` matches for the higher side. */
export interface EdgeObs {
  k: number;
  score: number;
  n: number;
}

function logLik(cells: readonly EdgeObs[], e: number): number {
  let l = 0;
  for (const c of cells) {
    const p = Math.min(1 - 1e-12, Math.max(1e-12, eloP(c.k * e)));
    l += c.score * Math.log(p) + (c.n - c.score) * Math.log(1 - p);
  }
  return l;
}

/** Half the χ²(1) 95% quantile: the log-likelihood drop that bounds a profile-likelihood 95% interval. */
const PROFILE_DROP = 1.920729410347062;

/**
 * Maximum-likelihood edge per level over cells with k > 0, and its profile-likelihood 95% interval. NaN when no
 * cell has k > 0.
 */
export function fitEdge(cells: readonly EdgeObs[], range: [number, number] = [-600, 1600]): { value: number; lo: number; hi: number } {
  const use = cells.filter((c) => c.k > 0 && c.n > 0);
  if (use.length === 0) return { value: Number.NaN, lo: Number.NaN, hi: Number.NaN };
  // The log-likelihood is concave in e (a logistic model): golden-section search for its maximum.
  let [a, b] = range;
  const g = (Math.sqrt(5) - 1) / 2;
  let x1 = b - g * (b - a);
  let x2 = a + g * (b - a);
  let f1 = logLik(use, x1);
  let f2 = logLik(use, x2);
  for (let i = 0; i < 200 && b - a > 1e-6; i += 1) {
    if (f1 < f2) {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + g * (b - a);
      f2 = logLik(use, x2);
    } else {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - g * (b - a);
      f1 = logLik(use, x1);
    }
  }
  const value = (a + b) / 2;
  const top = logLik(use, value);
  const edgeOf = (from: number, to: number): number => {
    // bisection for logLik = top − PROFILE_DROP between `from` (inside) and `to` (outside)
    let inside = from;
    let outside = to;
    if (logLik(use, outside) > top - PROFILE_DROP) return outside;
    for (let i = 0; i < 200 && Math.abs(outside - inside) > 1e-6; i += 1) {
      const mid = (inside + outside) / 2;
      if (logLik(use, mid) > top - PROFILE_DROP) inside = mid;
      else outside = mid;
    }
    return (inside + outside) / 2;
  };
  return { value, lo: edgeOf(value, range[0]), hi: edgeOf(value, range[1]) };
}

// ---------------------------------------------------------------------------------------------
// The rating model (design 6.12 `ratingModel`).

export interface ModelCase {
  /** The player's true strength at equal card levels. */
  strength: number;
  /** The player's card edge over the arena's bots, in whole levels. */
  cardEdge: number;
  /** True rating points per card level in this level band (the measured edge). */
  trueEdge: number;
  /** The rule's `levelPoints`. */
  rulePoints: number;
  /** True strength of each tier 0-10 at equal levels (the measured tiers). */
  trueAnchors: readonly number[];
  /** The tier anchors the rules use (A6.8, or refitted). */
  ruleAnchors: readonly number[];
  players: number;
  battles: number;
  seed: string;
  /**
   * How the tier is picked: `formula` is design 6.4's round((rating + arenaEdge − 870) / 100), which inverts the
   * A6.8 anchors only; `nearest` picks the tier whose rule anchor is closest to rating + arenaEdge − 70 (the same
   * 60% target on any anchors). Default `formula`.
   */
  tierChoice?: 'formula' | 'nearest';
  /** K while settling (default 48; the design's third fallback is 64). */
  kSettling?: number;
  /**
   * Outside the design (P0 report, question 2): the matchmaker may also move the bot's card level up to this many
   * levels from the arena's, picking tier and level together (nearest anchor + level × edge to rating + edge − 70;
   * implies `nearest`). 0 or absent: the bot plays at the arena's level, as the design has it.
   */
  levelRange?: number;
  /** The bot level the arena plays at (for the 1-10 bound on `levelRange`; default 5). */
  botLevel?: number;
  /** Rating points each level of step counts against a pick (item 58 phase B, `LEVEL_STEP_LADDER.liftCost`; default 0). */
  liftCost?: number;
}

export interface ModelResult {
  /** Mean rating after the last battle over the players. */
  meanFinal: number;
  /** Standard deviation of the final ratings (one player's noise). */
  sdFinal: number;
  /** Win rate over battles 101 to the last (after the climb from the start rating), pooled. */
  winPct: number;
  /** Mean shown opponent rating minus the player's rating over the same battles. */
  meanGap: number;
  /** Share of battles against a found player rated above the player (same window). */
  aboveShare: number;
  /** Share of battles where the level step moved the bot's level (same window; 0 without the step). */
  liftShare: number;
  /** Share of battles where it moved the level by two (same window). */
  lift2Share: number;
  /** Share of battles where it raised the bot's level (VS shows "Cards Lv +n" then; same window). */
  liftUpShare: number;
}

const rand01 = (rng: Sfc32State): number => sfc32Next(rng) / 4294967296;

/** Plays the 6.4 rules for model players of one case and returns the measures. */
export function ratingModel(c: ModelCase): ModelResult {
  const r = MODEL_RULES;
  const finals: number[] = [];
  let wins = 0;
  let counted = 0;
  let gapSum = 0;
  let above = 0;
  let lifted = 0;
  let lifted2 = 0;
  let liftedUp = 0;
  const from = Math.min(100, Math.floor(c.battles / 2));
  for (let pl = 0; pl < c.players; pl += 1) {
    const rng = seedSfc32(`${c.seed}:${pl}`);
    let rating: number = r.start;
    let streak = 0;
    for (let b = 0; b < c.battles; b += 1) {
      const arenaEdge = Math.round(c.cardEdge * c.rulePoints);
      const target = rating + arenaEdge - (r.tierOffset - r.tierRatingBase);
      let base: number;
      let lift = 0;
      if ((c.levelRange ?? 0) > 0) {
        const pick = tierAndLevel(c.ruleAnchors, c.rulePoints, target, c.levelRange ?? 0, c.botLevel ?? 5, c.liftCost ?? 0);
        base = pick.tier;
        lift = pick.lift;
      } else if (c.tierChoice === 'nearest') base = nearestTier(c.ruleAnchors, target);
      else base = Math.max(0, Math.min(r.maxTier, Math.round((rating + arenaEdge - r.tierOffset) / r.tierDivisor)));
      const tier = streak >= r.lossStreak ? Math.max(0, base - 1) : base;
      const spread = randRange(rng, -r.foundSpread, r.foundSpread);
      const shown = (c.ruleAnchors[tier] as number) + Math.round(lift * c.rulePoints) - arenaEdge + spread;
      const expectedBp = Math.round(eloP(rating - shown) * 10000);
      const pTrue = eloP(c.strength + (c.cardEdge - lift) * c.trueEdge - (c.trueAnchors[tier] as number));
      const won = rand01(rng) < pTrue;
      const k = b < r.settlingGames ? (c.kSettling ?? r.kSettling) : r.k;
      if (b >= from) {
        counted += 1;
        if (won) wins += 1;
        gapSum += shown - rating;
        if (shown > rating) above += 1;
        if (lift !== 0) lifted += 1;
        if (Math.abs(lift) === 2) lifted2 += 1;
        if (lift > 0) liftedUp += 1;
      }
      rating = Math.max(r.floor, rating + Math.round((k * ((won ? 10000 : 0) - expectedBp)) / 10000));
      streak = won ? 0 : streak + 1;
    }
    finals.push(rating);
  }
  const meanFinal = finals.reduce((a, x) => a + x, 0) / finals.length;
  const sdFinal = Math.sqrt(finals.reduce((a, x) => a + (x - meanFinal) ** 2, 0) / Math.max(1, finals.length - 1));
  return { meanFinal, sdFinal, winPct: counted ? (wins * 100) / counted : Number.NaN, meanGap: counted ? gapSum / counted : Number.NaN, aboveShare: counted ? above / counted : Number.NaN, liftShare: counted ? lifted / counted : Number.NaN, lift2Share: counted ? lifted2 / counted : Number.NaN, liftUpShare: counted ? liftedUp / counted : Number.NaN };
}

/** The tier whose anchor is nearest `target` (ties: the lower tier). */
export function nearestTier(anchors: readonly number[], target: number): number {
  let best = 0;
  for (let t = 1; t < anchors.length; t += 1) if (Math.abs((anchors[t] as number) - target) < Math.abs((anchors[best] as number) - target)) best = t;
  return best;
}

/**
 * The tier and bot-level lift (−range..+range, kept inside levels 1-10) whose shown strength at equal player cards,
 * anchor + lift × points, is nearest `target`, each level of lift counting `liftCost` points against it (ties: the
 * lower tier, then the lower level). `src/meta/levelStep.ts` `pickTierAndLevel` is the same choice in integers.
 */
export function tierAndLevel(anchors: readonly number[], points: number, target: number, range: number, botLevel: number, liftCost = 0): { tier: number; lift: number } {
  let best = { tier: 0, lift: 0, gap: Number.POSITIVE_INFINITY };
  for (let tier = 0; tier < anchors.length; tier += 1) {
    for (let lift = -range || 0; lift <= range; lift += 1) {
      if (botLevel + lift < 1 || botLevel + lift > 10) continue;
      const gap = Math.abs((anchors[tier] as number) + lift * points - target) + liftCost * Math.abs(lift);
      if (gap < best.gap) best = { tier, lift, gap };
    }
  }
  return { tier: best.tier, lift: best.lift };
}

/** Pool-adjacent-violators: the closest non-decreasing sequence (equal weights), so refitted anchors never fall. */
export function isotonic(xs: readonly number[]): number[] {
  const blocks: { sum: number; n: number }[] = [];
  for (const x of xs) {
    blocks.push({ sum: x, n: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1] as { sum: number; n: number };
      const a = blocks[blocks.length - 2] as { sum: number; n: number };
      if (a.sum / a.n <= b.sum / b.n) break;
      blocks.splice(blocks.length - 2, 2, { sum: a.sum + b.sum, n: a.n + b.n });
    }
  }
  return blocks.flatMap((b) => Array.from({ length: b.n }, () => b.sum / b.n));
}

/** A6.8's anchors: tier t at 800 + 100 × t. */
export function a68Anchors(): number[] {
  return Array.from({ length: MODEL_RULES.maxTier + 1 }, (_, t) => MODEL_RULES.tierRatingBase + MODEL_RULES.tierRatingStep * t);
}

/**
 * Anchors refitted from measured adjacent-pair points: tier `keep` stays at its A6.8 anchor and every other tier
 * is placed by the cumulative points. Missing pairs keep the A6.8 step.
 */
export function refitAnchors(pairPoints: ReadonlyMap<number, number>, keep = 5): number[] {
  const base = a68Anchors();
  const out = [...base];
  for (let t = keep + 1; t < out.length; t += 1) out[t] = (out[t - 1] as number) + (pairPoints.get(t - 1) ?? MODEL_RULES.tierRatingStep);
  for (let t = keep - 1; t >= 0; t -= 1) out[t] = (out[t + 1] as number) - (pairPoints.get(t) ?? MODEL_RULES.tierRatingStep);
  // A measured pair below zero (two tiers of equal strength, within noise) would make an anchor fall: pool them.
  return isotonic(out).map((x) => Math.round(x));
}

// ---------------------------------------------------------------------------------------------
// The run.

export interface EdgeCell extends Rate {
  level: number;
  k: number;
  format: FormatId;
  /** Elo points per level implied by this cell alone (NaN for the mirror). */
  pointsPerLevel: number;
}

export interface EdgeFit {
  level: number;
  value: number;
  lo: number;
  hi: number;
  /** Interval half-widths as a share of the mean, in % (the larger side). */
  ciPct: number;
}

export interface TierPair {
  lo: number;
  hi: number;
  /** Both formats pooled. */
  rate: Estimate;
  points: number;
  pointsLo: number;
  pointsHi: number;
  byFormat: { format: FormatId; rate: Estimate; points: number }[];
}

export interface ModelRow extends ModelResult {
  botLevel: number;
  cardEdge: number;
  trueEdge: number;
  rulePoints: number;
  anchors: 'a6.8' | 'refit';
}

/** One step of design 7.1's fallbacks, applied cumulatively to the measured data, and how the model fares. */
export interface FallbackStep {
  step: number;
  name: string;
  rows: ModelRow[];
  /** Every row within the model check's targets. */
  pass: boolean;
  /** Info: the win rate at other strengths (L5, card edge 0) with this step's rules. */
  sweep: { strength: number; meanFinal: number; winPct: number }[];
}

export interface RatingData {
  bots: { source: string; reason: string | null };
  edgeCells: EdgeCell[];
  edges: EdgeFit[];
  /** All levels pooled. */
  edgeAll: EdgeFit | null;
  pairs: TierPair[];
  anchors: { a68: number[]; refit: number[] };
  levelPoints: number;
  model: ModelRow[];
  fallbacks: FallbackStep[];
  matches: number;
}

const scoreOf = (rs: readonly JobResult[]): number =>
  rs.reduce((a, r) => a + (r.summary.winner === null ? 0.5 : r.summary.winner === (r.subject ?? 0) ? 1 : 0), 0);

export function ratingChecks(d: Pick<RatingData, 'edges' | 'pairs' | 'model'>, o: Pick<RatingOptions, 'modelStrength'>): Check[] {
  const T = RATING_TARGETS;
  const checks: Check[] = [];
  for (const e of d.edges) {
    const ok = Number.isFinite(e.ciPct) && e.ciPct <= T.edgeCiPct;
    checks.push({
      id: `rating.edge.L${e.level}`,
      metric: `Level edge at L${e.level}: rating points per card level, 95% interval`,
      target: `interval within ±${T.edgeCiPct}% of the mean`,
      value: `${fmtNum(e.value, 0)} [${fmtNum(e.lo, 0)}, ${fmtNum(e.hi, 0)}] (±${fmtNum(e.ciPct, 0)}%)`,
      verdict: ok ? 'pass' : 'fail',
    });
  }
  if (d.pairs.length > 0) {
    const ordered = d.pairs.every((p) => p.rate.value > 50);
    checks.push({
      id: 'rating.tiers.ordered',
      metric: 'Adjacent tiers are ordered: the higher tier wins more than half (both formats pooled)',
      target: 'every pair > 50%',
      value: d.pairs.map((p) => `${p.hi}v${p.lo} ${fmtNum(p.rate.value, 0)}%`).join(', '),
      verdict: ordered ? 'pass' : 'fail',
    });
    for (const p of d.pairs) {
      const ok = p.points >= T.tierPointsMin && p.points <= T.tierPointsMax;
      checks.push({
        id: `rating.tiers.${p.lo}.${p.hi}`,
        metric: `Tier ${p.hi} vs tier ${p.lo}: rating points per tier (both formats)`,
        target: `${T.tierPointsMin}-${T.tierPointsMax}`,
        value: `${fmtNum(p.points, 0)} [${fmtNum(p.pointsLo, 0)}, ${fmtNum(p.pointsHi, 0)}] (${fmtNum(p.rate.value, 1)}% of ${p.rate.n})`,
        verdict: ok ? 'pass' : 'fail',
      });
    }
  }
  for (const m of d.model) {
    const endOk = Math.abs(m.meanFinal - o.modelStrength) <= T.modelTolerance;
    const winOk = Math.abs(m.winPct - T.modelWinPct) <= T.modelWinTolPct;
    checks.push({
      id: `rating.model.L${m.botLevel}.${m.cardEdge}.${m.anchors}`,
      metric: `Model at bot level ${m.botLevel}, card edge ${m.cardEdge >= 0 ? '+' : ''}${m.cardEdge} (true edge ${fmtNum(m.trueEdge, 0)}, rule ${m.rulePoints}, ${m.anchors} anchors): mean rating after the run; win rate`,
      target: `${o.modelStrength} ± ${T.modelTolerance}; ${T.modelWinPct} ± ${T.modelWinTolPct}%`,
      value: `${fmtNum(m.meanFinal, 0)} (sd ${fmtNum(m.sdFinal, 0)}); ${fmtNum(m.winPct, 1)}%; ${fmtNum(m.aboveShare * 100, 0)}% rated above`,
      verdict: endOk && winOk ? 'pass' : 'fail',
    });
  }
  return checks;
}

export async function runRating(o: RatingOptions, content: CompiledContent = gameContent): Promise<Report<RatingData>> {
  const rep = startReport<RatingData>('rating', 'Ageborn rating P0: the level edge, tier spacing and the rating model (items 1 and 9)', {
    mode: o.mode,
    matchesPerCell: Math.ceil(o.matchesPerCell / 2) * 2,
    matchesPerPair: Math.ceil(o.matchesPerPair / 2) * 2,
    levels: o.levels,
    offsets: o.offsets,
    formats: o.formats,
    tier: o.tier,
    pairTiers: o.pairTiers,
    pairLevel: o.pairLevel,
    generalId: o.generalId,
    levelPoints: o.levelPoints,
    modelPlayers: o.modelPlayers,
    modelBattles: o.modelBattles,
    modelStrength: o.modelStrength,
    seed: o.seed,
    workers: o.workers,
    contentHash: content.hash,
  });
  const jobs = ratingJobs(content, o);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const byTag = new Map<string, JobResult[]>();
  for (const r of playedResults(run.results)) {
    const list = byTag.get(r.tag) ?? [];
    list.push(r);
    byTag.set(r.tag, list);
  }
  const edgeCells: EdgeCell[] = [];
  const edges: EdgeFit[] = [];
  const allObs: EdgeObs[] = [];
  const fit = (level: number, obs: EdgeObs[]): EdgeFit => {
    const f = fitEdge(obs);
    return { level, ...f, ciPct: (Math.max(f.value - f.lo, f.hi - f.value) * 100) / Math.abs(f.value) };
  };
  for (const level of o.levels) {
    const obs: EdgeObs[] = [];
    for (const k of o.offsets) {
      for (const format of o.formats) {
        const rs = byTag.get(edgeTag(level, k, format)) ?? [];
        const rate = rateOf(rs);
        edgeCells.push({ level, k, format, ...rate, pointsPerLevel: k > 0 ? eloPoints(rate.winRate.value / 100) / k : Number.NaN });
        obs.push({ k, score: scoreOf(rs), n: rs.length });
      }
    }
    allObs.push(...obs);
    edges.push(fit(level, obs));
  }
  const edgeAll = o.levels.length > 0 ? fit(0, allObs) : null;
  const pairs: TierPair[] = [];
  const tiers = [...o.pairTiers].sort((a, b) => a - b);
  for (let i = 0; i + 1 < tiers.length && o.matchesPerPair > 0; i += 1) {
    const lo = tiers[i] as number;
    const hi = tiers[i + 1] as number;
    const byFormat = o.formats.map((format) => {
      const rs = byTag.get(tierPairTag(lo, hi, format)) ?? [];
      const rate = proportion(scoreOf(rs), rs.length);
      return { format, rate, points: eloPoints(rate.value / 100) };
    });
    const pooled = o.formats.flatMap((format) => byTag.get(tierPairTag(lo, hi, format)) ?? []);
    const rate = proportion(scoreOf(pooled), pooled.length);
    pairs.push({ lo, hi, rate, points: eloPoints(rate.value / 100), pointsLo: eloPoints(rate.lo / 100), pointsHi: eloPoints(rate.hi / 100), byFormat });
  }
  const pairPoints = new Map(pairs.filter((p) => p.hi === p.lo + 1).map((p) => [p.lo, p.points] as const));
  const anchors = { a68: a68Anchors(), refit: refitAnchors(pairPoints) };
  const measured = edgeAll && Number.isFinite(edgeAll.value) ? Math.round(edgeAll.value / 10) * 10 : RATING_TARGETS.startLevelPoints;
  const levelPoints = o.levelPoints ?? measured;
  // The truth: each bot level plays at the edge measured nearest to it; the tiers at their measured strength.
  const edgeAt = (level: number): number => {
    let best: EdgeFit | null = null;
    for (const e of edges) if (Number.isFinite(e.value) && (!best || Math.abs(e.level - level) < Math.abs(best.level - level))) best = e;
    return best ? best.value : levelPoints;
  };
  const model: ModelRow[] = [];
  const trueAnchors = pairs.length > 0 ? anchors.refit : anchors.a68;
  const anchorSets: { name: ModelRow['anchors']; rule: number[] }[] = [{ name: 'a6.8', rule: anchors.a68 }];
  if (pairs.length > 0) anchorSets.push({ name: 'refit', rule: anchors.refit });
  if (o.modelPlayers > 0) {
    for (const set of anchorSets) {
      for (const botLevel of o.levels) {
        for (const cardEdge of [-1, 0, 1, 2]) {
          const trueEdge = edgeAt(botLevel);
          const res = ratingModel({
            strength: o.modelStrength,
            cardEdge,
            trueEdge,
            rulePoints: levelPoints,
            trueAnchors,
            ruleAnchors: set.rule,
            players: o.modelPlayers,
            battles: o.modelBattles,
            seed: `rating-model:${o.seed}:${botLevel}:${cardEdge}:${set.name}`,
          });
          model.push({ botLevel, cardEdge, trueEdge, rulePoints: levelPoints, anchors: set.name, ...res });
        }
      }
    }
  }
  // Design 7.1's fallbacks, in order and cumulative, on the measured data (model only: no new matches).
  const fallbacks: FallbackStep[] = [];
  if (o.modelPlayers > 0 && edges.length > 0) {
    type Rules = { band: boolean; anchors: 'a6.8' | 'refit'; tierChoice: 'formula' | 'nearest'; kSettling: number; levelRange?: number; liftCost?: number };
    const steps: { name: string; rules: Rules }[] = [
      { name: 'as designed: one levelPoints, A6.8 anchors, K 48 while settling', rules: { band: false, anchors: 'a6.8', tierChoice: 'formula', kSettling: 48 } },
      { name: '1. a level edge per level band', rules: { band: true, anchors: 'a6.8', tierChoice: 'formula', kSettling: 48 } },
      { name: '2. + refitted anchors (the tier formula unchanged)', rules: { band: true, anchors: 'refit', tierChoice: 'formula', kSettling: 48 } },
      { name: '2b. + the tier choice reading the refitted anchors (nearest anchor to rating + edge − 70)', rules: { band: true, anchors: 'refit', tierChoice: 'nearest', kSettling: 48 } },
      { name: '3. + K 64 while settling', rules: { band: true, anchors: 'refit', tierChoice: 'nearest', kSettling: 64 } },
      // Outside the design's list (P0 report, question 2): not part of the go/no-go.
      { name: 'outside the design: step 2b with the bot level ±1 as the fine step', rules: { band: true, anchors: 'refit', tierChoice: 'nearest', kSettling: 48, levelRange: 1 } },
      { name: 'outside the design: step 2b with the bot level ±2 as the fine step', rules: { band: true, anchors: 'refit', tierChoice: 'nearest', kSettling: 48, levelRange: 2 } },
      // Item 58 phase B (`docs/reports/cloud-depth-b.md`): the level step as `src/meta/levelStep.ts` ships it, gated.
      { name: `phase B: step 2b with the level step ±2 and a lift cost of ${o.liftCost} (K 48 while settling)`, rules: { band: true, anchors: 'refit', tierChoice: 'nearest', kSettling: 48, levelRange: 2, liftCost: o.liftCost } },
      { name: `phase B: the same with K ${MODEL_RULES.k} throughout (the live MMR has no settling K)`, rules: { band: true, anchors: 'refit', tierChoice: 'nearest', kSettling: MODEL_RULES.k, levelRange: 2, liftCost: o.liftCost } },
    ];
    const T = RATING_TARGETS;
    steps.forEach((st, i) => {
      const rule = st.rules.anchors === 'refit' ? anchors.refit : anchors.a68;
      const rows: ModelRow[] = [];
      const play = (botLevel: number, cardEdge: number, strength: number, players: number) => {
        const trueEdge = edgeAt(botLevel);
        const rulePoints = st.rules.band ? Math.round(trueEdge / 10) * 10 : levelPoints;
        return {
          trueEdge,
          rulePoints,
          res: ratingModel({ strength, cardEdge, trueEdge, rulePoints, trueAnchors, ruleAnchors: rule, players, battles: o.modelBattles, seed: `rating-fallback:${o.seed}:${botLevel}:${cardEdge}:${strength}`, tierChoice: st.rules.tierChoice, kSettling: st.rules.kSettling, levelRange: st.rules.levelRange ?? 0, botLevel, liftCost: st.rules.liftCost ?? 0 }),
        };
      };
      for (const botLevel of o.levels) {
        for (const cardEdge of [-1, 0, 1, 2]) {
          const { trueEdge, rulePoints, res } = play(botLevel, cardEdge, o.modelStrength, o.modelPlayers);
          rows.push({ botLevel, cardEdge, trueEdge, rulePoints, anchors: st.rules.anchors, ...res });
        }
      }
      const pass = rows.every((m) => Math.abs(m.meanFinal - o.modelStrength) <= T.modelTolerance && Math.abs(m.winPct - T.modelWinPct) <= T.modelWinTolPct);
      const sweep = [900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700].map((strength) => {
        const { res } = play(5, 0, strength, Math.max(20, Math.floor(o.modelPlayers / 2)));
        return { strength, meanFinal: res.meanFinal, winPct: res.winPct };
      });
      fallbacks.push({ step: i, name: st.name, rows, pass, sweep });
    });
  }
  const checks: Check[] = jobs.length > 0 ? [crashCheck('run.crashes', run.results)] : [];
  checks.push(...ratingChecks({ edges, pairs, model }, o));
  for (const f of fallbacks) {
    const worst = f.rows.reduce((w, m) => (Math.abs(m.winPct - RATING_TARGETS.modelWinPct) > Math.abs(w.winPct - RATING_TARGETS.modelWinPct) ? m : w), f.rows[0] as ModelRow);
    const worstEnd = f.rows.reduce((w, m) => (Math.abs(m.meanFinal - o.modelStrength) > Math.abs(w.meanFinal - o.modelStrength) ? m : w), f.rows[0] as ModelRow);
    checks.push({
      id: `rating.fallback.${f.step}`,
      metric: `Model check after fallback step: ${f.name}`,
      target: `every case ${o.modelStrength} ± ${RATING_TARGETS.modelTolerance} and ${RATING_TARGETS.modelWinPct} ± ${RATING_TARGETS.modelWinTolPct}%`,
      value: `worst end ${fmtNum(worstEnd.meanFinal, 0)} (L${worstEnd.botLevel}, ${worstEnd.cardEdge}); worst win rate ${fmtNum(worst.winPct, 1)}% (L${worst.botLevel}, ${worst.cardEdge}); ${f.rows.filter((m) => Math.abs(m.meanFinal - o.modelStrength) <= RATING_TARGETS.modelTolerance && Math.abs(m.winPct - RATING_TARGETS.modelWinPct) <= RATING_TARGETS.modelWinTolPct).length} of ${f.rows.length} cases pass`,
      verdict: f.name.startsWith('outside') ? 'info' : f.pass ? 'pass' : 'fail',
    });
  }
  if (edgeAll) {
    checks.push(infoCheck('rating.edge.all', 'Level edge, every level pooled (the stored `levelPoints` is this, rounded to 10)', `${fmtNum(edgeAll.value, 0)} [${fmtNum(edgeAll.lo, 0)}, ${fmtNum(edgeAll.hi, 0)}] → ${measured}`));
  }
  for (const c of edgeCells.filter((x) => x.k === 0)) {
    checks.push(infoCheck(`rating.mirror.L${c.level}.${c.format}`, `Mirror at L${c.level} (${c.format}): side 0's win rate, a sanity row`, `${fmtNum(c.winRate.value, 1)}% [${fmtNum(c.winRate.lo, 1)}, ${fmtNum(c.winRate.hi, 1)}]`));
  }
  const notes: string[] = [];
  if (run.botSource !== 'src/ai' && jobs.length > 0) notes.push(`Bots: the scripted Balanced proxy stood in for the AI (${run.botReason ?? 'src/ai unavailable'}). Results do not judge the AI.`);
  return rep.finish(checks, { bots: { source: run.botSource, reason: run.botReason }, edgeCells, edges, edgeAll, pairs, anchors, levelPoints, model, fallbacks, matches: run.results.length }, notes);
}

export function ratingSections(r: Report<RatingData>): string[] {
  const d = r.data;
  const out: string[] = [];
  out.push('## Level edge cells (higher side win rate, draws half)', '');
  out.push(
    markdownTable(
      ['Base level', 'Offset', 'Format', 'Matches', 'Win rate [95% CI]', 'Points per level'],
      d.edgeCells.map((c) => [`L${c.level}`, `+${c.k}`, c.format, c.matches, `${fmtNum(c.winRate.value, 1)}% [${fmtNum(c.winRate.lo, 1)}, ${fmtNum(c.winRate.hi, 1)}]`, Number.isFinite(c.pointsPerLevel) ? fmtNum(c.pointsPerLevel, 0) : '-']),
    ),
    '',
  );
  out.push('## Level edge fits (maximum likelihood, profile 95% interval)', '');
  out.push(markdownTable(['Level', 'Edge', '95% interval', '± % of mean'], [...d.edges, ...(d.edgeAll ? [d.edgeAll] : [])].map((e) => [e.level === 0 ? 'all' : `L${e.level}`, fmtNum(e.value, 0), `${fmtNum(e.lo, 0)}-${fmtNum(e.hi, 0)}`, fmtNum(e.ciPct, 0)])), '');
  if (d.pairs.length > 0) {
    out.push('## Adjacent tiers head to head (higher tier win rate)', '');
    out.push(
      markdownTable(
        ['Pair', 'Pooled [95% CI]', 'Points [95% CI]', ...d.pairs[0]!.byFormat.map((f) => f.format)],
        d.pairs.map((p) => [`${p.hi} v ${p.lo}`, `${fmtNum(p.rate.value, 1)}% [${fmtNum(p.rate.lo, 1)}, ${fmtNum(p.rate.hi, 1)}]`, `${fmtNum(p.points, 0)} [${fmtNum(p.pointsLo, 0)}, ${fmtNum(p.pointsHi, 0)}]`, ...p.byFormat.map((f) => `${fmtNum(f.rate.value, 0)}% (${fmtNum(f.points, 0)})`)]),
      ),
      '',
    );
    out.push('## Anchors', '');
    out.push(markdownTable(['Tier', ...d.anchors.a68.map((_, t) => String(t))], [['A6.8', ...d.anchors.a68], ['Refit (tier V kept)', ...d.anchors.refit]]), '');
  }
  if (d.model.length > 0) {
    out.push(`## Rating model (rule levelPoints ${d.levelPoints})`, '');
    out.push(
      markdownTable(
        ['Anchors', 'Bot level', 'Card edge', 'True edge', 'Mean final', 'SD final', 'Win rate', 'Mean gap', 'Rated above'],
        d.model.map((m) => [m.anchors, `L${m.botLevel}`, m.cardEdge, fmtNum(m.trueEdge, 0), fmtNum(m.meanFinal, 0), fmtNum(m.sdFinal, 0), `${fmtNum(m.winPct, 1)}%`, fmtNum(m.meanGap, 0), `${fmtNum(m.aboveShare * 100, 0)}%`]),
      ),
      '',
    );
  }
  for (const f of d.fallbacks ?? []) {
    out.push(`## Fallback step ${f.name} (${f.pass ? 'passes' : 'fails'})`, '');
    out.push(
      markdownTable(
        ['Bot level', 'Card edge', 'True edge', 'Rule edge', 'Mean final', 'SD final', 'Win rate', 'Rated above'],
        f.rows.map((m) => [`L${m.botLevel}`, m.cardEdge, fmtNum(m.trueEdge, 0), m.rulePoints, fmtNum(m.meanFinal, 0), fmtNum(m.sdFinal, 0), `${fmtNum(m.winPct, 1)}%`, `${fmtNum(m.aboveShare * 100, 0)}%`]),
      ),
      '',
    );
    out.push(`Strength sweep (L5, card edge 0): ${f.sweep.map((x) => `${x.strength}: ${fmtNum(x.meanFinal, 0)}, ${fmtNum(x.winPct, 0)}%`).join('; ')}`, '');
  }
  out.push(`Bots: ${d.bots.source}${d.bots.reason ? ` (${d.bots.reason})` : ''}. ${d.matches} matches.`);
  return out;
}
