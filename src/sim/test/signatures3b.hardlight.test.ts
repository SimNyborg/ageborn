/**
 * Hardlight Cover and the EMP switch (signatures drop 3, DESIGN A18.17.18; PLAN-3 6.3 item 1): an EMP pulse with
 * `hardlightOffMs` switches every enemy hardlight Cover troop in its radius off until that long later (the later end
 * wins, never shorter); in its own step 7 the switch zeroes the trooper's share and takes it out of the coverers, so a
 * shot landing that tick passes; while off the trooper holds no shield up and leaves its wall without the grace (its
 * partners keep theirs); it still fights and blocks raiders; it comes on again on the first tick ≥ its end; forts and
 * other stuns keep the built rules.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Sim, SimEvent } from '@/contracts';
import { devPlaceFort, devSpawn, simCtx, stepN } from '../debug';
import { FORM_NONE, FORM_WALL } from '../sigRules';
import { arena, sideConfig, stun } from './helpers';
import { rt } from './sigHelpers';
import { all, evs, facing, LINKS3, saboteur, shootNextTick, sig3bFixture, still, trooper, withAbility } from './signatures3bHelpers';

/** Footmen are Barrier Troopers, the EMP Saboteur switches hardlight off, Pulse Troopers shoot lasers (all still). */
const SWITCH = sig3bFixture({ units: { footman: trooper, emp_saboteur: saboteur(), pulse_trooper: still, rifleman: still }, links: LINKS3 });
/** The control: the same, but the EMP has no switch (the built pulse). */
const PLAIN = sig3bFixture({ units: { footman: trooper, emp_saboteur: still, pulse_trooper: still, rifleman: still }, links: LINKS3 });

/** The same, with the troopers mech, so the pulse also stuns them (the order strip, switch, stun shows). */
const SWITCH_MECH = sig3bFixture({
  units: { footman: all(trooper, (u) => ({ ...u, tags: [...u.tags.filter((t) => t !== 'bio'), 'mech'] })), emp_saboteur: saboteur(), pulse_trooper: still, rifleman: still },
  links: LINKS3,
});

const OFF = 60; // 3,000 ms

interface Scene {
  sim: Sim;
  /** Side-0 troopers, front first. */
  walls: number[];
  shooter: number;
}

/** Side-0 Barrier Troopers at the given p (front first), a side-1 Pulse Trooper out of range, after one tick. */
function scene(content: CompiledContent, ps: number[] = [300], o: { side?: 0 | 1 } = {}): Scene {
  const side = o.side ?? 0;
  const foe = side === 0 ? 1 : 0;
  const sim = arena({ content, sides: [sideConfig(content), sideConfig(content, { isBot: true })] });
  const walls = ps.map((p) => devSpawn(sim, side, 'footman', { p }).id);
  const shooter = devSpawn(sim, foe, 'pulse_trooper', { p: 1300 }).id;
  stepN(sim, 1);
  return { sim, walls, shooter };
}

/** Spawns a side-1 EMP Saboteur `gapLu` edge to edge ahead of unit `of` (side 0) and returns its id. */
function saboteurAt(sim: Sim, of: number, gapLu = 100, card = 'emp_saboteur'): number {
  const u = rt(sim, of);
  if (u.side === 0) return devSpawn(sim, 1, card, { p: facing(sim, of, card, gapLu) }).id;
  // the mirror: a side-0 Saboteur ahead of a side-1 trooper
  const ctx = simCtx(sim);
  const half = (ctx.rules.units[card]?.half ?? 0) / 1000;
  const p = (u.x - (ctx.rules.units[u.card]?.half ?? 0)) / 1000 - gapLu - half;
  return devSpawn(sim, 0, card, { p }).id;
}

const glancesBy = (ev: readonly SimEvent[], shooter: number) => evs(ev, 'glanced').filter((g) => g.sourceId === shooter);
const hitsBy = (ev: readonly SimEvent[], shooter: number, target: number) => evs(ev, 'hit').filter((h) => h.sourceId === shooter && h.targetId === target);

describe('the EMP switch: the pulse switches hardlight off (A18.17.18)', () => {
  it('a shot landing in the switch tick passes; the built EMP leaves the wall up', () => {
    const out: Record<string, { glances: number; dmg: number; ev: SimEvent[] }> = {};
    for (const [name, c] of [['switch', SWITCH], ['plain', PLAIN]] as const) {
      const { sim, walls, shooter } = scene(c);
      const w = walls[0] as number;
      saboteurAt(sim, w);
      shootNextTick(sim, shooter, w);
      const ev = stepN(sim, 1);
      out[name] = { glances: glancesBy(ev, shooter).length, dmg: hitsBy(ev, shooter, w)[0]?.damage ?? -1, ev };
    }
    expect(out.plain!.glances).toBe(1);
    expect(out.switch!.glances).toBe(0);
    expect(out.switch!.dmg).toBeGreaterThan(out.plain!.dmg);
    // 25% of the laser stopped by the plain wall: the switched one let all of it through
    expect(Math.round((out.plain!.dmg * 10000) / out.switch!.dmg)).toBe(7500);
    expect(evs(out.plain!.ev, 'hardlight')).toEqual([]);
  });

  it('emits `hardlight { on: false }` with its source and end, in order strip, switch, stun; the slot and the observation', () => {
    const { sim, walls } = scene(SWITCH);
    const w = walls[0] as number;
    const sab = saboteurAt(sim, w);
    const ev = stepN(sim, 1);
    const t = sim.state.tick;
    const used = ev.findIndex((e) => e.e === 'abilityUsed' && e.ability === 'emp');
    const sw = ev.findIndex((e) => e.e === 'hardlight');
    expect(used).toBeGreaterThanOrEqual(0);
    expect(sw).toBeGreaterThan(used);
    expect(ev[sw]).toEqual({ e: 'hardlight', id: w, on: false, by: sab, untilTick: t + OFF, tick: t });
    expect(rt(sim, w).coverOffUntil).toBe(t + OFF);
    expect(rt(sim, w).coverBp).toBe(0);
    expect(rt(sim, w).coverStops).toBe(0);
    expect(simCtx(sim).coverers[0]).not.toContain(rt(sim, w));
    const seen = (side: 0 | 1) => sim.observe(side).units.find((u) => u.id === w);
    expect(seen(0)?.coverOff).toBe(true);
    expect(seen(1)?.coverOff).toBe(true);
  });

  it('a mech trooper is switched before it is stunned (strip, switch, stun)', () => {
    const { sim, walls } = scene(SWITCH_MECH);
    const w = walls[0] as number;
    saboteurAt(sim, w);
    const ev = stepN(sim, 1);
    const used = ev.findIndex((e) => e.e === 'abilityUsed' && e.ability === 'emp');
    const sw = ev.findIndex((e) => e.e === 'hardlight' && e.id === w);
    const stunned = ev.findIndex((e) => e.e === 'statusApplied' && e.id === w && e.kind === 'stun');
    expect(used).toBeGreaterThanOrEqual(0);
    expect(sw).toBeGreaterThan(used);
    expect(stunned).toBeGreaterThan(sw);
  });

  it('is on again on the first tick ≥ its end, with no reboot delay', () => {
    const { sim, walls } = scene(SWITCH);
    const w = walls[0] as number;
    const sab = saboteurAt(sim, w);
    stepN(sim, 1);
    const t0 = sim.state.tick;
    // keep the Saboteur from pulsing again before the end (its 8 s cooldown is longer anyway)
    expect(rt(sim, sab).timers[0]).toBe(t0 + 160);
    const offTicks: number[] = [];
    const onEvents: number[] = [];
    while (sim.state.tick < t0 + OFF + 2) {
      const ev = stepN(sim, 1);
      if (rt(sim, w).coverBp === 0) offTicks.push(sim.state.tick);
      for (const e of evs(ev, 'hardlight')) {
        expect(e).toEqual({ e: 'hardlight', id: w, on: true, tick: sim.state.tick });
        onEvents.push(sim.state.tick);
      }
      const seen = sim.observe(1).units.find((u) => u.id === w);
      expect(seen?.coverOff === true, `tick ${sim.state.tick}`).toBe(sim.state.tick < t0 + OFF);
    }
    expect(offTicks[0]).toBe(t0 + 1);
    expect(offTicks[offTicks.length - 1]).toBe(t0 + OFF - 1);
    expect(offTicks).toHaveLength(OFF - 1);
    expect(onEvents).toEqual([t0 + OFF]);
    expect(rt(sim, w).coverBp).toBe(2500);
    // and a shot landing on the end tick glances again
    const { sim: s2, walls: w2, shooter: sh2 } = scene(SWITCH);
    saboteurAt(s2, w2[0] as number);
    stepN(s2, OFF);
    shootNextTick(s2, sh2, w2[0] as number);
    expect(glancesBy(stepN(s2, 1), sh2)).toHaveLength(1);
  });

  it('switches every hardlight trooper in the radius, and only those', () => {
    // fronts at p 380 and 370 (within 120 lu of the Saboteur), the back at 240 (out of it)
    const { sim, walls } = scene(SWITCH, [380, 370, 240]);
    saboteurAt(sim, walls[0] as number, 100);
    const ev = stepN(sim, 1);
    expect(evs(ev, 'hardlight').map((e) => e.id)).toEqual([walls[0], walls[1]]);
    expect(rt(sim, walls[2] as number).coverOffUntil).toBe(0);
  });

  it('two Saboteurs in one tick act in id order and do not stack; a later end wins and never shortens', () => {
    const c = sig3bFixture({
      units: { footman: trooper, emp_saboteur: saboteur(), photon_knight: all(still, withAbility({ kind: 'emp', everyMs: 2000, triggerRadius: 120, radius: 120, stunMs: 500, hardlightOffMs: 1000 })), pulse_trooper: still },
      links: LINKS3,
    });
    const { sim, walls } = scene(c);
    const w = walls[0] as number;
    const a = saboteurAt(sim, w, 100);
    const b = saboteurAt(sim, w, 90);
    let ev = stepN(sim, 1);
    const t0 = sim.state.tick;
    expect(evs(ev, 'hardlight')).toEqual([{ e: 'hardlight', id: w, on: false, by: Math.min(a, b), untilTick: t0 + OFF, tick: t0 }]);
    expect(rt(sim, w).coverOffUntil).toBe(t0 + OFF);
    // a short switch (1 s, every 2 s) pulses inside the long one: it never shortens it
    const k = saboteurAt(sim, w, 80, 'photon_knight');
    ev = stepN(sim, 1);
    expect(evs(ev, 'abilityUsed').filter((e) => e.id === k)).toHaveLength(1);
    expect(evs(ev, 'hardlight')).toEqual([]);
    expect(rt(sim, w).coverOffUntil).toBe(t0 + OFF);
    // ... until its own end lies later: then it moves the end on
    let moved: SimEvent | undefined;
    while (!moved && sim.state.tick < t0 + 200) moved = evs(stepN(sim, 1), 'hardlight').find((e) => !e.on);
    expect(moved).toMatchObject({ id: w, on: false, by: k });
    const t1 = sim.state.tick;
    expect(t1 + 20).toBeGreaterThan(t0 + OFF);
    expect(rt(sim, w).coverOffUntil).toBe(t1 + 20);
  });
});

describe('the EMP switch and the formation pass (A18.17.18)', () => {
  it('the switched trooper leaves its Shield Wall at once, without the grace; the wall re-forms without it', () => {
    const { sim, walls } = scene(SWITCH, [380, 340, 300]);
    const [front, mid, back] = walls as [number, number, number];
    for (const id of walls) expect(rt(sim, id).form).toBe(FORM_WALL);
    saboteurAt(sim, front, 100);
    stepN(sim, 1);
    // its own tick: the wall partners keep this tick's values
    expect(rt(sim, mid).coverBp).toBe(3500);
    const ev = stepN(sim, 1);
    expect(rt(sim, front).form).toBe(FORM_NONE);
    expect(rt(sim, front).graceUntil).toBeUndefined();
    expect(rt(sim, mid).form).toBe(FORM_WALL);
    expect(rt(sim, back).form).toBe(FORM_WALL);
    expect(evs(ev, 'unformed')).toEqual([{ e: 'unformed', side: 0, kind: 'shieldWall', ids: [front], tick: sim.state.tick }]);
    expect(evs(ev, 'formed')).toEqual([]);
    expect(simCtx(sim).coverers[0].map((u) => u.id)).toEqual([mid, back]);
  });

  it('its partner keeps its grace; the switched trooper rejoins when it comes on again', () => {
    const { sim, walls } = scene(SWITCH, [340, 300]);
    const [front, back] = walls as [number, number];
    saboteurAt(sim, front, 100);
    stepN(sim, 1);
    const t0 = sim.state.tick;
    stepN(sim, 1);
    expect(rt(sim, front).form).toBe(FORM_NONE);
    // the partner: alone, but in its 10-tick grace (A18.17.5, F1)
    expect(rt(sim, back).form).toBe(FORM_WALL);
    expect(rt(sim, back).coverBp).toBe(3500);
    stepN(sim, 10);
    expect(rt(sim, back).form).toBe(FORM_NONE);
    expect(rt(sim, back).coverBp).toBe(2500);
    stepN(sim, t0 + OFF - sim.state.tick);
    expect(sim.state.tick).toBe(t0 + OFF);
    expect(rt(sim, front).form).toBe(FORM_WALL);
    expect(rt(sim, back).form).toBe(FORM_WALL);
  });

  it('another stun keeps the built rule: the shield drops from the next pass, no switch', () => {
    const { sim, walls } = scene(SWITCH);
    const w = walls[0] as number;
    stun(sim, w, 20);
    expect(rt(sim, w).coverBp).toBe(2500);
    const ev = stepN(sim, 1);
    expect(rt(sim, w).coverBp).toBe(0);
    expect(rt(sim, w).coverOffUntil).toBe(0);
    expect(evs(ev, 'hardlight')).toEqual([]);
    expect(sim.observe(0).units.find((u) => u.id === w)?.coverOff).toBeUndefined();
  });
});

describe('a switched-off trooper still fights and blocks raiders; forts ignore the switch (A18.17.18)', () => {
  it('blocks a raider and hits it while off', () => {
    const c = sig3bFixture({ units: { footman: trooper, emp_saboteur: saboteur(), pulse_trooper: still, bonker: withAbility({ kind: 'raider' }) }, links: LINKS3 });
    const { sim, walls } = scene(c);
    const w = walls[0] as number;
    saboteurAt(sim, w, 100);
    stepN(sim, 1);
    const raider = devSpawn(sim, 1, 'bonker', { p: facing(sim, w, 'bonker', 30) }).id;
    const t0 = sim.state.tick;
    let hits = 0;
    while (sim.state.tick < t0 + OFF - 5) {
      const ev = stepN(sim, 1);
      hits += evs(ev, 'hit').filter((h) => h.sourceId === w && h.targetId === raider).length;
      const r = rt(sim, raider);
      if (r.hp <= 0) break;
      expect(rt(sim, w).coverOffUntil).toBeGreaterThan(sim.state.tick);
      // the side-1 raider never gets past the trooper (it walks toward x 0)
      expect(r.x).toBeGreaterThan(rt(sim, w).x);
    }
    expect(hits).toBeGreaterThan(0);
  });

  it('a fort in the radius is untouched; the trooper beside it is switched', () => {
    const { sim, walls } = scene(SWITCH, [300]);
    const w = walls[0] as number;
    const fort = devPlaceFort(sim, 0, 'palisade', { p: 310, done: true });
    const before = { ...rt(sim, fort), statuses: [...rt(sim, fort).statuses] };
    saboteurAt(sim, w, 100);
    const ev = stepN(sim, 1);
    expect(evs(ev, 'hardlight').map((e) => e.id)).toEqual([w]);
    const f = rt(sim, fort);
    expect(f.coverOffUntil).toBeUndefined();
    expect(f.statuses).toEqual(before.statuses);
  });
});

describe('the EMP switch: mirror and order (lesson 7)', () => {
  /** The switch, run with the wall on `side`, its spawn order as given: the off ticks and the shot's damage. */
  function run(side: 0 | 1, wallFirst: boolean): { until: number; dmg: number; glances: number } {
    const sim = arena({ content: SWITCH, sides: [sideConfig(SWITCH), sideConfig(SWITCH, { isBot: true })] });
    const foe = side === 0 ? 1 : 0;
    const spawnWall = () => devSpawn(sim, side, 'footman', { p: 300 }).id;
    const spawnShooter = () => devSpawn(sim, foe, 'pulse_trooper', { p: 1300 }).id;
    const [w, shooter] = wallFirst ? [spawnWall(), spawnShooter()] : ((s) => [spawnWall(), s])(spawnShooter());
    stepN(sim, 1);
    saboteurAt(sim, w, 100);
    shootNextTick(sim, shooter, w);
    const ev = stepN(sim, 1);
    return { until: (rt(sim, w).coverOffUntil ?? 0) - sim.state.tick, dmg: hitsBy(ev, shooter, w)[0]?.damage ?? -1, glances: glancesBy(ev, shooter).length };
  }

  it('gives the same result on either side and in either spawn order', () => {
    const base = run(0, true);
    expect(base).toEqual({ until: OFF, dmg: expect.any(Number), glances: 0 });
    expect(run(1, true)).toEqual(base);
    expect(run(0, false)).toEqual(base);
    expect(run(1, false)).toEqual(base);
  });
});
