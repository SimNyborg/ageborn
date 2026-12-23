/**
 * Backstep (signatures drop 2, DESIGN A18.17.17; B3 step 15, movement): a skirmisher that keeps its distance.
 *
 * When an enemy melee troop (a ground troop whose first attack is shorter than the ranks' line,
 * `economy.formation.meleeRangeLu`, A2.7: 100 lu without it) comes within `triggerLu` edge to edge, ahead of or
 * level with the troop, and the troop has no pending windup (it is between shots), it hops back `hopLu` toward its
 * own gate over `hopMs` on the leap machinery: untargetable by melee during the hop (A2.7 `canHit`), no attacks, no
 * abilities, no blocking. It never hops past its own gate (a shorter hop near it, none at it) and hops at most once
 * per `everyMs`, counted from the hop's start. Each squad member hops on its own. A stunned, leaping or air troop
 * never hops. Event `backstep { id, fromX, toX }`.
 *
 * State: `UnitRt.backstepTick` (no hop before it), with the leap fields while a hop flies, hashed on Backstep troops
 * only (A18.17.13). O(n) per Backstep troop per tick, and only while its cooldown is over.
 */
import { isLeaping, isStunned } from '../damage';
import { emit } from '../events';
import { edgeDist, isAheadOrLevel, pOf, xOf } from '../geometry';
import type { UnitRules } from '../rules';
import { isUnder } from '../sig2bRules';
import type { Ctx, UnitRt } from '../state';
import { alive, unitRules } from '../units';

/** Starts a hop when the troop's Backstep triggers this tick (called before the leaps move, step 15). */
export function tryBackstep(ctx: Ctx, u: UnitRt, r: UnitRules): void {
  const b = r.sig2b?.backstep;
  if (!b || u.backstepTick === undefined || ctx.tick < u.backstepTick) return;
  if (u.air || u.fort || isLeaping(u) || isStunned(u) || u.tunnel?.phase === 'digging' || u.tunnel?.phase === 'surfacing') return;
  // Between shots only: a pending windup keeps the troop where it stands.
  for (const st of u.attacks) if (st.impactTick !== 0) return;
  if (!meleeWithin(ctx, u, r, b.trigger)) return;
  const p = pOf(u.x, u.side);
  const to = p > b.hop ? p - b.hop : 0;
  if (to >= p) return;
  u.backstepTick = ctx.tick + b.everyTicks;
  u.leapFrom = u.x;
  u.leapTo = xOf(to, u.side);
  u.leapStart = ctx.tick;
  u.leapEnd = ctx.tick + b.hopTicks;
  u.mode = 'leap';
  emit(ctx, { e: 'backstep', id: u.id, fromX: u.leapFrom, toX: u.leapTo });
}

/** Is an enemy melee ground troop within `reach` edge to edge, ahead of or level with the troop? */
function meleeWithin(ctx: Ctx, u: UnitRt, r: UnitRules, reach: number): boolean {
  const line = ctx.econ.raidLine;
  for (const e of ctx.s.units) {
    if (e.side === u.side || !alive(e) || e.air || e.fort || isUnder(e)) continue;
    if (!isAheadOrLevel(u.side, u.x, e.x)) continue;
    const er = unitRules(ctx, e);
    const a0 = er.attacks[0];
    if (!a0 || a0.range >= line) continue;
    if (edgeDist(u.x, r.half, e.x, er.half) <= reach) return true;
  }
  return false;
}
