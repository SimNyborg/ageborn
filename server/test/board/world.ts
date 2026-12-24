/**
 * An in-process board for the Node tests: the same cores and routes as the Worker, over `MemoryStore`s, with a clock
 * the test moves, alarms it fires, and Durable Object RPC's structured clone on every call between objects.
 */
import { AccountsCore } from '../../board/accounts';
import type { AccountsApi, DayApi, Directory, SeasonApi, VerifierApi } from '../../board/api';
import { BoardApp, type AppConfig } from '../../board/app';
import { DEFAULT_LIMITS, type BoardMode, type Limits } from '../../board/budget';
import { DayBoardCore } from '../../board/dayBoard';
import type { Difficulty } from '../../board/points';
import { VERIFIERS } from '../../board/rules';
import { SeasonCore } from '../../board/season';
import { CountingStore, MemoryStore } from '../../board/store';
import { VerifierCore } from '../../board/verifier';
import { version, type VersionEngine } from '../../shared/engine';

export const ORIGIN = 'https://simnyborg.github.io';
export const KEY = 'test-attempt-key-0123456789abcdef0123456789';

interface Obj {
  core: { alarm(): Promise<void> };
  store: MemoryStore;
  counting: CountingStore;
}

function hashOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/** Calls cross a structured clone, both ways, like Durable Object RPC. */
function rpc<T extends object>(target: () => object, key?: string): T {
  return new Proxy({} as T, {
    get: (_t, m) =>
      typeof m !== 'string' || m === 'then'
        ? undefined
        : async (i: object = {}) => {
            const o = target() as Record<string, (x: unknown) => Promise<unknown>>;
            const f = o[m];
            if (typeof f !== 'function') throw new Error(`no method ${m}`);
            const arg = structuredClone(key === undefined ? i : { ...i, key });
            return structuredClone(await f.call(o, arg));
          },
  });
}

export class World {
  now: number;
  mode: BoardMode = 'open';
  limits: Limits = { ...DEFAULT_LIMITS };
  hidden = new Set<string>();
  versions: Map<string, VersionEngine> = new Map([[version.id, version]]);
  sliceTicks = 400;
  readonly objects = new Map<string, Obj>();
  readonly stores = new Map<string, MemoryStore>();
  /** Calls per object name (a test can see what a request touched). */
  readonly calls = new Map<string, number>();
  readonly dir: Directory;

  constructor(now: number) {
    this.now = now;
    const self = this;
    this.dir = {
      accounts: () => rpc<AccountsApi>(() => self.obj('accounts').core),
      day: (date: string, d: Difficulty) => rpc<DayApi>(() => self.obj(`day:${date}:${d}`).core, `${date}:${d}`),
      season: (key: string) => rpc<SeasonApi>(() => self.obj(`season:${key}`).core, key),
      verifier: (attempt: string) => rpc<VerifierApi>(() => self.obj(`verifier:${hashOf(attempt) % VERIFIERS}`).core),
    };
  }

  private storeOf(name: string): MemoryStore {
    let s = this.stores.get(name);
    if (!s) {
      s = new MemoryStore();
      this.stores.set(name, s);
    }
    return s;
  }

  obj(name: string): Obj {
    this.calls.set(name, (this.calls.get(name) ?? 0) + 1);
    let o = this.objects.get(name);
    if (o) return o;
    const store = this.storeOf(name);
    const cs = new CountingStore(store);
    const now = () => this.now;
    let core: Obj['core'];
    if (name === 'accounts') core = new AccountsCore(cs, { now, mode: this.mode, limits: this.limits }, this.dir);
    else if (name.startsWith('day:')) core = new DayBoardCore(cs, { now, mode: this.mode, hidden: this.hidden }, this.dir.accounts, this.dir.season);
    else if (name.startsWith('season:')) core = new SeasonCore(cs, { now, mode: this.mode, hidden: this.hidden }, this.dir.accounts, this.dir.season);
    else if (name.startsWith('verifier:'))
      core = new VerifierCore(
        cs,
        {
          now,
          perf: () => performance.now(),
          versions: this.versions,
          sliceTicks: this.sliceTicks,
        },
        this.dir.accounts,
        this.dir.day,
      );
    else throw new Error(`unknown object ${name}`);
    o = { core, store, counting: cs };
    this.objects.set(name, o);
    return o;
  }

  /** The core of an object (tests that look inside). */
  core<T>(name: string): T {
    return this.obj(name).core as unknown as T;
  }

  /** Rows read and written by every live object since its creation or the last `resetCounts`. */
  rows(): { read: number; written: number } {
    let read = 0;
    let written = 0;
    for (const o of this.objects.values()) {
      read += o.counting.counts.rowsRead;
      written += o.counting.counts.rowsWritten;
    }
    return { read, written };
  }

  resetCounts(): void {
    for (const o of this.objects.values()) {
      o.counting.counts.rowsRead = 0;
      o.counting.counts.rowsWritten = 0;
    }
    this.calls.clear();
  }

  /** Durable Object requests so far (calls between objects and from the Worker). */
  requests(): number {
    return [...this.calls.values()].reduce((a, b) => a + b, 0);
  }

  /** Forgets every object in memory, as an eviction or a deploy would; storage stays. */
  evictAll(): void {
    this.objects.clear();
  }

  /** Fires every alarm due at `now` (an alarm is cleared before it runs, as in Cloudflare). Returns how many ran. */
  async fireAlarms(max = 10_000): Promise<number> {
    let n = 0;
    for (;;) {
      const due = [...this.stores.entries()].filter(([, s]) => s.alarm !== null && s.alarm <= this.now);
      if (due.length === 0 || n >= max) return n;
      for (const [name, s] of due) {
        s.alarm = null;
        await this.obj(name).core.alarm();
        n += 1;
      }
    }
  }

  /** Moves the clock, firing every alarm on the way in order. */
  async advance(ms: number): Promise<void> {
    const end = this.now + ms;
    for (;;) {
      const next = Math.min(...[...this.stores.values()].map((s) => s.alarm ?? Number.POSITIVE_INFINITY));
      if (!(next <= end)) break;
      this.now = Math.max(this.now, next);
      await this.fireAlarms();
    }
    this.now = end;
  }

  app(config: Partial<AppConfig> = {}): BoardApp {
    return new BoardApp({
      dir: this.dir,
      config: {
        origins: [ORIGIN],
        attemptKey: KEY,
        verifyMode: 'whole',
        sampleOneIn: 20,
        ipPerMinute: 1_000_000,
        dev: false,
        ...config,
      },
      versions: this.versions,
      now: () => this.now,
      random: () => 0.5,
    });
  }
}

/** A client of the routes, as the game would call them. */
export class Client {
  constructor(
    readonly app: BoardApp,
    readonly ip = '203.0.113.7',
  ) {}

  async post(
    path: string,
    body: unknown,
    o: { origin?: string | null; type?: string; raw?: string } = {},
  ): Promise<{
    status: number;
    body: Record<string, unknown>;
    headers: Headers;
  }> {
    const headers: Record<string, string> = {
      'Content-Type': o.type ?? 'text/plain;charset=UTF-8',
      'CF-Connecting-IP': this.ip,
    };
    const origin = o.origin === undefined ? ORIGIN : o.origin;
    if (origin !== null) headers.Origin = origin;
    const res = await this.app.fetch(
      new Request(`https://board.example${path}`, {
        method: 'POST',
        headers,
        body: o.raw ?? JSON.stringify(body),
      }),
    );
    return {
      status: res.status,
      body: (await res.json()) as Record<string, unknown>,
      headers: res.headers,
    };
  }

  async get(
    path: string,
    o: { origin?: string | null } = {},
  ): Promise<{
    status: number;
    body: Record<string, unknown>;
    headers: Headers;
  }> {
    const headers: Record<string, string> = { 'CF-Connecting-IP': this.ip };
    const origin = o.origin === undefined ? ORIGIN : o.origin;
    if (origin !== null) headers.Origin = origin;
    const res = await this.app.fetch(new Request(`https://board.example${path}`, { method: 'GET', headers }));
    return {
      status: res.status,
      body: (await res.json()) as Record<string, unknown>,
      headers: res.headers,
    };
  }
}

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** A device secret as the client makes it (25 characters of the code alphabet). */
export function newSecret(seed: number): string {
  let s = '';
  let x = (seed * 2654435761) >>> 0 || 1;
  for (let i = 0; i < 25; i += 1) {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    s += ALPHA[x % ALPHA.length];
  }
  return s;
}
