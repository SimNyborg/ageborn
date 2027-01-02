/** The pure modules: dates, points, commands, call signs, standings, tokens and the guard's arithmetic. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_LIMITS, guardState, usedBp, zeroUsage } from '../../board/budget';
import { freeNumbers, NUMBERS, pairAllowed } from '../../board/callSigns';
import { implausible, readCommands, sanitizeCommand } from '../../board/commands';
import { rowId, sha256Hex, signToken, validSecret, verifyToken } from '../../board/crypto';
import { dateStartUtc, isOpen, openDates, previousSeason, readableDate, seasonFreezeAt, validSeason } from '../../board/dates';
import { dayResult } from '../../board/points';
import { Standings } from '../../board/ranking';
import { KEY, newSecret } from './world';

const H = 3_600_000;
const D = 24 * H;

test('dates: real date keys only, and the open window from 14:00 UTC the day before to 16:00 UTC the day after', () => {
  assert.equal(dateStartUtc('2027-02-29'), null);
  assert.equal(dateStartUtc('2027-13-01'), null);
  assert.equal(dateStartUtc('27-01-01'), null);
  const t = dateStartUtc('2027-01-10') as number;
  assert.equal(isOpen('2027-01-10', t - 10 * H - 1), false);
  assert.equal(isOpen('2027-01-10', t - 10 * H), true);
  assert.equal(isOpen('2027-01-10', t + D + 16 * H - 1), true);
  assert.equal(isOpen('2027-01-10', t + D + 16 * H), false);
  assert.deepEqual(openDates(t + 12 * H), ['2027-01-09', '2027-01-10']);
  assert.deepEqual(openDates(t + 15 * H), ['2027-01-09', '2027-01-10', '2027-01-11']);
  assert.equal(readableDate('2027-01-10', t + D + 16 * H + D, 2), true);
  assert.equal(readableDate('2027-01-10', t + D + 16 * H + 2 * D, 2), false);
  assert.equal(readableDate('2027-01-12', t, 2), false);
});

test('seasons: keys, the previous month and the freeze two days after the last date closes', () => {
  assert.equal(validSeason('2027-01'), true);
  assert.equal(validSeason('2027-00'), false);
  assert.equal(validSeason('2027-1'), false);
  assert.equal(previousSeason('2027-01'), '2026-12');
  assert.equal(previousSeason('2027-10'), '2027-09');
  // Jan 31 closes Feb 1 16:00 UTC; the freeze is two days later
  assert.equal(seasonFreezeAt('2027-01'), Date.UTC(2027, 1, 3, 16));
  assert.equal(seasonFreezeAt('2027-12'), Date.UTC(2028, 0, 3, 16));
});

test('points: wins by difficulty, speed and base left; losses by the enemy base destroyed', () => {
  const bell = 6000;
  const win = dayResult({ winner: 0, reason: 'baseDestroyed', tick: 3000, baseHpBp: [7549, 0] }, 'veteran', bell);
  assert.deepEqual(win, {
    points: 200 + 50 + 75,
    r: 'w',
    why: 'baseDestroyed',
    tick: 3000,
    base: 75,
    foe: 0,
  });
  assert.equal(dayResult({ winner: 0, reason: 'finalBell', tick: 6000, baseHpBp: [10000, 2000] }, 'warlord', bell).points, 300 + 0 + 100);
  assert.equal(dayResult({ winner: 0, reason: 'baseDestroyed', tick: 1, baseHpBp: [10000, 0] }, 'recruit', bell).points, 100 + 100 + 100);
  const loss = dayResult({ winner: 1, reason: 'baseDestroyed', tick: 4000, baseHpBp: [0, 4000] }, 'warlord', bell);
  assert.deepEqual([loss.points, loss.r], [30, 'l']);
  assert.equal(dayResult({ winner: 1, reason: 'retreat', tick: 100, baseHpBp: [9000, 10000] }, 'warlord', bell).points, 0);
  assert.equal(dayResult({ winner: null, reason: 'bothDestroyed', tick: 100, baseHpBp: [0, 0] }, 'warlord', bell).points, 50);
});

test('commands: a strict whitelist, side forced to 0, the opponent ignored, ticks in order', () => {
  assert.deepEqual(sanitizeCommand({ t: 'train', side: 1, slot: 2, extra: 1 }), { t: 'train', side: 0, slot: 2 });
  assert.equal(sanitizeCommand({ t: 'nope', side: 0 }), null);
  // a Daily runs without MatchConfig.lead, so the board refuses every lead command (item 28)
  for (const c of [{ t: 'lead', side: 0, id: 3 }, { t: 'leadMove', side: 0, dir: 1 }, { t: 'leadStrike', side: 0 }, { t: 'leadEnd', side: 0 }]) {
    assert.equal(sanitizeCommand(c), null);
  }
  // item 12's turret rank is accepted with its fields (the sim decides whether the content allows it)
  assert.deepEqual(sanitizeCommand({ t: 'turretRank', side: 1, mount: 2, branch: 1 }), { t: 'turretRank', side: 0, mount: 2, branch: 1 });
  assert.deepEqual(sanitizeCommand({ t: 'turretRank', side: 0, mount: 0 }), { t: 'turretRank', side: 0, mount: 0 });
  assert.equal(sanitizeCommand({ t: 'turretRank', side: 0, mount: 4 }), null);
  assert.equal(sanitizeCommand({ t: 'turretRank', side: 0, mount: 1, branch: 2 }), null);
  assert.equal(sanitizeCommand(null), null);
  assert.equal(sanitizeCommand('train'), null);
  const ok = readCommands(
    [
      [1, { t: 'retreat', side: 0 }],
      [5, { t: 'train', side: 1, unitId: 'a' }],
      [5, { t: 'emote', side: 0, emote: 'gg' }],
    ],
    100,
  );
  assert.equal(ok.ok, true);
  assert.equal(ok.ok && ok.commands.length, 2);
  assert.deepEqual(readCommands({}, 100), { ok: false, error: 'badCommands' });
  assert.deepEqual(readCommands([[0, { t: 'retreat', side: 0 }]], 100), {
    ok: false,
    error: 'badCommands',
  });
  assert.deepEqual(readCommands([[101, { t: 'retreat', side: 0 }]], 100), {
    ok: false,
    error: 'badCommands',
  });
  assert.deepEqual(
    readCommands(
      [
        [5, { t: 'retreat', side: 0 }],
        [4, { t: 'retreat', side: 0 }],
      ],
      100,
    ),
    { ok: false, error: 'badCommands' },
  );
  assert.deepEqual(readCommands([[1.5, { t: 'retreat', side: 0 }]], 100), {
    ok: false,
    error: 'badCommands',
  });
  assert.deepEqual(readCommands([[1, { t: 'retreat', side: 0 }, 3]], 100), {
    ok: false,
    error: 'badCommands',
  });
  assert.deepEqual(
    readCommands(
      Array.from({ length: 2001 }, (_, i) => [i + 1, { t: 'retreat', side: 0 }]),
      9999,
    ),
    { ok: false, error: 'tooManyCommands' },
  );
});

test('plausibility: bursts, floods and machine-regular input are held; human-like input passes', () => {
  const at = (ticks: number[]) => ticks.map((tick) => ({ tick, cmd: { t: 'retreat', side: 0 } as never }));
  assert.equal(implausible(at(Array.from({ length: 11 }, (_, i) => 100 + i))), 'burst');
  assert.equal(implausible(at(Array.from({ length: 61 }, (_, i) => 100 + i * 3))), 'flood');
  assert.equal(implausible(at(Array.from({ length: 40 }, (_, i) => 100 + i * 37))), 'regular');
  let t = 50;
  const human = Array.from({ length: 60 }, (_, i) => (t += 15 + ((i * 7919) % 97)));
  assert.equal(implausible(at(human)), null);
  assert.equal(implausible([]), null);
});

test('call signs: word lists, blocked numbers never assigned, free numbers', () => {
  assert.equal(pairAllowed('flint', 'bison', new Set()), true);
  assert.equal(pairAllowed('flint', 'bison', new Set(['flint:bison'])), false);
  assert.equal(pairAllowed('bison', 'flint', new Set()), false);
  assert.equal(pairAllowed('constructor', 'bison', new Set()), false);
  for (const n of [14, 18, 28, 69, 83, 88]) assert.equal(NUMBERS.includes(n), false);
  assert.equal(NUMBERS.length, 84);
  assert.deepEqual(freeNumbers(NUMBERS.slice(1)), [10]);
});

test('standings: points first, then arrival; ties share a place; top and around', () => {
  const s = new Standings<{ p: string; pts: number; q: number }>();
  [
    ['a', 100, 0],
    ['b', 300, 1],
    ['c', 200, 2],
    ['d', 300, 3],
    ['e', 50, 4],
  ].forEach(([p, pts, q]) => s.upsert({ p: p as string, pts: pts as number, q: q as number }));
  assert.deepEqual(
    s.top(10).map((e) => e.p),
    ['b', 'd', 'c', 'a', 'e'],
  );
  assert.deepEqual(
    ['b', 'd', 'c', 'a', 'e'].map((p) => s.placeOf(p)),
    [1, 1, 3, 4, 5],
  );
  assert.equal(s.placeOfScore(300), 1);
  assert.equal(s.placeOfScore(250), 3);
  assert.equal(s.placeOfScore(0), 6);
  assert.deepEqual(
    s.around('c', 1).map((e) => e.p),
    ['d', 'c', 'a'],
  );
  s.upsert({ p: 'e', pts: 999, q: 4 });
  assert.equal(s.placeOf('e'), 1);
  s.remove('b');
  assert.deepEqual(
    s.top(10).map((e) => e.p),
    ['e', 'd', 'c', 'a'],
  );
});

test('secrets, row ids and tokens', async () => {
  assert.equal(validSecret(newSecret(1)), true);
  assert.equal(validSecret('short'), false);
  assert.equal(validSecret(newSecret(1).toLowerCase()), false);
  assert.equal((await sha256Hex('x')).length, 64);
  assert.match(await rowId('abc', '2027-01-10:veteran'), /^[0-9a-f]{16}$/);
  assert.notEqual(await rowId('abc', '2027-01-10:veteran'), await rowId('abc', '2027-01-10:warlord'));
  const claims = {
    a: 'att',
    p: 'pid',
    d: '2027-01-10',
    f: 'veteran',
    n: 7,
    s: 1,
    v: 'hash',
  };
  const token = await signToken(KEY, claims);
  assert.deepEqual(await verifyToken(KEY, token), claims);
  assert.equal(await verifyToken('another-key-0123456789abcdef0123456789', token), null);
  const [body, sig] = token.split('.') as [string, string];
  const forged = Buffer.from(JSON.stringify({ ...claims, f: 'recruit' })).toString('base64url');
  assert.equal(await verifyToken(KEY, `${forged}.${sig}`), null);
  assert.equal(await verifyToken(KEY, `${body}.${sig}.x`), null);
  assert.equal(await verifyToken(KEY, 42), null);
  assert.equal(await verifyToken(KEY, 'x'.repeat(601)), null);
});

test('the guard: joins stop at 60% of the share, runs at 85%, reads at 95%', () => {
  const l = DEFAULT_LIMITS;
  const share = (l.doRequests * l.shareBp) / 10_000;
  const at = (fraction: number) => guardState({ ...zeroUsage(), requests: Math.ceil(share * fraction) }, l, 'open', 0);
  assert.deepEqual([at(0.59).joins, at(0.59).runs, at(0.59).reads], [true, true, true]);
  assert.deepEqual([at(0.61).joins, at(0.61).runs, at(0.61).reads], [false, true, true]);
  assert.deepEqual([at(0.86).joins, at(0.86).runs, at(0.86).reads], [false, false, true]);
  assert.deepEqual([at(0.96).joins, at(0.96).runs, at(0.96).reads], [false, false, false]);
  assert.equal(usedBp({ ...zeroUsage(), rowsWritten: 40_000 }, l), 5_000);
  // duration: 13,000 GB-s at 128 MB is 104,000 s busy; the share 83,200 s
  assert.equal(usedBp({ ...zeroUsage(), busyMs: 52_000_000 }, l), 6_250);
  assert.equal(usedBp({ ...zeroUsage(), busyMs: 1 }, l), 0, 'a little busy time is not rounded up to a whole GB-s');
  const ro = guardState(zeroUsage(), l, 'readonly', 0);
  assert.deepEqual([ro.joins, ro.runs, ro.reads], [false, false, true]);
  const off = guardState(zeroUsage(), l, 'off', 0);
  assert.deepEqual([off.joins, off.runs, off.reads], [false, false, false]);
});
