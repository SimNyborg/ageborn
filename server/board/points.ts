/**
 * Daily points (item 41 design 4.3), from the server's own re-simulated outcome, never the client's claim. The rule
 * is the game's (`meta/board.ts dayResult`), so the game and the server score a run the same way.
 */
import type { DailyDifficulty } from '@/content';

export { dayResult, type DayResult } from '@/meta/board';

export type Difficulty = DailyDifficulty;
