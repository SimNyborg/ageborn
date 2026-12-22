/**
 * Rampage (signatures drop 2, DESIGN A18.17.17; the Hydra's showpiece).
 *
 * - A troop with the ability counts the kills of its own blows (`UnitState.kills`, present only on such troops and
 *   hashed then; item 12's Veterans will share the count). A kill is the victim's last hit by the troop's attacks
 *   (`killerKind` `unit`): its burns too, never its death blast, powers or turrets.
 * - Each kill up to `maxStacks` adds a stack and emits `rampage { id, stacks }` (B3 step 14, at the death).
 * - Each stack adds `perKillBp` damage (inside the +35% cap, `unitDamageBonusBp`) and `targetsPerStack` targets to its
 *   area (the cleave's count; `extraTargets`), fixed when the swing lands or the shot leaves.
 */
import { emit } from '../events';
import type { UnitRules } from '../rules';
import type { Ctx, UnitRt } from '../state';
import { alive, findUnit } from '../units';

/** The troop's stacks now (0 without Rampage). */
export function rampageStacks(ctx: Ctx, u: UnitRt): number {
  const rr = (ctx.rules.unitList[u.ci] as UnitRules).rampage;
  if (!rr || u.kills === undefined) return 0;
  return u.kills < rr.maxStacks ? u.kills : rr.maxStacks;
}

/** The damage bonus of the troop's stacks, bp (inside the cap). */
export function rampageBp(ctx: Ctx, u: UnitRt): number {
  const rr = (ctx.rules.unitList[u.ci] as UnitRules).rampage;
  return rr ? rampageStacks(ctx, u) * rr.perKillBp : 0;
}

/** Targets the troop's stacks add to its area attacks (0 without Rampage). */
export function rampageTargets(ctx: Ctx, u: UnitRt): number {
  const rr = (ctx.rules.unitList[u.ci] as UnitRules).rampage;
  return rr ? rampageStacks(ctx, u) * rr.targetsPerStack : 0;
}

/**
 * A unit died with `killerId` as its last hit by a unit (B3 step 14): the killer counts it if it keeps a kill count
 * and is still alive; a new stack emits `rampage`.
 */
export function countKill(ctx: Ctx, killerId: number): void {
  const k = findUnit(ctx, killerId);
  if (!k || k.kills === undefined || !alive(k)) return;
  const before = rampageStacks(ctx, k);
  k.kills += 1;
  const after = rampageStacks(ctx, k);
  if (after > before) emit(ctx, { e: 'rampage', id: k.id, stacks: after });
}
