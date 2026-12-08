/**
 * Shove (DESIGN A18.17.3): every third swing of a shove attack is a shove swing (`attackStarted.shove`); when it
 * lands its primary slides back (20 lu; large targets half, braced and air not at all), which cancels the
 * target's pending windup and empties a charger's run-up.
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

const SHOVE = sigFixture({
  units: {
    bonker: shover,
    training_dummy: post(),
    tuskback: post(),
    spear_hunter: post({ abilities: [{ kind: 'brace' }] }),
  },
});

/** A shoving Bonker against `target` (side 1) in contact, `ticks` long. */
function bout(target: string, ticks = 140): { ev: SimEvent[]; b: number; t: number } {
  const sim = arena({ content: SHOVE });
  const b = devSpawn(sim, 0, 'bonker', { p: 1000 }).id;
  const t = devSpawn(sim, 1, target, { p: 2000 - 1030 }).id;
  return { ev: stepN(sim, ticks), b, t };
}

describe('Shove (A18.17.3)', () => {
  it('every third swing is a shove swing, and its hit knocks a small target back 20 lu', () => {
    const { ev, b, t } = bout('training_dummy');
    const starts = ofKind(ev, 'attackStarted').filter((a) => a.id === b);
    expect(starts.length).toBeGreaterThanOrEqual(6);
    expect(starts.map((a) => a.shove === true)).toEqual(starts.map((_, i) => i % 3 === 2));
    const kbs = ofKind(ev, 'knockback').filter((k) => k.id === t);
    expect(kbs.length).toBe(starts.filter((a) => a.shove).length);
    for (const k of kbs) expect(Math.abs(k.toX - k.fromX)).toBe(20000);
  });

  it('a large target slides half as far; a braced one not at all', () => {
    const large = bout('tuskback');
    const kl = ofKind(large.ev, 'knockback').filter((k) => k.id === large.t);
    expect(kl.length).toBeGreaterThan(0);
    for (const k of kl) expect(Math.abs(k.toX - k.fromX)).toBe(10000);
    const braced = bout('spear_hunter');
    expect(ofKind(braced.ev, 'attackStarted').filter((a) => a.id === braced.b && a.shove)).not.toHaveLength(0);
    expect(ofKind(braced.ev, 'knockback').filter((k) => k.id === braced.t)).toHaveLength(0);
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
    }
    expect(rt(sim, b).hp).toBeGreaterThan(0);
    expect(spoiled).toBeGreaterThan(0);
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
