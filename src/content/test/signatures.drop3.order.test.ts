/**
 * The order of overlays in a build (PLAN-3 7a, `docs/requests/sig3-item15-interface-answer.md` 1): drops 1 and 2, then
 * item 15's merge, then drop 3. `applyMerge15` is wrapped so the test sees the tables the merge receives: they must
 * hold drops 1 and 2 and nothing of drop 3, and drop 3 must land on the merge's output.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RawContent } from '../raw/types';
import type { MetaTables } from '../types';

const seen = vi.hoisted(() => ({ inputs: [] as { raw: RawContent; meta: MetaTables }[] }));

vi.mock('../raw/merge15', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../raw/merge15')>();
  return {
    ...mod,
    applyMerge15: (r: RawContent, m: MetaTables) => {
      seen.inputs.push({ raw: r, meta: m });
      return mod.applyMerge15(r, m);
    },
  };
});

const { buildTables, applySignatures, isMerged, DROPS_BEFORE_MERGE15, SIGNATURE_DROPS } = await import('../drops');
const { applyMerge15, MERGE15_LIVE } = await import('../raw/merge15');
const { applyOverlay } = await import('../raw/signatures');
const { drop3Future, drop3Modern } = await import('../raw/signatures/drop3');
const { baseMetaTables } = await import('../index');
const { raw } = await import('../raw');

const unitIn = (t: { raw: RawContent }, id: string) => t.raw.ages.flatMap((a) => a.units).find((u) => u.id === id);
const json = (t: { raw: RawContent; meta: MetaTables }): string => JSON.stringify(t);

describe('a build applies drops 1 and 2, then the merge, then drop 3 (PLAN-3 7a)', () => {
  beforeEach(() => {
    seen.inputs.length = 0;
  });

  it('runs behind the merge\'s switch and after it (MERGE15 push 57: the unmerged builds are then named `unmerged`)', () => {
    expect(typeof MERGE15_LIVE).toBe('boolean');
    expect(DROPS_BEFORE_MERGE15).toBe(2);
    expect(SIGNATURE_DROPS.length).toBeGreaterThanOrEqual(3);
  });

  it('hands the merge drops 1 and 2 only: no drop-3 patch has reached it', () => {
    buildTables({ signatures: 3, merge15: true });
    expect(seen.inputs).toHaveLength(1);
    const input = seen.inputs[0]!;
    expect(json(input)).toBe(json(applySignatures(raw, baseMetaTables, 2)));
    expect(unitIn(input, 'trench_raider')?.signature).toBeUndefined();
    expect(unitIn(input, 'trench_raider')?.attacks[0]?.cleave).toBeUndefined();
  });

  it('applies drop 3 on the merge\'s output', () => {
    const got = buildTables({ signatures: 3, merge15: true });
    const merged = applyMerge15(applySignatures(raw, baseMetaTables, 2).raw, applySignatures(raw, baseMetaTables, 2).meta);
    const want = applyOverlay(merged.raw, merged.meta, SIGNATURE_DROPS[2]!);
    expect(json(got)).toBe(json(want));
    expect(unitIn(got, 'trench_raider')?.signature?.family).toBe('cleave');
  });

  it('always merges under drop 3, asked or not, and refuses its Future patches on unmerged rows', () => {
    expect(json(buildTables({ signatures: 3 }))).toBe(json(buildTables({ signatures: 3, merge15: true })));
    expect(seen.inputs).toHaveLength(2);
    expect(isMerged({ signatures: 3 })).toBe(true);
    expect(isMerged({ signatures: 2 })).toBe(MERGE15_LIVE);
    expect(isMerged({ signatures: 2, unmerged: true })).toBe(false);
    expect(isMerged({ signatures: 3, unmerged: true })).toBe(true);
    expect(() => applySignatures(raw, baseMetaTables, 3)).toThrow(/drop 3's Future patches need merged rows/);
    expect(() => applyOverlay(raw, baseMetaTables, drop3Future)).toThrow(/need merged rows/);
    // the Modern half alone patches no merged row, so it still goes on any tables
    expect(unitIn(applyOverlay(raw, baseMetaTables, drop3Modern), 'trench_raider')?.signature?.family).toBe('cleave');
  });

  it('keeps the unmerged builds as before: drops 1..n, no merge call', () => {
    for (const n of [0, 1, 2]) {
      expect(json(buildTables({ signatures: n, unmerged: true })), `drop ${n}`).toBe(json(applySignatures(raw, baseMetaTables, n)));
      if (!MERGE15_LIVE) expect(json(buildTables({ signatures: n })), `drop ${n}`).toBe(json(applySignatures(raw, baseMetaTables, n)));
    }
    expect(seen.inputs).toHaveLength(0);
  });

  it('merges drops 0 to 2 after all their drops (item 15\'s measuring builds)', () => {
    for (const n of [0, 1, 2]) {
      buildTables({ signatures: n, merge15: true });
      expect(json(seen.inputs[n]!), `drop ${n}`).toBe(json(applySignatures(raw, baseMetaTables, n)));
    }
  });

  it('refuses a drop that is not defined', () => {
    expect(() => buildTables({ signatures: SIGNATURE_DROPS.length + 1, merge15: true })).toThrow(/Unknown signature drop/);
    expect(seen.inputs).toHaveLength(0);
  });
});
