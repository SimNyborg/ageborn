/**
 * `DayBoardDO` (item 41 design 4.3, 4.4, 5.3, 5.7): one object per date and difficulty.
 *
 * Storage: `meta`; `c:<n>` chunks of entries (listed, held and unchecked results); `r:<publicId>` the commands of a
 * run while it is in the top 100 (the replay; deleted once it drops out); `feed` the rows the season has not had yet.
 * Alarms: the season feed (a batch a minute after a result, so the season object gets one request per batch), and
 * the board's own deletion 62 days after its date.
 */
import type { AccountsApi, DayApi, DayEntry, PublicRow, SeasonApi, SeasonFeedRow, SubmitInput } from './api';
import { BoardBase, type BoardEnv, type BoardMeta } from './boardBase';
import type { CallSign } from './callSigns';
import { rowId } from './crypto';
import { dateStartUtc, seasonOf } from './dates';
import { AROUND, DAY_BOARD_KEEP_DAYS, TOP_N } from './rules';
import type { CountingStore } from './store';

const FEED_DELAY_MS = 60_000;

interface DayMeta extends BoardMeta {
  date: string;
  difficulty: string;
  deleteAt: number;
  feedAt: number | null;
  /** Public ids whose ranked result the season has not had yet. */
  pending: string[];
}

export class DayBoardCore extends BoardBase<DayEntry> implements DayApi {
  constructor(
    store: CountingStore,
    env: BoardEnv,
    accounts: () => AccountsApi,
    private readonly season: (key: string) => SeasonApi,
  ) {
    super(store, env, accounts);
  }

  protected ranked(e: DayEntry): boolean {
    return e.st === 'listed' || e.st === 'unchecked';
  }

  protected initMeta(key: string): DayMeta {
    const [date, difficulty] = key.split(':') as [string, string];
    const start = dateStartUtc(date) ?? this.env.now();
    return {
      key,
      date,
      difficulty,
      deleteAt: start + DAY_BOARD_KEEP_DAYS * 86_400_000,
      feedAt: null,
      pending: [],
    };
  }

  private get dm(): DayMeta {
    return this.meta as DayMeta;
  }

  protected async onCreate(): Promise<void> {
    await this.arm();
  }

  private async arm(): Promise<void> {
    const m = this.dm;
    const at = Math.min(m.deleteAt, m.feedAt ?? Number.POSITIVE_INFINITY);
    await this.store.setAlarm(at);
  }

  private toRows(list: readonly DayEntry[]): PublicRow[] {
    return list.map((e) => ({
      place: this.standings.placeOfScore(e.pts),
      rid: e.rid,
      a: e.a,
      b: e.b,
      n: e.n,
      pts: e.pts,
      r: e.r,
      tick: e.tick,
      base: e.base,
      foe: e.foe,
    }));
  }

  async submit(i: SubmitInput & { key?: string }) {
    await this.enter(i.key, true);
    const old = this.entries.get(i.publicId);
    const e: DayEntry = {
      p: i.publicId,
      rid: old?.rid ?? (await rowId(i.publicId, this.dm.key)),
      a: i.sign.a,
      b: i.sign.b,
      n: i.sign.n,
      pts: i.result.points,
      q: old?.q ?? this.nextQ(),
      st: i.status,
      ...(i.hold ? { hold: i.hold } : {}),
      r: i.result.r,
      why: i.result.why,
      tick: i.result.tick,
      base: i.result.base,
      foe: i.result.foe,
      v: i.version,
      att: i.attempt,
    };
    const tenth = this.standings.at(TOP_N - 1);
    await this.putEntry(e);
    const place = this.ranked(e) ? this.standings.placeOf(e.p) : null;
    // the replay is kept while the run is in the top 100; whoever it pushed out loses theirs
    const idx = this.standings.index(e.p);
    if (idx !== null && idx < TOP_N) {
      await this.store.put(`r:${e.p}`, i.commands);
      if (tenth && tenth.p !== e.p && (this.standings.index(tenth.p) ?? TOP_N) >= TOP_N) await this.store.delete(`r:${tenth.p}`);
    } else if (old) await this.store.delete(`r:${e.p}`);
    if (this.ranked(e)) await this.queueFeed(e.p);
    return { ok: true as const, place, budget: this.guard };
  }

  async wouldPlace(i: { points: number; key?: string }) {
    await this.enter(i.key);
    return {
      ok: true as const,
      place: this.standings.placeOfScore(i.points),
      budget: this.guard,
    };
  }

  async view(i: { near?: string; score?: number; key?: string }) {
    await this.enter(i.key, true);
    if (!this.guard.reads) return { ok: false as const, error: 'full' as const, budget: this.guard };
    const key = this.dm?.key ?? i.key ?? '';
    const top = this.toRows(this.standings.top(TOP_N));
    const near = this.idOfRow(i.near);
    const around = near !== undefined && this.standings.has(near) ? this.toRows(this.standings.around(near, AROUND)) : null;
    const scorePlace = typeof i.score === 'number' ? this.standings.placeOfScore(i.score) : null;
    return {
      ok: true as const,
      view: { board: key, top, around, scorePlace },
      budget: this.guard,
    };
  }

  async row(i: { publicId: string; key?: string }) {
    await this.enter(i.key);
    const e = this.entries.get(i.publicId);
    if (!e) return { ok: true as const, row: null, place: null, budget: this.guard };
    const { p: _p, ...row } = e;
    return {
      ok: true as const,
      row,
      place: this.standings.placeOf(e.p),
      budget: this.guard,
    };
  }

  async remove(i: { publicId: string; key?: string }) {
    await this.enter(i.key);
    const old = await this.dropEntry(i.publicId);
    if (old) await this.store.delete(`r:${i.publicId}`);
    return { ok: true as const, budget: this.guard };
  }

  async rename(i: { publicId: string; sign: CallSign; key?: string }) {
    await this.enter(i.key);
    const e = this.entries.get(i.publicId);
    if (e) await this.putEntry({ ...e, a: i.sign.a, b: i.sign.b, n: i.sign.n });
    if (e && this.ranked(e)) await this.queueFeed(e.p);
    return { ok: true as const, budget: this.guard };
  }

  /** The replay of a top-100 run (tests and moderation). */
  async replay(publicId: string): Promise<unknown> {
    return this.store.get(`r:${publicId}`);
  }

  private async queueFeed(p: string): Promise<void> {
    const m = this.dm;
    if (!m.pending.includes(p)) m.pending.push(p);
    const arm = m.feedAt === null;
    if (arm) m.feedAt = this.env.now() + FEED_DELAY_MS;
    await this.store.put('meta', m);
    if (arm) await this.arm();
  }

  async alarm(): Promise<void> {
    await this.enter(undefined);
    const m = this.dm;
    if (!m) return;
    const now = this.env.now();
    if (now >= m.deleteAt) {
      await this.store.deleteAll();
      this.forget();
      return;
    }
    if (m.feedAt !== null && now >= m.feedAt) {
      // the season gets the ranked results that changed (idempotent: a day's value is the best of its runs)
      const batch = m.pending.slice(0, 2000);
      const rows: SeasonFeedRow[] = batch
        .map((p) => this.entries.get(p))
        .filter((e): e is DayEntry => !!e && this.ranked(e) && !this.env.hidden.has(e.p))
        .map((e) => ({
          p: e.p,
          a: e.a,
          b: e.b,
          n: e.n,
          date: m.date,
          pts: e.pts,
        }));
      let sent = false;
      try {
        sent = rows.length === 0 || (await this.season(seasonOf(m.date)).feed({ rows, removed: [] })).ok;
      } catch {
        sent = false;
      }
      if (sent) m.pending = m.pending.slice(batch.length);
      m.feedAt = m.pending.length > 0 ? now + FEED_DELAY_MS : null;
      await this.store.put('meta', m);
    }
    await this.flush();
    await this.arm();
  }
}
