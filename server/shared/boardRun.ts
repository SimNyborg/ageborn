/**
 * The leaderboard run's re-simulation (item 41 design 5.4).
 *
 * The server never takes a match config, a War Plan or a bot command from the client. It builds the whole match
 * itself from (content, date, difficulty, nonce) with the game's own builder (`meta/board.ts boardRunSetup`, which the
 * browser calls too, so there is exactly one builder), creates the opponent's bot exactly as the game does
 * (`app/battle.ts opponentController`: `createBot(profile, 1, botSeed(seed, 1), content)`), and steps the same per-tick
 * loop as the browser's `BattleSession` (`core/matchLoop`), injecting only the player's own commands at their ticks.
 */
import type { AgeId, BotController, BotProfile, CardId, Command, CompiledContent, MatchConfig, MatchOutcome, Sim, TimedCommand } from '@/contracts';
import type { Content, DailyDifficulty } from '@/content';
import { MatchLoop } from '@/core';
import { boardBotSeed, boardRunSetup as metaBoardRunSetup, BOARD_DIFFICULTIES, runSeed, todaysArmy, type BoardRunSetup } from '@/meta/board';

export { runSeed, todaysArmy, type BoardRunSetup };

/** One version of the game the server can check runs of: its content, sim and AI (design 5.9 bundles two). */
export interface BoardEngine {
  readonly content: Content;
  readonly simVersion: string;
  createSim(cfg: MatchConfig): Sim;
  createBot(profile: BotProfile, side: 0 | 1, seed: number, content: CompiledContent): BotController;
  botProfile(content: CompiledContent, o: { generalId: string; tier: number }): BotProfile;
  botFortCard(content: CompiledContent, age: AgeId, o: { generalId: string; tier: number }): CardId | null;
}

export const DIFFICULTIES: readonly DailyDifficulty[] = BOARD_DIFFICULTIES;

/** A7.2: "The bot RNG is seeded from hash(matchSeed, side)" (the same as `app/battle.ts botSeed`). */
export const botSeed = boardBotSeed;

/** The run's whole setup, built by the game's own builder with this engine's AI tables. */
export function boardRunSetup(e: BoardEngine, date: string, difficulty: DailyDifficulty, nonce: number): BoardRunSetup {
  return metaBoardRunSetup(e.content, e, date, difficulty, nonce);
}

/** The opponent's controller, built as the game builds it (`opponentController`). */
export function boardOpponent(e: BoardEngine, s: BoardRunSetup): BotController {
  return e.createBot(s.profile, 1, botSeed(s.config.seed, 1), s.config.content);
}

/** A player command at its tick (the run's submission, already rebuilt from the whitelist). */
export type TickedCommand = { tick: number; cmd: Command };

export interface CheckResult {
  /** Null when the sim reached `maxTicks` without an outcome (never for a real run). */
  outcome: MatchOutcome | null;
  finalHash: number;
  ticks: number;
  /** The opponent's commands in the re-simulation (the submitted ones are never used). */
  botCommands: number;
  /** The player's commands the loop injected. */
  playerCommands: number;
}

/**
 * One re-simulation, steppable in slices (design 5.4 branch 2 keeps it in memory between slices). `run(n)` steps at
 * most `n` ticks and returns true once the match has ended (or hit `maxTicks`).
 */
export class BoardCheck {
  private readonly loop: MatchLoop;
  private next = 0;
  private injected = 0;

  constructor(
    readonly setup: BoardRunSetup,
    e: BoardEngine,
    private readonly commands: readonly TickedCommand[],
  ) {
    const sim = e.createSim(setup.config);
    this.loop = new MatchLoop(sim, [{ side: 1, controller: boardOpponent(e, setup) }]);
  }

  get done(): boolean {
    return this.loop.ended || this.loop.sim.state.tick >= this.setup.maxTicks;
  }

  get tick(): number {
    return this.loop.sim.state.tick;
  }

  run(maxSteps: number = Number.MAX_SAFE_INTEGER): boolean {
    let n = 0;
    while (!this.done && n < maxSteps) {
      const t = this.loop.sim.state.tick + 1;
      const human: Command[] = [];
      // commands are sorted by tick; any before this tick were skipped by validation (never reached here)
      while (this.next < this.commands.length && (this.commands[this.next] as TickedCommand).tick <= t) {
        const c = this.commands[this.next] as TickedCommand;
        if (c.tick === t) human.push(c.cmd);
        this.next += 1;
      }
      this.injected += human.length;
      this.loop.step(human);
      n += 1;
    }
    return this.done;
  }

  result(): CheckResult {
    const sim = this.loop.sim;
    const botCommands = this.loop.commands.filter((c: TimedCommand) => c.side === 1).length;
    return { outcome: sim.state.outcome, finalHash: sim.hash(), ticks: sim.state.tick, botCommands, playerCommands: this.injected };
  }
}

/** Re-simulates a whole run in one go (design 5.4 branch 1). */
export function verifyBoardRun(e: BoardEngine, setup: BoardRunSetup, commands: readonly TickedCommand[]): CheckResult {
  const c = new BoardCheck(setup, e, commands);
  c.run();
  return c.result();
}
