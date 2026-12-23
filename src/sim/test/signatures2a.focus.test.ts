/**
 * Focus (DESIGN A18.17.17; the Steam Driller): the n-th consecutive hit of a focus attack on one target deals
 * × (1 + 0.30 × (n − 1)), at most × 2.5; a new target, a stun, a knockback or stagger, a whiff or 2 s without a hit
 * resets it. The bonus rides the first-hit step (outside the +35% cap) and Brace does not cancel it.
 * `attackStarted.focus` carries the step.
 */
import { describe, expect, it } from 'vitest';
import type { AttackDef, SimEvent, UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { arena, ofKind, stun } from './helpers';
import { rt } from './sigHelpers';
import { FOCUS, pAhead, post, sig2aFixture } from './signatures2aHelpers';

/** A still drill: 100 damage every 1.0 s (a 0.1 s windup), no type mods, with Focus. */
const drillAttack = (a: AttackDef, o: Partial<AttackDef> = {}): AttackDef => ({
  ...a,
  damage: 100,
  intervalMs: 1000,
  windupPct: 10,
  mods: [],
  onHit: [],
  focus: FOCUS,
  ...o,
});
const drill =
  (o: Partial<AttackDef> = {}) =>
  (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 100000, abilities: [], attacks: u.attacks.map((a) => drillAttack(a, o)) });

const FOCUSED = sig2aFixture({ units: { bonker: drill(), training_dummy: post() } });
const steps = (ev: readonly SimEvent[], id: number) => ofKind(ev, 'attackStarted').filter((a) => a.id === id).map((a) => a.focus);
const dmgOn = (ev: readonly SimEvent[], src: number, target: number) =>
  ofKind(ev, 'hit').filter((h) => h.sourceId === src && h.targetId === target).map((h) => h.damage);

function duel(content = FOCUSED) {
  const sim = arena({ content });
  const src = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
  const dummy = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, src, 'training_dummy', 0) }).id;
  return { sim, src, dummy };
}

describe('Focus (A18.17.17)', () => {
  it('ramps +30% per consecutive hit on one target, up to ×2.5, and the step rides attackStarted', () => {
    const { sim, src, dummy } = duel();
    const ev = stepN(sim, 200);
    expect(steps(ev, src).slice(0, 9)).toEqual([1, 2, 3, 4, 5, 6, 6, 6, 6]);
    expect(dmgOn(ev, src, dummy).slice(0, 8)).toEqual([10000, 13000, 16000, 19000, 22000, 25000, 25000, 25000]);
  });

  it('a shooting focus attack carries its step on the shot', () => {
    const GUN = sig2aFixture({ units: { pebbler: drill(), training_dummy: post() } });
    const sim = arena({ content: GUN });
    const src = devSpawn(sim, 0, 'pebbler', { p: 300 }).id;
    const dummy = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, src, 'training_dummy', 150) }).id;
    const ev = stepN(sim, 200);
    expect(steps(ev, src).slice(0, 7)).toEqual([1, 2, 3, 4, 5, 6, 6]);
    expect(dmgOn(ev, src, dummy).slice(0, 7)).toEqual([10000, 13000, 16000, 19000, 22000, 25000, 25000]);
  });

  it('is outside the +35% damage cap: a full buff stacks on top', () => {
    const { sim, src, dummy } = duel();
    simCtx(sim);
    rt(sim, src).statuses.push({ kind: 'damageBuff', magnitudeBp: 3500, untilTick: 100000, amount: 0, frozen: false, sourceId: 0 });
    const ev = stepN(sim, 200);
    expect(dmgOn(ev, src, dummy).slice(0, 7)).toEqual([13500, 17550, 21600, 25650, 29700, 33750, 33750]);
  });

  it('Brace does not cancel it (a first-hit bonus would be)', () => {
    const BRACED = sig2aFixture({ units: { bonker: drill(), training_dummy: (u) => ({ ...post()(u), abilities: [{ kind: 'brace' }] }) } });
    const { sim, src, dummy } = duel(BRACED);
    const ev = stepN(sim, 200);
    expect(dmgOn(ev, src, dummy).slice(0, 6)).toEqual([10000, 13000, 16000, 19000, 22000, 25000]);
  });

  it('a new target starts again at 1', () => {
    // A 300 HP dummy dies to hits 1-3 (100 + 130 + 160 ≥ 300); the next one starts at 1.
    const sim = arena({ content: FOCUSED });
    const src = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const a = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, src, 'training_dummy', 0) }).id;
    const b = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, src, 'training_dummy', 4) }).id;
    rt(sim, a).hp = 30000;
    const ev = stepN(sim, 200);
    expect(dmgOn(ev, src, a)).toEqual([10000, 13000, 16000]);
    expect(dmgOn(ev, src, b).slice(0, 3)).toEqual([10000, 13000, 16000]);
    expect(steps(ev, src).slice(0, 6)).toEqual([1, 2, 3, 1, 2, 3]);
  });

  it('a stun resets it', () => {
    const { sim, src, dummy } = duel();
    const ev = stepN(sim, 50);
    expect(steps(ev, src)).toEqual([1, 2, 3]);
    stun(sim, src, 4);
    const ev2 = stepN(sim, 60);
    expect(steps(ev2, src).slice(0, 3)).toEqual([1, 2, 3]);
    expect(dmgOn(ev2, src, dummy)[0]).toBe(10000);
  });

  it('a knockback resets it, and so does a stagger that moves nobody', () => {
    for (const dp of [-4000, 0]) {
      const { sim, src } = duel();
      stepN(sim, 50);
      simCtx(sim).knocks.push({ id: src, dp, drag: false, spoil: true });
      const ev = stepN(sim, 60);
      expect(ofKind(ev, 'knockback').filter((k) => k.id === src)).toHaveLength(1);
      expect(steps(ev, src).slice(0, 2)).toEqual([1, 2]);
    }
  });

  it(`2 s without a hit resets it (resetMs); a longer reset keeps the run`, () => {
    // Every 4.0 s, the hit at 0.4 s: 3.6 s between a hit and the next swing.
    const SLOW = sig2aFixture({ units: { bonker: drill({ intervalMs: 4000 }), training_dummy: post() } });
    const LONG = sig2aFixture({ units: { bonker: drill({ intervalMs: 4000, focus: { ...FOCUS, resetMs: 5000 } }), training_dummy: post() } });
    const a = duel(SLOW);
    expect(steps(stepN(a.sim, 400), a.src)).toEqual([1, 1, 1, 1, 1]);
    const b = duel(LONG);
    expect(steps(stepN(b.sim, 400), b.src)).toEqual([1, 2, 3, 4, 5]);
  });

  it('the base is no focus target', () => {
    const sim = arena({ content: FOCUSED });
    // Next to the enemy gate.
    const src = devSpawn(sim, 0, 'bonker', { p: 1990 }).id;
    const ev = stepN(sim, 100);
    const started = ofKind(ev, 'attackStarted').filter((a) => a.id === src);
    expect(started.length).toBeGreaterThan(3);
    expect(started.every((a) => a.targetId === -1 && a.focus === undefined)).toBe(true);
  });

  it('the state exists (and is hashed) only on focus attacks', () => {
    const sim = arena({ content: FOCUSED });
    const f = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const plain = devSpawn(sim, 0, 'pebbler', { p: 200 }).id;
    expect(rt(sim, f).attacks[0]?.focusStep).toBe(0);
    expect(rt(sim, plain).attacks[0]?.focusStep).toBeUndefined();
    const ctx = simCtx(sim);
    const h = hashState(ctx.s);
    const st = rt(sim, f).attacks[0];
    if (st) st.focusStep = 3;
    expect(hashState(ctx.s)).not.toBe(h);
    // No focus in the event of an attack without it.
    const { sim: s2 } = duel(sig2aFixture({ units: { bonker: drill({ focus: undefined }), training_dummy: post() } }));
    expect(ofKind(stepN(s2, 60), 'attackStarted').every((a) => a.focus === undefined)).toBe(true);
  });
});
