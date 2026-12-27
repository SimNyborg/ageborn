/**
 * B3 step 8, unit attack state machines (DESIGN A2.7 Attack cycle), in id order.
 *
 * 1. When a target is valid (in range) and `tick ≥ nextAttack`, the attack starts:
 *    impactTick = tick + round(interval × windupPct), nextAttack = tick + interval, where
 *    interval = round(baseTicks × 10,000 / (10,000 + attackSpeedBp)) is fixed at the start. The first swing
 *    of a fresh engagement adds a wait of 0 or 3 ticks to both (A9a de-phase, SIM_VERSION 9.0.0).
 * 2. At impactTick, if the target is still valid (alive, hittable, within range + leash), a melee attack
 *    schedules its impact and a ranged attack spawns a projectile.
 * 3. Otherwise the attack whiffs; the cooldown stays spent. A melee swing whose target died picks afresh among
 *    the targets in range first (A9b retarget whiffs, SIM_VERSION 10.0.0).
 * Only attack 0 stops movement; secondary attacks (riders, the Behemoth MG) fire whenever they have a target.
 */
import { BP, randRange, roundDiv } from '@/core';
import { isLeaping, isStunned, makeImpact, statusBp, unitAttackSpeedBp, unitDamageBonusBp } from '../damage';
import { emit } from '../events';
import { xOf } from '../geometry';
import type { AttackRules, UnitRules } from '../rules';
import { takeStrike } from '../lead';
import { ledDir } from '../leadRules';
import { BASE_TARGET, other, type AttackRt, type Ctx, type UnitRt } from '../state';
import { isBurrowed } from '../sig2bRules';
import { chargeBonus, emptyRunUp, isCharging, squareVsBp } from '../signatures';
import { FORM_SQUARE, FORM_WEDGE } from '../sigRules';
import { alive, findUnit, unitRules } from '../units';
import { pickContacts, towerFire } from './forts';
import { unitShotPath } from '../paths';
import { fireProjectile } from './projectiles';
import { repickForImpact, targetInRange, targetValidForImpact, updateTarget } from './targeting';
import { focusLand, focusStart } from './focus';
import { rampageTargets } from './rampage';
import { spottedShot } from './spotting';
import { shellShut } from './testudo';
import { volleyRowX } from '../sig3bRules';
import { cutBegin, cutTarget, cutBonus, cutStarts, sheathing } from './draw';

export function combatSystem(ctx: Ctx): void {
  // A16.14.2: the fort contact set is re-picked every tick before any attack starts.
  pickContacts(ctx);
  // On drop content the de-phase runs in two passes (`settleDephase`), so no wait depends on the processing order
  const dephased: Dephased[] | null = ctx.rules.sigActive && ctx.econ.dephaseTicks > 0 ? [] : null;
  const units = ctx.s.units;
  for (let i = 0; i < units.length; i += 1) {
    const u = units[i] as UnitRt;
    // A tunneler acts only once it is up (A18.17.17).
    if (!alive(u) || isLeaping(u) || isBurrowed(u)) continue;
    const r = unitRules(ctx, u);
    if (u.fort) {
      // Walls and camps never attack; a field tower fires like a stationary archer (A16.14.3).
      if (u.fort.kind === 'tower') towerFire(ctx, u, r);
      continue;
    }
    const stunned = isStunned(u);
    // Lead (queue item 28): a led troop walking back starts no attack.
    const backing = ledDir(ctx, u) === -1;
    let engaged = false;
    for (let ai = 0; ai < r.attacks.length; ai += 1) {
      const st = u.attacks[ai] as AttackRt;
      const a = r.attacks[ai] as AttackRules;
      if (st.impactTick !== 0 && st.impactTick <= ctx.tick) resolveWindup(ctx, u, r, ai, a, st);
      if (stunned) continue;
      if (st.impactTick === 0) updateTarget(ctx, u, r, ai);
      const inRange = targetInRange(ctx, u, r, ai);
      // The Legion's testudo (A18.17.6): a legionary starts no attack while its shell closes, stands closed or opens.
      // The First Cut (item 15 4.2 rule 6): a sheathing troop starts no attack.
      if (st.impactTick === 0 && ctx.tick >= st.nextAttackTick && inRange && !shellShut(u) && !backing && !sheathing(u)) {
        startAttack(ctx, u, r, ai, a, st, dephased);
      }
      if (ai === 0 && (inRange || st.impactTick !== 0)) engaged = true;
    }
    // A18.4.2 engagement freshness: attack 0 had a target in range (or a windup) this tick.
    if (engaged) u.lastEngagedTick = ctx.tick;
  }
  if (dephased !== null && dephased.length > 0) settleDephase(ctx, dephased, ctx.econ.dephaseTicks);
}

/** Is a first-hit bonus armed for this unit (card ability or research, A2.7, A18.5.2)? */
function hasFirstHit(ctx: Ctx, u: UnitRt, r: UnitRules): boolean {
  // Momentum (A18.17.3) replaces the engagement's first hit: its bonus (with first-hit research) rides the charge.
  if (r.sig?.momentum) return false;
  if (r.firstHit) return true;
  const fx = u.fx;
  if (!fx) return false;
  return fx.firstHitBp > 0 || fx.firstHitKb > 0 || (fx.firstHitHoldBp > 0 && ctx.s.sides[u.side].stance === 'hold');
}

/** The first-hit multiplier and knockback of a unit's engagement hit (card ability plus research). */
function firstHitBonus(ctx: Ctx, u: UnitRt, r: UnitRules): { bp: number; kb: number } {
  let bp = r.firstHit ? r.firstHit.multBp : BP;
  let kb = r.firstHit ? r.firstHit.knockback : 0;
  const fx = u.fx;
  if (fx) {
    bp += fx.firstHitBp;
    if (fx.firstHitHoldBp > 0 && ctx.s.sides[u.side].stance === 'hold') bp += fx.firstHitHoldBp;
    kb += fx.firstHitKb;
  }
  return { bp, kb };
}

/** A 32-bit integer mix of a unit id and a tick (deterministic, `Math.imul` only, B3), unsigned. */
function phaseHash(id: number, tick: number): number {
  let h = Math.imul(id ^ 0x5bd1e995, 0x9e3779b1) ^ Math.imul(tick + 0x632be5ab, 0x85ebca77);
  h ^= h >>> 15;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 13;
  return h >>> 0;
}

/**
 * A9a, de-phase the metronome (A2.7 Attack cycle, queue item 38, SIM_VERSION 9.0.0). Equal-range pairs walk
 * into range on one tick and most cards of a kind share one interval, so the two would otherwise swing and
 * land together for the whole fight (mirror exchanges, double KOs). The first swing of a fresh engagement
 * waits 0 or `max` extra ticks, picked by a hash of the unit id and the tick (no RNG draw). When the
 * target's own pending swing on this unit would land fewer than `max` ticks from this one, the unit takes
 * the nearest wait (0 to `max`) that keeps the two impacts `max` apart, or else the one that keeps them
 * furthest apart: a duel lands its blows `max` ticks apart, whoever is first.
 */
function firstSwingWait(ctx: Ctx, u: UnitRt, st: AttackRt, impact: number, max: number): number {
  const d = coinWait(u.id, ctx.tick, max);
  if (st.targetId <= 0) return d;
  const ts = findUnit(ctx, st.targetId)?.attacks[0];
  if (!ts || ts.targetId !== u.id || ts.impactTick === 0) return d;
  return keepApart(impact, d, ts.impactTick, max);
}

/**
 * A non-fresh cut's wait without the drop's second pass (content where `rules.sigActive` is false, such as the First
 * Cut fixture copy): 0, or what keeps it `max` from a pending cut already on it. As in A9a's one-pass rule, the unit
 * processed first keeps its wait and the second adapts, so there the processing order, not a coin, picks who cuts.
 */
function cutApart(ctx: Ctx, u: UnitRt, st: AttackRt, impact: number, max: number): number {
  const ts = st.targetId > 0 ? findUnit(ctx, st.targetId)?.attacks[0] : undefined;
  if (!ts || ts.targetId !== u.id || ts.impactTick === 0 || ts.cutSwing !== true) return 0;
  return keepApart(impact, 0, ts.impactTick, max);
}

/** The drawn wait of a fresh first swing: 0 or `max`, by a hash of the unit id and the tick. */
function coinWait(id: number, tick: number, max: number): number {
  return (phaseHash(id, tick) & 1) === 1 ? max : 0;
}

/**
 * The match seed's part in the drop's de-phase coins (signatures F1e, 2026-12-24). Without it, a coin is the same in
 * every match for the same unit id and tick, and a match's first clash comes at nearly the same tick between the
 * same ids (1 and 2): for the first Bonkers at tick 250, side 0's unit waited in every seed. Over ticks 200-319, ids 1
 * and 2 favour side 1 by 40 to 27. With the seed in the hash the first clash's coin differs from match to match.
 */
export function dephaseSalt(seed: number): number {
  return Math.imul((seed | 0) ^ 0x3c6ef372, 0x27d4eb2d) >>> 0;
}

/**
 * The wait (0 to `max`) for a swing landing at `impact` plus the wait, drawn `d`, against a pending impact at
 * `other`: `d` when it lands `max` or more apart, else the nearest wait that keeps them `max` apart, else the one
 * that keeps them furthest apart.
 */
function keepApart(impact: number, d: number, other: number, max: number): number {
  const gap = (k: number): number => Math.abs(impact + k - other);
  if (gap(d) >= max) return d;
  // The cost of a wait: its distance from the drawn one when it keeps the impacts apart, else how close it
  // leaves them (any wait that keeps them apart beats every one that does not); ties keep the shorter wait.
  let best = d;
  let bestCost = Number.MAX_SAFE_INTEGER;
  for (let k = 0; k <= max; k += 1) {
    const cost = gap(k) >= max ? Math.abs(k - d) : max * 4 - gap(k);
    if (cost < bestCost) {
      bestCost = cost;
      best = k;
    }
  }
  return best;
}

/** A fresh first swing de-phased this tick on drop content: its drawn wait and its `attackStarted` event. */
interface Dephased {
  u: UnitRt;
  st: AttackRt;
  d: number;
  ev: { windupTicks: number };
  /** A First Cut that is not a fresh first swing: kept apart only from a pending cut on it (push 32's review, FIX 2). */
  cutOnly?: boolean;
}

/** A fresh first swing as the de-phase's second pass reads it: unit id, drawn wait, impact tick, target id. */
export interface FreshSwing {
  id: number;
  d: number;
  impact: number;
  target: number;
  /** A First Cut that is not a fresh first swing (drawn wait 0): it takes part only against a pending cut on it. */
  cutOnly?: boolean;
}

/**
 * The de-phase's second pass on drop content (signatures F1e, 2026-12-24): the moves (unit id → extra ticks, which
 * may be negative) of this tick's fresh first swings, from the first pass's impacts. `pending(id)` is a unit's
 * attack-0 swing as it stands once every unit has started: its target and impact tick, or null.
 * - A fresh swing whose target's pending swing is on it keeps the two impacts apart as A9a does
 *   (`keepApart`), whether that target started before or after it in the processing order.
 * - When both swings are fresh first swings of this tick, a coin of the pair (the two ids, the tick and the match's
 *   `salt`, {@link dephaseSalt}) picks the one that keeps them apart, once per pair.
 * The result does not depend on the order of `fresh` (the old one-pass rule let the unit processed second adapt).
 */
export function dephaseMoves(
  fresh: readonly FreshSwing[],
  pending: (id: number) => { target: number; impact: number; cut?: boolean } | null,
  tick: number,
  max: number,
  salt = 0,
): Map<number, number> {
  const byId = new Map<number, FreshSwing>();
  for (const x of fresh) byId.set(x.id, x);
  const moves = new Map<number, number>();
  for (const x of fresh) {
    if (x.target <= 0) continue;
    const t = pending(x.target);
    if (!t || t.target !== x.id || t.impact === 0) continue;
    // The First Cut (rule 7): a non-fresh cut is kept apart only from a cut on it; against a plain swing it stays
    if (x.cutOnly === true && t.cut !== true) continue;
    const own = pending(x.id);
    const yy = byId.get(x.target);
    // ...and a non-fresh cut on a plain fresh swing is not that swing's partner: the fresh swing adapts alone
    const y = yy !== undefined && yy.cutOnly === true && own?.cut !== true ? undefined : yy;
    let ad = x;
    let other = t.impact;
    if (y) {
      // both fresh this tick: once per pair (from the lower id); the pair's coin picks who keeps them apart
      if (x.id > y.id) continue;
      if ((phaseHash((x.id ^ Math.imul(y.id, 0x27d4eb2d)) ^ salt, tick) & 1) === 0) {
        ad = y;
        other = x.impact;
      }
    }
    const k = keepApart(ad.impact - ad.d, ad.d, other, max);
    if (k !== ad.d) moves.set(ad.id, k - ad.d);
  }
  return moves;
}

/**
 * Applies {@link dephaseMoves} to this tick's fresh first swings on drop content: the first pass gave each one its
 * drawn wait only. Measured on paired Full War mirrors (300 seeds): side 0 read 46.8% with the one-pass rule and
 * 50.2% with no de-phase at all.
 */
function settleDephase(ctx: Ctx, list: readonly Dephased[], max: number): void {
  const fresh: FreshSwing[] = list
    .filter((x) => x.st.impactTick !== 0)
    .map((x) => ({ id: x.u.id, d: x.d, impact: x.st.impactTick, target: x.st.targetId, ...(x.cutOnly === true ? { cutOnly: true } : {}) }));
  const pending = (id: number): { target: number; impact: number; cut?: boolean } | null => {
    const st = findUnit(ctx, id)?.attacks[0];
    return st && st.impactTick !== 0 ? { target: st.targetId, impact: st.impactTick, ...(st.cutSwing === true ? { cut: true } : {}) } : null;
  };
  const moves = dephaseMoves(fresh, pending, ctx.tick, max, dephaseSalt(ctx.cfg.seed));
  if (moves.size === 0) return;
  for (const x of list) {
    const delta = moves.get(x.u.id);
    if (delta === undefined) continue;
    x.st.impactTick += delta;
    x.st.nextAttackTick += delta;
    x.ev.windupTicks += delta;
  }
}

function startAttack(ctx: Ctx, u: UnitRt, r: UnitRules, ai: number, a: AttackRules, st: AttackRt, dephased: Dephased[] | null): void {
  const tick = ctx.tick;
  const speedBp = unitAttackSpeedBp(ctx, u);
  let interval = speedBp !== 0 ? Math.max(1, roundDiv(a.intervalTicks * BP, BP + speedBp)) : a.intervalTicks;
  // A snare (A2.9.6) slows attacks too: attack speed × (1 − s), after the A18.2 caps.
  const snare = statusBp(u, 'snare');
  if (snare > 0) interval = Math.max(1, roundDiv(interval * BP, BP - (snare >= BP ? BP - 1 : snare)));
  // A Square (A18.17.5) fires at `fireRateBp` of its rate: 5,000 doubles every interval.
  if (u.form === FORM_SQUARE) {
    const rate = ctx.econ.links?.square?.fireRateBp ?? BP;
    if (rate > 0 && rate !== BP) interval = Math.max(1, roundDiv(interval * BP, rate));
  }
  // The First Cut (item 15 4.2 rule 2): a ready troop's first attack-0 swing at an enemy troop is a cut, its windup
  // `drawTicks` (plus A9a's wait below when the engagement is fresh).
  const cut = cutStarts(ctx, u, r, ai, st);
  // Rule 2a: spread the cuts over enemy troops in reach with no friendly cut pending on them (sticky).
  if (cut) cutTarget(ctx, u, r, a, st);
  let windup = cut ? r.draw.drawTicks : roundDiv(interval * a.windupPct, 100);
  // A9a: the first swing of a fresh engagement (attack 0 had no target in range and no windup last tick) waits
  // 0 or `dephaseTicks` more (`firstSwingWait`), on the windup and the interval alike: the clip's held extreme
  // absorbs it (B5: the view scales the clip to `windupTicks`) and the swings after it keep the unit's rate.
  const wait = ctx.econ.dephaseTicks;
  let drawn = -1;
  const fresh = u.lastEngagedTick < tick - 1;
  if (wait > 0 && ai === 0 && fresh) {
    // Drop content: the drawn wait only; `settleDephase` keeps the impacts apart once every unit has started
    const d = dephased !== null ? coinWait(u.id ^ dephaseSalt(ctx.cfg.seed), tick, wait) : firstSwingWait(ctx, u, st, tick + windup, wait);
    windup += d;
    interval += d;
    if (dephased !== null) drawn = d;
  } else if (wait > 0 && cut && dephased === null) {
    // Rule 7 without the drop's second pass: a non-fresh cut keeps apart from a pending cut on it (drawn wait 0);
    // the unit processed first keeps its timing, as in A9a's one-pass rule
    const d = cutApart(ctx, u, st, tick + windup, wait);
    windup += d;
    interval += d;
  }
  // A18.4.2: the first hit of an engagement is the first attack after 4 s with no target in range.
  st.firstHit = ai === 0 && tick - u.lastEngagedTick >= ctx.econ.freshTicks && hasFirstHit(ctx, u, r);
  // Momentum (A18.17.3): a swing started while charging is the charge swing; any swing empties the run-up.
  if (st.chargeSwing !== undefined) {
    st.chargeSwing = isCharging(ctx, u);
    // Wedge (A18.17.5): a charge swing started in a wedge is a wedge swing (the field appears with the first one).
    if (st.chargeSwing && u.form === FORM_WEDGE) st.wedgeSwing = true;
    emptyRunUp(ctx, u);
  }
  // Shove (A18.17.3): every `every`-th swing started is a shove swing; the count restarts after it.
  if (a.shove && st.swings !== undefined) {
    st.swings += 1;
    st.shoveSwing = st.swings >= a.shove.every;
    if (st.shoveSwing) st.swings = 0;
  }
  // Focus (A18.17.17): the swing's step on its target (0 without focus).
  const focus = a.focus ? focusStart(ctx, st, a) : 0;
  // Lead (queue item 28): an armed strike rides the led troop's next attack-0 swing at a troop.
  const strike = ai === 0 && ctx.lead !== null && takeStrike(ctx, u, st);
  if (strike || st.strikeSwing !== undefined) st.strikeSwing = strike;
  if (cut) cutBegin(ctx, u, st);
  st.lastAttackTick = tick;
  st.nextAttackTick = tick + interval;
  st.impactTick = tick + windup;
  emit(ctx, {
    e: 'attackStarted',
    id: u.id,
    targetId: st.targetId,
    windupTicks: windup,
    attackIndex: ai,
    ...(st.chargeSwing === true ? { charge: true as const } : {}),
    ...(st.shoveSwing === true ? { shove: true as const } : {}),
    ...(focus > 0 ? { focus } : {}),
    ...(strike ? { strike: true as const } : {}),
    ...(cut ? { draw: true as const } : {}),
  });
  if (dephased !== null && windup > 0) {
    const ev = ctx.ev[ctx.ev.length - 1] as { windupTicks: number };
    if (drawn >= 0) dephased.push({ u, st, d: drawn, ev });
    // The First Cut, rule 7 (push 32's review, FIX 2): a non-fresh cut joins the second pass with a drawn wait of 0,
    // so two cuts on each other land `dephaseTicks` apart, the pair's coin picking which; exactly one cuts.
    else if (cut) dephased.push({ u, st, d: 0, ev, cutOnly: true });
  }
  if (windup === 0) resolveWindup(ctx, u, r, ai, a, st);
}

/** The windup ends: deliver the attack or whiff. */
function resolveWindup(ctx: Ctx, u: UnitRt, r: UnitRules, ai: number, a: AttackRules, st: AttackRt): void {
  let valid = targetValidForImpact(ctx, u, r, ai);
  const picked = st.targetId;
  // A9b: a melee swing whose target died before the impact lands on a fresh pick in range instead of the air.
  if (!valid && ctx.econ.retargetWhiffs && repickForImpact(ctx, u, r, ai)) valid = targetValidForImpact(ctx, u, r, ai);
  // The First Cut: a cut belongs to the troop it was drawn on; on a repicked target (a fort included) it lands plain.
  if (st.cutSwing && st.targetId !== picked) st.cutSwing = false;
  const firstHit = st.firstHit;
  const bite = st.bite;
  const charge = st.chargeSwing === true;
  const wedge = charge && st.wedgeSwing === true ? (ctx.econ.links?.wedge ?? null) : null;
  const shoving = st.shoveSwing === true && a.shove !== null;
  const shove = shoving && a.shove !== null ? a.shove.kb : 0;
  // Lead (queue item 28): a strike swing hits ×strikeBp (`damage.ts`) and staggers its target like a shove.
  const strikeBp = st.strikeSwing === true && ctx.lead !== null ? ctx.lead.strikeBp : 0;
  if (st.strikeSwing) st.strikeSwing = false;
  // The First Cut (item 15 4.2 rule 3): a cut that was not caught lands × the draw multiplier, then spoils.
  const cut = st.cutSwing === true;
  if (cut) st.cutSwing = false;
  st.impactTick = 0;
  st.firstHit = false;
  if (charge) st.chargeSwing = false;
  if (st.wedgeSwing) st.wedgeSwing = false;
  if (shove > 0) st.shoveSwing = false;
  if (ai === 0) st.bite = false;
  // Focus (A18.17.17): the step's multiplier, or the run ends on a whiff; Rampage: its stacks' extra targets.
  const focusBp = a.focus ? focusLand(ctx, st, a, valid) : undefined;
  if (!valid) return;
  const extra = u.kills !== undefined ? rampageTargets(ctx, u) : 0;
  const dmg = u.dmg[ai] ?? 0;
  const vsBase = u.vsBase[ai] ?? 0;
  const buff = unitDamageBonusBp(ctx, u);
  // A charge hit (Momentum, A18.17.3) uses the first-hit path: ×multBp and its knockback, ignored by Brace.
  const fh0 = charge ? chargeBonus(u, r) : firstHit ? firstHitBonus(ctx, u, r) : null;
  const fh = cut ? cutBonus(r, fh0) : fh0;
  // A wedge's charge (A18.17.5) knocks back further; a melee one also hits the enemy behind its target (`impacts.ts`).
  if (fh && wedge) fh.kb += wedge.extraKb;
  // A Square's shot at a charging or leaping foe deals more (A18.17.5), on the first-hit path (Brace ignores it).
  const vsCharge = u.form === FORM_SQUARE ? squareVsBp(ctx, st.targetId) : 0;
  const bonusBp = vsCharge > 0 ? Math.trunc(((fh ? fh.bp : BP) * (BP + vsCharge)) / BP) : fh ? fh.bp : BP;
  if (a.melee) {
    const imp = makeImpact(u.side, u.id, u.card);
    imp.dmgType = a.dmgType;
    imp.dmg = dmg;
    imp.vsBase = vsBase;
    imp.atk = a;
    imp.dmgBuffBp = buff;
    imp.srcX = u.x;
    imp.srcRange = a.range;
    imp.srcCls = u.cls;
    imp.forts = true;
    if (u.fx) {
      imp.vsTags = u.fx.vsTags;
      imp.vsBp = u.fx.vsBp;
      // War Council III (queue item 12 prototype): Tank Killers, Breaker.
      const path = u.fx.path ? unitShotPath(u, a) : undefined;
      if (path) imp.path = path;
    }
    imp.hitsGround = a.hitsGround;
    imp.hitsAir = a.hitsAir;
    imp.area = a.area;
    imp.radius = a.radius;
    imp.targetId = st.targetId;
    if (st.targetId === BASE_TARGET) {
      imp.x = xOf(0, other(u.side));
    } else {
      const t = findUnit(ctx, st.targetId);
      imp.x = t ? t.x : u.x;
    }
    if (fh) imp.bonusKb = fh.kb;
    imp.bonusBp = bonusBp;
    if (bite && r.pounce) imp.bonusBp = Math.trunc((imp.bonusBp * r.pounce.biteBp) / BP);
    imp.shove = shoving || strikeBp > 0;
    imp.shoveKb = shove;
    if (strikeBp > 0) imp.strikeBp = strikeBp;
    if (wedge) imp.wedgeBp = wedge.behindBp;
    if (focusBp !== undefined && focusBp > BP) imp.focusBp = focusBp;
    if (extra > 0) imp.extraTargets = extra;
    if (cut) imp.draw = true;
    ctx.impacts.push(imp);
    return;
  }
  const tu = st.targetId > 0 ? findUnit(ctx, st.targetId) : undefined;
  const toX = st.targetId === BASE_TARGET ? xOf(0, other(u.side)) : (tu?.x ?? u.x);
  // Spotting (A18.17.17): a shot at a marked enemy beyond the troop's own range.
  const spotted = tu !== undefined && ctx.econ.spotting !== null && spottedShot(ctx, u, r, a, tu);
  // War Council III (queue item 12 prototype): Tank Killers, Fire Arrows, Pierce, Breaker.
  const path = u.fx?.path ? unitShotPath(u, a) : undefined;
  for (let v = 0; v < a.volley; v += 1) {
    // A unit volley with scatter (SIM_VERSION 7.2.0, Gunpowder wave: the Rocket Cart) lands each projectile
    // within ±scatter of the aim point, like the Congreve turret (sim RNG; no draw when scatter is 0).
    const jitter = a.scatter > 0 ? randRange(ctx.s.rng, -a.scatter, a.scatter) : 0;
    fireProjectile(ctx, {
      side: u.side,
      sourceId: u.id,
      sourceCard: u.card,
      sourceKind: 'unit',
      owner: 'unit',
      ri: r.idx,
      a,
      attackIndex: ai,
      targetId: st.targetId,
      fromX: u.x,
      // The volley row (signatures drop 3, A18.17.18): shell v lands v × step behind the aim point, no RNG.
      toX: toX + jitter + volleyRowX(u.side, a, v, st.targetId, toX),
      dmg,
      vsBase,
      dmgBuffBp: buff,
      mount: -1,
      srcCls: u.cls,
      ...(u.fx ? { vsTags: u.fx.vsTags, vsBp: u.fx.vsBp } : {}),
      // A ranged first hit (A17.15: Harpoon Gunner's Reel In) rides on the first projectile of the volley, and so
      // does a Square's bonus against a charger or leaper (A18.17.5).
      ...(fh && v === 0 ? { bonusBp, bonusKb: fh.kb } : vsCharge > 0 && v === 0 ? { bonusBp } : {}),
      // A shove shot (A18.17.3) rides on the first projectile of the volley, like a ranged first hit.
      ...((shoving || strikeBp > 0) && v === 0 ? { shove: true, shoveKb: shove } : {}),
      ...(strikeBp > 0 && v === 0 ? { strikeBp } : {}),
      // Focus (A18.17.17) rides on the first projectile of the volley, like a first hit; Rampage on every one.
      ...(focusBp !== undefined && focusBp > BP && v === 0 ? { focusBp } : {}),
      ...(extra > 0 ? { extraTargets: extra } : {}),
      ...(spotted ? { spotted: true } : {}),
      ...(path ? { path } : {}),
    });
  }
}
