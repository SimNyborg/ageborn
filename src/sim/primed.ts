/**
 * Primed (signatures drop 3, DESIGN A18.17.18; PLAN-3 6.3 item 6): one helper says whether a primed card's cycle is
 * ready, from the timers the cycle already keeps, so the view's glint (the `primed` event) and the bots' flag
 * (`Observation.units[].primed`) cannot disagree.
 *
 * - **Ready** (`primedReady`): the card's signature cycle, the first of its `dive`, `emp` or `timeStop`: its next-use
 *   tick has come (`diveReadyTick` for a diver, else the ability's timer slot), and for a diver its side's dive lockout
 *   is over too (`SideState.diveLockTick`, the tick the lockout ends). Timers only: a stunned card whose cycle is ready
 *   is still primed (it fires once the stun ends).
 * - **The event** (`primedStep`, the end of B3 step 7, after every cycle has fired): for each living primed card, in id
 *   order, `primed { id, on }` when its readiness differs from what the last pass said: `on: true` on the tick a card
 *   is first seen ready (at spawn: every cycle is ready at spawn) and whenever a cycle comes back, `on: false` on the
 *   tick it is spent. A card that dies leaves the list without an event (its death says it).
 * - **The observation** (`primedView`) reads the same list, so it says exactly what the last event said.
 * The list (`ctx.primedOn`) is presentation state: it is rebuilt from the timers every tick, never read by a rule and
 * never hashed (events are not hashed). On content without a primed card the step does nothing (`anyPrimed`).
 */
import { emit } from './events';
import type { UnitRules } from './rules';
import { anyPrimed } from './sig3bRules';
import type { Ctx, UnitRt } from './state';
import { coverOff } from './systems/hardlight';
import { alive, unitRules } from './units';

/** Is this primed card's cycle ready on this tick? (False for a card without a primed cycle.) */
export function primedReady(ctx: Ctx, u: UnitRt, r: UnitRules): boolean {
  if (!r.primed) return false;
  if (r.dive) {
    const next = u.diveReadyTick ?? u.timers[r.dive.slot] ?? 0;
    if (ctx.tick < next) return false;
    const lock = ctx.s.sides[u.side].diveLockTick;
    return lock === undefined || ctx.tick >= lock;
  }
  if (r.emp) return ctx.tick >= (u.timers[r.emp.slot] ?? 0);
  if (r.timeStop) return ctx.tick >= (u.timers[r.timeStop.slot] ?? 0);
  return false;
}

/** The end of B3 step 7: `primed` for every primed card whose readiness flipped since the last pass. */
export function primedStep(ctx: Ctx): void {
  if (!anyPrimed(ctx.rules)) return;
  const prev = ctx.primedOn;
  let next: Set<number> | undefined;
  for (const u of ctx.s.units) {
    if (!alive(u)) continue;
    const r = unitRules(ctx, u);
    if (!r.primed) continue;
    const ready = primedReady(ctx, u, r);
    if (ready) (next ??= new Set<number>()).add(u.id);
    if (ready !== (prev?.has(u.id) === true)) emit(ctx, { e: 'primed', id: u.id, on: ready });
  }
  if (next !== undefined || prev !== undefined) ctx.primedOn = next;
}

/** `Observation.units[].primed`: what the last `primed` event said for this unit. */
export function primedView(ctx: Ctx, u: UnitRt): boolean {
  return ctx.primedOn !== undefined && ctx.primedOn.has(u.id);
}

/** Signatures drop 3, track B: the observation's `coverOff` and `primed` for one unit (absent when not set). */
export function sig3bView(ctx: Ctx, u: UnitRt): { coverOff?: true; primed?: true } {
  const off = coverOff(ctx, u);
  const primed = primedView(ctx, u);
  if (!off && !primed) return NONE;
  return off && primed ? { coverOff: true, primed: true } : off ? { coverOff: true } : { primed: true };
}

const NONE: { coverOff?: true; primed?: true } = Object.freeze({});
