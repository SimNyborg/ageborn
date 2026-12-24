/**
 * The AI and the upgrade paths (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum A.5):
 * turret ranks beside Modernise by tier and General, the Heavy Shot / Tar Shot choice, rank III research timing, the
 * Guildhall queue, and whole matches on the overlay. On live content none of it appears.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Observation } from '@/contracts';
import { MILLI, seedSfc32 } from '@/core';
import { withUpgradePaths } from '@/content/upgradePaths';
import type { Content } from '@/content/types';
import { createSim } from '@/sim';
import { botProfile, createBot, runHeadless, BALANCED_BRAIN_ID } from '@/ai';
import { cardBook, type CardBook } from '../book';
import { Brain, type DecisionTrace } from '../brain';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { chooseTurretRank, heavyShareBp, queueMaxWith, RANK3_HORIZON_TICKS, turretRankScore } from '../paths';
import { BALANCED_WEIGHTS, personalityFor, weightsBp, type Weights } from '../personalities';
import { tierParams, type TierParams } from '../tiers';
import { buildView } from '../view';
import { content, observation, sideConfig, unit } from './helpers';

const PATHS = withUpgradePaths(content as Content) as CompiledContent;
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

  it('bots rank turrets and research rank III; their turretRank commands are almost never rejected', () => {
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

  it('is deterministic, and live content never sends a turretRank', () => {
    const a = run(4, [5, 8]);
    const b = run(4, [5, 8]);
    expect(a.r.commands).toEqual(b.r.commands);
    expect(a.r.outcome).toEqual(b.r.outcome);
    const live = run(4, [5, 8], content);
    expect(live.r.commands.some((c) => c.t === 'turretRank')).toBe(false);
  });
});
