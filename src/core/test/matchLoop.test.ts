import { describe, expect, it } from 'vitest';
import type { BotController, Command, Observation, Sim, SimEvent, TimedCommand } from '@/contracts';
import { MatchLoop } from '../matchLoop';

/** A stand-in sim: its observation is the tick it was taken at; it records what each step got. */
function stubSim(emitEmoteAt: number | null = null): Sim & { got: TimedCommand[][] } {
  const state = { tick: 0, outcome: null as unknown };
  const got: TimedCommand[][] = [];
  const sim = {
    state,
    got,
    observe: (side: number) => ({ tick: state.tick, side }) as unknown as Observation,
    step(cmds: readonly TimedCommand[]): readonly SimEvent[] {
      got.push([...cmds]);
      state.tick += 1;
      return emitEmoteAt === state.tick ? [{ e: 'emote', side: 0, emote: 'salute', tick: state.tick } as unknown as SimEvent] : [];
    },
    hash: () => 0,
  };
  return sim as unknown as Sim & { got: TimedCommand[][] };
}

describe('core/matchLoop (item 41 design 5.4)', () => {
  it('stamps the next tick and per-side sequence numbers, the player before its side bot, sorted by side', () => {
    const sim = stubSim();
    const seen: number[] = [];
    const bot1: BotController = { snapshotDelayTicks: 2, onTick: (o) => (seen.push((o as unknown as { tick: number }).tick), [{ t: 'evolve', side: 1 }]) };
    const bot0: BotController = { snapshotDelayTicks: 0, onTick: () => [{ t: 'buyMount', side: 0 }] };
    const loop = new MatchLoop(sim, [{ side: 1, controller: bot1 }, { side: 0, controller: bot0 }]);
    loop.step([{ t: 'retreat', side: 0 }]);
    loop.step([]);
    loop.step([]);
    expect(sim.got[0]).toEqual([
      { t: 'retreat', side: 0, tick: 1, seq: 1 },
      { t: 'buyMount', side: 0, tick: 1, seq: 2 },
      { t: 'evolve', side: 1, tick: 1, seq: 1 },
    ]);
    expect(sim.got[2]?.map((c) => `${c.side}:${c.seq}`)).toEqual(['0:4', '1:3']);
    // the delayed observation: the oldest while the ring fills, then the one from 2 ticks ago
    expect(seen).toEqual([0, 0, 0]);
    loop.step([]);
    expect(seen.at(-1)).toBe(1);
    expect(loop.commands).toHaveLength(9);
  });

  it('drops and counts a bot command for the other side', () => {
    const sim = stubSim();
    const cheat: BotController = { snapshotDelayTicks: 1, onTick: () => [{ t: 'retreat', side: 0 } as Command, { t: 'evolve', side: 1 }] };
    const loop = new MatchLoop(sim, [{ side: 1, controller: cheat }]);
    loop.step([]);
    expect(loop.droppedBotCommands).toBe(1);
    expect(sim.got[0]).toEqual([{ t: 'evolve', side: 1, tick: 1, seq: 1 }]);
  });

  it("relays the other side's emotes to bots that hear them", () => {
    const sim = stubSim(1);
    const heard: string[] = [];
    const bot = { snapshotDelayTicks: 1, onTick: () => [], hearEmote: (e: string, t: number) => heard.push(`${e}@${t}`) };
    const own = { snapshotDelayTicks: 1, onTick: () => [], hearEmote: (e: string) => heard.push(`own:${e}`) };
    const loop = new MatchLoop(sim, [{ side: 1, controller: bot }, { side: 0, controller: own }]);
    loop.step([{ t: 'emote', side: 0, emote: 'salute' }]);
    expect(heard).toEqual(['salute@1']);
    expect(loop.bots.map((b) => b.side)).toEqual([1, 0]);
  });
});
