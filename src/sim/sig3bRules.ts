/**
 * Signatures drop 3, track B (DESIGN A18.17.18; PLAN-3 6.3): the small kinds' rules, each reached from a shared system
 * file by one hook call. Every rule reads a field M0 compiled into `rules.ts` (`healTags`, `pulseStatuses`,
 * `volleyStep`) or a shot's own shove, and does nothing on content without it, so live play, drops 1 and 2 and every
 * golden are unchanged.
 *
 * - **Heal tags** (`heal.tags`): a healer with tags picks only damaged allies that carry one of them (step 7). Only who
 *   is picked changes, never the amount (Burn still halves it).
 * - **The pulse status** (`timeStop.statuses`): the pulse applies its statuses to every enemy in its radius, air and
 *   Legendaries at full, and stuns nobody (step 7). A timed `mark` counts for Spotting and raises every hit.
 * - **The volley row** (`AttackDef.volleyStepLu` with `volley`): shell v lands v × step further from the shooter than
 *   the aim point, along its side's forward direction; no RNG (steps 8-9).
 * - **The splash stagger** (a `shove` on a splash attack): the shove shot's shove rides onto its splash impact, so the
 *   impact's primary (the enemy nearest the impact) is staggered by the built path in `impacts.ts`; the other splash
 *   targets get nothing extra (step 10, the stagger in step 13).
 * The EMP switch lives in `systems/hardlight.ts` and the primed cycles in `primed.ts`.
 */
import { LANE_MLU } from '@/core';
import { applyStatus } from './damage';
import type { AttackRules, SimRules, StatusRules, UnitRules } from './rules';
import { BASE_TARGET, type Ctx, type Impact, type ProjectileRt, type UnitRt } from './state';

// ---------------------------------------------------------------------------------------------
// Heal tags (step 7, the heal pulse's pick list)

/** May healer `hr` pick ally `tr`? True for every ally of a healer without tags (today's rule). */
export function healPicks(hr: UnitRules, tr: UnitRules): boolean {
  return hr.healTags === 0 || (tr.tags & hr.healTags) !== 0;
}

// ---------------------------------------------------------------------------------------------
// The pulse status (step 7, the Time Stop pulse)

/**
 * A `timeStop` pulse with statuses (the Sky Hermit): every enemy in `foes` (the pulse's radius, air included, forts and
 * underground troops never, as the built pulse) gets each status from `src`, Legendaries at full; nobody is stunned.
 * Returns false (and does nothing) for a pulse without statuses, so the caller runs the built stun.
 */
export function pulseStatuses(ctx: Ctx, src: UnitRt, r: UnitRules, foes: () => readonly UnitRt[]): boolean {
  const list: readonly StatusRules[] = r.pulseStatuses;
  if (list.length === 0) return false;
  for (const e of foes()) for (const st of list) applyStatus(ctx, e, st, src.id);
  return true;
}

// ---------------------------------------------------------------------------------------------
// The volley row (step 8, a unit volley's aim points)

/**
 * The extra distance (mlu, world x) of shell `v` of a volley row: 0 for the first shell, for an attack without
 * `volleyStep` and for a shot at the base (it lands on the base whatever its x); else v × step away from the shooter
 * (its side's forward direction), kept on the lane. No RNG is drawn.
 */
export function volleyRowX(side: 0 | 1, a: AttackRules, v: number, targetId: number, aimX: number): number {
  if (a.volleyStep === 0 || v === 0 || targetId === BASE_TARGET) return 0;
  const x = aimX + (side === 0 ? 1 : -1) * v * a.volleyStep;
  const clamped = x < 0 ? 0 : x > LANE_MLU ? LANE_MLU : x;
  return clamped - aimX;
}

// ---------------------------------------------------------------------------------------------
// The splash stagger (step 10, a splash projectile's arrival)

/**
 * A shove shot fired by a splash attack (the Assault Gun's every third shell): its shove and knockback ride onto the
 * splash impact, so `impacts.ts` staggers the impact's primary only (spoils its windup, resets Focus; no push with
 * knockback 0). A shot without a shove is untouched: no live, drop-1 or drop-2 attack fires a splash shove. The
 * hook sits in the case `projectiles.ts` shares with `line` and `gateZone` shots; A18.17.18 names a splash shot, so
 * those are left alone here.
 */
export function splashStagger(imp: Impact, p: ProjectileRt): void {
  if (!p.shove || imp.area !== 'splash') return;
  imp.shove = true;
  imp.shoveKb = p.shoveKb;
}

// ---------------------------------------------------------------------------------------------
// Content flags

const PRIMED = new WeakMap<SimRules, boolean>();

/** Does any unit of this content have a primed cycle? (Cached per compiled rules; false on every content before drop 3.) */
export function anyPrimed(rules: SimRules): boolean {
  let v = PRIMED.get(rules);
  if (v === undefined) {
    v = rules.unitList.some((u) => u.primed && (u.dive !== null || u.emp !== null || u.timeStop !== null));
    PRIMED.set(rules, v);
  }
  return v;
}
