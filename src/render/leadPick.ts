/**
 * The lead picker (queue item 28 prototype; item28-unit-control.md 6.10): which of your troops a tap on the lane
 * means. A tap picks the own ground troop whose drawn body, grown by 12 px, holds the point (the one drawn in front
 * wins), else the nearest own troop within 32 px of the tap inside the unit band (from 80 px above the ground line
 * to 10 px below it). Pure, in screen px, so it is tested without a canvas.
 */
import type { Pt } from '@/contracts';

/** The body box grows this much on every side (CSS px). */
export const PICK_GROW_PX = 12;
/** The fallback radius around a troop's feet (CSS px). */
export const PICK_NEAR_PX = 32;
/** The unit band around the ground line (CSS px): from this far above it to `PICK_BAND_BELOW_PX` below it. */
export const PICK_BAND_ABOVE_PX = 80;
export const PICK_BAND_BELOW_PX = 10;

/** One pickable troop as drawn: its feet and its body box in screen px, and its draw order (higher is in front). */
export interface PickBody {
  id: number;
  /** Feet (screen px). */
  x: number;
  y: number;
  /** Body box (screen px): left, right, top (y of the head); the bottom is the feet. */
  left: number;
  right: number;
  top: number;
  /** Draw order: a larger value is drawn in front. */
  z: number;
}

/** The troop a tap at `at` picks, or null. `groundY` is the ground line's screen y. */
export function pickTroop(at: Pt, bodies: readonly PickBody[], groundY: number): number | null {
  let hit: PickBody | null = null;
  for (const b of bodies) {
    const inBox = at.x >= b.left - PICK_GROW_PX && at.x <= b.right + PICK_GROW_PX && at.y >= b.top - PICK_GROW_PX && at.y <= b.y + PICK_GROW_PX;
    if (inBox && (hit === null || b.z > hit.z)) hit = b;
  }
  if (hit) return hit.id;
  if (at.y < groundY - PICK_BAND_ABOVE_PX || at.y > groundY + PICK_BAND_BELOW_PX) return null;
  let best: PickBody | null = null;
  let bestD = PICK_NEAR_PX;
  for (const b of bodies) {
    const d = Math.hypot(at.x - b.x, at.y - Math.min(b.y, Math.max(b.top, at.y)));
    if (d <= bestD) {
      bestD = d;
      best = b;
    }
  }
  return best ? best.id : null;
}
