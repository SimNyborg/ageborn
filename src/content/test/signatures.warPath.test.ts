/**
 * A drop's War Path levels (R2F, PLAN.md 10.9; DESIGN A18.17.9's teaching node per drop): `MetaPatch.warPathLevels`
 * patches a level's tip (`teaches`, a `warPath.teach.<id>` string) and its opponent's card level (`botLevel`, the War
 * Path line's lever). Drop 1 teaches "Hold at the flag, then Charge" on Stone L2, where the live game teaches
 * "Hold, then Charge"; the live content keeps its levels.
 */
import { describe, expect, it } from 'vitest';
import { flattenStrings } from '@/i18n';
import warpathStrings from '@/i18n/warpath.en.json';
import { contentFor } from '../drops';
import { baseMetaTables } from '../index';
import { raw } from '../raw';
import { applyOverlays, type SignatureOverlay } from '../raw/signatures';
import { drop1 } from '../raw/signatures/drop1';

/**
 * The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. Drops 0 and
 * 1 are read without the merge by name (MERGE15 push 57): the test is about what drop 1 patches, not the merge.
 */
const content = contentFor({ signatures: 0, unmerged: true });

const table = flattenStrings(warpathStrings);
const d1 = contentFor({ signatures: 1, unmerged: true });

function withLevels(levels: NonNullable<NonNullable<SignatureOverlay['meta']>['warPathLevels']>): SignatureOverlay {
  return { ...drop1, meta: { ...drop1.meta, warPathLevels: levels } };
}

describe('a drop\'s War Path levels (R2F, MetaPatch.warPathLevels)', () => {
  it('teaches the run-up on Stone L2 with drop 1, and the live game keeps its tip', () => {
    expect(content.warPath.levels['wp.stone.l02']?.teaches).toBe('stance');
    expect(d1.warPath.levels['wp.stone.l02']?.teaches).toBe('runUp');
    const tip = table['warPath.teach.runUp'] ?? '';
    expect(tip).toContain('Hold at the flag, then Charge');
    expect(tip).toContain('The run-up builds only on Charge');
    // Drop 1's chargers do build a run-up (A18.17.3, Momentum)
    expect(Object.values(d1.units).some((u) => u.abilities.some((a) => a.kind === 'firstHitBonus' && (a.runUpLu ?? 0) > 0))).toBe(true);
  });

  it('moves only the fields a drop patches, level by level', () => {
    const patch = drop1.meta?.warPathLevels ?? {};
    expect(Object.keys(d1.warPath.levels).sort()).toEqual(Object.keys(content.warPath.levels).sort());
    for (const [id, now] of Object.entries(d1.warPath.levels)) {
      const was = content.warPath.levels[id];
      const p = patch[id];
      expect({ ...now, teaches: null, botLevel: 0 }, id).toEqual({ ...was, teaches: null, botLevel: 0 });
      expect(now.teaches, id).toBe(p?.teaches !== undefined ? p.teaches : was?.teaches);
      expect(now.botLevel, id).toBe(p?.botLevel !== undefined ? p.botLevel : was?.botLevel);
    }
    expect(d1.warPath.order).toEqual(content.warPath.order);
  });

  it('gives every level\'s tip a string, live and in every drop', () => {
    for (const c of [content, d1, contentFor({ signatures: 2 }), contentFor({ signatures: 3 })]) {
      for (const l of Object.values(c.warPath.levels)) if (l.teaches) expect(table[`warPath.teach.${l.teaches}`], l.id).toBeTruthy();
    }
  });

  it('sets a level\'s bot level, and refuses an unknown level or a level that is no card level', () => {
    const out = applyOverlays(raw, baseMetaTables, 1, [withLevels({ 'wp.bronze.l05': { botLevel: 1 } })]);
    expect(out.meta.warPath.levels['wp.bronze.l05']?.botLevel).toBe(1);
    expect(out.meta.warPath.levels['wp.bronze.l05']?.teaches).toBe(baseMetaTables.warPath.levels['wp.bronze.l05']?.teaches);
    expect(out.meta.warPath.levels['wp.bronze.l04']).toBe(baseMetaTables.warPath.levels['wp.bronze.l04']);
    // the inputs stay as they were
    expect(baseMetaTables.warPath.levels['wp.bronze.l05']?.botLevel).toBe(2);
    expect(() => applyOverlays(raw, baseMetaTables, 1, [withLevels({ 'wp.nowhere.l01': { teaches: 'x' } })])).toThrow(/no War Path level/);
    expect(() => applyOverlays(raw, baseMetaTables, 1, [withLevels({ 'wp.bronze.l05': { botLevel: 0 } })])).toThrow(/not a card level/);
    expect(() => applyOverlays(raw, baseMetaTables, 1, [withLevels({ 'wp.bronze.l05': { botLevel: 1.5 } })])).toThrow(/not a card level/);
  });
});
