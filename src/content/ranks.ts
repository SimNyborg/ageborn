/**
 * The service ranks as a meta table (queue item 9; design `docs/design-history/item9-item1-ranks-and-rating.md` 6.1,
 * 6.2 and addendum A). The 40 rows live in `raw/ranks.ts`; this file adds the switch and the army names.
 *
 * `enabled` is the switch: false for players until the frame and badge art ships (P3), so nothing a player sees
 * changes. Dev pages preview the screens on a copy with the switch on (`ranksPreview`).
 */
import type { AgeId } from '@/contracts/ids';
import { ranks as list } from './raw/ranks';
import type { Content, RankTables } from './types';

// The armies are a fixed list (6.2): new or merged ages add no ranks, so this is not AGE_ORDER.
const ARMIES: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

export const ranks: RankTables = {
  enabled: false,
  list,
  armyKeys: Object.fromEntries(ARMIES.map((a) => [a, `rank.army.${a}`])) as Record<AgeId, string>,
};

/**
 * A copy of the content with the ranks switch on and the service frames released: what players will see once P3
 * ships. For dev pages, tests and tools only; the live game never builds it.
 */
export function ranksPreview(c: Content): Content {
  return {
    ...c,
    ranks: { ...c.ranks, enabled: true },
    cosmetics: { ...c.cosmetics, frames: c.cosmetics.frames.map((f) => (f.rank !== undefined ? { ...f, released: true } : f)) },
  };
}
