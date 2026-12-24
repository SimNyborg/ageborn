/**
 * The board end to end under `wrangler dev` (local workerd with real Durable Objects, SQLite storage and RPC):
 * join, start, a real run played here and checked there, the board, "me", the adversarial basics, Leave. Measures the
 * cold start (process start to the first answer, and the first request that wakes every object).
 *
 * The attempt key is random per run and passed with `--var` (never written anywhere). `DEV=1` lets `?now=` set the
 * clock of the end route so a run need not take real minutes.
 *
 * Usage: npm run e2e:board [-- --port 5064]
 */
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { engine, version } from '../../shared/engine';
import { recordRun } from '../l0/runs';
import { newSecret } from './world';

const SERVER = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const PORT = Number(args[args.indexOf('--port') + 1] || 5064) || 5064;
const HTTP = `http://127.0.0.1:${PORT}`;
const ORIGIN = 'https://simnyborg.github.io';
const DIFF = 'veteran';

const checks: { name: string; ok: boolean; detail?: string }[] = [];
function check(name: string, ok: boolean, detail?: unknown): void {
  checks.push({
    name,
    ok,
    ...(detail === undefined ? {} : { detail: JSON.stringify(detail).slice(0, 300) }),
  });
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || detail === undefined ? '' : ` ${JSON.stringify(detail).slice(0, 300)}`}`);
}

async function post(path: string, body: unknown, origin: string | null = ORIGIN): Promise<{ status: number; body: Record<string, unknown> }> {
  const headers: Record<string, string> = {
    'Content-Type': 'text/plain;charset=UTF-8',
  };
  if (origin) headers.Origin = origin;
  const r = await fetch(`${HTTP}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  return {
    status: r.status,
    body: (await r.json()) as Record<string, unknown>,
  };
}
async function get(path: string): Promise<{
  status: number;
  body: Record<string, unknown>;
  headers: Headers;
}> {
  const r = await fetch(`${HTTP}${path}`, { headers: { Origin: ORIGIN } });
  return {
    status: r.status,
    body: (await r.json()) as Record<string, unknown>,
    headers: r.headers,
  };
}

const key = randomBytes(48).toString('base64');
const t0 = performance.now();
const wrangler = spawn(
  'npx',
  [
    'wrangler',
    'dev',
    '-c',
    'board.wrangler.toml',
    '--port',
    String(PORT),
    '--ip',
    '127.0.0.1',
    '--inspector-port',
    String(PORT + 1),
    '--persist-to',
    `${SERVER}test/results/board-e2e-state-${process.pid}`,
    '--var',
    `ATTEMPT_KEY:${key}`,
    '--var',
    'DEV:1',
    '--var',
    'BOARD_MODE:open',
    '--var',
    'IP_PER_MINUTE:100000',
  ],
  {
    cwd: SERVER,
    detached: true,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  },
);
let wlog = '';
wrangler.stdout.on('data', (d) => (wlog += d));
wrangler.stderr.on('data', (d) => (wlog += d));
const stop = (): void => {
  try {
    process.kill(-(wrangler.pid as number), 'SIGTERM');
  } catch {
    /* gone */
  }
};
process.on('exit', stop);

async function waitUp(): Promise<number> {
  for (let i = 0; i < 240; i += 1) {
    try {
      const r = await fetch(`${HTTP}/v1/status`);
      if (r.status === 200) return performance.now();
    } catch {
      /* not yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`wrangler dev did not start:\n${wlog}`);
}

try {
  const up = await waitUp();
  const status = await get('/v1/status');
  const versionId = (status.body.versions as { id: string }[])[0]?.id as string;
  check('status: one version, runs on, budget open', status.status === 200 && versionId === version.id && status.body.runs === true, status.body);
  const date = (status.body.openDates as string[]).at(-1) as string;

  const secret = newSecret(Date.now() % 100_000);
  const tj = performance.now();
  const j = await post('/v1/join', { secret, a: 'flint', b: 'bison' });
  const joinMs = performance.now() - tj;
  check('join', j.status === 200 && typeof j.body.publicId === 'string', j.body);
  const j2 = await post('/v1/join', { secret, a: 'comet', b: 'hare' });
  check('join again is the same account', j2.body.publicId === j.body.publicId && j2.body.existing === true, j2.body);

  const s = await post('/v1/run/start', {
    secret,
    date,
    difficulty: DIFF,
    version: versionId,
  });
  check('start', s.status === 200 && typeof s.body.token === 'string', s.body);
  const run = recordRun(engine, date, DIFF, s.body.nonce as number, 5, {
    retreatAt: null,
    emoteEvery: 600,
  });
  const startedAt = s.body.startedAt as number;
  const endAt = startedAt + Math.round((run.claim.ticks * 50) / 1.5);
  const body = {
    attempt: s.body.attempt,
    token: s.body.token,
    commands: run.commands,
    claim: { hash: run.claim.finalHash, outcome: run.claim.outcome },
  };
  const bodyBytes = JSON.stringify(body).length;
  const te = performance.now();
  const e = await post(`/v1/run/end?now=${endAt}`, body);
  const endMs = performance.now() - te;
  check('end: listed at place 1 with the server-side points', e.status === 200 && e.body.status === 'listed' && e.body.place === 1, e.body);
  const again = await post(`/v1/run/end?now=${endAt}`, body);
  check('end again: same answer', again.body.status === 'listed' && again.body.points === e.body.points, again.body);
  const st = await post('/v1/run/status', {
    attempt: s.body.attempt,
    token: s.body.token,
  });
  check('status of the run', st.body.status === 'listed', st.body);

  const v = await get(`/v1/day/${date}/${DIFF}`);
  const top = (v.body.view as { top: { pts: number }[] }).top;
  check(
    'the day board shows the run, with CORS for the game',
    v.status === 200 && top.length === 1 && top[0]?.pts === e.body.points && v.headers.get('access-control-allow-origin') === ORIGIN,
    v.body,
  );
  check('no public id on the board', !JSON.stringify(v.body).includes(j.body.publicId as string));
  const me = await post('/v1/me', { secret });
  check('me lists the run and the row', me.status === 200 && JSON.stringify(me.body).includes('listed'), me.body);

  const practice = await post('/v1/run/start', {
    secret,
    date,
    difficulty: DIFF,
    version: versionId,
  });
  check('next start of the slot is practice', practice.status === 409 && practice.body.error === 'practice', practice.body);
  const forged = await post(`/v1/run/end?now=${endAt}`, {
    ...body,
    token: `${String(s.body.token).split('.')[0]}.AAAA`,
  });
  check('a forged token is refused', forged.status === 403 && forged.body.error === 'badToken', forged.body);
  const noOrigin = await post('/v1/me', { secret }, null);
  check('a POST without Origin is refused', noOrigin.status === 403, noOrigin.body);
  const evil = await post('/v1/me', { secret }, 'https://evil.example');
  check('a POST from another origin is refused', evil.status === 403, evil.body);

  // a second player whose list was edited: held, no points shown
  const s2secret = newSecret((Date.now() + 7) % 100_000);
  await post('/v1/join', { secret: s2secret, a: 'comet', b: 'hare' });
  const s2 = await post('/v1/run/start', {
    secret: s2secret,
    date,
    difficulty: DIFF,
    version: versionId,
  });
  const run2 = recordRun(engine, date, DIFF, s2.body.nonce as number, 7, {
    retreatAt: null,
    emoteEvery: 600,
  });
  const real = run2.commands.filter(([, c]) => c.t !== 'emote');
  const edited = {
    attempt: s2.body.attempt,
    token: s2.body.token,
    commands: real.slice(0, -1),
    claim: { hash: run2.claim.finalHash, outcome: run2.claim.outcome },
  };
  const h = await post(`/v1/run/end?now=${(s2.body.startedAt as number) + run2.claim.ticks * 40}`, edited);
  check('an edited list is held, without points or a reason', h.body.status === 'held' && h.body.points === undefined && h.body.hold === undefined, h.body);

  const season = await get(`/v1/season/${date.slice(0, 7)}`);
  check('the season board answers', season.status === 200, season.body);

  const l = await post('/v1/leave', { secret });
  check('leave', l.status === 200 && l.body.deleted === true && l.body.complete === true, l.body);
  const after = await get(`/v1/day/${date}/${DIFF}`);
  check('the row is gone after leave (the other run is held, so the board is empty)', (after.body.view as { top: unknown[] }).top.length === 0, after.body);
  const gone = await post('/v1/me', { secret });
  check('me after leave: not joined', gone.body.error === 'notJoined', gone.body);

  const out = {
    at: new Date().toISOString(),
    coldStartMs: {
      processToFirstAnswer: Math.round(up - t0),
      firstJoinWakingAccounts: Math.round(joinMs),
    },
    endMs: Math.round(endMs),
    endBodyBytes: bodyBytes,
    runTicks: run.claim.ticks,
    passed: checks.filter((c) => c.ok).length,
    failed: checks.filter((c) => !c.ok).length,
    checks,
  };
  mkdirSync(`${SERVER}test/results`, { recursive: true });
  writeFileSync(`${SERVER}test/results/board-e2e.json`, JSON.stringify(out, null, 2));
  console.log(JSON.stringify({ ...out, checks: undefined }, null, 2));
  stop();
  process.exit(out.failed === 0 ? 0 : 1);
} catch (err) {
  console.error(err);
  console.error(wlog.slice(-4000));
  stop();
  process.exit(1);
}
