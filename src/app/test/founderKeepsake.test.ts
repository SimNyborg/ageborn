/**
 * Queue item 35 (design item35 4.2, 7.4, 8): the founder keepsake at the app's fresh-save moments. Settings › Reset
 * progress and a first launch on a device whose save is gone or unreadable both build the new profile through
 * `freshSave`, which hands it the device keepsake: the same Founder again, with the hands, looks and skin it had and
 * no second Amber. With the switch off nothing of this shows.
 */
import { describe, expect, it } from 'vitest';
import { signal } from '@preact/signals';
import { FixedClock } from '@/contracts/fakes/clock';
import type { SaveDoc } from '@/contracts';
import { content as liveContent, founderPreview } from '@/content';
import { addFounderWin, createMeta, FOUNDER_NOTICE_FLAG, pickableSkins, pickFounderSkin } from '@/meta';
import { FOUNDER_KEEPSAKE_KEY, LocalSaveStore, MemoryStorage } from '@/save';
import { createRouter } from '@/ui/screens';
import { freshSave } from '../founder';
import { createUiServices, type UiFlow } from '../uiServices';
import type { Services } from '../services';

const clock = new FixedClock(Date.UTC(2026, 11, 20, 12));
const preview = founderPreview(liveContent);
const meta = createMeta(preview);

/** `n` counting wins on the Founders' Wall (the wall's own step; the match rules are tested in meta). */
function wins(s: SaveDoc, n: number): SaveDoc {
  let save = s;
  for (let i = 0; i < n; i += 1) save = addFounderWin(save, preview).save;
  return save;
}

function harness(store: LocalSaveStore, save: SaveDoc, content = preview, rules = meta) {
  const sig = signal(save);
  const flows: string[] = [];
  const flow: UiFlow = {
    begin: () => undefined,
    resume: () => undefined,
    retreat: () => undefined,
    quitSkirmish: () => undefined,
    watchReplay: () => undefined,
    openCapsules: () => undefined,
    openWardrobe: () => undefined,
    restart: () => flows.push('restart'),
  };
  const services = { content, clock, saveStore: store, eventLog: { export: () => '' } } as unknown as Pick<Services, 'content' | 'clock' | 'saveStore' | 'eventLog'>;
  const ui = createUiServices({
    services,
    meta: rules,
    save: sig,
    router: createRouter({ id: 'home' }),
    flow,
    newSeed: () => 99,
    commit: (doc, o) => {
      sig.value = doc;
      void store.save(doc, o);
    },
  });
  return { ui, sig, flows };
}

async function founderOnDevice(hands: 2 | 3) {
  const storage = new MemoryStorage();
  const store = new LocalSaveStore({ storage, clock });
  let save = meta.newSave(preview, clock, 7);
  expect(save.founder).toBeDefined();
  save = wins(save, hands === 2 ? 3 : 7);
  if (hands === 3) {
    const skin = pickableSkins(save, preview)[0]!;
    const r = pickFounderSkin(save, preview, skin);
    if (!r.ok) throw new Error(r.reason);
    save = r.value;
  }
  await store.save(save, { immediate: true });
  return { storage, store, save };
}

describe('the founder keepsake at Reset progress (queue item 35)', () => {
  it('writes the keepsake beside the slots, and reset() leaves it', async () => {
    const { storage, store, save } = await founderOnDevice(2);
    expect(JSON.parse(storage.getItem(FOUNDER_KEEPSAKE_KEY)!)).toEqual({ v: 1, since: save.createdAt, hands: 2, skin: null, amberPaid: 1500 });
    store.reset();
    expect(await store.load()).toBeNull();
    expect(storage.getItem(FOUNDER_KEEPSAKE_KEY)).not.toBeNull();
  });

  it('the fresh profile is the same Founder: hands, banner, frame and title back, no Amber twice, no welcome again', async () => {
    const { store, save } = await founderOnDevice(2);
    const h = harness(store, save);
    expect(await h.ui.resetSave()).toEqual({ ok: true });
    const fresh = h.sig.value;
    const plain = meta.newSave(preview, clock, 99);
    expect(h.flows).toEqual(['restart']);
    expect(fresh.matchesPlayed).toBe(0);
    expect(fresh.tutorial.step).toBe(0);
    expect(fresh.founder).toMatchObject({ since: save.createdAt, hands: 2, amberPaid: 1500, skin: null });
    expect(fresh.cosmetics.owned).toEqual(expect.arrayContaining(['cave_wall', 'founder', 'cornerstone']));
    expect(fresh.currencies).toEqual(plain.currencies);
    expect(fresh.flags[FOUNDER_NOTICE_FLAG]).toBeUndefined();
    // The wall stands at hand 2's three wins; hand 3 (seven) pays its Amber once, on this profile too
    expect(fresh.founder!.wins).toBe(3);
    const before = fresh.currencies.amber;
    expect(wins(fresh, 3).founder!.hands).toBe(2);
    const third = wins(fresh, 4);
    expect(third.founder!.hands).toBe(3);
    expect(third.currencies.amber - before).toBe(1000);
  });

  it('the picked Rare skin comes back owned and worn; a second reset changes nothing more', async () => {
    const { store, save } = await founderOnDevice(3);
    const skin = save.founder!.skin as string;
    const h = harness(store, save);
    await h.ui.resetSave();
    const once = h.sig.value;
    expect(once.founder).toMatchObject({ hands: 3, skin, amberPaid: 2500 });
    expect(once.skins.owned).toContain(skin);
    expect(Object.values(once.skins.equipped)).toContain(skin);
    expect(once.currencies).toEqual(meta.newSave(preview, clock, 99).currencies);
    await h.ui.resetSave();
    expect(h.sig.value.founder).toEqual(once.founder);
    expect(h.sig.value.currencies).toEqual(once.currencies);
  });

  it('a device whose save is gone or unreadable starts the restored Founder (the first-launch path)', async () => {
    const { storage, store } = await founderOnDevice(2);
    store.reset();
    // A second store over the same storage is what the next page load opens
    const next = new LocalSaveStore({ storage, clock });
    expect(await next.load()).toBeNull();
    const fresh = freshSave(meta, preview, clock, next, 5);
    expect(fresh.founder?.hands).toBe(2);
    expect(fresh.cosmetics.owned).toContain('cornerstone');
  });

  it('with the switch off a reset is the plain new profile, and the keepsake stays for later', async () => {
    const { storage, store, save } = await founderOnDevice(2);
    const live = createMeta(liveContent);
    const h = harness(store, save, liveContent, live);
    await h.ui.resetSave();
    expect(h.sig.value).toEqual(live.newSave(liveContent, clock, 99));
    expect(h.sig.value.founder).toBeUndefined();
    expect(storage.getItem(FOUNDER_KEEPSAKE_KEY)).not.toBeNull();
  });

  it('a device that never held a Founder gets the plain new profile', () => {
    const store = new LocalSaveStore({ storage: new MemoryStorage(), clock });
    const off = createMeta(founderPreview(liveContent, 'closed'));
    const closed = founderPreview(liveContent, 'closed');
    expect(freshSave(off, closed, clock, store, 5)).toEqual(off.newSave(closed, clock, 5));
  });
});
