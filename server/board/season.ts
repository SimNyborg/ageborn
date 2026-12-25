/**
 * `SeasonDO` (item 41 design 4.5, 5.3, 5.7): one object per calendar month.
 *
 * A player's season total is the sum of their best 10 days, a day's value being the best of that day's counted runs
 * (any difficulty). Day boards feed it in batches. Two days after the month's last date closes it freezes: its top 100
 * is archived and stays viewable as "Last season" for 12 months; every other row is dropped a month after the freeze.
 *
 * Storage: `meta`; `c:<n>` chunks of standings; `archive` the frozen top 100; `last` a copy of the previous season's
 * archive (fetched once, so a season view costs one request).
 */
import type { AccountsApi, PublicRow, SeasonApi, SeasonFeedRow } from './api';
import { BoardBase, CHUNK, type BoardEnv, type BoardMeta } from './boardBase';
import type { CallSign } from './callSigns';
import { rowId } from './crypto';
import { previousSeason, seasonFreezeAt } from './dates';
import { AROUND, BEST_DAYS, SEASON_ROWS_KEEP_AFTER_FREEZE_MS, SEASON_TOP_KEEP_MS, TOP_N } from './rules';
import type { CountingStore } from './store';

export interface SeasonEntry {
  p: string;
  rid: string;
  a: string;
  b: string;
  n: number;
  /** date → the best points of that date. */
  days: Record<string, number>;
  /** The total of the best `BEST_DAYS` days (the standings sort by it). */
  pts: number;
  q: number;
}

interface SeasonMeta extends BoardMeta {
  freezeAt: number;
  dropAt: number;
  deleteAt: number;
  frozen: boolean;
  dropped: boolean;
}

export function seasonTotal(days: Record<string, number>): number {
  return Object.values(days)
    .sort((a, b) => b - a)
    .slice(0, BEST_DAYS)
    .reduce((a, b) => a + b, 0);
}

export class SeasonCore extends BoardBase<SeasonEntry> implements SeasonApi {
  constructor(
    store: CountingStore,
    env: BoardEnv,
    accounts: () => AccountsApi,
    private readonly other: (key: string) => SeasonApi,
  ) {
    super(store, env, accounts);
  }

  protected ranked(): boolean {
    return true;
  }

  protected initMeta(key: string): SeasonMeta {
    const freezeAt = seasonFreezeAt(key);
    return {
      key,
      freezeAt,
      dropAt: freezeAt + SEASON_ROWS_KEEP_AFTER_FREEZE_MS,
      deleteAt: freezeAt + SEASON_TOP_KEEP_MS,
      frozen: false,
      dropped: false,
    };
  }

  private get sm(): SeasonMeta {
    return this.meta as SeasonMeta;
  }

  protected async onCreate(): Promise<void> {
    await this.store.setAlarm(this.sm.freezeAt);
  }

  private toRows(list: readonly SeasonEntry[]): PublicRow[] {
    return list.map((e) => ({
      place: this.standings.placeOfScore(e.pts),
      rid: e.rid,
      a: e.a,
      b: e.b,
      n: e.n,
      pts: e.pts,
      days: Object.keys(e.days).length,
    }));
  }

  async feed(i: { rows: SeasonFeedRow[]; removed: string[]; key?: string }) {
    await this.enter(i.key, true);
    if (this.sm.frozen) return { ok: true as const, budget: this.guard };
    const touched = new Set<number>();
    for (const r of i.rows) {
      if (this.env.hidden.has(r.p)) continue;
      const old = this.entries.get(r.p);
      const days = { ...(old?.days ?? {}) };
      days[r.date] = Math.max(days[r.date] ?? 0, r.pts);
      const e: SeasonEntry = {
        p: r.p,
        rid: old?.rid ?? (await rowId(r.p, this.sm.key)),
        a: r.a,
        b: r.b,
        n: r.n,
        days,
        pts: seasonTotal(days),
        q: old?.q ?? this.nextQ(),
      };
      this.track(e);
      this.standings.upsert(e);
      touched.add(e.q);
    }
    for (const p of i.removed) {
      const old = this.untrack(p);
      if (!old) continue;
      touched.add(old.q);
    }
    // one write per touched chunk, however many rows the batch had
    const chunks = new Map<number, number>();
    for (const q of touched) chunks.set(Math.floor(q / CHUNK), q);
    for (const q of chunks.values()) await this.saveChunk(q);
    return { ok: true as const, budget: this.guard };
  }

  /** When the previous season was last asked and was not frozen yet (in memory: asked again at most once an hour). */
  private lastMissAt = Number.NEGATIVE_INFINITY;

  private async lastSeason(): Promise<{ board: string; top: PublicRow[] } | null> {
    const cached = await this.store.get<{ board: string; top: PublicRow[] }>('last');
    if (cached) return cached;
    const now = this.env.now();
    if (now - this.lastMissAt < 3_600_000) return null;
    const prev = previousSeason(this.sm.key);
    try {
      const r = await this.other(prev).archive();
      if (!r.ok || !r.frozen) {
        this.lastMissAt = now;
        return null;
      }
      const last = { board: prev, top: r.top };
      await this.store.put('last', last);
      return last;
    } catch {
      return null;
    }
  }

  async view(i: { near?: string; score?: number; key?: string }) {
    await this.enter(i.key, true);
    if (!this.guard.reads) return { ok: false as const, error: 'full' as const, budget: this.guard };
    const m = this.sm;
    const top = m.frozen ? ((await this.store.get<PublicRow[]>('archive')) ?? []) : this.toRows(this.standings.top(TOP_N));
    const near = m.dropped ? undefined : this.idOfRow(i.near);
    const around = near !== undefined && this.standings.has(near) ? this.toRows(this.standings.around(near, AROUND)) : null;
    const scorePlace = typeof i.score === 'number' && !m.dropped ? this.standings.placeOfScore(i.score) : null;
    return {
      ok: true as const,
      view: {
        board: m.key,
        top,
        around,
        scorePlace,
        frozen: m.frozen,
        last: await this.lastSeason(),
      },
      budget: this.guard,
    };
  }

  async row(i: { publicId: string; key?: string }) {
    await this.enter(i.key);
    const e = this.entries.get(i.publicId);
    return {
      ok: true as const,
      row: e ? { days: e.days, total: e.pts } : null,
      place: this.standings.placeOf(i.publicId),
      budget: this.guard,
    };
  }

  async remove(i: { publicId: string; key?: string }) {
    await this.enter(i.key);
    await this.dropEntry(i.publicId);
    // Leave deletes archived rows too
    const archive = await this.store.get<PublicRow[]>('archive');
    if (archive && this.sm) {
      const rid = await rowId(i.publicId, this.sm.key);
      if (archive.some((r) => r.rid === rid))
        await this.store.put(
          'archive',
          archive.filter((r) => r.rid !== rid),
        );
    }
    return { ok: true as const, budget: this.guard };
  }

  async rename(i: { publicId: string; sign: CallSign; key?: string }) {
    await this.enter(i.key);
    const e = this.entries.get(i.publicId);
    if (e) await this.putEntry({ ...e, a: i.sign.a, b: i.sign.b, n: i.sign.n });
    return { ok: true as const, budget: this.guard };
  }

  async archive(i: { key?: string } = {}) {
    await this.enter(i.key);
    if (!this.sm) return { ok: true as const, top: [], frozen: false, budget: this.guard };
    return {
      ok: true as const,
      top: (await this.store.get<PublicRow[]>('archive')) ?? [],
      frozen: this.sm.frozen,
      budget: this.guard,
    };
  }

  async alarm(): Promise<void> {
    await this.enter(undefined);
    const m = this.sm;
    if (!m) return;
    const now = this.env.now();
    if (now >= m.deleteAt) {
      await this.store.deleteAll();
      this.forget();
      return;
    }
    if (!m.frozen && now >= m.freezeAt) {
      await this.store.put('archive', this.toRows(this.standings.top(TOP_N)));
      m.frozen = true;
    }
    if (m.frozen && !m.dropped && now >= m.dropAt) {
      const keys = [...(await this.store.list({ prefix: 'c:' })).keys()];
      if (keys.length > 0) await this.store.delete(keys);
      for (const p of [...this.entries.keys()]) this.untrack(p);
      m.dropped = true;
    }
    await this.store.put('meta', m);
    await this.flush();
    await this.store.setAlarm(!m.frozen ? m.freezeAt : !m.dropped ? m.dropAt : m.deleteAt);
  }
}
