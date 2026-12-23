/**
 * Burn (signatures drop 2, DESIGN A18.17.17): a status from an attack's `onHit`.
 *
 * - A hit that lands with a `burn` on-hit status sets the target burning for the status's duration: it takes the
 *   triggering hit's damage × `magnitudeBp` / 10,000 per second (the status's `amount`, centi per second).
 *   Reapplying keeps the larger amount (and its source) and the later expiry (A2.7).
 * - The ticks land on the heal and regen pulse grid (B3 step 6, beside regen): each pulse deals the amount for the
 *   pulse's share of a second, as a `hit` with `burn: true` credited to the source (kills and bounty as for its
 *   hits, `burnBy`). Shields absorb the ticks; Mail and Hardened shave each tick down to the −35% floor; nothing
 *   else of the A2.7 pipeline applies (the hit's own damage already went through it).
 * - While a troop burns, heals and regen on it are scaled by `economy.burn.healBp` (`burnHealBp`).
 * - `burnBy` exists only while the troop burns, so content without Burn hashes as before.
 */
import { BP, TICKS_PER_SECOND } from '@/core';
import type { ActiveStatus } from '@/contracts';
import { dealDamage, makeImpact } from '../damage';
import { emit } from '../events';
import type { StatusRules } from '../rules';
import type { Ctx, Impact, UnitRt } from '../state';

/** Is the troop burning (a live `burn` status with an amount)? */
export function isBurning(u: UnitRt): boolean {
  return u.burnBy !== undefined;
}

/**
 * Sets a troop burning from a hit of `dmg` centi (B3 step 13, with the hit's statuses). The amount per second is
 * the hit × `magnitudeBp`; a reapply keeps the larger amount (and the source that set it) and the later expiry.
 * Forts, the dead and a hit too small to burn are skipped.
 */
export function applyBurn(ctx: Ctx, t: UnitRt, st: StatusRules, imp: Impact, dmg: number): void {
  if (t.hp <= 0 || t.fort || st.ticks <= 0) return;
  const perSec = Math.trunc((dmg * st.magnitudeBp) / BP);
  if (perSec <= 0) return;
  const until = ctx.tick + st.ticks;
  let cur: ActiveStatus | null = null;
  for (const s of t.statuses) if (s.kind === 'burn') cur = s;
  let credit = true;
  if (cur) {
    if (until > cur.untilTick) cur.untilTick = until;
    if (st.magnitudeBp > cur.magnitudeBp) cur.magnitudeBp = st.magnitudeBp;
    // The larger burn wins and its source takes the credit; on a tie the later hit does (as A2.7's other statuses).
    if (perSec >= cur.amount) {
      cur.amount = perSec;
      cur.sourceId = imp.sourceId;
    } else credit = false;
  } else {
    t.statuses.push({ kind: 'burn', magnitudeBp: st.magnitudeBp, untilTick: until, amount: perSec, frozen: false, sourceId: imp.sourceId });
  }
  if (credit || t.burnBy === undefined) {
    t.burnBy = { id: imp.sourceId, card: imp.sourceCard, kind: imp.sourceKind, side: imp.side, dmgType: imp.dmgType };
  }
  emit(ctx, { e: 'statusApplied', id: t.id, kind: 'burn', ms: st.ticks * 50, frozen: false });
}

/**
 * One burn status in the status pass (B3 step 6), before its expiry check: on a pulse up to and including its last
 * tick it deals the pulse's share of the amount, so a 3 s burn ticks six times on the 0.5 s grid wherever it started.
 * When it ends, the credit goes.
 */
export function burnPulse(ctx: Ctx, u: UnitRt, st: ActiveStatus, onGrid: boolean): void {
  const tick = ctx.tick;
  if (onGrid && tick <= st.untilTick && st.amount > 0 && u.hp > 0) burnTick(ctx, u, st);
  if (st.untilTick <= tick) u.burnBy = undefined;
}

function burnTick(ctx: Ctx, u: UnitRt, st: ActiveStatus): void {
  const by = u.burnBy;
  if (!by) return;
  let v = Math.trunc((st.amount * ctx.econ.healPulseTicks) / TICKS_PER_SECOND);
  // Mail and Hardened (A18.5.2, A18.17.3): the flat cut, never past the −35% damage-taken floor.
  if (u.mail > 0) {
    const floor = Math.trunc((v * (BP - ctx.econ.caps.takenBp)) / BP);
    v = v - u.mail > floor ? v - u.mail : floor;
  }
  if (v <= 0) return;
  const imp = makeImpact(by.side, by.id, by.card);
  imp.sourceKind = by.kind;
  imp.dmgType = by.dmgType;
  dealDamage(ctx, imp, u, v, BP, true);
}

/** Heals and regen on a burning troop (A18.17.17): × `economy.burn.healBp`; unchanged without it. */
export function burnHealBp(ctx: Ctx, u: UnitRt, amount: number): number {
  const b = ctx.econ.burn;
  if (!b || u.burnBy === undefined) return amount;
  return Math.trunc((amount * b.healBp) / BP);
}
