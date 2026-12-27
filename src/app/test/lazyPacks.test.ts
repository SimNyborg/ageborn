/**
 * The app loads the switched-off packs its content needs before the first screen (R4 follow-up D14): none for the live
 * content while the founder switch and drop 3 are off, the founder screens with the founder switch on, drop 3's view
 * (its beats, its tells and its effect players; the R5 review's follow-up) for content with drop 3. A fresh module
 * graph is used (the test setup loads both packs up front).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { content, founderPreview } from '@/content';
import { contentFor } from '@/content/drops';
import { drop3ShowContent } from '@/render/showcase/test/drop3Show';

beforeEach(() => {
  vi.resetModules();
});

async function fresh() {
  const app = await import('../lazyPacks');
  const sig = await import('@/render/showcase/signature');
  const feel = await import('@/render/signatureFeel');
  const fx = await import('@/visuals/effects/signatureRecipes');
  const founder = await import('@/ui/screens/founder/lazy');
  const drop3 = (): boolean => {
    const parts = [sig.drop3BeatsLoaded(), feel.drop3FeelLoaded(), fx.drop3FxLoaded()];
    // drop 3's view loads as one
    expect(new Set(parts).size).toBe(1);
    return parts[0]!;
  };
  return { load: app.loadLazyPacks, needs: app.needsDrop3View, drop3, founder: () => founder.founderUi() !== null };
}

describe('the app loads the packs its content needs', () => {
  it('loads none for the live content', async () => {
    const f = await fresh();
    await f.load(content);
    expect([f.drop3(), f.founder()]).toEqual([false, false]);
  });

  it('loads the founder screens with the founder switch on', async () => {
    const f = await fresh();
    await f.load(founderPreview(content));
    expect([f.drop3(), f.founder()]).toEqual([false, true]);
  });

  it('knows drop-3 content: none of the live game, drop 1 or drop 2; drop 3 and its showcase', async () => {
    const f = await fresh();
    expect([content, contentFor({ signatures: 1 }), contentFor({ signatures: 2 }), contentFor({ signatures: 3 }), drop3ShowContent()].map(f.needs)).toEqual([false, false, false, true, true]);
  });

  it("loads drop 3's view for drop-3 content", async () => {
    const f = await fresh();
    await f.load(drop3ShowContent());
    expect([f.drop3(), f.founder()]).toEqual([true, false]);
  });
});
