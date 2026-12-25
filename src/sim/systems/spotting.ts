/**
 * Spotting (signatures drop 2, DESIGN A18.17.17; the Flare Spotter's flares and every Sunder mark).
 *
 * With `economy.spotting`, a troop whose first attack has a minimum range (Long range and siege range) may target and
 * fire that attack at an enemy carrying one of the `marks` statuses up to `extra` beyond its range: the extra reach
 * joins the candidate scan, the stickiness check (with the leash), the in-range check that stops the troop and the
 * check at the impact (`targeting.ts`). The minimum range still holds, and the reach ends with the mark. A shot fired
 * beyond the troop's own range carries `projectileFired.spotted`. Without the economy field nothing changes.
 */
import { rangeBonus } from '../damage';
import { edgeDist } from '../geometry';
import type { AttackRules, UnitRules } from '../rules';
import type { Ctx, UnitRt } from '../state';
import { unitRules } from '../units';

/** The reach a spotter's attack may add (mlu), before the target's mark is checked: 0 when it cannot spot. */
export function spotReach(ctx: Ctx, r: UnitRules, a: AttackRules): number {
  const s = ctx.econ.spotting;
  if (!s || a.minRange <= 0 || r.attacks[0] !== a) return 0;
  return s.extra;
}

/** Does the enemy carry one of the spotting marks? */
export function isSpotted(ctx: Ctx, e: UnitRt): boolean {
  const s = ctx.econ.spotting;
  if (!s || e.statuses.length === 0) return false;
  for (const st of e.statuses) if (s.marks.includes(st.kind)) return true;
  return false;
}

/** The extra reach of attack `a` of a troop with rules `r` against enemy `e` (mlu): 0 unless it spots a mark. */
export function spotExtra(ctx: Ctx, r: UnitRules, a: AttackRules, e: UnitRt): number {
  const reach = spotReach(ctx, r, a);
  return reach > 0 && isSpotted(ctx, e) ? reach : 0;
}

/**
 * The target class a spotter's attack gives enemy `e` (F2, PLAN-2 8.1 item 9): a mark draws the guns' fire, so a
 * marked enemy ranks ahead of every unmarked one of the same priority class (`cls × 2`, plus 1 when unmarked). An
 * attack that cannot spot keeps `cls` as it is, so nothing changes without `economy.spotting`.
 */
export function spotClass(ctx: Ctx, r: UnitRules, a: AttackRules, e: UnitRt, cls: number): number {
  if (spotReach(ctx, r, a) === 0) return cls;
  return cls * 2 + (isSpotted(ctx, e) ? 0 : 1);
}

/** Is a shot of troop `u` at `t` a spotted one: a marked enemy beyond its own range (`projectileFired.spotted`)? */
export function spottedShot(ctx: Ctx, u: UnitRt, r: UnitRules, a: AttackRules, t: UnitRt): boolean {
  if (spotExtra(ctx, r, a, t) === 0) return false;
  return edgeDist(u.x, r.half, t.x, unitRules(ctx, t).half) > a.range + rangeBonus(ctx, u, a.melee);
}
