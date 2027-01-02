/**
 * The Daily leaderboard's HTTP client (queue item 41, design 5.2 and 5.10; the server's contract is in
 * `docs/reports/cloud-lb-server.md`). Reads are plain GETs and writes are POSTs with `Content-Type: text/plain` and no
 * custom headers, so the browser never sends a preflight (a preflight would double every request against the free
 * daily quota). The secret travels only in POST bodies, never in a URL.
 *
 * Every answer is `{ ok: true, ... }` or an error code the screens can say in words. A request that never reaches
 * the server is `offline`; a request past `timeoutMs` is `timeout` (treated like offline by the service).
 */
import type { BoardDifficulty, Command, MatchOutcome } from '@/contracts';

/** The guard's state, on most answers (design 5.5). */
export interface BoardBudget {
  mode: 'open' | 'readonly' | 'off';
  joins: boolean;
  runs: boolean;
  reads: boolean;
  /** The next 00:00 UTC (epoch ms). */
  resetsAt: number;
}

/** A public row: never a public id, only the row id (`sha256(publicId:board)`, 16 hex). */
export interface BoardRow {
  place: number;
  rid: string;
  a: string;
  b: string;
  n: number;
  pts: number;
  /** Day rows: 'w' won, 'l' lost, 'd' a draw; the end tick; the base and enemy base left (%). */
  r?: 'w' | 'l' | 'd';
  tick?: number;
  base?: number;
  foe?: number;
  /** Season rows: the days that count so far. */
  days?: number;
}

export interface BoardViewAnswer {
  board: string;
  top: BoardRow[];
  around: BoardRow[] | null;
  scorePlace: number | null;
  /** Season only: frozen, and last season's top 100. */
  frozen?: boolean;
  last?: { board: string; top: BoardRow[] } | null;
}

export interface StatusAnswer {
  versions: { id: string; contentHash: string; simVersion: string }[];
  openDates: string[];
  verify: 'whole' | 'sliced';
  runs: boolean;
}

export interface StartAnswer {
  attempt: string;
  token: string;
  nonce: number;
  seed: number;
  startedAt: number;
  deadline: number;
  opponent: string;
  army: string;
  modifier: string;
}

export type RunStatusCode = 'started' | 'listed' | 'held' | 'practice' | 'checking' | 'unchecked';

export interface RunAnswer {
  status: RunStatusCode;
  points?: number;
  result?: {
    points: number;
    r: 'w' | 'l' | 'd';
    why: string;
    tick: number;
    base: number;
    foe: number;
  };
  place?: number | null;
}

export interface MeAnswer {
  publicId: string;
  sign: { a: string; b: string; n: number };
  joinedAt: number;
  lastRunAt: number | null;
  runs: {
    date: string;
    difficulty: BoardDifficulty;
    status: string;
    points?: number;
  }[];
  rows: { board: string; row: BoardRow }[];
}

/** The server's error codes, plus the two the client adds. */
export type BoardError =
  | 'offline'
  | 'timeout'
  | 'badRequest'
  | 'badCommands'
  | 'tooManyCommands'
  | 'badWords'
  | 'badOrigin'
  | 'badToken'
  | 'notJoined'
  | 'notFound'
  | 'unknownAttempt'
  | 'tooLarge'
  | 'taken'
  | 'onceADay'
  | 'practice'
  | 'noStartsLeft'
  | 'closedDate'
  | 'late'
  | 'oldVersion'
  | 'rateLimited'
  | 'full'
  | 'joinsFull'
  | 'off'
  | 'serverError';

export type BoardAnswer<T> = ({ ok: true; budget?: BoardBudget } & T) | { ok: false; error: BoardError; budget?: BoardBudget };

/** The errors that mean "try again later" rather than "this will never work". */
export function isTransient(e: BoardError): boolean {
  return e === 'offline' || e === 'timeout' || e === 'rateLimited' || e === 'serverError' || e === 'full';
}

const KNOWN = new Set<string>([
  'badRequest',
  'badCommands',
  'tooManyCommands',
  'badWords',
  'badOrigin',
  'badToken',
  'notJoined',
  'notFound',
  'unknownAttempt',
  'tooLarge',
  'taken',
  'onceADay',
  'practice',
  'noStartsLeft',
  'closedDate',
  'late',
  'oldVersion',
  'rateLimited',
  'full',
  'joinsFull',
  'off',
  'serverError',
]);

export type FetchLike = (
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
) => Promise<{
  status: number;
  json(): Promise<unknown>;
}>;

export interface BoardClientOptions {
  /** The Worker's address, without a trailing slash. */
  base: string;
  fetch: FetchLike;
  timeoutMs?: number;
}

/** A run's start waits at most this long (BOARD-SLOTS-3): the player is waiting on Play. */
export const START_TIMEOUT_MS = 5_000;

export class BoardClient {
  readonly base: string;
  private readonly fetchFn: FetchLike;
  private readonly timeoutMs: number;

  constructor(o: BoardClientOptions) {
    this.base = o.base.replace(/\/+$/, '');
    this.fetchFn = o.fetch;
    this.timeoutMs = o.timeoutMs ?? 15_000;
  }

  status(): Promise<BoardAnswer<StatusAnswer>> {
    return this.get('/v1/status');
  }

  day(date: string, difficulty: BoardDifficulty, q: { near?: string; score?: number } = {}): Promise<BoardAnswer<{ view: BoardViewAnswer }>> {
    return this.get(`/v1/day/${encodeURIComponent(date)}/${difficulty}${query(q)}`);
  }

  season(key: string, q: { near?: string; score?: number } = {}): Promise<BoardAnswer<{ view: BoardViewAnswer }>> {
    return this.get(`/v1/season/${encodeURIComponent(key)}${query(q)}`);
  }

  join(
    secret: string,
    a: string,
    b: string,
  ): Promise<
    BoardAnswer<{
      publicId: string;
      sign: { a: string; b: string; n: number };
      joinedAt: number;
      existing: boolean;
    }>
  > {
    return this.post('/v1/join', { secret, a, b });
  }

  sign(secret: string, a: string, b: string): Promise<BoardAnswer<{ sign: { a: string; b: string; n: number } }>> {
    return this.post('/v1/sign', { secret, a, b });
  }

  me(secret: string): Promise<BoardAnswer<{ me: MeAnswer }>> {
    return this.post('/v1/me', { secret });
  }

  leave(secret: string): Promise<BoardAnswer<{ deleted: boolean; complete?: boolean }>> {
    return this.post('/v1/leave', { secret });
  }

  start(secret: string, date: string, difficulty: BoardDifficulty, version: string): Promise<BoardAnswer<StartAnswer>> {
    // the player waits on Play for this one: a hanging server costs at most 5 s, then the Daily plays as practice
    return this.post('/v1/run/start', { secret, date, difficulty, version }, Math.min(START_TIMEOUT_MS, this.timeoutMs));
  }

  end(
    attempt: string,
    token: string,
    commands: readonly [number, Command][],
    claim: { hash: number; outcome: MatchOutcome },
  ): Promise<BoardAnswer<RunAnswer>> {
    return this.post('/v1/run/end', { attempt, token, commands, claim });
  }

  runStatus(attempt: string, token: string): Promise<BoardAnswer<RunAnswer>> {
    return this.post('/v1/run/status', { attempt, token });
  }

  private get<T>(path: string): Promise<BoardAnswer<T>> {
    return this.call<T>(path, { method: 'GET' });
  }

  private post<T>(path: string, body: unknown, timeoutMs?: number): Promise<BoardAnswer<T>> {
    // text/plain keeps it a "simple" request: no preflight, no custom headers
    return this.call<T>(
      path,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(body),
      },
      timeoutMs,
    );
  }

  private async call<T>(path: string, init: { method: string; headers?: Record<string, string>; body?: string }, timeoutMs: number = this.timeoutMs): Promise<BoardAnswer<T>> {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      ctl?.abort();
    }, timeoutMs);
    try {
      const r = await this.fetchFn(`${this.base}${path}`, {
        ...init,
        ...(ctl ? { signal: ctl.signal } : {}),
      });
      let body: unknown = null;
      try {
        body = await r.json();
      } catch {
        body = null;
      }
      if (!body || typeof body !== 'object')
        return {
          ok: false,
          error: r.status >= 500 ? 'serverError' : 'badRequest',
        };
      const b = body as { ok?: unknown; error?: unknown; budget?: BoardBudget };
      if (b.ok === true) return body as BoardAnswer<T>;
      const error = typeof b.error === 'string' && KNOWN.has(b.error) ? (b.error as BoardError) : r.status >= 500 ? 'serverError' : 'badRequest';
      return { ok: false, error, ...(b.budget ? { budget: b.budget } : {}) };
    } catch {
      return { ok: false, error: timedOut ? 'timeout' : 'offline' };
    } finally {
      clearTimeout(timer);
    }
  }
}

function query(q: { near?: string; score?: number }): string {
  const parts: string[] = [];
  if (q.near) parts.push(`near=${encodeURIComponent(q.near)}`);
  if (q.score !== undefined) parts.push(`score=${Math.max(0, Math.round(q.score))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}
