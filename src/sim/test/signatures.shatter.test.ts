/**
 * Shatter (DESIGN A18.17.3): each hit of a Shatter attack strips the target's temporary shield and its Barrier
 * (innate shield) pool before the damage, and ignores Cover, the Shield Wall, Hardened and Mail; the card
 * resist kind and guard auras still apply.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, UnitDef } from '@/contracts';
import { applyStatus, makeImpact } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import type { AttackRules } from '../rules';
import { resolveImpact } from '../systems/impacts';
import { arena, ofKind } from './helpers';
import { rt, sigFixture } from './sigHelpers';

const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
const barrier = (u: UnitDef): UnitDef => ({ ...u, speed: 0, abilities: [{ kind: 'innateShield', amount: 50, regenPerSec: 10, delayMs: 3000 }] });
const hardened = (u: UnitDef): UnitDef => ({ ...u, speed: 0, abilities: [{ kind: 'hardened', perHit: 5 }] });
const cover = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  formation: 'cover',
  abilities: [...u.abilities, { kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }],
});

const SHAT = sigFixture({ units: { tuskback: barrier, sabertooth: hardened, bonker: cover, footman: still, training_dummy: still } });

/** Resolves one 24-damage Longbowman arrow on `target` now (B3 step 13 path); `shatter` sets the flag. */
function arrow(sim: Sim, target: number, shatter: boolean): void {
  const ctx = simCtx(sim);
  const a0 = ctx.rules.units.longbowman?.attacks[0] as AttackRules;
  const t = rt(sim, target);
  const imp = makeImpact(1, 9999, 'longbowman');
  imp.atk = { ...a0, shatter };
  imp.dmg = 2400;
  imp.srcRange = a0.range;
  imp.dmgType = a0.dmgType;
  imp.area = 'single';
  imp.targetId = t.id;
  imp.srcX = t.x + 250000;
  resolveImpact(ctx, imp);
}

const lastHit = (sim: Sim, id: number) => ofKind(simCtx(sim).ev, 'hit').filter((h) => h.targetId === id).at(-1);

describe('Shatter (A18.17.3)', () => {
  it('strips the Barrier pool and a temporary shield before the damage', () => {
    const sim = arena({ content: SHAT });
    const t = devSpawn(sim, 0, 'tuskback', { p: 300, level: 1 }).id;
    stepN(sim, 1);
    applyStatus(simCtx(sim), rt(sim, t), { kind: 'shield', magnitudeBp: 0, ticks: 100, amount: 3000, frozen: false }, 0, 3000);
    expect(rt(sim, t).shield).toBe(3000);
    expect(rt(sim, t).innateShield).toBe(5000);
    const hp = rt(sim, t).hp;
    arrow(sim, t, true);
    expect(rt(sim, t).shield).toBe(0);
    expect(rt(sim, t).innateShield).toBe(0);
    expect(rt(sim, t).hp).toBe(hp - 2400);
    expect(lastHit(sim, t)?.shieldAbsorbed).toBe(0);
  });

  it('without the flag the shields absorb first (as today)', () => {
    const sim = arena({ content: SHAT });
    const t = devSpawn(sim, 0, 'tuskback', { p: 300, level: 1 }).id;
    stepN(sim, 1);
    const hp = rt(sim, t).hp;
    arrow(sim, t, false);
    expect(rt(sim, t).innateShield).toBe(2600);
    expect(rt(sim, t).hp).toBe(hp);
  });

  it('ignores Cover and Hardened', () => {
    const sim = arena({ content: SHAT });
    const s = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const h = devSpawn(sim, 0, 'sabertooth', { p: 900, level: 1 }).id;
    stepN(sim, 1);
    arrow(sim, s, true);
    expect(lastHit(sim, s)?.damage).toBe(2400);
    expect(ofKind(simCtx(sim).ev, 'glanced')).toHaveLength(0);
    arrow(sim, h, true);
    expect(lastHit(sim, h)?.damage).toBe(2400);
    // and the same arrows without Shatter are reduced
    arrow(sim, s, false);
    expect(lastHit(sim, s)?.damage).toBe(1800);
    arrow(sim, h, false);
    expect(lastHit(sim, h)?.damage).toBe(1900);
  });

  it("keeps a card's resist: the Footman's 25% from range ≥ 100 still applies", () => {
    const sim = arena({ content: SHAT });
    const f = devSpawn(sim, 0, 'footman', { p: 300 }).id;
    stepN(sim, 1);
    arrow(sim, f, true);
    expect(lastHit(sim, f)?.damage).toBe(1800);
  });
});
