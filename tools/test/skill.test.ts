import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import type { JobResult } from '../lib/jobs';
import type { MatchSummary } from '../lib/metrics';
import { planIssues, sideConfig } from '../lib/plans';
import { SKILL_PROXIES, STRATEGIES, createProxy, isProxyId, type ProxyId } from '../proxies';
import { h2h, judge, leadHolders, LEVERS, ROBIN, SKILL_ROWS, skillCells, skillDefaults, skillJobs, TIMELINE_RULES, winnerEvolvedFirst } from '../skill';

const opts = (mode: 'smoke' | 'full', extra: Partial<ReturnType<typeof skillDefaults>> = {}) => ({ ...skillDefaults(mode), workers: 1, ...extra });

function result(seed: number, subject: 0 | 1, winner: 0 | 1 | null, extra: Partial<MatchSummary> = {}): JobResult {
  const summary = { seed, format: 'short', winner, reason: 'base', ticks: 6000, finalBell: false, baseHpBp: [10_000, 10_000], hash: 0, sides: [{}, {}], firstClashTick: null, contact: { samples: 0, middle: 0 }, ...extra } as unknown as MatchSummary;
  return { id: 0, tag: 't', subject, summary, ms: 0 };
}

describe('skill board rows and cells (item 58 design 3.1 and section 4)', () => {
  it('prints the seventeen rows of section 4', () => {
    expect(SKILL_ROWS).toHaveLength(17);
    expect(SKILL_ROWS[0]).toBe('SK1');
    expect(SKILL_ROWS.at(-1)).toBe('SK14');
  });

  it('builds a ten-policy round robin (45 pairs) and every seat names a real proxy', () => {
    expect(ROBIN).toHaveLength(10);
    expect(new Set(ROBIN).size).toBe(10);
    const cells = skillCells(opts('smoke', { rows: ['SK2'] }));
    expect(cells).toHaveLength(45);
    for (const c of skillCells(opts('full'))) {
      for (const s of [c.a, c.b]) if (s.kind === 'proxy') expect(isProxyId(s.proxy), `${c.tag} ${s.proxy}`).toBe(true);
    }
  });

  it('measures each built lever head to head against the two-rule reference in every format asked for', () => {
    const cells = skillCells(opts('full', { rows: ['SK3'] }));
    const built = LEVERS.filter((l) => l.proxy);
    expect(cells).toHaveLength(built.length * 2);
    for (const c of cells) expect(c.b).toEqual({ kind: 'proxy', proxy: 'steady_ctrbank' });
  });

  it('pulls in the rows a derived row needs (SK11 needs SK7 and SK10; SK6 needs the mirror)', () => {
    const tags = skillCells(opts('smoke', { rows: ['SK11', 'SK6'] })).map((c) => c.tag);
    expect(tags).toContain('sk7.1v0');
    expect(tags).toContain('sk10.L5.1.short');
    expect(tags).toContain('mirror7.short');
  });

  it('passes AI rule switches to every bot seat and none to the proxies', () => {
    const cells = skillCells(opts('smoke', { rows: ['SK8', 'SK9'], botRules: ['floor'] }));
    for (const c of cells) {
      for (const s of [c.a, c.b]) {
        if (s.kind === 'bot') expect(s.rules).toEqual(['floor']);
        else expect('rules' in s).toBe(false);
      }
    }
  });

  it('plays two games per seed with the seats, plans and levels swapped, and A as the subject', () => {
    const jobs = skillJobs(content, opts('smoke', { rows: ['SK10'], detectMatches: 4 }));
    const cell = jobs.filter((j) => j.tag === 'sk10.L5.2.short');
    expect(cell).toHaveLength(4);
    expect(cell[0]).toMatchObject({ seed: 58001, subject: 0, levels: [7, 5] });
    expect(cell[1]).toMatchObject({ seed: 58001, subject: 1, levels: [5, 7] });
    expect(cell[2]!.seed).toBe(58002);
  });

  it('runs an AI mirror on the same seats with the random streams swapped', () => {
    const jobs = skillJobs(content, opts('smoke', { rows: ['SK5'], guardMatches: 2 })).filter((j) => j.tag === 'mirror7.short');
    expect(jobs).toHaveLength(2);
    expect(jobs.every((j) => j.timeline && j.subject === 0)).toBe(true);
    const seed = (s: (typeof jobs)[number]['seats'][number]) => (s.kind === 'bot' ? s.seedSide : null);
    expect([seed(jobs[1]!.seats[0]), seed(jobs[1]!.seats[1])]).toEqual([1, 0]);
  });
});

describe('skill board verdicts', () => {
  const band = { min: 70 };
  it('gates only in full mode; smoke flags only rows far off target', () => {
    expect(judge('full', 'gate', 72, band, { percent: true })).toBe('pass');
    expect(judge('full', 'gate', 60, band, { percent: true })).toBe('fail');
    expect(judge('smoke', 'gate', 60, band, { percent: true })).toBe('info');
    expect(judge('smoke', 'gate', 50, band, { percent: true })).toBe('fail');
    expect(judge('smoke', 'gate', 0, { min: 10, max: 30 }, { percent: true })).toBe('fail');
  });
  it('never fails a trigger, a report or a stub', () => {
    expect(judge('full', 'trigger', 10, band, { percent: true })).toBe('info');
    expect(judge('full', 'report', 10, band, { percent: true })).toBe('info');
    expect(judge('full', 'stub', Number.NaN, band)).toBe('skipped');
  });
});

describe('skill board reducers', () => {
  it('scores A from paired seeds, keeps the interval inside 0-100, and never reads a small sweep as certain', () => {
    const sweep = [1, 2, 3, 4, 5].flatMap((s) => [result(s, 0, 0), result(s, 1, 1)]);
    const r = h2h(sweep).rate;
    expect(r.value).toBe(100);
    expect(r.hi).toBe(100);
    // Wilson for 10 of 10 games: about 72%
    expect(r.lo).toBeGreaterThan(65);
    expect(r.lo).toBeLessThan(80);
    const even = [1, 2, 3, 4].flatMap((s) => [result(s, 0, 0), result(s, 1, 0)]);
    expect(h2h(even).rate.value).toBe(50);
  });

  it('holds the army lead only past the dead band and the hold time', () => {
    const R = TIMELINE_RULES;
    const sec = (a0: number, a1: number) => [10_000, 10_000, a0, a1];
    // Side 0 leads 500 to 300 (ratio 1.67, gap 200) for the hold time, then side 1 leads, then a near tie.
    const tl = [...Array.from({ length: R.leadHoldSec }, () => sec(500, 300)), ...Array.from({ length: R.leadHoldSec }, () => sec(200, 600)), ...Array.from({ length: 3 }, () => sec(400, 420))].flat();
    const h = leadHolders(tl);
    expect(h[R.leadHoldSec - 2]).toBe(-1);
    expect(h[R.leadHoldSec - 1]).toBe(0);
    expect(h[2 * R.leadHoldSec - 2]).toBe(0);
    expect(h[2 * R.leadHoldSec - 1]).toBe(1);
    expect(h.at(-1)).toBe(1);
    // A small gap is not a lead even at a high ratio
    expect(leadHolders(Array.from({ length: 10 }, () => sec(90, 10)).flat()).every((x) => x === -1)).toBe(true);
  });

  it('counts how often the winner evolved first, skipping draws', () => {
    const ev = (t0: number, t1: number) => ({ sides: [{ evolveTicks: [t0] }, { evolveTicks: [t1] }] }) as unknown as Partial<MatchSummary>;
    const rs = [result(1, 0, 0, ev(100, 200)), result(2, 0, 1, ev(100, 200)), result(3, 0, null, ev(100, 200))];
    const e = winnerEvolvedFirst(rs);
    expect(e.n).toBe(2);
    expect(e.value).toBe(50);
  });
});

describe('skill proxies (item 58 change 0)', () => {
  function play(a: ProxyId, b: ProxyId, seed: number, seconds: number) {
    const sim = createSim({
      seed,
      format: 'short',
      content,
      sides: [
        sideConfig(content, STRATEGIES[a].plan(content), { level: 7, label: a, isBot: false }),
        sideConfig(content, STRATEGIES[b].plan(content), { level: 7, label: b, isBot: false }),
      ],
    });
    const m = new HeadlessMatch(sim, [
      { side: 0, controller: createProxy(a, content, 0, seed, 'short') },
      { side: 1, controller: createProxy(b, content, 1, seed, 'short') },
    ]);
    m.run({ maxTicks: seconds * 20 });
    return { sim, commands: m.commands };
  }

  it.each(SKILL_PROXIES)('%s plays a valid War Plan', (id) => {
    expect(planIssues(content, STRATEGIES[id].plan(content), 'short')).toEqual([]);
  });

  it('the steady opener saves for and buys its research picks', () => {
    const { commands } = play('steady', 'greedy_open', 3, 150);
    const research = commands.filter((c) => c.side === 0 && c.t === 'research');
    expect(research.length).toBeGreaterThanOrEqual(3);
  });

  it('is deterministic: the same seed gives the same match', () => {
    expect(play('steady_ctrbank', 'ctrbank_age_window', 9, 120).sim.hash()).toBe(play('steady_ctrbank', 'ctrbank_age_window', 9, 120).sim.hash());
  });

  it('the slow twin decides only every 3 s, the reference every 0.5 s', () => {
    const { commands } = play('ctrbank_slow', 'steady_ctrbank', 4, 240);
    // The first decision runs while the delay ring fills (tick 1); after it every command sits on the clock's grid.
    const grid = (side: 0 | 1, every: number) => new Set(commands.filter((c) => c.side === side && c.tick > 20).map((c) => c.tick % every));
    expect(commands.some((c) => c.side === 0)).toBe(true);
    expect(grid(0, 60).size).toBe(1);
    expect(grid(1, 10).size).toBe(1);
    expect(grid(1, 60).size).toBeGreaterThan(1);
  });
});
