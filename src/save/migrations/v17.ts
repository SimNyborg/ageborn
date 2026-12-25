/**
 * Save version 17: the service ranks' count (queue item 9, design item9-item1 6.7 and addendum A; contract change
 * approved for the item). Additive and idempotent; nothing is taken away.
 *
 * - `stats.countingWins` joins the profile stats: lifetime counting wins (A15.5), the count the service rank is
 *   derived from. An older doc gets `stats.wins`: every win before the update counts, Skirmish included, generous on
 *   purpose, since the modes were never saved apart. A doc that already has a valid count (a re-run) keeps it.
 * - The rating half of the design's v17 (`rating` in place of `mmr`, `settings.showRatings`) waits for queue item 58
 *   and is not part of this step: `mmr` stays as it is.
 * - A missing or broken `stats` (or a broken `wins`) is left to the schema, which falls back as it does today.
 *
 * Never edit this step; a later change needs a new version.
 */
import type { SaveVersion } from './types';

type Doc = Record<string, unknown> & { v: number; stats?: unknown };

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

/** A count the schema accepts (a whole number, 0 or more). */
const isCount = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;

export const v17: SaveVersion = {
  v: 17,
  summary: 'Service ranks: stats.countingWins (stats.wins for older saves)',
  up: (input) => {
    const doc = input as Doc;
    const st = doc.stats;
    if (isRecord(st) && !isCount(st['countingWins']) && isCount(st['wins'])) doc.stats = { ...st, countingWins: st['wins'] };
    return { ...doc, v: 17 };
  },
};
