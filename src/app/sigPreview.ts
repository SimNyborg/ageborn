/**
 * The service loaders of a signatures preview (`?dev=1&sig=<drop>`, `sigSwitch.ts`): the drop's content, the meta
 * rules bound to it, and a save of the preview's own, started as a copy of the player's.
 *
 * Dev builds only: `buildServices` loads this module behind `import.meta.env.DEV`, so a production build never
 * reaches it. The drops' data (their overlays and counter matrices) comes from `@/content/drops`, an entry of its own
 * that the content chunk never imports, so a build that loads this module lazily keeps that data in a lazy chunk.
 */
import type { CompiledContent } from '@/contracts';
import { content } from '@/content';
import { contentFor, SIGNATURE_DROP_IDS } from '@/content/drops';
import { createMeta } from '@/meta';
import { browserStorage, createBrowserSaveStore, SAVE_KEYS } from '@/save';
import type { Loaders } from './services';
import { previewStorage, seedPreviewSave } from './sigSwitch';

/** The drop's content; a drop this build does not define falls back to the live content with a warning. */
export function dropContent(drop: number, warn: (msg: string) => void): CompiledContent {
  if (SIGNATURE_DROP_IDS.includes(drop)) return contentFor({ signatures: drop });
  warn(`[services] signatures drop ${drop} is not in this build, using the live content`);
  return content;
}

/** `base` with the real content, meta and save of a preview of `drop` (0: `base` itself). */
export function previewLoaders(drop: number, warn: (msg: string) => void, base: Loaders): Loaders {
  if (drop <= 0) return base;
  return {
    ...base,
    content: { ...base.content, real: async () => dropContent(drop, warn) },
    meta: { ...base.meta, real: async () => createMeta(dropContent(drop, warn)) },
    save: {
      ...base.save,
      real: async () => {
        const { storage, available } = browserStorage();
        if (!available) return createBrowserSaveStore({ storage, storageUnavailable: true });
        seedPreviewSave(storage, drop, [SAVE_KEYS.slotA, SAVE_KEYS.slotB]);
        return createBrowserSaveStore({ storage: previewStorage(storage, drop) });
      },
    },
  };
}
