/**
 * Call-sign word lists (queue item 41, design 5.7 and 6.5): unique ids, five first words per age, numbers 10-99 minus
 * the blocked ones, and no word that is also a card, a General, an AI Commander or a found player's word, so a call
 * sign can never be mistaken for anything else in the game.
 */
import { describe, expect, it } from 'vitest';
import { AGE_ORDER, CALL_SIGN_BLOCKED_NUMBERS, CALL_SIGN_FIRST, CALL_SIGN_FIRST_BY_AGE, CALL_SIGN_NUMBERS, CALL_SIGN_SECOND, content } from '@/content';
import { i18n } from '@/i18n';

const firsts = Object.keys(CALL_SIGN_FIRST);
const all = [...firsts, ...CALL_SIGN_SECOND];
const str = (key: string): string | null => (key && i18n.has(key) ? i18n.t(key) : null);

function words(s: string): string[] {
  return s.toLowerCase().split(/[^a-z]+/).filter(Boolean);
}

describe('call signs (item 41)', () => {
  it('has five first words for each age and unique lower-case ids everywhere', () => {
    for (const age of AGE_ORDER) expect(CALL_SIGN_FIRST_BY_AGE[age]).toHaveLength(5);
    expect(new Set(all).size).toBe(all.length);
    for (const w of all) expect(w).toMatch(/^[a-z]+$/);
    expect(firsts).toHaveLength(40);
    expect(CALL_SIGN_SECOND.length).toBeGreaterThanOrEqual(40);
  });

  it('assigns numbers 10-99 without the blocked codes', () => {
    expect(CALL_SIGN_NUMBERS[0]).toBe(10);
    expect(CALL_SIGN_NUMBERS.at(-1)).toBe(99);
    for (const n of CALL_SIGN_BLOCKED_NUMBERS) expect(CALL_SIGN_NUMBERS).not.toContain(n);
    expect(CALL_SIGN_NUMBERS).toHaveLength(90 - CALL_SIGN_BLOCKED_NUMBERS.length);
  });

  it('shares no word with cards, Generals, AI Commanders or found players', () => {
    const taken = new Set<string>();
    let named = 0;
    for (const u of Object.values(content.units) as { nameKey: string }[]) {
      const name = str(u.nameKey);
      if (name) named += 1;
      if (name) for (const w of words(name)) taken.add(w);
    }
    expect(named).toBeGreaterThan(100);
    for (const g of Object.values(content.generals.list)) {
      const name = str(g.nameKey);
      if (name) for (const w of words(name)) taken.add(w);
    }
    const n = content.names;
    for (const t of Object.values(n.commanders)) for (const w of [...t.given, ...t.surnames]) for (const x of words(w)) taken.add(x);
    for (const w of [...n.online.adjectives, ...n.online.nouns]) for (const x of words(w)) taken.add(x);
    for (const g of n.online.given) for (const w of g.names) taken.add(w.toLowerCase());
    for (const w of all) expect(taken.has(w), w).toBe(false);
  });

  it('every word has its English string', () => {
    for (const w of firsts) expect(str(`callSign.first.${w}`), w).toBeTruthy();
    for (const w of CALL_SIGN_SECOND) expect(str(`callSign.second.${w}`), w).toBeTruthy();
  });
});
