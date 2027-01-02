/**
 * The static signature gates (DESIGN A18.17.14 G2, G3, G4 and the distinct signatures per age;
 * docs/signatures/gates-1.md task 4) on hand-made matrices and on drop 1's content.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent } from '../../src/contracts';
import { contentFor } from '../../src/content/drops';
import { mergePatch } from '../lib/patch';
import { familyChecks, g2Rows, g3Rows, g4Failures, G2_MIN_BP, isFighter, matrixBp, pearson, profilePairs, signatureAges } from '../signatures/static';
import { isRaider } from '../signatures/roles';

/** The game before the signature drops (drop 0: the live game until drop 1 ships, then measurable by name). */
const live = contentFor({ signatures: 0 });

const drop1 = contentFor({ signatures: 1 });

/** Drop 1 with Stone's matrix replaced by `rows` (a's score against b, 0-1; the rest of the matrix as is). */
function withMatrix(rows: Record<string, Record<string, number>>): CompiledContent {
  const counters: Record<string, Record<string, number>> = {};
  for (const [a, row] of Object.entries(rows)) {
    counters[a] = { ...row };
    for (const [b, m] of Object.entries(row)) counters[b] = { ...(counters[b] ?? {}), [a]: 1 - m };
  }
  return mergePatch(drop1, { counters });
}

describe('Pearson and the duel profiles (G4)', () => {
  it('computes Pearson\'s r', () => {
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1, 12);
    expect(pearson([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1, 12);
    expect(pearson([1, 2, 3, 4], [1, 3, 2, 4])).toBeCloseTo(0.8, 12);
    expect(pearson([1, 1, 1], [1, 2, 3])).toBeNaN();
  });

  it('leaves supports, summoners and air out of the fighting pairs', () => {
    const u = (id: string) => drop1.units[id]!;
    expect(isFighter(u('bonker'))).toBe(true);
    expect(isFighter(u('drum_shaman'))).toBe(false);
    expect(isFighter(u('kennel_master'))).toBe(false);
    expect(isFighter(u('beast_caller'))).toBe(false);
  });

  it('builds each profile from the row and the column against every other same-age card', () => {
    const pairs = profilePairs(drop1, ['stone'], { fighters: false });
    const n = Object.values(drop1.units).filter((x) => x.age === 'stone' && !x.hidden && drop1.counters[x.id]).length;
    expect(pairs).toHaveLength((n * (n - 1)) / 2);
    for (const p of pairs) expect(Number.isNaN(p.r) || Math.abs(p.r) <= 1 + 1e-9).toBe(true);
    // a card's profile against itself would be r = 1: two copies of one card's row correlate fully
    const twin = withMatrix({ pebbler: Object.fromEntries(Object.keys(drop1.counters['bolas_thrower'] ?? {}).filter((c) => c !== 'pebbler').map((c) => [c, drop1.counters['bolas_thrower']?.[c] ?? 0.5])) });
    const r = profilePairs(twin, ['stone'], { fighters: true }).find((p) => [p.a, p.b].sort().join() === 'bolas_thrower,pebbler')?.r ?? 0;
    expect(r).toBeGreaterThan(0.99);
    expect(g4Failures(twin, ['stone']).some((p) => [p.a, p.b].sort().join() === 'bolas_thrower,pebbler')).toBe(true);
  });
});

describe('G2 named counters', () => {
  it('has one row per named counter of every card of the drop\'s ages; the hidden War Hound is not judged', () => {
    expect(signatureAges(drop1)).toEqual(['stone', 'bronze', 'medieval']);
    expect(signatureAges(live)).toEqual([]);
    const rows = g2Rows(drop1, { scenarios: false });
    const named = Object.values(drop1.units).reduce((a, u) => a + (u.signature?.counters.length ?? 0), 0);
    expect(rows).toHaveLength(named);
    const hound = rows.filter((r) => r.card === 'war_hound');
    expect(hound.length).toBeGreaterThan(0);
    expect(hound.every((r) => r.verdict === 'skipped')).toBe(true);
  });

  it('passes on the matrix at 60 and fails below it when no scenario is played (a raider never on the matrix)', () => {
    for (const r of g2Rows(drop1, { scenarios: false })) {
      if (r.verdict === 'skipped') continue;
      const raider = isRaider(drop1.units[r.card]!);
      expect(r.verdict, `${r.counter} vs ${r.card}`).toBe(!raider && r.matrixBp !== null && r.matrixBp >= G2_MIN_BP ? 'pass' : 'fail');
    }
    const c = withMatrix({ spear_hunter: { tuskback: 0.6 }, boulder_hurler: { tuskback: 0.59 } });
    const rows = g2Rows(c, { scenarios: false, ages: ['stone'] }).filter((r) => r.card === 'tuskback');
    expect(rows.find((r) => r.counter === 'spear_hunter')).toMatchObject({ matrixBp: 6000, verdict: 'pass' });
    expect(rows.find((r) => r.counter === 'boulder_hurler')).toMatchObject({ matrixBp: 5900, verdict: 'fail' });
    expect(matrixBp(c, 'tuskback', 'spear_hunter')).toBe(4000);
  });

  it('judges a raider\'s counters by the raider scenario only, and a breaker of Cover by G6\'s cut (the lead, 2026-12-21)', () => {
    const c = withMatrix({ bonker: { torch_runner: 0.9 } });
    const rows = g2Rows(c, { scenarios: true, seeds: 1, ages: ['stone'] });
    const raid = rows.find((r) => r.card === 'torch_runner' && r.counter === 'bonker');
    expect(raid?.matrixBp).toBe(9000);
    expect(raid?.scenario?.kind).toBe('raider');
    const wall = rows.find((r) => r.card === 'hide_shield' && r.counter === 'atlatl_thrower');
    expect(wall?.breaker?.off).toBe('cover.off.hide_shield');
    expect(wall?.scenario?.kind).toBe('cover');
    expect(wall?.verdict).toBe(wall?.breaker?.pass ? 'pass' : 'fail');
  }, 120_000);
});

describe('G3 two answers', () => {
  it('needs two same-age answers at 55 or more, one costing no more than the card', () => {
    const others = Object.keys(drop1.counters['tuskback'] ?? {}).filter((x) => x !== 'tuskback' && drop1.units[x]?.age === 'stone');
    const rowFor = (c: CompiledContent) => g3Rows(c, ['stone']).find((r) => r.card === 'tuskback');
    // nothing answers it
    expect(rowFor(withMatrix(Object.fromEntries(others.map((x) => [x, { tuskback: 0.4 }]))))?.verdict).toBe('fail');
    // two answers, one cheaper (Spear Hunter 100 ≤ 150)
    const two = { ...Object.fromEntries(others.map((x) => [x, { tuskback: 0.4 }])), spear_hunter: { tuskback: 0.7 }, mammoth_matriarch: { tuskback: 0.55 } };
    const ok = rowFor(withMatrix(two));
    expect(ok?.verdict).toBe('pass');
    expect(ok?.answers.map((a) => a.card)).toEqual(['spear_hunter', 'mammoth_matriarch']);
    // two answers, both dearer than the card (the Matriarch 350, the Sabertooth 200)
    const dear = { ...Object.fromEntries(others.map((x) => [x, { tuskback: 0.4 }])), sabertooth: { tuskback: 0.7 }, mammoth_matriarch: { tuskback: 0.6 } };
    expect(rowFor(withMatrix(dear))?.verdict).toBe('fail');
  });
});

describe('one signature per card, distinct per age, at least 20 per age (A18.17.1-A18.17.2)', () => {
  it('holds on drop 1', () => {
    const checks = familyChecks(drop1);
    expect(checks.map((c) => c.age)).toEqual(['stone', 'bronze', 'medieval']);
    for (const c of checks) {
      expect(c.missing, c.age).toEqual([]);
      expect(c.shared, c.age).toEqual([]);
      expect(c.families, c.age).toBeGreaterThanOrEqual(20);
      expect(c.verdict).toBe('pass');
    }
  });

  it('fails a shared family and a card without a signature', () => {
    const bad = mergePatch(drop1, { units: { bolas_thrower: { signature: { ...drop1.units['pebbler']!.signature } }, herbalist: { signature: null } } });
    const stone = familyChecks(bad, ['stone'])[0];
    expect(stone?.verdict).toBe('fail');
    expect(stone?.shared.map((s) => s.family)).toEqual(['ricochet']);
    expect(stone?.missing).toEqual(['herbalist']);
  });
});
