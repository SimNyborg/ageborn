/**
 * Drop 3's G2 scenarios (PLAN-3 6.10) on the drop-3-shaped fixture: every scenario has a row, the rows play without a
 * crash and deterministically, and lesson 19 holds (a row whose kind fired 0 times fails, whatever its number).
 */
import { describe, expect, it } from 'vitest';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { DROP3_SCENARIOS, drop3Scenarios, judged, type Scenario3Row, scenariosWithoutRows } from '../signatures/drop3Scenarios';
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

describe('drop-3 scenarios on content without drop 3', () => {
  it('give no row for a drop-3-only kind on live or drop-2 content', () => {
    const only = ['fuse_window', 'fuse_dud', 'dive_ball', 'dive_spread', 'dive_aa', 'dive_bait', 'hardlight_wall', 'heal_tags', 'volley_row', 'pulse_window', 'splash_stagger'] as const;
    for (const c of [liveContent, contentFor({ signatures: 2 })]) expect(drop3Scenarios(c, only)).toEqual([]);
  });
});

describe('runLane3', () => {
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
