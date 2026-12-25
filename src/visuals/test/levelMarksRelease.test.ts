/**
 * The level marks' release gate (P3 round 2, the pattern of the Mint's `mintRelease.test.ts`): while
 * `LEVEL_MARKS_LIVE` is false the marks are a preview and a borrowed sound may stand; the moment the switch turns on,
 * this test fails until every mark sound and visual has lost its placeholder tag.
 */
import { describe, expect, it } from 'vitest';
import { LEVEL_MARKS_LIVE } from '../levelMarks/switch';
import { MARK_ARRIVE_SOUND, MARK_ASSETS, markSoundId } from '../levelMarks/sounds';

describe('the level marks release gate', () => {
  it('blocks LEVEL_MARKS_LIVE while any mark sound or visual is a placeholder', () => {
    const open = MARK_ASSETS.filter((m) => m.placeholder).map((m) => `${m.kind} ${m.id} (${m.use})`);
    expect(LEVEL_MARKS_LIVE ? open : [], 'level mark placeholders still stand while LEVEL_MARKS_LIVE is on').toEqual([]);
  });

  it('plays the borrowed sound while the moment\'s own is a placeholder, and its own once it lands', () => {
    expect(markSoundId(MARK_ARRIVE_SOUND)).toBe('foil_shine');
    const done = MARK_ASSETS.map((m) => ({ ...m, placeholder: false }));
    expect(markSoundId(MARK_ARRIVE_SOUND, done)).toBe(MARK_ARRIVE_SOUND);
  });

  it('gives every placeholder sound a stand-in and lists each asset once', () => {
    for (const m of MARK_ASSETS) if (m.kind === 'sound' && m.placeholder) expect(m.borrowed, m.id).toBeTruthy();
    expect(new Set(MARK_ASSETS.map((m) => m.id)).size).toBe(MARK_ASSETS.length);
  });
});
