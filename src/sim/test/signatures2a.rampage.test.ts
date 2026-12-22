/**
 * Rampage (DESIGN A18.17.17; the Hydra's showpiece): each kill by the troop's own blows adds a stack, at most 2: +10%
 * damage (inside the +35% cap) and one more target for its cleave (the Hydra's three bites become five). The kill count
 * is `UnitState.kills`, present only on troops with the ability; a new stack emits `rampage { id, stacks }`.
 */
import { describe, expect, it } from 'vitest';
import type { SimEvent, UnitDef } from '@/contracts';
import { applyStatus, unitDamageBonusBp } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { arena, ofKind } from './helpers';
import { rt } from './sigHelpers';
import { RAMPAGE, pAhead, post, sig2aFixture } from './signatures2aHelpers';

/** A still Hydra: 100 damage every 1.0 s, cleave 3 with a 40 lu reach, Rampage. */
const hydra = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  hp: 100000,
  abilities: [RAMPAGE],
  attacks: u.attacks.map((a) => ({ ...a, damage: 100, intervalMs: 1000, windupPct: 10, mods: [], onHit: [], cleave: { count: 3, reach: 40 } })),
});
const RAMP = sig2aFixture({ units: { bonker: hydra, training_dummy: post(50), pebbler: post() } });
const NO_RAMP = sig2aFixture({ units: { bonker: (u) => ({ ...hydra(u), abilities: [] }), training_dummy: post(50), pebbler: post() } });

const swings = (ev: readonly SimEvent[], src: number) => {
  const by = new Map<number, number>();
  for (const h of ofKind(ev, 'hit')) if (h.sourceId === src) by.set(h.tick, (by.get(h.tick) ?? 0) + 1);
  return [...by.values()];
};

/** A Hydra at p 300 and `n` foes of `card` stacked 0-30 lu ahead of it. */
function pack(content = RAMP, n = 12, card = 'training_dummy') {
  const sim = arena({ content });
  const src = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
  const ids: number[] = [];
  for (let i = 0; i < n; i += 1) ids.push(devSpawn(sim, 1, card, { p: pAhead(sim, src, card, (i % 4) * 8) }).id);
  return { sim, src, ids };
}

describe('Rampage (A18.17.17)', () => {
  it('each kill adds a stack up to 2: one more bite each, so three bites become five', () => {
    const { sim, src } = pack();
    const ev = stepN(sim, 70);
    // Swing 1 bites three (and kills them), then five a swing.
    expect(swings(ev, src).slice(0, 3)).toEqual([3, 5, 4]);
    expect(rt(sim, src).kills).toBe(12);
    expect(ofKind(ev, 'rampage')).toEqual([expect.objectContaining({ id: src, stacks: 1 }), expect.objectContaining({ id: src, stacks: 2 })]);
  });

  it('+10% damage per stack, inside the +35% cap', () => {
    const { sim, src } = pack(RAMP, 0);
    const ctx = simCtx(sim);
    const u = rt(sim, src);
    expect(unitDamageBonusBp(ctx, u)).toBe(0);
    u.kills = 1;
    expect(unitDamageBonusBp(ctx, u)).toBe(1000);
    u.kills = 7;
    expect(unitDamageBonusBp(ctx, u)).toBe(2000);
    // A 30% buff on top: the sum stops at the cap.
    applyStatus(ctx, u, { kind: 'damageBuff', magnitudeBp: 3000, ticks: 100, amount: 0, frozen: false }, 0);
    expect(unitDamageBonusBp(ctx, u)).toBe(3500);
  });

  it('the stacks show in its hits: +10%, +20%', () => {
    const { sim, src, ids } = pack(sig2aFixture({ units: { bonker: hydra, training_dummy: post(100000) } }), 1);
    const target = ids[0] ?? 0;
    const u = rt(sim, src);
    const at = (kills: number) => {
      u.kills = kills;
      const ev = stepN(sim, 20);
      return ofKind(ev, 'hit').find((h) => h.sourceId === src && h.targetId === target)?.damage;
    };
    expect([at(0), at(1), at(2), at(5)]).toEqual([10000, 11000, 12000, 12000]);
  });

  it("counts only its own blows: an ally's kill does not", () => {
    const sim = arena({ content: RAMP });
    const src = devSpawn(sim, 0, 'bonker', { p: 100 }).id;
    const ally = devSpawn(sim, 0, 'tuskback', { p: 300 }).id;
    const foe = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, ally, 'training_dummy', 0) }).id;
    const ev = stepN(sim, 60);
    expect(ofKind(ev, 'died').find((d) => d.id === foe)?.killerId).toBe(ally);
    expect(rt(sim, src).kills).toBe(0);
    expect(ofKind(ev, 'rampage')).toHaveLength(0);
  });

  it('no ability, no count and no extra bites', () => {
    const { sim, src } = pack(NO_RAMP);
    const ev = stepN(sim, 70);
    expect(rt(sim, src).kills).toBeUndefined();
    expect(swings(ev, src).slice(0, 3)).toEqual([3, 3, 3]);
    expect(ofKind(ev, 'rampage')).toHaveLength(0);
  });

  it('the count is hashed on its troops only', () => {
    const { sim, src } = pack(RAMP, 0);
    const ctx = simCtx(sim);
    const h = hashState(ctx.s);
    rt(sim, src).kills = 1;
    expect(hashState(ctx.s)).not.toBe(h);
  });
});
