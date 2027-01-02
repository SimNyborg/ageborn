/**
 * Gate G6's tool (DESIGN A18.17.14; docs/signatures/gates-1.md task 5): the formations a drop switches on, their member
 * rows (card rows and swap-out rows), the on/off jobs on paired seeds, the paired value, and the breaker scenarios
 * chosen by fields.
 */
import { describe, expect, it } from 'vitest';
import type { Loadout } from '../../src/contracts';
import { BALANCED_GENERAL, jobContent, type MatchJob } from '../lib/jobs';
import { runJobs } from '../lib/runner';
import { STRATEGIES } from '../proxies';
import { setSignatureDrop, SIGNATURES_ENV } from '../lib/signatures';
import { contentFor } from '../../src/content/drops';
import type { JobResult } from '../lib/jobs';
import type { MatchSummary, SideStats } from '../lib/metrics';
import { activeFormations, breakerCut, breakerPasses, breakerScenario, exercised, forcedJobs, FORCED_FRONT, FORCED_GROUP, forceKindsFor, formationJobs, formationsDefaults, formationValue, formedPer, memberOf, memberTests, offVariant, type BreakerResult } from '../signatures/formations';
import { contentVariant, LINK_FORMATIONS } from '../signatures/variants';

/** The game before the signature drops (drop 0: the live game until drop 1 ships, then measurable by name). */
const live = contentFor({ signatures: 0 });

const drop1 = contentFor({ signatures: 1 });

describe('the formations of a drop', () => {
  it('are the drop\'s link formations and the testudo; the live content has none', () => {
    expect(activeFormations(drop1)).toEqual(['shieldWall', 'phalanx', 'wedge', 'pack', 'testudo']);
    expect(activeFormations(live)).toEqual([]);
    expect(offVariant('wedge')).toBe('links.off.wedge');
    expect(offVariant('testudo')).toBe('testudo.off');
  });

  it('switch off one at a time; the testudo off makes the Legion plain infantry', () => {
    const noWedge = contentVariant(drop1, 'links.off.wedge');
    expect(Object.hasOwn(noWedge.economy.formation?.links ?? {}, 'wedge')).toBe(false);
    expect(noWedge.economy.formation?.links?.shieldWall).toEqual(drop1.economy.formation?.links?.shieldWall);
    const noShell = contentVariant(drop1, 'testudo.off');
    expect(noShell.units['legion']?.abilities.some((a) => a.kind === 'testudo')).toBe(false);
    expect(noShell.units['legion']?.squad?.count).toBe(4);
    expect(drop1.units['legion']?.abilities.some((a) => a.kind === 'testudo')).toBe(true);
  });

  it('count a summoner of beasts as a Pack member', () => {
    expect(memberOf(drop1, drop1.units['kennel_master']!, 'pack')).toBe(true);
    expect(memberOf(drop1, drop1.units['beast_caller']!, 'pack')).toBe(true);
    expect(memberOf(drop1, drop1.units['friar']!, 'pack')).toBe(false);
  });
});

describe('a job\'s content variant', () => {
  it('is the content the job plays (the executor\'s choice), and workers play it like the main thread', async () => {
    expect(jobContent(drop1, {})).toBe(drop1);
    const off = jobContent(drop1, { variant: 'links.off.shieldWall' });
    expect(off).toBe(contentVariant(drop1, 'links.off.shieldWall'));
    expect(off.economy.formation?.links?.shieldWall).toBeUndefined();
    const saved = process.env[SIGNATURES_ENV];
    setSignatureDrop(1);
    try {
      const plan = STRATEGIES.cover_ball.plan(drop1);
      const job = (id: number, variant?: string): MatchJob => ({
        id,
        tag: `v${id}`,
        seed: 4,
        format: 'w1.stone',
        level: 7,
        plans: [plan, STRATEGIES.balanced.plan(drop1)],
        seats: [{ kind: 'proxy', proxy: 'cover_ball' }, { kind: 'proxy', proxy: 'balanced' }],
        subject: 0,
        maxTicks: 20 * 120,
        ...(variant ? { variant } : {}),
      });
      const jobs = [job(0), job(1, 'links.off.shieldWall'), job(2, 'testudo.off')];
      const inline = await runJobs(jobs, { workers: 0 });
      const pooled = await runJobs(jobs, { workers: 2 });
      expect(pooled.results.map((r) => r.summary)).toEqual(inline.results.map((r) => r.summary));
      expect(inline.results.every((r) => r.error === undefined)).toBe(true);
    } finally {
      if (saved === undefined) delete process.env[SIGNATURES_ENV];
      else process.env[SIGNATURES_ENV] = saved;
    }
  }, 120_000);
});

describe('the off variants', () => {
  it('leave an off formation absent, never null, and play with the AI seated', async () => {
    const variants = ['links.off', ...LINK_FORMATIONS.map((k) => `links.off.${k}`), 'testudo.off'];
    for (const v of variants) expect(Object.values(contentVariant(drop1, v).economy.formation?.links ?? {})).not.toContain(null);
    // the AI reads `links.shieldWall.min` once `shieldWall !== undefined` (a null entry crashed G6's off rows, 2026-12-15)
    const wall = memberTests(drop1, 'shieldWall', ['stone'])[0];
    if (!wall) throw new Error('no Shield Wall member in Stone');
    const seat: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: 5 };
    const jobs: MatchJob[] = variants.map((variant, id) => ({ id, tag: variant, seed: 3, format: 'w1.stone', level: 7, plans: wall.plans, seats: [seat, seat], subject: 0, maxTicks: 20 * 120, variant }));
    const saved = process.env[SIGNATURES_ENV];
    setSignatureDrop(1);
    try {
      const run = await runJobs(jobs, { workers: 0 });
      expect(run.results.map((r) => [r.tag, r.error ?? null])).toEqual(jobs.map((j) => [j.tag, null]));
    } finally {
      if (saved === undefined) delete process.env[SIGNATURES_ENV];
      else process.env[SIGNATURES_ENV] = saved;
    }
  }, 120_000);
});

describe('the member rows', () => {
  it('play a card row outside the baseline and a swap-out row inside it', () => {
    const wall = memberTests(drop1, 'shieldWall', ['stone', 'bronze', 'medieval']);
    expect(wall.map((t) => [t.card, t.row, t.standIn])).toEqual([
      ['hide_shield', 'card', null],
      ['shield_bearer', 'card', null],
      ['footman', 'swap', 'squire_pair'],
    ]);
    const wedge = memberTests(drop1, 'wedge', ['stone']);
    expect(wedge.map((t) => [t.card, t.row, t.standIn])).toEqual([['tuskback', 'swap', 'woolly_rhino']]);
    const swapped = wedge[0]?.plans[1].stone as Loadout;
    expect(swapped.units).toContain('woolly_rhino');
    expect(swapped.units).not.toContain('tuskback');
    expect(memberTests(drop1, 'testudo', ['bronze']).map((t) => [t.card, t.row])).toEqual([['legion', 'card']]);
  });

  it('pair every seed on and off, on both sides, in the card\'s one-age window', () => {
    const tests = memberTests(drop1, 'wedge', ['stone']);
    const jobs = formationJobs(drop1, { ...formationsDefaults('smoke'), pairsPerCard: 3, workers: 0 }, tests);
    expect(jobs).toHaveLength(3 * 4);
    expect(new Set(jobs.map((j) => j.format))).toEqual(new Set(['w1.stone']));
    expect(jobs.filter((j) => j.variant === 'links.off.wedge')).toHaveLength(6);
    expect(jobs.filter((j) => j.variant === undefined)).toHaveLength(6);
    expect(jobs.every((j) => j.seats.every((s) => s.kind === 'bot' && s.tier === 5))).toBe(true);
  });
});

function side(): SideStats {
  return {
    evolveTicks: [],
    ageUpTicks: {},
    kills: { unit: 0, turret: 0, power: 0, lastStand: 0, ability: 0, decay: 0, other: 0 },
    lost: 0,
    trained: {},
    spent: {},
    damage: {},
    baseDamage: 0,
    powers: {},
    rejected: {},
    treasury: 0,
    research: [],
    researchGold: 0,
    researchDone: 0,
    goldEarned: 0,
    stanceChanges: 0,
    lastStandFired: false,
    maxUnitsAlive: 0,
  };
}

function res(seed: number, subject: 0 | 1, win: boolean): JobResult {
  const summary: MatchSummary = { seed, format: 'w1.stone', winner: win ? subject : subject === 0 ? 1 : 0, reason: 'baseDestroyed', ticks: 1, finalBell: false, baseHpBp: [0, 0], hash: 0, sides: [side(), side()], firstClashTick: null, contact: { samples: 0, middle: 0 } };
  return { id: 0, tag: 't', subject, summary, ms: 1 };
}

describe('the paired value', () => {
  it('is the mean per-seed difference of the row on and off, in points', () => {
    // seed 1: on wins both, off wins one; seed 2: on wins one, off wins one
    const on = [res(1, 0, true), res(1, 1, true), res(2, 0, true), res(2, 1, false)];
    const off = [res(1, 0, true), res(1, 1, false), res(2, 0, false), res(2, 1, true)];
    const v = formationValue(on, off);
    expect(v.n).toBe(2);
    expect(v.value).toBeCloseTo(25, 9);
  });
});

describe('the forced rows', () => {
  it('play the card in threes on the subject seat against tier V, on and off, on both sides', () => {
    const tests = memberTests(drop1, 'pack', ['stone']).filter((t) => t.card === 'sabertooth');
    const jobs = forcedJobs({ ...formationsDefaults('smoke'), pairsPerCard: 2, workers: 0 }, tests);
    expect(jobs).toHaveLength(2 * 4);
    for (const j of jobs) {
      const forced = j.seats[j.subject ?? 0];
      expect(forced).toEqual({ kind: 'proxy', proxy: 'balanced', group: { card: 'sabertooth', n: FORCED_GROUP } });
      expect(j.seats[j.subject === 0 ? 1 : 0]).toMatchObject({ kind: 'bot', tier: 5 });
    }
    expect(jobs.filter((j) => j.variant === 'links.off.pack')).toHaveLength(4);
  });

  it('are needed where on and off score identically in every seed', () => {
    expect(exercised([res(1, 0, true), res(1, 1, false), res(2, 0, true)], [res(1, 0, true), res(1, 1, false), res(2, 0, true)])).toBe(false);
    expect(exercised([res(1, 0, true), res(1, 1, false)], [res(1, 0, true), res(1, 1, true)])).toBe(true);
  });
});

describe("drop 2's forced rows (PLAN-2 8.1 item 10)", () => {
  const drop2 = contentFor({ signatures: 2 });

  it('always force the Wedge from drop 2 on, and keep drop 1 as it was', () => {
    expect(forceKindsFor(1)).toEqual([]);
    expect(forceKindsFor(2)).toEqual(['wedge']);
  });

  it('train the Steam Drillers behind Iron Mantlets, the subject plan fielding them', () => {
    const [t] = memberTests(drop2, 'phalanx', ['industrial']).filter((x) => x.card === 'steam_driller');
    expect(t?.lead).toEqual({ card: 'iron_mantlet', n: FORCED_FRONT });
    const subject = t?.forcedPlans?.[0].industrial as Loadout;
    expect(subject.units).toContain('iron_mantlet');
    expect(subject.units).toContain('steam_driller');
    // the bots' row keeps the card's own test plan
    expect((t?.plans[0].industrial as Loadout).units).not.toContain('iron_mantlet');
    const jobs = forcedJobs({ ...formationsDefaults('smoke'), pairsPerCard: 1, workers: 0 }, t ? [t] : []);
    expect(jobs[0]?.seats[0]).toEqual({ kind: 'proxy', proxy: 'balanced', group: { card: 'steam_driller', n: FORCED_GROUP, lead: { card: 'iron_mantlet', n: FORCED_FRONT } } });
    expect((jobs[0]?.plans[0].industrial as Loadout).units).toContain('iron_mantlet');
  });

  it('count the formations the subject formed a match', () => {
    const r = (subject: 0 | 1, f0: number, f1: number): JobResult => ({ subject, summary: { sides: [{ formed: { wedge: f0 } }, { formed: { wedge: f1 } }] } }) as unknown as JobResult;
    expect(formedPer([r(0, 2, 0), r(1, 5, 4)], 'wedge')).toBe(3);
    expect(formedPer([], 'wedge')).toBe(0);
  });

  it('play a forced Wedge row that forms in threes', async () => {
    const before = process.env[SIGNATURES_ENV];
    setSignatureDrop(2);
    try {
      const [t] = memberTests(drop2, 'wedge', ['gunpowder']).filter((x) => x.card === 'cuirassier');
      const jobs = forcedJobs({ ...formationsDefaults('smoke'), pairsPerCard: 2, workers: 0 }, t ? [t] : []);
      const run = await runJobs(jobs, { workers: 0 });
      const on = run.results.filter((x) => x.tag.endsWith('.on'));
      expect(on).toHaveLength(4);
      expect(formedPer(on, 'wedge')).toBeGreaterThan(0);
    } finally {
      if (before === undefined) delete process.env[SIGNATURES_ENV];
      else process.env[SIGNATURES_ENV] = before;
    }
  }, 180_000);
});

describe('the breaker line', () => {
  it('passes a breaker that takes the value to 0 or below, or cuts it by 5 or more', () => {
    const b = (value: number, cut: number): BreakerResult => ({ kind: 'shieldWall', age: 'stone', opponent: 'x', what: 'arcs', onBp: 0, offBp: 0, value, cut });
    expect(breakerPasses(b(0, 4.7))).toBe(true);
    expect(breakerPasses(b(-1, 2))).toBe(true);
    expect(breakerPasses(b(1, 5))).toBe(true);
    expect(breakerPasses(b(1, 4.3))).toBe(false);
  });

  it('judges a named breaker of Cover on its own card\'s wall, Cover off (G2)', () => {
    const off = contentVariant(drop1, 'cover.off.hide_shield');
    expect(off.units['hide_shield']?.abilities.some((a) => a.kind === 'cover')).toBe(false);
    expect(off.units['hide_shield']?.formation).toBeUndefined();
    expect(off.units['footman']?.abilities.some((a) => a.kind === 'cover')).toBe(true);
    const none = contentVariant(drop1, 'cover.off');
    expect(Object.values(none.units).some((x) => x.abilities.some((a) => a.kind === 'cover') || x.formation === 'cover')).toBe(false);
    const cut = breakerCut(drop1, drop1.units['hide_shield']!, drop1.units['atlatl_thrower']!, 2);
    expect(cut?.off).toBe('cover.off.hide_shield');
    expect(cut?.neutral.opponent).toBe('pebbler');
    expect(cut?.neutral.value).toBeGreaterThan(0);
    expect(cut?.pass).toBe(true);
    expect(breakerCut(drop1, drop1.units['bonker']!, drop1.units['atlatl_thrower']!, 1)).toBeNull();
  }, 60_000);
});

describe('the breaker scenarios', () => {
  it('pick each formation\'s breakers from the age\'s cards by their fields', () => {
    const wall = breakerScenario(drop1, 'shieldWall', 'stone');
    expect(wall?.neutral.id).toBe('pebbler');
    expect(wall?.breakers.map((b) => [b.what, b.card.id])).toEqual([
      ['arcs', 'atlatl_thrower'],
      ['Shatter', 'boulder_hurler'],
      ['call-in', 'rockfall_shaman'],
    ]);
    // the wall plays G2's cover set-up: both sides on Charge, each behind a screen of 3 Infantry Commons
    expect([wall?.hold, wall?.escort.map((g) => [g.card, g.count]), wall?.oppEscort.map((g) => g.card)]).toEqual([[null, null], [['bonker', 3]], ['bonker']]);
    const wedge = breakerScenario(drop1, 'wedge', 'medieval');
    expect(wedge?.formation[0]?.card).toBe('destrier_knight');
    expect(wedge?.breakers.map((b) => b.what)).toEqual(['braced', 'a slow']);
    expect(breakerScenario(drop1, 'pack', 'stone')?.formation[0]?.card).toBe('hunting_wolves');
    expect(breakerScenario(drop1, 'pack', 'bronze')).toBeNull();
    expect(breakerScenario(drop1, 'testudo', 'bronze')?.breakers.map((b) => [b.what, b.card.id])).toEqual([
      ['siege bolts', 'scorpion'],
      ['melee', 'war_chariot'],
      ['a slow', 'tragic_chorus'],
    ]);
  });
});
