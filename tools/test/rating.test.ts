import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { a68Anchors, eloP, eloPoints, fitEdge, ratingDefaults, ratingJobs, ratingModel, refitAnchors, tierAndLevel } from '../rating';

describe('fitEdge', () => {
  it('recovers the edge of exact Elo data and bounds it', () => {
    const e = 150;
    const cells = [1, 2].map((k) => ({ k, n: 400, score: 400 * eloP(k * e) }));
    const f = fitEdge(cells);
    expect(f.value).toBeCloseTo(150, 0);
    expect(f.lo).toBeLessThan(150);
    expect(f.hi).toBeGreaterThan(150);
    // 800 matches: the profile interval is about ±13%
    expect((f.hi - f.lo) / 2 / f.value).toBeLessThan(0.2);
  });
  it('ignores mirror cells and returns NaN without data', () => {
    expect(fitEdge([{ k: 0, n: 100, score: 50 }]).value).toBeNaN();
  });
  it('turns win rates into points and back', () => {
    expect(eloPoints(eloP(120))).toBeCloseTo(120, 6);
    expect(eloPoints(0.5)).toBe(0);
  });
});

describe('anchors', () => {
  it('keeps A6.8 when every pair measures 100 points, and refits from measured points around tier V', () => {
    expect(a68Anchors()).toEqual([800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800]);
    expect(refitAnchors(new Map(Array.from({ length: 10 }, (_, t) => [t, 100])))).toEqual(a68Anchors());
    const r = refitAnchors(new Map([[4, 80], [5, 120]]));
    expect(r[5]).toBe(1300);
    expect(r[4]).toBe(1220);
    expect(r[6]).toBe(1420);
  });
});

describe('ratingModel (design 6.12)', () => {
  const base = { strength: 1300, trueEdge: 150, rulePoints: 150, trueAnchors: a68Anchors(), ruleAnchors: a68Anchors(), players: 60, battles: 600, seed: 't' };
  it('converges to the true strength at every card edge when the rule matches the truth, near 60% wins', () => {
    for (const cardEdge of [-1, 0, 1, 2]) {
      const m = ratingModel({ ...base, cardEdge });
      expect(Math.abs(m.meanFinal - 1300), `edge ${cardEdge}`).toBeLessThanOrEqual(40);
      expect(Math.abs(m.winPct - 60), `edge ${cardEdge}`).toBeLessThanOrEqual(3);
      // about one found player in five is rated above
      expect(m.aboveShare).toBeGreaterThan(0.12);
      expect(m.aboveShare).toBeLessThan(0.3);
    }
  });
  it('drifts with the card edge when the rule ignores card levels (option 1-A)', () => {
    const m = ratingModel({ ...base, cardEdge: 2, rulePoints: 0 });
    expect(m.meanFinal - 1300).toBeGreaterThan(200);
  });
  it('is deterministic', () => {
    expect(ratingModel({ ...base, cardEdge: 1, players: 5 })).toEqual(ratingModel({ ...base, cardEdge: 1, players: 5 }));
  });
});

describe('ratingJobs', () => {
  it('builds paired level-edge and tier-pair jobs with per-side levels', () => {
    const o = { ...ratingDefaults('smoke'), matchesPerCell: 4, matchesPerPair: 2, levels: [5], offsets: [1], formats: ['short' as const], pairTiers: [4, 5], workers: 1 };
    const jobs = ratingJobs(content, o);
    const edge = jobs.filter((j) => j.tag.startsWith('edge.'));
    expect(edge).toHaveLength(4);
    expect(edge[0]?.levels).toEqual([6, 5]);
    expect(edge[0]?.subject).toBe(0);
    expect(edge[1]?.levels).toEqual([5, 6]);
    expect(edge[1]?.subject).toBe(1);
    const pairs = jobs.filter((j) => j.tag.startsWith('tpair.'));
    expect(pairs).toHaveLength(2);
    expect(pairs.map((j) => (j.seats[j.subject ?? 0] as { tier: number }).tier)).toEqual([5, 5]);
  });
});

describe('the bot level as the fine step (outside the design, P0 report question 2)', () => {
  // Plateaued tiers like the measured ones: pairs of equal tiers, a top near 1,400.
  const plateau = [457, 598, 622, 1048, 1048, 1300, 1300, 1364, 1364, 1395, 1395];
  const base = { strength: 1300, trueEdge: 210, rulePoints: 210, trueAnchors: plateau, ruleAnchors: plateau, players: 60, battles: 600, seed: 'lv', tierChoice: 'nearest' as const };
  it('picks tier and level together, inside levels 1-10', () => {
    expect(tierAndLevel(plateau, 210, 1300, 0, 5)).toEqual({ tier: 5, lift: 0 });
    expect(tierAndLevel(plateau, 210, 1605, 2, 5)).toEqual({ tier: 9, lift: 1 });
    expect(tierAndLevel(plateau, 210, 1605, 2, 10).lift).toBeLessThanOrEqual(0);
  });
  it('holds 60% where the tiers alone cannot, and keeps the rating at the true strength', () => {
    const tiersOnly = ratingModel({ ...base, cardEdge: 2 });
    expect(tiersOnly.winPct).toBeGreaterThan(75);
    for (const cardEdge of [-1, 0, 1, 2]) {
      const m = ratingModel({ ...base, cardEdge, levelRange: 2 });
      expect(Math.abs(m.winPct - 60), `edge ${cardEdge}`).toBeLessThanOrEqual(3);
      expect(Math.abs(m.meanFinal - 1300), `edge ${cardEdge}`).toBeLessThanOrEqual(40);
    }
  });
});
