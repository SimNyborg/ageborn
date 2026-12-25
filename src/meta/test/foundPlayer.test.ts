/**
 * Item 55 P5 (docs/design-history/item55-audit-2.md section 5.5): the found players of Ranked. A Ladder request
 * from Home's Battle (`online: true`) is shown as a player the simulated search found (owner decision
 * 2026-10-07), so it must not carry what only a labelled AI carries: The Warden's army, an AI disclosure.
 * The labelled-AI Ladder stays as it was.
 */
import { describe, expect, it } from 'vitest';
import type { OpponentSpec, SaveDoc } from '@/contracts';
import { C, M, TestClock, scripted } from './helpers';

function ladderSave(arenaIndex: number, o: Partial<SaveDoc> = {}): SaveDoc {
  const s = scripted(3, arenaIndex);
  return { ...s, flags: { ...s.flags, 'meta.ladderPlayed': true }, ...o };
}

function pick(s: SaveDoc, online: boolean, format = 'full'): OpponentSpec {
  return M.pickOpponent(s, 'ladder', C, new TestClock(), { format, ...(online ? { online: true } : {}) });
}

describe('design-2: The Warden never comes through the search', () => {
  it('no found player in Arena 8 is The Warden or carries a disclosure; the labelled Ladder keeps him', () => {
    let wardenLabelled = 0;
    const n = 600;
    for (let m = 0; m < n; m += 1) {
      const s = ladderSave(7, { matchesPlayed: m });
      const found = pick(s, true);
      expect(found.generalId).not.toBe('warden');
      expect(found.disclosures).toEqual([]);
      expect(found.isAI).toBe(true);
      if (pick(s, false).generalId === 'warden') wardenLabelled += 1;
    }
    // matchmaking.test.ts holds the 20% rate on the labelled Ladder; here it only has to stay alive.
    expect(wardenLabelled / n).toBeGreaterThan(0.16);
    expect(wardenLabelled / n).toBeLessThan(0.24);
  });

  it('no found player carries a disclosure in any arena, the first Ladder match included', () => {
    for (let arena = 0; arena < C.arenas.list.length; arena += 1) {
      for (let m = 0; m < 60; m += 1) {
        const first = m === 0;
        const base = ladderSave(arena, { matchesPlayed: m });
        const s = first ? { ...base, flags: { ...base.flags, 'meta.ladderPlayed': false } } : base;
        expect(pick(s, true, 'short').disclosures).toEqual([]);
      }
    }
  });
});
