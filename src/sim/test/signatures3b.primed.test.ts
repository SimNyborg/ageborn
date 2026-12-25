/**
 * Primed (signatures drop 3, DESIGN A18.17.18; PLAN-3 6.3 item 6): one helper over the existing timers says when a
 * primed card's cycle is ready; the sim emits `primed { id, on }` at the end of step 7 when it flips, and the
 * observation's `units[].primed` says what the last event said. The five cards: the EMP Saboteur, the Clock Titan, the
 * Sky Hermit, the Dive Bomber and the Strafer (their dive search is SIM-A3's; here their timers are set by hand).
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, CompiledContent, Sim, SimEvent, UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { primedReady } from '../primed';
import { anyPrimed } from '../sig3bRules';
import { unitRules } from '../units';
import { arena, sideConfig } from './helpers';
import { rt } from './sigHelpers';
import { all, EMP_SWITCH, evs, facing, HERMIT_PULSE, primedSig, sig3bFixture, still, withAbility } from './signatures3bHelpers';

const dive = (shape: 'bomb' | 'strafe'): AbilityDef => ({
  kind: 'dive',
  everyMs: shape === 'bomb' ? 6000 : 8000,
  searchLu: shape === 'bomb' ? 300 : 200,
  minTargets: 2,
  telegraphMs: 2000,
  shape,
  halfLu: shape === 'bomb' ? 50 : 60,
  damage: shape === 'bomb' ? 170 : 70,
  dmgType: shape === 'bomb' ? 'blast' : 'laser',
  maxTargets: shape === 'bomb' ? 6 : 4,
  sideLockoutMs: 2000,
  ...(shape === 'bomb' ? { escortLu: 60 } : {}),
});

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

  it('the Dive Bomber and the Strafer: their cooldown and the side lockout (set by hand until the dive search lands)', () => {
    const sim = sim2(PRIMED);
    const ctx = simCtx(sim);
    const bomber = devSpawn(sim, 0, 'gyrocopter', { p: 300 }).id;
    const strafer = devSpawn(sim, 0, 'balloon_admiral', { p: 320 }).id;
    let ev = stepN(sim, 1);
    const t0 = sim.state.tick;
    expect(evs(ev, 'primed').map((e) => [e.id, e.on])).toEqual([
      [bomber, true],
      [strafer, true],
    ]);
    // the bomber locks a point: its cooldown and its side's lockout start
    rt(sim, bomber).diveReadyTick = t0 + 120;
    ctx.s.sides[0].diveLockTick = t0 + 40;
    ev = stepN(sim, 1);
    expect(evs(ev, 'primed').map((e) => [e.id, e.on])).toEqual([
      [bomber, false],
      [strafer, false],
    ]);
    expect(seen(sim, bomber, 0) || seen(sim, strafer, 0)).toBe(false);
    // the lockout ends: the strafer is ready again, the bomber waits for its own cooldown
    stepN(sim, t0 + 39 - sim.state.tick);
    expect(evs(stepN(sim, 1), 'primed').map((e) => [e.id, e.on, e.tick])).toEqual([[strafer, true, t0 + 40]]);
    stepN(sim, t0 + 119 - sim.state.tick);
    expect(evs(stepN(sim, 1), 'primed').map((e) => [e.id, e.on, e.tick])).toEqual([[bomber, true, t0 + 120]]);
    expect(seen(sim, bomber) && seen(sim, strafer)).toBe(true);
    // the other side's lockout is not this side's
    ctx.s.sides[1].diveLockTick = sim.state.tick + 40;
    expect(evs(stepN(sim, 1), 'primed')).toEqual([]);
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
    for (let t = 0; t < 2400 && !sim.state.outcome; t += 1) {
      if (t % 40 === 0) {
        const k = t / 40;
        // walking fighters, so the lane fills, cycles fire and troops die
        for (const side of [0, 1] as const) {
          const card = cards[(k + side * 2) % cards.length] as string;
          devSpawn(sim, side, card, { p: 150 + ((k * 37) % 300) });
        }
        // the divers' cooldowns tick by hand (no dive search yet)
        for (const u of simCtx(sim).s.units) if (u.diveReadyTick !== undefined && (k + u.id) % 3 === 0) u.diveReadyTick = sim.state.tick + 30;
      }
      const ev = stepN(sim, 1);
      deaths += evs(ev, 'died').length;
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
  });
});
