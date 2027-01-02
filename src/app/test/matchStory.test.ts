/**
 * The match story (queue item 58 change 6, part a): the sampler reads the public observation only and is
 * deterministic, the army lead and the decisive base lead follow their rules, the turning point and its moment come
 * from the events, idle gold and the economy picks count what they should, and real AI matches give the same story
 * twice. The switch is off for players.
 */
import { describe, expect, it } from 'vitest';
import type { MatchOutcome, Observation, Side, Sim, SimEvent } from '@/contracts';
import { botProfile, createBot, runHeadless } from '@/ai';
import { content } from '@/content';
import { MATCH_STORY_TUNING } from '@/content/matchStory';
import { createSim } from '@/sim';
import { FixedClock } from '@/contracts/fakes/clock';
import { botSeed, createBattle } from '../battle';
import { MemoryKeyValueStore } from '../eventLog';
import { buildServices, DEFAULT_CHOICE } from '../services';
import { quickBattle } from '../matchSetup';
import { armyLeader, armyLeadOf, comebackTick, decisiveTick, evolveGap, GuardedStory, MatchStoryRecorder, sampleFrame, unitValue, type MatchStory, type StoryFrame, type StorySimView } from '../matchStory';
import { MATCH_STORY_RELEASED, matchStoryOn } from '../matchStorySwitch';
import { DefeatCauseTracker } from '../defeatCause';
import { ledgerView } from '@/ui/screens/result/story/model';

const T = MATCH_STORY_TUNING;
/** Two real Stone Age troop cards (one of them a squad if the content has one). */
const UNIT_A = Object.values(content.units).find((u) => u.age === 'stone' && !u.squad)!.id;
const SQUAD = Object.values(content.units).find((u) => u.squad)?.id ?? null;

type ObsUnit = Observation['units'][number];
const unit = (id: number, side: Side, card: string, p: number, extra: Partial<ObsUnit> = {}): ObsUnit =>
  ({ id, side, card, level: 1, p, hp: 10, maxHp: 10, shield: 0, air: false, summoned: false, ...extra }) as ObsUnit;

function obs(o: { side?: Side; tick?: number; units?: ObsUnit[]; gold?: number; holdP?: number; meBp?: number; foeBp?: number }): Observation {
  return {
    tick: o.tick ?? 20,
    side: o.side ?? 0,
    units: o.units ?? [],
    me: { gold: (o.gold ?? 0) * 1000, holdP: o.holdP ?? 400, baseHpBp: o.meBp ?? 10_000 },
    foe: { baseHpBp: o.foeBp ?? 10_000 },
  } as unknown as Observation;
}

const frame = (tick: number, a0: number, a1: number, b0 = 10_000, b1 = 10_000): StoryFrame => ({ tick, army: [a0, a1], baseBp: [b0, b1], gold: 0, behindFlag: true });

describe('the match-story switch', () => {
  it('covers both values of the release switch: on for every player when true, the dev flag still overriding', () => {
    expect(matchStoryOn('', true)).toBe(true);
    expect(matchStoryOn('', false)).toBe(false);
    expect(matchStoryOn('?dev=1&story=0', true)).toBe(false);
    expect(matchStoryOn('?dev=1&story=1', false)).toBe(true);
    // the flag needs dev=1
    expect(matchStoryOn('?story=0', true)).toBe(true);
    expect(matchStoryOn('?story=1', false)).toBe(false);
  });

  it('is on for every player, and only the dev flag turns it off', () => {
    expect(MATCH_STORY_RELEASED).toBe(true);
    expect(matchStoryOn('')).toBe(true);
    expect(matchStoryOn('?story=0')).toBe(true);
    expect(matchStoryOn('?dev=1&story=1')).toBe(true);
    expect(matchStoryOn('?dev=1&story=0')).toBe(false);
  });
});

describe('the sampler', () => {
  it("values each side's trained troops at card cost (squads share it), never summons, forts or the dying", () => {
    const units = [
      unit(1, 0, UNIT_A, 100_000),
      unit(2, 1, UNIT_A, 300_000),
      unit(3, 1, UNIT_A, 200_000, { summoned: true }),
      unit(4, 0, UNIT_A, 50_000, { fort: 'wall' }),
      unit(5, 0, UNIT_A, 60_000, { hp: 0 }),
      ...(SQUAD ? [unit(6, 1, SQUAD, 250_000)] : []),
    ];
    const f = sampleFrame(obs({ units, meBp: 7_500, foeBp: 9_000 }), content);
    const cost = content.units[UNIT_A]!.cost;
    expect(f.army[0]).toBe(cost);
    expect(f.army[1]).toBe(cost + (SQUAD ? Math.trunc(content.units[SQUAD]!.cost / content.units[SQUAD]!.squad!.count) : 0));
    expect(f.baseBp).toEqual([7_500, 9_000]);
    if (SQUAD) expect(unitValue(content, SQUAD) * content.units[SQUAD]!.squad!.count).toBeLessThanOrEqual(content.units[SQUAD]!.cost);
  });

  it('maps the observer to its own side, and the flag to its own troops only', () => {
    // observer side 1: its base is `me`
    const f = sampleFrame(obs({ side: 1, meBp: 3_000, foeBp: 8_000, gold: 512, holdP: 400, units: [unit(1, 1, UNIT_A, 350_000), unit(2, 0, UNIT_A, 1_900_000)] }), content);
    expect(f.baseBp).toEqual([8_000, 3_000]);
    expect(f.gold).toBe(512);
    expect(f.behindFlag).toBe(true);
    // one own troop past the 400 lu flag (p in milli-lu)
    expect(sampleFrame(obs({ side: 1, units: [unit(1, 1, UNIT_A, 400_001)] }), content).behindFlag).toBe(false);
    expect(sampleFrame(obs({ units: [] }), content).behindFlag).toBe(true);
  });

  it('is deterministic: the same observation gives the same frame', () => {
    const o = obs({ units: [unit(1, 0, UNIT_A, 100_000), unit(2, 1, UNIT_A, 900_000)], gold: 77 });
    expect(sampleFrame(o, content)).toEqual(sampleFrame(structuredClone(o), content));
  });
});

describe('the army lead and the decisive base lead', () => {
  it('changes hands only past ×1.25 and +100 gold, held for 5 samples; the change dates from where the lead began', () => {
    const fr: StoryFrame[] = [];
    let t = 0;
    const push = (n: number, a0: number, a1: number): void => {
      for (let i = 0; i < n; i += 1) fr.push(frame((t += 20), a0, a1));
    };
    push(3, 100, 100); // level
    push(4, 300, 100); // side 0 leads 4 samples: not yet
    push(1, 100, 100);
    push(6, 300, 100); // side 0 leads 6 samples: takes it at the first
    push(5, 260, 240); // within the dead band: no change
    push(6, 100, 400); // side 1 takes it (confirmed at its fifth sample)
    const { changes, held } = armyLeadOf(fr, T);
    expect(changes).toEqual([
      { tick: 9 * 20, side: 0 },
      { tick: 20 * 20, side: 1 },
    ]);
    // side 0 holds from its confirmation (sample 14) to side 1's (sample 25), side 1 for the last sample
    expect(held).toEqual([(25 - 14) * 20, 20]);
  });

  it("finds the start of the winner's last decisive base lead", () => {
    const fr = [frame(20, 0, 0, 10_000, 10_000), frame(40, 0, 0, 7_000, 9_000), frame(60, 0, 0, 9_000, 7_000), frame(80, 0, 0, 9_000, 8_800), frame(100, 0, 0, 9_000, 7_000), frame(120, 0, 0, 8_000, 0)];
    // winner 0: lead below 5 points at 80, so the final stretch starts at 100 (20 points)
    expect(decisiveTick(fr, 0, T)).toBe(100);
    // a close Final Bell: never 15 points, so the stretch's start
    expect(decisiveTick([frame(20, 0, 0, 9_000, 8_400), frame(40, 0, 0, 9_000, 8_300)], 0, T)).toBe(20);
    // the winner never led: the last sample
    expect(decisiveTick([frame(20, 0, 0, 5_000, 9_000)], 0, T)).toBe(20);
  });

  it('averages the age race over the ages both sides raced', () => {
    expect(evolveGap([[], [100]])).toBeNull();
    expect(evolveGap([[100, 300], [220, 340, 900]])).toBe(Math.trunc(((120 + 40) * 50) / 2));
  });
});

/** A recorder fed made-up ticks: `steps[i]` are the events of tick i+1; frames come from `armies`. */
function story(steps: SimEvent[][], armies: (t: number) => [number, number, number, number], outcome: MatchOutcome, rec = new MatchStoryRecorder(content, 0)): MatchStory {
  const sim: StorySimView = {
    state: { tick: 0 },
    observe: (side) => {
      const [a0, a1, b0, b1] = armies(sim.state.tick);
      const cost = content.units[UNIT_A]!.cost;
      const units: ObsUnit[] = [];
      for (let i = 0; i < Math.round(a0 / cost); i += 1) units.push(unit(i, 0, UNIT_A, 100_000));
      for (let i = 0; i < Math.round(a1 / cost); i += 1) units.push(unit(1000 + i, 1, UNIT_A, 1_900_000));
      return obs({ side, tick: sim.state.tick, units, meBp: side === 0 ? b0 : b1, foeBp: side === 0 ? b1 : b0 });
    },
  };
  for (let i = 0; i < steps.length; i += 1) {
    (sim.state as { tick: number }).tick = i + 1;
    rec.update(steps[i] ?? [], sim);
  }
  return rec.finish(outcome);
}

const died = (tick: number, side: Side, killerKind: 'unit' | 'lastStand' | 'power', bountyGold = 0, x = 1_000_000): SimEvent =>
  ({ e: 'died', tick, id: tick * 10 + side, side, card: UNIT_A, killerId: null, killerCard: null, killerKind, killerSide: side === 0 ? 1 : 0, bountyGold, bountyXp: 0, x }) as SimEvent;

describe('the turning point and its moment', () => {
  it("names the winner's Last Stand when it broke the army just before the turn", () => {
    const n = 1200;
    const steps: SimEvent[][] = Array.from({ length: n }, () => []);
    // side 1's Last Stand fires at tick 380 and kills three of side 0's troops
    steps[379] = [{ e: 'lastStandFire', tick: 380, side: 1 } as SimEvent, died(380, 0, 'lastStand'), died(380, 0, 'lastStand'), died(380, 0, 'lastStand')];
    const c = content.units[UNIT_A]!.cost;
    // side 0 leads the army until 400, then side 1 does; side 1's base lead grows from 600
    const armies = (t: number): [number, number, number, number] => (t < 400 ? [6 * c, 2 * c, 10_000, 10_000] : [c, 6 * c, t < 600 ? 10_000 : 6_000, 10_000]);
    const s = story(steps, armies, { winner: 1, reason: 'baseDestroyed', tick: n, baseHpBp: [0, 10_000] });
    expect(s.leadChanges.map((x) => x.side)).toEqual([0, 1]);
    expect(s.turningPoint).toMatchObject({ leader: 1, by: 'army', atMs: 400 * 50 });
    expect(s.turningPoint?.moment).toEqual({ kind: 'lastStand', side: 1, atMs: 380 * 50, kills: 3 });
    expect(s.markers).toContainEqual({ kind: 'lastStand', side: 1, atMs: 380 * 50 });
    expect(s.lostValue[0]).toBe(3 * c);
    expect(s.killValue[1]).toBe(3 * c);
    // the last frame is the end itself
    expect(s.baseGap[s.baseGap.length - 1]).toBe(-10_000);
  });

  it("keeps the winner's change when the loser retakes the army lead after the decisive base lead (a late surge)", () => {
    const n = 1000;
    const c = content.units[UNIT_A]!.cost;
    // side 0 takes the army lead from tick 100; its base lead becomes decisive at 400 (side 1's base falls to 60%);
    // side 1 surges back from 600 and holds the army lead to the end, but side 0 wins at the Bell
    const armies = (t: number): [number, number, number, number] => [t >= 100 && t < 600 ? 6 * c : c, t >= 600 ? 6 * c : c, 10_000, t < 400 ? 10_000 : 6_000];
    const s = story(
      Array.from({ length: n }, () => []),
      armies,
      { winner: 0, reason: 'finalBell', tick: n, baseHpBp: [10_000, 6_000] },
    );
    // both changes are seen, and the last one of the match is the loser's
    expect(s.leadChanges).toEqual([
      { atMs: 100 * 50, side: 0 },
      { atMs: 600 * 50, side: 1 },
    ]);
    // the turning point is the last change at or before the decisive lead: the winner's, not the late surge
    expect(s.turningPoint).toMatchObject({ leader: 0, by: 'army', atMs: 100 * 50, decisiveMs: 400 * 50 });
  });

  it('falls back to the decisive base lead when no army lead changed before it', () => {
    const n = 400;
    const s = story(
      Array.from({ length: n }, () => []),
      (t) => [0, 0, 10_000, t < 200 ? 10_000 : 6_000],
      { winner: 0, reason: 'finalBell', tick: n, baseHpBp: [10_000, 6_000] },
    );
    expect(s.leadChanges).toEqual([]);
    expect(s.turningPoint).toMatchObject({ leader: 0, by: 'base', atMs: 200 * 50, decisiveMs: 200 * 50, moment: { kind: 'none' } });
  });

  it('names a comeback: the winner was far behind on the base and turned it for good in the last third', () => {
    const n = 1200;
    const c = content.units[UNIT_A]!.cost;
    // side 0 takes the army lead early and holds it; side 0's base falls to 20% from tick 300, side 1's base is worn
    // down from 700 and falls below side 0's at tick 900 (the last third of the match); side 0 wins
    const armies = (t: number): [number, number, number, number] => [6 * c, c, t < 300 ? 10_000 : 2_000, t < 700 ? 10_000 : t < 900 ? 4_000 : 1_000];
    const s = story(Array.from({ length: n }, () => []), armies, { winner: 0, reason: 'baseDestroyed', tick: n, baseHpBp: [2_000, 0] });
    // dated where it began: the last sample at the deepest deficit (20% against 100%, until side 1's base falls at 700)
    expect(s.turningPoint).toMatchObject({ leader: 0, by: 'comeback', atMs: 680 * 50, levelMs: 900 * 50, lowBp: 2_000 });
  });

  it('keeps the army change when the base turn came early or the deficit was small', () => {
    const f = (tick: number, b0: number, b1: number): StoryFrame => frame(tick, 0, 0, b0, b1);
    // behind by 30% until a third of the way: too early for a comeback
    expect(comebackTick([f(20, 7_000, 10_000), f(400, 7_000, 10_000), f(420, 9_000, 7_000), f(1200, 9_000, 0)], 0, T)).toBeNull();
    // behind by only 10% before a late turn: not a comeback
    expect(comebackTick([f(20, 9_000, 10_000), f(1000, 9_000, 10_000), f(1020, 9_000, 8_000), f(1200, 9_000, 0)], 0, T)).toBeNull();
    // behind by 30%, turned at 1020 of 1200: a comeback
    expect(comebackTick([f(20, 7_000, 10_000), f(1000, 7_000, 10_000), f(1020, 7_000, 6_000), f(1200, 7_000, 0)], 0, T)).toEqual({ from: 1000, level: 1020, lowBp: 7_000 });
    // the winner was never behind
    expect(comebackTick([f(20, 10_000, 9_000), f(1200, 10_000, 0)], 0, T)).toBeNull();
  });

  it('draws the army line on the lane while neither army leads by the rule, and counts the time it spends on each side', () => {
    const n = 600;
    const c = content.units[UNIT_A]!.cost;
    // side 0 slightly ahead (inside the even band) until 200, clearly ahead until 400, then side 1 clearly ahead
    const armies = (t: number): [number, number, number, number] => (t < 200 ? [c + 50, c, 10_000, 10_000] : t < 400 ? [4 * c, c, 10_000, 10_000] : [c, 4 * c, 10_000, 10_000]);
    const s = story(Array.from({ length: n }, () => []), armies, { winner: 1, reason: 'finalBell', tick: n, baseHpBp: [10_000, 9_000] });
    // inside the band the drawn line lies on the lane although the raw lead is positive
    expect(s.armyLead[3]).toBe(50);
    expect(s.armyShown[3]).toBe(0);
    expect(armyLeader({ army: [c + 50, c] }, T)).toBeNull();
    // the time the drawn line spends on each side is what the ledger says
    const onSide = (sign: number): number => s.armyShown.reduce((a, v, i) => a + (Math.sign(v) === sign ? s.frameMs[i]! - (s.frameMs[i - 1] ?? s.frameMs[i]!) : 0), 0);
    expect(s.armyAheadMs).toEqual([onSide(1), onSide(-1)]);
    expect(Math.abs(s.armyAheadMs[0] - 200 * 50)).toBeLessThanOrEqual(1000);
  });

  it("gives the turning point to the winner when the loser took the last army lead before the decisive tick", () => {
    const n = 800;
    const c = content.units[UNIT_A]!.cost;
    // side 0 leads the army from 100; side 1 retakes it at 300; side 0's base lead becomes decisive at 500 and side 0 wins
    const armies = (t: number): [number, number, number, number] => [t >= 100 && t < 300 ? 6 * c : c, t >= 300 ? 6 * c : c, 10_000, t < 500 ? 10_000 : 6_000];
    const s = story(Array.from({ length: n }, () => []), armies, { winner: 0, reason: 'finalBell', tick: n, baseHpBp: [10_000, 6_000] });
    expect(s.leadChanges.map((x) => x.side)).toEqual([0, 1]);
    // not "They took the lead" on side 0's Victory: the winner's base at the decisive tick
    expect(s.turningPoint).toMatchObject({ leader: 0, by: 'base', atMs: 500 * 50, decisiveMs: 500 * 50 });
    // the headline names the winner from both seats (here their ink led longer, so the war turned at the decisive tick)
    expect(ledgerView(s).head).toMatchObject({ key: 'stakes.story.tp.turned.me', favours: 'me', atMs: 500 * 50 });
    expect(ledgerView({ ...s, side: 1 }).head).toMatchObject({ key: 'stakes.story.tp.turned.foe', favours: 'foe' });
  });

  it('has no turning point in a draw', () => {
    const s = story([[], []], () => [0, 0, 10_000, 10_000], { winner: null, reason: 'finalBell', tick: 2, baseHpBp: [10_000, 10_000] });
    expect(s.turningPoint).toBeNull();
  });

  it('splits fights after 3 s without contact', () => {
    const steps: SimEvent[][] = Array.from({ length: 400 }, () => []);
    steps[9] = [died(10, 1, 'unit')];
    steps[49] = [died(50, 1, 'unit')]; // 2 s later: same fight
    steps[200] = [died(201, 0, 'unit')]; // much later: a new one
    const s = story(steps, () => [0, 0, 10_000, 10_000], { winner: 0, reason: 'finalBell', tick: 400, baseHpBp: [10_000, 9_000] });
    const c = content.units[UNIT_A]!.cost;
    expect(s.fights).toEqual([
      { startMs: 500, endMs: 2500, lost: [0, 2 * c], lastStandLost: [0, 0], powerLost: [0, 0] },
      { startMs: 201 * 50, endMs: 201 * 50, lost: [c, 0], lastStandLost: [0, 0], powerLost: [0, 0] },
    ]);
  });
});

describe('idle gold and the economy picks', () => {
  it('counts gold above 400 held behind the flag for 20 s or more, in one stretch', () => {
    const rec = new MatchStoryRecorder(content, 0);
    const sim: StorySimView = { state: { tick: 0 }, observe: () => obs({ tick: sim.state.tick, gold: sim.state.tick < 600 ? 500 : sim.state.tick < 700 ? 100 : 450 }) };
    for (let t = 1; t <= 1000; t += 1) {
      (sim.state as { tick: number }).tick = t;
      rec.update([], sim);
    }
    const s = rec.finish({ winner: 0, reason: 'finalBell', tick: 1000, baseHpBp: [10_000, 10_000] });
    // 20..600 is 29 s (a stretch); 700..1000 is 15 s (too short)
    expect(s.idle.stretches).toEqual([{ startMs: 1000, ms: 29_000 }]);
    expect(s.idle.peakGold).toBe(500);
    expect(s.idle.ms).toBe(29_000);
  });

  it("counts the idle gold of the recorder's own seat only", () => {
    const recs = [new MatchStoryRecorder(content, 0), new MatchStoryRecorder(content, 1)] as const;
    // each seat sees its own gold: side 0 hoards 500, side 1 spends down to 100
    const sim: StorySimView = { state: { tick: 0 }, observe: (side) => obs({ side, tick: sim.state.tick, gold: side === 0 ? 500 : 100 }) };
    for (let t = 1; t <= 1000; t += 1) {
      (sim.state as { tick: number }).tick = t;
      for (const r of recs) r.update([], sim);
    }
    const end: MatchOutcome = { winner: 0, reason: 'finalBell', tick: 1000, baseHpBp: [10_000, 10_000] };
    const [s0, s1] = [recs[0].finish(end), recs[1].finish(end)];
    expect(s0.idle.ms).toBeGreaterThanOrEqual(T.idleHoldMs);
    expect(s0.idle.peakGold).toBe(500);
    expect(s1.idle).toEqual({ ms: 0, peakGold: 0, stretches: [] });
  });

  it("returns the Granary's income while owned and Bounty Hunters' added share of each bounty", () => {
    const granary = content.research.picks.find((p) => p.id === 'economy.granary')!;
    const hunters = content.research.picks.find((p) => p.id === 'economy.bounty_hunters')!;
    const income = granary.effects.find((e) => e.kind === 'income') as { milliGoldPerSec: number };
    const add = (hunters.effects.find((e) => e.kind === 'bounty') as { addBp: number }).addBp;
    const base = content.economy.bountyGoldBp;
    const steps: SimEvent[][] = Array.from({ length: 2000 }, () => []);
    steps[99] = [{ e: 'researchStarted', tick: 100, side: 0, pick: granary.id, cost: 150_000, endTick: 300 } as SimEvent];
    steps[299] = [{ e: 'researchDone', tick: 300, side: 0, pick: granary.id } as SimEvent];
    steps[399] = [{ e: 'researchStarted', tick: 400, side: 0, pick: hunters.id, cost: 250_000, endTick: 500 } as SimEvent];
    steps[499] = [{ e: 'researchDone', tick: 500, side: 0, pick: hunters.id } as SimEvent];
    // a unit kill by side 0 in side 1's half with Bounty Hunters on: gold = cost × (base + add)
    const gold = Math.trunc((100_000 * (base + add)) / 10_000);
    steps[999] = [died(1000, 1, 'unit', gold, 1_500_000)];
    const s = story(steps, () => [0, 0, 10_000, 10_000], { winner: 0, reason: 'finalBell', tick: 2000, baseHpBp: [10_000, 9_000] });
    const g = s.economy.find((e) => e.id === granary.id)!;
    expect(g).toEqual({ id: granary.id, side: 0, cost: 150, returned: Math.trunc((Math.trunc(income.milliGoldPerSec / 20) * 1700) / 1000), fromMs: 15_000 });
    const h = s.economy.find((e) => e.id === hunters.id)!;
    expect(h.cost).toBe(250);
    expect(h.returned).toBe(Math.trunc(Math.trunc((gold * add) / (base + add)) / 1000));
  });
});

const GENERALS = ['kettle', 'pip', 'moss', 'rook', 'tempest', 'ledger'];

/** A real AI match with a recorder for each seat; the recorders see only `state.tick` and `observe`. */
function play(seed: number): { stories: [MatchStory, MatchStory]; outcome: MatchOutcome | null; observes: number; observed: [Side[], Side[]]; ticks: number; rope: [DefeatCauseTracker, DefeatCauseTracker] } {
  const setup = quickBattle(null, content, { generalId: GENERALS[seed % GENERALS.length]!, displayName: 'AI', format: 'short', seed });
  const sim = createSim(setup.config);
  const recs = [new MatchStoryRecorder(setup.config.content, 0), new MatchStoryRecorder(setup.config.content, 1)] as const;
  let observes = 0;
  // the seat each recorder asked to observe, call by call
  const observed: [Side[], Side[]] = [[], []];
  // each recorder's view of the sim: the tick and the observation, and nothing else (any other read throws)
  const viewFor = (seat: Side): StorySimView =>
    new Proxy({} as StorySimView, {
      get(_t, key) {
        if (key === 'state') return new Proxy({}, { get: (_s, k) => (k === 'tick' ? sim.state.tick : (() => { throw new Error(`story read state.${String(k)}`); })()) });
        if (key === 'observe') return (side: Side) => ((observes += 1), observed[seat].push(side), sim.observe(side));
        throw new Error(`story read sim.${String(key)}`);
      },
    });
  const views = [viewFor(0), viewFor(1)] as const;
  // the Result's own rope count, fed the same events, to check the story's rope facts against
  const rope = [new DefeatCauseTracker(0), new DefeatCauseTracker(1)] as [DefeatCauseTracker, DefeatCauseTracker];
  const seats = [
    { side: 0 as const, controller: createBot(botProfile(content, { generalId: 'pip', tier: 5 + (seed % 3) }), 0, botSeed(seed, 0), content) },
    { side: 1 as const, controller: createBot(botProfile(content, { generalId: setup.opponent.generalId, tier: 5 + ((seed * 2) % 3) }), 1, botSeed(seed, 1), content) },
  ];
  runHeadless(sim as Sim, seats, {
    onEvents: (events) => {
      recs[0].update(events, views[0]);
      recs[1].update(events, views[1]);
      rope[0].update(events);
      rope[1].update(events);
    },
  });
  const outcome = sim.state.outcome;
  return { stories: [recs[0].finish(outcome), recs[1].finish(outcome)], outcome, observes, observed, ticks: sim.state.tick, rope };
}

describe('the match story on real AI matches (Short War)', () => {
  it('reads only the tick and the observation, once a second per seat, and tells the same story twice', () => {
    for (const seed of [3, 11]) {
      const a = play(seed);
      const b = play(seed);
      expect(a.stories).toEqual(b.stories);
      expect(a.observes).toBe(2 * Math.floor(a.ticks / T.sampleTicks));
      // each recorder observes from its own seat only (the other seat's view holds that side's hidden gold and queue)
      expect(a.observed[0].length).toBe(Math.floor(a.ticks / T.sampleTicks));
      expect(new Set(a.observed[0])).toEqual(new Set([0]));
      expect(new Set(a.observed[1])).toEqual(new Set([1]));
      const [s0, s1] = a.stories;
      // both seats see the same public lines and the same turning point
      expect(s0.armyLead).toEqual(s1.armyLead);
      expect(s0.baseGap).toEqual(s1.baseGap);
      expect(s0.turningPoint).toEqual(s1.turningPoint);
      expect(s0.winner).toBe(a.outcome?.winner ?? null);
      if (a.outcome?.winner !== null && a.outcome?.winner !== undefined) {
        expect(s0.turningPoint).not.toBeNull();
        expect(s0.turningPoint!.atMs).toBeLessThanOrEqual(s0.turningPoint!.decisiveMs);
      }
      expect(s0.armyLeadMs[0] + s0.armyLeadMs[1]).toBeLessThanOrEqual(s0.durationMs);
      // kills balance: what one side killed, the other lost (troops that died to decay or nothing count as lost only)
      expect(s0.killValue[0]).toBeLessThanOrEqual(s0.lostValue[1]);
      expect(s0.killValue[1]).toBeLessThanOrEqual(s0.lostValue[0]);
      expect(s0.markers.filter((m) => m.kind === 'evolve').length).toBeGreaterThan(0);
      // the rope is a measured fact that matches the Result's own count, and the story names no cause
      expect(s0.rope).toEqual(s1.rope);
      for (const side of [0, 1] as const) {
        const f = a.rope[side].facts();
        const marker = s0.markers.find((m) => m.kind === 'rope' && m.side === side);
        if (!marker) expect(s0.rope[side]).toBeNull();
        else expect(s0.rope[side]).toEqual({ startMs: marker.atMs, damageBp: f.ropeDamageBp, shareBp: f.baseDamageBp > 0 ? Math.floor((Math.min(f.ropeDamageBp, f.baseDamageBp) * 10_000) / f.baseDamageBp) : 0 });
      }
      expect(Object.keys(s0)).not.toContain('cause');
    }
  }, 120_000);
});

/**
 * The headline never favours the side whose ink is the smaller (review round 2): on every recorded match, from both
 * seats, the side the headline names led (the time the drawn line spends on its side) at least as long as the other,
 * or the headline says the war turned or that someone came back. 16 seeds here; `MATCH_STORY_PROPERTY=200` runs the
 * review's 200 (the bar: 200 of 200, from both seats).
 */
describe('the Result headline against the ink (real AI matches)', () => {
  it('never favours the side whose ink is the smaller, the comeback aside', () => {
    const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
    const n = Number(env['MATCH_STORY_PROPERTY'] ?? 16);
    const broken: string[] = [];
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= n; seed += 1) {
      const { stories } = play(seed);
      for (const st of stories) {
        const v = ledgerView(st);
        if (st.winner !== null && st.turningPoint?.leader !== st.winner) broken.push(`seed ${seed} seat ${st.side}: the turning point is not the winner's`);
        const key = v.head.key.replace(/\.(me|foe)(\.|$)/, '$2');
        seen[key] = (seen[key] ?? 0) + 1;
        if (v.head.favours === null || v.head.comeback || v.head.turned) continue;
        const mine = v.numbers.armyAhead.mineMs;
        const theirs = v.numbers.armyAhead.theirsMs;
        const ok = v.head.favours === 'me' ? mine >= theirs : theirs >= mine;
        if (!ok) broken.push(`seed ${seed} seat ${st.side} winner ${st.winner}: ${v.head.key} at ${v.head.atMs} with ink ${mine} (mine) vs ${theirs}`);
      }
    }
    if (env['MATCH_STORY_PROPERTY']) console.log(JSON.stringify({ n, seen, broken }));
    expect(broken).toEqual([]);
  }, 600_000);
});

describe('a fault in the recorder (R8 code review, finding 1)', () => {
  const outcome = { winner: 0, reason: 'base', tick: 100 } as unknown as MatchOutcome;
  const source = (o: { update?: () => void; finish?: () => MatchStory }) => ({ update: o.update ?? (() => undefined), finish: o.finish ?? (() => ({ winner: 0 }) as MatchStory) });
  const sim = {} as StorySimView;

  it('while it records: the battle goes on, the story is gone, and the log hears of it once', () => {
    const faults: string[] = [];
    let calls = 0;
    const g = new GuardedStory(source({ update: () => { calls++; if (calls === 3) throw new Error('boom'); } }), (m) => faults.push(m));
    for (let i = 0; i < 10; i++) expect(() => g.update([], sim)).not.toThrow();
    expect(calls).toBe(3);
    expect(g.finish(outcome)).toBeNull();
    expect(faults).toEqual(['boom']);
  });

  it('while it finishes: no story, and no second try', () => {
    const faults: string[] = [];
    const g = new GuardedStory(source({ finish: () => { throw new Error('late'); } }), (m) => faults.push(m));
    g.update([], sim);
    expect(g.finish(outcome)).toBeNull();
    expect(g.finish(outcome)).toBeNull();
    expect(faults).toEqual(['late']);
  });

  it('without a fault it is the recorder', () => {
    const g = new GuardedStory(source({}), () => { throw new Error('no fault expected'); });
    g.update([], sim);
    expect(g.finish(outcome)).toEqual({ winner: 0 });
  });
});

describe('the battle hook', () => {
  it('records the story by default, not when told off, and closes it with the outcome', async () => {
    const services = await buildServices({ choice: DEFAULT_CHOICE, clock: new FixedClock(), storage: new MemoryKeyValueStore() });
    const setup = quickBattle(null, services.content, { generalId: 'kettle', displayName: 'AI', format: 'short', seed: 5 });
    const off = createBattle(services, setup, { save: null, autopilot: true, hints: false, story: false });
    expect(off.story).toBeNull();
    off.dispose();
    const on = createBattle(services, setup, { save: null, autopilot: true, hints: false });
    expect(on.story).not.toBeNull();
    on.session.start();
    on.session.fastForward(30_000);
    expect(on.session.status.value).toBe('ended');
    const outcome = on.session.sim.state.outcome;
    const story = on.story!.finish(null)!;
    // the session's end already closed it with the real outcome (finish is idempotent)
    expect(story.winner).toBe(outcome?.winner ?? null);
    expect(story.durationMs).toBe((outcome?.tick ?? 0) * 50);
    expect(story.armyLead.length).toBeGreaterThan(60);
    if (outcome?.winner !== null && outcome?.winner !== undefined) expect(story.turningPoint).not.toBeNull();
    on.dispose();
  }, 120_000);
});
