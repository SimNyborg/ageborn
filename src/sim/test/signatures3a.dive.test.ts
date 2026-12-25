/**
 * Dive (signatures drop 3, DESIGN A18.17.18; SIM-A3): a ready diver locks the point among standing enemy ground troops
 * with the biggest crowd within its half width, flies there during the telegraph and lands a delayed impact on the
 * locked x (a bomb's splash or a strafe's line), unless it is dead, stunned or under a running enemy air-hitting power
 * on the landing tick. On the Dive Bomber's (bomb, 170, half 50, cap 6, escort 60) and the merged Future Star Fighter's
 * (strafe, 70, half 60, cap 4) starting rows typed into the fixture.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent, UnitDef } from '@/contracts';
import { BP, PPM } from '@/core';
import { devMove, devPlaceFort, devSetGold, devSetPower, devSpawn, simCtx, stepN } from '../debug';
import { unitSpeed } from '../systems/movement';
import { castPower } from '../systems/powers';
import { unitRules } from '../units';
import { arena, ofKind, sideConfig, stun } from './helpers';
import { hold, rt } from './sigHelpers';
import { sig3aFixture } from './signatures3aHelpers';

const c = sig3aFixture();
/** The bomb without its escort rule, so a lone diver flies out to the troops it is tested on. */
const free = sig3aFixture({ units: { dive_bomber: (u: UnitDef) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'dive' ? { ...a, escortLu: undefined } : a)) }) } });

const lane = (content = free): Sim => arena({ content, sides: [sideConfig(content, { plan: { warPath: 9 } }), sideConfig(content, { isBot: true, plan: { warPath: 9 } })] });

/** Own-frame p (lu) of world x (lu) for a side. */
const pAt = (side: 0 | 1, x: number): number => (side === 0 ? x : 2000 - x);

/** A troop at world x (lu) that stands still there (stunned: standing, it neither moves nor fights). */
function standAt(sim: Sim, side: 0 | 1, card: string, x: number, o: { summoned?: boolean } = {}): number {
  const id = devSpawn(sim, side, card, { p: pAt(side, x), ...(o.summoned ? { summoned: true } : {}) }).id;
  stun(sim, id, 5000);
  return id;
}

/** A diver of side 0 placed at world x (lu) on the tick before the next search (ticks 5, 10, ...). */
function diverAt(sim: Sim, card: string, x: number, side: 0 | 1 = 0): number {
  const id = devSpawn(sim, side, card, { p: pAt(side, x) }).id;
  return id;
}

/** Steps to the tick before the next search tick and puts the diver at x, so the search reads it there. */
function toSearch(sim: Sim, diver: number, x: number, side: 0 | 1 = 0): void {
  const t = sim.state.tick;
  const next = (Math.trunc(t / 5) + 1) * 5;
  stepN(sim, next - t - 1);
  devMove(sim, diver, pAt(side, x));
}

const dives = (ev: readonly SimEvent[]): (SimEvent & { e: 'dive' })[] => ofKind(ev, 'dive');
const hitsBy = (ev: readonly SimEvent[], by: number): (SimEvent & { e: 'hit' })[] => ofKind(ev, 'hit').filter((h) => h.sourceId === by && h.sourceKind === 'ability');

describe('Dive: the point', () => {
  it('locks the standing troop with the biggest crowd within its half width, ties to the troop nearer the diver', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 900);
    standAt(sim, 1, 'rifleman', 1000);
    standAt(sim, 1, 'rifleman', 1020);
    const g = [1100, 1120, 1140].map((x) => standAt(sim, 1, 'rifleman', x));
    toSearch(sim, d, 900);
    const ev = stepN(sim, 1);
    const tele = dives(ev);
    // 1100, 1120 and 1140 each have all three within 50 lu: the one nearest the diver
    expect(tele).toEqual([{ e: 'dive', id: d, phase: 'telegraph', shape: 'bomb', x: 1_100_000, halfLu: 50, impactTick: sim.state.tick + 40, tick: sim.state.tick }]);
    const u = rt(sim, d);
    expect(u.diveAt).toEqual({ x: 1_100_000, tick: sim.state.tick + 40 });
    expect(u.diveReadyTick).toBe(sim.state.tick + 120);
    expect(simCtx(sim).s.sides[0].diveLockTick).toBe(sim.state.tick + 40);
    // the observation shows the locked point to both sides, in each one's own frame
    expect(sim.observe(0).units.find((x) => x.id === d)?.diving).toEqual({ p: 1_100_000, halfLu: 50, impactTick: sim.state.tick + 40 });
    expect(sim.observe(1).units.find((x) => x.id === d)?.diving).toEqual({ p: 900_000, halfLu: 50, impactTick: sim.state.tick + 40 });
    expect(g).toHaveLength(3);
  });

  it('breaks a tie in distance by the lower id', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 1000);
    const r1 = standAt(sim, 1, 'rifleman', 1060);
    standAt(sim, 1, 'rifleman', 1100);
    standAt(sim, 1, 'rifleman', 900);
    const l2 = standAt(sim, 1, 'rifleman', 940);
    toSearch(sim, d, 1000);
    const ev = stepN(sim, 1);
    expect(r1).toBeLessThan(l2);
    expect(dives(ev).map((e) => e.x)).toEqual([1_060_000]);
  });

  it('never dives a marching wave and starts no cooldown for it', () => {
    const sim = lane(sig3aFixture({ units: { star_fighter: (u: UnitDef) => ({ ...u, attacks: [] }) } }));
    const d = diverAt(sim, 'star_fighter', 1000);
    for (const x of [1080, 1100, 1120]) devSpawn(sim, 1, 'trench_raider', { p: pAt(1, x) });
    const ev = stepN(sim, 30);
    expect(dives(ev)).toHaveLength(0);
    expect(rt(sim, d).diveReadyTick).toBe(0);
    expect(rt(sim, d).diveAt).toBeUndefined();
  });

  it('counts troops that fight, hold or are blocked', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 1600);
    hold(sim, 1);
    // held behind side 1's Hold flag (p 320 = x 1680), and blocked behind them
    for (const x of [1700, 1730]) devSpawn(sim, 1, 'rifleman', { p: pAt(1, x) });
    stepN(sim, 3);
    toSearch(sim, d, 1600);
    const ev = stepN(sim, 1);
    expect(dives(ev).map((e) => e.phase)).toEqual(['telegraph']);
  });

  it('counts a fighting pair', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 900);
    for (const x of [1000, 1010]) devSpawn(sim, 1, 'trench_raider', { p: pAt(1, x) });
    for (const x of [985, 975]) devSpawn(sim, 0, 'trench_raider', { p: pAt(0, x) });
    stepN(sim, 3);
    toSearch(sim, d, 900);
    const ev = stepN(sim, 1);
    expect(dives(ev).map((e) => e.phase)).toEqual(['telegraph']);
  });

  it('needs minTargets standing troops within the half width: one alone is no dive and no cooldown', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 900);
    standAt(sim, 1, 'rifleman', 1000);
    standAt(sim, 1, 'rifleman', 1060);
    const ev = stepN(sim, 30);
    expect(dives(ev)).toHaveLength(0);
    expect(rt(sim, d).diveReadyTick).toBe(0);
  });

  it('only looks within its search distance', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 600);
    standAt(sim, 1, 'rifleman', 1000);
    standAt(sim, 1, 'rifleman', 1010);
    toSearch(sim, d, 600);
    expect(dives(stepN(sim, 1))).toHaveLength(0);
    toSearch(sim, d, 700);
    expect(dives(stepN(sim, 1)).map((e) => e.x)).toEqual([1_000_000]);
  });

  it('counts summons and decoys, never forts, air or underground troops', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 900);
    standAt(sim, 1, 'rifleman', 1000);
    devPlaceFort(sim, 1, 'palisade', { p: pAt(1, 1010), done: true });
    standAt(sim, 1, 'gyrocopter', 1020);
    const under = standAt(sim, 1, 'rifleman', 1030);
    rt(sim, under).tunnel = { phase: 'under', untilTick: 0 };
    toSearch(sim, d, 900);
    rt(sim, under).tunnel = { phase: 'under', untilTick: 0 };
    expect(dives(stepN(sim, 1))).toHaveLength(0);
    // a summoned decoy beside the rifleman makes two
    standAt(sim, 1, 'rifleman', 1040, { summoned: true });
    stepN(sim, 1);
    toSearch(sim, d, 900);
    rt(sim, under).tunnel = { phase: 'under', untilTick: 0 };
    expect(dives(stepN(sim, 1)).map((e) => e.phase)).toEqual(['telegraph']);
  });

  it('does not count a troop that landed from a leap in the last movement step, and counts it after', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 900);
    standAt(sim, 1, 'rifleman', 1000);
    const cat = standAt(sim, 1, 'sabertooth', 1010);
    toSearch(sim, d, 900);
    // the Sabertooth's pounce (0.5 s = 10 ticks) ended in the movement step of the tick before this search
    const u = rt(sim, cat);
    const ticks = simCtx(sim).rules.units.sabertooth?.pounce?.leapTicks ?? 0;
    expect(ticks).toBe(10);
    u.leapFrom = u.x - 50_000;
    u.leapTo = u.x;
    u.leapStart = sim.state.tick - ticks;
    u.leapEnd = 0;
    expect(dives(stepN(sim, 1))).toHaveLength(0);
    toSearch(sim, d, 900);
    expect(dives(stepN(sim, 1)).map((e) => e.phase)).toEqual(['telegraph']);
  });

  it('picks the same point whatever order the troops were made in', () => {
    const run = (order: readonly number[]): number[] => {
      const sim = lane();
      const d = diverAt(sim, 'dive_bomber', 900);
      for (const x of order) standAt(sim, 1, 'rifleman', x);
      toSearch(sim, d, 900);
      return dives(stepN(sim, 1)).map((e) => e.x);
    };
    const xs = [1000, 1030, 1150, 1170, 1190, 1210];
    const a = run(xs);
    // 1170 and 1190 each have four within 50 lu: the one nearer the diver
    expect(a).toEqual([1_170_000]);
    expect(run([...xs].reverse())).toEqual(a);
  });

  it('waits while its side’s lockout runs: a second diver locks 2.0 s after the first', () => {
    const sim = lane();
    const a = diverAt(sim, 'dive_bomber', 900);
    const b = diverAt(sim, 'dive_bomber', 900);
    for (const x of [1000, 1010, 1100, 1110]) standAt(sim, 1, 'rifleman', x);
    const ev = stepN(sim, 60);
    const tele = dives(ev).filter((e) => e.phase === 'telegraph');
    expect(tele.map((e) => e.id)).toEqual([a, b]);
    expect((tele[1]?.tick ?? 0) - (tele[0]?.tick ?? 0)).toBe(40);
    // the other side's divers are not held by this side's lockout
    expect(simCtx(sim).s.sides[1].diveLockTick).toBe(0);
  });
});

describe('Dive: the flight and the landing', () => {
  it('flies to the locked x, fires nothing, and lands on it with the bomb', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 800);
    const t = [1000, 1010, 1030].map((x) => standAt(sim, 1, 'rifleman', x));
    toSearch(sim, d, 800);
    const lock = stepN(sim, 1);
    const tele = dives(lock)[0];
    if (!tele) throw new Error('no lock');
    const fly = stepN(sim, tele.impactTick - sim.state.tick - 1);
    // over the point on the landing tick, whatever its speed
    expect(rt(sim, d).x).toBe(tele.x);
    expect(ofKind([...lock, ...fly], 'attackStarted').filter((e) => e.id === d)).toHaveLength(0);
    const land = stepN(sim, 1);
    expect(dives(land).map((e) => [e.phase, e.x, e.tick])).toEqual([['strike', tele.x, tele.impactTick]]);
    expect(rt(sim, d).diveAt).toBeUndefined();
    const hits = hitsBy(land, d);
    // the primary is the troop nearest the point; the rest take the secondary share
    const sec = Math.trunc((17000 * simCtx(sim).econ.areaSecondaryBp) / BP);
    expect(hits.map((h) => [h.targetId, h.damage, h.dmgType])).toEqual([
      [t[0], 17000, 'blast'],
      [t[1], sec, 'blast'],
      [t[2], sec, 'blast'],
    ]);
  });

  it('lands on the locked x: a troop that leaves the circle is missed, one pulled into it is hit', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 800);
    const [a, b] = [1000, 1010].map((x) => standAt(sim, 1, 'rifleman', x));
    const late = standAt(sim, 1, 'rifleman', 1200);
    toSearch(sim, d, 800);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele || a === undefined || b === undefined) throw new Error('no lock');
    devMove(sim, b, pAt(1, 1100));
    devMove(sim, late, pAt(1, 1040));
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    expect(hitsBy(land, d).map((h) => h.targetId)).toEqual([a, late]);
  });

  it('strafes a line: every troop within the half width takes the full damage, nearest first, capped', () => {
    const sim = lane(c);
    const d = diverAt(sim, 'star_fighter', 900);
    const ids = [1000, 1020, 1045, 970, 1055, 1061].map((x) => standAt(sim, 1, 'trench_raider', x));
    toSearch(sim, d, 900);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    expect(tele).toMatchObject({ shape: 'strafe', halfLu: 60 });
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    const hits = hitsBy(land, d);
    expect(hits.every((h) => h.damage === 7000 && h.dmgType === 'laser')).toBe(true);
    expect(hits).toHaveLength(4);
    // the point is 1020 (all six within 60 of it); the four nearest it are hit, nearest first
    const at = (id: number | undefined): number => Math.abs(rt(sim, id ?? 0).x - tele.x);
    const order = hits.map((h) => at(h.targetId));
    expect([...order].sort((x, y) => x - y)).toEqual(order);
    expect(ids).toHaveLength(6);
  });

  it('caps the bomb at maxTargets, nearest the point first', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 800);
    for (const x of [1000, 1005, 1010, 1015, 1020, 1025, 1030, 1035]) standAt(sim, 1, 'rifleman', x);
    toSearch(sim, d, 800);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    const hits = hitsBy(land, d);
    expect(hits).toHaveLength(6);
    expect(hits.filter((h) => h.damage === 17000)).toHaveLength(1);
  });

  it('touches forts and ground troops only, never air or underground troops', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 800);
    const a = standAt(sim, 1, 'rifleman', 1000);
    standAt(sim, 1, 'rifleman', 1010);
    const air = standAt(sim, 1, 'gyrocopter', 1005);
    const fort = devPlaceFort(sim, 1, 'palisade', { p: pAt(1, 1020), done: true });
    const under = standAt(sim, 1, 'rifleman', 1015);
    toSearch(sim, d, 800);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    stepN(sim, tele.impactTick - sim.state.tick - 1);
    rt(sim, under).tunnel = { phase: 'under', untilTick: 0 };
    const hits = hitsBy(stepN(sim, 1), d).map((h) => h.targetId);
    expect(hits).toContain(a);
    expect(hits).toContain(fort);
    expect(hits).not.toContain(air);
    expect(hits).not.toContain(under);
  });

  it('credits kills to the diver as an ability', () => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 800);
    const a = standAt(sim, 1, 'rifleman', 1000);
    standAt(sim, 1, 'rifleman', 1010);
    toSearch(sim, d, 800);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    rt(sim, a).hp = 1000;
    const land = stepN(sim, tele.impactTick - sim.state.tick + 1);
    expect(ofKind(land, 'died').find((e) => e.id === a)).toMatchObject({ killerId: d, killerCard: 'dive_bomber', killerKind: 'ability', killerSide: 0 });
  });
});

describe('Dive: spoiled', () => {
  const locked = (): { sim: Sim; d: number; tele: SimEvent & { e: 'dive' } } => {
    const sim = lane();
    const d = diverAt(sim, 'dive_bomber', 800);
    for (const x of [1000, 1010]) standAt(sim, 1, 'rifleman', x);
    toSearch(sim, d, 800);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    return { sim, d, tele };
  };

  it('is spoiled when the diver is dead on the landing tick', () => {
    const { sim, d, tele } = locked();
    rt(sim, d).hp = 0;
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    expect(dives(land).map((e) => [e.phase, e.id, e.x])).toEqual([['spoiled', d, tele.x]]);
    expect(ofKind(land, 'hit').filter((h) => h.sourceId === d)).toHaveLength(0);
    expect(simCtx(sim).s.delayed).toEqual([]);
  });

  it('is spoiled when the diver is stunned on the landing tick, and the cooldown stays spent', () => {
    const { sim, d, tele } = locked();
    stepN(sim, tele.impactTick - sim.state.tick - 3);
    stun(sim, d, 10);
    const land = stepN(sim, 3);
    expect(dives(land).map((e) => e.phase)).toEqual(['spoiled']);
    expect(hitsBy(land, d)).toHaveLength(0);
    expect(rt(sim, d).diveReadyTick).toBe(tele.tick + 120);
    expect(rt(sim, d).diveAt).toBeUndefined();
  });

  it('is spoiled by an air-hitting enemy power started on the diver before the landing', () => {
    const { sim, d, tele } = locked();
    stepN(sim, tele.impactTick - sim.state.tick - 11);
    const ctx = simCtx(sim);
    devSetGold(sim, 1, 1000);
    devSetPower(sim, 1, PPM, 'field');
    // the Hunter's Spear hits air: the strike locks the only side-0 unit, the diver
    expect(castPower(ctx, 1, 'field', undefined)).toBeNull();
    expect(ctx.s.casts[ctx.s.casts.length - 1]?.targetId).toBe(d);
    const land = stepN(sim, 11);
    expect(dives(land).map((e) => e.phase)).toEqual(['spoiled']);
  });

  it('is not spoiled by a stagger', () => {
    const { sim, d, tele } = locked();
    stepN(sim, 5);
    for (const a of rt(sim, d).attacks) a.impactTick = 0;
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    expect(dives(land).map((e) => e.phase)).toEqual(['strike']);
  });
});

describe('Dive: the escort', () => {
  it('keeps within escortLu of its side’s front, flies back when the front falls back, and to its gate when none is out', () => {
    const sim = lane(c);
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 20 }).id;
    const front = devSpawn(sim, 0, 'rifleman', { p: 500 }).id;
    stun(sim, front, 5000);
    const p = (id: number): number => rt(sim, id).x;
    stepN(sim, 200);
    // never more than 60 lu past the front-most ground troop
    expect(p(d)).toBe(p(front) + 60_000);
    devMove(sim, front, 300);
    stepN(sim, 1);
    // back at its speed
    const speed = unitSpeed(simCtx(sim), rt(sim, d), unitRules(simCtx(sim), rt(sim, d)));
    expect(speed).toBeGreaterThan(0);
    expect(p(d)).toBe(560_000 - speed);
    stepN(sim, 100);
    expect(p(d)).toBe(360_000);
    rt(sim, front).hp = 0;
    stepN(sim, 200);
    // its own gate (p 0) when none is out
    expect(p(d)).toBe(60_000);
  });

  it('leaves the escort line to dive, and returns to it after', () => {
    const sim = lane(c);
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 900 }).id;
    const front = devSpawn(sim, 0, 'rifleman', { p: 940 }).id;
    stun(sim, front, 5000);
    for (const x of [1150, 1160]) standAt(sim, 1, 'rifleman', x);
    const ev = stepN(sim, 10);
    const tele = dives(ev)[0];
    if (!tele) throw new Error('no lock');
    expect(tele.x).toBe(1_150_000);
    stepN(sim, tele.impactTick - sim.state.tick - 1);
    expect(rt(sim, d).x).toBe(1_150_000);
    stepN(sim, 60);
    expect(rt(sim, d).x).toBe(1_000_000);
  });
});

describe('Dive: both sides alike', () => {
  it('plays the same from either side (mirrored x, same ticks and damage)', () => {
    const run = (side: 0 | 1): string[] => {
      const sim = lane();
      const foe = side === 0 ? 1 : 0;
      const mx = (x: number): number => (side === 0 ? x : 2000 - x);
      const d = devSpawn(sim, side, 'dive_bomber', { p: 800 }).id;
      for (const x of [1000, 1010, 1100, 1120, 1130]) standAt(sim, foe, 'rifleman', mx(x));
      const ev = stepN(sim, 300);
      return ev
        .filter((e) => (e.e === 'dive' && e.id === d) || (e.e === 'hit' && e.sourceId === d))
        .map((e) => (e.e === 'dive' ? `${e.tick} ${e.phase} ${side === 0 ? e.x : 2_000_000 - e.x} ${e.impactTick}` : e.e === 'hit' ? `${e.tick} hit ${e.damage}` : ''));
    };
    const a = run(0);
    expect(a.some((s) => s.includes('strike'))).toBe(true);
    expect(run(1)).toEqual(a);
  });

  it('lands the same whatever order the divers and their targets were made in', () => {
    const run = (flip: boolean): string[] => {
      const sim = lane();
      const make = (): number => diverAt(sim, 'dive_bomber', 800);
      const troops = (): number[] => [1000, 1010, 1030].map((x) => standAt(sim, 1, 'rifleman', x));
      let d = 0;
      if (flip) {
        troops();
        d = make();
      } else {
        d = make();
        troops();
      }
      const ev = stepN(sim, 120);
      return ev.filter((e) => (e.e === 'dive' && e.id === d) || (e.e === 'hit' && e.sourceId === d)).map((e) => (e.e === 'dive' ? `${e.tick} ${e.phase} ${e.x}` : e.e === 'hit' ? `${e.tick} hit ${e.damage} ${e.x}` : ''));
    };
    const a = run(false);
    expect(a.some((x) => x.includes('strike'))).toBe(true);
    expect(run(true)).toEqual(a);
  });

  it('keeps twin divers on both sides a mirror image tick for tick', () => {
    const sim = lane(c);
    for (const s of [0, 1] as const) {
      // No troop fights another (the de-phase and the ranks' jitter part fighting twins on purpose, see
      // `signatures.mirror.test.ts`): each side's stunned pair stands under the other side's diver.
      devSpawn(sim, s, 'dive_bomber', { p: 300 });
      standAt(sim, s, 'rifleman', pAt(s, 1050));
      standAt(sim, s, 'rifleman', pAt(s, 1060));
    }
    const ctx = simCtx(sim);
    let locks = 0;
    for (let t = 0; t < 600; t += 1) {
      locks += dives(stepN(sim, 1)).filter((e) => e.phase === 'telegraph').length;
      const view = [0, 1].map((s) =>
        ctx.s.units.filter((u) => u.side === s).map((u) => `${u.card} ${u.hp} ${s === 0 ? u.x : 2_000_000 - u.x} ${u.diveAt ? (s === 0 ? u.diveAt.x : 2_000_000 - u.diveAt.x) : '-'}`),
      );
      expect(view[1]).toEqual(view[0]);
    }
    expect(locks).toBeGreaterThan(0);
  });
});
