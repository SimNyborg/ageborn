import { describe, expect, it } from 'vitest';
import { CHIP_EDGE_FADE, chipInView, stripScrollFor, type StripBox } from './chipStrip';

// The phone album's strip at 844 x 390: 433 px wide from x 382, eight chips of 72 px every 78 px, 184 px of scroll.
const PHONE = { left: 382, right: 815, clientWidth: 433, scrollWidth: 617 };
const phone = (scrollLeft: number): StripBox => ({ ...PHONE, scrollLeft });
/** Chip `i` (0 = Stone) on screen with the phone strip scrolled to `scrollLeft`. */
const chip = (i: number, scrollLeft: number) => ({ left: 382 + i * 78 - scrollLeft, right: 382 + i * 78 + 72 - scrollLeft });

describe('the album chip strip', () => {
  it('leaves the strip where it is while the lit chip is in view', () => {
    // at the top: Stone to Industrial show (Stone in the left fade, where the strip cannot do better), so lighting any
    // of them moves nothing; the old strip centred Industrial (131) and slid Bronze out of view
    for (let i = 0; i <= 4; i++) expect(stripScrollFor(phone(0), chip(i, 0)), `chip ${i}`).toBeNull();
    // scrolled to 131: Medieval to Future show
    for (let i = 2; i <= 6; i++) expect(stripScrollFor(phone(131), chip(i, 131)), `chip ${i}`).toBeNull();
  });

  it('centres a lit chip that is out of view or cut by an edge, within what the strip can reach', () => {
    expect(stripScrollFor(phone(0), chip(5, 0))).toBe(184); // Modern, cut at the right edge: as far as it goes
    expect(stripScrollFor(phone(0), chip(7, 0))).toBe(184); // Cosmic, beyond the right edge
    expect(stripScrollFor(phone(184), chip(2, 184))).toBe(0); // Medieval, cut at the left edge: back to the start
    // a narrow strip (200 px, 1000 px of chips): a chip beyond the right edge comes to the middle
    const narrow: StripBox = { left: 0, right: 200, clientWidth: 200, scrollWidth: 1000, scrollLeft: 100 };
    expect(stripScrollFor(narrow, { left: 300, right: 372 })).toBe(100 + 300 - 64);
  });

  it('counts a chip in an edge fade as out of view, each side by its own fade (10 px left, 14 px right)', () => {
    const s = { left: 0, right: 200 };
    const { left, right } = CHIP_EDGE_FADE;
    expect([left, right]).toEqual([10, 14]); // the `.dex-chips` mask in collection.css
    expect(chipInView(s, { left, right: 200 - right })).toBe(true);
    expect(chipInView(s, { left: left - 1, right: 100 })).toBe(false);
    expect(chipInView(s, { left: 50, right: 200 - right + 1 })).toBe(false);
    // 12 px from an edge: clear of the left fade, inside the right one
    expect(chipInView(s, { left: 12, right: 100 })).toBe(true);
    expect(chipInView(s, { left: 100, right: 188 })).toBe(false);
  });

  it('never asks for a scroll the strip cannot make, and one scroll is enough', () => {
    for (let x = 0; x <= 184; x += 23) {
      for (let i = 0; i < 8; i++) {
        const left = stripScrollFor(phone(x), chip(i, x));
        if (left === null) continue;
        expect(left).toBeGreaterThanOrEqual(0);
        expect(left).toBeLessThanOrEqual(184);
        expect(stripScrollFor(phone(left), chip(i, left)), `chip ${i} from ${x}`).toBeNull();
      }
    }
  });
});
