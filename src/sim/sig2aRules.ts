/**
 * Signatures drop 2, track A (DESIGN A18.17.17): Burn, Focus, Rampage and Spotting compiled into runtime units
 * (mlu, ticks, bp). Content without the new fields compiles to null, so every rule built on them is inert on it and
 * goldens 01-18 keep their hashes (A18.17.13, the X0 pattern). Compile-time only, like `sigRules.ts`: this module
 * imports contracts and core, so `rules.ts` can use it without an import cycle; the runtime rules are in
 * `systems/burn.ts`, `systems/focus.ts`, `systems/rampage.ts` and `systems/spotting.ts`.
 */
import type { AttackDef, CompiledContent, StatusKind, UnitDef } from '@/contracts';
import { BP, MILLI, msToTicks } from '@/core';

/** Focus (A18.17.17): the ramp per consecutive hit and its cap (bp of the hit), and the idle reset (ticks). */
export interface FocusRules {
  stepBp: number;
  maxBp: number;
  resetTicks: number;
}

/** Rampage (A18.17.17): damage per stack (bp), the stack cap, and the cleave targets each stack adds. */
export interface RampageRules {
  perKillBp: number;
  maxStacks: number;
  targetsPerStack: number;
}

/** Burn (A18.17.17): the share of heals and regen a burning troop receives (bp). */
export interface BurnRules {
  healBp: number;
}

/** Spotting (A18.17.17): the reach beyond the range (mlu) and the statuses that mark a target for it. */
export interface SpottingRules {
  extra: number;
  marks: readonly StatusKind[];
}

const nonNeg = (v: number | undefined): number => (v !== undefined && Number.isFinite(v) && v > 0 ? Math.trunc(v) : 0);

/** An attack's Focus, or null when it has none (or a ramp that never grows). */
export function focusRules(a: AttackDef): FocusRules | null {
  const f = a.focus;
  if (!f) return null;
  const stepBp = nonNeg(f.stepBp);
  const maxBp = nonNeg(f.maxBp);
  if (stepBp <= 0 || maxBp <= BP) return null;
  return { stepBp, maxBp, resetTicks: msToTicks(nonNeg(f.resetMs)) };
}

/** A unit's Rampage, or null when it has none. */
export function rampageRules(def: UnitDef): RampageRules | null {
  for (const ab of def.abilities) {
    if (ab.kind !== 'rampage') continue;
    const maxStacks = nonNeg(ab.maxStacks);
    if (maxStacks <= 0) return null;
    return { perKillBp: nonNeg(ab.perKillBp), maxStacks, targetsPerStack: nonNeg(ab.targetsPerStack) };
  }
  return null;
}

/** `economy.burn`, or null when absent (a burning troop then heals as before). */
export function burnRules(content: CompiledContent): BurnRules | null {
  const b = content.economy.burn;
  if (!b) return null;
  const healBp = nonNeg(b.healBp);
  return { healBp: healBp > BP ? BP : healBp };
}

/** `economy.spotting`, or null when absent or empty (no troop fires beyond its range). */
export function spottingRules(content: CompiledContent): SpottingRules | null {
  const s = content.economy.spotting;
  if (!s) return null;
  const extra = nonNeg(s.extraLu) * MILLI;
  const marks = [...new Set(s.marks ?? [])].sort();
  if (extra <= 0 || marks.length === 0) return null;
  return { extra, marks };
}
