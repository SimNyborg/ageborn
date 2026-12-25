/** The lead picker (queue item 28 prototype, 6.10): a tap on the lane picks one of your troops as drawn. */
import { describe, expect, it } from 'vitest';
import { PICK_BAND_ABOVE_PX, PICK_GROW_PX, PICK_NEAR_PX, pickTroop, type PickBody } from '../leadPick';

const body = (id: number, x: number, z = 0, h = 40, w = 24): PickBody => ({ id, x, y: 300, left: x - w / 2, right: x + w / 2, top: 300 - h, z });

describe('pickTroop', () => {
  it('picks the body under the tap, grown by 12 px, the one drawn in front first', () => {
    const a = body(1, 100, 1);
    const b = body(2, 110, 5);
    expect(pickTroop({ x: 100, y: 280 }, [a], 300)).toBe(1);
    expect(pickTroop({ x: 100 + 12 + PICK_GROW_PX, y: 280 }, [a], 300)).toBe(1);
    expect(pickTroop({ x: 105, y: 280 }, [a, b], 300)).toBe(2);
    expect(pickTroop({ x: 100, y: 300 - 40 - PICK_GROW_PX }, [a], 300)).toBe(1);
  });

  it('else the nearest troop within 32 px inside the unit band, else nothing', () => {
    const a = body(1, 100);
    const c = body(3, 200);
    const x = 100 + 12 + PICK_GROW_PX + 5;
    expect(pickTroop({ x, y: 290 }, [a, c], 300)).toBe(1);
    expect(pickTroop({ x: 100 + PICK_NEAR_PX + 1, y: 300 }, [a], 300)).toBeNull();
    // above the band: nothing, even near a body
    expect(pickTroop({ x, y: 300 - PICK_BAND_ABOVE_PX - 1 }, [a], 300)).toBeNull();
    expect(pickTroop({ x: 150, y: 290 }, [a, c], 300)).toBeNull();
    expect(pickTroop({ x: 150, y: 290 }, [], 300)).toBeNull();
  });
});
