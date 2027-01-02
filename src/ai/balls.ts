/**
 * Held long-range balls (SIG-AI job 2, 2026-12-21; a live fix, outside the signature drops). GATES found that a ball
 * of Long range and Ranged troops behind a thin front, held at the flag (800) with the Support aura, beat tier VII
 * 78% in Short War on the live content; the B12 exploit set never covered it (`tools/proxies.ts` `longrange_ball`:
 * 73% in Short and 74% in Standard War against this AI before the fix, n = 100 each).
 *
 * Traced, the ball wins by massing. Tier VII read it like any held line (its value ×1.5 plus the enemy turrets in the
 * push gate's D), so it banked, researched and baited while the ball grew to the pop cap; there the ball's arcs land
 * on standing troops (a walking one steps out of the circle, A2.7), and it beat an army of equal value. Tier V, which
 * reads no held line, went at it whenever it could and kept it small (38% in Short War).
 *
 * So from tier V, against an enemy army that fields Long range troops worth {@link LONG_RANGE_BALL_MIN} or more
 * (read from the cards: a Ranged troop whose first attack is an arc with a minimum range):
 *
 * - A held ball is fought early and often: its D is its own plain value (it stands at its flag, outside its turrets'
 *   reach), and a wave goes once the bot's army is worth {@link LR_BALL_WAVE_BP} of it.
 * - A set ball (held 20 s, worth 300+) is matched by training, not banking: while the bot's army is worth less, the
 *   failed gate neither banks nor starts a Treasury goal, and no War Council item is bought.
 * - No bait goes into a held one: every bait charged the whole army at it.
 * - The train scores add healers and splash against a held one ({@link ballMixBonus}).
 *
 * Measured with the rules removed one at a time (live, n = 100 each, Short / Standard War against tier VII, from 32% /
 * 43% with all of them): early waves 66% / 70%, the train mix 41% / 57%, no bait 42% / 54%, no War Council item 38% /
 * 50%, matching by training 31% / 45%. Two more rules were built and measured without effect, so they are left out:
 * meeting a released long-range ball head-on, and taking the flag onto shooters that shell the bot's line from outside
 * its turret cover (docs/signatures/reports/ai.md, Job 2).
 *
 * Same observation, same commands as a player (A7.1). Money in whole gold, ratios in bp.
 */
import type { CardId } from '@/contracts';
import { BP, randRange, TICKS_PER_SECOND, type Sfc32State } from '@/core';
import type { CardBook, UnitCard } from './book';
import type { View } from './view';

/** An enemy army with Long range troops worth this much (whole gold) on the lane fields a long-range ball. */
export const LONG_RANGE_BALL_MIN = 150;
/** A wave goes at a held long-range ball once the bot's army is worth this share (bp) of the ball's plain value. */
export const LR_BALL_WAVE_BP = 6000;
/** Train-score bonuses (bp) against a held long-range ball: Support cards, and cards whose first attack splashes. */
export const BALL_SUPPORT_BONUS = 6000;
export const BALL_SPLASH_BONUS = 3000;

/**
 * The enemy's Long range troops on the lane (whole gold): ground Ranged troops whose first attack is an arc with a
 * minimum range (A2.7 H6, the card's own data).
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
 * A card's train-score bonus (bp) against a held long-range ball: a Support card (its heal or aura keeps the army
 * standing under the arcs; the bot fielded 1% Support there, the ball 20%) and a card whose first attack splashes (a
 * held ball is a clump).
 */
export function ballMixBonus(c: UnitCard): number {
  return (c.group === 'support' ? BALL_SUPPORT_BONUS : 0) + ((c.shot?.splash ?? 0) > 0 ? BALL_SPLASH_BONUS : 0);
}

/*
 * Held shield balls (SIG-AI job 3, 2026-12-22; a live fix, outside the signature drops). GATES' G5 ablation found that
 * the cover ball's gain is not the drop's: shooters held at the flag behind Shield Wall infantry beat tier VII 83% in
 * Short War on the live rules (`tools/proxies.ts` `shield_ball`: 80% in Short and 88% in Standard War against this
 * AI before the fix, n = 100 each). Its shooters are not Long range, so the job-2 answer never woke for it.
 *
 * It wins by the hold and the Shield Wall front, not by its shooters (on Charge it wins 2%; with the baseline Infantry
 * in front, 49%). The bot banked for a wave against its turrets and 1.5× its line while it massed to the pop cap, then
 * lost the pop-cap fight at equal value, its Heavies trading worst. So from tier V, once the enemy has held a line
 * SHIELD_BALL_READ_TICKS with Shield Wall troops making up SHIELD_BALL_SHARE_BP of it, and for
 * SHIELD_BALL_MEMORY_TICKS after the bot last saw that:
 *
 * - A held line's D is its plain value, and a wave goes once the bot's army is worth as much ({@link
 *   SHIELD_BALL_WAVE_BP}; job 2's 0.6 applies where a long-range ball is read too).
 * - Heavy cards score {@link SHIELD_BALL_HEAVY_PENALTY} less, and a card the bot has just trained 4 to 6 times in a
 *   row ({@link shieldRunCap}) scores {@link SHIELD_BALL_RUN_PENALTY} less until it trains another ({@link
 *   shieldMixBonus}; job 4). Job 3 gave Infantry +8,000 instead, which made the same answer a column of one card
 *   (REVIEW job 8's S2-1: 39-43 Footmen in a row): a person plays a mix.
 * - Tiers VIII-X keep {@link SHIELD_BALL_BASE_TURRETS} base turret, not two (tier X: 39% / 40% with it, 54% / 47%
 *   without, n = 100).
 *
 * Measured with the rules removed one at a time (live, n = 100 each, Short / Standard War against tier VII, from 29% /
 * 34% with all of them, job 3's Infantry bonus in place): waves at parity 45% / 57.5%, the Infantry bonus 56% / 69%,
 * the memory cut to 30 s 38% / 50%; an instant read 29% / 33% (the delay costs nothing). Keeping the Home power's cost
 * against the ball and letting this gate win over job 2's measured no effect and are left out. Job 4's mix (n = 400):
 * 36.4% / 37.8%; with the Heavies let back in 51-55% / 71-73%, with the runs left long 32% / 26% (n = 100); a run of
 * 3-5 instead of 4-6 40.3% / 42.5% (n = 400). docs/signatures/reports/ai.md, Jobs 3 and 4.
 */

/** A held line whose Shield Wall troops make up this share (bp) of its value ... */
export const SHIELD_BALL_SHARE_BP = 2500;
/** ... and are worth at least this much (whole gold: two Infantry Commons) is a shield ball. */
export const SHIELD_BALL_MIN = 100;
/** The bot reads a shield ball once the enemy has held its line this long: a person's read, not the first frame. */
export const SHIELD_BALL_READ_TICKS = 20 * TICKS_PER_SECOND;
/**
 * A read shield ball stays read this long after the bot last saw it, as a player remembers how the enemy plays: its
 * front thins as the fight goes on, it charges at the pop cap and holds again.
 */
export const SHIELD_BALL_MEMORY_TICKS = 120 * TICKS_PER_SECOND;
/** A wave goes at a held shield ball once the bot's army is worth this share (bp) of the ball's plain value. */
export const SHIELD_BALL_WAVE_BP = 10000;
/** Train-score penalty (bp) for Heavy cards against a shield ball: they reach its front late and alone. */
export const SHIELD_BALL_HEAVY_PENALTY = 8000;
/**
 * The bot's normal card variety against a shield ball (SIG-AI job 4, REVIEW job 8's S2-1): once it has trained one card
 * a few times in a row, SHIELD_BALL_RUN_MIN to SHIELD_BALL_RUN_MAX (drawn for each run, as a person varies it), that
 * card scores SHIELD_BALL_RUN_PENALTY less until it trains another, so no column of one card forms.
 */
export const SHIELD_BALL_RUN_MIN = 4;
export const SHIELD_BALL_RUN_MAX = 6;
export const SHIELD_BALL_RUN_PENALTY = 8000;
/**
 * Base turrets (`TierParams.baseTurrets`; 2 from tier VIII until TOP-TIERS 2a, 1 since) kept on spare gold while a shield ball is read: it holds
 * out of their reach, so the gold goes to the army (tier X: 54% / 47% with two, 22% / 38% with one, n = 100).
 */
export const SHIELD_BALL_BASE_TURRETS = 1;

/** The Shield Wall troops (`UnitCard.shieldWall`) of the enemy's ground army between `mid` and `to` (whole gold). */
export function shieldWallValue(v: View, mid: number, to: number): number {
  let sum = 0;
  for (const u of v.foes) if (!u.air && !u.summoned && !u.levy && u.def?.shieldWall === true && u.p >= mid && u.p < to) sum += u.value;
  return sum;
}

/** A held line worth `held` with `shields` of Shield Wall troops in it is a shield ball (both whole gold). */
export function isShieldBall(shields: number, held: number): boolean {
  return shields >= SHIELD_BALL_MIN && shields * BP >= SHIELD_BALL_SHARE_BP * held;
}

/**
 * A card's train-score change (bp) against a shield ball: no Heavies, and no long run of one card. `run` is how many
 * times in a row the bot has just trained this card (0 when its last train was another), `cap` the length drawn for
 * that run ({@link shieldRunCap}; 0 while none is drawn).
 */
export function shieldMixBonus(c: UnitCard, run: number, cap: number): number {
  return (c.group === 'heavy' ? -SHIELD_BALL_HEAVY_PENALTY : 0) - (cap > 0 && run >= cap ? SHIELD_BALL_RUN_PENALTY : 0);
}

/** How many of one card the bot trains in a row against a shield ball this time: drawn once per run, seeded. */
export function shieldRunCap(rng: Sfc32State): number {
  return randRange(rng, SHIELD_BALL_RUN_MIN, SHIELD_BALL_RUN_MAX);
}

/*
 * Held line balls behind a stagger or Cover front (SIG-AI job 5, drop 1; GATES-2's `line_ball`). Shooters held at the
 * flag (800) behind the age's Infantry Common, which drop 1 makes a stagger troop (the Bonker, the Hoplite: every
 * third swing cancels the target's pending windup) or a Cover troop (the Footman: straight shots from ahead lose a
 * quarter), beat tier VII 50.5% in Short War on drop content against 17.8% on live (n = 400). The lead's ablation puts
 * the gain on that front: the Hoplite's stagger 49%, the Footman's Cover 28%, the Bonker's stagger 22%.
 *
 * The bot read no ball in Stone and Bronze (no Long range troop, no Shield Wall troop), so it banked against the
 * turrets and 1.5× the held line while the ball massed, then fed melee into the staggering front. So from tier V, on
 * the drop's facts only (live cards have no stagger or Cover), once the enemy has held a line
 * {@link LINE_BALL_READ_TICKS} worth {@link LINE_BALL_MIN_VALUE} with stagger or Cover troops worth
 * {@link LINE_BALL_FRONT_MIN} and {@link LINE_BALL_FRONT_BP} of it in front, and for SHIELD_BALL_MEMORY_TICKS after the
 * bot last saw that, it is fought as a shield ball is (its plain value, waves at parity), and the train scores add the
 * front cards' own answers ({@link lineAnswers}).
 */

/** A held line with stagger or Cover troops worth this much (whole gold) and this share (bp) of it in front. */
export const LINE_BALL_FRONT_MIN = 100;
export const LINE_BALL_FRONT_BP = 1000;
/**
 * A line ball is read once held this long, worth this much (whole gold): sooner and smaller than a shield ball
 * (20 s, 300), because the staggering front wins the first small fights and the ball then outgrows the bot (traced:
 * the bot's first push into a Bonker and Hoplite front at 1:40 left it 175 gold of army against 225, and it banked
 * while the ball grew to 1,475 by 5:20). Read at 20 s and 300 gold, the ball won 32% in Short War; here, 22%.
 */
export const LINE_BALL_READ_TICKS = 10 * TICKS_PER_SECOND;
export const LINE_BALL_MIN_VALUE = 150;
/**
 * Train-score bonus (bp) for the answers to a held line ball's front: the named counters of its stagger and Cover
 * cards (`signature.counters`, the drop's own answers). Halved per own answer out, queued or among the bot's last four
 * trains, as job 4 keeps the bot's card variety.
 */
export const LINE_BALL_ANSWER_BONUS = 6000;

/** The stagger and Cover troops of the enemy's ground army between `mid` and `to` (whole gold); 0 on live content. */
export function lineFrontValue(v: View, mid: number, to: number): number {
  let sum = 0;
  for (const u of v.foes) {
    const s = u.def?.sig;
    if (u.air || u.summoned || u.levy || u.p < mid || u.p >= to || !s || (!s.shove && s.cover === null)) continue;
    sum += u.value;
  }
  return sum;
}

/** A held line worth `held` with `front` of stagger or Cover troops is a line ball (both whole gold). */
export function isLineBall(front: number, held: number): boolean {
  return front >= LINE_BALL_FRONT_MIN && front * BP >= LINE_BALL_FRONT_BP * held;
}

/**
 * The answers to the stagger and Cover troops on the lane: their cards' named counters. Each card's train bonus
 * ({@link LINE_BALL_ANSWER_BONUS}, halved per own answer out, queued or among `recent`); null while none stands there.
 */
export function lineAnswers(v: View, book: CardBook, recent: readonly CardId[]): ((c: UnitCard) => number) | null {
  const named = new Set<CardId>();
  for (const u of v.foes) {
    const s = u.def?.sig;
    if (u.air || u.summoned || u.levy || !s || (!s.shove && s.cover === null)) continue;
    for (const x of book.content.units[u.card]?.signature?.counters ?? []) named.add(x);
  }
  if (named.size === 0) return null;
  let out = 0;
  for (const u of v.mine) if (named.has(u.card)) out += 1;
  for (const id of [...v.queue, ...recent]) if (named.has(id)) out += 1;
  const bonus = Math.trunc(LINE_BALL_ANSWER_BONUS / (1 + out));
  return (c) => (named.has(c.id) ? bonus : 0);
}

