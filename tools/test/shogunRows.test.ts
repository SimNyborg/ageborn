/**
 * The strength command's AI rules (ruling 7 on push 37's review) and the War Path rows' reference window (ruling 6 on
 * push 37's review, fix (e) on push 38's). Restored from the bait train's test file, deleted with it in push 43.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import type { AgeId } from '../../src/contracts';
import { setMerge15, setShogun, setSignatureDrop } from '../lib/signatures';
import { refFormatOf, rowsDefaults, rowsJobs } from '../signatures/rows';
import { strengthDefaults, strengthJobs } from '../strength';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });

describe('strength with AI rules (any AI rule reaches every bot seat)', () => {
  it('gives every bot seat the rules, and none without them', () => {
    const o = { ...strengthDefaults('smoke'), matchesPerCell: 2, matchesPerPair: 2, tiers: [2, 4], proxies: ['balanced' as const], formats: ['standard' as const], workers: 1 };
    const bots = (jobs: ReturnType<typeof strengthJobs>) => jobs.flatMap((j) => j.seats).filter((s) => s.kind === 'bot');
    const plain = bots(strengthJobs(sh, o));
    expect(plain.length).toBeGreaterThan(0);
    expect(plain.every((s) => s.kind === 'bot' && s.rules === undefined)).toBe(true);
    const off = bots(strengthJobs(sh, { ...o, botRules: ['trace'] }));
    expect(off).toHaveLength(plain.length);
    expect(off.every((s) => s.kind === 'bot' && s.rules?.join() === 'trace')).toBe(true);
  });
});

describe('the War Path rows on a level the age moves (item 15 1.3, ruling 6 on push 37\'s review)', () => {
  it('plays the reference arm in the reference\'s own window, and none where the reference has no such level', () => {
    const merged2 = contentFor({ signatures: 2, merge15: true });
    expect(sh.warPath.levels['wp.industrial.l05']?.format).toBe('short.shogun');
    expect(refFormatOf(merged2, 'wp.industrial.l05')).toBe('short.medieval');
    expect(refFormatOf(merged2, 'wp.industrial.l10')).toBe('w4.bronze');
    expect(refFormatOf(merged2, 'wp.modern.l10')).toBe('w4.medieval');
    // an unmoved level keeps its window
    expect(refFormatOf(merged2, 'wp.stone.l01')).toBe(sh.warPath.levels['wp.stone.l01']!.format);
    // a Samurai level the reference lacks has no live arm (push 38's review, fix (e)): L1 plays w1.shogun
    expect(sh.warPath.levels['wp.shogun.l01']?.format).toBe('w1.shogun');
    expect(refFormatOf(merged2, 'wp.shogun.l01')).toBeNull();
    expect(refFormatOf(merged2, 'wp.shogun.l10')).toBeNull();
  });

  it('builds no live arm for a w1.shogun level, and the moved level\'s live arm in the reference\'s window', () => {
    setSignatureDrop(2);
    setShogun(true);
    try {
      const o = { ...rowsDefaults('smoke'), shortSeeds: 0, levelSeeds: 0, mirrorMatches: 0, wpSeeds: 1, wpRegions: ['shogun', 'industrial'] as AgeId[], wpLevels: 10, wpIds: ['wp.shogun.l01', 'wp.industrial.l05'], workers: 0 };
      const jobs = rowsJobs(sh, o);
      const of = (prefix: string) => jobs.filter((j) => j.tag.startsWith(prefix));
      expect(of('warpath.wp.shogun.l01').length).toBeGreaterThan(0);
      expect(jobs.filter((j) => j.tag.startsWith('live.') && j.tag.includes('wp.shogun.l01'))).toHaveLength(0);
      expect(jobs.filter((j) => !j.tag.startsWith('live.') && j.tag.includes('wp.shogun.l01')).every((j) => j.format === 'w1.shogun')).toBe(true);
      const moved = jobs.filter((j) => j.tag.startsWith('live.') && j.tag.includes('wp.industrial.l05'));
      expect(moved.length).toBeGreaterThan(0);
      expect(moved.every((j) => j.format === 'short.medieval')).toBe(true);
    } finally {
      setShogun(false);
      setMerge15(false);
      setSignatureDrop(1);
    }
  });
});

describe('G3 at the age\'s lowest price (the ruling on push 48\'s question 4)', () => {
  it('lets a card at the lowest price be answered within one price step (mutation: the step removed)', async () => {
    const { g3Rows, G3_PRICE_STEP } = await import('../signatures/static');
    expect(G3_PRICE_STEP).toBe(25);
    const row = g3Rows(sh, ['shogun'] as unknown as AgeId[], { scenarios: false }).find((r) => r.card === 'pike_pair');
    expect(row?.verdict).toBe('pass');
    expect(row?.answers.some((a) => a.cost <= 50 + G3_PRICE_STEP)).toBe(true);
    expect(row?.answers.some((a) => a.cost <= 50)).toBe(false);
  });
});

describe('the War Path rows take side nodes by id (push 55)', () => {
  it('plays Gunpowder s1 and s2 when named, which the first ten levels leave out (mutation: wpIds filtered from the early levels only)', async () => {
    const { wpLevelsOf } = await import('../signatures/rows');
    const o = { wpRegions: ['gunpowder'] as unknown as AgeId[], wpLevels: 10 };
    expect(wpLevelsOf(sh, o).map((l) => l.id)).not.toContain('wp.gunpowder.s1');
    expect(wpLevelsOf(sh, { ...o, wpIds: ['wp.gunpowder.s1', 'wp.gunpowder.s2'] }).map((l) => l.id)).toEqual(['wp.gunpowder.s1', 'wp.gunpowder.s2']);
  });
});
