/**
 * Customize › General ("Make your General", owner request 2026-10-07, AUDIT §6): slot tabs and part
 * tiles, instant equips with Undo, try-on of locked wearables with their source (no slogan, owner
 * request 2026-10-07), the profile picture tiles (frame, banner, title), and Profile's pencil jumping here.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { content } from '@/content';
import { text } from './dom';
import { mount, saveFor, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const general = () => mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'customize', tab: 'general' }] });
const calls = (name: string) => m!.log.calls.filter((c) => c.name === name).map((c) => c.args[0]);

describe('Customize › General', () => {
  it('is the first tab and opens on the face slot with skin swatches and starter tiles', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'customize' }] });
    expect(m.q('[data-testid="cust-general"]')).not.toBeNull();
    expect(m.qa('[role="tab"]')[0]?.getAttribute('data-testid')).toBe('group-general');
    // item 61: Undo shows only after a change; Shuffle keeps its word
    expect(m.q('[data-testid="gen-undo"]')).toBeNull();
    expect(text(m.q('[data-testid="gen-shuffle"]')!)).toBe('Shuffle');
    expect(m.q('[data-testid="gen-swatches"]')).not.toBeNull();
    expect(m.q('[data-testid="gen-part-face_round"]')).not.toBeNull();
  });

  it('equips a starter part at once and Undo puts the old look back', () => {
    m = general();
    m.click('[data-testid="gen-tab-hair"]');
    m.click('[data-testid="gen-part-hair_afro"]');
    expect(calls('equipCosmetic').at(-1)).toEqual({ slot: 'avatar', look: { hair: 'hair_afro' } });
    expect(m.save.value.profile.avatar.look?.hair).toBe('hair_afro');
    m.click('[data-testid="gen-undo"]');
    expect(m.save.value.profile.avatar.look?.hair).not.toBe('hair_afro');
    // nothing left to undo: the button goes again
    expect(m.q('[data-testid="gen-undo"]')).toBeNull();
  });

  it('tries a locked wearable on without equipping it and says how it is earned, never a price', () => {
    m = general();
    m.click('[data-testid="gen-tab-headwear"]');
    const before = calls('equipCosmetic').length;
    m.click('[data-testid="gen-part-hat_sun_crown"]');
    expect(calls('equipCosmetic').length).toBe(before);
    expect(m.q('[data-testid="gen-trying"]')).not.toBeNull();
    const src = text(m.q('[data-testid="gen-source"]')!);
    expect(src).toContain('Wardrobe Crate');
    // Owner request 2026-10-07: the source only, no "never sold" slogan.
    expect(src).not.toMatch(/never sold|earned in play/i);
    expect(src).not.toMatch(/buy|price|€|\$/i);
    expect(m.q('.gen-note')).toBeNull();
  });

  it('picks a banner and shows frames and titles as picture tiles', () => {
    m = general();
    m.click('[data-testid="gen-tab-banner"]');
    m.click('[data-testid="banner-tar_pit"]');
    m.click('[data-testid="gen-tab-frame"]');
    expect(m.q('[data-testid="frame-none"]')).not.toBeNull();
    m.click('[data-testid="gen-tab-title"]');
    expect(m.q('[data-testid="title-recruit"]')).not.toBeNull();
  });

  it('Profile shows the title ribbon in the finish of how it was earned (PLAN 2a; custom-c-profile-title)', () => {
    const feat = content.cosmetics.titles.find((x) => x.unlock.kind === 'feat')!;
    const leaf = content.cosmetics.titles.find((x) => x.unlock.kind === 'albumComplete' || x.unlock.kind === 'collectionMaxed')!;
    for (const [title, tier] of [
      [feat.id, 'seal'],
      [leaf.id, 'leaf'],
    ] as const) {
      const s = saveFor('mid');
      m = mount({ save: { ...s, profile: { ...s.profile, title }, cosmetics: { ...s.cosmetics, owned: [...s.cosmetics.owned, title] } }, routes: [{ id: 'home' }, { id: 'profile' }] });
      expect(m.q('[data-testid="profile-title"]')!.getAttribute('data-tier'), title).toBe(tier);
      m.unmount();
      m = null;
    }
  });

  it("Profile's Edit › Change look jumps to the General tab", () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'profile' }] });
    // item 61: the avatar is no longer a button; one Edit opens the name field and Change look
    m.click('[data-testid="profile-edit"]');
    m.click('[data-testid="edit-look"]');
    const top = m.router.current.value;
    expect(top.id).toBe('customize');
    expect((top as { tab?: string }).tab).toBe('general');
  });
});
