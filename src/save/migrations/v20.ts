/**
 * Save version 20: RESERVED for p3-marks. On this branch it only raises `v`, so the chain stays consecutive and
 * save v21 (the Daily leaderboard, queue item 41) can follow it. When the owning branch merges, its real step
 * replaces this file and its fixture; v21 touches only `board` and applies on top of whatever v20 does.
 */
import type { SaveVersion } from './types';

export const v20: SaveVersion = {
  v: 20,
  summary: 'Reserved for p3-marks; no change on this branch',
  up: (input) => ({ ...(input as Record<string, unknown>), v: 20 }),
};
