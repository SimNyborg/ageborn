/**
 * Item 55 P5: Home's Battle asks meta for a found player (`online: true`), every other request for a labelled AI.
 * Release review F2: the match setup never adds a labelled AI's disclosure back to a found player's spec.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { FixedClock } from '@/contracts/fakes/clock';
import { meta, ROOKIE_DISCLOSURE_KEY } from '@/meta';
import { matchSetupFor, newPlayerBonusBp } from '../matchSetup';
import { opponentOptions } from '../uiServices';

describe('the found-player request (item 55 P5)', () => {
  it('a Ranked request carries online; the labelled Ladder and the other modes do not', () => {
    expect(opponentOptions({ mode: 'ladder', format: 'short', online: true })).toEqual({ format: 'short', online: true });
    expect(opponentOptions({ mode: 'ladder', format: 'short' })).toEqual({ format: 'short' });
    expect(opponentOptions({ mode: 'conquest', general: 'pip' })).toEqual({ conquestGeneral: 'pip' });
  });

  it('a found player’s setup has no disclosures, even while the new-player bonus applies (release review F2)', () => {
    const clock = new FixedClock(Date.UTC(2026, 11, 27, 12));
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const fresh = meta.newSave(content, clock, seed);
      // past the onboarding script but still a new player (fewer matches than the bonus lasts)
      const save = { ...fresh, tutorial: { ...fresh.tutorial, step: 4 }, matchesPlayed: 1 };
      expect(newPlayerBonusBp(content, save, 'ladder')).toBeGreaterThan(0);
      for (const format of ['short', 'standard'] as const) {
        // as Home's Battle prepares it (`uiServices.prepareMatch`): meta's pick, shown as the found player
        const online = meta.onlineOpponent(save, meta.pickOpponent(save, 'ladder', content, clock, { format, online: true }), content);
        expect(online.side.online, `${seed} ${format}`).toBeTruthy();
        expect(online.disclosures).toEqual([]);
        const setup = matchSetupFor(save, online, 'ladder', content);
        expect(setup.opponent.disclosures, `${seed} ${format}`).toEqual([]);
        // the bot behind it still gets the new-player mistakes: only the label is left out
        expect(setup.brain.kind).toBe('general');
        // the labelled Ladder still says so
        const ai = meta.pickOpponent(save, 'ladder', content, clock, { format });
        expect(matchSetupFor(save, ai, 'ladder', content).opponent.disclosures).toContain(ROOKIE_DISCLOSURE_KEY);
      }
    }
  });
});
