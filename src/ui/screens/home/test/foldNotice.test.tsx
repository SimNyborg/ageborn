/**
 * Home's Conquest fold notice (release review F5): shown while `save.foldNotice.due`, with each General whose stars
 * were carried, the chest a tick paid (named by the capsule in the tray) and its title; "Go to War Path" closes it
 * and opens the map, the close button only closes it; a closed notice never shows again, and Home's unlock moments
 * wait for it.
 */
import { content } from '@/content';
import type { SaveDoc } from '@/contracts';
import { afterEach, describe, expect, it } from 'vitest';
import { fixtureSave } from '../../fixtures/saves';
import { keydown, text } from '../../test/dom';
import { flush, mount, rawKeyIn, type Mounted } from '../../test/harness';
import { carriedGenerals, foldNoticeDue } from '../foldNotice';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const full = (n: number): [boolean, boolean, boolean] => [n >= 1, n >= 2, n >= 3];

function withFold(o: Partial<NonNullable<SaveDoc['foldNotice']>> = {}, stars: Record<string, number> = { pip: 3, kettle: 2, moss: 1 }): SaveDoc {
  const s = fixtureSave(content, 'mid');
  const pending = s.capsules.pending[0];
  return {
    ...s,
    conquest: { stars: Object.fromEntries(Object.entries(stars).map(([g, n]) => [g, full(n)])), milestonesClaimed: [] },
    foldNotice: { due: true, explain: true, chests: pending ? [{ stars: 9, capsuleId: pending.id }] : [], titles: ['conqueror'], ...o },
  };
}

describe('the Conquest fold notice on Home (release review F5)', () => {
  it('is due only while meta has something to tell', () => {
    expect(foldNoticeDue({})).toBe(false);
    expect(foldNoticeDue({ foldNotice: { due: true, explain: true, chests: [], titles: [] } })).toBe(true);
    expect(foldNoticeDue({ foldNotice: { due: true, explain: false, chests: [], titles: [] } })).toBe(false);
    expect(foldNoticeDue({ foldNotice: { due: false, explain: true, chests: [], titles: [] } })).toBe(false);
  });

  it('names each General whose stars moved, in board order, with the count', () => {
    expect(carriedGenerals(withFold(), content)).toEqual([
      { general: 'pip', stars: 3 },
      { general: 'kettle', stars: 2 },
      { general: 'moss', stars: 1 },
    ]);
  });

  it('shows the explanation, the Generals, the chest and the title; Go to War Path closes it and opens the map', () => {
    m = mount({ save: withFold() });
    const n = m.q('[data-testid="fold-notice"]');
    expect(n).not.toBeNull();
    expect(rawKeyIn(n!)).toBeNull();
    const all = text(n!);
    expect(all).toContain('Conquest is part of the War Path now');
    expect(all).toContain('Your Conquest stars moved to each General');
    expect(m.qa('.fold-notice__general')).toHaveLength(3);
    expect(m.qa('.fold-notice__general')[0]!.getAttribute('aria-label')).toBe('Pip Quickstep: 3 stars carried over');
    expect(m.qa('.fold-notice__general')[2]!.getAttribute('aria-label')).toMatch(/: 1 star carried over$/);
    expect(text(m.q('[data-testid="fold-notice-chest"]')!)).toContain('Conqueror chest for 9 stars');
    expect(text(m.q('[data-testid="fold-notice-chest"]')!)).toContain('in your tray');
    expect(text(m.q('[data-testid="fold-notice-title"]')!)).toContain('Conqueror');
    // Battle is not the primary under it, and no unlock moment starts meanwhile
    expect(m.q('[data-testid="play"]')?.getAttribute('data-pulse')).toBeNull();
    expect(m.q('.wp-unlock')).toBeNull();
    m.click('[data-testid="fold-notice-open"]');
    expect(m.save.value.foldNotice).toEqual({ due: false, explain: false, chests: [], titles: [] });
    expect(m.router.current.value.id).toBe('warPath');
    expect(m.log.calls.some((c) => c.name === 'closeFoldNotice')).toBe(true);
  });

  it('the close button only closes it; a closed notice never shows again', () => {
    m = mount({ save: withFold() });
    m.click('.ui-modal__close');
    expect(m.q('[data-testid="fold-notice"]')).toBeNull();
    expect(m.router.current.value.id).toBe('home');
    const closed = m.save.value;
    m.unmount();
    m = mount({ save: closed });
    expect(m.q('[data-testid="fold-notice"]')).toBeNull();
  });

  it('mounts once with focus on Go to War Path, and Escape closes it (release review D7)', () => {
    m = mount({ save: withFold() });
    // One notice, and its primary button holds focus: the notice in Home's first render goes straight to the portal
    // instead of rendering in place and moving there a render later (which mounted it twice and dropped focus to
    // the body, so Escape and Enter did nothing).
    expect(m.qa('[data-testid="fold-notice"]')).toHaveLength(1);
    const open = m.q('[data-testid="fold-notice-open"]');
    expect(open).not.toBeNull();
    expect(m.document.activeElement).toBe(open);
    expect(m.container.contains(m.document.activeElement)).toBe(true);
    // Escape from the focused button is the Modal's own close (it reaches the dialog and stops there)
    flush(() => keydown(m!.document.activeElement!, 'Escape'));
    expect(m.q('[data-testid="fold-notice"]')).toBeNull();
    expect(m.save.value.foldNotice?.due).toBe(false);
    expect(m.router.current.value.id).toBe('home');
  });

  it('a chest for more stars than the carried ones says the stars already won there count too (release review D10)', () => {
    // Six carried stars on the faces, a chest for nine: the other three were won on those levels before the fold
    m = mount({ save: withFold() });
    expect(text(m.q('[data-testid="fold-notice-chest"]')!)).toContain('Conqueror chest for 9 stars');
    expect(text(m.q('[data-testid="fold-notice-body"]')!)).toBe(
      "Your Conquest stars moved to each General's level on the map. With the stars you won there, they count toward the Conqueror chests.",
    );
    m.unmount();
    // Nine carried stars fill the chest on their own: the plain explanation
    m = mount({ save: withFold({}, { pip: 3, kettle: 3, moss: 3 }) });
    expect(text(m.q('[data-testid="fold-notice-body"]')!)).toBe(
      "Your Conquest stars moved to each General's level on the map. They count toward the Conqueror chests there.",
    );
  });

  it('a chest paid for a save that never played Conquest is named on its own, without the explanation', () => {
    m = mount({ save: withFold({ explain: false, titles: [] }, {}) });
    const n = m.q('[data-testid="fold-notice"]');
    expect(n).not.toBeNull();
    expect(text(n!)).toContain('Conqueror chest');
    expect(text(n!)).not.toContain('Conquest is part of the War Path now');
    expect(m.q('[data-testid="fold-notice-generals"]')).toBeNull();
    expect(m.qa('[data-testid="fold-notice-chest"]')).toHaveLength(1);
  });
});
