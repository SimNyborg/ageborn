/**
 * Each age family drifts its own cloud set (art-9, item 55 audit 2): every age has a set, every set's three shapes
 * are registered parts, and no two families share a shape.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId } from '@/contracts/ids';
import { CLOUD_SET, cloudPart, type CloudSet } from '../backdrops/sky';
import { getPart } from '../parts/registry';

const AGES: AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];
const SETS: CloudSet[] = ['heap', 'tower', 'bank', 'lens'];

describe('cloud sets', () => {
  it('gives every age a set, and pairs the ages into families', () => {
    for (const age of AGES) expect(SETS).toContain(CLOUD_SET[age]);
    expect(new Set(AGES.map((a) => CLOUD_SET[a])).size).toBe(4);
    expect(CLOUD_SET.stone).toBe(CLOUD_SET.bronze);
    expect(CLOUD_SET.medieval).toBe(CLOUD_SET.gunpowder);
    expect(CLOUD_SET.industrial).toBe(CLOUD_SET.modern);
    expect(CLOUD_SET.future).toBe(CLOUD_SET.cosmic);
  });

  it('has three registered shapes per set, none shared between sets', () => {
    const seen = new Map<string, CloudSet>();
    for (const set of SETS) {
      const ids = new Set([0, 1, 2, 3, 4, 5].map((i) => cloudPart(set, i)));
      expect(ids.size).toBe(3);
      for (const id of ids) {
        expect(getPart(id), id).toBeDefined();
        expect(seen.get(id) ?? set).toBe(set);
        seen.set(id, set);
      }
    }
    expect(seen.size).toBe(12);
  });

  it('keeps the heap set on the original part ids (the shapes every age drifted before)', () => {
    expect([0, 1, 2].map((i) => cloudPart('heap', i))).toEqual(['bd.cloud.c', 'bd.cloud.a', 'bd.cloud.b']);
  });
});
