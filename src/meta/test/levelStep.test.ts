import { roundDiv } from '@/core';
import { describe, expect, it } from 'vitest';
import { content, LEVEL_STEP_LADDER, type LevelStepTable } from '@/content';
import { DEPTH_B_LIVE } from '@/core';
import { cardEdgePoints, levelStepArena, opponentRating, pickTierAndLevel, skillTierFromAnchors, updateMmrVsRating } from '../levelStep';
import { updateMmr, tierRating } from '../mmr';

const pts = (n: number): number[] => Array.from({ length: 11 }, () => n);
const T: LevelStepTable = { anchors: [500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500], levelPoints: pts(200), range: 2, liftCost: 30, aim: 70 };
const arena = (botLevel: number, tiers: [number, number] = [0, 10]) => ({ botLevel, tiers, maxLevel: 10 });

describe('level step (item 58 change 3 step 6)', () => {
  it('is behind the depth-b switch, off by default', () => {
    expect(DEPTH_B_LIVE).toBe(false);
  });

  it('measures the card edge in rating points from the plan average in hundredths', () => {
    expect(cardEdgePoints(T, 500, 5)).toBe(0);
    expect(cardEdgePoints(T, 650, 5)).toBe(300);
    expect(cardEdgePoints(T, 450, 5)).toBe(-100);
    expect(cardEdgePoints(T, null, 5)).toBe(0);
  });

  it('picks the nearest anchor to rating + edge − aim at equal cards, at the arena level when a tier fits', () => {
    // target 1,000 + 0 − 70 = 930: tier 4 (900) beats tier 5 (1,000) and every lift
    expect(pickTierAndLevel(T, { mmr: 1000, planAvgCenti: 500, ...arena(5) })).toEqual({ tier: 4, level: 5, lift: 0, shown: 900 });
  });

  it('steps the level up when the player outgrows the arena tier range, at most +2', () => {
    // range [0, 2]: tier 2 is 700; target 1,230 is reached by lifting
    const p = pickTierAndLevel(T, { mmr: 1300, planAvgCenti: 500, ...arena(5, [0, 2]) });
    expect(p.tier).toBe(2);
    expect(p.lift).toBe(2);
    expect(p.level).toBe(7);
    expect(p.shown).toBe(1100);
  });

  it('never goes above L10 or below L1', () => {
    const top = pickTierAndLevel(T, { mmr: 3000, planAvgCenti: 1000, ...arena(9, [8, 10]) });
    expect(top.level).toBeLessThanOrEqual(10);
    expect(top.lift).toBe(1);
    const low = pickTierAndLevel(T, { mmr: 100, planAvgCenti: 100, ...arena(1, [0, 2]) });
    expect(low.level).toBeGreaterThanOrEqual(1);
    expect(low.lift).toBe(0);
  });

  it('answers a card edge with a stronger opponent, and shows the edge in the rating', () => {
    // +1.5 levels = +300: target 1,000 + 300 − 70 = 1,230, tier 7 (1,200) at the arena level, shown 1,200 − 300
    const p = pickTierAndLevel(T, { mmr: 1000, planAvgCenti: 650, ...arena(5) });
    expect(p).toEqual({ tier: 7, level: 5, lift: 0, shown: 900 });
    expect(opponentRating(T, p.tier, p.level, 650)).toBe(p.shown);
  });

  it('prefers the arena level: a step must beat the fit by more than its lift cost', () => {
    // tier 2 + 1 level (900) fits target 930 as well as tier 4 at the arena level (900): the step costs 30, tier 4 wins
    expect(pickTierAndLevel(T, { mmr: 1000, planAvgCenti: 500, ...arena(5) })).toMatchObject({ tier: 4, lift: 0 });
    // without the cost the tie goes to the lowest tier and the lowest level (the rating model's order)
    expect(pickTierAndLevel({ ...T, liftCost: 0 }, { mmr: 1000, planAvgCenti: 500, ...arena(5) })).toMatchObject({ tier: 0, lift: 2 });
  });

  it('breaks ties to the lower tier, then the lower level', () => {
    // target 950: tier 4 (900) and tier 5 (1,000) are 50 away at the arena level; tier 4 wins
    expect(pickTierAndLevel(T, { mmr: 1020, planAvgCenti: 500, ...arena(5) })).toMatchObject({ tier: 4, lift: 0 });
    const flat: LevelStepTable = { anchors: [800, 1000], levelPoints: pts(100), range: 2, liftCost: 0, aim: 0 };
    // target 900: tier 0 + 1 and tier 1 − 1 are both exact → tier 0
    expect(pickTierAndLevel(flat, { mmr: 900, planAvgCenti: 500, ...arena(5, [0, 1]) })).toMatchObject({ tier: 0, lift: 1 });
  });

  it('reads the level edge of the arena level band', () => {
    const band: LevelStepTable = { ...T, levelPoints: [0, 100, 100, 150, 150, 200, 200, 250, 250, 300, 300] };
    expect(cardEdgePoints(band, 400, 3)).toBe(150);
    expect(cardEdgePoints(band, 900, 8)).toBe(250);
    expect(opponentRating(band, 4, 4, 400, 3)).toBe(900);
  });

  it('keeps the shown rating consistent: the pick shows its own opponent rating', () => {
    for (const mmr of [600, 900, 1200, 1500, 1800]) {
      for (const avg of [300, 500, 720, 900]) {
        const p = pickTierAndLevel(LEVEL_STEP_LADDER, { mmr, planAvgCenti: avg, ...levelStepArena(content, { botLevel: 5, botTiers: [3, 7] }) });
        expect(p.tier).toBeGreaterThanOrEqual(3);
        expect(p.tier).toBeLessThanOrEqual(7);
        expect(Math.abs(p.lift)).toBeLessThanOrEqual(LEVEL_STEP_LADDER.range);
        expect(opponentRating(LEVEL_STEP_LADDER, p.tier, p.level, avg, 5)).toBe(p.shown);
      }
    }
  });

  it('moves MMR as A6.8 does when the shown rating is the tier rating', () => {
    const rules = content.arenas.ladder;
    for (const tier of [0, 3, 7]) {
      for (const r of ['win', 'loss', 'draw'] as const) {
        expect(updateMmrVsRating(1100, tierRating(rules, tier), r, rules)).toBe(updateMmr(1100, tier, r, rules));
      }
    }
  });

  it('stores never-falling anchors for tiers 0-X and the owner’s ±2', () => {
    expect(LEVEL_STEP_LADDER.anchors).toHaveLength(11);
    for (let t = 1; t < 11; t += 1) expect(LEVEL_STEP_LADDER.anchors[t]).toBeGreaterThanOrEqual(LEVEL_STEP_LADDER.anchors[t - 1] as number);
    expect(LEVEL_STEP_LADDER.range).toBe(2);
    expect(LEVEL_STEP_LADDER.aim).toBe(70);
  });

  it('reads the skill tier from the same anchors (A15.9, change 3 step 5)', () => {
    const L = LEVEL_STEP_LADDER;
    // tier V's anchor is 1,300: MMR 1,370 aims at it
    expect(skillTierFromAnchors(L, 1370)).toBe(5);
    // the top tier above its anchor; ties between equal anchors would go to the lower tier
    expect(skillTierFromAnchors(L, 3000)).toBe(10);
    expect(skillTierFromAnchors({ anchors: [0, 100, 100, 100], aim: 0 }, 500)).toBe(1);
    expect(skillTierFromAnchors(L, 0)).toBe(0);
    // an MMR of 900 sits nearest tier II (731), not A6.8's tier 0
    expect(skillTierFromAnchors(L, 900)).toBe(2);
    let last = 0;
    for (let mmr = 0; mmr <= 2500; mmr += 5) {
      const t = skillTierFromAnchors(L, mmr);
      expect(t).toBeGreaterThanOrEqual(last);
      expect(t).toBeLessThanOrEqual(10);
      last = t;
    }
    // on A6.8's even anchors it is today's formula, except at exact half steps (920, 1,020, ...), where it takes the
    // lower tier and roundDiv the upper
    const a68 = { anchors: Array.from({ length: 11 }, (_, t) => 800 + 100 * t), aim: 70 };
    let ties = 0;
    for (let mmr = 0; mmr <= 2500; mmr += 1) {
      const today = Math.max(0, Math.min(10, roundDiv(mmr - 870, 100)));
      if ((mmr - 870) % 100 === 50 && mmr - 870 > 0 && mmr - 870 < 1000) {
        expect(skillTierFromAnchors(a68, mmr)).toBe(today - 1);
        ties += 1;
      } else expect(skillTierFromAnchors(a68, mmr)).toBe(today);
    }
    expect(ties).toBe(10);
  });
});
