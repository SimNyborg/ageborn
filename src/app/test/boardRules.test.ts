/**
 * The leaderboard's own rules, pinned (BOARD-SLOTS; item 41 design 4.2-4.3): what `meta/board.ts boardRunSetup`
 * builds and what `dayResult` scores. The content hash does not cover the Daily's rules, the tiers, the Generals' War
 * Plans or the AI, so a change to any of them that moves these numbers must raise `BOARD_RULES_VERSION`: the server
 * and an open tab then name different game versions instead of checking one match two ways.
 */
import { describe, expect, it } from 'vitest';
import { botProfile, createBot } from '@/ai';
import type { MatchOutcome } from '@/contracts';
import { content, type Content } from '@/content';
import { mintContentFor } from '@/content/mint';
import { MatchLoop } from '@/core';
import { BOARD_DIFFICULTIES, BOARD_RULES_VERSION, boardBotSeed, boardDay, boardRunSetup, boardRunsOpen, boardVersionId, dayResult } from '@/meta/board';
import { META_FLAGS } from '@/meta';
import { dayFromKey, dayKeyOf } from '@/meta/time';
import { createSim, SIM_VERSION } from '@/sim';
import { fnv1a32 } from '@/core';
import { BOARD_BOTS } from '../board/setup';

const RAISE = 'the same game version builds or scores leaderboard runs differently: raise BOARD_RULES_VERSION in src/meta/board.ts (or SIM_VERSION, if the sim changed), then add a pin for the new id';
const MOVED = 'the game version moved (content hash, SIM_VERSION or BOARD_RULES_VERSION): add a pin for the new id';
/** The id a run names; the pins are keyed by it. */
const ID = boardVersionId(content.hash, SIM_VERSION);

/**
 * A digest of every setup the board builds over a year of dates at the three difficulties (the content itself left
 * out: the hash covers it). It sees a change to a War Plan, the Daily's table, a tier, the AI's profiles or Fort cards.
 */
function setupDigest(t: Content = content): number {
  const start = dayFromKey('2027-01-01') as number;
  let h = 0;
  for (let i = 0; i < 366; i += 1) {
    const date = dayKeyOf(start + i);
    for (const d of BOARD_DIFFICULTIES) {
      const s = boardRunSetup(t, BOARD_BOTS, date, d, i);
      const { content: _c, ...config } = s.config;
      h = fnv1a32(`${h}:${JSON.stringify({ ...s, config })}`);
    }
  }
  return h;
}

/**
 * Six played runs, two per difficulty, on dates chosen so that every Daily General (as the army or the opponent) and
 * every modifier plays at least once: the only part that sees a change in the AI's play.
 */
const RUNS: readonly [string, (typeof BOARD_DIFFICULTIES)[number], number][] = [
  ['2027-07-11', 'recruit', 11],
  ['2027-08-11', 'recruit', 29],
  ['2027-12-19', 'veteran', 4],
  ['2027-01-15', 'veteran', 77],
  ['2027-07-17', 'warlord', 5],
  ['2027-11-03', 'warlord', 90],
];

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

  it("Today's army is the same at every difficulty, on every date, also with the Mint's content", () => {
    // the army's Fort tier (VIII) only picks the kind of fort; today every tier gives the same cards
    for (const t of [content, mintContentFor()]) {
      const start = dayFromKey('2027-01-01') as number;
      for (let i = 0; i < 366; i += 1) {
        const date = dayKeyOf(start + i);
        const at = (d: (typeof BOARD_DIFFICULTIES)[number]) => boardRunSetup(t, BOARD_BOTS, date, d, 3).config.sides[0].loadouts;
        const w = at('warlord');
        expect(at('recruit'), date).toEqual(w);
        expect(at('veteran'), date).toEqual(w);
      }
    }
  }, 120_000);

  it('opens with the Field and Fort slots, not before', () => {
    const f = (flags: Record<string, boolean>) => boardRunsOpen({ flags } as never);
    expect(boardRunsOpen(null)).toBe(false);
    expect(f({})).toBe(false);
    expect(f({ [META_FLAGS.powerField]: true })).toBe(false);
    expect(f({ [META_FLAGS.fortSlot]: true })).toBe(false);
    expect(f({ [META_FLAGS.powerField]: true, [META_FLAGS.fortSlot]: true })).toBe(true);
  });

  it('names the game version with the board rules', () => {
    expect(BOARD_RULES_VERSION).toBe(4);
    expect(boardVersionId('ae96420f', '10.0.0')).toBe('ae96420f.10.0.0.b4');
  });

  it('pins every setup of a year, six played runs and the points table, keyed by the game version', () => {
    const covered = RUNS.map(([date]) => boardDay(content, date));
    expect(new Set(covered.flatMap((d) => [d?.army, d?.opponent])).size, 'every Daily General plays').toBe(content.dailyModifiers.challenge.generals.length);
    expect(new Set(covered.map((d) => d?.draw.modifier)).size, 'every modifier plays').toBe(content.dailyModifiers.order.length);
    const measured = { digest: setupDigest(), runs: RUNS.map(([date, d, nonce]) => play(date, d, nonce)) };
    const pin = PINS[ID];
    expect(pin, `${MOVED} (${ID}): ${JSON.stringify(measured)}`).toBeDefined();
    expect(measured, RAISE).toEqual(pin);
    const o = (winner: 0 | 1 | null, tick: number, mine: number, theirs: number) => ({ winner, reason: 'baseDestroyed', tick, baseHpBp: [mine, theirs] }) as unknown as MatchOutcome;
    const table = [
      dayResult(o(0, 10_800, 4_000, 0), 'warlord', 15_000).points,
      dayResult(o(0, 9_000, 8_000, 0), 'recruit', 15_000).points,
      dayResult(o(1, 12_000, 0, 3_000), 'veteran', 15_000).points,
      dayResult(o(null, 15_000, 2_000, 2_000), 'veteran', 15_000).points,
    ];
    expect(table, RAISE).toEqual([368, 220, 35, 40]);
  }, 120_000);
});

/** Pins by game version id (`<content hash>.<SIM_VERSION>.b<BOARD_RULES_VERSION>`): the setup digest and the six runs. */
const PINS: Record<string, { digest: number; runs: { hash: number; tick: number; points: number }[] }> = {
  // MERGE15 push 57 ruling 4 (2027-01-02): the bots' lane powers count only enemies over a quarter of their HP and wait
  // while an own harmful cast still acts; runs 2 and 4 move (the setups do not).
  'ae96420f.10.1.0.b4': {
    digest: 2747521743,
    runs: [
      { hash: 3673243944, tick: 5762, points: 262 },
      { hash: 2981976428, tick: 5027, points: 266 },
      { hash: 2512543533, tick: 7850, points: 0 },
      { hash: 2667451534, tick: 14560, points: 10 }, // with the reload rate counted once in that wait (R12 review), before b4 was live
      { hash: 4013112938, tick: 10640, points: 429 },
      { hash: 2630831278, tick: 13800, points: 0 },
    ],
  },
  // TOP-TIERS 2a (2027-01-02): tiers VIII-X build one base turret on spare gold; the two runs against a tier VIII-X
  // opponent move (the setups do not).
  'ae96420f.10.1.0.b3': {
    digest: 2747521743,
    runs: [
      { hash: 3673243944, tick: 5762, points: 262 },
      { hash: 1545264363, tick: 6794, points: 255 },
      { hash: 2512543533, tick: 7850, points: 0 },
      { hash: 3099328804, tick: 15000, points: 240 },
      { hash: 4013112938, tick: 10640, points: 429 },
      { hash: 2630831278, tick: 13800, points: 0 },
    ],
  },
  'ae96420f.10.1.0.b2': {
    digest: 2747521743,
    runs: [
      { hash: 3673243944, tick: 5762, points: 262 },
      { hash: 1545264363, tick: 6794, points: 255 },
      { hash: 2512543533, tick: 7850, points: 0 },
      { hash: 3099328804, tick: 15000, points: 240 },
      { hash: 4022580180, tick: 12300, points: 382 },
      { hash: 3795525235, tick: 15000, points: 22 },
    ],
  },
};
