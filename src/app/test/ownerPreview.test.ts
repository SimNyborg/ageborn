/**
 * The owner preview (docs/decisions.md, "Owner preview"): its storage never touches the live game's keys, it starts
 * from a copy of the live save once, the live store is unchanged, the switches stay off outside dev and preview builds,
 * and every preview link has its words.
 */
import { describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import previewStrings from '@/i18n/preview.en.json';
import { SAVE_KEYS } from '@/save/defaults';
import { FOUNDER_KEEPSAKE_KEY } from '@/save/founder';
import { browserStorage, createBrowserSaveStore } from '@/save/browser';
import { MemoryStorage } from '@/save/storage';
import { currentFixture, settle } from '@/save/test/helpers';
import { DEV_SWITCHES, OWNER_PREVIEW } from '../devSwitches';
import { mintFromUrl } from '../mintSwitch';
import { PREVIEW_LINKS } from '../ownerPreviewLinks';
import {
  PREVIEW_PREFIX,
  SEED_KEYS,
  SEEDED_KEY,
  installPreviewStorage,
  namespaceIndexedDb,
  namespacedStorage,
  previewStorageReport,
  reseedFromLive,
  seedFromLive,
  type IdbFactoryLike,
  type PreviewWindow,
  bootPreviewStorage,
  type NoticeDocument,
  type NoticeElement,
  showRefusalNotice,
  PreviewStorageRefused,
} from '../ownerPreviewStorage';
import { addPreviewStrings } from '../ownerPreviewStrings';
import { pathsFromUrl } from '../pathsSwitch';
import { RANKS_PREFIX, RANKS_SEEDED_KEY, ranksFromUrl, ranksStorage, seedRanksSave } from '../ranksSwitch';
import { ranksLoaders } from '../ranksPreview';
import { LOADERS } from '../services';
import { matchStoryOn } from '../matchStorySwitch';
import { levelMarksOverride } from '@/visuals/levelMarks/switch';
import { content as liveContent } from '@/content';
import { ranks as liveRanks } from '@/content/ranks';
import { leadFromUrl } from '../leadSwitch';
import { merge15FromUrl, previewFromUrl, shogunFromUrl, signatureDropFromUrl } from '../sigSwitch';
import { stakesOn } from '../stakesSwitch';

/** A live origin as the owner's phone holds it: the save, flags, big records and another site's key. */
function liveOrigin(): MemoryStorage {
  const s = new MemoryStorage();
  s.setItem('ageborn.save.A', 'slot-a');
  s.setItem('ageborn.save.B', 'slot-b');
  s.setItem('ageborn.hud.fortHint', '1');
  s.setItem('ageborn.home.troopBoxes', '[1]');
  s.setItem('ageborn.capsuleShow', '{"x":1}');
  s.setItem('ageborn.stakes.captions', '{}');
  s.setItem('ageborn.replays', '[big]');
  s.setItem('ageborn.eventlog', '[log]');
  s.setItem('ageborn.backup.pre-v9', 'old');
  s.setItem('ageborn.openMatch.v1', '{}');
  s.setItem('ageborn.board.cache', '{}');
  s.setItem('ageborn.sig1/ageborn.save.A', 'dev-preview');
  s.setItem('otherGame.score', '7');
  return s;
}

const liveKeys = (s: MemoryStorage): Record<string, string> => Object.fromEntries(Object.entries(s.snapshot()).filter(([k]) => !k.startsWith(PREVIEW_PREFIX)));

/** Every key written must be the preview's own. */
function onlyPreviewWrites(s: MemoryStorage, from = 0): void {
  for (const k of s.writes.slice(from)) expect(k.startsWith(PREVIEW_PREFIX), k).toBe(true);
}

describe('the owner preview build flag', () => {
  it('is off outside the preview build, and the dev switches follow the dev build', () => {
    expect(OWNER_PREVIEW).toBe(false);
    expect(DEV_SWITCHES).toBe(import.meta.env.DEV);
    // nothing was installed in the tests (the module installs only in the preview build)
    expect(previewStorageReport).toBeNull();
  });

  it('turns no switch on in the live build (dev=false) and every one in a dev or preview build (dev=true)', () => {
    expect(signatureDropFromUrl('?dev=1&sig=2', false)).toBe(0);
    expect(merge15FromUrl('?dev=1&merge=1', false)).toBe(false);
    expect(mintFromUrl('?dev=1&mint=1', false)).toBe(false);
    expect(pathsFromUrl('?dev=1&paths=1', false)).toBe(false);
    expect(shogunFromUrl('?dev=1&shogun=1', false)).toBe(false);
    expect(ranksFromUrl('?dev=1&ranks=1&game=1', false)).toBe(false);
    expect(signatureDropFromUrl('?dev=1&sig=2', true)).toBe(2);
    expect(merge15FromUrl('?dev=1&merge=1', true)).toBe(true);
    expect(mintFromUrl('?dev=1&mint=1', true)).toBe(true);
    expect(pathsFromUrl('?dev=1&paths=1', true)).toBe(true);
    expect(shogunFromUrl('?dev=1&shogun=1', true)).toBe(true);
    expect(ranksFromUrl('?dev=1&ranks=1&game=1', true)).toBe(true);
    expect(ranksFromUrl('?ranks=1&game=1', true)).toBe(false);
    expect(ranksFromUrl('?dev=1&ranks=0&game=1', true)).toBe(false);
  });
});

describe('the preview storage view', () => {
  it('writes, reads, lists and clears only its own keys', () => {
    const base = liveOrigin();
    const before = liveKeys(base);
    const view = namespacedStorage(base);
    expect(view.getItem('ageborn.save.A')).toBeNull();
    expect(view.length).toBe(0);
    const from = base.writes.length;
    view.setItem('ageborn.save.A', 'preview-a');
    view.setItem('ageborn.hud.keys', '1');
    expect(view.getItem('ageborn.save.A')).toBe('preview-a');
    expect(base.getItem('ageborn.preview/ageborn.save.A')).toBe('preview-a');
    expect(view.length).toBe(2);
    expect([view.key(0), view.key(1)].sort()).toEqual(['ageborn.hud.keys', 'ageborn.save.A']);
    expect(view.key(2)).toBeNull();
    view.removeItem('ageborn.hud.keys');
    expect(view.length).toBe(1);
    view.clear();
    expect(view.length).toBe(0);
    onlyPreviewWrites(base, from);
    expect(liveKeys(base)).toEqual(before);
  });

  it('passes a full storage on as the real one throws it', () => {
    const base = new MemoryStorage({ quota: 40 });
    const view = namespacedStorage(base);
    expect(() => view.setItem('k', 'x'.repeat(50))).toThrow();
  });
});

describe('the first open copies the live save', () => {
  it('copies the save slots and the small flags, nothing else, and never writes a live key', () => {
    const base = liveOrigin();
    const before = liveKeys(base);
    const from = base.writes.length;
    expect(seedFromLive(base)).toBe(6);
    onlyPreviewWrites(base, from);
    expect(liveKeys(base)).toEqual(before);
    const view = namespacedStorage(base);
    expect(view.getItem('ageborn.save.A')).toBe('slot-a');
    expect(view.getItem('ageborn.save.B')).toBe('slot-b');
    expect(view.getItem('ageborn.hud.fortHint')).toBe('1');
    expect(view.getItem('ageborn.home.troopBoxes')).toBe('[1]');
    expect(view.getItem('ageborn.capsuleShow')).toBe('{"x":1}');
    expect(view.getItem('ageborn.stakes.captions')).toBe('{}');
    for (const k of ['ageborn.replays', 'ageborn.eventlog', 'ageborn.backup.pre-v9', 'ageborn.openMatch.v1', 'ageborn.board.cache', 'otherGame.score', 'ageborn.sig1/ageborn.save.A']) {
      expect(view.getItem(k), k).toBeNull();
    }
    expect(view.getItem(SEEDED_KEY)).toBe('6');
  });

  it('copies once: a later open keeps the preview progress', () => {
    const base = liveOrigin();
    seedFromLive(base);
    const view = namespacedStorage(base);
    view.setItem('ageborn.save.A', 'preview-progress');
    base.setItem('ageborn.save.A', 'newer-live');
    expect(seedFromLive(base)).toBe(0);
    expect(view.getItem('ageborn.save.A')).toBe('preview-progress');
  });

  it('marks a first open without a live save, so a later live save never overwrites the preview', () => {
    const base = new MemoryStorage();
    expect(seedFromLive(base)).toBe(0);
    namespacedStorage(base).setItem('ageborn.save.A', 'preview-only');
    base.setItem('ageborn.save.A', 'live-later');
    expect(seedFromLive(base)).toBe(0);
    expect(namespacedStorage(base).getItem('ageborn.save.A')).toBe('preview-only');
  });

  it('"Copy my live save again" replaces the preview progress and leaves the live keys as they are', () => {
    const base = liveOrigin();
    seedFromLive(base);
    const view = namespacedStorage(base);
    view.setItem('ageborn.save.A', 'preview-progress');
    view.setItem('ageborn.replays', 'preview-replays');
    base.setItem('ageborn.save.A', 'newer-live');
    const before = liveKeys(base);
    const from = base.writes.length;
    expect(reseedFromLive(base)).toBe(6);
    expect(view.getItem('ageborn.save.A')).toBe('newer-live');
    expect(view.getItem('ageborn.replays')).toBeNull();
    onlyPreviewWrites(base, from);
    expect(liveKeys(base)).toEqual(before);
  });

  it('starts from a new save when storage is full (and still never writes a live key)', () => {
    const base = liveOrigin();
    base.quota = base.used();
    const before = liveKeys(base);
    expect(seedFromLive(base)).toBe(0);
    expect(liveKeys(base)).toEqual(before);
  });

  it('copies the save system’s own slot keys and the founder keepsake', () => {
    expect(SEED_KEYS).toEqual([SAVE_KEYS.slotA, SAVE_KEYS.slotB, FOUNDER_KEEPSAKE_KEY]);
  });

  it('copies the founder keepsake, read-only, so a fresh preview save keeps Founder status', () => {
    const base = liveOrigin();
    base.setItem(FOUNDER_KEEPSAKE_KEY, '{"founder":1}');
    const before = liveKeys(base);
    const from = base.writes.length;
    expect(seedFromLive(base)).toBe(7);
    expect(namespacedStorage(base).getItem(FOUNDER_KEEPSAKE_KEY)).toBe('{"founder":1}');
    onlyPreviewWrites(base, from);
    expect(liveKeys(base)).toEqual(before);
  });
});

describe('installing the preview storage on a page', () => {
  function fakeWindow(local: MemoryStorage, session: MemoryStorage, idb?: IdbFactoryLike): PreviewWindow {
    const win: PreviewWindow = {};
    // the real globals are accessors on the window; the install redefines them
    Object.defineProperty(win, 'localStorage', { configurable: true, enumerable: true, get: () => local });
    Object.defineProperty(win, 'sessionStorage', { configurable: true, enumerable: true, get: () => session });
    if (idb) win.indexedDB = idb;
    return win;
  }

  it('puts its views in place of localStorage and sessionStorage and copies the live save', () => {
    const local = liveOrigin();
    const session = new MemoryStorage();
    session.setItem('live.session', 'x');
    const win = fakeWindow(local, session);
    const report = installPreviewStorage(win);
    expect(report).toEqual({ localStorage: true, sessionStorage: true, indexedDB: false, seeded: 6 });
    expect(win.localStorage).not.toBe(local);
    expect(win.localStorage?.getItem('ageborn.save.A')).toBe('slot-a');
    win.sessionStorage?.setItem('s', '1');
    expect(session.getItem('ageborn.preview/s')).toBe('1');
    expect(win.sessionStorage?.getItem('live.session')).toBeNull();
  });

  it('the real save store, run through the page, saves only under the preview prefix', async () => {
    const local = liveOrigin();
    const before = liveKeys(local);
    const win = fakeWindow(local, new MemoryStorage());
    installPreviewStorage(win);
    const from = local.writes.length;
    const { storage, available } = browserStorage(win as { localStorage: Storage });
    expect(available).toBe(true);
    const store = createBrowserSaveStore({ storage });
    await store.save(currentFixture(), { immediate: true });
    await settle();
    expect(local.writes.length).toBeGreaterThan(from);
    onlyPreviewWrites(local, from);
    expect(liveKeys(local)).toEqual(before);
    // and it reads its own save back
    const again = createBrowserSaveStore({ storage: browserStorage(win as { localStorage: Storage }).storage });
    expect(await again.load()).not.toBeNull();
  });

  it('keeps IndexedDB databases behind the prefix', async () => {
    const opened: string[] = [];
    const deleted: string[] = [];
    const idb: IdbFactoryLike = {
      open: (name: string) => opened.push(name),
      deleteDatabase: (name: string) => deleted.push(name),
      databases: () => Promise.resolve([{ name: 'live-db' }, { name: `${PREVIEW_PREFIX}mine`, version: 2 }]),
    };
    namespaceIndexedDb(idb);
    idb.open('mine', 2);
    idb.deleteDatabase('mine');
    expect(opened).toEqual([`${PREVIEW_PREFIX}mine`]);
    expect(deleted).toEqual([`${PREVIEW_PREFIX}mine`]);
    expect(await idb.databases?.()).toEqual([{ name: 'mine', version: 2 }]);
  });

  it('leaves a page whose storage throws alone (nothing to share there)', () => {
    const win = {} as PreviewWindow;
    Object.defineProperty(win, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('SecurityError');
      },
    });
    expect(installPreviewStorage(win)).toEqual({ localStorage: false, sessionStorage: false, indexedDB: false, seeded: 0 });
  });
});

describe('a page that will not take the views (fails closed)', () => {
  /** A page whose `name` storage is pinned: the same storage, as a non-configurable property. */
  function pinned(local: MemoryStorage, session: MemoryStorage, pin: 'localStorage' | 'sessionStorage'): PreviewWindow {
    const win: PreviewWindow = {};
    for (const [name, store] of [['localStorage', local], ['sessionStorage', session]] as const) {
      Object.defineProperty(win, name, name === pin ? { configurable: false, enumerable: true, value: store } : { configurable: true, enumerable: true, get: () => store });
    }
    return win;
  }

  function fakeDocument(): NoticeDocument & { shown: { text: string | null; attrs: Record<string, string> }[] } {
    const shown: { text: string | null; attrs: Record<string, string> }[] = [];
    return {
      shown,
      body: { appendChild: (n: unknown) => shown.push(n as { text: string | null; attrs: Record<string, string> }) },
      createElement: () => {
        const el = {
          attrs: {} as Record<string, string>,
          style: { cssText: '' },
          setAttribute(name: string, value: string) {
            el.attrs[name] = value;
          },
          get text() {
            return el.textContent;
          },
          textContent: null as string | null,
        };
        return el;
      },
    };
  }

  it('refuses a pinned localStorage and writes nothing, not even the preview’s own keys', () => {
    const local = liveOrigin();
    const before = liveKeys(local);
    const from = local.writes.length;
    const win = pinned(local, new MemoryStorage(), 'localStorage');
    expect(() => installPreviewStorage(win)).toThrow(PreviewStorageRefused);
    expect(local.writes.length).toBe(from);
    expect(liveKeys(local)).toEqual(before);
    expect(win.localStorage).toBe(local);
  });

  it('refuses a pinned sessionStorage before it seeds', () => {
    const local = liveOrigin();
    const from = local.writes.length;
    const session = new MemoryStorage();
    let refused: unknown = null;
    try {
      installPreviewStorage(pinned(local, session, 'sessionStorage'));
    } catch (err) {
      refused = err;
    }
    expect(refused).toBeInstanceOf(PreviewStorageRefused);
    expect((refused as PreviewStorageRefused).part).toBe('sessionStorage');
    expect(local.writes.length).toBe(from);
    expect(session.writes.length).toBe(0);
  });

  it('refuses an IndexedDB that will not take the renamed methods', () => {
    const local = liveOrigin();
    const from = local.writes.length;
    const idb = Object.freeze({ open: () => null, deleteDatabase: () => null });
    const win: PreviewWindow = {};
    Object.defineProperty(win, 'localStorage', { configurable: true, get: () => local });
    win.indexedDB = idb;
    expect(() => installPreviewStorage(win)).toThrow(PreviewStorageRefused);
    expect(local.writes.length).toBe(from);
  });

  it('refuses an IndexedDB whose setters ignore writes without throwing', () => {
    const local = liveOrigin();
    const from = local.writes.length;
    const opened: string[] = [];
    const proto = {};
    for (const name of ['open', 'deleteDatabase'] as const) {
      const own = (db: string) => opened.push(`${name}:${db}`);
      Object.defineProperty(proto, name, { configurable: true, get: () => own, set: () => undefined });
    }
    const idb = Object.create(proto) as IdbFactoryLike;
    expect(namespaceIndexedDb(idb)).toBe(false);
    const win: PreviewWindow = {};
    Object.defineProperty(win, 'localStorage', { configurable: true, get: () => local });
    win.indexedDB = idb;
    expect(() => installPreviewStorage(win)).toThrow(PreviewStorageRefused);
    expect(local.writes.length).toBe(from);
    expect(opened).toEqual([]);
  });

  it('the page start shows the notice through the preview’s strings and stops (throws)', () => {
    const local = liveOrigin();
    const before = liveKeys(local);
    const doc = fakeDocument();
    expect(() => bootPreviewStorage(pinned(local, new MemoryStorage(), 'localStorage'), doc)).toThrow(PreviewStorageRefused);
    expect(doc.shown).toHaveLength(1);
    expect(doc.shown[0]?.text).toBe(previewStrings.preview.refused);
    expect(doc.shown[0]?.attrs.role).toBe('alert');
    expect(liveKeys(local)).toEqual(before);
  });

  it('in the boot splash, the notice takes the hourglass’s place and the splash opens to screen readers', () => {
    const made = (): NoticeElement & { attrs: Record<string, string>; kids: unknown[] } => {
      const el = {
        attrs: {} as Record<string, string>,
        kids: [] as unknown[],
        textContent: null as string | null,
        style: { cssText: '', display: '' },
        setAttribute(name: string, value: string) {
          el.attrs[name] = value;
        },
        removeAttribute(name: string) {
          delete el.attrs[name];
        },
        appendChild(node: unknown) {
          el.kids.push(node);
          return node;
        },
      };
      return el;
    };
    const splash = made();
    splash.setAttribute('aria-hidden', 'true');
    const column = made();
    const hourglass = made();
    const line = made();
    const parts: Record<string, NoticeElement> = { '#splash': splash, '#splash .sp': column, '#splash .sp-turn': hourglass, '#splash .sp-line': line };
    const bodyKids: unknown[] = [];
    showRefusalNotice({ body: { appendChild: (n) => bodyKids.push(n) }, createElement: () => made(), querySelector: (sel) => parts[sel] ?? null });
    expect(bodyKids).toHaveLength(0);
    expect(column.kids).toHaveLength(1);
    expect((column.kids[0] as NoticeElement).textContent).toBe(previewStrings.preview.refused);
    expect(hourglass.style.display).toBe('none');
    expect(line.style.display).toBe('none');
    expect(splash.attrs['aria-hidden']).toBeUndefined();
  });

  it('the page start shows nothing when the views take', () => {
    const doc = fakeDocument();
    const local = liveOrigin();
    const win: PreviewWindow = {};
    Object.defineProperty(win, 'localStorage', { configurable: true, get: () => local });
    expect(bootPreviewStorage(win, doc).localStorage).toBe(true);
    expect(doc.shown).toHaveLength(0);
  });
});

describe('the live store is unchanged', () => {
  it('a live save store still writes the save system’s own keys, unprefixed', async () => {
    const local = new MemoryStorage();
    const store = createBrowserSaveStore({ storage: local });
    await store.save(currentFixture(), { immediate: true });
    await settle();
    expect(local.writes.length).toBeGreaterThan(0);
    for (const k of local.writes) expect(k.startsWith(PREVIEW_PREFIX), k).toBe(false);
    expect(local.writes.some((k) => k === SAVE_KEYS.slotA || k === SAVE_KEYS.slotB)).toBe(true);
  });
});

describe('the ranks preview (?dev=1&ranks=1&game=1, queue item 9)', () => {
  const SLOTS = [SAVE_KEYS.slotA, SAVE_KEYS.slotB];

  it('keeps its keys behind its own prefix and lists only those', () => {
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'plain');
    expect(ranksStorage(base, false)).toBe(base);
    const view = ranksStorage(base, true);
    expect(view.getItem('ageborn.save.A')).toBeNull();
    view.setItem('ageborn.save.A', 'ranked');
    expect(base.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBe('ranked');
    expect(base.getItem('ageborn.save.A')).toBe('plain');
    expect(view.length).toBe(1);
    expect(view.key?.(0)).toBe('ageborn.save.A');
  });

  it('seeds its save once from the plain preview save, never over its own progress', () => {
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'plain-a');
    base.setItem('ageborn.save.B', 'plain-b');
    const from = base.writes.length;
    expect(seedRanksSave(base, SLOTS)).toBe(2);
    for (const k of base.writes.slice(from)) expect(k.startsWith(RANKS_PREFIX), k).toBe(true);
    expect(base.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBe('plain-a');
    expect(base.getItem(`${RANKS_PREFIX}ageborn.save.B`)).toBe('plain-b');
    expect(base.getItem('ageborn.save.A')).toBe('plain-a');
    // the ranked save moves on, the plain one too: a second open copies nothing
    base.setItem(`${RANKS_PREFIX}ageborn.save.A`, 'ranked-a');
    base.setItem('ageborn.save.A', 'plain-a2');
    expect(seedRanksSave(base, SLOTS)).toBe(0);
    expect(base.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBe('ranked-a');
    // even when the ranked save's slots are gone (a fresh start), the seed stays once
    base.removeItem(`${RANKS_PREFIX}ageborn.save.A`);
    base.removeItem(`${RANKS_PREFIX}ageborn.save.B`);
    expect(seedRanksSave(base, SLOTS)).toBe(0);
  });

  it('keeps a ranked save made before the seed marker, and starts a new one when there is no save to copy', () => {
    const kept = new MemoryStorage();
    kept.setItem('ageborn.save.A', 'plain');
    kept.setItem(`${RANKS_PREFIX}ageborn.save.A`, 'ranked');
    expect(seedRanksSave(kept, SLOTS)).toBe(0);
    expect(kept.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBe('ranked');
    expect(kept.getItem(`${RANKS_PREFIX}${RANKS_SEEDED_KEY}`)).not.toBeNull();
    const fresh = new MemoryStorage();
    expect(seedRanksSave(fresh, SLOTS)).toBe(0);
    expect(fresh.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBeNull();
  });

  it('the preview list’s reseed clears the ranks save and its marker with every other preview key', () => {
    const live = liveOrigin();
    seedFromLive(live);
    const inPreview = namespacedStorage(live);
    expect(seedRanksSave(inPreview, SLOTS)).toBe(2);
    inPreview.setItem(`${RANKS_PREFIX}ageborn.save.A`, 'ranked-progress');
    reseedFromLive(live);
    expect(inPreview.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBeNull();
    expect(seedRanksSave(inPreview, SLOTS)).toBe(2);
    expect(inPreview.getItem(`${RANKS_PREFIX}ageborn.save.A`)).toBe('slot-a');
  });

  it('runs on the content with the ranks on and the service frames released; the live content stays off', async () => {
    const l = ranksLoaders(LOADERS);
    const c = (await l.content.real!()) as typeof liveContent;
    expect(c.ranks.enabled).toBe(true);
    expect(c.cosmetics.frames.filter((f) => f.rank !== undefined).every((f) => f.released === true)).toBe(true);
    expect(liveContent.ranks.enabled).toBe(false);
    expect(liveRanks.enabled).toBe(false);
    // the content and the meta's rules are the same object
    expect(await l.content.real!()).toBe(c);
    expect(await l.meta.real!()).not.toBeNull();
    // the other services are the base's
    expect(l.sim).toBe(LOADERS.sim);
    expect(l.bots).toBe(LOADERS.bots);
  });
});

describe('the preview links and words', () => {
  it('every link has its name and line once the preview adds its strings', () => {
    addPreviewStrings();
    expect(i18n.t('preview.tag')).toBe('Preview');
    for (const l of PREVIEW_LINKS) {
      expect(i18n.has(`preview.links.${l.key}`), l.key).toBe(true);
      expect(i18n.has(`preview.links.${l.key}Line`), l.key).toBe(true);
    }
    expect(Object.keys(previewStrings.preview.links).length).toBeGreaterThan(PREVIEW_LINKS.length);
  });

  it('every switch link turns its switch on in a preview build', () => {
    const search = (key: string): string => {
      const href = PREVIEW_LINKS.find((l) => l.key === key)?.href ?? '';
      return href.split('#')[0] ?? '';
    };
    expect(signatureDropFromUrl(search('sig1'), true)).toBe(1);
    expect(signatureDropFromUrl(search('sig2'), true)).toBe(2);
    expect(signatureDropFromUrl(search('sig3'), true)).toBe(3);
    expect(merge15FromUrl(search('merge'), true)).toBe(true);
    expect(previewFromUrl(search('shogun'), true)).toEqual({ drop: 2, merge15: true, shogun: true });
    expect(mintFromUrl(search('mint'), true)).toBe(true);
    expect(pathsFromUrl(search('paths'), true)).toBe(true);
    expect(leadFromUrl(search('lead'))).toBe(true);
    expect(stakesOn(search('stakes'))).toBe(true);
    expect(ranksFromUrl(search('ranked'), true)).toBe(true);
    expect(new URLSearchParams(search('ranked')).get('game')).toBe('1');
    expect(matchStoryOn(search('story'))).toBe(true);
    expect(stakesOn(search('story'))).toBe(true);
    expect(levelMarksOverride(search('marks'))).toBe(true);
    for (const k of ['ranked', 'story', 'marks']) expect(new URLSearchParams(search(k)).get('game'), k).toBe('1');
    // drop 2, not 3: drop 3 always plays the merged Future, which the Mint and the paths previews leave out
    const all = search('allIn');
    expect([signatureDropFromUrl(all, true), mintFromUrl(all, true), pathsFromUrl(all, true)]).toEqual([2, true, true]);
  });
});
