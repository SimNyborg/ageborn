/**
 * The tutorial bubble never covers the tap hand's swing (R7 flows review, finding 1; docs/feedback/r6-leftovers.md
 * item 6). Pure placement; the real screens are covered by tests/e2e/tutorial-hand.spec.ts.
 */
import { describe, expect, it } from 'vitest';
import { dragPath, handRect, handSweep, placeBubble, placeWithHand, type Rect } from '../ui/TutorialBubble';

const hit = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('the tutorial bubble and the hand (item 6)', () => {
  it('the minimap beat at 844x390: the bubble under the strip moves clear of the hand', () => {
    const strip: Rect = { x: 300, y: 50, w: 240, h: 22 };
    const old = placeBubble(strip, 240, 44, 844, 390, 390 * 0.12);
    const hand = handRect(strip.x + strip.w / 2, strip.y + strip.h / 2, false);
    expect(hit({ x: old.left, y: old.top, w: 240, h: 44 }, handSweep(hand))).toBe(true);
    const both = placeWithHand(strip, 240, 44, 844, 390, 390 * 0.12, [], false);
    expect(both.hand).not.toBeNull();
    expect(hit({ x: both.pos.left, y: both.pos.top, w: 240, h: 44 }, handSweep(both.hand!))).toBe(false);
  });

  it('holds for any small target anywhere on the four screens, or leaves the hand out', () => {
    for (const [W, H] of [
      [844, 390],
      [844, 340],
      [667, 375],
      [1280, 720],
    ] as const) {
      for (let x = 0; x < W - 40; x += 37) {
        for (let y = H * 0.12; y < H - 40; y += 29) {
          const t: Rect = { x, y, w: 44, h: 40 };
          for (const bw of [90, 250, 440]) {
            const r = placeWithHand(t, bw, 47, W, H, H * 0.12, [], false);
            if (r.hand) expect(hit({ x: r.pos.left, y: r.pos.top, w: bw, h: 47 }, handSweep(r.hand)), `${W}x${H} ${x},${y} ${bw}`).toBe(false);
          }
        }
      }
    }
  });

  it('the power drag: the bubble keeps off the hand\'s path when the screen has room', () => {
    const power: Rect = { x: 700, y: 300, w: 60, h: 60 };
    const path = dragPath(711, 327, -400, -140);
    const pos = placeBubble(power, 300, 47, 844, 390, 47, [], path);
    expect(path.some((p) => hit({ x: pos.left, y: pos.top, w: 300, h: 47 }, p))).toBe(false);
  });
});
