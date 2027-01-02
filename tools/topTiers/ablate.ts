/**
 * TOP-TIERS part 1: what a higher tier has that costs it games against the tier below.
 *
 * Plays tier `hi` against tier `lo` (the Balanced brain, Echo; both on the baseline plan at one card level; every seed
 * twice with the sides swapped, as `tools/strength.ts` does). Arm `base` is the plain pair. Each other arm gives the
 * higher tier ONE column of the lower tier's row (`tierParams(lo)[key]`), so a key whose arm wins more than `base`
 * is a column that costs the higher tier games. All arms play the same seeds; the difference is paired per seed.
 * Only the higher tier's copy of its row changes (the brain reads its row live); the game is untouched.
 *
 *   npx tsx tools/topTiers/ablate.ts --lo 6 --hi 8 --format w1.medieval [--n 200] [--keys all|a,b] [--seed 7000]
 *                                    [--level 7] [--out reports/tt/abl.json]
 *   npx tsx tools/topTiers/ablate.ts --lo 6 --hi 8 --format w1.medieval --show 7001 [--keys baseTurrets]
 *     (one seed, hi on side 0: the outcome and both sides' command tallies, the "by hand" look)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { BotController, Command, FormatId, MatchConfig, Observation, Side, TimedCommand } from '../../src/contracts';
import { createBot } from '../../src/ai/createBot';
import { botProfile } from '../../src/ai/personalities';
import { tierParams, type TierParams } from '../../src/ai/tiers';
import { content } from '../../src/content';
import { createSim } from '../../src/sim';
import { matchTickCap, BALANCED_GENERAL } from '../lib/jobs';
import { baselinePlan, sideConfig } from '../lib/plans';
import { proportion } from '../lib/stats';

const args = process.argv.slice(2);
const flag = (name: string, d: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : d;
};
const lo = Number(flag('lo', '6'));
const hi = Number(flag('hi', '8'));
const format = flag('format', 'w1.medieval') as FormatId;
const n = Number(flag('n', '200'));
const seed0 = Number(flag('seed', '7000'));
const level = Number(flag('level', '7'));
const out = flag('out', `reports/tt/abl-${lo}-${hi}-${format}.json`);

const LO = tierParams(lo) as unknown as Record<string, unknown>;
const HI = tierParams(hi) as unknown as Record<string, unknown>;
const diffKeys = Object.keys(HI).filter((k) => k !== 'tier' && JSON.stringify(LO[k]) !== JSON.stringify(HI[k]));
const keyArg = flag('keys', 'all');
const keys = keyArg === 'all' ? diffKeys : keyArg.split(',');

interface Tally {
  winner: Side | null;
  reason: string;
  tick: number;
  baseHpBp: [number, number];
  cmds: [Record<string, number>, Record<string, number>];
  firstTurret: [number, number];
}

/** One match: `hiSide` plays tier `hi` with `override` on its row, the other side tier `lo`. */
function play(seed: number, hiSide: Side, override: Partial<TierParams>): Tally {
  const plan = baselinePlan(content);
  const cfg: MatchConfig = { seed, format, content, sides: [sideConfig(content, plan, { level, label: 'AI a', isBot: true }), sideConfig(content, plan, { level, label: 'AI b', isBot: true })] };
  const sim = createSim(cfg);
  const bots: BotController[] = [0, 1].map((s) => {
    const b = createBot(botProfile(content, { generalId: BALANCED_GENERAL, tier: s === hiSide ? hi : lo }), s as Side, seed, content);
    if (s === hiSide && Object.keys(override).length > 0) {
      // The controller and its brain share this row object and read it live.
      const row = (b as unknown as { tier: TierParams }).tier;
      Object.assign(row, override);
      if (override.snapshotDelayTicks !== undefined) (b as unknown as { snapshotDelayTicks: number }).snapshotDelayTicks = override.snapshotDelayTicks;
    }
    return b;
  });
  const delays = bots.map((b) => Math.max(0, Math.trunc(b.snapshotDelayTicks)));
  const rings: Observation[][] = [[], []];
  const seq = [0, 0];
  const cmds: [Record<string, number>, Record<string, number>] = [{}, {}];
  const firstTurret: [number, number] = [-1, -1];
  const max = matchTickCap(content, format);
  while (sim.state.outcome === null && sim.state.tick < max) {
    const tick = sim.state.tick + 1;
    const due: TimedCommand[] = [];
    for (const s of [0, 1] as Side[]) {
      const ring = rings[s] as Observation[];
      ring.push(sim.observe(s));
      if (ring.length > (delays[s] as number) + 1) ring.shift();
      for (const c of (bots[s] as BotController).onTick(ring[0] as Observation) as Command[]) {
        if (c.side !== s) continue;
        seq[s] = (seq[s] as number) + 1;
        due.push({ ...c, tick, seq: seq[s] } as TimedCommand);
        const t = (c as { t: string }).t;
        cmds[s][t] = (cmds[s][t] ?? 0) + 1;
        if (t === 'buildTurret' && firstTurret[s] < 0) firstTurret[s] = tick;
      }
    }
    sim.step(due);
  }
  const o = sim.state.outcome;
  return { winner: o ? o.winner : null, reason: o ? o.reason : 'cap', tick: sim.state.tick, baseHpBp: o ? o.baseHpBp : [0, 0], cmds, firstTurret };
}

const overrideOf = (k: string | null): Partial<TierParams> => (k === null ? {} : ({ [k]: LO[k] } as Partial<TierParams>));
const scoreOf = (t: Tally, hiSide: Side): number => (t.winner === null ? 0.5 : t.winner === hiSide ? 1 : 0);

const showSeed = flag('show', '');
if (showSeed !== '') {
  const seed = Number(showSeed);
  for (const k of [null, ...(keyArg === 'all' ? [] : keys)]) {
    const t = play(seed, 0, overrideOf(k));
    console.log(`T${hi}${k ? ` with ${k}=${JSON.stringify(LO[k])}` : ''} (side 0) v T${lo}, ${format}, seed ${seed}: ${t.winner === 0 ? 'HIGHER wins' : t.winner === 1 ? 'lower wins' : 'draw'} by ${t.reason} at ${(t.tick / 20).toFixed(0)} s, base HP ${t.baseHpBp.map((b) => `${b / 100}%`).join(' / ')}`);
    console.log(`  higher: ${JSON.stringify(t.cmds[0])} first turret ${t.firstTurret[0] < 0 ? '-' : `${(t.firstTurret[0] / 20).toFixed(0)} s`}`);
    console.log(`  lower:  ${JSON.stringify(t.cmds[1])} first turret ${t.firstTurret[1] < 0 ? '-' : `${(t.firstTurret[1] / 20).toFixed(0)} s`}`);
  }
} else {
  const t0 = performance.now();
  const arms: (string | null)[] = [null, ...keys];
  // Per seed and arm: the higher tier's score over its two seats (0-2).
  const scores = arms.map(() => new Array<number>(n).fill(0));
  const lengths = arms.map(() => 0);
  for (let i = 0; i < n; i += 1) {
    const seed = seed0 + i;
    arms.forEach((k, a) => {
      for (const hs of [0, 1] as Side[]) {
        const t = play(seed, hs, overrideOf(k));
        const sa = scores[a] as number[];
        sa[i] = (sa[i] as number) + scoreOf(t, hs);
        lengths[a] = (lengths[a] as number) + t.tick;
      }
    });
  }
  const base = scores[0] as number[];
  const lines: string[] = [`T${hi} v T${lo}, ${format}, level ${level}, seeds ${seed0}-${seed0 + n - 1} × 2 sides (${2 * n} matches an arm), ${((performance.now() - t0) / 1000).toFixed(0)} s`, '', '| Arm (the higher tier with this column of the lower) | Higher tier wins [95%] | Paired vs base [95%] | Mean length |', '|---|---|---|---|'];
  const rows = arms.map((k, a) => {
    const s = scores[a] as number[];
    const total = s.reduce((x, y) => x + y, 0);
    const rate = proportion(total, 2 * n);
    const d = s.map((x, i) => (x - (base[i] as number)) / 2);
    const mean = d.reduce((x, y) => x + y, 0) / n;
    const sd = Math.sqrt(d.reduce((x, y) => x + (y - mean) ** 2, 0) / Math.max(1, n - 1));
    const half = (1.96 * sd) / Math.sqrt(n);
    const label = k === null ? 'base (plain pair)' : `${k} ${JSON.stringify(HI[k])} → ${JSON.stringify(LO[k])}`;
    lines.push(`| ${label} | ${rate.value.toFixed(1)}% [${rate.lo.toFixed(1)}, ${rate.hi.toFixed(1)}] | ${k === null ? '' : `${(mean * 100).toFixed(1)} [${((mean - half) * 100).toFixed(1)}, ${((mean + half) * 100).toFixed(1)}]`} | ${((lengths[a] as number) / (2 * n) / 20).toFixed(0)} s |`);
    return { key: k, rate, pairedPts: mean * 100, halfPts: half * 100 };
  });
  console.log(lines.join('\n'));
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ lo, hi, format, n, seed0, level, rows }, null, 1));
}
