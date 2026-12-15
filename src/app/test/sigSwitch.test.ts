import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { FixedClock } from '@/contracts/fakes/clock';
import { MemoryStorage } from '@/save/storage';
import { MemoryKeyValueStore } from '../eventLog';
import { DEFAULT_CHOICE, FAKE_CHOICE, buildServices } from '../services';
import { previewPrefix, previewStorage, seedPreviewSave, signatureDropFromUrl } from '../sigSwitch';

describe('the signatures dev switch (?dev=1&sig=1)', () => {
  it('reads the drop only with dev=1', () => {
    expect(signatureDropFromUrl('?dev=1&sig=1')).toBe(1);
    expect(signatureDropFromUrl('?sig=1&dev=1&game=1')).toBe(1);
    expect(signatureDropFromUrl('?sig=1')).toBe(0);
    expect(signatureDropFromUrl('?dev=0&sig=1')).toBe(0);
    expect(signatureDropFromUrl('?dev=1')).toBe(0);
    expect(signatureDropFromUrl('?dev=1&sig=0')).toBe(0);
    expect(signatureDropFromUrl('?dev=1&sig=yes')).toBe(0);
    expect(signatureDropFromUrl('')).toBe(0);
    // a production build ignores it (the preview is dev only)
    expect(signatureDropFromUrl('?dev=1&sig=1', false)).toBe(0);
  });

  it('keeps a preview in keys of its own, listed without the prefix', () => {
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'live');
    expect(previewStorage(base, 0)).toBe(base);
    const p = previewStorage(base, 1);
    expect(p.getItem('ageborn.save.A')).toBeNull();
    p.setItem('ageborn.save.A', 'preview');
    p.setItem('ageborn.backup.unreadable', 'x');
    expect(base.getItem('ageborn.save.A')).toBe('live');
    expect(base.getItem(`${previewPrefix(1)}ageborn.save.A`)).toBe('preview');
    expect(p.length).toBe(2);
    expect([p.key!(0), p.key!(1)].sort()).toEqual(['ageborn.backup.unreadable', 'ageborn.save.A']);
    p.removeItem('ageborn.save.A');
    expect(base.getItem(`${previewPrefix(1)}ageborn.save.A`)).toBeNull();
  });

  it('starts the preview save as a copy of the live one, once', () => {
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'slot A');
    expect(seedPreviewSave(base, 1, ['ageborn.save.A', 'ageborn.save.B'])).toBe(true);
    expect(base.getItem(`${previewPrefix(1)}ageborn.save.A`)).toBe('slot A');
    expect(base.getItem(`${previewPrefix(1)}ageborn.save.B`)).toBeNull();
    base.setItem('ageborn.save.A', 'slot A, later');
    expect(seedPreviewSave(base, 1, ['ageborn.save.A', 'ageborn.save.B'])).toBe(false);
    expect(base.getItem(`${previewPrefix(1)}ageborn.save.A`)).toBe('slot A');
    expect(seedPreviewSave(base, 0, ['ageborn.save.A'])).toBe(false);
  });

  it('builds the drop-1 content and meta bound to it; the live game is untouched', async () => {
    const clock = new FixedClock();
    const choice = { ...DEFAULT_CHOICE, save: 'memory' as const, audio: 'fake' as const, art: 'fake' as const };
    const live = await buildServices({ choice, clock });
    expect(live.content).toBe(content);
    const sig = await buildServices({ choice, clock, signatures: 1 });
    expect(sig.content).toBe(contentFor({ signatures: 1 }));
    expect(sig.content.hash).not.toBe(content.hash);
    expect((sig.meta as { content?: unknown }).content).toBe(sig.content);
    expect(Object.values(sig.content.units).some((u) => u.signature !== undefined)).toBe(true);
    expect(Object.values(live.content.units).some((u) => u.signature !== undefined)).toBe(false);
    // the fake content stays fake
    const fake = await buildServices({ choice: FAKE_CHOICE, clock, signatures: 1 });
    expect(fake.content.hash).toBe('fake-content-v1');
  }, 60_000);

  it('writes the preview event log under its own keys', async () => {
    const store = new MemoryKeyValueStore();
    const choice = { ...DEFAULT_CHOICE, save: 'memory' as const, audio: 'fake' as const, art: 'fake' as const };
    const s = await buildServices({ choice, clock: new FixedClock(), storage: store, signatures: 1 });
    s.eventLog.record('boot', 'home');
    expect(store.getItem('ageborn.eventlog')).toBeNull();
    expect(store.getItem(`${previewPrefix(1)}ageborn.eventlog`)).not.toBeNull();
  }, 60_000);
});
