/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10): the First Cut's tell scenarios, recast by the
 * orchestrator's rulings 2 and 3 on push 34's review.
 *
 * Every scenario fights a **held line** ({@link heldLine}): the samurai are trained one every {@link LINE_EVERY_MS} at
 * their gate and walk into Hold at {@link CHARGE_HOLD_P} (a front, a file behind), and the attackers are released at
 * full run-up once the line stands (`LaneGroup.when: 'held'`). Push 34 stacked them all on one point, where every
 * ready samurai cut the same troop.
 *
 * The **bait check** ({@link baitCheck}): four ready Foot Samurai in the held line. The bait is the age's cheapest Common
 * melee troop with a cost whose attack-0 reach is no longer than the Draw troop's, neither a raider nor a Draw troop,
 * ties by id ({@link baitCards}: the Bamboo Bearer today). Bait arm: the bait walks in alone, and the Heavy (full run-up)
 * spawns 150-250 lu behind it (by seed, {@link baitJitter}; {@link BAIT_BEHIND_LU} is the middle) on the tick the first cut starts (in the control, the line's first swing). Plain arm: the Heavy goes first, and the
 * bait is released the same way on the tick the Heavy is first engaged. Equal gold (the same two cards), `draw.off`
 * controls, {@link BAIT_SEEDS} seeds, paired by seed.
 * - The tell (`cut_bait`, judged): with the cut, the charge swing lands unspoiled in at least {@link BAIT_TELL_MIN_BP} of the
 *   bait-arm runs and is spoiled in at least that share of the plain-arm runs ({@link baitTellMet}).
 * - The gain bar (reported until the A2.7 sticky-target fix lands, ruling 5): the bait's gain with the cut (bait arm
 *   minus plain arm) is above 0 and above its gain with the cut off ({@link baitGainMet}), printed with the paired 95% CI
 *   and the idle count (`LaneRun.idle`) beside it.
 * The Pike Pair stays the reach answer, not a bait.
 *
 * `cut_charge` ({@link cutCharge}) and `cut_brace` ({@link cutBrace}) are the other two tells (4.10 G2), each with the
 * same `draw.off` control and the same `inert` and `invalid` readings ({@link tellVerdict}). The counter row `draw_reach`
 * is a lane scenario in `scenarios.ts`, played by G2 where the matrix does not pass; `cut_shoot`, also there, is a
 * reported tell since the ruling on push 28. Pure, deterministic and in integer bp, like the other scenarios.
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { duelCounts } from '../../src/content/counters/duel';
import { BP } from '../../src/core';
import { isBraced, isDraw, isMelee, isRaider } from './roles';
import { runLane, type LaneGroup, type LaneRun, type LaneSetup } from './scenarios';
import { contentVariant } from './variants';

/** The samurai the bait check's line holds (4.10: "four ready Foot Samurai"). */
export const BAIT_SAMURAI = 4;
/** The held line: one samurai trained this often (ms), as a player trains them. */
export const LINE_EVERY_MS = 400;
/** The held line: where the samurai spawn (own-side p, their gate). */
export const LINE_SPAWN_P = 40;
/** The bait check: the second card spawns this far behind the first (lu). */
export const BAIT_BEHIND_LU = 200;
/** Seeds per arm (paired). */
export const BAIT_SEEDS = 80;
/** `cut_bait`'s tell: the share of runs the charge swing must land unspoiled (bait arm) and be spoiled (plain arm) in (bp). */
export const BAIT_TELL_MIN_BP = 9500;

/** One run of a bait arm, as the check reads it. */
export type BaitRun = Pick<LaneRun, 'scoreBp' | 'cuts' | 'chargeHits' | 'chargeSpoiled' | 'idle'> & Partial<Pick<LaneRun, 'idleAlt'>>;

export interface BaitArm {
  /** The attackers' mean score (bp, the duel formula over HP left). */
  scoreBp: number;
  /** First Cuts started, summed over the arm's runs. */
  cuts: number;
  /** Runs with a charge swing, and those in which every charge swing landed unspoiled, or was spoiled. */
  chargeRuns: number;
  unspoiledRuns: number;
  spoiledRuns: number;
  /** Units idle in contact (`LaneRun.idle`), summed over the runs, and those with another enemy troop in reach. */
  idle: number;
  idleAlt: number;
  /** Each run's score (bp), by seed. */
  scores: number[];
}

export type BaitVerdict = 'pass' | 'fail' | 'inert' | 'invalid' | 'reported';

/** A paired mean and its 95% CI (bp), over per-seed differences. */
export interface PairedCi {
  meanBp: number;
  loBp: number;
  hiBp: number;
}

export interface BaitJudgement {
  /** The bait's gain with the cut and without it (bait arm minus plain arm; bp), and their paired CIs. */
  gainOnBp: number;
  gainOffBp: number;
  gainOnCi: PairedCi;
  /** The gain with the cut minus the gain without it, paired by seed. */
  gainDiffCi: PairedCi;
  /** The gain bar: met or not ({@link baitGainMet}); judged since A2.7 (ruling 1 on push 42, item15 4.10). */
  gainMet: boolean;
  gainVerdict: BaitVerdict;
  /** `cut_bait`'s tell: bait-arm runs unspoiled and plain-arm runs spoiled, with the cut (bp of the runs with a charge swing). */
  baitUnspoiledBp: number;
  plainSpoiledBp: number;
  /** `inert`: no cut fired with the cut on; `invalid`: a cut fired with it off. */
  verdict: BaitVerdict;
  pass: boolean | null;
}

export interface BaitCheck extends BaitJudgement {
  age: AgeId;
  samurai: CardId;
  bait: CardId;
  heavy: CardId;
  /** The gold each arm spends, and the samurai's (reported: the arms are equal to each other). */
  armGold: number;
  samuraiGold: number;
  on: { bait: BaitArm; plain: BaitArm };
  off: { bait: BaitArm; plain: BaitArm };
}

/** An arm's reading from its runs (in seed order). Pure. */
export function baitArmOf(runs: readonly BaitRun[]): BaitArm {
  const n = Math.max(1, runs.length);
  const charged = runs.filter((r) => r.chargeHits > 0);
  return {
    scoreBp: Math.trunc(runs.reduce((a, r) => a + r.scoreBp, 0) / n),
    cuts: runs.reduce((a, r) => a + r.cuts, 0),
    chargeRuns: charged.length,
    unspoiledRuns: charged.filter((r) => r.chargeSpoiled === 0).length,
    spoiledRuns: charged.filter((r) => r.chargeSpoiled >= r.chargeHits).length,
    idle: runs.reduce((a, r) => a + r.idle, 0),
    idleAlt: runs.reduce((a, r) => a + (r.idleAlt ?? 0), 0),
    scores: runs.map((r) => r.scoreBp),
  };
}

/** The integer square root (floor). Pure. */
function isqrt(n: number): number {
  if (n <= 0) return 0;
  let x = Math.trunc(Math.sqrt(n));
  while (x * x > n) x -= 1;
  while ((x + 1) * (x + 1) <= n) x += 1;
  return x;
}

/** The mean of per-seed differences and its 95% CI (normal, 1.96 standard errors), in integer bp. Pure. */
export function pairedCi(diffs: readonly number[]): PairedCi {
  const n = diffs.length;
  if (n === 0) return { meanBp: 0, loBp: 0, hiBp: 0 };
  const sum = diffs.reduce((a, d) => a + d, 0);
  const meanBp = Math.trunc(sum / n);
  if (n < 2) return { meanBp, loBp: meanBp, hiBp: meanBp };
  // the sample variance times n(n − 1), kept in integers: n·Σd² − (Σd)²
  const ss = n * diffs.reduce((a, d) => a + d * d, 0) - sum * sum;
  // the standard error is sqrt(ss / (n²(n − 1))); 1.96 of it is sqrt(196² · ss / (n − 1)) / (100 n), the root taken last
  const half = Math.trunc(isqrt(Math.trunc((196 * 196 * ss) / (n - 1))) / (100 * n));
  return { meanBp, loBp: meanBp - half, hiBp: meanBp + half };
}

/** `cut_bait`'s tell: unspoiled in the bait arm and spoiled in the plain arm, each in at least {@link BAIT_TELL_MIN_BP} of the runs. Pure. */
export function baitTellMet(bait: Pick<BaitArm, 'unspoiledRuns'>, plain: Pick<BaitArm, 'spoiledRuns'>, runs: number): boolean {
  return runs > 0 && bait.unspoiledRuns * BP >= BAIT_TELL_MIN_BP * runs && plain.spoiledRuns * BP >= BAIT_TELL_MIN_BP * runs;
}

/** The gain bar: the bait's gain with the cut is above 0 and above its gain without the cut. Pure. */
export function baitGainMet(gainOnBp: number, gainOffBp: number): boolean {
  return gainOnBp > 0 && gainOnBp > gainOffBp;
}

/** The verdict from the two pairs of arms, with the cut (`on`) and with the Draw kind off (`off`), paired by seed. Pure. */
export function baitVerdict(on: { bait: BaitArm; plain: BaitArm }, off: { bait: BaitArm; plain: BaitArm }): BaitJudgement {
  const gainOnBp = on.bait.scoreBp - on.plain.scoreBp;
  const gainOffBp = off.bait.scoreBp - off.plain.scoreBp;
  const diff = (a: readonly number[], b: readonly number[]): number[] => a.map((x, i) => x - (b[i] ?? 0));
  const gOn = diff(on.bait.scores, on.plain.scores);
  const gOff = diff(off.bait.scores, off.plain.scores);
  const runs = on.bait.scores.length;
  const pct = (k: number): number => (runs > 0 ? Math.trunc((k * BP) / runs) : 0);
  const cutsOff = off.bait.cuts + off.plain.cuts;
  const cutsOn = on.bait.cuts + on.plain.cuts;
  const verdict = tellVerdict(cutsOn, cutsOff, baitTellMet(on.bait, on.plain, runs));
  const gainMet = baitGainMet(gainOnBp, gainOffBp);
  return {
    gainOnBp,
    gainOffBp,
    gainOnCi: pairedCi(gOn),
    gainDiffCi: pairedCi(diff(gOn, gOff)),
    gainMet,
    gainVerdict: verdict === 'pass' || verdict === 'fail' ? (gainMet ? 'pass' : 'fail') : verdict,
    baitUnspoiledBp: pct(on.bait.unspoiledRuns),
    plainSpoiledBp: pct(on.plain.spoiledRuns),
    verdict,
    pass: verdict === 'pass' ? true : verdict === 'fail' ? false : null,
  };
}

/**
 * The cards of the bait check in `content`'s First Cut age, or null when the content has no First Cut troop. The bait
 * (ruling 3): the cheapest Common melee troop with a cost and an attack-0 reach no longer than the Draw troop's, neither
 * a raider nor a Draw troop, ties by id. The Heavy: the age's starter Heavy.
 */
export function baitCards(content: CompiledContent): { age: AgeId; samurai: UnitDef; bait: UnitDef; heavy: UnitDef } | null {
  const samurai = Object.values(content.units).find(isDraw);
  if (!samurai) return null;
  const same = Object.values(content.units).filter((u) => u.age === samurai.age && u.id !== samurai.id && isMelee(u) && !u.tags.includes('air'));
  const reach = samurai.attacks[0]?.range ?? 0;
  const bait = same
    .filter((u) => u.rarity === 'common' && u.cost > 0 && (u.attacks[0]?.range ?? 0) <= reach && !isRaider(u) && !isDraw(u))
    .sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id))[0];
  const heavy = same.filter((u) => u.group === 'heavy' && u.starter === true)[0] ?? same.find((u) => u.group === 'heavy');
  if (!bait || !heavy) return null;
  return { age: samurai.age, samurai, bait, heavy };
}

/**
 * The held line (rulings 2 and 3): `n` samurai trained one every {@link LINE_EVERY_MS} at {@link LINE_SPAWN_P}, held at
 * {@link CHARGE_HOLD_P}. Groups of one card each, so a squad card would spawn its members together.
 */
export function heldLine(samurai: CardId, n: number, everyMs: number = LINE_EVERY_MS): LaneGroup[] {
  return Array.from({ length: n }, (_, k) => ({ card: samurai, count: 1, p: LINE_SPAWN_P, delayMs: k * everyMs }));
}

/**
 * The bait check's jitter (ruling 6 on push 35's review): per seed, the second card spawns 150-250 lu behind the first
 * (10 lu steps) and the line trains one samurai every 350-450 ms (10 ms steps), from an integer hash of the seed, so 20
 * seeds no longer play two distinct fights. Pure.
 */
export function baitJitter(seed: number): { behindLu: number; everyMs: number } {
  const h = Math.imul(seed, 0x9e3779b1) >>> 0;
  return { behindLu: 150 + 10 * (h % 11), everyMs: 350 + 10 * ((h >>> 8) % 11) };
}

/**
 * One bait-check arm: the held line on side 1; on side 0, `first` released once the line stands and `second` spawned
 * {@link BAIT_BEHIND_LU} behind it on the tick of `second`'s trigger: the line's first swing in the bait arm
 * (`baitFirst`; the first cut, with the cut live), the Heavy's first engagement in the plain arm. The Heavy always starts at full run-up.
 */
export function baitArmSetup(samurai: CardId, bait: CardId, heavy: CardId, baitFirst: boolean, seed: number, behindLu?: number): LaneSetup {
  const j = { ...baitJitter(seed), ...(behindLu !== undefined ? { behindLu } : {}) };
  const first: LaneGroup = { card: baitFirst ? bait : heavy, count: 1, p: CHARGE_START_P, when: 'held', charged: !baitFirst };
  const second: LaneGroup = { card: baitFirst ? heavy : bait, count: 1, p: CHARGE_START_P, when: baitFirst ? 'met' : { engaged: 0 }, behind: { group: 0, lu: j.behindLu }, charged: baitFirst };
  return {
    groups: [[first, second], heldLine(samurai, BAIT_SAMURAI, j.everyMs)],
    hold: [null, CHARGE_HOLD_P],
    seconds: 60,
    seed,
  };
}

/** The number of distinct values among an arm's per-seed scores (push 36's review, finding 3: 20 seeds gave 5). Pure. */
export function distinctScores(arm: Pick<BaitArm, 'scores'>): number {
  return new Set(arm.scores).size;
}

/** The bait window's step and seeds (ruling 3 on push 36's review). */
export const BAIT_WINDOW_STEP_LU = 50;
export const BAIT_WINDOW_SEEDS = 5;
/** Where the bait window's search starts, and the farthest it looks (lu behind the bait). */
export const BAIT_WINDOW_FROM_LU = 150;
export const BAIT_WINDOW_MAX_LU = 1500;

/**
 * The bait window (reported): the largest `behind`, in {@link BAIT_WINDOW_STEP_LU} steps from {@link BAIT_WINDOW_FROM_LU},
 * at which the bait arm still passes the tell (the charge swing unspoiled in every one of {@link BAIT_WINDOW_SEEDS}
 * seeds, the line's cadence still jittered by seed). The search stops at the first step that fails; when the first
 * step fails it returns `BAIT_WINDOW_FROM_LU - BAIT_WINDOW_STEP_LU`. Null without a First Cut troop.
 */
export function baitWindow(content: CompiledContent, seeds: number = BAIT_WINDOW_SEEDS): number | null {
  const cards = baitCards(content);
  if (!cards) return null;
  const { samurai, bait, heavy } = cards;
  let last = BAIT_WINDOW_FROM_LU - BAIT_WINDOW_STEP_LU;
  for (let lu = BAIT_WINDOW_FROM_LU; lu <= BAIT_WINDOW_MAX_LU; lu += BAIT_WINDOW_STEP_LU) {
    const arm = baitArmOf(Array.from({ length: seeds }, (_, k) => runLane(content, baitArmSetup(samurai.id, bait.id, heavy.id, true, 1 + k, lu))));
    if (arm.chargeRuns < seeds || arm.unspoiledRuns < seeds) break;
    last = lu;
  }
  return last;
}

/** The bait check on `content` (with the cut) and on its `draw.off` variant (the control); null without a First Cut troop. */
export function baitCheck(content: CompiledContent, seeds: number = BAIT_SEEDS): BaitCheck | null {
  const cards = baitCards(content);
  if (!cards) return null;
  const { age, samurai, bait, heavy } = cards;
  const off = contentVariant(content, 'draw.off');
  const arm = (c: CompiledContent, baitFirst: boolean): BaitArm => baitArmOf(Array.from({ length: seeds }, (_, k) => runLane(c, baitArmSetup(samurai.id, bait.id, heavy.id, baitFirst, 1 + k))));
  const pair = (c: CompiledContent): { bait: BaitArm; plain: BaitArm } => ({ bait: arm(c, true), plain: arm(c, false) });
  const on = pair(content);
  const offPair = pair(off);
  return {
    age,
    samurai: samurai.id,
    bait: bait.id,
    heavy: heavy.id,
    armGold: bait.cost + heavy.cost,
    samuraiGold: samurai.cost * BAIT_SAMURAI,
    on,
    off: offPair,
    ...baitVerdict(on, offPair),
  };
}

/**
 * `cut_charge`: the share of runs in which a First Cut spoils every charge swing (bp; 4.10: "the charge swing is spoiled
 * in ≥ 95% of runs"). Judged per run, not per swing: per swing, three unspoiled swings in three runs would still pass.
 */
export const CUT_CHARGE_SPOIL_MIN_BP = 9500;
/**
 * `cut_charge`: how far the cut may pull the Heavy's score below its score without the cut (bp; the orchestrator's ruling
 * on push 28's question 3b: "within 10 points"). A charge into held Infantry loses in every age, so 4.10's old "the
 * Heavy still wins at equal gold" (above 50%) could never hold.
 */
export const CUT_CHARGE_HEAVY_DROP_MAX_BP = 1000;
/** Seeds for `cut_charge` and `cut_brace` (20, so one run is 5% of the share `cut_charge` judges: 19 of 20 pass). */
export const CUT_TELL_SEEDS = 80;
/** `cut_brace`: the Foot Samurai screening each Stirrup Spear. */
export const BRACE_SCREEN = 2;

/**
 * Equal gold for a side of `unit`-gold groups against troops of `cost`: the number of groups (1 to 4) and of troops
 * whose gold is closest, the smallest relative gap first (compared in integers), then the fewest groups. Pure.
 */
export function braceCounts(unit: number, cost: number): { groups: number; troops: number; gold: [number, number] } {
  const c = Math.max(1, cost);
  // the troops nearest k·unit gold, rounded half up in integers
  const near = (k: number): number => Math.max(1, Math.trunc((2 * k * unit + c) / (2 * c)));
  let best = { groups: 1, troops: near(1) };
  // the gap |k·unit − t·cost| over max(k·unit, t·cost), kept as a fraction
  const gapOf = (k: number, t: number): [number, number] => [Math.abs(k * unit - t * c), Math.max(1, k * unit, t * c)];
  for (let k = 2; k <= 4; k += 1) {
    const t = near(k);
    const [n, d] = gapOf(k, t);
    const [bn, bd] = gapOf(best.groups, best.troops);
    if (n * bd < bn * d) best = { groups: k, troops: t };
  }
  return { ...best, gold: [best.groups * unit, best.troops * c] };
}

/**
 * The verdict of a tell scenario: `inert` when no cut fired with the cut on (the sim builds the kind inert), `invalid`
 * when a cut fired with the Draw kind off; else `pass` or `fail` against its bar, or `reported` when it has none.
 */
export type TellVerdict = 'pass' | 'fail' | 'reported' | 'inert' | 'invalid';

/** The verdict from the cut counts and, where the scenario has a bar, whether it was met. Pure. */
export function tellVerdict(cutsOn: number, cutsOff: number, met: boolean | null): TellVerdict {
  if (cutsOff > 0) return 'invalid';
  if (cutsOn === 0) return 'inert';
  return met === null ? 'reported' : met ? 'pass' : 'fail';
}

export interface CutCharge {
  samurai: CardId;
  heavy: CardId;
  counts: { samurai: number; heavy: number };
  /** Charge swings started, and spoiled by a cut inside their windup, over the runs. */
  chargeSwings: number;
  spoiled: number;
  /** The share of charge swings spoiled (bp; 0 when none started; reported). */
  spoiledBp: number;
  /** Runs, and runs in which every charge swing was spoiled (a run with no charge swing does not count as spoiled). */
  runs: number;
  spoiledRuns: number;
  /** The share of runs with every charge swing spoiled (bp), the share {@link CUT_CHARGE_SPOIL_MIN_BP} judges. */
  spoiledRunsBp: number;
  /** The Heavy's mean score (bp) with the cut and with the Draw kind off. */
  heavyOnBp: number;
  heavyOffBp: number;
  cutsOn: number;
  cutsOff: number;
  /** Units idle in contact (`LaneRun.idle`), summed over the runs, with the cut and without (ruling 5), and those of them with another enemy troop in reach (ruling 6 on push 35's review). */
  idleOn: number;
  idleOff: number;
  idleAltOn: number;
  idleAltOff: number;
  verdict: TellVerdict;
}

/**
 * `cut_charge`'s input: the runs, and the runs in which a cut spoiled every charge swing. A run with no charge swing, or
 * with any charge swing unspoiled, does not count; the share is over runs, not swings. Pure.
 */
export function spoiledRunsOf(runs: readonly Pick<LaneRun, 'chargeHits' | 'chargeSpoiled'>[]): { runs: number; spoiledRuns: number } {
  return { runs: runs.length, spoiledRuns: runs.filter((r) => r.chargeHits > 0 && r.chargeSpoiled >= r.chargeHits).length };
}

/**
 * A bp share as a percentage with one decimal, truncated, so a value under a bar never prints as the bar (5,999 bp is
 * "59.9", not "60.0"). Pure.
 */
export function bpPctText(bp: number): string {
  const t = Math.trunc(bp / 10);
  return `${t < 0 ? '-' : ''}${Math.trunc(Math.abs(t) / 10)}.${Math.abs(t) % 10}`;
}

/**
 * `cut_charge`'s bar (4.10): a cut spoiled every charge swing in at least {@link CUT_CHARGE_SPOIL_MIN_BP} of the runs, and
 * the Heavy's score with the cut is within {@link CUT_CHARGE_HEAVY_DROP_MAX_BP} of its score without it (the cut spoils
 * the charge's first swing; it must not decide the fight). Integer bp. Pure.
 */
export function cutChargeMet(spoiledRuns: number, runs: number, heavyOnBp: number, heavyOffBp: number): boolean {
  return runs > 0 && spoiledRuns * BP >= CUT_CHARGE_SPOIL_MIN_BP * runs && heavyOnBp >= heavyOffBp - CUT_CHARGE_HEAVY_DROP_MAX_BP;
}

/** The lane-run fields `cut_charge` reads. */
export type CutChargeRun = Pick<LaneRun, 'chargeHits' | 'chargeSpoiled' | 'scoreBp' | 'cuts'> & Partial<Pick<LaneRun, 'idle' | 'idleAlt'>>;

/**
 * `cut_charge`'s whole reading from its runs (with the cut, and with `draw.off`): the swing and run counts, the Heavy's
 * scores, the cuts and the verdict ({@link spoiledRunsOf} into {@link cutChargeMet}, read by {@link tellVerdict}). Pure,
 * so the judgement is tested on synthetic runs while the sim builds the cut inert (push 26 FIX 1).
 */
export function judgeCutCharge(on: readonly CutChargeRun[], off: readonly CutChargeRun[]): Omit<CutCharge, 'samurai' | 'heavy' | 'counts'> {
  const sum = (rs: readonly CutChargeRun[], f: (r: CutChargeRun) => number): number => rs.reduce((a, r) => a + f(r), 0);
  const chargeSwings = sum(on, (r) => r.chargeHits);
  const spoiled = sum(on, (r) => r.chargeSpoiled);
  const spoiledBp = chargeSwings > 0 ? Math.trunc((spoiled * BP) / chargeSwings) : 0;
  const { runs, spoiledRuns } = spoiledRunsOf(on);
  const spoiledRunsBp = runs > 0 ? Math.trunc((spoiledRuns * BP) / runs) : 0;
  const heavyOnBp = Math.trunc(sum(on, (r) => r.scoreBp) / Math.max(1, on.length));
  const heavyOffBp = Math.trunc(sum(off, (r) => r.scoreBp) / Math.max(1, off.length));
  const cutsOn = sum(on, (r) => r.cuts);
  const cutsOff = sum(off, (r) => r.cuts);
  return {
    chargeSwings,
    spoiled,
    spoiledBp,
    runs,
    spoiledRuns,
    spoiledRunsBp,
    heavyOnBp,
    heavyOffBp,
    cutsOn,
    cutsOff,
    idleOn: sum(on, (r) => r.idle ?? 0),
    idleOff: sum(off, (r) => r.idle ?? 0),
    idleAltOn: sum(on, (r) => r.idleAlt ?? 0),
    idleAltOff: sum(off, (r) => r.idleAlt ?? 0),
    verdict: tellVerdict(cutsOn, cutsOff, cutChargeMet(spoiledRuns, runs, heavyOnBp, heavyOffBp)),
  };
}

/** `cut_charge`: where the Heavies start at full run-up, and where the Foot Samurai hold. */
export const CHARGE_START_P = 250;
export const CHARGE_HOLD_P = 450;

/**
 * `cut_charge` (ruling 2 on push 34's review): the held line ({@link heldLine}) of Foot Samurai at {@link CHARGE_HOLD_P},
 * and the Stirrup Spears released at full run-up from {@link CHARGE_START_P} once the line stands. The samurai's reach
 * equals the Spear's (18), so held at the flag they still meet it.
 */
export function cutChargeSetup(samurai: CardId, nSamurai: number, heavy: CardId, nHeavy: number, seed: number): LaneSetup {
  return {
    groups: [[{ card: heavy, count: nHeavy, p: CHARGE_START_P, charged: true, when: 'held' }], heldLine(samurai, nSamurai)],
    hold: [null, CHARGE_HOLD_P],
    seconds: 60,
    seed,
  };
}

/**
 * `cut_charge` (item 15 4.10 G2, a reported tell, not a counter row): at equal gold, Foot Samurai holding at the flag
 * against the age's starter Heavy (the Stirrup Spear) at full run-up. Pass ({@link cutChargeMet}): a cut spoils every
 * charge swing in at least {@link CUT_CHARGE_SPOIL_MIN_BP} of the runs, and the Heavy's score drops at most
 * {@link CUT_CHARGE_HEAVY_DROP_MAX_BP} below its score with the Draw kind off.
 * Null without a First Cut troop.
 */
export function cutCharge(content: CompiledContent, seeds: number = CUT_TELL_SEEDS): CutCharge | null {
  const cards = baitCards(content);
  if (!cards) return null;
  const { samurai, heavy } = cards;
  const [nHeavy, nSamurai] = duelCounts(heavy.cost, samurai.cost);
  const play = (c: CompiledContent): LaneRun[] => Array.from({ length: seeds }, (_, k) => runLane(c, cutChargeSetup(samurai.id, nSamurai, heavy.id, nHeavy, 1 + k)));
  const on = play(content);
  const off = play(contentVariant(content, 'draw.off'));
  return { samurai: samurai.id, heavy: heavy.id, counts: { samurai: nSamurai, heavy: nHeavy }, ...judgeCutCharge(on, off) };
}

/** The age's melee Anti-heavy troop with Brace (the Naginata Sweeper), or null. */
export function braceCard(content: CompiledContent, age: AgeId): UnitDef | null {
  return (
    Object.values(content.units)
      .filter((u) => u.age === age && isBraced(u) && isMelee(u) && !u.tags.includes('air'))
      .sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id))[0] ?? null
  );
}

export interface CutBrace {
  samurai: CardId;
  heavy: CardId;
  brace: CardId;
  /** The threat side's gold (the Heavies and their screens) and the Brace side's. */
  gold: [number, number];
  /** Heavies on the threat side, each behind {@link BRACE_SCREEN} samurai, and Brace troops against them. */
  heavyCount: number;
  braceCount: number;
  /** The Brace side's mean score (bp) with the cut and with the Draw kind off. */
  braceOnBp: number;
  braceOffBp: number;
  cutsOn: number;
  cutsOff: number;
  /** Units idle in contact (`LaneRun.idle`), with the cut and without (ruling 5), and those of them with another enemy troop in reach. */
  idleOn: number;
  idleOff: number;
  idleAltOn: number;
  idleAltOff: number;
  verdict: TellVerdict;
}

/** `cut_brace`: where the Heavy side starts (its samurai; the Heavies 30 lu behind) and where the Brace side holds. */
export const BRACE_ATTACK_P = 300;
export const BRACE_HOLD_P = 450;

/**
 * `cut_brace`: the Brace troops (side 0) held at the flag ({@link BRACE_HOLD_P}); `nHeavy` Heavies (side 1) charge in
 * behind {@link BRACE_SCREEN} ready Foot Samurai each, from {@link BRACE_ATTACK_P}. The Heavy side walks into the Brace
 * troops, so every samurai swings at one (push 25 FIX 1: held under the Naginata Sweepers' range 30 with their own 18,
 * half the samurai never swung, and the row measured the hold's weakness against reach). About half the Stirrup Spears
 * die to the sweepers without a swing and none makes a charge swing (20 of 40 swing over 20 seeds): that is the Brace
 * Anti-heavy's reach (30 against 18) and sweep against a Heavy walking in, not a hold, so the row still asks 4.10's
 * question.
 */
export function cutBraceSetup(samurai: CardId, heavy: CardId, nHeavy: number, brace: CardId, nBrace: number, seed: number): LaneSetup {
  return {
    groups: [[{ card: brace, count: nBrace, p: BRACE_HOLD_P }], [{ card: samurai, count: BRACE_SCREEN * nHeavy, p: BRACE_ATTACK_P }, { card: heavy, count: nHeavy, p: BRACE_ATTACK_P - 30 }]],
    hold: [BRACE_HOLD_P, null],
    seconds: 60,
    seed,
  };
}

/**
 * `cut_brace` (item 15 4.10 G2, reported): the age's Brace Anti-heavy (the Naginata Sweeper) at equal gold against the
 * starter Heavy behind ready Foot Samurai. Brace ignores the charge's ×2, so the Anti-heavy lane gate (G8) must still
 * hold with the samurai in front; this row reports the Brace side's score with the cut and with it off, and has no bar
 * of its own. Null without a First Cut troop or a Brace troop in its age.
 */
export function cutBrace(content: CompiledContent, seeds: number = CUT_TELL_SEEDS): CutBrace | null {
  const cards = baitCards(content);
  if (!cards) return null;
  const { age, samurai, heavy } = cards;
  const brace = braceCard(content, age);
  if (!brace) return null;
  const n = braceCounts(heavy.cost + samurai.cost * BRACE_SCREEN, brace.cost);
  const play = (c: CompiledContent): LaneRun[] => Array.from({ length: seeds }, (_, k) => runLane(c, cutBraceSetup(samurai.id, heavy.id, n.groups, brace.id, n.troops, 1 + k)));
  const on = play(content);
  const off = play(contentVariant(content, 'draw.off'));
  const mean = (rs: readonly LaneRun[]): number => Math.trunc(rs.reduce((a, r) => a + r.scoreBp, 0) / Math.max(1, rs.length));
  const cutsOn = on.reduce((a, r) => a + r.cuts, 0);
  const cutsOff = off.reduce((a, r) => a + r.cuts, 0);
  return {
    samurai: samurai.id,
    heavy: heavy.id,
    brace: brace.id,
    gold: n.gold,
    heavyCount: n.groups,
    braceCount: n.troops,
    braceOnBp: mean(on),
    braceOffBp: mean(off),
    cutsOn,
    cutsOff,
    idleOn: on.reduce((a, r) => a + r.idle, 0),
    idleOff: off.reduce((a, r) => a + r.idle, 0),
    idleAltOn: on.reduce((a, r) => a + r.idleAlt, 0),
    idleAltOff: off.reduce((a, r) => a + r.idleAlt, 0),
    verdict: tellVerdict(cutsOn, cutsOff, null),
  };
}
