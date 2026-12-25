/**
 * Item 58 change 3's experiment rules (`rules.ts`) at the level of single decisions, on crafted observations: the Home
 * floor, the counter floor, no lone troop into turrets, and play around the enemy's Last Stand. Also the drop 2 gate
 * guard through the train filter those rules share (REVIEW-3 round 1).
 */
import { describe, expect, it } from 'vitest';
import type { CardId, Observation } from '@/contracts';
import { MILLI, seedSfc32 } from '@/core';
import { Brain, floorCounterChanceBp, floorCounterPlan, type DecisionTrace } from '../brain';
import type { CardBook } from '../book';
import { BotMemory } from '../memory';
import { BALANCED_WEIGHTS, personalityFor, weightsBp } from '../personalities';
import { parseRules } from '../rules';
import { tierParams, type TierParams } from '../tiers';
import { fake2Book } from './sig2Helpers';
import { liveBook, observation, sigUnit, viewOf } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
const book = liveBook;
const tray = observation({}).me.tray.filter((c): c is CardId => c !== null);
/** A card's cost in milli-gold, as the view and the actions carry it. */
const cost = (id: CardId): number => book.units[id]?.cost ?? 0;
const cheapest = [...tray].sort((a, b) => cost(a) - cost(b))[0] as CardId;
const byGroup = (g: string): CardId => tray.find((id) => book.units[id]?.group === g) as CardId;

/** A brain with mistakes, openings and War Council items off; `rules` switched on (none: the live brain). */
function brainOf(tier: number, rules: string[] = [], o: { book?: CardBook; over?: Partial<TierParams> } = {}): Brain {
  const b = o.book ?? book;
  const kit = rules.length > 0 ? { rules: parseRules(rules).rules, rng: seedSfc32('rules-decisions') } : undefined;
  return new Brain(
    {
      book: b,
      tier: { ...tierParams(tier), mistakeBp: 0, researchFromTicks: 1_000_000_000, ...o.over },
      persona: personalityFor(b.content, 'echo'),
      weights: weightsBp({ ...BALANCED_WEIGHTS }),
      mistakeBonusBp: 0,
      openings: [],
      ...(kit ? { kit } : {}),
    },
    seedSfc32('rules-decisions-brain'),
  );
}

/** One decision; `history` observations go into the memory first (a base hit is a drop between two of them). */
function decide(brain: Brain, obs: Observation, history: Observation[] = [], b: CardBook = book): DecisionTrace {
  const mem = new BotMemory(b);
  for (const h of history) mem.observe(h);
  mem.observe(obs);
  return brain.decide(viewOf(obs, b), mem, seedSfc32('rules-decisions-decide'));
}

const homeCasts = (t: DecisionTrace) => t.candidates.filter((c) => c.action.kind === 'power' && (c.action.slot ?? 'home') === 'home');
const trainCards = (t: DecisionTrace) => t.candidates.flatMap((c) => (c.action.kind === 'train' ? [c.action.card] : []));
const holds800 = (t: DecisionTrace) => t.candidates.some((c) => c.action.kind === 'stance' && c.action.stance === 'hold' && c.action.holdP === 800);

describe('floor-home: Home defence at a threatened gate (tiers 0-VI)', () => {
  const LOADED = 1_000_000;
  const gate = (o: { near: number[]; ppm?: number; gold?: number; tick?: number; baseHpBp?: number }) =>
    observation({
      side: ME,
      tick: o.tick ?? 2400,
      gold: o.gold ?? 400 * MILLI,
      powerPpm: o.ppm ?? LOADED,
      baseHpBp: o.baseHpBp ?? 10000,
      units: o.near.map((p) => sigUnit(FOE, cheapest, p)),
    });

  it('casts with 2 enemy troops within 450 lu at tier VI, not at tier VII, not with one', () => {
    const two = gate({ near: [300, 420] });
    // Two cheap troops fall short of the live ROI bar; the floor casts anyway.
    expect(homeCasts(decide(brainOf(6), two))).toEqual([]);
    expect(homeCasts(decide(brainOf(6, ['floor-home']), two)).length).toBeGreaterThan(0);
    // Tier VII keeps its bait discipline: the rule adds nothing to what the live brain offers.
    expect(homeCasts(decide(brainOf(7, ['floor-home']), two))).toEqual(homeCasts(decide(brainOf(7), two)));
    // One troop near and no hit: not threatened, so the rule adds nothing.
    const one = gate({ near: [300, 900] });
    expect(homeCasts(decide(brainOf(6, ['floor-home']), one))).toEqual(homeCasts(decide(brainOf(6), one)));
  });

  it('casts after a base hit in the last 2 s, with no troops near', () => {
    const before = gate({ near: [700], tick: 2380 });
    const hit = gate({ near: [700], tick: 2400, baseHpBp: 9900 });
    expect(homeCasts(decide(brainOf(6), hit, [before]))).toEqual([]);
    expect(homeCasts(decide(brainOf(6, ['floor-home']), hit, [before])).length).toBeGreaterThan(0);
    // Without the hit the same field is not a threat.
    expect(homeCasts(decide(brainOf(6, ['floor-home']), gate({ near: [700] })))).toEqual(homeCasts(decide(brainOf(6), gate({ near: [700] }))));
  });

  it('keeps the Home cost back from the trains while the gate is threatened and the slot is 75%+ reloaded', () => {
    const homeCost = viewOf(gate({ near: [] }), book).powerSlots.find((x) => x.slot === 'home')?.cost ?? 0;
    expect(homeCost).toBeGreaterThan(0);
    const gold = homeCost + cost(cheapest) - 1;
    // 80% reloaded: not castable yet, but inside the reserve window.
    const threatened = gate({ near: [300, 420], ppm: 800_000, gold });
    expect(trainCards(decide(brainOf(6), threatened))).toContain(cheapest);
    expect(trainCards(decide(brainOf(6, ['floor-home']), threatened))).toEqual([]);
    // Below 75% reloaded, or with the gate quiet, the gold is free again.
    expect(trainCards(decide(brainOf(6, ['floor-home']), gate({ near: [300, 420], ppm: 700_000, gold })))).toContain(cheapest);
    expect(trainCards(decide(brainOf(6, ['floor-home']), gate({ near: [300, 900], ppm: 800_000, gold })))).toContain(cheapest);
    // Tier VII is outside the floor.
    expect(trainCards(decide(brainOf(7, ['floor-home']), threatened))).toEqual(trainCards(decide(brainOf(7), threatened)));
  });
});

describe('floor-counter: a counter chance that grows with the largest group (tiers with counter depth 0)', () => {
  it('is 0 at a 40% share, 25% at 60%, 50% at 80% and above', () => {
    expect(floorCounterChanceBp(0)).toBe(0);
    expect(floorCounterChanceBp(4000)).toBe(0);
    expect(floorCounterChanceBp(6000)).toBe(2500);
    expect(floorCounterChanceBp(8000)).toBe(5000);
    expect(floorCounterChanceBp(10000)).toBe(5000);
  });

  it('picks the best counter to the largest group by value', () => {
    const heavy = byGroup('heavy');
    const trains = tray.map((card, slot) => ({ kind: 'train' as const, slot, card, cost: cost(card) }));
    const obs = observation({ side: ME, units: [sigUnit(FOE, heavy, 900), sigUnit(FOE, heavy, 950), sigUnit(FOE, byGroup('ranged'), 1000)] });
    const plan = floorCounterPlan(book, viewOf(obs, book).foes, trains);
    expect(plan?.group).toBe('heavy');
    expect(plan && plan.shareBp > 5000).toBe(true);
    expect(plan?.chanceBp).toBe(floorCounterChanceBp(plan?.shareBp ?? 0));
    expect(plan?.action.kind === 'train' && book.units[plan.action.card]?.group).toBe('antiArmor');
    // No enemy troops or no trains: no plan.
    expect(floorCounterPlan(book, [], trains)).toBeNull();
    expect(floorCounterPlan(book, viewOf(obs, book).foes, [])).toBeNull();
  });
});

describe('floor-turrets: no lone troop into the enemy turrets', () => {
  const turret = { card: observation({}).me.turretCards[0] as CardId, age: 'stone' as const };
  // Gold for one of the dearest troop but not two. Against turrets the push gate fails and the bot banks for a wave
  // until its gold reaches the wave or the pop cap's worth; a pop of 50 of 60 caps that at 100 gold, so the pot below is
  // spent as a wave, which is where a lone troop would walk into the turrets.
  const dear = [...tray].sort((a, b) => cost(b) - cost(a))[0] as CardId;
  const pot = Math.trunc((3 * cost(dear)) / 2);
  const paidTwice = tray.filter((id) => 2 * cost(id) <= pot).sort();
  const lone = (o: { turrets: number; gold?: number; mine?: boolean }) =>
    observation({
      side: ME,
      tick: 2400,
      pop: 50,
      gold: o.gold ?? pot,
      foe: { turrets: [0, 1, 2, 3].map((i) => (i < o.turrets ? turret : null)) },
      units: o.mine ? [sigUnit(ME, cheapest, 200)] : [],
    });
  const trains = (b: Brain, obs: Observation) => [...new Set(trainCards(decide(b, obs)))].sort();

  it('holds a single troop against 2+ turrets at tiers 0-II unless two are paid for', () => {
    expect(paidTwice.length).toBeGreaterThan(0);
    expect(paidTwice).not.toContain(dear);
    expect(trains(brainOf(1), lone({ turrets: 2 }))).toContain(dear);
    expect(trains(brainOf(1, ['floor-turrets']), lone({ turrets: 2 }))).toEqual(paidTwice);
    // Two of the dearest paid for: it goes.
    expect(trains(brainOf(1, ['floor-turrets']), lone({ turrets: 2, gold: 2 * cost(dear) }))).toContain(dear);
    // One turret is fair game at tiers 0-II; a troop already on the lane is company.
    expect(trains(brainOf(1, ['floor-turrets']), lone({ turrets: 1 }))).toEqual(trains(brainOf(1), lone({ turrets: 1 })));
    expect(trains(brainOf(1, ['floor-turrets']), lone({ turrets: 2, mine: true }))).toEqual(trains(brainOf(1), lone({ turrets: 2, mine: true })));
  });

  it('holds it against 1+ turret from tier III', () => {
    expect(trains(brainOf(3), lone({ turrets: 1 }))).toContain(dear);
    expect(trains(brainOf(3, ['floor-turrets']), lone({ turrets: 1 }))).toEqual(paidTwice);
    expect(trains(brainOf(3, ['floor-turrets']), lone({ turrets: 0 }))).toEqual(trains(brainOf(3), lone({ turrets: 0 })));
  });
});

describe('last-stand: waiting out the enemy horn (III+)', () => {
  const RADIUS_LU = book.econ.lastStandRadius / MILLI;
  const band = 2000 - Math.trunc(RADIUS_LU / 2);
  const field = (o: { tick: number; inBand: number; horn?: Observation['foe']['lastStand']; foeBp?: number; stance?: 'charge' | 'hold'; holdP?: number }) =>
    observation({
      side: ME,
      tick: o.tick,
      gold: 0,
      stance: o.stance ?? 'charge',
      holdP: o.holdP ?? 320,
      foe: { lastStand: o.horn ?? 'armed', baseHpBp: o.foeBp ?? 4000 },
      units: Array.from({ length: o.inBand }, () => sigUnit(ME, cheapest, band)),
    });

  it('starts with more than 6 own troops in the band while the horn is armed or charging', () => {
    expect(holds800(decide(brainOf(5, ['last-stand']), field({ tick: 2400, inBand: 7 })))).toBe(true);
    expect(holds800(decide(brainOf(5, ['last-stand']), field({ tick: 2400, inBand: 7, horn: 'charging' })))).toBe(true);
    expect(holds800(decide(brainOf(5, ['last-stand']), field({ tick: 2400, inBand: 6 })))).toBe(false);
    expect(holds800(decide(brainOf(5, ['last-stand']), field({ tick: 2400, inBand: 7, horn: 'locked' })))).toBe(false);
    // Tier II plays no Last Stand; the live brain never holds at 800 for it.
    expect(holds800(decide(brainOf(2, ['last-stand']), field({ tick: 2400, inBand: 7 })))).toBe(false);
    expect(holds800(decide(brainOf(5), field({ tick: 2400, inBand: 7 })))).toBe(false);
  });

  it('keeps holding as the troops walk back, ends after 15 s, then waits out a 15 s cooldown', () => {
    const b = brainOf(5, ['last-stand']);
    expect(holds800(decide(b, field({ tick: 2400, inBand: 7 })))).toBe(true);
    // The hold is in place (stance hold at 800): no new stance order, but the hold still counts while the horn lasts.
    expect(holds800(decide(b, field({ tick: 2600, inBand: 0 })))).toBe(true);
    expect(holds800(decide(b, field({ tick: 2400 + 300, inBand: 7 })))).toBe(false);
    // Cooldown: 15 s from the end.
    expect(holds800(decide(b, field({ tick: 2700 + 200, inBand: 7 })))).toBe(false);
    expect(holds800(decide(b, field({ tick: 2700 + 300, inBand: 7 })))).toBe(true);
  });

  it('ends when the stand has fired or the enemy base is down to 15%', () => {
    const fired = brainOf(5, ['last-stand']);
    expect(holds800(decide(fired, field({ tick: 2400, inBand: 7 })))).toBe(true);
    expect(holds800(decide(fired, field({ tick: 2420, inBand: 7, horn: 'used' })))).toBe(false);
    const finish = brainOf(5, ['last-stand']);
    expect(holds800(decide(finish, field({ tick: 2400, inBand: 7 })))).toBe(true);
    expect(holds800(decide(finish, field({ tick: 2420, inBand: 7, foeBp: 1500 })))).toBe(false);
  });
});

describe('the train filter keeps the drop 2 gate guard (REVIEW-3 round 1, finding 1)', () => {
  const TRAY = ['riveter', 'carbineer', 'steam_golem', 'sapper', 'flare_spotter', 'trench_mortar', 'steam_driller'];
  const TURRETS = ['mortar_pit', 'boiler_mortar', 'steam_hammer', 'gatling_gun'];
  const near = observation({
    side: ME,
    tick: 2400,
    ageIndex: 4,
    gold: 120 * MILLI,
    treasury: 3,
    mountsOwned: 2,
    tray: TRAY,
    turretCards: TURRETS,
    units: [{ ...sigUnit(FOE, 'sapper', 300), burrowed: true }],
  });

  it('a tier V bot that is not training (idle) still trains its melee guard against a burrowed tunneler', () => {
    for (const rules of [[], ['floor']]) {
      const b = brainOf(5, rules, { book: fake2Book });
      // Idle after a float-gold mistake (`idleUntil`): no ordinary train this decision, only the guard's.
      (b as unknown as { idleUntil: number }).idleUntil = near.tick + 100;
      const t = decide(b, near, [], fake2Book);
      expect(t.sig2?.guard).toBe(true);
      expect(trainCards(t)).toContain('riveter');
    }
  });
});
