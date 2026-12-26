/**
 * Save version 18: the Daily leaderboard (queue item 41, design 6.4; contract change for the item). Additive and
 * forward-safe; nothing is taken away.
 *
 * - `board` joins the doc, absent until the player joins the leaderboard: no save before this version can have
 *   joined, so an older doc gains nothing and keeps every field exactly as it was. The step reads and writes no
 *   field but `board` and `v`, so it stays safe whatever a later version adds around it.
 * - A `board` that is not an object (a hand-edited save) is dropped; a broken one inside is left to the schema,
 *   which drops it as a whole rather than refuse the save.
 * - The age answer lives in `flags` (`board.age13`, `board.under13`), which need no step.
 *
 * Never edit this step; a later change needs a new version.
 */
import type { SaveVersion } from './types';

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

export const v18: SaveVersion = {
  v: 18,
  summary: 'Daily leaderboard: optional board (absent until the player joins)',
  up: (input) => {
    const { board, ...doc } = input as Record<string, unknown> & { board?: unknown };
    return isRecord(board) ? { ...doc, board, v: 18 } : { ...doc, v: 18 };
  },
};
