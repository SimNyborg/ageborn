/**
 * What the leaderboard screens need from the app (queue item 41, design 6.2): the board's state, its views and the
 * player's actions. The app implements it (`app/board/service.ts`); the dev page and tests use fixtures
 * (`screens/fixtures/board.ts`). Present on `UiServices.board` only while the leaderboard is switched on, so a build
 * without the switch shows nothing of it.
 */
import type { ReadonlySignal } from '@preact/signals';
import type { BoardDifficulty, BoardRunRecord } from '@/contracts';

export type { BoardDifficulty, BoardRunRecord };

/** A call sign: two word ids and the server's number. */
export interface CallSign {
  a: string;
  b: string;
  n: number;
}

/** A row as the screens draw it. */
export interface BoardRowView {
  place: number;
  rid: string;
  sign: CallSign;
  points: number;
  /** Day boards: the result; season boards: the days that count. */
  r?: 'w' | 'l' | 'd';
  tick?: number;
  base?: number;
  foe?: number;
  days?: number;
  /** This row is the player's own. */
  mine?: boolean;
}

/** Which board: a day at a difficulty, or a season (a month). */
export type BoardKey = { kind: 'day'; date: string; difficulty: BoardDifficulty } | { kind: 'season'; month: string };

export function boardKeyId(k: BoardKey): string {
  return k.kind === 'day' ? `day:${k.date}:${k.difficulty}` : `season:${k.month}`;
}

/** A board as last fetched (or being fetched). */
export interface BoardViewState {
  status: 'loading' | 'ready' | 'error';
  top: BoardRowView[];
  /** Five above, yours, five below, when you are listed. */
  around: BoardRowView[] | null;
  /** Where your best run today would place when you are not listed (worked out from the public board). */
  /** A run that is not listed, placed against the Top 100 on the device; `place` is null below a full Top 100. */
  notListed: { points: number; place: number | null } | null;
  /** When this copy was fetched (epoch ms), or null when there is none. */
  fetchedAt: number | null;
  /** Why the last fetch failed (`offline`, `full`, ...), with the copy above still shown. */
  error: string | null;
  /** The copy is out of date (a run of yours landed, you joined or left): an open screen loads it again. */
  stale?: boolean;
  /** Season boards: frozen, and last season's top. */
  frozen?: boolean;
  last?: { month: string; top: BoardRowView[] } | null;
}

/** The leaderboard's own state. */
export interface BoardState {
  /** The player's call sign, or null before joining. */
  joined: { sign: CallSign; joinedAt: number } | null;
  /** The age answer: null before it was given; false under 13 (never listed, sees places on the device only). */
  ageOk: boolean | null;
  /** The last request reached the server (null before any). */
  online: boolean | null;
  /** The guard has closed joins or runs until `resetsAt` (design 5.5), or the board is switched off. */
  full: { joins: boolean; runs: boolean; resetsAt: number } | null;
  /** The server runs a newer game version: runs are practice until a reload (design 5.9). */
  needsReload: boolean;
}

/** Today's Daily as the board plays it (design 4.2). */
export interface BoardDay {
  date: string;
  /** The AI General (labelled AI everywhere). */
  opponent: string;
  /** Today's army: the General whose War Plan the player leads. */
  army: string;
  modifier: string;
}

/** What the next Daily run at a difficulty would be (design 4.1, the Daily panel's line). */
export type RunChance =
  /** It counts for the leaderboard (the switch on the Daily panel decides). */
  | { kind: 'counts'; oneMore: boolean }
  /** This difficulty's leaderboard run today is done: practice. */
  | { kind: 'done'; record: BoardRunRecord }
  /**
   * Practice, with the reason: the Field and Fort slots are not both open yet (`slots`, checked first: leaderboard
   * runs play both), not joined, under 13, offline, full or an old version.
   */
  | {
      kind: 'practice';
      why: 'slots' | 'notJoined' | 'under13' | 'offline' | 'full' | 'update';
    };

export type BoardActionResult = { ok: true } | { ok: false; reason: string };

/** A leaderboard run's start (design 4.1): the ticket rides on the Daily's match request. */
export interface BoardRunTicket {
  attempt: string;
  token: string;
  nonce: number;
  seed: number;
  date: string;
  difficulty: BoardDifficulty;
  deadline: number;
}

/** What the server holds about the player (`POST /v1/me`). */
export interface BoardMyData {
  sign: CallSign;
  joinedAt: number;
  lastRunAt: number | null;
  runs: {
    date: string;
    difficulty: BoardDifficulty;
    status: string;
    points?: number;
  }[];
  /** How many board rows carry the call sign. */
  rows: number;
}

export interface BoardUi {
  readonly state: ReadonlySignal<BoardState>;
  /** The board's runs on this device (this season and the last). */
  readonly runs: ReadonlySignal<readonly BoardRunRecord[]>;
  /** The views fetched so far, by `boardKeyId`. */
  readonly views: ReadonlySignal<Readonly<Record<string, BoardViewState>>>;
  /** Today's date key (the Daily's local day from 04:00) and its setup. */
  today(): BoardDay;
  /** The current season's month (`YYYY-MM`). */
  season(): string;
  /** Fetches a board (cached for a minute; a failure keeps the last copy). */
  load(key: BoardKey, o?: { force?: boolean }): void;
  /** What the next Daily at this difficulty would be. */
  chance(difficulty: BoardDifficulty): RunChance;
  /**
   * Whether Today's army and counted runs are open for this player: both the Field and the Fort slot are (meta's
   * `boardRunsOpen`). The one answer Home, the match start and the Leaderboard screen read; `chance` says the same.
   */
  runsOpen(): boolean;
  /** Asks the server for a leaderboard run at this difficulty (the Daily's Play). */
  startRun(difficulty: BoardDifficulty): Promise<{ ok: true; ticket: BoardRunTicket } | { ok: false; reason: string }>;
  /** The age answer at Join: 13 or older, or not (the answer itself is not kept). */
  setAge(thirteenOrOlder: boolean): void;
  join(a: string, b: string): Promise<BoardActionResult>;
  rename(a: string, b: string): Promise<BoardActionResult>;
  leave(): Promise<BoardActionResult>;
  /** The board code (five groups of five), shown only when asked for. */
  code(): string | null;
  /** Takes over a place from another device. */
  enterCode(code: string): Promise<BoardActionResult>;
  /** Everything the leaderboard holds about the player (the access answer, design 5.8). */
  myData(): Promise<{ ok: true; data: BoardMyData } | { ok: false; reason: string }>;
  /** Random word ids for Roll. */
  roll(): { a: string; b: string };
}
