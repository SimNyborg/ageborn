/**
 * A Daily leaderboard run played by the game is the run the board server re-simulates (queue item 41, design 5.4):
 * the browser's battle (session, real sim, real AI, the player's side played by the autopilot standing in for a person,
 * emotes and a Retreat) produces a command list whose side-0 half, replayed the way the server's verifier does
 * (`server/shared/boardRun.ts BoardCheck`: the builder's config, the opponent's bot, the player's commands injected at
 * their ticks), reaches the same final hash and outcome. Cosmetic dressing (names, the player's look) changes nothing.
 */
import { describe, expect, it } from 'vitest';
import { botProfile, createBot } from '@/ai';
import type { Command, OpponentSpec, SaveDoc } from '@/contracts';
import { content } from '@/content';
import { FixedClock } from '@/contracts/fakes/clock';
import { InMemorySaveStore } from '@/contracts/fakes/saveStore';
import { MatchLoop } from '@/core';
import { boardBotSeed, boardRunSetup, runSeed, todaysArmy } from '@/meta/board';
import { createMeta, META_FLAGS } from '@/meta';
import { createSim } from '@/sim';
import { createBattle } from '../battle';
import { BOARD_BOTS, boardMatchSetup, practiceDailySetup } from '../board/setup';
import type { BoardTicket } from '../matchSetup';
import { buildServices, DEFAULT_CHOICE } from '../services';

const clock = new FixedClock();
const meta = createMeta(content);
const fresh = meta.newSave(content, clock, 42);
const save: SaveDoc = { ...fresh, matchesPlayed: 40, flags: { ...fresh.flags, [META_FLAGS.ladderPlayed]: true } };

function ticket(date: string, difficulty: BoardTicket['difficulty'], nonce: number): BoardTicket {
  const s = boardRunSetup(content, BOARD_BOTS, date, difficulty, nonce);
  return { attempt: `att-${nonce}`, token: 'tok', nonce, seed: s.config.seed, date, difficulty, deadline: 0 };
}

function spec(): OpponentSpec {
  return meta.pickOpponent(save, 'daily', content, clock, {});
}

/** The server's re-simulation, step for step (BoardCheck.run). */
function verify(date: string, difficulty: BoardTicket['difficulty'], nonce: number, commands: [number, Command][]) {
  const s = boardRunSetup(content, BOARD_BOTS, date, difficulty, nonce);
  const sim = createSim(s.config);
  const loop = new MatchLoop(sim, [{ side: 1, controller: createBot(s.profile, 1, boardBotSeed(s.config.seed, 1), s.config.content) }]);
  let i = 0;
  while (!loop.ended && sim.state.tick < s.maxTicks) {
    const t = sim.state.tick + 1;
    const human: Command[] = [];
    while (i < commands.length && commands[i]![0] <= t) {
      if (commands[i]![0] === t) human.push(commands[i]![1]);
      i += 1;
    }
    loop.step(human);
  }
  return { hash: sim.hash(), outcome: sim.state.outcome };
}

describe('a leaderboard run (item 41)', () => {
  const runs: { date: string; difficulty: BoardTicket['difficulty']; nonce: number; retreatAt?: number }[] = [
    { date: '2027-03-14', difficulty: 'veteran', nonce: 7 },
    { date: '2027-03-15', difficulty: 'warlord', nonce: 99, retreatAt: 3_000 },
    { date: '2027-04-02', difficulty: 'recruit', nonce: 123_456 },
  ];

  for (const r of runs) {
    it(`played by the game re-simulates to the same hash (${r.date} ${r.difficulty}${r.retreatAt ? ', Retreat' : ''})`, async () => {
      const base = await buildServices({ choice: DEFAULT_CHOICE, clock });
      const services = { ...base, meta, saveStore: new InMemorySaveStore() };
      const t = ticket(r.date, r.difficulty, r.nonce);
      const setup = boardMatchSetup(content, save, t, spec(), 'Madame Tempest');
      expect(setup.board).toEqual(t);
      expect(setup.config.sides[0].label).toBe(save.profile.name);
      const battle = createBattle(services, setup, { save, autopilot: true, hints: false });
      expect(battle.session.live).toBe(true);
      expect(battle.session.freeTempo).toBe(true);
      expect(battle.live).toBeNull();
      battle.session.start();
      // a person's own commands: an emote now and then, and in one run a Retreat
      for (let tick = 0; tick < 20_000 && !battle.session.result; tick += 60) {
        if (tick % 600 === 0) battle.session.issue({ t: 'emote', side: 0, emote: 'salute' } as Command);
        if (r.retreatAt && tick >= r.retreatAt) battle.session.issue({ t: 'retreat', side: 0 });
        battle.session.fastForward(60);
      }
      const res = battle.session.result;
      expect(res, 'the run ended').not.toBeNull();
      const replay = res!.replay;
      const mine: [number, Command][] = replay.commands
        .filter((c) => c.side === 0)
        .map((c) => {
          const { tick, seq: _seq, ...cmd } = c;
          return [tick, cmd as Command];
        });
      expect(mine.length).toBeGreaterThan(5);
      const v = verify(r.date, r.difficulty, r.nonce, mine);
      expect(v.hash).toBe(replay.finalHash);
      expect(v.outcome).toEqual(replay.result);
      if (r.retreatAt) expect(replay.result.reason).toBe('retreat');
      battle.dispose();
    }, 60_000);
  }

  it('refuses a ticket whose seed the builder does not reach (another game version)', () => {
    const t = { ...ticket('2027-03-14', 'veteran', 7), seed: 1 };
    expect(() => boardMatchSetup(content, save, t, spec(), 'X')).toThrow(/another game version/);
  });

  it('a run of the same date and difficulty differs only by its seed; the opponent never makes rookie mistakes', () => {
    const a = boardMatchSetup(content, save, ticket('2027-03-14', 'veteran', 1), spec(), 'X');
    const b = boardMatchSetup(content, save, ticket('2027-03-14', 'veteran', 2), spec(), 'X');
    expect(a.config.seed).not.toBe(b.config.seed);
    expect(a.config.sides[0].loadouts).toEqual(b.config.sides[0].loadouts);
    expect(a.brain.kind === 'general' && a.brain.profile.mistakeBonusBp).toBe(0);
    expect(a.opponent.disclosures).not.toContain('app.disclosure.rookie');
    // the player's War Plan never reaches the match: Today's army does
    const s = boardRunSetup(content, BOARD_BOTS, '2027-03-14', 'veteran', 1);
    expect(a.config.sides[0].loadouts).toEqual(s.config.sides[0].loadouts);
    expect(s.armyGeneral).toBe(todaysArmy(content, s.draw));
    expect(a.config.seed).toBe(runSeed(s.draw.dailySeed, 1));
  });

  it("the practice Daily with the board on keeps the day's seed and leads Today's army", () => {
    const p = practiceDailySetup(content, save, '2027-03-14', 'veteran', spec(), 'X');
    const s = boardRunSetup(content, BOARD_BOTS, '2027-03-14', 'veteran', 0);
    expect(p?.config.seed).toBe(s.draw.matchSeed);
    expect(p?.config.sides[0].loadouts).toEqual(s.config.sides[0].loadouts);
    expect(p?.board).toBeUndefined();
    expect(botProfile).toBeTypeOf('function');
  });
});
