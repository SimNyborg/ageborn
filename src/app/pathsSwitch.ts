/**
 * The upgrade paths dev switch (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` A.2, A.6):
 * `?dev=1&paths=1` runs the whole app, every screen and battle, on `withUpgradePaths(content)` (War Council III and
 * the turret paths), so the owner and the reviewers can play the prototype. It composes with the signatures
 * preview (`?dev=1&sig=1&paths=1`). Dev only (and the owner preview, `devSwitches.ts`): the live production build ignores it and never bundles the
 * overlay.
 *
 * Like the signatures preview (`sigSwitch.ts`), the preview never touches the player's own progress: its save,
 * replays, event log and open-match record live under keys of their own (`ageborn.paths/` before the usual key,
 * inside a signature preview's prefix when both are on), and its save starts as a copy of the player's.
 */
import { DEV_SWITCHES } from './devSwitches';
import type { PreviewableStorage } from './sigSwitch';

/** The URL flag (with `dev=1`). */
export const PATHS_PARAM = 'paths';

/** The key prefix of the preview's own storage. */
export const PATHS_PREFIX = 'ageborn.paths/';

/** Does the URL ask for the paths preview? Never in a production build, never without `dev=1`. */
export function pathsFromUrl(search: string, dev: boolean = DEV_SWITCHES): boolean {
  if (!dev) return false;
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get(PATHS_PARAM) === '1';
}

/** The storage the preview writes to: every key of `base` behind {@link PATHS_PREFIX}; `base` itself when off. */
export function pathsStorage<T extends PreviewableStorage>(base: T, on: boolean): T | PreviewableStorage {
  if (!on) return base;
  const keys = (): string[] => {
    const n = base.length;
    if (typeof n !== 'number' || typeof base.key !== 'function') return [];
    const out: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const k = base.key(i);
      if (k !== null && k.startsWith(PATHS_PREFIX)) out.push(k.slice(PATHS_PREFIX.length));
    }
    return out;
  };
  return {
    getItem: (k) => base.getItem(PATHS_PREFIX + k),
    setItem: (k, v) => base.setItem(PATHS_PREFIX + k, v),
    removeItem: (k) => base.removeItem(PATHS_PREFIX + k),
    get length() {
      return keys().length;
    },
    key: (i) => keys()[i] ?? null,
  };
}

/**
 * Starts the preview's save as a copy of the player's (`base` is the storage the save would use without the
 * preview): when none of `slotKeys` exists in the preview yet, each slot text is copied as it is. True when it copied.
 */
export function seedPathsSave(base: PreviewableStorage, slotKeys: readonly string[]): boolean {
  try {
    if (slotKeys.some((k) => base.getItem(PATHS_PREFIX + k) !== null)) return false;
    let copied = false;
    for (const k of slotKeys) {
      const text = base.getItem(k);
      if (text === null) continue;
      base.setItem(PATHS_PREFIX + k, text);
      copied = true;
    }
    return copied;
  } catch {
    // Storage blocked or full: the preview starts from a new save instead.
    return false;
  }
}

/** The page's flag (false outside a browser). */
export function pagePaths(): boolean {
  return typeof location === 'undefined' ? false : pathsFromUrl(location.search);
}
