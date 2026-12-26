/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10): the scripted bait check of the First Cut.
 *
 * Four ready Foot Samurai hold the flag. Two arms attack them with the same gold and the same cards, a Pike Pair and a
 * Stirrup Spear, in the opposite order: the **bait** arm sends the Pike Pair first and the Stirrup Spear two seconds
 * later, so the samurai spend their cuts on the cheap pair and the Heavy meets drawn blades; the **plain** arm sends the
 * Heavy first. The bait's gain is the bait arm's score minus the plain arm's. A control pair plays the same two arms
 * with the Draw kind off (`draw.off`), where order alone and gold alone are all that is left. The gate: the gain with
 * the cut minus the gain without it is at least {@link BAIT_GAIN_MIN_POINTS} points, so the gain is the counterplay's.
 *
 * The cards are read from the content: the age's First Cut troop (`isDraw`), its starter Heavy and its cheapest
 * Common melee Infantry squad with a cost (the Pike Pair; never the camp's free levy), all of the same age. Pure and
 * deterministic, like the other scenarios.
 *
 * The check needs the cut to fire. Until the sim plays the First Cut (item 15 9.1: the kind is built inert, its state
 * only), no cut starts in either arm, the two pairs score the same, and the check reports that it cannot judge yet
 * (`pass: null`) rather than a failure.
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { BP } from '../../src/core';
import { isDraw, isMelee } from './roles';
import { runLane, type LaneRun, type LaneSetup } from './scenarios';
import { contentVariant } from './variants';

/** 4.10: the bait's gain with the cut minus its gain without it, at least this many points. */
export const BAIT_GAIN_MIN_POINTS = 15;
/** The samurai the arms attack (4.10: "four ready Foot Samurai"). */
export const BAIT_SAMURAI = 4;
/** How long after the first card the second one comes (ms): inside the drawn window, after the cut is spent. */
export const BAIT_GAP_MS = 2000;
/** Seeds per arm. */
export const BAIT_SEEDS = 12;

export interface BaitArm {
  /** The attackers' mean score (bp, the duel formula over HP left). */
  scoreBp: number;
  /** First Cuts started per run, on the mean. */
  cuts: number;
}

export interface BaitCheck {
  age: AgeId;
  samurai: CardId;
  bait: CardId;
  heavy: CardId;
  /** The gold each arm spends, and the samurai's (reported: 4.10 holds the arms equal to each other). */
  armGold: number;
  samuraiGold: number;
  on: { bait: BaitArm; plain: BaitArm };
  off: { bait: BaitArm; plain: BaitArm };
  /** The bait's gain with the cut, without it, and their difference (points). */
  gainOn: number;
  gainOff: number;
  points: number;
  /** True or false when judged; null while no cut fires in the arms with the cut on (the inert kind). */
  pass: boolean | null;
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

/** One arm: `first` at the start, `second` {@link BAIT_GAP_MS} later, both charging the held samurai. */
function armSetup(samurai: CardId, first: CardId, second: CardId, seed: number): LaneSetup {
  return {
    groups: [
      [
        { card: first, count: 1, p: 250 },
        { card: second, count: 1, p: 250, delayMs: BAIT_GAP_MS },
      ],
      [{ card: samurai, count: BAIT_SAMURAI, p: 450 }],
    ],
    hold: [null, 450],
    seconds: 60,
    seed,
  };
}

function arm(content: CompiledContent, samurai: CardId, first: CardId, second: CardId, seeds: number): BaitArm {
  const runs: LaneRun[] = Array.from({ length: seeds }, (_, k) => runLane(content, armSetup(samurai, first, second, 1 + k)));
  const n = Math.max(1, runs.length);
  return {
    scoreBp: Math.trunc(runs.reduce((a, r) => a + r.scoreBp, 0) / n),
    cuts: runs.reduce((a, r) => a + r.cuts, 0) / n,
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
  const gainOn = (on.bait.scoreBp - on.plain.scoreBp) / (BP / 100);
  const gainOff = (offPair.bait.scoreBp - offPair.plain.scoreBp) / (BP / 100);
  const points = gainOn - gainOff;
  return {
    age,
    samurai: samurai.id,
    bait: bait.id,
    heavy: heavy.id,
    armGold: bait.cost + heavy.cost,
    samuraiGold: samurai.cost * BAIT_SAMURAI,
    on,
    off: offPair,
    gainOn,
    gainOff,
    points,
    pass: on.bait.cuts + on.plain.cuts === 0 ? null : points >= BAIT_GAIN_MIN_POINTS,
  };
}
