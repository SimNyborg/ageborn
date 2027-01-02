/**
 * The Daily leaderboard's client service (queue item 41, design 5.7, 5.10, 6.1) against a fake board server: the
 * switch, the board code, joining, views with their offline copy, a run's start and its end through the outbox
 * (kept in the save across a reload, retried while the network is down, given up at the deadline), leaving and
 * moving a place to another device. Nothing goes out before a player joins.
 */
import { signal } from '@preact/signals';
import { describe, expect, it, vi } from 'vitest';
import type { ReplayDoc, SaveDoc } from '@/contracts';
import { content } from '@/content';
import { FixedClock } from '@/contracts/fakes/clock';
import { createMeta, META_FLAGS } from '@/meta';
import { BoardClient, START_TIMEOUT_MS, type FetchLike } from '../board/client';
import { boardUrl } from '../board/config';
import { CODE_ALPHABET, CODE_LENGTH, formatCode, newSecret, parseCode, rowId } from '../board/identity';
import { BOARD_CACHE_KEY, BoardService, localPlace, RETRY_MS } from '../board/service';

const DATE = '2027-03-14';

interface Call {
  method: string;
  path: string;
  body: Record<string, unknown> | null;
}

/** A board server in memory: answers by route, records every call, and can go offline. */
class FakeServer {
  calls: Call[] = [];
  offline = false;
  endAnswer: Record<string, unknown> = { ok: true, status: 'listed', points: 230, place: 4 };
  startAnswer: Record<string, unknown> | null = null;
  publicId = 'pub-1';
  leaveError: string | null = null;
  readonly fetch: FetchLike = async (url, init) => {
    const u = new URL(url);
    const body = init?.body ? (JSON.parse(init.body) as Record<string, unknown>) : null;
    this.calls.push({ method: init?.method ?? 'GET', path: u.pathname + u.search, body });
    if (init?.method === 'POST') expect(init.headers?.['Content-Type']).toMatch(/^text\/plain/);
    if (this.offline) throw new TypeError('Failed to fetch');
    const json = this.answer(u.pathname, body);
    return { status: json['ok'] ? 200 : 400, json: async () => json };
  };

  private answer(path: string, body: Record<string, unknown> | null): Record<string, unknown> {
    const sign = { a: body?.['a'] ?? 'oak', b: body?.['b'] ?? 'lantern', n: 7 };
    if (path === '/v1/join') return { ok: true, publicId: this.publicId, sign, joinedAt: 1000, existing: false };
    if (path === '/v1/sign') return { ok: true, sign };
    if (path === '/v1/leave') return this.leaveError ? { ok: false, error: this.leaveError } : { ok: true, deleted: true };
    if (path === '/v1/me')
      return body?.['secret'] === 'X'.repeat(CODE_LENGTH)
        ? { ok: false, error: 'notJoined' }
        : {
            ok: true,
            me: {
              publicId: this.publicId,
              sign: { a: 'oak', b: 'lantern', n: 7 },
              joinedAt: 1000,
              lastRunAt: 2000,
              runs: [{ date: DATE, difficulty: 'veteran', status: 'listed', points: 230 }],
              rows: [],
            },
          };
    if (path === '/v1/run/start')
      return this.startAnswer ?? { ok: true, attempt: 'att-1', token: 'tok-1', nonce: 5, seed: 99, startedAt: 0, deadline: 10_000_000, opponent: 'x', army: 'y', modifier: 'z' };
    if (path === '/v1/run/end' || path === '/v1/run/status') return this.endAnswer;
    if (path.startsWith('/v1/day/') || path.startsWith('/v1/season/'))
      return { ok: true, view: { board: 'b', top: [{ place: 1, rid: 'r1', a: 'oak', b: 'lantern', n: 3, pts: 300 }], around: null, scorePlace: 12 } };
    return { ok: false, error: 'notFound' };
  }

  paths(): string[] {
    return this.calls.map((c) => c.path.split('?')[0]!);
  }
}

function makeStore(): { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void; map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
}

function setup(o: { save?: SaveDoc; server?: FakeServer; store?: ReturnType<typeof makeStore>; now?: { t: number } } = {}) {
  const meta = createMeta(content);
  // leaderboard runs need the Field and Fort slots open (BOARD-SLOTS); the slots' own cases set their flags
  const fresh = meta.newSave(content, new FixedClock(), 42);
  const save = signal<SaveDoc | null>(o.save ?? { ...fresh, flags: { ...fresh.flags, [META_FLAGS.powerField]: true, [META_FLAGS.fortSlot]: true } });
  const server = o.server ?? new FakeServer();
  const timers: { fn: () => void; ms: number }[] = [];
  const now = o.now ?? { t: 5_000_000 };
  let byte = 0;
  const svc = new BoardService({
    client: new BoardClient({ base: 'http://127.0.0.1:5063', fetch: server.fetch }),
    content,
    version: 'v.1',
    save,
    commit: (next) => (save.value = next),
    dateKey: () => DATE,
    now: () => now.t,
    storage: o.store ?? null,
    random: (n) => Uint8Array.from({ length: n }, () => (byte = (byte * 31 + 17) & 0xff)),
    setTimer: (fn, ms) => timers.push({ fn, ms }),
    clearTimer: () => undefined,
  });
  return { svc, save, server, timers, now };
}

function replay(): ReplayDoc {
  return {
    commands: [
      { tick: 10, seq: 0, side: 0, type: 'spawn', unitId: 'a' },
      { tick: 12, seq: 1, side: 1, type: 'spawn', unitId: 'b' },
      { tick: 40, seq: 2, side: 0, type: 'retreat' },
    ],
    finalHash: 1234,
    result: { winner: 0, reason: 'base', tick: 9000, baseHpBp: [8000, 0] },
  } as unknown as ReplayDoc;
}

async function settle(): Promise<void> {
  // SubtleCrypto answers on a later task, not a microtask, and on a busy machine several tasks later: queue a digest
  // of our own behind the service's, then let their continuations run, a few rounds deep (a full run under load
  // once read the fake server before the service's row id was ready).
  for (let round = 0; round < 3; round += 1) {
    await globalThis.crypto.subtle.digest('SHA-256', new Uint8Array(1));
    for (let i = 0; i < 5; i += 1) await new Promise((r) => setTimeout(r, 0));
  }
}

async function joined(o: Parameters<typeof setup>[0] = {}) {
  const t = setup(o);
  t.svc.setAge(true);
  expect(await t.svc.join('oak', 'lantern')).toEqual({ ok: true });
  return t;
}

describe('the board switch (design 5.10)', () => {
  it('is off without an address and on with one', () => {
    expect(boardUrl({ env: undefined, dev: false })).toBeNull();
    expect(boardUrl({ env: '', dev: false })).toBeNull();
    expect(boardUrl({ env: 'https://board.example.dev/', dev: false })).toBe('https://board.example.dev');
  });
  it('a production build talks only to https, and ignores ?boardUrl', () => {
    expect(boardUrl({ env: 'http://board.example.dev', dev: false })).toBeNull();
    expect(boardUrl({ env: undefined, dev: false, search: '?boardUrl=http://127.0.0.1:5063' })).toBeNull();
  });
  it('a dev build takes ?boardUrl for a local server', () => {
    expect(boardUrl({ env: undefined, dev: true, search: '?boardUrl=http://127.0.0.1:5063' })).toBe('http://127.0.0.1:5063');
    expect(boardUrl({ env: undefined, dev: true, search: '?boardUrl=javascript:alert(1)' })).toBeNull();
  });
  it('a platform that blocks outside requests turns it off', () => {
    expect(boardUrl({ env: 'https://board.example.dev', dev: false, platform: { features: { reelReveal: true, externalLinks: false, board: false } } })).toBeNull();
  });
});

describe('the board code (design 5.2)', () => {
  it('is 25 characters of the unambiguous alphabet', () => {
    let i = 0;
    const s = newSecret((n) => Uint8Array.from({ length: n }, () => (i = (i * 73 + 11) & 0xff)));
    expect(s).toHaveLength(CODE_LENGTH);
    for (const c of s) expect(CODE_ALPHABET).toContain(c);
  });
  it('reads back whatever way it is typed', () => {
    const s = 'ABCDEFGHJKMNPQRSTUVWXYZ23';
    const shown = formatCode(s);
    expect(shown).not.toBe(s);
    expect(parseCode(shown)).toBe(s);
    expect(parseCode(shown.toLowerCase())).toBe(s);
    expect(parseCode(` ${shown.replace(/-/g, ' ')} `)).toBe(s);
    expect(parseCode('short')).toBeNull();
    expect(parseCode('I'.repeat(CODE_LENGTH))).toBeNull();
  });
  it('a row id is 16 hex of the public id and board', async () => {
    const a = await rowId('pub-1', `${DATE}:veteran`);
    expect(a).toMatch(/^[0-9a-f]{16}$/);
    expect(await rowId('pub-1', `${DATE}:recruit`)).not.toBe(a);
  });
});

describe('the board service', () => {
  it('sends nothing at start and nothing for a player who has not joined, except opened views', async () => {
    const { svc, server } = setup();
    expect(server.calls).toHaveLength(0);
    expect(svc.chance('veteran')).toEqual({ kind: 'practice', why: 'notJoined' });
    expect(await svc.startRun('veteran')).toEqual({ ok: false, reason: 'notJoined' });
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    expect(server.paths()).toEqual([`/v1/day/${DATE}/veteran`]);
    // no near, no secret in a read
    expect(server.calls[0]!.path).not.toContain('near=');
  });

  it('joining needs the age answer, and keeps the secret only on the device', async () => {
    const { svc, save, server } = setup();
    expect(await svc.join('oak', 'lantern')).toEqual({ ok: false, reason: 'age' });
    svc.setAge(false);
    expect(svc.state.value.ageOk).toBe(false);
    expect(svc.chance('veteran')).toEqual({ kind: 'practice', why: 'under13' });
    svc.setAge(true);
    expect(save.value!.flags['board.under13']).toBeUndefined();
    expect(await svc.join('oak', 'lantern')).toEqual({ ok: true });
    const b = save.value!.board!;
    expect(b.secret).toHaveLength(CODE_LENGTH);
    expect(b.publicId).toBe('pub-1');
    expect(server.calls.find((c) => c.path === '/v1/join')!.body).toEqual({ secret: b.secret, a: 'oak', b: 'lantern' });
    expect(svc.state.value.joined!.sign).toEqual({ a: 'oak', b: 'lantern', n: 7 });
    expect(svc.code()).toBe(formatCode(b.secret));
  });

  it('a view of a joined player asks for its own row by row id, never by secret', async () => {
    const { svc, save, server } = await joined();
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    const call = server.calls.at(-1)!;
    expect(call.path).toContain(`near=${await rowId('pub-1', `${DATE}:veteran`)}`);
    expect(call.path).not.toContain(save.value!.board!.secret);
    expect(svc.views.value[`day:${DATE}:veteran`]!.top[0]!.points).toBe(300);
  });

  it('keeps the last copy of a view and shows it offline with its age', async () => {
    const store = makeStore();
    const first = setup({ store });
    first.svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    expect(JSON.parse(store.map.get(BOARD_CACHE_KEY)!).views[`day:${DATE}:veteran`]).toBeDefined();
    const server = new FakeServer();
    server.offline = true;
    const again = setup({ store, server, now: { t: 5_000_000 + 120_000 } });
    const v = again.svc.views.value[`day:${DATE}:veteran`]!;
    expect(v.status).toBe('ready');
    expect(v.fetchedAt).toBe(5_000_000);
    again.svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    const after = again.svc.views.value[`day:${DATE}:veteran`]!;
    expect(after.status).toBe('ready');
    expect(after.error).toBe('offline');
    expect(after.top).toHaveLength(1);
  });

  it('a view that never loaded and cannot load is an error, and a broken cache is ignored', async () => {
    const store = makeStore();
    store.setItem(BOARD_CACHE_KEY, '{not json');
    const server = new FakeServer();
    server.offline = true;
    const { svc } = setup({ store, server });
    svc.load({ kind: 'season', month: '2027-03' });
    await settle();
    expect(svc.views.value['season:2027-03']!.status).toBe('error');
  });

  it('a failed start does not turn later Dailies into practice: the next Play asks again (BOARD-SLOTS-2)', async () => {
    const { svc, server } = await joined();
    server.offline = true;
    expect((await svc.startRun('veteran')).ok).toBe(false);
    server.offline = false;
    expect(svc.chance('veteran')).toEqual({ kind: 'counts', oneMore: false });
    expect((await svc.startRun('veteran')).ok).toBe(true);
  });

  it('a stale copy keeps its time and loads again (no "Updated 500,000 h ago" after joining)', async () => {
    const { svc, server, now } = await joined();
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    const id = `day:${DATE}:veteran`;
    const t = svc.views.value[id]!.fetchedAt;
    expect(t).toBe(now.t);
    (svc as unknown as { invalidateViews(): void }).invalidateViews();
    expect(svc.views.value[id]!.fetchedAt).toBe(t);
    expect(svc.views.value[id]!.stale).toBe(true);
    const calls = server.calls.length;
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    expect(server.calls.length).toBe(calls + 1);
    expect(svc.views.value[id]!.stale).toBeUndefined();
  });

  it('a practice Daily notes its points on the device for the "not listed" row', async () => {
    const store = makeStore();
    const { svc } = setup({ store });
    svc.noteLocal(DATE, 'veteran', { winner: 0, reason: 'base', tick: 9000, baseHpBp: [8000, 0] } as never);
    svc.noteLocal(DATE, 'veteran', { winner: 1, reason: 'base', tick: 9000, baseHpBp: [0, 8000] } as never);
    const local = JSON.parse(store.map.get(BOARD_CACHE_KEY)!).local[`${DATE}:veteran`];
    expect(local).toBeGreaterThan(200);
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    // placed against the Top 100 on the device: the fake's only row has 300 points
    expect(svc.views.value[`day:${DATE}:veteran`]!.notListed).toEqual({ points: local, place: 1 });
  });

  it('never sends the local points: the place is worked out on the device (design 5.8)', async () => {
    const store = makeStore();
    const { svc, server } = setup({ store });
    svc.noteLocal(DATE, 'veteran', { winner: 0, reason: 'base', tick: 9000, baseHpBp: [8000, 0] } as never);
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    expect(server.calls.map((c) => c.path).join(' ')).not.toContain('score=');
    const j = await joined();
    j.svc.noteLocal(DATE, 'veteran', { winner: 0, reason: 'base', tick: 9000, baseHpBp: [8000, 0] } as never);
    j.svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    expect(j.server.calls.map((c) => c.path).join(' ')).not.toContain('score=');
  });

  it('places a run on the device: ties share a place, and below a full Top 100 it is outside', () => {
    const rows = (pts: number[]) => pts.map((p) => ({ pts: p }));
    expect(localPlace([], 50)).toBe(1);
    expect(localPlace(rows([300, 200, 200, 100]), 200)).toBe(2);
    expect(localPlace(rows([300, 200, 200, 100]), 150)).toBe(4);
    expect(localPlace(rows([300, 200]), 10)).toBe(3);
    const full = rows(Array.from({ length: 100 }, (_, i) => 1000 - i));
    expect(localPlace(full, 901)).toBe(100);
    expect(localPlace(full, 900)).toBeNull();
  });

  it('a run: start, end through the outbox, listed with its place', async () => {
    const { svc, save, server, now } = await joined();
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    await settle();
    expect(svc.chance('veteran')).toEqual({ kind: 'counts', oneMore: false });
    const start = await svc.startRun('veteran');
    expect(start.ok).toBe(true);
    if (!start.ok) return;
    expect(server.calls.at(-1)!.body).toEqual({ secret: save.value!.board!.secret, date: DATE, difficulty: 'veteran', version: 'v.1' });
    expect(svc.chance('veteran')).toEqual({ kind: 'counts', oneMore: true });
    svc.endRun(start.ticket, replay());
    await settle();
    const end = server.calls.find((c) => c.path === '/v1/run/end')!;
    // only the player's own commands, as [tick, command] without seq or side kept elsewhere
    expect(end.body!['commands']).toEqual([
      [10, { side: 0, type: 'spawn', unitId: 'a' }],
      [40, { side: 0, type: 'retreat' }],
    ]);
    expect(end.body!['claim']).toEqual({ hash: 1234, outcome: { winner: 0, reason: 'base', tick: 9000, baseHpBp: [8000, 0] } });
    const b = save.value!.board!;
    expect(b.outbox).toHaveLength(0);
    expect(b.runs).toEqual([{ date: DATE, difficulty: 'veteran', attempt: 'att-1', status: 'listed', points: 230, place: 4 }]);
    expect(svc.chance('veteran').kind).toBe('done');
    // the board the run landed on is stale now, with its fetch time kept
    const v = svc.views.value[`day:${DATE}:veteran`]!;
    expect(v.stale).toBe(true);
    expect(v.fetchedAt).toBe(now.t);
  });

  it('a view made stale while its own load is in flight does not come back as fresh', async () => {
    const { svc } = await joined();
    svc.load({ kind: 'day', date: DATE, difficulty: 'veteran' });
    (svc as unknown as { invalidateViews(): void }).invalidateViews();
    await settle();
    expect(svc.views.value[`day:${DATE}:veteran`]!.stale).toBe(true);
  });

  it('a start gives up after 5 s and the Daily plays as practice', async () => {
    const { save } = await joined();
    const client = new BoardClient({ base: 'http://127.0.0.1:5063', fetch: (_u, init) => new Promise((_r, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))) });
    vi.useFakeTimers();
    try {
      const p = client.start(save.value!.board!.secret, DATE, 'veteran', 'v.1');
      await vi.advanceTimersByTimeAsync(START_TIMEOUT_MS - 1);
      let done = false;
      void p.then(() => (done = true));
      await vi.advanceTimersByTimeAsync(0);
      expect(done).toBe(false);
      await vi.advanceTimersByTimeAsync(2);
      const r = await p;
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toBe('timeout');
    } finally {
      vi.useRealTimers();
    }
    expect(START_TIMEOUT_MS).toBe(5_000);
  });

  it('an end that cannot be sent stays in the save, goes out after a reload, and is retried', async () => {
    const { svc, save, server } = await joined();
    const start = await svc.startRun('veteran');
    if (!start.ok) throw new Error('start');
    server.offline = true;
    svc.endRun(start.ticket, replay());
    await settle();
    expect(save.value!.board!.outbox).toHaveLength(1);
    expect(save.value!.board!.runs[0]!.status).toBe('sent');
    svc.dispose();
    // a reload: a new service over the same save sends the outbox at once
    server.offline = false;
    const again = setup({ save: save.value!, server });
    expect(again.timers.map((t) => t.ms)).toEqual([0]);
    again.timers.shift()!.fn();
    await settle();
    expect(again.save.value!.board!.outbox).toHaveLength(0);
    expect(again.save.value!.board!.runs[0]!.status).toBe('listed');
  });

  it('retries while offline and asks for the status while the server checks', async () => {
    const { svc, save, server, timers } = await joined();
    const start = await svc.startRun('veteran');
    if (!start.ok) throw new Error('start');
    server.offline = true;
    svc.endRun(start.ticket, replay());
    await settle();
    expect(timers.at(-1)!.ms).toBe(RETRY_MS);
    server.offline = false;
    server.endAnswer = { ok: true, status: 'checking' };
    timers.pop()!.fn();
    await settle();
    expect(save.value!.board!.runs[0]!.status).toBe('checking');
    server.endAnswer = { ok: true, status: 'held' };
    timers.pop()!.fn();
    await settle();
    expect(server.paths().at(-1)).toBe('/v1/run/status');
    expect(save.value!.board!.runs[0]!.status).toBe('held');
    expect(save.value!.board!.outbox).toHaveLength(0);
  });

  it('an end past its deadline counts as practice, and a refused one is held or practice', async () => {
    const now = { t: 5_000_000 };
    const { svc, save, server } = await joined({ now });
    const start = await svc.startRun('veteran');
    if (!start.ok) throw new Error('start');
    server.offline = true;
    svc.endRun(start.ticket, replay());
    await settle();
    now.t = start.ticket.deadline + 1;
    server.offline = false;
    await svc.flush();
    expect(save.value!.board!.runs[0]!.status).toBe('practice');
    expect(save.value!.board!.outbox).toHaveLength(0);

    server.startAnswer = { ok: true, attempt: 'att-2', token: 't', nonce: 1, seed: 1, startedAt: 0, deadline: 99_000_000, opponent: '', army: '', modifier: '' };
    const two = await svc.startRun('recruit');
    if (!two.ok) throw new Error('start');
    server.endAnswer = { ok: false, error: 'badCommands' };
    svc.endRun(two.ticket, replay());
    await settle();
    expect(save.value!.board!.runs.find((r) => r.attempt === 'att-2')!.status).toBe('held');
  });

  it('a start the server refuses is practice, and an old version asks for a reload', async () => {
    const { svc, server } = await joined();
    server.startAnswer = { ok: false, error: 'oldVersion' };
    expect(await svc.startRun('veteran')).toEqual({ ok: false, reason: 'oldVersion' });
    expect(svc.state.value.needsReload).toBe(true);
    expect(svc.chance('veteran')).toEqual({ kind: 'practice', why: 'update' });
  });

  it('a full board makes runs practice until it resets', async () => {
    const { svc, server, now } = await joined();
    server.startAnswer = { ok: false, error: 'full', budget: { mode: 'open', joins: true, runs: false, resetsAt: now.t + 1000 } };
    await svc.startRun('veteran');
    expect(svc.chance('veteran')).toEqual({ kind: 'practice', why: 'full' });
    now.t += 2000;
    expect(svc.chance('veteran').kind).toBe('counts');
  });

  it('renames, moves to another device with the code, and leaves', async () => {
    const { svc, save } = await joined();
    expect(await svc.rename('ember', 'lantern')).toEqual({ ok: true });
    expect(save.value!.board!.sign.a).toBe('ember');
    const code = svc.code()!;

    // another device: the code needs the "13 or older" answer first (design 5.8), then brings the place back
    const other = setup();
    expect(await other.svc.enterCode(code)).toEqual({ ok: false, reason: 'age' });
    other.svc.setAge(false);
    expect(await other.svc.enterCode(code)).toEqual({ ok: false, reason: 'age' });
    expect(other.server.calls).toHaveLength(0);
    expect(other.save.value!.board).toBeUndefined();
    other.svc.setAge(true);
    expect(await other.svc.enterCode('nope')).toEqual({ ok: false, reason: 'badCode' });
    expect(await other.svc.enterCode('X'.repeat(CODE_LENGTH))).toEqual({ ok: false, reason: 'badCode' });
    expect(await other.svc.enterCode(code.toLowerCase())).toEqual({ ok: true });
    expect(other.save.value!.board!.secret).toBe(save.value!.board!.secret);
    expect(other.save.value!.flags['board.age13']).toBe(true);
    expect(other.save.value!.board!.runs[0]).toMatchObject({ date: DATE, difficulty: 'veteran', status: 'listed', points: 230 });

    expect(await svc.leave()).toEqual({ ok: true });
    expect(save.value!.board).toBeUndefined();
    expect(svc.state.value.joined).toBeNull();
  });

  it('leaving offline keeps the place; a place the server already forgot is gone', async () => {
    const { svc, save, server } = await joined();
    server.offline = true;
    expect(await svc.leave()).toEqual({ ok: false, reason: 'offline' });
    expect(save.value!.board).toBeDefined();
    server.offline = false;
    server.leaveError = 'notJoined';
    expect(await svc.leave()).toEqual({ ok: true });
    expect(save.value!.board).toBeUndefined();
  });

  it('my data comes from the server, and roll picks words from the lists', async () => {
    const { svc } = await joined();
    const d = await svc.myData();
    expect(d.ok && d.data.runs).toHaveLength(1);
    const r = svc.roll();
    expect(typeof r.a).toBe('string');
    expect(r.a.length).toBeGreaterThan(1);
  });
});
