/**
 * The balance matrix (DESIGN B12 `sim:balance`, A2.14).
 *
 * Runs, with both sides at tier V on the Balanced brain and every card at L7:
 *
 * - **Balanced mirror** (baseline vs baseline) in Short and Standard War on every run, Full War only at
 *   gates (`--full-war` or the full mode; A18.3.4): match length distribution against the A18.12 medians
 *   and 80% bands, Final Bell rate, the median stay per window position (A18.3.1), the winner's evolve
 *   lead at the 3rd evolve, the War Council's share of gold and items per side (A18.12), evolve timings,
 *   first-mover advantage, turret share of kills, power coverage. Each mirror seed is played twice, the second
 *   time with the two bots' random streams swapped, so side 0's score reads the side alone (F1d).
 * - **Per card**: mirrored-seed matches of the card's test plan vs the baseline plan (each seed twice,
 *   the test plan once on each side) in the Standard window that holds the card's age (its second
 *   position where possible). Passes when the 95% CI of the win-rate delta lies within ±3 points (full:
 *   2,000 matches per card) or ±6 (smoke: 400 matches). Cards in the baseline plan are the control.
 * - **Power metrics** of the mirror (A2.9.12, gated): power share of gold and of enemy value killed, the
 *   army share one cast touches, the largest single cast, casts per age stay and value per gold.
 * - **Situational powers** (A2.9.12 setups): Flak is tested against an opponent plan with its age's air
 *   Epic in the Support Rare slot, Suppress against the 4-turret Hold proxy; the delta is the test plan's
 *   score minus the baseline plan's score against the same opponent on the same seeds.
 * - **Scenarios**: base time to kill per age and the static per-power checks by family (A2.9.6).
 * - **Damage per gold per card**, per age (reported, not gated).
 *
 * Exits non-zero when an A2.14 target fails (unless `--no-gate`). Library entry: `runBalance`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { AgeId, CardId, CompiledContent, FormatId, Loadout, Side } from '../src/contracts';
import { content as gameContent } from '../src/content';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from './lib/jobs';
import { totalKills, type MatchSummary } from './lib/metrics';
import { agesOf, allCardTests, baselinePlan, cardTest, clonePlan, unitsOfAge, type CardTest, type Plan } from './lib/plans';
import { powerRows, powerSummary, type PowerRow, type PowerSummary } from './lib/powerMetrics';
import { runJobs, type RunOutcome } from './lib/runner';
import { hasMintContent, withMintPlan } from './lib/mint';
import { referenceContent, signatureDrop } from './lib/signatures';
import { contentVariant, todayTwin } from './signatures/variants';
import { baseTimeToKill, powerBudget, powerCoverage, type PowerBudget } from './lib/scenarios';
import { meanDiff, median, pairedDelta, proportion, quantile, shareWithin, type Estimate } from './lib/stats';
import { minorSharePct, PICK_PAIR_MIN_BUYS, PICK_SIDE_MIN_PCT, pickPairs, upgradesOn, type PickPair } from './lib/upgrades';
import {
  ciWithinCheck,
  crashCheck,
  estimateWithinCheck,
  fmtClock,
  fmtEstimate,
  fmtNum,
  fmtPct,
  infoCheck,
  markdownTable,
  maxCheck,
  rangeCheck,
  REPORTS_DIR,
  requireSamples,
  startReport,
  type Check,
  type Report,
} from './report';

export type BalanceMode = 'smoke' | 'full';

export interface BalanceOptions {
  mode: BalanceMode;
  /** Seeds per tested card; each seed is played twice (mirrored), so matches = 2 × pairs. */
  pairsPerCard: number;
  /**
   * Balanced-mirror matches per format (Full War and Short War). Each seed is played twice, the second time with the
   * two bots' random streams swapped (F1d), so matches = 2 × seeds.
   */
  mirrorMatches: number;
  /** Cards to test (null = every card outside the baseline). */
  cards: CardId[] | null;
  tier: number;
  level: number;
  seed: number;
  workers: number;
  /** CI half-width bound in win-rate points (A2.14: 3 full, 6 smoke). */
  bound: number;
  mirror: boolean;
  /** Mirror formats; Full War only at gates (A18.3.4). */
  mirrorFormats: FormatId[];
  scenarios: boolean;
  /**
   * Troop slots the baseline plan fills (A2.14: 5, the default). `--deck 7` fills all seven (A18.9, the
   * seven-troop check of 2026-10-07): the mirror and every card test then play full decks; the report
   * says so, and its gates are read against the same A2.14 targets.
   */
  deck?: number;
  /**
   * The format every card test plays in (CONTENT_PLAN section 10: the one-age window `w1.<age>` and the
   * two-age window ending in the card's age). Omitted: the card's Standard window (`cardFormat`).
   */
  cardFormat?: FormatId;
  /**
   * G1's reading (DESIGN A18.17.14, the lead's decision of 2026-12-21; signature drop runs only): each tested card's
   * row is also played on the live content's rules (the `live` variant) in the same window, on the same seeds and
   * plans, and the card passes when its row is within the bound of 0 or within the bound of its live row (the 95% CI
   * of the paired difference). A unit the live content lacks (a new card, the Legion) is held to 0, and so is a
   * situational power row (A2.9.12).
   */
  liveRows?: boolean;
  /**
   * A content variant every job but the live rows plays (signature drop runs only; `tools/signatures/variants.ts`).
   * G1's probe of a changed baseline card through a card the drop also changed: `revert.<card>` plays today's card
   * on the drop's content (A18.17.14's G1 note: today's Shield Bearer for the Hoplite), its live row the live game.
   */
  variant?: string;
  /**
   * G1's self probe (PLAN-2 8.1 item 3, the Carbineer, 2026-12-25): each baseline card in `cards` is played as today's
   * card in its own slot (the `today.<card>` twin) against the drop's baseline, judged against 0; no live row (it would
   * be a mirror). Not with `variant`.
   */
  todaySelf?: boolean;
  /**
   * The Mint option (ECON-MEASURE): every bot plan carries its age's Mint in the Fort slot, so tier III and up build it
   * under the AI's own rules (queue item 42 A4). Unset: on exactly when the content holds Mints (`--mint`), so a Mint run
   * fields the Mint and any other run plays as before; `false` plays the Mint content with empty Fort slots (the plans
   * of before). The live rows (G1) keep their plain plans: the reference content has no Mint.
   */
  mint?: boolean;
  onProgress?: (done: number, total: number) => void;
}

/** Whether a balance run fields the Mint (see {@link BalanceOptions.mint}). */
export function balanceMint(o: Pick<BalanceOptions, 'mint'>, content: CompiledContent): boolean {
  if (o.mint === true && !hasMintContent(content)) throw new Error('balance: the Mint option needs the Mint content (--mint)');
  return o.mint ?? hasMintContent(content);
}

/** A2.14 run sizes: full 2,000 matches per card (±3), smoke 400 (±6). */
export function balanceDefaults(mode: BalanceMode): Omit<BalanceOptions, 'workers' | 'onProgress'> {
  return mode === 'full'
    ? { mode, pairsPerCard: 1000, mirrorMatches: 2000, cards: null, tier: 5, level: 7, seed: 1, bound: 3, mirror: true, mirrorFormats: ['short', 'standard', 'full'], scenarios: true }
    : { mode, pairsPerCard: 200, mirrorMatches: 200, cards: null, tier: 5, level: 7, seed: 1, bound: 6, mirror: true, mirrorFormats: ['short', 'standard'], scenarios: true };
}

/** DESIGN A2.14 target numbers as set by A18.12 for age windows (seconds, percent). */
export const TARGETS = {
  /** A18.3.4 / A18.12: medians 7:00 / 10:30 / 15:00, 80% of matches in 5:30-8:30 / 8:30-12:30 / 12:00-17:00. */
  shortMedian: { value: 420, tolerance: 30 },
  shortWindow: { lo: 330, hi: 510, minShare: 80 },
  standardMedian: { value: 630, tolerance: 30 },
  standardWindow: { lo: 510, hi: 750, minShare: 80 },
  fullMedian: { value: 900, tolerance: 45 },
  fullWindow: { lo: 720, hi: 1020, minShare: 80 },
  /** A18.12: Final Bell ≤ 10% of Short Wars, ≤ 8% of Standard Wars, ≤ 5% of Full Wars. */
  finalBellMaxPct: { short: 10, standard: 8, full: 5 },
  /** A17.14: first clash (the first unit-on-unit hit) median 0:11-0:16 on the 2,000 lu lane. */
  firstClash: { lo: 11, hi: 16 },
  /** A18.3.1: median stay in each position of the window (1st to 6th), Balanced mirror. */
  stays: [
    [60, 75],
    [90, 105],
    [95, 110],
    [100, 115],
    [105, 120],
    [110, 125],
  ] as readonly (readonly [number, number])[],
  /** A18.3.1: no age after the first under 75 s (median). */
  minLaterStay: 75,
  /** A18.12: the winner's evolve lead at the 3rd evolve, median ≤ 30 s. */
  evolveLeadMax: 30,
  /** A18.12: research takes 15-25% of the gold; 5-8 items per side in a Standard War (median). */
  researchShare: { lo: 15, hi: 25 },
  researchItems: { lo: 5, hi: 8 },
  /** Queue item 12 prototype (addendum A.7 go/no-go 2): upgrade share 20-30% Standard, 15-25% Short; 10-16 buys. */
  upgradeShare: { lo: 20, hi: 30 },
  upgradeShareShort: { lo: 15, hi: 25 },
  upgradePurchases: { lo: 10, hi: 16 },
  /** Side 0's score in the mirror, its seeds paired with the bots' streams swapped (F1d). */
  firstMover: { lo: 47, hi: 53 },
  baseKill: { lo: 40, hi: 60 },
  /** A2.9.12 power gates on the tier V mirror. */
  power: {
    goldShare: { lo: 8, hi: 16 },
    killShare: { lo: 5, hi: 12 },
    armyShareMax: 40,
    largestCastMax: 350,
    castsPerStay: { lo: 1.5, hi: 3.5 },
    staysWithCastMin: 70,
    fieldStaysMin: 50,
    valuePerGold: { lo: 1.2, hi: 2.0 },
  },
} as const;

/**
 * A2.9.12 situational setups: Flak is gated against its age's air Epic, Suppress against a 4-turret Hold
 * opponent; every other power (controls included) on the baseline, head to head.
 */
export type Situation = { kind: 'airEpic'; plan: Plan } | { kind: 'turtle' };

export function situationOf(content: CompiledContent, card: CardId, deck = 5): Situation | null {
  const pw = content.powers[card];
  if (!pw) return null;
  if (pw.family === 'suppress') return { kind: 'turtle' };
  if (pw.family !== 'flak') return null;
  const air = unitsOfAge(content, pw.age).find((u) => u.rarity === 'epic' && u.tags.includes('air'));
  const plan = clonePlan(baselinePlan(content, deck));
  const l = plan[pw.age];
  // The Support Rare slot (the baseline's fifth troop slot) holds the air Epic.
  if (air && l) l.units[4] = air.id;
  return { kind: 'airEpic', plan };
}

const TICKS_PER_SEC = 20;

/** The named format family of a mirror (`short`, `standard`, `full`). */
function family(f: FormatId): 'short' | 'standard' | 'full' {
  return f.startsWith('full') ? 'full' : f.startsWith('standard') ? 'standard' : 'short';
}

/**
 * The Standard window a card is tested in (A18.3.4): the 5-age window that holds the card's age, at its
 * second position where possible (so the card plays from the first evolve on).
 */
export function cardFormat(content: CompiledContent, age: AgeId): FormatId {
  const ages = agesOf(content);
  const i = Math.max(0, ages.indexOf(age));
  const start = Math.max(0, Math.min(i - 1, ages.length - 5));
  const key = start === 0 ? 'standard' : `standard.${ages[start]}`;
  return content.formats[key] ? key : 'standard';
}

function botSeat(tier: number, seedSide?: Side): MatchJob['seats'][number] {
  return { kind: 'bot', generalId: BALANCED_GENERAL, tier, ...(seedSide === undefined ? {} : { seedSide }) };
}

/** The tested cards: `cards` (baseline members are reported as control) or every non-baseline card. */
export function selectTests(content: CompiledContent, cards: CardId[] | null, deck = 5): CardTest[] {
  return cards ? cards.map((c) => cardTest(content, c, deck)) : allCardTests(content, deck);
}

/** A self probe's test: the baseline with today's `t.card` (its twin) in the card's own slot (see `todaySelf`). */
export function todaySelfTest(content: CompiledContent, t: CardTest, deck = 5): CardTest {
  if (!t.inBaseline || t.kind !== 'unit') throw new Error(`--today-self: ${t.card} is not a baseline unit card`);
  const plan = clonePlan(baselinePlan(content, deck));
  const l = plan[t.age] as Loadout;
  l.units = l.units.map((c) => (c === t.card ? todayTwin(t.card) : c));
  return { ...t, inBaseline: false, replaces: t.card, plan };
}

/** Whether a test is a self probe (today's card in its own slot). */
const isSelfProbe = (t: Pick<CardTest, 'card' | 'replaces'>): boolean => t.replaces === t.card;

/** Builds every match job of a balance run, in a stable order. */
export function balanceJobs(content: CompiledContent, o: BalanceOptions, tests: readonly CardTest[]): MatchJob[] {
  const jobs: MatchJob[] = [];
  const base = baselinePlan(content, o.deck ?? 5);
  const seats: MatchJob['seats'] = [botSeat(o.tier), botSeat(o.tier)];
  // F1d (2026-12-24): a mirror seed's second game swaps the two bots' random streams (`BotProfile.seedSide`), so the
  // first-mover row reads the side and not the streams' luck: on 1,000 Standard seeds of release run 1 the bot holding
  // side 0's streams won 46.4% whichever side it played, and side 0 44.9% in single games, 48.5% ± 2.0 in pairs
  const swapped: MatchJob['seats'] = [botSeat(o.tier, 1), botSeat(o.tier, 0)];
  // a variant (a probe) is played by every job but the live rows
  const v = o.variant ? { variant: o.variant } : {};
  if (o.mirror) {
    for (const format of o.mirrorFormats) {
      for (let k = 0; k < o.mirrorMatches; k += 1) {
        const pair = { seed: o.seed + Math.trunc(k / 2), seats: k % 2 === 0 ? seats : swapped };
        jobs.push({ id: jobs.length, tag: `mirror.${format}`, format, level: o.level, plans: [base, base], subject: null, ...pair, ...v });
      }
    }
  }
  for (const t of tests) {
    if (t.inBaseline) continue;
    const format = o.cardFormat ?? cardFormat(content, t.age);
    // a self probe plays the twin's variant in every job of its row (and no live row)
    const tv = isSelfProbe(t) ? { variant: `today.${t.card}` } : v;
    const sit = situationOf(content, t.card, o.deck ?? 5);
    if (sit) {
      // The test plan and the baseline plan each meet the same opponent on the same seeds, on both sides.
      const opp: Plan = sit.kind === 'airEpic' ? sit.plan : base;
      const oppSeat: MatchJob['seats'][number] = sit.kind === 'turtle' ? { kind: 'proxy', proxy: 'turret_turtle' } : botSeat(o.tier);
      for (let k = 0; k < o.pairsPerCard; k += 1) {
        const seed = o.seed + k;
        for (const [tag, plan] of [
          [`card.${t.card}`, t.plan],
          [`ctrl.${t.card}`, base],
        ] as const) {
          jobs.push({ id: jobs.length, tag, seed, format, level: o.level, plans: [plan, opp], seats: [botSeat(o.tier), oppSeat], subject: 0, ...tv });
          jobs.push({ id: jobs.length, tag, seed, format, level: o.level, plans: [opp, plan], seats: [oppSeat, botSeat(o.tier)], subject: 1, ...tv });
        }
      }
      continue;
    }
    for (let k = 0; k < o.pairsPerCard; k += 1) {
      const seed = o.seed + k;
      jobs.push({ id: jobs.length, tag: `card.${t.card}`, seed, format, level: o.level, plans: [t.plan, base], seats, subject: 0, ...tv });
      jobs.push({ id: jobs.length, tag: `card.${t.card}`, seed, format, level: o.level, plans: [base, t.plan], seats, subject: 1, ...tv });
    }
    if (isSelfProbe(t)) continue;
    // G1's reading: the same row on the reference content's rules (same window, seeds and plans; the live content
    // for drop 1, drop 1's for drop 2: `referenceContent`)
    if (o.liveRows === true && referenceContent(signatureDrop()).units[t.card] !== undefined) {
      for (let k = 0; k < o.pairsPerCard; k += 1) {
        const seed = o.seed + k;
        jobs.push({ id: jobs.length, tag: `live.card.${t.card}`, seed, format, level: o.level, plans: [t.plan, base], seats, subject: 0, variant: 'live' });
        jobs.push({ id: jobs.length, tag: `live.card.${t.card}`, seed, format, level: o.level, plans: [base, t.plan], seats, subject: 1, variant: 'live' });
      }
    }
  }
  return balanceMint(o, content) ? withMintJobs(content, jobs) : jobs;
}

/** The Mint option: every plan of every job but the live rows with its ages' Mints in the Fort slot (one copy per plan). */
function withMintJobs(content: CompiledContent, jobs: MatchJob[]): MatchJob[] {
  const minted = new Map<Plan, Plan>();
  const mint = (p: Plan): Plan => {
    let m = minted.get(p);
    if (!m) {
      m = withMintPlan(content, p);
      minted.set(p, m);
    }
    return m;
  };
  return jobs.map((j) => (j.variant === 'live' ? j : { ...j, plans: [mint(j.plans[0]), mint(j.plans[1])] }));
}

export interface MirrorStats {
  format: FormatId;
  matches: number;
  medianSec: number;
  p10Sec: number;
  p90Sec: number;
  /** Share of matches inside the format's 80% band (A18.3.4). */
  withinWindowPct: number;
  /** Median stay per window position (1st, 2nd, ...), seconds, both sides pooled (A18.3.1). */
  stayMedianSec: number[];
  staySamples: number[];
  /** Median of the winner's lead at the 3rd evolve (A18.12), seconds; NaN below 3 evolves. */
  evolveLeadSec: number;
  evolveLeadSamples: number;
  /** Research gold as a share of all gold earned (A18.12), percent. */
  researchSharePct: number;
  /** Median research items started per side (A18.12). */
  researchItems: number;
  /**
   * Queue item 12 prototype (`--upgrades 1`, addendum A.7): Council and turret-rank gold as a share of all gold
   * earned, percent, and the median purchases (picks started plus turret ranks) per side. Absent off the switch.
   */
  upgradeSharePct?: number;
  purchases?: number;
  /** Item 12 A.7 gate 5: how often each side of every Council pair and the turret fork was taken. Absent off the switch. */
  pickPairs?: PickPair[];
  finalBellPct: number;
  /** Median seconds of evolve n (index 0 = first evolve), both sides pooled. */
  evolveMedianSec: number[];
  evolveSamples: number[];
  firstMover: Estimate;
  turretSharePct: number;
  kills: number;
  draws: number;
  /** Median seconds to the first unit-on-unit hit (A17.14), over matches that had one. */
  firstClashSec: number;
  firstClashSamples: number;
  /** Share of contact samples with the contact point between the turret covers (A17.14, reported). */
  contactMiddlePct: number;
  /** A2.9.12 power metrics, both sides pooled; null when the summaries carry none. */
  power: PowerSummary | null;
}

export function mirrorStats(format: FormatId, ms: readonly MatchSummary[], content: CompiledContent = gameContent): MirrorStats {
  const lengths = ms.map((m) => m.ticks / TICKS_PER_SEC);
  const evolves: number[][] = [];
  for (const m of ms) {
    for (const s of m.sides) {
      s.evolveTicks.forEach((t, i) => {
        (evolves[i] ??= []).push(t / TICKS_PER_SEC);
      });
    }
  }
  let side0 = 0;
  let turret = 0;
  let kills = 0;
  let draws = 0;
  for (const m of ms) {
    side0 += m.winner === null ? 0.5 : m.winner === 0 ? 1 : 0;
    if (m.winner === null) draws += 1;
    const k = totalKills(m);
    turret += k.turret;
    kills += Object.values(k).reduce((a, b) => a + b, 0);
  }
  // A18.3.1 stays: the time from arriving in a position (0:00 for the first) to pressing Evolve out of it.
  const stays: number[][] = [];
  const leads: number[] = [];
  let researchGold = 0;
  let rankGold = 0;
  let goldEarned = 0;
  const items: number[] = [];
  const buys: number[] = [];
  for (const m of ms) {
    for (const s of m.sides) {
      let from = 0;
      s.evolveTicks.forEach((t, i) => {
        (stays[i] ??= []).push((t - from) / TICKS_PER_SEC);
        from = t;
      });
      researchGold += s.researchGold ?? 0;
      rankGold += s.rankGold ?? 0;
      goldEarned += s.goldEarned ?? 0;
      items.push(s.research?.length ?? 0);
      buys.push((s.research?.length ?? 0) + (s.ranks ?? 0));
    }
    if (m.winner !== null) {
      const w = m.sides[m.winner].evolveTicks[2];
      if (w !== undefined) leads.push(((m.sides[m.winner === 0 ? 1 : 0].evolveTicks[2] ?? m.ticks) - w) / TICKS_PER_SEC);
    }
  }
  const band = TARGETS[`${family(format)}Window`];
  return {
    format,
    matches: ms.length,
    medianSec: median(lengths),
    p10Sec: quantile(lengths, 0.1),
    p90Sec: quantile(lengths, 0.9),
    withinWindowPct: shareWithin(lengths, band.lo, band.hi) * 100,
    stayMedianSec: stays.map((xs) => median(xs)),
    staySamples: stays.map((xs) => xs.length),
    evolveLeadSec: median(leads),
    evolveLeadSamples: leads.length,
    researchSharePct: goldEarned > 0 ? (researchGold * 100) / goldEarned : Number.NaN,
    researchItems: median(items),
    ...(upgradesOn()
      ? {
          upgradeSharePct: goldEarned > 0 ? ((researchGold + rankGold) * 100) / goldEarned : Number.NaN,
          purchases: median(buys),
          pickPairs: pickPairs(
            ms.flatMap((m) => m.sides),
            content,
            gameContent,
          ),
        }
      : {}),
    finalBellPct: ms.length ? (ms.filter((m) => m.finalBell).length * 100) / ms.length : Number.NaN,
    evolveMedianSec: evolves.map((xs) => median(xs)),
    evolveSamples: evolves.map((xs) => xs.length),
    firstMover: proportion(side0, ms.length),
    turretSharePct: kills > 0 ? (turret * 100) / kills : Number.NaN,
    kills,
    draws,
    ...clashAndContact(ms),
    power: ms.some((m) => m.sides.some((x) => x.power)) ? powerSummary(content, ms.flatMap((m) => m.sides)) : null,
  };
}

function clashAndContact(ms: readonly MatchSummary[]): Pick<MirrorStats, 'firstClashSec' | 'firstClashSamples' | 'contactMiddlePct'> {
  const clashes = ms.flatMap((m) => (m.firstClashTick === null || m.firstClashTick === undefined ? [] : [m.firstClashTick / TICKS_PER_SEC]));
  let samples = 0;
  let middle = 0;
  for (const m of ms) {
    samples += m.contact?.samples ?? 0;
    middle += m.contact?.middle ?? 0;
  }
  return { firstClashSec: median(clashes), firstClashSamples: clashes.length, contactMiddlePct: samples > 0 ? (middle * 100) / samples : Number.NaN };
}

/**
 * The A2.14 mirror targets. Every one is a statistic over matches (or over the evolves that happened),
 * so each needs `MIN_SAMPLES` of them to pass (docs/decisions.md WP12, gating).
 */
export function mirrorChecks(s: MirrorStats): Check[] {
  const f = s.format;
  const fam = family(f);
  const checks: Check[] = [];
  const clock = (v: number): string => fmtClock(v);
  const matches = (c: Check): Check => requireSamples(c, s.matches);
  const name = fam === 'full' ? 'Full' : fam === 'standard' ? 'Standard' : 'Short';
  const t = TARGETS[`${fam}Median`];
  const w = TARGETS[`${fam}Window`];
  checks.push(matches(rangeCheck(`mirror.${f}.median`, `${name} War median length`, s.medianSec, t.value - t.tolerance, t.value + t.tolerance, { target: `${clock(t.value)} ± ${t.tolerance} s (A18.12)`, show: clock })));
  checks.push(
    matches(
      rangeCheck(`mirror.${f}.window`, `${name} War matches between ${fmtClock(w.lo)} and ${fmtClock(w.hi)}`, s.withinWindowPct, w.minShare, 100, {
        target: `≥ ${w.minShare}%`,
        show: (v) => fmtPct(v),
      }),
    ),
  );
  const bellMax = TARGETS.finalBellMaxPct[fam];
  checks.push(matches(maxCheck(`mirror.${f}.finalBell`, `${name} War Final Bell rate`, s.finalBellPct, bellMax, { target: `≤ ${bellMax}% (A18.12)`, show: (v) => fmtPct(v) })));
  const fc = TARGETS.firstClash;
  checks.push(
    requireSamples(
      rangeCheck(`mirror.${f}.firstClash`, `${name} War first clash (median)`, s.firstClashSec, fc.lo, fc.hi, { target: `${clock(fc.lo)}-${clock(fc.hi)} (A17.14)`, show: clock }),
      s.firstClashSamples,
    ),
  );
  checks.push(infoCheck(`info.${f}.contactMiddle`, `${name} War contact between the turret covers`, fmtPct(s.contactMiddlePct), 'share of seconds with a contact point (A17.14, reported)'));
  // A18.3.1: the stay in each position of the window; no age after the first under 75 s.
  s.stayMedianSec.forEach((got, i) => {
    const band = TARGETS.stays[i];
    if (!band) return;
    const n = s.staySamples[i] ?? 0;
    // The first stay is gated in every format, the later ones in Standard and Full War (Short reports them).
    if (i === 0 || fam !== 'short') {
      checks.push(
        requireSamples(
          rangeCheck(`mirror.${f}.stay${i + 1}`, `${name} War stay in position ${i + 1} (median)`, got, band[0], band[1], { target: `${clock(band[0])}-${clock(band[1])} (A18.3.1)`, show: clock }),
          n,
        ),
      );
    } else {
      checks.push(infoCheck(`info.${f}.stay${i + 1}`, `${name} War stay in position ${i + 1} (median)`, clock(got), `${clock(band[0])}-${clock(band[1])} (A18.3.1)`));
    }
    if (i > 0) {
      checks.push(
        requireSamples(
          rangeCheck(`mirror.${f}.stay${i + 1}.min`, `${name} War stay in position ${i + 1} is not under 75 s`, got, TARGETS.minLaterStay, Number.POSITIVE_INFINITY, { target: `≥ ${clock(TARGETS.minLaterStay)} (A18.3.1)`, show: clock }),
          n,
        ),
      );
    }
  });
  if (fam !== 'short') {
    checks.push(
      requireSamples(
        maxCheck(`mirror.${f}.evolveLead`, `${name} War: the winner's lead at the 3rd evolve (median)`, s.evolveLeadSec, TARGETS.evolveLeadMax, { target: `≤ ${TARGETS.evolveLeadMax} s (A18.12)`, show: (v) => `${fmtNum(v, 1)} s` }),
        s.evolveLeadSamples,
      ),
    );
  }
  if (s.upgradeSharePct !== undefined && s.purchases !== undefined) {
    // queue item 12 prototype (addendum A.7, go/no-go 2): Council and turret ranks take about a quarter of the gold
    const us = fam === 'short' ? TARGETS.upgradeShareShort : TARGETS.upgradeShare;
    checks.push(matches(rangeCheck(`mirror.${f}.upgradeShare`, `${name} War: upgrade share of gold (Council and turret ranks)`, s.upgradeSharePct, us.lo, us.hi, { target: `${us.lo}-${us.hi}% (item 12 A.7)`, show: (v) => fmtPct(v) })));
    if (fam === 'standard') {
      const pu = TARGETS.upgradePurchases;
      checks.push(matches(rangeCheck(`mirror.${f}.purchases`, 'Standard War: upgrade purchases per side (median)', s.purchases, pu.lo, pu.hi, { target: `${pu.lo}-${pu.hi} (item 12 A.7)`, show: (v) => fmtNum(v, 1) })));
    } else checks.push(infoCheck(`info.${f}.purchases`, `${name} War: upgrade purchases per side (median)`, fmtNum(s.purchases, 1), 'reported'));
    // gate 5: each side of every new pair and the turret fork taken at least a quarter of the times its rank is bought
    const judged = (s.pickPairs ?? []).filter((p) => p.isNew && p.counts[0] + p.counts[1] >= PICK_PAIR_MIN_BUYS);
    if (judged.length > 0) {
      const worst = judged.reduce((a, b) => (minorSharePct(b) < minorSharePct(a) ? b : a));
      const side = worst.counts[0] <= worst.counts[1] ? worst.ids[0] : worst.ids[1];
      checks.push(
        matches(
          rangeCheck(`mirror.${f}.pickBalance`, `${name} War: the least-taken side of a new pair or the turret fork (${side}, ${worst.key})`, minorSharePct(worst), PICK_SIDE_MIN_PCT, 100, {
            target: `≥ ${PICK_SIDE_MIN_PCT}% on every pair bought ${PICK_PAIR_MIN_BUYS}+ times (item 12 A.7 gate 5)`,
            show: (v) => fmtPct(v),
          }),
        ),
      );
    }
  }
  const rs = TARGETS.researchShare;
  checks.push(matches(rangeCheck(`mirror.${f}.researchShare`, `${name} War: research share of gold`, s.researchSharePct, rs.lo, rs.hi, { target: `${rs.lo}-${rs.hi}% (A18.12)`, show: (v) => fmtPct(v) })));
  if (fam === 'standard') {
    const ri = TARGETS.researchItems;
    checks.push(matches(rangeCheck(`mirror.${f}.researchItems`, 'Standard War: research items per side (median)', s.researchItems, ri.lo, ri.hi, { target: `${ri.lo}-${ri.hi} (A18.12)`, show: (v) => fmtNum(v, 1) })));
  } else {
    checks.push(infoCheck(`info.${f}.researchItems`, `${name} War: research items per side (median)`, fmtNum(s.researchItems, 1), 'reported'));
  }
  if (fam === 'standard' || fam === 'full') {
    const fm = TARGETS.firstMover;
    checks.push(
      requireSamples(
        rangeCheck(`mirror.${f}.firstMover`, `${name} War first-mover advantage (side 0 score)`, s.firstMover.value, fm.lo, fm.hi, { target: `${fm.lo}-${fm.hi}%`, show: () => fmtEstimate(s.firstMover, 1, '%') }),
        s.matches,
      ),
    );
    // A16.5: turret share of kills is reported only.
    checks.push(infoCheck(`info.${f}.turretShare`, `${name} War turret share of kills`, fmtPct(s.turretSharePct), 'reported only (A16.5)'));
  }
  if (s.power) checks.push(...powerChecks(f, name, s.power, s.matches));
  return checks;
}

/** The A2.9.12 power gates of one mirror format. */
export function powerChecks(f: FormatId, name: string, p: PowerSummary, matches: number): Check[] {
  const T = TARGETS.power;
  const out: Check[] = [];
  const m = (c: Check): Check => requireSamples(c, matches);
  const pct = (v: number): string => fmtPct(v);
  out.push(m(rangeCheck(`mirror.${f}.power.goldShare`, `${name} War: power share of gold`, p.goldSharePct, T.goldShare.lo, T.goldShare.hi, { target: `${T.goldShare.lo}-${T.goldShare.hi}% (A2.9.12)`, show: pct })));
  out.push(
    m(rangeCheck(`mirror.${f}.power.killShare`, `${name} War: power share of enemy value killed`, p.killSharePct, T.killShare.lo, T.killShare.hi, { target: `${T.killShare.lo}-${T.killShare.hi}% (A2.9.12)`, show: pct })),
  );
  out.push(
    requireSamples(
      maxCheck(`mirror.${f}.power.armyShare`, `${name} War: enemy army value touched by one cast (army ≥ 750, p50)`, p.armyShareP50, T.armyShareMax, { target: `≤ ${T.armyShareMax}% (A2.9.12)`, show: pct }),
      p.armyShareSamples,
    ),
  );
  out.push(
    requireSamples(
      maxCheck(`mirror.${f}.power.largestCast`, `${name} War: largest single cast, card value killed (p99)`, p.largestCastP99, T.largestCastMax, {
        target: `≤ ${T.largestCastMax} (A2.9.12)`,
        show: (v) => `${fmtNum(v, 0)} (max ${fmtNum(p.largestCastMax, 0)})`,
      }),
      p.casts,
    ),
  );
  out.push(
    requireSamples(
      rangeCheck(`mirror.${f}.power.castsPerStay`, `${name} War: casts per side per age stay (median)`, p.castsPerStayMedian, T.castsPerStay.lo, T.castsPerStay.hi, {
        target: `${T.castsPerStay.lo}-${T.castsPerStay.hi} (A2.9.12)`,
        show: (v) => `${fmtNum(v, 1)} (mean ${fmtNum(p.castsPerStayMean, 2)})`,
      }),
      p.stays,
    ),
  );
  out.push(requireSamples(rangeCheck(`mirror.${f}.power.staysWithCast`, `${name} War: age stays with a cast`, p.staysWithCastPct, T.staysWithCastMin, 100, { target: `≥ ${T.staysWithCastMin}% (A2.9.12)`, show: pct }), p.stays));
  out.push(
    requireSamples(rangeCheck(`mirror.${f}.power.fieldStays`, `${name} War: age stays with a Field cast`, p.staysWithFieldCastPct, T.fieldStaysMin, 100, { target: `≥ ${T.fieldStaysMin}% (A2.9.12)`, show: pct }), p.stays),
  );
  out.push(
    requireSamples(
      rangeCheck(`mirror.${f}.power.valuePerGold`, `${name} War: value per gold of damaging casts (median)`, p.valuePerGoldMedian, T.valuePerGold.lo, T.valuePerGold.hi, {
        target: `${T.valuePerGold.lo}-${T.valuePerGold.hi} (A2.9.12)`,
        show: (v) => fmtNum(v, 2),
      }),
      p.valuePerGoldSamples,
    ),
  );
  out.push(infoCheck(`info.${f}.power.castsPerMatch`, `${name} War: casts per side per match (median)`, fmtNum(p.castsPerMatchMedian, 1), 'reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26)'));
  return out;
}

export interface CardResult {
  card: CardId;
  age: AgeId;
  kind: CardTest['kind'];
  rarity: string;
  inBaseline: boolean;
  replaces: CardId | null;
  matches: number;
  winRatePct: number;
  delta: Estimate;
  verdict: Check['verdict'];
  /** G1's reading (`liveRows`): the card's row on the live content's rules, and the drop's row minus it per seed. */
  live?: { delta: Estimate; diff: Estimate };
  /**
   * Spotting shots a match by the side that plays the card's plan (`projectileFired.spotted`), on content with Spotting
   * (drop 2's `economy.spotting`), and on its live row when it has one (PLAN-2 8.1 item 9: under one a match, the Flare
   * Spotter's range changes).
   */
  spotted?: { drop: number; live?: number };
}

/** Spotting shots a match by the side that plays the subject plan (0 when no match). */
export function spottedPerMatch(rs: readonly JobResult[]): number {
  if (rs.length === 0) return 0;
  return rs.reduce((a, r) => a + (r.subject === null ? 0 : (r.summary.sides[r.subject].spottedShots ?? 0)), 0) / rs.length;
}

/**
 * One row's results minus another's, paired by seed (points): per seed, the subject's mean score in `a` minus its mean
 * score in `b`. A2.9.12's situational delta (the test plan minus the control plan) and G1's drop row minus its live
 * row both read this way.
 */
export function rowDiff(a: readonly JobResult[], b: readonly JobResult[]): Estimate {
  const bySeed = (rs: readonly JobResult[]): Map<number, number> => {
    const m = new Map<number, number[]>();
    for (const r of rs) {
      if (r.subject === null) continue;
      const list = m.get(r.summary.seed) ?? [];
      list.push(r.summary.winner === null ? 0.5 : r.summary.winner === r.subject ? 1 : 0);
      m.set(r.summary.seed, list);
    }
    return new Map([...m].map(([k, xs]) => [k, xs.reduce((x, y) => x + y, 0) / xs.length]));
  };
  const x = bySeed(a);
  const y = bySeed(b);
  const diffs: number[] = [];
  for (const [seed, v] of [...x].sort((p, q) => p[0] - q[0])) {
    const w = y.get(seed);
    if (w !== undefined) diffs.push(v - w);
  }
  return meanDiff(diffs);
}

/** A2.9.12 situational delta: per seed, the test plan's mean score minus the control plan's (points). */
export function situationalDelta(test: readonly JobResult[], ctrl: readonly JobResult[]): Estimate {
  return rowDiff(test, ctrl);
}

/**
 * G1's check of a changed card (DESIGN A18.17.14: the lead's reading of 2026-12-21 and judging rule of 2026-12-23).
 * Each of its two readings, the row against 0 and the paired difference from its live row, passes when its estimate
 * lies within ±bound and its 95% CI within ±2 × bound (`estimateWithinCheck`); the card passes when either does. A
 * card the live content lacks (the Legion) has only the first reading. Both rows and the difference are reported.
 */
export function g1Check(card: string, metric: string, delta: Estimate, live: { delta: Estimate; diff: Estimate } | null, bound: number): Check {
  const vs0 = estimateWithinCheck(`card.${card}`, metric, delta, bound);
  const clauses = `estimate within ±${bound} points and its 95% CI within ±${2 * bound}`;
  if (!live) {
    return { ...vs0, target: `${clauses}, of 0 (not on the live content: held to 0)`, note: [vs0.note, 'not on the live content: held to 0'].filter((x) => x).join('; ') };
  }
  const vsLive = estimateWithinCheck(`card.${card}.vsLive`, metric, live.diff, bound);
  const pass = vs0.verdict === 'pass' || vsLive.verdict === 'pass';
  const why = vs0.verdict === 'pass' ? 'passes against 0' : 'passes against its live row';
  const notes = [vs0.note && `against 0: ${vs0.note}`, vsLive.note && `drop − live: ${vsLive.note}`].filter((x) => x);
  return {
    id: `card.${card}`,
    metric,
    target: `${clauses}, of 0 or of its live row (paired seeds)`,
    value: `${fmtEstimate(delta, 1, ' pts')}; live ${fmtEstimate(live.delta, 1, ' pts')}; drop − live ${fmtEstimate(live.diff, 1, ' pts')}`,
    verdict: pass ? 'pass' : 'fail',
    ...(pass ? { note: why } : notes.length > 0 ? { note: notes.join('; ') } : {}),
  };
}

/** Pair scores per seed for one card: mean of the subject's two scores. */
export function pairScores(results: readonly JobResult[]): number[] {
  const bySeed = new Map<number, number[]>();
  for (const r of results) {
    if (r.subject === null) continue;
    const m = r.summary;
    const score = m.winner === null ? 0.5 : m.winner === r.subject ? 1 : 0;
    const list = bySeed.get(m.seed) ?? [];
    list.push(score);
    bySeed.set(m.seed, list);
  }
  return [...bySeed.keys()].sort((a, b) => a - b).map((k) => {
    const xs = bySeed.get(k) as number[];
    return xs.reduce((a, b) => a + b, 0) / xs.length;
  });
}

export interface DamagePerGold {
  card: CardId;
  age: AgeId;
  damage: number;
  gold: number;
  perGold: number;
}

/** Whole damage per gold per card over every side of every match (A2.14: reported per age). */
export function damagePerGold(content: CompiledContent, ms: readonly MatchSummary[]): DamagePerGold[] {
  const dmg = new Map<CardId, number>();
  const gold = new Map<CardId, number>();
  for (const m of ms) {
    for (const s of m.sides) {
      for (const [c, d] of Object.entries(s.damage)) dmg.set(c, (dmg.get(c) ?? 0) + d);
      for (const [c, g] of Object.entries(s.spent)) gold.set(c, (gold.get(c) ?? 0) + g);
    }
  }
  const out: DamagePerGold[] = [];
  for (const [card, g] of gold) {
    const def = content.units[card] ?? content.turrets[card];
    if (!def || g <= 0) continue;
    const d = (dmg.get(card) ?? 0) / 100;
    out.push({ card, age: def.age, damage: d, gold: g, perGold: d / g });
  }
  const order = agesOf(content);
  return out.sort((a, b) => order.indexOf(a.age) - order.indexOf(b.age) || b.perGold - a.perGold);
}

export interface PowerUse {
  power: CardId;
  casts: number;
  unitsHitPerCast: number;
  /** A2.9.12 per cast: mean card value killed, mean value per gold (kills × 1.3 ÷ cost), casts that killed nothing. */
  killMean?: number;
  valuePerGold?: number;
  zeroKillPct?: number;
}

export function powerUse(ms: readonly MatchSummary[]): PowerUse[] {
  const acc = new Map<CardId, { casts: number; hit: number }>();
  for (const m of ms) {
    for (const s of m.sides) {
      for (const [p, v] of Object.entries(s.powers)) {
        const a = acc.get(p) ?? { casts: 0, hit: 0 };
        a.casts += v.casts;
        a.hit += v.unitsHit;
        acc.set(p, a);
      }
    }
  }
  const rows = new Map<CardId, PowerRow>(powerRows(ms.flatMap((m) => m.sides)).map((r) => [r.power, r]));
  return [...acc.entries()]
    .map(([power, a]) => {
      const r = rows.get(power);
      return { power, casts: a.casts, unitsHitPerCast: a.casts ? a.hit / a.casts : 0, ...(r ? { killMean: r.killMean, valuePerGold: r.valuePerGoldMean, zeroKillPct: r.zeroKillPct } : {}) };
    })
    .sort((a, b) => a.power.localeCompare(b.power));
}

export interface BalanceData {
  bots: { source: string; reason: string | null };
  mirrors: MirrorStats[];
  cards: CardResult[];
  baseKill: ReturnType<typeof baseTimeToKill>[];
  powerCoverage: NonNullable<ReturnType<typeof powerCoverage>>[];
  /** The static per-power checks by family (A2.9.6). */
  powerBudgets?: PowerBudget[];
  damagePerGold: DamagePerGold[];
  powerUse: PowerUse[];
  matches: number;
  avgMatchMs: number;
}

/** Scenario checks: base time to kill and the static per-power checks by family (no bots needed). */
export function scenarioChecks(content: CompiledContent): { checks: Check[]; baseKill: BalanceData['baseKill']; coverage: BalanceData['powerCoverage']; budgets: PowerBudget[] } {
  const checks: Check[] = [];
  const baseKill = agesOf(content).map((age) => baseTimeToKill(content, age));
  for (const b of baseKill) {
    checks.push(
      rangeCheck(`scenario.baseKill.${b.age}`, `Base time to kill, ${b.age} (60 pop of L1 Commons)`, b.seconds, TARGETS.baseKill.lo, TARGETS.baseKill.hi, {
        target: `${TARGETS.baseKill.lo}-${TARGETS.baseKill.hi} s`,
        show: (v) => (Number.isFinite(v) ? `${v.toFixed(1)} s` : 'base not destroyed'),
      }),
    );
  }
  const coverage = Object.values(content.powers)
    .map((p) => powerCoverage(content, p))
    .filter((x): x is NonNullable<typeof x> => x !== null);
  // A2.9.6: each family has its own target (Flak against its age's air Epic, strikes against the Heavy
  // and Epic, controls in disabled unit-seconds, buffs in shields and heals), with the sim's pulse counts.
  const budgets = Object.values(content.powers).map((p) => powerBudget(content, p));
  for (const b of budgets) {
    checks.push({ id: `scenario.power.${b.power}`, metric: `Power budget, ${b.power} (${b.family})`, target: b.target, value: b.value, verdict: b.pass ? 'pass' : 'fail' });
  }
  return { checks, baseKill, coverage, budgets };
}

/** Plays a balance run and returns the report (no files written). */
export async function runBalance(o: BalanceOptions, content: CompiledContent = gameContent): Promise<Report<BalanceData>> {
  if (o.todaySelf === true && o.variant) throw new Error('balance: --today-self does not take a --variant');
  const picked = selectTests(content, o.cards, o.deck ?? 5);
  const tests = o.todaySelf === true ? picked.map((t) => (t.inBaseline ? todaySelfTest(content, t, o.deck ?? 5) : t)) : picked;
  const params = {
    mode: o.mode,
    deck: o.deck ?? 5,
    pairsPerCard: o.pairsPerCard,
    matchesPerCard: o.pairsPerCard * 2,
    mirrorMatchesPerFormat: o.mirror ? o.mirrorMatches : 0,
    cards: o.cards ?? 'all outside the baseline',
    tier: o.tier,
    level: o.level,
    seed: o.seed,
    workers: o.workers,
    ciBound: o.bound,
    contentHash: content.hash,
    ...(o.variant ? { variant: o.variant } : {}),
    ...(o.todaySelf === true ? { todaySelf: true } : {}),
    ...(balanceMint(o, content) ? { mintPlans: true } : hasMintContent(content) ? { mintPlans: false } : {}),
  };
  const rep = startReport<BalanceData>('balance', 'Ageborn balance matrix (DESIGN A2.14)', params);
  const jobs = balanceJobs(content, o, tests);
  const run: RunOutcome = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const played = playedResults(run.results);
  const byTag = new Map<string, JobResult[]>();
  for (const r of played) {
    const list = byTag.get(r.tag) ?? [];
    list.push(r);
    byTag.set(r.tag, list);
  }

  const checks: Check[] = jobs.length > 0 ? [crashCheck('run.crashes', run.results)] : [];
  const notes: string[] = [];
  if (run.botSource !== 'src/ai' && jobs.length > 0) notes.push(`Bots: the scripted Balanced proxy stood in for the AI (${run.botReason ?? 'src/ai unavailable'}). Results do not judge balance.`);

  const mirrors: MirrorStats[] = [];
  if (o.mirror) {
    for (const f of o.mirrorFormats) {
      const s = mirrorStats(
        f,
        (byTag.get(`mirror.${f}`) ?? []).map((r) => r.summary),
        content,
      );
      mirrors.push(s);
      checks.push(...mirrorChecks(s));
    }
  }

  const cards: CardResult[] = [];
  for (const t of tests) {
    const rs = byTag.get(`card.${t.card}`) ?? [];
    const pairs = pairScores(rs);
    // A situational power: its plan's score minus the baseline plan's against the same opponent, per seed.
    const ctrl = byTag.get(`ctrl.${t.card}`);
    const delta = ctrl ? situationalDelta(rs, ctrl) : pairedDelta(pairs);
    let verdict: Check['verdict'] = 'info';
    const liveRs = o.liveRows === true ? byTag.get(`live.card.${t.card}`) : undefined;
    const live = liveRs && liveRs.length > 0 ? { delta: pairedDelta(pairScores(liveRs)), diff: rowDiff(rs, liveRs) } : null;
    if (!t.inBaseline) {
      const metric = `Win-rate delta, ${t.card} (${t.age} ${t.rarity} ${t.kind})`;
      const c = requireSamples(o.liveRows === true ? g1Check(t.card, metric, delta, live, o.bound) : ciWithinCheck(`card.${t.card}`, metric, delta, o.bound), delta.n);
      checks.push(c);
      verdict = c.verdict;
    }
    const wins = rs.reduce((a, r) => a + (r.summary.winner === null ? 0.5 : r.summary.winner === r.subject ? 1 : 0), 0);
    const spotted = content.economy.spotting ? { drop: spottedPerMatch(rs), ...(liveRs && liveRs.length > 0 ? { live: spottedPerMatch(liveRs) } : {}) } : null;
    cards.push({
      card: t.card,
      age: t.age,
      kind: t.kind,
      rarity: t.rarity,
      inBaseline: t.inBaseline,
      replaces: t.replaces,
      matches: rs.length,
      winRatePct: rs.length ? (wins * 100) / rs.length : Number.NaN,
      delta,
      verdict,
      ...(live ? { live } : {}),
      ...(spotted ? { spotted } : {}),
    });
  }
  const control = cards.filter((c) => c.inBaseline).map((c) => c.card);
  if (control.length > 0) notes.push(`Baseline cards (the control, measured by the Balanced mirror): ${control.join(', ')}.`);

  let baseKill: BalanceData['baseKill'] = [];
  let coverage: BalanceData['powerCoverage'] = [];
  let budgets: PowerBudget[] = [];
  // the content the drop-side jobs played (a probe's variant), for the scenarios and the damage table
  const variantContent = o.variant ? contentVariant(content, o.variant) : content;
  if (o.scenarios) {
    const sc = scenarioChecks(variantContent);
    checks.push(...sc.checks);
    baseKill = sc.baseKill;
    coverage = sc.coverage;
    budgets = sc.budgets;
  }

  // Situational control rows are not the game's baseline: they stay out of the damage and power tables.
  const all = played.filter((r) => !r.tag.startsWith('ctrl.') && !r.tag.startsWith('live.')).map((r) => r.summary);
  // a self probe's twin (`today.<card>`) is a card of its own in the damage table
  const twins = tests.filter(isSelfProbe).map((t) => contentVariant(content, `today.${t.card}`).units);
  const dpg = damagePerGold(twins.length > 0 ? { ...variantContent, units: Object.assign({}, variantContent.units, ...twins) as CompiledContent['units'] } : variantContent, all);
  const pu = powerUse(all);
  if (dpg.length > 0) checks.push(infoCheck('info.damagePerGold', 'Damage per gold per card', `${dpg.length} cards, see table`));
  const avgMatchMs = played.length ? played.reduce((a, r) => a + r.ms, 0) / played.length : 0;
  return rep.finish(
    checks,
    { bots: { source: run.botSource, reason: run.botReason }, mirrors, cards, baseKill, powerCoverage: coverage, powerBudgets: budgets, damagePerGold: dpg, powerUse: pu, matches: run.results.length, avgMatchMs },
    notes,
  );
}

/** Markdown sections for the balance report. */
export function balanceSections(r: Report<BalanceData>): string[] {
  const d = r.data;
  const out: string[] = [];
  if (d.mirrors.length > 0) {
    out.push(
      '## Balanced mirror',
      '',
      markdownTable(
        ['Format', 'Matches', 'Median', 'P10', 'P90', 'In 80% band (A18.3.4)', 'Final Bell', 'Evolves (median)', 'Stays per position (median)', 'Lead at 3rd evolve', 'Research share', 'Research items', 'Side 0 score', 'Turret kill share'],
        d.mirrors.map((m) => [
          m.format,
          m.matches,
          fmtClock(m.medianSec),
          fmtClock(m.p10Sec),
          fmtClock(m.p90Sec),
          fmtPct(m.withinWindowPct),
          fmtPct(m.finalBellPct),
          m.evolveMedianSec.map((s) => fmtClock(s)).join(' / '),
          (m.stayMedianSec ?? []).map((s) => fmtClock(s)).join(' / '),
          Number.isFinite(m.evolveLeadSec) ? `${fmtNum(m.evolveLeadSec, 1)} s` : '-',
          fmtPct(m.researchSharePct),
          m.upgradeSharePct !== undefined ? `${fmtNum(m.researchItems, 1)} (upgrades ${fmtPct(m.upgradeSharePct)}, ${fmtNum(m.purchases ?? Number.NaN, 1)} buys)` : fmtNum(m.researchItems, 1),
          fmtEstimate(m.firstMover, 1, '%'),
          fmtPct(m.turretSharePct),
        ]),
      ),
    );
  }
  const pp = d.mirrors.filter((m) => m.pickPairs !== undefined && m.pickPairs.length > 0);
  if (pp.length > 0) {
    out.push(
      '## Council pairs and the turret fork (item 12 A.7 gate 5)',
      '',
      markdownTable(
        ['Format', 'Pair', 'New', 'Side 0', 'Side 1', 'Bought', 'Smaller side'],
        pp.flatMap((m) =>
          (m.pickPairs ?? []).map((p) => [
            m.format,
            p.key,
            p.isNew ? 'yes' : '',
            `${p.ids[0]} ${p.counts[0]}`,
            `${p.ids[1]} ${p.counts[1]}`,
            p.counts[0] + p.counts[1],
            fmtPct(minorSharePct(p)),
          ]),
        ),
      ),
      '',
    );
  }
  const pm = d.mirrors.filter((m) => m.power);
  if (pm.length > 0) {
    out.push(
      '## Powers in the mirror (A2.9.12)',
      '',
      markdownTable(
        ['Format', 'Casts per side per match', 'Casts per stay (median / mean)', 'Stays with a cast', 'Stays with a Field cast', 'Gold share', 'Kill share', 'Army share per cast (p50)', 'Largest cast p99 (max)', 'Value per gold (median)'],
        pm.map((m) => {
          const p = m.power as PowerSummary;
          return [
            m.format,
            fmtNum(p.castsPerMatchMedian, 1),
            `${fmtNum(p.castsPerStayMedian, 1)} / ${fmtNum(p.castsPerStayMean, 2)}`,
            fmtPct(p.staysWithCastPct),
            fmtPct(p.staysWithFieldCastPct),
            fmtPct(p.goldSharePct),
            fmtPct(p.killSharePct),
            `${fmtPct(p.armyShareP50, 0)} (n ${p.armyShareSamples})`,
            `${fmtNum(p.largestCastP99, 0)} (${fmtNum(p.largestCastMax, 0)})`,
            fmtNum(p.valuePerGoldMedian, 2),
          ];
        }),
      ),
    );
  }
  if (d.cards.length > 0) {
    // G1's live rows (signature drop runs with `liveRows`) add two columns; other runs keep the table as it was
    const withLive = d.cards.some((c) => c.live !== undefined);
    // content with Spotting (drop 2) adds the Spotting shots a match; other runs keep the table as it was
    const withSpotted = d.cards.some((c) => c.spotted !== undefined);
    out.push(
      '## Cards',
      '',
      markdownTable(
        ['Card', 'Age', 'Kind', 'Rarity', 'Replaces', 'Matches', 'Win rate', 'Delta [95% CI]', ...(withLive ? ['Live row [95% CI]', 'Drop − live [95% CI]'] : []), ...(withSpotted ? ['Spotting shots a match'] : []), 'Verdict'],
        d.cards.map((c) => [
          c.card,
          c.age,
          c.kind,
          c.rarity,
          c.inBaseline ? '(baseline)' : (c.replaces ?? '-'),
          c.matches,
          fmtPct(c.winRatePct),
          c.inBaseline ? '-' : fmtEstimate(c.delta, 1),
          ...(withLive ? [c.live ? fmtEstimate(c.live.delta, 1) : '-', c.live ? fmtEstimate(c.live.diff, 1) : c.inBaseline ? '-' : 'held to 0'] : []),
          ...(withSpotted ? [c.spotted ? `${fmtNum(c.spotted.drop, 2)}${c.spotted.live !== undefined ? ` (live row ${fmtNum(c.spotted.live, 2)})` : ''}` : '-'] : []),
          c.inBaseline ? 'control' : c.verdict,
        ]),
      ),
    );
  }
  if (d.baseKill.length > 0) {
    out.push(
      '## Base time to kill',
      '',
      markdownTable(
        ['Age', 'Army', 'Pop', 'First hit to destroyed', 'Spawn to destroyed'],
        d.baseKill.map((b) => [b.age, Object.entries(b.army).map(([c, n]) => `${n} ${c}`).join(', '), b.pop, `${fmtNum(b.seconds)} s`, `${fmtNum(b.fromSpawnSeconds)} s`]),
      ),
    );
  }
  if (d.powerCoverage.length > 0 || d.powerUse.length > 0) {
    out.push(
      '## Powers',
      '',
      markdownTable(
        ['Power', 'Budget (A2.9.6)', 'A2.9 damage per unit', 'vs Infantry', 'vs Heavy', 'Casts in matches', 'Enemies hit per cast', 'Value killed per cast', 'Value per gold', 'Casts that killed nothing'],
        [...new Set([...d.powerCoverage.map((x) => x.power), ...d.powerUse.map((x) => x.power), ...(d.powerBudgets ?? []).map((x) => x.power)])].sort().map((id) => {
          const c = d.powerCoverage.find((x) => x.power === id);
          const u = d.powerUse.find((x) => x.power === id);
          const b = d.powerBudgets?.find((x) => x.power === id);
          return [
            id,
            b ? `${b.value} (${b.pass ? 'pass' : 'FAIL'})` : '-',
            c ? fmtNum(c.perUnit, 0) : '-',
            c ? fmtPct(c.lightPct, 0) : '-',
            c ? fmtPct(c.heavyPct, 0) : '-',
            u?.casts ?? 0,
            u ? fmtNum(u.unitsHitPerCast, 2) : '-',
            u?.killMean !== undefined ? fmtNum(u.killMean, 0) : '-',
            u?.valuePerGold !== undefined ? fmtNum(u.valuePerGold, 2) : '-',
            u?.zeroKillPct !== undefined ? fmtPct(u.zeroKillPct, 0) : '-',
          ];
        }),
      ),
    );
  }
  if (d.damagePerGold.length > 0) {
    out.push('## Damage per gold (reported per age, not gated)', '', markdownTable(['Card', 'Age', 'Damage', 'Gold', 'Damage per gold'], d.damagePerGold.map((x) => [x.card, x.age, fmtNum(x.damage, 0), x.gold, fmtNum(x.perGold, 2)])));
  }
  out.push('', `Bots: ${d.bots.source}${d.bots.reason ? ` (${d.bots.reason})` : ''}. ${d.matches} matches, ${fmtNum(d.avgMatchMs, 0)} ms per match on average.`);
  return out;
}

/** Per-card rows as CSV (for spreadsheets). */
export function writeCardsCsv(r: Report<BalanceData>, dir: string = REPORTS_DIR): string {
  const file = path.join(dir, 'balance-cards.csv');
  const rows = [
    'card,age,kind,rarity,in_baseline,replaces,matches,win_rate_pct,delta_pts,ci_lo,ci_hi,verdict',
    ...r.data.cards.map((c) =>
      [c.card, c.age, c.kind, c.rarity, c.inBaseline, c.replaces ?? '', c.matches, fmtNum(c.winRatePct, 2), fmtNum(c.delta.value, 2), fmtNum(c.delta.lo, 2), fmtNum(c.delta.hi, 2), c.inBaseline ? 'control' : c.verdict].join(','),
    ),
  ];
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, `${rows.join('\n')}\n`);
  return file;
}
