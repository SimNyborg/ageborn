/**
 * Backstep (signatures drop 2, DESIGN A18.17.17): when an enemy melee troop comes within `triggerLu` edge to edge and
 * the troop has no pending windup, it hops back `hopLu` over `hopMs` on the leap machinery (untargetable by melee
 * meanwhile), never past its own gate, at most once per `everyMs`; each squad member on its own. Event `backstep`.
 * Inert on content without the field.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { tryBackstep } from '../systems/backstep';
import { canHit } from '../systems/targeting';
import { unitRules } from '../units';
import { arena, ofKind, pLu, stun } from './helpers';
import { rt, sigFixture } from './sigHelpers';

const BACKSTEP: AbilityDef = { kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 };
const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
/** A sturdy still melee dummy (20 lu wide) that hits for 1. */
const dummy = (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 5000, attacks: u.attacks.map((a) => ({ ...a, damage: 1 })) });
/** A still Pebbler (ranged, 24 lu wide) with Backstep that shoots as usual. */
const STEPPER = sigFixture({ units: { pebbler: (u) => ({ ...u, speed: 0, hp: 5000, abilities: [BACKSTEP] }), training_dummy: dummy, longbowman: still } });
/** The same Pebbler without its sling, so the hop's timing is not held by its windups. */
const QUIET = sigFixture({ units: { pebbler: (u) => ({ ...u, speed: 0, hp: 5000, attacks: [], abilities: [BACKSTEP] }), training_dummy: dummy, longbowman: still } });
const PLAIN = sigFixture({ units: { pebbler: (u) => ({ ...u, speed: 0, hp: 5000 }), training_dummy: dummy } });

/** World x of a side-1 unit placed `lu` from side 0's gate (devSpawn takes own-side progress). */
const at = (lu: number): number => 2000 - lu;

describe('Backstep: the hop (A18.17.17)', () => {
  it('a melee troop within 30 lu edge to edge: hop back 60 lu over 0.3 s, untargetable by melee meanwhile', () => {
    const sim = arena({ content: QUIET });
    const ctx = simCtx(sim);
    const peb = devSpawn(sim, 0, 'pebbler', { p: 600 }).id;
    // a still melee dummy 33 lu away edge to edge (centres 55 lu apart: half-widths 12 and 10), then 23 lu
    const dum = devSpawn(sim, 1, 'training_dummy', { p: at(655) }).id;
    let ev = stepN(sim, 1);
    expect(ofKind(ev, 'backstep')).toHaveLength(0);
    rt(sim, dum).x = 645000;
    ev = stepN(sim, 1);
    expect(ofKind(ev, 'backstep')).toEqual([expect.objectContaining({ id: peb, fromX: 600000, toX: 540000 })]);
    const u = rt(sim, peb);
    expect(u.mode).toBe('leap');
    // melee cannot hit it during the hop, ranged can
    const bonker = unitRules(ctx, rt(sim, devSpawn(sim, 1, 'bonker', { p: 500 }).id));
    const bow = unitRules(ctx, rt(sim, devSpawn(sim, 1, 'longbowman', { p: 500 }).id));
    expect(canHit(bonker.attacks[0]!, u)).toBe(false);
    expect(canHit(bow.attacks[0]!, u)).toBe(true);
    // 0.3 s = 6 ticks: it lands 60 lu back
    stepN(sim, 6);
    expect(pLu(sim, peb)).toBe(540);
    expect(rt(sim, peb).leapEnd).toBe(0);
    expect(rt(sim, peb).mode).not.toBe('leap');
  });

  it('a ranged troop, a troop with no attack or a melee troop behind it never triggers it', () => {
    const sim = arena({ content: QUIET });
    const ctx = simCtx(sim);
    const peb = rt(sim, devSpawn(sim, 0, 'pebbler', { p: 600 }).id);
    const r = unitRules(ctx, peb);
    devSpawn(sim, 1, 'longbowman', { p: at(625) });
    // a melee troop behind it (toward its own gate) and a sling-less pebbler ahead
    devSpawn(sim, 1, 'training_dummy', { p: at(575) });
    devSpawn(sim, 1, 'pebbler', { p: at(630) });
    tryBackstep(ctx, peb, r);
    expect(peb.leapEnd).toBe(0);
    expect(ofKind(ctx.ev, 'backstep')).toHaveLength(0);
  });

  it('never with a pending windup: a shooter hops only between shots', () => {
    const sim = arena({ content: STEPPER });
    const ctx = simCtx(sim);
    const peb = rt(sim, devSpawn(sim, 0, 'pebbler', { p: 600 }).id);
    const r = unitRules(ctx, peb);
    devSpawn(sim, 1, 'training_dummy', { p: at(640) });
    (peb.attacks[0] as { impactTick: number }).impactTick = ctx.tick + 5;
    tryBackstep(ctx, peb, r);
    expect(peb.leapEnd).toBe(0);
    (peb.attacks[0] as { impactTick: number }).impactTick = 0;
    tryBackstep(ctx, peb, r);
    expect(peb.leapEnd).toBeGreaterThan(0);
  });

  it('in a fight, the shooter starts its windup first and hops on the tick its shot leaves', () => {
    const sim = arena({ content: STEPPER });
    const peb = devSpawn(sim, 0, 'pebbler', { p: 600 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: at(640) });
    const ev = stepN(sim, 40);
    const hop = ofKind(ev, 'backstep')[0];
    const shot = ofKind(ev, 'projectileFired').find((p) => p.from === peb);
    expect(hop).toBeDefined();
    expect(shot).toBeDefined();
    expect(hop!.tick).toBe(shot!.tick);
    expect(ofKind(ev, 'attackStarted').find((a) => a.id === peb)!.tick).toBeLessThan(hop!.tick);
  });

  it('a stunned troop never hops', () => {
    const sim = arena({ content: QUIET });
    const peb = devSpawn(sim, 0, 'pebbler', { p: 600 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: at(640) });
    stun(sim, peb, 40);
    expect(ofKind(stepN(sim, 30), 'backstep')).toHaveLength(0);
    expect(ofKind(stepN(sim, 20), 'backstep')).toHaveLength(1);
  });
});

describe('Backstep: the cooldown and the gate (A18.17.17)', () => {
  it('once per 5 s, counted from the hop', () => {
    const sim = arena({ content: QUIET });
    const peb = devSpawn(sim, 0, 'pebbler', { p: 1200 }).id;
    const dum = devSpawn(sim, 1, 'training_dummy', { p: at(1240) }).id;
    // keep the dummy on its heels: every tick it stands 18 lu from the pebbler, edge to edge
    const hops: number[] = [];
    for (let t = 0; t < 260; t += 1) {
      rt(sim, dum).x = rt(sim, peb).x + 40000;
      for (const e of ofKind(sim.step([]), 'backstep')) hops.push(e.tick);
    }
    expect(hops).toHaveLength(3);
    expect(hops[1]! - hops[0]!).toBe(100);
    expect(hops[2]! - hops[1]!).toBe(100);
    expect(rt(sim, peb).backstepTick).toBe(hops[2]! + 100);
    expect(pLu(sim, peb)).toBe(1200 - 180);
  });

  it('never past its own gate: a short hop near it, none at it', () => {
    const sim = arena({ content: QUIET });
    const ctx = simCtx(sim);
    const near = rt(sim, devSpawn(sim, 0, 'pebbler', { p: 25 }).id);
    devSpawn(sim, 1, 'training_dummy', { p: at(65) });
    tryBackstep(ctx, near, unitRules(ctx, near));
    expect(near.leapTo).toBe(0);
    expect(ofKind(ctx.ev, 'backstep')).toEqual([expect.objectContaining({ fromX: 25000, toX: 0 })]);
    const sim2 = arena({ content: QUIET });
    const ctx2 = simCtx(sim2);
    const atGate = rt(sim2, devSpawn(sim2, 0, 'pebbler', { p: 0 }).id);
    devSpawn(sim2, 1, 'training_dummy', { p: at(40) });
    tryBackstep(ctx2, atGate, unitRules(ctx2, atGate));
    expect(atGate.leapEnd).toBe(0);
    expect(atGate.backstepTick).toBe(0);
  });

  it('side 1 hops toward its own gate too', () => {
    const sim = arena({ content: QUIET });
    const peb = devSpawn(sim, 1, 'pebbler', { p: 600 }).id;
    devSpawn(sim, 0, 'training_dummy', { p: at(640) });
    const ev = stepN(sim, 8);
    expect(ofKind(ev, 'backstep')).toEqual([expect.objectContaining({ id: peb, fromX: at(600) * 1000, toX: at(540) * 1000 })]);
    expect(pLu(sim, peb)).toBe(540);
  });
});

describe('Backstep: squads, hashing and the switch (A18.17.17)', () => {
  it('each squad member hops on its own', () => {
    const sim = arena({ content: QUIET });
    const a = devSpawn(sim, 0, 'pebbler', { p: 600 }).id;
    const b = devSpawn(sim, 0, 'pebbler', { p: 500 }).id;
    const dum = devSpawn(sim, 1, 'training_dummy', { p: at(640) }).id;
    let ev = stepN(sim, 1);
    expect(ofKind(ev, 'backstep').map((e) => e.id)).toEqual([a]);
    stepN(sim, 6);
    // the dummy closes in on the second one: only it hops (the first is on its cooldown and out of reach)
    rt(sim, dum).x = 540000;
    ev = stepN(sim, 1);
    expect(ofKind(ev, 'backstep').map((e) => e.id)).toEqual([b]);
  });

  it('the cooldown and the hop are hashed on Backstep troops only', () => {
    const sim = arena({ content: QUIET });
    const ctx = simCtx(sim);
    const peb = rt(sim, devSpawn(sim, 0, 'pebbler', { p: 600 }).id);
    const bow = rt(sim, devSpawn(sim, 0, 'longbowman', { p: 400 }).id);
    expect(peb.backstepTick).toBe(0);
    expect(bow.backstepTick).toBeUndefined();
    const h0 = hashState(ctx.s);
    peb.backstepTick = 7;
    expect(hashState(ctx.s)).not.toBe(h0);
    peb.backstepTick = 0;
    peb.leapTo = 123;
    expect(hashState(ctx.s)).not.toBe(h0);
    // a troop without the ability: its leap target is not part of the hash (as before drop 2)
    peb.leapTo = 0;
    bow.leapTo = 456;
    expect(hashState(ctx.s)).toBe(h0);
  });

  it('without the field the same troop never hops', () => {
    const sim = arena({ content: PLAIN });
    const peb = devSpawn(sim, 0, 'pebbler', { p: 600 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: at(640) });
    const ev = stepN(sim, 60);
    expect(ofKind(ev, 'backstep')).toHaveLength(0);
    expect(rt(sim, peb).backstepTick).toBeUndefined();
    expect(pLu(sim, peb)).toBe(600);
    expect(simCtx(sim).rules.units.pebbler?.sig2b).toBeNull();
  });
});
