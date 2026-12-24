/**
 * Lead a troop (queue item 28 prototype; `docs/design-history/item28-unit-control.md` 6.1-6.5).
 *
 * One own ground troop per side at a time may be led: a sticky walk direction (−1 back, 0 stand, 1 forward) and a
 * Strike that arms the troop's next attack-0 swing at a troop (×`strikeBp` on the first-hit path, Brace included,
 * the larger of it and a charge or first hit applying, never both, plus a stagger). A ring empties one tick per tick
 * while leading and refills at `refillBp` otherwise; at 0 the lead ends. Only with `MatchConfig.lead`: without it
 * `lead` is rejected with `leadLocked` (and `leadMove`, `leadStrike` and `leadEnd` with `notLeading`), no side ever
 * gets a lead block, and nothing here changes a tick.
 *
 * Exclusions the other systems read through {@link isLed}: a led troop ignores the stance, the ranks, the follow
 * rule and every ally cap, and caps no ally (`movement.ts`); it is never the ranks' melee front, the power front F
 * or the Field-pad front (`movement.ts`, `powers.ts`, `forts.ts`); it is no formation member (`formations.ts`) and
 * its testudo stays open (`testudo.ts`); walking back it starts no attack (`combat.ts`).
 *
 * State (`SideRt.lead`) is created by a side's first accepted `lead` and hashed only from then on, so a match where
 * nobody leads hashes exactly as before. Integer maths only (B3): the ring is kept in bp-ticks so the half-speed
 * refill needs no remainder.
 */
import type { Command, Side } from '@/contracts';
import { BP, TICK_MS } from '@/core';
import { isLed, type LeadRt, type LeadRules } from './leadRules';
import { cancelWindups, isLeaping } from './damage';
import { emit } from './events';
import type { AttackRt, Ctx, UnitRt } from './state';
import { dropShell } from './systems/testudo';
import { alive, findUnit, unitRules } from './units';

/** Can this unit be led at all (6.2): an own living ground troop, not a fort, a levy, mid-leap or underground. */
export function canBeLed(ctx: Ctx, u: UnitRt): boolean {
  if (!alive(u) || u.air || u.fort || isLeaping(u)) return false;
  if (u.tunnel !== undefined && u.tunnel.phase !== 'up') return false;
  return !unitRules(ctx, u).levy;
}

function block(ctx: Ctx, side: Side, rules: LeadRules): LeadRt {
  const sd = ctx.s.sides[side];
  if (sd.lead === undefined) sd.lead = { id: 0, dir: 0, ring: rules.ringMax, strikeReadyTick: 0, armed: false };
  return sd.lead;
}

function endLead(ctx: Ctx, side: Side, l: LeadRt, reason: 'rejoin' | 'ring' | 'died' | 'switch'): void {
  const id = l.id;
  l.id = 0;
  l.dir = 0;
  l.armed = false;
  emit(ctx, { e: 'leadEnded', side, id, reason });
}

const isLeadCommand = (c: Command): boolean => c.t === 'lead' || c.t === 'leadMove' || c.t === 'leadStrike' || c.t === 'leadEnd';

/** Applies one lead command (B3 step 1). Returns a rejection reason, or null when applied; undefined = not a lead command. */
export function applyLeadCommand(ctx: Ctx, c: Command): string | null | undefined {
  if (!isLeadCommand(c)) return undefined;
  const side = c.side;
  const rules = ctx.lead;
  switch (c.t) {
    case 'lead': {
      if (typeof c.id !== 'number' || !Number.isInteger(c.id)) return 'badCommand';
      if (rules === null) return 'leadLocked';
      const u = c.id > 0 ? findUnit(ctx, c.id) : undefined;
      if (!u || !alive(u)) return 'leadNoUnit';
      if (u.side !== side) return 'leadNotOwn';
      if (!canBeLed(ctx, u)) return 'leadCannot';
      const l = block(ctx, side, rules);
      if (l.id === u.id) return 'leadSame';
      if (l.id === 0 && l.ring < rules.startMin) return 'leadRing';
      const prevId = l.id;
      if (prevId !== 0) endLead(ctx, side, l, 'switch');
      l.id = u.id;
      l.dir = 0;
      // A led legionary leaves its shell at once and never closes it while led (6.5).
      if (u.testudo !== undefined) dropShell(ctx, u);
      emit(ctx, { e: 'leadStarted', side, id: u.id, prevId });
      return null;
    }
    case 'leadMove': {
      if (c.dir !== -1 && c.dir !== 0 && c.dir !== 1) return 'badCommand';
      const l = ctx.s.sides[side].lead;
      if (rules === null || !l || l.id === 0) return 'notLeading';
      if (l.dir === c.dir) return 'leadSameDir';
      l.dir = c.dir;
      const u = findUnit(ctx, l.id);
      // A press on the pad spoils a swing under way, as a knockback does; the cooldown stays spent (6.1).
      if (u && c.dir !== 0) cancelWindups(u);
      emit(ctx, { e: 'leadMoved', side, id: l.id, dir: c.dir });
      return null;
    }
    case 'leadStrike': {
      const l = ctx.s.sides[side].lead;
      if (rules === null || !l || l.id === 0) return 'notLeading';
      if (ctx.tick < l.strikeReadyTick) return 'strikeReloading';
      if (l.armed) return 'strikeArmed';
      l.armed = true;
      emit(ctx, { e: 'strikeArmed', side, id: l.id });
      return null;
    }
    case 'leadEnd': {
      const l = ctx.s.sides[side].lead;
      if (rules === null || !l || l.id === 0) return 'notLeading';
      endLead(ctx, side, l, 'rejoin');
      return null;
    }
    default:
      return 'badCommand';
  }
}

/**
 * Called by `combat.ts` when attack 0 of a led troop starts a swing: an armed strike rides it when the target is a
 * troop (it waits while the target is the base or a fort). Returns true when this swing is the strike swing.
 */
export function takeStrike(ctx: Ctx, u: UnitRt, st: AttackRt): boolean {
  const rules = ctx.lead;
  if (rules === null || !isLed(ctx, u)) return false;
  const l = ctx.s.sides[u.side].lead as LeadRt;
  if (!l.armed || st.targetId <= 0) return false;
  const t = findUnit(ctx, st.targetId);
  if (!t || t.fort) return false;
  l.armed = false;
  l.strikeReadyTick = ctx.tick + rules.strikeReloadTicks;
  return true;
}

/**
 * The lead's tick (after deaths, before the testudo and movement): a dead or unleadable led troop ends the lead;
 * the ring drains while leading (the lead ends at 0) and refills otherwise.
 */
export function leadSystem(ctx: Ctx): void {
  const rules = ctx.lead;
  if (rules === null) return;
  for (const side of [0, 1] as const) {
    const l = ctx.s.sides[side].lead;
    if (l === undefined) continue;
    if (l.id !== 0) {
      const u = findUnit(ctx, l.id);
      if (!u || !alive(u)) {
        endLead(ctx, side, l, 'died');
      } else {
        l.ring = l.ring > BP ? l.ring - BP : 0;
        if (l.ring === 0) endLead(ctx, side, l, 'ring');
        continue;
      }
    }
    if (l.ring < rules.ringMax) l.ring = Math.min(rules.ringMax, l.ring + rules.refill);
  }
}

/** The walk pace backwards (bp of the pace). */
export function backPace(ctx: Ctx, speed: number): number {
  return ctx.lead === null ? speed : Math.trunc((speed * ctx.lead.backBp) / BP);
}

/** Ring in ms for the observation. */
export function ringMs(ring: number): number {
  return Math.trunc((ring * TICK_MS) / BP);
}
