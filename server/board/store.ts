/**
 * Storage (item 41 design 5.3). Every object keeps its data in its own SQLite-backed Durable Object storage (the only
 * Durable Objects on the Free plan) through the key-value API, which Cloudflare stores in the object's SQLite
 * database and bills as SQLite rows (one key = one row read or written). Long lists are kept in chunks of a few
 * hundred entries, so waking an object reads a few rows, not one per player.
 *
 * `Store` is the subset of `DurableObjectStorage` the objects use; `MemoryStore` implements it for the Node tests.
 * `CountingStore` wraps either and counts rows for the budget guard (5.5).
 */
export interface Store {
  get<T = unknown>(key: string): Promise<T | undefined>;
  get<T = unknown>(keys: string[]): Promise<Map<string, T>>;
  put<T>(key: string, value: T): Promise<void>;
  put<T>(entries: Record<string, T>): Promise<void>;
  delete(key: string): Promise<boolean>;
  delete(keys: string[]): Promise<number>;
  list<T = unknown>(o?: { prefix?: string; start?: string; limit?: number }): Promise<Map<string, T>>;
  deleteAll(): Promise<void>;
  getAlarm(): Promise<number | null>;
  setAlarm(at: number): Promise<void>;
  deleteAlarm(): Promise<void>;
}

/** Rows read and written today by one object (the budget's unit). */
export interface RowCounts {
  rowsRead: number;
  rowsWritten: number;
}

export class CountingStore implements Store {
  readonly counts: RowCounts = { rowsRead: 0, rowsWritten: 0 };
  constructor(private readonly inner: Store) {}

  get<T = unknown>(key: string): Promise<T | undefined>;
  get<T = unknown>(keys: string[]): Promise<Map<string, T>>;
  async get<T>(k: string | string[]): Promise<T | undefined | Map<string, T>> {
    if (Array.isArray(k)) {
      const m = await this.inner.get<T>(k);
      this.counts.rowsRead += Math.max(1, k.length);
      return m;
    }
    this.counts.rowsRead += 1;
    return this.inner.get<T>(k);
  }
  put<T>(key: string, value: T): Promise<void>;
  put<T>(entries: Record<string, T>): Promise<void>;
  async put<T>(k: string | Record<string, T>, v?: T): Promise<void> {
    if (typeof k === 'string') {
      this.counts.rowsWritten += 1;
      return this.inner.put(k, v as T);
    }
    this.counts.rowsWritten += Object.keys(k).length;
    return this.inner.put(k);
  }
  delete(key: string): Promise<boolean>;
  delete(keys: string[]): Promise<number>;
  async delete(k: string | string[]): Promise<boolean | number> {
    this.counts.rowsWritten += Array.isArray(k) ? k.length : 1;
    if (!Array.isArray(k)) return this.inner.delete(k);
    // Durable Object storage takes at most 128 keys per call
    let n = 0;
    for (let i = 0; i < k.length; i += 128) n += await this.inner.delete(k.slice(i, i + 128));
    return n;
  }
  async list<T = unknown>(o?: { prefix?: string; start?: string; limit?: number }): Promise<Map<string, T>> {
    const m = await this.inner.list<T>(o);
    this.counts.rowsRead += Math.max(1, m.size);
    return m;
  }
  async deleteAll(): Promise<void> {
    this.counts.rowsWritten += 1;
    return this.inner.deleteAll();
  }
  getAlarm(): Promise<number | null> {
    return this.inner.getAlarm();
  }
  setAlarm(at: number): Promise<void> {
    return this.inner.setAlarm(at);
  }
  deleteAlarm(): Promise<void> {
    return this.inner.deleteAlarm();
  }
}

/** An in-memory `Store` with structured-clone semantics, for tests. */
export class MemoryStore implements Store {
  readonly data = new Map<string, unknown>();
  alarm: number | null = null;

  get<T = unknown>(key: string): Promise<T | undefined>;
  get<T = unknown>(keys: string[]): Promise<Map<string, T>>;
  async get<T>(k: string | string[]): Promise<T | undefined | Map<string, T>> {
    if (Array.isArray(k)) {
      const m = new Map<string, T>();
      for (const key of k) if (this.data.has(key)) m.set(key, structuredClone(this.data.get(key)) as T);
      return m;
    }
    return this.data.has(k) ? (structuredClone(this.data.get(k)) as T) : undefined;
  }
  put<T>(key: string, value: T): Promise<void>;
  put<T>(entries: Record<string, T>): Promise<void>;
  async put<T>(k: string | Record<string, T>, v?: T): Promise<void> {
    if (typeof k === 'string') this.data.set(k, structuredClone(v));
    else for (const [key, val] of Object.entries(k)) this.data.set(key, structuredClone(val));
  }
  delete(key: string): Promise<boolean>;
  delete(keys: string[]): Promise<number>;
  async delete(k: string | string[]): Promise<boolean | number> {
    if (Array.isArray(k)) return k.filter((key) => this.data.delete(key)).length;
    return this.data.delete(k);
  }
  async list<T = unknown>(o: { prefix?: string; start?: string; limit?: number } = {}): Promise<Map<string, T>> {
    const keys = [...this.data.keys()].filter((k) => (!o.prefix || k.startsWith(o.prefix)) && (!o.start || k >= o.start)).sort();
    const m = new Map<string, T>();
    for (const k of keys.slice(0, o.limit ?? keys.length)) m.set(k, structuredClone(this.data.get(k)) as T);
    return m;
  }
  async deleteAll(): Promise<void> {
    this.data.clear();
    this.alarm = null;
  }
  async getAlarm(): Promise<number | null> {
    return this.alarm;
  }
  async setAlarm(at: number): Promise<void> {
    this.alarm = at;
  }
  async deleteAlarm(): Promise<void> {
    this.alarm = null;
  }
}
