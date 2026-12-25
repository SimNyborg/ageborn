/**
 * Queue item 28's prototype tools (item28-unit-control.md 6.17): `--lead`, the proxies' lead habits, the go/no-go
 * jobs and duels. A run without `--lead` plays exactly as before.
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { MatchConfig, Observation, Side } from '../../src/contracts';
import { content } from '../../src/content';
import { LEAD_TUNING } from '../../src/content/lead';
import { createSim } from '../../src/sim';
import { leadDefaults, leadDuel, leadJobs } from '../lead';
import { LEAD_ENV, leadOn, leadPart, setLead } from '../lib/lead';
import { HeadlessMatch } from '../lib/driver';
import { withoutLead } from '../lib/jobs';
import { MatchTally } from '../lib/metrics';
import { sideConfig } from '../lib/plans';
import { STRATEGIES, createProxy, type ProxyId } from '../proxies';

afterEach(() => setLead(false));

function play(a: ProxyId, b: ProxyId, lead: boolean, seconds: number, seed = 5) {
  const cfg: MatchConfig = {
    seed,
    format: 'short',
    content,
    sides: [
      sideConfig(content, STRATEGIES[a].plan(content), { level: 7, label: a, isBot: false }),
      sideConfig(content, STRATEGIES[b].plan(content), { level: 7, label: b, isBot: false }),
    ],
    ...leadPart(lead),
  };
  const sim = createSim(cfg);
  const m = new HeadlessMatch(sim, [
    { side: 0, controller: createProxy(a, content, 0, seed, 'short') },
    { side: 1, controller: createProxy(b, content, 1, seed, 'short') },
  ]);
  const t = new MatchTally(content);
  m.run({ maxTicks: seconds * 20, onEvents: (e) => t.push(e) });
  return { sim, stats: t.summary({ seed, format: 'short', outcome: sim.state.outcome, ticks: sim.state.tick, hash: sim.hash() }) };
}

describe('--lead', () => {
  it('is off by default and travels through the environment', () => {
    expect(leadOn()).toBe(false);
    expect(leadPart()).toEqual({});
    setLead(true);
    expect(process.env[LEAD_ENV]).toBe('1');
    expect(leadPart()).toEqual({ lead: LEAD_TUNING });
    setLead(false);
    expect(leadOn()).toBe(false);
  });

  it('strips the lead block for a seat that never leads', () => {
    const plan = STRATEGIES.balanced.plan(content);
    const sim = createSim({ seed: 1, format: 'short', content, sides: [sideConfig(content, plan, { level: 7, label: 'a', isBot: false }), sideConfig(content, plan, { level: 7, label: 'b', isBot: false })], lead: { ...LEAD_TUNING } });
    const o: Observation = sim.observe(0);
    expect(o.me.lead).toBeDefined();
    expect(withoutLead(o).me.lead).toBeUndefined();
    expect(withoutLead(withoutLead(o))).toEqual(withoutLead(o));
  });
});

describe('the lead habits', () => {
  it('a lead proxy in a match without leading plays exactly as its plain script', () => {
    const plain = play('balanced', 'balanced', false, 120);
    const habit = play('lead_spam', 'lead_balanced', false, 120);
    expect(habit.sim.hash()).toBe(plain.sim.hash());
    expect(habit.stats.sides[0].leads).toBeUndefined();
  });

  it('lead_spam leads and strikes; lead_balanced leads only with a reason; balanced never leads', () => {
    const r = play('lead_spam', 'balanced', true, 240);
    expect(r.stats.sides[0].leads?.starts ?? 0).toBeGreaterThan(3);
    expect(r.stats.sides[0].leads?.strikes ?? 0).toBeGreaterThan(0);
    expect(r.stats.sides[1].leads).toBeUndefined();
    // every lead command the habit sent was legal on its observation
    const rej = Object.entries(r.stats.sides[0].rejected).filter(([k]) => k.startsWith('lead') || k.startsWith('strike') || k === 'notLeading');
    expect(rej).toEqual([]);
    const b = play('lead_balanced', 'balanced', true, 240);
    expect(b.stats.sides[0].leads?.starts ?? 0).toBeLessThan(r.stats.sides[0].leads?.starts ?? 0);
  });

  it('is deterministic', () => {
    const a = play('lead_saver', 'lead_kite', true, 200, 9);
    const b = play('lead_saver', 'lead_kite', true, 200, 9);
    expect(a.sim.hash()).toBe(b.sim.hash());
  });
});

describe('the go/no-go jobs and duels', () => {
  it('pairs every proxy row on the same seeds and sides; every job allows leading but balanced.off', () => {
    const o = { ...leadDefaults('smoke'), matches: 4, formats: ['short' as const], rows: ['value', 'spam', 'valuelead', 'mirror'] as never, workers: 1 };
    const jobs = leadJobs(content, o);
    const tags = new Set(jobs.map((j) => j.tag));
    expect([...tags].sort()).toEqual(['balanced.off.short', 'balanced.short', 'h2h.lead_balanced.short', 'h2h.lead_spam.short', 'lead_balanced.short', 'lead_spam.short', 'mirror.off.short', 'mirror.on.short', 'valuelead.short']);
    for (const j of jobs) expect(j.lead).toBe(!(j.tag.startsWith('balanced.off') || j.tag.startsWith('mirror.off')));
    const key = (t: string) => jobs.filter((j) => j.tag === t).map((j) => `${j.seed}:${j.subject}`);
    expect(key('lead_spam.short')).toEqual(key('balanced.short'));
    const vl = jobs.filter((j) => j.tag === 'valuelead.short');
    for (const j of vl) expect(j.seats[(1 - (j.subject as Side)) as Side].noLead).toBe(true);
  });

  it('a duel with nobody led matches itself, and leading the loser is deterministic', () => {
    const a = leadDuel(content, 'tuskback', 'bonker', 5, 15, 7, null);
    expect(a.strikes).toBe(0);
    const b1 = leadDuel(content, 'tuskback', 'bonker', 5, 15, 7, 1, 'spam');
    const b2 = leadDuel(content, 'tuskback', 'bonker', 5, 15, 7, 1, 'spam');
    expect(b1).toEqual(b2);
    expect(b1.strikes).toBeGreaterThan(0);
  });
});
