/**
 * Where the player was in the Card Album (R6 battle review, finding 1): its tab, the age section at the top and how
 * far into it, and the filters. Kept per router entry, so Back from a Card detail (or a return to the tab) shows the
 * album as it was left, while any new visit to the album starts fresh. Plain module state: places of entries no longer
 * in the router's stack are dropped whenever one is looked up.
 */
import type { AgeId } from '@/contracts';
import type { DexFilter } from '../model/dex';
import type { KeywordPick } from './keywordFilter';

export type AlbumTab = 'cards' | 'skins' | 'feats';

export interface AlbumPlace {
  tab?: AlbumTab;
  /** The age section at the top of the scroll and the scroll's distance past that section's top (px). */
  at?: { age: AgeId; offset: number };
  filter?: DexFilter;
  kw?: KeywordPick;
}

/** Per router (each has its own entry keys: the app's, a test's, Settings over a battle). */
const byRouter = new WeakMap<object, Map<number, AlbumPlace>>();

/**
 * The place of `router`'s entry `key` (a new, empty one the first time); `live` are the keys still in its stack.
 */
export function albumPlace(router: object, key: number | undefined, live: readonly number[]): AlbumPlace {
  let places = byRouter.get(router);
  if (!places) {
    places = new Map();
    byRouter.set(router, places);
  }
  for (const k of [...places.keys()]) if (!live.includes(k)) places.delete(k);
  if (key === undefined) return {};
  let p = places.get(key);
  if (!p) {
    p = {};
    places.set(key, p);
  }
  return p;
}
