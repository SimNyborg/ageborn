/**
 * DEPTH-B-RECHECK (item 58 phase B on SIM 10.1.0): the Ladder bot's think time, today's bot against phase B's.
 *
 * A Ladder match has one bot: the player is a person. Here side 0 stands in for the player (today's tier V Balanced
 * bot, never timed) and side 1 is the Ladder bot at the tier under test, timed on every `onTick` call:
 * - `live`: `liveBot(profile, …, false)`, the A7.3 bot the game plays today (content as shipped, +5% a level);
 * - `phaseB`: `liveBot(profile with arena and matchesPlayed, …, true)`, the bot `createBot` plays with `DEPTH_B_LIVE`
 *   on (step 4a's tiers, Home defence and the counter floor), on change 5's content (+3% a level).
 * The two arms play the same seeds, interleaved per seed so a slow spell of the machine hits both. One thread, no
 * workers: run it on an otherwise idle machine.
 *
 *   npx tsx tools/depthBRecheck/thinkTime.ts [--seeds 10] [--tiers 2,5,8,10] [--formats short,standard] [--level 5]
 *                                            [--arena 3] [--matches-played 20] [--out reports/dbr/think.json]
 *
 * Prints a markdown table (per call: median, p95, p99, max; per match: the bot's total and the whole match) and
 * writes the raw per-match numbers as JSON.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { BotController, CompiledContent, FormatId, MatchConfig, Side } from '../../src/contracts';
import { liveBot } from '../../src/ai/createBot';
import { botProfile } from '../../src/ai/personalities';
import { content as gameContent } from '../../src/content';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { matchTickCap, BALANCED_GENERAL } from '../lib/jobs';
import { applyPatch } from '../lib/patch';
import { baselinePlan, sideConfig } from '../lib/plans';

const args = process.argv.slice(2);
const flag = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : fallback;
};
const nums = (s: string): number[] => s.split(',').map((x) => Number(x.trim()));

const seeds = Number(flag('seeds', '10'));
const tiers = nums(flag('tiers', '2,5,8,10'));
const formats = flag('formats', 'short,standard').split(',') as FormatId[];
const level = Number(flag('level', '5'));
const arena = Number(flag('arena', '3'));
const matchesPlayed = Number(flag('matches-played', '20'));
const out = flag('out', 'reports/dbr/think.json');

const change5 = JSON.parse(readFileSync(path.join('tools', 'patches', 'item58-change5.json'), 'utf8')) as Parameters<typeof applyPatch>[1];
const contentB = applyPatch(gameContent, change5, 'item58-change5');

type Arm = 'live' | 'phaseB';

/** A controller that records the wall time of every `onTick` call. */
class Timed implements BotController {
  readonly calls: number[] = [];
  constructor(private readonly inner: BotController) {}
  get snapshotDelayTicks(): number {
    return this.inner.snapshotDelayTicks;
  }
  onTick(obs: Parameters<BotController['onTick']>[0]): ReturnType<BotController['onTick']> {
    const t0 = performance.now();
    const c = this.inner.onTick(obs);
    this.calls.push(performance.now() - t0);
    return c;
  }
}

interface MatchRow {
  arm: Arm;
  tier: number;
  format: FormatId;
  seed: number;
  ticks: number;
  botMs: number;
  matchMs: number;
  calls: number[];
  winner: Side | null;
  hash: string | number;
}

function play(arm: Arm, tier: number, format: FormatId, seed: number): MatchRow {
  const content: CompiledContent = arm === 'live' ? gameContent : contentB;
  const plan = baselinePlan(content);
  const cfg: MatchConfig = {
    seed,
    format,
    content,
    sides: [sideConfig(content, plan, { level, label: 'AI echo T5 (player stand-in)', isBot: true }), sideConfig(content, plan, { level, label: `AI ${BALANCED_GENERAL} T${tier}`, isBot: true })],
  };
  const t0 = performance.now();
  const sim = createSim(cfg);
  const player = liveBot(botProfile(content, { generalId: BALANCED_GENERAL, tier: 5 }), 0, seed, content, false);
  const ladderProfile = botProfile(content, arm === 'live' ? { generalId: BALANCED_GENERAL, tier } : { generalId: BALANCED_GENERAL, tier, arena, matchesPlayed });
  const bot = new Timed(liveBot(ladderProfile, 1, seed, content, arm === 'phaseB'));
  const match = new HeadlessMatch(sim, [
    { side: 0, controller: player },
    { side: 1, controller: bot },
  ]);
  const outcome = match.run({ maxTicks: matchTickCap(content, format) });
  const matchMs = performance.now() - t0;
  return { arm, tier, format, seed, ticks: sim.state.tick, botMs: bot.calls.reduce((a, x) => a + x, 0), matchMs, calls: bot.calls, winner: outcome ? outcome.winner : null, hash: sim.hash() };
}

const quantile = (sorted: number[], q: number): number => {
  if (sorted.length === 0) return Number.NaN;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1));
  return sorted[i] as number;
};
const f = (x: number, d = 2): string => x.toFixed(d);

const rows: MatchRow[] = [];
const started = performance.now();
// One warm-up match per arm so the JIT has compiled both paths before anything is timed.
play('live', 5, 'short', 999_001);
play('phaseB', 5, 'short', 999_001);
for (const format of formats) {
  for (const tier of tiers) {
    for (let s = 1; s <= seeds; s += 1) {
      const seed = 58_500 + s;
      // Alternate which arm goes first, so neither always runs on a warmer cache.
      const order: Arm[] = s % 2 === 0 ? ['live', 'phaseB'] : ['phaseB', 'live'];
      for (const arm of order) rows.push(play(arm, tier, format, seed));
    }
  }
}
const wallS = (performance.now() - started) / 1000;

const lines: string[] = [];
lines.push(`| Format | Tier | Arm | Matches | Bot calls | Per call: median / p95 / p99 / max (ms) | Bot per match: median / p95 (ms) | Bot ms per 1,000 ticks | Whole match: median / p95 (ms) |`);
lines.push('|---|---|---|---|---|---|---|---|---|');
const summary: Record<string, unknown>[] = [];
for (const format of formats) {
  for (const tier of tiers) {
    for (const arm of ['live', 'phaseB'] as Arm[]) {
      const rs = rows.filter((r) => r.format === format && r.tier === tier && r.arm === arm);
      const calls = rs.flatMap((r) => r.calls).sort((a, b) => a - b);
      const bot = rs.map((r) => r.botMs).sort((a, b) => a - b);
      const whole = rs.map((r) => r.matchMs).sort((a, b) => a - b);
      const ticks = rs.reduce((a, r) => a + r.ticks, 0);
      const perK = (rs.reduce((a, r) => a + r.botMs, 0) * 1000) / ticks;
      const row = {
        format,
        tier,
        arm,
        matches: rs.length,
        calls: calls.length,
        callMedian: quantile(calls, 0.5),
        callP95: quantile(calls, 0.95),
        callP99: quantile(calls, 0.99),
        callMax: calls[calls.length - 1] ?? Number.NaN,
        botMedian: quantile(bot, 0.5),
        botP95: quantile(bot, 0.95),
        botPerKTicks: perK,
        matchMedian: quantile(whole, 0.5),
        matchP95: quantile(whole, 0.95),
      };
      summary.push(row);
      lines.push(`| ${format} | ${tier} | ${arm} | ${rs.length} | ${calls.length} | ${f(row.callMedian, 3)} / ${f(row.callP95, 3)} / ${f(row.callP99, 3)} / ${f(row.callMax)} | ${f(row.botMedian, 0)} / ${f(row.botP95, 0)} | ${f(perK, 1)} | ${f(row.matchMedian, 0)} / ${f(row.matchP95, 0)} |`);
    }
  }
}
lines.push('', `${rows.length} timed matches (plus 2 warm-up), ${f(wallS, 0)} s wall, one thread. Seeds ${58_501}-${58_500 + seeds}, level ${level}, Ladder profile arena ${arena}, matchesPlayed ${matchesPlayed}.`);
console.log(lines.join('\n'));
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ wallS, seeds, tiers, formats, level, arena, matchesPlayed, summary, matches: rows.map(({ calls: _c, ...r }) => r) }, null, 1));
