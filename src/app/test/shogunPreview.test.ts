/**
 * The Samurai preview (`?dev=1&shogun=1`, queue item 15 phase 3c): the URL switch, the preview's own storage, its content
 * and the save shim that keeps the Samurai loadouts the live save schema would drop.
 */
import { describe, expect, it } from 'vitest';
import type { Loadout, SaveDoc, SaveStore } from '@/contracts';
import { formatDescKey } from '@/content/keys';
import { content as liveContent } from '@/content';
import { SHOGUN } from '@/content/raw/shogun';
import { i18n } from '@/i18n';
import type { Content } from '@/content/types';
import { migrate } from '@/save/migrations';
import { plannedStep } from '@/save/migrations/planned';
import { SHOGUN_STARTER_LOADOUT } from '@/save/shogun/step';
import { MemoryStorage } from '@/save/storage';
import pre from '@/save/merge15/fixtures/pre-merge.v18.json';
import { dropContent, SHOGUN_PREVIEW_KEY, shogunSaveShim } from '../sigPreview';
import { isPreview, previewFromUrl, previewPrefix, previewStorage, shogunFromUrl } from '../sigSwitch';

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** A save as the live chain and the merge's step leave it (no Samurai loadouts yet). */
function mergedDoc(): SaveDoc {
  const r = migrate(clone(pre));
  if (!r.ok) throw new Error(`the frozen v18 fixture no longer migrates: ${r.reason}`);
  return plannedStep('merge15').up!(clone(r.doc)) as SaveDoc;
}

/** A store that keeps one doc in memory and, like the live schema, drops the Samurai loadouts it cannot hold. */
function schemaStore(doc: SaveDoc): SaveStore & { held: () => SaveDoc } {
  let held = clone(doc);
  const strip = (d: SaveDoc): SaveDoc => ({
    ...d,
    warPlans: d.warPlans.map((p) => {
      const loadouts = { ...p.loadouts } as Record<string, unknown>;
      delete loadouts[SHOGUN];
      return { ...p, loadouts } as SaveDoc['warPlans'][number];
    }),
  });
  return {
    held: () => held,
    load: async () => strip(clone(held)),
    save: async (d: SaveDoc) => {
      held = strip(clone(d));
    },
    exportCode: async () => '',
    importCode: async () => ({ ok: false, reason: 'unsupported' }),
    loadReplays: async () => [],
    pushReplay: async () => undefined,
  } as unknown as SaveStore & { held: () => SaveDoc };
}

const shogunOf = (d: SaveDoc, i: number): Loadout | undefined => (d.warPlans[i]!.loadouts as Partial<Record<string, Loadout>>)[SHOGUN];

describe('the Samurai preview switch (?dev=1&shogun=1)', () => {
  it('reads the flag only with dev=1 and in a dev build', () => {
    expect(shogunFromUrl('?dev=1&shogun=1', true)).toBe(true);
    expect(shogunFromUrl('?shogun=1', true)).toBe(false);
    expect(shogunFromUrl('?dev=1&shogun=0', true)).toBe(false);
    expect(shogunFromUrl('?dev=1&shogun=1', false)).toBe(false);
  });

  it('plays on the merged build with at least the second signature drop', () => {
    expect(previewFromUrl('?dev=1&shogun=1', true)).toEqual({ drop: 2, merge15: true, shogun: true });
    expect(previewFromUrl('?dev=1&sig=3&shogun=1', true)).toEqual({ drop: 3, merge15: true, shogun: true });
    expect(previewFromUrl('?dev=1&sig=1&shogun=1', true)).toEqual({ drop: 2, merge15: true, shogun: true });
    expect(previewFromUrl('?dev=1&shogun=1', false)).toEqual({ drop: 0, merge15: false });
    expect(isPreview(previewFromUrl('?dev=1&shogun=1', true))).toBe(true);
  });

  it('keeps its save in keys of its own, apart from the merge preview and the live save', () => {
    const p = { drop: 2, merge15: true, shogun: true };
    expect(previewPrefix(p)).toBe('ageborn.sig2-shogun/');
    expect(previewPrefix({ drop: 2, merge15: true })).not.toBe(previewPrefix(p));
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'live');
    const own = previewStorage(base, p);
    expect(own.getItem('ageborn.save.A')).toBeNull();
  });

  it('serves the content with the Samurai Age: eight ages in the long formats and Lady Angler’s quote as her own key', () => {
    const c = dropContent({ drop: 2, merge15: true, shogun: true }, () => undefined) as unknown as Content;
    expect(c.order.ages).toContain(SHOGUN);
    expect(c.formats.full!.ages).toHaveLength(8);
    expect(c.formats.last!.ages).toHaveLength(8);
    // the orchestrator's ruling (round 2): her quote is one of her keys, shown with her, and no capsule item
    const angler = c.generals.list['angler' as keyof typeof c.generals.list];
    expect(angler?.quoteKey).toBe('general.angler.quote');
    expect(i18n.t('general.angler.quote')).toBe('Ah, a nibble.');
    expect(c.cosmetics.collections.items.map((x) => x.id)).not.toContain('a_nibble');
    expect(c.cosmetics.collections.items.length).toBe(liveContent.cosmetics.collections.items.length);
  });

  it('says "8 ages" from the data, with no string per age count (item15-samurai-age.md 1.3)', () => {
    const c = dropContent({ drop: 2, merge15: true, shogun: true }, () => undefined) as unknown as Content;
    expect(i18n.t(formatDescKey('full'), { ages: c.formats.full!.ages.length })).toBe('8 ages, up to 17½ min.');
    expect(i18n.t(formatDescKey('last'), { ages: c.formats.last!.ages.length })).toBe('8 ages, no clock: the Siege rises until a base falls.');
    expect(i18n.t(formatDescKey('short'), { ages: c.formats.short!.ages.length })).toBe('3 ages, up to 8½ min.');
  });
});

describe('the Samurai preview save shim', () => {
  it('runs the planned step once on the first load, keeping the doc’s version', async () => {
    const doc = mergedDoc();
    const side = new MemoryStorage();
    const shim = shogunSaveShim(schemaStore(doc), side);
    const first = (await shim.load())!;
    expect(first.v).toBe(doc.v);
    for (let i = 0; i < first.warPlans.length; i++) expect(shogunOf(first, i)?.units).toEqual(SHOGUN_STARTER_LOADOUT.units);
    expect(first.collection['foot_samurai']).toBeDefined();
    expect(side.getItem(SHOGUN_PREVIEW_KEY)).not.toBeNull();
  });

  it('keeps a changed Samurai loadout across a save and a load the live schema strips', async () => {
    const store = schemaStore(mergedDoc());
    const side = new MemoryStorage();
    const shim = shogunSaveShim(store, side);
    const doc = (await shim.load())!;
    const changed = clone(doc);
    const l = shogunOf(changed, 0)!;
    l.units = ['whistle_archer', 'foot_samurai', null, null, null, null, null] as Loadout['units'];
    await shim.save(changed, { reason: 'test' } as never);
    expect(shogunOf(store.held(), 0)).toBeUndefined();
    const back = (await shogunSaveShim(store, side).load())!;
    expect(shogunOf(back, 0)?.units.slice(0, 2)).toEqual(['whistle_archer', 'foot_samurai']);
    expect(shogunOf(back, 1)?.units).toEqual(SHOGUN_STARTER_LOADOUT.units);
  });

  it('falls back to the step when the kept loadouts are unreadable', async () => {
    const side = new MemoryStorage();
    side.setItem(SHOGUN_PREVIEW_KEY, '{not json');
    const doc = (await shogunSaveShim(schemaStore(mergedDoc()), side).load())!;
    expect(shogunOf(doc, 0)?.units).toEqual(SHOGUN_STARTER_LOADOUT.units);
  });
});
