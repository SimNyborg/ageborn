/**
 * A drop-3 warning's bubble keeps clear of what it names (REVIEW-D3V phase 2 item 1: the Dive caption covered the plane
 * it told the player to shoot down). The rects are the ones `BattleView.unitScreenRect` and `groundSpanScreen` gave in
 * a real Modern sandbox match on the drop-3 content (a Dive Bomber's telegraph over three standing Riflemen), with the
 * bubble's measured size (440 x 69 at 844 x 390 with two lines, 440 x 102 at 1280 x 720 with three).
 */
import { describe, expect, it } from 'vitest';
import { placeFree, type Rect } from '../ui/TutorialBubble';

const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const boxOf = (p: { left: number; top: number }, w: number, h: number): Rect => ({ x: p.left, y: p.top, w, h });

describe('the bubble keeps clear of a caption subject (REVIEW-D3V)', () => {
  const W = 844;
  const H = 390;
  const BW = 440;
  const BH = 69;
  const strip: Rect = { x: 215, y: 42, w: 420, h: 34 };
  // the plane at the right, the middle and the left of the lane, each with its locked shadow
  const cases: Record<string, Rect[]> = {
    right: [{ x: 560, y: 131, w: 107, h: 55 }, { x: 350, y: 256, w: 90, h: 40 }],
    middle: [{ x: 329, y: 131, w: 107, h: 55 }, { x: 294, y: 256, w: 90, h: 40 }],
    'middle right': [{ x: 460, y: 131, w: 107, h: 55 }, { x: 401, y: 256, w: 90, h: 40 }],
    left: [{ x: 60, y: 131, w: 107, h: 55 }, { x: 150, y: 256, w: 90, h: 40 }],
  };

  for (const [name, subject] of Object.entries(cases)) {
    it(`never covers the plane or its shadow with the plane at the ${name}, and stays on screen`, () => {
      const pos = placeFree(BW, BH, W, H, H * 0.12, [strip], subject);
      const box = boxOf(pos, BW, BH);
      for (const r of subject) expect(overlaps(box, r), JSON.stringify({ box, r })).toBe(false);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(W);
      expect(box.y).toBeGreaterThanOrEqual(H * 0.12);
      expect(box.y + box.h).toBeLessThanOrEqual(H);
    });
  }

  it('keeps the middle when nothing is in the way, and keeps clear of the minimap while a slot beside the plane is free', () => {
    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], [])).toMatchObject({ slot: 0, left: (W - BW) / 2, top: H * 0.38 - BH / 2 });
    for (const name of ['right', 'middle right', 'left'] as const) expect(overlaps(boxOf(placeFree(BW, BH, W, H, H * 0.12, [strip], cases[name]!), BW, BH), strip), name).toBe(false);
  });

  it('holds its slot while it stays clear, so it does not hop as the plane flies, and leaves it once the plane reaches it', () => {
    const first = placeFree(BW, BH, W, H, H * 0.12, [strip], cases.right!);
    expect(first.slot).toBe(1);
    // the plane flies on toward the middle: the left slot is still clear, so it stays
    const later = placeFree(BW, BH, W, H, H * 0.12, [strip], cases['middle right']!, first.slot);
    expect(later.slot).toBe(first.slot);
    // the plane reaches the left slot: the bubble moves
    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], cases.left!, first.slot).slot).not.toBe(first.slot);
  });

  it("keeps its edge slots inside a notched phone's safe area (47 px each side in landscape; REVIEW-D3V round 2)", () => {
    const notch = { l: 47, r: 47 };
    for (const [name, subject] of Object.entries(cases)) {
      const pos = placeFree(BW, BH, W, H, H * 0.12, [strip], subject, -1, notch);
      const box = boxOf(pos, BW, BH);
      for (const r of subject) expect(overlaps(box, r), `${name}: ${JSON.stringify({ box, r })}`).toBe(false);
      expect(box.x, name).toBeGreaterThanOrEqual(notch.l);
      expect(box.x + box.w, name).toBeLessThanOrEqual(W - notch.r);
    }
    // the plane at the right sends the bubble to the left slot, now just inside the housing's inset
    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], cases.right!, -1, notch)).toMatchObject({ slot: 1, left: 8 + 47 });
    // the plane left of the middle (under the middle and the left slot): the right slot, inset the same way
    const leftish: Rect[] = [{ x: 180, y: 131, w: 107, h: 55 }];
    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], leftish, -1, notch)).toMatchObject({ slot: 2, left: W - 8 - 47 - BW });
    // one-sided (the housing on the left only): the right slot keeps the plain edge
    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], leftish, -1, { l: 47, r: 0 })).toMatchObject({ slot: 2, left: W - 8 - BW });
    // the middle slot is unchanged
    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], [], -1, notch).left).toBe((W - BW) / 2);
  });

  it('keeps clear at 1280 x 720 too', () => {
    const subject: Rect[] = [{ x: 557, y: 299, w: 109, h: 56 }, { x: 527, y: 427, w: 91, h: 40 }];
    const box = boxOf(placeFree(440, 102, 1280, 720, 720 * 0.12, [], subject), 440, 102);
    for (const r of subject) expect(overlaps(box, r)).toBe(false);
  });
});
