import { describe, expect, it } from 'vitest';
import { FIT_FLOOR_PX, fitLabel } from '../fit';

/** A label `em` font sizes wide, `base` px by its stylesheet; its width follows the inline font size. */
function label(em: number, base: number): HTMLElement & { size: () => string } {
  let inline = '';
  const px = (): number => (inline ? parseFloat(inline) : base);
  const el = {
    style: {
      removeProperty: (k: string) => {
        if (k === 'font-size') inline = '';
      },
      set fontSize(v: string) {
        inline = v;
      },
      get fontSize() {
        return inline;
      },
    },
    get offsetWidth() {
      return em * px();
    },
    get scrollWidth() {
      return em * px();
    },
    ownerDocument: { defaultView: { getComputedStyle: () => ({ fontSize: `${px()}px` }) } },
    size: () => inline,
  };
  return el as unknown as HTMLElement & { size: () => string };
}

describe('HUD labels fit without a sideways squeeze (item 55, T-U8)', () => {
  it('a label that fits keeps its size', () => {
    const el = label(4, 13);
    expect(fitLabel(el, 60)).toBe(true);
    expect(el.size()).toBe('');
  });

  it('a wider label shrinks evenly, in half pixels, to fit', () => {
    const el = label(60 / 13, 13);
    expect(fitLabel(el, 55)).toBe(true);
    expect(el.size()).toBe('11.5px');
  });

  it('never below the 11 px floor: the caller then shows the icon alone or an ellipsis', () => {
    const wide = label(8, 13);
    expect(fitLabel(wide, 60)).toBe(false);
    expect(wide.size()).toBe(`${FIT_FLOOR_PX}px`);
    const small = label(6, 11);
    expect(fitLabel(small, 50)).toBe(false);
    expect(small.size()).toBe('');
  });
});
