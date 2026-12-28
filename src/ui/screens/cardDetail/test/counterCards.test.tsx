/**
 * "Card by card" (REVIEW-D3V phases 3-4 round 1, N2): a column shows only with a card in it, so no "Strong vs" heading
 * stands over an empty row. Most live air and support troops have an empty `strongVs` (the Dive Bomber among them).
 * Since item 61 the block sits under More stats.
 */
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, type Mounted } from '../../test/harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

/** Card detail with More stats open: the card-by-card lists sit there since item 61. */
const open = (card: string): Mounted => {
  const mounted = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card }] });
  if (mounted.q('[data-testid="card-more-toggle"]')) mounted.click('[data-testid="card-more-toggle"]');
  return mounted;
};

describe('the card detail\'s "Card by card" block', () => {
  it('drops an empty column and its heading (the Dive Bomber has no Strong vs card)', () => {
    const db = content.units['dive_bomber' as never]!;
    expect(db.strongVs).toEqual([]);
    expect(db.weakVs.length).toBeGreaterThan(0);
    m = open('dive_bomber');
    expect(m.q('[data-testid="strong-vs"]')).toBeNull();
    expect(m.qa('[data-testid="weak-vs"] [data-card]').length + m.qa('[data-testid="weak-vs"] button').length).toBeGreaterThan(0);
  });

  it('keeps both columns when both hold a card', () => {
    const both = Object.values(content.units).find((u) => !u.hidden && u.strongVs.length > 0 && u.weakVs.length > 0)!;
    m = open(both.id);
    expect(m.q('[data-testid="strong-vs"]')).not.toBeNull();
    expect(m.q('[data-testid="weak-vs"]')).not.toBeNull();
  });

  it('never shows a column heading without a card under it, on any live troop', () => {
    for (const u of Object.values(content.units)) {
      if (u.hidden) continue;
      m = open(u.id);
      for (const col of m.qa('.cd-counter')) expect((col.querySelector('.cd-counter__cards')?.children.length ?? 0), u.id).toBeGreaterThan(0);
      if (u.strongVs.length === 0 && u.weakVs.length === 0) expect(m.q('.cd-cards'), u.id).toBeNull();
      m.unmount();
      m = null;
    }
  });
});

describe("the card detail's class note for a Fuse card (REVIEW-D3V round 2 N3)", () => {
  const notes = (): string[] => m!.qa('.cd-crow__note').map((el) => el.textContent ?? '');

  it('says charges, not spears and rockets, for the Sticky Bomber on drop 3', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'sticky_bomber' }], content: contentFor({ signatures: 3 }) });
    expect(notes()).toContain('Its charges stick to armor and blow.');
    expect(notes().join(' ')).not.toMatch(/Spears and rockets/);
  });

  it('keeps the live line, and every other drop-3 anti-heavy card keeps it too', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'sticky_bomber' }] });
    expect(notes()).toContain('Spears and rockets pierce armor.');
    m.unmount();
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'bazooka_trooper' }], content: contentFor({ signatures: 3 }) });
    expect(notes().join(' ')).not.toMatch(/charges stick/);
  });
});
