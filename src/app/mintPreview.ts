/**
 * The service loaders of a Mint preview (`?dev=1&mint=1`, `mintSwitch.ts`; queue item 42): the Mint content (over a
 * signatures drop when the URL names one), the meta rules bound to it, and a save of the preview's own, started as a
 * copy of the player's with the Mints among its forts.
 *
 * Dev builds and the owner preview only: `buildServices` loads this module behind
 * `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__`, so the live build never reaches it, and the Mint overlay
 * (`@/content/mint`, an entry the live content never imports) stays out of it.
 */
import type { CompiledContent, SaveDoc, SaveStore } from '@/contracts';
import { content } from '@/content';
import { MINT_IDS, mintContentFor } from '@/content/mint';
import { createMeta } from '@/meta';
import { fortSlotUnlocked } from '@/meta/forts';
import { browserStorage, createBrowserSaveStore, SAVE_KEYS } from '@/save';
import { seedMintSave, mintStorage } from './mintSwitch';
import type { Loaders } from './services';
import { previewStorage, seedPreviewSave } from './sigSwitch';

/** The Mint content over `drop` (0: the live content); a failure falls back to the live content with a warning. */
export function mintContent(drop: number, warn: (msg: string) => void): CompiledContent {
  try {
    return mintContentFor(drop > 0 ? { signatures: drop } : {});
  } catch (e) {
    warn(`[services] the Mint content failed to build (${String(e)}), using the live content`);
    return content;
  }
}

/** A save with the Mints among its forts once the Fort slot is open (before, the slot's unlock grants them). */
export function withMints(doc: SaveDoc): SaveDoc {
  if (!fortSlotUnlocked(doc)) return doc;
  const owned = doc.fortsOwned ?? [];
  const missing = MINT_IDS.filter((id) => !owned.includes(id));
  return missing.length === 0 ? doc : { ...doc, fortsOwned: [...owned, ...missing] };
}

/**
 * The store as it is, except that `load` hands out its save with the Mints owned (`withMints`). A proxy, so the
 * store's own extras (flush hooks, status) stay as they are.
 */
function mintSaveStore<T extends SaveStore>(store: T): T {
  const load = async (): Promise<SaveDoc | null> => {
    const doc = await store.load();
    return doc ? withMints(doc) : doc;
  };
  return new Proxy(store, {
    get(target, key) {
      if (key === 'load') return load;
      const v: unknown = Reflect.get(target, key, target);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
}

/** `base` with the content, meta and save of a Mint preview over signatures `drop` (`base` itself when off). */
export function mintLoaders(on: boolean, drop: number, warn: (msg: string) => void, base: Loaders): Loaders {
  if (!on) return base;
  const keys = [SAVE_KEYS.slotA, SAVE_KEYS.slotB];
  return {
    ...base,
    content: { ...base.content, real: async () => mintContent(drop, warn) },
    meta: { ...base.meta, real: async () => createMeta(mintContent(drop, warn)) },
    save: {
      ...base.save,
      real: async () => {
        const { storage, available } = browserStorage();
        if (!available) return mintSaveStore(createBrowserSaveStore({ storage, storageUnavailable: true }));
        // the save the URL without `mint=1` reads: the player's own, or a signatures preview's (seeded first)
        seedPreviewSave(storage, drop, keys);
        const into = previewStorage(mintStorage(storage, true), drop);
        seedMintSave(into, previewStorage(storage, drop), keys);
        return mintSaveStore(createBrowserSaveStore({ storage: into }));
      },
    },
  };
}
