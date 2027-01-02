/**
 * TOP-TIERS 2a: ten War Path levels whose General plays tier VIII to X, with two player stand-ins: a tier V bot (Echo,
 * the Balanced brain) and the skill board's two-rule script (`steady_ctrbank`), each on the new-player plan at the
 * level's bot level, against the level's General on its own plan. The levels: every Normal level at VIII or IX, and
 * the same levels on Hard (one tier up: IX or X). Modifiers and a boss's extra HP and turret are not played (the job
 * format carries neither), as in `tools/arms.ts`'s role rows. Reports the stand-in's win rate per level.
 *
 *   npx tsx tools/topTiers/warPath.ts [--seeds 60] [--seed 61000] [--workers 3] [--out reports/tt/wp.json]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { MatchJob, SeatSpec } from '../lib/jobs';
import { content } from '../../src/content';
import { personalityFor } from '../../src/ai/personalities';
import { BALANCED_GENERAL, playedResults } from '../lib/jobs';
import { baselinePlan, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { generalPlan, newPlayerPlan, warPathLevels } from '../signatures/rows';
import { rateOf } from '../strength';

const args = process.argv.slice(2);
const flag = (name: string, d: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : d;
};
const seeds = Number(flag('seeds', '60'));
const seed0 = Number(flag('seed', '61000'));
const workers = Number(flag('workers', '3'));
const out = flag('out', 'reports/tt/wp.json');

const all = warPathLevels(content, ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic']);
const normal = all.filter((l) => l.tier >= 8);
const picks = [...normal.map((l) => ({ l, difficulty: 'normal', tier: l.tier })), ...normal.map((l) => ({ l, difficulty: 'hard', tier: Math.min(10, l.tier + 1) }))].slice(0, 10);
const stands: { name: string; seat: SeatSpec }[] = [
  { name: 'tier V', seat: { kind: 'bot', generalId: BALANCED_GENERAL, tier: 5 } },
  { name: 'two-rule', seat: { kind: 'proxy', proxy: 'steady_ctrbank' } },
];
const me = newPlayerPlan(content);
const jobs: MatchJob[] = [];
picks.forEach((p, pi) => {
  const plan: Plan = generalPlan(content, p.l.general) ?? baselinePlan(content);
  if (personalityFor(content, p.l.general).scripted) throw new Error(`${p.l.id}: a scripted General`);
  const bot: SeatSpec = { kind: 'bot', generalId: p.l.general, tier: p.tier };
  for (const st of stands) {
    const tag = `${p.l.id}.${p.difficulty}.${st.name}`;
    for (let k = 0; k < seeds; k += 1) {
      const s = seed0 + pi * seeds + k;
      jobs.push({ id: jobs.length, tag, seed: s, format: p.l.format, level: p.l.botLevel, plans: [me, plan], seats: [st.seat, bot], subject: 0 });
      jobs.push({ id: jobs.length, tag, seed: s, format: p.l.format, level: p.l.botLevel, plans: [plan, me], seats: [bot, st.seat], subject: 1 });
    }
  }
});

const t0 = performance.now();
const run = await runJobs(jobs, { workers });
const res = playedResults(run.results);
const lines = ['| Level | Difficulty | Format | General (tier) | Tier V stand-in wins [95%] | Two-rule stand-in wins [95%] |', '|---|---|---|---|---|---|'];
const rows = picks.map((p) => {
  const rate = (name: string) => rateOf(res.filter((r) => r.tag === `${p.l.id}.${p.difficulty}.${name}`)).winRate;
  const a = rate('tier V');
  const b = rate('two-rule');
  lines.push(`| ${p.l.id} | ${p.difficulty} | ${p.l.format} | ${p.l.general} (${p.tier}) | ${a.value.toFixed(1)}% [${a.lo.toFixed(1)}, ${a.hi.toFixed(1)}] | ${b.value.toFixed(1)}% [${b.lo.toFixed(1)}, ${b.hi.toFixed(1)}] |`);
  return { id: p.l.id, difficulty: p.difficulty, format: p.l.format, general: p.l.general, tier: p.tier, tierV: a, twoRule: b };
});
console.log(lines.join('\n'));
console.log(`\n${res.length} of ${jobs.length} matches played (${jobs.length - res.length} crashed), ${((performance.now() - t0) / 1000).toFixed(0)} s, seeds ${seed0}-${seed0 + picks.length * seeds - 1}, bots ${run.botSource}`);
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(rows, null, 1));
