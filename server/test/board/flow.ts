/** Helpers for tests that play real runs through the routes. */
import type { Command } from '@/contracts';
import { engine } from '../../shared/engine';
import { recordRun, type RecordedRun } from '../l0/runs';
import { Client, newSecret, type World } from './world';

export const DATE = '2027-01-10';
/** Noon UTC on DATE: DATE and the day before are open. */
export const NOON = Date.UTC(2027, 0, 10, 12);

export interface Started {
  attempt: string;
  token: string;
  nonce: number;
  startedAt: number;
  deadline: number;
  publicId: string;
}

export async function join(
  c: Client,
  seed: number,
  a = 'flint',
  b = 'bison',
): Promise<{
  secret: string;
  publicId: string;
  body: Record<string, unknown>;
}> {
  const secret = newSecret(seed);
  const r = await c.post('/v1/join', { secret, a, b });
  if (r.status !== 200) throw new Error(`join: ${JSON.stringify(r.body)}`);
  return { secret, publicId: r.body.publicId as string, body: r.body };
}

export async function start(
  c: Client,
  secret: string,
  difficulty = 'veteran',
  date = DATE,
): Promise<Started & { status: number; body: Record<string, unknown> }> {
  const r = await c.post('/v1/run/start', {
    secret,
    date,
    difficulty,
    contentHash: engine.content.hash,
  });
  return { status: r.status, body: r.body, ...(r.body as unknown as Started) };
}

/** Plays the run the server dealt, with an autopilot at `tier` on the player's side. */
export function play(s: Started, difficulty = 'veteran', tier = 5, o: { retreatAt?: number | null; date?: string } = {}): RecordedRun {
  return recordRun(engine, o.date ?? DATE, difficulty as never, s.nonce, tier, {
    retreatAt: o.retreatAt ?? null,
    emoteEvery: 600,
  });
}

/** The end body for a recorded run (optionally edited). */
export function endBody(s: Started, run: RecordedRun, edit: Partial<{ commands: unknown; hash: number; outcome: unknown }> = {}): object {
  return {
    attempt: s.attempt,
    token: s.token,
    commands: edit.commands ?? run.commands,
    claim: {
      hash: edit.hash ?? run.claim.finalHash,
      outcome: edit.outcome ?? run.claim.outcome,
    },
  };
}

/** Moves the clock to a plausible end time for the run (the game time at 1.5x). */
export function finishAt(w: World, s: Started, run: RecordedRun): void {
  w.now = s.startedAt + Math.round((run.claim.ticks * 50) / 1.5);
}

export type { Command };
