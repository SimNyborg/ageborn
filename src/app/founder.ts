/**
 * The founder keepsake at the app's two fresh-save moments (queue item 35, design item35 4.2 and 7.4): the first
 * launch on a device (which is also where an unreadable save lands, `LocalSaveStore.load` returning null) and
 * Settings › Reset progress. Both build the new profile with `meta.newSave` and then hand it the device keepsake, so a
 * person who was a Founder on this device is the same Founder again: the hands they had filled, the banner, the frame,
 * the title and the picked skin, and no Amber a second time.
 *
 * With the founder switch off, or with no keepsake on the device, the fresh save is exactly `meta.newSave`'s.
 */
import type { Clock, CompiledContent, Meta, SaveDoc, SaveStore } from '@/contracts';
import type { FounderMemory, MetaRules } from '@/meta';

/** A store that may hold the device keepsake (`LocalSaveStore`; the fakes have none). */
type KeepsakeStore = SaveStore & { founderKeepsake?: () => FounderMemory | null };

/** The device keepsake, or null when the store has none (or cannot say). */
export function deviceKeepsake(store: SaveStore): FounderMemory | null {
  const s = store as KeepsakeStore;
  try {
    return typeof s.founderKeepsake === 'function' ? s.founderKeepsake() : null;
  } catch {
    return null;
  }
}

/** A brand-new profile for this device: `meta.newSave`, then the device's Founder restored when there is one. */
export function freshSave(meta: Meta, content: CompiledContent, clock: Clock, store: SaveStore, seed: number): SaveDoc {
  const fresh = meta.newSave(content, clock, seed);
  const restore = (meta as Partial<MetaRules>).restoreFounder;
  if (!restore) return fresh;
  return restore(fresh, content, deviceKeepsake(store), clock);
}
