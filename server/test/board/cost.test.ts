/**
 * What one player's day costs against the free limits (design 5.5), measured on the real routes and objects, so the
 * capacity told to the owner rests on numbers. Durable Object requests count every call into an object (the Worker's
 * and the objects' own); rows are storage rows read and written (one key = one row).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rowId } from '../../board/crypto';
import { DEFAULT_LIMITS } from '../../board/budget';
import { DATE, endBody, finishAt, join, NOON, play, start } from './flow';
import { Client, World } from './world';

test('cost of a counted run and of the views around it', async () => {
  const w = new World(NOON);
  const c = new Client(w.app());
  // a warm board: 300 players already listed
  for (let i = 0; i < 300; i += 1) await w.dir.day(DATE, 'veteran').submit({ publicId: `x${i}`, attempt: `a${i}`, sign: { a: 'flint', b: 'bison', n: 10 }, version: 'v', status: 'listed', result: { points: i, r: 'w', why: 'baseDestroyed', tick: 1, base: 1, foe: 0 }, commands: [] });
  await w.advance(61_000);
  w.resetCounts();

  const { secret, publicId } = await join(c, 1);
  const joined = { req: w.requests(), ...w.rows() };
  w.resetCounts();
  const s = await start(c, secret);
  const run = play(s);
  finishAt(w, s, run);
  const e = await c.post('/v1/run/end', endBody(s, run));
  assert.equal(e.body.status, 'listed');
  await w.advance(61_000); // the season feed
  const ran = { req: w.requests(), ...w.rows() };
  const views = async () => {
    await c.get(`/v1/day/${DATE}/veteran?near=${await rowId(publicId, `${DATE}:veteran`)}`);
    await c.get('/v1/season/2027-01');
    await c.get('/v1/status');
  };
  await views(); // the first season view of an isolate also asks for last season once
  w.resetCounts();
  await views();
  const viewed = { req: w.requests(), ...w.rows() };

  console.log(JSON.stringify({ joined, ran, viewed }));
  // the budget per counted run (the season feed is shared by every result of a minute; here it carries one)
  assert.ok(ran.req <= 10, `requests per run ${ran.req}`);
  assert.ok(ran.written <= 10, `rows written per run ${ran.written}`);
  assert.ok(viewed.req <= 3, `requests per three views ${viewed.req}`);
  // capacity at the board's share: the scarcest of requests and rows written
  const share = DEFAULT_LIMITS.shareBp / 10_000;
  const perPlayer = { req: joined.req / 30 + ran.req + 3 * viewed.req, written: joined.written / 30 + ran.written + viewed.written };
  const players = Math.floor(Math.min((DEFAULT_LIMITS.doRequests * share) / perPlayer.req, (DEFAULT_LIMITS.rowsWritten * share) / perPlayer.written));
  console.log(JSON.stringify({ perPlayer, playersPerDayAtShare: players }));
  assert.ok(players >= 3000);
});
