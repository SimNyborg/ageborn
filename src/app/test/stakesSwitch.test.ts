import { describe, expect, it } from 'vitest';
import { STAKES_RELEASED, stakesOn } from '../stakesSwitch';

describe('the stakes switch (queue item 58 change 2)', () => {
  it('is off for players while unreleased, and the dev flag turns it on or off', () => {
    expect(STAKES_RELEASED).toBe(false);
    expect(stakesOn('')).toBe(false);
    expect(stakesOn('?stakes=1')).toBe(false);
    expect(stakesOn('?dev=1')).toBe(false);
    expect(stakesOn('?dev=1&stakes=1')).toBe(true);
    expect(stakesOn('?game=1&stakes=1&dev=1')).toBe(true);
    expect(stakesOn('?dev=1&stakes=0')).toBe(false);
  });
});
