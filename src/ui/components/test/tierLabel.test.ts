/**
 * Item 55, ui-7: tier 0 is "Rookie" on every surface, never "Tier 0".
 */
import { i18n } from '@/i18n';
import { describe, expect, it } from 'vitest';
import { tierLabel, tierNumeral, tierWord } from '../format';

const t = (k: string, p?: Record<string, string | number>) => i18n.t(k, p);

describe('tierLabel and tierWord (ui-7)', () => {
  it('names tier 0 Rookie instead of a numeral', () => {
    expect(tierLabel(0, t)).toBe('Rookie');
    expect(tierWord(0, t)).toBe('Rookie');
    expect(tierLabel(0, t, 'app.vsTier')).toBe('Rookie');
    expect(t('warPath.ui.tierLine', { tier: tierWord(0, t) })).toBe('AI strength Rookie');
  });

  it('keeps numerals for tiers I to X', () => {
    expect(tierLabel(1, t)).toBe('Tier I');
    expect(tierLabel(4, t)).toBe('Tier IV');
    expect(tierLabel(10, t, 'app.vsTier')).toBe('Tier X');
    expect(tierWord(7, t)).toBe('VII');
  });

  it('rounds like tierNumeral and treats negatives as Rookie', () => {
    expect(tierLabel(0.4, t)).toBe('Rookie');
    expect(tierLabel(-1, t)).toBe('Rookie');
    expect(tierLabel(3.6, t)).toBe(`Tier ${tierNumeral(4)}`);
  });

  it('never renders "Tier 0" for any tier', () => {
    for (let tier = -2; tier <= 12; tier++) {
      expect(tierLabel(tier, t)).not.toMatch(/Tier 0/u);
      expect(tierLabel(tier, t, 'app.vsTier')).not.toMatch(/Tier 0/u);
    }
  });
});
