/**
 * The leaderboard's own rules, pinned (BOARD-SLOTS; item 41 design 4.2-4.3): what `meta/board.ts boardRunSetup`
 * builds and what `dayResult` scores. The content hash does not cover the Daily's rules, the tiers, the Generals' War
 * Plans or the AI, so a change to any of them that moves these numbers must raise `BOARD_RULES_VERSION`: the server
 * and an open tab then name different game versions instead of checking one match two ways.
 */
import { describe, expect, it } from 'vitest';
import { botProfile, createBot } from '@/ai';
import type { MatchOutcome } from '@/contracts';
import { content } from '@/content';
import { MatchLoop } from '@/core';
import { BOARD_DIFFICULTIES, BOARD_RULES_VERSION, boardBotSeed, boardRunSetup, boardRunsOpen, boardVersionId, dayResult } from '@/meta/board';
import { META_FLAGS } from '@/meta';
import { dayFromKey, dayKeyOf } from '@/meta/time';
import { createSim } from '@/sim';
import { BOARD_BOTS } from '../board/setup';

const RAISE = 'a leaderboard rule changed: raise BOARD_RULES_VERSION in src/meta/board.ts, then update this pin';

/** One run: the AI at tier V leads Today's army on side 0 (the L0 autopilot), the opponent as the game creates it. */
function play(date: string, difficulty: (typeof BOARD_DIFFICULTIES)[number], nonce: number): { hash: number; tick: number; points: number } {
  const setup = boardRunSetup(content, BOARD_BOTS, date, difficulty, nonce);
  const sim = createSim(setup.config);
  const loop = new MatchLoop(sim, [
    { side: 1, controller: createBot(setup.profile, 1, boardBotSeed(setup.config.seed, 1), setup.config.content) },
    { side: 0, controller: createBot(botProfile(setup.config.content, { generalId: setup.armyGeneral, tier: 5 }), 0, boardBotSeed(setup.config.seed, 0), setup.config.content) },
  ]);
  while (!loop.ended && sim.state.tick < setup.maxTicks) loop.step([]);
  const o = sim.state.outcome as MatchOutcome;
  return { hash: sim.hash(), tick: sim.state.tick, points: dayResult(o, difficulty, setup.bellTick).points };
}

describe('leaderboard rules (BOARD-SLOTS)', () => {
  it('every leaderboard run plays Home, Field and Fort on both sides, in every age', () => {
    const start = dayFromKey('2027-01-01') as number;
    let loadouts = 0;
    for (let i = 0; i < 60; i += 1) {
      const date = dayKeyOf(start + i * 7);
      for (const d of BOARD_DIFFICULTIES) {
        const s = boardRunSetup(content, BOARD_BOTS, date, d, i);
        for (const side of s.config.sides) {
          for (const [age, l] of Object.entries(side.loadouts)) {
            loadouts += 1;
            expect([l?.powers.home ?? null, l?.powers.field ?? null, l?.fort ?? null].includes(null), `${date} ${d} ${side.label} ${age}`).toBe(false);
            expect(content.powers[l?.powers.home as string]?.slot).toBe('home');
            expect(content.powers[l?.powers.field as string]?.slot).toBe('field');
            expect(content.forts[l?.fort as string]?.age).toBe(age);
          }
        }
      }
    }
    expect(loadouts).toBeGreaterThan(60 * 3 * 2);
  });

  it("Today's army is the same at every difficulty (its forts at tier VIII)", () => {
    const at = (d: (typeof BOARD_DIFFICULTIES)[number]) => boardRunSetup(content, BOARD_BOTS, '2027-05-09', d, 3).config.sides[0].loadouts;
    expect(at('recruit')).toEqual(at('warlord'));
    expect(at('veteran')).toEqual(at('warlord'));
  });

  it('opens with the Field and Fort slots, not before', () => {
    const f = (flags: Record<string, boolean>) => boardRunsOpen({ flags } as never);
    expect(boardRunsOpen(null)).toBe(false);
    expect(f({})).toBe(false);
    expect(f({ [META_FLAGS.powerField]: true })).toBe(false);
    expect(f({ [META_FLAGS.fortSlot]: true })).toBe(false);
    expect(f({ [META_FLAGS.powerField]: true, [META_FLAGS.fortSlot]: true })).toBe(true);
  });

  it('names the game version with the board rules', () => {
    expect(BOARD_RULES_VERSION).toBe(2);
    expect(boardVersionId('ae96420f', '10.0.0')).toBe('ae96420f.10.0.0.b2');
  });

  it('pins six leaderboard runs and the points table', () => {
    const runs = [
      play('2027-02-03', 'recruit', 11),
      play('2027-08-19', 'recruit', 29),
      play('2027-03-14', 'veteran', 4),
      play('2027-11-02', 'veteran', 77),
      play('2027-06-21', 'warlord', 5),
      play('2027-12-30', 'warlord', 90),
    ];
    expect({ version: BOARD_RULES_VERSION, runs }, RAISE).toEqual({ version: BOARD_RULES_VERSION, runs: PINNED });
    const o = (winner: 0 | 1 | null, tick: number, mine: number, theirs: number) => ({ winner, reason: 'baseDestroyed', tick, baseHpBp: [mine, theirs] }) as unknown as MatchOutcome;
    const table = [
      dayResult(o(0, 10_800, 4_000, 0), 'warlord', 15_000).points,
      dayResult(o(0, 9_000, 8_000, 0), 'recruit', 15_000).points,
      dayResult(o(1, 12_000, 0, 3_000), 'veteran', 15_000).points,
      dayResult(o(null, 15_000, 2_000, 2_000), 'veteran', 15_000).points,
    ];
    expect(table, RAISE).toEqual([368, 220, 35, 40]);
  });
});

/** BOARD_RULES_VERSION 2 on content ae96420f, SIM_VERSION 10.1.0. */
const PINNED: { hash: number; tick: number; points: number }[] = [
  { hash: 2394709892, tick: 14220, points: 203 },
  { hash: 2565185780, tick: 11220, points: 225 },
  { hash: 2705483772, tick: 11523, points: 323 },
  { hash: 1345979376, tick: 14660, points: 258 },
  { hash: 2887005207, tick: 12980, points: 8 },
  { hash: 856792325, tick: 12015, points: 413 },
];
