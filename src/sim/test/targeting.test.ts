/**
 * The A2.7 reach retarget (SIM_VERSION 10.1.0, `battle.reachRetarget`; docs/requests/wp2-sticky-target-out-of-reach.md):
 * a unit whose target stands beyond its reach, but inside the leash, switches at once to the best candidate within its
 * reach, when it has one. Not during a windup; with nothing in reach it keeps its target and walks to it; the switch
 * restarts the 1 s re-check. Off on the frozen fixture (goldens 01-18), on in the live and drop content.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, UnitDef } from '@/contracts';
import { content as liveContent } from '@/content';
import { contentFor } from '@/content/drops';
import { applyStatus } from '../damage';
import { devMove, devPlaceFort, devSpawn, simCtx, stepN, unitById } from '../debug';
import { compileForSim } from '../shim';
import { updateTarget } from '../systems/targeting';
import { BASE_TARGET } from '../state';
import { unitRules } from '../units';
import { patchFixture } from '../../../tests/fixtures/firstCut';
import { arena, fixture, ofKind, stun } from './helpers';
import { rt } from './sigHelpers';
import { SPOTTING_ECON, edgeLu, pAhead, sig2aFixture } from './signatures2aHelpers';

/** Content with the battle switch set (and, for exact timing, the A9a de-phase off). */
function withBattle(c: CompiledContent, battle: Readonly<Record<string, number>>): CompiledContent {
  const b = (c as { battle?: Record<string, unknown> }).battle ?? {};
  return { ...c, battle: { ...b, ...battle } } as CompiledContent;
}
const on = (c: CompiledContent): CompiledContent => withBattle(c, { reachRetarget: 1, dephaseTicks: 0 });
const off = (c: CompiledContent): CompiledContent => withBattle(c, { reachRetarget: 0, dephaseTicks: 0 });

const target = (sim: ReturnType<typeof arena>, id: number): number => unitById(sim, id)?.attacks[0]?.targetId ?? 0;
const pending = (sim: ReturnType<typeof arena>, id: number): number => unitById(sim, id)?.attacks[0]?.impactTick ?? 0;

/** The side-1 own-frame p (lu) at which an enemy `card` stands `gapLu` edge to edge behind side-0 unit `from`. */
function pBehind(sim: ReturnType<typeof arena>, from: number, card: string, gapLu: number): number {
  const ctx = simCtx(sim);
  const u = rt(sim, from);
  const half = (ctx.rules.units[card]?.half ?? 0) / 1000;
  return 2000 - (u.x / 1000 - unitRules(ctx, u).half / 1000 - gapLu - half);
}

/** Steps until `cond` holds (at most `max` ticks); returns the ticks stepped, or -1. */
function stepUntil(sim: ReturnType<typeof arena>, cond: () => boolean, max = 200): number {
  for (let i = 1; i <= max; i += 1) {
    stepN(sim, 1);
    if (cond()) return i;
  }
  return -1;
}

/** The fixture's Cuirassier with a 20 lu charge knockback (30 throws a footman past the leash), so its first hit knocks into the leash. */
const kb20 = (u: UnitDef): UnitDef => ({
  ...u,
  abilities: u.abilities.map((a) => (a.kind === 'firstHitBonus' ? { ...a, knockback: 20 } : a)),
});
const KB20 = compileForSim(patchFixture({ cuirassier: kb20 }));

/** Two stunned Footmen side by side and a Cuirassier marching at them; returns after its first hit. */
function charge(c: CompiledContent) {
  const sim = arena({ content: c });
  const a = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
  const b = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
  stun(sim, a, 4000);
  stun(sim, b, 4000);
  const cu = devSpawn(sim, 0, 'cuirassier', { p: 150 }).id;
  const ticks = stepUntil(sim, () => pending(sim, cu) !== 0);
  expect(ticks).toBeGreaterThan(0);
  expect(target(sim, cu)).toBe(a);
  // the first hit lands and knocks A back (the knockback applies after the tick's targeting, B3 step 9)
  const hit = stepUntil(sim, () => pending(sim, cu) === 0);
  expect(hit).toBeGreaterThan(0);
  expect(target(sim, cu)).toBe(a);
  return { sim, a, b, cu };
}

describe('reach retarget (A2.7, SIM_VERSION 10.1.0)', () => {
  it('is off on the frozen fixture and on in the live content', () => {
    expect(simCtx(arena()).econ.reachRetarget).toBe(false);
    expect(simCtx(arena({ content: liveContent })).econ.reachRetarget).toBe(true);
    expect((liveContent as { battle?: { reachRetarget?: number } }).battle?.reachRetarget).toBe(1);
    expect((fixture as { battle?: { reachRetarget?: number } }).battle?.reachRetarget).toBeUndefined();
  });

  it('knockback into the leash: the blocked Cuirassier turns to the Footman in reach at once (off: it stands idle)', () => {
    const r = charge(on(KB20));
    // A was knocked beyond reach (16 lu) but stays inside reach + leash (36 lu); B is still in contact
    const edgeA = edgeLu(r.sim, r.cu, r.a);
    expect(edgeA).toBeGreaterThan(16);
    expect(edgeA).toBeLessThanOrEqual(36);
    expect(edgeLu(r.sim, r.cu, r.b)).toBeLessThanOrEqual(16);
    // the next tick's targeting switches
    stepN(r.sim, 1);
    expect(target(r.sim, r.cu)).toBe(r.b);
    const hits = ofKind(stepN(r.sim, 40), 'hit').filter((h) => h.sourceId === r.cu);
    expect(hits.length).toBeGreaterThanOrEqual(1);
    expect(hits.every((h) => h.targetId === r.b)).toBe(true);

    const o = charge(off(KB20));
    expect(edgeLu(o.sim, o.cu, o.a)).toBe(edgeA);
    // 15 s: blocked by B, aimed at A, it never swings (the re-check wants 60 lu nearer)
    const idle = stepN(o.sim, 300);
    expect(target(o.sim, o.cu)).toBe(o.a);
    expect(ofKind(idle, 'attackStarted').filter((e) => e.id === o.cu)).toHaveLength(0);
    expect(edgeLu(o.sim, o.cu, o.a)).toBeGreaterThan(16);
  });

  it('a live pair: a Cuirassier aimed at a Footman 24.4 lu away while another Footman blocks it (the reviewer trace)', () => {
    const play = (c: CompiledContent) => {
      const r = charge(c);
      // live knockback (30) throws A past the leash, so the Cuirassier turns to B; make B drift into the leash
      // (24.4 lu, as in the live trace) and A stand in contact, between swings
      expect(edgeLu(r.sim, r.cu, r.a)).toBeGreaterThan(36);
      stepN(r.sim, 1);
      expect(target(r.sim, r.cu)).toBe(r.b);
      expect(stepUntil(r.sim, () => pending(r.sim, r.cu) === 0 && unitById(r.sim, r.cu)?.attacks[0]?.nextAttackTick === r.sim.state.tick + 1)).toBeGreaterThan(0);
      devMove(r.sim, r.b, pAhead(r.sim, r.cu, 'footman', 24.425));
      devMove(r.sim, r.a, pAhead(r.sim, r.cu, 'footman', 8));
      const ev = stepN(r.sim, 1);
      return { ...r, ev };
    };
    // drop 0 by name: the trace is drop 0's pair (the drops give the Cuirassier a run-up and the Footmen Cover)
    const d0 = contentFor({ signatures: 0 });
    const live = play(on(d0));
    expect(target(live.sim, live.cu)).toBe(live.a);
    expect(ofKind(live.ev, 'attackStarted').filter((e) => e.id === live.cu).map((e) => e.targetId)).toEqual([live.a]);
    const stale = play(off(d0));
    expect(target(stale.sim, stale.cu)).toBe(stale.b);
    expect(ofKind(stepN(stale.sim, 60), 'attackStarted').filter((e) => e.id === stale.cu)).toHaveLength(0);
  });

  it('with nothing in reach it keeps its target and walks to it', () => {
    const sim = arena({ content: on(KB20) });
    const a = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
    stun(sim, a, 4000);
    const cu = devSpawn(sim, 0, 'cuirassier', { p: 150 }).id;
    expect(stepUntil(sim, () => pending(sim, cu) !== 0)).toBeGreaterThan(0);
    expect(stepUntil(sim, () => pending(sim, cu) === 0)).toBeGreaterThan(0);
    expect(edgeLu(sim, cu, a)).toBeGreaterThan(16);
    expect(edgeLu(sim, cu, a)).toBeLessThanOrEqual(36);
    const x = rt(sim, cu).x;
    // it walks back into reach with its target unchanged, then swings at it again
    let swing = -1;
    for (let i = 0; i < 40 && swing < 0; i += 1) {
      const ev = stepN(sim, 1);
      expect(target(sim, cu)).toBe(a);
      if (ofKind(ev, 'attackStarted').some((e) => e.id === cu)) swing = i;
    }
    expect(swing).toBeGreaterThan(0);
    expect(rt(sim, cu).x).toBeGreaterThan(x);
    expect(ofKind(stepN(sim, 20), 'hit').filter((h) => h.sourceId === cu).map((h) => h.targetId)).toEqual([a]);
  });

  it('no switch during a windup: the swing keeps its target, the switch follows its impact', () => {
    const sim = arena({ content: on(fixture) });
    const a = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
    const b = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
    stun(sim, a, 4000);
    stun(sim, b, 4000);
    const f = devSpawn(sim, 0, 'footman', { p: 150 }).id;
    expect(stepUntil(sim, () => pending(sim, f) !== 0)).toBeGreaterThan(0);
    expect(target(sim, f)).toBe(a);
    const impact = pending(sim, f);
    // A drifts into the leash mid-swing
    devMove(sim, a, pAhead(sim, f, 'footman', 26));
    const seen: number[] = [];
    while (sim.state.tick < impact - 1) {
      stepN(sim, 1);
      seen.push(target(sim, f));
    }
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((t) => t === a)).toBe(true);
    // the impact lands on A (still inside the leash), and the same tick's targeting turns to B
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'hit').filter((h) => h.sourceId === f).map((h) => h.targetId)).toEqual([a]);
    expect(target(sim, f)).toBe(b);
  });

  it('updateTarget itself leaves a pending windup alone (the guard, not only its caller)', () => {
    const sim = arena({ content: on(fixture) });
    const a = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
    const b = devSpawn(sim, 1, 'footman', { p: 1700 }).id;
    stun(sim, a, 4000);
    stun(sim, b, 4000);
    const f = devSpawn(sim, 0, 'footman', { p: 150 }).id;
    expect(stepUntil(sim, () => pending(sim, f) !== 0)).toBeGreaterThan(0);
    devMove(sim, a, pAhead(sim, f, 'footman', 26));
    const ctx = simCtx(sim);
    const u = rt(sim, f);
    const st = u.attacks[0];
    if (!st) throw new Error('no attack');
    updateTarget(ctx, u, unitRules(ctx, u), 0);
    expect(st.targetId).toBe(a);
    st.impactTick = 0;
    updateTarget(ctx, u, unitRules(ctx, u), 0);
    expect(st.targetId).toBe(b);
  });

  it('the switch restarts the 1 s re-check, which switches back to a better class in reach', () => {
    // a Footman that prefers armored targets (priority `armored`): the Tuskback first, else the Bonker
    const armoredFirst = (u: UnitDef): UnitDef => ({ ...u, attacks: u.attacks.map((x) => ({ ...x, priority: 'armored' as const })) });
    const c = on(compileForSim(patchFixture({ footman: armoredFirst })));
    const sim = arena({ content: c });
    const f = devSpawn(sim, 0, 'footman', { p: 300 }).id;
    // both in reach from the start: the Bonker 8 lu away, the Tuskback 10
    const bonk = devSpawn(sim, 1, 'bonker', { p: pAhead(sim, f, 'bonker', 8) }).id;
    const tusk = devSpawn(sim, 1, 'tuskback', { p: pAhead(sim, f, 'tuskback', 10) }).id;
    stun(sim, bonk, 4000);
    stun(sim, tusk, 4000);
    expect(stepUntil(sim, () => pending(sim, f) !== 0)).toBeGreaterThan(0);
    expect(target(sim, f)).toBe(tusk);
    // between swings, the Tuskback drifts into the leash: the Footman turns to the Bonker in reach at once
    expect(stepUntil(sim, () => pending(sim, f) === 0)).toBeGreaterThan(0);
    devMove(sim, tusk, pAhead(sim, f, 'tuskback', 26));
    stepN(sim, 1);
    expect(target(sim, f)).toBe(bonk);
    const switched = sim.state.tick;
    const due = rt(sim, f).attacks[0]?.retargetTick ?? 0;
    expect(due).toBe(switched + simCtx(sim).econ.retargetTicks);
    // the Tuskback comes back into reach at once; the Footman keeps the Bonker until the re-check
    devMove(sim, tusk, pAhead(sim, f, 'tuskback', 10));
    const before: number[] = [];
    let back = -1;
    for (let i = 0; i < 60 && back < 0; i += 1) {
      stepN(sim, 1);
      if (target(sim, f) === tusk) back = sim.state.tick;
      else before.push(target(sim, f));
    }
    expect(before.every((t) => t === bonk)).toBe(true);
    // at the re-check (or right after the swing pending on it lands)
    expect(back).toBeGreaterThanOrEqual(due);
    expect(back).toBeLessThan(due + 20);
  });

  it('spotting: a marked target beyond range but within the spotter reach is in reach (spotExtra), so it is kept', () => {
    // a still mortar (range 200, minimum 50) and two marked dummies: the far one first, then a nearer one 30 lu closer
    const mortar = (u: UnitDef): UnitDef => ({
      ...u,
      speed: 0,
      hp: 100000,
      abilities: [],
      attacks: u.attacks.map((x) => ({ ...x, damage: 1, intervalMs: 1000, windupPct: 10, range: 200, minRange: 50, onHit: [] })),
    });
    const still = (u: UnitDef): UnitDef => ({ ...u, hp: 100000, speed: 0, attacks: [], abilities: [] });
    const c = on(sig2aFixture({ units: { pebbler: mortar, training_dummy: still }, spotting: SPOTTING_ECON }));
    const sim = arena({ content: c });
    const m = devSpawn(sim, 0, 'pebbler', { p: 300 }).id;
    const mark = (id: number) => applyStatus(simCtx(sim), rt(sim, id), { kind: 'mark', magnitudeBp: 2000, ticks: 4000, amount: 0, frozen: false }, 0);
    const far = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, m, 'training_dummy', 280) }).id;
    mark(far);
    stepN(sim, 2);
    expect(target(sim, m)).toBe(far);
    const near = devSpawn(sim, 1, 'training_dummy', { p: pAhead(sim, m, 'training_dummy', 250) }).id;
    mark(near);
    const seen: number[] = [];
    for (let i = 0; i < 15; i += 1) {
      stepN(sim, 1);
      seen.push(target(sim, m));
    }
    // 30 lu nearer is under the re-check's 60 lu: the spotter keeps the far marked target
    expect(seen.every((t) => t === far)).toBe(true);
  });
  it('the switch goes to the enemy in reach, not to a preferred-class enemy beyond reach inside the leash (review R2)', () => {
    // the knockback case with a third enemy: the Cuirassier prefers armored targets, and a stunned Tuskback stands
    // 26 lu away (beyond reach 16, inside reach + leash 36); a pick from reach + leash would take it
    const armored = (u: UnitDef): UnitDef => ({ ...kb20(u), attacks: u.attacks.map((x) => ({ ...x, priority: 'armored' as const })) });
    const r = charge(on(compileForSim(patchFixture({ cuirassier: armored }))));
    const tusk = devSpawn(r.sim, 1, 'tuskback', { p: pAhead(r.sim, r.cu, 'tuskback', 26) }).id;
    stun(r.sim, tusk, 4000);
    expect(edgeLu(r.sim, r.cu, r.a)).toBeGreaterThan(16);
    expect(edgeLu(r.sim, r.cu, r.b)).toBeLessThanOrEqual(16);
    stepN(r.sim, 1);
    expect(edgeLu(r.sim, r.cu, tusk)).toBeGreaterThan(16);
    expect(edgeLu(r.sim, r.cu, tusk)).toBeLessThanOrEqual(36);
    expect(target(r.sim, r.cu)).toBe(r.b);
  });

  it("a footman in a wall's contact set beyond its edge range keeps the wall, with an enemy troop in reach (review R1)", () => {
    const sim = arena({ content: on(fixture) });
    const wall = devPlaceFort(sim, 1, 'palisade', { pad: 2, done: true });
    const ids: number[] = [];
    for (let i = 0; i < 4; i += 1) ids.push(devSpawn(sim, 0, 'footman', { p: 340 + i * 8 }).id);
    const ctx = simCtx(sim);
    // march until a footman behind the front rank is in the contact set, aimed at the wall, beyond 16 lu of it
    let f = -1;
    for (let t = 0; t < 400 && f < 0; t += 1) {
      stepN(sim, 1);
      f = ids.find((id) => unitById(sim, id) && ctx.contact.get(id) === wall && target(sim, id) === wall && edgeLu(sim, id, wall) > 16) ?? -1;
    }
    expect(f).toBeGreaterThan(0);
    // an enemy troop behind it, in reach; with the 1 s re-check held off, one full tick
    const foe = devSpawn(sim, 1, 'footman', { p: pBehind(sim, f, 'footman', 8) }).id;
    stun(sim, foe, 4000);
    const st = rt(sim, f).attacks[0];
    if (!st) throw new Error('no attack');
    st.retargetTick = sim.state.tick + 1000;
    // to a tick whose targeting runs between two swings on the wall (a pending windup keeps any target)
    expect(stepUntil(sim, () => pending(sim, f) === 0, 40)).toBeGreaterThan(0);
    expect(edgeLu(sim, f, foe)).toBeLessThanOrEqual(16);
    expect(edgeLu(sim, f, wall)).toBeGreaterThan(16);
    expect(ctx.contact.get(f)).toBe(wall);
    expect(target(sim, f)).toBe(wall);
  });

  it('with nothing in reach but the enemy gate, the unit turns to the base (review R2)', () => {
    const play = (c: CompiledContent) => {
      const sim = arena({ content: c });
      const f = devSpawn(sim, 0, 'footman', { p: 1950 }).id;
      const ctx = simCtx(sim);
      const u = rt(sim, f);
      const r = unitRules(ctx, u);
      // the gate 10 lu ahead, an enemy footman 26 lu behind (beyond reach, inside the leash) as its target
      devMove(sim, f, 2000 - r.half / 1000 - 10);
      const a = devSpawn(sim, 1, 'footman', { p: pBehind(sim, f, 'footman', 26) }).id;
      stun(sim, a, 4000);
      const st = u.attacks[0];
      if (!st) throw new Error('no attack');
      st.targetId = a;
      st.retargetTick = sim.state.tick + 1000; // keep the 1 s re-check out of it
      stepN(sim, 1);
      expect(edgeLu(sim, f, a)).toBeGreaterThan(16);
      expect(edgeLu(sim, f, a)).toBeLessThanOrEqual(36);
      return { st, a };
    };
    expect(play(on(fixture)).st.targetId).toBe(BASE_TARGET);
    const o = play(off(fixture));
    expect(o.st.targetId).toBe(o.a);
  });
});
