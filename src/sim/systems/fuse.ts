/**
 * Signatures drop 3, SIM-A3 (DESIGN A18.17.18 Fuse): a landed swing of a Fuse attack deals `nowBp` of its hit at once
 * and sticks a charge to its primary (a troop or a fort; against the base the whole hit lands, `resolveImpact`'s base
 * branch runs before the hook). The charge is a delayed impact (`delayedImpact.ts`): it rides its carrier and blows
 * `delayTicks` later for the swing's hit × `blastBp`, with the planter's level, damage buff and research fixed now.
 * Charges never merge: every swing sticks its own.
 */
import { BP } from '@/core';
import { emit } from '../events';
import type { AttackRules, FuseRules } from '../rules';
import { addDelayed, type DelayedRt } from '../sig3aRules';
import type { Ctx, Impact, UnitRt } from '../state';

/**
 * Step 13: the swing `imp` resolves on its living, hittable primary `t`. Scales the swing to its now share (the rest of
 * the pipeline runs as usual after this) and makes the charge, which it returns.
 */
export function stickFuse(ctx: Ctx, imp: Impact, a: AttackRules, f: FuseRules, t: UnitRt): DelayedRt | null {
  const r = ctx.rules.units[imp.sourceCard];
  if (r === undefined) return null;
  const ai = r.attacks.indexOf(a);
  const hit = imp.dmg;
  imp.dmg = Math.trunc((hit * f.nowBp) / BP);
  const blastTick = ctx.tick + f.delayTicks;
  const rec = addDelayed(ctx, {
    kind: 'fuse',
    shape: 'fuse',
    side: imp.side,
    src: imp.sourceId,
    card: imp.sourceCard,
    check: f.needsPlanter,
    caught: false,
    carrier: t.id,
    on: true,
    x: t.x,
    tick: blastTick,
    dmg: Math.trunc((hit * f.blastBp) / BP),
    buff: imp.dmgBuffBp,
    radius: f.radius,
    cap: ctx.econ.areaMaxTargets,
    ri: r.idx,
    ai,
    vsTags: imp.vsTags,
    vsBp: imp.vsBp,
    cls: imp.srcCls,
  });
  emit(ctx, { e: 'fuse', id: t.id, by: imp.sourceId, phase: 'stuck', x: t.x, blastTick });
  return rec;
}
