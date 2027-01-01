/**
 * Overrun (signatures drop 2, DESIGN A18.17.17): a beast too big to be stopped by the small fry.
 *
 * - **Blocking** (B3 step 15, beside the Raider's exception): enemy ground troops up to the card's `maxSize` without
 *   Brace (a card's `brace`, or a Square that braces, A18.17.5) do not block the Overrun troop
 *   ({@link overrunPassable}); larger or braced troops, forts and the base stop it. It keeps walking while it fights
 *   (`movement.ts`): its attacks run as usual.
 * - **Trample** (B3 step 13, resolved with the damage): each passable enemy whose body overlaps the troop's takes
 *   `trampleBp` of the troop's attack-0 hit (its damage at its level, with its damage bonus, through the A2.7
 *   pipeline as a single hit credited to the troop) at most once per `everyMs`, and loses its pending windup.
 *   Event `trampled { id, by }`. A stunned or leaping troop tramples nobody.
 *
 * State: `UnitRt.trampled`, pairs (enemy id, the first tick it may be trampled again), pruned as they expire; hashed on
 * Overrun troops only (A18.17.13). O(Overrun troops × n) per tick.
 */
import { BP } from '@/core';
import { cancelWindups, isLeaping, isStunned, makeImpact, unitDamageBonusBp } from '../damage';
import { emit } from '../events';
import { centreDist } from '../geometry';
import { pathBraced } from '../paths';
import type { UnitRules } from '../rules';
import { SIZE_RANK, isUnder } from '../sig2bRules';
import { FORM_SQUARE } from '../sigRules';
import type { Ctx, UnitRt } from '../state';
import { alive, unitRules } from '../units';

/**
 * Does this enemy let the Overrun troop through (A18.17.17)? Ground troops up to its `maxSize` without Brace do;
 * a fort, a braced troop (its card, or a Square), a larger troop or another Overrun troop (two Board Bandits meet, they do
 * not trade bases: A18.17.18, the C3b review's question 9) does not. False when `r` has no Overrun. O(1).
 */
export function overrunPassable(r: UnitRules, e: UnitRt, er: UnitRules): boolean {
  const ov = r.sig2b?.overrun;
  if (!ov || e.fort || e.air || er.def.fort !== undefined) return false;
  // Phalanx (item 12 upgrade paths) gives Brace from research: it stops an Overrun like a card's Brace
  if (er.brace || e.form === FORM_SQUARE || pathBraced(e)) return false;
  if (er.sig2b?.overrun) return false;
  return SIZE_RANK[er.def.size] <= ov.maxSize;
}

/** Does this troop keep walking while it fights (Overrun)? */
export function walksWhileFighting(r: UnitRules): boolean {
  return (r.sig2b?.overrun ?? null) !== null;
}

/** The tramples of this tick (start of B3 step 13): impacts queued for `impactSystem`, windups spoiled. */
export function overrunSystem(ctx: Ctx): void {
  const units = ctx.s.units;
  for (let i = 0; i < units.length; i += 1) {
    const u = units[i] as UnitRt;
    if (u.trampled === undefined || !alive(u)) continue;
    const tick = ctx.tick;
    // Forget the enemies it may trample again.
    if (u.trampled.length > 0) u.trampled = prune(u.trampled, tick);
    if (isStunned(u) || isLeaping(u)) continue;
    const r = unitRules(ctx, u);
    const ov = r.sig2b?.overrun;
    const a0 = r.attacks[0];
    if (!ov || !a0) continue;
    for (let j = 0; j < units.length; j += 1) {
      const e = units[j] as UnitRt;
      if (e.side === u.side || !alive(e) || isUnder(e)) continue;
      const er = unitRules(ctx, e);
      if (!overrunPassable(r, e, er) || centreDist(u.x, e.x) >= r.half + er.half) continue;
      if (blocked(u.trampled, e.id)) continue;
      const imp = makeImpact(u.side, u.id, u.card);
      imp.dmgType = a0.dmgType;
      imp.dmg = Math.trunc(((u.dmg[0] ?? 0) * ov.trampleBp) / BP);
      imp.dmgBuffBp = unitDamageBonusBp(ctx, u);
      imp.srcX = u.x;
      imp.srcRange = a0.range;
      imp.srcCls = u.cls;
      if (u.fx) {
        imp.vsTags = u.fx.vsTags;
        imp.vsBp = u.fx.vsBp;
      }
      imp.targetId = e.id;
      imp.x = e.x;
      ctx.impacts.push(imp);
      cancelWindups(e);
      u.trampled.push(e.id, tick + ov.everyTicks);
      emit(ctx, { e: 'trampled', id: e.id, by: u.id });
    }
  }
}

/** The pairs whose wait has not run out yet. */
function prune(list: number[], tick: number): number[] {
  const out: number[] = [];
  for (let k = 0; k + 1 < list.length; k += 2) {
    if ((list[k + 1] as number) > tick) out.push(list[k] as number, list[k + 1] as number);
  }
  return out;
}

/** Is this enemy still inside its wait? */
function blocked(list: readonly number[], id: number): boolean {
  for (let k = 0; k < list.length; k += 2) if (list[k] === id) return true;
  return false;
}
