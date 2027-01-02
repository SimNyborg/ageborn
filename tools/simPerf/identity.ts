/**
 * SIM-PERF: the identity proof and the sim's own time.
 *
 * Plays a fixed list of AI-vs-AI matches (every content build: drops 0-3, item 15's merge on drop 2, the Samurai
 * build; Short, Standard, Full War, Last Base Standing and an early window format; tiers 0-10; every ladder General in
 * turn) and records for each the final hash, the command count, the ticks and the winner; every tenth match also
 * chains every tick's state hash into one digest, so two runs with the same digest agreed on every tick. It also times
 * `sim.step` and `sim.observe` apart from the bots, so the sim's own cost can be compared before and after a change.
 *
 *   npx tsx tools/simPerf/identity.ts --write reports/simperf/base.json [--shard 0/3]
 *   npx tsx tools/simPerf/identity.ts --check reports/simperf/base.json [--shard 0/3]
 *   npx tsx tools/simPerf/identity.ts --bench [--build d2] [--format standard] [--tier 7] [--n 6]
 *
 * `--write`/`--check` with `--shard i/n` play every n-th match from i (run n processes, then `--merge` the files).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { BotController, Command, CompiledContent, FormatId, MatchConfig, Observation, Side, SimEvent, TimedCommand } from '../../src/contracts';
import { createBot } from '../../src/ai/createBot';
import { botProfile } from '../../src/ai/personalities';
import { contentFor } from '../../src/content/drops';
import { createSim } from '../../src/sim';
import { matchTickCap } from '../lib/jobs';
import { baselinePlan, sideConfig } from '../lib/plans';

const args = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : null;
};

type BuildId = 'd0' | 'd1' | 'd2' | 'd3' | 'merge15' | 'shogun';
const BUILDS: BuildId[] = ['d0', 'd1', 'd2', 'd3', 'merge15', 'shogun'];
const contentOf = (b: BuildId): CompiledContent =>
  b === 'merge15' ? contentFor({ signatures: 2, merge15: true }) : b === 'shogun' ? contentFor({ signatures: 3, shogun: true }) : contentFor({ signatures: Number(b.slice(1)) });

const FORMATS: FormatId[] = ['short', 'standard', 'full', 'last', 'w2.medieval'];
const TIERS = [0, 3, 5, 7, 10];

interface Case {
  i: number;
  build: BuildId;
  format: FormatId;
  tiers: [number, number];
  generals: [string, string];
  level: number;
  seed: number;
  everyTick: boolean;
}

function generalsOf(c: CompiledContent): string[] {
  const g = c.generals as { order?: string[]; list?: Record<string, unknown> };
  return (g.order ?? Object.keys(g.list ?? {})).filter((id) => id !== 'grogg');
}

/** 300 matches: 6 builds × 5 formats × 10, tiers and Generals rotating so every pair of each comes up. */
function cases(): Case[] {
  const out: Case[] = [];
  let i = 0;
  for (const build of BUILDS) {
    const gens = generalsOf(contentOf(build));
    for (const format of FORMATS) {
      for (let k = 0; k < 10; k += 1) {
        out.push({
          i,
          build,
          format,
          tiers: [TIERS[k % 5] as number, TIERS[(k + 2 + Math.floor(k / 5)) % 5] as number],
          generals: [gens[(i * 3) % gens.length] as string, gens[(i * 7 + 1) % gens.length] as string],
          level: 1 + ((i * 3) % 10),
          seed: 73_000 + i * 17,
          everyTick: i % 10 === 0,
        });
        i += 1;
      }
    }
  }
  return out;
}

interface Result {
  i: number;
  build: BuildId;
  format: FormatId;
  hash: number;
  commands: number;
  ticks: number;
  winner: Side | null;
  tickDigest: number | null;
  stepMs: number;
  observeMs: number;
  botMs: number;
}

/** The headless loop of `tools/lib/driver.ts`, with the sim's step and observe timed apart from the bots. */
function play(c: Case): Result {
  const content = contentOf(c.build);
  const plan = baselinePlan(content);
  const cfg: MatchConfig = {
    seed: c.seed,
    format: c.format,
    content,
    sides: [sideConfig(content, plan, { level: c.level, label: 'AI a', isBot: true }), sideConfig(content, plan, { level: c.level, label: 'AI b', isBot: true })],
  };
  const sim = createSim(cfg);
  const bots: BotController[] = [0, 1].map((s) => createBot(botProfile(content, { generalId: c.generals[s] as string, tier: c.tiers[s] as number }), s as Side, c.seed, content));
  const delays = bots.map((b) => Math.max(0, Math.trunc(b.snapshotDelayTicks)));
  const rings: Observation[][] = [[], []];
  const seq = [0, 0];
  let commands = 0;
  let stepMs = 0;
  let observeMs = 0;
  let botMs = 0;
  let digest = 2166136261;
  const max = matchTickCap(content, c.format);
  while (sim.state.outcome === null && sim.state.tick < max) {
    const tick = sim.state.tick + 1;
    const cmds: TimedCommand[] = [];
    for (const s of [0, 1] as Side[]) {
      const t0 = performance.now();
      const o = sim.observe(s);
      observeMs += performance.now() - t0;
      const ring = rings[s] as Observation[];
      ring.push(o);
      if (ring.length > (delays[s] as number) + 1) ring.shift();
      const obs = ring[0] as Observation;
      const t1 = performance.now();
      const out: Command[] = (bots[s] as BotController).onTick(obs);
      botMs += performance.now() - t1;
      for (const cmd of out) {
        if (cmd.side !== s) continue;
        seq[s] = (seq[s] as number) + 1;
        cmds.push({ ...cmd, tick, seq: seq[s] } as TimedCommand);
        commands += 1;
      }
    }
    const t2 = performance.now();
    const _ev: readonly SimEvent[] = sim.step(cmds);
    stepMs += performance.now() - t2;
    if (c.everyTick) digest = Math.imul(digest ^ sim.hash(), 16777619) >>> 0;
  }
  return { i: c.i, build: c.build, format: c.format, hash: sim.hash(), commands, ticks: sim.state.tick, winner: sim.state.outcome ? sim.state.outcome.winner : null, tickDigest: c.everyTick ? digest : null, stepMs, observeMs, botMs };
}

function shardOf(): [number, number] {
  const s = flag('shard');
  if (!s) return [0, 1];
  const [a, b] = s.split('/').map(Number);
  return [a as number, b as number];
}

const write = flag('write');
const check = flag('check');
if (write || check) {
  const [k, n] = shardOf();
  const all = cases().filter((c) => c.i % n === k);
  const t0 = performance.now();
  const results = all.map(play);
  const wall = (performance.now() - t0) / 1000;
  const sum = (key: 'stepMs' | 'observeMs' | 'botMs'): number => results.reduce((a, r) => a + r[key], 0);
  const timing = `${results.length} matches, ${wall.toFixed(0)} s wall; sim.step ${(sum('stepMs') / 1000).toFixed(1)} s, sim.observe ${(sum('observeMs') / 1000).toFixed(1)} s, bots ${(sum('botMs') / 1000).toFixed(1)} s`;
  if (write) {
    mkdirSync(path.dirname(write), { recursive: true });
    writeFileSync(n > 1 ? `${write}.${k}` : write, JSON.stringify(results));
    console.log(`wrote ${results.length}; ${timing}`);
  } else {
    const base = new Map<number, Result>();
    for (const f of [check as string, ...Array.from({ length: 8 }, (_, j) => `${check}.${j}`)]) {
      try {
        for (const r of JSON.parse(readFileSync(f, 'utf8')) as Result[]) base.set(r.i, r);
      } catch {
        /* a shard file that is not there */
      }
    }
    let bad = 0;
    for (const r of results) {
      const b = base.get(r.i);
      const same = b && b.hash === r.hash && b.commands === r.commands && b.ticks === r.ticks && b.winner === r.winner && b.tickDigest === r.tickDigest;
      if (!same) {
        bad += 1;
        console.log(`DIFF #${r.i} ${r.build} ${r.format}: ${JSON.stringify(b ? { hash: b.hash, commands: b.commands, ticks: b.ticks, digest: b.tickDigest } : null)} -> ${JSON.stringify({ hash: r.hash, commands: r.commands, ticks: r.ticks, digest: r.tickDigest })}`);
      }
    }
    const ticked = results.filter((r) => r.tickDigest !== null).length;
    console.log(`${bad === 0 ? 'IDENTICAL' : 'DIFFERENT'}: ${results.length - bad} of ${results.length} match (final hash, commands, ticks, winner; ${ticked} also every tick); ${timing}`);
    if (bad > 0) process.exitCode = 1;
  }
}

if (args.includes('--bench')) {
  const build = (flag('build') ?? 'd2') as BuildId;
  const format = (flag('format') ?? 'standard') as FormatId;
  const tier = Number(flag('tier') ?? '7');
  const n = Number(flag('n') ?? '6');
  const gens = generalsOf(contentOf(build));
  const rs: Result[] = [];
  for (let s = 0; s < n; s += 1) rs.push(play({ i: s, build, format, tiers: [tier, tier], generals: [gens[0] as string, gens[0] as string], level: 7, seed: 91_000 + s, everyTick: false }));
  const ticks = rs.reduce((a, r) => a + r.ticks, 0);
  const per = (key: 'stepMs' | 'observeMs' | 'botMs'): string => ((rs.reduce((a, r) => a + r[key], 0) * 1000) / ticks).toFixed(1);
  console.log(`${build} ${format} T${tier} ×${n}: ${ticks} ticks; per 1,000 ticks: step ${per('stepMs')} ms, observe (both sides) ${per('observeMs')} ms, bots ${per('botMs')} ms; hashes ${rs.map((r) => r.hash).join(',')}`);
}
