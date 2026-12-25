/**
 * "Card by card" (REVIEW-D3V phases 3-4 round 1, N2): a column shows only with a card in it, so no "Strong vs" heading
 * stands over an empty row. Most live air and support troops have an empty `strongVs` (the Dive Bomber among them).
 */
import { content } from '@/content';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, type Mounted } from '../../test/harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const open = (card: string): Mounted => mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card }] });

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
