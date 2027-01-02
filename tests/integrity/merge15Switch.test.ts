/**
 * Queue item 15 (MERGE15 push 58, T1): the merge's switch and its save step go live together. The merge's step is in
 * the live chain exactly when `MERGE15_LIVE` is on: registered with the switch off, every live player would get a
 * seven-age save in an eight-age game; the switch on without it, a new save would be refused. Both versions (the save
 * chain's and meta's copy) and the live content's age count follow.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { MERGE15_LIVE } from '@/content/raw/merge15';
import { SAVE_VERSION as META_SAVE_VERSION } from '@/meta/rules';
import { SAVE_VERSION } from '@/save';
import { registeredStep } from '@/save/migrations/planned';

describe('the merge switch and its save step', () => {
  it('registers the merge step exactly when the switch is on', () => {
    expect({ registered: registeredStep('merge15') !== null, live: MERGE15_LIVE }).toEqual({ registered: MERGE15_LIVE, live: MERGE15_LIVE });
  });

  it('keeps meta’s save version with the chain’s, and the live age count with the switch', () => {
    expect(META_SAVE_VERSION).toBe(SAVE_VERSION);
    expect(content.order.ages.includes('cosmic')).toBe(!MERGE15_LIVE);
  });
});
