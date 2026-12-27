/**
 * B3 step 13, impact resolution (DESIGN A2.7 Impact resolution, A2.6 Area attacks).
 *
 * Every impact due this tick (melee, projectiles, powers, called strikes, Last Stand) was collected in
 * steps 8-12; they are applied here together, in collection order, through the damage pipeline. A
 * unit that dies this tick still delivers impacts already scheduled for this tick. Knockback and pulls
 * apply after all damage.
 *
 * Area rule: splash, cleave, chain, pierce, line, gate zone and follow-behind attacks deal 100% to the
 * primary and 50% to every other target, and hit at most 4 targets in total unless the card says
 * otherwise. Powers, Last Stand and death explosions (`blast`) are exempt.
 */
import { BP } from '@/core';
import { applyStatus, cancelWindups, damageBase, dealDamage, isLeaping, unitDamage } from '../damage';
import { emit } from '../events';
import { centreDist, distFromGate, edgeDist, isAheadOrLevel, pOf, pointDist, xOf } from '../geometry';
import type { UnitRules } from '../rules';
import { BASE_TARGET, LANE, other, type Ctx, type Impact, type Knock, type UnitRt } from '../state';
import { isUnder } from '../sig2bRules';
import { emptyRunUp, glanceKind, plunder, squareKbResist } from '../signatures';
import { FORM_SQUARE } from '../sigRules';
import { alive, findUnit, unitRules } from '../units';
import { pathBraced, pathKbImmune, pathKbResist, pierceImpact, pierceTarget, tarSnareFor } from '../paths';
import { applyBurn } from './burn';
import { sig3aImpact } from './delayedImpact';
import { breakFocus } from './focus';
import { applyPowerStatus, castEligible, inCastArea } from './powers';
import { canHit, rangeOf } from './targeting';
import { dropShell } from './testudo';
import { cutDropped, cutsFirst, cutSpoil, drawCaught } from './draw';

export function impactSystem(ctx: Ctx): void {
  const list = ctx.impacts;
  // The First Cut (item 15 4.2 rule 2): the cuts resolve before every other impact of the tick (no change without one).
  if (ctx.rules.sig3.draw) cutsFirst(list);
  for (let i = 0; i < list.length; i += 1) {
    const imp = list[i] as Impact;
    // A swing a cut spoiled this tick, before its impact resolved, is lost.
    if (cutDropped(imp)) continue;
    nextImpact = i + 1;
    resolveImpact(ctx, imp);
  }
  nextImpact = 0;
  list.length = 0;
  applyKnocks(ctx);
}

/** Step 13's list index after the impact resolving now (where a cut's drop scan starts); 0 outside the loop. */
let nextImpact = 0;

/**
 * Can this impact hit that unit (enemy, alive, air/ground, leaping units dodge melee)? Forts only by
 * impacts that may touch them (A16.14.2: unit attacks, death explosions, called strikes).
 */
function hittable(ctx: Ctx, imp: Impact, e: UnitRt): boolean {
  if (e.side === imp.side || !alive(e)) return false;
  if (e.fort && !imp.forts) return false;
  // A tunneler underground (A18.17.17): only powers reach it (at its `powerBp`, `damage.ts`).
  if (!imp.power && isUnder(e)) return false;
  if (imp.atk) return canHit(imp.atk, e);
  return e.air ? imp.hitsAir : imp.hitsGround;
}

interface Cand {
  u: UnitRt;
  d: number;
}

function byDist(a: Cand, b: Cand): number {
  return a.d - b.d || a.u.id - b.u.id;
}

/** Resolves one impact immediately (also used for death explosions in step 14). */
export function resolveImpact(ctx: Ctx, imp: Impact): void {
  if (imp.targetId === BASE_TARGET) {
    const standing = ctx.s.sides[other(imp.side)].baseHp > 0;
    damageBase(ctx, other(imp.side), imp, imp.vsBase);
    // Plunder (A18.17.3): a raider's own hit on the base also takes gold (only raider cards carry it).
    if (standing && imp.atk !== null && imp.sourceKind === 'unit') plunder(ctx, imp);
    return;
  }
  // Signatures drop 3 (A18.17.18): a Fuse swing sticks its charge; a delayed impact (a blast, a dive) resolves there.
  if ((imp.delayed !== undefined || (imp.atk !== null && imp.atk.fuse !== null)) && sig3aImpact(ctx, imp, (e) => hittable(ctx, imp, e), (t, primary) => hitUnit(ctx, imp, t, primary, false))) return;
  const a = imp.atk;
  switch (imp.area) {
    case 'single': {
      const t = findUnit(ctx, imp.targetId);
      if (t && hittable(ctx, imp, t)) hitUnit(ctx, imp, t, true);
      return;
    }
    case 'blast': {
      // Exempt from the area rule: full damage to everything within the radius (centre distance).
      const cast = imp.cast;
      const pr = cast ? ctx.rules.powers[cast.power] : undefined;
      if (cast && pr && pr.maxTargets > 0) {
        // A power blast (A2.9.5): only the cast's eligible units (its `hitIds` plus the first free cap
        // slots in cap order across the reach area), taken in cap order, and only while they are inside
        // the reach area (A2.9.4, the hard mask: a hit unit knocked past the Home line is not hit again).
        const elig = castEligible(ctx, cast, pr);
        const hits: Cand[] = [];
        for (const e of ctx.s.units) {
          if (!elig.has(e.id) || !hittable(ctx, imp, e) || !inCastArea(ctx, cast, pr, e)) continue;
          if (centreDist(imp.x, e.x) <= imp.radius) hits.push({ u: e, d: pOf(e.x, cast.side) });
        }
        hits.sort(byDist);
        for (const h of hits) {
          if (!cast.hitIds.includes(h.u.id)) cast.hitIds.push(h.u.id);
          hitUnit(ctx, imp, h.u, true);
        }
        return;
      }
      const hits: Cand[] = [];
      for (const e of ctx.s.units) {
        if (!hittable(ctx, imp, e)) continue;
        const d = centreDist(imp.x, e.x);
        if (d <= imp.radius) hits.push({ u: e, d });
      }
      hits.sort(byDist);
      for (const h of hits) hitUnit(ctx, imp, h.u, true);
      return;
    }
    case 'splash': {
      const cands: Cand[] = [];
      for (const e of ctx.s.units) {
        if (!hittable(ctx, imp, e)) continue;
        const d = centreDist(imp.x, e.x);
        if (d <= imp.radius) cands.push({ u: e, d });
      }
      cands.sort(byDist);
      // Melee splash (a unit target) keeps that target as the primary while it is inside the radius;
      // splash aimed at a point (projectiles, `targetId` 0) takes the enemy nearest the impact (A2.6).
      const aimed = imp.targetId > 0 ? cands.findIndex((c) => c.u.id === imp.targetId) : -1;
      if (aimed > 0) cands.unshift(cands.splice(aimed, 1)[0] as Cand);
      const max = (a ? a.maxTargets : ctx.econ.areaMaxTargets) + (imp.extraTargets ?? 0);
      const pulled = a && a.pullRadius > 0;
      for (let i = 0; i < cands.length && i < max; i += 1) hitUnit(ctx, imp, (cands[i] as Cand).u, i === 0, !pulled);
      if (pulled && a) pullToCentre(ctx, imp);
      return;
    }
    case 'cleave':
    case 'pierce':
    case 'followBehind': {
      const t = findUnit(ctx, imp.targetId);
      if (!t || !hittable(ctx, imp, t)) return;
      // Rampage (A18.17.17): each stack adds targets to the count.
      const count = (imp.area === 'followBehind' ? (a ? a.maxTargets : ctx.econ.areaMaxTargets) : a ? a.count : 1) + (imp.extraTargets ?? 0);
      const reach = a ? a.reach : 0;
      // "Behind" = away from the attacker, measured from the primary's centre (A2.6).
      const away = t.x > imp.srcX ? 1 : t.x < imp.srcX ? -1 : imp.side === 0 ? 1 : -1;
      const behind: Cand[] = [];
      for (const e of ctx.s.units) {
        // A fort can be a primary target, never a secondary hop (A16.14.2).
        if (e === t || e.fort || !hittable(ctx, imp, e)) continue;
        if (away > 0 ? e.x < t.x : e.x > t.x) continue;
        const d = pointDist(t.x, e.x, unitRules(ctx, e).half);
        if (d <= reach) behind.push({ u: e, d });
      }
      behind.sort(byDist);
      hitUnit(ctx, imp, t, true);
      for (let i = 0; i < behind.length && i < count - 1; i += 1) hitUnit(ctx, imp, (behind[i] as Cand).u, false);
      return;
    }
    case 'chain': {
      const t = findUnit(ctx, imp.targetId);
      if (!t || !hittable(ctx, imp, t)) return;
      const count = (a ? a.count : 1) + (imp.extraTargets ?? 0);
      const hop = a ? a.reach : 0;
      const hit: UnitRt[] = [t];
      hitUnit(ctx, imp, t, true);
      let prev = t;
      while (hit.length < count) {
        const pr = unitRules(ctx, prev);
        let next: UnitRt | null = null;
        let nd = 0;
        for (const e of ctx.s.units) {
          if (hit.includes(e) || e.fort || !hittable(ctx, imp, e)) continue;
          const d = edgeDist(prev.x, pr.half, e.x, unitRules(ctx, e).half);
          if (d > hop) continue;
          if (!next || d < nd || (d === nd && e.id < next.id)) {
            next = e;
            nd = d;
          }
        }
        if (!next) break;
        hit.push(next);
        hitUnit(ctx, imp, next, false);
        prev = next;
      }
      return;
    }
    case 'line':
    case 'gateZone': {
      // Ground enemies within `reach` of the attacker's gate, nearest to the gate first (A5.2, A5.3).
      const reach = a ? a.reach : 0;
      const max = (a ? a.maxTargets : ctx.econ.areaMaxTargets) + (imp.extraTargets ?? 0);
      const cands: Cand[] = [];
      for (const e of ctx.s.units) {
        if (!hittable(ctx, imp, e) || e.air) continue;
        const d = distFromGate(imp.side, e.x, unitRules(ctx, e).half);
        if (d <= reach) cands.push({ u: e, d });
      }
      cands.sort(byDist);
      for (let i = 0; i < cands.length && i < max; i += 1) hitUnit(ctx, imp, (cands[i] as Cand).u, i === 0);
      return;
    }
  }
}

/** Damage, on-hit statuses and queued displacements for one target of an impact. */
function hitUnit(ctx: Ctx, imp: Impact, t: UnitRt, primary: boolean, withOnHit = true): void {
  // Shatter (A18.17.3): the hit breaks the target's temporary shield and its Barrier pool before the damage.
  if (imp.atk !== null && imp.atk.shatter && !t.fort) {
    t.shield = 0;
    t.innateShield = 0;
  }
  const { dmg, modBp, glance } = unitDamage(ctx, imp, t, primary);
  dealDamage(ctx, imp, t, dmg, modBp);
  // The First Cut (item 15 4.2 rules 3 and 4): a melee hit on a ready troop spends its cut; a cut spoils its target.
  if (t.draw !== undefined) drawCaught(ctx, imp, t);
  if (primary && imp.draw === true) cutSpoil(ctx, ctx.impacts, nextImpact, t);
  // Lead (queue item 28): the strike landed (the view's impact beat).
  if (primary && imp.strikeBp !== undefined && !t.fort) emit(ctx, { e: 'struck', side: imp.side, id: imp.sourceId, targetId: t.id, x: t.x });
  // A shield stopped part of the shot (A18.17.4): the glance for the view.
  if (glance) emit(ctx, { e: 'glanced', id: t.id, by: glance.id, sourceId: imp.sourceId, kind: glanceKind(glance), x: t.x });
  // A power's statuses land after its damage (fields, A2.9.7), on survivors only; a trap's likewise (A16.14.3).
  if (imp.powerStatuses && t.hp > 0) for (const st of imp.powerStatuses) applyPowerStatus(ctx, t, st);
  if (imp.trapStatuses && t.hp > 0) for (const st of imp.trapStatuses) applyStatus(ctx, t, st, imp.sourceId);
  // Turret paths and War Council III (queue item 12 prototype): Tar Shot snares, Fire Arrows burn, Pierce follows on.
  if (imp.path && !t.fort) pathAfterHit(ctx, imp, t, dmg, primary);
  const a = imp.atk;
  if (withOnHit && a && a.onHit.length > 0 && t.hp > 0) {
    // Burn (A18.17.17) burns for a share of this hit's damage.
    for (const st of a.onHit) {
      if (st.kind === 'burn') applyBurn(ctx, t, st, imp, dmg);
      else applyStatus(ctx, t, st, imp.sourceId);
    }
  }
  const tr = unitRules(ctx, t);
  // Forts ignore knockback, pulls and drags (A16.14.2).
  if (t.fort) return;
  // A Square braces (A18.17.5): no first-hit or charge knockback, like Brace.
  if (primary && imp.bonusKb !== 0 && !tr.brace && t.form !== FORM_SQUARE && !(t.fx?.path && pathBraced(t))) ctx.knocks.push({ id: t.id, dp: -imp.bonusKb, drag: false });
  // Shove (A18.17.3): the primary is staggered (its windup spoiled) and slides back by the shove's knockback, never out
  // of the shover's reach; size, Brace and air resist the push in `applyKnock` (A2.7), never the spoil.
  if (primary && imp.shove) ctx.knocks.push({ id: t.id, dp: -shovePush(ctx, imp, t, tr), drag: false, spoil: true });
  if (imp.kb !== 0 && !t.air) ctx.knocks.push({ id: t.id, dp: -imp.kb, drag: false });
  if (primary && a && a.drag > 0) ctx.knocks.push({ id: t.id, dp: a.drag, drag: true });
  if (primary && imp.wedgeBp > 0) wedgeHit(ctx, imp, t);
}

/**
 * Wedge (A18.17.5): a wedge's charge hit also hits the enemy directly behind its target (the nearest enemy ground
 * troop level with it or beyond it, away from the attacker, within the link distance, centre to centre) for
 * `behindBp` of the hit: the charge's multiplier still applies (Brace ignores it), no knockback.
 */
function wedgeHit(ctx: Ctx, imp: Impact, t: UnitRt): void {
  const links = ctx.econ.links;
  if (!links) return;
  const away = t.x > imp.srcX ? 1 : t.x < imp.srcX ? -1 : imp.side === 0 ? 1 : -1;
  let best: UnitRt | null = null;
  let bd = 0;
  for (const e of ctx.s.units) {
    if (e === t || e.fort || e.air || !hittable(ctx, imp, e)) continue;
    if (away > 0 ? e.x < t.x : e.x > t.x) continue;
    const d = centreDist(t.x, e.x);
    if (d > links.link) continue;
    if (!best || d < bd || (d === bd && e.id < best.id)) {
      best = e;
      bd = d;
    }
  }
  if (!best) return;
  const second: Impact = { ...imp, dmg: Math.trunc((imp.dmg * imp.wedgeBp) / BP), targetId: best.id, x: best.x, bonusKb: 0, shove: false, shoveKb: 0, wedgeBp: 0 };
  // Lead (queue item 28): a strike is for its primary only.
  if (second.strikeBp !== undefined) delete second.strikeBp;
  hitUnit(ctx, second, best, true);
}

/** Turret paths and War Council III after a hit on a troop (queue item 12 prototype; `paths.ts`). */
function pathAfterHit(ctx: Ctx, imp: Impact, t: UnitRt, dmg: number, primary: boolean): void {
  const sp = imp.path;
  if (!sp) return;
  if (t.hp > 0 && sp.snare) {
    const st = tarSnareFor(imp, unitRules(ctx, t));
    if (st) applyStatus(ctx, t, st, imp.sourceId);
  }
  if (t.hp > 0 && sp.burn) applyBurn(ctx, t, sp.burn, imp, dmg);
  if (primary && sp.pierceBp > 0) {
    const e = pierceTarget(ctx, imp, t, (x) => hittable(ctx, imp, x));
    if (e) hitUnit(ctx, pierceImpact(imp, e), e, true);
  }
}

/**
 * Gravity Well (A5.6): every ground enemy within the pull radius of the impact is pulled a fraction of
 * the way to the centre and receives the on-hit statuses (the slow).
 */
function pullToCentre(ctx: Ctx, imp: Impact): void {
  const a = imp.atk;
  if (!a) return;
  for (const e of ctx.s.units) {
    if (e.side === imp.side || !alive(e) || e.air || e.fort || isUnder(e)) continue;
    if (centreDist(imp.x, e.x) > a.pullRadius) continue;
    for (const st of a.onHit) applyStatus(ctx, e, st, imp.sourceId);
    const dx = Math.trunc(((imp.x - e.x) * a.pullFracBp) / BP);
    // In the target's p-frame.
    const dp = e.side === 0 ? dx : -dx;
    if (dp !== 0) ctx.knocks.push({ id: e.id, dp, drag: false });
  }
}

/** Applies queued knockbacks, pulls and drags after all damage (A2.7 Knockback and pulls). */
/**
 * The shove's push (A18.17.3, the lead's decisions of 2026-12-21): its knockback, cut to the room left between the
 * target's edge and the end of the shover's reach, so the shover never loses a swing to its own push and a target with
 * a shorter reach has to walk back in. 0 when the shove has no knockback (drop 1's shoves) or the target already
 * stands at the edge: it is only staggered and spoiled.
 */
function shovePush(ctx: Ctx, imp: Impact, t: UnitRt, tr: UnitRules): number {
  if (imp.shoveKb <= 0) return 0;
  const a = imp.atk;
  const src = findUnit(ctx, imp.sourceId);
  if (!a || !src) return imp.shoveKb;
  const room = rangeOf(ctx, src, a) - edgeDist(imp.srcX, unitRules(ctx, src).half, t.x, tr.half);
  return room <= 0 ? 0 : room < imp.shoveKb ? room : imp.shoveKb;
}

function applyKnocks(ctx: Ctx): void {
  const list = ctx.knocks;
  for (let i = 0; i < list.length; i += 1) applyKnock(ctx, list[i] as Knock);
  list.length = 0;
}

function applyKnock(ctx: Ctx, k: Knock): void {
  const u = findUnit(ctx, k.id);
  if (!u || !alive(u) || isLeaping(u) || u.fort || isUnder(u)) return;
  const r = unitRules(ctx, u);
  // p −= knockback × (100 − resist) / 100: Brace and air 100%, large and huge 50% (A2.7); a Square braces (A18.17.5).
  const formResist = u.form === FORM_SQUARE ? squareKbResist(ctx, r.kbResistBp) : r.kbResistBp;
  // Phalanx and Juggernaut (queue item 12 prototype): full resist; Juggernaut is not dragged either.
  if (u.fx?.path && k.drag && pathKbImmune(u)) return;
  const resist = u.fx?.path ? pathKbResist(u, formResist) : formResist;
  let dp = Math.trunc((k.dp * (BP - resist)) / BP);
  if (dp === 0) {
    stagger(ctx, u, k);
    return;
  }
  const p0 = pOf(u.x, u.side);
  if (k.drag) dp = limitDrag(ctx, u, r, p0, dp);
  let p = p0 + dp;
  if (p < 0) p = 0;
  const pMax = LANE - r.half;
  if (p > pMax) p = pMax;
  if (p === p0) {
    stagger(ctx, u, k);
    return;
  }
  const fromX = u.x;
  u.x = xOf(p, u.side);
  // A shove's stagger that cancels a pending windup is a spoiled swing (`knockback.spoiled`, F1).
  const spoiled = k.spoil === true && windupPending(u);
  for (const a of u.attacks) {
    a.impactTick = 0;
    a.firstHit = false;
    if (a.chargeSwing) a.chargeSwing = false;
    if (a.strikeSwing) a.strikeSwing = false;
    if (a.wedgeSwing) a.wedgeSwing = false;
    if (a.shoveSwing) a.shoveSwing = false;
    if (a.cutSwing) a.cutSwing = false;
  }
  // Focus (A18.17.17): a knockback, pull or drag ends the attacker's runs of hits.
  breakFocus(u.attacks);
  // Momentum (A18.17.3): a knockback, pull or drag empties the run-up.
  if (u.runUp !== undefined) emptyRunUp(ctx, u);
  emit(ctx, spoiled ? { e: 'knockback', id: u.id, fromX, toX: u.x, spoiled: true } : { e: 'knockback', id: u.id, fromX, toX: u.x });
  // The Legion's testudo (A18.17.6): a knockback, pull or drag drops the shell open.
  if (u.testudo !== undefined) dropShell(ctx, u);
}

/**
 * A shove that moves nobody (Brace or flight resist the whole push, or the target stands at its gate) still spoils
 * the target's pending windup (A18.17.3); a zero-length `knockback` tells the view. Other knocks do nothing then.
 */
function stagger(ctx: Ctx, u: UnitRt, k: Knock): void {
  if (!k.spoil) return;
  // The First Cut: a swing the cut dropped this tick counts as spoiled although no windup is pending any more.
  const spoiled = windupPending(u) || k.cutDropped === true;
  cancelWindups(u);
  emit(ctx, spoiled ? { e: 'knockback', id: u.id, fromX: u.x, toX: u.x, spoiled: true } : { e: 'knockback', id: u.id, fromX: u.x, toX: u.x });
}

/** Has the unit a swing or aim under way (an attack whose impact is pending)? */
function windupPending(u: UnitRt): boolean {
  for (const a of u.attacks) if (a.impactTick > 0) return true;
  return false;
}

/**
 * Toad drag (A5.2): toward the turret's gate (forward in the target's frame), stopping at the target's
 * frontmost ground ally and short of the dragging side's nearest ground unit.
 */
function limitDrag(ctx: Ctx, u: UnitRt, r: UnitRules, p0: number, dp: number): number {
  let maxP = p0 + dp;
  let allyFront = -1;
  for (const e of ctx.s.units) {
    if (e === u || !alive(e) || e.air) continue;
    const ep = pOf(e.x, u.side);
    if (e.side === u.side) {
      if (ep > allyFront) allyFront = ep;
    } else if (isAheadOrLevel(u.side, u.x, e.x)) {
      const limit = ep - unitRules(ctx, e).half - r.half;
      if (limit < maxP) maxP = limit;
    }
  }
  if (allyFront > p0 && allyFront < maxP) maxP = allyFront;
  const d = maxP - p0;
  return d > 0 ? d : 0;
}
