/**
 * The first-seen signature captions (DESIGN A18.17.9): each family's caption fires from its sim event, once per profile,
 * one at a time for 5 s, gives way to another prompt and waits up to 15 s; an aimed shot fires only for a card with an
 * aimed attack; live content's events and cards never fire one.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { i18n } from '@/i18n';
import { SIG_CAPTION, SIG_CAPTION_FAMILIES, SignatureCaptions, sigCaptionKey } from '../hints';
import { Harness, config } from './helpers';

const sig1 = contentFor({ signatures: 1 });

describe('first-seen signature captions', () => {
  it('have their strings', () => {
    for (const f of SIG_CAPTION_FAMILIES) expect(i18n.t(sigCaptionKey(f)), f).not.toBe(sigCaptionKey(f));
    expect(i18n.t('hint.sig.raider')).toBe('Raiders run past shooters. Block them with melee.');
    expect(i18n.t('hint.sig.testudo')).toBe('Tortoise: arrows glance off; melee breaks it.');
  });

  it('fire from their events, once each, one at a time for 5 s', () => {
    const h = new Harness();
    const c = new SignatureCaptions();
    const first = c.update(h.input([{ e: 'charged', id: 5, on: true }, { e: 'raidPast', id: 6, pastId: 7, x: 0 }]), false);
    expect(first.show?.textKey).toBe('hint.sig.momentum');
    expect(c.caption?.family).toBe('momentum');
    // the raid waits its turn; a second charge fires nothing
    h.advance(10);
    expect(c.update(h.input([{ e: 'charged', id: 8, on: true }]), false)).toEqual({ show: null, ended: null });
    h.advance(SIG_CAPTION.showTicks);
    const next = c.update(h.input(), false);
    expect(next.ended).toBe('sig.momentum');
    expect(next.show?.textKey).toBe('hint.sig.raider');
    expect(c.shown()).toEqual({ 'sig.momentum': 1, 'sig.raider': 1 });
    // a later profile that saw them never sees them again
    const again = new SignatureCaptions({ shown: c.shown() });
    expect(again.update(h.input([{ e: 'charged', id: 5, on: true }]), false).show).toBeNull();
  });

  it('read each family from its own events', () => {
    const h = new Harness();
    const cases: [Parameters<Harness['input']>[0], string | null][] = [
      [[{ e: 'glanced', id: 1, by: 1, sourceId: 2, kind: 'cover', x: 0 }], 'cover'],
      [[{ e: 'formed', side: 1, kind: 'shieldWall', ids: [1, 2] }], 'cover'],
      [[{ e: 'testudo', id: 1, phase: 'closing' }], 'testudo'],
      [[{ e: 'glanced', id: 1, by: 1, sourceId: 2, kind: 'testudo', x: 0 }], 'testudo'],
      [[{ e: 'charged', id: 1, on: false }], null],
      [[{ e: 'testudo', id: 1, phase: 'open' }], null],
      [[{ e: 'formed', side: 0, kind: 'pack', ids: [1, 2, 3] }], null],
    ];
    for (const [evs, family] of cases) {
      const c = new SignatureCaptions();
      expect(c.update(h.input(evs), false).show?.family ?? null, JSON.stringify(evs)).toBe(family);
    }
  });

  it('give way to another prompt, and wait at most 15 s for their turn', () => {
    const h = new Harness();
    const c = new SignatureCaptions();
    expect(c.update(h.input([{ e: 'charged', id: 5, on: true }]), true).show).toBeNull();
    h.advance(20);
    expect(c.update(h.input(), false).show?.family).toBe('momentum');
    // a prompt arrives: the caption ends
    h.advance(10);
    expect(c.update(h.input(), true).ended).toBe('sig.momentum');
    // one met while busy for longer than the wait is dropped (the next one met fires it)
    expect(c.update(h.input([{ e: 'raidPast', id: 6, pastId: 7, x: 0 }]), true).show).toBeNull();
    h.advance(SIG_CAPTION.waitTicks + 1);
    expect(c.update(h.input(), false).show).toBeNull();
    expect(c.update(h.input([{ e: 'raidPast', id: 6, pastId: 7, x: 0 }]), false).show?.family).toBe('raider');
  });

  it('fire an aimed shot only for a card with an aimed attack (drop-1 content)', () => {
    const live = new Harness();
    const bowman = live.addUnit(0, 'belly_bowman', 1000);
    const c = new SignatureCaptions();
    expect(c.update(live.input([{ e: 'attackStarted', id: bowman.id, targetId: 1, windupTicks: 40, attackIndex: 0 }]), false).show).toBeNull();
    const drop1 = new Harness(config({ content: sig1 }));
    const b = drop1.addUnit(1, 'belly_bowman', 2000);
    const p = drop1.addUnit(1, 'bonker', 2100);
    const d = new SignatureCaptions();
    expect(d.update(drop1.input([{ e: 'attackStarted', id: p.id, targetId: 1, windupTicks: 8, attackIndex: 0 }]), false).show).toBeNull();
    expect(d.update(drop1.input([{ e: 'attackStarted', id: b.id, targetId: 1, windupTicks: 40, attackIndex: 0 }]), false).show?.textKey).toBe('hint.sig.aimedShot');
  });
});
