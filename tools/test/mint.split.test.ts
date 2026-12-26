/**
 * The Mint's "who it helps" table (queue item 42 phase 4): Mints placed ahead or level/behind and the share of each
 * that paid back, and the Mint gold of the winner and the loser in decisive matches.
 */
import { describe, expect, it } from 'vitest';
import { analyzeForts } from '../forts';
import type { FortResult, FortSideStats } from '../lib/fortMatch';

const side = (o: Partial<FortSideStats> = {}): FortSideStats => ({
  placed: 0, gold: 0, destroyed: 0, decayed: 0, levies: 0, bountyGiven: 0, kills: 0, fortKills: 0,
  mintGold: 0, mintPayouts: 0, mintEmptied: 0, mintPaidBack: 0, mintAhead: 0, mintAheadPaid: 0, mintBehind: 0, mintBehindPaid: 0, evolve3Tick: null, goldEarned: 0, hpPctAtOverdrive: null, ...o,
});
const res = (seed: number, winner: 0 | 1 | null, a: Partial<FortSideStats>, b: Partial<FortSideStats>): FortResult =>
  ({ id: seed, tag: 'mirror.mint@short', seed, subject: null, winner, bell: false, ticks: 8000, ms: 0, sides: [side(a), side(b)] });

describe('who the Mint helps', () => {
  it('splits Mints by the lead at placement and the gold by the result', () => {
    const data = analyzeForts([
      res(1, 0, { mintGold: 250_000, mintAhead: 1, mintAheadPaid: 1 }, { mintGold: 50_000, mintBehind: 1 }),
      res(2, 1, { mintGold: 0 }, { mintGold: 150_000, mintBehind: 1, mintBehindPaid: 1 }),
      res(3, null, { mintGold: 100_000, mintAhead: 1 }, {}),
    ]);
    const r = data.rows.find((x) => x.tag === 'mirror.mint@short');
    expect(r?.mintAhead).toBeCloseTo(2 / 6);
    expect(r?.mintAheadPaidPct).toBe(50);
    expect(r?.mintBehind).toBeCloseTo(2 / 6);
    expect(r?.mintBehindPaidPct).toBe(50);
    expect(r?.mintGoldWinner).toBe(200);
    expect(r?.mintGoldLoser).toBe(25);
  });
});
