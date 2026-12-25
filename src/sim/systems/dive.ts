/**
 * Signatures drop 3, SIM-A3 (DESIGN A18.17.18 Dive): the search and lock (B3 step 7, with the called strikes) and the
 * flight and escort (step 15). The landing is a delayed impact (`delayedImpact.ts`).
 *
 * - Search on ticks where `tick % 5 === 0`, for a ready diver (its cooldown over, no point locked) that is not stunned
 *   (`abilitySystem` skips stunned, leaping and burrowed units) while its side's dive lockout is over. The point is the
 *   standing enemy ground troop within `search` of the diver (centre to centre) with the most standing troops within
 *   `half` of its centre, itself included; ties to the troop nearer the diver, then the lower id. Fewer than
 *   `minTargets`: nothing happens and no cooldown starts.
 * - Standing: on the lane before the last movement step and did not move in it (`moved === 0`; a troop that has never
 *   had a movement step still shows its spawn mode `walk`). Forts, air, underground and leaping troops never stand.
 * - Lock: `diveAt { x, tick }`, the cooldown and the side lockout start, the diver's pending swings are dropped and it
 *   fires nothing until it lands. The damage is `damage` × level with the damage buff fixed now.
 * - Flight: each tick the diver covers the rest of the way to the locked x divided by the ticks left, rounded up, so it
 *   is over the point on the landing tick, whatever its speed (a stunned diver hangs where it is).
 * - Escort (`escort` ≥ 0) outside a dive: never more than `escort` ahead of its side's front-most ground troop (its own
 *   gate when none is out); beyond that line it flies back to it at its speed.
 */
import { cancelWindups, isLeaping, unitDamageBonusBp } from '../damage';
import { emit } from '../events';
import { centreDist, pOf } from '../geometry';
import { levelBp, type DiveRules, type UnitRules } from '../rules';
import { isUnder } from '../sig2bRules';
import { addDelayed } from '../sig3aRules';
import { catchOnMake } from './delayedImpact';
import type { Ctx, UnitRt } from '../state';
import { alive } from '../units';
import { BP } from '@/core';

/** Dive searches run on this tick grid (A18.17.18). */
export const DIVE_GRID = 5;

/**
 * A standing enemy troop: the point and its crowd are drawn from these (see the file comment). A troop that landed from
 * a leap or a hop in the last movement step moved in it (`stepLeap` sets `moved` 0 on its landing tick), so it does not
 * stand until the next one.
 */
export function isStanding(ctx: Ctx, u: UnitRt): boolean {
  if (!alive(u) || u.air || u.fort !== undefined || isUnder(u) || isLeaping(u) || u.moved !== 0 || u.mode === 'walk') return false;
  return !landedLastStep(ctx, u);
}

/** The troop's last leap or hop (Pounce, Backstep) ended in the movement step of the tick before this one. */
function landedLastStep(ctx: Ctx, u: UnitRt): boolean {
  if (u.leapFrom === 0 && u.leapTo === 0) return false;
  const r = ctx.rules.unitList[u.ci] as UnitRules;
  const last = ctx.tick - 1;
  if (r.pounce && last === u.leapStart + r.pounce.leapTicks) return true;
  const hop = r.sig2b?.backstep;
  return hop !== undefined && hop !== null && last === u.leapStart + hop.hopTicks;
}

/** B3 step 7: a ready diver looks for a point and locks it. */
export function diveSearch(ctx: Ctx, u: UnitRt, r: UnitRules, dv: DiveRules): void {
  if (ctx.tick % DIVE_GRID !== 0 || u.diveAt !== undefined) return;
  if (u.diveReadyTick === undefined || ctx.tick < u.diveReadyTick) return;
  const side = ctx.s.sides[u.side];
  if (side.diveLockTick === undefined || ctx.tick < side.diveLockTick) return;
  // The standing enemies in x order (units are kept in id order, so ties in x stay in id order).
  const stand: UnitRt[] = [];
  for (const e of ctx.s.units) if (e.side !== u.side && isStanding(ctx, e)) stand.push(e);
  if (stand.length < dv.minTargets || stand.length === 0) return;
  stand.sort((a, b) => a.x - b.x || a.id - b.id);
  let best: UnitRt | null = null;
  let bestN = 0;
  let bestD = 0;
  let lo = 0;
  let hi = 0;
  for (let i = 0; i < stand.length; i += 1) {
    const c = stand[i] as UnitRt;
    while ((stand[lo] as UnitRt).x < c.x - dv.half) lo += 1;
    if (hi < i) hi = i;
    while (hi + 1 < stand.length && (stand[hi + 1] as UnitRt).x <= c.x + dv.half) hi += 1;
    const d = centreDist(u.x, c.x);
    if (d > dv.search) continue;
    const n = hi - lo + 1;
    if (best === null || n > bestN || (n === bestN && (d < bestD || (d === bestD && c.id < best.id)))) {
      best = c;
      bestN = n;
      bestD = d;
    }
  }
  if (best === null || bestN < dv.minTargets) return;
  const landing = ctx.tick + dv.telegraph;
  u.diveAt = { x: best.x, tick: landing };
  u.diveReadyTick = ctx.tick + dv.every;
  side.diveLockTick = ctx.tick + dv.lockout;
  // It fires nothing during the telegraph: its windups are dropped and its next swings wait for the landing.
  cancelWindups(u);
  for (const st of u.attacks) if (st.nextAttackTick < landing) st.nextAttackTick = landing;
  const rec = addDelayed(ctx, {
    kind: 'dive',
    shape: dv.shape,
    side: u.side,
    src: u.id,
    card: u.card,
    check: true,
    caught: false,
    carrier: 0,
    on: false,
    x: best.x,
    tick: landing,
    dmg: Math.trunc((dv.damage * 100 * levelBp(ctx.econ, u.level)) / BP),
    buff: unitDamageBonusBp(ctx, u),
    radius: dv.half,
    cap: dv.maxTargets,
    ri: r.idx,
    ai: -1,
    vsTags: 0,
    vsBp: 0,
    cls: -1,
  });
  // A cast already running over the diver catches its dive (the lead's ruling 14.1.1).
  catchOnMake(ctx, rec);
  emit(ctx, { e: 'dive', id: u.id, phase: 'telegraph', shape: dv.shape, x: best.x, halfLu: Math.trunc(dv.half / 1000), impactTick: landing });
}

/**
 * B3 step 15: a diver's move this tick in its own frame (mlu), from the move `want` the air rules gave it, its speed
 * now (0 when stunned) and its side's front-most ground troop (`front`, own-frame p; −1 when none is out).
 */
export function diveWant(ctx: Ctx, u: UnitRt, r: UnitRules, want: number, speed: number, front: number): number {
  const dv = r.dive;
  if (dv === null) return want;
  const p = pOf(u.x, u.side);
  const at = u.diveAt;
  if (at !== undefined) {
    if (speed === 0) return 0;
    const gap = pOf(at.x, u.side) - p;
    const left = at.tick - ctx.tick;
    if (left <= 1) return gap;
    const mag = gap < 0 ? -gap : gap;
    const step = Math.trunc((mag + left - 1) / left);
    return gap < 0 ? -step : step;
  }
  if (dv.escort < 0) return want;
  const line = (front < 0 ? 0 : front) + dv.escort;
  if (p > line) {
    const back = p - line;
    return -(back < speed ? back : speed);
  }
  return p + want > line ? line - p : want;
}
