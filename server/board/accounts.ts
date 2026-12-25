/**
 * `AccountsDO` (item 41 design 5.3, 5.6, 5.7): one object for every account, call sign and attempt, the join limiter
 * and the day's budget. Transport-free: the Durable Object class (`do.ts`) and the Node tests both drive this core.
 *
 * Storage (key-value rows in the object's SQLite storage):
 *   a:<publicId>   the account (secret hash, call sign, dates, its recent runs and the boards it has rows on)
 *   h:<hash>       the public id of a secret's SHA-256 (the server never sees or keeps a secret)
 *   s:<a>:<b>      the pair's numbers in use: { [n]: publicId }
 *   del:<publicId> boards still to clear after a Leave that could not reach them all (retried by the alarm)
 *   budget         the day's usage, saved every hour and on every report
 *   sweep          the retention sweep's cursor
 * In memory only: the join limiter (salted IP hashes, a new salt every UTC day) and the reports not yet saved.
 */
import type { AccountsApi, Directory, EndResult, Fail, MeView, StartInput } from './api';
import { addUsage, DayMeter, guardState, zeroUsage, type BoardMode, type GuardState, type Limits, type Usage } from './budget';
import { freeNumbers, pairAllowed, type CallSign } from './callSigns';
import { randomBelow, randomId, sha256Hex } from './crypto';
import { dateStartUtc, nextUtcMidnight, seasonFreezeAt, seasonOf, utcDay } from './dates';
import { DELETE, RETIRED_PAIRS } from './moderation';
import type { Difficulty } from './points';
import { BUSY_FLOOR_MS, ACCOUNT_IDLE_MS, ACCOUNT_NO_RUN_MS, DAY_BOARD_KEEP_DAYS, JOINS_PER_DAY, JOINS_PER_IP, MAX_STARTS, SEASON_TOP_KEEP_MS } from './rules';
import type { CountingStore } from './store';

interface Attempt {
  id: string;
  nonce: number;
  at: number;
  /** null while running; 'checking' once its end is claimed; then its final status. */
  end: null | 'checking' | EndResult['status'];
  result?: EndResult;
}

interface RunSlot {
  date: string;
  difficulty: Difficulty;
  starts: number;
  /** The attempt that counts (the first to end), once one has ended. */
  counted: string | null;
  attempts: Attempt[];
}

export interface Account {
  p: string;
  h: string;
  sign: CallSign;
  joinedAt: number;
  lastRunAt: number | null;
  signAt: number;
  hidden?: boolean;
  /** `date:difficulty` → its slot; only open and recent dates are kept. */
  runs: Record<string, RunSlot>;
  /** Day boards (`date:difficulty`) and seasons (`yyyy-mm`) holding a row of this account. */
  days: string[];
  seasons: string[];
}

export interface AccountsEnv {
  now(): number;
  mode: BoardMode;
  limits: Limits;
}

const fail = (error: Fail['error'], budget?: GuardState): Fail => ({
  ok: false,
  error,
  budget,
});

/** Attempt slots older than this are pruned from an account (a date closes within 50 h of its start). */
const SLOT_KEEP_MS = 4 * 86_400_000;
/** Accounts swept per daily alarm: 1/30 of them, at least this many. */
const SWEEP_MIN = 500;

export class AccountsCore implements AccountsApi {
  private meter: DayMeter;
  /** The day's usage of every other object, as reported (Accounts adds its own from `meter`). */
  private reported: Usage = zeroUsage();
  private budgetDay: string;
  private budgetLoaded = false;
  private limiter = new Map<string, number>();
  private salt = randomId(16);
  private saltDay: string;
  private joinsToday = 0;

  constructor(
    private readonly store: CountingStore,
    private readonly env: AccountsEnv,
    private readonly dir: Directory,
  ) {
    const now = env.now();
    this.meter = new DayMeter(now);
    this.budgetDay = utcDay(now);
    this.saltDay = utcDay(now);
  }

  // ---------------------------------------------------------------------------------------------
  // The budget
  // ---------------------------------------------------------------------------------------------

  private async loadBudget(): Promise<void> {
    const now = this.env.now();
    const day = utcDay(now);
    if (this.budgetLoaded && this.budgetDay === day) return;
    if (!this.budgetLoaded) {
      const saved = await this.store.get<{
        day: string;
        reported: Usage;
        own: Usage;
      }>('budget');
      if (saved && saved.day === day) {
        this.reported = saved.reported;
        this.meter.add(now, saved.own);
      }
    }
    if (this.budgetDay !== day) {
      this.reported = zeroUsage();
      this.store.counts.rowsRead = 0;
      this.store.counts.rowsWritten = 0;
      this.budgetDay = day;
    }
    this.budgetLoaded = true;
  }

  private usage(): Usage {
    return addUsage(
      this.reported,
      addUsage(this.meter.total, {
        requests: 0,
        rowsRead: this.store.counts.rowsRead,
        rowsWritten: this.store.counts.rowsWritten,
        busyMs: 0,
      }),
    );
  }

  private guard(): GuardState {
    return guardState(this.usage(), this.env.limits, this.env.mode, this.env.now());
  }

  /** Counts this request (every public method calls it first). */
  private async tick(): Promise<void> {
    await this.loadBudget();
    this.meter.add(this.env.now(), { requests: 1, busyMs: BUSY_FLOOR_MS });
  }

  private async saveBudget(): Promise<void> {
    const own = {
      ...this.meter.total,
      rowsRead: this.meter.total.rowsRead + this.store.counts.rowsRead,
      rowsWritten: this.meter.total.rowsWritten + this.store.counts.rowsWritten + 1,
    };
    this.meter.total = own;
    this.store.counts.rowsRead = 0;
    this.store.counts.rowsWritten = 0;
    await this.store.put('budget', {
      day: this.budgetDay,
      reported: this.reported,
      own,
    });
  }

  async report(u: Usage): Promise<GuardState> {
    await this.tick();
    this.reported = addUsage(this.reported, u);
    return this.guard();
  }

  async state(): Promise<GuardState> {
    await this.tick();
    return this.guard();
  }

  // ---------------------------------------------------------------------------------------------
  // Accounts
  // ---------------------------------------------------------------------------------------------

  private async byHash(hash: string): Promise<Account | null> {
    const p = await this.store.get<string>(`h:${hash}`);
    if (!p) return null;
    return this.byId(p);
  }

  private async byId(p: string): Promise<Account | null> {
    const acc = await this.store.get<Account>(`a:${p}`);
    return acc ? this.prune(acc) : null;
  }

  /** Picks a free number of a pair and books it for `p`; null when all are taken. */
  private async bookNumber(a: string, b: string, p: string): Promise<number | null> {
    const key = `s:${a}:${b}`;
    const taken = (await this.store.get<Record<string, string>>(key)) ?? {};
    const free = freeNumbers(Object.keys(taken).map(Number));
    if (free.length === 0) return null;
    const n = free[randomBelow(free.length)] as number;
    await this.store.put(key, { ...taken, [n]: p });
    return n;
  }

  private async freeNumber(s: CallSign): Promise<void> {
    const key = `s:${s.a}:${s.b}`;
    const taken = (await this.store.get<Record<string, string>>(key)) ?? {};
    delete taken[s.n];
    if (Object.keys(taken).length === 0) await this.store.delete(key);
    else await this.store.put(key, taken);
  }

  private limiterAllows(ip: string): Promise<boolean> {
    const day = utcDay(this.env.now());
    if (day !== this.saltDay) {
      this.saltDay = day;
      this.salt = randomId(16);
      this.limiter.clear();
      this.joinsToday = 0;
    }
    return sha256Hex(`${this.salt}:${ip}`).then((h) => {
      const n = this.limiter.get(h) ?? 0;
      if (n >= JOINS_PER_IP || this.joinsToday >= JOINS_PER_DAY) return false;
      this.limiter.set(h, n + 1);
      this.joinsToday += 1;
      return true;
    });
  }

  async join(i: { hash: string; a: string; b: string; ip: string }) {
    await this.tick();
    const g = this.guard();
    const old = await this.byHash(i.hash);
    if (old)
      return {
        ok: true as const,
        publicId: old.p,
        sign: old.sign,
        joinedAt: old.joinedAt,
        existing: true,
        budget: g,
      };
    if (!g.joins) return fail(this.env.mode === 'open' ? 'joinsFull' : 'off', g);
    if (!pairAllowed(i.a, i.b, RETIRED_PAIRS)) return fail('badWords', g);
    if (!(await this.limiterAllows(i.ip))) return fail('rateLimited', g);
    const p = randomId(8);
    const n = await this.bookNumber(i.a, i.b, p);
    if (n === null) return fail('taken', g);
    const now = this.env.now();
    const acc: Account = {
      p,
      h: i.hash,
      sign: { a: i.a, b: i.b, n },
      joinedAt: now,
      lastRunAt: null,
      signAt: now,
      runs: {},
      days: [],
      seasons: [],
    };
    await this.store.put({ [`a:${p}`]: acc, [`h:${i.hash}`]: p });
    await this.armAlarm();
    return {
      ok: true as const,
      publicId: p,
      sign: acc.sign,
      joinedAt: now,
      existing: false,
      budget: this.guard(),
    };
  }

  async sign(i: { hash: string; a: string; b: string }) {
    await this.tick();
    const g = this.guard();
    const acc = await this.byHash(i.hash);
    if (!acc) return fail('notJoined', g);
    if (g.mode === 'off') return fail('off', g);
    if (!pairAllowed(i.a, i.b, RETIRED_PAIRS)) return fail('badWords', g);
    const now = this.env.now();
    if (utcDay(acc.signAt) === utcDay(now) && acc.signAt !== acc.joinedAt) return fail('onceADay', g);
    const n = await this.bookNumber(i.a, i.b, acc.p);
    if (n === null) return fail('taken', g);
    await this.freeNumber(acc.sign);
    acc.sign = { a: i.a, b: i.b, n };
    acc.signAt = now;
    await this.store.put(`a:${acc.p}`, acc);
    // the boards show the new call sign too (a few boards per account)
    await Promise.allSettled([
      ...acc.days.map((k) => this.day(k).rename({ publicId: acc.p, sign: acc.sign })),
      ...acc.seasons.map((k) => this.dir.season(k).rename({ publicId: acc.p, sign: acc.sign })),
    ]);
    return { ok: true as const, sign: acc.sign, budget: this.guard() };
  }

  private day(key: string) {
    const [date, difficulty] = key.split(':') as [string, Difficulty];
    return this.dir.day(date, difficulty);
  }

  /** Removes an account's rows from every board; what fails is kept in `del:` and retried by the alarm. */
  private async clearBoards(p: string, days: string[], seasons: string[]): Promise<boolean> {
    const res = await Promise.allSettled([
      ...days.map((k) => this.day(k).remove({ publicId: p })),
      ...seasons.map((k) => this.dir.season(k).remove({ publicId: p })),
    ]);
    const okAt = (i: number): boolean => {
      const r = res[i];
      return r?.status === 'fulfilled' && r.value.ok;
    };
    const leftDays = days.filter((_, i) => !okAt(i));
    const leftSeasons = seasons.filter((_, i) => !okAt(days.length + i));
    if (leftDays.length + leftSeasons.length === 0) {
      await this.store.delete(`del:${p}`);
      return true;
    }
    await this.store.put(`del:${p}`, { days: leftDays, seasons: leftSeasons });
    await this.armAlarm(this.env.now() + 60_000);
    return false;
  }

  private async deleteAccount(acc: Account): Promise<boolean> {
    await this.store.delete([`a:${acc.p}`, `h:${acc.h}`]);
    await this.freeNumber(acc.sign);
    return this.clearBoards(acc.p, acc.days, acc.seasons);
  }

  /** Leave (5.7): deletes the account and every row on every board before it answers. */
  async leave(i: { hash: string }) {
    await this.tick();
    const acc = await this.byHash(i.hash);
    if (!acc) return { ok: true as const, deleted: false, budget: this.guard() };
    const all = await this.deleteAccount(acc);
    // the account is gone either way; boards that could not be reached are retried within minutes
    return {
      ok: true as const,
      deleted: true,
      complete: all,
      budget: this.guard(),
    };
  }

  /** Everything the board holds about you (the GDPR access answer). */
  async me(i: { hash: string }) {
    await this.tick();
    const acc = await this.byHash(i.hash);
    if (!acc) return fail('notJoined', this.guard());
    const rows = await Promise.all([
      ...acc.days.map(async (k) => {
        const r = await this.day(k).row({ publicId: acc.p });
        return { board: k, row: r.ok ? { ...r.row, place: r.place } : null };
      }),
      ...acc.seasons.map(async (k) => {
        const r = await this.dir.season(k).row({ publicId: acc.p });
        return { board: k, row: r.ok ? { ...r.row, place: r.place } : null };
      }),
    ]);
    const me: MeView = {
      publicId: acc.p,
      sign: acc.sign,
      joinedAt: acc.joinedAt,
      lastRunAt: acc.lastRunAt,
      runs: Object.values(acc.runs).flatMap((s) =>
        s.attempts.map((a) => ({
          date: s.date,
          difficulty: s.difficulty,
          status: a.end ?? 'started',
          ...(a.result?.result ? { points: a.result.result.points } : {}),
        })),
      ),
      rows,
    };
    return { ok: true as const, me, budget: this.guard() };
  }

  // ---------------------------------------------------------------------------------------------
  // Runs
  // ---------------------------------------------------------------------------------------------

  /**
   * Drops what no longer exists from an account in memory (it is saved with the account's next write): attempt slots of
   * closed dates, and the boards whose retention deleted them, so a Leave, a rename or "me" never wakes a board for
   * nothing.
   */
  private prune(acc: Account): Account {
    const now = this.env.now();
    for (const [k, s] of Object.entries(acc.runs)) if (s.attempts.every((a) => now - a.at > SLOT_KEEP_MS)) delete acc.runs[k];
    acc.days = acc.days.filter((k) => (dateStartUtc(k.split(':')[0] as string) ?? 0) + DAY_BOARD_KEEP_DAYS * 86_400_000 > now);
    acc.seasons = acc.seasons.filter((k) => seasonFreezeAt(k) + SEASON_TOP_KEEP_MS > now);
    return acc;
  }

  /** The one-run rule (4.1): two starts, and only while no run of the slot has ended. The Worker checks the rest. */
  async start(i: StartInput) {
    await this.tick();
    const g = this.guard();
    const acc = await this.byHash(i.hash);
    if (!acc) return fail('notJoined', g);
    if (acc.hidden) return fail('practice', g);
    if (!g.runs) return fail(g.mode === 'open' ? 'full' : 'off', g);
    const key = `${i.date}:${i.difficulty}`;
    const slot: RunSlot = acc.runs[key] ?? {
      date: i.date,
      difficulty: i.difficulty,
      starts: 0,
      counted: null,
      attempts: [],
    };
    if (slot.counted !== null) return fail('practice', g);
    if (slot.starts >= MAX_STARTS) return fail('noStartsLeft', g);
    const now = this.env.now();
    const att: Attempt = {
      id: randomId(16),
      nonce: randomBelow(0x1_0000_0000),
      at: now,
      end: null,
    };
    slot.starts += 1;
    slot.attempts.push(att);
    acc.runs[key] = slot;
    await this.store.put(`a:${acc.p}`, acc);
    return {
      ok: true as const,
      attempt: att.id,
      publicId: acc.p,
      nonce: att.nonce,
      startedAt: now,
      budget: this.guard(),
    };
  }

  private find(acc: Account, attempt: string): { slot: RunSlot; att: Attempt } | null {
    for (const slot of Object.values(acc.runs)) {
      const att = slot.attempts.find((a) => a.id === attempt);
      if (att) return { slot, att };
    }
    return null;
  }

  /**
   * One end per attempt (4.6), and only the first finished run of a slot counts. A repeat of an end already checked
   * answers with the stored result (the client retried); a repeat while it is being checked may check again.
   */
  async claimEnd(i: { publicId: string; attempt: string }) {
    await this.tick();
    const g = this.guard();
    const acc = await this.byId(i.publicId);
    if (!acc) return fail('unknownAttempt', g);
    const f = this.find(acc, i.attempt);
    if (!f) return fail('unknownAttempt', g);
    const { slot, att } = f;
    if (att.end !== null && att.end !== 'checking')
      return {
        ok: true as const,
        state: 'done' as const,
        end: att.result ?? { status: att.end },
        budget: g,
      };
    if (att.end === 'checking')
      return {
        ok: true as const,
        state: 'check' as const,
        sign: acc.sign,
        budget: g,
      };
    if (slot.counted !== null || acc.hidden) {
      att.end = 'practice';
      att.result = { status: 'practice' };
      await this.store.put(`a:${acc.p}`, acc);
      return {
        ok: true as const,
        state: 'practice' as const,
        sign: acc.sign,
        budget: g,
      };
    }
    slot.counted = att.id;
    att.end = 'checking';
    await this.store.put(`a:${acc.p}`, acc);
    return {
      ok: true as const,
      state: 'check' as const,
      sign: acc.sign,
      budget: g,
    };
  }

  async recordEnd(i: { publicId: string; attempt: string; end: EndResult }) {
    await this.tick();
    const acc = await this.byId(i.publicId);
    if (!acc) return fail('unknownAttempt', this.guard());
    const f = this.find(acc, i.attempt);
    if (!f) return fail('unknownAttempt', this.guard());
    f.att.end = i.end.status;
    f.att.result = i.end;
    acc.lastRunAt = this.env.now();
    if (i.end.status === 'listed' || i.end.status === 'held' || i.end.status === 'unchecked' || i.end.status === 'checking') {
      const day = `${f.slot.date}:${f.slot.difficulty}`;
      if (!acc.days.includes(day)) acc.days.push(day);
      const season = seasonOf(f.slot.date);
      if (!acc.seasons.includes(season)) acc.seasons.push(season);
    }
    await this.store.put(`a:${acc.p}`, acc);
    return { ok: true as const, budget: this.guard() };
  }

  async attemptState(i: { publicId: string; attempt: string }) {
    await this.tick();
    const acc = await this.byId(i.publicId);
    const f = acc ? this.find(acc, i.attempt) : null;
    if (!f) return fail('unknownAttempt', this.guard());
    const end: EndResult | null = f.att.end === null ? null : f.att.end === 'checking' ? { status: 'checking' } : (f.att.result ?? { status: f.att.end });
    return { ok: true as const, end, budget: this.guard() };
  }

  async hide(i: { publicId: string }) {
    await this.tick();
    const acc = await this.byId(i.publicId);
    if (!acc) return { ok: true as const, budget: this.guard() };
    acc.hidden = true;
    await this.store.put(`a:${acc.p}`, acc);
    await this.clearBoards(acc.p, acc.days, acc.seasons);
    return { ok: true as const, budget: this.guard() };
  }

  // ---------------------------------------------------------------------------------------------
  // The alarm: the budget every hour; once a UTC day the retention sweep, moderation deletions, retries
  // ---------------------------------------------------------------------------------------------

  async armAlarm(at?: number): Promise<void> {
    const now = this.env.now();
    const want = at ?? Math.min(now + 3_600_000, nextUtcMidnight(now) + 60_000);
    const cur = await this.store.getAlarm();
    if (cur === null || cur > want || cur < now) await this.store.setAlarm(want);
  }

  async alarm(): Promise<void> {
    await this.tick();
    const now = this.env.now();
    const sweepState = (await this.store.get<{ day: string; cursor: string }>('sweep')) ?? { day: '', cursor: '' };
    if (sweepState.day !== utcDay(now)) await this.dailySweep(sweepState.cursor);
    // retry boards a Leave could not reach
    for (const [key, left] of await this.store.list<{
      days: string[];
      seasons: string[];
    }>({ prefix: 'del:', limit: 50 })) {
      await this.clearBoards(key.slice(4), left.days, left.seasons);
    }
    await this.saveBudget();
    await this.store.setAlarm(Math.min(now + 3_600_000, nextUtcMidnight(now) + 60_000));
  }

  /** Retention (5.7): a slice of the accounts each day, so a full pass takes about a month of small reads. */
  private async dailySweep(cursor: string): Promise<void> {
    const now = this.env.now();
    for (const d of DELETE) {
      const taken = (await this.store.get<Record<string, string>>(`s:${d.a}:${d.b}`)) ?? {};
      const p = taken[d.n];
      const acc = p ? await this.byId(p) : null;
      if (acc) await this.deleteAccount(acc);
    }
    const page = await this.store.list<Account>({
      prefix: 'a:',
      start: cursor || 'a:',
      limit: SWEEP_MIN,
    });
    let last = '';
    for (const [key, acc] of page) {
      last = key;
      const idle = acc.lastRunAt === null ? now - acc.joinedAt > ACCOUNT_NO_RUN_MS : now - acc.lastRunAt > ACCOUNT_IDLE_MS;
      if (idle) await this.deleteAccount(this.prune(acc));
    }
    // the next page starts after the last key seen; an empty or short page starts over tomorrow
    await this.store.put('sweep', {
      day: utcDay(now),
      cursor: page.size < SWEEP_MIN ? '' : `${last}\u0000`,
    });
  }
}
