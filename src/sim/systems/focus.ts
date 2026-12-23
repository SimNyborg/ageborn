/**
 * Focus (signatures drop 2, DESIGN A18.17.17; the Steam Driller).
 *
 * - The step of a focus attack is fixed when its swing starts (B3 step 8): 1 on a new target, else the last step + 1,
 *   so the n-th consecutive hit on one target deals × (1 + stepBp × (n − 1) / 10,000), at most × maxBp / 10,000.
 * - The run resets on a new target, a whiff, a stun or a stagger (`cancelWindups`), any knockback, pull or drag of the
 *   attacker (`applyKnock`), and when `resetMs` passed since its last landed hit before the next swing starts.
 * - The multiplier rides the first-hit step of the damage pipeline (`Impact.focusBp`, outside the +35% cap); Brace and
 *   the Square do not cancel it. The base is no focus target (the base takes no first-hit bonus either).
 * - The state (`focusId`, `focusStep`, `focusTick`) exists only on focus attacks and is hashed then.
 */
import { BP } from '@/core';
import type { AttackRules } from '../rules';
import type { AttackRt, Ctx } from '../state';
import { NEVER } from '../state';

/** The per-attack state at spawn: on a focus attack only. */
export function initFocus(st: AttackRt, a: AttackRules): void {
  if (!a.focus) return;
  st.focusId = 0;
  st.focusStep = 0;
  st.focusTick = NEVER;
}

/**
 * A focus attack's swing starts (B3 step 8) at `st.targetId`: its step (0 on the base or with no target, which also
 * ends the run).
 */
export function focusStart(ctx: Ctx, st: AttackRt, a: AttackRules): number {
  const f = a.focus;
  if (!f || st.focusStep === undefined) return 0;
  const id = st.targetId;
  if (id <= 0) {
    st.focusId = 0;
    st.focusStep = 0;
    return 0;
  }
  const keep = st.focusId === id && st.focusStep > 0 && ctx.tick - (st.focusTick ?? 0) <= f.resetTicks;
  // The step stops at the first one that reaches the cap (×maxBp), so the count stays small on a long run.
  const top = focusTopStep(a);
  const step = keep ? (st.focusStep < top ? st.focusStep + 1 : top) : 1;
  st.focusId = id;
  st.focusStep = step;
  return step;
}

/**
 * The swing lands (B3 step 8, at its impact tick): the multiplier of its step (bp), or undefined when the attack has
 * no focus or the step is gone (a whiff, or a target that changed under the swing: the run restarts there at 1).
 */
export function focusLand(ctx: Ctx, st: AttackRt, a: AttackRules, valid: boolean): number | undefined {
  const f = a.focus;
  if (!f || st.focusStep === undefined) return undefined;
  if (!valid || st.targetId <= 0) {
    st.focusStep = 0;
    return undefined;
  }
  if (st.focusId !== st.targetId || st.focusStep <= 0) {
    // A9b's retarget at the impact, or a run broken during the windup: this hit is the first on its target.
    st.focusId = st.targetId;
    st.focusStep = 1;
  }
  st.focusTick = ctx.tick;
  const mult = BP + f.stepBp * (st.focusStep - 1);
  return mult > f.maxBp ? f.maxBp : mult;
}

/** The first step whose multiplier reaches the cap (1 + ceil((maxBp − 1) / stepBp)). */
export function focusTopStep(a: AttackRules): number {
  const f = a.focus;
  if (!f) return 1;
  return 1 + Math.trunc((f.maxBp - BP + f.stepBp - 1) / f.stepBp);
}

/** A knockback, pull or drag moved the attacker (B3 step 13): every focus run of it ends. */
export function breakFocus(attacks: readonly AttackRt[]): void {
  for (const a of attacks) if (a.focusStep) a.focusStep = 0;
}
