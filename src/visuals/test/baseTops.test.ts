/**
 * How tall every base stands without its flags (item 38): the battle camera fits the view over a base to it
 * (`Camera.setBaseTops`), and the height comes from the base's own sheet (`bodyTopLu`). A released skin without one, or
 * one taller than any base so far, fails here instead of hiding its top behind the panels in battle.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { AGES } from '../ages';
import { bodyTopLu } from '../adapters/world/atlasBaseView';
import type { WorldSheet } from '../adapters/worldAtlas';
import { baseSheetSource, baseSkinSheetSource, WORLD_BASE_SKINS } from '../manifest.world';

interface Json {
  animations: Record<string, string[]>;
  frames: Record<string, { anchor: { x: number; y: number }; spriteSourceSize: { y: number }; sourceSize: { h: number } }>;
  meta: { scale: string; ageborn: { pxPerLu: number; heightLu: number } };
}
const SHEETS = import.meta.glob(['/public/art/bases/*.json', '/public/art/bases/skins/*.json', '!**/*.collapse.json', '!**/thumbs.json'], { import: 'default', eager: true }) as Record<string, Json>;

/** The sheet's undamaged body as Pixi loads it (frames in px over `meta.scale`). */
function topOf(source: string): number | null {
  const j = SHEETS[`/public/${source}`];
  const f = j?.frames[j.animations['body']?.[0] ?? ''];
  if (!j || !f) return null;
  const res = Number(j.meta.scale);
  const body = { defaultAnchor: f.anchor, orig: { height: f.sourceSize.h / res }, trim: { y: f.spriteSourceSize.y / res } };
  return bodyTopLu({ animations: { body: [body] }, luPerUnit: res / j.meta.ageborn.pxPerLu } as unknown as WorldSheet);
}

describe("a base's height comes with its sheet", () => {
  const skins = content.cosmetics.collections.items.filter((x) => x.collection === 'baseSkin' && x.released !== false).map((x) => x.id);

  it('every released base skin, and every age, has one the camera can fit', () => {
    expect(skins.length).toBeGreaterThan(20);
    const ages = AGES.filter((a) => SHEETS[`/public/${baseSheetSource(a)}`]);
    expect(ages.length).toBeGreaterThanOrEqual(8);
    for (const source of [...ages.map(baseSheetSource), ...skins.map(baseSkinSheetSource), ...Object.keys(WORLD_BASE_SKINS).map(baseSkinSheetSource)]) {
      const top = topOf(source);
      expect(top, source).not.toBeNull();
      expect(top!, source).toBeGreaterThan(270);
      // the tallest so far is 370: a taller one needs a look at 844 x 340, where the view has the least height
      expect(top!, source).toBeLessThanOrEqual(371);
    }
  });

  it('is what the drawn pixels measure (push 6)', () => {
    for (const [source, lu] of [[baseSheetSource('bronze'), 316], [baseSheetSource('industrial'), 369], [baseSkinSheetSource('clocktower_works'), 369], [baseSkinSheetSource('rose_keep'), 353], [baseSkinSheetSource('frost_cave'), 311]] as const) {
      expect(Math.abs(topOf(source)! - lu), source).toBeLessThan(2);
    }
  });
});
