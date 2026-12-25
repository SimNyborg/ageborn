/**
 * L0 measurements for the leaderboard (item 41 design 8.1), all without a Cloudflare account:
 *
 *   parity  record runs in the first browser engine, check them in Node and in every engine; record in Node, check in
 *           every engine. `--engines chromium,webkit,firefox` (CI installs WebKit and Firefox; this machine has only
 *           Chromium). Exit code 1 on any mismatch.
 *   cpu     CPU per check in Node at tiers II, V and VIII (Recruit, Veteran, Warlord), `--runs N` per tier, plus the
 *           sliced fallback's request count at a given CPU slice.
 *   size    the size of a run's commands (JSON, gzip), from the cpu runs.
 *
 *   npm run l0 -- parity --runs 50 --engines chromium
 *   npm run l0 -- cpu --runs 100
 *
 * Results go to `test/results/l0-<what>.json` (git-ignored) and a summary to stdout.
 */
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';
import { engine } from '../../shared/engine';
import { boardRunSetup, verifyBoardRun } from '../../shared/boardRun';
import { checkRuns, recordRuns, tickedOf, type CheckLine, type RecordedRun } from './runs';
import type { DailyDifficulty } from '@/content';

const args = process.argv.slice(2);
const what = args[0] ?? 'parity';
function opt(name: string, dflt: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? (args[i + 1] as string) : dflt;
}
/** The server package (this file runs from `test/results/l0.mjs` once bundled: two levels up either way). */
const SERVER = new URL('../../', import.meta.url);
const RESULTS = new URL('test/results/', SERVER);
mkdirSync(RESULTS, { recursive: true });

/** Dates for recorded runs: a spread over two months, so modifiers, Generals and armies vary. */
function dates(n: number): string[] {
  const out: string[] = [];
  const start = Date.UTC(2026, 11, 1);
  for (let i = 0; i < n; i += 1) out.push(new Date(start + i * 86_400_000 * 3).toISOString().slice(0, 10));
  return out;
}

function stats(xs: number[]): { n: number; mean: number; p50: number; p95: number; max: number; min: number } {
  const s = [...xs].sort((a, b) => a - b);
  const at = (q: number): number => s[Math.min(s.length - 1, Math.floor(q * s.length))] ?? 0;
  const r = (x: number): number => Math.round(x * 10) / 10;
  return { n: s.length, mean: r(s.reduce((a, b) => a + b, 0) / Math.max(1, s.length)), p50: r(at(0.5)), p95: r(at(0.95)), max: r(s.at(-1) ?? 0), min: r(s[0] ?? 0) };
}

async function pageBundle(): Promise<string> {
  const r = await build({
    entryPoints: [new URL('test/l0/page.ts', SERVER).pathname],
    bundle: true,
    format: 'iife',
    target: 'es2022',
    write: false,
    tsconfig: new URL('tsconfig.json', SERVER).pathname,
    logLevel: 'warning',
  });
  return r.outputFiles[0]?.text ?? '';
}

type Engine = 'chromium' | 'webkit' | 'firefox';

async function launch(name: Engine): Promise<import('playwright-core').Browser> {
  const pw = await import('playwright-core');
  if (name === 'chromium') {
    // the pre-installed browser on the cloud machine; CI's `npx playwright install` puts its own on the default path
    const exe = process.env.CHROMIUM_PATH ?? (process.env.CI ? undefined : '/opt/pw-browsers/chromium');
    return pw.chromium.launch(exe ? { executablePath: exe } : {});
  }
  return pw[name].launch();
}

interface PageL0 {
  contentHash: string;
  simVersion: string;
  record(n: number, o: unknown): RecordedRun[];
  check(runs: RecordedRun[]): CheckLine[];
}

async function inPage<T>(browser: import('playwright-core').Browser, code: string, fn: (l0: PageL0, arg: unknown) => T, arg: unknown): Promise<{ value: T; ua: string; ms: number }> {
  const page = await browser.newPage();
  await page.addScriptTag({ content: code });
  const t0 = Date.now();
  const value = (await page.evaluate(
    ([src, a]) => {
      const f = new Function('l0', 'arg', `return (${src})(l0, arg)`) as (l0: unknown, a: unknown) => unknown;
      return f((globalThis as unknown as { L0: unknown }).L0, a);
    },
    [fn.toString(), arg] as const,
  )) as T;
  const ms = Date.now() - t0;
  const ua = await page.evaluate(() => navigator.userAgent);
  await page.close();
  return { value, ua, ms };
}

async function parity(): Promise<number> {
  const n = Number(opt('runs', '50'));
  const engines = opt('engines', 'chromium').split(',') as Engine[];
  const code = await pageBundle();
  const recordOpts = { dates: dates(20), retreatEvery: 10, emoteEvery: 600 };
  const report: Record<string, unknown> = { runs: n, engines, contentHash: engine.content.hash, simVersion: engine.simVersion };
  let bad = 0;
  const browsers = new Map<Engine, import('playwright-core').Browser>();
  for (const e of engines) browsers.set(e, await launch(e));
  // 1. record in the first engine
  const first = engines[0] as Engine;
  const rec = await inPage(browsers.get(first)!, code, (l0, a) => l0.record((a as { n: number }).n, (a as { o: unknown }).o), { n, o: recordOpts });
  const browserRuns = rec.value;
  report.recordedIn = { engine: first, ua: rec.ua, ms: rec.ms };
  // 2. record the same runs in Node: the recordings themselves must agree (the AI decided the same in both engines)
  const nodeRuns = recordRuns(engine, n, recordOpts);
  const sameRecord = nodeRuns.filter((r, i) => JSON.stringify(r) === JSON.stringify(browserRuns[i])).length;
  report.recordingsIdentical = `${sameRecord}/${n}`;
  if (sameRecord !== n) bad += n - sameRecord;
  // 3. check the browser's runs in Node and the Node runs in every engine
  const checks: Record<string, string> = {};
  const nodeCheck = checkRuns(engine, browserRuns);
  checks[`node checks ${first} runs`] = `${nodeCheck.filter((l) => l.ok).length}/${n}`;
  bad += nodeCheck.filter((l) => !l.ok).length;
  for (const e of engines) {
    const b = browsers.get(e)!;
    const r1 = await inPage(b, code, (l0, a) => l0.check(a as RecordedRun[]), browserRuns);
    const r2 = await inPage(b, code, (l0, a) => l0.check(a as RecordedRun[]), nodeRuns);
    checks[`${e} checks ${first} runs`] = `${r1.value.filter((l) => l.ok).length}/${n} (${r1.ms} ms)`;
    checks[`${e} checks node runs`] = `${r2.value.filter((l) => l.ok).length}/${n} (${r2.ms} ms)`;
    bad += r1.value.filter((l) => !l.ok).length + r2.value.filter((l) => !l.ok).length;
    report[`${e}.ua`] = r1.ua;
  }
  for (const b of browsers.values()) await b.close();
  report.checks = checks;
  const outcomes: Record<string, number> = {};
  for (const r of browserRuns) {
    const k = r.claim.outcome ? `${r.claim.outcome.winner === 0 ? 'player' : r.claim.outcome.winner === 1 ? 'AI' : 'draw'}:${r.claim.outcome.reason}` : 'none';
    outcomes[k] = (outcomes[k] ?? 0) + 1;
  }
  report.outcomes = outcomes;
  report.commandKinds = [...new Set(browserRuns.flatMap((r) => r.commands.map(([, c]) => c.t)))].sort();
  report.mismatches = bad;
  writeFileSync(new URL('l0-parity.json', RESULTS), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  return bad === 0 ? 0 : 1;
}

function cpu(): number {
  const n = Number(opt('runs', '100'));
  const sliceMs = Number(opt('slice-ms', '5'));
  const tiers: [DailyDifficulty, string][] = [['recruit', 'II'], ['veteran', 'V'], ['warlord', 'VIII']];
  const report: Record<string, unknown> = { runsPerTier: n, contentHash: engine.content.hash, simVersion: engine.simVersion, node: process.version, cpus: (globalThis as { navigator?: { hardwareConcurrency?: number } }).navigator?.hardwareConcurrency ?? null };
  const all: RecordedRun[] = [];
  const perTier: Record<string, unknown> = {};
  // warm the JIT on a few runs first (a deployed verifier object checks many runs per isolate)
  const warm = recordRuns(engine, 3, { dates: dates(3), difficulty: 'veteran' });
  checkRuns(engine, warm);
  for (const [d, label] of tiers) {
    const runs = recordRuns(engine, n, { dates: dates(30), difficulty: d, retreatEvery: 0, emoteEvery: 600, startNonce: 5000 });
    all.push(...runs);
    const cpuMs: number[] = [];
    const wallMs: number[] = [];
    const usPerTick: number[] = [];
    const setupMs: number[] = [];
    const ticks: number[] = [];
    let ok = 0;
    for (const r of runs) {
      const c0 = process.cpuUsage();
      const w0 = performance.now();
      const setup = boardRunSetup(engine, r.date, r.difficulty, r.nonce);
      const w1 = performance.now();
      const res = verifyBoardRun(engine, setup, tickedOf(r));
      const w2 = performance.now();
      const c = process.cpuUsage(c0);
      const cms = (c.user + c.system) / 1000;
      cpuMs.push(cms);
      wallMs.push(w2 - w0);
      setupMs.push(w1 - w0);
      ticks.push(res.ticks);
      usPerTick.push(((w2 - w1) * 1000) / Math.max(1, res.ticks));
      if (res.finalHash === r.claim.finalHash) ok += 1;
    }
    const wins = runs.filter((r) => r.claim.outcome?.winner === 0).length;
    const slices = cpuMs.map((ms) => Math.ceil(ms / sliceMs));
    perTier[`${label} (${d})`] = {
      cpuMs: stats(cpuMs),
      wallMs: stats(wallMs),
      setupMs: stats(setupMs),
      ticks: stats(ticks),
      usPerTick: stats(usPerTick),
      [`slicedRequestsAt${sliceMs}ms`]: stats(slices),
      verified: `${ok}/${n}`,
      pilotWins: `${wins}/${n}`,
    };
  }
  report.perTier = perTier;
  // sizes of a run's commands (what the client sends)
  const json = all.map((r) => JSON.stringify(r.commands));
  report.commands = {
    count: stats(all.map((r) => r.commands.length)),
    jsonBytes: stats(json.map((s) => s.length)),
    gzipBytes: stats(json.map((s) => gzipSync(s).length)),
    bodyBytes: stats(all.map((r) => JSON.stringify({ attempt: 'x'.repeat(26), token: 'x'.repeat(120), commands: r.commands, claim: { winner: 0, reason: 'baseDestroyed', tick: 12000, hash: 4294967295 } }).length)),
  };
  writeFileSync(new URL('l0-cpu.json', RESULTS), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  return Object.values(perTier).every((t) => (t as { verified: string }).verified === `${n}/${n}`) ? 0 : 1;
}

const code = what === 'parity' ? await parity() : what === 'cpu' ? cpu() : (console.error(`unknown: ${what}`), 2);
process.exit(code);
