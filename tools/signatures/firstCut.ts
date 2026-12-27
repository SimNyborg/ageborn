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
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { isDraw, isMelee } from './roles';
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
 * Phase 4c's `cut_bait` scenario plays the same arms and takes this constant.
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
