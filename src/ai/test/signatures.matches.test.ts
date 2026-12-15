/**
 * Bots on drop-1 content (docs/signatures/ai-1.md "Checks"; DESIGN A7.1, A7.3): never an illegal command (fuzz;
 * 200 matches with AI_FULL=1), the tier's action cap in every 10 s window, decisions that depend on the observation
 * alone, and the tier ordering (X beats I ≥ 90%, VII beats III ≥ 75%; GATES measures the gate itself).
 *
 * Match batches: run them through `S/bin/quiet.sh SIGAI` while the machine is shared.
 */
import { describe, expect, it } from 'vitest';
import type { EmoteId, Observation, Side } from '@/contracts';
import { createSim } from '@/sim';
import { botProfile, createBot, runHeadless, tierParams, type AiBotController } from '@/ai';
import { sampleSize, winBar } from './runs';
import { sig1 } from './sigHelpers';
import { playBots, sigFuzzCase, tierMatchesOn, worstWindow, type SigFuzzCase } from './sigRuns';

function profilesOf(c: SigFuzzCase) {
  return [0, 1].map((s) =>
    botProfile(c.cfg.content, { generalId: c.generals[s] as string, tier: c.tiers[s] as number, mistakeBonusBp: c.bonus[s] as number }),
  ) as [ReturnType<typeof botProfile>, ReturnType<typeof botProfile>];
}

describe('signatures: bots on drop-1 content', () => {
  const n = sampleSize(30, 200);
  it(`fuzz ${n} matches: no illegal command, the action cap kept`, () => {
    let commands = 0;
    const rejected: string[] = [];
    const overCap: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const c = sigFuzzCase(sig1, i);
      expect(c.cfg.content).toBe(sig1);
      const r = playBots(c.cfg, profilesOf(c));
      commands += r.commands.length;
      for (const e of r.rejected) rejected.push(`#${i} side ${e.side} ${e.t} ${e.reason} @${e.tick}`);
      for (const side of [0, 1] as Side[]) {
        const cap = tierParams(c.tiers[side] as number).maxActionsPer10s;
        const worst = worstWindow(r.commands, side);
        if (worst > cap) overCap.push(`#${i} side ${side}: ${worst} > ${cap}`);
      }
    }
    console.log(`drop-1 fuzz: ${n} matches, ${commands} bot commands, ${rejected.length} rejected, ${overCap.length} over the cap`);
    expect(commands).toBeGreaterThan(n * 40);
    expect(rejected).toEqual([]);
    expect(overCap).toEqual([]);
  }, 3600000);

  it('decides on the observation alone: a structured clone of every observation gives the same commands', () => {
    for (const i of [3, 11]) {
      const c = sigFuzzCase(sig1, i);
      const plain = playBots(c.cfg, profilesOf(c));
      const sim = createSim(c.cfg);
      const seats = profilesOf(c).map((p, side) => {
        const inner = createBot(p, side as Side, c.cfg.seed, c.cfg.content) as AiBotController;
        const cloned = {
          snapshotDelayTicks: inner.snapshotDelayTicks,
          onTick: (obs: Observation) => inner.onTick(structuredClone(obs)),
          hearEmote: (e: EmoteId, tick: number) => inner.hearEmote(e, tick),
        };
        return { side: side as Side, controller: cloned };
      });
      const r = runHeadless(sim, seats);
      expect(r.commands).toEqual(plain.commands);
      expect(sim.hash()).toBe(plain.finalHash);
    }
  }, 600000);

  const m = sampleSize(24, 400);
  for (const [a, b, target] of [
    [10, 1, 9000],
    [7, 3, 7500],
  ] as const) {
    it(`tier ${a} beats tier ${b} ≥ ${target / 100}% on drop-1 content (${m} Short Wars, Balanced brain, mirrored seeds)`, () => {
      const r = tierMatchesOn(sig1, a, b, m, 'short');
      console.log(`drop-1 tier ${a} vs ${b}: ${r.winsA}-${r.winsB}-${r.draws} (${r.rateBp / 100}%), bar ${winBar(target, m) / 100}%`);
      expect(r.rejected).toBe(0);
      expect(r.rateBp).toBeGreaterThanOrEqual(winBar(target, m));
    }, 3600000);
  }
});
