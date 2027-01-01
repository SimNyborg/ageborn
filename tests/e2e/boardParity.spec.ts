/**
 * Leaderboard L0 criterion 1 (item 41 design 8.1): the board verifier reproduces 100% of 50 recorded runs' hashes in
 * this browser engine. Runs in every Playwright project (Chromium, WebKit and, where installed, Firefox), so CI's pull
 * request job, which installs all three, gives the WebKit and Firefox answers.
 *
 * The very code the board server runs is bundled once with Vite: `server/test/l0/page.ts`, which wraps the recorder
 * and the verifier (`server/shared/boardRun.ts` over `meta/board.ts` and `core/matchLoop`). The same bundle runs in
 * Node (the reference, standing in for workerd's V8) and in the browser under test. Three checks, as the L0 harness
 * (`server/test/l0/l0.ts parity`) makes them:
 *   1. the browser records the same 50 runs as Node, byte for byte (the AI decided the same in both engines);
 *   2. the browser's verifier accepts all 50 Node runs (same final hash, outcome and tick);
 *   3. Node's verifier accepts all 50 runs the browser recorded.
 * The runs: the autopilot plays Today's army on side 0 at tiers III, V, VII and IX, Recruit, Veteran and Warlord in
 * turn, 20 dates three days apart from 2026-12-01, an emote every 30 s, one run in ten ends in a Retreat.
 */
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { build, type Rolldown } from 'vite';
import type { CheckLine, RecordedRun, RecordOptions } from '../../server/test/l0/runs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const ENTRY = path.join(ROOT, 'server', 'test', 'l0', 'page.ts');
const RUNS = 50;

interface L0Api {
  contentHash: string;
  simVersion: string;
  record(n: number, o: RecordOptions): RecordedRun[];
  check(runs: RecordedRun[]): CheckLine[];
}

/** 20 dates three days apart from 2026-12-01 (the harness's spread: modifiers, Generals and armies vary). */
function dates(n: number): string[] {
  const out: string[] = [];
  const start = Date.UTC(2026, 11, 1);
  for (let i = 0; i < n; i += 1) out.push(new Date(start + i * 86_400_000 * 3).toISOString().slice(0, 10));
  return out;
}

const RECORD: RecordOptions = { dates: dates(20), retreatEvery: 10, emoteEvery: 600 };

/** Bundles the L0 page into one IIFE script that defines `globalThis.L0`. */
async function bundle(): Promise<string> {
  const out = await build({
    configFile: false,
    root: ROOT,
    logLevel: 'warn',
    resolve: { alias: { '@': path.join(ROOT, 'src') } },
    build: {
      write: false,
      minify: false,
      sourcemap: false,
      target: 'es2022',
      lib: { entry: ENTRY, formats: ['iife'], name: 'AgebornBoardL0', fileName: () => 'board-l0.js' },
    },
  });
  const outputs = (Array.isArray(out) ? out : [out]) as Rolldown.RolldownOutput[];
  const chunk = outputs.flatMap((o) => o.output).find((c) => c.type === 'chunk');
  if (!chunk || chunk.type !== 'chunk') throw new Error('board parity bundle: no chunk');
  return chunk.code;
}

/** Loads the bundle in this Node process (the reference engine). */
function loadInNode(code: string): L0Api {
  const load = new Function(`${code}\n;return globalThis.L0;`) as () => L0Api;
  return load();
}

/** One line per run that failed, for the failure message. */
function failures(lines: readonly CheckLine[]): string[] {
  return lines.filter((l) => !l.ok).map((l) => `run ${l.i}: hash ${l.hash} (claimed ${l.claimHash}), tick ${l.ticks}, ${JSON.stringify(l.outcome)}`);
}

let code = '';
let node: L0Api;
let nodeRuns: RecordedRun[] = [];

test.describe('leaderboard verifier parity (L0 criterion 1)', () => {
  // an engine mismatch that comes and goes must fail the run, not pass on CI's one retry
  test.describe.configure({ retries: 0 });
  test.beforeAll(async () => {
    test.setTimeout(600_000);
    code = await bundle();
    node = loadInNode(code);
    nodeRuns = node.record(RUNS, RECORD);
  });

  test(`${RUNS} recorded runs: the same recordings and 100% verified in this browser and in Node`, async ({ page, browserName }) => {
    // Node records 50 runs in about a minute; WebKit and Firefox on CI's machines take a few times longer.
    test.setTimeout(1_200_000);
    expect(nodeRuns).toHaveLength(RUNS);
    // the recorder covers the run's ends: base destroyed both ways and the Retreat
    expect(nodeRuns.filter((r) => r.claim.outcome?.reason === 'retreat').length, 'Retreats among the runs').toBeGreaterThan(0);
    expect(node.check(nodeRuns).filter((l) => !l.ok), 'Node verifies its own runs').toEqual([]);

    await page.setContent('<!doctype html><html><head><title>Ageborn board parity</title></head><body></body></html>');
    await page.addScriptTag({ content: code });
    const id = await page.evaluate(() => {
      const l0 = (globalThis as unknown as { L0?: { contentHash: string; simVersion: string } }).L0;
      return l0 ? { contentHash: l0.contentHash, simVersion: l0.simVersion } : null;
    });
    expect(id, `${browserName} loaded the verifier`).toEqual({ contentHash: node.contentHash, simVersion: node.simVersion });

    // 1. the browser records the same runs
    const browserRuns = await page.evaluate(
      ([n, o]) => (globalThis as unknown as { L0: L0Api }).L0.record(n, o),
      [RUNS, RECORD] as const,
    );
    expect(browserRuns).toHaveLength(RUNS);
    const differing = browserRuns.flatMap((r, i) => (JSON.stringify(r) === JSON.stringify(nodeRuns[i]) ? [] : [i]));
    expect(differing, `runs ${browserName} recorded differently from Node`).toEqual([]);

    // 2. the browser's verifier accepts every Node run
    const inBrowser = await page.evaluate((runs) => (globalThis as unknown as { L0: L0Api }).L0.check(runs), nodeRuns);
    expect(failures(inBrowser), `${browserName} checks the Node runs`).toEqual([]);
    expect(inBrowser.filter((l) => l.ok)).toHaveLength(RUNS);

    // 3. Node's verifier accepts every run the browser recorded
    const inNode = node.check(browserRuns);
    expect(failures(inNode), `Node checks the ${browserName} runs`).toEqual([]);
    expect(inNode.filter((l) => l.ok)).toHaveLength(RUNS);
  });
});
