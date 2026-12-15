/**
 * Aimed Shot (DESIGN A18.17.3) is data: `windupPct` 70 (the aim) and the view flag `AttackDef.aim`. The built windup
 * cancel spoils it: a stun or a knockback (a Shove) during the aim loses the shot, and the cooldown runs.
 */
import { describe, expect, it } from 'vitest';
import type { UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { arena, ofKind, stun } from './helpers';
import { rt, sigFixture } from './sigHelpers';

/** The Belly Bowman's numbers on the Longbowman: a 2.8 s interval with a 70% aim (39 ticks), 93 damage. */
const aimed = (u: UnitDef): UnitDef => ({
  ...u,
  hp: 5000,
  speed: 0,
  attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, damage: 93, intervalMs: 2800, windupPct: 70, aim: true } : a)),
});
const sturdy = (u: UnitDef): UnitDef => ({ ...u, hp: 100000, speed: 0 });
const shover = (u: UnitDef): UnitDef => ({ ...u, hp: 5000, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 1, knockback: 20 } } : a)) });

const AIM = sigFixture({ units: { longbowman: aimed, training_dummy: sturdy, bonker: shover } });
const AIM_PLAIN = sigFixture({ units: { longbowman: aimed, training_dummy: sturdy, bonker: (u) => ({ ...u, hp: 5000 }) } });

describe('Aimed Shot (A18.17.3)', () => {
  it('the aim is 70% of the interval and carries the view flag; the shot leaves when it ends', () => {
    const sim = arena({ content: AIM });
    const bow = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: 2000 - 500 });
    const ev = stepN(sim, 140);
    const starts = ofKind(ev, 'attackStarted').filter((a) => a.id === bow);
    const shots = ofKind(ev, 'projectileFired').filter((p) => p.from === bow);
    expect(starts.length).toBeGreaterThanOrEqual(2);
    // the second aim has no de-phase wait: round(56 × 70%) = 39 ticks
    expect(starts[1]?.windupTicks).toBe(39);
    expect((starts[1]?.tick ?? 0) - (starts[0]?.tick ?? 0)).toBeGreaterThanOrEqual(56);
    for (const s of starts.slice(0, 2)) expect(shots.some((p) => p.tick === s.tick + s.windupTicks)).toBe(true);
    expect(simAim(sim)).toBe(true);
  });

  it('a stun during the aim spoils the shot; the cooldown runs', () => {
    const sim = arena({ content: AIM });
    const bow = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: 2000 - 500 });
    // the first aim
    let start = -1;
    let windup = 0;
    for (let i = 0; i < 20 && start < 0; i += 1) {
      const a = ofKind(sim.step([]), 'attackStarted').find((x) => x.id === bow);
      if (a) {
        start = a.tick;
        windup = a.windupTicks;
      }
    }
    expect(start).toBeGreaterThan(0);
    stepN(sim, 10);
    stun(sim, bow, 5);
    expect(rt(sim, bow).attacks[0]?.impactTick).toBe(0);
    const ev = stepN(sim, 60);
    // no shot at the end of the spoiled aim; the next aim starts one interval after the spoiled one
    expect(ofKind(ev, 'projectileFired').filter((p) => p.from === bow && p.tick === start + windup)).toHaveLength(0);
    const next = ofKind(ev, 'attackStarted').find((a) => a.id === bow);
    expect(next?.tick).toBe(rt(sim, bow).attacks[0]?.lastAttackTick);
    expect((next?.tick ?? 0) - start).toBeGreaterThanOrEqual(56);
  });

  it('a Shove that lands during the aim spoils it, again and again; without the shove the shots fly', () => {
    const fight = (content: typeof AIM): { tries: number; shots: number } => {
      const sim = arena({ content });
      // the bowman at p 300 (x 300) and a bonker of side 1 already in contact with it
      const bow = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
      devSpawn(sim, 1, 'bonker', { p: 2000 - 320 });
      const ev = stepN(sim, 200);
      return {
        tries: ofKind(ev, 'attackStarted').filter((a) => a.id === bow).length,
        shots: ofKind(ev, 'projectileFired').filter((p) => p.from === bow).length,
      };
    };
    const shoved = fight(AIM);
    expect(shoved.tries).toBeGreaterThanOrEqual(3);
    expect(shoved.shots).toBe(0);
    const plain = fight(AIM_PLAIN);
    expect(plain.shots).toBeGreaterThanOrEqual(3);
  });
});

/** The compiled attack keeps the view flag (the sim never reads it). */
function simAim(sim: ReturnType<typeof arena>): boolean {
  return simCtx(sim).rules.units.longbowman?.attacks[0]?.aim === true;
}
