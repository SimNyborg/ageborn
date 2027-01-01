/**
 * The game version this server build ships with (design 5.9). `engine` is the raw sim/AI/content trio the verifier
 * needs; `version` wraps it with the setup and the check, so a server can hold two versions side by side (the
 * previous release's `version` is the same module bundled against that release's `src/`, `scripts/prev-engine.mjs`).
 */
import { botFortCard, botProfile, createBot } from '@/ai';
import { content } from '@/content';
import { createSim, SIM_VERSION } from '@/sim';
import type { DailyDifficulty } from '@/content';
import { boardVersionId } from '@/meta/board';
import { BoardCheck, boardRunSetup, type BoardEngine, type BoardRunSetup, type TickedCommand } from './boardRun';

export const engine: BoardEngine = {
  content,
  simVersion: SIM_VERSION,
  createSim,
  createBot,
  botProfile: (c, o) => botProfile(c, o),
  botFortCard,
};

/** One game version as the board server uses it. */
export interface VersionEngine {
  /** What a run names its game by: `<contentHash>.<SIM_VERSION>.b<BOARD_RULES_VERSION>` (content numbers, sim rules, board rules). */
  readonly id: string;
  readonly contentHash: string;
  readonly simVersion: string;
  setup(date: string, difficulty: DailyDifficulty, nonce: number): BoardRunSetup;
  check(setup: BoardRunSetup, commands: readonly TickedCommand[]): BoardCheck;
}

export const version: VersionEngine = {
  id: boardVersionId(content.hash, SIM_VERSION),
  contentHash: content.hash,
  simVersion: SIM_VERSION,
  setup: (d, f, n) => boardRunSetup(engine, d, f, n),
  check: (s, c) => new BoardCheck(s, engine, c),
};
