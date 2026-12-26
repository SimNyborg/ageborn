/**
 * Drop 3's SK rows (PLAN-3 6.10): the row list, the verdicts, each SK3 lever driver on hand-made observations, the
 * human pace, and a paired seed on the fixture that repeats itself.
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Command, Observation } from '../../src/contracts';
import {
  BaitCycleDriver,
  DiveHoldDriver,
  drop3SkRows,
  EmpWindowDriver,
  FuseSnipeDriver,
  HumanPaceDriver,
  pairPoints,
  playPair3,
  SK3_LEVERS,
  skVerdict,
  SplitWaveDriver,
} from '../signatures/drop3Skill';
import { drop3Fixture } from './drop3Fixture';

const fx = drop3Fixture();
type U = Observation['units'][number];
const unit = (id: number, side: 0 | 1, p: number, extra: Partial<U> = {}): U => ({ id, side, card: 'rifleman', level: 7, p, ...extra }) as U;
const obs = (tick: number, units: U[], me: Partial<Observation['me']> = {}): Observation =>
  ({ tick, side: 0, units, me: { stance: 'hold', holdP: 800, gold: 1_000_000, tray: ['trench_raider', 'tankette', null, null, null, null, null], powers: { home: null, field: { card: 'x', ppm: 1_000_000, cost: 0, reloadMs: 0, rateBp: 10_000 } }, powerLockoutUntil: 0, ...me } }) as unknown as Observation;
const issuing = (cmds: Command[]): BotController => ({ snapshotDelayTicks: 6, onTick: () => cmds });
const train = (slot: number): Command => ({ t: 'train', side: 0, slot: slot as 0 });

describe('drop-3 SK rows', () => {
  const rows = drop3SkRows();
  it('list SK1, the script row and three rows per lever in both formats', () => {
    expect(rows.filter((r) => r.board === 'SK1').map((r) => r.id)).toEqual(['sk1.steady_ctrbank', 'sk1.steady_wave', 'sk1.steady_counter', 'sk1.script']);
    for (const lv of SK3_LEVERS) for (const s of ['', '.sk13', '.human']) expect(rows.some((r) => r.id === `sk3.${lv}${s}`), lv + s).toBe(true);
    for (const r of rows) expect(r.formats).toEqual(['w2.modern', 'w1.future']);
    expect(rows.find((r) => r.id === 'sk1.script')?.matches).toBe(800);
    expect(rows.find((r) => r.id === 'sk1.steady_wave')?.matches).toBe(200);
    expect(drop3SkRows({ smoke: true }).every((r) => r.matches === 40)).toBe(true);
    expect(rows.filter((r) => r.reference === true).every((r) => r.board === 'SK1')).toBe(true);
  });
  it('judge a lever +3 to +12 and a pace row within 10 of its fast row', () => {
    const lever = rows.find((r) => r.id === 'sk3.dive_hold');
    const pace = rows.find((r) => r.id === 'sk3.dive_hold.human');
    if (!lever || !pace) throw new Error('rows missing');
    expect([52, 53, 62, 63].map((p) => skVerdict(lever, p))).toEqual([false, true, true, false]);
    expect(skVerdict(pace, 50, 61)).toBe(false);
    expect(skVerdict(pace, 52, 61)).toBe(true);
    expect(skVerdict(pace, 52)).toBeNull();
  });
});

describe('the SK3 lever drivers', () => {
  it('dive_hold breaks the hold under the shadow and holds again after the strike', () => {
    const d = new DiveHoldDriver(issuing([{ t: 'stance', side: 0, mode: 'hold', holdP: 800 }, train(0)]), 800);
    const shadow = (tick: number) => obs(tick, [unit(1, 0, 800_000), unit(9, 1, 900_000, { diving: { p: 810_000, halfLu: 40, impactTick: 50 } })]);
    expect(d.onTick(shadow(10))).toEqual([train(0), { t: 'stance', side: 0, mode: 'charge' }]);
    expect(d.onTick(shadow(20))).toEqual([train(0)]);
    expect(d.onTick(obs(60, [unit(1, 0, 800_000)]))).toEqual([train(0), { t: 'stance', side: 0, mode: 'hold', holdP: 800 }]);
    expect(d.acted.times).toBe(1);
    const far = new DiveHoldDriver(issuing([]), 800);
    expect(far.onTick(obs(10, [unit(1, 0, 500_000), unit(9, 1, 900_000, { diving: { p: 810_000, halfLu: 40, impactTick: 50 } })]))).toEqual([]);
  });
  it('emp_window charges while a foe wall is switched off', () => {
    const d = new EmpWindowDriver(issuing([{ t: 'stance', side: 0, mode: 'hold', holdP: 600 }]));
    expect(d.onTick(obs(10, [unit(9, 1, 900_000, { coverOff: true })]))).toEqual([{ t: 'stance', side: 0, mode: 'charge' }]);
    expect(d.onTick(obs(20, [unit(9, 1, 900_000, { coverOff: true })]))).toEqual([]);
    expect(d.onTick(obs(30, [unit(9, 1, 900_000)]))).toEqual([{ t: 'stance', side: 0, mode: 'hold', holdP: 600 }]);
  });
  it('fuse_snipe casts the Field power on the planter once, when the power is ready', () => {
    const stuck = (tick: number, ppm = 1_000_000) =>
      obs(tick, [unit(1, 0, 700_000, { fuse: { tick: 90, by: 9 } }), unit(9, 1, 1_250_000)], { powers: { home: null, field: { card: 'x', ppm, cost: 0, reloadMs: 0, rateBp: 10_000 } } });
    expect(new FuseSnipeDriver(issuing([])).onTick(stuck(10, 500_000))).toEqual([]);
    const d = new FuseSnipeDriver(issuing([]));
    expect(d.onTick(stuck(10))).toEqual([{ t: 'power', side: 0, slot: 'field', p: 1_250_000 }]);
    expect(d.onTick(stuck(11))).toEqual([]);
  });
  it('bait_cycle holds the wave and sends one cheap troop per glint', () => {
    const d = new BaitCycleDriver(issuing([train(1), { t: 'stance', side: 0, mode: 'charge' }]), fx);
    const glint = (tick: number, id = 9) => obs(tick, [unit(id, 1, 900_000, { primed: true })], { stance: 'charge' });
    expect(d.onTick(glint(10))).toEqual([{ t: 'stance', side: 0, mode: 'hold', holdP: 800 }, train(0)]);
    expect(d.onTick(glint(20))).toEqual([{ t: 'stance', side: 0, mode: 'hold', holdP: 800 }]);
    expect(d.onTick(obs(30, []))).toEqual([train(1), { t: 'stance', side: 0, mode: 'charge' }]);
  });
  it('split_wave sends a banked wave in two halves 3 s apart', () => {
    const wave = [train(0), train(1), train(0), train(1)];
    let calls = 0;
    const d = new SplitWaveDriver({ snapshotDelayTicks: 6, onTick: () => (calls++ === 0 ? wave : []) });
    expect(d.onTick(obs(10, []))).toEqual([train(0), train(1)]);
    expect(d.onTick(obs(40, []))).toEqual([]);
    expect(d.onTick(obs(70, []))).toEqual([train(0), train(1)]);
  });
});

describe('HumanPaceDriver', () => {
  it('decides every 1.2-2.5 s and drags a cast 0.5-1.0 s, deterministically', () => {
    const seen: number[] = [];
    const inner: BotController = { snapshotDelayTicks: 6, onTick: (o) => (seen.push(o.tick), [train(0), { t: 'power', side: 0, slot: 'field', p: 1 }]) };
    const d = new HumanPaceDriver(inner, 'x');
    const casts: number[] = [];
    for (let t = 0; t < 400; t += 1) for (const c of d.onTick(obs(t, []))) if (c.t === 'power') casts.push(t);
    const gaps = seen.slice(1).map((t, i) => t - (seen[i] as number));
    expect(gaps.length).toBeGreaterThan(5);
    for (const g of gaps) expect(g >= 24 && g <= 50, String(g)).toBe(true);
    expect(casts.length).toBeGreaterThan(0);
    casts.forEach((t, i) => expect(t - (seen[i] as number) >= 10 && t - (seen[i] as number) <= 20).toBe(true));
    const again: number[] = [];
    const d2 = new HumanPaceDriver({ snapshotDelayTicks: 6, onTick: (o) => (again.push(o.tick), [{ t: 'power', side: 0, slot: 'field', p: 1 }]) }, 'x');
    for (let t = 0; t < 400; t += 1) d2.onTick(obs(t, []));
    expect(again).toEqual(seen);
  });
});

describe('playPair3', () => {
  it('plays a seed both ways on the fixture and repeats itself', () => {
    const a = { script: 'steady_ctrbank' as const, lever: 'split_wave' as const, pace: 'human' as const };
    const b = { script: 'steady_ctrbank' as const };
    const p = playPair3(fx, a, b, 5, 'w2.modern');
    expect(p.ticks).toHaveLength(2);
    expect(p.aScore).toBeGreaterThanOrEqual(0);
    expect(p.aScore).toBeLessThanOrEqual(2);
    expect(playPair3(fx, a, b, 5, 'w2.modern')).toEqual(p);
    expect(pairPoints([p])).toBe(p.aScore * 50);
  }, 60_000);
});
