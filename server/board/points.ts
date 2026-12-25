/**
 * Daily points (item 41 design 4.3), from the server's own re-simulated outcome, never the client's claim.
 *
 * A win: 100 / 200 / 300 by difficulty + speed `round(100 × (bell − endTick) / bell)` + base HP in whole percent.
 * Not won (a draw, a loss, a Retreat): `round(50 × the share of the enemy base destroyed)`, 0-50. Integer math only.
 */
import type { MatchOutcome } from '@/contracts';
import { LOSS_POINTS, SPEED_POINTS, WIN_POINTS } from './rules';

export type Difficulty = keyof typeof WIN_POINTS;

/** `round(n / d)` for non-negative integers, halves up. */
function roundDiv(n: number, d: number): number {
  return Math.floor((2 * n + d) / (2 * d));
}

export interface DayResult {
  points: number;
  /** 'w' won, 'l' lost (a Retreat included), 'd' a draw. */
  r: 'w' | 'l' | 'd';
  /** The sim's reason (baseDestroyed, retreat, finalBell, ...). */
  why: string;
  tick: number;
  /** The player's base and the enemy base left, whole percent (0-100). */
  base: number;
  foe: number;
}

export function dayResult(o: MatchOutcome, difficulty: Difficulty, bellTick: number): DayResult {
  const base = Math.max(0, Math.min(100, roundDiv(Math.max(0, o.baseHpBp[0]), 100)));
  const foe = Math.max(0, Math.min(100, roundDiv(Math.max(0, o.baseHpBp[1]), 100)));
  const r = o.winner === 0 ? 'w' : o.winner === 1 ? 'l' : 'd';
  let points: number;
  if (r === 'w') {
    const left = Math.max(0, bellTick - Math.min(o.tick, bellTick));
    points = WIN_POINTS[difficulty] + roundDiv(SPEED_POINTS * left, bellTick) + base;
  } else {
    const destroyedBp = 10_000 - Math.max(0, Math.min(10_000, o.baseHpBp[1]));
    points = roundDiv(LOSS_POINTS * destroyedBp, 10_000);
  }
  return { points, r, why: o.reason, tick: o.tick, base, foe };
}
