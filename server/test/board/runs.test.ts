/** Runs through the routes: the one-run rule, verification, holds, views, status and the adversarial cases. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rowId, signToken } from '../../board/crypto';
import { implausible } from '../../board/commands';
import { DATE, endBody, finishAt, join, NOON, play, start } from './flow';
import { Client, KEY, newSecret, ORIGIN, World } from './world';
import { tickedOf } from '../l0/runs';

test('a whole run: start, play, end, listed with its server-side points, on the board and in "me"', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret, publicId } = await join(c, 1);
  const s = await start(c, secret);
  assert.equal(s.status, 200, JSON.stringify(s.body));
  assert.equal(typeof s.token, 'string');
  assert.ok(s.deadline > s.startedAt);
  assert.equal(implausible(tickedOf(play(s))), null, 'an autopilot run is plausible');
  const run = play(s);
  finishAt(w, s, run);
  const e = await c.post('/v1/run/end', endBody(s, run));
  assert.equal(e.status, 200, JSON.stringify(e.body));
  assert.equal(e.body.status, 'listed');
  assert.equal(e.body.place, 1);
  const result = e.body.result as { points: number; r: string };
  assert.equal(e.body.points, result.points);
  assert.equal(result.r, run.claim.outcome?.winner === 0 ? 'w' : run.claim.outcome?.winner === 1 ? 'l' : 'd');
  // the same end again answers the same, without a second check
  const again = await c.post('/v1/run/end', endBody(s, run));
  assert.deepEqual({ ...again.body, budget: null }, { ...e.body, budget: null });
  const st = await c.post('/v1/run/status', {
    attempt: s.attempt,
    token: s.token,
  });
  assert.equal(st.body.status, 'listed');
  // the board
  const rid = await rowId(publicId, `${DATE}:veteran`);
  const v = await c.get(`/v1/day/${DATE}/veteran?near=${rid}`);
  assert.equal(v.status, 200);
  const view = v.body.view as {
    top: { rid: string; pts: number; place: number }[];
    around: unknown[] | null;
  };
  assert.equal(view.top.length, 1);
  assert.deepEqual([view.top[0]?.rid, view.top[0]?.pts, view.top[0]?.place], [rid, result.points, 1]);
  assert.ok(Array.isArray(view.around) && view.around.length === 1);
  assert.equal(JSON.stringify(v.body).includes(publicId), false, 'no public id on a public board');
  assert.equal(v.headers.get('access-control-allow-origin'), ORIGIN);
  // the replay is kept while in the top 100
  assert.ok(await w.obj(`day:${DATE}:veteran`).store.get(`r:${publicId}`));
  // me
  const me = await c.post('/v1/me', { secret });
  const m = me.body.me as {
    runs: { status: string }[];
    rows: { board: string; row: unknown }[];
  };
  assert.deepEqual(
    m.runs.map((r) => r.status),
    ['listed'],
  );
  assert.deepEqual(
    m.rows.map((r) => r.board),
    [`${DATE}:veteran`, '2027-01'],
  );
  // the next start of that slot is practice
  const next = await start(c, secret);
  assert.deepEqual([next.status, next.body.error], [409, 'practice']);
  // another difficulty is its own slot
  assert.equal((await start(c, secret, 'warlord')).status, 200);
});

test('the one-run rule: two starts, the first end counts, the other is practice; a third start is refused', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret } = await join(c, 2);
  const s1 = await start(c, secret, 'recruit');
  const s2 = await start(c, secret, 'recruit');
  assert.equal(s2.status, 200);
  const s3 = await start(c, secret, 'recruit');
  assert.deepEqual([s3.status, s3.body.error], [409, 'noStartsLeft']);
  const r2 = play(s2, 'recruit');
  finishAt(w, s2, r2);
  assert.equal((await c.post('/v1/run/end', endBody(s2, r2))).body.status, 'listed');
  const r1 = play(s1, 'recruit');
  w.now = Math.max(w.now, s1.startedAt + r1.claim.ticks * 40);
  const e1 = await c.post('/v1/run/end', endBody(s1, r1));
  assert.equal(e1.body.status, 'practice');
  assert.equal(e1.body.points, undefined);
});

test('the server re-simulates: a claimed win with a loss run lists the loss; an edited command list is held', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret } = await join(c, 3);
  const s = await start(c, secret, 'warlord');
  const run = play(s, 'warlord', 3, { retreatAt: 2400 });
  assert.equal(run.claim.outcome?.reason, 'retreat');
  finishAt(w, s, run);
  const e = await c.post(
    '/v1/run/end',
    endBody(s, run, {
      outcome: {
        winner: 0,
        reason: 'baseDestroyed',
        tick: 2400,
        baseHpBp: [10000, 0],
      },
    }),
  );
  assert.equal(e.body.status, 'listed');
  assert.equal((e.body.result as { r: string }).r, 'l');
  assert.equal(e.body.points, 0);

  const { secret: s2 } = await join(c, 4, 'comet', 'hare');
  const t = await start(c, s2, 'warlord');
  const run2 = play(t, 'warlord', 7);
  finishAt(w, t, run2);
  // drop the player's last real command: the server's run differs from the claimed hash
  const cmds = run2.commands.filter(([, cmd]) => cmd.t !== 'emote');
  const edited = cmds.slice(0, cmds.length - 1);
  const h = await c.post('/v1/run/end', endBody(t, run2, { commands: edited }));
  assert.equal(h.body.status, 'held');
  assert.equal(h.body.points, undefined, 'a held run shows no points');
  assert.equal(h.body.hold, undefined, 'and no reason');
  const v = await c.get(`/v1/day/${DATE}/warlord`);
  assert.equal((v.body.view as { top: unknown[] }).top.length, 1, 'the held run is not on the board');
});

test('commands for the opponent are ignored; a hash claimed for the clean list still matches', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret } = await join(c, 5);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  const sneaky = [...run.commands];
  sneaky.splice(1, 0, [sneaky[0]?.[0] ?? 1, { t: 'retreat', side: 1 }] as never);
  const e = await c.post('/v1/run/end', endBody(s, run, { commands: sneaky }));
  assert.equal(e.body.status, 'listed');
});

test('real time: too early is held, too late for the deadline is refused, late but in time is practice', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const a = await join(c, 6);
  const s = await start(c, a.secret);
  const run = play(s);
  w.now = s.startedAt + 1000;
  assert.equal((await c.post('/v1/run/end', endBody(s, run))).body.status, 'held');

  const b = await join(c, 7, 'flint', 'hare');
  const t = await start(c, b.secret);
  const run2 = play(t);
  w.now = t.deadline + 1;
  const late = await c.post('/v1/run/end', endBody(t, run2));
  assert.deepEqual([late.status, late.body.error], [409, 'late']);

  const d = await join(c, 8, 'flint', 'mole');
  const u = await start(c, d.secret);
  const run3 = play(u);
  w.now = u.startedAt + run3.claim.ticks * 50 + 600_001;
  assert.ok(w.now <= u.deadline, 'the run ended before the bell');
  assert.equal((await c.post('/v1/run/end', endBody(u, run3))).body.status, 'practice');
});

test('implausible input is held, never refused', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret } = await join(c, 9);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  const spam = [...run.commands, ...Array.from({ length: 12 }, () => [run.claim.ticks - 1, { t: 'emote', side: 0, emote: 'gg' }])].sort(
    (x, y) => (x[0] as number) - (y[0] as number),
  );
  const e = await c.post('/v1/run/end', endBody(s, run, { commands: spam }));
  assert.equal(e.status, 200);
  assert.equal(e.body.status, 'held');
});

test('tokens: forged, from another key, for another attempt, or missing are refused', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret } = await join(c, 10);
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  const [body, sig] = s.token.split('.') as [string, string];
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
  const forged = `${Buffer.from(JSON.stringify({ ...claims, f: 'recruit' })).toString('base64url')}.${sig}`;
  for (const token of [forged, await signToken('not-the-key-0123456789abcdef0123456789', claims), undefined, 'x.y']) {
    const r = await c.post('/v1/run/end', { ...endBody(s, run), token });
    assert.deepEqual([r.status, r.body.error], [403, 'badToken']);
  }
  const other = await start(c, secret);
  const r = await c.post('/v1/run/end', {
    ...endBody(s, run),
    attempt: other.attempt,
  });
  assert.deepEqual([r.status, r.body.error], [403, 'badToken']);
  // a correctly signed token for an attempt the server never made
  const ghost = await signToken(KEY, { ...claims, a: 'f'.repeat(32) });
  const g = await c.post('/v1/run/end', {
    ...endBody(s, run),
    attempt: 'f'.repeat(32),
    token: ghost,
  });
  assert.deepEqual([g.status, g.body.error], [404, 'unknownAttempt']);
});

test('requests: origin, content type, size, malformed bodies, unknown routes, dates and versions', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  const { secret } = await join(c, 11);
  const bad = async (r: Promise<{ status: number; body: Record<string, unknown> }>, status: number, error: string) => {
    const x = await r;
    assert.deepEqual([x.status, x.body.error], [status, error]);
  };
  await bad(c.post('/v1/me', { secret }, { origin: 'https://evil.example' }), 403, 'badOrigin');
  await bad(c.post('/v1/me', { secret }, { origin: null }), 403, 'badOrigin');
  await bad(c.post('/v1/me', { secret }, { type: 'application/json' }), 400, 'badRequest');
  await bad(c.post('/v1/me', null, { raw: '{"secret":' }), 400, 'badRequest');
  await bad(c.post('/v1/me', null, { raw: '[1]' }), 400, 'badRequest');
  await bad(
    c.post('/v1/me', null, {
      raw: JSON.stringify({ secret, pad: 'x'.repeat(70_000) }),
    }),
    413,
    'tooLarge',
  );
  await bad(c.post('/v1/me', { secret: 'short' }), 400, 'badRequest');
  await bad(c.post('/v1/nope', { secret }), 404, 'notFound');
  await bad(c.get('/v2/status'), 404, 'notFound');
  await bad(c.get(`/v1/day/${DATE}/hard`), 404, 'notFound');
  await bad(c.get('/v1/day/2027-01-20/veteran'), 404, 'notFound');
  await bad(c.get(`/v1/day/${DATE}/veteran?near=xyz`), 400, 'badRequest');
  await bad(c.get('/v1/season/2026-06'), 404, 'notFound');
  await bad(
    c.post('/v1/run/start', {
      secret,
      date: '2027-01-13',
      difficulty: 'veteran',
      version: 'x',
    }),
    426,
    'oldVersion',
  );
  const ch = (await c.get('/v1/status')).body.versions as {
    id: string;
  }[];
  await bad(
    c.post('/v1/run/start', {
      secret,
      date: '2027-01-13',
      difficulty: 'veteran',
      version: ch[0]?.id,
    }),
    409,
    'closedDate',
  );
  await bad(
    c.post('/v1/run/start', {
      secret,
      date: DATE,
      difficulty: 'easy',
      version: ch[0]?.id,
    }),
    400,
    'badRequest',
  );
  await bad(c.post('/v1/join', { secret: newSecret(999), a: 'flint', b: 'dragon' }), 400, 'badWords');
  await bad(c.post('/v1/join', { secret: newSecret(999), a: 'FLINT', b: 'bison' }), 400, 'badWords');
  // a GET from anywhere is fine (public boards); no CORS header for another origin
  const g = await c.get('/v1/status', { origin: null });
  assert.equal(g.status, 200);
  assert.equal(g.headers.get('access-control-allow-origin'), null);
  assert.equal((await c.get('/v1/status', { origin: 'https://evil.example' })).status, 403);
  // runs are off without the secret key (fail closed)
  const off = new Client(w.app({ attemptKey: null }));
  await bad(
    off.post('/v1/run/start', {
      secret,
      date: DATE,
      difficulty: 'veteran',
      version: ch[0]?.id,
    }),
    503,
    'off',
  );
  // the preflight is answered but never needed
  const o = await w.app().fetch(
    new Request('https://board.example/v1/join', {
      method: 'OPTIONS',
      headers: { Origin: ORIGIN },
    }),
  );
  assert.equal(o.status, 204);
  assert.equal(o.headers.get('access-control-allow-origin'), ORIGIN);
});

test('the IP limit answers rateLimited past its rate', async () => {
  const w = new World(NOON);
  const c = new Client(w.app({ ipPerMinute: 5 }), '198.51.100.99');
  const codes: number[] = [];
  for (let i = 0; i < 7; i += 1) codes.push((await c.get('/v1/status')).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429, 429]);
  w.now += 60_000;
  assert.equal((await c.get('/v1/status')).status, 200);
});

test('a chunked body over the cap with no Content-Length is refused before it is read in full', async () => {
  const w = new World(NOON);
  const app = w.app();
  const total = 200;
  let pulled = 0;
  const chunk = new TextEncoder().encode('x'.repeat(1024));
  const body = new ReadableStream<Uint8Array>({
    pull(ctl) {
      pulled += 1;
      if (pulled > total) ctl.close();
      else ctl.enqueue(chunk);
    },
  });
  const req = new Request('https://board.example/v1/me', {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' },
    body,
    duplex: 'half',
  } as RequestInit & { duplex: 'half' });
  assert.equal(req.headers.get('content-length'), null);
  const r = await app.fetch(req);
  assert.equal(r.status, 413);
  assert.equal(((await r.json()) as { error: string }).error, 'tooLarge');
  assert.ok(pulled <= 66, `read ${pulled} of ${total} KB`);
  // a body that is not UTF-8 is a bad request
  const bad = await app.fetch(new Request('https://board.example/v1/me', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' }, body: new Uint8Array([0xff, 0xfe, 0x7b]) }));
  assert.equal(bad.status, 400);
});
