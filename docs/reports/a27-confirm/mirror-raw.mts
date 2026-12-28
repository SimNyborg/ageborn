/**
 * A27-CONFIRM-A mirror driver. Plays exactly the Balanced-mirror jobs of
 * `sim-cli balance --mode smoke --mirror N --cards bonker --no-scenarios` (bonker is a baseline card, so no card
 * rows are added) with the worktree's own tool code (balanceDefaults, balanceJobs, runJobs, mirrorStats,
 * mirrorChecks), and writes the tool's mirror checks plus per-match raw records for paired bootstrap intervals.
 *
 * Usage: npx tsx mirror-raw.mts <worktree root> <mirror matches per format> <out.json> [workers]
 */
import { writeFileSync } from 'node:fs';

const [root, nArg, out, wArg] = process.argv.slice(2);
if (!root || !nArg || !out) throw new Error('usage: mirror-raw.mts <root> <N> <out.json> [workers]');
const N = Number(nArg);
const workers = Number(wArg ?? 4);

const bal = await import(`${root}/tools/balance.ts`);
const runner = await import(`${root}/tools/lib/runner.ts`);
const jobsLib = await import(`${root}/tools/lib/jobs.ts`);
const contentMod = await import(`${root}/src/content/index.ts`);
const content = contentMod.content;

const d = bal.balanceDefaults('smoke');
const o = { ...d, mirrorMatches: N, cards: ['bonker'], scenarios: false, deck: 5, workers };
const tests = bal.selectTests(content, o.cards, 5);
const jobs = bal.balanceJobs(content, o, tests);
if (jobs.some((j: { tag: string }) => !j.tag.startsWith('mirror.'))) throw new Error('unexpected non-mirror job');
const started = Date.now();
let last = 0;
const run = await runner.runJobs(jobs, {
  workers,
  onProgress: (done: number, total: number) => {
    if (done - last >= 200 || done === total) {
      last = done;
      console.error(`${done}/${total} ${Math.round((Date.now() - started) / 1000)}s`);
    }
  },
});
const crashes = run.results.filter((r: { error?: string }) => r.error !== undefined).length;
const played = jobsLib.playedResults(run.results);
const checks: unknown[] = [];
const mirrors: unknown[] = [];
const raw: Record<string, unknown[]> = {};
for (const f of o.mirrorFormats) {
  const rs = played.filter((r: { tag: string }) => r.tag === `mirror.${f}`);
  const s = bal.mirrorStats(f, rs.map((r: { summary: unknown }) => r.summary), content);
  mirrors.push(s);
  checks.push(...bal.mirrorChecks(s));
  raw[f] = rs.map((r: { id: number; summary: any }) => {
    const m = r.summary;
    const army: number[] = [];
    for (const side of m.sides) {
      for (const c of side.power?.casts ?? []) if (c[3] >= 750) army.push((c[4] * 100) / c[3]);
    }
    // k = position in the format's block: seed pair index = floor(k/2), k odd = streams swapped
    return { id: r.id, seed: m.seed, winner: m.winner, ticks: m.ticks, finalBell: m.finalBell, army };
  });
}
writeFileSync(
  out,
  JSON.stringify({ root, N, workers, contentHash: content.hash, botSource: run.botSource, crashes, matches: run.results.length, seconds: (Date.now() - started) / 1000, checks, mirrors, raw }),
);
console.error(`done ${out}`);
