/**
 * Momentum (DESIGN A18.17.3): a run-up charge replaces "first hit of each engagement" on the starter Heavies.
 * The run-up fills after 120 lu of free walking; the charge is +50% pace and a ×2 hit with knockback; a stop,
 * a slow, a stun, a knockback or any swing empties it; Brace ignores the bonus. Two linked charging troops are
 * a Wedge (A18.17.5).
 */
import { describe, expect, it } from 'vitest';
import type { SimEvent, UnitDef } from '@/contracts';
import { applyStatus } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { FORM_WEDGE } from '../sigRules';
import { arena, ofKind, stun } from './helpers';
import { LINKS, hold, rt, sigFixture } from './sigHelpers';

const momentum = (u: UnitDef): UnitDef => ({
  ...u,
  formation: 'charger',
  abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }],
});
const braced = (u: UnitDef): UnitDef => ({ ...u, abilities: [{ kind: 'brace' }] });

const MOM = sigFixture({ units: { tuskback: momentum, spear_hunter: braced }, links: LINKS });
/** The Tuskback's walking step, mlu per tick: trunc(trunc(55 × 1,000 / 20) × 1.25). */
const STEP = 3437;

const hitsBy = (ev: readonly SimEvent[], id: number) => ofKind(ev, 'hit').filter((h) => h.sourceId === id);

describe('Momentum: the run-up and the charge', () => {
  it('fills after 120 lu of free walking: `charged` on, +50% pace, public in the observation', () => {
    const sim = arena({ content: MOM });
    const t = devSpawn(sim, 0, 'tuskback', { p: 100 }).id;
    expect(rt(sim, t).runUp).toBe(0);
    const ev = stepN(sim, 34);
    expect(ofKind(ev, 'charged')).toHaveLength(0);
    expect(rt(sim, t).runUp).toBe(34 * STEP);
    const ev2 = stepN(sim, 1);
    expect(ofKind(ev2, 'charged')).toEqual([expect.objectContaining({ id: t, on: true })]);
    expect(rt(sim, t).runUp).toBe(120000);
    expect(sim.observe(0).units.find((u) => u.id === t)?.charging).toBe(true);
    stepN(sim, 1);
    expect(rt(sim, t).moved).toBe(Math.trunc((STEP * 15000) / 10000));
  });

  it('the charge swing hits ×2 and knocks back; the swing empties the run-up', () => {
    const sim = arena({ content: MOM });
    hold(sim, 1);
    const foe = devSpawn(sim, 1, 'tuskback', { p: 320 }).id;
    const t = devSpawn(sim, 0, 'tuskback', { p: 1400 }).id;
    const ev = stepN(sim, 200);
    const charged = ofKind(ev, 'charged').filter((c) => c.id === t);
    expect(charged.map((c) => c.on)).toEqual([true, false]);
    const starts = ofKind(ev, 'attackStarted').filter((a) => a.id === t);
    expect(starts[0]?.charge).toBe(true);
    expect(starts[1]?.charge).toBeUndefined();
    // the charge ends at the swing's start
    expect((charged[1] as SimEvent).tick).toBe((starts[0] as SimEvent).tick);
    const hits = hitsBy(ev, t);
    expect(hits.length).toBeGreaterThanOrEqual(2);
    expect((hits[0] as { damage: number }).damage).toBe(2 * (hits[1] as { damage: number }).damage);
    // a large target resists half: 15 lu
    const kb = ofKind(ev, 'knockback').find((k) => k.id === foe);
    expect(kb).toBeDefined();
    expect(Math.abs((kb as { toX: number }).toX - (kb as { fromX: number }).fromX)).toBe(15000);
  });

  it('a braced target ignores the charge bonus and the knockback', () => {
    const sim = arena({ content: MOM });
    hold(sim, 1);
    const foe = devSpawn(sim, 1, 'spear_hunter', { p: 320 }).id;
    const t = devSpawn(sim, 0, 'tuskback', { p: 1400 }).id;
    const ev = stepN(sim, 200);
    expect(ofKind(ev, 'attackStarted').find((a) => a.id === t)?.charge).toBe(true);
    const hits = hitsBy(ev, t);
    expect((hits[0] as { damage: number }).damage).toBe((hits[1] as { damage: number }).damage);
    expect(ofKind(ev, 'knockback').filter((k) => k.id === foe)).toHaveLength(0);
  });

  it('without a run-up it hits plainly: no engagement first hit any more', () => {
    const sim = arena({ content: MOM });
    hold(sim, 1);
    devSpawn(sim, 1, 'tuskback', { p: 320 });
    const t = devSpawn(sim, 0, 'tuskback', { p: 1640 }).id;
    const ev = stepN(sim, 80);
    expect(ofKind(ev, 'charged')).toHaveLength(0);
    const hits = hitsBy(ev, t);
    expect(ofKind(ev, 'attackStarted').find((a) => a.id === t)?.charge).toBeUndefined();
    expect((hits[0] as { damage: number }).damage).toBe((hits[1] as { damage: number }).damage);
  });
});

describe('Momentum: what empties the run-up', () => {
  /** A charging Tuskback 200 lu into an empty lane. */
  function charging() {
    const sim = arena({ content: MOM });
    const t = devSpawn(sim, 0, 'tuskback', { p: 100 }).id;
    stepN(sim, 40);
    expect(rt(sim, t).runUp).toBe(120000);
    return { sim, t };
  }

  it('standing still for 5 ticks (held at the flag)', () => {
    const sim = arena({ content: MOM });
    hold(sim, 0);
    const t = devSpawn(sim, 0, 'tuskback', { p: 150 }).id;
    const ev = stepN(sim, 120);
    const on = ofKind(ev, 'charged').filter((c) => c.id === t);
    expect(on.map((c) => c.on)).toEqual([true, false]);
    // it reached the flag (p 320) charging and lost the charge 5 ticks after it stopped
    expect(rt(sim, t).runUp).toBe(0);
  });

  it('a slow of any size', () => {
    const { sim, t } = charging();
    applyStatus(simCtx(sim), rt(sim, t), { kind: 'slow', magnitudeBp: 500, ticks: 20, amount: 0, frozen: false }, 0);
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'charged')).toEqual([expect.objectContaining({ id: t, on: false })]);
    expect(rt(sim, t).runUp).toBe(0);
  });

  it('a stun', () => {
    const { sim, t } = charging();
    stun(sim, t, 5);
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'charged')).toEqual([expect.objectContaining({ id: t, on: false })]);
  });

  it('a knockback', () => {
    const { sim, t } = charging();
    simCtx(sim).knocks.push({ id: t, dp: -20000, drag: false });
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'knockback')).toHaveLength(1);
    expect(ofKind(ev, 'charged')).toEqual([expect.objectContaining({ id: t, on: false })]);
    expect(rt(sim, t).runUp).toBeLessThan(120000);
  });
});

describe('Wedge (A18.17.5)', () => {
  it('two linked charging troops form a wedge; walking ones do not', () => {
    const sim = arena({ content: MOM });
    const a = devSpawn(sim, 0, 'tuskback', { p: 130 }).id;
    const b = devSpawn(sim, 0, 'tuskback', { p: 100 }).id;
    const early = stepN(sim, 10);
    expect(ofKind(early, 'formed')).toHaveLength(0);
    const ev = stepN(sim, 40);
    expect(rt(sim, a).form).toBe(FORM_WEDGE);
    expect(rt(sim, b).form).toBe(FORM_WEDGE);
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ kind: 'wedge', ids: [a, b] })]);
    expect(sim.observe(0).units.find((u) => u.id === a)?.formation).toBe('wedge');
  });
});
