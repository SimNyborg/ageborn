/**
 * The owner preview's own storage (docs/decisions.md, "Owner preview"). The preview is served from the live game's
 * origin (`/ageborn/preview/` next to `/ageborn/`), so it shares the live game's localStorage, sessionStorage and
 * IndexedDB. Before any other module runs, the preview build replaces them with views that keep every key and every
 * database name behind {@link PREVIEW_PREFIX}: the save, the settings inside it, the replays, the event log, the HUD's
 * hint flags, and anything a later package adds, with no change to the code that stores them. The preview can read
 * the live keys only once, to start from a copy of the live save ({@link seedFromLive}); it never writes one.
 *
 * `main.tsx` imports this module first. In the preview build its last lines install the views as the module loads,
 * so they are in place before any other module of the game runs (the bundler puts this module in a chunk of its own,
 * shared with `ownerPreviewLinks.tsx`, and the entry imports that chunk first; `tools/preview/verifyOwnerPreview.mjs`
 * checks the result).
 * In the live build that branch tests the build-time literal `false` (`vite.config.ts`), the module has no effect and
 * the bundler drops it: the live game's storage and the live build's bytes are untouched. The module imports nothing,
 * so it never moves another module between the live build's chunks.
 */

/** The prefix in front of every key and database name the preview writes. */
export const PREVIEW_PREFIX = 'ageborn.preview/';

/** Set once the preview has copied the live save (so a later reset of the preview does not copy it again). */
export const SEEDED_KEY = '.seeded';

/**
 * What the first open copies from the live game: the two save slots (the collection, the War Plan, the settings) and
 * the small "seen it" flags, so the preview does not repeat hints the owner has dismissed. The replays, the event log,
 * the backups, caches and an open match record stay behind: they are large or only make sense in the live game.
 */
// The save's slot keys (`SAVE_KEYS.slotA`, `slotB` in `src/save/defaults.ts`; a test holds them equal), written out:
// importing the save's module here would move it into the live build's entry chunk.
export const SEED_KEYS: readonly string[] = ['ageborn.save.A', 'ageborn.save.B'];
export const SEED_KEY_PREFIXES: readonly string[] = ['ageborn.hud.', 'ageborn.home.', 'ageborn.capsuleShow', 'ageborn.stakes.'];

/** The part of Web Storage the views use and give (the `Storage` interface, without named properties). */
export interface WebStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear?(): void;
  key(index: number): string | null;
  readonly length: number;
}

/**
 * A view of `base` that keeps every key behind `prefix` and lists only those (without the prefix). `clear()` removes
 * only the view's own keys. Quota and security errors pass through, as the real storage throws them.
 */
export function namespacedStorage(base: WebStorageLike, prefix: string = PREVIEW_PREFIX): Required<WebStorageLike> {
  const own = (): string[] => {
    const out: string[] = [];
    for (let i = 0; i < base.length; i += 1) {
      const k = base.key(i);
      if (k !== null && k.startsWith(prefix)) out.push(k.slice(prefix.length));
    }
    return out;
  };
  return {
    getItem: (k) => base.getItem(prefix + String(k)),
    setItem: (k, v) => base.setItem(prefix + String(k), String(v)),
    removeItem: (k) => base.removeItem(prefix + String(k)),
    clear: () => {
      for (const k of own()) base.removeItem(prefix + k);
    },
    key: (i) => own()[i] ?? null,
    get length() {
      return own().length;
    },
  };
}

/** True for a live key the first open copies ({@link SEED_KEYS}, {@link SEED_KEY_PREFIXES}). */
export function isSeedKey(key: string): boolean {
  return SEED_KEYS.includes(key) || SEED_KEY_PREFIXES.some((p) => key.startsWith(p));
}

/**
 * Starts the preview from a copy of the live save, once: unless the preview has seeded before, every live key
 * {@link isSeedKey} picks is copied as it is (save slots carry their own checksum) behind `prefix`. Reads live keys,
 * writes only prefixed ones. Returns the number of keys copied; 0 when it seeded before or storage is blocked or full
 * (the preview then starts from a new save, which is still its own).
 */
export function seedFromLive(base: WebStorageLike, prefix: string = PREVIEW_PREFIX): number {
  try {
    if (base.getItem(prefix + SEEDED_KEY) !== null) return 0;
    const live: string[] = [];
    for (let i = 0; i < base.length; i += 1) {
      const k = base.key(i);
      if (k !== null && !k.includes('/') && isSeedKey(k)) live.push(k);
    }
    let copied = 0;
    for (const k of live) {
      const text = base.getItem(k);
      if (text === null) continue;
      base.setItem(prefix + k, text);
      copied += 1;
    }
    base.setItem(prefix + SEEDED_KEY, String(copied));
    return copied;
  } catch {
    return 0;
  }
}

/**
 * Throws away the preview's own keys and copies the live save again (the dev page list's "Copy my live save again").
 * Live keys are only read.
 */
export function reseedFromLive(base: WebStorageLike, prefix: string = PREVIEW_PREFIX): number {
  try {
    namespacedStorage(base, prefix).clear();
  } catch {
    return 0;
  }
  return seedFromLive(base, prefix);
}

/** The part of `IDBFactory` the preview renames. */
export interface IdbFactoryLike {
  open(name: string, version?: number): unknown;
  deleteDatabase(name: string): unknown;
  databases?(): Promise<{ name?: string; version?: number }[]>;
}

/** Keeps every IndexedDB database the page opens or deletes behind `prefix` (the game uses none today). */
export function namespaceIndexedDb(idb: IdbFactoryLike, prefix: string = PREVIEW_PREFIX): void {
  const open = idb.open.bind(idb);
  const del = idb.deleteDatabase.bind(idb);
  const list = idb.databases?.bind(idb);
  idb.open = (name: string, version?: number) => (version === undefined ? open(prefix + String(name)) : open(prefix + String(name), version));
  idb.deleteDatabase = (name: string) => del(prefix + String(name));
  if (list) {
    idb.databases = async () => (await list()).filter((d) => d.name?.startsWith(prefix) === true).map((d) => ({ ...d, name: (d.name as string).slice(prefix.length) }));
  }
}

/** The page globals the preview replaces. */
export interface PreviewWindow {
  localStorage?: WebStorageLike;
  sessionStorage?: WebStorageLike;
  indexedDB?: IdbFactoryLike;
}

/** What `installPreviewStorage` did (the dev page list shows it; the tests read it). */
export interface PreviewStorageReport {
  localStorage: boolean;
  sessionStorage: boolean;
  indexedDB: boolean;
  /** Live keys copied on this open (0 after the first). */
  seeded: number;
}

/** Reads a storage global, which throws in some blocked modes (then it is left alone: there is nothing to share). */
function readGlobal(win: PreviewWindow, name: 'localStorage' | 'sessionStorage'): WebStorageLike | null {
  try {
    return win[name] ?? null;
  } catch {
    return null;
  }
}

function replace(win: PreviewWindow, name: 'localStorage' | 'sessionStorage', view: WebStorageLike): boolean {
  try {
    Object.defineProperty(win, name, { configurable: true, enumerable: true, get: () => view });
    return win[name] === view;
  } catch {
    return false;
  }
}

/** The real localStorage behind the installed view (for {@link reseedInstalled}); null before the install. */
let installedBase: { storage: WebStorageLike; prefix: string } | null = null;

/** {@link reseedFromLive} on the storage {@link installPreviewStorage} wrapped; 0 when nothing was installed. */
export function reseedInstalled(): number {
  return installedBase ? reseedFromLive(installedBase.storage, installedBase.prefix) : 0;
}

/**
 * Puts the preview's views in place of `localStorage` and `sessionStorage` on `win` (the page's window), renames its
 * IndexedDB databases, and copies the live save on the first open. Run it before any module that stores anything.
 */
export function installPreviewStorage(win: PreviewWindow, prefix: string = PREVIEW_PREFIX): PreviewStorageReport {
  const report: PreviewStorageReport = { localStorage: false, sessionStorage: false, indexedDB: false, seeded: 0 };
  const local = readGlobal(win, 'localStorage');
  if (local) {
    report.seeded = seedFromLive(local, prefix);
    report.localStorage = replace(win, 'localStorage', namespacedStorage(local, prefix));
    installedBase = { storage: local, prefix };
  }
  const session = readGlobal(win, 'sessionStorage');
  if (session) report.sessionStorage = replace(win, 'sessionStorage', namespacedStorage(session, prefix));
  try {
    if (win.indexedDB) {
      namespaceIndexedDb(win.indexedDB, prefix);
      report.indexedDB = true;
    }
  } catch {
    // no IndexedDB in this browser mode: nothing to keep apart
  }
  return report;
}

/** What the install did on this page (null outside the preview build, and in tests). */
export let previewStorageReport: PreviewStorageReport | null = null;

if (__AGEBORN_OWNER_PREVIEW__ && typeof window !== 'undefined') {
  previewStorageReport = installPreviewStorage(window as unknown as PreviewWindow);
}
