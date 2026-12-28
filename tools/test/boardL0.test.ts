import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { boardDay } from '../../src/meta/board';
import { dailyCells, dailyJobs, dailyPass, meanDelta } from '../boardDaily';
import { allPairings, nonceFor, pairingDates, playBoardJob, type BoardJob, type BoardJobResult } from '../lib/boardPlay';
import { SWEEP_BANDS, SWEEP_CELLS, sweepJobs, sweepRows } from '../boardSweep';

const result = (id: number, r: BoardJobResult['r'], points = 0): BoardJobResult => ({ id, army: 'a', opponent: 'b', r, reason: r === null ? null : 'baseDestroyed', tick: 1, points, base: 0, foe: 0 });

describe('board L0 tools: pairings', () => {
  it('every ordered pair of the Daily Generals, never a General against its own army', () => {
    const ps = allPairings();
    const n = content.dailyModifiers.challenge.generals.length;
    expect(ps).toHaveLength(n * (n - 1));
    expect(new Set(ps.map((p) => p.key)).size).toBe(ps.length);
    expect(ps.every((p) => p.army !== p.opponent)).toBe(true);
  });

  it('two years of dates deal every pairing, and each date is the pairing the board deals', () => {
    const d = pairingDates('2027-01-01', 730);
    for (const [key, dates] of d) {
      expect(dates.length, key).toBeGreaterThan(0);
      for (const date of dates.slice(0, 3)) {
        const day = boardDay(content, date);
        expect(`${day?.army}>${day?.opponent}`).toBe(key);
      }
    }
  });

  it('nonces are distinct per seed index and per salt', () => {
    const a = Array.from({ length: 2000 }, (_, i) => nonceFor(i));
    expect(new Set(a).size).toBe(a.length);
    expect(nonceFor(3, 58)).not.toBe(nonceFor(3));
    expect(a.every((x) => Number.isInteger(x) && x >= 0 && x <= 0xffffffff)).toBe(true);
  });
});

describe('board L0 tools: a run', () => {
  it('plays a leaderboard run to an outcome, the same twice, scored with the board points', () => {
    const job: BoardJob = { id: 7, date: '2027-03-14', difficulty: 'veteran', nonce: nonceFor(1), pilot: { kind: 'proxy', proxy: 'steady_ctrbank' } };
    const a = playBoardJob(job);
    expect(a.id).toBe(7);
    expect(a.r).not.toBeNull();
    const day = boardDay(content, job.date);
    expect([a.army, a.opponent]).toEqual([day?.army, day?.opponent]);
    expect(a.points).toBeGreaterThanOrEqual(0);
    if (a.r === 'w') expect(a.points).toBeGreaterThanOrEqual(200);
    else expect(a.points).toBeLessThanOrEqual(50);
    expect(playBoardJob(job)).toEqual(a);
  });
});

describe('board L0 tools: the sweep', () => {
  it('builds seeds × cells jobs per pairing on the pairing\'s own dates', () => {
    const { jobs, meta, dates } = sweepJobs({ seeds: 3, from: '2027-01-01', days: 730, pairs: ['pip>kettle'] });
    expect(jobs).toHaveLength(3 * SWEEP_CELLS.length);
    const own = dates.get('pip>kettle') ?? [];
    expect(jobs.every((j) => own.includes(j.date))).toBe(true);
    expect(jobs.every((j) => meta.get(j.id)?.pair === 'pip>kettle')).toBe(true);
    expect(jobs.filter((j) => j.difficulty === 'recruit').every((j) => j.pilot.kind === 'bot' && j.pilot.tier === 5)).toBe(true);
    expect(jobs.filter((j) => j.difficulty === 'warlord').every((j) => j.pilot.kind === 'bot' && j.pilot.tier === 8)).toBe(true);
  });

  it('judges the bands: Recruit at least 50%, Warlord at most 90%, a draw half a win', () => {
    const meta = new Map<number, { pair: string; difficulty: 'recruit' | 'veteran' | 'warlord' }>();
    const rs: BoardJobResult[] = [];
    const add = (pair: string, difficulty: 'recruit' | 'veteran' | 'warlord', outcomes: BoardJobResult['r'][]): void => {
      for (const o of outcomes) {
        meta.set(rs.length, { pair, difficulty });
        rs.push(result(rs.length, o));
      }
    };
    // inside: Recruit 5 of 10 (exactly the edge, draws half), Warlord 9 of 10
    add('x>y', 'recruit', ['w', 'w', 'w', 'w', 'd', 'd', 'l', 'l', 'l', 'l']);
    add('x>y', 'warlord', ['w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'l']);
    // hopeless Recruit, trivial Warlord
    add('y>x', 'recruit', ['w', 'w', 'w', 'w', 'l', 'l', 'l', 'l', 'l', 'd']);
    add('y>x', 'warlord', ['w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w']);
    const rows = sweepRows(rs, meta, new Map([['x>y', ['2027-01-01']]]));
    const xy = rows.find((r) => r.pair === 'x>y');
    const yx = rows.find((r) => r.pair === 'y>x');
    expect(xy?.cells.recruit.win.value).toBe(50);
    expect(xy?.inside).toBe(true);
    expect(xy?.borderline).toBe(true);
    expect(yx?.recruitOk).toBe(false);
    expect(yx?.warlordOk).toBe(false);
    expect(yx?.inside).toBe(false);
    expect(SWEEP_BANDS.mustPass).toBe(40);
  });
});

describe('board L0 tools: the Daily row', () => {
  it('pairs both scripts on the same date, difficulty and nonce', () => {
    const jobs = dailyJobs({ seeds: 5, from: '2027-01-01', days: 365, a: 'steady_ctrbank', b: 'steady' });
    expect(jobs).toHaveLength(5 * 3 * 2);
    for (let i = 0; i < jobs.length; i += 2) {
      const [a, b] = [jobs[i], jobs[i + 1]] as [BoardJob, BoardJob];
      expect([a.date, a.nonce, a.difficulty]).toEqual([b.date, b.nonce, b.difficulty]);
      expect([a.pilot, b.pilot]).toEqual([{ kind: 'proxy', proxy: 'steady_ctrbank' }, { kind: 'proxy', proxy: 'steady' }]);
    }
    expect(new Set(jobs.map((j) => j.date)).size).toBe(5);
  });

  it('the pass rule: at least 150 and an interval above 0', () => {
    expect(dailyPass({ value: 150, lo: 1, hi: 300, n: 10 })).toBe(true);
    expect(dailyPass({ value: 149.9, lo: 100, hi: 200, n: 10 })).toBe(false);
    expect(dailyPass({ value: 160, lo: -1, hi: 320, n: 10 })).toBe(false);
    const e = meanDelta([100, 200, 300]);
    expect(e.value).toBe(200);
    expect(e.lo).toBeLessThan(200);
    expect(e.hi).toBeGreaterThan(200);
  });

  it('folds paired results per difficulty and pooled', () => {
    const jobs = dailyJobs({ seeds: 2, from: '2027-01-01', days: 365, a: 'steady_ctrbank', b: 'steady' });
    // a scores 300 more on every seed
    const rs = jobs.map((j, i) => result(j.id, i % 2 === 0 ? 'w' : 'l', i % 2 === 0 ? 320 : 20));
    const cells = dailyCells(rs, jobs);
    expect(cells.map((c) => c.difficulty)).toEqual(['recruit', 'veteran', 'warlord', 'all']);
    const all = cells.at(-1);
    expect(all?.delta.value).toBe(300);
    expect(all?.better).toBe(6);
    expect(all?.winA.value).toBe(100);
    expect(all?.winB.value).toBe(0);
  });
});
