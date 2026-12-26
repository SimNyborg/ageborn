/**
 * Item 55 P5 (docs/design-history/item55-audit-2.md section 5.5): the VS card of a found player (Ranked, owner
 * decision 2026-10-07). Disclosures name a labelled AI's rule, so a found player shows none (design-2), even when
 * the spec it is handed still carries one. ui-7's VS call site: a labelled AI's tier pill names tier 0 "Rookie".
 */
import { content } from '@/content';
import { i18n } from '@/i18n';
import { afterEach, describe, expect, it } from 'vitest';
import { fixtureOpponent, fixtureRequest } from '../fixtures/matches';
import { text } from './dom';
import { mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

describe('VS for a found player (item 55 P5)', () => {
  it('design-2: shows no disclosure strip for a found player, where the labelled AI shows it', () => {
    const warden = fixtureOpponent(content, 'warden');
    const player = fixtureOpponent(content, 'player');
    const dressed = { ...player, disclosures: warden.disclosures };
    expect(dressed.disclosures.length).toBeGreaterThan(0);
    m = mount({ routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('player'), opponent: dressed }] });
    expect(m.q('[data-testid="vs-disclosures"]')).toBeNull();
    expect(text(m.q('.vs__strip')!)).not.toContain(i18n.t('general.warden.disclosure'));
    m.unmount();
    m = mount({ routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('warden'), opponent: warden }] });
    expect(text(m.q('[data-testid="vs-disclosures"]')!)).toBe(i18n.t('general.warden.disclosure'));
  });

  it('ui-7: the tier pill of a labelled AI reads "Rookie" at tier 0 and "Tier IV" at tier 4, never "Tier 0"', () => {
    const kettle = fixtureOpponent(content, 'general');
    for (const [tier, want] of [[0, i18n.t('ui.vs.tierRookie')], [4, i18n.t('ui.vs.tier', { tier: 'IV' })]] as const) {
      m = mount({ routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('general'), opponent: { ...kettle, tier } }] });
      const foe = text(m.q('[data-testid="vs-foe"]')!);
      expect(foe).toContain(want);
      expect(foe).not.toContain(i18n.t('ui.vs.tier', { tier: '0' }));
      m.unmount();
      m = null;
    }
  });
});
