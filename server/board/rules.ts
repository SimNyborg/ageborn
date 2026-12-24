/**
 * The leaderboard's fixed rules (item 41 design 4.1-4.6, 5.5-5.7). Numbers that may need tuning after launch are
 * here as named constants; the budget's limits and shares come from the Worker's vars (`env.ts`).
 */

/** 50 ms ticks (B6). */
export const TICK_MS = 50;

/** Two starts per account, date and difficulty: the run, and one more after a run that never finished (4.1). */
export const MAX_STARTS = 2;
/** The end may arrive no earlier than the game time at 2x minus this (4.6). */
export const EARLY_SLACK_MS = 5_000;
/** ... and no later than the game time at 1x plus this (4.1, 4.6). */
export const LATE_SLACK_MS = 600_000;

/** Body and command caps (4.6, 5.6). */
export const MAX_BODY_BYTES = 64 * 1024;
export const MAX_COMMANDS = 2_000;

/** Plausibility (4.6): held, never banned. Starting values to tune from real runs. */
export const PLAUSIBLE = {
  /** More than this many commands in any 1 s (20 ticks) holds the run. */
  perSecond: 10,
  /** More than this many in any 10 s (200 ticks). */
  perTenSeconds: 60,
  /** With at least this many commands... */
  regularMin: 30,
  /** ...a run where this share (bp) of the gaps between commands sit within 1 tick of the median gap is held. */
  regularShareBp: 8_000,
} as const;

/** Points (4.3). */
export const WIN_POINTS = { recruit: 100, veteran: 200, warlord: 300 } as const;
export const SPEED_POINTS = 100;
export const LOSS_POINTS = 50;

/** Views (4.4). */
export const TOP_N = 100;
export const AROUND = 5;

/** Seasons (4.5): the best this many days count; a season freezes this long after its last date ends. */
export const BEST_DAYS = 10;
export const FREEZE_AFTER_MS = 2 * 86_400_000;

/** Retention (5.7). */
export const DAY_BOARD_KEEP_DAYS = 62;
export const SEASON_ROWS_KEEP_AFTER_FREEZE_MS = 31 * 86_400_000;
export const SEASON_TOP_KEEP_MS = 365 * 86_400_000;
export const ACCOUNT_IDLE_MS = 396 * 86_400_000; // 13 months
export const ACCOUNT_NO_RUN_MS = 30 * 86_400_000;

/** Joins (5.6): per salted IP hash and in all, per UTC day. */
export const JOINS_PER_IP = 20;
export const JOINS_PER_DAY = 2_000;

/** Verifier objects (5.1): runs spread over this many by attempt id. */
export const VERIFIERS = 8;

/** Reads (5.4/5.5): the dates whose day boards can be read: the open window plus one day back. */
export const READ_DAYS_BACK = 2;

/**
 * Busy time (the guard's duration side, 5.5) is estimated from work done, never from the clock: Workers freeze
 * `Date.now()` and `performance.now()` during execution, so a check that burns 0.5 s of CPU would read close to 0 ms.
 * A check costs this many µs per simulated tick (L0: 24.6-39.1 mean by tier, rounded up), and every request into an
 * object at least `BUSY_FLOOR_MS`. Billed duration is wall time while an object is active, so this is an estimate to
 * compare with Cloudflare's dashboard.
 */
export const BUSY_US_PER_TICK = 40;
export const BUSY_FLOOR_MS = 2;
/** A verifier reports to Accounts at once when this much busy time is pending (a few heavy checks, not 200 requests). */
export const BUSY_FLUSH_MS = 5_000;

/** The estimated busy ms of a request that simulated `ticks` ticks. */
export function busyMsFor(ticks: number): number {
  return BUSY_FLOOR_MS + Math.ceil((ticks * BUSY_US_PER_TICK) / 1000);
}
