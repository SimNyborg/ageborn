/** Ada & Ivo's face in the foe's bubble follows the weight set the AI plays (item 55, D2-04). */
import { describe, expect, it } from 'vitest';
import type { HudModel, MatchConfig } from '@/contracts';
import { unmergedContent } from '@/content/drops';
import { ageIds, twinInCharge } from '../model';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

const config = (format: string) => ({ content, format }) as unknown as MatchConfig;
const at = (ageIndex: number) => ({ foe: { ageIndex } }) as unknown as HudModel;

describe('twinInCharge', () => {
  it('is Ada in the ages she builds and holds, Ivo in the ages he pushes', () => {
    const face = (age: string) => twinInCharge(at(0), config(`w1.${age}`));
    expect(['stone', 'medieval', 'industrial', 'future'].map(face)).toEqual(Array(4).fill('twins'));
    expect(['bronze', 'gunpowder', 'modern', 'cosmic'].map(face)).toEqual(Array(4).fill('twins_b'));
  });

  it("reads the age through the match's own list, and falls back to Ada", () => {
    const c = config('short');
    expect(ageIds(c)).toEqual(['stone', 'bronze', 'medieval']);
    expect([0, 1, 2].map((i) => twinInCharge(at(i), c))).toEqual(['twins', 'twins_b', 'twins']);
    expect(twinInCharge(at(9), c)).toBe('twins');
    expect(twinInCharge(at(0), { content: { formats: {}, ages: {}, generals: null }, format: 'x' } as unknown as MatchConfig)).toBe('twins');
  });
});
