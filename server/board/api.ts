/**
 * What the Worker and the objects say to each other (item 41 design 5.1, 5.2). Plain JSON-shaped values only (they
 * cross Durable Object RPC by structured clone). `Directory` finds an object: in the Worker and in the objects it
 * wraps the bindings; in the Node tests it wraps objects in the same process.
 */
import type { MatchOutcome } from '@/contracts';
import type { CallSign } from './callSigns';
import type { GuardState, Usage } from './budget';
import type { DayResult, Difficulty } from './points';
import type { TickedCommand } from '../shared/boardRun';

export type Fail = { ok: false; error: ErrorCode; budget?: GuardState };
export type Ok<T> = { ok: true; budget?: GuardState } & T;
export type R<T> = Ok<T> | Fail;

/** Every error a route can answer with (the client contract lists them). */
export type ErrorCode =
  | 'badRequest'
  | 'badOrigin'
  | 'tooLarge'
  | 'notFound'
  | 'rateLimited'
  | 'off'
  | 'full'
  | 'joinsFull'
  | 'notJoined'
  | 'badWords'
  | 'taken'
  | 'onceADay'
  | 'oldVersion'
  | 'closedDate'
  | 'practice'
  | 'noStartsLeft'
  | 'badToken'
  | 'unknownAttempt'
  | 'late'
  | 'badCommands'
  | 'tooManyCommands'
  | 'serverError';

/** A run's state on the board and on the device. */
export type RunStatus = 'listed' | 'held' | 'practice' | 'checking' | 'unchecked';

/** Why a run is held (never shown as an accusation: the client says "could not be checked"). */
export type HoldReason = 'mismatch' | 'noEnd' | 'early' | 'burst' | 'flood' | 'regular' | 'failedCheck';

export interface EndResult {
  status: RunStatus;
  hold?: HoldReason;
  result?: DayResult;
  /** The place on the day board when listed. */
  place?: number | null;
}

export interface MeView {
  publicId: string;
  sign: CallSign;
  joinedAt: number;
  lastRunAt: number | null;
  runs: {
    date: string;
    difficulty: Difficulty;
    status: string;
    points?: number;
  }[];
  rows: { board: string; row: unknown }[];
}

export interface StartInput {
  hash: string;
  date: string;
  difficulty: Difficulty;
  version: string;
}

export interface StartOutput {
  attempt: string;
  publicId: string;
  nonce: number;
  startedAt: number;
}

export interface AccountsApi {
  join(i: { hash: string; a: string; b: string; ip: string }): Promise<R<{ publicId: string; sign: CallSign; joinedAt: number; existing: boolean }>>;
  sign(i: { hash: string; a: string; b: string }): Promise<R<{ sign: CallSign }>>;
  leave(i: { hash: string }): Promise<R<{ deleted: boolean; complete?: boolean }>>;
  me(i: { hash: string }): Promise<R<{ me: MeView }>>;
  start(i: StartInput): Promise<R<StartOutput>>;
  claimEnd(i: { publicId: string; attempt: string }): Promise<R<{ state: 'check' | 'practice'; sign: CallSign } | { state: 'done'; end: EndResult }>>;
  recordEnd(i: { publicId: string; attempt: string; end: EndResult }): Promise<R<object>>;
  /** An attempt's state, read only (the sliced fallback's "is my run checked yet"). */
  attemptState(i: { publicId: string; attempt: string }): Promise<R<{ end: EndResult | null }>>;
  /** A board or verifier reports its usage; the answer is the guard state. */
  report(u: Usage): Promise<GuardState>;
  state(): Promise<GuardState>;
  /** The sliced fallback's failed random check: hide the account everywhere. */
  hide(i: { publicId: string }): Promise<R<object>>;
}

/** One listed or held result on a day board. */
export interface DayEntry {
  p: string;
  /** The public row id (4.4). */
  rid: string;
  a: string;
  b: string;
  n: number;
  pts: number;
  q: number;
  st: 'listed' | 'held' | 'unchecked';
  hold?: HoldReason;
  r: DayResult['r'];
  why: string;
  tick: number;
  base: number;
  foe: number;
  v: string;
  att: string;
}

export interface SubmitInput {
  publicId: string;
  attempt: string;
  sign: CallSign;
  version: string;
  status: 'listed' | 'held' | 'unchecked';
  hold?: HoldReason;
  result: DayResult;
  /** The run's commands, kept only while the run is in the top 100 (the replay). */
  commands: readonly TickedCommand[];
}

/** A public row (no public id: `rid` lets the owner find their own row, design 4.4). */
export interface PublicRow {
  place: number;
  rid: string;
  a: string;
  b: string;
  n: number;
  pts: number;
  r?: DayResult['r'];
  tick?: number;
  base?: number;
  foe?: number;
  /** Season rows: the days that counted. */
  days?: number;
}

export interface BoardView {
  board: string;
  top: PublicRow[];
  /** Your rows (5 above, yours, 5 below) when `near` is yours and you are listed. */
  around: PublicRow[] | null;
  /** The place a score would take (`score=`), for the "You (not listed)" row. */
  scorePlace: number | null;
  /** Season only: frozen, and last season's top 100. */
  frozen?: boolean;
  last?: { board: string; top: PublicRow[] } | null;
  budget?: GuardState;
}

export interface DayApi {
  submit(i: SubmitInput): Promise<R<{ place: number | null }>>;
  wouldPlace(i: { points: number }): Promise<R<{ place: number }>>;
  view(i: { near?: string; score?: number }): Promise<R<{ view: BoardView }>>;
  row(i: { publicId: string }): Promise<R<{ row: Omit<DayEntry, 'p'> | null; place: number | null }>>;
  remove(i: { publicId: string }): Promise<R<object>>;
  rename(i: { publicId: string; sign: CallSign }): Promise<R<object>>;
}

export interface SeasonFeedRow {
  p: string;
  a: string;
  b: string;
  n: number;
  date: string;
  pts: number;
}

export interface SeasonApi {
  feed(i: { rows: SeasonFeedRow[]; removed: string[] }): Promise<R<object>>;
  view(i: { near?: string; score?: number }): Promise<R<{ view: BoardView }>>;
  row(i: { publicId: string }): Promise<
    R<{
      row: { days: Record<string, number>; total: number } | null;
      place: number | null;
    }>
  >;
  remove(i: { publicId: string }): Promise<R<object>>;
  rename(i: { publicId: string; sign: CallSign }): Promise<R<object>>;
  archive(): Promise<R<{ top: PublicRow[]; frozen: boolean }>>;
}

export interface CheckRequest {
  attempt: string;
  publicId: string;
  version: string;
  date: string;
  difficulty: Difficulty;
  nonce: number;
  commands: TickedCommand[];
}

export interface CheckOutput {
  outcome: MatchOutcome | null;
  finalHash: number;
  ticks: number;
  bellTick: number;
  /** Estimated busy ms of the check (from the ticks simulated, `rules.ts busyMsFor`; the clock is frozen on Workers). */
  ms: number;
}

/** The sliced fallback's queued check: what to do with the result once it is in. */
export interface QueuedCheck extends CheckRequest {
  claimHash: number;
  sign: CallSign;
  startedAt: number;
  endedAt: number;
  /** A random check of a run already listed unchecked (a failure hides the account). */
  sampled: boolean;
  hold?: HoldReason;
}

export interface VerifierApi {
  check(i: CheckRequest): Promise<R<{ out: CheckOutput }>>;
  enqueue(i: QueuedCheck): Promise<R<{ queued: number }>>;
}

export interface Directory {
  accounts(): AccountsApi;
  day(date: string, difficulty: Difficulty): DayApi;
  season(key: string): SeasonApi;
  verifier(attempt: string): VerifierApi;
}
