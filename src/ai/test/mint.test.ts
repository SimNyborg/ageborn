/**
 * The Mint for bots (queue item 42, `docs/design-history/item42-gold-building.md` addendum A4, `src/ai/mint.ts`):
 * who builds it, when and where, the saving goal, the "Mint with a wave coming" mistake, push gate D and the
 * raid on an enemy Mint; real matches on the Mint content; and that the live content plays as before.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CardId, FortKind, Loadout, Observation, ObservedFort, Side } from '@/contracts';
import { unmergedContent } from '@/content/drops';
import { mintContentFor } from '@/content/mint';
import { BP, MILLI, seedSfc32 } from '@/core';
import { createSim } from '@/sim';
import { botFortCard, botProfile, createBot, fortKindsFor, runHeadless } from '@/ai';
import { cardBook } from '../book';
import { FoeGoldEstimator } from '../estimate';
import { fortDefence, fortGoal, planFort, type FortPlanInput } from '../forts';
import { Ledger } from '../ledger';
import { MINT_SCORE, mintPaybackTicks, mintRaidGate, standingFoeMint } from '../mint';
import { pickMistake } from '../mistakes';
import { personalityFor } from '../personalities';
import { tierParams } from '../tiers';
import { buildView, type SeenFort, type View } from '../view';
import { AGES, baselineLoadout, matchConfig, observation, sideConfig, unit } from './helpers';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const liveContent = unmergedContent();

const mintContent = mintContentFor({ unmerged: true });
const book = cardBook(mintContent);
const MINT = 'gold_sluice';
const WALL = Object.values(mintContent.forts).find((f) => f.age === 'stone' && f.fortKind === 'wall')?.id as CardId;

function fortSlot(card: CardId, o: Partial<ObservedFort> & { safe?: boolean[] } = {}): ObservedFort {
  const def = mintContent.forts[card];
  const pads = [160, 230, 300, 640, 820].map((p, i) => {
    const home = i < 3;
    const legal = home || def?.pads === 'any';
    return { p, kind: home ? ('home' as const) : ('field' as const), legal, safe: legal && (o.safe?.[i] ?? true), reason: legal ? null : 'fortPadKind', towerRange: 0 };
  });
  const { safe: _s, ...rest } = o;
  return { card, cost: def?.cost ?? 150, readyTicks: 0, alive: 0, campAlive: false, pads, ...rest };
}

function withFort(obs: Observation, fort: ObservedFort | null): Observation {
  return { ...obs, me: { ...obs.me, fort }, foe: { ...obs.foe, fort: null }, traps: [] };
}

function view(obs: Observation): View {
  return buildView(obs, obs.tick + 6, book, new Ledger(book));
}

function input(o: { tier?: number; general?: string; banking?: boolean; siegeTick?: number | null } = {}): FortPlanInput {
  return {
    book,
    tier: { ...tierParams(o.tier ?? 7), mistakeBp: 0 },
    persona: personalityFor(mintContent, o.general ?? 'echo'),
    banking: o.banking ?? false,
    goal: null,
    urgent: false,
    afterOpening: true,
    campAge: null,
    force: null,
    siegeTick: o.siegeTick ?? null,
  };
}

const stone = baselineLoadout(liveContent, 'stone');
const INF = stone.units[0] as CardId;
const RNG = stone.units[1] as CardId;
const gold = 400 * MILLI;

/** A quiet lane: both armies at their own flags, worth about the same (enemy side 0, bot side 1). */
function quiet(): Observation['units'] {
  return [unit(0, INF, 1700), unit(0, RNG, 1750), unit(1, INF, 300), unit(1, RNG, 250)];
}

describe('who builds a Mint (tiers and Generals)', () => {
  it('tier III and up; the live kind lists are unchanged', () => {
    for (const t of [0, 1, 2]) expect(tierParams(t).mint).toBe(false);
    for (const t of [3, 5, 7, 10]) expect(tierParams(t).mint).toBe(true);
    for (const t of [2, 3, 4]) expect([...tierParams(t).fortKinds].sort()).toEqual(['trap', 'wall']);
    for (const t of [5, 10]) expect([...tierParams(t).fortKinds].sort()).toEqual(['camp', 'tower', 'trap', 'wall']);
    const kinds = (tier: number, g: string): FortKind[] => [...fortKindsFor(tierParams(tier), personalityFor(mintContent, g))].sort();
    expect(kinds(2, 'ledger')).toEqual(['trap', 'wall']);
    expect(kinds(3, 'echo')).toEqual(['mint', 'trap', 'wall']);
    expect(kinds(7, 'ledger')).toEqual(['camp', 'mint', 'trap', 'wall']);
  });

  it('Baroness Ledger brings the Mint from tier III on the Mint content, and her wall on the live content', () => {
    expect(botFortCard(mintContent, 'stone', { generalId: 'ledger', tier: 7 })).toBe(MINT);
    expect(botFortCard(mintContent, 'cosmic', { generalId: 'ledger', tier: 3 })).toBe('ore_crane');
    expect(botFortCard(mintContent, 'stone', { generalId: 'ledger', tier: 2 })).toBe(WALL);
    expect(botFortCard(mintContent, 'stone', { generalId: 'ledger', tier: 7, allowed: (id) => id !== MINT })).toBe(WALL);
    expect(botFortCard(mintContent, 'stone', { generalId: 'echo', tier: 7 })).toBe(WALL);
    for (const age of AGES) for (const tier of [2, 3, 5, 7, 10]) {
      const card = botFortCard(liveContent, age, { generalId: 'ledger', tier });
      expect(card === null || liveContent.forts[card]?.fortKind === 'wall', `${age} ${tier}`).toBe(true);
    }
  });
});

describe('the Mint planner', () => {
  it('builds on a quiet lane on the most rearward safe Home pad, as a spare-gold move', () => {
    const plan = planFort(view(withFort(observation({ gold, units: quiet() }), fortSlot(MINT))), input());
    expect(plan.action).toEqual({ kind: 'fort', pad: 0, card: MINT, cost: 150 * MILLI });
    expect(plan.score).toBe(MINT_SCORE);
    const back = planFort(view(withFort(observation({ gold, units: quiet() }), fortSlot(MINT, { safe: [false, true, true] }))), input());
    expect(back.action?.pad).toBe(1);
    expect(fortGoal(view(withFort(observation({ gold: 0, units: quiet() }), fortSlot(MINT))), input())).toEqual({ amount: (150 + tierParams(7).goldFloat) * MILLI, why: 'mint' });
  });

  it('never with a wave coming or an enemy in its half: that is only the "Mint with a wave coming" mistake', () => {
    // the bot's army still matches the enemy's, so only the quiet-lane rule holds it back
    const mine = [unit(1, INF, 320), unit(1, INF, 340), unit(1, RNG, 260), unit(1, RNG, 270), unit(1, INF, 330)];
    const wave = [unit(0, INF, 1100), unit(0, INF, 1120), unit(0, RNG, 1150), unit(0, RNG, 1170), unit(0, INF, 1190), ...quiet(), ...mine];
    const plan = planFort(view(withFort(observation({ gold, units: wave }), fortSlot(MINT))), input());
    expect(plan.action).toBeNull();
    expect(plan.mintIntoWave?.kind).toBe('fort');
    expect(pickMistake(seedSfc32('m'), { mintIntoWave: plan.mintIntoWave! })).toEqual({ kind: 'mintIntoWave', action: plan.mintIntoWave });
    expect(fortGoal(view(withFort(observation({ gold, units: wave }), fortSlot(MINT))), input())).toBeNull();
    // one enemy trained unit in the bot's half is enough; a summoned one is not
    const one = [unit(0, INF, 900), ...quiet(), ...mine];
    expect(planFort(view(withFort(observation({ gold, units: one }), fortSlot(MINT))), input()).action).toBeNull();
    const summoned = [{ ...unit(0, INF, 900), summoned: true }, ...quiet(), ...mine];
    expect(planFort(view(withFort(observation({ gold, units: summoned }), fortSlot(MINT))), input()).action).not.toBeNull();
  });

  it('needs the army rule, payback before Siege, the price plus the gold float, the tier, and no bank at VII+', () => {
    const behind = [unit(0, INF, 1700), unit(0, RNG, 1750), unit(0, INF, 1720), unit(1, INF, 300)];
    expect(planFort(view(withFort(observation({ gold, units: behind }), fortSlot(MINT))), input()).action).toBeNull();
    const obs = observation({ gold, units: quiet() });
    const v = view(withFort(obs, fortSlot(MINT)));
    const payback = mintPaybackTicks(book, MINT) as number;
    expect(payback).toBe(100 + 6 * 200);
    expect(planFort(v, input({ siegeTick: v.now + payback + 200 })).action).not.toBeNull();
    expect(planFort(v, input({ siegeTick: v.now + payback + 199 })).action).toBeNull();
    expect(planFort(view(withFort(observation({ gold, units: quiet(), phase: 'siege' }), fortSlot(MINT))), input()).action).toBeNull();
    const float = tierParams(7).goldFloat;
    expect(planFort(view(withFort(observation({ gold: (150 + float - 1) * MILLI, units: quiet() }), fortSlot(MINT))), input()).action).toBeNull();
    expect(planFort(v, input({ tier: 2 })).action).toBeNull();
    expect(planFort(v, input({ tier: 3 })).action).not.toBeNull();
    expect(planFort(v, input({ tier: 7, banking: true })).action).toBeNull();
    expect(planFort(v, input({ tier: 5, banking: true })).action).not.toBeNull();
    expect(planFort(view(withFort(obs, fortSlot(MINT, { alive: 1 }))), input()).action).toBeNull();
  });
});

describe('attacking an enemy Mint', () => {
  const foeMint = (o: Partial<SeenFort> = {}): SeenFort => ({ id: 9, card: MINT, kind: 'mint', def: book.forts[MINT], value: 150, p: 1840 * MILLI, hp: 280, maxHp: 280, scaffold: false, mintLeft: 6, ...o });

  it('counts in push gate D at 1 × its price', () => {
    expect(fortDefence([foeMint()], [])).toBe(150);
    expect(fortDefence([{ ...foeMint(), kind: 'wall', card: WALL, value: 125 }], [])).toBe(250);
  });

  it('a standing Mint with payouts left lowers the gate 10% from V (Rook 15%), from VII only at parity', () => {
    const o = { raid: true, parity: false, answer: false, foeForts: [foeMint()], myArmy: 100, defence: 200, floorBp: 8000 };
    expect(mintRaidGate(12000, o)).toBe(10800);
    expect(mintRaidGate(12000, { ...o, answer: true })).toBe(10200);
    expect(mintRaidGate(12000, { ...o, raid: false })).toBe(12000);
    expect(mintRaidGate(12000, { ...o, parity: true })).toBe(12000);
    expect(mintRaidGate(12000, { ...o, parity: true, myArmy: 200 })).toBe(10800);
    expect(mintRaidGate(8500, o)).toBe(8000);
    expect(mintRaidGate(6000, o)).toBe(6000);
    expect(mintRaidGate(12000, { ...o, foeForts: [foeMint({ scaffold: true })] })).toBe(12000);
    expect(mintRaidGate(12000, { ...o, foeForts: [foeMint({ mintLeft: 0 })] })).toBe(12000);
    expect(standingFoeMint([])).toBe(false);
    expect(tierParams(4).mintRaid).toBe(false);
    expect(tierParams(5).mintRaid).toBe(true);
    expect(tierParams(6).mintRaidParity).toBe(false);
    expect(tierParams(7).mintRaidParity).toBe(true);
    expect(BP).toBe(10000);
  });

  it('the view carries the purse of a Mint, and nothing for other forts', () => {
    const obs = observation({ units: [{ ...unit(0, MINT, 1840), fort: 'mint', mintLeft: 7 }, { ...unit(0, WALL, 1770), fort: 'wall' }] });
    const v = buildView(obs, obs.tick + 6, book, new Ledger(book));
    expect(v.foeForts.find((f) => f.kind === 'mint')?.mintLeft).toBe(7);
    expect(v.foeForts.find((f) => f.kind === 'wall')?.mintLeft).toBeUndefined();
  });
});

describe("the estimate of the enemy's gold", () => {
  const foe = (left: number, inTicks: number, id = 7) => ({ ...unit(0, MINT, 1840, { id }), fort: 'mint' as const, mintLeft: left, mintInTicks: inTicks });

  it('keeps the price spent, adds 25 for every payout it sees, and the last payout on a close, with no bounty', () => {
    // the same looks with and without the Mint: the difference is the Mint's gold alone (passive income cancels)
    const steps: [number, ReturnType<typeof foe>[]][] = [
      [20, [foe(10, 150)]],
      [21, [foe(9, 199)]],
      [22, [foe(7, 199)]],
      [30, [foe(1, 5)]],
      [35, []],
    ];
    const est = new FoeGoldEstimator(book);
    const ctl = new FoeGoldEstimator(book);
    const diff: number[] = [];
    for (const [tick, units] of steps) {
      est.observe(observation({ tick, units }));
      ctl.observe(observation({ tick, units: [] }));
      diff.push(est.income - ctl.income);
    }
    expect(est.spent - ctl.spent).toBe(150 * MILLI);
    expect(diff).toEqual([0, 25, 75, 225, 250].map((g) => g * MILLI));
  });

  it("the bot's own Mint closing next to enemies pays the foe nothing; destroyed, it pays half its price", () => {
    const own = (left: number, inTicks: number, id: number) => ({ ...unit(1, MINT, 160, { id }), fort: 'mint' as const, mintLeft: left, mintInTicks: inTicks });
    const closing = new FoeGoldEstimator(book);
    closing.observe(observation({ tick: 20, units: [own(1, 2, 3), unit(0, INF, 170)] }));
    const c0 = closing.income;
    closing.observe(observation({ tick: 22, units: [unit(0, INF, 170)] }));
    expect(closing.income - c0).toBeLessThan(MILLI);
    const broken = new FoeGoldEstimator(book);
    broken.observe(observation({ tick: 20, units: [own(5, 100, 4), unit(0, INF, 170)] }));
    const b0 = broken.income;
    broken.observe(observation({ tick: 21, units: [unit(0, INF, 170)] }));
    expect(broken.income - b0).toBeGreaterThanOrEqual(75 * MILLI);
  });
});

function planWith(kind: FortKind | null): Partial<Record<AgeId, Loadout>> {
  const out: Partial<Record<AgeId, Loadout>> = {};
  for (const age of AGES) {
    const card = kind ? Object.values(mintContent.forts).find((f) => f.age === age && f.fortKind === kind)?.id : undefined;
    out[age] = { ...baselineLoadout(mintContent, age), fort: card ?? null };
  }
  return out;
}

function mintMatch(seed: number, tiers: [number, number], kinds: [FortKind | null, FortKind | null] = ['mint', 'mint'], generals: [string, string] = ['echo', 'echo']) {
  const cfg = { ...matchConfig({ seed, format: 'standard', sides: [sideConfig(mintContent, { level: 7, loadouts: planWith(kinds[0]) }), sideConfig(mintContent, { level: 7, loadouts: planWith(kinds[1]) })] }), content: mintContent };
  const sim = createSim(cfg);
  const seats = [0, 1].map((s) => ({ side: s as Side, controller: createBot(botProfile(mintContent, { generalId: generals[s] as string, tier: tiers[s] as number }), s as Side, seed, mintContent) }));
  const placed: { side: Side; card: CardId; pad: number }[] = [];
  let payouts = 0;
  const result = runHeadless(sim, seats, {
    onEvents: (ev) => {
      for (const e of ev) {
        if (e.e === 'fortPlaced') placed.push({ side: e.side, card: e.card, pad: e.pad });
        if (e.e === 'goldEarned' && e.reason === 'mint') payouts += 1;
      }
    },
  });
  return { result, placed, payouts, hash: sim.hash() };
}

describe('bots build Mints in real matches, under the player rules', () => {
  it('tier VII: Mints go up on Home pads, pay out, are never rejected, and replay the same', { timeout: 60000 }, () => {
    const a = mintMatch(5, [7, 7]);
    expect(a.placed.length).toBeGreaterThan(0);
    expect(a.payouts).toBeGreaterThan(0);
    expect(a.result.rejected.filter((r) => r.t === 'fort')).toEqual([]);
    for (const p of a.placed) {
      expect(mintContent.forts[p.card]?.fortKind).toBe('mint');
      expect(p.pad).toBeLessThan(3);
    }
    expect(mintMatch(5, [7, 7]).hash).toBe(a.hash);
  });

  it('tiers 0-II never build one', { timeout: 60000 }, () => {
    const a = mintMatch(6, [2, 1]);
    expect(a.placed).toEqual([]);
  });
});
