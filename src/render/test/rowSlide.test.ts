/**
 * Item 57 R5: a depth-row change eases in and out (a spring capped at the old constant pace) and a standing unit takes
 * a little step across it instead of gliding sideways. Presentation only.
 */
import { describe, expect, it } from 'vitest';
import { ROW_HALF_LIFE_MS, rowStepLift } from '../battleView';
import { springOffset } from '../contact';
import feel from '../feel.config.json';

const CAP = (feel as { tuning: { rowEaseLuPerSec: number } }).tuning.rowEaseLuPerSec;

describe('item 57 R5: the row change', () => {
  it('eases in and out: slow off the mark, never past the old pace, settles on the row', () => {
    const s = { x: 0, v: 0 };
    const dt = 1000 / 60;
    const steps: number[] = [];
    let t = 0;
    for (; t < 1000 && !(s.x === 12 && s.v === 0); t += dt) {
      const x0 = s.x;
      springOffset(s, 12, ROW_HALF_LIFE_MS, dt, CAP);
      steps.push(s.x - x0);
    }
    expect(s.x).toBe(12);
    // the first frame moves less than the old constant slide did (it starts from rest)
    expect(steps[0]!).toBeLessThan((CAP * dt) / 1000);
    // never faster than the cap
    for (const d of steps) expect(d).toBeLessThanOrEqual((CAP * dt) / 1000 + 1e-9);
    // it speeds up, then slows into the row (the last steps are small), with no overshoot
    const peak = Math.max(...steps);
    expect(peak).toBeGreaterThan(steps[0]!);
    expect(steps[steps.length - 1]!).toBeLessThan(peak * 0.5);
    for (const d of steps) expect(d).toBeGreaterThanOrEqual(0);
    // about as quick as before for a 12 lu row step (133 ms at the constant pace)
    expect(t).toBeLessThan(450);
  });

  it('a standing unit lifts a little over the move, most at its middle; light bodies more than heavy ones', () => {
    const base = { rowFrom: 0, rowTo: 10, air: false, dying: false, gait: { walking: false } };
    expect(rowStepLift({ ...base, y: 0, sizeLu: 24 })).toBe(0);
    expect(rowStepLift({ ...base, y: 10, sizeLu: 24 })).toBe(0);
    const mid = rowStepLift({ ...base, y: 5, sizeLu: 24 });
    expect(mid).toBeGreaterThan(1);
    expect(rowStepLift({ ...base, y: 2.5, sizeLu: 24 })).toBeLessThan(mid);
    expect(rowStepLift({ ...base, y: 5, sizeLu: 120 })).toBeLessThan(mid);
    // backwards across the rows too
    expect(rowStepLift({ ...base, rowFrom: 10, rowTo: 0, y: 5, sizeLu: 24 })).toBeCloseTo(mid, 9);
  });

  it('no step for a walker (it already steps), a flyer, a falling body, a unit in melee, or a drift under 2 lu', () => {
    const base = { rowFrom: 0, rowTo: 10, y: 5, sizeLu: 24, air: false, dying: false, gait: { walking: false } };
    expect(rowStepLift({ ...base, gait: { walking: true } })).toBe(0);
    expect(rowStepLift({ ...base, air: true })).toBe(0);
    expect(rowStepLift({ ...base, dying: true })).toBe(0);
    expect(rowStepLift({ ...base, engaged: true })).toBe(0);
    expect(rowStepLift({ ...base, rowTo: 1.5, y: 0.7 })).toBe(0);
  });
});
