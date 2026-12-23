/**
 * Spotting (DESIGN A18.17.17; the Flare Spotter's flares and every Sunder mark): with `economy.spotting`, a troop whose
 * first attack has a minimum range (Long range, siege range) may target and fire at an enemy carrying a `mark` up to
 * 100 lu beyond its range; such a shot carries `projectileFired.spotted`. The minimum range still holds, and the reach
 * ends with the mark. Without the economy field nothing changes.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, SimEvent, UnitDef } from '@/contracts';
import { applyStatus } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { arena, ofKind } from './helpers';
import { rt } from './sigHelpers';
import { SPOTTING_ECON, edgeLu, pAhead, post, sig2aFixture } from './signatures2aHelpers';

/** A still mortar: range 200, minimum 50, a homing shell every 1.0 s. */
const mortar =
  (minRange = 50) =>
  (u: UnitDef): UnitDef => ({
    ...u,
    speed: 0,
    hp: 100000,
    abilities: [],
    attacks: u.attacks.map((a) => ({ ...a, damage: 10, intervalMs: 1000, windupPct: 10, range: 200, minRange, onHit: [] })),
  });
const SPOT = sig2aFixture({ units: { pebbler: mortar(), training_dummy: post() }, spotting: SPOTTING_ECON });
const NO_SPOT = sig2aFixture({ units: { pebbler: mortar(), training_dummy: post() } });
const PLAIN_SHOOTER = sig2aFixture({ units: { pebbler: mortar(0), training_dummy: post() }, spotting: SPOTTING_ECON });

const shotsAt = (ev: readonly SimEvent[], src: number, target: number) => ofKind(ev, 'projectileFired').filter((p) => p.from === src && p.targetId === target);

/** A mortar at p 300 and a dummy `gap` lu ahead of it (edge to edge), marked for `markTicks` (0 = never). */
function setup(content: CompiledContent, gap: number, markTicks: number) {
  const sim = arena({ content });
  const src = devSpawn(sim, 0, 'pebbler', { p: 300 }).id;
  const t = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, src, 'training_dummy', gap) }).id;
  if (markTicks > 0) applyStatus(simCtx(sim), rt(sim, t), { kind: 'mark', magnitudeBp: 2000, ticks: markTicks, amount: 0, frozen: false }, 0);
  return { sim, src, t };
}

describe('Spotting (A18.17.17)', () => {
  it('a marked enemy at range + 50 is shot, and the shot says so', () => {
    const { sim, src, t } = setup(SPOT, 250, 1000);
    expect(edgeLu(sim, src, t)).toBe(250);
    const ev = stepN(sim, 60);
    const shots = shotsAt(ev, src, t);
    expect(shots.length).toBeGreaterThanOrEqual(2);
    expect(shots.every((p) => p.spotted === true)).toBe(true);
    expect(ofKind(ev, 'hit').filter((h) => h.sourceId === src && h.targetId === t).length).toBeGreaterThanOrEqual(1);
  });

  it('a shot within its own range is not a spotted one', () => {
    const { sim, src, t } = setup(SPOT, 150, 1000);
    const shots = shotsAt(stepN(sim, 60), src, t);
    expect(shots.length).toBeGreaterThanOrEqual(2);
    expect(shots.every((p) => p.spotted === undefined)).toBe(true);
  });

  it('an unmarked enemy there is not, nor a marked one past range + 100', () => {
    expect(shotsAt(stepN(setup(SPOT, 250, 0).sim, 60), 1, 2)).toHaveLength(0);
    const far = setup(SPOT, 310, 1000);
    expect(shotsAt(stepN(far.sim, 60), far.src, far.t)).toHaveLength(0);
  });

  it("the mark's expiry ends it", () => {
    const { sim, src, t } = setup(SPOT, 250, 30);
    const ev = stepN(sim, 120);
    const shots = shotsAt(ev, src, t);
    expect(shots.length).toBeGreaterThanOrEqual(1);
    // No swing starts after the mark is gone (tick 31).
    expect(ofKind(ev, 'attackStarted').filter((a) => a.id === src && a.tick > 31)).toHaveLength(0);
  });

  it('the minimum range still holds', () => {
    const { sim, src, t } = setup(SPOT, 30, 1000);
    expect(shotsAt(stepN(sim, 60), src, t)).toHaveLength(0);
  });

  it('without the economy field, or without a minimum range, nothing changes', () => {
    for (const c of [NO_SPOT, PLAIN_SHOOTER]) {
      const { sim, src, t } = setup(c, 250, 1000);
      expect(shotsAt(stepN(sim, 60), src, t)).toHaveLength(0);
    }
  });

  it('the spotted target stops the troop like one in range', () => {
    const WALK = sig2aFixture({ units: { pebbler: (u) => ({ ...mortar()(u), speed: 60 }), training_dummy: post() }, spotting: SPOTTING_ECON });
    const { sim, src, t } = setup(WALK, 250, 1000);
    const x0 = rt(sim, src).x;
    stepN(sim, 40);
    expect(rt(sim, src).x).toBe(x0);
    expect(edgeLu(sim, src, t)).toBe(250);
    // Unmarked, it walks on into its own range.
    const free = setup(WALK, 250, 0);
    stepN(free.sim, 40);
    expect(edgeLu(free.sim, free.src, free.t)).toBeLessThanOrEqual(200);
  });
});
