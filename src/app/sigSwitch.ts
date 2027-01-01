/**
 * The signatures dev switch (DESIGN A18.17.13, docs/signatures/PLAN.md section 6): `?dev=1&sig=<drop>` runs the
 * whole app, every screen and battle, on `contentFor({ signatures: <drop> })`, so the tracks and the owner can watch a
 * drop before it ships. Dev only: a dev build (the Vite dev server, `tools/art/serveTree.mjs`) and the owner preview
 * build (`devSwitches.ts`, served at /ageborn/preview/) honour it with `dev=1`; the live production build ignores it, and
 * the live game never loads a drop's content. That build still emits the content as an inert `drops` chunk, because
 * dev pages that `?dev=1` reaches there too import `@/content/drops` (the signature effects page, `src/dev/sigfx`, and
 * the sandbox, capture and feel pages through the sandbox's `viewBattle` and `viewSources` and `@/content/mint`); no game
 * screen or battle fetches it.
 *
 * A preview never touches the player's own progress. Its save, replays, event log and open-match record live under
 * keys of their own (`ageborn.sig<drop>/` before the usual key), and its save starts as a copy of the player's, so
 * the preview opens on their own collection while nothing it does (a Legion from a capsule, trophies, a reload in
 * the middle of a Ladder battle) can reach the live game's save.
 */
import { DEV_SWITCHES } from './devSwitches';

/** The URL flag (with `dev=1`). */
export const SIG_PARAM = 'sig';

/**
 * Item 15's flag (with `dev=1`): `?dev=1&merge=1` runs the app on the Future and Cosmic merge
 * (`contentFor({ signatures, merge15: true })`), alone or with `sig=<drop>`. Dev and owner preview builds only, like `sig`.
 */
export const MERGE_PARAM = 'merge';

/**
 * Item 15 phase 3's flag (with `dev=1`): `?dev=1&shogun=1` runs the app with the Samurai Age
 * (`contentFor({ signatures, merge15: true, shogun: true })`). The age sits on the merge and needs signature drop 2
 * (`SHOGUN_MIN_DROP`), so the flag brings both: `sig` is raised to 2 when lower. Dev and owner preview builds
 * only, like `sig`.
 */
export const SHOGUN_PARAM = 'shogun';

/** The lowest signature drop the Samurai preview runs on (`SHOGUN_MIN_DROP` in `content/raw/shogun`, kept apart so this module stays content-free). */
export const SHOGUN_PREVIEW_MIN_DROP = 2;

/** The first signature drop that always plays merged (`isMerged` in `content/drops.ts`, kept apart so this module stays content-free). */
export const MERGED_FROM_DROP = 3;

/**
 * A preview the URL asks for: a signature drop (0: none), whether the Future and Cosmic are merged, and whether the
 * Samurai Age is in (which implies the merge and drop 2 or later).
 */
export interface Preview {
  drop: number;
  merge15: boolean;
  shogun?: boolean;
}

/** `?dev=1&merge=1` (dev and owner preview builds only), as `signatureDropFromUrl`. */
export function merge15FromUrl(search: string, dev: boolean = DEV_SWITCHES): boolean {
  if (!dev) return false;
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get(MERGE_PARAM) === '1';
}

/** `?dev=1&shogun=1` (dev and owner preview builds only), as `merge15FromUrl`. */
export function shogunFromUrl(search: string, dev: boolean = DEV_SWITCHES): boolean {
  if (!dev) return false;
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get(SHOGUN_PARAM) === '1';
}

/** The preview a URL asks for (none: drop 0, not merged; always none in the live build). */
export function previewFromUrl(search: string, dev: boolean = DEV_SWITCHES): Preview {
  const drop = signatureDropFromUrl(search, dev);
  if (shogunFromUrl(search, dev)) return { drop: Math.max(drop, SHOGUN_PREVIEW_MIN_DROP), merge15: true, shogun: true };
  return { drop, merge15: merge15FromUrl(search, dev) || drop >= MERGED_FROM_DROP };
}

/** A preview given as a drop number (the drop-only callers) or in full. */
export type PreviewLike = number | Preview;

function asPreview(p: PreviewLike): Preview {
  return typeof p === 'number' ? { drop: p, merge15: p >= MERGED_FROM_DROP } : p;
}

/** True when the preview is any preview at all (its storage is kept apart). */
export function isPreview(p: PreviewLike): boolean {
  const v = asPreview(p);
  return v.drop > 0 || v.merge15 || v.shogun === true;
}

/**
 * The signature drop a URL asks for: `?dev=1&sig=1` is drop 1; anything else (no `dev=1`, no number) is 0, and so is
 * every URL in the live build (the preview is for dev and owner preview builds only, so the live game never loads its
 * content).
 */
export function signatureDropFromUrl(search: string, dev: boolean = DEV_SWITCHES): number {
  if (!dev) return 0;
  const q = new URLSearchParams(search);
  if (q.get('dev') !== '1') return 0;
  const v = q.get(SIG_PARAM);
  return v !== null && /^[1-9]$/.test(v) ? Number(v) : 0;
}

/**
 * The key prefix of a preview's own storage: `ageborn.sig<drop>/`, for item 15's merge `ageborn.m15/` or
 * `ageborn.sig<drop>-m15/`, and with the Samurai Age `ageborn.sig<drop>-shogun/`, so no two previews (and never the
 * live game) share a save.
 */
export function previewPrefix(p: PreviewLike): string {
  const { drop, merge15, shogun } = asPreview(p);
  if (shogun === true) return `ageborn.sig${drop}-shogun/`;
  if (!merge15) return `ageborn.sig${drop}/`;
  return drop > 0 ? `ageborn.sig${drop}-m15/` : 'ageborn.m15/';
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
export function previewStorage<T extends PreviewableStorage>(base: T, drop: PreviewLike): T | PreviewableStorage {
  if (!isPreview(drop)) return base;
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
export function seedPreviewSave(base: PreviewableStorage, drop: PreviewLike, slotKeys: readonly string[]): boolean {
  if (!isPreview(drop)) return false;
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

/** The preview of the page's URL (none outside a browser). */
export function pagePreview(): Preview {
  return typeof location === 'undefined' ? { drop: 0, merge15: false } : previewFromUrl(location.search);
}
