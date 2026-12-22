/**
 * Review job 9, item 7 (the bots and the drop-1 signatures): plays bot-vs-bot matches on drop-1 content
 * (`contentFor({ signatures: 1 })`) with the Generals' own War Plans and records, per match, the bots' commands (with
 * the brain's trace reason), the signature-relevant sim events and a few aggregates. One JSON line per match.
 *
 *   npx tsx tools/review-drop1/bots/run.ts --format short --tiers 3,7,10 --seeds 20 --out <file.jsonl>
 *     [--pairs echo:echo,kettle:moss,ledger:rook,boomsworth:tempest] [--seed0 1]
 *
 * Seats alternate sides by seed parity, so each General plays both sides. Deterministic: same args, same file.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import type { BotController, CompiledContent, FormatId, MatchConfig, Observation, Side, SimEvent } from '@/contracts';
import { contentFor } from '@/content/drops';
import { botProfile, createBot, type AiBotController } from '@/ai';
import { createSim } from '@/sim';
import { HeadlessMatch } from '../../lib/driver';
import { sideConfig, type Plan } from '../../lib/plans';
import { generalPlan } from '../../signatures/rows';
import { matchTickCap, sigOffContent, stripSignatures } from '../../lib/jobs';
import { baselinePlan } from '../../lib/plans';

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i]!.replace(/^--/, ''), process.argv[i + 1] ?? '');
const format = (args.get('format') ?? 'short') as FormatId;
const tiers = (args.get('tiers') ?? '3,7,10').split(',').map(Number);
const seeds = Number(args.get('seeds') ?? '20');
const seed0 = Number(args.get('seed0') ?? '1');
const out = args.get('out') ?? '/tmp/claude-0/s/584639185814/scratchpad/bots/out.jsonl';
const pairs = (args.get('pairs') ?? 'echo:echo,kettle:moss,ledger:rook,boomsworth:tempest').split(',').map((p) => p.split(':') as [string, string]);
const crossTier = args.get('cross'); // e.g. "10:3": tier A vs tier B instead of mirrors of tier

const content: CompiledContent = contentFor({ signatures: 1 });
const KEEP = new Set([
  'unitSpawned', 'died', 'formed', 'unformed', 'charged', 'abilityUsed', 'raidPast', 'plundered', 'testudo',
  'stanceChanged', 'commandRejected', 'ageUp', 'ascendStart', 'powerTelegraph', 'turretBuildStart', 'matchEnded', 'phaseChanged',
]);

// --legion 1: the drop's intended plan swaps (drop1.ts meta.planSwaps), which the release gate undoes while the Legion
// is `released: false`: Kettle's Bronze slot 4 (Amazon Rider, refilled) and Rook's Bronze slot 5 (Discus Thrower, refilled).
const legion = args.get('legion') === '1';
const sigoff = args.get('sigoff') === '1';
function planFor(g: string): Plan {
  const p = generalPlan(content, g) ?? baselinePlan(content, 7);
  if (legion && p.bronze) {
    if (g === 'kettle') p.bronze.units[4] = 'legion';
    if (g === 'rook') p.bronze.units[5] = 'legion';
  }
  return p;
}

interface Rec {
  t: number;
  s: Side;
  c: string; // command kind
  d?: unknown; // detail
  r?: string; // trace reason
}

function wrap(inner: AiBotController, side: Side, log: Rec[], clock: { tick: number }): BotController {
  return {
    snapshotDelayTicks: inner.snapshotDelayTicks,
    onTick(o: Observation) {
      const before = inner.traces[inner.traces.length - 1];
      const cmds = inner.onTick(o);
      const after = inner.traces[inner.traces.length - 1];
      const reason = after !== before && after ? (after.mistake ? `mistake:${after.mistake}` : after.reason) : undefined;
      for (const c of cmds) {
        const { t, side: _s, ...rest } = c as unknown as { t: string; side: Side } & Record<string, unknown>;
        log.push({ t: clock.tick + 1, s: side, c: t, ...(Object.keys(rest).length ? { d: rest } : {}), ...(reason && t !== 'emote' ? { r: reason } : {}) });
      }
      return cmds;
    },
  };
}

writeFileSync(out, '');
let n = 0;
const started = Date.now();
for (const tier of tiers) {
  for (const [ga, gb] of pairs) {
    for (let k = 0; k < seeds; k += 1) {
      const seed = seed0 + k;
      const swap = k % 2 === 1;
      const gens: [string, string] = swap ? [gb, ga] : [ga, gb];
      const tiersAB: [number, number] = crossTier ? (() => { const [a, b] = crossTier.split(':').map(Number) as [number, number]; return swap ? [b, a] : [a, b]; })() : [tier, tier];
      const plans: [Plan, Plan] = [planFor(gens[0]), planFor(gens[1])];
      const cfg: MatchConfig = {
        seed,
        format,
        content,
        sides: [
          sideConfig(content, plans[0], { level: 7, label: `AI ${gens[0]} T${tiersAB[0]}`, isBot: true }),
          sideConfig(content, plans[1], { level: 7, label: `AI ${gens[1]} T${tiersAB[1]}`, isBot: true }),
        ],
      };
      const sim = createSim(cfg);
      const log: Rec[] = [];
      const clock = { tick: 0 };
      const ctrls = ([0, 1] as Side[]).map((side) => {
        const prof = botProfile(content, { generalId: gens[side], tier: tiersAB[side] });
        // --sigoff 1: the control, the AI with its signature rules off (GATES' G5 ablation seat: the book's signature
        // facts cleared and the observation's signature fields stripped); the sim still plays drop-1 content.
        if (sigoff) {
          const inner = createBot(prof, side, seed, sigOffContent(content)) as AiBotController;
          const w = wrap(inner, side, log, clock);
          return { snapshotDelayTicks: w.snapshotDelayTicks, onTick: (o: Observation) => w.onTick(stripSignatures(o)) };
        }
        return wrap(createBot(prof, side, seed, content) as AiBotController, side, log, clock);
      });
      const match = new HeadlessMatch(sim, [
        { side: 0, controller: ctrls[0]! },
        { side: 1, controller: ctrls[1]! },
      ]);
      const ev: SimEvent[] = [];
      const sideOf = new Map<number, Side>();
      const glanced: Record<string, number> = {};
      const charge: Record<string, number> = {};
      const max = matchTickCap(content, format);
      while (!match.ended && sim.state.tick < max) {
        clock.tick = sim.state.tick;
        for (const e of match.step()) {
          if (e.e === 'unitSpawned') sideOf.set(e.id, e.side);
          if (e.e === 'glanced') {
            const k2 = `${sideOf.get(e.sourceId) ?? '?'}:${e.kind}`;
            glanced[k2] = (glanced[k2] ?? 0) + 1;
            continue;
          }
          if (e.e === 'attackStarted') {
            if (e.charge) ev.push(e);
            continue;
          }
          if (e.e === 'hit' && sideOf.has(e.sourceId)) {
            continue;
          }
          if (KEEP.has(e.e)) ev.push(e);
        }
      }
      void charge;
      const rec = {
        format, tier, seed, gens, legion, sigoff, tiers: tiersAB,
        outcome: sim.state.outcome, ticks: sim.state.tick,
        delay: ctrls.map((c) => c.snapshotDelayTicks),
        trays: ([0, 1] as Side[]).map((s) => plans[s]),
        glanced, cmds: log,
        ev: ev.map((e) => { const { tick, e: kind, ...rest } = e as unknown as { tick: number; e: string } & Record<string, unknown>; return [tick, kind, rest]; }),
      };
      appendFileSync(out, `${JSON.stringify(rec)}\n`);
      n += 1;
      if (n % 5 === 0) process.stderr.write(`${n} matches, ${((Date.now() - started) / 1000).toFixed(0)} s\n`);
    }
  }
}
process.stderr.write(`done ${n} matches in ${((Date.now() - started) / 1000).toFixed(0)} s -> ${out}\n`);
