/**
 * Burn (DESIGN A18.17.17; the Lindworm's breath): a hit with a `burn` on-hit status sets its target burning for 3 s at
 * 15% of the hit per second, ticking on the 0.5 s heal and regen grid as `hit { burn: true }` credited to the source
 * (kills and bounty); reapplying keeps the larger amount and the later expiry; a burning troop gets
 * `economy.burn.healBp` (5,000) of its heals and regen; shields absorb the ticks, Hardened shaves each to its floor.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent, UnitDef } from '@/contracts';
import { BP } from '@/core';
import { applyStatus, healUnit, makeImpact } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import type { StatusRules } from '../rules';
import { applyBurn } from '../systems/burn';
import { arena, fixture, ofKind } from './helpers';
import { rt } from './sigHelpers';
import { BURN_ECON, BURN_ON_HIT, SPOTTING_ECON, pAhead, post, sig2aFixture } from './signatures2aHelpers';

/** A still Bonker that swings once (100 damage, no type mods) with a burn on hit, then waits 20 s. */
const burner = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  hp: 100000,
  attacks: u.attacks.map((a) => ({ ...a, damage: 100, intervalMs: 20000, windupPct: 1, mods: [], onHit: [BURN_ON_HIT] })),
});
const BURN = sig2aFixture({ units: { bonker: burner, training_dummy: post() }, burn: BURN_ECON });
const BURN_NO_HEAL_RULE = sig2aFixture({ units: { bonker: burner, training_dummy: post() } });

const burnHits = (ev: readonly SimEvent[], target: number) => ofKind(ev, 'hit').filter((h) => h.targetId === target && h.burn === true);
const plainHits = (ev: readonly SimEvent[], target: number) => ofKind(ev, 'hit').filter((h) => h.targetId === target && h.burn !== true);

/** A burner at p 300 and a dummy touching it (side 1). */
function duel(content = BURN, patchTarget?: (sim: Sim, id: number) => void) {
  const sim = arena({ content });
  const src = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
  const dummy = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, src, 'training_dummy', 0) }).id;
  if (patchTarget) patchTarget(sim, dummy);
  return { sim, src, dummy };
}

const BURN_RULE: StatusRules = { kind: 'burn', magnitudeBp: 1500, ticks: 60, amount: 0, frozen: false };

describe('Burn (A18.17.17)', () => {
  it('burns 15% of the hit per second for 3 s: six ticks on the 0.5 s grid, credited to the source', () => {
    const { sim, src, dummy } = duel();
    const ev = stepN(sim, 120);
    const [hit] = plainHits(ev, dummy);
    expect(hit?.damage).toBe(10000);
    const ticks = burnHits(ev, dummy);
    expect(ticks).toHaveLength(6);
    for (const t of ticks) {
      expect(t).toMatchObject({ damage: 750, sourceId: src, sourceCard: 'bonker', sourceKind: 'unit', burn: true });
      expect(t.tick % 10).toBe(0);
    }
    // The first tick on the first grid tick after the hit, the last within 3 s of it.
    const first = ticks[0]?.tick ?? 0;
    const last = ticks[5]?.tick ?? 0;
    expect(first).toBeGreaterThan(hit?.tick ?? 0);
    expect(first - (hit?.tick ?? 0)).toBeLessThanOrEqual(10);
    expect(last - (hit?.tick ?? 0)).toBeLessThanOrEqual(60);
    expect(ofKind(ev, 'statusApplied')).toContainEqual(expect.objectContaining({ id: dummy, kind: 'burn', ms: 3000 }));
    // Done: no status, no credit.
    expect(rt(sim, dummy).statuses.some((s) => s.kind === 'burn')).toBe(false);
    expect(rt(sim, dummy).burnBy).toBeUndefined();
    expect(rt(sim, dummy).hp).toBe(100000 * 100 - 10000 - 6 * 750);
  });

  it("a breath that hits several burns each for its own hit (the secondaries' half hits burn half)", () => {
    const BREATH = sig2aFixture({
      units: {
        pebbler: (u) => ({
          ...u,
          speed: 0,
          hp: 100000,
          attacks: [
            {
              damage: 100, intervalMs: 20000, windupPct: 1, range: 80, hitsGround: true, hitsAir: false,
              projectile: { instant: true, effectId: 'fx.breath' }, dmgType: 'blast', sfx: 'x', followBehind: 90, maxTargets: 5,
              onHit: [BURN_ON_HIT],
            },
          ],
        }),
        training_dummy: post(),
      },
      burn: BURN_ECON,
    });
    const sim = arena({ content: BREATH });
    const src = devSpawn(sim, 0, 'pebbler', { p: 300 }).id;
    const p0 = pAhead(sim, src, 'training_dummy', 10);
    const ids = [0, 20, 40].map((d) => devSpawn(sim, 1, 'training_dummy', { p: p0 - d }).id);
    stepN(sim, 8);
    const amounts = ids.map((id) => rt(sim, id).statuses.find((s) => s.kind === 'burn')?.amount);
    expect(amounts).toEqual([1500, 750, 750]);
    for (const id of ids) expect(rt(sim, id).burnBy).toMatchObject({ id: src, card: 'pebbler', kind: 'unit', side: 0, dmgType: 'blast' });
  });

  it('reapplying keeps the larger amount and the later expiry', () => {
    const sim = arena({ content: BURN });
    const src = devSpawn(sim, 0, 'bonker', { p: 100 }).id;
    const other = devSpawn(sim, 0, 'bonker', { p: 100 }).id;
    const t = devSpawn(sim, 1, 'training_dummy', { p: 1000 }).id;
    const ctx = simCtx(sim);
    const u = rt(sim, t);
    const imp = (id: number) => makeImpact(0, id, 'bonker');
    applyBurn(ctx, u, BURN_RULE, imp(src), 20000);
    const burn = () => u.statuses.find((s) => s.kind === 'burn');
    expect(burn()).toMatchObject({ amount: 3000, untilTick: ctx.tick + 60, sourceId: src });
    stepN(sim, 20);
    // A smaller burn later: the amount and its credit stay, the expiry moves on.
    applyBurn(ctx, u, BURN_RULE, imp(other), 10000);
    expect(burn()).toMatchObject({ amount: 3000, untilTick: ctx.tick + 60, sourceId: src });
    expect(u.burnBy?.id).toBe(src);
    // A larger one takes over the amount and the credit; an earlier expiry never shortens it.
    const until = burn()?.untilTick;
    applyBurn(ctx, u, { ...BURN_RULE, ticks: 10 }, imp(other), 40000);
    expect(burn()).toMatchObject({ amount: 6000, untilTick: until, sourceId: other });
    expect(u.burnBy?.id).toBe(other);
    expect(u.statuses.filter((s) => s.kind === 'burn')).toHaveLength(1);
  });

  it('a burn kill pays the source like its hits, even after the source died', () => {
    // A 110 HP dummy: the hit leaves 10 HP, the second tick (7.5 + 7.5) kills it.
    const { sim, src, dummy } = duel(BURN, (s, id) => {
      const u = rt(s, id);
      u.hp = 11000;
      u.maxHp = 11000;
    });
    const ev1 = stepN(sim, 12);
    expect(plainHits(ev1, dummy)).toHaveLength(1);
    // The source dies before its burn does its work.
    rt(sim, src).hp = 0;
    const ev = [...ev1, ...stepN(sim, 40)];
    const died = ofKind(ev, 'died').find((d) => d.id === dummy);
    expect(died).toMatchObject({ killerId: src, killerCard: 'bonker', killerKind: 'unit', killerSide: 0 });
    expect(died?.bountyGold ?? 0).toBeGreaterThan(0);
    expect(died?.bountyXp ?? 0).toBeGreaterThan(0);
    // Death mid-burn: no tick after the death.
    const after = burnHits(ev, dummy).filter((h) => h.tick > (died?.tick ?? 0));
    expect(after).toHaveLength(0);
  });

  it('a burning troop receives half its heals and regen; without the economy rule it heals fully', () => {
    for (const [content, bp] of [
      [BURN, 5000],
      [BURN_NO_HEAL_RULE, BP],
    ] as const) {
      const sim = arena({ content });
      const src = devSpawn(sim, 0, 'bonker', { p: 100 }).id;
      const t = devSpawn(sim, 1, 'training_dummy', { p: 1000 }).id;
      const ctx = simCtx(sim);
      const u = rt(sim, t);
      u.hp -= 50000;
      expect(healUnit(ctx, u, 2000)).toBe(2000);
      applyBurn(ctx, u, BURN_RULE, makeImpact(0, src, 'bonker'), 10000);
      expect(healUnit(ctx, u, 2000)).toBe((2000 * bp) / BP);
      // Regen: its pulses heal through the same rule.
      applyStatus(ctx, u, { kind: 'regen', magnitudeBp: 0, ticks: 20, amount: 0, frozen: false }, 0, 4000);
      const ev = stepN(sim, 20);
      const healed = ofKind(ev, 'healed').filter((h) => h.id === t);
      expect(healed.reduce((n, h) => n + h.amount, 0)).toBe((4000 * bp) / BP);
    }
  });

  it('shields absorb the ticks', () => {
    const { sim, dummy } = duel();
    // The swing lands on tick 5, before the first grid tick (10).
    expect(plainHits(stepN(sim, 6), dummy)).toHaveLength(1);
    // A 10 HP shield after the hit: the first tick is all shield, the second partly, then HP.
    rt(sim, dummy).shield = 1000;
    const ticks = burnHits(stepN(sim, 60), dummy);
    expect(ticks.map((h) => h.shieldAbsorbed)).toEqual([750, 250, 0, 0, 0, 0]);
    expect(ticks.every((h) => h.damage === 750)).toBe(true);
    expect(rt(sim, dummy).hp).toBe(100000 * 100 - 10000 - 6 * 750 + 1000);
  });

  it('Hardened shaves each tick down to its floor', () => {
    const HARD = sig2aFixture({
      units: { bonker: burner, training_dummy: (u) => ({ ...post()(u), abilities: [{ kind: 'hardened', perHit: 5 }] }) },
      burn: BURN_ECON,
    });
    const { sim, dummy } = duel(HARD);
    const ev = stepN(sim, 120);
    // The hit: 100 − 5; the burn is 15% of that: 1425 per second, 712 per tick, −5 HP floors at 65%: 462.
    expect(plainHits(ev, dummy)[0]?.damage).toBe(9500);
    expect(burnHits(ev, dummy).map((h) => h.damage)).toEqual([462, 462, 462, 462, 462, 462]);
  });

  it('forts and attacks without the status never burn', () => {
    const PLAIN = sig2aFixture({
      units: { bonker: (u) => ({ ...burner(u), attacks: burner(u).attacks.map((a) => ({ ...a, onHit: [] })) }), training_dummy: post() },
      burn: BURN_ECON,
    });
    const { sim, dummy } = duel(PLAIN);
    const ev = stepN(sim, 120);
    expect(burnHits(ev, dummy)).toHaveLength(0);
    expect(rt(sim, dummy).burnBy).toBeUndefined();
  });

  it('the credit is hashed only while the troop burns', () => {
    const { sim, dummy } = duel();
    stepN(sim, 12);
    const ctx = simCtx(sim);
    const u = rt(sim, dummy);
    expect(u.burnBy).toBeDefined();
    const h1 = hashState(ctx.s);
    const by = u.burnBy;
    u.burnBy = by ? { ...by, card: 'pebbler' } : undefined;
    expect(hashState(ctx.s)).not.toBe(h1);
    u.burnBy = by;
    stepN(sim, 80);
    expect(u.burnBy).toBeUndefined();
  });

  it('content with the drop-2 economy fields but no burning attack plays exactly as without them', () => {
    const WITH = sig2aFixture({ burn: BURN_ECON, spotting: SPOTTING_ECON });
    const play = (content: typeof fixture) => {
      const sim = arena({ content });
      for (const p of [100, 140, 180]) devSpawn(sim, 0, 'pebbler', { p });
      for (const p of [100, 140]) devSpawn(sim, 1, 'bonker', { p });
      devSpawn(sim, 1, 'tuskback', { p: 60 });
      stepN(sim, 600);
      return sim.state.hashes;
    };
    expect(play(WITH)).toEqual(play(fixture));
  });
});
