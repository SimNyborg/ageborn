/**
 * F2's job 3 (docs/signatures/PLAN-2.md 8.9 and 8.10; `docs/signatures/reports/d2-job3-reread.md`): drop 2's named
 * counters on X2's final matrix (sig2-745cfbe2). G2 (`static.ts`, its scenarios played) passes every named counter but
 * the five the lead's reading keeps: the Mammoth Matriarch's two (debt: her plain strength, live too) and the Hussar's
 * three (no Gunpowder card beats it, on drop 1's matrix too: G3). A regenerated X2 that breaks this asks for the renames
 * to be read again.
 */
import { describe, expect, it } from 'vitest';
import { contentFor, counterFileFor } from '../../src/content/drops';
import { runScenario, scenarioKind } from '../signatures/scenarios';
import { g2Rows } from '../signatures/static';

const d2 = contentFor({ signatures: 2 });

describe('drop 2\'s named counters after job 3 (X2 sig2-745cfbe2)', () => {
  it('pass G2 but for the five reported pairs', () => {
    const rows = g2Rows(d2, { scenarios: true });
    const failing = rows.filter((r) => r.verdict === 'fail').map((r) => `${r.counter} vs ${r.card}`).sort();
    expect(failing).toEqual([
      'boulder_hurler vs mammoth_matriarch',
      'fusilier vs hussar',
      'highlander vs hussar',
      'mesmerist vs hussar',
      'spear_hunter vs mammoth_matriarch',
    ]);
    expect(rows.filter((r) => r.verdict === 'skipped').map((r) => `${r.counter} vs ${r.card}`)).toEqual(['greatsword_knight vs war_hound']);
  }, 120_000);

  it('names the Grand Marshal\'s guns behind a front, which no duel shows', () => {
    // No Gunpowder card scores 60 against him in X2; the Coehorn Crew and the Rocket Cart win G2's front scenario
    const file = counterFileFor(2);
    const marshal = d2.units['grand_marshal'];
    expect(marshal?.signature?.counters).toEqual(['coehorn_crew', 'rocket_cart']);
    const duel = Object.values(d2.units).filter((u) => u.age === 'gunpowder' && (file.matrixBp[u.id]?.['grand_marshal'] ?? 0) >= 6000);
    expect(duel.map((u) => u.id)).toEqual([]);
    for (const x of ['coehorn_crew', 'rocket_cart']) {
      const counter = d2.units[x];
      if (!marshal || !counter) throw new Error(x);
      expect(scenarioKind(marshal, counter), x).toBe('front');
      const sc = runScenario(d2, 'front', 'grand_marshal', x);
      expect(sc.pass, `${x}: ${sc.shown}`).toBe(true);
    }
  }, 60_000);
});
