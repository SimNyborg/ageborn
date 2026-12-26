/**
 * The service loaders of a signatures preview (`?dev=1&sig=<drop>`, `sigSwitch.ts`): the drop's content, the meta
 * rules bound to it, and a save of the preview's own, started as a copy of the player's.
 *
 * Dev builds and the owner preview only: `buildServices` loads this module behind
 * `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__`, so the live build never reaches it. The drops' data (their
 * overlays and counter matrices) comes from `@/content/drops`, an entry of its own that the content chunk never
 * imports, so a build that loads this module lazily keeps that data in a lazy chunk.
 */
import type { CompiledContent, Loadout, SaveDoc, SaveStore } from '@/contracts';
import { content } from '@/content';
import { contentFor, SIGNATURE_DROP_IDS } from '@/content/drops';
import { createMeta } from '@/meta';
import { browserStorage, createBrowserSaveStore, SAVE_KEYS } from '@/save';
import type { Loaders } from './services';
import { isPreview, previewStorage, seedPreviewSave, type PreviewLike } from './sigSwitch';

/**
 * The preview's content: the drop's (item 15's `merge=1` on top), or for a drop this build does not define the live
 * content with a warning (merged on request).
 */
export function dropContent(p: PreviewLike, warn: (msg: string) => void): CompiledContent {
  const { drop, merge15 } = typeof p === 'number' ? { drop: p, merge15: false } : p;
  if (drop === 0 || SIGNATURE_DROP_IDS.includes(drop)) return drop === 0 && !merge15 ? content : contentFor({ signatures: drop, merge15 });
  warn(`[services] signatures drop ${drop} is not in this build, using the live content`);
  return merge15 ? contentFor({ signatures: 0, merge15 }) : content;
}

/** `base` with the real content, meta and save of a preview (none: `base` itself). */
export function previewLoaders(drop: PreviewLike, warn: (msg: string) => void, base: Loaders): Loaders {
  if (!isPreview(drop)) return base;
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
        const store = createBrowserSaveStore({ storage: previewStorage(storage, drop) });
        return typeof drop !== 'number' && drop.merge15 ? merge15SaveShim(store) : store;
      },
    },
  };
}

/** An empty loadout: every slot open. */
const EMPTY_LOADOUT: Loadout = { units: [null, null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null }, fort: null };

/**
 * Item 15's merge preview writes saves the live schema still reads: the merged content has no Cosmic, so a new
 * preset has no Cosmic loadout, and the schema (eight ages until the switch-on) would refuse the save. Every preset
 * missing one is written with an empty Cosmic loadout, which the merged meta never reads. The preview's own save only
 * (`ageborn.m15/`); the real migration is the save step in `src/save/merge15/step.ts`, registered at the switch-on.
 */
export function merge15SaveShim(store: SaveStore): SaveStore {
  const fill = (doc: SaveDoc): SaveDoc => {
    if (doc.warPlans.every((p) => p.loadouts.cosmic !== undefined)) return doc;
    return { ...doc, warPlans: doc.warPlans.map((p) => (p.loadouts.cosmic !== undefined ? p : { ...p, loadouts: { ...p.loadouts, cosmic: structuredClone(EMPTY_LOADOUT) } })) };
  };
  return {
    load: () => store.load(),
    save: (doc, o) => store.save(fill(doc), o),
    exportCode: (doc) => store.exportCode(fill(doc)),
    importCode: (code) => store.importCode(code),
    loadReplays: () => store.loadReplays(),
    pushReplay: (r) => store.pushReplay(r),
  };
}

