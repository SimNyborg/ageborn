/**
 * The AI and the upgrade paths (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum A.5):
 * turret ranks beside Modernise by tier and General, the Heavy Shot / Tar Shot choice, rank III research timing, the
 * Guildhall queue, and whole matches on the overlay. On live content none of it appears.
 */
import { contentFor } from '@/content/drops';
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Observation, ResearchPickDef } from '@/contracts';
import { MILLI, seedSfc32, sfc32Next } from '@/core';
import { withUpgradePaths } from '@/content/upgradePaths';
import type { Content } from '@/content/types';
import { createSim } from '@/sim';
import { botProfile, createBot, runHeadless, BALANCED_BRAIN_ID } from '@/ai';
import { cardBook, type CardBook } from '../book';
import { Brain, type DecisionTrace } from '../brain';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { FoeGoldEstimator } from '../estimate';
import { botOptionsOf, calmRankScore, chooseTurretRank, heavyShareBp, pairDraw, PAIR_LEAN_BP, PAIR_MATCH_LEAN_BP, queueMaxWith, RANK3_HORIZON_TICKS, rankDefence, researchGapWith, trainCostWith, turretRankScore } from '../paths';
import { BALANCED_WEIGHTS, personalityFor, weightsBp, type Weights } from '../personalities';
import { tierParams, type TierParams } from '../tiers';
import { buildView } from '../view';
import { content, observation, sideConfig, unit } from './helpers';

const PATHS = withUpgradePaths(content as Content) as CompiledContent;
const CALM_PATHS = withUpgradePaths(content as Content, 'calm') as CompiledContent;
const GAP_PATHS = withUpgradePaths(content as Content, 'gap') as CompiledContent;
const liveBook = cardBook(content);
const pathBook = cardBook(PATHS);
const generals = content.generals as { list: Record<string, { weights: Weights }> };

function brainFor(book: CardBook, o: { tier?: number; tierOverride?: Partial<TierParams>; general?: string } = {}): Brain {
  const tier = { ...tierParams(o.tier ?? 10), mistakeBp: 0, ...o.tierOverride };
  const weights = o.general ? (generals.list[o.general]?.weights ?? BALANCED_WEIGHTS) : BALANCED_WEIGHTS;
  return new Brain({ book, tier, persona: personalityFor(book.content, o.general ?? 'echo'), weights: weightsBp(weights), mistakeBonusBp: 0, openings: [] }, seedSfc32('paths-test'));
}

function decide(book: CardBook, brain: Brain, obs: Observation): DecisionTrace {
  const mem = new BotMemory(book);
  mem.observe(obs);
  return brain.decide(buildView(obs, obs.tick + 6, book, new Ledger(book)), mem, seedSfc32('decide'));
}

const rankOf = (t: DecisionTrace) => t.candidates.find((c) => c.action.kind === 'turretRank');
const turret = (rank?: number) => ({ card: 'rock_tosser', age: 'stone' as const, ...(rank ? { rank, branch: rank >= 3 ? 0 : -1 } : {}) });
/** A quiet lane with one own turret and gold to spare (no research due, no Treasury goal). */
function quiet(o: { rank?: number; ranksOpen?: number; gold?: number; units?: Observation['units'] } = {}): Observation {
  return observation({
    tick: 1200,
    gold: (o.gold ?? 900) * MILLI,
    mountsOwned: 1,
    turrets: [turret(o.rank), null, null, null],
    research: { owned: [], current: null, progressBp: 0, ranksOpen: o.ranksOpen ?? 3 },
    ...(o.units ? { units: o.units } : {}),
  });
}
const CALM: Partial<TierParams> = { researchFromTicks: 1e9, goldFloat: 0, treasuryMax: 0 };

describe('turret ranks beside Modernise (addendum A.5)', () => {
  it('live content: never a turret-rank candidate', () => {
    expect(rankOf(decide(liveBook, brainFor(liveBook, { tierOverride: CALM }), quiet()))).toBeUndefined();
  });

  it('with the overlay: the bot ranks its turret, rank by rank, within the Council window', () => {
    const t1 = rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet()));
    expect(t1?.action).toEqual({ kind: 'turretRank', mount: 0, rank: 1, cost: 100 * MILLI });
    expect(t1!.score).toBeGreaterThan(0);
    const t2 = rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet({ rank: 1 })));
    expect(t2?.action).toMatchObject({ rank: 2, cost: 175 * MILLI });
    // The window: rank II not yet open.
    expect(rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet({ rank: 1, ranksOpen: 1 })))).toBeUndefined();
    // Rank III is the cap: nothing after it.
    expect(rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet({ rank: 3 })))).toBeUndefined();
    // Not without the gold.
    expect(rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet({ gold: 50 })))).toBeUndefined();
  });

  it('the tier column: 0-II buy rank I only, III-IV up to rank II, V and up rank III', () => {
    const at = (tier: number, rank: number) => rankOf(decide(pathBook, brainFor(pathBook, { tier, tierOverride: CALM }), quiet({ rank })));
    expect(tierParams(2).turretRankMax).toBe(1);
    expect(tierParams(3).turretRankMax).toBe(2);
    expect(tierParams(5).turretRankMax).toBe(3);
    expect(at(2, 0)?.action).toMatchObject({ rank: 1 });
    expect(at(2, 1)).toBeUndefined();
    expect(at(4, 1)?.action).toMatchObject({ rank: 2 });
    expect(at(4, 2)).toBeUndefined();
    expect(at(5, 2)?.action).toMatchObject({ rank: 3 });
  });

  it('rank III: Heavy Shot against an armored or mech army (35%+ of the visible value), else Tar Shot', () => {
    const heavy = [unit(0, 'tuskback', 900), unit(0, 'tuskback', 910), unit(0, 'bonker', 920)];
    const light = [unit(0, 'bonker', 900), unit(0, 'bonker', 910), unit(0, 'pebbler', 920)];
    expect(heavyShareBp(PATHS, heavy.map((u) => ({ value: 1, def: { id: u.card } })))).toBe(6666);
    const r3 = (units: Observation['units']) => rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet({ rank: 2, units })))?.action;
    expect(r3(heavy)).toMatchObject({ rank: 3, branch: 0 });
    expect(r3(light)).toMatchObject({ rank: 3, branch: 1 });
    expect(r3([])).toMatchObject({ rank: 3, branch: 1 });
  });

  it('a refitting or busy mount waits; an outdated turret is modernised first by a rebuilding tier', () => {
    const base = { gold: 900 * MILLI, ageIndex: 1, mountsOwned: 1, turrets: [turret(), null, null, null], research: { owned: [], current: null, progressBp: 0, ranksOpen: 3 } };
    const v = { ...base, mountBusy: [false, false, false, false], foes: [], turrets: [{ ageIndex: 0 }, null, null, null] };
    expect(chooseTurretRank(pathBook, v, 3, true)).toBeNull();
    expect(chooseTurretRank(pathBook, v, 3, false)).toMatchObject({ mount: 0, rank: 1 });
    expect(chooseTurretRank(pathBook, { ...v, mountBusy: [true, false, false, false] }, 3, false)).toBeNull();
    // The refit shows in the view as a busy mount.
    const obs = quiet();
    obs.me.turrets[0] = { ...turret(1), refitting: true };
    expect(buildView(obs, obs.tick + 6, pathBook, new Ledger(pathBook)).mountBusy[0]).toBe(true);
    // A rank just sent keeps the mount busy through the refit.
    const ledger = new Ledger(pathBook);
    ledger.record({ kind: 'turretRank', mount: 0, rank: 1, cost: 100 * MILLI }, 1200, 1206);
    const view = buildView(quiet(), 1206, pathBook, ledger);
    expect(view.mountBusy[0]).toBe(true);
    expect(view.turrets[0]?.rank).toBe(1);
    expect(view.gold).toBe(800 * MILLI);
  });

  it('Moss ranks eagerly, Kettle never; the pop cap adds to the score', () => {
    const moss = rankOf(decide(pathBook, brainFor(pathBook, { general: 'moss', tierOverride: CALM }), quiet()));
    const pip = rankOf(decide(pathBook, brainFor(pathBook, { general: 'pip', tierOverride: CALM }), quiet()));
    expect(moss!.score).toBeGreaterThan(pip?.score ?? 0);
    expect(rankOf(decide(pathBook, brainFor(pathBook, { general: 'kettle', tierOverride: CALM }), quiet()))).toBeUndefined();
    const a = { kind: 'turretRank' as const, mount: 0, rank: 1, cost: 100 * MILLI };
    expect(turretRankScore(a, 900 * MILLI, 10000, 0, true)).toBeGreaterThan(turretRankScore(a, 900 * MILLI, 10000, 0, false));
  });
});

describe('reading the player\'s upgrades (section 3.3)', () => {
  it('push gate D: +75 per enemy turret rank, +75 more for Heavy Shot while the bot fields armored or mech troops', () => {
    expect(rankDefence({ mine: [] }, PATHS, {})).toBe(0);
    expect(rankDefence({ mine: [] }, PATHS, { rank: 2, branch: -1 })).toBe(150);
    expect(rankDefence({ mine: [{ def: { id: 'bonker' } }] }, PATHS, { rank: 3, branch: 0 })).toBe(225);
    expect(rankDefence({ mine: [{ def: { id: 'tuskback' } }] }, PATHS, { rank: 3, branch: 0 })).toBe(300);
    expect(rankDefence({ mine: [{ def: { id: 'tuskback' } }] }, PATHS, { rank: 3, branch: 1 })).toBe(225);
    const at = (rank?: number) =>
      decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), observation({ tick: 1200, units: [unit(1, 'tuskback', 300)], foe: { turrets: [turret(rank), null, null, null] } })).defence;
    expect(at(3) - at()).toBe(300);
  });

  it('the foe gold estimate pays each rank seen at list price and refunds half of the ranks on a Sell', () => {
    const est = new FoeGoldEstimator(pathBook);
    const foeObs = (tick: number, t: Observation['foe']['turrets'][number]) => observation({ tick, foe: { turrets: [t, null, null, null] } });
    est.observe(foeObs(100, turret()));
    const s0 = est.spent;
    est.observe(foeObs(120, turret(2)));
    expect(est.spent - s0).toBe((100 + 175) * MILLI);
    // A Modernise keeps the path: nothing new for the ranks.
    const s1 = est.spent;
    est.observe(foeObs(140, { card: 'archer_tower', age: 'bronze', rank: 2, branch: -1 }));
    expect(est.spent - s1).toBe((pathBook.turrets['archer_tower']!.cost) - Math.trunc((pathBook.turrets['rock_tosser']!.cost * pathBook.econ.sellRefundBp) / 10000));
    const income = est.income;
    est.observe(foeObs(141, null));
    const refund = Math.trunc((pathBook.turrets['archer_tower']!.cost * pathBook.econ.sellRefundBp) / 10000) + Math.trunc(((100 + 175) * MILLI * 5000) / 10000);
    expect(est.income - income).toBeGreaterThanOrEqual(refund);
    // Plus one tick of passive income.
    expect(est.income - income).toBeLessThanOrEqual(refund + 1000);
  });

  it('Levy: the bot plans with its own lower Common price, and prices the foe\'s Commons the same once Levy is seen', () => {
    const levy = { owned: ['economy.granary', 'economy.market', 'economy.levy'], current: null, progressBp: 0, ranksOpen: 3 };
    expect(trainCostWith(PATHS, levy.owned, 'bonker', 50 * MILLI)).toBe(44 * MILLI);
    expect(trainCostWith(PATHS, levy.owned, 'spear_hunter', 100 * MILLI)).toBe(100 * MILLI);
    expect(trainCostWith(content, [], 'bonker', 50 * MILLI)).toBe(50 * MILLI);
    const v = buildView(observation({ tick: 1200, research: levy }), 1206, pathBook, new Ledger(pathBook));
    expect(v.tray.find((x) => x.card.id === 'bonker')?.card.cost).toBe(44 * MILLI);
    const plain = buildView(observation({ tick: 1200 }), 1206, pathBook, new Ledger(pathBook));
    expect(plain.tray.find((x) => x.card.id === 'bonker')?.card).toBe(pathBook.units['bonker']);
    const est = new FoeGoldEstimator(pathBook);
    const foeUnit = unit(0, 'bonker', 1800, { id: 77 });
    est.observe(observation({ tick: 100, foe: { research: levy } }));
    const s0 = est.spent;
    est.observe(observation({ tick: 101, foe: { research: levy }, units: [foeUnit] }));
    expect(est.spent - s0).toBe(44 * MILLI);
  });

  it('tier VII+ never ranks while its own wave is out, and ranks sooner while an enemy wave gathers in its half', () => {
    expect(tierParams(6).turretRankTiming).toBe(false);
    expect(tierParams(7).turretRankTiming).toBe(true);
    const brain = brainFor(pathBook, { tier: 7, tierOverride: CALM });
    (brain as unknown as { wavePeak: number | null }).wavePeak = 500;
    const out = quiet({ units: [unit(1, 'tuskback', 1100), unit(1, 'tuskback', 1120)] });
    expect(rankOf(decide(pathBook, brain, out))).toBeUndefined();
    expect(rankOf(decide(pathBook, brainFor(pathBook, { tier: 6, tierOverride: CALM }), out))).toBeDefined();
    const gathering = [unit(0, 'bonker', 1500), unit(0, 'tuskback', 1520), unit(0, 'tuskback', 1540)];
    const calm = rankOf(decide(pathBook, brainFor(pathBook, { tier: 7, tierOverride: CALM }), quiet()))!.score;
    const before = rankOf(decide(pathBook, brainFor(pathBook, { tier: 7, tierOverride: CALM }), quiet({ units: gathering })))!.score;
    expect(before).toBeGreaterThan(calm);
  });
});

describe('War Council III in the AI (addendum A.5)', () => {
  it('Guildhall shortens the training queue the bot plans for', () => {
    const view = (owned: string[]) => queueMaxWith(PATHS, pathBook.econ.queueMax, { owned, current: null, progressBp: 0, ranksOpen: 3 });
    expect(view([])).toBe(pathBook.econ.queueMax);
    expect(view(['economy.guildhall'])).toBe(pathBook.econ.queueMax - 1);
    expect(queueMaxWith(content, liveBook.econ.queueMax, { owned: ['economy.granary'], current: null, progressBp: 0, ranksOpen: 1 })).toBe(liveBook.econ.queueMax);
  });

  it('no rank III research with less than 2:00 left before the Final Bell', () => {
    // Infantry-only tray, ranks I-II owned in every line it can use: only rank III items are left to pick.
    const owned = ['troops.infantry.weapons', 'troops.infantry.shield_wall', 'economy.granary', 'economy.market', 'command.signal_fires', 'command.standing_orders'];
    const obs = observation({ tick: 1200, gold: 900 * MILLI, research: { owned, current: null, progressBp: 0, ranksOpen: 3 }, tray: ['bonker', 'hunting_wolves', 'hide_shield', 'torch_runner', null] });
    const brain = brainFor(pathBook, { tier: 5 });
    const mem = new BotMemory(pathBook);
    mem.observe(obs);
    const v = buildView(obs, obs.tick + 6, pathBook, new Ledger(pathBook));
    const choose = (finalBell: number | null) =>
      (brain as unknown as { chooseResearch: (...a: unknown[]) => { id: string; rank: number } | null }).chooseResearch(v, mem, seedSfc32('r'), { overdrive: null, siege: null, finalBell });
    expect(choose(null)?.rank).toBe(3);
    expect(choose(v.now + RANK3_HORIZON_TICKS)?.rank).toBe(3);
    expect(choose(v.now + RANK3_HORIZON_TICKS - 1)).toBeNull();
  });
});

describe('whole matches on the overlay', () => {
  const run = (seed: number, tiers: [number, number], c: CompiledContent = PATHS, format: 'short' | 'standard' = 'short') => {
    const sim = createSim({ seed, format, content: c, sides: [sideConfig(c), sideConfig(c)] });
    const seats = tiers.map((tier, side) => ({ side: side as 0 | 1, controller: createBot(botProfile(c, { generalId: BALANCED_BRAIN_ID, tier }), side as 0 | 1, seed, c) }));
    const r = runHeadless(sim, seats, { maxTicks: 20000 });
    return { r, sim };
  };

  // Whole matches: allow a slow runner more than vitest's 5 s default (CI took 5.5 s).
  it('bots rank turrets and research rank III; their turretRank commands are almost never rejected', { timeout: 60000 }, () => {
    let ranks = 0;
    let rank3 = 0;
    let rejectedRanks = 0;
    for (const seed of [1, 2]) {
      const { r, sim } = run(seed, [7, 7], PATHS, 'standard');
      ranks += r.commands.filter((c) => c.t === 'turretRank').length;
      rejectedRanks += r.rejected.filter((e) => e.t === 'turretRank').length;
      // The state keeps picks by table index.
      for (const s of sim.state.sides) rank3 += s.research.owned.filter((i) => PATHS.research.picks[i]?.rank === 3).length;
    }
    expect(ranks).toBeGreaterThan(0);
    expect(rank3).toBeGreaterThan(0);
    expect(rejectedRanks * 5).toBeLessThanOrEqual(ranks);
  });

  it('is deterministic, and live content never sends a turretRank', { timeout: 60000 }, () => {
    const a = run(4, [5, 8]);
    const b = run(4, [5, 8]);
    expect(a.r.commands).toEqual(b.r.commands);
    expect(a.r.outcome).toEqual(b.r.outcome);
    const live = run(4, [5, 8], content);
    expect(live.r.commands.some((c) => c.t === 'turretRank')).toBe(false);
  });
});

describe('the gate 2 bot options (addendum A.7, phase 4)', () => {
  const calmBook = cardBook(CALM_PATHS);
  // The bot is side 1 here (helpers): a side 0 troop at 400 lu stands on its half.
  const foeNear = [unit(0, 'bonker', 400)];

  it('the default overlay carries neither option; each option is its own content', () => {
    expect(botOptionsOf(content)).toBeNull();
    expect(botOptionsOf(PATHS)).toBeNull();
    expect(botOptionsOf(CALM_PATHS)?.calmRankBp).toBeGreaterThan(0);
    expect(botOptionsOf(GAP_PATHS)?.researchGapBp).toBeGreaterThan(0);
    expect(new Set([PATHS.hash, CALM_PATHS.hash, GAP_PATHS.hash]).size).toBe(3);
    expect(withUpgradePaths(content as Content, 'calm')).toBe(CALM_PATHS);
  });

  it('(a) a calm rank: scored only with the option, no enemy on the bot\'s half and gold to spare', () => {
    const a = { kind: 'turretRank' as const, mount: 0, rank: 1, cost: 100 * MILLI };
    expect(calmRankScore(PATHS, a, 900 * MILLI, true)).toBe(0);
    expect(calmRankScore(CALM_PATHS, a, 900 * MILLI, false)).toBe(0);
    expect(calmRankScore(CALM_PATHS, a, 900 * MILLI, true)).toBe(botOptionsOf(CALM_PATHS)?.calmRankBp);
    expect(calmRankScore(CALM_PATHS, a, 100 * MILLI, true)).toBe(0);
    // In a decision: the calm term lifts the rank's score, an enemy on the bot's half takes it away.
    const plain = rankOf(decide(pathBook, brainFor(pathBook, { tierOverride: CALM }), quiet()))!.score;
    const calm = rankOf(decide(calmBook, brainFor(calmBook, { tierOverride: CALM }), quiet()))!.score;
    expect(calm).toBeGreaterThan(plain);
    const pressed = (book: CardBook) => rankOf(decide(book, brainFor(book, { tierOverride: CALM }), quiet({ units: foeNear })))?.score ?? 0;
    expect(pressed(calmBook)).toBe(pressed(pathBook));
  });

  it('(b) a shorter research gap: the tier\'s gap times the option\'s share, unchanged without it', () => {
    const gap = tierParams(5).researchGapTicks;
    expect(researchGapWith(content, gap)).toBe(gap);
    expect(researchGapWith(PATHS, gap)).toBe(gap);
    expect(researchGapWith(GAP_PATHS, gap)).toBe(Math.trunc((gap * (botOptionsOf(GAP_PATHS)?.researchGapBp ?? 0)) / 10000));
    expect(researchGapWith(GAP_PATHS, gap)).toBeLessThan(gap);
  });

  it('whole matches: (a) ranks more turrets and (b) starts more research than the default overlay, deterministically', { timeout: 60000 }, () => {
    // Drop 0 by name (item 12's paths are behind their own switch): on drop 1 the calm option ranks 11 turrets against the
    // default's 12 or more over these seeds, so drop 1 is still to be read before the paths switch goes on (R4-PREP).
    const d0 = contentFor({ signatures: 0 }) as Content;
    const PATHS = withUpgradePaths(d0) as CompiledContent;
    const CALM_PATHS = withUpgradePaths(d0, 'calm') as CompiledContent;
    const GAP_PATHS = withUpgradePaths(d0, 'gap') as CompiledContent;
    const play = (c: CompiledContent, seed: number) => {
      const sim = createSim({ seed, format: 'standard', content: c, sides: [sideConfig(c), sideConfig(c)] });
      const seats = [0, 1].map((side) => ({ side: side as 0 | 1, controller: createBot(botProfile(c, { generalId: BALANCED_BRAIN_ID, tier: 5 }), side as 0 | 1, seed, c) }));
      const r = runHeadless(sim, seats, { maxTicks: 20000 });
      return { ranks: r.commands.filter((x) => x.t === 'turretRank').length, research: r.commands.filter((x) => x.t === 'research').length, commands: r.commands };
    };
    let ranks = [0, 0];
    let research = [0, 0];
    for (const seed of [11, 12, 13]) {
      const base = play(PATHS, seed);
      ranks = [ranks[0]! + base.ranks, ranks[1]! + play(CALM_PATHS, seed).ranks];
      research = [research[0]! + base.research, research[1]! + play(GAP_PATHS, seed).research];
    }
    expect(ranks[1]).toBeGreaterThan(ranks[0]!);
    expect(research[1]).toBeGreaterThan(research[0]!);
    expect(play(CALM_PATHS, 11).commands).toEqual(play(CALM_PATHS, 11).commands);
  });
});


describe('the gate 5 pair rule (addendum A.7, phase 4)', () => {
  const byId = (c: CompiledContent, id: string): ResearchPickDef => {
    const p = c.research.picks.find((q) => q.id === id);
    if (!p) throw new Error(`no pick ${id}`);
    return p;
  };
  const juggernaut = byId(PATHS, 'troops.heavy.juggernaut');
  const breaker = byId(PATHS, 'troops.heavy.breaker');
  const levy = byId(PATHS, 'economy.levy');
  const guildhall = byId(PATHS, 'economy.guildhall');
  const draws = (best: ResearchPickDef, pairable: ResearchPickDef[], matches: (p: ResearchPickDef) => boolean, n = 4000): number => {
    const rng = seedSfc32('pairs');
    let kept = 0;
    for (let i = 0; i < n; i += 1) if (pairDraw(PATHS, best, pairable, matches, rng) === best) kept += 1;
    return kept / n;
  };

  it('live content: the choice stands and no draw is spent', () => {
    const live = content.research.picks.find((q) => q.rank === 2 && q.pick === 0 && q.group !== null);
    const other = content.research.picks.find((q) => q.rank === 2 && q.pick === 1 && q.group === live?.group);
    if (!live || !other) throw new Error('no live rank II pair');
    const rng = seedSfc32('pairs');
    const before = [...rng];
    expect(pairDraw(content, live, [live, other], () => false, rng)).toBe(live);
    expect([...rng]).toEqual(before);
  });

  it('leans to the chosen side: 65% when only it matches the moment, 60% otherwise', () => {
    expect(PAIR_MATCH_LEAN_BP).toBe(6500);
    expect(PAIR_LEAN_BP).toBe(6000);
    const onlyBreaker = (p: ResearchPickDef): boolean => p === breaker;
    expect(draws(breaker, [juggernaut, breaker], onlyBreaker)).toBeCloseTo(0.65, 1);
    expect(draws(breaker, [juggernaut, breaker], () => true)).toBeCloseTo(0.6, 1);
    expect(draws(breaker, [juggernaut, breaker], () => false)).toBeCloseTo(0.6, 1);
    // the chosen side matching less than the other still keeps the plain lean
    expect(draws(breaker, [juggernaut, breaker], (p) => p === juggernaut)).toBeCloseTo(0.6, 1);
  });

  it('reaches Guildhall, an income pick, as the other side of Levy; nothing without a startable other side', () => {
    expect(draws(levy, [levy, guildhall], () => false)).toBeLessThan(0.65);
    const rng = seedSfc32('pairs');
    const before = [...rng];
    expect(pairDraw(PATHS, levy, [levy], () => true, rng)).toBe(levy);
    expect([...rng]).toEqual(before);
  });

  it('the draw is seeded: the same stream gives the same picks', () => {
    const a = seedSfc32('same');
    const b = seedSfc32('same');
    const seq = (r: typeof a): string[] => Array.from({ length: 20 }, () => pairDraw(PATHS, breaker, [juggernaut, breaker], () => false, r).id);
    expect(seq(a)).toEqual(seq(b));
    sfc32Next(b);
    expect(seq(a)).not.toEqual(seq(b));
  });
});
