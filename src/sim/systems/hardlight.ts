/**
 * Hardlight Cover and the EMP switch (signatures drop 3, DESIGN A18.17.18; PLAN-3 6.3 item 1).
 *
 * - **The switch** (B3 step 7, inside the EMP pulse, between the shield strip and the mech stun): every enemy hardlight
 *   Cover troop in the pulse's radius (not underground; forts are never in it) is switched off until `tick +
 *   hardlightOffMs`. A later end replaces an earlier one and never shortens it; a pulse that would not move the end
 *   (a second Saboteur in the same tick) does nothing. The switch zeroes the trooper's `coverBp` and `coverStops` and
 *   takes it out of this tick's coverers, so shots landing in this tick's step 13 pass; its wall partners keep this
 *   tick's values (then their grace).
 * - **Off** (`coverOffUntil` > tick): the formation pass (step 6) treats the trooper as a stunned member: it holds no
 *   shield up, links nobody, has no `cover` role and no grace. It still fights and still blocks raiders.
 * - **On again** on the first tick ≥ `coverOffUntil` (the formation pass emits `hardlight { on: true }` there), with no
 *   reboot delay. Other stuns keep the built rule (the shield drops from the next tick's pass).
 * `coverOffUntil` exists only on hardlight Cover troops in content where some EMP switches hardlight off (M0's slot,
 * 0 at spawn), so nothing here runs, and nothing new is hashed, on any content before drop 3.
 */
import { isStunned } from '../damage';
import { emit } from '../events';
import type { Ctx, UnitRt } from '../state';

/** Is this troop's hardlight Cover switched off this tick? False for every troop without the slot. */
export function coverOff(ctx: Ctx, u: UnitRt): boolean {
  return u.coverOffUntil !== undefined && ctx.tick < u.coverOffUntil;
}

/**
 * The formation pass's "out of the wall" test (step 6): stunned, or a hardlight trooper switched off. Such a troop
 * holds no shield up, is no member (so it links nobody and takes no role) and loses its grace at once.
 */
export function shieldDown(ctx: Ctx, u: UnitRt): boolean {
  return isStunned(u) || coverOff(ctx, u);
}

/** Step 6: a switched-off trooper comes on again on this tick (the first tick ≥ its end): `hardlight { on: true }`. */
export function hardlightOn(ctx: Ctx, u: UnitRt): void {
  if (u.coverOffUntil === ctx.tick && u.hp > 0) emit(ctx, { e: 'hardlight', id: u.id, on: true });
}

/**
 * Step 7, one enemy of an EMP pulse: switches `e`'s hardlight Cover off for `offTicks` (0 = this EMP has no switch).
 * Only troops that carry the slot are switched; the later end wins and an end that would not move is no switch.
 */
export function switchHardlight(ctx: Ctx, src: UnitRt, e: UnitRt, offTicks: number): void {
  if (offTicks <= 0 || e.coverOffUntil === undefined || e.hp <= 0) return;
  const until = ctx.tick + offTicks;
  if (until <= e.coverOffUntil) return;
  e.coverOffUntil = until;
  // Shots landing this tick pass: no share, no stops, out of this tick's coverers (A18.17.18).
  e.coverBp = 0;
  e.coverStops = 0;
  const list = ctx.coverers[e.side];
  const i = list.indexOf(e);
  if (i >= 0) list.splice(i, 1);
  emit(ctx, { e: 'hardlight', id: e.id, on: false, by: src.id, untilTick: until });
}
