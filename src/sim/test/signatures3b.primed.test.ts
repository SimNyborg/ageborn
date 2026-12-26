/**
 * Primed (signatures drop 3, DESIGN A18.17.18; PLAN-3 6.3 item 6): one helper over the existing timers says when a
 * primed card's cycle is ready; the sim emits `primed { id, on }` at the end of step 7 when it flips, and the
 * observation's `units[].primed` says what the last event said. The five cards: the EMP Saboteur, the Clock Titan, the
 * Sky Hermit, the Dive Bomber and the Strafer (their dive search and lock are SIM-A3's `systems/dive.ts`).
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Sim, SimEvent, UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { primedReady } from '../primed';
import { anyPrimed } from '../sig3bRules';
import { unitRules } from '../units';
import { arena, sideConfig, stun } from './helpers';
import { rt } from './sigHelpers';
import { all, dive, EMP_SWITCH, evs, facing, HERMIT_PULSE, primedSig, sig3bFixture, still, withAbility } from './signatures3bHelpers';

/**
 * The five primed cards on fixture bodies: the EMP Saboteur (its own), the Clock Titan (its own Time Stop), the Sky
 * Hermit (the Ursa Paladin's body with the pulse), the Dive Bomber (the Gyrocopter's) and the Strafer (the Balloon
 * Admiral's). All still.
 */
function primedFixture(walk: boolean): CompiledContent {
  const base = walk ? (u: UnitDef): UnitDef => u : still;
  return sig3bFixture({
    units: {
      emp_saboteur: all(base, withAbility(EMP_SWITCH), primedSig),
      chrono_titan: all(base, primedSig),
      ursa_paladin: all(base, withAbility(HERMIT_PULSE), primedSig),
      gyrocopter: all(base, withAbility(dive('bomb')), primedSig),
      balloon_admiral: all(base, withAbility(dive('strafe')), primedSig),
      bonker: base,
    },
  });
}
const PRIMED = primedFixture(false);
/** The same, walking (the scripted battle). */
const PRIMED_WALK = primedFixture(true);
/** The same bodies without `primed`. */
const UNPRIMED = sig3bFixture({ units: { emp_saboteur: all(still, withAbility(EMP_SWITCH)), chrono_titan: still, bonker: still } });

const sim2 = (c: CompiledContent): Sim => arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });

const primedEv = (ev: readonly SimEvent[], id: number) => evs(ev, 'primed').filter((e) => e.id === id);
const seen = (sim: Sim, id: number, side: 0 | 1 = 1) => sim.observe(side).units.find((u) => u.id === id)?.primed === true;

/** Spawns `card` on side 0 at p 300, steps once; then runs `ticks` more with a foe walked in on `foeAt`, logging flips. */
function cycle(card: string, every: number): { id: number; flips: [number, boolean][]; spawnTick: number; fireTick: number } {
  const sim = sim2(PRIMED);
  const id = devSpawn(sim, 0, card, { p: 300 }).id;
  const spawnTick = sim.state.tick + 1;
  const flips: [number, boolean][] = [];
  const log = (ev: readonly SimEvent[]) => {
    for (const e of primedEv(ev, id)) flips.push([e.tick, e.on]);
    expect(seen(sim, id), `tick ${sim.state.tick}`).toBe(flips.length > 0 && flips[flips.length - 1]![1]);
  };
  log(stepN(sim, 1));
  stepN(sim, 5);
  // a foe comes close: the cycle fires
  const foe = devSpawn(sim, 1, 'bonker', { p: facing(sim, id, 'bonker', 40) }).id;
  let fireTick = -1;
  for (let i = 0; i < every + 5; i += 1) {
    const ev = stepN(sim, 1);
    if (fireTick < 0 && evs(ev, 'abilityUsed').some((e) => e.id === id)) {
      fireTick = sim.state.tick;
      // the foe leaves, so the cycle waits once it is ready again (a foe still close would fire it on that very tick)
      rt(sim, foe).hp = 0;
    }
    log(ev);
  }
  return { id, flips, spawnTick, fireTick };
}

describe('primed: the cycles that wait for enemies (A18.17.18)', () => {
  for (const [card, every, name] of [
    ['emp_saboteur', 160, 'the EMP Saboteur (8 s)'],
    ['chrono_titan', 300, 'the Clock Titan (15 s)'],
    ['ursa_paladin', 280, 'the Sky Hermit (14 s)'],
  ] as const) {
    it(`${name}: on at spawn, off on the tick it fires, on again when its timer is up; the observation agrees`, () => {
      const r = cycle(card, every);
      expect(r.fireTick).toBeGreaterThan(r.spawnTick);
      expect(r.flips).toEqual([
        [r.spawnTick, true],
        [r.fireTick, false],
        [r.fireTick + every, true],
      ]);
    });
  }

  it('the Dive Bomber and the Strafer: a real dive turns both off (cooldown, side lockout), each comes back on its own timer', () => {
    const sim = sim2(PRIMED);
    const bomber = devSpawn(sim, 0, 'gyrocopter', { p: 300 }).id;
    const strafer = devSpawn(sim, 0, 'balloon_admiral', { p: 320 }).id;
    const flips: [number, number, boolean][] = [];
    const log = (ev: readonly SimEvent[]) => {
      for (const e of evs(ev, 'primed')) flips.push([e.tick, e.id, e.on]);
      for (const id of [bomber, strafer]) {
        const last = flips.filter((f) => f[1] === id).pop();
        expect(seen(sim, id, 0), `unit ${id} tick ${sim.state.tick}`).toBe(last !== undefined && last[2]);
      }
    };
    log(stepN(sim, 1));
    const t0 = sim.state.tick;
    expect(flips).toEqual([
      [t0, bomber, true],
      [t0, strafer, true],
    ]);
    // three standing enemies within both divers' reach: the bomber (lower id) locks first, its side's lockout holds the strafer
    const foes = [40, 60, 80].map((gap) => {
      const id = devSpawn(sim, 1, 'bonker', { p: facing(sim, bomber, 'bonker', gap) }).id;
      stun(sim, id, 400);
      return id;
    });
    let lock = -1;
    for (let i = 0; i < 300; i += 1) {
      const ev = stepN(sim, 1);
      const d = evs(ev, 'dive').filter((e) => e.phase === 'telegraph');
      if (d.length > 0) {
        expect(lock).toBe(-1);
        expect(d.map((e) => e.id)).toEqual([bomber]);
        lock = sim.state.tick;
        // the crowd leaves, so nothing is left for the strafer when the lockout ends
        for (const id of foes) rt(sim, id).hp = 0;
      }
      log(ev);
    }
    expect(lock).toBeGreaterThan(t0);
    expect(lock % 5).toBe(0);
    expect(rt(sim, bomber).diveReadyTick).toBe(lock + 120);
    expect(simCtx(sim).s.sides[0].diveLockTick).toBe(lock + 40);
    expect(flips.slice(2)).toEqual([
      [lock, bomber, false],
      [lock, strafer, false],
      [lock + 40, strafer, true],
      [lock + 120, bomber, true],
    ]);
    // the other side's lockout is not this side's
    simCtx(sim).s.sides[1].diveLockTick = sim.state.tick + 40;
    expect(evs(stepN(sim, 1), 'primed')).toEqual([]);
  });

  it('a diver whose cooldown is up but finds no crowd stays primed (the search waits, the timers say ready)', () => {
    const sim = sim2(PRIMED);
    const bomber = devSpawn(sim, 0, 'gyrocopter', { p: 300 }).id;
    stepN(sim, 1);
    // one standing enemy is under `minTargets` (2): no lock, no cooldown, no flip
    const foe = devSpawn(sim, 1, 'bonker', { p: facing(sim, bomber, 'bonker', 40) }).id;
    stun(sim, foe, 400);
    const ev = stepN(sim, 100);
    expect(evs(ev, 'dive')).toEqual([]);
    expect(evs(ev, 'primed')).toEqual([]);
    expect(seen(sim, bomber, 0)).toBe(true);
  });

  it('a cycle that comes back with a foe still close fires on that very tick: no flip, no glint', () => {
    const sim = sim2(PRIMED);
    const id = devSpawn(sim, 0, 'emp_saboteur', { p: 300 }).id;
    stepN(sim, 1);
    devSpawn(sim, 1, 'bonker', { p: facing(sim, id, 'bonker', 40) });
    const ev = stepN(sim, 170);
    const fires = evs(ev, 'abilityUsed').filter((e) => e.id === id).map((e) => e.tick);
    expect(fires).toHaveLength(2);
    expect(fires[1]! - fires[0]!).toBe(160);
    expect(primedEv(ev, id).map((e) => [e.tick, e.on])).toEqual([[fires[0], false]]);
  });

  it('a stunned card whose timer is up stays primed (timers only)', () => {
    const sim = sim2(PRIMED);
    const id = devSpawn(sim, 0, 'emp_saboteur', { p: 300 }).id;
    stepN(sim, 1);
    const u = rt(sim, id);
    u.statuses.push({ kind: 'stun', magnitudeBp: 10000, untilTick: sim.state.tick + 20, amount: 0, frozen: false, sourceId: 0 });
    expect(evs(stepN(sim, 10), 'primed')).toEqual([]);
    expect(primedReady(simCtx(sim), u, unitRules(simCtx(sim), u))).toBe(true);
    expect(seen(sim, id)).toBe(true);
  });

  it('a primed card that dies leaves without an event; the observation drops it', () => {
    const sim = sim2(PRIMED);
    const id = devSpawn(sim, 0, 'emp_saboteur', { p: 300 }).id;
    stepN(sim, 1);
    rt(sim, id).hp = 0;
    const ev = stepN(sim, 2);
    expect(evs(ev, 'primed')).toEqual([]);
    expect(sim.observe(0).units.some((u) => u.id === id)).toBe(false);
    expect(simCtx(sim).primedOn?.has(id) ?? false).toBe(false);
  });

  it('cards without `primed` emit nothing and carry no flag, though their cycles run', () => {
    expect(anyPrimed(simCtx(sim2(UNPRIMED)).rules)).toBe(false);
    const sim = sim2(UNPRIMED);
    const a = devSpawn(sim, 0, 'emp_saboteur', { p: 300 }).id;
    devSpawn(sim, 0, 'chrono_titan', { p: 280 });
    stepN(sim, 1);
    devSpawn(sim, 1, 'bonker', { p: facing(sim, a, 'bonker', 40) });
    const ev = stepN(sim, 400);
    expect(evs(ev, 'abilityUsed').length).toBeGreaterThanOrEqual(2);
    expect(evs(ev, 'primed')).toEqual([]);
    for (const side of [0, 1] as const) for (const u of sim.observe(side).units) expect(u.primed).toBeUndefined();
    expect(simCtx(sim).primedOn).toBeUndefined();
  });
});

describe('primed: the event and the observation agree on every tick of a scripted battle', () => {
  it('for both sides, through spawns, cycles, stuns and deaths', () => {
    const sim = sim2(PRIMED_WALK);
    const cards = ['emp_saboteur', 'chrono_titan', 'ursa_paladin', 'gyrocopter', 'balloon_admiral', 'bonker'];
    const last = new Map<number, boolean>();
    let flips = 0;
    let checked = 0;
    let deaths = 0;
    let dives = 0;
    for (let t = 0; t < 2400 && !sim.state.outcome; t += 1) {
      if (t % 40 === 0) {
        const k = t / 40;
        // walking fighters, so the lane fills, cycles fire and troops die
        for (const side of [0, 1] as const) {
          const card = cards[(k + side * 2) % cards.length] as string;
          devSpawn(sim, side, card, { p: 150 + ((k * 37) % 300) });
        }
      }
      const ev = stepN(sim, 1);
      deaths += evs(ev, 'died').length;
      dives += evs(ev, 'dive').filter((e) => e.phase === 'telegraph').length;
      for (const e of evs(ev, 'primed')) {
        expect(last.get(e.id) === true, `double event for ${e.id} at ${e.tick}`).toBe(!e.on);
        last.set(e.id, e.on);
        flips += 1;
      }
      for (const side of [0, 1] as const) {
        for (const u of sim.observe(side).units) {
          expect(u.primed === true, `unit ${u.id} tick ${sim.state.tick}`).toBe(last.get(u.id) === true);
          checked += 1;
        }
      }
    }
    expect(flips).toBeGreaterThan(40);
    expect(checked).toBeGreaterThan(20000);
    expect(deaths).toBeGreaterThan(10);
    // the divers lock real points (the dive search), so their flips come from real cooldowns and lockouts
    expect(dives).toBeGreaterThan(0);
  });
});
