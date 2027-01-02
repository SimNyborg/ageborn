/**
 * Drop 3's G2 scenarios (PLAN-3 6.10) on the drop-3-shaped fixture: every scenario has a row, the rows play without a
 * crash and deterministically, and lesson 19 holds (a row whose kind fired 0 times fails, whatever its number).
 */
import { describe, expect, it } from 'vitest';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { DROP3_SCENARIOS, NO_SIGNAL, catchPowers, drop3Scenarios, judged, type Scenario3Row, scenariosWithoutRows } from '../signatures/drop3Scenarios';
import { type Lane3, runLane3 } from '../signatures/drop3Lane';
import { drop3Fixture } from './drop3Fixture';

const fx = drop3Fixture();

describe('drop-3 scenarios on the fixture', () => {
  const rows = drop3Scenarios(fx);

  it('give every scenario at least one row', () => {
    expect(scenariosWithoutRows(rows)).toEqual([]);
    for (const s of DROP3_SCENARIOS) expect(rows.some((r) => r.scenario === s), s).toBe(true);
  });

  it('only use drop-3 ages for their threats', () => {
    for (const r of rows) expect(['modern', 'future', 'cosmic'], `${r.scenario} ${r.threat}`).toContain(fx.units[r.threat]?.age);
  });

  it('fail every row whose kind fired 0 times (lesson 19)', () => {
    for (const r of rows) if (r.fired === 0) expect(r.pass, `${r.scenario} ${r.sub}`).toBe(false);
  });

  it('see the kinds the sim already plays (trample, volley shells, charge swings, chain blasts, heals)', () => {
    const fired = (s: string): number => rows.filter((r) => r.scenario === s).reduce((a, r) => a + r.fired, 0);
    for (const s of ['overrun', 'volley_row', 'charge', 'death_blast', 'heal_tags', 'hardlight_wall', 'decoy_bait']) expect(fired(s), s).toBeGreaterThan(0);
  });

  it('play the power rows (K3a judges the catch at the cast): a power on each planter and each diver, which catches more than none', () => {
    const power = rows.filter((r) => r.sub.includes('a power on the'));
    const planters = rows.filter((r) => r.scenario === 'fuse_window').map((r) => r.threat);
    const divers = rows.filter((r) => r.scenario === 'dive_ball').map((r) => r.threat);
    expect(power.filter((r) => r.scenario === 'fuse_dud').map((r) => r.threat).sort()).toEqual([...planters].sort());
    expect(power.filter((r) => r.scenario === 'dive_aa').map((r) => r.threat).sort()).toEqual([...divers].sort());
    for (const r of power) {
      expect(r.note, r.threat).not.toContain('waits for K3a');
      if (r.fired > 0) expect(r.value, `${r.scenario} ${r.threat}`).toBeGreaterThan(r.offValue ?? 0);
    }
    // with K3a in, the planter's power row fires on the fixture
    expect(power.filter((r) => r.scenario === 'fuse_dud').reduce((a, r) => a + r.fired, 0)).toBeGreaterThan(0);
  });

  it('are deterministic', () => {
    const again = drop3Scenarios(fx, ['overrun', 'charge']);
    const pick = (rs: readonly Scenario3Row[]) => rs.filter((r) => r.scenario === 'overrun' || r.scenario === 'charge');
    expect(again).toEqual(pick(rows));
  });
});

describe('judged (lesson 19)', () => {
  const base = { scenario: 'overrun' as const, sub: 's', threat: 'bulldozer', answer: 'a', value: 9000, target: 't', note: 'n' };
  it('passes or fails on its own test when the kind fired', () => {
    expect(judged({ ...base, ok: true, fired: 3 }).pass).toBe(true);
    expect(judged({ ...base, ok: false, fired: 3 }).pass).toBe(false);
    expect(judged({ ...base, ok: null, fired: 3 }).pass).toBeNull();
  });
  it('fails a row that fired 0 times, even a good number or a report-only row', () => {
    for (const ok of [true, false, null]) {
      const r = judged({ ...base, ok, fired: 0 });
      expect(r.pass).toBe(false);
      expect(r.note.startsWith('the kind fired 0 times')).toBe(true);
    }
  });
});

describe('drop-3 dive scenarios on drop 3 (the merged Future)', () => {
  it('lock the strafer in every strafe row, with its side on Charge as in play (orchestrator 2027-01-01)', () => {
    const rows = drop3Scenarios(contentFor({ signatures: 3 }), ['dive_ball', 'dive_aa', 'dive_bait']);
    const strafe = rows.filter((r) => r.sub.startsWith('strafe'));
    expect(strafe.length).toBe(5);
    for (const r of strafe) expect(r.fired, `${r.scenario} ${r.sub}`).toBeGreaterThan(0);
  }, 120_000);
});

describe('judged', () => {
  const row = { scenario: 'pulse_window', sub: 's', threat: 't', answer: 'a', target: 'x', note: 'n' } as const;
  it('reports a row that fired but reads the same on and off as no signal, never a card fail', () => {
    const r = judged({ ...row, ok: false, value: 41, offValue: 41, fired: 5 });
    expect(r.pass).toBeNull();
    expect(r.note).toContain(NO_SIGNAL);
    expect(judged({ ...row, ok: false, value: 41, offValue: 40, fired: 5 }).pass).toBe(false);
    expect(judged({ ...row, ok: true, value: 41, offValue: 41, fired: 0 }).pass).toBe(false);
  });
});

describe('the EMP switch row on drop 3', () => {
  it('sees the switch: more damage to the held side in its windows than the same ticks with it off', () => {
    const r = drop3Scenarios(contentFor({ signatures: 3 }), ['hardlight_wall']).find((x) => x.sub === 'the EMP switch');
    expect(r).toBeDefined();
    expect(r?.fired).toBeGreaterThan(0);
    expect(r?.value).toBeGreaterThan(r?.offValue ?? 0);
    expect(r?.note).not.toContain(NO_SIGNAL);
  }, 120_000);
});

describe('drop-3 scenarios on content without drop 3', () => {
  it('give no row for a drop-3-only kind on live or drop-2 content', () => {
    const only = ['fuse_window', 'fuse_dud', 'dive_ball', 'dive_spread', 'dive_aa', 'dive_bait', 'hardlight_wall', 'heal_tags', 'volley_row', 'pulse_window', 'splash_stagger'] as const;
    for (const c of [liveContent, contentFor({ signatures: 2 })]) expect(drop3Scenarios(c, only)).toEqual([]);
  });
});

describe('catchPowers', () => {
  it('lists the age\'s harmful powers that can hit the source, starters first', () => {
    const ground = catchPowers(fx, 'modern', false).map((p) => p.id);
    const air = catchPowers(fx, 'modern', true).map((p) => p.id);
    for (const p of catchPowers(fx, 'modern', false)) expect(p.age).toBe('modern');
    // a buff, a paradrop and an air-only barrage never catch a planter; a ground-only sweep never catches a diver
    for (const p of Object.values(fx.powers).filter((x) => x.age === 'modern')) {
      const k = p.effect.kind;
      if (k === 'paradrop' || k === 'buffAll' || (k === 'barrage' && p.effect.hitsGround === false)) expect(ground, p.id).not.toContain(p.id);
      if (k === 'stampede' || ((k === 'sweep' || k === 'barrage') && !p.effect.hitsAir)) expect(air, p.id).not.toContain(p.id);
    }
    const starters = catchPowers(fx, 'modern', false).map((p) => p.source === 'starter');
    expect(starters).toEqual([...starters].sort((a, b) => Number(b) - Number(a)));
    expect(ground.length).toBeGreaterThan(0);
    expect(air.length).toBeGreaterThan(0);
  });
});

describe('runLane3', () => {
  it('castAt casts the power at each planter as its charge sticks, and a power that cannot hit it changes nothing', () => {
    const hull = Object.values(fx.units).find((u) => u.age === 'modern' && u.group === 'heavy' && u.tags.includes('armored') && u.hidden !== true);
    const planter = Object.values(fx.units).find((u) => u.age === 'modern' && u.attacks.some((a) => a.fuse !== undefined));
    if (!hull || !planter) throw new Error('fixture: no hull or planter');
    const lane = (power?: string): Lane3 => ({ groups: [[{ card: hull.id, count: 2, p: 450 }], [{ card: planter.id, count: 2, p: 300 }]], hold: [480, null], seconds: 40, seed: 1, ...(power ? { castAt: { side: 0, power, on: 'fuse' } } : {}) });
    const ground = catchPowers(fx, 'modern', false)[0];
    const airOnly = Object.values(fx.powers).find((p) => p.age === 'modern' && p.effect.kind === 'barrage' && p.effect.hitsGround === false);
    if (!ground || !airOnly) throw new Error('fixture: no ground or air-only power');
    const none = runLane3(fx, lane());
    const hit = runLane3(fx, lane(ground.id));
    const miss = runLane3(fx, lane(airOnly.id));
    expect(none.casts).toBe(0);
    expect(hit.casts).toBeGreaterThan(0);
    expect(miss.casts).toBeGreaterThan(0);
    // every charge the ground power's planter stuck before the cast fizzles (no blast); the air-only barrage catches none
    expect(hit.counts.fuseDud).toBeGreaterThan(0);
    expect(hit.counts.fuseBlast).toBe(0);
    expect(miss.counts.fuseBlast).toBeGreaterThan(0);
    expect(runLane3(fx, lane(ground.id))).toEqual(hit);
    expect(() => runLane3(fx, { ...lane(), castAt: { side: 0, power: hull.id, on: 'fuse' } })).toThrow(/not a power/);
  });

  it('counts tramples, plays the time out and repeats itself', () => {
    const lane = { groups: [[{ card: 'bulldozer', count: 1, p: 700 }], [{ card: 'trench_raider', count: 3, p: 700 }]], hold: [null, null], seconds: 30, seed: 1 } satisfies Lane3;
    const r = runLane3(fx, lane);
    expect(r.trampled).toBeGreaterThan(0);
    expect(r.ticks).toBe(600);
    expect(runLane3(fx, lane)).toEqual(r);
  });
  it('stops when a side is wiped and scores it 0', () => {
    const r = runLane3(fx, { groups: [[{ card: 'crystal_guard', count: 4, p: 700 }], [{ card: 'android_pair', count: 4, p: 700 }]], hold: [null, null], seconds: 60, seed: 1 });
    expect(r.ticks).toBeLessThan(1200);
    expect(Math.min(...r.hpLeftBp)).toBe(0);
  });
});
