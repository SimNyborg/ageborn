/**
 * Item 41 design 6.5: the battle session and the headless loop the leaderboard's server verifier runs
 * (`core/matchLoop`, side 1's bot only, the player's commands injected at their ticks) give the same command log,
 * final hash and outcome. Real sim, real AI; a fake view-less session on a manual frame clock with uneven frames;
 * emotes (the bot answers them) and a Retreat in some runs. The 50-run cross-engine version is `server/test/l0`.
 */
import { describe, expect, it } from 'vitest';
import type { Command, TimedCommand } from '@/contracts';
import { botProfile, createBot } from '@/ai';
import { content } from '@/content';
import { MatchLoop } from '@/core';
import { createSim } from '@/sim';
import { botSeed } from '../battle';
import { quickBattle } from '../matchSetup';
import { BattleSessionImpl } from '../session';

const GENERALS = ['kettle', 'pip', 'moss', 'rook', 'tempest', 'ledger'];

function sessionRun(seed: number) {
  const setup = quickBattle(null, content, { generalId: GENERALS[seed % GENERALS.length]!, displayName: 'AI', format: 'standard', seed });
  const opponent = () => createBot(botProfile(content, { generalId: setup.opponent.generalId, tier: [2, 5, 8][seed % 3]! }), 1, botSeed(setup.config.seed, 1), content);
  const s = new BattleSessionImpl({
    sim: createSim(setup.config),
    mode: 'daily',
    opponent: setup.opponent,
    simVersion: 'test',
    bots: [{ side: 1, controller: opponent() }, { side: 0, controller: createBot(botProfile(content, { generalId: 'pip', tier: 3 + (seed % 6) }), 0, botSeed(setup.config.seed, 0), content) }],
  });
  s.start();
  for (let f = 1; s.status.peek() === 'running' && f < 60_000; f += 1) {
    if (f % 211 === 0) s.issue({ t: 'emote', side: 0, emote: 'thumbsUp' });
    if (seed % 4 === 0 && f === 2500) s.issue({ t: 'retreat', side: 0 });
    s.advance(16 + ((f * 7) % 5) * 9);
  }
  return { setup, opponent, replay: s.result!.replay };
}

describe('session and headless verifier loop agree (item 41 design 5.4)', () => {
  it('same log, final hash and outcome on real matches', () => {
    for (let seed = 1; seed <= 4; seed += 1) {
      const { setup, opponent, replay } = sessionRun(seed);
      const mine = replay.commands.filter((c) => c.side === 0);
      const sim = createSim(setup.config);
      const loop = new MatchLoop(sim, [{ side: 1, controller: opponent() }]);
      let i = 0;
      while (!loop.ended && sim.state.tick < 20_000) {
        const t = sim.state.tick + 1;
        const human: Command[] = [];
        while (i < mine.length && mine[i]!.tick === t) {
          const { tick: _t, seq: _s, ...c } = mine[i]! as TimedCommand;
          human.push(c as Command);
          i += 1;
        }
        loop.step(human);
      }
      expect(replay.commands.some((c) => c.t === 'emote')).toBe(true);
      expect(loop.commands).toEqual(replay.commands);
      expect(sim.hash()).toBe(replay.finalHash);
      expect(sim.state.outcome).toEqual(replay.result);
    }
  }, 120_000);
});
