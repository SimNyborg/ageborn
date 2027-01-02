/**
 * The Mint dev switch (`?dev=1&mint=1`, queue item 42 addendum A9): read only with dev=1 and never in production, its
 * storage behind a prefix of its own (outside a signatures preview's), its save seeded once from the save the same URL
 * without the flag reads, the Mints added to that copy's forts once the Fort slot is open, and the services built on
 * the Mint content and meta while the live game stays as it is.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { MINT_IDS, mintContentFor } from '@/content/mint';
import type { SaveDoc } from '@/contracts';
import { FixedClock } from '@/contracts/fakes/clock';
import { MemoryStorage } from '@/save/storage';
import { MemoryKeyValueStore } from '../eventLog';
import { mintContent, withMints } from '../mintPreview';
import { MINT_PREFIX, mintFromUrl, mintStorage, seedMintSave } from '../mintSwitch';
import { DEFAULT_CHOICE, buildServices } from '../services';
import { previewPrefix, previewStorage } from '../sigSwitch';

describe('the Mint dev switch (?dev=1&mint=1)', () => {
  it('reads the flag only with dev=1, and never in a production build', () => {
    expect(mintFromUrl('?dev=1&mint=1')).toBe(true);
    expect(mintFromUrl('?mint=1&dev=1&sig=1')).toBe(true);
    expect(mintFromUrl('?mint=1')).toBe(false);
    expect(mintFromUrl('?dev=1&mint=0')).toBe(false);
    expect(mintFromUrl('?dev=1')).toBe(false);
    expect(mintFromUrl('?dev=1&mint=1', false)).toBe(false);
  });

  it('keeps its storage behind its own prefix, outside a signatures preview', () => {
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'live');
    expect(mintStorage(base, false)).toBe(base);
    const m = mintStorage(base, true);
    expect(m.getItem('ageborn.save.A')).toBeNull();
    m.setItem('ageborn.save.A', 'mint');
    expect(base.getItem('ageborn.save.A')).toBe('live');
    expect(base.getItem(`${MINT_PREFIX}ageborn.save.A`)).toBe('mint');
    expect(m.length).toBe(1);
    expect(m.key!(0)).toBe('ageborn.save.A');
    const both = previewStorage(mintStorage(base, true), 1);
    both.setItem('ageborn.save.A', 'mint over drop 1');
    expect(base.getItem(`${MINT_PREFIX}${previewPrefix(1)}ageborn.save.A`)).toBe('mint over drop 1');
    m.removeItem('ageborn.save.A');
    expect(base.getItem(`${MINT_PREFIX}ageborn.save.A`)).toBeNull();
  });

  it('seeds its save once, from the save the URL without the flag reads', () => {
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'slot A');
    const into = mintStorage(base, true);
    expect(seedMintSave(into, base, ['ageborn.save.A', 'ageborn.save.B'])).toBe(true);
    expect(into.getItem('ageborn.save.A')).toBe('slot A');
    expect(into.getItem('ageborn.save.B')).toBeNull();
    base.setItem('ageborn.save.A', 'slot A, later');
    expect(seedMintSave(into, base, ['ageborn.save.A', 'ageborn.save.B'])).toBe(false);
    expect(into.getItem('ageborn.save.A')).toBe('slot A');
  });

  it('adds the Mints to the copy once the Fort slot is open, and only then', () => {
    const doc = { fortsOwned: ['palisade'], flags: { 'fort.slot': true } } as unknown as SaveDoc;
    expect(withMints(doc).fortsOwned).toEqual(['palisade', ...MINT_IDS]);
    expect(withMints(withMints(doc)).fortsOwned).toEqual(['palisade', ...MINT_IDS]);
    const closed = { fortsOwned: [], flags: {} } as unknown as SaveDoc;
    expect(withMints(closed)).toBe(closed);
  });

  it('builds the Mint content (over a drop when asked) and meta bound to it; the live game is untouched', async () => {
    expect(mintContent(0, () => undefined)).toBe(mintContentFor());
    const clock = new FixedClock();
    const choice = { ...DEFAULT_CHOICE, save: 'memory' as const, audio: 'fake' as const, art: 'fake' as const };
    const live = await buildServices({ choice, clock });
    expect(live.content).toBe(content);
    const mint = await buildServices({ choice, clock, mint: true });
    expect(mint.content).toBe(mintContentFor());
    expect(mint.content.hash).not.toBe(content.hash);
    expect((mint.meta as { content?: unknown }).content).toBe(mint.content);
    // one Mint per age of the content (seven once item 15's merge is live; the Mint package maps the Cosmic one)
    const mints = Object.values(mint.content.forts).filter((f) => f.fortKind === 'mint').map((f) => f.id);
    expect(mints).toHaveLength(Object.keys(mint.content.ages).length);
    for (const id of mints) expect(MINT_IDS).toContain(id);
    expect(Object.values(live.content.forts).some((f) => f.fortKind === 'mint')).toBe(false);
  }, 60_000);

  it('writes its event log under its own keys', async () => {
    const store = new MemoryKeyValueStore();
    const choice = { ...DEFAULT_CHOICE, save: 'memory' as const, audio: 'fake' as const, art: 'fake' as const };
    const s = await buildServices({ choice, clock: new FixedClock(), storage: store, mint: true });
    s.eventLog.record('boot', 'home');
    expect(store.getItem('ageborn.eventlog')).toBeNull();
    expect(store.getItem(`${MINT_PREFIX}ageborn.eventlog`)).not.toBeNull();
  }, 60_000);
});
