/**
 * The Daily as the leaderboard plays it (queue item 41, design 4.1-4.2): a leaderboard run's `MatchSetup`, built from
 * the server's ticket with the game's one builder (`meta/board.ts boardRunSetup`, which the server's verifier calls
 * too), and the practice Daily with Today's army while the leaderboard is on.
 *
 * Only cosmetic things are added to the builder's config: the names on the nameplates and the player's base look
 * (`SideConfig.look`, which the sim ignores). Everything the sim reads is exactly what the server re-simulates.
 */
import { botFortCard, botProfile } from '@/ai';
import type { CompiledContent, OpponentSpec, SaveDoc } from '@/contracts';
import type { Content, DailyDifficulty } from '@/content';
import { boardDay, boardRunSetup, type BoardBots, type BoardRunSetup } from '@/meta/board';
import { ROOKIE_DISCLOSURE_KEY } from '@/meta/matchmaking';
import { matchSetupFor, playerSide, type BoardTicket, type MatchSetup } from '../matchSetup';

/** The AI tables the builder needs: the real AI's. */
export const BOARD_BOTS: BoardBots = {
  botProfile: (c, o) => botProfile(c, o),
  botFortCard,
};

/** The spec VS showed (the day's General at the tier), re-pointed at the board's own match. */
function boardOpponent(spec: OpponentSpec, run: BoardRunSetup): OpponentSpec {
  return {
    ...spec,
    generalId: run.opponentGeneral,
    tier: run.tier,
    seed: run.config.seed,
    format: run.config.format,
    side: run.config.sides[1],
    modifiers: [...(run.config.modifiers ?? [])],
    disclosures: spec.disclosures.filter((d) => d !== ROOKIE_DISCLOSURE_KEY),
  };
}

function dress(save: SaveDoc | null, content: CompiledContent, run: BoardRunSetup, opponentLabel: string): BoardRunSetup['config'] {
  const me = playerSide(save, content);
  const [mine, theirs] = run.config.sides;
  return {
    ...run.config,
    sides: [
      { ...mine, label: me.label, ...(me.look ? { look: me.look } : {}) },
      { ...theirs, label: opponentLabel },
    ],
  };
}

/**
 * A leaderboard run's setup. Throws when the server's seed disagrees with the builder's (the server runs another
 * game version: the run could never be checked, so it must not start).
 */
export function boardMatchSetup(
  content: CompiledContent,
  save: SaveDoc | null,
  ticket: BoardTicket,
  spec: OpponentSpec,
  opponentLabel: string,
): MatchSetup {
  const run = boardRunSetup(content as Content, BOARD_BOTS, ticket.date, ticket.difficulty, ticket.nonce);
  if (run.config.seed !== ticket.seed >>> 0) throw new Error('board: the server dealt a run for another game version');
  const base = matchSetupFor(save, boardOpponent(spec, run), 'daily', content, {
    opponentLabel,
  });
  return {
    ...base,
    config: dress(save, content, run, opponentLabel),
    opponent: boardOpponent(spec, run),
    brain: { kind: 'general', profile: run.profile },
    script: null,
    board: { ...ticket },
  };
}

/**
 * The practice Daily while the leaderboard is on (design 4.2: "Practice runs use Today's army too, so the Daily has
 * one rule. They keep the day's seed"). With the leaderboard off the Daily is exactly as it always was.
 */
export function practiceDailySetup(
  content: CompiledContent,
  save: SaveDoc | null,
  date: string,
  difficulty: DailyDifficulty,
  spec: OpponentSpec,
  opponentLabel: string,
): MatchSetup | null {
  const day = boardDay(content as Content, date);
  if (!day) return null;
  const built = boardRunSetup(content as Content, BOARD_BOTS, date, difficulty, 0);
  const run: BoardRunSetup = {
    ...built,
    config: { ...built.config, seed: day.draw.matchSeed },
  };
  const base = matchSetupFor(save, boardOpponent(spec, run), 'daily', content, {
    opponentLabel,
  });
  return {
    ...base,
    config: dress(save, content, run, opponentLabel),
    opponent: boardOpponent(spec, run),
    brain: { kind: 'general', profile: run.profile },
    script: null,
  };
}
