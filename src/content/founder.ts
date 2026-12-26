/**
 * The founder reward as a meta table (queue item 35; design `docs/design-history/item35-founder-reward.md` 4.2, 5.2,
 * 7.1). Every number here is the owner's to change: the close date, the wins and the Amber of each hand.
 *
 * `phase` is the switch, `'off'` for players: nothing is granted or shown, and founder data already in a save is kept
 * as it is. The orchestrator sets `closesAt` and turns the phase to `'open'` in the launch build (with the save
 * version registered), then to `'closed'` in a build on or soon after the close date. Dev pages and tests preview it
 * with {@link founderPreview}.
 */
import type { Content, FounderTables } from './types';

export const founder: FounderTables = {
  phase: 'off',
  // Owner decision 1 (design 9): the launch day plus 30 days, end of that day in UTC-12 (the last zone to
  // finish a day, so every zone gets the whole day). Unset until the launch date is.
  closesAt: null,
  banner: { id: 'cave_wall', nameKey: 'banner.cave_wall.name' },
  frame: { id: 'cornerstone', nameKey: 'frame.cornerstone.name' },
  title: { id: 'founder', nameKey: 'title.founder.name' },
  // Design 5.2: 1, 3 and 7 counting wins; 2,500 Amber in all (about 0.7 days of the A6.9 player's income)
  hands: [
    { wins: 1, amber: 500, banner: true, title: true },
    { wins: 3, amber: 1000, frame: true },
    { wins: 7, amber: 1000, skinPick: true },
  ],
  skinRarity: 'rare',
  allOwnedDust: 200,
  placeholderArt: false,
};

/**
 * A preview close date for dev pages and tests: the end of 1 March 2027 in UTC-12 (2027-03-01 23:59:59 at UTC-12,
 * 2027-03-02 11:59:59 UTC). Not the owner's date: the live content keeps `closesAt` null until the owner sets one.
 */
export const FOUNDER_PREVIEW_CLOSES_AT = 1_803_988_799_000;

/**
 * A copy of the content with the founder switch on (`'open'`, or the phase given) and a preview close date: what
 * players will see once the owner approves the window. For dev pages, tests and tools only; the live game never
 * builds it.
 */
export function founderPreview(c: Content, phase: 'open' | 'closed' = 'open', closesAt: number = FOUNDER_PREVIEW_CLOSES_AT): Content {
  return { ...c, founder: { ...c.founder, phase, closesAt } };
}
