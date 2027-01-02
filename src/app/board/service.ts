/**
 * The Daily leaderboard's client service (queue item 41, design 5.7, 5.10, 6.1): the player's place, the board views
 * with their offline copy, leaderboard runs (start, the outbox for the end, the server's verdict) and the board code.
 *
 * - Nothing is sent before a player joins, and the game makes no request to the board at boot: the first request
 *   happens when a player opens the Leaderboard (or, once joined, plays a Daily).
 * - The save holds the place (`SaveDoc.board`, save v18); the views' last copies and the device-only "would place"
 *   scores live under their own localStorage key, never in the save.
 * - Every failure is calm: the board shows its last copy with its age, a run that cannot start is practice, and an
 *   end that cannot be sent is retried until its deadline, then counts as practice. Nothing nags.
 */
import { computed, signal, type ReadonlySignal } from '@preact/signals';
import type { BoardDifficulty, BoardOutboxEntry, BoardRunRecord, BoardSave, Command, MatchOutcome, ReplayDoc, SaveDoc } from '@/contracts';
import { CALL_SIGN_FIRST, CALL_SIGN_SECOND, type Content } from '@/content';
import { boardDay, boardRunsOpen, dayResult, seasonOf, BOARD_DIFFICULTIES } from '@/meta/board';
import {
  boardKeyId,
  type BoardActionResult,
  type BoardDay,
  type BoardKey,
  type BoardMyData,
  type BoardRowView,
  type BoardRunTicket,
  type BoardState,
  type BoardUi,
  type BoardViewState,
  type RunChance,
} from '@/ui/screens/board/types';
import type { KeyValueStore } from '../eventLog';
import { isTransient, type BoardBudget, type BoardClient, type BoardError, type BoardRow, type RunAnswer } from './client';
import { cryptoBytes, formatCode, newSecret, parseCode, rowId, type RandomBytes } from './identity';

/** The views' and local scores' own key (not the save). */
export const BOARD_CACHE_KEY = 'ageborn.board.cache';
/** A view younger than this is not fetched again unless asked. */
export const VIEW_FRESH_MS = 60_000;
/** The outbox is retried this often while it holds anything. */
export const RETRY_MS = 20_000;
const OUTBOX_MAX = 3;

export interface BoardServiceOptions {
  client: BoardClient;
  content: Content;
  /** The game version runs are checked against: `<contentHash>.<SIM_VERSION>.b<BOARD_RULES_VERSION>`. */
  version: string;
  save: ReadonlySignal<SaveDoc | null>;
  commit(next: SaveDoc): void;
  /** The Daily's date key now (the local day from 04:00). */
  dateKey(): string;
  /** The wall clock (epoch ms). */
  now(): number;
  storage?: KeyValueStore | null;
  random?: RandomBytes;
  /** Timers (tests drive them by hand). */
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (h: unknown) => void;
}

interface Cache {
  views: Record<
    string,
    {
      top: BoardRow[];
      around: BoardRow[] | null;
      scorePlace: number | null;
      fetchedAt: number;
      frozen?: boolean;
      last?: { board: string; top: BoardRow[] } | null;
    }
  >;
  /** Device-only best points per `date:difficulty` (practice runs and runs of a player who is not listed). */
  local: Record<string, number>;
}

function emptyCache(): Cache {
  return { views: {}, local: {} };
}

/** A reason the screens can say in words, from a server error. */
function reasonOf(e: BoardError): string {
  return e === 'timeout' ? 'offline' : e;
}

export class BoardService implements BoardUi {
  readonly state: ReadonlySignal<BoardState>;
  readonly runs: ReadonlySignal<readonly BoardRunRecord[]>;
  readonly views: ReadonlySignal<Readonly<Record<string, BoardViewState>>>;
  private readonly net = signal<{
    budget: BoardBudget | null;
    needsReload: boolean;
  }>({ budget: null, needsReload: false });
  private readonly viewSig = signal<Record<string, BoardViewState>>({});
  /** Bumped each time a view is made stale: a load that was in flight meanwhile must not come back as fresh. */
  private staleMarks = 0;
  private cache: Cache;
  private readonly o: BoardServiceOptions;
  private readonly random: RandomBytes;
  private retryTimer: unknown = null;
  private flushing = false;
  private disposed = false;

  constructor(o: BoardServiceOptions) {
    this.o = o;
    this.random = o.random ?? cryptoBytes;
    this.cache = this.readCache();
    const initial: Record<string, BoardViewState> = {};
    for (const [id, v] of Object.entries(this.cache.views)) initial[id] = this.toView(id, v, 'ready', null);
    this.viewSig.value = initial;
    this.views = this.viewSig;
    this.runs = computed(() => this.o.save.value?.board?.runs ?? []);
    this.state = computed<BoardState>(() => {
      const s = this.o.save.value;
      const n = this.net.value;
      const b = s?.board;
      const budget = n.budget;
      const full =
        budget && (budget.mode !== 'open' || !budget.joins || !budget.runs)
          ? {
              joins: budget.mode !== 'open' || !budget.joins,
              runs: budget.mode !== 'open' || !budget.runs,
              resetsAt: budget.resetsAt,
            }
          : null;
      return {
        joined: b ? { sign: { ...b.sign }, joinedAt: b.joinedAt } : null,
        ageOk: s?.flags['board.age13'] ? true : s?.flags['board.under13'] ? false : null,
        full,
        needsReload: n.needsReload,
      };
    });
    // a finished run whose end never went out (a closed tab, no network) goes out now
    if ((o.save.peek()?.board?.outbox.length ?? 0) > 0) this.scheduleRetry(0);
  }

  dispose(): void {
    this.disposed = true;
    if (this.retryTimer !== null) (this.o.clearTimer ?? clearTimeout)(this.retryTimer as ReturnType<typeof setTimeout>);
    this.retryTimer = null;
  }

  // ---- the day and the season ------------------------------------------------------------------------------

  today(): BoardDay {
    const date = this.o.dateKey();
    const d = boardDay(this.o.content, date);
    return {
      date,
      opponent: d?.opponent ?? '',
      army: d?.army ?? '',
      modifier: d?.draw.modifier ?? '',
    };
  }

  season(): string {
    return seasonOf(this.o.dateKey()) ?? this.o.dateKey().slice(0, 7);
  }

  // ---- views -----------------------------------------------------------------------------------------------

  load(key: BoardKey, o: { force?: boolean } = {}): void {
    const id = boardKeyId(key);
    const have = this.viewSig.peek()[id];
    if (!o.force && have?.status === 'loading') return;
    if (!o.force && have?.status === 'ready' && !have.stale && have.fetchedAt !== null && this.o.now() - have.fetchedAt < VIEW_FRESH_MS) return;
    this.setView(id, { ...(have ?? this.blankView()), status: 'loading' });
    void this.fetchView(key, id).catch(() => {
      // never left spinning: an unexpected failure reads as a server error
      const v = this.viewSig.peek()[id] ?? this.blankView();
      if (!this.disposed) this.setView(id, { ...v, status: v.fetchedAt === null ? 'error' : 'ready', error: 'serverError' });
    });
  }

  private async fetchView(key: BoardKey, id: string): Promise<void> {
    const marks = this.staleMarks;
    const b = this.o.save.peek()?.board;
    const board = key.kind === 'day' ? `${key.date}:${key.difficulty}` : key.month;
    const near = b ? await rowId(b.publicId, board) : undefined;
    // the local points never go out (design 5.8: "worked out on this device"); toView places them against the Top 100
    const q = near ? { near } : {};
    const r = key.kind === 'day' ? await this.o.client.day(key.date, key.difficulty, q) : await this.o.client.season(key.month, q);
    if (this.disposed) return;
    this.noteNet(r);
    const have = this.viewSig.peek()[id] ?? this.blankView();
    if (!r.ok) {
      this.setView(id, {
        ...have,
        status: have.fetchedAt === null ? 'error' : 'ready',
        error: reasonOf(r.error),
      });
      return;
    }
    const v = r.view;
    const entry = {
      top: v.top,
      around: v.around,
      scorePlace: v.scorePlace,
      fetchedAt: this.o.now(),
      ...(v.frozen !== undefined ? { frozen: v.frozen } : {}),
      ...(v.last !== undefined ? { last: v.last } : {}),
    };
    this.cache.views[id] = entry;
    this.writeCache();
    const view = this.toView(id, entry, 'ready', null, near);
    this.setView(id, this.staleMarks !== marks ? { ...view, stale: true } : view);
    if (key.kind === 'season' && near) this.noteSeason(key.month, v.around?.find((x) => x.rid === near) ?? null);
  }

  private toView(id: string, v: Cache['views'][string], status: BoardViewState['status'], error: string | null, mine?: string): BoardViewState {
    const myRid = mine ?? null;
    const row = (x: BoardRow): BoardRowView => ({
      place: x.place,
      rid: x.rid,
      sign: { a: x.a, b: x.b, n: x.n },
      points: x.pts,
      ...(x.r ? { r: x.r } : {}),
      ...(x.tick !== undefined ? { tick: x.tick } : {}),
      ...(x.base !== undefined ? { base: x.base } : {}),
      ...(x.foe !== undefined ? { foe: x.foe } : {}),
      ...(x.days !== undefined ? { days: x.days } : {}),
      ...(myRid !== null && x.rid === myRid ? { mine: true } : {}),
    });
    const around = v.around && v.around.length > 0 ? v.around.map(row) : null;
    const listed = !!around?.some((x) => x.mine);
    const localKey = id.startsWith('day:') ? id.slice(4) : null;
    const local = localKey ? this.cache.local[localKey] : undefined;
    return {
      status,
      top: v.top.map(row),
      around: listed ? around : null,
      notListed: !listed && local !== undefined ? { points: local, place: localPlace(v.top, local) } : null,
      fetchedAt: v.fetchedAt,
      error,
      ...(v.frozen !== undefined ? { frozen: v.frozen } : {}),
      ...(v.last !== undefined
        ? {
            last: v.last ? { month: v.last.board, top: v.last.top.map(row) } : null,
          }
        : {}),
    };
  }

  private blankView(): BoardViewState {
    return {
      status: 'loading',
      top: [],
      around: null,
      notListed: null,
      fetchedAt: null,
      error: null,
    };
  }

  private setView(id: string, v: BoardViewState): void {
    this.viewSig.value = { ...this.viewSig.peek(), [id]: v };
  }

  /** A Daily's outcome on this device (any run), for the "You (not listed)" row: the best per date and difficulty. */
  noteLocal(date: string, difficulty: BoardDifficulty, outcome: MatchOutcome): void {
    const bell = this.bellTick();
    const pts = dayResult(outcome, difficulty, bell).points;
    const k = `${date}:${difficulty}`;
    if ((this.cache.local[k] ?? -1) >= pts) return;
    this.cache.local[k] = pts;
    // only this season's and the last one's dates are worth keeping
    const keep = new Set([this.season(), this.prevSeason()]);
    for (const key of Object.keys(this.cache.local)) if (!keep.has(key.slice(0, 7))) delete this.cache.local[key];
    this.writeCache();
  }

  private bellTick(): number {
    const f = this.o.content.formats[this.o.content.dailyModifiers.challenge.format];
    return Math.ceil((f?.finalBellMs ?? f?.endByMs ?? 750_000) / 50);
  }

  private prevSeason(): string {
    const [y, m] = this.season().split('-').map(Number) as [number, number];
    return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  }

  private noteSeason(month: string, row: BoardRow | null): void {
    const s = this.o.save.peek();
    const b = s?.board;
    if (!s || !b || !row) return;
    const cur = b.seasons.find((x) => x.key === month);
    if (cur && cur.place === row.place && cur.points === row.pts) return;
    const seasons = [...b.seasons.filter((x) => x.key !== month), { key: month, place: row.place, points: row.pts }]
      .sort((x, y) => (x.key < y.key ? -1 : 1))
      .slice(-12);
    this.commitBoard({ ...b, seasons });
  }

  // ---- runs ------------------------------------------------------------------------------------------------

  runsOpen(): boolean {
    return boardRunsOpen(this.o.save.peek());
  }

  chance(difficulty: BoardDifficulty): RunChance {
    if (!this.runsOpen()) return { kind: 'practice', why: 'slots' };
    const st = this.state.peek();
    if (!st.joined)
      return {
        kind: 'practice',
        why: st.ageOk === false ? 'under13' : 'notJoined',
      };
    if (st.needsReload) return { kind: 'practice', why: 'update' };
    if (st.full?.runs && this.o.now() < st.full.resetsAt) return { kind: 'practice', why: 'full' };
    // the browser's own answer, not a remembered failure: one dropped request must not turn every later Daily into
    // practice (the next Play asks the server again, and a failed start plays as practice then)
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { kind: 'practice', why: 'offline' };
    const date = this.o.dateKey();
    const mine = this.runs.peek().filter((r) => r.date === date && r.difficulty === difficulty);
    const done = mine.find((r) => r.status !== 'started');
    if (done) return { kind: 'done', record: done };
    return { kind: 'counts', oneMore: mine.length > 0 };
  }

  async startRun(difficulty: BoardDifficulty): Promise<{ ok: true; ticket: BoardRunTicket } | { ok: false; reason: string }> {
    const b = this.o.save.peek()?.board;
    if (!b) return { ok: false, reason: 'notJoined' };
    const date = this.o.dateKey();
    const r = await this.o.client.start(b.secret, date, difficulty, this.o.version);
    this.noteNet(r);
    if (!r.ok) {
      if (r.error === 'oldVersion') this.net.value = { ...this.net.peek(), needsReload: true };
      if (r.error === 'practice' || r.error === 'noStartsLeft')
        this.addRun({
          date,
          difficulty,
          attempt: `practice:${date}:${difficulty}`,
          status: 'practice',
        });
      return { ok: false, reason: reasonOf(r.error) };
    }
    this.addRun({ date, difficulty, attempt: r.attempt, status: 'started' });
    return {
      ok: true,
      ticket: {
        attempt: r.attempt,
        token: r.token,
        nonce: r.nonce,
        seed: r.seed,
        date,
        difficulty,
        deadline: r.deadline,
      },
    };
  }

  /** A leaderboard run ended: its end goes into the outbox (kept in the save) and out to the server. */
  endRun(ticket: BoardRunTicket, replay: ReplayDoc): void {
    const s = this.o.save.peek();
    const b = s?.board;
    this.noteLocal(ticket.date, ticket.difficulty, replay.result);
    if (!s || !b) return;
    const commands: [number, Command][] = replay.commands
      .filter((c) => c.side === 0)
      .map((c) => {
        const { tick, seq: _seq, ...cmd } = c;
        return [tick, cmd as Command];
      });
    const entry: BoardOutboxEntry = {
      attempt: ticket.attempt,
      token: ticket.token,
      date: ticket.date,
      difficulty: ticket.difficulty,
      deadline: ticket.deadline,
      commands,
      claim: {
        hash: replay.finalHash,
        outcome: {
          ...replay.result,
          baseHpBp: [replay.result.baseHpBp[0], replay.result.baseHpBp[1]],
        },
      },
    };
    const outbox = [...b.outbox.filter((x) => x.attempt !== entry.attempt), entry].slice(-OUTBOX_MAX);
    this.commitBoard({
      ...b,
      outbox,
      runs: this.upsertRun(b.runs, {
        date: ticket.date,
        difficulty: ticket.difficulty,
        attempt: ticket.attempt,
        status: 'sent',
      }),
    });
    void this.flush();
  }

  /** Sends what the outbox holds; a transient failure tries again later. */
  async flush(): Promise<void> {
    if (this.flushing || this.disposed) return;
    this.flushing = true;
    let again = false;
    try {
      const entries = [...(this.o.save.peek()?.board?.outbox ?? [])];
      for (const e of entries) {
        const b = this.o.save.peek()?.board;
        if (!b) return;
        const run = b.runs.find((r) => r.attempt === e.attempt);
        if (this.o.now() > e.deadline) {
          this.finishEntry(e, { status: 'practice' });
          continue;
        }
        const r =
          run?.status === 'checking'
            ? await this.o.client.runStatus(e.attempt, e.token)
            : await this.o.client.end(e.attempt, e.token, e.commands, e.claim);
        if (this.disposed) return;
        this.noteNet(r);
        if (r.ok) {
          if (r.status === 'checking' || r.status === 'started') {
            this.setRun(e.attempt, { status: 'checking' });
            again = true;
          } else this.finishEntry(e, r);
        } else if (isTransient(r.error)) again = true;
        else
          this.finishEntry(e, {
            status: r.error === 'badCommands' || r.error === 'tooManyCommands' ? 'held' : 'practice',
          });
      }
    } finally {
      this.flushing = false;
    }
    if (again) this.scheduleRetry(RETRY_MS);
  }

  private finishEntry(e: BoardOutboxEntry, r: Pick<RunAnswer, 'status' | 'points' | 'place'>): void {
    const b = this.o.save.peek()?.board;
    if (!b) return;
    const status: BoardRunRecord['status'] = r.status === 'started' ? 'checking' : r.status;
    const patch: Partial<BoardRunRecord> = {
      status,
      ...(r.points !== undefined ? { points: r.points } : {}),
      ...(r.place ? { place: r.place } : {}),
    };
    const runs = b.runs.map((x) => (x.attempt === e.attempt ? { ...x, ...patch } : x));
    this.commitBoard({
      ...b,
      runs,
      outbox: b.outbox.filter((x) => x.attempt !== e.attempt),
    });
    // the boards this run is on are stale now
    for (const id of [`day:${e.date}:${e.difficulty}`, `season:${e.date.slice(0, 7)}`]) {
      const v = this.viewSig.peek()[id];
      this.staleMarks += 1;
      if (v) this.setView(id, { ...v, stale: true });
    }
  }

  private scheduleRetry(ms: number): void {
    if (this.disposed || this.retryTimer !== null) return;
    const set = this.o.setTimer ?? ((fn: () => void, t: number) => setTimeout(fn, t));
    this.retryTimer = set(() => {
      this.retryTimer = null;
      void this.flush();
    }, ms);
  }

  private addRun(r: BoardRunRecord): void {
    const b = this.o.save.peek()?.board;
    if (b) this.commitBoard({ ...b, runs: this.upsertRun(b.runs, r) });
  }

  private setRun(attempt: string, patch: Partial<BoardRunRecord>): void {
    const b = this.o.save.peek()?.board;
    if (b)
      this.commitBoard({
        ...b,
        runs: b.runs.map((x) => (x.attempt === attempt ? { ...x, ...patch } : x)),
      });
  }

  private upsertRun(runs: readonly BoardRunRecord[], r: BoardRunRecord): BoardRunRecord[] {
    const keep = new Set([this.season(), this.prevSeason()]);
    return [...runs.filter((x) => x.attempt !== r.attempt && keep.has(x.date.slice(0, 7))), r];
  }

  // ---- identity --------------------------------------------------------------------------------------------

  setAge(thirteenOrOlder: boolean): void {
    const s = this.o.save.peek();
    if (!s) return;
    const flags = { ...s.flags };
    delete flags['board.age13'];
    delete flags['board.under13'];
    flags[thirteenOrOlder ? 'board.age13' : 'board.under13'] = true;
    this.o.commit({ ...s, flags });
  }

  roll(): { a: string; b: string } {
    const firsts = Object.keys(CALL_SIGN_FIRST);
    const r = this.random(4);
    const pick = (list: readonly string[], hi: number, lo: number): string => list[((hi << 8) | lo) % list.length] as string;
    return {
      a: pick(firsts, r[0] ?? 0, r[1] ?? 0),
      b: pick(CALL_SIGN_SECOND, r[2] ?? 0, r[3] ?? 0),
    };
  }

  async join(a: string, b: string): Promise<BoardActionResult> {
    const s = this.o.save.peek();
    if (!s) return { ok: false, reason: 'serverError' };
    if (s.board) return { ok: true };
    if (!s.flags['board.age13']) return { ok: false, reason: 'age' };
    const secret = newSecret(this.random);
    const r = await this.o.client.join(secret, a, b);
    this.noteNet(r);
    if (!r.ok) return { ok: false, reason: reasonOf(r.error) };
    const now = this.o.save.peek() ?? s;
    this.o.commit({
      ...now,
      board: {
        secret,
        publicId: r.publicId,
        sign: r.sign,
        joinedAt: r.joinedAt,
        runs: [],
        outbox: [],
        seasons: [],
      },
    });
    this.invalidateViews();
    return { ok: true };
  }

  async rename(a: string, b: string): Promise<BoardActionResult> {
    const board = this.o.save.peek()?.board;
    if (!board) return { ok: false, reason: 'notJoined' };
    const r = await this.o.client.sign(board.secret, a, b);
    this.noteNet(r);
    if (!r.ok) return { ok: false, reason: reasonOf(r.error) };
    const now = this.o.save.peek()?.board;
    if (now) this.commitBoard({ ...now, sign: r.sign });
    this.invalidateViews();
    return { ok: true };
  }

  async leave(): Promise<BoardActionResult> {
    const s = this.o.save.peek();
    const board = s?.board;
    if (!s || !board) return { ok: true };
    const r = await this.o.client.leave(board.secret);
    this.noteNet(r);
    // an account the server no longer knows is gone already
    if (!r.ok && r.error !== 'notJoined') return { ok: false, reason: reasonOf(r.error) };
    this.forget();
    return { ok: true };
  }

  /** The device forgets the board (after Leave, or when a reset or an import replaces the save without one). */
  forget(): void {
    const s = this.o.save.peek();
    if (!s?.board) return;
    const { board: _b, ...rest } = s;
    this.o.commit(rest as SaveDoc);
    this.invalidateViews();
  }

  code(): string | null {
    const b = this.o.save.peek()?.board;
    return b ? formatCode(b.secret) : null;
  }

  async enterCode(input: string): Promise<BoardActionResult> {
    // design 5.8: under-13 players are never listed, so moving a place here needs the same "13 or older" answer
    // as joining (the screen asks the birth-year step first when there is none)
    if (!this.o.save.peek()?.flags['board.age13']) return { ok: false, reason: 'age' };
    const secret = parseCode(input);
    if (!secret) return { ok: false, reason: 'badCode' };
    const r = await this.o.client.me(secret);
    this.noteNet(r);
    if (!r.ok)
      return {
        ok: false,
        reason: r.error === 'notJoined' || r.error === 'badRequest' ? 'badCode' : reasonOf(r.error),
      };
    const s = this.o.save.peek();
    if (!s) return { ok: false, reason: 'serverError' };
    const me = r.me;
    const runs: BoardRunRecord[] = me.runs
      .filter((x): x is typeof x & { difficulty: BoardDifficulty } => BOARD_DIFFICULTIES.includes(x.difficulty))
      .map((x, i) => ({
        date: x.date,
        difficulty: x.difficulty,
        attempt: `moved:${i}`,
        status: x.status === 'listed' || x.status === 'held' || x.status === 'unchecked' ? x.status : 'practice',
        ...(x.points !== undefined ? { points: x.points } : {}),
      }));
    const board: BoardSave = {
      secret,
      publicId: me.publicId,
      sign: me.sign,
      joinedAt: me.joinedAt,
      runs,
      outbox: [],
      seasons: [],
    };
    this.o.commit({ ...s, board });
    this.invalidateViews();
    return { ok: true };
  }

  async myData(): Promise<{ ok: true; data: BoardMyData } | { ok: false; reason: string }> {
    const b = this.o.save.peek()?.board;
    if (!b) return { ok: false, reason: 'notJoined' };
    const r = await this.o.client.me(b.secret);
    this.noteNet(r);
    if (!r.ok) return { ok: false, reason: reasonOf(r.error) };
    const m = r.me;
    return {
      ok: true,
      data: {
        sign: m.sign,
        joinedAt: m.joinedAt,
        lastRunAt: m.lastRunAt,
        runs: m.runs,
        rows: m.rows.length,
      },
    };
  }

  // ---- plumbing --------------------------------------------------------------------------------------------

  private noteNet(r: { ok: boolean; error?: BoardError; budget?: BoardBudget }): void {
    // only the guard's budget is kept: whether the browser is online is asked of `navigator.onLine` when it matters
    const cur = this.net.peek();
    const budget = r.budget ?? cur.budget;
    if (cur.budget === budget) return;
    this.net.value = { ...cur, budget };
  }

  private commitBoard(board: BoardSave): void {
    const s = this.o.save.peek();
    if (s) this.o.commit({ ...s, board });
  }

  private invalidateViews(): void {
    this.staleMarks += 1;
    const next: Record<string, BoardViewState> = {};
    // keep the fetch time ("Updated 3 min ago" stays true); the open screen reloads a stale copy
    for (const [id, v] of Object.entries(this.viewSig.peek())) next[id] = v.fetchedAt === null ? v : { ...v, stale: true };
    this.viewSig.value = next;
  }

  private readCache(): Cache {
    try {
      const raw = this.o.storage?.getItem(BOARD_CACHE_KEY);
      if (!raw) return emptyCache();
      const c = JSON.parse(raw) as Partial<Cache>;
      return {
        views: c.views && typeof c.views === 'object' ? c.views : {},
        local: c.local && typeof c.local === 'object' ? c.local : {},
      };
    } catch {
      return emptyCache();
    }
  }

  private writeCache(): void {
    try {
      // keep at most 12 views: the newest
      const ids = Object.keys(this.cache.views).sort((a, b) => (this.cache.views[b]?.fetchedAt ?? 0) - (this.cache.views[a]?.fetchedAt ?? 0));
      for (const id of ids.slice(12)) delete this.cache.views[id];
      this.o.storage?.setItem(BOARD_CACHE_KEY, JSON.stringify(this.cache));
    } catch {
      /* a full storage only loses the offline copy */
    }
  }
}

/** The size of a board's Top 100, the only rows a player who is not listed has to place a run against. */
const TOP_SIZE = 100;

/**
 * Where `points` would place among `top`, worked out on the device (design 5.8): ties share a place, so it is one
 * more than the rows with more points. Null below a full Top 100's last row: the device cannot know the place.
 */
export function localPlace(top: readonly { pts: number }[], points: number): number | null {
  const last = top[top.length - 1];
  if (top.length >= TOP_SIZE && last && points < last.pts) return null;
  return 1 + top.filter((r) => r.pts > points).length;
}
