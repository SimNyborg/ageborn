/**
 * Signatures drop 2, track B (DESIGN A18.17.17): Backstep, Tunnel and Overrun compiled into runtime units (mlu,
 * ticks, bp), plus the small predicates the shared systems ask about them. Content without the fields compiles to
 * null, so every rule built on them is inert on it and older replays keep their hashes (A18.17.13).
 *
 * A leaf module (contracts, core, events and state types only), so targeting, impacts, abilities, forts and movement can
 * import it without an import cycle; the runtime rules are in `systems/backstep.ts`, `systems/tunnel.ts` and
 * `systems/overrun.ts`.
 */
import type { AbilityDef, UnitDef } from '@/contracts';
import { MILLI, msToTicks } from '@/core';
import { emit } from './events';
import type { Ctx, UnitRt } from './state';

/** Backstep (A18.17.17): the trigger reach (edge to edge) and the hop (mlu), the hop's length and the cooldown (ticks). */
export interface BackstepRules {
  trigger: number;
  hop: number;
  hopTicks: number;
  everyTicks: number;
}

/** Tunnel (A18.17.17): the phase times (ticks), the surfacing point before the enemy gate (mlu), powers' share (bp). */
export interface TunnelRules {
  digTicks: number;
  surface: number;
  telegraphTicks: number;
  powerBp: number;
}

/** Overrun (A18.17.17): the largest size it walks through (`SIZE_RANK`), the trample's share (bp) and cadence (ticks). */
export interface OverrunRules {
  maxSize: number;
  trampleBp: number;
  everyTicks: number;
}

/** A unit's drop-2 track-B rules (null on every unit whose card uses none). */
export interface Sig2bRules {
  backstep: BackstepRules | null;
  tunnel: TunnelRules | null;
  overrun: OverrunRules | null;
}

/** Unit sizes in order (A2.7), for Overrun's `maxSize`. */
export const SIZE_RANK: Readonly<Record<UnitDef['size'], number>> = { small: 0, medium: 1, large: 2, huge: 3 };

const mlu = (lu: number): number => Math.round(lu * MILLI);

/** A card's Backstep, Tunnel and Overrun, or null when it has none of them. */
export function sig2bRules(def: UnitDef): Sig2bRules | null {
  let backstep: BackstepRules | null = null;
  let tunnel: TunnelRules | null = null;
  let overrun: OverrunRules | null = null;
  for (const ab of def.abilities as readonly AbilityDef[]) {
    switch (ab.kind) {
      case 'backstep':
        if (ab.hopLu > 0) backstep = { trigger: mlu(ab.triggerLu), hop: mlu(ab.hopLu), hopTicks: msToTicks(ab.hopMs), everyTicks: msToTicks(ab.everyMs) };
        break;
      case 'tunnel':
        tunnel = {
          digTicks: msToTicks(ab.digMs),
          surface: mlu(ab.surfaceLu),
          telegraphTicks: msToTicks(ab.telegraphMs),
          powerBp: ab.powerBp,
        };
        break;
      case 'overrun':
        overrun = { maxSize: SIZE_RANK[ab.maxSize], trampleBp: ab.trampleBp, everyTicks: msToTicks(ab.everyMs) };
        break;
      default:
        break;
    }
  }
  if (!backstep && !tunnel && !overrun) return null;
  return { backstep, tunnel, overrun };
}

/**
 * Tunnel (A18.17.17): a troop travelling underground. It is untargetable by troops, turrets and forts, never blocks
 * and is never blocked, traps ignore it and powers hit it at the card's `powerBp`. Digging and surfacing troops are
 * on the surface (hittable, blocking) but cannot act. False on every troop whose card does not tunnel.
 */
export function isUnder(u: UnitRt): boolean {
  return u.tunnel !== undefined && u.tunnel.phase === 'under';
}

/** Tunnel (A18.17.17): a tunneler that cannot act yet (digging in, underground or surfacing). */
export function isBurrowed(u: UnitRt): boolean {
  return u.tunnel !== undefined && u.tunnel.phase !== 'up';
}

/**
 * The drop-2 track-B state of a new troop (A18.17.13: set, and hashed, only on the troops whose card uses it):
 * Backstep's cooldown, Overrun's trampled list, and a tunneler's first phase. A tunneler spawned while its side's
 * stance is Charge digs in (`tunnel { phase: 'digging' }`); spawned on any other stance it is `up` and walks.
 */
export function initSig2b(ctx: Ctx, u: UnitRt, r: Sig2bRules): void {
  if (r.backstep) u.backstepTick = 0;
  if (r.overrun) u.trampled = [];
  if (r.tunnel) {
    if (!u.air && ctx.s.sides[u.side].stance === 'charge') {
      u.tunnel = { phase: 'digging', untilTick: ctx.tick + r.tunnel.digTicks };
      emit(ctx, { e: 'tunnel', id: u.id, phase: 'digging' });
    } else u.tunnel = { phase: 'up', untilTick: 0 };
  }
}
