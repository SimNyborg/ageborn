/**
 * The victory scene's sun and the Samurai Age (item 15, `item15-samurai-age.md` 6.10; review of phase 3 round 2). The
 * shared victory stage paints a sun with twelve rays in the foe's half, where a Samurai General (Lady Angler, or a
 * Samurai Commander) pops up; 6.10 bans rays behind any sun or character in the age's victory art. The scene knows
 * only looks, not ages, so the fix belongs to the art round (a glow-only sun, as the battle sky has). Until then this
 * gate fails the moment `SHOGUN_LIVE` turns on while the sun still has rays. The loss stage draws its moon with the
 * same `sun('loss')` in the foe's half, so the gate reads every mood.
 *
 * When the art round removes the rays, delete the first case ("today the stage sun has rays") together with this
 * gate: it fails then by design, and that failure is the fix landing, not a break.
 */
import { describe, expect, it } from 'vitest';
import { SHOGUN_LIVE } from '@/content/raw/shogun';
import { sun } from '../art';

/** True while the stage's sun or the loss moon draws its rays (a shape besides the disc). */
const rayed = (): boolean => (['win', 'draw', 'loss'] as const).some((m) => sun(m).shapes.length > 1);

describe('the victory sun beside a Samurai General', () => {
  it('today the stage sun has rays (so the gate below is live)', () => {
    expect(rayed()).toBe(true);
  });

  it('blocks SHOGUN_LIVE while the victory sun still has rays', () => {
    expect(SHOGUN_LIVE && rayed(), 'the victory scene paints a rayed sun; 6.10 bans it beside a Samurai General').toBe(false);
  });
});
