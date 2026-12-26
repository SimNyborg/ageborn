/**
 * The Mint dev switch (queue item 42, `docs/design-history/item42-gold-building.md` addendum A9): `?dev=1&mint=1`
 * runs the whole app on the Mint content (`mintContentFor`, the overlay behind `LIVE_MINT`), so the owner can try the
 * Mint in the War Plan and in battle before it ships. It composes with the signatures switch (`?dev=1&sig=1&mint=1`:
 * the drop's content, then the Mint). Dev only, like `sigSwitch.ts`: the live production build ignores it (the owner preview
 * build honours it, `devSwitches.ts`).
 *
 * A Mint preview never touches the player's progress either: its storage lives behind a prefix of its own
 * (`ageborn.mint/`, in front of a signatures preview's), its save starts as a copy of the player's, and the Mints are
 * added to that copy's forts.
 */
import { DEV_SWITCHES } from './devSwitches';
import type { PreviewableStorage } from './sigSwitch';

/** The URL flag (with `dev=1`). */
export const MINT_PARAM = 'mint';

/** The key prefix of a Mint preview's own storage. */
export const MINT_PREFIX = 'ageborn.mint/';

/** Whether a URL asks for the Mint preview (`?dev=1&mint=1`; never in a production build). */
export function mintFromUrl(search: string, dev: boolean = DEV_SWITCHES): boolean {
  if (!dev) return false;
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get(MINT_PARAM) === '1';
}

/** The storage a Mint preview writes to: every key of `base` behind {@link MINT_PREFIX} (`base` itself when off). */
export function mintStorage<T extends PreviewableStorage>(base: T, on: boolean): T | PreviewableStorage {
  if (!on) return base;
  const keys = (): string[] => {
    const n = base.length;
    if (typeof n !== 'number' || typeof base.key !== 'function') return [];
    const out: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const k = base.key(i);
      if (k !== null && k.startsWith(MINT_PREFIX)) out.push(k.slice(MINT_PREFIX.length));
    }
    return out;
  };
  return {
    getItem: (k) => base.getItem(MINT_PREFIX + k),
    setItem: (k, v) => base.setItem(MINT_PREFIX + k, v),
    removeItem: (k) => base.removeItem(MINT_PREFIX + k),
    get length() {
      return keys().length;
    },
    key: (i) => keys()[i] ?? null,
  };
}

/** The page's Mint switch (false outside a browser). */
export function pageMint(): boolean {
  return typeof location !== 'undefined' && mintFromUrl(location.search);
}

/**
 * Starts a Mint preview's save as a copy of the save the same URL without `mint=1` reads: when none of `slotKeys`
 * exists in `into` yet, each slot of `from` is copied over as it is (slots carry their own checksum). True when it
 * copied.
 */
export function seedMintSave(into: PreviewableStorage, from: PreviewableStorage, slotKeys: readonly string[]): boolean {
  try {
    if (slotKeys.some((k) => into.getItem(k) !== null)) return false;
    let copied = false;
    for (const k of slotKeys) {
      const text = from.getItem(k);
      if (text === null) continue;
      into.setItem(k, text);
      copied = true;
    }
    return copied;
  } catch {
    // Storage blocked or full: the preview starts from a new save instead.
    return false;
  }
}
