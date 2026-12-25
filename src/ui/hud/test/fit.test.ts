import { describe, expect, it } from 'vitest';
import { FIT_FLOOR_PX, RIM_LABEL_OVERHANG_PX, fitLabel, rimLabelAvail } from '../fit';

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

describe('the round buttons\' rim labels (Council, Evolve; job 11)', () => {
  const button = (w: number) => ({ clientWidth: w }) as unknown as HTMLElement;
  const pill = (padSide: number) =>
    ({ ownerDocument: { defaultView: { getComputedStyle: () => ({ paddingLeft: `${padSide}px`, paddingRight: `${padSide}px` }) } } }) as unknown as HTMLElement;

  it('may reach a pixel past the button each side, less the pill\'s padding and outline', () => {
    expect(RIM_LABEL_OVERHANG_PX).toBe(1);
    // a 44 px phone button with 2 px tags: 44 + 2 - 4 - 3
    expect(rimLabelAvail(button(44), pill(2))).toBe(39);
    // a 60 px desktop button with 5 px tags
    expect(rimLabelAvail(button(60), pill(5))).toBe(49);
  });

  it('"Council" (37 px at the 11 px floor) fits the narrowest phone\'s 44 px button with room to spare', () => {
    const avail = rimLabelAvail(button(44), pill(2));
    expect(avail - 37).toBeGreaterThanOrEqual(2);
    // two pills at their widest still keep 2 px between buttons 4 px apart
    expect(4 - 2 * RIM_LABEL_OVERHANG_PX).toBeGreaterThanOrEqual(2);
  });

  it('measures nothing without a button or a pill', () => {
    expect(rimLabelAvail(null, pill(2))).toBe(0);
    expect(rimLabelAvail(button(44), null)).toBe(0);
  });
});
