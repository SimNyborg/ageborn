import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { FixedClock } from '@/contracts/fakes/clock';
import { MemoryStorage } from '@/save/storage';
import { MemoryKeyValueStore } from '../eventLog';
import { DEFAULT_CHOICE, FAKE_CHOICE, buildServices } from '../services';
import { isPreview, merge15FromUrl, previewFromUrl, previewPrefix, previewStorage, seedPreviewSave, signatureDropFromUrl } from '../sigSwitch';
import { LIVE_SIGNATURE_DROP } from '@/content';

/**
 * Tests of drop 1 as a drop above the live game (the ?dev=1&sig=1 preview). They run while the live game
 * plays drop 0; once drop 1 is live (R4) the preview plays the live content and nothing reads it
 * (`docs/requests/drop1-recheck-r4-checklist.md`).
 */
const DROP1_ABOVE_LIVE = LIVE_SIGNATURE_DROP < 1;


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

  it.runIf(DROP1_ABOVE_LIVE)('builds the drop-1 content and meta bound to it; the live game is untouched', async () => {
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

describe('item 15’s merge preview (?dev=1&merge=1)', () => {
  it('reads the flag only with dev=1, alone or with a drop; never in a production build', () => {
    expect(merge15FromUrl('?dev=1&merge=1')).toBe(true);
    expect(merge15FromUrl('?merge=1')).toBe(false);
    expect(merge15FromUrl('?dev=1&merge=0')).toBe(false);
    expect(merge15FromUrl('?dev=1&merge=1', false)).toBe(false);
    expect(previewFromUrl('?dev=1&sig=2&merge=1')).toEqual({ drop: 2, merge15: true });
    expect(previewFromUrl('?dev=1')).toEqual({ drop: 0, merge15: false });
    expect(isPreview({ drop: 0, merge15: true })).toBe(true);
    expect(isPreview({ drop: 0, merge15: false })).toBe(false);
  });

  it('keeps every preview’s save apart from the live game and from each other', () => {
    const prefixes = [previewPrefix(1), previewPrefix(2), previewPrefix({ drop: 0, merge15: true }), previewPrefix({ drop: 2, merge15: true })];
    expect(new Set(prefixes).size).toBe(4);
    expect(previewPrefix({ drop: 2, merge15: false })).toBe(previewPrefix(2));
    const base = new MemoryStorage();
    base.setItem('ageborn.save.A', 'live');
    const m = previewStorage(base, { drop: 0, merge15: true });
    expect(m).not.toBe(base);
    expect(seedPreviewSave(base, { drop: 0, merge15: true }, ['ageborn.save.A'])).toBe(true);
    m.setItem('ageborn.save.A', 'merged');
    expect(base.getItem('ageborn.save.A')).toBe('live');
    expect(base.getItem('ageborn.m15/ageborn.save.A')).toBe('merged');
  });

  it('builds the merged content and meta bound to it, on its own and on a drop', async () => {
    const clock = new FixedClock();
    const choice = { ...DEFAULT_CHOICE, save: 'memory' as const, audio: 'fake' as const, art: 'fake' as const };
    const m = await buildServices({ choice, clock, merge15: true });
    expect(m.content).toBe(contentFor({ signatures: 0, merge15: true }));
    expect(m.content.ages.cosmic).toBeUndefined();
    expect((m.meta as { content?: unknown }).content).toBe(m.content);
    const m2 = await buildServices({ choice, clock, signatures: 2, merge15: true });
    expect(m2.content).toBe(contentFor({ signatures: 2, merge15: true }));
    const live = await buildServices({ choice, clock, merge15: false });
    expect(live.content).toBe(content);
  });
});
