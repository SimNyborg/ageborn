import { describe, expect, it } from 'vitest';
import type { Content } from '@/content/types';
import { withUpgradePaths } from '@/content/upgradePaths';
import { content } from './helpers';
import { fuzzMatches, sampleSize } from './runs';

/** DESIGN C2/WP3 DoD, B13: a bot never issues an illegal command (fuzz 500 matches with AI_FULL=1). */
describe('fuzz: bots never issue illegal commands', () => {
  const n = sampleSize(60, 500);
  it(`${n} random matches (Generals, tiers 0-X, plans, levels, formats, modifiers)`, () => {
    const r = fuzzMatches(0, n);
    console.log(`fuzz: ${r.matches} matches, ${r.commands} bot commands, ${r.rejected.length} rejected`);
    expect(r.commands).toBeGreaterThan(n * 50);
    expect(r.rejected).toEqual([]);
  }, 3600000);

  // Item 12: the same matches on the upgrade paths overlay (Sally Port moves the Hold flag's near end; the bots must
  // aim at or past it, docs/requests/item12-switch-ai-sally-flag.md).
  it(`${n} random matches on the upgrade paths`, () => {
    const r = fuzzMatches(0, n, withUpgradePaths(content as Content));
    console.log(`fuzz (paths): ${r.matches} matches, ${r.commands} bot commands, ${r.rejected.length} rejected`);
    expect(r.commands).toBeGreaterThan(n * 50);
    expect(r.rejected).toEqual([]);
  }, 3600000);
});
