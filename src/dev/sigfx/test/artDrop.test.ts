/**
 * The sigfx dev page's art (ART-2, 2026-12-24): the page plays the newest drop's content, so its art provider learns
 * that drop and a unit's drop-only pose sheets load with the unit's sheet, as in a battle on that content. A scene's
 * first charge never starts before its pose is in (each pose sheet used to load on its pose's first use, and the
 * Knights' run-up in `r.knight` was over before theirs arrived).
 */
import { describe, expect, it } from 'vitest';
import { LATEST_SIGNATURE_DROP } from '@/content/drops';
import { sigfxArtOptions } from '@/dev/sigfx/page';
import type { AtlasData, AtlasOptions } from '@/visuals/adapters/atlas';
import { createArtProvider } from '@/visuals/provider';

/** The real scenes' chargers (`real.ts`: `r.knight`, `r.chariot`, `r.charge`), whose charge is a drop-1 pose. */
const CHARGERS = ['art/units/medieval/destrier_knight.json', 'art/units/bronze/war_chariot.json', 'art/units/stone/tuskback.json'];

/** A provider from the page's options (or plain), on a fake loader that records the sheet files asked for. */
function provider(page: boolean): { art: ReturnType<typeof createArtProvider>; urls: string[] } {
  const art = createArtProvider({ ...(page ? sigfxArtOptions({ lite: false, dpr: 2, teamPreset: 'default' }) : { dpr: 2 }), warn: () => {} });
  const urls: string[] = [];
  const empty: AtlasData = { luPerUnit: 1, animations: {}, clips: {} };
  (art.atlas as unknown as { o: AtlasOptions }).o.load = async (url) => (urls.push(url.replace(/^.*\/art\/units\//, '')), { ...empty, animations: {}, clips: {} });
  return { art, urls };
}

describe("the sigfx page's art provider (ART-2)", () => {
  it('carries the newest drop with the page settings', () => {
    expect(sigfxArtOptions({ lite: false, dpr: 2, teamPreset: 'default' })).toEqual({ quality: 'high', dpr: 2, teamPreset: 'default', signatureDrop: LATEST_SIGNATURE_DROP });
    expect(sigfxArtOptions({ lite: true, dpr: 1, teamPreset: 'blueYellow' })).toEqual({ quality: 'lite', dpr: 1, teamPreset: 'blueYellow', signatureDrop: LATEST_SIGNATURE_DROP });
    expect(provider(true).art.signatureDrop).toBe(LATEST_SIGNATURE_DROP);
  });

  it("loads a charger's pose sheet with its sheet, before any pose is asked for (a plain provider does not)", async () => {
    for (const page of [true, false]) {
      const { art, urls } = provider(page);
      // (the fake files hold no frames: the merges warn that they added nothing)
      const warn = console.warn;
      console.warn = () => {};
      for (const source of CHARGERS) await art.atlas.extrasReady(source);
      console.warn = warn;
      for (const source of CHARGERS) {
        const slug = source.replace(/^art\/units\//, '').replace(/\.json$/, '');
        const pose = urls.filter((u) => u.startsWith(`${slug}.sig`));
        if (page) expect(pose, slug).toEqual([`${slug}.sig1.x.hd.json`]);
        else expect(pose, slug).toEqual([]);
      }
    }
  });
});
