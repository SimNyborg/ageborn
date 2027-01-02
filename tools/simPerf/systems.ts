/**
 * SIM-PERF: where a tick goes, system by system. Plays the bench matches of `identity.ts --bench` with the tick
 * pipeline of `src/sim/step.ts` copied here step for step, each system timed; the final hashes must equal the bench's
 * (printed), which shows the copy plays exactly as `stepTick` does.
 *
 *   npx tsx tools/simPerf/systems.ts [--build d2] [--format standard] [--tier 7] [--n 4]
 */
import type { BotController, CompiledContent, FormatId, MatchConfig, Observation, Side, TimedCommand } from '../../src/contracts';
import { createBot } from '../../src/ai/createBot';
import { botProfile } from '../../src/ai/personalities';
import { contentFor } from '../../src/content/drops';
import { createSim } from '../../src/sim';
import { applyCommands, applyScript, sortCommands } from '../../src/sim/commands';
import type { SimImpl } from '../../src/sim/createSim';
import { hashState } from '../../src/sim/hashState';
import { leadSystem } from '../../src/sim/lead';
import { researchSystem } from '../../src/sim/research';
import { buildSpatial } from '../../src/sim/spatial';
import type { Ctx } from '../../src/sim/state';
import { HASH_EVERY } from '../../src/sim/step';
import { abilitySystem } from '../../src/sim/systems/abilities';
import { ascendSystem } from '../../src/sim/systems/ascend';
import { clockSystem } from '../../src/sim/systems/clock';
import { combatSystem } from '../../src/sim/systems/combat';
import { deathSystem } from '../../src/sim/systems/deaths';
import { economySystem } from '../../src/sim/systems/economy';
import { formationSystem } from '../../src/sim/systems/formations';
import { fortDecaySystem, fortSpawnSystem, trapSystem } from '../../src/sim/systems/forts';
import { impactSystem } from '../../src/sim/systems/impacts';
import { lastStandSystem } from '../../src/sim/systems/laststand';
import { movementSystem } from '../../src/sim/systems/movement';
import { overrunSystem } from '../../src/sim/systems/overrun';
import { powerSystem } from '../../src/sim/systems/powers';
import { projectileSystem } from '../../src/sim/systems/projectiles';
import { statusSystem } from '../../src/sim/systems/status';
import { testudoSystem } from '../../src/sim/systems/testudo';
import { trainingSystem } from '../../src/sim/systems/training';
import { turretFireSystem, turretTimerSystem } from '../../src/sim/systems/turrets';
import { winSystem } from '../../src/sim/systems/win';
import { matchTickCap } from '../lib/jobs';
import { baselinePlan, sideConfig } from '../lib/plans';

const args = process.argv.slice(2);
const flag = (name: string, d: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : d;
};
const build = flag('build', 'd2');
const format = flag('format', 'standard') as FormatId;
const tier = Number(flag('tier', '7'));
const n = Number(flag('n', '4'));
const content: CompiledContent =
  build === 'merge15' ? contentFor({ signatures: 2, merge15: true }) : build === 'shogun' ? contentFor({ signatures: 3, shogun: true }) : contentFor({ signatures: Number(build.slice(1)) });

const PIPE: [string, (ctx: Ctx) => void][] = [
  ['applyScript', applyScript],
  ['clock', clockSystem],
  ['economy', economySystem],
  ['ascend', ascendSystem],
  ['turretTimer', turretTimerSystem],
  ['research', researchSystem],
  ['training', trainingSystem],
  ['fortSpawn', fortSpawnSystem],
  ['status', statusSystem],
  ['buildSpatial', buildSpatial],
  ['formation', formationSystem],
  ['ability', abilitySystem],
  ['combat', combatSystem],
  ['turretFire', turretFireSystem],
  ['trap', trapSystem],
  ['projectile', projectileSystem],
  ['power', powerSystem],
  ['lastStand', lastStandSystem],
  ['overrun', overrunSystem],
  ['impact', impactSystem],
  ['fortDecay', fortDecaySystem],
  ['death', deathSystem],
  ['lead', leadSystem],
  ['testudo', testudoSystem],
  ['movement', movementSystem],
  ['win', winSystem],
];
const ms = new Map<string, number>();
const add = (k: string, t: number): void => {
  ms.set(k, (ms.get(k) ?? 0) + t);
};

/** `SimImpl.step` and `stepTick` for the case the driver gives (this tick's commands only), each step timed. */
function timedStep(sim: SimImpl, cmds: TimedCommand[]): void {
  const ctx = sim.ctx;
  const s = ctx.s;
  if (s.outcome) return;
  const tick = s.tick + 1;
  const due = (cmds.length > 1 ? sortCommands(cmds) : [...cmds]).map((c) => ({ ...c, tick }));
  sim.log.push(...due);
  let t = performance.now();
  ctx.tick = tick;
  s.tick = tick;
  ctx.ev = [];
  for (const u of s.units) u.prevX = u.x;
  applyCommands(ctx, due);
  let t2 = performance.now();
  add('prevX+commands', t2 - t);
  for (const [name, f] of PIPE) {
    t = t2;
    f(ctx);
    t2 = performance.now();
    add(name, t2 - t);
  }
  if (s.tick % HASH_EVERY === 0) s.hashes.push(hashState(s));
  add('hashState', performance.now() - t2);
}

const gens = ((content.generals as { order?: string[] }).order ?? []).filter((id) => id !== 'grogg');
const hashes: number[] = [];
let ticks = 0;
let observeMs = 0;
for (let k = 0; k < n; k += 1) {
  const seed = 91_000 + k;
  const plan = baselinePlan(content);
  const cfg: MatchConfig = { seed, format, content, sides: [sideConfig(content, plan, { level: 7, label: 'AI a', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI b', isBot: true })] };
  const sim = createSim(cfg) as SimImpl;
  const bots: BotController[] = [0, 1].map((s) => createBot(botProfile(content, { generalId: gens[0] as string, tier }), s as Side, seed, content));
  const delays = bots.map((b) => Math.max(0, Math.trunc(b.snapshotDelayTicks)));
  const rings: Observation[][] = [[], []];
  const seq = [0, 0];
  const max = matchTickCap(content, format);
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
      for (const cmd of (bots[s] as BotController).onTick(ring[0] as Observation)) {
        if (cmd.side !== s) continue;
        seq[s] = (seq[s] as number) + 1;
        cmds.push({ ...cmd, tick, seq: seq[s] } as TimedCommand);
      }
    }
    timedStep(sim, cmds);
  }
  ticks += sim.state.tick;
  hashes.push(sim.hash());
}
const total = [...ms.values()].reduce((a, x) => a + x, 0);
console.log(`${build} ${format} T${tier} ×${n}: ${ticks} ticks; step ${((total * 1000) / ticks).toFixed(1)} ms and observe ${((observeMs * 1000) / ticks).toFixed(1)} ms per 1,000 ticks; hashes ${hashes.join(',')}\n`);
console.log('| Step | ms per 1,000 ticks | share of the step |\n|---|---|---|');
for (const [k, v] of [...ms].sort((a, b) => b[1] - a[1])) console.log(`| ${k} | ${((v * 1000) / ticks).toFixed(2)} | ${((v * 100) / total).toFixed(1)}% |`);
