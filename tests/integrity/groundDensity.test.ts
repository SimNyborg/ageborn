/**
 * The ground images' density (D8 of the R4 review): the game reads a ground's px per lu from its width over the ground
 * frame's (`groundPxPerLu`), so a ground the pipeline renders denser for dense screens (`grounds.py` GROUND_PPL, the
 * Bronze road at 2.0) needs no table in the code. Every installed ground must give a sane density, keep the frame's
 * height at that density, and stay under the 4096 px texture limit.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GROUND_FRAME } from '../../src/visuals/backdrops/ground';
import { GROUND_IMAGE_PX_PER_LU, groundPxPerLu } from '../../src/visuals/adapters/procedural/backdropView';

const DIR = join(process.cwd(), 'public/art/ground');

/** A WebP file's canvas size from its header (lossy `VP8 `, lossless `VP8L` or extended `VP8X`). */
function webpSize(buf: Buffer): { width: number; height: number } {
  expect(buf.toString('ascii', 0, 4)).toBe('RIFF');
  expect(buf.toString('ascii', 8, 12)).toBe('WEBP');
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return { width: 1 + (b & 0x3fff), height: 1 + ((b >> 14) & 0x3fff) };
  }
  if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  throw new Error(`unknown WebP chunk ${chunk}`);
}

describe('the ground images\' density', () => {
  it('reads 1.3 from a 1x ground and 2.0 from a ground rendered at 2.0', () => {
    expect(groundPxPerLu({ width: Math.round(GROUND_FRAME.width * 1.3) })).toBe(1.3);
    expect(groundPxPerLu({ width: GROUND_FRAME.width * 2 })).toBe(2);
  });

  it('falls back to the 1x density for a width that gives no sane one', () => {
    expect(groundPxPerLu({ width: 0 })).toBe(GROUND_IMAGE_PX_PER_LU);
    expect(groundPxPerLu({ width: GROUND_FRAME.width * 9 })).toBe(GROUND_IMAGE_PX_PER_LU);
    expect(groundPxPerLu({ width: Number.NaN })).toBe(GROUND_IMAGE_PX_PER_LU);
  });

  it('every installed ground keeps the frame at its density, under the 4096 px texture limit', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.webp'));
    expect(files.length).toBeGreaterThanOrEqual(10);
    const dense: string[] = [];
    for (const f of files) {
      const { width, height } = webpSize(readFileSync(join(DIR, f)));
      const ppl = groundPxPerLu({ width });
      expect(Math.abs(width / ppl - GROUND_FRAME.width), f).toBeLessThan(1);
      expect(Math.abs(height / ppl - GROUND_FRAME.height), f).toBeLessThan(1);
      expect(width, f).toBeLessThanOrEqual(4096);
      if (ppl > GROUND_IMAGE_PX_PER_LU) dense.push(f);
    }
    // the Bronze road's wall is drawn for dense screens (D8); the rest are 1x until their own pass
    expect(dense).toEqual(['bronze_road.webp']);
  });
});
