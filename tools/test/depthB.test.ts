import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEPTH_B_LIVE } from '../../src/core';
import { personalityFor } from '../../src/ai';
import { content, LEVEL_STEP_LADDER } from '../../src/content';
import { opponentRating, pickTierAndLevel } from '../../src/meta/levelStep';
import type { JobResult } from '../lib/jobs';
import type { MatchSummary } from '../lib/metrics';
import { armDelta, ROLE_BANDS, seedScores, warPathJobs } from '../arms';
import { tierAndLevel } from '../rating';
import { skillCells, skillDefaults, sk7TierList } from '../skill';

function result(seed: number, subject: 0 | 1, winner: 0 | 1 | null): JobResult {
  const summary = { seed, format: 'short', winner, ticks: 6000 } as unknown as MatchSummary;
  return { id: 0, tag: 't', subject, summary, ms: 0 };
}

describe('item 58 phase B tools', () => {
  it('pairs the arms per seed: B − A in points over the seeds both played', () => {
    const a = [result(1, 0, 1), result(1, 1, 1), result(2, 0, 0), result(2, 1, 1)];
    const b = [result(1, 0, 0), result(1, 1, 1), result(2, 0, 1), result(2, 1, 0), result(3, 0, 0)];
    // the subject's score: a win of its own side is 1
    expect([...seedScores(a)]).toEqual([
      [1, 0.5],
      [2, 1],
    ]);
    const d = armDelta(a, b);
    expect(d.n).toBe(2);
    // seed 1: 1 − 0.5; seed 2: 0 − 1 → mean −25 points (seed 3 played only under B)
    expect(d.value).toBeCloseTo(-25, 6);
  });

  it('lists SK7 tiers and keeps only adjacent pairs among them', () => {
    expect(sk7TierList(null)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(sk7TierList([3, 1, 3, 2])).toEqual([1, 2, 3]);
    expect(() => sk7TierList([11])).toThrow();
    expect(() => sk7TierList([1.5])).toThrow();
    expect(skillCells({ ...skillDefaults('smoke'), rows: ['SK7'], sk7Tiers: [4, 5, 6], botRules: [], workers: 1 }).map((c) => c.tag)).toEqual(['sk7.5v4', 'sk7.6v5']);
    // 7v5 and 10v7 only with their tiers in the list
    expect(skillCells({ ...skillDefaults('smoke'), rows: ['SK7'], sk7Tiers: [5, 6, 7], botRules: [], workers: 1 }).map((c) => c.tag)).toContain('sk7.7v5');
  });

  it('builds War Path role rows with a band for every sawtooth role and the arm rules on the bot only', () => {
    expect(Object.keys(ROLE_BANDS)).toHaveLength(10);
    const jobs = warPathJobs(content, { seeds: 2, regions: ['stone'] }, ['depth-b'], 100, 7);
    expect(jobs.length).toBeGreaterThan(0);
    expect(jobs[0]?.id).toBe(7);
    for (const j of jobs) {
      expect(j.tag.startsWith('wp.')).toBe(true);
      expect(ROLE_BANDS[j.tag.slice(3)]).toBeDefined();
      const bot = j.seats.find((s) => s.kind === 'bot');
      const proxy = j.seats.find((s) => s.kind === 'proxy');
      // a scripted General (Old Grogg, the first Stone level) plays its script, so it gets no rules (review S1-1)
      const scripted = bot && bot.kind === 'bot' ? personalityFor(content, bot.generalId).scripted : false;
      expect(bot && bot.kind === 'bot' ? (bot.rules ?? null) : 'none').toEqual(scripted ? null : ['depth-b']);
      expect(proxy).toBeDefined();
      expect(j.seats[j.subject as 0 | 1]?.kind).toBe('proxy');
    }
    expect(jobs.some((j) => j.seats.some((x) => x.kind === 'bot' && personalityFor(content, x.generalId).scripted))).toBe(true);
    // one seed names one level's two seats
    const bySeed = new Map<number, number>();
    for (const j of jobs) bySeed.set(j.seed, (bySeed.get(j.seed) ?? 0) + 1);
    expect([...bySeed.values()].every((n) => n === 2)).toBe(true);
  });

  it('chooses the tier and level as the meta level step does (the model measures what ships)', () => {
    const t = LEVEL_STEP_LADDER;
    for (const botLevel of [1, 3, 5, 8, 10]) {
      for (const mmr of [500, 800, 1000, 1200, 1400, 1600, 1900]) {
        for (const avg of [botLevel * 100 - 100, botLevel * 100, botLevel * 100 + 150]) {
          const points = t.levelPoints[botLevel] as number;
          const edge = Math.round(((avg - botLevel * 100) * points) / 100);
          const model = tierAndLevel(t.anchors, points, mmr + edge - t.aim, t.range, botLevel, t.liftCost);
          const live = pickTierAndLevel(t, { mmr, planAvgCenti: avg, botLevel, tiers: [0, 10], maxLevel: 10 });
          expect({ tier: live.tier, lift: live.lift }).toEqual(model);
        }
      }
    }
  });

  it("rates the opponent the game's MMR moves against as the model shows it (anchor + lift × points − the arena edge)", () => {
    const t = LEVEL_STEP_LADDER;
    for (const botLevel of [1, 3, 5, 8]) {
      const points = t.levelPoints[botLevel] as number;
      for (const tier of [0, 4, 10]) {
        for (const lift of [-2, -1, 0, 1, 2]) {
          for (const avg of [botLevel * 100 - 100, botLevel * 100 + 37, botLevel * 100 + 200]) {
            const arenaEdge = Math.round(((avg - botLevel * 100) * points) / 100);
            const model = (t.anchors[tier] as number) + lift * points - arenaEdge;
            // one point of rounding apart at most (the game rounds the whole edge once, the model twice)
            expect(Math.abs(opponentRating(t, tier, botLevel + lift, avg, botLevel) - model)).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it('calls the level step from the Ladder only, and only behind DEPTH_B_LIVE (item 58 step 6, branch level-step)', () => {
    const mm = readFileSync('src/meta/matchmaking.ts', 'utf8');
    expect(mm).toContain('const step = DEPTH_B_LIVE ? pickTierAndLevel(LEVEL_STEP_LADDER,');
    expect(mm.match(/pickTierAndLevel\(/g)).toHaveLength(1);
    const rw = readFileSync('src/meta/rewards.ts', 'utf8');
    expect(rw).toMatch(/mmr: DEPTH_B_LIVE\s+\? updateMmrVsRating\(s\.mmr, opponentRating\(LEVEL_STEP_LADDER,/);
    expect(rw.match(/updateMmrVsRating\(/g)).toHaveLength(1);
    // the skill tier (section 6 of the request) stays on A6.8's formula with the switch on (depth-b round 4, O2)
    expect(readFileSync('src/meta/warChest.ts', 'utf8')).not.toContain('skillTierFromAnchors');
  });

  it('measures change 5 with the patch the switch ships (levelStepBp 300 since round 4, 500 while off)', () => {
    const patch = JSON.parse(readFileSync('tools/patches/item58-change5.json', 'utf8')) as { economy: { levelStepBp: number } };
    expect(patch).toEqual({ economy: { levelStepBp: 300 } });
    expect(readFileSync('src/content/raw/economy.ts', 'utf8')).toContain(`levelStepBp: DEPTH_B_LIVE ? ${patch.economy.levelStepBp} : 500`);
    expect(content.economy.levelStepBp).toBe(DEPTH_B_LIVE ? 300 : 500);
  });

  it("gives the board's Arena 1 floor bots Arena 1's step 4a when they play depth-b, as depthBRules does", () => {
    const cells = skillCells({ ...skillDefaults('smoke'), rows: ['SK9', 'SK9b'], floor: 'phase-in', botRules: ['depth-b'], workers: 1 });
    const rulesOf = (tag: string): readonly string[] | undefined => {
      const c = cells.find((x) => x.tag === tag);
      return c && c.b.kind === 'bot' ? c.b.rules : undefined;
    };
    expect(rulesOf('sk9b.2')).toEqual(['depth-b', 'floor-home', 'depth-b-a1']);
    expect(rulesOf('sk9.a1.0')).toEqual(['depth-b', 'floor-home', 'depth-b-a1']);
    expect(rulesOf('sk9.a2.2')).toEqual(['depth-b', 'floor-home', 'floor-counter']);
    // without depth-b nothing is added
    const live = skillCells({ ...skillDefaults('smoke'), rows: ['SK9b'], floor: 'phase-in', botRules: [], workers: 1 });
    const b = live.find((x) => x.tag === 'sk9b.2')?.b;
    expect(b && b.kind === 'bot' ? b.rules : undefined).toEqual(['floor-home']);
  });
});
