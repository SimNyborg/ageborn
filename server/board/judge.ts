/**
 * What a checked run becomes (item 41 design 4.6): listed, held (never with a wrong result) or practice.
 *
 * - The server's re-simulation is the result; a claimed outcome is never used.
 * - The claimed final hash must equal the server's, else the run is held ("could not be checked": a determinism bug
 *   or an edit).
 * - Real time: the end arrives no earlier than the game time at 2x minus 5 s (else held) and no later than the game
 *   time at 1x plus 10 minutes (else practice: the run is valid but its end came too late to count).
 * - Plausible input, else held.
 */
import type { CheckOutput, EndResult } from './api';
import { implausible } from './commands';
import { dayResult, type Difficulty } from './points';
import { EARLY_SLACK_MS, LATE_SLACK_MS, TICK_MS } from './rules';
import type { TickedCommand } from '../shared/boardRun';

export interface JudgeInput {
  difficulty: Difficulty;
  out: CheckOutput;
  claimHash: number;
  commands: readonly TickedCommand[];
  startedAt: number;
  endedAt: number;
}

export function judge(i: JudgeInput): EndResult {
  const o = i.out.outcome;
  if (!o) return { status: 'held', hold: 'noEnd' };
  const result = dayResult(o, i.difficulty, i.out.bellTick);
  if (i.claimHash >>> 0 !== i.out.finalHash >>> 0) return { status: 'held', hold: 'mismatch', result };
  const gameMs = o.tick * TICK_MS;
  if (i.endedAt < i.startedAt + gameMs / 2 - EARLY_SLACK_MS) return { status: 'held', hold: 'early', result };
  if (i.endedAt > i.startedAt + gameMs + LATE_SLACK_MS) return { status: 'practice', result };
  const odd = implausible(i.commands);
  if (odd) return { status: 'held', hold: odd, result };
  return { status: 'listed', result };
}
