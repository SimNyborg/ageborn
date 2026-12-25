/**
 * The compiled tuning and the per-side state of "Lead a troop" (queue item 28 prototype), kept apart from `lead.ts`
 * so `state.ts` can compile the tuning without an import cycle.
 */
import type { LeadDir, LeadTuning } from '@/contracts';
import { BP, TICK_MS } from '@/core';
import type { Ctx, UnitRt } from './state';

/** The compiled tuning (ticks and bp). */
export interface LeadRules {
  /** The full ring in bp-ticks (ticks × BP). */
  ringMax: number;
  /** Refill per tick in bp-ticks. */
  refill: number;
  /** The start minimum in bp-ticks. */
  startMin: number;
  strikeBp: number;
  strikeReloadTicks: number;
  backBp: number;
}

/** A side's lead block (hashed once present). `id` 0 = not leading. */
export interface LeadRt {
  id: number;
  dir: LeadDir;
  /** The ring, bp-ticks in [0, ringMax]. */
  ring: number;
  /** Strike may be armed again from this tick. */
  strikeReadyTick: number;
  armed: boolean;
}

const msToTicks = (ms: number): number => Math.max(0, Math.trunc((ms + (TICK_MS >> 1)) / TICK_MS));
const nat = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.trunc(v) : d);

/** Compiles a match's lead tuning, or null when the match does not allow leading. */
export function compileLead(t: LeadTuning | undefined): LeadRules | null {
  if (!t || typeof t !== 'object') return null;
  const ringTicks = Math.max(1, msToTicks(nat(t.ringMs, 15000)));
  const backBp = nat(t.backBp, 7000);
  return {
    ringMax: ringTicks * BP,
    refill: Math.min(BP * 4, nat(t.refillBp, 5000)),
    startMin: Math.min(ringTicks, msToTicks(nat(t.startMinMs, 3000))) * BP,
    strikeBp: Math.max(BP, nat(t.strikeBp, 15000)),
    strikeReloadTicks: Math.max(1, msToTicks(nat(t.strikeReloadMs, 6000))),
    backBp: backBp > BP ? BP : backBp,
  };
}


/** Is this unit its side's led troop right now? O(1). */
export function isLed(ctx: Ctx, u: UnitRt): boolean {
  if (ctx.lead === null) return false;
  const l = ctx.s.sides[u.side].lead;
  return l !== undefined && l.id !== 0 && l.id === u.id;
}

/** The led troop's walk direction (0 when not led). */
export function ledDir(ctx: Ctx, u: UnitRt): LeadDir {
  return isLed(ctx, u) ? (ctx.s.sides[u.side].lead as LeadRt).dir : 0;
}

