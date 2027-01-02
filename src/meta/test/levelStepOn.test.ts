/**
 * Item 58 change 3 step 6 with `DEPTH_B_LIVE` mocked on (branch level-step; `docs/requests/depth-b-level-step.md`
 * sections 1 and 2). The meta is loaded twice, once per switch state, so the same 1,000 seeded Ladder calls
 * (`levelStepCases.ts`) compare the step's picks with today's.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { LEVEL_STEP_LADDER as TABLE, type Content } from '@/content';
import type { OpponentSpec, SaveDoc } from '@/contracts';
import type { MetaRules } from '../index';

interface Loaded {
  C: Content;
  M: MetaRules;
  cases: typeof import('./levelStepCases');
  levelStep: typeof import('../levelStep');
  warplan: typeof import('../warplan');
  helpers: typeof import('./helpers');
}

async function load(on: boolean): Promise<Loaded> {
  vi.resetModules();
  vi.doMock('@/core/depthB', () => ({ DEPTH_B_LIVE: on }));
  const helpers = await import('./helpers');
  const cases = await import('./levelStepCases');
  const levelStep = await import('../levelStep');
  const warplan = await import('../warplan');
  return { C: helpers.C, M: helpers.M, cases, levelStep, warplan, helpers };
}

let off: Loaded;
let on: Loaded;
let offPicks: OpponentSpec[];
let onPicks: OpponentSpec[];

beforeAll(async () => {
  off = await load(false);
  on = await load(true);
  offPicks = off.cases.ladderPicks(off.M, off.C);
  onPicks = on.cases.ladderPicks(on.M, on.C);
}, 120_000);

afterAll(() => {
  vi.doUnmock('@/core/depthB');
  vi.resetModules();
});

const isWarden = (o: OpponentSpec): boolean => o.generalId === 'warden';

/** The levels of a spec's non-Legendary plan cards (a Legendary mirrors the player's own level, A6.8). */
function planLevels(C: Content, o: OpponentSpec): number[] {
  return Object.values(o.side.loadouts)
    .flatMap((l) => [...(l?.units ?? []), ...(l?.turrets ?? [])])
    .filter((c): c is string => c !== null && (C.units[c] ?? C.turrets[c])?.rarity !== 'legendary')
    .map((c) => o.side.levels[c] ?? 0);
}

describe('the level step with the switch on', () => {
  it('loads both switch states', () => {
    expect(off.C.economy.levelStepBp).toBe(500);
    expect(on.C.economy.levelStepBp).toBe(300);
  });

  it('keeps every Ladder bot within ±2 of the arena level, inside L1 to economy.maxLevel', () => {
    const { C, cases } = on;
    const lifts = new Map<number, number>();
    for (let i = 0; i < onPicks.length; i += 1) {
      const o = onPicks[i] as OpponentSpec;
      const arena = C.arenas.list[cases.ladderCase(C, i).save.arenaIndex]!;
      if (isWarden(o)) continue;
      const lift = o.level - arena.botLevel;
      lifts.set(lift, (lifts.get(lift) ?? 0) + 1);
      expect(Math.abs(lift)).toBeLessThanOrEqual(2);
      expect(o.level).toBeGreaterThanOrEqual(1);
      expect(o.level).toBeLessThanOrEqual(C.economy.maxLevel);
    }
    // the step is used both ways over the 1,000 saves (card levels 1-10 against arena levels 1-8)
    // (no anchor values here: DEPTH-B-RECHECK's refit changes `LEVEL_STEP_LADDER` as data only)
    expect([...lifts.keys()].some((k) => k > 0)).toBe(true);
    expect([...lifts.keys()].some((k) => k < 0)).toBe(true);
  });

  it('picks the tier and level the level step picks, and plays the cards at that level', () => {
    const { C, cases, levelStep, warplan } = on;
    for (let i = 0; i < onPicks.length; i += 1) {
      const o = onPicks[i] as OpponentSpec;
      if (isWarden(o)) continue;
      const c = cases.ladderCase(C, i);
      const arena = C.arenas.list[c.save.arenaIndex]!;
      const step = levelStep.pickTierAndLevel(TABLE, { mmr: c.save.mmr, planAvgCenti: warplan.planAverageLevelCenti(c.save, C, o.format), ...levelStep.levelStepArena(C, arena) });
      const rules = C.arenas.ladder;
      const warm = c.save.lossStreak >= rules.lossProtection.streak;
      expect(o.warmUp).toBe(warm);
      expect(o.tier).toBe(warm ? Math.max(0, step.tier - rules.lossProtection.tierDrop) : step.tier);
      expect(o.level).toBe(step.level);
      if (!c.online) {
        // a labelled AI's cards all play at its level; a found player's spread around it (item 55 design-1)
        expect(new Set(planLevels(C, o))).toEqual(new Set([o.level]));
      } else {
        for (const l of planLevels(C, o)) expect(Math.abs(l - o.level)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('keeps the seeded stream: at the same tier the same opponent, only the level moves', () => {
    let same = 0;
    for (let i = 0; i < onPicks.length; i += 1) {
      const a = offPicks[i] as OpponentSpec;
      const b = onPicks[i] as OpponentSpec;
      expect(b.seed).toBe(a.seed);
      expect(b.format).toBe(a.format);
      if (a.tier !== b.tier) continue;
      same += 1;
      expect(b.generalId).toBe(a.generalId);
      expect(b.displayName).toBe(a.displayName);
      expect(Object.keys(b.side.loadouts).sort()).toEqual(Object.keys(a.side.loadouts).sort());
      expect(b.side.loadouts).toEqual(a.side.loadouts);
    }
    expect(same).toBeGreaterThan(100);
  });

  it('lifts a bot whose player has outgrown the arena, and lowers one for a player below it', () => {
    const { C, M, helpers } = on;
    const ladder = (cardLevel: number, mmr: number, online: boolean): OpponentSpec => {
      const s = helpers.ownsAll(helpers.scripted(3, 3), cardLevel);
      const save: SaveDoc = { ...s, mmr, flags: { ...s.flags, 'meta.ladderPlayed': true } };
      return M.pickOpponent(save, 'ladder', C, new helpers.TestClock(), { online });
    };
    const arena = C.arenas.list[3]!.botLevel;
    // two levels above the arena's (L6 in Arena 4) and a high rating: the bot steps up, at most +2
    for (const online of [false, true]) {
      const up = ladder(arena + 2, 1600, online);
      expect(up.level).toBeGreaterThan(arena);
      expect(up.level).toBeLessThanOrEqual(arena + 2);
      // two below (L2) and a low rating: the bot steps down, at most −2
      const down = ladder(arena - 2, 600, online);
      expect(down.level).toBeLessThan(arena);
      expect(down.level).toBeGreaterThanOrEqual(arena - 2);
    }
  });

  it('never passes economy.maxLevel, even from an arena at L9 or L10', () => {
    const { C, M, helpers } = on;
    for (const botLevel of [9, 10]) {
      const list = C.arenas.list.map((a, i) => (i === 7 ? { ...a, botLevel } : a));
      const t: Content = { ...C, arenas: { ...C.arenas, list } };
      for (let m = 0; m < 60; m += 1) {
        const s = helpers.ownsAll(helpers.scripted(2, 7), 10);
        const save: SaveDoc = { ...s, mmr: 2400, matchesPlayed: m, flags: { ...s.flags, 'meta.ladderPlayed': true } };
        const o = M.pickOpponent(save, 'ladder', t, new helpers.TestClock(), { online: m % 2 === 0 });
        expect(o.level).toBeLessThanOrEqual(C.economy.maxLevel);
        for (const l of planLevels(C, o)) expect(l).toBeLessThanOrEqual(C.economy.maxLevel);
      }
    }
  });

  it('keeps The Warden at his fixed tier and level', () => {
    const { C } = on;
    const warden = C.generals.list.warden!;
    const wardens = onPicks.filter(isWarden);
    expect(wardens.length).toBeGreaterThan(0);
    for (const o of wardens) {
      expect(o.tier).toBe(warden.tiers?.[0]);
      expect(o.level).toBe(C.arenas.list[7]!.botLevel);
    }
    expect(offPicks.filter(isWarden)).toEqual(wardens);
  });

  it('leaves the Daily, Conquest, Skirmish, Quick Battle, the tutorial and the War Path as they are', () => {
    // the fingerprint `levelStepOff.test.ts` pins with the switch off
    expect(on.cases.fingerprint(on.cases.otherModePicks(on.M, on.C))).toBe('2713287:b68ec9f0');
  });

  it("rates the opponent at the result as matchmaking showed it (round 1 nit 1: the two ends agree)", () => {
    const { C, cases, levelStep, warplan } = on;
    let checked = 0;
    for (let i = 0; i < onPicks.length; i += 1) {
      const o = onPicks[i] as OpponentSpec;
      if (isWarden(o) || o.warmUp) continue;
      const s = cases.ladderCase(C, i).save;
      const arena = C.arenas.list[s.arenaIndex]!;
      const avg = warplan.planAverageLevelCenti(s, C, o.format);
      const step = levelStep.pickTierAndLevel(TABLE, { mmr: s.mmr, planAvgCenti: avg, ...levelStep.levelStepArena(C, arena) });
      expect(Math.abs(levelStep.opponentRating(TABLE, o.tier, o.level, avg, arena.botLevel) - step.shown)).toBeLessThanOrEqual(1);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(500);
  });

  it("moves MMR against the opponent's shown rating", () => {
    const { C, M, cases, levelStep, warplan, helpers } = on;
    let differ = 0;
    for (let i = 0; i < 200; i += 1) {
      const o = onPicks[i] as OpponentSpec;
      const s = cases.ladderCase(C, i).save;
      const rating = levelStep.opponentRating(TABLE, o.tier, o.level, warplan.planAverageLevelCenti(s, C, o.format), C.arenas.list[s.arenaIndex]!.botLevel);
      for (const r of ['win', 'loss', 'draw'] as const) {
        const mmr = M.applyMatchResult(s, helpers.matchInput('ladder', r, o), C, new helpers.TestClock()).save.mmr;
        expect(mmr).toBe(levelStep.updateMmrVsRating(s.mmr, rating, r, C.arenas.ladder));
        const before = off.M.applyMatchResult(s, off.helpers.matchInput('ladder', r, o), off.C, new off.helpers.TestClock()).save.mmr;
        if (mmr !== before) differ += 1;
      }
    }
    expect(differ).toBeGreaterThan(0);
  });
});
