/**
 * Held balls (SIG-AI job 2, 2026-12-21). GATES found that a ball of Long range and Ranged troops behind a thin front,
 * held at the flag (800) with the Support aura, beat tier VII 78% in Short War on the live content: the B12 exploit
 * set never covered it (`tools/proxies.ts` `longrange_ball`). Traced, the bot lost it in two ways:
 *
 * - It fed the ball: the over-commit mistake sent its held army forward into the ball's fire every 20 s or so while
 *   the ball massed, for losses and no kills.
 * - It held under the ball's guns: once the ball charged and stopped in the bot's half, its shooters stood just
 *   outside the bot's turret cover with the bot's line in their reach, and the bot held at its flag (the rule that
 *   meets a released ball inside the turret cover) while their arcs hit its standing troops, which they cannot do
 *   to walking ones (A2.7). Nothing of the bot's reached them.
 *
 * So, from tier V: while a ball has been held for 20 s, the bot does not over-commit into it; and while the enemy
 * holds, shooters it cannot reach shell its line from outside its turret cover and its army can take the enemy army
 * in its half, it charges them. Same observation, same commands as a player (A7.1).
 *
 * Money in whole gold, distances in milli-lu (the bot's frame), ratios in bp.
 */
import { BP } from '@/core';
import type { CardBook, UnitCard } from './book';
import type { View } from './view';

/** Shooters worth this much (whole gold) shelling the bot's line from beyond its reach make it "outranged". */
export const OUTRANGED_MIN_VALUE = 100;
/** The bot goes at the shooters when its army is worth at least this share (bp) of the enemy army in its half. */
export const ENGAGE_BP = 8000;
/** The Hold flag goes this far past the nearest shooter (milli-lu), so the troops walk into contact. */
export const SHELL_FLAG_PAST = 30_000;

/** The bot's line: its frontmost trained ground unit, or the Hold flag when none is out (milli-lu). */
export function ownLine(v: View): number {
  let line = -1;
  for (const u of v.mine) if (!u.air && !u.summoned && !u.levy && u.p > line) line = u.p;
  return line >= 0 ? line : v.holdP;
}

/**
 * The enemy value that shells the bot's `line` from beyond its reach: enemy ground units (not summons or levies)
 * standing outside the bot's turret cover and short of `maxP` whose first attack reaches the line (within its range
 * and not inside its minimum range), where no unit of the bot's reaches them (its p plus its first attack's range
 * falls short).
 */
export function outrangedValue(v: View, book: CardBook, line: number, maxP: number): number {
  let ownReach = -1;
  for (const m of v.mine) {
    const s = m.def?.shot;
    if (!s || m.air) continue;
    if (m.p + s.range > ownReach) ownReach = m.p + s.range;
  }
  let sum = 0;
  for (const u of v.foes) {
    if (u.air || u.summoned || u.levy || u.p <= book.econ.turretCover || u.p >= maxP || u.p <= ownReach) continue;
    const s = u.def?.shot;
    if (!s || u.p - s.range > line || u.p - s.minRange < line) continue;
    sum += u.value;
  }
  return sum;
}

/** A ball with Long range troops worth this much (whole gold) is a long-range ball. */
export const LONG_RANGE_BALL_MIN = 150;
/** A wave goes at a held long-range ball once the bot's army is worth this share (bp) of the ball's plain value. */
export const LR_BALL_WAVE_BP = 6000;

/**
 * The enemy's Long range troops on the lane (whole gold): ground Ranged troops whose first attack is an arc with a
 * minimum range (A2.7 H6, the card's own data). Their arcs land where a target stood when they fired, so they hit
 * standing troops and miss walking ones.
 */
export function longRangeValue(v: View): number {
  let sum = 0;
  for (const u of v.foes) {
    const s = u.def?.shot;
    if (u.air || u.summoned || u.levy || !s || u.def?.group !== 'ranged' || !s.arc || s.minRange <= 0) continue;
    sum += u.value;
  }
  return sum;
}

/**
 * The train-score bonus (bp) a card gets against a held long-range ball: a Support card (its heal or aura keeps the
 * army standing under chip damage from arcs; the bot fielded 1% Support there against the ball's 20%) and a card whose
 * first attack splashes (a held ball is a clump).
 */
export const BALL_SUPPORT_BONUS = 6000;
export const BALL_SPLASH_BONUS = 3000;
export function ballMixBonus(c: UnitCard): number {
  return (c.group === 'support' ? BALL_SUPPORT_BONUS : 0) + ((c.shot?.splash ?? 0) > 0 ? BALL_SPLASH_BONUS : 0);
}

/** The enemy's trained ground army in the bot's half (whole gold). */
export function foeInMyHalf(v: View, mid: number): number {
  let sum = 0;
  for (const u of v.foes) if (!u.air && !u.summoned && !u.levy && u.p < mid) sum += u.value;
  return sum;
}

/**
 * Where to take the bot's line (tier V+), or null: the enemy holds, shooters in the bot's half worth
 * {@link OUTRANGED_MIN_VALUE} or more shell its line from outside its turret cover and beyond its reach, and its army
 * is worth at least {@link ENGAGE_BP} of the enemy army in its half. Then the bot moves its Hold flag onto the
 * nearest of those shooters (milli-lu), so its troops walk onto them and stop there, instead of standing under their
 * arcs at the turret cover or charging on into the ball's own half. (A held ball in its own half that reaches a
 * forward line is no reason to go at it: the flag stages short of it.)
 */
export function shellingFront(v: View, book: CardBook): number | null {
  const mid = book.econ.midLane;
  if (v.obs.foe.stance !== 'hold' || v.myArmy <= 0) return null;
  const line = ownLine(v);
  if (outrangedValue(v, book, line, mid) < OUTRANGED_MIN_VALUE) return null;
  if (v.myArmy * BP < ENGAGE_BP * foeInMyHalf(v, mid)) return null;
  let near = -1;
  for (const u of v.foes) {
    if (u.air || u.summoned || u.levy || u.p <= book.econ.turretCover || u.p >= mid) continue;
    const s = u.def?.shot;
    if (!s || u.p - s.range > line || u.p - s.minRange < line) continue;
    if (near < 0 || u.p < near) near = u.p;
  }
  return near >= 0 ? near : null;
}
