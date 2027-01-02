import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { boardDay } from '../../src/meta/board';
import { dailyGate, dailyJobs, meanDelta, seasonOf, type DailyOptions } from '../boardDaily';
import { allPairings, nonceFor, pairingDates, playBoardJob, type BoardJob, type BoardJobResult } from '../lib/boardPlay';
import { armiesPerOpponent, borderlineCells, keepFloor, SWEEP_CELLS, sweepJobs, sweepRows } from '../boardSweep';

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
    const { jobs, meta, dates } = sweepJobs({ seeds: 3, from: '2027-01-01', days: 730, pairs: ['pip>kettle'], replay: 0 });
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
    expect(borderlineCells(rows).map((c) => `${c.pair} ${c.difficulty}`)).toContain('x>y recruit');
    expect(armiesPerOpponent(rows)).toEqual({ y: 1, x: 0 });
  });

  it('Warlord is also out under 10%, and the floor scales with the pairings (40 of 56, 52 of 72)', () => {
    const meta = new Map<number, { pair: string; difficulty: 'recruit' | 'veteran' | 'warlord' }>();
    const rs: BoardJobResult[] = [];
    for (let i = 0; i < 20; i += 1) {
      meta.set(rs.length, { pair: 'a>b', difficulty: 'recruit' });
      rs.push(result(rs.length, 'w'));
      meta.set(rs.length, { pair: 'a>b', difficulty: 'warlord' });
      rs.push(result(rs.length, i === 0 ? 'w' : 'l'));
    }
    const [row] = sweepRows(rs, meta, new Map());
    expect(row?.cells.warlord.win.value).toBe(5);
    expect(row?.warlordOk).toBe(false);
    expect([keepFloor(56), keepFloor(72)]).toEqual([40, 52]);
  });
});

const OPTS: DailyOptions = { seeds: 5, from: '2031-01-01', days: 800, a: 'steady_ctrbank', b: 'steady', floor: 'cheap_spam', season: { best: 10, days: 30 } };

describe('board L0 tools: the skill gate', () => {
  it('plays every script on every date and difficulty, each script with its own dice', () => {
    const jobs = dailyJobs(OPTS);
    expect(jobs).toHaveLength(5 * 3 * 3);
    for (let i = 0; i < jobs.length; i += 3) {
      const [a, b, f] = [jobs[i], jobs[i + 1], jobs[i + 2]] as [BoardJob, BoardJob, BoardJob];
      expect([a.date, a.difficulty]).toEqual([b.date, b.difficulty]);
      expect([f.date, f.difficulty]).toEqual([b.date, b.difficulty]);
      expect(new Set([a.nonce, b.nonce, f.nonce]).size).toBe(3);
      expect([a.pilot, b.pilot, f.pilot]).toEqual([{ kind: 'proxy', proxy: 'steady_ctrbank' }, { kind: 'proxy', proxy: 'steady' }, { kind: 'proxy', proxy: 'cheap_spam' }]);
    }
    expect(new Set(jobs.map((j) => j.date)).size).toBe(5);
    expect(new Set(dailyJobs({ ...OPTS, seeds: 800 }).map((j) => j.date)).size).toBe(800);
    expect(() => dailyJobs({ ...OPTS, seeds: 40, days: 37 })).toThrow(/repeats/);
    // each script's own dice per difficulty too
    const one = jobs.filter((j) => j.pilot.kind === 'proxy' && j.pilot.proxy === 'steady' && j.date === jobs[0]!.date);
    expect(new Set(one.map((j) => j.nonce)).size).toBe(3);
  });

  it('a season total is the best 10 day values, a day its best run', () => {
    const day = (p: number) => ({ points: { s: { recruit: p, veteran: p + 1, warlord: 0 } } });
    const days = Array.from({ length: 30 }, (_, i) => day(i));
    // the best 10 days: values 29+1 ... 20+1
    expect(seasonOf(days, 's', 10)).toBe(Array.from({ length: 10 }, (_, i) => 30 - i).reduce((a, b) => a + b, 0));
    const e = meanDelta([100, 200, 300]);
    expect([e.value, e.lo < 200, e.hi > 200]).toEqual([200, true, true]);
  });

  it('judges the gate: a always above b and the floor passes every row; a tie on every board fails', () => {
    const jobs = dailyJobs({ ...OPTS, seeds: 40 });
    const pts = { steady_ctrbank: 300, steady: 100, cheap_spam: 10 } as Record<string, number>;
    const rs = jobs.map((j) => result(j.id, 'w', pts[(j.pilot as { proxy: string }).proxy]));
    const g = dailyGate(rs, jobs, { ...OPTS, seeds: 40 });
    expect(g.day.value).toBe(100);
    expect(g.season.value).toBe(100);
    expect(g.floor?.value).toBe(100);
    expect(g.gap.all.value).toBe(200);
    expect(g.pass.all).toBe(true);
    const tie = dailyGate(jobs.map((j) => result(j.id, 'w', 100)), jobs, { ...OPTS, seeds: 40 });
    expect(tie.day.value).toBe(50);
    expect(tie.season.value).toBe(50);
    expect(tie.pass.day).toBe(false);
    expect(tie.pass.season).toBe(false);
  });
});
