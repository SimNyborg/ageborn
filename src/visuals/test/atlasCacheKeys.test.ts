/**
 * A unit's 1x and `.hd` sheets define the same frame names. Pixi's spritesheet parser caches every frame globally
 * under `cachePrefix + name`, so without a prefix per file the second sheet logged "[Cache] already has key" for
 * every frame (polish-fix 2). The loader gives each file its own prefix; the drawn textures are unchanged.
 */
import { describe, expect, it } from 'vitest';
import { Spritesheet, Texture, spritesheetAsset } from 'pixi.js';
import { sheetLoadRequest } from '../adapters/atlas';

const FRAMES = {
  friar_walk_07: { frame: { x: 0, y: 0, w: 4, h: 4 }, sourceSize: { w: 4, h: 4 }, spriteSourceSize: { x: 0, y: 0, w: 4, h: 4 } },
  friar_walk_07_team: { frame: { x: 4, y: 0, w: 4, h: 4 }, sourceSize: { w: 4, h: 4 }, spriteSourceSize: { x: 0, y: 0, w: 4, h: 4 } },
};

async function parsed(url: string): Promise<Spritesheet> {
  const sheet = new Spritesheet({
    texture: Texture.WHITE.source,
    data: { frames: FRAMES, meta: { scale: 1 }, animations: { walk: ['friar_walk_07'] } },
    cachePrefix: sheetLoadRequest(url).data.cachePrefix,
  });
  await sheet.parse();
  return sheet;
}

describe('atlas sheets in the Pixi cache', () => {
  it('loads a sheet by its URL with a cache prefix of its own', () => {
    const r = sheetLoadRequest('/ageborn/art/units/medieval/friar.json');
    expect(r.src).toBe('/ageborn/art/units/medieval/friar.json');
    expect(r.data.cachePrefix).not.toBe(sheetLoadRequest('/ageborn/art/units/medieval/friar.hd.json').data.cachePrefix);
  });

  it('gives the 1x and HD sheets of a unit disjoint cache keys, and keeps the frame names of their own textures', async () => {
    const urls = ['/ageborn/art/units/medieval/friar.json', '/ageborn/art/units/medieval/friar.hd.json'];
    const keys = await Promise.all(
      urls.map(async (url) => {
        const sheet = await parsed(url);
        // a set draws from the sheet's own textures and animations, keyed by the bare frame names
        expect(Object.keys(sheet.textures).sort()).toEqual(['friar_walk_07', 'friar_walk_07_team']);
        expect(sheet.animations['walk']?.[0]).toBe(sheet.textures['friar_walk_07']);
        return Object.keys(spritesheetAsset.cache!.getCacheableAssets([url], sheet));
      }),
    );
    const [a, b] = keys as [string[], string[]];
    expect(a).toHaveLength(3);
    expect(b).toHaveLength(3);
    expect(a.filter((k) => b.includes(k))).toEqual([]);
    expect(a).toContain('/ageborn/art/units/medieval/friar.json#friar_walk_07');
  });
});
