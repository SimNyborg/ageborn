/**
 * The Worker's routes (item 41 design 5.2, 5.6, 5.10), free of Cloudflare specifics so the Node tests drive the same
 * code as `wrangler dev`. The Worker only routes: it parses, checks the origin and the sizes, hashes the secret and
 * forwards to the objects; everything with state or real CPU runs in a Durable Object.
 *
 * Simple requests only (no preflight, which would double every request against the daily quota): reads are GETs,
 * writes are POSTs with `Content-Type: text/plain` and a JSON body, and no custom headers. The secret travels only in
 * POST bodies, never in a URL.
 */
import type { CheckOutput, Directory, EndResult, ErrorCode, StartOutput } from './api';
import type { GuardState } from './budget';
import { readCommands } from './commands';
import { sha256Hex, signToken, validSecret, verifyToken, type AttemptClaims } from './crypto';
import { isOpen, openDates, readableDate, seasonOf, validSeason, previousSeason } from './dates';
import { judge } from './judge';
import { dayResult, type Difficulty } from './points';
import { LATE_SLACK_MS, MAX_BODY_BYTES, READ_DAYS_BACK, TICK_MS, TOP_N } from './rules';
import type { VersionEngine } from '../shared/engine';

export interface AppConfig {
  /** Origins allowed to call the board (exactly `https://simnyborg.github.io` in production). */
  origins: readonly string[];
  /** The HMAC key of run tokens (a Worker secret); null = runs are off (fail closed). */
  attemptKey: string | null;
  /** `whole`: every run is checked as it ends (5.4 branch 1); `sliced`: branch 2. */
  verifyMode: 'whole' | 'sliced';
  /** Branch 2: one in this many runs below the top 100 is checked at random. */
  sampleOneIn: number;
  /** Requests a minute per IP in one isolate (approximate, 5.6). */
  ipPerMinute: number;
  /** Local development only: `?now=` may set the clock (tests of dates and windows). Never set when deployed. */
  dev: boolean;
}

export interface AppDeps {
  dir: Directory;
  config: AppConfig;
  versions: ReadonlyMap<string, VersionEngine>;
  now(): number;
  random(): number;
}

const DIFFS: readonly Difficulty[] = ['recruit', 'veteran', 'warlord'];
const isDiff = (v: unknown): v is Difficulty => typeof v === 'string' && (DIFFS as readonly string[]).includes(v);
const WORD = /^[a-z]{2,20}$/;

const STATUS: Partial<Record<ErrorCode, number>> = {
  badRequest: 400,
  badCommands: 400,
  tooManyCommands: 400,
  badWords: 400,
  badOrigin: 403,
  badToken: 403,
  notJoined: 404,
  notFound: 404,
  unknownAttempt: 404,
  tooLarge: 413,
  taken: 409,
  onceADay: 409,
  practice: 409,
  noStartsLeft: 409,
  closedDate: 409,
  late: 409,
  oldVersion: 426,
  rateLimited: 429,
  full: 503,
  joinsFull: 503,
  off: 503,
  serverError: 500,
};

/** The per-isolate IP limiter (approximate: each isolate counts on its own). */
const ipWindow = new Map<string, { minute: number; n: number }>();

export class BoardApp {
  private stateCache: { at: number; state: GuardState } | null = null;

  constructor(private readonly d: AppDeps) {}

  private cors(origin: string | null): Record<string, string> {
    return origin && this.d.config.origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };
  }

  private json(origin: string | null, body: object, status = 200, cacheS = 0): Response {
    return new Response(JSON.stringify(body), {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': cacheS > 0 ? `public, max-age=${cacheS}` : 'no-store',
        ...this.cors(origin),
      },
    });
  }

  private fail(origin: string | null, error: ErrorCode, budget?: GuardState, extra: object = {}): Response {
    return this.json(origin, { ok: false, error, ...(budget ? { budget } : {}), ...extra }, STATUS[error] ?? 400);
  }

  private limited(ip: string, now: number): boolean {
    const minute = Math.floor(now / 60_000);
    const w = ipWindow.get(ip);
    if (!w || w.minute !== minute) {
      if (ipWindow.size > 50_000) ipWindow.clear();
      ipWindow.set(ip, { minute, n: 1 });
      return false;
    }
    w.n += 1;
    return w.n > this.d.config.ipPerMinute;
  }

  private now(url: URL): number {
    if (this.d.config.dev) {
      const n = Number(url.searchParams.get('now'));
      if (Number.isFinite(n) && n > 0) return n;
    }
    return this.d.now();
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin');
    try {
      return await this.route(req, url, origin);
    } catch (e) {
      console.error('board: route failed', (e as Error)?.message);
      return this.fail(origin, 'serverError');
    }
  }

  private async route(req: Request, url: URL, origin: string | null): Promise<Response> {
    const now = this.now(url);
    const ip = req.headers.get('CF-Connecting-IP') ?? 'local';
    if (req.method === 'OPTIONS') {
      // never needed by the game (simple requests only); answered cheaply for other tools
      return new Response(null, {
        status: 204,
        headers: {
          ...this.cors(origin),
          'Access-Control-Allow-Methods': 'GET, POST',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
    if (origin !== null && !this.d.config.origins.includes(origin)) return this.fail(null, 'badOrigin');
    if (this.limited(ip, now)) return this.fail(origin, 'rateLimited');
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] !== 'v1') return this.fail(origin, 'notFound');
    if (req.method === 'GET') {
      if (parts[1] === 'status' && parts.length === 2) return this.status(origin, now);
      if (parts[1] === 'day' && parts.length === 4) return this.dayView(origin, url, parts[2] as string, parts[3] as string, now);
      if (parts[1] === 'season' && parts.length === 3) return this.seasonView(origin, url, parts[2] as string, now);
      return this.fail(origin, 'notFound');
    }
    if (req.method !== 'POST') return this.fail(origin, 'notFound');
    // writes come from the game only: a browser always sends its Origin with a POST
    if (origin === null) return this.fail(null, 'badOrigin');
    const ct = req.headers.get('Content-Type') ?? '';
    if (!ct.startsWith('text/plain')) return this.fail(origin, 'badRequest');
    const len = Number(req.headers.get('Content-Length') ?? '0');
    if (len > MAX_BODY_BYTES) return this.fail(origin, 'tooLarge');
    // a chunked body has no Content-Length: read it in pieces and stop at the cap, never the whole stream
    const text = await readCapped(req, MAX_BODY_BYTES);
    if (text === null) return this.fail(origin, 'tooLarge');
    if (text === false) return this.fail(origin, 'badRequest');
    let body: Record<string, unknown>;
    try {
      const v = JSON.parse(text) as unknown;
      if (!v || typeof v !== 'object' || Array.isArray(v)) return this.fail(origin, 'badRequest');
      body = v as Record<string, unknown>;
    } catch {
      return this.fail(origin, 'badRequest');
    }
    const route = parts.slice(1).join('/');
    switch (route) {
      case 'join':
        return this.join(origin, body, ip);
      case 'sign':
        return this.sign(origin, body);
      case 'leave':
        return this.withSecret(origin, body, async (hash) => this.answer(origin, await this.d.dir.accounts().leave({ hash })));
      case 'me':
        return this.withSecret(origin, body, async (hash) => this.answer(origin, await this.d.dir.accounts().me({ hash })));
      case 'run/start':
        return this.start(origin, body, now);
      case 'run/end':
        return this.end(origin, body, now);
      case 'run/status':
        return this.runStatus(origin, body);
      default:
        return this.fail(origin, 'notFound');
    }
  }

  private answer(origin: string | null, r: { ok: boolean; error?: ErrorCode; budget?: GuardState } & object): Response {
    if (!r.ok) return this.fail(origin, r.error ?? 'serverError', r.budget);
    return this.json(origin, r);
  }

  private async withSecret(origin: string | null, body: Record<string, unknown>, f: (hash: string) => Promise<Response>): Promise<Response> {
    if (!validSecret(body.secret)) return this.fail(origin, 'badRequest');
    return f(await sha256Hex(body.secret));
  }

  private async guard(): Promise<GuardState> {
    const now = this.d.now();
    if (this.stateCache && now - this.stateCache.at < 60_000) return this.stateCache.state;
    const state = await this.d.dir.accounts().state();
    this.stateCache = { at: now, state };
    return state;
  }

  private async status(origin: string | null, now: number): Promise<Response> {
    const versions = [...this.d.versions.values()].map((v) => ({
      id: v.id,
      contentHash: v.contentHash,
      simVersion: v.simVersion,
    }));
    return this.json(
      origin,
      {
        ok: true,
        service: 'ageborn-board',
        versions,
        openDates: openDates(now),
        verify: this.d.config.verifyMode,
        runs: this.d.config.attemptKey !== null,
        budget: await this.guard(),
      },
      200,
      60,
    );
  }

  private nearScore(url: URL): { near?: string; score?: number } | null {
    const near = url.searchParams.get('near');
    const score = url.searchParams.get('score');
    const out: { near?: string; score?: number } = {};
    if (near !== null) {
      if (!/^[0-9a-f]{16}$/.test(near)) return null;
      out.near = near;
    }
    if (score !== null) {
      const n = Number(score);
      if (!Number.isInteger(n) || n < 0 || n > 5_000) return null;
      out.score = n;
    }
    return out;
  }

  private async dayView(origin: string | null, url: URL, date: string, diff: string, now: number): Promise<Response> {
    if (!isDiff(diff) || !readableDate(date, now, READ_DAYS_BACK)) return this.fail(origin, 'notFound');
    const q = this.nearScore(url);
    if (!q) return this.fail(origin, 'badRequest');
    const r = await this.d.dir.day(date, diff).view(q);
    if (!r.ok) return this.fail(origin, r.error, r.budget);
    return this.json(origin, { ok: true, view: r.view, budget: r.budget }, 200, q.near ? 30 : 60);
  }

  private async seasonView(origin: string | null, url: URL, key: string, now: number): Promise<Response> {
    const open = openDates(now).map(seasonOf);
    const allowed = new Set([...open, ...open.map(previousSeason)]);
    if (!validSeason(key) || !allowed.has(key)) return this.fail(origin, 'notFound');
    const q = this.nearScore(url);
    if (!q) return this.fail(origin, 'badRequest');
    const r = await this.d.dir.season(key).view(q);
    if (!r.ok) return this.fail(origin, r.error, r.budget);
    return this.json(origin, { ok: true, view: r.view, budget: r.budget }, 200, q.near ? 30 : 60);
  }

  private async join(origin: string | null, body: Record<string, unknown>, ip: string): Promise<Response> {
    if (typeof body.a !== 'string' || typeof body.b !== 'string' || !WORD.test(body.a) || !WORD.test(body.b)) return this.fail(origin, 'badWords');
    const { a, b } = body;
    return this.withSecret(origin, body, async (hash) => this.answer(origin, await this.d.dir.accounts().join({ hash, a, b, ip })));
  }

  private async sign(origin: string | null, body: Record<string, unknown>): Promise<Response> {
    if (typeof body.a !== 'string' || typeof body.b !== 'string' || !WORD.test(body.a) || !WORD.test(body.b)) return this.fail(origin, 'badWords');
    const { a, b } = body;
    return this.withSecret(origin, body, async (hash) => this.answer(origin, await this.d.dir.accounts().sign({ hash, a, b })));
  }

  // ---------------------------------------------------------------------------------------------
  // Runs
  // ---------------------------------------------------------------------------------------------

  private async start(origin: string | null, body: Record<string, unknown>, now: number): Promise<Response> {
    const key = this.d.config.attemptKey;
    if (!key) return this.fail(origin, 'off');
    const { date, difficulty, version } = body;
    if (typeof date !== 'string' || !isDiff(difficulty) || typeof version !== 'string') return this.fail(origin, 'badRequest');
    const engine = this.d.versions.get(version);
    if (!engine)
      return this.fail(origin, 'oldVersion', undefined, {
        versions: [...this.d.versions.keys()],
      });
    if (!isOpen(date, now)) return this.fail(origin, 'closedDate');
    return this.withSecret(origin, body, async (hash) => {
      const r = await this.d.dir.accounts().start({ hash, date, difficulty, version });
      if (!r.ok) return this.fail(origin, r.error, r.budget);
      const s = r as StartOutput & { budget?: GuardState };
      const setup = engine.setup(date, difficulty, s.nonce);
      const claims: AttemptClaims = {
        a: s.attempt,
        p: s.publicId,
        d: date,
        f: difficulty,
        n: s.nonce,
        s: s.startedAt,
        v: version,
      };
      const token = await signToken(key, claims);
      return this.json(origin, {
        ok: true,
        attempt: s.attempt,
        token,
        nonce: s.nonce,
        seed: setup.config.seed,
        startedAt: s.startedAt,
        // the last moment an end is accepted for any length of match (the Final Bell at 1x plus the slack)
        deadline: s.startedAt + setup.bellTick * TICK_MS + LATE_SLACK_MS,
        opponent: setup.opponentGeneral,
        army: setup.armyGeneral,
        modifier: setup.draw.modifier,
        budget: s.budget,
      });
    });
  }

  private async claims(body: Record<string, unknown>): Promise<AttemptClaims | null> {
    const key = this.d.config.attemptKey;
    if (!key) return null;
    const c = await verifyToken(key, body.token);
    if (!c || c.a !== body.attempt) return null;
    return c;
  }

  private async end(origin: string | null, body: Record<string, unknown>, now: number): Promise<Response> {
    if (!this.d.config.attemptKey) return this.fail(origin, 'off');
    const c = await this.claims(body);
    if (!c || !isDiff(c.f)) return this.fail(origin, 'badToken');
    const engine = this.d.versions.get(c.v);
    if (!engine) return this.fail(origin, 'oldVersion');
    const setup = engine.setup(c.d, c.f, c.n);
    if (now > c.s + setup.bellTick * TICK_MS + LATE_SLACK_MS) return this.fail(origin, 'late');
    const claim = body.claim as { hash?: unknown; outcome?: unknown } | undefined;
    if (!claim || typeof claim !== 'object' || typeof claim.hash !== 'number' || !Number.isInteger(claim.hash)) return this.fail(origin, 'badRequest');
    const claimHash = claim.hash >>> 0;
    const cmds = readCommands(body.commands, setup.maxTicks);
    if (!cmds.ok) return this.fail(origin, cmds.error);
    const accounts = this.d.dir.accounts();
    const claimed = await accounts.claimEnd({ publicId: c.p, attempt: c.a });
    if (!claimed.ok) return this.fail(origin, claimed.error, claimed.budget);
    if (claimed.state === 'done')
      return this.json(origin, {
        ok: true,
        ...this.endBody(claimed.end),
        budget: claimed.budget,
      });
    if (claimed.state === 'practice')
      return this.json(origin, {
        ok: true,
        status: 'practice',
        budget: claimed.budget,
      });
    const sign = claimed.sign;
    const day = this.d.dir.day(c.d, c.f);
    const req = {
      attempt: c.a,
      publicId: c.p,
      version: c.v,
      date: c.d,
      difficulty: c.f,
      nonce: c.n,
      commands: cmds.commands,
    };
    if (this.d.config.verifyMode === 'sliced') return this.endSliced(origin, req, claim.outcome, claimHash, sign, c.s, now, setup.bellTick);
    const checked = await this.d.dir.verifier(c.a).check(req);
    if (!checked.ok) return this.fail(origin, checked.error);
    const end = judge({
      difficulty: c.f,
      out: checked.out,
      claimHash,
      commands: cmds.commands,
      startedAt: c.s,
      endedAt: now,
    });
    let place: number | null = null;
    if (end.result && end.status !== 'practice') {
      const r = await day.submit({
        publicId: c.p,
        attempt: c.a,
        sign,
        version: c.v,
        status: end.status === 'listed' ? 'listed' : 'held',
        ...(end.hold ? { hold: end.hold } : {}),
        result: end.result,
        commands: cmds.commands,
      });
      place = r.ok && end.status === 'listed' ? r.place : null;
    }
    const final: EndResult = { ...end, place };
    const rec = await accounts.recordEnd({
      publicId: c.p,
      attempt: c.a,
      end: final,
    });
    // the account left while its run was being checked: its new row must not outlive it
    if (!rec.ok && rec.error === 'unknownAttempt') await day.remove({ publicId: c.p });
    return this.json(origin, {
      ok: true,
      ...this.endBody(final),
      budget: rec.budget,
    });
  }

  private endBody(e: EndResult): object {
    // a held run says only that it could not be checked (the reason stays on the server)
    return {
      status: e.status,
      ...(e.result && e.status !== 'held' ? { points: e.result.points, result: e.result } : {}),
      place: e.status === 'listed' || e.status === 'unchecked' ? (e.place ?? null) : null,
    };
  }

  /** Branch 2 of 5.4: check only what could reach the top 100 before it shows, and one in N of the rest later. */
  private async endSliced(
    origin: string | null,
    req: {
      attempt: string;
      publicId: string;
      version: string;
      date: string;
      difficulty: Difficulty;
      nonce: number;
      commands: import('../shared/boardRun').TickedCommand[];
    },
    claimedOutcome: unknown,
    claimHash: number,
    sign: { a: string; b: string; n: number },
    startedAt: number,
    now: number,
    bellTick: number,
  ): Promise<Response> {
    const accounts = this.d.dir.accounts();
    const verifier = this.d.dir.verifier(req.attempt);
    const queued = { ...req, claimHash, sign, startedAt, endedAt: now };
    const o = readOutcome(claimedOutcome);
    if (!o) {
      await verifier.enqueue({ ...queued, sampled: false });
      return this.json(origin, { ok: true, status: 'checking' });
    }
    const claimed = dayResult(o, req.difficulty, bellTick);
    // a time window and plausibility check need no re-simulation: run them on the claim first
    const pre = judge({
      difficulty: req.difficulty,
      out: {
        outcome: o,
        finalHash: claimHash,
        ticks: o.tick,
        bellTick,
        ms: 0,
      } satisfies CheckOutput,
      claimHash,
      commands: req.commands,
      startedAt,
      endedAt: now,
    });
    const day = this.d.dir.day(req.date, req.difficulty);
    const would = await day.wouldPlace({ points: claimed.points });
    if (pre.status !== 'listed' || !would.ok || would.place <= TOP_N) {
      await verifier.enqueue({ ...queued, sampled: false });
      return this.json(origin, { ok: true, status: 'checking' });
    }
    const r = await day.submit({
      ...req,
      sign,
      status: 'unchecked',
      result: claimed,
    });
    const end: EndResult = {
      status: 'unchecked',
      result: claimed,
      place: r.ok ? r.place : null,
    };
    const rec = await accounts.recordEnd({
      publicId: req.publicId,
      attempt: req.attempt,
      end,
    });
    if (!rec.ok && rec.error === 'unknownAttempt') {
      await day.remove({ publicId: req.publicId });
      return this.json(origin, { ok: true, status: 'practice' });
    }
    if (this.d.random() * this.d.config.sampleOneIn < 1) await verifier.enqueue({ ...queued, sampled: true });
    return this.json(origin, {
      ok: true,
      ...this.endBody(end),
      budget: rec.budget,
    });
  }

  private async runStatus(origin: string | null, body: Record<string, unknown>): Promise<Response> {
    const c = await this.claims(body);
    if (!c) return this.fail(origin, 'badToken');
    const r = await this.d.dir.accounts().attemptState({ publicId: c.p, attempt: c.a });
    if (!r.ok) return this.fail(origin, r.error, r.budget);
    return this.json(origin, {
      ok: true,
      ...(r.end ? this.endBody(r.end) : { status: 'started' }),
      budget: r.budget,
    });
  }
}

/** A claimed outcome from the client (branch 2 only lists one unchecked below the top 100). */
function readOutcome(v: unknown): {
  winner: 0 | 1 | null;
  reason: 'baseDestroyed' | 'bothDestroyed' | 'finalBell' | 'retreat' | 'objective';
  tick: number;
  baseHpBp: [number, number];
} | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const reasons = ['baseDestroyed', 'bothDestroyed', 'finalBell', 'retreat', 'objective'];
  const bp = o.baseHpBp;
  const okBp = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 10_000;
  if (!(o.winner === 0 || o.winner === 1 || o.winner === null)) return null;
  if (typeof o.reason !== 'string' || !reasons.includes(o.reason)) return null;
  if (typeof o.tick !== 'number' || !Number.isInteger(o.tick) || o.tick < 1) return null;
  if (!Array.isArray(bp) || bp.length !== 2 || !okBp(bp[0]) || !okBp(bp[1])) return null;
  return {
    winner: o.winner,
    reason: o.reason as 'baseDestroyed',
    tick: o.tick,
    baseHpBp: [bp[0], bp[1]],
  };
}

/**
 * The body as text, read piece by piece: null as soon as more than `max` bytes have arrived (the rest is never read),
 * false for a body that is not UTF-8.
 */
export async function readCapped(req: Request, max: number): Promise<string | null | false> {
  if (!req.body) return '';
  const reader = req.body.getReader();
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    parts.push(value);
  }
  const all = new Uint8Array(n);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.byteLength;
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(all);
  } catch {
    return false;
  }
}
