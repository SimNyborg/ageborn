/**
 * The owner preview's own storage (docs/decisions.md, "Owner preview"). The preview is served from the live game's
 * origin (`/ageborn/preview/` next to `/ageborn/`), so it shares the live game's localStorage, sessionStorage and
 * IndexedDB. Before any other module runs, the preview build replaces them with views that keep every key and every
 * database name behind {@link PREVIEW_PREFIX}: the save, the settings inside it, the replays, the event log, the HUD's
 * hint flags, and anything a later package adds, with no change to the code that stores them. The preview can read
 * the live keys only once, to start from a copy of the live save ({@link seedFromLive}); it never writes one.
 *
 * `main.tsx` imports this module first. In the preview build its last lines install the views as the module loads,
 * and they must be in place before any other module of the game runs. Import order alone does not promise that: the
 * bundler may fold this module into the entry chunk, where it runs only after every chunk the entry imports (a merge
 * once did, putting 53 chunks of game code first). So the preview build gives it a chunk of its own, with only its
 * string table, which the entry imports straight after the bundler's runtime (`vite.config.ts`). The build fails if
 * that ever stops holding (`tools/preview/installFirst.ts`), and `tools/preview/verifyOwnerPreview.mjs` checks in a
 * browser that no other chunk touches the storage globals before the install.
 * In the live build that branch tests the build-time literal `false` (`vite.config.ts`), the module has no effect and
 * the bundler drops it: the live game's storage and the live build's bytes are untouched. Its one import is the
 * preview's string table (plain data, used only in that branch), so it never moves another module between the live
 * build's chunks.
 *
 * The install fails closed. When the page has a real storage the preview could not replace (a browser or an extension
 * that pins Web Storage), it writes nothing, puts a one-line notice on the page and throws, which stops the whole
 * entry graph before any other module runs: the preview never reaches the live save, not even once.
 */
import previewStrings from '@/i18n/preview.en.json';


/** The prefix in front of every key and database name the preview writes. */
export const PREVIEW_PREFIX = 'ageborn.preview/';

/** Set once the preview has copied the live save (so a later reset of the preview does not copy it again). */
export const SEEDED_KEY = '.seeded';

/**
 * What the first open copies from the live game: the two save slots (the collection, the War Plan, the settings) and
 * the small "seen it" flags, so the preview does not repeat hints the owner has dismissed. The replays, the event log,
 * the backups, caches and an open match record stay behind: they are large or only make sense in the live game.
 */
// The save's slot keys (`SAVE_KEYS.slotA`, `slotB` in `src/save/defaults.ts`) and the founder keepsake
// (`FOUNDER_KEEPSAKE_KEY` in `src/save/founder.ts`), which outlives a save the preview's code cannot read; a test holds
// them equal. Written out: importing the save's modules here would move them into the live build's entry chunk.
export const SEED_KEYS: readonly string[] = ['ageborn.save.A', 'ageborn.save.B', 'ageborn.founder'];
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

/**
 * Keeps every IndexedDB database the page opens or deletes behind `prefix` (the game uses none today). Returns false
 * when the factory would not take the renamed methods.
 */
export function namespaceIndexedDb(idb: IdbFactoryLike, prefix: string = PREVIEW_PREFIX): boolean {
  const open = idb.open.bind(idb);
  const del = idb.deleteDatabase.bind(idb);
  const list = idb.databases?.bind(idb);
  const openView = (name: string, version?: number) => (version === undefined ? open(prefix + String(name)) : open(prefix + String(name), version));
  const delView = (name: string) => del(prefix + String(name));
  const listView = list
    ? async () =>
        (await list())
          .filter((d) => d.name?.startsWith(prefix) === true)
          .map((d) => ({ ...d, name: (d.name as string).slice(prefix.length) }))
    : undefined;
  idb.open = openView;
  idb.deleteDatabase = delView;
  if (listView) idb.databases = listView;
  // compared with the wrappers themselves: a factory whose setters ignore writes keeps its own methods, which are
  // never equal to these new functions (comparing with `open`, a fresh `bind`, would always pass)
  return idb.open === openView && idb.deleteDatabase === delView && (listView === undefined || idb.databases === listView);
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

/**
 * Thrown by {@link installPreviewStorage} when the page has a storage the preview could not keep apart. `part` names
 * it. Nothing was written when it is thrown.
 */
export class PreviewStorageRefused extends Error {
  readonly part: 'localStorage' | 'sessionStorage' | 'indexedDB';
  constructor(part: 'localStorage' | 'sessionStorage' | 'indexedDB') {
    super(`The owner preview could not keep ${part} apart from the live game's, so it did not start.`);
    this.name = 'PreviewStorageRefused';
    this.part = part;
  }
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

/** Reads `indexedDB`, which throws in some blocked modes (then there is nothing to keep apart). */
function readIndexedDb(win: PreviewWindow): IdbFactoryLike | null {
  try {
    return win.indexedDB ?? null;
  } catch {
    return null;
  }
}

/**
 * Puts the preview's views in place of `localStorage` and `sessionStorage` on `win` (the page's window), renames its
 * IndexedDB databases, and copies the live save on the first open. Run it before any module that stores anything.
 *
 * Fails closed: when a storage exists but its view did not take, it throws {@link PreviewStorageRefused} before it
 * writes anything (the seed runs only once both views are in place), so the caller can stop the page.
 */
export function installPreviewStorage(win: PreviewWindow, prefix: string = PREVIEW_PREFIX): PreviewStorageReport {
  const report: PreviewStorageReport = { localStorage: false, sessionStorage: false, indexedDB: false, seeded: 0 };
  const local = readGlobal(win, 'localStorage');
  if (local) {
    if (!replace(win, 'localStorage', namespacedStorage(local, prefix))) throw new PreviewStorageRefused('localStorage');
    report.localStorage = true;
  }
  const session = readGlobal(win, 'sessionStorage');
  if (session) {
    if (!replace(win, 'sessionStorage', namespacedStorage(session, prefix))) throw new PreviewStorageRefused('sessionStorage');
    report.sessionStorage = true;
  }
  const idb = readIndexedDb(win);
  if (idb) {
    let renamed: boolean;
    try {
      renamed = namespaceIndexedDb(idb, prefix);
    } catch {
      renamed = false;
    }
    if (!renamed) throw new PreviewStorageRefused('indexedDB');
    report.indexedDB = true;
  }
  if (local) {
    report.seeded = seedFromLive(local, prefix);
    installedBase = { storage: local, prefix };
  }
  return report;
}

/** The parts of a page element the refusal notice uses. */
export interface NoticeElement {
  textContent: string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute?(name: string): void;
  appendChild?(node: unknown): unknown;
  style: { cssText: string; display?: string };
}

/** The part of `Document` the refusal notice needs. */
export interface NoticeDocument {
  readonly body: { appendChild(node: unknown): unknown } | null;
  createElement(tag: 'p'): NoticeElement;
  querySelector?(selector: string): NoticeElement | null;
}

const NOTICE_LOOK =
  'max-width:min(34em,calc(100vw - 48px));padding:14px 20px;border-radius:14px;' +
  'background:var(--ui-text,#f4efe4);color:var(--ui-ink,#1d1405);border:2px solid var(--ui-ink,#1d1405);' +
  'box-shadow:0 4px 0 rgba(6,8,12,0.45);font:600 16px/1.45 var(--ui-font-text,system-ui,sans-serif);text-align:center';

/**
 * Puts the one-line notice of a refused install on the page. The game never starts, so the boot splash stays: the
 * notice takes the place of its turning hourglass (which would say "still loading"), and the splash, decorative until
 * now, is opened to screen readers. Without the splash it stands alone in the middle of the page. The text comes from
 * the preview's string table, as the i18n module has not run.
 */
export function showRefusalNotice(doc: NoticeDocument): void {
  const p = doc.createElement('p');
  p.setAttribute('role', 'alert');
  p.setAttribute('data-preview-refused', '');
  p.textContent = previewStrings.preview.refused;
  const splash = doc.querySelector?.('#splash') ?? null;
  const column = doc.querySelector?.('#splash .sp') ?? null;
  if (splash && column?.appendChild) {
    for (const sel of ['#splash .sp-turn', '#splash .sp-line']) {
      const el = doc.querySelector?.(sel);
      if (el) el.style.display = 'none';
    }
    splash.removeAttribute?.('aria-hidden');
    p.style.cssText = `margin:calc(var(--e,48px) * 0.3) 0 0;${NOTICE_LOOK}`;
    column.appendChild(p);
    return;
  }
  if (!doc.body) return;
  p.style.cssText = `position:fixed;inset:0;margin:auto;height:max-content;z-index:2147483000;${NOTICE_LOOK}`;
  doc.body.appendChild(p);
}

/**
 * The preview page's start: {@link installPreviewStorage}, or, when it refuses, the notice and the error again. Run
 * as this module loads, the throw is what fails closed: a module that throws while it loads stops every module that
 * imports it, and `main.tsx` (the entry) imports this one first, so no other module of the game runs on the live
 * storage.
 */
export function bootPreviewStorage(win: PreviewWindow, doc: NoticeDocument): PreviewStorageReport {
  try {
    return installPreviewStorage(win);
  } catch (err) {
    showRefusalNotice(doc);
    throw err;
  }
}

/** What the install did on this page (null outside the preview build, and in tests). */
export let previewStorageReport: PreviewStorageReport | null = null;

if (__AGEBORN_OWNER_PREVIEW__ && typeof window !== 'undefined') {
  previewStorageReport = bootPreviewStorage(window as unknown as PreviewWindow, document as unknown as NoticeDocument);
}
