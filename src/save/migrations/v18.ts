/**
 * Save version 18: RESERVED for lb-server (item 41 server; it makes no save change). On this branch it only raises `v`, so the chain stays consecutive and
 * save v21 (the Daily leaderboard, queue item 41) can follow it. When the owning branch merges, its real step
 * replaces this file and its fixture; v21 touches only `board` and applies on top of whatever v18 does.
 */
import type { SaveVersion } from './types';

export const v18: SaveVersion = {
  v: 18,
  summary: 'Reserved for lb-server; no change on this branch',
  up: (input) => ({ ...(input as Record<string, unknown>), v: 18 }),
};
