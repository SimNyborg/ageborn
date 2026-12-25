/**
 * L0 (item 41 design 8.1): records leaderboard runs and checks them with the server's verifier. The same code runs in
 * Node and in a browser page (bundled by `l0.ts`), so a run recorded in one engine can be checked in another.
 *
 * A recorded run stands in for a player: the game's own loop (`core/matchLoop`, as `BattleSession` runs it) plays the
 * board run's opponent on side 1, and an AI autopilot plays side 0 "as the player", plus player-only commands the AI
 * never sends (emotes on a timer, a Retreat in some runs). Only side 0's commands are kept: that is what a client
 * submits. The verifier then rebuilds the match itself and must reach the same final hash and outcome.
 */
import type { Command, MatchOutcome, TimedCommand } from '@/contracts';
import type { DailyDifficulty } from '@/content';
import { MatchLoop } from '@/core';
import { BoardCheck, boardOpponent, boardRunSetup, botSeed, verifyBoardRun, type BoardEngine, type TickedCommand } from '../../shared/boardRun';

export interface RecordedRun {
  date: string;
  difficulty: DailyDifficulty;
  nonce: number;
  /** The player's (side 0) commands as a client submits them: tick + the bare command. */
  commands: [number, Command][];
  claim: { outcome: MatchOutcome | null; finalHash: number; ticks: number };
  /** Autopilot tier that played side 0 (for the record). */
  pilotTier: number;
}

export interface RecordOptions {
  dates: string[];
  difficulty?: DailyDifficulty;
  pilotTiers?: number[];
  /** Every this many runs, the player retreats at a tick (a Retreat ends the run as a loss). */
  retreatEvery?: number;
  /** The player emotes every this many ticks (A7.2: the opponent may answer). */
  emoteEvery?: number;
  startNonce?: number;
}

const DIFFS: DailyDifficulty[] = ['recruit', 'veteran', 'warlord'];

/** Records `n` runs: dates and difficulties cycle; nonces count up from `startNonce`. */
export function recordRuns(e: BoardEngine, n: number, o: RecordOptions): RecordedRun[] {
  const out: RecordedRun[] = [];
  const pilots = o.pilotTiers ?? [3, 5, 7, 9];
  for (let i = 0; i < n; i += 1) {
    const date = o.dates[i % o.dates.length] as string;
    const difficulty = o.difficulty ?? (DIFFS[i % 3] as DailyDifficulty);
    const nonce = ((o.startNonce ?? 1000) + i * 7919) >>> 0;
    const pilotTier = pilots[i % pilots.length] as number;
    out.push(recordRun(e, date, difficulty, nonce, pilotTier, {
      retreatAt: o.retreatEvery && i % o.retreatEvery === o.retreatEvery - 1 ? 2400 + ((i * 131) % 6000) : null,
      emoteEvery: o.emoteEvery ?? 600,
    }));
  }
  return out;
}

export function recordRun(e: BoardEngine, date: string, difficulty: DailyDifficulty, nonce: number, pilotTier: number, o: { retreatAt: number | null; emoteEvery: number }): RecordedRun {
  const setup = boardRunSetup(e, date, difficulty, nonce);
  const sim = e.createSim(setup.config);
  const pilot = e.createBot(e.botProfile(setup.config.content, { generalId: setup.armyGeneral, tier: pilotTier }), 0, botSeed(setup.config.seed, 0), setup.config.content);
  const loop = new MatchLoop(sim, [
    { side: 1, controller: boardOpponent(e, setup) },
    { side: 0, controller: pilot },
  ]);
  const emotes = ['salute', 'thumbsUp', 'laugh', 'gg'] as const;
  while (!loop.ended && sim.state.tick < setup.maxTicks) {
    const next = sim.state.tick + 1;
    const human: Command[] = [];
    if (o.emoteEvery > 0 && next % o.emoteEvery === 0) human.push({ t: 'emote', side: 0, emote: emotes[(next / o.emoteEvery) % emotes.length] as string } as Command);
    if (o.retreatAt !== null && next === o.retreatAt) human.push({ t: 'retreat', side: 0 });
    loop.step(human);
  }
  const commands: [number, Command][] = loop.commands
    .filter((c) => c.side === 0)
    .map((c: TimedCommand) => {
      const { tick, seq: _seq, ...cmd } = c;
      return [tick, cmd as Command];
    });
  return { date, difficulty, nonce, commands, claim: { outcome: sim.state.outcome, finalHash: sim.hash(), ticks: sim.state.tick }, pilotTier };
}

export function tickedOf(run: RecordedRun): TickedCommand[] {
  return run.commands.map(([tick, cmd]) => ({ tick, cmd }));
}

export interface CheckLine {
  i: number;
  ok: boolean;
  hash: number;
  claimHash: number;
  ticks: number;
  outcome: MatchOutcome | null;
}

/** Checks every run with the verifier; `ok` = same final hash, outcome and tick as recorded. */
export function checkRuns(e: BoardEngine, runs: readonly RecordedRun[]): CheckLine[] {
  return runs.map((r, i) => {
    const res = verifyBoardRun(e, boardRunSetup(e, r.date, r.difficulty, r.nonce), tickedOf(r));
    const o = res.outcome;
    const c = r.claim.outcome;
    const same = o !== null && c !== null && o.winner === c.winner && o.reason === c.reason && o.tick === c.tick;
    return { i, ok: same && res.finalHash === r.claim.finalHash, hash: res.finalHash, claimHash: r.claim.finalHash, ticks: res.ticks, outcome: o };
  });
}

/** Ticks a check runs in a slice of `sliceTicks`, for the sliced fallback's request count (design 5.4 branch 2). */
export function slicesFor(e: BoardEngine, r: RecordedRun, sliceTicks: number): number {
  const c = new BoardCheck(boardRunSetup(e, r.date, r.difficulty, r.nonce), e, tickedOf(r));
  let n = 0;
  while (!c.run(sliceTicks)) n += 1;
  return n + 1;
}
