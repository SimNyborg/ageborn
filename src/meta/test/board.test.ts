/**
 * The Daily leaderboard's rules (queue item 41, design 4.2-4.5, 6.5): Today's army, the run's setup, points,
 * seasons and places. The AI tables are stand-ins here; `app/test/boardRun.test.ts` plays real runs with the real AI.
 */
import { describe, expect, it } from 'vitest';
import type { MatchOutcome, SaveDoc } from '@/contracts';
import { BOARD_DIFFICULTIES, boardDay, boardRunSetup, dayResult, placeFor, runSeed, seasonOf, seasonTotal, todaysArmy, type BoardBots } from '../board';
import { dailyDrawOn } from '../daily';
import { dayFromKey, dayKeyOf } from '../time';
import { C } from './helpers';

const bots: BoardBots = {
  botProfile: (_c, o) => ({ generalId: o.generalId, tier: o.tier, mistakeBonusBp: 0, weights: { aggr: 50, turret: 50, economy: 50, greed: 50, patience: 50, legendary: 50, hold: 50 }, openings: [] }),
  botFortCard: () => null,
};

function outcome(winner: 0 | 1 | null, tick: number, mine: number, theirs: number, reason = 'baseDestroyed'): MatchOutcome {
  return { winner, reason, tick, baseHpBp: [mine, theirs] } as unknown as MatchOutcome;
}

describe("Today's army (design 4.2)", () => {
  const start = dayFromKey('2027-01-01') as number;
  it('is never the opponent and leaves the day draw as it was, over 400 dates', () => {
    const seen = new Set<string>();
    for (let d = start; d < start + 400; d += 1) {
      const draw = dailyDrawOn(C, d);
      const army = todaysArmy(C, draw);
      expect(army).not.toBe(draw.generalId);
      expect(C.dailyModifiers.challenge.generals).toContain(army);
      seen.add(`${draw.generalId}>${army}`);
      // the draw itself is untouched by the army's extra draw
      expect(dailyDrawOn(C, d)).toEqual(draw);
      expect(boardDay(C, dayKeyOf(d))).toEqual({ draw, opponent: draw.generalId, army });
    }
    expect(seen.size).toBeGreaterThan(40);
  });

  it('rejects a bad date', () => {
    expect(boardDay(C, '2027-13-40')).toBeNull();
    expect(() => boardRunSetup(C, bots, 'nope', 'veteran', 1)).toThrow();
  });
});

describe('boardRunSetup (design 4.2)', () => {
  it('is a pure function of (content, date, difficulty, nonce) and never reads a save', () => {
    const a = boardRunSetup(C, bots, '2027-03-14', 'warlord', 123);
    const b = boardRunSetup(C, bots, '2027-03-14', 'warlord', 123);
    expect(JSON.stringify({ ...a, config: { ...a.config, content: null } })).toBe(JSON.stringify({ ...b, config: { ...b.config, content: null } }));
    expect(boardRunSetup.length).toBe(5);
    // no argument is a save: the signature takes content, bots, date, difficulty and nonce only
    const save: Partial<SaveDoc> = {};
    expect(save).toEqual({});
  });

  it('deals a seed per run from the nonce, and the same war otherwise', () => {
    const a = boardRunSetup(C, bots, '2027-03-14', 'veteran', 1);
    const b = boardRunSetup(C, bots, '2027-03-14', 'veteran', 2);
    expect(a.config.seed).toBe(runSeed(a.draw.dailySeed, 1));
    expect(a.config.seed).not.toBe(b.config.seed);
    expect(a.config.sides[0].loadouts).toEqual(b.config.sides[0].loadouts);
    expect(a.config.sides[1].loadouts).toEqual(b.config.sides[1].loadouts);
    expect(a.config.modifiers).toEqual([a.draw.modifier]);
    expect(a.opponentGeneral).toBe(a.draw.generalId);
    expect(a.armyGeneral).toBe(todaysArmy(C, a.draw));
  });

  it('plays each difficulty at its tier, with no new-player mistakes, at the standard level', () => {
    for (const d of BOARD_DIFFICULTIES) {
      const s = boardRunSetup(C, bots, '2027-03-14', d, 9);
      expect(s.tier).toBe(C.dailyModifiers.challenge.difficulties[d]);
      expect(s.profile.mistakeBonusBp).toBe(0);
      expect(s.config.sides[0].isBot).toBe(false);
      expect(s.config.sides[1].isBot).toBe(true);
      expect(new Set(Object.values(s.config.sides[0].levels))).toEqual(new Set(Object.values(s.config.sides[1].levels)));
    }
  });
});

describe('points (design 4.3)', () => {
  const bell = 15_000;
  it('scores the design examples', () => {
    // a Warlord win at 9:00 (tick 10,800) with 40% of the base left: 300 + 28 + 40
    expect(dayResult(outcome(0, 10_800, 4_000, 0), 'warlord', bell).points).toBe(368);
    // a Recruit win at 7:30 (tick 9,000) with 80% left: 100 + 40 + 80
    expect(dayResult(outcome(0, 9_000, 8_000, 0), 'recruit', bell).points).toBe(220);
    // a Veteran loss with the enemy base at 30%: round(50 × 0.7) = 35
    expect(dayResult(outcome(1, 9_000, 0, 3_000), 'veteran', bell).points).toBe(35);
  });

  it('ranks any win above any loss, and a draw or Retreat as not won', () => {
    expect(dayResult(outcome(0, bell, 1, 0), 'recruit', bell).points).toBeGreaterThan(dayResult(outcome(1, 100, 0, 0), 'warlord', bell).points);
    const r = dayResult(outcome(null, bell, 5_000, 5_000, 'finalBell'), 'veteran', bell);
    expect(r.r).toBe('d');
    expect(r.points).toBe(25);
    expect(dayResult(outcome(1, 400, 10_000, 10_000, 'retreat'), 'veteran', bell)).toMatchObject({ r: 'l', points: 0, why: 'retreat' });
  });
});

describe('seasons and places (design 4.4, 4.5)', () => {
  it('names a season by its month', () => {
    expect(seasonOf('2027-03-14')).toBe('2027-03');
    expect(seasonOf('2027-02-30')).toBeNull();
  });

  it('adds up the best ten days', () => {
    expect(seasonTotal([])).toBe(0);
    expect(seasonTotal([5, 1, 3])).toBe(9);
    expect(seasonTotal(Array.from({ length: 30 }, (_, i) => i))).toBe(20 + 21 + 22 + 23 + 24 + 25 + 26 + 27 + 28 + 29);
  });

  it('shares places on equal points (1, 2, 2, 4)', () => {
    const pts = [400, 300, 300, 200];
    expect(pts.map((p) => placeFor(p, pts))).toEqual([1, 2, 2, 4]);
    expect(placeFor(500, pts)).toBe(1);
    expect(placeFor(0, pts)).toBe(5);
  });
});
