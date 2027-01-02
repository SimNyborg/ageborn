/**
 * The service loaders of the ranks preview (`?dev=1&ranks=1&game=1`, `ranksSwitch.ts`; queue item 9): the content with
 * the ranks switch on and the service frames released (`ranksPreview` in `src/content/ranks.ts`), the meta rules bound
 * to it (promotions, Dust, frames, found players' ranks), and a save of the preview's own, seeded once from the save the
 * URL without the flag reads.
 *
 * Dev builds and the owner preview only: `buildServices` loads this module behind
 * `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__`, so the live build never reaches it.
 */
import type { CompiledContent } from '@/contracts';
import { ranksPreview, type Content } from '@/content';
import { createMeta } from '@/meta';
import { browserStorage, createBrowserSaveStore, SAVE_KEYS } from '@/save';
import { ranksStorage, seedRanksSave } from './ranksSwitch';
import type { Loaders } from './services';

/** `base` with the content, meta and save of the ranks preview. */
export function ranksLoaders(base: Loaders): Loaders {
  // One copy for the content and the meta, so both see the same object.
  let made: Promise<CompiledContent> | null = null;
  const real = base.content.real;
  const content = (): Promise<CompiledContent> => {
    if (!real) return Promise.reject(new Error('[services] no real content to preview the ranks on'));
    // the real loader gives the full `Content` (`@/content`), which `ranksPreview` copies
    made ??= real().then((c) => ranksPreview(c as Content));
    return made;
  };
  return {
    ...base,
    content: { ...base.content, real: content },
    meta: { ...base.meta, real: async () => createMeta(await content()) },
    save: {
      ...base.save,
      real: async () => {
        const { storage, available } = browserStorage();
        if (!available) return createBrowserSaveStore({ storage, storageUnavailable: true });
        seedRanksSave(storage, [SAVE_KEYS.slotA, SAVE_KEYS.slotB]);
        return createBrowserSaveStore({ storage: ranksStorage(storage, true) });
      },
    },
  };
}
