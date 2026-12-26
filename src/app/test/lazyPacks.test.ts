/**
 * The app loads the switched-off packs its content needs before the first screen (R4 follow-up D14): none for the live
 * content while the founder switch and drop 3 are off, the founder screens with the founder switch on, drop 3's beats
 * for content with a drop-3 card. A fresh module graph is used (the test setup loads both packs up front).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { content, founderPreview } from '@/content';
import { drop3ShowContent } from '@/render/showcase/test/drop3Show';

beforeEach(() => {
  vi.resetModules();
});

async function fresh() {
  const app = await import('../lazyPacks');
  const sig = await import('@/render/showcase/signature');
  const founder = await import('@/ui/screens/founder/lazy');
  return { load: app.loadLazyPacks, drop3: () => sig.drop3BeatsLoaded(), founder: () => founder.founderUi() !== null };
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

  it("loads drop 3's beats for drop-3 content", async () => {
    const f = await fresh();
    await f.load(drop3ShowContent());
    expect([f.drop3(), f.founder()]).toEqual([true, false]);
  });
});
