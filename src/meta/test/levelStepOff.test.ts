/**
 * Item 58 change 3 step 6 with `DEPTH_B_LIVE` off (branch level-step): the level step's call sites change nothing.
 * The fingerprints were taken on main-ipy06f f3e0b07c, before the call sites, over the 1,000 seeded Ladder calls of
 * `levelStepCases.ts` (both presentations), the MMR after each result, and 500 picks of the other modes.
 */
import { describe, expect, it } from 'vitest';
import { DEPTH_B_LIVE } from '@/core';
import { C, M } from './helpers';
import { CASES, fingerprint, ladderMmrs, ladderPicks, otherModePicks } from './levelStepCases';

describe('the level step with the switch off', () => {
  it('is off', () => {
    expect(DEPTH_B_LIVE).toBe(false);
  });

  it('picks the same 1,000 Ladder opponents and moves MMR as before', { timeout: 60_000 }, () => {
    const picks = ladderPicks(M, C);
    expect(picks).toHaveLength(CASES);
    expect(fingerprint(picks)).toBe('5806733:123b533');
    expect(fingerprint(ladderMmrs(M, C, picks))).toBe('15995:24109235');
  });

  it('picks the same opponents in every other mode', () => {
    expect(fingerprint(otherModePicks(M, C))).toBe('2713287:b68ec9f0');
  });
});
