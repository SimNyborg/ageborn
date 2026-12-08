/**
 * Hardened (DESIGN A18.17.3): every hit the troop takes is `perHit` weaker (whole HP at L1, scaled by level
 * like damage), never below 1 HP and never past the −35% floor; it shares the Mail research's code path, so
 * with Mail too the larger cut applies.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, UnitDef } from '@/contracts';
import { makeImpact, unitDamage } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { levelBp, scaleCenti, type AttackRules } from '../rules';
import { arena } from './helpers';
import { rt, sigFixture } from './sigHelpers';

const hardened = (perHit: number) => (u: UnitDef): UnitDef => ({ ...u, speed: 0, abilities: [{ kind: 'hardened', perHit }] });
const HARD = sigFixture({ units: { tuskback: hardened(5) } });

/** One hit of `damage` whole HP from a ranged single-target pierce attack on `target`. */
function hit(sim: Sim, target: number, damage: number): number {
  const ctx = simCtx(sim);
  const a = ctx.rules.units.longbowman?.attacks[0] as AttackRules;
  const t = rt(sim, target);
  const imp = makeImpact(1, 9999, 'longbowman');
  imp.atk = a;
  imp.dmg = damage * 100;
  imp.srcRange = a.range;
  imp.dmgType = a.dmgType;
  imp.targetId = t.id;
  imp.srcX = t.x + 250000;
  return unitDamage(ctx, imp, t, true).dmg;
}

describe('Hardened (A18.17.3)', () => {
  it('every hit is 5 weaker at level 1', () => {
    const sim = arena({ content: HARD });
    const t = devSpawn(sim, 0, 'tuskback', { p: 300, level: 1 }).id;
    stepN(sim, 1);
    expect(rt(sim, t).mail).toBe(500);
    expect(hit(sim, t, 24)).toBe(1900);
    expect(hit(sim, t, 60)).toBe(5500);
  });

  it("scales with the troop's level like damage", () => {
    const sim = arena({ content: HARD });
    const t = devSpawn(sim, 0, 'tuskback', { p: 300, level: 3 }).id;
    stepN(sim, 1);
    expect(rt(sim, t).mail).toBe(scaleCenti(5, levelBp(simCtx(sim).econ, 3)));
    expect(rt(sim, t).mail).toBe(550);
  });

  it('never past the −35% floor: a small hit keeps 65%', () => {
    const sim = arena({ content: HARD });
    const t = devSpawn(sim, 0, 'tuskback', { p: 300, level: 1 }).id;
    stepN(sim, 1);
    expect(hit(sim, t, 8)).toBe(520);
    expect(hit(sim, t, 1)).toBe(100);
  });

  it('is off without the field: the same card takes the full hit', () => {
    const sim = arena();
    const t = devSpawn(sim, 0, 'tuskback', { p: 300, level: 1 }).id;
    stepN(sim, 1);
    expect(rt(sim, t).mail).toBe(0);
    expect(hit(sim, t, 24)).toBe(2400);
  });
});
