/**
 * TOP-TIERS 2a: which rule builds a tier's turrets. Plays tier `hi` (with `baseTurrets` set to `--hi-base`) against
 * tier `lo` and prints every turret build and mount purchase of the side under study with what the brain read then:
 * the turret pressure (the `wantTurret` rule fires at 2,500 bp or more), the turrets already up, the saving goal.
 *
 *   npx tsx tools/topTiers/turretTrace.ts --lo 7 --hi 8 --hi-base 1 --format w1.medieval --seeds 7002 [--watch lo|hi]
 *   (several seeds: --seeds 7000-7039 prints only the tally)
 */
import type { BotController, Command, FormatId, MatchConfig, Observation, Side, TimedCommand } from '../../src/contracts';
import type { DecisionTrace } from '../../src/ai/brain';
import { createBot } from '../../src/ai/createBot';
import { botProfile } from '../../src/ai/personalities';
import type { TierParams } from '../../src/ai/tiers';
import { content } from '../../src/content';
import { createSim } from '../../src/sim';
import { matchTickCap, BALANCED_GENERAL } from '../lib/jobs';
import { baselinePlan, sideConfig } from '../lib/plans';

const args = process.argv.slice(2);
const flag = (name: string, d: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? (args[i + 1] as string) : d;
};
const lo = Number(flag('lo', '7'));
const hi = Number(flag('hi', '8'));
const hiBase = Number(flag('hi-base', '-1'));
const format = flag('format', 'w1.medieval') as FormatId;
const watch = flag('watch', 'lo');
const range = flag('seeds', '7002').split('-').map(Number);
const seeds = range.length === 2 ? Array.from({ length: (range[1] as number) - (range[0] as number) + 1 }, (_, i) => (range[0] as number) + i) : range;
const verbose = seeds.length === 1;

const tally = { builds: 0, first: 0, later: 0, laterPressure: 0, laterCalm: 0, mounts: 0 };
for (const seed of seeds) {
  const plan = baselinePlan(content);
  const cfg: MatchConfig = { seed, format, content, sides: [sideConfig(content, plan, { level: 7, label: 'AI a', isBot: true }), sideConfig(content, plan, { level: 7, label: 'AI b', isBot: true })] };
  const sim = createSim(cfg);
  // The higher tier on side 0, as part 1's "by hand" looks had it.
  const bots = [0, 1].map((s) => {
    const b = createBot(botProfile(content, { generalId: BALANCED_GENERAL, tier: s === 0 ? hi : lo }), s as Side, seed, content);
    if (s === 0 && hiBase >= 0) (b as unknown as { tier: TierParams }).tier.baseTurrets = hiBase;
    return b;
  });
  const me: Side = watch === 'lo' ? 1 : 0;
  const delays = bots.map((b) => Math.max(0, Math.trunc(b.snapshotDelayTicks)));
  const rings: Observation[][] = [[], []];
  const seq = [0, 0];
  let seen = 0;
  const max = matchTickCap(content, format);
  while (sim.state.outcome === null && sim.state.tick < max) {
    const tick = sim.state.tick + 1;
    const due: TimedCommand[] = [];
    for (const s of [0, 1] as Side[]) {
      const ring = rings[s] as Observation[];
      ring.push(sim.observe(s));
      if (ring.length > (delays[s] as number) + 1) ring.shift();
      const obs = ring[0] as Observation;
      for (const c of (bots[s] as BotController).onTick(obs) as Command[]) {
        if (c.side !== s) continue;
        seq[s] = (seq[s] as number) + 1;
        due.push({ ...c, tick, seq: seq[s] } as TimedCommand);
      }
      if (s !== me) continue;
      const traces = (bots[s] as unknown as { traces: DecisionTrace[] }).traces;
      const last = traces[traces.length - 1];
      if (!last || last.tick === seen) continue;
      seen = last.tick;
      const a = last.action;
      if (a === null || (a.kind !== 'build' && a.kind !== 'mount')) continue;
      const up = obs.me.turrets.filter((x) => x !== null).length;
      if (a.kind === 'mount') tally.mounts += 1;
      else {
        tally.builds += 1;
        if (up === 0) tally.first += 1;
        else {
          tally.later += 1;
          if (last.turretPressureBp >= 2500) tally.laterPressure += 1;
          else tally.laterCalm += 1;
        }
      }
      if (verbose) console.log(`${(last.tick / 20).toFixed(0)} s ${a.kind}${a.kind === 'build' ? ` ${a.card} on mount ${a.mount}` : ''}: ${last.reason}, turrets up ${up}, turret pressure ${last.turretPressureBp} bp, pressure ${last.pressureBp} bp, goal ${last.goal?.kind ?? '-'}, gold ${Math.trunc(obs.me.gold / 1000)}`);
    }
    sim.step(due);
  }
  if (verbose) console.log(`end: ${sim.state.outcome ? `winner ${sim.state.outcome.winner} by ${sim.state.outcome.reason}` : 'cap'}`);
}
console.log(`T${watch === 'lo' ? lo : hi} over ${seeds.length} seeds: ${tally.builds} builds (${tally.first} first, ${tally.later} onto a base that had one: ${tally.laterPressure} at turret pressure ≥ 2,500 bp, ${tally.laterCalm} below), ${tally.mounts} mounts bought`);
