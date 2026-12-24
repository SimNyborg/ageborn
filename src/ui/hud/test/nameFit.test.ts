import { describe, expect, it } from 'vitest';
import { breakPoints, fitCardName, splitWord } from '../nameFit';

/** A face whose every letter is 0.55 em wide. */
const measure = (text: string, px: number): number => text.length * px * 0.55;

describe('tray card names keep their letters (item 55, T-U8)', () => {
  it('a name that fits stays at its size, wrapped between words', () => {
    expect(fitCardName('Spear Hunter', measure, 40, 12)).toEqual({ px: 12, lines: ['Spear', 'Hunter'], hidden: false });
    expect(fitCardName('Footman', measure, 60, 12)).toEqual({ px: 12, lines: ['Footman'], hidden: false });
  });

  it('a word wider than the card shrinks the whole name evenly, never below the floor', () => {
    // "Longbowman" is 66 px at 12 px; 64.5 px of room gives 11.5 px
    const fit = fitCardName('Longbowman', measure, 64.5, 12);
    expect(fit.px).toBe(11.5);
    expect(fit.lines).toEqual(['Longbowman']);
  });

  it('at the floor a word still too wide breaks once, with a hyphen at a joint', () => {
    expect(fitCardName('Longbowman', measure, 48, 12)).toEqual({ px: 11, lines: ['Long-', 'bowman'], hidden: false });
    expect(fitCardName('Sharpshooter', measure, 48, 11)).toEqual({ px: 11, lines: ['Sharp-', 'shooter'], hidden: false });
  });

  it('a name that needs a third line at the floor is not drawn', () => {
    expect(fitCardName('Star Legionnaire', measure, 40, 11).hidden).toBe(true);
  });

  it('breaks between consonants that are not one sound, else before a syllable start', () => {
    const at = (w: string): string => {
      const i = breakPoints(w)[0]!;
      return `${w.slice(0, i)}|${w.slice(i)}`;
    };
    expect(at('Crossbowman')).toBe('Cross|bowman');
    expect(at('Searchlight')).toBe('Search|light');
    expect(at('Paratroopers')).toBe('Para|troopers');
    expect(at('Watchtowers')).toBe('Watch|towers');
    // a long stem keeps its agent suffix apart (REVIEW job 8: "Jave-lineer"); short stems keep the syllable rule
    expect(at('Javelineer')).toBe('Javelin|eer');
    expect(at('Volunteer')).not.toBe('Volunt|eer');
    expect(at('Engineer')).not.toBe('Engin|eer');
    expect(at('Paladin')).toBe('Pala|din');
    expect(splitWord('Anti-heavy', () => true)).toEqual(['Anti-', 'heavy']);
    expect(breakPoints('Elephant').every((i) => i >= 3 && i <= 5)).toBe(true);
    // after a vowel a word may break before a digraph that starts a syllable (POLISH job 10, the notched tray's
    // "Elephant"), never inside one, nor before "ng" or "ck", which end one
    expect(at('Elephant')).toBe('Ele|phant');
    expect(breakPoints('Slingers')).toEqual([]);
  });
});
