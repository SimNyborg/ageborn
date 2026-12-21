/**
 * Fresh equal-gold duels on a drop's sim (docs/signatures/gates-1.md task 1 "and the duels"): the default rows (item 45's
 * Legion rows, each drop age's triangle) and the matrix harness's symmetry.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import { defaultDuels, duelScore, runDuels } from '../signatures/duels';

const drop1 = contentFor({ signatures: 1 });

describe('the default duels', () => {
  it('are item 45\'s Legion rows and each drop age\'s triangle', () => {
    const ids = defaultDuels(drop1).map((d) => d.id);
    for (const r of ['javelineer', 'rhodian_slingers', 'discus_thrower', 'cretan_archer', 'belly_bowman']) expect(ids).toContain(`duel.legion.vs.${r}`);
    for (const h of ['war_chariot', 'war_elephant', 'minotaur', 'hoplite']) expect(ids).toContain(`duel.legion.${h}`);
    expect(ids).toContain('duel.heavyInfantry.stone.tuskback');
    expect(ids).toContain('duel.heavyInfantry.medieval.greatsword_knight');
    expect(ids).toContain('duel.antiHeavy.bronze.war_elephant');
    expect(ids).toContain('duel.infantryAnti.medieval');
    const hop = defaultDuels(drop1).find((d) => d.id === 'duel.legion.hoplite');
    expect([hop?.lo, hop?.hi]).toEqual([4000, 6000]);
  });
});

describe('a duel', () => {
  it('is the matrix harness: both ways averaged, so the two scores sum to even', () => {
    const ab = duelScore(drop1, 'tuskback', 'bonker');
    const ba = duelScore(drop1, 'bonker', 'tuskback');
    expect(ab.scoreBp + ba.scoreBp).toBe(10000);
    expect(ab.counts[0] * 150).toBeGreaterThan(0);
    const r = runDuels(drop1, [{ id: 'duel.pair.tuskback.bonker', label: 'tuskback vs bonker', a: 'tuskback', b: 'bonker', lo: 0, hi: 10000 }]);
    expect(r.data.rows[0]?.scoreBp).toBe(ab.scoreBp);
    expect(r.checks[0]?.verdict).toBe('pass');
  });
});
