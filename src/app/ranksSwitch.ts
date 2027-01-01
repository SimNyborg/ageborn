/**
 * The ranks preview switch (queue item 9; design `docs/design-history/item9-item1-ranks-and-rating.md` 6.1-6.3):
 * `?dev=1&ranks=1&game=1` runs the whole game, real Ranked included, on `ranksPreview(content)` (the service ranks
 * switch on and the service frames released), so the owner can play the ladder with ranks before they ship and read
 * the promotions, the Dust and the frames as players will get them. `content.ranks.enabled` itself stays false.
 *
 * Dev only (and the owner preview, `devSwitches.ts`), like `mintSwitch.ts`: the live production build ignores the flag,
 * and the loader (`ranksPreview.ts`) sits behind the literal `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__` in
 * `services.ts`, so no ranks chunk reaches the live build.
 *
 * The preview keeps a save of its own (`ageborn.ranks/` in front of the usual keys, inside the owner preview's own
 * prefix there): a promotion pays Dust and grants frames, which must not leak into the preview's plain save. That save
 * is seeded once from the save the same URL without `ranks=1` reads (the owner's preview save, a copy of the live one),
 * so the counting wins the owner has already played (counted since save v17) put them on their real rank at once. The
 * preview list's "Copy my live save again" (`reseedInstalled`) clears every preview key, this one's included, so the
 * next ranks open seeds again from the fresh copy.
 */
import { DEV_SWITCHES } from './devSwitches';
import type { PreviewableStorage } from './sigSwitch';

/** The URL flag (with `dev=1`). `&game=1` boots the game instead of the dev page list (`main.tsx`). */
export const RANKS_PARAM = 'ranks';

/** The key prefix of the ranks preview's own storage. */
export const RANKS_PREFIX = 'ageborn.ranks/';

/** Set (behind {@link RANKS_PREFIX}) once the preview has copied the save, so it never copies over its own progress. */
export const RANKS_SEEDED_KEY = '.seeded';

/** Whether a URL asks for the ranks preview (`?dev=1&ranks=1`; never in the live build). */
export function ranksFromUrl(search: string, dev: boolean = DEV_SWITCHES): boolean {
  if (!dev) return false;
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get(RANKS_PARAM) === '1';
}

/** The page's ranks switch (false outside a browser). */
export function pageRanks(): boolean {
  const s = (globalThis as { location?: { search?: unknown } }).location?.search;
  return typeof s === 'string' && ranksFromUrl(s);
}

/** The storage the ranks preview writes to: every key of `base` behind {@link RANKS_PREFIX} (`base` itself when off). */
export function ranksStorage<T extends PreviewableStorage>(base: T, on: boolean): T | PreviewableStorage {
  if (!on) return base;
  const keys = (): string[] => {
    const n = base.length;
    if (typeof n !== 'number' || typeof base.key !== 'function') return [];
    const out: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const k = base.key(i);
      if (k !== null && k.startsWith(RANKS_PREFIX)) out.push(k.slice(RANKS_PREFIX.length));
    }
    return out;
  };
  return {
    getItem: (k) => base.getItem(RANKS_PREFIX + k),
    setItem: (k, v) => base.setItem(RANKS_PREFIX + k, v),
    removeItem: (k) => base.removeItem(RANKS_PREFIX + k),
    get length() {
      return keys().length;
    },
    key: (i) => keys()[i] ?? null,
  };
}

/**
 * Starts the ranks preview's save, once, as a copy of the save `base` holds (the storage the save uses without the
 * flag): unless it seeded before, each of `slotKeys` is copied as it is (slots carry their own checksum) behind
 * {@link RANKS_PREFIX}, and the seed is marked. Writes only prefixed keys. Returns the number of slots copied; 0 when
 * it seeded before, when `base` has no save yet (the preview then starts a new save, which is its own), or when storage
 * is blocked or full.
 */
export function seedRanksSave(base: PreviewableStorage, slotKeys: readonly string[]): number {
  try {
    if (base.getItem(RANKS_PREFIX + RANKS_SEEDED_KEY) !== null) return 0;
    // a ranks save written before the marker existed is the preview's own progress: keep it
    if (slotKeys.some((k) => base.getItem(RANKS_PREFIX + k) !== null)) {
      base.setItem(RANKS_PREFIX + RANKS_SEEDED_KEY, '0');
      return 0;
    }
    let copied = 0;
    for (const k of slotKeys) {
      const text = base.getItem(k);
      if (text === null) continue;
      base.setItem(RANKS_PREFIX + k, text);
      copied += 1;
    }
    base.setItem(RANKS_PREFIX + RANKS_SEEDED_KEY, String(copied));
    return copied;
  } catch {
    return 0;
  }
}
