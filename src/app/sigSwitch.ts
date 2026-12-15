/**
 * The signatures dev switch (DESIGN A18.17.13, docs/signatures/PLAN.md section 6): `?dev=1&sig=<drop>` runs the
 * whole app, every screen and battle, on `contentFor({ signatures: <drop> })`, so the tracks and the owner can watch a
 * drop before it ships. Dev only: a dev build (the Vite dev server, `tools/art/serveTree.mjs`) honours it with
 * `dev=1`; a production build ignores it and never bundles a drop's content.
 *
 * A preview never touches the player's own progress. Its save, replays, event log and open-match record live under
 * keys of their own (`ageborn.sig<drop>/` before the usual key), and its save starts as a copy of the player's, so
 * the preview opens on their own collection while nothing it does (a Legion from a capsule, trophies, a reload in
 * the middle of a Ladder battle) can reach the live game's save.
 */

/** The URL flag (with `dev=1`). */
export const SIG_PARAM = 'sig';

/**
 * The signature drop a URL asks for: `?dev=1&sig=1` is drop 1; anything else (no `dev=1`, no number) is 0, and so is
 * every URL in a production build (the preview is dev only, so its content never enters the production bundle).
 */
export function signatureDropFromUrl(search: string, dev: boolean = import.meta.env.DEV): number {
  if (!dev) return 0;
  const q = new URLSearchParams(search);
  if (q.get('dev') !== '1') return 0;
  const v = q.get(SIG_PARAM);
  return v !== null && /^[1-9]$/.test(v) ? Number(v) : 0;
}

/** The key prefix of a preview's own storage. */
export function previewPrefix(drop: number): string {
  return `ageborn.sig${drop}/`;
}

/** The part of Web Storage the app's stores use (the save's `KeyValueStorage`, the event log's `KeyValueStore`). */
export interface PreviewableStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length?: number;
  key?(index: number): string | null;
}

/**
 * The storage a preview of `drop` writes to: every key of `base` behind {@link previewPrefix}, listed without it.
 * Drop 0 (no preview) returns `base` itself.
 */
export function previewStorage<T extends PreviewableStorage>(base: T, drop: number): T | PreviewableStorage {
  if (drop <= 0) return base;
  const prefix = previewPrefix(drop);
  const keys = (): string[] => {
    const n = base.length;
    if (typeof n !== 'number' || typeof base.key !== 'function') return [];
    const out: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const k = base.key(i);
      if (k !== null && k.startsWith(prefix)) out.push(k.slice(prefix.length));
    }
    return out;
  };
  return {
    getItem: (k) => base.getItem(prefix + k),
    setItem: (k, v) => base.setItem(prefix + k, v),
    removeItem: (k) => base.removeItem(prefix + k),
    get length() {
      return keys().length;
    },
    key: (i) => keys()[i] ?? null,
  };
}

/**
 * Starts a preview's save as a copy of the player's: when none of `slotKeys` exists in the preview yet, each slot
 * text of `base` is copied over as it is (slots carry their own checksum). Returns true when it copied.
 */
export function seedPreviewSave(base: PreviewableStorage, drop: number, slotKeys: readonly string[]): boolean {
  if (drop <= 0) return false;
  const prefix = previewPrefix(drop);
  try {
    if (slotKeys.some((k) => base.getItem(prefix + k) !== null)) return false;
    let copied = false;
    for (const k of slotKeys) {
      const text = base.getItem(k);
      if (text === null) continue;
      base.setItem(prefix + k, text);
      copied = true;
    }
    return copied;
  } catch {
    // Storage blocked or full: the preview starts from a new save instead.
    return false;
  }
}

/** The drop of the page's URL (0 outside a browser). */
export function pageSignatureDrop(): number {
  return typeof location === 'undefined' ? 0 : signatureDropFromUrl(location.search);
}
