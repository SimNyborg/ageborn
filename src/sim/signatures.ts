/**
 * Signatures (DESIGN A18.17, queue items 51 and 52): the runtime rules shared by several systems.
 *
 * - The coverage rule (A18.17.4): which shots a shield stops. Cover, the Shield Wall and a kneeling Firing Line
 *   front use it through {@link shieldOver}; the testudo uses {@link coverable} with its roof.
 * - Momentum (A18.17.3): the run-up, its resets and the charge.
 *
 * Every rule here acts only on units whose card carries the field (A18.17.13), so content that predates
 * signatures never reaches it.
 */
import type { GlanceKind } from '@/contracts';
import { BP, MILLI } from '@/core';
import { emit } from './events';
import { isAheadOrLevel, pOf } from './geometry';
import type { UnitRules } from './rules';
import { DMG_BIT, FORM_LINE, FORM_WALL } from './sigRules';
import type { Ctx, Impact, UnitRt } from './state';

/** A shot is "ranged" for the coverage rule when its source attack reaches this far (A18.17.4: 100 lu), mlu. */
export const COVER_MIN_RANGE = 100 * MILLI;

/**
 * The coverage rule (A18.17.4) on an impact's shape: a ranged shot (compiled range ≥ 100 lu) of a unit, turret
 * or field tower attack, not `coverPass` and not Shatter, never a power, Last Stand, death blast or called
 * strike; a single, pierce or chain hit and not an arc. `roof` (the testudo) also stops arcs and splash up to
 * `maxSplash` (mlu). The damage type and the direction are the shield's own checks ({@link shieldOver}).
 */
export function coverable(imp: Impact, roof: boolean, maxSplash: number): boolean {
  if (imp.power || imp.area === 'blast') return false;
  const a = imp.atk;
  if (!a || a.coverPass || a.shatter || imp.srcRange < COVER_MIN_RANGE) return false;
  if (a.area === 'splash') {
    if (!roof || a.radius > maxSplash) return false;
  } else if (a.area !== 'single' && a.area !== 'pierce' && a.area !== 'chain') return false;
  return roof || !a.arc;
}

const NO_SHIELD: { bp: number; by: UnitRt | null } = { bp: 0, by: null };

/**
 * The best shield over `t` against this impact (A18.17.3-A18.17.5): among its side's troops holding a shield up
 * this tick (`ctx.coverers`, built by the formation pass), alive, whose damage types include the shot's, whose
 * reach covers `t` (its centre level with or at most the reach behind the shield's centre), and with the shot
 * coming from ahead of the shield, the largest share. O(k) in the side's covering troops.
 */
export function shieldOver(ctx: Ctx, imp: Impact, t: UnitRt): { bp: number; by: UnitRt | null } {
  const list = ctx.coverers[t.side];
  if (list.length === 0 || t.air || t.fort || !coverable(imp, false, 0)) return NO_SHIELD;
  const bit = DMG_BIT[imp.dmgType];
  const tp = pOf(t.x, t.side);
  let bp = 0;
  let by: UnitRt | null = null;
  for (let i = 0; i < list.length; i += 1) {
    const c = list[i] as UnitRt;
    if (c.hp <= 0 || c.coverBp <= bp || (c.coverStops & bit) === 0) continue;
    const cp = pOf(c.x, c.side);
    if (tp > cp || cp - tp > c.coverBehind) continue;
    if (!isAheadOrLevel(c.side, c.x, imp.srcX)) continue;
    bp = c.coverBp;
    by = c;
  }
  return by ? { bp, by } : NO_SHIELD;
}

/** The glance kind of a covering troop this tick (`glanced.kind`). */
export function glanceKind(c: UnitRt): GlanceKind {
  // A closed legionary's own shell (A18.17.6, `systems/testudo.ts`): a legionary never covers another troop.
  if (c.testudo !== undefined && c.testudo.phase === 'closed') return 'testudo';
  return c.form === FORM_WALL ? 'shieldWall' : c.form === FORM_LINE ? 'kneel' : 'cover';
}

// ---------------------------------------------------------------------------------------------
// Momentum (A18.17.3)

/** Is this Momentum unit charging (its run-up full)? False for every other unit. */
export function isCharging(ctx: Ctx, u: UnitRt): boolean {
  if (u.runUp === undefined) return false;
  const m = (ctx.rules.unitList[u.ci] as UnitRules).sig?.momentum;
  return m !== null && m !== undefined && u.runUp >= m.runUp;
}

/** Empties a Momentum unit's run-up; a charge in progress ends (`charged { on: false }`). */
export function emptyRunUp(ctx: Ctx, u: UnitRt): void {
  if (u.runUp === undefined) return;
  if (u.runUp > 0 && isCharging(ctx, u)) emit(ctx, { e: 'charged', id: u.id, on: false });
  u.runUp = 0;
  u.stall = 0;
}

/** The strongest slow on a unit now: a timed slow or snare, or a Dread aura's slow (A2.7, A2.9.6), bp. */
export function slowNowBp(u: UnitRt): number {
  let bp = u.auraSlowBp;
  for (const st of u.statuses) if ((st.kind === 'slow' || st.kind === 'snare') && st.magnitudeBp > bp) bp = st.magnitudeBp;
  return bp;
}

/**
 * The run-up after this tick's movement (B3 step 15; `moved` is the forward step in mlu): a stunned, slowed or
 * snared unit loses it at once; forward movement builds it up to the card's run-up (`charged { on: true }` when it
 * fills); `economy`'s stall ticks without forward movement empty it.
 */
export function runUpStep(ctx: Ctx, u: UnitRt, r: UnitRules, moved: number, stunned: boolean): void {
  const m = r.sig?.momentum;
  if (!m || u.runUp === undefined) return;
  if (stunned || slowNowBp(u) > 0) {
    emptyRunUp(ctx, u);
    return;
  }
  if (moved > 0) {
    const was = u.runUp >= m.runUp;
    const next = u.runUp + moved;
    u.runUp = next < m.runUp ? next : m.runUp;
    u.stall = 0;
    if (!was && u.runUp >= m.runUp) emit(ctx, { e: 'charged', id: u.id, on: true });
    return;
  }
  u.stall = (u.stall ?? 0) + 1;
  if (u.stall >= ctx.econ.momentumStall) emptyRunUp(ctx, u);
}

/** The charge pace (A18.17.3): a charging unit moves `chargeBp` faster, after the caps and slows. */
export function chargePace(ctx: Ctx, u: UnitRt, r: UnitRules, v: number): number {
  const m = r.sig?.momentum;
  if (!m || m.chargeBp === 0 || !isCharging(ctx, u)) return v;
  return Math.trunc((v * (BP + m.chargeBp)) / BP);
}

/** The charge hit's multiplier and knockback (mlu): the card's, plus first-hit research (Trample, A18.17.1). */
export function chargeBonus(u: UnitRt, r: UnitRules): { bp: number; kb: number } {
  const m = r.sig?.momentum;
  let bp = m ? m.multBp : BP;
  let kb = m ? m.kb : 0;
  if (u.fx) {
    bp += u.fx.firstHitBp;
    kb += u.fx.firstHitKb;
  }
  return { bp, kb };
}
