/**
 * Tunnel (signatures drop 2, DESIGN A18.17.17; the item 8 prototype): a troop spawned while its side's stance is
 * Charge digs in for `digMs` (hittable, cannot act), travels underground at its speed (untargetable by troops, turrets
 * and forts, not blocked, ignored by traps, powers at `powerBp`), surfaces `surfaceLu` in front of the enemy gate with
 * a `telegraphMs` telegraph (hittable, cannot act), then works as its siege rules say. It never burrows twice; spawned
 * on another stance it walks. `Observation.units[].burrowed`, event `tunnel`. Inert on content without the field.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, Sim, UnitDef } from '@/contracts';
import { LANE_MLU } from '@/core';
import { makeImpact, unitDamage } from '../damage';
import { devPlaceFort, devPlaceTurret, devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { impactSystem, resolveImpact } from '../systems/impacts';
import { unitRules } from '../units';
import { arena, ofKind, pLu, stun } from './helpers';
import { hold, rt, sigFixture } from './sigHelpers';

const TUNNEL: AbilityDef = { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 };
const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
/** The Battering Ram (siege-only, large) as a tunneler, and still sturdy foes. */
const ram = (u: UnitDef): UnitDef => ({ ...u, speed: 200, abilities: [...u.abilities, TUNNEL] });
const TUN = sigFixture({ units: { battering_ram: ram, bonker: (u) => ({ ...still(u), hp: 3000 }), pebbler: still } });
const PLAIN = sigFixture({ units: { battering_ram: (u) => ({ ...u, speed: 200 }), bonker: still } });

/** Own-side p of a side-1 troop whose world x is `x` lu. */
const at = (x: number): number => 2000 - x;

/** Runs until the troop's next `tunnel` event (at most `max` ticks); returns the tick, or −1. */
function untilPhase(sim: Sim, id: number, phase: string, max = 400): number {
  for (let i = 0; i < max; i += 1) {
    for (const e of sim.step([])) if (e.e === 'tunnel' && e.id === id && e.phase === phase) return e.tick;
  }
  return -1;
}

function burrowed(sim: Sim, id: number): boolean | undefined {
  return sim.observe(0).units.find((u) => u.id === id)?.burrowed;
}

describe('Tunnel: the phases (A18.17.17)', () => {
  it('digs in for 1 s, travels under, surfaces 40 lu before the gate for 1.5 s, then is up', () => {
    const sim = arena({ content: TUN });
    const ctx = simCtx(sim);
    const id = devSpawn(sim, 0, 'battering_ram', { p: 1000 }).id;
    expect(ofKind(ctx.ev, 'tunnel')).toEqual([expect.objectContaining({ id, phase: 'digging' })]);
    expect(rt(sim, id).tunnel).toEqual({ phase: 'digging', untilTick: 20 });
    expect(burrowed(sim, id)).toBe(true);
    // digging: it stands still and starts nothing
    stepN(sim, 19);
    expect(pLu(sim, id)).toBe(1000);
    expect(untilPhase(sim, id, 'under')).toBe(20);
    expect(burrowed(sim, id)).toBe(true);
    const r = unitRules(ctx, rt(sim, id));
    const stopP = LANE_MLU - 40000 - r.half;
    const ts = untilPhase(sim, id, 'surfacing');
    expect(ts).toBeGreaterThan(20);
    expect(pOfMlu(sim, id)).toBe(stopP);
    expect(rt(sim, id).tunnel).toEqual({ phase: 'surfacing', untilTick: ts + 30 });
    // surfacing: still and hittable, but no action
    const tel = stepN(sim, 29);
    expect(pOfMlu(sim, id)).toBe(stopP);
    expect(ofKind(tel, 'attackStarted').filter((a) => a.id === id)).toHaveLength(0);
    expect(burrowed(sim, id)).toBe(true);
    expect(untilPhase(sim, id, 'up', 1)).toBe(ts + 30);
    expect(burrowed(sim, id)).toBeUndefined();
    // up: it works as siege (it goes for the gate and hits it)
    const ev = stepN(sim, 120);
    expect(ofKind(ev, 'baseDamaged').some((b) => b.sourceId === id)).toBe(true);
    // never twice
    expect(ofKind(ev, 'tunnel')).toHaveLength(0);
    expect(rt(sim, id).tunnel?.phase).toBe('up');
  });

  it('travels at its speed underground (slows apply; a stun holds it)', () => {
    const sim = arena({ content: TUN });
    const ctx = simCtx(sim);
    const id = devSpawn(sim, 0, 'battering_ram', { p: 500 }).id;
    stepN(sim, 20);
    const speed = unitRules(ctx, rt(sim, id)).speed;
    const p0 = pOfMlu(sim, id);
    stepN(sim, 10);
    expect(pOfMlu(sim, id) - p0).toBe(10 * speed);
    expect(rt(sim, id).mode).toBe('walk');
    stun(sim, id, 10);
    const p1 = pOfMlu(sim, id);
    stepN(sim, 9);
    expect(pOfMlu(sim, id)).toBe(p1);
  });

  it('spawned on another stance it walks, and never burrows later', () => {
    const sim = arena({ content: TUN });
    const ctx = simCtx(sim);
    ctx.s.sides[0].stance = 'fallback';
    const id = devSpawn(sim, 0, 'battering_ram', { p: 1000 }).id;
    expect(rt(sim, id).tunnel).toEqual({ phase: 'up', untilTick: 0 });
    expect(ofKind(ctx.ev, 'tunnel')).toHaveLength(0);
    ctx.s.sides[0].stance = 'charge';
    const ev = stepN(sim, 60);
    expect(ofKind(ev, 'tunnel')).toHaveLength(0);
    expect(pLu(sim, id)).toBeGreaterThan(1000);
    expect(burrowed(sim, id)).toBeUndefined();
  });

  it('Hold at spawn: it walks too', () => {
    const sim = arena({ content: TUN });
    hold(sim, 0);
    const id = devSpawn(sim, 0, 'battering_ram', { p: 100 }).id;
    expect(rt(sim, id).tunnel?.phase).toBe('up');
  });
});

describe('Tunnel: who can reach it (A18.17.17)', () => {
  it('underground: troops, turrets, towers and walls never target or stop it; it passes under them', () => {
    const sim = arena({ content: TUN });
    const id = devSpawn(sim, 0, 'battering_ram', { p: 900 }).id;
    // a melee troop and a wall in its path, a tower and a turret at the gate
    const bonk = devSpawn(sim, 1, 'bonker', { p: at(1200) }).id;
    const wall = devPlaceFort(sim, 1, 'palisade', { p: at(1500), done: true });
    devPlaceFort(sim, 1, 'sling_perch', { p: at(1800), done: true });
    devPlaceTurret(sim, 1, 0, 'rock_tosser');
    const ts = untilPhase(sim, id, 'under');
    expect(ts).toBe(20);
    const ev: ReturnType<Sim['step']>[number][] = [];
    for (let i = 0; i < 400; i += 1) {
      const step = sim.step([]);
      ev.push(...step);
      if (step.some((e) => e.e === 'tunnel' && e.id === id && e.phase === 'surfacing')) break;
    }
    expect(ofKind(ev, 'tunnel').map((e) => e.phase)).toEqual(['surfacing']);
    expect(ofKind(ev, 'attackStarted').filter((a) => a.targetId === id)).toHaveLength(0);
    expect(ofKind(ev, 'turretFired').filter((a) => a.targetId === id)).toHaveLength(0);
    expect(ofKind(ev, 'projectileFired').filter((a) => a.targetId === id)).toHaveLength(0);
    expect(ofKind(ev, 'hit').filter((h) => h.targetId === id)).toHaveLength(0);
    // it passed the bonker and the wall
    expect(rt(sim, id).x).toBeGreaterThan(rt(sim, bonk).x);
    expect(rt(sim, id).x).toBeGreaterThan(rt(sim, wall).x);
    // surfacing at the gate: the turret finds it
    const tel = stepN(sim, 30);
    expect(ofKind(tel, 'turretFired').some((t) => t.targetId === id)).toBe(true);
  });

  it('digging in it is on the surface: troops target and hit it, and it does not answer', () => {
    const sim = arena({ content: TUN });
    const id = devSpawn(sim, 0, 'battering_ram', { p: 900 }).id;
    const peb = devSpawn(sim, 1, 'pebbler', { p: at(1000) }).id;
    devSpawn(sim, 1, 'bonker', { p: at(925) });
    const ev = stepN(sim, 20);
    expect(ofKind(ev, 'projectileFired').some((p) => p.from === peb && p.targetId === id)).toBe(true);
    expect(ofKind(ev, 'hit').some((h) => h.targetId === id)).toBe(true);
    expect(ofKind(ev, 'attackStarted').filter((a) => a.id === id)).toHaveLength(0);
  });

  it('underground it blocks nobody: an enemy troop walks through it', () => {
    const sim = arena({ content: sigFixture({ units: { battering_ram: ram } }) });
    const id = devSpawn(sim, 0, 'battering_ram', { p: 600 }).id;
    stepN(sim, 21);
    expect(rt(sim, id).tunnel?.phase).toBe('under');
    // held where it is underground, while a bonker walks at it from 30 lu ahead
    stun(sim, id, 80);
    const foe = devSpawn(sim, 1, 'bonker', { p: at(rt(sim, id).x / 1000 + 30) }).id;
    const ev = stepN(sim, 60);
    expect(rt(sim, foe).x).toBeLessThan(rt(sim, id).x - 30000);
    expect(ofKind(ev, 'attackStarted').filter((a) => a.id === foe)).toHaveLength(0);
  });

  it('powers hit it at 50% underground; other blasts do not reach it; knockback does not move it', () => {
    const sim = arena({ content: TUN });
    const ctx = simCtx(sim);
    const id = devSpawn(sim, 0, 'battering_ram', { p: 600 }).id;
    const u = rt(sim, id);
    const blast = (power: boolean) => {
      const imp = makeImpact(1, -1, 'test');
      imp.power = power;
      imp.dmg = 20000;
      imp.area = 'blast';
      imp.radius = 50000;
      imp.x = u.x;
      return imp;
    };
    const onSurface = unitDamage(ctx, blast(true), u, true).dmg;
    stepN(sim, 21);
    expect(u.tunnel?.phase).toBe('under');
    expect(unitDamage(ctx, blast(true), u, true).dmg).toBe(Math.trunc(onSurface / 2));
    // a non-power impact (unit attacks without `atk`, death blasts, strikes) never reaches it
    const hp = u.hp;
    resolveImpact(ctx, blast(false));
    expect(u.hp).toBe(hp);
    resolveImpact(ctx, { ...blast(true), x: u.x });
    expect(u.hp).toBe(hp - Math.trunc(onSurface / 2));
    const x = u.x;
    ctx.knocks.push({ id, dp: -50000, drag: false });
    impactSystem(ctx);
    expect(u.x).toBe(x);
  });

  it('traps ignore it underground', () => {
    const sim = arena({ content: TUN });
    const ctx = simCtx(sim);
    const id = devSpawn(sim, 0, 'battering_ram', { p: 600 }).id;
    stepN(sim, 21);
    const x = rt(sim, id).x + 60000;
    ctx.s.traps.push({ id: 999, side: 1, card: 'spike_pit', pad: 0, p: LANE_MLU - x, armTick: 0, untilTick: 100000, charges: 3, nextTick: 0, multBp: 10000 });
    const ev = stepN(sim, 40);
    expect(rt(sim, id).x).toBeGreaterThan(x + 30000);
    expect(ofKind(ev, 'trapTriggered')).toHaveLength(0);
  });
});

describe('Tunnel: hashing and the switch (A18.17.17)', () => {
  it('the phase and its end tick are hashed on tunnelers only', () => {
    const sim = arena({ content: TUN });
    const ctx = simCtx(sim);
    const id = devSpawn(sim, 0, 'battering_ram', { p: 600 }).id;
    const other = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    expect(rt(sim, other).tunnel).toBeUndefined();
    const h0 = hashState(ctx.s);
    rt(sim, id).tunnel = { phase: 'digging', untilTick: 21 };
    expect(hashState(ctx.s)).not.toBe(h0);
    rt(sim, id).tunnel = { phase: 'under', untilTick: 20 };
    expect(hashState(ctx.s)).not.toBe(h0);
  });

  it('without the field the same troop walks and never burrows', () => {
    const sim = arena({ content: PLAIN });
    const id = devSpawn(sim, 0, 'battering_ram', { p: 600 }).id;
    const ev = stepN(sim, 40);
    expect(ofKind(ev, 'tunnel')).toHaveLength(0);
    expect(rt(sim, id).tunnel).toBeUndefined();
    expect(burrowed(sim, id)).toBeUndefined();
    expect(pLu(sim, id)).toBeGreaterThan(600);
  });
});

/** Own-side p of a unit in mlu. */
function pOfMlu(sim: Sim, id: number): number {
  const u = rt(sim, id);
  return u.side === 0 ? u.x : LANE_MLU - u.x;
}
