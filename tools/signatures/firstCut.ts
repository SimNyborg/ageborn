/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10): the scripted bait check of the First Cut.
 *
 * Four ready Foot Samurai march (Charge, not held) into two arms that spend the same gold on the same cards, a Pike
 * Pair and a Stirrup Spear, in the opposite order: the **bait** arm sends the Pike Pair first and the Stirrup Spear
 * {@link BAIT_GAP_MS} later, so the samurai open on the cheap pair: in every seed (tested) their first swing targets
 * it, three of the four samurai open on the pikes and the fourth opens on the Heavy with its cut ready, so once the cut
 * fires, one ready cut a seed still reaches the Heavy (push 23 FIX 1). The **plain** arm sends the Heavy first, and
 * every samurai opens on it. Unheld, the samurai walk into the pikes' reach and fight them (held at the flag with range 18,
 * they would stand under the range-70 pikes and never swing at them: push 19 FIX 2). The gap is a spawn gap, not 4.10's
 * 1.5 s: see {@link BAIT_GAP_MS}.
 * The bait's gain is the bait arm's score minus the plain arm's. A control pair plays the same two arms with the Draw
 * kind off (`draw.off`), where order alone and gold alone are all that is left. The gate: the gain with the cut minus
 * the gain without it is at least {@link BAIT_GAIN_MIN_BP} (15 points), so the gain is the counterplay's.
 *
 * The cards are read from the content: the age's First Cut troop (`isDraw`), its starter Heavy and its cheapest
 * Common melee Infantry squad with a cost (the Pike Pair; never the camp's free levy), all of the same age. Pure,
 * deterministic and in integer bp, like the other scenarios.
 *
 * The check needs the cut to fire. Until the sim plays the First Cut (item 15 9.1: the kind is built inert, its state
 * only), no cut starts in either arm, the two pairs score the same, and the check reports that it cannot judge yet
 * (`verdict: 'inert'`) rather than a failure. A cut in the control arms means `draw.off` did not remove the kind, and
 * the check reports itself `invalid`.
 *
 * Phase 4c adds the First Cut's two other tell scenarios (4.10 G2), reported, not counter rows, each with the same
 * `draw.off` control and the same `inert` and `invalid` readings ({@link tellVerdict}):
 * - `cut_charge` ({@link cutCharge}): Foot Samurai holding at the flag against the starter Heavy at full run-up, equal
 *   gold. Bar: a cut spoils ≥ 95% of the charge swings (`LaneRun.chargeSpoiled`) while the Heavy still wins.
 * - `cut_brace` ({@link cutBrace}): the age's Brace Anti-heavy against the Heavy behind ready samurai, equal gold.
 *   Reported: the Anti-heavy lane gate (G8) is where it must hold.
 * The bait check is 4.10's `cut_bait`. The counter rows `draw_reach` and `cut_shoot` are lane scenarios in
 * `scenarios.ts`, played by G2 where the matrix does not pass.
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { duelCounts } from '../../src/content/counters/duel';
import { BP } from '../../src/core';
import { isBraced, isDraw, isMelee } from './roles';
import { runLane, type LaneRun, type LaneSetup } from './scenarios';
import { contentVariant } from './variants';

/** 4.10: the bait's gain with the cut minus its gain without it, at least this much (bp: 15 points). */
export const BAIT_GAIN_MIN_BP = 1500;
/** The samurai the arms attack (4.10: "four ready Foot Samurai"). */
export const BAIT_SAMURAI = 4;
/**
 * How long after the first card the second one spawns (ms), at the same `p`. 4.10's `cut_bait` says "a Pike Pair 1.5 s
 * ahead of a Stirrup Spear", but a 1.5 s spawn gap does not put the pikes ahead: they halt at their reach (70) to poke,
 * the faster, wider Heavy walks past them and reaches the samurai first (in 12 of 12 seeds every samurai opened on the
 * Spear; push 21 FIX 1). From 1.65 s the samurai open on the pikes in every seed (1.60 s still opens on the Spear),
 * and so on past 3 s. 2.5 s sits about 0.85 s clear of that threshold, so a small speed change cannot flip the order
 * unnoticed (a test plays the gap ± 0.5 s). Every samurai opens on the pikes only from 3.3 s (at 3.2 s one still opens
 * on the Heavy in 23 of 24 seeds); that second threshold is not needed, so the gap stays at 2.5 s, where one samurai a
 * seed opens on the Heavy.
 * The bait check is 4.10's `cut_bait` (phase 4c).
 */
export const BAIT_GAP_MS = 2500;
/** Seeds per arm. */
export const BAIT_SEEDS = 12;

export interface BaitArm {
  /** The attackers' mean score (bp, the duel formula over HP left). */
  scoreBp: number;
  /** First Cuts started, summed over the arm's runs. */
  cuts: number;
}

export type BaitVerdict = 'pass' | 'fail' | 'inert' | 'invalid';

export interface BaitJudgement {
  /** The bait's gain with the cut, without it, and their difference (bp). */
  gainOnBp: number;
  gainOffBp: number;
  pointsBp: number;
  /** `inert`: no cut fired with the cut on (the sim builds the kind inert); `invalid`: a cut fired with it off. */
  verdict: BaitVerdict;
  /** True or false when judged; null when `inert` or `invalid`. */
  pass: boolean | null;
}

export interface BaitCheck extends BaitJudgement {
  age: AgeId;
  samurai: CardId;
  bait: CardId;
  heavy: CardId;
  /** The gold each arm spends, and the samurai's (reported: 4.10 holds the arms equal to each other). */
  armGold: number;
  samuraiGold: number;
  on: { bait: BaitArm; plain: BaitArm };
  off: { bait: BaitArm; plain: BaitArm };
}

/** The verdict from the two pairs of arms, with the cut (`on`) and with the Draw kind off (`off`). Pure. */
export function baitVerdict(on: { bait: BaitArm; plain: BaitArm }, off: { bait: BaitArm; plain: BaitArm }): BaitJudgement {
  const gainOnBp = on.bait.scoreBp - on.plain.scoreBp;
  const gainOffBp = off.bait.scoreBp - off.plain.scoreBp;
  const pointsBp = gainOnBp - gainOffBp;
  const verdict: BaitVerdict =
    off.bait.cuts + off.plain.cuts > 0 ? 'invalid' : on.bait.cuts + on.plain.cuts === 0 ? 'inert' : pointsBp >= BAIT_GAIN_MIN_BP ? 'pass' : 'fail';
  return { gainOnBp, gainOffBp, pointsBp, verdict, pass: verdict === 'pass' ? true : verdict === 'fail' ? false : null };
}

/** The cards of the bait check in `content`'s First Cut age, or null when the content has no First Cut troop. */
export function baitCards(content: CompiledContent): { age: AgeId; samurai: UnitDef; bait: UnitDef; heavy: UnitDef } | null {
  const samurai = Object.values(content.units).find(isDraw);
  if (!samurai) return null;
  const same = Object.values(content.units).filter((u) => u.age === samurai.age && u.id !== samurai.id && isMelee(u) && !u.tags.includes('air'));
  const squads = (u: UnitDef): number => ((u.squad?.count ?? 1) >= 2 ? 0 : 1);
  const bait = same
    .filter((u) => u.group === 'infantry' && u.rarity === 'common' && u.cost > 0)
    .sort((a, b) => squads(a) - squads(b) || a.cost - b.cost || a.id.localeCompare(b.id))[0];
  const heavy = same.filter((u) => u.group === 'heavy' && u.starter === true)[0] ?? same.find((u) => u.group === 'heavy');
  if (!bait || !heavy) return null;
  return { age: samurai.age, samurai, bait, heavy };
}

/** One arm: `first` at the start, `second` `gapMs` later ({@link BAIT_GAP_MS}); both sides charge (no flag held). */
export function baitArmSetup(samurai: CardId, first: CardId | null, second: CardId | null, seed: number, gapMs: number = BAIT_GAP_MS): LaneSetup {
  const attackers = [
    ...(first !== null ? [{ card: first, count: 1, p: 250 }] : []),
    ...(second !== null ? [{ card: second, count: 1, p: 250, delayMs: gapMs }] : []),
  ];
  return {
    groups: [attackers, [{ card: samurai, count: BAIT_SAMURAI, p: 450 }]],
    hold: [null, null],
    seconds: 60,
    seed,
  };
}

function arm(content: CompiledContent, samurai: CardId, first: CardId, second: CardId, seeds: number): BaitArm {
  const runs: LaneRun[] = Array.from({ length: seeds }, (_, k) => runLane(content, baitArmSetup(samurai, first, second, 1 + k)));
  const n = Math.max(1, runs.length);
  return {
    scoreBp: Math.trunc(runs.reduce((a, r) => a + r.scoreBp, 0) / n),
    cuts: runs.reduce((a, r) => a + r.cuts, 0),
  };
}

/** The bait check on `content` (with the cut) and on its `draw.off` variant (the control); null without a First Cut troop. */
export function baitCheck(content: CompiledContent, seeds: number = BAIT_SEEDS): BaitCheck | null {
  const cards = baitCards(content);
  if (!cards) return null;
  const { age, samurai, bait, heavy } = cards;
  const off = contentVariant(content, 'draw.off');
  const pair = (c: CompiledContent): { bait: BaitArm; plain: BaitArm } => ({
    bait: arm(c, samurai.id, bait.id, heavy.id, seeds),
    plain: arm(c, samurai.id, heavy.id, bait.id, seeds),
  });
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

/** `cut_charge`: the share of the Heavy's charge swings a First Cut must spoil (bp; 4.10: "in ≥ 95% of runs"). */
export const CUT_CHARGE_SPOIL_MIN_BP = 9500;
/** Seeds for `cut_charge` and `cut_brace` (20, so one run is 5% of the share `cut_charge` judges). */
export const CUT_TELL_SEEDS = 20;
/** `cut_brace`: the Foot Samurai screening each Stirrup Spear. */
export const BRACE_SCREEN = 2;

/**
 * Equal gold for a side of `unit`-gold groups against troops of `cost`: the number of groups (1 to 4) and of troops
 * whose gold is closest, the smallest relative gap first (compared in integers), then the fewest groups. Pure.
 */
export function braceCounts(unit: number, cost: number): { groups: number; troops: number; gold: [number, number] } {
  const c = Math.max(1, cost);
  let best = { groups: 1, troops: Math.max(1, Math.round(unit / c)) };
  // the gap |k·unit − t·cost| over max(k·unit, t·cost), kept as a fraction
  const gapOf = (k: number, t: number): [number, number] => [Math.abs(k * unit - t * c), Math.max(1, k * unit, t * c)];
  for (let k = 2; k <= 4; k += 1) {
    const t = Math.max(1, Math.round((k * unit) / c));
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
  /** The share of charge swings spoiled (bp; 0 when none started). */
  spoiledBp: number;
  /** The Heavy's mean score (bp) with the cut and with the Draw kind off. */
  heavyOnBp: number;
  heavyOffBp: number;
  cutsOn: number;
  cutsOff: number;
  verdict: TellVerdict;
}

/** `cut_charge`: Foot Samurai holding at the flag (450) against the Stirrup Spear charging in at full run-up from p 250. */
export function cutChargeSetup(samurai: CardId, nSamurai: number, heavy: CardId, nHeavy: number, seed: number): LaneSetup {
  return {
    groups: [[{ card: heavy, count: nHeavy, p: 250, charged: true }], [{ card: samurai, count: nSamurai, p: 450 }]],
    hold: [null, 450],
    seconds: 60,
    seed,
  };
}

/**
 * `cut_charge` (item 15 4.10 G2, a reported tell, not a counter row): at equal gold, Foot Samurai holding at the flag
 * against the age's starter Heavy (the Stirrup Spear) at full run-up. Pass: a cut spoils at least
 * {@link CUT_CHARGE_SPOIL_MIN_BP} of the charge swings, while the Heavy still wins the fight (its score above 50%).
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
  const sum = (rs: readonly LaneRun[], f: (r: LaneRun) => number): number => rs.reduce((a, r) => a + f(r), 0);
  const chargeSwings = sum(on, (r) => r.chargeHits);
  const spoiled = sum(on, (r) => r.chargeSpoiled);
  const spoiledBp = chargeSwings > 0 ? Math.trunc((spoiled * BP) / chargeSwings) : 0;
  const heavyOnBp = Math.trunc(sum(on, (r) => r.scoreBp) / Math.max(1, on.length));
  const heavyOffBp = Math.trunc(sum(off, (r) => r.scoreBp) / Math.max(1, off.length));
  const cutsOn = sum(on, (r) => r.cuts);
  const cutsOff = sum(off, (r) => r.cuts);
  return {
    samurai: samurai.id,
    heavy: heavy.id,
    counts: { samurai: nSamurai, heavy: nHeavy },
    chargeSwings,
    spoiled,
    spoiledBp,
    heavyOnBp,
    heavyOffBp,
    cutsOn,
    cutsOff,
    verdict: tellVerdict(cutsOn, cutsOff, spoiledBp >= CUT_CHARGE_SPOIL_MIN_BP && heavyOnBp > BP / 2),
  };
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
  verdict: TellVerdict;
}

/**
 * `cut_brace`: `nHeavy` Heavies behind {@link BRACE_SCREEN} ready Foot Samurai each, held at 450; the Brace troops charge
 * in from p 300.
 */
export function cutBraceSetup(samurai: CardId, heavy: CardId, nHeavy: number, brace: CardId, nBrace: number, seed: number): LaneSetup {
  return {
    groups: [[{ card: brace, count: nBrace, p: 300 }], [{ card: samurai, count: BRACE_SCREEN * nHeavy, p: 450 }, { card: heavy, count: nHeavy, p: 420 }]],
    hold: [null, 450],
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
    verdict: tellVerdict(cutsOn, cutsOff, null),
  };
}
