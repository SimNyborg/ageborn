/**
 * The level marks' release gate (P3 round 2, the pattern of the Mint's `mintRelease.test.ts`): while
 * `LEVEL_MARKS_LIVE` is false the marks are a preview and a borrowed sound may stand; the moment the switch turns on,
 * this test fails until every mark sound and visual has lost its placeholder tag.
 */
import { describe, expect, it } from 'vitest';
import { LEVEL_MARKS_LIVE } from '../levelMarks/switch';
import { sfxFiles, sounds } from '@/audio';
import { MARK_ARRIVE_SOUND, MARK_ASSETS, markSoundId } from '../levelMarks/sounds';

describe('the level marks release gate', () => {
  it('blocks LEVEL_MARKS_LIVE while any mark sound or visual is a placeholder', () => {
    const open = MARK_ASSETS.filter((m) => m.placeholder).map((m) => `${m.kind} ${m.id} (${m.use})`);
    expect(LEVEL_MARKS_LIVE ? open : [], 'level mark placeholders still stand while LEVEL_MARKS_LIVE is on').toEqual([]);
  });

  it('plays the moment\'s own sound, a manifest sound with a shipped file; a placeholder would play its stand-in', () => {
    expect(markSoundId(MARK_ARRIVE_SOUND)).toBe(MARK_ARRIVE_SOUND);
    expect(sounds[MARK_ARRIVE_SOUND], MARK_ARRIVE_SOUND).toBeDefined();
    expect(sfxFiles.entries[MARK_ARRIVE_SOUND], MARK_ARRIVE_SOUND).toBeDefined();
    const borrowing = MARK_ASSETS.map((m) => (m.id === MARK_ARRIVE_SOUND ? { ...m, placeholder: true, borrowed: 'foil_shine' } : m));
    expect(markSoundId(MARK_ARRIVE_SOUND, borrowing)).toBe('foil_shine');
  });

  it('gives every placeholder sound a stand-in and lists each asset once', () => {
    for (const m of MARK_ASSETS) if (m.kind === 'sound' && m.placeholder) expect(m.borrowed, m.id).toBeTruthy();
    expect(new Set(MARK_ASSETS.map((m) => m.id)).size).toBe(MARK_ASSETS.length);
  });
});
