/** Backdrop parallax on the scrolling camera (DESIGN A17.7). */
import { describe, expect, it } from 'vitest';
import { PARALLAX, placeLayer, SKY_BAND_MARGIN_LU, SKY_BAND_TOP_LU, skyBandScale } from '../adapters/procedural/backdropView';
import { WORLD } from '../style';

const FRAME = { x0: -260, width: 1720 };

/** World range the layer covers for a placement. */
function covers(p: ReturnType<typeof placeLayer>): [number, number] {
  return [p.offset + FRAME.x0 * p.stretch, p.offset + (FRAME.x0 + FRAME.width) * p.stretch];
}

describe('backdrop parallax (A17.7)', () => {
  it('uses the A17.7 factors: sky 0.05, far 0.25, mid 0.55, ground 1', () => {
    expect(PARALLAX).toEqual({ sky: 0.05, far: 0.25, mid: 0.55, ground: 1 });
  });

  for (const view of [923, 1100, 1400, 1750]) {
    it(`always covers a ${view} lu view from one end of the world to the other`, () => {
      for (const kind of ['sky', 'far', 'mid'] as const) {
        for (let left = WORLD.worldLeftLu; left <= WORLD.worldRightLu - view + 1e-6; left += 50) {
          const [a, b] = covers(placeLayer(FRAME, PARALLAX[kind], left, view));
          expect(a).toBeLessThanOrEqual(left + 1e-6);
          expect(b).toBeGreaterThanOrEqual(left + view - 1e-6);
        }
      }
    });
  }

  it('still covers the view while the rubber band pulls it up to 60 lu past either end, holding still on screen (SMALL-FIXES-5 item 1)', () => {
    for (const view of [923, 1178, 1400, 1750]) {
      for (const kind of ['sky', 'far', 'mid'] as const) {
        const atLeft = placeLayer(FRAME, PARALLAX[kind], WORLD.worldLeftLu, view);
        const atRight = placeLayer(FRAME, PARALLAX[kind], WORLD.worldRightLu - view, view);
        for (const past of [20, 60]) {
          const l = WORLD.worldLeftLu - past;
          const [a, b] = covers(placeLayer(FRAME, PARALLAX[kind], l, view));
          expect(a).toBeLessThanOrEqual(l + 1e-6);
          expect(b).toBeGreaterThanOrEqual(l + view - 1e-6);
          // on screen (offset minus the camera's left) it stands where it stood at the end
          expect(placeLayer(FRAME, PARALLAX[kind], l, view).offset - l).toBeCloseTo(atLeft.offset - WORLD.worldLeftLu);
          const r = WORLD.worldRightLu - view + past;
          const [c, d] = covers(placeLayer(FRAME, PARALLAX[kind], r, view));
          expect(c).toBeLessThanOrEqual(r + 1e-6);
          expect(d).toBeGreaterThanOrEqual(r + view - 1e-6);
          expect(placeLayer(FRAME, PARALLAX[kind], r, view).offset - r).toBeCloseTo(atRight.offset - (WORLD.worldRightLu - view));
        }
      }
    }
  });

  it('moves at its factor of the camera movement (lower only when the art is too narrow)', () => {
    const a = placeLayer(FRAME, 0.25, 0, 923);
    const b = placeLayer(FRAME, 0.25, 100, 923);
    // Its world offset moves by (1 - factor) of the camera move, so on screen it moves at the factor.
    expect(b.offset - a.offset).toBeCloseTo(75);
    expect(a.factor).toBe(0.25);
    expect(placeLayer(FRAME, 0.55, 0, 1400).factor).toBeCloseTo((1720 - 1400) / (2360 - 1400));
  });

  it('brings the sky band (the code flocks) under the top of a short view and keeps it as authored on a tall one', () => {
    // a desktop view keeps the band 312-418 lu up
    expect(skyBandScale(1000)).toBe(1);
    expect(skyBandScale(SKY_BAND_TOP_LU + SKY_BAND_MARGIN_LU)).toBe(1);
    // a phone ends about 317 lu up: the whole band flies inside it, its top the margin under the edge
    for (const above of [275, 317, 360]) {
      const k = skyBandScale(above);
      expect(k).toBeLessThan(1);
      for (const y of [-312, -348, -382, -418]) {
        expect(y * k).toBeGreaterThanOrEqual(-(above - SKY_BAND_MARGIN_LU) - 1e-6);
        expect(y * k).toBeLessThan(-above * 0.4);
      }
    }
  });

  it('shrinks toward the ground line when the view is short (phones)', () => {
    const p = placeLayer(FRAME, 0.25, 0, 923, 0.8);
    expect(p.scaleY).toBe(0.8);
    const [a, b] = covers(p);
    expect(a).toBeLessThanOrEqual(0);
    expect(b).toBeGreaterThanOrEqual(923);
  });
});
