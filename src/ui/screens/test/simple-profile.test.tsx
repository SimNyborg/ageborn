/**
 * Item 61 P3a (finding 16): Profile has one "Edit" (the name field and "Change look"; both pencils went), a playable
 * match row is the button that opens its replay (the per-row play button went), a row from an older build is not a
 * button and says "Older version", and the favourite card, results by AI tier and collection milestones sit in the
 * "More stats" panel.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { flush, mount, type Mounted } from './harness';
import { input, text } from './dom';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const profile = () => mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'profile' }] });

describe('Profile: one Edit (item 61)', () => {
  it('no pencils: the avatar is not a button, the name has one Edit beside it', () => {
    m = profile();
    expect(m.q('[data-testid="edit-name-btn"]')).toBeNull();
    expect(m.q('[data-testid="profile-avatar"]')!.closest('button')).toBeNull();
    expect(m.q('.prof-avatar__edit')).toBeNull();
    expect(text(m.q('[data-testid="profile-edit"]')!)).toBe('Edit');
  });

  it('Edit opens the name field and Change look; Done saves the name', () => {
    m = profile();
    m.click('[data-testid="profile-edit"]');
    const panel = m.q('[data-testid="edit-name"]')!;
    expect(text(panel)).toContain('Edit profile');
    expect(text(panel.querySelector('[data-testid="edit-look"]')!)).toBe('Change look');
    flush(() => input(m!.q('[data-testid="edit-name"] input')!, 'Chief Bonk'));
    m.click('[data-testid="name-save"]');
    expect(m.q('[data-testid="edit-name"]')).toBeNull();
    expect(m.save.value.profile.name).toBe('Chief Bonk');
  });

  it('Change look keeps a name typed first, then opens Customize › General', () => {
    m = profile();
    m.click('[data-testid="profile-edit"]');
    flush(() => input(m!.q('[data-testid="edit-name"] input')!, 'Chief Bonk'));
    m.click('[data-testid="edit-look"]');
    expect(m.save.value.profile.name).toBe('Chief Bonk');
    const top = m.router.current.value;
    expect(top.id).toBe('customize');
    expect((top as { tab?: string }).tab).toBe('general');
  });

  it('Change look with an emptied name keeps the old name', () => {
    m = profile();
    const before = m.save.value.profile.name;
    m.click('[data-testid="profile-edit"]');
    flush(() => input(m!.q('[data-testid="edit-name"] input')!, '   '));
    m.click('[data-testid="edit-look"]');
    expect(m.save.value.profile.name).toBe(before);
    expect(m.router.current.value.id).toBe('customize');
  });
});

describe('Profile: match rows (item 61)', () => {
  it('a playable row is one button that opens its replay; no per-row Watch button', () => {
    m = profile();
    expect(m.qa('[data-testid^="replay-"]')).toHaveLength(0);
    const rows = m.qa('[data-testid^="history-"]');
    expect(rows.length).toBe(20);
    const first = m.q('[data-testid="history-0"] button')!;
    expect(first.getAttribute('data-testid')).toBe('watch-0');
    expect(first.getAttribute('aria-label')).toMatch(/^Watch replay: (Win|Loss|Draw) vs .+, .+ War$/);
    expect(first.querySelector('.prof-match__go')).not.toBeNull();
    m.click('[data-testid="watch-0"]');
    expect(m.log.calls.filter((c) => c.name === 'watchReplay').map((c) => c.args[0])).toEqual([0]);
  });

  it('a row from an older build is not a button and says "Older version"', () => {
    m = profile();
    const last = m.q('[data-testid="history-19"]')!;
    expect(last.querySelector('button')).toBeNull();
    expect(text(last)).toContain('Older version');
    // the rows are content tiles (the control counter reports them, it does not cap them)
    expect(last.hasAttribute('data-tile')).toBe(true);
  });
});

describe('Profile: More stats (item 61)', () => {
  it('the favourite card, results by AI tier and milestones sit in the More stats panel, not on the page', () => {
    m = profile();
    for (const id of ['profile-favourite', 'profile-tiers', 'profile-milestones', 'profile-stats']) expect(m.q(`[data-testid="${id}"]`), id).toBeNull();
    expect(m.q('[data-testid="profile-keystats"]')).not.toBeNull();
    m.click('[data-testid="profile-more-toggle"]');
    const panel = m.q('[data-testid="profile-more"]')!;
    expect(panel.querySelector('[role="dialog"]')).not.toBeNull();
    for (const id of ['profile-favourite', 'profile-tiers', 'profile-milestones', 'profile-stats']) expect(panel.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
    m.click('[data-testid="profile-more"] .ui-modal__close');
    expect(m.q('[data-testid="profile-more"]')).toBeNull();
  });
});
