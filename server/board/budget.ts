/**
 * The free-plan budget and the guard (item 41 design 5.5).
 *
 * Every object counts what it costs today (UTC): requests, storage rows read and written, and the duration it was
 * busy. The boards and the verifiers send their counts to `AccountsDO` every `FLUSH_EVERY` requests; Accounts adds its
 * own and works out how much of the board's share of each daily free limit is used. The guard then closes, in three
 * steps: joins at 60% of the share, new runs at 85% (an end is always accepted, so no run in progress is lost), and
 * reads at 95% (players then see their cached copy). Past that, Cloudflare's own limits make requests fail until
 * 00:00 UTC: the board stops, and nothing can bill (the account is on Workers Free).
 */
import { nextUtcMidnight, utcDay } from './dates';

export interface Usage {
  requests: number;
  rowsRead: number;
  rowsWritten: number;
  /** Wall time busy, ms (duration is billed while an object is awake; 128 MB per object). */
  busyMs: number;
}

export const zeroUsage = (): Usage => ({
  requests: 0,
  rowsRead: 0,
  rowsWritten: 0,
  busyMs: 0,
});

export function addUsage(a: Usage, b: Usage): Usage {
  return {
    requests: a.requests + b.requests,
    rowsRead: a.rowsRead + b.rowsRead,
    rowsWritten: a.rowsWritten + b.rowsWritten,
    busyMs: a.busyMs + b.busyMs,
  };
}

/** The Workers Free daily limits the guard plans for (the lower figure where sources disagree, design 2.3). */
export interface Limits {
  doRequests: number;
  rowsRead: number;
  rowsWritten: number;
  /** GB-seconds of Durable Object duration. */
  gbSeconds: number;
  /** The board's share of every limit, bp (8,000 until Online-1, then 4,000). */
  shareBp: number;
  joinStopBp: number;
  runStopBp: number;
  readStopBp: number;
}

export const DEFAULT_LIMITS: Limits = {
  doRequests: 100_000,
  rowsRead: 1_250_000,
  rowsWritten: 100_000,
  gbSeconds: 13_000,
  shareBp: 8_000,
  joinStopBp: 6_000,
  runStopBp: 8_500,
  readStopBp: 9_500,
};

export type BoardMode = 'open' | 'readonly' | 'off';

/** What every answer carries (the client needs no separate status call). */
export interface GuardState {
  mode: BoardMode;
  joins: boolean;
  runs: boolean;
  reads: boolean;
  /** When the free plan's day resets (00:00 UTC), ms. */
  resetsAt: number;
}

/** Share of the board's share used, bp, for the most used resource. */
export function usedBp(u: Usage, l: Limits): number {
  const of = (used: number, limit: number): number => Math.floor((used * 10_000 * 10_000) / Math.max(1, limit * l.shareBp));
  // GB-s at 128 MB per object, in ms·MB against the limit in ms·MB (no rounding to whole GB-s)
  return Math.max(of(u.requests, l.doRequests), of(u.rowsRead, l.rowsRead), of(u.rowsWritten, l.rowsWritten), of(u.busyMs * 128, l.gbSeconds * 1000 * 1024));
}

export function guardState(u: Usage, l: Limits, mode: BoardMode, now: number): GuardState {
  const bp = usedBp(u, l);
  const open = mode === 'open';
  return {
    mode,
    joins: open && bp < l.joinStopBp,
    runs: open && bp < l.runStopBp,
    reads: mode !== 'off' && bp < l.readStopBp,
    resetsAt: nextUtcMidnight(now),
  };
}

/** One object's counts for the current UTC day; `take` hands over the part not yet reported. */
export class DayMeter {
  day: string;
  total: Usage = zeroUsage();
  private unsent: Usage = zeroUsage();
  constructor(now: number) {
    this.day = utcDay(now);
  }
  add(now: number, u: Partial<Usage>): void {
    const d = utcDay(now);
    if (d !== this.day) {
      this.day = d;
      this.total = zeroUsage();
      this.unsent = zeroUsage();
    }
    const full = { ...zeroUsage(), ...u };
    this.total = addUsage(this.total, full);
    this.unsent = addUsage(this.unsent, full);
  }
  get pendingRequests(): number {
    return this.unsent.requests;
  }
  get pendingBusyMs(): number {
    return this.unsent.busyMs;
  }
  take(): Usage {
    const u = this.unsent;
    this.unsent = zeroUsage();
    return u;
  }
  /** Puts back a report that could not be sent. */
  giveBack(u: Usage): void {
    this.unsent = addUsage(this.unsent, u);
  }
}

/** The boards and verifiers report to Accounts every this many requests. */
export const FLUSH_EVERY = 200;
