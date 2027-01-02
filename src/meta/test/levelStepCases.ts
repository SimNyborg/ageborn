/**
 * The seeded matchmaking calls the level step's switch tests share (item 58 change 3 step 6, branch level-step):
 * 1,000 Ladder saves spread over every arena, MMR from 500 to 2,000, card levels 1-10, warm-ups, the first Ladder
 * match, both lengths and both presentations (labelled AI and found player). With `DEPTH_B_LIVE` off their picks
 * and the MMR after a match must stay byte-identical to the game before the call sites (a pinned hash); with it on
 * the same saves check the step's bounds. Tests only.
 */
import type { FormatId, OpponentSpec, SaveDoc } from '@/contracts';
import type { Content } from '@/content';
import { fnv1a32 } from '@/core';
import type { MetaRules } from '../index';
import { matchInput, ownsAll, scripted, TestClock } from './helpers';

export interface LadderCase {
  save: SaveDoc;
  format: FormatId;
  online: boolean;
}

const FORMATS: readonly FormatId[] = ['short', 'standard', 'full', 'last'];

/** Case `i` of the 1,000: integer arithmetic on `i` only, so the list never changes. */
export function ladderCase(t: Content, i: number): LadderCase {
  const arenas = t.arenas.list.length;
  const arenaIndex = i % arenas;
  const base = scripted(1 + (i % 7), arenaIndex);
  const cardLevel = 1 + ((i * 7) % 10);
  const owned = ownsAll(base, cardLevel);
  const firstLadder = i % 53 === 0;
  return {
    save: {
      ...owned,
      matchesPlayed: 3 + i,
      mmr: 500 + ((i * 37) % 1501),
      lossStreak: i % 11 === 0 ? 3 : i % 3,
      flags: { ...owned.flags, 'meta.ladderPlayed': !firstLadder },
    },
    format: FORMATS[(i >> 4) % FORMATS.length] as FormatId,
    online: (i >> 3) % 2 === 1,
  };
}

export const CASES = 1000;

/** The opponent of every case, in order. */
export function ladderPicks(M: MetaRules, t: Content): OpponentSpec[] {
  const out: OpponentSpec[] = [];
  for (let i = 0; i < CASES; i += 1) {
    const c = ladderCase(t, i);
    out.push(M.pickOpponent(c.save, 'ladder', t, new TestClock(), { format: c.format, online: c.online }));
  }
  return out;
}

/** The MMR after a win, a loss and a draw against each case's opponent. */
export function ladderMmrs(M: MetaRules, t: Content, picks: readonly OpponentSpec[]): number[][] {
  return picks.map((o, i) => {
    const s = ladderCase(t, i).save;
    return (['win', 'loss', 'draw'] as const).map((r) => M.applyMatchResult(s, matchInput('ladder', r, o), t, new TestClock()).save.mmr);
  });
}

/** A short, stable fingerprint of a JSON-able value: its JSON's length and FNV-1a hash. */
export function fingerprint(v: unknown): string {
  const json = JSON.stringify(v);
  return `${json.length}:${fnv1a32(json).toString(16)}`;
}

/**
 * The opponents of the modes the level step leaves alone (Daily, Conquest, Skirmish and Quick Battle, the tutorial,
 * the War Path), over 100 of the same saves. Without `teaches`, the War Path level's lesson: it was added to the spec
 * after the fingerprints were taken and is no part of who the opponent is.
 */
export function otherModePicks(M: MetaRules, t: Content): OpponentSpec[] {
  const out: OpponentSpec[] = [];
  const generals = t.generals.order.filter((id) => !t.generals.list[id]?.scripted && !t.generals.list[id]?.mirror);
  for (let i = 0; i < 100; i += 1) {
    const { save, format } = ladderCase(t, i);
    const clock = new TestClock();
    out.push(M.pickOpponent(save, 'daily', t, clock));
    out.push(M.pickOpponent(save, 'conquest', t, clock));
    out.push(M.pickOpponent(save, 'tutorial', t, clock));
    out.push(M.pickOpponent(save, 'warPath', t, clock));
    const generalId = i % 5 === 0 ? 'echo' : (generals[i % generals.length] as string);
    out.push(M.pickOpponent(save, 'skirmish', t, clock, { skirmish: { generalId, tier: i % 11, format, standardLevels: i % 4 === 0 } }));
  }
  return out.map((spec) => {
    const rest = { ...spec };
    delete rest.teaches;
    return rest;
  });
}
