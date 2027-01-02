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
import { SHOGUN } from '@/content/raw/shogun';
import { plannedStep } from '@/save/migrations/planned';
import { createMeta } from '@/meta';
import { browserStorage, createBrowserSaveStore, SAVE_KEYS } from '@/save';
import type { Loaders } from './services';
import { isPreview, previewStorage, seedPreviewSave, type PreviewableStorage, type PreviewLike } from './sigSwitch';

/**
 * The preview's content: the drop's (item 15's `merge=1` on top), or for a drop this build does not define the live
 * content with a warning (merged on request).
 */
export function dropContent(p: PreviewLike, warn: (msg: string) => void): CompiledContent {
  const { drop, merge15, shogun } = typeof p === 'number' ? { drop: p, merge15: false, shogun: false } : p;
  if (shogun === true) return contentFor({ signatures: drop, merge15: true, shogun: true });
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
        const own = previewStorage(storage, drop);
        const store = createBrowserSaveStore({ storage: own });
        if (typeof drop === 'number' || !drop.merge15) return store;
        return merge15SaveShim(drop.shogun === true ? shogunSaveShim(store, own) : store, own);
      },
    },
  };
}

/** The merge preview's own key: set once its first load has written the step's notes. */
export const MERGE15_NOTES_KEY = 'merge15.notes';

/** An empty loadout: every slot open. */
const EMPTY_LOADOUT: Loadout = { units: [null, null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null }, fort: null };

/**
 * Item 15's merge preview writes saves the live schema still reads: the merged content has no Cosmic, so a new
 * preset has no Cosmic loadout, and the schema (eight ages until the switch-on) would refuse the save. Every preset
 * missing one is written with an empty Cosmic loadout, which the merged meta never reads. The first load also writes
 * the step's one-time notes (`legacyCosmic`, the Army's "Your Cosmic deck" card, push 57 ruling 2) onto the presets,
 * once ({@link MERGE15_NOTES_KEY}), so the card can be seen and used in the preview. The preview's own save only
 * (`ageborn.m15/`); the real migration is the save step in `src/save/merge15/step.ts`, registered at the switch-on.
 */
export function merge15SaveShim(store: SaveStore, side?: PreviewableStorage): SaveStore {
  const fill = (doc: SaveDoc): SaveDoc => {
    if (doc.warPlans.every((p) => p.loadouts.cosmic !== undefined)) return doc;
    return { ...doc, warPlans: doc.warPlans.map((p) => (p.loadouts.cosmic !== undefined ? p : { ...p, loadouts: { ...p.loadouts, cosmic: structuredClone(EMPTY_LOADOUT) } })) };
  };
  const noted = (doc: SaveDoc): SaveDoc => {
    if (!side || side.getItem(MERGE15_NOTES_KEY) !== null) return doc;
    try {
      side.setItem(MERGE15_NOTES_KEY, '1');
    } catch {
      // storage blocked: the notes come again next time
    }
    const stepped = plannedStep('merge15').up!(structuredClone(doc)) as SaveDoc;
    return { ...doc, warPlans: doc.warPlans.map((p, i) => (p.legacyCosmic === undefined && stepped.warPlans[i]?.legacyCosmic ? { ...p, legacyCosmic: stepped.warPlans[i]!.legacyCosmic } : p)) };
  };
  return {
    load: async () => {
      const doc = await store.load();
      return doc === null ? null : noted(doc);
    },
    save: (doc, o) => store.save(fill(doc), o),
    exportCode: (doc) => store.exportCode(fill(doc)),
    importCode: (code) => store.importCode(code),
    loadReplays: () => store.loadReplays(),
    pushReplay: (r) => store.pushReplay(r),
  };
}


/** The preview's own key for the Samurai loadouts, which the live save schema (eight ages) would drop. */
export const SHOGUN_PREVIEW_KEY = 'shogun.preview';

/**
 * Item 15 phase 3's Samurai preview keeps what the live save schema cannot hold yet: each preset's Samurai loadout
 * (the schema's loadouts are the live ages until the switch-on, so `loadouts.shogun` would be dropped on load). They
 * live under {@link SHOGUN_PREVIEW_KEY} in the preview's own storage and rejoin the doc on every load. The first load
 * of a preview save also runs the planned save step once (`save/shogun/step.ts`: the starter kit, the starter loadouts
 * and the Road catch-up), keeping the doc's version, so the preview opens as a player's save would after the
 * switch-on. The preview's own save only (`ageborn.sig<drop>-shogun/`).
 */
export function shogunSaveShim(store: SaveStore, side: PreviewableStorage): SaveStore {
  type Kept = { plans: (Loadout | null)[] };
  const read = (): Kept | null => {
    try {
      const text = side.getItem(SHOGUN_PREVIEW_KEY);
      const v = text === null ? null : (JSON.parse(text) as Kept);
      return v !== null && Array.isArray(v.plans) ? v : null;
    } catch {
      return null;
    }
  };
  const keep = (doc: SaveDoc): void => {
    try {
      side.setItem(SHOGUN_PREVIEW_KEY, JSON.stringify({ plans: doc.warPlans.map((p) => (p.loadouts as Partial<Record<string, Loadout>>)[SHOGUN] ?? null) } satisfies Kept));
    } catch {
      // storage full or blocked: the loadouts come back as the starter ones next time
    }
  };
  const attach = (doc: SaveDoc, kept: Kept): SaveDoc => ({
    ...doc,
    warPlans: doc.warPlans.map((p, i) => {
      const l = kept.plans[i] ?? (p.loadouts as Partial<Record<string, Loadout>>)[SHOGUN];
      return l ? { ...p, loadouts: { ...p.loadouts, [SHOGUN]: l } } : p;
    }),
  });
  return {
    load: async () => {
      const doc = await store.load();
      if (doc === null) return null;
      const kept = read();
      if (kept !== null) return attach(doc, kept);
      // the first load: the planned step, once, with the doc's own version kept
      const stepped = plannedStep('shogun').up!(structuredClone(doc)) as SaveDoc;
      const out = { ...stepped, v: doc.v };
      keep(out);
      return out;
    },
    save: (doc, o) => {
      keep(doc);
      return store.save(doc, o);
    },
    exportCode: (doc) => store.exportCode(doc),
    importCode: (code) => store.importCode(code),
    loadReplays: () => store.loadReplays(),
    pushReplay: (r) => store.pushReplay(r),
  };
}
