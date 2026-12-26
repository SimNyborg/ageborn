/**
 * The plate's deck switch measures its names in the names layout without showing it (item 59; R5 review R2): the
 * numbers layout hides the names of the decks not in use, so the measure lifts it for the read and puts it back.
 */
import { describe, expect, it } from 'vitest';
import { deckNamesCut, type DeckPlateEl } from '../shared/Decks';

/** A plate whose names are `widths` wide in a `room` px box, shown only in the names layout. */
function plate(widths: number[], room: number, numbers: boolean) {
  const classes = new Set(numbers ? ['deck-switch', 'is-numbers'] : ['deck-switch']);
  const log: string[] = [];
  const el: DeckPlateEl = {
    classList: {
      contains: (c) => classes.has(c),
      add: (c) => {
        classes.add(c);
        log.push(`+${c}`);
      },
      remove: (c) => {
        classes.delete(c);
        log.push(`-${c}`);
      },
    },
    // in the numbers layout the names of the decks not in use are display: none and measure 0
    querySelectorAll: () => widths.map((w, i) => (classes.has('is-numbers') && i > 0 ? { scrollWidth: 0, clientWidth: 0 } : { scrollWidth: w, clientWidth: room })),
  };
  return { el, classes, log };
}

describe('the deck switch measure (R5 review R2)', () => {
  it('finds a cut name in the names layout', () => {
    expect(deckNamesCut(plate([60, 90, 61], 80, false).el)).toBe(true);
    expect(deckNamesCut(plate([60, 70, 61], 80, false).el)).toBe(false);
  });

  it('measures the names layout from the numbers layout and puts the numbers layout back', () => {
    const p = plate([60, 90, 61], 80, true);
    expect(deckNamesCut(p.el), 'the hidden names are measured too').toBe(true);
    expect(p.classes.has('is-numbers')).toBe(true);
    expect(p.log).toEqual(['-is-numbers', '+is-numbers']);
  });

  it('reports that the names fit again, so the plate can leave the numbers layout', () => {
    const p = plate([60, 70, 61], 80, true);
    expect(deckNamesCut(p.el)).toBe(false);
    expect(p.classes.has('is-numbers'), 'the caller decides; the measure leaves the layout as it found it').toBe(true);
  });

  it('touches nothing in the names layout', () => {
    const p = plate([60, 70, 61], 80, false);
    deckNamesCut(p.el);
    expect(p.log).toEqual([]);
  });
});
