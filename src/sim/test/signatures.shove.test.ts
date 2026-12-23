/**
 * Shove (DESIGN A18.17.3): every third swing of a shove attack is a shove swing (`attackStarted.shove`); when it
 * lands its primary slides back (20 lu; large targets half, braced and air not at all), never out of the shover's
 * reach (the lead's decision of 2026-12-21), and its pending windup is spoiled, a braced or flying target's too (the
 * lead's decision of 2026-12-15); a push empties a charger's run-up.
 */
import { describe, expect, it } from 'vitest';
import type { SimEvent, UnitDef } from '@/contracts';
import { devSpawn, stepN } from '../debug';
import { arena, ofKind } from './helpers';
import { rt, sigFixture } from './sigHelpers';

const shover = (u: UnitDef): UnitDef => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, shove: { every: 3, knockback: 20 } })) });
/** A sturdy target that stands still and does not fight back. */
const post = (extra: Partial<UnitDef> = {}) => (u: UnitDef): UnitDef => ({
  ...u,
  hp: 5000,
  speed: 0,
  attacks: u.attacks.map((a) => ({ ...a, damage: 0 })),
  abilities: [],
  ...extra,
});

const TARGETS = { training_dummy: post(), tuskback: post(), spear_hunter: post({ abilities: [{ kind: 'brace' }] }) };
/** The Bonker (reach 16 lu) shoves. */
const SHOVE = sigFixture({ units: { bonker: shover, ...TARGETS } });
/** A Bonker with a 60 lu reach: room for whole pushes. */
const LONG = sigFixture({ units: { bonker: (u) => shover({ ...u, attacks: u.attacks.map((a) => ({ ...a, range: 60 })) }), ...TARGETS } });

/** A shoving Bonker against `target` (side 1) in contact, `ticks` long. */
function bout(target: string, ticks = 140, content = LONG): { ev: SimEvent[]; b: number; t: number; bx: number[] } {
  const sim = arena({ content });
  const b = devSpawn(sim, 0, 'bonker', { p: 1000 }).id;
  const t = devSpawn(sim, 1, target, { p: 2000 - 1030 }).id;
  const bx: number[] = [];
  const ev: SimEvent[] = [];
  for (let i = 0; i < ticks; i += 1) {
    ev.push(...stepN(sim, 1));
    bx.push(sim.state.units.find((u) => u.id === b)?.x ?? -1);
  }
  return { ev, b, t, bx };
}

describe('Shove (A18.17.3)', () => {
  it('every third swing is a shove swing, and with room in its reach its hit knocks a small target back 20 lu', () => {
    const { ev, b, t } = bout('training_dummy');
    const starts = ofKind(ev, 'attackStarted').filter((a) => a.id === b);
    expect(starts.length).toBeGreaterThanOrEqual(6);
    expect(starts.map((a) => a.shove === true)).toEqual(starts.map((_, i) => i % 3 === 2));
    const kbs = ofKind(ev, 'knockback').filter((k) => k.id === t);
    expect(kbs.length).toBe(starts.filter((a) => a.shove).length);
    for (const k of kbs) expect(Math.abs(k.toX - k.fromX)).toBe(20000);
  });

  it('never pushes the target out of its reach: the push stops at the edge, then shoves only stagger', () => {
    const { ev, b, t, bx } = bout('training_dummy', 140, SHOVE);
    const kbs = ofKind(ev, 'knockback').filter((k) => k.id === t);
    expect(kbs.length).toBe(ofKind(ev, 'attackStarted').filter((a) => a.id === b && a.shove).length);
    expect(kbs.length).toBeGreaterThanOrEqual(2);
    const first = kbs[0] as SimEvent & { e: 'knockback' };
    expect(Math.abs(first.toX - first.fromX)).toBeGreaterThan(0);
    expect(Math.abs(first.toX - first.fromX)).toBeLessThan(16000);
    // At the edge of the Bonker's 16 lu reach: later shoves only stagger, and the Bonker never walks after the target.
    for (const k of kbs.slice(1)) expect(k.toX).toBe(k.fromX);
    expect(new Set(bx).size).toBe(1);
    expect(ofKind(ev, 'hit').filter((h) => h.sourceId === b).length).toBeGreaterThanOrEqual(6);
  });

  it('a large target slides half as far; a braced one not at all, though each shove still staggers it', () => {
    const large = bout('tuskback');
    const kl = ofKind(large.ev, 'knockback').filter((k) => k.id === large.t);
    expect(kl.length).toBeGreaterThan(0);
    for (const k of kl) expect(Math.abs(k.toX - k.fromX)).toBe(10000);
    const braced = bout('spear_hunter');
    const shoves = ofKind(braced.ev, 'attackStarted').filter((a) => a.id === braced.b && a.shove);
    expect(shoves).not.toHaveLength(0);
    // A zero-length knockback per landed shove: no push, but the spoil (the view breaks an aim on it).
    const kb = ofKind(braced.ev, 'knockback').filter((k) => k.id === braced.t);
    expect(kb.length).toBeGreaterThan(0);
    expect(kb.length).toBeLessThanOrEqual(shoves.length);
    for (const k of kb) expect(k.toX).toBe(k.fromX);
  });

  it("spoils a braced aimer's shot (the Hoplite against the Belly Bowman, A18.17.7)", () => {
    // The Belly Bowman's drop-1 numbers on a braced Spear Hunter: an aimed swing of 70% of 2.8 s.
    const bowman = (u: UnitDef): UnitDef => ({
      ...u,
      speed: 0,
      hp: 5000,
      abilities: [{ kind: 'brace' }],
      attacks: u.attacks.map((a) => ({ ...a, intervalMs: 2800, windupPct: 70, aim: true })),
    });
    const content = sigFixture({ units: { bonker: (u) => ({ ...shover(u), hp: 5000 }), spear_hunter: bowman } });
    const sim = arena({ content });
    devSpawn(sim, 0, 'bonker', { p: 1000 });
    const t = devSpawn(sim, 1, 'spear_hunter', { p: 2000 - 1030 }).id;
    const x0 = rt(sim, t).x;
    let spoiled = 0;
    for (let i = 0; i < 300; i += 1) {
      const pending = rt(sim, t).attacks[0]?.impactTick ?? 0;
      const ev = sim.step([]);
      const staggered = ev.some((e) => e.e === 'knockback' && e.id === t);
      if (staggered && pending > sim.state.tick) {
        expect(rt(sim, t).attacks[0]?.impactTick).toBe(0);
        spoiled += 1;
      }
    }
    expect(spoiled).toBeGreaterThan(0);
    // never pushed
    expect(rt(sim, t).x).toBe(x0);
  });

  it("cancels the target's pending windup", () => {
    // The target fights back with a long aimed swing (70% of 2.5 s, a cycle the shoves drift across), so some shoves land inside its windups: spoiled.
    const aimed = (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 5000, attacks: u.attacks.map((a) => ({ ...a, intervalMs: 2500, windupPct: 70 })) });
    const content = sigFixture({ units: { bonker: (u) => ({ ...shover(u), hp: 5000 }), tuskback: aimed } });
    const sim = arena({ content });
    const b = devSpawn(sim, 0, 'bonker', { p: 1000 }).id;
    const t = devSpawn(sim, 1, 'tuskback', { p: 2000 - 1030 }).id;
    let spoiled = 0;
    for (let i = 0; i < 200; i += 1) {
      const pending = rt(sim, t).attacks[0]?.impactTick ?? 0;
      const ev = sim.step([]);
      const pushed = ev.some((e) => e.e === 'knockback' && e.id === t);
      if (pushed && pending > sim.state.tick) {
        expect(rt(sim, t).attacks[0]?.impactTick).toBe(0);
        spoiled += 1;
      }
      // F1: the knock says when it spoiled a swing, and only then.
      for (const e of ev) if (e.e === 'knockback' && e.id === t) expect(e.spoiled === true).toBe(pending > sim.state.tick);
    }
    expect(rt(sim, b).hp).toBeGreaterThan(0);
    expect(spoiled).toBeGreaterThan(0);
  });

  it('a shove with knockback 0 only staggers: each landed shove spoils, nobody moves (drop 1)', () => {
    const aimed = (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 5000, attacks: u.attacks.map((a) => ({ ...a, intervalMs: 2500, windupPct: 70 })) });
    const stagger = (u: UnitDef): UnitDef => ({ ...u, hp: 5000, attacks: u.attacks.map((a) => ({ ...a, shove: { every: 3, knockback: 0 } })) });
    const sim = arena({ content: sigFixture({ units: { bonker: stagger, tuskback: aimed } }) });
    const b = devSpawn(sim, 0, 'bonker', { p: 1000 }).id;
    const t = devSpawn(sim, 1, 'tuskback', { p: 2000 - 1030 }).id;
    const ev: SimEvent[] = [];
    let spoiled = 0;
    for (let i = 0; i < 300; i += 1) {
      const pending = rt(sim, t).attacks[0]?.impactTick ?? 0;
      const step = sim.step([]);
      ev.push(...step);
      if (step.some((e) => e.e === 'knockback' && e.id === t) && pending > sim.state.tick) {
        expect(rt(sim, t).attacks[0]?.impactTick).toBe(0);
        spoiled += 1;
      }
    }
    const shoves = ofKind(ev, 'attackStarted').filter((a) => a.id === b && a.shove);
    const kbs = ofKind(ev, 'knockback').filter((k) => k.id === t);
    expect(shoves.length).toBeGreaterThanOrEqual(3);
    expect(kbs.length).toBe(shoves.length);
    for (const k of kbs) expect(k.toX).toBe(k.fromX);
    expect(spoiled).toBeGreaterThan(0);
    // F1: `spoiled` marks exactly the staggers that cost the target a swing; the others are plain staggers.
    expect(kbs.filter((k) => k.spoiled === true)).toHaveLength(spoiled);
    expect(kbs.length).toBeGreaterThan(spoiled);
  });

  it('is off without the field: no shove swings, no knockbacks', () => {
    const plain = sigFixture({ units: { training_dummy: post() } });
    const sim = arena({ content: plain });
    const b = devSpawn(sim, 0, 'bonker', { p: 1000 }).id;
    const t = devSpawn(sim, 1, 'training_dummy', { p: 2000 - 1030 }).id;
    const ev = stepN(sim, 140);
    expect(ofKind(ev, 'attackStarted').filter((a) => a.id === b && a.shove)).toHaveLength(0);
    expect(ofKind(ev, 'knockback').filter((k) => k.id === t)).toHaveLength(0);
    expect(rt(sim, b).attacks[0]?.swings).toBeUndefined();
  });
});
