/** The objects: accounts and call signs, day boards, seasons, Leave, retention, the guard, eviction, the fallback. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AccountsCore } from '../../board/accounts';
import type { DayEntry, SubmitInput } from '../../board/api';
import { NUMBERS } from '../../board/callSigns';
import { rowId, sha256Hex } from '../../board/crypto';
import type { DayResult } from '../../board/points';
import { DATE, endBody, finishAt, join, NOON, play, start } from './flow';
import { Client, newSecret, World } from './world';
import { busyMsFor } from '../../board/rules';
import { version, type VersionEngine } from '../../shared/engine';
import type { BoardCheck } from '../../shared/boardRun';

const DAY = 86_400_000;
const res = (points: number): DayResult => ({
  points,
  r: 'w',
  why: 'baseDestroyed',
  tick: 3000,
  base: 50,
  foe: 0,
});
const sub = (p: string, points: number, status: SubmitInput['status'] = 'listed'): SubmitInput => ({
  publicId: p,
  attempt: `att-${p}`,
  sign: { a: 'flint', b: 'bison', n: 10 },
  version: 'v',
  status,
  result: res(points),
  commands: [{ tick: 1, cmd: { t: 'retreat', side: 0 } }],
});

test('join is idempotent per secret; the server keeps only the hash; numbers are unique per pair and never blocked', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const secret = newSecret(1);
  const a = await c.post('/v1/join', { secret, a: 'flint', b: 'bison' });
  const b = await c.post('/v1/join', { secret, a: 'comet', b: 'hare' });
  assert.equal(a.body.publicId, b.body.publicId);
  assert.equal(b.body.existing, true);
  assert.deepEqual(b.body.sign, a.body.sign);
  const dump = JSON.stringify([...w.obj('accounts').store.data.entries()]);
  assert.equal(dump.includes(secret), false, 'the secret is never stored');
  assert.ok(dump.includes(await sha256Hex(secret)));
  // fill one pair: 84 numbers, then taken
  const ac = w.core<AccountsCore>('accounts');
  const seen = new Set<number>([(a.body.sign as { n: number }).n]);
  for (let i = 0; i < NUMBERS.length - 1; i += 1) {
    const r = await ac.join({
      hash: `h${i}`,
      a: 'flint',
      b: 'bison',
      ip: `10.0.${i}.1`,
    });
    assert.equal(r.ok, true);
    if (r.ok) seen.add(r.sign.n);
  }
  assert.equal(seen.size, NUMBERS.length);
  for (const n of [14, 18, 28, 69, 83, 88]) assert.equal(seen.has(n), false);
  const full = await ac.join({
    hash: 'hx',
    a: 'flint',
    b: 'bison',
    ip: '10.9.9.9',
  });
  assert.deepEqual([full.ok, !full.ok && full.error], [false, 'taken']);
});

test('joins per IP and per day are limited', async () => {
  const w = new World(NOON);
  const ac = w.core<AccountsCore>('accounts');
  const codes: string[] = [];
  for (let i = 0; i < 22; i += 1) {
    const r = await ac.join({
      hash: `ip${i}`,
      a: 'comet',
      b: i % 2 ? 'hare' : 'mole',
      ip: '192.0.2.1',
    });
    codes.push(r.ok ? 'ok' : r.error);
  }
  assert.deepEqual(codes.slice(19), ['ok', 'rateLimited', 'rateLimited']);
  w.now += DAY;
  assert.equal(
    (
      await ac.join({
        hash: 'next-day',
        a: 'comet',
        b: 'hare',
        ip: '192.0.2.1',
      })
    ).ok,
    true,
  );
});

test('a new call sign once a day, renamed on the boards', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret, publicId } = await join(c, 2);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  assert.equal((await c.post('/v1/run/end', endBody(s, run))).body.status, 'listed');
  // the first change on the day of joining is free; a second the same day is refused
  const r1 = await c.post('/v1/sign', { secret, a: 'comet', b: 'okapi' });
  assert.equal(r1.status, 200, JSON.stringify(r1.body));
  const r2 = await c.post('/v1/sign', { secret, a: 'orbit', b: 'okapi' });
  assert.deepEqual([r2.status, r2.body.error], [409, 'onceADay']);
  const top = (
    (await c.get(`/v1/day/${DATE}/veteran`)).body.view as {
      top: { a: string; b: string }[];
    }
  ).top;
  assert.deepEqual([top[0]?.a, top[0]?.b], ['comet', 'okapi']);
  w.now += DAY;
  assert.equal((await c.post('/v1/sign', { secret, a: 'orbit', b: 'okapi' })).status, 200);
  assert.equal(
    (
      await c.post('/v1/sign', {
        secret: newSecret(77),
        a: 'orbit',
        b: 'okapi',
      })
    ).body.error,
    'notJoined',
  );
  void publicId;
});

test('day board: ties share a place, arrival breaks display order, top 100, around you, a score place', async () => {
  const w = new World(NOON);
  const day = w.dir.day(DATE, 'warlord');
  for (let i = 0; i < 150; i += 1) await day.submit(sub(`p${i}`, 1000 - Math.floor(i / 3)));
  const v = await day.view({});
  assert.ok(v.ok);
  if (!v.ok) return;
  assert.equal(v.view.top.length, 100);
  assert.deepEqual(
    v.view.top.slice(0, 4).map((r) => r.place),
    [1, 1, 1, 4],
  );
  const rid = await rowId('p120', `${DATE}:warlord`);
  const near = await day.view({ near: rid, score: 975 });
  assert.ok(near.ok && near.view.around);
  if (!near.ok || !near.view.around) return;
  assert.equal(near.view.around.length, 11);
  assert.equal(near.view.around[5]?.rid, rid);
  assert.equal(near.view.around[5]?.place, 121);
  assert.equal(near.view.scorePlace, 76);
  // a held or unknown row id has no "around"
  assert.equal(
    (
      (await day.view({ near: 'ffffffffffffffff' })) as {
        view: { around: unknown };
      }
    ).view.around,
    null,
  );
  // replays: only the top 100 keep theirs, and whoever drops out loses it
  const store = w.obj(`day:${DATE}:warlord`).store;
  assert.ok(await store.get('r:p0'));
  assert.equal(await store.get('r:p120'), undefined);
  const r99 = (await day.view({})) as { view: { top: { rid: string }[] } };
  const last = r99.view.top[99]?.rid;
  assert.equal(last, await rowId('p99', `${DATE}:warlord`));
  assert.ok(await store.get('r:p99'));
  await day.submit(sub('new', 5000));
  assert.equal(await store.get('r:p99'), undefined, 'p99 was pushed out of the top 100');
  assert.ok(await store.get('r:new'));
  // held rows are kept but not ranked
  await day.submit(sub('held', 9999, 'held'));
  assert.equal(((await day.view({})) as { view: { top: { pts: number }[] } }).view.top[0]?.pts, 5000);
});

test('a board wakes from its chunks: few rows per wake, the same standings after an eviction', async () => {
  const w = new World(NOON);
  const day = w.dir.day(DATE, 'recruit');
  for (let i = 0; i < 600; i += 1) await day.submit(sub(`p${i}`, (i * 7919) % 400));
  const before = await day.view({});
  w.evictAll();
  const name = `day:${DATE}:recruit`;
  const store = w.obj(name).store;
  const chunks = [...store.data.keys()].filter((k) => k.startsWith('c:'));
  assert.equal(chunks.length, 3, '600 entries in 3 chunk rows');
  const after = await day.view({});
  assert.deepEqual(after, before);
});

test('season: best 10 days, best run per date across difficulties, fed a minute after a result', async () => {
  const w = new World(Date.UTC(2027, 0, 1, 12));
  const p = 'player';
  const dates = Array.from({ length: 12 }, (_, i) => `2027-01-${String(i + 1).padStart(2, '0')}`);
  for (const [i, d] of dates.entries()) {
    await w.dir.day(d, 'recruit').submit(sub(p, 100 + i));
    await w.dir.day(d, 'warlord').submit(sub(p, 200 + i));
  }
  await w.dir.day('2027-01-05', 'veteran').submit(sub(p, 50, 'held'));
  await w.advance(61_000);
  const row = await w.dir.season('2027-01').row({ publicId: p });
  assert.ok(row.ok && row.row);
  if (!row.ok || !row.row) return;
  assert.equal(Object.keys(row.row.days).length, 12);
  assert.equal(row.row.days['2027-01-03'], 202);
  // the best 10 of 200..211
  assert.equal(
    row.row.total,
    Array.from({ length: 10 }, (_, i) => 211 - i).reduce((a, b) => a + b, 0),
  );
  const v = await w.dir.season('2027-01').view({ near: await rowId(p, '2027-01') });
  assert.ok(v.ok && v.view.top.length === 1 && v.view.around?.length === 1 && v.view.top[0]?.days === 12);
});

test('season: freezes and archives its top 100, drops the rest a month later, keeps the top for a year; last season', async () => {
  const w = new World(Date.UTC(2027, 0, 20, 12));
  for (let i = 0; i < 120; i += 1) await w.dir.day('2027-01-20', 'veteran').submit(sub(`p${i}`, 300 + i));
  await w.advance(61_000);
  const season = w.dir.season('2027-01');
  assert.equal(((await season.view({})) as { view: { top: unknown[]; frozen: boolean } }).view.frozen, false);
  w.now = Date.UTC(2027, 1, 3, 16) - 1;
  await w.fireAlarms();
  assert.equal(((await season.view({})) as { view: { frozen: boolean } }).view.frozen, false);
  await w.advance(2);
  const frozen = (await season.view({})) as {
    view: { top: { pts: number }[]; frozen: boolean };
  };
  assert.equal(frozen.view.frozen, true);
  assert.equal(frozen.view.top.length, 100);
  assert.equal(frozen.view.top[0]?.pts, 419);
  // a frozen season takes no more points
  await season.feed({
    rows: [
      {
        p: 'late',
        a: 'flint',
        b: 'bison',
        n: 10,
        date: '2027-01-31',
        pts: 9999,
      },
    ],
    removed: [],
  });
  assert.equal(((await season.view({})) as { view: { top: { pts: number }[] } }).view.top[0]?.pts, 419);
  // February shows January as last season
  const feb = (await w.dir.season('2027-02').view({})) as {
    view: { last: { board: string; top: unknown[] } | null };
  };
  assert.equal(feb.view.last?.board, '2027-01');
  assert.equal(feb.view.last?.top.length, 100);
  // a month after the freeze the other rows go; the archive stays
  await w.advance(32 * DAY);
  const store = w.obj('season:2027-01').store;
  assert.equal([...store.data.keys()].filter((k) => k.startsWith('c:')).length, 0);
  assert.equal(((await season.view({})) as { view: { top: unknown[] } }).view.top.length, 100);
  // a year after the freeze the season is gone
  await w.advance(365 * DAY);
  assert.equal(store.data.size, 0, `left: ${[...store.data.keys()].join(',')}`);
});

test('day board: deleted 62 days after its date', async () => {
  const w = new World(NOON);
  await w.dir.day(DATE, 'veteran').submit(sub('x', 100));
  const store = w.obj(`day:${DATE}:veteran`).store;
  await w.advance(61 * DAY);
  assert.ok(store.data.size > 0);
  await w.advance(2 * DAY);
  assert.equal(store.data.size, 0);
});

test('Leave removes the account, its number, its day rows, its replays and its season rows (archive included)', async () => {
  const w = new World(Date.UTC(2027, 0, 31, 12));
  const c = new Client(w.app());
  const date = '2027-01-31';
  const { secret, publicId } = await join(c, 3);
  const s = await start(c, secret, 'veteran', date);
  const run = play(s, 'veteran', 5, { date });
  finishAt(w, s, run);
  assert.equal((await c.post('/v1/run/end', endBody(s, run))).body.status, 'listed');
  await w.advance(61_000);
  assert.ok(((await w.dir.season('2027-01').row({ publicId })) as { row: unknown }).row);
  // freeze January, so the row is in the archive too
  w.now = Date.UTC(2027, 1, 3, 17);
  await w.fireAlarms();
  const arch = (await w.dir.season('2027-01').archive()) as {
    top: { rid: string }[];
  };
  assert.equal(arch.top.length, 1);
  const l = await c.post('/v1/leave', { secret });
  assert.deepEqual([l.status, l.body.deleted, l.body.complete], [200, true, true]);
  const everything = [...w.stores.entries()].map(([k, st]) => `${k}=${JSON.stringify([...st.data.entries()])}`).join('\n');
  assert.equal(everything.includes(publicId), false, 'no trace of the public id anywhere');
  assert.equal(everything.includes(await rowId(publicId, `${date}:veteran`)), false);
  assert.equal(everything.includes(await rowId(publicId, '2027-01')), false);
  assert.equal((await c.post('/v1/me', { secret })).body.error, 'notJoined');
  // the number is free again, and leaving twice is fine
  assert.equal((await c.post('/v1/leave', { secret })).body.deleted, false);
});

test('Leave while a board is unreachable: the account goes now, the board row within minutes', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret, publicId } = await join(c, 4);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  await c.post('/v1/run/end', endBody(s, run));
  const day = w.core<{ remove: (i: unknown) => Promise<unknown> }>(`day:${DATE}:veteran`);
  const real = day.remove;
  day.remove = async () => {
    throw new Error('unreachable');
  };
  const l = await c.post('/v1/leave', { secret });
  assert.deepEqual([l.body.deleted, l.body.complete], [true, false]);
  day.remove = real;
  await w.advance(61_000);
  const left = JSON.stringify([...w.obj(`day:${DATE}:veteran`).store.data.entries()]);
  assert.equal(left.includes(publicId), false);
  assert.equal(await w.obj('accounts').store.get(`del:${publicId}`), undefined);
});

test('retention: accounts with no run go after 30 days, idle ones after 13 months', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const quiet = await join(c, 5);
  const active = await join(c, 6, 'comet', 'hare');
  const s = await start(c, active.secret);
  const run = play(s);
  finishAt(w, s, run);
  await c.post('/v1/run/end', endBody(s, run));
  await w.advance(31 * DAY);
  assert.equal((await c.post('/v1/me', { secret: quiet.secret })).body.error, 'notJoined');
  assert.equal((await c.post('/v1/me', { secret: active.secret })).status, 200);
  await w.advance(397 * DAY);
  assert.equal((await c.post('/v1/me', { secret: active.secret })).body.error, 'notJoined');
});

test('the guard closes joins, then runs, then reads, and opens again at 00:00 UTC; readonly and off modes', async () => {
  const w = new World(NOON);
  // a tiny request limit: 100 requests a day, the board's share 80
  w.limits = { ...w.limits, doRequests: 100 };
  const c = new Client(w.app());
  const ac = w.core<AccountsCore>('accounts');
  const { secret } = await join(c, 7);
  for (let i = 0; i < 50; i += 1) await ac.state();
  const j = await c.post('/v1/join', {
    secret: newSecret(8),
    a: 'comet',
    b: 'hare',
  });
  assert.deepEqual([j.status, j.body.error], [503, 'joinsFull']);
  const st = await start(c, secret);
  assert.equal(st.status, 200, 'runs still start at 60%');
  for (let i = 0; i < 20; i += 1) await ac.state();
  const st2 = await start(c, secret, 'warlord');
  assert.deepEqual([st2.status, st2.body.error], [503, 'full']);
  // an end is always accepted
  const run = play(st);
  finishAt(w, st, run);
  assert.equal((await c.post('/v1/run/end', endBody(st, run))).body.status, 'listed');
  for (let i = 0; i < 20; i += 1) await ac.state();
  // the boards learn the state from Accounts when they report; a fresh board asks on its next flush
  const reads = (await ac.state()).reads;
  assert.equal(reads, false);
  // a new UTC day opens everything again
  w.now = Date.UTC(2027, 0, 11, 0, 0, 1);
  assert.deepEqual(await ac.state().then((g) => [g.joins, g.runs, g.reads]), [true, true, true]);

  const ro = new World(NOON);
  ro.mode = 'readonly';
  const rc = new Client(ro.app());
  assert.equal((await rc.post('/v1/join', { secret: newSecret(9), a: 'comet', b: 'hare' })).body.error, 'off');
  assert.equal((await rc.get(`/v1/day/${DATE}/veteran`)).status, 200);
  const off = new World(NOON);
  off.mode = 'off';
  const oc = new Client(off.app());
  assert.equal((await oc.get(`/v1/day/${DATE}/veteran`)).body.error, 'full');
});

test('boards and verifiers report their usage to Accounts every 200 requests', async () => {
  const w = new World(NOON);
  const day = w.dir.day(DATE, 'veteran');
  for (let i = 0; i < 401; i += 1) await day.view({});
  const ac = w.core<{ reported: { requests: number; rowsRead: number } }>('accounts');
  assert.equal(ac.reported.requests, 400);
  assert.ok(ac.reported.rowsRead >= 2);
});

test('the sliced fallback: top candidates are checked before they show; the rest list unchecked and some are sampled', async () => {
  const w = new World(NOON);
  w.sliceTicks = 500;
  const c = new Client(w.app({ verifyMode: 'sliced', sampleOneIn: 1 }));
  const { secret, publicId } = await join(c, 10);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  const e = await c.post('/v1/run/end', endBody(s, run));
  assert.equal(e.body.status, 'checking');
  assert.equal((await c.post('/v1/run/status', { attempt: s.attempt, token: s.token })).body.status, 'checking');
  const slices = await w.fireAlarms();
  assert.ok(slices >= Math.ceil(run.claim.ticks / 500), `${slices} slices`);
  const st = await c.post('/v1/run/status', {
    attempt: s.attempt,
    token: s.token,
  });
  assert.equal(st.body.status, 'listed');
  assert.equal(st.body.place, 1);

  // fill the top 100 so the next run is below it: it lists unchecked, then the random check runs
  const day = w.dir.day(DATE, 'veteran');
  for (let i = 0; i < 100; i += 1) await day.submit(sub(`top${i}`, 5000));
  const b = await join(c, 11, 'comet', 'hare');
  const t = await start(c, b.secret);
  const run2 = play(t);
  finishAt(w, t, run2);
  // a cheat: claims a better outcome with a wrong hash
  const cheat = await c.post('/v1/run/end', endBody(t, run2, { hash: (run2.claim.finalHash + 1) >>> 0 }));
  assert.equal(cheat.body.status, 'unchecked');
  await w.fireAlarms();
  // the sampled check failed: the account is hidden, its row gone, its next start refused
  const v = (await day.view({
    near: await rowId(b.publicId, `${DATE}:veteran`),
  })) as { view: { around: unknown } };
  assert.equal(v.view.around, null);
  const again = await start(c, b.secret, 'warlord');
  assert.deepEqual([again.status, again.body.error], [409, 'practice']);
  void publicId;
});

test('a verifier evicted mid-check starts the run again and still delivers', async () => {
  const w = new World(NOON);
  w.sliceTicks = 300;
  const c = new Client(w.app({ verifyMode: 'sliced' }));
  const { secret } = await join(c, 12);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  assert.equal((await c.post('/v1/run/end', endBody(s, run))).body.status, 'checking');
  await w.fireAlarms(3);
  w.evictAll();
  await w.fireAlarms();
  assert.equal((await c.post('/v1/run/status', { attempt: s.attempt, token: s.token })).body.status, 'listed');
});

test('a held entry stays off the season', async () => {
  const w = new World(NOON);
  await w.dir.day(DATE, 'veteran').submit(sub('h', 400, 'held'));
  await w.advance(61_000);
  const r = (await w.dir.season('2027-01').row({ publicId: 'h' })) as {
    row: unknown;
  };
  assert.equal(r.row, null);
  const e = (await w.dir.day(DATE, 'veteran').row({ publicId: 'h' })) as {
    row: Omit<DayEntry, 'p'>;
  };
  assert.equal(e.row.st, 'held');
});

test('a removal, a row lookup or a rename never brings back a deleted board; accounts forget deleted boards', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret, publicId } = await join(c, 13);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  assert.equal((await c.post('/v1/run/end', endBody(s, run))).body.status, 'listed');
  const store = w.obj(`day:${DATE}:veteran`).store;
  // keep the account alive past the board's deletion with a run every few weeks
  for (let k = 0; k < 3; k += 1) {
    await w.advance(25 * DAY);
    const date = new Date(w.now).toISOString().slice(0, 10);
    const t = await start(c, secret, 'recruit', date);
    assert.equal(t.status, 200, JSON.stringify(t.body));
    const r = play(t, 'recruit', 5, { date });
    finishAt(w, t, r);
    await c.post('/v1/run/end', endBody(t, r));
  }
  assert.equal(store.data.size, 0, 'the day board was deleted at 62 days');
  assert.equal(store.alarm, null);
  await w.dir.day(DATE, 'veteran').row({ publicId });
  await w.dir.day(DATE, 'veteran').remove({ publicId });
  await w.dir.day(DATE, 'veteran').rename({ publicId, sign: { a: 'flint', b: 'bison', n: 10 } });
  assert.equal(store.data.size, 0, 'nothing brought it back');
  assert.equal(store.alarm, null);
  const me = (await c.post('/v1/me', { secret })).body.me as { rows: { board: string }[] };
  assert.equal(
    me.rows.some((r) => r.board === `${DATE}:veteran`),
    false,
    'me no longer lists the deleted board',
  );
  const before = w.calls.get(`day:${DATE}:veteran`) ?? 0;
  assert.equal((await c.post('/v1/leave', { secret })).body.complete, true);
  assert.equal(w.calls.get(`day:${DATE}:veteran`) ?? 0, before, 'Leave did not wake the deleted board');
});

test('the guard closes on estimated duration while the clock stands still (Workers freeze it)', async () => {
  const w = new World(NOON);
  // 1 GB-s a day: the board's 80% share is 6.4 s busy at 128 MB; joins stop at 3.84 s, runs at 5.44 s, reads at 6.08 s
  w.limits = { ...w.limits, gbSeconds: 1 };
  const real = w.versions.get(version.id) as VersionEngine;
  // a check that reports 50,000 ticks (2 s busy at 40 us a tick) without spending them
  const heavy: VersionEngine = {
    ...real,
    check: (setup) =>
      ({
        setup,
        tick: 50_000,
        done: true,
        run: () => true,
        result: () => ({ outcome: { winner: 1, reason: 'baseDestroyed', tick: 50_000, baseHpBp: [0, 10_000] }, finalHash: 1, ticks: 50_000, botCommands: 0, playerCommands: 0 }),
      }) as unknown as BoardCheck,
  };
  w.versions.set(version.id, heavy);
  const ac = w.core<AccountsCore>('accounts');
  const frozen = w.now;
  const req = { attempt: 'a', publicId: 'p', version: version.id, date: DATE, difficulty: 'veteran' as const, nonce: 1, commands: [] };
  const out = await w.dir.verifier('a').check(req);
  assert.ok(out.ok && out.out.ms === busyMsFor(50_000));
  assert.equal((await ac.state()).joins, true, 'one check is not reported yet');
  await w.dir.verifier('a').check(req);
  await w.dir.verifier('a').check(req);
  assert.equal(w.now, frozen, 'the clock never moved');
  const g = await ac.state();
  assert.deepEqual([g.joins, g.runs, g.reads], [false, false, true], `after 6 s of estimated checks`);
  // three more: the verifier reports again once 5 s are pending
  for (let i = 0; i < 3; i += 1) await w.dir.verifier('a').check(req);
  assert.equal((await ac.state()).reads, false);
});
