/**
 * DROP2-BOTS: the near-tie rule of the train choice and the tunneler's worth (docs/reports/cloud-drop2-4b.md,
 * "DROP2-BOTS"). Both act only on drop-2 content (`CardBook.sig2Active`), so live and drop-1 bots are unchanged
 * (`signatures.live.test.ts`, the goldens).
 */
import { describe, expect, it } from 'vitest';
import type { CardId } from '@/contracts';
import type { CardBook, UnitCard } from '../book';
import { NEAR_TIE_BP, TUNNEL_WORTH_TURRET, TUNNEL_WORTH_WALL, nearTieOrder, tunnelWorth } from '../signatures2';

const book = (sig2Active: boolean): CardBook =>
  ({ sig2Active, units: { golem: { group: 'heavy' }, tractor: { group: 'heavy' }, rifle: { group: 'ranged' } } }) as unknown as CardBook;
const train = (card: string, score: number) => ({ action: { kind: 'train', card: card as CardId }, score });
const at = (m: Record<string, number>) => (card: CardId): number => m[card] ?? -1;

describe('the near-tie rule (drop 2)', () => {
  it('gives a near-tied same-group card the train when the best was trained more recently', () => {
    const s = [train('golem', 9000), train('tractor', 9000 - NEAR_TIE_BP), train('rifle', 8000)];
    nearTieOrder(s, book(true), at({ golem: 5, tractor: 2 }), NEAR_TIE_BP);
    expect(s.map((x) => x.score)).toEqual([9000, 9001, 8000]);
  });

  it('leaves the choice alone outside the band, across groups, when the rival was trained more recently, or off drop 2', () => {
    const cases: [ReturnType<typeof train>[], Record<string, number>, boolean][] = [
      [[train('golem', 9000), train('tractor', 9000 - NEAR_TIE_BP - 1)], { golem: 5 }, true],
      [[train('golem', 9000), train('rifle', 8999)], { golem: 5 }, true],
      [[train('golem', 9000), train('tractor', 8999)], { golem: 2, tractor: 5 }, true],
      [[train('golem', 9000), train('tractor', 8999)], {}, true],
      [[train('golem', 9000), train('tractor', 8999)], { golem: 5 }, false],
    ];
    for (const [s, m, on] of cases) {
      const before = s.map((x) => x.score);
      nearTieOrder(s, book(on), at(m), NEAR_TIE_BP);
      expect(s.map((x) => x.score)).toEqual(before);
    }
  });

  it('is off with a band of 0 (the `near-tie-off` rule)', () => {
    const s = [train('golem', 9000), train('tractor', 8999)];
    nearTieOrder(s, book(true), at({ golem: 5 }), 0);
    expect(s[1]?.score).toBe(8999);
  });
});

describe("the tunneler's worth (drop 2)", () => {
  const sapper = { sig: { tunnel: { surface: 40_000 } } } as unknown as UnitCard;
  const riveter = { sig: null } as unknown as UnitCard;
  const view = (turrets: (string | null)[], stance: string, forts: { scaffold: boolean }[] = []) =>
    ({ obs: { foe: { turrets, stance } }, foeForts: forts }) as unknown as Parameters<typeof tunnelWorth>[1];

  it('counts each built enemy turret, and an enemy Hold or a built fort once', () => {
    expect(tunnelWorth(sapper, view([null, null], 'charge'))).toBe(0);
    expect(tunnelWorth(sapper, view(['t', null], 'charge'))).toBe(TUNNEL_WORTH_TURRET);
    expect(tunnelWorth(sapper, view(['t', 't'], 'hold'))).toBe(2 * TUNNEL_WORTH_TURRET + TUNNEL_WORTH_WALL);
    expect(tunnelWorth(sapper, view([null], 'charge', [{ scaffold: false }]))).toBe(TUNNEL_WORTH_WALL);
    expect(tunnelWorth(sapper, view([null], 'charge', [{ scaffold: true }]))).toBe(0);
  });

  it('is 0 for a card that does not tunnel', () => {
    expect(tunnelWorth(riveter, view(['t', 't'], 'hold'))).toBe(0);
  });
});

describe('the tunneler saving goal (DROP2-SAPPER-GOAL)', () => {
  it('is on unless the `sapper-goal-off` rule switches it off', async () => {
    const { parseRules, tierWithSwitchesOff } = await import('../rules');
    const { tierParams } = await import('../tiers');
    const base = tierParams(5);
    expect(base.sapperGoal).toBeUndefined();
    expect(tierWithSwitchesOff(base, parseRules(['sapper-goal-off']).tierOff).sapperGoal).toBe(false);
    expect(tierWithSwitchesOff(base, parseRules([]).tierOff).sapperGoal).toBeUndefined();
  });
});
