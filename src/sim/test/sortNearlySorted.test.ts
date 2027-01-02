import { describe, expect, it } from 'vitest';
import { randInt, seedSfc32 } from '@/core';
import { sortNearlySorted } from '../spatial';

type Item = { x: number; id: number };
const byX = (a: Item, b: Item): number => a.x - b.x || a.id - b.id;

describe('sortNearlySorted', () => {
  it('gives the built-in sort\'s order on sorted, nearly sorted, reversed and random files', () => {
    const rng = seedSfc32(4711);
    for (let n = 0; n <= 120; n += 1) {
      const sorted = Array.from({ length: n }, (_, id) => ({ x: Math.floor(id / 3), id }));
      const nearly = sorted.slice();
      for (let k = 0; k + 1 < n; k += 7) [nearly[k], nearly[k + 1]] = [nearly[k + 1]!, nearly[k]!];
      const random = Array.from({ length: n }, (_, id) => ({ x: randInt(rng, 40), id }));
      for (const file of [sorted, nearly, sorted.slice().reverse(), random]) {
        const want = file.slice().sort(byX);
        const got = file.slice();
        sortNearlySorted(got, byX);
        expect(got).toEqual(want);
      }
    }
  });

  it('hands a file far from sorted to the built-in sort instead of going quadratic', () => {
    let calls = 0;
    const counted = (a: Item, b: Item): number => ((calls += 1), byX(a, b));
    const file = Array.from({ length: 1000 }, (_, id) => ({ x: 1000 - id, id }));
    sortNearlySorted(file, counted);
    expect(file.every((v, i) => i === 0 || file[i - 1]!.x <= v.x)).toBe(true);
    expect(calls).toBeLessThan(25_000); // plain insertion: about 500,000
  });
});
