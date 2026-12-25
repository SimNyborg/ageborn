/**
 * Save version 19: RESERVED for mint-42. On this branch it only raises `v`, so the chain stays consecutive and
 * save v21 (the Daily leaderboard, queue item 41) can follow it. When the owning branch merges, its real step
 * replaces this file and its fixture; v21 touches only `board` and applies on top of whatever v19 does.
 */
import type { SaveVersion } from './types';

export const v19: SaveVersion = {
  v: 19,
  summary: 'Reserved for mint-42; no change on this branch',
  up: (input) => ({ ...(input as Record<string, unknown>), v: 19 }),
};
