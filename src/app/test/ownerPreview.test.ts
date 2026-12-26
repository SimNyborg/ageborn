/**
 * The owner preview (docs/decisions.md, "Owner preview"): its storage never touches the live game's keys, it starts
 * from a copy of the live save once, the live store is unchanged, the switches stay off outside dev and preview builds,
 * and every preview link has its words.
 */
import { describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import previewStrings from '@/i18n/preview.en.json';
import { SAVE_KEYS } from '@/save/defaults';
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
} from '../ownerPreviewStorage';
import { addPreviewStrings } from '../ownerPreviewStrings';
import { pathsFromUrl } from '../pathsSwitch';
import { leadFromUrl } from '../leadSwitch';
import { merge15FromUrl, signatureDropFromUrl } from '../sigSwitch';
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
    expect(signatureDropFromUrl('?dev=1&sig=2', true)).toBe(2);
    expect(merge15FromUrl('?dev=1&merge=1', true)).toBe(true);
    expect(mintFromUrl('?dev=1&mint=1', true)).toBe(true);
    expect(pathsFromUrl('?dev=1&paths=1', true)).toBe(true);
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

  it('copies the save system’s own slot keys', () => {
    expect(SEED_KEYS).toEqual([SAVE_KEYS.slotA, SAVE_KEYS.slotB]);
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
    expect(mintFromUrl(search('mint'), true)).toBe(true);
    expect(pathsFromUrl(search('paths'), true)).toBe(true);
    expect(leadFromUrl(search('lead'))).toBe(true);
    expect(stakesOn(search('stakes'))).toBe(true);
    const all = search('allIn');
    expect([signatureDropFromUrl(all, true), mintFromUrl(all, true), pathsFromUrl(all, true)]).toEqual([3, true, true]);
  });
});
