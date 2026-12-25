/**
 * What the day boards and the season boards share: entries kept in chunks (a wake reads a few rows, not one per
 * player), the standings in memory, the day's meter and its reports to Accounts (design 5.3, 5.5).
 */
import type { AccountsApi } from './api';
import { DayMeter, FLUSH_EVERY, type BoardMode, type GuardState } from './budget';
import { nextUtcMidnight } from './dates';
import { Standings, type Ranked } from './ranking';
import { BUSY_FLOOR_MS } from './rules';
import type { CountingStore } from './store';

/** Entries per chunk row: ~150 bytes each, so a chunk stays far under a value's size limit. */
export const CHUNK = 250;

export interface BoardEnv {
  now(): number;
  mode: BoardMode;
  /** Ids hidden by moderation (moderation.ts) or at run time. */
  hidden: ReadonlySet<string>;
}

export interface BoardMeta {
  key: string;
  [k: string]: unknown;
}

/** A board entry: ranked, with its public row id (4.4), computed once when the entry is first written. */
export type BoardEntry = Ranked & { rid: string };

export abstract class BoardBase<E extends BoardEntry> {
  protected readonly entries = new Map<string, E>();
  /** Row id → public id ("around you" is asked for by row id). */
  private readonly byRid = new Map<string, string>();
  protected standings = new Standings<E>();
  protected meta: BoardMeta | null = null;
  private loaded = false;
  private readonly meter: DayMeter;
  private guardCache: GuardState;

  constructor(
    protected readonly store: CountingStore,
    protected readonly env: BoardEnv,
    private readonly accounts: () => AccountsApi,
  ) {
    const now = env.now();
    this.meter = new DayMeter(now);
    this.guardCache = {
      mode: env.mode,
      joins: env.mode === 'open',
      runs: env.mode === 'open',
      reads: env.mode !== 'off',
      resetsAt: nextUtcMidnight(now),
    };
  }

  /** Listed entries are ranked; others (held, unchecked under some rules) are kept but not ranked. */
  protected abstract ranked(e: E): boolean;
  protected abstract initMeta(key: string): BoardMeta;

  protected get guard(): GuardState {
    const now = this.env.now();
    if (now >= this.guardCache.resetsAt)
      this.guardCache = {
        mode: this.env.mode,
        joins: this.env.mode === 'open',
        runs: this.env.mode === 'open',
        reads: this.env.mode !== 'off',
        resetsAt: nextUtcMidnight(now),
      };
    return this.guardCache;
  }

  /**
   * Loads the board on wake and counts the request; flushes the meter to Accounts every `FLUSH_EVERY` requests.
   * `create`: the call may make the board (a result, a feed, a view); a row lookup, a removal or a rename never
   * does, so a Leave or a rename never brings back a board its retention alarm deleted.
   */
  protected async enter(key: string | undefined, create = false): Promise<void> {
    const t0 = this.env.now();
    this.meter.add(t0, { requests: 1, busyMs: BUSY_FLOOR_MS });
    if (!this.loaded) {
      this.meta = (await this.store.get<BoardMeta>('meta')) ?? null;
      const chunks = await this.store.list<Record<string, E>>({ prefix: 'c:' });
      for (const chunk of chunks.values()) for (const e of Object.values(chunk)) this.track(e);
      this.rebuild();
      this.loaded = true;
    }
    if (!this.meta && key && create) {
      this.meta = this.initMeta(key);
      await this.store.put('meta', this.meta);
      await this.onCreate();
    }
    if (this.meter.pendingRequests >= FLUSH_EVERY) await this.flush();
  }

  /** Called once when the board is first written to (arms its retention alarm). */
  protected async onCreate(): Promise<void> {}

  async flush(): Promise<void> {
    const u = this.meter.take();
    u.rowsRead += this.store.counts.rowsRead;
    u.rowsWritten += this.store.counts.rowsWritten;
    this.store.counts.rowsRead = 0;
    this.store.counts.rowsWritten = 0;
    try {
      this.guardCache = await this.accounts().report(u);
    } catch {
      this.meter.giveBack(u);
    }
  }

  /** Keeps `e` in memory (not in storage). */
  protected track(e: E): void {
    this.entries.set(e.p, e);
    this.byRid.set(e.rid, e.p);
  }

  /** The public id of a row id, if it is on this board. */
  protected idOfRow(rid: string | undefined): string | undefined {
    return rid === undefined ? undefined : this.byRid.get(rid);
  }

  protected untrack(p: string): E | undefined {
    const old = this.entries.get(p);
    if (!old) return undefined;
    this.entries.delete(p);
    this.byRid.delete(old.rid);
    this.standings.remove(p);
    return old;
  }

  protected rebuild(): void {
    this.standings = new Standings<E>();
    for (const e of this.entries.values()) if (this.ranked(e) && !this.env.hidden.has(e.p)) this.standings.upsert(e);
  }

  private chunkKey(q: number): string {
    return `c:${String(Math.floor(q / CHUNK)).padStart(6, '0')}`;
  }

  /** Writes the chunk of `q` (one row). */
  protected async saveChunk(q: number): Promise<void> {
    const key = this.chunkKey(q);
    const lo = Math.floor(q / CHUNK) * CHUNK;
    const chunk: Record<string, E> = {};
    for (const e of this.entries.values()) if (e.q >= lo && e.q < lo + CHUNK) chunk[e.p] = e;
    if (Object.keys(chunk).length === 0) await this.store.delete(key);
    else await this.store.put(key, chunk);
  }

  protected async putEntry(e: E): Promise<void> {
    const old = this.entries.get(e.p);
    this.track(e);
    if (this.ranked(e) && !this.env.hidden.has(e.p)) this.standings.upsert(e);
    else this.standings.remove(e.p);
    if (old && this.chunkKey(old.q) !== this.chunkKey(e.q)) await this.saveChunk(old.q);
    await this.saveChunk(e.q);
  }

  protected async dropEntry(p: string): Promise<E | undefined> {
    const old = this.untrack(p);
    if (!old) return undefined;
    await this.saveChunk(old.q);
    return old;
  }

  /** The next arrival number: one past the newest entry (kept in memory, so a new entry writes one row). */
  protected nextQ(): number {
    let q = 0;
    for (const e of this.entries.values()) if (e.q >= q) q = e.q + 1;
    return q;
  }

  /** Forgets everything in memory (after `deleteAll`). */
  protected forget(): void {
    this.entries.clear();
    this.byRid.clear();
    this.standings = new Standings<E>();
    this.meta = null;
  }
}
