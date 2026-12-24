/**
 * ART-2 (2026-12-24): the art provider learns the signature drop the built content carries, so the unit sheets'
 * drop-only pose sheets load only on content that plays them: the live game's drop (`LIVE_SIGNATURE_DROP`), or a
 * dev preview's (`?dev=1&sig=<drop>`); a preview of a drop the build lacks runs on the live content and its drop.
 */
import { describe, expect, it } from 'vitest';
import { LIVE_SIGNATURE_DROP } from '@/content';
import { LATEST_SIGNATURE_DROP } from '@/content/drops';
import { FixedClock } from '@/contracts/fakes/clock';
import { buildServices, DEFAULT_CHOICE } from '../services';

const choice = { ...DEFAULT_CHOICE, audio: 'fake' as const, save: 'memory' as const };
const dropOf = (art: unknown): number | undefined => (art as { signatureDrop?: number }).signatureDrop;

describe("the art provider's signature drop (ART-2)", () => {
  it("is the live game's drop on the live content", async () => {
    const s = await buildServices({ choice, clock: new FixedClock() });
    expect(dropOf(s.createArt())).toBe(LIVE_SIGNATURE_DROP);
    expect(dropOf(s.createArt({ quality: 'lite' }))).toBe(LIVE_SIGNATURE_DROP);
  });

  it("is a preview's drop on that drop's content", async () => {
    const s = await buildServices({ choice, clock: new FixedClock(), signatures: LATEST_SIGNATURE_DROP, warn: () => {} });
    expect(dropOf(s.createArt())).toBe(LATEST_SIGNATURE_DROP);
  });

  it('is the live drop when a preview asks for a drop this build lacks (the live content runs)', async () => {
    const s = await buildServices({ choice, clock: new FixedClock(), signatures: LATEST_SIGNATURE_DROP + 7, warn: () => {} });
    expect(dropOf(s.createArt())).toBe(LIVE_SIGNATURE_DROP);
  });
});
