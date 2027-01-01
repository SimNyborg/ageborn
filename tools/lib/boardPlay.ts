/**
 * Leaderboard runs played headless for the L0 tools (item 41 design 4.2 and 8.1; item 58 3.5): the pairings sweep
 * (`tools/boardSweep.ts`) and the Daily row (`tools/boardDaily.ts`).
 *
 * A run is built exactly as the board builds it (`meta/board.ts boardRunSetup`: the date's opponent General, modifier
 * and Today's army, L7 on both sides, the Field and Fort slots empty on both sides, the seed from the nonce) and stepped by the game's
 * own per-tick loop (`core/matchLoop`, as `BattleSession` and the server's verifier run it). The opponent on side 1
 * is created as the game creates it. Side 0, the player, is a pilot: the AI at a tier leading Today's army (the
 * design's "autopilot") or one of item 58's scripted players (`tools/proxies.ts`).
 *
 * Pure data in and out, so jobs cross worker threads (`boardWorker.ts`).
 */
import type { BotController, CompiledContent, MatchOutcome } from '../../src/contracts';
import { botFortCard, botProfile, createBot } from '../../src/ai';
import { content as gameContent, type Content, type DailyDifficulty } from '../../src/content';
import { MatchLoop } from '../../src/core';
import { boardBotSeed, boardDay, boardRunSetup, dayResult, type BoardBots, type BoardRunSetup } from '../../src/meta/board';
import { dayFromKey, dayKeyOf } from '../../src/meta/time';
import { createSim } from '../../src/sim';
import { createProxy, type ProxyId } from '../proxies';

/** The AI tables a run's setup needs, as the app and the server pass them. */
export const BOARD_BOTS: BoardBots = { botProfile: (c, o) => botProfile(c, o), botFortCard };

/** Who plays side 0. */
export type Pilot = { kind: 'bot'; tier: number } | { kind: 'proxy'; proxy: ProxyId };

export interface BoardJob {
  /** Position in the batch; results come back in this order. */
  id: number;
  date: string;
  difficulty: DailyDifficulty;
  nonce: number;
  pilot: Pilot;
}

export interface BoardJobResult {
  id: number;
  /** Today's army (side 0) and the opponent General (side 1). */
  army: string;
  opponent: string;
  /** 'w' the pilot won, 'l' lost, 'd' a draw; null when the run hit the hard cap without an outcome (never seen). */
  r: 'w' | 'l' | 'd' | null;
  reason: string | null;
  tick: number;
  /** Daily points (design 4.3) and the bases left, whole percent; 0 without an outcome. */
  points: number;
  base: number;
  foe: number;
}

/** `army>opponent`, the pairing key. */
export function pairingKey(army: string, opponent: string): string {
  return `${army}>${opponent}`;
}

/** Every ordered pairing of the Daily's Generals (Today's army is never the opponent's own): 8 Generals give 56. */
export function allPairings(t: Content = gameContent): { army: string; opponent: string; key: string }[] {
  const gs = t.dailyModifiers.challenge.generals;
  return gs.flatMap((army) => gs.filter((o) => o !== army).map((opponent) => ({ army, opponent, key: pairingKey(army, opponent) })));
}

/**
 * The dates on which each pairing comes up, over `days` days from `from` (a `YYYY-MM-DD` key). The sweep plays each
 * pairing on its own real dates, so every run is one a player could meet on the board (the date's modifier included).
 */
export function pairingDates(from: string, days: number, t: Content = gameContent): Map<string, string[]> {
  const start = dayFromKey(from);
  if (start === null) throw new Error(`boardPlay: bad date ${from}`);
  const out = new Map<string, string[]>(allPairings(t).map((p) => [p.key, []]));
  for (let d = start; d < start + days; d += 1) {
    const key = dayKeyOf(d);
    const day = boardDay(t, key);
    if (!day) continue;
    const list = out.get(pairingKey(day.army, day.opponent));
    if (list) list.push(key);
  }
  return out;
}

/** The pilot's controller for side 0: the AI General of Today's army at a tier, or a scripted player. */
export function pilotController(pilot: Pilot, setup: BoardRunSetup, content: CompiledContent): BotController {
  if (pilot.kind === 'bot') {
    return createBot(botProfile(content, { generalId: setup.armyGeneral, tier: pilot.tier }), 0, boardBotSeed(setup.config.seed, 0), content);
  }
  return createProxy(pilot.proxy, content, 0, setup.config.seed, setup.config.format);
}

/** Plays one leaderboard run to its end (or the hard cap) and scores it with the board's own points. */
export function playBoardJob(job: BoardJob, t: Content = gameContent): BoardJobResult {
  const setup = boardRunSetup(t, BOARD_BOTS, job.date, job.difficulty, job.nonce);
  const sim = createSim(setup.config);
  const opponent = createBot(setup.profile, 1, boardBotSeed(setup.config.seed, 1), setup.config.content);
  const loop = new MatchLoop(sim, [
    { side: 1, controller: opponent },
    { side: 0, controller: pilotController(job.pilot, setup, setup.config.content) },
  ]);
  while (!loop.ended && sim.state.tick < setup.maxTicks) loop.step([]);
  const o: MatchOutcome | null = sim.state.outcome;
  const base = { id: job.id, army: setup.armyGeneral, opponent: setup.opponentGeneral };
  if (!o) return { ...base, r: null, reason: null, tick: sim.state.tick, points: 0, base: 0, foe: 0 };
  const day = dayResult(o, job.difficulty, setup.bellTick);
  return { ...base, r: day.r, reason: day.why, tick: day.tick, points: day.points, base: day.base, foe: day.foe };
}

/** A nonce per seed index: spread over the 32-bit range, deterministic. */
export function nonceFor(i: number, salt = 0): number {
  return (Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
}
