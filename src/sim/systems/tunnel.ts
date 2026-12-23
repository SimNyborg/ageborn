/**
 * Tunnel (signatures drop 2, DESIGN A18.17.17, the item 8 prototype; B3 step 15 for the phases and the travel).
 *
 * A tunneler spawned while its side's stance is Charge (`sig2bRules.initSig2b`) goes through four phases, each
 * announced by a `tunnel { id, phase }` event:
 * - `digging` for `digMs` from its spawn: on the surface (hittable, it blocks and is blocked), but it cannot act
 *   (no attacks, no abilities, no movement);
 * - `under`: it travels underground toward the enemy gate at its speed (slows, stuns and the Siege march apply; the
 *   stance does not, it is committed). It is untargetable by troops, turrets and forts, takes no knockback, is never
 *   blocked and blocks nobody, traps ignore it, and powers hit it at `powerBp` (`underPowerBp`);
 * - `surfacing` once its front edge is `surfaceLu` from the enemy gate (at once if it already is), for
 *   `telegraphMs`: on the surface again, hittable, it cannot act;
 * - `up`: done. It works as its card says (a siege-only troop goes for the gate; its death blast stays) and never
 *   burrows again.
 * Spawned on Hold or Fall back it starts `up` and walks. `Observation.units[].burrowed` is true in the first three
 * phases (`observe.ts`). The phase and its end tick are hashed on tunnelers only (A18.17.13).
 */
import { BP } from '@/core';
import { emit } from '../events';
import { pOf, xOf } from '../geometry';
import type { UnitRules } from '../rules';
import { LANE, type Ctx, type Impact, type UnitRt } from '../state';

/**
 * A tunneler's phase step this tick, before the ground moves (step 15). `speed` is its pace now (mlu per tick, 0
 * while stunned). True when the troop travels underground: it then moved itself and takes no part in the ground
 * moves (it neither blocks nor is blocked). False when it stands on the surface (digging or surfacing: the
 * movement step keeps it still) or has just come up (it moves as usual from this tick).
 */
export function stepTunnel(ctx: Ctx, u: UnitRt, r: UnitRules, speed: number): boolean {
  const t = u.tunnel;
  const tr = r.sig2b?.tunnel;
  if (!t || t.phase === 'up') return false;
  if (!tr) {
    t.phase = 'up';
    t.untilTick = 0;
    return false;
  }
  const tick = ctx.tick;
  if (t.phase === 'digging') {
    if (tick < t.untilTick) return false;
    t.phase = 'under';
    t.untilTick = 0;
    emit(ctx, { e: 'tunnel', id: u.id, phase: 'under' });
  }
  if (t.phase === 'under') {
    const p = pOf(u.x, u.side);
    // The surfacing point: the troop's front edge `surfaceLu` before the enemy gate line.
    const stop = LANE - tr.surface - r.half;
    let np = p + (speed > 0 ? speed : 0);
    if (np >= stop) {
      np = stop > p ? stop : p;
      t.phase = 'surfacing';
      t.untilTick = tick + tr.telegraphTicks;
      emit(ctx, { e: 'tunnel', id: u.id, phase: 'surfacing' });
    }
    u.moved = np - p;
    if (np !== p) u.x = xOf(np, u.side);
    u.mode = t.phase === 'under' ? 'walk' : 'hold';
    return t.phase === 'under';
  }
  // Surfacing: the telegraph runs out, then it is up and moves as usual from this tick.
  if (tick < t.untilTick) return false;
  t.phase = 'up';
  t.untilTick = 0;
  emit(ctx, { e: 'tunnel', id: u.id, phase: 'up' });
  return false;
}

/**
 * Powers on a tunneler underground (A18.17.17): the damage × the card's `powerBp` (step 8 of the A2.7 pipeline,
 * beside the Legendary rule). Every other target, and every other impact, is unchanged.
 */
export function underPowerBp(ctx: Ctx, imp: Impact, t: UnitRt, v: number): number {
  if (!imp.power || t.tunnel === undefined || t.tunnel.phase !== 'under') return v;
  const bp = ctx.rules.unitList[t.ci]?.sig2b?.tunnel?.powerBp ?? BP;
  return bp === BP ? v : Math.trunc((v * bp) / BP);
}
