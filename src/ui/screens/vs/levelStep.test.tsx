/**
 * Item 58 change 3 step 6 on VS and in Settings › About (branch level-step), with `DEPTH_B_LIVE` off as it ships
 * (`levelStepOn.test.tsx` mocks it on). A labelled AI's card already names its gap to the arena's level (item 61,
 * `aiLevelLine`); the level step adds the same words to a found player's card when its cards sit above the arena's
 * level, and one line to About.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { content } from '@/content';
import { DEPTH_B_LIVE } from '@/core';
import { i18n } from '@/i18n';
import { foundLevelParts } from './VsScreen';
import { mount, type Mounted } from '../test/harness';
import { foundAt, textOf } from './levelStepFixture';

const t = (k: string, p?: Record<string, string | number>) => i18n.t(k, p);

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

describe("the found player's level line", () => {
  it("names a gap above the arena in the AI card's words, from the rounded true mean", () => {
    const line = (mean: number, arena: number | null) => foundLevelParts(t, mean, arena, 'en');
    expect(line(3.875, null)).toEqual({ level: 'Average level 3.9', gap: null });
    expect(line(5.4, null)).toEqual({ level: 'Average level 5.4', gap: null });
    expect(line(4.4, 4)).toEqual({ level: 'Average level 4.4', gap: null });
    expect(line(4.6, 4)).toEqual({ level: 'Average level 4.6', gap: '1 above the arena' });
    expect(line(5.9, 4)).toEqual({ level: 'Average level 5.9', gap: '2 above the arena' });
    expect(line(10, 8)).toEqual({ level: 'Average level 10.0', gap: '2 above the arena' });
    // below the arena: no gap (only cards above the arena's level are named, item 58 3.3)
    expect(line(2.1, 4)).toEqual({ level: 'Average level 2.1', gap: null });
  });
});

describe('the level step on VS and in About, with the switch off (as it ships)', () => {
  it('names no gap on a found player and shows no About line', () => {
    expect(DEPTH_B_LIVE).toBe(false);
    m = foundAt(content, 6);
    expect(textOf(m, 'vs-foe-level')).toBe('Average level 6.0');
    m.unmount();
    m = mount({ routes: [{ id: 'settings' }] });
    expect(m.q('[data-testid="about-level-step"]')).toBeNull();
  });
});
