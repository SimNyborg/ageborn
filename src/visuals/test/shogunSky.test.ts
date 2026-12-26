/**
 * The Samurai battle sky (item 15, `item15-samurai-age.md` 6.10; the orchestrator's ruling of phase 3 round 2): a
 * soft glow with no edge and no disc, so the contact sheet's question "any filled circle on a plain field?" finds
 * none. Every other age keeps its sun or moon disc.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId } from '@/contracts/ids';
import { SHOGUN } from '@/content/ages';
import { paintSky, SKY_FRAME } from '../backdrops/sky';

/** A 2D context that records each arc and the inner radius of each radial gradient. */
function recorder(): { ctx: CanvasRenderingContext2D; arcs: [number, number, number][]; radialInner: number[] } {
  const log = { arcs: [] as [number, number, number][], radialInner: [] as number[] };
  const grad = { addColorStop: () => undefined };
  const ctx = new Proxy({} as CanvasRenderingContext2D, {
    get: (_t, k) => {
      if (k === 'arc') return (x: number, y: number, rad: number) => log.arcs.push([x, y, rad]);
      if (k === 'createRadialGradient') return (_x0: number, _y0: number, r0: number) => (log.radialInner.push(r0), grad);
      if (k === 'createLinearGradient') return () => grad;
      return () => undefined;
    },
    set: () => true,
  });
  return { ctx, arcs: log.arcs, radialInner: log.radialInner };
}

/** Arcs centred on the sky's sun glow (the cloud banks are drawn with arcs too, away from it). */
const SUN_AT: Record<string, [number, number]> = { shogun: [1020, -540], stone: [980, -520], medieval: [250, -560], gunpowder: [1060, -470] };
const discs = (arcs: [number, number, number][], age: string): number =>
  arcs.filter(([x, y, rad]) => Math.hypot(x - SUN_AT[age]![0], y - SUN_AT[age]![1]) <= 20 && rad >= 15).length;

describe('the Samurai battle sky', () => {
  it('paints no disc, only glows, and its own glow starts at a point (no edge)', () => {
    const r = recorder();
    paintSky(r.ctx, SHOGUN as unknown as AgeId, SKY_FRAME);
    expect(discs(r.arcs, 'shogun')).toBe(0);
    expect(r.radialInner).toContain(0);
  });

  it('leaves the other ages their sun or moon disc', () => {
    for (const age of ['stone', 'medieval', 'gunpowder'] as AgeId[]) {
      const r = recorder();
      paintSky(r.ctx, age, SKY_FRAME);
      expect(discs(r.arcs, age), age).toBeGreaterThan(0);
    }
  });
});
