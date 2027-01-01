/**
 * The First Cut, sim kind `draw` (the Samurai Age, `docs/design-history/item15-samurai-age.md` 4.2; SIM-C3).
 *
 * A Draw troop is `ready` (sheathed), `spent` (drawn) or `sheathing` (`UnitState.draw`, hashed on Draw troops only).
 * Integer ticks, no RNG. The rules by B3 step:
 *
 * - **Spawn** (`units.ts`): ready (rule 1).
 * - **Step 6, the status pass** ({@link drawStatusPass}, rule 6): a spent troop sheathes once `readyTicks` have passed
 *   since its phase tick, attack 0 has no pending windup, and no enemy ground troop is within `clear` (edge to edge):
 *   `drawSheathe`, then for `sheatheTicks` it starts no attack (it may walk), then it is ready (`drawReady`). A stun
 *   does not pause the sheathe, and a troop stunned through the sheathe's end comes out ready while still stunned
 *   (rule 5 spends the cut only for a stun that lands on a ready troop).
 * - **Step 8, attack start** ({@link cutStarts}, rule 2 as ruled on push 30's review): a ready troop's first attack-0
 *   swing at an enemy troop (a unit, summon or levy; never a fort or the base, which get a plain swing while the troop
 *   stays ready) is a cut, fresh engagement or not: its windup is `drawTicks`, plus A9a's de-phase wait only when the
 *   engagement is fresh; the phase becomes spent at the start, and `attackStarted` carries `draw: true`. A sheathing
 *   troop starts no attack ({@link sheathing}). If the cut's troop dies in the windup and A9b repicks another target
 *   (a fort included), the swing lands plain (`combat.ts`).
 * - **Step 13, impacts** (rules 3 and 4): cuts resolve before every other impact of the tick ({@link cutsFirst}). A cut
 *   lands × `multBp` on the first-hit path (Brace ignores it; first-hit research never adds, the larger applies) and
 *   carries `hit.draw`. After all damage it spoils its target's attack-0 swing through Shove's stagger
 *   ({@link cutSpoil}): a windup is cancelled, and a melee impact of that troop's attack 0 still due this tick is
 *   dropped ({@link cutDropped}), so a cut and an enemy impact on the same tick resolve the cut first. A cut never
 *   drops another cut: when samurai A cuts B while samurai C cuts A on the same tick, both cuts land, whatever the
 *   collection order. Two cuts on each other never land on one tick (rule 7): a non-fresh cut whose target has a
 *   pending cut on it joins A9a's keep-apart with a drawn wait of 0 (`combat.ts`), so exactly one cuts. A melee impact
 *   (its attack's range under `formation.meleeRangeLu`) that lands on a ready troop, or on one whose cut is still in its
 *   windup, spends the cut: the pending cut lands as a plain swing (`drawCaught`, {@link drawCaught}; when two melee
 *   hits land on one tick, `by` names the first in the list's order, deterministically).
 * - **Stuns** (`damage.ts` `applyStatus`, rule 5): a stun that lands on a ready troop spends the cut
 *   ({@link stunSpendsCut}). Knockbacks, pulls and drags do not touch readiness.
 *
 * Every entry point returns at once on a unit without the kind, and `ctx.rules.sig3.draw` is false on every content
 * without a Draw card, so nothing here runs, and nothing new is hashed, before the Samurai Age.
 */
import { BP } from '@/core';
import { emit } from '../events';
import { edgeDist } from '../geometry';
import type { AttackRules, DrawRules, UnitRules } from '../rules';
import type { AttackRt, Ctx, Impact, UnitRt } from '../state';
import { isUnder } from '../sig2bRules';
import { alive, findUnit, unitRules } from '../units';
import { canHit, priorityClass, rangeOf } from './targeting';

/** Is this troop sheathing (it starts no attack)? False for every troop without the kind. */
export function sheathing(u: UnitRt): boolean {
  return u.draw !== undefined && u.draw.phase === 'sheathing';
}

/** Is this troop ready (the observation's `ready`)? False for every troop without the kind. */
export function drawReadyNow(u: UnitRt): boolean {
  return u.draw !== undefined && u.draw.phase === 'ready';
}

/**
 * Rule 2 (as ruled on push 30's review): is the attack-0 swing `u` starts now at `st.targetId` a cut? Any first swing of a
 * ready troop at an enemy troop is, whether or not the engagement is fresh (A9a's wait is added only when it is): a troop
 * whose sheathe ends with a foe in reach, or that turns from the base or a fort to a troop, cuts. Never at a fort or the base.
 */
export function cutStarts(ctx: Ctx, u: UnitRt, r: UnitRules, ai: number, st: AttackRt): r is UnitRules & { draw: DrawRules } {
  if (ai !== 0 || r.draw === null || u.draw === undefined || u.draw.phase !== 'ready') return false;
  if (st.targetId <= 0) return false;
  const t = findUnit(ctx, st.targetId);
  return t !== undefined && t.side !== u.side && !t.fort;
}

/**
 * Rule 2a (the orchestrator's ruling on push 34's review): spread the cuts. Called once {@link cutStarts} says the swing
 * is a cut, before its windup, A9a's wait, rule 7 and the de-phase's second pass. The candidates are the enemy troops in
 * reach of attack 0 (alive, not a fort, `canHit`, edge to edge within `rangeOf` and at least `minRange`, either
 * direction), ordered by: no friendly cut pending on it (attack 0 of a unit on this side with `cutSwing` and an impact
 * still to come, aimed at it; cuts started earlier this tick count, a caught cut does not), attack 0's priority class,
 * the smaller edge distance, the lower id. When every candidate already has a pending cut, the troop keeps its A2.7
 * target: it never holds a cut while its target is an enemy troop in reach (a fort target is no cut: {@link cutStarts}).
 * The pick is sticky (it becomes `st.targetId`).
 * Units take it in step 8's id order and read only their own side's cuts: no RNG, no new state.
 */
export function cutTarget(ctx: Ctx, u: UnitRt, r: UnitRules, a: AttackRules, st: AttackRt): void {
  const units = ctx.s.units;
  const tick = ctx.tick;
  const cutOn = (id: number): boolean => {
    for (let i = 0; i < units.length; i += 1) {
      const x = units[i] as UnitRt;
      const xs = x.attacks[0];
      if (x.side === u.side && xs !== undefined && xs.cutSwing === true && xs.targetId === id && xs.impactTick > tick && alive(x)) return true;
    }
    return false;
  };
  const range = rangeOf(ctx, u, a);
  let best = -1;
  let bestCls = 0;
  let bestDist = 0;
  for (let i = 0; i < units.length; i += 1) {
    const e = units[i] as UnitRt;
    if (e.side === u.side || e.fort || !alive(e) || !canHit(a, e)) continue;
    const er = unitRules(ctx, e);
    const d = edgeDist(u.x, r.half, e.x, er.half);
    if (d > range || d < a.minRange || cutOn(e.id)) continue;
    const cls = priorityClass(a.priority, er);
    if (best < 0 || cls < bestCls || (cls === bestCls && (d < bestDist || (d === bestDist && e.id < best)))) {
      best = e.id;
      bestCls = cls;
      bestDist = d;
    }
  }
  if (best > 0) st.targetId = best;
}

/** Rule 2: the cut has started. The phase is spent from the start, so a cut a stun or a stagger cancels is spent. */
export function cutBegin(ctx: Ctx, u: UnitRt, st: AttackRt): void {
  if (u.draw === undefined) return;
  u.draw.phase = 'spent';
  u.draw.tick = ctx.tick;
  st.cutSwing = true;
}

/**
 * Rule 3: the cut's multiplier on the first-hit path, beside any first-hit bonus the swing carries (research): the
 * larger multiplier applies, never both; a research knockback stays.
 */
export function cutBonus(r: UnitRules, fh: { bp: number; kb: number } | null): { bp: number; kb: number } {
  const mult = r.draw ? r.draw.multBp : BP;
  if (!fh) return { bp: mult, kb: 0 };
  return { bp: fh.bp > mult ? fh.bp : mult, kb: fh.kb };
}

/**
 * Step 13: the tick's impacts with the cuts first, the others in their collection order (rule 2's same-tick order).
 * The list is returned as it is when it holds no cut, so content without the kind resolves exactly as before.
 */
export function cutsFirst(list: Impact[]): void {
  let any = false;
  for (const imp of list) {
    if (imp.draw === true) {
      any = true;
      break;
    }
  }
  if (!any) return;
  const cuts = list.filter((x) => x.draw === true);
  const rest = list.filter((x) => x.draw !== true);
  list.length = 0;
  for (const x of cuts) list.push(x);
  for (const x of rest) list.push(x);
}

/**
 * Rule 3, after the cut's damage: its target's attack-0 swing is lost. A melee impact of that troop's attack 0 still to
 * resolve this tick is dropped. The scan starts at 0 with no index to carry: the cuts sit at the front of the list
 * ({@link cutsFirst}) and are never dropped, so every impact it can drop is still to resolve. Returns true when one was, so the stagger reports a spoiled
 * swing although no windup is pending any more. The stagger itself (Shove's path) cancels a pending windup.
 */
export function cutSpoil(ctx: Ctx, list: Impact[], t: UnitRt): boolean {
  if (t.fort) return false;
  const a0 = unitRules(ctx, t).attacks[0];
  let dropped = false;
  if (a0 && a0.melee) {
    for (let i = 0; i < list.length; i += 1) {
      const x = list[i] as Impact;
      // a cut never drops another cut: two cuts landing on one tick both resolve (cuts resolve first, in order)
      if (x.sourceId === t.id && x.side === t.side && x.atk === a0 && x.dropped !== true && x.draw !== true) {
        x.dropped = true;
        dropped = true;
      }
    }
  }
  ctx.knocks.push({ id: t.id, dp: 0, drag: false, spoil: true, ...(dropped ? { cutDropped: true } : {}) });
  return dropped;
}

/** Was this impact dropped by a cut that landed first on its source this tick? */
export function cutDropped(imp: Impact): boolean {
  return imp.dropped === true;
}

/**
 * Rule 4: a melee impact (a unit's attack with a range under `formation.meleeRangeLu`) that lands on a Draw troop while
 * it is ready, or while its cut is still in its windup, spends the cut. Ranged hits, turret shots, powers, called
 * strikes, death blasts, tramples (no attack) and Burn ticks never do.
 */
export function drawCaught(ctx: Ctx, imp: Impact, t: UnitRt): void {
  const d = t.draw;
  if (d === undefined || t.hp <= 0 || d.phase === 'sheathing') return;
  const a = imp.atk;
  if (a === null || !a.melee || imp.sourceKind !== 'unit' || imp.power || a.range >= ctx.econ.raidLine) return;
  const st = t.attacks[0];
  const pending = st !== undefined && st.cutSwing === true && st.impactTick > ctx.tick;
  if (d.phase === 'ready') {
    d.phase = 'spent';
    d.tick = ctx.tick;
  } else if (pending && st) {
    st.cutSwing = false;
  } else {
    return;
  }
  emit(ctx, { e: 'drawCaught', id: t.id, by: imp.sourceId });
}

/** Rule 5: a stun that lands on a ready troop spends the cut (the hand leaves the hilt). */
export function stunSpendsCut(ctx: Ctx, u: UnitRt): void {
  const d = u.draw;
  if (d === undefined || d.phase !== 'ready') return;
  d.phase = 'spent';
  d.tick = ctx.tick;
}

/** Rule 6's "no enemy ground troop within `clear`" (edge to edge): forts, air and underground troops do not count. */
function enemyNear(ctx: Ctx, u: UnitRt, r: UnitRules, clear: number): boolean {
  for (const e of ctx.s.units) {
    if (e.side === u.side || !alive(e) || e.air || e.fort || isUnder(e)) continue;
    if (edgeDist(u.x, r.half, e.x, unitRules(ctx, e).half) <= clear) return true;
  }
  return false;
}

/** B3 step 6, rule 6: the sheathe's end, then the sheathe test, on every Draw troop in id order. */
export function drawStatusPass(ctx: Ctx): void {
  if (!ctx.rules.sig3.draw) return;
  const tick = ctx.tick;
  for (const u of ctx.s.units) {
    const d = u.draw;
    if (d === undefined || !alive(u)) continue;
    const r = unitRules(ctx, u);
    const dr = r.draw;
    if (dr === null) continue;
    if (d.phase === 'sheathing') {
      if (tick - d.tick >= dr.sheatheTicks) {
        d.phase = 'ready';
        d.tick = tick;
        emit(ctx, { e: 'drawReady', id: u.id });
      }
      continue;
    }
    if (d.phase !== 'spent' || tick - d.tick < dr.readyTicks) continue;
    const st = u.attacks[0];
    if (st !== undefined && st.impactTick !== 0) continue;
    if (enemyNear(ctx, u, r, dr.clear)) continue;
    d.phase = 'sheathing';
    d.tick = tick;
    emit(ctx, { e: 'drawSheathe', id: u.id });
  }
}
